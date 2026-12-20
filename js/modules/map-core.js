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

let _mapAccuracyCircle = null;
let _mapTempDraftMarker = null;
let _lastMapBoundsList = [];
let _lastMapClusters = [];
let _lastMapLocatedTxs = [];
let _lastMapRenderedCenter = null;
let _suppressSearchAreaUntil = 0;
let _suppressZoomReclusterUntil = 0;
let _lastClusterZoom = 13;

window.suppressMapAutoAreaSearch = (ms = 900) => {
  _suppressSearchAreaUntil = Date.now() + ms;
  document.getElementById("mapSearchAreaBtn")?.classList.add("hidden");
};

function isDriverTransaction(tx) {
  if (!tx) return false;
  if (tx.linkedDriverShiftId) return true;
  if (tx.isWork && (tx.type === "income" || tx.categoryId === "c_transport" || tx.categoryId === "c_freelance")) return true;
  const hay = `${tx.note || ""} ${tx.location?.address || ""}`.toLowerCase();
  return /(xăng|sạc điện|nhớt|grab|xanh sm|shopeefood|ahamove|tài xế|cuốc xe|\bbe\b)/.test(hay);
}
window.isDriverTransaction = isDriverTransaction;

function searchMapOmniboxPlaces(query = "", onlinePlaces = []) {
  const q = String(query || "").toLowerCase().trim();
  const out = [];
  const seen = new Set();
  const pushPlace = (item) => {
    if (!item || item.lat == null || item.lng == null) return;
    const key = `${String(item.name || "").trim().toLowerCase()}_${Number(item.lat).toFixed(3)}_${Number(item.lng).toFixed(3)}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({
      name: item.name,
      subtitle: item.subtitle || "",
      badge: item.badge || "📍",
      lat: Number(item.lat),
      lng: Number(item.lng),
      kind: item.kind || "place",
      txId: item.txId || null,
    });
  };

  (State.settings?.saved_places || []).forEach((sp) => {
    if (!sp?.name || sp.lat == null || sp.lng == null) return;
    const hay = `${sp.name} ${sp.address || ""}`.toLowerCase();
    if (!q || hay.includes(q)) {
      pushPlace({
        name: sp.name,
        subtitle: sp.address || "Địa điểm quen thuộc",
        badge: "⭐ Quen",
        lat: sp.lat,
        lng: sp.lng,
        kind: "saved",
      });
    }
  });

  if (q) {
    (State.transactions || []).forEach((tx) => {
      const c = resolveTransactionCoordinates(tx);
      if (!c) return;
      const hay = `${tx.note || ""} ${c.address || ""}`.toLowerCase();
      if (hay.includes(q)) {
        pushPlace({
          name: tx.note || c.address || "Giao dịch GPS",
          subtitle: c.address || formatDateDisplay(tx.date),
          badge: tx.type === "income" ? "+Thu" : "-Chi",
          lat: c.lat,
          lng: c.lng,
          kind: "tx",
          txId: tx.id,
        });
      }
    });
  }

  KNOWN_GEO_LOCATIONS.forEach((loc) => {
    const match = !q || loc.name.toLowerCase().includes(q) || loc.keywords.some((k) => k.includes(q) || q.includes(k));
    if (match) {
      pushPlace({
        name: loc.name,
        subtitle: "Địa danh Việt Nam",
        badge: "🗺️ Vùng",
        lat: loc.lat,
        lng: loc.lng,
        kind: "known",
      });
    }
  });

  (Array.isArray(onlinePlaces) ? onlinePlaces : []).forEach((ol) => {
    if (ol && ol.lat != null && ol.lng != null) {
      pushPlace({
        name: ol.name,
        subtitle: ol.subtitle || "Tìm kiếm bản đồ",
        badge: "🌐 Địa chỉ",
        lat: ol.lat,
        lng: ol.lng,
        kind: "online",
      });
    }
  });

  return out.slice(0, 8);
}
window.searchMapOmniboxPlaces = searchMapOmniboxPlaces;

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
  mapSavedZonesLayer = L.layerGroup().addTo(spendingMap);
  mapMarkersLayer = L.layerGroup().addTo(spendingMap);

  // Update visible stats, layer previews, and show "Tìm quanh vùng này" pill on manual pan
  spendingMap.on("moveend", () => {
    updateMapVisibleStats();
    if (Date.now() > _suppressSearchAreaUntil && _lastMapRenderedCenter && typeof spendingMap.getCenter === "function") {
      try {
        const c = spendingMap.getCenter();
        if (c) {
          const movedKm = getDistanceKm(c.lat, c.lng, _lastMapRenderedCenter.lat, _lastMapRenderedCenter.lng);
          const searchAreaBtn = document.getElementById("mapSearchAreaBtn");
          if (searchAreaBtn) {
            searchAreaBtn.classList.toggle("hidden", movedKm <= 0.45);
          }
        }
      } catch { }
    }
  });

  // Dynamic Zoom Clustering: re-pack or unpack markers cleanly when zoom level changes
  spendingMap.on("zoomend", () => {
    if (Date.now() < _suppressZoomReclusterUntil) return;
    if (State.mapType === "journal" || State.mapHeatmapEnabled) return;
    const z = Math.round((typeof spendingMap.getZoom === "function" ? spendingMap.getZoom() : 13) || 13);
    if (Math.abs(z - _lastClusterZoom) >= 1 && Array.isArray(_lastMapLocatedTxs) && _lastMapLocatedTxs.length > 1) {
      renderTransactionClustersOnMap(_lastMapLocatedTxs, false);
    }
  });

  // Right-click or long-press on map opens Quick Add at pinned coordinates
  spendingMap.on("contextmenu", (ev) => {
    if (ev && ev.latlng && typeof window.promptMapQuickAddAtLatLng === "function") {
      window.promptMapQuickAddAtLatLng(ev.latlng.lat, ev.latlng.lng);
    }
  });

  // Manual touch long-press support on map surface (Leaflet contextmenu varies on iOS Safari)
  let _touchHoldTimer = null;
  let _touchStartPt = null;
  container.addEventListener(
    "touchstart",
    (e) => {
      if (!spendingMap || e.touches.length !== 1) return;
      if (e.target.closest(".luxury-map-pin, .journal-map-pin, .journal-cluster-pin, .leaflet-popup")) return;
      const t = e.touches[0];
      _touchStartPt = { x: t.clientX, y: t.clientY };
      clearTimeout(_touchHoldTimer);
      _touchHoldTimer = setTimeout(() => {
        if (!_touchStartPt || !spendingMap) return;
        try {
          const rect = container.getBoundingClientRect();
          const latlng = spendingMap.containerPointToLatLng([_touchStartPt.x - rect.left, _touchStartPt.y - rect.top]);
          if (latlng && typeof window.promptMapQuickAddAtLatLng === "function") {
            if (typeof triggerHaptic === "function") triggerHaptic("medium");
            window.promptMapQuickAddAtLatLng(latlng.lat, latlng.lng);
          }
        } catch { }
      }, 540);
    },
    { passive: true },
  );
  ["touchmove", "touchend", "touchcancel"].forEach((evName) => {
    container.addEventListener(
      evName,
      (e) => {
        if (evName === "touchmove" && _touchStartPt && e.touches?.length === 1) {
          const dx = Math.abs(e.touches[0].clientX - _touchStartPt.x);
          const dy = Math.abs(e.touches[0].clientY - _touchStartPt.y);
          if (dx < 8 && dy < 8) return;
        }
        clearTimeout(_touchHoldTimer);
        _touchHoldTimer = null;
        _touchStartPt = null;
      },
      { passive: true },
    );
  });

  refreshMapLayerPreviews();
}

/**
 * Multi-Provider Map Tiles (Google Maps, Esri ArcGIS, OpenStreetMap)
 */
function getMapTileLayer(type = "digital") {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const detectRetina =
    window.FinMasterGfx && typeof window.FinMasterGfx.getMapRetina === "function"
      ? window.FinMasterGfx.getMapRetina()
      : true;

  if (type === "satellite" || type === "google_satellite") {
    // 1. Google Maps Vệ tinh Hybrid: Ảnh vệ tinh siêu nét + Tên đường tiếng Việt
    return L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        subdomains: ["0", "1", "2", "3"],
        maxZoom: 20,
        detectRetina,
        attribution: "© Google Maps Satellite",
      }
    );
  } else if (type === "esri" || type === "arcgis") {
    // 2. Esri ArcGIS World Street Map: Đô thị chuyên nghiệp, sạch sẽ, không đỏ, không rối
    return L.tileLayer(
      "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        detectRetina,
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
        detectRetina,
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
          detectRetina,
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
          detectRetina,
          attribution: "© Google Maps",
        }
      );
    }
  }
}

function getLayerTilePreviewUrl(type = "digital", lat = 10.7769, lng = 106.7009, zoom = 14) {
  const safeLat = Math.max(-85, Math.min(85, Number(lat) || 10.7769));
  const safeLng = Number(lng) || 106.7009;
  const z = Math.min(16, Math.max(11, Math.round(Number(zoom) || 14)));
  const n = Math.pow(2, z);
  const x = Math.floor(((safeLng + 180) / 360) * n);
  const latRad = (safeLat * Math.PI) / 180;
  const y = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n);
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";

  if (type === "satellite" || type === "google_satellite") {
    return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
  }
  if (type === "esri" || type === "arcgis") {
    return `https://a.tile.openstreetmap.fr/hot/${z}/${x}/${y}.png`;
  }
  if (type === "osm") {
    return `https://a.tile-cyclosm.openstreetmap.fr/cyclosm/${z}/${x}/${y}.png`;
  }
  if (isDark) {
    return `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/${z}/${y}/${x}`;
  }
  return `https://mt0.google.com/vt/lyrs=m&hl=vi&x=${x}&y=${y}&z=${z}`;
}

