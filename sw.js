/* ROZSH service worker — careful caching that never blocks updates.
   HTML pages: network-first (fresh content wins), cache only as offline fallback.
   Versioned assets (?v=...): cache-first (immutable per version).
   Never caches: cross-origin requests (incl. AI models), non-GET. */
var CACHE_VERSION = "rozsh-pwa-v1-20270101";
var PAGE_CACHE = CACHE_VERSION + "-pages";
var ASSET_CACHE = CACHE_VERSION + "-assets";

self.addEventListener("install", function (event) {
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key.indexOf(CACHE_VERSION) !== 0) return caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  var isPage = req.mode === "navigate" ||
    (req.headers.get("accept") || "").indexOf("text/html") !== -1;
  var isVersionedAsset = url.search.indexOf("v=") !== -1 &&
    /\.(css|js|svg|png|jpg|jpeg|webp|woff2?)$/i.test(url.pathname);

  if (isPage) {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(PAGE_CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || caches.match("/");
        });
      })
    );
    return;
  }

  if (isVersionedAsset) {
    event.respondWith(
      caches.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(ASSET_CACHE).then(function (c) { c.put(req, copy); });
          }
          return res;
        });
      })
    );
  }
  /* Everything else: straight to network, untouched. */
});
