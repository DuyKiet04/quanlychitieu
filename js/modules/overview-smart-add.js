/* ==========================================================================
   SMART QUICK ADD CONTROLLER (GHI CHÉP NHANH 1 CHẠM & TỰ ĐỘNG TẠO DANH MỤC)
   ========================================================================== */
let currentSmartCatSelectedIcon = null;
let currentSmartCatSelectedColor = null;

/* ==========================================================================
   AUTO-LOCATION SERVICE FOR SMART QUICK ADD
   ========================================================================== */
let cachedCurrentLocation = null;

function refreshCurrentLocationCache() {
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      let locResult = null;
      try {
        if (typeof window.reverseGeocodeVietnamese === "function") {
          locResult = await window.reverseGeocodeVietnamese(lat, lng);
        } else if (typeof reverseGeocodeVietnamese === "function") {
          locResult = await reverseGeocodeVietnamese(lat, lng);
        }
      } catch (e) {}

      const matchedPlace =
        typeof findMatchingSavedPlace === "function"
          ? findMatchingSavedPlace(lat, lng)
          : null;
      cachedCurrentLocation = {
        lat,
        lng,
        address: matchedPlace ? `⭐ ${matchedPlace.name} (${locResult?.address || ""})` : (locResult?.address || `Tọa độ: ${lat.toFixed(4)}, ${lng.toFixed(4)}`),
        road: locResult?.road || "",
        ward: locResult?.ward || "",
        district: locResult?.district || "",
        city: locResult?.city || "",
        savedPlaceId: matchedPlace?.id || null,
        timestamp: Date.now()
      };
    },
    (err) => {
      console.warn("GPS cache error:", err);
    },
    { enableHighAccuracy: true, timeout: 8000, maximumAge: 300000 }
  );
}
window.refreshCurrentLocationCache = refreshCurrentLocationCache;

