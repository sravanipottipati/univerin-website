/* UNIVERIN website as an app (25 Dec 2026).
   - Pages: always from the internet first, so a new website version shows at once; the saved copy only when offline.
   - Built files (/static/, they have a new name every release): saved and reused.
   - The server (api.univerin.in), payments and maps are never saved here. */
const VERSION = 'univerin-v1';
const SHELL = ['/', '/index.html', '/manifest.json', '/logo192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;              // API, Razorpay, maps, fonts: never touched
  if (url.pathname.startsWith('/admin')) return;

  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(VERSION).then((c) => c.put('/index.html', copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('/index.html')));
    return;
  }
  if (url.pathname.startsWith('/static/') || /\.(png|jpg|webp|svg|woff2|ico)$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {}); }
      return res;
    })));
  }
});
