/* ==========================================================================
   SPENDING MAP & GEO-ANALYTICS CONTROLLER (MODERN FINTECH MAP RADAR)
   ========================================================================== */

const KNOWN_GEO_LOCATIONS = [
  {
    keywords: ["nguyễn huệ", "bến nghé", "q.1", "quận 1"],
    lat: 10.7744,
    lng: 106.7027,
    name: "Bến Nghé, Quận 1",
  },
  {
    keywords: ["lê duẩn", "nhà thờ", "bưu điện", "diamond"],
    lat: 10.7828,
    lng: 106.6993,
    name: "Bến Nghé, Quận 1",
  },
  {
    keywords: ["landmark", "bình thạnh", "phường 22", "vinhomes"],
    lat: 10.795,
    lng: 106.7218,
    name: "Phường 22, Bình Thạnh",
  },
  {
    keywords: ["thảo điền", "thủ đức", "quận 2", "an phú"],
    lat: 10.8035,
    lng: 106.736,
    name: "Thảo Điền, TP. Thủ Đức",
  },
  {
    keywords: ["bến thành", "lê lợi", "chợ bến thành"],
    lat: 10.7725,
    lng: 106.698,
    name: "Bến Thành, Quận 1",
  },
  {
    keywords: ["hồ con rùa", "quận 3", "võ văn tần", "trần cao vân"],
    lat: 10.7826,
    lng: 106.6961,
    name: "Võ Thị Sáu, Quận 3",
  },
  {
    keywords: ["phú mỹ hưng", "quận 7", "tân phong", "crescent"],
    lat: 10.7294,
    lng: 106.7118,
    name: "Tân Phong, Quận 7",
  },
  {
    keywords: ["tân sơn nhất", "tân bình", "trường sơn", "sân bay"],
    lat: 10.8164,
    lng: 106.6653,
    name: "Phường 2, Tân Bình",
  },
  {
    keywords: ["phú nhuận", "phan xích long", "hoa phượng"],
    lat: 10.796,
    lng: 106.6872,
    name: "Phường 2, Phú Nhuận",
  },
  {
    keywords: ["quận 10", "sư vạn hạnh", "vạn hạnh mall"],
    lat: 10.7712,
    lng: 106.6685,
    name: "Phường 12, Quận 10",
  },
  {
    keywords: ["gò vấp", "quang trung", "phan văn trị"],
    lat: 10.8385,
    lng: 106.6658,
    name: "Phường 10, Gò Vấp",
  },
];

function getDistanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 999999;
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function resolveTransactionCoordinates(tx) {
  if (
    tx.location &&
    typeof tx.location === "object" &&
    tx.location.lat &&
    tx.location.lng
  ) {
    return {
      lat: Number(tx.location.lat),
      lng: Number(tx.location.lng),
      address: tx.location.address || "",
    };
  }
  const textToSearch = (
    (tx.location?.address || "") +
    " " +
    (tx.note || "")
  ).toLowerCase();
  if (textToSearch.trim()) {
    for (const loc of KNOWN_GEO_LOCATIONS) {
      if (loc.keywords.some((k) => textToSearch.includes(k))) {
        return {
          lat: loc.lat,
          lng: loc.lng,
          address: loc.name,
          isEstimated: true,
        };
      }
    }
  }
  return null;
}

/**
 * Initialize Leaflet Map with Google Maps / Modern Tiles
 */
function initSpendingMap() {
  const container = document.getElementById("spendingMapContainer");
  if (!container) return;
  if (spendingMap) return;
  if (typeof L === "undefined") {
    console.warn("Leaflet is not loaded yet");
    return;
  }

  spendingMap = L.map("spendingMapContainer", {
    zoomControl: false,
    attributionControl: false,
    maxZoom: 20,
    minZoom: 5,
  }).setView([10.7769, 106.7009], 13); // Default to center of Ho Chi Minh City

  State.mapLayerType = State.mapLayerType || "digital";
  State.mapHeatmapEnabled = State.mapHeatmapEnabled ?? false;

  mapTileLayer = getMapTileLayer(State.mapLayerType);
  mapTileLayer.addTo(spendingMap);

  spendingHeatmapLayer = L.layerGroup().addTo(spendingMap);
  mapMarkersLayer = L.layerGroup().addTo(spendingMap);

  // Update visible stats & heatmap on pan / zoom
  spendingMap.on("moveend", () => {
    updateMapVisibleStats();
  });
}

