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
