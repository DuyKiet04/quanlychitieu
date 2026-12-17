      /* ==========================================================================
       4. HELPER UTILITIES
       ========================================================================== */
      function formatVND(amount) {
        const num = Number(amount) || 0;
        return num.toLocaleString("vi-VN") + " ₫";
      }

      function formatShortVND(amount) {
        const num = Math.abs(Number(amount) || 0);
        const sign = Number(amount) < 0 ? "-" : "";
        if (num >= 1e9) return `${sign}${(num / 1e9).toFixed(num % 1e9 === 0 ? 0 : 1)}T`;
        if (num >= 1e6) return `${sign}${(num / 1e6).toFixed(num % 1e6 === 0 ? 0 : 1)}Tr`;
        if (num >= 1e3) return `${sign}${Math.round(num / 1e3)}k`;
        return `${sign}${num}₫`;
      }
      window.formatShortVND = formatShortVND;

      function formatNumberOnly(amount) {
        const num = Number(amount) || 0;
        return num.toLocaleString("vi-VN");
      }

      function parseVNDInput(str) {
        if (!str) return 0;
        return parseInt(str.toString().replace(/[^\d]/g, ""), 10) || 0;
      }

      function getTodayString() {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, "0");
        const d = String(now.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
      }

      function formatDateDisplay(dateStr) {
        if (!dateStr) return "";
        const parts = dateStr.split("-");
        if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
        return dateStr;
      }

      function formatDateWithWeekday(dateStr) {
        if (!dateStr) return "";
        const [y, m, d] = dateStr.split("-").map(Number);
        const date = new Date(y, m - 1, d);
        const weekdays = [
          "Chủ Nhật",
          "Thứ Hai",
          "Thứ Ba",
          "Thứ Tư",
          "Thứ Năm",
          "Thứ Sáu",
          "Thứ Bảy",
        ];
        const todayStr = getTodayString();
        const isToday = dateStr === todayStr;
        const isFuture = dateStr > todayStr;
        const dayName = weekdays[date.getDay()];
        return `${dayName}, ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}${isToday ? " (Hôm nay)" : isFuture ? " (Dự kiến)" : ""}`;
      }

      /* Haptic Feedback Engine */
      function triggerHaptic(type = "light") {
        if (State.settings && State.settings.haptic_enabled === false) return;
        if (!navigator.vibrate) return;
        try {
          if (type === "selection") navigator.vibrate(6);
          else if (type === "light") navigator.vibrate(12);
          else if (type === "medium") navigator.vibrate(24);
          else if (type === "heavy") navigator.vibrate(36);
          else if (type === "success") navigator.vibrate([18, 30, 38]);
          else if (type === "warning") navigator.vibrate([35, 45]);
          else if (type === "error") navigator.vibrate([45, 70, 45]);
        } catch {}
      }
      window.triggerHaptic = triggerHaptic;

      /* Luxury Color Theme Controller */
      function setColorTheme(themeName, save = true) {
        const validThemes = [
          "emerald",
          "ocean",
          "amethyst",
          "sunset",
          "ruby",
          "nordic",
          "rose",
          "cyber",
        ];
        if (!validThemes.includes(themeName)) themeName = "emerald";
        document.documentElement.setAttribute("data-color-theme", themeName);
        try {
          if (typeof localStorage !== "undefined") {
            localStorage.setItem("finmaster_color_theme", themeName);
          }
        } catch {}
        if (save) {
          State.settings.color_theme = themeName;
          DB.put("settings", { key: "color_theme", value: themeName });
          triggerHaptic("medium");
          const themeNamesMap = {
            emerald: "Emerald Forest (Xanh ngọc)",
            ocean: "Midnight Ocean (Xanh biển)",
            amethyst: "Royal Amethyst (Tím hoàng gia)",
            sunset: "Sunset Bronze (Đồng sang trọng)",
            ruby: "Ruby Crimson (Đỏ Ruby sang trọng)",
            nordic: "Nordic Slate (Xám Bắc Âu tối giản)",
            rose: "Rose Gold (Vàng hồng quý phái)",
            cyber: "Cyber Night (Đêm Neon công nghệ)",
          };
          showToast(
            `Đã chuyển sang chủ đề ${themeNamesMap[themeName] || themeName}!`,
          );
        }
        document.querySelectorAll(".theme-preset-chip").forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.colortheme === themeName);
        });
        try {
          const metaTheme = document.querySelector('meta[name="theme-color"]');
          const primaryVal = getComputedStyle(document.documentElement).getPropertyValue("--primary-solid").trim()
            || getComputedStyle(document.documentElement).getPropertyValue("--primary").trim();
          if (metaTheme && primaryVal) metaTheme.setAttribute("content", primaryVal);
        } catch {}
        if (typeof renderOverviewCashflowChart === "function" && overviewCashflowChartInstance) renderOverviewCashflowChart();
        if (typeof renderOverviewCategoryChart === "function" && typeof overviewCategoryChartInstance !== "undefined" && overviewCategoryChartInstance) renderOverviewCategoryChart();
        if (typeof renderAnalyticsScreen === "function" && document.getElementById("screen-analytics")?.classList.contains("active")) {
          renderAnalyticsScreen();
        }
        if (window.FinMasterMotion?.refreshGliders) {
          window.FinMasterMotion.refreshGliders();
        }
        if (typeof lucide !== "undefined" && lucide.createIcons) lucide.createIcons();
      }
      window.setColorTheme = setColorTheme;

      /* 32 UI Design Style Themes Controller */
      const UI_STYLE_THEMES = {
        "liquid-glass": "Liquid Glass UI",
        spatial: "Spatial UI",
        material3: "Material Design 3",
        clay: "Claymorphism",
        neu: "Neumorphism",
        minimalist: "Minimalist UI",
        bento: "Bento UI",
        glassmorphism: "Glassmorphism",
        fluent: "Fluent Design",
        flat: "Flat Design",
        scandinavian: "Scandinavian UI",
        "organic-modern": "Organic Modern UI",
        "neo-memphis": "Neo-Memphis UI",
        "editorial-luxury": "Editorial Luxury UI",
        "retro-modern": "Retro Modern UI",
        monochrome: "Monochrome UI",
        isometric: "Isometric UI",
        "kinetic-typography": "Kinetic Typography UI",
        "neo-futuristic": "Neo-Futuristic UI",
        "dashboard-editorial": "Dashboard Editorial UI",
        noel: "Noel Giáng Sinh UI",
        tet: "Tết Nguyên Đán UI",
        aurora: "Aurora Cực Quang UI",
        "matcha-zen": "Matcha Zen UI",
        "cyber-grid": "Cyber Grid HUD UI",
        "pastel-candy": "Pastel Macaron UI",
        "paper-craft": "Paper Cutout UI",
        "oceanic-deep": "Oceanic Abyss UI",
        vaporwave: "Sunset Synthwave UI",
        "nordic-wood": "Nordic Timber UI",
        "pixel-arcade": "Pixel Retro 8-Bit UI",
        "titanium-pro": "Titanium Pro UI",
      };

      function setUiStyleTheme(styleKey, save = true) {
        if (!UI_STYLE_THEMES[styleKey]) styleKey = "bento";
        document.documentElement.setAttribute("data-ui-style", styleKey);

        try {
          if (typeof localStorage !== "undefined") {
            localStorage.setItem("finmaster_ui_style", styleKey);
          }
        } catch {}

        if (save) {
          State.settings.ui_style = styleKey;
          if (typeof DB !== "undefined" && DB.put) {
            DB.put("settings", { key: "ui_style", value: styleKey });
          }
          triggerHaptic("medium");
          showToast(`Đã áp dụng phong cách ${UI_STYLE_THEMES[styleKey]}!`);
        }

        document.querySelectorAll(".ui-style-card").forEach((card) => {
          card.classList.toggle("active", card.dataset.uistyle === styleKey);
        });

        const badge = document.getElementById("activeUiStyleBadge");
        if (badge) {
          badge.textContent = UI_STYLE_THEMES[styleKey];
        }

        if (window.FinMasterMotion?.syncLiquidNavPill) {
          if (typeof requestAnimationFrame === "function") {
            requestAnimationFrame(() => window.FinMasterMotion.syncLiquidNavPill(true));
            setTimeout(() => window.FinMasterMotion?.syncLiquidNavPill?.(true), 60);
          } else {
            window.FinMasterMotion.syncLiquidNavPill(true);
          }
        }
        if (window.FinMasterMotion?.refreshGliders) {
          window.FinMasterMotion.refreshGliders();
        }
        try {
          const metaTheme = document.querySelector('meta[name="theme-color"]');
          const primaryVal = getComputedStyle(document.documentElement).getPropertyValue("--primary-solid").trim()
            || getComputedStyle(document.documentElement).getPropertyValue("--primary").trim();
          if (metaTheme && primaryVal) metaTheme.setAttribute("content", primaryVal);
        } catch {}
        if (typeof renderOverviewCashflowChart === "function" && overviewCashflowChartInstance) renderOverviewCashflowChart();
        if (typeof renderOverviewCategoryChart === "function" && typeof overviewCategoryChartInstance !== "undefined" && overviewCategoryChartInstance) renderOverviewCategoryChart();
        if (typeof renderAnalyticsScreen === "function" && document.getElementById("screen-analytics")?.classList.contains("active")) {
          renderAnalyticsScreen();
        }
      }
      window.UI_STYLE_THEMES = UI_STYLE_THEMES;
      window.setUiStyleTheme = setUiStyleTheme;

      /* Image Quality Control (Thấp <50KB, TB <100KB, Cao <200KB) */
      function applyImageQualityUI(mode) {
        const validModes = ["low", "medium", "high"];
        if (!validModes.includes(mode)) mode = "high";

        // 1. Cập nhật vị trí thanh trượt
        const slider = document.getElementById("imageQualitySlider");
        if (slider) {
          slider.value = mode === "low" ? "1" : mode === "medium" ? "2" : "3";
        }

        // 2. Cập nhật nhãn huy hiệu góc phải
        const badge = document.getElementById("imageQualityBadge");
        const labels = {
          low: "Thấp (<50KB)",
          medium: "TB (<100KB)",
          high: "Cao (<200KB)",
        };
        if (badge) {
          badge.textContent = labels[mode] || "Cao (<200KB)";
        }

        // 3. Highlight văn bản lựa chọn tương ứng bên dưới
        const optLow = document.getElementById("qualityOptionLow");
        const optMedium = document.getElementById("qualityOptionMedium");
        const optHigh = document.getElementById("qualityOptionHigh");
        if (optLow) {
          optLow.style.color = mode === "low" ? "var(--mint)" : "var(--text-secondary)";
          optLow.style.fontWeight = mode === "low" ? "800" : "600";
        }
        if (optMedium) {
          optMedium.style.color = mode === "medium" ? "var(--mint)" : "var(--text-secondary)";
          optMedium.style.fontWeight = mode === "medium" ? "800" : "600";
        }
        if (optHigh) {
          optHigh.style.color = mode === "high" ? "var(--mint)" : "var(--text-secondary)";
          optHigh.style.fontWeight = mode === "high" ? "800" : "600";
        }
      }
      window.applyImageQualityUI = applyImageQualityUI;

      function onImageQualitySliderInput(val) {
        const mode = val === "1" ? "low" : val === "2" ? "medium" : "high";
        setImageQualitySetting(mode);
      }
      window.onImageQualitySliderInput = onImageQualitySliderInput;

      async function setImageQualitySetting(mode) {
        const validModes = ["low", "medium", "high"];
        if (!validModes.includes(mode)) mode = "high";

        State.settings.image_quality = mode;

        // Lưu song song vào localStorage để đảm bảo không mất kể cả khi tắt app ngay
        try {
          localStorage.setItem("finmaster_image_quality", mode);
        } catch (e) {}

        // Lưu vào IndexedDB vĩnh viễn
        await DB.put("settings", { key: "image_quality", value: mode });

        // Cập nhật toàn diện giao diện
        applyImageQualityUI(mode);

        const labels = {
          low: "Thấp (<50KB)",
          medium: "TB (<100KB)",
          high: "Cao (<200KB)",
        };
        showToast(`Đã lưu chất lượng ảnh: ${labels[mode]}`);
      }
      window.setImageQualitySetting = setImageQualitySetting;

      /* 2-Step Interactive iPhone Passcode Setup Controller */

