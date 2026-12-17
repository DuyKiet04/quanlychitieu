/* ==========================================================================
   FINMASTER V54: TÀI XẾ XE ÔM CÔNG NGHỆ CONTROLLER (#screen-driver)
   - Bảng điều khiển ca chạy Real-Time: Grab / Be / Xanh SM / ShopeeFood / Ahamove
   - Tách Tiền mặt cầm tay vs Ví App tài xế vs Đang ứng COD
   - Odometer (KM) + Bảo dưỡng xe tự động + Khung giờ vàng + Chốt ca 1 chạm
   ========================================================================== */

const DRIVER_PLATFORMS = [
  { id: "grab", name: "Grab", defaultComm: 27.2, color: "#00B14F" },
  { id: "be", name: "Be", defaultComm: 25, color: "#F59E0B" },
  { id: "xanhsm", name: "Xanh SM", defaultComm: 25, color: "#06B6D4" },
  { id: "shopeefood", name: "ShopeeFood", defaultComm: 20, color: "#EE4D2D" },
  { id: "ahamove", name: "Ahamove", defaultComm: 20, color: "#EA580C" },
  { id: "outside", name: "Khách ngoài", defaultComm: 0, color: "#6366F1" },
];

const DEFAULT_DRIVER_MAINTENANCE = [
  { id: "dm_oil", title: "Nhớt máy", intervalKm: 1500, lastOdoKm: 0, icon: "droplets" },
  { id: "dm_gear", title: "Nhớt láp / Hộp số", intervalKm: 4000, lastOdoKm: 0, icon: "cog" },
  { id: "dm_belt", title: "Nhông sên dĩa / Dây curoa", intervalKm: 15000, lastOdoKm: 0, icon: "settings-2" },
  { id: "dm_brake", title: "Vỏ lốp & Bố thắng", intervalKm: 12000, lastOdoKm: 0, icon: "disc" },
];

function computeDriverTripFinance({ fare = 0, tip = 0, commissionPct = 0, paymentMethod = "cash", codAdvance = 0 }) {
  const gross = Math.max(0, Number(fare) || 0);
  const tipAmt = Math.max(0, Number(tip) || 0);
  const pct = Math.max(0, Math.min(80, Number(commissionPct) || 0));
  const commissionAmt = Math.round(gross * (pct / 100));
  const netFare = gross - commissionAmt + tipAmt;
  const cod = Math.max(0, Number(codAdvance) || 0);

  let cashDelta = 0;
  let appWalletDelta = 0;
  if (paymentMethod === "cash") {
    // Customer pays driver cash (+gross + tip); platform deducts commission from driver's app wallet!
    cashDelta = gross + tipAmt;
    appWalletDelta = -commissionAmt;
  } else {
    // Platform receives customer payment and credits netFare into driver's app wallet!
    appWalletDelta = netFare;
  }

  return {
    gross,
    tip: tipAmt,
    commissionPct: pct,
    commissionAmt,
    netFare,
    codAdvance: cod,
    cashDelta,
    appWalletDelta,
  };
}
window.computeDriverTripFinance = computeDriverTripFinance;

function computeShiftMetrics(shift) {
  const trips = Array.isArray(shift?.trips) ? shift.trips : [];
  let grossTotal = 0;
  let commissionTotal = 0;
  let tipTotal = 0;
  let netTrips = 0;
  let cashCollected = 0;
  let appNetDelta = 0;
  let tripsKm = 0;

  trips.forEach((tr) => {
    grossTotal += Number(tr.gross) || 0;
    commissionTotal += Number(tr.commissionAmt) || 0;
    tipTotal += Number(tr.tip) || 0;
    netTrips += Number(tr.netFare) || 0;
    cashCollected += Number(tr.cashDelta) || 0;
    appNetDelta += Number(tr.appWalletDelta) || 0;
    tripsKm += Number(tr.km) || 0;
  });

  const fuelCost = Math.max(0, Number(shift?.fuelCost) || 0);
  const netProfit = netTrips - fuelCost;
  const odoDiff =
    shift?.odoEnd > 0 && shift?.odoStart >= 0 && shift.odoEnd > shift.odoStart
      ? shift.odoEnd - shift.odoStart
      : tripsKm;

  const endTs = shift?.endedAt || Date.now();
  const startTs = shift?.startedAt || endTs;
  const hours = Math.max(0.25, (endTs - startTs) / 3600000);
  const perHour = Math.round(netProfit / hours);
  const perKm = odoDiff > 0 ? Math.round(netProfit / odoDiff) : 0;
  const avgFare = trips.length > 0 ? Math.round(grossTotal / trips.length) : 0;

  return {
    tripCount: trips.length,
    grossTotal,
    commissionTotal,
    tipTotal,
    netTrips,
    fuelCost,
    netProfit,
    cashCollected,
    appNetDelta,
    totalKm: Math.round(odoDiff * 10) / 10,
    hoursElapsed: Math.round((endTs - startTs) / 60000), // minutes
    perHour,
    perKm,
    avgFare,
  };
}
window.computeShiftMetrics = computeShiftMetrics;

