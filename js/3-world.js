/* Warrior — 3-world.js
   More scenes, more monsters, fixes, more instruments, pixel coins and monster ages.
   Contains, in load order: scene4.js, enemies2.js, fixes.js, scene5.js, enemies3.js, instruments2.js, coins2.js, enemyages.js.
   Each section starts with a ===== FILE: name.js ===== marker so things are easy to find.
   One section failing no longer stops the rest of this file. */
'use strict';

/* ===================================== FILE: scene4.js ===================================== */
try {
/* Warrior — v4.0 landscapes: Pirate Cove, Blossom Temple, Ancient Ruins, Wizard's Tower.
   Hand-drawn pixel art painted in code (no photos, no AI images). Every scene reacts to rain, snow,
   fog, storms, heat, cold, dusk and night. Uses the shared helpers from scene.js. Loads after scene.js. */
(function () {
  'use strict';
  W.LANDSCAPES.push(
    { id: 'cove4', name: 'Pirate Cove', icon: '🏴‍☠️', desc: 'A pirate ship, treasure and a sandy bay.' },
    { id: 'temple4', name: 'Blossom Temple', icon: '🌸', desc: 'Cherry trees, a pagoda and a koi pond.' },
    { id: 'ruins4', name: 'Ancient Ruins', icon: '🏛️', desc: 'Broken columns, vines and glowing runes.' },
    { id: 'tower4', name: "Wizard's Tower", icon: '🧙', desc: 'A crooked tower, potions and floating books.' }
  );
  SKY_TWEAK.cove4 = ['#9fe0f0', .14]; SKY_TWEAK.temple4 = ['#ffd0e0', .16]; SKY_TWEAK.ruins4 = ['#ffe0a8', .12]; SKY_TWEAK.tower4 = ['#b8a0ff', .26];
  const R = fr, EL = ellipse, DC = disc;
  const line = (c, x0, y0, x1, y1, col, th = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) R(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, th, th, col); };
  const tri = (c, cx, top, w, h, col) => { for (let j = 0; j < h; j++) { const ww = w * (j + 1) / h; R(c, cx - ww / 2, top + j, ww, 1, col); } };

  /* ====================== PIRATE COVE ====================== */
  B.cove4 = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night || E.dusk || E.kind === 'storm';
    /* headland cliffs on the right */
    ridge(c, T, HZ - 4, 40, 6.1, pk(E, '#7a8a6a', '#a89a6a', '#6a7a88', '#dfe8f2'), .5, { rough: true });
    /* sea */
    const s0 = HZ - 4, s1 = HZ + 30; P.sea = [s0, s1];
    for (let y = s0; y < s1; y++) { const f = (y - s0) / (s1 - s0); R(c, 0, y, PW, 1, T(W.hexMix(E.wet ? '#4a7a98' : E.cold ? '#6a9ab8' : '#3aa8d0', E.wet ? '#2a5070' : '#1a6a98', f))); }
    for (let i = 0; i < 70; i++) R(c, rnd() * PW, s0 + 2 + rnd() * 26, 2 + rnd() * 5, 1, T('#8ad0f0', .3));
    /* rocky arch out at sea */
    for (let j = 0; j < 30; j++) { const w = 16 - j * .25; R(c, 18 - w / 2, s0 - 22 + j, w, 1, T(j < 2 && snow ? '#f6faff' : '#7a7068')); R(c, 52 - w / 2, s0 - 18 + j, w, 1, T('#7a7068')); }
    for (let x = 12; x < 58; x++) { const a = Math.abs(x - 35) / 23; R(c, x, s0 - 24 + a * a * 6, 1, 5, T('#867a70')); }
    R(c, 12, s0 - 25, 46, 1.5, T(snow ? '#f6faff' : '#4a8a3a'));
    /* the pirate ship (drawn in ANIM so it bobs) */
    P.ship = { x: 150, y: s0 + 16 };
    /* beach */
    for (let x = 0; x < PW; x++) { const y = Math.round(s1 + Math.sin(x * .05) * 2); R(c, x, y, 1, 3, T(snow ? '#e4edf7' : E.wet ? '#b89a68' : '#e8cf8a')); }
    groundBands(c, T, s1 + 3, snow ? SNOW_G : E.wet ? ['#c8a878', '#b89a68', '#a88a5a', '#987a4c'] : ['#f0d898', '#e6cc88', '#dcc07a', '#d0b46c'], rnd);
    stipple(c, T, rnd, s1 + 4, 226, 160, snow ? '#ffffff' : '#c8a868', 0, 1);
    /* seashells + starfish */
    if (!snow) for (let i = 0; i < 10; i++) { const x = rnd() * PW, y = s1 + 10 + rnd() * 70; if (i % 3) { EL(c, x, y, 2, 1.4, T('#ffe8e0')); R(c, x - .5, y - 1, 1, 2, T('#e8b8a8')); } else { R(c, x - 2, y, 5, 1, T('#ff8a5a')); R(c, x, y - 2, 1, 5, T('#ff8a5a')); } }
    /* palm trees */
    P.palms = [palmTrunk(c, T, 14, 224, 70, .4), palmTrunk(c, T, 244, 214, 56, -.45)];
    /* half-buried treasure chest, barrels, rope, skull flag sign */
    const cx = 196, cy = 220;
    R(c, cx - 12, cy - 10, 24, 10, T('#7a4a22')); R(c, cx - 12, cy - 10, 24, 1, T('#a8703a'));
    for (let j = 0; j < 6; j++) { const w = 24 - (j < 3 ? 0 : (j - 2) * 1.2); R(c, cx - w / 2, cy - 16 + j, w, 1, T(j % 2 ? '#8a5428' : '#9a602e')); }
    R(c, cx - 12, cy - 11, 24, 1.5, T('#d8a840')); R(c, cx - 12, cy - 16, 1.5, 16, T('#d8a840')); R(c, cx + 10.5, cy - 16, 1.5, 16, T('#d8a840')); R(c, cx - 2, cy - 10, 4, 4, T('#ffd84a'));
    for (let k = 0; k < 9; k++) DC(c, cx - 8 + k * 2, cy - 17 - (k % 3), 1.5, T(k % 4 ? '#ffd84a' : '#ff5a7a'));
    EL(c, cx, cy + 1, 15, 2.5, T(snow ? '#e4edf7' : '#d8bc78'));
    for (const bx of [8, 21]) { R(c, bx, 210, 11, 14, T('#8a5a2e')); for (const j of [2, 7, 12]) R(c, bx, 210 + j, 11, 1.2, T('#3a3440')); R(c, bx + 8, 210, 3, 14, T('#6a4220')); R(c, bx, 210, 11, 1, T('#b88a52')); if (snow) EL(c, bx + 5.5, 209.5, 5.5, 1.4, '#f6faff'); }
    /* coiled rope */
    for (let r = 5; r > 0; r -= 1.5) { EL(c, 50, 222, r + 2, r * .5 + 1, T('#c8a060')); EL(c, 50, 222, r + 1, r * .5, T('#a8803e')); }
    /* signpost with skull */
    R(c, 222, 168, 2, 30, T('#6a4a28')); R(c, 212, 168, 22, 10, T('#a8803e')); R(c, 212, 168, 22, 1, T('#d0a860'));
    DC(c, 223, 172, 3, T('#f0ece0')); R(c, 221.5, 171, 1.2, 1.2, T('#2a2a2a')); R(c, 223.8, 171, 1.2, 1.2, T('#2a2a2a')); line(c, 216, 176, 230, 176, T('#f0ece0'), .8);
    if (lit) P.lantern = [214, 194]; else P.lantern = null;
    /* lantern on a post */
    R(c, 214, 176, 1.5, 20, T('#4a3020')); R(c, 211, 194, 7, 7, lit ? '#ffd46a' : T('#6a7a8a')); R(c, 211, 194, 7, 1, T('#2a2a34')); R(c, 211, 200, 7, 1, T('#2a2a34'));
    /* footprints toward the chest */
    if (!snow) for (let k = 0; k < 7; k++) EL(c, 110 + k * 12, 206 + (k % 2) * 3, 1.6, 1, T('#c8a868'));
  };
  ANIM.cove4 = function (c, E, t, X, P) {
    const storm = E.kind === 'storm', amp = storm ? 2.2 : E.wet ? 1.2 : .7;
    /* waves */
    if (P.sea) for (let k = 0; k < 8; k++) { const y = P.sea[0] + 3 + k * 3.4; for (let x = (k * 11) % 10; x < PW; x += 10) { const w = 3 + Math.round(Math.abs(Math.sin(t / 420 + x * .12 + k)) * 4); c.fillStyle = E.night ? 'rgba(170,210,255,.2)' : 'rgba(255,255,255,.35)'; c.fillRect(Math.round(x + Math.sin(t / 600 + k) * amp * 2), y, w, 1); } }
    /* ship */
    if (P.ship) {
      const s = P.ship, by = s.y + Math.sin(t / 800) * amp * 1.4, tilt = Math.sin(t / 1100) * amp * .8, hull = E.night ? '#4a2a18' : '#6a3a1c', dark = E.night ? '#2a1808' : '#4a2410';
      for (let j = 0; j < 9; j++) { const w = 54 - j * 2.2; R(c, s.x - w / 2 + tilt * (j / 9), by - 8 + j, w, 1, j < 2 ? '#c8a050' : j % 3 === 0 ? dark : hull); }
      R(c, s.x + 20, by - 14, 10, 6, hull); R(c, s.x + 20, by - 14, 10, 1, '#c8a050');
      for (let k = 0; k < 5; k++) R(c, s.x - 18 + k * 8, by - 5, 2, 2, E.night ? '#ffd46a' : '#1a1008');
      for (const mx of [-10, 8]) { R(c, s.x + mx, by - 44, 1.5, 36, '#4a3020'); const sw = mx < 0 ? 22 : 18, bulge = Math.sin(t / 500) * (storm ? 2 : 1); for (let j = 0; j < 22; j++) { const w = sw * (j < 3 ? .8 : 1) + (j > 4 && j < 18 ? bulge : 0); R(c, s.x + mx - w / 2, by - 42 + j, w, 1, E.night ? '#9a96a0' : j % 7 === 0 ? '#e0d8c8' : '#f4eee0'); } }
      line(c, s.x - 10, by - 44, s.x + 28, by - 14, '#3a2a1a', .6); line(c, s.x + 8, by - 44, s.x - 26, by - 8, '#3a2a1a', .6);
      const fl = Math.floor(t / 250) % 2; R(c, s.x - 10, by - 50, 8, 5, '#1a1a1a'); R(c, s.x - 2, by - 49 + fl, 2, 3, '#1a1a1a'); R(c, s.x - 7.5, by - 49, 2, 2, '#f0f0f0'); R(c, s.x - 7, by - 47, 1, 1, '#f0f0f0');
      c.globalAlpha = .25; R(c, s.x - 26, by + 1, 52, 1, '#ffffff'); c.globalAlpha = 1;
    }
    /* palm fronds sway */
    (P.palms || []).forEach((p, i) => { const sw = Math.sin(t / 700 + i) * (storm ? 3 : 1.2); for (let f = 0; f < 6; f++) { const a = -2.6 + f * .95, len = 16 + (f % 2) * 4; for (let k = 0; k < len; k++) { const x = p[0] + Math.cos(a) * k + sw * k / len, y = p[1] + Math.sin(a) * k * .5 + (k * k) / (len * 1.4); R(c, x, y, 2, 1.5, E.night ? '#1e4a2a' : E.snow ? (k % 3 ? '#3a8a48' : '#f6faff') : k % 4 ? '#3a9a48' : '#5cc060'); } } DC(c, p[0], p[1] + 1, 2, '#6a4a28'); });
    /* seagulls */
    if (!E.night && !E.wet) for (let i = 0; i < 3; i++) { const x = ((t / 40 + i * 90) % (PW + 40)) - 20, y = 40 + i * 14 + Math.sin(t / 500 + i) * 4, f = Math.floor(t / 200 + i) % 2; R(c, x - 3, y - f, 3, 1, '#f4f4f4'); R(c, x, y, 1, 1, '#f4f4f4'); R(c, x + 1, y - f, 3, 1, '#f4f4f4'); }
    /* sparkle on the treasure, lantern glow */
    if (Math.sin(t / 260) > .6) { R(c, 193, 201, 1, 4, '#ffffff'); R(c, 191.5, 202.5, 4, 1, '#ffffff'); }
    if (P.lantern) { c.globalAlpha = .18 + .05 * Math.sin(t / 150); DC(c, P.lantern[0] + 3.5, P.lantern[1] + 3, 14, '#ffd46a'); c.globalAlpha = 1; }
    /* crab scuttling */
    if (!E.snow) { const cx = 60 + ((t / 60) % 120), cy = 214, f = Math.floor(t / 120) % 2; R(c, cx - 3, cy - 3, 6, 3, '#e8502a'); R(c, cx - 5, cy - 4 - f, 2, 2, '#e8502a'); R(c, cx + 3, cy - 4 - f, 2, 2, '#e8502a'); R(c, cx - 1.5, cy - 4.5, 1, 1, '#1a1a1a'); R(c, cx + .5, cy - 4.5, 1, 1, '#1a1a1a'); for (let k = 0; k < 3; k++) { R(c, cx - 4 + k, cy, 1, 1 + f, '#c8401a'); R(c, cx + 1 + k, cy, 1, 2 - f, '#c8401a'); } }
  };

  /* ====================== BLOSSOM TEMPLE ====================== */
  function sakura(c, T, x, yb, s, E, rnd) {
    const tr = T('#4a2a2a'), trL = T('#6a3e3a');
    R(c, x - 2 * s, yb - 26 * s, 4 * s, 26 * s, tr); R(c, x - 2 * s, yb - 26 * s, 1.2 * s, 26 * s, trL);
    line(c, x, yb - 18 * s, x - 15 * s, yb - 30 * s, tr, 1.6); line(c, x, yb - 22 * s, x + 16 * s, yb - 32 * s, tr, 1.6); line(c, x - 8 * s, yb - 24 * s, x - 18 * s, yb - 36 * s, tr, 1);
    const bare = E.snow ? .5 : E.cold ? .25 : 0, pink = ['#ffb8d0', '#ff9ac0', '#ffd0e0', '#f088b0'];
    [[0, -40, 12], [-14, -33, 10], [15, -34, 10], [-6, -48, 8], [8, -47, 9], [-20, -38, 7], [20, -40, 7]].forEach((b, i) => {
      if (rnd() < bare) return; DC(c, x + b[0] * s, yb + b[1] * s, b[2] * s, T(W.shade(pink[i % 4], -.15)));
      DC(c, x + (b[0] - .7) * s, yb + (b[1] - 1) * s, b[2] * s * .85, T(pink[i % 4]));
      for (let k = 0; k < 10; k++) { const a = rnd() * 6.28, r = rnd() * b[2] * s * .8; R(c, x + b[0] * s + Math.cos(a) * r, yb + b[1] * s + Math.sin(a) * r, 1, 1, T(k % 3 ? '#ffe8f0' : '#e070a0')); }
      if (E.snow) EL(c, x + b[0] * s, yb + (b[1] - b[2] * .7) * s, b[2] * s * .6, 1.5, '#f6faff');
    });
  }
  B.temple4 = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night || E.dusk || E.kind === 'storm' || E.kind === 'fog';
    ridge(c, T, HZ - 8, 66, 2.6, '#8a90c0', .64, { peaky: true, snow: true, snowLine: snow || E.cold ? .3 : .5 });
    ridge(c, T, HZ + 2, 32, 4.4, pk(E, '#6a9a78', '#9aa060', '#5a8a80', '#dce6f1'), .44, { rough: true });
    /* five-tier pagoda */
    const px = 176, pb = HZ + 18; P.pagoda = { x: px, y: pb };
    R(c, px - 22, pb - 4, 44, 4, T('#9a94a4')); R(c, px - 22, pb - 4, 44, 1, T('#bab4c4'));
    for (let k = 0; k < 5; k++) {
      const w = 30 - k * 4.5, h = 9 - k * .6, y = pb - 4 - (k + 1) * 13, rw = w + 14;
      R(c, px - w / 2, y + 4, w, h + 1, T('#c83a2a')); R(c, px - w / 2, y + 4, 2, h + 1, T('#e85a4a')); R(c, px + w / 2 - 2, y + 4, 2, h + 1, T('#8a2418'));
      for (let d = -1; d <= 1; d += 2) R(c, px + d * w / 4 - 1.5, y + 6, 3, h - 2, lit ? '#ffd46a' : T('#3a2a2a'));
      for (let j = 0; j < 5; j++) { const ww = rw - (4 - j) * 3; R(c, px - ww / 2, y + j, ww, 1, T(j === 4 ? '#1a3a3a' : '#2a5a5a')); }
      R(c, px - rw / 2 - 2, y + 2, 3, 2, T('#2a5a5a')); R(c, px + rw / 2 - 1, y + 2, 3, 2, T('#2a5a5a'));
      if (snow) R(c, px - rw / 2 + 2, y - 1, rw - 4, 1.5, '#f6faff');
      R(c, px - rw / 2 - 2, y + 4, 1, 2, T('#d8a840')); R(c, px + rw / 2 + 1, y + 4, 1, 2, T('#d8a840'));
    }
    R(c, px - .5, pb - 4 - 5 * 13 - 12, 1.5, 12, T('#d8a840')); for (let k = 0; k < 4; k++) DC(c, px + .25, pb - 4 - 5 * 13 - 10 + k * 3, 1.3, T('#d8a840'));
    /* torii gate on the left */
    const gx = 58, gb = HZ + 30;
    R(c, gx - 16, gb - 34, 4, 34, T('#d8402a')); R(c, gx + 12, gb - 34, 4, 34, T('#d8402a')); R(c, gx - 16, gb - 34, 1.5, 34, T('#f06050'));
    R(c, gx - 22, gb - 38, 44, 4, T('#2a2a2a')); R(c, gx - 24, gb - 40, 48, 2, T('#2a2a2a')); R(c, gx - 26, gb - 41, 4, 2, T('#2a2a2a')); R(c, gx + 22, gb - 41, 4, 2, T('#2a2a2a'));
    R(c, gx - 18, gb - 28, 36, 3, T('#d8402a')); R(c, gx - 2, gb - 34, 4, 6, T('#d8402a'));
    if (snow) R(c, gx - 24, gb - 41, 48, 1.5, '#f6faff');
    groundBands(c, T, HZ + 30, gcols(E, ['#7ab870', '#68a862', '#589856', '#4a884a'], ['#a8b860', '#98a850', '#889844', '#788838'], ['#6aa08a', '#5a907a', '#4a806a', '#3e705c'], SNOW_G), rnd);
    /* koi pond */
    const kx = 120, ky = 200; P.pond = [kx, ky];
    EL(c, kx, ky, 34, 10, T('#6a6474')); EL(c, kx, ky - .5, 31, 8.5, (E.cold || snow) ? T('#bfe0f0') : T('#3a7aa0')); EL(c, kx - 4, ky - 2, 22, 4, (E.cold || snow) ? T('#d8eef8') : T('#5a9ac0'));
    for (let a = 0; a < 6.28; a += .35) { const x = kx + Math.cos(a) * 33, y = ky + Math.sin(a) * 9.5; EL(c, x, y, 3, 1.8, T(a % 1 > .5 ? '#9a94a4' : '#8a8494')); if (snow) EL(c, x, y - 1, 2.5, .8, '#f6faff'); }
    if (!E.cold && !snow) { [[100, 196], [138, 203]].forEach(l => { EL(c, l[0], l[1], 4, 2, T('#3a9a48')); R(c, l[0], l[1] - 1, 4, 1, T('#3a8a40')); }); DC(c, 101, 195, 1.5, T('#ffb8d0')); }
    /* stone path + stone lanterns */
    pathBand(c, T, rnd, snow ? ['#dfe8f3', '#c4d3e5', '#aabcd2'] : E.wet ? ['#8a8494', '#6a6474', '#545060'] : ['#b8b0a4', '#968e82', '#7a7266'], { y0: 172, y1: 188 });
    for (let k = 0; k < 12; k++) EL(c, 6 + k * 22, 180 + (k % 2) * 2, 7, 2.5, T(snow ? '#eef3f9' : '#a8a2b0'));
    P.lanterns = [];
    for (const lx of [22, 236]) { const ly = 212; R(c, lx - 5, ly - 2, 10, 2, T('#8a8494')); R(c, lx - 2, ly - 12, 4, 10, T('#9a94a4')); R(c, lx - 6, ly - 14, 12, 2, T('#8a8494')); R(c, lx - 4, ly - 20, 8, 6, T('#9a94a4')); R(c, lx - 2.5, ly - 19, 5, 4, lit ? '#ffd46a' : T('#3a3440')); tri(c, lx, ly - 26, 14, 6, T('#7a7484')); R(c, lx - .5, ly - 28, 1.5, 2, T('#7a7484')); if (snow) tri(c, lx, ly - 27, 13, 3, '#f6faff'); P.lanterns.push([lx, ly - 17]); }
    /* cherry trees */
    sakura(c, T, 18, 172, 1.25, E, rnd); sakura(c, T, 236, 170, 1.1, E, rnd); sakura(c, T, 96, 150, .6, E, rnd);
    /* petal carpet, bamboo, bonsai rock */
    if (!snow) for (let i = 0; i < 160; i++) R(c, rnd() * PW, 188 + rnd() * 38, 1.5, 1, T(['#ffb8d0', '#ff9ac0', '#ffe0ec'][i % 3]));
    for (let k = 0; k < 4; k++) { const bx = 200 + k * 5, h = 36 + (k % 2) * 8; for (let y = 0; y < h; y++) R(c, bx, 226 - y, 2, 1, T(y % 8 === 0 ? '#4a8a3a' : '#6ab04a')); R(c, bx + 2, 226 - h + 4, 4, 1.5, T('#5aa040')); }
    rock(c, T, 160, 226, 18, 8, '#7a7484', snow);
  };
  ANIM.temple4 = function (c, E, t, X, P) {
    const dark = E.night || E.dusk || E.kind === 'storm' || E.kind === 'fog';
    /* falling petals (or snow-dusted ones) */
    if (!E.snow) { const n = E.kind === 'storm' ? 40 : E.wet ? 12 : 30; for (let i = 0; i < n; i++) { const sp = .016 + (i % 4) * .005, x = ((i * 47 + t * (E.kind === 'storm' ? .05 : .012) + Math.sin(t / 600 + i) * 10) % (PW + 20)) - 10, y = ((i * 31 + t * sp) % (PH + 10)) - 5, f = Math.floor(t / 200 + i) % 2, col = ['#ffb8d0', '#ff9ac0', '#ffe0ec'][i % 3]; R(c, x, y, f ? 2 : 1, f ? 1 : 2, E.night ? W.hexMix(col, '#0a1038', .45) : col); } }
    /* koi swimming in the pond */
    if (P.pond && !(E.cold || E.snow)) for (let k = 0; k < 3; k++) { const a = t / (2200 + k * 500) + k * 2.1, x = P.pond[0] + Math.cos(a) * (20 - k * 4), y = P.pond[1] + Math.sin(a) * 4.5, dx = -Math.sin(a) > 0 ? 1 : -1, col = ['#ff7a2a', '#ffffff', '#ffd040'][k]; R(c, x - 2, y - .5, 4, 1.5, col); R(c, x - 2 - dx * 2, y - 1, 1.5, 2.5, col); if (k === 1) R(c, x, y - .5, 1.5, 1, '#ff5a2a'); }
    /* ripples */
    if (P.pond && E.wet) for (let i = 0; i < 5; i++) { const ph = ((t / 900) + i * .2) % 1, x = P.pond[0] - 22 + i * 11, y = P.pond[1] - 2 + (i % 2) * 3; c.globalAlpha = 1 - ph; EL(c, x, y, 1 + ph * 4, .5 + ph * 1.2, 'rgba(220,240,255,.8)'); c.globalAlpha = 1; }
    /* lantern glow */
    (P.lanterns || []).forEach((l, i) => { c.globalAlpha = (dark ? .22 : .06) + .04 * Math.sin(t / 160 + i); DC(c, l[0], l[1], 12, '#ffc860'); c.globalAlpha = 1; });
    if (dark && P.pagoda) { c.globalAlpha = .08 + .03 * Math.sin(t / 700); EL(c, P.pagoda.x, P.pagoda.y - 40, 26, 36, '#ffd46a'); c.globalAlpha = 1; }
    /* wind chime on the gate */
    const sw = Math.sin(t / 380) * (E.kind === 'storm' ? 3 : 1); line(c, 58, 104, 58 + sw, 114, '#c8c0a0', .6); R(c, 56.5 + sw, 114, 3, 4, '#d8a840');
    if (E.night && !E.wet) for (let i = 0; i < 16; i++) { const x = (i * 71 + Math.sin(t / 1000 + i) * 12) % PW, y = 140 + (i * 29) % 80, a = .4 + .6 * Math.sin(t / 400 + i * 1.7); if (a > .45) { c.globalAlpha = a; R(c, x, y, 1.5, 1.5, '#f4ff8a'); c.globalAlpha = 1; } }
  };

  /* ====================== ANCIENT RUINS ====================== */
  function column(c, T, x, yb, h, broken, snow, rnd) {
    const st = T('#d8ccb0'), sd = T('#b0a488'), sl = T('#f0e8d0');
    R(c, x - 7, yb - 4, 14, 4, sd); R(c, x - 7, yb - 4, 14, 1, sl);
    R(c, x - 5, yb - h, 10, h - 4, st); for (let k = -3; k <= 3; k += 3) R(c, x + k, yb - h, 1, h - 4, sd); R(c, x - 5, yb - h, 1.5, h - 4, sl);
    if (broken) { for (let k = 0; k < 10; k++) { const jag = (k * 37) % 5; R(c, x - 5 + k, yb - h - jag, 1, jag + 1, st); } if (snow) R(c, x - 5, yb - h - 3, 10, 2, '#f6faff'); }
    else { R(c, x - 7, yb - h - 3, 14, 3, sd); R(c, x - 8, yb - h - 5, 16, 2, st); R(c, x - 8, yb - h - 5, 16, .8, sl); if (snow) R(c, x - 8, yb - h - 6.5, 16, 1.5, '#f6faff'); }
    /* vines */
    for (let k = 0; k < h * .7; k++) { const vx = x - 5 + Math.sin(k * .35) * 4 + 4, vy = yb - h + 4 + k; R(c, vx, vy, 1.2, 1, T('#3a8a38')); if (k % 5 === 0) { R(c, vx - 1.5, vy, 2, 1.5, T('#5cb554')); } }
  }
  B.ruins4 = function (c, E, T, rnd, P) {
    const snow = E.snow;
    ridge(c, T, HZ - 6, 56, 3.3, '#9a9ab8', .62, { peaky: true, snow: snow || E.cold, snowLine: .5 });
    /* jungle canopy behind */
    for (let x = 0; x < PW; x += 1) { const h = 14 + 6 * Math.sin(x * .09) + 4 * Math.sin(x * .23 + 1); R(c, x, HZ - h + 6, 1, h + 4, T(E.snow ? '#c8d8e0' : '#3a7a48', .4)); }
    for (let i = 0; i < 26; i++) DC(c, rnd() * PW, HZ - 10 + rnd() * 6, 5 + rnd() * 5, T(E.snow ? '#dce6f1' : ['#3a8a48', '#4a9a50', '#2e6e3a'][i % 3], .38));
    /* stepped temple far back */
    const tx = 128, tb = HZ + 6;
    for (let k = 0; k < 5; k++) { const w = 70 - k * 12, y = tb - (k + 1) * 8; R(c, tx - w / 2, y, w, 8, T('#b8ac90', .25)); R(c, tx - w / 2, y, w, 1, T('#d8ccb0', .25)); if (snow) R(c, tx - w / 2, y - .5, w, 1.5, '#f6faff'); }
    R(c, tx - 5, tb - 48, 10, 8, T('#4a4038', .25)); R(c, tx - 6, tb - 50, 12, 2, T('#b8ac90', .25));
    R(c, tx - 4, tb - 40, 8, 40, T('#a89c80', .25)); for (let j = 0; j < 40; j += 3) R(c, tx - 4, tb - 40 + j, 8, .8, T('#8a7e64', .25));
    groundBands(c, T, HZ + 8, gcols(E, ['#8ab868', '#78a85a', '#68984e', '#5a8842'], ['#c8b878', '#b8a868', '#a89858', '#988848'], ['#7aa08a', '#6a907a', '#5a806a', '#4e705c'], SNOW_G), rnd);
    /* flagstone floor */
    pathBand(c, T, rnd, snow ? ['#dfe6ef', '#c4d0e0', '#a8b8cc'] : E.wet ? ['#9a9484', '#7a7464', '#645e50'] : ['#d0c4a4', '#b0a488', '#948a70'], { y0: 176, y1: 214 });
    for (let y = 178; y < 213; y += 6) for (let x = ((y / 6) % 2) * 6; x < PW; x += 12) { R(c, x, y, 11, 5, T(snow ? '#e8eef6' : E.wet ? '#a8a294' : '#d8ccb0')); R(c, x, y + 5, 12, .8, T('#8a7e64')); if ((x * 7 + y) % 11 === 0) line(c, x + 2, y + 1, x + 7, y + 4, T('#8a7e64'), .6); }
    /* moss in the cracks */
    if (!snow) for (let i = 0; i < 60; i++) R(c, rnd() * PW, 178 + rnd() * 34, 2, 1, T('#5a9a48'));
    /* columns: two intact, two broken */
    column(c, T, 24, 178, 60, false, snow, rnd); column(c, T, 62, 174, 40, true, snow, rnd); column(c, T, 196, 174, 50, true, snow, rnd); column(c, T, 236, 180, 64, false, snow, rnd);
    /* fallen column chunk */
    R(c, 150, 216, 26, 9, T('#d8ccb0')); R(c, 150, 216, 26, 1, T('#f0e8d0')); EL(c, 176, 220.5, 2.5, 4.5, T('#b0a488')); for (let k = 3; k < 24; k += 4) R(c, 150 + k, 217, 1, 8, T('#b0a488'));
    /* lion statue head */
    const sx = 100, sy = 226; R(c, sx - 10, sy - 8, 20, 8, T('#a8a090')); DC(c, sx, sy - 16, 9, T('#b8b0a0')); DC(c, sx, sy - 16, 6, T('#c8c0b0')); R(c, sx - 3, sy - 18, 2, 2, T('#4a4438')); R(c, sx + 1, sy - 18, 2, 2, T('#4a4438')); R(c, sx - 1.5, sy - 14, 3, 2, T('#6a6458')); R(c, sx + 5, sy - 22, 3, 4, T('#9a9284'));
    if (snow) EL(c, sx, sy - 24, 7, 1.6, '#f6faff');
    /* rune stones (glow animated) */
    P.runes = [[44, 214], [214, 218], [128, 182]];
    P.runes.forEach(r => { R(c, r[0] - 5, r[1] - 12, 10, 12, T('#6a6474')); R(c, r[0] - 5, r[1] - 12, 10, 1, T('#8a8494')); EL(c, r[0], r[1] - 12, 5, 2, T('#6a6474')); if (snow) EL(c, r[0], r[1] - 13, 4.5, 1.2, '#f6faff'); });
    /* (no hanging vines from the sky) */
    bush(c, T, 128, 228, 22, E.hot ? '#9aa23a' : '#3a9a48', 0, snow ? null : ['#ff6a8a', '#ffe45e']);
  };
  ANIM.ruins4 = function (c, E, t, X, P) {
    const dark = E.night || E.dusk || E.kind === 'storm' || E.kind === 'fog';
    (P.runes || []).forEach((r, i) => {
      const a = (dark ? .9 : .55) * (.6 + .4 * Math.sin(t / 500 + i * 2)), col = ['#5affe0', '#8a6aff', '#ffd84a'][i];
      c.globalAlpha = a; R(c, r[0] - 1, r[1] - 10, 2, 7, col); R(c, r[0] - 3, r[1] - 8, 6, 1, col); R(c, r[0] - 2, r[1] - 5, 1, 1, col); R(c, r[0] + 1, r[1] - 5, 1, 1, col);
      c.globalAlpha = a * .22; DC(c, r[0], r[1] - 7, 10, col); c.globalAlpha = 1;
    });
    /* butterflies or fireflies */
    if (!E.night && !E.wet && !E.snow) for (let i = 0; i < 3; i++) { const bx = ((t / 32 + i * 90) % (PW + 30)) - 10, by = 150 + i * 16 + Math.sin(t / 300 + i * 2) * 6, f = Math.floor(t / 130 + i) % 2, col = ['#ffd84a', '#5ac8ff', '#ff8ad0'][i]; R(c, bx - 2, by - f, 2, 2, col); R(c, bx + 1, by - f, 2, 2, col); R(c, bx, by, 1, 2, '#2a2a3a'); }
    if (E.night && !E.wet) for (let i = 0; i < 18; i++) { const x = (i * 83 + Math.sin(t / 1100 + i) * 14) % PW, y = 130 + (i * 31) % 90, a = .4 + .6 * Math.sin(t / 380 + i * 1.9); if (a > .45) { c.globalAlpha = a; R(c, x, y, 1.5, 1.5, '#c8ff9a'); c.globalAlpha = 1; } }
    /* dust motes in sunbeams */
    if (!E.night && E.kind === 'clear') for (let i = 0; i < 12; i++) { const ph = ((t / 7000) + i / 12) % 1; c.globalAlpha = Math.sin(ph * Math.PI) * .6; R(c, 30 + (i * 19) % 200 + Math.sin(t / 900 + i) * 5, 200 - ph * 100, 1, 1, '#fff8d0'); c.globalAlpha = 1; }
    /* a lizard sunning on the fallen column */
    if (!E.night && !E.snow) { const lx = 158 + Math.sin(t / 3000) * 6; R(c, lx, 214, 7, 2, '#5aa040'); R(c, lx + 6, 213.5, 3, 2, '#5aa040'); R(c, lx - 4, 214.5, 4, 1, '#4a9030'); R(c, lx + 7.5, 214, .8, .8, '#1a1a1a'); }
  };

  /* ====================== WIZARD'S TOWER ====================== */
  B.tower4 = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = true;
    ridge(c, T, HZ - 4, 60, 7.7, '#7a70a8', .6, { peaky: true, snow: true, snowLine: snow || E.cold ? .3 : .5 });
    ridge(c, T, HZ + 4, 28, 5.5, pk(E, '#5a8a6a', '#8a9a58', '#4a7a80', '#dce6f1'), .42, { rough: true });
    groundBands(c, T, HZ + 10, gcols(E, ['#6aa86a', '#5a985e', '#4a8852', '#3e7846'], ['#a8b060', '#98a050', '#889044', '#788038'], ['#5a9888', '#4a8878', '#3e7868', '#326858'], SNOW_G), rnd);
    /* the crooked tower */
    const tx = 190, tb = HZ + 40, th = 120; P.tower = { x: tx, top: tb - th };
    for (let j = 0; j < th; j++) {
      const f = j / th, lean = Math.sin(f * 2.4) * 5 * (1 - f), w = 26 + f * 6, x = tx - w / 2 + lean, y = tb - th + j;
      R(c, x, y, w, 1, T('#8a84a0')); R(c, x, y, 3, 1, T('#aaa4c0')); R(c, x + w - 5, y, 5, 1, T('#5a5470'));
      if (j % 6 === 0) for (let k = (j % 12 ? 0 : 4); k < w; k += 8) R(c, x + k, y, 1, 6, T('#6a6480'));
      if (j % 6 === 5) R(c, x, y, w, .8, T('#6a6480'));
    }
    /* windows (glow animated), door, balcony */
    P.wins = [[tx - 2, tb - 96], [tx + 3, tb - 66], [tx - 4, tb - 38]];
    P.wins.forEach(wv => { EL(c, wv[0] + 2.5, wv[1], 3.5, 2.5, T('#3a3450')); R(c, wv[0] - 1, wv[1], 7, 9, T('#3a3450')); R(c, wv[0], wv[1], 5, 8, lit ? '#ffd46a' : T('#2a2a40')); R(c, wv[0] + 2, wv[1], 1, 8, T('#3a3450')); });
    R(c, tx - 6, tb - 18, 12, 18, T('#3a3450')); EL(c, tx, tb - 18, 6, 4, T('#3a3450')); R(c, tx - 5, tb - 17, 10, 17, T('#6a3a8a')); for (let k = -3; k <= 3; k += 3) R(c, tx + k, tb - 17, .8, 17, T('#4a2a6a')); DC(c, tx + 3, tb - 9, 1, T('#ffd84a'));
    R(c, tx - 18, tb - 56, 36, 3, T('#6a4a28')); for (let k = -17; k <= 17; k += 4) R(c, tx + k, tb - 62, 1, 6, T('#6a4a28')); R(c, tx - 18, tb - 63, 36, 1.5, T('#8a6a40'));
    /* pointy hat roof with stars */
    const rt = tb - th; for (let j = 0; j < 40; j++) { const w = 40 * (j + 1) / 40, curl = Math.max(0, 10 - j) * .9; R(c, tx - w / 2 + curl - 3, rt - 40 + j, w, 1, T(j % 9 === 8 ? '#3a2a7a' : '#4a3a9a')); R(c, tx - w / 2 + curl - 3, rt - 40 + j, Math.min(2, w), 1, T('#6a5aba')); }
    R(c, tx - 24, rt - 2, 48, 3, T('#3a2a7a')); R(c, tx - 24, rt - 2, 48, 1, T('#6a5aba'));
    for (const s of [[tx - 6, rt - 14], [tx + 5, rt - 24], [tx - 1, rt - 6]]) { R(c, s[0], s[1] - 1.5, 1, 4, T('#ffd84a')); R(c, s[0] - 1.5, s[1], 4, 1, T('#ffd84a')); }
    if (snow) { for (let j = 0; j < 40; j += 3) { const w = 40 * (j + 1) / 40; R(c, tx - w / 2 + Math.max(0, 10 - j) * .9 - 3, rt - 40 + j, w * .5, 1, '#f6faff'); } R(c, tx - 24, rt - 3, 48, 1.5, '#f6faff'); }
    P.chimney = [tx + 12, rt - 8]; R(c, tx + 10, rt - 10, 5, 9, T('#6a6480')); R(c, tx + 9, rt - 11, 7, 2, T('#5a5470'));
    /* path */
    pathBand(c, T, rnd, snow ? ['#dfe8f3', '#c4d3e5', '#aabcd2'] : ['#9a90b0', '#7a7090', '#605878'], { y0: 180, y1: 212, rocks: '#4a4460' });
    /* bubbling cauldron */
    const cx = 64, cy = 214; P.cauldron = [cx, cy];
    for (const s of [-1, 1]) line(c, cx + s * 10, cy + 2, cx + s * 6, cy - 22, T('#4a3020'), 1.2); R(c, cx - 1, cy - 23, 2, 2, T('#4a3020')); R(c, cx - .5, cy - 21, 1, 6, T('#8a8a9a'));
    EL(c, cx, cy - 6, 11, 8, T('#2a2a34')); EL(c, cx - 3, cy - 8, 5, 4, T('#3a3a48')); EL(c, cx, cy - 13, 11, 2.5, T('#1a1a24')); EL(c, cx, cy - 13, 9, 1.8, T('#5aff7a'));
    R(c, cx - 8, cy + 1, 2, 3, T('#2a2a34')); R(c, cx + 6, cy + 1, 2, 3, T('#2a2a34'));
    /* potion shelf + spellbook stand */
    R(c, 14, 196, 30, 2, T('#6a4a28')); R(c, 14, 210, 30, 2, T('#6a4a28')); R(c, 14, 196, 2, 30, T('#4a3020')); R(c, 42, 196, 2, 30, T('#4a3020'));
    [['#ff5a7a', 18], ['#5ac8ff', 25], ['#ffd84a', 32], ['#b46bff', 38]].forEach((p, i) => { const y = i % 2 ? 209 : 195; R(c, p[1] - 1.5, y - 6, 3, 6, T(p[0])); R(c, p[1] - .5, y - 8, 1, 2, T('#c8c0b0')); R(c, p[1] - 1.5, y - 6, 1, 3, '#ffffff'); });
    for (let k = 0; k < 4; k++) { const y = 225 - k * 1; R(c, 18 + k * 6, y - 8, 5, 8, T(['#8a2a2a', '#2a4a8a', '#2a6a3a', '#6a2a7a'][k])); R(c, 18 + k * 6, y - 8, 5, 1, T('#d8c8a0')); }
    /* mushrooms + glowing crystal ball on a pedestal */
    R(c, 232, 214, 8, 12, T('#8a84a0')); R(c, 230, 212, 12, 2, T('#aaa4c0')); P.orb = [236, 206]; DC(c, 236, 206, 5, T('#a8d8ff')); DC(c, 235, 205, 3.5, T('#d0ecff')); R(c, 234, 203, 1.5, 1.5, '#ffffff');
    [[100, 226, '#d83a4a'], [110, 228, '#8a4ad8']].forEach(m => { R(c, m[0] - 1, m[1] - 4, 2, 4, T('#f0e4cc')); EL(c, m[0], m[1] - 5, 4, 2.5, T(m[2])); R(c, m[0] - 2, m[1] - 6, 1, 1, '#ffffff'); });
    if (snow) for (let i = 0; i < 10; i++) EL(c, 10 + rnd() * 236, 192 + rnd() * 30, 6 + rnd() * 6, 1.6, '#fbfdff');
  };
  ANIM.tower4 = function (c, E, t, X, P) {
    const dark = E.night || E.dusk || E.kind === 'storm' || E.kind === 'fog';
    /* window glow flickers */
    (P.wins || []).forEach((wv, i) => { c.globalAlpha = (dark ? .22 : .08) + .05 * Math.sin(t / 200 + i * 3); DC(c, wv[0] + 2.5, wv[1] + 4, 9, '#ffd46a'); c.globalAlpha = 1; });
    /* magic smoke from the chimney (changes colour) */
    if (P.chimney) for (let i = 0; i < 7; i++) { const ph = ((t / 2400) + i / 7) % 1, col = ['#c88aff', '#7aeaff', '#ff8ad0', '#8aff9a'][Math.floor(t / 3000 + i) % 4]; c.globalAlpha = (1 - ph) * .6; DC(c, P.chimney[0] + ph * (E.kind === 'storm' ? 24 : 8) + Math.sin(ph * 7 + i) * 2, P.chimney[1] - ph * 36, 1.5 + ph * 4, col); c.globalAlpha = 1; }
    /* cauldron bubbles + green glow */
    if (P.cauldron) { const [cx, cy] = P.cauldron; c.globalAlpha = (dark ? .25 : .12) + .05 * Math.sin(t / 300); DC(c, cx, cy - 14, 13, '#5aff7a'); c.globalAlpha = 1; for (let i = 0; i < 5; i++) { const ph = ((t / 900) + i / 5) % 1; c.globalAlpha = 1 - ph; DC(c, cx - 6 + i * 3 + Math.sin(t / 300 + i) * 1.5, cy - 14 - ph * 14, 1 + (i % 2), '#8aff9a'); c.globalAlpha = 1; } }
    /* floating books circling the tower */
    if (P.tower) for (let k = 0; k < 3; k++) { const a = t / 2600 + k * 2.1, x = P.tower.x + Math.cos(a) * 30, y = P.tower.top + 40 + k * 16 + Math.sin(t / 500 + k) * 3, open = Math.floor(t / 300 + k) % 2, col = ['#8a2a2a', '#2a4a8a', '#2a6a3a'][k]; if (Math.sin(a) < -.2) continue; R(c, x - 3, y - 2, 3, 4, col); R(c, x, y - 2 - open, 3, 4, col); R(c, x - 2.5, y - 1.5, 5.5, 3, '#f0e8d0'); R(c, x - .25, y - 2, .5, 4, '#8a7a60'); }
    /* crystal ball swirls */
    if (P.orb) { c.globalAlpha = (dark ? .3 : .14) + .08 * Math.sin(t / 400); DC(c, P.orb[0], P.orb[1], 8, '#a8d8ff'); c.globalAlpha = .8; const a = t / 400; R(c, P.orb[0] + Math.cos(a) * 2.5, P.orb[1] + Math.sin(a) * 2, 1, 1, '#ffffff'); R(c, P.orb[0] - Math.cos(a) * 2, P.orb[1] - Math.sin(a) * 1.5, 1, 1, '#c88aff'); c.globalAlpha = 1; }
    /* sparkles in the air */
    for (let i = 0; i < 14; i++) { const ph = ((t / 5000) + i / 14) % 1, x = 20 + (i * 53) % 216 + Math.sin(t / 800 + i) * 6, y = 200 - ph * 150; if (Math.sin(t / 200 + i * 3) > .3) { c.globalAlpha = Math.sin(ph * Math.PI) * (dark ? 1 : .6); R(c, x, y, 1, 1, ['#ffd84a', '#c88aff', '#7aeaff'][i % 3]); c.globalAlpha = 1; } }
    /* an owl on the balcony blinks */
    if (P.tower) { const ox = P.tower.x - 12, oy = P.tower.top + 62, blink = Math.floor(t / 2600) % 5 === 0; R(c, ox - 3, oy - 7, 6, 7, '#8a6a4a'); R(c, ox - 2, oy - 4, 4, 3, '#c8a878'); R(c, ox - 3, oy - 8, 1, 1.5, '#8a6a4a'); R(c, ox + 2, oy - 8, 1, 1.5, '#8a6a4a'); if (!blink) { R(c, ox - 2.2, oy - 6.5, 1.6, 1.6, '#ffd84a'); R(c, ox + .6, oy - 6.5, 1.6, 1.6, '#ffd84a'); R(c, ox - 1.8, oy - 6, .7, .7, '#1a1a1a'); R(c, ox + 1, oy - 6, .7, .7, '#1a1a1a'); } else { R(c, ox - 2.2, oy - 5.8, 1.6, .5, '#3a2a1a'); R(c, ox + .6, oy - 5.8, 1.6, .5, '#3a2a1a'); } R(c, ox - .4, oy - 5, .8, 1, '#e0a040'); }
  };
})();
} catch (e) { console.error("Warrior: scene4.js failed to start", e); }

