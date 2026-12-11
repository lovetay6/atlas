/* Xiaolan Live Atlas v11 — Offline-Capable Service Worker (Network-First for Fresh Updates, Cache Fallback Offline) */
const CACHE_NAME = 'xiaolan-atlas-v16-1';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './atlas-v11.css?v=16.1',
  './atlas-v11.js?v=16.1',
  './hotel-ota.js?v=15.0',
  './leaflet.css',
  './leaflet.min.js',
  './pako_inflate.min.js',
  './china-cities.js',
  './china-data.js',
  './world-data.js',
  './city-guides.js',
  './scenic-maps.js',
  './transport-data.js',
  './micro-landmarks.js',
  './cover.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Only cache same-origin static atlas assets (never interfere with external map tiles/HLS/APIs)
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((resp) => {
        if (resp && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return resp;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
