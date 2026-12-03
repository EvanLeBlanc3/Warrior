/* Warrior — 2-care.js
   Sleep while away, 8 more mini-games, the day-by-day journal, the stat box and sleepy songs.
   Contains, in load order: energyfix.js, games2.js, journal.js, statbox.js, sleepy.js.
   Each section starts with a ===== FILE: name.js ===== marker so things are easy to find.
   One section failing no longer stops the rest of this file. */
'use strict';

/* ===================================== FILE: energyfix.js ===================================== */
try {
/* Warrior — Energy / sleep fix
   Problem: when iPhone reloads the app (common overnight), the startup code reset the "last seen" clock to NOW
   before working out how long you were away, so the whole night was discarded and Energy never recovered.
   Fixes here:
   1. Remember the real last-seen time across a relaunch and replay the time away.
   2. Replay the time away in 15-minute slices, honoring sleep (manual or bedtime) and refilling Energy.
   3. Sleeping restores Energy a bit faster (about 19 per hour) so a full night always tops it up.
   4. Wake-up rules: a sleeping Warrior wakes up rested, not half-charged.
   5. Journal notes for bedtime / wake-up / "slept while you were away".
   Loads after ui.js. Needs no DOM. */
(function () {
  'use strict';
  if (!window.W || !W.Game) return;
  var Game = W.Game, BASE = ['hunger', 'thirst', 'fun', 'energy', 'hygiene'];
  var clamp = W.clamp || function (v, a, b) { return Math.max(a == null ? 0 : a, Math.min(b == null ? 100 : b, v)); };

  /* ---------- 1. remember the real last-seen time across a relaunch ---------- */
  var savedLast = null, restored = false;
  var origLoad = Game.load;
  Game.load = function () {
    var r = origLoad.apply(this, arguments), G = W.G;
    restored = false; savedLast = null;
    if (G && G.stage === 'alive' && !G.needsName && typeof G.lastTick === 'number') savedLast = G.lastTick;
    return r;
  };
  var origTick = Game.tick;
  Game.tick = function (now) {
    var G = W.G;
    if (!restored && G && G.stage === 'alive' && !G.needsName) {
      restored = true;
      /* the app has just started and already stamped lastTick = now; put the real value back so the time away is counted */
      if (savedLast && now - savedLast > 120000 && savedLast < G.lastTick && now - G.lastTick < 20000) G.lastTick = savedLast;
      var res = origTick.apply(this, arguments);
      oneTimeRescue(now);
      return res;
    }
    return origTick.apply(this, arguments);
  };

  /* ---------- 3. sleeping refills Energy a little faster ---------- */
  var origAdvance = Game.advance;
  Game.advance = function (dt) {
    var G = W.G, asleep = !!(G && G.sleeping && !G.ko);
    var r = origAdvance.apply(this, arguments);
    if (asleep && !G.ko) G.stats.energy = clamp(G.stats.energy + 4 * dt / 3600);
    return r;
  };

  /* ---------- 4. bedtime / wake-up rules ---------- */
  var isNight = function (hr) { return hr >= 22 || hr < 7; };
  Game.autoSleepCheck = function () {
    var G = W.G; if (!G || G.ko) return;
    var hr = new Date().getHours(), night = isNight(hr), bed = G.settings && G.settings.bedtime !== false, E = G.stats.energy;
    if (bed && !G.sleeping && night && E < 70 && !G.manualWake) this.sleep(true);
    if (G.sleeping) {
      var auto = !!G.autoSleep && bed;
      if (auto) { if (!night && E >= 60) this.wake(true); }          /* bedtime sleep: up in the morning once rested */
      else if (E >= 99.9) this.wake(true);                            /* nap: up when fully charged */
    }
    if (!night) G.manualWake = false;
  };

  /* ---------- 2. replay the time away, slice by slice ---------- */
  Game.catchUp = function (now, dt) {
    var G = W.G, S = G.stats, self = this, before = {};
    BASE.concat(['health']).forEach(function (k) { before[k] = S[k]; });
    if (dt > 900) G.pending.push({ type: 'away', mins: Math.round(dt / 60) });
    if (G.ko && before.health <= 0) return;                         /* knocked out when you left: stays knocked out */
    var STEP = 900, span = Math.min(dt, 48 * 3600), t = now - span * 1000;
    var bed = !(G.settings && G.settings.bedtime === false);
    var sleeping = !!G.sleeping, auto = !!G.autoSleep && bed, awakeLeft = 10 * 3600, sleptSec = 0, e0 = S.energy;
    while (t < now - 500) {
      var sec = Math.min(STEP, (now - t) / 1000), hr = new Date(t).getHours(), night = isNight(hr);
      if (!sleeping && bed && night && S.energy < 70) { sleeping = true; auto = true; }
      if (sleeping) { if (auto) { if (!night && S.energy >= 60) sleeping = false; } else if (S.energy >= 99.9) sleeping = false; }
      G.ko = false; G.sleeping = sleeping;
      if (sleeping) { self.advance(sec, true); sleptSec += sec; }
      else if (awakeLeft > 0) { self.advance(Math.min(sec, awakeLeft), true); awakeLeft -= sec; }
      if (S.health < 12) S.health = 12;                          /* never reaches 0 while you are away (so no knock-out notes) */
      t += sec * 1000;
    }
    G.sleeping = sleeping; G.autoSleep = sleeping ? auto : false;
    if (G.ko) { G.ko = false; S.health = Math.max(S.health, 25); }
    BASE.forEach(function (k) { S[k] = Math.max(S[k], Math.min(before[k], 12)); });   /* gentle: never drained to nothing while away */
    S.health = Math.max(S.health, Math.min(before.health, 40));
    if (sleptSec >= 1800) {
      var hrs = Math.round(sleptSec / 360) / 10, from = Math.round(e0), to = Math.round(S.energy);
      G.lastSleepReport = { at: now, hours: hrs, from: from, to: to };
      self.log('care', '😴 ' + G.name + ' slept about ' + hrs + ' h while you were away. Energy ' + from + ' → ' + to + '.');
      setTimeout(function () { try { W.bus.emit('toast', '😴 Slept ' + hrs + ' h · Energy ' + from + ' → ' + to); } catch (e) { } }, 2200);
    }
  };

  /* ---------- 5. journal notes when bedtime starts / ends ---------- */
  var origSleep = Game.sleep, origWake = Game.wake;
  Game.sleep = function (auto) {
    var G = W.G, was = !!(G && G.sleeping), r = origSleep.apply(this, arguments);
    if (G && !was && G.sleeping && !G.autoSleep && !G.ko && G.settings && G.settings.bedtime !== false && isNight(new Date().getHours())) G.autoSleep = true;   /* put to bed at night = sleeps through to morning */
    if (G && !was && G.sleeping) this.log('care', '🌙 ' + G.name + ' ' + (auto ? 'went to bed' : 'lay down for a nap') + ' (energy ' + Math.round(G.stats.energy) + ').');
    return r;
  };
  Game.wake = function (auto) {
    var G = W.G, was = !!(G && G.sleeping), r = origWake.apply(this, arguments);
    if (G && was && !G.sleeping) this.log('care', '☀️ ' + G.name + ' woke up' + (auto ? ' rested' : '') + ' (energy ' + Math.round(G.stats.energy) + ').');
    return r;
  };

  /* ---------- one-time rescue for a Warrior stuck at very low energy because of the old bug ---------- */
  function oneTimeRescue(now) {
    var G = W.G; if (!G) return; G.fixes = G.fixes || {};
    if (G.fixes.energyV4) return; G.fixes.energyV4 = true;
    var hr = new Date(now).getHours();
    if (G.stats.energy < 25 && !G.sleeping && !isNight(hr)) {
      G.stats.energy = 80;
      Game.log('care', '⚡ ' + G.name + ' got a proper rest after the update (energy restored).');
      setTimeout(function () { try { W.bus.emit('toast', '⚡ Energy restored after the update'); } catch (e) { } }, 2600);
    }
  }
})();
} catch (e) { console.error("Warrior: energyfix.js failed to start", e); }

