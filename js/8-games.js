/* Warrior — 8-games.js
   The 4 newest mini-games and the journal cleanup.
   Contains, in load order: games4.js, journal2.js.
   Each section starts with a ===== FILE: name.js ===== marker so things are easy to find.
   One section failing no longer stops the rest of this file. */
'use strict';

/* ===================================== FILE: games4.js ===================================== */
try {
/* Warrior — 4 brand-new mini-games (v5.8)
   Bard Beat (rhythm), Treasure Dig (detective digging), Shield Wall (block from 3 sides), Slime Sling (aim and launch).
   They register into W.MG.GAMES, so they show up under Play with best scores, rewards, stat gains and badges.
   Loads after games3.js. */
(function () {
  'use strict';
  if (!window.W || !W.MG || !W.Game || !W.MG.GAMES) return;
  var NEW = {
    beat: { name: 'Bard Beat', em: '🎼', tag: 'Rhythm', desc: 'Notes slide down three strings. Tap each one right as it hits the line!', max: 30, h: 84 },
    dig: { name: 'Treasure Dig', em: '⛏️', tag: 'Detective', desc: 'Dig for 4 buried chests. Every hole tells you how many chests are next to it.', max: 15, h: 76 },
    shield: { name: 'Shield Wall', em: '🛡️', tag: 'Reflex', desc: 'Arrows fly in from the left, the right and the sky. Raise your shield the right way!', max: 30, h: 80 },
    sling: { name: 'Slime Sling', em: '🟢', tag: 'Aim', desc: 'Pull back the slingshot and launch a slime at the goblins on their towers.', max: 15, h: 80 }
  };
  Object.keys(NEW).forEach(function (k) { W.MG.GAMES[k] = NEW[k]; });
  /* ---------- extra stat gains ---------- */
  var XTRA = { beat: { wisdom: .8, bond: 1.2 }, dig: { wisdom: 2.4, courage: .4 }, shield: { courage: 1.8, strength: 1 }, sling: { strength: 1.2, wisdom: 1 } };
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
    var has = function (id) { return W.BADGES.some(function (b) { return b.id === id; }); };
    var add = function (id, e, n, d, game) { if (has(id)) return; W.BADGES.push({ cat: 'games', tier: 1, id: id, e: e, n: n, d: d, secret: false, t: function (G) { return wins(G, game) >= 3; }, p: function (G) { return [Math.min(wins(G, game), 3), 3]; } }); };
    add('w_beat', '🎼', 'Rhythm Hero', 'Win Bard Beat 3 times.', 'beat'); add('w_dig', '⛏️', 'Treasure Hunter', 'Win Treasure Dig 3 times.', 'dig');
    add('w_shield', '🛡️', 'Iron Wall', 'Win Shield Wall 3 times.', 'shield'); add('w_sling', '🟢', 'Slime Slinger', 'Win Slime Sling 3 times.', 'sling');
    var played = function (G) { return Object.keys((G.totals && G.totals.games) || {}); };
    if (!has('newgames4')) W.BADGES.push({ cat: 'games', tier: 2, id: 'newgames4', e: '🕹️', n: 'Fresh Quests', d: 'Play all 4 of the newest mini-games.', secret: false, t: function (G) { var p = played(G); return Object.keys(NEW).every(function (k) { return p.indexOf(k) >= 0; }); }, p: function (G) { var p = played(G); return [Object.keys(NEW).filter(function (k) { return p.indexOf(k) >= 0; }).length, 4]; } });
    if (!has('fullcombo')) W.BADGES.push({ cat: 'games', tier: 3, id: 'fullcombo', e: '🎶', n: 'Full Combo', d: 'Hit every note in a round of Bard Beat.', secret: true, t: function (G) { return !!(G.totals && G.totals.fullCombo); } });
  })();
  /* ---------- helpers ---------- */
  var q = function (s, r) { return (r || document).querySelector(s); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var rint = function (a, b) { return Math.floor(rnd(a, b + 1)); };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var esc = W.esc || function (s) { return String(s); };
  var mix = function (a, b, f) { return W.hexMix ? W.hexMix(a, b, clamp(f, 0, 1)) : a; };
  function R(c, x, y, w, h, col) { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, Math.max(.5, Math.round(w * 2) / 2), Math.max(.5, Math.round(h * 2) / 2)); }
  function EL(c, cx, cy, rx, ry, col) { c.fillStyle = col; for (var y = -ry; y < ry; y += .5) { var w = rx * Math.sqrt(Math.max(0, 1 - ((y + .25) / ry) * ((y + .25) / ry))) * 2; if (w > 0) c.fillRect(Math.round((cx - w / 2) * 2) / 2, Math.round((cy + y) * 2) / 2, Math.round(w * 2) / 2, .5); } }
  function DC(c, x, y, r, col) { EL(c, x, y, r, r, col); }
  function LN(c, x0, y0, x1, y1, col, th) { th = th || .5; var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2)); for (var i = 0; i <= n; i++) R(c, x0 + (x1 - x0) * i / n - th / 2, y0 + (y1 - y0) * i / n - th / 2, th, th, col); }
  function grad(c, y0, y1, a, b) { for (var y = y0; y < y1; y += .5) R(c, 0, y, 112, .5, mix(a, b, (y - y0) / (y1 - y0))); }
  function txt(c, s, x, y, col, size) { c.font = 'bold ' + (size || 6) + 'px monospace'; c.textAlign = 'center'; c.fillStyle = '#1a1028'; c.fillText(s, x + .5, y + .5); c.fillStyle = col || '#ffffff'; c.fillText(s, x, y); }
  function tone(f, d, type, v) { try { if (W.audio.tone) W.audio.tone(f, d, type || 'square', v || .08); else W.audio.play('select'); } catch (e) { } }
  var css = [
    '.g4row{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.g4row .btn{padding:18px 0;font-size:20px;user-select:none;-webkit-user-select:none;touch-action:none}',
    '.g4row .btn.hit{filter:brightness(1.5);transform:translateY(2px)}',
    '.g4lane0{background:linear-gradient(#ff7a8a,#c8304a)!important}.g4lane1{background:linear-gradient(#ffe06a,#d8a020)!important;color:#3a2a00!important}.g4lane2{background:linear-gradient(#6ab8ff,#2a6ad8)!important}'
  ].join('\n');
  var sty = document.createElement('style'); sty.textContent = css; document.head.appendChild(sty);

  /* ---------- the shared game shell (same flow as the other mini-games) ---------- */
  function open(id) {
    var G = W.G; W.audio.init();
    var cfg = NEW[id], GH = cfg.h || 80, root = q('#overlay-root');
    var ov = document.createElement('div'); ov.className = 'overlay';
    ov.innerHTML = '<div class="mg-screen"><div class="row" style="margin-bottom:8px"><button class="btn ghost" id="mg-x">✕ Quit</button><div class="grow"></div><div style="font-weight:900;letter-spacing:2px;color:var(--gold);text-transform:uppercase">' + esc(cfg.name) + '</div></div>'
      + '<canvas class="mg-canvas" id="mg-c" width="224" height="' + GH * 2 + '" style="aspect-ratio:224/' + GH * 2 + ';touch-action:none"></canvas><div class="mg-hud"><span id="h1"></span><span id="h2"></span><span id="h3"></span></div><div id="mg-ui"></div></div>';
    root.appendChild(ov);
    var cv = q('#mg-c', ov), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    var ui = q('#mg-ui', ov), st = { x: 40, dir: 1, y: GH - 5, dy: 0, pose: { armF: 0, wAng: 14, eyes: 'open', mouth: 'smile' }, hidden: false };
    var raf = 0, alive = true, timers = [], lastT = performance.now(), H = {}, done = false;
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
    function close() { alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); if (H.cleanup) H.cleanup(); W.Particles.clear(); ov.remove(); if (W.UI && W.UI.refresh) W.UI.refresh(); }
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
  var GAMES = {}; W.MG._g4 = GAMES;

  /* =================================================================== Bard Beat */
  GAMES.beat = function (E) {
    var st = E.st, H = E.H, GH = E.GH, ui = E.ui, cv = E.cv, G = E.G;
    var LANES = [44, 68, 92], HIT = GH - 16, SPEED = 34, COLS = ['#ff6a7a', '#ffd84a', '#5aa8ff'], FREQ = [[262, 330, 392], [294, 370, 440], [330, 415, 494], [349, 440, 523]];
    var notes = [], N = 30, score = 0, combo = 0, best = 0, hits = 0, judged = 0, flash = [0, 0, 0], msg = '', msgT = 0, t0 = performance.now() + 1500, crowd = 0;
    /* a little song: beats on an even grid, sometimes doubles */
    var beat = 520, t = 0, last = -1;
    for (var i = 0; i < N; i++) { var gapB = i < 6 ? 2 : Math.random() < .25 ? .5 : Math.random() < .5 ? 1 : 1.5; t += gapB * beat * (i < 6 ? .8 : 1); var l; do l = rint(0, 2); while (l === last && Math.random() < .5); last = l; notes.push({ t: t, l: l, done: 0 }); }
    var ins = G.instrument || 'lute';
    st.x = 14; st.y = HIT + 8; st.dir = 1;
    ui.innerHTML = '<div class="g4row"><button class="btn g4lane0" data-l="0">♪</button><button class="btn g4lane1" data-l="1">♫</button><button class="btn g4lane2" data-l="2">♬</button></div><div class="muted" style="text-align:center;margin-top:8px">Tap a button (or the string) the moment a note reaches the line. Perfect timing scores more!</div>';
    var btns = Array.prototype.slice.call(ui.querySelectorAll('[data-l]'));
    var upd = function () { E.hud('🎼 ' + score.toFixed(score % 1 ? 1 : 0), combo > 2 ? '🔥 Combo ' + combo : '', (N - judged) + ' notes'); }; upd();
    function judge(l) {
      if (!E.alive()) return; W.audio.init();
      var now = performance.now() - t0, bestN = null, bd = 1e9;
      notes.forEach(function (n) { if (n.done || n.l !== l) return; var d = Math.abs(n.t - now); if (d < bd) { bd = d; bestN = n; } });
      flash[l] = 160; btns[l].classList.add('hit'); E.later(function () { btns[l].classList.remove('hit'); }, 120);
      if (!bestN || bd > 260) { tone(140, .08, 'square', .05); combo = 0; upd(); return; }
      bestN.done = 1; judged++;
      var perfect = bd < 110, pts = perfect ? 1 : .5;
      score += pts; hits++; combo++; best = Math.max(best, combo); crowd = 600;
      var f = FREQ[Math.min(3, Math.floor(judged / 8))][l]; tone(f, .18, ins === 'drum' ? 'square' : 'triangle', .1); if (perfect) tone(f * 2, .1, 'sine', .04);
      msg = perfect ? (combo >= 10 ? 'PERFECT x' + combo : 'PERFECT!') : 'Good'; msgT = 600;
      for (var k = 0; k < (perfect ? 6 : 3); k++) E.sp('sparkle', LANES[l], HIT, { vx: rnd(-14, 14), vy: rnd(-18, -4), life: 450, col: COLS[l] });
      upd(); check();
    }
    function check() { if (judged >= N) { if (hits >= N) W.G.totals.fullCombo = 1; E.later(function () { E.finish(score, 30); }, 900); } }
    btns.forEach(function (b) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); judge(+b.dataset.l); }); });
    cv.addEventListener('pointerdown', function (e) { var p = E.gp(e), bl = -1, bd = 12; LANES.forEach(function (x, i) { if (Math.abs(p.x - x) < bd) { bd = Math.abs(p.x - x); bl = i; } }); if (bl >= 0) judge(bl); });
    H.update = function (dt, now) {
      var tt = now - t0;
      notes.forEach(function (n) { if (!n.done && tt - n.t > 260) { n.done = 1; judged++; combo = 0; msg = 'Miss'; msgT = 500; upd(); check(); } });
      for (var k = 0; k < 3; k++) flash[k] = Math.max(0, flash[k] - dt);
      msgT = Math.max(0, msgT - dt); crowd = Math.max(0, crowd - dt);
      var bt = Math.floor(tt / 260) % 2;
      st.pose = { instrument: ins, weapon: false, eyes: combo >= 5 ? 'happy' : 'open', mouth: combo >= 5 ? 'grin' : 'smile', bob: bt ? -1 : 0, headDy: bt, armF: bt ? 1 : 5, armB: bt ? 5 : 1 };
    };
    H.drawBack = function (c, now) {
      grad(c, 0, GH, '#1a0e30', '#4a1a4a');
      /* stage lights */
      for (var s = 0; s < 3; s++) { c.globalAlpha = .12 + .06 * Math.sin(now / 400 + s); for (var y = 0; y < HIT; y += 1) { var w = 2 + y * .25; R(c, LANES[s] - w / 2 + Math.sin(now / 900 + s) * y * .05, y, w, 1, COLS[s]); } } c.globalAlpha = 1;
      /* curtains */
      for (var cx = 0; cx < 10; cx += 2) { R(c, cx, 0, 2, GH, cx % 4 ? '#8a1a2a' : '#a82a3a'); R(c, 110 - cx, 0, 2, GH, cx % 4 ? '#8a1a2a' : '#a82a3a'); }
      R(c, 0, 0, 112, 4, '#6a1220'); for (var sx = 0; sx < 112; sx += 6) EL(c, sx + 3, 4, 3, 1.5, '#8a1a2a');
      /* the three strings + hit line */
      LANES.forEach(function (x, i) { R(c, x - .25, 6, .5, HIT - 6, flash[i] ? '#ffffff' : 'rgba(255,255,255,.25)'); });
      R(c, 32, HIT - .5, 72, 1, '#ffffff'); LANES.forEach(function (x, i) { DC(c, x, HIT, flash[i] ? 4.5 : 3.5, flash[i] ? '#ffffff' : '#2a1838'); EL(c, x, HIT, 2.6, 2.6, COLS[i]); DC(c, x, HIT, 1.6, '#2a1838'); });
      /* stage floor + crowd silhouettes */
      R(c, 0, HIT + 8, 112, GH - HIT - 8, '#3a2418'); R(c, 0, HIT + 8, 112, .5, '#6a4428');
      for (var h = 0; h < 16; h++) { var hx = 4 + h * 7, jump = crowd && (h + Math.floor(now / 140)) % 3 === 0 ? 1.5 : 0; DC(c, hx, GH - 2 - jump, 2.2, '#140a1c'); R(c, hx - 2.5, GH - 1 - jump, 5, 3, '#140a1c'); if (crowd && h % 4 === 1) R(c, hx + 1.5, GH - 6 - jump, .8, 3, '#140a1c'); }
    };
    H.drawMid = function (c, now) {
      var tt = now - t0;
      notes.forEach(function (n) {
        if (n.done) return; var y = HIT - (n.t - tt) / 1000 * SPEED; if (y < 2 || y > HIT + 10) return; var x = LANES[n.l];
        c.globalAlpha = .3; DC(c, x, y, 4, COLS[n.l]); c.globalAlpha = 1;
        DC(c, x - .8, y + .6, 2.1, '#1a1028'); DC(c, x - .8, y + .4, 1.6, COLS[n.l]); R(c, x + .6, y - 5, .7, 5.5, '#1a1028'); R(c, x + .6, y - 5, 2.4, .9, '#1a1028'); R(c, x - 1.6, y - .2, .8, .6, '#ffffff');
      });
      if (tt < 0) txt(c, tt < -900 ? 'READY' : 'GO!', 68, 30, '#ffd84a', 8);
    };
    H.drawFront = function (c) { if (msgT) { c.globalAlpha = Math.min(1, msgT / 250); txt(c, msg, 68, 14, msg === 'Miss' ? '#ff8aa0' : msg === 'Good' ? '#ffffff' : '#ffd84a', 7); c.globalAlpha = 1; } };
  };

  /* =================================================================== Treasure Dig */
  GAMES.dig = function (E) {
    var st = E.st, H = E.H, GH = E.GH, ui = E.ui, cv = E.cv;
    var COLSN = 8, ROWSN = 4, TS = 11, X0 = 20, Y0 = 26, digs = 12, found = 0, score = 0, cells = [], over = false, swing = 0, msg = '', msgT = 0;
    for (var r = 0; r < ROWSN; r++) for (var c0 = 0; c0 < COLSN; c0++) cells.push({ c: c0, r: r, dug: false, gold: false, mole: false, n: 0, pop: 0 });
    var at = function (c, r) { return c < 0 || r < 0 || c >= COLSN || r >= ROWSN ? null : cells[r * COLSN + c]; };
    var free = cells.slice().sort(function () { return Math.random() - .5; });
    for (var g = 0; g < 4; g++) free[g].gold = true;
    for (var m = 4; m < 7; m++) free[m].mole = true;
    cells.forEach(function (cl) { for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) { var o = at(cl.c + dc, cl.r + dr); if (o && o !== cl && o.gold) cl.n++; } });
    st.x = 9; st.y = GH - 6; st.dir = 1; st.pose = { eyes: 'open', mouth: 'smile', weapon: false, armF: 3 };
    ui.innerHTML = '<div class="muted" style="text-align:center">Tap a patch of dirt to dig it. Empty holes show a number: how many chests are touching that hole (even diagonally). Use the clues to find all 4 chests! 🦔 Moles cost an extra shovel.</div>';
    var upd = function () { E.hud('⛏️ Shovels ' + digs, '💰 ' + found + '/4', ''); }; upd();
    function end() { if (over) return; over = true; var bonus = found === 4 ? Math.min(3, Math.floor(digs / 2)) : 0; score = found * 3 + bonus; if (bonus) { msg = 'Bonus +' + bonus + ' for spare shovels!'; msgT = 2000; } cells.forEach(function (cl) { if (cl.gold && !cl.dug) cl.reveal = 1; }); E.later(function () { E.finish(score, 15); }, 1600); }
    cv.addEventListener('pointerdown', function (e) {
      if (over || !E.alive()) return; W.audio.init();
      var p = E.gp(e), c = Math.floor((p.x - X0) / TS), r = Math.floor((p.y - Y0) / TS), cl = at(c, r); if (!cl || cl.dug) return;
      cl.dug = true; cl.pop = 400; digs--; swing = 300; W.audio.play('dig' in (W.audio.sfx || {}) ? 'dig' : 'tap');
      var cx = X0 + c * TS + TS / 2, cy = Y0 + r * TS + TS / 2;
      for (var k = 0; k < 4; k++) E.sp('puff', cx + rnd(-3, 3), cy, { vy: rnd(-12, -4), vx: rnd(-8, 8), life: 400, col: '#8a5a30' });
      if (cl.gold) { found++; W.audio.play('coin'); msg = 'Treasure! 💰'; msgT = 900; for (var k2 = 0; k2 < 8; k2++) E.sp('sparkle', cx, cy - 2, { vx: rnd(-14, 14), vy: rnd(-18, -4), life: 600, col: '#ffd84a' }); st.pose = { eyes: 'happy', mouth: 'grin', armF: 2, armB: 2, weapon: false }; }
      else if (cl.mole) { digs = Math.max(0, digs - 1); W.audio.play('wrong'); msg = 'A grumpy mole! −1 shovel'; msgT = 1100; st.pose = { eyes: 'wide', mouth: 'o', weapon: false }; }
      else { tone(300 + cl.n * 120, .08, 'triangle', .06); msg = cl.n ? cl.n + ' chest' + (cl.n > 1 ? 's' : '') + ' nearby…' : 'Nothing close by.'; msgT = 800; st.pose = { eyes: 'open', mouth: cl.n ? 'smile' : 'neutral', weapon: false, armF: 3 }; }
      upd();
      if (found >= 4 || digs <= 0) end();
    });
    H.update = function (dt) { swing = Math.max(0, swing - dt); msgT = Math.max(0, msgT - dt); cells.forEach(function (cl) { cl.pop = Math.max(0, cl.pop - dt); }); };
    H.drawBack = function (c, now) {
      grad(c, 0, 22, '#7ac8f8', '#d8f0ff');
      [[20, 7], [74, 11]].forEach(function (cl) { var x = (cl[0] + now / 500) % 130 - 10; EL(c, x, cl[1], 9, 2.4, '#ffffff'); EL(c, x + 3, cl[1] - 1.5, 5, 2, '#ffffff'); });
      for (var x = 0; x < 112; x += .5) R(c, x, 16 + Math.sin(x * .1) * 2, .5, 8, '#5aa858');
      R(c, 0, 22, 112, GH - 22, '#6ab85a'); for (var i = 0; i < 70; i++) R(c, (i * 17.3) % 112, 23 + (i * 7.1) % (GH - 24), .5, 1, i % 2 ? '#4a9a48' : '#8ad870');
      /* signpost + palm, it's a treasure island */
      R(c, 104, 10, 1, 13, '#6a4220'); for (var j = 0; j < 5; j++) LN(c, 104.5, 10, 104.5 + Math.cos(j * 1.3) * 7, 10 + Math.sin(j * 1.3) * 3 + 1, '#3a8a38', 1);
      /* dig plot border */
      R(c, X0 - 1.5, Y0 - 1.5, COLSN * TS + 3, ROWSN * TS + 3, '#5a3a1a');
    };
    H.drawMid = function (c, now) {
      cells.forEach(function (cl) {
        var x = X0 + cl.c * TS, y = Y0 + cl.r * TS, cx = x + TS / 2, cy = y + TS / 2;
        if (!cl.dug && !cl.reveal) {
          R(c, x + .25, y + .25, TS - .5, TS - .5, (cl.c + cl.r) % 2 ? '#9a6a3a' : '#a8784a'); R(c, x + .25, y + .25, TS - .5, .6, '#c8925a');
          R(c, x + 2, y + 3, 1, .5, '#7a5228'); R(c, x + 6, y + 7, 1.5, .5, '#7a5228'); R(c, x + 4, y + 5.5, .5, .5, '#5aa848');
          return;
        }
        R(c, x + .25, y + .25, TS - .5, TS - .5, '#4a2c14'); EL(c, cx, cy + .5, 4, 3, '#2a1808');
        var bump = cl.pop ? Math.sin(cl.pop / 400 * Math.PI) * 2 : 0;
        if (cl.gold) { var cy2 = cy - bump; R(c, cx - 3, cy2 - 1.5, 6, 4, '#a8642a'); R(c, cx - 3, cy2 - 2.5, 6, 1.5, '#c8823a'); R(c, cx - 3, cy2 - .3, 6, .6, '#ffd84a'); R(c, cx - .5, cy2 - .6, 1, 1.4, '#ffd84a'); if (cl.reveal) { c.globalAlpha = .5 + .3 * Math.sin(now / 200); R(c, x + .25, y + .25, TS - .5, TS - .5, '#ffd84a'); c.globalAlpha = 1; } }
        else if (cl.mole) { var my = cy + 1 - bump; EL(c, cx, my, 3, 2.4, '#5a4a4a'); R(c, cx - 1.6, my - 1, .8, .8, '#1a1a1a'); R(c, cx + .8, my - 1, .8, .8, '#1a1a1a'); DC(c, cx, my + .6, .8, '#ff8aa0'); R(c, cx - 2.5, my + 1.5, 1, .8, '#ffd0c0'); R(c, cx + 1.5, my + 1.5, 1, .8, '#ffd0c0'); }
        else if (cl.n) { c.font = 'bold 7px monospace'; c.textAlign = 'center'; c.fillStyle = ['', '#7affaa', '#ffd84a', '#ff8a3a', '#ff4a5a'][Math.min(4, cl.n)]; c.fillText(String(cl.n), cx, cy + 2.5); }
      });
    };
    H.drawFront = function (c) {
      /* shovel */
      var a = swing ? -.9 : .3, hx = st.x + 3, hy = st.y - 12; LN(c, hx, hy, hx + Math.sin(a) * 10, hy + Math.cos(a) * 10, '#8a5a30', .8);
      var sx = hx + Math.sin(a) * 10, sy = hy + Math.cos(a) * 10; EL(c, sx, sy + 1, 1.8, 2.2, '#b8c0cc'); R(c, sx - 1, sy, .6, 2, '#e8ecf4');
      if (msgT) { c.globalAlpha = Math.min(1, msgT / 300); txt(c, msg, 62, 18, msg.indexOf('Treasure') === 0 || msg.indexOf('Bonus') === 0 ? '#ffd84a' : msg.indexOf('mole') >= 0 ? '#ff8aa0' : '#ffffff', 6); c.globalAlpha = 1; }
    };
  };

  /* =================================================================== Shield Wall */
  GAMES.shield = function (E) {
    var st = E.st, H = E.H, GH = E.GH, ui = E.ui, cv = E.cv, GROUND = GH - 8, CX = 56;
    var N = 30, sent = 0, judged = 0, score = 0, hearts = 3, shots = [], face = 1, upT = 0, hurtT = 0, nextT = 1600, t = 0, sparks = [];
    st.x = CX; st.y = GROUND; st.dir = 1;
    ui.innerHTML = '<div class="g4row"><button class="btn" data-d="-1">◀ Left</button><button class="btn" data-d="0">▲ Up</button><button class="btn" data-d="1">Right ▶</button></div><div class="muted" style="text-align:center;margin-top:8px">Raise your shield toward each arrow, fireball or rock right before it hits. You can also tap the left, top or right of the picture.</div>';
    var btns = Array.prototype.slice.call(ui.querySelectorAll('[data-d]'));
    var upd = function () { E.hud('🛡️ Blocked ' + score, '❤️'.repeat(hearts) + '🖤'.repeat(3 - hearts), (N - judged) + ' left'); }; upd();
    function raise(d) { if (!E.alive()) return; W.audio.init(); face = d; upT = 420; tone(d === 0 ? 520 : 440, .04, 'square', .04); var b = btns[d + 1]; b.classList.add('hit'); E.later(function () { b.classList.remove('hit'); }, 120); if (d) st.dir = d; }
    btns.forEach(function (b) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); raise(+b.dataset.d); }); });
    cv.addEventListener('pointerdown', function (e) { var p = E.gp(e); raise(p.y < GH * .45 && Math.abs(p.x - CX) < 30 ? 0 : p.x < CX ? -1 : 1); });
    function spawn() {
      var prog = sent / N, d = pick([-1, 0, 1]), kinds = ['arrow', 'arrow', 'fire', 'rock'], k = d === 0 ? (Math.random() < .5 ? 'rock' : 'fire') : pick(kinds);
      var sp = 46 + prog * 34 + (k === 'arrow' ? 10 : 0);
      if (d === 0) shots.push({ d: 0, k: k, x: CX + rnd(-1, 1), y: -4, v: sp * .85 }); else shots.push({ d: d, k: k, x: d < 0 ? -4 : 116, y: GROUND - 10 + rnd(-2, 2), v: sp });
      sent++;
    }
    H.update = function (dt, now) {
      t += dt; upT = Math.max(0, upT - dt);
      if (sent < N && t >= nextT) { spawn(); var prog = sent / N; nextT = t + rnd(1100, 1500) - prog * 650; if (prog > .5 && Math.random() < .2) nextT = t + 260; }
      for (var i = shots.length - 1; i >= 0; i--) {
        var s = shots[i], s1 = s.v * dt / 1000;
        if (s.d === 0) s.y += s1; else s.x += s.d < 0 ? s1 : -s1;
        var dist = s.d === 0 ? (GROUND - 19) - s.y : s.d < 0 ? (CX - 6) - s.x : s.x - (CX + 6);
        if (dist <= 0) {
          shots.splice(i, 1); judged++;
          var blocked = upT > 0 && face === s.d;
          if (blocked) { score++; W.audio.play('hit'); var bx = s.d === 0 ? CX : CX + s.d * 6, by = s.d === 0 ? GROUND - 20 : s.y; for (var k = 0; k < 5; k++) E.sp(s.k === 'fire' ? 'sparkle' : 'star', bx, by, { vx: rnd(-14, 14) - s.d * 10, vy: rnd(-16, -2), life: 400, col: s.k === 'fire' ? '#ff8a3a' : '#ffffff' }); }
          else { hearts--; hurtT = now + 700; W.audio.play('hurt'); E.sp('puff', CX, GROUND - 8, { vy: -8, life: 500 }); }
          upd();
          if (hearts <= 0 || judged >= N) { E.later(function () { E.finish(score, 30); }, 700); H.update = function () { upT = 0; }; return; }
        }
      }
      st.pose = now < hurtT ? { eyes: 'dizzy', mouth: 'o', weapon: false } : upT ? { eyes: 'angry', mouth: 'grin', weapon: false, armF: face === 0 ? 2 : 3, armB: 0 } : { eyes: 'open', mouth: 'smile', weapon: false, armF: 1 };
    };
    H.drawBack = function (c, now) {
      grad(c, 0, GROUND, '#3a4a7a', '#c88a6a');
      /* castle walls on each side, where the archers hide */
      [[0, 1], [100, -1]].forEach(function (w) { R(c, w[0], 18, 12, GROUND - 18, '#6a6478'); for (var by = 20; by < GROUND; by += 4) for (var bx = 0; bx < 12; bx += 4) R(c, w[0] + bx + (by % 8 ? 2 : 0), by, .5, 4, '#4a4458'); for (var cr = 0; cr < 12; cr += 4) R(c, w[0] + cr, 15, 2.5, 3, '#6a6478'); R(c, w[0] + (w[1] > 0 ? 9 : 1), GROUND - 14, 2, 4, '#1a1428'); });
      for (var m = 0; m < 5; m++) { var mx = 20 + m * 18; for (var j = 0; j < 10; j++) R(c, mx - j * .8, GROUND - 10 + j, j * 1.6 + 1, 1, '#4a3a5a'); }
      R(c, 0, GROUND, 112, GH - GROUND, '#5a4a3a'); R(c, 0, GROUND, 112, .6, '#8a6a4a'); for (var k = 0; k < 30; k++) R(c, (k * 11.3) % 112, GROUND + 1 + (k * 3) % 6, 1, .5, '#4a3a2a');
      /* warning glows show where the next hit is coming from */
      shots.forEach(function (s) { var d = s.d === 0 ? (GROUND - 19) - s.y : s.d < 0 ? (CX - 6) - s.x : s.x - (CX + 6); if (d < 20) { c.globalAlpha = .25 + .2 * Math.sin(now / 60); if (s.d === 0) R(c, CX - 6, GROUND - 24, 12, 2, '#ff5a5a'); else R(c, CX + s.d * 8 - 1, GROUND - 16, 2, 10, '#ff5a5a'); c.globalAlpha = 1; } });
    };
    H.drawMid = function (c, now) {
      shots.forEach(function (s) {
        if (s.k === 'arrow') { if (s.d === 0) { R(c, s.x - .3, s.y - 8, .6, 8, '#8a5a30'); R(c, s.x - .8, s.y, 1.6, 1.6, '#c8c8d0'); } else { var dir = s.d < 0 ? 1 : -1; R(c, s.x - (dir > 0 ? 8 : 0), s.y - .3, 8, .6, '#8a5a30'); R(c, s.x + (dir > 0 ? 0 : -1.6), s.y - .8, 1.6, 1.6, '#c8c8d0'); R(c, s.x - dir * 8 - .8, s.y - 1, 1.6, .7, '#ff4a4a'); R(c, s.x - dir * 8 - .8, s.y + .3, 1.6, .7, '#ff4a4a'); } }
        else if (s.k === 'fire') { for (var j = 0; j < 5; j++) { c.globalAlpha = 1 - j / 5; var tx = s.d === 0 ? s.x : s.x - (s.d < 0 ? 1 : -1) * j * 1.6, ty = s.d === 0 ? s.y - j * 1.6 : s.y; DC(c, tx, ty, 2 - j * .3, j < 2 ? '#ffd84a' : '#ff5a2a'); } c.globalAlpha = 1; }
        else { DC(c, s.x, s.y, 2.4, '#7a6a6a'); R(c, s.x - 1, s.y - 1.2, 1, 1, '#9a8a8a'); }
      });
    };
    H.drawFront = function (c, now) {
      /* the shield, held toward where it's facing */
      var up = upT > 0, sx, sy, w, h;
      if (up && face === 0) { sx = CX - 6; sy = GROUND - 22; w = 12; h = 3; }
      else if (up) { sx = face < 0 ? CX - 8 : CX + 6; sy = GROUND - 17; w = 2.5; h = 11; }
      else { sx = CX + st.dir * 4 - 1; sy = GROUND - 11; w = 2.5; h = 7; }
      R(c, sx - .5, sy - .5, w + 1, h + 1, '#1a1428'); R(c, sx, sy, w, h, '#4a7ad8'); R(c, sx, sy, w, .6, '#8ab0ff');
      if (w > h) R(c, sx + w / 2 - .5, sy, 1, h, '#ffd84a'); else R(c, sx, sy + h / 2 - .5, w, 1, '#ffd84a');
    };
  };

  /* =================================================================== Slime Sling */
  GAMES.sling = function (E) {
    var st = E.st, H = E.H, GH = E.GH, ui = E.ui, cv = E.cv, GROUND = GH - 8, SX = 22, SY = GROUND - 14, GRAV = 70, MAXP = 16;
    var shots = 6, hit = 0, ball = null, drag = null, over = false, msg = '', msgT = 0, trail = [];
    /* towers of crates with a goblin on top */
    var towers = [{ x: 62, h: 2 }, { x: 78, h: 4 }, { x: 92, h: 1 }, { x: 104, h: 3 }].map(function (t) { return { x: t.x + rnd(-2, 2), h: t.h, gob: true, fall: 0 }; });
    var BOX = 5;
    st.x = 10; st.y = GROUND; st.dir = 1; st.pose = { eyes: 'open', mouth: 'grin', weapon: false, armF: 3 };
    ui.innerHTML = '<div class="muted" style="text-align:center">Drag back from the slime on the slingshot, aim, and let go! Knock all 4 goblins off their towers. Spare slimes give bonus points.</div>';
    var upd = function () { E.hud('🟢 Slimes ' + shots, '👺 ' + hit + '/4', ''); }; upd();
    var loaded = function () { return !ball && shots > 0 && !over; };
    cv.addEventListener('pointerdown', function (e) { if (!loaded() || !E.alive()) return; W.audio.init(); var p = E.gp(e); if (Math.hypot(p.x - SX, p.y - SY) < 14) { drag = { x: SX, y: SY }; try { cv.setPointerCapture(e.pointerId); } catch (er) { } } });
    cv.addEventListener('pointermove', function (e) { if (!drag) return; var p = E.gp(e), dx = p.x - SX, dy = p.y - SY, d = Math.hypot(dx, dy); if (d > MAXP) { dx *= MAXP / d; dy *= MAXP / d; } drag.x = SX + dx; drag.y = SY + dy; });
    var release = function () {
      if (!drag) return; var dx = SX - drag.x, dy = SY - drag.y, pow = Math.hypot(dx, dy); drag = null;
      if (pow < 3) return;
      shots--; ball = { x: SX, y: SY, vx: dx * 5.2, vy: dy * 5.2, t: 0, bounce: 0 }; trail = []; W.audio.play('boing'); st.pose = { eyes: 'wide', mouth: 'o', weapon: false, armF: 2, armB: 2 }; upd();
    };
    cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release);
    function topY(t) { return GROUND - t.h * BOX; }
    function end() { if (over) return; over = true; var bonus = hit === 4 ? Math.min(3, shots) : 0; if (bonus) { msg = 'Bonus +' + bonus + '!'; msgT = 1500; } E.later(function () { E.finish(hit * 3 + bonus, 15); }, 1300); }
    H.update = function (dt, now) {
      msgT = Math.max(0, msgT - dt);
      towers.forEach(function (t) { if (t.fall) t.fall += dt; });
      if (!ball) return;
      var s = dt / 1000; ball.t += dt; ball.vy += GRAV * s; ball.x += ball.vx * s; ball.y += ball.vy * s;
      if (ball.t % 60 < dt) trail.push([ball.x, ball.y]); if (trail.length > 14) trail.shift();
      towers.forEach(function (t) {
        var ty = topY(t);
        /* goblin */
        if (t.gob && Math.abs(ball.x - t.x) < 4.5 && ball.y > ty - 9 && ball.y < ty + 1) { t.gob = false; t.fall = 1; hit++; W.audio.play('hit'); W.audio.play('coin'); msg = pick(['Bonk!', 'Splat!', 'Got one!', 'Gooey!']); msgT = 800; for (var k = 0; k < 6; k++) E.sp('star', t.x, ty - 4, { vx: rnd(-16, 16), vy: rnd(-18, -6), life: 500 }); upd(); }
        /* crates: land on top or bounce off the side */
        if (ball.x > t.x - BOX / 2 - 1.5 && ball.x < t.x + BOX / 2 + 1.5 && ball.y > ty - 1.5 && ball.y < GROUND) {
          if (ball.vy > 0 && ball.y - ball.vy * s <= ty - 1) { ball.y = ty - 1.5; ball.vy *= -.35; ball.vx *= .6; ball.bounce++; }
          else { ball.vx *= -.4; ball.x += ball.vx > 0 ? 1 : -1; ball.bounce++; }
          W.audio.play('poke');
        }
      });
      if (ball.y >= GROUND - 1.5) { ball.y = GROUND - 1.5; ball.vy *= -.35; ball.vx *= .55; ball.bounce++; E.sp('puff', ball.x, GROUND, { vy: -4, life: 300, col: '#7ad84a' }); }
      if (ball.x > 118 || ball.x < -6 || ball.bounce > 4 || ball.t > 4000) {
        ball = null; st.pose = { eyes: 'open', mouth: 'grin', weapon: false, armF: 3 };
        if (hit >= 4 || shots <= 0) end();
      }
    };
    H.drawBack = function (c, now) {
      grad(c, 0, GROUND, '#8ad0ff', '#e8f6ff'); DC(c, 96, 10, 5, '#fff0a0');
      for (var x = 0; x < 112; x += .5) R(c, x, GROUND - 14 - 5 * Math.sin(x * .06), .5, 16, '#8ab07a');
      R(c, 0, GROUND, 112, GH - GROUND, '#6ab85a'); R(c, 0, GROUND, 112, .6, '#8ad870'); for (var i = 0; i < 40; i++) R(c, (i * 13.1) % 112, GROUND + 1 + (i * 3) % 6, .5, 1, '#4a9a48');
      /* slingshot */
      LN(c, SX, GROUND, SX, SY + 3, '#6a4220', 1.4); LN(c, SX, SY + 3, SX - 3, SY - 4, '#6a4220', 1.2); LN(c, SX, SY + 3, SX + 3, SY - 4, '#6a4220', 1.2);
      towers.forEach(function (t) {
        for (var b = 0; b < t.h; b++) { var by = GROUND - (b + 1) * BOX; R(c, t.x - BOX / 2, by, BOX, BOX, '#b07a40'); R(c, t.x - BOX / 2, by, BOX, .5, '#d8a060'); LN(c, t.x - BOX / 2, by, t.x + BOX / 2, by + BOX, '#7a5228', .4); R(c, t.x - BOX / 2, by + BOX - .5, BOX, .5, '#7a5228'); }
      });
    };
    H.drawMid = function (c, now) {
      towers.forEach(function (t) {
        var ty = topY(t);
        if (t.gob) { var bob = Math.sin(now / 300 + t.x) * .4; EL(c, t.x, ty - 4 + bob, 3, 3.4, '#7ac04a'); LN(c, t.x - 2.5, ty - 5 + bob, t.x - 5, ty - 7 + bob, '#7ac04a', 1); LN(c, t.x + 2.5, ty - 5 + bob, t.x + 5, ty - 7 + bob, '#7ac04a', 1); R(c, t.x - 1.8, ty - 5 + bob, 1, 1, '#ffe23a'); R(c, t.x + .8, ty - 5 + bob, 1, 1, '#ffe23a'); R(c, t.x - 1, ty - 2.6 + bob, 2, .5, '#2a1a1a'); }
        else if (t.fall && t.fall < 900) { var k = t.fall / 900, fx = t.x + k * 10, fy = ty - 4 - Math.sin(k * Math.PI) * 8 + k * (GROUND - ty); c.globalAlpha = 1 - k * .6; EL(c, fx, fy, 3, 3.4, '#7ac04a'); LN(c, fx - 2, fy - 1, fx - 1, fy, '#1a1a1a'); LN(c, fx + 1, fy - 1, fx + 2, fy, '#1a1a1a'); c.globalAlpha = 1; }
      });
      trail.forEach(function (p, i) { c.globalAlpha = i / trail.length * .5; DC(c, p[0], p[1], .7, '#7ad84a'); }); c.globalAlpha = 1;
      /* aim preview: the first part of the path */
      if (drag) { var vx = (SX - drag.x) * 5.2, vy = (SY - drag.y) * 5.2; for (var i2 = 1; i2 < 9; i2++) { var tt = i2 * .07; c.globalAlpha = 1 - i2 / 10; DC(c, SX + vx * tt, SY + vy * tt + GRAV * tt * tt / 2, .6, '#ffffff'); } c.globalAlpha = 1; }
      var bx = drag ? drag.x : ball ? ball.x : SX, by = drag ? drag.y : ball ? ball.y : SY;
      if (drag || (!ball && shots > 0 && !over)) { LN(c, SX - 3, SY - 4, bx, by, '#3a2a1a', .5); LN(c, SX + 3, SY - 4, bx, by, '#3a2a1a', .5); }
      if (drag || ball || (shots > 0 && !over)) { var sq = ball ? clamp(1 + Math.abs(ball.vy) / 200, 1, 1.3) : 1; EL(c, bx, by, 2.2 * sq, 2 / sq, '#5ac83a'); EL(c, bx - .6, by - .6, 1, .7, '#b8ff9a'); R(c, bx - 1, by - .3, .5, .5, '#1a2a1a'); R(c, bx + .6, by - .3, .5, .5, '#1a2a1a'); }
    };
    H.drawFront = function (c) { if (msgT) { c.globalAlpha = Math.min(1, msgT / 300); txt(c, msg, 70, 14, '#ffd84a', 7); c.globalAlpha = 1; } };
  };
})();
} catch (e) { console.error("Warrior: games4.js failed to start", e); }

