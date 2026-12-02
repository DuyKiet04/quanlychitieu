/* ==========================================================================
   BANK SMS, NOTIFICATION & CSV OFFLINE BULK IMPORTER
   Supports VCB, TCB, MB, ACB, BIDV, TPBank, VPBank, Timo, MoMo, ZaloPay & CSV
   ========================================================================== */

let pendingBankImportRows = [];

function parseVietnameseAmountDigits(rawNumStr) {
  if (!rawNumStr) return 0;
  let cleaned = String(rawNumStr).trim().replace(/\s+/g, "");
  // Handle Vietnamese thousand separators: "1.250.000" or "1,250,000"
  if (/^\d{1,3}([.,]\d{3})+$/.test(cleaned)) {
    cleaned = cleaned.replace(/[.,]/g, "");
  } else if (/^\d+[.,]\d{3}[.,]\d{3}$/.test(cleaned)) {
    cleaned = cleaned.replace(/[.,]/g, "");
  } else {
    // Strip decimal ".00" or ",00"
    cleaned = cleaned.replace(/[.,]00$/, "").replace(/[.,](?=\d{3}(?:$|\D))/g, "");
    cleaned = cleaned.replace(/[^0-9]/g, "");
  }
  const val = parseInt(cleaned, 10) || 0;
  return val;
}

function normalizeImportDate(dateToken) {
  if (!dateToken) return typeof getTodayString === "function" ? getTodayString() : new Date().toISOString().split("T")[0];
  const s = String(dateToken).trim();
  const iso = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (iso) {
    return `${iso[1]}-${iso[2].padStart(2, "0")}-${iso[3].padStart(2, "0")}`;
  }
  const vn = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/);
  if (vn) {
    const year = vn[3].length === 2 ? "20" + vn[3] : vn[3];
    return `${year}-${vn[2].padStart(2, "0")}-${vn[1].padStart(2, "0")}`;
  }
  return typeof getTodayString === "function" ? getTodayString() : new Date().toISOString().split("T")[0];
}

function splitCsvLine(line, delimiter = ",") {
  const cols = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cols.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  cols.push(cur.trim());
  return cols;
}

function matchCategoryForImport(note, type) {
  const cats = (State.categories || []).filter((c) => c.type === type);
  if (typeof parseSmartExpenseText === "function" && note) {
    const probe = parseSmartExpenseText(`${note} 50k`, State.categories, State.wallets);
    if (probe?.matchedCategory && probe.matchedCategory.type === type) {
      return probe.matchedCategory;
    }
    if (probe?.suggestedCategory && probe.suggestedCategory.type === type) {
      return probe.suggestedCategory;
    }
  }
  const lower = (note || "").toLowerCase();
  if (type === "income") {
    return cats.find((c) => /lương|thưởng|nhận|hoàn|other_inc/.test((c.id || "") + " " + c.name.toLowerCase())) || cats[0] || null;
  }
  if (/grab|be|xanh|xăng|petrol|bus|vé/i.test(lower)) {
    return cats.find((c) => c.id === "c_transport") || cats[0] || null;
  }
  if (/cafe|phê|highlands|phuc long|trà sữa|starbucks/i.test(lower)) {
    return cats.find((c) => c.id === "c_coffee") || cats[0] || null;
  }
  if (/điện|nước|internet|wifi|evn|vnpt|fpt|viettel/i.test(lower)) {
    return cats.find((c) => c.id === "c_bills") || cats[0] || null;
  }
  if (/ăn|food|cơm|bún|phở|circle k|winmart|gs25|bhx/i.test(lower)) {
    return cats.find((c) => c.id === "c_food") || cats[0] || null;
  }
  return cats[0] || null;
}

