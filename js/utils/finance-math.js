      /* ==========================================================================
       5. CORE DATA CALCULATIONS (ISOLATING ACTUAL VS FUTURE TRANSACTIONS)
       ========================================================================== */
      function calculateFinancialBalances() {
        const todayStr = getTodayString();
        const initBal = Number(State.settings.initial_balance) || 0;
        const initDate = State.settings.initial_balance_date || "2000-01-01";

        let actualIncome = 0;
        let actualExpense = 0;
        let futureIncome = 0;
        let futureExpense = 0;

        // Track wallet-specific balances
        const walletBalances = {};
        let totalWalletsInitial = 0;
        State.wallets.forEach((w) => {
          const wInit =
            w.initialBalance !== undefined && w.initialBalance !== null
              ? Number(w.initialBalance)
              : w.id === "w_cash"
                ? initBal
                : 0;
          walletBalances[w.id] = wInit;
          totalWalletsInitial += wInit;
        });

        State.transactions.forEach((tx) => {
          const amt = Number(tx.amount) || 0;
          const txDate = tx.date || todayStr;
          const isFuture = txDate > todayStr;

          // If transaction is internal transfer
          if (tx.type === "transfer") {
            if (!isFuture) {
              if (
                tx.fromWalletId &&
                walletBalances[tx.fromWalletId] !== undefined
              ) {
                walletBalances[tx.fromWalletId] -= amt;
              }
              if (
                tx.toWalletId &&
                walletBalances[tx.toWalletId] !== undefined
              ) {
                walletBalances[tx.toWalletId] += amt;
              }
            }
            return; // Transfers DO NOT affect global income or expense!
          }

          const wId = tx.walletId || "w_cash";

          if (tx.type === "income") {
            if (isFuture) {
              futureIncome += amt;
            } else {
              actualIncome += amt;
              if (walletBalances[wId] !== undefined) walletBalances[wId] += amt;
            }
          } else if (tx.type === "expense") {
            if (isFuture) {
              futureExpense += amt;
            } else {
              actualExpense += amt;
              if (walletBalances[wId] !== undefined) walletBalances[wId] -= amt;
            }
          }
        });

        const effectiveInit =
          totalWalletsInitial > 0 ? totalWalletsInitial : initBal;
        const currentAvailableBalance =
          effectiveInit + actualIncome - actualExpense;

        return {
          initialBalance: effectiveInit,
          currentAvailableBalance,
          actualIncome,
          actualExpense,
          futureIncome,
          futureExpense,
          walletBalances,
        };
      }

      /* Date Filtering Generator */
      function getDateRangeFilter(periodKey, customStart, customEnd) {
        const now = new Date();
        const todayStr = getTodayString();
        let startStr = todayStr;
        let endStr = todayStr;

        if (periodKey === "today") {
          startStr = todayStr;
          endStr = todayStr;
        } else if (periodKey === "7d") {
          const d = new Date();
          d.setDate(d.getDate() - 6);
          startStr = d.toISOString().split("T")[0];
          endStr = todayStr;
        } else if (periodKey === "30d") {
          const d = new Date();
          d.setDate(d.getDate() - 29);
          startStr = d.toISOString().split("T")[0];
          endStr = todayStr;
        } else if (periodKey === "6m") {
          const d = new Date();
          d.setMonth(d.getMonth() - 6);
          startStr = d.toISOString().split("T")[0];
          endStr = todayStr;
        } else if (periodKey === "12m") {
          const d = new Date();
          d.setFullYear(d.getFullYear() - 1);
          startStr = d.toISOString().split("T")[0];
          endStr = todayStr;
        } else if (periodKey === "this_month") {
          startStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
          const lastDay = new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            0,
          ).getDate();
          endStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
        } else if (periodKey === "last_month") {
          const prevMonthDate = new Date(
            now.getFullYear(),
            now.getMonth() - 1,
            1,
          );
          const y = prevMonthDate.getFullYear();
          const m = String(prevMonthDate.getMonth() + 1).padStart(2, "0");
          const lastDay = new Date(
            y,
            prevMonthDate.getMonth() + 1,
            0,
          ).getDate();
          startStr = `${y}-${m}-01`;
          endStr = `${y}-${m}-${String(lastDay).padStart(2, "0")}`;
        } else if (periodKey === "this_year") {
          startStr = `${now.getFullYear()}-01-01`;
          endStr = `${now.getFullYear()}-12-31`;
        } else if (periodKey === "all") {
          startStr = "2000-01-01";
          endStr = "2099-12-31";
        } else if (periodKey === "custom") {
          startStr = customStart || todayStr;
          endStr = customEnd || todayStr;
        }

        return { startStr, endStr };
      }


/* ==========================================================================
   SMART NATURAL LANGUAGE EXPENSE PARSER (GHI CHÉP THÔNG MINH 1 CHẠM & GHI CHÚ)
   ========================================================================== */