/* ===================================== FILE: enemies2.js ===================================== */
try {
/* Warrior — more Wandering Monsters (v4.0)
   Adds: Angry Slime, Shroomling, Will-o'-Wisp, Snappy Crab, Yeti Cub, Floating Eyeball.
   Some only show up in the right place or weather (crabs at the beach/cove, yeti cubs in the cold).
   Hand-drawn pixel art, no image files. Loads after enemies.js and scene4.js. */
(function () {
  'use strict';
  if (!window.W || !W.ENEMY_KINDS || !W.Enemies) return;
  const KINDS = W.ENEMY_KINDS, En = W.Enemies;
  const scene = () => { try { return W.landscapeFor ? W.landscapeFor(W.G) : ''; } catch (e) { return ''; } };
  const env = () => { try { return W.getEnv(W.G); } catch (e) { return {}; } };
  const NEW = {
    slime: { name: 'Angry Slime', e: '🟢', hp: 1, fly: false, speed: 14, h: 8, coins: [1, 2], scary: 0, age: 0, ok: () => true },
    shroom: { name: 'Shroomling', e: '🍄', hp: 2, fly: false, speed: 16, h: 13, coins: [2, 3], scary: .05, age: 1, ok: () => !env().snow },
    wisp: { name: "Will-o'-Wisp", e: '✨', hp: 1, fly: true, speed: 22, h: 8, coins: [2, 4], scary: .25, age: 0, ok: () => { const E = env(); return E.night || E.dusk || E.kind === 'fog'; } },
    crab: { name: 'Snappy Crab', e: '🦀', hp: 2, fly: false, speed: 24, h: 8, coins: [2, 3], scary: .05, age: 0, ok: () => ['beach', 'cove4'].includes(scene()) },
    yeti: { name: 'Yeti Cub', e: '❄️', hp: 3, fly: false, speed: 15, h: 17, coins: [4, 6], scary: .3, age: 6, ok: () => { const E = env(); return E.snow || E.cold || scene() === 'tundra'; } },
    eyeball: { name: 'Floating Eyeball', e: '👁️', hp: 2, fly: true, speed: 13, h: 11, coins: [3, 5], scary: .35, age: 8, ok: () => true }
  };
  /* The spawner skips any monster whose minAge is above the Warrior's age, so a getter
     that returns Infinity is how "only in the right place / weather" is enforced. */
  Object.keys(NEW).forEach(id => {
    if (KINDS[id]) return;
    const n = NEW[id], k = { name: n.name, e: n.e, hp: n.hp, fly: n.fly, speed: n.speed, h: n.h, coins: n.coins, scary: n.scary };
    Object.defineProperty(k, 'minAge', { enumerable: true, get() { try { return n.ok() ? n.age : Infinity; } catch (e) { return Infinity; } } });
    KINDS[id] = k;
  });

  /* ---------- drawing ---------- */
  const DK = '#1a1222', GY = () => W.GROUND_Y;
  const alt = (t, ms) => Math.floor(t / ms) % 2;
  const PAINT = {
    slime(R, ell, fl, t, e, d) {
      const sq = Math.abs(Math.sin(t / 180)), w = 5 + sq * 1.2, h = 4.5 - sq * 1;
      ell(0, -h, w, h, '#4cd37b'); ell(-1, -h - 1, w * .6, h * .5, '#8af0a8'); R(-w + .5, -1, w * 2 - 1, 1, '#2a9a52');
      if (d) { R(-2.6, -h - .5, 1.4, 1.6, DK); R(1.2, -h - .5, 1.4, 1.6, DK); fl(-3.4, -h - 2.2, -1.2, -h - 1.4, DK, .5); fl(3.4, -h - 2.2, 1.2, -h - 1.4, DK, .5); R(-1.2, -h + 1.6, 2.4, .6, DK); R(-3.2, -h - 3, 1, 1, '#ffffff'); }
    },
    shroom(R, ell, fl, t, e, d) {
      const f = e.state === 'enter' || e.state === 'leave' ? alt(t, 160) : 0;
      R(-2.4, -3 - f, 1.8, 3 + f, '#e8d8b8'); R(.6, -3 - (1 - f), 1.8, 3 + (1 - f), '#e8d8b8');
      R(-3, -8, 6, 5, '#f0e4cc'); R(1.6, -8, 1.4, 5, '#c8b898');
      fl(-3, -6, -5, -4 + (e.state === 'fight' ? -alt(t, 250) * 3 : 0), '#f0e4cc', 1);
      ell(0, -10.5, 7, 4, '#c8303a'); ell(-1, -11.5, 5, 2.5, '#e84a50'); R(-7, -8, 14, 1, '#9a2028');
      if (d) { R(-4, -12, 2, 2, '#fff4e8'); R(1, -13, 2.2, 2, '#fff4e8'); R(4, -10.5, 1.6, 1.6, '#fff4e8'); R(-2, -7.2, 1.2, 1.4, DK); R(.8, -7.2, 1.2, 1.4, DK); fl(-2.4, -8, -.8, -7.6, DK, .5); fl(2.4, -8, .8, -7.6, DK, .5); R(-1, -5, 2, .6, DK); }
    },
    wisp(R, ell, fl, t, e, d) {
      const p = 1 + .2 * Math.sin(t / 120);
      for (let i = 0; i < 5; i++) { const ph = ((t / 500) + i / 5) % 1; R(-1 - ph * 2 + Math.sin(i + t / 200), -4 + ph * 5, 1, 1, i % 2 ? '#7aeaff' : '#c8f8ff'); }
      ell(0, -6, 3.4 * p, 3.6 * p, '#5ac8ff'); ell(0, -6.4, 2.4 * p, 2.6 * p, '#a8ecff'); ell(0, -6.6, 1.3, 1.4, '#ffffff');
      fl(0, -9.6 * p, Math.sin(t / 150) * 1.5, -12.5, '#a8ecff', 1);
      if (d) { R(-1.4, -6.6, .8, 1, '#1a3a5a'); R(.6, -6.6, .8, 1, '#1a3a5a'); }
    },
    crab(R, ell, fl, t, e, d) {
      const f = alt(t, 110), snap = e.state === 'fight' ? alt(t, 200) : alt(t, 700);
      for (let k = 0; k < 3; k++) { fl(-3 + k, -2, -6 + k * .5, f ? 0 : -.5, '#c8401a', .8); fl(3 - k, -2, 6 - k * .5, f ? -.5 : 0, '#c8401a', .8); }
      ell(0, -3.5, 5.5, 2.8, '#e8502a'); ell(-1, -4.3, 3.6, 1.4, '#ff7a4a');
      for (const s of [-1, 1]) { fl(s * 4, -4, s * 6.5, -7.5, '#e8502a', 1); ell(s * 7.5, -8.5, 2.2, 1.8, '#e8502a'); R(s > 0 ? 7 : -9.6, -9.6 - snap, 2.6, 1, '#ff7a4a'); }
      R(-2, -7.5, .8, 2.5, '#e8502a'); R(1.2, -7.5, .8, 2.5, '#e8502a');
      if (d) { R(-2.3, -8.6, 1.4, 1.4, '#ffffff'); R(.9, -8.6, 1.4, 1.4, '#ffffff'); R(-1.8, -8.2, .6, .6, DK); R(1.4, -8.2, .6, .6, DK); R(-1.4, -3, 2.8, .5, '#8a2a10'); }
    },
    yeti(R, ell, fl, t, e, d) {
      const f = e.state === 'enter' || e.state === 'leave' ? alt(t, 180) : 0, atk = e.state === 'fight' && alt(t, 300);
      R(-4, -4 - f, 3, 4 + f, '#e8eef6'); R(1, -4 - (1 - f), 3, 4 + (1 - f), '#e8eef6'); R(-4.5, -1, 3.5, 1, '#8aa0b8'); R(.5, -1, 3.5, 1, '#8aa0b8');
      ell(0, -9, 6, 6, '#f4f8ff'); for (let k = -5; k <= 5; k += 2) R(k, -4, 1, 1.2, '#dce6f2');
      ell(0, -9, 3.4, 4, '#c8d8ec');
      fl(-5.5, -10, -8, atk ? -15 : -5, '#f4f8ff', 2.2); fl(5.5, -10, 8, atk ? -15 : -5, '#f4f8ff', 2.2);
      ell(0, -15.5, 4.4, 3.6, '#f4f8ff'); ell(0, -14.6, 3, 2.4, '#8ab0d8');
      fl(-3.6, -17.5, -5, -20, '#c8d0e0', .9); fl(3.6, -17.5, 5, -20, '#c8d0e0', .9);
      if (d) { R(-1.8, -15.6, 1.2, 1.2, DK); R(.6, -15.6, 1.2, 1.2, DK); R(-1.6, -15.5, .5, .5, '#ffffff'); R(.8, -15.5, .5, .5, '#ffffff'); R(-1.2, -13.6, 2.4, .6, DK); R(-.8, -13.2, .5, .7, '#ffffff'); R(.4, -13.2, .5, .7, '#ffffff'); }
    },
    eyeball(R, ell, fl, t, e, d) {
      const look = Math.sin(t / 700) * 1.2;
      for (let i = 0; i < 4; i++) fl(-2 + i * 1.3, -2, -2.5 + i * 1.3 + Math.sin(t / 200 + i) * 1.2, 3, '#c83a5a', .7);
      ell(0, -6, 5.5, 5.5, '#fff4f0'); ell(1.2, -5, 3.6, 3.8, '#f0dcd8');
      for (let k = 0; k < 3; k++) fl(-5 + k, -4 + k * 2, -2.5 + k, -5 + k, '#e06a7a', .5);
      ell(look, -6, 2.8, 2.8, '#8a3aff'); ell(look, -6, 1.5, 1.6, DK); R(look - 1.3, -7.6, .9, .9, '#ffffff');
      const blink = Math.floor(t / 2400) % 4 === 0 && (t % 2400) < 180; if (blink) ell(0, -6, 5.5, 5.5, '#d8a0a8');
    }
  };
  const sn = v => Math.round(v * 2) / 2;
  function draw(ctx, e, t) {
    const k = e.k, flash = t - e.hitT < 140, dir = e.dir, x0 = e.x + dir * (e.lunge || 0), y0 = e.y;
    ctx.save(); ctx.scale(2, 2);
    if (e.state !== 'dead') { ctx.fillStyle = `rgba(10,8,30,${k.fly ? .14 : .24})`; ctx.fillRect(Math.round(e.x - 5), GY() - 1, 10, .5); ctx.fillRect(Math.round(e.x - 3.5), GY() - .5, 7, .5); }
    ctx.globalAlpha = e.state === 'dead' ? Math.max(0, 1 - (t - e.st) / 400) : e.state === 'leave' && e.id === 'wisp' ? .8 : 1;
    if (e.id === 'wisp') { ctx.save(); ctx.globalAlpha *= .22 + .08 * Math.sin(t / 150); ctx.fillStyle = '#7aeaff'; ctx.beginPath(); ctx.arc(x0, y0 - 6, 9, 0, 6.3); ctx.fill(); ctx.restore(); }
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
    if (e.state === 'fight' && e.max > 1) for (let i = 0; i < e.max; i++) { ctx.fillStyle = i < e.hp ? '#ff5a6a' : 'rgba(30,20,40,.6)'; ctx.fillRect(Math.round(e.x - e.max * 1.5 + i * 3), Math.round(e.y - k.h - 6), 2, 1.5); }
    ctx.restore();
  }
  W.drawMonster2 = draw; W.MONSTER2 = Object.keys(NEW);

  /* draw ours, and hide them from the original drawer (which doesn't know them) */
  const front = W.drawSceneFront;
  W.drawSceneFront = function (ctx, envv, t) {
    const e = En.cur;
    if (e && PAINT[e.id]) {
      if (En.drawing) { try { draw(ctx, e, t); } catch (err) { console.error(err); } }
      En.cur = null; try { return front.apply(this, arguments); } finally { En.cur = e; }
    }
    return front.apply(this, arguments);
  };
})();
} catch (e) { console.error("Warrior: enemies2.js failed to start", e); }

