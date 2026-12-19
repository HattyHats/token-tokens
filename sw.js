// Token-Tokens PWA shell. Quotes and provider requests are never cached here.
const BUILD_REV = '10.15';
const PREFIX = 'token-tokens-v';
const CACHE_NAME = PREFIX + BUILD_REV;
const scope = new URL(self.registration.scope);
const core = [
  './', './index.html',
  `./main.js?v=${BUILD_REV}`, `./v10-features.js?v=${BUILD_REV}`, `./chart-views.js?v=${BUILD_REV}`, `./style.css?v=${BUILD_REV}`,
  './manifest.json', './logo.png', './icon-192.png', './icon-512.png',
  './apple-touch-icon.png', './favicon.png'
].map(p => new URL(p, scope).href);
const shell = new URL('./index.html', scope).href;
const assets = new Set(core);
const appPaths = new Set([scope.pathname, new URL(shell).pathname]);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache =>
    cache.addAll(core.map(url => new Request(url, { cache: 'reload' })))
  ).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(PREFIX) && key !== CACHE_NAME)
      .map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== scope.origin) return;
  const navigation = req.mode === 'navigate' && appPaths.has(url.pathname);
  if (!navigation && !assets.has(url.href)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (!navigation) {
      const saved = await cache.match(req);
      if (saved) return saved;
    }
    try {
      return await fetch(req);
    } catch (_) {
      return (navigation && await cache.match(shell)) ||
        new Response('Token-Tokens is offline.', { status: 503, statusText: 'Offline' });
    }
  })());
});
