const version = "panta-raksha-lite-v5";
self.addEventListener("install", (e) => e.waitUntil(self.skipWaiting()));
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("message", (event) => {
  if (event.data.type !== "save") return;
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(version);
        const paths = [
          "/mobile.onnx",
          "/static/app.js?v=profile5",
          "/static/home.js?v=profile5",
          "/static/profile.js?v=profile5",
          "/static/controls.js?v=profile5",
          "/static/plus.js?v=profile5",
          "/static/style.css?v=profile5",
          "/static/manifest.webmanifest",
          "/static/icon192.png",
          "/static/icon512.png",
          ...[
            "ort.wasm.min.js",
            "ort-wasm-simd-threaded.wasm",
            "ort-wasm-simd-threaded.mjs",
            "weights.bin",
            "labels.json",
          ].map((x) => "/static/lite/" + x),
          ...["Telugu", "Kannada", "Tamil", "Malayalam", "Devanagari"].map(
            (x) => "/static/fonts/NotoSans" + x + "-Regular.ttf",
          ),
          ...event.data.samples,
        ];
        await cache.addAll(paths);
        event.ports[0].postMessage(true);
      } catch (e) {
        event.ports[0].postMessage(false);
      }
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const req = event.request,
    u = new URL(req.url);
  if (
    req.method !== "GET" ||
    u.origin !== location.origin ||
    u.pathname.startsWith("/api/")
  )
    return;
  event.respondWith(
    (async () => {
      const saved = await (await caches.open(version)).match(req);
      if (
        saved &&
        (u.pathname.startsWith("/static/lite/") ||
          u.pathname === "/mobile.onnx")
      )
        return saved;
      try {
        return await fetch(req);
      } catch {
        return saved || Response.error();
      }
    })(),
  );
});
