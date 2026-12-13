/* ==========================================================================
   FINMASTER V54: SỔ CHO VAY & QUẢN LÝ NỢ CHUYÊN SÂU (#screen-loans)
   - Hỗ trợ 2 chiều: Tôi Cho Vay (Phải thu) & Tôi Đi Vay (Phải trả)
   - 3 chế độ lãi: Không lãi, % / tháng, Trả góp nhiều kỳ
   - Trả 1 phần (Partial Repayment), gộp nhóm theo Người vay, Phiếu đối soát PNG
   ========================================================================== */

let _loanFormDirection = "lend";

function computeLoanMath(loan, refDateStr = null) {
  const todayStr =
    refDateStr ||
    (typeof getTodayString === "function"
      ? getTodayString()
      : new Date().toISOString().slice(0, 10));
  const principal = Math.max(0, Number(loan?.principal ?? loan?.amount) || 0);
  const ratePct = Math.max(0, Number(loan?.interestRatePct) || 0);
  const mode = loan?.interestMode || "none";
  const installments = Math.max(1, parseInt(loan?.installmentsCount, 10) || 1);
  const paidAmount = Math.max(0, Number(loan?.paidAmount) || 0);

  const startStr = loan?.startDate || todayStr;
  const dueStr = loan?.dueDate || "";
  const dStart = new Date(`${startStr}T00:00:00`);
  const dToday = new Date(`${todayStr}T00:00:00`);
  const elapsedDays = Math.max(0, Math.round((dToday - dStart) / 86400000));
  const elapsedMonths = Math.max(1, elapsedDays / 30);

  let accruedInterest = 0;
  if (mode === "monthly_pct" && ratePct > 0) {
    accruedInterest = Math.round(principal * (ratePct / 100) * elapsedMonths);
  } else if (mode === "installment" && ratePct > 0) {
    accruedInterest = Math.round(principal * (ratePct / 100) * installments);
  }

  const totalDue = principal + accruedInterest;
  const remaining = Math.max(0, totalDue - paidAmount);
  const isSettled = Boolean(loan?.settled) || (totalDue > 0 && remaining === 0);
  const progressPct = totalDue > 0 ? Math.min(100, Math.round((paidAmount / totalDue) * 100)) : 0;

  let overdueDays = 0;
  if (!isSettled && dueStr && dueStr < todayStr) {
    const dDue = new Date(`${dueStr}T00:00:00`);
    overdueDays = Math.max(1, Math.round((dToday - dDue) / 86400000));
  }

  let daysUntilDue = null;
  if (!isSettled && dueStr && dueStr >= todayStr) {
    const dDue = new Date(`${dueStr}T00:00:00`);
    daysUntilDue = Math.round((dDue - dToday) / 86400000);
  }

  return {
    principal,
    accruedInterest,
    totalDue,
    paidAmount,
    remaining,
    progressPct,
    isSettled,
    isOverdue: overdueDays > 0,
    overdueDays,
    daysUntilDue,
    perInstallmentAmt: Math.round(totalDue / installments),
  };
}
window.computeLoanMath = computeLoanMath;

function getCombinedLoanRecords() {
  const explicitLoans = (State.loans || []).map((l) => ({ ...l, _source: "loans" }));
  // Surface legacy open isDebt expenses if user created via Quick Add without opening Loans modal
  const legacyDebts = (State.transactions || [])
    .filter((t) => t && t.isDebt && t.type === "expense" && !t.linkedLoanId)
    .map((t) => ({
      id: `txdebt_${t.id}`,
      _txId: t.id,
      _source: "legacy_tx",
      direction: "lend",
      personName: t.debtorName || t.note || "Khách mượn",
      phone: "",
      principal: Number(t.amount) || 0,
      paidAmount: t.debtSettled ? Number(t.amount) || 0 : 0,
      settled: Boolean(t.debtSettled),
      interestMode: "none",
      interestRatePct: 0,
      installmentsCount: 1,
      startDate: t.date,
      dueDate: "",
      walletId: t.walletId || "w_cash",
      note: t.note || "Khoản cho mượn từ Sổ GD",
      repayments: [],
    }));
  return [...explicitLoans, ...legacyDebts];
}
window.getCombinedLoanRecords = getCombinedLoanRecords;

window.setLoansTabMode = (mode) => {
  State.loanTabMode = mode || "lend";
  document.querySelectorAll("#loansModeTabs .segment-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.lmode === State.loanTabMode);
  });
  window.FinMasterMotion?.refreshGliders?.();
  if (typeof triggerHaptic === "function") triggerHaptic("selection");
  renderLoansScreen();
};

