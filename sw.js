// Bump the release on every change to the demo or deck. A new release takes over
// right away and reloads tabs still showing an older one.
const prefix = "keldo-shell:" + self.registration.scope + ":";
const current = prefix + "2026-12-23.4";
const files = [
  "index.html",
  "deck.html",
  "keldo.css",
  "deck.css",
  "explore.css",
  "fonts.css",
  "experience.js",
  "explore.js",
  "room.js",
  "chair.js",
  "offline.js",
  "visit.svg",
  "drill.css",
  "drill.js",
  "care.css",
  "proof.css",
  "proof.js",
  "keldo-unit.js",
  "unit-open.webp",
  "unit-inside.webp",
  "crane-flyer.svg",
  "one-week-later.webp",
  "jo-crane.svg",
  "keldo-logo.png",
  "manrope.woff2",
  "vendor/three.min.js",
].map((path) => new URL(path, self.registration.scope).href);
self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .open(current)
      .then((cache) => cache.addAll(files.map((url) => new Request(url, { cache: "reload" })))),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then(async (keys) => {
        const old = keys.filter((key) => key.startsWith(prefix) && key !== current);
        await Promise.all(old.map((key) => caches.delete(key)));
        await self.clients.claim();
        if (!old.length) return;
        const tabs = await self.clients.matchAll({ type: "window" });
        for (const tab of tabs) tab.navigate(tab.url).catch(() => {});
      }),
  );
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  url.search = url.hash = "";
  const key = url.href === self.registration.scope ? files[0] : url.href;
  if (!files.includes(key)) return;
  event.respondWith(caches.match(key, { cacheName: current }).then((hit) => hit || fetch(req)));
});
self.addEventListener("message", (event) => {
  if (event.data !== "verify-shell") return;
  event.waitUntil(
    caches
      .open(current)
      .then((cache) => cache.keys())
      .then((keys) => {
        const urls = new Set(keys.map((r) => r.url));
        event.ports[0].postMessage(files.every((url) => urls.has(url)));
      }),
  );
});
