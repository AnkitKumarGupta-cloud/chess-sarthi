const CACHE = "chess-sathi-learning-v11";
const CORE = ["/", "/vendor/chess-0.10.3.min.js", "/levels.json?v=4", "/practice.json?v=11",
  "/app/main.css", "/app/debug.js", "/app/board.js", "/app/catalogs.js", "/app/progress-state.js", "/app/review.js", "/app/learn.js", "/app/engage.js", "/app/main.js"];
const PRACTICE = ["/stockfish/stockfish-18-lite-single.js", "/stockfish/stockfish-18-lite-single.wasm"];
const assets = new Set([...CORE, ...PRACTICE].map(path => new URL(path, self.location.origin).pathname));

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("chess-sathi-learning-") && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("message", event => {
  if (event.data !== "download-practice") return;
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRACTICE)).then(
    () => event.ports[0]?.postMessage({ ok: true }),
    () => event.ports[0]?.postMessage({ ok: false }),
  ));
});
self.addEventListener("fetch", event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !assets.has(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (url.pathname.startsWith("/stockfish/")) {
      const saved = await cache.match(request, { ignoreSearch: url.pathname === "/" });
      if (saved) return saved;
    }
    try {
      const response = await fetch(request);
      if (response.ok && response.status === 200) await cache.put(request, response.clone());
      return response;
    } catch (error) {
      const saved = await cache.match(request, { ignoreSearch: url.pathname === "/" });
      if (saved) return saved;
      throw error;
    }
  })());
});
