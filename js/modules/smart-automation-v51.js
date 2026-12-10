/* ==========================================================================
   FINMASTER V51 SMART AUTOMATION, ANALYTICS & DATA ENGINE (100% OFFLINE)
   - Apple Shortcuts / URL Scheme (?quick=... / ?action=add / ?tab=...)
   - Group Split Bill -> Auto-IOU Splitter
   - Duplicate & Spending Anomaly Guard
   - Subscription / Hidden Recurring Radar
   - Monthly / Yearly Wrapped & Spending Streak + PNG Card Exporter
   - Smart Merge Backup & Spotlight Inline Calculator
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. URL SCHEME & PWA SHORTCUT LAUNCH HANDLER
   -------------------------------------------------------------------------- */
async function handleLaunchUrlShortcuts() {
  if (typeof window === "undefined" || !window.location?.search) return;
  let params;
  try {
    params = new URLSearchParams(window.location.search);
  } catch {
    return;
  }
  const quickText = params.get("quick");
  const action = params.get("action");
  const tab = params.get("tab");
  const autoSave = params.get("autosave") === "1";
  const isWorkParam = params.get("work") === "1";
  if (!quickText && !action && !tab) return;

  try {
    if (window.history?.replaceState) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  } catch {}

  if (tab && typeof switchActiveScreen === "function") {
    switchActiveScreen(tab);
    return;
  }

  if (quickText && typeof parseSmartExpenseText === "function") {
    const fullCmd = isWorkParam && !/đi làm|work/i.test(quickText) ? `${quickText} đi làm` : quickText;
    const parsed = parseSmartExpenseText(fullCmd, State.categories, State.wallets);
    if (autoSave && parsed && parsed.amount > 0 && parsed.matchedCategory) {
      const tx = {
        id: "tx_url_" + Date.now(),
        amount: parsed.amount,
        type: parsed.type,
        categoryId: parsed.matchedCategory.id,
        walletId: parsed.walletId,
        note: parsed.note,
        isWork: Boolean(parsed.isWork || isWorkParam),
        isDebt: Boolean(parsed.isDebt && parsed.type === "expense"),
        debtorName: parsed.debtorName || "",
        debtSettled: false,
        date: parsed.date || getTodayString(),
        createdAt: Date.now(),
      };
      if (typeof DB !== "undefined" && DB.put) await DB.put("transactions", tx);
      State.transactions.unshift(tx);
      if (typeof renderAllScreens === "function") renderAllScreens();
      if (typeof showToast === "function") {
        showToast(`⚡ Phím tắt đã ghi: ${tx.note} (${formatVND(tx.amount)})`, false, async () => {
          if (typeof DB !== "undefined" && DB.delete) await DB.delete("transactions", tx.id);
          State.transactions = State.transactions.filter((x) => x.id !== tx.id);
          if (typeof renderAllScreens === "function") renderAllScreens();
        });
      }
      return;
    }

    if (typeof openTransactionWizard === "function") {
      openTransactionWizard(null, false, {
        step: 3,
        type: parsed?.type || "expense",
        categoryId: parsed?.matchedCategory?.id || null,
        walletId: parsed?.walletId || null,
        note: parsed?.note || quickText,
        date: parsed?.date || getTodayString(),
        isWork: Boolean(parsed?.isWork || isWorkParam),
        isDebt: Boolean(parsed?.isDebt),
        debtorName: parsed?.debtorName || "",
      });
      if (parsed?.amount > 0) {
        State.wizardAmountRaw = String(parsed.amount);
        if (typeof updateWizardAmountDisplay === "function") updateWizardAmountDisplay();
      }
      return;
    }
  }

  if (action === "add" && typeof openTransactionWizard === "function") {
    openTransactionWizard(null, false, { step: 3 });
  }
}
window.handleLaunchUrlShortcuts = handleLaunchUrlShortcuts;

/* --------------------------------------------------------------------------
   2. GROUP SPLIT BILL ENGINE -> AUTO-IOU
   -------------------------------------------------------------------------- */
