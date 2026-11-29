/* ==========================================================================
   FREQUENCY 40.4 — NETWORK-FIRST OFFLINE SERVICE WORKER
   Online: Always forwards to network so true HTTP 404 statuses are preserved.
   Offline: Serves cached index/assets and returns cached 404.html with 404.
   ========================================================================== */

const CACHE_NAME = 'hax404-archive-v2';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/404.html',
  '/style.css',
  '/app.js',
  '/favicon.ico'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200 && PRECACHE_URLS.includes(url.pathname)) {
          const copy = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
        }
        return networkRes;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(event.request);
        if (cached) return cached;

        if (event.request.mode === 'navigate') {
          const offlinePage = await cache.match('/404.html');
          if (offlinePage) {
            const html = await offlinePage.text();
            return new Response(html, {
              status: 404,
              statusText: 'Not Found',
              headers: { 'Content-Type': 'text/html; charset=utf-8' }
            });
          }
        }

        return new Response('Offline — Signal unreachable.', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      })
  );
});
