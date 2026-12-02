/* Warrior — mini games (11): Dummy Duel, Left or Right?, Rune Memory, Treasure Rain, Slime Splat, Cups & Coin,
   Rush Run, Quick Draw, Relic Match, Dragon's Hoard, Bullseye */
'use strict';
W.MG = (function () {
  const GAMES = {
    duel: { name: 'Dummy Duel', em: '🗡️', tag: 'Timing', desc: 'Time your strikes on the training dummy. 5 rounds.', max: 15, theme: 'day' },
    rain: { name: 'Treasure Rain', em: '💰', tag: 'Arcade', desc: 'Drag to catch falling coins and gems. Dodge the bombs!', max: 35, h: 90, theme: 'day' },
    splat: { name: 'Slime Splat', em: '🟢', tag: 'Reflex', desc: 'Whack the slimes as they pop up. Spare the skull slimes!', max: 30, h: 84, theme: 'day' },
    run: { name: 'Rush Run', em: '🏃', tag: 'Arcade', desc: 'Tap to jump over rocks and logs. You have 3 lives.', max: 15, theme: 'day' },
    draw: { name: 'Quick Draw', em: '🤠', tag: 'Reflex', desc: 'Wait for DRAW! then strike before your rival does.', max: 15, theme: 'dusk' },
    bull: { name: 'Bullseye', em: '🏹', tag: 'Aim', desc: 'Fire at the moving target. 6 arrows to land.', max: 18, theme: 'day' },
    cups: { name: 'Cups & Coin', em: '🎩', tag: 'Focus', desc: 'Follow the coin as the cups shuffle. 5 rounds.', max: 5, theme: 'dusk' },
    match: { name: 'Relic Match', em: '🃏', tag: 'Memory', desc: 'Flip cards and find all six matching pairs.', max: 12, theme: 'cave' },
    rune: { name: 'Rune Memory', em: '🔮', tag: 'Memory', desc: 'Repeat the glowing rune pattern. How far can you go?', max: 8, theme: 'day' },
    hoard: { name: "Dragon's Hoard", em: '🐉', tag: 'Luck', desc: 'Grab treasure but do not wake the dragon. Bank in time!', max: 28, theme: 'cave' },
    lr: { name: 'Left or Right?', em: '👈', tag: 'Luck', desc: 'Guess which way your Warrior will point. Classic!', max: 5, theme: 'day' }
  };
  const THEMES = {
    day: { sky: ['#6cc6ff', '#8fd6ff', '#b8e8ff'], mt: '#7f9bc4', grass: '#59b24f', grass2: '#6ec762', path: '#cfae74', pathD: '#b8955c', cloud: true },
    dusk: { sky: ['#4a3278', '#b8507a', '#ffb25a'], mt: '#523a78', grass: '#3f7a46', grass2: '#4f9250', path: '#a8825a', pathD: '#8a6644' },
    night: { sky: ['#0a1234', '#18235a', '#2a3a7a'], mt: '#1c2750', grass: '#1f4a34', grass2: '#2a5a40', path: '#6a5a48', pathD: '#54463a', stars: true },
    cave: { sky: ['#160c2c', '#241640', '#33205a'], mt: '#2a1a44', grass: '#2f2540', grass2: '#3a2e50', path: '#5a4a72', pathD: '#46385c', stars: true }
  };
  let cur = null;

  const ell = (c, cx, cy, rx, ry, col) => { c.fillStyle = col; for (let y = -ry; y < ry; y += .5) { const w = rx * Math.sqrt(Math.max(0, 1 - ((y + .25) / ry) * ((y + .25) / ry))) * 2; if (w > 0) c.fillRect(cx - w / 2, cy + y, w, .5); } };
  function bg(ctx, t, GH, theme) {
    const T = THEMES[theme || 'day'], hz = GH - 14;
    ctx.fillStyle = T.sky[0]; ctx.fillRect(0, 0, 112, hz * .45); ctx.fillStyle = T.sky[1]; ctx.fillRect(0, hz * .45, 112, hz * .3); ctx.fillStyle = T.sky[2]; ctx.fillRect(0, hz * .75, 112, hz * .25 + 1);
    if (T.stars) { ctx.fillStyle = '#cfd8ff'; for (let i = 0; i < 26; i++) { const tw = Math.sin(t / 500 + i * 1.7) > .2; if (tw) ctx.fillRect((i * 37) % 112, (i * 17) % Math.max(8, hz - 12), .5 + (i % 4 === 0 ? .5 : 0), .5); } }
    ctx.fillStyle = T.mt; for (let x = 0; x < 112; x += .5) { const h = 8 + 6 * Math.sin(x * .09 + 1) + 3 * Math.sin(x * .27); ctx.fillRect(x, hz - h, .5, h + 2); }
    ctx.fillStyle = T.grass; ctx.fillRect(0, hz, 112, 14); ctx.fillStyle = T.grass2; ctx.fillRect(0, hz, 112, 2); ctx.fillStyle = T.path; ctx.fillRect(0, hz + 8, 112, 6); ctx.fillStyle = T.pathD; ctx.fillRect(0, hz + 13, 112, 1);
    ctx.fillStyle = T.grass2; for (let i = 0; i < 40; i++) ctx.fillRect((i * 37) % 112, hz + 3 + (i * 7) % 4, .5, 1.5);
    if (T.cloud) { ctx.fillStyle = '#fff'; const cx = ((t / 400) % 150) - 20; ctx.fillRect(cx, 8, 14, 3); ctx.fillRect(cx + 3, 6, 8, 3); ctx.fillStyle = '#dbe8f4'; ctx.fillRect(cx, 10.5, 14, .5); }
  }

  function open(id) {
    const G = W.G; W.audio.init();
    const cfg = GAMES[id], GH = cfg.h || 60, root = W.$('#overlay-root');
    const ov = document.createElement('div'); ov.className = 'overlay';
    ov.innerHTML = `<div class="mg-screen"><div class="row" style="margin-bottom:8px"><button class="btn ghost" id="mg-x">✕ Quit</button><div class="grow"></div><div style="font-weight:900;letter-spacing:2px;color:var(--gold);text-transform:uppercase">${cfg.name}</div></div>
      <canvas class="mg-canvas" id="mg-c" width="224" height="${GH * 2}" style="aspect-ratio:224/${GH * 2}"></canvas><div class="mg-hud"><span id="h1"></span><span id="h2"></span><span id="h3"></span></div><div id="mg-ui"></div></div>`;
    root.appendChild(ov);
    const cv = W.$('#mg-c', ov), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    const ui = W.$('#mg-ui', ov);
    const st = { x: 40, dir: 1, y: GH - 5, dy: 0, pose: { armF: 0, wAng: 14, eyes: 'open', mouth: 'smile' }, hidden: false };
    let raf = 0, alive = true, timers = [], lastT = performance.now(); const H = {};
    const later = (fn, ms) => { const t = setTimeout(() => { if (alive) fn(); }, ms); timers.push(t); return t; };
    const hud = (a, b, c) => { if (a !== undefined) W.$('#h1', ov).textContent = a; if (b !== undefined) W.$('#h2', ov).textContent = b; if (c !== undefined) W.$('#h3', ov).textContent = c; };
    const gp = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 112, y: (e.clientY - r.top) / r.height * GH }; };
    const sp = (kind, x, y, o) => W.Particles.add(Object.assign({ kind, x, y, life: 600 }, o || {}));
    function loop(now) {
      if (!alive) return; raf = requestAnimationFrame(loop);
      const dt = Math.min(50, now - lastT) * (W.MG.ts || 1); lastT = now;
      ctx.save(); ctx.scale(2, 2); bg(ctx, now, GH, cfg.theme); if (H.drawBack) H.drawBack(ctx, now); ctx.restore();
      if (H.update) H.update(dt, now);
      W.Particles.update(dt);
      if (H.drawRival) H.drawRival(ctx, now);
      if (!st.hidden) W.drawWarrior(ctx, G.dna, { x: st.x, y: st.y + (st.dy || 0), dir: st.dir, age: G.age, t: now, pose: st.pose, scars: G.scars, injured: G.injured, sick: G.sick, traits: G.traits, build: G.build, pers: G.pers, path: G.path });
      W.Particles.draw(ctx, now);
      ctx.save(); ctx.scale(2, 2); if (H.drawFront) H.drawFront(ctx, now); ctx.restore();
    }
    raf = requestAnimationFrame(loop);
    function close() { alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); W.Particles.clear(); ov.remove(); cur = null; W.UI.refresh(); }
    W.$('#mg-x', ov).onclick = () => { W.audio.play('back'); close(); };
    function finish(score, max) {
      score = Math.max(0, Math.min(max, Math.round(score)));
      const before = G.badges.slice(), res = W.Game.finishGame(id, score, max);
      const newB = W.BADGES.filter(b => G.badges.includes(b.id) && !before.includes(b.id)); if (W.UI.dropBadgeToasts) W.UI.dropBadgeToasts(newB.map(b => b.id));
      W.audio.play(res.won ? 'win' : 'lose'); st.pose = res.won ? { armF: 2, armB: 2, eyes: 'happy', mouth: 'grin' } : { eyes: 'sad', mouth: 'frown', headDy: 2 }; st.dy = 0; st.x = Math.min(Math.max(st.x, 20), 92);
      H.update = null; H.drawFront = null;
      if (res.won) for (let i = 0; i < 18; i++) later(() => W.Particles.add({ kind: 'conf', x: W.rnd(10, 100), y: -2, vy: 20, vx: W.rnd(-8, 8), g: 25, life: 1600, col: W.pick(['#ff5a7a', '#ffd84a', '#4cd37b', '#4aa8ff', '#b46bff']) }), i * 60);
      hud('', '', '');
      ui.innerHTML = `<div class="card resultcard"><h3>${res.perfect ? '💯 Perfect!' : res.won ? 'Nice work!' : 'Good effort!'}</h3><div class="big" style="font-size:34px;margin:8px 0">${score} / ${max}</div>
        <div class="muted">${res.newBest ? '🏆 New personal best!' : `Personal best: ${res.best || 0}/${max}`}</div>
        <div class="fxchips" style="justify-content:center">${W.UI.fxChips(res.out)}</div>
        ${newB.map(b => `<div class="card" style="border-color:var(--gold);padding:8px 10px;margin:6px 0;text-align:left">🏅 Badge unlocked: <b>${W.esc(b.e + ' ' + b.n)}</b> <span class="muted">(+${W.BADGE_TIERS[b.tier].coins} coins)</span></div>`).join('')}
        <div class="btns two" style="margin-top:10px"><button class="btn gold" id="mg-again">Play again</button><button class="btn" id="mg-done">Done</button></div></div>`;
      W.$('#mg-again', ui).onclick = () => { W.audio.play('select'); close(); setTimeout(() => open(id), 30); };
      W.$('#mg-done', ui).onclick = () => { W.audio.play('back'); close(); };
      W.UI.hud(); W.Game.save();
    }
    const E = { G, cv, st, ui, hud, later, finish, gp, sp, GH, H, alive: () => alive };
    const GAME = { duel: g_duel, lr: g_lr, rune: g_rune, rain: g_rain, splat: g_splat, cups: g_cups, run: g_run, draw: g_draw, match: g_match, hoard: g_hoard, bull: g_bull }[id];
    GAME(E);
    cur = { close, finish, id };
  }

  /* ---------- Dummy Duel ---------- */
  function g_duel(E) {
    const { st, ui, hud, later, finish, H } = E; let round = 0, score = 0, pos = 0, v = 0, dirm = 1, zone = { c: .5, w: .3 }, running = false, locked = false, hit = 0, lastTick = performance.now();
    ui.innerHTML = `<div class="track" id="d-t"><div class="zone" id="d-z"></div><div class="zone perfect" id="d-p"></div><div class="marker" id="d-m"></div></div><button class="btn gold bigbtn" id="d-go">⚔️ STRIKE!</button><div class="muted" style="text-align:center;margin-top:8px">Tap STRIKE when the marker is in the glowing zone. Green = perfect!</div>`;
    const z = W.$('#d-z', ui), p = W.$('#d-p', ui), m = W.$('#d-m', ui), go = W.$('#d-go', ui);
    H.drawBack = (c) => { const x = 92, y = 55, o = hit ? Math.round(Math.sin(hit * 30) * 2) : 0; c.fillStyle = '#7a5226'; c.fillRect(x - 1 + o, y - 14, 3, 14); c.fillStyle = '#c9a86a'; c.fillRect(x - 5 + o, y - 16, 11, 4); c.fillRect(x - 3 + o, y - 21, 7, 6); c.fillStyle = '#a8844a'; c.fillRect(x - 5 + o, y - 13, 11, 1); c.fillStyle = '#e04a4a'; c.fillRect(x - 1 + o, y - 19, 3, 3); c.fillStyle = '#7a5226'; c.fillRect(x - 4, y, 9, 2); c.fillStyle = '#e8cc90'; c.fillRect(x - 5 + o, y - 16, 11, .5); c.fillRect(x - 3 + o, y - 21, 7, .5); };
    H.update = dt => { if (hit > 0) hit = Math.max(0, hit - .03); const now = performance.now(), d2 = (now - lastTick) / 1000 * (W.MG.ts || 1); lastTick = now; if (running) { pos += dirm * v * d2; if (pos >= 1) { pos = 1; dirm = -1; } if (pos <= 0) { pos = 0; dirm = 1; } m.style.left = `calc(${pos * 100}% - 4px)`; } };
    function setup() {
      const w = Math.max(.12, .3 - round * .035); zone = { c: W.rnd(.3 + w / 2, .7 - w / 2), w };
      z.style.left = (zone.c - zone.w / 2) * 100 + '%'; z.style.width = zone.w * 100 + '%'; p.style.left = (zone.c - zone.w * .16) * 100 + '%'; p.style.width = zone.w * .32 * 100 + '%';
      v = .7 + round * .22; pos = Math.random() < .5 ? 0 : 1; dirm = pos ? -1 : 1; running = true; locked = false; hud(`Round ${round + 1}/5`, '', 'Score ' + score);
    }
    go.onclick = () => {
      if (!running || locked) return; locked = true; running = false; W.audio.init();
      const d = Math.abs(pos - zone.c); let pts = 0;
      if (d <= zone.w * .16) pts = 3; else if (d <= zone.w / 2) pts = 2; else if (d <= zone.w / 2 + .1) pts = 1;
      score += pts; hud(undefined, undefined, 'Score ' + score);
      st.pose = { armF: 3, wAng: 120, eyes: 'angry', mouth: 'grin' }; st.x = 70; W.audio.play('swing');
      later(() => { st.pose = { armF: 1, wAng: 90, eyes: pts ? 'angry' : 'sad', mouth: pts ? 'grin' : 'frown' }; if (pts) { hit = 1; W.audio.play('hit'); W.Particles.burst('star', 84, 36, pts + 1, { speed: 26, life: 500 }); } else W.audio.play('wrong'); }, 140);
      later(() => { st.x = 40; st.pose = { armF: 0, wAng: 14, eyes: 'open', mouth: 'smile' }; }, 600);
      m.style.background = pts === 3 ? '#4cd37b' : pts ? '#ffd84a' : '#ff5c7a';
      later(() => { m.style.background = '#fff'; round++; if (round >= 5) finish(score, 15); else setup(); }, 950);
    };
    setup();
  }

  /* ---------- Left or Right ---------- */
  function g_lr(E) {
    const { G, st, ui, hud, later, finish } = E; let round = 0, score = 0, busy = false;
    ui.innerHTML = `<div class="card" style="text-align:center" id="l-msg">Which way will ${W.esc(G.name)} point?</div><div class="lrrow"><button class="btn gold" id="l-l">◀</button><button class="btn gold" id="l-r2">▶</button></div>`; hud('Round 1/5', '', 'Score 0');
    st.pose = { eyes: 'open', mouth: 'neutral', armF: 0 }; st.x = 56;
    const guess = side => {
      if (busy) return; busy = true; W.audio.init(); W.audio.play('tap');
      const real = Math.random() < .5 ? -1 : 1;
      st.pose = { eyes: 'wide', mouth: 'o', armF: 4 }; E.sp('q', 62, 6, { life: 700 });
      later(() => { st.dir = real; st.x = 56 + real * 6; st.pose = { eyes: 'happy', mouth: 'grin', armF: 1, look: real, wAng: 90 }; W.audio.play('boing'); const ok = real === side; if (ok) { score++; W.audio.play('coin'); W.Particles.burst('star', 56, 22, 4, { speed: 22, life: 500 }); } else W.audio.play('wrong'); W.$('#l-msg', ui).textContent = ok ? `Correct! ${G.name} pointed ${real < 0 ? 'left' : 'right'}.` : `Nope! They pointed ${real < 0 ? 'left' : 'right'}.`; hud(undefined, undefined, 'Score ' + score); }, 800);
      later(() => { round++; st.dir = 1; st.x = 56; st.pose = { eyes: 'open', mouth: 'neutral', armF: 0 }; if (round >= 5) finish(score, 5); else { hud(`Round ${round + 1}/5`); W.$('#l-msg', ui).textContent = `Which way will ${G.name} point?`; busy = false; } }, 2100);
    };
    W.$('#l-l', ui).onclick = () => guess(-1); W.$('#l-r2', ui).onclick = () => guess(1);
  }

  /* ---------- Rune Memory ---------- */
  function g_rune(E) {
    const { st, ui, hud, later, finish } = E;
    const cols = ['#e0476a', '#3a8cff', '#2eb872', '#f0b429'], syms = ['♦', '▲', '●', '★'];
    let seq = [], idx = 0, accepting = false; st.x = 56;
    ui.innerHTML = `<div class="runes">${cols.map((c, i) => `<button class="rune" data-i="${i}" style="background:${c};color:${c}"><span style="color:#fff">${syms[i]}</span></button>`).join('')}</div><div class="muted" style="text-align:center">Watch the runes, then repeat the pattern.</div>`; hud('Watch…', '', 'Best 0');
    const btns = W.$$('.rune', ui);
    const flash = (i, ms = 380) => { btns[i].classList.add('lit'); W.audio.play('rune' + i); setTimeout(() => btns[i].classList.remove('lit'), ms - 80); };
    function playSeq() {
      accepting = false; idx = 0; hud('Watch…'); st.pose = { look: 1, eyes: 'open', mouth: 'neutral' };
      seq.forEach((s, k) => later(() => { flash(s); st.pose = { look: k % 2 ? 1 : -1, eyes: 'open', mouth: 'o' }; }, 700 + k * 560));
      later(() => { accepting = true; hud('Your turn!'); st.pose = { eyes: 'open', mouth: 'smile', armF: 5 }; }, 700 + seq.length * 560);
    }
    function next() { seq.push(Math.floor(Math.random() * 4)); playSeq(); }
    btns.forEach(b => b.onclick = () => {
      if (!accepting) return; W.audio.init(); const i = +b.dataset.i; flash(i, 280);
      if (i === seq[idx]) { idx++; if (idx >= seq.length) { accepting = false; hud(undefined, undefined, 'Best ' + seq.length); W.audio.play('coin'); st.pose = { eyes: 'happy', mouth: 'grin', armF: 2 }; W.Particles.burst('sparkle', 56, 24, 4, { speed: 20, life: 500 }); if (seq.length >= 8) later(() => finish(seq.length, 8), 700); else later(next, 900); } }
      else { accepting = false; W.audio.play('wrong'); st.pose = { eyes: 'sad', mouth: 'frown', headDy: 2 }; later(() => finish(Math.max(0, seq.length - 1), 8), 800); }
    });
    later(next, 600);
  }

  /* ---------- Treasure Rain ---------- */
  function g_rain(E) {
    const { st, ui, hud, finish, H, cv, GH, gp } = E; const DUR = 25000, MAX = 35;
    let t = 0, score = 0, hearts = 3, over = false, items = [], spawn = .5, tx = 56, hurt = 0;
    st.x = 56; st.pose = { armF: 2, armB: 2, eyes: 'happy', mouth: 'smile' };
    ui.innerHTML = `<div class="muted" style="text-align:center">Drag left and right to move. Catch 💰 coins and 💎 gems, dodge 💣 bombs!</div>`;
    const down = e => { try { cv.setPointerCapture(e.pointerId); } catch (x) { } tx = gp(e).x; }, move = e => { if (e.buttons || e.pointerType === 'touch') tx = gp(e).x; };
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move);
    const GEM = ['.bb.', 'bwbb', 'bbbb', '.bb.'], BOMB = ['..y..', '.kkk.', 'kkwkk', 'kkkkk', '.kkk.'];
    H.update = dt => {
      if (over) return; t += dt; const s = dt / 1000;
      const dx = tx - st.x, step = Math.min(Math.abs(dx), 115 * s); if (Math.abs(dx) > .6) { st.x += Math.sign(dx) * step; st.dir = dx > 0 ? 1 : -1; } st.x = Math.max(12, Math.min(100, st.x));
      if (hurt > 0) { hurt -= dt; st.pose = { armF: 4, armB: 4, eyes: 'closed', mouth: 'open' }; if (hurt <= 0) st.pose = { armF: 2, armB: 2, eyes: 'happy', mouth: 'smile' }; }
      spawn -= s; if (spawn <= 0) {
        spawn = Math.max(.26, .5 - t / DUR * .24) * W.rnd(.8, 1.2); const r = Math.random(), bp = .14 + .1 * t / DUR, type = r < bp ? 'bomb' : r < bp + .14 ? 'gem' : 'coin';
        items.push({ type, x: W.rnd(10, 102), y: -4, vy: W.rnd(34, 48) + t / DUR * 26 });
      }
      const catchTop = GH - 5 - 30, catchBot = GH - 5 - 6;
      items = items.filter(it => {
        it.y += it.vy * s;
        if (it.y > catchTop && it.y < catchBot && Math.abs(it.x - st.x) < 10) {
          if (it.type === 'bomb') { hearts--; hurt = 600; W.audio.play('hurt'); W.Particles.burst('star', it.x, it.y, 6, { speed: 30, life: 500 }); }
          else { score += it.type === 'gem' ? 3 : 1; W.audio.play('coin'); W.Particles.burst('sparkle', it.x, it.y, 3, { speed: 16, life: 400 }); }
          return false;
        }
        if (it.y > GH - 3) { if (it.type !== 'bomb') E.sp('dust', it.x, GH - 4, { life: 300 }); return false; }
        return true;
      });
      hud('Time ' + Math.max(0, Math.ceil((DUR - t) / 1000)), '❤️'.repeat(Math.max(0, hearts)) + '🖤'.repeat(3 - Math.max(0, hearts)), 'Score ' + score);
      if (t >= DUR || hearts <= 0) { over = true; E.later(() => finish(score, MAX), 400); }
    };
    H.drawFront = c => { items.forEach(it => { const x = Math.round(it.x), y = Math.round(it.y); c.save(); c.translate(x, y); c.scale(1.7, 1.7); if (it.type === 'coin') W.blit(c, W.MINI.coin, -2, -2); else if (it.type === 'gem') W.blit(c, GEM, -2, -2); else { W.blit(c, BOMB, -2.5, -2.5); if (Math.floor(performance.now() / 120) % 2) { c.fillStyle = '#ffe45e'; c.fillRect(-.5, -4, 1, 1); } } c.restore(); }); };
  }

  /* ---------- Slime Splat ---------- */
  function g_splat(E) {
    const { st, ui, hud, finish, H, cv, GH, gp } = E; const DUR = 22000, MAX = 30;
    const slots = []; [[46, 46], [70, 46], [94, 46], [46, 68], [70, 68], [94, 68]].forEach(p => slots.push({ x: p[0], y: p[1], state: 'empty', t: 0, dur: 0, type: 'green', hit: 0 }));
    let t = 0, score = 0, over = false, spawn = .6, swing = 0, hitCount = 0;
    st.x = 17; st.dir = 1; st.pose = { armF: 0, wAng: 18, eyes: 'open', mouth: 'smile' };
    ui.innerHTML = `<div class="muted" style="text-align:center">Tap the slimes! 🟢 +1 · 🟡 +3 · 💀 skull slimes cost −2.</div>`;
    const COL = { green: ['#4fd06a', '#2a8a3a', '#a8ffb8'], gold: ['#ffd84a', '#c9962b', '#fff3a0'], skull: ['#8a5aa8', '#4a2a6a', '#c9a0e8'] };
    cv.addEventListener('pointerdown', e => {
      if (over) return; const p = gp(e);
      for (const s of slots) if ((s.state === 'up') && !s.hit && Math.abs(p.x - s.x) < 11 && p.y > s.y - 19 && p.y < s.y + 5) {
        s.hit = 1; s.hitT = 0; swing = 220; const pts = s.type === 'gold' ? 3 : s.type === 'skull' ? -2 : 1; score = Math.max(0, score + pts); hitCount++;
        W.audio.play(s.type === 'skull' ? 'wrong' : s.type === 'gold' ? 'coin' : 'hit'); W.Particles.burst(s.type === 'skull' ? 'puff' : 'star', s.x, s.y - 8, 4, { speed: 22, life: 450 });
        E.sp(pts > 0 ? 'plus' : 'excl', s.x - 1, s.y - 20, { vy: -14, life: 500 }); return;
      }
      swing = 160; W.audio.play('swing');
    });
    H.drawBack = c => { slots.forEach(s => { ell(c, s.x, s.y + 1, 10, 3.5, '#2a1a10'); ell(c, s.x, s.y, 9, 2.8, '#4a2e1a'); }); };
    H.update = dt => {
      if (over) return; t += dt; const s = dt / 1000;
      if (swing > 0) { swing -= dt; const c = 1 - Math.max(0, swing) / 220; st.pose = { armF: 3, wAng: -30 + c * 160, eyes: 'angry', mouth: 'grin' }; if (swing <= 0) st.pose = { armF: 0, wAng: 18, eyes: 'open', mouth: 'smile' }; }
      spawn -= s; if (spawn <= 0) {
        spawn = Math.max(.34, .62 - .28 * t / DUR) * W.rnd(.8, 1.2); const free = slots.filter(q => q.state === 'empty');
        if (free.length) { const q = W.pick(free), r = Math.random(); q.state = 'up'; q.t = 0; q.hit = 0; q.type = r < .1 ? 'gold' : r < .28 ? 'skull' : 'green'; q.dur = Math.max(.62, 1.2 - .55 * t / DUR) * 1000 * (q.type === 'gold' ? .8 : 1); }
      }
      slots.forEach(q => { if (q.state !== 'up') return; q.t += dt; if (q.hit) { q.hitT += dt; if (q.hitT > 200) q.state = 'empty'; } else if (q.t > q.dur + 260) q.state = 'empty'; });
      hud('Time ' + Math.max(0, Math.ceil((DUR - t) / 1000)), '', 'Score ' + score);
      if (t >= DUR) { over = true; E.later(() => finish(score, MAX), 500); }
    };
    H.drawFront = c => {
      slots.forEach(q => {
        if (q.state !== 'up') return; const col = COL[q.type]; let h = 15; const rise = Math.min(1, q.t / 140), sink = q.t > q.dur ? Math.max(0, 1 - (q.t - q.dur) / 120) : 1; h = 15 * rise * sink; if (q.hit) h = 15 * rise * Math.max(.25, 1 - q.hitT / 200);
        if (h < 1) return; const sq = q.hit ? 1.4 : 1, rx = 6.5 * sq, cy = q.y - h / 2 + 1;
        ell(c, q.x, cy, rx, h / 2, col[1]); ell(c, q.x - .5, cy - .5, rx - .8, h / 2 - .6, col[0]); ell(c, q.x - 2.5, cy - h * .22, 1.6, 1.1, col[2]);
        if (h > 9 && !q.hit) { c.fillStyle = '#14101c'; c.fillRect(q.x - 3, cy - 1, 1.5, 2); c.fillRect(q.x + 1.5, cy - 1, 1.5, 2); c.fillStyle = q.type === 'skull' ? '#ff4a4a' : '#fff'; c.fillRect(q.x - 3, cy - 1, .5, .5); c.fillRect(q.x + 1.5, cy - 1, .5, .5); c.fillStyle = '#14101c'; c.fillRect(q.x - 1.5, cy + 2, 3, .5); if (q.type === 'skull') { c.fillStyle = '#f4ead0'; c.fillRect(q.x - 5, cy - h / 2 + .5, 1.5, 2.5); c.fillRect(q.x + 3.5, cy - h / 2 + .5, 1.5, 2.5); } if (q.type === 'gold') { c.fillStyle = '#fff'; if (Math.floor(performance.now() / 150) % 2) { c.fillRect(q.x + 4, cy - h / 2, .5, 2); c.fillRect(q.x + 3.2, cy - h / 2 + .8, 2, .5); } } }
        if (q.hit) { c.fillStyle = '#14101c'; c.fillRect(q.x - 3, cy - .5, 2, .5); c.fillRect(q.x + 1, cy - .5, 2, .5); }
        ell(c, q.x, q.y + 1.5, 9.5, 2.4, '#5a3a22'); ell(c, q.x, q.y + 1.2, 8.5, 1.6, '#7a5230');
      });
    };
  }

  /* ---------- Cups & Coin ---------- */
  function g_cups(E) {
    const { st, ui, hud, later, finish, H, cv, GH, gp } = E; const slotX = [48, 70, 92], baseY = GH - 8;
    const cups = [0, 1, 2].map(i => ({ id: i, slot: i, x: slotX[i], y: 0, lift: 0, liftT: 0 }));
    let round = 0, score = 0, coinCup = 0, phase = 'intro', sw = null;
    st.x = 17; st.dir = 1; st.pose = { eyes: 'open', mouth: 'smile', armF: 0 };
    const msg = t => { ui.innerHTML = `<div class="card" style="text-align:center">${t}</div>`; };
    function swaps(list, k, dur, done) {
      if (k >= list.length) return done(); const A = cups.find(c => c.slot === list[k][0]), B = cups.find(c => c.slot === list[k][1]);
      sw = { A, B, t: 0, dur, ax: slotX[A.slot], bx: slotX[B.slot], next() { const sa = A.slot; A.slot = B.slot; B.slot = sa; A.x = slotX[A.slot]; B.x = slotX[B.slot]; A.y = B.y = 0; sw = null; swaps(list, k + 1, dur, done); } };
      if (k % 2 === 0) W.audio.play('tap');
    }
    function startRound() {
      hud(`Round ${round + 1}/5`, '', 'Score ' + score); phase = 'show'; coinCup = Math.floor(Math.random() * 3); cups.forEach(c => { c.liftT = 0; }); msg('Watch the coin…'); st.pose = { look: 1, eyes: 'open', mouth: 'neutral' };
      later(() => { cups[coinCup].liftT = 15; W.audio.play('rune0'); }, 500);
      later(() => { cups[coinCup].liftT = 0; }, 1500);
      later(() => {
        phase = 'shuffle'; msg('Follow the coin…'); const list = []; let last = -1; for (let i = 0; i < 4 + round * 2; i++) { let a, b; do { a = Math.floor(Math.random() * 3); b = Math.floor(Math.random() * 3); } while (a === b || a + b === last); last = a + b; list.push([a, b]); }
        swaps(list, 0, Math.max(210, 520 - round * 70), () => { phase = 'pick'; msg('Which cup hides the coin? Tap it!'); st.pose = { eyes: 'open', mouth: 'o', armF: 5 }; });
      }, 2000);
    }
    cv.addEventListener('pointerdown', e => {
      if (phase !== 'pick') return; const p = gp(e); const c = cups.find(q => Math.abs(p.x - q.x) < 9 && p.y > baseY - 22 && p.y < baseY + 3); if (!c) return;
      phase = 'reveal'; c.liftT = 15; cups[coinCup].liftT = 15; const ok = c.id === coinCup;
      if (ok) { score++; W.audio.play('win'); st.pose = { armF: 2, armB: 2, eyes: 'happy', mouth: 'grin' }; W.Particles.burst('sparkle', c.x, baseY - 14, 6, { speed: 24, life: 600 }); msg('Found it! 🪙'); } else { W.audio.play('wrong'); st.pose = { eyes: 'sad', mouth: 'frown' }; msg('Not that one…'); }
      hud(undefined, undefined, 'Score ' + score); later(() => { round++; if (round >= 5) finish(score, 5); else startRound(); }, 1400);
    });
    H.update = dt => {
      if (sw) { sw.t += dt; const f = Math.min(1, sw.t / sw.dur); sw.A.x = sw.ax + (sw.bx - sw.ax) * f; sw.B.x = sw.bx + (sw.ax - sw.bx) * f; sw.A.y = -Math.sin(f * Math.PI) * 7; sw.B.y = Math.sin(f * Math.PI) * 3.5; if (f >= 1) sw.next(); }
      cups.forEach(c => { c.lift += (c.liftT - c.lift) * Math.min(1, dt / 70); });
    };
    H.drawBack = c => {
      c.fillStyle = '#4a2e1a'; c.fillRect(30, baseY + 3, 78, 4); c.fillStyle = '#8a5a2e'; c.fillRect(30, baseY + 3, 78, 1); c.fillStyle = '#2a1a10'; c.fillRect(30, baseY + 6.5, 78, .5);
      const cc = cups[coinCup]; if (cc.lift > 2.5) { ell(c, cc.x, baseY + 1.5, 3, 1.4, '#c9962b'); ell(c, cc.x, baseY + 1, 3, 1.2, '#ffd84a'); c.fillStyle = '#fff3a0'; c.fillRect(cc.x - 1.5, baseY + .5, 1, .5); }
    };
    H.drawFront = c => {
      const order = cups.slice().sort((a, b) => a.y - b.y);
      order.forEach(q => {
        const top = baseY + 2 - 14 - q.lift + q.y;
        for (let j = 0; j < 14; j++) { const w = 10 + 4 * j / 13, x0 = q.x - w / 2; c.fillStyle = '#b8864a'; c.fillRect(x0, top + j, w, 1); c.fillStyle = '#e0b070'; c.fillRect(x0, top + j, 2, 1); c.fillStyle = '#8a5a2a'; c.fillRect(x0 + w - 3, top + j, 3, 1); }
        c.fillStyle = '#6a4220'; c.fillRect(q.x - 5, top, 10, 1.5); c.fillStyle = '#e8c88a'; c.fillRect(q.x - 5, top, 10, .5); c.fillStyle = '#6a4220'; c.fillRect(q.x - 7, top + 13, 14, 1); c.fillStyle = '#ffd84a'; c.fillRect(q.x - .5, top + 5, 1.5, 4); c.fillRect(q.x - 2, top + 6.5, 4.5, 1);
      });
    };
    later(startRound, 400);
  }

  /* ---------- Rush Run ---------- */
  function g_run(E) {
    const { st, ui, hud, finish, H, cv, GH } = E; const N = 15, WX = 26, ground = GH - 4;
    let worldX = 0, speed = 42, cleared = 0, lives = 3, inv = 0, vy = 0, hgt = 0, over = false, t = 0;
    const obs = []; let pos = 96; const kinds = [{ n: 'rock', w: 7, h: 7 }, { n: 'log', w: 12, h: 6 }, { n: 'crate', w: 9, h: 10 }, { n: 'spike', w: 8, h: 7 }];
    for (let i = 0; i < N; i++) { pos += Math.floor(W.rnd(58, 88)); obs.push(Object.assign({ pos, hit: false, done: false }, W.pick(kinds))); }
    st.x = WX; st.dir = 1; st.pose = { eyes: 'open', mouth: 'grin', armF: 6, armB: 6 };
    ui.innerHTML = `<button class="btn gold bigbtn" id="r-jump">⬆ JUMP!</button><div class="muted" style="text-align:center;margin-top:8px">Tap JUMP (or the screen) to hop over rocks, logs, crates and spikes.</div>`;
    const jump = () => { if (over || hgt > .5) return; vy = 106; W.audio.play('boing'); };
    W.$('#r-jump', ui).addEventListener('pointerdown', e => { e.preventDefault(); jump(); }); cv.addEventListener('pointerdown', jump);
    H.update = dt => {
      if (over) return; const s = dt / 1000; t += dt; speed = 42 + 22 * (cleared / N); worldX += speed * s;
      if (hgt > 0 || vy > 0) { hgt += vy * s; vy -= 245 * s; if (hgt <= 0) { hgt = 0; vy = 0; E.sp('dust', WX, GH - 5, { life: 300 }); } }
      st.dy = -hgt; if (inv > 0) inv -= dt;
      const f = Math.floor(t / 130) % 2; st.pose = hgt > .5 ? { armF: 2, armB: 2, legs: 0, eyes: 'happy', mouth: 'grin' } : { legs: f ? 1 : 2, armF: f ? 0 : 6, armB: f ? 6 : 0, eyes: 'open', mouth: 'grin', bob: f ? -1 : 0 };
      if (inv > 0 && Math.floor(inv / 90) % 2) st.pose.eyes = 'closed';
      obs.forEach(o => {
        const sx = o.pos - worldX;
        if (!o.hit && !o.done && inv <= 0 && sx - o.w / 2 < WX + 4 && sx + o.w / 2 > WX - 4 && hgt < o.h - 1.5) { o.hit = true; lives--; inv = 1100; W.audio.play('hurt'); W.Particles.burst('star', WX, GH - 14, 5, { speed: 26, life: 500 }); }
        if (!o.done && sx + o.w / 2 < WX - 6) { o.done = true; if (!o.hit) { cleared++; E.sp('sparkle', WX + 6, GH - 26, { vy: -10, life: 400 }); } }
      });
      hud('Cleared ' + cleared + '/' + N, '❤️'.repeat(Math.max(0, lives)) + '🖤'.repeat(3 - Math.max(0, lives)), '');
      if (lives <= 0 || obs.every(o => o.done)) { over = true; st.pose = lives <= 0 ? { eyes: 'dizzy', mouth: 'open' } : st.pose; E.later(() => finish(cleared, N), 500); }
    };
    H.drawBack = c => {
      for (let i = 0; i < 9; i++) { const x = ((i * 20 - worldX) % 180 + 180) % 180 - 20; c.fillStyle = '#9c7a46'; c.fillRect(x, GH - 3, 6, .5); c.fillStyle = '#6ec762'; c.fillRect(x + 8, GH - 12 - (i % 3), .5, 2); c.fillRect(x + 9, GH - 11 - (i % 3), .5, 1.5); }
      for (let i = 0; i < 5; i++) { const x = ((i * 31 - worldX * .5) % 150 + 150) % 150 - 20; c.fillStyle = '#4aa043'; ell(c, x, GH - 15, 5, 3, '#3f9a46'); }
    };
    H.drawFront = c => {
      obs.forEach(o => {
        const sx = o.pos - worldX; if (sx < -20 || sx > 130) return; const x = sx - o.w / 2, b = ground;
        if (o.n === 'rock') { ell(c, sx, b - 3, 4, 3.6, '#7a7a8a'); ell(c, sx - .8, b - 3.6, 3, 2.6, '#9a9aa8'); c.fillStyle = '#5a5a68'; c.fillRect(sx + 1, b - 3, 1.5, 3); }
        else if (o.n === 'log') { c.fillStyle = '#6a4424'; c.fillRect(x, b - 6, o.w, 6); c.fillStyle = '#8a6038'; c.fillRect(x, b - 6, o.w, 1.5); c.fillStyle = '#4a2e14'; c.fillRect(x, b - 1.5, o.w, 1.5); ell(c, x + .5, b - 3, 1.8, 3, '#c9a068'); ell(c, x + .5, b - 3, .9, 1.5, '#8a6038'); }
        else if (o.n === 'crate') { c.fillStyle = '#a8803e'; c.fillRect(x, b - 10, o.w, 10); c.fillStyle = '#d0a860'; c.fillRect(x, b - 10, o.w, 1); c.fillStyle = '#6a4a20'; c.fillRect(x, b - 10, 1, 10); c.fillRect(x + o.w - 1, b - 10, 1, 10); c.fillRect(x, b - 1, o.w, 1); c.fillRect(x + 1, b - 10, o.w - 2, 1); for (let k = 0; k < 8; k++) { c.fillRect(x + 1 + k * .5 * 1, b - 9 + k, .5, .5); } }
        else { for (let k = 0; k < 3; k++) { const px = x + 1 + k * 2.6; for (let j = 0; j < 7; j++) { const w = (7 - j) * .55; c.fillStyle = j > 4 ? '#e8eef6' : '#9aa4b4'; c.fillRect(px + 1.3 - w / 2, b - 7 + j, w, 1); } } c.fillStyle = '#4a4a58'; c.fillRect(x, b - 1.5, o.w, 1.5); }
      });
    };
  }

  /* ---------- Quick Draw ---------- */
  function g_draw(E) {
    const { G, st, ui, hud, later, finish, H, cv } = E; let round = 0, score = 0, phase = 'idle', tGo = 0, timers = [], rr = 0;
    st.x = 28; st.dir = 1; st.pose = { eyes: 'open', mouth: 'neutral', armF: 0 };
    const rdna = W.makeDNA(Math.floor(Math.random() * 4e9), Math.random() < .5 ? 'male' : 'female', W.pick(W.RACE_ORDER), { weapon: W.pick(W.WEAPONS).id }); const rival = { x: 86, pose: { eyes: 'angry', mouth: 'neutral', armF: 0, wAng: 10 } };
    ui.innerHTML = `<button class="btn ghost bigbtn" id="d-btn">GET READY…</button><div class="card" id="d-msg" style="text-align:center;margin-top:10px">Wait for the signal. Tap too early and you lose the round!</div>`;
    const btn = W.$('#d-btn', ui), msg = t => { W.$('#d-msg', ui).innerHTML = t; };
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const after = (fn, ms) => { const t = setTimeout(() => { if (E.alive()) fn(); }, ms); timers.push(t); };
    function nextRound() {
      clear(); phase = 'wait'; hud(`Round ${round + 1}/5`, '', 'Score ' + score); btn.className = 'btn ghost bigbtn'; btn.textContent = 'WAIT…'; msg('Steady… 🤠');
      st.pose = { eyes: 'angry', mouth: 'neutral', armF: 0, wAng: 10 }; st.x = 28; rival.pose = { eyes: 'angry', mouth: 'neutral', armF: 0, wAng: 10 }; rival.x = 86;
      after(() => {
        phase = 'go'; tGo = performance.now(); btn.className = 'btn gold bigbtn'; btn.textContent = '⚔️ DRAW!'; W.audio.play('alert'); E.sp('excl', 28, 12, { life: 500 }); E.sp('excl', 86, 12, { life: 500 });
        rr = W.rnd(330, 560) - round * 15; after(() => { if (phase === 'go') resolve(false, rr); }, rr);
      }, W.rnd(1300, 3300));
    }
    function resolve(win, rt, foul) {
      if (phase === 'done') return; phase = 'done'; clear(); btn.className = 'btn ghost bigbtn'; btn.textContent = win ? 'NICE!' : foul ? 'TOO EARLY!' : 'TOO SLOW!';
      let pts = 0; if (win) { pts = rt < 250 ? 3 : rt < 330 ? 2 : 1; score += pts; }
      msg(foul ? 'You drew too early! 0 points.' : win ? `You: <b>${Math.round(rt)} ms</b> vs Rival: ${Math.round(rr)} ms · <b style="color:var(--green)">+${pts}</b>` : `Rival was faster (${Math.round(rr)} ms). 0 points.`);
      if (win) { st.pose = { armF: 3, wAng: 120, eyes: 'angry', mouth: 'grin' }; st.x = 50; W.audio.play('swing'); later(() => { W.audio.play('hit'); rival.pose = { eyes: 'dizzy', mouth: 'open', armF: 4 }; rival.x = 92; W.Particles.burst('star', 80, 30, 5, { speed: 26, life: 500 }); }, 150); }
      else { rival.pose = { eyes: 'angry', mouth: 'grin', armF: 3, wAng: 120 }; rival.x = 64; W.audio.play('swing'); later(() => { W.audio.play('hurt'); st.pose = { eyes: 'closed', mouth: 'open', armF: 4, armB: 4 }; st.x = 20; W.Particles.burst('star', 34, 30, 4, { speed: 24, life: 450 }); }, 150); }
      hud(undefined, undefined, 'Score ' + score); later(() => { round++; if (round >= 5) finish(score, 15); else nextRound(); }, 1700);
    }
    const tap = () => { if (phase === 'wait') resolve(false, 0, true); else if (phase === 'go') resolve(true, performance.now() - tGo); };
    btn.addEventListener('pointerdown', e => { e.preventDefault(); tap(); }); cv.addEventListener('pointerdown', tap);
    const RV = () => ({ x: rival.x, y: 55, dir: -1, age: 28, t: performance.now(), pose: rival.pose, traits: [], pers: {} });
    H.drawRival = ctx2 => { W.drawWarrior(ctx2, rdna, RV()); };
    later(nextRound, 500);
  }

  /* ---------- Relic Match ---------- */
  function g_match(E) {
    const { st, ui, hud, later, finish } = E; const POOL = ['🗡️', '🛡️', '🏹', '🔮', '👑', '🐉', '💎', '🍖', '🧪', '📜', '🪙', '🔥'];
    const set = POOL.slice().sort(() => Math.random() - .5).slice(0, 6), deck = set.concat(set).sort(() => Math.random() - .5);
    let first = -1, lock = false, moves = 0, matched = 0; st.x = 56; st.pose = { eyes: 'open', mouth: 'smile', armF: 5 };
    ui.innerHTML = `<div class="mgrid">${deck.map((e, i) => `<button class="mcard" data-i="${i}"><span class="mb">❓</span><span class="mf">${e}</span></button>`).join('')}</div><div class="muted" style="text-align:center;margin-top:8px">Fewer moves = higher score. 6 moves is perfect-plus!</div>`; hud('Moves 0', 'Pairs 0/6', '');
    const cards = W.$$('.mcard', ui);
    cards.forEach(b => b.onclick = () => {
      const i = +b.dataset.i; if (lock || b.classList.contains('up') || b.classList.contains('done')) return; W.audio.init(); W.audio.play('tap'); b.classList.add('up');
      if (first < 0) { first = i; return; }
      moves++; const a = first; first = -1; hud('Moves ' + moves);
      if (deck[a] === deck[i]) { matched++; cards[a].classList.add('done'); cards[i].classList.add('done'); W.audio.play('coin'); st.pose = { eyes: 'happy', mouth: 'grin', armF: 2 }; W.Particles.burst('sparkle', 56, 24, 5, { speed: 24, life: 500 }); hud(undefined, `Pairs ${matched}/6`); if (matched === 6) { lock = true; later(() => finish(Math.max(0, 12 - (moves - 6)), 12), 900); } else later(() => { st.pose = { eyes: 'open', mouth: 'smile', armF: 5 }; }, 700); }
      else { lock = true; W.audio.play('wrong'); st.pose = { eyes: 'sad', mouth: 'frown', armF: 5 }; later(() => { cards[a].classList.remove('up'); cards[i].classList.remove('up'); lock = false; st.pose = { eyes: 'open', mouth: 'smile', armF: 5 }; }, 850); }
    });
  }

  /* ---------- Dragon's Hoard ---------- */
  function g_hoard(E) {
    const { G, st, ui, hud, later, finish, H } = E; const ROUNDS = 4, MAX = 28;
    let round = 0, banked = 0, pile = 0, grabs = 0, busy = false, wake = 0, roar = 0, seeded = [];
    st.x = 18; st.dir = 1; st.pose = { eyes: 'open', mouth: 'smile', armF: 1 };
    ui.innerHTML = `<div class="btns two"><button class="btn green bigbtn" id="h-grab" style="padding:18px 0;font-size:16px">💰 GRAB</button><button class="btn gold bigbtn" id="h-bank" style="padding:18px 0;font-size:16px">🏦 BANK</button></div><div class="card" id="h-msg" style="text-align:center;margin-top:10px"></div>`;
    const grab = W.$('#h-grab', ui), bank = W.$('#h-bank', ui), msg = t => { W.$('#h-msg', ui).innerHTML = t; };
    const risk = () => .06 + .05 * grabs;
    function refresh() { hud(`Round ${round + 1}/${ROUNDS}`, `Pile ${pile}`, `Banked ${banked}`); bank.disabled = busy || pile === 0; grab.disabled = busy; if (!busy) msg(`Wake chance on the next grab: <b style="color:${risk() > .25 ? 'var(--red)' : 'var(--gold)'}">${Math.round(risk() * 100)}%</b>`); }
    function nextRound() { pile = 0; grabs = 0; seeded = []; busy = false; wake = 0; st.pose = { eyes: 'open', mouth: 'smile', armF: 1 }; st.x = 18; refresh(); }
    function endRound(cb) { busy = true; refresh(); later(() => { round++; if (round >= ROUNDS) finish(banked, MAX); else nextRound(); }, cb); }
    grab.onclick = () => {
      if (busy) return; W.audio.init(); const wakes = Math.random() < risk(); busy = true; st.x = 36; st.pose = { eyes: 'wide', mouth: 'o', armF: 1 };
      if (wakes) {
        wake = 1; roar = 1; pile = 0; W.audio.play('roar'); later(() => W.audio.play('hurt'), 250); W.Particles.burst('star', 62, 38, 8, { speed: 34, life: 600 }); st.pose = { eyes: 'wide', mouth: 'o', armF: 3, armB: 3 }; msg('<b style="color:var(--red)">🐉 The dragon woke up!</b> You lost this round\'s pile.'); hud(undefined, 'Pile 0');
        later(() => { st.x = 10; }, 300); endRound(1700);
      } else {
        const gain = W.rint(1, 4); pile += gain; grabs++; W.audio.play('coin'); W.Particles.burst('sparkle', 56, 40, 4, { speed: 18, life: 500 }); E.sp('plus', 56, 30, { vy: -14, life: 600 });
        for (let k = 0; k < gain; k++) seeded.push(Math.random()); msg(`Grabbed <b style="color:var(--gold)">+${gain}</b>! Shhh…`); later(() => { st.x = 22; st.pose = { eyes: 'open', mouth: 'grin', armF: 1 }; busy = false; refresh(); }, 650); hud(undefined, `Pile ${pile}`);
      }
    };
    bank.onclick = () => { if (busy || pile === 0) return; W.audio.init(); banked += pile; W.audio.play('win'); st.pose = { armF: 2, armB: 2, eyes: 'happy', mouth: 'grin' }; W.Particles.burst('star', 20, 30, 5, { speed: 24, life: 600 }); msg(`🏦 Banked <b style="color:var(--green)">${pile}</b>!`); hud(undefined, undefined, `Banked ${banked}`); endRound(1200); };
    H.update = dt => { if (wake > 0) wake = Math.max(0, wake - dt / 1400); if (roar > 0) roar = Math.max(0, roar - dt / 600); if (!busy && Math.random() < dt / 700 && risk() > .3) E.sp('puff', 66, 42, { vx: -3, vy: -6, life: 700 }); if (wake <= 0 && Math.random() < dt / 1500) E.sp('zzz', 66, 34, { vy: -6, vx: 3, life: 1600 }); };
    H.drawBack = c => {
      const r = Math.min(1, wake > 0 ? 1 : risk() * 2.4), lift = roar * 4, sh = roar > .1 ? Math.round(Math.sin(performance.now() / 30) * roar * 1.5) : 0;
      // treasure pile
      const ph = 2 + pile * .8; ell(c, 48, 55, 17, 4, '#6a4a14'); for (let j = 0; j < ph; j++) { const w = 30 * Math.sqrt(Math.max(.05, 1 - (j / (ph + 4)) * (j / (ph + 4)))); c.fillStyle = j % 2 ? '#e8b82a' : '#ffd84a'; c.fillRect(48 - w / 2, 54 - j, w, 1); } for (let k = 0; k < seeded.length && k < 20; k++) { c.fillStyle = ['#5ee8ff', '#ff8fd0', '#fff3a0'][k % 3]; c.fillRect(40 + seeded[k] * 16, 53 - ph * seeded[(k + 3) % seeded.length] * .8, 1, 1); } c.fillStyle = '#fff3a0'; if (pile > 0 && Math.floor(performance.now() / 300) % 2) c.fillRect(46 + (pile % 5), 53 - ph + 1, .5, .5);
      // dragon
      ell(c, 90 + sh, 48, 21, 9, '#2a7a46'); ell(c, 90 + sh, 46.5, 20, 7.6, '#37a35c'); ell(c, 86 + sh, 43, 10, 3, '#5ac882');
      for (let i = 0; i < 6; i++) { c.fillStyle = '#c9962b'; c.fillRect(78 + i * 5 + sh, 38 - (i % 2), 2, 3); } c.fillStyle = '#2a7a46'; c.fillRect(105 + sh, 46, 7, 4); c.fillRect(108 + sh, 43, 4, 4);
      ell(c, 67 + sh, 44 - lift, 9, 6.4, '#2a7a46'); ell(c, 66.5 + sh, 43.4 - lift, 8.4, 5.6, '#4cbf70'); ell(c, 60 + sh, 46 - lift, 4.4, 3.2, '#4cbf70'); c.fillStyle = '#2a7a46'; c.fillRect(56 + sh, 47 - lift, 4, 1); c.fillStyle = '#14301c'; c.fillRect(57.5 + sh, 44.5 - lift, 1, .8);
      c.fillStyle = '#f4ead0'; c.fillRect(66 + sh, 37.5 - lift, 1.5, 3); c.fillRect(72 + sh, 38 - lift, 1.5, 3);
      const eo = r * 2.2; c.fillStyle = '#14301c'; c.fillRect(64 + sh, 41.5 - lift, 5, .8); if (eo > .3) { c.fillStyle = '#ffd84a'; c.fillRect(64.5 + sh, 41.8 - lift - eo / 2, 4, eo); c.fillStyle = '#14101c'; c.fillRect(66.4 + sh, 41.8 - lift - eo / 2, 1, eo); }
      if (wake > 0) { c.fillStyle = '#ff7a2a'; c.fillRect(52 + sh, 47 - lift, 4, 2); c.fillStyle = '#ffd84a'; c.fillRect(49 + sh, 47.5 - lift, 3, 1); }
    };
    refresh();
  }

  /* ---------- Bullseye ---------- */
  function g_bull(E) {
    const { st, ui, hud, finish, H, cv, GH } = E; const SHOTS = 6, MAX = 18, ax = 30, tx = 94;
    let t = 0, shot = 0, score = 0, arrow = null, stuck = [], busy = false, ay = GH - 5 - 21, last = '';
    st.x = 16; st.dir = 1; st.pose = { eyes: 'angry', mouth: 'neutral', armF: 1, weapon: false };
    ui.innerHTML = `<button class="btn gold bigbtn" id="b-fire">🏹 FIRE!</button><div class="card" id="b-msg" style="text-align:center;margin-top:10px">Tap FIRE! (or the screen) to shoot. The target speeds up!</div>`;
    let phase = 0;
    const msg = t2 => { W.$('#b-msg', ui).innerHTML = t2; }, omega = () => .0021 + .0004 * shot, tY = () => 30 + 13 * Math.sin(phase);
    const fire = () => { if (busy || arrow || shot >= SHOTS) return; W.audio.init(); arrow = { x: ax, t: 0 }; busy = true; W.audio.play('swing'); st.pose = { eyes: 'angry', mouth: 'grin', armF: 3, wAng: 80, weapon: false }; };
    W.$('#b-fire', ui).addEventListener('pointerdown', e => { e.preventDefault(); fire(); }); cv.addEventListener('pointerdown', fire);
    H.update = dt => {
      t += dt; phase += dt * omega();
      if (arrow) {
        arrow.t += dt; arrow.x = ax + (tx - 13 - ax) * Math.min(1, arrow.t / 260);
        if (arrow.t >= 260) {
          const d = Math.abs(tY() - ay); let pts = 0, label = 'Miss'; if (d < 3.2) { pts = 3; label = 'BULLSEYE!'; } else if (d < 7.5) { pts = 2; label = 'Great!'; } else if (d < 13) { pts = 1; label = 'Hit'; }
          shot++; score += pts; stuck.push({ dy: ay - tY(), miss: pts === 0 }); arrow = null; W.audio.play(pts ? (pts === 3 ? 'win' : 'hit') : 'wrong'); if (pts) W.Particles.burst(pts === 3 ? 'star' : 'sparkle', tx - 3, ay, pts + 2, { speed: 22, life: 450 });
          msg(`${label}${pts ? ` <b style="color:var(--green)">+${pts}</b>` : ''} · ${SHOTS - shot} arrow${SHOTS - shot === 1 ? '' : 's'} left`); hud('Arrow ' + Math.min(SHOTS, shot + 1) + '/' + SHOTS, '', 'Score ' + score); st.pose = { eyes: 'angry', mouth: 'neutral', armF: 1, weapon: false };
          if (shot >= SHOTS) { E.later(() => finish(score, MAX), 900); } else E.later(() => { busy = false; }, 250);
        }
      }
      if (!arrow && shot < SHOTS) hud('Arrow ' + (shot + 1) + '/' + SHOTS, '', 'Score ' + score);
    };
    H.drawBack = c => { c.fillStyle = '#4a3220'; c.fillRect(97, 10, 1.5, 40); c.fillStyle = '#6a4a30'; c.fillRect(97, 10, .5, 40); };
    H.drawFront = c => {
      const y = tY(); c.fillStyle = '#14101c'; c.fillRect(91.5, y - 14.5, 6, 29); c.fillStyle = '#f4f0e6'; c.fillRect(92, y - 14, 5, 28); c.fillStyle = '#d8403a'; c.fillRect(92, y - 10, 5, 20); c.fillStyle = '#f4f0e6'; c.fillRect(92, y - 6, 5, 12); c.fillStyle = '#ffd84a'; c.fillRect(92, y - 2.5, 5, 5); c.fillStyle = '#fff'; c.fillRect(92, y - 14, 1, 28); c.fillStyle = '#c9962b'; c.fillRect(92, y - .5, 5, 1);
      stuck.forEach(s => { const yy = y + s.dy; c.fillStyle = '#7a5a30'; c.fillRect(82, yy, 10, .8); c.fillStyle = '#d83a3a'; c.fillRect(81, yy - .6, 2.4, .6); c.fillRect(81, yy + .8, 2.4, .6); });
      // bow in hand
      const bx = st.x + 13, by = ay; for (let s = -1; s <= 1; s += .1) { c.fillStyle = '#7a4a20'; c.fillRect(bx + 3 * (1 - s * s), by + s * 9, 1, 1.2); } c.fillStyle = '#eee'; c.fillRect(bx, by - 9, .5, 18);
      if (arrow) { c.fillStyle = '#c8a878'; c.fillRect(arrow.x, ay, 11, .8); c.fillStyle = '#d0d8e0'; c.fillRect(arrow.x + 11, ay - .6, 2, 2); c.fillStyle = '#d83a3a'; c.fillRect(arrow.x - .5, ay - .6, 2.4, .6); c.fillRect(arrow.x - .5, ay + .8, 2.4, .6); }
      else if (shot < SHOTS) { c.fillStyle = '#c8a878'; c.fillRect(bx - 4, by, 9, .8); c.fillStyle = '#d0d8e0'; c.fillRect(bx + 5, by - .6, 2, 2); }
    };
    hud('Arrow 1/6', '', 'Score 0');
  }

  return { GAMES, open, ts: 1, get current() { return cur; } };
})();
