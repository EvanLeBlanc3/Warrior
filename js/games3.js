/* Warrior — 6 more mini-games (v4.7)
   Star Catcher, Fishing Pond, Goblin Whack, Archery Range, Rune Echo, Lava Leap.
   Each has its own hand-drawn animated pixel-art arena. They register into W.MG.GAMES, so they appear under Play
   with best scores, rewards, stat gains and badges, just like the others. Loads after games2.js. */
(function () {
  'use strict';
  if (!window.W || !W.MG || !W.Game || !W.MG.GAMES) return;
  var NEW = {
    starfall: { name: 'Star Catcher', em: '🌠', tag: 'Reflex', desc: 'Catch falling stars and golden comets. Dodge the meteors!', max: 40, h: 84 },
    fish: { name: 'Fishing Pond', em: '🎣', tag: 'Timing', desc: 'Cast your line and tap the moment a fish bites. Rare fish bite fast!', max: 20, h: 90 },
    whack: { name: 'Goblin Whack', em: '🔨', tag: 'Reflex', desc: 'Bonk goblins popping out of the garden. Never bonk the bunnies!', max: 30, h: 84 },
    archery: { name: 'Archery Range', em: '🏹', tag: 'Aim', desc: 'Time your shot at the moving target. Watch the wind!', max: 50, h: 80 },
    runes: { name: 'Rune Echo', em: '🔮', tag: 'Memory', desc: 'Watch the rune stones glow, then repeat the pattern. It grows every round.', max: 12, h: 76 },
    leap: { name: 'Lava Leap', em: '🌋', tag: 'Timing', desc: 'Run across the volcano. Tap to jump over lava pits and rocks!', max: 30, h: 80 }
  };
  Object.keys(NEW).forEach(function (k) { W.MG.GAMES[k] = NEW[k]; });

  /* ---------- extra stat gains ---------- */
  var XTRA = { starfall: { courage: 1.2, wisdom: .4 }, fish: { wisdom: 1.4, bond: .6 }, whack: { strength: 1.6, courage: .6 }, archery: { wisdom: 1.2, strength: 1 }, runes: { wisdom: 2.6 }, leap: { courage: 2, strength: .8 } };
  var fg0 = W.Game.finishGame;
  W.Game.finishGame = function (id, score, max) {
    var r = fg0.apply(this, arguments), x = XTRA[id];
    if (x && r && r.out) { var ratio = Math.max(0, Math.min(1, score / max)), fx = {}; Object.keys(x).forEach(function (k) { fx[k] = x[k] * ratio; }); r.out = r.out.concat(W.Game.applyFx(fx, 1, false)); }
    return r;
  };

  /* ---------- badges ---------- */
  (function () {
    if (!W.BADGES) return;
    var wins = function (G, id) { return ((G.totals && G.totals.gameWins) || {})[id] || 0; };
    var add = function (id, e, n, d, game) { if (W.BADGES.some(function (b) { return b.id === id; })) return; W.BADGES.push({ cat: 'games', tier: 1, id: id, e: e, n: n, d: d, secret: false, t: function (G) { return wins(G, game) >= 3; }, p: function (G) { return [Math.min(wins(G, game), 3), 3]; } }); };
    add('w_starfall', '🌠', 'Star Catcher', 'Win Star Catcher 3 times.', 'starfall'); add('w_fish', '🎣', 'Master Angler', 'Win Fishing Pond 3 times.', 'fish');
    add('w_whack', '🔨', 'Goblin Bonker', 'Win Goblin Whack 3 times.', 'whack'); add('w_archery', '🎯', 'Sharpshooter', 'Win Archery Range 3 times.', 'archery');
    add('w_runes', '🔮', 'Rune Reader', 'Win Rune Echo 3 times.', 'runes'); add('w_leap', '🌋', 'Lava Runner', 'Win Lava Leap 3 times.', 'leap');
    var played = function (G) { return Object.keys((G.totals && G.totals.games) || {}); };
    W.BADGES.push({ cat: 'games', tier: 2, id: 'newgames3', e: '🎪', n: 'Arcade Explorer', d: 'Play all 6 of the newest mini-games.', secret: false, t: function (G) { var p = played(G); return Object.keys(NEW).every(function (k) { return p.indexOf(k) >= 0; }); }, p: function (G) { var p = played(G); return [Object.keys(NEW).filter(function (k) { return p.indexOf(k) >= 0; }).length, 6]; } });
    W.BADGES.push({ cat: 'games', tier: 3, id: 'legendfish', e: '🐋', n: 'The Legend Is Real', d: 'Catch the Legendary Lakefish.', secret: true, t: function (G) { return !!(G.totals && G.totals.legendFish); } });
    W.BADGES.push({ cat: 'games', tier: 2, id: 'bullseye', e: '🎯', n: 'Bullseye!', d: 'Hit 3 bullseyes in one round of Archery Range.', secret: false, t: function (G) { return !!(G.totals && G.totals.bull3); } });
  })();

  /* ---------- helpers ---------- */
  var q = function (s, r) { return (r || document).querySelector(s); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var rint = function (a, b) { return Math.floor(rnd(a, b + 1)); };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var esc = W.esc || function (s) { return String(s); };
  var mix = function (a, b, f) { return W.hexMix(a, b, clamp(f, 0, 1)); };
  /* drawing in game units (112 wide); half-unit precision */
  function R(c, x, y, w, h, col) { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, Math.max(.5, Math.round(w * 2) / 2), Math.max(.5, Math.round(h * 2) / 2)); }
  function EL(c, cx, cy, rx, ry, col) { c.fillStyle = col; for (var y = -ry; y < ry; y += .5) { var w = rx * Math.sqrt(Math.max(0, 1 - ((y + .25) / ry) * ((y + .25) / ry))) * 2; if (w > 0) c.fillRect(Math.round((cx - w / 2) * 2) / 2, Math.round((cy + y) * 2) / 2, Math.round(w * 2) / 2, .5); } }
  function DC(c, x, y, r, col) { EL(c, x, y, r, r, col); }
  function LN(c, x0, y0, x1, y1, col, th) { th = th || .5; var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2)); for (var i = 0; i <= n; i++) R(c, x0 + (x1 - x0) * i / n - th / 2, y0 + (y1 - y0) * i / n - th / 2, th, th, col); }
  function grad(c, y0, y1, a, b) { for (var y = y0; y < y1; y += .5) R(c, 0, y, 112, .5, mix(a, b, (y - y0) / (y1 - y0))); }
  function star5(c, x, y, r, col, core) { for (var k = 0; k < 5; k++) { var a = -Math.PI / 2 + k * 1.2566; LN(c, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, col, 1); } DC(c, x, y, r * .45, core || col); }
  function tone(f, d, type, v) { try { if (W.audio.tone) W.audio.tone(f, d, type || 'square', v || .08); else W.audio.play('select'); } catch (e) { } }

  var css = [
    '.g3row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.g3row .btn{padding:16px 0;font-size:18px}',
    '.g3big{width:100%;padding:18px 0;font-size:20px}',
    '.g3runes{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.g3runes .btn{padding:16px 0;font-size:24px;border-width:3px}',
    '.g3runes .r0{background:linear-gradient(#ff6a7a,#c8304a)}.g3runes .r1{background:linear-gradient(#6ab8ff,#2a6ad8)}.g3runes .r2{background:linear-gradient(#6aff9a,#2aa858)}.g3runes .r3{background:linear-gradient(#ffe06a,#d8a020);color:#3a2a00}',
    '.g3runes .btn.lit{filter:brightness(1.6);transform:scale(1.06)}',
    '.holdbtn{user-select:none;-webkit-user-select:none;touch-action:none}'
  ].join('\n');
  var sty = document.createElement('style'); sty.textContent = css; document.head.appendChild(sty);

  /* ---------- the shared game shell (same flow as the other mini-games) ---------- */
  function open(id) {
    var G = W.G; W.audio.init();
    var cfg = NEW[id], GH = cfg.h || 80, root = q('#overlay-root');
    var ov = document.createElement('div'); ov.className = 'overlay';
    ov.innerHTML = '<div class="mg-screen"><div class="row" style="margin-bottom:8px"><button class="btn ghost" id="mg-x">✕ Quit</button><div class="grow"></div><div style="font-weight:900;letter-spacing:2px;color:var(--gold);text-transform:uppercase">' + esc(cfg.name) + '</div></div>'
      + '<canvas class="mg-canvas" id="mg-c" width="224" height="' + GH * 2 + '" style="aspect-ratio:224/' + GH * 2 + '"></canvas><div class="mg-hud"><span id="h1"></span><span id="h2"></span><span id="h3"></span></div><div id="mg-ui"></div></div>';
    root.appendChild(ov);
    var cv = q('#mg-c', ov), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    var ui = q('#mg-ui', ov), st = { x: 40, dir: 1, y: GH - 5, dy: 0, rot: 0, pose: { armF: 0, wAng: 14, eyes: 'open', mouth: 'smile' }, hidden: false };
    var raf = 0, alive = true, timers = [], ints = [], lastT = performance.now(), H = {}, done = false;
    var later = function (fn, ms) { var t = setTimeout(function () { if (alive) fn(); }, ms); timers.push(t); return t; };
    var hud = function (a, b, c) { if (a !== undefined) q('#h1', ov).textContent = a; if (b !== undefined) q('#h2', ov).textContent = b; if (c !== undefined) q('#h3', ov).textContent = c; };
    var gp = function (e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 112, y: (e.clientY - r.top) / r.height * GH }; };
    var sp = function (kind, x, y, o) { var p = { kind: kind, x: x, y: y, life: 600 }; if (o) for (var k in o) p[k] = o[k]; W.Particles.add(p); };
    function loop(now) {
      if (!alive) return; raf = requestAnimationFrame(loop);
      var dt = Math.min(50, now - lastT); lastT = now;
      try {
        ctx.save(); ctx.scale(2, 2); if (H.drawBack) H.drawBack(ctx, now); ctx.restore();
        if (H.update) H.update(dt, now);
        W.Particles.update(dt);
        if (H.drawMid) { ctx.save(); ctx.scale(2, 2); H.drawMid(ctx, now); ctx.restore(); }
        if (!st.hidden) W.drawWarrior(ctx, G.dna, { x: st.x, y: st.y + (st.dy || 0), dir: st.dir, age: G.age, t: now, pose: st.pose, scars: G.scars, traits: G.traits, build: G.build, pers: G.pers, path: G.path });
        W.Particles.draw(ctx, now);
        if (H.drawFront) { ctx.save(); ctx.scale(2, 2); H.drawFront(ctx, now); ctx.restore(); }
      } catch (err) { console.error(err); }
      finally { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; }
    }
    raf = requestAnimationFrame(loop);
    function close() { alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); ints.forEach(clearInterval); W.Particles.clear(); ov.remove(); if (W.UI && W.UI.refresh) W.UI.refresh(); }
    q('#mg-x', ov).onclick = function () { W.audio.play('back'); close(); };
    function finish(score, max) {
      if (done) return; done = true;
      score = Math.max(0, Math.min(max, Math.round(score)));
      var before = G.badges.slice(), res = W.Game.finishGame(id, score, max);
      if (W.Game.checkBadges) W.Game.checkBadges();
      var newB = W.BADGES.filter(function (b) { return G.badges.indexOf(b.id) >= 0 && before.indexOf(b.id) < 0; });
      if (W.UI.dropBadgeToasts) W.UI.dropBadgeToasts(newB.map(function (b) { return b.id; }));
      W.audio.play(res.won ? 'win' : 'lose'); st.pose = res.won ? { armF: 2, armB: 2, eyes: 'happy', mouth: 'grin' } : { eyes: 'sad', mouth: 'frown', headDy: 2 }; st.dy = 0;
      H.update = null;
      if (res.won) for (var i = 0; i < 18; i++) later(function () { W.Particles.add({ kind: 'conf', x: rnd(10, 100), y: -2, vy: 20, vx: rnd(-8, 8), g: 25, life: 1600, col: pick(['#ff5a7a', '#ffd84a', '#4cd37b', '#4aa8ff', '#b46bff']) }); }, i * 60);
      hud('', '', '');
      ui.innerHTML = '<div class="card resultcard"><h3>' + (res.perfect ? '💯 Perfect!' : res.won ? 'Nice work!' : 'Good effort!') + '</h3><div class="big" style="font-size:34px;margin:8px 0">' + score + ' / ' + max + '</div>'
        + '<div class="muted">' + (res.newBest ? '🏆 New personal best!' : 'Personal best: ' + (res.best || 0) + '/' + max) + '</div>'
        + '<div class="fxchips" style="justify-content:center">' + W.UI.fxChips(res.out) + '</div>'
        + newB.map(function (b) { return '<div class="card" style="border-color:var(--gold);padding:8px 10px;margin:6px 0;text-align:left">🏅 Badge unlocked: <b>' + esc(b.e + ' ' + b.n) + '</b></div>'; }).join('')
        + '<div class="btns two" style="margin-top:10px"><button class="btn gold" id="mg-again">Play again</button><button class="btn" id="mg-done">Done</button></div></div>';
      q('#mg-again', ui).onclick = function () { W.audio.play('select'); close(); setTimeout(function () { open(id); }, 30); };
      q('#mg-done', ui).onclick = function () { W.audio.play('back'); close(); };
      if (W.UI.hud) W.UI.hud(); W.Game.save();
    }
    var E = { G: G, cv: cv, st: st, ui: ui, hud: hud, later: later, finish: finish, gp: gp, sp: sp, GH: GH, H: H, alive: function () { return alive && !done; } };
    GAMES[id](E);
  }
  var open0 = W.MG.open;
  W.MG.open = function (id) { if (NEW[id]) return open(id); return open0.apply(this, arguments); };

  var GAMES = {}; W.MG._g3 = GAMES;

  /* =================================================================== Star Catcher */
  GAMES.starfall = function (E) {
    var st = E.st, H = E.H, GH = E.GH, cv = E.cv, ui = E.ui, GROUND = GH - 6, T = 40000, left = T, score = 0, hearts = 3, items = [], spawnT = 0, tx = 56, hurtT = 0;
    var stars = []; for (var i = 0; i < 60; i++) stars.push([Math.random() * 112, Math.random() * 50, Math.random()]);
    st.x = 56; st.y = GROUND; st.pose = { eyes: 'open', mouth: 'smile', armF: 2, armB: 2, weapon: false };
    ui.innerHTML = '<div class="g3row"><button class="btn holdbtn" id="sl">◀ Left</button><button class="btn holdbtn" id="sr">Right ▶</button></div><div class="muted" style="text-align:center;margin-top:8px">Drag on the sky or hold the buttons. ⭐ +1 · ☄️ golden comet +3 · avoid 🔥 meteors!</div>';
    var hold = 0; [['sl', -1], ['sr', 1]].forEach(function (b) { var el = q('#' + b[0], ui); el.addEventListener('pointerdown', function (e) { e.preventDefault(); hold = b[1]; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { el.addEventListener(ev, function () { if (hold === b[1]) hold = 0; }); }); });
    var drag = function (e) { if (e.buttons || e.type === 'pointerdown') tx = clamp(E.gp(e).x, 6, 106); };
    cv.addEventListener('pointerdown', drag); cv.addEventListener('pointermove', drag);
    var upd = function () { E.hud('⭐ ' + score, '❤️'.repeat(hearts) + '🖤'.repeat(3 - hearts), Math.ceil(left / 1000) + 's'); }; upd();
    H.update = function (dt, now) {
      left -= dt; if (left <= 0 || hearts <= 0) { upd(); E.finish(score, 40); return; }
      if (hold) tx = clamp(st.x + hold * 20, 6, 106);
      var d = tx - st.x; st.x += clamp(d, -dt * .07, dt * .07); st.dir = d > .5 ? 1 : d < -.5 ? -1 : st.dir;
      st.pose = now < hurtT ? { eyes: 'dizzy', mouth: 'o', armF: 0, weapon: false } : { eyes: 'open', mouth: 'smile', armF: 2, armB: 2, weapon: false, legs: Math.abs(d) > 1 ? (Math.floor(now / 150) % 2 ? 1 : 2) : 0 };
      spawnT -= dt; var prog = 1 - left / T;
      if (spawnT <= 0) { spawnT = 520 - prog * 260; var r = Math.random(); items.push({ x: rnd(6, 106), y: -4, v: rnd(18, 26) + prog * 18, k: r < .09 ? 'comet' : r < .34 + prog * .12 ? 'meteor' : 'star', s: rnd(0, 6) }); }
      for (var i = items.length - 1; i >= 0; i--) {
        var it = items[i]; it.y += it.v * dt / 1000; it.s += dt / 300;
        if (it.y > GROUND - 16 && it.y < GROUND - 3 && Math.abs(it.x - st.x) < 7) {
          items.splice(i, 1);
          if (it.k === 'meteor') { if (now > hurtT) { hearts--; hurtT = now + 900; W.audio.play('hurt'); E.sp('puff', it.x, it.y, { vy: -6, life: 500 }); } }
          else { var p = it.k === 'comet' ? 3 : 1; score += p; W.audio.play(p > 1 ? 'coin' : 'tap'); for (var k = 0; k < (p > 1 ? 6 : 3); k++) E.sp('sparkle', it.x, it.y, { vx: rnd(-14, 14), vy: rnd(-16, -4), life: 500, col: p > 1 ? '#ffd84a' : '#ffffff' }); }
          upd(); continue;
        }
        if (it.y > GROUND + 4) { if (it.k === 'meteor') E.sp('puff', it.x, GROUND, { vy: -4, life: 400 }); items.splice(i, 1); }
      }
      if (Math.floor(left / 1000) !== Math.floor((left + dt) / 1000)) upd();
    };
    H.drawBack = function (c, now) {
      grad(c, 0, GH, '#060a24', '#3a2a6a');
      for (var i = 0; i < 6; i++) { c.globalAlpha = .05 + .03 * Math.sin(now / 900 + i); R(c, 0, 8 + i * 3 + Math.sin(now / 1500 + i) * 2, 112, 1.5, i % 2 ? '#5affc8' : '#8a6aff'); } c.globalAlpha = 1;
      stars.forEach(function (s, i) { R(c, s[0], s[1], .5, .5, Math.sin(now / 300 + i) > .6 ? '#ffffff' : s[2] < .3 ? '#ffe8b0' : '#a8b8e8'); });
      DC(c, 92, 12, 6, '#f4f0d8'); DC(c, 94, 11, 5.5, '#060a24'); 
      for (var x = 0; x < 112; x += .5) { var h = 10 + 4 * Math.sin(x * .08) + 2 * Math.sin(x * .3); R(c, x, GH - 6 - h, .5, h, '#1a1438'); }
      [[10, 14], [24, 11], [88, 13], [102, 10]].forEach(function (p) { for (var j = 0; j < p[1]; j++) R(c, p[0] - j * .3, GH - 8 - p[1] + j, j * .6 + .5, 1, '#0e0c24'); });
      R(c, 0, GH - 6, 112, 6, '#1a3a2a'); R(c, 0, GH - 6, 112, .5, '#3a6a4a'); for (var k = 0; k < 40; k++) R(c, (k * 2.9) % 112, GH - 6.5, .5, 1, '#2a5a3a');
      for (var f = 0; f < 6; f++) { var fx = (f * 23 + Math.sin(now / 900 + f) * 6) % 112, fy = GH - 14 + Math.sin(now / 600 + f * 2) * 3; if (Math.sin(now / 400 + f) > 0) R(c, fx, fy, .5, .5, '#e8ff8a'); }
    };
    H.drawMid = function (c, now) {
      items.forEach(function (it) {
        if (it.k === 'star') { star5(c, it.x, it.y, 2.2, '#ffd84a', '#fff4b0'); c.globalAlpha = .3; DC(c, it.x, it.y, 3.5, '#fff4b0'); c.globalAlpha = 1; }
        else if (it.k === 'comet') { for (var j = 0; j < 10; j++) { c.globalAlpha = 1 - j / 10; R(c, it.x - j * .4, it.y - j * 1.1, 1.5 - j * .1, 1, j < 4 ? '#ffffff' : '#ffd84a'); } c.globalAlpha = 1; star5(c, it.x, it.y, 2.6, '#ffb020', '#ffffff'); }
        else { for (var j2 = 0; j2 < 6; j2++) { c.globalAlpha = (1 - j2 / 6) * .9; DC(c, it.x + Math.sin(it.s + j2) * .4, it.y - j2 * 1.3, 2.2 - j2 * .25, j2 < 2 ? '#ffb030' : '#ff5a2a'); } c.globalAlpha = 1; DC(c, it.x, it.y, 2.2, '#6a4a3a'); R(c, it.x - 1, it.y - 1, 1, 1, '#8a6a5a'); R(c, it.x + .5, it.y + .5, .5, .5, '#3a2a1a'); }
      });
    };
    /* the warrior holds a little net */
    H.drawFront = function (c, now) { var hx = st.x + st.dir * 1, hy = st.y - 15; LN(c, hx, hy + 6, hx, hy, '#8a5a30', .5); EL(c, hx, hy - 1.5, 4.5, 1.6, '#d8d0b8'); EL(c, hx, hy - 1.5, 3.8, 1, 'rgba(255,255,255,.25)'); };
  };

  /* =================================================================== Fishing Pond */
  GAMES.fish = function (E) {
    var st = E.st, H = E.H, GH = E.GH, ui = E.ui, cv = E.cv, DOCKY = 46, WATER = 52, casts = 8, score = 0, phase = 'ready', bob = null, biteAt = 0, fishT = null, caught = [], shadows = [], fly = null, spl = [];
    var TYPES = [
      { n: 'Minnow', e: '🐟', p: 1, win: 950, w: 34, col: '#a8c0d0' }, { n: 'Trout', e: '🐟', p: 2, win: 760, w: 24, col: '#8ab07a' },
      { n: 'Bass', e: '🐠', p: 2, win: 700, w: 20, col: '#6a8a4a' }, { n: 'Golden Carp', e: '🐡', p: 3, win: 560, w: 12, col: '#ffc040' },
      { n: 'Legendary Lakefish', e: '🐋', p: 4, win: 420, w: 4, col: '#6a5aff' }
    ];
    for (var i = 0; i < 5; i++) shadows.push({ x: rnd(50, 105), y: rnd(58, GH - 6), v: rnd(4, 9) * (Math.random() < .5 ? -1 : 1), s: rnd(3, 5) });
    st.x = 24; st.y = DOCKY; st.dir = 1; st.pose = { eyes: 'open', mouth: 'smile', armF: 3, weapon: false };
    ui.innerHTML = '<button class="btn gold g3big holdbtn" id="fbtn">🎣 CAST</button><div class="muted" style="text-align:center;margin-top:8px" id="fmsg">Tap CAST, wait for the bobber to dip and the "!" to appear, then tap fast! Tapping too early scares the fish.</div>';
    var btn = q('#fbtn', ui), msg = q('#fmsg', ui);
    var upd = function () { E.hud('🎣 Casts ' + casts, '⭐ ' + score, caught.length ? caught.slice(-3).map(function (f) { return f.e; }).join('') : ''); }; upd();
    function tap() {
      W.audio.init();
      if (phase === 'ready') { if (casts <= 0) return; casts--; phase = 'cast'; bob = { x: 30, y: DOCKY - 18, tx: rnd(62, 100), t: 0 }; W.audio.play('swing'); btn.textContent = '⏳ Wait…'; msg.textContent = 'Shh… wait for the bite.'; upd(); return; }
      if (phase === 'wait') { phase = 'spooked'; W.audio.play('wrong'); msg.textContent = 'Too early! The fish swam away.'; btn.textContent = '…'; E.later(reset, 1100); return; }
      if (phase === 'bite') {
        var tp = fishT; phase = 'caught'; score += tp.p; caught.push(tp); if (tp.p >= 4) W.G.totals.legendFish = 1;
        fly = { tp: tp, t: 0, x: bob.x, y: bob.y }; W.audio.play(tp.p >= 3 ? 'level' : 'coin'); msg.textContent = 'You caught a ' + tp.n + '! ' + tp.e + ' (+' + tp.p + ')';
        for (var k = 0; k < 8; k++) E.sp('sparkle', bob.x, bob.y, { vx: rnd(-14, 14), vy: rnd(-18, -6), life: 600 }); upd(); btn.textContent = '🎉'; E.later(reset, 1400); return;
      }
    }
    function reset() { bob = null; fly = null; if (casts <= 0) { E.finish(score, 20); return; } phase = 'ready'; btn.textContent = '🎣 CAST'; st.pose = { eyes: 'open', mouth: 'smile', armF: 3, weapon: false }; }
    btn.onclick = tap; cv.addEventListener('pointerdown', tap);
    H.update = function (dt, now) {
      shadows.forEach(function (s) { s.x += s.v * dt / 1000; if (s.x < 48 || s.x > 108) s.v *= -1; });
      spl = spl.filter(function (s) { s.t += dt; return s.t < 600; });
      if (phase === 'cast' && bob) { bob.t += dt; var k = Math.min(1, bob.t / 500); bob.x = 30 + (bob.tx - 30) * k; bob.y = DOCKY - 18 - Math.sin(k * Math.PI) * 14 + (WATER + 6 - DOCKY + 18) * k; if (k >= 1) { phase = 'wait'; bob.y = WATER + 6; spl.push({ x: bob.x, y: bob.y, t: 0 }); W.audio.play('drop'); fishT = (function () { var tot = 0; TYPES.forEach(function (f) { tot += f.w; }); var r = Math.random() * tot; for (var i = 0; i < TYPES.length; i++) { r -= TYPES[i].w; if (r <= 0) return TYPES[i]; } return TYPES[0]; })(); biteAt = now + rnd(1400, 4200); } }
      if (phase === 'wait' && now >= biteAt) { phase = 'bite'; biteAt = now + fishT.win; W.audio.play('alert'); btn.textContent = '❗ TAP!'; st.pose = { eyes: 'wide', mouth: 'o', armF: 2, weapon: false }; }
      if (phase === 'bite' && now >= biteAt) { phase = 'lost'; W.audio.play('lose'); msg.textContent = 'It got away… (that was a ' + fishT.n + ')'; btn.textContent = '…'; st.pose = { eyes: 'sad', mouth: 'frown', armF: 3, weapon: false }; E.later(reset, 1200); }
      if (fly) fly.t += dt;
    };
    H.drawBack = function (c, now) {
      grad(c, 0, 30, '#7ac8f8', '#d8f0ff');
      [[20, 8], [70, 12]].forEach(function (cl, i) { var x = (cl[0] + now / 400) % 130 - 10; EL(c, x, cl[1], 9, 2.5, '#ffffff'); EL(c, x + 4, cl[1] - 1.5, 5, 2, '#ffffff'); });
      for (var x = 0; x < 112; x += .5) { var h = 6 + 3 * Math.sin(x * .1) + 2 * Math.sin(x * .33); R(c, x, 30 - h, .5, h, '#4a8a5a'); }
      for (var t = 0; t < 14; t++) { var tx = t * 8 + 3; for (var j = 0; j < 10; j++) R(c, tx - j * .35, 20 + j, j * .7 + .5, 1, j % 3 ? '#2a6a3a' : '#3a7a48'); R(c, tx - .25, 30, .5, 2, '#4a3020'); }
      R(c, 0, 30, 112, 4, '#5a9a4a');
      for (var y = 34; y < GH; y += .5) R(c, 0, y, 112, .5, mix('#4aa0c8', '#1a5a88', (y - 34) / (GH - 34)));
      for (var k = 0; k < 18; k++) { var wx = (k * 13 + now / 120) % 116 - 2, wy = 36 + (k * 7) % (GH - 38); R(c, wx, wy, 2 + (k % 3), .5, 'rgba(255,255,255,.35)'); }
      shadows.forEach(function (s) { c.globalAlpha = .28; EL(c, s.x, s.y, s.s, s.s * .35, '#0a2a4a'); R(c, s.x - s.s * Math.sign(s.v) - (s.v > 0 ? 1 : 0), s.y - .8, 1, 1.6, '#0a2a4a'); c.globalAlpha = 1; });
      [[60, 70], [96, 62], [84, 80]].forEach(function (l) { EL(c, l[0], l[1], 4, 1.4, '#3a9a48'); R(c, l[0] - .5, l[1] - 1.4, 1, 1.4, '#1a5a88'); });
      DC(c, 61, 69, 1, '#ff9ac0');
      for (var r = 0; r < 8; r++) { var rx = 104 + r * 1.2; for (var j2 = 0; j2 < 10 + r % 3 * 3; j2++) R(c, rx + Math.sin(now / 700 + r) * j2 * .05, GH - 2 - j2, .5, .5, '#3a7a3a'); R(c, rx - .5, GH - 14 - r % 3 * 3, 1, 3, '#6a4a2a'); }
      /* the dock */
      R(c, 0, DOCKY, 40, 3, '#9a6a3a'); for (var p = 0; p < 40; p += 4) R(c, p, DOCKY, .5, 3, '#6a4220'); R(c, 0, DOCKY, 40, .5, '#c8905a');
      for (var pp = 4; pp < 40; pp += 12) { R(c, pp, DOCKY + 3, 2, GH - DOCKY, '#6a4220'); R(c, pp, WATER + 1, 2, .5, 'rgba(255,255,255,.4)'); }
      R(c, 4, DOCKY - 4, 5, 4, '#7a5a34'); R(c, 4, DOCKY - 4, 5, .5, '#a8803e');
      caught.slice(-5).forEach(function (f, i) { EL(c, 12 + i * 4.5, DOCKY - 5.5 - (i % 2), 1.8, .8, f.col); });
      spl.forEach(function (s) { var k = s.t / 600; c.globalAlpha = 1 - k; EL(c, s.x, s.y + 1, 1 + k * 6, .5 + k * 1.5, '#ffffff'); c.globalAlpha = 1; });
    };
    H.drawFront = function (c, now) {
      var tipX = st.x + 14, tipY = st.y - 26;
      LN(c, st.x + 3, st.y - 10, tipX, tipY, '#6a4220', .5);
      if (bob) {
        var by = bob.y + (phase === 'wait' ? Math.sin(now / 300) * .4 : phase === 'bite' ? 1.5 + Math.sin(now / 60) * .8 : 0);
        LN(c, tipX, tipY, bob.x, by - 1, 'rgba(240,240,255,.8)', .5);
        R(c, bob.x - 1, by - 2, 2, 1.2, '#e83a3a'); R(c, bob.x - 1, by - .8, 2, 1, '#ffffff');
        if (phase === 'bite') { R(c, bob.x - .5, by - 10, 1.5, 4, '#ffd84a'); R(c, bob.x - .5, by - 5, 1.5, 1.5, '#ffd84a'); EL(c, bob.x, by + .5, 4 + Math.sin(now / 80) * 1.5, 1, 'rgba(255,255,255,.7)'); }
      }
      if (fly) { var k = Math.min(1, fly.t / 700), x = fly.x + (st.x + 6 - fly.x) * k, y = fly.y - Math.sin(k * Math.PI) * 22 + (st.y - 22 - fly.y) * k, f = fly.tp, s = 2 + f.p * .8; EL(c, x, y, s, s * .45, f.col); R(c, x + s - .5, y - s * .4, s * .6, s * .8, f.col); R(c, x - s * .5, y - .5, .5, .5, '#1a1a2a'); if (f.p >= 3) { c.globalAlpha = .4; DC(c, x, y, s + 2, '#fff4b0'); c.globalAlpha = 1; } }
    };
  };

  /* =================================================================== Goblin Whack */
  GAMES.whack = function (E) {
    var st = E.st, H = E.H, GH = E.GH, cv = E.cv, ui = E.ui, T = 30000, left = T, score = 0, holes = [], spawnT = 600, swing = 0, hits = 0;
    [[18, 46], [46, 46], [74, 46], [18, 72], [46, 72], [74, 72]].forEach(function (p) { holes.push({ x: p[0], y: p[1], who: null, t: 0, up: 0, bonk: 0 }); });
    st.x = 100; st.y = GH - 6; st.dir = -1; st.pose = { eyes: 'open', mouth: 'grin', armF: 1, wAng: 60 };
    ui.innerHTML = '<div class="muted" style="text-align:center">Tap the goblins! 👺 +1 · golden goblin +3 · 🐰 bunnies −2</div>';
    var upd = function () { E.hud('👺 ' + score, '', Math.ceil(left / 1000) + 's'); }; upd();
    cv.addEventListener('pointerdown', function (e) {
      if (!E.alive()) return; W.audio.init(); var p = E.gp(e); swing = 220;
      for (var i = 0; i < holes.length; i++) { var h = holes[i]; if (h.who && h.up > .45 && !h.bonk && Math.abs(p.x - h.x) < 9 && p.y > h.y - 16 && p.y < h.y + 4) {
        h.bonk = 1; h.t = Math.min(h.t, 260);
        if (h.who === 'bunny') { score = Math.max(0, score - 2); W.audio.play('wrong'); E.sp('heart', h.x, h.y - 10, { vy: -10, life: 700 }); }
        else { var g = h.who === 'gold' ? 3 : 1; score += g; hits++; W.audio.play('hit'); for (var k = 0; k < 4 + g; k++) E.sp('star', h.x, h.y - 8, { vx: rnd(-16, 16), vy: rnd(-18, -6), life: 450 }); if (g > 1) W.audio.play('coin'); }
        upd(); return; } }
      W.audio.play('poke');
    });
    H.update = function (dt, now) {
      left -= dt; if (left <= 0) { E.finish(score, 30); return; } if (Math.floor(left / 1000) !== Math.floor((left + dt) / 1000)) upd();
      swing = Math.max(0, swing - dt); st.pose = { eyes: swing ? 'angry' : 'open', mouth: 'grin', armF: swing ? 3 : 1, wAng: swing ? 140 : 40 };
      var prog = 1 - left / T; spawnT -= dt;
      if (spawnT <= 0) { spawnT = rnd(420, 760) - prog * 220; var free = holes.filter(function (h) { return !h.who; }); if (free.length) { var h = pick(free), r = Math.random(); h.who = r < .1 ? 'gold' : r < .3 ? 'bunny' : 'gob'; h.t = rnd(950, 1350) - prog * 380; h.up = 0; h.bonk = 0; } }
      holes.forEach(function (h) { if (!h.who) return; h.t -= dt; h.up = h.t > 200 ? Math.min(1, h.up + dt / 140) : Math.max(0, h.t / 200); if (h.t <= 0) h.who = null; });
    };
    H.drawBack = function (c, now) {
      grad(c, 0, 24, '#8ad0ff', '#d8f0ff'); DC(c, 96, 8, 5, '#fff0a0'); c.globalAlpha = .3; DC(c, 96, 8, 8, '#fff8c8'); c.globalAlpha = 1;
      for (var x = 0; x < 112; x += .5) R(c, x, 18 + Math.sin(x * .12) * 2, .5, 8, '#5aa858');
      R(c, 0, 24, 112, GH - 24, '#6ab85a'); for (var i = 0; i < 160; i++) R(c, (i * 17.3) % 112, 25 + (i * 7.7) % (GH - 26), .5, 1, i % 2 ? '#4a9a48' : '#8ad870');
      for (var f = 0; f < 112; f += 6) { R(c, f, 22, 1, 7, '#c8a070'); R(c, f + .2, 22, .5, 7, '#e8c090'); } R(c, 0, 24, 112, .8, '#a87a4a'); R(c, 0, 27, 112, .8, '#a87a4a');
      [[6, 30, '#ff5a7a'], [34, 31, '#ffd84a'], [62, 30, '#b46bff'], [90, 31, '#ff8a3a'], [104, 60, '#ff5a7a'], [100, 84, '#ffd84a']].forEach(function (fl) { R(c, fl[0], fl[1], .5, 3, '#3a8a38'); DC(c, fl[0] + .25, fl[1], 1.2, fl[2]); R(c, fl[0], fl[1] - .3, .6, .6, '#ffffff'); });
      for (var b = 0; b < 3; b++) { var bx = (b * 40 + now / 50) % 130 - 10, by = 14 + Math.sin(now / 300 + b) * 3, w = Math.floor(now / 120 + b) % 2; R(c, bx - 1, by - w * .5, 1, 1, '#ffd84a'); R(c, bx + .5, by - w * .5, 1, 1, '#ffd84a'); }
      holes.forEach(function (h) { EL(c, h.x, h.y + 1, 10, 4, '#7a5a34'); EL(c, h.x, h.y, 8, 3, '#2a1a10'); EL(c, h.x, h.y - .5, 7, 2, '#1a0e08'); });
    };
    H.drawMid = function (c, now) {
      holes.forEach(function (h) {
        if (!h.who) return; var lift = h.up * 11, y = h.y - lift, sq = h.bonk ? .6 : 1;
        c.save(); c.beginPath(); c.rect(h.x - 12, h.y - 30, 24, 30); c.clip();
        if (h.who === 'bunny') { EL(c, h.x, y, 4.5, 4 * sq, '#f4f0f0'); R(c, h.x - 2.5, y - 8 * sq, 1.5, 5 * sq, '#f4f0f0'); R(c, h.x + 1, y - 8 * sq, 1.5, 5 * sq, '#f4f0f0'); R(c, h.x - 2.2, y - 7, .8, 3.5 * sq, '#ffb0c0'); R(c, h.x + 1.3, y - 7, .8, 3.5 * sq, '#ffb0c0'); R(c, h.x - 2, y - 1, 1, 1, '#1a1a2a'); R(c, h.x + 1, y - 1, 1, 1, '#1a1a2a'); R(c, h.x - .5, y + .5, 1, .6, '#ff8aa0'); }
        else {
          var col = h.who === 'gold' ? '#ffd040' : '#7ac04a', colD = h.who === 'gold' ? '#c89a20' : '#4a8a2e';
          EL(c, h.x, y + 1, 5, 5 * sq, col); EL(c, h.x - 1, y, 3.5, 3 * sq, h.who === 'gold' ? '#ffe880' : '#94d460');
          LN(c, h.x - 4, y - 1, h.x - 8, y - 4, col, 1.2); LN(c, h.x + 4, y - 1, h.x + 8, y - 4, col, 1.2);
          if (h.bonk) { LN(c, h.x - 2.5, y - 1.5, h.x - .5, y + .5, '#1a1a1a'); LN(c, h.x - .5, y - 1.5, h.x - 2.5, y + .5, '#1a1a1a'); LN(c, h.x + .5, y - 1.5, h.x + 2.5, y + .5, '#1a1a1a'); LN(c, h.x + 2.5, y - 1.5, h.x + .5, y + .5, '#1a1a1a'); }
          else { R(c, h.x - 2.5, y - 1.5, 1.6, 1.6, '#ffe23a'); R(c, h.x + 1, y - 1.5, 1.6, 1.6, '#ffe23a'); R(c, h.x - 2, y - 1, .6, .8, '#1a1a1a'); R(c, h.x + 1.5, y - 1, .6, .8, '#1a1a1a'); }
          R(c, h.x - 1.5, y + 2, 3, .6, '#2a1a1a'); R(c, h.x - 1, y + 2.4, .5, .6, '#ffffff'); R(c, h.x + .6, y + 2.4, .5, .6, '#ffffff'); R(c, h.x - 4.5, y + 4, 9, 2, colD);
          if (h.who === 'gold') { R(c, h.x - 3, y - 6, 6, 1.5, '#ffd84a'); for (var k = 0; k < 3; k++) R(c, h.x - 3 + k * 2.5, y - 7.5, 1, 1.5, '#ffd84a'); R(c, h.x - .5, y - 5.8, 1, 1, '#ff3a5a'); }
          if (h.bonk) { for (var k2 = 0; k2 < 3; k2++) { var a = now / 150 + k2 * 2.1; star5(c, h.x + Math.cos(a) * 5, y - 6 + Math.sin(a) * 1.5, 1, '#ffd84a'); } }
        }
        c.restore();
        EL(c, h.x, h.y + 1.5, 9, 1.6, '#8a6a3a'); EL(c, h.x, h.y + 1, 8, .8, '#a8804a');
      });
    };
    H.drawFront = function (c, now) {
      var a = swing ? -1.2 : .4, hx = st.x - 3, hy = st.y - 14; LN(c, hx, hy, hx + Math.sin(a) * -9, hy - Math.cos(a) * 9, '#8a5a30', 1);
      var mx = hx + Math.sin(a) * -9, my = hy - Math.cos(a) * 9; R(c, mx - 3, my - 2, 6, 4, '#a87a4a'); R(c, mx - 3, my - 2, 6, 1, '#c8986a'); R(c, mx - 3.2, my - 2, 1, 4, '#7a5430'); R(c, mx + 2.2, my - 2, 1, 4, '#7a5430');
    };
  };

  /* =================================================================== Archery Range */
  GAMES.archery = function (E) {
    var st = E.st, H = E.H, GH = E.GH, cv = E.cv, ui = E.ui, arrows = 5, score = 0, flying = null, stuck = [], wind = 0, tgt = { x: 92, y: 38 }, t0 = performance.now(), bulls = 0, msgT = 0, msg = '';
    st.x = 12; st.y = GH - 6; st.dir = 1; st.pose = { eyes: 'open', mouth: 'smile', armF: 3, weapon: false };
    var BX = function () { return st.x + 5; }, BY = function () { return st.y - 13; };   /* the bow is held at chest height */
    var newWind = function () { wind = Math.round(rnd(-3, 3) * 2) / 2; };
    newWind();
    ui.innerHTML = '<button class="btn gold g3big holdbtn" id="abtn">🏹 SHOOT</button><div class="muted" style="text-align:center;margin-top:8px">The arrow flies straight, but the wind pushes it up or down. Shoot when the target lines up, plus the wind. Gold center = 10!</div>';
    var upd = function () { E.hud('🏹 Arrows ' + arrows, '⭐ ' + score, '💨 Wind ' + (wind === 0 ? 'calm' : (wind > 0 ? '⬇ ' : '⬆ ') + Math.abs(wind))); }; upd();
    function shoot() { if (flying || arrows <= 0 || !E.alive()) return; W.audio.init(); arrows--; flying = { x: BX() + 6, y: BY(), t: 0, sy: 36, x0: BX() + 6, y0: BY() }; W.audio.play('swing'); st.pose = { eyes: 'open', mouth: 'o', armF: 3, weapon: false }; upd(); }
    q('#abtn', ui).onclick = shoot; cv.addEventListener('pointerdown', shoot);
    H.update = function (dt, now) {
      var k = (now - t0) / 1000; tgt.y = 38 + Math.sin(k * 1.6) * 16 + Math.sin(k * .7) * 4;
      if (msgT) msgT = Math.max(0, msgT - dt);
      if (flying) {
        flying.t += dt; var f = Math.min(1, flying.t / 520); flying.x = flying.x0 + (tgt.x - flying.x0) * f; flying.y = flying.y0 + (flying.sy - flying.y0) * f + wind * 2.4 * f * f - Math.sin(f * Math.PI) * 5; flying.a = Math.atan2((flying.sy - flying.y0) + wind * 4.8 * f - Math.cos(f * Math.PI) * 5 * Math.PI, tgt.x - flying.x0);
        if (f >= 1) {
          var d = Math.abs(flying.y - tgt.y), pts = d < 1.6 ? 10 : d < 3.6 ? 7 : d < 5.8 ? 4 : d < 8.2 ? 1 : 0;
          score += pts; if (pts === 10) { bulls++; if (bulls >= 3) W.G.totals.bull3 = 1; }
          msg = pts === 10 ? 'BULLSEYE! +10' : pts ? '+' + pts : 'Miss!'; msgT = 1100;
          if (pts) { stuck.push({ dy: flying.y - tgt.y }); W.audio.play(pts === 10 ? 'level' : 'hit'); for (var i = 0; i < (pts === 10 ? 10 : 4); i++) E.sp(pts === 10 ? 'star' : 'sparkle', tgt.x, flying.y, { vx: rnd(-16, 16), vy: rnd(-16, -2), life: 500 }); }
          else { W.audio.play('wrong'); }
          flying = null; st.pose = { eyes: pts >= 7 ? 'happy' : 'open', mouth: pts ? 'grin' : 'frown', armF: 3, weapon: false }; newWind(); upd();
          if (arrows <= 0) E.later(function () { E.finish(score, 50); }, 900);
        }
      }
    };
    H.drawBack = function (c, now) {
      grad(c, 0, 40, '#6ab8f0', '#d0ecff'); [[24, 10], [80, 6]].forEach(function (cl) { var x = (cl[0] + now / 500) % 130 - 10; EL(c, x, cl[1], 10, 2.5, '#ffffff'); EL(c, x + 3, cl[1] - 1.5, 6, 2, '#ffffff'); });
      for (var x = 0; x < 112; x += .5) { R(c, x, 40 - 8 - 4 * Math.sin(x * .07), .5, 12, '#7aa0c8'); R(c, x, 44 - 5 * Math.sin(x * .05 + 1), .5, 10, '#4a8a5a'); }
      R(c, 0, 48, 112, GH - 48, '#6ab85a'); for (var i = 0; i < 120; i++) R(c, (i * 19.7) % 112, 49 + (i * 5.3) % (GH - 50), .5, .8, i % 2 ? '#4a9a48' : '#8ad870');
      /* lane rope + pennant line */
      for (var p = 0; p < 112; p += 3) R(c, p, 2 + Math.sin(p * .15) * 1.5, 1.5, 2, ['#ff5a7a', '#ffd84a', '#4aa8ff', '#4cd37b'][(p / 3) % 4 | 0]); LN(c, 0, 2, 112, 2, '#6a4a2a', .3);
      /* hay bales */
      [[40, GH - 8], [58, GH - 10], [50, GH - 4]].forEach(function (h) { R(c, h[0] - 5, h[1] - 4, 10, 5, '#e8c060'); for (var k = 0; k < 10; k += 1.5) R(c, h[0] - 5 + k, h[1] - 4, .5, 5, '#c8a040'); R(c, h[0] - 5, h[1] - 2, 10, .5, '#a88030'); });
      /* wind flag on a pole */
      R(c, 70, 18, .8, 30, '#8a8a9a'); var fl = Math.sin(now / 150) * .6, dir = wind === 0 ? 0 : Math.sign(wind);
      for (var j = 0; j < 8; j++) R(c, 70.8 + j, 18 + 1.5 * dir * j / 3 + Math.sin(now / 120 + j) * fl * (Math.abs(wind) > 0 ? 1 : .3), 1, 2.5 - j * .2, j % 2 ? '#ffffff' : '#ff4a4a');
      /* target on its stand */
      R(c, tgt.x - .5, 10, 1, GH - 16, '#7a5a34'); LN(c, tgt.x, GH - 6, tgt.x - 6, GH - 2, '#7a5a34', 1); LN(c, tgt.x, GH - 6, tgt.x + 6, GH - 2, '#7a5a34', 1);
      [[9, '#f4f0e8'], [7.6, '#2a2a3a'], [5.8, '#3a8aff'], [3.8, '#ff3a4a'], [1.8, '#ffd84a']].forEach(function (rg) { EL(c, tgt.x, tgt.y, rg[0] * .45, rg[0], rg[1]); });
      EL(c, tgt.x - .6, tgt.y - 2, .4, 2, 'rgba(255,255,255,.5)');
      stuck.forEach(function (s) { var y = tgt.y + s.dy; R(c, tgt.x - 7, y - .3, 7, .6, '#8a5a30'); R(c, tgt.x - 8, y - 1, 1.5, 2, '#ff4a4a'); });
    };
    H.drawFront = function (c, now) {
      var bx = BX(), by = BY(), pull = !flying && arrows > 0 ? 2.5 : 0;
      /* aim guide: the height arrows fly toward (before the wind pushes them) */
      c.globalAlpha = .35; for (var gx = tgt.x - 16; gx < tgt.x - 5; gx += 2) R(c, gx, 35.8, 1, .4, '#ffffff'); c.globalAlpha = 1;
      /* bow: curved limb, leather grip, string pulled back while an arrow is nocked */
      for (var j = -7; j <= 7; j += .5) { var bend = Math.cos(j / 7 * 1.25) * 3; R(c, bx + bend - .4, by + j, .9, .6, Math.abs(j) < 1.5 ? '#4a2c14' : '#8a5a30'); R(c, bx + bend - .4, by + j, .4, .6, '#c08a50'); }
      R(c, bx + .6, by - 7.4, 1, 1, '#d8a840'); R(c, bx + .6, by + 6.8, 1, 1, '#d8a840');
      LN(c, bx - .2, by - 7, bx - .2 - pull, by, '#f4ecd8', .35); LN(c, bx - .2 - pull, by, bx - .2, by + 7, '#f4ecd8', .35);
      if (!flying && arrows > 0) { R(c, bx - pull - .5, by - .3, 10 + pull, .6, '#8a5a30'); R(c, bx + 9.5, by - .7, 1.8, 1.4, '#c8c8d0'); R(c, bx - pull - 1.5, by - 1, 1.6, .7, '#ff4a4a'); R(c, bx - pull - 1.5, by + .3, 1.6, .7, '#ff4a4a'); }
      if (flying) { var ca = Math.cos(flying.a || 0), sa = Math.sin(flying.a || 0); LN(c, flying.x - ca * 9, flying.y - sa * 9, flying.x, flying.y, '#8a5a30', .6); R(c, flying.x - .2, flying.y - .6, 1.8, 1.2, '#c8c8d0'); R(c, flying.x - ca * 9.5 - .8, flying.y - sa * 9.5 - .8, 1.6, .7, '#ff4a4a'); R(c, flying.x - ca * 9.5 - .8, flying.y - sa * 9.5 + .3, 1.6, .7, '#ff4a4a'); }
      if (msgT) { c.globalAlpha = Math.min(1, msgT / 300); c.font = 'bold 6px monospace'; c.textAlign = 'center'; c.fillStyle = '#1a1028'; c.fillText(msg, 57.5, 12.5); c.fillStyle = msg.indexOf('BULL') === 0 ? '#ffd84a' : '#ffffff'; c.fillText(msg, 57, 12); c.globalAlpha = 1; }
    };
  };

  /* =================================================================== Rune Echo */
  GAMES.runes = function (E) {
    var st = E.st, H = E.H, GH = E.GH, cv = E.cv, ui = E.ui, seq = [], idx = 0, round = 0, phase = 'show', lit = -1, litT = 0, glyph = ['🔥', '💧', '🍃', '⭐'];
    var COLS = [['#ff6a7a', '#c8304a'], ['#6ab8ff', '#2a6ad8'], ['#6aff9a', '#2aa858'], ['#ffe06a', '#d8a020']], FREQ = [330, 392, 494, 587], STONES = [16, 38, 60, 82];
    st.x = 104; st.y = GH - 6; st.dir = -1; st.pose = { eyes: 'open', mouth: 'smile', weapon: false };
    ui.innerHTML = '<div class="g3runes">' + [0, 1, 2, 3].map(function (i) { return '<button class="btn r' + i + '" data-r="' + i + '">' + glyph[i] + '</button>'; }).join('') + '</div><div class="muted" style="text-align:center;margin-top:8px" id="rmsg">Watch the stones…</div>';
    var rmsg = q('#rmsg', ui), btns = Array.prototype.slice.call(ui.querySelectorAll('[data-r]'));
    var upd = function () { E.hud('🔮 Round ' + Math.max(1, round), 'Best possible: 12', ''); };
    function light(i, ms) { lit = i; litT = ms; tone(FREQ[i], ms / 1000 * .8, 'triangle', .1); btns.forEach(function (b, k) { b.classList.toggle('lit', k === i); }); }
    function next() { round++; if (round > 12) { E.finish(12, 12); return; } seq.push(rint(0, 3)); upd(); phase = 'show'; rmsg.textContent = 'Watch the stones…'; st.pose = { eyes: 'open', mouth: 'o', weapon: false }; var gap = Math.max(300, 620 - round * 25); seq.forEach(function (s, k) { E.later(function () { light(s, gap * .7); }, 500 + k * gap); }); E.later(function () { phase = 'input'; idx = 0; rmsg.textContent = 'Your turn! Repeat the ' + seq.length + '-rune pattern.'; st.pose = { eyes: 'open', mouth: 'smile', weapon: false }; }, 500 + seq.length * gap); }
    function press(i) {
      if (phase !== 'input' || !E.alive()) return; W.audio.init(); light(i, 260);
      if (i !== seq[idx]) { phase = 'over'; W.audio.play('wrong'); rmsg.textContent = 'Oops! That was ' + glyph[seq[idx]] + '. You reached round ' + round + '.'; st.pose = { eyes: 'sad', mouth: 'frown', weapon: false }; E.later(function () { E.finish(round - 1, 12); }, 1200); return; }
      idx++; if (idx >= seq.length) { phase = 'wait'; W.audio.play('good'); for (var k = 0; k < 6; k++) E.sp('sparkle', STONES[i], 40, { vx: rnd(-12, 12), vy: rnd(-14, -4), life: 500 }); st.pose = { eyes: 'happy', mouth: 'grin', armF: 2, armB: 2, weapon: false }; E.later(next, 700); }
    }
    btns.forEach(function (b) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); press(+b.dataset.r); }); });
    cv.addEventListener('pointerdown', function (e) { var p = E.gp(e); STONES.forEach(function (x, i) { if (Math.abs(p.x - x) < 8 && p.y > 24 && p.y < 62) press(i); }); });
    H.update = function (dt) { if (litT > 0) { litT -= dt; if (litT <= 0) { lit = -1; btns.forEach(function (b) { b.classList.remove('lit'); }); } } };
    E.later(next, 300);
    H.drawBack = function (c, now) {
      grad(c, 0, GH, '#1a1438', '#3a2a5a');
      for (var i = 0; i < 40; i++) R(c, (i * 29.3) % 112, (i * 11.7) % 30, .5, .5, Math.sin(now / 400 + i) > .5 ? '#ffffff' : '#8a8ab8');
      DC(c, 20, 10, 4, '#e8e8d8');
      for (var x = 0; x < 112; x += .5) R(c, x, 34 - 6 * Math.abs(Math.sin(x * .06)), .5, 10, '#2a2448');
      R(c, 0, 44, 112, GH - 44, '#2a3a2a'); for (var k = 0; k < 80; k++) R(c, (k * 13.7) % 112, 45 + (k * 3.3) % (GH - 46), .5, .8, k % 2 ? '#3a5a3a' : '#1a2a1a');
      EL(c, 49, 60, 46, 7, '#3a3448'); EL(c, 49, 59.5, 44, 6, '#4a4458'); for (var r = 0; r < 12; r++) { var a = r / 12 * 6.283; EL(c, 49 + Math.cos(a) * 40, 60 + Math.sin(a) * 5.5, 1.5, .8, '#5a5468'); }
      c.globalAlpha = .25 + .1 * Math.sin(now / 700); for (var r2 = 0; r2 < 24; r2++) { var a2 = r2 / 24 * 6.283 + now / 4000; R(c, 49 + Math.cos(a2) * 30, 60 + Math.sin(a2) * 4, .8, .5, '#8a6aff'); } c.globalAlpha = 1;
      /* the four standing stones */
      STONES.forEach(function (x, i) {
        var on = lit === i, base = on ? COLS[i][0] : '#6a6478', dark = on ? COLS[i][1] : '#4a4458';
        for (var j = 0; j < 30; j++) { var w = 9 - Math.max(0, (6 - j)) * .7; R(c, x - w / 2, 28 + j, w, 1, j % 7 === 3 ? dark : base); R(c, x + w / 2 - 1.5, 28 + j, 1.5, 1, dark); }
        EL(c, x, 28.5, 3.5, 1.5, base); R(c, x - 4.5, 58, 9, 1.5, '#3a3448');
        var gc = on ? '#ffffff' : '#2a2438', gy = 42;
        if (i === 0) { LN(c, x, gy - 5, x, gy + 5, gc, .8); LN(c, x, gy - 3, x + 3, gy - 5, gc, .8); LN(c, x, gy, x + 3, gy - 2, gc, .8); }
        else if (i === 1) { LN(c, x - 2, gy - 5, x - 2, gy + 5, gc, .8); LN(c, x - 2, gy - 5, x + 2, gy - 2, gc, .8); LN(c, x + 2, gy - 2, x - 2, gy, gc, .8); LN(c, x - 2, gy, x + 2, gy + 5, gc, .8); }
        else if (i === 2) { LN(c, x, gy - 5, x, gy + 5, gc, .8); LN(c, x, gy - 1, x - 3, gy - 5, gc, .8); LN(c, x, gy - 1, x + 3, gy - 5, gc, .8); }
        else { LN(c, x, gy - 5, x - 3, gy - 1, gc, .8); LN(c, x, gy - 5, x + 3, gy - 1, gc, .8); LN(c, x - 3, gy - 1, x, gy + 2, gc, .8); LN(c, x + 3, gy - 1, x, gy + 2, gc, .8); LN(c, x, gy + 2, x - 3, gy + 5, gc, .8); LN(c, x, gy + 2, x + 3, gy + 5, gc, .8); }
        if (on) { c.globalAlpha = .35; DC(c, x, 42, 12, COLS[i][0]); c.globalAlpha = 1; for (var s = 0; s < 3; s++) R(c, x - 4 + s * 4, 26 - ((now / 30 + s * 5) % 10), .5, .5, '#ffffff'); }
      });
      for (var m = 0; m < 6; m++) { var ph = ((now / 5000) + m / 6) % 1; c.globalAlpha = Math.sin(ph * Math.PI) * .7; R(c, 6 + m * 18, 62 - ph * 40, .5, .5, '#c8a8ff'); c.globalAlpha = 1; }
    };
  };

  /* =================================================================== Lava Leap */
  GAMES.leap = function (E) {
    var st = E.st, H = E.H, GH = E.GH, cv = E.cv, ui = E.ui, GROUND = GH - 14, obs = [], gems = [], v = 34, vy = 0, jumpY = 0, cleared = 0, bonus = 0, hearts = 2, inv = 0, dist = 0, spawnD = 40, scroll = 0, over = false, embers = [];
    for (var i = 0; i < 24; i++) embers.push({ x: Math.random() * 112, y: Math.random() * GH, v: rnd(4, 10) });
    st.x = 24; st.y = GROUND; st.dir = 1;
    ui.innerHTML = '<button class="btn gold g3big holdbtn" id="jbtn">⬆ JUMP</button><div class="muted" style="text-align:center;margin-top:8px">Tap to jump over lava pits and rocks. Grab the 💎 gems! Clear 30 obstacles to win.</div>';
    var upd = function () { E.hud('🔥 Cleared ' + cleared + '/30', '💎 ' + bonus, '❤️'.repeat(hearts) + '🖤'.repeat(2 - hearts)); }; upd();
    function jump() { if (over) return; W.audio.init(); if (jumpY >= -0.01) { vy = -82; W.audio.play('boing'); } }
    q('#jbtn', ui).addEventListener('pointerdown', function (e) { e.preventDefault(); jump(); }); cv.addEventListener('pointerdown', jump);
    function end() { over = true; E.finish(Math.min(30, cleared + bonus), 30); }
    H.update = function (dt, now) {
      if (over) return; var s = dt / 1000; v = 34 + Math.min(36, cleared * 1.3); dist += v * s; scroll += v * s;
      vy += 260 * s; jumpY = Math.min(0, jumpY + vy * s); if (jumpY >= 0) { vy = 0; jumpY = 0; }
      st.dy = jumpY; inv = Math.max(0, inv - dt);
      st.pose = jumpY < -1 ? { eyes: 'wide', mouth: 'grin', armF: 2, armB: 2, legs: 1 } : { eyes: inv ? 'dizzy' : 'open', mouth: 'grin', legs: Math.floor(now / 110) % 2 ? 1 : 2, armF: Math.floor(now / 110) % 2 ? 0 : 6, armB: Math.floor(now / 110) % 2 ? 6 : 0, bob: Math.floor(now / 110) % 2 ? -1 : 0 };
      if (dist >= spawnD) { dist = 0; spawnD = rnd(36, 58) - Math.min(10, cleared * .3); var pit = Math.random() < .5; obs.push(pit ? { k: 'pit', x: 118, w: rnd(8, 13) } : { k: 'rock', x: 118, w: rnd(5, 8), h: rnd(5, 8) }); if (Math.random() < .35) gems.push({ x: 118 + rnd(14, 26), y: GROUND - rnd(12, 20) }); }
      obs.forEach(function (o) { o.x -= v * s; }); gems.forEach(function (g) { g.x -= v * s; });
      for (var i = obs.length - 1; i >= 0; i--) {
        var o = obs[i], feet = -jumpY;
        if (!o.hit && st.x + 2 > o.x && st.x - 2 < o.x + o.w) {
          if ((o.k === 'rock' && feet < o.h - .5) || (o.k === 'pit' && feet < .6 && st.x > o.x + 1.5 && st.x < o.x + o.w - 1.5)) {
            if (!inv) { o.hit = 1; hearts--; inv = 1100; W.audio.play('hurt'); E.sp('puff', st.x, GROUND - 4, { vy: -8, life: 500 }); if (o.k === 'pit') { vy = -60; } upd(); if (hearts <= 0) { end(); return; } }
          }
        }
        if (!o.passed && o.x + o.w < st.x - 3) { o.passed = 1; if (!o.hit) { cleared++; W.audio.play('tap'); upd(); if (cleared >= 30) { end(); return; } } }
        if (o.x + o.w < -10) obs.splice(i, 1);
      }
      for (var j = gems.length - 1; j >= 0; j--) { var g = gems[j]; if (Math.abs(g.x - st.x) < 4 && Math.abs(g.y - (st.y + jumpY - 8)) < 7) { gems.splice(j, 1); bonus++; W.audio.play('coin'); for (var k = 0; k < 5; k++) E.sp('sparkle', g.x, g.y, { vx: rnd(-12, 12), vy: rnd(-12, -2), life: 400, col: '#7aeaff' }); upd(); } else if (g.x < -6) gems.splice(j, 1); }
      embers.forEach(function (e) { e.y -= e.v * s; e.x -= v * s * .2; if (e.y < -2 || e.x < -2) { e.y = GH + rnd(0, 6); e.x = rnd(0, 120); } });
    };
    H.drawBack = function (c, now) {
      grad(c, 0, GH - 14, '#2a0a14', '#a8301a');
      /* volcano erupting far away */
      var vx = 80; for (var j = 0; j < 34; j++) { var w = 6 + j * 1.6; R(c, vx - w / 2, 22 + j, w, 1, j % 4 ? '#3a1a1a' : '#4a2420'); }
      for (var k = 0; k < 4; k++) LN(c, vx - 1 + k * .6, 23, vx - 6 + k * 3, 56, '#ff6a2a', .5);
      for (var p = 0; p < 10; p++) { var ph = ((now / 1200) + p / 10) % 1; c.globalAlpha = 1 - ph; DC(c, vx + Math.sin(p * 2.1) * ph * 14, 22 - Math.sin(ph * Math.PI) * 14 + ph * 6, 1.2, ph < .4 ? '#ffd84a' : '#ff5a2a'); c.globalAlpha = 1; }
      c.globalAlpha = .25; DC(c, vx, 20, 10, '#ff8a3a'); c.globalAlpha = 1;
      for (var x = 0; x < 112; x += .5) { var xx = x + scroll * .3, h = 10 + 5 * Math.sin(xx * .07) + 3 * Math.sin(xx * .19); R(c, x, GH - 14 - h, .5, h, '#3a1414'); }
      /* ground + lava under it */
      R(c, 0, GROUND, 112, GH - GROUND, '#ff5a1a'); for (var y = GROUND + 4; y < GH; y += .5) R(c, 0, y, 112, .5, mix('#ff8a2a', '#c8300a', (y - GROUND) / 14));
      var seg = [], x0 = -2; obs.filter(function (o) { return o.k === 'pit'; }).sort(function (a, b) { return a.x - b.x; }).forEach(function (o) { seg.push([x0, o.x]); x0 = o.x + o.w; }); seg.push([x0, 120]);
      seg.forEach(function (sg) { if (sg[1] <= sg[0]) return; R(c, sg[0], GROUND, sg[1] - sg[0], 5, '#3a2a2a'); R(c, sg[0], GROUND, sg[1] - sg[0], .8, '#6a4a3a'); for (var q2 = Math.ceil((sg[0] + scroll) / 7) * 7 - scroll; q2 < sg[1]; q2 += 7) R(c, q2, GROUND + 1.5, .5, 2.5, '#ff6a2a'); R(c, sg[0], GROUND + 4.5, sg[1] - sg[0], .5, '#1a1010'); });
      obs.forEach(function (o) { if (o.k !== 'pit') return; for (var b = 0; b < 3; b++) { var bx = o.x + (b + .5) * o.w / 3, bp = ((now / 600) + b * .3 + o.x) % 1; DC(c, bx, GROUND + 2 - bp * 3, .6 + bp, '#ffd84a'); } c.globalAlpha = .3 + .1 * Math.sin(now / 200); R(c, o.x, GROUND - 6, o.w, 6, '#ff8a3a'); c.globalAlpha = 1; });
    };
    H.drawMid = function (c, now) {
      obs.forEach(function (o) { if (o.k !== 'rock') return; for (var j = 0; j < o.h; j += .5) { var w = o.w * (1 - Math.pow(j / o.h, 2) * .5); R(c, o.x + (o.w - w) / 2, GROUND - j, w, .5, j > o.h * .7 ? '#7a6a6a' : '#5a4a4a'); } R(c, o.x + o.w * .3, GROUND - o.h + 1, 1, 1, '#9a8a8a'); R(c, o.x + o.w * .6, GROUND - o.h * .5, .5, o.h * .4, '#ff6a2a'); });
      gems.forEach(function (g) { var b = Math.sin(now / 200 + g.x) * 1; R(c, g.x - 1.5, g.y + b - 1, 3, 2, '#3ac8ff'); R(c, g.x - 1, g.y + b + 1, 2, 1, '#2a8ad8'); R(c, g.x - .5, g.y + b + 2, 1, .5, '#2a8ad8'); R(c, g.x - 1, g.y + b - 1, 1, .6, '#ffffff'); c.globalAlpha = .3; DC(c, g.x, g.y + b, 3, '#7aeaff'); c.globalAlpha = 1; });
      if (inv && Math.floor(now / 100) % 2) st.hidden = true; else st.hidden = false;
    };
    H.drawFront = function (c, now) { embers.forEach(function (e, i) { c.globalAlpha = .7; R(c, e.x, e.y, .5, .5, i % 3 ? '#ff8a2a' : '#ffd84a'); c.globalAlpha = 1; }); };
  };
})();
