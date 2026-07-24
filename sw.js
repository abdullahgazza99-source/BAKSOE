/* STREAMING_CHUNK:Setting up cache version and assets to cache */
const CACHE_NAME = 'baksoe-pos-v1';
const ASSETS_TO_CACHE = [
'./',
'./index.html',
'./manifest.json',
'./icon-192.png',
'./icon-512.png',
'https://cdn.tailwindcss.com',
'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

/* STREAMING_CHUNK:Service Worker Installation Event */
self.addEventListener('install', (e) => {
e.waitUntil(
caches.open(CACHE_NAME).then((cache) => {
return cache.addAll(ASSETS_TO_CACHE);
})
);
self.skipWaiting();
});

/* STREAMING_CHUNK:Service Worker Activation Event */
self.addEventListener('activate', (e) => {
e.waitUntil(
caches.keys().then((keys) => {
return Promise.all(
keys.map((key) => {
if (key !== CACHE_NAME) {
return caches.delete(key);
}
})
);
})
);
self.clients.claim();
});

/* STREAMING_CHUNK:Fetch Interceptor with Cache First Strategy */
self.addEventListener('fetch', (e) => {
// Abaikan permintaan non-GET atau request POST sync ke Google Sheets
if (e.request.method !== 'GET') return;

e.respondWith(
    caches.match(e.request).then((cachedResponse) => {
        if (cachedResponse) {
            // Update cache secara background jika online
            fetch(e.request).then((networkResponse) => {
                if (networkResponse.status === 200) {
                    caches.open(CACHE_NAME).then((cache) => cache.put(e.request, networkResponse));
                }
            }).catch(() => {});
            return cachedResponse;
        }

        return fetch(e.request).then((response) => {
            if (!response || response.status !== 200 || response.type !== 'basic') {
                return response;
            }
            const responseToCache = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(e.request, responseToCache));
            return response;
        });
    })
);


});