const KNOWN_CATEGORY_PREFIXES = [
  // Ăn uống
  "ăn sáng", "ăn trưa", "ăn tối", "ăn đêm", "ăn vặt", "cơm trưa", "cơm tối", "cơm tấm", "bữa sáng", "bữa trưa", "bữa tối",
  "ăn uống", "đồ ăn", "ăn", "cơm", "phở", "bún", "mì", "lẩu", "nướng",
  // Đồ uống
  "cà phê", "cafe", "trà sữa", "đồ uống", "nước uống", "nước ngọt", "nước ép", "sinh tố", "nước mía",
  // Xăng xe & Di chuyển
  "đổ xăng", "tiền xăng", "xăng xe", "xăng cộ", "gửi xe", "rửa xe", "sửa xe", "bảo dưỡng xe", "thay nhớt",
  "xe ôm", "vé xe", "vé tàu", "vé máy bay", "taxi", "grab", "be", "xăng", "xe", "di chuyển",
  // Mua sắm
  "mua sắm", "mua đồ", "siêu thị", "tạp hóa", "shopee", "lazada", "tiki", "mua", "sắm",
  // Hóa đơn & Nhà
  "tiền phòng", "tiền trọ", "tiền nhà", "tiền điện", "tiền nước", "tiền net", "tiền wifi", "hóa đơn", "tiền rác", "dịch vụ",
  // Sức khỏe & Thể thao
  "khám bệnh", "mua thuốc", "tiền thuốc", "nha khoa", "bác sĩ", "bệnh viện", "tập gym", "thể thao", "thuốc", "gym", "yoga", "cầu lông", "đá bóng", "bơi lội",
  // Học tập
  "học phí", "tiền học", "mua sách", "khóa học", "tài liệu", "học tập", "học", "sách",
  // Làm đẹp & Cá nhân
  "cắt tóc", "làm tóc", "gội đầu", "làm móng", "làm đẹp", "mỹ phẩm", "spa", "nail",
  // Thú cưng
  "thú cưng", "thú y", "tiền hạt", "mua pate", "chó mèo", "pet",
  // Công việc
  "tiếp khách", "công tác", "văn phòng phẩm", "in ấn",
  // Thu nhập
  "lương cứng", "tiền lương", "tiền thưởng", "hoa hồng", "làm thêm", "bán hàng", "thu nợ", "tiền về", "lương", "thưởng", "thu nhập", "lãi", "cổ tức",
  // Quà tặng
  "tiền mừng", "tiền cưới", "quà tặng", "quà biếu", "lì xì", "quà", "biếu", "tặng"
];

const COMMON_ITEM_TO_CATEGORY_MAP = {
  c_food: [
    "bánh mỳ", "bánh mì", "bún bò", "bún chả", "phở bò", "phở gà", "phở", "bún", "hủ tiếu", "hu tieu",
    "cơm tấm", "cơm sườn", "cơm gà", "cơm chiên", "cơm bình dân", "cơm văn phòng", "cơm trưa",
    "xôi", "bánh bao", "bánh cuốn", "cháo", "cháo lòng", "gà rán", "kfc", "jollibee", "lotteria",
    "lẩu", "đồ nướng", "bbq", "pizza", "burger", "mì cay", "ốc", "nem nướng", "bánh tráng",
    "trứng", "thịt", "rau", "cá", "hải sản", "trái cây", "hoa quả"
  ],
  c_coffee: [
    "trà sữa", "tra sua", "cà phê sữa", "cafe sữa", "đen đá", "bạc xỉu", "latte", "cappuccino",
    "matcha", "trà đào", "trà tắc", "trà dâu", "trà măng cụt", "nước mía", "sinh tố", "nước dừa",
    "nước ngọt", "coca", "pepsi", "bia", "rượu", "highlands", "starbucks", "phúc long", "koi thé", "mixue"
  ],
  c_transport: [
    "xăng", "đổ xăng", "gửi xe", "rửa xe", "bơm xe", "vá xe", "thay nhớt", "grab", "be", "gojek", "taxi", "mai linh", "vinataxi", "bus", "vé xe"
  ],
  c_shop: [
    "áo thun", "áo sơ mi", "áo khoác", "quần jean", "quần short", "giày", "dép", "balo", "túi xách", "mũ", "nón",
    "mỹ phẩm", "son", "kem chống nắng", "sữa rửa mặt", "dầu gội", "sữa tắm", "giấy vệ sinh", "nước giặt"
  ]
};

