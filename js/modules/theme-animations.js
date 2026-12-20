/* ==========================================================================
   FINMASTER PRO — 42-THEME SIGNATURE ANIMATION ENGINE (V84)
   4 Layers, GPU-Composited (transform/opacity ONLY), 5-Tier GFX Scaled:
   - Layer 1: Ambient Floating Particles / Light Beams per Theme (#fmThemeAmbientLayer)
   - Layer 2: Per-Theme Screen & Card Entrance Physics (anime.js)
   - Layer 3: Per-Theme CTA (+) & Active Tab Micro-Animation
   - Layer 4: Animated Theme Decor Ribbon (Noel candy-cane, Tet gold, Cyber...)
   Auto-pauses on idle-freeze, tab-hidden, map screen, FX <= 2, & reduced-motion!
   ========================================================================== */
(function () {
  "use strict";

  // 42 UNIQUE Theme Animation Profiles (every single UI style has its own signature!)
  const THEME_ANIMATION_PROFILES = {
    noel: { effect: "snow", label: "Tuyết rơi & quả châu đung đưa", mode: "fall", glyphs: ["❄", "✦", "•"], colors: ["#ffffff", "#e0f2fe", "#fde68a"], entrance: { ty: -18, tx: 0, rot: -2, scale: 0.94, dur: 380, ease: "easeOutBack", stagger: 42 }, ctaAnim: "noel-bauble" },
    tet: { effect: "petals-gold", label: "Hoa mai đào rơi & đồng xu ánh kim", mode: "fall-sway", glyphs: ["✿", "❀", "✦"], colors: ["#fde047", "#fb7185", "#fbbf24"], entrance: { ty: 16, tx: 0, rot: 2, scale: 0.92, dur: 360, ease: "easeOutBack", stagger: 40 }, ctaAnim: "tet-coin" },
    "sakura-spring": { effect: "sakura", label: "Cánh hoa anh đào bay chéo", mode: "drift-diag", glyphs: ["❀", "✿", "·"], colors: ["#f9a8d4", "#fbcfe8", "#f472b6"], entrance: { ty: -10, tx: 14, rot: 3, scale: 0.96, dur: 440, ease: "easeOutSine", stagger: 48 }, ctaAnim: "sakura-spin" },
    "mid-autumn": { effect: "lanterns", label: "Đèn lồng vàng thả bay lên trời", mode: "rise", glyphs: ["🏮", "●", "✦"], colors: ["#fde047", "#f59e0b", "#fb923c"], entrance: { ty: 22, tx: 0, rot: 0, scale: 0.95, dur: 460, ease: "easeOutCubic", stagger: 44 }, ctaAnim: "lantern-bob" },
    "halloween-night": { effect: "halloween-wisps", label: "Đốm lửa ma & bí ngô bay lơ lửng", mode: "float", glyphs: ["✦", "◆", "●"], colors: ["#fb923c", "#c084fc", "#fde047"], entrance: { ty: -12, tx: -12, rot: -3, scale: 0.93, dur: 340, ease: "easeOutBack", stagger: 38 }, ctaAnim: "spook-bounce" },
    "cosmic-galaxy": { effect: "starfield", label: "Ngân hà sao lấp lánh & sao băng", mode: "twinkle", glyphs: ["✦", "✧", "•"], colors: ["#ede9fe", "#c4b5fd", "#7dd3fc"], entrance: { ty: 0, tx: 0, rot: 0, scale: 0.88, dur: 420, ease: "easeOutExpo", stagger: 35 }, ctaAnim: "orbit-pulse" },
    "cyberpunk-tokyo": { effect: "cyber-glitch", label: "Tia neon chéo & glitch sắc nét", mode: "scan", glyphs: ["▬", "▪"], colors: ["#a3e635", "#f43f5e", "#38bdf8"], entrance: { ty: 0, tx: -26, rot: 0, scale: 0.98, dur: 200, ease: "steps(4)", stagger: 24 }, ctaAnim: "glitch-jolt" },
    "desert-dune": { effect: "sand-drift", label: "Làn cát vàng hoàng hôn trôi ngang", mode: "sweep-x", glyphs: ["•", "·", "─"], colors: ["#fdba74", "#f59e0b", "#fed7aa"], entrance: { ty: 8, tx: -18, rot: 0, scale: 0.98, dur: 400, ease: "easeOutQuart", stagger: 40 }, ctaAnim: "warm-glow" },
    "emerald-rainforest": { effect: "fireflies", label: "Đom đóm xanh bay lượn trong rừng", mode: "float", glyphs: ["●", "•"], colors: ["#4ade80", "#bef264", "#86efac"], entrance: { ty: 12, tx: 0, rot: 0, scale: 0.96, dur: 430, ease: "easeOutSine", stagger: 46 }, ctaAnim: "firefly-beat" },
    "coffee-roastery": { effect: "coffee-steam", label: "Làn khói cà phê ấm bốc lên", mode: "rise", glyphs: ["◌", "○", "·"], colors: ["#d97706", "#fde68a", "#b45309"], entrance: { ty: 10, tx: 0, rot: 0, scale: 0.97, dur: 420, ease: "easeOutCubic", stagger: 42 }, ctaAnim: "warm-glow" },
    "crystal-ice": { effect: "frost-prisms", label: "Tinh thể băng lam rơi lấp lánh", mode: "fall-sway", glyphs: ["◆", "◇", "✦"], colors: ["#bae6fd", "#38bdf8", "#ffffff"], entrance: { ty: -16, tx: 0, rot: 1, scale: 0.95, dur: 320, ease: "easeOutQuart", stagger: 32 }, ctaAnim: "crystal-glint" },
    "synth-sunset": { effect: "synth-rays", label: "Ánh mặt trời retro 80s rực sáng", mode: "rise", glyphs: ["▬", "●", "✦"], colors: ["#fb7185", "#fbbf24", "#c084fc"], entrance: { ty: 20, tx: 0, rot: 0, scale: 0.96, dur: 340, ease: "easeOutCubic", stagger: 36 }, ctaAnim: "sun-pulse" },
    aurora: { effect: "aurora-beams", label: "Dải cực quang uốn lượn", mode: "sweep-x", glyphs: ["●", "✦"], colors: ["#2dd4bf", "#a855f7", "#38bdf8"], entrance: { ty: 14, tx: 10, rot: 0, scale: 0.96, dur: 450, ease: "easeOutSine", stagger: 44 }, ctaAnim: "aurora-glow" },
    vaporwave: { effect: "vapor-grid", label: "Chân trời neon & đốm synth", mode: "rise", glyphs: ["△", "◆", "•"], colors: ["#f472b6", "#fde047", "#c084fc"], entrance: { ty: 18, tx: -10, rot: 0, scale: 0.95, dur: 320, ease: "easeOutCubic", stagger: 32 }, ctaAnim: "neon-beat" },
    "oceanic-deep": { effect: "bubbles", label: "Bong bóng biển sâu nổi lên", mode: "rise", glyphs: ["○", "◌", "●"], colors: ["#7dd3fc", "#bae6fd", "#38bdf8"], entrance: { ty: 22, tx: 0, rot: 0, scale: 0.92, dur: 460, ease: "easeOutSine", stagger: 45 }, ctaAnim: "bubble-bob" },
    "matcha-zen": { effect: "tea-leaves", label: "Lá trà matcha trôi êm dịu", mode: "drift-diag", glyphs: ["🍃", "•", "·"], colors: ["#84cc16", "#65a30d", "#bef264"], entrance: { ty: 10, tx: 6, rot: 0, scale: 0.98, dur: 480, ease: "easeOutSine", stagger: 50 }, ctaAnim: "zen-breathe" },
    "pixel-arcade": { effect: "pixel-stars", label: "Sao pixel 8-bit chớp theo bước", mode: "twinkle-step", glyphs: ["▪", "■"], colors: ["#fde047", "#38bdf8", "#f472b6"], entrance: { ty: 16, tx: 0, rot: 0, scale: 0.9, dur: 220, ease: "steps(4)", stagger: 28 }, ctaAnim: "pixel-hop" },
    "pastel-candy": { effect: "macaron-orbs", label: "Bong bóng kẹo ngọt nảy nhẹ", mode: "float", glyphs: ["●", "♥", "✦"], colors: ["#f9a8d4", "#c4b5fd", "#6ee7b7"], entrance: { ty: 18, tx: 0, rot: 0, scale: 0.88, dur: 380, ease: "easeOutBack", stagger: 40 }, ctaAnim: "candy-jelly" },
    "paper-craft": { effect: "origami-shards", label: "Mảnh giấy origami rơi nhẹ", mode: "fall-sway", glyphs: ["▲", "◆", "▪"], colors: ["#60a5fa", "#cbd5e1", "#fbbf24"], entrance: { ty: 14, tx: 10, rot: -2, scale: 0.96, dur: 340, ease: "easeOutCubic", stagger: 36 }, ctaAnim: "paper-tilt" },
    "nordic-wood": { effect: "embers", label: "Tàn lửa ấm áp bay nhẹ", mode: "rise", glyphs: ["•", "✦"], colors: ["#f59e0b", "#fdba74", "#b45309"], entrance: { ty: 12, tx: 0, rot: 0, scale: 0.97, dur: 420, ease: "easeOutQuart", stagger: 42 }, ctaAnim: "warm-glow" },
    "liquid-glass": { effect: "caustics", label: "Khúc xạ ánh sáng lỏng trôi êm", mode: "float", glyphs: ["●"], colors: ["#38bdf8", "#e0f2fe", "#a5b4fc"], entrance: { ty: 10, tx: 0, rot: 0, scale: 0.94, dur: 340, ease: "easeOutBack", stagger: 34 }, ctaAnim: "glass-ripple" },
    spatial: { effect: "spatial-rings", label: "Vòng sáng không gian depth 3D", mode: "twinkle", glyphs: ["○", "•"], colors: ["#93c5fd", "#e0e7ff", "#38bdf8"], entrance: { ty: 0, tx: 0, rot: 0, scale: 0.9, dur: 400, ease: "easeOutCubic", stagger: 38 }, ctaAnim: "halo-pulse" },
    clay: { effect: "clay-blobs", label: "Hạt thạch mềm nảy êm", mode: "float", glyphs: ["●"], colors: ["#c4b5fd", "#f9a8d4", "#93c5fd"], entrance: { ty: 20, tx: 0, rot: 0, scale: 0.86, dur: 400, ease: "easeOutBack", stagger: 42 }, ctaAnim: "candy-jelly" },
    neu: { effect: "neu-pulse", label: "Nhịp bóng nổi lõm tinh tế", mode: "twinkle", glyphs: ["○", "•"], colors: ["#94a3b8", "#cbd5e1", "#64748b"], entrance: { ty: 8, tx: 0, rot: 0, scale: 0.97, dur: 340, ease: "easeOutQuart", stagger: 32 }, ctaAnim: "zen-breathe" },
    bento: { effect: "bento-dots", label: "Lưới chấm nhấn đồng bộ màu", mode: "twinkle", glyphs: ["•", "▪"], colors: ["var(--primary)", "var(--mint, var(--primary))"], entrance: { ty: 14, tx: 0, rot: 0, scale: 0.96, dur: 280, ease: "easeOutCubic", stagger: 32 }, ctaAnim: "snap-pop" },
    minimalist: { effect: "min-glide", label: "Vạch sáng tối giản siêu nhẹ", mode: "sweep-x", glyphs: ["─"], colors: ["var(--text-secondary)", "var(--primary)"], entrance: { ty: 6, tx: 0, rot: 0, scale: 1, dur: 200, ease: "easeOutQuad", stagger: 20 }, ctaAnim: "subtle-press" },
    material3: { effect: "m3-ripples", label: "Gợn sóng tonal Material 3", mode: "twinkle", glyphs: ["○"], colors: ["var(--primary)", "var(--mint, var(--primary))"], entrance: { ty: 12, tx: 0, rot: 0, scale: 0.95, dur: 300, ease: "easeOutCubic", stagger: 30 }, ctaAnim: "halo-pulse" },
    fluent: { effect: "fluent-beam", label: "Tia ánh sáng Reveal sắc gọn", mode: "sweep-x", glyphs: ["▬"], colors: ["var(--primary)", "#93c5fd"], entrance: { ty: 10, tx: -8, rot: 0, scale: 0.98, dur: 260, ease: "easeOutQuart", stagger: 26 }, ctaAnim: "snap-pop" },
    flat: { effect: "flat-bars", label: "Thanh màu phẳng lướt nhanh", mode: "sweep-x", glyphs: ["▪", "▬"], colors: ["var(--primary)", "var(--mint, var(--primary))"], entrance: { ty: 10, tx: 0, rot: 0, scale: 0.98, dur: 220, ease: "easeOutQuad", stagger: 22 }, ctaAnim: "subtle-press" },
    scandinavian: { effect: "scandi-breeze", label: "Làn gió nhẹ Bắc Âu", mode: "drift-diag", glyphs: ["·", "─"], colors: ["#94a3b8", "#84a98c"], entrance: { ty: 8, tx: 8, rot: 0, scale: 0.99, dur: 440, ease: "easeOutSine", stagger: 44 }, ctaAnim: "zen-breathe" },
    "organic-modern": { effect: "organic-motes", label: "Hạt phấn tự nhiên bay chậm", mode: "float", glyphs: ["•", "○"], colors: ["#84a98c", "#d97706", "#a3b18a"], entrance: { ty: 14, tx: 4, rot: 0, scale: 0.96, dur: 440, ease: "easeOutSine", stagger: 44 }, ctaAnim: "zen-breathe" },
    "neo-memphis": { effect: "memphis-shapes", label: "Hình học pop nhảy vui nhộn", mode: "float", glyphs: ["▲", "●", "▪"], colors: ["#e11d48", "#eab308", "#2563eb"], entrance: { ty: 18, tx: 0, rot: -3, scale: 0.9, dur: 300, ease: "easeOutBack", stagger: 34 }, ctaAnim: "paper-tilt" },
    "editorial-luxury": { effect: "luxury-goldleaf", label: "Bụi vàng champagne lấp lánh", mode: "fall-sway", glyphs: ["✦", "·"], colors: ["#e4c587", "#c5a467", "#fef3c7"], entrance: { ty: 10, tx: 0, rot: 0, scale: 0.99, dur: 500, ease: "easeOutQuart", stagger: 48 }, ctaAnim: "gold-gleam" },
    "retro-modern": { effect: "retro-flicker", label: "Hạt phim cổ điển & đốm vàng", mode: "twinkle-step", glyphs: ["•", "◆"], colors: ["#ffd166", "#f4a261", "#e9c46a"], entrance: { ty: 10, tx: -12, rot: -1, scale: 0.96, dur: 320, ease: "easeOutCubic", stagger: 34 }, ctaAnim: "paper-tilt" },
    monochrome: { effect: "mono-radar", label: "Đường kẻ đen trắng sắc lạnh", mode: "scan", glyphs: ["─", "▪"], colors: ["var(--text-primary)", "var(--text-secondary)"], entrance: { ty: 12, tx: 0, rot: 0, scale: 1, dur: 200, ease: "easeOutQuart", stagger: 20 }, ctaAnim: "subtle-press" },
    isometric: { effect: "iso-diamonds", label: "Khối thoi 3D trôi đường chéo", mode: "drift-diag", glyphs: ["◇", "◆"], colors: ["#6366f1", "#818cf8", "#38bdf8"], entrance: { ty: 14, tx: 14, rot: 0, scale: 0.94, dur: 300, ease: "easeOutCubic", stagger: 30 }, ctaAnim: "iso-press" },
    "kinetic-typography": { effect: "kinetic-streaks", label: "Dải động lực chữ chạy chéo", mode: "sweep-x", glyphs: ["▬", "▸"], colors: ["#d9f99d", "#f472b6", "#c084fc"], entrance: { ty: 0, tx: 24, rot: 0, scale: 0.95, dur: 260, ease: "easeOutExpo", stagger: 24 }, ctaAnim: "kinetic-punch" },
    "neo-futuristic": { effect: "hud-sweep", label: "Quét tia cyan khoa học viễn tưởng", mode: "scan", glyphs: ["▬", "◇"], colors: ["#22d3ee", "#38bdf8", "#818cf8"], entrance: { ty: -10, tx: 0, rot: 0, scale: 0.96, dur: 250, ease: "easeOutExpo", stagger: 26 }, ctaAnim: "neon-beat" },
    "dashboard-editorial": { effect: "ticker-lines", label: "Nhịp dữ liệu tài chính lướt nhẹ", mode: "sweep-x", glyphs: ["─", "•"], colors: ["#10b981", "#34d399", "#38bdf8"], entrance: { ty: 10, tx: -10, rot: 0, scale: 0.98, dur: 260, ease: "easeOutCubic", stagger: 24 }, ctaAnim: "snap-pop" },
    glassmorphism: { effect: "prism-drift", label: "Lăng kính cầu vồng mờ trôi", mode: "float", glyphs: ["●"], colors: ["#a855f7", "#38bdf8", "#f472b6"], entrance: { ty: 14, tx: 0, rot: 0, scale: 0.94, dur: 360, ease: "easeOutCubic", stagger: 36 }, ctaAnim: "glass-ripple" },
    "cyber-grid": { effect: "scan-matrix", label: "Đường quét ma trận cyber", mode: "scan", glyphs: ["▪", "▬"], colors: ["#38bdf8", "#7dd3fc", "#0ea5e9"], entrance: { ty: 0, tx: -20, rot: 0, scale: 0.98, dur: 220, ease: "steps(4)", stagger: 22 }, ctaAnim: "glitch-jolt" },
    "titanium-pro": { effect: "titanium-sheen", label: "Ánh titan phay xước & LED cam", mode: "sweep-x", glyphs: ["▬", "•"], colors: ["#fb923c", "#e4e4e7", "#ea580c"], entrance: { ty: 8, tx: 0, rot: 0, scale: 0.98, dur: 240, ease: "easeOutQuart", stagger: 22 }, ctaAnim: "snap-pop" },
  };

  function getActiveStyleKey() {
    if (typeof document === "undefined" || !document.documentElement) return "bento";
    return document.documentElement.getAttribute("data-ui-style") || "bento";
  }

  function getProfile(styleKey) {
    return THEME_ANIMATION_PROFILES[styleKey || getActiveStyleKey()] || THEME_ANIMATION_PROFILES.bento;
  }

  function getGfxFxLevel() {
    if (typeof document === "undefined" || !document.documentElement) return 3;
    const raw = Number(document.documentElement.getAttribute("data-gfx-fx"));
    return Number.isFinite(raw) && raw >= 1 ? raw : 3;
  }

  function ensureAmbientLayer() {
    if (typeof document === "undefined") return null;
    let layer = document.getElementById("fmThemeAmbientLayer");
    if (!layer) {
      layer = document.createElement("div");
      layer.id = "fmThemeAmbientLayer";
      layer.className = "fm-theme-ambient-layer";
      layer.setAttribute("aria-hidden", "true");
      const vp = document.querySelector(".app-viewport") || document.body;
      vp.appendChild(layer);
    }
    return layer;
  }

  // Deterministic pseudo-random so SSR/Node/Chrome render balanced, non-clumping particles
  function seeded(i, salt) {
    const x = Math.sin((i + 1) * 127.1 + salt * 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function applyThemeAnimationLayer(styleKey) {
    if (typeof document === "undefined") return null;
    const key = styleKey || getActiveStyleKey();
    const profile = getProfile(key);
    const root = document.documentElement;
    root.setAttribute("data-fx-effect", profile.effect);
    root.setAttribute("data-fx-cta", profile.ctaAnim);

    const layer = ensureAmbientLayer();
    if (!layer) return profile;

    const fxLevel = getGfxFxLevel();
    const count = fxLevel <= 2 ? 0 : fxLevel === 3 ? 7 : fxLevel === 4 ? 11 : 15;
    layer.setAttribute("data-fx-mode", profile.mode);
    layer.setAttribute("data-fx-effect", profile.effect);

    if (count === 0) {
      layer.innerHTML = "";
      return profile;
    }

    const parts = [];
    for (let i = 0; i < count; i++) {
      const glyph = profile.glyphs[i % profile.glyphs.length];
      const color = profile.colors[i % profile.colors.length];
      const xPct = (4 + seeded(i, 1) * 92).toFixed(1);
      const yPct = (4 + seeded(i, 2) * 86).toFixed(1);
      const size = (profile.mode === "sweep-x" || profile.mode === "scan")
        ? (16 + Math.round(seeded(i, 3) * 18))
        : (9 + Math.round(seeded(i, 3) * 11));
      const dur = (5.2 + seeded(i, 4) * 6.5).toFixed(2);
      const delay = (-seeded(i, 5) * 9).toFixed(2);
      const alpha = (0.34 + seeded(i, 6) * 0.42).toFixed(2);
      parts.push(
        `<span class="fm-amb-p" style="left:${xPct}%;top:${profile.mode === "fall" || profile.mode === "fall-sway" || profile.mode === "drift-diag" ? "-24px" : yPct + "%"};font-size:${size}px;color:${color};opacity:${alpha};animation-duration:${dur}s;animation-delay:${delay}s">${glyph}</span>`
      );
    }
    layer.innerHTML = parts.join("");
    return profile;
  }

  // Layer 2: Per-Theme Screen & Card Entrance Physics (replaces generic single anime.js transition)
  function animateScreenEntrance(activeScreenEl) {
    if (!activeScreenEl || !window.anime) return;
    if (getGfxFxLevel() <= 1) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = activeScreenEl.querySelectorAll(
      ".editorial-card, .hero-balance-card, .wallet-card-item, .bento-stat-card, .journal-card, .savings-card, .settings-group-card"
    );
    if (!cards.length || cards.length > 18) return;
    const ent = getProfile().entrance;
    setTimeout(() => {
      try {
        window.anime({
          targets: cards,
          opacity: [0, 1],
          translateY: [ent.ty, 0],
          translateX: [ent.tx, 0],
          rotate: [ent.rot, 0],
          scale: [ent.scale, 1],
          delay: window.anime.stagger(ent.stagger),
          duration: ent.dur,
          easing: ent.ease,
        });
      } catch (_) {}
    }, 24);
  }

  // Hook into setUiStyleTheme cleanly so every theme switch updates all 4 layers instantly
  function hookThemeAndGfx() {
    if (typeof window.setUiStyleTheme === "function" && !window.__fmThemeFxHooked) {
      window.__fmThemeFxHooked = true;
      const origSet = window.setUiStyleTheme;
      window.setUiStyleTheme = function (styleKey, save) {
        const res = origSet.apply(this, arguments);
        applyThemeAnimationLayer(document.documentElement.getAttribute("data-ui-style") || styleKey);
        return res;
      };
    }
    if (window.FinMasterGfx && typeof window.FinMasterGfx.setGfxSetting === "function" && !window.__fmGfxFxHooked) {
      window.__fmGfxFxHooked = true;
      const origGfx = window.FinMasterGfx.setGfxSetting;
      window.FinMasterGfx.setGfxSetting = function () {
        const res = origGfx.apply(this, arguments);
        applyThemeAnimationLayer(getActiveStyleKey());
        return res;
      };
    }
  }

  window.FinMasterThemeFX = {
    THEME_ANIMATION_PROFILES,
    getProfile,
    applyThemeAnimationLayer,
    animateScreenEntrance,
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => {
        hookThemeAndGfx();
        applyThemeAnimationLayer(getActiveStyleKey());
      });
    } else {
      hookThemeAndGfx();
      applyThemeAnimationLayer(getActiveStyleKey());
    }
  }
})();
