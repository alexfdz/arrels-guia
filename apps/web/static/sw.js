// Service Worker for public Guía de Calle Arrels v4
// Caches public app shell + explicit offline snapshot + visited OSM tiles.
// Strictly NEVER serves stale /api/public/resources* when online, and NEVER caches /arrels, /api/admin/*, /api/auth/*, or PDFs.
const SHELL_CACHE = 'arrels-guia-public-v9';
const TILE_CACHE = 'arrels-guia-tiles-v1';
const PUBLIC_SHELL = ['/', '/static/styles.css', '/assets/logo-arrels.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(PUBLIC_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== SHELL_CACHE && k !== TILE_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'PRECACHE_TILES' && Array.isArray(event.data.urls)) {
    const urls = event.data.urls.slice(0, 36);
    event.waitUntil(
      caches.open(TILE_CACHE).then((cache) =>
        Promise.all(
          urls.map((u) =>
            fetch(new Request(u, { mode: 'no-cors' }))
              .then((r) => (r ? cache.put(u, r) : null))
              .catch(() => null)
          )
        )
      )
    );
  }
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET') return;

  // Strictly never intercept backoffice, admin APIs, or external API origins
  if (url.pathname.startsWith('/arrels') || url.pathname.startsWith('/api/admin') || url.pathname.startsWith('/api/auth')) {
    return;
  }

  // OpenStreetMap street map tiles: cache-first with network fallback
  if (url.hostname.endsWith('tile.openstreetmap.org')) {
    event.respondWith(
      caches.open(TILE_CACHE).then((cache) =>
        cache.match(event.request).then((cached) => {
          const fetched = fetch(event.request)
            .then((resp) => {
              if (resp && (resp.ok || resp.type === 'opaque')) cache.put(event.request, resp.clone());
              return resp;
            })
            .catch(() => cached);
          return cached || fetched;
        })
      )
    );
    return;
  }

  // Never cache live API responses or PDFs; only cache explicit offline-snapshot as fallback
  if (url.pathname.startsWith('/api/')) {
    if (url.pathname === '/api/public/pdf') {
      return;
    }
    event.respondWith(
      fetch(event.request, { cache: 'no-store' })
        .then((resp) => {
          if (resp && resp.ok && url.pathname === '/api/public/offline-snapshot') {
            const clone = resp.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(event.request, clone));
          }
          return resp;
        })
        .catch(() => {
          if (url.pathname === '/api/public/offline-snapshot') {
            return caches.match(event.request).then(
              (hit) => hit || new Response(JSON.stringify({ error: 'Sin conexión a internet' }), { status: 503, headers: { 'Content-Type': 'application/json' } })
            );
          }
          return new Response(JSON.stringify({ error: 'Sin conexión a internet' }), { status: 503, headers: { 'Content-Type': 'application/json' } });
        })
    );
    return;
  }

  // Public app shell: network-first (cache: no-store to pick up updates immediately), cache fallback when offline
  event.respondWith(
    fetch(event.request, { cache: 'no-store' })
      .then((resp) => {
        if (resp && resp.ok && (PUBLIC_SHELL.includes(url.pathname) || url.pathname.startsWith('/recurso/'))) {
          const clone = resp.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(url.pathname.startsWith('/recurso/') ? '/' : event.request, clone));
        }
        return resp;
      })
      .catch(() => caches.match(event.request).then((hit) => hit || (event.request.mode === 'navigate' ? caches.match('/') : Response.error())))
  );
});
