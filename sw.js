// Offline cache for PaintMix. Serves from cache first so the app opens instantly
// and works with no signal, then refreshes the cache in the background so the
// next launch picks up any update you push.
const CACHE = 'paintmix-v4';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'css/style.css', 'fonts/fonts.css', 'fonts/caveat.woff2', 'fonts/nunito-sans.woff2', 'fonts/young-serif.woff2',
  'js/color.js', 'js/pigments.js', 'js/paintings.js', 'js/game.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));

self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const fresh = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(fresh); return hit; }
    return (await fresh) || (req.mode === 'navigate' ? cache.match('index.html') : Response.error());
  }));
});
