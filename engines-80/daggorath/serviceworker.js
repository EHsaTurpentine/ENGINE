/* Adds the two cross-origin-isolation headers that the threaded WebAssembly build
 * (Side A) needs, for hosts that cannot send headers themselves (GitHub Pages,
 * most shared hosting).  Based on the same trick the daggorath.online site uses.
 * Same-origin requests only; nothing is cached or sent anywhere. */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.cache === "only-if-cached" && r.mode !== "same-origin") return;
  if (new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(r).then(function (res) {
      if (res.status === 0 || res.type === "opaque") return res;
      var h = new Headers(res.headers);
      h.set("Cross-Origin-Embedder-Policy", "require-corp");
      h.set("Cross-Origin-Opener-Policy", "same-origin");
      h.set("Cross-Origin-Resource-Policy", "same-origin");
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }).catch(function () { return fetch(r); })
  );
});
