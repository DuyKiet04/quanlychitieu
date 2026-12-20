// FinMaster Service Worker - True 100% Offline-First PWA + Map Tile Cache
const CACHE_NAME = 'finmaster-v91';
const MAP_TILE_CACHE = 'finmaster-map-tiles-v1';
const MAX_MAP_TILES = 240;

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './favicon.svg',
  './icon.svg',
  './vendor/anime.min.js',
  './vendor/lucide.min.js',
  './vendor/chart.umd.min.js',
  './vendor/leaflet/leaflet.css',
  './vendor/leaflet/leaflet.js',
  './vendor/leaflet/images/marker-icon.png',
  './vendor/leaflet/images/marker-icon-2x.png',
  './vendor/leaflet/images/marker-shadow.png',
  './vendor/leaflet/images/layers.png',
  './vendor/leaflet/images/layers-2x.png',
  './js/views/sidebar-view.js',
  './js/views/dashboard-view.js',
  './js/views/wallets-view.js',
  './js/views/transactions-view.js',
  './js/views/analytics-view.js',
  './js/views/calendar-work-view.js',
  './js/views/settings-view.js',
  './js/views/appearance-view.js',
  './js/views/nav-customizer-view.js',
  './js/views/budgets-categories-view.js',
  './js/views/recurring-journal-savings-view.js',
  './js/views/loans-view.js',
  './js/views/driver-view.js',
  './js/views/installments-view.js',
  './js/views/map-view.js',
  './js/views/wizard-view.js',
  './js/views/modals-core-view.js',
  './js/views/modals-date-filters-view.js',
  './js/views/modals-tx-extras-view.js',
  './css/variables.css',
  './css/base.css',
  './css/components/core.css',
  './css/components/navigation.css',
  './css/components/forms-modals.css',
  './css/components/widgets.css',
  './css/components/pixel-pal.css',
  './css/smart-chatbot-v5.css',
  './css/system-polish-v88.css',
  './css/receipt-story-journey.css',
  './css/calendar.css',
  './css/screens/overview-wallets.css',
  './css/screens/wizard-swipe.css',
  './css/screens/sidebar-settings.css',
  './css/screens/map-screen.css',
  './css/screens/subscreens.css',
  './css/screens/modern-fintech-v27.css',
  './css/ui-styles.css',
  './css/ui-styles-extra.css',
  './css/ui-tokens-sync.css',
  './css/ui-nav-styles.css',
  './css/ui-themes-effects.css',
  './css/ui-theme-skins.css',
  './css/ui-theme-animations.css',
  './css/appearance-studio.css',
  './css/appearance-studio-extra.css',
  './css/style.css',
  './js/core/db.js',
  './js/core/sound.js',
  './js/core/constants.js',
  './js/core/state.js',
  './js/core/db-sync.js',
  './js/utils/formatters.js',
  './js/utils/security-lock.js',
  './js/utils/ui-helpers.js',
  './js/utils/finance-math.js',
  './js/modules/graphics-settings.js',
  './js/modules/theme-animations.js',
  './js/modules/appearance-studio.js',
  './js/modules/overview-filters.js',
  './js/modules/overview-dashboard.js',
  './js/modules/overview-smart-add.js',
  './js/modules/smart-chatbot-v4.js',
  './js/modules/smart-chatbot-v5.js',
  './js/modules/smart-chatbot.js',
  './js/modules/tx-swipe-cards.js',
  './js/modules/wallet-swipe-cards.js',
  './js/modules/tx-filter.js',
  './js/modules/transactions.js',
  './js/modules/wallets.js',
  './js/modules/analytics-charts.js',
  './js/modules/financial-calendar.js',
  './js/modules/work.js',
  './js/modules/settings-profile.js',
  './js/modules/nav-customizer.js',
  './js/modules/wallet-crud.js',
  './js/modules/budgets.js',
  './js/modules/recurring.js',
  './js/modules/journal.js',
  './js/modules/savings.js',
  './js/modules/notifications.js',
  './js/modules/wizard-camera.js',
  './js/modules/wizard-steps-gps.js',
  './js/modules/wizard-composer.js',
  './js/modules/tx-detail-modal.js',
  './js/modules/receipt-story-and-journey.js',
  './js/modules/bank-import.js',
  './js/modules/smart-automation-v51.js',
  './js/modules/loans.js',
  './js/modules/driver.js',
  './js/modules/installments.js',
  './js/modules/system-upgrades-v54.js',
  './js/modules/system-core-v88.js',
  './js/modules/pixel-pal.js',
  './js/modules/categories.js',
  './js/modules/map-core.js',
  './js/modules/map-interactions.js',
  './js/ui/sheets-gestures.js',
  './js/ui/liquid-nav.js',
  './js/ui/visual-effects-v52.js',
  './js/ui/experience-v53.js',
  './js/app/spa-views.js',
  './js/app/navigation.js',
  './js/app/events-subscreens.js',
  './js/app/events-map.js',
  './js/app/events-core.js',
  './js/app/app.js'
];