function parseSingleBankSmsOrNotif(line) {
  const raw = String(line || "").trim();
  if (!raw || raw.length < 6) return null;

  // 1. Date token inside message
  const dateMatch = raw.match(/(\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/);
  const date = normalizeImportDate(dateMatch ? dateMatch[1] : null);

  // 2. Strip account numbers, ending balance ("SD:"), dates, and clocks so only TX amount matches
  const amountSearchZone = raw
    .replace(/\b(?:TK|So TK|Tai khoan)\s*[:\-]?\s*[\d*xX]{3,}/gi, " ")
    .replace(/\b(?:So du|SD)\s*[:\-]?\s*[+-]?\s*[\d.,]+\s*(?:VND|VNĐ|đ|d)?/gi, " ")
    .replace(/\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/g, " ")
    .replace(/\b\d{1,2}:\d{2}(?::\d{2})?\b/g, " ");

  // Prefer signed (+/-) or explicitly currency-tagged amount first
  const amtMatch =
    amountSearchZone.match(/([+-])\s*(\d{1,3}(?:[.,]\d{3})+|\d+)\s*(VND|VNĐ|đ|d|k)?(?=\s|$|[^0-9])/i) ||
    amountSearchZone.match(/()(\d{1,3}(?:[.,]\d{3})+|\d+)\s*(VND|VNĐ|đ|k)(?=\s|$|[^0-9])/i) ||
    amountSearchZone.match(/()(\d{1,3}(?:[.,]\d{3})+)\b/);
  if (!amtMatch) return null;

  let sign = amtMatch[1] || "";
  let amount = parseVietnameseAmountDigits(amtMatch[2]);
  const unit = (amtMatch[3] || "").toLowerCase();
  if (unit === "k" && amount < 10000) amount *= 1000;
  if (amount <= 0) return null;

  const lower = raw.toLowerCase();
  let type = "expense";
  if (sign === "+" || /\b(nhan duoc|da nhan|tien ve|cong tien|bien dong \+|hoan tien)\b/i.test(lower)) {
    type = "income";
  } else if (sign === "-" || /\b(thanh toan|da chi|chuyen tien|chuyen di|rut tien|tru tien|phi|mua hang)\b/i.test(lower)) {
    type = "expense";
  }

  // 3. Extract description ("ND: ..." / "Noi dung: ..." / clean summary)
  let note = "";
  const ndMatch = raw.match(/(?:ND|Noi dung|Nội dung|Ref|Mo ta)\s*[:\-]\s*([^;|.\n]+)/i);
  if (ndMatch) {
    note = ndMatch[1].trim();
  } else {
    note = raw
      .replace(/(?:So du|SD)\s*[:\-]?\s*[\d.,]+\s*(?:VND|VNĐ|đ)?/gi, "")
      .replace(/TK\s*[\dxX*]+/gi, "")
      .replace(amtMatch[0], "")
      .replace(/\d{1,2}:\d{2}(?::\d{2})?/g, "")
      .replace(/\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/g, "")
      .replace(/^[\s:;,\-–]+|[\s:;,\-–]+$/g, "")
      .slice(0, 72)
      .trim();
  }
  if (!note) note = type === "income" ? "Tiền về tài khoản" : "Giao dịch ngân hàng";
  note = note.charAt(0).toUpperCase() + note.slice(1);

  const cat = matchCategoryForImport(note, type);
  return {
    selected: true,
    amount,
    type,
    date,
    note,
    categoryId: cat ? cat.id : (State.categories[0]?.id || "c_other_exp"),
    categoryName: cat ? cat.name : "Khác",
    sourceType: "sms",
  };
}

function parseBankImportText(rawText) {
  const text = String(rawText || "").trim();
  if (!text) return [];
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return [];

  // Detect CSV / TSV table (at least one line with 2+ delimiters and header or numeric column)
  const firstLine = lines[0];
  const delimiter = firstLine.includes("\t") ? "\t" : (firstLine.includes(";") ? ";" : (firstLine.includes(",") ? "," : null));
  const looksCsv = delimiter && lines.length >= 1 && splitCsvLine(firstLine, delimiter).length >= 3 && /date|ngay|ngày|amount|số tiền|noi dung|mô tả|thu|chi|\d{1,2}\/\d{1,2}\/\d{2,4}/i.test(firstLine);

  if (looksCsv) {
    const stripAccents = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
    const firstCols = splitCsvLine(firstLine, delimiter).map((c) => stripAccents(c));
    const hasHeader = firstCols.some((c) => /date|ngay|amount|so tien|tien|note|ghi chu|noi dung|loai|type/.test(c));
    let dateIdx = firstCols.findIndex((c) => /date|ngay/.test(c));
    let noteIdx = firstCols.findIndex((c) => /note|ghi chu|mo ta|noi dung|dien giai|desc/.test(c));
    let amtIdx = firstCols.findIndex((c) => /amount|so tien|gia tri|tien/.test(c));
    let typeIdx = firstCols.findIndex((c) => /type|loai|in\/out|thu\/chi/.test(c));
    if (dateIdx < 0) dateIdx = 0;
    if (noteIdx < 0) noteIdx = firstCols.length >= 3 ? 1 : 0;
    if (amtIdx < 0) amtIdx = firstCols.length >= 3 ? 2 : firstCols.length - 1;

    const startRow = hasHeader ? 1 : 0;
    const rows = [];
    for (let i = startRow; i < lines.length; i++) {
      const cols = splitCsvLine(lines[i], delimiter);
      if (cols.length < 2) continue;
      const rawAmtStr = cols[amtIdx] || "";
      const isNeg = rawAmtStr.trim().startsWith("-");
      const amount = parseVietnameseAmountDigits(rawAmtStr);
      if (amount <= 0) continue;
      const rawType = typeIdx >= 0 ? String(cols[typeIdx] || "").toLowerCase() : "";
      let type = isNeg ? "expense" : "expense";
      if (/^(income|thu|\+|in|nhận)$/.test(rawType) || rawType.includes("thu") || rawAmtStr.trim().startsWith("+")) {
        type = "income";
      } else if (/^(expense|chi|\-|out)$/.test(rawType) || isNeg) {
        type = "expense";
      }
      const date = normalizeImportDate(cols[dateIdx]);
      const note = (cols[noteIdx] || (type === "income" ? "Thu nhập CSV" : "Chi tiêu CSV")).trim();
      const cat = matchCategoryForImport(note, type);
      rows.push({
        selected: true,
        amount,
        type,
        date,
        note,
        categoryId: cat ? cat.id : (State.categories[0]?.id || "c_other_exp"),
        categoryName: cat ? cat.name : "Khác",
        sourceType: "csv",
      });
    }
    if (rows.length > 0) return rows;
  }

  // Fallback: Line-by-line Bank SMS / App Notification parser
  const smsRows = [];
  lines.forEach((line) => {
    const parsed = parseSingleBankSmsOrNotif(line);
    if (parsed) smsRows.push(parsed);
  });
  return smsRows;
}
window.parseBankImportText = parseBankImportText;

function renderBankImportPreviewList() {
  const listEl = document.getElementById("bankImportPreviewList");
  const badgeEl = document.getElementById("bankImportCountBadge");
  if (!listEl) return;

  const selectedCount = pendingBankImportRows.filter((r) => r.selected).length;
  if (badgeEl) {
    badgeEl.textContent = pendingBankImportRows.length > 0
      ? `Nhận diện ${pendingBankImportRows.length} · Chọn ${selectedCount}`
      : "Chưa có dòng";
  }

  if (pendingBankImportRows.length === 0) {
    listEl.innerHTML = `<div style="text-align:center;padding:18px 10px;font-size:0.75rem;color:var(--text-secondary);">Dán tin nhắn biến động số dư (VCB, TCB, MB, MoMo...) hoặc chọn file CSV để xem trước danh sách nhập.</div>`;
    return;
  }

  listEl.innerHTML = pendingBankImportRows
    .map((row, idx) => {
      const isInc = row.type === "income";
      const dupCheck =
        typeof checkTransactionDuplicateOrAnomaly === "function"
          ? checkTransactionDuplicateOrAnomaly(row, State.transactions)
          : null;
      return `
        <div class="bank-import-row ${row.selected ? "is-checked" : ""}" data-idx="${idx}">
          <label class="bank-import-check-wrap">
            <input type="checkbox" ${row.selected ? "checked" : ""} onchange="toggleBankImportRow(${idx}, this.checked)" />
          </label>
          <div style="flex:1;min-width:0;">
            <div style="font-size:0.78rem;font-weight:700;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${row.note}</div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:2px;font-size:0.66rem;color:var(--text-secondary);">
              <button type="button" class="bank-import-type-pill ${isInc ? "income" : "expense"}" onclick="toggleBankImportRowType(${idx})">${isInc ? "+ Thu" : "- Chi"}</button>
              <span>${row.categoryName}</span>
              <span>· ${typeof formatDateDisplay === "function" ? formatDateDisplay(row.date) : row.date}</span>
              ${dupCheck?.isDuplicate ? '<span class="v51-dup-badge">Có thể trùng</span>' : ""}
            </div>
          </div>
          <div style="font-size:0.8rem;font-weight:800;flex-shrink:0;color:${isInc ? "var(--income)" : "var(--expense)"};">
            ${isInc ? "+" : "-"}${formatVND(row.amount)}
          </div>
        </div>
      `;
    })
    .join("");
}

window.toggleBankImportRow = (idx, checked) => {
  if (pendingBankImportRows[idx]) {
    pendingBankImportRows[idx].selected = Boolean(checked);
    renderBankImportPreviewList();
  }
};

window.toggleBankImportRowType = (idx) => {
  const row = pendingBankImportRows[idx];
  if (!row) return;
  row.type = row.type === "income" ? "expense" : "income";
  const cat = matchCategoryForImport(row.note, row.type);
  if (cat) {
    row.categoryId = cat.id;
    row.categoryName = cat.name;
  }
  if (typeof triggerHaptic === "function") triggerHaptic("selection");
  renderBankImportPreviewList();
};

function previewBankImportLines() {
  const ta = document.getElementById("bankImportRawInput");
  pendingBankImportRows = parseBankImportText(ta ? ta.value : "");
  renderBankImportPreviewList();
}
window.previewBankImportLines = previewBankImportLines;

function loadSampleBankSmsDemo() {
  const ta = document.getElementById("bankImportRawInput");
  if (!ta) return;
  ta.value = [
    "VCB: TK 0123xxx -45,000 VND luc 08:15 ND: Highlands Coffee quan 1",
    "MB: TK 8899xx GD: -120.000VND 02/12/2026 ND: Do xang Petrolimex",
    "TCB: +5,000,000 VND TK 1903xxx ND: Thanh toan hoa don du an Freelance",
  ].join("\n");
  previewBankImportLines();
}
window.loadSampleBankSmsDemo = loadSampleBankSmsDemo;

function handleBankCsvFileSelected(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const ta = document.getElementById("bankImportRawInput");
    if (ta) {
      ta.value = String(ev.target?.result || "");
      previewBankImportLines();
    }
  };
  reader.readAsText(file, "UTF-8");
}
window.handleBankCsvFileSelected = handleBankCsvFileSelected;

