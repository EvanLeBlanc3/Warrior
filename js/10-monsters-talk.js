/* Warrior — 10-monsters-talk.js (v6.2). Loads last.
   1. Mini-games: the Warrior only holds their weapon in weapon games (Dummy Duel, Quick Draw, Slime Splat, Goblin Whack).
   2. Monster timing: the countdown only runs while you're actually on the home screen, the next wait starts
      after the last monster has LEFT (not when it arrived), and the Settings hints show the real range.
   3. Five new, detailed monsters with their own attacks: Stone Golem, Shadow Wraith, Crystal Scorpion,
      Bog Toad and Kobold Bomber. Every attack has a visible wind-up so you can see it coming.
   4. A much bigger library of things the Warrior says: random thoughts, weather, moods, real-life days,
      and running commentary during monster fights.
   5. Telling your Warrior about a Good/Bad event: instead of the dice, the Warrior scratches their chin
      and a thought bubble fills up before the result.
   Contains: weapongames.js, monstertime.js, monsters4.js, fighttalk.js, chatter2.js, thinking.js. */
'use strict';

/* ===================================== FILE: weapongames.js ===================================== */
try {
(function () {
  'use strict';
  if (!window.W || !W.MG || !W.drawWarrior) return;
  const WEAPON_GAMES = ['duel', 'draw', 'splat', 'whack'];
  W.WEAPON_GAMES = WEAPON_GAMES;
  /* remember which game is open (the older tracker missed the newest games) */
  const op0 = W.MG.open;
  W.MG.open = function (id) { W._mgId = id; return op0.apply(this, arguments); };
  W.MG.open._tracked = true;
  const dw0 = W.drawWarrior;
  W.drawWarrior = function (ctx, dna, o) {
    try {
      const G = W.G;
      if (o && G && dna === G.dna && !WEAPON_GAMES.includes(W._mgId) && document.querySelector('#overlay-root .mg-screen')) {
        o = Object.assign({}, o, { pose: Object.assign({}, o.pose, { weapon: false }) });
      }
    } catch (e) { }
    return dw0.call(this, ctx, dna, o);
  };
})();
} catch (e) { console.error("Warrior: weapongames.js failed to start", e); }

/* ===================================== FILE: monstertime.js ===================================== */
try {
(function () {
  'use strict';
  if (!window.W || !W.Enemies || !W.Anim) return;
  const En = W.Enemies, A = W.Anim;
  /* Wait = setting × a random "exponential" number, clipped to 0.25–2.5 and rescaled so the AVERAGE is exactly the setting. */
  const LO = .25, HI = 2.5, MEAN = LO + Math.exp(-LO) - Math.exp(-HI);
  const draw = () => Math.min(HI, Math.max(LO, -Math.log(1 - Math.random()))) / MEAN;
  En.reschedule = function () { const g = En.gap(); En.nextAt = g ? performance.now() + g * draw() : 0; };
  const fmt = ms => ms >= 60e3 ? `${Math.round(ms / 6e3) / 10} min`.replace('.0 ', ' ') : `${Math.round(ms / 1e3)} sec`;
  (W.ENEMY_FREQ || []).forEach(f => { if (f.gap) f.hint = `about every ${fmt(f.gap)} on average, anywhere from ${fmt(f.gap * LO / MEAN)} to ${fmt(f.gap * HI / MEAN)}`; });

  /* the countdown pauses whenever you're not looking at the home screen (other tabs, mini-games, music, menus, app closed) */
  const homeOn = () => {
    const h = document.getElementById('v-home'), ov = document.getElementById('overlay-root'), sh = document.getElementById('sheet-root');
    return !!(h && h.classList.contains('active') && !document.hidden && !(ov && ov.childElementCount) && !(sh && sh.childElementCount) && !(W.Music && W.Music.on));
  };
  let last = performance.now();
  setInterval(() => {
    const now = performance.now(), dt = now - last; last = now;
    if (!En.nextAt || En.cur) return;
    if (!homeOn() || dt > 4000) En.nextAt += dt;                 /* frozen while away (dt > 4s = the phone put the app to sleep) */
    const G = W.G; if (G && (G.sleeping || G.ko)) En.nextAt += dt;   /* and while they sleep / are knocked out */
  }, 1000);
  /* the next wait starts when the monster leaves, not when it arrived */
  let had = false;
  const upd0 = A.update;
  A.update = function () {
    const r = upd0.apply(this, arguments);
    try { const has = !!En.cur; if (had && !has && !En.soon) En.reschedule(); had = has; } catch (e) { }
    return r;
  };
})();
} catch (e) { console.error("Warrior: monstertime.js failed to start", e); }

