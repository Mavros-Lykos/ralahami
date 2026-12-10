const CACHE_NAME = "ralahami-civic-v5";
const ASSETS = [
  "/",
  "/desk",
  "/about",
  "/how-it-works",
  "/privacy",
  "/terms",
  "/accessibility",
  "/transparency",
  "/feedback",
  "/offline.html",
  "/manifest.json",
  "/ralahami/ralahami-logo.jpg",
  "/ralahami/ralahami-idle.jpg",
  "/ralahami/ralahami-thinking.jpg",
  "/ralahami/ralahami-alert.jpg",
  "/ralahami/ralahami-ready.jpg",
  "/ralahami/ralahami-listening.jpg",
  "/ralahami/ralahami-reading.jpg",
  "/ralahami/ralahami-writing.jpg",
  "/ralahami/ralahami-searching.jpg",
  "/ralahami/ralahami-greeting.jpg",
  "/ralahami/ralahami-explaining.jpg",
  "/ralahami/ralahami-story.jpg",
  "/ralahami/ralahami-reference.jpg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(ASSETS.map((url) => cache.add(url).catch(() => undefined)))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type !== "CACHE_URLS" || !Array.isArray(data.urls)) return;
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        data.urls
          .filter((url) => typeof url === "string" && url.startsWith(self.location.origin))
          .map((url) => cache.add(url).catch(() => undefined))
      )
    )
  );
});

function isStaticAsset(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/ralahami/") ||
    pathname === "/manifest.json" ||
    pathname === "/offline.html" ||
    pathname === "/sw.js"
  );
}

async function offlineFallback(request) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;
  if (request.mode === "navigate" || request.destination === "document") {
    return (
      (await caches.match("/desk")) ||
      (await caches.match("/offline.html")) ||
      (await caches.match("/")) ||
      Response.error()
    );
  }
  return Response.error();
}

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin")) return;

  if (isStaticAsset(url.pathname)) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((res) => {
          if (res.ok && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => offlineFallback(event.request))
  );
});