async function executeBankImportSelected() {
  const chosen = pendingBankImportRows.filter((r) => r.selected && r.amount > 0);
  if (chosen.length === 0) {
    showToast("Chưa có giao dịch hợp lệ được chọn!", true);
    return;
  }
  const walletId =
    document.getElementById("bankImportWalletSelect")?.value ||
    State.wallets.find((w) => w.isDefault)?.id ||
    State.wallets[0]?.id ||
    "w_cash";

  const baseNow = Date.now();
  const createdIds = [];
  for (let i = 0; i < chosen.length; i++) {
    const row = chosen[i];
    const tx = {
      id: `tx_imp_${baseNow}_${i}`,
      amount: row.amount,
      type: row.type,
      categoryId: row.categoryId,
      walletId,
      date: row.date,
      note: row.note,
      isWork: false,
      importedSource: row.sourceType || "sms",
      createdAt: baseNow + i,
    };
    await DB.put("transactions", tx);
    State.transactions.unshift(tx);
    createdIds.push(tx.id);
  }

  closeBankImportModal();
  if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
  if (typeof launchConfetti === "function") launchConfetti();
  showToast(`✓ Đã nhập ${chosen.length} giao dịch từ SMS/CSV!`, false, async () => {
    for (const id of createdIds) {
      await DB.delete("transactions", id);
    }
    State.transactions = State.transactions.filter((t) => !createdIds.includes(t.id));
    renderAllScreens();
    showToast("Đã hoàn tác lô giao dịch vừa nhập!");
  });
  renderAllScreens();
}
window.executeBankImportSelected = executeBankImportSelected;

