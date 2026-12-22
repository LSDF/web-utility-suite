/**
 * sw.js - keeps Shehanly usable on a bad or missing connection.
 *   pages          always fresh from the network; the saved copy is used only
 *                  when the network or the server fails
 *   ?v= assets     saved copy first (a new version has a new URL)
 *   other assets   network first, saved copy as a fallback
 * Never touched: accounts, shop, admin, API calls, ads and other websites.
 * To switch it off: replace this file with
 *   self.addEventListener('activate',()=>self.registration.unregister());
 */
const VERSION = 'v1';
const PAGES = 'pages-' + VERSION;
const STATIC = 'static-' + VERSION;
const MAX_PAGES = 40;
const MAX_STATIC = 160;
const MAX_BYTES = 12 * 1024 * 1024;
const PRIVATE = /^\/(admin|account|sell|shop|api|autobuild|commerce)(\/|$)/;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(PAGES).then((c) => c.add(new Request('/offline.html', { cache: 'reload' }))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (/^(pages|static)-/.test(key) && key !== PAGES && key !== STATIC) await caches.delete(key);
    }
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});

async function save(cacheName, request, response, max) {
  try {
    if (Number(response.headers.get('content-length') || 0) > MAX_BYTES) return;
    const cache = await caches.open(cacheName);
    await cache.delete(request);
    await cache.put(request, response);
    const keys = (await cache.keys()).filter((r) => !r.url.endsWith('/offline.html'));
    for (const old of keys.slice(0, Math.max(0, keys.length - max))) await cache.delete(old);
  } catch (e) { /* storage full or blocked: the page itself still works */ }
}

async function page(event) {
  const key = new URL(event.request.url).origin + new URL(event.request.url).pathname;
  let response = null;
  try {
    response = (await event.preloadResponse) || (await fetch(event.request));
    if (response.ok && !response.redirected && (response.headers.get('content-type') || '').includes('text/html')) {
      event.waitUntil(save(PAGES, key, response.clone(), MAX_PAGES));
    }
    if (response.status < 500) return response;
  } catch (e) { /* offline: fall through to the saved copy */ }
  const cache = await caches.open(PAGES);
  return (await cache.match(key)) || response || (await cache.match('/offline.html')) || Response.error();
}

async function asset(event, versioned) {
  const cache = await caches.open(STATIC);
  if (versioned) {
    const hit = await cache.match(event.request);
    if (hit) return hit;
  }
  try {
    const response = await fetch(event.request);
    if (response.status === 200) event.waitUntil(save(STATIC, event.request, response.clone(), MAX_STATIC));
    return response;
  } catch (e) {
    return (await cache.match(event.request)) || (await cache.match(event.request, { ignoreSearch: true })) || Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== location.origin || PRIVATE.test(url.pathname)) return;
  if (request.mode === 'navigate') { event.respondWith(page(event)); return; }
  if (url.pathname.startsWith('/assets/') || url.pathname === '/search-index.js') {
    event.respondWith(asset(event, url.searchParams.has('v')));
  }
});
