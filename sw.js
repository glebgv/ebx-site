const s = self,
  // v14: HTML — сеть-первая (свежие деплои видны сразу); хэшированные ассеты — вечный кэш; LRU поднят
  l = "ebx-v14",
  r = `${l}-core`,
  d = `${l}-img`,
  m = 130, u = 200,
  w = [/^\/listen\//, /^\/api\//, /^\/admin\//, /^\/socket\.io\//, /^\/hls\//, /^\/assets\/tracks\/manifest\.json$/];

s.addEventListener("install", e => {
  e.waitUntil(caches.open(r).then(t => t.addAll(["/", "/app.html"]).catch(() => {})).then(() => s.skipWaiting()))
});
s.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(t => Promise.all(t.filter(a => !a.startsWith(l)).map(a => caches.delete(a)))).then(() => s.clients.claim()))
});

// HTML: сеть-первая, кэш — фолбэк (раньше stale-while-revalidate: 10-минутные глюки со старым HTML)
async function y(e, t) {
  const a = await caches.open(t);
  try {
    const n = await fetch(e);
    if (n && n.ok) { try { await a.put(e, n.clone()) } catch {} }
    return n;
  } catch {
    const n = await a.match(e);
    if (n) return n;
    return Response.error();
  }
}

// cache-first с LRU; hashed=true — вечный кэш без выселения (имя файла с хэшем)
async function p(e, t, a = false) {
  const n = await caches.open(t);
  const i = await n.match(e);
  if (i) return i;
  let c;
  try { c = await fetch(e) } catch { return Response.error() }
  if (c && c.ok) {
    try { await n.put(e, c.clone()) } catch {}
    try {
      const o = a ? m : (t === r ? u : 1 / 0);
      if (o !== 1 / 0) {
        const h = await n.keys();
        if (h.length > o) await Promise.all(h.slice(0, h.length - o).map(f => n.delete(f)));
      }
    } catch {}
  }
  return c;
}

const hashed = /-[A-Za-z0-9_-]{8,}\.(js|css|webp)$/;

s.addEventListener("fetch", e => {
  const t = e.request, a = new URL(t.url);
  if (a.origin === s.location.origin && !w.some(n => n.test(a.pathname)) && !(t.destination === "audio" || t.destination === "video")) {
    if (t.mode === "navigate" || a.pathname.endsWith(".html") || a.pathname === "/") {
      e.respondWith(y(t, r).catch(() => fetch(t).catch(() => Response.error())));
      return;
    }
    if (hashed.test(a.pathname)) {
      // хэшированный ассет: immutable, навсегда
      e.respondWith(p(t, r).catch(() => fetch(t).catch(() => Response.error())));
      return;
    }
    if (/^\/assets\/tracks\/.*\.(webp|jpe?g|png)$/i.test(a.pathname)) {
      e.respondWith(p(t, d, true).catch(() => fetch(t).catch(() => Response.error())));
      return;
    }
    if (/^\/assets\/.+\.(js|css|webm|mp3|m4a|webp|jpe?g|png|woff2?)$/i.test(a.pathname)) {
      e.respondWith(p(t, r).catch(() => fetch(t).catch(() => Response.error())));
      return;
    }
  }
});
