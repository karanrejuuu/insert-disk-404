const CACHE_NAME = 'insert-disk-404-v1';
const OFFLINE_ASSETS = [
  '/',
  '/404.html',
  '/archive',
  '/manual',
  '/styles.css',
  '/app.js',
  '/favicon.svg',
  '/favicon.ico',
  '/manifest.webmanifest',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(OFFLINE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  // CRITICAL: Never intercept online navigations with a cached 200 OK!
  // Always let the server return genuine HTTP 404 when online; fall back to cached 404.html only when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match(request).then((hit) => hit || caches.match('/404.html')))
    );
    return;
  }

  // Cache-first for static same-origin assets
  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request))
    );
  }
});
