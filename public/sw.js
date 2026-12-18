const CACHE_PREFIX = 'chemistry-shell-';
const VERSION_URL = './version.json';
let currentVersion = '5';

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    try {
      const response = await fetch(VERSION_URL, { cache: 'no-store' });
      if (response.ok) {
        const data = await response.json();
        currentVersion = String(data.version || 5);
      }
    } catch {}
    await caches.open(CACHE_PREFIX + currentVersion);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX)).map(key => caches.delete(key)));
    await caches.open(CACHE_PREFIX + currentVersion);
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (!url.href.startsWith(self.registration.scope) || url.pathname.endsWith('/version.json')) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_PREFIX + currentVersion);
    try {
      const response = await fetch(request, { cache: 'no-store' });
      if (response.ok && response.type !== 'opaque') {
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      const cached = await cache.match(request);
      return cached || Response.error();
    }
  })());
});
