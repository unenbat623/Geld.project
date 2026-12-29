// Shows offline.html when a page cannot be loaded. Pages and API answers are never cached,
// so nobody sees stale or another person's data.
const CACHE = "geld-offline-v1";
const FILES = ["/offline.html", "/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

// Hosts may redirect /offline.html to /offline, and browsers refuse a redirected answer for a page: copy the body.
async function offlinePage() {
  const saved = await caches.match("/offline.html");
  return saved ? new Response(saved.body, { headers: { "Content-Type": "text/html; charset=utf-8" } }) : Response.error();
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(offlinePage));
  } else if (new URL(request.url).pathname === "/icon-192.png") {
    event.respondWith(fetch(request).catch(() => caches.match("/icon-192.png")));
  }
});