/* ===================================== FILE: games2.js ===================================== */
try {
/* Warrior — 8 more mini-games for the Play menu
   Castle Stack, Boulder Dodge, Tug of War, Tightrope, Merchant Math, Dungeon Tic-Tac-Toe, Higher or Lower, Potion Pour.
   They register themselves into W.MG.GAMES, so they show up in Play with best scores, rewards, badges and stat gains.
   Loads after ui.js and minigames.js. */
(function () {
  'use strict';
  if (!window.W || !W.MG || !W.Game || !W.MG.GAMES) return;

  var NEW = {
    stack: { name: 'Castle Stack', em: '🧱', tag: 'Timing', desc: 'Drop sliding blocks to build a tower. Perfect drops keep it wide!', max: 15, theme: 'day', h: 90 },
    dodge: { name: 'Boulder Dodge', em: '🪨', tag: 'Reflex', desc: 'Tap a lane to dodge falling boulders and grab the coins.', max: 40, theme: 'cave', h: 84 },
    tug: { name: 'Tug of War', em: '🪢', tag: 'Strength', desc: 'Tap PULL as fast as you can and drag the rival over the line.', max: 15, theme: 'day' },
    rope: { name: 'Tightrope', em: '🎪', tag: 'Balance', desc: 'Lean left and right to stay balanced on the rope. 20 seconds!', max: 20, theme: 'cave', h: 78 },
    math: { name: 'Merchant Math', em: '🧮', tag: 'Brain', desc: 'Quick sums at the market. Faster answers earn bonus points.', max: 16, theme: 'dusk' },
    ttt: { name: 'Dungeon Tic-Tac-Toe', em: '❌', tag: 'Strategy', desc: 'Three rounds against a sneaky dungeon rival. Win 3, draw 1.', max: 9, theme: 'cave' },
    cards: { name: 'Higher or Lower', em: '🃏', tag: 'Luck + Skill', desc: 'Will the next rune card be higher or lower? Build a streak!', max: 13, theme: 'dusk' },
    pour: { name: 'Potion Pour', em: '🧪', tag: 'Precision', desc: 'Hold to pour, let go on the line. Steady hands win.', max: 15, theme: 'cave', h: 84 }
  };
  Object.keys(NEW).forEach(function (k) { W.MG.GAMES[k] = NEW[k]; });

  /* ---------- stat gains for the new games (added to the standard rewards) ---------- */
  var XTRA = {
    stack: { wisdom: 1.2, courage: .6 }, dodge: { courage: 1.6, strength: .4 }, tug: { strength: 2.6, courage: .8 }, rope: { courage: 1.4, wisdom: .8 },
    math: { wisdom: 2.8 }, ttt: { wisdom: 1.8, courage: .4 }, cards: { wisdom: .8, bond: .4 }, pour: { wisdom: 1.2, courage: .4 }
  };
  var PERS = { dodge: { vigor: 1.2 }, tug: { temper: .6 }, rope: { bravery: 1.2 }, math: { curiosity: 1.4 }, ttt: { curiosity: 1 }, stack: { curiosity: .8 } };
  var fg0 = W.Game.finishGame;
  W.Game.finishGame = function (id, score, max) {
    var r = fg0.apply(this, arguments), x = XTRA[id];
    if (x && r && r.out) {
      var ratio = Math.max(0, Math.min(1, score / max)), fx = {};
      Object.keys(x).forEach(function (k) { fx[k] = x[k] * ratio; });
      r.out = r.out.concat(W.Game.applyFx(fx, 1, false));
      if (PERS[id]) { var p = {}; Object.keys(PERS[id]).forEach(function (k) { p[k] = PERS[id][k] * ratio; }); W.Game.shiftPers(p); }
    }
    return r;
  };

  /* ---------- badges for the new games ---------- */
  (function () {
    if (!W.BADGES) return;
    var wins = function (G, id) { return ((G.totals && G.totals.gameWins) || {})[id] || 0; };
    var add = function (id, e, n, d, game) { W.BADGES.push({ cat: 'games', tier: 1, id: id, e: e, n: n, d: d, secret: false, t: function (G) { return wins(G, game) >= 3; }, p: function (G) { return [Math.min(wins(G, game), 3), 3]; } }); };
    add('w_stack', '🏗️', 'Master Builder', 'Win Castle Stack 3 times.', 'stack'); add('w_dodge', '🪨', 'Rock Dancer', 'Win Boulder Dodge 3 times.', 'dodge');
    add('w_tug', '🪢', 'Tug Champion', 'Win Tug of War 3 times.', 'tug'); add('w_rope', '🎪', 'Tightrope Walker', 'Win Tightrope 3 times.', 'rope');
    add('w_math', '🧮', 'Number Cruncher', 'Win Merchant Math 3 times.', 'math'); add('w_ttt', '❌', 'Dungeon Strategist', 'Win Dungeon Tic-Tac-Toe 3 times.', 'ttt');
    add('w_cards', '🃏', 'Card Shark', 'Win Higher or Lower 3 times.', 'cards'); add('w_pour', '🧪', 'Potion Master', 'Win Potion Pour 3 times.', 'pour');
    var played = function (G) { return Object.keys((G.totals && G.totals.games) || {}); };
    W.BADGES.push({ cat: 'games', tier: 2, id: 'newgames', e: '🎲', n: 'New Game Night', d: 'Play all 8 of the newest mini-games.', secret: false, t: function (G) { var p = played(G); return Object.keys(NEW).every(function (k) { return p.indexOf(k) >= 0; }); }, p: function (G) { var p = played(G); return [Object.keys(NEW).filter(function (k) { return p.indexOf(k) >= 0; }).length, 8]; } });
    W.BADGES.push({ cat: 'games', tier: 2, id: 'plays50', e: '🕹️', n: 'Player One', d: 'Play 50 mini-games in total.', secret: false, t: function (G) { return (G.totals.played || 0) >= 50; }, p: function (G) { return [Math.min(G.totals.played || 0, 50), 50]; } });
  })();

  /* ---------- small helpers ---------- */
  var q = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var rint = function (a, b) { return Math.floor(rnd(a, b + 1)); };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var esc = W.esc || function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function ell(c, cx, cy, rx, ry, col) { c.fillStyle = col; for (var y = -ry; y < ry; y += .5) { var w = rx * Math.sqrt(Math.max(0, 1 - ((y + .25) / ry) * ((y + .25) / ry))) * 2; if (w > 0) c.fillRect(cx - w / 2, cy + y, w, .5); } }
  function rival() { return W.makeDNA(Math.floor(Math.random() * 4e9), Math.random() < .5 ? 'male' : 'female', pick(W.RACE_ORDER), { weapon: pick(W.WEAPONS).id }); }

  var THEMES = {
    day: { sky: ['#6cc6ff', '#8fd6ff', '#b8e8ff'], mt: '#7f9bc4', grass: '#59b24f', grass2: '#6ec762', path: '#cfae74', pathD: '#b8955c', cloud: true },
    dusk: { sky: ['#4a3278', '#b8507a', '#ffb25a'], mt: '#523a78', grass: '#3f7a46', grass2: '#4f9250', path: '#a8825a', pathD: '#8a6644' },
    cave: { sky: ['#160c2c', '#241640', '#33205a'], mt: '#2a1a44', grass: '#2f2540', grass2: '#3a2e50', path: '#5a4a72', pathD: '#46385c', stars: true }
  };
  function bg(ctx, t, GH, theme) {
    var T = THEMES[theme || 'day'], hz = GH - 14;
    ctx.fillStyle = T.sky[0]; ctx.fillRect(0, 0, 112, hz * .45); ctx.fillStyle = T.sky[1]; ctx.fillRect(0, hz * .45, 112, hz * .3); ctx.fillStyle = T.sky[2]; ctx.fillRect(0, hz * .75, 112, hz * .25 + 1);
    if (T.stars) { ctx.fillStyle = '#cfd8ff'; for (var i = 0; i < 26; i++) { if (Math.sin(t / 500 + i * 1.7) > .2) ctx.fillRect((i * 37) % 112, (i * 17) % Math.max(8, hz - 12), .5 + (i % 4 === 0 ? .5 : 0), .5); } }
    ctx.fillStyle = T.mt; for (var x = 0; x < 112; x += .5) { var h = 8 + 6 * Math.sin(x * .09 + 1) + 3 * Math.sin(x * .27); ctx.fillRect(x, hz - h, .5, h + 2); }
    ctx.fillStyle = T.grass; ctx.fillRect(0, hz, 112, 14); ctx.fillStyle = T.grass2; ctx.fillRect(0, hz, 112, 2); ctx.fillStyle = T.path; ctx.fillRect(0, hz + 8, 112, 6); ctx.fillStyle = T.pathD; ctx.fillRect(0, hz + 13, 112, 1);
    ctx.fillStyle = T.grass2; for (var j = 0; j < 40; j++) ctx.fillRect((j * 37) % 112, hz + 3 + (j * 7) % 4, .5, 1.5);
    if (T.cloud) { ctx.fillStyle = '#fff'; var cx = ((t / 400) % 150) - 20; ctx.fillRect(cx, 8, 14, 3); ctx.fillRect(cx + 3, 6, 8, 3); ctx.fillStyle = '#dbe8f4'; ctx.fillRect(cx, 10.5, 14, .5); }
  }

  /* extra styles for the new screens */
  var css = [
    '.ttt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:260px;margin:6px auto}',
    '.tcell{aspect-ratio:1/1;border-radius:14px;border:3px solid var(--line,#4a3489);border-bottom-width:6px;background:linear-gradient(#4a35a0,#2a1c58);font-size:34px;color:var(--ink,#f4ecff)}',
    '.tcell:active{transform:translateY(2px)}.tcell.me{background:linear-gradient(#1e9a52,#136a38);border-color:#7affaa}.tcell.foe{background:linear-gradient(#a82a48,#6a1a2c);border-color:#ff9ab0}.tcell.win{box-shadow:0 0 0 3px var(--gold,#ffcf4a);animation:tw .4s steps(2) infinite}',
    '@keyframes tw{50%{transform:scale(1.06)}}',
    '.mq{text-align:center;font-size:34px;font-weight:900;letter-spacing:2px;color:var(--gold,#ffcf4a);text-shadow:3px 3px 0 #5a2a00;margin:2px 0 8px}',
    '.mans{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mans .btn{padding:18px 0;font-size:22px}',
    '.mans .btn.ok{background:linear-gradient(#35c970,#1e9a52);border-color:#7affaa #7affaa #0e5a2e}.mans .btn.no{background:linear-gradient(#e0476a,#a82a48);border-color:#ff9ab0 #ff9ab0 #5a1228}',
    '.tbar{height:12px;background:#120a28;border:2px solid #0c0620;border-radius:6px;overflow:hidden;margin:0 0 10px}.tbar i{display:block;height:100%;width:100%;background:var(--gold,#ffcf4a)}',
    '.pcs{display:flex;justify-content:center;gap:16px;margin:2px 0 8px}',
    '.pc{width:86px;height:120px;border-radius:12px;background:#f6f0e0;border:3px solid #1d1626;box-shadow:0 4px 0 #0c0620;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#1d1626;font-weight:900;position:relative}',
    '.pc b{font-size:38px;line-height:1}.pc span{font-size:22px;margin-top:2px}.pc.red{color:#c8362c}',
    '.pc.back{background:repeating-linear-gradient(45deg,#4a35a0 0 6px,#35247a 6px 12px);color:#ffd84a;font-size:40px}',
    '.pc.flip{animation:pcf .35s steps(5)}@keyframes pcf{from{transform:rotateY(90deg)}to{transform:none}}',
    '.pc small{position:absolute;left:6px;top:4px;font-size:12px}',
    '.pbtn{height:74px;font-size:20px}.meter-t{position:relative;height:24px;background:#120a28;border:3px solid var(--line,#4a3489);border-radius:10px;overflow:hidden;margin:6px 0 10px}',
    '.meter-t .mk{position:absolute;top:0;bottom:0;width:6px;background:#fff;box-shadow:0 0 8px #fff;left:50%}.meter-t .ctr{position:absolute;left:42%;right:42%;top:0;bottom:0;background:rgba(76,211,123,.55)}',
    '.holdbtn{user-select:none;-webkit-user-select:none;touch-action:none}'
  ].join('\n');
  var sty = document.createElement('style'); sty.textContent = css; document.head.appendChild(sty);

  /* ---------- the shared game shell (same look and flow as the other mini-games) ---------- */
  var cur = null;
  function open(id) {
    var G = W.G; W.audio.init();
    var cfg = NEW[id], GH = cfg.h || 60, root = q('#overlay-root');
    var ov = document.createElement('div'); ov.className = 'overlay';
    ov.innerHTML = '<div class="mg-screen"><div class="row" style="margin-bottom:8px"><button class="btn ghost" id="mg-x">✕ Quit</button><div class="grow"></div><div style="font-weight:900;letter-spacing:2px;color:var(--gold);text-transform:uppercase">' + esc(cfg.name) + '</div></div>'
      + '<canvas class="mg-canvas" id="mg-c" width="224" height="' + GH * 2 + '" style="aspect-ratio:224/' + GH * 2 + '"></canvas><div class="mg-hud"><span id="h1"></span><span id="h2"></span><span id="h3"></span></div><div id="mg-ui"></div></div>';
    root.appendChild(ov);
    var cv = q('#mg-c', ov), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    var ui = q('#mg-ui', ov), st = { x: 40, dir: 1, y: GH - 5, dy: 0, rot: 0, pose: { armF: 0, wAng: 14, eyes: 'open', mouth: 'smile' }, hidden: false };
    var raf = 0, alive = true, timers = [], ints = [], lastT = performance.now(), H = {};
    var later = function (fn, ms) { var t = setTimeout(function () { if (alive) fn(); }, ms); timers.push(t); return t; };
    var every = function (fn, ms) { var t = setInterval(function () { if (alive) fn(); }, ms); ints.push(t); return t; };
    var hud = function (a, b, c) { if (a !== undefined) q('#h1', ov).textContent = a; if (b !== undefined) q('#h2', ov).textContent = b; if (c !== undefined) q('#h3', ov).textContent = c; };
    var gp = function (e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 112, y: (e.clientY - r.top) / r.height * GH }; };
    var sp = function (kind, x, y, o) { var p = { kind: kind, x: x, y: y, life: 600 }; if (o) for (var k in o) p[k] = o[k]; W.Particles.add(p); };
    function loop(now) {
      if (!alive) return; raf = requestAnimationFrame(loop);
      var dt = Math.min(50, now - lastT) * (W.MG.ts || 1); lastT = now;
      ctx.save(); ctx.scale(2, 2); if (!H.ownBg) bg(ctx, now, GH, cfg.theme); if (H.drawBack) H.drawBack(ctx, now); ctx.restore();
      if (H.update) H.update(dt, now);
      W.Particles.update(dt);
      if (H.drawMid) { ctx.save(); ctx.scale(2, 2); H.drawMid(ctx, now); ctx.restore(); }
      if (H.drawRival) H.drawRival(ctx, now);
      if (!st.hidden) {
        var fy = (st.y + (st.dy || 0)) * 2;
        if (st.rot) { ctx.save(); ctx.translate(st.x * 2, fy); ctx.rotate(st.rot); ctx.translate(-st.x * 2, -fy); }
        W.drawWarrior(ctx, G.dna, { x: st.x, y: st.y + (st.dy || 0), dir: st.dir, age: G.age, t: now, pose: st.pose, scars: G.scars, injured: G.injured, sick: G.sick, traits: G.traits, build: G.build, pers: G.pers, path: G.path });
        if (st.rot) ctx.restore();
      }
      W.Particles.draw(ctx, now);
      if (H.drawFront) { ctx.save(); ctx.scale(2, 2); H.drawFront(ctx, now); ctx.restore(); }
    }
    raf = requestAnimationFrame(loop);
    function close() { alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); ints.forEach(clearInterval); W.Particles.clear(); ov.remove(); cur = null; if (W.UI && W.UI.refresh) W.UI.refresh(); }
    q('#mg-x', ov).onclick = function () { W.audio.play('back'); close(); };
    function finish(score, max) {
      score = Math.max(0, Math.min(max, Math.round(score)));
      var before = G.badges.slice(), res = W.Game.finishGame(id, score, max);
      var newB = W.BADGES.filter(function (b) { return G.badges.indexOf(b.id) >= 0 && before.indexOf(b.id) < 0; });
      if (W.UI.dropBadgeToasts) W.UI.dropBadgeToasts(newB.map(function (b) { return b.id; }));
      W.audio.play(res.won ? 'win' : 'lose'); st.pose = res.won ? { armF: 2, armB: 2, eyes: 'happy', mouth: 'grin' } : { eyes: 'sad', mouth: 'frown', headDy: 2 }; st.dy = 0; st.rot = 0;
      H.update = null; H.drawFront = null; H.drawMid = null;
      if (res.won) for (var i = 0; i < 18; i++) later(function () { W.Particles.add({ kind: 'conf', x: rnd(10, 100), y: -2, vy: 20, vx: rnd(-8, 8), g: 25, life: 1600, col: pick(['#ff5a7a', '#ffd84a', '#4cd37b', '#4aa8ff', '#b46bff']) }); }, i * 60);
      hud('', '', '');
      ui.innerHTML = '<div class="card resultcard"><h3>' + (res.perfect ? '💯 Perfect!' : res.won ? 'Nice work!' : 'Good effort!') + '</h3><div class="big" style="font-size:34px;margin:8px 0">' + score + ' / ' + max + '</div>'
        + '<div class="muted">' + (res.newBest ? '🏆 New personal best!' : 'Personal best: ' + (res.best || 0) + '/' + max) + '</div>'
        + '<div class="fxchips" style="justify-content:center">' + W.UI.fxChips(res.out) + '</div>'
        + newB.map(function (b) { return '<div class="card" style="border-color:var(--gold);padding:8px 10px;margin:6px 0;text-align:left">🏅 Badge unlocked: <b>' + esc(b.e + ' ' + b.n) + '</b> <span class="muted">(+' + W.BADGE_TIERS[b.tier].coins + ' coins)</span></div>'; }).join('')
        + '<div class="btns two" style="margin-top:10px"><button class="btn gold" id="mg-again">Play again</button><button class="btn" id="mg-done">Done</button></div></div>';
      q('#mg-again', ui).onclick = function () { W.audio.play('select'); close(); setTimeout(function () { open(id); }, 30); };
      q('#mg-done', ui).onclick = function () { W.audio.play('back'); close(); };
      if (W.UI.hud) W.UI.hud(); W.Game.save();
    }
    var E = { G: G, cv: cv, st: st, ui: ui, hud: hud, later: later, every: every, finish: finish, gp: gp, sp: sp, GH: GH, H: H, alive: function () { return alive; } };
    W.MG.dbg = { id: id }; E.dbg = W.MG.dbg;
    ({ stack: g_stack, dodge: g_dodge, tug: g_tug, rope: g_rope, math: g_math, ttt: g_ttt, cards: g_cards, pour: g_pour })[id](E);
    cur = { close: close, finish: finish, id: id };
  }
  var open0 = W.MG.open;
  W.MG.open = function (id) { if (NEW[id]) return open(id); return open0.apply(this, arguments); };

  /* =================================================================== Castle Stack */
  function g_stack(E) {
    var st = E.st, ui = E.ui, hud = E.hud, H = E.H, GH = E.GH, later = E.later, finish = E.finish;
    var TARGET = 15, BH = 4.5, GROUND = GH - 6, MINX = 24, MAXX = 108;
    var tower = [{ x: 36, w: 38 }], n = 0, over = false, debris = [], streak = 0, t = 0;
    var cur = { x: MINX, w: 38, dir: 1, speed: 32 };
    var COL = [['#c8c4d4', '#eceaf6', '#8a86a0'], ['#d6b88a', '#f2d9ae', '#a8885a'], ['#b8c0d8', '#e0e8fa', '#8a92aa'], ['#cfa4a4', '#f0c6c6', '#9a7070']];
    st.x = 12; st.y = GH - 5; st.dir = 1; st.pose = { eyes: 'open', mouth: 'smile', armF: 1 };
    ui.innerHTML = '<button class="btn gold bigbtn holdbtn" id="s-go">🧱 DROP!</button><div class="muted" style="text-align:center;margin-top:8px">Tap DROP (or the screen) when the block lines up. Perfect drops keep the full width!</div>';
    hud('Blocks 0/' + TARGET, '', '');
    var topY = function (i) { return GROUND - (i + 1) * BH; };
    function drop() {
      if (over) return; W.audio.init();
      var top = tower[tower.length - 1], dx = cur.x - top.x, perfect = Math.abs(dx) <= 1.6, y = topY(tower.length);
      if (perfect) { cur.x = top.x; streak++; }
      else {
        streak = 0; var left = Math.max(cur.x, top.x), right = Math.min(cur.x + cur.w, top.x + top.w), ov = right - left;
        if (ov <= 0.8) { over = true; debris.push({ x: cur.x, w: cur.w, y: y, vy: 0, vx: cur.dir * 12, c: tower.length }); W.audio.play('wrong'); st.pose = { eyes: 'sad', mouth: 'frown', armF: 4 }; hud(undefined, 'Missed!'); later(function () { finish(n, TARGET); }, 1100); return; }
        var cutX = cur.x < top.x ? cur.x : right, cutW = cur.w - ov; debris.push({ x: cutX, w: cutW, y: y, vy: 0, vx: (dx > 0 ? 1 : -1) * 14, c: tower.length });
        cur.x = left; cur.w = ov;
      }
      tower.push({ x: cur.x, w: cur.w }); n++;
      if (perfect) { W.audio.play('coin'); E.sp('sparkle', cur.x + cur.w / 2, y - 2, { life: 500 }); E.sp('star', cur.x + cur.w / 2, y - 6, { vy: -16, life: 600 }); st.pose = { eyes: 'happy', mouth: 'grin', armF: 2, armB: 2 }; }
      else { W.audio.play('hit'); st.pose = { eyes: 'open', mouth: 'smile', armF: 1 }; }
      hud('Blocks ' + n + '/' + TARGET, streak > 1 ? 'Perfect x' + streak + '!' : '', '');
      E.dbg.n = n;
      if (n >= TARGET) { over = true; W.audio.play('win'); later(function () { finish(n, TARGET); }, 1000); return; }
      cur = { x: (n % 2 ? MINX : MAXX - cur.w), w: cur.w, dir: (n % 2 ? 1 : -1), speed: Math.min(80, 32 + n * 3.4) };
    }
    q('#s-go', ui).addEventListener('pointerdown', function (e) { e.preventDefault(); drop(); }); E.cv.addEventListener('pointerdown', drop);
    E.dbg.cur = function () { return cur; }; E.dbg.top = function () { return tower[tower.length - 1]; };
    H.update = function (dt) {
      var s = dt / 1000; t += dt;
      if (!over) { cur.x += cur.dir * cur.speed * s; if (cur.x <= MINX) { cur.x = MINX; cur.dir = 1; } if (cur.x + cur.w >= MAXX) { cur.x = MAXX - cur.w; cur.dir = -1; } }
      debris.forEach(function (d) { d.vy += 260 * s; d.y += d.vy * s; d.x += d.vx * s; }); debris = debris.filter(function (d) { return d.y < GH + 12; });
    };
    function block(c, x, y, w, i, glow) {
      var P = COL[i % COL.length]; c.fillStyle = '#1d1626'; c.fillRect(x - .5, y - .5, w + 1, BH + 1); c.fillStyle = P[0]; c.fillRect(x, y, w, BH); c.fillStyle = P[1]; c.fillRect(x, y, w, 1); c.fillRect(x, y, .5, BH); c.fillStyle = P[2]; c.fillRect(x, y + BH - 1, w, 1); c.fillRect(x + w - 1, y, 1, BH);
      c.fillStyle = P[2]; for (var k = 3 + (i % 2) * 2; k < w - 2; k += 7) c.fillRect(x + k, y + 1.5, .5, 2);
      if (glow) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, y, w, BH); }
    }
    H.drawFront = function (c, now) {
      tower.forEach(function (b, i) { block(c, b.x, topY(i), b.w, i, false); });
      if (!over) block(c, cur.x, topY(tower.length), cur.w, tower.length, false);
      debris.forEach(function (d) { block(c, d.x, d.y, d.w, d.c, false); });
      var tp = tower[tower.length - 1], fy = topY(tower.length - 1), fx = tp.x + tp.w / 2;   // pennant on the top block
      c.fillStyle = '#3a2a1a'; c.fillRect(fx, fy - 9, .8, 9); var w = Math.sin(now / 160) * .8; c.fillStyle = '#d83a3a'; c.fillRect(fx + .8, fy - 9, 4.5 + w, 1.5); c.fillRect(fx + .8, fy - 7.5, 3.5 + w, 1.5); c.fillRect(fx + .8, fy - 6, 2 + w, 1);
    };
  }

  /* =================================================================== Boulder Dodge */
  function g_dodge(E) {
    var st = E.st, ui = E.ui, hud = E.hud, H = E.H, GH = E.GH, finish = E.finish, cv = E.cv, gp = E.gp;
    var LANES = [26, 56, 86], GY = GH - 6, DUR = 26000, MAX = 40;
    var t = 0, lives = 3, score = 0, lane = 1, over = false, objs = [], spawn = .6, inv = 0, scroll = 0, shake = 0;
    st.x = LANES[1]; st.y = GY; st.dir = 1; st.pose = { eyes: 'open', mouth: 'grin', armF: 6, armB: 6 };
    ui.innerHTML = '<div class="muted" style="text-align:center">Tap (or drag across) a lane to move there. 🪨 Boulders hurt, 🪙 coins are +2. 3 lives.</div>';
    function setLane(e) { var p = gp(e), best = 0; LANES.forEach(function (x, i) { if (Math.abs(x - p.x) < Math.abs(LANES[best] - p.x)) best = i; }); if (best !== lane) { lane = best; W.audio.play('step'); } }
    cv.addEventListener('pointerdown', function (e) { try { cv.setPointerCapture(e.pointerId); } catch (x) { } setLane(e); });
    cv.addEventListener('pointermove', function (e) { if (e.buttons || e.pointerType === 'touch') setLane(e); });
    E.dbg.setLane = function (i) { lane = i; }; E.dbg.objs = function () { return objs; }; E.dbg.lane = function () { return lane; }; E.dbg.x = function () { return st.x; };
    var shatter = function (o) { E.sp('puff', LANES[o.lane], o.y, { life: 500 }); W.Particles.burst('star', LANES[o.lane], o.y, 4, { speed: 24, life: 450 }); };
    H.update = function (dt) {
      if (over) return; var s = dt / 1000; t += dt; scroll += s * (50 + t / DUR * 50); if (inv > 0) inv -= dt;
      var dx = LANES[lane] - st.x, stp = Math.min(Math.abs(dx), 190 * s); st.x += Math.sign(dx) * stp;
      var f = Math.floor(t / 110) % 2; st.pose = { legs: f ? 1 : 2, armF: f ? 0 : 6, armB: f ? 6 : 0, eyes: inv > 0 && Math.floor(inv / 90) % 2 ? 'closed' : 'open', mouth: 'grin', bob: f ? -1 : 0 };
      spawn -= s;
      if (spawn <= 0) {
        spawn = Math.max(.4, .78 - t / DUR * .4) * rnd(.8, 1.2); var ln = rint(0, 2), type = Math.random() < .2 ? 'coin' : 'rock';
        if (type === 'rock') { var blocked = [0, 1, 2].filter(function (l) { return l !== ln && objs.some(function (o) { return o.type === 'rock' && o.lane === l && o.y < 34; }); }).length; if (blocked >= 2) type = 'coin'; }
        objs.push({ lane: ln, type: type, y: -6, vy: 60 + rnd(0, 14) + t / DUR * 34, rot: rnd(0, 6) });
      }
      objs = objs.filter(function (o) {
        o.y += o.vy * s; o.rot += s * 2;
        var near = Math.abs(LANES[o.lane] - st.x) < 9 && o.y > GY - 24 && o.y < GY - 1;
        if (near) {
          if (o.type === 'coin') { score += 2; W.audio.play('coin'); E.sp('plus', LANES[o.lane], o.y - 4, { vy: -14, life: 500 }); return false; }
          if (inv <= 0) { lives--; inv = 1100; shake = 260; W.audio.play('hurt'); shatter(o); return false; }
        }
        if (o.y > GH + 4) { if (o.type === 'rock') score += 1; return false; }
        return true;
      });
      if (shake > 0) shake -= dt;
      hud('Time ' + Math.max(0, Math.ceil((DUR - t) / 1000)), '❤️'.repeat(Math.max(0, lives)) + '🖤'.repeat(3 - Math.max(0, lives)), 'Score ' + score);
      if (t >= DUR || lives <= 0) { over = true; if (lives <= 0) st.pose = { eyes: 'dizzy', mouth: 'open' }; E.later(function () { finish(score, MAX); }, 600); }
    };
    H.drawBack = function (c) {
      c.fillStyle = 'rgba(20,10,40,.55)'; c.fillRect(LANES[0] - 14, 0, LANES[2] - LANES[0] + 28, GH);
      c.fillStyle = 'rgba(255,255,255,.14)';
      for (var k = 0; k < 2; k++) { var x = (LANES[k] + LANES[k + 1]) / 2; for (var y = -((scroll) % 14); y < GH; y += 14) c.fillRect(x - .4, y, .8, 6); }
      c.fillStyle = '#0e0820'; c.fillRect(LANES[0] - 15, 0, 1, GH); c.fillRect(LANES[2] + 14, 0, 1, GH);
      c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(LANES[lane] - 12, 0, 24, GH);
    };
    H.drawFront = function (c) {
      objs.forEach(function (o) {
        var x = LANES[o.lane], y = o.y;
        if (o.type === 'coin') { c.save(); c.translate(x, y); c.scale(1.7, 1.7); W.blit(c, W.MINI.coin, -2, -2); c.restore(); return; }
        ell(c, x, y + .6, 6.4, 6.2, '#14101c'); ell(c, x, y, 6, 5.8, '#6a6678'); ell(c, x - 1.2, y - 1.2, 4.2, 4, '#8e8aa0'); ell(c, x - 2, y - 2, 1.8, 1.4, '#c8c4d8');
        c.fillStyle = '#4a4658'; var a = o.rot; c.fillRect(x + Math.cos(a) * 2.4 - .6, y + Math.sin(a) * 2.2 - .6, 1.4, 1.2); c.fillRect(x + Math.cos(a + 2.4) * 3 - .5, y + Math.sin(a + 2.4) * 2.6 - .5, 1.1, 1);
      });
    };
  }

  /* =================================================================== Tug of War */
  function g_tug(E) {
    var st = E.st, ui = E.ui, hud = E.hud, H = E.H, GH = E.GH, later = E.later, finish = E.finish, cv = E.cv;
    var ROUNDS = 3, RATE = [.16, .21, .26], DUR = 9000, TAP = .045;
    var round = 0, score = 0, p = 0, t = 0, running = false, over = false, lastTap = -1e9, rd = rival(), rv = { pose: { eyes: 'angry', mouth: 'grin', armF: 6, armB: 6 } }, surge = 0, now0 = 0;
    ui.innerHTML = '<button class="btn gold bigbtn holdbtn" id="t-pull">💪 PULL!</button><div class="card" id="t-msg" style="text-align:center;margin-top:10px">Get ready…</div>';
    var msg = function (h) { q('#t-msg', ui).innerHTML = h; };
    st.y = GH - 5; st.dir = 1;
    function startRound() {
      rd = rival(); p = 0; t = 0; surge = 0; running = true; hud('Round ' + (round + 1) + '/' + ROUNDS, '', 'Score ' + score);
      var nm = W.RACES && W.RACES[rd.race] ? W.RACES[rd.race].name : 'Rival'; msg('Round ' + (round + 1) + ': a <b>' + esc(nm) + '</b> challenges you! <b>MASH PULL!</b>');
    }
    function endRound(kind) {
      if (!running) return; running = false; var pts = kind === 'pull' ? 5 : kind === 'time' ? 3 : 0; score += pts; E.dbg.last = kind;
      if (pts) { W.audio.play('win'); msg(kind === 'pull' ? '<b style="color:var(--green)">You dragged them over the line! +5</b>' : '<b style="color:var(--green)">You were ahead when time ran out! +3</b>'); st.pose = { armF: 2, armB: 2, eyes: 'happy', mouth: 'grin' }; rv.pose = { eyes: 'dizzy', mouth: 'open', armF: 4 }; W.Particles.burst('star', st.x + 8, 38, 6, { speed: 26, life: 600 }); }
      else { W.audio.play('lose'); msg('<b style="color:var(--red)">Dragged over the line! 0 points.</b>'); st.pose = { eyes: 'sad', mouth: 'frown', armF: 4, armB: 4 }; rv.pose = { eyes: 'happy', mouth: 'grin', armF: 2, armB: 2 }; }
      hud(undefined, undefined, 'Score ' + score);
      later(function () { round++; if (round >= ROUNDS) finish(score, 15); else startRound(); }, 1900);
    }
    function pull() { if (!running) return; W.audio.init(); p = Math.min(1, p + TAP); lastTap = t; W.audio.play('step'); if (p >= 1) endRound('pull'); }
    q('#t-pull', ui).addEventListener('pointerdown', function (e) { e.preventDefault(); pull(); }); cv.addEventListener('pointerdown', pull);
    E.dbg.p = function () { return p; };
    H.update = function (dt, nowT) {
      if (!running) return; var s = dt / 1000; t += dt;
      surge -= dt; if (surge < -2300) surge = 650;
      var rate = RATE[round] * (1 + .3 * Math.sin(t / 430)) * (surge > 0 ? 1.5 : 1);
      p -= rate * s;
      var tapped = t - lastTap < 140, f = Math.floor(t / 90) % 2;
      if (!over) st.pose = { armF: tapped ? (f ? 6 : 0) : 6, armB: tapped ? (f ? 0 : 6) : 6, eyes: 'angry', mouth: 'grin', legs: 0, bob: tapped ? -1 : 0 };
      rv.pose = { armF: surge > 0 ? 3 : 6, armB: 6, eyes: 'angry', mouth: surge > 0 ? 'open' : 'grin' };
      if (p <= -1) { p = -1; endRound('loss'); } else if (t >= DUR) endRound(p > 0.02 ? 'time' : 'loss');
      hud(undefined, 'Time ' + Math.max(0, Math.ceil((DUR - t) / 1000)), undefined);
    };
    H.drawRival = function (ctx2, nowT) {
      var off = -p * 11; st.x = 30 + off;
      W.drawWarrior(ctx2, rd, { x: 80 + off, y: GH - 5, dir: -1, age: 26, t: nowT, pose: rv.pose, traits: [], pers: {} });
    };
    H.drawFront = function (c) {
      var off = -p * 11, y = GH - 22, x0 = st.x + 9, x1 = 80 + off - 9, mid = (x0 + x1) / 2;
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(42, GH - 8, .8, 8); c.fillRect(70, GH - 8, .8, 8);                 // goal lines
      c.fillStyle = '#e8dcc0'; c.fillRect(42, GH - 9, 28, .8);
      for (var x = x0; x <= x1; x += .5) { var sag = Math.sin((x - x0) / (x1 - x0) * Math.PI) * 1.6; c.fillStyle = Math.floor(x * 2) % 4 < 2 ? '#c9a068' : '#a8804a'; c.fillRect(x, y + sag, .5, 1.4); }
      c.fillStyle = '#d83a3a'; c.fillRect(mid - .5, y + 1.4 - 6, .8, 7); c.fillRect(mid, y - 4.6, 4, 2.4); c.fillStyle = '#ff8a7a'; c.fillRect(mid, y - 4.6, 4, .6);
    };
    later(startRound, 500);
  }

  /* =================================================================== Tightrope */
  function g_rope(E) {
    var st = E.st, ui = E.ui, hud = E.hud, H = E.H, GH = E.GH, finish = E.finish, later = E.later;
    var DUR = 20000, ROPEY = GH - 24, th = 0, w = 0, t = 0, over = false, fallT = 0, ph1 = rnd(0, 6), ph2 = rnd(0, 6), wind = 0, fell = 0, dust = [];
    H.ownBg = true;
    st.x = 56; st.y = ROPEY; st.dir = 1; st.pose = { armF: 3, armB: 3, eyes: 'wide', mouth: 'o' };
    ui.innerHTML = '<div class="meter-t"><div class="ctr"></div><div class="mk" id="r-mk"></div></div><div class="lrrow"><button class="btn gold holdbtn" id="r-l">◀ LEAN</button><button class="btn gold holdbtn" id="r-r">LEAN ▶</button></div><div class="muted" style="text-align:center;margin-top:8px">Lean AGAINST the way you are tipping! Wind makes it harder.</div>';
    function lean(dir) { if (over) return; W.audio.init(); w += dir * .85; W.audio.play('step'); }
    q('#r-l', ui).addEventListener('pointerdown', function (e) { e.preventDefault(); lean(-1); }); q('#r-r', ui).addEventListener('pointerdown', function (e) { e.preventDefault(); lean(1); });
    E.dbg.th = function () { return th; }; E.dbg.lean = lean;
    hud('0 s', '', 'Best ' + (W.G.best.rope || 0));
    H.update = function (dt) {
      var s = dt / 1000;
      if (over) { fallT += dt; st.dy = (st.dy || 0) + 90 * s * (fallT / 300); st.rot = clamp(st.rot + Math.sign(th || 1) * 3 * s, -1.6, 1.6); return; }
      t += s; var wa = Math.min(.8, .28 + .025 * t); wind = wa * (Math.sin(t * 1.1 + ph1) * .55 + Math.sin(t * 2.7 + ph2) * .45);
      w += (1.5 * th + wind) * s; w -= w * .8 * s; th += w * s;
      st.rot = th * .5; st.dir = 1;
      st.pose = { armF: 3, armB: 3, eyes: Math.abs(th) > .55 ? 'wide' : 'open', mouth: Math.abs(th) > .55 ? 'o' : 'grin', legs: 0 };
      q('#r-mk', ui).style.left = 'calc(' + ((clamp(th, -1, 1) + 1) / 2 * 100) + '% - 3px)';
      hud(Math.floor(t) + ' s', Math.abs(wind) > .25 ? '💨 wind ' + (wind > 0 ? '→' : '←') : '', 'Goal 20 s');
      if (Math.abs(th) >= 1) { over = true; fell = Math.floor(t); W.audio.play('hurt'); st.pose = { armF: 3, armB: 3, eyes: 'wide', mouth: 'o' }; later(function () { finish(fell, 20); }, 1100); }
      else if (t >= DUR / 1000) { over = true; fallT = -1e9; W.audio.play('win'); later(function () { finish(20, 20); }, 700); }
    };
    H.drawBack = function (c, now) {
      var g = c.createLinearGradient(0, 0, 0, GH); g.addColorStop(0, '#1a1038'); g.addColorStop(.6, '#2a1a50'); g.addColorStop(1, '#06030f'); c.fillStyle = g; c.fillRect(0, 0, 112, GH);
      c.fillStyle = '#cfd8ff'; for (var i = 0; i < 22; i++) { if (Math.sin(now / 500 + i * 1.7) > .1) c.fillRect((i * 37) % 112, (i * 13) % 26, .5, .5); }
      c.fillStyle = '#12091f'; for (var x = 0; x < 112; x += .5) { var h = 14 + 6 * Math.sin(x * .12) + 4 * Math.sin(x * .3); c.fillRect(x, ROPEY - 10 - h * .0 + 14, .5, GH); }
      c.fillStyle = '#3a2a58'; c.fillRect(0, ROPEY - 4, 14, GH); c.fillRect(98, ROPEY - 4, 14, GH);                 // cliffs
      c.fillStyle = '#5a4580'; c.fillRect(0, ROPEY - 4, 14, 1.5); c.fillRect(98, ROPEY - 4, 14, 1.5); c.fillStyle = '#241640'; c.fillRect(11, ROPEY - 3, 3, GH); c.fillRect(98, ROPEY - 3, 3, GH);
      c.fillStyle = '#6a4a2a'; c.fillRect(11, ROPEY - 14, 2, 12); c.fillRect(99, ROPEY - 14, 2, 12); c.fillStyle = '#8a6a3a'; c.fillRect(11, ROPEY - 14, 1, 12);   // posts
      for (var k = 0; k < 7; k++) { var px = ((now / 40 + k * 17) % 112), py = GH - 4 - ((now / 30 + k * 23) % 30); c.fillStyle = 'rgba(160,140,220,.25)'; c.fillRect(px, py, 1, 1); }  // mist rising
      for (var x2 = 13; x2 < 99; x2 += .5) { var sag = Math.sin((x2 - 13) / 86 * Math.PI) * 2.2 + (over ? 0 : th * 0); c.fillStyle = Math.floor(x2 * 2) % 4 < 2 ? '#c9a068' : '#a8804a'; c.fillRect(x2, ROPEY + sag, .5, 1.2); }
    };
  }

  /* =================================================================== Merchant Math */
  function g_math(E) {
    var st = E.st, ui = E.ui, hud = E.hud, H = E.H, later = E.later, finish = E.finish, every = E.every;
    var N = 8, TL = 8000, qn = 0, score = 0, locked = false, qStart = 0, answer = 0, tmr = null, coins = 0;
    st.x = 30; st.dir = 1; st.pose = { eyes: 'open', mouth: 'smile', armF: 5 };
    ui.innerHTML = '<div class="tbar"><i id="m-bar"></i></div><div class="mq" id="m-q">…</div><div class="mans" id="m-ans"></div><div class="muted" id="m-note" style="text-align:center;margin-top:8px;min-height:16px"></div>';
    function gen(i) {
      var a, b, c, txt, ans;
      if (i < 3) { a = rint(8, 49); b = rint(4, 29); if (Math.random() < .5) { txt = a + ' + ' + b; ans = a + b; } else { if (b > a) { var tt = a; a = b; b = tt; } txt = a + ' − ' + b; ans = a - b; } }
      else if (i < 6) { a = rint(3, 9); b = rint(3, 9); txt = a + ' × ' + b; ans = a * b; }
      else if (Math.random() < .5) { a = rint(7, 12); b = rint(6, 12); txt = a + ' × ' + b; ans = a * b; }
      else { a = rint(5, 30); b = rint(2, 9); c = rint(2, 6); txt = a + ' + ' + b + ' × ' + c; ans = a + b * c; }
      var set = [ans], tries = 0; var offs = [1, -1, 2, -2, 3, -3, 10, -10, 5, -5];
      while (set.length < 4 && tries++ < 60) { var v = ans + pick(offs) + (Math.random() < .3 ? rint(-4, 4) : 0); if (v > 0 && set.indexOf(v) < 0) set.push(v); }
      set.sort(function () { return Math.random() - .5; }); return { txt: txt, ans: ans, set: set };
    }
    function next() {
      if (qn >= N) { finish(score, 16); return; }
      var g = gen(qn); answer = g.ans; locked = false; qStart = performance.now(); q('#m-q', ui).textContent = g.txt + ' = ?'; q('#m-note', ui).textContent = '';
      q('#m-ans', ui).innerHTML = g.set.map(function (v) { return '<button class="btn gold" data-v="' + v + '">' + v + '</button>'; }).join('');
      qa('#m-ans .btn', ui).forEach(function (b) { b.onclick = function () { pickAns(+b.getAttribute('data-v'), b); }; });
      st.pose = { eyes: 'open', mouth: 'o', armF: 5 }; hud('Question ' + (qn + 1) + '/' + N, '', 'Score ' + score);
      clearInterval(tmr); tmr = every(function () { var f = clamp(1 - (performance.now() - qStart) / TL * (W.MG.ts || 1), 0, 1); q('#m-bar', ui).style.width = f * 100 + '%'; if (f <= 0 && !locked) pickAns(null, null); }, 50);
    }
    function pickAns(v, btn) {
      if (locked) return; locked = true; clearInterval(tmr); W.audio.init();
      var ok = v === answer, fast = (performance.now() - qStart) / (W.MG.ts || 1) < 3500;
      qa('#m-ans .btn', ui).forEach(function (b) { b.disabled = true; if (+b.getAttribute('data-v') === answer) b.classList.add('ok'); else if (b === btn) b.classList.add('no'); });
      if (ok) { var pts = fast ? 2 : 1; score += pts; coins += pts; W.audio.play('coin'); st.pose = { eyes: 'happy', mouth: 'grin', armF: 2, armB: 2 }; W.Particles.burst('sparkle', 30, 28, 5, { speed: 22, life: 500 }); q('#m-note', ui).innerHTML = '<b style="color:var(--green)">Correct! +' + pts + (fast ? ' (speed bonus)' : '') + '</b>'; }
      else { W.audio.play('wrong'); st.pose = { eyes: 'sad', mouth: 'frown', armF: 4 }; q('#m-note', ui).innerHTML = '<b style="color:var(--red)">' + (v === null ? 'Too slow!' : 'Not quite.') + ' The answer was ' + answer + '.</b>'; }
      hud(undefined, undefined, 'Score ' + score); qn++; later(next, 1150);
    }
    E.dbg.answer = function () { return answer; };
    H.drawBack = function (c) {
      c.fillStyle = '#4a2e1a'; c.fillRect(46, 40, 60, 5); c.fillStyle = '#8a5a2e'; c.fillRect(46, 40, 60, 1.5); c.fillStyle = '#2a1a10'; c.fillRect(48, 45, 3, 10); c.fillRect(101, 45, 3, 10);
      c.fillStyle = '#c8362c'; c.fillRect(44, 14, 64, 6); for (var i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4f0e8' : '#c8362c'; c.fillRect(44 + i * 8, 14, 8, 6); c.fillRect(44 + i * 8, 20, 8, 1.5); }
      c.fillStyle = '#3a2a1a'; c.fillRect(44, 20, 1, 22); c.fillRect(107, 20, 1, 22);
      var n = Math.min(14, coins * 2); for (var k = 0; k < n; k++) { var x = 52 + (k % 7) * 6, y = 38 - Math.floor(k / 7) * 2.4; ell(c, x, y, 2.4, 1.2, '#c9962b'); ell(c, x, y - .4, 2.2, 1, '#ffd84a'); }
      ell(c, 90, 36, 4, 3.4, '#8a5a2e'); ell(c, 90, 35, 3.4, 2.6, '#c28a4a'); c.fillStyle = '#4a2e1a'; c.fillRect(88.5, 31, 3, 1);
    };
    later(next, 400);
  }

  /* =================================================================== Dungeon Tic-Tac-Toe */
  function g_ttt(E) {
    var st = E.st, ui = E.ui, hud = E.hud, H = E.H, GH = E.GH, later = E.later, finish = E.finish;
    var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    var SK = [{ win: .65, block: .4, center: .5, corner: .4 }, { win: .9, block: .75, center: .8, corner: .6 }, { win: 1, block: .92, center: .95, corner: .8 }];
    var round = 0, score = 0, board, turn, done, rd = rival(), rv = { pose: { eyes: 'angry', mouth: 'grin', armF: 1 } };
    ui.innerHTML = '<div class="ttt" id="g-b">' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return '<button class="tcell" data-i="' + i + '"></button>'; }).join('') + '</div><div class="card" id="g-msg" style="text-align:center;margin-top:8px"></div>';
    var cells = qa('.tcell', ui), msg = function (h) { q('#g-msg', ui).innerHTML = h; };
    st.x = 28; st.y = GH - 5; st.dir = 1;
    function winner(b) { for (var i = 0; i < 8; i++) { var l = LINES[i]; if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return { who: b[l[0]], line: l }; } return null; }
    function findWin(b, who) { for (var i = 0; i < 8; i++) { var l = LINES[i], m = l.filter(function (k) { return b[k] === who; }).length, e = l.filter(function (k) { return !b[k]; }); if (m === 2 && e.length === 1) return e[0]; } return -1; }
    function ai() {
      var s = SK[round], emp = []; board.forEach(function (v, i) { if (!v) emp.push(i); }); var m;
      if (Math.random() < s.win) { m = findWin(board, 'O'); if (m >= 0) return m; }
      if (Math.random() < s.block) { m = findWin(board, 'X'); if (m >= 0) return m; }
      if (!board[4] && Math.random() < s.center) return 4;
      var cor = [0, 2, 6, 8].filter(function (i) { return !board[i]; }); if (cor.length && Math.random() < s.corner) return pick(cor);
      return pick(emp);
    }
    function draw() { cells.forEach(function (b, i) { b.textContent = board[i] === 'X' ? '⚔️' : board[i] === 'O' ? '🛡️' : ''; b.classList.toggle('me', board[i] === 'X'); b.classList.toggle('foe', board[i] === 'O'); }); }
    function startRound() {
      rd = rival(); board = ['', '', '', '', '', '', '', '', '']; turn = 'X'; done = false; cells.forEach(function (b) { b.classList.remove('win'); b.disabled = false; }); draw();
      var nm = W.RACES && W.RACES[rd.race] ? W.RACES[rd.race].name : 'Rival'; msg('Round ' + (round + 1) + ' vs a <b>' + esc(nm) + '</b>. You are ⚔️ and go first.'); hud('Round ' + (round + 1) + '/3', '', 'Score ' + score);
      st.pose = { eyes: 'open', mouth: 'grin', armF: 1 }; rv.pose = { eyes: 'angry', mouth: 'grin', armF: 1 };
    }
    function endRound(w, draw0) {
      done = true; cells.forEach(function (b) { b.disabled = true; });
      var pts = 0, line = w ? w.line : null;
      if (w && w.who === 'X') { pts = 3; W.audio.play('win'); msg('<b style="color:var(--green)">You win this round! +3</b>'); st.pose = { armF: 2, armB: 2, eyes: 'happy', mouth: 'grin' }; rv.pose = { eyes: 'dizzy', mouth: 'open', armF: 4 }; }
      else if (w) { W.audio.play('lose'); msg('<b style="color:var(--red)">The rival wins this one. 0 points.</b>'); st.pose = { eyes: 'sad', mouth: 'frown', armF: 4 }; rv.pose = { eyes: 'happy', mouth: 'grin', armF: 2, armB: 2 }; }
      else { pts = 1; W.audio.play('tap'); msg('A draw! +1'); }
      if (line) line.forEach(function (i) { cells[i].classList.add('win'); });
      score += pts; E.dbg.lastPts = pts; hud(undefined, undefined, 'Score ' + score);
      later(function () { round++; if (round >= 3) finish(score, 9); else startRound(); }, 1800);
    }
    function play(i, who) { board[i] = who; draw(); W.audio.play(who === 'X' ? 'select' : 'tap'); var w = winner(board); if (w) return endRound(w); if (board.every(Boolean)) return endRound(null); turn = who === 'X' ? 'O' : 'X'; }
    cells.forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-i'); if (done || turn !== 'X' || board[i]) return; W.audio.init(); play(i, 'X'); if (!done) { turn = 'O'; later(function () { if (!done) play(ai(), 'O'); }, 600); } }; });
    E.dbg.board = function () { return board; };
    H.drawRival = function (ctx2, nowT) { W.drawWarrior(ctx2, rd, { x: 84, y: GH - 5, dir: -1, age: 26, t: nowT, pose: rv.pose, traits: [], pers: {} }); };
    H.drawBack = function (c) { c.fillStyle = '#14101c'; c.fillRect(44, 14, 24, 11); c.fillStyle = '#ffd84a'; c.fillRect(44, 14, 24, .8); c.fillRect(44, 24.2, 24, .8); c.fillStyle = '#ffd84a'; c.font = 'bold 8px monospace'; c.fillText('VS', 50, 22.5); };
    startRound();
  }

  /* =================================================================== Higher or Lower */
  function g_cards(E) {
    var st = E.st, ui = E.ui, hud = E.hud, H = E.H, later = E.later, finish = E.finish;
    var N = 10, round = 0, score = 0, streak = 0, curV = rint(1, 13), nxtV = 0, locked = false, SUITS = ['♠', '♥', '♦', '♣'], suitC = rint(0, 3);
    st.x = 30; st.dir = 1; st.pose = { eyes: 'open', mouth: 'smile', armF: 5 };
    var face = function (v) { return v === 1 ? 'A' : v === 11 ? 'J' : v === 12 ? 'Q' : v === 13 ? 'K' : String(v); };
    var cardH = function (v, s, extra) { var red = s === 1 || s === 2; return '<div class="pc ' + (red ? 'red ' : '') + (extra || '') + '"><small>' + SUITS[s] + '</small><b>' + face(v) + '</b><span>' + SUITS[s] + '</span></div>'; };
    ui.innerHTML = '<div class="pcs" id="c-cards"></div><div class="card" id="c-msg" style="text-align:center;padding:8px"></div><div class="btns two"><button class="btn green pbtn" id="c-hi">⬆ HIGHER</button><button class="btn red pbtn" id="c-lo">⬇ LOWER</button></div>';
    var msg = function (h) { q('#c-msg', ui).innerHTML = h; };
    function show(reveal) { q('#c-cards', ui).innerHTML = cardH(curV, suitC) + (reveal ? cardH(nxtV, reveal.s, 'flip') : '<div class="pc back">?</div>'); }
    function odds() { var hi = Math.round((13 - curV) / 12 * 100), lo = Math.round((curV - 1) / 12 * 100); msg('Next card is <b>higher</b> ' + hi + '% · <b>lower</b> ' + lo + '%'); }
    function begin() { locked = false; show(null); odds(); hud('Card ' + (round + 1) + '/' + N, streak > 1 ? 'Streak x' + streak : '', 'Score ' + score); st.pose = { eyes: 'open', mouth: 'o', armF: 5 }; }
    function guess(hi) {
      if (locked) return; locked = true; W.audio.init();
      do { nxtV = rint(1, 13); } while (nxtV === curV);
      var s2 = rint(0, 3), ok = hi ? nxtV > curV : nxtV < curV; show({ s: s2 }); W.audio.play('tap'); E.dbg.last = ok;
      if (ok) { streak++; var pts = 1 + (streak % 3 === 0 ? 1 : 0); score += pts; W.audio.play(pts > 1 ? 'win' : 'coin'); st.pose = { eyes: 'happy', mouth: 'grin', armF: 2, armB: 2 }; W.Particles.burst('sparkle', 30, 26, 5, { speed: 22, life: 500 }); msg('<b style="color:var(--green)">Correct! +' + pts + (pts > 1 ? ' streak bonus!' : '') + '</b>'); }
      else { streak = 0; W.audio.play('wrong'); st.pose = { eyes: 'sad', mouth: 'frown', armF: 4 }; msg('<b style="color:var(--red)">Nope. It was a ' + face(nxtV) + '.</b>'); }
      hud(undefined, streak > 1 ? 'Streak x' + streak : '', 'Score ' + score);
      round++; later(function () { if (round >= N) finish(score, 13); else { curV = nxtV; suitC = s2; begin(); } }, 1250);
    }
    q('#c-hi', ui).onclick = function () { guess(true); }; q('#c-lo', ui).onclick = function () { guess(false); };
    E.dbg.cur = function () { return curV; };
    H.drawBack = function (c) { c.fillStyle = '#2a1a10'; c.fillRect(48, 38, 56, 4); c.fillStyle = '#8a5a2e'; c.fillRect(48, 38, 56, 1.2); c.fillStyle = '#3a8a4a'; c.fillRect(52, 33, 48, 5); c.fillStyle = '#4aaa5a'; c.fillRect(52, 33, 48, 1); };
    begin();
  }

  /* =================================================================== Potion Pour */
  function g_pour(E) {
    var st = E.st, ui = E.ui, hud = E.hud, H = E.H, GH = E.GH, later = E.later, finish = E.finish;
    var ROUNDS = 5, COLS = ['#ff5a8a', '#4aa8ff', '#4cd37b', '#b46bff', '#ffb02e'], FX = 44, FW = 24, FT = 24, FB = 70, FHT = FB - FT;
    var round = 0, score = 0, level = 0, target = .6, pouring = false, locked = true, rate = .45, spilled = false, bubbles = [];
    st.x = 20; st.y = GH - 5; st.dir = 1; st.pose = { eyes: 'open', mouth: 'smile', armF: 1 };
    ui.innerHTML = '<button class="btn gold bigbtn holdbtn" id="p-go">🧪 HOLD TO POUR</button><div class="card" id="p-msg" style="text-align:center;margin-top:10px">Get ready…</div>';
    var msg = function (h) { q('#p-msg', ui).innerHTML = h; };
    function startRound() { level = 0; target = rnd(.35, .9); rate = .42 + round * .05; locked = false; pouring = false; spilled = false; E.dbg.target = target; E.dbg.rate = rate; hud('Round ' + (round + 1) + '/' + ROUNDS, '', 'Score ' + score); msg('Pour up to the <b style="color:var(--gold)">gold line</b>, then let go.'); st.pose = { eyes: 'open', mouth: 'smile', armF: 1 }; }
    function evaluate() {
      if (locked) return; locked = true; pouring = false;
      var d = Math.abs(level - target), pts = spilled ? 0 : d <= .03 ? 3 : d <= .07 ? 2 : d <= .14 ? 1 : 0; score += pts; E.dbg.last = pts;
      msg(spilled ? '<b style="color:var(--red)">It overflowed! 0 points.</b>' : pts === 3 ? '<b style="color:var(--green)">Perfect pour! +3</b>' : pts ? '<b style="color:var(--green)">Close! +' + pts + '</b> <span class="muted">(off by ' + Math.round(d * 100) + '%)</span>' : '<b style="color:var(--red)">Too far off. 0 points.</b> <span class="muted">(off by ' + Math.round(d * 100) + '%)</span>');
      W.audio.play(pts ? (pts === 3 ? 'win' : 'coin') : 'wrong'); st.pose = pts ? { armF: 2, armB: 2, eyes: 'happy', mouth: 'grin' } : { eyes: 'sad', mouth: 'frown', armF: 4 };
      if (pts === 3) W.Particles.burst('star', 56, 30, 6, { speed: 26, life: 600 });
      hud(undefined, undefined, 'Score ' + score); later(function () { round++; if (round >= ROUNDS) finish(score, 15); else startRound(); }, 1700);
    }
    var go = q('#p-go', ui);
    go.addEventListener('pointerdown', function (e) { e.preventDefault(); if (locked) return; W.audio.init(); pouring = true; W.audio.play('bubble'); st.pose = { armF: 3, eyes: 'open', mouth: 'o' }; });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { go.addEventListener(ev, function () { if (pouring) evaluate(); }); });
    E.dbg.level = function () { return level; }; E.dbg.pouring = function () { return pouring; };
    H.update = function (dt, nowT) {
      var s = dt / 1000;
      if (pouring && !locked) { level += rate * s * (1 + .1 * Math.sin(nowT / 140)); if (level >= 1.02) { level = 1.02; spilled = true; evaluate(); } if (Math.random() < .35) bubbles.push({ x: FX + rnd(3, FW - 3), y: FB - level * FHT, v: rnd(8, 16), l: 1 }); }
      bubbles.forEach(function (b) { b.y -= b.v * s; b.l -= s * 1.4; }); bubbles = bubbles.filter(function (b) { return b.l > 0 && b.y > FB - level * FHT - 4; });
    };
    H.drawBack = function (c, nowT) {
      var col = COLS[round % COLS.length];
      c.fillStyle = '#2a1a10'; c.fillRect(34, FB + 1, 44, 3); c.fillStyle = '#6a4a2a'; c.fillRect(34, FB + 1, 44, 1);            // shelf
      var lh = level * FHT; c.fillStyle = col; c.fillRect(FX + 1, FB - lh, FW - 2, lh); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(FX + 1, FB - lh, FW - 2, 1.2); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(FX + FW - 5, FB - lh, 4, lh);
      c.fillStyle = 'rgba(200,230,255,.22)'; c.fillRect(FX, FT, FW, FHT);                                                          // glass
      c.fillStyle = '#e8f0ff'; c.fillRect(FX - 1, FT, 1.2, FHT + 1); c.fillRect(FX + FW - .2, FT, 1.2, FHT + 1); c.fillRect(FX - 1, FB, FW + 2, 1.2); c.fillRect(FX - 1, FT - 1, FW + 2, 1.2);
      c.fillStyle = '#e8f0ff'; c.fillRect(FX + 5, FT - 8, FW - 10, 8); c.fillStyle = 'rgba(200,230,255,.22)'; c.fillRect(FX + 6, FT - 8, FW - 12, 8); c.fillStyle = '#8a5a2e'; c.fillRect(FX + 4, FT - 11, FW - 8, 3);   // neck + cork
      var ty = FB - target * FHT; c.fillStyle = '#ffd84a'; c.fillRect(FX - 5, ty - .5, FW + 10, 1.2); c.fillStyle = '#c9962b'; c.fillRect(FX - 5, ty + .7, FW + 10, .5);
      for (var k = 0; k < 4; k++) { c.fillStyle = '#ffd84a'; c.fillRect(FX - 8 + k * .4, ty - 2 + k * .5, 3 - k * .6, .8); c.fillRect(FX + FW + 5 - k * .4 + (k * .6), ty - 2 + k * .5, 3 - k * .6, .8); }
      for (var m = 1; m < 5; m++) { c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(FX + FW - 6, FB - m * FHT / 5, 5, .5); }
      if (pouring && !locked) { c.fillStyle = col; var sy = FB - level * FHT; c.fillRect(FX + FW / 2 - 1, 8, 2, sy - 8); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(FX + FW / 2 - 1, 8, .6, sy - 8); c.save(); c.translate(FX + FW / 2 + 8, 8); c.rotate(-.9); c.fillStyle = '#e8f0ff'; c.fillRect(-6, -4, 12, 8); c.fillStyle = col; c.fillRect(-5, -3, 8, 6); c.fillStyle = '#8a5a2e'; c.fillRect(6, -2, 3, 4); c.restore(); }
      bubbles.forEach(function (b) { c.fillStyle = 'rgba(255,255,255,' + b.l + ')'; c.fillRect(b.x, b.y, 1, 1); });
      c.fillStyle = 'rgba(255,255,255,.9)'; c.font = '5px monospace'; c.fillText('★', FX + FW + 11, ty + 2);
    };
    later(startRound, 500);
  }
})();
} catch (e) { console.error("Warrior: games2.js failed to start", e); }

