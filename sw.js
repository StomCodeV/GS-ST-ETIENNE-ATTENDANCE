const CACHE_NAME = 'gs-st-etienne-v1';
const APP_SHELL = [
  './',
  './index.html',
  './admin.html',
  './teacher.html',
  './manifest.json',
  './pwa.js',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Only handle GET requests from your own website (skip Firebase, Maps, Cloudinary, etc.)
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/__/')) {
    return;
  }

  // Network-first so teachers & admins always get your latest updates when online
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
