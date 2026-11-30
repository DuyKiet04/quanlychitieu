// FinMaster Service Worker - 100% Offline PWA
const CACHE_NAME = 'finmaster-v34';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './favicon.svg',
  './icon.svg',
  './partials/sidebar.html',
  './partials/screen-overview.html',
  './partials/screen-wallets.html',
  './partials/screen-transactions.html',
  './partials/screen-analytics.html',
  './partials/screen-calendar-work.html',
  './partials/screen-settings.html',
  './partials/screen-nav-customizer.html',
  './partials/screen-budgets-categories.html',
  './partials/screen-recurring-journal-savings.html',
  './partials/screen-map.html',
  './partials/wizard.html',
  './partials/modals-core.html',
  './partials/modals-date-filters.html',
  './partials/modals-tx-extras.html',
  './css/variables.css',
  './css/base.css',
  './css/components/core.css',
  './css/components/navigation.css',
  './css/components/forms-modals.css',
  './css/components/widgets.css',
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
  './js/modules/overview-filters.js',
  './js/modules/overview-dashboard.js',
  './js/modules/overview-smart-add.js',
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
  './js/modules/wizard-camera.js',
  './js/modules/wizard-steps-gps.js',
  './js/modules/wizard-composer.js',
  './js/modules/tx-detail-modal.js',
  './js/modules/categories.js',
  './js/modules/map-core.js',
  './js/modules/map-interactions.js',
  './js/ui/sheets-gestures.js',
  './js/ui/liquid-nav.js',
  './js/app/partials-loader.js',
  './js/app/navigation.js',
  './js/app/events-subscreens.js',
  './js/app/events-map.js',
  './js/app/events-core.js',
  './js/app/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[FinMaster SW] Caching app shell assets');
      return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
        console.warn('[FinMaster SW] Pre-caching warning:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(
        keyList.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[FinMaster SW] Deleting old cache:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Navigation fallback to index.html
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Network-first for local app assets so dev reloads show fresh UI immediately, with offline cache fallback
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin === self.location.origin && event.request.method === 'GET') {
    event.respondWith(
      fetch(event.request, { cache: 'no-cache' })
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache));
          }
          return networkResponse;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Cache-first for external CDN assets, fallback to network
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && event.request.method === 'GET') {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => {
        return new Response(null, { status: 504, statusText: 'Offline' });
      });
    })
  );
});
