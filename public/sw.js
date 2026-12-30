// DataPlaza lightweight service worker for PWA installability
const CACHE_NAME = "dataplaza-shell-v2";
const STATIC_ASSETS = ["/icon-192.png", "/icon-512.png", "/icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never cache API, auth, or dynamic server data
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/v1/")) return;

  // Cache-first only for static app icons
  if (STATIC_ASSETS.includes(url.pathname)) {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req))
    );
    return;
  }

  // Network-first for all pages & assets (never serve stale balances/orders)
  event.respondWith(
    fetch(req).catch(() => caches.match(req))
  );
});
