/* ══ SW KALVO OS APEX — cache-first para recursos locales ══
   NUNCA cachear llamadas a api.anthropic.com — siempre red. */

const CACHE = 'kalvo-os-apex-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/kalvo-os-apex.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).catch(() => null),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
    ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  /* ══ Nunca cachear API Anthropic ══ */
  if (url.hostname.includes('api.anthropic.com')) {
    return;
  }

  /* ══ Solo GET y mismo origen para cache-first ══ */
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => null);
          return res;
        })
        .catch(() => cached);
    }),
  );
});
