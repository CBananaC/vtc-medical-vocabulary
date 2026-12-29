/* Complete, versioned offline catalogue. Never cache authentication or sync traffic. */
const CACHE_NAME = "ielts-vocab-pwa-v104-20261229-endocrine-v104";
const RUNTIME_CACHE = "vtc-vocab-runtime-v1";
const MANIFEST = "/data/vocabulary-manifest.json";
const READY = "/__vtc_offline_ready__";
const APP_VERSION = "20261229-endocrine-v104";
const APP_SHELL = [
  "/index.html", MANIFEST, "/manifest.webmanifest", "/icon.png",
  "/apple-touch-icon.png", "/icon-192.png", "/icon-512.png",
  "/ot-l8-fallback.js?v=20261210-vocab-import",
  "/ot-l8-target-conditions.js?v=20261215-ot-hints-audio",
  "/l9-taxonomy-fix.js?v=20261210-vocab-import",
  "/app.js?v=20261229-endocrine-v104",
  "/styles.css?v=20261229-endocrine-v104"
];
const shellKeys = new Set(APP_SHELL.map(path => new URL(path, self.location.origin).href));

function datasetPaths(manifest) {
  const datasets = manifest?.datasets;
  if (!Array.isArray(datasets) || !datasets.length) throw new Error("Empty vocabulary manifest");
  const paths = datasets.map(d => String(d?.path || "").trim());
  if (paths.some(p => !/^data\/[^/]+\/[^/]+\/[^/]+\.json$/i.test(p))) throw new Error("Invalid vocabulary path");
  return [...new Set(paths)].map(p => "/" + p);
}

async function network(request, timeout = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    // Consume the body within the deadline too, especially on a slow connection.
    const response = await fetch(request, { signal: controller.signal });
    if (!response.ok) return response;
    const bytes = await response.arrayBuffer();
    const headers = new Headers(response.headers);
    headers.delete("Content-Encoding");
    headers.delete("Content-Length");
    return new Response(bytes, { status: response.status, statusText: response.statusText, headers });
  } finally { clearTimeout(timer); }
}

async function saveRequired(cache, path) {
  const response = await network(new Request(new URL(path, self.location.origin), { cache: "reload", credentials: "same-origin" }));
  if (!response.ok) throw new Error("Download failed: " + path);
  const type = response.headers.get("Content-Type") || "";
  if (path.endsWith(".json") || path.endsWith(".webmanifest")) {
    if (!/json|manifest/i.test(type)) throw new Error("Expected JSON: " + path);
    await response.clone().json();
  } else if (path === "/index.html") {
    const html = await response.clone().text();
    if (!html.includes("/app.js?v=" + APP_VERSION)) throw new Error("Deployment version not ready");
  } else if (path.includes(".js?")) {
    if (!/javascript|ecmascript/i.test(type)) throw new Error("Expected script: " + path);
  } else if (path.includes(".css?")) {
    if (!/css/i.test(type)) throw new Error("Expected stylesheet: " + path);
  } else if (path.endsWith(".png") && !type.startsWith("image/")) {
    throw new Error("Expected image: " + path);
  }
  await cache.put(path, response);
}

async function runPool(paths, work) {
  let index = 0;
  const results = await Promise.allSettled(Array.from({length: Math.min(6, paths.length)}, async () => {
    while (index < paths.length) await work(paths[index++]);
  }));
  const failure = results.find(r => r.status === "rejected");
  if (failure) throw failure.reason;
}

async function installCatalogue(missingOnly = false) {
  const cache = await caches.open(CACHE_NAME);
  // A failed installation must never advertise a partial cache as usable.
  await cache.delete(READY);
  const save = async path => {
    if (!missingOnly || !await cache.match(path)) await saveRequired(cache, path);
  };
  await runPool(APP_SHELL, save);
  const manifest = await (await cache.match(MANIFEST)).json();
  const paths = datasetPaths(manifest);
  await runPool(paths, save);
  await cache.put(READY, new Response(JSON.stringify({ version: APP_VERSION, datasets: paths.length }), {
    headers: {"Content-Type": "application/json"}
  }));
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    await installCatalogue();
    // Save a snapshot of optional server-generated vocabulary as well.
    // Failure here must not prevent the bundled courses from working offline.
    try {
      const url = new URL("/api/generated-vocab", self.location.origin);
      const response = await network(new Request(url, {cache:"no-store"}), 1800);
      if (response.ok && /json/i.test(response.headers.get("Content-Type") || "")) {
        const payload = await response.clone().json();
        if (Array.isArray(payload?.items)) await storeRuntime(url.href, response);
      }
    } catch {}
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    // Keep the immediately preceding cache for tabs that still use its HTML
    // and scripts. Only remove older versions after a complete installation.
    const old = (await caches.keys()).filter(k => k.startsWith("ielts-vocab-pwa-") && k !== CACHE_NAME);
    await Promise.all(old.slice(0, -1).map(k => caches.delete(k)));
  })());
});

