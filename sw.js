// Cambia il numero a ogni modifica dell'app, altrimenti il telefono tiene la versione vecchia.
const CACHE = 'allorino-v8';
const FILE = ['./', 'index.html', 'logic.js', 'api.js', 'oggi.js', 'corsi.js', 'piano.js', 'timer.js', 'grafici.js', 'app.js', 'manifest.webmanifest',
  'icon-192.png', 'icon-512.png', 'fonts/pixelify-sans-latin.woff2', 'fonts/pixelify-sans-latin-ext.woff2', 'fonts/vt323-latin.woff2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(FILE.map((f) => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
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