const CATEGORY_ALIASES = {
  c_coffee: ["cafe", "cà phê", "ca phe", "coffee"],
  c_food: ["ăn uống", "đồ ăn", "an uong"],
  c_transport: ["di chuyển & xăng", "di chuyển", "di chuyen", "xe cộ"],
  c_shop: ["mua sắm", "shopping", "mua sam"],
  c_bills: ["hóa đơn & tiện ích", "hóa đơn", "hoa don"],
  c_rent: ["tiền nhà", "tien nha", "tiền trọ", "tiền phòng"],
  c_health: ["y tế & sức khỏe", "sức khỏe", "suc khoe", "y tế"],
  c_salary: ["lương công ty", "tiền lương", "luong"],
  c_bonus: ["thưởng công việc", "tiền thưởng", "thuong"]
};

function segmentTextToCategoryAndNote(text, existingCategories = []) {
  const clean = text.replace(/[\s\-_,.:;]+/g, " ").trim();
  if (!clean) return { categoryName: "", note: "" };

  const lower = clean.toLowerCase();

  // 1. Match existing category names directly
  for (const c of existingCategories) {
    const cNameLower = c.name.toLowerCase();
    if (lower === cNameLower) {
      return { categoryName: c.name, note: clean, matchedCategory: c };
    }
    if (lower.startsWith(cNameLower + " ")) {
      const remaining = clean.substring(c.name.length).trim();
      return { categoryName: c.name, note: remaining || clean, matchedCategory: c };
    }
  }

  // 2. Check if starts with a known category prefix
  for (const prefix of KNOWN_CATEGORY_PREFIXES) {
    if (lower === prefix) {
      const capCat = clean.charAt(0).toUpperCase() + clean.slice(1);
      return { categoryName: capCat, note: capCat };
    }
    if (lower.startsWith(prefix + " ")) {
      const matchedPrefix = clean.substring(0, prefix.length).trim();
      const remaining = clean.substring(prefix.length).trim();
      const capCat = matchedPrefix.charAt(0).toUpperCase() + matchedPrefix.slice(1);
      return { categoryName: capCat, note: remaining };
    }
  }

  // 3. Check if whole text contains an item from COMMON_ITEM_TO_CATEGORY_MAP
  for (const [catId, items] of Object.entries(COMMON_ITEM_TO_CATEGORY_MAP)) {
    for (const item of items) {
      if (lower.includes(item)) {
        const catObj = existingCategories.find(c => c.id === catId);
        return {
          categoryName: catObj ? catObj.name : "Ăn uống",
          note: clean,
          matchedCategory: catObj || null
        };
      }
    }
  }

  // 4. Default: first 1-2 words might be candidate category, rest is note
  const words = clean.split(" ");
  if (words.length > 2) {
    const candidate = words.slice(0, 2).join(" ");
    const rest = words.slice(2).join(" ");
    return {
      categoryName: candidate.charAt(0).toUpperCase() + candidate.slice(1),
      note: rest || clean
    };
  }

  const cap = clean.charAt(0).toUpperCase() + clean.slice(1);
  return { categoryName: cap, note: cap };
}

