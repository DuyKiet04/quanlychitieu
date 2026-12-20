/**
 * FinMaster Pro — Motion & Physics Engine (v26)
 * Facebook/iOS-grade spring bottom sheets, underlying sheet depth-push,
 * pull-to-refresh, sliding tab gliders, tap ripples, reaction bursts & edge swipe back.
 */
(function () {
  "use strict";

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const attachedOverlays = new WeakSet();
  const observedModalOverlays = new WeakSet();
  const gliderContainers = new WeakSet();
  let backdropClicksBound = false;
  let gliderResizeBound = false;
  let tapRipplesBound = false;
  let ptrBound = false;
  let edgeSwipeBound = false;

  function safeHaptic(type) {
    if (typeof window.triggerHaptic === "function") {
      try {
        window.triggerHaptic(type);
      } catch (_) {}
    }
  }

  /**
   * Sync underlying .main-body-sheet depth scale when any bottom-sheet modal is active.
   */
  function syncSheetDepth() {
    const activeSheets = document.querySelectorAll(
      ".modal-overlay.active .bottom-sheet, .modal-overlay.active .modal-box"
    );
    if (activeSheets.length > 0 && !document.body.classList.contains("is-map-screen")) {
      document.body.classList.add("sheet-depth-active");
    } else {
      document.body.classList.remove("sheet-depth-active");
    }
  }

  function resolveOverlay(modalOrId) {
    if (!modalOrId) return null;
    return typeof modalOrId === "string"
      ? document.getElementById(modalOrId)
      : modalOrId;
  }

  /**
   * Dismiss modal overlay with velocity-aware spring physics.
   */
  function resetBackgroundDepthInline() {
    const bgSheet = document.querySelector(".main-scroll-view");
    if (bgSheet) {
      bgSheet.style.transition = "";
      bgSheet.style.transform = "";
      bgSheet.style.borderRadius = "";
      bgSheet.style.filter = "";
    }
  }

  function dismissModalWithPhysics(overlay, sheetEl, velocity = 0) {
    const targetOverlay = resolveOverlay(overlay);
    if (!targetOverlay) return;

    const sheet =
      sheetEl ||
      targetOverlay.querySelector(".bottom-sheet, .modal-box, .spotlight-sheet");

    if (!sheet) {
      targetOverlay.classList.remove("active");
      resetBackgroundDepthInline();
      syncSheetDepth();
      return;
    }

    const isBottomSheet = sheet.classList.contains("bottom-sheet");
    const duration = Math.max(
      170,
      Math.min(310, 270 - Math.abs(velocity) * 70)
    );

    targetOverlay.style.transition = `opacity ${duration}ms cubic-bezier(0.32, 0.72, 0, 1)`;
    targetOverlay.style.opacity = "0";
    resetBackgroundDepthInline();

    if (isBottomSheet) {
      sheet.style.transition = `transform ${duration}ms cubic-bezier(0.32, 0.72, 0, 1)`;
      sheet.style.transform = "translate3d(0, 100%, 0)";
    } else {
      sheet.style.transition = `transform ${duration}ms cubic-bezier(0.32, 0.72, 0, 1), opacity ${duration}ms ease`;
      sheet.style.transform = "scale(0.92) translateY(10px)";
      sheet.style.opacity = "0";
    }

    setTimeout(() => {
      targetOverlay.classList.remove("active");
      targetOverlay.style.transition = "";
      targetOverlay.style.opacity = "";
      sheet.style.transition = "";
      sheet.style.transform = "";
      sheet.style.height = "";
      sheet.style.removeProperty("max-height");
      delete sheet.dataset.sheetDetent;
      sheet.style.opacity = "";
      syncSheetDepth();
    }, Math.round(duration * 0.92));
  }

  function snapBackModal(overlay, sheetEl, targetDetent = null) {
    const targetOverlay = resolveOverlay(overlay);
    if (!targetOverlay) return;
    const sheet =
      sheetEl ||
      targetOverlay.querySelector(".bottom-sheet, .modal-box, .spotlight-sheet");

    targetOverlay.style.transition = "opacity 200ms ease";
    targetOverlay.style.opacity = "";
    resetBackgroundDepthInline();

    if (sheet) {
      sheet.classList.add("snapping-back");
      sheet.style.transition =
        "transform 340ms cubic-bezier(0.22, 1.25, 0.36, 1), height 340ms cubic-bezier(0.22, 1.25, 0.36, 1), opacity 200ms ease";
      sheet.style.transform = "";
      sheet.style.opacity = "";
      if (targetDetent) {
        applySheetDetentHeight(sheet, targetDetent);
      }
      setTimeout(() => {
        sheet.classList.remove("snapping-back");
        sheet.style.transition = "";
        targetOverlay.style.transition = "";
      }, 360);
    }
  }

  function getSheetDetentMetrics(sheet) {
    const vh = Math.max(480, window.innerHeight || 720);
    const fullH = Math.round(vh * 0.92);
    let midH = Math.round(vh * 0.58);
    if (sheet) {
      const hdr = sheet.querySelector(".sheet-header")?.offsetHeight || 52;
      const body =
        sheet.querySelector(".wizard-step-view.active .wizard-form-scroll") ||
        sheet.querySelector(".sheet-body");
      const footer = sheet.querySelector(".wizard-step-view.active .wizard-sticky-footer, .sheet-sticky-footer");
      const bodyScrollH = body ? body.scrollHeight : 0;
      const footerH = footer ? footer.offsetHeight : 0;
      const measured = bodyScrollH > 0 ? hdr + bodyScrollH + footerH + 28 : 0;
      if (measured > 140) {
        midH = Math.min(Math.round(vh * 0.76), Math.max(Math.round(vh * 0.36), measured));
      }
    }
    const curH = sheet ? sheet.getBoundingClientRect().height || midH : midH;
    return { vh, midH, fullH, curH };
  }

  function applySheetDetentHeight(sheet, detent) {
    if (!sheet) return;
    const { midH, fullH } = getSheetDetentMetrics(sheet);
    sheet.style.setProperty("max-height", "94dvh", "important");
    if (detent === "full") {
      sheet.dataset.sheetDetent = "full";
      sheet.style.height = `${fullH}px`;
    } else if (detent === "mid") {
      sheet.dataset.sheetDetent = "mid";
      sheet.style.height = `${midH}px`;
    } else {
      delete sheet.dataset.sheetDetent;
      sheet.style.height = "";
    }
  }

  window.openModalSmooth = function (modalOrId) {
    const el = resolveOverlay(modalOrId);
    if (!el) return;
    if (
      typeof document !== "undefined" &&
      document.body &&
      typeof el.closest === "function" &&
      el.closest(".main-scroll-view, .app-viewport") &&
      el.parentElement !== document.body
    ) {
      document.body.appendChild(el);
    }
    const sheet = el.querySelector(".bottom-sheet, .modal-box, .spotlight-sheet");
    if (sheet) {
      sheet.style.transition = "";
      sheet.style.transform = "";
      sheet.style.opacity = "";
      if (sheet.classList.contains("bottom-sheet")) {
        applySheetDetentHeight(sheet, "mid");
      }
    }
    el.style.transition = "";
    el.style.opacity = "";
    attachModalDrag(el);
    if (sheet) void sheet.offsetWidth;
    el.classList.add("active");
    syncSheetDepth();
    if (typeof window.refreshIcons === "function") {
      window.refreshIcons(el);
    }
    safeHaptic("light");
  };

  window.closeModalSmooth = function (modalOrId) {
    const el = resolveOverlay(modalOrId);
    if (!el) return;
    dismissModalWithPhysics(el);
  };

  window.shakeFormInput = function (inputEl, errorMsg) {
    const el =
      typeof inputEl === "string" ? document.getElementById(inputEl) : inputEl;
    if (!el) return;

    el.classList.remove("is-invalid");
    void el.offsetWidth;
    el.classList.add("is-invalid");

    if (errorMsg && typeof window.showToast === "function") {
      window.showToast(errorMsg, true);
    }
    safeHaptic("error");

    const clearHandler = () => {
      el.classList.remove("is-invalid");
      el.removeEventListener("input", clearHandler);
      el.removeEventListener("change", clearHandler);
    };
    el.addEventListener("input", clearHandler, { once: true });
    el.addEventListener("change", clearHandler, { once: true });
    setTimeout(() => el.classList.remove("is-invalid"), 2500);
  };

  /**
   * Reusable Facebook/Google-Maps Multi-Detent Manual Sheet Controller
   * Supports 2 or 3 hand-draggable stops: peek <-> mid <-> full (+ optional dismiss)
   * Works seamlessly with BOTH mouse drag and touch drag.
   */
  function createDetentSheetController(sheet, opts = {}) {
    if (!sheet || sheet._detentCtrlAttached) return null;
    sheet._detentCtrlAttached = true;

    const getStops = () => {
      const { vh, midH, fullH } = getSheetDetentMetrics(sheet);
      if (typeof opts.getStops === "function") return opts.getStops(vh);
      return {
        peek: opts.supportsPeek ? Math.round(vh * 0.21) : 0,
        mid: midH,
        full: fullH,
      };
    };

    const getCurrentDetent = () => sheet.dataset.sheetDetent || (opts.supportsPeek ? "peek" : "mid");

    const snapTo = (detent) => {
      const stops = getStops();
      const targetH = stops[detent] || stops.mid;
      sheet.classList.remove("is-dragging");
      sheet.classList.add("snapping-back");
      sheet.dataset.sheetDetent = detent;
      sheet.style.setProperty("max-height", "95dvh", "important");
      sheet.style.transition =
        "transform 340ms cubic-bezier(0.22, 1.24, 0.36, 1), height 340ms cubic-bezier(0.22, 1.24, 0.36, 1)";
      sheet.style.height = `${targetH}px`;
      sheet.style.transform = "translate3d(0, 0, 0)";
      if (typeof opts.onHeightChange === "function") opts.onHeightChange(targetH, stops, false);
      if (typeof opts.onDetentChange === "function") opts.onDetentChange(detent, targetH);
      setTimeout(() => {
        sheet.classList.remove("snapping-back");
        sheet.style.transition = "";
      }, 360);
    };
    sheet._snapToDetent = snapTo;

    let dragging = false;
    let decided = false;
    let mode = null; // "height" | "dismiss"
    let startY = 0;
    let currentY = 0;
    let startH = 0;
    let lastY = 0;
    let lastTime = 0;
    let velocityY = 0;
    let moved = false;

    const getY = (e) => (e.touches && e.touches.length ? e.touches[0].clientY : e.clientY);

    const startDrag = (e, isMouse) => {
      if (isMouse && e.button !== 0) return;
      if (e.target.closest("[data-no-sheet-drag], .gmap-quick-strip, .map-tx-carousel, .swipe-container, .dual-swipe-container")) return;
      if (e.target.closest("button, a, input, select, textarea, label")) {
        if (!e.target.closest(".sheet-handle-bar, .sheet-drag-zone")) return;
      }

      const inGrip = Boolean(
        e.target.closest(".sheet-handle-bar, .sheet-header, .sheet-drag-zone, .map-card-handle")
      );
      const bodyEl = opts.bodySelector ? sheet.querySelector(opts.bodySelector) : sheet.querySelector(".sheet-body");
      const atTop = !bodyEl || bodyEl.scrollTop <= 2;

      if (!inGrip && (!bodyEl || !atTop)) {
        if (isMouse || getCurrentDetent() === "full") return;
      }

      startY = getY(e);
      currentY = startY;
      lastY = startY;
      lastTime = Date.now();
      velocityY = 0;
      startH = sheet.getBoundingClientRect().height || getStops().mid;
      dragging = true;
      decided = inGrip;
      mode = inGrip ? "height" : null;
      moved = false;

      if (isMouse && inGrip) {
        e.preventDefault();
      }
    };

    const moveDrag = (e) => {
      if (!dragging) return;
      const y = getY(e);
      const dy = y - startY;
      if (Math.abs(dy) > 4) moved = true;

      const now = Date.now();
      const dt = now - lastTime;
      if (dt > 8) {
        velocityY = (y - lastY) / dt;
        lastY = y;
        lastTime = now;
      }

      const stops = getStops();
      const detent = getCurrentDetent();
      const bodyEl =
        (opts.bodySelector ? sheet.querySelector(opts.bodySelector) : null) ||
        sheet.querySelector(".wizard-step-view.active .wizard-form-scroll") ||
        sheet.querySelector(".sheet-body");
      const atTop = !bodyEl || bodyEl.scrollTop <= 2;

      if (!decided) {
        if (Math.abs(dy) < 6) return;
        // Dragging UP when not full -> grow sheet height; else let inner body scroll
        if (dy < 0 && detent !== "full" && startH < stops.full - 12) {
          decided = true;
          mode = "height";
        } else if (dy > 0 && atTop) {
          decided = true;
          mode = startH > stops.mid + 24 || opts.supportsPeek ? "height" : "dismiss";
        } else {
          dragging = false;
          return;
        }
      }

      currentY = y;
      if (e.cancelable) e.preventDefault();

      sheet.classList.add("is-dragging");
      sheet.style.transition = "none";
      if (opts.overlay) opts.overlay.style.transition = "none";

      const proposedH = startH - dy;
      const minHeightStop = opts.supportsPeek ? stops.peek : stops.mid;

      if (mode === "dismiss" || (!opts.supportsPeek && proposedH < minHeightStop)) {
        // Below base mid stop -> dismiss translation with live background depth release
        const translateDown = Math.max(0, opts.supportsPeek ? 0 : (startH < minHeightStop ? dy : minHeightStop - proposedH));
        if (opts.allowDismiss !== false) {
          sheet.style.height = `${Math.max(startH, minHeightStop)}px`;
          const damped = translateDown > 220 ? 220 + (translateDown - 220) * 0.45 : translateDown;
          sheet.style.transform = `translate3d(0, ${damped}px, 0)`;
          if (opts.overlay) {
            const ratio = Math.min(1, damped / 360);
            opts.overlay.style.opacity = String(Math.max(0.22, 1 - ratio * 0.68));
            const bgSheet = document.querySelector(".main-scroll-view");
            if (bgSheet && !document.body.classList.contains("is-map-screen")) {
              bgSheet.style.transition = "none";
              bgSheet.style.transform = `scale(${(0.968 + 0.032 * ratio).toFixed(4)})`;
              bgSheet.style.borderRadius = `${(24 * (1 - ratio)).toFixed(1)}px`;
              bgSheet.style.filter = `brightness(${(0.92 + 0.08 * ratio).toFixed(3)})`;
            }
          }
        }
      } else {
        // Resizing between peek/mid <-> full
        sheet.style.transform = "translate3d(0, 0, 0)";
        sheet.style.setProperty("max-height", "95dvh", "important");
        const maxCeiling = stops.full;
        let finalH = proposedH;
        if (finalH > maxCeiling) finalH = maxCeiling + (finalH - maxCeiling) * 0.22;
        if (finalH < minHeightStop) finalH = minHeightStop - (minHeightStop - finalH) * 0.25;
        sheet.style.height = `${Math.round(finalH)}px`;
        if (typeof opts.onHeightChange === "function") opts.onHeightChange(finalH, stops, true);
      }
    };

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      sheet.classList.remove("is-dragging");
      if (!decided) return;
      decided = false;

      const stops = getStops();
      const minStop = opts.supportsPeek ? stops.peek : stops.mid;
      const dy = currentY - startY;
      const elapsed = Math.max(16, Date.now() - lastTime);
      const v = Math.abs(velocityY) > 0.05 ? velocityY : dy / elapsed;
      const finalH = startH - dy;
      const currentTranslateMatch = sheet.style.transform.match(/translate3d\([^,]+,\s*([0-9.-]+)px/);
      const currentTranslateY = currentTranslateMatch ? parseFloat(currentTranslateMatch[1]) : 0;

      // 1. Dismiss check when overlay modal dragged downward past mid
      if (opts.overlay && opts.allowDismiss !== false && (currentTranslateY > 88 || (currentTranslateY > 28 && v > 0.42))) {
        safeHaptic("light");
        dismissModalWithPhysics(opts.overlay, sheet, v);
        return;
      }

      // 2. Multi-detent height snap (peek / mid / full)
      if (opts.supportsPeek) {
        if (v < -0.35) {
          snapTo(finalH > stops.mid ? "full" : "mid");
        } else if (v > 0.35) {
          snapTo(finalH < stops.mid ? "peek" : "mid");
        } else {
          const dPeek = Math.abs(finalH - stops.peek);
          const dMid = Math.abs(finalH - stops.mid);
          const dFull = Math.abs(finalH - stops.full);
          const minDist = Math.min(dPeek, dMid, dFull);
          snapTo(minDist === dFull ? "full" : minDist === dMid ? "mid" : "peek");
        }
        safeHaptic("light");
      } else {
        // 2-stop sheet: mid <-> full
        const midpoint = stops.mid + (stops.full - stops.mid) * 0.42;
        let nextDetent = finalH > midpoint ? "full" : "mid";
        if (v < -0.34 && finalH > stops.mid + 20) nextDetent = "full";
        else if (v > 0.34 && startH >= stops.full - 30) nextDetent = "mid";

        if (opts.overlay) {
          snapBackModal(opts.overlay, sheet, nextDetent);
        } else {
          snapTo(nextDetent);
        }
        if (nextDetent !== getCurrentDetent() && moved) safeHaptic("light");
      }
    };

    // Quick tap on handle bar toggles mid <-> full seamlessly
    const handle = sheet.querySelector(".sheet-handle-bar, .sheet-drag-zone");
    if (handle && !handle._detentTapBound) {
      handle._detentTapBound = true;
      handle.addEventListener("click", () => {
        if (moved) return;
        const cur = getCurrentDetent();
        const next = opts.supportsPeek
          ? (cur === "peek" ? "mid" : cur === "mid" ? "full" : "peek")
          : (cur === "full" ? "mid" : "full");
        snapTo(next);
        safeHaptic("light");
      });
    }

    sheet.addEventListener("touchstart", (e) => startDrag(e, false), { passive: true });
    sheet.addEventListener("touchmove", moveDrag, { passive: false });
    sheet.addEventListener("touchend", endDrag, { passive: true });
    sheet.addEventListener("touchcancel", endDrag, { passive: true });

    sheet.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") startDrag(e, true);
    });
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse" && dragging) moveDrag(e);
    });
    window.addEventListener("pointerup", (e) => {
      if (e.pointerType === "mouse" && dragging) endDrag();
    });

    return { snapTo, getCurrentDetent };
  }

  /**
   * Attach spring multi-detent drag-to-resize/dismiss to any modal overlay with .bottom-sheet.
   */
  function attachModalDrag(overlay) {
    if (!overlay || attachedOverlays.has(overlay)) return;
    const sheet = overlay.querySelector(".bottom-sheet");
    if (!sheet) return;
    attachedOverlays.add(overlay);
    createDetentSheetController(sheet, {
      overlay,
      supportsPeek: false,
      allowDismiss: true,
    });
  }

  function setupBackdropClicks() {
    if (backdropClicksBound) return;
    backdropClicksBound = true;
    document.addEventListener("click", (e) => {
      const target = e.target;
      if (
        target &&
        target.classList &&
        target.classList.contains("modal-overlay") &&
        target.classList.contains("active") &&
        target.dataset.backdropClose !== "false"
      ) {
        dismissModalWithPhysics(target, null, 0);
        return;
      }

      const closeAttr = target && target.closest ? target.closest("[data-modal-close]") : null;
      if (closeAttr) {
        const modalId = closeAttr.getAttribute("data-modal-close");
        const modalEl = modalId
          ? document.getElementById(modalId)
          : closeAttr.closest(".modal-overlay");
        if (modalEl) {
          e.preventDefault();
          dismissModalWithPhysics(modalEl, null, 0);
        }
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (window.FinMasterSystemV88?.closeTopLayerSmoothly) {
          window.FinMasterSystemV88.closeTopLayerSmoothly();
          return;
        }
        const openModals = document.querySelectorAll(".modal-overlay.active");
        if (openModals.length > 0) {
          const topModal = openModals[openModals.length - 1];
          dismissModalWithPhysics(topModal, null, 0);
        }
      }
    });
  }

  /**
   * Facebook-style sliding glider pill for .has-glider tab groups.
   */
  function updateGlider(container) {
    if (!container) return;
    if (typeof getComputedStyle === "function" && getComputedStyle(container).position === "static") {
      container.style.position = "relative";
    }
    let glider = container.querySelector(":scope > .tab-glider");
    if (!glider) {
      glider = document.createElement("div");
      glider.className = "tab-glider";
      container.insertBefore(glider, container.firstChild);
    }
    const activeTab = container.querySelector(".active, .selected");
    if (!activeTab || activeTab.offsetWidth === 0) {
      glider.style.opacity = "0";
      return;
    }
    glider.style.opacity = "1";
    glider.style.width = `${activeTab.offsetWidth}px`;
    glider.style.transform = `translate3d(${activeTab.offsetLeft}px, 0, 0)`;
  }

  function updateAllGliders() {
    requestAnimationFrame(() => {
      document.querySelectorAll(".has-glider").forEach((el) => updateGlider(el));
    });
  }

  function initTabGliders() {
    const containers = document.querySelectorAll(".has-glider");
    containers.forEach((c) => {
      if (gliderContainers.has(c)) return;
      gliderContainers.add(c);
      updateGlider(c);
      c.addEventListener("click", () => requestAnimationFrame(() => updateGlider(c)));
      const mo = new MutationObserver(() =>
        requestAnimationFrame(() => updateGlider(c))
      );
      mo.observe(c, {
        attributes: true,
        subtree: true,
        attributeFilter: ["class"],
      });
    });
    if (!gliderResizeBound) {
      gliderResizeBound = true;
      window.addEventListener("resize", () => requestAnimationFrame(updateAllGliders), {
        passive: true,
      });
    }
  }

  /**
   * Delegated Facebook specular tap ripple wave.
   */
  function attachTapRipples() {
    if (prefersReducedMotion || tapRipplesBound) return;
    tapRipplesBound = true;
    const selector = [
      ".btn-cta-primary",
      ".btn-cta-secondary",
      ".btn-cta-income",
      ".btn-cta-danger",
      ".hero-action-btn",
      ".spotlight-hub-tile",
      ".spotlight-result-item",
      ".quick-chip-btn",
      ".quick-preset-chip",
      ".upcoming-bill-chip",
      ".sidebar-nav-item",
      ".subpage-back-btn",
      ".subpage-action-btn",
    ].join(",");

    document.addEventListener(
      "pointerdown",
      (e) => {
        const el = e.target && e.target.closest ? e.target.closest(selector) : null;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const computed = getComputedStyle(el);
        if (computed.position === "static") {
          el.style.position = "relative";
        }
        el.style.overflow = "hidden";

        const size = Math.max(rect.width, rect.height) * 1.45;
        const ripple = document.createElement("span");
        ripple.className = "tap-ripple";
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        el.appendChild(ripple);
        setTimeout(() => ripple.remove(), 520);
      },
      { passive: true }
    );
  }

  /**
   * Facebook-style floating emoji/sparkle micro-celebration burst.
   */
  function triggerReactionBurst(x, y, symbols = ["✨", "💚", "⚡"]) {
    if (prefersReducedMotion) return;
    const cx = typeof x === "number" ? x : window.innerWidth * 0.5;
    const cy = typeof y === "number" ? y : window.innerHeight * 0.42;
    symbols.slice(0, 5).forEach((sym, i) => {
      const node = document.createElement("span");
      node.className = "fb-reaction-particle";
      node.textContent = sym;
      const spreadX = (i - (symbols.length - 1) / 2) * 20;
      node.style.left = `${cx + spreadX}px`;
      node.style.top = `${cy}px`;
      node.style.animationDelay = `${i * 45}ms`;
      document.body.appendChild(node);
      setTimeout(() => node.remove(), 820);
    });
  }

  /**
   * Elastic Pull-to-Refresh inside .main-scroll-view.
   */
  function attachPullToRefresh() {
    if (ptrBound) return;
    const scroller = document.querySelector(".main-scroll-view");
    if (!scroller) return;
    ptrBound = true;

    let indicator = document.getElementById("ptrIndicator");
    if (!indicator) {
      indicator = document.createElement("div");
      indicator.id = "ptrIndicator";
      indicator.className = "ptr-indicator";
      indicator.innerHTML =
        '<div class="ptr-pill"><i data-lucide="refresh-cw" style="width:13px;height:13px;"></i><span id="ptrLabel">Kéo để làm mới</span></div>';
      scroller.insertBefore(indicator, scroller.firstChild);
    }

    const labelEl = indicator.querySelector("#ptrLabel");
    let startY = 0;
    let activePull = false;
    let triggered = false;
    let refreshing = false;

    scroller.addEventListener(
      "touchstart",
      (e) => {
        if (refreshing) return;
        if (document.body.classList.contains("is-map-screen")) return;
        if (document.querySelector(".modal-overlay.active, .wizard-overlay.active, .screen-view.ios-edit-mode, .ios-floating-drag-clone, .ios-resize-preview-ghost"))
          return;
        if (scroller.scrollTop <= 2 && e.touches.length === 1) {
          startY = e.touches[0].clientY;
          activePull = true;
          triggered = false;
        }
      },
      { passive: true }
    );

    scroller.addEventListener(
      "touchmove",
      (e) => {
        if (!activePull || refreshing) return;
        if (document.querySelector(".screen-view.ios-edit-mode, .ios-floating-drag-clone, .ios-resize-preview-ghost")) {
          activePull = false;
          return;
        }
        const dy = e.touches[0].clientY - startY;
        if (dy <= 0) {
          indicator.style.transform = "";
          indicator.style.opacity = "0";
          return;
        }
        if (scroller.scrollTop > 2) {
          activePull = false;
          return;
        }
        const pull = Math.min(82, dy * 0.42);
        const progress = Math.min(1, pull / 54);
        indicator.style.opacity = String(progress);
        indicator.style.transform = `translate3d(0, ${pull - 8}px, 0) scale(${
          0.84 + progress * 0.16
        })`;
        if (pull >= 52 && !triggered) {
          triggered = true;
          safeHaptic("medium");
          if (labelEl) labelEl.textContent = "Thả để cập nhật";
        } else if (pull < 52 && triggered) {
          triggered = false;
          if (labelEl) labelEl.textContent = "Kéo để làm mới";
        }
      },
      { passive: true }
    );

    scroller.addEventListener(
      "touchend",
      async () => {
        if (!activePull || refreshing) return;
        activePull = false;
        if (triggered) {
          refreshing = true;
          indicator.classList.add("refreshing");
          indicator.style.opacity = "1";
          indicator.style.transform = "translate3d(0, 44px, 0) scale(1)";
          if (labelEl) labelEl.textContent = "Đang đồng bộ...";
          if (typeof window.showAppSkeleton === "function") {
            window.showAppSkeleton();
          }
          try {
            if (typeof window.loadAllDataFromIndexedDB === "function") {
              await window.loadAllDataFromIndexedDB();
            } else if (
              window.State &&
              typeof window.switchActiveScreen === "function"
            ) {
              window.switchActiveScreen(window.State.activeTab || "overview");
            }
            safeHaptic("success");
          } catch (_) {}
          if (typeof window.hideAppSkeleton === "function") {
            window.hideAppSkeleton(480);
          }
          setTimeout(() => {
            indicator.classList.remove("refreshing");
            indicator.style.opacity = "0";
            indicator.style.transform = "";
            if (labelEl) labelEl.textContent = "Kéo để làm mới";
            refreshing = false;
          }, 360);
        } else {
          indicator.style.opacity = "0";
          indicator.style.transform = "";
        }
      },
      { passive: true }
    );
  }

  /**
   * Left-edge swipe back gesture for sub-screens (Facebook / iOS behavior).
   */
  function attachEdgeSwipeBack() {
    if (edgeSwipeBound) return;
    edgeSwipeBound = true;
    let startX = 0;
    let startY = 0;
    let tracking = false;

    document.addEventListener(
      "touchstart",
      (e) => {
        if (
          e.touches.length !== 1 ||
          document.body.classList.contains("is-map-screen") ||
          document.querySelector(".modal-overlay.active, .wizard-overlay.active, .screen-view.ios-edit-mode, .ios-floating-drag-clone, .ios-resize-preview-ghost")
        )
          return;
        const sidebar = document.getElementById("appSidebarOverlay");
        if (sidebar && sidebar.classList.contains("active")) return;
        if (window.State && window.State.activeTab === "overview") return;

        const x = e.touches[0].clientX;
        if (x > 26) return;
        startX = x;
        startY = e.touches[0].clientY;
        tracking = true;
      },
      { passive: true }
    );

    document.addEventListener(
      "touchend",
      (e) => {
        if (!tracking) return;
        tracking = false;
        const touch = e.changedTouches[0];
        if (!touch) return;
        const dx = touch.clientX - startX;
        const dy = Math.abs(touch.clientY - startY);
        if (dx > 74 && dy < 48) {
          safeHaptic("light");
          if (typeof window.navigateBackScreen === "function") {
            window.navigateBackScreen();
          } else if (typeof window.switchActiveScreen === "function") {
            window.switchActiveScreen("overview");
          }
        }
      },
      { passive: true }
    );
  }

  /**
   * Observe .modal-overlay active class changes automatically so even legacy
   * callers toggling .classList.add('active') get the depth effect.
   */
  let modalStateObserver = null;
  function observeModalState() {
    if (!modalStateObserver) {
      modalStateObserver = new MutationObserver((mutations) => {
        syncSheetDepth();
        mutations.forEach((m) => {
          const ov = m.target;
          if (!ov || !ov.classList) return;
          const sheet = ov.querySelector?.(".bottom-sheet");
          if (!sheet) return;
          if (ov.classList.contains("active")) {
            if (!sheet.dataset.sheetDetent) applySheetDetentHeight(sheet, "mid");
          } else {
            sheet.style.height = "";
            sheet.style.removeProperty("max-height");
            delete sheet.dataset.sheetDetent;
            resetBackgroundDepthInline();
            if (ov.id === "txWizardOverlay" && typeof window.stopLiveCamera === "function") {
              window.stopLiveCamera();
            }
          }
        });
      });
    }
    document.querySelectorAll(".modal-overlay").forEach((m) => {
      if (typeof document !== "undefined" && document.body && m.closest?.(".main-scroll-view") && m.parentElement !== document.body) {
        document.body.appendChild(m);
      }
      attachModalDrag(m);
      if (observedModalOverlays.has(m)) return;
      observedModalOverlays.add(m);
      modalStateObserver.observe(m, { attributes: true, attributeFilter: ["class"] });
    });
  }

  function initMotionEngine() {
    observeModalState();
    setupBackdropClicks();
    initTabGliders();
    if (typeof window.FinMasterMotion?.initLiquidGlassNav === "function") window.FinMasterMotion.initLiquidGlassNav();
    attachTapRipples();
    attachPullToRefresh();
    attachEdgeSwipeBack();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMotionEngine);
  } else {
    initMotionEngine();
  }

  window.FinMasterMotion = {
    init: initMotionEngine,
    dismiss: dismissModalWithPhysics,
    snapBack: snapBackModal,
    shake: window.shakeFormInput,
    openModal: window.openModalSmooth,
    closeModal: window.closeModalSmooth,
    attach: attachModalDrag,
    refreshGliders: updateAllGliders,
    initGliders: initTabGliders,
    syncLiquidNavPill: (...args) => window.FinMasterMotion?.syncLiquidNavPill?.(...args),
    _safeHaptic: safeHaptic,
    createDetentSheet: createDetentSheetController,
    burst: triggerReactionBurst,
    syncSheetDepth,
  };
})();

