/* ==========================================================================
   FINMASTER INTERACTIVE PIXEL PAL & MOOD COMPANION ENGINE
   - 6 Distinct Mascots (Cat, Capybara, Shiba, Piggy Bank, Fox, Duck)
   - Live Financial Moods (Wealthy / Chill / Cautious / Broke / Sleepy)
   - Header Chip, Dynamic Pill Perch, Balance Card Perch, Home Widget & Settings
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "finmaster_pixel_pal_v1";

  const PIXEL_PAL_CATALOG = [
    {
      id: "cat",
      name: "Mèo Mochi",
      species: "Mèo Thần Tài",
      trait: "Chiêu tài · Nhắc hạn",
      quips: [
        "Meow! Giữ ví vững tay như giữ cá tươi nhé!",
        "Mỗi khoản ghi rõ ràng là thêm một đồng may mắn!",
      ],
    },
    {
      id: "capybara",
      name: "Capybara Bơ",
      species: "Capybara Cam Yuzu",
      trait: "Bình tĩnh · Thư thái",
      quips: [
        "Trái đất quay kệ nó, sổ chi tiêu phải cân mới chill!",
        "Đừng mua theo cảm xúc nha, hít sâu giữ quả cam trên đầu!",
      ],
    },
    {
      id: "shiba",
      name: "Shiba Bánh Mì",
      species: "Shiba Inari",
      trait: "Trung thành · Cảnh giác",
      quips: [
        "Gâu! Hôm nay mình canh ví chặt lắm, khỏi lo hụt!",
        "Sắp tới kỳ thanh toán nào là mình đánh hơi ra ngay!",
      ],
    },
    {
      id: "piggy",
      name: "Heo Đất Xu",
      species: "Heo Tiết Kiệm",
      trait: "Tích lũy · Sinh lời",
      quips: [
        "Ủn ỉn! Cho mình xin thêm chút quỹ dự phòng nào!",
        "Tiết kiệm từng chút hôm nay, mai mốt bụng mình đầy xu!",
      ],
    },
    {
      id: "fox",
      name: "Cáo Saffron",
      species: "Cáo Thông Thái",
      trait: "Sắc sảo · Soi dòng tiền",
      quips: [
        "Nhìn biểu đồ là biết ngay danh mục nào đang rút ruột ví!",
        "Chia ngân sách thông minh chút là cuối tháng thong thả liền!",
      ],
    },
    {
      id: "duck",
      name: "Vịt Cốm",
      species: "Vịt Pixel Năng Động",
      trait: "Hài hước · Nhắc nhẹ",
      quips: [
        "Quạc quạc! Hôm nay định uống trà sữa hay tự pha cà phê nè?",
        "Ghi giao dịch lẹ tay cho nhẹ đầu cuối ngày nào!",
      ],
    },
  ];

  const MOOD_META = {
    wealthy: { label: "Sung túc", icon: "😎", badgeTone: "income" },
    chill: { label: "Cân bằng", icon: "☕", badgeTone: "primary" },
    cautious: { label: "Cẩn trọng", icon: "💧", badgeTone: "warn" },
    broke: { label: "Báo động ví", icon: "🍜", badgeTone: "danger" },
    sleepy: { label: "Ngủ khuya", icon: "💤", badgeTone: "neutral" },
  };

  const DEFAULT_CONFIG = {
    enabled: true,
    petId: "cat",
    showHeader: true,
    showCardPerch: true,
    showWidget: true,
    animate: true,
    xp: 0,
    tapsToday: 0,
    lastTapDate: "",
  };

  let _wokeUntil = 0;
  let _bubbleHideTimer = null;
  let _quipCursor = 0;

  function todayIso() {
    if (typeof getTodayString === "function") return getTodayString();
    return new Date().toISOString().slice(0, 10);
  }

  function getPixelPalConfig() {
    let raw = null;
    if (typeof State !== "undefined" && State.settings?.pixel_pal && typeof State.settings.pixel_pal === "object") {
      raw = State.settings.pixel_pal;
    } else if (typeof localStorage !== "undefined") {
      try {
        const str = localStorage.getItem(STORAGE_KEY);
        if (str) raw = JSON.parse(str);
      } catch {}
    }
    const cfg = { ...DEFAULT_CONFIG, ...(raw || {}) };
    if (!PIXEL_PAL_CATALOG.some((p) => p.id === cfg.petId)) cfg.petId = "cat";
    cfg.xp = Math.max(0, Number(cfg.xp) || 0);
    cfg.tapsToday = cfg.lastTapDate === todayIso() ? Math.max(0, Number(cfg.tapsToday) || 0) : 0;
    return cfg;
  }
  window.getPixelPalConfig = getPixelPalConfig;

  function savePixelPalConfig(nextCfg) {
    const clean = { ...DEFAULT_CONFIG, ...(nextCfg || {}) };
    if (typeof State !== "undefined") {
      if (!State.settings) State.settings = {};
      State.settings.pixel_pal = clean;
    }
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {}
    if (typeof DB !== "undefined" && typeof DB.put === "function") {
      DB.put("settings", { key: "pixel_pal", value: clean }).catch(() => {});
    }
    return clean;
  }

  function computeBondLevel(xp) {
    const totalXp = Math.max(0, Number(xp) || 0);
    const level = Math.floor(totalXp / 20) + 1;
    const xpInLevel = totalXp % 20;
    const pct = Math.min(100, Math.round((xpInLevel / 20) * 100));
    const ranks = ["Mới quen", "Thân thiết", "Hợp cạ", "Tri kỷ", "Huyền thoại"];
    const rank = ranks[Math.min(ranks.length - 1, level - 1)];
    return { level, xp: totalXp, xpInLevel, nextXp: 20, pct, rank };
  }

  function fmtMoneySafe(amt) {
    const isMasked =
      (typeof State !== "undefined" && State.isBalanceHidden) ||
      (typeof document !== "undefined" && document.body?.classList?.contains?.("privacy-masked"));
    if (isMasked) return "••••••";
    if (typeof formatShortVND === "function") return formatShortVND(amt);
    if (typeof formatVND === "function") return formatVND(amt);
    return `${Math.round(Number(amt) || 0).toLocaleString("vi-VN")} ₫`;
  }

  function computePixelPalStatus() {
    const cfg = getPixelPalConfig();
    const pet = PIXEL_PAL_CATALOG.find((p) => p.id === cfg.petId) || PIXEL_PAL_CATALOG[0];
    const now = new Date();
    const hour = now.getHours();
    const todayStr = todayIso();
    const ym = todayStr.slice(0, 7);

    const txs = typeof State !== "undefined" && Array.isArray(State.transactions) ? State.transactions : [];
    const monthlyBudget = Math.max(1, (typeof State !== "undefined" && Number(State.settings?.monthly_budget)) || 15000000);

    let monthSpent = 0;
    let todaySpent = 0;
    txs.forEach((t) => {
      if (!t || t.type !== "expense") return;
      const d = String(t.date || "");
      if (d.startsWith(ym)) monthSpent += Number(t.amount) || 0;
      if (d === todayStr) todaySpent += Number(t.amount) || 0;
    });

    const budgetPct = Math.round((monthSpent / monthlyBudget) * 100);
    const remainingBudget = monthlyBudget - monthSpent;
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const daysLeft = Math.max(1, daysInMonth - now.getDate() + 1);
    const safeDaily = Math.max(0, Math.round(remainingBudget / daysLeft));

    // Check Loans & Installments
    let overdueCount = 0;
    let nearestInstallment = null;
    if (typeof getCombinedLoanRecords === "function" && typeof computeLoanMath === "function") {
      getCombinedLoanRecords().forEach((l) => {
        const m = computeLoanMath(l);
        if (m && !m.isSettled && m.isOverdue) overdueCount += 1;
      });
    }
    const instList = typeof State !== "undefined" && Array.isArray(State.installments) ? State.installments : [];
    if (typeof computeInstallmentMath === "function") {
      instList.forEach((inst) => {
        const m = computeInstallmentMath(inst);
        if (!m || m.isCompleted) return;
        if (m.isOverdue) overdueCount += 1;
        else if (m.daysUntilDue !== null && m.daysUntilDue <= 5) {
          if (!nearestInstallment || m.daysUntilDue < nearestInstallment.days) {
            nearestInstallment = { name: inst.itemName, days: m.daysUntilDue, amt: m.monthlyPayment };
          }
        }
      });
    }

    // Savings & Driver summary
    const goals = typeof State !== "undefined" && Array.isArray(State.savingsGoals) ? State.savingsGoals : [];
    const totalSavCur = goals.reduce((s, g) => s + (Number(g.currentAmount) || 0), 0);
    const totalSavTar = goals.reduce((s, g) => s + (Number(g.targetAmount) || 0), 0);
    const savPct = totalSavTar > 0 ? Math.min(100, Math.round((totalSavCur / totalSavTar) * 100)) : 0;
    const activeShift = typeof State !== "undefined" ? State.activeDriverShift : null;

    // Determine Mood Priority
    let mood = "chill";
    const isNightSleep = cfg.animate && (hour >= 23 || hour < 6) && Date.now() > _wokeUntil;
    if (budgetPct >= 100 || remainingBudget < 0 || overdueCount > 0) {
      mood = "broke";
    } else if (budgetPct >= 82 || (nearestInstallment && nearestInstallment.days <= 3)) {
      mood = "cautious";
    } else if (isNightSleep) {
      mood = "sleepy";
    } else if (budgetPct <= 58 || savPct >= 75) {
      mood = "wealthy";
    } else {
      mood = "chill";
    }

    // Contextual Vietnamese Quotes Pool
    const quotes = [];
    if (overdueCount > 0) {
      quotes.push(`Có ${overdueCount} khoản nợ/trả góp quá hạn rồi kìa — mở kiểm tra ngay nhé!`);
    }
    if (budgetPct >= 100 || remainingBudget < 0) {
      quotes.push(`Úi chà! Tháng này lố hạn mức ${fmtMoneySafe(Math.abs(remainingBudget))} rồi, chuyển chế độ ăn mì tiết kiệm nha!`);
    } else if (nearestInstallment) {
      quotes.push(
        nearestInstallment.days === 0
          ? `Hôm nay tới kỳ đóng trả góp "${nearestInstallment.name}" (${fmtMoneySafe(nearestInstallment.amt)}) đó!`
          : `Còn ${nearestInstallment.days} ngày nữa tới kỳ trả góp "${nearestInstallment.name}" (${fmtMoneySafe(nearestInstallment.amt)})!`,
      );
    }
    if (budgetPct >= 82 && budgetPct < 100) {
      quotes.push(`Ngân sách tháng đã dùng ${budgetPct}%, giữ mức an toàn ~${fmtMoneySafe(safeDaily)}/ngày nha!`);
    } else if (budgetPct < 82) {
      quotes.push(
        todaySpent > 0
          ? `Hôm nay chi ${fmtMoneySafe(todaySpent)}. Quỹ an toàn còn ${fmtMoneySafe(safeDaily)}/ngày — quá mượt!`
          : `Hôm nay chưa tốn đồng nào, quỹ an toàn ${fmtMoneySafe(safeDaily)}/ngày đang chờ bạn!`,
      );
    }
    if (goals.length > 0 && savPct >= 50) {
      quotes.push(`Hũ tiết kiệm đã đạt ${savPct}% mục tiêu (${fmtMoneySafe(totalSavCur)}) rồi nè!`);
    }
    if (activeShift && Array.isArray(activeShift.trips)) {
      quotes.push(`Đang chạy ca tài xế (${activeShift.trips.length} cuốc), chạy an toàn nha bạn!`);
    }
    if (mood === "sleepy") {
      quotes.push(`Khuya rồi (~${hour}h), chốt sổ sớm rồi nghỉ ngơi nha 💤`);
    }
    pet.quips.forEach((q) => quotes.push(q));

    const quote = quotes[_quipCursor % quotes.length] || quotes[0];
    const moodMeta = MOOD_META[mood] || MOOD_META.chill;
    const bond = computeBondLevel(cfg.xp);

    return {
      cfg,
      pet,
      mood,
      moodMeta,
      quote,
      quotesCount: quotes.length,
      bond,
      budgetPct,
      safeDaily,
      todaySpent,
      overdueCount,
      nearestInstallment,
    };
  }
  window.computePixelPalStatus = computePixelPalStatus;

  function renderMoodOverlaySvg(mood) {
    if (mood === "wealthy") {
      return `
        <g class="pal-mood-prop">
          <rect x="9" y="14.5" width="7.2" height="4.2" rx="1.2" fill="#0f172a" stroke="#facc15" stroke-width="0.9"/>
          <rect x="19.8" y="14.5" width="7.2" height="4.2" rx="1.2" fill="#0f172a" stroke="#facc15" stroke-width="0.9"/>
          <line x1="16.2" y1="16.3" x2="19.8" y2="16.3" stroke="#facc15" stroke-width="1"/>
          <path d="M10.5 16L12.5 17.6" stroke="#fff" stroke-width="0.9" stroke-linecap="round"/>
          <circle cx="30" cy="7" r="3.4" fill="#fbbf24" stroke="#92400e" stroke-width="0.8"/>
          <path d="M30 5.3V8.7" stroke="#78350f" stroke-width="1" stroke-linecap="round"/>
        </g>`;
    }
    if (mood === "cautious") {
      return `
        <g class="pal-mood-prop">
          <path d="M29 11C29 11 31.5 14 31.5 15.6C31.5 17 30.4 18 29 18C27.6 18 26.5 17 26.5 15.6C26.5 14 29 11 29 11Z" fill="#38bdf8" stroke="#0284c7" stroke-width="0.7"/>
          <circle cx="6.5" cy="7.5" r="3.6" fill="#f59e0b"/>
          <path d="M6.5 5.4V8.1M6.5 9.6H6.51" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>
        </g>`;
    }
    if (mood === "broke") {
      return `
        <g class="pal-mood-prop">
          <circle cx="30" cy="8.5" r="3.8" fill="#ef4444"/>
          <path d="M28.6 7.1L31.4 9.9M31.4 7.1L28.6 9.9" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M29.2 14.5C29.2 14.5 31.5 17 31.5 18.4C31.5 19.6 30.5 20.5 29.2 20.5C27.9 20.5 26.9 19.6 26.9 18.4C26.9 17 29.2 14.5 29.2 14.5Z" fill="#60a5fa"/>
          <rect x="23" y="25" width="9" height="6" rx="1.5" fill="#fed7aa" stroke="#ea580c" stroke-width="0.8"/>
          <line x1="25" y1="25" x2="25" y2="23" stroke="#f97316" stroke-width="1"/>
          <line x1="28.5" y1="25" x2="29.5" y2="22.8" stroke="#f97316" stroke-width="1"/>
        </g>`;
    }
    if (mood === "sleepy") {
      return `
        <g class="pal-zzz">
          <path d="M27 7H31.5L27 11.2H31.5" stroke="#6366f1" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </g>`;
    }
    // chill
    return `
      <g class="pal-mood-prop">
        <rect x="25.5" y="24.5" width="6.5" height="6" rx="1.5" fill="#fef3c7" stroke="#92400e" stroke-width="0.8"/>
        <path d="M27.5 22.8C27.5 21.8 28.5 21.8 28.5 20.8M30 22.8C30 21.8 31 21.8 31 20.8" stroke="#94a3b8" stroke-width="0.9" stroke-linecap="round" fill="none"/>
      </g>`;
  }

  function renderEyesSvg(mood, eyeY = 16.5) {
    if (mood === "sleepy") {
      return `
        <path d="M11 ${eyeY}Q13 ${eyeY + 1.8} 15 ${eyeY}" stroke="#1f2937" stroke-width="1.4" stroke-linecap="round" fill="none"/>
        <path d="M21 ${eyeY}Q23 ${eyeY + 1.8} 25 ${eyeY}" stroke="#1f2937" stroke-width="1.4" stroke-linecap="round" fill="none"/>`;
    }
    if (mood === "broke") {
      return `
        <path d="M11.4 ${eyeY - 1.3}L14.4 ${eyeY + 1.3}M14.4 ${eyeY - 1.3}L11.4 ${eyeY + 1.3}" stroke="#1f2937" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M21.6 ${eyeY - 1.3}L24.6 ${eyeY + 1.3}M24.6 ${eyeY - 1.3}L21.6 ${eyeY + 1.3}" stroke="#1f2937" stroke-width="1.4" stroke-linecap="round"/>`;
    }
    return `
      <g class="pal-eye">
        <circle cx="13" cy="${eyeY}" r="1.65" fill="#1e293b"/>
        <circle cx="12.5" cy="${eyeY - 0.5}" r="0.55" fill="#fff"/>
      </g>
      <g class="pal-eye">
        <circle cx="23" cy="${eyeY}" r="1.65" fill="#1e293b"/>
        <circle cx="22.5" cy="${eyeY - 0.5}" r="0.55" fill="#fff"/>
      </g>`;
  }

  function renderPixelPalSvg(petId, mood = "chill") {
    const id = PIXEL_PAL_CATALOG.some((p) => p.id === petId) ? petId : "cat";
    let body = "";

    if (id === "cat") {
      body = `
        <ellipse cx="18" cy="31.5" rx="9" ry="2.2" fill="rgba(0,0,0,0.12)"/>
        <path d="M25 27C28.5 26.5 30 23.5 29 21" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round" fill="none"/>
        <rect x="10.5" y="21.5" width="15" height="9" rx="4.5" fill="#fffaf2" stroke="#334155" stroke-width="1.1"/>
        <path d="M8.5 14L9.5 6.5L15 10.5H21L26.5 6.5L27.5 14C28 19.8 23.8 23 18 23C12.2 23 8 19.8 8.5 14Z" fill="#fffaf2" stroke="#334155" stroke-width="1.1"/>
        <path d="M9.6 8.3L13.8 11.2L10.3 13Z" fill="#fb7185"/>
        <path d="M26.4 8.3L22.2 11.2L25.7 13Z" fill="#f59e0b"/>
        <circle cx="11.5" cy="18.2" r="1.6" fill="#fda4af" opacity="0.65"/>
        <circle cx="24.5" cy="18.2" r="1.6" fill="#fda4af" opacity="0.65"/>
        <path d="M17.2 18.2H18.8L18 19.2Z" fill="#fb7185"/>
        <path d="M16.2 19.8Q18 21.1 19.8 19.8" stroke="#334155" stroke-width="1" stroke-linecap="round" fill="none"/>
        <path d="M13 22.8H23" stroke="#ef4444" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="18" cy="24.3" r="2" fill="#fbbf24" stroke="#92400e" stroke-width="0.7"/>
        ${renderEyesSvg(mood, 16)}
      `;
    } else if (id === "capybara") {
      body = `
        <ellipse cx="18" cy="31.5" rx="10" ry="2.2" fill="rgba(0,0,0,0.12)"/>
        <rect x="8.5" y="19.5" width="19" height="11" rx="5.5" fill="#a47148" stroke="#452719" stroke-width="1.1"/>
        <circle cx="10.8" cy="12" r="2.2" fill="#8b5a36" stroke="#452719" stroke-width="1"/>
        <circle cx="25.2" cy="12" r="2.2" fill="#8b5a36" stroke="#452719" stroke-width="1"/>
        <rect x="9" y="10.5" width="18" height="13.5" rx="6.8" fill="#b68256" stroke="#452719" stroke-width="1.1"/>
        <ellipse cx="18" cy="19.2" rx="6" ry="3.8" fill="#8d5b3a"/>
        <circle cx="16.2" cy="18.4" r="0.85" fill="#29170f"/>
        <circle cx="19.8" cy="18.4" r="0.85" fill="#29170f"/>
        <path d="M16.5 20.6Q18 21.8 19.5 20.6" stroke="#29170f" stroke-width="1" stroke-linecap="round" fill="none"/>
        <circle cx="18" cy="7.5" r="3.4" fill="#f97316" stroke="#9a3412" stroke-width="0.9"/>
        <ellipse cx="19.6" cy="4.4" rx="1.8" ry="0.9" transform="rotate(-18 19.6 4.4)" fill="#22c55e"/>
        ${renderEyesSvg(mood, 15)}
      `;
    } else if (id === "shiba") {
      body = `
        <ellipse cx="18" cy="31.5" rx="9" ry="2.2" fill="rgba(0,0,0,0.12)"/>
        <path d="M25 26.5C28.8 25 29.5 21 26.8 20.5" stroke="#d97706" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <rect x="10.5" y="21.5" width="15" height="9" rx="4.5" fill="#f59e0b" stroke="#78350f" stroke-width="1.1"/>
        <path d="M9 13.5L10.5 6.8L15.2 10.4H20.8L25.5 6.8L27 13.5C27.5 19.5 23.5 23 18 23C12.5 23 8.5 19.5 9 13.5Z" fill="#f59e0b" stroke="#78350f" stroke-width="1.1"/>
        <path d="M10.4 17.2C11.5 14 14.5 14 18 16.5C21.5 14 24.5 14 25.6 17.2C25 21 22 22.8 18 22.8C14 22.8 11 21 10.4 17.2Z" fill="#fef3c7"/>
        <ellipse cx="18" cy="18.2" rx="1.6" ry="1.1" fill="#1e293b"/>
        <path d="M16.5 19.8Q18 21.1 19.5 19.8" stroke="#78350f" stroke-width="1" stroke-linecap="round" fill="none"/>
        <circle cx="14.5" cy="13.5" r="1.1" fill="#fef3c7"/>
        <circle cx="21.5" cy="13.5" r="1.1" fill="#fef3c7"/>
        ${renderEyesSvg(mood, 15.5)}
      `;
    } else if (id === "piggy") {
      body = `
        <ellipse cx="18" cy="31.5" rx="9.5" ry="2.2" fill="rgba(0,0,0,0.12)"/>
        <circle cx="11" cy="11.2" r="2.6" fill="#fda4af" stroke="#9d174d" stroke-width="1"/>
        <circle cx="25" cy="11.2" r="2.6" fill="#fda4af" stroke="#9d174d" stroke-width="1"/>
        <rect x="8" y="10.5" width="20" height="19" rx="9.5" fill="#fbcfe8" stroke="#9d174d" stroke-width="1.1"/>
        <rect x="14.5" y="11.6" width="7" height="1.5" rx="0.7" fill="#831843"/>
        <ellipse cx="18" cy="20.2" rx="4.2" ry="2.8" fill="#f472b6" stroke="#9d174d" stroke-width="0.9"/>
        <circle cx="16.7" cy="20.2" r="0.85" fill="#831843"/>
        <circle cx="19.3" cy="20.2" r="0.85" fill="#831843"/>
        <circle cx="18" cy="6.4" r="3" fill="#fbbf24" stroke="#b45309" stroke-width="0.9"/>
        <path d="M18 5V7.8" stroke="#92400e" stroke-width="1" stroke-linecap="round"/>
        ${renderEyesSvg(mood, 16)}
      `;
    } else if (id === "fox") {
      body = `
        <ellipse cx="18" cy="31.5" rx="9" ry="2.2" fill="rgba(0,0,0,0.12)"/>
        <path d="M24.8 27.5C29.5 26 30.5 20.5 27.5 19.8" stroke="#ea580c" stroke-width="3" stroke-linecap="round" fill="none"/>
        <circle cx="28" cy="20" r="1.4" fill="#fff7ed"/>
        <rect x="11" y="21.5" width="14" height="9" rx="4.5" fill="#ea580c" stroke="#7c2d12" stroke-width="1.1"/>
        <path d="M8.5 13.8L9.8 6L15 10.5H21L26.2 6L27.5 13.8C27.5 19.6 23 23 18 23C13 23 8.5 19.6 8.5 13.8Z" fill="#f97316" stroke="#7c2d12" stroke-width="1.1"/>
        <path d="M10.2 16.5L18 22.8L12.5 21.2Z" fill="#fff7ed"/>
        <path d="M25.8 16.5L18 22.8L23.5 21.2Z" fill="#fff7ed"/>
        <circle cx="18" cy="19" r="1.3" fill="#1e293b"/>
        ${renderEyesSvg(mood, 15.8)}
      `;
    } else {
      // duck
      body = `
        <ellipse cx="18" cy="31.5" rx="8.8" ry="2.1" fill="rgba(0,0,0,0.12)"/>
        <path d="M14.5 30.2L13 31.8M21.5 30.2L23 31.8" stroke="#ea580c" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M17.5 9.2Q18 6.5 20 8" stroke="#eab308" stroke-width="1.5" stroke-linecap="round" fill="none"/>
        <rect x="9.2" y="10" width="17.6" height="19.8" rx="8.8" fill="#fde047" stroke="#854d0e" stroke-width="1.1"/>
        <ellipse cx="18" cy="19.6" rx="4.5" ry="2.2" fill="#f97316" stroke="#9a3412" stroke-width="0.8"/>
        <circle cx="11.8" cy="18.2" r="1.5" fill="#fb7185" opacity="0.55"/>
        <circle cx="24.2" cy="18.2" r="1.5" fill="#fb7185" opacity="0.55"/>
        ${renderEyesSvg(mood, 15.5)}
      `;
    }

    return `<svg class="fm-pal-sprite-svg" viewBox="0 0 36 36" aria-hidden="true">${body}${renderMoodOverlaySvg(mood)}</svg>`;
  }
  window.renderPixelPalSvg = renderPixelPalSvg;

  function spawnHeartParticles(anchorEl, count = 2) {
    if (typeof document === "undefined" || !anchorEl?.getBoundingClientRect) return;
    const rect = anchorEl.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = Math.max(24, rect.top + 4);
    for (let i = 0; i < count; i++) {
      const node = document.createElement("span");
      node.className = "fm-pal-float-heart";
      node.textContent = i === 0 ? "+1 ♥" : "♥";
      node.style.left = `${Math.round(cx + (i - 0.5) * 14)}px`;
      node.style.top = `${Math.round(cy - i * 6)}px`;
      document.body?.appendChild?.(node);
      setTimeout(() => node.remove?.(), 900);
    }
  }

  function showPixelPalSpeechBubble(autoCloseMs = 6500) {
    const bubble = document.getElementById("pixelPalSpeechBubble");
    if (!bubble) return;
    const st = computePixelPalStatus();
    if (!st.cfg.enabled) return;

    const animCls = st.cfg.animate ? "fm-pal-animate" : "";
    bubble.innerHTML = `
      <div class="ppsb-top">
        <div class="ppsb-avatar ${animCls}" data-mood="${st.mood}">${renderPixelPalSvg(st.pet.id, st.mood)}</div>
        <div class="ppsb-meta">
          <div class="ppsb-name-row">
            <span class="ppsb-name">${st.pet.name}</span>
            <span class="ppsb-mood-pill">${st.moodMeta.icon} ${st.moodMeta.label}</span>
          </div>
          <div class="ppsb-lv">♥ Lv.${st.bond.level} · ${st.bond.rank} (${st.bond.xp} tim)</div>
        </div>
        <button type="button" class="ppsb-close" onclick="closePixelPalSpeechBubble()" aria-label="Đóng">✕</button>
      </div>
      <div class="ppsb-quote">"${st.quote}"</div>
      <div class="ppsb-actions">
        <button type="button" class="ppsb-btn primary" onclick="petThePixelPal(this, { keepBubble: true })">♥ Vuốt ve</button>
        <button type="button" class="ppsb-btn" onclick="cyclePixelPalQuip()">💬 Câu khác</button>
        <button type="button" class="ppsb-btn" onclick="openPixelPalSettingsSection()">⚙ Đổi thú</button>
      </div>
    `;
    bubble.classList.add("active");
    if (_bubbleHideTimer) clearTimeout(_bubbleHideTimer);
    if (autoCloseMs > 0) {
      _bubbleHideTimer = setTimeout(() => {
        bubble.classList.remove("active");
      }, autoCloseMs);
    }
  }
  window.showPixelPalSpeechBubble = showPixelPalSpeechBubble;

  window.closePixelPalSpeechBubble = () => {
    const bubble = document.getElementById("pixelPalSpeechBubble");
    if (bubble) bubble.classList.remove("active");
    if (_bubbleHideTimer) {
      clearTimeout(_bubbleHideTimer);
      _bubbleHideTimer = null;
    }
  };

  window.cyclePixelPalQuip = () => {
    _quipCursor += 1;
    showPixelPalSpeechBubble(7000);
    renderPixelPalWidgetHost();
    renderPixelPalSettingsUI();
  };

  window.openPixelPalSettingsSection = () => {
    window.closePixelPalSpeechBubble();
    if (typeof switchActiveScreen === "function") switchActiveScreen("settings");
    setTimeout(() => {
      const card = document.getElementById("settingsPetCard");
      card?.scrollIntoView?.({ behavior: "smooth", block: "center" });
    }, 140);
  };

  window.petThePixelPal = (anchorEl, opts = {}) => {
    const cfg = getPixelPalConfig();
    if (!cfg.enabled) return;
    _wokeUntil = Date.now() + 30000;
    cfg.xp += 1;
    cfg.lastTapDate = todayIso();
    cfg.tapsToday = (cfg.tapsToday || 0) + 1;
    savePixelPalConfig(cfg);
    _quipCursor += 1;

    if (typeof triggerHaptic === "function") triggerHaptic("light");
    if (typeof playSound === "function") {
      try { playSound("click"); } catch {}
    }
    spawnHeartParticles(anchorEl, 2);

    ["headerPetChipBtn", "hdpPetSlot", "overviewPetPerch", "settingsPetStageAvatar"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.remove("is-pal-hopping");
      void el.offsetWidth;
      el.classList.add("is-pal-hopping");
      setTimeout(() => el.classList.remove("is-pal-hopping"), 540);
    });

    refreshAllPixelPals({ keepBubble: opts.keepBubble !== false });
    if (opts.openBubble !== false) {
      showPixelPalSpeechBubble(6800);
    }
  };

  window.selectPixelPalSpecies = (petId) => {
    if (!PIXEL_PAL_CATALOG.some((p) => p.id === petId)) return;
    const cfg = getPixelPalConfig();
    cfg.petId = petId;
    cfg.enabled = true;
    savePixelPalConfig(cfg);
    if (typeof triggerHaptic === "function") triggerHaptic("selection");
    refreshAllPixelPals();
    const chosen = PIXEL_PAL_CATALOG.find((p) => p.id === petId);
    if (typeof showToast === "function" && chosen) {
      showToast(`Đã chọn bạn đồng hành: ${chosen.name}!`, "success");
    }
  };

  window.togglePixelPalSetting = (field, enabled) => {
    const cfg = getPixelPalConfig();
    cfg[field] = Boolean(enabled);
    savePixelPalConfig(cfg);

    if (field === "showWidget" && typeof getOverviewVisibilityMap === "function" && typeof window.toggleOverviewSectionVisibility === "function") {
      const vis = getOverviewVisibilityMap();
      if (Boolean(vis["widget-pet"]) !== Boolean(enabled)) {
        window.toggleOverviewSectionVisibility("widget-pet", Boolean(enabled));
      }
    }
    if (!cfg.enabled) window.closePixelPalSpeechBubble();
    refreshAllPixelPals();
  };

  function syncOverviewWidgetToggleToPet(visible) {
    const cfg = getPixelPalConfig();
    if (cfg.showWidget !== Boolean(visible)) {
      cfg.showWidget = Boolean(visible);
      savePixelPalConfig(cfg);
      renderPixelPalSettingsUI();
    }
  }
  window.syncOverviewWidgetToggleToPet = syncOverviewWidgetToggleToPet;

  function renderPixelPalWidgetHost() {
    const card = document.querySelector?.('.home-subwidget-card[data-widget-key="widget-pet"]');
    if (!card) return;
    const st = computePixelPalStatus();
    const animCls = st.cfg.animate ? "fm-pal-animate" : "";
    const isEdit = Boolean(document.getElementById("screen-overview")?.classList?.contains("ios-edit-mode"));
    const body = card.querySelector?.(".pwc-dynamic-body");
    if (!body) return;
    body.innerHTML = `
      <div class="hsw-head">
        <div class="hsw-title-wrap">
          <span class="hsw-icon" style="font-size:0.78rem;">${st.moodMeta.icon}</span>
          <span class="hsw-title">${st.pet.name}</span>
        </div>
        <span class="hsw-badge tone-${st.moodMeta.badgeTone}">${st.moodMeta.label}</span>
      </div>
      <div class="pwc-stage-row">
        <div class="pwc-sprite-pedestal ${animCls}" data-mood="${st.mood}">${renderPixelPalSvg(st.pet.id, st.mood)}</div>
        <div class="pwc-info">
          <div class="pwc-quote">"${st.quote}"</div>
          <div class="pwc-subline">♥ Lv.${st.bond.level} · ${st.bond.rank}</div>
        </div>
      </div>
      <div class="pwc-actions-row">
        <button type="button" class="pwc-action-btn primary" onclick="if(!document.getElementById('screen-overview')?.classList.contains('ios-edit-mode')){event.stopPropagation();petThePixelPal(this,{openBubble:false});}">♥ Vuốt ve (${st.bond.xp})</button>
        <button type="button" class="pwc-action-btn" onclick="if(!document.getElementById('screen-overview')?.classList.contains('ios-edit-mode')){event.stopPropagation();cyclePixelPalQuip();}">💬 Đổi câu</button>
      </div>
    `;
  }

  function renderHeaderAndCardPerches() {
    const st = computePixelPalStatus();
    const enabled = st.cfg.enabled;
    const animCls = st.cfg.animate ? "fm-pal-animate" : "";
    const patrolCls = st.cfg.animate ? "fm-pal-patrol" : "";
    const svgHtml = renderPixelPalSvg(st.pet.id, st.mood);

    // 1. Header Chip + Dynamic Pill Slot
    const headerBtn = document.getElementById("headerPetChipBtn");
    if (headerBtn) {
      const show = enabled && st.cfg.showHeader;
      headerBtn.classList.toggle("is-hidden", !show);
      if (show) {
        headerBtn.className = `header-pet-chip ${animCls}`.trim();
        headerBtn.setAttribute("data-mood", st.mood);
        headerBtn.innerHTML = `${svgHtml}<span class="pal-mood-dot" data-mood="${st.mood}"></span>`;
        if (!headerBtn._palBound) {
          headerBtn._palBound = true;
          headerBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            window.petThePixelPal(headerBtn);
          });
        }
      }
    }

    const hdpSlot = document.getElementById("hdpPetSlot");
    if (hdpSlot) {
      const show = enabled && st.cfg.showHeader;
      hdpSlot.classList.toggle("is-hidden", !show);
      if (show) {
        hdpSlot.className = `hdp-pet-slot ${animCls}`.trim();
        hdpSlot.setAttribute("data-mood", st.mood);
        hdpSlot.innerHTML = svgHtml;
        if (!hdpSlot._palBound) {
          hdpSlot._palBound = true;
          hdpSlot.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            window.petThePixelPal(hdpSlot);
          });
        }
      }
    }

    // 2. Balance Card Perch (Overview Bento Top)
    const perch = document.getElementById("overviewPetPerch");
    const topBento = perch?.closest?.(".modern-top-bento");
    const showPerch = Boolean(enabled && st.cfg.showCardPerch);
    if (topBento) topBento.classList.toggle("has-pet-perch", showPerch);
    if (perch) {
      perch.classList.toggle("is-hidden", !showPerch);
      if (showPerch) {
        perch.className = `overview-pet-perch ${animCls} ${patrolCls}`.trim();
        perch.setAttribute("data-mood", st.mood);
        perch.innerHTML = `${svgHtml}<span class="pal-mood-dot" data-mood="${st.mood}"></span>`;
        if (!perch._palBound) {
          perch._palBound = true;
          perch.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (document.getElementById("screen-overview")?.classList.contains("ios-edit-mode")) return;
            window.petThePixelPal(perch);
          });
        }
      }
    }
  }

  function renderPixelPalSettingsUI() {
    const card = document.getElementById("settingsPetCard");
    if (!card) return;
    const st = computePixelPalStatus();
    const cfg = st.cfg;

    card.classList.toggle("is-disabled", !cfg.enabled);
    const masterSw = document.getElementById("pixelPalEnabledSwitch");
    if (masterSw) masterSw.checked = Boolean(cfg.enabled);
    const hdrSw = document.getElementById("pixelPalHeaderSwitch");
    if (hdrSw) hdrSw.checked = Boolean(cfg.showHeader);
    const perchSw = document.getElementById("pixelPalCardPerchSwitch");
    if (perchSw) perchSw.checked = Boolean(cfg.showCardPerch);
    const widgetSw = document.getElementById("pixelPalWidgetSwitch");
    if (widgetSw) widgetSw.checked = Boolean(cfg.showWidget);
    const animSw = document.getElementById("pixelPalAnimateSwitch");
    if (animSw) animSw.checked = Boolean(cfg.animate);

    const badge = document.getElementById("settingsPetSummaryBadge");
    if (badge) {
      badge.textContent = cfg.enabled ? `${st.pet.name} · Lv.${st.bond.level}` : "Đang tắt";
    }

    const banner = document.getElementById("settingsPetStageBanner");
    if (banner) {
      const animCls = cfg.animate ? "fm-pal-animate" : "";
      banner.innerHTML = `
        <div class="settings-pet-stage-avatar ${animCls}" id="settingsPetStageAvatar" data-mood="${st.mood}" onclick="petThePixelPal(this, { openBubble: false })" title="Chạm để vuốt ve">
          ${renderPixelPalSvg(st.pet.id, st.mood)}
        </div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span style="font-size:0.84rem;font-weight:800;color:var(--text-primary);">${st.pet.name}</span>
            <span class="ppsb-mood-pill">${st.moodMeta.icon} ${st.moodMeta.label}</span>
          </div>
          <div style="font-size:0.68rem;color:var(--text-secondary);margin-top:2px;line-height:1.35;">"${st.quote}"</div>
          <div style="font-size:0.63rem;font-weight:700;color:var(--primary);margin-top:3px;">♥ Thân thiết Lv.${st.bond.level} · ${st.bond.xp} tim · Hôm nay chạm ${cfg.tapsToday} lần</div>
        </div>
      `;
    }

    const grid = document.getElementById("settingsPetPickerGrid");
    if (grid) {
      grid.innerHTML = PIXEL_PAL_CATALOG.map((p) => {
        const isAct = p.id === cfg.petId;
        const previewMood = isAct ? st.mood : "chill";
        return `
          <button type="button" class="settings-pet-tile ${isAct ? "active" : ""}" data-pet-id="${p.id}" onclick="selectPixelPalSpecies('${p.id}')">
            ${isAct ? '<span class="settings-pet-tile-check">Đang chọn</span>' : ""}
            <div class="settings-pet-tile-art">${renderPixelPalSvg(p.id, previewMood)}</div>
            <div class="settings-pet-tile-name">${p.name}</div>
            <div class="settings-pet-tile-trait">${p.trait}</div>
          </button>
        `;
      }).join("");
    }
  }
  window.renderPixelPalSettingsUI = renderPixelPalSettingsUI;

  function refreshAllPixelPals(opts = {}) {
    renderHeaderAndCardPerches();
    renderPixelPalWidgetHost();
    renderPixelPalSettingsUI();
    if (typeof window.renderSmartChatbotUi === "function") {
      window.renderSmartChatbotUi();
    }
    if (opts.keepBubble && document.getElementById("pixelPalSpeechBubble")?.classList.contains("active")) {
      showPixelPalSpeechBubble(6800);
    }
  }
  window.refreshAllPixelPals = refreshAllPixelPals;

  // Dismiss floating speech bubble on outside click
  if (typeof document !== "undefined") {
    document.addEventListener("pointerdown", (e) => {
      const bubble = document.getElementById("pixelPalSpeechBubble");
      if (!bubble || !bubble.classList.contains("active")) return;
      if (
        bubble.contains(e.target) ||
        e.target?.closest?.("#headerPetChipBtn, #hdpPetSlot, #overviewPetPerch")
      ) {
        return;
      }
      window.closePixelPalSpeechBubble();
    });
  }

  window.PIXEL_PAL_CATALOG = PIXEL_PAL_CATALOG;
})();