function parseSmartExpenseText(inputStr, existingCategories = [], existingWallets = []) {
  if (!inputStr || typeof inputStr !== "string") return null;
  const raw = inputStr.trim();
  if (!raw) return null;

  const cats = existingCategories.length > 0 ? existingCategories : (State.categories || []);
  const wallets = existingWallets.length > 0 ? existingWallets : (State.wallets || []);

  let cleanText = " " + raw + " ";

  // 0. Detect Relative Date ("hôm qua", "tối qua", "hôm kia", "hôm nay")
  let dateOffsetDays = 0;
  let dateLabel = "";
  const relDateRules = [
    { re: /(?:^|\s+)(hôm kia|hom kia)(?:\s+|$)/i, offset: -2, label: "Hôm kia" },
    { re: /(?:^|\s+)(hôm qua|hom qua|tối qua|toi qua|đêm qua|dem qua|sáng qua|sang qua|trưa qua|trua qua|chiều qua|chieu qua)(?:\s+|$)/i, offset: -1, label: "Hôm qua" },
    { re: /(?:^|\s+)(hôm nay|hom nay|tối nay|toi nay)(?:\s+|$)/i, offset: 0, label: "Hôm nay" },
  ];
  for (const rule of relDateRules) {
    if (rule.re.test(cleanText)) {
      dateOffsetDays = rule.offset;
      dateLabel = rule.label;
      cleanText = cleanText.replace(rule.re, " ");
      break;
    }
  }
  const dObj = new Date();
  dObj.setDate(dObj.getDate() + dateOffsetDays);
  const parsedDate = `${dObj.getFullYear()}-${String(dObj.getMonth() + 1).padStart(2, "0")}-${String(dObj.getDate()).padStart(2, "0")}`;

  // 1. Detect Work & IOU Debt ("cho mượn", "ứng cho", ...)
  const workRegex = /(?:^|\s+)(đi làm|di lam|công việc|cong viec|công ty|cong ty|cty|work|job)(?:\s+|$)/i;
  const isWork = workRegex.test(cleanText);
  if (isWork) cleanText = cleanText.replace(workRegex, " ");

  let isDebt = false;
  let debtorName = "";
  const isRepayment = /(thu nợ|thu no|trả nợ|tra no|hoàn nợ|hoan no)/i.test(cleanText);
  if (!isRepayment) {
    const debtMatch = cleanText.match(/(?:^|\s+)(?:(?:cho\s+)?([^\d\s][^0-9,.;]{1,18}?)\s+(?:mượn|muon|vay)|(?:cho mượn|cho muon|ứng cho|ung cho|cho vay)\s+([^\d\s][^0-9,.;]{1,18}?))(?=\s+\d|\s*$)/i)
      || cleanText.match(/(?:^|\s+)(cho mượn|cho muon|ứng cho|ung cho|tạm ứng|tam ung|cho vay)(?:\s+|$)/i);
    if (debtMatch && !/(?:^|\s+)(?:đi|di|tôi|toi|mình|minh)\s+(?:mượn|muon|vay)(?:\s+|$)/i.test(cleanText)) {
      isDebt = true;
      debtorName = String(debtMatch[1] || debtMatch[2] || "").replace(/\b(tiền|tien|mượn|muon|vay|nợ|no)\b/gi, "").trim();
      if (/^(cho mượn|cho muon|ứng cho|ung cho|tạm ứng|tam ung|cho vay)$/i.test(debtorName)) debtorName = "";
    }
  }

  // 2. Detect Wallet
  let walletId = wallets.find(w => w.isDefault)?.id || wallets[0]?.id || "w_cash";
  const lowerForWallet = cleanText.toLowerCase();
  for (const w of wallets) {
    const wName = (w.name || "").toLowerCase();
    const wId = (w.id || "").toLowerCase();
    if (wId.includes("momo") || wName.includes("momo")) {
      if (lowerForWallet.includes("momo")) {
        walletId = w.id;
        cleanText = cleanText.replace(/(?:^|\s+)momo(?:\s+|$)/gi, " ");
        break;
      }
    }
    if (wName && lowerForWallet.includes(wName)) {
      walletId = w.id;
      cleanText = cleanText.replace(new RegExp("(?:^|\s+)" + wName + "(?:\s+|$)", "gi"), " ");
      break;
    }
  }
  cleanText = cleanText.replace(/(?:^|\s+)(?:ví|vi|ngân hàng|ngan hang|thẻ|the|vcb|mb|tech|vietcombank)(?:\s+|$)/gi, " ");

  // 3. Extract Amount & Split into beforeAmount & afterAmount
  let beforeAmount = "";
  let afterAmount = "";
  let amount = 0;

  const compoundMatch = cleanText.match(/(\d+)\s*(?:tr|triệu|m)\s*(\d+)(?:\s+|$)/i);
  if (compoundMatch) {
    const millions = parseInt(compoundMatch[1], 10) * 1000000;
    const hundreds = parseInt(compoundMatch[2].padEnd(6, "0").slice(0, 6), 10);
    amount = millions + hundreds;
    beforeAmount = cleanText.substring(0, compoundMatch.index).trim();
    afterAmount = cleanText.substring(compoundMatch.index + compoundMatch[0].length).trim();
  } else {
    const amountMatch = cleanText.match(/(\d+(?:[.,]\d+)?)\s*(k|nghìn|ngàn|tr|triệu|m)?(?:\s+|$)/i);
    if (amountMatch) {
      let num = parseFloat(amountMatch[1].replace(/,/g, "."));
      const unit = (amountMatch[2] || "").toLowerCase();
      if (unit === "k" || unit === "nghìn" || unit === "ngàn") {
        num *= 1000;
      } else if (unit === "tr" || unit === "triệu" || unit === "m") {
        num *= 1000000;
      } else if (!unit && num < 1000) {
        num *= 1000;
      }
      amount = Math.round(num);
      beforeAmount = cleanText.substring(0, amountMatch.index).trim();
      afterAmount = cleanText.substring(amountMatch.index + amountMatch[0].length).trim();
    }
  }

  if (amount <= 0) return null;

  // 4. Detect Type
  let type = "expense";
  const incomeKeywords = ["lương", "luong", "thưởng", "thuong", "thu nợ", "nhận tiền", "tiền về", "thu nhập", "được cho", "lãi", "bán được"];
  const fullRemaining = (beforeAmount + " " + afterAmount).toLowerCase();
  for (const kw of incomeKeywords) {
    if (fullRemaining.includes(kw)) {
      type = "income";
      break;
    }
  }

  // 5. Intelligent Category & Note Segmentation
  let candidateCategoryName = "";
  let note = "";
  let matchedCategory = null;

  if (beforeAmount && afterAmount) {
    // e.g. "Ăn sáng 20k bánh mỳ chả cá quá ngon"
    // e.g. "Đổ xăng 50k cây xăng Petrolimex"
    const seg = segmentTextToCategoryAndNote(beforeAmount, cats);
    candidateCategoryName = seg.categoryName;
    note = afterAmount;
    if (seg.matchedCategory) matchedCategory = seg.matchedCategory;
  } else if (beforeAmount && !afterAmount) {
    // e.g. "Ăn sáng bánh mỳ 20k"
    // e.g. "Bánh mỳ chả cá 20k"
    const seg = segmentTextToCategoryAndNote(beforeAmount, cats);
    candidateCategoryName = seg.categoryName;
    note = seg.note;
    if (seg.matchedCategory) matchedCategory = seg.matchedCategory;
  } else if (!beforeAmount && afterAmount) {
    // e.g. "20k bánh mỳ chả cá quá ngon"
    const seg = segmentTextToCategoryAndNote(afterAmount, cats);
    candidateCategoryName = seg.categoryName;
    note = seg.note;
    if (seg.matchedCategory) matchedCategory = seg.matchedCategory;
  } else {
    candidateCategoryName = type === "income" ? "Thu nhập" : "Chi tiêu";
    note = candidateCategoryName;
  }

  if (note) {
    note = note.charAt(0).toUpperCase() + note.slice(1);
  }

  // Match existing category by direct name or alias
  if (!matchedCategory && candidateCategoryName) {
    const candLower = candidateCategoryName.toLowerCase().trim();
    for (const c of cats) {
      if (c.name.toLowerCase() === candLower) {
        matchedCategory = c;
        break;
      }
    }
    if (!matchedCategory) {
      for (const [catId, aliases] of Object.entries(CATEGORY_ALIASES)) {
        for (const a of aliases) {
          if (candLower === a) {
            const found = cats.find(c => c.id === catId);
            if (found) {
              matchedCategory = found;
              break;
            }
          }
        }
        if (matchedCategory) break;
      }
    }
  }

  // Check semantic suggestion if not matched
  let suggestedCategory = null;
  if (!matchedCategory) {
    const semanticMap = {
      c_transport: ["xăng", "đổ xăng", "grab", "be", "taxi", "gửi xe", "rửa xe", "nhớt", "bus", "vé xe", "đi lại"],
      c_coffee: ["cafe", "cà phê", "ca phe", "trà sữa", "tra sua", "highlands", "starbucks", "nước ép", "sinh tố"],
      c_food: ["ăn", "cơm", "phở", "bún", "mì", "trưa", "tối", "sáng", "bánh", "pizza", "lẩu", "đồ ăn", "gà rán"],
      c_shop: ["mua", "sắm", "shopee", "lazada", "tiki", "siêu thị", "quần", "áo", "giày", "dép", "mỹ phẩm"],
      c_bills: ["điện", "nước", "net", "wifi", "internet", "rác", "hóa đơn"],
      c_rent: ["tiền trọ", "tiền phòng", "tiền nhà", "thuê nhà", "phòng trọ"],
      c_health: ["thuốc", "khám", "bác sĩ", "bệnh viện", "y tế", "sức khỏe", "nha khoa"],
      c_edu: ["học phí", "sách", "khóa học", "học", "gia sư"],
      c_work_exp: ["tiếp khách", "công tác", "in ấn", "văn phòng phẩm"],
      c_salary: ["lương", "salary", "lương cứng"],
      c_bonus: ["thưởng", "bonus", "hoa hồng"],
      c_freelance: ["làm thêm", "freelance", "dự án ngoài"],
      c_invest: ["cổ tức", "lãi", "đầu tư", "chứng khoán"],
      c_gift: ["quà", "biếu", "lì xì", "mừng tuổi"]
    };
    const candLower = candidateCategoryName.toLowerCase();
    for (const [catId, kws] of Object.entries(semanticMap)) {
      for (const kw of kws) {
        if (candLower.includes(kw) || kw.includes(candLower)) {
          const found = cats.find(c => c.id === catId);
          if (found) {
            suggestedCategory = found;
            break;
          }
        }
      }
      if (suggestedCategory) break;
    }
  }

  const guessedAttributes = smartGuessCategoryAttributes(candidateCategoryName, type);

  return {
    amount,
    type,
    isWork,
    isDebt,
    debtorName,
    walletId,
    date: parsedDate,
    dateLabel,
    candidateCategoryName,
    note: note || candidateCategoryName,
    matchedCategory,
    suggestedCategory,
    guessedAttributes,
    rawInput: inputStr
  };
}

