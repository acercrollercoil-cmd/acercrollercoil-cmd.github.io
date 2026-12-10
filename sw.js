/* ==========================================================================
   OnePass — Offline-Capable Service Worker
   - Navigation / HTML: Stale-While-Revalidate + offline.html fallback
   - Static Assets (CSS, JS, Images, Manifest): Cache-First with network fallback
   ========================================================================== */

const CACHE_NAME = "onepass-prototype-v6";
const APP_SHELL = [
  "./",
  "./index.html",
  "./overview.html",
  "./student.html",
  "./registrar.html",
  "./organization.html",
  "./styleguide.html",
  "./offline.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./js/main.js",
  "./js/modules/annotations.js",
  "./js/modules/attendance-terminal.js",
  "./js/modules/modal.js",
  "./js/modules/pwa.js",
  "./js/modules/queue.js",
  "./js/modules/review-actions.js",
  "./js/modules/role-switcher.js",
  "./js/modules/tabs.js",
  "./js/modules/toast.js",
  "./js/modules/utils.js",
  "./assets/onepass-logo.png",
  "./assets/onepass-logo.webp",
  "./assets/sksu-seal.png",
  "./assets/sksu-seal.webp",
  "./assets/sksu-logo.png",
  "./assets/sksu-logo.webp",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-512-maskable.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isNavigation =
    event.request.mode === "navigate" ||
    (event.request.headers.get("accept") || "").includes("text/html");

  if (isNavigation) {
    // Stale-While-Revalidate for HTML navigations
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(event.request).then((cached) => {
          const networkFetch = fetch(event.request)
            .then((response) => {
              if (response && response.status === 200 && response.type === "basic") {
                cache.put(event.request, response.clone());
              }
              return response;
            })
            .catch(() => cached || cache.match("./offline.html"));

          return cached || networkFetch;
        })
      )
    );
    return;
  }

  // Cache-First for static assets
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === "basic") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => new Response("", { status: 504, statusText: "Offline" }));
    })
  );
});
