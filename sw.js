/* Warrior service worker: works offline, and picks up new versions as soon as you are online */
const CACHE = 'warrior-v3-8';
const ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'js/util.js', 'js/data.js', 'js/audio.js', 'js/sprite.js', 'js/scene.js', 'js/scene2.js', 'js/scene3.js', 'js/game.js', 'js/anim.js', 'js/minigames.js', 'js/ui.js', 'js/layout.js', 'js/bard.js', 'js/enemies.js', 'js/energyfix.js', 'js/games2.js', 'js/journal.js', 'js/statbox.js', 'js/sleepy.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin) return; /* weather API etc: straight to the network */
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const net = fetch(req, { cache: 'no-cache' }).then(r => { if (r && r.ok) c.put(req, r.clone()); return r; });
    try { return await Promise.race([net, new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), 3500))]); }
    catch (err) {
      const hit = await c.match(req, { ignoreSearch: true }); if (hit) return hit;
      if (req.mode === 'navigate') { const idx = await c.match('index.html'); if (idx) return idx; }
      try { return await net; } catch (e2) { return Response.error(); }
    }
  })());
});