function openBankImportModal() {
  const modal = document.getElementById("bankImportModal");
  if (!modal) return;
  const wSel = document.getElementById("bankImportWalletSelect");
  if (wSel) {
    wSel.innerHTML = (State.wallets || [])
      .map((w) => `<option value="${w.id}" ${w.isDefault ? "selected" : ""}>${w.name}</option>`)
      .join("");
  }
  const ta = document.getElementById("bankImportRawInput");
  if (ta && !ta.value.trim()) {
    pendingBankImportRows = [];
  } else if (ta) {
    pendingBankImportRows = parseBankImportText(ta.value);
  }
  renderBankImportPreviewList();
  if (typeof openModalSmooth === "function") openModalSmooth(modal);
  else modal.classList.add("active");
  if (typeof attachDualSlideAction === "function") {
    attachDualSlideAction("swipeBankImportDual", {
      leftLabel: "Hủy",
      leftConfirmText: "Thả để đóng...",
      rightLabel: "Nhập giao dịch",
      rightConfirmText: "Thả để nhập...",
      leftTone: "neutral",
      rightTone: "primary",
      onLeft: closeBankImportModal,
      onRight: executeBankImportSelected,
    });
  }
  if (typeof refreshIcons === "function") refreshIcons(modal);
}
window.openBankImportModal = openBankImportModal;

function closeBankImportModal() {
  const modal = document.getElementById("bankImportModal");
  if (typeof closeModalSmooth === "function") closeModalSmooth(modal);
  else if (modal) modal.classList.remove("active");
}
window.closeBankImportModal = closeBankImportModal;