/* ===================================== FILE: monsters4.js ===================================== */
try {
(function () {
  'use strict';
  if (!window.W || !W.ENEMY_KINDS || !W.Enemies || !W.Anim) return;
  const KINDS = W.ENEMY_KINDS, En = W.Enemies, A = W.Anim, GY = () => W.GROUND_Y;
  const scene = () => { try { return W.landscapeFor ? W.landscapeFor(W.G) : ''; } catch (e) { return ''; } };
  const env = () => { try { return W.getEnv(W.G); } catch (e) { return {}; } };
  const mode = () => (W.G && W.G.settings && W.G.settings.enemyAges) || 'proper';
  const age = () => (W.G ? (W.G.age || 0) : 0);
  const NEW = {
    golem: { name: 'Stone Golem', e: '🗿', hp: 4, fly: false, speed: 11, h: 22, coins: [6, 10], scary: .4, grown: true, power: 8, ok: () => true },
    wraith: { name: 'Shadow Wraith', e: '👤', hp: 3, fly: true, speed: 16, h: 17, coins: [5, 9], scary: .45, grown: true, power: 7, ok: () => { const E = env(); return E.night || E.dusk || E.kind === 'fog' || E.kind === 'storm' || /grave|haunt|manor|grotto/i.test(scene()); } },
    scorpion: { name: 'Crystal Scorpion', e: '🦂', hp: 3, fly: false, speed: 20, h: 11, coins: [5, 8], scary: .35, grown: true, power: 6, ok: () => !env().snow },
    toad: { name: 'Bog Toad', e: '🐸', hp: 2, fly: false, speed: 16, h: 9, coins: [2, 4], scary: .05, grown: false, power: 2, ok: () => !env().snow },
    kobold: { name: 'Kobold Bomber', e: '💣', hp: 2, fly: false, speed: 22, h: 13, coins: [3, 5], scary: .15, grown: false, power: 3, ok: () => env().kind !== 'rain' }
  };
  W.MONSTER4 = Object.keys(NEW);
  Object.keys(NEW).forEach(id => {
    if (KINDS[id]) return;
    const n = NEW[id], k = { name: n.name, e: n.e, hp: n.hp, fly: n.fly, speed: n.speed, h: n.h, coins: n.coins };
    Object.defineProperty(k, 'minAge', { enumerable: true, configurable: true, get() { let ok = false; try { ok = n.ok(); } catch (e) { } if (!ok) return Infinity; return mode() === 'any' || !n.grown ? 0 : 10; } });
    Object.defineProperty(k, 'scary', { enumerable: true, configurable: true, get() { return n.grown && age() < 10 ? 5 : n.scary; } });
    KINDS[id] = k;
    if (W.MONSTER_POWER) W.MONSTER_POWER[id] = n.power;
  });
  const tier0 = W.MONSTER_TIER;
  W.MONSTER_TIER = id => NEW[id] ? (NEW[id].grown ? 'grown' : 'little') : (tier0 ? tier0(id) : 'little');

  /* what happens if the Warrior hides */
  const MISCHIEF = { golem: { happiness: -3, fun: -2 }, wraith: { sadness: 5, energy: -3 }, scorpion: { health: -2 }, toad: { hygiene: -6 }, kobold: { hygiene: -4, fun: -2 } };
  let lastSt = null, lastE = null;
  const upd0 = A.update;
  A.update = function (now) {
    const r = upd0.apply(this, arguments);
    try {
      const e = En.cur;
      if (e !== lastE) { lastE = e; lastSt = e ? e.state : null; }
      if (e && NEW[e.id]) {
        if (lastSt === 'scare' && e.state === 'leave' && MISCHIEF[e.id]) { W.Game.applyFx(MISCHIEF[e.id], 1, false); if (W.UI && W.UI.hud) W.UI.hud(); }
        /* sound + particles at the moment each attack lands */
        if (e.biteT && e.biteT !== e._fxT) { e._fxT = e.biteT; attackFx(e, now); }
        lastSt = e.state;
      }
    } catch (err) { console.error(err); }
    return r;
  };
  const au = fn => { try { const a = W.audio; if (!a || !a.ctx || !(W.G && W.G.settings && W.G.settings.sfx)) return; fn(a); } catch (e) { } };
  function attackFx(e, now) {
    const P = W.Particles, tx = A.x, ty = GY() - 8;
    switch (e.id) {
      case 'golem': au(a => { a.tone(70, .35, 'square', .16, 0, 40); a.noise(.35, .2, 0, 500); });
        for (let i = 0; i < 8; i++) P.add({ kind: 'sparkle', x: e.x + e.dir * 8 + W.rnd(-6, 6), y: GY() - 1, vx: W.rnd(-24, 24), vy: -W.rnd(18, 40), g: 120, life: 700, col: W.pick(['#8a8f9a', '#5a5f6a', '#b0b4bc']) }); break;
      case 'wraith': au(a => { a.tone(520, .3, 'sine', .1, 0, 140); a.tone(260, .3, 'triangle', .06, .05, 90); }); break;
      case 'scorpion': au(a => { a.tone(1400, .12, 'triangle', .1, 0, 2400); a.noise(.08, .1, 0, 6000, 'highpass'); });
        for (let i = 0; i < 6; i++) P.add({ kind: 'sparkle', x: tx - e.dir * 2, y: ty - 4, vx: W.rnd(-22, 22), vy: -W.rnd(6, 26), g: 70, life: 600, col: W.pick(['#7af0ff', '#c4fbff', '#9a7aff']) }); break;
      case 'toad': au(a => { a.tone(180, .08, 'square', .1, 0, 600); a.tone(600, .08, 'square', .08, .09, 150); });
        for (let i = 0; i < 4; i++) P.add({ kind: 'sparkle', x: tx, y: ty - 4, vx: W.rnd(-14, 14), vy: -W.rnd(4, 16), g: 60, life: 500, col: '#9ad060' }); break;
      case 'kobold': au(a => { a.tone(900, .18, 'sine', .05, 0, 300); a.noise(.45, .22, .3, 900); a.tone(90, .3, 'sawtooth', .12, .3, 40); });
        setTimeout(() => { try { P.burst('puff', tx, ty, 8, { speed: 30, g: 0, life: 700 }); for (let i = 0; i < 10; i++) P.add({ kind: 'sparkle', x: tx, y: ty, vx: W.rnd(-36, 36), vy: -W.rnd(10, 40), g: 80, life: 600, col: W.pick(['#ffd84a', '#ff8a2a', '#ff4a2a']) }); } catch (er) { } }, 330); break;
    }
  }

  /* ---------- drawing ---------- */
  const DK = '#1a1222', alt = (t, ms) => Math.floor(t / ms) % 2, sn = v => Math.round(v * 2) / 2;
  const windup = (e, t) => e.state === 'fight' && e.nextBite && e.nextBite - t < 480 && e.nextBite - t > 0 ? 1 - (e.nextBite - t) / 480 : 0;
  const strike = (e, t, ms) => e.biteT && t - e.biteT < ms ? (t - e.biteT) / ms : -1;
  const walking = e => e.state === 'enter' || e.state === 'leave';
  const PAINT = {
    golem(R, ell, fl, t, e, d) {
      const w = windup(e, t), s = strike(e, t, 260), step = walking(e) ? alt(t, 260) : 0;
      const rock = '#7c818d', rockL = '#a2a7b2', rockD = '#555a66', moss = '#5aa04a', mossL = '#7cc85e', rune = `rgba(110,240,255,${(.6 + .4 * Math.sin(t / 180)).toFixed(2)})`;
      const lift = s >= 0 ? 0 : w * 3;
      /* legs */
      R(-5.5, -5 - step, 4, 5 + step, rockD); R(1.5, -5 - (1 - step), 4, 5 + (1 - step), rockD); R(-6, -1, 5, 1, '#3e424c'); R(1, -1, 5, 1, '#3e424c');
      /* body boulder */
      ell(0, -12 - lift * .3, 7.6, 7, rock); ell(-1, -14 - lift * .3, 5.6, 4.4, rockL); ell(1.5, -8.5 - lift * .3, 6, 2.6, rockD);
      if (d) { fl(-3, -15, -1, -12, rune, .6); fl(-1, -12, -2.5, -9.5, rune, .6); fl(2, -14, 3.5, -11, rune, .6); R(-.6, -12.6, 1.2, 1.2, rune); fl(-6, -16, -4, -17.5, rockD, .5); fl(4, -9, 6, -10, rockD, .5); }
      R(-6, -18.6 - lift * .3, 5, 1.6, moss); R(-5, -19.4 - lift * .3, 3, .8, mossL); R(3, -17.6 - lift * .3, 3, 1.2, moss);
      /* head sunk into the shoulders */
      ell(1.6, -20 - lift * .3, 3.4, 2.8, rock); ell(1.2, -20.8 - lift * .3, 2.4, 1.6, rockL);
      if (d) { const glow = w > 0 ? '#ffffff' : '#6ef0ff'; R(1.6, -20.6 - lift * .3, 1.3, .9, glow); R(3.4, -20.6 - lift * .3, 1.1, .9, glow); R(1.4, -21.6 - lift * .3, 3.4, .5, rockD); }
      /* arms: raised for the wind-up, slammed down on the strike */
      for (const side of [-1, 1]) {
        const sx = side < 0 ? -6.5 : 6.5, sy = -15;
        let hx, hy;
        if (s >= 0) { hx = side < 0 ? 2 : 10; hy = -2.5; } else if (w > 0) { hx = side < 0 ? -4 : 6; hy = -21 - w * 5; } else { hx = side < 0 ? -8.5 : 8.5; hy = -7 + Math.sin(t / 400 + side) * .6; }
        fl(sx, sy, hx, hy, side < 0 ? rockD : rock, 3.2); ell(hx, hy, 2.6, 2.4, side < 0 ? rockD : rock); if (d) R(hx - 1, hy - 1.6, 1.6, .8, rockL);
      }
    },
    wraith(R, ell, fl, t, e, d) {
      const w = windup(e, t), fl1 = Math.sin(t / 220), cloak = '#2c1c46', cloakL = '#46306a', cloakD = '#180e2a', glow = '#c86bff';
      /* tattered hem */
      for (let i = 0; i < 7; i++) { const x = -5 + i * 1.6, l = 3 + ((i + Math.floor(t / 160)) % 3) * 1.2; R(x, -4, 1.3, l, i % 2 ? cloakD : cloak); }
      R(-5.2, -12, 10.4, 8.5, cloak); R(-5.2, -12, 2, 8.5, cloakL); R(3.4, -12, 1.8, 8.5, cloakD);
      /* hood */
      ell(.4, -14.5, 4.6, 4.4, cloak); ell(-.6, -15.6, 3, 2.4, cloakL); ell(1.4, -14, 3, 3, '#07040e');
      if (d) { const eg = w > 0 ? '#ffffff' : glow; R(.6, -14.8, 1, .8, eg); R(2.6, -14.8, 1, .8, eg); R(.4, -14.2, 3.6, .4, 'rgba(200,107,255,.35)'); }
      /* bony hands: lift together while charging */
      const hy = w > 0 ? -16 - w * 3 : -8 + fl1;
      fl(3.5, -10, 6.5, hy, cloakL, 1.6); fl(-3.5, -10, -1, hy - 1, cloak, 1.6);
      if (d) { for (let i = 0; i < 3; i++) { fl(6.5, hy, 7.6 + i * .3, hy - 1.6 + i * .8, '#d8d0e8', .5); } R(-1.4, hy - 1.6, 1.2, 1.2, '#d8d0e8'); }
      /* the shadow orb forming between the hands */
      if (w > 0 && d) { const r = 1 + w * 2.4, ox = 3, oy = hy - 2; ell(ox, oy, r + .8, r + .8, 'rgba(200,107,255,.35)'); ell(ox, oy, r, r, '#3a0a5a'); ell(ox - .3, oy - .3, r * .5, r * .5, glow); }
      /* wisps trailing off */
      if (d) for (let i = 0; i < 4; i++) { const ph = ((t / 700) + i / 4) % 1; R(-5 - ph * 5, -10 + i * 2 + Math.sin(t / 150 + i) * 1, 1, .5, `rgba(120,80,180,${(.7 - ph * .7).toFixed(2)})`); }
    },
    scorpion(R, ell, fl, t, e, d) {
      const w = windup(e, t), s = strike(e, t, 220), step = walking(e) ? alt(t, 110) : 0;
      const shell = '#2aa8c8', shellL = '#7af0ff', shellD = '#1a6a8a', glint = '#e8ffff', gem = '#9a7aff';
      /* six legs */
      for (let i = 0; i < 3; i++) { const lx = -3 + i * 2.4, kick = (i + step) % 2 ? .8 : 0; fl(lx, -3, lx - 1.6, -1 + kick * -.5, shellD, .7); fl(lx - 1.6, -1 + kick * -.5, lx - 2.2, 0, shellD, .6); fl(lx + .4, -3, lx + 1.6, -.8, shell, .7); }
      /* segmented body with crystal facets */
      for (let i = 0; i < 4; i++) { ell(-2.4 + i * 2.2, -4, 1.8, 1.7, i % 2 ? shell : shellD); if (d) R(-2.8 + i * 2.2, -5.2, .8, .5, shellL); }
      ell(5, -4.4, 2.4, 2.1, shell); if (d) { R(5.4, -5.4, .8, .8, '#ff3a5a'); R(6.6, -5, .6, .6, '#ff3a5a'); R(4.4, -6, .6, .6, glint); }
      /* pincers snap during the wind-up */
      const snap = w > 0 ? alt(t, 70) : alt(t, 600) && e.state === 'fight';
      for (const py of [-6.5, -2.5]) { fl(6.5, py + 1.5, 9, py, shell, 1); ell(10, py, 1.6, 1.2, shellL); R(10.4, py - (snap ? .3 : 1), 1.8, .6, shellD); R(10.4, py + (snap ? .1 : .6), 1.8, .6, shellD); }
      /* tail: curls back on the wind-up, whips over the head on the strike */
      const back = s >= 0 ? -1 : w, n = 6;
      let px = -4, py2 = -4.5;
      for (let i = 0; i < n; i++) {
        const a = (-.5 - i * .42 + back * .4 - (s >= 0 ? (1 - s) * -1.6 : 0)) , len = 1.9;
        let nx = px - Math.cos(a) * len * (s >= 0 ? -1 : 1), ny = py2 + Math.sin(a) * len;
        if (s >= 0) { nx = px + (i < 3 ? -.6 : 1.8); ny = py2 - (i < 3 ? 2.2 : -.4); }
        ell(nx, ny, 1.3 - i * .08, 1.2 - i * .08, i % 2 ? shell : shellL); px = nx; py2 = ny;
      }
      const sg = w > 0 || s >= 0 ? glint : gem; fl(px, py2, px + (s >= 0 ? 2.4 : 1.4), py2 + (s >= 0 ? 1.2 : -1.6), sg, .9);
      if (d && (w > 0)) ell(px, py2, 2.2 * w, 2.2 * w, 'rgba(154,122,255,.4)');
    },
    toad(R, ell, fl, t, e, d) {
      const w = windup(e, t), hop = walking(e) ? Math.abs(Math.sin(t / 170)) * 2.6 : 0, y = -hop;
      const skin = '#6a8a3a', skinL = '#8eae4e', skinD = '#3e5a22', belly = '#d8d48a';
      /* back legs */
      ell(-4, y - 2, 2.6, 1.8, skinD); R(-6.5, y - .8, 3, .8, skinD);
      /* body */
      ell(0, y - 4.6, 5.4, 3.8, skin); ell(-.6, y - 5.8, 4, 2, skinL); ell(1.6, y - 2.6, 3.4, 1.4, belly);
      if (d) { R(-3, y - 6.6, .8, .8, skinD); R(-1, y - 7.6, .7, .7, skinD); R(-4, y - 4.8, .6, .6, skinD); R(1.2, y - 7, .6, .6, skinD); }
      /* front legs */
      R(3, y - 2, 1.2, 2, skin); R(4.6, y - 1.6, 1.2, 1.6, skin);
      /* throat sac puffs up before the tongue */
      const sac = w > 0 ? 1 + w * 1.8 : (alt(t, 900) ? 1.1 : .8);
      ell(4.8, y - 3, sac, sac * .9, '#e8c060');
      /* big eyes on top */
      for (const ex of [1.6, 4.2]) { ell(ex, y - 8, 1.5, 1.5, skinL); if (d) { R(ex - .6, y - 8.6, 1.2, 1.2, '#ffd23a'); R(ex - .2, y - 8.6, .5, 1.2, DK); } }
      if (d) fl(4, y - 5, 6.6, y - 5.2, skinD, .5);
    },
    kobold(R, ell, fl, t, e, d) {
      const w = windup(e, t), s = strike(e, t, 200), step = walking(e) ? alt(t, 130) : 0;
      const sc = '#d8642e', scL = '#f08a4a', scD = '#9a3a1a', leather = '#6a4424';
      /* tail */
      for (let i = 0; i < 5; i++) R(-3 - i * 1, -3 + i * .5 + Math.sin(t / 200 + i) * .4, 1.2, 1.2, i > 2 ? scD : sc);
      /* legs */
      R(-1.8, -3.5 - step, 1.4, 3.5 + step, scD); R(1, -3.5 - (1 - step), 1.4, 3.5 + (1 - step), scD);
      /* body + satchel full of bombs */
      ell(0, -6.5, 2.8, 3.2, sc); R(-2.6, -7, 5.2, 1, leather); ell(-2.4, -5.4, 1.8, 1.6, leather); if (d) { ell(-2.6, -6.6, .8, .8, '#2a2a34'); R(-2.6, -7.8, .4, .6, '#c8a060'); }
      /* head with goggles and horns */
      ell(1.2, -11, 2.8, 2.4, sc); R(2.6, -10.6, 2.6, 1.4, scL); R(2.6, -9.6, 2.4, .6, scD);
      fl(-.6, -12.6, -2.2, -14.6, '#e8dcc0', .7); fl(.8, -13.2, .2, -15.2, '#e8dcc0', .7);
      R(-.6, -12.4, 4.6, .8, leather); if (d) { ell(2, -11.6, 1.1, 1, '#ffd84a'); ell(2, -11.6, .6, .5, '#4ab0ff'); R(4.2, -10.4, .5, .5, DK); R(3.4, -9.4, .5, .5, '#ffffff'); }
      /* throwing arm: bomb pulled back on the wind-up, empty after the throw */
      let hx = 3.4, hy = -6.8;
      if (w > 0) { hx = -1 - w * 2; hy = -12 - w * 2; } else if (s >= 0) { hx = 5.6; hy = -10; }
      fl(1.8, -7.6, hx, hy, sc, 1);
      if (s < 0 || s > .8) { ell(hx + .6, hy - .6, 1.6, 1.6, '#2a2a34'); if (d) { R(hx + .2, hy - 1.4, .6, .6, '#5a5a6a'); fl(hx + .6, hy - 2.2, hx + 1.2, hy - 3.2, '#c8a060', .4); if (alt(t, 60)) R(hx + 1, hy - 3.8, .8, .8, W.pick(['#ffd84a', '#ff8a2a', '#fff'])); } }
    }
  };
  /* projectiles and ground effects, drawn in screen-world space (not mirrored) */
  function attackLayer(ctx, e, t) {
    const tx = A.x, ty = GY() - 8, P = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(sn(x), sn(y), Math.max(.5, w), Math.max(.5, h)); };
    switch (e.id) {
      case 'golem': { const s = strike(e, t, 520); if (s < 0) break; const r = s * 26, a = 1 - s; ctx.globalAlpha = a; for (const dir of [-1, 1]) { const x = e.x + e.dir * 8 + dir * r; P('#d8dce4', x - 1.5, GY() - 1.5 - Math.sin(s * 3.14) * 2, 3, 1.5); P('#8a8f9a', x - 2, GY() - .5, 4, .8); } ctx.globalAlpha = 1; break; }
      case 'wraith': { const s = strike(e, t, 320); if (s < 0 || s > 1) break; const ox = e.x + e.dir * 3, oy = e.y - 16, x = ox + (tx - ox) * s, y = oy + (ty - oy) * s; ctx.globalAlpha = .35; ctx.fillStyle = '#c86bff'; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#3a0a5a'; ctx.beginPath(); ctx.arc(x, y, 2, 0, 6.3); ctx.fill(); P('#e8c0ff', x - .5, y - .5, 1, 1); for (let i = 1; i < 4; i++) { ctx.globalAlpha = .5 - i * .12; P('#9a5ad8', x - (tx - ox) * .06 * i - .5, y - (ty - oy) * .06 * i - .5, 1.2, 1.2); } ctx.globalAlpha = 1; const s2 = strike(e, t, 600); if (s2 > .5) { const b = (s2 - .5) * 2; ctx.globalAlpha = 1 - b; ctx.strokeStyle = '#c86bff'; ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(tx, ty, 2 + b * 8, 0, 6.3); ctx.stroke(); ctx.globalAlpha = 1; } break; }
      case 'scorpion': { const s = strike(e, t, 260); if (s < 0) break; ctx.globalAlpha = 1 - s; ctx.strokeStyle = '#c4fbff'; ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(tx, ty - 3, 2 + s * 6, 0, 6.3); ctx.stroke(); ctx.globalAlpha = 1; break; }
      case 'toad': { const s = strike(e, t, 300); if (s < 0) break; const reach = s < .5 ? s * 2 : (1 - s) * 2, mx = e.x + e.dir * 6, my = e.y - 3, ex = mx + (tx - mx) * reach, ey = my + (ty - 2 - my) * reach; const n = Math.max(1, Math.ceil(Math.abs(ex - mx) * 2)); for (let i = 0; i <= n; i++) P('#e86a8a', mx + (ex - mx) * i / n - .4, my + (ey - my) * i / n - .4, .9, .9); ctx.fillStyle = '#ff8aa8'; ctx.beginPath(); ctx.arc(ex, ey, 1.3, 0, 6.3); ctx.fill(); break; }
      case 'kobold': { const s = strike(e, t, 340); if (s < 0 || s > 1) break; const ox = e.x + e.dir * 5, oy = e.y - 12, x = ox + (tx - ox) * s, y = oy + (ty - oy) * s - Math.sin(s * 3.14) * 14; ctx.fillStyle = '#1a1222'; ctx.beginPath(); ctx.arc(x, y, 1.9, 0, 6.3); ctx.fill(); ctx.fillStyle = '#2a2a34'; ctx.beginPath(); ctx.arc(x, y, 1.4, 0, 6.3); ctx.fill(); P(alt(t, 50) ? '#ffd84a' : '#ff6a2a', x + .6, y - 2.6, 1, 1); break; }
    }
  }
  function draw(ctx, e, t) {
    const k = e.k, flash = t - e.hitT < 140, dir = e.dir, wu = windup(e, t);
    const shake = e.id === 'golem' && wu > .6 ? (alt(t, 40) ? .5 : -.5) : 0;
    const x0 = e.x + dir * (e.lunge || 0) + shake, y0 = e.y + (e.id === 'wraith' ? Math.sin(t / 300) * 1.5 : 0);
    ctx.save(); ctx.scale(2, 2);
    if (e.state !== 'dead') { ctx.fillStyle = `rgba(10,8,30,${k.fly ? .14 : .26})`; const sw = e.id === 'golem' ? 16 : 12; ctx.fillRect(Math.round(e.x - sw / 2), GY() - 1, sw, .5); ctx.fillRect(Math.round(e.x - sw / 3), GY() - .5, sw * 2 / 3, .5); }
    const base = e.state === 'dead' ? Math.max(0, 1 - (t - e.st) / 400) : e.id === 'wraith' ? .86 + .1 * Math.sin(t / 90) : 1;
    /* wind-up glow so you can see the attack coming */
    if (wu > 0) { ctx.save(); ctx.globalAlpha = .12 + wu * .22; ctx.fillStyle = { golem: '#6ef0ff', wraith: '#c86bff', scorpion: '#9a7aff', toad: '#e8c060', kobold: '#ff8a2a' }[e.id]; ctx.beginPath(); ctx.arc(x0, y0 - k.h / 2, k.h * .75, 0, 6.3); ctx.fill(); ctx.restore(); }
    ctx.globalAlpha = base;
    for (const pass of [0, 1]) {
      const R = (x, y, w, h, c) => {
        if (w <= 0 || h <= 0) return; const X = dir > 0 ? x0 + x : x0 - x - w;
        if (pass === 0) { ctx.fillStyle = DK; ctx.fillRect(sn(X - .5), sn(y0 + y - .5), sn(w + 1), sn(h + 1)); }
        else { ctx.fillStyle = flash ? '#ffffff' : c; ctx.fillRect(sn(X), sn(y0 + y), Math.max(.5, sn(w)), Math.max(.5, sn(h))); }
      };
      const ell = (cx, cy, rx, ry, c) => { for (let y = -ry; y < ry; y += .5) { const w = rx * Math.sqrt(Math.max(0, 1 - ((y + .25) / ry) * ((y + .25) / ry))) * 2; if (w > 0) R(cx - w / 2, cy + y, w, .5, c); } };
      const fl = (xa, ya, xb, yb, c, th = .5) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(xb - xa), Math.abs(yb - ya)) * 2)); for (let i = 0; i <= n; i++) R(xa + (xb - xa) * i / n - th / 2, ya + (yb - ya) * i / n - th / 2, th, th, c); };
      PAINT[e.id](R, ell, fl, t, e, pass === 1);
    }
    ctx.globalAlpha = 1;
    try { attackLayer(ctx, e, t); } catch (er) { }
    if (e.state === 'fight' && e.max > 1) for (let i = 0; i < e.max; i++) { ctx.fillStyle = i < e.hp ? '#ff5a6a' : 'rgba(30,20,40,.6)'; ctx.fillRect(Math.round(e.x - e.max * 1.5 + i * 3), Math.round(e.y - k.h - 6), 2, 1.5); }
    ctx.restore();
  }
  W.drawMonster4 = draw;
  const front = W.drawSceneFront;
  W.drawSceneFront = function (ctx, envv, t) {
    const e = En.cur;
    if (e && PAINT[e.id]) {
      if (En.drawing) { try { draw(ctx, e, t); } catch (err) { console.error(err); } }
      En.cur = null; try { return front.apply(this, arguments); } finally { En.cur = e; }
    }
    return front.apply(this, arguments);
  };
  /* Settings note lists the new ones too */
  const host = document.getElementById('v-settings');
  if (host && window.MutationObserver) new MutationObserver(() => {
    const n = document.getElementById('e-ages-note'); if (!n || n.dataset.m4) return; n.dataset.m4 = '1';
    n.insertAdjacentHTML('beforeend', `<br><b>New:</b> 🐸 Bog Toad, 💣 Kobold Bomber (little) · 🗿 Stone Golem, 👤 Shadow Wraith (night/fog), 🦂 Crystal Scorpion (grown-up)`);
  }).observe(host, { childList: true, subtree: true });
})();
} catch (e) { console.error("Warrior: monsters4.js failed to start", e); }