/* ===================================== FILE: fixes.js ===================================== */
try {
/* Warrior — v4.0 fixes. Loads last.
   1. Weather refreshes every minute (and right away when you come back to the app).
   2. Prices in the Feed / Drink / shop lists use the game's own pixel coin, not the 🪙 emoji
      (which iPhone draws small enough to look like a little moon).
   3. Sound keeps working: if iOS pauses or "interrupts" the audio (a call, Siri, another app's sound,
      locking the phone, leaving the app), it is woken back up automatically or on your next tap.
   4. Journal lists the newest entries at the top of each day, oldest at the bottom. */
(function () {
  'use strict';
  if (!window.W) return;

  /* ---------- 1. weather every minute ---------- */
  let wxBusy = false;
  async function refreshWeather() {
    const G = W.G; if (!G || G.stage !== 'alive' || !G.loc || G.loc.lat == null || wxBusy || document.hidden) return;
    wxBusy = true;
    try { const ok = await W.Game.fetchWeather(true); if (ok && W.UI && W.UI.hud) W.UI.hud(); } catch (e) { } finally { wxBusy = false; }
  }
  setInterval(refreshWeather, 60e3);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshWeather(); });
  setTimeout(refreshWeather, 4000);

  /* ---------- 2. pixel coins on prices ---------- */
  function coinify(root) {
    (root || document).querySelectorAll('.cost').forEach(el => {
      if (el.dataset.coin || el.textContent.indexOf('🪙') < 0) return;
      const n = el.textContent.replace('🪙', '').trim();
      el.dataset.coin = '1';
      el.innerHTML = `<span class="wpc">${W.esc ? W.esc(n) : n}${W.iconImg ? W.iconImg('coin', 1) : ''}</span>`;
    });
  }
  const st = document.createElement('style');
  st.textContent = '.wpc{display:inline-flex;align-items:center;gap:3px;white-space:nowrap}.wpc img,.wpc canvas{width:14px;height:14px;image-rendering:pixelated}';
  document.head.appendChild(st);
  const sheets = document.getElementById('sheet-root');
  if (sheets && window.MutationObserver) new MutationObserver(() => coinify(sheets)).observe(sheets, { childList: true, subtree: true });

  /* ---------- 3. keep the sound alive ---------- */
  const AU = W.audio;
  if (AU) {
    const wake = () => {
      try {
        if (!AU.ctx) return;
        if (AU.ctx.state === 'closed') { AU.ctx = null; AU.init(); return; }
        if (AU.ctx.state !== 'running') AU.ctx.resume().catch(() => { });
      } catch (e) { }
    };
    /* init() only woke a "suspended" context; iOS also uses "interrupted" */
    const init0 = AU.init.bind(AU);
    AU.init = function () { init0(); wake(); };
    ['pointerdown', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, wake, { capture: true, passive: true }));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
    window.addEventListener('pageshow', wake); window.addEventListener('focus', wake);
    setInterval(() => { if (AU.sfxOn && !document.hidden) wake(); }, 3000);
    const hook = () => { if (AU.ctx && !AU.ctx._wpkHooked) { AU.ctx._wpkHooked = true; AU.ctx.addEventListener('statechange', () => { if (!document.hidden) setTimeout(wake, 300); }); } };
    setInterval(hook, 2000);
    /* a single bad note (e.g. a volume of 0 in a ramp) used to throw and could break the rest of a sound */
    const tone0 = AU.tone.bind(AU);
    AU.tone = function (f, dur, type, vol, when, slideTo, dest) {
      try { return tone0(f > 0 ? f : 20, dur > 0 ? dur : .02, type, vol === undefined ? undefined : (vol > 0 ? vol : .0002), when > 0 ? when : 0, slideTo, dest); } catch (e) { }
    };
    const play0 = AU.play.bind(AU);
    AU.play = function (name) { try { return play0(name); } catch (e) { } };
  }

  /* ---------- 4. journal: newest first ---------- */
  const host = document.getElementById('v-journal');
  function flip() {
    if (!host) return;
    host.querySelectorAll('.jx-list').forEach(list => {
      if (list.dataset.newest) return; list.dataset.newest = '1';
      const rows = Array.prototype.slice.call(list.children);
      if (rows.length > 1) rows.reverse().forEach(r => list.appendChild(r));
    });
  }
  if (host && window.MutationObserver) { new MutationObserver(flip).observe(host, { childList: true, subtree: true }); flip(); }
})();
} catch (e) { console.error("Warrior: fixes.js failed to start", e); }