window.setLoansSearchQuery = (q) => {
  State.loanSearch = String(q || "").trim().toLowerCase();
  renderLoansScreen();
};

window.setLoanFormDirection = (dir) => {
  _loanFormDirection = dir === "borrow" ? "borrow" : "lend";
  document.getElementById("loanDirLendBtn")?.classList.toggle("active", _loanFormDirection === "lend");
  document.getElementById("loanDirBorrowBtn")?.classList.toggle("active", _loanFormDirection === "borrow");
  const title = document.getElementById("loanFormModalTitle");
  if (title && !document.getElementById("loanFormId")?.value) {
    title.textContent = _loanFormDirection === "lend" ? "Thêm khoản cho vay" : "Thêm khoản đi vay";
  }
  window.FinMasterMotion?.refreshGliders?.();
};

window.toggleLoanInstallmentRow = () => {
  const mode = document.getElementById("loanInterestModeSelect")?.value;
  const col = document.getElementById("loanInstallmentCol");
  if (col) col.style.opacity = mode === "installment" ? "1" : "0.55";
};

function populateLoanWalletSelects() {
  const optsHtml = (State.wallets || [])
    .map((w) => `<option value="${w.id}">${w.name}</option>`)
    .join("");
  ["loanWalletSelect", "loanRepayWalletSelect"].forEach((id) => {
    const sel = document.getElementById(id);
    if (sel) sel.innerHTML = optsHtml;
  });
}

