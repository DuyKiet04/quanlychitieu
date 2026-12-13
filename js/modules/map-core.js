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
  {
    keywords: ["đà lạt", "da lat", "hồ xuân hương", "lâm đồng", "langbiang"],
    lat: 11.9404,
    lng: 108.4583,
    name: "TP. Đà Lạt, Lâm Đồng",
  },
  {
    keywords: ["vũng tàu", "vung tau", "bãi sau", "bãi trước"],
    lat: 10.346,
    lng: 107.0843,
    name: "TP. Vũng Tàu",
  },
  {
    keywords: ["phú quốc", "phu quoc", "dương đông", "kiên giang"],
    lat: 10.2899,
    lng: 103.984,
    name: "Phú Quốc, Kiên Giang",
  },
  {
    keywords: ["nha trang", "khánh hòa", "vinpearl"],
    lat: 12.2388,
    lng: 109.1967,
    name: "TP. Nha Trang",
  },
  {
    keywords: ["đà nẵng", "da nang", "cầu rồng", "mỹ khê", "bà nà"],
    lat: 16.0544,
    lng: 108.2022,
    name: "TP. Đà Nẵng",
  },
  {
    keywords: ["hội an", "hoi an", "chùa cầu", "quảng nam"],
    lat: 15.8801,
    lng: 108.338,
    name: "Phố cổ Hội An",
  },
  {
    keywords: ["kinh thành huế", "sông hương", "tp huế", "tp. huế", "thừa thiên huế", "hue"],
    lat: 16.4637,
    lng: 107.5909,
    name: "TP. Huế",
  },
  {
    keywords: ["hồ tây", "ho tay", "tây hồ", "trích sài", "quảng an"],
    lat: 21.057,
    lng: 105.8224,
    name: "Hồ Tây, Hà Nội",
  },
  {
    keywords: ["hà nội", "ha noi", "hồ gươm", "ho guom", "hoàn kiếm", "phố cổ hà nội"],
    lat: 21.0285,
    lng: 105.8542,
    name: "Hoàn Kiếm, Hà Nội",
  },
  {
    keywords: ["sa pa", "sapa", "fansipan", "lào cai"],
    lat: 22.3364,
    lng: 103.8438,
    name: "Sa Pa, Lào Cai",
  },
  {
    keywords: ["mũi né", "mui ne", "phan thiết", "phan thiet", "bình thuận"],
    lat: 10.9289,
    lng: 108.1021,
    name: "Phan Thiết - Mũi Né",
  },
  {
    keywords: ["hạ long", "ha long", "vịnh hạ long", "quảng ninh"],
    lat: 20.9599,
    lng: 107.0425,
    name: "Hạ Long, Quảng Ninh",
  },
  {
    keywords: ["ninh bình", "ninh binh", "tràng an", "tam cốc"],
    lat: 20.2506,
    lng: 105.9745,
    name: "Tràng An, Ninh Bình",
  },
  {
    keywords: ["quy nhơn", "quy nhon", "kỳ co", "eo gió", "bình định"],
    lat: 13.7829,
    lng: 109.2196,
    name: "Quy Nhơn, Bình Định",
  },
  {
    keywords: ["cần thơ", "can tho", "bến ninh kiều", "cái răng"],
    lat: 10.0452,
    lng: 105.7469,
    name: "Bến Ninh Kiều, Cần Thơ",
  },
  {
    keywords: ["mộc châu", "moc chau", "sơn la"],
    lat: 20.844,
    lng: 104.641,
    name: "Mộc Châu, Sơn La",
  },
  {
    keywords: ["hà giang", "ha giang", "mã pí lèng", "đồng văn"],
    lat: 22.8026,
    lng: 104.9784,
    name: "Cao nguyên Hà Giang",
  },
];
window.KNOWN_GEO_LOCATIONS = KNOWN_GEO_LOCATIONS;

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
 * Resolve coordinates for a Journal entry (GPS coords -> Saved Place -> Known Destination -> Linked Tx)
 */
