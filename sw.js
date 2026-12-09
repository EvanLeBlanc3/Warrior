/* Warrior service worker (v6.2): works offline, and always picks up new versions.
   Online: gets the newest file from GitHub and saves a copy. Offline: uses the saved copy. */
const CACHE = 'warrior-v6-2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/1-core.js', 'js/2-care.js', 'js/3-world.js', 'js/4-looks.js', 'js/5-life.js', 'js/6-polish.js', 'js/7-companion.js', 'js/8-games.js', 'js/9-music.js', 'js/10-monsters-talk.js'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(new Request(f, { cache: 'reload' })).catch(() => { })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-store' }).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