/* ===================================== FILE: fighttalk.js ===================================== */
try {
(function () {
  'use strict';
  if (!window.W || !W.Enemies || !W.Anim || !W.bus) return;
  const En = W.Enemies, A = W.Anim, pick = a => a[Math.floor(Math.random() * a.length)];
  const stageOf = W.lifeStage || (G => { const a = (G && G.age) || 0; return a < 4 ? 'baby' : a < 12 ? 'kid' : a < 25 ? 'teen' : a < 60 ? 'adult' : 'elder'; });
  const C = W.CHATTER || {};
  const push = (obj, more) => { if (!obj) return; Object.keys(more).forEach(k => { obj[k] = (obj[k] || []).concat(more[k]); }); };
  push(C.BRAVE, {
    baby: ["You don't scare me! …Much!", "I'm tiny but I'm FIERCE!", "Stay back! I have a stick!", "Mom said to be brave. Here goes!", "I'll protect my home!"],
    kid: ["Finally, a real monster!", "I've been practicing for THIS!", "You're going down, ugly!", "Watch and learn, monster!", "My training starts NOW!", "I'm gonna tell everyone I beat you!"],
    teen: ["Oh, you want some of this?", "Bad day to show up, buddy.", "I was literally waiting for this.", "Try me.", "You're about to be a cool story.", "Let's make this quick, I have plans."],
    adult: ["Turn around while you still can.", "You picked the wrong camp.", "I've handled worse before breakfast.", "Steady… steady… now.", "This ends here.", "Not on my watch."],
    elder: ["Ah. Another one. Fetch my weapon.", "I've beaten your grandparents, youngster.", "My bones creak, but my arm doesn't.", "Let's dance, like the old days.", "Experience beats youth. Every time."]
  });
  push(C.SCARED, {
    baby: ["Help! Help! HELP!", "It's so BIG!", "I want my blanket!", "Nope! Hiding!"],
    kid: ["I'm too young to be eaten!", "Can I fight you next week instead?", "I'm calling for backup! You're the backup!", "That's not fair, it's huge!"],
    teen: ["Uh… I left something on the stove.", "I'm not running, I'm repositioning.", "Okay, nope, this is a lot.", "Somebody else's turn!"],
    adult: ["Even warriors need to pick their battles.", "Not today. I'm not ready for that one.", "Fall back! Fall back!", "Bad odds. Taking cover."],
    elder: ["My knees say no.", "I've earned the right to hide.", "In my day, we ran too. Smartly.", "Wisdom is knowing when to duck."]
  });
  push(C.WIN, {
    baby: ["I won! I'm a real warrior now!", "Did you see me?! Did you SEE me?!", "Yay! Snack time?"],
    kid: ["That was AWESOME!", "Best day EVER!", "I'm gonna draw a picture of this!", "Bring me another one!"],
    teen: ["Not even close.", "And THAT is why they tell stories about me.", "Easy. Kinda. Don't look at my hands shaking."],
    adult: ["Done. Back to the quiet.", "One more for the tally.", "Camp's safe again.", "Clean work."],
    elder: ["Still got it.", "That'll show the young ones.", "Fetch me a cup of tea, I've earned it.", "Another story for the grandkids."]
  });
  /* new: lines DURING the fight, help lines, monster-specific taunts, and reactions to getting hit */
  const FIGHT = {
    baby: ["Hya! Hya!", "Take that! And that!", "I'm doing it!", "Bonk bonk bonk!", "Go away go away!"],
    kid: ["Super spin attack!", "Haha, missed me!", "Is that all you got?!", "Ultimate move: SMACK!", "I'm winning! I think!", "Hyaaaah!"],
    teen: ["Too slow!", "Seriously? That's your best?", "Watch the footwork.", "You're kinda bad at this.", "Hah! Over here!", "Getting warmed up."],
    adult: ["Keep your guard up…", "Left, right, strike.", "Find the opening…", "Steady breathing.", "Back off!", "Hold the line!"],
    elder: ["Patience… patience…", "Slow is smooth. Smooth is fast.", "Heh. Predictable.", "My back! …Still swinging!", "I taught that move to your teacher."]
  };
  const OUCH = ["Ow! Hey!", "Ouch! Okay, that one hurt.", "Argh! Lucky hit!", "Oof! I'm fine. I'm FINE.", "Yowch!", "Okay, now I'm mad.", "That's gonna bruise."];
  const LOW = ["I'm… running out of steam…", "Need… a Heal… soon…", "Can't… give up… now…", "This is getting dicey!", "Help me out here!"];
  const HELP = ["You're helping! Keep tapping!", "Yes! Hit it again!", "Teamwork!", "With you on my side, I can't lose!", "Good bonk, partner!", "Two heroes are better than one!"];
  const TAUNT = {
    rat: ["Shoo, cheese thief!", "Your tail's mine, rat!", "Whiskers won't save you!"], bat: ["Get out of my hair!", "Stop flapping and fight!", "Go hang upside-down somewhere else!"],
    goblin: ["Give back the coins!", "Your breath smells like old boots!", "Sneaky won't work on me!"], ghost: ["You can't scare me if I can bonk you!", "Boo yourself!", "Go haunt somebody else!"],
    spider: ["Eight legs, zero chance!", "Stop dangling at me!", "Ew ew ew! Hiyah!"], skeleton: ["Rattle all you want!", "I've got a bone to pick with you!", "No skin in this game, huh?"],
    imp: ["Put that tiny fork down!", "Stop giggling!", "Back to your volcano!"], mimic: ["You're NOT a real chest!", "Bad box! Bad!", "No biting the hero!"],
    dragonling: ["Little dragon, big trouble!", "Don't you dare singe my cape!", "Hot! Hot! Still swinging!"], slime: ["Ew, so sticky!", "Wobble wobble, BONK!", "Gross! Get off my boot!"],
    shroom: ["Don't spore at me!", "Back to the mushroom patch!", "Fungi, not fun guy!"], wisp: ["Hold still, glowy!", "Stop floating away!", "I see you, little light!"],
    crab: ["Snip snip yourself!", "Sideways won't save you!", "Go back to the sea!"], yeti: ["Brr! Big furry bully!", "Snowball THIS!", "Go back to your mountain!"],
    eyeball: ["Stop STARING at me!", "Blink! Just blink once!", "Eye see you!"], firebird: ["Hot hot HOT!", "Somebody bring water!", "Fly away, flame face!"],
    icewolf: ["My fingers are freezing!", "Good doggy? Bad doggy!", "Stop howling!"], zapsnake: ["Ow! It zapped me!", "My hair is standing up!", "Shocking manners!"],
    golem: ["You're a ROCK! Rocks don't move!", "Hit it in the glowing bits!", "Watch out for that slam!", "Like punching a mountain!"],
    wraith: ["Your shadow ball can't hit what it can't see!", "Back into the dark!", "I'm not afraid of you! …Mostly!", "Dodge the orb! Dodge the orb!"],
    scorpion: ["Watch the tail! WATCH THE TAIL!", "Pretty crystals won't save you!", "Snap at me one more time!", "Ow! Shiny AND pointy!"],
    toad: ["Keep your tongue to yourself!", "Ew! Toad spit!", "Ribbit THIS!", "Stop puffing up at me!"],
    kobold: ["Stop throwing bombs!", "Where do you keep getting those?!", "Fire in the hole! FIRE IN THE HOLE!", "My eyebrows!"]
  };
  const MISCHIEF = {
    golem: ["It stomped my campfire flat!", "It knocked over my tent with one finger.", "Who leaves boulders lying around? Oh. It does."],
    wraith: ["That thing made everything feel so cold…", "I feel sad and I don't know why.", "It took my happy thoughts. Rude."],
    scorpion: ["It pinched me on the way out!", "Ow. Crystal splinter.", "It left shiny shards everywhere."],
    toad: ["It licked me. It LICKED me.", "Toad slime in my hair. Great.", "I'm sticky now. Thanks a lot."],
    kobold: ["My face is all sooty!", "It blew up my snack!", "I can't hear… WHAT?"]
  };
  /* swap in the new-monster lines when the old code would have used generic ones */
  const emit0 = W.bus.emit.bind(W.bus);
  W.bus.emit = function (ev, txt) {
    try {
      const e = En.cur;
      if (ev === 'say' && e) {
        if (e.state === 'scare' && MISCHIEF[e.id]) return emit0('say', pick(MISCHIEF[e.id]));
        if (e.state === 'fight' && e.helped && !e._helpSaid) { e._helpSaid = true; if (Math.random() < .6) return emit0('say', pick(HELP)); }
      }
    } catch (er) { }
    return emit0.apply(null, arguments);
  };
  const fill = (s, G) => { const wpn = W.WEAPONS && G.dna ? (W.WEAPONS.find(w => w.id === G.dna.weapon) || { name: 'sword' }).name.toLowerCase() : 'sword'; return s.replace(/\{me\}/g, G.name || 'me').replace(/\{weapon\}/g, wpn); };
  const upd0 = A.update;
  A.update = function (now, G) {
    const r = upd0.apply(this, arguments);
    try {
      const e = En.cur;
      if (e && G && e.state === 'fight' && !G.ko && !G.sleeping && !(W.Visitors && W.Visitors.cur)) {
        if (!e._talkAt) e._talkAt = now + 1800 + Math.random() * 1200;
        if (now >= e._talkAt) {
          e._talkAt = now + 3400 + Math.random() * 2600;
          const st = stageOf(G); let line;
          if (G.stats.health < 25 && Math.random() < .6) line = pick(LOW);
          else if (e.biteT && now - e.biteT < 900 && Math.random() < .5) line = pick(OUCH);
          else if (TAUNT[e.id] && Math.random() < .5) line = pick(TAUNT[e.id]);
          else line = pick(FIGHT[st]);
          W.bus.emit('say', fill(line, G));
        }
      }
    } catch (er) { }
    return r;
  };
})();
} catch (e) { console.error("Warrior: fighttalk.js failed to start", e); }

