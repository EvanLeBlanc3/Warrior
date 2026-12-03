/* Warrior — v4.7 landscapes: Castaway Island, Moon Base, Alien World, Starship Bridge, Haunted Manor.
   Hand-drawn pixel art painted in code (no photos, no AI images). Loads after scene.js.
   Outdoor scenes react to weather and time of day. Indoor scenes (ship, manor) and the Moon have no rain or snow
   (no sky to fall from!), but still change with day and night. */
(function () {
  'use strict';
  if (!window.W || typeof B === 'undefined' || typeof ANIM === 'undefined') return;
  W.LANDSCAPES.push(
    { id: 'isle6', name: 'Castaway Island', icon: '🏝️', desc: 'A tiny island alone in the middle of the ocean.' },
    { id: 'moon6', name: 'Moon Base', icon: '🌕', desc: 'Craters, a lander and Earth hanging in the sky.' },
    { id: 'alien6', name: 'Alien World', icon: '🪐', desc: 'Strange plants, glowing pools and a UFO.' },
    { id: 'ship6', name: 'Starship Bridge', icon: '🚀', desc: 'Consoles, a hologram and stars rushing by.' },
    { id: 'haunt6', name: 'Haunted Manor', icon: '🏚️', desc: 'Creepy portraits, a chandelier and a ghost.' }
  );
  W.NO_WEATHER_SCENES = (W.NO_WEATHER_SCENES || []).concat(['moon6', 'ship6', 'haunt6']);
  if (typeof SKY_TWEAK !== 'undefined') { SKY_TWEAK.isle6 = ['#9fe8f0', .12]; SKY_TWEAK.alien6 = ['#c86aff', .4]; }

  const W2 = 256, H2 = 228;
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const EL = (c, cx, cy, rx, ry, col) => { c.fillStyle = col; for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry)))); if (w > 0) c.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1); } };
  const DC = (c, cx, cy, r, col) => EL(c, cx, cy, r, r, col);
  const LN = (c, x0, y0, x1, y1, col, th = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) R(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, th, th, col); };
  const TRI = (c, cx, top, w, h, col) => { for (let j = 0; j < h; j++) { const ww = w * (j + 1) / h; R(c, cx - ww / 2, top + j, ww, 1, col); } };
  const SPARK = (c, x, y, s, col) => { R(c, x - s, y, s * 2 + 1, 1, col); R(c, x, y - s, 1, s * 2 + 1, col); };
  const grad = (c, y0, y1, a, b) => { for (let y = y0; y < y1; y++) R(c, 0, y, W2, 1, W.hexMix(a, b, (y - y0) / Math.max(1, y1 - y0 - 1))); };
  const dark = (E, col, k) => E.night ? W.hexMix(col, '#0a0c2a', k == null ? .45 : k) : E.dusk ? W.hexMix(col, '#5a2a4a', .18) : col;

  /* ====================== CASTAWAY ISLAND ====================== */
  B.isle6 = function (c, E, T, rnd, P) {
    const snow = E.snow, cold = E.cold || snow;
    /* the open ocean, all the way to the horizon */
    const top = 118, deep = E.wet ? '#2a4a6a' : cold ? '#3a6a8a' : '#1a7ab0', shal = E.wet ? '#4a7a98' : cold ? '#6a9ab8' : '#38b8d8';
    for (let y = top; y < H2; y++) { const f = (y - top) / (H2 - top); R(c, 0, y, W2, 1, T(W.hexMix(deep, '#0e4a78', f * .6))); }
    R(c, 0, top, W2, 1, T('#d8f4ff')); for (let i = 0; i < 160; i++) R(c, rnd() * W2, top + 2 + rnd() * 100, 2 + rnd() * 6, 1, T(rnd() < .5 ? '#5ac8e8' : '#0e5a90'));
    /* far islands + shipwreck on the horizon */
    EL(c, 30, top + 1, 14, 3, T('#3a6a4a', .5)); R(c, 28, top - 5, 1, 5, T('#5a4a3a', .5)); EL(c, 29, top - 6, 4, 2, T('#3a7a48', .5));
    EL(c, 236, top + 1, 9, 2, T('#4a7a5a', .5));
    R(c, 70, top - 2, 16, 3, T('#4a3a2a', .5)); LN(c, 74, top - 2, 70, top - 14, T('#5a4a3a', .5)); LN(c, 80, top - 2, 84, top - 10, T('#5a4a3a', .5)); R(c, 70, top - 12, 5, 4, T('#c8c0b0', .5));
    /* the island: sand bank with a wet edge and a shallow lagoon ring */
    const cx = 132, cy = 208;
    EL(c, cx, cy + 2, 112, 26, T(shal)); EL(c, cx, cy, 104, 22, T(cold ? '#8ab0c8' : '#7ad8e0'));
    EL(c, cx, cy - 1, 98, 20, T(snow ? '#dfe8f2' : '#c8a870')); EL(c, cx, cy - 3, 94, 18, T(snow ? '#f4f8ff' : '#f0d898')); EL(c, cx - 10, cy - 8, 70, 10, T(snow ? '#ffffff' : '#f8e4ac'));
    for (let i = 0; i < 260; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()); R(c, cx + Math.cos(a) * r * 90, cy - 3 + Math.sin(a) * r * 16, 1, 1, T(snow ? '#e0e8f2' : rnd() < .5 ? '#d8b878' : '#fff0c8')); }
    /* palm tree with coconuts */
    const px = 214, pb = 206; for (let j = 0; j < 70; j++) { const x = px - Math.pow(j / 70, 1.5) * 18; R(c, x - 2, pb - j, 5, 1, T(j % 5 < 2 ? '#8a5a30' : '#6e4624')); R(c, x - 2, pb - j, 1, 1, T('#b07a44')); }
    P.palm = [px - 18, pb - 70];
    DC(c, px - 16, pb - 66, 3, T('#6a4a22')); DC(c, px - 21, pb - 64, 3, T('#7a5428')); DC(c, px - 18, pb - 62, 3, T('#5a3c1a'));
    /* sandcastle, bottle, SOS in rocks, driftwood, starfish, shells */
    const sx = 58, sy = 214; const sand = T(snow ? '#e8eef6' : '#e0c080'), sandD = T(snow ? '#c8d4e2' : '#b89858');
    R(c, sx - 12, sy - 8, 24, 8, sand); R(c, sx - 12, sy - 1, 24, 1, sandD); for (const k of [-12, -4, 4]) R(c, sx + k, sy - 14, 8, 6, sand); for (const k of [-12, -8, -4, 0, 4, 8]) R(c, sx + k, sy - 16, 2, 2, sand);
    R(c, sx - 2, sy - 6, 4, 6, sandD); R(c, sx - .5, sy - 24, 1, 8, T('#7a5a3a')); R(c, sx + .5, sy - 24, 5, 3, T('#e8403a'));
    P.bottle = [96, 223];
    const GLYPH = { S: ['111', '100', '111', '001', '111'], O: ['111', '101', '101', '101', '111'] };
    [['S', 108], ['O', 124], ['S', 140]].forEach(([ch, ox]) => GLYPH[ch].forEach((row, j) => row.split('').forEach((v, i) => { if (v === '1') { EL(c, ox + i * 4, 178 + j * 2.4, 2, 1.2, T('#7a7484')); R(c, ox + i * 4 - 1, 177 + j * 2.4, 2, 1, T('#b0aaba')); } })));
    R(c, 150, 220, 28, 3, T('#9a7a5a')); R(c, 150, 220, 28, 1, T('#c8a878')); LN(c, 172, 220, 178, 215, T('#9a7a5a'), 2);
    if (!snow) { for (const [x, y] of [[44, 196], [186, 222]]) { R(c, x - 3, y, 7, 1, T('#ff7a4a')); R(c, x, y - 3, 1, 7, T('#ff7a4a')); LN(c, x - 2, y - 2, x + 2, y + 2, T('#ff7a4a')); LN(c, x - 2, y + 2, x + 2, y - 2, T('#ff7a4a')); } for (let i = 0; i < 8; i++) { const x = 40 + rnd() * 170, y = 192 + rnd() * 30; EL(c, x, y, 2, 1, T('#fff0f0')); R(c, x, y - 1, 1, 2, T('#e8b8b0')); } }
    /* little campfire pit */
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; EL(c, 178 + Math.cos(a) * 6, 200 + Math.sin(a) * 2.5, 2, 1.4, T('#7a7484')); }
    LN(c, 174, 201, 182, 199, T('#5a3a1a'), 2); LN(c, 174, 199, 182, 201, T('#6a4a22'), 2);
    P.fire = [178, 197];
  };
  ANIM.isle6 = function (c, E, t, X, P) {
    const cx = 132, cy = 208, foam = E.night ? 'rgba(200,220,255,.55)' : 'rgba(255,255,255,.85)';
    /* foam lapping around the island */
    for (let a = 0; a < 6.283; a += .09) { const w = 1 + Math.sin(t / 500 + a * 6) * 1.5; c.fillStyle = foam; c.fillRect(Math.round(cx + Math.cos(a) * (100 + w)), Math.round(cy + Math.sin(a) * (21 + w * .3)), 2, 1); }
    /* ocean sparkle */
    for (let i = 0; i < 26; i++) { const x = (i * 53 + t / 40) % W2, y = 124 + (i * 29) % 90; if (Math.abs(x - cx) < 100 && Math.abs(y - cy) < 24) continue; if (Math.sin(t / 300 + i * 2) > .5) R(c, x, y, 3, 1, E.night ? '#8ab0e0' : '#e8fbff'); }
    /* shark fin cruising the open ocean (v5.5: stays out in the water, never crosses the sand) */
    { const sp = t / 26000, fx = 128 + Math.sin(sp * 6.283) * 112, fy = 146 + Math.sin(sp * 6.283 * 2) * 7, d = Math.cos(sp * 6.283) >= 0 ? 1 : -1;
      const ex = (fx - cx) / 116, ey = (fy - cy) / 30;
      if (ex * ex + ey * ey > 1 && fy < 172) {
        const fin = E.night ? '#3a4a5a' : '#5a6a7a', finL = E.night ? '#5a6a7a' : '#8a9aaa';
        for (let j = 0; j < 7; j++) { const w = Math.max(1, 6 - j * .8); R(c, d > 0 ? fx + (6 - w) : fx, fy - j, w, 1, j > 4 ? finL : fin); }
        R(c, fx - 4 * d - (d < 0 ? -2 : 0), fy + 1, 13, 1, foam); R(c, fx - 9 * d, fy + 1, 3, 1, 'rgba(255,255,255,.4)');
      } }
    /* message in a bottle bobbing */
    if (P.bottle) { const [bx, by] = P.bottle, b = Math.sin(t / 600) * 1.2; R(c, bx - 5, by + b, 9, 3, '#3a8a5a'); R(c, bx - 5, by + b, 9, 1, '#6ac08a'); R(c, bx + 4, by + .5 + b, 3, 2, '#3a8a5a'); R(c, bx + 6, by + .5 + b, 1, 2, '#a8803e'); R(c, bx - 3, by + 1 + b, 4, 1, '#f4ecd8'); }
    /* palm fronds sway */
    if (P.palm) { const [x, y] = P.palm, sw = Math.sin(t / 700) * (E.kind === 'storm' ? 3 : 1.2); for (let f = 0; f < 7; f++) { const ang = -2.9 + f * .9, len = 22 + (f % 2) * 5; for (let k = 0; k < len; k++) { const xx = x + Math.cos(ang) * k + sw * k / len, yy = y + Math.sin(ang) * k * .45 + (k * k) / (len * 1.3); R(c, xx, yy, 2, 2, E.night ? '#1e4a2a' : E.snow ? (k % 3 ? '#3a8a48' : '#f6faff') : k % 4 ? '#3a9a48' : '#6ad070'); } } }
    /* campfire */
    if (P.fire && !E.wet) { const [x, y] = P.fire, f = Math.floor(t / 90) % 3; R(c, x - 3, y - 4 + f * .5, 6, 5, '#ff6a2a'); R(c, x - 2, y - 7 + f, 4, 5, '#ffb030'); R(c, x - 1, y - 9 + f, 2, 4, '#fff4a0'); if (E.night || E.dusk) { c.globalAlpha = .18; DC(c, x, y - 3, 18, '#ffb050'); c.globalAlpha = 1; } for (let i = 0; i < 3; i++) { const ph = ((t / 1400) + i / 3) % 1; c.globalAlpha = (1 - ph) * .5; DC(c, x + ph * 6, y - 10 - ph * 26, 1 + ph * 3, '#c8c8d0'); c.globalAlpha = 1; } }
    /* seagulls */
    if (!E.night && !E.wet) for (let i = 0; i < 3; i++) { const x = ((t / 38 + i * 95) % 300) - 20, y = 30 + i * 13 + Math.sin(t / 500 + i) * 4, f = Math.floor(t / 210 + i) % 2; R(c, x - 3, y - f, 3, 1, '#f4f4f4'); R(c, x, y, 1, 1, '#f4f4f4'); R(c, x + 1, y - f, 3, 1, '#f4f4f4'); }
    /* a dolphin leaps now and then */
    const dp = (t % 16000) / 16000; if (dp < .12 && !E.wet) { const k = dp / .12, x = 20 + k * 40, y = 150 - Math.sin(k * Math.PI) * 16; EL(c, x, y, 5, 2, '#6a8aa8'); R(c, x + 4, y - 2, 2, 1, '#6a8aa8'); R(c, x - 6, y - 1, 2, 3, '#6a8aa8'); R(c, x + 1, y - 1, 1, 1, '#1a1a2a'); }
  };

  /* ====================== MOON BASE ====================== */
  B.moon6 = function (c, E, T, rnd, P) {
    grad(c, 0, 140, '#02020c', '#0a0e2a');
    P.stars = []; for (let i = 0; i < 150; i++) { const s = [rnd() * W2, rnd() * 136, rnd()]; P.stars.push(s); R(c, s[0], s[1], 1, 1, s[2] < .15 ? '#ffe8b0' : s[2] < .3 ? '#b8d0ff' : '#ffffff'); }
    for (let i = 0; i < 60; i++) { const x = 140 + i * 2 + Math.sin(i) * 6, y = 10 + i * 1.4 + rnd() * 6; c.globalAlpha = .08; R(c, x, y, 3, 2, '#c8b0ff'); c.globalAlpha = 1; }   /* faint milky way */
    /* Earth */
    const ex = 52, ey = 42; DC(c, ex, ey, 17, '#1a3a8a'); DC(c, ex - 1, ey - 1, 16, '#2a6ad8');
    [[ex - 6, ey - 6, 6, 4], [ex + 5, ey + 2, 5, 6], [ex - 4, ey + 8, 4, 3], [ex + 8, ey - 8, 3, 2]].forEach(l => EL(c, l[0], l[1], l[2], l[3], '#3aa858'));
    for (let k = 0; k < 6; k++) EL(c, ex - 10 + k * 4, ey - 12 + (k * 7) % 22, 4, 1, '#ffffff');
    for (let dy = -17; dy <= 17; dy++) { const w = Math.round(Math.sqrt(289 - dy * dy)); c.globalAlpha = .55; R(c, ex + w * .35, ey + dy, w * .65, 1, '#02040e'); c.globalAlpha = 1; }
    c.globalAlpha = .25; DC(c, ex, ey, 20, '#6ab8ff'); c.globalAlpha = 1; DC(c, ex - 1, ey - 1, 16, 'rgba(0,0,0,0)');
    P.earth = [ex, ey];
    /* far mountains */
    for (let x = 0; x < W2; x++) { const h = 18 + 10 * Math.sin(x * .03 + 1) + 6 * Math.sin(x * .09) + 3 * Math.sin(x * .27); R(c, x, 140 - h, 1, h + 2, '#5a5a6a'); R(c, x, 140 - h, 1, 1, '#9a9aaa'); if (x % 7 === 0) R(c, x, 140 - h + 4, 1, h - 4, '#4a4a5a'); }
    /* lunar ground */
    for (let y = 138; y < H2; y++) { const f = (y - 138) / 90; R(c, 0, y, W2, 1, W.hexMix('#8a8a96', '#6a6a78', f)); }
    for (let i = 0; i < 400; i++) R(c, rnd() * W2, 140 + rnd() * 88, 1, 1, rnd() < .5 ? '#a8a8b4' : '#5a5a66');
    const crater = (x, y, r) => { EL(c, x, y, r, r * .35, '#5a5a66'); EL(c, x + r * .1, y + r * .06, r * .85, r * .26, '#4a4a56'); EL(c, x, y - r * .32, r, 1, '#b8b8c4'); EL(c, x + r * .2, y + r * .2, r * .6, r * .1, '#6a6a76'); };
    [[30, 160, 14], [96, 150, 9], [200, 158, 18], [140, 176, 7], [50, 214, 20], [230, 216, 12], [170, 222, 8]].forEach(k => crater(k[0], k[1], k[2]));
    /* lunar lander */
    const lx = 190, lb = 196;
    for (const s of [-1, 1]) { LN(c, lx + s * 8, lb - 16, lx + s * 18, lb, '#c8c8d0', 1); R(c, lx + s * 18 - 3, lb, 6, 2, '#a8a8b0'); }
    R(c, lx - 12, lb - 22, 24, 10, '#d8a830'); for (let k = 0; k < 24; k += 3) R(c, lx - 12 + k, lb - 22, 1, 10, '#f0c848'); R(c, lx - 12, lb - 13, 24, 1, '#9a7020');
    R(c, lx - 9, lb - 36, 18, 14, '#d8d8e0'); R(c, lx - 9, lb - 36, 18, 2, '#f4f4f8'); R(c, lx + 6, lb - 36, 3, 14, '#a8a8b4');
    R(c, lx - 5, lb - 32, 6, 5, '#1a2a4a'); R(c, lx - 4, lb - 31, 2, 1, '#6a9aff'); R(c, lx - 2, lb - 44, 1, 8, '#c8c8d0'); DC(c, lx - 2, lb - 45, 2, '#e8e8f0');
    TRI(c, lx, lb - 12, 10, 6, '#6a6a76');
    P.lander = [lx, lb];
    /* flag */
    R(c, 62, 166, 1, 30, '#d8d8e0'); R(c, 63, 166, 18, 11, '#2a4aa8'); R(c, 63, 166, 18, 2, '#e83a4a'); R(c, 63, 175, 18, 2, '#e83a4a');
    R(c, 70, 168, 1, 6, '#ffd84a'); R(c, 68, 170, 5, 1, '#ffd84a'); R(c, 69, 173, 3, 1, '#ffd84a');
    /* rover */
    const rx = 120, ry = 214;
    R(c, rx - 16, ry - 10, 32, 6, '#c8c8d0'); R(c, rx - 16, ry - 10, 32, 1, '#e8e8f0'); R(c, rx - 10, ry - 16, 14, 6, '#d8a830'); R(c, rx - 8, ry - 15, 4, 3, '#1a2a4a');
    for (const w of [-12, 0, 12]) { DC(c, rx + w, ry - 3, 4, '#3a3a44'); DC(c, rx + w, ry - 3, 2, '#7a7a86'); }
    LN(c, rx + 10, ry - 10, rx + 14, ry - 22, '#a8a8b0'); P.dish = [rx + 14, ry - 23];
    /* footprints */
    for (let k = 0; k < 10; k++) EL(c, 70 + k * 10, 200 + (k % 2) * 4 + k * .8, 2, 1, '#6a6a76');
  };
  ANIM.moon6 = function (c, E, t, X, P) {
    (P.stars || []).forEach((s, i) => { if (Math.sin(t / 400 + i * 1.7) > .85) { R(c, s[0] - 1, s[1], 3, 1, '#ffffff'); R(c, s[0], s[1] - 1, 1, 3, '#ffffff'); } });
    /* shooting star */
    const ph = (t % 7000) / 7000; if (ph < .1) { const k = ph / .1, x = 230 - k * 120, y = 14 + k * 40; for (let j = 0; j < 14; j++) { c.globalAlpha = 1 - j / 14; R(c, x + j * 2, y - j * .7, 2, 1, '#ffffff'); } c.globalAlpha = 1; }
    /* satellite crossing */
    const sx = ((t / 60) % 320) - 30, sy = 70 + Math.sin(t / 4000) * 6; R(c, sx - 1, sy - 1, 3, 3, '#d8d8e0'); R(c, sx - 7, sy, 5, 1, '#3a6ad8'); R(c, sx + 3, sy, 5, 1, '#3a6ad8'); if (Math.floor(t / 400) % 2) R(c, sx, sy - 2, 1, 1, '#ff4a4a');
    /* earth glow pulse + clouds drifting */
    if (P.earth) { const [ex, ey] = P.earth; for (let k = 0; k < 3; k++) { const x = ex - 14 + ((t / 400 + k * 11) % 26); c.globalAlpha = .7; R(c, x, ey - 6 + k * 6, 4, 1, '#ffffff'); c.globalAlpha = 1; } }
    /* lander lights */
    if (P.lander) { const [lx, lb] = P.lander; R(c, lx - 13, lb - 23, 2, 2, Math.floor(t / 500) % 2 ? '#ff4a4a' : '#5a1a1a'); R(c, lx + 11, lb - 23, 2, 2, Math.floor(t / 500 + 1) % 2 ? '#4aff7a' : '#1a5a2a'); }
    /* rover dish turning */
    if (P.dish) { const [dx, dy] = P.dish, w = Math.round(3 + Math.sin(t / 700) * 2.5); R(c, dx - w, dy - 2, w * 2 + 1, 3, '#e8e8f0'); R(c, dx, dy - 4, 1, 2, '#a8a8b0'); }
    /* drifting dust */
    for (let i = 0; i < 8; i++) { const ph2 = ((t / 9000) + i / 8) % 1; c.globalAlpha = Math.sin(ph2 * Math.PI) * .5; R(c, (i * 37 + ph2 * 40) % W2, 210 - ph2 * 30, 1, 1, '#d8d8e0'); c.globalAlpha = 1; }
  };

  /* ====================== ALIEN WORLD ====================== */
  B.alien6 = function (c, E, T, rnd, P) {
    const sky0 = E.night ? '#08021a' : E.dusk ? '#4a1a5a' : '#2ad8c8', sky1 = E.night ? '#2a0a3a' : E.dusk ? '#e86a8a' : '#c86aff';
    grad(c, 0, 140, sky0, sky1);
    if (E.night) for (let i = 0; i < 90; i++) R(c, rnd() * W2, rnd() * 120, 1, 1, rnd() < .3 ? '#ffb0f0' : '#ffffff');
    /* ringed gas giant + two moons */
    const gx = 190, gy = 46; EL(c, gx, gy, 34, 6, T('#e8c890', .2));
    DC(c, gx, gy, 24, T('#d8804a', .2)); for (let k = -20; k <= 20; k += 5) { const w = Math.sqrt(576 - k * k); R(c, gx - w, gy + k, w * 2, 2, T(k % 10 ? '#e89a5a' : '#b85a3a', .2)); }
    for (let dy = -24; dy <= 24; dy++) { const w = Math.sqrt(576 - dy * dy); c.globalAlpha = .35; R(c, gx + w * .3, gy + dy, w * .7, 1, '#2a0a3a'); c.globalAlpha = 1; }
    EL(c, gx, gy + 2, 34, 4, T('#f4dca8', .2)); EL(c, gx, gy + 2, 26, 2, T('#d8804a', .2)); R(c, gx - 24, gy, 48, 2, T('#d8804a', .2));
    DC(c, 50, 30, 7, T('#e8f0ff', .2)); DC(c, 48, 28, 5, T('#ffffff', .2)); DC(c, 92, 52, 4, T('#a8ffd8', .2));
    /* jagged crystal mountains */
    for (let x = 0; x < W2; x++) { const h = 22 + 14 * Math.abs(Math.sin(x * .05)) + 8 * Math.abs(Math.sin(x * .13 + 2)); R(c, x, 140 - h, 1, h + 2, T('#4a2a7a', .3)); if (x % 9 < 2) R(c, x, 140 - h, 1, h * .5, T('#7a4ab8', .3)); }
    /* ground */
    for (let y = 136; y < H2; y++) { const f = (y - 136) / 92; R(c, 0, y, W2, 1, T(W.hexMix(E.snow ? '#d8e0f8' : '#3a9a8a', E.snow ? '#b8c8e8' : '#1a5a5a', f))); }
    for (let i = 0; i < 300; i++) R(c, rnd() * W2, 138 + rnd() * 90, 1, 1, T(rnd() < .5 ? '#5ad8b8' : '#1a4a4a'));
    /* glowing pool */
    P.pool = [72, 214]; EL(c, 72, 214, 28, 7, T('#1a3a3a')); EL(c, 72, 213, 25, 5.5, '#4affc8'); EL(c, 66, 212, 14, 2, '#c8fff0');
    /* alien plants: spiral stalks with glowing bulbs */
    const stalk = (x, yb, h, col, bulb) => { for (let j = 0; j < h; j++) { const xx = x + Math.sin(j * .18) * 3; R(c, xx, yb - j, 2, 1, T(col)); } DC(c, x + Math.sin(h * .18) * 3 + 1, yb - h - 3, 4, bulb); DC(c, x + Math.sin(h * .18) * 3, yb - h - 4, 2, '#ffffff'); };
    P.bulbs = [];
    [[20, 200, 46, '#2a8a5a', '#ff6ad8'], [36, 196, 30, '#3a9a6a', '#ffd84a'], [228, 204, 52, '#2a8a5a', '#6ad8ff'], [244, 196, 34, '#3a7a5a', '#ff6ad8'], [150, 160, 22, '#3a9a6a', '#ffd84a']].forEach(s => { stalk(s[0], s[1], s[2], s[3], s[4]); P.bulbs.push([s[0] + Math.sin(s[2] * .18) * 3 + 1, s[1] - s[2] - 3, s[4]]); });
    /* giant crystals */
    const crys = (x, yb, h, w, col) => { for (let j = 0; j < h; j++) { const ww = w * (j < h * .2 ? j / (h * .2) : 1); R(c, x - ww / 2, yb - h + j, ww, 1, col); R(c, x - ww / 2, yb - h + j, Math.max(1, ww * .3), 1, W.shade(col, .4)); } };
    crys(176, 214, 30, 8, '#ff6ad8'); crys(186, 214, 20, 6, '#c86aff'); crys(168, 214, 14, 5, '#ff9ae8');
    P.crys = [178, 196];
    /* tentacle plant + spotted mushrooms */
    for (let k = 0; k < 5; k++) for (let j = 0; j < 18; j++) R(c, 110 + k * 4 + Math.sin(j * .4 + k) * 2, 222 - j, 2, 1, T(j > 14 ? '#ff8ac8' : '#c84a8a'));
    for (const [x, y, s] of [[136, 224, 6], [146, 226, 4], [208, 222, 5]]) { R(c, x - 1, y - s, 3, s, T('#e8d8f8')); EL(c, x, y - s, s + 2, s * .6, T('#6a4aff')); R(c, x - 2, y - s - 1, 2, 1, '#ffffff'); R(c, x + 2, y - s, 1, 1, '#ffffff'); }
    if (E.snow) for (let i = 0; i < 12; i++) EL(c, 20 + rnd() * 216, 180 + rnd() * 40, 8, 1.6, '#f6faff');
  };
  ANIM.alien6 = function (c, E, t, X, P) {
    /* glowing pool ripples */
    if (P.pool) { const [x, y] = P.pool; for (let i = 0; i < 3; i++) { const ph = ((t / 1600) + i / 3) % 1; c.globalAlpha = (1 - ph) * .7; EL(c, x + (i - 1) * 8, y, 2 + ph * 10, 1 + ph * 2.5, '#c8fff0'); c.globalAlpha = 1; } c.globalAlpha = .12 + .05 * Math.sin(t / 500); DC(c, x, y - 4, 30, '#4affc8'); c.globalAlpha = 1; }
    (P.bulbs || []).forEach((b, i) => { c.globalAlpha = .2 + .15 * Math.sin(t / 400 + i * 2); DC(c, b[0], b[1], 9, b[2]); c.globalAlpha = 1; });
    if (P.crys) { c.globalAlpha = .14 + .06 * Math.sin(t / 700); DC(c, P.crys[0], P.crys[1], 18, '#ff6ad8'); c.globalAlpha = 1; }
    /* UFO with tractor beam */
    const ux = 128 + Math.sin(t / 3000) * 70, uy = 70 + Math.sin(t / 900) * 4, beam = Math.floor(t / 6000) % 3 === 0;
    if (beam) { c.globalAlpha = .18 + .06 * Math.sin(t / 120); for (let j = 0; j < 130; j++) R(c, ux - 6 - j * .18, uy + 6 + j, 12 + j * .36, 1, '#a8ffe8'); c.globalAlpha = 1; }
    EL(c, ux, uy + 2, 18, 4, '#9aa4b8'); EL(c, ux, uy + 1, 16, 2.5, '#c8d0e0'); EL(c, ux, uy - 3, 8, 5, '#6ad8ff'); EL(c, ux - 2, uy - 5, 3, 2, '#e8fbff');
    for (let k = 0; k < 5; k++) R(c, ux - 12 + k * 6, uy + 3, 2, 1, Math.floor(t / 150 + k) % 3 === 0 ? '#ffd84a' : '#ff4a8a');
    /* floating jelly creatures */
    for (let i = 0; i < 3; i++) { const x = (i * 90 + t / 60) % 290 - 20, y = 96 + i * 12 + Math.sin(t / 800 + i * 2) * 6; c.globalAlpha = .8; EL(c, x, y, 5, 4, ['#ff9ae8', '#9ae8ff', '#e8ff9a'][i]); R(c, x - 2, y - 2, 2, 1, '#ffffff'); for (let k = -3; k <= 3; k += 2) R(c, x + k, y + 4 + Math.sin(t / 200 + k) * 1.5, 1, 4, ['#ff9ae8', '#9ae8ff', '#e8ff9a'][i]); c.globalAlpha = 1; }
    /* drifting spores */
    for (let i = 0; i < 20; i++) { const ph = ((t / 8000) + i / 20) % 1; c.globalAlpha = Math.sin(ph * Math.PI) * .8; R(c, (i * 47 + Math.sin(t / 1000 + i) * 10) % W2, 220 - ph * 150, 1, 1, ['#ff9ae8', '#c8fff0', '#ffe48a'][i % 3]); c.globalAlpha = 1; }
  };

  /* ====================== STARSHIP BRIDGE ====================== */
  B.ship6 = function (c, E, T, rnd, P) {
    const night = E.night, wall = night ? '#2a2236' : '#5a6478', wallD = night ? '#1a1424' : '#3a4256', wallL = night ? '#3a3448' : '#7a8498', trim = night ? '#8a2a3a' : '#2ac8e8';
    R(c, 0, 0, W2, H2, wall);
    /* hull panels with rivets */
    for (let y = 0; y < 170; y += 22) for (let x = (y / 22) % 2 ? -16 : 0; x < W2; x += 32) { R(c, x, y, 31, 21, wallL); R(c, x + 1, y + 1, 30, 19, wall); R(c, x + 1, y + 19, 30, 1, wallD); for (const [a, b] of [[3, 3], [27, 3], [3, 17], [27, 17]]) R(c, x + a, y + b, 1, 1, wallD); }
    /* ceiling + light strips */
    R(c, 0, 0, W2, 10, wallD); for (let x = 8; x < W2; x += 40) R(c, x, 8, 24, 2, night ? '#ff5a6a' : '#e8fbff');
    /* the big viewport */
    const vx = 40, vy = 20, vw = 176, vh = 88; P.view = [vx, vy, vw, vh];
    R(c, vx - 6, vy - 6, vw + 12, vh + 12, wallD); R(c, vx - 4, vy - 4, vw + 8, vh + 8, '#8a94a8'); R(c, vx, vy, vw, vh, '#02030e');
    for (let i = 0; i < 70; i++) R(c, vx + rnd() * vw, vy + rnd() * vh, 1, 1, rnd() < .3 ? '#b8d0ff' : '#ffffff');
    DC(c, vx + 140, vy + 66, 20, '#3a7ad8'); DC(c, vx + 138, vy + 64, 18, '#5a9aff'); EL(c, vx + 134, vy + 58, 7, 3, '#ffffff'); EL(c, vx + 145, vy + 70, 6, 2, '#ffffff');
    R(c, vx - 4, vy + vh / 2 - 1, vw + 8, 3, '#8a94a8'); R(c, vx + vw / 2 - 1, vy - 4, 3, vh + 8, '#8a94a8');
    /* floor */
    for (let y = 168; y < H2; y++) R(c, 0, y, W2, 1, W.hexMix(night ? '#1a1824' : '#3a3e4a', night ? '#0e0c16' : '#22262e', (y - 168) / 60));
    for (let x = -60; x < W2 + 60; x += 20) LN(c, 128 + (x - 128) * .4, 168, x, H2, night ? '#2a2836' : '#4a4e5a');
    for (let y = 172; y < H2; y += 9 + (y - 168) * .25) R(c, 0, y, W2, 1, night ? '#2a2836' : '#4a4e5a');
    R(c, 0, 166, W2, 3, trim); R(c, 0, 166, W2, 1, '#ffffff');
    /* consoles */
    const consl = (x, w) => {
      R(c, x, 140, w, 28, '#2a2e3a'); R(c, x, 140, w, 2, '#6a7488'); for (let k = 0; k < w; k += 2) R(c, x + k, 150, 1, 1, '#1a1e28');
      R(c, x + 3, 132, w - 6, 10, '#3a3e4a'); R(c, x + 4, 133, w - 8, 8, '#0a1a2a');
    };
    consl(6, 50); consl(200, 50);
    P.screens = [[10, 133, 42, 8], [204, 133, 42, 8]];
    P.btns = []; for (const x0 of [10, 204]) for (let k = 0; k < 10; k++) P.btns.push([x0 + 2 + k * 4, 145 + (k % 2) * 5]);
    /* captain's chair */
    const cx = 128; R(c, cx - 12, 152, 24, 14, '#8a2a3a'); R(c, cx - 12, 152, 24, 2, '#b84a5a'); R(c, cx - 10, 128, 20, 26, '#a83a4a'); R(c, cx - 10, 128, 20, 2, '#d85a6a'); R(c, cx - 16, 148, 5, 6, '#4a4e5a'); R(c, cx + 11, 148, 5, 6, '#4a4e5a'); R(c, cx - 2, 166, 4, 6, '#4a4e5a'); R(c, cx - 8, 172, 16, 2, '#4a4e5a');
    R(c, cx + 12, 146, 3, 2, '#ffd84a'); R(c, cx - 15, 146, 3, 2, '#4aff7a');
    /* hologram table */
    P.holo = [56, 196]; R(c, 44, 196, 24, 6, '#4a4e5a'); R(c, 44, 196, 24, 1, '#8a94a8'); R(c, 52, 202, 8, 14, '#3a3e4a'); EL(c, 56, 196, 12, 2, '#2ac8e8');
    /* side door */
    R(c, 226, 172, 26, 4, '#2a2e3a'); for (const y of [176]) R(c, 230, y, 18, 22, '#3a3e4a'); 
    /* pipes */
    R(c, 0, 116, 6, 50, '#7a8498'); R(c, 250, 116, 6, 50, '#7a8498'); for (let y = 120; y < 166; y += 10) { R(c, 0, y, 7, 2, '#5a6478'); R(c, 249, y, 7, 2, '#5a6478'); }
  };
  ANIM.ship6 = function (c, E, t, X, P) {
    /* stars streaking past the viewport (warp speed now and then) */
    if (P.view) {
      const [vx, vy, vw, vh] = P.view, warp = Math.floor(t / 9000) % 3 === 1, cx = vx + vw / 2, cy = vy + vh / 2;
      c.save(); c.beginPath(); c.rect(vx, vy, vw, vh); c.clip();
      for (let i = 0; i < 40; i++) {
        const a = i * 2.39996, ph = ((t / (warp ? 600 : 4000)) + i / 40) % 1, r = ph * ph * 120, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .55;
        if (warp) LN(c, x, y, x - Math.cos(a) * (6 + ph * 14), y - Math.sin(a) * (3 + ph * 7), '#c8e0ff'); else R(c, x, y, ph > .6 ? 2 : 1, 1, '#ffffff');
      }
      if (warp) { c.globalAlpha = .12; R(c, vx, vy, vw, vh, '#6a9aff'); c.globalAlpha = 1; }
      c.restore();
      R(c, vx - 4, vy + vh / 2 - 1, vw + 8, 3, '#8a94a8'); R(c, vx + vw / 2 - 1, vy - 4, 3, vh + 8, '#8a94a8');
    }
    /* console screens scroll data */
    (P.screens || []).forEach((s, i) => { for (let k = 0; k < 5; k++) { const w = 4 + ((Math.floor(t / 300) + k * 7 + i * 3) % 9) * 3; R(c, s[0] + 1, s[1] + 1 + k * 1.4, Math.min(w, s[2] - 2), 1, k % 2 ? '#2ac8e8' : '#4aff7a'); } });
    (P.btns || []).forEach((b, i) => { const on = Math.sin(t / 300 + i * 1.7) > .2; R(c, b[0], b[1], 2, 2, on ? ['#ff4a5a', '#ffd84a', '#4aff7a', '#2ac8e8'][i % 4] : '#1a1e28'); });
    /* hologram of a spinning planet */
    if (P.holo) { const [hx, hy] = P.holo, a = t / 600; c.globalAlpha = .55 + .15 * Math.sin(t / 200); for (let j = 0; j < 24; j++) R(c, hx - 7 + j * .1, hy - 24 + j, 14 - j * .2, 1, 'rgba(42,200,232,.15)'); DC(c, hx, hy - 14, 7, '#2ac8e8'); for (let k = 0; k < 3; k++) { const w = Math.abs(Math.cos(a + k)) * 7; R(c, hx - w, hy - 18 + k * 4, w * 2, 1, '#c8fbff'); } R(c, hx - .5, hy - 21, 1, 14, '#c8fbff'); c.globalAlpha = 1; }
    /* little helper drone */
    const dx = 160 + Math.sin(t / 1800) * 50, dy = 120 + Math.sin(t / 500) * 4; EL(c, dx, dy, 5, 4, '#c8ccd8'); R(c, dx - 2, dy - 1, 4, 2, '#1a2a4a'); R(c, dx - 1, dy - 1, 1, 1, Math.floor(t / 600) % 4 ? '#4aff7a' : '#1a2a4a'); R(c, dx - 6, dy - 5, 12, 1, '#8a94a8'); c.globalAlpha = .3; R(c, dx - 3, dy + 4, 6, 2 + Math.random() * 2, '#2ac8e8'); c.globalAlpha = 1;
    /* red alert pulse at night */
    if (E.night) { c.globalAlpha = .06 + .04 * Math.sin(t / 400); R(c, 0, 0, W2, H2, '#ff2a3a'); c.globalAlpha = 1; }
  };

  /* ====================== HAUNTED MANOR ====================== */
  B.haunt6 = function (c, E, T, rnd, P) {
    const paper = '#3a2a4a', paperD = '#2a1e36', paperL = '#4a3a5a';
    R(c, 0, 0, W2, H2, paper);
    for (let x = 0; x < W2; x += 12) { R(c, x, 0, 6, 150, paperD); for (let y = 6 + (x % 24 ? 10 : 0); y < 150; y += 20) { DC(c, x + 9, y, 2, paperL); R(c, x + 8, y + 3, 2, 3, paperL); } }
    /* ceiling beam + crown molding */
    R(c, 0, 0, W2, 8, '#2a1a14'); R(c, 0, 8, W2, 2, '#5a3a2a');
    /* tall window with the real sky outside (always a little stormy) */
    const wx = 100, wy = 24, ww = 56, wh = 80; P.win = [wx, wy, ww, wh];
    R(c, wx - 5, wy - 8, ww + 10, wh + 14, '#3a2418'); EL(c, wx + ww / 2, wy, ww / 2 + 5, 14, '#3a2418');
    for (let y = wy - 12; y < wy + wh; y++) R(c, wx, y, ww, 1, W.hexMix(E.night ? '#0a0a24' : '#4a5a7a', E.night ? '#1a1a3a' : '#2a3a5a', (y - wy + 12) / (wh + 12)));
    EL(c, wx + ww / 2, wy, ww / 2, 12, E.night ? '#0a0a24' : '#4a5a7a');
    DC(c, wx + 40, wy + 6, 7, E.night ? '#e8e8c8' : '#c8c8b8'); DC(c, wx + 43, wy + 4, 6, E.night ? '#0a0a24' : '#4a5a7a');
    for (let x = wx; x < wx + ww; x++) { const h = 10 + 6 * Math.sin(x * .2); R(c, x, wy + wh - h, 1, h, '#0a0a12'); }
    R(c, wx + 8, wy + wh - 24, 2, 14, '#0a0a12'); LN(c, wx + 9, wy + wh - 22, wx + 3, wy + wh - 30, '#0a0a12'); LN(c, wx + 9, wy + wh - 20, wx + 16, wy + wh - 28, '#0a0a12');
    R(c, wx + ww / 2 - 1, wy - 12, 2, wh + 12, '#3a2418'); R(c, wx, wy + wh / 2, ww, 2, '#3a2418');
    R(c, wx - 8, wy + wh + 4, ww + 16, 4, '#4a3020');
    /* torn curtains */
    for (const s of [-1, 1]) { const cx = s < 0 ? wx - 10 : wx + ww + 2; for (let y = wy - 14; y < wy + wh + 10; y++) { const w = 8 + Math.sin(y * .2) * 2; R(c, cx, y, w, 1, y % 6 < 2 ? '#5a1a2a' : '#7a2a3a'); } for (let k = 0; k < 4; k++) R(c, cx + k * 2, wy + wh + 10 + (k % 2) * 3, 1, 3, '#5a1a2a'); }
    /* portraits (eyes animated) */
    P.portraits = [];
    const portrait = (x, y, w, h, face) => {
      R(c, x - 3, y - 3, w + 6, h + 6, '#a8803e'); R(c, x - 2, y - 2, w + 4, h + 4, '#7a5a28'); R(c, x, y, w, h, '#2a1a14');
      DC(c, x + w / 2, y + h * .42, w * .28, face); R(c, x + w * .2, y + h * .68, w * .6, h * .32, '#3a2a5a'); R(c, x + w * .42, y + h * .66, w * .16, 3, face);
      R(c, x + w * .24, y + h * .15, w * .52, h * .12, '#1a1010');
      P.portraits.push([x + w / 2, y + h * .4, w * .1]);
    };
    portrait(26, 30, 26, 34, '#c8b8a0'); portrait(204, 28, 28, 38, '#b8c8b0');
    /* grandfather clock */
    const gx = 70, gy = 102; R(c, gx - 8, gy, 16, 68, '#4a2a18'); R(c, gx - 9, gy - 4, 18, 6, '#5a3420'); DC(c, gx, gy + 12, 6, '#e8e0c8'); DC(c, gx, gy + 12, 5, '#f4ecd8');
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; R(c, gx + Math.cos(a) * 4, gy + 12 + Math.sin(a) * 4, 1, 1, '#3a2a1a'); }
    R(c, gx - 5, gy + 24, 10, 36, '#2a1810'); P.clock = [gx, gy];
    /* staircase on the right */
    for (let k = 0; k < 8; k++) { const sx = 186 + k * 9, sy = 168 - k * 7; R(c, sx, sy, W2 - sx, 7, '#4a2a18'); R(c, sx, sy, W2 - sx, 2, '#6a4028'); }
    for (let k = 0; k < 8; k++) R(c, 188 + k * 9, 140 - k * 7, 2, 28, '#3a2010'); LN(c, 186, 136, 256, 82, '#5a3420', 2);
    /* wainscoting + floorboards */
    R(c, 0, 150, W2, 20, '#3a2418'); for (let x = 0; x < W2; x += 22) { R(c, x + 2, 153, 18, 14, '#4a3020'); R(c, x + 2, 153, 18, 1, '#5a3a28'); } R(c, 0, 150, W2, 2, '#5a3a28');
    for (let y = 170; y < H2; y++) R(c, 0, y, W2, 1, W.hexMix('#4a3020', '#2a1810', (y - 170) / 58));
    for (let y = 174; y < H2; y += 7) R(c, 0, y, W2, 1, '#2a1810'); for (let k = 0; k < 40; k++) R(c, rnd() * W2, 172 + Math.floor(rnd() * 8) * 7, 1, 6, '#2a1810');
    /* faded rug */
    EL(c, 120, 204, 70, 14, '#5a1a2a'); EL(c, 120, 204, 64, 11, '#7a2a3a'); EL(c, 120, 204, 50, 7, '#5a1a2a'); EL(c, 120, 204, 40, 5, '#8a3a2a');
    /* covered armchair */
    const ax = 30, ay = 196; EL(c, ax, ay, 16, 18, '#d8d4e0'); EL(c, ax - 2, ay - 4, 12, 12, '#e8e4f0'); R(c, ax - 16, ay + 8, 32, 8, '#c8c4d0'); for (let k = -14; k < 16; k += 5) R(c, ax + k, ay + 14, 2, 3, '#c8c4d0');
    /* cobwebs */
    const web = (x, y, s) => { for (let k = 0; k < 5; k++) LN(c, x, y, x + s * Math.cos(k * .39), y + Math.abs(s) * Math.sin(k * .39), 'rgba(220,220,230,.5)'); for (let r = 6; r < Math.abs(s); r += 6) for (let k = 0; k < 4; k++) LN(c, x + Math.sign(s) * r * Math.cos(k * .39), y + r * Math.sin(k * .39), x + Math.sign(s) * r * Math.cos((k + 1) * .39), y + r * Math.sin((k + 1) * .39), 'rgba(220,220,230,.45)'); };
    web(0, 10, 26); web(255, 10, -26);
    /* side table with candles */
    R(c, 222, 156, 26, 3, '#5a3420'); R(c, 226, 159, 3, 16, '#4a2a18'); R(c, 241, 159, 3, 16, '#4a2a18');
    P.candles = [[228, 156], [236, 156], [244, 156]]; P.candles.forEach((k, i) => R(c, k[0] - 1, k[1] - 6 - i, 3, 6 + i, '#f0e8d0'));
    P.chand = [128, 10];
  };
  ANIM.haunt6 = function (c, E, t, X, P) {
    /* lightning in the window */
    if (P.win) { const [wx, wy, ww, wh] = P.win, ph = (t % 8000) / 8000; if (ph < .04 || (ph > .06 && ph < .08)) { c.globalAlpha = .6; R(c, wx, wy - 12, ww, wh + 12, '#e8f0ff'); c.globalAlpha = 1; LN(c, wx + 20, wy - 10, wx + 26, wy + 10, '#ffffff'); LN(c, wx + 26, wy + 10, wx + 18, wy + 26, '#ffffff'); } for (let i = 0; i < 10; i++) { const x = wx + (i * 7 + t / 20) % ww, y = wy - 10 + ((i * 13 + t / 6) % (wh + 10)); c.globalAlpha = .4; R(c, x, y, 1, 3, '#a8b8e0'); c.globalAlpha = 1; } }
    /* swinging chandelier with flickering candles */
    if (P.chand) { const [cx, cy] = P.chand, sw = Math.sin(t / 1200) * 4, bx = cx + sw, by = cy + 30; LN(c, cx, cy, bx, by - 6, '#3a2a1a'); EL(c, bx, by, 18, 3, '#a8803e'); EL(c, bx, by - 1, 16, 1.5, '#d8b050'); for (let k = -2; k <= 2; k++) { const x = bx + k * 7; R(c, x - 1, by - 6, 2, 5, '#f0e8d0'); const f = Math.floor(t / 80 + k) % 3; R(c, x - 1, by - 9 + f * .4, 2, 3, '#ffb030'); R(c, x - .5, by - 10 + f * .4, 1, 2, '#fff4a0'); } c.globalAlpha = .12 + .03 * Math.sin(t / 90); DC(c, bx, by, 40, '#ffb050'); c.globalAlpha = 1; for (let k = 0; k < 4; k++) R(c, bx - 12 + k * 8, by + 3 + (k % 2) * 2, 1, 3, '#e8f0ff'); }
    (P.candles || []).forEach((k, i) => { const f = Math.floor(t / 90 + i * 2) % 3; R(c, k[0] - 1, k[1] - 9 - i + f * .4, 3, 3, '#ffb030'); R(c, k[0], k[1] - 10 - i + f * .4, 1, 2, '#fff4a0'); c.globalAlpha = .14; DC(c, k[0], k[1] - 8 - i, 10, '#ffb050'); c.globalAlpha = 1; });
    /* portrait eyes follow… something */
    (P.portraits || []).forEach((p, i) => { const look = Math.round(Math.sin(t / 1500 + i * 2) * 1.5), creepy = Math.floor(t / 4000 + i) % 5 === 0; R(c, p[0] - 5 + look, p[1], 2, 2, creepy ? '#ff3a3a' : '#1a1010'); R(c, p[0] + 3 + look, p[1], 2, 2, creepy ? '#ff3a3a' : '#1a1010'); });
    /* clock pendulum */
    if (P.clock) { const [gx, gy] = P.clock, a = Math.sin(t / 500) * .4, px = gx + Math.sin(a) * 26, py = gy + 26 + Math.cos(a) * 26; LN(c, gx, gy + 26, px, py, '#d8b050'); DC(c, px, py, 3, '#d8b050'); }
    /* a ghost drifts across now and then */
    const ph = (t % 14000) / 14000; if (ph < .35) { const k = ph / .35, x = -20 + k * 300, y = 120 + Math.sin(k * 12) * 6; c.globalAlpha = Math.sin(k * Math.PI) * .7; DC(c, x, y, 8, '#eef2ff'); R(c, x - 8, y, 16, 8, '#eef2ff'); for (let j = 0; j < 4; j++) R(c, x - 8 + j * 4, y + 8, 3, 2 + (Math.floor(t / 150) + j) % 2, '#eef2ff'); R(c, x - 3, y - 2, 2, 3, '#1a1630'); R(c, x + 2, y - 2, 2, 3, '#1a1630'); EL(c, x, y + 3, 1.5, 2, '#1a1630'); c.globalAlpha = 1; }
    /* bats fluttering near the ceiling */
    for (let i = 0; i < 2; i++) { const x = (i * 140 + t / 30) % 300 - 20, y = 20 + i * 10 + Math.sin(t / 300 + i) * 5, f = Math.floor(t / 100 + i) % 2; R(c, x, y, 2, 2, '#1a1424'); R(c, x - 3, y - f, 3, 1, '#1a1424'); R(c, x + 2, y - f, 3, 1, '#1a1424'); }
    /* dust motes in the candlelight */
    for (let i = 0; i < 10; i++) { const p2 = ((t / 9000) + i / 10) % 1; c.globalAlpha = Math.sin(p2 * Math.PI) * .5; R(c, 60 + (i * 31) % 140 + Math.sin(t / 900 + i) * 6, 160 - p2 * 90, 1, 1, '#ffe8b0'); c.globalAlpha = 1; }
    /* creepy dim corners */
    c.globalAlpha = E.night ? .25 : .12; R(c, 0, 0, 20, H2, '#000'); R(c, W2 - 20, 0, 20, H2, '#000'); c.globalAlpha = 1;
  };

  /* ---------- no rain/snow inside the ship, the manor, or on the airless Moon ---------- */
  const calm = env => Object.assign({}, env, { kind: 'clear', wet: false, snow: false });
  const curScene = () => { try { return W.landscapeFor(W.G); } catch (e) { return null; } };
  const inside = id => W.NO_WEATHER_SCENES.indexOf(id) >= 0;
  const back0 = W.drawSceneBack;
  W.drawSceneBack = function (ctx, env, t, state) { const id = state && state.landscape; if (id && inside(id) && env) env = calm(env); return back0.call(this, ctx, env, t, state); };
  const front0 = W.drawSceneFront;
  W.drawSceneFront = function (ctx, env, t, state) { if (env && inside(curScene())) env = calm(env); return front0.call(this, ctx, env, t, state); };
  if (W.renderSceneThumb) { const th0 = W.renderSceneThumb; W.renderSceneThumb = function (cv, id, env) { if (inside(id) && env) env = calm(env); return th0.call(this, cv, id, env); }; }
  if (W.Anim) {
    if (W.Anim.pickNext) { const pn0 = W.Anim.pickNext; W.Anim.pickNext = function (G, env, now) { if (env && inside(curScene())) env = calm(env); return pn0.call(this, G, env, now); }; }
    if (W.Anim.sayContext) { const sc0 = W.Anim.sayContext; W.Anim.sayContext = function (G, env) { if (env && inside(curScene())) env = calm(env); return sc0.call(this, G, env); }; }
  }
})();