/* ==========================================================================
   V26 PERFORMANCE HELPERS, PRIVACY MASKING & THEME CHART COLORS
   ========================================================================== */

function getCategoryMap() {
  const map = new Map();
  if (Array.isArray(State.categories)) {
    for (let i = 0; i < State.categories.length; i++) {
      map.set(State.categories[i].id, State.categories[i]);
    }
  }
  return map;
}

function getWalletMap() {
  const map = new Map();
  if (Array.isArray(State.wallets)) {
    for (let i = 0; i < State.wallets.length; i++) {
      map.set(State.wallets[i].id, State.wallets[i]);
    }
  }
  return map;
}

function refreshIcons(rootEl) {
  if (!window.lucide || typeof window.lucide.createIcons !== "function") return;
  try {
    if (rootEl && rootEl instanceof Element) {
      window.lucide.createIcons({ root: rootEl });
    } else {
      window.lucide.createIcons();
    }
  } catch (_) {
    try {
      window.lucide.createIcons();
    } catch (__) {}
  }
}

function getChartThemeColors() {
  const cs = getComputedStyle(document.documentElement);
  const val = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  return {
    isDark,
    textPrimary: val("--text-primary", isDark ? "#edf4f2" : "#0a2e2b"),
    textSecondary: val("--text-secondary", isDark ? "#97aba5" : "#4a5f5a"),
    textMuted: val("--text-muted", isDark ? "#6e8680" : "#7e928d"),
    gridColor: isDark ? "rgba(255, 255, 255, 0.06)" : "rgba(10, 46, 43, 0.06)",
    tooltipBg: isDark ? "#13221f" : "#0a2e2b",
    tooltipBorder: isDark ? "rgba(255, 255, 255, 0.14)" : "rgba(255, 255, 255, 0.12)",
    primary: val("--primary", "#0a2e2b"),
    mint: val("--mint", "#2db892"),
    income: val("--income", "#00a878"),
    expense: val("--expense", "#e75a4d"),
    bgCard: val("--bg-card", "#ffffff"),
  };
}