/* ===================================== FILE: scene5.js ===================================== */
try {
/* Warrior — v4.1 landscapes: Candy Kingdom, Dragon's Hoard, Clockwork Town, Red Rock Canyon, Sunflower Valley.
   Hand-drawn pixel art painted in code (no photos, no AI images). All react to rain, snow, fog, storms,
   heat, cold, dusk and night. Uses the shared helpers from scene.js. Loads after scene.js. */
(function () {
  'use strict';
  W.LANDSCAPES.push(
    { id: 'candy5', name: 'Candy Kingdom', icon: '🍭', desc: 'Lollipop trees, a gingerbread house, a chocolate river.' },
    { id: 'lair5', name: "Dragon's Hoard", icon: '🐉', desc: 'A sleeping dragon on a mountain of gold.' },
    { id: 'steam5', name: 'Clockwork Town', icon: '⚙️', desc: 'Gears, pipes, a clock tower and an airship.' },
    { id: 'canyon5', name: 'Red Rock Canyon', icon: '🏜️', desc: 'Mesas, a rope bridge and a waterfall.' },
    { id: 'sunflower5', name: 'Sunflower Valley', icon: '🌻', desc: 'Sunflowers, beehives and a hot air balloon.' }
  );
  SKY_TWEAK.candy5 = ['#ffc8f0', .22]; SKY_TWEAK.lair5 = ['#5a3a2a', .45]; SKY_TWEAK.steam5 = ['#e0c090', .2]; SKY_TWEAK.canyon5 = ['#ffb080', .22]; SKY_TWEAK.sunflower5 = ['#fff0a0', .12];
  const R = fr, EL = ellipse, DC = disc;
  const line = (c, x0, y0, x1, y1, col, th = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) R(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, th, th, col); };
  const tri = (c, cx, top, w, h, col) => { for (let j = 0; j < h; j++) { const ww = w * (j + 1) / h; R(c, cx - ww / 2, top + j, ww, 1, col); } };
  const gear = (c, cx, cy, r, teeth, col, hole, a0 = 0) => { for (let i = 0; i < teeth; i++) { const a = a0 + i / teeth * 6.283; R(c, cx + Math.cos(a) * (r + 1) - 1.5, cy + Math.sin(a) * (r + 1) - 1.5, 3, 3, col); } DC(c, cx, cy, r, col); DC(c, cx, cy, Math.max(1, r * .45), hole); };

  /* ====================== CANDY KINGDOM ====================== */
  function lolli(c, T, x, yb, h, r, cols, snow) {
    R(c, x - 1, yb - h, 2, h, T('#f4f0e8')); for (let j = 0; j < h; j += 4) R(c, x - 1, yb - h + j, 2, 1.5, T('#ff7aa8'));
    DC(c, x, yb - h - r + 1, r, T(cols[0]));
    for (let a = 0; a < 18; a += .25) { const rr = a / 18 * r * .9; R(c, x + Math.cos(a) * rr, yb - h - r + 1 + Math.sin(a) * rr, 1.4, 1.4, T(cols[1])); }
    R(c, x - r * .5, yb - h - r * 1.5, 2, 2, '#ffffff');
    if (snow) EL(c, x, yb - h - r * 1.85, r * .7, 1.5, '#f6faff');
  }
  B.candy5 = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night || E.dusk || E.kind === 'storm';
    /* cotton-candy hills + ice cream mountains */
    for (let k = 0; k < 3; k++) { const cx = 40 + k * 90, top = HZ - 44 + k * 6; for (let j = 0; j < 50; j++) { const w = 30 + j * 1.2; R(c, cx - w / 2, top + j, w, 1, T(j < 12 ? (snow ? '#ffffff' : ['#fff0f6', '#ffe8c8', '#e8f8ff'][k]) : ['#c8946a', '#ff9ac0', '#a8e0ff'][k], .55)); } for (let i = 0; i < 6; i++) DC(c, cx - 10 + i * 4, top + 12, 2.2, T(snow ? '#ffffff' : ['#fff0f6', '#ffe8c8', '#e8f8ff'][k], .55)); R(c, cx - 1, top - 4, 2, 4, T('#ff3a5a', .55)); }
    ridge(c, T, HZ + 4, 22, 3.7, pk(E, '#ffb8d8', '#ffc8a0', '#c8b8f0', '#fff0f8'), .4, { rough: false });
    /* gumdrop ground */
    groundBands(c, T, HZ + 8, snow ? SNOW_G : ['#a8f0b8', '#98e8a8', '#88dc98', '#78d088'], rnd);
    if (!snow) for (let i = 0; i < 90; i++) R(c, rnd() * PW, HZ + 10 + rnd() * 90, 2, 1, T(['#ff5a8a', '#ffd84a', '#5ac8ff', '#ffffff', '#b46bff'][i % 5]));
    else stipple(c, T, rnd, HZ + 10, 226, 80, '#ffffff', 0, 1);
    /* chocolate river */
    const ry = 172; P.river = ry;
    for (let y = ry; y < ry + 10; y++) R(c, 0, y + Math.sin(y) * .5, PW, 1, T(y < ry + 2 ? '#8a5030' : y > ry + 8 ? '#4a2810' : '#6a3a1c'));
    for (let x = 0; x < PW; x += 2) { R(c, x, ry - 1, 2, 1, T('#ffe8f0')); if (x % 6 === 0) R(c, x, ry + 10, 3, 1.5, T('#ffe8f0')); }
    /* candy-cane bridge */
    for (let k = 0; k < 24; k++) { const x = 104 + k * 2, y = ry - 4 - Math.sin(k / 23 * Math.PI) * 7; R(c, x, y, 2, 3, T(k % 2 ? '#ff3a5a' : '#ffffff')); }
    /* gingerbread house */
    const hx = 196, hb = HZ + 36;
    R(c, hx - 20, hb - 26, 40, 26, T('#c87a3a')); R(c, hx - 20, hb - 26, 40, 2, T('#e8a060')); R(c, hx + 16, hb - 26, 4, 26, T('#9a5a28'));
    for (let k = 0; k < 40; k += 4) { R(c, hx - 20 + k, hb - 1, 2, 2, T('#ffffff')); }
    for (let j = 0; j < 18; j++) { const w = 48 * (j + 1) / 18; R(c, hx - w / 2, hb - 44 + j, w, 1, T(j % 4 === 3 ? '#ffffff' : '#ff9ac0')); }
    for (let k = 0; k < 8; k++) DC(c, hx - 18 + k * 5, hb - 26, 1.6, T(['#ff3a5a', '#5ad85a', '#ffd84a', '#4aa8ff'][k % 4]));
    R(c, hx - 5, hb - 15, 10, 15, T('#6a3a1c')); EL(c, hx, hb - 15, 5, 3, T('#6a3a1c')); DC(c, hx + 3, hb - 8, 1, T('#ffd84a'));
    for (const wx of [hx - 15, hx + 9]) { R(c, wx, hb - 20, 6, 6, lit ? '#ffd46a' : T('#a8e0ff')); R(c, wx + 2.5, hb - 20, 1, 6, T('#ffffff')); R(c, wx, hb - 17.5, 6, 1, T('#ffffff')); }
    if (snow) { for (let j = 0; j < 5; j++) { const w = 48 * (j + 1) / 18; R(c, hx - w / 2, hb - 44 + j, w, 1, '#ffffff'); } }
    R(c, hx + 8, hb - 52, 5, 12, T('#c87a3a')); R(c, hx + 7, hb - 53, 7, 2, T('#ffffff')); P.chimney = [hx + 10.5, hb - 54];
    /* lollipop trees */
    lolli(c, T, 22, 200, 40, 12, ['#ff5a8a', '#ffffff'], snow); lolli(c, T, 70, 164, 22, 8, ['#5ac8ff', '#ffffff'], snow); lolli(c, T, 242, 206, 34, 10, ['#ffd84a', '#ff8a2a'], snow); lolli(c, T, 140, 150, 16, 6, ['#b46bff', '#ffffff'], snow);
    /* path of candy tiles */
    pathBand(c, T, rnd, snow ? ['#ffffff', '#f0f4fa', '#dde6f0'] : ['#ffe0ec', '#ffd0e0', '#ffc0d4'], { y0: 190, y1: 214 });
    for (let x = 4; x < PW; x += 14) { const col = ['#ff5a8a', '#5ac8ff', '#ffd84a', '#5ad85a'][Math.floor(x / 14) % 4]; R(c, x, 199, 9, 5, T(col)); R(c, x, 199, 9, 1, '#ffffff'); }
    /* cupcakes, donut, candy canes */
    for (const [x, y, col] of [[100, 226, '#ff9ac0'], [118, 228, '#a8e0ff']]) { R(c, x - 5, y - 6, 10, 6, T('#e8a060')); for (let k = 0; k < 10; k += 2) R(c, x - 5 + k, y - 6, 1, 6, T('#c87a3a')); DC(c, x, y - 8, 5, T(col)); DC(c, x - 1, y - 10, 3, T(W.shade(col, .3))); DC(c, x, y - 13, 1.6, T('#ff3a5a')); }
    for (const x of [160, 176]) { R(c, x, 206, 2, 20, T('#ffffff')); for (let j = 0; j < 20; j += 4) R(c, x, 206 + j, 2, 2, T('#ff3a5a')); for (let k = 0; k < 5; k++) R(c, x + 2 + Math.sin(k / 4 * Math.PI) * 3, 206 - Math.cos(k / 4 * Math.PI) * 3 + 2, 2, 2, T(k % 2 ? '#ff3a5a' : '#ffffff')); }
    DC(c, 214, 222, 7, T('#e8a060')); DC(c, 214, 221, 6, T('#ff7ab8')); DC(c, 214, 221, 2.4, T(snow ? '#ffffff' : '#a8f0b8')); for (let k = 0; k < 8; k++) R(c, 210 + (k * 7) % 9, 217 + (k * 5) % 7, 1.4, .8, T(['#ffffff', '#ffd84a', '#5ac8ff'][k % 3]));
  };
  ANIM.candy5 = function (c, E, t, X, P) {
    if (P.river) for (let k = 0; k < 3; k++) for (let x = (k * 17) % 22; x < PW; x += 22) { const xx = (x + t / (40 + k * 10)) % PW; R(c, xx, P.river + 3 + k * 2, 4, 1, 'rgba(160,100,60,.7)'); }
    if (P.chimney) for (let i = 0; i < 6; i++) { const ph = ((t / 2600) + i / 6) % 1; c.globalAlpha = (1 - ph) * .7; DC(c, P.chimney[0] + ph * 8 + Math.sin(ph * 6 + i) * 2, P.chimney[1] - ph * 30, 1.5 + ph * 4, ['#ffd0e8', '#fff0f6', '#e8d8ff'][i % 3]); c.globalAlpha = 1; }
    /* sprinkle rain (or real rain) */
    if (!E.wet && !E.snow) for (let i = 0; i < 18; i++) { const x = (i * 53 + t / 30) % PW, y = (i * 37 + t / 22) % (PH - 40), col = ['#ff5a8a', '#ffd84a', '#5ac8ff', '#b46bff'][i % 4]; c.globalAlpha = .5; R(c, x, y, 1, 2, col); c.globalAlpha = 1; }
    /* gummy bear wandering */
    const gx = 40 + ((t / 70) % 180), gy = 214, hop = Math.abs(Math.sin(t / 160)) * 2, col = ['#ff5a5a', '#5ad85a', '#ffd84a'][Math.floor(t / 9000) % 3];
    c.globalAlpha = .9; DC(c, gx, gy - 4 - hop, 3, col); DC(c, gx, gy - 8.5 - hop, 2.3, col); R(c, gx - 2.4, gy - 11 - hop, 1.5, 1.5, col); R(c, gx + 1, gy - 11 - hop, 1.5, 1.5, col); R(c, gx - 1, gy - 9 - hop, .8, .8, '#1a1a1a'); R(c, gx + .4, gy - 9 - hop, .8, .8, '#1a1a1a'); c.globalAlpha = 1;
    if (E.night) for (let i = 0; i < 14; i++) { const x = (i * 71 + Math.sin(t / 900 + i) * 10) % PW, y = 140 + (i * 23) % 80; if (Math.sin(t / 300 + i) > .3) { R(c, x, y, 1.5, 1.5, ['#ff9ac0', '#a8e0ff', '#fff48a'][i % 3]); } }
  };

  /* ====================== DRAGON'S HOARD ====================== */
  B.lair5 = function (c, E, T, rnd, P) {
    const snow = E.snow;
    /* cave walls framing the scene, opening at the top to the sky */
    for (let x = 0; x < PW; x++) { const edge = 20 + 60 * Math.pow(Math.abs(x - 128) / 128, 1.4) + 6 * Math.sin(x * .13); R(c, x, 0, 1, edge, T('#3a2a2a')); R(c, x, edge - 2, 1, 2, T(snow ? '#f6faff' : '#5a4038')); }
    for (let i = 0; i < 26; i++) { const x = rnd() * PW, e = 20 + 60 * Math.pow(Math.abs(x - 128) / 128, 1.4); tri(c, x, e - 2, 4, 6 + rnd() * 8, T('#3a2a2a')); }
    /* back wall */
    for (let y = HZ - 50; y < HZ + 12; y++) for (let x = 0; x < PW; x += 1) if ((x * 7 + y * 13) % 29 === 0) R(c, x, y, 2, 1, T('#4a3830'));
    for (let x = 0; x < PW; x++) { const h = 70 + 20 * Math.sin(x * .03) + 10 * Math.sin(x * .11); R(c, x, HZ + 12 - h, 1, h, T('#4a3632', .2)); }
    groundBands(c, T, HZ + 10, ['#5a4438', '#503c32', '#46342c', '#3c2c26'], rnd);
    /* the gold mountain */
    const gx = 150, gy = HZ + 34;
    for (let j = 0; j < 46; j++) { const w = 20 + j * 3.4; R(c, gx - w / 2, gy - 46 + j, w, 1, T(j % 5 === 0 ? '#ffe86a' : j % 3 ? '#e8b030' : '#d89a20')); }
    for (let i = 0; i < 220; i++) { const j = rnd() * 46, w = 20 + j * 3.4, x = gx - w / 2 + rnd() * w, y = gy - 46 + j; DC(c, x, y, 1.2, T(rnd() < .5 ? '#ffd84a' : '#ffe86a')); if (rnd() < .2) R(c, x, y - 1, 1, 1, '#fffbe0'); }
    P.sparkles = []; for (let i = 0; i < 16; i++) { const j = rnd() * 44, w = 20 + j * 3.4; P.sparkles.push([gx - w / 2 + rnd() * w, gy - 46 + j]); }
    /* gems, crown, goblets on the pile */
    [[130, 160, '#ff3a5a'], [168, 158, '#3a8aff'], [150, 150, '#3ae07a'], [118, 176, '#b46bff'], [186, 172, '#ff3a5a']].forEach(g => { R(c, g[0] - 2, g[1] - 2, 4, 4, T(g[2])); R(c, g[0] - 1, g[1] - 2, 1, 1, '#ffffff'); });
    R(c, 143, 132, 12, 4, T('#ffd84a')); for (let k = 0; k < 4; k++) tri(c, 144 + k * 3.3, 128, 2.6, 4, T('#ffd84a')); R(c, 147, 133, 2, 2, T('#ff3a5a'));
    R(c, 176, 148, 4, 6, T('#e8b030')); R(c, 175, 147, 6, 1.5, T('#ffd84a')); R(c, 177.5, 154, 1, 3, T('#e8b030')); R(c, 176, 157, 4, 1, T('#e8b030'));
    /* the sleeping dragon curled on top (breathing animated) */
    P.dragon = { x: 156, y: 122 };
    /* treasure chests, torches, bones */
    for (const [x, y] of [[46, 210], [222, 214]]) { R(c, x - 10, y - 9, 20, 9, T('#7a4a22')); for (let j = 0; j < 5; j++) R(c, x - 10, y - 14 + j, 20, 1, T(j % 2 ? '#8a5428' : '#9a602e')); R(c, x - 10, y - 9.5, 20, 1.5, T('#d8a840')); R(c, x - 1.5, y - 9, 3, 3, T('#ffd84a')); for (let k = 0; k < 6; k++) DC(c, x - 7 + k * 2.8, y - 15, 1.3, T('#ffd84a')); }
    P.torches = [[20, 150], [236, 150]];
    P.torches.forEach(p => { R(c, p[0] - 1, p[1], 2, 12, T('#5a3a20')); R(c, p[0] - 2.5, p[1] - 1, 5, 2, T('#7a7a88')); });
    for (let k = 0; k < 4; k++) { const x = 90 + k * 9, y = 222 + (k % 2) * 3; R(c, x, y, 6, 1.4, T('#e8e0c8')); DC(c, x, y + .7, 1.2, T('#e8e0c8')); DC(c, x + 6, y + .7, 1.2, T('#e8e0c8')); }
    DC(c, 112, 220, 3, T('#e8e0c8')); R(c, 110.5, 219, 1.2, 1.2, T('#3a2a2a')); R(c, 112.5, 219, 1.2, 1.2, T('#3a2a2a'));
    /* scattered coins on the floor */
    for (let i = 0; i < 60; i++) { const x = rnd() * PW, y = 190 + rnd() * 36; EL(c, x, y, 1.6, .9, T(rnd() < .5 ? '#ffd84a' : '#e8b030')); }
    if (snow) for (let i = 0; i < 14; i++) EL(c, 128 + (rnd() - .5) * 80, 186 + rnd() * 30, 5 + rnd() * 6, 1.4, '#fbfdff');
  };
  ANIM.lair5 = function (c, E, t, X, P) {
    const glow = (x, y, r, col, a) => { c.globalAlpha = a; DC(c, x, y, r, col); c.globalAlpha = 1; };
    (P.torches || []).forEach((p, i) => { glow(p[0], p[1] - 3, 10, '#ff9a3a', .16 + .05 * Math.sin(t / 120 + i)); const f = Math.floor(t / 90 + i) % 3; R(c, p[0] - 2, p[1] - 6 + f * .5, 4, 5, '#ff6a2a'); R(c, p[0] - 1, p[1] - 8 + f, 2, 4, '#ffd84a'); R(c, p[0] - .5, p[1] - 4, 1, 2, '#fff8c0'); });
    glow(150, 160, 50, '#ffd84a', .07 + .02 * Math.sin(t / 900));
    (P.sparkles || []).forEach((s, i) => { if (Math.sin(t / 240 + i * 2.3) > .75) { R(c, s[0] - .5, s[1] - 2, 1, 4, '#ffffff'); R(c, s[0] - 2, s[1] - .5, 4, 1, '#ffffff'); } });
    /* sleeping dragon */
    if (P.dragon) {
      const d = P.dragon, br = Math.sin(t / 900) * 1.2, sc = '#b83a3a', scD = '#7a2222', scL = '#e85a4a', bel = '#f0c080';
      for (let k = 0; k < 14; k++) { const a = k / 13 * 3.6 - .6, r = 22 - k * .6; DC(c, d.x + Math.cos(a) * r, d.y + 10 + Math.sin(a) * r * .35, 3.4 - k * .15, k % 2 ? sc : scD); }
      EL(c, d.x, d.y + 4 - br, 16, 9 + br, sc); EL(c, d.x - 2, d.y + 1 - br, 12, 5, scL); EL(c, d.x + 2, d.y + 8, 10, 3, bel);
      for (let k = 0; k < 6; k++) tri(c, d.x - 12 + k * 5, d.y - 6 - br - (k % 2), 3, 3, '#ffb347');
      for (let j = 0; j < 12; j++) { const w = 4 + j * 1.6; R(c, d.x - 8 - w, d.y - 4 - br + j * .4, w, 1, j % 3 ? '#8a2a2a' : '#a83a3a'); }
      EL(c, d.x - 20, d.y + 9, 7, 4.5, sc); R(c, d.x - 27, d.y + 9, 6, 3, sc); R(c, d.x - 27, d.y + 11, 6, 1, bel);
      line(c, d.x - 18, d.y + 5, d.x - 15, d.y + 1, '#f4ead0', 1); line(c, d.x - 21, d.y + 5, d.x - 21, d.y + 1, '#f4ead0', 1);
      R(c, d.x - 23, d.y + 8, 3, .8, '#3a1010');
      R(c, d.x - 27.5, d.y + 9, 1, 1, '#3a1010');
      /* snore puffs + z's */
      const ph = (t % 3600) / 3600; c.globalAlpha = Math.max(0, .6 - ph); DC(c, d.x - 30 - ph * 6, d.y + 9 - ph * 6, 1 + ph * 3, '#c8c0c0'); c.globalAlpha = 1;
      const zp = (t % 2400) / 2400; c.globalAlpha = 1 - zp; R(c, d.x - 24 + zp * 6, d.y - zp * 16, 3, .8, '#e8ecff'); line(c, d.x - 21 + zp * 6, d.y - zp * 16 + .8, d.x - 24 + zp * 6, d.y - zp * 16 + 3, '#e8ecff', .8); R(c, d.x - 24 + zp * 6, d.y - zp * 16 + 3, 3, .8, '#e8ecff'); c.globalAlpha = 1;
    }
    /* dust in the light shaft */
    for (let i = 0; i < 14; i++) { const ph = ((t / 8000) + i / 14) % 1; c.globalAlpha = Math.sin(ph * Math.PI) * .5; R(c, 100 + (i * 23) % 60 + Math.sin(t / 900 + i) * 4, 30 + ph * 140, 1, 1, '#fff4c0'); c.globalAlpha = 1; }
  };

  /* ====================== CLOCKWORK TOWN ====================== */
  B.steam5 = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night || E.dusk || E.kind === 'storm' || E.kind === 'fog';
    /* far smokestacks + rooftops */
    for (let k = 0; k < 7; k++) { const x = 8 + k * 38, h = 30 + (k * 13) % 24; R(c, x, HZ - h, 18, h + 6, T('#7a6a68', .5)); R(c, x + 4, HZ - h - 14, 5, 14, T('#6a5a58', .5)); R(c, x + 3, HZ - h - 15, 7, 2, T('#5a4a48', .5)); tri(c, x + 9, HZ - h - 8, 22, 8, T('#5a5068', .5)); if (snow) tri(c, x + 9, HZ - h - 9, 20, 3, '#f6faff'); }
    P.stacks = [12, 50, 88, 126, 164, 202, 240].map((x, k) => [x + 2.5, HZ - (30 + (k * 13) % 24) - 16]);
    groundBands(c, T, HZ + 6, snow ? SNOW_G : ['#8a7a70', '#7a6a62', '#6a5a54', '#5a4c46'], rnd);
    /* clock tower */
    const tx = 128, tb = HZ + 30;
    R(c, tx - 14, tb - 92, 28, 92, T('#a8684a')); R(c, tx - 14, tb - 92, 3, 92, T('#c88a6a')); R(c, tx + 10, tb - 92, 4, 92, T('#7a4a34'));
    for (let j = 0; j < 92; j += 6) for (let k = (j % 12 ? 0 : 4); k < 28; k += 8) R(c, tx - 14 + k, tb - 92 + j, 1, 6, T('#8a5a40'));
    tri(c, tx, tb - 118, 36, 26, T('#4a6a6a')); R(c, tx - .5, tb - 126, 1.5, 8, T('#d8a840')); if (snow) tri(c, tx, tb - 119, 30, 8, '#f6faff');
    DC(c, tx, tb - 74, 11, T('#d8a840')); DC(c, tx, tb - 74, 9.5, lit ? '#fff4c8' : T('#f4ecd8'));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; R(c, tx + Math.cos(a) * 8 - .5, tb - 74 + Math.sin(a) * 8 - .5, 1, 1, T('#3a2a1a')); }
    P.clock = [tx, tb - 74];
    R(c, tx - 6, tb - 20, 12, 20, T('#3a2a2a')); EL(c, tx, tb - 20, 6, 4, T('#3a2a2a')); R(c, tx - 5, tb - 19, 10, 19, T('#6a4a2a'));
    for (const wy of [tb - 50, tb - 36]) { R(c, tx - 9, wy, 5, 7, lit ? '#ffd46a' : T('#3a4a5a')); R(c, tx + 4, wy, 5, 7, lit ? '#ffd46a' : T('#3a4a5a')); }
    /* big gears on the left building */
    R(c, 6, HZ - 10, 50, 50, T('#6a6474')); R(c, 6, HZ - 10, 50, 2, T('#8a8494')); tri(c, 31, HZ - 26, 58, 16, T('#4a4458')); if (snow) tri(c, 31, HZ - 27, 54, 5, '#f6faff');
    P.gears = [[24, HZ + 10, 10, 12], [44, HZ + 22, 7, 9]];
    /* pipes */
    for (const [x, y, w] of [[56, HZ + 14, 58], [142, HZ + 6, 60]]) { R(c, x, y, w, 5, T('#b87a3a')); R(c, x, y, w, 1.5, T('#e0a860')); R(c, x, y + 4, w, 1, T('#7a4a20')); for (let k = 0; k < w; k += 14) { R(c, x + k, y - 1, 3, 7, T('#d8a840')); } }
    R(c, 198, HZ + 6, 5, 40, T('#b87a3a')); R(c, 198, HZ + 6, 1.5, 40, T('#e0a860')); P.valve = [200.5, HZ + 2];
    DC(c, 200.5, HZ + 2, 4, T('#c83a3a')); DC(c, 200.5, HZ + 2, 1.5, T('#7a2a2a'));
    /* right workshop with sign */
    R(c, 208, HZ - 4, 46, 44, T('#7a5a4a')); R(c, 208, HZ - 4, 46, 2, T('#9a7a6a')); tri(c, 231, HZ - 20, 54, 16, T('#4a6a6a')); if (snow) tri(c, 231, HZ - 21, 50, 5, '#f6faff');
    R(c, 214, HZ + 6, 34, 9, T('#3a2a1a')); R(c, 215, HZ + 7, 32, 7, T('#d8a840')); for (let k = 0; k < 5; k++) R(c, 218 + k * 6, HZ + 9, 3, 3, T('#3a2a1a'));
    R(c, 220, HZ + 20, 10, 10, lit ? '#ffd46a' : T('#3a4a5a')); R(c, 236, HZ + 20, 10, 10, lit ? '#ffd46a' : T('#3a4a5a')); R(c, 224.5, HZ + 20, 1, 10, T('#3a2a1a')); R(c, 240.5, HZ + 20, 1, 10, T('#3a2a1a'));
    /* cobbles */
    pathBand(c, T, rnd, snow ? ['#dfe6ef', '#c4d0e0', '#a8b8cc'] : E.wet ? ['#7a7484', '#5a5464', '#454050'] : ['#9a9294', '#7a7274', '#605a5c'], { y0: 180, y1: 214 });
    for (let y = 182; y < 213; y += 4) for (let x = ((y / 4) % 2) * 4; x < PW; x += 8) EL(c, x + 3, y + 1.5, 3, 1.3, T(snow ? '#eef3f9' : E.wet ? '#8a8494' : '#aaa2a4'));
    /* lamp posts, crates, a little robot */
    P.lamps = [];
    for (const lx of [76, 180]) { R(c, lx - 1, 156, 2, 30, T('#3a3a44')); line(c, lx, 158, lx + 6, 152, T('#3a3a44'), 1); R(c, lx + 4, 152, 6, 6, lit ? '#ffd46a' : T('#8a9ab0')); R(c, lx + 4, 151, 6, 1.5, T('#3a3a44')); P.lamps.push([lx + 7, 155]); }
    for (const [x, y] of [[14, 214], [28, 220]]) { R(c, x, y, 14, 12, T('#a8803e')); R(c, x, y, 14, 1, T('#d0a860')); line(c, x, y, x + 14, y + 12, T('#6a4a20'), 1); line(c, x + 14, y, x, y + 12, T('#6a4a20'), 1); }
    P.robot = [232, 222];
  };
  ANIM.steam5 = function (c, E, t, X, P) {
    const dark = E.night || E.dusk || E.kind === 'storm' || E.kind === 'fog';
    (P.gears || []).forEach((g, i) => gear(c, g[0], g[1], g[2], g[3], i ? '#c8a050' : '#a8a4b4', '#4a4458', (i ? -1 : 1) * t / 900));
    if (P.clock) { const d = new Date(), h = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * 6.283 - 1.571, m = d.getMinutes() / 60 * 6.283 - 1.571; line(c, P.clock[0], P.clock[1], P.clock[0] + Math.cos(h) * 4.5, P.clock[1] + Math.sin(h) * 4.5, '#2a1a10', 1); line(c, P.clock[0], P.clock[1], P.clock[0] + Math.cos(m) * 7, P.clock[1] + Math.sin(m) * 7, '#2a1a10', .8); DC(c, P.clock[0], P.clock[1], 1, '#d8a840'); if (dark) { c.globalAlpha = .12; DC(c, P.clock[0], P.clock[1], 16, '#fff4c8'); c.globalAlpha = 1; } }
    (P.stacks || []).forEach((s, i) => { for (let k = 0; k < 4; k++) { const ph = ((t / (2600 + i * 200)) + k / 4) % 1; c.globalAlpha = (1 - ph) * .35; DC(c, s[0] + ph * (E.kind === 'storm' ? 20 : 8), s[1] - ph * 24, 1.5 + ph * 4, dark ? '#5a5a6a' : '#c8c0c0'); c.globalAlpha = 1; } });
    if (P.valve) { const ph = (t % 4200) / 4200; if (ph < .3) { c.globalAlpha = .7 - ph * 2; DC(c, P.valve[0] + 4 + ph * 30, P.valve[1] - 3 - ph * 10, 2 + ph * 10, '#f4f4f8'); c.globalAlpha = 1; } }
    (P.lamps || []).forEach((l, i) => { if (dark) { c.globalAlpha = .18 + .04 * Math.sin(t / 170 + i); DC(c, l[0], l[1], 14, '#ffd46a'); c.globalAlpha = 1; } });
    /* airship drifting across */
    const ax = ((t / 90) % (PW + 120)) - 60, ay = 40 + Math.sin(t / 1400) * 3;
    EL(c, ax, ay, 22, 7, dark ? '#6a4a4a' : '#c86a4a'); EL(c, ax - 3, ay - 2, 16, 3, dark ? '#8a6a6a' : '#e8906a'); for (let k = -16; k <= 16; k += 6) R(c, ax + k, ay - 6, .8, 12, dark ? '#4a3434' : '#9a4a34');
    tri(c, ax + 24, ay - 6, 6, 6, '#8a4a34'); R(c, ax - 7, ay + 9, 14, 4, '#6a4a28'); line(c, ax - 6, ay + 6, ax - 6, ay + 9, '#3a2a1a', .6); line(c, ax + 6, ay + 6, ax + 6, ay + 9, '#3a2a1a', .6);
    gear(c, ax - 10, ay + 11, 2, 6, '#d8a840', '#6a4a28', t / 100);
    /* little robot bobbing */
    if (P.robot) { const [rx, ry] = P.robot, b = Math.floor(t / 400) % 2; R(c, rx - 4, ry - 10 - b, 8, 7, '#a8a4b4'); R(c, rx - 3, ry - 15 - b, 6, 5, '#c8c4d4'); R(c, rx - 2, ry - 13.5 - b, 1.5, 1.5, dark || Math.floor(t / 1500) % 4 ? '#5affe0' : '#2a2a34'); R(c, rx + .5, ry - 13.5 - b, 1.5, 1.5, '#5affe0'); R(c, rx - .5, ry - 18 - b, 1, 3, '#8a8494'); DC(c, rx, ry - 18.5 - b, 1, Math.floor(t / 300) % 2 ? '#ff3a5a' : '#7a2a2a'); R(c, rx - 3, ry - 3, 2, 3, '#7a7484'); R(c, rx + 1, ry - 3, 2, 3, '#7a7484'); }
  };

  /* ====================== RED ROCK CANYON ====================== */
  function mesa(c, T, x, yb, w, h, col, depth, snow) {
    for (let j = 0; j < h; j++) { const ww = w + (j > h * .7 ? (j - h * .7) * 1.6 : 0); R(c, x - ww / 2, yb - h + j, ww, 1, T(j % 7 < 2 ? W.shade(col, .12) : j % 7 === 5 ? W.shade(col, -.15) : col, depth)); }
    R(c, x - w / 2, yb - h, w, 2, T(snow ? '#f6faff' : W.shade(col, .25), depth)); R(c, x + w / 2 - 4, yb - h, 4, h * .7, T(W.shade(col, -.25), depth));
  }
  B.canyon5 = function (c, E, T, rnd, P) {
    const snow = E.snow;
    mesa(c, T, 40, HZ + 2, 46, 34, '#c86a4a', .55, snow); mesa(c, T, 200, HZ + 2, 60, 44, '#b85a3a', .55, snow); mesa(c, T, 124, HZ + 4, 30, 22, '#d8805a', .55, snow);
    /* two near cliffs with a gap (and a waterfall) between */
    for (let x = 0; x < 96; x++) { const top = HZ - 20 + Math.sin(x * .07) * 4 + (x > 80 ? (x - 80) * .6 : 0); for (let y = top; y < 190; y++) R(c, x, y, 1, 1, T((Math.floor(y / 6) + (x > 86 ? 1 : 0)) % 3 === 0 ? '#a84a2a' : (Math.floor(y / 6)) % 3 === 1 ? '#c8603a' : '#b8583a')); R(c, x, top, 1, 2, T(snow ? '#f6faff' : '#7aa050')); }
    for (let x = 160; x < PW; x++) { const top = HZ - 26 + Math.sin(x * .05) * 5 + (x < 176 ? (176 - x) * .7 : 0); for (let y = top; y < 190; y++) R(c, x, y, 1, 1, T((Math.floor(y / 6)) % 3 === 0 ? '#a84a2a' : (Math.floor(y / 6)) % 3 === 1 ? '#c8603a' : '#b8583a')); R(c, x, top, 1, 2, T(snow ? '#f6faff' : '#7aa050')); }
    /* river at the bottom of the gap */
    P.fall = { x0: 104, x1: 152, top: HZ - 12, bot: 186 };
    for (let y = HZ - 12; y < 190; y++) { const f = (y - HZ + 12) / 78; R(c, 96, y, 64, 1, T(W.hexMix('#7a3a22', '#5a2a1a', f))); }
    for (let y = 180; y < 192; y++) R(c, 96, y, 64, 1, (E.cold || snow) ? T('#bfe0f0') : T('#3a8ac0'));
    /* rope bridge */
    P.bridge = { x0: 92, x1: 164, y: HZ - 14 };
    /* valley floor */
    groundBands(c, T, 190, snow ? SNOW_G : E.wet ? ['#a8603a', '#985434', '#88482e', '#783e28'] : ['#d8905a', '#c8804e', '#b87244', '#a8643a'], rnd);
    pathBand(c, T, rnd, snow ? ['#dfe8f3', '#c4d3e5', '#aabcd2'] : ['#e8a86a', '#d8985a', '#c8884e'], { y0: 196, y1: 216, rocks: '#8a4a2a' });
    /* cacti, skull, tumbleweed spot, campfire-free rocks */
    cactus(c, T, 24, 222, 28, snow, !snow); cactus(c, T, 236, 218, 22, snow, false); cactus(c, T, 70, 214, 14, snow, false);
    rock(c, T, 196, 226, 22, 9, '#a85a3a', snow); rock(c, T, 120, 228, 16, 7, '#b8683e', snow);
    R(c, 160, 220, 8, 5, T('#f0e8d0')); R(c, 158, 217, 3, 3, T('#f0e8d0')); R(c, 167, 217, 3, 3, T('#f0e8d0')); R(c, 161.5, 221, 1.5, 1.5, T('#3a2a1a')); R(c, 164.5, 221, 1.5, 1.5, T('#3a2a1a'));
    if (!snow) stipple(c, T, rnd, 192, 226, 120, '#e8b07a', 0, 1);
  };
  ANIM.canyon5 = function (c, E, t, X, P) {
    if (P.fall) {
      const f = P.fall, frozen = E.snow || (E.cold && !E.wet);
      for (let x = 118; x < 138; x++) for (let y = f.top + 22; y < 184; y += 3) { const ph = ((t / 120) + x * .37 + y * .1) % 3; R(c, x, y + (frozen ? 0 : ph), 1, 2, frozen ? (x % 3 ? '#d8eef8' : '#ffffff') : (x % 3 ? '#7ac8f0' : '#e8f8ff')); }
      if (!frozen) for (let i = 0; i < 8; i++) { const ph = ((t / 700) + i / 8) % 1; c.globalAlpha = (1 - ph) * .7; DC(c, 120 + i * 2.5 + Math.sin(i) * 2, 182 - ph * 6, 1 + ph * 3, '#ffffff'); c.globalAlpha = 1; }
      for (let x = 98; x < 158; x += 6) R(c, (x + t / 40) % 60 + 98, 184, 3, 1, 'rgba(255,255,255,.6)');
    }
    if (P.bridge) {
      const b = P.bridge, sway = Math.sin(t / 900) * (E.kind === 'storm' ? 2.5 : 1);
      for (let x = b.x0; x <= b.x1; x += 3) { const k = (x - b.x0) / (b.x1 - b.x0), sag = Math.sin(k * Math.PI) * 8 + sway * Math.sin(k * Math.PI); R(c, x, b.y + sag, 2.5, 1.5, '#8a5a30'); R(c, x, b.y + sag, 2.5, .5, '#b07a44'); }
      for (const off of [-7, -6]) for (let x = b.x0; x <= b.x1; x += 1) { const k = (x - b.x0) / (b.x1 - b.x0), sag = Math.sin(k * Math.PI) * 6 + sway * Math.sin(k * Math.PI); R(c, x, b.y + off + sag, 1, .6, '#c8a070'); }
      for (const x of [b.x0, b.x1]) { R(c, x - 1, b.y - 9, 2, 10, '#5a3a20'); }
    }
    /* hawk circling */
    if (!E.wet) { const a = t / 2600, hx = 128 + Math.cos(a) * 60, hy = 50 + Math.sin(a) * 14, f = Math.floor(t / 300) % 2; R(c, hx - 4, hy - f, 4, 1, '#3a2a1a'); R(c, hx, hy, 1.5, 1.5, '#3a2a1a'); R(c, hx + 1.5, hy - f, 4, 1, '#3a2a1a'); }
    /* tumbleweed */
    if (!E.snow && !E.wet) { const ph = (t % 9000) / 9000, x = -10 + ph * (PW + 20), y = 206 - Math.abs(Math.sin(ph * 30)) * 6; c.strokeStyle = '#a8804a'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, 4, 0, 6.3); c.stroke(); line(c, x - 3, y - 2, x + 3, y + 2, '#8a6a3a', .8); line(c, x - 3, y + 2, x + 3, y - 2, '#8a6a3a', .8); }
    if (E.night && !E.wet) for (let i = 0; i < 10; i++) { const x = (i * 83) % PW, y = 200 + (i * 17) % 24; if (Math.sin(t / 400 + i * 2) > .5) R(c, x, y, 1, 1, '#f4ff8a'); }
  };

  /* ====================== SUNFLOWER VALLEY ====================== */
  function sunflower(c, T, x, yb, h, s, face) {
    R(c, x - .5, yb - h, 1.5, h, T('#4a8a2a')); R(c, x - 4 * s, yb - h * .5, 4 * s, 2 * s, T('#5aa038')); R(c, x + 1, yb - h * .65, 4 * s, 2 * s, T('#5aa038'));
    const cy = yb - h - 3 * s;
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; EL(c, x + face + Math.cos(a) * 3.4 * s, cy + Math.sin(a) * 3.4 * s, 1.8 * s, 1.8 * s, T(i % 2 ? '#ffd84a' : '#ffc030')); }
    DC(c, x + face, cy, 2.4 * s, T('#6a3a1a')); R(c, x + face - 1, cy - 1, 1, 1, T('#8a5a2a'));
  }
  B.sunflower5 = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night || E.dusk;
    ridge(c, T, HZ - 6, 40, 1.9, '#8aa0c8', .6, { peaky: false, snow: snow || E.cold, snowLine: .5 });
    ridge(c, T, HZ + 2, 26, 6.6, pk(E, '#7ab860', '#b8b050', '#6aa080', '#dfe8f2'), .42, { rough: true });
    /* rolling field rows */
    groundBands(c, T, HZ + 6, gcols(E, ['#8ac860', '#7ab852', '#6aa846', '#5c983c'], ['#c8c060', '#b8b050', '#a8a044', '#989038'], ['#7aa890', '#6a9880', '#5a8870', '#4e7862'], SNOW_G), rnd);
    /* far sunflower field (yellow dots) */
    if (!snow && !E.cold) for (let i = 0; i < 300; i++) { const y = HZ + 6 + rnd() * 26, x = rnd() * PW; R(c, x, y, 1.5 + (y - HZ) / 20, 1.5, T(rnd() < .8 ? '#ffd84a' : '#6a3a1a')); }
    /* red barn + silo */
    const bx = 214, bb = HZ + 28;
    R(c, bx - 18, bb - 24, 36, 24, T('#c83a2a')); R(c, bx - 18, bb - 24, 3, 24, T('#e85a4a')); for (let k = 0; k < 36; k += 4) R(c, bx - 18 + k, bb - 24, .8, 24, T('#a82a1a'));
    for (let j = 0; j < 12; j++) { const w = 40 * (j + 1) / 12; R(c, bx - w / 2, bb - 36 + j, w, 1, T('#5a3a2a')); } if (snow) for (let j = 0; j < 4; j++) { const w = 40 * (j + 1) / 12; R(c, bx - w / 2, bb - 36 + j, w, 1, '#f6faff'); }
    R(c, bx - 7, bb - 16, 14, 16, T('#f4ecd8')); line(c, bx - 7, bb - 16, bx + 7, bb, T('#f4ecd8'), 1); R(c, bx - 6, bb - 15, 12, 15, T('#8a2a1a')); line(c, bx - 6, bb - 15, bx + 6, bb, T('#f4ecd8'), 1); line(c, bx + 6, bb - 15, bx - 6, bb, T('#f4ecd8'), 1);
    R(c, bx - 4, bb - 30, 8, 6, lit ? '#ffd46a' : T('#3a2a1a'));
    R(c, bx - 32, bb - 40, 12, 40, T('#b8b8c8')); EL(c, bx - 26, bb - 40, 6, 4, T('#8a8a9a')); for (let j = 0; j < 40; j += 5) R(c, bx - 32, bb - 40 + j, 12, .8, T('#8a8a9a'));
    /* beehives */
    P.hives = [];
    for (const hx of [30, 48]) { const hy = 196; R(c, hx - 1, hy, 2, 8, T('#6a4a28')); for (let k = 0; k < 4; k++) EL(c, hx, hy - 3 - k * 3, 6 - k * .9, 2, T(k % 2 ? '#e8b040' : '#d89a30')); R(c, hx - 1.5, hy - 4, 3, 2, T('#3a2a1a')); if (snow) EL(c, hx, hy - 13.5, 3, 1.2, '#f6faff'); P.hives.push([hx, hy - 6]); }
    /* path */
    pathBand(c, T, rnd, snow ? ['#dfe8f3', '#c4d3e5', '#aabcd2'] : E.wet ? ['#8a6a4a', '#6e5238', '#563e2a'] : ['#c8a878', '#b0905e', '#94784a'], { y0: 182, y1: 210 });
    /* scarecrow */
    const sx = 168, sy = 214;
    R(c, sx - 1, sy - 30, 2, 30, T('#6a4a28')); R(c, sx - 12, sy - 24, 24, 2, T('#6a4a28'));
    R(c, sx - 6, sy - 24, 12, 12, T('#4a6ab8')); for (let k = 0; k < 3; k++) R(c, sx - 5 + k * 4, sy - 22 + k * 3, 2, 2, T('#e85a4a'));
    R(c, sx - 13, sy - 24, 3, 3, T('#e8c860')); R(c, sx + 10, sy - 24, 3, 3, T('#e8c860'));
    DC(c, sx, sy - 29, 4, T('#e8d0a0')); R(c, sx - 2, sy - 30, 1, 1, T('#2a2a2a')); R(c, sx + 1, sy - 30, 1, 1, T('#2a2a2a')); R(c, sx - 1.5, sy - 27.5, 3, .6, T('#2a2a2a'));
    R(c, sx - 7, sy - 33, 14, 2, T('#a8803e')); R(c, sx - 4, sy - 37, 8, 4, T('#a8803e')); R(c, sx - 4, sy - 34, 8, 1, T('#c83a2a'));
    if (snow) { R(c, sx - 7, sy - 34, 14, 1.2, '#f6faff'); R(c, sx - 4, sy - 38, 8, 1.2, '#f6faff'); }
    /* near sunflowers (or dry stalks when cold) */
    if (!snow && !E.cold) { [[8, 232, 52, 1.4, 1], [84, 226, 40, 1.1, 0], [100, 230, 46, 1.2, 1], [128, 232, 36, 1, -1], [246, 232, 50, 1.3, -1], [228, 236, 38, 1, 0]].forEach(f => sunflower(c, T, f[0], f[1], f[2], f[3], f[4])); }
    else for (let k = 0; k < 6; k++) { const x = [8, 84, 100, 128, 246, 228][k]; R(c, x, 196, 1.5, 36, T('#8a7a4a')); DC(c, x + .5, 194, 2.4, T('#5a3a1a')); if (snow) EL(c, x + .5, 191.5, 3, 1, '#f6faff'); }
    /* fence */
    for (let x = 60; x < 156; x += 10) { R(c, x, 186, 2, 12, T('#a8803e')); } R(c, 60, 189, 96, 1.5, T('#c8a060')); R(c, 60, 194, 96, 1.5, T('#c8a060'));
  };
  ANIM.sunflower5 = function (c, E, t, X, P) {
    /* hot air balloon */
    const bx = 70 + Math.sin(t / 5000) * 30, by = 50 + Math.sin(t / 2200) * 6;
    const st = ['#ff5a5a', '#ffd84a', '#4aa8ff', '#5ad85a', '#ff8a2a', '#b46bff'];
    for (let j = 0; j < 22; j++) { const w = 22 * Math.sin((j + 2) / 24 * Math.PI) * (j > 16 ? .8 : 1); for (let k = 0; k < 6; k++) R(c, bx - w / 2 + k * w / 6, by - 22 + j, w / 6 + .5, 1, E.night ? W.hexMix(st[k], '#0a1038', .45) : st[k]); }
    line(c, bx - 5, by - 1, bx - 3, by + 6, '#5a3a20', .6); line(c, bx + 5, by - 1, bx + 3, by + 6, '#5a3a20', .6);
    R(c, bx - 4, by + 6, 8, 5, '#a8803e'); R(c, bx - 4, by + 6, 8, 1, '#d0a860');
    if (Math.floor(t / 2000) % 3 === 0) { R(c, bx - 1, by - 2, 2, 2, '#ffb030'); R(c, bx - .5, by - 3, 1, 1, '#fff4a0'); }
    /* bees */
    if (!E.wet && !E.snow && !E.night && !E.cold) (P.hives || []).forEach((h, i) => { for (let k = 0; k < 4; k++) { const a = t / (300 + k * 60) + k * 1.6 + i, x = h[0] + Math.cos(a) * (6 + k * 3), y = h[1] - 6 + Math.sin(a * 1.3) * 5; R(c, x, y, 1.5, 1, '#ffd84a'); R(c, x + .5, y, .5, 1, '#1a1a1a'); R(c, x, y - 1, 1, .8, 'rgba(255,255,255,.8)'); } });
    /* windblown petals / pollen */
    for (let i = 0; i < 12; i++) { const ph = ((t / 7000) + i / 12) % 1; c.globalAlpha = Math.sin(ph * Math.PI) * .7; R(c, (i * 41 + t / 50) % PW, 200 - ph * 120, 1, 1, E.snow ? '#ffffff' : '#fff48a'); c.globalAlpha = 1; }
    /* crows on the scarecrow arm */
    if (!E.wet && Math.floor(t / 8000) % 2 === 0) { const f = Math.floor(t / 400) % 2; R(c, 177, 186 - f * .5, 4, 3, '#1a1a24'); R(c, 180, 185 - f, 2, 2, '#1a1a24'); R(c, 182, 186 - f, 1.5, .8, '#e0a040'); }
    if (E.night && !E.wet) for (let i = 0; i < 18; i++) { const x = (i * 67 + Math.sin(t / 1000 + i) * 12) % PW, y = 150 + (i * 23) % 70, a = .4 + .6 * Math.sin(t / 400 + i * 1.7); if (a > .45) { c.globalAlpha = a; R(c, x, y, 1.5, 1.5, '#f4ff8a'); c.globalAlpha = 1; } }
  };
})();
} catch (e) { console.error("Warrior: scene5.js failed to start", e); }

