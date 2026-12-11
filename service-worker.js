/* =========================================================
   A7SBLY / EHSEBLI — Service Worker V11.5
   PWA Engine + Offline Precache + Push Notifications
   ========================================================= */

const VERSION = '20.12.2-public-pages';
const CACHE_VERSION = `a7sbly-bilingual-v${VERSION}`;
const RUNTIME_CACHE = `a7sbly-bilingual-runtime-v${VERSION}`;

// Must all succeed, otherwise install fails and is retried (no silent half-cache)
const CORE_ASSETS = [
  './',
  './index.html',
  './public.css',
  './index-ar.html',
  './index-en.html',
  './styles-ar.css',
  './styles-en.css',
  './tailwind-ar.css',
  './tailwind-en.css',
  './app-ar.js',
  './app-en.js',
  './driver.js',
  './driver.css',
  './manifest-ar.json',
  './manifest-en.json',
  './logo.png',
  './icon-192.png',
  './icon-512.png',
  './icon.svg'
];
// Nice to have; a failure here does not block install
const OPTIONAL_ASSETS = [
  './apple-touch-icon.png',
  './favicon.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png'
];

// Third-party files the app needs at startup. They are fetched in CORS mode at
// install time so the app opens offline even if the user never loaded it twice.
const THIRD_PARTY_PRECACHE = [
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.js',
  'https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.js',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/webfonts/fa-solid-900.woff2',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/webfonts/fa-regular-400.woff2',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/webfonts/fa-brands-400.woff2',
  'https://www.gstatic.com/firebasejs/10.9.0/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.9.0/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore-compat.js',
  'https://www.gstatic.com/firebasejs/10.9.0/firebase-storage-compat.js',
  // export tools (PDF / Excel)
  'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
  'https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.1/dist/html2pdf.bundle.min.js'
];
const GOOGLE_FONT_CSS = [
  'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap'
];

async function precacheCors(cache, url) {
  const res = await fetch(new Request(url, { mode: 'cors', credentials: 'omit' }));
  if (!res.ok) throw new Error('precache failed: ' + url);
  await cache.put(url, res);
  return res;
}
async function precacheGoogleFonts(cache) {
  for (const cssUrl of GOOGLE_FONT_CSS) {
    try {
      const res = await precacheCors(cache, cssUrl);
      const css = await res.clone().text();
      const urls = [...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com[^)]+)\)/g)].map((m) => m[1]);
      await Promise.allSettled(urls.map((u) => precacheCors(cache, u)));
    } catch (e) { /* optional */ }
  }
}

// Third-party static libraries that are safe to cache for offline use
const CACHEABLE_CDN = [
  'cdn.jsdelivr.net',
  'cdnjs.cloudflare.com',
  'www.gstatic.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
];

/* ---------- Install ---------- */
// No automatic skipWaiting(): the page shows an "update available" banner and
// sends SKIP_WAITING, so users never get new JS mixed with an old open page.
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    await cache.addAll(CORE_ASSETS);
    await Promise.allSettled(OPTIONAL_ASSETS.map((u) => cache.add(u)));
    // CDN libraries: never block install if a CDN is unreachable
    const rt = await caches.open(RUNTIME_CACHE);
    await Promise.allSettled(THIRD_PARTY_PRECACHE.map((u) => precacheCors(rt, u).catch(() => precacheCors(rt, u))));
    await precacheGoogleFonts(rt);
  })());
});

/* ---------- Activate ---------- */
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((k) => (k.startsWith('a7sbly-') || k.startsWith('a7sbley-')) && k !== CACHE_VERSION && k !== RUNTIME_CACHE)
          .map((k) => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

/* ---------- Fetch ---------- */
async function networkFirst(request, cacheName, fallbackUrl, timeoutMs) {
  const cache = await caches.open(cacheName);
  const fromCache = async () => {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (fallbackUrl) {
      const fb = await caches.match(fallbackUrl);
      if (fb) return fb;
    }
    return null;
  };
  const net = fetch(request).then((res) => {
    if (res && res.ok) cache.put(request, res.clone());
    return res;
  });
  // On a "connected but no internet" network fetch() can hang for a long time:
  // after timeoutMs we serve the cached page and let the fetch refresh the cache.
  if (timeoutMs) {
    const timer = new Promise((resolve) => setTimeout(() => resolve(null), timeoutMs));
    try {
      const winner = await Promise.race([net, timer]);
      if (winner) return winner;
      const c = await fromCache();
      if (c) { net.catch(() => {}); return c; }
      return await net;
    } catch (err) {
      const c = await fromCache();
      if (c) return c;
      throw err;
    }
  }
  try { return await net; } catch (err) {
    const c = await fromCache();
    if (c) return c;
    throw err;
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, { ignoreSearch: request.url.startsWith(self.location.origin) });
  const network = fetch(request).then((res) => {
    if (res && (res.ok || res.type === 'opaque')) cache.put(request, res.clone());
    return res;
  }).catch(() => null);
  return cached || (await network) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  // Firestore / Auth / Storage API traffic is never touched by the SW
  if (!sameOrigin && !CACHEABLE_CDN.includes(url.hostname)) return;

  if (!sameOrigin) {
    event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
    return;
  }

  // HTML pages: network first, offline fallback to the app shell
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, CACHE_VERSION, './index.html', 3500));
    return;
  }

  // Own static assets: serve fast from cache, refresh in background
  event.respondWith(staleWhileRevalidate(request, CACHE_VERSION));
});

/* ---------- Push Notifications ---------- */
self.addEventListener('push', (event) => {
  let data = {
    title: 'احسبلي | a7sbly',
    body: 'لديك تنبيه جديد في الحسابات',
    icon: './icon-192.png',
    badge: './icon-192.png',
    url: './'
  };

  try {
    if (event.data) data = { ...data, ...event.data.json() };
  } catch (e) {
    if (event.data) data.body = event.data.text();
  }

  event.waitUntil(self.registration.showNotification(data.title, {
    body: data.body,
    icon: data.icon || './icon-192.png',
    badge: data.badge || './icon-192.png',
    vibrate: [200, 100, 200],
    tag: data.tag || 'a7sbly-notification',
    renotify: true,
    data: { url: data.url || './', ...data.data }
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = new URL(event.notification.data?.url || './', self.location.origin).href;
  // Only ever navigate inside our own origin
  const safeUrl = targetUrl.startsWith(self.location.origin) ? targetUrl : self.location.origin + '/';
  event.waitUntil((async () => {
    const list = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of list) {
      if (client.url.startsWith(self.location.origin) && 'focus' in client) {
        await client.focus();
        try { await client.navigate(safeUrl); } catch (e) { /* ignore */ }
        return;
      }
    }
    if (clients.openWindow) await clients.openWindow(safeUrl);
  })());
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data?.type === 'SHOW_LOCAL_NOTIFICATION') {
    const { title, body, url } = event.data;
    self.registration.showNotification(title || 'a7sbly', {
      body: body || '',
      icon: './icon-192.png',
      badge: './icon-192.png',
      vibrate: [200, 100, 200],
      tag: 'a7sbly-local-notification',
      data: { url: url || './' }
    });
  }
});
