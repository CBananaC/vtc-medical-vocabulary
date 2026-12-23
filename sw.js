const CACHE_NAME = "ielts-vocab-pwa-v95-20261223-part-hide-remaining";
const VOCABULARY_MANIFEST_PATH = "/data/vocabulary-manifest.json";

const APP_SHELL = [
  "/",
  "/index.html",
  VOCABULARY_MANIFEST_PATH,
  "/manifest.webmanifest",
  "/icon.png",
  "/apple-touch-icon.png",
  "/icon-192.png",
  "/icon-512.png",
  "/ot-l8-fallback.js?v=20261210-vocab-import",
  "/ot-l8-target-conditions.js?v=20261215-ot-hints-audio",
  "/l9-taxonomy-fix.js?v=20261210-vocab-import",
  "/app.js?v=20261223-part-hide-remaining",
  "/styles.css?v=20261215-spelling-answer-edit"
];

function manifestDatasetPaths(manifest) {
  const datasets = Array.isArray(manifest?.datasets) ? manifest.datasets : [];
  return datasets
    .map(dataset => String(dataset?.path || "").trim())
    .filter(path => /^data\/[^/]+\/[^/]+\/[^/]+\.json$/i.test(path))
    .map(path => `/${path}`);
}

async function cacheAppShell(cache) {
  await cache.addAll(APP_SHELL);
  const manifestResponse = await cache.match(VOCABULARY_MANIFEST_PATH);
  if (!manifestResponse) return;

  const manifest = await manifestResponse.json();
  const datasetPaths = manifestDatasetPaths(manifest);
  // Install in small batches so background cache warming does not flood the
  // network while the foreground page is loading.
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(4, datasetPaths.length) }, async () => {
    while (next < datasetPaths.length) {
      const path = datasetPaths[next++];
      try { if (!await cache.match(path)) await cache.add(path); } catch {}
    }
  }));
}

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cacheAppShell(cache).catch(() => null))
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key.startsWith("ielts-vocab-pwa-") && key !== CACHE_NAME).map(key => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  // Startup adds a fresh timestamp to every dataset request. Cache those under
  // one stable key instead of accumulating another complete vocabulary copy.
  const cacheUrl = new URL(url);
  cacheUrl.searchParams.delete("ts");
  const cacheKey = cacheUrl.href;
  const cacheable = APP_SHELL.some(path => new URL(path, self.location.origin).pathname === url.pathname)
    || /^\/data\/.+\.json$/i.test(url.pathname)
    || /^\/whoami-assets\//.test(url.pathname);

  // Explicitly versioned shell assets are immutable within this cache version.
  // Keep navigation and vocabulary data network-first to retain freshness.
  const versionedShell = url.searchParams.has("v") &&
    APP_SHELL.some(path => new URL(path, self.location.origin).href === url.href);

  event.respondWith(
    (async () => {
      if (versionedShell) {
        const cached = await caches.open(CACHE_NAME).then(cache => cache.match(cacheKey)).catch(() => null);
        if (cached) return cached;
      }
      const response = await fetch(request);
      if (cacheable && response.ok) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(cacheKey, copy)).catch(() => null));
      }
      return response;
    })()
      .catch(() => caches.match(cacheKey).then(cached => {
        if (cached) return cached;
        if (request.mode === "navigate") return caches.match("/index.html");
        return Response.error();
      }))
  );
});
