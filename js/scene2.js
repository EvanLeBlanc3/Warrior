/* Warrior — extra landscapes (7 more): Cherry Blossom Shrine, Mystic Swamp, Jungle Temple, Harvest Farm,
   Haunted Hollow, Sky Isles, Champion's Arena. Each reacts to weather and time of day. Uses helpers from scene.js. */
(function () {
  'use strict';
  W.LANDSCAPES.push(
    { id: 'shrine', name: 'Cherry Blossom Shrine', icon: '🌸', desc: 'Pagoda, torii gate and drifting petals.' },
    { id: 'swamp', name: 'Mystic Swamp', icon: '🐸', desc: 'Mossy bog, wisps and glowing mushrooms.' },
    { id: 'jungle', name: 'Jungle Temple', icon: '🦜', desc: 'Vines, a waterfall and an ancient temple.' },
    { id: 'farm', name: 'Harvest Farm', icon: '🌾', desc: 'Barn, scarecrow, pumpkins and wheat.' },
    { id: 'graveyard', name: 'Haunted Hollow', icon: '👻', desc: 'Crooked mansion, old graves and bats.' },
    { id: 'sky', name: 'Sky Isles', icon: '☁️', desc: 'Floating islands above a sea of clouds.' },
    { id: 'arena', name: "Champion's Arena", icon: '⚔️', desc: 'Stone colosseum, banners and torches.' }
  );
  SKY_TWEAK.shrine = ['#ffd0e0', .16]; SKY_TWEAK.swamp = ['#6a9a78', .34]; SKY_TWEAK.jungle = ['#8fe0a0', .14]; SKY_TWEAK.farm = ['#ffe2a8', .14];
  SKY_TWEAK.graveyard = ['#6a5a8a', .45]; SKY_TWEAK.sky = ['#bfe8ff', .12]; SKY_TWEAK.arena = ['#ffd8a0', .1];

  const R = fr, EL = ellipse, DC = disc;
  const line = (c, x0, y0, x1, y1, col, th = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) R(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, th, th, col); };
  const spr = (w, h, fn) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; fn(cv.getContext('2d')); return cv; };

  /* ---------- shared pieces ---------- */
  function torii(c, T, x, yb) {
    const red = T('#d6402c'), redD = T('#9a2a1e'), redL = T('#f27a5a'), blk = T('#2a2226'), blkL = T('#5a5058');
    for (const s of [-1, 1]) { const px = x + s * 17 - 2; R(c, px, yb - 40, 4, 40, red); R(c, px, yb - 40, 1, 40, redL); R(c, px + 3, yb - 40, 1, 40, redD); R(c, px - 1, yb - 3, 6, 3, blk); R(c, px - 1, yb - 3, 6, 1, blkL); }
    R(c, x - 21, yb - 31, 42, 3, red); R(c, x - 21, yb - 31, 42, 1, redL); R(c, x - 21, yb - 29, 42, 1, redD);
    R(c, x - 3, yb - 40, 6, 9, redD); R(c, x - 2, yb - 39, 4, 7, T('#e8c84a'));
    for (let k = -27; k <= 27; k++) { const lift = Math.pow(Math.abs(k) / 27, 2.2) * 6; R(c, x + k, yb - 47 - lift, 1, 4, blk); R(c, x + k, yb - 47 - lift, 1, 1, blkL); R(c, x + k, yb - 43 - lift, 1, 2, red); }
  }
  function pagoda(c, T, x, yb, lit) {
    const wall = T('#f0e4cc'), wallD = T('#c8b898'), post = T('#a8322a'), roof = T('#3a3448'), roofL = T('#6a6488'), roofD = T('#262234'), gold = T('#e8c04a');
    let y = yb; const tiers = 4;
    for (let i = 0; i < tiers; i++) {
      const w = 36 - i * 6, h = 9;
      R(c, x - w * .38, y - h, w * .76, h, wall); R(c, x + w * .38 - 5, y - h, 5, h, wallD); R(c, x - w * .38, y - h, 2, h, post); R(c, x + w * .38 - 2, y - h, 2, h, post);
      R(c, x - 2, y - h + 2, 4, 5, lit ? '#ffd46a' : T('#4a3a2e')); R(c, x - 2, y - h + 2, 4, 1, post);
      for (let j = 0; j < 6; j++) { const ww = w + 8 - j * (w * .1); R(c, x - ww / 2, y - h - 6 + j, ww, 1, j === 0 ? roofL : j > 3 ? roofD : roof); }
      R(c, x - w / 2 - 5, y - h - 7, 4, 2, roof); R(c, x + w / 2 + 1, y - h - 7, 4, 2, roof); R(c, x - w / 2 - 6, y - h - 8, 2, 1, roofL); R(c, x + w / 2 + 4, y - h - 8, 2, 1, roofL);
      y -= h + 4;
    }
    R(c, x - .5, y - 10, 1.5, 10, gold); for (let k = 0; k < 4; k++) R(c, x - 2 + k * .3, y - 9 + k * 2, 4 - k * .6, 1, gold); R(c, x - .5, y - 12, 1.5, 3, T('#fff3a0'));
  }
  function lanternStone(c, T, x, yb, lit) {
    const st = T('#a8a4a0'), sd = T('#78746e'), sl = T('#d0ccc6');
    R(c, x - 3, yb - 4, 6, 4, sd); R(c, x - 1.5, yb - 12, 3, 8, st); R(c, x - 5, yb - 14, 10, 3, sd); R(c, x - 4, yb - 20, 8, 6, lit ? '#ffcf70' : T('#3a3a48')); R(c, x - 4, yb - 20, 8, 1, st); R(c, x - 4, yb - 15, 8, 1, st); R(c, x - 6, yb - 23, 12, 3, st); R(c, x - 6, yb - 23, 12, 1, sl); R(c, x - 3, yb - 25, 6, 2, sd); R(c, x - 1, yb - 27, 2, 2, sl);
    if (lit) { c.globalAlpha = .18; DC(c, x, yb - 17, 12, '#ffcf70'); c.globalAlpha = 1; }
  }
  function sakura(c, T, x, yb, s, E, rnd) {
    const tr = T('#5a3a2e'), trl = T('#7a5444'), trd = T('#3e261c');
    R(c, x - 3 * s, yb - 30 * s, 6 * s, 30 * s, tr); R(c, x - 3 * s, yb - 30 * s, 1.5 * s, 30 * s, trl); R(c, x + 1.5 * s, yb - 30 * s, 1.5 * s, 30 * s, trd);
    line(c, x, yb - 22 * s, x - 15 * s, yb - 34 * s, tr, 2.4); line(c, x, yb - 24 * s, x + 16 * s, yb - 36 * s, tr, 2.4); line(c, x, yb - 28 * s, x - 3 * s, yb - 42 * s, tr, 2);
    const cols = ['#ff9ec0', '#ffb8d0', '#ff7aa8'], hi = '#ffe0ec';
    const blobs = [[0, -44, 14], [-14, -37, 11], [14, -39, 11], [-6, -52, 9], [8, -51, 9], [-20, -30, 8], [20, -32, 8], [0, -34, 12]];
    blobs.forEach((b, i) => DC(c, x + b[0] * s, yb + b[1] * s, b[2] * s, T(W.shade(cols[i % 3], -.2))));
    blobs.forEach((b, i) => DC(c, x + (b[0] - .6) * s, yb + (b[1] - .8) * s, b[2] * s * .88, T(cols[i % 3])));
    blobs.slice(0, 6).forEach(b => DC(c, x + (b[0] - 3) * s, yb + (b[1] - 3.5) * s, b[2] * s * .42, T(hi)));
    for (let i = 0; i < 34; i++) { const a = rnd() * 6.28, r = rnd() * 17 * s; R(c, x + Math.cos(a) * r, yb - 42 * s + Math.sin(a) * r * .8, 2, 1, T(rnd() < .5 ? '#ff5e94' : '#ffd0e0')); }
    if (E.snow) blobs.slice(0, 5).forEach(b => EL(c, x + b[0] * s, yb + (b[1] - b[2] * .62) * s, b[2] * s * .6, 2, '#f6faff'));
  }
  function mossTree(c, T, x, yb, h, w, depth = 0) {
    R(c, x - w / 2, yb - h, w, h, T('#3a3a2a', depth)); R(c, x - w / 2, yb - h, 2, h, T('#5a5a40', depth)); R(c, x + w / 2 - 2, yb - h, 2, h, T('#26261a', depth));
    for (let k = 0; k < 6; k++) R(c, x - w / 2 - 1 + k * (w / 5), yb - h + 8 + (k * 13) % 14, 1.5, 12 + (k * 7) % 22, T('#5a9a5e', depth));
    line(c, x, yb - h + 8, x - 16, yb - h - 4, T('#3a3a2a', depth), 2.4); line(c, x, yb - h + 12, x + 18, yb - h - 2, T('#3a3a2a', depth), 2.4);
  }
  function willow(c, T, x, yb, s, rnd) {
    R(c, x - 4 * s, yb - 42 * s, 8 * s, 42 * s, T('#4a3a2a')); R(c, x - 4 * s, yb - 42 * s, 2 * s, 42 * s, T('#6a5640')); R(c, x + 2 * s, yb - 42 * s, 2 * s, 42 * s, T('#2e2218'));
    line(c, x, yb - 36 * s, x - 22 * s, yb - 48 * s, T('#4a3a2a'), 3); line(c, x, yb - 38 * s, x + 24 * s, yb - 50 * s, T('#4a3a2a'), 3);
    for (let i = -22; i <= 24; i += 2) { const len = 24 + rnd() * 30, top = yb - (46 + Math.abs(i) * .2) * s; for (let j = 0; j < len * s; j++) R(c, x + i * s + Math.sin(j * .2 + i) * 1.2, top + j, 1.5, 1, j % 5 === 0 ? T('#8ac07a') : T(j % 2 ? '#4a8a4e' : '#3a7440')); }
    EL(c, x, yb - 50 * s, 28 * s, 6 * s, T('#3a7440'));
  }
  function bigLeaf(c, T, x, yb, s, flip, col) {
    for (let k = 0; k < 5; k++) { const a = -1.9 + k * .42; for (let u = 0; u < 22 * s; u += .7) { const w = Math.sin(u / (22 * s) * Math.PI) * 3.2 * s; R(c, x + Math.cos(a) * u * (flip ? -1 : 1) - w / 2, yb + Math.sin(a) * u * .9 + Math.pow(u / (22 * s), 2) * 6, w, 1, T(u % 3 < 1 ? col[1] : col[0])); } line(c, x, yb, x + Math.cos(a) * 20 * s * (flip ? -1 : 1), yb + Math.sin(a) * 18 * s + 6, T(col[2]), 1); }
  }
  function tombstone(c, T, x, yb, h, w, type, snow, lean) {
    const st = T('#9a9aa8'), sl = T('#c4c4d0'), sd = T('#6a6a7a'), mo = T('#5a8a5a');
    if (type === 'cross') { R(c, x - 2, yb - h, 4, h, st); R(c, x - 7, yb - h * .7, 14, 3.5, st); R(c, x - 2, yb - h, 1, h, sl); R(c, x + 1, yb - h, 1, h, sd); if (snow) R(c, x - 7, yb - h * .7 - 1, 14, 1.5, '#f6faff'); }
    else { for (let j = 0; j < h; j++) { const ww = j < 5 ? w - (5 - j) * 1.2 : w; R(c, x - ww / 2 + (lean ? j * .1 * lean : 0), yb - h + j, ww, 1, st); R(c, x - ww / 2 + (lean ? j * .1 * lean : 0), yb - h + j, 2, 1, sl); R(c, x + ww / 2 - 3 + (lean ? j * .1 * lean : 0), yb - h + j, 3, 1, sd); } R(c, x - 2, yb - h + 6, 4, 1, sd); R(c, x - 1, yb - h + 8, 2, 1, sd); R(c, x - 2, yb - h + 10, 4, 1, sd); if (snow) R(c, x - w / 2, yb - h, w, 2, '#f6faff'); }
    R(c, x - w / 2 - 2, yb - 2, w + 4, 2, sd); R(c, x - w / 2 - 1, yb - 2, 5, 2, mo);
  }
  function jack(c, T, x, yb, lit) { EL(c, x, yb - 4, 5.5, 4.5, T('#e8761e')); EL(c, x - 1, yb - 4.8, 4, 3.4, T('#ff9a3a')); R(c, x - .5, yb - 9.5, 1.5, 2.5, T('#4a6a2a')); const f = lit ? '#ffe45e' : T('#4a2a10'); R(c, x - 3, yb - 6, 2, 2, f); R(c, x + 1.5, yb - 6, 2, 2, f); R(c, x - 3, yb - 2.8, 6, 1.3, f); if (lit) { c.globalAlpha = .22; DC(c, x, yb - 4, 10, '#ff9a2a'); c.globalAlpha = 1; } }
  function pumpkin(c, T, x, yb, s, col) { EL(c, x, yb - 3 * s, 5 * s, 3.8 * s, T(W.shade(col, -.3))); EL(c, x - 1, yb - 3.3 * s, 4 * s, 3.4 * s, T(col)); for (const d of [-2, 0, 2]) R(c, x + d * s - .3, yb - 6 * s, .6, 5 * s, T(W.shade(col, -.35))); R(c, x - .5, yb - 7 * s, 1.6, 2 * s, T('#4a6a2a')); R(c, x - 3 * s, yb - 5 * s, 2 * s, 1, T(W.shade(col, .4))); }
  function cattail(c, T, x, yb, h) { R(c, x, yb - h, 1, h, T('#4a7a3a')); R(c, x - .5, yb - h - 4, 2, 5, T('#6a3a22')); R(c, x - .5, yb - h - 4, .5, 5, T('#8a5a3a')); }
  function lily(c, T, x, y, r, flower) { EL(c, x, y, r, r * .38, T('#2e6a34')); EL(c, x - .5, y - .4, r - 1, r * .3, T('#4a9a48')); R(c, x + r * .2, y - r * .1, r * .6, .8, T('#2a5a2c')); if (flower) { R(c, x - 1, y - 2, 2, 1.5, T('#ffb8d0')); R(c, x - .5, y - 2.8, 1, 1, T('#ffe0ec')); } }
  function wheatField(c, T, y0, y1, cols, rnd, bend) { for (let y = y0; y < y1; y++) { const f = (y - y0) / (y1 - y0), row = Math.floor(f * f * 16); const cc = row % 2 ? cols[0] : cols[1]; R(c, 0, y, PW, 1, T(cc)); if (row % 2) { for (let x = 0; x < PW; x += 2 + Math.floor((1 - f) * 2)) { if ((x + y) % 4 < 2) R(c, x, y, 1, 1, T(cols[2])); } } } }

  /* ====================== SHRINE ====================== */
  B.shrine = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night || E.dusk;
    ridge(c, T, HZ + 4, 74, 2.9, '#a3b3d8', .62, { peaky: true, snow: true, snowLine: .5 });
    ridge(c, T, HZ + 8, 34, 5.7, '#8aa6c8', .45, { rough: true, snow });
    for (let i = 0; i < 40; i++) pine(c, T, rnd() * PW, HZ + 10, 9 + rnd() * 9, 7, snow, .5, .8);
    EL(c, 62, HZ + 17, 84, 17, T(pk(E, '#7cc86a', '#b4b85a', '#5c9a82', '#e8eff7'), .1)); EL(c, 58, HZ + 12, 64, 8, T(W.shade(pk(E, '#7cc86a', '#b4b85a', '#5c9a82', '#e8eff7'), .12), .1));
    pagoda(c, T, 56, HZ + 15, lit); P.pagoda = { x: 56, y: HZ - 50 };
    for (let i = 0; i < 14; i++) pine(c, T, 100 + i * 9 + rnd() * 4, HZ + 18, 14 + rnd() * 8, 9, snow, .28, 1);
    groundBands(c, T, HZ + 18, gcols(E, ['#84cc72', '#70ba5e', '#5ca64e', '#4a9042'], ['#b8bc62', '#a4a853', '#909444', '#7c8038'], ['#6aa88c', '#5a967c', '#4a846c', '#3c725c'], SNOW_G), rnd);
    if (!snow) for (let i = 0; i < 160; i++) { const x = rnd() * PW, y = HZ + 22 + rnd() * 70; R(c, x, y, 1, 1, T(['#ffb8d0', '#ff9ec0', '#ffe0ec'][i % 3])); }
    torii(c, T, 178, HZ + 44); P.torii = { x: 178, y: HZ + 44 };
    /* stone path with slabs */
    pathBand(c, T, rnd, snow ? ['#dfe6ef', '#c4d0e0', '#a8b8cc'] : ['#d6cfc2', '#b4ac9e', '#968e80'], { rocks: '#8a8478' });
    for (let k = 0; k < 9; k++) { const x = 4 + k * 30 + (k % 2) * 6; for (let y = 182; y < 212; y += 8) { R(c, x + ((y / 8 | 0) % 2) * 10, y, 22, 1, T('#8a8274')); R(c, x + ((y / 8 | 0) % 2) * 10, y, 1, 8, T('#8a8274')); } }
    lanternStone(c, T, 112, HZ + 56, lit); lanternStone(c, T, 240, HZ + 66, lit);
    /* koi pond */
    P.pond = { x: 150, y: 219, rx: 34, ry: 5 }; EL(c, 150, 219, 36, 6.5, T('#8a8274')); EL(c, 150, 219, 34, 5.5, E.cold || snow ? T('#bfe6f6') : T(E.wet ? '#3a6a8a' : '#4aa8d0')); EL(c, 146, 218, 20, 2.4, T(E.cold || snow ? '#e6f8ff' : '#7ad0f0')); lily(c, T, 132, 220, 4, true); lily(c, T, 166, 218, 3.4, false);
    sakura(c, T, 22, 200, 1.4, E, rnd); sakura(c, T, 236, 190, 1.15, E, rnd);
    rock(c, T, 80, 226, 20, 9, '#8a8a98', snow); bush(c, T, 222, 226, 28, E.hot ? '#9aa23a' : '#4a9a58', 0, snow ? null : ['#ffb8d0', '#ffe0ec']);
    if (!E.wet && !snow) for (let i = 0; i < 16; i++) R(c, 6 + rnd() * 244, 200 + rnd() * 26, 2, 1, T('#ffc8dc'));
  };
  ANIM.shrine = function (c, E, t, X, P) {
    if (!E.wet && E.kind !== 'storm') { const n = E.snow ? 0 : 46; for (let i = 0; i < n; i++) { const sp = .02 + (i % 4) * .008, x = ((i * 37 + t * sp + Math.sin(t / 900 + i) * 8) % (PW + 30)) - 10, y = ((i * 29 + t * (.02 + (i % 3) * .01)) % (PH + 10)); R(c, x, y, 2, 1, E.night ? '#b890a8' : (i % 3 ? '#ffb8d0' : '#ffe0ec')); if (i % 5 === 0) R(c, x + 1, y + 1, 1, 1, E.night ? '#9a7088' : '#ff8fb8'); } }
    if (P.pond) { for (let k = 0; k < 2; k++) { const ph = (t / 3000 + k * .5) % 1, kx = P.pond.x - 18 + ph * 36, ky = P.pond.y + Math.sin(ph * 6.28 * 2 + k) * 1.6 - 1; R(c, kx, ky, 4, 2, E.night ? '#a85a28' : '#ff8a3a'); R(c, kx + (k ? -1 : 4), ky + .5, 1.5, 1, E.night ? '#a85a28' : '#ffa860'); R(c, kx + 1, ky, 1, 1, '#fff'); } const g = (t / 900) % 1; c.strokeStyle = 'rgba(255,255,255,' + (.5 - g * .5) + ')'; c.lineWidth = 1; c.strokeRect(P.pond.x + 6 - g * 8, P.pond.y - g * 2.5, g * 16, g * 5); }
    if (E.night || E.dusk) { [112, 240].forEach((lx, i) => { const fl = .12 + .04 * Math.sin(t / 130 + i * 2); c.globalAlpha = fl; DC(c, lx, 160 + (i ? 10 : 0), 18, '#ffcf70'); c.globalAlpha = 1; }); if (P.pagoda) { c.globalAlpha = .1 + .03 * Math.sin(t / 300); DC(c, P.pagoda.x, P.pagoda.y + 50, 30, '#ffcf70'); c.globalAlpha = 1; } }
    if (!E.night && !E.wet && E.kind === 'clear') for (let i = 0; i < 3; i++) { const bx = ((t / 32 + i * 80) % (PW + 30)) - 10, by = 176 + (i * 13) % 34 + Math.sin(t / 300 + i * 2) * 5, f = Math.floor(t / 140 + i) % 2; const col = ['#ffd84a', '#ff9ec0', '#ffffff'][i]; R(c, bx - 2, by - f, 2, 2, col); R(c, bx + 1, by - f, 2, 2, col); R(c, bx, by, 1, 2, '#2a2a3a'); }
  };

  /* ====================== SWAMP ====================== */
  B.swamp = function (c, E, T, rnd, P) {
    const lit = E.night || E.dusk, snow = E.snow, froz = snow || E.cold;
    ridge(c, T, HZ + 18, 62, 3.3, '#2a4a3a', .52, { rough: true, down: 12 }); ridge(c, T, HZ + 18, 44, 6.1, '#1f3a2e', .36, { rough: true, down: 12 });
    const swTree = (x, yb, h, w, d) => {
      R(c, x - w / 2, yb - h, w, h, T('#33332a', d)); R(c, x - w / 2, yb - h, 2, h, T('#52523e', d)); R(c, x + w / 2 - 2, yb - h, 2, h, T('#1e1e16', d));
      line(c, x, yb - h * .7, x - 16, yb - h * .86, T('#33332a', d), 2.6); line(c, x, yb - h * .78, x + 18, yb - h * .94, T('#33332a', d), 2.6);
      [[0, -h - 2, 16], [-15, -h * .86 - 2, 11], [17, -h * .94 - 2, 11], [-6, -h - 8, 10]].forEach(q => DC(c, x + q[0], yb + q[1], q[2], T('#2a5a40', d + .05)));
      [[0, -h - 3, 12], [-14, -h * .86 - 3, 8]].forEach(q => DC(c, x + q[0] - 1, yb + q[1] - 1, q[2] * .8, T('#3a7a52', d + .05)));
      for (let m = -16; m <= 18; m += 3) { const len = 18 + ((m * 13) & 15) + (d < .45 ? 10 : 0); for (let j = 0; j < len; j++) R(c, x + m + Math.sin(j * .25 + m) * 1.1, yb - h * .8 + j, 1.4, 1, j % 5 === 0 ? T('#9ac89a', d) : T(j % 2 ? '#5a8a62' : '#487650', d)); }
    };
    for (let i = 0; i < 9; i++) swTree(14 + i * 29 + rnd() * 10, HZ + 18, 62 + rnd() * 34, 5 + rnd() * 3, .5);
    for (let i = 0; i < 4; i++) swTree(40 + i * 62 + rnd() * 16, HZ + 24, 78 + rnd() * 30, 8 + rnd() * 3, .32);
    /* water */
    const wTop = HZ + 16, wBot = 190;
    for (let y = wTop; y < wBot; y++) { const f = (y - wTop) / (wBot - wTop); R(c, 0, y, PW, 1, froz ? T(W.hexMix('#cfe6ee', '#9cc2d2', f)) : T(W.hexMix('#3f7f7a', '#1c4650', f))); }
    for (let i = 0; i < 90; i++) { const x = rnd() * PW, y = wTop + 3 + rnd() * (wBot - wTop - 8); R(c, x, y, 3 + rnd() * 9, 1, T(froz ? '#f2fbff' : i % 3 ? '#6ab4ae' : '#8ad0c8')); }
    for (let i = 0; i < 14; i++) { const x = rnd() * PW; R(c, x, wTop + 1, 1, 6 + rnd() * 10, T(froz ? '#dff1f8' : '#3a7a62')); }
    if (froz) for (let i = 0; i < 12; i++) line(c, rnd() * PW, wTop + 8 + rnd() * 30, rnd() * PW, wTop + 8 + rnd() * 30, '#9cc0d0', 1);
    for (let i = 0; i < 14; i++) lily(c, T, 12 + rnd() * 230, wTop + 8 + rnd() * 26, 4 + rnd() * 3, i % 4 === 0);
    for (let i = 0; i < 9; i++) cattail(c, T, rnd() * PW, wTop + 8 + rnd() * 6, 12 + rnd() * 10);
    /* log */
    R(c, 70, wTop + 26, 36, 5, T('#5a4228')); R(c, 70, wTop + 26, 36, 1, T('#8a6a40')); EL(c, 70, wTop + 28.5, 1.8, 2.8, T('#c9a068')); R(c, 90, wTop + 24, 4, 3, T('#4a7a38'));
    /* witch hut on stilts */
    const hx = 204, hy = wTop + 40;
    for (const k of [-1, 1]) for (let j = 0; j < 14; j++) R(c, hx + k * 14 - 1, hy - 14 + j + 6, 2, 1, T('#3a2a1a'));
    R(c, hx - 20, hy - 8, 40, 3, T('#5a4228')); R(c, hx - 18, hy - 32, 36, 24, T('#6a5238')); for (let j = 0; j < 24; j += 4) { R(c, hx - 18, hy - 32 + j, 36, 1, T('#8a6a46')); R(c, hx - 18, hy - 29 + j, 36, 1, T('#3e2e1c')); }
    for (let j = 0; j < 16; j++) { const w = 46 - j * 2.7; R(c, hx - w / 2, hy - 48 + j, w, 1, j % 3 === 2 ? T('#2a3a2a') : T('#3a4e36')); } R(c, hx + 2, hy - 56, 5, 8, T('#3a4e36')); R(c, hx - 2, hy - 50, 6, 3, T('#5a8a52'));
    R(c, hx - 12, hy - 26, 9, 9, lit ? '#9dff7a' : T('#2a4a38')); R(c, hx - 12, hy - 26, 9, 1, T('#3e2e1c')); R(c, hx - 8, hy - 26, 1, 9, T('#3e2e1c')); R(c, hx + 4, hy - 24, 8, 16, T('#3a2818')); R(c, hx + 4, hy - 24, 8, 1, T('#5a4228')); R(c, hx + 9, hy - 16, 1.5, 1.5, '#d8b84a');
    R(c, hx + 20, hy - 18, 1, 8, T('#3a2a1a')); R(c, hx + 18, hy - 12, 5, 6, lit ? '#9dff7a' : T('#4a6a50')); P.hut = { x: hx, y: hy };
    willow(c, T, 20, 214, 1.1, rnd); willow(c, T, 246, 200, .8, rnd);
    const gcol = froz ? SNOW_G : ['#4a6a3a', '#3e5c34', '#32502c', '#284422'];
    groundBands(c, T, wBot - 2, gcol, rnd);
    pathBand(c, T, rnd, froz ? ['#dfe8f3', '#c4d3e5', '#aabcd2'] : ['#7a5a3a', '#5e4228', '#46301c'], { y0: 180, y1: 214 });
    for (let y = 184; y < 212; y += 5) { R(c, 0, y, PW, 1, T('#3e2a18')); R(c, 0, y + 1, PW, 1, T('#8a6a44')); for (let x = (y / 5 | 0) % 2 * 17; x < PW; x += 34) R(c, x, y, 1, 5, T('#3e2a18')); }
    P.mush = []; [[40, 220, 1.2], [116, 224, 1], [212, 216, 1.3], [160, 228, .9]].forEach(m => { const [x, y, s] = m; P.mush.push([x, y - 6 * s]); R(c, x - 1.2 * s, y - 5 * s, 2.4 * s, 5 * s, T('#c8d8c0')); ellipse(c, x, y - 6.4 * s, 5.4 * s, 3.4 * s, T('#2a9a8a')); ellipse(c, x - .8 * s, y - 7 * s, 3.6 * s, 1.8 * s, T('#5affd0')); [[-2, -7], [2, -6.5]].forEach(d => R(c, x + d[0] * s, y + d[1] * s, 1.2 * s, 1.2 * s, '#e6fff4')); });
    stipple(c, T, rnd, 192, 226, 120, '#2a4a24', 0, 1); stipple(c, T, rnd, 192, 226, 70, '#6aa05a', 0, 1);
    if (snow) { stipple(c, T, rnd, 192, 226, 60, '#ffffff', 0, 2); }
  };
  ANIM.swamp = function (c, E, t, X, P) {
    const dark = E.night || E.dusk || E.kind === 'fog' || E.kind === 'storm' || E.kind === 'rain';
    const mistA = E.kind === 'fog' ? .3 : .16; for (let i = 0; i < 4; i++) { const x = ((t / (140 + i * 30)) + i * 70) % (PW + 160) - 100; const g = c.createLinearGradient(0, 150 + i * 10, 0, 170 + i * 10); g.addColorStop(0, 'rgba(200,230,210,0)'); g.addColorStop(.5, 'rgba(200,230,210,' + mistA + ')'); g.addColorStop(1, 'rgba(200,230,210,0)'); c.fillStyle = g; c.fillRect(Math.round(x), 150 + i * 10, 150, 20); }
    if (dark) for (let i = 0; i < 9; i++) { const x = 20 + ((i * 61 + Math.sin(t / 1300 + i) * 24 + t * .008 * (i % 2 ? 1 : -1)) % 216 + 216) % 216, y = 120 + (i * 23) % 70 + Math.sin(t / 700 + i * 2) * 7, a = .45 + .4 * Math.sin(t / 380 + i * 1.7); c.globalAlpha = a * .3; DC(c, x, y, 5, '#6affc0'); c.globalAlpha = a; R(c, x - 1, y - 1, 2, 2, '#c8fff0'); R(c, x, y, 1, 1, '#ffffff'); c.globalAlpha = a * .4; for (let k = 1; k < 5; k++) R(c, x - k * 2 * (i % 2 ? 1 : -1), y + k * .8, 1, 1, '#6affc0'); c.globalAlpha = 1; }
    if (E.night && P.mush) P.mush.forEach((m, i) => { c.globalAlpha = .3 + .22 * Math.sin(t / 700 + i * 1.3); DC(c, m[0], m[1], 10, '#5affd0'); c.globalAlpha = 1; });
    for (let i = 0; i < 6; i++) { const ph = (t / 2600 + i * .17) % 1, x = 30 + i * 36 + Math.sin(i) * 6, y = 188 - ph * 36; c.globalAlpha = (1 - ph) * .7; R(c, x + Math.sin(ph * 9 + i) * 2, y, 1.5, 1.5, '#bfffe8'); c.globalAlpha = 1; }
    const fj = Math.floor(t / 4200) % 2, ph = (t % 4200) / 4200, fx = 118 + (fj ? -1 : 1) * (ph < .1 ? ph * 40 : 4), fy = 160 - (ph < .1 ? Math.sin(ph / .1 * Math.PI) * 9 : 0); R(c, fx - 3, fy, 7, 4, E.night ? '#2a5a2a' : '#4aa84a'); R(c, fx - 2, fy - 2, 2, 2, E.night ? '#2a5a2a' : '#4aa84a'); R(c, fx + 2, fy - 2, 2, 2, E.night ? '#2a5a2a' : '#4aa84a'); R(c, fx - 2, fy - 2, 1, 1, '#fff'); R(c, fx + 3, fy - 2, 1, 1, '#fff'); R(c, fx - 1, fy + 3, 5, 1, '#a8e8a8'); if (Math.floor(t / 3000) % 2 && ph > .5 && ph < .6) { c.globalAlpha = .9; DC(c, fx + 1, fy + 2, 2.5, '#9ad89a'); c.globalAlpha = 1; }
    if (E.wet) for (let i = 0; i < 12; i++) { const ph2 = (t / 400 + i * .31) % 1, x = (i * 43 + Math.floor(t / 400) * 11) % PW, y = 150 + (i * 17) % 36, r = ph2 * 6; c.strokeStyle = 'rgba(220,240,230,' + (.7 - ph2) + ')'; c.lineWidth = 1; c.strokeRect(Math.round(x - r), Math.round(y - r * .3), Math.round(r * 2), Math.max(1, Math.round(r * .6))); }
    else for (let i = 0; i < 3; i++) { const ph2 = (t / 2400 + i * .33) % 1, x = 40 + i * 80 + Math.sin(i * 7) * 20, y = 160 + i * 9, r = ph2 * 9; c.strokeStyle = 'rgba(220,240,230,' + (.45 - ph2 * .45) + ')'; c.lineWidth = 1; c.strokeRect(Math.round(x - r), Math.round(y - r * .3), Math.round(r * 2), Math.max(1, Math.round(r * .6))); }
    if (P.hut && (E.night || E.dusk || E.kind !== 'clear')) { c.globalAlpha = .14 + .05 * Math.sin(t / 160); DC(c, P.hut.x - 8, P.hut.y - 22, 22, '#9dff7a'); c.globalAlpha = 1; }
  };

  /* ====================== JUNGLE ====================== */
  B.jungle = function (c, E, T, rnd, P) {
    const lit = E.night || E.dusk, snow = E.snow;
    ridge(c, T, HZ + 6, 60, 2.2, '#4a8a6a', .62, { rough: true }); ridge(c, T, HZ + 10, 38, 5.4, '#3a7a58', .46, { rough: true });
    /* temple */
    const tx = 150, ty = HZ + 16, tiers = 6;
    for (let i = 0; i < tiers; i++) { const w = 92 - i * 13, h = 8, y = ty - i * h; R(c, tx - w / 2, y - h, w, h, T('#7e8f72', 0)); R(c, tx - w / 2, y - h, w, 1, T('#a8b99a', 0)); R(c, tx + w / 2 - 7, y - h, 7, h, T('#4a5a48', 0)); for (let k = 0; k < w; k += 9) R(c, tx - w / 2 + k + (i % 2) * 4, y - h + 3, 5, 1, T('#566652', 0)); for (let k = 0; k < 5; k++) R(c, tx - w / 2 + 4 + rnd() * (w - 10), y - h, 3, 1.5, T('#4a8a4a', 0)); }
    R(c, tx - 6, ty - 44, 12, 44, T('#566652', 0)); for (let j = 0; j < 44; j += 3) R(c, tx - 6, ty - 44 + j, 12, 1, T('#7e8f72', 0));
    R(c, tx - 17, ty - 62, 34, 20, T('#7e8f72', 0)); R(c, tx - 17, ty - 62, 34, 2, T('#a8b99a', 0)); R(c, tx + 10, ty - 62, 7, 20, T('#4a5a48', 0)); R(c, tx - 17, ty - 64, 34, 2, T('#566652', 0)); R(c, tx - 7, ty - 56, 14, 14, T('#1a2a22')); P.glyph = { x: tx, y: ty - 49 }; R(c, tx - 6, ty - 55, 12, 1, T('#3a5a4a'));
    for (let k = -1; k <= 1; k += 2) { R(c, tx + k * 12 - 2, ty - 70, 4, 6, T('#566652', 0)); }
    /* waterfall cliff on the left */
    for (let x = 0; x < 78; x++) { const h = 96 - Math.abs(x - 40) * .55 + Math.sin(x * .4) * 3; R(c, x, HZ + 14 - h, 1, h, T('#5a6a5a', .18)); if (x % 3 === 0) R(c, x, HZ + 14 - h + (x * 7) % 40, 1, 6, T('#3a4a3c', .18)); R(c, x, HZ + 14 - h, 1, 3, T('#4a9a4a', .18)); }
    P.fall = { x: 26, w: 18, y0: HZ + 14 - 70, y1: HZ + 24 }; R(c, 26, P.fall.y0, 18, P.fall.y1 - P.fall.y0, T('#bfe8f0')); R(c, 26, P.fall.y0, 2, P.fall.y1 - P.fall.y0, T('#e6f8ff')); R(c, 42, P.fall.y0, 2, P.fall.y1 - P.fall.y0, T('#8ac0d0'));
    EL(c, 36, HZ + 26, 26, 5, T('#6ab8c8')); EL(c, 36, HZ + 25, 22, 3.5, T('#9ad8e4'));
    for (let i = 0; i < 26; i++) { const x = rnd() * PW; if (x > 14 && x < 60) continue; mossTree(c, T, x, HZ + 16, 40 + rnd() * 40, 5 + rnd() * 3, .4 + rnd() * .1); ellipse(c, x, HZ + 16 - 40 - rnd() * 30, 14 + rnd() * 8, 7, T('#2f8a4a', .4)); }
    groundBands(c, T, HZ + 16, snow ? SNOW_G : E.hot ? ['#4aa04a', '#3e8e40', '#327e38', '#286c30'] : ['#3a9a4a', '#2e8a40', '#247a38', '#1c6a30'], rnd);
    /* stream */
    for (let y = HZ + 26; y < HZ + 44; y++) { const f = (y - HZ - 26) / 18; R(c, 0, y, PW, 1, snow || E.cold ? T(W.hexMix('#d8eef6', '#a8c8d8', f)) : T(W.hexMix('#5ab8c8', '#2e8aa0', f))); } for (let i = 0; i < 40; i++) R(c, rnd() * PW, HZ + 27 + rnd() * 16, 3 + rnd() * 5, 1, T('#bff0f8'));
    for (let i = 0; i < 6; i++) { EL(c, 70 + i * 28, HZ + 42, 6, 2.6, T('#8a8a8a')); EL(c, 70 + i * 28 - 1, HZ + 41.2, 5, 1.8, T('#aaaaaa')); }
    pathBand(c, T, rnd, snow ? ['#dfe8f3', '#c4d3e5', '#aabcd2'] : ['#9a7a4a', '#7a5c34', '#5e4424'], { y0: 180, y1: 214, rocks: '#6a6a62' });
    for (let i = 0; i < 40; i++) { const x = rnd() * PW, y = 176 + rnd() * 50; R(c, x, y, 1, 4, T('#1e7a38')); R(c, x + 1, y + 1, 1, 3, T('#38a850')); } 
    for (let i = 0; i < 24; i++) { const x = rnd() * PW, y = 190 + rnd() * 34, cc = ['#ff5a4a', '#ffb02a', '#ff6ab8', '#ffe45e'][i % 4]; if (!snow) { R(c, x, y, 2, 2, T(cc)); R(c, x, y + 2, 1, 2, T('#1e7a38')); } }
    bigLeaf(c, T, 12, 212, 1.2, false, ['#2e9a4a', '#44b85e', '#1e7a38']); bigLeaf(c, T, 244, 218, 1.35, true, ['#2e9a4a', '#44b85e', '#1e7a38']); bigLeaf(c, T, 214, 196, .8, true, ['#3aa852', '#58c870', '#228a3e']);
    for (let i = 0; i < 12; i++) { const x = 6 + i * 22 + rnd() * 8, len = 20 + rnd() * 50; for (let j = 0; j < len; j++) R(c, x + Math.sin(j * .3 + i) * 1.5, j, 1.5, 1, j % 6 === 0 ? T('#7ad870') : T('#2e8a3e')); }
    for (let i = 0; i < 8; i++) ellipse(c, 10 + i * 36, 0, 22, 10 + (i % 3) * 3, T('#2a8a3e'));
  };
  ANIM.jungle = function (c, E, t, X, P) {
    if (P.fall) { for (let i = 0; i < 18; i++) { const x = P.fall.x + 1 + (i * 7) % (P.fall.w - 2), ph = ((t / 700) + i * .13) % 1, y = P.fall.y0 + ph * (P.fall.y1 - P.fall.y0); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(x, y, 1, 6); } for (let i = 0; i < 10; i++) { const ph = ((t / 1600) + i / 10) % 1; c.globalAlpha = (1 - ph) * .5; DC(c, 36 + Math.sin(i * 3 + ph * 4) * 14, P.fall.y1 - ph * 12, 3 + ph * 4, '#e6f8ff'); } c.globalAlpha = 1; }
    if (P.glyph) { const a = .35 + .3 * Math.sin(t / 600), nt = E.night || E.dusk || E.kind === 'storm' || E.kind === 'rain'; c.globalAlpha = nt ? a + .1 : a * .25; DC(c, P.glyph.x, P.glyph.y, nt ? 13 : 6, '#5affc8'); c.globalAlpha = 1; R(c, P.glyph.x - 3, P.glyph.y - 3, 6, 1, '#5affc8'); R(c, P.glyph.x - 1, P.glyph.y - 3, 2, 8, '#5affc8'); R(c, P.glyph.x - 4, P.glyph.y + 1, 8, 1, '#c8fff0'); }
    for (let i = 0; i < 6; i++) { const ph = ((t / 1400) + i / 6) % 1; c.globalAlpha = (1 - ph) * .3; DC(c, 150 + (i - 3) * 26, 150 - ph * 4, 14, '#e6f4ee'); } c.globalAlpha = 1;
    if (!E.night && !E.wet && E.kind !== 'fog') for (let i = 0; i < 2; i++) { const x = ((t / 26 + i * 130) % (PW + 60)) - 20, y = 50 + i * 24 + Math.sin(t / 400 + i) * 7, f = Math.floor(t / 120 + i) % 2, body = i ? '#2a6ae0' : '#e03a2a', wing = i ? '#ffd84a' : '#2a6ae0'; R(c, x, y, 5, 2, body); R(c, x + 4, y - .5, 2, 2, body); R(c, x - 5, y + .5, 5, 1, i ? '#2a6ae0' : '#e03a2a'); R(c, x + 1, y - f * 2 - 1, 3, 2, wing); R(c, x + 5, y, 2, .5, '#ffa020'); R(c, x + 5, y - .3, .5, .5, '#fff'); }
    if (E.night) for (let i = 0; i < 26; i++) { const x = (i * 83 + Math.sin(t / 1100 + i) * 14) % PW, y = 80 + (i * 37) % 130 + Math.sin(t / 700 + i) * 6, a = .4 + .6 * Math.sin(t / 380 + i * 1.9); if (a > .4) { c.globalAlpha = a; R(c, x, y, 1.5, 1.5, '#e8ff7a'); c.globalAlpha = 1; } }
    if (E.wet) for (let i = 0; i < 14; i++) { const x = (i * 19 + 5) % PW, ph = (t / 500 + i * .21) % 1; R(c, x, 70 + ph * 80, 1, 3, 'rgba(200,235,255,.7)'); }
  };

  /* ====================== FARM ====================== */
  B.farm = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night, gold = snow ? ['#eef3f9', '#dce6f1', '#fff'] : E.wet ? ['#a8923a', '#8a7a2e', '#c8b050'] : E.hot ? ['#e8c040', '#d4a82a', '#f6d870'] : ['#e0b848', '#c89a30', '#f2d070'];
    ridge(c, T, HZ + 6, 34, 1.9, '#8aaa78', .5, { rough: true, snow }); ridge(c, T, HZ + 10, 22, 4.7, '#7aa268', .34, { rough: true, snow });
    /* far fields */
    for (let y = HZ + 12; y < HZ + 30; y++) { const f = (y - HZ - 12) / 18, row = Math.floor(f * 8); R(c, 0, y, PW, 1, T(row % 2 ? pk(E, '#9ac060', '#c8b050', '#6a9a78', '#e8eff7') : pk(E, '#82b050', '#b8a040', '#5a8a6a', '#dce6f1'), .2)); }
    /* barn + silo */
    const bx = 22, by = HZ + 34;
    R(c, bx, by - 36, 62, 36, T('#b8342a')); for (let k = 0; k < 62; k += 4) R(c, bx + k, by - 36, 1, 36, T('#9a2a22')); R(c, bx, by - 36, 62, 1, T('#d85a4a')); R(c, bx, by - 1, 62, 1, T('#7a1e1a'));
    for (let j = 0; j < 22; j++) { const w = 24 + j * 46 / 21;   /* v5.5: narrow at the peak, wide at the eaves (was upside down) */ R(c, bx + 31 - w / 2, by - 58 + j, w, 1, j % 5 === 0 ? T('#7a7a8a') : j > 14 ? T('#4a4a5a') : T('#5a5a6c')); } R(c, bx - 5, by - 36, 72, 2, T('#e8e0d0'));
    R(c, bx + 22, by - 26, 18, 26, T('#e8e0d0')); R(c, bx + 24, by - 24, 14, 24, T('#c8362c')); line(c, bx + 24, by - 24, bx + 38, by, T('#e8e0d0'), 1.6); line(c, bx + 38, by - 24, bx + 24, by, T('#e8e0d0'), 1.6);
    R(c, bx + 27, by - 50, 8, 8, lit ? '#ffd46a' : T('#3a2a2a')); R(c, bx + 27, by - 50, 8, 1, T('#e8e0d0')); R(c, bx + 27, by - 46, 8, 1, T('#e8e0d0')); R(c, bx + 31, by - 50, 1, 8, T('#e8e0d0')); if (snow) for (let j = 0; j < 22; j += 3) { const w = 24 + j * 46 / 21; R(c, bx + 31 - w / 2, by - 59 + j, w, 1, '#f6faff'); }
    R(c, bx + 66, by - 60, 16, 60, T('#aab4c4')); R(c, bx + 66, by - 60, 3, 60, T('#d4dce8')); R(c, bx + 78, by - 60, 4, 60, T('#7a8498')); for (let j = 6; j < 60; j += 8) R(c, bx + 66, by - 60 + j, 16, 1, T('#7a8498')); ellipse(c, bx + 74, by - 61, 8, 5, T('#7a8498')); ellipse(c, bx + 73, by - 62, 7, 4, T('#9aa4b8')); P.vane = { x: bx + 31, y: by - 66 }; R(c, bx + 31, by - 66, 1, 8, T('#3a3a3a'));
    /* hills & fields */
    ellipse(c, 150, HZ + 34, 130, 10, T(pk(E, '#6ec062', '#b8b050', '#52967a', '#e8eff7'), .1));
    wheatField(c, T, HZ + 38, 176, [gold[0], gold[1], gold[2]], rnd);
    P.field = { y0: HZ + 38, y1: 176, gold };
    /* fence */
    for (let i = 0; i < 12; i++) { const fx = 120 + i * 11; R(c, fx, HZ + 32, 2, 12, T('#8a6a40')); R(c, fx, HZ + 32, 1, 12, T('#b08a58')); if (snow) R(c, fx - .5, HZ + 31, 3, 2, '#f6faff'); } R(c, 120, HZ + 35, 130, 1, T('#7a5a34')); R(c, 120, HZ + 40, 130, 1, T('#7a5a34'));
    groundBands(c, T, 176, snow ? SNOW_G : E.hot ? ['#a8b04a', '#98a03e', '#889032', '#788028'] : ['#5ea85a', '#4e9a4c', '#408a40', '#337a36'], rnd);
    blades(c, T, rnd, 178, 226, snow ? 0 : 150, ['#3a8a38', '#5cb554', '#9ad870']);
    pathBand(c, T, rnd, snow ? ['#dce6f1', '#c0d0e2', '#aabcd2'] : E.wet ? ['#8a6a44', '#6a4e30', '#503a22'] : ['#cfae74', '#b8955c', '#9c7a46'], { y0: 180, y1: 214, rocks: '#9a9aa8' });
    /* scarecrow */
    const sx = 188, sy = 204;
    R(c, sx - 1, sy - 38, 3, 38, T('#6a4a28')); R(c, sx - 12, sy - 30, 24, 3, T('#6a4a28')); R(c, sx - 6, sy - 32, 12, 16, T('#4a8ac8')); R(c, sx - 6, sy - 32, 12, 1, T('#6aaae0')); for (let k = 0; k < 12; k += 3) R(c, sx - 6 + k, sy - 32, 1, 16, T('#2a5a98')); R(c, sx - 5, sy - 22, 10, 3, T('#c8362c'));
    for (let k = 0; k < 5; k++) { R(c, sx - 14 - k, sy - 30 + k * .5, 1, 3, T('#e8c84a')); R(c, sx + 12 + k, sy - 30 + k * .5, 1, 3, T('#e8c84a')); }
    DC(c, sx, sy - 40, 6, T('#e8d098')); DC(c, sx - 1, sy - 41, 4.5, T('#f4e0b0')); R(c, sx - 3, sy - 41, 2, 2, '#14101c'); R(c, sx + 1, sy - 41, 2, 2, '#14101c'); R(c, sx - 3, sy - 37, 6, 1, '#14101c'); R(c, sx - 9, sy - 47, 18, 2, T('#5a3a22')); R(c, sx - 5, sy - 54, 10, 7, T('#6a4a2a')); R(c, sx - 5, sy - 49, 10, 1, T('#c8362c')); R(c, sx - 5, sy - 54, 10, 1, T('#8a6a40')); if (snow) R(c, sx - 5, sy - 55, 10, 2, '#f6faff');
    /* hay + pumpkins + tree */
    for (const hb of [[236, 216], [214, 224], [250, 226]]) { R(c, hb[0] - 10, hb[1] - 12, 20, 12, T('#d8b448')); for (let k = 0; k < 20; k += 3) R(c, hb[0] - 10 + k, hb[1] - 12, 1, 12, T('#b89030')); R(c, hb[0] - 10, hb[1] - 12, 20, 1, T('#f2d070')); R(c, hb[0] - 10, hb[1] - 8, 20, 1, T('#8a6a28')); R(c, hb[0] - 10, hb[1] - 4, 20, 1, T('#8a6a28')); if (snow) R(c, hb[0] - 10, hb[1] - 13, 20, 2, '#f6faff'); }
    [[60, 226, 1.4, '#e8761e'], [78, 220, 1, '#ff9a3a'], [34, 218, 1.1, '#e8761e'], [100, 228, 1.2, '#f08a2a'], [120, 222, .9, '#ff9a3a']].forEach(p => pumpkin(c, T, p[0], p[1], p[2], p[3]));
    oak(c, T, 8, 176, 1.3, snow, '#c8602a', 0, rnd); P.apple = [8, 176];
    for (let i = 0; i < 9; i++) R(c, -12 + 8 + (rnd() - .5) * 30, 176 - 26 - rnd() * 22, 2, 2, T('#e03a2a'));
    rock(c, T, 150, 228, 18, 8, '#8a8a98', snow);
  };
  ANIM.farm = function (c, E, t, X, P) {
    if (P.field && !E.snow) for (let i = 0; i < 14; i++) { const ph = ((t / 2400) + i / 14) % 1, x = ph * (PW + 40) - 20, y = P.field.y0 + 6 + ((i * 37) % (P.field.y1 - P.field.y0 - 12)); c.globalAlpha = .3; R(c, x, y, 18 + (i % 3) * 6, 1, P.field.gold[2]); R(c, x + 4, y + 1, 10, 1, P.field.gold[2]); c.globalAlpha = 1; }
    if (P.vane) { const ang = Math.sin(t / (E.kind === 'storm' ? 240 : 1600)) * (E.kind === 'storm' ? 1.4 : .7), vx = P.vane.x, vy = P.vane.y; R(c, vx + Math.cos(ang) * 6 - 1, vy - 1, 6, 3, '#2a2a2a'); R(c, vx - Math.cos(ang) * 6, vy - 2, 3, 4, '#2a2a2a'); R(c, vx - 1, vy - 3, 2, 3, '#e0a020'); }
    for (let k = 0; k < 2; k++) { const hx = 120 + ((t / 2400 + k * .5) % 1) * 100, hy = 214 + k * 8, f = Math.floor(t / 400 + k) % 2, peck = Math.floor(t / 900 + k * 3) % 3 === 0, dir = k ? -1 : 1; if (E.snow) continue; R(c, hx, hy - 5, 5, 4, k ? '#c8a060' : '#f4f0e8'); R(c, hx + (dir > 0 ? 4 : -2), hy - (peck ? 3 : 7), 2, 3, k ? '#c8a060' : '#f4f0e8'); R(c, hx + (dir > 0 ? 6 : -3), hy - (peck ? 2 : 6), 1, 1, '#e8a020'); R(c, hx + (dir > 0 ? 5 : -2), hy - (peck ? 3 : 8), 1, 1.5, '#d83a2a'); R(c, hx + 1, hy - 1, 1, 2 + f, '#e8a020'); R(c, hx + 3, hy - 1, 1, 2 + (1 - f), '#e8a020'); }
    if (E.dusk || E.kind === 'cloudy' || (!E.night && E.kind === 'clear' && Math.floor(t / 11000) % 2)) for (let i = 0; i < 3; i++) { const bx = ((t / 38 + i * 70) % (PW + 40)) - 20, by = 40 + i * 12 + Math.sin(t / 500 + i * 2) * 5, f = Math.floor(t / 150 + i) % 2; R(c, bx, by, 3, 1, '#1a1a1a'); R(c, bx - 3, by - f, 3, 1, '#1a1a1a'); R(c, bx + 3, by - f, 3, 1, '#1a1a1a'); }
    if (E.night) { c.globalAlpha = .16 + .04 * Math.sin(t / 150); DC(c, 50, 166, 30, '#ffcf70'); c.globalAlpha = 1; for (let i = 0; i < 20; i++) { const x = (i * 71 + t * .01) % PW, y = 100 + (i * 29) % 110, a = .4 + .6 * Math.sin(t / 420 + i * 1.8); if (a > .4) { c.globalAlpha = a; R(c, x, y, 1, 1, '#f4ff8a'); c.globalAlpha = 1; } } }
  };

  /* ====================== GRAVEYARD ====================== */
  B.graveyard = function (c, E, T, rnd, P) {
    const lit = E.night || E.dusk || E.kind === 'storm' || E.kind === 'fog' || E.kind === 'rain', snow = E.snow;
    ridge(c, T, HZ + 4, 54, 3.7, '#5a4a78', .55, { peaky: true, rough: true, snow, snowLine: .65 });
    ridge(c, T, HZ + 10, 30, 6.1, '#3e3258', .35, { rough: true, snow });
    /* hill + mansion */
    ellipse(c, 78, HZ + 22, 100, 26, T('#2e2a3e', .1)); ellipse(c, 78, HZ + 18, 82, 14, T(snow ? '#d0d8e6' : '#3a3650', .1));
    const mx = 40, my = HZ + 20, wallc = '#3e3552', wallL = '#5a4e74', win = lit ? '#ffd46a' : '#1a1624';
    R(c, mx, my - 44, 80, 44, T(wallc)); R(c, mx, my - 44, 80, 1, T(wallL)); R(c, mx + 70, my - 44, 10, 44, T('#2e2842'));
    for (let j = 0; j < 16; j++) { const w = 26 + j * 4.6; R(c, mx + 40 - w / 2, my - 60 + j, w, 1, j > 12 ? T('#1e1a2c') : j < 2 ? T('#4a4264') : T('#2c2640')); } R(c, mx + 22, my - 68, 6, 14, T('#2e2842')); R(c, mx + 21, my - 69, 8, 2, T('#3e3658')); R(c, mx + 56, my - 64, 6, 12, T('#2e2842')); R(c, mx + 55, my - 65, 8, 2, T('#3e3658'));   /* v5.5: roof now sits on the walls */
    for (let j = 0; j < 18; j++) { const w = 2 + j * 1.25; R(c, mx - 10 + 11 - w / 2, my - 80 + j, w, 1, j % 5 === 4 ? T('#1e1a2c') : T('#2c2640')); } R(c, mx + .7, my - 94, 1.5, 14, T('#1e1a2c')); R(c, mx - 1, my - 96, 5, 2, T('#1e1a2c'));
    R(c, mx - 10, my - 62, 22, 34, T(wallc)); R(c, mx - 10, my - 62, 22, 1, T(wallL)); R(c, mx - 5, my - 52, 6, 9, win); R(c, mx - 5, my - 52, 6, 1, T('#14101c')); R(c, mx - 3, my - 52, 1, 9, T('#14101c'));
    for (let r2 = 0; r2 < 2; r2++) for (let k = 0; k < 4; k++) { const wx = mx + 10 + k * 16, wy = my - 38 + r2 * 18; R(c, wx, wy, 7, 10, (k + r2) % 3 === 1 && lit ? '#9dff9a' : win); R(c, wx, wy, 7, 1, T('#14101c')); R(c, wx + 3, wy, 1, 10, T('#14101c')); R(c, wx, wy + 5, 7, 1, T('#14101c')); P.mwin = P.mwin || []; P.mwin.push([wx + 3, wy + 5]); }
    R(c, mx + 33, my - 14, 14, 14, T('#1a1624')); ellipse(c, mx + 40, my - 14, 7, 5, T('#1a1624')); R(c, mx + 40, my - 14, 1, 14, T('#3a3050'));
    R(c, mx + 38, my - 57, 3, 6, win); R(c, mx - 14, my - 38, 4, 2, T('#14101c'));
    for (let i = 0; i < 5; i++) { const tx = 140 + i * 22; R(c, tx - 1, HZ + 6, 3, 18, T('#22182e', .3)); }
    groundBands(c, T, HZ + 18, snow ? SNOW_G : E.hot ? ['#6a6a48', '#5a5a3c', '#4a4a30', '#3c3c26'] : ['#4a5a3e', '#3e4e34', '#323f2a', '#283322'], rnd);
    stipple(c, T, rnd, HZ + 22, 225, 160, '#222c1c', 0, 1); stipple(c, T, rnd, HZ + 22, 225, 80, '#5a6e48', 0, 1);
    /* iron fence */
    for (let i = 0; i < 26; i++) { const fx = 4 + i * 10; R(c, fx, HZ + 30, 1.5, 20, T('#1a1620')); R(c, fx - .5, HZ + 28, 2.5, 3, T('#2a2432')); R(c, fx + .3, HZ + 26, 1, 2, T('#2a2432')); if (snow) R(c, fx - .5, HZ + 27, 2.5, 1.5, '#f6faff'); } R(c, 0, HZ + 34, PW, 1.5, T('#1a1620')); R(c, 0, HZ + 44, PW, 1.5, T('#1a1620'));
    R(c, 114, HZ + 24, 6, 28, T('#4a4458')); R(c, 138, HZ + 24, 6, 28, T('#4a4458')); R(c, 114, HZ + 24, 2, 28, T('#6a647a')); R(c, 138, HZ + 24, 2, 28, T('#6a647a')); ellipse(c, 117, HZ + 23, 4, 2.4, T('#6a647a')); ellipse(c, 141, HZ + 23, 4, 2.4, T('#6a647a'));
    for (const g of [[20, HZ + 30, 12, 8, 'round', 1], [48, HZ + 33, 10, 7, 'cross', 0], [76, HZ + 29, 12, 8, 'round', -1], [160, HZ + 33, 14, 9, 'round', 1], [192, HZ + 30, 12, 8, 'cross', 0], [226, HZ + 34, 13, 8, 'round', -1]]) tombstone(c, T, g[0], g[1], g[2], g[3], g[4], snow, g[5]);
    for (const g of [[26, 206, 34, 18, 'round', 1], [58, 224, 24, 15, 'cross', 0], [140, 228, 22, 14, 'round', -1], [226, 222, 36, 19, 'round', 0], [196, 226, 26, 16, 'cross', 0]]) tombstone(c, T, g[0], g[1], g[2], g[3], g[4], snow, g[5]);
    pathBand(c, T, rnd, snow ? ['#dfe6ef', '#c4d0e0', '#a8b8cc'] : ['#7a7488', '#5e586c', '#463f54'], { y0: 180, y1: 214, rocks: '#4a4458' });
    P.jacks = [[186, 222], [92, 214], [244, 198]]; P.jacks.forEach(j => jack(c, T, j[0], j[1], lit));
    /* dead trees */
    const dead = (x, yb, h) => { R(c, x - 3, yb - h, 6, h, T('#1e1a24')); R(c, x - 3, yb - h, 1.5, h, T('#3a3446')); line(c, x, yb - h * .6, x - 22, yb - h * .9, T('#1e1a24'), 3); line(c, x - 22, yb - h * .9, x - 30, yb - h * .85, T('#1e1a24'), 2); line(c, x - 22, yb - h * .9, x - 24, yb - h - 8, T('#1e1a24'), 2); line(c, x, yb - h * .72, x + 24, yb - h * .98, T('#1e1a24'), 3); line(c, x + 24, yb - h * .98, x + 32, yb - h * 1.1, T('#1e1a24'), 2); line(c, x, yb - h, x + 4, yb - h - 12, T('#1e1a24'), 2.4); if (snow) { R(c, x - 22, yb - h * .9 - 1, 14, 1.5, '#f6faff'); R(c, x + 4, yb - h * .98 - 1, 20, 1.5, '#f6faff'); } };
    dead(14, 226, 96); dead(246, 210, 70); P.eyes = [[10, 160], [250, 170]];
    R(c, 70, 206, 30, 3, T('#222')); R(c, 70, 206, 30, 1, T('#3a3a3a')); ellipse(c, 85, 211, 15, 4, T('#14101c')); ellipse(c, 85, 210, 13, 3, T('#241e30')); ellipse(c, 118, 212, 9, 3.4, T('#3a2c22')); ellipse(c, 118, 211, 8, 2.6, T('#5a4432'));
  };
  ANIM.graveyard = function (c, E, t, X, P) {
    const spooky = E.night || E.dusk || E.kind === 'fog' || E.kind === 'storm' || E.kind === 'rain';
    if (P.mwin && spooky) P.mwin.forEach((w, i) => { const fl = .1 + .06 * Math.sin(t / (140 + i * 20) + i); c.globalAlpha = fl; DC(c, w[0], w[1], 9, i % 3 === 1 ? '#9dff9a' : '#ffd46a'); c.globalAlpha = 1; });
    const nb = spooky ? 5 : 2; for (let i = 0; i < nb; i++) { const bx = ((t / (24 + i * 4) + i * 55) % (PW + 60)) - 20, by = 28 + (i * 19) % 60 + Math.sin(t / 260 + i * 2) * 8, f = Math.floor(t / 90 + i) % 2; R(c, bx, by, 3, 2, '#14101c'); R(c, bx - 4, by - f * 2, 4, 1, '#14101c'); R(c, bx + 3, by - f * 2, 4, 1, '#14101c'); R(c, bx - 5, by - f * 2 + 1, 1, 1, '#14101c'); R(c, bx + 7, by - f * 2 + 1, 1, 1, '#14101c'); R(c, bx, by - 1, 1, 1, '#14101c'); R(c, bx + 2, by - 1, 1, 1, '#14101c'); }
    if (spooky) for (let i = 0; i < 2; i++) { const gx = 120 + Math.sin(t / 2200 + i * 3) * 60 + i * 40, gy = 150 + Math.sin(t / 900 + i) * 8 + i * 22; c.globalAlpha = .38 + .12 * Math.sin(t / 500 + i); R(c, gx - 5, gy - 14, 10, 14, '#e8f0ff'); DC(c, gx, gy - 14, 5, '#e8f0ff'); for (let k = 0; k < 4; k++) R(c, gx - 5 + k * 2.5, gy - 1 + Math.sin(t / 200 + k) * 1.5, 2.5, 3, '#e8f0ff'); c.globalAlpha = .8; R(c, gx - 3, gy - 14, 2, 3, '#1a1624'); R(c, gx + 1, gy - 14, 2, 3, '#1a1624'); R(c, gx - 1, gy - 9, 3, 2, '#1a1624'); c.globalAlpha = 1; }
    if (P.eyes && spooky) P.eyes.forEach((e, i) => { if (Math.floor(t / 2600 + i * 5) % 6 === 0) return; R(c, e[0], e[1], 2, 1.5, '#ffe45e'); R(c, e[0] + 5, e[1], 2, 1.5, '#ffe45e'); });
    if (P.jacks && spooky) P.jacks.forEach((j, i) => { c.globalAlpha = .12 + .06 * Math.sin(t / 110 + i * 2); DC(c, j[0], j[1] - 4, 16, '#ff9a2a'); c.globalAlpha = 1; });
    for (let i = 0; i < 4; i++) { const x = ((t / (120 + i * 20)) + i * 70) % (PW + 160) - 100, g = c.createLinearGradient(0, 196 + i * 8, 0, 214 + i * 8); const a = E.kind === 'fog' ? .3 : spooky ? .16 : .08; g.addColorStop(0, 'rgba(210,215,235,0)'); g.addColorStop(.5, 'rgba(210,215,235,' + a + ')'); g.addColorStop(1, 'rgba(210,215,235,0)'); c.fillStyle = g; c.fillRect(Math.round(x), 196 + i * 8, 150, 18); }
  };

  /* ====================== SKY ISLES ====================== */
  function makeIsland(w, h, kind, E, T, seed) {
    const rnd = W.mulberry(seed), night = E.night;
    return spr(w, h + 40, c => {
      const topY = 24, tc = night ? '#2f7a4a' : '#5ec45a', tcL = night ? '#4a9a62' : '#86e070', rc = night ? '#4a4258' : '#8a7a6c', rcD = night ? '#2e2a3c' : '#5e5046', rcL = night ? '#6a6280' : '#b0a08c';
      for (let y = 0; y < h; y++) { const f = y / h, ww = w * (1 - Math.pow(f, 1.25) * .86) + Math.sin(y * 1.3) * 1.2; R(c, w / 2 - ww / 2, topY + y, ww, 1, y < 4 ? tc : rc); if (y >= 4) { R(c, w / 2 - ww / 2, topY + y, Math.max(1, ww * .22), 1, rcL); R(c, w / 2 + ww * .22, topY + y, ww * .28, 1, rcD); } if (y < 4) R(c, w / 2 - ww / 2, topY + y, ww, 1, y < 2 ? tcL : tc); if (y % 6 === 3 && y > 6) R(c, w / 2 - ww * .3, topY + y, ww * .5, 1, rcD); }
      for (let i = 0; i < 6; i++) { const x = w * .2 + rnd() * w * .6, len = 6 + rnd() * 14; for (let j = 0; j < len; j++) R(c, x + Math.sin(j * .5 + i) * 1.2, topY + h * .38 + j, 1, 1, j % 4 === 0 ? '#86e070' : '#3a8a48'); }
      if (kind === 'tree' || kind === 'both') { R(c, w * .35, topY - 14, 3, 14, '#6a4424'); DC(c, w * .35 + 1, topY - 18, 9, night ? '#2a6a3a' : '#3fa84a'); DC(c, w * .35 - 1, topY - 20, 6, night ? '#3a8a52' : '#66cc62'); }
      if (kind === 'house' || kind === 'both') { const hx = w * .62; R(c, hx, topY - 10, 12, 10, '#e8dcc0'); for (let j = 0; j < 6; j++) R(c, hx - 2 + j * .4, topY - 16 + j, 16 - j * .8, 1, j > 3 ? '#a8302a' : '#c8403a'); R(c, hx + 4, topY - 6, 4, 6, '#6a4424'); R(c, hx + 1, topY - 8, 3, 3, night ? '#ffd46a' : '#7ad0f0'); }
      if (kind === 'tower') { R(c, w * .4, topY - 30, 14, 30, '#b8b4c8'); R(c, w * .4, topY - 30, 3, 30, '#dcd8ec'); R(c, w * .4 + 11, topY - 30, 3, 30, '#8a86a0'); for (let j = 0; j < 10; j++) R(c, w * .4 - 2 + j * .4, topY - 40 + j, 18 - j * .8, 1, j > 6 ? '#a8302a' : '#d84a3a'); R(c, w * .4 + 5, topY - 22, 4, 6, night ? '#ffd46a' : '#3a4a6a'); R(c, w * .4 + 6.5, topY - 46, 1.5, 7, '#4a3a2a'); R(c, w * .4 + 8, topY - 46, 6, 3, '#e04a4a'); }
      if (kind === 'crystal') { [[.3, 18, '#7aeaff'], [.5, 26, '#c88aff'], [.66, 14, '#7aeaff']].forEach(q => { for (let j = 0; j < q[1]; j++) { const ww = Math.max(1, 5 - Math.abs(j - q[1] * .6) * 5 / q[1]); R(c, w * q[0] - ww / 2, topY - j, ww + 1, 1, q[2]); R(c, w * q[0] - ww / 2, topY - j, 1, 1, '#fff'); } }); }
    });
  }
  B.sky = function (c, E, T, rnd, P) {
    const snow = E.snow, night = E.night;
    /* sea of clouds */
    for (let y = HZ - 6; y < HZ + 20; y++) { const f = (y - HZ + 6) / 26; R(c, 0, y, PW, 1, T(W.hexMix('#e8f0fa', '#b4c8e4', f), .1)); }
    for (let row = 0; row < 6; row++) for (let i = 0; i < 14; i++) { const x = i * 20 + (row % 2) * 10 + rnd() * 6, y = HZ - 8 + row * 4 + rnd() * 2, r = 7 + rnd() * 5; DC(c, x, y, r, T(W.hexMix('#ffffff', '#c4d4ec', row / 6), .08)); DC(c, x - 2, y - 2, r * .6, T('#ffffff', .05)); }
    P.islands = [
      { cv: makeIsland(76, 34, 'tower', E, T, 11), x: 168, y: 54, ph: 0, a: 1.6 }, { cv: makeIsland(58, 26, 'both', E, T, 23), x: 40, y: 74, ph: 2, a: 1.2 },
      { cv: makeIsland(34, 18, 'crystal', E, T, 35), x: 112, y: 36, ph: 4, a: 2 }, { cv: makeIsland(30, 16, 'tree', E, T, 47), x: 226, y: 112, ph: 1, a: 1.4 }
    ];
    /* plateau with ruins */
    groundBands(c, T, HZ + 16, snow ? SNOW_G : E.hot ? ['#a8c05a', '#98b04a', '#88a03e', '#789032'] : E.cold ? ['#6ab090', '#5aa080', '#4a9070', '#3c8060'] : ['#76d068', '#64c05a', '#52b04e', '#42a042'], rnd);
    for (let x = 0; x < PW; x++) { const lip = Math.round(Math.sin(x * .15) * 1.2 + Math.sin(x * .41) * .8); R(c, x, HZ + 12 + lip, 1, 6, T(snow ? '#f6faff' : '#6ad060')); R(c, x, HZ + 14 + lip, 1, 3, T('#8a7a6c')); if (x % 9 === 0) { for (let j = 0; j < 5 + (x % 7); j++) R(c, x, HZ + 17 + lip + j, 1, 1, T(j % 3 === 0 ? '#86e070' : '#3a8a48')); } }
    blades(c, T, rnd, HZ + 28, 225, snow ? 0 : 200, ['#3a9a40', '#5cc454', '#9aec80']);
    pathBand(c, T, rnd, snow ? ['#e6edf6', '#cdd8e6', '#b4c2d6'] : ['#e8dcc0', '#cfc0a0', '#b4a684'], { y0: 180, y1: 214, rocks: '#b8b0a0' });
    for (let k = 0; k < 8; k++) { const x = 6 + k * 34; for (let y = 184; y < 212; y += 9) { R(c, x + ((y / 9 | 0) % 2) * 12, y, 26, 1, T('#a89c84')); R(c, x + ((y / 9 | 0) % 2) * 12, y, 1, 9, T('#a89c84')); } }
    /* portal arch */
    const ax = 178, ay = HZ + 46;
    R(c, ax - 24, ay - 46, 9, 46, T('#c8c4d4')); R(c, ax + 15, ay - 46, 9, 46, T('#c8c4d4')); R(c, ax - 24, ay - 46, 2, 46, T('#e8e4f4')); R(c, ax + 21, ay - 46, 3, 46, T('#8a86a0')); R(c, ax - 24, ay - 3, 9, 3, T('#9a96b0')); R(c, ax + 15, ay - 3, 9, 3, T('#9a96b0'));
    for (let k = -24; k <= 24; k++) { const arch = Math.sqrt(Math.max(0, 1 - (k / 25) * (k / 25))) * 12; R(c, ax + k, ay - 46 - arch, 1, 5, T('#c8c4d4')); R(c, ax + k, ay - 46 - arch, 1, 1, T('#e8e4f4')); } R(c, ax - 3, ay - 62, 6, 5, T('#e0b84a'));
    for (let k = 0; k < 14; k++) R(c, ax - 24 + (k * 7) % 46, ay - 44 + (k * 11) % 40, 1, 5, T('#4a9a4a'));
    P.portal = { x: ax, y: ay - 26 };
    oak(c, T, 18, 190, 1.1, snow, E.hot ? '#a0a838' : '#4cc254', 0, rnd); oak(c, T, 244, 174, .8, snow, '#58c860', .1, rnd);
    for (let i = 0; i < 24; i++) { const x = rnd() * PW, y = 190 + rnd() * 34, cc = ['#ffffff', '#ffe45e', '#ff9ac8', '#9ad8ff'][i % 4]; if (!snow) { R(c, x, y, 2, 2, T(cc)); R(c, x, y + 2, 1, 2, T('#3a9a40')); } }
    rock(c, T, 70, 226, 22, 10, '#a8a4b8', snow); rock(c, T, 150, 224, 14, 7, '#b8b4c8', snow);
  };
  ANIM.sky = function (c, E, t, X, P) {
    const drift = ((t / 70) % (PW + 140)) - 70;
    (P.islands || []).forEach(isl => { const by = Math.sin(t / 1400 + isl.ph) * isl.a, bx = Math.sin(t / 2600 + isl.ph) * 1.2; c.drawImage(isl.cv, Math.round(isl.x - isl.cv.width / 2 + bx), Math.round(isl.y - 24 + by)); });
    for (let i = 0; i < 3; i++) { const isl = (P.islands || [])[i === 2 ? 1 : i]; if (!isl) continue; const wx = isl.x + (i === 1 ? 12 : -8), wy = isl.y + 8 + Math.sin(t / 1400 + isl.ph) * isl.a; if (i === 2) continue; for (let k = 0; k < 14; k++) { const ph = ((t / 900) + k * .11) % 1, y = wy + ph * 28; c.globalAlpha = (1 - ph) * .75; R(c, wx + (k % 3), y, 1, 4, '#e6f8ff'); } c.globalAlpha = 1; }
    const ax = -50 + ((t / 45) % (PW + 130)), ay = 40 + Math.sin(t / 900) * 3;
    R(c, ax, ay + 10, 28, 7, E.night ? '#5a3a22' : '#8a5a32'); R(c, ax, ay + 10, 28, 1, E.night ? '#7a5a3a' : '#c89a60'); R(c, ax + 2, ay + 17, 24, 2, E.night ? '#3a2412' : '#5a3a1a'); ellipse(c, ax + 14, ay - 2, 17, 11, E.night ? '#8a2a2a' : '#d84a3a'); ellipse(c, ax + 12, ay - 3, 14, 8, E.night ? '#a83a3a' : '#f26a5a'); for (let k = -2; k <= 2; k++) line(c, ax + 14 + k * 5, ay + 7, ax + 14 + k * 3, ay + 10, '#3a2a1a', 1); R(c, ax + 4, ay - 6, 3, 14, E.night ? '#d8c8a0' : '#fff0c8'); R(c, ax + 14, ay - 8, 3, 16, E.night ? '#d8c8a0' : '#fff0c8'); R(c, ax + 24, ay + 12, 6, 2, '#6a6a7a'); const pr = Math.floor(t / 70) % 2; R(c, ax + 30, ay + 11, 1, 4 + pr, '#9a9aaa');
    if (P.portal) { const px = P.portal.x, py = P.portal.y; for (let r = 0; r < 5; r++) { const a = t / 700 + r * 1.26; c.globalAlpha = .75 - r * .12; ellipse(c, px, py, 10 - r * 1.7, 20 - r * 3.4, ['#7a4aff', '#b48aff', '#5affd8', '#8ad0ff', '#ffffff'][r]); } c.globalAlpha = 1; for (let k = 0; k < 8; k++) { const a = t / 500 + k * .78; R(c, px + Math.cos(a) * 7, py + Math.sin(a) * 15, 1.5, 1.5, '#ffffff'); } c.globalAlpha = .12 + .05 * Math.sin(t / 300); DC(c, px, py, 30, '#a88aff'); c.globalAlpha = 1; }
    for (let i = 0; i < 18; i++) { const x = ((i * 53 + t * .014 * (1 + i % 3)) % PW), y = 20 + (i * 41) % 150 + Math.sin(t / 700 + i) * 4; c.globalAlpha = E.night ? .8 : .45; R(c, x, y, 1, 1, E.night ? '#e8fbff' : '#ffffff'); c.globalAlpha = 1; }
    if (!E.night && !E.wet) for (let i = 0; i < 2; i++) { const bx = ((t / 40 + i * 100) % (PW + 40)) - 20, by = 90 + i * 20 + Math.sin(t / 500 + i * 2) * 6, f = Math.floor(t / 150 + i) % 2; R(c, bx, by, 3, 1, '#fff'); R(c, bx - 3, by - f, 3, 1, '#fff'); R(c, bx + 3, by - f, 3, 1, '#fff'); R(c, bx, by + 1, 3, 1, '#c8c8d8'); }
  };

  /* ====================== ARENA ====================== */
  B.arena = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night || E.dusk;
    const wall = '#b8a888', wallL = '#d8c8a8', wallD = '#8a7a5e';
    ridge(c, T, HZ - 24, 38, 3.2, '#9aa8c0', .6, { rough: true, snow, down: 30 });
    /* outer wall */
    for (let y = 58; y < HZ + 14; y++) { R(c, 0, y, PW, 1, T(y < 72 ? '#c8b896' : wall)); }
    R(c, 0, 54, PW, 4, T(wallL)); R(c, 0, 58, PW, 1, T(wallD)); if (snow) { R(c, 0, 52, PW, 3, '#f6faff'); }
    /* crowd stands */
    P.crowd = []; for (let row = 0; row < 3; row++) { const y = 62 + row * 9; R(c, 0, y + 8, PW, 1, T(wallD)); for (let i = 0; i < 40; i++) { const x = 3 + i * 6.4 + (row % 2) * 3, cc = ['#e03a2a', '#2a6ae0', '#e0b02a', '#3aa84a', '#a84ac8', '#f4f0e8'][Math.floor(rnd() * 6)], sk = ['#f4d4b0', '#d8a078', '#a8744a', '#7a4a2a'][Math.floor(rnd() * 4)]; P.crowd.push([x, y, rnd() * 6.28, cc]); R(c, x - 1.5, y + 3, 3, 5, T(cc)); R(c, x - 1.5, y, 3, 3, T(sk)); R(c, x - 1.5, y, 3, 1, T(['#2a1a10', '#6a3a1a', '#d8b050', '#8a8a8a'][Math.floor(rnd() * 4)])); } }
    /* arches */
    for (let i = 0; i < 9; i++) { const ax = 14 + i * 29; if (Math.abs(ax - 128) < 20) continue; R(c, ax - 7, 92, 14, 58, T('#1e1a24')); EL(c, ax, 92, 7, 6, T('#1e1a24')); R(c, ax - 9, 90, 2, 60, T(wallL)); R(c, ax + 7, 90, 2, 60, T(wallD)); EL(c, ax, 91, 9, 8, T(wallL)); EL(c, ax, 92, 7, 6, T('#1e1a24')); for (let k = -5; k <= 5; k += 2.5) R(c, ax + k, 96, .8, 54, T('#3a3440')); R(c, ax - 6, 130, 12, .8, T('#3a3440')); }
    /* central gate */
    R(c, 100, 84, 56, 66, T('#2a2430')); EL(c, 128, 84, 28, 18, T('#2a2430')); R(c, 96, 82, 5, 68, T(wallL)); R(c, 155, 82, 5, 68, T(wallD)); EL(c, 128, 82, 32, 22, T(wallL)); EL(c, 128, 84, 28, 18, T('#2a2430')); for (let k = -26; k <= 26; k += 5) R(c, 128 + k, 70, 1.5, 80, T('#5a5460')); for (let j = 74; j < 150; j += 14) R(c, 100, j, 56, 1.5, T('#5a5460')); R(c, 100, 120, 56, 30, T('#14101c')); for (let k = -26; k <= 26; k += 5) R(c, 128 + k, 120, 1.5, 30, T('#3a3440'));
    /* columns + torches + banners */
    P.torch = []; for (const tx of [36, 88, 168, 220]) { R(c, tx - 4, 86, 8, 64, T(wallL)); R(c, tx - 4, 86, 2, 64, T('#ece0c4')); R(c, tx + 2, 86, 2, 64, T(wallD)); R(c, tx - 6, 84, 12, 4, T(wallL)); R(c, tx - 6, 148, 12, 4, T(wallD)); R(c, tx - 3, 118, 6, 2, T('#4a4450')); R(c, tx - 2, 112, 4, 6, T('#3a3440')); R(c, tx - 3, 110, 6, 2, T('#5a5460')); P.torch.push([tx, 109]); }
    [[62, '#c8362c'], [194, '#2a6ac8'], [128, '#e0b02a']].forEach(b => { const bx = b[0], top = 62; R(c, bx - 7, top, 14, 2, T('#3a3440')); for (let j = 0; j < 40; j++) { const w = 12 - (j > 32 ? (j - 32) * 1.6 : 0); R(c, bx - w / 2, top + 2 + j, w, 1, T(b[1])); } R(c, bx - 6, top + 2, 1.5, 38, T(W.shade(b[1], .3))); R(c, bx - 2, top + 12, 4, 10, T('#f4e8a8')); R(c, bx - 1, top + 14, 2, 6, T(b[1])); });
    /* sand floor */
    const fl = snow ? SNOW_G : E.wet ? ['#a8905e', '#9a8450', '#8a7444', '#7a6638'] : E.hot ? ['#ecd096', '#e4c488', '#d8b478', '#cca468'] : E.cold ? ['#c8bca4', '#baae96', '#ac9f88', '#9e917a'] : ['#e4c488', '#d8b676', '#c8a464', '#b89256'];
    groundBands(c, T, HZ + 14, fl, rnd);
    for (let k = 0; k < 6; k++) { const rx = 160 - k * 18, ry = 28 - k * 4; c.strokeStyle = T(k % 2 ? fl[1] : fl[2]); c.lineWidth = 1; c.beginPath(); c.ellipse(128, 206, rx * 1.6, ry * 1.2, 0, 0, 6.28); c.stroke(); }
    stipple(c, T, rnd, HZ + 20, 226, 190, snow ? '#ffffff' : '#a8864c', 0, 1); stipple(c, T, rnd, HZ + 20, 226, 110, snow ? '#b8c8dc' : '#f4dca4', 0, 1);
    for (let i = 0; i < 14; i++) { const x = 20 + rnd() * 216, y = 170 + rnd() * 50; R(c, x, y, 3, 1, T(fl[3])); R(c, x + 1, y + 1, 3, 1, T(fl[3])); }
    pathBand(c, T, rnd, snow ? ['#dce6f1', '#c0d0e2', '#aabcd2'] : [fl[1], fl[3], fl[3]], { y0: 186, y1: 212 });
    /* weapon rack + shield wall + barrels */
    R(c, 14, 190, 3, 22, T('#6a4a28')); R(c, 58, 190, 3, 22, T('#6a4a28')); R(c, 14, 190, 47, 3, T('#7a5a34')); R(c, 14, 202, 47, 2, T('#7a5a34'));
    for (let k = 0; k < 5; k++) { const x = 20 + k * 8; if (k % 2) { R(c, x, 168, 2, 36, T('#7a5a34')); line(c, x + 1, 168, x + 1, 160, T('#c8d0dc'), 2); } else { R(c, x, 176, 2, 28, T('#c8d0dc')); R(c, x - 2, 174, 6, 2, T('#e0b84a')); R(c, x, 204, 2, 4, T('#6a4a28')); } }
    for (const bx of [92, 104]) { R(c, bx, 214, 12, 14, T('#8a5a2e')); for (const j of [3, 10]) R(c, bx, 214 + j, 12, 1.5, T('#3a3440')); R(c, bx, 214, 12, 1, T('#b88a52')); R(c, bx + 9, 214, 3, 14, T('#6a4220')); }
    if (snow) { R(c, 14, 188, 47, 2, '#f6faff'); }
    rock(c, T, 236, 226, 18, 8, '#9a8a6a', snow);
  };
  ANIM.arena = function (c, E, t, X, P) {
    const cheer = E.kind === 'clear' || E.kind === 'cloudy' || E.dusk;
    (P.crowd || []).forEach((p, i) => { const a = Math.sin(t / (cheer ? 220 : 520) + p[2]); if (a > (cheer ? .5 : .85)) { R(c, p[0] - 1.5, p[1] - 2.5, 3, 2, 'rgba(0,0,0,0)'); R(c, p[0] + 2, p[1] - 1.5, 1, 3, '#f0d0b0'); if (i % 7 === 0) { R(c, p[0] + 2, p[1] - 4.5, 3, 2, p[3]); R(c, p[0] + 2, p[1] - 4.5, 1, 4, '#8a6a40'); } } });
    (P.torch || []).forEach((q, i) => { const fl = Math.floor(t / 110 + i) % 3, big = E.night || E.dusk ? 1.3 : 1; c.globalAlpha = (E.night ? .24 : E.dusk ? .18 : .1) + fl * .02; DC(c, q[0], q[1] - 5, 20 * big, '#ffb040'); c.globalAlpha = 1; R(c, q[0] - 3, q[1] - 8 - fl, 6, 8 + fl, '#e0501a'); R(c, q[0] - 2, q[1] - 12 - fl, 4, 12 + fl, '#ff8a1a'); R(c, q[0] - 1, q[1] - 9, 2, 9, '#ffc83d'); R(c, q[0] - .5, q[1] - 6, 1, 6, '#fff3a0'); for (let k = 0; k < 3; k++) { const ph = ((t / 700) + k * .33 + i * .2) % 1; R(c, q[0] - 2 + Math.sin(ph * 6 + k) * 3 + k, q[1] - 14 - ph * 20, 1, 1, ph < .6 ? '#ffcf4a' : '#a83a1a'); } });
    if (E.kind === 'clear' && !E.night) { c.globalAlpha = .06; for (let i = 0; i < 4; i++) { c.fillStyle = '#fff6b0'; for (let y = 0; y < 150; y += 2) c.fillRect(30 + i * 54 + y * .3, y, 12, 2); } c.globalAlpha = 1; }
    if (!E.night && !E.wet && E.kind !== 'fog') for (let i = 0; i < 2; i++) { const bx = ((t / 52 + i * 120) % (PW + 40)) - 20, by = 22 + i * 14 + Math.sin(t / 450 + i * 2) * 5, f = Math.floor(t / 160 + i) % 2; R(c, bx, by, 3, 1, '#2a2a3a'); R(c, bx - 3, by - f, 3, 1, '#2a2a3a'); R(c, bx + 3, by - f, 3, 1, '#2a2a3a'); }
  };
})();
