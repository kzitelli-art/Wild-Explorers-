/* Keeps a copy of the game on the device so a Home Screen install opens with
   no signal. Serves the saved copy at once and refreshes it in the background,
   so a new build shows up the next time the game is opened. */
const CACHE = 'creek-catcher-__BUILD__';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('creek-catcher-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (new URL(req.url).pathname.startsWith('/api/')) return;      // online saves are always fetched fresh, never from the cache
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
    const fresh = fetch(req).then(res => { if (res && res.ok) cache.put(req.mode === 'navigate' ? './' : req, res.clone()); return res; });
    if (hit) { fresh.catch(() => {}); return hit; }
    return fresh.catch(() => cache.match('./'));
  }));
});