function computeMaintenanceStatus(maintItem, currentOdoKm) {
  const interval = Math.max(100, Number(maintItem?.intervalKm) || 1500);
  const lastKm = Math.max(0, Number(maintItem?.lastOdoKm) || 0);
  const curKm = Math.max(0, Number(currentOdoKm) || 0);
  const driven = Math.max(0, curKm - lastKm);
  const remainingKm = Math.max(0, interval - driven);
  const pct = Math.min(100, Math.round((driven / interval) * 100));
  return {
    driven,
    remainingKm,
    pct,
    isDue: driven >= interval,
    isWarn: driven >= interval * 0.85 && driven < interval,
  };
}
window.computeMaintenanceStatus = computeMaintenanceStatus;

async function seedDefaultDriverMaintenance() {
  if (!Array.isArray(State.driverMaintenance) || State.driverMaintenance.length === 0) {
    State.driverMaintenance = DEFAULT_DRIVER_MAINTENANCE.map((m) => ({ ...m }));
    if (typeof DB !== "undefined" && DB.put) {
      for (const item of State.driverMaintenance) {
        await DB.put("driver_maintenance", item);
      }
    }
  }
}
window.seedDefaultDriverMaintenance = seedDefaultDriverMaintenance;

function hydrateDriverRuntimeState() {
  try {
    const rawShift = localStorage.getItem("finmaster_active_driver_shift");
    if (rawShift) State.activeDriverShift = JSON.parse(rawShift);
    const rawWallets = localStorage.getItem("finmaster_driver_wallets");
    if (rawWallets) State.driverWalletBalances = { ...State.driverWalletBalances, ...JSON.parse(rawWallets) };
  } catch {}
}
window.hydrateDriverRuntimeState = hydrateDriverRuntimeState;

function persistDriverRuntimeState() {
  try {
    if (State.activeDriverShift) {
      localStorage.setItem("finmaster_active_driver_shift", JSON.stringify(State.activeDriverShift));
    } else {
      localStorage.removeItem("finmaster_active_driver_shift");
    }
    localStorage.setItem("finmaster_driver_wallets", JSON.stringify(State.driverWalletBalances || {}));
  } catch {}
}

function getDriverCurrentOdoKm() {
  try {
    return Math.max(0, Number(State.settings?.driver_odo_km ?? localStorage.getItem("finmaster_driver_odo")) || 0);
  } catch {
    return Number(State.settings?.driver_odo_km) || 0;
  }
}

async function saveDriverCurrentOdoKm(kmVal) {
  const val = Math.max(0, Number(kmVal) || 0);
  if (!State.settings) State.settings = {};
  State.settings.driver_odo_km = val;
  try { localStorage.setItem("finmaster_driver_odo", String(val)); } catch {}
  if (typeof DB !== "undefined" && DB.put) {
    await DB.put("settings", { key: "driver_odo_km", value: val });
  }
}

window.handleDriverShiftToggle = () => {
  if (!State.activeDriverShift) {
    const curOdo = getDriverCurrentOdoKm();
    State.activeDriverShift = {
      id: `shift_${Date.now()}`,
      date: typeof getTodayString === "function" ? getTodayString() : new Date().toISOString().slice(0, 10),
      startedAt: Date.now(),
      endedAt: null,
      odoStart: curOdo,
      odoEnd: 0,
      fuelCost: 0,
      rewardGoalCount: Number(State.settings?.driver_reward_goal) || 20,
      trips: [],
      status: "active",
    };
    persistDriverRuntimeState();
    if (typeof triggerHaptic === "function") triggerHaptic("success");
    showToast("🏍️ Đã mở ca chạy xe! Chúc bạn vững tay lái & nổ nhiều cuốc!");
    renderDriverScreen();
    if (typeof refreshSidebarLiveBadges === "function") refreshSidebarLiveBadges();
  } else {
    openDriverCloseShiftModal();
  }
};