/* ===================================== FILE: enemies3.js ===================================== */
try {
/* Warrior — Monsters v4.1
   1. Truly random arrival times: the wait before the next monster is now an exponential random
      number (like real-life random events), so it can be 1 minute or 15. Average stays the same as the setting.
   2. Fair variety ("shuffle bag"): every monster your Warrior can meet shows up once before any repeats,
      in a random order. Common ones no longer crowd out dragons and goblins.
   3. Goblins can appear from day 0 and Baby Dragons from day 4 (dragons were locked until day 10).
   4. New monsters: Fire Bird, Ice Wolf, Electric Snake.
   Loads after enemies.js and enemies2.js. */
(function () {
  'use strict';
  if (!window.W || !W.ENEMY_KINDS || !W.Enemies) return;
  const KINDS = W.ENEMY_KINDS, En = W.Enemies;

  /* ---------- unlock ages ---------- */
  if (KINDS.goblin) KINDS.goblin.minAge = 0;
  if (KINDS.dragonling) KINDS.dragonling.minAge = 4;

  /* ---------- new monsters ---------- */
  const env = () => { try { return W.getEnv(W.G); } catch (e) { return {}; } };
  const NEW = {
    firebird: { name: 'Fire Bird', e: '🔥', hp: 2, fly: true, speed: 26, h: 10, coins: [3, 5], scary: .25, age: 3, ok: () => { const E = env(); return !E.snow && E.kind !== 'rain'; } },
    icewolf: { name: 'Ice Wolf', e: '🐺', hp: 3, fly: false, speed: 22, h: 12, coins: [3, 6], scary: .3, age: 3, ok: () => !env().hot },
    zapsnake: { name: 'Electric Snake', e: '⚡', hp: 2, fly: false, speed: 18, h: 9, coins: [3, 5], scary: .25, age: 3, ok: () => true }
  };
  Object.keys(NEW).forEach(id => {
    if (KINDS[id]) return;
    const n = NEW[id], k = { name: n.name, e: n.e, hp: n.hp, fly: n.fly, speed: n.speed, h: n.h, coins: n.coins, scary: n.scary };
    Object.defineProperty(k, 'minAge', { enumerable: true, get() { try { return n.ok() ? n.age : Infinity; } catch (e) { return Infinity; } } });
    KINDS[id] = k;
  });

  /* ---------- 1. truly random timing ---------- */
  const expo = () => -Math.log(1 - Math.random());               /* mean 1, any length */
  En.reschedule = function () {
    const g = En.gap();
    En.nextAt = g ? performance.now() + g * Math.min(3, Math.max(.2, expo())) : 0;
  };
  En.reschedule();

  /* ---------- 2. shuffle bag: the spawner asks W.wpick to choose among all monster ids ---------- */
  const isMonsterList = items => Array.isArray(items) && items.length === Object.keys(KINDS).length && items.every(k => typeof k === 'string' && KINDS[k]);
  const wpick0 = W.wpick;
  W.wpick = function (items, wfn, r) {
    if (!isMonsterList(items)) return wpick0.apply(this, arguments);
    const G = W.G || {}, ok = items.filter(id => { try { return wfn(id) > 0; } catch (e) { return false; } });
    if (!ok.length) return wpick0.apply(this, arguments);
    G.monsterBag = Array.isArray(G.monsterBag) ? G.monsterBag : [];
    let left = ok.filter(id => !G.monsterBag.includes(id));
    if (!left.length) { G.monsterBag = []; left = ok.slice(); }
    /* never the same monster twice in a row */
    if (left.length > 1 && G.lastMonster) left = left.filter(id => id !== G.lastMonster);
    const id = left[Math.floor(Math.random() * left.length)];
    G.monsterBag.push(id); G.lastMonster = id;
    return id;
  };
  W.monsterUnlocked = () => Object.keys(KINDS).filter(id => (W.G ? (W.G.age || 0) : 0) >= KINDS[id].minAge);

  /* ---------- drawing ---------- */
  const DK = '#1a1222', GY = () => W.GROUND_Y, alt = (t, ms) => Math.floor(t / ms) % 2;
  const PAINT = {
    firebird(R, ell, fl, t, e, d) {
      const f = alt(t, 100);
      for (let i = 0; i < 6; i++) { const ph = ((t / 400) + i / 6) % 1; R(-4 - ph * 6, -6 + Math.sin(i * 2 + t / 90) * 1.5, 1.2 - ph * .6 + .4, 1, ['#ffd84a', '#ff8a2a', '#ff4a2a'][i % 3]); }
      for (const s of [-1, 1]) { const up = f ? -4 : 1; fl(-1, -7, -3 + s * .5, -11 + up, '#ff6a2a', 1.6); fl(-3 + s * .5, -11 + up, -7, -9 + up * .6, '#ffb030', 1.2); fl(0, -7, -6, -8 + up * .4, '#ffd84a', 1); }
      ell(0, -6.5, 3.6, 2.6, '#ff5a2a'); ell(.5, -6, 2.4, 1.6, '#ffb030');
      ell(3.8, -8.4, 2, 1.9, '#ff5a2a'); R(5.4, -8.4, 2.2, 1, '#ffd84a'); R(5.4, -7.6, 1.6, .6, '#e8a020');
      fl(3, -10, 2, -12.5 - alt(t, 140), '#ffd84a', .8); fl(4, -10.2, 4, -13 - alt(t, 160), '#ff8a2a', .8);
      fl(-3.5, -6, -8, -4 + Math.sin(t / 120), '#ff4a2a', 1.2); fl(-3.5, -5.5, -8.5, -6 + Math.sin(t / 130), '#ffb030', .8);
      if (d) { R(3.9, -9, 1, 1, DK); R(4.2, -9, .4, .4, '#ffffff'); }
    },
    icewolf(R, ell, fl, t, e, d) {
      const f = e.state === 'enter' || e.state === 'leave' ? alt(t, 130) : 0, atk = e.state === 'fight' && alt(t, 280);
      const fur = '#c8e4f8', furD = '#8ab8e0', furL = '#f0faff';
      R(-5, -4 - f, 1.8, 4 + f, furD); R(-2.8, -4 - (1 - f), 1.8, 4 + (1 - f), fur); R(2, -4 - (1 - f), 1.8, 4 + (1 - f), furD); R(4, -4 - f, 1.8, 4 + f, fur);
      ell(0, -6.5, 6, 3, fur); ell(-.5, -7.5, 4.5, 1.6, furL); for (let k = -4; k <= 3; k += 2) R(k, -9.6, 1, 1, furL);
      fl(-5.5, -7, -9, -10 + Math.sin(t / 200) * 1.2, fur, 1.8); R(-9.6, -11 + Math.sin(t / 200) * 1.2, 1.4, 1.4, furL);
      ell(6, -9 - (atk ? 1 : 0), 2.8, 2.4, fur); R(7.6, -8.6 - (atk ? 1 : 0), 2.8, 1.6, fur); R(7.6, -7.4 - (atk ? 1 : 0), 2.8, .8 + (atk ? 1 : 0), furD);
      fl(5, -11, 4.4, -13.6, fur, 1); fl(6.6, -11, 6.8, -13.6, fur, 1);
      for (let k = 0; k < 3; k++) R(-3 + k * 2.4, -9.8 - k % 2, .8, 1.2, '#7ae0ff');
      if (d) { R(6.6, -9.8 - (atk ? 1 : 0), 1, .9, '#2ad8ff'); R(10, -8.6 - (atk ? 1 : 0), .7, .7, DK); if (atk) { R(8, -6.6, .5, .8, '#ffffff'); R(9.2, -6.6, .5, .8, '#ffffff'); } }
    },
    zapsnake(R, ell, fl, t, e, d) {
      const wig = t / 160, segs = 11;
      for (let i = segs; i >= 0; i--) { const x = -7 + i * 1.3, y = -2 + Math.sin(wig + i * .7) * 1.4; ell(x, y, 1.4, 1.3, i % 2 ? '#3a6aff' : '#ffd84a'); }
      const hx = 8.6, hy = -4 + Math.sin(wig + segs * .7) * 1.2 - (e.state === 'fight' ? alt(t, 260) * 2 : 0);
      ell(hx, hy, 2.4, 1.9, '#3a6aff'); R(hx - 1, hy - 1.8, 2, .6, '#ffd84a');
      if (d) { R(hx + .2, hy - .8, .9, .9, '#ffffff'); R(hx + .5, hy - .6, .4, .5, DK); fl(hx + 2.2, hy + .4, hx + 3.6, hy + .4 + Math.sin(t / 90) * .6, '#ff3a5a', .5); }
      if (alt(t, 180)) { const zx = W.rnd(-6, 8), zy = W.rnd(-8, -4); fl(zx, zy, zx + 1.4, zy + 1.4, '#fff48a', .6); fl(zx + 1.4, zy + 1.4, zx + .4, zy + 2.4, '#fff48a', .6); fl(zx + .4, zy + 2.4, zx + 2, zy + 4, '#fff48a', .6); }
    }
  };
  const sn = v => Math.round(v * 2) / 2;
  function draw(ctx, e, t) {
    const k = e.k, flash = t - e.hitT < 140, dir = e.dir, x0 = e.x + dir * (e.lunge || 0), y0 = e.y;
    ctx.save(); ctx.scale(2, 2);
    if (e.state !== 'dead') { ctx.fillStyle = `rgba(10,8,30,${k.fly ? .14 : .24})`; ctx.fillRect(Math.round(e.x - 6), GY() - 1, 12, .5); ctx.fillRect(Math.round(e.x - 4), GY() - .5, 8, .5); }
    ctx.globalAlpha = e.state === 'dead' ? Math.max(0, 1 - (t - e.st) / 400) : 1;
    const glow = { firebird: '#ff8a2a', icewolf: '#7ae0ff', zapsnake: '#fff48a' }[e.id];
    ctx.save(); ctx.globalAlpha *= .16 + .06 * Math.sin(t / 140); ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x0, y0 - k.h / 2, k.h * .9, 0, 6.3); ctx.fill(); ctx.restore();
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
    if (e.state === 'fight' && e.max > 1) for (let i = 0; i < e.max; i++) { ctx.fillStyle = i < e.hp ? '#ff5a6a' : 'rgba(30,20,40,.6)'; ctx.fillRect(Math.round(e.x - e.max * 1.5 + i * 3), Math.round(e.y - k.h - 6), 2, 1.5); }
    ctx.restore();
  }
  W.drawMonster3 = draw; W.MONSTER3 = Object.keys(NEW);
  const front = W.drawSceneFront;
  W.drawSceneFront = function (ctx, envv, t) {
    const e = En.cur;
    if (e && PAINT[e.id]) {
      if (En.drawing) { try { draw(ctx, e, t); } catch (err) { console.error(err); } }
      En.cur = null; try { return front.apply(this, arguments); } finally { En.cur = e; }
    }
    return front.apply(this, arguments);
  };
})();
} catch (e) { console.error("Warrior: enemies3.js failed to start", e); }

