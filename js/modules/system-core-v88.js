/* ==========================================================================
   FINMASTER SYSTEM CORE V88 — SMOOTH TRANSITIONS, LAYER STACK, SECURITY AUDIT,
   NETWORK STATUS, SCROLL-TO-TOP, UNDO TOAST, SW UPDATE BAR & SHORTCUTS
   - 100% offline, zero external deps, GPU-friendly
   - Respects 5-tier Graphics Settings, fm-idle-freeze & prefers-reduced-motion
   ========================================================================== */
(function () {
  "use strict";

  let _initialized = false;
  let _undoTimer = null;
  let _undoCallback = null;
  let _netHideTimer = null;
  let _historyArmed = false;

  function escHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function hasFxEnabled() {
    if (typeof document === "undefined") return false;
    const fx = document.documentElement.getAttribute("data-gfx-fx");
    if (fx === "1") return false;
    if (document.body.classList.contains("fm-idle-freeze") || document.body.classList.contains("fm-tab-hidden")) return false;
    if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    return true;
  }

  /* ------------------------------------------------------------------------
     1. SMOOTH LAYER CLOSE STACK (Android Back / Escape / Tap Outside)
     Closes top-most overlay smoothly in priority order before leaving screen
     ------------------------------------------------------------------------ */
  function closeTopLayerSmoothly() {
    // 0. Fullscreen Receipt Photo Story Viewer
    const storyEl = document.getElementById("fmReceiptStoryModal");
    if (storyEl?.classList?.contains("active")) {
      if (window.FinMasterReceiptStory?.close) window.FinMasterReceiptStory.close();
      else storyEl.classList.remove("active");
      return true;
    }

    // 1. Chatbot corner popover
    const chatPop = document.getElementById("smartChatCornerPopover");
    if (chatPop?.classList?.contains("active")) {
      if (typeof window.closeSmartChatbotPopover === "function") window.closeSmartChatbotPopover();
      else chatPop.classList.remove("active");
      return true;
    }

    // 2. Nav center quick popover / map layers popover
    const navPop = document.getElementById("navCenterQuickPopover");
    if (navPop?.classList?.contains("active")) {
      navPop.classList.remove("active");
      return true;
    }

    // 3. Top-most active modal / bottom sheet
    const openModals = document.querySelectorAll(".modal-overlay.active");
    if (openModals.length > 0) {
      const top = openModals[openModals.length - 1];
      if (top.id === "fmSystemHealthModal") {
        closeSystemHealthSheet();
        return true;
      }
      if (typeof window.closeModalSmooth === "function") window.closeModalSmooth(top);
      else top.classList.remove("active");
      return true;
    }

    // 4. Transaction Wizard
    const wiz = document.getElementById("txWizardOverlay");
    if (wiz?.classList?.contains("active")) {
      if (typeof window.closeTransactionWizard === "function") window.closeTransactionWizard();
      else wiz.classList.remove("active");
      return true;
    }

    // 5. Sidebar Drawer
    const sb = document.getElementById("appSidebarOverlay");
    if (sb?.classList?.contains("active")) {
      if (typeof window.closeSidebar === "function") window.closeSidebar();
      else sb.classList.remove("active");
      return true;
    }

    // 6. Navigate back one screen smoothly if not on overview
    if (typeof State !== "undefined" && State.activeTab && State.activeTab !== "overview") {
      if (typeof window.navigateBackScreen === "function") {
        window.navigateBackScreen();
        return true;
      }
    }

    return false;
  }

  function bindHistoryBackAndShortcuts() {
    if (typeof window === "undefined" || typeof document === "undefined") return;

    // Gentle Android hardware Back integration (arm once on first interaction)
    const armHistory = () => {
      if (_historyArmed || !window.history?.pushState) return;
      _historyArmed = true;
      try { window.history.pushState({ fmGuard: true }, ""); } catch {}
    };
    window.addEventListener("pointerdown", armHistory, { once: true, passive: true });
    window.addEventListener("popstate", () => {
      const closed = closeTopLayerSmoothly();
      if (closed) {
        try { window.history.pushState({ fmGuard: true }, ""); } catch {}
      }
    });

    // Global Desktop / iPad / Bluetooth Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = (e.target?.tagName || "").toLowerCase();
      const inInput = tag === "input" || tag === "textarea" || tag === "select" || e.target?.isContentEditable;

      // Ctrl/Cmd + K -> Global Search
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("openGlobalSearchBtn")?.click?.();
        return;
      }
      if (inInput) return;

      // Alt + N -> New Transaction Wizard
      if (e.altKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        if (typeof window.openTransactionWizard === "function") window.openTransactionWizard();
      } else if (e.altKey && e.key.toLowerCase() === "c") {
        e.preventDefault();
        if (typeof window.openSmartChatbotSheet === "function") window.openSmartChatbotSheet();
      } else if (e.altKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        if (typeof window.showPasscodeLockScreen === "function" && typeof hasPinConfigured === "function" && hasPinConfigured()) {
          window.showPasscodeLockScreen(true);
        } else if (typeof showToast === "function") {
          showToast("Hãy thiết lập mã PIN trong Cài đặt để khóa nhanh.");
        }
      } else if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        closeTopLayerSmoothly();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. OFFLINE / ONLINE STATUS PILL
     ------------------------------------------------------------------------ */
  function ensureSystemChrome() {
    if (typeof document === "undefined" || !document.body) return;

    if (!document.getElementById("fmNetworkStatusPill")) {
      const net = document.createElement("div");
      net.id = "fmNetworkStatusPill";
      net.className = "fm-network-pill";
      net.setAttribute("role", "status");
      net.setAttribute("aria-live", "polite");
      document.body.appendChild(net);
    }

    if (!document.getElementById("fmScrollTopBtn")) {
      const btn = document.createElement("button");
      btn.id = "fmScrollTopBtn";
      btn.type = "button";
      btn.className = "fm-scroll-top-btn";
      btn.title = "Lên đầu trang";
      btn.setAttribute("aria-label", "Cuộn lên đầu trang");
      btn.innerHTML = "↑";
      btn.addEventListener("click", () => {
        const sc = document.querySelector(".main-scroll-view");
        if (sc) {
          try { sc.scrollTo({ top: 0, behavior: "smooth" }); } catch { sc.scrollTop = 0; }
        }
      });
      document.body.appendChild(btn);
    }

    if (!document.getElementById("fmUndoToastBar")) {
      const u = document.createElement("div");
      u.id = "fmUndoToastBar";
      u.className = "fm-undo-toast";
      u.setAttribute("role", "status");
      u.innerHTML = `<span class="fm-undo-msg" id="fmUndoToastMsg"></span>
        <button type="button" class="fm-undo-btn" id="fmUndoToastActionBtn">Hoàn tác</button>
        <div class="fm-undo-progress" id="fmUndoToastProg"></div>`;
      u.querySelector("#fmUndoToastActionBtn")?.addEventListener("click", async () => {
        const fn = _undoCallback;
        hideUndoToast();
        if (typeof fn === "function") await fn();
      });
      document.body.appendChild(u);
    }

    if (!document.getElementById("fmSwUpdateBanner")) {
      const sw = document.createElement("div");
      sw.id = "fmSwUpdateBanner";
      sw.className = "fm-sw-update-banner";
      sw.innerHTML = `<span>✨ Đã có bản cập nhật offline mới</span>
        <button type="button" class="fm-sw-upd-btn" id="fmSwReloadBtn">Cập nhật</button>
        <button type="button" class="fm-sw-close-btn" id="fmSwDismissBtn" aria-label="Đóng">✕</button>`;
      sw.querySelector("#fmSwReloadBtn")?.addEventListener("click", () => {
        try { window.location.reload(); } catch {}
      });
      sw.querySelector("#fmSwDismissBtn")?.addEventListener("click", () => {
        sw.classList.remove("is-visible");
      });
      document.body.appendChild(sw);
    }
  }

  function showNetworkPill(online) {
    const pill = document.getElementById("fmNetworkStatusPill");
    if (!pill) return;
    if (_netHideTimer) clearTimeout(_netHideTimer);
    if (online) {
      pill.classList.remove("is-offline");
      pill.classList.add("is-online", "is-visible");
      pill.textContent = "✓ Đã kết nối mạng trở lại";
      _netHideTimer = setTimeout(() => pill.classList.remove("is-visible"), 2200);
    } else {
      pill.classList.remove("is-online");
      pill.classList.add("is-offline", "is-visible");
      pill.textContent = "⚡ Chế độ Offline · Dữ liệu vẫn lưu cục bộ an toàn";
    }
  }

  function showSwUpdateBanner() {
    ensureSystemChrome();
    document.getElementById("fmSwUpdateBanner")?.classList?.add("is-visible");
  }

  /* ------------------------------------------------------------------------
     3. UNIFIED UNDO TOAST BAR (with GPU countdown bar)
     ------------------------------------------------------------------------ */
  function hideUndoToast() {
    if (_undoTimer) {
      clearTimeout(_undoTimer);
      _undoTimer = null;
    }
    _undoCallback = null;
    document.getElementById("fmUndoToastBar")?.classList?.remove("is-visible");
  }

  function showUndoToast(message, undoFn, durationMs = 5200) {
    ensureSystemChrome();
    const bar = document.getElementById("fmUndoToastBar");
    const msgEl = document.getElementById("fmUndoToastMsg");
    const prog = document.getElementById("fmUndoToastProg");
    if (!bar || !msgEl) return;
    if (_undoTimer) clearTimeout(_undoTimer);
    _undoCallback = undoFn;
    msgEl.textContent = String(message || "");
    if (prog) {
      prog.style.transition = "none";
      prog.style.transform = "scaleX(1)";
      void prog.offsetWidth;
      prog.style.transition = `transform ${durationMs}ms linear`;
      prog.style.transform = "scaleX(0)";
    }
    bar.classList.add("is-visible");
    _undoTimer = setTimeout(() => hideUndoToast(), durationMs);
  }

  /* ------------------------------------------------------------------------
     4. SCROLL-TO-TOP CHIP (auto-synced with main scroll view)
     ------------------------------------------------------------------------ */
  function bindScrollTopObserver() {
    const sc = document.querySelector(".main-scroll-view");
    if (!sc || sc._v88ScrollBound) return;
    sc._v88ScrollBound = true;
    sc.addEventListener("scroll", () => {
      const btn = document.getElementById("fmScrollTopBtn");
      if (!btn) return;
      const show = sc.scrollTop > 420 && typeof State !== "undefined" && State.activeTab !== "map";
      btn.classList.toggle("is-visible", show);
    }, { passive: true });
  }

  function onScreenSwitched(tabName) {
    const btn = document.getElementById("fmScrollTopBtn");
    if (btn) btn.classList.remove("is-visible");
    if (tabName === "settings") mountSettingsHealthEntry();
  }

  /* ------------------------------------------------------------------------
     5. SECURITY & SYSTEM HEALTH AUDIT (0-100 Score)
     ------------------------------------------------------------------------ */
  async function runSecurityAudit() {
    const settings = (typeof State !== "undefined" && State.settings) ? State.settings : {};
    const hasPin = Boolean(settings.passcode_hash || settings.passcode_pin);
    const pinEnabled = Boolean(settings.passcode_enabled && hasPin);
    const bioEnabled = Boolean(settings.biometric_enabled);
    const curtainOn = settings.privacy_curtain !== false;
    const sensTabsOn = Boolean(settings.sensitive_tab_lock);
    const encBackup = Boolean(settings.encrypt_backup);
    const lastBackupTs = Number(settings.last_backup_at || 0);
    const daysSinceBackup = lastBackupTs ? Math.floor((Date.now() - lastBackupTs) / 86400000) : null;
    const swReady = typeof navigator !== "undefined" && Boolean(navigator.serviceWorker?.controller);
    let storageText = "Chưa rõ";
    try {
      if (navigator.storage?.estimate) {
        const est = await navigator.storage.estimate();
        const usedMb = ((est.usage || 0) / (1024 * 1024)).toFixed(1);
        const quotaMb = ((est.quota || 0) / (1024 * 1024)).toFixed(0);
        storageText = `${usedMb} MB / ${quotaMb} MB`;
      }
    } catch {}

    const checks = [
      { key: "pin", label: "Khóa mã PIN (SHA-256 + muối)", ok: pinEnabled, pts: 30, tip: pinEnabled ? "Đã bật" : "Nên bật trong Bảo mật" },
      { key: "curtain", label: "Màn che riêng tư khi ẩn tab", ok: curtainOn, pts: 15, tip: curtainOn ? "Đang bảo vệ" : "Đang tắt" },
      { key: "bio", label: "Face ID / Sinh trắc học", ok: bioEnabled, pts: 15, tip: bioEnabled ? "Đã kích hoạt" : "Tùy chọn (cần HTTPS)" },
      { key: "sens", label: "Khóa tab nhạy cảm (Ví/Sổ nợ/Nhật ký)", ok: sensTabsOn, pts: 15, tip: sensTabsOn ? "Đang bảo vệ 8 tab" : "Chưa bật" },
      { key: "enc", label: "Mã hóa bản sao lưu (AES-256)", ok: encBackup, pts: 15, tip: encBackup ? "Đã bật" : "Nên bật khi xuất file" },
      { key: "bkp", label: "Sao lưu gần đây (≤ 7 ngày)", ok: daysSinceBackup !== null && daysSinceBackup <= 7, pts: 10, tip: daysSinceBackup === null ? "Chưa có mốc sao lưu" : `${daysSinceBackup} ngày trước` },
    ];
    const score = checks.reduce((s, c) => s + (c.ok ? c.pts : 0), 0);
    return {
      score,
      grade: score >= 85 ? "Rất an toàn" : score >= 55 ? "Khá ổn" : "Cần gia cố",
      swReady,
      storageText,
      txCount: Array.isArray(State?.transactions) ? State.transactions.length : 0,
      checks,
    };
  }

  async function openSystemHealthSheet() {
    ensureSystemChrome();
    let overlay = document.getElementById("fmSystemHealthModal");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "fmSystemHealthModal";
      overlay.className = "modal-overlay";
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeSystemHealthSheet();
      });
      document.body.appendChild(overlay);
    }
    const audit = await runSecurityAudit();
    const tone = audit.score >= 85 ? "income" : audit.score >= 55 ? "warning" : "expense";
    overlay.innerHTML = `<div class="bottom-sheet fm-health-sheet">
      <div class="sheet-handle-bar"></div>
      <div class="sheet-header">
        <div class="sheet-title">🛡️ Trung tâm Bảo mật & Hệ thống</div>
        <button type="button" class="btn-icon-subtle" onclick="FinMasterSystemV88.closeSystemHealthSheet()">✕</button>
      </div>
      <div class="sheet-body fm-health-body">
        <div class="fm-health-score-card tone-${tone}">
          <div class="fm-health-score-num">${audit.score}<span>/100</span></div>
          <div>
            <div class="fm-health-grade">${escHtml(audit.grade)}</div>
            <div class="fm-health-sub">Offline SW: ${audit.swReady ? "Sẵn sàng" : "Chưa kích hoạt"} · Bộ nhớ: ${escHtml(audit.storageText)}</div>
          </div>
        </div>
        <div class="fm-health-list">
          ${audit.checks.map((c) => `<div class="fm-health-row">
            <span class="fm-health-ico">${c.ok ? "✅" : "⚠️"}</span>
            <div class="fm-health-meta">
              <strong>${escHtml(c.label)}</strong>
              <span>${escHtml(c.tip)}</span>
            </div>
          </div>`).join("")}
        </div>
        <div class="fm-health-actions">
          <button type="button" class="fm-health-btn is-pri" onclick="FinMasterSystemV88.closeSystemHealthSheet();if(typeof openPasscodeSettingsModal==='function')openPasscodeSettingsModal();">🔑 Thiết lập PIN / Face ID</button>
          <button type="button" class="fm-health-btn" onclick="FinMasterSystemV88.closeSystemHealthSheet();if(typeof exportAllDataAsJson==='function')exportAllDataAsJson();">💾 Sao lưu ngay</button>
        </div>
      </div>
    </div>`;
    overlay.classList.add("active");
    if (typeof window.openModalSmooth === "function") {
      try { window.openModalSmooth(overlay); } catch {}
    }
  }

  function closeSystemHealthSheet() {
    const overlay = document.getElementById("fmSystemHealthModal");
    if (!overlay) return;
    if (typeof window.closeModalSmooth === "function") window.closeModalSmooth(overlay);
    else overlay.classList.remove("active");
  }

  function mountSettingsHealthEntry() {
    const host = document.getElementById("screen-settings");
    if (!host || document.getElementById("fmSettingsHealthCard")) return;
    const target = host.querySelector(".settings-scroll-container, .screen-content, .page-content") || host;
    const card = document.createElement("button");
    card.id = "fmSettingsHealthCard";
    card.type = "button";
    card.className = "fm-settings-health-entry";
    card.innerHTML = `<div class="fm-she-left">
      <span class="fm-she-ico">🛡️</span>
      <div>
        <strong>Trung tâm Bảo mật & Sức khỏe Hệ thống</strong>
        <span>Kiểm tra PIN, Face ID, sao lưu, bộ nhớ & cache offline</span>
      </div>
    </div>
    <span class="fm-she-arrow">›</span>`;
    card.addEventListener("click", () => openSystemHealthSheet());
    target.insertBefore(card, target.firstChild);
  }

  function init() {
    if (_initialized) return;
    _initialized = true;
    ensureSystemChrome();
    bindHistoryBackAndShortcuts();
    bindScrollTopObserver();
    mountSettingsHealthEntry();

    if (typeof window !== "undefined") {
      window.addEventListener("offline", () => showNetworkPill(false));
      window.addEventListener("online", () => showNetworkPill(true));
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        showNetworkPill(false);
      }
    }
  }

  window.showUndoToast = showUndoToast;
  window.FinMasterSystemV88 = {
    init,
    hasFxEnabled,
    closeTopLayerSmoothly,
    showNetworkPill,
    showSwUpdateBanner,
    showUndoToast,
    hideUndoToast,
    onScreenSwitched,
    runSecurityAudit,
    openSystemHealthSheet,
    closeSystemHealthSheet,
    mountSettingsHealthEntry,
  };
})();
