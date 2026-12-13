/**
 * FinMaster Pro — iOS 26 Liquid Glass Floating Navigation Bar
 */
(function () {
  "use strict";

  function safeHaptic(type) {
    if (window.FinMasterMotion && typeof window.FinMasterMotion._safeHaptic === "function") {
      window.FinMasterMotion._safeHaptic(type);
    } else if (typeof window.triggerHaptic === "function") {
      try {
        window.triggerHaptic(type);
      } catch (_) {}
    }
  }

  /**
   * iOS 26 Liquid Glass Navigation Pill Controller (spring glide + interactive drag scrub).
   */
  let liquidNavBound = false;
  let _refractTimer = null;

  function triggerNavRefractWindow(ms = 850) {
    if (typeof document === "undefined" || !document.body) return;
    if (!isLiquidGlassUi() || document.hidden) return;
    document.body.classList.add("fm-nav-refract-active");
    clearTimeout(_refractTimer);
    if (ms > 0) {
      _refractTimer = setTimeout(() => {
        document.body?.classList?.remove("fm-nav-refract-active");
      }, ms);
    }
  }
  function getNavTabs() {
    const grid = document.getElementById("bottomNavItemsGrid");
    return grid ? Array.from(grid.querySelectorAll(".nav-item")) : [];
  }

  function isLiquidGlassUi() {
    return document.documentElement.getAttribute("data-ui-style") === "liquid-glass";
  }

  function syncLiquidNavPill(instant = false) {
    const bar = document.getElementById("appBottomNavBar");
    const pill = document.getElementById("navLiquidGlassPill");
    const grid = document.getElementById("bottomNavItemsGrid");
    if (!bar || !pill || !grid) return;

    if (!isLiquidGlassUi()) {
      pill.style.opacity = "0";
      return;
    }

    const activeTab = grid.querySelector(".nav-item.active") || grid.querySelector(".nav-item");
    if (!activeTab || activeTab.offsetWidth === 0) {
      pill.style.opacity = "0";
      return;
    }

    const gridLeft = grid.offsetLeft || 0;
    const gridW = grid.offsetWidth || bar.offsetWidth || 340;
    const rawW = activeTab.offsetWidth;
    const pillW = Math.max(50, Math.min(86, rawW - 2));
    const tabCenter = gridLeft + activeTab.offsetLeft + rawW / 2;
    const minX = gridLeft + 4;
    const maxX = Math.max(minX, gridLeft + gridW - pillW - 4);
    const clampedX = Math.max(minX, Math.min(maxX, tabCenter - pillW / 2));

    if (instant) {
      const prev = pill.style.transition;
      pill.style.transition = "none";
      pill.style.opacity = "1";
      pill.style.width = `${pillW}px`;
      pill.style.transform = `translate3d(${clampedX}px, -50%, 0)`;
      void pill.offsetWidth;
      pill.style.transition = prev;
    } else {
      pill.style.opacity = "1";
      pill.style.width = `${pillW}px`;
      pill.style.transform = `translate3d(${clampedX}px, -50%, 0) scaleX(1.06) scaleY(0.95)`;
      triggerNavRefractWindow(850);
      requestAnimationFrame(() => {
        setTimeout(() => {
          if (!pill.classList.contains("is-dragging")) {
            pill.style.transform = `translate3d(${clampedX}px, -50%, 0) scale(1)`;
          }
        }, 120);
      });
    }
  }

  function initLiquidGlassNav() {
    const bar = document.getElementById("appBottomNavBar");
    const pill = document.getElementById("navLiquidGlassPill");
    const grid = document.getElementById("bottomNavItemsGrid");
    if (!bar || !pill || !grid) return;

    syncLiquidNavPill(true);
    if (liquidNavBound) return;
    liquidNavBound = true;

    window.addEventListener("resize", () => requestAnimationFrame(() => syncLiquidNavPill(true)), {
      passive: true,
    });

    let startX = 0;
    let isPointerDown = false;
    let isDragging = false;
    let hoveredTab = null;

    const getBarX = (clientX) => {
      const rect = bar.getBoundingClientRect();
      return clientX - rect.left;
    };

    const findNearestTab = (barX) => {
      const tabs = getNavTabs();
      let best = null;
      let bestDist = Infinity;
      tabs.forEach((tab) => {
        const cx = grid.offsetLeft + tab.offsetLeft + tab.offsetWidth / 2;
        const d = Math.abs(barX - cx);
        if (d < bestDist) {
          bestDist = d;
          best = tab;
        }
      });
      return best;
    };

    const clearHoverPreview = () => {
      getNavTabs().forEach((t) => t.classList.remove("glass-hovered"));
    };

    grid.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button && e.button !== 0) return;
        if (!isLiquidGlassUi()) return;
        const tab = e.target.closest(".nav-item");
        if (!tab) return;
        startX = e.clientX;
        isPointerDown = true;
        isDragging = false;
        hoveredTab = tab;
      },
      { passive: true }
    );

    window.addEventListener(
      "pointermove",
      (e) => {
        if (!isPointerDown || !isLiquidGlassUi()) return;
        const dx = e.clientX - startX;
        if (!isDragging && Math.abs(dx) > 7) {
          isDragging = true;
          pill.classList.add("is-dragging");
          triggerNavRefractWindow(0);
        }
        if (!isDragging) return;
        triggerNavRefractWindow(900);

        const barRect = bar.getBoundingClientRect();
        const barX = e.clientX - barRect.left;
        const gridLeft = grid.offsetLeft || 0;
        const gridW = grid.offsetWidth || barRect.width;
        const pillW = pill.offsetWidth || 64;
        const minX = gridLeft + 4;
        const maxX = Math.max(minX, gridLeft + gridW - pillW - 4);
        const x = Math.max(minX, Math.min(maxX, barX - pillW / 2));
        pill.style.opacity = "1";
        pill.style.transform = `translate3d(${x}px, -50%, 0) scaleX(1.14) scaleY(0.92)`;

        const near = findNearestTab(getBarX(e.clientX));
        if (near && near !== hoveredTab) {
          hoveredTab = near;
          clearHoverPreview();
          near.classList.add("glass-hovered");
          safeHaptic("light");
        }
      },
      { passive: true }
    );

    const endDrag = () => {
      if (!isPointerDown) return;
      isPointerDown = false;
      clearHoverPreview();

      if (isDragging) {
        isDragging = false;
        pill.classList.remove("is-dragging");
        if (hoveredTab) {
          if (typeof hoveredTab.click === "function") {
            hoveredTab.click();
          } else if (hoveredTab.dataset.tab && typeof window.switchActiveScreen === "function") {
            window.switchActiveScreen(hoveredTab.dataset.tab);
          }
        }
        syncLiquidNavPill(false);
      }
      hoveredTab = null;
    };

    window.addEventListener("pointerup", endDrag, { passive: true });
    window.addEventListener("pointercancel", endDrag, { passive: true });
  }


  window.FinMasterMotion = window.FinMasterMotion || {};
  window.FinMasterMotion.syncLiquidNavPill = syncLiquidNavPill;
  window.FinMasterMotion.initLiquidGlassNav = initLiquidGlassNav;
  window.FinMasterMotion.triggerNavRefractWindow = triggerNavRefractWindow;

  if (document.getElementById("appBottomNavBar")) {
    initLiquidGlassNav();
  }
})();
