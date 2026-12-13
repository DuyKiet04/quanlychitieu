/* ==========================================================================
   FINMASTER V54 SYSTEM UPGRADES ENGINE
   1. Multi-Line Batch Quick Add Parser
   2. 30-Day Soft-Delete Trash & Restore
   3. Budget Rollover & 50/30/20 / 6-Jar Salary Allocator
   4. Multi-Scope UTF-8 BOM Excel CSV Exporter (All / Loans / Driver / Work)
   5. Guest / Decoy PIN Security Mode
   6. 30-Day Projected Cashflow & Bills Timeline + Smart System Alerts
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. MULTI-LINE BATCH QUICK ADD
   -------------------------------------------------------------------------- */
function parseBatchSmartExpenses(rawText, categories, wallets) {
  const lines = String(rawText || "")
    .split(/\r?\n|;+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const parsedList = [];
  if (typeof parseSmartExpenseText !== "function") return parsedList;
  for (const line of lines) {
    const p = parseSmartExpenseText(line, categories, wallets);
    if (p && p.amount > 0) {
      parsedList.push(p);
    }
  }
  return parsedList;
}
window.parseBatchSmartExpenses = parseBatchSmartExpenses;

/* --------------------------------------------------------------------------
   2. 30-DAY SOFT-DELETE TRASH BIN
   -------------------------------------------------------------------------- */
const TRASH_RETENTION_MS = 30 * 86400000;

async function moveEntityToTrash(entityType, payload) {
  if (!payload || !payload.id) return null;
  const item = {
    id: `trash_${entityType}_${payload.id}_${Date.now()}`,
    entityType,
    entityId: payload.id,
    title:
      payload.subject ||
      payload.personName ||
      payload.note ||
      (entityType === "loan" ? "Khoản cho vay" : entityType === "journal" ? "Bài nhật ký" : "Giao dịch"),
    amount: Number(payload.principal ?? payload.amount) || 0,
    date: payload.date || payload.startDate || "",
    payload: JSON.parse(JSON.stringify(payload)),
    deletedAt: Date.now(),
  };

  if (typeof DB !== "undefined" && DB.put) {
    await DB.put("trash_items", item);
    if (entityType === "transaction") await DB.delete("transactions", payload.id);
    else if (entityType === "loan") await DB.delete("loans", payload.id);
    else if (entityType === "driver_shift") await DB.delete("driver_shifts", payload.id);
    else if (entityType === "journal") await DB.delete("journals", payload.id);
  }
  if (!Array.isArray(State.trashItems)) State.trashItems = [];
  State.trashItems.unshift(item);
  return item;
}
window.moveEntityToTrash = moveEntityToTrash;

async function purgeExpiredTrashItems(nowTs = Date.now()) {
  if (!Array.isArray(State.trashItems)) return 0;
  const kept = [];
  let purged = 0;
  for (const item of State.trashItems) {
    if (nowTs - (Number(item?.deletedAt) || 0) > TRASH_RETENTION_MS) {
      if (typeof DB !== "undefined" && DB.delete) await DB.delete("trash_items", item.id);
      purged++;
    } else {
      kept.push(item);
    }
  }
  State.trashItems = kept;
  return purged;
}
window.purgeExpiredTrashItems = purgeExpiredTrashItems;

async function restoreTrashItem(trashId) {
  const item = (State.trashItems || []).find((x) => x.id === trashId);
  if (!item || !item.payload) return false;

  if (item.entityType === "transaction") {
    if (typeof DB !== "undefined" && DB.put) await DB.put("transactions", item.payload);
    if (!State.transactions.some((t) => t.id === item.payload.id)) {
      State.transactions.unshift(item.payload);
    }
  } else if (item.entityType === "loan") {
    if (typeof DB !== "undefined" && DB.put) await DB.put("loans", item.payload);
    if (!State.loans.some((l) => l.id === item.payload.id)) {
      State.loans.unshift(item.payload);
    }
  } else if (item.entityType === "driver_shift") {
    if (typeof DB !== "undefined" && DB.put) await DB.put("driver_shifts", item.payload);
    if (!State.driverShifts.some((s) => s.id === item.payload.id)) {
      State.driverShifts.unshift(item.payload);
    }
  } else if (item.entityType === "journal") {
    if (typeof DB !== "undefined" && DB.put) await DB.put("journals", item.payload);
    if (!Array.isArray(State.journals)) State.journals = [];
    if (!State.journals.some((j) => j.id === item.payload.id)) {
      State.journals.unshift(item.payload);
    }
  }

  if (typeof DB !== "undefined" && DB.delete) await DB.delete("trash_items", item.id);
  State.trashItems = (State.trashItems || []).filter((x) => x.id !== item.id);
  if (typeof renderTrashBinList === "function") renderTrashBinList();
  if (typeof renderAllScreens === "function") renderAllScreens();
  if (typeof triggerHaptic === "function") triggerHaptic("success");
  showToast(`✓ Đã khôi phục "${item.title}"!`);
  return true;
}
window.restoreTrashItem = restoreTrashItem;

async function clearAllTrashItems() {
  if (typeof DB !== "undefined" && DB.clear) await DB.clear("trash_items");
  State.trashItems = [];
  if (typeof renderTrashBinList === "function") renderTrashBinList();
  showToast("Đã dọn sạch Thùng rác!");
}
window.clearAllTrashItems = clearAllTrashItems;

function renderTrashBinList() {
  const box = document.getElementById("trashBinListContainer");
  if (!box) return;
  const list = (State.trashItems || []).slice().sort((a, b) => (b.deletedAt || 0) - (a.deletedAt || 0));
  if (list.length === 0) {
    box.innerHTML = `<div class="surface-inset-box" style="text-align:center;padding:24px;font-size:0.8rem;color:var(--text-secondary);">Thùng rác đang trống (mục xóa sẽ tự giữ 30 ngày).</div>`;
    return;
  }
  box.innerHTML = list
    .map((item) => {
      const daysLeft = Math.max(
        1,
        Math.ceil((TRASH_RETENTION_MS - (Date.now() - (Number(item.deletedAt) || Date.now()))) / 86400000),
      );
      const subMeta = item.entityType === "journal"
        ? `📓 Nhật ký${item.date ? ` (${item.date})` : ""} · Còn ${daysLeft} ngày`
        : `${formatVND(item.amount)} · Còn ${daysLeft} ngày`;
      return `
        <div class="trash-item-row">
          <div style="min-width:0;flex:1;">
            <div style="font-size:0.82rem;font-weight:800;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.title}</div>
            <div style="font-size:0.66rem;color:var(--text-secondary);">${subMeta}</div>
          </div>
          <button type="button" class="trash-restore-btn" onclick="restoreTrashItem('${item.id}')">Khôi phục</button>
        </div>
      `;
    })
    .join("");
}
window.renderTrashBinList = renderTrashBinList;

window.openTrashBinModal = () => {
  renderTrashBinList();
  if (typeof openModalSmooth === "function") openModalSmooth("trashBinModal");
  else document.getElementById("trashBinModal")?.classList.add("active");
};

/* --------------------------------------------------------------------------
   3. BUDGET ROLLOVER & 50/30/20 / 6-JAR SALARY ALLOCATOR
   -------------------------------------------------------------------------- */
function computeBudgetRolloverCarryover(targetMonthPrefix = null) {
  const todayStr =
    typeof getTodayString === "function"
      ? getTodayString()
      : new Date().toISOString().slice(0, 10);
  const baseDate = targetMonthPrefix ? new Date(`${targetMonthPrefix}-01T00:00:00`) : new Date();
  const prevMonthDate = new Date(baseDate.getFullYear(), baseDate.getMonth() - 1, 1);
  const prevPrefix = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, "0")}`;

  const monthlyLimit = Number(State.settings?.monthly_budget) || 0;
  if (monthlyLimit <= 0) return 0;

  const prevTxs = (State.transactions || []).filter(
    (t) => t && t.type === "expense" && String(t.date || "").startsWith(prevPrefix),
  );
  if (prevTxs.length === 0) return 0;
  const prevSpent = prevTxs.reduce((s, t) => s + (Number(t.amount) || 0), 0);
  return Math.max(0, monthlyLimit - prevSpent);
}
window.computeBudgetRolloverCarryover = computeBudgetRolloverCarryover;

function computeSalaryPresetAllocation(salaryAmount, mode = "50_30_20") {
  const amt = Math.max(0, Number(salaryAmount) || 0);
  if (mode === "6_jars") {
    return [
      { key: "nec", label: "Thiết yếu (55%)", pct: 55, amount: Math.round(amt * 0.55) },
      { key: "ffa", label: "Tự do tài chính (10%)", pct: 10, amount: Math.round(amt * 0.1) },
      { key: "ltss", label: "Tiết kiệm dài hạn (10%)", pct: 10, amount: Math.round(amt * 0.1) },
      { key: "edu", label: "Giáo dục (10%)", pct: 10, amount: Math.round(amt * 0.1) },
      { key: "play", label: "Hưởng thụ (10%)", pct: 10, amount: Math.round(amt * 0.1) },
      { key: "give", label: "Cho đi (5%)", pct: 5, amount: Math.round(amt * 0.05) },
    ];
  }
  return [
    { key: "needs", label: "Nhu cầu thiết yếu (50%)", pct: 50, amount: Math.round(amt * 0.5) },
    { key: "wants", label: "Mong muốn & Giải trí (30%)", pct: 30, amount: Math.round(amt * 0.3) },
    { key: "save", label: "Tiết kiệm & Trả nợ (20%)", pct: 20, amount: Math.round(amt * 0.2) },
  ];
}
window.computeSalaryPresetAllocation = computeSalaryPresetAllocation;

window.toggleBudgetRolloverSetting = async (enabled) => {
  const val = Boolean(enabled);
  if (!State.settings) State.settings = {};
  State.settings.budget_rollover = val;
  if (typeof DB !== "undefined" && DB.put) {
    await DB.put("settings", { key: "budget_rollover", value: val });
  }
  if (typeof renderBudgetsScreen === "function") renderBudgetsScreen();
  showToast(val ? "✓ Đã bật cộng dồn số dư hạn mức tháng trước!" : "Đã tắt cộng dồn hạn mức");
};

window.openSalaryAllocatorModal = () => {
  const inp = document.getElementById("salaryAllocAmountInput");
  if (inp && !inp.value) {
    inp.value = formatNumberOnly(State.settings?.monthly_budget || 15000000);
  }
  if (typeof updateSalaryAllocPreview === "function") updateSalaryAllocPreview();
  if (typeof openModalSmooth === "function") openModalSmooth("salaryAllocatorModal");
  else document.getElementById("salaryAllocatorModal")?.classList.add("active");
};

window.updateSalaryAllocPreview = () => {
  const amt = parseVNDInput(document.getElementById("salaryAllocAmountInput")?.value || "0");
  const mode = document.getElementById("salaryAllocModeSelect")?.value || "50_30_20";
  const box = document.getElementById("salaryAllocPreviewBox");
  if (!box) return;
  const rows = computeSalaryPresetAllocation(amt, mode);
  box.innerHTML = rows
    .map(
      (r) => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px dashed var(--border-subtle);font-size:0.78rem;">
        <span>${r.label}</span>
        <strong style="color:var(--primary)">${formatVND(r.amount)}</strong>
      </div>`,
    )
    .join("");
};