/* ===================================== FILE: instruments2.js ===================================== */
try {
/* Warrior — more instruments (v4.1): Lute, Pan Pipes, Accordion, Xylophone.
   Each has its own synthesized sound (no audio files), its own pixel drawing in the Warrior's hands,
   and its own playing animation. They show up in the instrument picker (setup and Settings).
   Loads after bard.js (and after sleepy.js if present). */
(function () {
  'use strict';
  if (!window.W || !W.INSTRUMENTS || !W.Bard) return;
  const ADD = [
    { id: 'lute', name: 'Lute', desc: 'A round-backed medieval lute. Very bard.', col: '#e8b060', base: 57, poly: true, wind: false },
    { id: 'panpipes', name: 'Pan Pipes', desc: 'Breathy little pipes from the hills.', col: '#a8e06a', base: 69, poly: false, wind: true },
    { id: 'accordion', name: 'Accordion', desc: 'Squeeze-box polkas and sea shanties.', col: '#ff7a8a', base: 60, poly: true, wind: false },
    { id: 'xylophone', name: 'Xylophone', desc: 'Bright rainbow bars, bonk bonk bonk.', col: '#7ad8ff', base: 72, poly: true, wind: false }
  ];
  ADD.forEach(i => { if (!W.INSTRUMENTS.some(x => x.id === i.id)) W.INSTRUMENTS.push(i); });
  const NEW = ADD.map(i => i.id), isNew = id => NEW.includes(id);
  const mf = m => 440 * Math.pow(2, (m - 69) / 12), rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- sound ---------- */
  let nb = null;
  const noiseBuf = ctx => { if (nb) return nb; const n = ctx.sampleRate, b = ctx.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (nb = b); };
  function osc(ctx, type, f, t, stop, dest, det) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (det) o.detune.setValueAtTime(det, t); o.connect(dest); o.start(t); o.stop(stop + .05); return o; }
  function pluck(g, t, peak, dec) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dec); }
  function held(g, t, peak, att, end) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + att); g.gain.setValueAtTime(Math.max(.0002, peak * .9), Math.max(t + att, end - .05)); g.gain.exponentialRampToValueAtTime(.0001, end + .1); }
  function voice(id, m, t, dur, v, det, x, dest) {
    const ctx = W.audio.ctx, f = mf(m), V = v * .22 * (x === 'bass' ? .8 : x === 'harm' ? .7 : 1), g = ctx.createGain(); g.connect(dest);
    switch (id) {
      case 'lute': {
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2400, t); lp.frequency.exponentialRampToValueAtTime(600, t + .4); lp.connect(g);
        pluck(g, t, V * .9, Math.max(.7, dur * 1.4));
        osc(ctx, 'triangle', f, t, t + dur * 1.4 + .8, lp, det); const g2 = ctx.createGain(); g2.gain.value = .35; g2.connect(lp); osc(ctx, 'sawtooth', f, t, t + .6, g2, (det || 0) + 6);
        break;
      }
      case 'panpipes': {
        const end = t + dur; held(g, t, V * 1.05, .06, end);
        osc(ctx, 'sine', f, t, end + .12, g, det); const g2 = ctx.createGain(); g2.gain.value = .18; g2.connect(g); osc(ctx, 'sine', f * 2, t, end + .12, g2, det);
        const s = ctx.createBufferSource(); s.buffer = noiseBuf(ctx); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 1.5; bp.Q.value = 4; const ng = ctx.createGain();
        held(ng, t, V * .35, .03, end); s.connect(bp); bp.connect(ng); ng.connect(dest); s.start(t, Math.random() * .5); s.stop(end + .15);
        break;
      }
      case 'accordion': {
        const end = t + dur, lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; lp.connect(g);
        held(g, t, V * .55, .05, end);
        osc(ctx, 'sawtooth', f, t, end + .12, lp, (det || 0) - 7); osc(ctx, 'sawtooth', f, t, end + .12, lp, (det || 0) + 7); osc(ctx, 'square', f / 2, t, end + .12, lp, det);
        const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.5; lg.gain.value = V * .12; l.connect(lg); lg.connect(g.gain); l.start(t); l.stop(end + .15);
        break;
      }
      case 'xylophone': {
        pluck(g, t, V * 1.2, .5);
        osc(ctx, 'sine', f, t, t + .6, g, det);
        const g2 = ctx.createGain(); pluck(g2, t, .45, .12); g2.connect(g); osc(ctx, 'sine', f * 3.93, t, t + .15, g2, det);
        const s = ctx.createBufferSource(); s.buffer = noiseBuf(ctx); const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3000; const ng = ctx.createGain(); pluck(ng, t, V * .4, .03); s.connect(hp); hp.connect(ng); ng.connect(dest); s.start(t); s.stop(t + .05);
        break;
      }
    }
  }
  const play0 = W.Bard.play;
  W.Bard.play = function (song, insId, who) {
    const r = play0.apply(this, arguments);     /* original bookkeeping (its own synth stays silent for these) */
    try {
      if (isNew(insId) && W.audio.sfxOn !== false && W.audio.ctx && W.Bard.gain) {
        const ctx = W.audio.ctx, dest = W.Bard.gain, spb = 60 / song.bpm, t0 = ctx.currentTime + .08, tier = song.tier || 0;
        const sloppy = [70, 30, 9, 3, 0][tier] || 0, late = [.09, .045, .015, .006, 0][tier] || 0;
        song.notes.forEach(n => { if (n.x === 'kick' || n.x === 'snare' || n.x === 'hat' || n.x === 'crash' || n.x === 'tom') return; try { voice(insId, n.m, Math.max(t0, t0 + n.t * spb + (late ? rnd(-late, late) : 0)), Math.max(.06, n.d * spb), n.v, sloppy ? rnd(-sloppy, sloppy) : 0, n.x, dest); } catch (e) { } });
      }
    } catch (e) { console.error(e); }
    return r;
  };

  /* ---------- drawing ---------- */
  const paint0 = W.paintInstrument;
  W.paintInstrument = function (R, tools, id, a, t) {
    if (!isNew(id)) return paint0.apply(this, arguments);
    const { fl, fp, ell } = tools, s = a.s || 1, hf = a.hf || { x: a.bw / 2 + 2, y: a.sy + 2 }, hb = a.hb || { x: -a.bw / 2 - 2, y: a.sy + 2 };
    const bw = a.bw, hw = a.hw, sy = a.sy, bb = a.bodyBot, my = a.mouthY;
    switch (id) {
      case 'lute': {
        const gx = bw / 2 - 1, gy = bb - 2.8 * s;
        fl(gx + 2 * s, gy - 3 * s, hf.x + 1.5, hf.y - 2.5, '#5a3418', 1);
        fl(hf.x + 1.5, hf.y - 2.5, hf.x + 3.5, hf.y - 1.2, '#3a2010', 1.2); for (let k = 0; k < 3; k++) R(hf.x + 2 + k * .7, hf.y - 2.6 + k * .45, .5, .5, '#f0e0b0');
        ell(gx, gy, 3.8 * s, 3 * s, '#5a3418'); ell(gx, gy, 3.4 * s, 2.6 * s, '#d89a50'); for (let k = -2; k <= 2; k += 1.3) R(gx + k * s, gy - 2.4 * s, .4, 4.6 * s, '#b07a38');
        ell(gx + .6 * s, gy - .8 * s, 1, 1, '#2a1408'); R(gx - 1.6 * s, gy + 1 * s, 2.4, .6, '#3a2414');
        break;
      }
      case 'panpipes': {
        const px = hw / 2 - 1, py = my - .5;
        for (let i = 0; i < 6; i++) { const h = (6 - i * .7) * s; R(px + i * 1.1, py, 1, h, i % 2 ? '#c8a860' : '#e0c078'); R(px + i * 1.1, py, .5, h, '#f4e0a8'); R(px + i * 1.1 + .2, py, .6, .5, '#3a2a10'); }
        R(px - .2, py + 2 * s, 6.8, .8, '#8a3a2a');
        break;
      }
      case 'accordion': {
        const sq = 1 + .5 * Math.sin(t / 220), cx = 1, cy = sy + 2.5, half = (bw / 2 + 1) * sq, h = 5 * s;
        R(cx - half - 2, cy, 2, h, '#7a2a3a'); R(cx + half, cy, 2, h, '#7a2a3a'); R(cx - half - 2, cy, 2, .5, '#c84a5a'); R(cx + half, cy, 2, .5, '#c84a5a');
        for (let k = 0; k < 3; k++) { R(cx - half - 1.6, cy + 1 + k * 1.3, .6, .6, '#f4ead0'); R(cx + half + .9, cy + 1 + k * 1.3, .6, .6, '#2a2a2a'); }
        for (let x = cx - half; x < cx + half; x += 1) R(x, cy + .3, 1, h - .6, Math.floor(x) % 2 ? '#e8e0d0' : '#ff7a8a');
        R(cx - half, cy, half * 2, .5, '#d8c060'); R(cx - half, cy + h - .5, half * 2, .5, '#d8c060');
        break;
      }
      case 'xylophone': {
        const x0 = bw / 2 - 1, y0 = bb - 2, cols = ['#ff5a5a', '#ff9a3a', '#ffd84a', '#5ad85a', '#4aa8ff', '#9a6aff'];
        R(x0 - .5, y0 + 1.2, 9 * s, .8, '#6a4a28'); R(x0 - .5, y0 - 2.4, 9 * s, .6, '#6a4a28');
        for (let i = 0; i < 6; i++) { const h = (4 - i * .35) * s; R(x0 + i * 1.4 * s, y0 - h / 2 - .4, 1.1 * s, h, cols[i]); R(x0 + i * 1.4 * s, y0 - h / 2 - .4, 1.1 * s, .4, '#ffffff'); }
        const hit = Math.sin(t / 130) > 0 ? 1 : 0;
        fl(hf.x, hf.y, x0 + 4 + hit * 3, y0 - 3.5, '#c8a070', .6); ell(x0 + 4 + hit * 3, y0 - 3.5, .9, .9, '#ff5a7a');
        fl(hb.x, hb.y, x0 + 1, y0 - 3.2 - hit, '#c8a070', .6); ell(x0 + 1, y0 - 3.2 - hit, .9, .9, '#ff5a7a');
        break;
      }
    }
  };
  const ARMS = { lute: [1, 6], panpipes: [5, 5], accordion: [2, 2], xylophone: [2, 6] };
  const pose0 = W.instrumentPose;
  W.instrumentPose = function (id) {
    if (!isNew(id)) return pose0.apply(this, arguments);
    const ins = W.INSTRUMENTS.find(i => i.id === id), a = ARMS[id];
    return { instrument: id, weapon: false, armF: a[0], armB: a[1], eyes: 'happy', mouth: ins && ins.wind ? 'o' : 'smile' };
  };
  const A = W.Anim;
  if (A && A.ACTS && A.ACTS.music) {
    const music0 = A.ACTS.music, alt = (tt, ms) => Math.floor(tt / ms) % 2;
    A.ACTS.music = function (tt, G) {
      const pose = music0.apply(this, arguments), id = G && G.instrument;
      if (!isNew(id)) return pose;
      const song = (A.params || {}).song, beat = song ? 60000 / song.bpm : 500;
      if (id === 'lute') { pose.armF = 1; pose.armB = alt(tt, beat / 2) ? 6 : 0; }
      else if (id === 'panpipes') { pose.armF = 5; pose.armB = 5; pose.mouth = 'o'; }
      else if (id === 'accordion') { pose.armF = alt(tt, beat) ? 2 : 3; pose.armB = alt(tt, beat) ? 3 : 2; }
      else if (id === 'xylophone') { pose.armF = alt(tt, beat / 2) ? 2 : 6; pose.armB = alt(tt, beat / 2) ? 6 : 2; }
      return pose;
    };
  }
})();
} catch (e) { console.error("Warrior: instruments2.js failed to start", e); }