function resolveJournalCoordinates(entry) {
  if (!entry) return null;
  const locObj = typeof entry.location === "object" && entry.location ? entry.location : null;
  const locStr = locObj ? locObj.name || locObj.address || "" : String(entry.location || "");

  if (locObj && locObj.lat != null && locObj.lng != null) {
    const lat = Number(locObj.lat);
    const lng = Number(locObj.lng);
    if (Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0)) {
      return {
        lat,
        lng,
        address: locStr || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        road: locObj.road || "",
        ward: locObj.ward || "",
        city: locObj.city || "",
        isEstimated: false,
      };
    }
  }

  const textToSearch = [locStr, entry.tripName, entry.subject].filter(Boolean).join(" ").toLowerCase().trim();
  if (textToSearch) {
    const savedPlaces = State.settings?.saved_places || [];
    for (const sp of savedPlaces) {
      if (sp?.name && sp.lat != null && sp.lng != null && textToSearch.includes(String(sp.name).toLowerCase())) {
        return {
          lat: Number(sp.lat),
          lng: Number(sp.lng),
          address: locStr || sp.name,
          isEstimated: false,
        };
      }
    }
    for (const loc of KNOWN_GEO_LOCATIONS) {
      if (loc.keywords.some((k) => textToSearch.includes(k))) {
        return {
          lat: loc.lat,
          lng: loc.lng,
          address: locStr || loc.name,
          resolvedArea: loc.name,
          isEstimated: true,
        };
      }
    }
  }

  if (Array.isArray(entry.linkedTxIds) && entry.linkedTxIds.length > 0 && Array.isArray(State.transactions)) {
    for (const txId of entry.linkedTxIds) {
      const tx = State.transactions.find((t) => t.id === txId);
      const txCoords = tx ? resolveTransactionCoordinates(tx) : null;
      if (txCoords) {
        return {
          lat: txCoords.lat,
          lng: txCoords.lng,
          address: locStr || txCoords.address || "Theo giao dịch liên kết",
          isEstimated: true,
        };
      }
    }
  }

  return null;
}
window.resolveJournalCoordinates = resolveJournalCoordinates;

function calculateJournalRouteDistanceKm(points) {
  if (!Array.isArray(points) || points.length < 2) return 0;
  let totalKm = 0;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1]?.coords;
    const curr = points[i]?.coords;
    if (!prev || !curr) continue;
    const d = getDistanceKm(prev.lat, prev.lng, curr.lat, curr.lng);
    if (Number.isFinite(d) && d > 0.02 && d < 20000) {
      totalKm += d;
    }
  }
  return Math.round(totalKm * 10) / 10;
}
window.calculateJournalRouteDistanceKm = calculateJournalRouteDistanceKm;

function clusterJournalLocations(points, radiusKmThreshold = 0.16) {
  if (!Array.isArray(points) || points.length === 0) return [];
  const clusters = [];

  points.forEach(({ entry, coords }) => {
    const rawName = typeof entry.location === "object" ? entry.location?.name || "" : String(entry.location || "");
    const cleanName = (rawName || coords.address || "Địa điểm kỷ niệm").trim();
    const normName = cleanName.toLowerCase();

    let match = null;
    for (const cl of clusters) {
      const dist = getDistanceKm(cl.lat, cl.lng, coords.lat, coords.lng);
      const sameLabel = cl.normNames.has(normName);
      if ((sameLabel && dist < 3) || dist <= radiusKmThreshold) {
        match = cl;
        break;
      }
    }

    if (!match) {
      match = {
        id: `jloc_${clusters.length + 1}`,
        name: cleanName,
        lat: coords.lat,
        lng: coords.lng,
        normNames: new Set([normName]),
        items: [],
      };
      clusters.push(match);
    } else {
      match.normNames.add(normName);
      const n = match.items.length;
      match.lat = (match.lat * n + coords.lat) / (n + 1);
      match.lng = (match.lng * n + coords.lng) / (n + 1);
      if (cleanName.length > match.name.length && match.name.startsWith("Tọa độ")) {
        match.name = cleanName;
      }
    }
    match.items.push({ entry, coords });
  });

  return clusters.map((cl) => {
    const sortedDesc = [...cl.items].sort(
      (a, b) =>
        String(b.entry.date || "").localeCompare(String(a.entry.date || "")) ||
        (Number(b.entry.createdAt) || 0) - (Number(a.entry.createdAt) || 0),
    );
    const moodCounts = { great: 0, happy: 0, neutral: 0, sad: 0, tired: 0 };
    const visitDates = [];
    const dateSeen = new Set();
    const photos = [];
    const videos = [];
    const linkedTxIds = [];
    const txSeen = new Set();
    const tripNames = [];
    const tripSeen = new Set();

    sortedDesc.forEach(({ entry }) => {
      const mKey = typeof normalizeJournalMood === "function" ? normalizeJournalMood(entry.mood) : entry.mood || "great";
      if (moodCounts[mKey] != null) moodCounts[mKey] += 1;
      if (entry.date && !dateSeen.has(entry.date)) {
        dateSeen.add(entry.date);
        visitDates.push(entry.date);
      }
      const pList = typeof getEntryPhotosList === "function"
        ? getEntryPhotosList(entry)
        : Array.isArray(entry.photos)
          ? entry.photos
          : entry.photo
            ? [entry.photo]
            : [];
      pList.forEach((src) => photos.push({ src, entryId: entry.id }));
      (Array.isArray(entry.videos) ? entry.videos : []).forEach((v) => videos.push({ vid: v.id || v, entryId: entry.id }));
      (Array.isArray(entry.linkedTxIds) ? entry.linkedTxIds : []).forEach((tid) => {
        if (!txSeen.has(tid)) {
          txSeen.add(tid);
          linkedTxIds.push(tid);
        }
      });
      if (entry.tripName && !tripSeen.has(entry.tripName)) {
        tripSeen.add(entry.tripName);
        tripNames.push(entry.tripName);
      }
    });

    let dominantMood = "great";
    let maxM = -1;
    Object.entries(moodCounts).forEach(([k, cnt]) => {
      if (cnt > maxM) {
        maxM = cnt;
        dominantMood = k;
      }
    });

    return {
      id: cl.id,
      name: cl.name,
      lat: cl.lat,
      lng: cl.lng,
      entries: sortedDesc.map((x) => x.entry),
      items: sortedDesc,
      count: sortedDesc.length,
      latestEntry: sortedDesc[0]?.entry || null,
      latestDate: sortedDesc[0]?.entry?.date || "",
      visitDates,
      photos,
      videos,
      linkedTxIds,
      tripNames,
      moodCounts,
      dominantMood,
    };
  }).sort((a, b) => String(b.latestDate || "").localeCompare(String(a.latestDate || "")) || b.count - a.count);
}
window.clusterJournalLocations = clusterJournalLocations;

