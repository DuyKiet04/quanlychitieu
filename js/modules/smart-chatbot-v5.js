/* ==========================================================================
   FINMASTER SMART CHATBOT V5 — 100% OFFLINE PRO UX, MULTI-THREAD & ACTIONS
   - Multi-thread sessions (default "Tổng quan" maps to finmaster_smart_chat_history_v1)
   - Personal Macros / Aliases (teach bot custom shortcuts, expand before NLU)
   - Live Intent Preview Pill (<1ms while typing)
   - Interactive Donut SVG chart, Compare Delta bars & Collapsible clickable Tx rows
   - Actionable cards: Apply 3-mo budgets (+Undo), Trash duplicates (+Restore), Quick-tag category
   - Offline Canvas PNG Card Export & Vietnamese TTS (speechSynthesis)
   - Proactive Nudge detector for FAB dot
   - Sticky Day Dividers, Bubble Grouping, Swipe-to-Act, Smart Scroll Lock & 2-Snap Sheet
   - Quick Commands + Macro Manager + Pinned Hub tabs
   ========================================================================== */
(function () {
  "use strict";

  const THREADS_META_KEY = "finmaster_chat_threads_meta_v5";
  const THREAD_HIST_PREFIX = "finmaster_chat_thread_hist_v5_";
  const ACTIVE_THREAD_KEY = "finmaster_chat_active_thread_v5";
  const LEGACY_HIST_KEY = "finmaster_smart_chat_history_v1";
  const MACROS_KEY = "finmaster_chat_macros_v5";
  const MAX_THREAD_MSGS = 60;

  const DEFAULT_THREADS = [
    { id: "default", name: "Tổng quan", icon: "💬", fixed: true },
    { id: "loans", name: "Sổ nợ", icon: "🤝", fixed: true },
    { id: "driver", name: "Chạy xe", icon: "🛵", fixed: true },
    { id: "analysis", name: "Phân tích", icon: "📊", fixed: true },
  ];

  const DONUT_PALETTE = [
    "#ef4444",
    "#10b981",
    "#3b82f6",
    "#f59e0b",
    "#8b5cf6",
    "#ec4899",
  ];

  const QUICK_CMD_GROUPS = [
    {
      title: "💸 Ghi nhanh & Ví",
      items: [
        { label: "Cafe 35k", prompt: "Cà phê 35k" },
        { label: "Chuyển 200k → Ngân hàng", prompt: "Chuyển 200k từ Tiền mặt sang Ngân hàng" },
        { label: "Các ví còn mấy?", prompt: "Các ví còn bao nhiêu?" },
        { label: "Chia bill 600k 3 ng", prompt: "Chia bill lẩu 600k 3 người" },
        { label: "Hoàn tác", prompt: "Hoàn tác" },
      ],
    },
    {
      title: "📊 Phân tích & Biểu đồ",
      items: [
        { label: "Tháng này tốn bao nhiêu?", prompt: "Tháng này tốn bao nhiêu?" },
        { label: "So sánh 3 tháng", prompt: "So sánh 3 tháng" },
        { label: "Danh mục nào cao nhất?", prompt: "Danh mục nào cao nhất?" },
        { label: "Ngày nào tiêu nhiều nhất?", prompt: "Ngày nào trong tuần tiêu nhiều nhất?" },
        { label: "Khung giờ hay chi?", prompt: "Khung giờ nào hay chi?" },
        { label: "Tỷ lệ tiết kiệm", prompt: "Tỷ lệ tiết kiệm tháng này?" },
      ],
    },
    {
      title: "🔍 Rà soát & Dự báo",
      items: [
        { label: "Tìm giao dịch trùng", prompt: "Tìm giao dịch trùng" },
        { label: "Giao dịch bất thường", prompt: "Giao dịch bất thường?" },
        { label: "Chưa phân loại", prompt: "Giao dịch chưa phân loại" },
        { label: "Bao giờ hết tiền?", prompt: "Bao giờ hết tiền?" },
        { label: "Dự báo cuối tháng", prompt: "Dự báo cuối tháng" },
        { label: "Đề xuất ngân sách", prompt: "Đề xuất ngân sách" },
      ],
    },
  ];

  let _activeTabMode = "chat"; // chat | commands | pinned
  let _sheetSnap = "full"; // half | full
  let _lastBudgetSnapshot = null;
  let _lastTrashedItems = null;
  let _speakingMsgId = null;
  let _smartLockState = {
    popover: { pinnedUp: false, unread: 0 },
    modal: { pinnedUp: false, unread: 0 },
  };
  let _renderedMsgIds = new Set();
  let _swipeBound = false;
  let _snapBound = false;
  let _scrollLockBound = false;

  function normVn(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, "d")
      .replace(/[^a-z0-9\s.,+\-*/<>=@]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function escHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fmtMoney(v) {
    return `${Math.round(Number(v) || 0).toLocaleString("vi-VN")} ₫`;
  }

  function storageGet(key) {
    try {
      return typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }

  function storageSet(key, val) {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(key, val);
    } catch {}
  }

  function triggerHaptic(ms = 10) {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(ms);
      }
    } catch {}
  }

  function notifyToast(msg) {
    if (typeof showToast === "function") showToast(msg);
  }

  /* ------------------------------------------------------------------------
     1. MULTI-THREAD / CHAT SESSIONS
     ------------------------------------------------------------------------ */
  function loadThreads() {
    try {
      const raw = storageGet(THREADS_META_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) return arr;
      }
    } catch {}
    return DEFAULT_THREADS.map((t) => ({ ...t }));
  }

  function saveThreads(arr) {
    storageSet(THREADS_META_KEY, JSON.stringify(arr));
  }

  function getActiveThreadId() {
    const id = storageGet(ACTIVE_THREAD_KEY) || "default";
    const threads = loadThreads();
    return threads.some((t) => t.id === id) ? id : "default";
  }

  function getThreadStorageKey(threadId) {
    return !threadId || threadId === "default" ? LEGACY_HIST_KEY : `${THREAD_HIST_PREFIX}${threadId}`;
  }

  function getActiveHistoryKey() {
    return getThreadStorageKey(getActiveThreadId());
  }

  function loadHistoryForThread(threadId) {
    try {
      const raw = storageGet(getThreadStorageKey(threadId));
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr.slice(-MAX_THREAD_MSGS);
      }
    } catch {}
    return [];
  }

  function saveHistoryForThread(threadId, list) {
    const trimmed = Array.isArray(list) ? list.slice(-MAX_THREAD_MSGS) : [];
    storageSet(getThreadStorageKey(threadId), JSON.stringify(trimmed));
    return trimmed;
  }

  function switchThread(threadId) {
    const threads = loadThreads();
    if (!threads.some((t) => t.id === threadId)) return false;
    storageSet(ACTIVE_THREAD_KEY, threadId);
    _renderedMsgIds = new Set();
    _smartLockState.modal.pinnedUp = false;
    _smartLockState.modal.unread = 0;
    _smartLockState.popover.pinnedUp = false;
    _smartLockState.popover.unread = 0;
    _activeTabMode = "chat";
    triggerHaptic(8);
    if (typeof window.renderSmartChatbotUi === "function") window.renderSmartChatbotUi();
    syncV5ShellUi();
    return true;
  }

  function createThread(nameInput) {
    const clean = String(nameInput || "").trim().slice(0, 22);
    const threads = loadThreads();
    const id = `t_${Date.now()}`;
    const label = clean || `Phiên ${threads.length + 1}`;
    threads.push({ id, name: label, icon: "✨", fixed: false });
    saveThreads(threads);
    switchThread(id);
    notifyToast(`Đã tạo luồng "${label}"`);
    return id;
  }

  function deleteThread(threadId) {
    const threads = loadThreads();
    const target = threads.find((t) => t.id === threadId);
    if (!target || target.fixed) return false;
    const next = threads.filter((t) => t.id !== threadId);
    saveThreads(next);
    try {
      if (typeof localStorage !== "undefined") localStorage.removeItem(getThreadStorageKey(threadId));
    } catch {}
    if (getActiveThreadId() === threadId) {
      storageSet(ACTIVE_THREAD_KEY, "default");
    }
    if (typeof window.renderSmartChatbotUi === "function") window.renderSmartChatbotUi();
    syncV5ShellUi();
    notifyToast(`Đã xóa luồng "${target.name}"`);
    return true;
  }

  function getAllPinnedAcrossThreads() {
    const threads = loadThreads();
    const out = [];
    for (const th of threads) {
      const list = loadHistoryForThread(th.id);
      for (const m of list) {
        if (m && m.pinned) out.push({ ...m, _threadId: th.id, _threadName: th.name });
      }
    }
    return out.sort((a, b) => (Number(b.ts) || 0) - (Number(a.ts) || 0));
  }

  function deleteSingleMessage(msgId) {
    const tid = getActiveThreadId();
    const list = loadHistoryForThread(tid);
    const next = list.filter((m) => m.id !== msgId);
    if (next.length === list.length) return false;
    saveHistoryForThread(tid, next);
    if (typeof window.renderSmartChatbotUi === "function") window.renderSmartChatbotUi();
    notifyToast("Đã xóa 1 tin nhắn");
    return true;
  }

  /* ------------------------------------------------------------------------
     2. PERSONAL MACROS / ALIASES (OFFLINE)
     ------------------------------------------------------------------------ */
  function loadMacros() {
    try {
      const raw = storageGet(MACROS_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch {}
    return [];
  }

  function saveMacros(list) {
    storageSet(MACROS_KEY, JSON.stringify(list));
  }

  function addMacro(aliasRaw, expansionRaw) {
    const alias = normVn(aliasRaw).replace(/\s+/g, " ").trim();
    const expansion = String(expansionRaw || "").trim();
    if (!alias || !expansion || alias.length > 24) return null;
    const list = loadMacros().filter((m) => m.alias !== alias);
    const item = { alias, label: String(aliasRaw).trim(), expansion, createdAt: Date.now() };
    list.unshift(item);
    saveMacros(list.slice(0, 30));
    renderCommandsTab();
    return item;
  }

  function removeMacro(aliasRaw) {
    const alias = normVn(aliasRaw);
    const prev = loadMacros();
    const next = prev.filter((m) => m.alias !== alias);
    saveMacros(next);
    renderCommandsTab();
    return next.length < prev.length;
  }

  function expandMacroIfExact(rawText) {
    const trimmed = String(rawText || "").trim();
    if (!trimmed) return { text: trimmed, macro: null };
    const n = normVn(trimmed);
    const hit = loadMacros().find((m) => m.alias === n);
    if (!hit) return { text: trimmed, macro: null };
    return { text: hit.expansion, macro: hit };
  }

  function tryHandleMacroCommand(raw) {
    const trimmed = String(raw || "").trim();
    const norm = normVn(trimmed);
    const setMatch = trimmed.match(/^(?:macro|lệnh tắt|lenh tat|viết tắt|viet tat)\s+([^=]+?)\s*=\s*(.+)$/i);
    if (setMatch) {
      const saved = addMacro(setMatch[1], setMatch[2]);
      if (!saved) {
        return { role: "bot", badge: "Macro cá nhân", text: "Cú pháp chưa hợp lệ. Ví dụ: **macro sáng = Bún bò 45k @Tiền mặt**." };
      }
      return {
        role: "bot",
        badge: "⚡ Đã lưu Macro",
        text: `Lần sau chỉ cần gõ **"${saved.label}"**, bot sẽ tự hiểu là **"${saved.expansion}"**.`,
        actions: [{ label: "▶ Thử chạy ngay", type: "send", prompt: saved.label }],
        followups: ["Xem macro?", "Tháng này tốn bao nhiêu?"],
      };
    }
    const delMatch = trimmed.match(/^(?:xóa|xoa)\s+(?:macro|lệnh tắt|lenh tat)\s+(.+)$/i);
    if (delMatch) {
      const ok = removeMacro(delMatch[1]);
      return {
        role: "bot",
        badge: "Macro cá nhân",
        text: ok ? `Đã xóa macro **"${delMatch[1].trim()}"**.` : `Không tìm thấy macro **"${delMatch[1].trim()}"**.`,
      };
    }
    if (/^(?:xem|danh sach|list)\s+(?:macro|lenh tat)$/.test(norm)) {
      const list = loadMacros();
      if (!list.length) {
        return {
          role: "bot",
          badge: "⚡ Macro cá nhân",
          text: 'Chưa có macro nào. Thử nhắn: **macro sáng = Bún bò 45k @Tiền mặt** hoặc thêm trong tab **Lệnh nhanh**.',
        };
      }
      return {
        role: "bot",
        badge: `⚡ ${list.length} Macro cá nhân`,
        text: "Danh sách từ viết tắt bạn đã dạy bot:",
        cards: [{
          title: "Macro đang hoạt động",
          rows: list.slice(0, 8).map((m) => ({ label: m.label, value: m.expansion, tone: "primary" })),
        }],
      };
    }
    return null;
  }

  /* ------------------------------------------------------------------------
     3. LIVE INTENT PREVIEW (<1ms while typing)
     ------------------------------------------------------------------------ */
  function buildLiveIntentPreview(rawText) {
    const raw = String(rawText || "").trim();
    if (!raw || raw.length < 2) return null;
    const norm = normVn(raw);

    const macroHit = loadMacros().find((m) => m.alias === norm);
    if (macroHit) {
      return { icon: "⚡", label: `Macro "${macroHit.label}" → ${macroHit.expansion}`, tone: "primary" };
    }
    if (/^(?:macro|lenh tat|viet tat)\s+/.test(norm)) {
      return { icon: "⚡", label: "Lưu phím tắt Macro cá nhân", tone: "primary" };
    }
    if (/^\//.test(raw)) {
      return { icon: "⌨️", label: "Lệnh nhanh (Slash command)", tone: "primary" };
    }
    if (/\b(VCB|TCB|MBBank|ACB|BIDV|TPBank|VPBank|Timo|ZaloPay|bien dong so du|ND:)\b/i.test(raw)) {
      return { icon: "🏦", label: "Nhận diện thông báo SMS ngân hàng", tone: "income" };
    }
    if (/^\d[\d.,kKmMtr\s]*[+\-*/]\s*\d/.test(norm)) {
      return { icon: "🧮", label: "Phép tính nhanh offline", tone: "primary" };
    }
    if (/\b(bao gio het tien|du bao cuoi thang|de xuat ngan sach)\b/.test(norm)) {
      return { icon: "🔮", label: "Dự báo tài chính (từ dữ liệu thật)", tone: "warning" };
    }
    if (/\b(trung|lien tiep|bat thuong|chua phan loai)\b/.test(norm)) {
      return { icon: "🛡️", label: "Rà soát bất thường & trùng lặp", tone: "warning" };
    }
    if (/\b(so sanh 3 thang|tai sao tang|ty le tiet kiem|ngay nao trong tuan|khung gio)\b/.test(norm)) {
      return { icon: "📊", label: "Phân tích biểu đồ offline", tone: "primary" };
    }
    if (/^(?:tim|kiem|tra cuu|loc)\b/.test(norm) || /\b(?:tren|duoi|tu\s+\d)\b/.test(norm)) {
      return { icon: "🔍", label: "Tìm kiếm / lọc giao dịch thông minh", tone: "primary" };
    }
    if (/\b(ton bao nhieu|tieu bao nhieu|tong chi|chi tieu|so du|cac vi)\b/.test(norm)) {
      return { icon: "📈", label: "Truy vấn số liệu thật", tone: "income" };
    }
    if (/\b(\d+\s*(?:k|nghin|ngan|tr|trieu|m|cu|chai)|\d{4,})\b/.test(norm)) {
      const isInc = /\b(thu|luong|thuong|nhan tien|ban hang|lai)\b/.test(norm);
      const isTransfer = /\bchuyen\b/.test(norm);
      const walletMatch = raw.match(/@([^\s,;]+)/);
      let amtText = "";
      if (window.FinMasterChatbotV4?.parseAmountWithUnit) {
        const a = window.FinMasterChatbotV4.parseAmountWithUnit(raw);
        if (a > 0) amtText = ` · ${fmtMoney(a)}`;
      }
      return {
        icon: isTransfer ? "⇄" : isInc ? "↙️" : "💸",
        label: `${isTransfer ? "Chuyển ví" : isInc ? "Thu nhập" : "Chi tiêu"}${amtText}${walletMatch ? ` · @${walletMatch[1]}` : ""}`,
        tone: isTransfer ? "primary" : isInc ? "income" : "expense",
      };
    }
    return null;
  }

  function updateLivePreview(which, value) {
    const id = which === "modal" ? "smartChatModalLivePreview" : "smartChatPopoverLivePreview";
    const el = document.getElementById(id);
    if (!el) return;
    const p = buildLiveIntentPreview(value);
    if (!p) {
      el.style.display = "none";
      el.innerHTML = "";
      return;
    }
    el.style.display = "flex";
    el.innerHTML = `<span class="cbv5-preview-pill tone-${escHtml(p.tone)}"><span>${p.icon}</span><span>${escHtml(p.label)}</span></span>`;
  }

  function syncComposerMicSend(which, value) {
    const hasText = String(value || "").trim().length > 0;
    const sendBtn = document.getElementById(which === "modal" ? "smartChatModalSendBtn" : "smartChatPopoverSendBtn");
    const voiceBtn = document.getElementById(which === "modal" ? "smartChatModalVoiceBtn" : "smartChatPopoverVoiceBtn");
    if (sendBtn) sendBtn.classList.toggle("is-compact-hidden", !hasText);
    if (voiceBtn) voiceBtn.classList.toggle("is-primary-mic", !hasText);
  }

  /* ------------------------------------------------------------------------
     4. INTERACTIVE DONUT SVG, COMPARE DELTA & COLLAPSIBLE TX ROWS
     ------------------------------------------------------------------------ */
  function renderDonutSvgHtml(donut, msgId) {
    if (!donut || !Array.isArray(donut.slices) || !donut.slices.length) return "";
    const total = Math.max(1, Number(donut.total) || donut.slices.reduce((s, x) => s + (Number(x.value) || 0), 0));
    const r = 42;
    const circ = 2 * Math.PI * r;
    let offset = 0;
    const arcs = donut.slices.map((sl, idx) => {
      const val = Math.max(0, Number(sl.value) || 0);
      const frac = val / total;
      const dash = Math.max(1.5, frac * circ);
      const color = sl.color || DONUT_PALETTE[idx % DONUT_PALETTE.length];
      const svgArc = `<circle class="cbv5-donut-arc" data-idx="${idx}" cx="56" cy="56" r="${r}" fill="none" stroke="${escHtml(color)}" stroke-width="14" stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" style="--cbv5-final-offset:${(-offset).toFixed(2)};--cbv5-circ:${circ.toFixed(2)}" onclick="event.stopPropagation();FinMasterChatbotV5.selectDonutSlice('${escHtml(msgId)}',${idx})"></circle>`;
      offset += dash;
      return svgArc;
    }).join("");
    const top = donut.slices[0];
    const legend = donut.slices.map((sl, idx) => {
      const color = sl.color || DONUT_PALETTE[idx % DONUT_PALETTE.length];
      const pct = Math.round(((Number(sl.value) || 0) / total) * 100);
      return `<button type="button" class="cbv5-donut-leg-item ${idx === 0 ? "is-active" : ""}" data-idx="${idx}" onclick="event.stopPropagation();FinMasterChatbotV5.selectDonutSlice('${escHtml(msgId)}',${idx})">
        <span class="cbv5-donut-dot" style="background:${escHtml(color)}"></span>
        <span class="cbv5-donut-leg-name">${escHtml(sl.label)}</span>
        <strong class="cbv5-donut-leg-val">${pct}%</strong>
      </button>`;
    }).join("");
    return `<div class="cbv5-donut-card" data-donut-msg="${escHtml(msgId)}" data-slices="${escHtml(JSON.stringify(donut.slices))}" data-total="${total}">
      <div class="cbv5-donut-svg-wrap">
        <svg viewBox="0 0 112 112" class="cbv5-donut-svg">${arcs}</svg>
        <div class="cbv5-donut-center">
          <div class="cbv5-donut-c-label">${escHtml(top.label)}</div>
          <div class="cbv5-donut-c-val">${Math.round((Number(top.value) / total) * 100)}%</div>
          <div class="cbv5-donut-c-amt">${fmtMoney(top.value)}</div>
        </div>
      </div>
      <div class="cbv5-donut-legend">${legend}</div>
    </div>`;
  }

  function selectDonutSlice(msgId, idx) {
    document.querySelectorAll(`.cbv5-donut-card[data-donut-msg="${msgId}"]`).forEach((card) => {
      let slices = [];
      try { slices = JSON.parse(card.dataset.slices || "[]"); } catch {}
      const total = Math.max(1, Number(card.dataset.total) || 1);
      const sl = slices[idx];
      if (!sl) return;
      card.querySelectorAll(".cbv5-donut-leg-item").forEach((b) => b.classList.toggle("is-active", Number(b.dataset.idx) === idx));
      card.querySelectorAll(".cbv5-donut-arc").forEach((a) => a.classList.toggle("is-active", Number(a.dataset.idx) === idx));
      const cLbl = card.querySelector(".cbv5-donut-c-label");
      const cVal = card.querySelector(".cbv5-donut-c-val");
      const cAmt = card.querySelector(".cbv5-donut-c-amt");
      if (cLbl) cLbl.textContent = sl.label;
      if (cVal) cVal.textContent = `${Math.round(((Number(sl.value) || 0) / total) * 100)}%`;
      if (cAmt) cAmt.textContent = fmtMoney(sl.value);
    });
    triggerHaptic(6);
  }

  function renderCompareDeltaHtml(deltas) {
    if (!Array.isArray(deltas) || !deltas.length) return "";
    const maxV = Math.max(...deltas.map((d) => Math.max(Number(d.cur) || 0, Number(d.prev) || 0)), 1);
    return `<div class="cbv5-delta-card">
      ${deltas.slice(0, 4).map((d) => {
        const curPct = Math.round(((Number(d.cur) || 0) / maxV) * 100);
        const prevPct = Math.round(((Number(d.prev) || 0) / maxV) * 100);
        const diff = (Number(d.cur) || 0) - (Number(d.prev) || 0);
        const up = diff >= 0;
        return `<div class="cbv5-delta-row">
          <div class="cbv5-delta-head">
            <span>${escHtml(d.label)}</span>
            <strong class="tone-${up ? "expense" : "income"}">${up ? "▲" : "▼"} ${up ? "+" : ""}${fmtMoney(diff)}</strong>
          </div>
          <div class="cbv5-delta-bars">
            <span class="cbv5-delta-bar is-prev" style="--cbv5-pct:${Math.max(4, prevPct)}%" title="Trước"></span>
            <span class="cbv5-delta-bar is-cur ${up ? "is-up" : "is-down"}" style="--cbv5-pct:${Math.max(4, curPct)}%" title="Nay"></span>
          </div>
        </div>`;
      }).join("")}
    </div>`;
  }

  function renderCardsV2Html(cards, msgId) {
    if (!Array.isArray(cards) || !cards.length) return "";
    return cards.map((c, ci) => {
      const rows = Array.isArray(c.rows) ? c.rows : [];
      const hasOverflow = rows.length > 3;
      const bodyRows = rows.map((r, ri) => {
        const isClickable = Boolean(r.txId);
        const extraCls = ri >= 3 ? "cbv5-row-extra is-hidden" : "";
        const clickAttr = isClickable
          ? `onclick="event.stopPropagation();FinMasterChatbotV5.openTxById('${escHtml(r.txId)}')"`
          : "";
        return `<div class="smart-chat-card-row ${isClickable ? "is-clickable" : ""} ${extraCls}" data-card="${escHtml(msgId)}_${ci}" ${clickAttr}>
          <span>${isClickable ? "↗ " : ""}${escHtml(r.label)}</span>
          <strong class="tone-${escHtml(r.tone || "primary")}">${escHtml(r.value)}</strong>
        </div>`;
      }).join("");
      const toggleBtn = hasOverflow
        ? `<button type="button" class="cbv5-expand-rows-btn" data-card="${escHtml(msgId)}_${ci}" data-more="${rows.length - 3}" onclick="event.stopPropagation();FinMasterChatbotV5.toggleCardRows(this)">Xem thêm ${rows.length - 3} mục ▾</button>`
        : "";
      return `<div class="smart-chat-card-box">
        <div class="smart-chat-card-title">${escHtml(c.title)}</div>
        ${bodyRows}
        ${toggleBtn}
      </div>`;
    }).join("");
  }

  function toggleCardRows(btn) {
    const key = btn?.dataset?.card;
    if (!key) return;
    const expanded = btn.classList.toggle("is-expanded");
    document.querySelectorAll(`.cbv5-row-extra[data-card="${key}"]`).forEach((el) => {
      el.classList.toggle("is-hidden", !expanded);
    });
    btn.textContent = expanded ? "Thu gọn ▴" : `Xem thêm ${btn.dataset.more || ""} mục ▾`;
  }

  function openTxById(txId) {
    if (!txId || typeof State === "undefined") return;
    const tx = (State.transactions || []).find((t) => t.id === txId);
    if (!tx) return;
    if (typeof closeSmartChatbotPopover === "function") closeSmartChatbotPopover();
    if (typeof closeModalSmooth === "function") closeModalSmooth("smartChatbotModal");
    if (typeof openTxDetailModal === "function") openTxDetailModal(tx);
    else if (typeof openTxDetailModalById === "function") openTxDetailModalById(txId);
  }

  /* ------------------------------------------------------------------------
     5. ACTIONABLE CARDS (Apply Budgets, Trash Duplicates, Quick Categorize)
     ------------------------------------------------------------------------ */
  async function applyBudgetSuggestions(recs) {
    if (!Array.isArray(recs) || !recs.length || typeof State === "undefined") return false;
    if (!State.categoryBudgets) State.categoryBudgets = {};
    _lastBudgetSnapshot = { ...State.categoryBudgets };
    for (const r of recs) {
      if (!r.categoryId || !(Number(r.suggested) > 0)) continue;
      State.categoryBudgets[r.categoryId] = Math.round(Number(r.suggested));
      if (typeof DB !== "undefined" && DB.put) {
        try { await DB.put("category_budgets", { categoryId: r.categoryId, amount: Math.round(Number(r.suggested)) }); } catch {}
      }
    }
    if (typeof renderCategoryBudgetsList === "function") renderCategoryBudgetsList();
    if (typeof renderAllScreens === "function") renderAllScreens();
    if (typeof window.pushSmartChatBotPayload === "function") {
      window.pushSmartChatBotPayload({
        role: "bot",
        badge: "✅ Đã áp dụng hạn mức",
        text: `Đã cập nhật **${recs.length} hạn mức danh mục** theo đề xuất 3 tháng.`,
        actions: [{ label: "↩️ Hoàn tác hạn mức", type: "v5_undo_budgets" }, { label: "🎯 Mở Ngân sách", type: "nav", target: "budgets" }],
      });
    }
    triggerHaptic(12);
    return true;
  }

  async function undoAppliedBudgets() {
    if (!_lastBudgetSnapshot || typeof State === "undefined") return false;
    State.categoryBudgets = { ..._lastBudgetSnapshot };
    if (typeof DB !== "undefined" && DB.put) {
      for (const [cid, amt] of Object.entries(State.categoryBudgets)) {
        try { await DB.put("category_budgets", { categoryId: cid, amount: amt }); } catch {}
      }
    }
    _lastBudgetSnapshot = null;
    if (typeof renderCategoryBudgetsList === "function") renderCategoryBudgetsList();
    if (typeof renderAllScreens === "function") renderAllScreens();
    notifyToast("Đã hoàn tác hạn mức danh mục");
    return true;
  }

  async function trashDuplicateTxs(txIds) {
    if (!Array.isArray(txIds) || !txIds.length || typeof State === "undefined") return 0;
    const trashed = [];
    for (const id of txIds) {
      const tx = (State.transactions || []).find((t) => t.id === id);
      if (!tx) continue;
      if (typeof window.moveEntityToTrash === "function") {
        const res = await window.moveEntityToTrash("transaction", tx);
        if (res) trashed.push(res.id);
      } else {
        tx.deleted = true;
        if (typeof DB !== "undefined" && DB.put) await DB.put("transactions", tx);
        trashed.push(id);
      }
      State.transactions = (State.transactions || []).filter((t) => t.id !== id);
    }
    _lastTrashedItems = trashed;
    if (typeof renderAllScreens === "function") renderAllScreens();
    if (typeof window.pushSmartChatBotPayload === "function") {
      window.pushSmartChatBotPayload({
        role: "bot",
        badge: `🧹 Đã dọn ${trashed.length} bản trùng`,
        text: `Đã chuyển **${trashed.length} giao dịch trùng** vào **Thùng rác 30 ngày**. Bạn vẫn có thể khôi phục bất kỳ lúc nào.`,
        actions: [{ label: "↩️ Khôi phục lại", type: "v5_restore_dups" }],
      });
    }
    triggerHaptic(14);
    return trashed.length;
  }

  async function restoreTrashedDuplicates() {
    if (!Array.isArray(_lastTrashedItems) || !_lastTrashedItems.length) return 0;
    let count = 0;
    for (const trashId of _lastTrashedItems) {
      if (typeof window.restoreTrashItem === "function") {
        const ok = await window.restoreTrashItem(trashId);
        if (ok) count++;
      }
    }
    _lastTrashedItems = null;
    if (typeof renderAllScreens === "function") renderAllScreens();
    notifyToast(`Đã khôi phục ${count} giao dịch`);
    return count;
  }

  async function quickAssignCategory(txId, catId) {
    if (!txId || !catId || typeof State === "undefined") return false;
    const tx = (State.transactions || []).find((t) => t.id === txId);
    const cat = (State.categories || []).find((c) => c.id === catId);
    if (!tx || !cat) return false;
    tx.categoryId = catId;
    tx.updatedAt = Date.now();
    if (typeof DB !== "undefined" && DB.put) {
      try { await DB.put("transactions", tx); } catch {}
    }
    if (typeof renderAllScreens === "function") renderAllScreens();
    notifyToast(`Đã gắn "${cat.name}" cho khoản ${fmtMoney(tx.amount)}`);
    triggerHaptic(10);
    return true;
  }

  /* ------------------------------------------------------------------------
     6. OFFLINE PNG CARD EXPORT & VIETNAMESE TTS
     ------------------------------------------------------------------------ */
  function exportChatCardPng(msgId) {
    const tid = getActiveThreadId();
    const msg = loadHistoryForThread(tid).find((m) => m.id === msgId)
      || getAllPinnedAcrossThreads().find((m) => m.id === msgId);
    if (!msg) return false;
    try {
      const canvas = document.createElement("canvas");
      const W = 720;
      const bars = Array.isArray(msg.bars) ? msg.bars.slice(0, 6) : [];
      const rows = (msg.cards?.[0]?.rows || []).slice(0, 6);
      const H = 260 + bars.length * 44 + rows.length * 36;
      canvas.width = W;
      canvas.height = Math.max(360, H);
      const ctx = canvas.getContext("2d");
      if (!ctx) return false;

      const grad = ctx.createLinearGradient(0, 0, W, canvas.height);
      grad.addColorStop(0, "#0f3d36");
      grad.addColorStop(1, "#0b2421");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, canvas.height);

      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.fillRect(28, 28, W - 56, canvas.height - 56);

      ctx.fillStyle = "#5eead4";
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.fillText(msg.badge || "FINMASTER REPORT", 54, 76);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "600 22px system-ui, sans-serif";
      const plain = String(msg.text || "").replace(/\*\*/g, "").replace(/\*/g, "");
      const words = plain.split(/\s+/);
      let line = "";
      let y = 118;
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > W - 108) {
          ctx.fillText(line, 54, y);
          line = w;
          y += 30;
          if (y > 220) break;
        } else {
          line = test;
        }
      }
      if (line && y <= 220) {
        ctx.fillText(line, 54, y);
        y += 38;
      }

      bars.forEach((b) => {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "600 17px system-ui, sans-serif";
        ctx.fillText(b.label, 54, y);
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "right";
        ctx.fillText(b.valueText || `${b.pct}%`, W - 54, y);
        ctx.textAlign = "left";
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.fillRect(54, y + 8, W - 108, 12);
        ctx.fillStyle = b.tone === "expense" ? "#f87171" : "#34d399";
        ctx.fillRect(54, y + 8, Math.max(12, ((W - 108) * Math.min(100, Number(b.pct) || 0)) / 100), 12);
        y += 44;
      });

      rows.forEach((r) => {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "500 17px system-ui, sans-serif";
        ctx.fillText(String(r.label || "").slice(0, 34), 54, y);
        ctx.fillStyle = r.tone === "expense" ? "#fca5a5" : r.tone === "income" ? "#6ee7b7" : "#f8fafc";
        ctx.font = "bold 17px system-ui, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(String(r.value || ""), W - 54, y);
        ctx.textAlign = "left";
        y += 36;
      });

      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.font = "500 14px system-ui, sans-serif";
      ctx.fillText(`FinMaster Offline Assistant · ${new Date().toLocaleDateString("vi-VN")}`, 54, canvas.height - 44);

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `finmaster-chat-${Date.now()}.png`;
      a.click();
      notifyToast("Đã xuất thẻ báo cáo PNG!");
      return true;
    } catch {
      notifyToast("Trình duyệt không hỗ trợ xuất PNG tại đây.");
      return false;
    }
  }

  function stopChatSpeech() {
    _speakingMsgId = null;
    try {
      if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
    } catch {}
    document.querySelectorAll(".cbv5-tts-btn.is-speaking").forEach((b) => {
      b.classList.remove("is-speaking");
      b.textContent = "🔊 Đọc";
    });
  }

  function speakChatMessage(msgId) {
    if (_speakingMsgId === msgId) {
      stopChatSpeech();
      return false;
    }
    if (typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      notifyToast("Thiết bị chưa hỗ trợ đọc giọng nói offline.");
      return false;
    }
    const msg = loadHistoryForThread(getActiveThreadId()).find((m) => m.id === msgId)
      || getAllPinnedAcrossThreads().find((m) => m.id === msgId);
    if (!msg) return false;
    stopChatSpeech();
    const clean = String(msg.text || "").replace(/\*\*/g, "").replace(/\*/g, "").replace(/₫/g, " đồng");
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = "vi-VN";
    u.rate = 1.04;
    _speakingMsgId = msgId;
    u.onend = () => stopChatSpeech();
    u.onerror = () => stopChatSpeech();
    window.speechSynthesis.speak(u);
    document.querySelectorAll(`.cbv5-tts-btn[data-msg="${msgId}"]`).forEach((b) => {
      b.classList.add("is-speaking");
      b.textContent = "⏹ Dừng";
    });
    return true;
  }

  /* ------------------------------------------------------------------------
     7. PROACTIVE NUDGE, DAY DIVIDERS & V5 TABS / THREAD RAIL UI
     ------------------------------------------------------------------------ */
  function computeProactiveNudge() {
    if (typeof State === "undefined") return { count: 0, label: "", prompt: "" };
    const alerts = [];
    const txs = window.FinMasterChatbotV4?.getCleanTransactions
      ? window.FinMasterChatbotV4.getCleanTransactions()
      : (State.transactions || []);
    const seen = new Set();
    let dupCount = 0;
    for (const t of txs) {
      const k = `${t.type}|${Math.round(Number(t.amount) || 0)}|${t.date || ""}|${normVn(t.note || "")}`;
      if (seen.has(k)) dupCount++;
      else seen.add(k);
    }
    if (dupCount > 0) alerts.push({ label: `${dupCount} khoản nghi trùng`, prompt: "Tìm giao dịch trùng" });

    const today = new Date();
    const dueSoon = (State.installments || []).filter((it) => {
      if (!it || (Number(it.paidMonths) || 0) >= (Number(it.totalMonths) || 0)) return false;
      const dueDay = Number(it.dueDay) || 1;
      const diff = dueDay - today.getDate();
      return diff >= 0 && diff <= 3;
    });
    if (dueSoon.length) alerts.push({ label: `${dueSoon.length} kỳ trả góp sắp đến`, prompt: "Trả góp tháng này tới hạn chưa?" });

    const overdueLoans = (State.loans || []).filter((l) => !l.settled && l.dueDate && l.dueDate < today.toISOString().slice(0, 10));
    if (overdueLoans.length) alerts.push({ label: `${overdueLoans.length} khoản nợ quá hạn`, prompt: "Ai đang nợ mình?" });

    return {
      count: alerts.length,
      label: alerts[0]?.label || "",
      prompt: alerts[0]?.prompt || "",
    };
  }

  function dayLabelFromTs(ts) {
    const dt = new Date(Number(ts) || Date.now());
    const now = new Date();
    const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    if (sameDay(dt, now)) return "Hôm nay";
    const yest = new Date(now);
    yest.setDate(now.getDate() - 1);
    if (sameDay(dt, yest)) return "Hôm qua";
    return `${String(dt.getDate()).padStart(2, "0")}/${String(dt.getMonth() + 1).padStart(2, "0")}/${dt.getFullYear()}`;
  }

  function formatShortTime(ts) {
    const dt = new Date(Number(ts) || Date.now());
    return `${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`;
  }

  function shouldMarkAnimate(msgId) {
    if (!msgId) return false;
    if (_renderedMsgIds.has(msgId)) return false;
    _renderedMsgIds.add(msgId);
    return true;
  }

  function setModalTabMode(mode) {
    if (!["chat", "commands", "pinned"].includes(mode)) return;
    _activeTabMode = mode;
    triggerHaptic(6);
    syncV5ShellUi();
  }

  function renderCommandsTab() {
    const host = document.getElementById("smartChatCommandsPane");
    if (!host) return;
    const macros = loadMacros();
    const macroRows = macros.length
      ? macros.map((m) => `<div class="cbv5-macro-row">
          <button type="button" class="cbv5-macro-run" data-prompt="${escHtml(m.label)}" onclick="FinMasterChatbotV5.runQuickPrompt(this.dataset.prompt)">
            <strong>${escHtml(m.label)}</strong>
            <span>→ ${escHtml(m.expansion)}</span>
          </button>
          <button type="button" class="cbv5-macro-del" onclick="FinMasterChatbotV5.removeMacro('${escHtml(m.alias)}')" title="Xóa">✕</button>
        </div>`).join("")
      : `<div class="cbv5-empty-mini">Chưa có macro nào. Tạo 1 từ viết tắt bên trên để ghi chi trong 1 chạm!</div>`;

    const groupsHtml = QUICK_CMD_GROUPS.map((g) => `<div class="cbv5-cmd-group">
      <div class="cbv5-cmd-title">${escHtml(g.title)}</div>
      <div class="cbv5-cmd-grid">
        ${g.items.map((it) => `<button type="button" class="cbv5-cmd-chip" data-prompt="${escHtml(it.prompt)}" onclick="FinMasterChatbotV5.runQuickPrompt(this.dataset.prompt)">${escHtml(it.label)}</button>`).join("")}
      </div>
    </div>`).join("");

    host.innerHTML = `<div class="cbv5-macro-box">
      <div class="cbv5-cmd-title">⚡ Macro cá nhân (Offline)</div>
      <form class="cbv5-macro-form" onsubmit="event.preventDefault();FinMasterChatbotV5.submitMacroForm()">
        <input id="cbv5MacroAliasInp" type="text" placeholder="Từ tắt (vd: sáng)" maxlength="24" />
        <input id="cbv5MacroExpInp" type="text" placeholder="Nội dung (vd: Bún bò 45k)" />
        <button type="submit">Lưu</button>
      </form>
      <div class="cbv5-macro-list">${macroRows}</div>
    </div>${groupsHtml}`;
  }

  function submitMacroForm() {
    const a = document.getElementById("cbv5MacroAliasInp");
    const e = document.getElementById("cbv5MacroExpInp");
    if (!a || !e) return;
    if (!a.value.trim() || !e.value.trim()) {
      notifyToast("Nhập đủ từ tắt và nội dung nhé");
      return;
    }
    addMacro(a.value, e.value);
    a.value = "";
    e.value = "";
    notifyToast("Đã lưu Macro mới!");
  }

  function renderPinnedTab() {
    const host = document.getElementById("smartChatPinnedPane");
    if (!host) return;
    const pinned = getAllPinnedAcrossThreads();
    if (!pinned.length) {
      host.innerHTML = `<div class="cbv5-empty-state">
        <div style="font-size:1.5rem">📌</div>
        <div>Chưa có báo cáo nào được ghim.</div>
        <div style="font-size:0.72rem;opacity:0.72">Chạm <strong>Ghim</strong> ở bất kỳ thẻ thống kê nào để lưu tại đây.</div>
      </div>`;
      return;
    }
    host.innerHTML = pinned.map((m) => `<div class="cbv5-pinned-card">
      <div class="cbv5-pinned-head">
        <span class="smart-chat-badge">${escHtml(m._threadName)} · ${escHtml(m.badge || "Ghim")}</span>
        <button type="button" class="cbv5-macro-del" onclick="FinMasterChatbotV5.unpinMessage('${escHtml(m.id)}','${escHtml(m._threadId)}')" title="Bỏ ghim">✕</button>
      </div>
      <div class="cbv5-pinned-body">${escHtml(String(m.text || "").replace(/\*\*/g, ""))}</div>
      <div class="cbv5-pinned-actions">
        <button type="button" class="smart-chat-action-pill" onclick="FinMasterChatbotV5.exportChatCardPng('${escHtml(m.id)}')">🖼️ Xuất PNG</button>
        <button type="button" class="smart-chat-action-pill" onclick="FinMasterChatbotV5.speakChatMessage('${escHtml(m.id)}')">🔊 Đọc</button>
        <button type="button" class="smart-chat-action-pill" onclick="FinMasterChatbotV5.switchThread('${escHtml(m._threadId)}')">↗ Mở luồng</button>
      </div>
    </div>`).join("");
  }

  function unpinMessage(msgId, threadId) {
    const list = loadHistoryForThread(threadId);
    const hit = list.find((m) => m.id === msgId);
    if (!hit) return;
    hit.pinned = false;
    saveHistoryForThread(threadId, list);
    renderPinnedTab();
    if (typeof window.renderSmartChatbotUi === "function") window.renderSmartChatbotUi();
  }

  function runQuickPrompt(prompt) {
    if (!prompt) return;
    _activeTabMode = "chat";
    syncV5ShellUi();
    if (typeof window.handleSmartChatbotSubmit === "function") {
      window.handleSmartChatbotSubmit(prompt, "quickcmd");
    }
  }

  function renderThreadRail() {
    const rail = document.getElementById("smartChatThreadRail");
    if (!rail) return;
    const threads = loadThreads();
    const activeId = getActiveThreadId();
    rail.innerHTML = threads.map((t) => `<div class="cbv5-thread-pill ${t.id === activeId ? "is-active" : ""}">
      <button type="button" class="cbv5-thread-btn" onclick="FinMasterChatbotV5.switchThread('${escHtml(t.id)}')">
        <span>${escHtml(t.icon || "💬")}</span>
        <span>${escHtml(t.name)}</span>
      </button>
      ${t.fixed ? "" : `<button type="button" class="cbv5-thread-x" onclick="event.stopPropagation();FinMasterChatbotV5.deleteThread('${escHtml(t.id)}')" title="Xóa luồng">×</button>`}
    </div>`).join("") + `<button type="button" class="cbv5-thread-add" onclick="FinMasterChatbotV5.promptNewThread()" title="Tạo luồng mới">＋</button>`;
  }

  function promptNewThread() {
    const name = typeof prompt === "function" ? prompt("Tên luồng trò chuyện mới (vd: Du lịch Đà Lạt):") : "";
    if (name && name.trim()) createThread(name.trim());
  }

  function syncV5ShellUi() {
    renderThreadRail();
    const modal = document.getElementById("smartChatbotModal");
    if (modal) {
      modal.querySelectorAll(".cbv5-tab-btn").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.tab === _activeTabMode);
      });
      const sheetBody = modal.querySelector(".smart-chat-sheet-body");
      const threadRail = document.getElementById("smartChatThreadRail");
      const cmdPane = document.getElementById("smartChatCommandsPane");
      const pinPane = document.getElementById("smartChatPinnedPane");
      const pinStrip = document.getElementById("smartChatModalPinnedStrip");
      const footer = modal.querySelector(".smart-chat-sheet-footer");
      if (threadRail) threadRail.style.display = _activeTabMode === "chat" ? "flex" : "none";
      if (sheetBody) sheetBody.style.display = _activeTabMode === "chat" ? "" : "none";
      if (pinStrip) pinStrip.style.display = _activeTabMode === "chat" && pinStrip.innerHTML.trim() ? "flex" : "none";
      if (footer) footer.style.display = _activeTabMode === "chat" ? "" : "none";
      if (cmdPane) {
        cmdPane.style.display = _activeTabMode === "commands" ? "block" : "none";
        if (_activeTabMode === "commands") renderCommandsTab();
      }
      if (pinPane) {
        pinPane.style.display = _activeTabMode === "pinned" ? "block" : "none";
        if (_activeTabMode === "pinned") renderPinnedTab();
      }
    }

    const nudge = computeProactiveNudge();
    const fab = document.getElementById("smartChatFabBtn");
    if (fab) {
      let badge = fab.querySelector(".cbv5-fab-nudge-dot");
      if (nudge.count > 0) {
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "cbv5-fab-nudge-dot";
          fab.appendChild(badge);
        }
        badge.textContent = String(nudge.count);
        badge.title = nudge.label;
      } else if (badge) {
        badge.remove();
      }
    }

    bindSmartScrollListeners();
    bindSwipeToActGestures();
    bindSheetSnapToggle();
  }

  /* ------------------------------------------------------------------------
     8. SMART SCROLL LOCK, SWIPE-TO-ACT & 2-SNAP SHEET
     ------------------------------------------------------------------------ */
  function getScroller(which) {
    if (which === "popover") return document.getElementById("smartChatPopoverMessages");
    return document.querySelector("#smartChatbotModal .smart-chat-sheet-body");
  }

  function updateScrollBtn(which) {
    const btn = document.getElementById(which === "modal" ? "smartChatModalScrollBtn" : "smartChatPopoverScrollBtn");
    if (!btn) return;
    const st = _smartLockState[which];
    if (st.pinnedUp) {
      btn.classList.add("is-visible");
      const badge = btn.querySelector(".cbv5-scroll-unread");
      if (badge) {
        badge.style.display = st.unread > 0 ? "inline-flex" : "none";
        badge.textContent = st.unread > 9 ? "9+" : String(st.unread);
      }
    } else {
      btn.classList.remove("is-visible");
    }
  }

  function bindSmartScrollListeners() {
    if (_scrollLockBound) return;
    const modalScroller = getScroller("modal");
    const popScroller = getScroller("popover");
    if (!modalScroller && !popScroller) return;
    _scrollLockBound = true;
    [["modal", modalScroller], ["popover", popScroller]].forEach(([which, el]) => {
      if (!el) return;
      el.addEventListener("scroll", () => {
        const gap = el.scrollHeight - el.scrollTop - el.clientHeight;
        const isUp = gap > 110;
        _smartLockState[which].pinnedUp = isUp;
        if (!isUp) _smartLockState[which].unread = 0;
        updateScrollBtn(which);
      }, { passive: true });
    });
  }

  function shouldAutoScroll(which, force = false) {
    if (force) {
      _smartLockState[which].pinnedUp = false;
      _smartLockState[which].unread = 0;
      updateScrollBtn(which);
      return true;
    }
    if (_smartLockState[which].pinnedUp) {
      _smartLockState[which].unread++;
      updateScrollBtn(which);
      return false;
    }
    return true;
  }

  function jumpToLatest(which) {
    const sc = getScroller(which);
    _smartLockState[which].pinnedUp = false;
    _smartLockState[which].unread = 0;
    updateScrollBtn(which);
    if (sc) {
      try {
        sc.scrollTo({ top: sc.scrollHeight, behavior: "smooth" });
      } catch {
        sc.scrollTop = sc.scrollHeight;
      }
    }
    triggerHaptic(6);
  }

  function bindSwipeToActGestures() {
    if (_swipeBound || typeof document === "undefined") return;
    _swipeBound = true;
    let startX = 0, startY = 0, targetMsg = null;
    document.addEventListener("touchstart", (e) => {
      const msg = e.target?.closest?.(".smart-chat-msg[data-msgid]");
      if (!msg || e.target.closest("button, input, svg")) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      targetMsg = msg;
    }, { passive: true });
    document.addEventListener("touchmove", (e) => {
      if (!targetMsg) return;
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
        targetMsg.style.transform = "";
        targetMsg = null;
        return;
      }
      const isUser = targetMsg.classList.contains("is-user");
      if ((isUser && dx > 12) || (!isUser && dx < -12)) {
        const clamped = Math.max(-68, Math.min(68, dx * 0.65));
        targetMsg.style.transform = `translateX(${clamped}px)`;
      }
    }, { passive: true });
    document.addEventListener("touchend", (e) => {
      if (!targetMsg) return;
      const el = targetMsg;
      targetMsg = null;
      const dx = (e.changedTouches?.[0]?.clientX || startX) - startX;
      el.style.transform = "";
      const msgId = el.dataset.msgid;
      if (!msgId || msgId === "welcome_full") return;
      const isUser = el.classList.contains("is-user");
      if (isUser && dx > 54) {
        const msg = loadHistoryForThread(getActiveThreadId()).find((m) => m.id === msgId);
        const inp = document.getElementById(
          document.getElementById("smartChatbotModal")?.classList?.contains("active")
            ? "smartChatModalInput"
            : "smartChatPopoverInput",
        );
        if (msg && inp) {
          inp.value = msg.text || "";
          inp.focus();
          updateLivePreview(inp.id.includes("Modal") ? "modal" : "popover", inp.value);
          syncComposerMicSend(inp.id.includes("Modal") ? "modal" : "popover", inp.value);
          notifyToast("Đã đưa tin nhắn vào ô nhập để sửa lại");
          triggerHaptic(10);
        }
      } else if (!isUser && dx < -54 && typeof window.togglePinChatMessage === "function") {
        window.togglePinChatMessage(msgId);
        triggerHaptic(10);
      }
    }, { passive: true });
  }

  function toggleSheetSnap(forceSnap) {
    const sheet = document.querySelector("#smartChatbotModal .smart-chatbot-sheet");
    if (!sheet) return;
    _sheetSnap = forceSnap || (_sheetSnap === "half" ? "full" : "half");
    sheet.classList.toggle("cbv5-sheet-half", _sheetSnap === "half");
    sheet.classList.toggle("cbv5-sheet-full", _sheetSnap === "full");
    triggerHaptic(8);
  }

  function bindSheetSnapToggle() {
    if (_snapBound) return;
    const handle = document.querySelector("#smartChatbotModal .sheet-handle-bar, #smartChatbotModal .sheet-handle, #smartChatbotModal .sheet-drag-handle");
    if (!handle) return;
    _snapBound = true;
    handle.style.cursor = "ns-resize";
    handle.title = "Chạm để thu nửa màn hình / mở rộng";
    handle.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleSheetSnap();
    });
  }

  window.FinMasterChatbotV5 = {
    loadThreads,
    getActiveThreadId,
    getActiveHistoryKey,
    loadHistoryForThread,
    saveHistoryForThread,
    switchThread,
    createThread,
    deleteThread,
    promptNewThread,
    deleteSingleMessage,
    getAllPinnedAcrossThreads,
    loadMacros,
    addMacro,
    removeMacro,
    expandMacroIfExact,
    tryHandleMacroCommand,
    submitMacroForm,
    buildLiveIntentPreview,
    updateLivePreview,
    syncComposerMicSend,
    renderDonutSvgHtml,
    selectDonutSlice,
    renderCompareDeltaHtml,
    renderCardsV2Html,
    toggleCardRows,
    openTxById,
    applyBudgetSuggestions,
    undoAppliedBudgets,
    trashDuplicateTxs,
    restoreTrashedDuplicates,
    quickAssignCategory,
    exportChatCardPng,
    speakChatMessage,
    stopChatSpeech,
    computeProactiveNudge,
    dayLabelFromTs,
    formatShortTime,
    shouldMarkAnimate,
    setModalTabMode,
    runQuickPrompt,
    unpinMessage,
    syncV5ShellUi,
    shouldAutoScroll,
    jumpToLatest,
    toggleSheetSnap,
    getSheetSnap: () => _sheetSnap,
    getTabMode: () => _activeTabMode,
  };
})();
