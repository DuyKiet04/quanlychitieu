/* ==========================================================================
   FINMASTER V52 VISUAL CRAFT, GPU PHYSICS & ADAPTIVE MOOD ENGINE
   - 3D Holographic Wallet Foil & Pointer Tilt
   - Scroll-Driven Wave Morph Parallax
   - Health Gauge Breathing Halo & Progress Liquid Shimmer
   - Tactile Squishy Press + Active Border Chase
   - Circadian Ambient Mood + Midnight OLED Dark Mode
   ========================================================================== */
(function () {
  "use strict";

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----------------------------------------------------------------------
     1. 3D WALLET HOLOGRAPHIC FOIL & POINTER TILT (#walletsStackedDeck & cards)
     ---------------------------------------------------------------------- */
  let walletHoloBound = false;
  function initWalletHoloFoil() {
    if (walletHoloBound || prefersReduced || typeof document === "undefined") return;
    walletHoloBound = true;

    const resetCard = (el) => {
      if (!el) return;
      el.classList.remove("is-tilting");
      el.style.setProperty("--holo-x", "50%");
      el.style.setProperty("--holo-y", "50%");
      el.style.setProperty("--tilt-rx", "0deg");
      el.style.setProperty("--tilt-ry", "0deg");
    };

    let holoRaf = 0;
    let pendingHolos = null;
    const handleMove = (e) => {
      if (document.hidden) return;
      const card = e.target?.closest?.(".wallet-card-item, .wallet-hero-card");
      if (!card) return;
      const cx = e.touches?.[0]?.clientX ?? e.clientX;
      const cy = e.touches?.[0]?.clientY ?? e.clientY;
      if (typeof cx !== "number" || typeof cy !== "number") return;
      pendingHolos = { card, cx, cy };
      if (holoRaf) return;
      holoRaf = requestAnimationFrame(() => {
        holoRaf = 0;
        const job = pendingHolos;
        pendingHolos = null;
        if (!job || !job.card?.isConnected) return;
        const rect = job.card.getBoundingClientRect?.();
        if (!rect || rect.width < 10 || rect.height < 10) return;
        const px = Math.max(0, Math.min(1, (job.cx - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (job.cy - rect.top) / rect.height));
        const rx = ((0.5 - py) * 5.2).toFixed(2);
        const ry = ((px - 0.5) * 6.4).toFixed(2);
        job.card.classList.add("is-tilting");
        job.card.style.setProperty("--holo-x", `${Math.round(px * 100)}%`);
        job.card.style.setProperty("--holo-y", `${Math.round(py * 100)}%`);
        job.card.style.setProperty("--tilt-rx", `${rx}deg`);
        job.card.style.setProperty("--tilt-ry", `${ry}deg`);
      });
    };

    document.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener(
      "pointerup",
      (e) => resetCard(e.target?.closest?.(".wallet-card-item, .wallet-hero-card")),
      { passive: true },
    );
    document.addEventListener(
      "pointercancel",
      (e) => resetCard(e.target?.closest?.(".wallet-card-item, .wallet-hero-card")),
      { passive: true },
    );
  }

  /* ----------------------------------------------------------------------
     2. SCROLL-DRIVEN WAVE HEADER PARALLAX & MORPH
     ---------------------------------------------------------------------- */
  function syncWaveHeaderParallax(scrollTop = 0) {
    const wave = document.getElementById("appWaveHeader");
    if (!wave) return;
    const y = Math.max(0, Math.min(180, Number(scrollTop) || 0));
    const progress = Math.min(1, y / 130);
    wave.style?.setProperty?.("--wave-scroll-y", `${Math.round(y * 0.55)}px`);
    wave.style?.setProperty?.("--wave-scroll-x", `${Math.round(progress * 26)}px`);
    wave.style?.setProperty?.("--wave-scroll-opacity", (1 - progress * 0.42).toFixed(3));
  }
  window.syncWaveHeaderParallax = syncWaveHeaderParallax;

  /* ----------------------------------------------------------------------
     3. TACTILE BORDER CHASE ON NUMPAD, CHIPS & NAV ITEMS
     ---------------------------------------------------------------------- */
  let tactileBound = false;
  function initTactileBorderChase() {
    if (tactileBound || prefersReduced || typeof document === "undefined") return;
    tactileBound = true;
    const selector = [
      ".step3-numpad-btn",
      ".wizard-quick-chip",
      ".quick-preset-chip",
      ".quick-note-chip",
      ".tx-quick-chip",
      ".map-chip-btn",
      ".nav-item",
    ].join(", ");

    document.addEventListener(
      "pointerdown",
      (e) => {
        const target = e.target?.closest?.(selector);
        if (!target) return;
        target.classList.remove("is-tactile-lit");
        void target.offsetWidth;
        target.classList.add("is-tactile-lit");
        clearTimeout(target._tactileTimer);
        target._tactileTimer = setTimeout(() => {
          target.classList.remove("is-tactile-lit");
        }, 360);
      },
      { passive: true },
    );
  }

  /* ----------------------------------------------------------------------
     4. CIRCADIAN ADAPTIVE MOOD & MIDNIGHT OLED THEME CONTROLLER
     ---------------------------------------------------------------------- */
  function getCircadianPhase(hour = new Date().getHours()) {
    if (hour >= 5 && hour < 11) return "morning";
    if (hour >= 11 && hour < 17) return "day";
    if (hour >= 17 && hour < 21) return "evening";
    return "night";
  }
  window.getCircadianPhase = getCircadianPhase;

  function applyCircadianAndOledUI() {
    const root = document.documentElement;
    if (!root) return;
    const settings = (typeof State !== "undefined" && State?.settings) || {};

    let isCircadian = settings.circadian_theme;
    if (isCircadian === undefined) {
      try { isCircadian = localStorage.getItem("finmaster_circadian") === "1"; } catch {}
    }
    let isOled = settings.oled_midnight;
    if (isOled === undefined) {
      try { isOled = localStorage.getItem("finmaster_oled") === "1"; } catch {}
    }

    if (isCircadian) {
      const phase = getCircadianPhase();
      root.setAttribute("data-circadian", phase);
      const shouldNightDark = phase === "night";
      if (shouldNightDark && root.getAttribute("data-theme") !== "dark") {
        root.setAttribute("data-theme", "dark");
        const dSw = document.getElementById("darkModeSwitch");
        if (dSw) dSw.checked = true;
      }
    } else {
      root.removeAttribute?.("data-circadian");
    }

    if (isOled) root.setAttribute?.("data-oled", "1");
    else root.removeAttribute?.("data-oled");

    const circSw = document.getElementById("circadianThemeSwitch");
    if (circSw) circSw.checked = Boolean(isCircadian);
    const oledSw = document.getElementById("oledMidnightSwitch");
    if (oledSw) oledSw.checked = Boolean(isOled);
  }
  window.applyCircadianAndOledUI = applyCircadianAndOledUI;

  window.toggleCircadianThemeSetting = async (enabled) => {
    const val = Boolean(enabled);
    if (typeof State !== "undefined" && State.settings) State.settings.circadian_theme = val;
    try { localStorage.setItem("finmaster_circadian", val ? "1" : "0"); } catch {}
    if (typeof DB !== "undefined" && DB.put) {
      await DB.put("settings", { key: "circadian_theme", value: val });
    }
    applyCircadianAndOledUI();
    if (typeof showToast === "function") {
      showToast(val ? "✓ Đã bật thích ứng màu sắc theo thời điểm trong ngày!" : "Đã tắt thích ứng giờ trong ngày");
    }
  };

  window.toggleOledMidnightSetting = async (enabled) => {
    const val = Boolean(enabled);
    if (typeof State !== "undefined" && State.settings) State.settings.oled_midnight = val;
    try { localStorage.setItem("finmaster_oled", val ? "1" : "0"); } catch {}
    if (typeof DB !== "undefined" && DB.put) {
      await DB.put("settings", { key: "oled_midnight", value: val });
    }
    if (val && document.documentElement.getAttribute("data-theme") !== "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      if (typeof State !== "undefined" && State.settings) State.settings.dark_mode = true;
      try { localStorage.setItem("finmaster_dark_mode", "1"); } catch {}
      const dSw = document.getElementById("darkModeSwitch");
      if (dSw) dSw.checked = true;
    }
    applyCircadianAndOledUI();
    if (typeof showToast === "function") {
      showToast(val ? "✓ Đã bật chế độ Đen sâu OLED (#000)" : "Đã chuyển về Dark Mode tiêu chuẩn");
    }
  };

  /* ----------------------------------------------------------------------
     5. ADAPTIVE GPU IDLE POWER SAVER (0 FPS Freeze After Inactivity / Tab Hide)
     ---------------------------------------------------------------------- */
  let idleSaverBound = false;
  let idleFreezeTimer = null;
  let lastActivityAt = 0;
  let idleFreezeDelayMs = 12000;

  function canEnterIdleFreeze() {
    if (typeof document === "undefined" || !document.body) return false;
    if (document.hidden) return true;
    const busyEl = document.querySelector(".screen-view.ios-edit-mode, .is-dragging, .ios-floating-drag-clone");
    if (
      busyEl &&
      (busyEl.classList?.contains("ios-edit-mode") ||
        busyEl.classList?.contains("is-dragging") ||
        busyEl.classList?.contains("ios-floating-drag-clone"))
    ) {
      return false;
    }
    return true;
  }

  function enterIdleFreeze() {
    clearTimeout(idleFreezeTimer);
    if (typeof document === "undefined" || !document.body) return;
    if (!canEnterIdleFreeze()) {
      idleFreezeTimer = setTimeout(enterIdleFreeze, idleFreezeDelayMs);
      return;
    }
    document.body.classList.add("fm-idle-freeze");
    document.body.classList.remove("fm-nav-refract-active");
  }

  function markUserActivity(opts = {}) {
    if (typeof document === "undefined" || !document.body) return;
    const now = Date.now();
    const isFrozen = document.body.classList.contains("fm-idle-freeze");
    if (!opts.force && !isFrozen && now - lastActivityAt < 450) {
      return;
    }
    lastActivityAt = now;
    if (isFrozen) {
      document.body.classList.remove("fm-idle-freeze");
    }
    if (!document.hidden) {
      document.body.classList.remove("fm-tab-hidden");
    }
    clearTimeout(idleFreezeTimer);
    idleFreezeTimer = setTimeout(enterIdleFreeze, idleFreezeDelayMs);
  }

  function syncTabVisibilityFreeze() {
    if (typeof document === "undefined" || !document.body) return;
    if (document.hidden) {
      clearTimeout(idleFreezeTimer);
      document.body.classList.add("fm-tab-hidden", "fm-idle-freeze");
      document.body.classList.remove("fm-nav-refract-active");
    } else {
      document.body.classList.remove("fm-tab-hidden");
      markUserActivity({ force: true });
    }
  }

  function initAdaptiveIdlePowerSaver() {
    if (typeof document === "undefined") return;
    markUserActivity({ force: true });
    if (idleSaverBound) return;
    idleSaverBound = true;

    const wake = () => markUserActivity();
    const opts = { passive: true, capture: true };
    ["pointerdown", "touchstart", "keydown", "wheel"].forEach((ev) => {
      window.addEventListener(ev, wake, opts);
    });
    window.addEventListener("scroll", wake, opts);
    document.addEventListener("visibilitychange", syncTabVisibilityFreeze);
    window.addEventListener("pageshow", () => markUserActivity({ force: true }));
    window.addEventListener("pagehide", enterIdleFreeze);
  }

  window.FinMasterMotion = window.FinMasterMotion || {};
  window.FinMasterMotion.markUserActivity = markUserActivity;
  window.FinMasterMotion.enterIdleFreeze = enterIdleFreeze;
  window.FinMasterMotion.setIdleFreezeDelay = (ms) => {
    const n = Number(ms);
    if (Number.isFinite(n) && n >= 3000 && n <= 60000) {
      idleFreezeDelayMs = n;
      if (typeof document !== "undefined" && document.body && !document.hidden) {
        markUserActivity({ force: true });
      }
    }
  };
  window.FinMasterMotion.getIdlePowerState = () => ({
    frozen: Boolean(typeof document !== "undefined" && document.body?.classList?.contains("fm-idle-freeze")),
    tabHidden: Boolean(typeof document !== "undefined" && document.body?.classList?.contains("fm-tab-hidden")),
    delayMs: idleFreezeDelayMs,
  });

  function initVisualEffectsV52() {
    initWalletHoloFoil();
    initTactileBorderChase();
    applyCircadianAndOledUI();
    initAdaptiveIdlePowerSaver();
  }
  window.initVisualEffectsV52 = initVisualEffectsV52;
})();
