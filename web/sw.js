// Keeps a copy of the site on the phone, so the app opens without internet. The network always goes first:
// a new version shows up the next time there is signal.
const BOX = "stargotchi";
self.addEventListener("install", (e) => e.waitUntil((async () => {
  self.skipWaiting(); const c = await caches.open(BOX), list = await fetch("files.json", { cache: "no-store" }).then((r) => r.json()).catch(() => null);
  await Promise.all((list?.files || ["./"]).map((f) => c.add(new Request(f, { cache: "no-cache" })).catch(() => {})));
})()));
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || /\/(firmware|videos)\//.test(u.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(BOX), page = e.request.mode === "navigate", key = page ? new URL("./", self.registration.scope).href : u.origin + u.pathname, kept = await c.match(key);
    const net = fetch(e.request).then((r) => { if (r.ok && r.type === "basic") c.put(key, r.clone()); return r; });
    if (!kept) return net;
    return Promise.race([net.catch(() => kept), new Promise((ok) => setTimeout(() => ok(kept), 3500))]);             // no signal, or as good as none
  })());
});