function renderDriverScreen() {
  const active = State.activeDriverShift;
  const todayStr = typeof getTodayString === "function" ? getTodayString() : new Date().toISOString().slice(0, 10);
  const todayClosedShifts = (State.driverShifts || []).filter((s) => s.date === todayStr);
  const displayShift = active || todayClosedShifts[0] || { trips: [], fuelCost: 0 };
  const metrics = computeShiftMetrics(displayShift);

  const dotEl = document.getElementById("driverLiveDot");
  const statusEl = document.getElementById("driverShiftStatusBadge");
  const elapsedEl = document.getElementById("driverShiftElapsedText");
  const btnEl = document.getElementById("driverToggleShiftBtn");

  if (dotEl) dotEl.classList.toggle("active", Boolean(active));
  if (statusEl) statusEl.textContent = active ? "ĐANG CHẠY CA" : "CHƯA MỞ CA";
  if (btnEl) btnEl.textContent = active ? "Chốt ca" : "Bắt đầu ca";
  if (elapsedEl) {
    if (active) {
      const hrs = Math.floor(metrics.hoursElapsed / 60);
      const mins = metrics.hoursElapsed % 60;
      elapsedEl.textContent = `${hrs}g${String(mins).padStart(2, "0")}p`;
    } else {
      elapsedEl.textContent = todayClosedShifts.length ? `(Đã chốt ${todayClosedShifts.length} ca)` : "";
    }
  }

  const netEl = document.getElementById("driverHeroNetEarnings");
  if (netEl) {
    netEl.textContent = State.isBalanceHidden ? "•••••• ₫" : `${metrics.netProfit >= 0 ? "+" : ""}${formatVND(metrics.netProfit)}`;
  }
  const hrEl = document.getElementById("driverHourlyRatePill");
  if (hrEl) hrEl.textContent = State.isBalanceHidden ? "•••/giờ" : `${formatShortVND(metrics.perHour)}/giờ`;
  const kmEl = document.getElementById("driverPerKmPill");
  if (kmEl) kmEl.textContent = State.isBalanceHidden ? "•••/km" : `${formatShortVND(metrics.perKm)}/km`;

  const wMap = State.driverWalletBalances || {};
  const totalAppWallets = ["grab", "be", "xanhsm", "shopeefood", "ahamove"].reduce(
    (s, k) => s + (Number(wMap[k]) || 0),
    0,
  );
  const cashEl = document.getElementById("driverCashBalanceVal");
  if (cashEl) cashEl.textContent = State.isBalanceHidden ? "•••• ₫" : formatVND(metrics.cashCollected);
  const appEl = document.getElementById("driverAppWalletTotalVal");
  if (appEl) appEl.textContent = State.isBalanceHidden ? "•••• ₫" : formatVND(totalAppWallets);
  const codEl = document.getElementById("driverCodHoldingVal");
  if (codEl) codEl.textContent = State.isBalanceHidden ? "•••• ₫" : formatVND(wMap.codHolding || 0);
  const fuelEl = document.getElementById("driverShiftFuelHeroVal");
  if (fuelEl) fuelEl.textContent = State.isBalanceHidden ? "•••• ₫" : formatVND(metrics.fuelCost || 0);

  const codAlert = document.getElementById("driverCodAlertBanner");
  if (codAlert) {
    const codAmt = Number(wMap.codHolding) || 0;
    if (codAmt > 0) {
      codAlert.style.display = "flex";
      codAlert.innerHTML = `
        <span>📦 Đang ứng trước <strong class="privacy-sensitive">${State.isBalanceHidden ? "•••••• ₫" : formatVND(codAmt)}</strong> tiền COD</span>
        <button type="button" class="loan-act-btn primary" onclick="openDriverAuxModal('cod_settle')">Thu hồi ngay</button>
      `;
    } else {
      codAlert.style.display = "none";
    }
  }

  // Reward goal progress
  const goalTarget = Math.max(1, Number(displayShift?.rewardGoalCount ?? State.settings?.driver_reward_goal) || 20);
  const rewardLbl = document.getElementById("driverRewardGoalLabel");
  const rewardBar = document.getElementById("driverRewardBar");
  const goalPct = Math.min(100, Math.round((metrics.tripCount / goalTarget) * 100));
  if (rewardLbl) rewardLbl.textContent = `${metrics.tripCount} / ${goalTarget} cuốc`;
  if (rewardBar) rewardBar.style.width = `${goalPct}%`;

  // Platform Wallets Grid (Clean 3-Col Bento Tiles)
  const platGrid = document.getElementById("driverPlatformWalletsGrid");
  if (platGrid) {
    platGrid.innerHTML = DRIVER_PLATFORMS.filter((p) => p.id !== "outside")
      .map((p) => {
        const bal = Number(wMap[p.id]) || 0;
        const isLow = bal > 0 && bal < 100000;
        return `
          <div class="driver-plat-chip ${isLow ? "low-bal" : ""}" style="--plat-color:${p.color}" onclick="openDriverAuxModal('topup', '${p.id}')">
            <div class="driver-plat-chip-top">
              <span class="dpc-name">${p.name}</span>
              <span class="driver-plat-dot"></span>
            </div>
            <span class="dpc-val privacy-sensitive">${State.isBalanceHidden ? "••••" : formatShortVND(bal)}</span>
            <span style="font-size:0.56rem;color:var(--text-secondary);font-weight:700;">${isLow ? "⚠ Sắp cạn · Nạp" : "+ Nạp ví"}</span>
          </div>
        `;
      })
      .join("");
  }

  // Trips List
  const tripsList = document.getElementById("driverTripsListContainer");
  const tripCountLbl = document.getElementById("driverTripCountLabel");
  const avgFareLbl = document.getElementById("driverShiftAvgFareLabel");
  if (tripCountLbl) tripCountLbl.textContent = String(metrics.tripCount);
  if (avgFareLbl) avgFareLbl.textContent = `TB: ${State.isBalanceHidden ? "•••" : formatShortVND(metrics.avgFare)}/cuốc`;

  if (tripsList) {
    const trips = (displayShift.trips || []).slice().reverse();
    if (trips.length === 0) {
      tripsList.innerHTML = `
        <div class="surface-inset-box" style="text-align:center;padding:18px 12px;font-size:0.78rem;color:var(--text-secondary);">
          Chưa có cuốc xe nào. Chạm <strong>+1 Cuốc</strong> để ghi nhận ngay!
        </div>
      `;
    } else {
      tripsList.innerHTML = trips
        .map((tr) => {
          const pInfo = DRIVER_PLATFORMS.find((x) => x.id === tr.platform) || { name: tr.platform, color: "var(--primary)" };
          return `
            <div class="driver-trip-row">
              <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                <span class="driver-trip-badge" style="--plat-color:${pInfo.color}">${pInfo.name}</span>
                <div style="min-width:0;">
                  <div style="font-size:0.78rem;font-weight:800;color:var(--text-primary);">${tr.paymentMethod === "cash" ? "💵 Tiền mặt" : "📱 Ví App"}${tr.km > 0 ? ` · ${tr.km} km` : ""}</div>
                  <div style="font-size:0.64rem;color:var(--text-muted);">Cước ${formatShortVND(tr.gross)} · CK ${tr.commissionPct}%${tr.tip > 0 ? ` · Tip +${formatShortVND(tr.tip)}` : ""}</div>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                <span class="privacy-sensitive" style="font-size:0.84rem;font-weight:900;color:var(--income)">+${formatVND(tr.netFare)}</span>
                ${active ? `<button type="button" class="driver-trip-del" onclick="deleteDriverShiftTrip('${tr.id}')" title="Xóa cuốc">✕</button>` : ""}
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  // Recent Closed Shifts & Weekly Summary
  const histBox = document.getElementById("driverShiftHistoryContainer");
  const weekBadge = document.getElementById("driverWeeklyNetBadge");
  const closed = (State.driverShifts || []).slice().sort((a, b) => (b.endedAt || 0) - (a.endedAt || 0));
  const weekAgoMs = Date.now() - 7 * 86400000;
  let weekNet = active ? metrics.netProfit : 0;
  closed.forEach((sh) => {
    const ts = sh.endedAt || sh.startedAt || 0;
    if (ts >= weekAgoMs) weekNet += computeShiftMetrics(sh).netProfit;
  });
  if (weekBadge) {
    weekBadge.textContent = State.isBalanceHidden
      ? "Tuần: ••••"
      : `Tuần: ${weekNet >= 0 ? "+" : "-"}${formatShortVND(Math.abs(weekNet))}`;
  }
  if (histBox) {
    if (closed.length === 0) {
      histBox.innerHTML = `<div style="font-size:0.72rem;color:var(--text-muted);text-align:center;padding:8px 0;">Chưa có ca nào được chốt. Chốt ca để tự hạch toán vào Sổ chính!</div>`;
    } else {
      histBox.innerHTML = closed
        .slice(0, 4)
        .map((sh) => {
          const sm = computeShiftMetrics(sh);
          return `
            <div class="driver-shift-hist-card">
              <div style="min-width:0;">
                <div style="font-size:0.76rem;font-weight:800;color:var(--text-primary);">${formatDateDisplay(sh.date)} · ${sm.tripCount} cuốc${sm.totalKm > 0 ? ` · ${sm.totalKm} km` : ""}</div>
                <div style="font-size:0.64rem;color:var(--text-secondary);">Tổng cước ${formatShortVND(sm.grossTotal)}${sm.fuelCost > 0 ? ` · Xăng -${formatShortVND(sm.fuelCost)}` : ""}</div>
              </div>
              <span class="privacy-sensitive" style="font-size:0.84rem;font-weight:900;color:${sm.netProfit >= 0 ? "var(--income)" : "var(--expense)"};flex-shrink:0;">${State.isBalanceHidden ? "••••" : `${sm.netProfit >= 0 ? "+" : ""}${formatShortVND(sm.netProfit)}`}</span>
            </div>
          `;
        })
        .join("");
    }
  }

  // Golden Hours Analytics
  renderDriverGoldenHours();

  // Odometer & Maintenance List
  const curOdo = getDriverCurrentOdoKm();
  const odoLbl = document.getElementById("driverCurrentOdoLabel");
  if (odoLbl) odoLbl.textContent = `ODO hiện tại: ${formatNumberOnly(curOdo)} km`;

  const maintList = document.getElementById("driverMaintenanceList");
  if (maintList) {
    maintList.innerHTML = (State.driverMaintenance || [])
      .map((item) => {
        const st = computeMaintenanceStatus(item, curOdo);
        const cls = st.isDue ? "danger" : st.isWarn ? "warning" : "";
        return `
          <div class="driver-maint-row">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
              <div>
                <div style="font-size:0.78rem;font-weight:800;color:var(--text-primary);">${item.title}</div>
                <div style="font-size:0.64rem;color:var(--text-secondary);">Đã chạy ${formatNumberOnly(st.driven)} / ${formatNumberOnly(item.intervalKm)} km ${st.isDue ? "· <strong style='color:var(--expense)'>Đến hạn thay!</strong>" : `(còn ${formatNumberOnly(st.remainingKm)} km)`}</div>
              </div>
              <button type="button" class="driver-maint-reset-btn" onclick="resetDriverMaintItem('${item.id}')">Đã thay</button>
            </div>
            <div class="budget-track" style="height:5px;">
              <div class="budget-bar ${cls}" style="width:${st.pct}%"></div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  if (typeof refreshIcons === "function") refreshIcons(document.getElementById("screen-driver"));
}
window.renderDriverScreen = renderDriverScreen;

function renderDriverGoldenHours() {
  const container = document.getElementById("driverGoldenHoursBars");
  const badge = document.getElementById("driverBestHourBadge");
  if (!container) return;

  const buckets = [
    { label: "Sáng 5-9h", min: 5, max: 9, net: 0, cnt: 0 },
    { label: "Trưa 9-13h", min: 9, max: 13, net: 0, cnt: 0 },
    { label: "Chiều 13-17h", min: 13, max: 17, net: 0, cnt: 0 },
    { label: "Cao điểm 17-21h", min: 17, max: 21, net: 0, cnt: 0 },
    { label: "Đêm 21-5h", min: 21, max: 29, net: 0, cnt: 0 },
  ];

  const allShifts = [...(State.driverShifts || []), ...(State.activeDriverShift ? [State.activeDriverShift] : [])];
  allShifts.forEach((sh) => {
    (sh.trips || []).forEach((tr) => {
      const hr = new Date(tr.timestamp || Date.now()).getHours();
      const normHr = hr < 5 ? hr + 24 : hr;
      const b = buckets.find((x) => normHr >= x.min && normHr < x.max);
      if (b) {
        b.net += Number(tr.netFare) || 0;
        b.cnt += 1;
      }
    });
  });

  const maxNet = Math.max(1, ...buckets.map((b) => b.net));
  const best = buckets.slice().sort((a, b) => b.net - a.net)[0];
  if (badge) badge.textContent = best && best.net > 0 ? `Đỉnh: ${best.label}` : "Chưa đủ dữ liệu";

  container.innerHTML = buckets
    .map((b) => {
      const pct = Math.round((b.net / maxNet) * 100);
      return `
        <div class="dgh-row">
          <span class="dgh-lbl">${b.label}</span>
          <div class="dgh-track"><div class="dgh-fill" style="width:${pct}%"></div></div>
          <span class="dgh-val privacy-sensitive">${b.net > 0 ? formatShortVND(b.net) : "0"}</span>
        </div>
      `;
    })
    .join("");
}

let _selectedTripPlatform = "grab";

window.applyDriverQuickTip = (amt) => {
  const tipInp = document.getElementById("driverTripTipInput");
  if (!tipInp) return;
  const cur = parseVNDInput(tipInp.value || "0");
  tipInp.value = formatNumberOnly(cur + (Number(amt) || 0));
  window.updateDriverTripNetPreview();
};

window.selectDriverTripPlatform = (btn) => {
  if (!btn) return;
  _selectedTripPlatform = btn.dataset.plat || "grab";
  document.querySelectorAll("#driverTripPlatformPicker .dpp-chip").forEach((b) => {
    b.classList.toggle("active", b === btn);
  });
  const savedComm = State.settings?.driver_platform_commissions?.[_selectedTripPlatform];
  const commInp = document.getElementById("driverTripCommInput");
  if (commInp) commInp.value = savedComm !== undefined ? savedComm : (btn.dataset.comm ?? 25);
  updateDriverTripNetPreview();
};

window.updateDriverTripNetPreview = () => {
  const fare = parseVNDInput(document.getElementById("driverTripFareInput")?.value || "0");
  const comm = parseFloat(document.getElementById("driverTripCommInput")?.value || "0") || 0;
  const tip = parseVNDInput(document.getElementById("driverTripTipInput")?.value || "0");
  const res = computeDriverTripFinance({ fare, tip, commissionPct: comm });
  const el = document.getElementById("driverTripNetPreview");
  if (el) {
    el.innerHTML = `<span>Thực nhận cuốc này (sau CK ${res.commissionPct}%):</span><strong style="color:var(--income)">+${formatVND(res.netFare)}</strong>`;
  }
};

window.openDriverTripModal = () => {
  if (!State.activeDriverShift) {
    handleDriverShiftToggle();
  }
  document.getElementById("driverTripFareInput").value = "";
  document.getElementById("driverTripTipInput").value = "";
  document.getElementById("driverTripKmInput").value = "0";
  document.getElementById("driverTripCodInput").value = "";
  updateDriverTripNetPreview();

  const slider = document.getElementById("swipeDriverTripConfirm");
  if (slider && !slider._v54Bound && typeof attachSlideToConfirm === "function") {
    slider._v54Bound = true;
    attachSlideToConfirm(slider, {
      text: "Trượt sang phải để ghi cuốc",
      confirmText: "Thả để lưu cuốc...",
      doneText: "Đang ghi cuốc...",
      onConfirm: async () => {
        await submitDriverTrip();
        slider._slideController?.reset?.();
      },
    });
  } else {
    slider?._slideController?.reset?.();
  }

  if (typeof openModalSmooth === "function") openModalSmooth("driverTripModal");
  else document.getElementById("driverTripModal")?.classList.add("active");
};

async function submitDriverTrip() {
  if (!State.activeDriverShift) handleDriverShiftToggle();
  const fare = parseVNDInput(document.getElementById("driverTripFareInput")?.value || "0");
  if (!fare || fare <= 0) {
    showToast("Giá cước cuốc xe phải lớn hơn 0!", true);
    return false;
  }
  const commPct = parseFloat(document.getElementById("driverTripCommInput")?.value || "0") || 0;
  if (!State.settings) State.settings = {};
  if (!State.settings.driver_platform_commissions) State.settings.driver_platform_commissions = {};
  State.settings.driver_platform_commissions[_selectedTripPlatform] = commPct;
  const tip = parseVNDInput(document.getElementById("driverTripTipInput")?.value || "0");
  const km = Math.max(0, parseFloat(document.getElementById("driverTripKmInput")?.value || "0") || 0);
  const paymentMethod = document.getElementById("driverTripPaySelect")?.value || "cash";
  const codAdvance = parseVNDInput(document.getElementById("driverTripCodInput")?.value || "0");

  const fin = computeDriverTripFinance({ fare, tip, commissionPct: commPct, paymentMethod, codAdvance });
  const trip = {
    id: `trip_${Date.now()}_${Math.floor(Math.random() * 999)}`,
    platform: _selectedTripPlatform,
    km,
    paymentMethod,
    timestamp: Date.now(),
    ...fin,
  };
  State.activeDriverShift.trips.push(trip);

  // Sync driver platform wallet balance & COD holding
  if (_selectedTripPlatform !== "outside") {
    State.driverWalletBalances[_selectedTripPlatform] =
      (Number(State.driverWalletBalances[_selectedTripPlatform]) || 0) + fin.appWalletDelta;
  }
  if (fin.codAdvance > 0) {
    State.driverWalletBalances.codHolding =
      (Number(State.driverWalletBalances.codHolding) || 0) + fin.codAdvance;
  }
  if (km > 0) {
    await saveDriverCurrentOdoKm(getDriverCurrentOdoKm() + km);
  }
  persistDriverRuntimeState();

  if (typeof triggerHaptic === "function") triggerHaptic("success");
  if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
  if (typeof closeModalSmooth === "function") closeModalSmooth("driverTripModal");
  else document.getElementById("driverTripModal")?.classList.remove("active");
  showToast(`✓ Đã ghi cuốc +${formatVND(fin.netFare)}!`);
  renderDriverScreen();
  if (typeof refreshNotificationsCenter === "function") refreshNotificationsCenter(false);
  return true;
}
window.submitDriverTrip = submitDriverTrip;

window.deleteDriverShiftTrip = (tripId) => {
  if (!State.activeDriverShift) return;
  const tr = State.activeDriverShift.trips.find((x) => x.id === tripId);
  if (!tr) return;
  State.activeDriverShift.trips = State.activeDriverShift.trips.filter((x) => x.id !== tripId);
  if (tr.platform !== "outside") {
    State.driverWalletBalances[tr.platform] =
      (Number(State.driverWalletBalances[tr.platform]) || 0) - (Number(tr.appWalletDelta) || 0);
  }
  if (tr.codAdvance > 0) {
    State.driverWalletBalances.codHolding = Math.max(
      0,
      (Number(State.driverWalletBalances.codHolding) || 0) - (Number(tr.codAdvance) || 0),
    );
  }
  persistDriverRuntimeState();
  renderDriverScreen();
  showToast("Đã gỡ cuốc xe khỏi ca!");
};

window.openDriverCloseShiftModal = () => {
  const shift = State.activeDriverShift;
  if (!shift) return;
  const metrics = computeShiftMetrics(shift);
  document.getElementById("driverCloseSummaryBox").innerHTML = `
    <div><strong>Số cuốc:</strong> ${metrics.tripCount} cuốc · Tổng cước ${formatVND(metrics.grossTotal)}</div>
    <div><strong>Thu nhập ròng từ cuốc:</strong> <strong style="color:var(--income)">+${formatVND(metrics.netTrips)}</strong> (Đã chi xăng: ${formatVND(metrics.fuelCost)})</div>
  `;
  const curOdo = getDriverCurrentOdoKm();
  document.getElementById("driverCloseOdoEndInput").value = curOdo > 0 ? String(curOdo) : "";
  document.getElementById("driverCloseFuelInput").value = shift.fuelCost > 0 ? formatNumberOnly(shift.fuelCost) : "";
  const wSel = document.getElementById("driverCloseTargetWallet");
  if (wSel) {
    wSel.innerHTML = (State.wallets || []).map((w) => `<option value="${w.id}">${w.name}</option>`).join("");
  }

  const slider = document.getElementById("swipeDriverCloseConfirm");
  if (slider && !slider._v54Bound && typeof attachSlideToConfirm === "function") {
    slider._v54Bound = true;
    attachSlideToConfirm(slider, {
      text: "Trượt sang phải để chốt ca",
      confirmText: "Thả để chốt vào sổ...",
      doneText: "Đang chốt ca...",
      onConfirm: async () => {
        await finalizeDriverShift();
        slider._slideController?.reset?.();
      },
    });
  } else {
    slider?._slideController?.reset?.();
  }

  if (typeof openModalSmooth === "function") openModalSmooth("driverShiftCloseModal");
  else document.getElementById("driverShiftCloseModal")?.classList.add("active");
};

async function finalizeDriverShift() {
  const shift = State.activeDriverShift;
  if (!shift) return;
  const odoEnd = parseFloat(document.getElementById("driverCloseOdoEndInput")?.value || "0") || 0;
  const fuelExtra = parseVNDInput(document.getElementById("driverCloseFuelInput")?.value || "0");
  const targetWalletId = document.getElementById("driverCloseTargetWallet")?.value || "w_cash";

  shift.endedAt = Date.now();
  shift.odoEnd = odoEnd;
  if (fuelExtra > 0) shift.fuelCost = fuelExtra;
  shift.status = "closed";

  if (odoEnd > getDriverCurrentOdoKm()) {
    await saveDriverCurrentOdoKm(odoEnd);
  }

  const metrics = computeShiftMetrics(shift);
  if (typeof DB !== "undefined" && DB.put) await DB.put("driver_shifts", shift);
  State.driverShifts.unshift(shift);

  // Automatically record Net Shift Income into main Transactions ledger
  const now = Date.now();
  const driverLoc =
    State.userGpsCoords?.lat != null && State.userGpsCoords?.lng != null
      ? {
          lat: Number(State.userGpsCoords.lat),
          lng: Number(State.userGpsCoords.lng),
          address: shift.lastLocationAddress || "Khu vực chạy xe GPS",
        }
      : null;

  if (metrics.netTrips > 0) {
    const incCat = State.categories?.find((c) => c.id === "c_freelance") ||
      State.categories?.find((c) => c.type === "income") || { id: "c_other_inc" };
    const incTx = {
      id: `tx_drv_in_${now}`,
      type: "income",
      amount: metrics.netTrips,
      categoryId: incCat.id,
      walletId: targetWalletId,
      date: shift.date,
      note: `Chốt ca chạy xe (${metrics.tripCount} cuốc${metrics.totalKm > 0 ? `, ${metrics.totalKm}km` : ""})`,
      isWork: true,
      linkedDriverShiftId: shift.id,
      ...(driverLoc ? { location: driverLoc } : {}),
      createdAt: now,
    };
    if (typeof DB !== "undefined" && DB.put) await DB.put("transactions", incTx);
    State.transactions.unshift(incTx);
  }
  if (metrics.fuelCost > 0) {
    const fuelCat = State.categories?.find((c) => c.id === "c_transport") ||
      State.categories?.find((c) => c.type === "expense") || { id: "c_other_exp" };
    const fuelTx = {
      id: `tx_drv_fuel_${now + 1}`,
      type: "expense",
      amount: metrics.fuelCost,
      categoryId: fuelCat.id,
      walletId: "w_cash",
      date: shift.date,
      note: `Xăng / Sạc điện ca chạy xe`,
      isWork: true,
      linkedDriverShiftId: shift.id,
      ...(shift.fuelLocation ? { location: shift.fuelLocation } : driverLoc ? { location: driverLoc } : {}),
      createdAt: now + 1,
    };
    if (typeof DB !== "undefined" && DB.put) await DB.put("transactions", fuelTx);
    State.transactions.unshift(fuelTx);
  }

  State.activeDriverShift = null;
  persistDriverRuntimeState();
  if (typeof closeModalSmooth === "function") closeModalSmooth("driverShiftCloseModal");
  else document.getElementById("driverShiftCloseModal")?.classList.remove("active");
  if (typeof launchConfetti === "function") launchConfetti();
  if (typeof triggerHaptic === "function") triggerHaptic("success");
  showToast(`✓ Đã chốt ca: ${metrics.tripCount} cuốc · Lãi ${formatVND(metrics.netProfit)}!`);
  if (typeof renderAllScreens === "function") renderAllScreens();
}
window.finalizeDriverShift = finalizeDriverShift;

window.openDriverAuxModal = (mode, platformId = "grab") => {
  document.getElementById("driverAuxMode").value = mode;
  const platRow = document.getElementById("driverAuxPlatformRow");
  const amtLbl = document.getElementById("driverAuxAmtLabel");
  const noteRow = document.getElementById("driverAuxNoteRow");
  const titleEl = document.getElementById("driverAuxTitle");
  const amtInput = document.getElementById("driverAuxAmtInput");

  amtInput.value = "";
  document.getElementById("driverAuxNoteInput").value = "";
  if (platRow) platRow.style.display = mode === "topup" ? "block" : "none";
  if (noteRow) noteRow.style.display = mode === "odo" ? "none" : "block";
  if (mode === "topup") {
    titleEl.textContent = "Nạp tiền vào Ví Tài Xế App";
    amtLbl.textContent = "Số tiền nạp thêm (VNĐ)";
    document.getElementById("driverAuxPlatformSelect").value = platformId || "grab";
  } else if (mode === "fuel") {
    titleEl.textContent = "Ghi chi phí Xăng / Sạc xe trong ca";
    amtLbl.textContent = "Số tiền xăng / sạc (VNĐ)";
  } else if (mode === "cod_settle") {
    titleEl.textContent = "Xác nhận khách đã trả tiền ứng COD";
    amtLbl.textContent = "Số tiền COD thu về (VNĐ)";
    amtInput.value = State.driverWalletBalances?.codHolding ? formatNumberOnly(State.driverWalletBalances.codHolding) : "";
  } else if (mode === "odo") {
    titleEl.textContent = "Cập nhật đồng hồ ODO hiện tại";
    amtLbl.textContent = "Số KM hiển thị trên xe";
    amtInput.value = String(getDriverCurrentOdoKm());
  }

  if (typeof openModalSmooth === "function") openModalSmooth("driverAuxModal");
  else document.getElementById("driverAuxModal")?.classList.add("active");
};

window.submitDriverAuxAction = async () => {
  const mode = document.getElementById("driverAuxMode")?.value;
  const val = parseVNDInput(document.getElementById("driverAuxAmtInput")?.value || "0");
  if (!val || val <= 0) {
    showToast("Vui lòng nhập giá trị hợp lệ lớn hơn 0!", true);
    return;
  }
  if (mode === "topup") {
    const plat = document.getElementById("driverAuxPlatformSelect")?.value || "grab";
    State.driverWalletBalances[plat] = (Number(State.driverWalletBalances[plat]) || 0) + val;
    persistDriverRuntimeState();
    showToast(`✓ Đã nạp ${formatVND(val)} vào ví ${plat.toUpperCase()}!`);
  } else if (mode === "fuel") {
    if (!State.activeDriverShift) handleDriverShiftToggle();
    State.activeDriverShift.fuelCost = (Number(State.activeDriverShift.fuelCost) || 0) + val;
    if (State.userGpsCoords?.lat != null && State.userGpsCoords?.lng != null) {
      const noteTxt = document.getElementById("driverAuxNoteInput")?.value?.trim();
      State.activeDriverShift.fuelLocation = {
        lat: Number(State.userGpsCoords.lat),
        lng: Number(State.userGpsCoords.lng),
        address: noteTxt || "Điểm đổ xăng / sạc điện GPS",
      };
    }
    persistDriverRuntimeState();
    showToast(`✓ Đã trừ chi phí xăng/sạc ${formatVND(val)} vào ca hiện tại!`);
  } else if (mode === "cod_settle") {
    State.driverWalletBalances.codHolding = Math.max(0, (Number(State.driverWalletBalances.codHolding) || 0) - val);
    persistDriverRuntimeState();
    showToast(`✓ Đã thu hồi ${formatVND(val)} tiền ứng COD!`);
  } else if (mode === "odo") {
    await saveDriverCurrentOdoKm(val);
    showToast(`✓ Đã cập nhật ODO xe: ${formatNumberOnly(val)} km!`);
  }

  if (typeof closeModalSmooth === "function") closeModalSmooth("driverAuxModal");
  else document.getElementById("driverAuxModal")?.classList.remove("active");
  renderDriverScreen();
  if (typeof refreshNotificationsCenter === "function") refreshNotificationsCenter(false);
};

window.resetDriverMaintItem = async (maintId) => {
  const item = (State.driverMaintenance || []).find((m) => m.id === maintId);
  if (!item) return;
  const curOdo = getDriverCurrentOdoKm();
  item.lastOdoKm = curOdo;
  item.updatedAt = Date.now();
  if (typeof DB !== "undefined" && DB.put) await DB.put("driver_maintenance", item);
  if (typeof triggerHaptic === "function") triggerHaptic("success");
  showToast(`✓ Đã reset mốc "${item.title}" tại ${formatNumberOnly(curOdo)} km!`);
  renderDriverScreen();
};

window.promptEditDriverGoal = async () => {
  const cur = Number(State.settings?.driver_reward_goal) || 20;
  const nextVal = typeof window.prompt === "function" ? parseInt(window.prompt("Nhập mục tiêu số cuốc thưởng hôm nay:", String(cur)), 10) : 0;
  if (!nextVal || nextVal <= 0) return;
  if (!State.settings) State.settings = {};
  State.settings.driver_reward_goal = nextVal;
  if (State.activeDriverShift) State.activeDriverShift.rewardGoalCount = nextVal;
  persistDriverRuntimeState();
  if (typeof DB !== "undefined" && DB.put) await DB.put("settings", { key: "driver_reward_goal", value: nextVal });
  renderDriverScreen();
};