/* ===================================== FILE: journal.js ===================================== */
try {
/* Warrior — Day-indexed Journal
   Replaces the plain scrolling journal with a day-by-day index:
   - a scrollable strip of every Warrior day, jump to a day number or a calendar date
   - a summary of the day (good / bad / growth / care / level / badges) and the day's stats
   - filters, an "All days" view, and previous / next day buttons
   Loads after ui.js. It takes over whatever the old journal draws into #v-journal. */
(function () {
  'use strict';
  if (!window.W || !W.Game) return;
  var host = document.getElementById('v-journal'); if (!host) return;
  var DAY = 864e5;
  var q = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- keep much more history (old cap was 400 entries) ----------
     Random "event" lines (butterflies, coins...) can repeat all day, so only a handful per day are written down,
     and when the journal is full the oldest events are dropped first, so real moments from old days survive. */
  W.Game.log = function (k, txt) {
    var G = W.G; if (!G) return; G.journal = G.journal || [];
    var now = Date.now(), i;
    if (k === 'event' && G.born) {
      var d = Math.floor((now - G.born) / DAY), n = 0;
      for (i = 0; i < G.journal.length; i++) { var e = G.journal[i]; if (Math.floor((e.t - G.born) / DAY) < d) break; if (e.k === 'event') n++; }
      if (n >= 10) return;
    }
    G.journal.unshift({ t: now, k: k, txt: txt });
    var CAP = 3000;
    if (G.journal.length > CAP) {
      for (i = G.journal.length - 1; i >= 0 && G.journal.length > CAP; i--) if (G.journal[i].k === 'event') G.journal.splice(i, 1);
      if (G.journal.length > CAP) G.journal.length = CAP;
    }
  };

  /* ---------- end-of-day stat snapshots (from now on) ---------- */
  var lastSnap = 0, tick0 = W.Game.tick;
  W.Game.tick = function (now) {
    var r = tick0.apply(this, arguments);
    try {
      var G = W.G;
      if (G && G.stage === 'alive' && !G.needsName && G.born && now - lastSnap > 15000) {
        lastSnap = now; var d = Math.max(0, Math.floor((now - G.born) / DAY)), S = G.stats; G.dayStats = G.dayStats || {};
        G.dayStats[d] = { lv: G.level, st: Math.round(S.strength), wi: Math.round(S.wisdom), co: Math.round(S.courage), bo: Math.round(S.bond), ha: Math.round(S.happiness), en: Math.round(S.energy), c: G.coins };
      }
    } catch (e) { }
    return r;
  };

  /* ---------- helpers ---------- */
  var KINDS = {
    good: { i: '⭐', n: 'Good', f: ['good'] }, bad: { i: '☠️', n: 'Bad', f: ['bad'] }, growth: { i: '🌱', n: 'Growth', f: ['growth', 'stage'] },
    care: { i: '🍖', n: 'Care', f: ['care'] }, level: { i: '⬆️', n: 'Level', f: ['level'] }, badge: { i: '🏅', n: 'Badges', f: ['badge'] }, event: { i: '🎁', n: 'Events', f: ['event'] }
  };
  var ICON = { good: '⭐', bad: '☠️', growth: '🌱', stage: '🎖️', level: '⬆️', care: '🍖', event: '🎁', badge: '🏅' };
  function groupOf(k) { return k === 'stage' ? 'growth' : (KINDS[k] ? k : 'event'); }
  var dayOf = function (t) { return Math.max(0, Math.floor((t - W.G.born) / DAY)); };
  var dayStart = function (d) { return W.G.born + d * DAY; };
  var fDate = function (t) { return new Date(t).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); };
  var fShort = function (t) { return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };
  var fTime = function (t) { return new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var ymd = function (t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };

  /* ---------- state (kept between visits) ---------- */
  var sel = 'today', filt = 'all', allShown = 14, rendering = false, leftTab = false;

  function build() {
    var G = W.G, by = {}, maxD = Math.max(G.age || 0, dayOf(Date.now()));
    (G.journal || []).forEach(function (e) {
      var d = dayOf(e.t); if (d > maxD) maxD = d; (by[d] = by[d] || []).push(e);
    });
    Object.keys(by).forEach(function (d) { by[d].sort(function (a, b) { return a.t - b.t; }); });
    return { by: by, maxD: maxD, today: Math.max(G.age || 0, dayOf(Date.now())) };
  }
  function keep(list) { if (filt === 'all') return list; var ok = KINDS[filt].f; return list.filter(function (e) { return ok.indexOf(e.k) >= 0; }); }

  function rowHTML(e) {
    return '<div class="jrow ' + esc(e.k) + '"><div class="ji">' + (ICON[e.k] || '•') + '</div><div class="grow"><div class="jtxt">' + esc(e.txt) + '</div><div class="jt">' + fTime(e.t) + '</div></div></div>';
  }
  function countsHTML(list) {
    var c = {}; list.forEach(function (e) { var g = groupOf(e.k); c[g] = (c[g] || 0) + 1; });
    return Object.keys(KINDS).filter(function (k) { return c[k]; }).map(function (k) { return '<span class="jx-c" title="' + KINDS[k].n + '">' + KINDS[k].i + ' ' + c[k] + '</span>'; }).join('');
  }
  function statsHTML(d) {
    var s = (W.G.dayStats || {})[d]; if (!s) return '';
    var t = [['🏆', 'Level', s.lv], ['💪', 'Strength', s.st], ['🧠', 'Wisdom', s.wi], ['🦁', 'Courage', s.co], ['💞', 'Bond', s.bo], ['😊', 'Happy', s.ha], ['🪙', 'Coins', s.c]];
    return '<div class="jx-stats"><div class="jx-sl">' + (d === build().today ? 'Stats so far today' : 'Stats at the end of the day') + '</div><div class="jx-st">' + t.map(function (x) { return '<span><i>' + x[0] + '</i><b>' + x[2] + '</b><small>' + x[1] + '</small></span>'; }).join('') + '</div></div>';
  }

  function render() {
    var G = W.G; if (!G || !G.born) return;
    if (leftTab) { sel = 'today'; allShown = 14; leftTab = false; }
    var B = build(), cur = sel === 'today' ? B.today : sel === 'all' ? null : Math.min(sel, B.maxD);
    var strip = '';
    for (var d = 0; d <= B.maxD; d++) {
      var es = B.by[d] || [], n = es.length, hot = es.some(function (e) { return e.k === 'stage' || e.k === 'level'; }), goodBad = es.some(function (e) { return e.k === 'bad'; }) ? '☠️' : es.some(function (e) { return e.k === 'good'; }) ? '⭐' : '';
      strip += '<button class="jx-d' + (cur === d ? ' on' : '') + (n ? '' : ' empty') + (d === B.today ? ' today' : '') + '" data-d="' + d + '"><b>' + (d === 0 ? '🥚' : d) + '</b><small>' + fShort(dayStart(d)) + '</small><i>' + (hot ? '🎖️' : goodBad || (n ? '·' : '')) + '</i></button>';
    }
    var filters = '<button class="jx-f' + (filt === 'all' ? ' on' : '') + '" data-f="all">All</button>' + Object.keys(KINDS).map(function (k) { return '<button class="jx-f' + (filt === k ? ' on' : '') + '" data-f="' + k + '">' + KINDS[k].i + ' ' + KINDS[k].n + '</button>'; }).join('');
    var body = '';
    if (cur !== null) {
      var all = B.by[cur] || [], list = keep(all), t0 = dayStart(cur);
      body += '<div class="jx-sum"><div class="jx-sumhead"><span>' + all.length + ' ' + (all.length === 1 ? 'entry' : 'entries') + (filt !== 'all' ? ' · showing ' + list.length : '') + '</span><span class="jx-cs">' + countsHTML(all) + '</span></div>' + statsHTML(cur) + '</div>';
      body += list.length ? '<div class="card jx-list">' + list.map(rowHTML).join('') + '</div>' : '<div class="jx-empty">' + (all.length ? 'Nothing matches this filter on this day.' : (cur > B.today ? 'This day has not happened yet.' : 'A quiet day. Nothing was written down.')) + '</div>';
      var nav = '<div class="jx-nav"><button class="jx-ar" data-go="prev"' + (cur <= 0 ? ' disabled' : '') + ' aria-label="Previous day">◀</button><div class="jx-title"><b>' + (cur === 0 ? 'Hatch day' : 'Day ' + cur) + (cur === B.today ? ' <em>TODAY</em>' : '') + '</b><span>' + fDate(t0) + '</span></div><button class="jx-ar" data-go="next"' + (cur >= B.today ? ' disabled' : '') + ' aria-label="Next day">▶</button></div>';
      body = nav + body;
    } else {
      var shown = 0, html = '';
      for (var dd = B.maxD; dd >= 0 && shown < allShown; dd--) {
        var l2 = keep(B.by[dd] || []); if (!l2.length) continue; shown++;
        html += '<div class="jx-grp"><button class="jx-gh" data-d="' + dd + '"><b>' + (dd === 0 ? 'Hatch day' : 'Day ' + dd) + '</b><span>' + fDate(dayStart(dd)) + '</span><em>' + (B.by[dd] || []).length + ' ›</em></button><div class="card jx-list">' + l2.map(rowHTML).join('') + '</div></div>';
      }
      var remaining = 0; for (var d3 = B.maxD; d3 >= 0; d3--) if (keep(B.by[d3] || []).length) remaining++;
      body = '<div class="jx-sumhead" style="margin:8px 2px"><span>' + remaining + ' day' + (remaining === 1 ? '' : 's') + ' with entries</span></div>' + (html || '<div class="jx-empty">Nothing here yet.</div>') + (remaining > shown ? '<button class="btn block" data-more="1" style="margin:6px 0 4px">Show older days</button>' : '');
    }
    var max = B.today, dmin = ymd(G.born), dmax = ymd(Math.max(Date.now(), dayStart(max) + DAY - 1));
    var html2 = '<div class="jx"><h2 class="sec" style="margin-top:6px">' + esc(G.name || 'Warrior') + "'s Journal</h2>"
      + '<div class="jx-strip" id="jx-strip">' + strip + '</div>'
      + '<div class="jx-tools"><button class="jx-b' + (cur === B.today && sel === 'today' ? ' on' : '') + '" data-go="today">📍 Today</button><button class="jx-b' + (cur === null ? ' on' : '') + '" data-go="all">📚 All days</button>'
      + '<label class="jx-in"><span>Day</span><input type="number" inputmode="numeric" min="0" max="' + max + '" id="jx-num" placeholder="#"><button data-go="num" aria-label="Go to day">Go</button></label>'
      + '<label class="jx-in jx-date"><span>Date</span><input type="date" id="jx-date" min="' + dmin + '" max="' + dmax + '"' + (cur !== null ? ' value="' + ymd(dayStart(cur) + DAY - 60000) + '"' : '') + '></label></div>'
      + '<div class="jx-filters">' + filters + '</div>' + body + '</div>';
    rendering = true; mo.disconnect(); var keepScroll = host.scrollTop; host.innerHTML = html2; mo.observe(host, { childList: true }); rendering = false; host.scrollTop = keepScroll;
    bind(B);
    var on = q('.jx-d.on', host); if (on && on.scrollIntoView) { var st = q('#jx-strip', host); st.scrollLeft = on.offsetLeft - st.clientWidth / 2 + on.clientWidth / 2; }
    if (cur === null) { var td = q('.jx-d.today', host), st2 = q('#jx-strip', host); if (td) st2.scrollLeft = td.offsetLeft; }
  }

  function bind(B) {
    var go = function (d) { sel = d === B.today ? 'today' : d; try { W.audio && W.audio.play('tap'); } catch (e) { } host.scrollTop = 0; render(); };
    qa('.jx-d,.jx-gh', host).forEach(function (b) { b.onclick = function () { go(+b.getAttribute('data-d')); }; });
    qa('[data-go]', host).forEach(function (b) {
      b.onclick = function () {
        var g = b.getAttribute('data-go'), cur = sel === 'today' ? B.today : sel === 'all' ? B.today : sel;
        if (g === 'today') { sel = 'today'; render(); } else if (g === 'all') { sel = 'all'; allShown = 14; host.scrollTop = 0; render(); }
        else if (g === 'prev') go(Math.max(0, cur - 1)); else if (g === 'next') go(Math.min(B.today, cur + 1));
        else if (g === 'num') { var v = parseInt(q('#jx-num', host).value, 10); if (isNaN(v)) return; go(Math.max(0, Math.min(B.today, v))); }
      };
    });
    var num = q('#jx-num', host); if (num) num.onkeydown = function (e) { if (e.key === 'Enter') q('[data-go=num]', host).click(); };
    var dt = q('#jx-date', host);
    if (dt) dt.onchange = function () {
      if (!dt.value) return; var p = dt.value.split('-'), endOfDate = new Date(+p[0], +p[1] - 1, +p[2], 23, 59, 0).getTime();
      go(Math.max(0, Math.min(B.today, Math.floor((endOfDate - W.G.born) / DAY))));
    };
    qa('.jx-f', host).forEach(function (b) { b.onclick = function () { filt = b.getAttribute('data-f'); try { W.audio && W.audio.play('select'); } catch (e) { } render(); }; });
    var more = q('[data-more]', host); if (more) more.onclick = function () { allShown += 14; render(); };
  }

  /* ---------- take over the old journal render ---------- */
  var mo = new MutationObserver(function () { if (rendering) return; if (q('.jx', host)) return; try { render(); } catch (e) { console.error(e); } });
  mo.observe(host, { childList: true });
  /* coming back to the tab from another tab starts on today again */
  new MutationObserver(function () { if (!host.classList.contains('active')) leftTab = true; }).observe(host, { attributes: true, attributeFilter: ['class'] });
  if (host.childElementCount && !q('.jx', host)) { try { render(); } catch (e) { } }

  /* ---------- styles ---------- */
  var css = [
    '.jx-strip{display:flex;gap:6px;overflow-x:auto;padding:4px 2px 9px;margin:0 -2px;-webkit-overflow-scrolling:touch;scroll-behavior:smooth;position:relative}',
    '.jx-d{flex:none;width:54px;padding:5px 2px 4px;border-radius:12px;background:#120a28;border:2px solid var(--line,#4a3489);display:flex;flex-direction:column;align-items:center;gap:1px;color:var(--ink,#f4ecff)}',
    '.jx-d b{font-size:15px;line-height:1.1;font-weight:900}.jx-d small{font-size:8.5px;color:var(--dim,#a99bd0);font-weight:800;letter-spacing:.2px;white-space:nowrap}.jx-d i{font-style:normal;font-size:10px;height:12px;line-height:12px}',
    '.jx-d.empty{opacity:.5}.jx-d.today{border-color:var(--teal,#3de0c2)}',
    '.jx-d.on{background:linear-gradient(#4a35a0,#2a1c58);border-color:var(--gold,#ffcf4a);box-shadow:0 0 0 2px rgba(255,207,74,.3);opacity:1}.jx-d.on small{color:#fff}',
    '.jx-tools{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px}',
    '.jx-b{padding:7px 10px;border-radius:10px;background:var(--panel,#261848);border:2px solid var(--line,#4a3489);font-size:11px;font-weight:900;letter-spacing:.4px;text-transform:uppercase;color:var(--ink,#f4ecff)}',
    '.jx-b.on{background:var(--purple,#9a6bff);border-color:#d6c4ff}',
    '.jx-in{display:flex;align-items:center;gap:5px;background:var(--panel,#261848);border:2px solid var(--line,#4a3489);border-radius:10px;padding:3px 4px 3px 8px;font-size:10.5px;font-weight:900;letter-spacing:.4px;text-transform:uppercase;color:var(--dim,#a99bd0)}',
    '.jx-in input{width:58px;background:#120a28;border:2px solid var(--line,#4a3489);border-radius:7px;color:var(--ink,#f4ecff);padding:4px 6px;font-size:14px;font-family:inherit;outline:none}',
    '.jx-in input:focus{border-color:var(--gold,#ffcf4a)}',
    '.jx-in button{padding:5px 8px;border-radius:7px;background:var(--gold,#ffcf4a);color:#3a2200;font-weight:900;font-size:11px}',
    '.jx-date input{width:128px;padding:3px 4px;font-size:12px;color-scheme:dark}',
    '.jx-filters{display:flex;gap:5px;overflow-x:auto;padding:2px 1px 8px;-webkit-overflow-scrolling:touch}',
    '.jx-f{flex:none;padding:5px 9px;border-radius:9px;background:#120a28;border:2px solid var(--line,#4a3489);font-size:10.5px;font-weight:800;color:var(--ink,#f4ecff);white-space:nowrap}',
    '.jx-f.on{background:var(--purple,#9a6bff);border-color:#d6c4ff}',
    '.jx-nav{display:flex;align-items:center;gap:8px;margin:2px 0 8px}',
    '.jx-ar{width:42px;height:42px;border-radius:12px;background:linear-gradient(#4a35a0,#35247a);border:2px solid #6d54c8;border-bottom-width:5px;font-size:16px;color:var(--ink,#f4ecff);flex:none}',
    '.jx-ar:active{transform:translateY(3px);border-bottom-width:2px}.jx-ar[disabled]{opacity:.35;pointer-events:none}',
    '.jx-title{flex:1;text-align:center;min-width:0}.jx-title b{display:block;font-size:19px;letter-spacing:1px;color:var(--gold,#ffcf4a);text-shadow:2px 2px 0 #5a2a00;text-transform:uppercase}',
    '.jx-title em{font-style:normal;font-size:9px;letter-spacing:1px;background:var(--teal,#3de0c2);color:#06322b;padding:2px 6px;border-radius:6px;vertical-align:3px;margin-left:4px;text-shadow:none}',
    '.jx-title span{font-size:11.5px;color:var(--dim,#a99bd0);font-weight:700}',
    '.jx-sum{background:var(--panel,#261848);border:2px solid var(--line,#4a3489);border-radius:14px;padding:8px 10px;margin-bottom:8px}',
    '.jx-sumhead{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;font-weight:800;color:var(--dim,#a99bd0);text-transform:uppercase;letter-spacing:.4px}',
    '.jx-cs{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}.jx-c{background:#120a28;border:2px solid var(--line,#4a3489);border-radius:7px;padding:1px 5px;font-size:10.5px;color:var(--ink,#f4ecff);letter-spacing:0}',
    '.jx-stats{margin-top:8px;border-top:2px dashed #2f2160;padding-top:7px}.jx-sl{font-size:9.5px;font-weight:900;letter-spacing:1.2px;color:var(--teal,#3de0c2);text-transform:uppercase;margin-bottom:5px}',
    '.jx-st{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.jx-st span{display:flex;flex-direction:column;align-items:center;background:#120a28;border-radius:8px;padding:4px 0 3px}',
    '.jx-st i{font-style:normal;font-size:13px;line-height:1.1}.jx-st b{font-size:12.5px;line-height:1.2}.jx-st small{font-size:7.5px;color:var(--dim,#a99bd0);font-weight:800}',
    '.jx-list{padding:4px 12px!important}.jx-list .jrow:last-child{border-bottom:0}',
    '.jx-empty{text-align:center;color:var(--dim,#a99bd0);font-size:12.5px;padding:34px 10px;line-height:1.5}',
    '.jx-grp{margin-bottom:6px}.jx-gh{width:100%;display:flex;align-items:center;gap:8px;padding:8px 4px 6px;text-align:left;color:var(--ink,#f4ecff)}',
    '.jx-gh b{font-size:15px;color:var(--gold,#ffcf4a);text-shadow:2px 2px 0 #5a2a00;letter-spacing:.8px;text-transform:uppercase}.jx-gh span{font-size:11px;color:var(--dim,#a99bd0);font-weight:700}.jx-gh em{margin-left:auto;font-style:normal;font-size:10.5px;color:var(--teal,#3de0c2);font-weight:900}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
} catch (e) { console.error("Warrior: journal.js failed to start", e); }

/* ===================================== FILE: statbox.js ===================================== */
try {
/* Warrior — Stat Box
   Shows stat updates in a little box UNDER the device frame instead of a pop-up covering the screen.
   Loads after ui.js; it re-routes the app's pop-up messages and results into the box. */
(function () {
  'use strict';
  if (!window.W || !W.UI || !W.Game) return;
  var UI = W.UI;
  var q = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* icon + short label for every stat the game can change */
  var STAT = {
    hunger: ['🍖', 'Belly'], thirst: ['💧', 'Water'], fun: ['🎮', 'Fun'], energy: ['⚡', 'Energy'], hygiene: ['🫧', 'Clean'], health: ['❤️', 'Health'],
    happiness: ['😊', 'Happy'], sadness: ['😢', 'Sad'], strength: ['💪', 'Str'], wisdom: ['🧠', 'Wis'], courage: ['🦁', 'Guts'], bond: ['💞', 'Bond'],
    xp: ['✨', 'XP'], coins: ['🪙', 'Coins']
  };

  var css = [
    '#v-home #meters,#v-home #actions,#v-home #reports{margin-top:8px}',
    '#statbox{box-sizing:border-box;position:relative;width:100%;max-width:360px;margin:8px auto 0;padding:5px 9px 6px;background:linear-gradient(#2a1c58,#201348);border:2px solid var(--line,#4a3489);border-radius:14px;box-shadow:0 4px 0 #0c0620;transition:border-color .3s,box-shadow .3s}',
    '#statbox.fresh{border-color:var(--gold,#ffcf4a);box-shadow:0 4px 0 #0c0620,0 0 0 2px rgba(255,207,74,.22);animation:sbxPop .28s steps(4)}',
    '@keyframes sbxPop{from{transform:scale(.96);opacity:.55}to{transform:none;opacity:1}}',
    '.sbx-head{display:flex;align-items:center;gap:7px;height:14px;font-size:11.5px;font-weight:900;letter-spacing:.4px;text-transform:uppercase;color:var(--gold,#ffcf4a);white-space:nowrap}',
    '.sbx-t{flex:none}',
    '.sbx-note{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;color:#cbbfee;font-weight:700;font-size:10.5px;letter-spacing:0;text-transform:none}',
    '.sbx-tag{margin-left:auto;flex:none;font-size:8.5px;letter-spacing:1px;color:var(--dim,#a99bd0);background:#120a28;border-radius:6px;padding:2px 5px}',
    '#statbox.fresh .sbx-tag{color:#1d1626;background:var(--gold,#ffcf4a)}',
    '.sbx-chips{display:flex;flex-wrap:wrap;align-content:flex-start;gap:3px;margin-top:4px;min-height:37px}',
    '.sbx-c{display:inline-flex;align-items:center;gap:3px;height:17px;padding:0 5px;border-radius:7px;font-size:10px;font-weight:900;line-height:1;white-space:nowrap;background:#120a28;border:2px solid #4a3489;color:#e8e0ff}',
    '.sbx-c i{font-style:normal;font-size:10px}.sbx-c b{font-weight:800;opacity:.85}',
    '.sbx-c.p{color:#7affaa;border-color:#1e9a52}.sbx-c.n{color:#ff9ab0;border-color:#a82a48}',
    '.sbx-msg{margin-top:4px;min-height:37px;font-size:11.5px;line-height:1.25;font-weight:700;color:#eadfff;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.sbx-msg.dim{color:var(--dim,#a99bd0);font-weight:600}',
    /* small floating version, only used when the box is scrolled out of view or you are on another tab */
    '#sbx-float{position:absolute;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 72px);z-index:22;pointer-events:none;opacity:0;transform:translateY(10px);transition:opacity .2s,transform .2s}',
    '#sbx-float.on{opacity:1;transform:none}',
    '.sbx-fl{background:rgba(26,16,58,.96);border:2px solid var(--gold,#ffcf4a);border-radius:12px;padding:6px 9px;box-shadow:0 4px 0 #0c0620;font-size:11px;font-weight:700;color:#eadfff;line-height:1.3}',
    '.sbx-fl>b{color:var(--gold,#ffcf4a);text-transform:uppercase;letter-spacing:.4px;font-size:11px}',
    '.sbx-fl .sbx-chips{min-height:0;margin-top:4px}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var box = null, fl = null, fadeT = 0, flT = 0, pend = false;

  function chipsHTML(out, compact) {
    return out.map(function (o) {
      var s = STAT[o.k] || ['•', o.k], bad = o.abs ? false : (o.k === 'sadness' ? o.v > 0 : o.v < 0), cls = o.abs ? '' : (bad ? 'n' : 'p');
      var val = o.abs ? String(Math.round(o.v)) : (o.v > 0 ? '+' : '') + o.v;
      return '<span class="sbx-c ' + cls + '" title="' + esc(s[1]) + '"><i>' + s[0] + '</i>' + esc(val) + (compact ? '' : ' <b>' + esc(s[1]) + '</b>') + '</span>';
    }).join('');
  }

  function idle() {
    box.classList.remove('fresh');
    box.innerHTML = '<div class="sbx-head"><span class="sbx-t">📋 Stat box</span><span class="sbx-tag">READY</span></div><div class="sbx-msg dim">Stat changes from training, playing, sleeping and care show up here.</div>';
  }

  function paint(d) {
    var h = '<div class="sbx-head"><span class="sbx-t">' + esc(d.title) + '</span>' + (d.note ? '<span class="sbx-note">' + esc(d.note) + '</span>' : '') + '<span class="sbx-tag">JUST NOW</span></div>';
    if (d.out && d.out.length) h += '<div class="sbx-chips">' + chipsHTML(d.out, false) + '</div>';
    else h += '<div class="sbx-msg' + (d.msg ? '' : ' dim') + '">' + esc(d.msg || 'No stats changed.') + '</div>';
    box.innerHTML = h;
    /* keep the box a fixed height: if the labels need more than two rows, drop the labels and keep icon + number */
    var ch = q('.sbx-chips', box); if (ch && ch.clientHeight && ch.scrollHeight > 40) ch.innerHTML = chipsHTML(d.out, true);
    box.classList.remove('fresh'); void box.offsetWidth; box.classList.add('fresh');
    clearTimeout(fadeT); fadeT = setTimeout(function () { box.classList.remove('fresh'); var t = q('.sbx-tag', box); if (t) t.textContent = 'LAST UPDATE'; }, 6500);
  }

  function boxVisible() {
    var v = q('#v-home'); if (!box || !v || !v.classList.contains('active')) return false;
    var vr = v.getBoundingClientRect(), br = box.getBoundingClientRect();
    return br.height > 0 && br.bottom > vr.top + 6 && br.top < vr.bottom - 6;
  }

  function floatShow(d) {
    var h = '<div class="sbx-fl"><b>' + esc(d.title) + '</b>' + (d.note ? ' <span>' + esc(d.note) + '</span>' : '') + (d.msg && !(d.out && d.out.length) ? ' <span>' + esc(d.msg) + '</span>' : '') + (d.out && d.out.length ? '<div class="sbx-chips">' + chipsHTML(d.out, true) + '</div>' : '') + '</div>';
    fl.innerHTML = h; fl.classList.add('on'); clearTimeout(flT); flT = setTimeout(function () { fl.classList.remove('on'); }, 3400);
  }

  function show(d) {
    if (!box) return;
    var vis = boxVisible(); paint(d);               /* the box always holds the latest update */
    if (!vis) floatShow(d); else fl.classList.remove('on');
  }

  /* plain text pop-ups (badges, warnings, bedtime...) */
  function plain(txt) {
    var d = { title: '💬 Update', msg: txt };
    if (/unlocked/i.test(txt)) d.title = '🏅 Badge';
    else if (/sweet dreams|went to bed/i.test(txt)) { d.title = '😴 Sleeping'; d.out = [{ k: 'energy', v: W.G ? W.G.stats.energy : 0, abs: true }]; d.msg = ''; d.note = txt.replace(/\s*[🌙]\s*$/u, ''); }
    else if (/good morning/i.test(txt)) { d.title = '☀️ Awake'; d.out = [{ k: 'energy', v: W.G ? W.G.stats.energy : 0, abs: true }]; d.msg = ''; d.note = 'Good morning!'; }
    else if (/knocked out|sniffles|mess/i.test(txt)) d.title = '⚠️ Heads up';
    else if (/not enough|full|sloshing|tired|sleeping|asleep|needs|already|feels fine|overwhelmed/i.test(txt)) d.title = '✋ Not now';
    return d;
  }

  /* re-route the app's old on-screen pop-up */
  UI.toast = function (txt) {
    if (pend) return;                               /* a structured result was already shown in the box */
    show(plain(String(txt == null ? '' : txt)));
  };
  var oldT = q('#toast'); if (oldT) oldT.style.display = 'none';

  /* structured results from care actions and mini-games */
  var ICON = { feed: '🍽️', drink: '🥤', trainAction: '💪', clean: '🫧', heal: '💚', pet: '💗' };
  var NAME = { trainAction: 'Training', clean: 'Cleaned up', heal: 'Healed', pet: 'Petted' };
  ['feed', 'drink', 'trainAction', 'clean', 'heal', 'pet'].forEach(function (k) {
    var f = W.Game[k]; if (typeof f !== 'function') return;
    W.Game[k] = function () {
      var r = f.apply(this, arguments);
      try { if (r && r.ok) { show({ title: ICON[k] + ' ' + (r.name || NAME[k]), note: r.note || '', out: r.out || [] }); pend = true; setTimeout(function () { pend = false; }, 0); } } catch (e) { }
      return r;
    };
  });
  var fg = W.Game.finishGame;
  if (typeof fg === 'function') W.Game.finishGame = function (id) {
    var r = fg.apply(this, arguments);
    try { var g = (W.MG && W.MG.GAMES && W.MG.GAMES[id]) || {}; show({ title: '🎮 ' + (g.name || 'Game'), note: arguments[1] + '/' + arguments[2] + (r && r.perfect ? ' · Perfect!' : ''), out: (r && r.out) || [] }); } catch (e) { }
    return r;
  };

  /* build the box right under the device frame */
  function sync() { if (!box) return; var m = q('#meters'); box.style.maxWidth = (m && m.style.maxWidth) || '360px'; }
  var dev = q('#device');
  if (dev) {
    box = document.createElement('div'); box.id = 'statbox'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite');
    dev.insertAdjacentElement('afterend', box);
    fl = document.createElement('div'); fl.id = 'sbx-float'; (q('#app') || document.body).appendChild(fl);
    idle(); sync();
    var m = q('#meters'); if (m && window.MutationObserver) new MutationObserver(sync).observe(m, { attributes: true, attributeFilter: ['style'] });
    window.addEventListener('resize', function () { setTimeout(sync, 80); });
  }
})();
} catch (e) { console.error("Warrior: statbox.js failed to start", e); }

/* ===================================== FILE: sleepy.js ===================================== */
try {
/* Warrior — v3.5 / v3.9
   1. Sleepy songs: under 20 energy, songs are shorter, slower and softer, and the Warrior yawns partway through.
   2. Tap a meter (Belly, Water, Fun, Energy, Clean, Health) to see its exact number in the stat box for 2 seconds.
      v3.9: the number now shows in a separate layer on top of the box, and that layer is always removed after
      2 seconds, so the box can never get stuck on a meter.
   Loads after bard.js and statbox.js. */
(function () {
  'use strict';
  if (!window.W) return;
  const SLEEPY = 20;

  /* ---------- 1. sleepy songs ---------- */
  const compose = W.composeSong;
  if (typeof compose === 'function') W.composeSong = function (G, insId, opt) {
    const song = compose.apply(this, arguments);
    try {
      if (!G || !G.stats || G.stats.energy >= SLEEPY || (opt && opt.maxBeats) || !song || !song.notes.length) return song;
      const keep = Math.max(4, Math.round(song.beats * .4));
      let notes = song.notes.filter(n => n.t < keep).map(n => Object.assign({}, n, { v: n.v * .65, d: Math.min(n.d, keep - n.t) }));
      const yawnAt = Math.max(2, Math.round(keep * .5)), gap = 2.5;
      notes = notes.filter(n => n.t < yawnAt - .2 || n.t >= yawnAt).map(n => n.t >= yawnAt ? Object.assign({}, n, { t: n.t + gap }) : n);
      let beats = keep + gap;
      const last = notes.filter(n => !n.x).pop();
      if (last) { notes.push({ t: beats, d: 1.6, m: last.m - 2, v: .35, x: null }); beats += 1.8; }
      return Object.assign(song, {
        notes, beats, bpm: Math.max(50, Math.round(song.bpm * .85)), sleepy: true, yawnAt, yawnBeats: gap,
        title: song.title + W.pick([' (sleepy version)', ' (half asleep)', ' (with yawns)'])
      });
    } catch (e) { console.error(e); return song; }
  };

  const A = W.Anim;
  if (A && A.ACTS && A.ACTS.music) {
    const music = A.ACTS.music;
    A.ACTS.music = function (tt, G) {
      const pose = music.apply(this, arguments), p = A.params || {}, s = p.song;
      if (!s || !s.sleepy) return pose;
      const spb = 60000 / s.bpm, y0 = s.yawnAt * spb, y1 = (s.yawnAt + s.yawnBeats) * spb;
      if (tt >= y0 && tt < y1) {
        const c = (tt - y0) / (y1 - y0);
        if (!p._yawned) { p._yawned = true; W.bus.emit('say', W.pick(['*yaaaawn*', '*yawn* …where was I?', 'Mmmh… *yaaawn*', '*yawn* sorry, sorry…'])); A.lastSay = performance.now(); }
        pose.eyes = 'closed'; pose.mouth = c > .1 && c < .85 ? 'o' : 'neutral';
        pose.armF = c > .1 && c < .85 ? 5 : pose.armF; pose.armB = 0; pose.headDy = c > .4 ? 1 : 0; pose.bob = 0;
        pose.legs = 0; delete pose._move;
      } else {
        pose.eyes = Math.floor(tt / 700) % 3 === 0 ? 'closed' : 'sad';
        pose.headDy = 1;
        if (pose._move) pose._move = Math.max(3, pose._move - 3);
        pose._fx = (pose._fx || []).concat([['zzz', 2400]]);
      }
      return pose;
    };
  }

  /* ---------- 2. tap a meter to see its number (overlay, never touches the real box contents) ---------- */
  const LABEL = { hunger: ['🍖', 'Belly'], thirst: ['💧', 'Water'], fun: ['🎮', 'Fun'], energy: ['⚡', 'Energy'], hygiene: ['🫧', 'Clean'], health: ['❤️', 'Health'] };
  let timer = 0;
  function clearPeek() {
    clearTimeout(timer); timer = 0;
    document.querySelectorAll('.wpk-peek').forEach(el => el.remove());      /* removes every copy, wherever it ended up */
  }
  function peek(k) {
    const box = document.getElementById('statbox'), G = W.G; if (!box || !G || !LABEL[k]) return;
    clearPeek();
    const v = Math.round(G.stats[k]), L = LABEL[k];
    const el = document.createElement('div'); el.className = 'wpk-peek';
    el.innerHTML = `<div class="wpk-h"><span>${L[0]} ${L[1]}</span><span class="wpk-n">${v} / 100</span></div><div class="wpk-m">${L[1]} is at <b>${v}</b> out of 100.</div>`;
    box.appendChild(el);
    timer = setTimeout(clearPeek, 2000);
  }
  function bind() {
    const m = document.getElementById('meters'); if (!m) return;
    m.addEventListener('click', e => { const el = e.target.closest('.meter'); if (el && el.dataset.k) { if (W.audio && W.audio.play) W.audio.play('tap'); peek(el.dataset.k); } });
    /* safety net: leaving the app or switching tabs also clears it */
    document.addEventListener('visibilitychange', clearPeek);
    const st = document.createElement('style');
    st.textContent = [
      '#meters .meter{cursor:pointer;-webkit-tap-highlight-color:transparent}#meters .meter:active{transform:scale(.96)}',
      '.wpk-peek{position:absolute;inset:0;z-index:3;box-sizing:border-box;padding:5px 9px 6px;border-radius:12px;background:linear-gradient(#2a1c58,#201348);pointer-events:none;animation:wpkIn .2s steps(3)}',
      '.wpk-h{display:flex;align-items:center;height:14px;font-size:11.5px;font-weight:900;letter-spacing:.4px;text-transform:uppercase;color:var(--gold,#ffcf4a);white-space:nowrap}',
      '.wpk-n{margin-left:auto;font-size:8.5px;letter-spacing:1px;color:#1d1626;background:var(--gold,#ffcf4a);border-radius:6px;padding:2px 5px}',
      '.wpk-m{margin-top:4px;font-size:11.5px;line-height:1.25;font-weight:700;color:#eadfff}',
      '@keyframes wpkIn{from{opacity:.4}to{opacity:1}}'
    ].join('\n');
    document.head.appendChild(st);
  }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bind); else bind();
})();
} catch (e) { console.error("Warrior: sleepy.js failed to start", e); }
