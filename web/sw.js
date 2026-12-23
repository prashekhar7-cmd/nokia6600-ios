const CACHE_NAME = 'nokia6600-pwa-v12';
const ASSETS = [
  './',
  './index.html',
  './style.css?v=12',
  './storage.js?v=12',
  './pkg-parser.js?v=12',
  './runtime-bridge.js?v=12',
  './app.js?v=12',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

// Inject COOP/COEP headers so GitHub Pages enables crossOriginIsolated + SharedArrayBuffer
// required by the EKA2L1-WEB Symbian S60v2 / N-Gage WASM pthread build.
function withCOIHeaders(response) {
  if (!response || response.status === 0 || response.type === 'opaque' || response.type === 'opaqueredirect') {
    return response;
  }
  try {
    const headers = new Headers(response.headers);
    headers.set('Cross-Origin-Opener-Policy', 'same-origin');
    headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
    headers.set('Cross-Origin-Resource-Policy', 'same-origin');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers
    });
  } catch {
    return response;
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('nokia6600-pwa-') && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const sameOrigin = url.origin === self.location.origin;
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return sameOrigin ? withCOIHeaders(resp) : resp;
      })
      .catch(() =>
        caches.match(event.request)
          .then((cached) => cached || caches.match('./index.html'))
          .then((cached) => (sameOrigin ? withCOIHeaders(cached) : cached))
      )
  );
});