function applyPrivacyMaskState(masked) {
  const isMasked = Boolean(masked);
  document.body.classList.toggle("privacy-masked", isMasked);
  localStorage.setItem("finmaster_privacy_masked", isMasked ? "1" : "0");
  document.body.classList.remove("privacy-gleam", "privacy-curtain-sweep");
  void document.body.offsetWidth;
  document.body.classList.add("privacy-gleam", "privacy-curtain-sweep");
  clearTimeout(window._privacyGleamTimer);
  window._privacyGleamTimer = setTimeout(() => {
    document.body.classList.remove("privacy-gleam", "privacy-curtain-sweep");
  }, 460);
  if (typeof updateHeaderDynamicPill === "function") {
    updateHeaderDynamicPill();
  }
  if (typeof refreshAllPixelPals === "function") {
    refreshAllPixelPals({ keepBubble: true });
  }
  const icon = document.getElementById("headerPrivacyIcon");
  if (icon) {
    icon.setAttribute("data-lucide", isMasked ? "eye-off" : "eye");
    refreshIcons(icon.parentElement);
  }
}

function togglePrivacyMask() {
  if (typeof triggerHaptic === "function") triggerHaptic("light");
  const next = !document.body.classList.contains("privacy-masked");
  applyPrivacyMaskState(next);
  if (typeof showToast === "function") {
    showToast(next ? "Đã ẩn số liệu nhạy cảm" : "Đã hiện số liệu");
  }
}

window.getCategoryMap = getCategoryMap;
window.getWalletMap = getWalletMap;
window.refreshIcons = refreshIcons;
window.getChartThemeColors = getChartThemeColors;
window.togglePrivacyMask = togglePrivacyMask;
window.applyPrivacyMaskState = applyPrivacyMaskState;