/* ===================================== FILE: chatter2.js ===================================== */
try {
(function () {
  'use strict';
  if (!window.W || !W.Anim) return;
  const A = W.Anim, C = W.CHATTER || {}, pick = a => a[Math.floor(Math.random() * a.length)];
  const stageOf = W.lifeStage || (G => { const a = (G && G.age) || 0; return a < 4 ? 'baby' : a < 12 ? 'kid' : a < 25 ? 'teen' : a < 60 ? 'adult' : 'elder'; });
  const push = (obj, more) => { if (!obj) return; Object.keys(more).forEach(k => { obj[k] = (obj[k] || []).concat(more[k]); }); };
  push(C.RANDOM, {
    baby: ["Grass is soft. Dirt is crunchy. I've tested both.", "I can count to three. One, two, lots!", "My shadow follows me everywhere. We're best friends.", "What does a cloud feel like? Like a pillow?", "I tried to catch my own tail. I don't have a tail.", "Is that a bug? HI, BUG!", "I'm going to be SO big one day.", "Today I learned rocks don't bounce.", "Everything smells interesting!", "I can almost jump over a pebble!", "Who made the sky so tall?", "I sneezed and scared myself.", "Am I a warrior yet? How about now?", "Hello, tree. You are very tall.", "I made a friend! It's a beetle named Bob.", "My feet are small but they're fast!", "I like it here. It's cozy.", "Why is water wet? Somebody tell me.", "I practiced my scary face. Rawr!", "Sleepy… no! Not sleepy! Adventure!"],
    kid: ["I'm gonna build a fort today. A BIG one.", "When's the next mini-game? I'm ready.", "I bet I'm the fastest warrior in the whole valley.", "Did you know frogs can't close their ears? Me neither!", "I named my {weapon}. It's a secret name.", "Training is fun when nobody's watching me fall.", "I want a pet dragon. A small one. That doesn't bite.", "I can do a cartwheel! Almost!", "Knock knock! …You were supposed to say who's there.", "I'm saving my coins for something AWESOME.", "Ugh, I'm bored. Wanna play?", "I dug a hole. Now what?", "If I eat all my veggies, do I get muscles?", "I drew a map of the camp. It's mostly snacks.", "I'm brave. Except about spiders.", "My sword move is called the Super Whirly Bonk.", "Race you! …Okay, I already won.", "I think the moon follows me home.", "Clouds are just sky sheep.", "Can we go on a REAL quest soon?"],
    teen: ["Not saying I'm the best. Just saying nobody's proven otherwise.", "I need new boots. These are SO last season.", "Why does everyone always tell me what to do?", "Thinking about getting a scar. For the look.", "Training again. Because of course.", "I'm not moody. You're moody.", "Some day I'll leave this valley and see everything.", "My voice cracked during my battle cry. Don't tell anyone.", "Honestly? I'm kind of proud of how far I've come.", "Is it weird that I like rainy days best?", "I could sleep for a week. Easily.", "Everybody's watching. No pressure.", "I wrote a song. It's about angst. And dragons.", "Can't wait to be grown. Also kind of scared to be.", "I've got this. Probably.", "That old warrior gave me a nod today. Huge.", "Every day I'm a little stronger. It's lowkey awesome.", "Nobody understands the pressure of being a hero-in-training.", "I'm basically an expert now. On, like, some things.", "Fine. I'll eat something. Happy?"],
    adult: ["Morning patrol, done. Coffee, next.", "Funny how the quiet days are the best ones.", "My {weapon} and I have been through a lot.", "Some days you're the hero. Some days you're the one who naps.", "Good bread, a warm fire, and a safe camp. That's the dream.", "I should write all these adventures down someday.", "Taking care of this place takes care of me too.", "Every scar's a lesson. Some lessons sting.", "I used to rush everything. Now I take my time.", "Thanks for always checking on me.", "Check the perimeter. Check the snacks. In that order.", "Strength isn't just muscle. It's showing up.", "Being needed is a good feeling.", "Feels like rain later. My shoulder knows.", "There's always one more thing to fix around camp.", "I remember when everything scared me. Now only some things do.", "I like this life. I chose it.", "A quiet hour is worth a hundred victories.", "Keep your blade sharp and your heart soft.", "Somewhere out there, there's a monster with my name on it. Not today, though."],
    elder: ["Did I ever tell you about the time… no? Good. It's a long one.", "My joints are a better weather report than any wizard.", "I've outlived three swords and two capes.", "Young heroes run. Old heroes walk. We both get there.", "Ah, the sun feels good on old bones.", "I forget names, but I never forget a kindness.", "Back then, monsters had manners.", "Every day is a gift. Even the rainy ones.", "I've seen this valley change a hundred times.", "Sit with me a while. No rush.", "My best battles were the ones I talked my way out of.", "A good cup of tea fixes more than you'd think.", "Don't you dare call me old. Call me 'seasoned'.", "I still practice every morning. Slowly. Proudly.", "The little ones remind me why I fought.", "Some days I miss my younger knees.", "Legend? Ha. I'm just someone who kept showing up.", "Let the young ones have the glory. I'll have the nap.", "Every wrinkle is a laugh I had.", "I'd do it all again. Every bit."]
  });
  if (C.SPOOKY) C.SPOOKY.push("Was that a whisper or the wind?", "Why does that rock have eyes? Oh. It's a frog. Phew.", "The shadows look longer tonight.", "Something just went 'hoo'. I hope it's an owl.", "I'm sleeping with my {weapon} tonight.", "The fog is breathing. Fog doesn't breathe. Right?");
  if (W.SAY) {
    const more = {
      hungry: ["My stomach just growled so loud a bird flew away.", "Food. Any food. Even turnips.", "I could eat a whole wagon of bread.", "Is it lunchtime? It's always lunchtime somewhere."],
      thirsty: ["My mouth feels like sand.", "I'd drink a whole well right now.", "One sip. Just one sip of something."],
      tired: ["My eyelids weigh more than my armor.", "Five-minute nap? Ten? Thirty?", "If I sit down, I'm not getting back up."],
      dirty: ["I can smell myself. That's not good.", "I'm wearing half the forest floor.", "Bath time. Please. Before the flies form a union."],
      sad: ["I just need a little extra kindness today.", "Can we do something gentle?", "Some days are heavy. This is one."],
      happy: ["Everything just feels right today!", "I'm smiling and I don't even know why!", "Life is good, friend. Really good."],
      bored: ["Let's DO something. Anything!", "I've counted every blade of grass. Twice.", "Entertain me! Please!"],
      content: ["Nothing wrong. Nothing to fix. Nice.", "Just enjoying the moment.", "A good, steady kind of day."]
    };
    Object.keys(more).forEach(k => { W.SAY[k] = (W.SAY[k] || []).concat(more[k]); });
  }
  /* context lines: things that are actually true right now */
  const DAY = ["Sunday. Rest day? Rest day.", "Monday again. Even heroes hate Mondays.", "Tuesday! Nothing ever happens on Tuesdays. Suspicious.", "Wednesday. Halfway to the weekend!", "Thursday. Almost there!", "It's Friday! Adventure time!", "Saturday! No chores, only quests."];
  function context(G, env) {
    const S = G.stats, T = G.totals || {}, out = [];
    const now = new Date(), h = now.getHours();
    out.push(DAY[now.getDay()]);
    if (h >= 5 && h < 9) out.push("Early start today. The birds aren't even up.", "Morning! Let's make today count.");
    if (h >= 22 || h < 4) out.push("It's really late. Shouldn't you be in bed too?", "Night owls, both of us.");
    if ((G.coins || 0) >= 60) out.push(`I've got ${G.coins} coins! I feel rich!`, "My coin pouch is getting heavy. In a good way.");
    if ((G.coins || 0) < 5) out.push("My coin pouch is empty. Maybe a game or two?", "We're broke. Mini-games pay pretty well now!");
    if ((T.monsters || 0) > 0) out.push(`${T.monsters} monster${T.monsters === 1 ? '' : 's'} beaten so far. Not bad!`, "I keep thinking about my last fight. I could've dodged better.");
    if (S.strength > 70) out.push("I feel strong. Like, lift-a-boulder strong.");
    if (S.wisdom > 70) out.push("I've been thinking deep thoughts lately. Very deep.");
    if (S.bond > 70) out.push("I'm really glad you're my friend.", "We make a great team, you and me.");
    if (G.companion && G.companion.on) out.push("It's nice having a buddy around camp.", "My companion snores. Don't tell them I said that.");
    if (G.instrument) { const ins = (W.INSTRUMENTS || []).find(i => i.id === G.instrument); if (ins) out.push(`I could go for a jam session on my ${ins.name.toLowerCase()}.`, "Tap Music if you want to make a song together!"); }
    if ((G.age || 0) > 0 && G.age % 10 === 0) out.push(`Day ${G.age}! That's a big number!`);
    return pick(out);
  }
  const ctx0 = A.sayContext;
  A.sayContext = function (G, env) {
    try {
      const mood = W.moodOf ? W.moodOf(G) : {}, urgent = ['hungry', 'thirsty', 'tired', 'dirty', 'sick', 'injured'].includes(mood.key);
      if (!urgent && Math.random() < .18) { const l = context(G, env || {}); if (l) return l; }
      const s = ctx0.apply(this, arguments);
      if (s && G && G.dna) { const wpn = W.WEAPONS ? (W.WEAPONS.find(w => w.id === G.dna.weapon) || { name: 'sword' }).name.toLowerCase() : 'sword'; return s.replace(/\{weapon\}/g, wpn).replace(/\{me\}/g, G.name || 'me'); }
      return s;
    } catch (e) { return ctx0.apply(this, arguments); }
  };
  /* a tiny bit chattier than before (still never during fights, music or sleep) */
  setInterval(() => {
    try {
      const G = W.G, now = performance.now();
      if (!G || G.stage !== 'alive' || G.needsName || G.sleeping || G.ko || (W.Music && W.Music.on) || (W.Enemies && W.Enemies.cur) || (W.Visitors && W.Visitors.cur) || A.act === 'music') return;
      const h = document.getElementById('v-home'), ov = document.getElementById('overlay-root'), sh = document.getElementById('sheet-root');
      if (!h || !h.classList.contains('active') || document.hidden || (ov && ov.childElementCount) || (sh && sh.childElementCount)) return;
      if (now - (A.lastSay || 0) < 45000 || Math.random() > .25) return;
      const s = A.sayContext(G, W.getEnv ? W.getEnv(G) : {}); if (s) { A.lastSay = now; W.bus.emit('say', s); }
    } catch (e) { }
  }, 15000);
})();
} catch (e) { console.error("Warrior: chatter2.js failed to start", e); }

