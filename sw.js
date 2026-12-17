// Cambia il numero a ogni modifica dell'app, altrimenti il telefono tiene la versione vecchia.
const CACHE = 'allorino-v10';
const FILE = ['./', 'index.html', 'logic.js', 'api.js', 'oggi.js', 'corsi.js', 'piano.js', 'timer.js', 'grafici.js', 'app.js', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'fonts/pixelify-sans-latin.woff2', 'fonts/pixelify-sans-latin-ext.woff2', 'fonts/vt323-latin.woff2'];

self.addEventListener('install', (e) => {
  // Se manca anche un solo file su GitHub la nuova versione non parte e il telefono resta alla vecchia: lo dico all'app, con i nomi.
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    const mancano = [];
    await Promise.all(FILE.map((f) => c.add(new Request(f, { cache: 'reload' })).catch(() => mancano.push(f))));
    if (mancano.length) {
      (await self.clients.matchAll({ includeUncontrolled: true })).forEach((k) => k.postMessage({ aggiornamentoIncompleto: mancano }));
      await caches.delete(CACHE);
      throw new Error('mancano: ' + mancano.join(', '));
    }
    await self.skipWaiting();
  }));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((nomi) => Promise.all(nomi.filter((n) => n.startsWith('allorino-') && n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE)
    .then((c) => c.match(e.request, { ignoreSearch: true }))
    .then((r) => r || fetch(e.request)));
});