async function catalogueStatus() {
  const cache = await caches.open(CACHE_NAME);
  const marker = await cache.match(READY);
  if (!marker) return {ready:false};
  try {
    const details = await marker.json();
    const paths = datasetPaths(await (await cache.match(MANIFEST)).json());
    const all = await Promise.all([...APP_SHELL, ...paths].map(p => cache.match(p)));
    return {...details, ready: all.every(Boolean)};
  } catch { return {ready:false}; }
}
self.addEventListener("message", event => {
  if (!event.ports[0]) return;
  if (event.data?.type === "VTC_OFFLINE_STATUS") {
    event.waitUntil(catalogueStatus().then(status => event.ports[0].postMessage(status)));
  } else if (event.data?.type === "VTC_APP_VERSION") {
    event.ports[0].postMessage({version: APP_VERSION});
  } else if (event.data?.type === "VTC_OFFLINE_REPAIR") {
    event.waitUntil(installCatalogue(true).then(catalogueStatus, () => ({ready:false}))
      .then(status => event.ports[0].postMessage(status)));
  }
});

function stableKey(url) {
  const stable = new URL(url);
  stable.searchParams.delete("ts");
  return stable.href;
}

async function appNavigation(request, url) {
  const cache = await caches.open(CACHE_NAME).catch(() => null);
  const savedPage = await cache?.match("/index.html").catch(() => null);
  const refreshRequestedAt = Number(url.searchParams.get("ui_refresh"));
  const recentRefresh = refreshRequestedAt > Date.now() - 30000 || url.searchParams.get("release") === APP_VERSION;
  const timeout = !savedPage || recentRefresh ? 12000 : 4500;
  try {
    const response = await network(new Request(request, {cache: "no-store"}), timeout);
    const contentType = response.headers.get("Content-Type") || "";
    if (response.ok && /text\/html/i.test(contentType)) return response;
    if (!savedPage) return response;
  } catch {
    if (!savedPage) return Response.error();
  }
  return savedPage;
}

async function cacheStatic(key, request) {
  const cached = await caches.open(CACHE_NAME).then(c => c.match(key)).catch(() => null);
  if (cached) return cached;
  // Old page scripts may still be requested during an upgrade.
  if (new URL(key).searchParams.has("v")) {
    const previous = await caches.match(key).catch(() => null);
    if (previous) return previous;
  }
  return network(request);
}

let runtimeWrites = Promise.resolve();
function storeRuntime(key, response) {
  const task = runtimeWrites.catch(() => {}).then(async () => {
    const cache = await caches.open(RUNTIME_CACHE);
    await cache.put(key, response);
    const keys = await cache.keys();
    // Cache previously played audio and fetched dictionary entries, without
    // silently pre-generating thousands of paid TTS calls.
    const clips = keys.filter(k => new URL(k.url).pathname === "/api/audio");
    const dictionaries = keys.filter(k => /^\/api\/define(?:-easy|-medical)?$/.test(new URL(k.url).pathname));
    for (const list of [clips, dictionaries]) {
      await Promise.all(list.slice(0, Math.max(0, list.length - 300)).map(k => cache.delete(k)));
    }
  });
  runtimeWrites = task;
  return task;
}

async function runtimeResponse(event, url) {
  const key = stableKey(url);
  const cached = await caches.open(RUNTIME_CACHE).then(c => c.match(key)).catch(() => null);
  const generated = url.pathname === "/api/generated-vocab";
  // Generated vocabulary may change online; optional dictionary/audio are
  // cache-first and available offline after they have been requested once.
  if (cached && !generated) return cached;
  // Generated words update in the background when a previous snapshot exists.
  if (cached && generated) {
    event.waitUntil((async () => {
      try {
        const res = await network(event.request, 3000);
        if (res.ok && /json/i.test(res.headers.get("Content-Type") || "")) {
          await res.clone().json();
          await storeRuntime(key, res);
        }
      } catch {}
    })());
    return cached;
  }
  try {
    const response = await network(event.request, generated ? 3000 : 10000);
    if (response.ok && /json/i.test(response.headers.get("Content-Type") || "")) {
      await response.clone().json();
      const copy = response.clone();
      event.waitUntil(storeRuntime(key, copy).catch(() => {}));
      return response;
    }
    return cached || response;
  } catch {
    return cached || (generated
      ? new Response(JSON.stringify({items:[]}), {headers:{"Content-Type":"application/json"}})
      : new Response(JSON.stringify({detail:"Not downloaded. Internet is required for this item."}), {
          status:503, headers:{"Content-Type":"application/json"}
        }));
  }
}

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  // Only explicit, non-account vocabulary lookups are cacheable. Never cache
  // /api/sync, OAuth, Drive, health, or any mutation.
  if (/^\/api\/(audio|define|define-easy|define-medical|generated-vocab)$/.test(url.pathname)) {
    event.respondWith(runtimeResponse(event, url));
    return;
  }
  if (url.pathname.startsWith("/api/")) return;
  const navigation = request.mode === "navigate" && ["/", "/index.html"].includes(url.pathname);
  if (navigation) {
    event.respondWith(appNavigation(request, url));
    return;
  }
  const key = stableKey(url);
  if (shellKeys.has(key) || /^\/data\/.+\.json$/i.test(url.pathname)) {
    event.respondWith(cacheStatic(key, request));
  }
});