/**
 * Multi-Provider Map Tiles (Google Maps, Esri ArcGIS, OpenStreetMap)
 */
function getMapTileLayer(type = "digital") {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";

  if (type === "satellite" || type === "google_satellite") {
    // 1. Google Maps Vệ tinh Hybrid: Ảnh vệ tinh siêu nét + Tên đường tiếng Việt
    return L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        subdomains: ["0", "1", "2", "3"],
        maxZoom: 20,
        attribution: "© Google Maps Satellite",
      }
    );
  } else if (type === "esri" || type === "arcgis") {
    // 2. Esri ArcGIS World Street Map: Đô thị chuyên nghiệp, sạch sẽ, không đỏ, không rối
    return L.tileLayer(
      "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution: "© Esri ArcGIS",
      }
    );
  } else if (type === "osm") {
    // 3. OpenStreetMap Chuẩn (Bản đồ chuẩn quốc tế, không màu đỏ)
    return L.tileLayer(
      "https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png",
      {
        subdomains: ["a", "b", "c"],
        maxZoom: 19,
        attribution: "© OpenStreetMap contributors",
      }
    );
  } else {
    // 4. Mặc định: Bản đồ số Google Maps (tiếng Việt)
    if (isDark) {
      // Esri ArcGIS Dark Gray Canvas cho Dark Mode
      return L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
        {
          maxZoom: 19,
          attribution: "© Esri ArcGIS Dark",
        }
      );
    } else {
      // Google Maps Bản đồ số tiếng Việt: hiển thị đầy đủ tên đường, ngõ hẻm chuẩn VN
      return L.tileLayer(
        "https://mt{s}.google.com/vt/lyrs=m&hl=vi&x={x}&y={y}&z={z}",
        {
          subdomains: ["0", "1", "2", "3"],
          maxZoom: 20,
          attribution: "© Google Maps",
        }
      );
    }
  }
}

function setGoogleMapLayer(layerType) {
  if (!spendingMap) return;
  State.mapLayerType = layerType || "digital";
  if (mapTileLayer) spendingMap.removeLayer(mapTileLayer);
  mapTileLayer = getMapTileLayer(State.mapLayerType);
  mapTileLayer.addTo(spendingMap);

  document.querySelectorAll("#mapLayersPopover .gmap-layer-tile").forEach((t) => {
    t.classList.toggle("active", t.dataset.mlayer === State.mapLayerType);
  });

  const layerInfo = {
    digital: "Bản đồ Google Maps Mặc định",
    satellite: "Bản đồ Vệ tinh",
    esri: "Bản đồ Đường phố ArcGIS",
    osm: "Bản đồ OpenStreetMap",
  };
  showToast(layerInfo[State.mapLayerType] || "Đã đổi kiểu bản đồ");
}

function switchGoogleMapLayer() {
  const layers = ["digital", "satellite", "esri", "osm"];
  let curIdx = layers.indexOf(State.mapLayerType);
  if (curIdx === -1) curIdx = 0;
  setGoogleMapLayer(layers[(curIdx + 1) % layers.length]);
}
window.setGoogleMapLayer = setGoogleMapLayer;

/**
 * Toggle Spending Heatmap
 */
function toggleMapHeatmap() {
  State.mapHeatmapEnabled = !State.mapHeatmapEnabled;
  const badge = document.getElementById("mapHeatmapBadge");
  if (badge) {
    if (State.mapHeatmapEnabled) {
      badge.textContent = "ON";
      badge.setAttribute("data-status", "on");
      badge.classList.add("active");
      showToast("Heatmap chi tiêu: Đang BẬT");
    } else {
      badge.textContent = "OFF";
      badge.setAttribute("data-status", "off");
      badge.classList.remove("active");
      showToast("Heatmap chi tiêu: Đã TẮT");
    }
  }
  renderSpendingMapScreen();
}

/**
 * Update map tile on light/dark mode switch
 */
function updateMapThemeLayer(forceType = null) {
  if (!spendingMap) return;
  if (forceType) State.mapLayerType = forceType;
  if (mapTileLayer) spendingMap.removeLayer(mapTileLayer);
  mapTileLayer = getMapTileLayer(State.mapLayerType || "digital");
  mapTileLayer.addTo(spendingMap);
}

