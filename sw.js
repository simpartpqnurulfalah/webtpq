const CACHE_NAME = 'madin-nf-v2';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './tahlil.json',
  './doa-keseharian.json',
  './doa-tolak-bala.json',
  './doa-perjalanan.json',
  './doa-waktu-tertentu.json',
  './doa-pernikahan-rumah-tangga.json',
  './doa-wudhu.json',
  './doa-baca-al-quran.json',
  './doa-haji-umrah.json',
  './doa-rezeki.json',
  './doa-kesehatan.json',
  './doa-ilmu.json',
  './doa-kualitas-diri.json',
  './doa-hamil-persalinan.json',
  './doa-para-nabi-di-al-quran.json',
  './doa-shalat.json',
  './doa-kematian.json'
];

// 1. Install: simpan file dasar & seluruh dataset JSON untuk mode offline
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(ASSETS_TO_CACHE.map((url) => cache.add(url)))
    )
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

// 3. Fetch: Network-First dengan fallback ke Cache (aman untuk offline & JSON)
self.addEventListener('fetch', (event) => {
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
        if (response && response.status === 200 && (response.type === 'basic' || response.type === 'cors')) {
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