function smartGuessCategoryAttributes(name, type = "expense") {
  const lower = (name || "").toLowerCase().trim();
  const rules = [
    { kws: ["xăng", "đổ xăng", "dau", "dầu", "fuel", "gas"], icon: "fuel", color: "#F97316" },
    { kws: ["xe", "grab", "be", "taxi", "bus", "gửi xe", "rửa xe", "bảo dưỡng", "sửa xe", "nhớt", "vé xe"], icon: "car", color: "#3B82F6" },
    { kws: ["cafe", "cà phê", "trà sữa", "highlands", "starbucks", "nước ép", "sinh tố", "uống"], icon: "coffee", color: "#D97706" },
    { kws: ["cắt tóc", "barber", "tóc", "salon", "gội đầu", "móng", "nail", "spa", "làm đẹp"], icon: "scissors", color: "#EC4899" },
    { kws: ["sửa", "bảo trì", "thợ", "dụng cụ"], icon: "wrench", color: "#64748B" },
    { kws: ["gym", "thể thao", "fitness", "yoga", "chạy bộ", "bơi", "cầu lông", "đá bóng"], icon: "dumbbell", color: "#10B981" },
    { kws: ["mèo", "chó", "pet", "thú cưng", "thú y", "pate"], icon: "paw-print", color: "#F59E0B" },
    { kws: ["sách", "học", "khóa học", "tài liệu", "đọc"], icon: "book-open", color: "#0284C7" },
    { kws: ["ăn", "cơm", "phở", "bún", "mì", "bánh", "lẩu", "nướng", "đồ ăn", "pizza"], icon: "utensils", color: "#EF4444" },
    { kws: ["phim", "cinema", "vé", "rạp", "netflix"], icon: "film", color: "#8B5CF6" },
    { kws: ["game", "nạp", "steam"], icon: "gamepad-2", color: "#7C3AED" },
    { kws: ["du lịch", "khách sạn", "vé máy bay", "homestay"], icon: "plane", color: "#06B6D4" },
    { kws: ["quà", "biếu", "tặng", "sinh nhật"], icon: "gift", color: "#F43F5E" }
  ];

  for (const r of rules) {
    for (const kw of r.kws) {
      if (lower.includes(kw)) {
        return { icon: r.icon, color: r.color };
      }
    }
  }

  const fallbackColors = ["#10B981", "#3B82F6", "#F59E0B", "#EC4899", "#8B5CF6", "#06B6D4", "#F97316", "#14B8A6"];
  const randomColor = fallbackColors[Math.floor(Math.random() * fallbackColors.length)];
  return { icon: type === "income" ? "trending-up" : "tag", color: randomColor };
}

