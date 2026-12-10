// Version the offline shell from its contents. Only these public assets are cacheable.
const assets = {
  "/offline.html": "sha256-XKGfxYR10NUxk/XqOY/s40M5571Oxtwsb519B2PBbYw=",
  "/offline.css": "sha256-BCpj1c5X/7rkDKg5XmhGYNwn+8JuA9y+uuUtuFmy3Jg=",
  "/offline.js": "sha256-LsaBwSAxbuPkIfjxnUAYc49Hik19hu8OV5F0Tl5E0G4=",
  "/icons/neth-192.png": "sha256-z80BbClAZ2TNVFoFDbKRzuFNWJrWc8qPxQ7ti4K0T+A=",
};
const prefix = "neth-offline-";
const cacheName = prefix + Object.values(assets).map((hash) => hash.slice(7, 15)).join("-");

self.addEventListener("install", (event) => {
  const requests = Object.entries(assets).map(([path, integrity]) =>
    new Request(path, { cache: "reload", integrity, credentials: "omit" }),
  );
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(requests)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith(prefix) && key !== cacheName)
        .map((key) => caches.delete(key)),
    )).then(() => self.clients.claim()),
  );
});

async function offlineNavigation(request) {
  try {
    return await fetch(request);
  } catch {
    const cache = await caches.open(cacheName);
    return await cache.match("/offline.html") ?? Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/_next/") || url.pathname === "/healthz") return;
  if (request.mode === "navigate") {
    event.respondWith(offlineNavigation(request));
  } else if (!url.search && Object.hasOwn(assets, url.pathname)) {
    event.respondWith(caches.open(cacheName).then(async (cache) =>
      await cache.match(url.pathname) ?? fetch(request),
    ));
  }
});