const OFFLINE_TILE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">' +
  '<rect width="256" height="256" fill="#eef3f1"/>' +
  '<path d="M0 64H256M0 128H256M0 192H256M64 0V256M128 0V256M192 0V256" stroke="#d9e4df" stroke-width="1"/>' +
  '<text x="128" y="132" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#88a198">Offline Map</text>' +
  '</svg>';

function isMapTileUrl(url) {
  return /(?:tile\.openstreetmap\.org|arcgisonline\.com|basemaps\.cartocdn\.com|tile\.osm\.org)/i.test(url.hostname + url.pathname);
}

async function trimTileCache() {
  try {
    const cache = await caches.open(MAP_TILE_CACHE);
    const keys = await cache.keys();
    if (keys.length > MAX_MAP_TILES) {
      const removeCount = keys.length - MAX_MAP_TILES;
      for (let i = 0; i < removeCount; i++) {
        await cache.delete(keys[i]);
      }
    }
  } catch (_) {}
}

function fetchWithTimeout(request, timeoutMs = 2600, init = {}) {
  if (typeof AbortController === 'undefined') {
    return fetch(request, init);
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  return fetch(request, { ...init, signal: ctrl.signal }).finally(() => clearTimeout(timer));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
        console.warn('[FinMaster SW] Pre-caching partial warning:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const keepCaches = new Set([CACHE_NAME, MAP_TILE_CACHE]);
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (!keepCaches.has(key)) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);

  // Navigation requests: fast network timeout with instant offline index.html fallback
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetchWithTimeout(event.request, 1800)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Same-origin App Shell: Stale-While-Revalidate (instant 0ms cache response + background refresh)
  if (reqUrl.origin === self.location.origin) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(event.request);
        const networkPromise = fetchWithTimeout(event.request, 3500, { cache: 'no-cache' })
          .then((networkRes) => {
            if (networkRes && networkRes.status === 200) {
              cache.put(event.request, networkRes.clone());
            }
            return networkRes;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(networkPromise);
          return cached;
        }
        const liveRes = await networkPromise;
        return liveRes || new Response('', { status: 504, statusText: 'Offline' });
      })
    );
    return;
  }

  // Map tiles: Cache-first + LRU cap + offline SVG grid tile fallback
  if (isMapTileUrl(reqUrl)) {
    event.respondWith(
      caches.open(MAP_TILE_CACHE).then(async (cache) => {
        const cached = await cache.match(event.request);
        if (cached) return cached;
        try {
          const netRes = await fetchWithTimeout(event.request, 4000);
          if (netRes && (netRes.status === 200 || netRes.type === 'opaque')) {
            cache.put(event.request, netRes.clone());
            event.waitUntil(trimTileCache());
          }
          return netRes;
        } catch (_) {
          return new Response(OFFLINE_TILE_SVG, {
            status: 200,
            headers: { 'Content-Type': 'image/svg+xml' }
          });
        }
      })
    );
    return;
  }

  // Other external assets: Cache-first with offline tolerance
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetchWithTimeout(event.request, 3000)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return networkResponse;
        })
        .catch(() => new Response(null, { status: 504, statusText: 'Offline' }));
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  const notifData = (event.notification && event.notification.data) || {};
  const targetTab = notifData.tab || 'overview';
  event.notification.close();
  if (event.action === 'dismiss') return;

  const targetUrl = `./index.html?tab=${encodeURIComponent(targetTab)}`;
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          try {
            client.postMessage({ type: 'FM_OPEN_TAB', tab: targetTab });
          } catch {}
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'finmaster-daily-check') {
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
        for (const client of clientList) {
          try { client.postMessage({ type: 'FM_RUN_NOTIF_CHECK' }); } catch {}
        }
      })
    );
  }
});