/* ===================================== FILE: thinking.js ===================================== */
try {
(function () {
  'use strict';
  if (!window.W || !W.UI || !W.UI.openReport) return;
  const UI = W.UI, esc = W.esc || (s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
  const st = document.createElement('style');
  st.textContent = [
    '.think-wrap{position:relative;display:flex;justify-content:center;padding:18px 0 4px}',
    '.think-face{width:170px;height:150px;overflow:hidden;border-radius:18px;background:radial-gradient(circle at 50% 40%,#3a2a72,#1d1240);border:3px solid var(--line);position:relative}',
    '.think-face canvas{position:absolute;left:0;top:-6px;width:170px;height:240px;image-rendering:pixelated}',
    '.think-bub{position:absolute;left:calc(50% + 62px);top:0;min-width:58px;height:44px;padding:0 10px;border-radius:22px;background:#fff;color:#1a1325;font-weight:900;font-size:22px;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 0 rgba(0,0,0,.35);animation:thinkPop .35s cubic-bezier(.2,1.6,.4,1) both}',
    '.think-bub::before,.think-bub::after{content:"";position:absolute;background:#fff;border-radius:50%}',
    '.think-bub::before{width:14px;height:14px;left:-6px;bottom:-10px}',
    '.think-bub::after{width:8px;height:8px;left:-16px;bottom:-20px}',
    '.think-bub .d{display:inline-block;width:7px;height:7px;margin:0 3px;border-radius:50%;background:#7a6aa8;opacity:.25;transition:opacity .15s}',
    '.think-bub .d.on{opacity:1}',
    '.think-bub.done{font-size:26px;animation:thinkPop .3s cubic-bezier(.2,1.8,.4,1) both}',
    '@keyframes thinkPop{from{transform:scale(.2);opacity:0}to{transform:none;opacity:1}}',
    '@media (max-width:360px){.think-bub{left:calc(50% + 40px)}}'
  ].join('');
  document.head.appendChild(st);
  const hmm = () => { try { const a = W.audio; if (!a.ctx || !(W.G.settings && W.G.settings.sfx)) return; a.tone(330, .18, 'sine', .07, 0, 300); a.tone(300, .22, 'sine', .06, .22, 262); } catch (e) { } };
  const ding = () => { try { const a = W.audio; if (!a.ctx || !(W.G.settings && W.G.settings.sfx)) return; a.tone(880, .12, 'triangle', .08, 0); a.tone(1320, .2, 'triangle', .07, .1); } catch (e) { } };
  const open0 = UI.openReport;
  UI.openReport = function (kind) {
    const r = open0.apply(this, arguments);
    try {
      const sh = document.querySelector('#sheet-root .sheet:last-child') || document.querySelector('#sheet-root .sheet'); if (!sh) return r;
      const go = sh.querySelector('#rp-go'); if (!go) return r;
      go.innerHTML = go.innerHTML.replace('🎲', '💭');
      go.onclick = () => {
        const G = W.G, cat = (sh.querySelector('#rp-cats .pick.sel') || {}).dataset, size = (sh.querySelector('#rp-size .pick.sel') || {}).dataset;
        const c = (cat && cat.c) || ((kind === 'good' ? W.GOOD_CATS : W.BAD_CATS)[0].id), z = (size && size.s) || 'medium';
        const note = (sh.querySelector('#rp-note') || { value: '' }).value.trim();
        W.audio.init(); hmm();
        sh.innerHTML = `<div class="grab"></div><div class="think-wrap"><div class="think-face"><canvas id="th-c"></canvas></div><div class="think-bub" id="th-b"><span class="d"></span><span class="d"></span><span class="d"></span></div></div><div class="muted" style="text-align:center;margin-top:6px">${esc(G.name)} is thinking…</div>`;
        const cv = sh.querySelector('#th-c'), bub = sh.querySelector('#th-b'), dots = sh.querySelectorAll('#th-b .d'), t0 = performance.now();
        let tick = 0;
        const paint = () => {
          const k = tick++;
          const pose = { armF: 5, eyes: k % 7 === 6 ? 'blink' : 'open', mouth: k % 4 < 2 ? 'neutral' : 'o', look: [1, 1, -1, -1, 0][k % 5], headDy: k % 2, weapon: false };
          try { W.portrait(cv, G.dna, { age: G.age, scars: G.scars, injured: G.injured, sick: G.sick, traits: G.traits, build: G.build, pers: G.pers, t: k * 300, pose }, { pad: 6 }); } catch (e) { }
          dots.forEach((d, i) => d.classList.toggle('on', i <= k % 4 - 1 || k % 4 === 3));
        };
        paint();
        const iv = setInterval(() => { if (!document.body.contains(cv)) { clearInterval(iv); return; } paint(); }, 280);
        setTimeout(() => { hmm(); }, 700);
        setTimeout(() => { clearInterval(iv); if (!document.body.contains(bub)) return; bub.classList.add('done'); bub.textContent = '💡'; ding();
          try { W.portrait(cv, G.dna, { age: G.age, scars: G.scars, traits: G.traits, build: G.build, pers: G.pers, pose: { eyes: 'wide', mouth: 'o', armF: 2, weapon: false } }, { pad: 6 }); } catch (e) { } }, 1500);
        setTimeout(() => UI.showResult(W.Game.report(kind, c, z, note)), 1950);
        void t0;
      };
    } catch (e) { console.error(e); }
    return r;
  };
})();
} catch (e) { console.error("Warrior: thinking.js failed to start", e); }