/* ===================================== FILE: coins2.js ===================================== */
try {
/* Warrior — v4.1: swap every 🪙 emoji in the app (Rename sheet, Settings, shop lists, pop-ups…)
   for the game's own gold pixel coin. iPhone draws 🪙 so small it looks like a little moon. Loads last. */
(function () {
  'use strict';
  if (!window.W || !W.iconImg || !window.MutationObserver) return;
  const COIN = '\uD83E\uDE99', SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, SELECT: 1, TITLE: 1 };
  const st = document.createElement('style');
  st.textContent = '.wpc2{display:inline-block;width:1em;height:1em;vertical-align:-.15em;line-height:0}.wpc2 img,.wpc2 canvas{width:100%!important;height:100%!important;image-rendering:pixelated}';
  document.head.appendChild(st);
  let busy = false;
  function swap(root) {
    if (busy || !root) return; busy = true;
    try {
      const walker = document.createTreeWalker(root.nodeType === 3 ? root.parentNode || document.body : root, NodeFilter.SHOW_TEXT, {
        acceptNode: n => n.nodeValue.indexOf(COIN) < 0 || (n.parentNode && SKIP[n.parentNode.nodeName]) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
      });
      const hits = []; while (walker.nextNode()) hits.push(walker.currentNode);
      hits.forEach(n => {
        const parts = n.nodeValue.split(COIN), frag = document.createDocumentFragment();
        parts.forEach((p, i) => { if (p) frag.appendChild(document.createTextNode(p)); if (i < parts.length - 1) { const s = document.createElement('span'); s.className = 'wpc2'; s.innerHTML = W.iconImg('coin', 1); frag.appendChild(s); } });
        n.parentNode.replaceChild(frag, n);
      });
    } catch (e) { } finally { busy = false; }
  }
  new MutationObserver(ms => { if (busy) return; const seen = new Set(); ms.forEach(m => { const t = m.type === 'characterData' ? m.target.parentNode : m.target; if (t && !seen.has(t)) { seen.add(t); swap(t); } }); })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
  swap(document.body);
})();
} catch (e) { console.error("Warrior: coins2.js failed to start", e); }