/**
 * Render Financial Heatmap Overlay
 */
function renderSpendingHeatmap(locatedTxs) {
  if (!spendingHeatmapLayer) return;
  spendingHeatmapLayer.clearLayers();

  if (!State.mapHeatmapEnabled || !locatedTxs || locatedTxs.length === 0) return;

  // Group expenses by coordinates
  const heatPoints = {};
  locatedTxs.forEach(({ tx, coords }) => {
    if (tx.type !== "expense") return;
    const key = `${coords.lat.toFixed(3)}_${coords.lng.toFixed(3)}`;
    if (!heatPoints[key]) {
      heatPoints[key] = {
        lat: coords.lat,
        lng: coords.lng,
        totalExp: 0,
        count: 0,
      };
    }
    heatPoints[key].totalExp += Number(tx.amount) || 0;
    heatPoints[key].count++;
  });

  Object.values(heatPoints).forEach((pt) => {
    // Dynamic atmospheric radiant aura (140px to 260px)
    const size = Math.min(260, Math.max(140, Math.round(Math.log10(pt.totalExp + 1000) * 36)));
    const icon = L.divIcon({
      className: "heatmap-div-icon",
      html: `<div class="heatmap-glow-circle" style="width: ${size}px; height: ${size}px;"></div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });

    L.marker([pt.lat, pt.lng], { icon: icon, interactive: false }).addTo(spendingHeatmapLayer);
  });
}

/**
 * Render Full Spending Map Screen
 */
function renderSpendingMapScreen() {
  initSpendingMap();
  if (!spendingMap) return;

  setTimeout(() => {
    if (spendingMap) spendingMap.invalidateSize();
  }, 100);

  const period = State.mapPeriod || "this_month";
  const type = State.mapType || "all";
  const search = (State.mapSearch || "").toLowerCase().trim();
  const radiusKm = Number(State.mapRadius) || 0;
  const userLoc = State.userGpsCoords;

  const { startStr, endStr } = getDateRangeFilter(period);

  let locatedTxs = [];
  let unlocatedCount = 0;

  State.transactions.forEach((tx) => {
    // Filter by period
    if (period !== "all") {
      if (tx.date < startStr || tx.date > endStr) return;
    }

    // Filter by type
    if (type === "expense" && tx.type !== "expense") return;
    if (type === "income" && tx.type !== "income") return;
    if (type === "work" && !tx.isWork) return;

    // Search keyword filter
    if (search) {
      const cat = State.categories.find((c) => c.id === tx.categoryId)?.name || "";
      const match =
        (tx.note || "").toLowerCase().includes(search) ||
        (tx.location?.address || "").toLowerCase().includes(search) ||
        cat.toLowerCase().includes(search);
      if (!match) return;
    }

    const coords = resolveTransactionCoordinates(tx);
    if (coords) {
      // Radius filter if active
      if (radiusKm > 0 && userLoc) {
        const dist = getDistanceKm(userLoc.lat, userLoc.lng, coords.lat, coords.lng);
        if (dist > radiusKm) return;
      }
      locatedTxs.push({ tx, coords });
    } else {
      unlocatedCount++;
    }
  });

  // Clear previous markers
  if (mapMarkersLayer) mapMarkersLayer.clearLayers();

  // Render Spending Heatmap if ON
  renderSpendingHeatmap(locatedTxs);

  // Cluster transactions at the same hotspot to prevent overlapping
  const clusters = [];
  locatedTxs.forEach(({ tx, coords }) => {
    let matchedCluster = null;
    for (const cl of clusters) {
      const dist = getDistanceKm(cl.lat, cl.lng, coords.lat, coords.lng);
      if (
        dist < 0.05 ||
        (cl.address && coords.address && cl.address.toLowerCase() === coords.address.toLowerCase())
      ) {
        matchedCluster = cl;
        break;
      }
    }
    if (matchedCluster) {
      matchedCluster.txs.push(tx);
    } else {
      clusters.push({
        lat: coords.lat,
        lng: coords.lng,
        address: coords.address || "Địa điểm chi tiêu",
        txs: [tx],
      });
    }
  });

  const bounds = [];
  let activeClusterToRender = null;

  clusters.forEach((cluster) => {
    const isCluster = cluster.txs.length > 1;
    let totalExp = 0;
    let totalInc = 0;
    cluster.txs.forEach((t) => {
      if (t.type === "income") totalInc += Number(t.amount) || 0;
      else if (t.type === "expense") totalExp += Number(t.amount) || 0;
    });

    const firstTx = cluster.txs[0];
    const cat = State.categories.find((c) => c.id === firstTx.categoryId) || {
      name: "Khác",
      icon: "tag",
      color: "#10B981",
    };
    const isSelected = cluster.txs.some((t) => t.id === State.mapSelectedTxId);
    if (isSelected) {
      activeClusterToRender = cluster;
    }

    let pinHtml = "";
    if (!isCluster) {
      const isInc = firstTx.type === "income";
      const color = cat.color || (isInc ? "#10B981" : "#EF4444");
      const shortAmt = formatShortK(firstTx.amount);

      pinHtml = `
        <div class="luxury-map-pin ${isSelected ? "active" : ""}" id="mapPin_${firstTx.id}">
          <div class="map-pin-bubble ${isInc ? "income" : "expense"}">
            <span>${isInc ? "+" : "-"}${shortAmt}</span>
          </div>
          <div class="map-pin-icon-wrap" style="background-color: ${color};">
            <i data-lucide="${cat.icon || "tag"}" style="width: 15px; height: 15px; color: #fff;"></i>
          </div>
        </div>
      `;
    } else {
      let bubbleText = "";
      if (totalExp > 0 && totalInc > 0) {
        bubbleText = `-${formatShortK(totalExp)} | +${formatShortK(totalInc)}`;
      } else if (totalExp > 0) {
        bubbleText = `-${formatShortK(totalExp)}`;
      } else {
        bubbleText = `+${formatShortK(totalInc)}`;
      }

      pinHtml = `
        <div class="luxury-map-pin luxury-cluster-pin ${isSelected ? "active" : ""}" id="mapPinCluster_${firstTx.id}">
          <div class="map-pin-bubble ${totalInc > 0 && totalExp === 0 ? "income" : "expense"}">
            <span>${bubbleText}</span>
          </div>
          <div class="map-pin-icon-wrap" style="background-color: var(--primary);">
            <i data-lucide="layers" style="width: 15px; height: 15px; color: #fff;"></i>
          </div>
        </div>
      `;
    }

    // Mathematical Precision Anchor alignment:
    // Pin width: 42px, height: 54px. Bottom tip is at [21, 54]!
    const icon = L.divIcon({
      className: "custom-div-icon",
      html: pinHtml,
      iconSize: [42, 54],
      iconAnchor: [21, 54],
      popupAnchor: [0, -52],
    });

    const marker = L.marker([cluster.lat, cluster.lng], { icon: icon });

    // Compact Quiet Luxury Popup
    let popupContent = "";
    if (!isCluster) {
      const isInc = firstTx.type === "income";
      const color = cat.color || (isInc ? "#10B981" : "#EF4444");
      const amtStr = formatVND(firstTx.amount);

      popupContent = `
        <div style="font-family: inherit; padding: 4px; min-width: 200px; max-width: 240px;">
          <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 3px;">
            <span style="font-size: 0.68rem; font-weight: 800; padding: 2px 7px; border-radius: 99px; background: ${color}20; color: ${color};">${cat.name}</span>
            ${firstTx.isWork ? '<span style="font-size: 0.62rem; font-weight: 800; padding: 2px 6px; border-radius: 99px; background: var(--work-bg); color: var(--work);">Đi làm</span>' : ""}
          </div>
          <div style="font-size: 1.05rem; font-weight: 800; color: ${isInc ? "var(--income)" : "var(--expense)"}; margin-bottom: 2px;">
            ${isInc ? "+" : "-"}${amtStr}
          </div>
          <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-primary); margin-bottom: 2px; line-height: 1.25;">
            ${firstTx.note || cat.name}
          </div>
          <div style="font-size: 0.68rem; color: var(--text-secondary); margin-bottom: 8px;">
            📍 ${cluster.address}
          </div>
          <div style="display: flex; gap: 6px;">
            <button onclick="openTxDetailModal(State.transactions.find(t => t.id === '${firstTx.id}'))" style="flex: 1; padding: 5px 10px; border-radius: 99px; background: var(--primary-solid, var(--primary)); color: var(--primary-ink, #fff); border: none; font-size: 0.72rem; font-weight: 700; cursor: pointer;">
              Chi tiết
            </button>
            <a href="https://www.google.com/maps/dir/?api=1&destination=${cluster.lat},${cluster.lng}" target="_blank" rel="noopener noreferrer" style="padding: 5px 10px; border-radius: 99px; background: var(--bg-card-subtle); color: var(--mint); border: 1px solid var(--border-card); font-size: 0.72rem; font-weight: 700; text-decoration: none; display: flex; align-items: center; gap: 4px;">
              Chỉ đường
            </a>
          </div>
        </div>
      `;
    } else {
      popupContent = `
        <div style="font-family: inherit; padding: 4px; min-width: 210px; max-width: 250px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 3px;">
            <span style="font-size: 0.76rem; font-weight: 800; color: var(--text-primary); max-width: 150px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">📍 ${cluster.address}</span>
            <span style="font-size: 0.64rem; font-weight: 800; padding: 2px 6px; border-radius: 99px; background: var(--primary-solid, var(--primary)); color: var(--primary-ink, #fff);">${cluster.txs.length} GD</span>
          </div>
          <div style="font-size: 0.7rem; color: var(--text-secondary); margin-bottom: 6px;">
            Tổng chi: <b style="color: var(--expense);">-${formatVND(totalExp)}</b>
          </div>
          <button onclick="selectMapClusterById('${firstTx.id}')" style="width: 100%; padding: 5px 10px; border-radius: 99px; background: var(--primary-solid, var(--primary)); color: var(--primary-ink, #fff); border: none; font-size: 0.72rem; font-weight: 700; cursor: pointer;">
            Xem chi tiết điểm này
          </button>
        </div>
      `;
    }

    // Clean click: highlight pin and open bottom card without redundant overlapping popup balloon!
    marker.on("click", (e) => {
      if (e && e.originalEvent) {
        e.originalEvent.stopPropagation();
      }
      selectClusterOnMap(cluster);
    });

    marker.addTo(mapMarkersLayer);
    bounds.push([cluster.lat, cluster.lng]);
  });

  // Fit map bounds if markers exist and not zoomed
  if (bounds.length > 0 && !State.mapSelectedTxId) {
    spendingMap.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
  }

  // Render Selected Place Sheet ONLY if user clicked/selected a marker or hotspot
  if (activeClusterToRender) {
    renderSelectedTxCard(activeClusterToRender);
  } else {
    renderSelectedTxCard(null);
  }

  // Render Google Maps Explore Bottom Sheet (Quick places + Hotspots + Locations)
  if (typeof renderMapExploreSheet === "function") {
    renderMapExploreSheet(clusters, locatedTxs, unlocatedCount);
  }

  // Render Hotspots Ranking in Sheet
  renderMapHotspots(locatedTxs);

  // Update Viewport & Area Stats
  updateMapVisibleStats(locatedTxs);

  // Sync Time & Type Chips active button
  syncTimeChipsActive(period);

  // Update Unlocated Helper Card
  const helperCard = document.getElementById("mapUnlocatedHelperCard");
  const unlocatedText = document.getElementById("mapUnlocatedCountText");
  if (helperCard && unlocatedText) {
    if (unlocatedCount > 0) {
      helperCard.style.display = "block";
      unlocatedText.textContent = `Có ${unlocatedCount} giao dịch chưa có tọa độ GPS`;
    } else {
      helperCard.style.display = "none";
    }
  }

  updateOverviewMapBannerStats(locatedTxs.length);
  if (window.lucide?.createIcons) window.lucide.createIcons();
}

/**
 * Sync Active Time Filter Chip UI
 */
function syncTimeChipsActive(period) {
  document.querySelectorAll("#mapTimeChipsBar .map-chip-btn").forEach((btn) => {
    if (btn.dataset.mperiod === period) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  document.querySelectorAll("#mapPeriodTabs .sheet-segmented-btn, #mapPeriodTabs .pill-tab-btn").forEach((btn) => {
    if (btn.dataset.mperiod === period) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });
}

/**
 * Handle Marker / Cluster Click
 */
