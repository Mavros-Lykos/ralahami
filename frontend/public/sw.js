const CACHE_NAME = "ralahami-civic-v1";
const ASSETS = [
  "/",
  "/transparency",
  "/manifest.json",
  "/ralahami/ralahami-logo.jpg",
  "/ralahami/ralahami-idle.jpg",
  "/ralahami/ralahami-thinking.jpg",
  "/ralahami/ralahami-alert.jpg",
  "/ralahami/ralahami-ready.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (event.request.url.includes("/api/")) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

