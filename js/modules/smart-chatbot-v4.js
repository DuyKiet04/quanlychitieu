/* ==========================================================================
   FINMASTER SMART CHATBOT V4 — 100% OFFLINE NLU, SEARCH & ANALYTICS ENGINE
   - Zero external API / network / bundler dependencies (<5ms local response)
   - Reads directly from live State.transactions / State.wallets / State.categories
   - Strict clean filter (!deleted, !cancelled, excludes transfer from spend/inc)
   - Pure-JS Levenshtein fuzzy search + amount comparisons + combined filters
   - Anomaly detection: duplicates, rapid bursts (15m), outliers (3x avg), uncategorized
   - Habits: weekday & time-of-day bar charts, savings rate, 3-mo budget suggestions
   - Forecast: runway ("bao gio het tien"), end-of-month projection (Thuc te vs Du bao)
   - Context memory (lastQueryContext) + dynamic follow-up suggestion chips
   ========================================================================== */
(function () {
  "use strict";

  let _lastQueryContext = null;

  function normVn(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, "d")
      .replace(/[^a-z0-9\s.,+\-*/<>=₫]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function fmtMoney(v) {
    const n = Math.round(Number(v) || 0);
    return `${n.toLocaleString("vi-VN")} ₫`;
  }

  function todayIso() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function addDays(baseIso, delta) {
    const parts = String(baseIso || todayIso()).split("-").map(Number);
    const dt = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
    dt.setDate(dt.getDate() + delta);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  }

  function monthKeyOffset(monthsBack) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - monthsBack);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const lastDay = new Date(y, d.getMonth() + 1, 0).getDate();
    return {
      key: `${y}-${m}`,
      label: `Tháng ${d.getMonth() + 1}/${y}`,
      short: `T${d.getMonth() + 1}`,
      start: `${y}-${m}-01`,
      end: `${y}-${m}-${String(lastDay).padStart(2, "0")}`,
      daysInMonth: lastDay,
    };
  }

  // Canonical clean transaction filter — ZERO divergence from app totals
  function getCleanTransactions(opts = {}) {
    const list = (typeof State !== "undefined" && Array.isArray(State.transactions)) ? State.transactions : [];
    return list.filter((t) => {
      if (!t || typeof t !== "object") return false;
      if (t.deleted || t.cancelled || t.status === "cancelled" || t.status === "deleted") return false;
      if (opts.excludeTransfer !== false && t.type === "transfer") return false;
      if (opts.type && t.type !== opts.type) return false;
      if (opts.start && (!t.date || t.date < opts.start)) return false;
      if (opts.end && (!t.date || t.date > opts.end)) return false;
      if (opts.walletId && t.walletId !== opts.walletId) return false;
      if (opts.categoryId && t.categoryId !== opts.categoryId) return false;
      return true;
    });
  }

  function parseScalarAmount(numStr, unitStr) {
    let rawNum = String(numStr || "0").trim();
    if (/^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(rawNum)) {
      rawNum = rawNum.replace(/,/g, "");
    } else if (/^\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(rawNum)) {
      rawNum = rawNum.replace(/\./g, "").replace(/,/g, ".");
    } else {
      rawNum = rawNum.replace(/,/g, ".");
    }
    let n = parseFloat(rawNum);
    if (!Number.isFinite(n) || n <= 0) return 0;
    const u = String(unitStr || "").toLowerCase();
    if (["tr", "trieu", "m", "cu", "chai"].includes(u)) return Math.round(n * 1000000);
    if (["k", "nghin", "ngan"].includes(u)) return Math.round(n * 1000);
    return Math.round(n);
  }

  function parseAmountWithUnit(text) {
    const n = normVn(text);
    const comp = n.match(/(\d+)\s*(?:tr|trieu|m|cu|chai)\s*(\d{1,3})\b/);
    if (comp) {
      const dec = comp[2].padEnd(3, "0");
      return parseInt(comp[1], 10) * 1000000 + parseInt(dec, 10) * 1000;
    }
    const m = n.match(/(\d+(?:[.,]\d+)?)\s*(k|nghin|ngan|tr|trieu|m|cu|chai|d|vnd)?\b/);
    if (!m) return 0;
    return parseScalarAmount(m[1], m[2]);
  }

  // Pure-JS Levenshtein distance (replaces Fuse.js with zero deps)
  function levenshtein(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    if (Math.abs(m - n) > 2) return 9;
    let prev = Array.from({ length: n + 1 }, (_, i) => i);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        cur[j] = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
      }
      prev = cur;
    }
    return prev[n];
  }

  function fuzzyTokenMatch(hayNorm, queryNorm) {
    if (!queryNorm) return true;
    if (hayNorm.includes(queryNorm)) return true;
    const hayWords = hayNorm.split(/\s+/).filter(Boolean);
    const qWords = queryNorm.split(/\s+/).filter((w) => w.length >= 2);
    if (!qWords.length) return false;
    return qWords.every((qw) => {
      if (hayNorm.includes(qw)) return true;
      if (qw.length < 3) return false;
      const tol = qw.length >= 6 ? 2 : 1;
      return hayWords.some((hw) => Math.abs(hw.length - qw.length) <= tol && levenshtein(hw, qw) <= tol);
    });
  }

  function detectOptionalRange(normStr) {
    const today = todayIso();
    if (/\b(hom qua|toi qua|dem qua|sang qua|chieu qua)\b/.test(normStr)) {
      const d = addDays(today, -1);
      return { key: "yesterday", start: d, end: d, label: "hôm qua" };
    }
    if (/\b(hom kia)\b/.test(normStr)) {
      const d = addDays(today, -2);
      return { key: "day_before", start: d, end: d, label: "hôm kia" };
    }
    if (/\b(tuan truoc|tuan roi)\b/.test(normStr)) {
      const dt = new Date();
      const diff = dt.getDay() === 0 ? -6 : 1 - dt.getDay();
      const end = addDays(today, diff - 1);
      const start = addDays(end, -6);
      return { key: "last_week", start, end, label: "tuần trước" };
    }
    if (/\b(tuan nay|7 ngay|7n)\b/.test(normStr)) {
      const dt = new Date();
      const diff = dt.getDay() === 0 ? -6 : 1 - dt.getDay();
      return { key: "this_week", start: addDays(today, diff), end: today, label: "tuần này" };
    }
    if (/\b(thang truoc|thang roi)\b/.test(normStr)) {
      const mk = monthKeyOffset(1);
      return { key: "last_month", start: mk.start, end: mk.end, label: mk.label.toLowerCase() };
    }
    if (/\b(thang nay|trong thang)\b/.test(normStr)) {
      const mk = monthKeyOffset(0);
      return { key: "this_month", start: mk.start, end: mk.end, label: "tháng này" };
    }
    if (/\b(nam nay)\b/.test(normStr)) {
      const y = new Date().getFullYear();
      return { key: "this_year", start: `${y}-01-01`, end: `${y}-12-31`, label: `năm ${y}` };
    }
    if (/\b(hom nay|nay)\b/.test(normStr)) {
      return { key: "today", start: today, end: today, label: "hôm nay" };
    }
    return null;
  }

  function findWallet(normStr) {
    const ws = (typeof State !== "undefined" && Array.isArray(State.wallets)) ? State.wallets : [];
    for (const w of ws) {
      if (!w?.name) continue;
      const wn = normVn(w.name);
      if (wn && normStr.includes(wn)) return w;
    }
    if (/\btien mat\b/.test(normStr)) return ws.find((w) => /tien mat|cash/i.test(normVn(w.name))) || null;
    if (/\bngan hang\b/.test(normStr)) return ws.find((w) => /bank|ngan hang|vcb|mb|tp|acb|techcom/i.test(normVn(w.name))) || null;
    return null;
  }

  function findCategory(normStr) {
    const cats = (typeof State !== "undefined" && Array.isArray(State.categories)) ? State.categories : [];
    for (const c of cats) {
      if (!c?.name) continue;
      const cn = normVn(c.name);
      if (cn && normStr.includes(cn)) return c;
    }
    return null;
  }

  function catNameMap() {
    const live = (typeof State !== "undefined" && Array.isArray(State.categories)) ? State.categories : [];
    const fallback = (typeof DEFAULT_CATEGORIES !== "undefined" && Array.isArray(DEFAULT_CATEGORIES)) ? DEFAULT_CATEGORIES : [];
    const src = live.length ? live : fallback;
    return new Map(src.map((c) => [c.id, c.name]));
  }

  function walletNameMap() {
    const ws = (typeof State !== "undefined" && Array.isArray(State.wallets)) ? State.wallets : [];
    return new Map(ws.map((w) => [w.id, w.name]));
  }

  function getTotalBalance() {
    if (typeof calculateFinancialBalances === "function") {
      const b = calculateFinancialBalances();
      if (b && Number.isFinite(Number(b.currentAvailableBalance))) {
        return Number(b.currentAvailableBalance);
      }
    }
    const base = Number(State.settings?.initial_balance) || 0;
    const initFromWallets = (typeof State !== "undefined" && Array.isArray(State.wallets) ? State.wallets : [])
      .reduce((s, w) => s + (Number(w.initialBalance) || 0), 0);
    const effectiveBase = initFromWallets > 0 ? initFromWallets : base;
    return getCleanTransactions().reduce(
      (s, t) => s + (t.type === "income" ? Number(t.amount) || 0 : -(Number(t.amount) || 0)),
      effectiveBase,
    );
  }

  function parseTxTimestamp(t) {
    if (Number.isFinite(Number(t.createdAt)) && Number(t.createdAt) > 100000) return Number(t.createdAt);
    if (t.date && t.time) {
      const dt = new Date(`${t.date}T${t.time}`);
      if (!isNaN(dt.getTime())) return dt.getTime();
    }
    return null;
  }

  function buildTxRows(list, maxRows = 5) {
    const cm = catNameMap();
    return list.slice(0, maxRows).map((t) => ({
      txId: t.id,
      label: `${t.date || ""} · ${t.note || cm.get(t.categoryId) || "GD"}`.slice(0, 32),
      value: `${t.type === "income" ? "+" : "-"}${fmtMoney(t.amount)}`,
      tone: t.type === "income" ? "income" : "expense",
    }));
  }

  /* ------------------------------------------------------------------------
     MAIN V4 ROUTER — returns message payload or null to let V1/V2/V3 handle
     ------------------------------------------------------------------------ */
  function resolveV4Query(raw, normInput) {
    if (!raw || !normInput) return null;
    const norm = normVn(normInput);
    const today = todayIso();
    const cm = catNameMap();
    const wm = walletNameMap();

    // Ignore creation commands cleanly (let cross-module / recorder handle!)
    if (/^(?:ghi|them|tao|mua|an|uong|do xang|chuyen|nap|tra gop|tra no|cho muon|viet nhat ky|dat han muc|tiet kiem)\b/.test(norm) && !/\?$/.test(raw.trim()) && !/\b(bao nhieu|nhieu nhat|lon nhat|nho nhat|trung|bat thuong|chua phan loai|de xuat)\b/.test(norm)) {
      return null;
    }

    // 1. "Bao giờ hết tiền?" / Runway estimation (explicitly badged Dự báo!)
    if (/\b(bao gio het tien|khi nao het tien|dung duoc bao lau|cam cu duoc|tru duoc bao lau|song duoc may ngay)\b/.test(norm)) {
      const bal = getTotalBalance();
      const since30 = addDays(today, -29);
      const exp30 = getCleanTransactions({ type: "expense", start: since30, end: today });
      const sum30 = exp30.reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const avgDaily = sum30 / 30;
      if (bal <= 0) {
        return {
          role: "bot",
          badge: "Dự báo · Cảnh báo",
          text: `Số dư tổng **thực tế** hiện tại đang là **${fmtMoney(bal)}**. Bạn cần kiểm tra thu/chi hoặc nạp ví ngay.`,
          followups: ["Số dư các ví?", "Chi tiêu tháng này?", "Tổng kết hôm nay?"],
        };
      }
      if (avgDaily <= 0) {
        return {
          role: "bot",
          badge: "Dự báo · Thiếu dữ liệu",
          text: `Số dư **thực tế**: **${fmtMoney(bal)}**. Trong 30 ngày qua chưa ghi nhận khoản chi nào nên chưa đủ dữ liệu ước tính ngày hết tiền.`,
          followups: ["Tổng chi tháng này?", "Số dư các ví?"],
        };
      }
      const runwayDays = Math.max(0, Math.floor(bal / avgDaily));
      const emptyDate = addDays(today, runwayDays);
      _lastQueryContext = { intent: "runway", avgDaily: Math.round(avgDaily), runwayDays };
      return {
        role: "bot",
        badge: "Dự báo · Tốc độ chi tiêu",
        text: `Với số dư **thực tế** **${fmtMoney(bal)}** và tốc độ chi TB **${fmtMoney(avgDaily)}/ngày** (30 ngày qua), ước tính **dự báo** bạn dùng được khoảng **${runwayDays} ngày** (tới khoảng **${emptyDate}**).`,
        cards: [{
          title: "Cơ sở tính toán (Thực tế → Dự báo)",
          rows: [
            { label: "Số dư thực tế hiện có", value: fmtMoney(bal), tone: "income" },
            { label: "TB chi thực tế (30 ngày)", value: `${fmtMoney(avgDaily)}/ngày`, tone: "expense" },
            { label: "Dự báo thời gian dùng", value: `${runwayDays} ngày`, tone: runwayDays < 15 ? "warning" : "primary" },
          ],
        }],
        followups: ["Dự báo cuối tháng?", "Ngày nào trong tuần tiêu nhiều nhất?", "Đề xuất ngân sách?"],
      };
    }

    // 2. Duplicate transactions check ("tìm giao dịch trùng", "có bị trùng không")
    if (/\b(giao dich trung|bi trung|nhap trung|khoan trung|kiem tra trung)\b/.test(norm)) {
      const txs = getCleanTransactions();
      const dupGroups = [];
      const seen = new Map();
      for (const t of txs) {
        const key = `${t.type}|${Math.round(Number(t.amount) || 0)}|${t.date || ""}|${normVn(t.note || "")}`;
        const arr = seen.get(key) || [];
        arr.push(t);
        seen.set(key, arr);
      }
      for (const arr of seen.values()) {
        if (arr.length > 1) dupGroups.push(arr);
      }
      const flat = dupGroups.flat();
      if (!dupGroups.length) {
        return {
          role: "bot",
          badge: "Thực tế · Kiểm tra trùng",
          text: "Sạch sẽ! Không phát hiện giao dịch nào bị nhập trùng (cùng ngày, số tiền, loại & ghi chú).",
          followups: ["Giao dịch bất thường?", "Giao dịch chưa phân loại?", "Tổng chi tháng này?"],
        };
      }
      const extraIds = dupGroups.flatMap((g) => g.slice(1).map((t) => t.id));
      return {
        role: "bot",
        badge: `Thực tế · ${dupGroups.length} nhóm nghi trùng`,
        text: `Phát hiện **${dupGroups.length} nhóm** (${flat.length} giao dịch) có khả năng bị nhập trùng:`,
        cards: [{ title: "Danh sách nghi trùng", rows: buildTxRows(flat, 6) }],
        actions: [
          { label: `🧹 Xóa ${extraIds.length} bản trùng`, type: "v5_trash_dups", txIds: extraIds },
          { label: "🔍 Mở mục đầu", type: "open_tx", txId: flat[0].id },
          { label: "📄 Mở Sổ GD", type: "nav", target: "transactions" },
        ],
        followups: ["Giao dịch bất thường?", "Giao dịch chưa phân loại?"],
      };
    }

    // 3. Rapid consecutive burst check ("liên tiếp", "liên tục trong thời gian ngắn")
    if (/\b(lien tiep|lien tuc|quet lien tuc|nhieu giao dich cung luc)\b/.test(norm)) {
      const timed = getCleanTransactions({ type: "expense" })
        .map((t) => ({ t, ts: parseTxTimestamp(t) }))
        .filter((x) => x.ts !== null)
        .sort((a, b) => a.ts - b.ts);
      const bursts = [];
      let i = 0;
      while (i < timed.length) {
        let j = i;
        while (j + 1 < timed.length && timed[j + 1].ts - timed[i].ts <= 15 * 60 * 1000) j++;
        if (j - i + 1 >= 3) {
          bursts.push(timed.slice(i, j + 1).map((x) => x.t));
          i = j + 1;
        } else {
          i++;
        }
      }
      if (!bursts.length) {
        return {
          role: "bot",
          badge: "Thực tế · Kiểm tra liên tiếp",
          text: "Chưa thấy cụm nào có từ **3 giao dịch chi liên tiếp** trong vòng 15 phút.",
          followups: ["Tìm giao dịch trùng?", "Giao dịch bất thường?"],
        };
      }
      const flat = bursts.flat();
      return {
        role: "bot",
        badge: `Thực tế · ${bursts.length} cụm chi liên tiếp`,
        text: `Phát hiện **${bursts.length} cụm** có ≥ 3 khoản chi trong 15 phút (tổng ${flat.length} giao dịch). Hãy kiểm tra tránh ghi trùng hoặc chi bốc đồng:`,
        cards: [{ title: "Cụm giao dịch sát giờ", rows: buildTxRows(flat, 6) }],
        actions: [{ label: "📄 Mở Sổ GD", type: "nav", target: "transactions" }],
        followups: ["Tìm giao dịch trùng?", "Tổng chi hôm nay?"],
      };
    }

    // 4. Uncategorized transactions check
    if (/\b(chua phan loai|khong co danh muc|thieu danh muc|chua gan danh muc)\b/.test(norm)) {
      const uncat = getCleanTransactions().filter((t) => !t.categoryId || !cm.has(t.categoryId) || t.categoryId === "c_other_exp" || t.categoryId === "c_other_inc");
      if (!uncat.length) {
        return {
          role: "bot",
          badge: "Thực tế · Danh mục gọn gàng",
          text: "Tất cả giao dịch đều đã được gắn danh mục cụ thể!",
          followups: ["Danh mục chi nhiều nhất?", "Tìm giao dịch trùng?"],
        };
      }
      const sum = uncat.reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const qCats = ((typeof State !== "undefined" && Array.isArray(State.categories)) ? State.categories : [])
        .filter((c) => c.type === (uncat[0].type || "expense") && !/^c_other_/.test(c.id))
        .slice(0, 3);
      return {
        role: "bot",
        badge: `Thực tế · ${uncat.length} mục chưa rõ nhóm`,
        text: `Có **${uncat.length} giao dịch** chưa phân loại rõ hoặc nằm ở mục "Khác" (tổng **${fmtMoney(sum)}**). Chạm chip để gắn nhanh cho mục đầu tiên:`,
        cards: [{ title: "Cần rà soát phân loại", rows: buildTxRows(uncat, 5) }],
        actions: [
          ...qCats.map((c) => ({ label: `🏷️ ${c.name}`, type: "v5_quick_cat", txId: uncat[0].id, categoryId: c.id })),
          { label: "🔍 Mở mục đầu", type: "open_tx", txId: uncat[0].id },
        ],
        followups: ["Tìm giao dịch trùng?", "Top giao dịch lớn nhất?"],
      };
    }

    // 5. Individual outlier anomaly & today vs 7-day average
    if (/\b(bat thuong|cao bat thuong|vuot chuan|hom nay co tieu nhieu)\b/.test(norm) && !/\bdanh muc\b/.test(norm)) {
      const exps = getCleanTransactions({ type: "expense" });
      const amounts = exps.map((t) => Number(t.amount) || 0).filter((a) => a > 0).sort((a, b) => a - b);
      const median = amounts.length ? amounts[Math.floor(amounts.length / 2)] : 0;
      const outliers = amounts.length >= 5
        ? exps.filter((t) => (Number(t.amount) || 0) >= median * 3).sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0))
        : [];
      const todaySpend = exps.filter((t) => t.date === today).reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const last7Spend = exps.filter((t) => t.date >= addDays(today, -7) && t.date < today).reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const avg7 = last7Spend / 7;
      const todaySpike = avg7 > 0 && todaySpend > avg7 * 1.3;
      const rows = [];
      if (todaySpike) rows.push({ label: `Hôm nay cao hơn TB 7 ngày`, value: `${fmtMoney(todaySpend)} vs ${fmtMoney(avg7)}`, tone: "warning" });
      outliers.slice(0, 4).forEach((t) => rows.push({ label: `${t.date} · ${t.note || cm.get(t.categoryId) || "GD"}`.slice(0, 30), value: fmtMoney(t.amount), tone: "expense" }));
      return {
        role: "bot",
        badge: rows.length ? `Thực tế · ${rows.length} điểm bất thường` : "Thực tế · Bình thường",
        text: rows.length
          ? `Phát hiện khoản chi vượt ngưỡng (≥ 3× mức trung vị **${fmtMoney(median)}**${todaySpike ? " và hôm nay vượt >30% TB 7 ngày" : ""}):`
          : `Chi tiêu ổn định! Chưa thấy giao dịch lẻ nào vượt 3× mức trung vị (${fmtMoney(median)}).`,
        cards: rows.length ? [{ title: "Điểm cần lưu ý", rows }] : [],
        actions: outliers.length ? [{ label: "🔍 Mở khoản lớn nhất", type: "open_tx", txId: outliers[0].id }] : [],
        followups: ["Tìm giao dịch trùng?", "Giao dịch liên tiếp?", "So sánh 3 tháng?"],
      };
    }

    // 6. Weekday spending habits ("ngày nào trong tuần tiêu nhiều nhất")
    if (/\b(ngay nao trong tuan|thu may.*tieu|thu may.*chi|ngay nao hay chi|ngay nao tieu nhieu nhat)\b/.test(norm)) {
      const exps = getCleanTransactions({ type: "expense" });
      if (!exps.length) return { role: "bot", badge: "Thực tế · Thói quen", text: "Chưa có dữ liệu chi tiêu để phân tích ngày trong tuần." };
      const names = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
      const sums = [0, 0, 0, 0, 0, 0, 0];
      exps.forEach((t) => {
        if (!t.date) return;
        const p = t.date.split("-").map(Number);
        const day = new Date(p[0], (p[1] || 1) - 1, p[2] || 1).getDay();
        sums[day] += Number(t.amount) || 0;
      });
      const maxV = Math.max(...sums, 1);
      const maxIdx = sums.indexOf(maxV);
      const order = [1, 2, 3, 4, 5, 6, 0];
      return {
        role: "bot",
        badge: "Thực tế · Thói quen theo thứ",
        text: `Bạn thường chi nhiều nhất vào **${names[maxIdx]}** (**${fmtMoney(sums[maxIdx])}**).`,
        bars: order.map((idx) => ({
          label: names[idx],
          valueText: fmtMoney(sums[idx]),
          pct: Math.round((sums[idx] / maxV) * 100),
          tone: idx === maxIdx ? "expense" : "primary",
        })),
        followups: ["Khung giờ nào hay chi?", "Danh mục chi nhiều nhất?", "Tỷ lệ tiết kiệm?"],
      };
    }

    // 7. Time-of-day spending habits ("khung giờ nào hay chi")
    if (/\b(khung gio|may gio.*chi|may gio.*tieu|buoi nao.*chi|gio nao.*tieu)\b/.test(norm)) {
      const exps = getCleanTransactions({ type: "expense" });
      const buckets = [
        { label: "Sáng (5–11h)", sum: 0 },
        { label: "Trưa (11–14h)", sum: 0 },
        { label: "Chiều (14–18h)", sum: 0 },
        { label: "Tối (18–22h)", sum: 0 },
        { label: "Đêm (22–5h)", sum: 0 },
      ];
      let counted = 0;
      exps.forEach((t) => {
        let hr = null;
        if (t.time && /^\d{1,2}:/.test(t.time)) hr = parseInt(t.time.split(":")[0], 10);
        else if (Number.isFinite(Number(t.createdAt)) && Number(t.createdAt) > 100000) hr = new Date(Number(t.createdAt)).getHours();
        if (hr === null || isNaN(hr)) return;
        counted++;
        const a = Number(t.amount) || 0;
        if (hr >= 5 && hr < 11) buckets[0].sum += a;
        else if (hr >= 11 && hr < 14) buckets[1].sum += a;
        else if (hr >= 14 && hr < 18) buckets[2].sum += a;
        else if (hr >= 18 && hr < 22) buckets[3].sum += a;
        else buckets[4].sum += a;
      });
      if (!counted) return { role: "bot", badge: "Thực tế · Khung giờ", text: "Chưa có đủ dữ liệu giờ phát sinh giao dịch để thống kê khung giờ." };
      const maxV = Math.max(...buckets.map((b) => b.sum), 1);
      const top = buckets.reduce((a, b) => (b.sum > a.sum ? b : a));
      return {
        role: "bot",
        badge: "Thực tế · Thói quen theo giờ",
        text: `Khung giờ bạn thường chi mạnh nhất là **${top.label}** (**${fmtMoney(top.sum)}**).`,
        bars: buckets.map((b) => ({
          label: b.label,
          valueText: fmtMoney(b.sum),
          pct: Math.round((b.sum / maxV) * 100),
          tone: b === top ? "warning" : "primary",
        })),
        followups: ["Ngày nào trong tuần tiêu nhiều nhất?", "Tỷ lệ tiết kiệm?"],
      };
    }

    // 8. Savings rate & monthly average savings
    if (/\b(ty le tiet kiem|tiet kiem bao nhieu phan tram|phan tram tiet kiem|tb moi thang tiet kiem)\b/.test(norm)) {
      const m0 = monthKeyOffset(0);
      const months = [monthKeyOffset(2), monthKeyOffset(1), m0];
      const rows = months.map((mk) => {
        const inc = getCleanTransactions({ type: "income", start: mk.start, end: mk.end }).reduce((s, t) => s + (Number(t.amount) || 0), 0);
        const exp = getCleanTransactions({ type: "expense", start: mk.start, end: mk.end }).reduce((s, t) => s + (Number(t.amount) || 0), 0);
        const sav = inc - exp;
        const rate = inc > 0 ? Math.round((sav / inc) * 100) : 0;
        return { mk, inc, exp, sav, rate };
      });
      const cur = rows[2];
      const avgSav = Math.round(rows.reduce((s, r) => s + r.sav, 0) / 3);
      return {
        role: "bot",
        badge: "Thực tế · Tỷ lệ tiết kiệm",
        text: cur.inc > 0
          ? `Tháng này bạn giữ lại **${fmtMoney(cur.sav)}** (**${cur.rate}%** thu nhập). Trung bình 3 tháng tiết kiệm **${fmtMoney(avgSav)}/tháng**.`
          : `Tháng này chưa ghi nhận thu nhập nên chưa tính được tỷ lệ tiết kiệm %. TB ròng 3 tháng: **${fmtMoney(avgSav)}/tháng**.`,
        cards: [{
          title: "Chi tiết 3 tháng gần nhất",
          rows: rows.map((r) => ({ label: `${r.mk.label} (${r.rate}%)`, value: `${r.sav >= 0 ? "+" : ""}${fmtMoney(r.sav)}`, tone: r.sav >= 0 ? "income" : "expense" })),
        }],
        followups: ["So sánh 3 tháng?", "Dự báo cuối tháng?", "Đề xuất ngân sách?"],
      };
    }

    // 9. Budget suggestions from 3-month history
    if (/\b(de xuat ngan sach|goi y ngan sach|nen dat ngan sach|de xuat han muc|goi y han muc)\b/.test(norm)) {
      const s = monthKeyOffset(2).start;
      const e = monthKeyOffset(0).end;
      const exps = getCleanTransactions({ type: "expense", start: s, end: e });
      if (!exps.length) return { role: "bot", badge: "Dự báo · Đề xuất", text: "Chưa đủ lịch sử chi tiêu 3 tháng để đề xuất hạn mức." };
      const byCat = new Map();
      exps.forEach((t) => byCat.set(t.categoryId || "c_other_exp", (byCat.get(t.categoryId || "c_other_exp") || 0) + (Number(t.amount) || 0)));
      const recs = [...byCat.entries()]
        .map(([cid, total]) => {
          const avg = total / 3;
          const sug = Math.ceil((avg * 1.1) / 50000) * 50000;
          return { categoryId: cid, name: cm.get(cid) || "Khác", avg: Math.round(avg), sug };
        })
        .sort((a, b) => b.sug - a.sug)
        .slice(0, 5);
      const totalSug = recs.reduce((acc, r) => acc + r.sug, 0);
      return {
        role: "bot",
        badge: "Dự báo · Đề xuất từ lịch sử 3 tháng",
        text: `Dựa trên trung bình 3 tháng qua (+10% đệm an toàn), tổng hạn mức gợi ý là **${fmtMoney(totalSug)}/tháng**:`,
        cards: [{
          title: "Mức ngân sách khuyến nghị",
          rows: recs.map((r) => ({ label: `${r.name} (TB ${fmtMoney(r.avg)})`, value: `${fmtMoney(r.sug)}/th`, tone: "primary" })),
        }],
        actions: [
          { label: "✅ Áp dụng toàn bộ", type: "v5_apply_budgets", recs: recs.map((r) => ({ categoryId: r.categoryId, suggested: r.sug })) },
          { label: "🎯 Mở trang Ngân sách", type: "nav", target: "budgets" },
        ],
        followups: ["So sánh 3 tháng?", "Dự báo cuối tháng?"],
      };
    }

    // 10. End-of-month spending forecast ("dự báo cuối tháng")
    if (/\b(du bao cuoi thang|cuoi thang tieu|uoc tinh cuoi thang|toc do chi tieu)\b/.test(norm)) {
      const m0 = monthKeyOffset(0);
      const dayOfMonth = Math.max(1, new Date().getDate());
      const spent = getCleanTransactions({ type: "expense", start: m0.start, end: today }).reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const inc = getCleanTransactions({ type: "income", start: m0.start, end: today }).reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const pace = spent / dayOfMonth;
      const projSpend = Math.round(pace * m0.daysInMonth);
      const monthlyBudget = Number(State.settings?.monthly_budget) || 0;
      const overBudget = monthlyBudget > 0 && projSpend > monthlyBudget;
      return {
        role: "bot",
        badge: overBudget ? "Dự báo · Nguy cơ vượt hạn mức" : "Dự báo · Cuối tháng",
        text: `**Thực tế** (${dayOfMonth}/${m0.daysInMonth} ngày): đã chi **${fmtMoney(spent)}** (${fmtMoney(pace)}/ngày).\n**Dự báo** cuối tháng: **${fmtMoney(projSpend)}**${monthlyBudget > 0 ? ` so với ngân sách **${fmtMoney(monthlyBudget)}** (${overBudget ? `vượt ~${fmtMoney(projSpend - monthlyBudget)}` : `dư ~${fmtMoney(monthlyBudget - projSpend)}`})` : ""}.`,
        cards: [{
          title: "Thực tế vs Dự báo",
          rows: [
            { label: "Đã chi (Thực tế)", value: fmtMoney(spent), tone: "primary" },
            { label: "Dự báo cuối tháng", value: fmtMoney(projSpend), tone: overBudget ? "expense" : "warning" },
            { label: "Thu nhập đã nhận (Thực tế)", value: `+${fmtMoney(inc)}`, tone: "income" },
          ],
        }],
        followups: ["Bao giờ hết tiền?", "So sánh 3 tháng?", "Danh mục chi nhiều nhất?"],
      };
    }

    // 11. 3-month comparison ("so sánh 3 tháng")
    if (/\b(so sanh 3 thang|3 thang gan|bien dong 3 thang|3 thang qua)\b/.test(norm)) {
      const mList = [monthKeyOffset(2), monthKeyOffset(1), monthKeyOffset(0)].map((mk) => ({
        mk,
        exp: getCleanTransactions({ type: "expense", start: mk.start, end: mk.end }).reduce((s, t) => s + (Number(t.amount) || 0), 0),
      }));
      const maxV = Math.max(...mList.map((x) => x.exp), 1);
      const prev = mList[1].exp, cur = mList[2].exp;
      const diffPct = prev > 0 ? (((cur - prev) / prev) * 100).toFixed(1) : null;
      _lastQueryContext = { intent: "compare3m", prev, cur, diffPct };
      return {
        role: "bot",
        badge: "Thực tế · So sánh 3 tháng",
        text: diffPct !== null
          ? `Tháng này (**${fmtMoney(cur)}**) ${Number(diffPct) >= 0 ? "tăng" : "giảm"} **${Math.abs(Number(diffPct))}%** so với tháng trước (**${fmtMoney(prev)}**).`
          : `Biểu đồ tổng chi 3 tháng gần nhất (**${mList.map((x) => `${x.mk.short}: ${fmtMoney(x.exp)}`).join(" · ")}**).`,
        bars: mList.map((x, idx) => ({
          label: x.mk.label,
          valueText: fmtMoney(x.exp),
          pct: Math.round((x.exp / maxV) * 100),
          tone: idx === 2 ? (Number(diffPct) > 0 ? "expense" : "income") : "primary",
        })),
        followups: Number(diffPct) > 0 ? ["Tại sao tăng?", "Dự báo cuối tháng?", "Tỷ lệ tiết kiệm?"] : ["Danh mục chi nhiều nhất?", "Dự báo cuối tháng?", "Tỷ lệ tiết kiệm?"],
      };
    }

    // 12. Follow-up "Tại sao tăng?" / "Vì sao chi nhiều?" (uses lastQueryContext!)
    if (/\b(tai sao tang|vi sao tang|nguyen nhan tang|tai sao chi nhieu|vi sao chi nhieu)\b/.test(norm)) {
      const m0 = monthKeyOffset(0);
      const m1 = monthKeyOffset(1);
      const mapCat = (mk) => {
        const mp = new Map();
        getCleanTransactions({ type: "expense", start: mk.start, end: mk.end }).forEach((t) => {
          mp.set(t.categoryId || "c_other_exp", (mp.get(t.categoryId || "c_other_exp") || 0) + (Number(t.amount) || 0));
        });
        return mp;
      };
      const curM = mapCat(m0), prevM = mapCat(m1);
      const allIds = new Set([...curM.keys(), ...prevM.keys()]);
      const deltas = [...allIds].map((cid) => ({
        name: cm.get(cid) || "Khác",
        cur: curM.get(cid) || 0,
        prev: prevM.get(cid) || 0,
        diff: (curM.get(cid) || 0) - (prevM.get(cid) || 0),
      })).filter((x) => x.diff > 0).sort((a, b) => b.diff - a.diff).slice(0, 4);
      if (!deltas.length) {
        return {
          role: "bot",
          badge: "Thực tế · Phân tích tăng/giảm",
          text: "Tháng này không có danh mục nào tăng hơn tháng trước!",
          followups: ["So sánh 3 tháng?", "Tỷ lệ tiết kiệm?"],
        };
      }
      return {
        role: "bot",
        badge: "Thực tế · Nguyên nhân tăng",
        text: `Các danh mục kéo chi tiêu **tháng này** tăng mạnh nhất so với **${m1.label.toLowerCase()}** (dẫn đầu: **${deltas[0].name} +${fmtMoney(deltas[0].diff)}**):`,
        compareDeltas: deltas.map((d) => ({ label: d.name, prev: d.prev, cur: d.cur })),
        cards: [{
          title: "Nhóm tăng mạnh nhất (MoM)",
          rows: deltas.map((d) => ({ label: `${d.name}`, value: `+${fmtMoney(d.diff)} (${fmtMoney(d.prev)} → ${fmtMoney(d.cur)})`, tone: "expense" })),
        }],
        followups: ["Giao dịch lớn nhất tháng này?", "Đề xuất ngân sách?", "Dự báo cuối tháng?"],
      };
    }

    // 13. Top / Largest / Smallest transactions
    if (/\b(giao dich lon nhat|khoan chi lon nhat|tieu lon nhat|top\s*\d*\s*giao dich|giao dich nho nhat|khoan chi nho nhat)\b/.test(norm)) {
      const range = detectOptionalRange(norm);
      const isSmallest = /\bnho nhat\b/.test(norm);
      const askInc = /\bthu\b/.test(norm) && !/\bchi\b/.test(norm);
      const topNMatch = norm.match(/\btop\s*(\d+)\b/);
      const limit = Math.min(8, Math.max(1, topNMatch ? parseInt(topNMatch[1], 10) : 5));
      const list = getCleanTransactions({
        type: askInc ? "income" : "expense",
        start: range?.start,
        end: range?.end,
      }).sort((a, b) => isSmallest ? (Number(a.amount) || 0) - (Number(b.amount) || 0) : (Number(b.amount) || 0) - (Number(a.amount) || 0));
      if (!list.length) {
        return { role: "bot", badge: "Thực tế · Xếp hạng", text: `Chưa có giao dịch nào ${range ? `trong **${range.label}**` : ""}.` };
      }
      return {
        role: "bot",
        badge: `Thực tế · ${isSmallest ? "Nhỏ nhất" : "Lớn nhất"}${range ? ` (${range.label})` : ""}`,
        text: `Top **${Math.min(limit, list.length)}** khoản ${askInc ? "thu" : "chi"} ${isSmallest ? "nhỏ nhất" : "lớn nhất"}${range ? ` trong **${range.label}**` : ""}:`,
        cards: [{ title: "Xếp hạng giao dịch", rows: buildTxRows(list, limit) }],
        actions: [{ label: "🔍 Mở mục #1", type: "open_tx", txId: list[0].id }],
        followups: ["Giao dịch bất thường?", "Tìm giao dịch trên 1 triệu?"],
      };
    }

    // 14. Advanced Structured Search: amount conditions + fuzzy text + wallet + date
    const amtPat = "(?:\\d+(?:[.,]\\d+)?\\s*(?:tr|trieu|m|cu|chai)\\s*\\d{1,3}|\\d+(?:[.,]\\d+)?\\s*(?:k|nghin|ngan|tr|trieu|m|cu|chai)?)";
    const rangeOp = norm.match(new RegExp(`\\btu\\s+(${amtPat})\\s+(?:den|toi|-)\\s+(${amtPat})\\b`));
    const gtOp = norm.match(new RegExp(`(?:tren|hon|lon hon|>=|>)\\s*(${amtPat})\\b`));
    const ltOp = norm.match(new RegExp(`(?:duoi|it hon|nho hon|<=|<)\\s*(${amtPat})\\b`));
    const exactSearchOp = norm.match(new RegExp(`^(?:tim|kiem|tra cuu|loc)\\s+(?:giao dich\\s+|khoan\\s+)?(${amtPat})\\b`));
    const isAdvSearch = Boolean(rangeOp || gtOp || ltOp || exactSearchOp) && /\b(giao dich|khoan|tim|kiem|tra cuu|co.*nao|chi|thu|tieu)\b/.test(norm);

    if (isAdvSearch) {
      const range = detectOptionalRange(norm);
      const wallet = findWallet(norm);
      const askType = /\bthu\b/.test(norm) && !/\bchi\b/.test(norm) ? "income" : (/\bchi|tieu\b/.test(norm) ? "expense" : null);
      let minA = 0, maxA = Infinity, condLabel = "";
      if (rangeOp) {
        minA = parseAmountWithUnit(rangeOp[1]);
        maxA = parseAmountWithUnit(rangeOp[2]);
        condLabel = `từ ${fmtMoney(minA)} đến ${fmtMoney(maxA)}`;
      } else if (gtOp) {
        minA = parseAmountWithUnit(gtOp[1]);
        condLabel = `trên ${fmtMoney(minA)}`;
      } else if (ltOp) {
        maxA = parseAmountWithUnit(ltOp[1]);
        condLabel = `dưới ${fmtMoney(maxA)}`;
      } else if (exactSearchOp) {
        const target = parseAmountWithUnit(exactSearchOp[1]);
        minA = Math.round(target * 0.95);
        maxA = Math.round(target * 1.05);
        condLabel = `khoảng ${fmtMoney(target)}`;
      }
      const hits = getCleanTransactions({
        type: askType || undefined,
        start: range?.start,
        end: range?.end,
        walletId: wallet?.id,
      }).filter((t) => {
        const a = Number(t.amount) || 0;
        return a >= minA && a <= maxA;
      }).sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0));

      if (!hits.length) {
        return {
          role: "bot",
          badge: "Thực tế · Tìm theo điều kiện",
          text: `Không tìm thấy giao dịch nào **${condLabel}**${wallet ? ` ở ví **${wallet.name}**` : ""}${range ? ` trong **${range.label}**` : ""}.`,
          followups: ["Giao dịch lớn nhất tháng này?", "Tổng chi tháng này?"],
        };
      }
      const total = hits.reduce((s, t) => s + (Number(t.amount) || 0), 0);
      return {
        role: "bot",
        badge: `Thực tế · ${hits.length} kết quả`,
        text: `Tìm thấy **${hits.length} giao dịch** **${condLabel}**${wallet ? ` (${wallet.name})` : ""}${range ? ` · ${range.label}` : ""} (tổng **${fmtMoney(total)}**):`,
        cards: [{ title: "Giao dịch thỏa điều kiện", rows: buildTxRows(hits, 6) }],
        actions: [{ label: "🔍 Mở mục lớn nhất", type: "open_tx", txId: hits[0].id }, { label: "📄 Mở Sổ GD", type: "nav", target: "transactions" }],
        followups: ["Giao dịch bất thường?", "Tìm giao dịch trùng?"],
      };
    }

    // 15. Fuzzy Text / Wallet / Date Search ("tim highlands", "tim cofee", "tim an trua")
    // Guard module-specific searches (journal, installments, loans, driver) so V3 handlers still own them
    if (/^(?:tim|kiem|tra cuu|loc)\s+(?:nhat\s*ky|tra\s*gop|khoan\s*no|nguoi\s*no|cuoc\s*xe|chuyen\s*di)\b/.test(norm)) {
      return null;
    }
    const fuzzySearchMatch = norm.match(/^(?:tim|kiem|tra cuu|loc)\s+(?:giao dich\s+|khoan\s+|cac khoan\s+)?(.+)$/);
    if (fuzzySearchMatch && fuzzySearchMatch[1]) {
      const range = detectOptionalRange(norm);
      const wallet = findWallet(norm);
      let q = fuzzySearchMatch[1]
        .replace(/\b(hom nay|hom qua|tuan nay|thang nay|thang truoc|nam nay|o vi|bang vi|vi)\b/g, " ")
        .trim();
      if (wallet) q = q.replace(normVn(wallet.name), " ").trim();
      const hits = getCleanTransactions({ start: range?.start, end: range?.end, walletId: wallet?.id })
        .filter((t) => {
          if (!q) return true;
          const hay = normVn(`${t.note || ""} ${cm.get(t.categoryId) || ""} ${wm.get(t.walletId) || ""} ${t.locationName || t.location?.address || ""} ${t.debtorName || ""}`);
          return fuzzyTokenMatch(hay, q);
        })
        .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
      if (!hits.length) {
        return {
          role: "bot",
          badge: "Thực tế · Tìm kiếm",
          text: `Không tìm thấy giao dịch nào khớp gần đúng với **"${fuzzySearchMatch[1]}"**.`,
          followups: ["Giao dịch lớn nhất tháng này?", "Giao dịch chưa phân loại?"],
        };
      }
      const sum = hits.reduce((s, t) => s + (Number(t.amount) || 0), 0);
      return {
        role: "bot",
        badge: `Thực tế · ${hits.length} kết quả (fuzzy)`,
        text: `Tìm thấy **${hits.length} giao dịch** khớp với **"${fuzzySearchMatch[1]}"** (tổng **${fmtMoney(sum)}**):`,
        cards: [{ title: "Kết quả gần nhất", rows: buildTxRows(hits, 6) }],
        actions: [{ label: "🔍 Mở mục mới nhất", type: "open_tx", txId: hits[0].id }, { label: "📄 Mở Sổ GD", type: "nav", target: "transactions" }],
        followups: ["Tìm giao dịch trên 500k?", "Tổng chi tháng này?"],
      };
    }

    // 16. Colloquial Spending / Top Category Overview with Dashboard mini bars + MoM + Follow-ups!
    const askTopCat = /\b(tieu nhieu nhat vao dau|chi nhieu nhat vao dau|tieu dau nhieu nhat|danh muc.*cao nhat|danh muc.*lon nhat)\b/.test(norm);
    const askColloquialSpend = /\b(ton bao nhieu|xai het nhieu|het may|nay het may|bay mat bao nhieu|ra di nhieu|tieu bao nhieu|chi bao nhieu|chi tieu ngay hom nay|tong chi)\b/.test(norm);
    if (!askTopCat && /\b(di lam|cong viec|nhat ky|tra gop|vay|no|tai xe|chay xe|grab|be|xanh sm|cuoc xe|bao hiem|dinh ky|tiet kiem|co cau|bieu do|ngan sach|han muc)\b/.test(norm)) {
      return null;
    }
    if (askTopCat || askColloquialSpend) {
      const range = detectOptionalRange(norm) || (askTopCat ? { key: "this_month", start: monthKeyOffset(0).start, end: monthKeyOffset(0).end, label: "tháng này" } : { key: "today", start: today, end: today, label: "hôm nay" });
      const filterCat = askTopCat ? null : findCategory(norm);
      const exps = getCleanTransactions({ type: "expense", start: range.start, end: range.end, categoryId: filterCat?.id });
      const incs = getCleanTransactions({ type: "income", start: range.start, end: range.end });
      const totalExp = exps.reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const totalInc = incs.reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const byCat = new Map();
      exps.forEach((t) => byCat.set(cm.get(t.categoryId) || "Khác", (byCat.get(cm.get(t.categoryId) || "Khác") || 0) + (Number(t.amount) || 0)));
      const sorted = [...byCat.entries()].sort((a, b) => b[1] - a[1]);
      const top4 = sorted.slice(0, 4);

      let momNote = "";
      let followups = ["Danh mục nào cao nhất?", "So sánh 3 tháng?", "Dự báo cuối tháng?"];
      if (range.key === "this_month") {
        const m1 = monthKeyOffset(1);
        const prevExp = getCleanTransactions({ type: "expense", start: m1.start, end: m1.end }).reduce((s, t) => s + (Number(t.amount) || 0), 0);
        if (prevExp > 0) {
          const pct = (((totalExp - prevExp) / prevExp) * 100).toFixed(1);
          momNote = ` (${Number(pct) >= 0 ? "+" : ""}${pct}% so với ${m1.label.toLowerCase()})`;
          followups = Number(pct) > 0
            ? [`Tại sao tăng ${pct}%?`, "Danh mục nào cao nhất?", "So sánh 3 tháng?", "Dự báo cuối tháng?"]
            : ["Danh mục nào cao nhất?", "So sánh 3 tháng?", "Tỷ lệ tiết kiệm?"];
        }
      }
      _lastQueryContext = { intent: "spend", range, totalExp, topCat: top4[0]?.[0] || null };

      if (askTopCat && !top4.length) {
        return { role: "bot", badge: `Thực tế · ${range.label}`, text: `Trong **${range.label}** chưa có khoản chi nào được ghi nhận.` };
      }
      const text = askTopCat
        ? `Danh mục chi cao nhất **${range.label}** là **${top4[0][0]}** (**${fmtMoney(top4[0][1])}** · ${Math.round((top4[0][1] / Math.max(1, totalExp)) * 100)}% tổng chi **${fmtMoney(totalExp)}**).`
        : filterCat
          ? `Chi cho **${filterCat.name}** trong **${range.label}**: **${fmtMoney(totalExp)}** (${exps.length} giao dịch).`
          : `**Thực tế ${range.label}**: Tổng chi **${fmtMoney(totalExp)}**${momNote}${totalInc > 0 ? ` · Thu **+${fmtMoney(totalInc)}**` : ""} (${exps.length} khoản chi).`;

      return {
        role: "bot",
        badge: `Thực tế · ${range.label}`,
        text,
        donut: top4.length >= 2 ? { total: totalExp, slices: top4.map(([label, value]) => ({ label, value })) } : null,
        bars: top4.map(([label, val], idx) => ({
          label,
          valueText: fmtMoney(val),
          pct: Math.round((val / Math.max(1, totalExp)) * 100),
          tone: idx === 0 ? "expense" : "primary",
        })),
        actions: [{ label: "📊 Mở Báo cáo", type: "nav", target: "analytics" }, { label: "📄 Sổ GD", type: "nav", target: "transactions" }],
        followups,
      };
    }

    return null;
  }

  window.FinMasterChatbotV4 = {
    resolveV4Query,
    getCleanTransactions,
    fuzzyTokenMatch,
    levenshtein,
    parseAmountWithUnit,
    getLastContext: () => _lastQueryContext,
  };
})();