/* ===================================== FILE: enemyages.js ===================================== */
try {
/* Warrior — Monster ages (v4.2)
   Settings > Wandering Monsters > "Which monsters":
     • Age-appropriate (default): young Warriors only meet "little" monsters a kid could beat.
       The tough ones start showing up once your Warrior is grown (day 10, when they find their life path).
     • All monsters, any age: everything can show up from day 0. A young Warrior who meets a grown-up
       monster will almost always hide (they can't really win), so tap to bonk it and help!
   Place/weather rules still apply in both modes (crabs at the beach, yeti cubs in the cold, wisps at night…).
   Loads after enemies.js, enemies2.js and enemies3.js. */
(function () {
  'use strict';
  if (!window.W || !W.ENEMY_KINDS) return;
  const KINDS = W.ENEMY_KINDS, GROWN = 10;

  /* Little monsters: small, slow or silly. A hatchling with a stick can handle these. */
  const LITTLE = ['rat', 'bat', 'slime', 'spider', 'crab', 'shroom', 'wisp', 'goblin', 'ghost', 'imp'];
  /* Grown-up monsters: big, armored, fire/ice/lightning, or just plain terrifying. */
  const GROWNUP = ['skeleton', 'mimic', 'dragonling', 'eyeball', 'yeti', 'firebird', 'icewolf', 'zapsnake'];
  W.MONSTER_TIER = id => GROWNUP.includes(id) ? 'grown' : 'little';
  W.ENEMY_AGES = [
    { id: 'proper', name: 'Age-appropriate', hint: 'tough monsters wait until day ' + GROWN },
    { id: 'any', name: 'All monsters, any age', hint: 'anything can show up' }
  ];
  const mode = () => (W.G && W.G.settings && W.G.settings.enemyAges) || 'proper';
  const age = () => (W.G ? (W.G.age || 0) : 0);

  /* Older monster files lock their minAge, so each monster is swapped for a copy with new rules.
     (The spawner looks monsters up by name every time, so it picks up the copies.) */
  Object.keys(KINDS).forEach(id => {
    const old = KINDS[id], d = Object.getOwnPropertyDescriptor(old, 'minAge') || {};
    const base = d.get ? () => d.get.call(old) : () => old.minAge || 0;   /* keeps place/weather rules (Infinity = not here) */
    const scary0 = old.scary || 0, k = {};
    Object.keys(old).forEach(p => { if (p !== 'minAge' && p !== 'scary') k[p] = old[p]; });
    Object.defineProperty(k, 'minAge', {
      enumerable: true, configurable: true,
      get() { const b = base(); if (b === Infinity) return Infinity; return mode() === 'any' || !GROWNUP.includes(id) ? 0 : GROWN; }
    });
    /* a kid facing a grown-up monster nearly always hides */
    Object.defineProperty(k, 'scary', { enumerable: true, configurable: true, get() { return GROWNUP.includes(id) && age() < GROWN ? 5 : scary0; } });
    KINDS[id] = k;
  });

  /* ---------- Settings control (added under "How often monsters show up") ---------- */
  function inject() {
    const freq = document.getElementById('e-freq'); if (!freq || document.getElementById('e-ages')) return;
    const card = freq.closest('.card') || freq.parentNode, G = W.G, cur = mode();
    const box = document.createElement('div');
    box.innerHTML = `<div class="lbl" style="margin-top:14px">Which monsters</div>
      <select id="e-ages">${W.ENEMY_AGES.map(o => `<option value="${o.id}" ${cur === o.id ? 'selected' : ''}>${o.name} (${o.hint})</option>`).join('')}</select>
      <div class="muted" id="e-ages-note" style="margin-top:6px"></div>`;
    const btn = card.querySelector('#e-now'); card.insertBefore(box, btn || null);
    const note = () => {
      const m = mode(), young = age() < GROWN, nm = W.esc ? W.esc(G.name) : G.name;
      const L = LITTLE.map(i => KINDS[i] && KINDS[i].e).filter(Boolean).join(' '), Gr = GROWNUP.map(i => KINDS[i] && KINDS[i].e).filter(Boolean).join(' ');
      document.getElementById('e-ages-note').innerHTML = `<b>Little monsters</b> (any age): ${L}<br><b>Grown-up monsters</b> (day ${GROWN}+): ${Gr}<br>` +
        (m === 'any' ? (young ? `${nm} is still young, so they'll usually hide from grown-up monsters. Tap to bonk them and help!` : `${nm} is grown, so they can take on anything.`)
          : (young ? `${nm} will only meet little monsters until day ${GROWN}.` : `${nm} is grown and can meet every monster.`));
    };
    note();
    document.getElementById('e-ages').onchange = e => {
      G.settings.enemyAges = e.target.value; W.Game.save(); G.monsterBag = [];
      if (W.audio) W.audio.play('select'); note();
      if (W.UI && W.UI.toast) W.UI.toast(e.target.value === 'any' ? 'All monsters can show up now. Yikes! 👹' : 'Monsters will match your Warrior\'s age.', 2600);
    };
  }
  const host = document.getElementById('v-settings');
  if (host && window.MutationObserver) new MutationObserver(inject).observe(host, { childList: true, subtree: true });
  inject();
})();
} catch (e) { console.error("Warrior: enemyages.js failed to start", e); }