/* ===================================== FILE: journal2.js ===================================== */
try {
/* Warrior — Journal cleanup (v5.8). Loads after journal.js.
   The journal no longer writes down care (feeding, drinks, washing, petting, sleeping and so on).
   Old care entries are removed, and the Care filter is gone.
   Good, Bad, Growth, Level, Badges and Events stay exactly as before. */
(function () {
  'use strict';
  if (!window.W || !W.Game) return;
  /* 1. stop writing care entries */
  var log0 = W.Game.log;
  W.Game.log = function (k) { if (k === 'care') return; return log0.apply(this, arguments); };
  /* 2. clear out the old ones (once per load, after the save is read) */
  function purge() { var G = W.G; if (!G || !G.journal) return false; var n = G.journal.length; G.journal = G.journal.filter(function (e) { return e && e.k !== 'care'; }); if (G.journal.length !== n && W.Game.save) W.Game.save(); return true; }
  if (!purge()) { var tries = 0, iv = setInterval(function () { if (purge() || ++tries > 40) clearInterval(iv); }, 250); }
  /* 3. hide the Care filter button (and drop back to "All" if it was picked) */
  var host = document.getElementById('v-journal'); if (!host || !window.MutationObserver) return;
  function tidy() {
    var b = host.querySelector('.jx-f[data-f="care"]'); if (!b) return;
    var wasOn = b.classList.contains('on'); b.remove();
    if (wasOn) { var all = host.querySelector('.jx-f[data-f="all"]'); if (all) all.click(); }
  }
  new MutationObserver(tidy).observe(host, { childList: true, subtree: true });
  tidy();
})();
} catch (e) { console.error("Warrior: journal2.js failed to start", e); }
