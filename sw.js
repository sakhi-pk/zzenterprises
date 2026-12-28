/* ZZ Enterprises app: keeps the site working offline and loading fast.
   Change VERSION whenever you publish, so phones pick up the new files. */
const VERSION = "zz-2026-12-28c";
const CORE = [
  "./", "index.html", "maw-heights.html", "offline.html", "site.webmanifest",
  "favicon.ico", "favicon.svg", "apple-touch-icon.png", "icon-192.png", "icon-512.png",
  "hero-property.jpg", "bahria-enclave-gate.jpg", "margalla-enclave-gate.jpg",
  "assets/img/logo.webp", "assets/img/hero-islamabad.webp", "assets/img/hero-islamabad-800.webp", "assets/img/area-park-view-city.webp",
  "assets/img/listing-pvc-f.webp", "assets/img/listing-pvc-h.webp", "assets/img/listing-pvc-j.webp",
  "assets/img/service-residential.webp", "assets/img/service-commercial.webp"
];
/* Styling and fonts come from these hosts; cache them so the app looks right offline. */
const CDN = ["cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  if (!sameOrigin && !CDN.includes(url.hostname)) return; // WhatsApp, maps, analytics go straight to the network

  // Pages: newest from the network, cached copy when offline.
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); return res; })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("offline.html")))
    );
    return;
  }

  // Images, styles, fonts: cached copy first, refreshed in the background.
  e.respondWith(
    caches.match(req).then((cached) => {
      const net = fetch(req).then((res) => {
        if (res && (res.ok || res.type === "opaque")) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
