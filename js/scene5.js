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
