/*
 * Vhiks Luxe — custom service worker
 * Hand-rolled Workbox-style strategies (no build step required).
 *
 *  - precache: app shell, offline page, icons, manifest
 *  - navigations: stale-while-revalidate → /offline fallback
 *  - /_next/static + images/icons: cache-first with entry cap
 *  - /api/*: network-first with cache fallback
 */

const VERSION = "v1";
const PRECACHE = `vhiks-precache-${VERSION}`;
const PAGES = `vhiks-pages-${VERSION}`;
const ASSETS = `vhiks-assets-${VERSION}`;
const IMAGES = `vhiks-images-${VERSION}`;
const API = `vhiks-api-${VERSION}`;
const KEEP = new Set([PRECACHE, PAGES, ASSETS, IMAGES, API]);

const PRECACHE_URLS = [
  "/",
  "/offline",
  "/manifest.webmanifest",
  "/icons/icon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-512.png",
  "/icons/apple-touch-icon.png",
];

const MAX_ASSET_ENTRIES = 120;
const MAX_IMAGE_ENTRIES = 80;
const MAX_PAGE_ENTRIES = 40;
const MAX_API_ENTRIES = 30;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(PRECACHE);
      await Promise.allSettled(
        PRECACHE_URLS.map(async (url) => {
          try {
            const res = await fetch(url, { cache: "reload" });
            if (res && res.ok) await cache.put(url, res);
          } catch {
            /* offline during install — activate will retry on next load */
          }
        })
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter((n) => n.startsWith("vhiks-") && !KEEP.has(n)).map((n) => caches.delete(n))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || typeof data !== "object") return;
  if (data.type === "SKIP_WAITING") self.skipWaiting();
  if (data.type === "SYNC") {
    const reply = { type: "SYNC_ACK", at: Date.now(), offlineReady: true };
    if (event.ports && event.ports[0]) event.ports[0].postMessage(reply);
    else if (event.source) event.source.postMessage(reply);
  }
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/api/")) {
    event.respondWith(networkFirst(request, API, MAX_API_ENTRIES));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(pageHandler(request));
    return;
  }

  const isNextImmutable =
    url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/_next/image");
  const isImage =
    request.destination === "image" ||
    /\.(png|jpe?g|gif|webp|avif|svg|ico)$/i.test(url.pathname) ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/images/");

  if (isNextImmutable || isImage) {
    event.respondWith(cacheFirst(request, isNextImmutable ? ASSETS : IMAGES, isNextImmutable ? MAX_ASSET_ENTRIES : MAX_IMAGE_ENTRIES));
    return;
  }

  // fonts, css, js chunks, manifest, misc same-origin GETs
  event.respondWith(staleWhileRevalidate(request, ASSETS, MAX_ASSET_ENTRIES));
});

/* ------------------------------------------------------------------ */
/* strategies                                                          */
/* ------------------------------------------------------------------ */

async function pageHandler(request) {
  const cache = await caches.open(PAGES);
  const cached = await cache.match(request, { ignoreVary: true });

  const network = fetch(request)
    .then(async (res) => {
      if (res && res.ok && res.type === "basic") {
        await cache.put(request, res.clone());
        await trim(cache, MAX_PAGE_ENTRIES);
      }
      return res;
    })
    .catch(() => null);

  if (cached) {
    // stale-while-revalidate: serve instantly, refresh quietly
    network.then((res) => res && res.body && res.body.close && res.body.close()).catch(() => {});
    return cached;
  }

  const res = await network;
  if (res) return res;
  return offlineFallback();
}

async function offlineFallback() {
  const cached = await caches.match("/offline");
  if (cached) return cached;
  try {
    const res = await fetch("/offline");
    if (res && res.ok) return res;
  } catch {
    /* nothing to serve */
  }
  return new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8">
     <meta name="viewport" content="width=device-width,initial-scale=1">
     <title>Offline · Vhiks Luxe</title>
     <body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#0F0D0C;color:#F7F2EA;font-family:Georgia,serif;text-align:center;padding:24px">
       <div><p style="letter-spacing:.3em;font-size:11px;color:#C9A96A">CONNECTION LOST</p>
       <h1 style="font-weight:400;font-size:32px;margin:12px 0">You’re offline</h1>
       <p style="opacity:.7;font-size:14px">Reconnect to continue shopping.</p></div>
     </body></html>`,
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}

async function staleWhileRevalidate(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, { ignoreVary: true });

  const network = fetch(request)
    .then(async (res) => {
      if (res && res.ok && res.type === "basic") {
        await cache.put(request, res.clone());
        await trim(cache, maxEntries);
      }
      return res;
    })
    .catch(() => null);

  if (cached) {
    network.then((res) => res && res.body && res.body.close && res.body.close()).catch(() => {});
    return cached;
  }

  const res = await network;
  if (res) return res;
  return Response.error();
}

async function cacheFirst(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, { ignoreVary: true });
  if (cached) return cached;

  try {
    const res = await fetch(request);
    if (res && res.ok && res.type === "basic") {
      await cache.put(request, res.clone());
      await trim(cache, maxEntries);
    }
    return res;
  } catch (err) {
    const fallback = await caches.match(request, { ignoreVary: true });
    if (fallback) return fallback;
    throw err;
  }
}

async function networkFirst(request, cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetch(request);
    if (res && res.ok && res.type === "basic") {
      await cache.put(request, res.clone());
      await trim(cache, maxEntries);
    }
    return res;
  } catch {
    const cached = await cache.match(request, { ignoreVary: true });
    if (cached) return cached;
    return new Response(JSON.stringify({ error: "offline", message: "You’re offline." }), {
      status: 503,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  }
}

async function trim(cache, max) {
  try {
    const keys = await cache.keys();
    if (keys.length <= max) return;
    const excess = keys.slice(0, keys.length - max);
    await Promise.all(excess.map((k) => cache.delete(k)));
  } catch {
    /* best effort */
  }
}
