/* Keeps the app working without a signal. The page is taken from the network first, pictures and fonts from the phone first. build.mjs fills in the version and the file list. */
const CACHE = 'farmx-vet-__VERSION__';
const FILES = __FILES__;
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) =>
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('farmx-vet-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())),
);
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const save = (r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  };
  e.respondWith(
    e.request.mode === 'navigate'
      ? fetch(e.request).then(save).catch(() => caches.match('./index.html'))
      : caches.match(e.request).then((hit) => hit || fetch(e.request).then(save)),
  );
});