/* ==========================================================================
   FINANCIAL HEALTH SCORE ENGINE (CHỈ SỐ SỨC KHỎE TÀI CHÍNH 0 - 100)
   ========================================================================== */
function calculateFinancialHealth() {
  const txs = State.transactions || [];
  const now = new Date();
  const curMonthStr = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
  const monthTxs = txs.filter(t => t.date && t.date.startsWith(curMonthStr) && t.type !== "transfer");

  let inc = 0;
  let exp = 0;
  monthTxs.forEach(t => {
    const amt = Number(t.amount) || 0;
    if (t.type === "income") inc += amt;
    else if (t.type === "expense") exp += amt;
  });

  // 1. Savings Rate Metric (40 pts max)
  let savingsRate = 0;
  let savingsScore = 0;
  if (inc > 0) {
    savingsRate = Math.max(0, Math.round(((inc - exp) / inc) * 100));
    if (savingsRate >= 35) savingsScore = 40;
    else if (savingsRate >= 20) savingsScore = 32;
    else if (savingsRate >= 10) savingsScore = 24;
    else if (savingsRate > 0) savingsScore = 16;
    else savingsScore = 5;
  } else {
    savingsRate = 0;
    savingsScore = exp > 0 ? 15 : 25;
  }

  // 2. Budget Discipline Metric (35 pts max)
  let budgetScore = 35;
  let budgetPercent = 0;
  const totalLimit = Number(State.settings && State.settings.monthly_budget) || State.monthlyBudgetLimit || 15000000;
  if (totalLimit > 0) {
    budgetPercent = Math.round((exp / totalLimit) * 100);
    const dayOfMonth = now.getDate();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const monthPace = (dayOfMonth / daysInMonth) * 100;

    if (budgetPercent <= monthPace) budgetScore = 35;
    else if (budgetPercent <= monthPace + 15) budgetScore = 26;
    else if (budgetPercent <= 100) budgetScore = 18;
    else budgetScore = 8;
  }

  // 3. Activity & Consistency Metric (25 pts max)
  const activeDays = new Set(monthTxs.map(t => t.date)).size;
  const dayOfMonth = now.getDate();
  const consistencyRatio = dayOfMonth > 0 ? Math.min(1, activeDays / Math.min(dayOfMonth, 12)) : 1;
  const activityScore = Math.round(consistencyRatio * 25);

  const totalScore = Math.min(100, Math.max(10, savingsScore + budgetScore + activityScore));

  let status = "Vững Vàng";
  let badgeColor = "var(--primary)";
  let badgeBg = "var(--primary-light)";
  let advice = "Dòng tiền của bạn đang ổn định. Hãy duy trì thói quen ghi chép mỗi ngày!";

  if (inc === 0 && exp > 0) {
    status = budgetPercent >= 80 ? "Cảnh Báo" : "Chờ Thu Nhập";
    badgeColor = budgetPercent >= 80 ? "var(--expense)" : "var(--warning)";
    badgeBg = budgetPercent >= 80 ? "var(--expense-bg)" : "var(--warning-bg)";
    advice = "Chưa ghi nhận thu nhập tháng này, đã chi " + formatVND(exp) + " (" + budgetPercent + "% hạn mức). Nhập lương hoặc thu nhập để cập nhật tỷ lệ tích lũy!";
  } else if (inc === 0 && exp === 0) {
    status = "Đầu Tháng";
    badgeColor = "var(--primary)";
    badgeBg = "var(--primary-light)";
    advice = "Chưa phát sinh giao dịch trong tháng. Hãy bắt đầu ghi chép chi tiêu đầu tiên!";
  } else if (totalScore >= 85) {
    status = "Xuất Sắc";
    badgeColor = "var(--income)";
    badgeBg = "var(--income-bg)";
    advice = "Tỷ lệ tích lũy " + savingsRate + "% vượt trội! Bạn đang tích lũy tài sản rất kỷ luật.";
  } else if (totalScore >= 70) {
    status = "Vững Vàng";
    badgeColor = "var(--mint)";
    badgeBg = "var(--income-bg)";
    advice = "Duy trì nhịp độ chi tiêu cân đối. Đã có " + activeDays + " ngày phát sinh giao dịch được quản lý chặt chẽ.";
  } else if (totalScore >= 50) {
    status = "Cần Cân Đối";
    badgeColor = "var(--warning)";
    badgeBg = "var(--warning-bg)";
    advice = "Tốc độ chi tiêu đang chiếm gần hết thu nhập (" + (100 - savingsRate) + "%). Hãy giảm bớt các khoản mua sắm tùy hứng.";
  } else {
    status = "Cảnh Báo";
    badgeColor = "var(--expense)";
    badgeBg = "var(--expense-bg)";
    advice = "Chi tiêu tháng này đang vượt quá thu nhập hoặc hạn mức ngân sách! Hãy xem lại các khoản chi lớn.";
  }

  return {
    score: totalScore,
    status,
    badgeColor,
    badgeBg,
    savingsRate,
    budgetPercent,
    advice,
    income: inc,
    expense: exp
  };
}

