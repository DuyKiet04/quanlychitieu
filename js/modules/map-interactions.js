function flyToMapPointAboveSheet(lat, lng, targetZoom = 15, opts = {}) {
  if (!spendingMap) return;
  if (typeof window.suppressMapAutoAreaSearch === "function") window.suppressMapAutoAreaSearch(1100);
  const zoom = Math.min(18, Math.max(5, Number(targetZoom) || 15));
  const duration = opts.duration != null ? opts.duration : 0.48;
  const layersPopover = document.getElementById("mapLayersPopover");
  if (layersPopover) layersPopover.classList.add("hidden");

  const exploreSheet = document.getElementById("mapExploreSheet");
  const curDetent = exploreSheet?.dataset?.sheetDetent || "peek";
  const targetDetent = curDetent === "full" ? "mid" : curDetent;
  const defaultOffsetY = targetDetent === "mid" ? 132 : 96;
  const offsetY = Number.isFinite(Number(opts.offsetY)) ? Number(opts.offsetY) : defaultOffsetY;
  const reducedMotion = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shouldAnimate = opts.animate !== false && !reducedMotion;

  try {
    if (typeof spendingMap.project === "function" && typeof spendingMap.unproject === "function") {
      const targetPt = spendingMap.project([lat, lng], zoom);
      const offsetCenter = spendingMap.unproject([targetPt.x, targetPt.y + offsetY], zoom);
      if (shouldAnimate) {
        spendingMap.flyTo(offsetCenter, zoom, { duration });
      } else {
        spendingMap.setView(offsetCenter, zoom, { animate: false });
      }
      return;
    }
  } catch {}
  if (shouldAnimate) {
    spendingMap.flyTo([lat, lng], zoom, { duration });
  } else {
    spendingMap.setView([lat, lng], zoom, { animate: false });
  }
}
window.flyToMapPointAboveSheet = flyToMapPointAboveSheet;

function selectClusterOnMap(cluster) {
  if (!cluster || !cluster.txs || cluster.txs.length === 0) return;
  const firstTx = cluster.txs[0];
  State.mapSelectedTxId = firstTx.id;

  // Highlight pin & raise active marker z-index above neighbors
  document.querySelectorAll(".luxury-map-pin").forEach((p) => p.classList.remove("active"));
  const pinEl = document.getElementById(
    cluster.txs.length > 1 ? `mapPinCluster_${firstTx.id}` : `mapPin_${firstTx.id}`,
  );
  if (pinEl) pinEl.classList.add("active");
  if (mapMarkersLayer && typeof mapMarkersLayer.eachLayer === "function") {
    mapMarkersLayer.eachLayer((layer) => {
      if (typeof layer.getLatLng === "function" && typeof layer.setZIndexOffset === "function") {
        const ll = layer.getLatLng();
        const isHit = Math.abs(ll.lat - cluster.lat) < 0.0002 && Math.abs(ll.lng - cluster.lng) < 0.0002;
        layer.setZIndexOffset(isHit ? 1000 : 100);
      }
    });
  }

  const exploreSheet = document.getElementById("mapExploreSheet");
  const curDetent = exploreSheet?.dataset?.sheetDetent || "peek";
  const targetDetent = curDetent === "full" ? "mid" : curDetent;

  if (spendingMap) {
    const targetZoom = Math.max(spendingMap.getZoom(), 15);
    flyToMapPointAboveSheet(cluster.lat, cluster.lng, targetZoom, {
      duration: 0.48,
      offsetY: targetDetent === "mid" ? 136 : 102,
    });
  }

  renderSelectedTxCard(cluster);

  if (exploreSheet) {
    if (curDetent === "full" && typeof exploreSheet._snapToDetent === "function") {
      exploreSheet._snapToDetent("mid");
    } else {
      const sheetH =
        targetDetent === "mid"
          ? Math.round((window.innerHeight || 844) * 0.48)
          : Math.round(exploreSheet.offsetHeight || 158);
      if (typeof window.syncMapFloatingWithSheet === "function") {
        window.syncMapFloatingWithSheet(sheetH, null, false);
      }
    }
  }
}

window.selectMapClusterById = function (txId) {
  const tx = State.transactions.find((t) => t.id === txId);
  if (!tx) return;
  const activeCluster =
    typeof _lastMapClusters !== "undefined" && Array.isArray(_lastMapClusters)
      ? _lastMapClusters.find((c) => c.txs.some((t) => t.id === txId))
      : null;
  if (activeCluster) {
    selectClusterOnMap(activeCluster);
    return;
  }
  const coords = resolveTransactionCoordinates(tx);
  if (!coords) return;
  selectClusterOnMap({ lat: coords.lat, lng: coords.lng, address: coords.address, txs: [tx] });
};