function computeSplitBillShares(totalAmount, peopleCount = 2, rawNames = "") {
  const total = Math.max(0, Math.round(Number(totalAmount) || 0));
  const count = Math.min(20, Math.max(2, parseInt(peopleCount, 10) || 2));
  const baseShare = Math.floor(total / count);
  const remainder = total - baseShare * count;
  const myShare = baseShare + remainder;
  const othersCount = count - 1;
  const names = String(rawNames || "")
    .split(/[,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const friendShares = [];
  for (let i = 0; i < othersCount; i++) {
    friendShares.push({
      debtorName: names[i] || `Bạn #${i + 1}`,
      amount: baseShare,
    });
  }
  const totalOwed = friendShares.reduce((s, f) => s + f.amount, 0);
  return { total, count, myShare, othersCount, totalOwed, friendShares };
}
window.computeSplitBillShares = computeSplitBillShares;

/* --------------------------------------------------------------------------
   3. DUPLICATE & SPENDING ANOMALY GUARD
   -------------------------------------------------------------------------- */
function checkTransactionDuplicateOrAnomaly(candidate, existingTxs = State.transactions) {
  const txs = Array.isArray(existingTxs) ? existingTxs : [];
  const amt = Number(candidate?.amount) || 0;
  const dateStr = candidate?.date || (typeof getTodayString === "function" ? getTodayString() : "");
  const catId = candidate?.categoryId;
  const nowMs = Date.now();

  const duplicate = txs.find((t) => {
    if (!t || t.id === candidate?.id) return false;
    const sameAmt = Math.round(Number(t.amount) || 0) === Math.round(amt);
    const sameCat = t.categoryId === catId && t.type === candidate?.type;
    const sameDate = t.date === dateStr;
    const recentCreated = t.createdAt && Math.abs(nowMs - Number(t.createdAt)) <= 10 * 60 * 1000;
    return sameAmt && sameCat && sameDate && (recentCreated || (t.note || "").trim().toLowerCase() === (candidate?.note || "").trim().toLowerCase());
  });

  let anomaly = null;
  if (candidate?.type === "expense" && amt >= 100000 && catId) {
    const catHist = txs.filter((t) => t && t.id !== candidate?.id && t.type === "expense" && t.categoryId === catId && Number(t.amount) > 0);
    if (catHist.length >= 3) {
      const avg = catHist.reduce((s, t) => s + Number(t.amount), 0) / catHist.length;
      if (avg > 0 && amt >= avg * 2.5) {
        anomaly = {
          ratio: Number((amt / avg).toFixed(1)),
          avgAmount: Math.round(avg),
        };
      }
    }
  }

  return { isDuplicate: Boolean(duplicate), duplicateTx: duplicate || null, isAnomaly: Boolean(anomaly), anomaly };
}
window.checkTransactionDuplicateOrAnomaly = checkTransactionDuplicateOrAnomaly;

/* --------------------------------------------------------------------------
   4. HIDDEN SUBSCRIPTION / RECURRING RADAR
   -------------------------------------------------------------------------- */
function detectHiddenSubscriptions(transactions = State.transactions, existingRecurring = State.recurring) {
  const txs = Array.isArray(transactions) ? transactions : [];
  const recList = Array.isArray(existingRecurring) ? existingRecurring : [];
  const activeRecKeys = new Set(
    recList.map((r) => `${(r.title || "").trim().toLowerCase()}|${Math.round(Number(r.amount) || 0)}`)
  );

  const clusters = new Map();
  txs
    .filter((t) => t && t.type === "expense" && Number(t.amount) > 0 && t.date)
    .forEach((t) => {
      const amt = Math.round(Number(t.amount) || 0);
      const rawNote = String(t.note || "").trim();
      const catObj = (State.categories || []).find((c) => c.id === t.categoryId);
      const label = (rawNote || catObj?.name || "").trim();
      if (!label) return;
      const normLabel = label.toLowerCase().replace(/\s+/g, " ");
      const key = `${normLabel}|${amt}`;
      if (activeRecKeys.has(key)) return;
      const cur = clusters.get(key) || {
        key,
        title: label,
        amount: amt,
        categoryId: t.categoryId,
        walletId: t.walletId || "w_bank",
        months: new Set(),
        dates: [],
        days: [],
      };
      cur.months.add(String(t.date).slice(0, 7));
      cur.dates.push(t.date);
      const day = parseInt(String(t.date).split("-")[2], 10);
      if (day >= 1 && day <= 31) cur.days.push(day);
      clusters.set(key, cur);
    });

  const candidates = [];
  clusters.forEach((c) => {
    if (c.months.size >= 2) {
      const avgDay = c.days.length ? Math.round(c.days.reduce((a, b) => a + b, 0) / c.days.length) : 1;
      candidates.push({
        title: c.title,
        amount: c.amount,
        categoryId: c.categoryId,
        walletId: c.walletId,
        monthCount: c.months.size,
        suggestedDay: Math.min(28, Math.max(1, avgDay)),
        annualCost: c.amount * 12,
      });
    }
  });
  return candidates.sort((a, b) => b.monthCount - a.monthCount || b.amount - a.amount).slice(0, 5);
}
window.detectHiddenSubscriptions = detectHiddenSubscriptions;

async function convertDetectedSubToRecurring(idx) {
  const list = detectHiddenSubscriptions();
  const pick = list[idx];
  if (!pick) return;
  const newRec = {
    id: "rec_sub_" + Date.now(),
    title: pick.title,
    amount: pick.amount,
    type: "expense",
    categoryId: pick.categoryId || State.categories[0]?.id || "c_bills",
    walletId: pick.walletId || "w_bank",
    dayOfMonth: pick.suggestedDay,
    startDate: getTodayString(),
    lastExecutedDate: getTodayString(),
    active: true,
    isWork: false,
  };
  await DB.put("recurring", newRec);
  State.recurring.push(newRec);
  if (typeof renderRecurringScreen === "function") renderRecurringScreen();
  if (typeof renderOverviewScreen === "function") renderOverviewScreen();
  if (typeof showToast === "function") {
    showToast(`✓ Đã chuyển "${pick.title}" sang Định kỳ (ngày ${pick.suggestedDay} hàng tháng)!`);
  }
}
window.convertDetectedSubToRecurring = convertDetectedSubToRecurring;

/* --------------------------------------------------------------------------
   5. MONTHLY WRAPPED SUMMARY + STREAK + PNG SHARE CARD
   -------------------------------------------------------------------------- */
function computeMonthlyWrappedSummary(year = new Date().getFullYear(), monthIndex = new Date().getMonth()) {
  const pad2 = (n) => String(n).padStart(2, "0");
  const monthPrefix = `${year}-${pad2(monthIndex + 1)}`;
  const txs = (State.transactions || []).filter((t) => t && t.date && t.date.startsWith(monthPrefix) && t.type !== "transfer");

  let income = 0;
  let expense = 0;
  const catTotals = {};
  const placeCounts = {};
  const txDatesSet = new Set();
  const expenseDatesSet = new Set();

  (State.transactions || []).forEach((t) => {
    if (t && t.date) {
      txDatesSet.add(t.date);
      if (t.type === "expense") expenseDatesSet.add(t.date);
    }
  });

  txs.forEach((t) => {
    const amt = Number(t.amount) || 0;
    if (t.type === "income") income += amt;
    else if (t.type === "expense") {
      expense += amt;
      catTotals[t.categoryId] = (catTotals[t.categoryId] || 0) + amt;
      const addr = (t.location?.address || t.locationName || "").split(",")[0].trim();
      if (addr && !addr.startsWith("Tọa độ")) {
        placeCounts[addr] = (placeCounts[addr] || 0) + 1;
      }
    }
  });

  // Compute consecutive logging streak ending today (or yesterday if not logged yet today)
  let loggingStreak = 0;
  const cur = new Date();
  const toIso = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  if (!txDatesSet.has(toIso(cur))) cur.setDate(cur.getDate() - 1);
  while (txDatesSet.has(toIso(cur))) {
    loggingStreak += 1;
    cur.setDate(cur.getDate() - 1);
    if (loggingStreak > 365) break;
  }

  const topCatEntry = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0];
  const topCat = topCatEntry ? (State.categories || []).find((c) => c.id === topCatEntry[0]) : null;
  const topPlace = Object.entries(placeCounts).sort((a, b) => b[1] - a[1])[0] || null;
  const net = income - expense;
  const saveRate = income > 0 ? Math.round((net / income) * 100) : 0;

  return {
    monthLabel: `Tháng ${monthIndex + 1}/${year}`,
    txCount: txs.length,
    income,
    expense,
    net,
    saveRate,
    loggingStreak,
    topCategoryName: topCat ? topCat.name : "Chưa có",
    topCategoryAmount: topCatEntry ? topCatEntry[1] : 0,
    topPlaceName: topPlace ? topPlace[0] : "Chưa ghi GPS",
    topPlaceVisits: topPlace ? topPlace[1] : 0,
  };
}
window.computeMonthlyWrappedSummary = computeMonthlyWrappedSummary;

function openMonthlyWrappedModal() {
  const modal = document.getElementById("monthlyWrappedModal");
  if (!modal) return;
  const w = computeMonthlyWrappedSummary();
  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setTxt("wrappedMonthTitle", `FinMaster Wrapped · ${w.monthLabel}`);
  setTxt("wrappedNetValue", `${w.net >= 0 ? "+" : ""}${formatVND(w.net)}`);
  setTxt("wrappedSaveRatePill", w.income > 0 ? `Tích lũy ${w.saveRate}%` : `${w.txCount} GD`);
  setTxt("wrappedStreakVal", `${w.loggingStreak} ngày liên tiếp`);
  setTxt("wrappedTopCatVal", w.topCategoryAmount > 0 ? `${w.topCategoryName} (${formatVND(w.topCategoryAmount)})` : w.topCategoryName);
  setTxt("wrappedTopPlaceVal", w.topPlaceVisits > 0 ? `${w.topPlaceName} (${w.topPlaceVisits} lần)` : w.topPlaceName);
  setTxt("wrappedInOutVal", `+${formatVND(w.income)} / -${formatVND(w.expense)}`);

  if (typeof openModalSmooth === "function") openModalSmooth(modal);
  else modal.classList.add("active");
  if (typeof attachDualSlideAction === "function") {
    attachDualSlideAction("swipeWrappedCardDual", {
      leftLabel: "Đóng",
      leftConfirmText: "Thả để đóng...",
      rightLabel: "Lưu ảnh PNG",
      rightConfirmText: "Đang xuất ảnh...",
      leftTone: "neutral",
      rightTone: "primary",
      onLeft: () => {
        if (typeof closeModalSmooth === "function") closeModalSmooth(modal);
        else modal.classList.remove("active");
      },
      onRight: exportWrappedCardPng,
    });
  }
  if (typeof refreshIcons === "function") refreshIcons(modal);
}
window.openMonthlyWrappedModal = openMonthlyWrappedModal;

function exportWrappedCardPng() {
  const w = computeMonthlyWrappedSummary();
  const canvas = document.createElement("canvas");
  if (!canvas || typeof canvas.getContext !== "function") return;
  canvas.width = 720;
  canvas.height = 900;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const grad = ctx.createLinearGradient(0, 0, 720, 900);
  grad.addColorStop(0, "#0A2E2B");
  grad.addColorStop(1, "#16594F");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 900);

  ctx.fillStyle = "rgba(127, 224, 184, 0.14)";
  ctx.beginPath();
  ctx.arc(620, 120, 180, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#7FE0B8";
  ctx.font = "700 26px system-ui, -apple-system, sans-serif";
  ctx.fillText(`FINMASTER WRAPPED · ${w.monthLabel.toUpperCase()}`, 52, 92);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 58px system-ui, -apple-system, sans-serif";
  ctx.fillText(`${w.net >= 0 ? "+" : ""}${formatVND(w.net)}`, 52, 185);

  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(`Thu vào: +${formatVND(w.income)}   ·   Chi ra: -${formatVND(w.expense)}`, 52, 232);

  const cards = [
    ["🔥 Chuỗi ghi chép", `${w.loggingStreak} ngày liên tiếp`],
    ["🏆 Nhóm chi lớn nhất", w.topCategoryAmount > 0 ? `${w.topCategoryName} (${formatVND(w.topCategoryAmount)})` : w.topCategoryName],
    ["📍 Điểm hay ghé", w.topPlaceVisits > 0 ? `${w.topPlaceName} (${w.topPlaceVisits} lần)` : w.topPlaceName],
    ["📊 Mức tích lũy", `${w.saveRate}% thu nhập · ${w.txCount} giao dịch`],
  ];
  cards.forEach(([lbl, val], idx) => {
    const y = 290 + idx * 130;
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.fillRect(52, y, 616, 108);
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.font = "600 21px system-ui, -apple-system, sans-serif";
    ctx.fillText(lbl, 76, y + 40);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 28px system-ui, -apple-system, sans-serif";
    ctx.fillText(String(val).slice(0, 36), 76, y + 82);
  });

  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "600 18px system-ui, -apple-system, sans-serif";
  ctx.fillText("FinMaster Pro · 100% Private & Offline", 52, 855);

  const link = document.createElement("a");
  link.download = `FinMaster_Wrapped_${getTodayString()}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
  if (typeof showToast === "function") showToast("✓ Đã xuất thẻ FinMaster Wrapped PNG!");
}
window.exportWrappedCardPng = exportWrappedCardPng;

/* --------------------------------------------------------------------------
   6. SAFE INLINE SPOTLIGHT MATH CALCULATOR
   -------------------------------------------------------------------------- */
function evaluateInlineMathQuery(rawQuery) {
  const q = String(rawQuery || "").trim();
  if (!q) return null;
  // Normalize shortcuts: "45k * 3 + 20k" or "= (120k + 30k) / 2" or "1.5tr * 2"
  const expr = q
    .replace(/^=\s*/, "")
    .replace(/(\d+(?:[.,]\d+)?)\s*(tr|triệu|m)\b/gi, (_, n) => String(parseFloat(n.replace(",", ".")) * 1000000))
    .replace(/(\d+(?:[.,]\d+)?)\s*k\b/gi, (_, n) => String(parseFloat(n.replace(",", ".")) * 1000))
    .replace(/x/gi, "*")
    .replace(/:/g, "/");

  if (!/[+\-*/]/.test(expr)) return null;
  if (!/^[0-9+\-*/().\s]+$/.test(expr)) return null;
  try {
    // Pure arithmetic tokenizer + recursive-descent parser (no eval)
    const tokens = expr.match(/\d+(?:\.\d+)?|[+\-*/()]/g);
    if (!tokens || tokens.length < 3) return null;
    let pos = 0;
    const peek = () => tokens[pos];
    const next = () => tokens[pos++];
    function parseExpr() {
      let left = parseTerm();
      while (peek() === "+" || peek() === "-") {
        const op = next();
        const right = parseTerm();
        left = op === "+" ? left + right : left - right;
      }
      return left;
    }
    function parseTerm() {
      let left = parseFactor();
      while (peek() === "*" || peek() === "/") {
        const op = next();
        const right = parseFactor();
        if (op === "/" && right === 0) throw new Error("div0");
        left = op === "*" ? left * right : left / right;
      }
      return left;
    }
    function parseFactor() {
      if (peek() === "(") {
        next();
        const v = parseExpr();
        if (next() !== ")") throw new Error("paren");
        return v;
      }
      if (peek() === "-") { next(); return -parseFactor(); }
      const n = parseFloat(next());
      if (!Number.isFinite(n)) throw new Error("num");
      return n;
    }
    const res = parseExpr();
    if (pos !== tokens.length || !Number.isFinite(res)) return null;
    return Math.round(res);
  } catch {
    return null;
  }
}
window.evaluateInlineMathQuery = evaluateInlineMathQuery;

/* --------------------------------------------------------------------------
   7. SMART MERGE BACKUP HELPER
   -------------------------------------------------------------------------- */
async function mergeBackupDataIntoIndexedDB(data) {
  if (!data || !Array.isArray(data.transactions)) return { addedTxs: 0 };
  const existingTxIds = new Set((State.transactions || []).map((t) => t.id));
  const existingCatIds = new Set((State.categories || []).map((c) => c.id));
  const existingWalletIds = new Set((State.wallets || []).map((w) => w.id));
  const existingRecIds = new Set((State.recurring || []).map((r) => r.id));
  const existingJournalIds = new Set((State.journals || []).map((j) => j.id));
  const existingGoalIds = new Set((State.savingsGoals || []).map((g) => g.id));
  const existingLoanIds = new Set((State.loans || []).map((l) => l.id));
  const existingShiftIds = new Set((State.driverShifts || []).map((s) => s.id));
  const existingInstIds = new Set((State.installments || []).map((i) => i.id));

  let addedTxs = 0;
  for (const c of data.categories || []) {
    if (c && c.id && !existingCatIds.has(c.id)) {
      await DB.put("categories", c);
      existingCatIds.add(c.id);
    }
  }
  for (const w of data.wallets || []) {
    if (w && w.id && !existingWalletIds.has(w.id)) {
      await DB.put("wallets", w);
      existingWalletIds.add(w.id);
    }
  }
  for (const r of data.recurring || []) {
    if (r && r.id && !existingRecIds.has(r.id)) {
      await DB.put("recurring", r);
      existingRecIds.add(r.id);
    }
  }
  for (const j of data.journals || []) {
    if (j && j.id && !existingJournalIds.has(j.id)) {
      await DB.put("journals", j);
      existingJournalIds.add(j.id);
    }
  }
  for (const g of data.savingsGoals || []) {
    if (g && g.id && !existingGoalIds.has(g.id)) {
      await DB.put("savings_goals", g);
      existingGoalIds.add(g.id);
    }
  }
  for (const l of data.loans || []) {
    if (l && l.id && !existingLoanIds.has(l.id)) {
      await DB.put("loans", l);
      existingLoanIds.add(l.id);
    }
  }
  for (const s of data.driverShifts || []) {
    if (s && s.id && !existingShiftIds.has(s.id)) {
      await DB.put("driver_shifts", s);
      existingShiftIds.add(s.id);
    }
  }
  for (const inst of data.installments || []) {
    if (inst && inst.id && !existingInstIds.has(inst.id)) {
      await DB.put("installments", inst);
      existingInstIds.add(inst.id);
    }
  }
  for (const tx of data.transactions) {
    if (tx && tx.id && !existingTxIds.has(tx.id)) {
      await DB.put("transactions", tx);
      existingTxIds.add(tx.id);
      addedTxs++;
    }
  }
  return { addedTxs };
}
window.mergeBackupDataIntoIndexedDB = mergeBackupDataIntoIndexedDB;
