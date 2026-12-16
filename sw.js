// Saves the tuner on the phone so it opens offline.
// Change VERSION when you update any file, so phones fetch the new copy.
const VERSION = "tuner-v8";
const FILES = ["./", "index.html", "manifest.json", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  // cache: "reload" skips the browser's own cache, so the saved copy is always the newest
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first, so updates arrive when online; saved copy when offline.
// Files from this site skip the browser's cache so a new version shows at once.
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const own = new URL(req.url).origin === self.location.origin;
  e.respondWith(
    fetch(own ? new Request(req, {cache: "no-store"}) : req)
      .then(res => {
        if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match("index.html")))
  );
});
