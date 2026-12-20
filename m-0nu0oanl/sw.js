// Slater Mobil – offline. Neue Version → CACHE erhöhen.
const CACHE = "slater-mobil-v35";
const FILES = ["./", "index.html", "app.css", "geraete.css", "app.js", "fahrten.js", "daten.js", "geraete.js", "manifest.webmanifest", "fonts/inter.woff2", "img/logo-slater.png", "img/icon-180.png", "img/icon-512.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
// Erst Netz (neueste Version), sonst Zwischenspeicher → funktioniert beim Kunden auch ohne Empfang
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
