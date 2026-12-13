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

window.toggleSmartBatchMode = () => {
  State._smartBatchMode = !State._smartBatchMode;
  const inp = document.getElementById("smartQuickAddInput");
  const area = document.getElementById("smartBatchTextarea");
  const btn = document.getElementById("smartBatchModeBtn");
  if (inp) inp.style.display = State._smartBatchMode ? "none" : "block";
  if (area) {
    area.style.display = State._smartBatchMode ? "block" : "none";
    if (State._smartBatchMode) area.focus();
  }
  if (btn) {
    btn.classList.toggle("active", Boolean(State._smartBatchMode));
    btn.textContent = State._smartBatchMode ? "1 dòng" : "Nhiều dòng";
  }
};

async function handleSmartQuickAddSubmit(e) {
  if (e && e.preventDefault) e.preventDefault();
  const input = document.getElementById("smartQuickAddInput");
  const area = document.getElementById("smartBatchTextarea");

  if (State._smartBatchMode && area && area.value.trim()) {
    const batch = typeof parseBatchSmartExpenses === "function"
      ? parseBatchSmartExpenses(area.value, State.categories, State.wallets)
      : [];
    if (!batch.length) {
      showToast("Không nhận diện được dòng hợp lệ nào (vd: Cafe 35k)!", true);
      return;
    }
    const createdIds = [];
    const baseTs = Date.now();
    for (let i = 0; i < batch.length; i++) {
      const p = batch[i];
      const cat = p.matchedCategory || State.categories?.find((c) => c.type === p.type) || { id: "c_other_exp" };
      const txObj = {
        id: `tx_batch_${baseTs}_${i}`,
        amount: p.amount,
        type: p.type,
        categoryId: cat.id,
        walletId: p.walletId || "w_cash",
        note: p.note,
        isWork: Boolean(p.isWork),
        isDebt: Boolean(p.isDebt && p.type === "expense"),
        debtorName: p.debtorName || "",
        debtSettled: false,
        date: p.date || getTodayString(),
        createdAt: baseTs + i,
      };
      if (typeof DB !== "undefined" && DB.put) await DB.put("transactions", txObj);
      State.transactions.unshift(txObj);
      createdIds.push(txObj.id);
    }
    area.value = "";
    toggleSmartBatchMode();
    if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
    if (typeof launchConfetti === "function") launchConfetti();
    if (typeof window.notifyPresetRecordedInChat === "function") {
      window.notifyPresetRecordedInChat(`Đã ghi hàng loạt **${createdIds.length} giao dịch** từ chế độ Nhiều dòng.`);
    }
    renderAllScreens();
    showToast(`✓ Đã ghi nhanh hàng loạt ${createdIds.length} giao dịch!`, false, async () => {
      for (const cid of createdIds) {
        if (typeof DB !== "undefined" && DB.delete) await DB.delete("transactions", cid);
      }
      State.transactions = State.transactions.filter((t) => !createdIds.includes(t.id));
      renderAllScreens();
      showToast("Đã hoàn tác lô giao dịch!");
    });
    return;
  }

  if (!input) return;

  const val = input.value.trim();
  if (!val) {
    showToast("Nhắn ghi nhanh hoặc hỏi số dư (vd: Cafe 35k, Hôm nay tiêu mấy?)", true);
    input.focus();
    return;
  }

  if (typeof window.submitSmartChatWithAutoReveal === "function" || typeof window.handleSmartChatbotSubmit === "function") {
    input.value = "";
    input.blur();
    if (typeof updateSmartLivePreview === "function") updateSmartLivePreview("");
    if (typeof triggerHaptic === "function") triggerHaptic("light");
    const submitFn = window.submitSmartChatWithAutoReveal || window.handleSmartChatbotSubmit;
    await submitFn(val, "home");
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

function _formatCompactPresetAmt(v) {
  const n = Number(v) || 0;
  if (n >= 1000000) {
    return n % 1000000 === 0 ? `${n / 1000000}Tr` : `${(n / 1000000).toFixed(1)}Tr`;
  }
  return `${Math.round(n / 1000)}k`;
}

function buildQuickPresetLabel(info = {}) {
  const cat = (State.categories || []).find((c) => c.id === info.categoryId);
  const baseTitle = String(info.note || "").trim() || (cat ? cat.name : (info.type === "income" ? "Thu nhập" : "Chi tiêu"));
  const shortTitle = baseTitle.split(/[,.;-]/)[0].trim().slice(0, 14) || "Ghi nhanh";
  const amtTxt = _formatCompactPresetAmt(info.amount || 0);
  const prefix = info.type === "income" ? "💚 +" : "★ ";
  return `${prefix}${shortTitle} ${amtTxt}`;
}
window.buildQuickPresetLabel = buildQuickPresetLabel;

function getCustomQuickPresets() {
  if (Array.isArray(State.settings?.custom_quick_presets)) {
    return State.settings.custom_quick_presets;
  }
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem("finmaster_custom_quick_presets") : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        if (!State.settings) State.settings = {};
        State.settings.custom_quick_presets = parsed;
        return parsed;
      }
    }
  } catch {}
  return [];
}
window.getCustomQuickPresets = getCustomQuickPresets;