window.applySalaryAllocationToBudget = async () => {
  const amt = parseVNDInput(document.getElementById("salaryAllocAmountInput")?.value || "0");
  const mode = document.getElementById("salaryAllocModeSelect")?.value || "50_30_20";
  if (!amt || amt <= 0) {
    showToast("Vui lòng nhập thu nhập / ngân sách cần chia!", true);
    return;
  }
  const rows = computeSalaryPresetAllocation(amt, mode);
  const spendCap = mode === "6_jars" ? Math.round(amt * 0.75) : Math.round(amt * 0.8);
  State.settings.monthly_budget = spendCap;
  if (typeof DB !== "undefined" && DB.put) {
    await DB.put("settings", { key: "monthly_budget", value: spendCap });
  }
  if (typeof closeModalSmooth === "function") closeModalSmooth("salaryAllocatorModal");
  else document.getElementById("salaryAllocatorModal")?.classList.remove("active");
  if (typeof renderAllScreens === "function") renderAllScreens();
  showToast(`✓ Đã chia ${rows.length} phần & đặt hạn mức chi ${formatVND(spendCap)}!`);
};

/* --------------------------------------------------------------------------
   4. SCOPED UTF-8 BOM CSV EXPORTER (LOANS / DRIVER / WORK / ALL)
   -------------------------------------------------------------------------- */
