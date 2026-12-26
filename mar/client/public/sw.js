// Guarda só arquivos estáticos. Nada de partida (socket) entra no cache.
const V = 'mar-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== V).map(n => caches.delete(n)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/socket.io') || u.pathname === '/health') return;
  const fixed = /^\/(build|art|sfx|icons)\//.test(u.pathname);
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(e.request);
    if (hit && fixed) return hit;
    try { const r = await fetch(e.request); if (r.status === 200) c.put(e.request, r.clone()); return r; }
    catch (err) { if (hit) return hit; if (e.request.mode === 'navigate') return (await c.match('/')) || Response.error(); throw err; }
  }));
});
