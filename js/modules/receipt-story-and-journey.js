/* ==========================================================================
   FINMASTER RECEIPT STORY VIEWER & MAP DISPLAY MODES (PINS / PHOTOS / JOURNEY)
   - Fullscreen Receipt Photo Story overlay modeled on modern map-story cards:
     top-left Eye/Download/Close glass controls, top-right info stack,
     bottom-left FINMASTER pill, bottom-right live Leaflet PIP mini map.
   - Map Display Modes inside #mapLayersPopover right below "Loại bản đồ":
     1. pins    (Điểm)       — default pin/cluster view
     2. photos  (Ảnh)        — photo thumbnail pins (tap opens Story Viewer)
     3. journey (Hành trình) — animated dashed route from first -> last expense
                               with Scooter or Settings Pixel Pal pet avatar
                               + 100% offline procedural Web Audio travel loop!
   ========================================================================== */
(function () {
  "use strict";

  const MODE_KEY = "finmaster_map_display_mode_v90";
  const AVATAR_KEY = "finmaster_map_journey_avatar_v90";
  const MUSIC_KEY = "finmaster_map_journey_music_v90";

  let _storyPipMap = null;
  let _storyActiveTxId = null;
  let _storyFitMode = "contain"; // contain | fit-width | cover
  let _storyFitBadgeTimer = null;
  const FIT_MODES = [
    { id: "contain", label: "📐 Tỷ lệ gốc (1/3)" },
    { id: "fit-width", label: "↔️ Vừa ngang (2/3)" },
    { id: "cover", label: "🖼️ Phủ đầy (3/3)" },
  ];

  let _journeyLayer = null;
  let _journeyStops = [];
  let _journeyTravelerMarker = null;
  let _journeyRaf = null;
  let _journeyPlaying = false;
  let _journeyProgress = 0; // 0 .. stops.length - 1
  let _journeySpeed = 1; // 1 | 2 | 3
  let _journeyLastTs = 0;
  let _journeyLastStopIdx = -1;

  // Offline Web Audio travel melody synthesizer
  let _audioCtx = null;
  let _audioGain = null;
  let _musicTimer = null;
  let _musicBeat = 0;

  function escHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function fmtMoney(v) {
    if (typeof formatVND === "function") return formatVND(v);
    return `${Math.round(Number(v) || 0).toLocaleString("vi-VN")} ₫`;
  }

  function shortAmt(v) {
    if (typeof formatShortK === "function") return formatShortK(v);
    const n = Math.round(Number(v) || 0);
    return n >= 1000000 ? `${(n / 1000000).toFixed(1)}Tr` : n >= 1000 ? `${Math.round(n / 1000)}k` : `${n}`;
  }

  function readStore(key, fallback) {
    try {
      const v = typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
      return v || fallback;
    } catch {
      return fallback;
    }
  }

  function writeStore(key, val) {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(key, val);
    } catch {}
  }

  function getDisplayMode() {
    if (typeof State !== "undefined" && ["pins", "photos", "journey"].includes(State.mapDisplayMode)) {
      return State.mapDisplayMode;
    }
    const saved = readStore(MODE_KEY, "pins");
    return ["pins", "photos", "journey"].includes(saved) ? saved : "pins";
  }

  function getAvatarMode() {
    const v = readStore(AVATAR_KEY, "vehicle");
    return v === "pet" ? "pet" : "vehicle";
  }

  function isMusicEnabled() {
    return readStore(MUSIC_KEY, "on") !== "off";
  }

  /* ------------------------------------------------------------------------
     PART 1: FULLSCREEN RECEIPT PHOTO STORY VIEWER
     ------------------------------------------------------------------------ */
  function destroyStoryPipMap() {
    if (_storyPipMap) {
      try { _storyPipMap.remove(); } catch {}
      _storyPipMap = null;
    }
  }

  function shortStreetLabel(addr) {
    const raw = String(addr || "").trim();
    if (!raw) return "Xem bản đồ";
    const first = raw.split(",")[0].trim();
    return first.length > 22 ? `${first.slice(0, 21)}…` : first;
  }

  function ensureStoryModal() {
    let el = document.getElementById("fmReceiptStoryModal");
    if (el) return el;
    el = document.createElement("div");
    el.id = "fmReceiptStoryModal";
    el.className = "fm-story-overlay";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", "Xem ảnh chi tiêu");
    document.body.appendChild(el);
    return el;
  }

  function closeReceiptStoryViewer() {
    destroyStoryPipMap();
    _storyActiveTxId = null;
    const el = document.getElementById("fmReceiptStoryModal");
    if (!el) return;
    el.classList.remove("active");
    el.classList.remove("is-hud-hidden");
    setTimeout(() => {
      if (!el.classList.contains("active")) el.innerHTML = "";
    }, 220);
  }

  function toggleStoryHud() {
    const el = document.getElementById("fmReceiptStoryModal");
    if (!el) return;
    const hidden = el.classList.toggle("is-hud-hidden");
    const btn = el.querySelector("#fmStoryEyeBtn");
    if (btn) btn.classList.toggle("is-active", hidden);
  }

  function showFitModeBadge(label) {
    const el = document.getElementById("fmStoryFitBadge");
    if (!el) return;
    if (_storyFitBadgeTimer) clearTimeout(_storyFitBadgeTimer);
    el.textContent = label;
    el.classList.add("is-visible");
    _storyFitBadgeTimer = setTimeout(() => el.classList.remove("is-visible"), 1350);
  }

  function applyStoryFitMode(mode, announce = false) {
    const next = FIT_MODES.some((m) => m.id === mode) ? mode : "contain";
    _storyFitMode = next;
    const modal = document.getElementById("fmReceiptStoryModal");
    if (modal) {
      modal.classList.remove("fit-contain", "fit-fit-width", "fit-cover");
      modal.classList.add(`fit-${next}`);
    }
    const meta = FIT_MODES.find((m) => m.id === next) || FIT_MODES[0];
    const modeBtn = document.getElementById("fmStoryFitBtn");
    if (modeBtn) modeBtn.title = meta.label;
    if (announce) showFitModeBadge(meta.label);
    return next;
  }

  function cycleStoryFitMode() {
    const idx = FIT_MODES.findIndex((m) => m.id === _storyFitMode);
    const next = FIT_MODES[(idx + 1) % FIT_MODES.length];
    return applyStoryFitMode(next.id, true);
  }

  function loadImageSafe(src, crossOrigin = null) {
    return new Promise((resolve) => {
      const img = new Image();
      if (crossOrigin) img.crossOrigin = crossOrigin;
      const timer = setTimeout(() => resolve(null), 2600);
      img.onload = () => { clearTimeout(timer); resolve(img); };
      img.onerror = () => { clearTimeout(timer); resolve(null); };
      img.src = src;
    });
  }

  function drawRoundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function wrapCanvasTextRight(ctx, text, maxW) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = "";
    for (const w of words) {
      const cand = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(cand).width > maxW && cur) {
        lines.push(cur);
        cur = w;
        if (lines.length >= 3) break;
      } else {
        cur = cand;
      }
    }
    if (cur && lines.length < 3) lines.push(cur);
    return lines;
  }

  function latLngToTileXY(lat, lng, zoom) {
    const n = Math.pow(2, zoom);
    const x = ((lng + 180) / 360) * n;
    const latRad = (lat * Math.PI) / 180;
    const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
    return { x: Math.floor(x), y: Math.floor(y), fx: x - Math.floor(x), fy: y - Math.floor(y) };
  }

  async function renderStoryCanvas(tx, opts = {}) {
    if (!tx || !tx.receipt) return null;
    const fitMode = opts.fitMode || _storyFitMode || "contain";
    const includeHud = opts.includeHud !== false;
    const W = 1080;
    const H = 1920;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#0b1116";
    ctx.fillRect(0, 0, W, H);

    const img = await loadImageSafe(tx.receipt);
    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      if (fitMode !== "cover") {
        // Soft blurred ambient backdrop
        ctx.save();
        try { ctx.filter = "blur(38px) brightness(0.55)"; } catch {}
        const sBg = Math.max(W / iw, H / ih) * 1.12;
        const bw = iw * sBg;
        const bh = ih * sBg;
        ctx.drawImage(img, (W - bw) / 2, (H - bh) / 2, bw, bh);
        ctx.restore();
      }
      let dw = W, dh = H;
      if (fitMode === "contain") {
        const s = Math.min(W / iw, H / ih);
        dw = iw * s;
        dh = ih * s;
      } else if (fitMode === "fit-width") {
        const s = W / iw;
        dw = W;
        dh = ih * s;
      } else {
        const s = Math.max(W / iw, H / ih);
        dw = iw * s;
        dh = ih * s;
      }
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
    }

    if (!includeHud) return canvas;

    // Scrims
    const topScrim = ctx.createLinearGradient(0, 0, 0, 560);
    topScrim.addColorStop(0, "rgba(0,0,0,0.74)");
    topScrim.addColorStop(0.55, "rgba(0,0,0,0.32)");
    topScrim.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, W, 560);

    const botScrim = ctx.createLinearGradient(0, H - 460, 0, H);
    botScrim.addColorStop(0, "rgba(0,0,0,0)");
    botScrim.addColorStop(1, "rgba(0,0,0,0.62)");
    ctx.fillStyle = botScrim;
    ctx.fillRect(0, H - 460, W, 460);

    const cat = (State.categories || []).find((c) => c.id === tx.categoryId) || { name: "Chi tiêu", color: "#ef4444" };
    const wallet = (State.wallets || []).find((w) => w.id === tx.walletId) || { name: "Tiền mặt" };
    const isInc = tx.type === "income";
    const isTransfer = tx.type === "transfer";
    const coords = typeof resolveTransactionCoordinates === "function"
      ? resolveTransactionCoordinates(tx)
      : (tx.location?.lat && tx.location?.lng ? { lat: Number(tx.location.lat), lng: Number(tx.location.lng), address: tx.location.address || "" } : null);
    const fullAddr = (tx.location && tx.location.address) || (coords && coords.address) || "";
    const timeStr = tx.time ? String(tx.time).slice(0, 5) : "";
    const dateFmt = typeof formatDateWithWeekday === "function" ? formatDateWithWeekday(tx.date) : (tx.date || "");
    const tagLine = [cat.name, tx.note].filter(Boolean).join(" · ").slice(0, 34) || "Giao dịch";
    const amtColor = isTransfer ? "#c4b5fd" : isInc ? "#34d399" : "#fb7185";
    const amtText = `${isInc ? "+" : isTransfer ? "" : "-"}${fmtMoney(tx.amount)}`;

    // Top-right category pill
    const padX = 56;
    let curY = 76;
    ctx.font = "700 32px system-ui, -apple-system, sans-serif";
    const pillW = Math.min(W - padX * 2, ctx.measureText(tagLine).width + 64);
    const pillH = 66;
    drawRoundRectPath(ctx, W - padX - pillW, curY, pillW, pillH, 33);
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(tagLine, W - padX - 32, curY + pillH / 2 + 1);
    curY += pillH + 28;

    // Big Amount
    ctx.font = "900 84px system-ui, -apple-system, sans-serif";
    ctx.shadowColor = "rgba(0,0,0,0.65)";
    ctx.shadowBlur = 22;
    ctx.fillStyle = amtColor;
    ctx.fillText(amtText, W - padX, curY + 40);
    curY += 102;

    // Date & Time
    ctx.shadowBlur = 14;
    ctx.font = "700 30px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(timeStr ? `🕒 ${timeStr} · ${dateFmt}` : `🕒 ${dateFmt}`, W - padX, curY);
    curY += 46;

    // Address lines
    if (fullAddr) {
      const lines = wrapCanvasTextRight(ctx, fullAddr, 740);
      lines.forEach((ln, i) => {
        ctx.fillText(i === 0 ? `📍 ${ln}` : ln, W - padX, curY);
        curY += 40;
      });
    }
    ctx.fillText(`👛 ${wallet.name}`, W - padX, curY);
    ctx.shadowBlur = 0;

    // Bottom-left brand pill
    const bw = 316;
    const bh = 68;
    const bx = padX;
    const by = H - 72 - bh;
    drawRoundRectPath(ctx, bx, by, bw, bh, 34);
    ctx.fillStyle = "rgba(15, 23, 42, 0.80)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = "left";
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 30px system-ui, -apple-system, sans-serif";
    ctx.fillText("▮▮ FINMASTER", bx + 30, by + bh / 2 + 1);

    // Bottom-right Mini Map PIP card
    if (coords) {
      const pw = 290;
      const ph = 316;
      const px = W - padX - pw;
      const py = H - 64 - ph;
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 12;
      drawRoundRectPath(ctx, px, py, pw, ph, 44);
      ctx.fillStyle = "#e2e8f0";
      ctx.fill();
      ctx.restore();

      ctx.save();
      drawRoundRectPath(ctx, px, py, pw, ph, 44);
      ctx.clip();
      let drewTile = false;
      try {
        const z = 15;
        const { x, y, fx, fy } = latLngToTileXY(coords.lat, coords.lng, z);
        const tileUrl = `https://mt0.google.com/vt/lyrs=m&hl=vi&x=${x}&y=${y}&z=${z}`;
        const tImg = await loadImageSafe(tileUrl, "anonymous");
        if (tImg) {
          const scale = 1.6;
          const tw = 256 * scale;
          ctx.drawImage(tImg, px + pw / 2 - fx * tw, py + ph / 2 - fy * tw, tw, tw);
          drewTile = true;
        }
      } catch {}
      if (!drewTile) {
        // Clean stylized vector map fallback when offline or CORS-blocked
        ctx.fillStyle = "#e6eef0";
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(px - 20, py + 70); ctx.lineTo(px + pw + 20, py + 230);
        ctx.moveTo(px + 60, py - 10); ctx.lineTo(px + 180, py + ph + 10);
        ctx.moveTo(px - 10, py + 200); ctx.lineTo(px + pw + 10, py + 95);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(px + 145, py - 10); ctx.lineTo(px + 145, py + ph + 10);
        ctx.moveTo(px - 10, py + 140); ctx.lineTo(px + pw + 10, py + 140);
        ctx.stroke();
      }
      ctx.restore();

      // White border around PIP
      drawRoundRectPath(ctx, px, py, pw, ph, 44);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 8;
      ctx.stroke();

      // Center pin circle
      ctx.beginPath();
      ctx.arc(px + pw / 2, py + ph * 0.44, 34, 0, Math.PI * 2);
      ctx.fillStyle = cat.color || "#f97316";
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "800 28px system-ui, sans-serif";
      ctx.fillText("●", px + pw / 2, py + ph * 0.44 + 1);

      // Street label pill at bottom of PIP
      const lbl = `📍 ${shortStreetLabel(fullAddr)}`;
      drawRoundRectPath(ctx, px + 18, py + ph - 62, pw - 36, 46, 23);
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = "800 22px system-ui, -apple-system, sans-serif";
      ctx.fillText(lbl.slice(0, 18), px + pw / 2, py + ph - 38);
    }

    return canvas;
  }

  async function downloadStoryReceipt() {
    if (!_storyActiveTxId || typeof State === "undefined") return;
    const tx = (State.transactions || []).find((t) => t.id === _storyActiveTxId);
    if (!tx || !tx.receipt) return;
    const modal = document.getElementById("fmReceiptStoryModal");
    const includeHud = !modal?.classList?.contains("is-hud-hidden");
    try {
      const canvas = await renderStoryCanvas(tx, { fitMode: _storyFitMode, includeHud });
      if (!canvas) throw new Error("canvas unavailable");
      const dataUrl = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `finmaster-story-${tx.date || Date.now()}.png`;
      a.click();
      if (typeof showToast === "function") showToast(includeHud ? "Đã tải ảnh Story đầy đủ thông tin!" : "Đã tải ảnh hóa đơn!");
    } catch {
      // Fallback: raw image if canvas export blocked by browser security
      try {
        const a = document.createElement("a");
        a.href = tx.receipt;
        a.download = `finmaster-receipt-${tx.date || Date.now()}.png`;
        a.click();
        if (typeof showToast === "function") showToast("Đã lưu ảnh hóa đơn gốc!");
      } catch {
        if (typeof showToast === "function") showToast("Không thể tải ảnh tại trình duyệt này.", true);
      }
    }
  }

  function jumpFromStoryToMap() {
    const txId = _storyActiveTxId;
    closeReceiptStoryViewer();
    if (!txId) return;
    setTimeout(() => {
      if (typeof window.openTransactionInAppMap === "function") {
        window.openTransactionInAppMap(txId);
      }
    }, 80);
  }

  function openReceiptStoryViewer(txOrId) {
    const tx = typeof txOrId === "string"
      ? (State.transactions || []).find((t) => t.id === txOrId)
      : txOrId;
    if (!tx || !tx.receipt) {
      if (typeof showToast === "function") showToast("Giao dịch này chưa có ảnh đính kèm.");
      return false;
    }

    const modal = ensureStoryModal();
    destroyStoryPipMap();
    _storyActiveTxId = tx.id;

    const cat = (State.categories || []).find((c) => c.id === tx.categoryId) || { name: "Chi tiêu", icon: "tag", color: "#ef4444" };
    const wallet = (State.wallets || []).find((w) => w.id === tx.walletId) || { name: "Tiền mặt" };
    const isInc = tx.type === "income";
    const isTransfer = tx.type === "transfer";
    const coords = typeof resolveTransactionCoordinates === "function"
      ? resolveTransactionCoordinates(tx)
      : (tx.location?.lat && tx.location?.lng
          ? { lat: Number(tx.location.lat), lng: Number(tx.location.lng), address: tx.location.address || "" }
          : null);
    const fullAddr = (tx.location && tx.location.address) || (coords && coords.address) || "";
    const timeStr = tx.time
      ? String(tx.time).slice(0, 5)
      : (Number.isFinite(Number(tx.createdAt)) && Number(tx.createdAt) > 100000
          ? `${String(new Date(Number(tx.createdAt)).getHours()).padStart(2, "0")}:${String(new Date(Number(tx.createdAt)).getMinutes()).padStart(2, "0")}`
          : "");
    const dateFmt = typeof formatDateWithWeekday === "function" ? formatDateWithWeekday(tx.date) : (tx.date || "");
    const tagLine = [cat.name, tx.note].filter(Boolean).join(" · ").slice(0, 34);
    const amtColor = isTransfer ? "#c4b5fd" : isInc ? "#34d399" : "#fb7185";
    const amtText = `${isInc ? "+" : isTransfer ? "" : "-"}${fmtMoney(tx.amount)}`;

    modal.innerHTML = `
      <div class="fm-story-stage" onclick="FinMasterReceiptStory.cycleFitMode()">
        <img class="fm-story-backdrop" src="${escHtml(tx.receipt)}" alt="" aria-hidden="true" />
        <img class="fm-story-photo" src="${escHtml(tx.receipt)}" alt="Ảnh chi tiêu" />
        <div class="fm-story-scrim-top"></div>
        <div class="fm-story-scrim-bot"></div>
        <div class="fm-story-fit-badge" id="fmStoryFitBadge">📐 Tỷ lệ gốc (1/3)</div>

        <div class="fm-story-hud">
          <div class="fm-story-top-row">
            <div class="fm-story-ctrl-group">
              <button type="button" class="fm-story-glass-btn" id="fmStoryEyeBtn" onclick="event.stopPropagation();FinMasterReceiptStory.toggleHud()" title="Ẩn/hiện thông tin">
                <i data-lucide="eye" style="width:17px;height:17px;"></i>
              </button>
              <button type="button" class="fm-story-glass-btn" id="fmStoryFitBtn" onclick="event.stopPropagation();FinMasterReceiptStory.cycleFitMode()" title="Đổi tỷ lệ ảnh (1/3)">
                <i data-lucide="maximize" style="width:16px;height:16px;"></i>
              </button>
              <button type="button" class="fm-story-glass-btn" id="fmStoryDlBtn" onclick="event.stopPropagation();FinMasterReceiptStory.download()" title="Tải ảnh Story đầy đủ">
                <i data-lucide="download" style="width:17px;height:17px;"></i>
              </button>
              <button type="button" class="fm-story-glass-btn" id="fmStoryCloseBtn" onclick="event.stopPropagation();FinMasterReceiptStory.close()" title="Đóng">
                <i data-lucide="x" style="width:18px;height:18px;"></i>
              </button>
            </div>

            <div class="fm-story-info-stack">
              <div class="fm-story-cat-pill">
                <i data-lucide="${escHtml(cat.icon || "tag")}" style="width:12px;height:12px;"></i>
                <span>${escHtml(tagLine || "Giao dịch")}</span>
              </div>
              <div class="fm-story-amount" style="color:${amtColor};">${escHtml(amtText)}</div>
              <div class="fm-story-meta-line">
                <i data-lucide="clock" style="width:12px;height:12px;"></i>
                <span>${escHtml(timeStr ? `${timeStr} · ${dateFmt}` : dateFmt)}</span>
              </div>
              ${fullAddr ? `<div class="fm-story-meta-line fm-story-addr">
                <i data-lucide="map-pin" style="width:12px;height:12px;color:#fb7185;flex-shrink:0;"></i>
                <span>${escHtml(fullAddr)}</span>
              </div>` : ""}
              <div class="fm-story-meta-line">
                <i data-lucide="wallet" style="width:12px;height:12px;"></i>
                <span>${escHtml(wallet.name)}</span>
              </div>
            </div>
          </div>

          <div class="fm-story-bottom-row">
            <div class="fm-story-brand-pill">
              <i data-lucide="bar-chart-3" style="width:13px;height:13px;"></i>
              <span>FINMASTER</span>
            </div>
            ${coords ? `
              <button type="button" class="fm-story-pip-card" id="fmStoryPipBtn" onclick="event.stopPropagation();FinMasterReceiptStory.jumpToMap()" title="Mở trong bản đồ">
                <div class="fm-story-pip-map" id="fmStoryPipMap"></div>
                <div class="fm-story-pip-center-badge" style="background:${escHtml(cat.color || "#f97316")};">
                  <i data-lucide="${escHtml(cat.icon || "map-pin")}" style="width:13px;height:13px;color:#fff;"></i>
                </div>
                <div class="fm-story-pip-label">
                  <span style="color:#ef4444;">📍</span>
                  <span>${escHtml(shortStreetLabel(fullAddr))}</span>
                </div>
              </button>
            ` : ""}
          </div>
        </div>
      </div>
    `;

    modal.classList.remove("is-hud-hidden");
    applyStoryFitMode("contain", false);
    requestAnimationFrame(() => modal.classList.add("active"));
    if (typeof refreshIcons === "function") {
      try { refreshIcons(modal); } catch {}
    } else if (window.lucide?.createIcons) {
      try { window.lucide.createIcons(); } catch {}
    }

    if (coords && typeof L !== "undefined") {
      setTimeout(() => {
        const host = document.getElementById("fmStoryPipMap");
        if (!host || !modal.classList.contains("active")) return;
        const m = L.map(host, {
          zoomControl: false,
          attributionControl: false,
          dragging: false,
          touchZoom: false,
          scrollWheelZoom: false,
          doubleClickZoom: false,
          boxZoom: false,
          keyboard: false,
        }).setView([coords.lat, coords.lng], 15);
        L.tileLayer("https://mt{s}.google.com/vt/lyrs=m&hl=vi&x={x}&y={y}&z={z}", {
          subdomains: ["0", "1", "2", "3"],
          maxZoom: 20,
          detectRetina: Boolean(window.FinMasterGfx?.getMapRetina?.()),
        }).addTo(m);
        _storyPipMap = m;
        setTimeout(() => { try { m.invalidateSize(); } catch {} }, 120);
      }, 90);
    }
    return true;
  }

  /* ------------------------------------------------------------------------
     PART 2: PROCEDURAL OFFLINE TRAVEL MUSIC (Web Audio API — zero MP3 needed)
     ------------------------------------------------------------------------ */
  function startJourneyMusic() {
    if (!isMusicEnabled()) return;
    stopJourneyMusic();
    const AudioCtor = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
    if (!AudioCtor) return;
    try {
      _audioCtx = _audioCtx || new AudioCtor();
      if (_audioCtx.state === "suspended") _audioCtx.resume().catch(() => {});
      _audioGain = _audioCtx.createGain();
      _audioGain.gain.value = 0.08;
      _audioGain.connect(_audioCtx.destination);
      // Warm major pentatonic travel riff (C4, D4, E4, G4, A4, C5, D5, E5)
      const melody = [261.63, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 293.66, 392.0, 440.0, 587.33, 523.25, 392.0, 329.63, 261.63];
      const bass = [130.81, 130.81, 164.81, 164.81, 146.83, 146.83, 196.0, 196.0];
      _musicBeat = 0;

      const playTick = () => {
        if (!_audioCtx || !_audioGain || !_journeyPlaying || !isMusicEnabled()) return;
        const now = _audioCtx.currentTime;
        const f = melody[_musicBeat % melody.length];
        const osc = _audioCtx.createOscillator();
        const g = _audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.28, now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.connect(g);
        g.connect(_audioGain);
        osc.start(now);
        osc.stop(now + 0.36);

        if (_musicBeat % 2 === 0) {
          const bOsc = _audioCtx.createOscillator();
          const bG = _audioCtx.createGain();
          bOsc.type = "sine";
          bOsc.frequency.setValueAtTime(bass[Math.floor(_musicBeat / 2) % bass.length], now);
          bG.gain.setValueAtTime(0.001, now);
          bG.gain.exponentialRampToValueAtTime(0.22, now + 0.06);
          bG.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
          bOsc.connect(bG);
          bG.connect(_audioGain);
          bOsc.start(now);
          bOsc.stop(now + 0.68);
        }
        _musicBeat++;
      };
      playTick();
      _musicTimer = setInterval(playTick, 360);
    } catch {}
  }

  function stopJourneyMusic() {
    if (_musicTimer) {
      clearInterval(_musicTimer);
      _musicTimer = null;
    }
    try {
      if (_audioGain && _audioCtx) {
        _audioGain.gain.setTargetAtTime(0.0001, _audioCtx.currentTime, 0.04);
      }
    } catch {}
  }

  /* ------------------------------------------------------------------------
     PART 3: MAP DISPLAY MODES (PINS / PHOTOS / JOURNEY)
     ------------------------------------------------------------------------ */
  function buildScooterSvg() {
    return `<svg viewBox="0 0 64 52" width="46" height="38" class="fm-scooter-svg">
      <ellipse cx="32" cy="46" rx="22" ry="4" fill="rgba(0,0,0,0.22)"/>
      <circle cx="16" cy="39" r="7.5" fill="#1e293b"/><circle cx="16" cy="39" r="3" fill="#cbd5e1"/>
      <circle cx="48" cy="39" r="7.5" fill="#1e293b"/><circle cx="48" cy="39" r="3" fill="#cbd5e1"/>
      <path d="M12 31 H36 L44 20 H50 L46 39 H20 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
      <rect x="14" y="24" width="18" height="6" rx="3" fill="#f97316"/>
      <path d="M40 12 L49 12 L45 25" stroke="#334155" stroke-width="3.2" stroke-linecap="round" fill="none"/>
      <circle cx="51" cy="21" r="3" fill="#fde047"/>
      <circle cx="29" cy="11" r="5.5" fill="#fed7aa" stroke="#334155" stroke-width="1.2"/>
      <path d="M23 11 Q29 3 35 11 Z" fill="#10b981"/>
      <path d="M29 17 L24 25 L38 19" stroke="#0f766e" stroke-width="3.2" stroke-linecap="round" fill="none"/>
    </svg>`;
  }

  function buildTravelerHtml(facingLeft = false) {
    const mode = getAvatarMode();
    if (mode === "pet" && typeof window.renderPixelPalSvg === "function") {
      const cfg = typeof window.getPixelPalConfig === "function" ? window.getPixelPalConfig() : { petId: "cat" };
      const mood = typeof computePixelPalStatus === "function" ? (computePixelPalStatus()?.mood || "chill") : "chill";
      return `<div class="fm-journey-traveler is-pet ${facingLeft ? "is-flip" : ""}">
        <div class="fm-jt-pet-badge">${window.renderPixelPalSvg(cfg.petId || "cat", mood)}</div>
      </div>`;
    }
    return `<div class="fm-journey-traveler is-vehicle ${facingLeft ? "is-flip" : ""}">${buildScooterSvg()}</div>`;
  }

  function ensureJourneyLayer() {
    if (typeof spendingMap === "undefined" || !spendingMap || typeof L === "undefined") return null;
    if (!_journeyLayer || !spendingMap.hasLayer(_journeyLayer)) {
      _journeyLayer = L.layerGroup().addTo(spendingMap);
    }
    return _journeyLayer;
  }

  function clearJourneyLayer() {
    stopJourneyPlayback();
    if (_journeyLayer) {
      try { _journeyLayer.clearLayers(); } catch {}
    }
    _journeyTravelerMarker = null;
    _journeyStops = [];
    document.getElementById("mapJourneyPlayerDock")?.classList.remove("is-visible");
    if (typeof document !== "undefined") document.body.classList.remove("is-map-journey-mode");
  }

  function renderPhotoPins(locatedTxs) {
    clearJourneyLayer();
    if (typeof spendingMap === "undefined" || !spendingMap || typeof mapMarkersLayer === "undefined" || !mapMarkersLayer) return;
    mapMarkersLayer.clearLayers();

    locatedTxs.forEach(({ tx, coords }, idx) => {
      const cat = (State.categories || []).find((c) => c.id === tx.categoryId) || { name: "Khác", icon: "tag", color: "#10b981" };
      const isInc = tx.type === "income";
      const amtBadge = `${isInc ? "+" : "-"}${shortAmt(tx.amount)}`;
      const hasPhoto = Boolean(tx.receipt);
      const html = hasPhoto
        ? `<div class="fm-photo-pin" style="--pin-delay:${Math.min(260, idx * 24)}ms;">
            <div class="fm-photo-pin-frame" style="border-color:${escHtml(cat.color || "#10b981")};">
              <img src="${escHtml(tx.receipt)}" alt="" />
            </div>
            <span class="fm-photo-pin-amt ${isInc ? "is-inc" : "is-exp"}">${escHtml(amtBadge)}</span>
          </div>`
        : `<div class="fm-photo-pin is-fallback" style="--pin-delay:${Math.min(260, idx * 24)}ms;">
            <div class="fm-photo-pin-frame is-icon" style="background:${escHtml(cat.color || "#10b981")};border-color:#fff;">
              <i data-lucide="${escHtml(cat.icon || "camera")}" style="width:18px;height:18px;color:#fff;"></i>
            </div>
            <span class="fm-photo-pin-amt ${isInc ? "is-inc" : "is-exp"}">${escHtml(amtBadge)}</span>
          </div>`;
      const icon = L.divIcon({
        className: "fm-photo-pin-wrap",
        html,
        iconSize: [54, 62],
        iconAnchor: [27, 58],
      });
      const marker = L.marker([coords.lat, coords.lng], { icon, zIndexOffset: hasPhoto ? 600 : 260 });
      marker.on("click", (e) => {
        if (e?.originalEvent) e.originalEvent.stopPropagation();
        if (hasPhoto) openReceiptStoryViewer(tx);
        else if (typeof window.selectMapClusterById === "function") window.selectMapClusterById(tx.id);
      });
      mapMarkersLayer.addLayer(marker);
    });
    if (window.lucide?.createIcons) {
      try { window.lucide.createIcons(); } catch {}
    }
  }

  function ensureJourneyPlayerDock() {
    const mapScreen = document.getElementById("screen-map");
    if (!mapScreen) return null;
    let dock = document.getElementById("mapJourneyPlayerDock");
    if (dock) return dock;
    dock = document.createElement("div");
    dock.id = "mapJourneyPlayerDock";
    dock.className = "fm-journey-dock";
    dock.innerHTML = `
      <div class="fm-jd-top">
        <div class="fm-jd-stop-info" id="fmJdStopInfo">Chưa có điểm hành trình</div>
        <div class="fm-jd-pills">
          <button type="button" class="fm-jd-pill" id="fmJdAvatarBtn" onclick="FinMasterMapJourney.toggleAvatar()" title="Đổi Xe / Linh thú">🛵 Xe</button>
          <button type="button" class="fm-jd-pill" id="fmJdMusicBtn" onclick="FinMasterMapJourney.toggleMusic()" title="Bật/tắt nhạc hành trình">♪ Nhạc</button>
        </div>
      </div>
      <div class="fm-jd-progress-track"><div class="fm-jd-progress-fill" id="fmJdProgFill"></div></div>
      <div class="fm-jd-controls">
        <button type="button" class="fm-jd-btn is-pri" id="fmJdPlayBtn" onclick="FinMasterMapJourney.togglePlay()">▶ Chạy</button>
        <button type="button" class="fm-jd-btn" onclick="FinMasterMapJourney.restart()" title="Chạy lại từ đầu">↻</button>
        <button type="button" class="fm-jd-btn" id="fmJdSpeedBtn" onclick="FinMasterMapJourney.cycleSpeed()">1×</button>
        <button type="button" class="fm-jd-btn" onclick="FinMasterMapJourney.setDisplayMode('pins')" title="Về chế độ Điểm">Thoát</button>
      </div>
    `;
    mapScreen.appendChild(dock);
    return dock;
  }

  function syncJourneyDockUi() {
    const av = getAvatarMode();
    const avBtn = document.getElementById("fmJdAvatarBtn");
    if (avBtn) {
      const cfg = typeof window.getPixelPalConfig === "function" ? window.getPixelPalConfig() : { petId: "cat" };
      avBtn.textContent = av === "pet" ? `🐾 ${cfg.petId === "cat" ? "Mèo" : cfg.petId === "dog" ? "Cún" : cfg.petId === "capybara" ? "Capy" : "Thú"}` : "🛵 Xe";
    }
    const mBtn = document.getElementById("fmJdMusicBtn");
    if (mBtn) {
      const on = isMusicEnabled();
      mBtn.textContent = on ? "♪ Nhạc" : "🔇 Tắt";
      mBtn.classList.toggle("is-muted", !on);
    }
    const pBtn = document.getElementById("fmJdPlayBtn");
    if (pBtn) pBtn.textContent = _journeyPlaying ? "⏸ Tạm dừng" : "▶ Chạy";
    const sBtn = document.getElementById("fmJdSpeedBtn");
    if (sBtn) sBtn.textContent = `${_journeySpeed}×`;
  }

  function updateTravelerAtProgress(prog) {
    if (!_journeyStops.length || !_journeyTravelerMarker) return;
    const maxSeg = Math.max(0, _journeyStops.length - 1);
    const clamped = Math.max(0, Math.min(maxSeg, prog));
    const idx = Math.min(Math.floor(clamped), Math.max(0, maxSeg - 1));
    const frac = maxSeg === 0 ? 0 : clamped - idx;
    const a = _journeyStops[idx];
    const b = _journeyStops[Math.min(idx + 1, _journeyStops.length - 1)];
    const lat = a.coords.lat + (b.coords.lat - a.coords.lat) * frac;
    const lng = a.coords.lng + (b.coords.lng - a.coords.lng) * frac;
    const facingLeft = b.coords.lng < a.coords.lng;

    _journeyTravelerMarker.setLatLng([lat, lng]);
    const el = _journeyTravelerMarker.getElement();
    if (el) {
      const t = el.querySelector(".fm-journey-traveler");
      if (t) t.classList.toggle("is-flip", facingLeft);
    }
    if (typeof spendingMap !== "undefined" && spendingMap && _journeyPlaying) {
      spendingMap.panTo([lat, lng], { animate: false });
    }

    const fill = document.getElementById("fmJdProgFill");
    if (fill) {
      const pct = maxSeg === 0 ? 100 : Math.round((clamped / maxSeg) * 100);
      fill.style.transform = `scaleX(${Math.max(0.02, pct / 100)})`;
    }

    const nearestIdx = Math.round(clamped);
    if (nearestIdx !== _journeyLastStopIdx) {
      _journeyLastStopIdx = nearestIdx;
      const st = _journeyStops[nearestIdx];
      const info = document.getElementById("fmJdStopInfo");
      if (info && st) {
        const cat = (State.categories || []).find((c) => c.id === st.tx.categoryId)?.name || "Chi tiêu";
        const addr = st.coords.address ? ` · ${shortStreetLabel(st.coords.address)}` : "";
        info.textContent = `#${nearestIdx + 1}/${_journeyStops.length} · ${st.tx.type === "income" ? "+" : "-"}${shortAmt(st.tx.amount)} · ${st.tx.note || cat}${addr}`;
      }
    }
  }

  function stepJourneyFrame(ts) {
    if (!_journeyPlaying) return;
    if (!_journeyLastTs) _journeyLastTs = ts;
    const dtSec = Math.min(0.1, (ts - _journeyLastTs) / 1000);
    _journeyLastTs = ts;
    _journeyProgress += dtSec * 0.42 * _journeySpeed;
    const maxSeg = Math.max(0, _journeyStops.length - 1);
    if (_journeyProgress >= maxSeg) {
      _journeyProgress = maxSeg;
      updateTravelerAtProgress(_journeyProgress);
      stopJourneyPlayback();
      return;
    }
    updateTravelerAtProgress(_journeyProgress);
    _journeyRaf = requestAnimationFrame(stepJourneyFrame);
  }

  function startJourneyPlayback() {
    if (_journeyStops.length < 2) {
      if (typeof showToast === "function") showToast("Cần ít nhất 2 điểm chi tiêu có vị trí để chạy hành trình!");
      return;
    }
    if (_journeyProgress >= _journeyStops.length - 1) _journeyProgress = 0;
    _journeyPlaying = true;
    _journeyLastTs = 0;
    syncJourneyDockUi();
    startJourneyMusic();
    _journeyRaf = requestAnimationFrame(stepJourneyFrame);
  }

  function stopJourneyPlayback() {
    _journeyPlaying = false;
    if (_journeyRaf) {
      cancelAnimationFrame(_journeyRaf);
      _journeyRaf = null;
    }
    stopJourneyMusic();
    syncJourneyDockUi();
  }

  function renderJourneyMode(locatedTxs, autoFit = true) {
    clearJourneyLayer();
    if (typeof spendingMap === "undefined" || !spendingMap || typeof L === "undefined") return;
    if (typeof mapMarkersLayer !== "undefined" && mapMarkersLayer) mapMarkersLayer.clearLayers();
    const layer = ensureJourneyLayer();
    const dock = ensureJourneyPlayerDock();
    if (!layer) return;

    const ordered = locatedTxs
      .slice()
      .sort((a, b) => {
        const ka = `${a.tx.date || ""}T${a.tx.time || "00:00"}:${String(a.tx.createdAt || 0)}`;
        const kb = `${b.tx.date || ""}T${b.tx.time || "00:00"}:${String(b.tx.createdAt || 0)}`;
        return ka.localeCompare(kb);
      });
    _journeyStops = ordered;
    _journeyProgress = 0;
    _journeyLastStopIdx = -1;

    if (dock) {
      dock.classList.add("is-visible");
      if (typeof document !== "undefined") document.body.classList.add("is-map-journey-mode");
      syncJourneyDockUi();
    }
    if (!ordered.length) {
      const info = document.getElementById("fmJdStopInfo");
      if (info) info.textContent = "Chưa có điểm chi tiêu có tọa độ trong bộ lọc này";
      return;
    }

    const latlngs = ordered.map((x) => [x.coords.lat, x.coords.lng]);
    if (latlngs.length >= 2) {
      L.polyline(latlngs, {
        color: "#0f766e",
        weight: 6,
        opacity: 0.28,
        lineCap: "round",
        lineJoin: "round",
      }).addTo(layer);
      L.polyline(latlngs, {
        color: "#10b981",
        weight: 3.5,
        opacity: 0.96,
        dashArray: "9 7",
        className: "fm-journey-route-line",
        lineCap: "round",
        lineJoin: "round",
      }).addTo(layer);
    }

    ordered.forEach((st, idx) => {
      const isStart = idx === 0;
      const isEnd = idx === ordered.length - 1;
      const cls = isStart ? "is-start" : isEnd ? "is-end" : "";
      const icon = L.divIcon({
        className: "fm-jstop-wrap",
        html: `<div class="fm-jstop-badge ${cls}">${idx + 1}</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });
      const mk = L.marker([st.coords.lat, st.coords.lng], { icon, zIndexOffset: 420 + idx });
      mk.on("click", (e) => {
        if (e?.originalEvent) e.originalEvent.stopPropagation();
        if (st.tx.receipt) openReceiptStoryViewer(st.tx);
        else if (typeof window.selectMapClusterById === "function") window.selectMapClusterById(st.tx.id);
      });
      mk.addTo(layer);
    });

    const first = ordered[0];
    const travIcon = L.divIcon({
      className: "fm-jtrav-wrap",
      html: buildTravelerHtml(false),
      iconSize: [48, 48],
      iconAnchor: [24, 34],
    });
    _journeyTravelerMarker = L.marker([first.coords.lat, first.coords.lng], { icon: travIcon, zIndexOffset: 1200 }).addTo(layer);
    updateTravelerAtProgress(0);

    if (autoFit && latlngs.length >= 2) {
      if (typeof window.suppressMapAutoAreaSearch === "function") window.suppressMapAutoAreaSearch(900);
      spendingMap.fitBounds(latlngs, { paddingTopLeft: [40, 148], paddingBottomRight: [40, 220], maxZoom: 16, animate: true });
    } else if (autoFit && latlngs.length === 1) {
      spendingMap.setView(latlngs[0], 16);
    }
  }

  function syncDisplayModeButtons(mode) {
    document.querySelectorAll("[data-mdisplay]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mdisplay === mode);
    });
  }

  function setDisplayMode(mode) {
    const clean = ["pins", "photos", "journey"].includes(mode) ? mode : "pins";
    if (typeof State !== "undefined") State.mapDisplayMode = clean;
    writeStore(MODE_KEY, clean);
    syncDisplayModeButtons(clean);
    if (clean !== "journey") clearJourneyLayer();
    document.getElementById("mapLayersPopover")?.classList.add("hidden");
    if (typeof renderSpendingMapScreen === "function") {
      renderSpendingMapScreen({ autoFit: true });
    }
    if (clean === "journey" && _journeyStops.length >= 2) {
      setTimeout(() => startJourneyPlayback(), 380);
    }
  }

  function togglePlay() {
    if (_journeyPlaying) stopJourneyPlayback();
    else startJourneyPlayback();
  }

  function restart() {
    _journeyProgress = 0;
    _journeyLastStopIdx = -1;
    updateTravelerAtProgress(0);
    startJourneyPlayback();
  }

  function cycleSpeed() {
    _journeySpeed = _journeySpeed === 1 ? 2 : _journeySpeed === 2 ? 3 : 1;
    syncJourneyDockUi();
  }

  function toggleAvatar() {
    const next = getAvatarMode() === "vehicle" ? "pet" : "vehicle";
    writeStore(AVATAR_KEY, next);
    if (_journeyTravelerMarker) {
      const icon = L.divIcon({
        className: "fm-jtrav-wrap",
        html: buildTravelerHtml(false),
        iconSize: [48, 48],
        iconAnchor: [24, 34],
      });
      _journeyTravelerMarker.setIcon(icon);
    }
    syncJourneyDockUi();
  }

  function toggleMusic() {
    const next = isMusicEnabled() ? "off" : "on";
    writeStore(MUSIC_KEY, next);
    if (next === "off") stopJourneyMusic();
    else if (_journeyPlaying) startJourneyMusic();
    syncJourneyDockUi();
  }

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopJourneyMusic();
    });
  }

  window.openReceiptStoryViewer = openReceiptStoryViewer;
  window.setMapDisplayMode = setDisplayMode;
  window.FinMasterReceiptStory = {
    open: openReceiptStoryViewer,
    close: closeReceiptStoryViewer,
    toggleHud: toggleStoryHud,
    cycleFitMode: cycleStoryFitMode,
    applyFitMode: applyStoryFitMode,
    getFitMode: () => _storyFitMode,
    renderStoryCanvas,
    download: downloadStoryReceipt,
    jumpToMap: jumpFromStoryToMap,
  };
  window.FinMasterMapJourney = {
    getDisplayMode,
    getAvatarMode,
    isMusicEnabled,
    setDisplayMode,
    syncDisplayModeButtons,
    renderPhotoPins,
    renderJourneyMode,
    clearJourneyLayer,
    startJourneyPlayback,
    stopJourneyPlayback,
    togglePlay,
    restart,
    cycleSpeed,
    toggleAvatar,
    toggleMusic,
    getStopsCount: () => _journeyStops.length,
    isPlaying: () => _journeyPlaying,
  };
})();
