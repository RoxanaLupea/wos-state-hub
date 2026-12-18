// Keeps the site on the phone so the app opens fast (Roxanne, 3 Dec: "something fast to open it instead of
// working with a tab"). The page itself is always fetched fresh first, so every push shows at once; the built
// code files never change once published (their names change instead), so they are kept; pictures are shown
// from the copy and refreshed in the background. Data from the database is never kept here.
// When an icon changes, raise this number and the ?v= on the icon addresses (index.html, manifest.webmanifest):
// phones and browsers then drop their old copies instead of showing the old icon (3 Dec).
const CACHE = 'state-hub-v4';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(names => Promise.all(names.filter(name => name !== CACHE).map(name => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // The preview (/preview/) is never kept on the device: it is always fetched fresh, and it never replaces the
  // live site's saved page.
  if (url.pathname.startsWith('/preview/') || url.pathname === '/preview') return;

  if (request.mode === 'navigate') {
    // The page: fresh from the network, the kept copy only when offline. 'no-cache' asks GitHub every time whether it
    // changed, so a release shows at the next reload instead of after the browser's own 10 minutes (18 Dec).
    event.respondWith(
      fetch(request, { cache: 'no-cache' })
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put('/', copy));
          return response;
        })
        .catch(() => caches.match('/'))
    );
    return;
  }

  if (url.pathname.startsWith('/assets/')) {
    // Built code and styles: kept once loaded.
    event.respondWith(
      caches.match(request).then(kept => kept || fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(request, copy));
        }
        return response;
      }))
    );
    return;
  }

  if (url.pathname.startsWith('/images/') || url.pathname.startsWith('/icons/') || url.pathname.startsWith('/fonts/')) {
    // Pictures: the kept copy at once, refreshed in the background.
    event.respondWith(
      caches.open(CACHE).then(cache => cache.match(request).then(kept => {
        const fresh = fetch(request).then(response => {
          if (response.ok) cache.put(request, response.clone());
          return response;
        }).catch(() => kept);
        return kept || fresh;
      }))
    );
  }
});