function refreshMapLayerPreviews() {
  const imgs = document.querySelectorAll("#mapLayersPopover img[data-layer-preview]");
  if (!imgs.length) return;
  let lat = State.userGpsCoords?.lat || 10.7769;
  let lng = State.userGpsCoords?.lng || 106.7009;
  let zoom = 14;
  if (spendingMap && typeof spendingMap.getCenter === "function") {
    try {
      const c = spendingMap.getCenter();
      if (c) {
        lat = c.lat;
        lng = c.lng;
      }
      zoom = spendingMap.getZoom() || 14;
    } catch { }
  }
  imgs.forEach((img) => {
    const lType = img.getAttribute("data-layer-preview") || "digital";
    const nextUrl = getLayerTilePreviewUrl(lType, lat, lng, zoom);
    if (img.getAttribute("src") !== nextUrl) {
      img.style.opacity = "1";
      img.setAttribute("src", nextUrl);
    }
  });
}
window.refreshMapLayerPreviews = refreshMapLayerPreviews;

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
  refreshMapLayerPreviews();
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
      showToast("Bản đồ nhiệt chi tiêu: Đã BẬT (ẩn pin, phân màu theo giá tiền)");
    } else {
      badge.textContent = "OFF";
      badge.setAttribute("data-status", "off");
      badge.classList.remove("active");
      showToast("Bản đồ nhiệt chi tiêu: Đã TẮT");
    }
  }
  renderSpendingMapScreen({ autoFit: false });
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
  refreshMapLayerPreviews();
}

function matchesHeatmapTimeSlot(tx, slot = "all") {
  const activeSlot = slot || "all";
  if (activeSlot === "all" || !tx) return true;
  const dateObj = tx.date ? new Date(`${tx.date}T12:00:00`) : null;
  if (activeSlot === "weekend") {
    const day = dateObj && !Number.isNaN(dateObj.getTime()) ? dateObj.getDay() : -1;
    return day === 0 || day === 6;
  }
  const ts = Number(tx.createdAt);
  let hour = Number.isFinite(ts) && ts > 100000 ? new Date(ts).getHours() : -1;
  const note = String(tx.note || "").toLowerCase();
  if (/(sáng|cafe sáng|cà phê sáng|ăn sáng|bữa sáng)/.test(note)) hour = 8;
  else if (/(trưa|cơm trưa|ăn trưa|bữa trưa)/.test(note)) hour = 12;
  else if (/(tối|ăn tối|bữa tối|đêm|nhậu|bar|club)/.test(note)) hour = 20;

  if (activeSlot === "morning") return hour >= 5 && hour < 11;
  if (activeSlot === "noon") return hour >= 11 && hour < 17;
  if (activeSlot === "evening") return hour >= 17 || (hour >= 0 && hour < 5);
  return true;
}
window.matchesHeatmapTimeSlot = matchesHeatmapTimeSlot;

