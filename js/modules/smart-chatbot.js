/* ==========================================================================
   FINMASTER SMART CHATBOT & 100% OFFLINE INTENT + NLU ENGINE
   - Core Offline Intent Router (<5ms, zero network/API cost, privacy-first)
   - Multi-Turn Slot Filling (asks missing amount/category with quick chips)
   - Context Edit & Undo ("Sửa thành 45k", "Đổi sang ví Momo", "Hoàn tác")
   - Real-Data Queries (Today/Week/Month, Wallets, Loans, Installments, Driver)
   - Cross-Module Actions (Tx, Batch Split, Split Bill, Loans, Driver, Journal)
   - Duplicate/Anomaly In-Chat Confirmation & Pixel Pal Persona Integration
   - Optional Hybrid BYOK (Gemini / OpenAI) Fallback in Settings
   ========================================================================== */
(function () {
  "use strict";

  const CHAT_HISTORY_KEY = "finmaster_smart_chat_history_v1";
  const AI_CONFIG_KEY = "finmaster_smart_chat_ai_config_v1";
  const FAB_POS_KEY = "finmaster_chat_fab_pos_v1";
  const MAX_HISTORY_ITEMS = 60;

  const CONTEXT_SUGGESTIONS = {
    overview: [
      { label: "💸 Hôm nay tiêu mấy?", prompt: "Hôm nay tiêu bao nhiêu rồi?" },
      { label: "🔮 Mua 500k ổn ko?", prompt: "Mua thêm 500k được không?" },
      { label: "👛 Các ví còn mấy?", prompt: "Các ví còn bao nhiêu?" },
      { label: "📊 So sánh tháng trước", prompt: "So sánh tháng này với tháng trước" },
      { label: "☕ Cafe 35k", prompt: "Cà phê 35k" },
      { label: "↩️ Hoàn tác", prompt: "Hoàn tác" },
    ],
    wallets: [
      { label: "👛 Các ví còn mấy?", prompt: "Các ví còn bao nhiêu?" },
      { label: "⇄ Chuyển 500k → Momo", prompt: "Chuyển 500k từ Tiền mặt sang Momo" },
      { label: "🐖 Bỏ ống 500k", prompt: "Bỏ ống 500k" },
      { label: "🎯 Ngân sách tháng", prompt: "Ngân sách tháng này sao rồi?" },
    ],
    transactions: [
      { label: "🔍 Tìm Cafe", prompt: "Tìm giao dịch cafe" },
      { label: "📊 So sánh tháng trước", prompt: "So sánh tháng này với tháng trước" },
      { label: "💸 Hôm nay tiêu mấy?", prompt: "Hôm nay tiêu bao nhiêu rồi?" },
      { label: "☕ Cafe 35k", prompt: "Cà phê 35k" },
      { label: "↩️ Hoàn tác", prompt: "Hoàn tác" },
    ],
    loans: [
      { label: "🤝 Ai đang nợ?", prompt: "Ai đang nợ mình?" },
      { label: "🍽️ Chia bill 600k 3 ng", prompt: "Chia bill lẩu 600k 3 người" },
      { label: "↩️ Hoàn tác", prompt: "Hoàn tác" },
    ],
    driver: [
      { label: "🛵 Chạy xe hôm nay", prompt: "Hôm nay chạy xe được bao nhiêu?" },
      { label: "➕ Cuốc Grab 55k", prompt: "+1 cuốc Grab 55k 4km" },
      { label: "⛽ Đổ xăng 60k", prompt: "Đổ xăng 60k" },
    ],
    installments: [
      { label: "🛍️ Trả góp tháng này", prompt: "Trả góp tháng này tới hạn chưa?" },
      { label: "💳 Đóng kỳ trả góp", prompt: "Đóng kỳ trả góp tháng này" },
      { label: "🔮 Mua thêm 1tr ổn ko?", prompt: "Mua thêm 1tr được không?" },
    ],
    savings: [
      { label: "🐖 Tiến độ tiết kiệm", prompt: "Quỹ tiết kiệm được mấy % rồi?" },
      { label: "💰 Bỏ ống 500k", prompt: "Bỏ ống 500k" },
      { label: "👛 Các ví còn mấy?", prompt: "Các ví còn bao nhiêu?" },
    ],
    budgets: [
      { label: "🎯 Ngân sách tháng", prompt: "Ngân sách tháng này sao rồi?" },
      { label: "🔍 Chi bất thường?", prompt: "Tháng này có khoản nào tăng bất thường không?" },
      { label: "🔮 Hết tháng âm ko?", prompt: "Dự báo dòng tiền 30 ngày" },
      { label: "🔁 Soi định kỳ ẩn", prompt: "Có khoản định kỳ ẩn nào không?" },
      { label: "📊 So sánh tháng trước", prompt: "So sánh tháng này với tháng trước" },
    ],
    recurring: [
      { label: "🔁 Soi định kỳ ẩn", prompt: "Có khoản định kỳ ẩn nào không?" },
      { label: "➕ Tạo định kỳ", prompt: "Định kỳ tiền mạng 220k ngày 15 hàng tháng" },
      { label: "🔮 Dự báo 30 ngày", prompt: "Dự báo dòng tiền 30 ngày" },
    ],
    work: [
      { label: "💼 Đi làm tháng này", prompt: "Tháng này đi làm tiêu hết mấy?" },
      { label: "📊 Cơ cấu chi tháng", prompt: "Cơ cấu chi tháng này" },
      { label: "🍜 Ăn trưa cty 45k", prompt: "Ăn trưa cty 45k" },
    ],
    journal: [
      { label: "🕰️ Ngày này năm trước", prompt: "Ngày này năm trước viết gì?" },
      { label: "😊 Mood 7 ngày", prompt: "Tâm trạng 7 ngày qua sao?" },
      { label: "📝 Ghi nhanh nhật ký", prompt: "Nhật ký Hôm nay làm việc hiệu quả và rất vui" },
    ],
    map: [
      { label: "🔍 Tìm Cafe gần đây", prompt: "Tìm giao dịch cafe" },
      { label: "📊 Danh mục cao nhất", prompt: "Danh mục nào cao nhất?" },
      { label: "💸 Hôm nay tiêu mấy?", prompt: "Hôm nay tiêu bao nhiêu rồi?" },
    ],
    calendar: [
      { label: "📅 So sánh 3 tháng", prompt: "So sánh 3 tháng" },
      { label: "🔮 Dự báo cuối tháng", prompt: "Dự báo cuối tháng" },
      { label: "💸 Hôm nay tiêu mấy?", prompt: "Hôm nay tiêu bao nhiêu rồi?" },
    ],
  };

  function getContextualSuggestions() {
    const tab = (typeof State !== "undefined" && State.activeTab) || "overview";
    return CONTEXT_SUGGESTIONS[tab] || CONTEXT_SUGGESTIONS.overview;
  }

  const _chatRuntime = {
    pendingDraft: null,
    pendingConfirm: null,
    pendingSmsRows: null,
    lastAction: null,
    hasUnread: false,
    isBusy: false,
    isTyping: false,
    popoverTall: false,
    radialOpen: false,
    peekDismissedKey: "",
    peekTimer: null,
    peekPrompt: "",
    searchOpen: false,
    searchQuery: "",
    handsFreeMode: false,
    handsFreeCloseTimer: null,
    acItems: [],
    acIdx: 0,
  };

  function escHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normVn(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, "d")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  function fmtMoney(v) {
    if (typeof State !== "undefined" && State.isBalanceHidden) return "•••••• ₫";
    if (typeof formatVND === "function") return formatVND(v);
    return `${Math.round(Number(v) || 0).toLocaleString("vi-VN")} ₫`;
  }

  function todayStr() {
    if (typeof getTodayString === "function") return getTodayString();
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  function addDaysIso(baseStr, deltaDays) {
    const d = baseStr ? new Date(`${baseStr}T00:00:00`) : new Date();
    d.setDate(d.getDate() + deltaDays);
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  /* ------------------------------------------------------------------------
     CONFIG & HISTORY PERSISTENCE
     ------------------------------------------------------------------------ */
  function getSmartChatbotAiConfig() {
    const defaults = {
      enabled: false,
      provider: "gemini",
      model: "gemini-2.0-flash",
      apiKey: "",
      fabVisible: true,
      digestEnabled: true,
      richContext: true,
    };
    try {
      if (typeof State !== "undefined" && State.settings?.smart_chat_ai_config) {
        return { ...defaults, ...State.settings.smart_chat_ai_config };
      }
      if (typeof localStorage !== "undefined") {
        const raw = localStorage.getItem(AI_CONFIG_KEY);
        if (raw) return { ...defaults, ...JSON.parse(raw) };
      }
    } catch {}
    return defaults;
  }
  window.getSmartChatbotAiConfig = getSmartChatbotAiConfig;

  async function saveSmartChatbotAiConfig(partial) {
    const prev = getSmartChatbotAiConfig();
    const next = { ...prev, ...(partial || {}) };
    next.apiKey = String(next.apiKey || "").trim();
    if (partial?.provider && partial.provider !== prev.provider && !partial.model) {
      next.model = partial.provider === "openai" ? "gpt-4o-mini" : "gemini-2.0-flash";
    }
    if (!next.model) {
      next.model = next.provider === "openai" ? "gpt-4o-mini" : "gemini-2.0-flash";
    }
    if (typeof State !== "undefined") {
      if (!State.settings) State.settings = {};
      State.settings.smart_chat_ai_config = next;
    }
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(next));
      }
    } catch {}
    if (typeof DB !== "undefined" && DB.put) {
      try {
        await DB.put("settings", { key: "smart_chat_ai_config", value: next });
      } catch {}
    }
    syncSmartChatbotModeUi();
    return next;
  }
  window.saveSmartChatbotAiConfig = saveSmartChatbotAiConfig;

  function loadChatHistory() {
    if (window.FinMasterChatbotV5 && typeof window.FinMasterChatbotV5.loadHistoryForThread === "function") {
      return window.FinMasterChatbotV5.loadHistoryForThread(window.FinMasterChatbotV5.getActiveThreadId());
    }
    try {
      if (typeof localStorage !== "undefined") {
        const raw = localStorage.getItem(CHAT_HISTORY_KEY);
        if (raw) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) return arr.slice(-MAX_HISTORY_ITEMS);
        }
      }
    } catch {}
    return [];
  }

  function saveChatHistory(list) {
    if (window.FinMasterChatbotV5 && typeof window.FinMasterChatbotV5.saveHistoryForThread === "function") {
      return window.FinMasterChatbotV5.saveHistoryForThread(window.FinMasterChatbotV5.getActiveThreadId(), list);
    }
    const trimmed = Array.isArray(list) ? list.slice(-MAX_HISTORY_ITEMS) : [];
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(trimmed));
      }
    } catch {}
    return trimmed;
  }

  function getPetContext() {
    if (typeof computePixelPalStatus === "function") {
      try {
        const st = computePixelPalStatus();
        if (st && st.pet) return st;
      } catch {}
    }
    return {
      cfg: { enabled: true, petId: "cat", animate: true },
      pet: { id: "cat", name: "Trợ lý FinMaster", trait: "Offline NLU" },
      mood: "chill",
      moodMeta: { label: "Cân bằng", icon: "☕", badgeTone: "primary" },
      quote: "Nhắn khoản thu chi hoặc hỏi tình hình ví bất kỳ lúc nào!",
      safeDaily: 0,
      todaySpent: 0,
      overdueCount: 0,
    };
  }

  function renderPetAvatarHtml(size = 24) {
    const st = getPetContext();
    if (st.cfg?.enabled && typeof window.renderPixelPalSvg === "function") {
      return `<span class="smart-chat-pet-svg" style="width:${size}px;height:${size}px;display:inline-flex;align-items:center;justify-content:center">${window.renderPixelPalSvg(st.pet.id, st.mood)}</span>`;
    }
    return `<i data-lucide="bot" style="width:${Math.round(size * 0.68)}px;height:${Math.round(size * 0.68)}px"></i>`;
  }

  function pushChatMessage(msg) {
    const history = loadChatHistory();
    const item = {
      id: msg.id || `cmsg_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      role: msg.role === "user" ? "user" : "bot",
      text: String(msg.text || ""),
      badge: msg.badge || "",
      cards: Array.isArray(msg.cards) ? msg.cards : [],
      bars: Array.isArray(msg.bars) ? msg.bars : [],
      donut: msg.donut || null,
      compareDeltas: Array.isArray(msg.compareDeltas) ? msg.compareDeltas : [],
      spark: msg.spark || null,
      gauges: Array.isArray(msg.gauges) ? msg.gauges : [],
      actions: Array.isArray(msg.actions) ? msg.actions : [],
      followups: Array.isArray(msg.followups) ? msg.followups : [],
      pinned: Boolean(msg.pinned),
      ts: msg.ts || Date.now(),
    };
    if (item.role === "bot" && !isAnyChatUiOpen()) {
      _chatRuntime.hasUnread = true;
    }
    history.push(item);
    saveChatHistory(history);
    renderSmartChatbotUi({ forceScroll: item.role === "user" });
    return item;
  }
  window.pushSmartChatBotPayload = pushChatMessage;

  function isAnyChatUiOpen() {
    const pop = document.getElementById("smartChatCornerPopover")?.classList?.contains("active");
    const modal = document.getElementById("smartChatbotModal")?.classList?.contains("active");
    return Boolean(pop || modal);
  }

  function clearSmartChatHistory() {
    _chatRuntime.pendingDraft = null;
    _chatRuntime.pendingConfirm = null;
    _chatRuntime.pendingSmsRows = null;
    _chatRuntime.lastAction = null;
    _chatRuntime.hasUnread = false;
    saveChatHistory([]);
    renderSmartChatbotUi();
    if (typeof showToast === "function") showToast("Đã dọn sạch lịch sử trò chuyện!");
  }
  window.clearSmartChatHistory = clearSmartChatHistory;

  /* ------------------------------------------------------------------------
     INLINE MATH EXPRESSION EVALUATOR
     ------------------------------------------------------------------------ */
  function parseMoneyScalarToken(numStr, unitStr) {
    let n = parseFloat(String(numStr || "0").replace(/,/g, "."));
    const u = normVn(unitStr || "");
    if (u === "k" || u === "nghin" || u === "ngan") n *= 1000;
    else if (["tr", "trieu", "m", "cu", "chai"].includes(u)) n *= 1000000;
    else if (!u && n > 0 && n < 1000) n *= 1000;
    return Math.round(n);
  }

  function evaluateSafeArithmetic(exprStr) {
    if (!exprStr || !/^[\d.+\-*/()\s]+$/.test(exprStr)) return null;
    try {
      const val = Function(`"use strict"; return (${exprStr});`)();
      if (typeof val === "number" && Number.isFinite(val) && val >= 0) {
        return Math.round(val);
      }
    } catch {}
    return null;
  }

  function collapseInlineMathExpressions(raw) {
    let s = String(raw || "");
    if (looksLikeBankSmsText(s)) return s;
    const mathChainRe = /(\d+(?:[.,]\d+)?)\s*(k|tr|triệu|trieu|m)?(?:\s*([+\-*\/])\s*(\d+(?:[.,]\d+)?)\s*(k|tr|triệu|trieu|m)?)+/gi;
    s = s.replace(mathChainRe, (full) => {
      if (/^\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?$/.test(full.trim())) return full;
      // Ignore unary sign like "TK123 -45000" (space before '-' with no space after '-')
      if (/\s-\d/.test(full)) return full;
      if (!/[kKmM]|tr|triệu|trieu/.test(full) && !/\s[+\-*\/]\s/.test(full)) return full;
      const tokens = [];
      const parts = full.split(/([+\-*\/])/);
      let expectNum = true;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i].trim();
        if (!p) continue;
        if (expectNum) {
          const tm = p.match(/^(\d+(?:[.,]\d+)?)\s*(k|tr|triệu|trieu|m)?$/i);
          if (!tm) return full;
          const prevOp = tokens[tokens.length - 1];
          const val = (prevOp === "*" || prevOp === "/") && !tm[2] ? parseFloat(tm[1].replace(/,/g, ".")) : parseMoneyScalarToken(tm[1], tm[2]);
          tokens.push(String(val));
          expectNum = false;
        } else {
          if (!/^[+\-*\/]$/.test(p)) return full;
          tokens.push(p);
          expectNum = true;
        }
      }
      if (expectNum || tokens.length < 3) return full;
      const evaluated = evaluateSafeArithmetic(tokens.join(" "));
      return evaluated !== null && evaluated > 0 ? `${evaluated}` : full;
    });
    return s;
  }

  /* ------------------------------------------------------------------------
     NLU EXTRACTION HELPERS (100% OFFLINE)
     ------------------------------------------------------------------------ */
  function extractAmountFromStr(raw) {
    const s = ` ${String(raw || "").trim()} `;
    if (!s.trim()) return { amount: 0, cleaned: "" };

    const comp = s.match(/(\d+)\s*(?:tr|triệu|trieu|m|củ|cu|chai)\s*(\d+)/i);
    if (comp) {
      const m = parseInt(comp[1], 10) * 1000000;
      const h = parseInt(comp[2].padEnd(6, "0").slice(0, 6), 10);
      const cleaned = (s.slice(0, comp.index) + " " + s.slice(comp.index + comp[0].length)).trim();
      return { amount: m + h, cleaned };
    }

    const match = s.match(/(\d+(?:[.,]\d+)?)\s*(k|nghìn|nghin|ngàn|ngan|tr|triệu|trieu|m|củ|cu|chai|đ|d|vnd)?(?=\s|$|[,.;])/i);
    if (!match) return { amount: 0, cleaned: s.trim() };

    let num = parseFloat(match[1].replace(/,/g, "."));
    const unit = normVn(match[2] || "");
    if (unit === "k" || unit === "nghin" || unit === "ngan") num *= 1000;
    else if (["tr", "trieu", "m", "cu", "chai"].includes(unit)) num *= 1000000;
    else if (!unit && num > 0 && num < 1000) num *= 1000;

    const cleaned = (s.slice(0, match.index) + " " + s.slice(match.index + match[0].length))
      .replace(/\s+/g, " ")
      .trim();
    return { amount: Math.round(num), cleaned };
  }

  function extractTimeRange(normStr) {
    const today = todayStr();
    const ym = today.slice(0, 7);
    if (/\b(hom qua|toi qua|dem qua|sang qua|chieu qua)\b/.test(normStr)) {
      const d = addDaysIso(today, -1);
      return { key: "yesterday", startStr: d, endStr: d, label: "hôm qua" };
    }
    if (/\b(hom kia)\b/.test(normStr)) {
      const d = addDaysIso(today, -2);
      return { key: "day_before", startStr: d, endStr: d, label: "hôm kia" };
    }
    if (/\b(tuan nay|7 ngay|7n|tuan qua)\b/.test(normStr)) {
      const d = new Date();
      const day = d.getDay();
      const diffToMon = day === 0 ? -6 : 1 - day;
      const start = addDaysIso(today, diffToMon);
      return { key: "this_week", startStr: start, endStr: today, label: "tuần này" };
    }
    if (/\b(thang truoc|thang roi)\b/.test(normStr)) {
      const d = new Date();
      const prev = new Date(d.getFullYear(), d.getMonth() - 1, 1);
      const y = prev.getFullYear();
      const m = String(prev.getMonth() + 1).padStart(2, "0");
      const last = new Date(y, prev.getMonth() + 1, 0).getDate();
      return { key: "last_month", startStr: `${y}-${m}-01`, endStr: `${y}-${m}-${String(last).padStart(2, "0")}`, label: "tháng trước" };
    }
    if (/\b(thang nay|trong thang)\b/.test(normStr)) {
      const last = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
      return { key: "this_month", startStr: `${ym}-01`, endStr: `${ym}-${String(last).padStart(2, "0")}`, label: "tháng này" };
    }
    if (/\b(nam nay)\b/.test(normStr)) {
      const y = new Date().getFullYear();
      return { key: "this_year", startStr: `${y}-01-01`, endStr: `${y}-12-31`, label: "năm nay" };
    }
    return { key: "today", startStr: today, endStr: today, label: "hôm nay" };
  }

  function detectWalletFromText(raw) {
    const wallets = Array.isArray(State?.wallets) ? State.wallets : [];
    const n = normVn(raw);
    for (const w of wallets) {
      const wn = normVn(w.name);
      if (wn && n.includes(wn)) return w;
    }
    if (/\bmomo\b/.test(n)) {
      return wallets.find((w) => normVn(w.id + " " + w.name).includes("momo") || normVn(w.id).includes("ewallet")) || null;
    }
    if (/\b(tien mat|tm|cash)\b/.test(n)) {
      return wallets.find((w) => w.id === "w_cash" || normVn(w.name).includes("tien mat")) || wallets[0] || null;
    }
    if (/\b(ngan hang|ck|chuyen khoan|bank|the|vcb|mb|techcombank|acb|bidv|tpbank)\b/.test(n)) {
      return wallets.find((w) => w.id === "w_bank" || normVn(w.name).includes("ngan hang")) || wallets[0] || null;
    }
    return null;
  }

  function expandShortcutAliases(raw) {
    let s = ` ${String(raw || "").trim()} `;
    const swaps = [
      [/\bcf\b/gi, "cà phê"],
      [/\bts\b/gi, "trà sữa"],
      [/\btm\b/gi, "tiền mặt"],
      [/\bck\b/gi, "ngân hàng"],
      [/\bdt\b/gi, "điện thoại"],
      [/\bhnay\b/gi, "hôm nay"],
      [/\bhqua\b/gi, "hôm qua"],
    ];
    swaps.forEach(([re, rep]) => {
      s = s.replace(re, ` ${rep} `);
    });
    return s.replace(/\s+/g, " ").trim();
  }

  function detectCategoryHintFromText(normStr, preferredType = null) {
    const cats = Array.isArray(State?.categories) ? State.categories : [];
    const pool = preferredType ? cats.filter((c) => c.type === preferredType) : cats;
    for (const c of pool) {
      const cn = normVn(c.name);
      if (cn && normStr.includes(cn)) return c;
    }
    const rules = [
      { id: "c_coffee", kws: ["ca phe", "cafe", "tra sua", "nuoc", "sinh to", "matcha", "bia"] },
      { id: "c_food", kws: ["an ", " an", "com", "pho", "bun", "mi ", "banh ", "lau", "nuong", "sieu thi", "di cho", "tap hoa"] },
      { id: "c_transport", kws: ["xang", "do xang", "gui xe", "rua xe", "sua xe", "grab", "be ", "taxi", "xanh sm", "di chuyen"] },
      { id: "c_bills", kws: ["tien dien", "tien nuoc", "wifi", "internet", "hoa don", "4g", "cuoc", "nap card"] },
      { id: "c_rent", kws: ["tien nha", "tien tro", "tien phong", "thue nha"] },
      { id: "c_shop", kws: ["mua sam", "shopee", "lazada", "tiki", "quan ao", "giay dep"] },
      { id: "c_health", kws: ["thuoc", "kham", "bac si", "benh vien", "suc khoe", "nha khoa"] },
      { id: "c_salary", kws: ["luong", "salary"] },
      { id: "c_bonus", kws: ["thuong", "hoa hong"] },
    ];
    for (const r of rules) {
      if (r.kws.some((kw) => normStr.includes(kw.trim()))) {
        const hit = pool.find((c) => c.id === r.id) || cats.find((c) => c.id === r.id);
        if (hit) return hit;
      }
    }
    return null;
  }

  /* ------------------------------------------------------------------------
     CROSS-MODULE SAVE / UNDO EXECUTION
     ------------------------------------------------------------------------ */
  async function commitSingleTransaction(txObj) {
    if (typeof DB !== "undefined" && DB.put) {
      await DB.put("transactions", txObj);
    }
    if (!Array.isArray(State.transactions)) State.transactions = [];
    State.transactions.unshift(txObj);
    if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
    if (typeof triggerHaptic === "function") triggerHaptic("light");
    if (typeof renderAllScreens === "function") renderAllScreens();
    if (typeof refreshNotificationsCenter === "function") refreshNotificationsCenter(false);
    return txObj;
  }

  async function undoLastChatbotAction() {
    const act = _chatRuntime.lastAction;
    if (!act) {
      return pushChatMessage({
        role: "bot",
        badge: "Hoàn tác",
        text: "Hiện chưa có thao tác gần đây nào để hoàn tác.",
      });
    }

    if (act.kind === "tx" || act.kind === "batch_tx") {
      const ids = new Set(act.ids || []);
      for (const id of ids) {
        if (typeof DB !== "undefined" && DB.delete) {
          try { await DB.delete("transactions", id); } catch {}
        }
      }
      State.transactions = (State.transactions || []).filter((t) => !ids.has(t.id));
      if (typeof renderAllScreens === "function") renderAllScreens();
      _chatRuntime.lastAction = null;
      return pushChatMessage({
        role: "bot",
        badge: "Đã hoàn tác",
        text: `Đã gỡ ${ids.size} giao dịch vừa ghi (${act.label || ""}).`,
      });
    }

    if (act.kind === "loan" || act.kind === "split_bill") {
      const loanIds = new Set(act.loanIds || []);
      const txIds = new Set(act.txIds || []);
      for (const lid of loanIds) {
        if (typeof DB !== "undefined" && DB.delete) {
          try { await DB.delete("loans", lid); } catch {}
        }
      }
      for (const tid of txIds) {
        if (typeof DB !== "undefined" && DB.delete) {
          try { await DB.delete("transactions", tid); } catch {}
        }
      }
      State.loans = (State.loans || []).filter((l) => !loanIds.has(l.id));
      State.transactions = (State.transactions || []).filter((t) => !txIds.has(t.id));
      if (typeof renderAllScreens === "function") renderAllScreens();
      _chatRuntime.lastAction = null;
      return pushChatMessage({
        role: "bot",
        badge: "Đã hoàn tác",
        text: `Đã hoàn tác ${act.label || "khoản vừa tạo"}.`,
      });
    }

    if (act.kind === "driver_trip") {
      const tripId = act.ids?.[0];
      if (tripId && typeof window.deleteDriverShiftTrip === "function") {
        window.deleteDriverShiftTrip(tripId);
      }
      _chatRuntime.lastAction = null;
      return pushChatMessage({
        role: "bot",
        badge: "Đã hoàn tác",
        text: `Đã gỡ cuốc xe vừa ghi (${act.label || ""}).`,
      });
    }

    if (act.kind === "journal") {
      const jId = act.ids?.[0];
      if (jId) {
        if (typeof DB !== "undefined" && DB.delete) {
          try { await DB.delete("journals", jId); } catch {}
        }
        State.journals = (State.journals || []).filter((j) => j.id !== jId);
        if (typeof renderAllScreens === "function") renderAllScreens();
      }
      _chatRuntime.lastAction = null;
      return pushChatMessage({
        role: "bot",
        badge: "Đã hoàn tác",
        text: "Đã xóa bài nhật ký vừa tạo.",
      });
    }

    if (act.kind === "savings_deposit") {
      const goal = (State.savingsGoals || []).find((g) => g.id === act.goalId);
      if (goal) {
        goal.currentAmount = Math.max(0, (Number(goal.currentAmount) || 0) - act.amount);
        if (typeof DB !== "undefined" && DB.put) {
          try { await DB.put("savings_goals", goal); } catch {}
        }
      }
      if (act.walletId) {
        const w = (State.wallets || []).find((x) => x.id === act.walletId);
        if (w) {
          w.balance = (Number(w.balance) || 0) + act.amount;
          if (typeof DB !== "undefined" && DB.put) {
            try { await DB.put("wallets", w); } catch {}
          }
        }
      }
      if (typeof renderAllScreens === "function") renderAllScreens();
      _chatRuntime.lastAction = null;
      return pushChatMessage({
        role: "bot",
        badge: "Đã hoàn tác",
        text: `Đã hoàn lại ${fmtMoney(act.amount)} từ hũ tiết kiệm "${goal?.name || ""}".`,
      });
    }

    if (act.kind === "budget_set") {
      if (act.budgetScope === "monthly") {
        State.settings.monthly_budget = act.prevVal;
        if (typeof DB !== "undefined" && DB.put) {
          try { await DB.put("settings", { key: "monthly_budget", value: act.prevVal }); } catch {}
        }
      } else if (act.catId) {
        State.categoryBudgets[act.catId] = act.prevVal;
        if (typeof DB !== "undefined" && DB.put) {
          try { await DB.put("category_budgets", { categoryId: act.catId, amount: act.prevVal }); } catch {}
        }
      }
      if (typeof renderAllScreens === "function") renderAllScreens();
      _chatRuntime.lastAction = null;
      return pushChatMessage({
        role: "bot",
        badge: "Đã hoàn tác",
        text: "Đã khôi phục lại hạn mức ngân sách trước đó.",
      });
    }

    if (act.kind === "recurring_create" && act.recId) {
      if (typeof DB !== "undefined" && DB.delete) {
        try { await DB.delete("recurring", act.recId); } catch {}
      }
      State.recurring = (State.recurring || []).filter((r) => r.id !== act.recId);
      if (typeof renderAllScreens === "function") renderAllScreens();
      _chatRuntime.lastAction = null;
      return pushChatMessage({
        role: "bot",
        badge: "Đã hoàn tác",
        text: `Đã gỡ lịch định kỳ "${act.label || ""}".`,
      });
    }

    if (act.kind === "goal_create" && act.goalId) {
      if (typeof DB !== "undefined" && DB.delete) {
        try { await DB.delete("savings_goals", act.goalId); } catch {}
      }
      State.savingsGoals = (State.savingsGoals || []).filter((g) => g.id !== act.goalId);
      if (typeof renderAllScreens === "function") renderAllScreens();
      _chatRuntime.lastAction = null;
      return pushChatMessage({
        role: "bot",
        badge: "Đã hoàn tác",
        text: `Đã xóa hũ tiết kiệm "${act.label || ""}".`,
      });
    }

    return null;
  }
  window.undoLastChatbotAction = undoLastChatbotAction;

  async function tryEditLastTransaction(raw, normStr) {
    const act = _chatRuntime.lastAction;
    if (!act || (act.kind !== "tx" && act.kind !== "batch_tx") || !act.ids?.length) {
      return pushChatMessage({
        role: "bot",
        badge: "Chưa có mục để sửa",
        text: "Chưa thấy giao dịch mới nào trong cuộc trò chuyện để sửa nhanh. Bạn muốn ghi khoản mới luôn không?",
      });
    }
    const targetId = act.ids[0];
    const tx = (State.transactions || []).find((t) => t.id === targetId);
    if (!tx) {
      return pushChatMessage({
        role: "bot",
        text: "Giao dịch gần nhất không còn tồn tại trong sổ.",
      });
    }

    const updatedFields = [];
    const { amount } = extractAmountFromStr(raw);
    if (amount > 0 && /(sua|doi|chinh|thanh)\b/.test(normStr)) {
      tx.amount = amount;
      updatedFields.push(`số tiền → ${fmtMoney(amount)}`);
    }

    const nextWallet = detectWalletFromText(raw);
    if (nextWallet && /(vi|sang|qua|chuyen|doi)\b/.test(normStr)) {
      tx.walletId = nextWallet.id;
      updatedFields.push(`ví → ${nextWallet.name}`);
    }

    const noteMatch = raw.match(/(?:ghi chú|note|thành chữ|nội dung)\s*[:\-]?\s*(.+)$/i);
    if (noteMatch && noteMatch[1]) {
      tx.note = noteMatch[1].trim();
      updatedFields.push(`ghi chú → "${tx.note}"`);
    }

    if (!updatedFields.length) {
      return pushChatMessage({
        role: "bot",
        text: 'Bạn muốn sửa gì cho khoản vừa ghi? Thử nhắn *"Sửa thành 50k"* hoặc *"Đổi sang ví Momo"* nhé!',
      });
    }

    tx.updatedAt = Date.now();
    if (typeof DB !== "undefined" && DB.put) {
      await DB.put("transactions", tx);
    }
    if (typeof renderAllScreens === "function") renderAllScreens();
    if (typeof SoundEngine !== "undefined") SoundEngine.play("success");

    return pushChatMessage({
      role: "bot",
      badge: "Đã cập nhật",
      text: `Đã sửa "${tx.note || "giao dịch"}": ${updatedFields.join(", ")}.`,
      actions: [
        { label: "↩️ Hoàn tác", type: "undo" },
        { label: "📄 Xem giao dịch", type: "nav", target: "transactions" },
      ],
    });
  }

  /* ------------------------------------------------------------------------
     QUERY HANDLERS (READ REAL STATE)
     ------------------------------------------------------------------------ */
  function handleDataQueryIntent(raw, normStr) {
    // 1. Wallet balance query
    if (
      /\b(cac vi|so du|con bao nhieu|con may|tong tien|tai san|vi momo|vi tien mat|ngan hang)\b/.test(normStr) &&
      !/\b(them|ghi|nap|chuyen|doi sang vi)\b/.test(normStr)
    ) {
      if (typeof calculateFinancialBalances !== "function") return null;
      const { currentAvailableBalance, walletBalances } = calculateFinancialBalances();
      const targetWallet = detectWalletFromText(raw);
      const wallets = State.wallets || [];

      if (targetWallet && /\b(vi |tai khoan |momo|tien mat|ngan hang)/.test(normStr) && !/\b(cac vi|tat ca)\b/.test(normStr)) {
        const bal = walletBalances[targetWallet.id] ?? 0;
        return pushChatMessage({
          role: "bot",
          badge: "Số dư ví",
          text: `Ví **${targetWallet.name}** hiện còn **${fmtMoney(bal)}** (Tổng các ví: ${fmtMoney(currentAvailableBalance)}).`,
          actions: [{ label: "👛 Mở trang Ví", type: "nav", target: "wallets" }],
        });
      }

      const lines = wallets.slice(0, 5).map((w) => ({
        label: w.name,
        value: fmtMoney(walletBalances[w.id] ?? 0),
        tone: (walletBalances[w.id] ?? 0) >= 0 ? "income" : "expense",
      }));
      return pushChatMessage({
        role: "bot",
        badge: "Số dư ví",
        text: `Tổng số dư khả dụng hiện tại là **${fmtMoney(currentAvailableBalance)}**.`,
        cards: [{ title: "Chi tiết từng ví", rows: lines }],
        actions: [{ label: "👛 Quản lý Ví", type: "nav", target: "wallets" }],
      });
    }

    // 2. Loans / Debt query
    if (
      /\b(ai dang no|so no|cho vay|di vay|con no|phai thu|phai tra|no qua han)\b/.test(normStr) &&
      !/\b(cho .+ (?:muon|vay)|vay .+ \d|thu no)\b/.test(normStr)
    ) {
      if (State.isGuestDecoyMode) {
        return pushChatMessage({
          role: "bot",
          badge: "Bảo mật",
          text: "Chế độ Khách đang bật — mở khóa mã PIN chính để xem Sổ Cho Vay.",
        });
      }
      const records = typeof getCombinedLoanRecords === "function" ? getCombinedLoanRecords() : [];
      const lendList = [];
      let lendRemain = 0;
      let borrowRemain = 0;
      let overdue = 0;
      records.forEach((l) => {
        const m = typeof computeLoanMath === "function" ? computeLoanMath(l) : { remaining: l.principal || 0, isSettled: false };
        if (m.isSettled) return;
        if (l.direction === "borrow") borrowRemain += m.remaining;
        else {
          lendRemain += m.remaining;
          lendList.push({ name: l.personName, rem: m.remaining, isOverdue: m.isOverdue });
        }
        if (m.isOverdue) overdue++;
      });

      const topRows = lendList.slice(0, 4).map((x) => ({
        label: `${x.isOverdue ? "⚠️ " : ""}${x.name}`,
        value: fmtMoney(x.rem),
        tone: x.isOverdue ? "expense" : "primary",
      }));
      return pushChatMessage({
        role: "bot",
        badge: "Sổ nợ & Cho vay",
        text:
          lendRemain === 0 && borrowRemain === 0
            ? "Tuyệt vời, hiện không có khoản vay/nợ nào chưa tất toán!"
            : `Đang cho vay **${fmtMoney(lendRemain)}** · Đang đi vay **${fmtMoney(borrowRemain)}**${overdue > 0 ? ` (**${overdue} khoản quá hạn**)` : ""}.`,
        cards: topRows.length ? [{ title: "Phải thu nổi bật", rows: topRows }] : [],
        actions: [{ label: "🤝 Mở Sổ Cho Vay", type: "nav", target: "loans" }],
      });
    }

    // 3. Installments query
    if (/\b(tra gop|gop hang thang|ky tra gop|den han tra gop|toi han)\b/.test(normStr)) {
      const list = Array.isArray(State.installments) ? State.installments : [];
      if (!list.length || typeof computeInstallmentMath !== "function") {
        return pushChatMessage({
          role: "bot",
          badge: "Trả góp",
          text: "Bạn chưa tạo khoản Mua Trả Góp nào trong hệ thống.",
          actions: [{ label: "🛍️ Mở trang Trả góp", type: "nav", target: "installments" }],
        });
      }
      const active = [];
      let monthlySum = 0;
      list.forEach((it) => {
        const m = computeInstallmentMath(it);
        if (m && !m.isSettled) {
          monthlySum += m.monthlyPayment;
          active.push({ name: it.itemName || "Trả góp", m });
        }
      });
      active.sort((a, b) => (a.m.daysUntilDue ?? 999) - (b.m.daysUntilDue ?? 999));
      const rows = active.slice(0, 4).map((x) => ({
        label: `${x.name} (${x.m.paidMonths}/${x.m.totalMonths} kỳ)`,
        value: x.m.overdueDays > 0 ? `Quá ${x.m.overdueDays} ngày · ${fmtMoney(x.m.monthlyPayment)}` : `${x.m.daysUntilDue === 0 ? "Hôm nay" : `Còn ${x.m.daysUntilDue}n`} · ${fmtMoney(x.m.monthlyPayment)}`,
        tone: x.m.overdueDays > 0 ? "expense" : "primary",
      }));
      return pushChatMessage({
        role: "bot",
        badge: "Mua Trả Góp",
        text: active.length
          ? `Đang theo dõi **${active.length} hợp đồng**, tổng góp hàng tháng **${fmtMoney(monthlySum)}**.`
          : "Tất cả các khoản trả góp đều đã tất toán xong!",
        cards: rows.length ? [{ title: "Kỳ hạn sắp tới", rows }] : [],
        actions: [{ label: "🛍️ Mở Trả góp", type: "nav", target: "installments" }],
      });
    }

    // 4. Driver query
    if (/\b(chay xe|cuoc xe|tai xe|grab|be|xanh sm)\b/.test(normStr) && /\b(bao nhieu|may cuoc|duoc may|doanh thu|thu nhap|hom nay)\b/.test(normStr)) {
      const today = todayStr();
      const active = State.activeDriverShift;
      const closedToday = (State.driverShifts || []).filter((s) => s.date === today);
      const calc = (sh) => (typeof computeShiftMetrics === "function" ? computeShiftMetrics(sh) : { tripCount: sh?.trips?.length || 0, netProfit: 0, grossTotal: 0 });
      let trips = 0;
      let net = 0;
      let gross = 0;
      if (active) {
        const m = calc(active);
        trips += m.tripCount;
        net += m.netProfit;
        gross += m.grossTotal;
      }
      closedToday.forEach((s) => {
        const m = calc(s);
        trips += m.tripCount;
        net += m.netProfit;
        gross += m.grossTotal;
      });
      return pushChatMessage({
        role: "bot",
        badge: "Tài xế công nghệ",
        text: trips > 0
          ? `Hôm nay ghi nhận **${trips} cuốc**, tổng cước **${fmtMoney(gross)}**, thực ròng **${fmtMoney(net)}**${active ? " (ca đang mở)" : ""}.`
          : "Hôm nay chưa có cuốc xe nào được ghi. Nhắn ví dụ *'+1 cuốc Grab 65k 5km'* để ghi nhanh luôn nhé!",
        actions: [{ label: "🛵 Mở bảng Tài xế", type: "nav", target: "driver" }],
      });
    }

    // 5. Hidden recurring radar query
    if (/\b(dinh ky an|lap lai|dang ky an|soi dinh ky|subscription)\b/.test(normStr)) {
      const cands = typeof detectHiddenSubscriptions === "function" ? detectHiddenSubscriptions() : [];
      if (!cands.length) {
        return pushChatMessage({
          role: "bot",
          badge: "Radar định kỳ",
          text: "Chưa phát hiện khoản chi nào lặp lại từ 2 tháng trở lên ngoài danh sách Định kỳ hiện tại.",
          actions: [{ label: "🔁 Mở trang Định kỳ", type: "nav", target: "recurring" }],
        });
      }
      return pushChatMessage({
        role: "bot",
        badge: "Radar định kỳ",
        text: `Phát hiện **${cands.length} khoản chi lặp lại** có thể đưa vào Định kỳ:`,
        cards: [
          {
            title: "Khoản lặp phát hiện",
            rows: cands.slice(0, 4).map((c) => ({
              label: `${c.title} (${c.monthCount} tháng)`,
              value: `${fmtMoney(c.amount)}/tháng`,
              tone: "warning",
            })),
          },
        ],
        actions: [
          ...cands.slice(0, 2).map((c, idx) => ({
            label: `➕ Thêm "${c.title.slice(0, 14)}"`,
            type: "convert_radar",
            radarIdx: idx,
          })),
          { label: "🔁 Xem Định kỳ", type: "nav", target: "recurring" },
        ],
      });
    }

    // 6. Budget & safe daily query
    if (/\b(han muc|ngan sach|an toan|du hay am|vuot ngan sach|suc khoe tai chinh)\b/.test(normStr)) {
      if (typeof calculateSpendableAndRunway !== "function") return null;
      const r = calculateSpendableAndRunway();
      const petSt = getPetContext();
      const pct = r.monthlyBudget > 0 ? Math.round((r.monthSpent / r.monthlyBudget) * 100) : 0;
      return pushChatMessage({
        role: "bot",
        badge: "Ngân sách tháng",
        text: `Tháng này đã chi **${fmtMoney(r.monthSpent)} / ${fmtMoney(r.monthlyBudget)}** (**${pct}%**). Mức tiêu an toàn còn lại khoảng **${fmtMoney(petSt.safeDaily || 0)}/ngày**.`,
        cards: [
          {
            title: "Tình trạng dòng tiền",
            rows: [
              { label: "Khả dụng sau định kỳ", value: fmtMoney(r.spendableBalance), tone: r.spendableBalance >= 0 ? "income" : "expense" },
              { label: "Dự kiến cuối tháng", value: fmtMoney(r.projectedMonthEndExpense), tone: r.projectedBudgetDelta >= 0 ? "primary" : "expense" },
            ],
          },
        ],
        actions: [{ label: "🎯 Mở Ngân sách", type: "nav", target: "budgets" }],
      });
    }

    // 6A1. Smart Goal Planner ("Muốn mua iPhone 25tr trong 5 tháng mỗi ngày cất mấy?", "Mỗi ngày cất 50k bao lâu đủ 10tr?")
    if (
      (/\b(muon mua|muc tieu|de danh|tiet kiem|tich luy)\b/.test(normStr) && /\b\d+\s*(?:thang|tuan|ngay|nam)\b/.test(normStr) && extractAmountFromStr(raw).amount > 0) ||
      (/\b(moi ngay|hang ngay)\b/.test(normStr) && /\b(bao lau|du|dat)\b/.test(normStr) && extractAmountFromStr(raw).amount > 0)
    ) {
      const r = typeof calculateSpendableAndRunway === "function" ? calculateSpendableAndRunway() : {};
      const perDayGoalMatch = normStr.match(/\b(?:moi ngay|hang ngay)\s*(?:cat|de danh|tiet kiem|bo ong)?\s*(\d+(?:[.,]\d+)?\s*(?:k|tr|trieu|m)?)/);
      const rawNameMatch = raw.match(/(?:muốn mua|mua|lên kế hoạch|tiết kiệm|tích lũy|mục tiêu)\s+(.+?)(?:\s+\d|\s+trong|\s+bao lâu|$)/i);
      const goalTitle = (rawNameMatch?.[1] || "Mục tiêu mới").replace(/(?:cho|để|nhé|hộ)$/i, "").trim().slice(0, 28) || "Mục tiêu mới";

      if (perDayGoalMatch && /\b(bao lau|du|dat)\b/.test(normStr)) {
        const dailyAmt = extractAmountFromStr(perDayGoalMatch[1]).amount;
        const withoutDaily = raw.replace(perDayGoalMatch[0], " ");
        const targetAmt = extractAmountFromStr(withoutDaily).amount;
        if (dailyAmt > 0 && targetAmt > 0) {
          const daysNeed = Math.ceil(targetAmt / dailyAmt);
          const monthsNeed = (daysNeed / 30).toFixed(1).replace(/\.0$/, "");
          return pushChatMessage({
            role: "bot",
            badge: "Kế hoạch tiết kiệm",
            text: `Để dành **${fmtMoney(dailyAmt)}/ngày**, sau khoảng **${daysNeed} ngày** (~**${monthsNeed} tháng**) sẽ đạt mục tiêu **${fmtMoney(targetAmt)}**!`,
            gauges: [{ label: `Tiến độ 1 tháng đầu`, current: dailyAmt * 30, target: targetAmt, tone: "ok" }],
            actions: [
              { label: `🎯 Tạo hũ "${goalTitle.slice(0, 14)}"`, type: "create_goal", goalName: goalTitle, targetAmount: targetAmt },
              { label: "🐖 Mở Tiết kiệm", type: "nav", target: "savings" },
            ],
          });
        }
      } else {
        const mMonths = normStr.match(/(\d+)\s*(?:thang|nam|tuan|ngay)\b/);
        const targetAmt = extractAmountFromStr(raw.replace(/\d+\s*(?:thang|nam|tuan|ngay)\b/gi, "")).amount;
        if (targetAmt > 0 && mMonths) {
          const n = Math.max(1, parseInt(mMonths[1], 10));
          const days = /\bnam\b/.test(mMonths[0]) ? n * 365 : /\btuan\b/.test(mMonths[0]) ? n * 7 : /\bngay\b/.test(mMonths[0]) ? n : n * 30;
          const months = Math.max(1, Math.round(days / 30));
          const perDay = Math.ceil(targetAmt / days);
          const perMonth = Math.ceil(targetAmt / months);
          const monthlyRoom = Math.max(0, (r.monthlyBudget || 0) - (r.burnDailyRate || 0) * 30);
          const feasible = (r.spendableBalance || 0) >= perMonth || monthlyRoom >= perMonth;
          return pushChatMessage({
            role: "bot",
            badge: feasible ? "Kế hoạch khả thi ✅" : "Cần cân đối ⚠️",
            text: `Mục tiêu **${goalTitle}** (${fmtMoney(targetAmt)} trong **${days} ngày**): cần để dành **${fmtMoney(perDay)}/ngày** (**${fmtMoney(perMonth)}/tháng**). ${feasible ? "Phù hợp với dòng tiền hiện tại!" : "Mức trích hơi cao so với dư khả dụng tháng này."}`,
            cards: [
              {
                title: "Lộ trình tích lũy",
                rows: [
                  { label: "Mỗi ngày cần cất", value: fmtMoney(perDay), tone: "primary" },
                  { label: "Mỗi tháng cần cất", value: fmtMoney(perMonth), tone: feasible ? "income" : "warning" },
                  { label: "Khả dụng hiện tại", value: fmtMoney(r.spendableBalance || 0), tone: (r.spendableBalance || 0) >= perMonth ? "income" : "expense" },
                ],
              },
            ],
            actions: [
              { label: `🎯 Tạo hũ "${goalTitle.slice(0, 14)}"`, type: "create_goal", goalName: goalTitle, targetAmount: targetAmt },
              { label: "🐖 Mở Tiết kiệm", type: "nav", target: "savings" },
            ],
          });
        }
      }
    }

    // 6B. What-If / Affordability Advisor ("Mua thêm đôi giày 1tr5 được không?")
    if (
      /\b(duoc khong|duoc ko|on khong|on ko|lo khong|lo ko|du tien|nen mua|can nhac|kha thi)\b/.test(normStr) &&
      extractAmountFromStr(raw).amount > 0
    ) {
      if (typeof calculateSpendableAndRunway !== "function") return null;
      const { amount: wishAmt } = extractAmountFromStr(raw);
      const r = calculateSpendableAndRunway();
      const newSpendable = (r.spendableBalance || 0) - wishAmt;
      const newMonthSpent = (r.monthSpent || 0) + wishAmt;
      const newPct = r.monthlyBudget > 0 ? Math.round((newMonthSpent / r.monthlyBudget) * 100) : 0;
      const nowD = new Date();
      const daysInM = new Date(nowD.getFullYear(), nowD.getMonth() + 1, 0).getDate();
      const daysLeft = Math.max(1, daysInM - nowD.getDate() + 1);
      const curSafe = Math.max(0, Math.round(((r.monthlyBudget || 0) - (r.monthSpent || 0)) / daysLeft));
      const nextSafe = Math.max(0, Math.round(((r.monthlyBudget || 0) - newMonthSpent) / daysLeft));

      let verdict = "✅ Khả thi";
      let advice = `Mua khoản **${fmtMoney(wishAmt)}** vẫn nằm trong vùng an toàn (${newPct}% hạn mức tháng).`;
      if (newSpendable < 0 || newPct > 100) {
        verdict = "🚨 Dễ hụt ví";
        advice = `Nếu chi thêm **${fmtMoney(wishAmt)}**, hạn mức tháng vọt lên **${newPct}%**${newSpendable < 0 ? ` và khả dụng sau định kỳ âm ${fmtMoney(newSpendable)}` : ""}. Nên hoãn sang kỳ sau!`;
      } else if (newPct >= 82) {
        verdict = "⚠️ Cần cân nhắc";
        advice = `Vẫn đủ tiền mua **${fmtMoney(wishAmt)}**, nhưng hạn mức tháng sẽ lên **${newPct}%** — chi an toàn giảm còn **${fmtMoney(nextSafe)}/ngày**.`;
      }

      return pushChatMessage({
        role: "bot",
        badge: `Cố vấn · ${verdict}`,
        text: advice,
        cards: [
          {
            title: `Giả lập chi ${fmtMoney(wishAmt)}`,
            rows: [
              { label: "Khả dụng sau mua", value: fmtMoney(newSpendable), tone: newSpendable >= 0 ? "income" : "expense" },
              { label: "Hạn mức tháng thành", value: `${newPct}%`, tone: newPct > 100 ? "expense" : newPct >= 82 ? "warning" : "income" },
              { label: "Chi an toàn/ngày", value: `${fmtMoney(curSafe)} → ${fmtMoney(nextSafe)}`, tone: nextSafe < curSafe * 0.5 ? "warning" : "primary" },
            ],
          },
        ],
        actions: newPct <= 100 ? [{ label: "💸 Ghi chi luôn", type: "send", prompt: `Mua sắm ${wishAmt}` }] : [],
      });
    }

    // 6C. Period Comparison ("So sánh tháng này với tháng trước", "Hôm nay hơn hôm qua")
    if (/\b(so sanh|hon thang truoc|thang truoc so voi|hon hom qua|thay doi the nao)\b/.test(normStr)) {
      const compareDaily = /\b(hom qua|hom nay)\b/.test(normStr);
      const today = todayStr();
      const d = new Date();
      let aStart, aEnd, aLabel, bStart, bEnd, bLabel;
      if (compareDaily) {
        aStart = today; aEnd = today; aLabel = "Hôm nay";
        bStart = addDaysIso(today, -1); bEnd = bStart; bLabel = "Hôm qua";
      } else {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const lastD = new Date(y, d.getMonth() + 1, 0).getDate();
        aStart = `${y}-${m}-01`; aEnd = `${y}-${m}-${String(lastD).padStart(2, "0")}`; aLabel = "Tháng này";
        const prev = new Date(y, d.getMonth() - 1, 1);
        const py = prev.getFullYear();
        const pm = String(prev.getMonth() + 1).padStart(2, "0");
        const pLast = new Date(py, prev.getMonth() + 1, 0).getDate();
        bStart = `${py}-${pm}-01`; bEnd = `${py}-${pm}-${String(pLast).padStart(2, "0")}`; bLabel = "Tháng trước";
      }
      const sumExpRange = (s, e) =>
        (State.transactions || [])
          .filter((t) => t && t.type === "expense" && t.date >= s && t.date <= e)
          .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
      const curExp = sumExpRange(aStart, aEnd);
      const prevExp = sumExpRange(bStart, bEnd);
      const diff = curExp - prevExp;
      const pctTxt = prevExp > 0 ? `${diff >= 0 ? "+" : ""}${Math.round((diff / prevExp) * 100)}%` : "chưa có dữ liệu kỳ trước";

      return pushChatMessage({
        role: "bot",
        badge: "So sánh chi tiêu",
        text: `${aLabel} chi **${fmtMoney(curExp)}** so với ${bLabel.toLowerCase()} (**${fmtMoney(prevExp)}**) → ${diff >= 0 ? `tăng **${pctTxt}**` : `giảm **${pctTxt}**`}.`,
        cards: [
          {
            title: `${aLabel} vs ${bLabel}`,
            rows: [
              { label: aLabel, value: fmtMoney(curExp), tone: "expense" },
              { label: bLabel, value: fmtMoney(prevExp), tone: "primary" },
              { label: "Chênh lệch", value: `${diff >= 0 ? "+" : "-"}${fmtMoney(Math.abs(diff))}`, tone: diff > 0 ? "expense" : "income" },
            ],
          },
        ],
        actions: [{ label: "📊 Mở Báo cáo", type: "nav", target: "analytics" }],
      });
    }

    // 6D. Savings Goals Query ("Quỹ tiết kiệm được mấy % rồi?")
    if (/\b(tiet kiem|hu tiet kiem|quy du phong|muc tieu tiet kiem)\b/.test(normStr) && !/\b(bo ong|nap|them|gui)\b/.test(normStr)) {
      const goals = Array.isArray(State.savingsGoals) ? State.savingsGoals : [];
      if (!goals.length) {
        return pushChatMessage({
          role: "bot",
          badge: "Hũ Tiết Kiệm",
          text: "Bạn chưa tạo hũ tiết kiệm nào. Vào trang Tiết kiệm để tạo mục tiêu nhé!",
          actions: [{ label: "🐖 Mở Tiết kiệm", type: "nav", target: "savings" }],
        });
      }
      const totalCur = goals.reduce((s, g) => s + (Number(g.currentAmount) || 0), 0);
      const totalTar = goals.reduce((s, g) => s + (Number(g.targetAmount) || 0), 0);
      const overallPct = totalTar > 0 ? Math.min(100, Math.round((totalCur / totalTar) * 100)) : 0;
      return pushChatMessage({
        role: "bot",
        badge: "Hũ Tiết Kiệm",
        text: `Đang có **${goals.length} mục tiêu**, tổng tích lũy **${fmtMoney(totalCur)} / ${fmtMoney(totalTar)}** (**${overallPct}%**).`,
        gauges: goals.slice(0, 3).map((g) => ({
          label: g.name,
          current: Number(g.currentAmount) || 0,
          target: Math.max(1, Number(g.targetAmount) || 1),
          tone: "ok",
        })),
        actions: [
          { label: "🐖 Mở Tiết kiệm", type: "nav", target: "savings" },
          { label: "💰 Bỏ ống 500k", type: "send", prompt: "Bỏ ống 500k" },
        ],
      });
    }

    // 6D1. Actionable Financial Tasks Today ("Hôm nay cần làm gì?", "Nhắc việc hôm nay")
    if (/\b(viec hom nay|can xu ly|nhac viec|cong viec tai chinh|den han hom nay|thong bao hom nay|hom nay can lam)\b/.test(normStr)) {
      const notifs = typeof computeSmartNotifications === "function" ? computeSmartNotifications() : [];
      if (!notifs.length) {
        return pushChatMessage({
          role: "bot",
          badge: "Việc cần xử lý",
          text: "Tuyệt vời! Hôm nay chưa có khoản quá hạn, trả góp hay nhắc việc khẩn cấp nào.",
          actions: [{ label: "🔔 Mở Thông báo", type: "nav", target: "overview" }],
        });
      }
      const actionBtns = [];
      notifs.slice(0, 4).forEach((n) => {
        if (n.actionType === "record_recurring" && n.actionPayload?.recId) {
          actionBtns.push({
            label: `✓ Duyệt ${n.title.split("(")[0].trim().slice(0, 14)}`,
            type: "approve_recurring",
            recId: n.actionPayload.recId,
            dueDate: n.actionPayload.dueDate,
            notifId: n.id,
          });
        } else if (n.category === "installment") {
          const activeInst = (State.installments || []).find((it) => {
            const m = typeof computeInstallmentMath === "function" ? computeInstallmentMath(it) : {};
            return !m.isSettled;
          });
          if (activeInst) {
            actionBtns.push({ label: `💳 Đóng ${activeInst.itemName.slice(0, 12)}`, type: "pay_inst_id", instId: activeInst.id });
          }
        }
      });
      if (!actionBtns.length) {
        actionBtns.push({ label: "🛍️ Mở Trả góp", type: "nav", target: "installments" });
      }
      return pushChatMessage({
        role: "bot",
        badge: `${notifs.length} việc cần chú ý`,
        text: `Tổng hợp **${notifs.length} đầu việc tài chính** ưu tiên xử lý ngay:`,
        cards: [
          {
            title: "Checklist hôm nay",
            rows: notifs.slice(0, 4).map((n) => ({
              label: n.title.slice(0, 32),
              value: n.severity === "critical" ? "Khẩn" : n.severity === "warning" ? "Sắp hạn" : "Nhắc",
              tone: n.severity === "critical" ? "expense" : n.severity === "warning" ? "warning" : "primary",
            })),
          },
        ],
        actions: actionBtns.slice(0, 3),
      });
    }

    // 6D2. 30-Day Cashflow Projection ("Dự báo dòng tiền 30 ngày", "Từ giờ tới cuối tháng âm ví không?")
    if (/\b(du bao dong tien|dong tien 30|am vi|hut tien|het thang am|runway 30)\b/.test(normStr)) {
      const proj = typeof compute30DayCashflowProjection === "function" ? compute30DayCashflowProjection(30) : null;
      if (!proj) return null;
      return pushChatMessage({
        role: "bot",
        badge: proj.riskNegative ? "⚠️ Nguy cơ âm ví" : "Dòng tiền ổn định ✅",
        text: proj.riskNegative
          ? `Cảnh báo: Theo lịch định kỳ & trả góp 30 ngày tới, ví có thể xuống mức thấp nhất **${fmtMoney(proj.lowestBalance)}** vào ngày **${proj.lowestDate}**.`
          : `Trong 30 ngày tới sau khi trừ hết định kỳ & trả góp, số dư cuối kỳ ước đạt **${fmtMoney(proj.endBalance)}** (thấp nhất **${fmtMoney(proj.lowestBalance)}**).`,
        cards: [
          {
            title: proj.timeline.length ? "Các mốc biến động sắp tới" : "Chưa có hóa đơn sắp trừ",
            rows: proj.timeline.length
              ? proj.timeline.slice(0, 4).map((ev) => ({
                  label: `${ev.date.slice(5)} · ${ev.title}`.slice(0, 30),
                  value: `${ev.delta >= 0 ? "+" : "-"}${fmtMoney(Math.abs(ev.delta))}`,
                  tone: ev.delta >= 0 ? "income" : "expense",
                }))
              : [{ label: "Số dư đầu kỳ", value: fmtMoney(proj.startBalance), tone: "income" }],
          },
        ],
        actions: [{ label: "📅 Mở Lịch tài chính", type: "nav", target: "calendar" }],
      });
    }

    // 6D3. Spending Anomaly Detector ("Tháng này có khoản nào tăng bất thường không?")
    if (/\b(bat thuong|tang dot bien|phinh to|tang manh|vuot trung binh)\b/.test(normStr)) {
      const now = new Date();
      const curYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      const prevPrefixes = [1, 2, 3].map((k) => {
        const d = new Date(now.getFullYear(), now.getMonth() - k, 1);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      });
      const catNames = new Map((State.categories || []).map((c) => [c.id, c.name]));
      const curByCat = {};
      const prevByCat = {};
      (State.transactions || []).forEach((t) => {
        if (!t || t.type !== "expense" || !t.date) return;
        const ym = t.date.slice(0, 7);
        const amt = Number(t.amount) || 0;
        if (ym === curYm) curByCat[t.categoryId] = (curByCat[t.categoryId] || 0) + amt;
        else if (prevPrefixes.includes(ym)) prevByCat[t.categoryId] = (prevByCat[t.categoryId] || 0) + amt;
      });
      const spikes = [];
      Object.keys(curByCat).forEach((cid) => {
        const cur = curByCat[cid];
        const avg = Math.round((prevByCat[cid] || 0) / 3);
        if (avg > 0 && cur > avg * 1.25 && cur - avg >= 100000) {
          const ratioPct = Math.round(((cur - avg) / avg) * 100);
          spikes.push({ cid, name: catNames.get(cid) || "Khác", cur, avg, ratioPct });
        }
      });
      spikes.sort((a, b) => b.ratioPct - a.ratioPct);
      if (!spikes.length) {
        return pushChatMessage({
          role: "bot",
          badge: "Kiểm tra bất thường",
          text: "Chưa phát hiện danh mục nào tháng này tăng đột biến (+25% trở lên) so với trung bình 3 tháng trước.",
        });
      }
      const maxVal = Math.max(...spikes.map((s) => s.cur), 1);
      return pushChatMessage({
        role: "bot",
        badge: `Phát hiện ${spikes.length} nhóm tăng cao`,
        text: `Nhóm **${spikes[0].name}** tháng này tăng **+${spikes[0].ratioPct}%** so với mức trung bình (${fmtMoney(spikes[0].avg)} → ${fmtMoney(spikes[0].cur)}).`,
        bars: spikes.slice(0, 4).map((s) => ({
          label: `${s.name} (+${s.ratioPct}%)`,
          valueText: fmtMoney(s.cur),
          pct: Math.min(100, Math.round((s.cur / maxVal) * 100)),
          tone: s.ratioPct >= 60 ? "expense" : "warning",
        })),
        actions: [{ label: "📊 Mở Báo cáo", type: "nav", target: "analytics" }],
      });
    }

    // 6D4. Category Structure / 7-Day Spark Chart ("Cơ cấu chi tháng này", "Biểu đồ chi 7 ngày")
    if (
      /\b(co cau|ty trong|bieu do|7 ngay qua|top danh muc)\b/.test(normStr) &&
      !/\b(tam trang|mood|cam xuc|nhat ky)\b/.test(normStr)
    ) {
      const today = todayStr();
      if (/\b(7 ngay|tuan)\b/.test(normStr)) {
        const days = [];
        for (let i = 6; i >= 0; i--) {
          const iso = addDaysIso(today, -i);
          const sum = (State.transactions || [])
            .filter((t) => t && t.type === "expense" && t.date === iso)
            .reduce((s, t) => s + (Number(t.amount) || 0), 0);
          days.push({ iso, label: iso.slice(8), amount: sum });
        }
        const total7 = days.reduce((s, d) => s + d.amount, 0);
        const maxD = Math.max(...days.map((d) => d.amount), 1);
        return pushChatMessage({
          role: "bot",
          badge: "Biểu đồ 7 ngày",
          text: `Tổng chi 7 ngày qua: **${fmtMoney(total7)}** (TB **${fmtMoney(Math.round(total7 / 7))}/ngày**).`,
          spark: {
            cols: days.map((d) => ({
              label: d.label,
              heightPct: d.amount > 0 ? Math.max(12, Math.round((d.amount / maxD) * 100)) : 6,
            })),
          },
          actions: [{ label: "📊 Mở Báo cáo", type: "nav", target: "analytics" }],
        });
      }
      const ym = today.slice(0, 7);
      const catNames = new Map((State.categories || []).map((c) => [c.id, c.name]));
      const byCat = {};
      let sum = 0;
      (State.transactions || []).forEach((t) => {
        if (t && t.type === "expense" && String(t.date || "").startsWith(ym)) {
          const a = Number(t.amount) || 0;
          byCat[t.categoryId] = (byCat[t.categoryId] || 0) + a;
          sum += a;
        }
      });
      const ranked = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 5);
      return pushChatMessage({
        role: "bot",
        badge: "Cơ cấu chi tháng",
        text: sum > 0 ? `Tổng chi tháng này **${fmtMoney(sum)}** phân bổ theo nhóm:` : "Tháng này bạn chưa phát sinh khoản chi nào.",
        bars: ranked.map(([cid, val]) => ({
          label: `${catNames.get(cid) || "Khác"} (${Math.round((val / Math.max(1, sum)) * 100)}%)`,
          valueText: fmtMoney(val),
          pct: Math.round((val / Math.max(1, sum)) * 100),
          tone: "expense",
        })),
        actions: [{ label: "📊 Xem chi tiết", type: "nav", target: "analytics" }],
      });
    }

    // 6D5. Work Finance Query ("Tháng này đi làm tiêu hết mấy?", "Lương trừ đi làm còn dư?")
    if (/\b(di lam|cong viec|cong tac)\b/.test(normStr) && /\b(bao nhieu|may|con du|tieu|chi|thu|luong)\b/.test(normStr)) {
      const ym = todayStr().slice(0, 7);
      const workTxs = (State.transactions || []).filter((t) => t && t.isWork && String(t.date || "").startsWith(ym) && t.type !== "transfer");
      let wInc = 0;
      let wExp = 0;
      workTxs.forEach((t) => {
        if (t.type === "income") wInc += Number(t.amount) || 0;
        else if (t.type === "expense") wExp += Number(t.amount) || 0;
      });
      const net = wInc - wExp;
      return pushChatMessage({
        role: "bot",
        badge: "Tài chính Đi làm",
        text: `Tháng này gắn nhãn Đi làm: Thu **+${fmtMoney(wInc)}** · Chi **-${fmtMoney(wExp)}** → Còn lại **${fmtMoney(net)}**.`,
        gauges: wInc > 0 ? [{ label: "Tỷ lệ chi phí / thu đi làm", current: wExp, target: wInc, tone: wExp > wInc * 0.6 ? "warn" : "ok" }] : [],
        actions: [{ label: "💼 Mở trang Đi làm", type: "nav", target: "work" }],
      });
    }

    // 6D6. Journal Advanced Queries ("Ngày này năm trước viết gì?", "Tâm trạng 7 ngày qua", "Tìm nhật ký ...")
    if (/\b(ngay nay nam truoc|nam ngoai viet|tam trang 7 ngay|mood 7 ngay|tim nhat ky|nhat ky o)\b/.test(normStr)) {
      const journals = Array.isArray(State.journals) ? State.journals : [];
      if (/\b(ngay nay nam truoc|nam ngoai)\b/.test(normStr)) {
        const md = todayStr().slice(4); // -MM-DD
        const curY = todayStr().slice(0, 4);
        const hits = journals.filter((j) => j && j.date && j.date.endsWith(md) && !j.date.startsWith(curY));
        return pushChatMessage({
          role: "bot",
          badge: "Ngày này năm trước",
          text: hits.length
            ? `Năm trước (${hits[0].date}) bạn viết: **"${hits[0].subject || "Nhật ký"}"** — ${(hits[0].content || "").slice(0, 90)}`
            : "Chưa có bài nhật ký nào cùng ngày ở các năm trước. Bắt đầu viết hôm nay để giữ kỷ niệm nhé!",
          actions: [{ label: "📔 Mở Nhật ký", type: "nav", target: "journal" }],
        });
      }
      if (/\b(tam trang|mood)\b/.test(normStr)) {
        const cut = addDaysIso(todayStr(), -6);
        const recent = journals.filter((j) => j && j.date >= cut);
        const counts = { great: 0, happy: 0, neutral: 0, sad: 0, tired: 0 };
        recent.forEach((j) => {
          const mk = typeof normalizeJournalMood === "function" ? normalizeJournalMood(j.mood) : j.mood || "neutral";
          if (counts[mk] !== undefined) counts[mk]++;
        });
        const total = Math.max(1, recent.length);
        const labels = { great: "😄 Tuyệt vời", happy: "🙂 Vui vẻ", neutral: "😐 Bình thường", sad: "😔 Buồn", tired: "😫 Mệt mỏi" };
        return pushChatMessage({
          role: "bot",
          badge: "Mood 7 ngày qua",
          text: recent.length ? `Trong 7 ngày qua bạn ghi **${recent.length} trang** nhật ký:` : "7 ngày qua chưa có bài nhật ký nào được ghi.",
          bars: recent.length
            ? Object.entries(counts)
                .filter(([, c]) => c > 0)
                .map(([k, c]) => ({ label: labels[k] || k, valueText: `${c} ngày`, pct: Math.round((c / total) * 100), tone: k === "sad" || k === "tired" ? "warning" : "income" }))
            : [],
          actions: [{ label: "📔 Mở Nhật ký", type: "nav", target: "journal" }],
        });
      }
      const q = normStr.replace(/^.*?(?:tim nhat ky|nhat ky o)\s*/, "").trim();
      const matched = journals.filter((j) => j && normVn(`${j.subject || ""} ${j.content || ""} ${j.location?.name || ""} ${(j.tags || []).join(" ")}`).includes(q)).slice(0, 4);
      return pushChatMessage({
        role: "bot",
        badge: `Nhật ký (${matched.length})`,
        text: matched.length ? `Tìm thấy **${matched.length} bài nhật ký** khớp **"${q}"**:` : `Chưa thấy bài nhật ký nào khớp "${q}".`,
        cards: matched.length ? [{ title: "Kỷ niệm tìm thấy", rows: matched.map((m) => ({ label: `${m.date} · ${m.subject || "Nhật ký"}`.slice(0, 32), value: m.location?.name || "📝", tone: "primary" })) }] : [],
        actions: [{ label: "📔 Mở Nhật ký", type: "nav", target: "journal" }],
      });
    }

    // 6D7. Daily Digest ("Tổng kết hôm nay", "Daily digest")
    if (/\b(tong ket hom nay|daily digest|tong ket cuoi ngay)\b/.test(normStr)) {
      return buildDailyDigestMessage();
    }

    // 6E. Transaction Search ("Tìm highlands", "Tìm giao dịch ăn trưa")
    const searchMatch = normStr.match(/^(?:tim|kiem|tra cuu|loc)\s+(?:giao dich\s+|khoan\s+|cac khoan\s+)?(.+)$/);
    if (searchMatch && searchMatch[1]) {
      const qNorm = searchMatch[1].trim();
      const catMap = new Map((State.categories || []).map((c) => [c.id, c.name]));
      const hits = (State.transactions || [])
        .filter((t) => {
          if (!t) return false;
          const hay = normVn(`${t.note || ""} ${catMap.get(t.categoryId) || ""} ${t.locationName || t.location?.address || ""} ${t.debtorName || ""}`);
          return hay.includes(qNorm);
        })
        .slice(0, 5);
      if (!hits.length) {
        return pushChatMessage({
          role: "bot",
          badge: "Tìm kiếm",
          text: `Không tìm thấy giao dịch nào chứa "${searchMatch[1]}".`,
        });
      }
      return pushChatMessage({
        role: "bot",
        badge: `Tìm thấy ${hits.length} kết quả`,
        text: `Các giao dịch khớp với **"${searchMatch[1]}"**:`,
        cards: [
          {
            title: "Kết quả gần nhất",
            rows: hits.map((t) => ({
              label: `${t.date || ""} · ${t.note || catMap.get(t.categoryId) || "GD"}`.slice(0, 32),
              value: `${t.type === "income" ? "+" : "-"}${fmtMoney(t.amount)}`,
              tone: t.type === "income" ? "income" : "expense",
            })),
          },
        ],
        actions: [
          { label: "🔍 Mở mục mới nhất", type: "open_tx", txId: hits[0].id },
          { label: "📄 Mở Sổ GD", type: "nav", target: "transactions" },
        ],
      });
    }

    // 7. Spending / Income stats query
    const isQuestion =
      /\b(bao nhieu|may|het may|tieu gi|chi gi|thu gi|thong ke|tong ket|xem chi|hom nay tieu|tuan nay tieu|thang nay tieu)\b/.test(normStr) ||
      /\?$/.test(raw.trim());
    if (isQuestion) {
      const range = extractTimeRange(normStr);
      const askIncome = /\b(thu nhap|luong|tien ve|kiem duoc|thu vao)\b/.test(normStr) && !/\b(chi|tieu)\b/.test(normStr);
      const askExpense = !askIncome;
      const filterCat = detectCategoryHintFromText(normStr, askIncome ? "income" : "expense");
      const txs = (State.transactions || []).filter((t) => {
        if (!t || !t.date || t.type === "transfer") return false;
        if (t.date < range.startStr || t.date > range.endStr) return false;
        if (askIncome && t.type !== "income") return false;
        if (askExpense && /\b(tieu|chi|xai|het)\b/.test(normStr) && t.type !== "expense") return false;
        if (filterCat && t.categoryId !== filterCat.id) return false;
        return true;
      });

      let sumExp = 0;
      let sumInc = 0;
      const byCat = new Map();
      const catLookup = new Map((State.categories || []).map((c) => [c.id, c.name]));

      txs.forEach((t) => {
        const a = Number(t.amount) || 0;
        if (t.type === "expense") {
          sumExp += a;
          const cname = catLookup.get(t.categoryId) || "Chi tiêu";
          byCat.set(cname, (byCat.get(cname) || 0) + a);
        } else if (t.type === "income") {
          sumInc += a;
        }
      });

      if (filterCat) {
        const total = askIncome ? sumInc : sumExp;
        return pushChatMessage({
          role: "bot",
          badge: `Thống kê ${range.label}`,
          text: `${askIncome ? "Thu" : "Chi"} cho **${filterCat.name}** trong **${range.label}** là **${fmtMoney(total)}** (${txs.length} giao dịch).`,
          actions: [{ label: "📊 Mở Báo cáo", type: "nav", target: "analytics" }],
        });
      }

      const topCats = [...byCat.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([label, val]) => ({ label, value: fmtMoney(val), tone: "expense" }));

      const summaryText = askIncome
        ? `Trong **${range.label}** bạn đã nhận thu nhập **+${fmtMoney(sumInc)}**.`
        : `Trong **${range.label}**: Chi **-${fmtMoney(sumExp)}**${sumInc > 0 ? ` · Thu **+${fmtMoney(sumInc)}**` : ""} (${txs.length} giao dịch).`;

      return pushChatMessage({
        role: "bot",
        badge: `Tổng kết ${range.label}`,
        text: summaryText,
        cards: topCats.length ? [{ title: "Top danh mục chi", rows: topCats }] : [],
        actions: [{ label: "📄 Xem Giao dịch", type: "nav", target: "transactions" }],
      });
    }

    return null;
  }

  /* ------------------------------------------------------------------------
     CROSS-MODULE CREATION HANDLERS
     ------------------------------------------------------------------------ */
  async function handleCrossModuleActions(raw, normStr) {
    // 1. Navigation shortcuts
    const navMatch = /^(?:mo|xem|chuyen sang|vao|di toi)\s+(.+)$/.exec(normStr);
    if (navMatch) {
      const targetTxt = navMatch[1];
      const navMap = [
        { kws: ["bao cao", "phan tich", "thong ke"], tab: "analytics", name: "Báo cáo" },
        { kws: ["vi", "tai khoan"], tab: "wallets", name: "Ví tài khoản" },
        { kws: ["giao dich", "so thu chi", "lich su"], tab: "transactions", name: "Giao dịch" },
        { kws: ["cho vay", "so no", "vay no"], tab: "loans", name: "Sổ Cho Vay" },
        { kws: ["tra gop", "mua tra gop"], tab: "installments", name: "Mua Trả Góp" },
        { kws: ["tai xe", "chay xe"], tab: "driver", name: "Tài Xế Công Nghệ" },
        { kws: ["nhat ky", "cam xuc"], tab: "journal", name: "Nhật ký" },
        { kws: ["ban do", "map"], tab: "map", name: "Bản đồ" },
        { kws: ["ngan sach", "han muc"], tab: "budgets", name: "Ngân sách" },
        { kws: ["dinh ky"], tab: "recurring", name: "Định kỳ" },
        { kws: ["cai dat", "setting"], tab: "settings", name: "Cài đặt" },
      ];
      const found = navMap.find((x) => x.kws.some((k) => targetTxt.includes(k)));
      if (found && typeof switchActiveScreen === "function") {
        closeSmartChatbotPopover();
        if (typeof closeModalSmooth === "function") closeModalSmooth("smartChatbotModal");
        switchActiveScreen(found.tab);
        return pushChatMessage({
          role: "bot",
          badge: "Điều hướng",
          text: `Đã chuyển sang trang **${found.name}** cho bạn.`,
        });
      }
    }

    // 2. Quick Journal entry ("nhật ký ..." or "ghi nhật ký ...")
    const jrnMatch = raw.match(/^(?:viết\s+|ghi\s+)?(?:nhật\s*ký|nhat\s*ky)\s*[:\-]?\s*(.+)$/i);
    if (jrnMatch && jrnMatch[1]) {
      const content = jrnMatch[1].trim();
      const cn = normVn(content);
      let mood = "happy";
      let score = 4;
      if (/(tuyet voi|hanh phuc|sung suong|qua da|may man|xuat sac)/.test(cn)) {
        mood = "great";
        score = 5;
      } else if (/(buon|chan|khoc|that vong|tuc)/.test(cn)) {
        mood = "sad";
        score = 2;
      } else if (/(met|uong oai|stress|ap luc|om|benh)/.test(cn)) {
        mood = "tired";
        score = 1;
      } else if (/(binh thuong|on dinh|tam on)/.test(cn)) {
        mood = "neutral";
        score = 3;
      }

      let loc = null;
      if (typeof getAutoLocationForSmartExpense === "function") {
        try {
          loc = await getAutoLocationForSmartExpense(1200);
        } catch {}
      }
      const now = Date.now();
      const entry = {
        id: `jrn_chat_${now}`,
        date: todayStr(),
        subject: content.split(/[.!?\n]/)[0].slice(0, 48) || "Nhật ký nhanh",
        content,
        mood,
        moodScore: score,
        disciplineRating: score,
        tags: ["#Chatbot"],
        location: loc ? { name: loc.address || loc.road || "Vị trí hiện tại", lat: loc.lat, lng: loc.lng } : null,
        photos: [],
        videos: [],
        audios: [],
        createdAt: now,
      };
      if (typeof DB !== "undefined" && DB.put) await DB.put("journals", entry);
      if (!Array.isArray(State.journals)) State.journals = [];
      State.journals.unshift(entry);
      if (typeof renderAllScreens === "function") renderAllScreens();
      _chatRuntime.lastAction = { kind: "journal", ids: [entry.id], label: entry.subject };

      return pushChatMessage({
        role: "bot",
        badge: "Đã lưu Nhật ký",
        text: `Đã ghi trang nhật ký "${entry.subject}"${loc ? ` · 📍 ${loc.road || loc.address.split(",")[0]}` : ""}.`,
        actions: [
          { label: "↩️ Hoàn tác", type: "undo" },
          { label: "📔 Mở Nhật ký", type: "nav", target: "journal" },
        ],
      });
    }

    // 3. Split Bill ("chia bill lẩu 600k 3 người Nam, Huy")
    if (/\b(chia bill|chia tien|split bill)\b/.test(normStr)) {
      const { amount } = extractAmountFromStr(raw);
      const countMatch = normStr.match(/(\d+)\s*(?:nguoi|ng|ban|mem)\b/);
      const peopleCount = countMatch ? Math.min(20, Math.max(2, parseInt(countMatch[1], 10))) : 2;
      if (amount > 0 && typeof computeSplitBillShares === "function") {
        const namesPart = raw.replace(/^.*?(?:nguoi|người|ban|bạn)\s*[:\-]?\s*/i, "");
        const hasExplicitNames = namesPart !== raw && namesPart.length < raw.length;
        const split = computeSplitBillShares(amount, peopleCount, hasExplicitNames ? namesPart : "");
        const now = Date.now();
        const today = todayStr();
        const walletId = detectWalletFromText(raw)?.id || State.wallets?.[0]?.id || "w_cash";
        const expCat = State.categories?.find((c) => c.id === "c_food") || State.categories?.find((c) => c.type === "expense");

        // Record my share as expense + create receivable loans for friends
        const myTx = {
          id: `tx_split_${now}`,
          type: "expense",
          amount: split.myShare,
          categoryId: expCat?.id || "c_food",
          walletId,
          date: today,
          note: `Chia bill (${split.count} người · phần mình)`,
          createdAt: now,
        };
        await commitSingleTransaction(myTx);

        const createdLoanIds = [];
        for (let i = 0; i < split.friendShares.length; i++) {
          const fs = split.friendShares[i];
          const loanRec = {
            id: `loan_split_${now}_${i}`,
            direction: "lend",
            personName: fs.debtorName,
            phone: "",
            principal: fs.amount,
            paidAmount: 0,
            settled: false,
            interestMode: "none",
            interestRatePct: 0,
            installmentsCount: 1,
            startDate: today,
            dueDate: "",
            walletId,
            note: `Chia bill tổng ${fmtMoney(split.total)}`,
            repayments: [],
            createdAt: now + i,
            updatedAt: now + i,
          };
          if (typeof DB !== "undefined" && DB.put) await DB.put("loans", loanRec);
          if (!Array.isArray(State.loans)) State.loans = [];
          State.loans.unshift(loanRec);
          createdLoanIds.push(loanRec.id);
        }
        if (typeof renderAllScreens === "function") renderAllScreens();
        _chatRuntime.lastAction = {
          kind: "split_bill",
          loanIds: createdLoanIds,
          txIds: [myTx.id],
          label: `chia bill ${fmtMoney(amount)}`,
        };

        return pushChatMessage({
          role: "bot",
          badge: "Đã chia bill",
          text: `Tổng **${fmtMoney(split.total)}** chia **${split.count} người**: phần bạn **-${fmtMoney(split.myShare)}** + đã tạo **${split.friendShares.length} phiếu thu hộ** trong Sổ Cho Vay.`,
          cards: [
            {
              title: "Chi tiết chia bill",
              rows: [
                { label: "Phần của bạn", value: `-${fmtMoney(split.myShare)}`, tone: "expense" },
                ...split.friendShares.slice(0, 4).map((f) => ({ label: `${f.debtorName} nợ`, value: `+${fmtMoney(f.amount)}`, tone: "income" })),
              ],
            },
          ],
          actions: [
            { label: "↩️ Hoàn tác", type: "undo" },
            { label: "🤝 Mở Sổ Cho Vay", type: "nav", target: "loans" },
          ],
        });
      }
    }

    // 4. Quick Driver Trip ("+1 cuốc Grab 65k 5km" or "cuốc grab 65k")
    if (/\b(cuoc|chay cuoc|chay grab|chay be|chay xanh sm|cuoc xe)\b/.test(normStr)) {
      const { amount, cleaned } = extractAmountFromStr(raw.replace(/\d+(?:[.,]\d+)?\s*km\b/gi, ""));
      if (amount > 0 && typeof computeDriverTripFinance === "function") {
        const kmMatch = normStr.match(/(\d+(?:[.,]\d+)?)\s*km\b/);
        const km = kmMatch ? parseFloat(kmMatch[1].replace(",", ".")) : 0;
        let platform = "grab";
        if (/\bbe\b/.test(normStr)) platform = "be";
        else if (/\bxanh sm\b/.test(normStr)) platform = "xanhsm";
        else if (/\bshopee/.test(normStr)) platform = "shopeefood";
        else if (/\bahamove\b/.test(normStr)) platform = "ahamove";
        else if (/\bkhach ngoai\b/.test(normStr)) platform = "outside";

        const defaults = { grab: 27.2, be: 25, xanhsm: 25, shopeefood: 20, ahamove: 20, outside: 0 };
        const commPct = Number(State.settings?.driver_platform_commissions?.[platform] ?? defaults[platform]) || 0;
        const payMethod = /\b(vi|app|ck|chuyen khoan)\b/.test(normStr) ? "app" : "cash";

        if (!State.activeDriverShift) {
          State.activeDriverShift = {
            id: `shift_${Date.now()}`,
            date: todayStr(),
            startedAt: Date.now(),
            endedAt: null,
            odoStart: Number(State.settings?.driver_odo_km) || 0,
            odoEnd: 0,
            fuelCost: 0,
            rewardGoalCount: Number(State.settings?.driver_reward_goal) || 20,
            trips: [],
            status: "active",
          };
        }

        const fin = computeDriverTripFinance({ fare: amount, tip: 0, commissionPct: commPct, paymentMethod: payMethod, codAdvance: 0 });
        const trip = {
          id: `trip_chat_${Date.now()}`,
          platform,
          km,
          paymentMethod: payMethod,
          timestamp: Date.now(),
          ...fin,
        };
        State.activeDriverShift.trips.push(trip);
        if (platform !== "outside") {
          State.driverWalletBalances[platform] = (Number(State.driverWalletBalances[platform]) || 0) + fin.appWalletDelta;
        }
        if (km > 0) {
          const nextOdo = (Number(State.settings?.driver_odo_km) || 0) + km;
          if (!State.settings) State.settings = {};
          State.settings.driver_odo_km = nextOdo;
          try { localStorage.setItem("finmaster_driver_odo", String(nextOdo)); } catch {}
          if (typeof DB !== "undefined" && DB.put) {
            await DB.put("settings", { key: "driver_odo_km", value: nextOdo });
          }
        }
        try {
          localStorage.setItem("finmaster_active_driver_shift", JSON.stringify(State.activeDriverShift));
          localStorage.setItem("finmaster_driver_wallets", JSON.stringify(State.driverWalletBalances || {}));
        } catch {}
        if (typeof renderAllScreens === "function") renderAllScreens();
        if (typeof SoundEngine !== "undefined") SoundEngine.play("success");

        _chatRuntime.lastAction = { kind: "driver_trip", ids: [trip.id], label: `${platform.toUpperCase()} +${fmtMoney(fin.netFare)}` };

        return pushChatMessage({
          role: "bot",
          badge: "Đã ghi cuốc xe",
          text: `Đã ghi cuốc **${platform.toUpperCase()}** cước **${fmtMoney(amount)}**${km > 0 ? ` (${km} km)` : ""} → Thực nhận **+${fmtMoney(fin.netFare)}**.`,
          actions: [
            { label: "↩️ Hoàn tác", type: "undo" },
            { label: "🛵 Mở Tài xế", type: "nav", target: "driver" },
          ],
        });
      }
    }

    // 5. Internal Wallet Transfer ("Chuyển 2tr từ Ngân hàng sang Tiền mặt", "Rút 500k về Tiền mặt")
    const hasExplicitTransferCue =
      /(?:^|\s)(?:tu\s+.+\s+(?:sang|qua|den|ve|toi)|(?:chuyen khoan|chuyen tien|chuyen vi|rut\s+.+\s+ve|nap\s+.+\s+vao))\b/.test(normStr) ||
      (/\bchuyen\b/.test(normStr) && /\b(?:sang|qua)\b/.test(normStr));
    if (hasExplicitTransferCue) {
      const { amount } = extractAmountFromStr(raw);
      const wallets = Array.isArray(State.wallets) ? State.wallets : [];
      if (amount > 0 && wallets.length >= 2) {
        let fromW = null;
        let toW = null;
        const fromToMatch = raw.match(/(?:từ|tu)\s+(.+?)\s+(?:sang|qua|đến|den|về|ve|tới|toi)\s+(.+)$/i);
        if (fromToMatch) {
          fromW = detectWalletFromText(fromToMatch[1]);
          toW = detectWalletFromText(fromToMatch[2]);
        } else {
          toW = detectWalletFromText(raw);
          fromW = wallets.find((w) => w.id !== toW?.id) || wallets[0];
        }
        if (fromW && toW && fromW.id !== toW.id) {
          const now = Date.now();
          const tfTx = {
            id: `tx_tf_chat_${now}`,
            type: "transfer",
            amount,
            fromWalletId: fromW.id,
            toWalletId: toW.id,
            date: todayStr(),
            note: `Chuyển từ ${fromW.name} → ${toW.name}`,
            createdAt: now,
          };
          await commitSingleTransaction(tfTx);
          _chatRuntime.lastAction = { kind: "tx", ids: [tfTx.id], label: tfTx.note };
          return pushChatMessage({
            role: "bot",
            badge: "Đã chuyển ví",
            text: `Đã chuyển **${fmtMoney(amount)}** từ **${fromW.name}** sang **${toW.name}**.`,
            actions: [
              { label: "↩️ Hoàn tác", type: "undo" },
              { label: "👛 Mở Ví", type: "nav", target: "wallets" },
            ],
          });
        }
      }
    }

    // 6. Direct Loan Collection / Repayment ("Nam trả nợ 500k", "Thu nợ Nam 300k", "Trả nợ Tuấn")
    if (/\b(tra no|thu no|hoan no)\b/.test(normStr) && typeof window.executeLoanRepayment === "function") {
      const loans = (State.loans || []).filter((l) => {
        const m = typeof computeLoanMath === "function" ? computeLoanMath(l) : { isSettled: l.settled };
        return !m.isSettled;
      });
      const hitLoan = loans.find((l) => l.personName && normStr.includes(normVn(l.personName)));
      if (hitLoan) {
        const m = computeLoanMath(hitLoan);
        const { amount } = extractAmountFromStr(raw);
        const payAmt = amount > 0 ? amount : m.remaining;
        const walletId = detectWalletFromText(raw)?.id || hitLoan.walletId || "w_cash";
        const ok = await window.executeLoanRepayment(hitLoan.id, payAmt, walletId);
        if (ok) {
          const remAfter = Math.max(0, m.remaining - payAmt);
          return pushChatMessage({
            role: "bot",
            badge: "Đã thu/trả nợ",
            text: `Đã ghi nhận **${fmtMoney(payAmt)}** cho khoản với **${hitLoan.personName}**${remAfter > 0 ? ` · Còn lại **${fmtMoney(remAfter)}**` : " · 🎉 Đã tất toán xong!"}.`,
            actions: [{ label: "🤝 Mở Sổ Cho Vay", type: "nav", target: "loans" }],
          });
        }
      }
    }

    // 7. Savings Goal Deposit ("Bỏ ống 500k", "Nạp tiết kiệm 1tr Quỹ Dự Phòng")
    if (/\b(bo ong|nap tiet kiem|gui tiet kiem|tiet kiem them)\b/.test(normStr)) {
      const { amount } = extractAmountFromStr(raw);
      const goals = Array.isArray(State.savingsGoals) ? State.savingsGoals : [];
      if (amount > 0 && goals.length > 0) {
        const targetGoal = goals.find((g) => g.name && normStr.includes(normVn(g.name))) || goals[0];
        targetGoal.currentAmount = (Number(targetGoal.currentAmount) || 0) + amount;
        if (typeof DB !== "undefined" && DB.put) {
          await DB.put("savings_goals", targetGoal);
        }
        const wallet = detectWalletFromText(raw) || State.wallets?.find((w) => w.isDefault) || State.wallets?.[0];
        if (wallet) {
          wallet.balance = (Number(wallet.balance) || 0) - amount;
          if (typeof DB !== "undefined" && DB.put) {
            await DB.put("wallets", wallet);
          }
        }
        if (typeof renderAllScreens === "function") renderAllScreens();
        if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
        _chatRuntime.lastAction = { kind: "savings_deposit", goalId: targetGoal.id, amount, walletId: wallet?.id || null };

        const pct = targetGoal.targetAmount > 0 ? Math.min(100, Math.round((targetGoal.currentAmount / targetGoal.targetAmount) * 100)) : 0;
        return pushChatMessage({
          role: "bot",
          badge: "Đã bỏ ống tiết kiệm",
          text: `Đã nạp **+${fmtMoney(amount)}** vào **${targetGoal.name}** (hiện đạt **${pct}%** · ${fmtMoney(targetGoal.currentAmount)}).`,
          actions: [
            { label: "↩️ Hoàn tác", type: "undo" },
            { label: "🐖 Mở Tiết kiệm", type: "nav", target: "savings" },
          ],
        });
      }
    }

    // 8. Installment Period Payment ("Đóng kỳ trả góp", "Đóng góp iPhone")
    if (/\b(?:dong ky tra gop|dong tra gop|tra gop ky|dong gop)\b/.test(normStr) && typeof window.payNextInstallmentPeriod === "function") {
      const activeInsts = (State.installments || []).filter((it) => {
        const m = typeof computeInstallmentMath === "function" ? computeInstallmentMath(it) : { isSettled: it.settled };
        return !m.isSettled;
      });
      const hitInst = activeInsts.find((it) => it.itemName && normStr.includes(normVn(it.itemName))) || activeInsts[0];
      if (hitInst) {
        await window.payNextInstallmentPeriod(hitInst.id);
        const mAfter = typeof computeInstallmentMath === "function" ? computeInstallmentMath(hitInst) : {};
        return pushChatMessage({
          role: "bot",
          badge: "Đã đóng kỳ góp",
          text: `Đã đóng kỳ **${hitInst.paidMonths}/${hitInst.totalMonths}** cho **${hitInst.itemName}** (${fmtMoney(mAfter.monthlyPayment || 0)}).`,
          actions: [{ label: "🛍️ Mở Trả góp", type: "nav", target: "installments" }],
        });
      }
    }

    // 9. Set Budget Limit Command ("Đặt hạn mức ăn uống 4tr", "Đặt ngân sách tháng 15tr")
    if (/^(dat|thiet lap|chinh|sua)\s+(?:han muc|ngan sach)\b/.test(normStr)) {
      const { amount } = extractAmountFromStr(raw);
      if (amount > 0) {
        if (/\b(thang|tong)\b/.test(normStr) && !detectCategoryHintFromText(normStr, "expense")) {
          const prev = Number(State.settings?.monthly_budget) || 15000000;
          if (!State.settings) State.settings = {};
          State.settings.monthly_budget = amount;
          if (typeof DB !== "undefined" && DB.put) {
            await DB.put("settings", { key: "monthly_budget", value: amount });
          }
          if (typeof renderAllScreens === "function") renderAllScreens();
          _chatRuntime.lastAction = { kind: "budget_set", budgetScope: "monthly", prevVal: prev };
          return pushChatMessage({
            role: "bot",
            badge: "Đã đặt ngân sách",
            text: `Đã cập nhật ngân sách tổng tháng thành **${fmtMoney(amount)}**.`,
            actions: [
              { label: "↩️ Hoàn tác", type: "undo" },
              { label: "🎯 Mở Ngân sách", type: "nav", target: "budgets" },
            ],
          });
        }
        const cat = detectCategoryHintFromText(normStr, "expense");
        if (cat) {
          if (!State.categoryBudgets) State.categoryBudgets = {};
          const prev = State.categoryBudgets[cat.id] || 0;
          State.categoryBudgets[cat.id] = amount;
          if (typeof DB !== "undefined" && DB.put) {
            await DB.put("category_budgets", { categoryId: cat.id, amount });
          }
          if (typeof renderAllScreens === "function") renderAllScreens();
          _chatRuntime.lastAction = { kind: "budget_set", budgetScope: "category", catId: cat.id, prevVal: prev };
          return pushChatMessage({
            role: "bot",
            badge: "Đã đặt hạn mức",
            text: `Đã đặt hạn mức cho **${cat.name}** là **${fmtMoney(amount)}/tháng**.`,
            actions: [
              { label: "↩️ Hoàn tác", type: "undo" },
              { label: "🎯 Mở Ngân sách", type: "nav", target: "budgets" },
            ],
          });
        }
      }
    }

    // 10. Recurring Create / Pause-Resume ("Định kỳ tiền nhà 3tr5 ngày 5 hàng tháng", "Tạm dừng định kỳ Netflix")
    if (/\b(?:tao |them |lap )?dinh ky\b/.test(normStr)) {
      if (/\b(tam dung|tat|ngung|bat lai|mo lai|kich hoat)\b/.test(normStr)) {
        const list = Array.isArray(State.recurring) ? State.recurring : [];
        const enableFlag = /\b(bat lai|mo lai|kich hoat)\b/.test(normStr);
        const hitRec = list.find((r) => r.title && normStr.includes(normVn(r.title)));
        if (hitRec) {
          hitRec.active = enableFlag;
          if (typeof DB !== "undefined" && DB.put) await DB.put("recurring", hitRec);
          if (typeof renderAllScreens === "function") renderAllScreens();
          return pushChatMessage({
            role: "bot",
            badge: enableFlag ? "Đã bật định kỳ" : "Đã tạm dừng định kỳ",
            text: `${enableFlag ? "Đã kích hoạt lại" : "Đã tạm dừng"} lịch định kỳ **${hitRec.title}** (${fmtMoney(hitRec.amount)}/tháng).`,
            actions: [{ label: "🔁 Mở Định kỳ", type: "nav", target: "recurring" }],
          });
        }
      }

      const dayMatch = raw.match(/\bngày\s*(\d{1,2})\b/i);
      const dayOfMonth = dayMatch ? Math.min(28, Math.max(1, parseInt(dayMatch[1], 10))) : new Date().getDate();
      const withoutDay = dayMatch ? raw.replace(dayMatch[0], " ") : raw;
      const { amount, cleaned } = extractAmountFromStr(withoutDay);
      if (amount > 0) {
        const recType = /\b(luong|thuong|thu nhap|tien ve|cho thue)\b/.test(normStr) ? "income" : "expense";
        const cat = detectCategoryHintFromText(normStr, recType) || (State.categories || []).find((c) => c.type === recType);
        const wallet = detectWalletFromText(raw) || State.wallets?.find((w) => w.id === "w_bank") || State.wallets?.[0];
        const title = cleaned
          .replace(/(?:tạo|thêm|lập)?\s*(?:khoản\s+)?định\s*kỳ\s*/gi, "")
          .replace(/\b(?:hàng tháng|hang thang|mỗi tháng|moi thang|hàng\s*$)/gi, "")
          .replace(/\s+/g, " ")
          .trim() || (cat?.name || "Định kỳ mới");
        const now = Date.now();
        const recObj = {
          id: `rec_chat_${now}`,
          title: title.charAt(0).toUpperCase() + title.slice(1),
          type: recType,
          amount,
          categoryId: cat?.id || (recType === "income" ? "c_salary" : "c_bills"),
          walletId: wallet?.id || "w_bank",
          startDate: todayStr(),
          dayOfMonth,
          lastExecutedDate: null,
          isWork: /\b(di lam|cong viec|cong ty|cty)\b/.test(normStr),
          active: true,
        };
        if (typeof DB !== "undefined" && DB.put) await DB.put("recurring", recObj);
        if (!Array.isArray(State.recurring)) State.recurring = [];
        State.recurring.push(recObj);
        if (typeof renderAllScreens === "function") renderAllScreens();
        if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
        _chatRuntime.lastAction = { kind: "recurring_create", recId: recObj.id, label: recObj.title };
        return pushChatMessage({
          role: "bot",
          badge: "Đã tạo Định kỳ",
          text: `Đã lên lịch định kỳ **${recObj.title}** (${recType === "income" ? "+" : "-"}${fmtMoney(amount)} vào ngày **${dayOfMonth}** hàng tháng).`,
          actions: [
            { label: "↩️ Hoàn tác", type: "undo" },
            { label: "🔁 Mở Định kỳ", type: "nav", target: "recurring" },
          ],
        });
      }
    }

    // 11. Driver ODO Update & Maintenance Reset ("ODO 28500km", "Vừa thay nhớt 120k")
    if (
      /\b(cap nhat odo|odo|cong to met)\b/.test(normStr) ||
      (/\b(thay nhot|nhot may|nhot lap|day curoa|nhong sen|vo lop|bo thang)\b/.test(normStr) && !/\b(bao nhieu|khi nao|den han)\b/.test(normStr))
    ) {
      let curOdo = Number(State.settings?.driver_odo_km) || 0;
      const odoKmMatch = raw.match(/\b(\d{3,6})(?:\s*km)?\b/i);
      if (/\bodo\b/.test(normStr) && odoKmMatch) {
        curOdo = Math.max(curOdo, parseInt(odoKmMatch[1], 10));
        if (!State.settings) State.settings = {};
        State.settings.driver_odo_km = curOdo;
        try { localStorage.setItem("finmaster_driver_odo", String(curOdo)); } catch {}
        if (typeof DB !== "undefined" && DB.put) await DB.put("settings", { key: "driver_odo_km", value: curOdo });
      }

      const maintList = Array.isArray(State.driverMaintenance) ? State.driverMaintenance : [];
      let resetItem = null;
      if (/\b(thay |bao duong )/.test(normStr) && maintList.length) {
        if (/lap|hop so/.test(normStr)) resetItem = maintList.find((m) => m.id === "dm_gear");
        else if (/sen|curoa|day/.test(normStr)) resetItem = maintList.find((m) => m.id === "dm_belt");
        else if (/lop|vo|thang|phanh/.test(normStr)) resetItem = maintList.find((m) => m.id === "dm_brake");
        else if (/nhot/.test(normStr)) resetItem = maintList.find((m) => m.id === "dm_oil") || maintList[0];
        if (resetItem) {
          resetItem.lastOdoKm = curOdo;
          resetItem.updatedAt = Date.now();
          if (typeof DB !== "undefined" && DB.put) await DB.put("driver_maintenance", resetItem);
        }
      }

      const { amount } = extractAmountFromStr(raw);
      let recordedCostNote = "";
      if (amount > 0 && /\b(thay|bao duong)\b/.test(normStr)) {
        const expCat = State.categories?.find((c) => c.id === "c_transport") || State.categories?.find((c) => c.type === "expense");
        const w = detectWalletFromText(raw) || State.wallets?.[0];
        const txObj = {
          id: `tx_drv_maint_${Date.now()}`,
          type: "expense",
          amount,
          categoryId: expCat?.id || "c_transport",
          walletId: w?.id || "w_cash",
          date: todayStr(),
          note: resetItem ? `Bảo dưỡng: ${resetItem.title}` : "Bảo dưỡng xe",
          isWork: true,
          createdAt: Date.now(),
        };
        await commitSingleTransaction(txObj);
        recordedCostNote = ` & ghi chi -${fmtMoney(amount)}`;
      } else if (typeof renderAllScreens === "function") {
        renderAllScreens();
      }

      const gauges = maintList.slice(0, 3).map((m) => {
        const st = typeof computeMaintenanceStatus === "function"
          ? computeMaintenanceStatus(m, curOdo)
          : { driven: Math.max(0, curOdo - (m.lastOdoKm || 0)), intervalKm: m.intervalKm || 1500 };
        return {
          label: `${m.title}`,
          current: st.driven,
          target: m.intervalKm || 1500,
          tone: st.isDue ? "danger" : st.isWarn ? "warn" : "ok",
        };
      });

      return pushChatMessage({
        role: "bot",
        badge: resetItem ? "Đã bảo dưỡng & reset ODO" : "Đã cập nhật ODO",
        text: resetItem
          ? `Đã reset mốc **${resetItem.title}** tại **${curOdo.toLocaleString("vi-VN")} km**${recordedCostNote}.`
          : `Đồng hồ ODO xe đã cập nhật lên **${curOdo.toLocaleString("vi-VN")} km**.`,
        gauges,
        actions: [{ label: "🛵 Mở bảng Tài xế", type: "nav", target: "driver" }],
      });
    }

    return null;
  }

  /* ------------------------------------------------------------------------
     BANK SMS / NOTIFICATION PASTE PARSER IN CHAT
     ------------------------------------------------------------------------ */
  function looksLikeBankSmsText(raw) {
    const s = String(raw || "");
    const hasStrongSmsStructure =
      /(?:^|\s)(?:VCB|TCB|MBBank|MB|ACB|BIDV|TPBank|VPBank|Timo|ZaloPay)\s*[:\-]|(?:So TK|Tai khoan|TK\s*[:\-]?\s*[\dxX*]{3,}|SD\s*:|So du\s*:|ND\s*:|Noi dung\s*:|bien dong so du)/i.test(s);
    const hasMultiSepVnd = /[+-]\s*\d{1,3}(?:[.,]\d{3})+\s*(?:VND|VNĐ|đ|d)?\b/i.test(s);
    const hasMomoNotif =
      /\b(?:MoMo|ZaloPay)\b/i.test(s) &&
      (hasMultiSepVnd || /(?:ma giao dich|thanh cong|so du|bien dong|tu tai khoan)/i.test(s));
    return hasStrongSmsStructure || hasMultiSepVnd || hasMomoNotif;
  }

  function tryHandleBankSmsPaste(raw) {
    if (!looksLikeBankSmsText(raw) || typeof parseBankImportText !== "function") return null;
    const rows = parseBankImportText(raw).filter((r) => r && r.amount > 0);
    if (!rows.length) return null;

    _chatRuntime.pendingSmsRows = rows;
    const first = rows[0];
    return pushChatMessage({
      role: "bot",
      badge: `Đọc SMS (${rows.length} GD)`,
      text:
        rows.length === 1
          ? `Mình đọc được từ SMS: **${first.note}** (${first.type === "income" ? "+" : "-"}${fmtMoney(first.amount)} · ${first.categoryName}). Lưu vào sổ nhé?`
          : `Mình tách được **${rows.length} giao dịch** từ tin nhắn ngân hàng:`,
      cards: [
        {
          title: "Giao dịch bóc tách",
          rows: rows.slice(0, 4).map((r) => ({
            label: `${r.note} (${r.categoryName})`.slice(0, 34),
            value: `${r.type === "income" ? "+" : "-"}${fmtMoney(r.amount)}`,
            tone: r.type === "income" ? "income" : "expense",
          })),
        },
      ],
      actions: [
        { label: `✓ Lưu ${rows.length} khoản`, type: "sms_save" },
        { label: "✕ Bỏ qua", type: "sms_cancel" },
      ],
    });
  }

  async function commitPendingBankSmsRows() {
    const rows = _chatRuntime.pendingSmsRows;
    _chatRuntime.pendingSmsRows = null;
    if (!Array.isArray(rows) || !rows.length) return null;
    const defaultW = State.wallets?.find((w) => w.isDefault)?.id || State.wallets?.[0]?.id || "w_cash";
    const now = Date.now();
    const ids = [];
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const txObj = {
        id: `tx_sms_${now}_${i}`,
        amount: r.amount,
        type: r.type,
        categoryId: r.categoryId || (State.categories?.[0]?.id || "c_other_exp"),
        walletId: defaultW,
        date: r.date || todayStr(),
        note: r.note,
        isWork: false,
        createdAt: now + i,
      };
      if (typeof DB !== "undefined" && DB.put) await DB.put("transactions", txObj);
      if (!Array.isArray(State.transactions)) State.transactions = [];
      State.transactions.unshift(txObj);
      ids.push(txObj.id);
    }
    if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
    if (typeof renderAllScreens === "function") renderAllScreens();
    _chatRuntime.lastAction = { kind: ids.length > 1 ? "batch_tx" : "tx", ids, label: `${ids.length} GD SMS` };
    return pushChatMessage({
      role: "bot",
      badge: "Đã lưu SMS",
      text: `Đã ghi nhận **${ids.length} giao dịch** từ tin nhắn ngân hàng.`,
      actions: [{ label: "↩️ Hoàn tác", type: "undo" }],
    });
  }

  /* ------------------------------------------------------------------------
     SMART MULTI-ITEM SPLITTER & TRANSACTION PROCESSOR
     ------------------------------------------------------------------------ */
  function splitPotentialMultiItems(raw) {
    const clean = String(raw || "").trim();
    if (!clean) return [];
    if (clean.includes("\n") || clean.includes(";")) {
      return clean.split(/[\n;]+/).map((x) => x.trim()).filter(Boolean);
    }
    if (clean.includes(",")) {
      const parts = clean.split(",").map((x) => x.trim()).filter(Boolean);
      const amountCount = parts.filter((p) => extractAmountFromStr(p).amount > 0).length;
      if (parts.length >= 2 && amountCount >= 2) return parts;
    }
    return [clean];
  }

  async function processSingleParsedCandidate(parsed, opts = {}) {
    const cats = State.categories || [];
    const matchedCat =
      parsed.matchedCategory ||
      parsed.suggestedCategory ||
      detectCategoryHintFromText(normVn(parsed.note || parsed.candidateCategoryName), parsed.type) ||
      cats.find((c) => c.type === parsed.type);

    let loc = null;
    if (typeof getAutoLocationForSmartExpense === "function") {
      try {
        loc = await getAutoLocationForSmartExpense(1200);
      } catch {}
    }

    const wallet = (State.wallets || []).find((w) => w.id === parsed.walletId) || State.wallets?.[0];
    const now = Date.now();
    const txObj = {
      id: `tx_chat_${now}_${Math.floor(Math.random() * 999)}`,
      amount: Math.round(Number(parsed.amount) || 0),
      type: parsed.type === "income" ? "income" : "expense",
      categoryId: matchedCat ? matchedCat.id : parsed.type === "income" ? "c_salary" : "c_other_exp",
      walletId: wallet ? wallet.id : "w_cash",
      date: parsed.date || todayStr(),
      note: parsed.note || matchedCat?.name || "Ghi nhanh",
      isWork: Boolean(parsed.isWork) || /\b(di lam|cong ty|cty|cong tac|van phong|ca lam)\b/.test(normVn(parsed.note || "")),
      isDebt: Boolean(parsed.isDebt && parsed.type === "expense"),
      debtorName: parsed.debtorName || "",
      debtSettled: false,
      location: loc || null,
      locationName: loc ? loc.road || loc.address || null : null,
      createdAt: now,
    };

    // Duplicate or Spending Anomaly Check before saving (unless forced)
    if (!opts.bypassGuard && typeof checkTransactionDuplicateOrAnomaly === "function") {
      const guard = checkTransactionDuplicateOrAnomaly(txObj, State.transactions || []);
      if (guard.isDuplicate || guard.isAnomaly) {
        _chatRuntime.pendingConfirm = {
          kind: "anomaly_tx",
          txObj,
          catName: matchedCat?.name || "Giao dịch",
          walletName: wallet?.name || "Ví",
          guard,
        };
        const reason = guard.isDuplicate
          ? `khoản này **giống hệt một giao dịch vừa ghi** (${txObj.note} · ${fmtMoney(txObj.amount)})`
          : `khoản **${matchedCat?.name || "này"}** (${fmtMoney(txObj.amount)}) **cao gấp ${guard.anomaly.ratio}×** mức trung bình (${fmtMoney(guard.anomaly.avgAmount)})`;

        return pushChatMessage({
          role: "bot",
          badge: "Cảnh báo trước khi lưu",
          text: `Khoan đã! Mình thấy ${reason}. Bạn vẫn muốn lưu chứ?`,
          actions: [
            { label: "✓ Vẫn lưu", type: "confirm_anomaly", val: "yes" },
            { label: "✕ Hủy bỏ", type: "confirm_anomaly", val: "no" },
          ],
        });
      }
    }

    // If explicitly an IOU debt ("Cho Nam mượn 500k"), also create linked Loan record cleanly!
    if (txObj.isDebt && txObj.debtorName) {
      const loanId = `loan_chat_${now}`;
      txObj.linkedLoanId = loanId;
      const loanRec = {
        id: loanId,
        direction: "lend",
        personName: txObj.debtorName,
        phone: "",
        principal: txObj.amount,
        paidAmount: 0,
        settled: false,
        interestMode: "none",
        interestRatePct: 0,
        installmentsCount: 1,
        startDate: txObj.date,
        dueDate: "",
        walletId: txObj.walletId,
        note: txObj.note,
        repayments: [],
        createdAt: now,
        updatedAt: now,
      };
      if (typeof DB !== "undefined" && DB.put) await DB.put("loans", loanRec);
      if (!Array.isArray(State.loans)) State.loans = [];
      State.loans.unshift(loanRec);
    }

    await commitSingleTransaction(txObj);
    _chatRuntime.lastAction = txObj.linkedLoanId
      ? { kind: "loan", loanIds: [txObj.linkedLoanId], txIds: [txObj.id], label: txObj.note }
      : { kind: "tx", ids: [txObj.id], label: txObj.note };

    const sign = txObj.type === "income" ? "+" : "-";
    const extras = [];
    if (matchedCat?.name) extras.push(matchedCat.name);
    if (wallet?.name) extras.push(wallet.name);
    if (txObj.isWork) extras.push("💼 Đi làm");
    if (txObj.isDebt && txObj.debtorName) extras.push(`🤝 Sổ nợ (${txObj.debtorName})`);
    if (loc) extras.push(`📍 ${loc.road || (loc.address || "").split(",")[0]}`);

    return pushChatMessage({
      role: "bot",
      badge: txObj.type === "income" ? "Đã ghi Thu nhập" : "Đã ghi Chi tiêu",
      text: `**${txObj.note}** (${sign}${fmtMoney(txObj.amount)})${extras.length ? ` · ${extras.join(" · ")}` : ""}`,
      actions: [
        { label: "↩️ Hoàn tác", type: "undo" },
        { label: "⇄ Đổi ví nhanh", type: "cycle_wallet", txId: txObj.id },
        { label: txObj.isWork ? "✓ Đang: Đi làm" : "💼 Gắn Đi làm", type: "toggle_work", txId: txObj.id },
      ],
    });
  }

  /* ------------------------------------------------------------------------
     DAILY DIGEST & SLASH / @ SYNTAX NORMALIZER
     ------------------------------------------------------------------------ */
  function buildDailyDigestMessage() {
    const today = todayStr();
    const petSt = getPetContext();
    let inc = 0;
    let exp = 0;
    let cnt = 0;
    (State.transactions || []).forEach((t) => {
      if (!t || t.date !== today || t.type === "transfer") return;
      cnt++;
      if (t.type === "income") inc += Number(t.amount) || 0;
      else if (t.type === "expense") exp += Number(t.amount) || 0;
    });
    const safeDaily = Number(petSt.safeDaily) || 0;
    const statusLine =
      safeDaily > 0
        ? exp <= safeDaily
          ? `Rất tốt! Đang trong mức chi an toàn (~${fmtMoney(safeDaily)}/ngày).`
          : `Hôm nay đã vượt mức ngày (${fmtMoney(exp)} / ~${fmtMoney(safeDaily)}).`
        : "Dữ liệu ngân sách hôm nay đang gọn gàng.";

    return pushChatMessage({
      role: "bot",
      badge: `🌙 Daily Digest · ${petSt.pet.name}`,
      text: `${statusLine} (${cnt} giao dịch · ${petSt.quote || ""})`,
      cards: [
        {
          title: `Tổng kết ${today}`,
          rows: [
            { label: "Đã chi hôm nay", value: `-${fmtMoney(exp)}`, tone: "expense" },
            { label: "Thu hôm nay", value: `+${fmtMoney(inc)}`, tone: "income" },
            { label: "Mức an toàn/ngày", value: fmtMoney(safeDaily), tone: "primary" },
          ],
        },
      ],
      actions: [
        { label: "📋 Việc cần làm?", type: "send", prompt: "Hôm nay cần xử lý việc gì?" },
        { label: "📊 Chi 7 ngày", type: "send", prompt: "Biểu đồ chi 7 ngày" },
      ],
    });
  }

  function resolveSlashAndAtSyntax(rawText) {
    let s = String(rawText || "").trim();
    // Strip @ prefix before entity tags so existing parsers detect Momo / Nam / Cafe cleanly
    s = s.replace(/@([^\s,;!?]+)/g, "$1");
    const m = s.match(/^\/([a-zA-Z]+)(?:\s+(.*))?$/);
    if (!m) return s;
    const cmd = m[1].toLowerCase();
    const rest = (m[2] || "").trim();
    const map = {
      chi: rest || "Chi tiêu",
      thu: rest ? `Thu nhập ${rest}` : "Hôm nay thu nhập bao nhiêu?",
      chuyen: rest ? `Chuyển ${rest}` : "Các ví còn bao nhiêu?",
      dinhky: rest ? `Định kỳ ${rest}` : "Có khoản định kỳ ẩn nào không?",
      tietkiem: rest ? `Bỏ ống ${rest}` : "Quỹ tiết kiệm được mấy % rồi?",
      xe: rest ? `+1 cuốc ${rest}` : "Hôm nay chạy xe được bao nhiêu?",
      whatif: rest ? `Mua thêm ${rest} được không?` : "Mua thêm 500k được không?",
      baocao: rest || "Tổng kết hôm nay",
      nhatky: rest ? `Nhật ký ${rest}` : "Tâm trạng 7 ngày qua sao?",
      viec: "Hôm nay cần xử lý việc gì?",
      vay: rest || "Ai đang nợ mình?",
      gop: rest || "Trả góp tháng này tới hạn chưa?",
    };
    return map[cmd] || s;
  }

  /* ------------------------------------------------------------------------
     OPTIONAL HYBRID BYOK LLM CALL (ONLY WHEN KEY IS SET + USER ONLINE)
     ------------------------------------------------------------------------ */
  function buildPrivacySafeSnapshot() {
    const cfg = getSmartChatbotAiConfig();
    const bal = typeof calculateFinancialBalances === "function" ? calculateFinancialBalances() : { currentAvailableBalance: 0 };
    const r = typeof calculateSpendableAndRunway === "function" ? calculateSpendableAndRunway() : {};
    const base = {
      totalBalanceVND: Math.round(bal.currentAvailableBalance || 0),
      monthSpentVND: Math.round(r.monthSpent || 0),
      monthlyBudgetVND: Math.round(r.monthlyBudget || 0),
      spendableAfterRecurringVND: Math.round(r.spendableBalance || 0),
      projectedMonthEndExpenseVND: Math.round(r.projectedMonthEndExpense || 0),
      overdueCount: getPetContext().overdueCount || 0,
    };
    if (cfg.richContext !== false) {
      const ym = todayStr().slice(0, 7);
      const catMap = new Map((State.categories || []).map((c) => [c.id, c.name]));
      const byCat = {};
      (State.transactions || []).forEach((t) => {
        if (t && t.type === "expense" && String(t.date || "").startsWith(ym)) {
          const n = catMap.get(t.categoryId) || "Khác";
          byCat[n] = (byCat[n] || 0) + (Number(t.amount) || 0);
        }
      });
      base.topCategories = Object.entries(byCat)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([k, v]) => `${k}:${Math.round(v)}`)
        .join(", ");
      base.savingsCount = (State.savingsGoals || []).length;
      base.recurringCount = (State.recurring || []).filter((x) => x && x.active !== false).length;
    }
    return base;
  }

  async function callHybridExternalAi(userText, cfg) {
    const petSt = getPetContext();
    const snap = buildPrivacySafeSnapshot();
    const sysPrompt =
      `Bạn là ${petSt.pet.name} (${petSt.pet.species}), trợ lý tài chính vui vẻ trong app FinMaster. ` +
      `Trả lời ngắn gọn 2-4 câu bằng tiếng Việt tự nhiên, thực tế. ` +
      `Số liệu tóm tắt (VND): Tổng số dư ${snap.totalBalanceVND}, Chi tháng này ${snap.monthSpentVND}/${snap.monthlyBudgetVND}, ` +
      `Khả dụng sau định kỳ ${snap.spendableAfterRecurringVND}, Số khoản quá hạn ${snap.overdueCount}` +
      (snap.topCategories ? `, Top chi tháng: ${snap.topCategories}, ${snap.savingsCount} hũ tiết kiệm, ${snap.recurringCount} định kỳ.` : ".");

    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 12000) : null;

    try {
      if (cfg.provider === "openai") {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          signal: ctrl?.signal,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${cfg.apiKey}`,
          },
          body: JSON.stringify({
            model: cfg.model || "gpt-4o-mini",
            messages: [
              { role: "system", content: sysPrompt },
              { role: "user", content: userText },
            ],
            temperature: 0.6,
            max_tokens: 260,
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        return data?.choices?.[0]?.message?.content?.trim() || "";
      }

      const model = encodeURIComponent(cfg.model || "gemini-2.0-flash");
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
      const res = await fetch(url, {
        method: "POST",
        signal: ctrl?.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: `${sysPrompt}\n\nNgười dùng hỏi: ${userText}` }] }],
          generationConfig: { temperature: 0.6, maxOutputTokens: 260 },
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  /* ------------------------------------------------------------------------
     MAIN CHATBOT ROUTER
     ------------------------------------------------------------------------ */
  async function handleSmartChatbotSubmit(rawInputText, source = "home") {
    const raw = String(rawInputText || "").trim();
    if (!raw || _chatRuntime.isBusy) return null;

    _chatRuntime.isBusy = true;
    try {
      // V5 Macro command & alias expansion (100% offline)
      if (window.FinMasterChatbotV5) {
        const macroCmdRes = window.FinMasterChatbotV5.tryHandleMacroCommand?.(raw);
        if (macroCmdRes) {
          pushChatMessage({ role: "user", text: raw });
          return pushChatMessage(macroCmdRes);
        }
      }
      const macroExp = window.FinMasterChatbotV5?.expandMacroIfExact?.(raw);
      const rawExpanded = macroExp?.macro ? macroExp.text : raw;

      const effectiveRaw = resolveSlashAndAtSyntax(rawExpanded);
      const normalizedInput = collapseInlineMathExpressions(expandShortcutAliases(effectiveRaw));
      const normStr = normVn(normalizedInput);

      // Push user message bubble immediately
      pushChatMessage({ role: "user", text: macroExp?.macro ? `${raw} (⚡ ${macroExp.text})` : raw });

      // A0. Pending SMS Import confirmation
      if (_chatRuntime.pendingSmsRows) {
        if (/^(co|ok|oke|luu|dong y|yes)$/.test(normStr)) {
          return await commitPendingBankSmsRows();
        }
        if (/^(khong|ko|huy|bo|thoi|bo qua|no)$/.test(normStr)) {
          _chatRuntime.pendingSmsRows = null;
          return pushChatMessage({ role: "bot", badge: "Đã bỏ qua", text: "Đã bỏ qua mẫu SMS vừa rồi." });
        }
        _chatRuntime.pendingSmsRows = null;
      }

      // A. Pending Duplicate / Anomaly confirmation
      if (_chatRuntime.pendingConfirm) {
        const pending = _chatRuntime.pendingConfirm;
        if (/^(co|ok|oke|luu|van luu|dong y|tiep tuc|uh|u|yes|y)$/.test(normStr)) {
          _chatRuntime.pendingConfirm = null;
          return await processSingleParsedCandidate(
            {
              amount: pending.txObj.amount,
              type: pending.txObj.type,
              matchedCategory: (State.categories || []).find((c) => c.id === pending.txObj.categoryId),
              walletId: pending.txObj.walletId,
              date: pending.txObj.date,
              note: pending.txObj.note,
              isWork: pending.txObj.isWork,
              isDebt: pending.txObj.isDebt,
              debtorName: pending.txObj.debtorName,
            },
            { bypassGuard: true },
          );
        }
        if (/^(khong|ko|huy|bo|thoi|no|cancel)$/.test(normStr)) {
          _chatRuntime.pendingConfirm = null;
          return pushChatMessage({
            role: "bot",
            badge: "Đã hủy",
            text: "Đã hủy khoản vừa rồi để tránh ghi trùng nhé!",
          });
        }
        _chatRuntime.pendingConfirm = null;
      }

      // B. Greeting / Help / Pixel Pal chit-chat
      if (/^(hi|hello|alo|chao|xin chao|ban la ai|lam duoc gi|giup|help|huong dan)\b/.test(normStr)) {
        const st = getPetContext();
        return pushChatMessage({
          role: "bot",
          badge: `${st.pet.name} · ${st.moodMeta.icon}`,
          text: `${st.pet.name} đây! Mình có thể: **ghi chi/thu nhanh** (*"Cafe 35k"*), **hỏi số liệu ví & nợ** (*"Hôm nay tiêu mấy?"*), **sửa/hoàn tác** câu vừa ghi, **chia bill**, **ghi cuốc xe** và **lưu nhật ký**.`,
          actions: [
            { label: "💸 Hôm nay tiêu mấy?", type: "send", prompt: "Hôm nay tiêu bao nhiêu rồi?" },
            { label: "👛 Các ví còn mấy?", type: "send", prompt: "Các ví còn bao nhiêu?" },
          ],
        });
      }

      // C. Undo / Delete Last
      if (/\b(hoan tac|xoa cai vua|xoa vua ghi|huy giao dich vua|undo|xoa moi ghi)\b/.test(normStr)) {
        _chatRuntime.pendingDraft = null;
        return await undoLastChatbotAction();
      }

      // D. Contextual Edit ("Sửa thành 50k", "Đổi sang ví Momo" — never hijack "Sửa xe 150k" / "Đổi ga 420k")
      if (/^(?:(?:sua|doi|chinh|cap nhat)\s+(?:lai|thanh|sang|qua|vi|ghi chu|note|so tien|cai vua)|(?:doi sang|sua thanh|doi thanh)\b)/.test(normStr)) {
        return await tryEditLastTransaction(normalizedInput, normStr);
      }

      // E. Pending Slot-Filling Completion ("Đổ xăng" -> user replies "50k" or "50k ví momo")
      if (_chatRuntime.pendingDraft) {
        if (/^(huy|thoi|bo|khong|ko)$/.test(normStr)) {
          _chatRuntime.pendingDraft = null;
          return pushChatMessage({
            role: "bot",
            badge: "Đã hủy",
            text: "Ok, mình đã hủy ghi khoản đang dở nhé.",
          });
        }
        const draft = _chatRuntime.pendingDraft;
        const { amount } = extractAmountFromStr(normalizedInput);
        const walletOverride = detectWalletFromText(normalizedInput);
        const looksLikeQuery = /\b(?:bao nhieu|may|ai dang no|tra gop|mo|xem)\b/.test(normStr);

        if (amount > 0 && !looksLikeQuery) {
          _chatRuntime.pendingDraft = null;
          return await processSingleParsedCandidate({
            amount,
            type: draft.type,
            matchedCategory: draft.matchedCategory,
            walletId: walletOverride?.id || draft.walletId,
            date: draft.date,
            note: draft.note,
            isWork: draft.isWork,
            isDebt: draft.isDebt,
            debtorName: draft.debtorName,
          });
        }
        _chatRuntime.pendingDraft = null;
      }

      // E2. Bank SMS / Wallet Transfer Notification Paste
      const smsHandled = tryHandleBankSmsPaste(raw);
      if (smsHandled) return smsHandled;

      // F. Cross-module creation & navigation
      const crossHandled = await handleCrossModuleActions(normalizedInput, normStr);
      if (crossHandled) return crossHandled;

      // G0. V4 Offline NLU, Fuzzy Search, Anomaly, Habits & Forecast Engine
      if (window.FinMasterChatbotV4 && typeof window.FinMasterChatbotV4.resolveV4Query === "function") {
        const v4Res = window.FinMasterChatbotV4.resolveV4Query(normalizedInput, normStr);
        if (v4Res) return pushChatMessage(v4Res);
      }

      // G. Real-Data Query Intents
      const queryHandled = handleDataQueryIntent(normalizedInput, normStr);
      if (queryHandled) return queryHandled;

      // G2. Standalone Inline Calculator ("150k * 3", "tính 450k + 85k")
      const calcClean = raw.replace(/^(?:tính|tinh)\s+/i, "").replace(/=$/, "").trim();
      const collapsedCalc = collapseInlineMathExpressions(calcClean).trim();
      if (/^\d+$/.test(collapsedCalc) && /[+\-*\/]/.test(calcClean)) {
        const valNum = parseInt(collapsedCalc, 10);
        if (valNum > 0) {
          return pushChatMessage({
            role: "bot",
            badge: "Máy tính nhanh",
            text: `**${calcClean}** = **${fmtMoney(valNum)}**`,
            actions: [{ label: "💸 Ghi thành chi tiêu", type: "send", prompt: `Chi tiêu ${valNum}` }],
          });
        }
      }

      // H. Smart Multi-item or Single-item Recording
      const splitItems = splitPotentialMultiItems(normalizedInput);
      if (splitItems.length > 1 && typeof parseBatchSmartExpenses === "function") {
        const parsedBatch = parseBatchSmartExpenses(splitItems.join("\n"), State.categories, State.wallets);
        if (parsedBatch.length > 1) {
          const baseTs = Date.now();
          const ids = [];
          let totalExp = 0;
          let totalInc = 0;
          for (let i = 0; i < parsedBatch.length; i++) {
            const p = parsedBatch[i];
            const cat = p.matchedCategory || (State.categories || []).find((c) => c.type === p.type);
            const txObj = {
              id: `tx_chatb_${baseTs}_${i}`,
              amount: p.amount,
              type: p.type,
              categoryId: cat?.id || (p.type === "income" ? "c_salary" : "c_other_exp"),
              walletId: p.walletId || State.wallets?.[0]?.id || "w_cash",
              date: p.date || todayStr(),
              note: p.note,
              isWork: Boolean(p.isWork),
              isDebt: Boolean(p.isDebt && p.type === "expense"),
              debtorName: p.debtorName || "",
              debtSettled: false,
              createdAt: baseTs + i,
            };
            if (typeof DB !== "undefined" && DB.put) await DB.put("transactions", txObj);
            State.transactions.unshift(txObj);
            ids.push(txObj.id);
            if (txObj.type === "income") totalInc += txObj.amount;
            else totalExp += txObj.amount;
          }
          if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
          if (typeof renderAllScreens === "function") renderAllScreens();
          _chatRuntime.lastAction = { kind: "batch_tx", ids, label: `${ids.length} khoản` };

          const partsMsg = [];
          if (totalExp > 0) partsMsg.push(`Chi -${fmtMoney(totalExp)}`);
          if (totalInc > 0) partsMsg.push(`Thu +${fmtMoney(totalInc)}`);
          return pushChatMessage({
            role: "bot",
            badge: `Đã ghi ${ids.length} khoản`,
            text: `Ghi nhanh hàng loạt xong: **${partsMsg.join(" · ")}**.`,
            cards: [
              {
                title: "Chi tiết các khoản",
                rows: parsedBatch.slice(0, 5).map((x) => ({
                  label: x.note,
                  value: `${x.type === "income" ? "+" : "-"}${fmtMoney(x.amount)}`,
                  tone: x.type === "income" ? "income" : "expense",
                })),
              },
            ],
            actions: [
              { label: "↩️ Hoàn tác tất cả", type: "undo" },
              { label: "📄 Xem Giao dịch", type: "nav", target: "transactions" },
            ],
          });
        }
      }

      const parsed = typeof parseSmartExpenseText === "function"
        ? parseSmartExpenseText(normalizedInput, State.categories, State.wallets)
        : null;

      if (parsed && parsed.amount > 0) {
        return await processSingleParsedCandidate(parsed);
      }

      // I. Missing-Amount Slot Fill Detection (e.g. "Mới đổ xăng", "Cafe sáng", "Ăn trưa")
      const { amount: maybeAmt } = extractAmountFromStr(normalizedInput);
      const inferredType = /\b(luong|thuong|thu no|tien ve)\b/.test(normStr) ? "income" : "expense";
      const guessedCat = detectCategoryHintFromText(normStr, inferredType);
      const looksLikeEntryWithoutAmount =
        maybeAmt <= 0 &&
        (guessedCat ||
          /^(do xang|xang|an |com|pho|bun|ca phe|cafe|tra sua|mua |tra tien|dong tien|sua xe|gui xe)\b/.test(normStr));

      if (looksLikeEntryWithoutAmount) {
        const wallet = detectWalletFromText(normalizedInput) || State.wallets?.find((w) => w.isDefault) || State.wallets?.[0];
        const range = extractTimeRange(normStr);
        const cleanNote = raw.charAt(0).toUpperCase() + raw.slice(1);
        _chatRuntime.pendingDraft = {
          kind: "tx",
          type: inferredType,
          matchedCategory: guessedCat || (State.categories || []).find((c) => c.type === inferredType),
          walletId: wallet?.id || "w_cash",
          date: range.startStr || todayStr(),
          note: cleanNote,
          isWork: /\b(di lam|cong viec|cty|work)\b/.test(normStr),
          isDebt: false,
          debtorName: "",
        };

        const quickChips =
          inferredType === "income"
            ? ["500k", "2tr", "5tr", "10tr"]
            : guessedCat?.id === "c_coffee" || /cafe|tra sua/.test(normStr)
              ? ["25k", "35k", "45k", "60k"]
              : ["30k", "50k", "100k", "200k"];

        return pushChatMessage({
          role: "bot",
          badge: "Hỏi bổ sung",
          text: `Khoản **${cleanNote}** (${guessedCat?.name || (inferredType === "income" ? "Thu nhập" : "Chi tiêu")}) hết bao nhiêu tiền vậy bạn?`,
          actions: quickChips.map((amt) => ({ label: amt, type: "send", prompt: amt })),
        });
      }

      // J. Optional Hybrid BYOK LLM Call (only when enabled, key configured, and online)
      const aiCfg = getSmartChatbotAiConfig();
      const canCallOnline =
        aiCfg.enabled &&
        Boolean(aiCfg.apiKey) &&
        (typeof navigator === "undefined" || navigator.onLine !== false);

      if (canCallOnline) {
        try {
          _chatRuntime.isTyping = true;
          renderSmartChatbotUi();
          const aiReply = await callHybridExternalAi(raw, aiCfg);
          _chatRuntime.isTyping = false;
          if (aiReply) {
            return pushChatMessage({
              role: "bot",
              badge: `AI Hybrid (${aiCfg.provider === "openai" ? "OpenAI" : "Gemini"})`,
              text: aiReply,
            });
          }
        } catch (err) {
          _chatRuntime.isTyping = false;
          console.warn("Hybrid AI call failed, falling back to Offline NLU:", err?.message || err);
        }
      }

      // K. Offline Graceful Fallback Guidance
      return pushChatMessage({
        role: "bot",
        badge: "Offline NLU",
        text: 'Mình chưa bắt được lệnh này. Bạn thử nhắn ngắn kiểu *"Cafe 35k"*, *"Hôm nay tiêu mấy?"*, *"Ví còn bao nhiêu?"*, hoặc *"Cho Nam mượn 500k"* nhé!',
        actions: [
          { label: "💸 Hôm nay tiêu mấy?", type: "send", prompt: "Hôm nay tiêu bao nhiêu rồi?" },
          { label: "👛 Các ví còn mấy?", type: "send", prompt: "Các ví còn bao nhiêu?" },
          { label: "🤝 Ai đang nợ?", type: "send", prompt: "Ai đang nợ mình?" },
        ],
      });
    } finally {
      _chatRuntime.isBusy = false;
      syncSmartChatbotModeUi();
    }
  }

  async function submitSmartChatWithAutoReveal(rawInputText, source = "home") {
    const res = await handleSmartChatbotSubmit(rawInputText, source);
    if (source === "home" && res && !isAnyChatUiOpen()) {
      const needsCornerReply = Boolean(
        _chatRuntime.pendingDraft ||
          _chatRuntime.pendingConfirm ||
          (res.cards && res.cards.length) ||
          /Hỏi bổ sung|Tổng kết|Số dư|Sổ nợ|Mua Trả Góp|Tài xế|Ngân sách|Radar|Offline NLU|AI Hybrid|Mèo|Capy|Shiba|Heo|Cáo|Vịt/i.test(
            res.badge || "",
          ),
      );
      if (needsCornerReply) {
        openSmartChatbotPopover({ focusInput: false });
      }
    }
    return res;
  }
  window.submitSmartChatWithAutoReveal = submitSmartChatWithAutoReveal;
  window.handleSmartChatbotSubmit = handleSmartChatbotSubmit;

  function notifyPresetRecordedInChat(summaryText, txId = null) {
    if (txId) {
      _chatRuntime.lastAction = { kind: "tx", ids: [txId], label: summaryText };
    }
    pushChatMessage({
      role: "bot",
      badge: "Ghi 1 chạm",
      text: summaryText,
      actions: txId ? [{ label: "↩️ Hoàn tác", type: "undo" }] : [],
    });
  }
  window.notifyPresetRecordedInChat = notifyPresetRecordedInChat;

  function notifyWizardSavedToChat(txObj, extraTxs = []) {
    if (!txObj) return;
    const allIds = [txObj.id, ...(extraTxs || []).map((x) => x.id)];
    _chatRuntime.lastAction = { kind: allIds.length > 1 ? "batch_tx" : "tx", ids: allIds, label: txObj.note };
    const catName = (State.categories || []).find((c) => c.id === txObj.categoryId)?.name || "";
    const wName = (State.wallets || []).find((w) => w.id === txObj.walletId)?.name || "";
    const sign = txObj.type === "income" ? "+" : "-";
    pushChatMessage({
      role: "bot",
      badge: txObj.receipt ? "📷 Hóa đơn đã lưu" : "✓ Đã lưu từ Quét bill",
      text: `**${txObj.note || catName || "Giao dịch"}** (${sign}${fmtMoney(txObj.amount)})${catName || wName ? ` · ${[catName, wName].filter(Boolean).join(" · ")}` : ""}`,
      actions: [
        { label: "↩️ Hoàn tác", type: "undo" },
        { label: "⇄ Đổi ví nhanh", type: "cycle_wallet", txId: txObj.id },
        { label: txObj.isWork ? "✓ Đang: Đi làm" : "💼 Gắn Đi làm", type: "toggle_work", txId: txObj.id },
      ],
    });
    openSmartChatbotPopover({ focusInput: false });
  }
  window.notifyWizardSavedToChat = notifyWizardSavedToChat;

  /* ------------------------------------------------------------------------
     INTERACTIVE ACTION BUTTON DISPATCHER
     ------------------------------------------------------------------------ */
  window.handleSmartChatAction = async (msgId, actIdx) => {
    const history = loadChatHistory();
    const msg = history.find((m) => m.id === msgId);
    const act = msg?.actions?.[actIdx];
    if (!act) return;

    if (act.type === "undo") {
      await undoLastChatbotAction();
      return;
    }
    if (act.type === "nav" && act.target && typeof switchActiveScreen === "function") {
      closeSmartChatbotPopover();
      if (typeof closeModalSmooth === "function") closeModalSmooth("smartChatbotModal");
      switchActiveScreen(act.target);
      return;
    }
    if (act.type === "send" && act.prompt) {
      await handleSmartChatbotSubmit(act.prompt, "chip");
      return;
    }
    if (act.type === "prefill" && act.prompt) {
      const sheetOpen = document.getElementById("smartChatbotModal")?.classList?.contains("active");
      const popOpen = document.getElementById("smartChatCornerPopover")?.classList?.contains("active");
      const inp = document.getElementById(
        sheetOpen ? "smartChatModalInput" : popOpen ? "smartChatPopoverInput" : "smartQuickAddInput",
      );
      if (inp) {
        inp.value = act.prompt;
        inp.focus();
      }
      return;
    }
    if (act.type === "confirm_anomaly") {
      await handleSmartChatbotSubmit(act.val === "yes" ? "có" : "hủy", "confirm");
      return;
    }
    if (act.type === "sms_save") {
      await commitPendingBankSmsRows();
      return;
    }
    if (act.type === "sms_cancel") {
      _chatRuntime.pendingSmsRows = null;
      pushChatMessage({ role: "bot", badge: "Đã bỏ qua", text: "Đã hủy nhập giao dịch từ SMS." });
      return;
    }
    if (act.type === "open_tx" && act.txId && typeof openTxDetailModal === "function") {
      const txObj = (State.transactions || []).find((t) => t.id === act.txId);
      if (txObj) {
        closeSmartChatbotPopover();
        if (typeof closeModalSmooth === "function") closeModalSmooth("smartChatbotModal");
        openTxDetailModal(txObj);
      }
      return;
    }
    if (act.type === "cycle_wallet" && act.txId) {
      const txObj = (State.transactions || []).find((t) => t.id === act.txId);
      const wallets = Array.isArray(State.wallets) ? State.wallets : [];
      if (txObj && wallets.length > 1) {
        const curIdx = wallets.findIndex((w) => w.id === txObj.walletId);
        const nextW = wallets[(curIdx + 1) % wallets.length];
        txObj.walletId = nextW.id;
        txObj.updatedAt = Date.now();
        if (typeof DB !== "undefined" && DB.put) await DB.put("transactions", txObj);
        if (typeof renderAllScreens === "function") renderAllScreens();
        if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
        msg.text = `${msg.text.replace(/\s·\s🔄\sVí:.*$/, "")} · 🔄 Ví: **${nextW.name}**`;
        saveChatHistory(history);
        renderSmartChatbotUi();
        if (typeof showToast === "function") showToast(`Đã đổi sang ví ${nextW.name}`);
      }
      return;
    }
    if (act.type === "toggle_work" && act.txId) {
      const txObj = (State.transactions || []).find((t) => t.id === act.txId);
      if (txObj) {
        txObj.isWork = !txObj.isWork;
        txObj.updatedAt = Date.now();
        if (typeof DB !== "undefined" && DB.put) await DB.put("transactions", txObj);
        if (typeof renderAllScreens === "function") renderAllScreens();
        act.label = txObj.isWork ? "✓ Đang: Đi làm" : "💼 Gắn Đi làm";
        saveChatHistory(history);
        renderSmartChatbotUi();
        if (typeof showToast === "function") showToast(txObj.isWork ? "Đã gắn nhãn Đi làm" : "Đã bỏ nhãn Đi làm");
      }
      return;
    }
    if (act.type === "create_goal" && act.targetAmount > 0) {
      const now = Date.now();
      const goal = {
        id: `sav_chat_${now}`,
        name: act.goalName || "Mục tiêu mới",
        targetAmount: Math.round(Number(act.targetAmount) || 0),
        currentAmount: 0,
        icon: "🎯",
        color: "#10B981",
        createdAt: now,
      };
      if (typeof DB !== "undefined" && DB.put) await DB.put("savings_goals", goal);
      if (!Array.isArray(State.savingsGoals)) State.savingsGoals = [];
      State.savingsGoals.push(goal);
      if (typeof renderAllScreens === "function") renderAllScreens();
      if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
      _chatRuntime.lastAction = { kind: "goal_create", goalId: goal.id, label: goal.name };
      pushChatMessage({
        role: "bot",
        badge: "Đã tạo Hũ Tiết Kiệm",
        text: `Đã tạo mục tiêu **${goal.name}** (${fmtMoney(goal.targetAmount)}) trong trang Tiết kiệm!`,
        actions: [
          { label: "↩️ Hoàn tác", type: "undo" },
          { label: "🐖 Mở Tiết kiệm", type: "nav", target: "savings" },
        ],
      });
      return;
    }
    if (act.type === "approve_recurring" && act.recId && typeof window.recordRecurringFromNotification === "function") {
      await window.recordRecurringFromNotification(act.recId, act.dueDate, act.notifId);
      pushChatMessage({
        role: "bot",
        badge: "Đã duyệt Định kỳ",
        text: "Đã ghi nhận khoản định kỳ tháng này vào Sổ giao dịch.",
      });
      return;
    }
    if (act.type === "pay_inst_id" && act.instId && typeof window.payNextInstallmentPeriod === "function") {
      await window.payNextInstallmentPeriod(act.instId);
      pushChatMessage({
        role: "bot",
        badge: "Đã đóng kỳ góp",
        text: "Đã thanh toán kỳ trả góp tiếp theo cho hợp đồng này!",
      });
      return;
    }
    if (act.type === "v5_apply_budgets" && window.FinMasterChatbotV5?.applyBudgetSuggestions) {
      await window.FinMasterChatbotV5.applyBudgetSuggestions(act.recs || []);
      return;
    }
    if (act.type === "v5_undo_budgets" && window.FinMasterChatbotV5?.undoAppliedBudgets) {
      await window.FinMasterChatbotV5.undoAppliedBudgets();
      return;
    }
    if (act.type === "v5_trash_dups" && window.FinMasterChatbotV5?.trashDuplicateTxs) {
      await window.FinMasterChatbotV5.trashDuplicateTxs(act.txIds || []);
      return;
    }
    if (act.type === "v5_restore_dups" && window.FinMasterChatbotV5?.restoreTrashedDuplicates) {
      await window.FinMasterChatbotV5.restoreTrashedDuplicates();
      return;
    }
    if (act.type === "v5_quick_cat" && window.FinMasterChatbotV5?.quickAssignCategory) {
      await window.FinMasterChatbotV5.quickAssignCategory(act.txId, act.categoryId);
      return;
    }
    if (act.type === "convert_radar" && typeof detectHiddenSubscriptions === "function") {
      const list = detectHiddenSubscriptions(State.transactions, State.recurring);
      const cand = list[act.radarIdx || 0];
      if (cand) {
        const now = Date.now();
        const recObj = {
          id: `rec_radar_${now}`,
          title: cand.title,
          type: "expense",
          amount: cand.amount,
          categoryId: cand.categoryId || "c_bills",
          walletId: cand.walletId || State.wallets?.[0]?.id || "w_bank",
          startDate: todayStr(),
          dayOfMonth: Math.min(28, Math.max(1, cand.suggestedDay || 1)),
          lastExecutedDate: null,
          isWork: false,
          active: true,
        };
        if (typeof DB !== "undefined" && DB.put) await DB.put("recurring", recObj);
        if (!Array.isArray(State.recurring)) State.recurring = [];
        State.recurring.push(recObj);
        if (typeof renderAllScreens === "function") renderAllScreens();
        _chatRuntime.lastAction = { kind: "recurring_create", recId: recObj.id, label: recObj.title };
        pushChatMessage({
          role: "bot",
          badge: "Đã thêm Định kỳ",
          text: `Đã chuyển **${recObj.title}** (${fmtMoney(recObj.amount)} ngày **${recObj.dayOfMonth}** hàng tháng) vào danh sách Định kỳ!`,
          actions: [
            { label: "↩️ Hoàn tác", type: "undo" },
            { label: "🔁 Mở Định kỳ", type: "nav", target: "recurring" },
          ],
        });
      }
    }
  };

  /* ------------------------------------------------------------------------
     PIN / COPY / RE-ASK / SEARCH HELPERS
     ------------------------------------------------------------------------ */
  window.togglePinChatMessage = (msgId) => {
    const history = loadChatHistory();
    const hit = history.find((m) => m.id === msgId);
    if (!hit) return;
    hit.pinned = !hit.pinned;
    saveChatHistory(history);
    renderSmartChatbotUi();
    if (typeof showToast === "function") showToast(hit.pinned ? "📌 Đã ghim câu trả lời!" : "Đã bỏ ghim");
  };

  window.copyChatMessageText = async (msgId) => {
    const msg = loadChatHistory().find((m) => m.id === msgId);
    if (!msg) return;
    const plain = String(msg.text || "").replace(/\*\*/g, "").replace(/\*/g, "");
    try {
      if (navigator?.clipboard?.writeText) await navigator.clipboard.writeText(plain);
    } catch {}
    if (typeof showToast === "function") showToast("📋 Đã sao chép nội dung!");
  };

  window.reaskChatMessage = async (msgId) => {
    const msg = loadChatHistory().find((m) => m.id === msgId);
    if (!msg?.text) return;
    await handleSmartChatbotSubmit(msg.text, "reask");
  };

  window.jumpToPinnedChatMsg = (msgId) => {
    const cards = document.querySelectorAll(`.smart-chat-msg[data-msgid="${msgId}"]`);
    cards.forEach((el) => {
      try { el.scrollIntoView({ behavior: "smooth", block: "center" }); } catch {}
    });
  };

  window.toggleSmartChatHistorySearch = (force) => {
    _chatRuntime.searchOpen = typeof force === "boolean" ? force : !_chatRuntime.searchOpen;
    const bar = document.getElementById("smartChatModalSearchBar");
    if (bar) bar.style.display = _chatRuntime.searchOpen ? "flex" : "none";
    if (_chatRuntime.searchOpen) {
      document.getElementById("smartChatModalSearchInput")?.focus?.();
    }
  };

  window.setSmartChatSearchQuery = (q) => {
    _chatRuntime.searchQuery = String(q || "").trim();
    renderSmartChatbotUi();
  };

  /* ------------------------------------------------------------------------
     UI RENDERERS (RICH INLINE WIDGETS, CONTEXT BANNER & FULL MODAL SHEET)
     ------------------------------------------------------------------------ */
  function formatSimpleRichText(text) {
    return escHtml(text)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");
  }

  function renderChatBubbleHtml(msg, compact = false, opts = {}) {
    const isUser = msg.role === "user";
    const cardsHtml =
      !compact && Array.isArray(msg.cards) && msg.cards.length
        ? (window.FinMasterChatbotV5?.renderCardsV2Html
            ? window.FinMasterChatbotV5.renderCardsV2Html(msg.cards, msg.id || "c")
            : msg.cards
                .map(
                  (c) => `
                  <div class="smart-chat-card-box">
                    <div class="smart-chat-card-title">${escHtml(c.title)}</div>
                    ${(c.rows || [])
                      .map(
                        (r) => `
                        <div class="smart-chat-card-row">
                          <span>${escHtml(r.label)}</span>
                          <strong class="tone-${escHtml(r.tone || "primary")}">${escHtml(r.value)}</strong>
                        </div>`,
                      )
                      .join("")}
                  </div>`,
                )
                .join(""))
        : "";

    const donutHtml =
      !compact && msg.donut && window.FinMasterChatbotV5?.renderDonutSvgHtml
        ? window.FinMasterChatbotV5.renderDonutSvgHtml(msg.donut, msg.id || "d")
        : "";

    const deltaHtml =
      !compact && Array.isArray(msg.compareDeltas) && msg.compareDeltas.length && window.FinMasterChatbotV5?.renderCompareDeltaHtml
        ? window.FinMasterChatbotV5.renderCompareDeltaHtml(msg.compareDeltas)
        : "";

    const barsHtml =
      !compact && Array.isArray(msg.bars) && msg.bars.length
        ? `<div class="smart-chat-bar-chart">
            ${msg.bars
              .map(
                (b) => `
                <div class="smart-chat-bar-row">
                  <div class="smart-chat-bar-meta">
                    <span>${escHtml(b.label)}</span>
                    <strong>${escHtml(b.valueText || `${b.pct || 0}%`)}</strong>
                  </div>
                  <div class="smart-chat-bar-track">
                    <div class="smart-chat-bar-fill tone-${escHtml(b.tone || "primary")}" style="width:${Math.min(100, Math.max(4, Number(b.pct) || 0))}%"></div>
                  </div>
                </div>`,
              )
              .join("")}
          </div>`
        : "";

    const sparkHtml =
      !compact && msg.spark && Array.isArray(msg.spark.cols) && msg.spark.cols.length
        ? `<div class="smart-chat-bar-chart">
            <div class="smart-chat-spark-cols">
              ${msg.spark.cols
                .map(
                  (col) => `
                  <div class="smart-chat-spark-col">
                    <div class="smart-chat-spark-bar" style="height:${Math.min(100, Math.max(6, Number(col.heightPct) || 6))}%"></div>
                    <span class="smart-chat-spark-lbl">${escHtml(col.label)}</span>
                  </div>`,
                )
                .join("")}
            </div>
          </div>`
        : "";

    const gaugesHtml =
      !compact && Array.isArray(msg.gauges) && msg.gauges.length
        ? msg.gauges
            .map((g) => {
              const target = Math.max(1, Number(g.target) || 1);
              const cur = Math.max(0, Number(g.current) || 0);
              const pct = Math.min(100, Math.round((cur / target) * 100));
              const toneCls = g.tone === "danger" || pct >= 100 ? "is-danger" : g.tone === "warn" || pct >= 80 ? "is-warn" : "";
              return `<div class="smart-chat-gauge-card">
                <div class="smart-chat-gauge-head">
                  <span>${escHtml(g.label)}</span>
                  <span>${pct}% (${fmtMoney(cur)} / ${fmtMoney(target)})</span>
                </div>
                <div class="smart-chat-gauge-track">
                  <div class="smart-chat-gauge-fill ${toneCls}" style="width:${Math.max(4, pct)}%"></div>
                </div>
              </div>`;
            })
            .join("")
        : "";

    const actions = Array.isArray(msg.actions) ? (compact ? msg.actions.slice(0, 3) : msg.actions) : [];
    const actionsHtml = actions.length
      ? `<div class="smart-chat-msg-actions">
          ${actions
            .map(
              (a, i) =>
                `<button type="button" class="smart-chat-action-pill" onclick="event.stopPropagation();handleSmartChatAction('${escHtml(msg.id)}',${i})">${escHtml(a.label)}</button>`,
            )
            .join("")}
        </div>`
      : "";

    const followups = !compact && !isUser && Array.isArray(msg.followups) ? msg.followups.slice(0, 4) : [];
    const followupsHtml = followups.length
      ? `<div class="smart-chat-followup-wrap">
          <div class="smart-chat-followup-label">Gợi ý câu hỏi tiếp theo</div>
          <div class="smart-chat-followup-row">
            ${followups
              .map(
                (q) =>
                  `<button type="button" class="smart-chat-followup-chip" data-prompt="${escHtml(q)}" onclick="event.stopPropagation();handleSmartChatbotSubmit(this.dataset.prompt,'followup')">${escHtml(q)}</button>`,
              )
              .join("")}
          </div>
        </div>`
      : "";

    const canPinCopy = !compact && msg.id && msg.id !== "welcome_full";
    const timeHtml = msg.ts && window.FinMasterChatbotV5?.formatShortTime
      ? `<span class="cbv5-msg-time">${escHtml(window.FinMasterChatbotV5.formatShortTime(msg.ts))}</span>`
      : "";
    const hasExportVisual = Boolean((msg.bars && msg.bars.length) || (msg.cards && msg.cards.length) || msg.donut);
    const toolsHtml = canPinCopy
      ? `<div class="smart-chat-msg-tools">
          ${
            isUser
              ? `<button type="button" class="smart-chat-msg-tool-btn" onclick="reaskChatMessage('${escHtml(msg.id)}')" title="Hỏi lại">↻ Hỏi lại</button>
                 <button type="button" class="smart-chat-msg-tool-btn" onclick="FinMasterChatbotV5.deleteSingleMessage('${escHtml(msg.id)}')" title="Xóa tin này">🗑</button>`
              : `<button type="button" class="smart-chat-msg-tool-btn ${msg.pinned ? "is-active" : ""}" onclick="togglePinChatMessage('${escHtml(msg.id)}')" title="Ghim">${msg.pinned ? "📌 Đã ghim" : "📌 Ghim"}</button>
                 <button type="button" class="smart-chat-msg-tool-btn" onclick="copyChatMessageText('${escHtml(msg.id)}')" title="Sao chép">📋 Chép</button>
                 <button type="button" class="smart-chat-msg-tool-btn cbv5-tts-btn" data-msg="${escHtml(msg.id)}" onclick="FinMasterChatbotV5.speakChatMessage('${escHtml(msg.id)}')" title="Đọc to">🔊 Đọc</button>
                 ${hasExportVisual ? `<button type="button" class="smart-chat-msg-tool-btn" onclick="FinMasterChatbotV5.exportChatCardPng('${escHtml(msg.id)}')" title="Xuất ảnh PNG">🖼️ PNG</button>` : ""}
                 <button type="button" class="smart-chat-msg-tool-btn" onclick="FinMasterChatbotV5.deleteSingleMessage('${escHtml(msg.id)}')" title="Xóa tin này">🗑</button>`
          }
          ${timeHtml}
        </div>`
      : "";

    const groupedCls = opts.grouped ? "cbv5-grouped" : "";
    const popCls = opts.animate ? "cbv5-pop-in" : "";

    return `
      <div class="smart-chat-msg ${isUser ? "is-user" : "is-bot"} ${compact ? "is-compact" : ""} ${msg.pinned ? "is-pinned" : ""} ${groupedCls} ${popCls}" data-msgid="${escHtml(msg.id || "")}">
        ${!isUser ? `<div class="smart-chat-avatar">${renderPetAvatarHtml(compact ? 22 : 28)}</div>` : ""}
        <div class="smart-chat-bubble">
          ${!isUser && msg.badge ? `<div class="smart-chat-badge">${escHtml(msg.badge)}</div>` : ""}
          <div class="smart-chat-text">${formatSimpleRichText(msg.text)}</div>
          ${deltaHtml}
          ${donutHtml}
          ${cardsHtml}
          ${barsHtml}
          ${sparkHtml}
          ${gaugesHtml}
          ${actionsHtml}
          ${followupsHtml}
          ${toolsHtml}
        </div>
      </div>
    `;
  }

  function getSavedFabPosition() {
    try {
      if (typeof localStorage !== "undefined") {
        const raw = localStorage.getItem(FAB_POS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && (parsed.side === "left" || parsed.side === "right") && Number.isFinite(Number(parsed.bottomPx))) {
            return { side: parsed.side, bottomPx: Math.max(78, Math.min(540, Number(parsed.bottomPx))) };
          }
        }
      }
    } catch {}
    return { side: "right", bottomPx: 82 };
  }

  function saveFabPosition(pos) {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(FAB_POS_KEY, JSON.stringify(pos));
      }
    } catch {}
  }

  function applySmartChatFabPosition() {
    const root = document.getElementById("smartChatFloatingRoot");
    const fab = document.getElementById("smartChatFabBtn");
    const pop = document.getElementById("smartChatCornerPopover");
    const qMenu = document.getElementById("smartChatQuickMenu");
    const peek = document.getElementById("smartChatPeekPill");
    if (!root || !fab) return;

    const aiCfg = getSmartChatbotAiConfig();
    const visible = aiCfg.fabVisible !== false;
    root.classList.toggle("is-fab-disabled", !visible);

    const pos = getSavedFabPosition();
    root.setAttribute("data-side", pos.side);
    fab.style.left = "";
    fab.style.right = pos.side === "right" ? "14px" : "auto";
    if (pos.side === "left") fab.style.left = "14px";
    fab.style.bottom = `calc(${pos.bottomPx}px + var(--safe-bottom))`;

    if (pop) {
      const popBottom = Math.min(pos.bottomPx + 58, 320);
      pop.style.left = pos.side === "left" ? "12px" : "auto";
      pop.style.right = pos.side === "right" ? "12px" : "auto";
      pop.style.bottom = `calc(${popBottom}px + var(--safe-bottom))`;
      pop.classList.toggle("is-tall", Boolean(_chatRuntime.popoverTall));
    }

    if (qMenu) {
      const qBottom = Math.min(pos.bottomPx + 58, 380);
      qMenu.style.left = pos.side === "left" ? "14px" : "auto";
      qMenu.style.right = pos.side === "right" ? "14px" : "auto";
      qMenu.style.bottom = `calc(${qBottom}px + var(--safe-bottom))`;
    }

    if (peek) {
      peek.style.left = pos.side === "left" ? "72px" : "auto";
      peek.style.right = pos.side === "right" ? "72px" : "auto";
      peek.style.bottom = `calc(${pos.bottomPx + 6}px + var(--safe-bottom))`;
    }
  }

  function openSmartChatQuickMenu() {
    closeSmartChatbotPopover();
    dismissSmartChatPeek();
    _chatRuntime.radialOpen = true;
    const m = document.getElementById("smartChatQuickMenu");
    if (m) {
      m.classList.add("active");
      m.setAttribute("aria-hidden", "false");
    }
  }

  function closeSmartChatQuickMenu() {
    _chatRuntime.radialOpen = false;
    const m = document.getElementById("smartChatQuickMenu");
    if (m) {
      m.classList.remove("active");
      m.setAttribute("aria-hidden", "true");
    }
  }

  function dismissSmartChatPeek() {
    if (_chatRuntime.peekTimer) {
      clearTimeout(_chatRuntime.peekTimer);
      _chatRuntime.peekTimer = null;
    }
    const peek = document.getElementById("smartChatPeekPill");
    if (peek) peek.classList.remove("active");
  }
  window.dismissSmartChatPeek = dismissSmartChatPeek;

  window.handleSmartChatPeekClick = async () => {
    const prompt = _chatRuntime.peekPrompt;
    dismissSmartChatPeek();
    if (prompt) {
      openSmartChatbotPopover({ focusInput: false });
      await handleSmartChatbotSubmit(prompt, "peek");
    } else {
      openSmartChatbotPopover();
    }
  };

  function maybeTriggerProactivePeek() {
    const peek = document.getElementById("smartChatPeekPill");
    const txtEl = document.getElementById("smartChatPeekText");
    if (!peek || !txtEl || isAnyChatUiOpen() || _chatRuntime.radialOpen) return;
    const aiCfg = getSmartChatbotAiConfig();
    if (aiCfg.fabVisible === false) return;

    const petSt = getPetContext();
    let msg = "";
    let key = "";
    let prompt = "";
    if (petSt.overdueCount > 0) {
      key = `od_${petSt.overdueCount}`;
      msg = `${petSt.pet.name}: Có ${petSt.overdueCount} khoản quá hạn!`;
      prompt = "Ai đang nợ mình?";
    } else if (petSt.nearestInstallment && petSt.nearestInstallment.days <= 3) {
      key = `inst_${petSt.nearestInstallment.name}_${petSt.nearestInstallment.days}`;
      msg = `${petSt.pet.name}: Sắp tới kỳ góp ${petSt.nearestInstallment.name}!`;
      prompt = "Trả góp tháng này tới hạn chưa?";
    } else if (petSt.budgetPct >= 88) {
      key = `bud_${Math.floor(petSt.budgetPct / 10)}`;
      msg = `${petSt.pet.name}: Hạn mức tháng đã dùng ${petSt.budgetPct}%`;
      prompt = "Ngân sách tháng này sao rồi?";
    } else if (aiCfg.digestEnabled !== false && new Date().getHours() >= 20) {
      const tStr = todayStr();
      const hasTx = (State.transactions || []).some((t) => t && t.date === tStr);
      if (hasTx) {
        key = `digest_${tStr}`;
        msg = `🌙 ${petSt.pet.name}: Tổng kết hôm nay?`;
        prompt = "Tổng kết hôm nay";
      }
    }
    if (!msg || _chatRuntime.peekDismissedKey === key) return;

    _chatRuntime.peekDismissedKey = key;
    _chatRuntime.peekPrompt = prompt;
    txtEl.textContent = msg;
    peek.classList.add("active");
    if (_chatRuntime.peekTimer) clearTimeout(_chatRuntime.peekTimer);
    _chatRuntime.peekTimer = setTimeout(() => {
      peek.classList.remove("active");
      _chatRuntime.peekTimer = null;
    }, 4500);
  }

  function startHandsFreeChatSession(which = "popover") {
    _chatRuntime.handsFreeMode = true;
    const isModal = which === "modal";
    if (!isModal) openSmartChatbotPopover({ focusInput: false });
    const inpId = isModal ? "smartChatModalInput" : "smartChatPopoverInput";
    const btnId = isModal ? "smartChatModalVoiceBtn" : "smartChatPopoverVoiceBtn";
    if (typeof showToast === "function") showToast("🎧 Chế độ Rảnh tay: Nói xong tự động ghi!");
    setTimeout(() => {
      if (typeof startVoiceInputForTarget === "function") {
        startVoiceInputForTarget(inpId, {
          mode: "chat",
          buttonId: btnId,
          onTranscript: async (_full, spoken) => {
            if (!spoken || !_chatRuntime.handsFreeMode) return;
            _chatRuntime.handsFreeMode = false;
            const inp = document.getElementById(inpId);
            if (inp) inp.value = "";
            await handleSmartChatbotSubmit(spoken, "handsfree");
            if (!isModal) {
              if (_chatRuntime.handsFreeCloseTimer) clearTimeout(_chatRuntime.handsFreeCloseTimer);
              _chatRuntime.handsFreeCloseTimer = setTimeout(() => {
                closeSmartChatbotPopover();
                _chatRuntime.handsFreeCloseTimer = null;
              }, 3500);
            }
          },
        });
      }
    }, 150);
  }
  window.startHandsFreeChatSession = startHandsFreeChatSession;

  window.triggerSmartChatRadialAction = async (kind) => {
    closeSmartChatQuickMenu();
    if (kind === "camera") {
      if (typeof openTransactionWizard === "function") openTransactionWizard(null, true, { fromChat: true });
      return;
    }
    if (kind === "handsfree") {
      startHandsFreeChatSession("popover");
      return;
    }
    if (kind === "sms") {
      openSmartChatbotPopover();
      const inp = document.getElementById("smartChatPopoverInput");
      if (inp) {
        inp.value = "";
        inp.placeholder = "Dán tin nhắn VCB/MB/TCB/MoMo vào đây...";
        inp.focus();
      }
      return;
    }
    if (kind === "voice") {
      openSmartChatbotPopover({ focusInput: false });
      setTimeout(() => {
        if (typeof startVoiceInputForTarget === "function") {
          startVoiceInputForTarget("smartChatPopoverInput", { mode: "chat", buttonId: "smartChatPopoverVoiceBtn" });
        }
      }, 150);
      return;
    }
    if (kind === "today") {
      openSmartChatbotPopover({ focusInput: false });
      await handleSmartChatbotSubmit("Hôm nay tiêu bao nhiêu rồi?", "radial");
    }
  };

  window.toggleSmartChatPopoverHeight = () => {
    _chatRuntime.popoverTall = !_chatRuntime.popoverTall;
    applySmartChatFabPosition();
  };

  window.toggleSmartChatComposerTools = (which = "popover") => {
    const id = which === "modal" ? "smartChatModalTools" : "smartChatPopoverTools";
    const el = document.getElementById(id);
    if (!el) return;
    el.style.display = el.style.display === "none" ? "flex" : "none";
  };

  window.runSmartChatComposerTool = (action) => {
    const toolsPop = document.getElementById("smartChatPopoverTools");
    const toolsMod = document.getElementById("smartChatModalTools");
    if (toolsPop) toolsPop.style.display = "none";
    if (toolsMod) toolsMod.style.display = "none";

    const isModal = document.getElementById("smartChatbotModal")?.classList?.contains("active");
    const inp = document.getElementById(isModal ? "smartChatModalInput" : "smartChatPopoverInput");

    if (action === "camera") {
      closeSmartChatbotPopover();
      if (typeof closeModalSmooth === "function") closeModalSmooth("smartChatbotModal");
      if (typeof openTransactionWizard === "function") openTransactionWizard(null, true, { fromChat: true });
      return;
    }
    if (action === "handsfree") {
      startHandsFreeChatSession(isModal ? "modal" : "popover");
      return;
    }
    if (action === "digest") {
      buildDailyDigestMessage();
      return;
    }
    if (action === "bank_modal") {
      closeSmartChatbotPopover();
      if (typeof closeModalSmooth === "function") closeModalSmooth("smartChatbotModal");
      if (typeof openBankImportModal === "function") openBankImportModal();
      return;
    }
    if (action === "sms_demo" && inp) {
      inp.value = "VCB: TK 0123xxx -65,000 VND ND: Highlands Coffee";
      inp.focus();
      return;
    }
    if (action === "calc_demo" && inp) {
      inp.value = "Ăn tối 120k + 35k trà đá";
      inp.focus();
    }
  };

  /* ------------------------------------------------------------------------
     SLASH (/) & @ ENTITY AUTOCOMPLETE ENGINE
     ------------------------------------------------------------------------ */
  const SLASH_COMMANDS = [
    { insert: "/chi ", cmd: "/chi", desc: "Ghi chi tiêu (vd /chi Cafe 35k)" },
    { insert: "/thu ", cmd: "/thu", desc: "Ghi thu nhập (vd /thu Lương 15tr)" },
    { insert: "/chuyen ", cmd: "/chuyen", desc: "Chuyển tiền giữa các ví" },
    { insert: "/dinhky ", cmd: "/dinhky", desc: "Tạo lịch định kỳ hàng tháng" },
    { insert: "/tietkiem ", cmd: "/tietkiem", desc: "Bỏ ống hoặc lập kế hoạch tiết kiệm" },
    { insert: "/xe ", cmd: "/xe", desc: "Ghi cuốc Grab/Be hoặc cập nhật ODO" },
    { insert: "/whatif ", cmd: "/whatif", desc: "Hỏi mua món X được không" },
    { insert: "/baocao", cmd: "/baocao", desc: "Tổng kết hôm nay & biểu đồ chi" },
    { insert: "/nhatky ", cmd: "/nhatky", desc: "Viết nhật ký nhanh hoặc xem mood" },
    { insert: "/viec", cmd: "/viec", desc: "Checklist việc tài chính cần xử lý" },
  ];

  function collectAtMentionEntities() {
    const items = [];
    (State.wallets || []).forEach((w) => {
      if (w?.name) items.push({ insert: `@${w.name} `, cmd: `@${w.name}`, desc: "Ví thanh toán" });
    });
    (State.savingsGoals || []).forEach((g) => {
      if (g?.name) items.push({ insert: `@${g.name} `, cmd: `@${g.name}`, desc: "Hũ tiết kiệm" });
    });
    const seenPeople = new Set();
    (State.loans || []).forEach((l) => {
      if (l?.personName && !seenPeople.has(l.personName)) {
        seenPeople.add(l.personName);
        items.push({ insert: `@${l.personName} `, cmd: `@${l.personName}`, desc: "Sổ Cho Vay" });
      }
    });
    (State.categories || []).slice(0, 8).forEach((c) => {
      if (c?.name) items.push({ insert: `@${c.name} `, cmd: `@${c.name}`, desc: c.type === "income" ? "Thu nhập" : "Chi tiêu" });
    });
    return items;
  }

  function closeAutocompleteMenus() {
    ["smartChatPopoverAutocomplete", "smartChatModalAutocomplete"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.style.display = "none";
        el.innerHTML = "";
      }
    });
    _chatRuntime.acItems = [];
    _chatRuntime.acIdx = 0;
  }

  function renderAutocompleteFor(which, items) {
    const host = document.getElementById(which === "modal" ? "smartChatModalAutocomplete" : "smartChatPopoverAutocomplete");
    if (!host) return;
    _chatRuntime.acItems = items.slice(0, 6);
    _chatRuntime.acIdx = 0;
    if (!_chatRuntime.acItems.length) {
      host.style.display = "none";
      host.innerHTML = "";
      return;
    }
    host.innerHTML = _chatRuntime.acItems
      .map(
        (it, idx) => `
        <button type="button" class="smart-chat-ac-item ${idx === 0 ? "is-focused" : ""}" onclick="pickSmartChatAutocomplete('${which}',${idx})">
          <span class="smart-chat-ac-cmd">${escHtml(it.cmd)}</span>
          <span class="smart-chat-ac-desc">${escHtml(it.desc)}</span>
        </button>`,
      )
      .join("");
    host.style.display = "flex";
  }

  window.handleSmartChatInputTyping = (inputEl, which = "popover") => {
    const val = String(inputEl?.value || "");
    if (window.FinMasterChatbotV5) {
      window.FinMasterChatbotV5.updateLivePreview?.(which, val);
      window.FinMasterChatbotV5.syncComposerMicSend?.(which, val);
    }
    if (val.startsWith("/") && !val.includes(" ")) {
      const q = val.toLowerCase();
      const hits = SLASH_COMMANDS.filter((c) => c.cmd.startsWith(q));
      renderAutocompleteFor(which, hits.map((h) => ({ ...h, mode: "slash" })));
      return;
    }
    const atMatch = val.match(/(?:^|\s)@([^\s]*)$/);
    if (atMatch) {
      const q = normVn(atMatch[1]);
      const hits = collectAtMentionEntities()
        .filter((e) => !q || normVn(e.cmd).includes(q))
        .map((e) => ({ ...e, mode: "at", tokenLen: atMatch[1].length + 1 }));
      renderAutocompleteFor(which, hits);
      return;
    }
    closeAutocompleteMenus();
  };

  window.pickSmartChatAutocomplete = (which = "popover", idx = 0) => {
    const it = _chatRuntime.acItems?.[idx];
    const inp = document.getElementById(which === "modal" ? "smartChatModalInput" : "smartChatPopoverInput");
    if (!it || !inp) return closeAutocompleteMenus();
    if (it.mode === "slash") {
      inp.value = it.insert;
    } else {
      inp.value = inp.value.replace(/@[^\s]*$/, it.insert);
    }
    closeAutocompleteMenus();
    inp.focus();
  };

  window.handleSmartChatInputKeydown = (ev, which = "popover") => {
    if (!_chatRuntime.acItems?.length) return;
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      ev.preventDefault();
      const dir = ev.key === "ArrowDown" ? 1 : -1;
      _chatRuntime.acIdx = (_chatRuntime.acIdx + dir + _chatRuntime.acItems.length) % _chatRuntime.acItems.length;
      const host = document.getElementById(which === "modal" ? "smartChatModalAutocomplete" : "smartChatPopoverAutocomplete");
      host?.querySelectorAll(".smart-chat-ac-item").forEach((el, i) => el.classList.toggle("is-focused", i === _chatRuntime.acIdx));
      return;
    }
    if (ev.key === "Tab") {
      ev.preventDefault();
      window.pickSmartChatAutocomplete(which, _chatRuntime.acIdx || 0);
      return;
    }
    if (ev.key === "Escape") {
      closeAutocompleteMenus();
    }
  };

  window.syncSmartChatScreenContext = (tabName) => {
    closeSmartChatQuickMenu();
    closeAutocompleteMenus();
    const popSug = document.getElementById("smartChatPopoverSuggestions");
    const modSug = document.getElementById("smartChatModalSuggestions");
    if (popSug) popSug._renderedForTab = "";
    if (modSug) modSug._renderedForTab = "";
    renderSuggestionsInto("smartChatPopoverSuggestions");
    renderSuggestionsInto("smartChatModalSuggestions");
    updateSmartChatContextBanners();
    if (tabName === "map") {
      closeSmartChatbotPopover();
      dismissSmartChatPeek();
    }
  };

  function updateSmartChatContextBanners() {
    const tab = (typeof State !== "undefined" && State.activeTab) || "overview";
    const petSt = getPetContext();
    let left = "";
    let right = "";

    if (tab === "driver") {
      const sh = State.activeDriverShift;
      const trips = sh?.trips?.length || 0;
      const m = sh && typeof computeShiftMetrics === "function" ? computeShiftMetrics(sh) : { netProfit: 0 };
      const odo = Number(State.settings?.driver_odo_km) || 0;
      left = sh ? `Ca chạy: ${trips} cuốc · Lãi ${fmtMoney(m.netProfit)}` : "Chưa mở ca chạy xe hôm nay";
      right = `ODO ${odo.toLocaleString("vi-VN")}km`;
    } else if (tab === "loans") {
      const activeCount = (State.loans || []).filter((l) => !l.settled).length;
      left = `Sổ Nợ: ${activeCount} khoản đang mở`;
      right = petSt.overdueCount > 0 ? `${petSt.overdueCount} quá hạn` : "Đúng hạn";
    } else if (tab === "installments") {
      const n = petSt.nearestInstallment;
      left = n ? `Sắp tới: ${n.name}` : "Chưa có kỳ trả góp sắp tới";
      right = n ? (n.days === 0 ? "Hôm nay" : `Còn ${n.days}n`) : "Ổn định";
    } else if (tab === "recurring") {
      const actCount = (State.recurring || []).filter((r) => r && r.active !== false).length;
      left = `Đang chạy ${actCount} lịch định kỳ`;
      right = "Gõ /dinhky";
    } else if (tab === "work") {
      const ym = todayStr().slice(0, 7);
      const wExp = (State.transactions || []).filter((t) => t?.isWork && t.type === "expense" && String(t.date || "").startsWith(ym)).reduce((s, t) => s + (Number(t.amount) || 0), 0);
      left = `Chi đi làm tháng: ${fmtMoney(wExp)}`;
      right = "Work Mode";
    } else if (tab === "journal") {
      const cnt = (State.journals || []).length;
      left = `Nhật ký: ${cnt} trang kỷ niệm`;
      right = "Gõ /nhatky";
    } else {
      const r = typeof calculateSpendableAndRunway === "function" ? calculateSpendableAndRunway() : {};
      left = `Khả dụng: ${fmtMoney(r.spendableBalance || 0)}`;
      right = `An toàn ${fmtMoney(petSt.safeDaily || 0)}/ngày`;
    }

    const html = `<span style="min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(left)}</span><span class="smart-chat-context-pill">${escHtml(right)}</span>`;
    ["smartChatPopoverContextBanner", "smartChatModalContextBanner"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = html;
    });
  }

  function initSmartChatFabInteractions() {
    const fab = document.getElementById("smartChatFabBtn");
    if (!fab || fab._chatFabBound) return;
    fab._chatFabBound = true;

    let dragging = null;
    const clearHoldTimer = () => {
      if (dragging?.holdTimer) {
        clearTimeout(dragging.holdTimer);
        dragging.holdTimer = null;
      }
    };

    const onMove = (ev) => {
      if (!dragging) return;
      const dx = ev.clientX - dragging.startX;
      const dy = ev.clientY - dragging.startY;
      if (!dragging.moved && Math.hypot(dx, dy) > 7) {
        dragging.moved = true;
        clearHoldTimer();
        closeSmartChatQuickMenu();
        fab.classList.add("is-dragging");
      }
      if (!dragging.moved || dragging.longPressed) return;

      const vp = document.querySelector(".app-viewport") || document.body;
      const vpR = vp.getBoundingClientRect();
      const fw = fab.offsetWidth || 50;
      const fh = fab.offsetHeight || 50;
      const nextLeft = Math.max(8, Math.min(vpR.width - fw - 8, dragging.origLeft + dx));
      const nextBottom = Math.max(78, Math.min(vpR.height - fh - 74, dragging.origBottom - dy));
      fab.style.right = "auto";
      fab.style.left = `${Math.round(nextLeft)}px`;
      fab.style.bottom = `${Math.round(nextBottom)}px`;
      dragging.curLeft = nextLeft;
      dragging.curBottom = nextBottom;
    };

    const onUp = () => {
      if (!dragging) return;
      const d = dragging;
      clearHoldTimer();
      dragging = null;
      fab.classList.remove("is-dragging");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);

      if (d.longPressed) return;
      if (!d.moved) {
        if (_chatRuntime.radialOpen) closeSmartChatQuickMenu();
        else toggleSmartChatbotPopover();
        return;
      }
      const vp = document.querySelector(".app-viewport") || document.body;
      const vpR = vp.getBoundingClientRect();
      const fw = fab.offsetWidth || 50;
      const side = (d.curLeft ?? d.origLeft) + fw / 2 < vpR.width / 2 ? "left" : "right";
      const bottomPx = Math.round(d.curBottom ?? d.origBottom);
      saveFabPosition({ side, bottomPx });
      applySmartChatFabPosition();
    };

    fab.addEventListener("pointerdown", (ev) => {
      if (ev.button !== undefined && ev.button !== 0) return;
      dismissSmartChatPeek();
      const vp = document.querySelector(".app-viewport") || document.body;
      const vpR = vp.getBoundingClientRect();
      const fR = fab.getBoundingClientRect();
      dragging = {
        startX: ev.clientX,
        startY: ev.clientY,
        origLeft: fR.left - vpR.left,
        origBottom: vpR.bottom - fR.bottom,
        curLeft: null,
        curBottom: null,
        moved: false,
        longPressed: false,
        holdTimer: setTimeout(() => {
          if (dragging && !dragging.moved) {
            dragging.longPressed = true;
            if (typeof triggerHaptic === "function") triggerHaptic("medium");
            openSmartChatQuickMenu();
          }
        }, 460),
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });

    if (typeof document !== "undefined" && !document._chatOutsideBound) {
      document._chatOutsideBound = true;
      document.addEventListener("pointerdown", (e) => {
        const root = document.getElementById("smartChatFloatingRoot");
        if (root && root.contains(e.target)) return;
        closeSmartChatQuickMenu();
        const pop = document.getElementById("smartChatCornerPopover");
        if (pop && pop.classList.contains("active")) {
          closeSmartChatbotPopover();
        }
      });
    }
  }

  function syncSmartChatbotModeUi() {
    const aiCfg = getSmartChatbotAiConfig();
    const isHybrid = Boolean(aiCfg.enabled && aiCfg.apiKey);
    const petSt = getPetContext();
    const modeLabel = isHybrid ? "AI Hybrid" : "Offline <5ms";

    const pill = document.getElementById("smartChatModePill");
    if (pill) pill.textContent = modeLabel;

    const avatarEl = document.getElementById("smartChatHeaderPetAvatar");
    if (avatarEl) avatarEl.innerHTML = renderPetAvatarHtml(22);

    const fabAvatar = document.getElementById("smartChatFabAvatar");
    if (fabAvatar) fabAvatar.innerHTML = renderPetAvatarHtml(28);

    const ringEl = document.getElementById("smartChatFabRingProg");
    if (ringEl) {
      const circ = 141.37;
      const pct = Math.min(100, Math.max(0, Number(petSt.budgetPct) || 0));
      const offset = circ * (1 - pct / 100);
      ringEl.style.strokeDasharray = `${circ}`;
      ringEl.style.strokeDashoffset = `${offset.toFixed(2)}`;
      ringEl.setAttribute("data-tone", pct >= 100 ? "danger" : pct >= 80 ? "warn" : "ok");
    }

    const fabBadge = document.getElementById("smartChatFabBadge");
    if (fabBadge) {
      const hasPending = Boolean(_chatRuntime.pendingDraft || _chatRuntime.pendingConfirm || _chatRuntime.pendingSmsRows);
      const showDot = hasPending || _chatRuntime.hasUnread;
      fabBadge.style.display = showDot ? "inline-flex" : "none";
      fabBadge.textContent = hasPending ? "?" : "";
      fabBadge.classList.toggle("is-question", hasPending);
    }

    const titleTxt = petSt.cfg?.enabled ? `Chat cùng ${petSt.pet.name}` : "Trợ lý Chatbot Tài chính";
    const subTxt = `${petSt.moodMeta.icon} ${petSt.moodMeta.label} · ${
      isHybrid ? `${aiCfg.provider === "openai" ? "OpenAI" : "Gemini"} Hybrid` : "Offline NLU (<5ms)"
    }`;

    [
      ["smartChatPopoverPetAvatar", "smartChatPopoverTitle", "smartChatPopoverSubtitle", 28],
      ["smartChatModalPetAvatar", "smartChatModalTitle", "smartChatModalSubtitle", 34],
    ].forEach(([avId, tId, sId, sz]) => {
      const av = document.getElementById(avId);
      if (av) av.innerHTML = renderPetAvatarHtml(sz);
      const tEl = document.getElementById(tId);
      if (tEl) tEl.textContent = titleTxt;
      const sEl = document.getElementById(sId);
      if (sEl) sEl.textContent = subTxt;
    });

    applySmartChatFabPosition();
    maybeTriggerProactivePeek();
  }

  function renderSuggestionsInto(hostId) {
    const chipsHost = document.getElementById(hostId);
    const activeTab = (typeof State !== "undefined" && State.activeTab) || "overview";
    if (!chipsHost || chipsHost._renderedForTab === activeTab) return;
    chipsHost._renderedForTab = activeTab;
    const list = getContextualSuggestions();
    chipsHost.innerHTML = list
      .map(
        (q) =>
          `<button type="button" class="smart-chat-suggest-chip" onclick="handleSmartChatbotSubmit('${escHtml(q.prompt)}','suggest')">${escHtml(q.label)}</button>`,
      )
      .join("");
  }

  function renderTypingIndicatorHtml() {
    if (!_chatRuntime.isTyping) return "";
    const petSt = getPetContext();
    return `
      <div class="smart-chat-msg is-bot is-typing">
        <div class="smart-chat-avatar">${renderPetAvatarHtml(28)}</div>
        <div class="smart-chat-bubble">
          <div class="smart-chat-typing-row">
            <span class="smart-chat-typing-lbl">${escHtml(petSt.pet.name)} đang tính</span>
            <span class="smart-chat-typing-dots"><i></i><i></i><i></i></span>
          </div>
        </div>
      </div>
    `;
  }

  function renderPinnedStripInto(hostId, history) {
    const host = document.getElementById(hostId);
    if (!host) return;
    const pinned = (history || []).filter((m) => m && m.pinned);
    if (!pinned.length) {
      host.style.display = "none";
      host.innerHTML = "";
      return;
    }
    host.style.display = "flex";
    host.innerHTML = pinned
      .slice(-4)
      .map(
        (p) =>
          `<button type="button" class="smart-chat-pin-chip" onclick="jumpToPinnedChatMsg('${escHtml(p.id)}')">📌 ${escHtml(String(p.text || "").replace(/\*\*/g, "").slice(0, 34))}</button>`,
      )
      .join("");
  }

  let _chatViewportBound = false;

  function getChatScrollContainer(feedEl) {
    if (!feedEl) return null;
    if (
      feedEl.classList?.contains("smart-chat-popover-body") ||
      feedEl.classList?.contains("smart-chat-sheet-body")
    ) {
      return feedEl;
    }
    return feedEl.closest?.(".smart-chat-sheet-body, .smart-chat-popover-body") || feedEl;
  }

  function scrollChatFeedToBottom(feedEl) {
    const scroller = getChatScrollContainer(feedEl);
    if (!scroller) return;
    const apply = () => {
      try {
        scroller.scrollTop = scroller.scrollHeight;
      } catch {}
    };
    apply();
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(apply);
    }
    setTimeout(apply, 60);
    setTimeout(apply, 220);
  }

  function bindChatViewportAutoScroll() {
    if (_chatViewportBound || typeof window === "undefined" || !window.visualViewport) return;
    _chatViewportBound = true;
    window.visualViewport.addEventListener("resize", () => {
      if (document.getElementById("smartChatbotModal")?.classList?.contains("active")) {
        scrollChatFeedToBottom(document.getElementById("smartChatModalMessages"));
      }
      if (document.getElementById("smartChatCornerPopover")?.classList?.contains("active")) {
        scrollChatFeedToBottom(document.getElementById("smartChatPopoverMessages"));
      }
    });
  }

  function renderSmartChatbotUi(opts = {}) {
    bindChatViewportAutoScroll();
    syncSmartChatbotModeUi();
    updateSmartChatContextBanners();
    initSmartChatFabInteractions();
    const history = loadChatHistory();
    const petSt = getPetContext();

    const welcomeMsg = {
      id: "welcome_full",
      role: "bot",
      badge: `${petSt.pet.name} · ${petSt.moodMeta.label}`,
      text: `Chào bạn! Mình là **${petSt.pet.name}**. Nhắn thu/chi, gõ **/chi** hoặc **@ví**, dán tin nhắn SMS ngân hàng, hỏi *"Mua 500k ổn không?"*, tạo định kỳ hay xem *"Việc hôm nay?"* đều được nha!`,
      actions: [
        { label: "📋 Việc hôm nay?", type: "send", prompt: "Hôm nay cần xử lý việc gì?" },
        { label: "🔮 Mua 500k ổn ko?", type: "send", prompt: "Mua thêm 500k được không?" },
        { label: "📊 Chi 7 ngày", type: "send", prompt: "Biểu đồ chi 7 ngày" },
      ],
    };

    const qNorm = normVn(_chatRuntime.searchQuery || "");
    const visibleHistory = qNorm
      ? history.filter((m) => normVn(`${m.text || ""} ${m.badge || ""}`).includes(qNorm))
      : history;

    const buildGroupedHtml = (arr) => {
      let lastDay = "";
      let lastRole = "";
      return arr.map((m) => {
        const day = window.FinMasterChatbotV5?.dayLabelFromTs ? window.FinMasterChatbotV5.dayLabelFromTs(m.ts) : "";
        const dayHtml = day && day !== lastDay ? `<div class="cbv5-day-divider">${escHtml(day)}</div>` : "";
        const grouped = Boolean(day && day === lastDay && m.role === lastRole);
        const animate = Boolean(window.FinMasterChatbotV5?.shouldMarkAnimate?.(m.id));
        lastDay = day;
        lastRole = m.role;
        return dayHtml + renderChatBubbleHtml(m, false, { grouped, animate });
      }).join("");
    };

    const htmlBody =
      (history.length === 0
        ? renderChatBubbleHtml(welcomeMsg, false)
        : visibleHistory.length === 0
          ? `<div style="text-align:center;padding:24px 12px;font-size:0.78rem;color:var(--text-secondary)">Không tìm thấy tin nhắn nào khớp "${escHtml(_chatRuntime.searchQuery)}".</div>`
          : buildGroupedHtml(visibleHistory)) + renderTypingIndicatorHtml();

    renderPinnedStripInto("smartChatPopoverPinnedStrip", history);
    renderPinnedStripInto("smartChatModalPinnedStrip", history);

    const popFeed = document.getElementById("smartChatPopoverMessages");
    if (popFeed) {
      popFeed.innerHTML = htmlBody;
    }

    const modalFeed = document.getElementById("smartChatModalMessages");
    if (modalFeed) {
      modalFeed.innerHTML = htmlBody;
    }

    renderSuggestionsInto("smartChatPopoverSuggestions");
    renderSuggestionsInto("smartChatModalSuggestions");

    if (typeof refreshIcons === "function") {
      try {
        refreshIcons(document.getElementById("smartChatFloatingRoot"));
        refreshIcons(modalFeed);
      } catch {}
    }

    if (window.FinMasterChatbotV5) {
      window.FinMasterChatbotV5.syncV5ShellUi?.();
      window.FinMasterChatbotV5.syncComposerMicSend?.("popover", document.getElementById("smartChatPopoverInput")?.value || "");
      window.FinMasterChatbotV5.syncComposerMicSend?.("modal", document.getElementById("smartChatModalInput")?.value || "");
    }

    // Smart Scroll Lock: respect user scrolling up unless forceScroll (opening/sending)
    const force = Boolean(opts.forceScroll);
    if (!qNorm) {
      if (popFeed && (!window.FinMasterChatbotV5 || window.FinMasterChatbotV5.shouldAutoScroll("popover", force))) {
        scrollChatFeedToBottom(popFeed);
      }
      if (modalFeed && (!window.FinMasterChatbotV5 || window.FinMasterChatbotV5.shouldAutoScroll("modal", force))) {
        scrollChatFeedToBottom(modalFeed);
      }
    }
  }
  window.renderSmartChatbotUi = renderSmartChatbotUi;

  function openSmartChatbotPopover(opts = {}) {
    if (document.getElementById("screen-overview")?.classList?.contains("ios-edit-mode")) return;
    closeSmartChatQuickMenu();
    dismissSmartChatPeek();
    _chatRuntime.hasUnread = false;
    renderSmartChatbotUi({ forceScroll: true });
    const pop = document.getElementById("smartChatCornerPopover");
    const fab = document.getElementById("smartChatFabBtn");
    if (pop) {
      pop.classList.add("active");
      pop.setAttribute("aria-hidden", "false");
    }
    if (fab) fab.classList.add("is-open");
    setTimeout(() => {
      scrollChatFeedToBottom(document.getElementById("smartChatPopoverMessages"));
      if (opts.focusInput !== false) {
        document.getElementById("smartChatPopoverInput")?.focus?.();
      }
    }, 120);
  }
  window.openSmartChatbotPopover = openSmartChatbotPopover;

  function closeSmartChatbotPopover() {
    const pop = document.getElementById("smartChatCornerPopover");
    const fab = document.getElementById("smartChatFabBtn");
    if (pop) {
      pop.classList.remove("active");
      pop.setAttribute("aria-hidden", "true");
    }
    if (fab) fab.classList.remove("is-open");
  }
  window.closeSmartChatbotPopover = closeSmartChatbotPopover;

  function toggleSmartChatbotPopover() {
    const pop = document.getElementById("smartChatCornerPopover");
    if (pop?.classList?.contains("active")) closeSmartChatbotPopover();
    else openSmartChatbotPopover();
  }
  window.toggleSmartChatbotPopover = toggleSmartChatbotPopover;

  window.expandSmartChatbotToSheet = () => {
    closeSmartChatbotPopover();
    window.openSmartChatbotSheet();
  };

  window.handleSmartChatPopoverFormSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    closeAutocompleteMenus();
    const inp = document.getElementById("smartChatPopoverInput");
    if (!inp) return;
    const text = inp.value.trim();
    if (!text) return;
    inp.value = "";
    window.FinMasterChatbotV5?.updateLivePreview?.("popover", "");
    await handleSmartChatbotSubmit(text, "popover");
  };

  window.openSmartChatbotSheet = () => {
    if (document.getElementById("screen-overview")?.classList?.contains("ios-edit-mode")) return;
    _chatRuntime.hasUnread = false;
    renderSmartChatbotUi({ forceScroll: true });
    if (typeof openModalSmooth === "function") openModalSmooth("smartChatbotModal");
    else document.getElementById("smartChatbotModal")?.classList.add("active");
    setTimeout(() => {
      scrollChatFeedToBottom(document.getElementById("smartChatModalMessages"));
      document.getElementById("smartChatModalInput")?.focus?.();
    }, 180);
  };

  window.handleSmartChatModalFormSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    closeAutocompleteMenus();
    const inp = document.getElementById("smartChatModalInput");
    if (!inp) return;
    const text = inp.value.trim();
    if (!text) return;
    inp.value = "";
    window.FinMasterChatbotV5?.updateLivePreview?.("modal", "");
    await handleSmartChatbotSubmit(text, "modal");
  };

  window.toggleSmartChatFabVisibility = async (enabled) => {
    await saveSmartChatbotAiConfig({ fabVisible: Boolean(enabled) });
    if (!enabled) closeSmartChatbotPopover();
    renderSmartChatbotUi();
    renderSmartChatbotSettingsUI();
  };

  window.resetSmartChatFabPosition = () => {
    saveFabPosition({ side: "right", bottomPx: 82 });
    applySmartChatFabPosition();
    if (typeof showToast === "function") showToast("Đã đưa nút Chatbot về góc dưới phải!");
  };

  /* ------------------------------------------------------------------------
     SETTINGS UI SYNC FOR CHATBOT AI CONFIG
     ------------------------------------------------------------------------ */
  function renderSmartChatbotSettingsUI() {
    const cfg = getSmartChatbotAiConfig();
    const fabSw = document.getElementById("aiChatFabVisibleSwitch");
    if (fabSw) fabSw.checked = cfg.fabVisible !== false;
    const digSw = document.getElementById("aiChatDigestSwitch");
    if (digSw) digSw.checked = cfg.digestEnabled !== false;
    const richSw = document.getElementById("aiChatRichContextSwitch");
    if (richSw) richSw.checked = cfg.richContext !== false;
    const sw = document.getElementById("aiChatExternalSwitch");
    if (sw) sw.checked = Boolean(cfg.enabled);
    const panel = document.getElementById("aiChatExternalConfigPanel");
    if (panel) panel.style.display = cfg.enabled ? "block" : "none";
    const prov = document.getElementById("aiChatProviderSelect");
    if (prov) prov.value = cfg.provider || "gemini";
    const mod = document.getElementById("aiChatModelInput");
    if (mod) mod.value = cfg.model || (cfg.provider === "openai" ? "gpt-4o-mini" : "gemini-2.0-flash");
    const keyInp = document.getElementById("aiChatApiKeyInput");
    if (keyInp) keyInp.value = cfg.apiKey || "";
    const status = document.getElementById("aiChatEngineStatusText");
    if (status) {
      status.textContent =
        cfg.enabled && cfg.apiKey
          ? `Đang bật Hybrid (${cfg.provider === "openai" ? "OpenAI" : "Gemini"}) + Offline NLU`
          : "100% Offline Intent & NLU Engine (<5ms · Bảo mật)";
    }
  }
  window.renderSmartChatbotSettingsUI = renderSmartChatbotSettingsUI;

  window.toggleExternalAiChatSetting = async (enabled) => {
    await saveSmartChatbotAiConfig({ enabled: Boolean(enabled) });
    renderSmartChatbotSettingsUI();
  };

  window.toggleSmartChatDigestSetting = async (enabled) => {
    await saveSmartChatbotAiConfig({ digestEnabled: Boolean(enabled) });
    renderSmartChatbotSettingsUI();
  };

  window.toggleSmartChatRichContextSetting = async (enabled) => {
    await saveSmartChatbotAiConfig({ richContext: Boolean(enabled) });
    renderSmartChatbotSettingsUI();
  };

  window.saveExternalAiChatForm = async () => {
    const prov = document.getElementById("aiChatProviderSelect")?.value || "gemini";
    const mod = document.getElementById("aiChatModelInput")?.value?.trim() || "";
    const apiKey = document.getElementById("aiChatApiKeyInput")?.value?.trim() || "";
    await saveSmartChatbotAiConfig({ provider: prov, model: mod, apiKey });
    renderSmartChatbotSettingsUI();
    if (typeof showToast === "function") {
      showToast(apiKey ? "✓ Đã lưu cấu hình AI Hybrid cục bộ!" : "Đã lưu cấu hình Offline NLU!");
    }
  };
})();