async function persistCustomQuickPresets(list) {
  const safeList = Array.isArray(list) ? list.slice(0, 16) : [];
  if (!State.settings) State.settings = {};
  State.settings.custom_quick_presets = safeList;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("finmaster_custom_quick_presets", JSON.stringify(safeList));
    }
  } catch {}
  if (typeof DB !== "undefined" && DB.put) {
    try {
      await DB.put("settings", { key: "custom_quick_presets", value: safeList });
    } catch {}
  }
  return safeList;
}

async function saveCustomQuickPresetFromTx(tx) {
  if (!tx || !(Number(tx.amount) > 0)) return null;
  const cat = (State.categories || []).find((c) => c.id === tx.categoryId);
  const title = String(tx.note || "").trim() || (cat ? cat.name : "Giao dịch");
  const item = {
    id: `qp_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    type: tx.type || "expense",
    amount: Math.round(Number(tx.amount) || 0),
    categoryId: tx.categoryId || null,
    walletId: tx.walletId || "w_cash",
    isWork: Boolean(tx.isWork),
    note: title,
    label: buildQuickPresetLabel({
      type: tx.type,
      amount: tx.amount,
      categoryId: tx.categoryId,
      note: title,
    }),
    createdAt: Date.now(),
  };
  const current = getCustomQuickPresets().filter(
    (p) =>
      !(
        p &&
        p.type === item.type &&
        Number(p.amount) === item.amount &&
        p.categoryId === item.categoryId &&
        String(p.note || "").toLowerCase() === item.note.toLowerCase()
      ),
  );
  await persistCustomQuickPresets([item, ...current]);
  renderSmartQuickChips();
  return item;
}
window.saveCustomQuickPresetFromTx = saveCustomQuickPresetFromTx;

async function removeCustomQuickPreset(presetId, ev) {
  if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
  const next = getCustomQuickPresets().filter((p) => p && p.id !== presetId);
  await persistCustomQuickPresets(next);
  renderSmartQuickChips();
  if (typeof triggerHaptic === "function") triggerHaptic("light");
  showToast("Đã xóa mẫu Ghi nhanh!");
}
window.removeCustomQuickPreset = removeCustomQuickPreset;

async function applyCustomQuickPreset(presetId) {
  const preset = getCustomQuickPresets().find((p) => p && p.id === presetId);
  if (!preset) return;
  if (typeof triggerHaptic === "function") triggerHaptic("medium");
  const todayStr = typeof getTodayString === "function" ? getTodayString() : new Date().toISOString().slice(0, 10);
  const validCat = (State.categories || []).find((c) => c.id === preset.categoryId && c.type === preset.type)
    || (State.categories || []).find((c) => c.type === preset.type);
  const validWallet = (State.wallets || []).find((w) => w.id === preset.walletId) || State.wallets?.[0];

  const tx = {
    id: `tx_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    amount: Math.round(Number(preset.amount) || 0),
    type: preset.type === "income" ? "income" : "expense",
    categoryId: validCat ? validCat.id : preset.categoryId,
    walletId: validWallet ? validWallet.id : "w_cash",
    date: todayStr,
    note: preset.note || validCat?.name || "Ghi nhanh",
    isWork: Boolean(preset.isWork),
    isDebt: false,
    debtorName: "",
    debtSettled: false,
    location: cachedCurrentLocation && Date.now() - cachedCurrentLocation.timestamp < 300000 ? cachedCurrentLocation : null,
    receipt: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  try {
    await DB.put("transactions", tx);
    State.transactions.unshift(tx);
    if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
    if (typeof triggerMoneyFlyAnimation === "function") triggerMoneyFlyAnimation(tx.type, validCat);
    showToast(
      `⚡ Đã ghi ${tx.type === "income" ? "+" : "-"}${formatVND(tx.amount)} (${tx.note})`,
      false,
      async () => {
        await DB.delete("transactions", tx.id);
        State.transactions = State.transactions.filter((t) => t.id !== tx.id);
        renderAllScreens();
        showToast("Đã hoàn tác giao dịch vừa ghi!");
      },
    );
    if (typeof window.notifyPresetRecordedInChat === "function") {
      window.notifyPresetRecordedInChat(
        `**${tx.note}** (${tx.type === "income" ? "+" : "-"}${formatVND(tx.amount)})`,
        tx.id,
      );
    }
    renderAllScreens();
  } catch (err) {
    console.error("Quick preset save failed:", err);
    showToast("Không thể ghi giao dịch mẫu này!", true);
  }
}
window.applyCustomQuickPreset = applyCustomQuickPreset;

function renderSmartQuickChips() {
  const container = document.getElementById("overviewSmartQuickChips");
  if (!container) return;

  const esc = (s) =>
    String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const customs = getCustomQuickPresets();
  const customHtml = customs
    .map((p) => {
      const safeId = esc(p.id);
      const cat = (State.categories || []).find((c) => c.id === p.categoryId);
      const w = (State.wallets || []).find((x) => x.id === p.walletId);
      const tip = `${p.note || cat?.name || ""} · ${formatVND(p.amount)}${w ? " · " + w.name : ""}`;
      return `<div class="quick-preset-chip is-custom" role="button" tabindex="0" onclick="applyCustomQuickPreset('${safeId}')" title="${esc(tip)}"><span>${esc(p.label)}</span><button type="button" class="quick-preset-del-btn" onclick="removeCustomQuickPreset('${safeId}', event)" title="Xóa mẫu" aria-label="Xóa mẫu">×</button></div>`;
    })
    .join("");

  const { presets } = typeof getSmartHabitPresets === "function" ? getSmartHabitPresets() : { presets: [] };
  const autoHtml = (presets || [])
    .filter((p) => !customs.some((c) => Number(c.amount) === Number(p.amount) && String(c.note || "").toLowerCase() === String(p.cmd || "").split(" ")[0].toLowerCase()))
    .map((p) => {
      const safeCmd = String(p.cmd || "").replace(/'/g, "\\'");
      return `<button type="button" class="quick-preset-chip ${p.isHabit ? "is-habit" : ""}" onclick="applyQuickPreset('${safeCmd}')">${esc(p.label)}</button>`;
    })
    .join("");

  container.innerHTML = `${customHtml}${autoHtml}`;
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

let _activeVoiceSession = null;

function isAppleSafariBrowser() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isIOS = /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/i.test(ua) && !/Chrome|CriOS|FxiOS|Edg|EdgiOS|OPR|Android/i.test(ua);
  return isIOS || isSafari;
}

function dismissVoiceHelperBanner() {
  const b = document.getElementById("fmVoiceHelperBanner");
  if (b) {
    if (typeof b.remove === "function") b.remove();
    else if (b.parentElement?.removeChild) b.parentElement.removeChild(b);
  }
}
window.dismissVoiceHelperBanner = dismissVoiceHelperBanner;

function showVoiceHelperBanner(inputEl, message, retryFn) {
  if (typeof document === "undefined" || !inputEl) return;
  dismissVoiceHelperBanner();
  const host =
    inputEl.closest?.(".form-group, .smart-quick-add-card, .wizard-form-card, .sheet-body") ||
    inputEl.parentElement;
  if (!host) return;

  const banner = document.createElement("div");
  banner.id = "fmVoiceHelperBanner";
  banner.className = "fm-voice-hint-banner";
  banner.innerHTML = `
    <div class="fvh-text">${message}</div>
    <div class="fvh-actions">
      ${typeof retryFn === "function" ? '<button type="button" class="fvh-btn-retry">Thử lại</button>' : ""}
      <button type="button" class="fvh-btn-close" aria-label="Đóng" onclick="dismissVoiceHelperBanner()">✕</button>
    </div>
  `;
  if (typeof retryFn === "function") {
    const rBtn = banner.querySelector(".fvh-btn-retry");
    if (rBtn) {
      rBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        dismissVoiceHelperBanner();
        retryFn();
      });
    }
  }
  host.appendChild(banner);
}

