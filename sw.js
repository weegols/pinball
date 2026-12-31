// Guarda el programa para jugar sin conexión. Con red, siempre busca primero la versión nueva.
const CAJA = 'pinball-v2';
const ARCHIVOS = ['./', 'index.js', 'index.wasm', 'manifest.webmanifest', 'icono-180.png', 'icono-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAJA).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('pinball-') && n !== CAJA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const caja = await caches.open(CAJA);
    try {
      const r = await fetch(e.request);
      if (r.ok) await caja.put(e.request, r.clone());
      return r;
    } catch (err) {
      const r = await caja.match(e.request, { ignoreSearch: true });
      if (r) return r;
      throw err;
    }
  })());
});