function getJournalJourneyPoints({ period = "all", month = "", mood = "all", search = "", radiusKm = 0, userLoc = null, tripFilter = "all" } = {}) {
  const { startStr, endStr } = getDateRangeFilter(period || "all");
  const query = String(search || "").toLowerCase().trim();
  const activeTrip = tripFilter || "all";
  const activeMood = mood || "all";
  const activeMonth = String(month || "").trim();

  const baseActive = (State.journals || []).filter((j) => {
    if (!j || j.deletedAt) return false;
    if (startStr && endStr && (j.date < startStr || j.date > endStr)) return false;
    if (activeMonth && (!j.date || !String(j.date).startsWith(activeMonth))) return false;
    if (activeMood !== "all") {
      const mKey = typeof normalizeJournalMood === "function" ? normalizeJournalMood(j.mood) : j.mood || "great";
      if (mKey !== activeMood) return false;
    }
    if (query) {
      const locName = typeof j.location === "object" ? j.location?.name || "" : String(j.location || "");
      const hay = [
        j.subject,
        j.content,
        j.tripName,
        locName,
        ...(Array.isArray(j.tags) ? j.tags : []),
        ...(Array.isArray(j.people) ? j.people : []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const tripSet = new Set();
  baseActive.forEach((j) => {
    if (j.tripName && String(j.tripName).trim()) {
      tripSet.add(String(j.tripName).trim());
    }
  });
  const allTrips = Array.from(tripSet);

  const monthSet = new Set();
  (State.journals || []).forEach((j) => {
    if (j && !j.deletedAt && j.date && String(j.date).length >= 7) {
      monthSet.add(String(j.date).slice(0, 7));
    }
  });
  const availableMonths = Array.from(monthSet).sort((a, b) => b.localeCompare(a));

  const scopedEntries = activeTrip === "all"
    ? baseActive
    : baseActive.filter((j) => String(j.tripName || "").trim() === activeTrip);

  const points = [];
  const unlocatedEntries = [];

  scopedEntries.forEach((entry) => {
    const coords = resolveJournalCoordinates(entry);
    if (!coords) {
      unlocatedEntries.push(entry);
      return;
    }
    if (radiusKm > 0 && userLoc && userLoc.lat != null && userLoc.lng != null) {
      const dist = getDistanceKm(userLoc.lat, userLoc.lng, coords.lat, coords.lng);
      if (dist > radiusKm) return;
    }
    points.push({ entry, coords });
  });

  points.sort((a, b) => {
    const dateDiff = String(a.entry.date || "").localeCompare(String(b.entry.date || ""));
    if (dateDiff !== 0) return dateDiff;
    return (Number(a.entry.createdAt) || 0) - (Number(b.entry.createdAt) || 0);
  });

  const clusters = clusterJournalLocations(points);
  const moodStats = { great: 0, happy: 0, neutral: 0, sad: 0, tired: 0 };
  points.forEach(({ entry }) => {
    const mKey = typeof normalizeJournalMood === "function" ? normalizeJournalMood(entry.mood) : entry.mood || "great";
    if (moodStats[mKey] != null) moodStats[mKey] += 1;
  });

  return {
    points,
    clusters,
    unlocatedEntries,
    unlocatedCount: unlocatedEntries.length,
    uniquePlacesCount: clusters.length,
    memoriesCount: points.length,
    tripsCount: allTrips.length,
    allTrips,
    availableMonths,
    moodStats,
    totalRouteKm: calculateJournalRouteDistanceKm(points),
  };
}
window.getJournalJourneyPoints = getJournalJourneyPoints;

function searchJournalLocationsCatalog(query = "") {
  const q = String(query || "").toLowerCase().trim();
  const results = [];
  const seen = new Set();

  const pushItem = (name, lat, lng, subtitle, badge) => {
    const clean = String(name || "").trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    if (q && !key.includes(q) && !String(subtitle || "").toLowerCase().includes(q)) return;
    seen.add(key);
    results.push({ name: clean, lat: Number(lat), lng: Number(lng), subtitle, badge });
  };

  (State.journals || []).forEach((j) => {
    if (!j || j.deletedAt) return;
    const c = resolveJournalCoordinates(j);
    const raw = typeof j.location === "object" ? j.location?.name : String(j.location || "");
    if (raw && c) {
      pushItem(raw, c.lat, c.lng, j.subject ? `Kỷ niệm: ${j.subject}` : "Đã lưu trong Nhật ký", "📍 Đã ghé");
    }
  });

  (State.settings?.saved_places || []).forEach((sp) => {
    if (sp?.name && sp.lat != null && sp.lng != null) {
      pushItem(sp.name, sp.lat, sp.lng, sp.address || "Địa điểm quen thuộc", "⭐ Đã lưu");
    }
  });

  KNOWN_GEO_LOCATIONS.forEach((loc) => {
    const kwMatch = !q || loc.name.toLowerCase().includes(q) || loc.keywords.some((k) => k.includes(q));
    if (kwMatch && !seen.has(loc.name.toLowerCase())) {
      seen.add(loc.name.toLowerCase());
      results.push({ name: loc.name, lat: loc.lat, lng: loc.lng, subtitle: "Địa danh phổ biến", badge: "🗺️ Gợi ý" });
    }
  });

  return results.slice(0, 7);
}
window.searchJournalLocationsCatalog = searchJournalLocationsCatalog;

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
  journalRouteLayer = L.layerGroup().addTo(spendingMap);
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

  syncMapTypeChipsActive(type);
  const mapScreenEl = document.getElementById("screen-map");
  if (mapScreenEl) mapScreenEl.dataset.mapType = type;
  const tripBar = document.getElementById("mapJournalTripBar");
  if (tripBar) tripBar.style.display = type === "journal" ? "flex" : "none";

  if (type === "journal") {
    if (mapMarkersLayer) mapMarkersLayer.clearLayers();
    if (journalRouteLayer) journalRouteLayer.clearLayers();
    if (spendingHeatmapLayer) spendingHeatmapLayer.clearLayers();
    if (typeof renderJournalJourneyMap === "function") {
      renderJournalJourneyMap({ period, search, radiusKm, userLoc });
    }
    syncTimeChipsActive(period);
    if (window.lucide?.createIcons) window.lucide.createIcons();
    return;
  }

  if (journalRouteLayer) journalRouteLayer.clearLayers();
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

function syncMapTypeChipsActive(type) {
  const activeType = type || State.mapType || "all";
  document.querySelectorAll(".gmap-type-chip[data-gmap-type]").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.gmapType === activeType);
  });
  document.querySelectorAll("#mapTypeFilter .sheet-segmented-btn, #mapTypeFilter .pill-tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mtype === activeType);
  });
}
window.syncMapTypeChipsActive = syncMapTypeChipsActive;

function selectMapJournalTrip(tripName = "all") {
  State.mapJournalTrip = tripName || "all";
  State.mapSelectedJournalId = null;
  if (typeof closeMapSelectedTxCard === "function") closeMapSelectedTxCard();
  renderSpendingMapScreen();
}
window.selectMapJournalTrip = selectMapJournalTrip;

/**
 * Handle Marker / Cluster Click
 */