function stopActiveVoiceInput() {
  if (!_activeVoiceSession) return;
  const sess = _activeVoiceSession;
  _activeVoiceSession = null;
  if (sess.startWatchdog) clearTimeout(sess.startWatchdog);
  if (sess.btnEl) sess.btnEl.classList.remove("is-listening");
  try {
    sess.rec.onresult = null;
    sess.rec.onerror = null;
    sess.rec.onend = null;
    sess.rec.onstart = null;
    sess.rec.onaudiostart = null;
    sess.rec.stop();
  } catch {}
}
window.stopActiveVoiceInput = stopActiveVoiceInput;

function applyVoiceTranscriptToTarget(inputEl, spoken, basePrefix, opts = {}) {
  if (!inputEl || !spoken) return;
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
    if (typeof window.syncWizardQuickPresetPreview === "function") {
      window.syncWizardQuickPresetPreview();
    }
    return;
  }

  if (opts.append && basePrefix) {
    const sep = /[.!?…\n]$/.test(basePrefix) ? " " : " · ";
    inputEl.value = `${basePrefix}${sep}${spoken}`;
  } else {
    inputEl.value = spoken;
  }
  try {
    inputEl.dispatchEvent(new Event("input", { bubbles: true }));
  } catch {}
  if (opts.mode === "smart") updateSmartLivePreview(inputEl.value);
  if (typeof opts.onTranscript === "function") opts.onTranscript(inputEl.value, spoken);
}