function syncHeatmapLegendControlsUI() {
  const metric = State.mapHeatmapMetric || "amount";
  const slot = State.mapHeatmapTimeSlot || "all";
  const tierFilter = String(State.mapHeatmapTierFilter || "all");
  const legendEl = document.getElementById("mapHeatmapLegend");
  if (!legendEl) return;

  legendEl.querySelectorAll("[data-heat-metric]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.heatMetric === metric);
  });
  legendEl.querySelectorAll("[data-heat-slot]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.heatSlot === slot);
  });
  const labels = metric === "count"
    ? { "1": "1 lần", "2": "2–3 lần", "3": "4–5 lần", "4": "≥6 lần" }
    : { "1": "<100k", "2": "100–500k", "3": "500k–2Tr", "4": ">2Tr" };
  legendEl.querySelectorAll("[data-heat-tier]").forEach((btn) => {
    const t = btn.dataset.heatTier;
    btn.classList.toggle("active", tierFilter === t);
    btn.classList.toggle("is-dimmed", tierFilter !== "all" && tierFilter !== t);
    const span = btn.querySelector("span");
    if (span && labels[t]) span.textContent = labels[t];
  });
}

window.setMapHeatmapMetric = (metric = "amount") => {
  State.mapHeatmapMetric = metric === "count" ? "count" : "amount";
  renderSpendingMapScreen({ autoFit: false });
};

window.setMapHeatmapTimeSlot = (slot = "all") => {
  State.mapHeatmapTimeSlot = State.mapHeatmapTimeSlot === slot ? "all" : slot || "all";
  renderSpendingMapScreen({ autoFit: false });
};

window.setMapHeatmapTierFilter = (tier = "all") => {
  const t = String(tier || "all");
  State.mapHeatmapTierFilter = State.mapHeatmapTierFilter === t ? "all" : t;
  renderSpendingMapScreen({ autoFit: false });
};

/**
 * Render Financial Heatmap Overlay V2 (4 Tiers + Amount/Count + Time Slots + Legend)
 */