function renderLoansScreen() {
  const container = document.getElementById("loansCardsContainer");
  if (!container) return;

  if (State.isGuestDecoyMode) {
    const mainAmtEl = document.getElementById("loansHeroMainAmount");
    if (mainAmtEl) mainAmtEl.textContent = "0 ₫";
    container.innerHTML = `
      <div class="editorial-card" style="text-align:center;padding:28px 16px;">
        <div style="font-size:0.86rem;font-weight:800;color:var(--text-primary);">Chế độ Khách đang bật</div>
        <div style="font-size:0.74rem;color:var(--text-secondary);margin-top:4px;">Mở khóa bằng mã PIN chính để xem Sổ Cho Vay.</div>
      </div>
    `;
    return;
  }

  const records = getCombinedLoanRecords();
  let totalLendRemain = 0;
  let totalCollected = 0;
  let totalBorrowRemain = 0;
  let expectedInterest = 0;
  let overdueCount = 0;

  records.forEach((l) => {
    const m = computeLoanMath(l);
    if (l.direction === "borrow") {
      if (!m.isSettled) totalBorrowRemain += m.remaining;
    } else {
      if (!m.isSettled) {
        totalLendRemain += m.remaining;
        expectedInterest += Math.max(0, m.accruedInterest);
      }
      totalCollected += m.paidAmount;
    }
    if (m.isOverdue) overdueCount++;
  });

  const setTxt = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = State.isBalanceHidden ? "•••••• ₫" : val;
  };
  const mode = State.loanTabMode || "lend";
  const topLbl = document.getElementById("loansHeroTopLabel");
  if (topLbl) {
    topLbl.innerHTML =
      mode === "borrow"
        ? '<i data-lucide="arrow-down-left" style="width:13px;height:13px"></i><span>Tôi đang đi vay (Còn phải trả)</span>'
        : '<i data-lucide="hand-coins" style="width:13px;height:13px"></i><span>Đang cho vay (Còn phải thu)</span>';
  }
  setTxt("loansHeroMainAmount", formatVND(mode === "borrow" ? totalBorrowRemain : totalLendRemain));
  setTxt("loansHeroCollected", `+${formatVND(totalCollected)}`);
  setTxt("loansHeroBorrowRemain", formatVND(totalBorrowRemain));
  setTxt("loansHeroExpectedInterest", `+${formatVND(expectedInterest)}`);

  const netDebt = totalLendRemain - totalBorrowRemain;
  const netPill = document.getElementById("loansNetBalancePill");
  if (netPill) {
    netPill.textContent = State.isBalanceHidden
      ? "Ròng: ••••••"
      : `Ròng: ${netDebt >= 0 ? "+" : "-"}${formatShortVND(Math.abs(netDebt))}`;
  }

  const odBadge = document.getElementById("loansOverdueCountBadge");
  if (odBadge) {
    odBadge.textContent = `${overdueCount} quá hạn`;
    odBadge.style.background = overdueCount > 0 ? "rgba(220,38,38,0.82)" : "rgba(15,23,42,0.34)";
  }

  const insightBar = document.getElementById("loansQuickInsightBar");
  if (insightBar) {
    const dueSoonCount = records.filter((l) => {
      const m = computeLoanMath(l);
      return !m.isSettled && !m.isOverdue && m.daysUntilDue !== null && m.daysUntilDue <= 5;
    }).length;
    if (overdueCount > 0 || dueSoonCount > 0 || records.length > 0) {
      insightBar.style.display = "flex";
      const alertText =
        overdueCount > 0
          ? `<span class="loan-status-pill overdue">⚠ ${overdueCount} khoản quá hạn</span>`
          : dueSoonCount > 0
            ? `<span class="loan-status-pill soon">⏰ ${dueSoonCount} khoản sắp đến hạn</span>`
            : `<span style="color:var(--text-primary);">📋 ${records.filter((l) => !computeLoanMath(l).isSettled).length} khoản đang theo dõi</span>`;
      insightBar.innerHTML = `
        <div style="display:flex;align-items:center;gap:6px;min-width:0;">${alertText}</div>
        <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
          ${overdueCount > 0 ? `<button type="button" class="loan-act-btn" onclick="setLoansTabMode('overdue')">Xem quá hạn</button>` : ""}
          ${typeof exportScopedCsvReport === "function" ? `<button type="button" class="loan-act-btn" onclick="exportScopedCsvReport('loans')">Xuất CSV</button>` : ""}
        </div>
      `;
    } else {
      insightBar.style.display = "none";
    }
  }

  const q = State.loanSearch || "";
  const filtered = records.filter((l) => {
    const m = computeLoanMath(l);
    if (mode === "lend" && (l.direction === "borrow" || m.isSettled)) return false;
    if (mode === "borrow" && (l.direction !== "borrow" || m.isSettled)) return false;
    if (mode === "overdue" && !m.isOverdue) return false;
    if (mode === "settled" && !m.isSettled) return false;
    if (q) {
      const blob = `${l.personName || ""} ${l.phone || ""} ${l.note || ""}`.toLowerCase();
      if (!blob.includes(q)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = typeof getKitbitzEmptySvg === "function"
      ? getKitbitzEmptySvg("tx")
      : '<div class="editorial-card" style="text-align:center;padding:26px;">Không có khoản nào trong mục này.</div>';
    if (typeof refreshIcons === "function") refreshIcons(container);
    return;
  }

  // Group by borrower/lender name
  const grouped = new Map();
  filtered.forEach((l) => {
    const key = String(l.personName || "Khác").trim().toLowerCase();
    if (!grouped.has(key)) grouped.set(key, { name: l.personName || "Khác", phone: l.phone || "", items: [], totalRemain: 0 });
    const g = grouped.get(key);
    if (!g.phone && l.phone) g.phone = l.phone;
    g.items.push(l);
    g.totalRemain += computeLoanMath(l).remaining;
  });

  container.innerHTML = Array.from(grouped.values())
    .sort((a, b) => b.totalRemain - a.totalRemain)
    .map((group) => {
      const groupCardsHtml = group.items
        .map((l) => {
          const m = computeLoanMath(l);
          const isBorrow = l.direction === "borrow";
          const rateBadge =
            l.interestMode === "monthly_pct"
              ? `${l.interestRatePct}%/thg`
              : l.interestMode === "installment"
                ? `${l.installmentsCount} kỳ · ${l.interestRatePct}%`
                : "Không lãi";
          let statusBadge = `<span class="loan-status-pill">${rateBadge}</span>`;
          if (m.isSettled) {
            statusBadge = `<span class="loan-status-pill settled">✓ Đã tất toán</span>`;
          } else if (m.isOverdue) {
            statusBadge = `<span class="loan-status-pill overdue">Quá hạn ${m.overdueDays}ng</span>`;
          } else if (m.daysUntilDue !== null && m.daysUntilDue <= 5) {
            statusBadge = `<span class="loan-status-pill soon">Còn ${m.daysUntilDue}ng</span>`;
          }

          const reps = Array.isArray(l.repayments) ? l.repayments : [];
          const repayLogsHtml =
            reps.length > 0
              ? `<div class="loan-repay-drawer" id="loanRepayDrawer_${l.id}" style="display:none;">
                  ${reps
                    .slice()
                    .reverse()
                    .map(
                      (rp) => `
                        <div class="loan-repay-log-row">
                          <span>${formatDateDisplay(rp.date)}${rp.note ? ` · ${rp.note}` : ""}</span>
                          <strong class="privacy-sensitive" style="color:var(--income)">+${formatShortVND(rp.amount)}</strong>
                        </div>
                      `,
                    )
                    .join("")}
                </div>`
              : "";

          const actionBtns =
            l._source === "legacy_tx"
              ? `<button type="button" class="loan-act-btn primary" onclick="settleDebtTransaction('${l._txId}')"><i data-lucide="check" style="width:12px;height:12px"></i>Thu đủ</button>`
              : `
                ${!m.isSettled ? `<button type="button" class="loan-act-btn primary" onclick="openLoanRepayModal('${l.id}')"><i data-lucide="coins" style="width:12px;height:12px"></i>${isBorrow ? "Trả 1 phần" : "Thu 1 phần"}</button>` : ""}
                ${!m.isSettled ? `<button type="button" class="loan-act-btn success" onclick="settleLoanFull('${l.id}')"><i data-lucide="check-circle" style="width:12px;height:12px"></i>Tất toán</button>` : ""}
                ${reps.length > 0 ? `<button type="button" class="loan-act-btn" onclick="toggleLoanRepayDrawer('${l.id}')"><i data-lucide="history" style="width:12px;height:12px"></i>${reps.length} đợt</button>` : ""}
                <button type="button" class="loan-act-btn" onclick="exportLoanStatementPng('${l.id}')" title="Xuất phiếu ảnh"><i data-lucide="file-text" style="width:12px;height:12px"></i>Phiếu</button>
                <button type="button" class="loan-act-btn" onclick="openLoanFormModal('${l.id}')" title="Sửa"><i data-lucide="pencil" style="width:12px;height:12px"></i></button>
                <button type="button" class="loan-act-btn danger" onclick="deleteLoanRecord('${l.id}')" title="Xóa"><i data-lucide="trash-2" style="width:12px;height:12px"></i></button>
              `;

          return `
            <div class="loan-contract-item">
              <div class="lci-top">
                <div style="min-width:0;flex:1;">
                  <div class="lci-note">${l.note || (isBorrow ? "Khoản đi vay" : "Khoản cho vay")}</div>
                  <div class="lci-meta">Ngày ${formatDateDisplay(l.startDate)}${l.dueDate ? ` · Hạn ${formatDateDisplay(l.dueDate)}` : ""} · ${rateBadge}</div>
                </div>
                <div style="text-align:right;flex-shrink:0;">
                  <div class="lci-remain privacy-sensitive" style="color:${isBorrow ? "var(--expense)" : "var(--primary)"}">${State.isBalanceHidden ? "•••••• ₫" : formatVND(m.remaining)}</div>
                  ${statusBadge}
                </div>
              </div>
              <div class="loan-progress-track">
                <div class="loan-progress-fill" style="width:${m.progressPct}%"></div>
              </div>
              <div class="lci-sub-stats privacy-sensitive">
                <span>Gốc: ${formatShortVND(m.principal)}${m.accruedInterest > 0 ? ` · Lãi: +${formatShortVND(m.accruedInterest)}` : ""}</span>
                <span>Đã trả: ${formatShortVND(m.paidAmount)} (${m.progressPct}%)</span>
              </div>
              <div class="lci-actions">${actionBtns}</div>
              ${repayLogsHtml}
            </div>
          `;
        })
        .join("");

      return `
        <div class="editorial-card loan-person-card">
          <div class="lpc-header">
            <div style="display:flex;align-items:center;gap:9px;min-width:0;">
              <div class="lpc-avatar">${String(group.name || "?").trim().charAt(0).toUpperCase()}</div>
              <div style="min-width:0;">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <span class="lpc-name">${group.name}</span>
                  ${group.phone ? `<button type="button" class="lpc-phone-pill" onclick="copyLoanPhone('${String(group.phone).replace(/'/g, "")}')"><i data-lucide="phone" style="width:10px;height:10px"></i>${group.phone}</button>` : ""}
                </div>
                <div class="lpc-count">${group.items.length} hợp đồng</div>
              </div>
            </div>
            <div style="text-align:right;flex-shrink:0;">
              <div style="font-size:0.62rem;color:var(--text-muted);font-weight:700;">Còn lại</div>
              <div class="privacy-sensitive" style="font-size:0.94rem;font-weight:900;color:var(--primary)">${State.isBalanceHidden ? "•••••• ₫" : formatVND(group.totalRemain)}</div>
            </div>
          </div>
          <div class="lpc-contracts">${groupCardsHtml}</div>
        </div>
      `;
    })
    .join("");

  if (typeof refreshIcons === "function") refreshIcons(container);
}
window.renderLoansScreen = renderLoansScreen;

window.toggleLoanRepayDrawer = (loanId) => {
  const drawer = document.getElementById(`loanRepayDrawer_${loanId}`);
  if (!drawer) return;
  drawer.style.display = drawer.style.display === "none" ? "flex" : "none";
};

window.copyLoanPhone = (phone) => {
  if (!phone) return;
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(phone).catch(() => {});
  }
  if (typeof showToast === "function") showToast(`Đã chép SĐT: ${phone}`);
};

window.applyLoanQuickPerson = (name, phone) => {
  const pEl = document.getElementById("loanPersonInput");
  const phEl = document.getElementById("loanPhoneInput");
  if (pEl) pEl.value = name || "";
  if (phEl) phEl.value = phone || "";
};

window.applyLoanFormDueOffset = (days) => {
  const startStr = document.getElementById("loanStartDateInput")?.value || getTodayString();
  const base = new Date(`${startStr}T00:00:00`);
  if (Number.isNaN(base.getTime())) return;
  base.setDate(base.getDate() + (Number(days) || 0));
  const pad2 = (n) => String(n).padStart(2, "0");
  const dueStr = `${base.getFullYear()}-${pad2(base.getMonth() + 1)}-${pad2(base.getDate())}`;
  const dueInp = document.getElementById("loanDueDateInput");
  if (dueInp) dueInp.value = dueStr;
  window.updateLoanFormPreview();
};

window.updateLoanFormPreview = () => {
  const box = document.getElementById("loanFormPreviewBox");
  if (!box) return;
  const principal = parseVNDInput(document.getElementById("loanAmountInput")?.value || "0");
  const interestMode = document.getElementById("loanInterestModeSelect")?.value || "none";
  const interestRatePct = parseFloat(document.getElementById("loanRateInput")?.value || "0") || 0;
  const installmentsCount = Math.max(1, parseInt(document.getElementById("loanInstallmentsInput")?.value || "1", 10) || 1);
  const startDate = document.getElementById("loanStartDateInput")?.value || getTodayString();
  const dueDate = document.getElementById("loanDueDateInput")?.value || "";
  const calc = computeLoanMath({ principal, interestMode, interestRatePct, installmentsCount, startDate, dueDate }, dueDate || startDate);
  const suffix = interestMode === "installment" && installmentsCount > 1 ? ` · ${formatShortVND(calc.perInstallmentAmt)}/kỳ` : "";
  box.innerHTML = `
    <span>Tổng thu/trả dự kiến${calc.accruedInterest > 0 ? ` (lãi +${formatShortVND(calc.accruedInterest)})` : ""}${suffix}:</span>
    <strong style="color:var(--primary)">${formatVND(calc.totalDue)}</strong>
  `;
};

let _repayModalRemainAmt = 0;
window.applyLoanRepayPct = (pct) => {
  const inp = document.getElementById("loanRepayAmountInput");
  if (!inp || _repayModalRemainAmt <= 0) return;
  const amt = pct >= 100 ? _repayModalRemainAmt : Math.round((_repayModalRemainAmt * pct) / 100);
  inp.value = formatNumberOnly(amt);
};

window.openLoanFormModal = (loanId = null) => {
  populateLoanWalletSelects();
  const existing = loanId ? (State.loans || []).find((l) => l.id === loanId) : null;
  document.getElementById("loanFormId").value = existing?.id || "";
  document.getElementById("loanPersonInput").value = existing?.personName || "";
  document.getElementById("loanPhoneInput").value = existing?.phone || "";
  document.getElementById("loanAmountInput").value = existing ? formatNumberOnly(existing.principal) : "";
  document.getElementById("loanInterestModeSelect").value = existing?.interestMode || "none";
  document.getElementById("loanRateInput").value = existing?.interestRatePct ?? 0;
  document.getElementById("loanInstallmentsInput").value = existing?.installmentsCount ?? 1;
  document.getElementById("loanStartDateInput").value = existing?.startDate || getTodayString();
  document.getElementById("loanDueDateInput").value = existing?.dueDate || "";
  document.getElementById("loanWalletSelect").value = existing?.walletId || State.wallets?.[0]?.id || "w_cash";
  document.getElementById("loanSyncTxSelect").value = existing ? "0" : "1";
  document.getElementById("loanNoteInput").value = existing?.note || "";
  setLoanFormDirection(existing?.direction || (State.loanTabMode === "borrow" ? "borrow" : "lend"));
  toggleLoanInstallmentRow();
  window.updateLoanFormPreview();

  const recentStrip = document.getElementById("loanRecentPeopleChips");
  if (recentStrip) {
    const uniq = new Map();
    (State.loans || []).forEach((l) => {
      const k = String(l.personName || "").trim().toLowerCase();
      if (k && !uniq.has(k)) uniq.set(k, { name: l.personName.trim(), phone: l.phone || "" });
    });
    const list = Array.from(uniq.values()).slice(0, 5);
    if (list.length > 0 && !existing) {
      recentStrip.style.display = "flex";
      recentStrip.innerHTML = list
        .map(
          (c) =>
            `<button type="button" class="chip-btn quick-chip-btn" onclick="applyLoanQuickPerson('${c.name.replace(/'/g, "")}','${c.phone.replace(/'/g, "")}')">${c.name}</button>`,
        )
        .join("");
    } else {
      recentStrip.style.display = "none";
      recentStrip.innerHTML = "";
    }
  }

  const slider = document.getElementById("swipeLoanFormConfirm");
  if (slider && !slider._v54Bound && typeof attachSlideToConfirm === "function") {
    slider._v54Bound = true;
    attachSlideToConfirm(slider, {
      text: "Trượt sang phải để lưu khoản",
      confirmText: "Thả để lưu...",
      doneText: "Đang lưu...",
      onConfirm: async () => {
        await saveLoanRecord();
        slider._slideController?.reset?.();
      },
    });
  } else {
    slider?._slideController?.reset?.();
  }

  if (typeof openModalSmooth === "function") openModalSmooth("loanFormModal");
  else document.getElementById("loanFormModal")?.classList.add("active");
};

async function saveLoanRecord() {
  const idInput = document.getElementById("loanFormId")?.value;
  const personName = document.getElementById("loanPersonInput")?.value.trim();
  const phone = document.getElementById("loanPhoneInput")?.value.trim() || "";
  const principal = parseVNDInput(document.getElementById("loanAmountInput")?.value || "0");
  const interestMode = document.getElementById("loanInterestModeSelect")?.value || "none";
  const interestRatePct = parseFloat(document.getElementById("loanRateInput")?.value || "0") || 0;
  const installmentsCount = parseInt(document.getElementById("loanInstallmentsInput")?.value || "1", 10) || 1;
  const startDate = document.getElementById("loanStartDateInput")?.value || getTodayString();
  const dueDate = document.getElementById("loanDueDateInput")?.value || "";
  const walletId = document.getElementById("loanWalletSelect")?.value || "w_cash";
  const syncTx = document.getElementById("loanSyncTxSelect")?.value === "1";
  const note = document.getElementById("loanNoteInput")?.value.trim() || "";

  if (!personName) {
    showToast("Vui lòng nhập tên người liên quan!", true);
    return false;
  }
  if (!principal || principal <= 0) {
    showToast("Số tiền gốc phải lớn hơn 0!", true);
    return false;
  }

  const prev = idInput ? (State.loans || []).find((l) => l.id === idInput) : null;
  const now = Date.now();
  const loanRec = {
    id: prev?.id || `loan_${now}_${Math.floor(Math.random() * 999)}`,
    direction: _loanFormDirection,
    personName,
    phone,
    principal,
    paidAmount: prev?.paidAmount || 0,
    settled: Boolean(prev?.settled),
    interestMode,
    interestRatePct,
    installmentsCount,
    startDate,
    dueDate,
    walletId,
    note,
    repayments: prev?.repayments || [],
    createdAt: prev?.createdAt || now,
    updatedAt: now,
  };

  if (typeof DB !== "undefined" && DB.put) {
    await DB.put("loans", loanRec);
  }
  if (!prev) {
    State.loans.unshift(loanRec);
    if (syncTx) {
      const catId =
        loanRec.direction === "lend"
          ? State.categories?.find((c) => c.type === "expense")?.id || "c_other_exp"
          : State.categories?.find((c) => c.type === "income")?.id || "c_other_inc";
      const txRec = {
        id: `tx_loan_${now}`,
        type: loanRec.direction === "lend" ? "expense" : "income",
        amount: principal,
        categoryId: catId,
        walletId,
        date: startDate,
        note: `${loanRec.direction === "lend" ? `Cho ${personName} vay` : `Vay từ ${personName}`}${note ? `: ${note}` : ""}`,
        linkedLoanId: loanRec.id,
        createdAt: now,
      };
      if (typeof DB !== "undefined" && DB.put) await DB.put("transactions", txRec);
      State.transactions.unshift(txRec);
    }
  } else {
    const idx = State.loans.findIndex((l) => l.id === loanRec.id);
    if (idx !== -1) State.loans[idx] = loanRec;
  }

  if (typeof triggerHaptic === "function") triggerHaptic("success");
  if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
  if (typeof closeModalSmooth === "function") closeModalSmooth("loanFormModal");
  else document.getElementById("loanFormModal")?.classList.remove("active");
  showToast(prev ? "✓ Đã cập nhật sổ nợ!" : "✓ Đã ghi vào Sổ Cho Vay!");
  if (typeof renderAllScreens === "function") renderAllScreens();
  return true;
}
window.saveLoanRecord = saveLoanRecord;

window.openLoanRepayModal = (loanId) => {
  populateLoanWalletSelects();
  const loan = (State.loans || []).find((l) => l.id === loanId);
  if (!loan) return;
  const m = computeLoanMath(loan);
  _repayModalRemainAmt = m.remaining;
  document.getElementById("loanRepayTargetId").value = loan.id;
  document.getElementById("loanRepayTitle").textContent =
    loan.direction === "borrow" ? `Trả nợ: ${loan.personName}` : `Thu nợ: ${loan.personName}`;
  document.getElementById("loanRepaySummaryBox").innerHTML = `
    <div><strong>Tổng gốc + lãi:</strong> ${formatVND(m.totalDue)}</div>
    <div><strong>Còn lại:</strong> <span style="color:var(--primary);font-weight:900">${formatVND(m.remaining)}</span></div>
  `;
  document.getElementById("loanRepayAmountInput").value = formatNumberOnly(m.remaining);
  document.getElementById("loanRepayDateInput").value = getTodayString();
  document.getElementById("loanRepayWalletSelect").value = loan.walletId || "w_cash";
  document.getElementById("loanRepayNoteInput").value = "";

  const slider = document.getElementById("swipeLoanRepayConfirm");
  if (slider && !slider._v54Bound && typeof attachSlideToConfirm === "function") {
    slider._v54Bound = true;
    attachSlideToConfirm(slider, {
      text: "Trượt sang phải để xác nhận thu/trả",
      confirmText: "Thả để xác nhận...",
      doneText: "Đang xử lý...",
      onConfirm: async () => {
        await executeLoanRepayment();
        slider._slideController?.reset?.();
      },
    });
  } else {
    slider?._slideController?.reset?.();
  }

  if (typeof openModalSmooth === "function") openModalSmooth("loanRepayModal");
  else document.getElementById("loanRepayModal")?.classList.add("active");
};

async function executeLoanRepayment(directLoanId = null, directAmount = null, directWalletId = null) {
  const loanId = directLoanId || document.getElementById("loanRepayTargetId")?.value;
  const loan = (State.loans || []).find((l) => l.id === loanId);
  if (!loan) return false;
  const payAmt =
    directAmount !== null
      ? Number(directAmount) || 0
      : parseVNDInput(document.getElementById("loanRepayAmountInput")?.value || "0");
  if (!payAmt || payAmt <= 0) {
    showToast("Số tiền thu/trả phải lớn hơn 0!", true);
    return false;
  }

  const walletId = directWalletId || document.getElementById("loanRepayWalletSelect")?.value || loan.walletId || "w_cash";
  const dateStr = document.getElementById("loanRepayDateInput")?.value || (typeof getTodayString === "function" ? getTodayString() : new Date().toISOString().slice(0, 10));
  const noteStr = document.getElementById("loanRepayNoteInput")?.value.trim() || "";

  const now = Date.now();
  loan.paidAmount = (Number(loan.paidAmount) || 0) + payAmt;
  if (!Array.isArray(loan.repayments)) loan.repayments = [];
  loan.repayments.push({ id: `rep_${now}`, amount: payAmt, date: dateStr, walletId, note: noteStr });
  const mathAfter = computeLoanMath(loan, dateStr);
  loan.settled = mathAfter.isSettled;
  loan.updatedAt = now;

  if (typeof DB !== "undefined" && DB.put) {
    await DB.put("loans", loan);
  }

  // Record cashflow transaction in main ledger
  const isBorrow = loan.direction === "borrow";
  const catId = isBorrow
    ? State.categories?.find((c) => c.type === "expense")?.id || "c_other_exp"
    : State.categories?.find((c) => c.type === "income")?.id || "c_other_inc";
  const repTx = {
    id: `tx_rep_${now}`,
    type: isBorrow ? "expense" : "income",
    amount: payAmt,
    categoryId: catId,
    walletId,
    date: dateStr,
    note: `${isBorrow ? `Trả nợ ${loan.personName}` : `Thu nợ từ ${loan.personName}`}${noteStr ? `: ${noteStr}` : ""}`,
    linkedLoanId: loan.id,
    createdAt: now,
  };
  if (typeof DB !== "undefined" && DB.put) await DB.put("transactions", repTx);
  State.transactions.unshift(repTx);

  if (typeof closeModalSmooth === "function") closeModalSmooth("loanRepayModal");
  else document.getElementById("loanRepayModal")?.classList.remove("active");
  if (typeof triggerHaptic === "function") triggerHaptic("success");
  if (typeof launchConfetti === "function" && loan.settled) launchConfetti();
  showToast(
    loan.settled
      ? `🎉 Đã tất toán xong khoản của ${loan.personName}!`
      : `✓ Đã ghi nhận ${formatVND(payAmt)} · Còn lại ${formatVND(mathAfter.remaining)}`,
  );
  if (typeof renderAllScreens === "function") renderAllScreens();
  return true;
}
window.executeLoanRepayment = executeLoanRepayment;

window.settleLoanFull = async (loanId) => {
  const loan = (State.loans || []).find((l) => l.id === loanId);
  if (!loan) return;
  const m = computeLoanMath(loan);
  if (m.remaining <= 0) return;
  await executeLoanRepayment(loanId, m.remaining, loan.walletId || "w_cash");
};

window.deleteLoanRecord = (loanId) => {
  const loan = (State.loans || []).find((l) => l.id === loanId);
  if (!loan) return;
  showConfirmDialog(
    "Chuyển khoản nợ vào Thùng rác",
    `Đưa khoản của "${loan.personName}" (${formatVND(loan.principal)}) vào Thùng rác (giữ 30 ngày)?`,
    async () => {
      if (typeof moveEntityToTrash === "function") {
        await moveEntityToTrash("loan", loan);
      } else if (typeof DB !== "undefined" && DB.delete) {
        await DB.delete("loans", loan.id);
      }
      State.loans = (State.loans || []).filter((l) => l.id !== loan.id);
      if (typeof renderAllScreens === "function") renderAllScreens();
      showToast("Đã chuyển vào Thùng rác 30 ngày!");
    },
  );
};

window.exportLoanStatementPng = (loanId) => {
  const loan = (State.loans || []).find((l) => l.id === loanId);
  if (!loan || typeof document === "undefined") return;
  const m = computeLoanMath(loan);
  const canvas = document.createElement("canvas");
  if (!canvas || typeof canvas.getContext !== "function") return;
  canvas.width = 720;
  canvas.height = 820;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 720, 820);
  grad.addColorStop(0, "#0F172A");
  grad.addColorStop(1, "#0E3834");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 820);

  ctx.fillStyle = "#7FE0B8";
  ctx.font = "800 24px system-ui, -apple-system, sans-serif";
  ctx.fillText("FINMASTER · PHIẾU ĐỐI SOÁT CÔNG NỢ", 48, 80);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 40px system-ui, -apple-system, sans-serif";
  ctx.fillText(loan.personName || "Khách hàng", 48, 145);

  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.font = "600 22px system-ui, -apple-system, sans-serif";
  ctx.fillText(`${loan.direction === "borrow" ? "Khoản tôi vay" : "Khoản cho vay"} · Ngày ${formatDateDisplay(loan.startDate)}`, 48, 185);

  const rows = [
    ["Số tiền gốc", formatVND(m.principal)],
    ["Tiền lãi phát sinh", `+${formatVND(m.accruedInterest)}`],
    ["Đã thanh toán", `-${formatVND(m.paidAmount)}`],
    ["CÒN PHẢI TRẢ", formatVND(m.remaining)],
  ];
  rows.forEach(([k, v], i) => {
    const y = 240 + i * 110;
    ctx.fillStyle = i === 3 ? "rgba(45,168,123,0.22)" : "rgba(255,255,255,0.08)";
    ctx.fillRect(48, y, 624, 92);
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.font = "600 20px system-ui, -apple-system, sans-serif";
    ctx.fillText(k, 72, y + 36);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 30px system-ui, -apple-system, sans-serif";
    ctx.fillText(v, 72, y + 74);
  });

  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.font = "600 18px system-ui, -apple-system, sans-serif";
  ctx.fillText(`Ghi chú: ${loan.note || "Không có"}`, 48, 720);
  ctx.fillText(`Hạn hẹn: ${loan.dueDate ? formatDateDisplay(loan.dueDate) : "Linh hoạt"} · 100% Offline`, 48, 756);

  const a = document.createElement("a");
  a.download = `PhieuNo_${(loan.personName || "Khach").replace(/\s+/g, "_")}.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
  showToast("✓ Đã xuất ảnh Phiếu đối soát công nợ!");
};
