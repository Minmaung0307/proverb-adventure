/* Proverb Adventure v0.56: offline-first assets, network-first pages. */
const CACHE = 'proverb-adventure-v66-/*__BUILD_ID__*/dev';
const APP_SHELL = ['/', '/index.html', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon-maskable-512.png', '/icons/apple-touch-icon-180.png', .../*__PRECACHE_ASSETS__*/[]];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_SHELL)));
});
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') void self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('proverb-adventure-') && key !== CACHE).map(key => caches.delete(key)))),
    self.clients.claim()
  ]));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).then(response => {
      if (response.ok) {
        const copy = response.clone();
        void caches.open(CACHE).then(cache => cache.put('/index.html', copy)).catch(() => {});
      }
      return response;
    }).catch(async () => (await caches.match('/index.html')) || Response.error()));
    return;
  }
  const path = new URL(req.url).pathname;
  const immutable = /\/assets\/[^/]+-[A-Za-z0-9_-]{6,}\.(?:js|css|png|webp|svg)$/.test(path);
  if (immutable) {
    event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(response => {
      if (response.ok) {
        const copy = response.clone();
        void caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
      }
      return response;
    })));
  } else {
    event.respondWith(fetch(req).then(response => {
      // Keep updated local clue artwork and manifest available offline.
      if (response.ok && (/^\/proverb-clues\//.test(path) || path === '/manifest.webmanifest')) {
        const copy = response.clone();
        void caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
      }
      return response;
    }).catch(async () => (await caches.match(req)) || Response.error()));
  }
});
