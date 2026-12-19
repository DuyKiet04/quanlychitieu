/* ==========================================================================
   FINMASTER PRO — 5-TIER GRAPHICS SETTINGS ENGINE (THIẾT LẬP ĐỒ HỌA)
   Sliders: Chất lượng hình ảnh · Chất lượng chi tiết · Độ phân giải HD · Hiệu ứng GPU
   Levels: 1 Mượt · 2 Trung · 3 Cao · 4 Rất cao · 5 Siêu cao
   ========================================================================== */
(function () {
  "use strict";

  const GFX_TIERS = [
    null,
    { id: 1, key: "smooth", label: "Mượt", short: "Mượt" },
    { id: 2, key: "medium", label: "Trung", short: "Trung" },
    { id: 3, key: "high", label: "Cao", short: "Cao" },
    { id: 4, key: "very_high", label: "Rất cao", short: "Rất cao" },
    { id: 5, key: "ultra", label: "Siêu cao", short: "Siêu cao" },
  ];

  const IMAGE_PROFILES = {
    1: { maxDim: 640, quality: 0.52, targetKB: 45, legacyKey: "low", spec: "640px · <45KB" },
    2: { maxDim: 960, quality: 0.66, targetKB: 100, legacyKey: "medium", spec: "960px · <100KB" },
    3: { maxDim: 1280, quality: 0.78, targetKB: 200, legacyKey: "high", spec: "1280px · <200KB" },
    4: { maxDim: 1920, quality: 0.86, targetKB: 450, legacyKey: "very_high", spec: "1920px FHD · <450KB" },
    5: { maxDim: 2560, quality: 0.94, targetKB: 900, legacyKey: "ultra", spec: "2560px 2K · <900KB" },
  };

  const DETAIL_PROFILES = {
    1: { blur: "0px", spec: "Tắt blur · 0 bóng nặng", css: "none" },
    2: { blur: "6px", spec: "Blur 6px · Bóng gọn", css: "blur(6px)" },
    3: { blur: "16px", spec: "Blur 16px · Đủ họa tiết", css: "blur(16px) saturate(140%)" },
    4: { blur: "24px", spec: "Blur 24px · Đổ bóng sâu", css: "blur(24px) saturate(175%)" },
    5: { blur: "32px", spec: "Blur 32px · Cực phẩm", css: "blur(32px) saturate(210%)" },
  };

  const RES_PROFILES = {
    1: { dprCap: 1, minDpr: 1, retina: false, spec: "1.0x SD" },
    2: { dprCap: 1.25, minDpr: 1, retina: false, spec: "1.25x HD-" },
    3: { dprCap: 2, minDpr: 1, retina: true, spec: "2.0x HD" },
    4: { dprCap: 2.5, minDpr: 1.5, retina: true, spec: "2.5x FHD+" },
    5: { dprCap: 3, minDpr: 2, retina: true, spec: "3.0x Ultra HD" },
  };

  const FX_PROFILES = {
    1: { animScale: 0, idleMs: 6000, spec: "Tắt FX · Ngủ 6s" },
    2: { animScale: 0.7, idleMs: 9000, spec: "Nhẹ · Ngủ 9s" },
    3: { animScale: 1, idleMs: 12000, spec: "Chuẩn · Ngủ 12s" },
    4: { animScale: 1.15, idleMs: 20000, spec: "Mượt sâu · Ngủ 20s" },
    5: { animScale: 1.25, idleMs: 30000, spec: "Full FX · Ngủ 30s" },
  };

  const GFX_PRESETS = {
    battery: { image: 1, detail: 1, resolution: 1, effects: 1, label: "Tiết kiệm pin" },
    balanced: { image: 2, detail: 2, resolution: 2, effects: 2, label: "Cân bằng" },
    high: { image: 3, detail: 3, resolution: 3, effects: 3, label: "Mặc định (Cao)" },
    very_high: { image: 4, detail: 4, resolution: 4, effects: 4, label: "Rất cao" },
    ultra: { image: 5, detail: 5, resolution: 5, effects: 5, label: "Siêu cao HD" },
  };

  const DEFAULT_GFX = { image: 3, detail: 3, resolution: 3, effects: 3 };

  function clampLevel(val, fallback = 3) {
    if (typeof val === "string") {
      if (val === "low" || val === "smooth") return 1;
      if (val === "medium") return 2;
      if (val === "high") return 3;
      if (val === "very_high" || val === "very-high") return 4;
      if (val === "ultra") return 5;
    }
    const n = Math.round(Number(val));
    if (!Number.isFinite(n)) return fallback;
    return Math.max(1, Math.min(5, n));
  }

  function normalizeGfx(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    let imgLvl = src.image !== undefined ? clampLevel(src.image, 3) : null;
    if (imgLvl === null) {
      const legacy = (typeof State !== "undefined" && State.settings && State.settings.image_quality)
        || safeGetLS("finmaster_image_quality");
      imgLvl = legacy ? clampLevel(legacy, 3) : 3;
    }
    return {
      image: imgLvl,
      detail: clampLevel(src.detail, 3),
      resolution: clampLevel(src.resolution, 3),
      effects: clampLevel(src.effects, 3),
    };
  }

  function safeGetLS(key) {
    try {
      return typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function safeSetLS(key, val) {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(key, val);
    } catch (_) {}
  }

  function readSavedGfx() {
    if (typeof State !== "undefined" && State.settings && State.settings.gfx && typeof State.settings.gfx === "object") {
      return normalizeGfx(State.settings.gfx);
    }
    const lsRaw = safeGetLS("finmaster_gfx");
    if (lsRaw) {
      try {
        return normalizeGfx(JSON.parse(lsRaw));
      } catch (_) {}
    }
    return normalizeGfx(DEFAULT_GFX);
  }

  function getImageCompressionProfile() {
    const gfx = readSavedGfx();
    return IMAGE_PROFILES[gfx.image] || IMAGE_PROFILES[3];
  }

  function getChartDpr() {
    const gfx = readSavedGfx();
    const prof = RES_PROFILES[gfx.resolution] || RES_PROFILES[3];
    const nativeDpr = (typeof window !== "undefined" && Number(window.devicePixelRatio)) || 1;
    const clamped = Math.max(prof.minDpr, Math.min(nativeDpr, prof.dprCap));
    if (gfx.resolution === 5) return Math.max(2, Math.min(nativeDpr >= 2 ? nativeDpr : 3, 3));
    return Number(clamped.toFixed(2));
  }

  function getMapRetina() {
    const gfx = readSavedGfx();
    return Boolean((RES_PROFILES[gfx.resolution] || RES_PROFILES[3]).retina);
  }

  function getIdleFreezeDelayMs() {
    const gfx = readSavedGfx();
    return (FX_PROFILES[gfx.effects] || FX_PROFILES[3]).idleMs;
  }

  function getThermalSummary(gfx) {
    const avg = (gfx.detail + gfx.resolution + gfx.effects) / 3;
    if (avg <= 1.5) return { text: "Siêu mát · Tối ưu pin", tone: "income" };
    if (avg <= 2.4) return { text: "Mát · Tiết kiệm pin", tone: "income" };
    if (avg <= 3.4) return { text: "Cân bằng · Chuẩn", tone: "primary" };
    if (avg <= 4.3) return { text: "Khá ấm · Sắc nét cao", tone: "warning" };
    return { text: "Tối đa GPU · Siêu nét", tone: "expense" };
  }

  function applyGfxDomAttributes(gfx) {
    if (typeof document === "undefined" || !document.documentElement) return;
    const root = document.documentElement;
    root.setAttribute("data-gfx-image", String(gfx.image));
    root.setAttribute("data-gfx-detail", String(gfx.detail));
    root.setAttribute("data-gfx-res", String(gfx.resolution));
    root.setAttribute("data-gfx-fx", String(gfx.effects));

    const detail = DETAIL_PROFILES[gfx.detail] || DETAIL_PROFILES[3];
    const fx = FX_PROFILES[gfx.effects] || FX_PROFILES[3];
    const res = RES_PROFILES[gfx.resolution] || RES_PROFILES[3];
    root.style.setProperty("--gfx-blur-val", detail.blur);
    root.style.setProperty("--gfx-blur-filter", detail.css);
    root.style.setProperty("--gfx-anim-scale", String(fx.animScale));
    root.style.setProperty("--gfx-chart-dpr", String(res.dprCap));
  }

  function refreshActiveChartsForGfx() {
    const dpr = getChartDpr();
    try {
      if (typeof Chart !== "undefined" && Chart.defaults) {
        Chart.defaults.devicePixelRatio = dpr;
      }
    } catch (_) {}

    try {
      if (typeof renderOverviewCashflowChart === "function" && typeof overviewCashflowChartInstance !== "undefined" && overviewCashflowChartInstance) {
        renderOverviewCashflowChart();
      }
      if (typeof renderOverviewCategoryChart === "function" && typeof overviewCategoryChartInstance !== "undefined" && overviewCategoryChartInstance) {
        renderOverviewCategoryChart();
      }
      if (typeof renderAnalyticsScreen === "function" && document.getElementById("screen-analytics")?.classList.contains("active")) {
        renderAnalyticsScreen();
      }
    } catch (_) {}
  }

  function refreshMapForGfx() {
    try {
      if (typeof mapInstance !== "undefined" && mapInstance && typeof switchMapLayer === "function" && typeof State !== "undefined") {
        if (document.getElementById("screen-map")?.classList.contains("active")) {
          switchMapLayer(State.mapLayerType || "digital");
        }
      }
    } catch (_) {}
  }

  function updateGfxSliderUI(gfx) {
    if (typeof document === "undefined") return;
    const rows = [
      { key: "image", sliderId: "gfxImageSlider", badgeId: "gfxImageBadge", subId: "gfxImageSpecText", optPrefix: "gfxImageOpt", spec: IMAGE_PROFILES[gfx.image].spec },
      { key: "detail", sliderId: "gfxDetailSlider", badgeId: "gfxDetailBadge", subId: "gfxDetailSpecText", optPrefix: "gfxDetailOpt", spec: DETAIL_PROFILES[gfx.detail].spec },
      { key: "resolution", sliderId: "gfxResSlider", badgeId: "gfxResBadge", subId: "gfxResSpecText", optPrefix: "gfxResOpt", spec: RES_PROFILES[gfx.resolution].spec },
      { key: "effects", sliderId: "gfxFxSlider", badgeId: "gfxFxBadge", subId: "gfxFxSpecText", optPrefix: "gfxFxOpt", spec: FX_PROFILES[gfx.effects].spec },
    ];

    for (const r of rows) {
      const lvl = gfx[r.key];
      const tier = GFX_TIERS[lvl] || GFX_TIERS[3];
      const slider = document.getElementById(r.sliderId);
      if (slider) slider.value = String(lvl);
      const badge = document.getElementById(r.badgeId);
      if (badge) badge.textContent = tier.label;
      const sub = document.getElementById(r.subId);
      if (sub) sub.textContent = r.spec;
      for (let i = 1; i <= 5; i++) {
        const opt = document.getElementById(`${r.optPrefix}${i}`);
        if (opt) opt.classList.toggle("active", i === lvl);
      }
    }

    // Legacy alias sync for #imageQualitySlider if ever queried
    const legacySlider = document.getElementById("imageQualitySlider");
    if (legacySlider) legacySlider.value = String(gfx.image);
    const legacyBadge = document.getElementById("imageQualityBadge");
    if (legacyBadge) legacyBadge.textContent = `${GFX_TIERS[gfx.image].label} (${IMAGE_PROFILES[gfx.image].spec})`;

    // Preset active state
    document.querySelectorAll("#gfxPresetBar .gfx-preset-btn").forEach((btn) => {
      const p = GFX_PRESETS[btn.dataset.gfxPreset];
      const isMatch = Boolean(p && p.image === gfx.image && p.detail === gfx.detail && p.resolution === gfx.resolution && p.effects === gfx.effects);
      btn.classList.toggle("active", isMatch);
    });

    // Live diagnostic telemetry bar
    const telImg = document.getElementById("gfxTelImage");
    if (telImg) telImg.textContent = IMAGE_PROFILES[gfx.image].spec;
    const telRes = document.getElementById("gfxTelRes");
    if (telRes) telRes.textContent = RES_PROFILES[gfx.resolution].spec;
    const telBlur = document.getElementById("gfxTelDetail");
    if (telBlur) telBlur.textContent = DETAIL_PROFILES[gfx.detail].blur === "0px" ? "Tắt GPU" : DETAIL_PROFILES[gfx.detail].blur;
    const telTherm = document.getElementById("gfxTelThermal");
    if (telTherm) {
      const sum = getThermalSummary(gfx);
      telTherm.textContent = sum.text;
      telTherm.dataset.tone = sum.tone;
    }
  }

  function applyGraphicsSettings(raw = null, options = {}) {
    const gfx = raw ? normalizeGfx(raw) : readSavedGfx();
    if (typeof State !== "undefined" && State.settings) {
      State.settings.gfx = { ...gfx };
      State.settings.image_quality = IMAGE_PROFILES[gfx.image].legacyKey;
    }
    applyGfxDomAttributes(gfx);
    updateGfxSliderUI(gfx);
    if (typeof window.FinMasterMotion?.setIdleFreezeDelay === "function") {
      window.FinMasterMotion.setIdleFreezeDelay(getIdleFreezeDelayMs());
    }
    if (options.refreshCharts !== false) refreshActiveChartsForGfx();
    if (options.refreshMap) refreshMapForGfx();
    return gfx;
  }

  async function saveGraphicsSettings(gfx) {
    safeSetLS("finmaster_gfx", JSON.stringify(gfx));
    safeSetLS("finmaster_image_quality", IMAGE_PROFILES[gfx.image].legacyKey);
    if (typeof DB !== "undefined" && DB.put) {
      try {
        await DB.put("settings", { key: "gfx", value: { ...gfx } });
        await DB.put("settings", { key: "image_quality", value: IMAGE_PROFILES[gfx.image].legacyKey });
      } catch (_) {}
    }
  }

  function setGfxSetting(key, val, showNotification = true) {
    if (!["image", "detail", "resolution", "effects"].includes(key)) return;
    const current = readSavedGfx();
    const nextLvl = clampLevel(val, current[key]);
    const next = { ...current, [key]: nextLvl };
    applyGraphicsSettings(next, {
      refreshCharts: key === "resolution" || key === "detail",
      refreshMap: key === "resolution",
    });
    saveGraphicsSettings(next);
    if (showNotification && typeof showToast === "function") {
      const names = {
        image: "Chất lượng hình ảnh",
        detail: "Chất lượng chi tiết",
        resolution: "Độ phân giải HD",
        effects: "Hiệu ứng & GPU",
      };
      showToast(`${names[key]}: ${GFX_TIERS[nextLvl].label}`);
    }
  }

  function applyGfxPreset(presetKey) {
    const p = GFX_PRESETS[presetKey];
    if (!p) return;
    const next = { image: p.image, detail: p.detail, resolution: p.resolution, effects: p.effects };
    applyGraphicsSettings(next, { refreshCharts: true, refreshMap: true });
    saveGraphicsSettings(next);
    if (typeof triggerHaptic === "function") triggerHaptic("light");
    if (typeof showToast === "function") showToast(`Đã áp dụng đồ họa: ${p.label}`);
  }

  window.FinMasterGfx = {
    GFX_TIERS,
    IMAGE_PROFILES,
    DETAIL_PROFILES,
    RES_PROFILES,
    FX_PROFILES,
    GFX_PRESETS,
    DEFAULT_GFX,
    clampLevel,
    normalizeGfx,
    readSavedGfx,
    getImageCompressionProfile,
    getChartDpr,
    getMapRetina,
    getIdleFreezeDelayMs,
    getThermalSummary,
    applyGraphicsSettings,
    setGfxSetting,
    applyGfxPreset,
    updateGfxSliderUI,
  };
  window.setGfxSetting = setGfxSetting;
  window.applyGfxPreset = applyGfxPreset;
  window.renderGraphicsSettingsUI = () => applyGraphicsSettings(null, { refreshCharts: false });

  // Apply immediately from localStorage before first interaction to avoid FOUC
  if (typeof document !== "undefined") {
    applyGfxDomAttributes(readSavedGfx());
  }
})();
