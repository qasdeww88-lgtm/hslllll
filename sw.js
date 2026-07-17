const CACHE_NAME = 'trend-v6';
const ASSETS = [
  'index.html',
  'manifest.json'
];

// التثبيت وحفظ الملف الأساسي فوراً
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// التفعيل وحذف النسخ القديمة فوراً لتجنب تعليق سفاري
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      );
    }).then(() => self.clients.claim())
  );
});

// استراتيجية جلب البيانات (الكاش أولاً ثم تحديثه من الشبكة في الخلفية)
self.addEventListener('fetch', event => {
  if (!event.request.url.startsWith(self.location.origin)) return;

  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) {
        // تحديث الكاش في الخلفية لو وُجد إنترنت، وإظهار النسخة المخزنة فوراً
        fetch(event.request).then(networkResponse => {
          if (networkResponse.status === 200) {
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, networkResponse));
          }
        }).catch(() => {});
        return cachedResponse;
      }
      return fetch(event.request);
    })
  );
});