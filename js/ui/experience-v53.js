/* ==========================================================================
   FINMASTER V53 INTERACTIVE EXPERIENCE & MOTION ENGINE
   - Unified Contextual Header + Scroll Dynamic Island Pill
   - Overview Bento Block Reordering (Zero-Flicker CSS Order)
   - Chart Finger Scrubbing (Laser Crosshair + Haptic Index Tick)
   - Wizard Step 3 Inline Calculator & Sticky Amount Pill
   - Save Flight Orb & Balance Ripple Feedback
   - Spatial Gyro / Pointer Depth Parallax
   ========================================================================== */
(function () {
  "use strict";

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----------------------------------------------------------------------
     1. CONTEXTUAL HEADER & DYNAMIC ISLAND PILL
     ---------------------------------------------------------------------- */
  const SCREEN_TITLES = {
    overview: null,
    wallets: "Ví tài khoản",
    transactions: "Sổ giao dịch",
    analytics: "Báo cáo & Phân tích",
    calendar: "Lịch chi tiêu",
    work: "Thu chi công việc",
    settings: "Cài đặt",
    budgets: "Ngân sách",
    categories: "Danh mục",
    recurring: "Giao dịch định kỳ",
    journal: "Nhật ký tài chính",
    savings: "Mục tiêu tiết kiệm",
    loans: "Sổ Cho Vay & Vay Nợ",
    driver: "Tài Xế Công Nghệ",
    installments: "Mua Trả Góp",
    appearance: "Studio Giao Diện",
    "nav-customizer": "Tùy chỉnh thanh tab",
  };

  function updateHeaderDynamicPill() {
    const balEl = document.getElementById("headerDynamicBal");
    const badgeEl = document.getElementById("headerDynamicBadge");
    if (!balEl) return;

    if (typeof State !== "undefined" && State.isBalanceHidden) {
      balEl.textContent = "•••••• ₫";
    } else if (typeof calculateFinancialBalances === "function") {
      const { currentAvailableBalance } = calculateFinancialBalances();
      balEl.textContent =
        typeof formatShortVND === "function"
          ? formatShortVND(currentAvailableBalance)
          : formatVND(currentAvailableBalance);
    }

    if (badgeEl) {
      const srcBadge = document.getElementById("budgetStatusBadge");
      const activeTab = typeof State !== "undefined" ? State.activeTab : "overview";
      if (activeTab && activeTab !== "overview") {
        badgeEl.textContent = SCREEN_TITLES[activeTab] || "FinMaster";
      } else if (srcBadge && srcBadge.textContent) {
        badgeEl.textContent = srcBadge.textContent.trim();
      } else {
        badgeEl.textContent = "Tổng quan";
      }
    }
  }
  window.updateHeaderDynamicPill = updateHeaderDynamicPill;

  function syncContextualHeaderTitle(tabName) {
    const greetEl = document.getElementById("headerGreeting");
    const dateEl = document.getElementById("headerCurrentDate");
    const hdr = document.querySelector(".app-header");
    const isSub = Boolean(tabName && tabName !== "overview" && tabName !== "map");

    if (typeof document !== "undefined" && document.body?.classList) {
      document.body.classList.toggle("is-subscreen", isSub);
    }
    if (hdr?.classList) {
      hdr.classList.toggle("is-subscreen", isSub);
    }

    if (greetEl) {
      if (!greetEl.dataset.origTitle) {
        greetEl.dataset.origTitle = greetEl.textContent || "FinMaster";
      }
      if (isSub) {
        greetEl.textContent = SCREEN_TITLES[tabName] || "FinMaster";
      } else {
        const userName = typeof State !== "undefined" ? State.settings?.user_name : "";
        greetEl.textContent = userName ? `Xin chào, ${userName}` : greetEl.dataset.origTitle;
      }
    }

    if (dateEl) {
      if (!dateEl.dataset.origSub) {
        dateEl.dataset.origSub = dateEl.textContent || "";
      }
      if (isSub) {
        dateEl.textContent = "Nhấn ← để về Trang chủ";
      } else if (typeof updateHeaderDateDisplay === "function") {
        updateHeaderDateDisplay();
      } else if (dateEl.dataset.origSub) {
        dateEl.textContent = dateEl.dataset.origSub;
      }
    }

    updateHeaderDynamicPill();
  }
  window.syncContextualHeaderTitle = syncContextualHeaderTitle;

  /* ----------------------------------------------------------------------
     2. OVERVIEW BENTO REORDER CONTROLLER
     ---------------------------------------------------------------------- */
  const DEFAULT_BENTO_ORDER = [
    "bento-top",
    "bento-chart",
    "bento-smart",
    "bento-upcoming",
    "bento-mid",
    "bento-widgets",
    "bento-recent",
  ];
  const BENTO_LABELS = {
    "bento-top": "Số dư & Ngân sách",
    "bento-chart": "Biểu đồ dòng tiền",
    "bento-smart": "Ghi nhanh AI & Thói quen",
    "bento-upcoming": "Hóa đơn & Hạn sắp tới",
    "bento-mid": "Sức khỏe & Radar",
    "bento-widgets": "Widget từ các trang",
    "bento-recent": "Giao dịch gần đây",
  };
  let isOverviewReorderOpen = false;

  function getSavedOverviewBentoOrder() {
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem("finmaster_overview_order") : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          Array.isArray(parsed) &&
          DEFAULT_BENTO_ORDER.every((k) => parsed.includes(k))
        ) {
          return parsed;
        }
      }
    } catch {}
    return [...DEFAULT_BENTO_ORDER];
  }
  window.getSavedOverviewBentoOrder = getSavedOverviewBentoOrder;

  function renderOverviewReorderBar() {
    const bar = document.getElementById("overviewReorderBar");
    if (!bar) return;
    if (!isOverviewReorderOpen) {
      bar.style.display = "none";
      bar.innerHTML = "";
      return;
    }
    const order = getSavedOverviewBentoOrder();
    bar.style.display = "block";
    bar.innerHTML = `
      <div class="reorder-bar-head">
        <span>Kéo đổi thứ tự thẻ Trang chủ</span>
        <button type="button" class="reorder-reset-btn" onclick="resetOverviewBentoOrder()">Mặc định</button>
      </div>
      <div class="reorder-items-list">
        ${order
          .map(
            (key, idx) => `
          <div class="reorder-row-item">
            <span class="reorder-row-label">${idx + 1}. ${BENTO_LABELS[key] || key}</span>
            <div class="reorder-row-btns">
              <button type="button" class="reorder-step-btn" onclick="moveOverviewBentoBlock('${key}', -1)" ${idx === 0 ? "disabled" : ""} aria-label="Đưa lên">↑</button>
              <button type="button" class="reorder-step-btn" onclick="moveOverviewBentoBlock('${key}', 1)" ${idx === order.length - 1 ? "disabled" : ""} aria-label="Đưa xuống">↓</button>
            </div>
          </div>
        `,
          )
          .join("")}
      </div>
    `;
  }

  function normalizeOverviewBentoOrder(rawOrder) {
    const base = Array.isArray(rawOrder) ? rawOrder.filter((k) => DEFAULT_BENTO_ORDER.includes(k)) : [];
    DEFAULT_BENTO_ORDER.forEach((k) => {
      if (!base.includes(k)) base.push(k);
    });
    return base;
  }
  window.normalizeOverviewBentoOrder = normalizeOverviewBentoOrder;

  function applyOverviewBentoOrder() {
    const deck = document.getElementById("overviewBentoDeck");
    const order = normalizeOverviewBentoOrder(getSavedOverviewBentoOrder());
    if (deck) {
      order.forEach((key, idx) => {
        const block = deck.querySelector?.(`[data-bento-key="${key}"]`);
        if (block) block.style.order = String(idx + 1);
      });
    }
    renderOverviewReorderBar();
    if (typeof applyOverviewSectionVisibility === "function") {
      applyOverviewSectionVisibility();
    }
  }
  window.applyOverviewBentoOrder = applyOverviewBentoOrder;

  window.moveOverviewBentoBlock = (key, delta) => {
    const order = normalizeOverviewBentoOrder(getSavedOverviewBentoOrder());
    const idx = order.indexOf(key);
    const nextIdx = idx + delta;
    if (idx < 0 || nextIdx < 0 || nextIdx >= order.length) return;
    [order[idx], order[nextIdx]] = [order[nextIdx], order[idx]];
    try {
      localStorage.setItem("finmaster_overview_order", JSON.stringify(order));
    } catch {}
    if (typeof triggerHaptic === "function") triggerHaptic("selection");
    applyOverviewBentoOrder();
    if (typeof renderOverviewCustomizeModalBody === "function") {
      renderOverviewCustomizeModalBody();
    }
  };

  window.resetOverviewBentoOrder = () => {
    try {
      localStorage.setItem("finmaster_overview_order", JSON.stringify(DEFAULT_BENTO_ORDER));
    } catch {}
    if (typeof triggerHaptic === "function") triggerHaptic("light");
    applyOverviewBentoOrder();
  };

  window.toggleOverviewReorderDrawer = () => {
    isOverviewReorderOpen = !isOverviewReorderOpen;
    if (typeof triggerHaptic === "function") triggerHaptic("light");
    renderOverviewReorderBar();
  };

  /* ----------------------------------------------------------------------
     3. CHART FINGER SCRUBBING (APPLE STOCKS STYLE CROSSHAIR + HAPTICS)
     ---------------------------------------------------------------------- */
  function attachChartScrubber(canvasId, getChartFn, options = {}) {
    if (typeof document === "undefined") return;
    const canvas = document.getElementById(canvasId);
    const wrap = canvas?.parentElement;
    if (
      !canvas ||
      !wrap ||
      typeof wrap.appendChild !== "function" ||
      typeof canvas.addEventListener !== "function"
    ) {
      return;
    }

    let overlay = wrap.querySelector?.(".chart-scrub-overlay");
    if (!overlay && typeof document.createElement === "function") {
      overlay = document.createElement("div");
      overlay.className = "chart-scrub-overlay";
      overlay.innerHTML = `
        <div class="chart-scrub-line"></div>
        <div class="chart-scrub-dot inc"></div>
        <div class="chart-scrub-dot exp"></div>
        <div class="chart-scrub-tooltip"></div>
      `;
      wrap.appendChild(overlay);
    }
    if (!overlay || wrap._scrubBound) return;
    wrap._scrubBound = true;

    const line = overlay.querySelector?.(".chart-scrub-line");
    const dotInc = overlay.querySelector?.(".chart-scrub-dot.inc");
    const dotExp = overlay.querySelector?.(".chart-scrub-dot.exp");
    const tip = overlay.querySelector?.(".chart-scrub-tooltip");
    let activeIdx = -1;
    let savedSnapshot = null;

    const endScrub = () => {
      overlay.classList.remove("active");
      activeIdx = -1;
      if (savedSnapshot && typeof options.onEnd === "function") {
        options.onEnd(savedSnapshot);
      }
      savedSnapshot = null;
    };

    const handleScrub = (clientX) => {
      const chart = typeof getChartFn === "function" ? getChartFn() : null;
      const labels = chart?.data?.labels;
      const area = chart?.chartArea;
      const rect = canvas.getBoundingClientRect?.();
      if (!labels?.length || !area || !rect || rect.width <= 10) return;

      const relX = Math.max(area.left, Math.min(area.right, clientX - rect.left));
      const span = Math.max(1, area.right - area.left);
      const ratio = (relX - area.left) / span;
      const idx = Math.max(0, Math.min(labels.length - 1, Math.round(ratio * (labels.length - 1))));
      const snapX = area.left + (labels.length > 1 ? (idx / (labels.length - 1)) * span : span * 0.5);

      overlay.classList.add("active");
      if (line) line.style.transform = `translate3d(${snapX.toFixed(1)}px, 0, 0)`;

      const incDs = chart.data.datasets?.[0];
      const expDs = chart.data.datasets?.[1];
      const incVal = Number(incDs?.data?.[idx]) || 0;
      const expVal = Number(expDs?.data?.[idx]) || 0;

      const meta0 = chart.getDatasetMeta?.(0)?.data?.[idx];
      const meta1 = chart.getDatasetMeta?.(1)?.data?.[idx];
      if (dotInc && meta0 && typeof meta0.y === "number") {
        dotInc.style.opacity = incVal > 0 ? "1" : "0";
        dotInc.style.transform = `translate3d(${snapX.toFixed(1)}px, ${meta0.y.toFixed(1)}px, 0)`;
      }
      if (dotExp && meta1 && typeof meta1.y === "number") {
        dotExp.style.opacity = expVal > 0 ? "1" : "0";
        dotExp.style.transform = `translate3d(${snapX.toFixed(1)}px, ${meta1.y.toFixed(1)}px, 0)`;
      }

      if (tip) {
        const incTxt = typeof formatShortVND === "function" ? formatShortVND(incVal) : String(incVal);
        const expTxt = typeof formatShortVND === "function" ? formatShortVND(expVal) : String(expVal);
        tip.innerHTML = `<strong>${labels[idx]}</strong> · <span style="color:#6ee7b7">+${incTxt}</span> · <span style="color:#fda4af">-${expTxt}</span>`;
        const clampedLeft = Math.max(8, Math.min(rect.width - 148, snapX - 68));
        tip.style.left = `${clampedLeft.toFixed(0)}px`;
      }

      if (idx !== activeIdx) {
        activeIdx = idx;
        if (!savedSnapshot && typeof options.onStart === "function") {
          savedSnapshot = options.onStart();
        }
        if (typeof options.onIndex === "function") {
          options.onIndex({ label: labels[idx], income: incVal, expense: expVal, index: idx });
        }
        if (typeof triggerHaptic === "function") triggerHaptic("light");
      }
    };

    canvas.addEventListener("pointerdown", (e) => handleScrub(e.clientX), { passive: true });
    canvas.addEventListener(
      "pointermove",
      (e) => {
        if (e.buttons > 0 || activeIdx >= 0) handleScrub(e.clientX);
      },
      { passive: true },
    );
    canvas.addEventListener("pointerup", endScrub, { passive: true });
    canvas.addEventListener("pointercancel", endScrub, { passive: true });
    canvas.addEventListener("pointerleave", endScrub, { passive: true });
  }
  window.attachChartScrubber = attachChartScrubber;

  /* ----------------------------------------------------------------------
     4. WIZARD STEP 3 INLINE CALCULATOR & COLLAPSIBLE NUMPAD PILL
     ---------------------------------------------------------------------- */
  const wizCalcState = { acc: null, op: null, freshEntry: false };

  function applyWizCalc(a, op, b) {
    if (op === "+") return Math.round(a + b);
    if (op === "-") return Math.max(0, Math.round(a - b));
    if (op === "*") return Math.round(a * b);
    if (op === "/") return b > 0 ? Math.round(a / b) : a;
    return b;
  }

  function syncWizCalcHint() {
    const hint = document.getElementById("wizardCalcExprHint");
    if (!hint) return;
    if (wizCalcState.acc !== null && wizCalcState.op) {
      const opSym = { "+": "+", "-": "−", "*": "×", "/": "÷" }[wizCalcState.op] || wizCalcState.op;
      const leftTxt = typeof formatNumberOnly === "function" ? formatNumberOnly(wizCalcState.acc) : wizCalcState.acc;
      hint.textContent = `${leftTxt} ${opSym}`;
      hint.classList.add("visible");
    } else {
      hint.textContent = "";
      hint.classList.remove("visible");
    }
  }

  function setWizardNumpadCollapsed(collapsed) {
    const numpad = document.querySelector(".step3-numpad");
    const pill = document.getElementById("wizardStickyAmountPill");
    const span = document.querySelector("#toggleWizardNumpadBtn span");
    if (numpad) numpad.classList.toggle("collapsed", Boolean(collapsed));
    if (pill) pill.classList.toggle("is-collapsed-numpad", Boolean(collapsed));
    if (span) span.textContent = collapsed ? "Hiện phím" : "Thu gọn";
  }
  window.setWizardNumpadCollapsed = setWizardNumpadCollapsed;

  window.handleWizardCalcAction = (action) => {
    const cur = parseInt(typeof State !== "undefined" ? State.wizardAmountRaw : "0", 10) || 0;
    if (action === "done") {
      if (wizCalcState.acc !== null && wizCalcState.op && !wizCalcState.freshEntry) {
        const res = Math.min(99999999999, Math.max(0, applyWizCalc(wizCalcState.acc, wizCalcState.op, cur)));
        State.wizardAmountRaw = String(res);
      }
      wizCalcState.acc = null;
      wizCalcState.op = null;
      wizCalcState.freshEntry = false;
      syncWizCalcHint();
      if (typeof updateWizardAmountDisplay === "function") updateWizardAmountDisplay();
      setWizardNumpadCollapsed(true);
      if (typeof triggerHaptic === "function") triggerHaptic("selection");
      return;
    }

    if (action === "=") {
      if (wizCalcState.acc !== null && wizCalcState.op) {
        const res = Math.min(99999999999, Math.max(0, applyWizCalc(wizCalcState.acc, wizCalcState.op, cur)));
        State.wizardAmountRaw = String(res);
        wizCalcState.acc = null;
        wizCalcState.op = null;
        wizCalcState.freshEntry = false;
        syncWizCalcHint();
        if (typeof updateWizardAmountDisplay === "function") updateWizardAmountDisplay();
        if (typeof triggerHaptic === "function") triggerHaptic("medium");
      }
      return;
    }

    if (["+", "-", "*", "/"].includes(action)) {
      if (wizCalcState.acc !== null && wizCalcState.op && !wizCalcState.freshEntry) {
        wizCalcState.acc = Math.min(99999999999, Math.max(0, applyWizCalc(wizCalcState.acc, wizCalcState.op, cur)));
        State.wizardAmountRaw = String(wizCalcState.acc);
        if (typeof updateWizardAmountDisplay === "function") updateWizardAmountDisplay();
      } else {
        wizCalcState.acc = cur;
      }
      wizCalcState.op = action;
      wizCalcState.freshEntry = true;
      syncWizCalcHint();
      if (typeof triggerHaptic === "function") triggerHaptic("light");
    }
  };

  window.consumeWizardCalcDigit = (val) => {
    if (wizCalcState.freshEntry) {
      wizCalcState.freshEntry = false;
      State.wizardAmountRaw = val === "backspace" || val === "000" ? "0" : val;
      return true;
    }
    return false;
  };

  window.resetWizardCalculator = () => {
    wizCalcState.acc = null;
    wizCalcState.op = null;
    wizCalcState.freshEntry = false;
    syncWizCalcHint();
  };

  /* ----------------------------------------------------------------------
     5. SAVE FLIGHT ORB & BALANCE RIPPLE
     ---------------------------------------------------------------------- */
  function launchSaveFlightParticle(type = "expense", catObj = null) {
    if (prefersReduced || typeof document === "undefined" || typeof window === "undefined") return;
    const heroBalance = document.querySelector(".bento-balance-hero");
    const targetEl =
      document.getElementById("overviewBalance") ||
      document.getElementById("openAddTransactionBtn");
    const endRect = targetEl?.getBoundingClientRect?.() || {
      left: window.innerWidth * 0.5,
      top: 72,
      width: 40,
      height: 24,
    };

    const orb = document.createElement?.("div");
    if (!orb || !document.body?.appendChild) return;
    orb.className = `save-flight-orb ${type === "income" ? "income" : "expense"}`;
    const color = catObj?.color || (type === "income" ? "#10b981" : "#f43f5e");
    orb.style.setProperty("--orb-color", color);
    orb.innerHTML = `<span class="sfo-dot"></span>`;

    const startX = window.innerWidth * 0.5;
    const startY = window.innerHeight * 0.72;
    const endX = endRect.left + endRect.width * 0.45;
    const endY = endRect.top + endRect.height * 0.5;
    orb.style.left = `${startX}px`;
    orb.style.top = `${startY}px`;
    document.body.appendChild(orb);

    const pulseHero = () => {
      if (!heroBalance) return;
      heroBalance.classList.remove("is-balance-rippling");
      void heroBalance.offsetWidth;
      heroBalance.classList.add("is-balance-rippling");
      setTimeout(() => heroBalance.classList.remove("is-balance-rippling"), 720);
    };

    if (window.anime) {
      anime({
        targets: orb,
        left: [startX, (startX + endX) * 0.5 + 32, endX],
        top: [startY, Math.min(startY, endY) - 48, endY],
        scale: [0.6, 1.35, 0.35],
        opacity: [0.95, 1, 0],
        duration: 620,
        easing: "easeOutCubic",
        complete: () => {
          orb.remove();
          pulseHero();
        },
      });
    } else {
      setTimeout(() => {
        orb.remove();
        pulseHero();
      }, 400);
    }
  }
  window.launchSaveFlightParticle = launchSaveFlightParticle;

  /* ----------------------------------------------------------------------
     6. SPATIAL GYRO / POINTER DEPTH PARALLAX SETTINGS
     ---------------------------------------------------------------------- */
  let gyroBound = false;

  function applySpatialGyroUI() {
    const root = typeof document !== "undefined" ? document.documentElement : null;
    if (!root) return;
    let enabled = typeof State !== "undefined" ? State.settings?.spatial_gyro : undefined;
    if (enabled === undefined) {
      try {
        const stored = localStorage.getItem("finmaster_gyro");
        enabled = stored === null ? true : stored === "1";
      } catch {
        enabled = true;
      }
    }
    if (enabled && !prefersReduced) {
      root.setAttribute?.("data-gyro", "1");
    } else {
      root.removeAttribute?.("data-gyro");
      root.style?.setProperty?.("--gyro-x", "0px");
      root.style?.setProperty?.("--gyro-y", "0px");
    }
    const sw = document.getElementById("spatialGyroSwitch");
    if (sw) sw.checked = Boolean(enabled);
  }
  window.applySpatialGyroUI = applySpatialGyroUI;

  window.toggleSpatialGyroSetting = async (enabled) => {
    const val = Boolean(enabled);
    if (typeof State !== "undefined" && State.settings) State.settings.spatial_gyro = val;
    try { localStorage.setItem("finmaster_gyro", val ? "1" : "0"); } catch {}
    if (typeof DB !== "undefined" && DB.put) {
      await DB.put("settings", { key: "spatial_gyro", value: val });
    }
    applySpatialGyroUI();
    if (typeof showToast === "function") {
      showToast(val ? "✓ Đã bật chiều sâu nghiêng không gian 3D" : "Đã tắt hiệu ứng nghiêng không gian");
    }
  };

  function initSpatialGyroParallax() {
    applySpatialGyroUI();
    if (gyroBound || prefersReduced || typeof window === "undefined") return;
    gyroBound = true;

    let gyroRaf = 0;
    let targetX = 0;
    let targetY = 0;
    let lastX = NaN;
    let lastY = NaN;

    const flushDepth = () => {
      gyroRaf = 0;
      if (document.hidden || document.body?.classList?.contains("fm-idle-freeze")) return;
      if (document.documentElement?.getAttribute?.("data-gyro") !== "1") return;
      if (Math.abs(targetX - lastX) < 0.14 && Math.abs(targetY - lastY) < 0.14) return;
      lastX = targetX;
      lastY = targetY;
      document.documentElement.style?.setProperty?.("--gyro-x", `${targetX.toFixed(2)}px`);
      document.documentElement.style?.setProperty?.("--gyro-y", `${targetY.toFixed(2)}px`);
    };

    const setDepth = (dx, dy) => {
      if (document.hidden || document.body?.classList?.contains("fm-idle-freeze")) return;
      if (document.documentElement?.getAttribute?.("data-gyro") !== "1") return;
      targetX = Math.max(-4, Math.min(4, dx));
      targetY = Math.max(-4, Math.min(4, dy));
      if (!gyroRaf) gyroRaf = requestAnimationFrame(flushDepth);
    };

    window.addEventListener(
      "deviceorientation",
      (e) => {
        if (typeof e.gamma === "number" && typeof e.beta === "number") {
          setDepth((e.gamma / 45) * 3.5, ((e.beta - 35) / 45) * 3.5);
        }
      },
      { passive: true },
    );

    document.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return;
        const w = window.innerWidth || 400;
        const h = window.innerHeight || 800;
        const nx = (e.clientX / w - 0.5) * 2;
        const ny = (e.clientY / h - 0.5) * 2;
        setDepth(nx * 2.8, ny * 2.2);
      },
      { passive: true },
    );
  }

  function initExperienceV53() {
    applyOverviewBentoOrder();
    if (typeof applyOverviewBlockSizes === "function") applyOverviewBlockSizes();
    if (typeof initOverviewLongPressCustomizer === "function") initOverviewLongPressCustomizer();
    initSpatialGyroParallax();
    updateHeaderDynamicPill();
  }
  window.initExperienceV53 = initExperienceV53;
})();