function buildScopedCsvString(scope = "all") {
  const esc = (s) => String(s || "").replace(/"/g, '""');
  if (scope === "loans") {
    let csv = "\uFEFFMã,Chiều,Người liên quan,Gốc,Lãi phát sinh,Đã trả,Còn lại,Hạn trả,Ghi chú\n";
    const list = typeof getCombinedLoanRecords === "function" ? getCombinedLoanRecords() : [];
    list.forEach((l) => {
      const m = typeof computeLoanMath === "function" ? computeLoanMath(l) : { principal: l.principal || 0, accruedInterest: 0, paidAmount: l.paidAmount || 0, remaining: l.principal || 0 };
      csv += `"${l.id}","${l.direction === "borrow" ? "Đi vay" : "Cho vay"}","${esc(l.personName)}",${m.principal},${m.accruedInterest},${m.paidAmount},${m.remaining},"${l.dueDate || ""}","${esc(l.note)}"\n`;
    });
    return { csv, count: list.length, filename: `FinMaster_ChoVay_${getTodayString()}.csv` };
  }

  if (scope === "driver") {
    let csv = "\uFEFFMã Ca,Ngày,Hãng,Cước (VNĐ),Chiết khấu %,Tip,Thực nhận,KM,Thanh toán\n";
    const shifts = [...(State.driverShifts || []), ...(State.activeDriverShift ? [State.activeDriverShift] : [])];
    let rows = 0;
    shifts.forEach((sh) => {
      (sh.trips || []).forEach((tr) => {
        csv += `"${sh.id}","${sh.date}","${tr.platform}",${tr.gross},${tr.commissionPct},${tr.tip},${tr.netFare},${tr.km || 0},"${tr.paymentMethod === "cash" ? "Tiền mặt" : "Ví App"}"\n`;
        rows++;
      });
    });
    return { csv, count: rows, filename: `FinMaster_ChayXe_${getTodayString()}.csv` };
  }

  let txs = State.transactions || [];
  if (scope === "work") txs = txs.filter((t) => Boolean(t.isWork));
  let csv = "\uFEFFMã GD,Ngày,Loại,Danh mục,Số tiền (VNĐ),Ví,Công việc,Vị trí,Ghi chú\n";
  txs.forEach((t) => {
    const cat = State.categories?.find((c) => c.id === t.categoryId)?.name || "Khác";
    const wallet = State.wallets?.find((w) => w.id === t.walletId)?.name || "Tiền mặt";
    const typeStr = t.type === "income" ? "Thu nhập" : t.type === "transfer" ? "Chuyển ví" : "Chi tiêu";
    csv += `"${t.id}","${t.date}","${typeStr}","${esc(cat)}",${t.amount},"${esc(wallet)}","${t.isWork ? "Có" : "Không"}","${esc(t.location?.address)}","${esc(t.note)}"\n`;
  });
  return {
    csv,
    count: txs.length,
    filename: `FinMaster_${scope === "work" ? "DiLam" : "Transactions"}_${getTodayString()}.csv`,
  };
}
window.buildScopedCsvString = buildScopedCsvString;

window.exportScopedCsvFile = (scope = "all") => {
  const sel = document.getElementById("exportCsvScopeSelect");
  const finalScope = scope || sel?.value || "all";
  const res = buildScopedCsvString(finalScope);
  if (!res.count) {
    showToast("Chưa có dữ liệu trong mục này để xuất CSV!", true);
    return;
  }
  const blob = new Blob([res.csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = res.filename;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`✓ Đã xuất ${res.count} dòng báo cáo CSV (${finalScope})!`);
};

/* --------------------------------------------------------------------------
   5. GUEST / DECOY PIN MODE
   -------------------------------------------------------------------------- */
async function setGuestDecoyPin(rawPin) {
  const clean = String(rawPin || "").replace(/\D/g, "");
  if (clean.length !== 4) {
    showToast("PIN Khách phải gồm đúng 4 chữ số!", true);
    return false;
  }
  const salt = typeof randomHex === "function" ? randomHex(16) : String(Date.now());
  const hash = typeof hashPinWithSalt === "function" ? await hashPinWithSalt(clean, salt) : clean;
  State.settings.decoy_passcode_salt = salt;
  State.settings.decoy_passcode_hash = hash;
  if (typeof DB !== "undefined" && DB.put) {
    await DB.put("settings", { key: "decoy_passcode_salt", value: salt });
    await DB.put("settings", { key: "decoy_passcode_hash", value: hash });
  }
  updateDecoyPinUI();
  showToast("✓ Đã đặt PIN Khách (Ẩn Sổ Cho Vay khi nhập PIN phụ)!");
  return true;
}
window.setGuestDecoyPin = setGuestDecoyPin;

async function verifyDecoyPinMatch(rawPin) {
  if (!State.settings?.decoy_passcode_hash || !State.settings?.decoy_passcode_salt) return false;
  if (typeof hashPinWithSalt !== "function") return false;
  const cand = await hashPinWithSalt(rawPin, State.settings.decoy_passcode_salt);
  return cand === State.settings.decoy_passcode_hash;
}
window.verifyDecoyPinMatch = verifyDecoyPinMatch;

function updateDecoyPinUI() {
  const badge = document.getElementById("decoyPinStatusText");
  if (!badge) return;
  badge.textContent = State.settings?.decoy_passcode_hash
    ? "✓ Đã cài PIN Khách (4 số phụ)"
    : "Chưa cài — nhập PIN này khi mở khóa để ẩn Sổ Cho Vay";
}
window.updateDecoyPinUI = updateDecoyPinUI;

window.promptConfigureDecoyPin = async () => {
  if (typeof hasPinConfigured === "function" && !hasPinConfigured()) {
    showToast("Hãy bật và cài Mã PIN chính trước khi tạo PIN Khách!", true);
    return;
  }
  if (State.settings?.decoy_passcode_hash) {
    const clear = typeof window.confirm === "function" ? window.confirm("Xóa PIN Khách hiện tại?") : false;
    if (clear) {
      State.settings.decoy_passcode_hash = null;
      State.settings.decoy_passcode_salt = null;
      State.isGuestDecoyMode = false;
      if (typeof DB !== "undefined" && DB.put) {
        await DB.put("settings", { key: "decoy_passcode_hash", value: null });
        await DB.put("settings", { key: "decoy_passcode_salt", value: null });
      }
      updateDecoyPinUI();
      showToast("Đã xóa PIN Khách!");
      return;
    }
  }
  const pin = typeof window.prompt === "function" ? window.prompt("Nhập 4 chữ số PIN Khách (khác PIN chính):") : "";
  if (pin) await setGuestDecoyPin(pin);
};

/* --------------------------------------------------------------------------
   6. 30-DAY BILLS PROJECTOR + SMART V54 ALERTS & RECURRING APPROVAL
   -------------------------------------------------------------------------- */
function compute30DayCashflowProjection(daysAhead = 30) {
  const todayStr =
    typeof getTodayString === "function"
      ? getTodayString()
      : new Date().toISOString().slice(0, 10);
  const startBal =
    typeof calculateFinancialBalances === "function"
      ? calculateFinancialBalances().currentAvailableBalance
      : 0;

  const events = [];
  const dToday = new Date(`${todayStr}T00:00:00`);
  for (let offset = 0; offset <= daysAhead; offset++) {
    const cur = new Date(dToday.getTime() + offset * 86400000);
    const curStr = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, "0")}-${String(cur.getDate()).padStart(2, "0")}`;
    const dom = cur.getDate();

    (State.recurring || []).forEach((r) => {
      if (!r || r.active === false) return;
      const rDom = Number(r.dayOfMonth) || 1;
      if (rDom === dom && r.lastExecutedDate !== curStr) {
        events.push({
          date: curStr,
          title: `Định kỳ: ${r.title}`,
          delta: r.type === "income" ? Number(r.amount) || 0 : -(Number(r.amount) || 0),
        });
      }
    });

    (State.loans || []).forEach((l) => {
      if (l && !l.settled && l.dueDate === curStr && typeof computeLoanMath === "function") {
        const m = computeLoanMath(l, curStr);
        if (m.remaining > 0) {
          events.push({
            date: curStr,
            title: `${l.direction === "borrow" ? "Trả nợ" : "Thu nợ"} ${l.personName}`,
            delta: l.direction === "borrow" ? -m.remaining : m.remaining,
          });
        }
      }
    });

    (State.installments || []).forEach((inst) => {
      if (inst && !inst.settled && typeof computeInstallmentMath === "function") {
        const m = computeInstallmentMath(inst, curStr);
        if (!m.isSettled && m.nextDueDate === curStr && m.monthlyPayment > 0) {
          events.push({
            date: curStr,
            title: `Trả góp ${inst.itemName} (kỳ ${m.paidMonths + 1}/${m.totalMonths})`,
            delta: -m.monthlyPayment,
          });
        }
      }
    });
  }

  let running = startBal;
  let lowestBalance = startBal;
  let lowestDate = todayStr;
  const timeline = events.map((ev) => {
    running += ev.delta;
    if (running < lowestBalance) {
      lowestBalance = running;
      lowestDate = ev.date;
    }
    return { ...ev, runningBalance: running };
  });

  return { startBalance: startBal, endBalance: running, lowestBalance, lowestDate, riskNegative: lowestBalance < 0, timeline };
}
window.compute30DayCashflowProjection = compute30DayCashflowProjection;

function refreshSidebarLiveBadges() {
  const wb = document.getElementById("sidebarWalletsBadge");
  if (wb) wb.textContent = `${State.wallets?.length || 0} ví`;
  const tb = document.getElementById("sidebarTxCountBadge");
  if (tb) tb.textContent = `${State.transactions?.length || 0} GD`;
  const lb = document.getElementById("sidebarLoansBadge");
  if (lb) {
    const activeLoans = (State.loans || []).filter((l) => l && !computeLoanMath?.(l)?.isSettled).length;
    lb.textContent = State.isGuestDecoyMode ? "Ẩn" : `${activeLoans} khoản`;
  }
  const db = document.getElementById("sidebarDriverBadge");
  if (db) {
    db.textContent = State.activeDriverShift
      ? `${State.activeDriverShift.trips?.length || 0} cuốc`
      : "Ca chạy";
  }
  const ib = document.getElementById("sidebarInstallmentsBadge");
  if (ib) {
    const activeInst = (State.installments || []).filter((x) => x && (typeof computeInstallmentMath !== "function" || !computeInstallmentMath(x).isSettled)).length;
    ib.textContent = State.isGuestDecoyMode ? "Ẩn" : `${activeInst} gói`;
  }
}
window.refreshSidebarLiveBadges = refreshSidebarLiveBadges;

function toggleRecurringManualApproveSetting(enabled) {
  const val = Boolean(enabled);
  if (!State.settings) State.settings = {};
  State.settings.recurring_manual_approve = val;
  if (typeof DB !== "undefined" && DB.put) {
    DB.put("settings", { key: "recurring_manual_approve", value: val });
  }
  showToast(val ? "✓ Đã bật Duyệt định kỳ thủ công 1 chạm trong Thông báo!" : "Đã chuyển về Tự động ghi định kỳ");
}
window.toggleRecurringManualApproveSetting = toggleRecurringManualApproveSetting;
