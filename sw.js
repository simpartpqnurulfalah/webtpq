const CACHE_NAME = 'madin-nf-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json'
];

// 1. Install: simpan file dasar agar lolos syarat PWA
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

// 2. Activate: bersihkan cache versi lama & langsung aktifkan SW baru
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// 3. Fetch: Network-First (data selalu terbaru, tetap aman untuk API Worker)
self.addEventListener('fetch', (event) => {
  // Jangan ganggu request POST/PUT/DELETE atau API Cloudflare Worker
  if (
    event.request.method !== 'GET' ||
    event.request.url.includes('workers.dev') ||
    event.request.url.includes('onesignal.com')
  ) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Simpan salinan terbaru jika respons valid
        if (response && response.status === 200 && response.type === 'basic') {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});