/**
 * Computes top recurring habit presets & quick amounts from recent transactions.
 * Reused across Overview Quick-Add and Wizard Step 3 amount chips.
 */
function getSmartHabitPresets(transactions = State?.transactions, categories = State?.categories) {
  const defaults = [
    { label: "☕ 35k", cmd: "Cà phê 35k", amount: 35000, isHabit: false },
    { label: "🍜 45k", cmd: "Ăn trưa 45k", amount: 45000, isHabit: false },
    { label: "⛽ 50k", cmd: "Đổ xăng 50k", amount: 50000, isHabit: false },
    { label: "🛒 120k", cmd: "Siêu thị 120k", amount: 120000, isHabit: false },
  ];
  const txs = Array.isArray(transactions) ? transactions : [];
  const catMap = {};
  (Array.isArray(categories) ? categories : []).forEach((c) => {
    catMap[c.id] = c;
  });

  const bucket = new Map();
  const cutoff = Date.now() - 60 * 86400000;
  txs
    .filter((t) => t && t.type === "expense" && (Number(t.amount) || 0) >= 5000)
    .slice(0, 90)
    .forEach((t) => {
      const amt = Math.round(Number(t.amount) || 0);
      if (!amt) return;
      const tMs = t.createdAt || (t.date ? Date.parse(t.date) : 0) || 0;
      if (tMs && tMs < cutoff && bucket.size >= 8) return;
      const cur = bucket.get(amt) || { amount: amt, count: 0, latest: 0, notes: {} };
      cur.count += 1;
      cur.latest = Math.max(cur.latest, tMs);
      const rawNote = String(t.note || "").trim() || catMap[t.categoryId]?.name || "Chi tiêu";
      const shortNote = rawNote.split(/[,.;-]/)[0].trim().slice(0, 18);
      if (shortNote) cur.notes[shortNote] = (cur.notes[shortNote] || 0) + 1;
      bucket.set(amt, cur);
    });

  const sorted = [...bucket.values()].sort(
    (a, b) => b.count - a.count || b.latest - a.latest
  );

  const fmtCompact = (v) =>
    v >= 1000000
      ? (v % 1000000 === 0 ? `${v / 1000000}Tr` : `${(v / 1000000).toFixed(1)}Tr`)
      : `${Math.round(v / 1000)}k`;

  const habitPresets = sorted
    .filter((x) => x.count >= 2)
    .slice(0, 4)
    .map((x) => {
      const bestNote = Object.entries(x.notes).sort((a, b) => b[1] - a[1])[0]?.[0] || "Chi tiêu";
      const amtLabel = fmtCompact(x.amount);
      return {
        label: `⚡ ${bestNote.slice(0, 10)} ${amtLabel}`,
        cmd: `${bestNote} ${amtLabel}`,
        amount: x.amount,
        isHabit: true,
        count: x.count,
      };
    });

  const mergedPresets = [...habitPresets];
  for (const def of defaults) {
    if (mergedPresets.length >= 4) break;
    if (!mergedPresets.some((p) => p.amount === def.amount)) mergedPresets.push(def);
  }

  const habitAmounts = sorted.slice(0, 3).map((x) => ({
    amount: x.amount,
    label: fmtCompact(x.amount),
    isHabit: x.count >= 2,
  }));

  return { presets: mergedPresets.slice(0, 4), habitAmounts };
}
window.getSmartHabitPresets = getSmartHabitPresets;