function renderSpendingHeatmap(locatedTxs) {
  if (!spendingHeatmapLayer) return;
  spendingHeatmapLayer.clearLayers();
  const legendEl = document.getElementById("mapHeatmapLegend");
  const totalEl = document.getElementById("mapHeatmapTotalAmt");

  if (!State.mapHeatmapEnabled || State.mapType === "journal" || !locatedTxs || locatedTxs.length === 0) {
    if (legendEl) legendEl.classList.add("hidden");
    return;
  }

  const metric = State.mapHeatmapMetric || "amount";
  const slot = State.mapHeatmapTimeSlot || "all";
  const tierFilter = String(State.mapHeatmapTierFilter || "all");
  syncHeatmapLegendControlsUI();

  // Group expenses by coordinates (~110m bucket) with Time Slot filtering
  const heatPoints = {};
  let heatTotal = 0;
  let heatCount = 0;
  locatedTxs.forEach(({ tx, coords }) => {
    if (tx.type !== "expense") return;
    if (!matchesHeatmapTimeSlot(tx, slot)) return;
    const amt = Number(tx.amount) || 0;
    const key = `${coords.lat.toFixed(3)}_${coords.lng.toFixed(3)}`;
    if (!heatPoints[key]) {
      heatPoints[key] = {
        lat: coords.lat,
        lng: coords.lng,
        address: coords.address || "Khu vực chi tiêu",
        totalExp: 0,
        count: 0,
        txs: [],
      };
    }
    heatPoints[key].totalExp += amt;
    heatPoints[key].count++;
    heatPoints[key].txs.push(tx);
    heatTotal += amt;
    heatCount++;
  });

  if (legendEl) legendEl.classList.remove("hidden");
  if (totalEl) {
    totalEl.textContent = metric === "count" ? `${heatCount} lượt` : `-${formatVND(heatTotal)}`;
  }

  const pts = Object.values(heatPoints);
  if (!pts.length) return;

  pts.forEach((pt) => {
    const amt = pt.totalExp;
    const cnt = pt.count;
    const tier = metric === "count"
      ? (cnt >= 6 ? 4 : cnt >= 4 ? 3 : cnt >= 2 ? 2 : 1)
      : (amt >= 2000000 ? 4 : amt >= 500000 ? 3 : amt >= 100000 ? 2 : 1);
    if (tierFilter !== "all" && String(tier) !== tierFilter) return;

    const baseSize = tier === 4 ? 225 : tier === 3 ? 185 : tier === 2 ? 150 : 118;
    const size = Math.min(250, baseSize + Math.min(24, cnt * 6));
    const coreLabel = metric === "count" ? `${cnt} lần` : `-${formatShortK(amt)}`;
    const icon = L.divIcon({
      className: "heatmap-div-icon",
      html: `<div class="heatmap-glow-circle heat-tier-${tier}" style="width: ${size}px; height: ${size}px;"><span class="heatmap-core-tag">${coreLabel}</span></div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    });

    const m = L.marker([pt.lat, pt.lng], { icon, interactive: true });
    m.on("click", (e) => {
      if (e?.originalEvent) e.originalEvent.stopPropagation();
      if (typeof selectClusterOnMap === "function") {
        selectClusterOnMap({ lat: pt.lat, lng: pt.lng, address: pt.address, txs: pt.txs });
      }
    });
    m.addTo(spendingHeatmapLayer);
  });
}

/**
 * Draw / Clear GPS Radius Filter Circle on Map
 */
function updateMapRadiusCircle() {
  if (spendingMap && mapRadiusCircle) {
    try {
      spendingMap.removeLayer(mapRadiusCircle);
    } catch { }
    mapRadiusCircle = null;
  }
  const km = Number(State.mapRadius) || 0;
  const userLoc = State.userGpsCoords;
  const radiusBadge = document.getElementById("mapFabRadiusBadge");
  const radiusBtn = document.getElementById("mapFabRadiusBtn");
  if (radiusBadge) {
    radiusBadge.textContent = km > 0 ? `≤ ${km}km` : "Gần tôi";
  }
  if (radiusBtn) {
    radiusBtn.classList.toggle("active", km > 0);
  }
  if (!spendingMap || km <= 0 || !userLoc || userLoc.lat == null || userLoc.lng == null) return null;

  mapRadiusCircle = L.circle([userLoc.lat, userLoc.lng], {
    radius: km * 1000,
    color: "#2563eb",
    weight: 2,
    dashArray: "7, 6",
    fillColor: "#3b82f6",
    fillOpacity: 0.09,
    interactive: false,
  }).addTo(spendingMap);
  return mapRadiusCircle;
}
window.updateMapRadiusCircle = updateMapRadiusCircle;

function fitMapToRadiusCircle() {
  if (!spendingMap || !mapRadiusCircle) return false;
  try {
    spendingMap.fitBounds(mapRadiusCircle.getBounds(), {
      paddingTopLeft: [24, 130],
      paddingBottomRight: [24, 192],
      maxZoom: 15,
      animate: true,
    });
    return true;
  } catch {
    return false;
  }
}
window.fitMapToRadiusCircle = fitMapToRadiusCircle;

/**
 * Render Category Filter Chips Bar on Map from currently matched transactions
 */
function renderMapCategoryChips(preCatLocated) {
  const bar = document.getElementById("mapCategoryChipsBar");
  if (!bar) return;
  if (State.mapType === "journal" || !preCatLocated || preCatLocated.length === 0) {
    bar.style.display = "none";
    bar.innerHTML = "";
    return;
  }

  const catTotals = new Map();
  preCatLocated.forEach(({ tx }) => {
    if (!tx.categoryId) return;
    const cur = catTotals.get(tx.categoryId) || { count: 0, amount: 0 };
    cur.count++;
    cur.amount += Number(tx.amount) || 0;
    catTotals.set(tx.categoryId, cur);
  });

  if (catTotals.size <= 1) {
    bar.style.display = "none";
    bar.innerHTML = "";
    return;
  }

  const activeCat = State.mapCategoryFilter || "all";
  const catLookup = new Map((State.categories || []).map((c) => [c.id, c]));
  const topCats = [...catTotals.entries()]
    .sort((a, b) => b[1].amount - a[1].amount)
    .slice(0, 8);

  bar.style.display = "flex";
  const allChip = `<button type="button" class="gmap-cat-chip ${activeCat === "all" ? "active" : ""}" onclick="setMapCategoryFilter('all')"><span>Tất cả DM (${preCatLocated.length})</span></button>`;
  const catChips = topCats
    .map(([cid, info]) => {
      const cat = catLookup.get(cid) || { name: "Khác", icon: "tag", color: "var(--primary)" };
      const isAct = activeCat === cid;
      return `<button type="button" class="gmap-cat-chip ${isAct ? "active" : ""}" onclick="setMapCategoryFilter('${cid}')">
        <i data-lucide="${cat.icon || "tag"}" style="width:11px;height:11px;color:${isAct ? "currentColor" : cat.color || "var(--primary)"}"></i>
        <span>${cat.name} (${info.count})</span>
      </button>`;
    })
    .join("");
  bar.innerHTML = allChip + catChips;
}

function renderSavedZonesOnMap() {
  if (!mapSavedZonesLayer || !spendingMap || typeof L === "undefined") return;
  mapSavedZonesLayer.clearLayers();
  const btn = document.getElementById("mapToggleSavedZonesBtn");
  const showZones = State.mapShowSavedZones !== false && State.mapType !== "journal";
  if (btn) btn.classList.toggle("active", State.mapShowSavedZones !== false);
  if (!showZones) return;

  const places = Array.isArray(State.settings?.saved_places) ? State.settings.saved_places : [];
  places.forEach((p) => {
    if (!p || p.lat == null || p.lng == null) return;
    const rad = Math.max(60, Math.min(450, Number(p.radiusM) || 120));
    const zoneColor = p.isWork ? "#2563eb" : "#d97706";
    L.circle([Number(p.lat), Number(p.lng)], {
      radius: rad,
      color: zoneColor,
      weight: 1.5,
      dashArray: "4, 5",
      fillColor: zoneColor,
      fillOpacity: 0.08,
      interactive: false,
    }).addTo(mapSavedZonesLayer);

    const icon = L.divIcon({
      className: "custom-div-icon",
      html: `<div class="gmap-saved-zone-pin ${p.isWork ? "is-work" : ""}"><span>${p.isWork ? "💼" : "⭐"} ${String(p.name || "").slice(0, 14)}</span></div>`,
      iconSize: null,
      iconAnchor: [38, 12],
    });
    const m = L.marker([Number(p.lat), Number(p.lng)], { icon, zIndexOffset: 240 }).addTo(mapSavedZonesLayer);
    m.on("click", (e) => {
      if (e?.originalEvent) e.originalEvent.stopPropagation();
      if (typeof flyToSavedPlace === "function") flyToSavedPlace(p.id);
    });
  });
}
window.renderSavedZonesOnMap = renderSavedZonesOnMap;

window.toggleMapSavedZones = () => {
  State.mapShowSavedZones = State.mapShowSavedZones === false;
  renderSavedZonesOnMap();
  showToast(State.mapShowSavedZones ? "⭐ Đã bật hiển thị Vùng quen thuộc" : "Đã ẩn Vùng quen thuộc trên bản đồ");
};

function renderDriverMapBanner(locatedTxs) {
  const banner = document.getElementById("mapDriverAreaBanner");
  if (!banner) return;
  if (State.mapType !== "driver") {
    banner.style.display = "none";
    banner.innerHTML = "";
    return;
  }
  const allShifts = [
    ...(Array.isArray(State.driverShifts) ? State.driverShifts : []),
    ...(State.activeDriverShift ? [State.activeDriverShift] : []),
  ];
  let tripCnt = 0;
  let totalFuel = 0;
  let totalNet = 0;
  let totalHrs = 0;
  allShifts.forEach((sh) => {
    if (typeof computeShiftMetrics === "function") {
      const m = computeShiftMetrics(sh);
      tripCnt += m.tripCount || 0;
      totalFuel += m.fuelCost || 0;
      totalNet += m.netProfit || 0;
      totalHrs += Math.max(0.25, (m.hoursElapsed || 0) / 60);
    }
  });
  const hourly = totalHrs > 0 ? Math.round(totalNet / totalHrs) : 0;
  const fuelPinCnt = (locatedTxs || []).filter(({ tx }) => /(xăng|sạc|nhớt)/.test(String(tx.note || "").toLowerCase())).length;

  banner.style.display = "block";
  banner.innerHTML = `
    <div class="gdb-head">
      <div class="gdb-title">🏍️ Lớp Tài xế &amp; Điểm xăng GPS</div>
      <button type="button" class="gdb-link-btn" onclick="switchActiveScreen('driver')">Mở bảng ca &nearr;</button>
    </div>
    <div class="gdb-grid">
      <div class="gdb-stat"><span>Tổng cuốc</span><strong>${tripCnt}</strong></div>
      <div class="gdb-stat"><span>Lãi TB/giờ</span><strong style="color:var(--income)">+${formatShortK(hourly)}</strong></div>
      <div class="gdb-stat"><span>Xăng / Sạc</span><strong style="color:var(--expense)">-${formatShortK(totalFuel)}</strong></div>
      <div class="gdb-stat"><span>Điểm xăng GPS</span><strong>${fuelPinCnt} điểm</strong></div>
    </div>
  `;
}

function computeGeoBudgetAlert(locatedTxs, userLoc = null) {
  const budgets = State.categoryBudgets || {};
  const budgetEntries = Object.entries(budgets).filter(([, lim]) => Number(lim) > 0);
  if (!budgetEntries.length) return null;

  const { startStr, endStr } = getDateRangeFilter("this_month");
  const catSpent = new Map();
  (State.transactions || []).forEach((t) => {
    if (!t || t.type !== "expense") return;
    if (startStr && endStr && (t.date < startStr || t.date > endStr)) return;
    catSpent.set(t.categoryId, (catSpent.get(t.categoryId) || 0) + (Number(t.amount) || 0));
  });

  const relevantCatIds = new Set((locatedTxs || []).map((x) => x.tx?.categoryId).filter(Boolean));
  const checkCoord = userLoc || (spendingMap && typeof spendingMap.getCenter === "function" ? spendingMap.getCenter() : null);
  const matchedPlace = checkCoord && typeof findMatchingSavedPlace === "function"
    ? findMatchingSavedPlace(checkCoord.lat, checkCoord.lng)
    : null;
  if (matchedPlace?.defaultCategoryId) relevantCatIds.add(matchedPlace.defaultCategoryId);

  let topAlert = null;
  budgetEntries.forEach(([cid, limit]) => {
    if (relevantCatIds.size > 0 && !relevantCatIds.has(cid)) return;
    const spent = catSpent.get(cid) || 0;
    const ratio = limit > 0 ? spent / Number(limit) : 0;
    if (ratio >= 0.85 && (!topAlert || ratio > topAlert.ratio)) {
      const cat = (State.categories || []).find((c) => c.id === cid);
      topAlert = {
        categoryId: cid,
        categoryName: cat?.name || "Danh mục",
        pct: Math.round(ratio * 100),
        ratio,
        placeName: matchedPlace?.defaultCategoryId === cid ? matchedPlace.name : "",
      };
    }
  });
  return topAlert;
}
window.computeGeoBudgetAlert = computeGeoBudgetAlert;

function renderMapGeoBudgetAlert(locatedTxs) {
  const pill = document.getElementById("mapBudgetAlertPill");
  if (!pill) return;
  if (State.mapType === "journal") {
    pill.classList.add("hidden");
    return;
  }
  const alert = computeGeoBudgetAlert(locatedTxs, State.userGpsCoords);
  if (!alert) {
    pill.classList.add("hidden");
    return;
  }
  pill.classList.remove("hidden");
  pill.dataset.catId = alert.categoryId;
  const prefix = alert.placeName ? `Gần ${alert.placeName} · ` : "";
  pill.innerHTML = `<i data-lucide="alert-triangle" style="width:12px;height:12px;"></i><span>${prefix}${alert.categoryName}: ${alert.pct}% ngân sách</span>`;
}

function buildSpotClusters(locatedTxs) {
  const clusters = [];
  (locatedTxs || []).forEach(({ tx, coords }) => {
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
  return clusters;
}

function buildZoomClusterNodes(spotClusters) {
  const zoom = spendingMap && typeof spendingMap.getZoom === "function" ? spendingMap.getZoom() : 14;
  _lastClusterZoom = Math.round(zoom || 14);
  if (zoom >= 16 || !spendingMap || typeof spendingMap.project !== "function" || spotClusters.length <= 1) {
    return spotClusters.map((s) => ({ ...s, isMacroCluster: false, spots: [s] }));
  }

  const macroNodes = [];
  spotClusters.forEach((spot) => {
    const pt = spendingMap.project([spot.lat, spot.lng], zoom);
    let hit = null;
    for (const node of macroNodes) {
      const nPt = spendingMap.project([node.lat, node.lng], zoom);
      const pxDist = Math.hypot(pt.x - nPt.x, pt.y - nPt.y);
      if (pxDist <= 46) {
        hit = node;
        break;
      }
    }
    if (!hit) {
      macroNodes.push({
        lat: spot.lat,
        lng: spot.lng,
        address: spot.address,
        txs: [...spot.txs],
        spots: [spot],
        isMacroCluster: false,
      });
    } else {
      hit.spots.push(spot);
      hit.txs.push(...spot.txs);
      hit.isMacroCluster = hit.spots.length > 1;
      const n = hit.spots.length;
      hit.lat = hit.spots.reduce((acc, s) => acc + s.lat, 0) / n;
      hit.lng = hit.spots.reduce((acc, s) => acc + s.lng, 0) / n;
    }
  });
  return macroNodes;
}

function buildDonutClusterHtml(cluster, animDelayMs, isSelected) {
  let totalExp = 0;
  let totalInc = 0;
  cluster.txs.forEach((t) => {
    if (t.type === "income") totalInc += Number(t.amount) || 0;
    else if (t.type === "expense") totalExp += Number(t.amount) || 0;
  });
  const totalVol = Math.max(1, totalExp + totalInc);
  const circ = 2 * Math.PI * 16; // r=16
  const expArc = Math.round((totalExp / totalVol) * circ * 10) / 10;
  const incArc = Math.max(0, circ - expArc);
  const firstTx = cluster.txs[0];
  const dominantAmt = totalExp >= totalInc ? `-${formatShortK(totalExp)}` : `+${formatShortK(totalInc)}`;
  return `
    <div class="luxury-map-pin gmap-donut-cluster ${isSelected ? "active" : ""}" id="mapPinCluster_${firstTx.id}" style="--pin-delay:${animDelayMs}ms;">
      <svg class="gdc-ring" viewBox="0 0 40 40" aria-hidden="true">
        <circle class="gdc-bg" cx="20" cy="20" r="16"></circle>
        <circle class="gdc-inc" cx="20" cy="20" r="16" stroke-dasharray="${circ}" stroke-dashoffset="0"></circle>
        <circle class="gdc-exp" cx="20" cy="20" r="16" stroke-dasharray="${expArc} ${incArc + 2}" stroke-dashoffset="0"></circle>
      </svg>
      <div class="gdc-core">
        <span class="gdc-cnt">${cluster.txs.length}</span>
      </div>
      <div class="gdc-pill">${cluster.spots.length} nơi · ${dominantAmt}</div>
    </div>
  `;
}

function renderTransactionClustersOnMap(locatedTxs, autoFit = false) {
  if (!spendingMap || !mapMarkersLayer) return { spotClusters: [], bounds: [], activeClusterToRender: null };
  mapMarkersLayer.clearLayers();

  const displayMode = window.FinMasterMapJourney?.getDisplayMode
    ? window.FinMasterMapJourney.getDisplayMode()
    : (State.mapDisplayMode || "pins");
  window.FinMasterMapJourney?.syncDisplayModeButtons?.(displayMode);
  if (displayMode === "photos" && window.FinMasterMapJourney?.renderPhotoPins) {
    window.FinMasterMapJourney.renderPhotoPins(locatedTxs);
    return {
      spotClusters: buildSpotClusters(locatedTxs),
      bounds: locatedTxs.map((x) => [x.coords.lat, x.coords.lng]),
      activeClusterToRender: null,
    };
  }
  if (displayMode === "journey" && window.FinMasterMapJourney?.renderJourneyMode) {
    window.FinMasterMapJourney.renderJourneyMode(locatedTxs, autoFit);
    return {
      spotClusters: buildSpotClusters(locatedTxs),
      bounds: locatedTxs.map((x) => [x.coords.lat, x.coords.lng]),
      activeClusterToRender: null,
    };
  }
  window.FinMasterMapJourney?.clearJourneyLayer?.();

  const spotClusters = buildSpotClusters(locatedTxs);
  _lastMapClusters = spotClusters;
  const visualNodes = buildZoomClusterNodes(spotClusters);

  const bounds = [];
  let activeClusterToRender = null;
  const hideMarkersForHeatmap = Boolean(State.mapHeatmapEnabled && locatedTxs.some((x) => x.tx?.type === "expense"));

  spotClusters.forEach((sc) => {
    bounds.push([sc.lat, sc.lng]);
    if (sc.txs.some((t) => t.id === State.mapSelectedTxId)) {
      activeClusterToRender = sc;
    }
  });
  _lastMapBoundsList = bounds;

  if (!hideMarkersForHeatmap) {
    visualNodes.forEach((cluster, clIdx) => {
      const isCluster = cluster.txs.length > 1;
      const isSelected = cluster.txs.some((t) => t.id === State.mapSelectedTxId);
      const firstTx = cluster.txs[0];
      const animDelayMs = Math.min(280, clIdx * 24);
      let pinHtml = "";
      let iconSize = [42, 54];
      let iconAnchor = [21, 54];

      if (cluster.isMacroCluster) {
        pinHtml = buildDonutClusterHtml(cluster, animDelayMs, isSelected);
        iconSize = [48, 56];
        iconAnchor = [24, 28];
      } else if (!isCluster) {
        const isInc = firstTx.type === "income";
        const cat = State.categories.find((c) => c.id === firstTx.categoryId) || { name: "Khác", icon: "tag", color: "#10B981" };
        const color = cat.color || (isInc ? "#10B981" : "#EF4444");
        const shortAmt = formatShortK(firstTx.amount);
        pinHtml = `
          <div class="luxury-map-pin ${isSelected ? "active" : ""}" id="mapPin_${firstTx.id}" style="--pin-delay:${animDelayMs}ms;--pin-color:${color};">
            <div class="map-pin-bubble ${isInc ? "income" : "expense"}">
              <span>${isInc ? "+" : "-"}${shortAmt}</span>
            </div>
            <div class="map-pin-icon-wrap" style="background-color: ${color};">
              <i data-lucide="${cat.icon || "tag"}" style="width: 15px; height: 15px; color: #fff;"></i>
            </div>
          </div>
        `;
      } else {
        let totalExp = 0;
        let totalInc = 0;
        cluster.txs.forEach((t) => {
          if (t.type === "income") totalInc += Number(t.amount) || 0;
          else if (t.type === "expense") totalExp += Number(t.amount) || 0;
        });
        const bubbleText = totalExp > 0 && totalInc > 0
          ? `-${formatShortK(totalExp)} | +${formatShortK(totalInc)}`
          : totalExp > 0 ? `-${formatShortK(totalExp)}` : `+${formatShortK(totalInc)}`;
        pinHtml = `
          <div class="luxury-map-pin luxury-cluster-pin ${isSelected ? "active" : ""}" id="mapPinCluster_${firstTx.id}" style="--pin-delay:${animDelayMs}ms;--pin-color:var(--primary);">
            <div class="map-pin-bubble ${totalInc > 0 && totalExp === 0 ? "income" : "expense"}">
              <span class="map-pin-count-pill">×${cluster.txs.length}</span>
              <span>${bubbleText}</span>
            </div>
            <div class="map-pin-icon-wrap" style="background-color: var(--primary);">
              <i data-lucide="layers" style="width: 15px; height: 15px; color: #fff;"></i>
            </div>
          </div>
        `;
      }

      const icon = L.divIcon({
        className: "custom-div-icon",
        html: pinHtml,
        iconSize,
        iconAnchor,
        popupAnchor: [0, -52],
      });

      const marker = L.marker([cluster.lat, cluster.lng], {
        icon,
        zIndexOffset: isSelected ? 1000 : cluster.isMacroCluster ? 520 : Math.min(400, cluster.txs.length * 10),
      });

      marker.on("click", (e) => {
        if (e && e.originalEvent) e.originalEvent.stopPropagation();
        if (cluster.isMacroCluster && cluster.spots?.length > 1) {
          const macroBounds = cluster.spots.map((s) => [s.lat, s.lng]);
          if (typeof window.suppressMapAutoAreaSearch === "function") window.suppressMapAutoAreaSearch(900);
          spendingMap.fitBounds(macroBounds, {
            paddingTopLeft: [48, 150],
            paddingBottomRight: [48, 200],
            maxZoom: 17,
            animate: true,
          });
          return;
        }
        selectClusterOnMap(cluster);
      });

      marker.addTo(mapMarkersLayer);
    });
  }

  // Fit map bounds ONLY when autoFit is allowed and no point is locked selected
  if (autoFit && bounds.length > 0 && !State.mapSelectedTxId) {
    if (typeof window.suppressMapAutoAreaSearch === "function") window.suppressMapAutoAreaSearch(950);
    if (bounds.length === 1 && typeof window.flyToMapPointAboveSheet === "function") {
      window.flyToMapPointAboveSheet(bounds[0][0], bounds[0][1], 15, { duration: 0.45, offsetY: 48 });
    } else {
      spendingMap.fitBounds(bounds, {
        paddingTopLeft: [24, 134],
        paddingBottomRight: [24, 198],
        maxZoom: 15,
        animate: true,
      });
    }
  }

  if (window.lucide?.createIcons) window.lucide.createIcons();
  return { spotClusters, bounds, activeClusterToRender };
}

/**
 * Render Full Spending Map Screen
 */
function renderSpendingMapScreen(opts = {}) {
  const autoFit = opts.autoFit !== false;
  initSpendingMap();
  if (!spendingMap) return;

  setTimeout(() => {
    if (spendingMap) spendingMap.invalidateSize({ pan: false });
  }, 100);

  const period = State.mapPeriod || "this_month";
  const type = State.mapType || "all";
  const catFilter = State.mapCategoryFilter || "all";
  const search = (State.mapSearch || "").toLowerCase().trim();
  const radiusKm = Number(State.mapRadius) || 0;
  const userLoc = State.userGpsCoords;

  syncMapTypeChipsActive(type);
  const mapScreenEl = document.getElementById("screen-map");
  if (mapScreenEl) mapScreenEl.dataset.mapType = type;
  const tripBar = document.getElementById("mapJournalTripBar");
  if (tripBar) tripBar.style.display = type === "journal" ? "flex" : "none";

  if (typeof updateMapRadiusCircle === "function") updateMapRadiusCircle();
  renderSavedZonesOnMap();

  if (type === "journal") {
    if (mapMarkersLayer) mapMarkersLayer.clearLayers();
    if (journalRouteLayer) journalRouteLayer.clearLayers();
    if (spendingHeatmapLayer) spendingHeatmapLayer.clearLayers();
    document.getElementById("mapHeatmapLegend")?.classList.add("hidden");
    document.getElementById("mapBudgetAlertPill")?.classList.add("hidden");
    const driverBanner = document.getElementById("mapDriverAreaBanner");
    if (driverBanner) driverBanner.style.display = "none";
    const catBar = document.getElementById("mapCategoryChipsBar");
    if (catBar) catBar.style.display = "none";
    if (typeof renderJournalJourneyMap === "function") {
      renderJournalJourneyMap({ period, search, radiusKm, userLoc, autoFit });
    }
    _lastMapRenderedCenter = typeof spendingMap.getCenter === "function" ? spendingMap.getCenter() : null;
    document.getElementById("mapSearchAreaBtn")?.classList.add("hidden");
    syncTimeChipsActive(period);
    if (window.lucide?.createIcons) window.lucide.createIcons();
    return;
  }

  if (typeof window.stopJournalJourneyPlayback === "function") {
    window.stopJournalJourneyPlayback();
  }
  if (journalRouteLayer) journalRouteLayer.clearLayers();
  const { startStr, endStr } = getDateRangeFilter(period);

  let preCatLocated = [];
  let unlocatedCount = 0;

  State.transactions.forEach((tx) => {
    if (period !== "all") {
      if (tx.date < startStr || tx.date > endStr) return;
    }
    if (type === "expense" && tx.type !== "expense") return;
    if (type === "income" && tx.type !== "income") return;
    if (type === "work" && !tx.isWork) return;
    if (type === "driver" && !isDriverTransaction(tx)) return;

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
      if (radiusKm > 0 && userLoc) {
        const dist = getDistanceKm(userLoc.lat, userLoc.lng, coords.lat, coords.lng);
        if (dist > radiusKm) return;
      }
      preCatLocated.push({ tx, coords });
    } else {
      unlocatedCount++;
    }
  });

  renderMapCategoryChips(preCatLocated);
  const locatedTxs =
    catFilter && catFilter !== "all"
      ? preCatLocated.filter(({ tx }) => tx.categoryId === catFilter)
      : preCatLocated;
  _lastMapLocatedTxs = locatedTxs;

  renderSpendingHeatmap(locatedTxs);
  const { spotClusters, activeClusterToRender } = renderTransactionClustersOnMap(locatedTxs, autoFit);

  _lastMapRenderedCenter = typeof spendingMap.getCenter === "function" ? spendingMap.getCenter() : null;
  document.getElementById("mapSearchAreaBtn")?.classList.add("hidden");

  if (activeClusterToRender) {
    renderSelectedTxCard(activeClusterToRender);
  } else {
    renderSelectedTxCard(null);
  }

  renderDriverMapBanner(locatedTxs);
  renderMapGeoBudgetAlert(locatedTxs);

  if (typeof renderMapExploreSheet === "function") {
    renderMapExploreSheet(spotClusters, locatedTxs, unlocatedCount);
  }
  if (typeof renderMapExplorePhotoWall === "function") {
    renderMapExplorePhotoWall(locatedTxs, "tx");
  }

  renderMapHotspots(locatedTxs);
  updateMapVisibleStats(locatedTxs);
  syncTimeChipsActive(period);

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

window.refreshCurrentMapViewportSearch = () => {
  if (!spendingMap) return;
  _lastMapRenderedCenter = typeof spendingMap.getCenter === "function" ? spendingMap.getCenter() : null;
  document.getElementById("mapSearchAreaBtn")?.classList.add("hidden");
  updateMapVisibleStats();
  renderMapGeoBudgetAlert(_lastMapLocatedTxs);
  if (typeof renderMapExplorePhotoWall === "function") {
    renderMapExplorePhotoWall(State.mapType === "journal" ? (_lastRenderedJournalPoints?.points || []) : _lastMapLocatedTxs, State.mapType === "journal" ? "journal" : "tx");
  }
  showToast("🔍 Đã cập nhật thống kê cho vùng bản đồ đang xem");
};

function renderMapAreaViewportAnalytics(visibleItems) {
  const box = document.getElementById("mapExploreAreaAnalytics");
  if (!box) return;
  if (!Array.isArray(visibleItems) || visibleItems.length === 0) {
    box.style.display = "none";
    box.innerHTML = "";
    return;
  }

  let expSum = 0;
  let expCnt = 0;
  let maxExp = 0;
  let workZoneAmt = 0;
  let favZoneAmt = 0;
  let outsideZoneAmt = 0;
  const byCat = new Map();
  const catLookup = new Map((State.categories || []).map((c) => [c.id, c]));

  visibleItems.forEach(({ tx, coords }) => {
    if (!tx || tx.type !== "expense") return;
    const amt = Number(tx.amount) || 0;
    expSum += amt;
    expCnt++;
    if (amt > maxExp) maxExp = amt;
    byCat.set(tx.categoryId, (byCat.get(tx.categoryId) || 0) + amt);
    const matchedZone = coords && typeof findMatchingSavedPlace === "function"
      ? findMatchingSavedPlace(coords.lat, coords.lng)
      : null;
    if (matchedZone?.isWork || tx.isWork) workZoneAmt += amt;
    else if (matchedZone) favZoneAmt += amt;
    else outsideZoneAmt += amt;
  });

  if (expCnt === 0) {
    box.style.display = "none";
    box.innerHTML = "";
    return;
  }

  const avgAmt = Math.round(expSum / expCnt);
  const topCats = [...byCat.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const hasZoneSplit = workZoneAmt > 0 || favZoneAmt > 0;
  const zoneHtml = hasZoneSplit
    ? `<div class="gaa-zones-row">
        ${workZoneAmt > 0 ? `<span class="gaa-zone-pill work">💼 Làm việc: ${formatShortK(workZoneAmt)}</span>` : ""}
        ${favZoneAmt > 0 ? `<span class="gaa-zone-pill fav">⭐ Quen: ${formatShortK(favZoneAmt)}</span>` : ""}
        ${outsideZoneAmt > 0 ? `<span class="gaa-zone-pill out">🧭 Ngoài: ${formatShortK(outsideZoneAmt)}</span>` : ""}
      </div>`
    : "";

  box.style.display = "block";
  box.innerHTML = `
    <div class="gaa-metrics-row">
      <div class="gaa-metric"><span class="gaa-lbl">Trong vùng</span><strong>${expCnt} khoản</strong></div>
      <div class="gaa-metric"><span class="gaa-lbl">TB/khoản</span><strong>${formatShortK(avgAmt)}</strong></div>
      <div class="gaa-metric"><span class="gaa-lbl">Cao nhất</span><strong style="color:var(--expense)">${formatShortK(maxExp)}</strong></div>
    </div>
    ${zoneHtml}
    <div class="gaa-bars">
      ${topCats
      .map(([cid, val]) => {
        const cat = catLookup.get(cid) || { name: "Khác", color: "var(--primary)" };
        const pct = expSum > 0 ? Math.max(6, Math.round((val / expSum) * 100)) : 0;
        return `
            <div class="gaa-bar-item">
              <div class="gaa-bar-head"><span>${cat.name}</span><span>${pct}% · ${formatShortK(val)}</span></div>
              <div class="gaa-bar-track"><div class="gaa-bar-fill" style="width:${pct}%;background:${cat.color || "var(--primary)"}"></div></div>
            </div>
          `;
      })
      .join("")}
    </div>
  `;
}
window.renderMapAreaViewportAnalytics = renderMapAreaViewportAnalytics;

function fitAllMarkersOnMap() {
  initSpendingMap();
  if (!spendingMap) return;
  if (typeof window.stopJournalJourneyPlayback === "function") {
    window.stopJournalJourneyPlayback();
  }
  State.mapSelectedTxId = null;
  State.mapSelectedJournalId = null;
  if (typeof closeMapSelectedTxCard === "function") closeMapSelectedTxCard();
  if (typeof spendingMap.invalidateSize === "function") spendingMap.invalidateSize({ pan: false });
  renderSpendingMapScreen({ autoFit: true });

  const pointsBounds =
    State.mapType === "journal"
      ? (window._getLastJournalBounds ? window._getLastJournalBounds() : [])
      : _lastMapBoundsList;

  if (!pointsBounds || pointsBounds.length === 0) {
    showToast("Chưa có điểm nào trong bộ lọc hiện tại để bao quát");
  } else {
    showToast(`🧭 Đang bao quát ${pointsBounds.length} điểm trên bản đồ`);
  }
}
window.fitAllMarkersOnMap = fitAllMarkersOnMap;

window.setMapCategoryFilter = (catId = "all") => {
  State.mapCategoryFilter = State.mapCategoryFilter === catId ? "all" : catId || "all";
  if (typeof closeMapSelectedTxCard === "function") closeMapSelectedTxCard();
  renderSpendingMapScreen({ autoFit: true });
};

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
