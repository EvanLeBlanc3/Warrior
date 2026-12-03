/* Warrior service worker (v5.8): works offline, and always picks up new versions.
   Online: gets the newest file from GitHub and saves a copy. Offline: uses the saved copy. */
const CACHE = 'warrior-v5-8';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css',
  'js/util.js', 'js/data.js', 'js/audio.js', 'js/sprite.js', 'js/scene.js', 'js/scene2.js', 'js/scene3.js', 'js/game.js', 'js/anim.js', 'js/bard.js', 'js/enemies.js', 'js/minigames.js', 'js/ui.js', 'js/layout.js', 'js/energyfix.js', 'js/games2.js', 'js/journal.js', 'js/statbox.js', 'js/sleepy.js', 'js/scene4.js', 'js/enemies2.js', 'js/fixes.js', 'js/scene5.js', 'js/enemies3.js', 'js/instruments2.js', 'js/coins2.js', 'js/enemyages.js', 'js/theme.js', 'js/damage.js', 'js/weapons2.js', 'js/scene6.js', 'js/games3.js', 'js/ailments.js', 'js/visitors.js', 'js/extras.js', 'js/help.js', 'js/buttons.js', 'js/quiet.js', 'js/chatter.js', 'js/hitfx.js', 'js/qr.js', 'js/talk.js', 'js/companion.js', 'js/prices.js', 'js/together.js', 'js/games4.js', 'js/journal2.js'];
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
