/* ==========================================================================
   FINMASTER: QUẢN LÝ MUA TRẢ GÓP (#screen-installments)
   - Tính toán trả góp 0%, nhập tiền góp/tháng thực tế, hoặc lãi phẳng %/tháng
   - Theo dõi kỳ đã đóng / còn lại, tự động tính ngày đóng kế tiếp & nhắc hạn
   - Đóng kỳ 1 chạm tự ghi nhận giao dịch chi tiêu vào Ví + Tất toán sớm
   ========================================================================== */

function computeInstallmentMath(item, refDateStr = null) {
  const todayStr =
    refDateStr ||
    (typeof getTodayString === "function"
      ? getTodayString()
      : new Date().toISOString().slice(0, 10));

  const itemPrice = Math.max(0, Number(item?.itemPrice) || 0);
  const downPayment = Math.min(itemPrice, Math.max(0, Number(item?.downPayment) || 0));
  const financedPrincipal = Math.max(0, itemPrice - downPayment);
  const totalMonths = Math.max(1, parseInt(item?.totalMonths, 10) || 12);
  const paidMonths = Math.min(totalMonths, Math.max(0, parseInt(item?.paidMonths, 10) || 0));
  const rateMode = item?.rateMode || "zero";
  const rateOrMonthlyVal = Math.max(0, Number(item?.rateOrMonthlyVal) || 0);

  let monthlyPayment = 0;
  if (rateMode === "monthly_amt" && rateOrMonthlyVal > 0) {
    monthlyPayment = Math.round(rateOrMonthlyVal);
  } else if (rateMode === "flat_pct" && rateOrMonthlyVal > 0) {
    monthlyPayment = Math.round(
      financedPrincipal / totalMonths + financedPrincipal * (rateOrMonthlyVal / 100),
    );
  } else {
    monthlyPayment = Math.round(financedPrincipal / totalMonths);
  }

  const totalInstallmentPay = monthlyPayment * totalMonths;
  const totalInterestFee = Math.max(0, totalInstallmentPay - financedPrincipal);
  const isSettled = Boolean(item?.settled) || paidMonths >= totalMonths || financedPrincipal === 0;
  const paidInstallmentAmount = isSettled ? totalInstallmentPay : Math.min(totalInstallmentPay, paidMonths * monthlyPayment);
  const remaining = isSettled ? 0 : Math.max(0, totalInstallmentPay - paidInstallmentAmount);
  const remainMonths = isSettled ? 0 : Math.max(0, totalMonths - paidMonths);
  const progressPct = totalMonths > 0 ? Math.min(100, Math.round((paidMonths / totalMonths) * 100)) : 0;

  // Next due date computed cleanly by adding (paidMonths) months from start anchor, clamped to dueDay
  const dueDay = Math.min(28, Math.max(1, parseInt(item?.dueDay, 10) || 10));
  let nextDueDate = "";
  let daysUntilDue = null;
  let overdueDays = 0;

  if (!isSettled) {
    const startParts = String(item?.startDate || todayStr).split("-").map((n) => parseInt(n, 10));
    const baseY = startParts[0] || new Date().getFullYear();
    const baseM = (startParts[1] || 1) - 1;
    const baseD = startParts[2] || dueDay;
    const monthOffset = paidMonths + (baseD > dueDay ? 1 : 0);
    const dueObj = new Date(baseY, baseM + monthOffset, dueDay);
    const pad2 = (n) => String(n).padStart(2, "0");
    nextDueDate = `${dueObj.getFullYear()}-${pad2(dueObj.getMonth() + 1)}-${pad2(dueObj.getDate())}`;

    const dToday = new Date(`${todayStr}T00:00:00`);
    const diff = Math.round((dueObj - dToday) / 86400000);
    if (diff < 0) {
      overdueDays = Math.abs(diff);
      daysUntilDue = diff;
    } else {
      daysUntilDue = diff;
    }
  }

  return {
    itemPrice,
    downPayment,
    financedPrincipal,
    totalMonths,
    paidMonths,
    remainMonths,
    monthlyPayment,
    totalInstallmentPay,
    totalInterestFee,
    paidAmount: downPayment + paidInstallmentAmount,
    paidInstallmentAmount,
    remaining,
    progressPct,
    isSettled,
    nextDueDate,
    daysUntilDue,
    isOverdue: overdueDays > 0,
    overdueDays,
    isDueSoon: !isSettled && (overdueDays > 0 || (daysUntilDue !== null && daysUntilDue <= 5)),
  };
}
window.computeInstallmentMath = computeInstallmentMath;

function escapeInstHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

window.setInstallmentsTabMode = (mode) => {
  State.installmentFilter = mode || "active";
  document.querySelectorAll("#installmentsModeTabs .segment-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.imode === State.installmentFilter);
  });
  window.FinMasterMotion?.refreshGliders?.();
  if (typeof triggerHaptic === "function") triggerHaptic("selection");
  renderInstallmentsScreen();
};

window.setInstallmentsSearchQuery = (q) => {
  State.installmentSearch = String(q || "").trim().toLowerCase();
  renderInstallmentsScreen();
};

function renderInstallmentsScreen() {
  const list = Array.isArray(State.installments) ? State.installments : [];
  let totalRemain = 0;
  let totalMonthly = 0;
  let totalPaidAll = 0;
  let totalInterestAll = 0;
  let dueSoonCount = 0;

  const computed = list.map((item) => {
    const m = computeInstallmentMath(item);
    if (!m.isSettled) {
      totalRemain += m.remaining;
      totalMonthly += m.monthlyPayment;
      if (m.isDueSoon) dueSoonCount++;
    }
    totalPaidAll += m.paidAmount;
    totalInterestAll += m.totalInterestFee;
    return { item, m };
  });

  const mask = (v) => (State.isBalanceHidden ? "•••••• ₫" : formatVND(v));
  const remEl = document.getElementById("installmentsHeroRemain");
  const monEl = document.getElementById("installmentsHeroMonthlyTotal");
  const paidEl = document.getElementById("installmentsHeroPaidTotal");
  const extEl = document.getElementById("installmentsHeroExtraCost");
  const dueBadge = document.getElementById("installmentsDueSoonBadge");

  if (remEl) remEl.textContent = mask(totalRemain);
  if (monEl) monEl.textContent = mask(totalMonthly);
  if (paidEl) paidEl.textContent = mask(totalPaidAll);
  if (extEl) extEl.textContent = State.isBalanceHidden ? "•••••• ₫" : `+${formatVND(totalInterestAll)}`;
  if (dueBadge) dueBadge.textContent = `${dueSoonCount} kỳ sắp tới`;

  const monthlyBudget = Math.max(1, (typeof State !== "undefined" && Number(State.settings?.monthly_budget)) || 15000000);
  const burdenPct = Math.min(100, Math.round((totalMonthly / monthlyBudget) * 100));
  const burdenLbl = document.getElementById("installmentsBurdenLabel");
  const burdenFill = document.getElementById("installmentsBurdenBarFill");
  if (burdenLbl) {
    burdenLbl.textContent = State.isBalanceHidden
      ? "••%"
      : `${burdenPct}% (${formatShortVND(totalMonthly)} / ${formatShortVND(monthlyBudget)})`;
  }
  if (burdenFill) burdenFill.style.width = `${burdenPct}%`;

  const mode = State.installmentFilter || "active";
  const q = State.installmentSearch || "";
  const filtered = computed
    .filter(({ item, m }) => {
      if (mode === "active" && m.isSettled) return false;
      if (mode === "due" && (m.isSettled || !m.isDueSoon)) return false;
      if (mode === "settled" && !m.isSettled) return false;
      if (q) {
        const hay = `${item.itemName || ""} ${item.provider || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (a.m.isOverdue !== b.m.isOverdue) return a.m.isOverdue ? -1 : 1;
      if (a.m.daysUntilDue !== null && b.m.daysUntilDue !== null) return a.m.daysUntilDue - b.m.daysUntilDue;
      return (b.item.createdAt || 0) - (a.item.createdAt || 0);
    });

  const container = document.getElementById("installmentsListContainer");
  if (!container) return;

  if (filtered.length === 0) {
    const emptyMsg =
      mode === "settled"
        ? "Chưa có khoản trả góp nào tất toán xong."
        : mode === "due"
          ? "Không có kỳ trả góp nào sắp đến hạn trong 5 ngày tới!"
          : "Chưa có khoản mua trả góp nào. Chạm + Thêm gói để bắt đầu theo dõi!";
    container.innerHTML = `
      <div class="editorial-card" style="text-align:center;padding:28px 16px;">
        <div style="width:48px;height:48px;border-radius:16px;background:var(--primary-light);color:var(--primary);display:flex;align-items:center;justify-content:center;margin:0 auto 10px;">
          <i data-lucide="credit-card" style="width:22px;height:22px"></i>
        </div>
        <div style="font-size:0.86rem;font-weight:800;color:var(--text-primary);margin-bottom:4px;">${mode === "due" ? "Lịch đóng đều ổn!" : "Chưa có dữ liệu trả góp"}</div>
        <div style="font-size:0.74rem;color:var(--text-secondary);max-width:270px;margin:0 auto 12px;">${emptyMsg}</div>
        ${mode !== "settled" ? `<button type="button" class="btn-cta-primary btn-cta-sm" onclick="openInstallmentFormModal()" style="height:36px;padding:0 14px;border-radius:12px;">+ Thêm gói trả góp</button>` : ""}
      </div>
    `;
    if (typeof refreshIcons === "function") refreshIcons(container);
    return;
  }

  container.innerHTML = filtered
    .map(({ item, m }) => {
      const duePill = m.isSettled
        ? `<span class="loan-status-pill settled">✓ Đã tất toán</span>`
        : m.isOverdue
          ? `<span class="loan-status-pill overdue">Quá hạn ${m.overdueDays}ng</span>`
          : m.daysUntilDue !== null && m.daysUntilDue === 0
            ? `<span class="loan-status-pill soon">Đóng hôm nay</span>`
            : m.daysUntilDue !== null && m.daysUntilDue <= 5
              ? `<span class="loan-status-pill soon">Còn ${m.daysUntilDue}ng (${formatDateDisplay(m.nextDueDate)})</span>`
              : `<span class="loan-status-pill">Kỳ tới ${formatDateDisplay(m.nextDueDate)}</span>`;

      const dotsMax = Math.min(24, m.totalMonths);
      let dotsHtml = "";
      for (let idx = 0; idx < dotsMax; idx++) {
        const mappedPeriod = Math.floor((idx * m.totalMonths) / dotsMax) + 1;
        const cls =
          mappedPeriod <= m.paidMonths
            ? "is-paid"
            : mappedPeriod === m.paidMonths + 1 && !m.isSettled
              ? (m.isOverdue ? "is-overdue-next" : "is-next")
              : "";
        dotsHtml += `<span class="inst-dot ${cls}" title="Kỳ ${mappedPeriod}"></span>`;
      }

      const scheduleRowsHtml = Array.from({ length: m.totalMonths }, (_, pIdx) => {
        const periodNum = pIdx + 1;
        const dueDay = Math.min(28, Math.max(1, parseInt(item?.dueDay, 10) || 10));
        const sp = String(item?.startDate || getTodayString()).split("-").map((n) => parseInt(n, 10));
        const baseY = sp[0] || new Date().getFullYear();
        const baseM = (sp[1] || 1) - 1;
        const baseD = sp[2] || dueDay;
        const offset = pIdx + (baseD > dueDay ? 1 : 0);
        const dt = new Date(baseY, baseM + offset, dueDay);
        const pDateStr = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
        const paidRec = Array.isArray(item.payments) ? item.payments.find((p) => Number(p.period) === periodNum) : null;
        const isPaidPeriod = periodNum <= m.paidMonths || Boolean(paidRec);
        const isNextPeriod = !isPaidPeriod && periodNum === m.paidMonths + 1 && !m.isSettled;
        const tag = isPaidPeriod
          ? `<span style="color:var(--income);font-weight:800;">✓ Đã đóng</span>`
          : isNextPeriod && m.isOverdue
            ? `<span style="color:var(--expense);font-weight:800;">⚠ Quá hạn</span>`
            : isNextPeriod
              ? `<span style="color:var(--primary);font-weight:800;">⏰ Kỳ tới</span>`
              : `<span style="color:var(--text-muted);">Chờ kỳ</span>`;
        return `
          <div class="inst-sched-row">
            <span><strong>Kỳ ${periodNum}/${m.totalMonths}</strong> · ${formatDateDisplay(paidRec?.date || pDateStr)}</span>
            <span class="privacy-sensitive">${tag} · ${State.isBalanceHidden ? "••••" : formatShortVND(paidRec?.amount || m.monthlyPayment)}</span>
          </div>
        `;
      }).join("");

      const actionsHtml = m.isSettled
        ? `<button type="button" class="loan-act-btn" onclick="toggleInstScheduleDrawer('${escapeInstHtml(item.id)}')"><i data-lucide="calendar-days" style="width:12px;height:12px"></i>Lịch ${m.totalMonths} kỳ</button>
           <button type="button" class="loan-act-btn" onclick="openInstallmentFormModal('${escapeInstHtml(item.id)}')"><i data-lucide="pencil" style="width:12px;height:12px"></i>Sửa</button>
           <button type="button" class="loan-act-btn danger" onclick="deleteInstallmentRecord('${escapeInstHtml(item.id)}')"><i data-lucide="trash-2" style="width:12px;height:12px"></i>Xóa</button>`
        : `<button type="button" class="loan-act-btn primary" onclick="payNextInstallmentPeriod('${escapeInstHtml(item.id)}')"><i data-lucide="check" style="width:12px;height:12px"></i>Đóng kỳ ${m.paidMonths + 1} (${formatShortVND(m.monthlyPayment)})</button>
           <button type="button" class="loan-act-btn" onclick="toggleInstScheduleDrawer('${escapeInstHtml(item.id)}')"><i data-lucide="calendar-days" style="width:12px;height:12px"></i>Lịch kỳ</button>
           <button type="button" class="loan-act-btn success" onclick="settleInstallmentEarly('${escapeInstHtml(item.id)}')">Tất toán</button>
           <button type="button" class="loan-act-btn" onclick="openInstallmentFormModal('${escapeInstHtml(item.id)}')" title="Sửa"><i data-lucide="pencil" style="width:12px;height:12px"></i></button>
           <button type="button" class="loan-act-btn danger" onclick="deleteInstallmentRecord('${escapeInstHtml(item.id)}')" title="Xóa"><i data-lucide="trash-2" style="width:12px;height:12px"></i></button>`;

      return `
        <div class="editorial-card installment-card" style="margin-bottom:10px;">
          <div class="lpc-header" style="margin-bottom:8px;">
            <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1;">
              <div class="lpc-avatar" style="flex-shrink:0;">
                <i data-lucide="shopping-bag" style="width:16px;height:16px"></i>
              </div>
              <div style="min-width:0;">
                <div class="lpc-name" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeInstHtml(item.itemName || "Khoản trả góp")}</div>
                <div class="lpc-count">${escapeInstHtml(item.provider || "Trả góp")} · ${m.paidMonths}/${m.totalMonths} kỳ (${m.progressPct}%)</div>
              </div>
            </div>
            <div style="text-align:right;flex-shrink:0;">
              <div class="lci-remain privacy-sensitive" style="color:${m.isSettled ? "var(--income)" : "var(--primary)"}">${State.isBalanceHidden ? "•••••• ₫" : formatVND(m.remaining)}</div>
              ${duePill}
            </div>
          </div>

          <div class="loan-progress-track">
            <div class="loan-progress-fill" style="width:${m.progressPct}%"></div>
          </div>

          <div class="inst-dots-strip">${dotsHtml}</div>

          <div class="lci-sub-stats privacy-sensitive" style="margin-top:6px;">
            <span>Giá ${formatShortVND(m.itemPrice)}${m.downPayment > 0 ? ` · Trả trước ${formatShortVND(m.downPayment)}` : ""}</span>
            <span>Mỗi tháng: ${formatShortVND(m.monthlyPayment)}${m.totalInterestFee > 0 ? ` (Lãi +${formatShortVND(m.totalInterestFee)})` : " (0%)"}</span>
          </div>

          <div class="lci-actions">${actionsHtml}</div>
          <div class="inst-schedule-drawer" id="instScheduleDrawer_${escapeInstHtml(item.id)}" style="display:none;">${scheduleRowsHtml}</div>
        </div>
      `;
    })
    .join("");

  if (typeof refreshIcons === "function") refreshIcons(container);
}
window.renderInstallmentsScreen = renderInstallmentsScreen;

function populateInstallmentWalletSelect() {
  const sel = document.getElementById("instWalletSelect");
  if (!sel) return;
  const wallets = Array.isArray(State.wallets) ? State.wallets : [];
  sel.innerHTML = wallets
    .map((w) => `<option value="${escapeInstHtml(w.id)}">${escapeInstHtml(w.name)}</option>`)
    .join("");
}

window.applyInstItemPreset = (name) => {
  const el = document.getElementById("instItemInput");
  if (!el) return;
  if (!el.value.trim()) el.value = name + " ";
  el.focus();
};

window.applyInstProviderPreset = (provider) => {
  const el = document.getElementById("instProviderInput");
  if (el) el.value = provider;
  if (provider.includes("0%")) {
    const modeSel = document.getElementById("instRateModeSelect");
    if (modeSel) {
      modeSel.value = "zero";
      handleInstRateModeChange();
    }
  }
};

window.toggleInstScheduleDrawer = (instId) => {
  const dr = document.getElementById(`instScheduleDrawer_${instId}`);
  if (!dr) return;
  dr.style.display = dr.style.display === "none" ? "flex" : "none";
};

window.applyInstDownPct = (pct) => {
  const price = parseVNDInput(document.getElementById("instPriceInput")?.value || "0");
  const downEl = document.getElementById("instDownPayInput");
  if (!downEl) return;
  const down = price > 0 ? Math.round((price * (Number(pct) || 0)) / 100) : 0;
  downEl.value = down > 0 ? formatNumberOnly(down) : "";
  updateInstallmentFormPreview();
};

window.setInstMonthsPreset = (months) => {
  const el = document.getElementById("instMonthsInput");
  if (el) el.value = months;
  updateInstallmentFormPreview();
};

window.handleInstRateModeChange = () => {
  const mode = document.getElementById("instRateModeSelect")?.value || "zero";
  const box = document.getElementById("instRateOrMonthlyBox");
  const lbl = document.getElementById("instRateOrMonthlyLbl");
  const inp = document.getElementById("instRateOrMonthlyInput");
  if (box) box.style.opacity = mode === "zero" ? "0.45" : "1";
  if (inp) {
    inp.disabled = mode === "zero";
    if (mode === "zero") inp.value = "0";
    else if (mode === "monthly_amt") {
      if (lbl) lbl.textContent = "Tiền góp/tháng (₫)";
      inp.placeholder = "VD: 1.500.000";
    } else {
      if (lbl) lbl.textContent = "Lãi suất % / tháng";
      inp.placeholder = "VD: 1.5";
    }
  }
  updateInstallmentFormPreview();
};

window.updateInstallmentFormPreview = () => {
  const itemPrice = parseVNDInput(document.getElementById("instPriceInput")?.value || "0");
  const downPayment = parseVNDInput(document.getElementById("instDownPayInput")?.value || "0");
  const totalMonths = Math.max(1, parseInt(document.getElementById("instMonthsInput")?.value || "12", 10) || 12);
  const paidMonths = Math.max(0, parseInt(document.getElementById("instPaidMonthsInput")?.value || "0", 10) || 0);
  const rateMode = document.getElementById("instRateModeSelect")?.value || "zero";
  const rawVal = String(document.getElementById("instRateOrMonthlyInput")?.value || "0");
  const rateOrMonthlyVal = rateMode === "monthly_amt" ? parseVNDInput(rawVal) : (parseFloat(rawVal.replace(",", ".")) || 0);

  if (rateMode === "monthly_amt" && document.getElementById("instRateOrMonthlyInput") && rateOrMonthlyVal > 0) {
    document.getElementById("instRateOrMonthlyInput").value = formatNumberOnly(rateOrMonthlyVal);
  }

  const m = computeInstallmentMath({
    itemPrice,
    downPayment,
    totalMonths,
    paidMonths,
    rateMode,
    rateOrMonthlyVal,
  });

  const mEl = document.getElementById("instPrevMonthlyVal");
  const iEl = document.getElementById("instPrevInterestVal");
  if (mEl) mEl.textContent = formatVND(m.monthlyPayment);
  if (iEl) {
    iEl.textContent = m.totalInterestFee > 0 ? `+${formatVND(m.totalInterestFee)}` : "0 ₫ (0% lãi)";
    iEl.style.color = m.totalInterestFee > 0 ? "var(--expense)" : "var(--income)";
  }
};

window.openInstallmentFormModal = (instId = null) => {
  populateInstallmentWalletSelect();
  const existing = instId ? (State.installments || []).find((x) => x.id === instId) : null;
  document.getElementById("instFormId").value = existing?.id || "";
  document.getElementById("instFormModalTitle").textContent = existing ? "Cập nhật gói trả góp" : "Thêm khoản mua trả góp";
  document.getElementById("instItemInput").value = existing?.itemName || "";
  document.getElementById("instProviderInput").value = existing?.provider || "";
  document.getElementById("instPriceInput").value = existing ? formatNumberOnly(existing.itemPrice) : "";
  document.getElementById("instDownPayInput").value = existing && existing.downPayment ? formatNumberOnly(existing.downPayment) : "";
  document.getElementById("instMonthsInput").value = existing?.totalMonths ?? 12;
  document.getElementById("instPaidMonthsInput").value = existing?.paidMonths ?? 0;
  document.getElementById("instDueDayInput").value = existing?.dueDay ?? 10;
  document.getElementById("instStartDateInput").value = existing?.startDate || getTodayString();
  document.getElementById("instRateModeSelect").value = existing?.rateMode || "zero";
  const rateInp = document.getElementById("instRateOrMonthlyInput");
  if (rateInp) {
    rateInp.value =
      existing?.rateMode === "monthly_amt"
        ? formatNumberOnly(existing?.rateOrMonthlyVal || 0)
        : String(existing?.rateOrMonthlyVal ?? 0);
  }
  document.getElementById("instWalletSelect").value = existing?.walletId || State.wallets?.[0]?.id || "w_cash";
  document.getElementById("instSyncDownTxSelect").value = existing ? "0" : "1";
  handleInstRateModeChange();

  const slider = document.getElementById("swipeInstallmentFormConfirm");
  if (slider && !slider._instBound && typeof attachSlideToConfirm === "function") {
    slider._instBound = true;
    attachSlideToConfirm(slider, {
      text: "Trượt sang phải để lưu gói góp",
      confirmText: "Thả để lưu...",
      doneText: "Đang lưu...",
      onConfirm: async () => {
        await saveInstallmentRecord();
        slider._slideController?.reset?.();
      },
    });
  } else {
    slider?._slideController?.reset?.();
  }

  if (typeof openModalSmooth === "function") openModalSmooth("installmentFormModal");
  else document.getElementById("installmentFormModal")?.classList.add("active");
};

async function saveInstallmentRecord() {
  const idInput = document.getElementById("instFormId")?.value;
  const itemName = document.getElementById("instItemInput")?.value.trim();
  const provider = document.getElementById("instProviderInput")?.value.trim() || "Trả góp";
  const itemPrice = parseVNDInput(document.getElementById("instPriceInput")?.value || "0");
  const downPayment = parseVNDInput(document.getElementById("instDownPayInput")?.value || "0");
  const totalMonths = Math.max(1, parseInt(document.getElementById("instMonthsInput")?.value || "12", 10) || 12);
  const paidMonths = Math.min(totalMonths, Math.max(0, parseInt(document.getElementById("instPaidMonthsInput")?.value || "0", 10) || 0));
  const dueDay = Math.min(28, Math.max(1, parseInt(document.getElementById("instDueDayInput")?.value || "10", 10) || 10));
  const startDate = document.getElementById("instStartDateInput")?.value || getTodayString();
  const rateMode = document.getElementById("instRateModeSelect")?.value || "zero";
  const rawVal = String(document.getElementById("instRateOrMonthlyInput")?.value || "0");
  const rateOrMonthlyVal = rateMode === "monthly_amt" ? parseVNDInput(rawVal) : (parseFloat(rawVal.replace(",", ".")) || 0);
  const walletId = document.getElementById("instWalletSelect")?.value || "w_cash";
  const syncDownTx = document.getElementById("instSyncDownTxSelect")?.value === "1";

  if (!itemName) {
    showToast("Vui lòng nhập tên sản phẩm mua trả góp!", true);
    return;
  }
  if (!itemPrice || itemPrice <= 0) {
    showToast("Vui lòng nhập giá sản phẩm hợp lệ!", true);
    return;
  }

  const existing = idInput ? (State.installments || []).find((x) => x.id === idInput) : null;
  const record = {
    id: existing?.id || `inst_${Date.now()}`,
    itemName,
    provider,
    itemPrice,
    downPayment: Math.min(itemPrice, Math.max(0, downPayment)),
    totalMonths,
    paidMonths,
    dueDay,
    startDate,
    rateMode,
    rateOrMonthlyVal,
    walletId,
    settled: paidMonths >= totalMonths,
    payments: existing?.payments || [],
    createdAt: existing?.createdAt || Date.now(),
    updatedAt: Date.now(),
  };

  if (typeof DB !== "undefined" && DB.put) {
    await DB.put("installments", record);
  }
  if (existing) {
    State.installments = (State.installments || []).map((x) => (x.id === record.id ? record : x));
  } else {
    State.installments = [record, ...(State.installments || [])];
    if (syncDownTx && record.downPayment > 0) {
      const cat =
        (State.categories || []).find((c) => c.type === "expense" && (c.id === "c_shop" || /mua|sắm/i.test(c.name))) ||
        (State.categories || []).find((c) => c.type === "expense");
      const downTx = {
        id: `tx_inst_down_${Date.now()}`,
        amount: record.downPayment,
        type: "expense",
        categoryId: cat?.id || "c_shop",
        walletId,
        date: startDate,
        note: `Trả trước mua góp: ${itemName}`,
        isWork: false,
        linkedInstallmentId: record.id,
        createdAt: Date.now(),
      };
      if (typeof DB !== "undefined" && DB.put) await DB.put("transactions", downTx);
      State.transactions.unshift(downTx);
    }
  }

  if (typeof closeModalSmooth === "function") closeModalSmooth("installmentFormModal");
  else document.getElementById("installmentFormModal")?.classList.remove("active");
  if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
  if (typeof renderAllScreens === "function") renderAllScreens();
  showToast(existing ? "✓ Đã cập nhật gói trả góp!" : `✓ Đã thêm gói trả góp "${itemName}"!`);
}

window.payNextInstallmentPeriod = async (instId) => {
  const item = (State.installments || []).find((x) => x.id === instId);
  if (!item) return;
  const m = computeInstallmentMath(item);
  if (m.isSettled) return;

  const periodNum = m.paidMonths + 1;
  const payAmt = m.monthlyPayment;
  const todayStr = getTodayString();
  const cat =
    (State.categories || []).find((c) => c.type === "expense" && (c.id === "c_bill" || /hóa đơn|mua|trả góp/i.test(c.name))) ||
    (State.categories || []).find((c) => c.type === "expense");

  item.paidMonths = periodNum;
  if (item.paidMonths >= m.totalMonths) item.settled = true;
  item.payments = [
    ...(item.payments || []),
    { period: periodNum, amount: payAmt, date: todayStr, at: Date.now() },
  ];
  item.updatedAt = Date.now();

  const tx = {
    id: `tx_inst_${Date.now()}`,
    amount: payAmt,
    type: "expense",
    categoryId: cat?.id || "c_bill",
    walletId: item.walletId || State.wallets?.[0]?.id || "w_cash",
    date: todayStr,
    note: `Đóng trả góp kỳ ${periodNum}/${m.totalMonths}: ${item.itemName}`,
    isWork: false,
    linkedInstallmentId: item.id,
    createdAt: Date.now(),
  };

  if (typeof DB !== "undefined" && DB.put) {
    await DB.put("installments", item);
    await DB.put("transactions", tx);
  }
  State.transactions.unshift(tx);
  if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
  if (typeof triggerHaptic === "function") triggerHaptic("medium");
  if (typeof renderAllScreens === "function") renderAllScreens();
  showToast(`✓ Đã đóng kỳ ${periodNum}/${m.totalMonths} (${formatVND(payAmt)})!`);
};

window.settleInstallmentEarly = (instId) => {
  const item = (State.installments || []).find((x) => x.id === instId);
  if (!item) return;
  const m = computeInstallmentMath(item);
  if (m.isSettled) return;
  showConfirmDialog(
    "Tất toán toàn bộ trả góp",
    `Đánh dấu đã trả xong ${m.remainMonths} kỳ còn lại (${formatVND(m.remaining)}) cho "${item.itemName}" và ghi giao dịch chi tiêu vào Ví?`,
    async () => {
      const todayStr = getTodayString();
      const cat =
        (State.categories || []).find((c) => c.type === "expense" && (c.id === "c_bill" || /hóa đơn|mua/i.test(c.name))) ||
        (State.categories || []).find((c) => c.type === "expense");
      item.paidMonths = m.totalMonths;
      item.settled = true;
      item.payments = [
        ...(item.payments || []),
        { period: m.totalMonths, amount: m.remaining, date: todayStr, earlySettle: true, at: Date.now() },
      ];
      item.updatedAt = Date.now();

      const tx = {
        id: `tx_inst_settle_${Date.now()}`,
        amount: m.remaining,
        type: "expense",
        categoryId: cat?.id || "c_bill",
        walletId: item.walletId || State.wallets?.[0]?.id || "w_cash",
        date: todayStr,
        note: `Tất toán trả góp: ${item.itemName}`,
        isWork: false,
        linkedInstallmentId: item.id,
        createdAt: Date.now(),
      };
      if (typeof DB !== "undefined" && DB.put) {
        await DB.put("installments", item);
        await DB.put("transactions", tx);
      }
      State.transactions.unshift(tx);
      if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
      if (typeof renderAllScreens === "function") renderAllScreens();
      showToast(`✓ Đã tất toán xong "${item.itemName}"!`);
    },
  );
};

window.deleteInstallmentRecord = (instId) => {
  const item = (State.installments || []).find((x) => x.id === instId);
  if (!item) return;
  showConfirmDialog(
    "Xóa gói trả góp",
    `Xóa khoản trả góp "${item.itemName}"? (Các giao dịch đã đóng trước đó trong Sổ GD vẫn giữ nguyên).`,
    async () => {
      if (typeof DB !== "undefined" && DB.delete) {
        await DB.delete("installments", item.id);
      }
      State.installments = (State.installments || []).filter((x) => x.id !== item.id);
      if (typeof renderAllScreens === "function") renderAllScreens();
      showToast("Đã xóa khoản trả góp!");
    },
  );
};