async function getAutoLocationForSmartExpense(timeoutMs = 2800) {
  if (cachedCurrentLocation && (Date.now() - cachedCurrentLocation.timestamp < 300000)) {
    return cachedCurrentLocation;
  }

  if (!navigator.geolocation) return null;

  return new Promise((resolve) => {
    let resolved = false;
    const timer = setTimeout(() => {
      if (!resolved) {
        resolved = true;
        resolve(cachedCurrentLocation || null);
      }
    }, timeoutMs);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        if (resolved) return;
        resolved = true;
        clearTimeout(timer);
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        let locResult = null;
        try {
          if (typeof window.reverseGeocodeVietnamese === "function") {
            locResult = await window.reverseGeocodeVietnamese(lat, lng);
          } else if (typeof reverseGeocodeVietnamese === "function") {
            locResult = await reverseGeocodeVietnamese(lat, lng);
          }
        } catch (e) {}

        const loc = {
          lat,
          lng,
          address: locResult?.address || `Tọa độ: ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
          road: locResult?.road || "",
          ward: locResult?.ward || "",
          district: locResult?.district || "",
          city: locResult?.city || "",
          timestamp: Date.now()
        };
        cachedCurrentLocation = loc;
        resolve(loc);
      },
      (err) => {
        if (resolved) return;
        resolved = true;
        clearTimeout(timer);
        resolve(cachedCurrentLocation || null);
      },
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 300000 }
    );
  });
}
window.getAutoLocationForSmartExpense = getAutoLocationForSmartExpense;

async function handleSmartQuickAddSubmit(e) {
  if (e && e.preventDefault) e.preventDefault();
  const input = document.getElementById("smartQuickAddInput");
  if (!input) return;

  const val = input.value.trim();
  if (!val) {
    showToast("Vui lòng nhập cú pháp (ví dụ: Đổ xăng 50k đi làm, Ăn trưa 45k)", true);
    input.focus();
    return;
  }

  const parsed = parseSmartExpenseText(val, State.categories, State.wallets);
  if (!parsed || !parsed.amount) {
    showToast("Không nhận diện được số tiền! Vui lòng thử lại (vd: Đổ xăng 50k)", true);
    input.focus();
    return;
  }

  // Tự động nhận diện vị trí GPS & điểm quen <= 120m
  const autoLoc = await getAutoLocationForSmartExpense(2800);
  if (autoLoc) {
    const matchedPlace =
      typeof findMatchingSavedPlace === "function"
        ? findMatchingSavedPlace(autoLoc.lat, autoLoc.lng)
        : null;
    parsed.location = {
      address: matchedPlace ? `⭐ ${matchedPlace.name} (${autoLoc.address})` : autoLoc.address,
      road: autoLoc.road || "",
      ward: autoLoc.ward || "",
      district: autoLoc.district || "",
      city: autoLoc.city || "",
      lat: autoLoc.lat,
      lng: autoLoc.lng,
      savedPlaceId: matchedPlace?.id || null,
    };
    parsed.locationName = parsed.location.address;
    if (matchedPlace?.isWork) parsed.isWork = true;
    if (matchedPlace?.defaultCategoryId && !parsed.matchedCategory) {
      const placeCat = (State.categories || []).find((c) => c.id === matchedPlace.defaultCategoryId);
      if (placeCat) parsed.matchedCategory = placeCat;
    }
  }

  // A. Trường hợp đã khớp danh mục có sẵn
  if (parsed.matchedCategory) {
    const newTx = {
      id: "tx_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      amount: parsed.amount,
      type: parsed.type,
      categoryId: parsed.matchedCategory.id,
      walletId: parsed.walletId,
      note: parsed.note,
      isWork: !!parsed.isWork,
      isDebt: !!parsed.isDebt && parsed.type === "expense",
      debtorName: parsed.debtorName || "",
      debtSettled: false,
      date: parsed.date || getTodayString(),
      location: parsed.location || null,
      locationName: parsed.locationName || null,
      createdAt: Date.now()
    };

    try {
      await DB.put("transactions", newTx);
      State.transactions.unshift(newTx);

      if (typeof SoundEngine !== "undefined" && SoundEngine.play) {
        SoundEngine.play("success");
      }
      if (typeof launchConfetti === "function") {
        launchConfetti();
      }

      const anomalyCheck =
        typeof checkTransactionDuplicateOrAnomaly === "function"
          ? checkTransactionDuplicateOrAnomaly(newTx, State.transactions.slice(1))
          : null;
      const sign = parsed.type === "income" ? "+" : "-";
      const workTag = parsed.isWork ? " · 💼 Đi làm" : "";
      const locTag = parsed.location?.road
        ? ` · 📍 ${parsed.location.road}`
        : (parsed.location?.address ? ` · 📍 ${parsed.location.address.split(",")[0]}` : "");
      const extraWarn = anomalyCheck?.isDuplicate
        ? " · ⚠️ Có thể trùng"
        : (anomalyCheck?.isAnomaly ? ` · ⚠️ Gấp ${anomalyCheck.anomaly.ratio}x TB` : "");
      showToast(`✓ Đã ghi: ${parsed.note} (${sign}${formatVND(parsed.amount)}${workTag}${locTag}${extraWarn})`);

      input.value = "";
      input.blur();
      if (typeof updateSmartLivePreview === "function") updateSmartLivePreview("");
      if (window.FinMasterMotion?.burst) {
        const rect = input.getBoundingClientRect();
        window.FinMasterMotion.burst(rect.left + rect.width * 0.75, rect.top, parsed.type === "income" ? ["💚", "✨"] : ["⚡", "✨"]);
      }
      if (typeof launchSaveFlightParticle === "function") {
        launchSaveFlightParticle(parsed.type, parsed.matchedCategory);
      }

      renderAllScreens();
    } catch (err) {
      console.error("Lỗi khi ghi nhanh giao dịch:", err);
      showToast("Không thể lưu giao dịch. Vui lòng thử lại!", true);
    }
    return;
  }

  // B. Trường hợp chưa có danh mục trong hệ thống -> Mở Smart Category Prompt Modal
  window._pendingSmartTx = parsed;
  openSmartCategoryPromptModal(parsed);
}

function renderSmartQuickChips() {
  const container = document.getElementById("overviewSmartQuickChips");
  if (!container || typeof getSmartHabitPresets !== "function") return;
  const { presets } = getSmartHabitPresets();
  container.innerHTML = presets
    .map((p) => {
      const safeCmd = String(p.cmd || "").replace(/'/g, "\\'");
      return `<button type="button" class="quick-preset-chip ${p.isHabit ? "is-habit" : ""}" onclick="applyQuickPreset('${safeCmd}')">${p.label}</button>`;
    })
    .join("");
}
window.renderSmartQuickChips = renderSmartQuickChips;

function applyQuickPreset(text) {
  const input = document.getElementById("smartQuickAddInput");
  if (!input) return;
  input.value = text;
  handleSmartQuickAddSubmit();
}

function updateSmartLivePreview(rawText) {
  const preview = document.getElementById("smartLivePreview");
  if (!preview) return;
  const text = (rawText || "").trim();
  if (!text) {
    preview.classList.add("hidden");
    preview.innerHTML = "";
    return;
  }
  const parsed = parseSmartExpenseText(text, State.categories, State.wallets);
  if (!parsed || !parsed.amount) {
    preview.classList.add("hidden");
    return;
  }
  const isInc = parsed.type === "income";
  const catName = parsed.matchedCategory ? parsed.matchedCategory.name : (parsed.candidateCategoryName || "Khác");
  const wObj = State.wallets.find((w) => w.id === parsed.walletId);
  preview.classList.remove("hidden");
  preview.innerHTML = `
    <span class="smart-live-pill" style="color:${isInc ? "var(--income)" : "var(--expense)"}">${isInc ? "+ Thu" : "- Chi"} ${formatVND(parsed.amount)}</span>
    <span class="smart-live-pill">${catName}</span>
    ${parsed.dateLabel && parsed.dateLabel !== "Hôm nay" ? `<span class="smart-live-pill" style="color:var(--primary)">📅 ${parsed.dateLabel}</span>` : ""}
    ${wObj ? `<span class="smart-live-pill">${wObj.name}</span>` : ""}
    ${parsed.isWork ? `<span class="smart-live-pill" style="color:var(--work)">💼 Đi làm</span>` : ""}
    ${parsed.isDebt ? `<span class="smart-live-pill" style="color:#d97706">🤝 Cho mượn${parsed.debtorName ? `: ${parsed.debtorName}` : ""}</span>` : ""}
  `;
}

function startVoiceInputForTarget(inputId, opts = {}) {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    showToast("Thiết bị hoặc trình duyệt này chưa hỗ trợ nhận diện giọng nói!", true);
    return;
  }
  const inputEl = document.getElementById(inputId);
  const btnEl = document.getElementById(opts.buttonId || (opts.mode === "wizard" ? "wizardVoiceNoteBtn" : "smartVoiceInputBtn"));
  if (!inputEl) return;

  try {
    const rec = new SpeechRec();
    rec.lang = "vi-VN";
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    if (btnEl) btnEl.classList.add("is-listening");
    if (typeof triggerHaptic === "function") triggerHaptic("medium");
    showToast("🎙️ Đang nghe (nói ví dụ: 'Cà phê 35k')...");

    let finalTranscript = "";
    rec.onresult = (ev) => {
      let text = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        text += ev.results[i][0].transcript;
        if (ev.results[i].isFinal) finalTranscript = text;
      }
      const spoken = (finalTranscript || text).trim();
      if (!spoken) return;
      if (opts.mode === "wizard" && typeof parseSmartExpenseText === "function") {
        const parsed = parseSmartExpenseText(spoken, State.categories, State.wallets);
        if (parsed && parsed.amount > 0) {
          State.wizardAmountRaw = String(parsed.amount);
          if (typeof updateWizardAmountDisplay === "function") updateWizardAmountDisplay();
          if (parsed.matchedCategory) {
            State.wizardCategoryId = parsed.matchedCategory.id;
            if (typeof renderWizardCategoryGrid === "function") renderWizardCategoryGrid();
          }
          if (parsed.isDebt) {
            const dt = document.getElementById("wizardIsDebtToggle");
            const bRow = document.getElementById("wizardBorrowerRow");
            const bInp = document.getElementById("wizardBorrowerInput");
            if (dt) dt.checked = true;
            if (bRow) bRow.style.display = "block";
            if (bInp && parsed.debtorName) bInp.value = parsed.debtorName;
          }
          inputEl.value = parsed.note || spoken;
        } else {
          inputEl.value = spoken;
        }
      } else {
        inputEl.value = spoken;
        updateSmartLivePreview(spoken);
      }
    };
    rec.onend = () => {
      if (btnEl) btnEl.classList.remove("is-listening");
      if (opts.mode === "smart" && finalTranscript.trim()) {
        updateSmartLivePreview(finalTranscript.trim());
      }
    };
    rec.onerror = () => {
      if (btnEl) btnEl.classList.remove("is-listening");
      showToast("Không nhận được giọng nói, hãy thử lại!", true);
    };
    rec.start();
  } catch (err) {
    if (btnEl) btnEl.classList.remove("is-listening");
    showToast("Không thể bật Micro!", true);
  }
}
window.startVoiceInputForTarget = startVoiceInputForTarget;

function renderOverviewUpcomingBills() {
  const strip = document.getElementById("overviewUpcomingStrip");
  if (!strip) return;
  const actives = (State.recurring || []).filter((r) => r.active !== false);
  if (actives.length === 0) {
    strip.style.display = "none";
    return;
  }
  const today = new Date();
  const upcoming = actives
    .map((r) => {
      let nextDate = r.nextDueDate ? new Date(r.nextDueDate) : null;
      if (!nextDate || Number.isNaN(nextDate.getTime())) {
        const d = Number(r.dayOfMonth) || 1;
        nextDate = new Date(today.getFullYear(), today.getMonth(), d);
        if (nextDate < today) nextDate.setMonth(nextDate.getMonth() + 1);
      }
      const diffDays = Math.ceil((nextDate - today) / 86400000);
      return { item: r, diffDays };
    })
    .filter((x) => x.diffDays >= -2 && x.diffDays <= 14)
    .sort((a, b) => a.diffDays - b.diffDays)
    .slice(0, 4);

  if (upcoming.length === 0) {
    strip.style.display = "none";
    return;
  }

  strip.style.display = "flex";
  strip.innerHTML = upcoming
    .map(({ item, diffDays }) => {
      const dueTxt = diffDays <= 0 ? "Hôm nay · Ghi ngay" : `Còn ${diffDays}ng`;
      const isInc = item.type === "income";
      const clickHandler = diffDays <= 0
        ? `applyRecurringNow('${item.id}')`
        : `switchActiveScreen('recurring')`;
      return `
        <button type="button" class="upcoming-bill-chip ${diffDays <= 0 ? "is-due-today" : ""}" onclick="${clickHandler}">
          <i data-lucide="repeat" style="width:12px;height:12px;color:${isInc ? "var(--income)" : "var(--accent)"}"></i>
          <span>${item.note || item.title || "Định kỳ"}</span>
          <span style="color:${isInc ? "var(--income)" : "var(--expense)"}" class="privacy-sensitive">${isInc ? "+" : "-"}${typeof formatShortVND === "function" ? formatShortVND(item.amount) : formatVND(item.amount)}</span>
          <span style="font-size:0.58rem;color:${diffDays <= 0 ? "var(--primary)" : "var(--text-muted)"};font-weight:${diffDays <= 0 ? "800" : "600"}">· ${dueTxt}</span>
        </button>
      `;
    })
    .join("");
  if (typeof refreshIcons === "function") refreshIcons(strip);
}
window.updateSmartLivePreview = updateSmartLivePreview;
window.renderOverviewUpcomingBills = renderOverviewUpcomingBills;

/* ==========================================================================
   SMART CATEGORY PROMPT MODAL CONTROLLER
   ========================================================================== */
function openSmartCategoryPromptModal(parsed) {
  const modal = document.getElementById("smartCategoryPromptModal");
  if (!modal || !parsed) return;

  const noteEl = document.getElementById("smartCatTxNote");
  const amtEl = document.getElementById("smartCatTxAmount");
  const badgesEl = document.getElementById("smartCatTxBadges");
  const autoNameEl = document.getElementById("smartCatAutoNameBadge");
  const autoIconEl = document.getElementById("smartCatAutoIcon");
  const autoIconBox = document.getElementById("smartCatAutoIconBox");

  const sign = parsed.type === "income" ? "+" : "-";
  if (noteEl) noteEl.textContent = parsed.note;
  if (amtEl) {
    amtEl.textContent = `${sign}${formatVND(parsed.amount)}`;
    amtEl.style.color = parsed.type === "income" ? "var(--income)" : "var(--expense)";
  }

  if (badgesEl) {
    const wObj = State.wallets.find(w => w.id === parsed.walletId) || { name: "Tiền mặt" };
    badgesEl.innerHTML = `
      <span class="tx-wallet-tag">${wObj.name}</span>
      ${parsed.isWork ? '<span class="tx-badge work"><i data-lucide="briefcase" style="width: 8px; height: 8px"></i> Đi làm</span>' : ''}
    `;
  }

  if (autoNameEl) {
    autoNameEl.textContent = `"${parsed.candidateCategoryName}"`;
  }

  const catNameEl = document.getElementById("smartCatTxCategoryName");
  if (catNameEl) {
    catNameEl.textContent = parsed.candidateCategoryName;
  }

  const guessed = parsed.guessedAttributes || { icon: "tag", color: "#10B981" };
  if (autoIconEl) {
    autoIconEl.setAttribute("data-lucide", guessed.icon || "tag");
  }
  if (autoIconBox) {
    autoIconBox.style.backgroundColor = `${guessed.color}25`;
    autoIconBox.style.color = guessed.color;
  }

  // Suggested existing category
  const suggestWrap = document.getElementById("smartCatSuggestWrap");
  if (suggestWrap) {
    if (parsed.suggestedCategory) {
      suggestWrap.style.display = "block";
      const sName = document.getElementById("smartCatSuggestName");
      const sIcon = document.getElementById("smartCatSuggestIcon");
      const sBox = document.getElementById("smartCatSuggestIconBox");
      if (sName) sName.textContent = parsed.suggestedCategory.name;
      if (sIcon) sIcon.setAttribute("data-lucide", parsed.suggestedCategory.icon || "tag");
      if (sBox) {
        sBox.style.backgroundColor = `${parsed.suggestedCategory.color}25`;
        sBox.style.color = parsed.suggestedCategory.color;
      }
    } else {
      suggestWrap.style.display = "none";
    }
  }

  // Custom Form fields
  const customNameInput = document.getElementById("smartCatCustomNameInput");
  const customTypeSelect = document.getElementById("smartCatCustomTypeSelect");
  if (customNameInput) customNameInput.value = parsed.candidateCategoryName;
  if (customTypeSelect) customTypeSelect.value = parsed.type;

  currentSmartCatSelectedIcon = guessed.icon || "tag";
  currentSmartCatSelectedColor = guessed.color || "#10B981";

  renderSmartCatIconPicker(currentSmartCatSelectedIcon);
  renderSmartCatColorPicker(currentSmartCatSelectedColor);
  renderSmartCatExistingChips();

  modal.classList.add("active");
  lucide.createIcons();
}

function closeSmartCategoryPromptModal() {
  const modal = document.getElementById("smartCategoryPromptModal");
  if (modal) modal.classList.remove("active");
  window._pendingSmartTx = null;
}

function renderSmartCatIconPicker(activeIcon) {
  const container = document.getElementById("smartCatIconRow");
  if (!container) return;
  const icons = [
    "fuel", "car", "coffee", "utensils", "scissors", "wrench", "dumbbell", 
    "paw-print", "book-open", "film", "gamepad-2", "gift", "shopping-bag", 
    "receipt", "plane", "heart-pulse", "briefcase", "banknote", "award", "tag"
  ];
  container.innerHTML = "";
  icons.forEach(ic => {
    const item = document.createElement("div");
    item.className = `smart-cat-icon-item ${ic === activeIcon ? "active" : ""}`;
    item.dataset.icon = ic;
    item.innerHTML = `<i data-lucide="${ic}" style="width: 16px; height: 16px"></i>`;
    item.onclick = () => selectSmartCatIcon(ic);
    container.appendChild(item);
  });
}

function selectSmartCatIcon(icon) {
  currentSmartCatSelectedIcon = icon;
  document.querySelectorAll("#smartCatIconRow .smart-cat-icon-item").forEach(el => {
    el.classList.toggle("active", el.dataset.icon === icon);
  });
}

function renderSmartCatColorPicker(activeColor) {
  const container = document.getElementById("smartCatColorRow");
  if (!container) return;
  const colors = [
    "#F97316", "#3B82F6", "#10B981", "#EC4899", "#8B5CF6", "#F59E0B", "#06B6D4", "#64748B", "#EF4444", "#34D399"
  ];
  container.innerHTML = "";
  colors.forEach(col => {
    const item = document.createElement("div");
    item.className = `smart-cat-color-item ${col === activeColor ? "active" : ""}`;
    item.dataset.color = col;
    item.style.backgroundColor = col;
    item.onclick = () => selectSmartCatColor(col);
    container.appendChild(item);
  });
}

function selectSmartCatColor(color) {
  currentSmartCatSelectedColor = color;
  document.querySelectorAll("#smartCatColorRow .smart-cat-color-item").forEach(el => {
    el.classList.toggle("active", el.dataset.color === color);
  });
}

function renderSmartCatExistingChips() {
  const container = document.getElementById("smartCatExistingChips");
  if (!container) return;
  container.innerHTML = "";
  State.categories.forEach(c => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "smart-cat-chip";
    chip.innerHTML = `
      <span style="width: 8px; height: 8px; border-radius: 50%; background-color: ${c.color || 'var(--primary)'}"></span>
      <span>${c.name}</span>
    `;
    chip.onclick = () => executeAssignExistingCategoryAndSave(c.id);
    container.appendChild(chip);
  });
}

async function executeAutoCreateCategoryAndSave() {
  const p = window._pendingSmartTx;
  if (!p) return;

  const newCat = {
    id: "c_" + Date.now(),
    name: p.candidateCategoryName,
    type: p.type,
    icon: p.guessedAttributes?.icon || "tag",
    color: p.guessedAttributes?.color || "#10B981"
  };

  try {
    await DB.put("categories", newCat);
    State.categories.push(newCat);

    const newTx = {
      id: "tx_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      amount: p.amount,
      type: p.type,
      categoryId: newCat.id,
      walletId: p.walletId,
      note: p.note,
      isWork: !!p.isWork,
      isDebt: !!p.isDebt && p.type === "expense",
      debtorName: p.debtorName || "",
      debtSettled: false,
      date: p.date || getTodayString(),
      location: p.location || null,
      locationName: p.locationName || (p.location ? p.location.address : null),
      createdAt: Date.now()
    };

    await DB.put("transactions", newTx);
    State.transactions.unshift(newTx);

    if (typeof SoundEngine !== "undefined" && SoundEngine.play) {
      SoundEngine.play("success");
    }
    if (typeof launchConfetti === "function") {
      launchConfetti();
    }

    const sign = p.type === "income" ? "+" : "-";
    const workTag = p.isWork ? " · 💼 Đi làm" : "";
    showToast(`✓ Đã tạo danh mục "${newCat.name}" & ghi nhận ${sign}${formatVND(p.amount)}${workTag}!`);

    const input = document.getElementById("smartQuickAddInput");
    if (input) input.value = "";

    closeSmartCategoryPromptModal();
    renderAllScreens();
  } catch (err) {
    console.error("Lỗi khi tự động tạo danh mục và lưu giao dịch:", err);
    showToast("Không thể tạo danh mục. Vui lòng thử lại!", true);
  }
}

async function executeAssignExistingCategoryAndSave(specificCatId) {
  const p = window._pendingSmartTx;
  if (!p) return;

  const catId = specificCatId || p.suggestedCategory?.id;
  if (!catId) {
    showToast("Vui lòng chọn danh mục!", true);
    return;
  }

  const catObj = State.categories.find(c => c.id === catId);

  const newTx = {
    id: "tx_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    amount: p.amount,
    type: p.type,
    categoryId: catId,
    walletId: p.walletId,
    note: p.note,
    isWork: !!p.isWork,
    isDebt: !!p.isDebt && p.type === "expense",
    debtorName: p.debtorName || "",
    debtSettled: false,
    date: p.date || getTodayString(),
      location: p.location || null,
      locationName: p.locationName || (p.location ? p.location.address : null),
      createdAt: Date.now()
  };

  try {
    await DB.put("transactions", newTx);
    State.transactions.unshift(newTx);

    if (typeof SoundEngine !== "undefined" && SoundEngine.play) {
      SoundEngine.play("success");
    }
    if (typeof launchConfetti === "function") {
      launchConfetti();
    }

    const sign = p.type === "income" ? "+" : "-";
    const workTag = p.isWork ? " · 💼 Đi làm" : "";
    const catName = catObj?.name ? ` [${catObj.name}]` : "";
    showToast(`✓ Đã ghi: ${p.note}${catName} (${sign}${formatVND(p.amount)}${workTag})`);

    const input = document.getElementById("smartQuickAddInput");
    if (input) input.value = "";

    closeSmartCategoryPromptModal();
    renderAllScreens();
  } catch (err) {
    console.error("Lỗi khi gán danh mục có sẵn:", err);
    showToast("Không thể lưu giao dịch. Vui lòng thử lại!", true);
  }
}

async function executeCustomCreateCategoryAndSave() {
  const p = window._pendingSmartTx;
  if (!p) return;

  const nameInput = document.getElementById("smartCatCustomNameInput");
  const typeSelect = document.getElementById("smartCatCustomTypeSelect");
  const catName = nameInput ? nameInput.value.trim() : "";
  const catType = typeSelect ? typeSelect.value : (p.type || "expense");

  if (!catName) {
    showToast("Vui lòng nhập tên danh mục!", true);
    if (nameInput) nameInput.focus();
    return;
  }

  const newCat = {
    id: "c_" + Date.now(),
    name: catName,
    type: catType,
    icon: currentSmartCatSelectedIcon || "tag",
    color: currentSmartCatSelectedColor || "#10B981"
  };

  try {
    await DB.put("categories", newCat);
    State.categories.push(newCat);

    const newTx = {
      id: "tx_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      amount: p.amount,
      type: catType,
      categoryId: newCat.id,
      walletId: p.walletId,
      note: p.note,
      isWork: !!p.isWork,
      isDebt: !!p.isDebt && catType === "expense",
      debtorName: p.debtorName || "",
      debtSettled: false,
      date: p.date || getTodayString(),
      location: p.location || null,
      locationName: p.locationName || (p.location ? p.location.address : null),
      createdAt: Date.now()
    };

    await DB.put("transactions", newTx);
    State.transactions.unshift(newTx);

    if (typeof SoundEngine !== "undefined" && SoundEngine.play) {
      SoundEngine.play("success");
    }
    if (typeof launchConfetti === "function") {
      launchConfetti();
    }

    const sign = catType === "income" ? "+" : "-";
    const workTag = p.isWork ? " · 💼 Đi làm" : "";
    showToast(`✓ Đã tạo danh mục "${newCat.name}" & ghi nhận ${sign}${formatVND(p.amount)}${workTag}!`);

    const input = document.getElementById("smartQuickAddInput");
    if (input) input.value = "";

    closeSmartCategoryPromptModal();
    renderAllScreens();
  } catch (err) {
    console.error("Lỗi khi tạo danh mục tùy chỉnh:", err);
    showToast("Không thể tạo danh mục. Vui lòng thử lại!", true);
  }
}

/* ==========================================================================
   FINANCIAL HEALTH CARD CONTROLLER
   ========================================================================== */
function renderFinancialHealthCard() {
  const card = document.getElementById("financialHealthCard");
  if (!card || typeof calculateFinancialHealth !== "function") return;

  const health = calculateFinancialHealth();

  const scoreEl = document.getElementById("healthScoreValue");
  if (scoreEl) {
    animateCountUp(scoreEl, health.score, "", "");
  }

  const badgeEl = document.getElementById("healthStatusBadge");
  if (badgeEl) {
    badgeEl.textContent = health.status;
    badgeEl.style.color = health.badgeColor;
    badgeEl.style.backgroundColor = health.badgeBg;
  }

  const gaugeBar = document.getElementById("healthGaugeProgress");
  if (gaugeBar) {
    gaugeBar.setAttribute("stroke-dasharray", `${health.score}, 100`);
    gaugeBar.style.stroke = health.badgeColor;
    const gaugeBox = gaugeBar.closest(".health-gauge-box") || document.querySelector("#financialHealthCard .health-gauge-box");
    if (gaugeBox) {
      gaugeBox.classList.remove("halo-good", "halo-warn", "halo-danger");
      gaugeBox.classList.add("is-breathing", health.score >= 70 ? "halo-good" : health.score >= 50 ? "halo-warn" : "halo-danger");
    }
  }

  const savingsRateEl = document.getElementById("healthSavingsRate");
  const savingsBarEl = document.getElementById("healthSavingsBar");
  if (savingsRateEl) {
    savingsRateEl.textContent = health.income > 0 ? `${health.savingsRate}%` : "Chưa có thu";
  }
  if (savingsBarEl) {
    savingsBarEl.style.width = `${Math.min(100, Math.max(0, health.savingsRate))}%`;
  }

  const budgetRateEl = document.getElementById("healthBudgetRate");
  const budgetBarEl = document.getElementById("healthBudgetBar");
  if (budgetRateEl) {
    if (health.budgetPercent >= 100) {
      budgetRateEl.textContent = `Bội chi (${health.budgetPercent}%)`;
      budgetRateEl.style.color = "var(--expense)";
    } else if (health.budgetPercent >= 80) {
      budgetRateEl.textContent = `Cảnh báo (${health.budgetPercent}%)`;
      budgetRateEl.style.color = "var(--warning)";
    } else {
      budgetRateEl.textContent = `${health.budgetPercent}% (An toàn)`;
      budgetRateEl.style.color = "var(--text-primary)";
    }
  }
  if (budgetBarEl) {
    budgetBarEl.style.width = `${Math.min(100, health.budgetPercent)}%`;
    budgetBarEl.style.background = health.budgetPercent >= 100 ? "var(--expense)" : health.budgetPercent >= 80 ? "var(--warning)" : "var(--mint)";
  }

  const adviceEl = document.getElementById("healthAdviceText");
  if (adviceEl) {
    adviceEl.textContent = health.advice;
  }
}

/* ==========================================================================
   SMART BUDGET OVERSPENDING ALERT BANNER CONTROLLER
   ========================================================================== */
function renderBudgetAlertBanner() {
  const banner = document.getElementById("overviewBudgetAlertBanner");
  if (!banner) return;

  const now = new Date();
  const curMonthPrefix = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
  const monthExpense = State.transactions
    .filter(t => t.type === "expense" && t.date && t.date.startsWith(curMonthPrefix))
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const monthlyLimit = Number(State.settings && State.settings.monthly_budget) || State.monthlyBudgetLimit || 15000000;
  const pct = monthlyLimit > 0 ? (monthExpense / monthlyLimit) * 100 : 0;

  if (pct >= 80) {
    banner.style.display = "flex";
    const titleEl = document.getElementById("budgetAlertTitle");
    const descEl = document.getElementById("budgetAlertDesc");
    if (pct >= 100) {
      banner.className = "budget-alert-banner danger";
      if (titleEl) titleEl.textContent = "Vượt hạn mức ngân sách!";
      if (descEl) descEl.textContent = `Chi tiêu tháng (${formatVND(monthExpense)}) đã vượt hạn mức (${formatVND(monthlyLimit)})`;
    } else {
      banner.className = "budget-alert-banner";
      if (titleEl) titleEl.textContent = "Cảnh báo hạn mức tháng";
      if (descEl) descEl.textContent = `Bạn đã sử dụng ${pct.toFixed(0)}% hạn mức ngân sách (${formatVND(monthExpense)} / ${formatVND(monthlyLimit)})`;
    }
  } else {
    banner.style.display = "none";
  }
}

