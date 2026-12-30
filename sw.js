// Le immagini delle carte si salvano su richiesta dalle Impostazioni (js/immagini.js).
// Offline: app e contenuti salvati all'installazione; poi prima la rete, se manca la copia salvata.
const CACHE = 'pago';
const FILE = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/archivio.js', 'js/dom.js', 'js/logica.js', 'js/immagini.js', 'js/impostazioni.js', 'js/tema.js', 'js/versione.js',
  'data/eventi.json', 'data/personaggi.json', 'data/pettegolezzi.json', 'data/spunti.json', 'data/tabelle.json',
  'demo/anziani-impiccioni.pago.json',
  'img/icone/icona.svg', 'img/icone/favicon-32.png', 'img/icone/apple-touch-icon.png', 'img/icone/icona-192.png', 'img/icone/icona-512.png', 'img/icone/maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILE.map((f) => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const r = await fetch(request, { cache: 'no-cache' });
      if (r.ok) e.waitUntil(cache.put(request, r.clone()));
      return r;
    } catch (errore) {
      const salvata = await cache.match(request, { ignoreSearch: true });
      if (salvata) return salvata;
      throw errore;
    }
  })());
});