function computePlaceHistoryStats(cluster) {
  if (!cluster || cluster.lat == null || cluster.lng == null) {
    return { visitCount: 0, totalSpent: 0, avgSpent: 0, deltaPct: null, topCatId: "", topNote: "" };
  }
  const addrNorm = String(cluster.address || "").toLowerCase().trim();
  const matched = [];
  const catCount = new Map();
  const noteCount = new Map();

  (State.transactions || []).forEach((tx) => {
    const coords = typeof resolveTransactionCoordinates === "function" ? resolveTransactionCoordinates(tx) : null;
    if (!coords) return;
    const dist = typeof getDistanceKm === "function" ? getDistanceKm(cluster.lat, cluster.lng, coords.lat, coords.lng) : 999;
    const sameAddr = addrNorm && coords.address && coords.address.toLowerCase().trim() === addrNorm;
    if (dist <= 0.08 || sameAddr) {
      matched.push(tx);
      if (tx.categoryId) catCount.set(tx.categoryId, (catCount.get(tx.categoryId) || 0) + 1);
      if (tx.note) noteCount.set(tx.note, (noteCount.get(tx.note) || 0) + 1);
    }
  });

  const now = new Date();
  const curMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;

  let totalSpent = 0;
  let expCount = 0;
  let curMonthExp = 0;
  let prevMonthExp = 0;
  matched.forEach((tx) => {
    if (tx.type !== "expense") return;
    const amt = Number(tx.amount) || 0;
    totalSpent += amt;
    expCount++;
    if (String(tx.date || "").startsWith(curMonth)) curMonthExp += amt;
    else if (String(tx.date || "").startsWith(prevMonth)) prevMonthExp += amt;
  });

  const avgSpent = expCount > 0 ? Math.round(totalSpent / expCount) : 0;
  const deltaPct = prevMonthExp > 0 ? Math.round(((curMonthExp - prevMonthExp) / prevMonthExp) * 100) : null;
  const topCatId = [...catCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || cluster.txs?.[0]?.categoryId || "";
  const topNote = [...noteCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || cluster.txs?.[0]?.note || "";
  return { visitCount: matched.length, totalSpent, avgSpent, curMonthExp, prevMonthExp, deltaPct, topCatId, topNote };
}
window.computePlaceHistoryStats = computePlaceHistoryStats;

function buildPlaceInsightHtml(stats) {
  if (!stats || stats.visitCount <= 0) return "";
  const deltaHtml = stats.deltaPct !== null
    ? `<span class="mpib-badge ${stats.deltaPct > 0 ? "up" : "down"}">${stats.deltaPct > 0 ? `+${stats.deltaPct}%` : `${stats.deltaPct}%`} vs T.trước</span>`
    : `<span class="mpib-badge neutral">${stats.visitCount} lần ghé</span>`;
  return `
    <div class="map-place-insight-bar">
      <div class="mpib-left">
        <span>✨ Lịch sử: <strong>${stats.visitCount}</strong> lượt</span>
        ${stats.avgSpent > 0 ? `<span>· TB <strong>${formatShortK(stats.avgSpent)}</strong>/lần</span>` : ""}
      </div>
      ${deltaHtml}
    </div>
  `;
}

/**
 * Render Modern Selected Transaction Bottom Card (Image 3)
 */
function renderSelectedTxCard(cluster) {
  const card = document.getElementById("mapSelectedTxCard");
  const content = document.getElementById("mapSelectedTxCardContent");
  if (!card || !content) return;

  const dock = document.getElementById("mapBottomDock");
  if (!cluster || !cluster.txs || cluster.txs.length === 0) {
    card.classList.add("hidden");
    card.classList.remove("is-expanded", "is-dragging");
    dock?.classList.remove("is-card-expanded");
    card.style.display = "none";
    card.style.transform = "";
    card.style.opacity = "";
    card.style.maxHeight = "";
    return;
  }

  card.classList.remove("hidden", "is-expanded", "is-dragging");
  dock?.classList.remove("is-card-expanded");
  card.style.display = "block";
  card.style.transform = "translate3d(0, 0, 0)";
  card.style.opacity = "1";
  card.style.maxHeight = "";
  card.style.transition = "";
  card.scrollTop = 0;

  const isCluster = cluster.txs.length > 1;
  const firstTx = cluster.txs[0];

  if (!isCluster) {
    // -------------------------------------------------------------------------
    // SINGLE TRANSACTION CARD (GỌN GÀNG, KHÔNG DÙNG NÚT X, KÉO VUỐT ĐỂ ĐÓNG)
    // -------------------------------------------------------------------------
    const cat = State.categories.find((c) => c.id === firstTx.categoryId) || {
      name: "Khác",
      icon: "tag",
      color: "#10B981",
    };
    const isInc = firstTx.type === "income";
    const catColor = cat.color || (isInc ? "#10B981" : "#EF4444");
    const wallet = State.wallets.find((w) => w.id === firstTx.walletId) || { name: "Tiền mặt" };

    const receiptHtml = firstTx.receipt ? `
      <div class="map-slide-photo-wrap" onclick="openMapReceiptLightbox('${firstTx.id}')">
        <img src="${firstTx.receipt}" class="map-slide-photo" alt="Hóa đơn" />
      </div>
    ` : "";

    let distStr = "";
    if (State.userGpsCoords && typeof getDistanceKm === "function") {
      const km = getDistanceKm(State.userGpsCoords.lat, State.userGpsCoords.lng, cluster.lat, cluster.lng);
      distStr = km < 1 ? ` · Cách ${Math.round(km * 1000)}m` : ` · Cách ${km.toFixed(1)}km`;
    }

    const placeStats = computePlaceHistoryStats(cluster);
    const placeInsightHtml = buildPlaceInsightHtml(placeStats);
    const quickAddrEnc = encodeURIComponent(cluster.address || "");
    const quickCatEnc = encodeURIComponent(placeStats.topCatId || firstTx.categoryId || "");
    const quickNoteEnc = encodeURIComponent(placeStats.topNote || firstTx.note || "");

    content.innerHTML = `
      <div class="map-card-header">
        <div class="map-card-cat-wrap">
          <div class="map-card-cat-icon" style="background-color: ${catColor}18; color: ${catColor};">
            <i data-lucide="${cat.icon || "tag"}" style="width: 17px; height: 17px;"></i>
          </div>
          <div class="map-card-title-box">
            <div class="map-card-cat-name">${firstTx.note || cat.name}</div>
            <div class="map-card-tx-meta">${cat.name} · ${formatDateDisplay(firstTx.date)} · ${wallet.name}${distStr}</div>
          </div>
        </div>
        <div class="map-card-amount-box">
          <div class="map-card-amt ${isInc ? "income" : "expense"}">
            ${isInc ? "+" : "-"}${formatVND(firstTx.amount)}
          </div>
          <button type="button" class="btn-icon-subtle" onclick="closeMapSelectedTxCard()" title="Đóng" style="width:26px;height:26px;flex-shrink:0;">
            <i data-lucide="x" style="width:14px;height:14px;"></i>
          </button>
        </div>
      </div>

      ${placeInsightHtml}
      ${receiptHtml}

      <div class="map-card-address-row">
        <i data-lucide="map-pin" style="width: 11px; height: 11px; color: #ea4335; flex-shrink: 0;"></i>
        <span>${cluster.address || "Vị trí giao dịch"}</span>
      </div>

      <div class="map-card-actions">
        <a class="map-card-primary-btn" style="text-decoration:none;" href="https://www.google.com/maps/dir/?api=1&destination=${cluster.lat},${cluster.lng}" target="_blank" rel="noopener noreferrer">
          <i data-lucide="navigation" style="width: 12px; height: 12px;"></i>
          <span>Chỉ đường</span>
        </a>
        <button type="button" class="map-card-subtle-btn" onclick="openWizardFromMapPin(${cluster.lat}, ${cluster.lng}, '${quickAddrEnc}', '${quickCatEnc}', '${quickNoteEnc}')" title="Ghi giao dịch mới tại quán này">
          <i data-lucide="plus-circle" style="width: 12px; height: 12px; color: var(--primary);"></i>
          <span>Ghi thêm</span>
        </button>
        <button type="button" class="map-card-subtle-btn" onclick="openTxDetailModal(State.transactions.find(t => t.id === '${firstTx.id}'))">
          <i data-lucide="file-text" style="width: 12px; height: 12px;"></i>
          <span>Chi tiết</span>
        </button>
        <button type="button" class="map-card-subtle-btn" style="flex:0.42;" onclick="openSavePlaceModal(${cluster.lat}, ${cluster.lng}, '${(cluster.address || "").replace(/'/g, "\\'")}', '${firstTx.categoryId || ""}')" title="Lưu địa điểm quen thuộc">
          <i data-lucide="bookmark-plus" style="width: 12px; height: 12px; color: #d97706;"></i>
        </button>
        <button type="button" class="map-card-subtle-btn" style="flex:0.42;" onclick="shareMapTx('${firstTx.id}', ${cluster.lat}, ${cluster.lng})" title="Chia sẻ">
          <i data-lucide="share-2" style="width: 12px; height: 12px;"></i>
        </button>
      </div>
    `;
  } else {
    // -------------------------------------------------------------------------
    // MULTI-TRANSACTION CLUSTER (GỌN GÀNG, KHÔNG CÓ NÚT X, KÉO VUỐT ĐỂ ĐÓNG)
    // -------------------------------------------------------------------------
    let totalExp = 0;
    let totalInc = 0;
    cluster.txs.forEach((t) => {
      if (t.type === "income") totalInc += Number(t.amount) || 0;
      else if (t.type === "expense") totalExp += Number(t.amount) || 0;
    });

    // Generate Carousel Slides for ALL transactions
    let slidesHtml = "";
    cluster.txs.forEach((t, idx) => {
      const cat = State.categories.find((c) => c.id === t.categoryId) || {
        name: "Khác",
        icon: "tag",
        color: "#10B981",
      };
      const isInc = t.type === "income";
      const catColor = cat.color || (isInc ? "#10B981" : "#EF4444");
      const wallet = State.wallets.find((w) => w.id === t.walletId) || { name: "Tiền mặt" };

      const slideReceiptHtml = t.receipt ? `
        <div class="map-slide-photo-wrap" onclick="openMapReceiptLightbox('${t.id}')">
          <img src="${t.receipt}" class="map-slide-photo" alt="Hóa đơn" />
        </div>
      ` : "";

      slidesHtml += `
        <div class="map-tx-slide" data-idx="${idx + 1}">
          <div class="map-tx-slide-header">
            <div class="map-tx-slide-cat">
              <div class="map-tx-slide-icon" style="background-color: ${catColor}18; color: ${catColor};">
                <i data-lucide="${cat.icon || "tag"}" style="width: 16px; height: 16px;"></i>
              </div>
              <div class="map-tx-slide-title-wrap">
                <div class="map-tx-slide-note">${t.note || cat.name}</div>
                <div class="map-tx-slide-meta">${cat.name} · ${formatDateDisplay(t.date)} · ${wallet.name}</div>
              </div>
            </div>
            <div class="map-tx-slide-amt ${isInc ? "income" : "expense"}">
              ${isInc ? "+" : "-"}${formatVND(t.amount)}
            </div>
          </div>

          ${slideReceiptHtml}

          <div class="map-slide-actions">
            <button class="map-slide-btn" onclick="openTxDetailModal(State.transactions.find(x => x.id === '${t.id}'))">
              <span>Chi tiết</span>
            </button>
            <a class="map-slide-dir-btn" href="https://www.google.com/maps/dir/?api=1&destination=${cluster.lat},${cluster.lng}" target="_blank" rel="noopener noreferrer">
              <i data-lucide="navigation" style="width: 11px; height: 11px;"></i>
              <span>Chỉ đường</span>
            </a>
          </div>
        </div>
      `;
    });

    // Generate Full List View items for ALL transactions
    let listItemsHtml = "";
    cluster.txs.forEach((t) => {
      const cat = State.categories.find((c) => c.id === t.categoryId) || {
        name: "Khác",
        icon: "tag",
        color: "#10B981",
      };
      const isInc = t.type === "income";
      const catColor = cat.color || (isInc ? "#10B981" : "#EF4444");

      const thumbImg = t.receipt ? `
        <img src="${t.receipt}" class="map-tx-list-thumb" onclick="event.stopPropagation(); openMapReceiptLightbox('${t.id}')" alt="Ảnh" />
      ` : `
        <div style="width: 32px; height: 32px; border-radius: 8px; background: ${catColor}18; color: ${catColor}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <i data-lucide="${cat.icon || "tag"}" style="width: 15px; height: 15px;"></i>
        </div>
      `;

      listItemsHtml += `
        <div class="map-tx-list-item" onclick="openTxDetailModal(State.transactions.find(x => x.id === '${t.id}'))">
          <div style="display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1;">
            ${thumbImg}
            <div style="min-width: 0; flex: 1;">
              <div style="font-size: 0.78rem; font-weight: 800; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                ${t.note || cat.name}
              </div>
              <div style="font-size: 0.65rem; color: var(--text-secondary); margin-top: 1px;">
                ${cat.name} · ${formatDateDisplay(t.date)}
              </div>
            </div>
          </div>
          <div style="text-align: right; flex-shrink: 0;">
            <div style="font-size: 0.82rem; font-weight: 800; color: ${isInc ? "var(--income)" : "var(--expense)"};">
              ${isInc ? "+" : "-"}${formatVND(t.amount)}
            </div>
          </div>
        </div>
      `;
    });

    const dotsHtml = cluster.txs.map((_, i) => `<span class="map-dot ${i === 0 ? "active" : ""}"></span>`).join("");
    const placeStats = computePlaceHistoryStats(cluster);
    const placeInsightHtml = buildPlaceInsightHtml(placeStats);
    const quickAddrEnc = encodeURIComponent(cluster.address || "");
    const quickCatEnc = encodeURIComponent(placeStats.topCatId || cluster.txs[0]?.categoryId || "");
    const quickNoteEnc = encodeURIComponent(placeStats.topNote || "");

    content.innerHTML = `
      <!-- Cluster Header: clean, minimal, NO X BUTTON -->
      <div class="map-card-header">
        <div class="map-card-cat-wrap">
          <div class="map-card-cat-icon" style="background-color: var(--primary-light); color: var(--primary);">
            <i data-lucide="layers" style="width: 16px; height: 16px;"></i>
          </div>
          <div class="map-card-title-box">
            <div class="map-card-cat-name">${cluster.txs.length} giao dịch tại đây</div>
            <div class="map-card-tx-meta">📍 ${cluster.address}</div>
          </div>
        </div>
        <div class="map-card-amount-box">
          <div class="map-card-amt expense">-${formatVND(totalExp)}</div>
          <button type="button" class="btn-icon-subtle" onclick="openWizardFromMapPin(${cluster.lat}, ${cluster.lng}, '${quickAddrEnc}', '${quickCatEnc}', '${quickNoteEnc}')" title="Ghi thêm tại đây" style="width:26px;height:26px;flex-shrink:0;color:var(--primary);">
            <i data-lucide="plus-circle" style="width:14px;height:14px;"></i>
          </button>
          <button type="button" class="btn-icon-subtle" onclick="openSavePlaceModal(${cluster.lat}, ${cluster.lng}, '${(cluster.address || "").replace(/'/g, "\\'")}', '${cluster.txs[0]?.categoryId || ""}')" title="Lưu điểm quen thuộc" style="width:26px;height:26px;flex-shrink:0;color:#d97706;">
            <i data-lucide="bookmark-plus" style="width:14px;height:14px;"></i>
          </button>
          <button type="button" class="btn-icon-subtle" onclick="closeMapSelectedTxCard()" title="Đóng" style="width:26px;height:26px;flex-shrink:0;">
            <i data-lucide="x" style="width:14px;height:14px;"></i>
          </button>
        </div>
      </div>
      ${placeInsightHtml}

      <!-- Minimal Controls Row: Dots + Nav + List Toggle -->
      <div class="map-carousel-subbar">
        <div class="map-carousel-dots" id="mapCarouselDots">
          ${dotsHtml}
        </div>
        <div class="map-carousel-nav-btns">
          <button type="button" class="map-carousel-arrow-btn" onclick="scrollMapCarousel(-1)" title="Trước">
            <i data-lucide="chevron-left" style="width: 13px; height: 13px;"></i>
          </button>
          <button type="button" class="map-carousel-arrow-btn" onclick="scrollMapCarousel(1)" title="Tiếp">
            <i data-lucide="chevron-right" style="width: 13px; height: 13px;"></i>
          </button>
          <button type="button" class="map-view-toggle-btn" id="mapViewToggleBtn" onclick="toggleMapClusterView()">
            <i data-lucide="list" style="width: 12px; height: 12px;"></i>
            <span>Danh sách</span>
          </button>
        </div>
      </div>

      <!-- Swipeable Cards Carousel ("Lướt ngang") -->
      <div class="map-tx-carousel-wrap" id="mapCarouselWrap">
        <div class="map-tx-carousel" id="mapTxCarousel">
          ${slidesHtml}
        </div>
      </div>

      <!-- Full Scrollable List (Initially hidden) -->
      <div class="map-tx-full-list" id="mapListWrap" style="display: none;">
        ${listItemsHtml}
      </div>
    `;
  }

  if (window.lucide?.createIcons) window.lucide.createIcons();

  // Attach drag-to-dismiss gesture engine (Drag down to dismiss, drag up with rubber band)
  attachMapCardDragEngine();

  // Attach carousel swipe tracker to update dots
  setTimeout(() => {
    const carousel = document.getElementById("mapTxCarousel");
    if (carousel) {
      carousel.addEventListener("scroll", () => {
        const slide = carousel.firstElementChild;
        if (!slide) return;
        const slideWidth = slide.offsetWidth + 8;
        const curIdx = Math.min(cluster.txs.length - 1, Math.max(0, Math.round(carousel.scrollLeft / slideWidth)));
        const dots = document.querySelectorAll("#mapCarouselDots .map-dot");
        dots.forEach((dot, i) => {
          dot.classList.toggle("active", i === curIdx);
        });
      }, { passive: true });
    }
  }, 50);
}

/**
 * Share transaction location
 */
window.shareMapTx = function (txId, lat, lng) {
  const tx = State.transactions.find((t) => t.id === txId);
  const title = tx ? `${tx.note || "Giao dịch"} - ${formatVND(tx.amount)}` : "Vị trí giao dịch";
  const url = `https://www.google.com/maps?q=${lat},${lng}`;

  if (navigator.share) {
    navigator
      .share({
        title: title,
        text: `Địa điểm giao dịch FinMaster: ${title}`,
        url: url,
      })
      .catch(() => { });
  } else {
    navigator.clipboard?.writeText(`${title} - ${url}`);
    showToast("Đã sao chép liên kết vị trí vào bộ nhớ tạm!");
  }
};

/**
 * Render Hotspots Ranking in Bottom Sheet
 */
function renderMapExploreSheet(clusters, locatedTxs, unlocatedCount = 0) {
  if (typeof renderMapSavedPlacesStrip === "function") {
    renderMapSavedPlacesStrip();
  }
  const quickStrip = document.getElementById("mapExploreQuickStrip");
  const txListEl = document.getElementById("mapExploreTxList");
  const unlocatedWrap = document.getElementById("mapExploreUnlocatedWrap");
  const catMap = typeof getCategoryMap === "function" ? getCategoryMap() : new Map();

  if (quickStrip) {
    if (!clusters || clusters.length === 0) {
      quickStrip.innerHTML =
        '<div style="font-size:0.7rem;color:var(--text-muted);padding:6px 2px;">Chưa có địa điểm chi tiêu trong bộ lọc này</div>';
    } else {
      quickStrip.innerHTML = clusters
        .slice(0, 10)
        .map((cl) => {
          const first = cl.txs[0];
          const cat = catMap.get(first.categoryId) || { name: "Khác", icon: "map-pin", color: "#1a73e8" };
          let sumExp = 0;
          cl.txs.forEach((t) => {
            if (t.type === "expense") sumExp += Number(t.amount) || 0;
          });
          const title = cl.txs.length > 1 ? cl.address : first.note || cat.name;
          const badge = cl.txs.length > 1 ? `${cl.txs.length} GD` : cat.name;
          const amtStr = sumExp > 0 ? `-${formatShortK(sumExp)}` : `+${formatShortK(first.amount)}`;
          return `
            <div class="gmap-place-chip" onclick="selectMapClusterById('${first.id}')">
              <div class="gmap-place-icon" style="background:${cat.color || "#1a73e8"}1c;color:${cat.color || "#1a73e8"};">
                <i data-lucide="${cat.icon || "map-pin"}" style="width:14px;height:14px;"></i>
              </div>
              <div class="gmap-place-meta">
                <div class="gmap-place-name">${title}</div>
                <div class="gmap-place-amt">${amtStr} · <span style="color:var(--text-muted);font-weight:600;">${badge}</span></div>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  if (txListEl) {
    if (!locatedTxs || locatedTxs.length === 0) {
      txListEl.innerHTML =
        '<div style="font-size:0.76rem;color:var(--text-muted);text-align:center;padding:12px;">Chưa có giao dịch có tọa độ GPS.</div>';
    } else {
      txListEl.innerHTML = locatedTxs
        .slice(0, 30)
        .map(({ tx, coords }) => {
          const cat = catMap.get(tx.categoryId) || { name: "Khác", icon: "tag", color: "#1a73e8" };
          const isInc = tx.type === "income";
          return `
            <div class="gmap-tx-list-row" onclick="selectMapClusterById('${tx.id}')">
              <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                <div style="width:28px;height:28px;border-radius:9px;background:${cat.color || "#1a73e8"}18;color:${cat.color || "#1a73e8"};display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                  <i data-lucide="${cat.icon || "map-pin"}" style="width:14px;height:14px;"></i>
                </div>
                <div style="min-width:0;">
                  <div style="font-size:0.74rem;font-weight:800;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${tx.note || cat.name}</div>
                  <div style="font-size:0.62rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">📍 ${coords.address || "TP.HCM"} · ${formatDateDisplay(tx.date)}</div>
                </div>
              </div>
              <span style="font-size:0.74rem;font-weight:900;color:${isInc ? "var(--income)" : "var(--expense)"};flex-shrink:0;">${isInc ? "+" : "-"}${formatVND(tx.amount)}</span>
            </div>
          `;
        })
        .join("");
    }
  }

  if (unlocatedWrap) {
    if (unlocatedCount > 0) {
      unlocatedWrap.innerHTML = `
        <div style="padding:10px 12px;background:var(--bg-card-subtle);border-radius:12px;border:1px dashed var(--border-card);display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span style="font-size:0.7rem;font-weight:700;color:var(--text-secondary);">Có ${unlocatedCount} giao dịch chưa gắn GPS</span>
          <button type="button" onclick="autoAssignSampleCoordinates()" style="padding:5px 10px;border-radius:99px;background:#1a73e8;color:#fff;border:none;font-size:0.68rem;font-weight:700;cursor:pointer;">Gắn mẫu</button>
        </div>
      `;
    } else {
      unlocatedWrap.innerHTML = "";
    }
  }
}
window.renderMapExploreSheet = renderMapExploreSheet;
window.autoAssignSampleCoordinates = autoAssignSampleCoordinates;

function renderMapExplorePhotoWall(items = [], mode = "tx") {
  const wrap = document.getElementById("mapExplorePhotoWall");
  if (!wrap) return;
  const bounds = spendingMap && typeof spendingMap.getBounds === "function" ? spendingMap.getBounds() : null;
  const photos = [];
  const seen = new Set();

  if (mode === "journal") {
    (items || []).forEach(({ entry, coords }) => {
      if (!entry || !coords) return;
      const inView = !bounds || bounds.contains([coords.lat, coords.lng]);
      if (!inView && photos.length >= 6) return;
      const list = getJournalEntryPhotosSafe(entry);
      list.forEach((src) => {
        if (!src || seen.has(src)) return;
        seen.add(src);
        photos.push({
          src,
          title: entry.subject || coords.address || "Kỷ niệm",
          sub: formatDateDisplay(entry.date),
          kind: "journal",
          id: entry.id,
        });
      });
    });
  } else {
    const inViewItems = [];
    const fallbackItems = [];
    (items || []).forEach((it) => {
      if (!it?.tx?.receipt || !it?.coords) return;
      if (!bounds || bounds.contains([it.coords.lat, it.coords.lng])) inViewItems.push(it);
      else fallbackItems.push(it);
    });
    const sourceList = inViewItems.length > 0 ? inViewItems : fallbackItems;
    sourceList.forEach(({ tx, coords }) => {
      if (!tx.receipt || seen.has(tx.receipt)) return;
      seen.add(tx.receipt);
      photos.push({
        src: tx.receipt,
        title: tx.note || coords.address || "Hóa đơn",
        sub: `${tx.type === "income" ? "+" : "-"}${formatShortK(tx.amount)}`,
        kind: "tx",
        id: tx.id,
      });
    });
  }

  if (photos.length === 0) {
    wrap.style.display = "none";
    wrap.innerHTML = "";
    return;
  }

  wrap.style.display = "block";
  wrap.innerHTML = `
    <div class="gmap-explore-section-lbl" style="margin:0 0 6px;">📸 Ảnh hóa đơn &amp; kỷ niệm trong vùng (${photos.length})</div>
    <div class="gmap-photo-wall">
      ${photos
        .slice(0, 14)
        .map((p) => {
          const clickFn =
            p.kind === "journal"
              ? `selectJournalMapPoint('${escapeMapHtml(p.id)}')`
              : `selectMapClusterById('${escapeMapHtml(p.id)}')`;
          return `
            <button type="button" class="gmap-photo-thumb-card" onclick="${clickFn}" title="${escapeMapHtml(p.title)}">
              <img src="${escapeMapHtml(p.src)}" alt="${escapeMapHtml(p.title)}" />
              <span class="gmap-photo-cap">${escapeMapHtml(p.sub)}</span>
            </button>
          `;
        })
        .join("")}
    </div>
  `;
}
window.renderMapExplorePhotoWall = renderMapExplorePhotoWall;

/* =========================================================================
   SAVED FAVORITE PLACES (GPS <= 120m Auto-Tagging & Map Quick Chips)
   ========================================================================= */
function findMatchingSavedPlace(lat, lng) {
  if (lat == null || lng == null) return null;
  const places = State.settings?.saved_places || [];
  if (!Array.isArray(places) || places.length === 0) return null;
  if (typeof getDistanceKm !== "function") return null;
  let best = null;
  let bestDistM = Infinity;
  places.forEach((p) => {
    if (!p || p.lat == null || p.lng == null) return;
    const distM = getDistanceKm(lat, lng, p.lat, p.lng) * 1000;
    const maxR = Number(p.radiusM) || 120;
    if (distM <= maxR && distM < bestDistM) {
      bestDistM = distM;
      best = p;
    }
  });
  return best;
}
window.findMatchingSavedPlace = findMatchingSavedPlace;

function renderMapSavedPlacesStrip() {
  const strip = document.getElementById("mapSavedPlacesStrip");
  if (!strip) return;
  const places = State.settings?.saved_places || [];
  if (!Array.isArray(places) || places.length === 0) {
    strip.style.display = "none";
    strip.innerHTML = "";
    return;
  }
  strip.style.display = "flex";
  strip.innerHTML = places
    .map(
      (p) => `
        <div class="gmap-saved-place-chip">
          <button type="button" class="gmap-saved-place-fly" onclick="flyToSavedPlace('${p.id}')">
            <span>⭐ ${p.name}</span>
          </button>
          <button type="button" class="gmap-saved-place-del" onclick="removeSavedPlace('${p.id}')" title="Xóa">×</button>
        </div>
      `
    )
    .join("");
}
window.renderMapSavedPlacesStrip = renderMapSavedPlacesStrip;

window.flyToSavedPlace = (placeId) => {
  const p = (State.settings?.saved_places || []).find((x) => x.id === placeId);
  if (!p) return;
  if (spendingMap) spendingMap.flyTo([p.lat, p.lng], 16, { duration: 0.7 });
  if (typeof triggerHaptic === "function") triggerHaptic("light");
  showToast(`⭐ ${p.name}${p.address ? " · " + p.address : ""}`);
};

window.removeSavedPlace = async (placeId) => {
  const list = [...(State.settings?.saved_places || [])];
  const target = list.find((x) => x.id === placeId);
  const next = list.filter((x) => x.id !== placeId);
  State.settings.saved_places = next;
  await DB.put("settings", { key: "saved_places", value: next });
  renderMapSavedPlacesStrip();
  showToast(`Đã xóa địa điểm "${target?.name || ""}"`, false, async () => {
    State.settings.saved_places = list;
    await DB.put("settings", { key: "saved_places", value: list });
    renderMapSavedPlacesStrip();
    showToast("Đã khôi phục địa điểm!");
  });
};

window.openSavePlaceModal = (lat, lng, address = "", suggestedCatId = "") => {
  const modal = document.getElementById("savedPlaceModal");
  if (!modal) return;
  document.getElementById("savedPlaceLat").value = String(lat || "");
  document.getElementById("savedPlaceLng").value = String(lng || "");
  document.getElementById("savedPlaceAddress").value = address || "";
  document.getElementById("savedPlaceNameInput").value = (address || "").split(",")[0] || "";
  document.getElementById("savedPlaceIsWorkToggle").checked = false;
  const coordsLbl = document.getElementById("savedPlaceCoordsLabel");
  if (coordsLbl) coordsLbl.textContent = `📍 ${address || "Tọa độ"} (${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)})`;

  const sel = document.getElementById("savedPlaceCatSelect");
  if (sel) {
    const expCats = (State.categories || []).filter((c) => c.type === "expense");
    sel.innerHTML = expCats
      .map((c) => `<option value="${c.id}" ${c.id === suggestedCatId ? "selected" : ""}>${c.name}</option>`)
      .join("");
  }

  if (typeof openModalSmooth === "function") openModalSmooth(modal);
  else modal.classList.add("active");
  if (typeof attachDualSlideAction === "function") {
    attachDualSlideAction("swipeSavedPlaceDual", {
      leftLabel: "Hủy",
      leftConfirmText: "Thả để đóng...",
      rightLabel: "Lưu địa điểm",
      rightConfirmText: "Thả để lưu...",
      leftTone: "neutral",
      rightTone: "primary",
      onLeft: closeSavedPlaceModal,
      onRight: saveFavoritePlace,
    });
  }
  if (typeof refreshIcons === "function") refreshIcons(modal);
};

function closeSavedPlaceModal() {
  const modal = document.getElementById("savedPlaceModal");
  if (typeof closeModalSmooth === "function") closeModalSmooth(modal);
  else if (modal) modal.classList.remove("active");
}
window.closeSavedPlaceModal = closeSavedPlaceModal;

async function saveFavoritePlace() {
  const name = document.getElementById("savedPlaceNameInput")?.value.trim();
  const lat = parseFloat(document.getElementById("savedPlaceLat")?.value);
  const lng = parseFloat(document.getElementById("savedPlaceLng")?.value);
  const address = document.getElementById("savedPlaceAddress")?.value.trim() || "";
  const defaultCategoryId = document.getElementById("savedPlaceCatSelect")?.value || null;
  const isWork = Boolean(document.getElementById("savedPlaceIsWorkToggle")?.checked);
  if (!name || Number.isNaN(lat) || Number.isNaN(lng)) {
    showToast("Vui lòng nhập tên địa điểm!", true);
    return;
  }
  const existing = Array.isArray(State.settings?.saved_places) ? [...State.settings.saved_places] : [];
  existing.unshift({
    id: "place_" + Date.now(),
    name,
    address,
    lat,
    lng,
    radiusM: 120,
    defaultCategoryId,
    isWork,
  });
  State.settings.saved_places = existing;
  await DB.put("settings", { key: "saved_places", value: existing });
  closeSavedPlaceModal();
  renderMapSavedPlacesStrip();
  if (typeof SoundEngine !== "undefined") SoundEngine.play("success");
  showToast(`⭐ Đã lưu điểm quen thuộc "${name}" (tự nhận diện 120m)!`);
}
window.saveFavoritePlace = saveFavoritePlace;

function renderMapHotspots(locatedTxs) {
  renderMapHotspotsListInto(document.getElementById("mapHotspotsList"), locatedTxs);
  renderMapHotspotsListInto(document.getElementById("mapExploreHotspotsList"), locatedTxs);
}

function renderMapHotspotsListInto(container, locatedTxs) {
  if (!container) return;

  if (locatedTxs.length === 0) {
    container.innerHTML =
      '<div style="font-size: 0.78rem; color: var(--text-secondary); text-align: center; padding: 16px 0;">Chưa có dữ liệu điểm nóng.</div>';
    return;
  }

  const areaMap = {};
  let totalHotspotExpense = 0;

  locatedTxs.forEach(({ tx, coords }) => {
    if (tx.type !== "expense") return;
    const areaName = coords.address
      ? coords.address.split(",").slice(-2).join(",").trim() || coords.address
      : "Khu vực trung tâm";
    if (!areaMap[areaName]) {
      areaMap[areaName] = {
        name: areaName,
        amount: 0,
        count: 0,
        lat: coords.lat,
        lng: coords.lng,
      };
    }
    areaMap[areaName].amount += Number(tx.amount) || 0;
    areaMap[areaName].count++;
    totalHotspotExpense += Number(tx.amount) || 0;
  });

  const ranked = Object.values(areaMap)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  if (ranked.length === 0) {
    container.innerHTML =
      '<div style="font-size: 0.78rem; color: var(--text-secondary); text-align: center; padding: 16px 0;">Chưa có khoản chi nào có tọa độ.</div>';
    return;
  }

  container.innerHTML = "";
  ranked.forEach((item, index) => {
    const pct = totalHotspotExpense > 0 ? Math.round((item.amount / totalHotspotExpense) * 100) : 0;
    const rankClass = index === 0 ? "rank-1" : index === 1 ? "rank-2" : index === 2 ? "rank-3" : "rank-subtle";
    const rankText = index < 3 ? `#${index + 1}` : `${index + 1}`;

    const row = document.createElement("div");
    row.className = "hotspot-rank-card";
    row.innerHTML = `
      <div class="hotspot-rank-badge ${rankClass}">
        ${rankText}
      </div>
      <div class="hotspot-info-col">
        <div class="hotspot-title">${item.name}</div>
        <div class="hotspot-subtext">${item.count} giao dịch · chiếm ${pct}% chi tiêu</div>
        <div class="hotspot-progress-track">
          <div class="hotspot-progress-fill" style="width: ${pct}%;"></div>
        </div>
      </div>
      <div class="hotspot-action-col">
        <div class="hotspot-amount">-${formatVND(item.amount)}</div>
        <div class="hotspot-fly-btn">Bay đến &nearr;</div>
      </div>
    `;

    row.onclick = () => {
      if (spendingMap) {
        spendingMap.flyTo([item.lat, item.lng], 16, { duration: 0.8 });
        showToast(`Đã di chuyển đến: ${item.name}`);
        document.getElementById("mapHotspotsSheetModal")?.classList.remove("active");
      }
    };

    container.appendChild(row);
  });
}

/**
 * Update Viewport & Area Statistics
 */
function updateMapVisibleStats(allLocated = null) {
  if (!spendingMap) return;
  if (typeof refreshMapLayerPreviews === "function") refreshMapLayerPreviews();
  if (State.mapType === "journal" && typeof updateJournalMapStatsFromBounds === "function") {
    if (typeof renderMapAreaViewportAnalytics === "function") renderMapAreaViewportAnalytics([]);
    updateJournalMapStatsFromBounds();
    return;
  }

  const bounds = spendingMap.getBounds();
  let visibleExpense = 0;
  let visibleCount = 0;
  const visibleItems = [];

  const list =
    allLocated ||
    (typeof _lastMapLocatedTxs !== "undefined" && _lastMapLocatedTxs.length ? _lastMapLocatedTxs : null) ||
    State.transactions
      .map((tx) => {
        const coords = resolveTransactionCoordinates(tx);
        return coords ? { tx, coords } : null;
      })
      .filter(Boolean);

  list.forEach((item) => {
    const { tx, coords } = item;
    if (bounds.contains([coords.lat, coords.lng])) {
      visibleCount++;
      visibleItems.push(item);
      if (tx.type === "expense") {
        visibleExpense += Number(tx.amount) || 0;
      }
    }
  });

  const totalAmtEl = document.getElementById("mapVisibleTotalAmount");
  const countEl = document.getElementById("mapPointCountText");
  const areaTotalEl = document.getElementById("mapAreaSummaryTotal");

  if (totalAmtEl) totalAmtEl.textContent = formatVND(visibleExpense);
  if (countEl) countEl.textContent = `${visibleCount} điểm`;
  if (areaTotalEl) areaTotalEl.textContent = formatVND(visibleExpense);
  if (typeof renderMapAreaViewportAnalytics === "function") {
    renderMapAreaViewportAnalytics(visibleItems);
  }
}

/**
 * Locate User via GPS (Fixed: zero conflict with fitBounds)
 */
function locateUserOnMap(opts = {}) {
  if (!navigator.geolocation) {
    showToast("Trình duyệt không hỗ trợ Geolocation!", true);
    return;
  }
  showToast("Đang định vị GPS...");

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const accuracy = Math.min(240, Math.max(25, Number(pos.coords.accuracy) || 40));
      State.userGpsCoords = { lat, lng };

      if (spendingMap) {
        if (mapUserMarker) spendingMap.removeLayer(mapUserMarker);
        if (typeof _mapAccuracyCircle !== "undefined" && _mapAccuracyCircle) {
          spendingMap.removeLayer(_mapAccuracyCircle);
        }
        _mapAccuracyCircle = L.circle([lat, lng], {
          radius: accuracy,
          color: "#2563eb",
          weight: 1,
          fillColor: "#3b82f6",
          fillOpacity: 0.12,
          interactive: false,
        }).addTo(spendingMap);

        const userIcon = L.divIcon({
          className: "custom-user-icon",
          html: '<div class="user-gps-pulse-marker" title="Vị trí của bạn"></div>',
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        });

        mapUserMarker = L.marker([lat, lng], { icon: userIcon, zIndexOffset: 900 }).addTo(spendingMap);
        State.mapSelectedTxId = null;
        State.mapSelectedJournalId = null;
        if (typeof closeMapSelectedTxCard === "function") closeMapSelectedTxCard();

        renderSpendingMapScreen({ autoFit: false });
        if ((opts.fromRadius || Number(State.mapRadius) > 0) && typeof fitMapToRadiusCircle === "function" && fitMapToRadiusCircle()) {
          showToast(`📍 Vị trí của bạn · Quét bán kính ${State.mapRadius} km`);
        } else {
          flyToMapPointAboveSheet(lat, lng, 15, { duration: 0.7, offsetY: 54 });
          showToast("📍 Đã bay về vị trí của bạn!");
        }
      }
    },
    (err) => {
      console.warn("GPS error:", err);
      if (opts.fromRadius) {
        State.mapRadius = 0;
        if (typeof updateMapRadiusCircle === "function") updateMapRadiusCircle();
      }
      const denied = err && (err.code === 1 || err.PERMISSION_DENIED);
      showToast(
        denied
          ? "Chưa cấp quyền GPS cho trình duyệt — hãy cho phép vị trí hoặc nhấn giữ trên bản đồ!"
          : "Không thể lấy GPS hiện tại — bạn có thể nhấn nút Bao quát hoặc nhấn giữ trên bản đồ!",
        true,
      );
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

/**
 * Auto-assign sample coordinates if some transactions lack GPS
 */
async function autoAssignSampleCoordinates() {
  let count = 0;
  for (let i = 0; i < State.transactions.length; i++) {
    const tx = State.transactions[i];
    if (!tx.location || !tx.location.lat) {
      const sample = KNOWN_GEO_LOCATIONS[count % KNOWN_GEO_LOCATIONS.length];
      tx.location = {
        address: tx.location?.address || sample.name,
        lat: sample.lat + (Math.random() - 0.5) * 0.008,
        lng: sample.lng + (Math.random() - 0.5) * 0.008,
      };
      await DB.put("transactions", tx);
      count++;
    }
  }
  showToast(`Đã gắn tọa độ vị trí cho ${count} giao dịch!`);
  renderSpendingMapScreen();
}

function updateOverviewMapBannerStats(count = null) {
  const el = document.getElementById("overviewMapStatsSummary");
  if (!el) return;
  if (count !== null) {
    el.textContent = `${count} điểm chi tiêu GPS`;
  } else {
    const located = State.transactions.filter((t) => resolveTransactionCoordinates(t) !== null);
    el.textContent = `${located.length} điểm chi tiêu GPS`;
  }
}

/**
 * Mini Map Live Preview on Overview Card
 */
function renderOverviewMiniMap() {
  const container = document.getElementById("overviewMiniMap");
  if (!container || typeof L === "undefined") return;

  const located = State.transactions.filter((t) => resolveTransactionCoordinates(t) !== null);
  updateOverviewMapBannerStats(located.length);

  if (!overviewMiniMap) {
    overviewMiniMap = L.map("overviewMiniMap", {
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      touchZoom: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
    }).setView([10.7769, 106.7009], 13);

    L.tileLayer("https://mt{s}.google.com/vt/lyrs=m&hl=vi&x={x}&y={y}&z={z}", {
      subdomains: ["0", "1", "2", "3"],
      maxZoom: 20,
    }).addTo(overviewMiniMap);

    overviewMiniMapMarkersLayer = L.layerGroup().addTo(overviewMiniMap);
  }

  if (overviewMiniMapMarkersLayer) {
    overviewMiniMapMarkersLayer.clearLayers();
  }

  const bounds = [];
  const previewTxs = located.slice(0, 6);

  previewTxs.forEach((tx) => {
    const coords = resolveTransactionCoordinates(tx);
    if (!coords) return;

    const isInc = tx.type === "income";
    const shortAmt = formatShortK(tx.amount);

    const pinHtml = `
      <div class="overview-mini-pin ${isInc ? "income" : "expense"}">
        <span class="mini-pin-tag">${isInc ? "+" : "-"}${shortAmt}</span>
        <span class="mini-pin-arrow"></span>
      </div>
    `;

    const icon = L.divIcon({
      className: "overview-mini-div-icon",
      html: pinHtml,
      iconSize: [42, 24],
      iconAnchor: [21, 24],
    });

    L.marker([coords.lat, coords.lng], { icon: icon }).addTo(overviewMiniMapMarkersLayer);
    bounds.push([coords.lat, coords.lng]);
  });

  if (bounds.length > 0) {
    overviewMiniMap.fitBounds(bounds, { padding: [24, 24], maxZoom: 14 });
  } else {
    overviewMiniMap.setView([10.7769, 106.7009], 13);
  }

  setTimeout(() => {
    if (overviewMiniMap) overviewMiniMap.invalidateSize();
    if (window.lucide?.createIcons) window.lucide.createIcons();
  }, 180);
}

/**
 * Render All Screens Function
 */
function renderAllScreens() {
  renderOverviewScreen();
  renderWalletsScreen();
  renderTransactionsScreen();
  renderAnalyticsScreen();
  renderWorkFinanceScreen();
  renderSettingsScreen();
  updateOverviewMapBannerStats();
  renderOverviewMiniMap();
  if (State.activeTab === "map") renderSpendingMapScreen();
  if (State.activeTab === "nav-customizer") renderBottomNavCustomizer();
  if (State.activeTab === "budgets") renderBudgetsScreen();
  if (State.activeTab === "categories") renderCategoriesScreen();
  if (State.activeTab === "recurring") renderRecurringScreen();
  if (State.activeTab === "loans" && typeof renderLoansScreen === "function") renderLoansScreen();
  if (State.activeTab === "driver" && typeof renderDriverScreen === "function") renderDriverScreen();
  if (State.activeTab === "installments" && typeof renderInstallmentsScreen === "function") renderInstallmentsScreen();
  if (typeof refreshSidebarLiveBadges === "function") refreshSidebarLiveBadges();
  if (typeof refreshNotificationsCenter === "function") refreshNotificationsCenter(true);
  if (typeof saveLocalAutoSnapshot === "function") saveLocalAutoSnapshot();
}

// Window exports
window.locateUserOnMap = locateUserOnMap;
window.switchGoogleMapLayer = switchGoogleMapLayer;
window.toggleMapHeatmap = toggleMapHeatmap;
window.renderSpendingMapScreen = renderSpendingMapScreen;

// =========================================================================
// CAROUSEL & LIGHTBOX CONTROLLERS
// =========================================================================
function closeMapSelectedTxCard() {
  const card = document.getElementById("mapSelectedTxCard");
  const dock = document.getElementById("mapBottomDock");
  dock?.classList.remove("is-card-expanded");
  if (card) {
    card.classList.add("hidden");
    card.classList.remove("is-expanded", "is-dragging");
    card.style.display = "none";
    card.style.transform = "";
    card.style.opacity = "";
    card.style.maxHeight = "";
    card.style.transition = "";
  }
  State.mapSelectedTxId = null;
  State.mapSelectedJournalId = null;
  document.querySelectorAll(".luxury-map-pin, .journal-map-pin").forEach((p) => p.classList.remove("active"));
}
window.closeMapSelectedTxCard = closeMapSelectedTxCard;

function setMapCardExpanded(expanded) {
  const card = document.getElementById("mapSelectedTxCard");
  const dock = document.getElementById("mapBottomDock");
  if (!card) return;
  const shouldExpand = Boolean(expanded);
  card.classList.toggle("is-expanded", shouldExpand);
  dock?.classList.toggle("is-card-expanded", shouldExpand);

  // For multi-transaction clusters, pulling up reveals the full scrollable transaction list automatically
  const carouselWrap = document.getElementById("mapCarouselWrap");
  const listWrap = document.getElementById("mapListWrap");
  const toggleBtn = document.getElementById("mapViewToggleBtn");
  if (carouselWrap && listWrap && toggleBtn) {
    if (shouldExpand && listWrap.style.display === "none") {
      carouselWrap.style.display = "none";
      listWrap.style.display = "flex";
      toggleBtn.innerHTML = '<i data-lucide="layout-grid" style="width: 12px; height: 12px;"></i> <span>Thẻ lướt</span>';
      if (window.lucide?.createIcons) window.lucide.createIcons();
    } else if (!shouldExpand && listWrap.style.display !== "none") {
      listWrap.style.display = "none";
      carouselWrap.style.display = "block";
      toggleBtn.innerHTML = '<i data-lucide="list" style="width: 12px; height: 12px;"></i> <span>Danh sách</span>';
      if (window.lucide?.createIcons) window.lucide.createIcons();
    }
  }
}
window.setMapCardExpanded = setMapCardExpanded;

function scrollMapCarousel(direction) {
  const carousel = document.getElementById("mapTxCarousel");
  if (!carousel || !carousel.firstElementChild) return;
  const slide = carousel.firstElementChild;
  const slideWidth = slide.offsetWidth + 8;
  carousel.scrollBy({ left: direction * slideWidth, behavior: "smooth" });
}
window.scrollMapCarousel = scrollMapCarousel;

function toggleMapClusterView() {
  const carouselWrap = document.getElementById("mapCarouselWrap");
  const listWrap = document.getElementById("mapListWrap");
  const toggleBtn = document.getElementById("mapViewToggleBtn");
  if (!carouselWrap || !listWrap || !toggleBtn) return;

  const isList = listWrap.style.display !== "none";
  if (isList) {
    listWrap.style.display = "none";
    carouselWrap.style.display = "block";
    toggleBtn.innerHTML = '<i data-lucide="list" style="width: 12px; height: 12px;"></i> <span>Danh sách</span>';
  } else {
    carouselWrap.style.display = "none";
    listWrap.style.display = "flex";
    toggleBtn.innerHTML = '<i data-lucide="layout-grid" style="width: 12px; height: 12px;"></i> <span>Thẻ lướt</span>';
  }
  if (window.lucide?.createIcons) window.lucide.createIcons();
}
window.toggleMapClusterView = toggleMapClusterView;

function openMapReceiptLightbox(txId) {
  const tx = State.transactions.find((t) => t.id === txId);
  if (!tx || !tx.receipt) return;
  const modal = document.getElementById("mapReceiptLightboxModal");
  if (!modal) return;

  const imgEl = document.getElementById("mapLightboxImg");
  const noteEl = document.getElementById("mapLightboxNote");
  const amtEl = document.getElementById("mapLightboxAmt");
  const dateEl = document.getElementById("mapLightboxDate");

  if (imgEl) imgEl.src = tx.receipt;
  if (noteEl) noteEl.textContent = tx.note || "Hóa đơn";
  if (amtEl) amtEl.textContent = `${tx.type === "income" ? "+" : "-"}${formatVND(tx.amount)}`;
  if (dateEl) dateEl.textContent = formatDateDisplay(tx.date);

  modal.classList.add("active");
  if (window.lucide?.createIcons) window.lucide.createIcons();
}
window.openMapReceiptLightbox = openMapReceiptLightbox;

function closeMapReceiptLightbox() {
  const modal = document.getElementById("mapReceiptLightboxModal");
  if (modal) modal.classList.remove("active");
}
window.closeMapReceiptLightbox = closeMapReceiptLightbox;


/**
 * Attach Native Drag to Expand / Dismiss Engine to the Map Bottom Card
 * Pull up to expand details & cluster list, pull down to collapse or dismiss
 */
function attachMapCardDragEngine() {
  const card = document.getElementById("mapSelectedTxCard");
  if (!card || card._hasMapCardDrag) return;
  card._hasMapCardDrag = true;

  let startY = 0;
  let startX = 0;
  let currentY = 0;
  let lastY = 0;
  let lastTime = 0;
  let velocityY = 0;
  let compactBaseHeight = 0;
  let isDragging = false;
  let dragDirectionDecided = false;
  let gestureIgnored = false;
  let startedInGrip = false;
  let justDraggedAt = 0;
  let activeScroller = null;

  const handleEl = document.getElementById("mapCardHandle");
  if (handleEl && !handleEl._hasExpandClick) {
    handleEl._hasExpandClick = true;
    handleEl.addEventListener("click", (e) => {
      if (Date.now() - justDraggedAt < 250) return;
      e.stopPropagation();
      setMapCardExpanded(!card.classList.contains("is-expanded"));
    });
  }

  function beginDragSession(x, y, target) {
    startY = y;
    startX = x;
    currentY = y;
    lastY = y;
    lastTime = Date.now();
    velocityY = 0;
    compactBaseHeight = card.offsetHeight || 260;
    isDragging = false;
    dragDirectionDecided = false;
    gestureIgnored = false;
    startedInGrip = Boolean(target && target.closest(".map-card-handle, .map-card-header"));
    activeScroller = target ? target.closest(".map-tx-full-list") || card : card;
  }

  function onTouchStart(e) {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    beginDragSession(touch.clientX, touch.clientY, e.target);
  }

  function onTouchMove(e) {
    if (e.touches.length !== 1 || gestureIgnored) return;
    const touch = e.touches[0];
    currentY = touch.clientY;
    const deltaY = currentY - startY;
    const deltaX = touch.clientX - startX;

    const now = Date.now();
    const dt = now - lastTime;
    if (dt > 10) {
      velocityY = (currentY - lastY) / dt;
      lastY = currentY;
      lastTime = now;
    }

    if (!dragDirectionDecided) {
      if (Math.abs(deltaX) > 7 || Math.abs(deltaY) > 7) {
        dragDirectionDecided = true;
        // Let horizontal swipes in carousel or any horizontal strip scroll natively
        if (Math.abs(deltaX) > Math.abs(deltaY) && (e.target.closest(".map-tx-carousel, .gmap-quick-strip, [data-no-sheet-drag]") || !startedInGrip)) {
          gestureIgnored = true;
          return;
        }
        // Inside scrollable card body or full list (not handle/header), yield to native scroll when content scrolls
        if (!startedInGrip && activeScroller && activeScroller.scrollHeight > activeScroller.clientHeight + 2) {
          if (deltaY > 0 && activeScroller.scrollTop > 2) {
            gestureIgnored = true;
            return;
          }
          if (deltaY < 0 && card.classList.contains("is-expanded")) {
            gestureIgnored = true;
            return;
          }
        }
      } else {
        return;
      }
    }

    if (gestureIgnored) return;

    if (deltaY > 5 || deltaY < -5) {
      if (!isDragging) {
        isDragging = true;
        card.classList.add("is-dragging");
        card.style.transition = "none";
      }

      if (deltaY > 0) {
        // Drag down: 1:1 finger tracking
        card.style.maxHeight = "";
        card.style.transform = `translate3d(0, ${deltaY}px, 0)`;
      } else if (!card.classList.contains("is-expanded")) {
        // Drag up from compact state: grow height smoothly + slight upward follow
        const pullUp = Math.min(240, Math.abs(deltaY));
        const maxExpandPx = Math.round(window.innerHeight * 0.58);
        const liveHeight = Math.min(maxExpandPx, compactBaseHeight + pullUp * 1.15);
        card.style.maxHeight = `${liveHeight}px`;
        card.style.transform = `translate3d(0, ${-Math.min(18, pullUp * 0.14)}px, 0)`;
      } else {
        // Already expanded: subtle rubber-band upward
        card.style.transform = `translate3d(0, ${deltaY * 0.14}px, 0)`;
      }

      if (e.cancelable) e.preventDefault();
    }
  }

  function onTouchEnd() {
    if (!isDragging) {
      return;
    }

    justDraggedAt = Date.now();
    card.classList.remove("is-dragging");
    const deltaY = currentY - startY;
    const isExpanded = card.classList.contains("is-expanded");
    const isFlickUp = velocityY < -0.32 && deltaY < -18;
    const isPullUpExpand = !isExpanded && (deltaY < -36 || isFlickUp);
    const isFlickDown = velocityY > 0.38 && deltaY > 30;
    const isStrongFlickDismiss = velocityY > 0.72 && deltaY > 70;
    const isOverCollapseThreshold = deltaY > 50 || isFlickDown;
    const isOverDismissThreshold = deltaY > (isExpanded ? 175 : 75) || (isExpanded ? isStrongFlickDismiss : isFlickDown);

    if (isPullUpExpand) {
      card.style.transition = "transform 0.28s var(--ease-sheet-spring), max-height 0.32s var(--ease-sheet-spring)";
      card.style.maxHeight = "";
      card.style.transform = "translate3d(0, 0, 0)";
      setMapCardExpanded(true);
      try {
        if (navigator.vibrate) navigator.vibrate(8);
      } catch (_) {}
      setTimeout(() => {
        card.style.transition = "";
      }, 330);
    } else if (isOverDismissThreshold) {
      card.style.transition = "transform 0.24s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.2s ease";
      card.style.maxHeight = "";
      card.style.transform = "translate3d(0, 110%, 0)";
      card.style.opacity = "0";

      try {
        if (navigator.vibrate) navigator.vibrate(8);
      } catch (_) {}

      setTimeout(() => {
        closeMapSelectedTxCard();
      }, 240);
    } else if (isExpanded && isOverCollapseThreshold) {
      card.style.transition = "transform 0.28s var(--ease-sheet-spring), max-height 0.32s var(--ease-sheet-spring)";
      card.style.maxHeight = "";
      card.style.transform = "translate3d(0, 0, 0)";
      setMapCardExpanded(false);
      setTimeout(() => {
        card.style.transition = "";
      }, 330);
    } else {
      card.style.transition = "transform 0.32s cubic-bezier(0.175, 0.885, 0.32, 1.2), max-height 0.28s var(--ease-sheet-spring)";
      card.style.maxHeight = "";
      card.style.transform = "translate3d(0, 0, 0)";

      setTimeout(() => {
        card.style.transition = "";
      }, 340);
    }

    isDragging = false;
  }

  card.addEventListener("touchstart", onTouchStart, { passive: true });
  card.addEventListener("touchmove", onTouchMove, { passive: false });
  card.addEventListener("touchend", onTouchEnd, { passive: true });
  card.addEventListener("touchcancel", onTouchEnd, { passive: true });

  // Also allow mouse drag on Place Sheet handle/card for desktop DevTools testing
  let mouseDown = false;
  card.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    if (e.target.closest("button, a, input")) return;
    mouseDown = true;
    beginDragSession(e.clientX, e.clientY, e.target);
  });
  window.addEventListener("pointermove", (e) => {
    if (!mouseDown || e.pointerType !== "mouse") return;
    onTouchMove({ touches: [{ clientX: e.clientX, clientY: e.clientY }], target: e.target, cancelable: false });
  });
  window.addEventListener("pointerup", (e) => {
    if (!mouseDown || e.pointerType !== "mouse") return;
    mouseDown = false;
    onTouchEnd();
  });
}
window.attachMapCardDragEngine = attachMapCardDragEngine;

/* =========================================================================
   JOURNEY DIARY MAP MODE (Nhật ký Hành trình trên Bản đồ)
   ========================================================================= */
const JOURNAL_PIN_MOOD_THEMES = {
  great: { emoji: "😄", bg: "#047857", border: "#d1fae5", label: "Tuyệt vời" },
  happy: { emoji: "🙂", bg: "#1d4ed8", border: "#dbeafe", label: "Vui vẻ" },
  neutral: { emoji: "😐", bg: "#475569", border: "#e2e8f0", label: "Bình thường" },
  sad: { emoji: "😔", bg: "#b45309", border: "#fef3c7", label: "Buồn" },
  tired: { emoji: "😫", bg: "#b91c1c", border: "#fee2e2", label: "Mệt mỏi" },
};

let _lastRenderedJournalPoints = {
  points: [],
  unlocatedEntries: [],
  unlocatedCount: 0,
  allTrips: [],
  totalRouteKm: 0,
};

function escapeMapHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getJournalPinMoodTheme(rawMood) {
  const key = typeof normalizeJournalMood === "function" ? normalizeJournalMood(rawMood) : rawMood || "great";
  return JOURNAL_PIN_MOOD_THEMES[key] || JOURNAL_PIN_MOOD_THEMES.great;
}

function getJournalEntryPhotosSafe(entry) {
  if (!entry) return [];
  if (typeof getEntryPhotosList === "function") return getEntryPhotosList(entry);
  if (Array.isArray(entry.photos) && entry.photos.length > 0) return entry.photos;
  return entry.photo ? [entry.photo] : [];
}

function selectMapJournalMode(mode = "journey") {
  State.mapJournalMode = mode || "journey";
  State.mapSelectedJournalId = null;
  if (typeof closeMapSelectedTxCard === "function") closeMapSelectedTxCard();
  if (typeof renderSpendingMapScreen === "function") renderSpendingMapScreen();
}
window.selectMapJournalMode = selectMapJournalMode;

function renderJournalTripFilterBar(allTrips = [], activeTrip = "all", visibleCount = 0) {
  const bar = document.getElementById("mapJournalTripBar");
  if (!bar) return;
  if (State.mapType !== "journal") {
    bar.style.display = "none";
    bar.innerHTML = "";
    return;
  }
  bar.style.display = "flex";
  const jMode = State.mapJournalMode || "journey";
  const modeBtns = [
    { key: "memory", label: "📸 Memory" },
    { key: "journey", label: "🧭 Journey" },
    { key: "mood", label: "🎭 Mood" },
  ]
    .map(
      (m) => `
        <button type="button" class="jmap-trip-pill ${jMode === m.key ? "active" : ""}" onclick="selectMapJournalMode('${m.key}')">
          <span>${m.label}</span>
        </button>
      `,
    )
    .join("");
  const allBtn = `
    <button type="button" class="jmap-trip-pill ${activeTrip === "all" ? "active" : ""}" onclick="selectMapJournalTrip('all')">
      <span>🗺️ Tất cả (${visibleCount})</span>
    </button>
  `;
  const tripBtns = (allTrips || [])
    .map((trip) => {
      const safe = escapeMapHtml(trip);
      const isAct = activeTrip === trip;
      return `
        <button type="button" class="jmap-trip-pill ${isAct ? "active" : ""}" onclick="selectMapJournalTrip('${safe}')">
          <span>✈️ ${safe}</span>
        </button>
      `;
    })
    .join("");
  const playBtn = visibleCount >= 2 && jMode === "journey"
    ? `<button type="button" class="jmap-trip-pill ${_journalPlayTimer ? "active" : ""}" id="mapJournalPlayBtn" onclick="toggleJournalJourneyPlayback()">
        <span>${_journalPlayTimer ? "⏹ Dừng phát" : "▶ Phát tuyến"}</span>
      </button>`
    : "";
  bar.innerHTML = playBtn + modeBtns + allBtn + tripBtns;
}

function updateJournalMapStats(points, totalRouteKm, unlocatedCount = 0) {
  const countEl = document.getElementById("mapPointCountText");
  const totalAmtEl = document.getElementById("mapVisibleTotalAmount");
  const areaTotalEl = document.getElementById("mapAreaSummaryTotal");
  const pts = Array.isArray(points) ? points : [];
  const kmText = totalRouteKm > 0 ? `~${totalRouteKm.toFixed(1)} km` : `${pts.length} kỷ niệm`;

  if (countEl) countEl.textContent = `${pts.length} chặng`;
  if (totalAmtEl) totalAmtEl.textContent = kmText;
  if (areaTotalEl) areaTotalEl.textContent = `${pts.length} chặng · ${kmText}`;

  const helperCard = document.getElementById("mapUnlocatedHelperCard");
  const unlocatedText = document.getElementById("mapUnlocatedCountText");
  if (helperCard && unlocatedText) {
    helperCard.style.display = unlocatedCount > 0 ? "flex" : "none";
    if (unlocatedCount > 0) {
      unlocatedText.textContent = `${unlocatedCount} nhật ký chưa gắn vị trí`;
    }
  }
}

function updateJournalMapStatsFromBounds() {
  if (!spendingMap || State.mapType !== "journal") return;
  const pts = _lastRenderedJournalPoints?.points || [];
  if (pts.length === 0) {
    updateJournalMapStats([], 0, _lastRenderedJournalPoints?.unlocatedCount || 0);
    return;
  }
  const bounds = spendingMap.getBounds();
  const visiblePts = pts.filter((pt) => bounds.contains([pt.coords.lat, pt.coords.lng]));
  const km =
    typeof calculateJournalRouteDistanceKm === "function"
      ? calculateJournalRouteDistanceKm(visiblePts)
      : _lastRenderedJournalPoints.totalRouteKm || 0;
  updateJournalMapStats(visiblePts, km, _lastRenderedJournalPoints?.unlocatedCount || 0);
}
window.updateJournalMapStatsFromBounds = updateJournalMapStatsFromBounds;

function renderMapExploreSheetForJournal(points, unlocatedEntries = [], totalRouteKm = 0, allTrips = []) {
  if (typeof renderMapSavedPlacesStrip === "function") {
    renderMapSavedPlacesStrip();
  }
  const quickStrip = document.getElementById("mapExploreQuickStrip");
  const hotspotsEl = document.getElementById("mapExploreHotspotsList");
  const txListEl = document.getElementById("mapExploreTxList");
  const unlocatedWrap = document.getElementById("mapExploreUnlocatedWrap");

  if (quickStrip) {
    if (!points || points.length === 0) {
      quickStrip.innerHTML =
        '<div style="font-size:0.72rem;color:var(--text-muted);padding:6px 2px;">Chưa có kỷ niệm nhật ký nào có vị trí GPS trong bộ lọc này.</div>';
    } else {
      quickStrip.innerHTML = points
        .slice(0, 12)
        .map(({ entry, coords }, idx) => {
          const moodTheme = getJournalPinMoodTheme(entry.mood);
          const legNum = idx + 1;
          const prev = idx > 0 ? points[idx - 1].coords : null;
          const legKm =
            prev && typeof getDistanceKm === "function"
              ? getDistanceKm(prev.lat, prev.lng, coords.lat, coords.lng)
              : 0;
          const distLabel = legKm > 0.05 ? `+${legKm.toFixed(1)} km` : formatDateDisplay(entry.date);
          return `
            <div class="gmap-place-chip" onclick="selectJournalMapPoint('${escapeMapHtml(entry.id)}')">
              <div class="gmap-place-icon" style="background:${moodTheme.bg};color:#ffffff;font-size:0.85rem;font-weight:800;">
                ${moodTheme.emoji}
              </div>
              <div class="gmap-place-meta">
                <div class="gmap-place-name">#${legNum} ${escapeMapHtml(entry.subject || coords.address)}</div>
                <div class="gmap-place-amt">${escapeMapHtml(coords.address || "Địa điểm")} · <span style="color:var(--text-muted);font-weight:600;">${distLabel}</span></div>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  if (hotspotsEl) {
    if (allTrips && allTrips.length > 0) {
      hotspotsEl.innerHTML = allTrips
        .map((trip) => {
          const tripPts = points.filter((p) => String(p.entry.tripName || "").trim() === trip);
          const tripKm =
            typeof calculateJournalRouteDistanceKm === "function"
              ? calculateJournalRouteDistanceKm(tripPts)
              : 0;
          return `
            <div class="gmap-hotspot-pill" onclick="selectMapJournalTrip('${escapeMapHtml(trip)}')" style="cursor:pointer;">
              <span>✈️ ${escapeMapHtml(trip)}</span>
              <strong>${tripPts.length} chặng${tripKm > 0 ? ` · ${tripKm.toFixed(1)} km` : ""}</strong>
            </div>
          `;
        })
        .join("");
    } else if (points && points.length > 0) {
      hotspotsEl.innerHTML = `
        <div class="gmap-hotspot-pill">
          <span>📓 Tổng hành trình</span>
          <strong>${points.length} chặng${totalRouteKm > 0 ? ` · ${totalRouteKm.toFixed(1)} km` : ""}</strong>
        </div>
      `;
    } else {
      hotspotsEl.innerHTML = "";
    }
  }

  if (txListEl) {
    if (!points || points.length === 0) {
      txListEl.innerHTML =
        '<div style="font-size:0.76rem;color:var(--text-muted);text-align:center;padding:14px;">Hãy mở Nhật ký và tạo kỷ niệm mới — vị trí GPS sẽ tự động hiển thị thành chặng hành trình tại đây!</div>';
    } else {
      txListEl.innerHTML = points
        .slice(0, 35)
        .map(({ entry, coords }, idx) => {
          const moodTheme = getJournalPinMoodTheme(entry.mood);
          const photos = getJournalEntryPhotosSafe(entry);
          const tripTag = entry.tripName ? ` · ✈️ ${escapeMapHtml(entry.tripName)}` : "";
          return `
            <div class="gmap-tx-list-row" onclick="selectJournalMapPoint('${escapeMapHtml(entry.id)}')">
              <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                <div style="width:30px;height:30px;border-radius:10px;background:${moodTheme.bg};color:#ffffff;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:0.9rem;">
                  ${moodTheme.emoji}
                </div>
                <div style="min-width:0;">
                  <div style="font-size:0.75rem;font-weight:800;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">#${idx + 1} · ${escapeMapHtml(entry.subject || "Nhật ký")}</div>
                  <div style="font-size:0.63rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">📍 ${escapeMapHtml(coords.address)} · ${formatDateDisplay(entry.date)}${tripTag}</div>
                </div>
              </div>
              ${
                photos[0]
                  ? `<img src="${escapeMapHtml(photos[0])}" alt="Ảnh kỷ niệm" style="width:32px;height:32px;border-radius:8px;object-fit:cover;flex-shrink:0;" />`
                  : `<span style="font-size:0.66rem;font-weight:800;padding:3px 7px;border-radius:99px;background:${moodTheme.bg};color:#ffffff;flex-shrink:0;">Chặng ${idx + 1}</span>`
              }
            </div>
          `;
        })
        .join("");
    }
  }

  if (unlocatedWrap) {
    if (unlocatedEntries.length > 0) {
      const firstId = escapeMapHtml(unlocatedEntries[0].id);
      unlocatedWrap.innerHTML = `
        <div style="padding:10px 12px;background:var(--bg-card-subtle);border-radius:12px;border:1px dashed var(--border-card);display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span style="font-size:0.7rem;font-weight:700;color:var(--text-secondary);">${unlocatedEntries.length} nhật ký chưa có địa điểm</span>
          <button type="button" onclick="openJournalEntryFromMap('${firstId}')" style="padding:5px 10px;border-radius:99px;background:#1d4ed8;color:#ffffff;border:none;font-size:0.68rem;font-weight:700;cursor:pointer;">Gắn vị trí</button>
        </div>
      `;
    } else {
      unlocatedWrap.innerHTML = "";
    }
  }
}

function openJournalBigMapCluster(idx) {
  const cl = (_lastRenderedJournalPoints?.clusters || [])[Number(idx)];
  if (cl && typeof openJournalPlaceModal === "function") {
    openJournalPlaceModal(cl);
  }
}
window.openJournalBigMapCluster = openJournalBigMapCluster;

let _lastJournalBoundsList = [];
let _journalPlayTimer = null;
let _journalPlayIdx = 0;

window._getLastJournalBounds = () => _lastJournalBoundsList;

function stopJournalJourneyPlayback(keepStoryBar = false) {
  if (_journalPlayTimer) {
    clearInterval(_journalPlayTimer);
    _journalPlayTimer = null;
  }
  const btn = document.getElementById("mapJournalPlayBtn");
  if (btn) {
    btn.classList.remove("active");
    btn.innerHTML = "<span>▶ Phát tuyến</span>";
  }
  if (!keepStoryBar) {
    const sb = document.getElementById("mapJournalStoryBar");
    if (sb) sb.classList.add("hidden");
  } else {
    renderJournalStoryBar(_journalPlayIdx);
  }
}
window.stopJournalJourneyPlayback = stopJournalJourneyPlayback;

function renderJournalStoryBar(activeIdx = _journalPlayIdx) {
  const sb = document.getElementById("mapJournalStoryBar");
  if (!sb) return;
  const pts = _lastRenderedJournalPoints?.points || [];
  if (State.mapType !== "journal" || State.mapJournalMode !== "journey" || pts.length < 2) {
    sb.classList.add("hidden");
    sb.innerHTML = "";
    return;
  }
  const isPlaying = Boolean(_journalPlayTimer);
  const hasSelected = Boolean(State.mapSelectedJournalId);
  if (!isPlaying && !hasSelected) {
    sb.classList.add("hidden");
    return;
  }

  const idx = Math.max(0, Math.min(pts.length - 1, Number(activeIdx) || 0));
  _journalPlayIdx = idx;
  const cumKm =
    typeof calculateJournalRouteDistanceKm === "function"
      ? calculateJournalRouteDistanceKm(pts.slice(0, idx + 1))
      : 0;
  let linkedExp = 0;
  const seenTx = new Set();
  pts.slice(0, idx + 1).forEach(({ entry }) => {
    (entry.linkedTxIds || []).forEach((tid) => {
      if (seenTx.has(tid)) return;
      seenTx.add(tid);
      const tx = (State.transactions || []).find((t) => t.id === tid);
      if (tx && tx.type === "expense") linkedExp += Number(tx.amount) || 0;
    });
  });

  const pct = Math.round(((idx + 1) / pts.length) * 100);
  const curStop = pts[idx];
  const moodTheme = getJournalPinMoodTheme(curStop?.entry?.mood);

  sb.classList.remove("hidden");
  sb.innerHTML = `
    <div class="gsb-main-row">
      <div class="gsb-info">
        <span class="gsb-badge">${moodTheme.emoji} Chặng ${idx + 1}/${pts.length}</span>
        <span class="gsb-meta">${cumKm > 0 ? `${cumKm.toFixed(1)} km` : curStop?.coords?.address || ""}${linkedExp > 0 ? ` · Chi -${formatShortK(linkedExp)}` : ""}</span>
      </div>
      <div class="gsb-controls">
        <button type="button" class="gsb-btn" onclick="stepJournalStory(-1)" title="Chặng trước" ${idx <= 0 ? "disabled" : ""}>◀</button>
        <button type="button" class="gsb-btn primary" onclick="toggleJournalJourneyPlayback()" title="${isPlaying ? "Tạm dừng" : "Phát"}">${isPlaying ? "⏸" : "▶"}</button>
        <button type="button" class="gsb-btn" onclick="stepJournalStory(1)" title="Chặng sau" ${idx >= pts.length - 1 ? "disabled" : ""}>▶▶</button>
        <button type="button" class="gsb-btn" onclick="stopJournalJourneyPlayback(false); closeMapSelectedTxCard();" title="Đóng">✕</button>
      </div>
    </div>
    <div class="gsb-progress-track"><div class="gsb-progress-fill" style="width:${pct}%;"></div></div>
  `;
}
window.renderJournalStoryBar = renderJournalStoryBar;

window.stepJournalStory = (delta = 1) => {
  const pts = _lastRenderedJournalPoints?.points || [];
  if (!pts.length) return;
  const next = Math.max(0, Math.min(pts.length - 1, _journalPlayIdx + Number(delta)));
  _journalPlayIdx = next;
  selectJournalMapPoint(pts[next].entry.id);
};

function toggleJournalJourneyPlayback() {
  if (_journalPlayTimer) {
    stopJournalJourneyPlayback(true);
    showToast("Đã tạm dừng phát hành trình");
    return;
  }
  const pts = _lastRenderedJournalPoints?.points || [];
  if (pts.length < 2) {
    showToast("Cần ít nhất 2 điểm để phát hành trình", true);
    return;
  }
  if (State.mapJournalMode !== "journey") {
    State.mapJournalMode = "journey";
    renderSpendingMapScreen({ autoFit: false });
  }
  if (_journalPlayIdx >= pts.length - 1 || !State.mapSelectedJournalId) _journalPlayIdx = 0;
  const btn = document.getElementById("mapJournalPlayBtn");
  if (btn) {
    btn.classList.add("active");
    btn.innerHTML = "<span>⏹ Dừng phát</span>";
  }
  _journalPlayTimer = setInterval(() => {
    const list = _lastRenderedJournalPoints?.points || [];
    _journalPlayIdx++;
    if (_journalPlayIdx >= list.length) {
      stopJournalJourneyPlayback(true);
      showToast("🎉 Đã phát hết hành trình!");
      return;
    }
    selectJournalMapPoint(list[_journalPlayIdx].entry.id);
  }, 1650);
  selectJournalMapPoint(pts[_journalPlayIdx].entry.id);
}
window.toggleJournalJourneyPlayback = toggleJournalJourneyPlayback;

function renderJournalJourneyMap({ period = "all", search = "", radiusKm = 0, userLoc = null, autoFit = true } = {}) {
  if (!spendingMap || !mapMarkersLayer) return;
  const activeTrip = State.mapJournalTrip || "all";
  const jMode = State.mapJournalMode || "journey";
  const data =
    typeof getJournalJourneyPoints === "function"
      ? getJournalJourneyPoints({ period, search, radiusKm, userLoc, tripFilter: activeTrip })
      : { points: [], clusters: [], unlocatedEntries: [], unlocatedCount: 0, allTrips: [], totalRouteKm: 0 };

  _lastRenderedJournalPoints = data;
  const { points, clusters = [], unlocatedEntries, unlocatedCount, allTrips, totalRouteKm } = data;

  const allCountForBar =
    typeof getJournalJourneyPoints === "function"
      ? getJournalJourneyPoints({ period, search, radiusKm, userLoc, tripFilter: "all" }).points.length
      : points.length;
  renderJournalTripFilterBar(allTrips, activeTrip, allCountForBar);

  mapMarkersLayer.clearLayers();
  if (journalRouteLayer) journalRouteLayer.clearLayers();

  const bounds = [];

  if (jMode === "memory" || jMode === "mood") {
    clusters.forEach((cl, cIdx) => {
      bounds.push([cl.lat, cl.lng]);
      const moodTheme = getJournalPinMoodTheme(cl.dominantMood);
      const bgCol = jMode === "mood" ? moodTheme.bg : "#1e293b";
      const photoHtml = jMode === "memory" && cl.photos[0]
        ? `<img class="jpin-photo-ring" src="${escapeMapHtml(cl.photos[0].src)}" alt="" />`
        : `<span>${moodTheme.emoji}</span>`;
      const badgeHtml = cl.count > 1 ? `<span class="jpin-count-badge">${cl.count}</span>` : "";
      const pinHtml = `<div class="journal-cluster-pin" style="background:${bgCol};">${photoHtml}<span>${escapeMapHtml(cl.name.slice(0, 14))}</span>${badgeHtml}</div>`;
      const icon = L.divIcon({
        className: "journal-pin-wrapper",
        html: pinHtml,
        iconSize: null,
        iconAnchor: [24, 20],
      });
      const marker = L.marker([cl.lat, cl.lng], { icon }).addTo(mapMarkersLayer);
      marker.on("click", () => openJournalBigMapCluster(cIdx));
    });
  } else {
    if (points.length >= 2 && journalRouteLayer && typeof L !== "undefined") {
      const latLngs = points.map((p) => [p.coords.lat, p.coords.lng]);
      L.polyline(latLngs, {
        color: "#ffffff",
        weight: 6,
        opacity: 0.48,
        lineCap: "round",
        lineJoin: "round",
      }).addTo(journalRouteLayer);
      L.polyline(latLngs, {
        color: "#1d4ed8",
        weight: 3.5,
        opacity: 0.92,
        dashArray: "8, 8",
        lineCap: "round",
        lineJoin: "round",
      }).addTo(journalRouteLayer);
    }

    const coordSeen = new Map();

    points.forEach(({ entry, coords }, idx) => {
      const coordKey = `${coords.lat.toFixed(4)}_${coords.lng.toFixed(4)}`;
      const dupIdx = coordSeen.get(coordKey) || 0;
      coordSeen.set(coordKey, dupIdx + 1);

      const angle = dupIdx * 2.1;
      const radiusDeg = dupIdx > 0 ? 0.00045 + dupIdx * 0.00018 : 0;
      const plotLat = coords.lat + Math.sin(angle) * radiusDeg;
      const plotLng = coords.lng + Math.cos(angle) * radiusDeg;
      bounds.push([plotLat, plotLng]);

      const moodTheme = getJournalPinMoodTheme(entry.mood);
      const photos = getJournalEntryPhotosSafe(entry);
      const shortTitle = escapeMapHtml((entry.subject || coords.address || "Nhật ký").slice(0, 14));
      const isAct = State.mapSelectedJournalId === entry.id;
      const photoThumb = photos[0]
        ? `<img class="jmap-pin-photo" src="${escapeMapHtml(photos[0])}" alt="" />`
        : "";

      const pinHtml = `
        <div class="journal-map-pin ${isAct ? "active" : ""}" data-journal-id="${escapeMapHtml(entry.id)}" style="background:${moodTheme.bg};border-color:${moodTheme.border};color:#ffffff;">
          <span class="jmap-pin-leg">#${idx + 1}</span>
          ${photoThumb}
          <span class="jmap-pin-emoji">${moodTheme.emoji}</span>
          <span class="jmap-pin-title">${shortTitle}</span>
          <span class="jmap-pin-arrow" style="border-top-color:${moodTheme.bg};"></span>
        </div>
      `;

      const icon = L.divIcon({
        className: "journal-pin-wrapper",
        html: pinHtml,
        iconSize: null,
        iconAnchor: [24, 34],
      });

      const marker = L.marker([plotLat, plotLng], { icon, zIndexOffset: isAct ? 1000 : 120 }).addTo(mapMarkersLayer);
      marker.on("click", () => selectJournalMapPoint(entry.id));
    });
  }

  _lastJournalBoundsList = bounds;
  if (autoFit !== false && !State.mapSelectedJournalId && bounds.length > 0) {
    if (bounds.length === 1) {
      flyToMapPointAboveSheet(bounds[0][0], bounds[0][1], 14, { duration: 0.45, offsetY: 64 });
    } else {
      spendingMap.fitBounds(bounds, { paddingTopLeft: [32, 148], paddingBottomRight: [32, 198], maxZoom: 14, animate: true });
    }
  }

  renderMapExploreSheetForJournal(points, unlocatedEntries, totalRouteKm, allTrips);
  if (typeof renderMapExplorePhotoWall === "function") {
    renderMapExplorePhotoWall(points, "journal");
  }
  updateJournalMapStats(points, totalRouteKm, unlocatedCount);
  renderJournalStoryBar(_journalPlayIdx);
}
window.renderJournalJourneyMap = renderJournalJourneyMap;

function openJournalEntryFromMap(entryId) {
  if (typeof switchActiveScreen === "function") switchActiveScreen("journal");
  setTimeout(() => {
    if (typeof openJournalReaderModal === "function") openJournalReaderModal(entryId);
    else if (typeof openNewJournalModal === "function") openNewJournalModal(entryId);
  }, 160);
}
window.openJournalEntryFromMap = openJournalEntryFromMap;

function selectJournalMapPoint(entryId) {
  if (!entryId) return;
  const pts = _lastRenderedJournalPoints?.points || [];
  let idx = pts.findIndex((p) => p.entry.id === entryId);
  let target = idx !== -1 ? pts[idx] : null;
  if (!target) {
    const entry = (State.journals || []).find((j) => j.id === entryId);
    const coords = entry && typeof resolveJournalCoordinates === "function" ? resolveJournalCoordinates(entry) : null;
    if (!entry || !coords) return;
    target = { entry, coords };
    idx = 0;
  }

  const { entry, coords } = target;
  State.mapSelectedJournalId = entry.id;
  State.mapSelectedTxId = null;
  _journalPlayIdx = Math.max(0, idx);
  renderJournalStoryBar(_journalPlayIdx);

  document.querySelectorAll(".journal-map-pin").forEach((el) => {
    el.classList.toggle("active", el.dataset.journalId === entry.id);
  });

  if (spendingMap) {
    flyToMapPointAboveSheet(coords.lat, coords.lng, Math.max(spendingMap.getZoom(), 14), {
      duration: 0.48,
      offsetY: 112,
    });
  }

  const card = document.getElementById("mapSelectedTxCard");
  const contentEl = document.getElementById("mapSelectedTxCardContent");
  const dock = document.getElementById("mapBottomDock");
  if (!card) return;
  card.classList.remove("hidden", "is-expanded", "is-dragging");
  dock?.classList.remove("is-card-expanded");
  card.style.display = "block";
  card.style.transform = "translate3d(0, 0, 0)";
  card.style.opacity = "1";
  card.style.maxHeight = "";

  const moodTheme = getJournalPinMoodTheme(entry.mood);
  const photos = getJournalEntryPhotosSafe(entry);
  const plainText = String(entry.content || "")
    .replace(/[#>*_`\[\]]/g, "")
    .trim();
  const excerpt = plainText ? `${plainText.slice(0, 140)}${plainText.length > 140 ? "..." : ""}` : "Không có nội dung chi tiết";
  const peopleList = Array.isArray(entry.people) ? entry.people : [];
  const photosStrip =
    photos.length > 0
      ? `<div class="jmap-card-photos">${photos
          .slice(0, 4)
          .map(
            (src, pIdx) =>
              `<img src="${escapeMapHtml(src)}" alt="Ảnh kỷ niệm" onclick="if(typeof openJournalPhotoViewer==='function')openJournalPhotoViewer('${escapeMapHtml(entry.id)}', ${pIdx})" />`,
          )
          .join("")}</div>`
      : "";

  const prev = idx > 0 ? pts[idx - 1].coords : null;
  const legKm =
    prev && typeof getDistanceKm === "function" ? getDistanceKm(prev.lat, prev.lng, coords.lat, coords.lng) : 0;
  const distMeta = legKm > 0.05 ? ` · Cách chặng trước ${legKm.toFixed(1)} km` : "";
  const tripMeta = entry.tripName ? `<span>✈️ ${escapeMapHtml(entry.tripName)}</span>` : "";
  const peopleMeta = peopleList.length > 0 ? `<span>👥 ${escapeMapHtml(peopleList.join(", "))}</span>` : "";

  const targetEl = contentEl || card;
  targetEl.innerHTML = `
    <div class="map-card-header">
      <div class="map-card-cat-wrap">
        <div class="map-card-cat-icon" style="background:${moodTheme.bg};color:#ffffff;font-size:1rem;">
          ${moodTheme.emoji}
        </div>
        <div class="map-card-title-box">
          <div class="map-card-cat-name">#${idx + 1} · ${escapeMapHtml(entry.subject || "Nhật ký hành trình")}</div>
          <div class="map-card-tx-meta">📍 ${escapeMapHtml(coords.address)} · ${formatDateDisplay(entry.date)}${distMeta}</div>
        </div>
      </div>
      <div class="map-card-amount-box">
        <span style="font-size:0.68rem;font-weight:800;padding:3px 8px;border-radius:99px;background:${moodTheme.bg};color:#ffffff;white-space:nowrap;">${moodTheme.label}</span>
        <button type="button" class="btn-icon-subtle" onclick="closeMapSelectedTxCard()" title="Đóng" style="width:26px;height:26px;flex-shrink:0;">
          <i data-lucide="x" style="width:14px;height:14px;"></i>
        </button>
      </div>
    </div>
    ${photosStrip}
    ${
      tripMeta || peopleMeta
        ? `<div class="jmap-card-tags">${tripMeta}${peopleMeta}</div>`
        : ""
    }
    <div class="jmap-card-excerpt">${escapeMapHtml(excerpt)}</div>
    <div class="map-card-actions-bar" style="margin-top:8px;">
      <button type="button" class="map-card-primary-btn" onclick="openJournalEntryFromMap('${escapeMapHtml(entry.id)}')">
        <i data-lucide="book-open" style="width:13px;height:13px;"></i>
        <span>Xem / Sửa bài</span>
      </button>
      <a class="map-card-subtle-btn" href="https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:inline-flex;align-items:center;gap:4px;">
        <i data-lucide="navigation" style="width:13px;height:13px;"></i>
        <span>Chỉ đường</span>
      </a>
    </div>
  `;

  if (window.lucide?.createIcons) window.lucide.createIcons();
  attachMapCardDragEngine();
  if (typeof window.syncMapFloatingWithSheet === "function") {
    const sheet = document.getElementById("mapExploreSheet");
    const h = sheet ? sheet.getBoundingClientRect().height : 158;
    window.syncMapFloatingWithSheet(h, null, false);
  }
}
window.selectJournalMapPoint = selectJournalMapPoint;

/* =========================================================================
   MAP PIN QUICK-ADD TRANSACTION (Long-Press Map or + FAB)
   ========================================================================= */
function findNearestKnownLabel(lat, lng) {
  if (typeof KNOWN_GEO_LOCATIONS === "undefined" || typeof getDistanceKm !== "function") {
    return `${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}`;
  }
  let best = null;
  let minKm = 4.5;
  KNOWN_GEO_LOCATIONS.forEach((loc) => {
    const d = getDistanceKm(lat, lng, loc.lat, loc.lng);
    if (d < minKm) {
      minKm = d;
      best = loc.name;
    }
  });
  return best || `Vị trí (${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)})`;
}

window.openWizardFromMapPin = (lat, lng, addressEncoded = "", catEncoded = "", noteEncoded = "") => {
  if (typeof _mapTempDraftMarker !== "undefined" && _mapTempDraftMarker && spendingMap) {
    try { spendingMap.removeLayer(_mapTempDraftMarker); } catch {}
    _mapTempDraftMarker = null;
  }
  const addr = addressEncoded ? decodeURIComponent(addressEncoded) : findNearestKnownLabel(lat, lng);
  const categoryId = catEncoded ? decodeURIComponent(catEncoded) : "";
  const note = noteEncoded ? decodeURIComponent(noteEncoded) : "";
  if (typeof openTransactionWizard === "function") {
    openTransactionWizard(null, false, {
      step: 3,
      ...(categoryId ? { categoryId } : {}),
      ...(note ? { note } : {}),
      location: { lat: Number(lat), lng: Number(lng), address: addr },
    });
  }
};

function buildDraftMarkerPopupHtml(lat, lng, addr) {
  const encoded = encodeURIComponent(addr || "");
  return `<div style="min-width:205px;padding:2px;">
    <div style="font-size:0.74rem;font-weight:800;color:var(--text-primary);margin-bottom:2px;">📍 ${escapeMapHtml(addr)}</div>
    <div style="font-size:0.62rem;color:var(--text-secondary);margin-bottom:7px;">Kéo ghim bằng ngón tay để căn chuẩn từng mét · Rồi bấm ghi:</div>
    <button type="button" onclick="openWizardFromMapPin(${Number(lat)},${Number(lng)},'${encoded}')" style="width:100%;padding:6px 10px;border-radius:99px;border:none;background:var(--primary-solid,var(--primary));color:var(--primary-ink,#fff);font-size:0.72rem;font-weight:800;cursor:pointer;">+ Ghi giao dịch tại đây</button>
  </div>`;
}

async function promptMapQuickAddAtLatLng(lat, lng, presetAddress = "") {
  if (!spendingMap || typeof L === "undefined") return;
  if (typeof _mapTempDraftMarker !== "undefined" && _mapTempDraftMarker) {
    try { spendingMap.removeLayer(_mapTempDraftMarker); } catch {}
    _mapTempDraftMarker = null;
  }

  let addr = presetAddress || findNearestKnownLabel(lat, lng);
  if (!presetAddress && typeof reverseGeocodeVietnamese === "function" && navigator.onLine !== false) {
    try {
      const geo = await Promise.race([
        reverseGeocodeVietnamese(lat, lng),
        new Promise((r) => setTimeout(() => r(null), 1600)),
      ]);
      if (geo && geo.address) addr = geo.address;
    } catch {}
  }

  const icon = L.divIcon({
    className: "custom-div-icon",
    html: '<div class="gmap-draft-pin"><i data-lucide="map-pin" style="width:18px;height:18px;color:#fff"></i></div>',
    iconSize: [34, 34],
    iconAnchor: [17, 34],
  });
  _mapTempDraftMarker = L.marker([lat, lng], { icon, draggable: true, zIndexOffset: 1100 }).addTo(spendingMap);
  _mapTempDraftMarker
    .bindPopup(buildDraftMarkerPopupHtml(lat, lng, addr), { closeButton: true, offset: [0, -28] })
    .openPopup();

  _mapTempDraftMarker.on("dragend", async (ev) => {
    const newLl = ev?.target?.getLatLng?.();
    if (!newLl) return;
    if (typeof triggerHaptic === "function") triggerHaptic("light");
    let newAddr = findNearestKnownLabel(newLl.lat, newLl.lng);
    if (typeof reverseGeocodeVietnamese === "function" && navigator.onLine !== false) {
      try {
        const geo = await Promise.race([
          reverseGeocodeVietnamese(newLl.lat, newLl.lng),
          new Promise((r) => setTimeout(() => r(null), 1400)),
        ]);
        if (geo && geo.address) newAddr = geo.address;
      } catch {}
    }
    _mapTempDraftMarker.setPopupContent(buildDraftMarkerPopupHtml(newLl.lat, newLl.lng, newAddr));
    _mapTempDraftMarker.openPopup();
  });

  flyToMapPointAboveSheet(lat, lng, Math.max(spendingMap.getZoom(), 15), { duration: 0.42, offsetY: 50 });
  if (window.lucide?.createIcons) window.lucide.createIcons();
}
window.promptMapQuickAddAtLatLng = promptMapQuickAddAtLatLng;

window.flyToOmniboxPlace = (lat, lng, encodedName = "", txId = "") => {
  document.getElementById("mapSearchResultsPopover")?.classList.add("hidden");
  if (txId) {
    const input = document.getElementById("mapSearchInput");
    const clr = document.getElementById("mapClearSearchBtn");
    if (input) input.value = "";
    if (clr) clr.style.display = "none";
    State.mapSearch = "";
    renderSpendingMapScreen({ autoFit: false });
    selectMapClusterById(txId);
    return;
  }
  const placeName = encodedName ? decodeURIComponent(encodedName) : "";
  promptMapQuickAddAtLatLng(Number(lat), Number(lng), placeName);
};

window.promptMapQuickAddAtCurrentView = () => {
  const c =
    (spendingMap && typeof spendingMap.getCenter === "function" ? spendingMap.getCenter() : null) ||
    State.userGpsCoords ||
    { lat: 10.7769, lng: 106.7009 };
  promptMapQuickAddAtLatLng(c.lat, c.lng);
};