/**
 * Computes spendable balance after remaining monthly recurring expenses
 * plus burn-rate runway and end-of-month budget projection.
 */
function calculateSpendableAndRunway() {
  const balances = typeof calculateFinancialBalances === "function"
    ? calculateFinancialBalances()
    : { currentAvailableBalance: 0 };
  const currentAvailableBalance = Number(balances.currentAvailableBalance) || 0;

  const now = new Date();
  const pad2 = (n) => String(n).padStart(2, "0");
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const monthPrefix = `${y}-${pad2(m)}`;
  const lastDay = new Date(y, m, 0).getDate();
  const todayStr = `${monthPrefix}-${pad2(now.getDate())}`;
  const monthEndStr = `${monthPrefix}-${pad2(lastDay)}`;

  let upcomingRecurringExpense = 0;
  let upcomingRecurringCount = 0;
  if (Array.isArray(State?.recurring)) {
    State.recurring.forEach((r) => {
      if (!r || r.active === false || r.type !== "expense") return;
      const dayOfMonth =
        Number(r.dayOfMonth) ||
        (r.startDate ? parseInt(String(r.startDate).split("-")[2], 10) : 1) ||
        1;
      const baseDate = r.lastExecutedDate || r.startDate || todayStr;
      const nextDue =
        typeof calculateNextMonthlyDate === "function"
          ? calculateNextMonthlyDate(baseDate, dayOfMonth)
          : baseDate;
      if (nextDue >= todayStr && nextDue <= monthEndStr && r.lastExecutedDate !== todayStr) {
        upcomingRecurringExpense += Number(r.amount) || 0;
        upcomingRecurringCount += 1;
      }
    });
  }

  const spendableBalance = currentAvailableBalance - upcomingRecurringExpense;
  const monthlyBudget =
    Number(State?.settings?.monthly_budget) || Number(State?.monthlyBudgetLimit) || 15000000;
  const monthSpent = (State?.transactions || [])
    .filter((t) => t.type === "expense" && t.date && t.date.startsWith(monthPrefix))
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const elapsedDays = Math.max(1, now.getDate());
  const daysLeftInMonth = Math.max(0, lastDay - now.getDate());
  const monthDailyRate = monthSpent / elapsedDays;

  // Blend trailing 30d rate early in the month (day <= 4) for realistic velocity
  const d30Ago = new Date(now);
  d30Ago.setDate(d30Ago.getDate() - 29);
  const d30Str = d30Ago.toISOString().split("T")[0];
  const trailing30Spent = (State?.transactions || [])
    .filter((t) => t.type === "expense" && t.date && t.date >= d30Str && t.date <= todayStr)
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const trailingDailyRate = trailing30Spent / 30;
  const burnDailyRate = Math.round(
    elapsedDays <= 4 && trailingDailyRate > 0
      ? monthDailyRate * 0.4 + trailingDailyRate * 0.6
      : monthDailyRate
  );

  const projectedMonthEndExpense = Math.round(monthSpent + burnDailyRate * daysLeftInMonth + upcomingRecurringExpense);
  const remainingBudget = monthlyBudget - monthSpent;
  const projectedBudgetDelta = monthlyBudget - projectedMonthEndExpense;
  const budgetRunwayDays = burnDailyRate > 0 ? Math.max(0, Math.floor(Math.max(0, remainingBudget) / burnDailyRate)) : null;
  const balanceRunwayDays = burnDailyRate > 0 ? Math.max(0, Math.floor(Math.max(0, spendableBalance) / burnDailyRate)) : null;

  return {
    currentAvailableBalance,
    upcomingRecurringExpense,
    upcomingRecurringCount,
    spendableBalance,
    monthlyBudget,
    monthSpent,
    remainingBudget,
    burnDailyRate,
    daysLeftInMonth,
    projectedMonthEndExpense,
    projectedBudgetDelta,
    budgetRunwayDays,
    balanceRunwayDays,
  };
}
window.calculateSpendableAndRunway = calculateSpendableAndRunway;