function getAppleVoiceGuideMessage(errCode) {
  const isStandalone = Boolean(window.navigator?.standalone === true);
  if (isStandalone) {
    return "Chế độ Màn hình chính iOS thường hạn chế Web Mic: hãy chạm ô nhập rồi bấm phím <b>🎙️ Micro góc dưới bàn phím iPhone</b> để đọc tiếng Việt trực tiếp!";
  }
  if (errCode === "service-not-allowed" || errCode === "not-allowed") {
    return "Safari đang chặn Mic/Đọc chính tả: bấm <b>aA / 🔒</b> ở thanh địa chỉ → Cho phép <b>Micro</b>, hoặc bật <b>Cài đặt iPhone → Cài đặt chung → Bàn phím → Đọc chính tả</b> (hay dùng phím 🎙️ trên bàn phím).";
  }
  return "Safari chưa mở được nhận diện giọng nói — hãy chạm phím <b>🎙️ Micro ngay trên bàn phím</b> iPhone/iPad để nói tiếng Việt cực nhạy!";
}

function startVoiceInputForTarget(inputId, opts = {}) {
  const inputEl = document.getElementById(inputId);
  const defaultBtnId =
    opts.buttonId ||
    (opts.mode === "wizard"
      ? "wizardVoiceNoteBtn"
      : opts.mode === "journal"
        ? "journalVoiceInputBtn"
        : "smartVoiceInputBtn");
  const btnEl = document.getElementById(defaultBtnId);
  if (!inputEl) return;

  // Release active live camera before starting voice so iOS AVAudioSession won't collide
  if (typeof window.stopLiveCamera === "function") {
    try { window.stopLiveCamera(); } catch {}
  }

  // Second tap stops active mic cleanly
  if (_activeVoiceSession) {
    const sameBtn = _activeVoiceSession.inputId === inputId;
    stopActiveVoiceInput();
    if (sameBtn) {
      showToast("Đã tắt Micro");
      return;
    }
  }

  dismissVoiceHelperBanner();
  const isApple = isAppleSafariBrowser();

  if (typeof window !== "undefined" && window.isSecureContext === false) {
    inputEl.focus?.();
    const secMsg = isApple
      ? getAppleVoiceGuideMessage("not-allowed")
      : "Micro web cần mở qua localhost hoặc HTTPS (bạn có thể nhấn phím Micro trên bàn phím điện thoại).";
    showVoiceHelperBanner(inputEl, secMsg);
    showToast("Cần HTTPS/localhost cho Web Mic — dùng 🎙️ trên bàn phím!", true);
    return;
  }

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    inputEl.focus?.();
    const noApiMsg = isApple
      ? getAppleVoiceGuideMessage("unsupported")
      : "Trình duyệt chưa hỗ trợ Speech API — hãy nhấn phím Micro 🎙️ ngay trên bàn phím để nói!";
    showVoiceHelperBanner(inputEl, noApiMsg);
    showToast("Hãy nhấn phím Micro 🎙️ ngay trên bàn phím để nói!", true);
    return;
  }

  // IMPORTANT FOR SAFARI/iOS: Always invoke rec.start() synchronously inside user tap!
  // Never await getUserMedia() before rec.start(), or Safari loses user-gesture activation.
  try {
    const rec = new SpeechRec();
    rec.lang = "vi-VN";
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    const basePrefix = opts.append ? (inputEl.value || "").trim() : "";
    let committedFinal = "";
    let lastInterim = "";
    let hasStarted = false;
    const startedAt = Date.now();
    const sess = { rec, btnEl, inputId, startWatchdog: null };
    _activeVoiceSession = sess;

    if (btnEl) btnEl.classList.add("is-listening");
    if (typeof triggerHaptic === "function") triggerHaptic("medium");

    const markHearing = () => {
      if (hasStarted) return;
      hasStarted = true;
      if (sess.startWatchdog) {
        clearTimeout(sess.startWatchdog);
        sess.startWatchdog = null;
      }
      showToast(
        opts.mode === "journal"
          ? "🎙️ Đang nghe... hãy nói cảm xúc chi tiêu hôm nay"
          : "🎙️ Đang nghe... (nói ví dụ: 'Cà phê 35k')",
      );
    };

    // Give Safari permission sheet enough time (9.5s) before timing out
    sess.startWatchdog = setTimeout(() => {
      if (!hasStarted && _activeVoiceSession === sess) {
        stopActiveVoiceInput();
        inputEl.focus?.();
        if (isApple) {
          showVoiceHelperBanner(inputEl, getAppleVoiceGuideMessage("timeout"), () =>
            startVoiceInputForTarget(inputId, opts),
          );
        }
        showToast("Micro không phản hồi — hãy dùng phím Micro 🎙️ trên bàn phím!", true);
      }
    }, 9500);

    rec.onstart = markHearing;
    rec.onaudiostart = markHearing;
    rec.onsoundstart = markHearing;

    rec.onresult = (ev) => {
      markHearing();
      // Read ALL results (0..length-1) so Safari iOS never drops earlier clauses when resultIndex advances
      let allFinal = "";
      let allInterim = "";
      const resList = ev?.results || [];
      for (let i = 0; i < resList.length; i++) {
        const piece = resList[i]?.[0]?.transcript || "";
        if (!piece) continue;
        if (resList[i].isFinal) {
          allFinal += (allFinal ? " " : "") + piece.trim();
        } else {
          allInterim += (allInterim ? " " : "") + piece.trim();
        }
      }
      if (allFinal) committedFinal = allFinal;
      lastInterim = allInterim;
      const spoken = [committedFinal, lastInterim].filter(Boolean).join(" ").trim();
      if (!spoken) return;
      applyVoiceTranscriptToTarget(inputEl, spoken, basePrefix, opts);
    };

    rec.onend = () => {
      if (_activeVoiceSession === sess) _activeVoiceSession = null;
      if (sess.startWatchdog) clearTimeout(sess.startWatchdog);
      if (btnEl) btnEl.classList.remove("is-listening");
      const elapsed = Date.now() - startedAt;
      const finalSpoken = [committedFinal, lastInterim].filter(Boolean).join(" ").trim();
      if (finalSpoken) {
        applyVoiceTranscriptToTarget(inputEl, finalSpoken, basePrefix, opts);
      } else if (isApple && elapsed < 500 && !hasStarted) {
        // Silent instant abort on iOS standalone PWA / Dictation disabled
        inputEl.focus?.();
        showVoiceHelperBanner(inputEl, getAppleVoiceGuideMessage("service-not-allowed"), () =>
          startVoiceInputForTarget(inputId, opts),
        );
      }
    };

    rec.onerror = (ev) => {
      const errCode = ev?.error || "";
      if (_activeVoiceSession === sess) _activeVoiceSession = null;
      if (sess.startWatchdog) clearTimeout(sess.startWatchdog);
      if (btnEl) btnEl.classList.remove("is-listening");

      if (errCode === "aborted") return;

      if (errCode === "not-allowed" || errCode === "service-not-allowed") {
        inputEl.focus?.();
        const msg = isApple
          ? getAppleVoiceGuideMessage(errCode)
          : "Micro đang bị trình duyệt chặn! Hãy mở Cài đặt trang web (biểu tượng 🔒) → Cho phép Micro.";
        showVoiceHelperBanner(inputEl, msg, () => startVoiceInputForTarget(inputId, opts));
        showToast(isApple ? "Hãy dùng 🎙️ trên bàn phím hoặc bật Quyền Micro/Đọc chính tả Safari!" : msg, true);
        return;
      }
      if (errCode === "audio-capture") {
        inputEl.focus?.();
        showVoiceHelperBanner(inputEl, "Không tìm thấy Micro hoặc đang bị app khác chiếm dụng — thử tắt Camera hoặc dùng 🎙️ trên bàn phím.");
        showToast("Không mở được Micro (audio-capture)!", true);
        return;
      }
      if (errCode === "network") {
        inputEl.focus?.();
        showVoiceHelperBanner(inputEl, "Nhận diện giọng nói Web cần mạng — bạn có thể bấm phím 🎙️ trên bàn phím iPhone/Android (chạy offline tốt).");
        showToast("Cần kết nối mạng hoặc dùng phím Micro trên bàn phím.", true);
        return;
      }
      if (errCode === "no-speech") {
        showToast("Chưa nghe rõ giọng nói, hãy bấm lại Micro và nói gần hơn!", true);
        return;
      }
      inputEl.focus?.();
      showVoiceHelperBanner(inputEl, isApple ? getAppleVoiceGuideMessage(errCode) : "Hãy dùng phím Micro 🎙️ trên bàn phím để nhập nhanh!", () =>
        startVoiceInputForTarget(inputId, opts),
      );
      showToast("Không thể bật nhận diện giọng nói, hãy dùng Micro trên bàn phím!", true);
    };

    rec.start();
  } catch (err) {
    stopActiveVoiceInput();
    inputEl.focus?.();
    const errMsg = isApple
      ? getAppleVoiceGuideMessage("service-not-allowed")
      : "Không thể bật Micro — hãy cấp quyền Micro cho trình duyệt hoặc dùng phím 🎙️ bàn phím!";
    showVoiceHelperBanner(inputEl, errMsg, () => startVoiceInputForTarget(inputId, opts));
    showToast("Không thể bật Micro trên thiết bị này!", true);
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

