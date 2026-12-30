// Retirement worker for devices with a previous offline installation.
// Older tabs detect the new release using the legacy cache-name marker below.
// const CACHE_NAME = "ielts-vocab-pwa-v107-20261230-online-v107";
const APP_VERSION = "20261230-online-v107";

// Release asset links used by the existing deployment check:
// "/app.js?v=20261230-online-v107"
// "/styles.css?v=20261230-online-v107"

self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    try {
      await self.clients.claim();
      const names = await caches.keys();
      await Promise.allSettled(names
        .filter(name => name.startsWith("ielts-vocab-pwa-") || name === "vtc-vocab-runtime-v1")
        .map(name => caches.delete(name)));
    } finally {
      await self.registration.unregister();
    }
  })());
});

// Let already open tabs offer a reload without interrupting a session.
self.addEventListener("message", event => {
  if (event.data?.type === "VTC_APP_VERSION") {
    event.ports[0]?.postMessage({ version: APP_VERSION });
  }
});
