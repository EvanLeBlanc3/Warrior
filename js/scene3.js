/* Warrior — even more landscapes (v3.3): Market Village, Maplewood Lake, Crystal Grotto, Mushroom Grove.
   Hand-drawn pixel art (code-painted, no photos or AI images). Every one reacts to rain, snow, fog, storms,
   heat, cold, dusk and night. Uses the shared helpers from scene.js. Loads after scene2.js. */
(function () {
  'use strict';
  W.LANDSCAPES.push(
    { id: 'village', name: 'Market Village', icon: '🏘️', desc: 'Timber houses, a market stall and a well.' },
    { id: 'autumn', name: 'Maplewood Lake', icon: '🍁', desc: 'Red maples, a quiet lake and a little dock.' },
    { id: 'grotto', name: 'Crystal Grotto', icon: '💎', desc: 'Glowing crystals, a mine cart and a cave.' },
    { id: 'mushroom', name: 'Mushroom Grove', icon: '🍄', desc: 'Giant mushrooms, tiny houses and spores.' }
  );
  SKY_TWEAK.village = ['#ffe8c0', .1]; SKY_TWEAK.autumn = ['#ffc890', .2]; SKY_TWEAK.grotto = ['#9a8ac8', .28]; SKY_TWEAK.mushroom = ['#e0b0ff', .22];
  const R = fr, EL = ellipse, DC = disc;
  const line = (c, x0, y0, x1, y1, col, th = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) R(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, th, th, col); };
  const tri = (c, cx, top, w, h, col) => { for (let j = 0; j < h; j++) { const ww = w * (j + 1) / h; R(c, cx - ww / 2, top + j, ww, 1, col); } };

  /* ====================== MARKET VILLAGE ====================== */
  function house(c, T, E, x, yb, w, h, roofCol, wallCol, lit, rnd, opt) {
    opt = opt || {};
    const snow = E.snow, beam = T('#5a3a22'), beamL = T('#7a5232'), wall = T(wallCol), wallD = T(W.shade(wallCol, -.15)), rf = T(roofCol), rfD = T(W.shade(roofCol, -.3)), rfL = T(W.shade(roofCol, .25));
    /* stone foundation */
    R(c, x - 1, yb - 5, w + 2, 5, T('#8a8494')); for (let k = 0; k < w; k += 5) { R(c, x + k, yb - 5, 1, 5, T('#6a6474')); R(c, x + k + 2, yb - 3, 4, 1, T('#6a6474')); } R(c, x - 1, yb - 5, w + 2, 1, T('#aaa4b4'));
    /* plaster wall with timber frame */
    R(c, x, yb - h, w, h - 5, wall); R(c, x + w - 3, yb - h, 3, h - 5, wallD);
    R(c, x, yb - h, w, 2, beam); R(c, x, yb - 7, w, 2, beam); R(c, x, yb - h, 2, h - 5, beam); R(c, x + w - 2, yb - h, 2, h - 5, beam); R(c, x, yb - h, w, .8, beamL);
    const mid = Math.round(yb - h / 2 - 3); R(c, x, mid, w, 2, beam);
    for (let k = 1; k < 3; k++) { const bx = x + Math.round(w * k / 3); R(c, bx - 1, yb - h, 2, h - 5, beam); }
    line(c, x + 2, mid, x + w / 3, yb - h + 2, beam, 1.2); line(c, x + w - 2, mid, x + w * 2 / 3, yb - h + 2, beam, 1.2);
    /* windows with shutters and flower boxes */
    const win = (wx, wy) => {
      R(c, wx - 1, wy - 1, 9, 10, beam); R(c, wx, wy, 7, 8, lit ? '#ffd46a' : T('#3a4a6a')); if (!lit) { R(c, wx, wy, 3, 3, T('#6a8ab8')); } else R(c, wx + 1, wy + 1, 2, 2, '#fff2b0');
      R(c, wx + 3, wy, 1, 8, beam); R(c, wx, wy + 4, 7, 1, beam);
      R(c, wx - 4, wy, 3, 8, T('#3a6a8a')); R(c, wx + 8, wy, 3, 8, T('#3a6a8a')); R(c, wx - 4, wy, 1, 8, T('#5a8aaa')); R(c, wx + 8, wy, 1, 8, T('#5a8aaa'));
      R(c, wx - 1, wy + 9, 9, 2, T('#7a4a2a'));
      if (!snow && !E.cold) for (let k = 0; k < 4; k++) { R(c, wx + k * 2, wy + 7.5, 1.5, 1.5, T(['#ff5a7a', '#ffe45e', '#ff9ac8', '#ffffff'][k])); R(c, wx + k * 2, wy + 9, 1, 1, T('#3a8a38')); }
      else if (snow) R(c, wx - 1, wy + 8.5, 9, 1, '#f6faff');
    };
    win(x + 6, mid - 13 + (h > 40 ? 0 : 3)); if (w > 34) win(x + w - 15, mid - 13 + (h > 40 ? 0 : 3));
    if (opt.door !== false) { const dx = x + Math.round(w / 2) - 5; R(c, dx - 1, yb - 19, 12, 14, beam); R(c, dx, yb - 18, 10, 13, T('#6a3a1e')); for (let k = 2; k < 10; k += 3) R(c, dx + k, yb - 18, 1, 13, T('#4a2812')); R(c, dx + 7, yb - 12, 1.5, 1.5, '#e0b84a'); EL(c, dx + 5, yb - 18, 5, 2, beam); }
    else win(x + Math.round(w / 2) - 3, yb - 19);
    /* steep roof with tiles */
    const rh = opt.rh || Math.round(w * .55), ov = 4;
    for (let j = 0; j < rh; j++) { const ww = (w + ov * 2) * (j + 1) / rh, x0 = x + w / 2 - ww / 2, y = yb - h - rh + j; R(c, x0, y, ww, 1, j % 4 === 3 ? rfD : rf); if (j % 4 === 1) for (let k = (j % 8 === 1 ? 0 : 3); k < ww; k += 6) R(c, x0 + k, y, 1, 3, rfD); R(c, x0, y, 1.5, 1, rfL); R(c, x0 + ww - 2, y, 2, 1, rfD); }
    if (snow) for (let j = 0; j < rh; j++) { const ww = (w + ov * 2) * (j + 1) / rh, x0 = x + w / 2 - ww / 2, y = yb - h - rh + j; R(c, x0, y, ww * (j < 3 ? 1 : .45), 1, j % 3 === 2 ? '#dde8f4' : '#f6faff'); }
    if (snow) R(c, x - ov, yb - h - 1, w + ov * 2, 2, '#f6faff');
    /* chimney */
    const chx = x + Math.round(w * .7), chy = yb - h - Math.round(rh * .55);
    R(c, chx, chy - 10, 6, 12, T('#8a5a4a')); R(c, chx, chy - 10, 6, 1, T('#aa7a6a')); R(c, chx - 1, chy - 12, 8, 2, T('#6a4a3a')); for (let j = 0; j < 10; j += 3) R(c, chx, chy - 9 + j, 6, .8, T('#6a3a2a')); if (snow) R(c, chx - 1, chy - 13, 8, 1.5, '#f6faff');
    return { chimney: [chx + 3, chy - 13], top: yb - h - rh };
  }
  function lampPost(c, T, x, yb, lit) {
    R(c, x - 1, yb - 30, 2, 30, T('#2a2a3a')); R(c, x - 3, yb - 2, 6, 2, T('#2a2a3a')); R(c, x - 4, yb - 33, 8, 2, T('#2a2a3a'));
    R(c, x - 3, yb - 39, 6, 6, lit ? '#ffe08a' : T('#8a9ab0')); R(c, x - 3, yb - 39, 6, 1, T('#2a2a3a')); R(c, x - 1, yb - 39, 2, 6, lit ? '#fff4c0' : T('#aabacc')); R(c, x - 4, yb - 41, 8, 2, T('#2a2a3a')); R(c, x - 1, yb - 43, 2, 2, T('#2a2a3a'));
  }
  B.village = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night || E.dusk || E.kind === 'storm';
    ridge(c, T, HZ + 2, 54, 2.1, '#8aa0c8', .62, { peaky: true, snow: snow || E.cold, snowLine: .55 });
    ridge(c, T, HZ + 6, 26, 5.2, pk(E, '#6aa060', '#a8a850', '#5a9078', '#dfe8f2'), .4, { rough: true });
    /* far church with spire + town wall */
    const cx = 196, cy = HZ + 6;
    R(c, cx - 10, cy - 26, 20, 26, T('#c8c0b0', .3)); R(c, cx + 6, cy - 26, 4, 26, T('#a8a090', .3)); tri(c, cx, cy - 64, 12, 38, T('#5a5a78', .3)); R(c, cx - .5, cy - 72, 1.5, 9, T('#d8b84a', .3)); R(c, cx - 3, cy - 69, 7, 1.5, T('#d8b84a', .3)); EL(c, cx, cy - 18, 3, 4, lit ? '#ffd46a' : T('#3a3a5a', .3));
    for (let x = 0; x < PW; x++) { R(c, x, HZ + 2, 1, 6, T('#9a94a4', .35)); if (x % 8 < 4) R(c, x, HZ, 1, 2, T('#9a94a4', .35)); }
    groundBands(c, T, HZ + 8, gcols(E, ['#7ab86a', '#68a85c', '#58984e', '#4a8842'], ['#b8b860', '#a8a850', '#989844', '#888838'], ['#6aa08a', '#5a907a', '#4a806a', '#3e705c'], SNOW_G), rnd);
    /* houses row */
    const hs = [];
    hs.push(house(c, T, E, 4, HZ + 40, 40, 34, '#b8483a', '#f0e4cc', lit, rnd, {}));
    hs.push(house(c, T, E, 52, HZ + 36, 34, 30, '#4a6a9a', '#e8dcc0', lit, rnd, { door: false }));
    hs.push(house(c, T, E, 148, HZ + 38, 44, 36, '#6a8a3a', '#f4ecd8', lit, rnd, {}));
    hs.push(house(c, T, E, 202, HZ + 42, 46, 32, '#a8402a', '#ecdcc0', lit, rnd, { door: false, rh: 22 }));
    P.chimneys = hs.map(h => h.chimney);
    /* market stall */
    const sx = 100, sy = HZ + 46;
    R(c, sx - 2, sy - 30, 2, 30, T('#6a4a28')); R(c, sx + 38, sy - 30, 2, 30, T('#6a4a28'));
    R(c, sx - 4, sy - 12, 48, 4, T('#8a5a30')); R(c, sx - 4, sy - 12, 48, 1, T('#b07a44')); R(c, sx - 2, sy - 8, 44, 8, T('#7a4a28')); for (let k = 0; k < 44; k += 6) R(c, sx - 2 + k, sy - 8, 1, 8, T('#5a3418'));
    /* goods */
    for (let k = 0; k < 7; k++) { DC(c, sx + 2 + k * 5, sy - 14, 2, T(['#e03a2a', '#ffb02a', '#7ac83a', '#e03a2a', '#ffd84a', '#c04fd8', '#ff8a2a'][k])); R(c, sx + 1 + k * 5, sy - 15, 1, 1, '#fff'); }
    R(c, sx + 30, sy - 20, 8, 7, T('#c8a060')); R(c, sx + 30, sy - 20, 8, 1, T('#e8c890')); EL(c, sx + 34, sy - 20, 3, 1.5, T('#fff0c8'));
    P.awning = { x: sx - 6, y: sy - 32, w: 52 };
    /* cobblestone plaza (path) */
    pathBand(c, T, rnd, snow ? ['#dfe6ef', '#c4d0e0', '#a8b8cc'] : E.wet ? ['#8a8494', '#6a6474', '#545060'] : ['#b8b0a4', '#968e82', '#7a7266'], { y0: 178, y1: 214 });
    for (let y = 180; y < 213; y += 4) for (let x = ((y / 4) % 2) * 4; x < PW; x += 8) { EL(c, x + 3, y + 1.5, 3, 1.4, T(snow ? '#e8eef6' : E.wet ? '#9a94a4' : '#c8c0b4')); R(c, x + 1, y + 2.5, 5, .8, T(snow ? '#c0ccdc' : '#7a7266')); }
    lampPost(c, T, 92, 186, lit); lampPost(c, T, 176, 184, lit); P.lamps = [[92, 150], [176, 148]];
    /* well */
    const wx = 226, wy = 214;
    EL(c, wx, wy - 2, 13, 4, T('#6a6474')); R(c, wx - 13, wy - 12, 26, 10, T('#9a94a4')); for (let j = 0; j < 10; j += 3) for (let k = (j % 6 ? 0 : 3); k < 26; k += 6) { R(c, wx - 13 + k, wy - 12 + j, 1, 3, T('#7a7484')); } R(c, wx - 13, wy - 12, 26, 1, T('#bab4c4')); R(c, wx - 13, wy - 12, 26, 3, T('#9a94a4')); EL(c, wx, wy - 12, 12, 3, T('#3a3448')); EL(c, wx, wy - 12, 9, 2, E.cold || snow ? T('#bfe6f6') : T('#2a5a7a'));
    R(c, wx - 12, wy - 32, 2, 20, T('#6a4a28')); R(c, wx + 10, wy - 32, 2, 20, T('#6a4a28')); tri(c, wx, wy - 42, 32, 10, T('#8a3a2a')); R(c, wx - 10, wy - 28, 20, 1.5, T('#4a3020')); R(c, wx - 1, wy - 27, 1, 8, T('#c8b890')); R(c, wx - 3, wy - 20, 5, 4, T('#7a5a34'));
    if (snow) { tri(c, wx, wy - 43, 30, 4, '#f6faff'); EL(c, wx, wy - 13, 12, 1.5, '#f6faff'); }

    /* barrels, crates, flowers */
    for (const bx of [8, 20]) { R(c, bx, 212, 11, 14, T('#8a5a2e')); for (const j of [2, 7, 12]) R(c, bx, 212 + j, 11, 1.2, T('#3a3440')); R(c, bx, 212, 11, 1, T('#b88a52')); R(c, bx + 8, 212, 3, 14, T('#6a4220')); if (snow) EL(c, bx + 5.5, 211.5, 5.5, 1.4, '#f6faff'); }
    bush(c, T, 40, 226, 24, E.hot ? '#9aa23a' : '#3a9a48', 0, snow ? null : ['#ff6a8a', '#ffe45e', '#ffffff']);
    if (!snow) blades(c, T, rnd, HZ + 44, 178, 90, ['#3a8a38', '#5cb554', '#8ad870']);
    else stipple(c, T, rnd, HZ + 44, 226, 60, '#ffffff', 0, 1);
  };
  ANIM.village = function (c, E, t, X, P) {
    /* chimney smoke */
    (P.chimneys || []).forEach((ch, ci) => { for (let i = 0; i < 6; i++) { const ph = ((t / (2200 + ci * 300)) + i / 6) % 1, wind = E.kind === 'storm' ? 30 : E.wet ? 16 : 10; c.globalAlpha = (1 - ph) * (E.hot ? .25 : .55); DC(c, ch[0] + ph * wind + Math.sin(ph * 6 + i + ci) * 2, ch[1] - ph * 34, 1.5 + ph * 4, E.night ? '#6a7090' : '#e4e8f0'); } c.globalAlpha = 1; });
    /* market awning (flaps in the wind) */
    if (P.awning) { const a = P.awning, gust = E.kind === 'storm' ? 2.4 : E.wet ? 1.4 : .8; for (let k = 0; k < a.w; k += 2) { const col = Math.floor(k / 6) % 2 ? '#f4f0e8' : '#d83a3a', drop = 6 + Math.sin(t / 260 + k * .3) * gust; R(c, a.x + k, a.y, 2, drop, E.night ? W.hexMix(col, '#0a1038', .45) : col); } R(c, a.x, a.y - 1, a.w, 1.5, E.night ? '#4a2020' : '#8a2222'); if (E.snow) R(c, a.x, a.y - 2, a.w, 1.5, '#f6faff'); }
    /* bunting across the plaza */
    for (let k = 0; k < 24; k++) { const x = 46 + k * 4.4, sag = Math.sin(k / 23 * Math.PI) * 10, y = 112 + sag + Math.sin(t / 400 + k) * (E.kind === 'storm' ? 1.5 : .5), col = ['#ff5a7a', '#ffd84a', '#4aa8ff', '#4cd37b', '#b46bff'][k % 5]; R(c, x, y - .5, 4.4, .6, '#5a4a3a'); if (k % 2 === 0) tri(c, x + 2, y, 3.4, 4, E.night ? W.hexMix(col, '#0a1038', .45) : col); }
    /* street lamps glow */
    if (E.night || E.dusk || E.kind === 'storm' || E.kind === 'fog') (P.lamps || []).forEach((l, i) => { c.globalAlpha = .16 + .04 * Math.sin(t / 170 + i); DC(c, l[0], l[1], 16, '#ffd46a'); c.globalAlpha = 1; });
    /* pigeons by the well, a cat on a roof */
    if (!E.wet && !E.snow) for (let k = 0; k < 3; k++) { const peck = Math.floor(t / 700 + k * 2) % 3 === 0, px = 186 + k * 8 + Math.sin(t / 3000 + k) * 3, py = 222; R(c, px, py - 3, 4, 3, E.night ? '#5a5a6a' : '#9a9aaa'); R(c, px + (peck ? 3.5 : 3), py - (peck ? 2 : 5), 2, 2, E.night ? '#4a4a5a' : '#7a7a8a'); R(c, px + 1, py - 2.5, 2, 1, '#6a9a8a'); R(c, px + (peck ? 5.5 : 5), py - (peck ? 1.5 : 4.5), 1, .8, '#e0a040'); }
    const cat = Math.floor(t / 5000) % 2; R(c, 70, 121.0, 7, 4, '#2a2a34'); R(c, 75, 118.0, 4, 4, '#2a2a34'); R(c, 75, 117.0, 1, 1.5, '#2a2a34'); R(c, 78, 117.0, 1, 1.5, '#2a2a34'); R(c, 76, 119.5, 1, .8, E.night ? '#ffe45e' : '#9ad85a'); R(c, 78, 119.5, .8, .8, E.night ? '#ffe45e' : '#9ad85a'); line(c, 70, 123.0, 66, 119 + cat * 3, '#2a2a34', 1);
  };

  /* ====================== MAPLEWOOD LAKE ====================== */
  function maple(c, T, x, yb, s, E, rnd, pal) {
    const tr = T('#4a3020'), trL = T('#6a4a30'), trD = T('#2e1c10');
    R(c, x - 2.5 * s, yb - 28 * s, 5 * s, 28 * s, tr); R(c, x - 2.5 * s, yb - 28 * s, 1.2 * s, 28 * s, trL); R(c, x + 1.5 * s, yb - 28 * s, 1 * s, 28 * s, trD);
    line(c, x, yb - 20 * s, x - 13 * s, yb - 32 * s, tr, 2); line(c, x, yb - 22 * s, x + 14 * s, yb - 34 * s, tr, 2); line(c, x, yb - 26 * s, x + 2 * s, yb - 42 * s, tr, 1.6);
    const bare = E.snow ? .65 : E.cold ? .35 : 0;
    const blobs = [[0, -42, 13], [-13, -35, 10], [14, -36, 10], [-6, -50, 9], [8, -49, 9], [-19, -27, 7], [20, -28, 7], [0, -32, 11]];
    blobs.forEach((b, i) => { if (rnd() < bare) return; DC(c, x + b[0] * s, yb + b[1] * s, b[2] * s, T(W.shade(pal[i % pal.length], -.25))); });
    blobs.forEach((b, i) => { if (rnd() < bare) return; DC(c, x + (b[0] - .6) * s, yb + (b[1] - .8) * s, b[2] * s * .86, T(pal[i % pal.length])); });
    blobs.slice(0, 5).forEach(b => DC(c, x + (b[0] - 3) * s, yb + (b[1] - 3.5) * s, b[2] * s * .38, T(W.shade(pal[0], .35))));
    for (let i = 0; i < 40; i++) { const a = rnd() * 6.28, r = rnd() * 17 * s; R(c, x + Math.cos(a) * r, yb - 40 * s + Math.sin(a) * r * .8, 2, 1, T(pal[Math.floor(rnd() * pal.length)])); }
    if (E.snow) blobs.slice(0, 6).forEach(b => EL(c, x + b[0] * s, yb + (b[1] - b[2] * .62) * s, b[2] * s * .6, 1.6, '#f6faff'));
  }
  B.autumn = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night || E.dusk;
    ridge(c, T, HZ - 6, 70, 3.6, '#7a88b8', .64, { peaky: true, snow: true, snowLine: snow || E.cold ? .3 : .55 });
    /* far autumn hills dotted with trees */
    ridge(c, T, HZ - 2, 30, 1.4, pk(E, '#a86a3a', '#b8803a', '#7a6a5a', '#dce6f1'), .42, { rough: true });
    for (let i = 0; i < 70; i++) { const x = rnd() * PW, y = HZ - 6 - rnd() * 14; DC(c, x, y, 2 + rnd() * 2, T(['#d84a2a', '#f0a030', '#e8c040', '#a83a2a', '#6a8a3a'][i % 5], .42)); }
    /* lake */
    const lt = HZ - 2, lb = HZ + 34; P.lake = { y0: lt, y1: lb };
    for (let y = lt; y < lb; y++) { const f = (y - lt) / (lb - lt); R(c, 0, y, PW, 1, (E.cold || snow) ? T(W.hexMix('#c8e4f0', '#98c0d8', f)) : T(W.hexMix(E.wet ? '#5a7a98' : '#6aa8d0', E.wet ? '#34506a' : '#2a6a98', f))); }
    /* reflections of the far hills */
    for (let i = 0; i < 90; i++) { const x = rnd() * PW, y = lt + 2 + rnd() * 12; R(c, x, y, 2 + rnd() * 4, 1, T(['#c85a3a', '#e0a040', '#8a7aa0'][i % 3], .5)); }
    /* dock + rowboat */
    const dx = 160; for (let k = 0; k < 6; k++) { R(c, dx + k * 9, lt + 22, 2, 18, T('#4a3020')); } R(c, dx - 4, lt + 20, 56, 4, T('#8a6038')); R(c, dx - 4, lt + 20, 56, 1, T('#b88850')); for (let k = 0; k < 56; k += 5) R(c, dx - 4 + k, lt + 20, .8, 4, T('#5a3a20')); if (snow) R(c, dx - 4, lt + 19, 56, 1.5, '#f6faff');
    P.boat = { x: 120, y: lt + 22 };
    /* shore */
    for (let x = 0; x < PW; x++) { const sy = Math.round(lb + Math.sin(x * .06) * 2 + Math.sin(x * .17)); R(c, x, sy, 1, 4, T(snow ? '#e4edf7' : '#8a7a5a')); R(c, x, sy, 1, 1, T(snow ? '#ffffff' : '#b8a878')); }
    for (let i = 0; i < 12; i++) { const x = rnd() * PW; EL(c, x, lb + 2, 3 + rnd() * 3, 1.6, T('#7a7a88')); }
    groundBands(c, T, lb + 4, snow ? SNOW_G : E.hot ? ['#b8a050', '#a89040', '#988034', '#887028'] : ['#9a8a3a', '#8a7a32', '#7a6a2a', '#6a5a24'], rnd);
    /* leaf carpet */
    if (!snow) for (let i = 0; i < 340; i++) { const x = rnd() * PW, y = lb + 6 + rnd() * (PH - lb - 6); R(c, x, y, 1.5 + (rnd() < .3 ? 1 : 0), 1, T(['#d84a2a', '#f0a030', '#e8c040', '#a83a2a', '#c86a2a'][Math.floor(rnd() * 5)])); }
    else stipple(c, T, rnd, lb + 6, 226, 120, '#ffffff', 0, 1);
    pathBand(c, T, rnd, snow ? ['#dfe8f3', '#c4d3e5', '#aabcd2'] : E.wet ? ['#7a5a3a', '#5e4228', '#46301c'] : ['#b8946a', '#9a7650', '#7a5a3a'], { y0: 180, y1: 214, rocks: '#8a8478' });
    if (!snow) for (let i = 0; i < 40; i++) R(c, rnd() * PW, 184 + rnd() * 28, 2, 1, T(['#d84a2a', '#f0a030', '#e8c040'][i % 3]));
    /* big maples framing the view */
    const red = ['#d8402a', '#e8602a', '#c8302a'], gold = ['#f0b030', '#e8c040', '#d89a2a'], orange = ['#f07a2a', '#e8902a', '#d8602a'];
    maple(c, T, 20, 196, 1.45, E, rnd, red); maple(c, T, 236, 186, 1.25, E, rnd, gold); maple(c, T, 98, 158, .75, E, rnd, orange); P.mapleTops = [[20, 130], [236, 130], [98, 125]];
    /* leaf piles, pumpkins, bench */
    if (!snow) { [[64, 224, 14], [190, 228, 12]].forEach(p => { for (let k = 0; k < 60; k++) { const a = rnd() * Math.PI, r = rnd() * p[2]; R(c, p[0] + Math.cos(a) * r, p[1] - Math.sin(a) * r * .5, 2, 1.5, T(['#d84a2a', '#f0a030', '#e8c040', '#a83a2a'][k % 4])); } }); }
    else { EL(c, 64, 224, 14, 5, '#f6faff'); EL(c, 190, 228, 12, 4, '#f6faff'); }
    R(c, 150, 204, 30, 3, T('#7a5232')); R(c, 150, 204, 30, 1, T('#a87a4a')); R(c, 150, 198, 30, 2, T('#7a5232')); R(c, 152, 207, 2, 7, T('#4a3020')); R(c, 176, 207, 2, 7, T('#4a3020')); R(c, 152, 198, 2, 9, T('#4a3020')); R(c, 176, 198, 2, 9, T('#4a3020')); if (snow) R(c, 150, 203, 30, 1.5, '#f6faff');
    if (!snow) for (const pp of [[120, 224, '#e8761e'], [132, 228, '#f09a3a']]) { EL(c, pp[0], pp[1] - 3, 5, 3.6, T(W.shade(pp[2], -.3))); EL(c, pp[0] - 1, pp[1] - 3.4, 4, 3, T(pp[2])); R(c, pp[0] - .5, pp[1] - 8, 1.4, 2, T('#4a6a2a')); }
    rock(c, T, 214, 226, 20, 9, '#8a8a98', snow);
  };
  ANIM.autumn = function (c, E, t, X, P) {
    /* lake shimmer */
    if (P.lake) { const L = P.lake; for (let k = 0; k < 10; k++) { const y = L.y0 + 4 + k * 3, amp = E.kind === 'storm' ? 2 : 1; for (let x = (k * 13) % 9; x < PW; x += 9) { const w = 3 + Math.round(Math.abs(Math.sin(t / 500 + x * .1 + k)) * 3); c.fillStyle = E.night ? 'rgba(160,200,255,.22)' : 'rgba(255,255,255,.28)'; c.fillRect(Math.round(x + Math.sin(t / 700 + k) * amp), y, w, 1); } } }
    /* rowboat bobbing */
    if (P.boat) { const b = P.boat, by = b.y + Math.sin(t / 900) * 1.2, bx = b.x + Math.sin(t / 4000) * 4; R(c, bx - 12, by, 24, 3, '#8a4a2a'); R(c, bx - 10, by + 3, 20, 2, '#6a3418'); R(c, bx - 12, by, 24, 1, '#b86a3a'); R(c, bx - 4, by - 1, 1, 2, '#4a2a14'); line(c, bx - 4, by, bx + 8, by + 6, '#c8a070', 1); if (!E.night) { c.globalAlpha = .25; R(c, bx - 11, by + 5, 22, 1, '#ffffff'); c.globalAlpha = 1; } }
    /* ducks */
    if (!E.snow && !(E.cold && !E.wet)) for (let k = 0; k < 3; k++) { const ph = ((t / 26000) + k * .12) % 1, x = 260 - ph * 300, y = (P.lake ? P.lake.y0 : 134) + 14 + k * 3 + Math.sin(t / 600 + k) * .5; if (x < -10) continue; R(c, x, y, 5, 2.5, k ? '#8a6a4a' : '#7a5a3a'); R(c, x - 1, y - 2.5, 2.5, 2.5, k ? '#8a6a4a' : '#2a6a3a'); R(c, x - 2.4, y - 1.6, 1.4, .8, '#e8a020'); R(c, x + 3.5, y - .5, 1.5, 1, '#5a4030'); c.globalAlpha = .3; R(c, x + 2, y + 2.5, 8, .6, '#ffffff'); c.globalAlpha = 1; }
    /* falling leaves */
    if (!E.snow) { const n = E.kind === 'storm' ? 40 : E.wet ? 14 : 26; for (let i = 0; i < n; i++) { const sp = .018 + (i % 4) * .006, wind = E.kind === 'storm' ? .06 : .012, x = ((i * 41 + t * wind + Math.sin(t / 700 + i) * 10) % (PW + 20)) - 10, y = ((i * 29 + t * sp) % (PH + 10)) - 5, f = Math.floor(t / 180 + i) % 2, col = ['#e8502a', '#f0a030', '#e8c040', '#c83a2a'][i % 4]; R(c, x, y, f ? 2 : 1, f ? 1 : 2, E.night ? W.hexMix(col, '#0a1038', .45) : col); if (i % 3 === 0) R(c, x + 1, y + 1, 1, 1, E.night ? '#3a1810' : '#a83a1a'); } }
    /* mist over the water at dawn/dusk or fog */
    if (E.dusk || E.kind === 'fog' || E.cold) for (let i = 0; i < 3; i++) { const x = ((t / (160 + i * 40)) + i * 90) % (PW + 160) - 100; const g = c.createLinearGradient(0, 140 + i * 6, 0, 156 + i * 6); g.addColorStop(0, 'rgba(230,236,245,0)'); g.addColorStop(.5, 'rgba(230,236,245,' + (E.kind === 'fog' ? .3 : .16) + ')'); g.addColorStop(1, 'rgba(230,236,245,0)'); c.fillStyle = g; c.fillRect(Math.round(x), 140 + i * 6, 150, 16); }
    if (E.night && !E.wet) for (let i = 0; i < 14; i++) { const x = (i * 67 + Math.sin(t / 1100 + i) * 12) % PW, y = 150 + (i * 31) % 70, a = .4 + .6 * Math.sin(t / 420 + i * 1.7); if (a > .45) { c.globalAlpha = a; R(c, x, y, 1.5, 1.5, '#f4ff8a'); c.globalAlpha = 1; } }
  };

  /* ====================== CRYSTAL GROTTO ====================== */
  function crystalCluster(c, T, x, yb, s, col, P) {
    const shards = [[0, 26, 0], [-6, 18, -.35], [6, 20, .3], [-11, 11, -.6], [11, 12, .55], [-3, 14, -.15], [3, 16, .15]];
    shards.forEach(sh => {
      const h = sh[1] * s, lean = sh[2], bx = x + sh[0] * s;
      for (let j = 0; j < h; j++) { const f = j / h, w = Math.max(1, (4.5 * s) * (f < .82 ? 1 : (1 - f) / .18)), cx = bx + lean * j; R(c, cx - w / 2, yb - j, w, 1, T(col)); R(c, cx - w / 2, yb - j, Math.max(.8, w * .3), 1, T(W.shade(col, .45))); R(c, cx + w / 2 - Math.max(.8, w * .25), yb - j, Math.max(.8, w * .25), 1, T(W.shade(col, -.35))); }
      R(c, bx + lean * h * .6 - .5, yb - h * .6, 1, 1, '#ffffff');
    });
    if (P) P.push([x, yb - 14 * s, col, s]);
  }
  B.grotto = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = true;
    /* towering cliffs */
    for (let x = 0; x < PW; x++) {
      const h = 70 + 24 * Math.sin(x * .021 + 1.3) + 10 * Math.sin(x * .07) + 4 * Math.sin(x * .3), top = HZ + 10 - h;
      R(c, x, top, 1, h + 10, T('#5a4a6a', .12)); if (x % 3 === 0) R(c, x, top + 8 + (x * 7) % 30, 1, 6, T('#463a56', .12)); if (x % 5 === 0) R(c, x, top + 30 + (x * 11) % 30, 1, 4, T('#6e5e80', .12)); R(c, x, top, 1, 2, T(snow ? '#f6faff' : '#7a6a8a', .12));
      if (x % 9 === 0) for (let j = 0; j < 8 + (x % 13); j++) R(c, x, top + 2 + j, 1, 1, T(j % 3 ? '#4a8a4a' : '#6ab06a', .12));
    }
    /* strata lines */
    for (let k = 0; k < 6; k++) for (let x = 0; x < PW; x += 2) R(c, x, HZ - 40 + k * 8 + Math.sin(x * .04 + k) * 3, 2, 1, T('#4a3e5a', .12));
    /* cave mouth */
    const mx = 128, my = HZ + 14;
    for (let j = 0; j < 58; j++) { const w = 46 * Math.sqrt(Math.max(0, 1 - Math.pow((58 - j) / 58, 2))); R(c, mx - w, my - 58 + j, w * 2, 1, '#120c1e'); }
    for (let j = 0; j < 58; j++) { const w = 46 * Math.sqrt(Math.max(0, 1 - Math.pow((58 - j) / 58, 2))); R(c, mx - w - 2, my - 58 + j, 3, 1, T('#7a6a8a')); R(c, mx + w - 1, my - 58 + j, 3, 1, T('#3a2e4a')); }
    for (let k = -38; k <= 38; k += 7) { const h = 4 + Math.abs((k * 7) % 9); tri(c, mx + k, my - 58 + 58 * (1 - Math.sqrt(Math.max(0, 1 - (k / 46) * (k / 46)))) - 1, 4, h, T('#5a4a6a')); }
    /* glow deep inside + rails going in */
    P.mouth = { x: mx, y: my - 20 };
    for (let k = 0; k < 7; k++) { const y = my - 2 - k * 4, w = 30 - k * 4; R(c, mx - w / 2, y, w, 1, T('#5a4a3a')); } line(c, mx - 18, my, mx - 3, my - 28, T('#8a8a9a'), 1); line(c, mx + 18, my, mx + 3, my - 28, T('#8a8a9a'), 1);
    /* wooden mine supports */
    for (const s of [-1, 1]) { R(c, mx + s * 40 - 2, my - 44, 5, 44, T('#6a4a28')); R(c, mx + s * 40 - 2, my - 44, 1.5, 44, T('#8a6a40')); } R(c, mx - 44, my - 48, 88, 5, T('#6a4a28')); R(c, mx - 44, my - 48, 88, 1.5, T('#8a6a40'));
    R(c, mx - 8, my - 58, 16, 8, T('#8a6a40')); R(c, mx - 7, my - 57, 14, 6, T('#b89a60')); R(c, mx - 5, my - 55, 10, 1, T('#5a3a20')); R(c, mx - 4, my - 53, 8, 1, T('#5a3a20'));
    groundBands(c, T, HZ + 14, snow ? SNOW_G : ['#5e5070', '#544664', '#4a3e5a', '#40364e'], rnd);
    stipple(c, T, rnd, HZ + 16, 225, 160, '#3a3048', 0, 1); stipple(c, T, rnd, HZ + 16, 225, 90, '#7a6a8a', 0, 1);
    /* rails toward the viewer */
    for (let y = HZ + 16; y < 178; y += 3) { const f = (y - HZ - 16) / 30, w = 30 + f * 40; R(c, mx - w / 2 - 6, y, w + 12, 1.5, T('#5a3a20')); }
    line(c, mx - 18, my, mx - 40, 178, T('#9a9aaa'), 1.4); line(c, mx + 18, my, mx + 40, 178, T('#9a9aaa'), 1.4);
    /* mine cart */
    const cx = 74, cy = 176; R(c, cx - 14, cy - 14, 28, 11, T('#6a6a7a')); R(c, cx - 14, cy - 14, 28, 2, T('#9a9aaa')); R(c, cx - 14, cy - 5, 28, 2, T('#4a4a58')); for (const k of [-10, 0, 10]) R(c, cx + k - .5, cy - 14, 1, 11, T('#4a4a58'));
    for (const w of [-8, 8]) { DC(c, cx + w, cy - 2, 3, T('#2a2a34')); DC(c, cx + w, cy - 2, 1, T('#8a8a9a')); }
    for (let k = 0; k < 6; k++) crystalCluster(c, T, cx - 9 + k * 3.6, cy - 13, .22, ['#7aeaff', '#c88aff', '#ff8ad0'][k % 3], null);
    pathBand(c, T, rnd, snow ? ['#dfe6ef', '#c4d0e0', '#a8b8cc'] : ['#7a6a8a', '#665878', '#544664'], { y0: 180, y1: 214, rocks: '#4a3e5a' });
    /* crystal clusters (glow is animated) */
    P.crystals = [];
    crystalCluster(c, T, 22, 214, 1.35, '#7aeaff', P.crystals); crystalCluster(c, T, 236, 208, 1.15, '#c88aff', P.crystals); crystalCluster(c, T, 196, 160, .6, '#ff8ad0', P.crystals); crystalCluster(c, T, 44, 154, .55, '#8aff9a', P.crystals); crystalCluster(c, T, 168, 228, .7, '#7aeaff', P.crystals);
    /* lantern posts + pickaxe */
    for (const lx of [98, 160]) { R(c, lx - 1, 152, 2, 22, T('#4a3020')); R(c, lx - 1, 152, 8, 1.5, T('#4a3020')); R(c, lx + 4, 153, 4, 5, lit ? '#ffd46a' : T('#3a3a48')); R(c, lx + 4, 153, 4, 1, T('#2a2a34')); } P.lanterns = [[104, 156], [166, 156]];
    line(c, 210, 226, 222, 212, T('#7a5232'), 1.4); line(c, 216, 210, 228, 216, T('#9aa4b4'), 1.6);
    rock(c, T, 120, 228, 26, 10, '#5a4a6a', snow); rock(c, T, 60, 226, 16, 8, '#6a5a7a', snow);
    if (snow) { for (let i = 0; i < 10; i++) EL(c, 10 + rnd() * 236, 190 + rnd() * 30, 6 + rnd() * 6, 1.6, '#fbfdff'); }
  };
  ANIM.grotto = function (c, E, t, X, P) {
    const dark = E.night || E.dusk || E.kind === 'storm' || E.kind === 'rain' || E.kind === 'fog';
    if (P.mouth) { c.globalAlpha = .16 + .06 * Math.sin(t / 700); DC(c, P.mouth.x, P.mouth.y, 26, '#8a6aff'); c.globalAlpha = .1; DC(c, P.mouth.x, P.mouth.y + 6, 14, '#5affe0'); c.globalAlpha = 1; }
    (P.crystals || []).forEach((cr, i) => { const a = (dark ? .16 : .05) + .04 * Math.sin(t / 600 + i * 1.4); c.globalAlpha = a; DC(c, cr[0], cr[1], 12 * cr[3] + 4, cr[2]); c.globalAlpha = 1; if (Math.sin(t / 300 + i * 2.3) > .7) { const sx = cr[0] + Math.sin(i * 5 + Math.floor(t / 900)) * 8 * cr[3], sy = cr[1] - 6 * cr[3] + Math.cos(i * 3) * 6 * cr[3]; R(c, sx - .5, sy - 2, 1, 4, '#ffffff'); R(c, sx - 2, sy - .5, 4, 1, '#ffffff'); } });
    (P.lanterns || []).forEach((l, i) => { c.globalAlpha = (dark ? .2 : .09) + .04 * Math.sin(t / 140 + i); DC(c, l[0], l[1], 14, '#ffc860'); c.globalAlpha = 1; });
    /* floating motes */
    for (let i = 0; i < 18; i++) { const ph = ((t / 6000) + i / 18) % 1, x = 20 + (i * 47) % 216 + Math.sin(t / 900 + i) * 6, y = 210 - ph * 120; c.globalAlpha = Math.sin(ph * Math.PI) * (dark ? .9 : .5); R(c, x, y, 1, 1, ['#7aeaff', '#c88aff', '#ff8ad0'][i % 3]); c.globalAlpha = 1; }
    /* drips from the cave lip */
    for (let i = 0; i < 4; i++) { const ph = ((t / 1600) + i * .27) % 1, x = 100 + i * 18; if (ph < .7) R(c, x, 96 + ph * 70, .8, 2, 'rgba(190,225,255,.75)'); else { c.globalAlpha = 1 - (ph - .7) / .3; R(c, x - 2, 166, 5, .8, '#bfe6ff'); c.globalAlpha = 1; } }
    /* a bat flutters out of the cave now and then */
    const bp = (t % 14000) / 14000; if (bp < .25) { const k = bp / .25, bx = 128 + k * 140 * (Math.floor(t / 14000) % 2 ? 1 : -1), by = 120 - k * 70 + Math.sin(k * 20) * 4, f = Math.floor(t / 90) % 2; R(c, bx, by, 2, 1.5, '#1a1424'); R(c, bx - 3, by - f, 3, 1, '#2a2034'); R(c, bx + 2, by - f, 3, 1, '#2a2034'); }
  };

  /* ====================== MUSHROOM GROVE ====================== */
  function giantShroom(c, T, x, yb, s, cap, spot, opt) {
    opt = opt || {};
    const stH = 34 * s, stW = 9 * s, stem = T('#f0e4cc'), stemD = T('#c8b898'), stemL = T('#fff8e8');
    for (let j = 0; j < stH; j++) { const w = stW * (1 + .25 * Math.pow(j / stH, 2)); R(c, x - w / 2, yb - stH + j, w, 1, stem); R(c, x - w / 2, yb - stH + j, Math.max(1, w * .2), 1, stemL); R(c, x + w / 2 - Math.max(1, w * .3), yb - stH + j, Math.max(1, w * .3), 1, stemD); }
    if (opt.house) {
      const dw = 7 * s, dh = 11 * s; R(c, x - dw / 2, yb - dh, dw, dh, T('#6a3a1e')); EL(c, x, yb - dh, dw / 2, 2.5 * s, T('#6a3a1e')); for (let k = 1; k < 3; k++) R(c, x - dw / 2 + k * dw / 3, yb - dh, .8, dh, T('#4a2812')); R(c, x + dw / 2 - 2, yb - dh / 2, 1.2, 1.2, '#e0b84a');
      const wy = yb - stH * .62; DC(c, x - stW * .2, wy, 2.4 * s, T('#6a4a28')); DC(c, x - stW * .2, wy, 1.8 * s, opt.lit ? '#ffd46a' : T('#3a4a6a')); R(c, x - stW * .2 - .4, wy - 2 * s, .8, 4 * s, T('#6a4a28')); R(c, x - stW * .2 - 2 * s, wy - .4, 4 * s, .8, T('#6a4a28'));
    }
    /* gills */
    EL(c, x, yb - stH - 1, 24 * s, 4 * s, T('#e8d0b0')); for (let k = -22; k <= 22; k += 2.5) line(c, x, yb - stH - 1, x + k * s, yb - stH + 2 * s, T('#c8a888'), .6);
    /* cap */
    const capC = T(cap), capD = T(W.shade(cap, -.3)), capL = T(W.shade(cap, .3));
    for (let j = 0; j < 20 * s; j++) { const f = j / (20 * s), w = 26 * s * Math.sqrt(Math.max(0, 1 - Math.pow(1 - f, 2))), y = yb - stH - 20 * s + j; R(c, x - w, y, w * 2, 1, capC); R(c, x + w * .5, y, w * .5, 1, capD); R(c, x - w, y, w * .25, 1, capL); }
    R(c, x - 26 * s, yb - stH - 1, 52 * s, 1.5, capD);
    [[-14, -12, 4], [2, -16, 5], [14, -10, 3.5], [-4, -7, 3], [-20, -6, 2.5], [20, -5, 2.5], [8, -6, 2.5]].forEach(p => { DC(c, x + p[0] * s, yb - stH + p[1] * s, p[2] * s, T(spot)); R(c, x + p[0] * s - p[2] * s * .4, yb - stH + p[1] * s - p[2] * s * .5, p[2] * s * .5, .8, '#ffffff'); });
    if (opt.snow) for (let k = -24; k <= 24; k += 1) { const f = Math.abs(k) / 26, y = yb - stH - 20 * s * Math.sqrt(Math.max(0, 1 - f * f)); R(c, x + k * s, y - 1, s + .5, 2.5, '#f6faff'); }
    return { cap: [x, yb - stH - 10 * s, 26 * s] };
  }
  B.mushroom = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night || E.dusk || E.kind === 'storm' || E.kind === 'fog';
    ridge(c, T, HZ + 2, 56, 4.4, '#8a7ab8', .62, { peaky: true, snow: snow || E.cold, snowLine: .55 });
    ridge(c, T, HZ + 6, 30, 1.8, pk(E, '#6aa078', '#9aa060', '#5a8a80', '#dce6f1'), .45, { rough: true });
    /* far mushroom silhouettes */
    for (let i = 0; i < 12; i++) { const x = 6 + i * 22 + rnd() * 8, h = 12 + rnd() * 16; R(c, x - 1.5, HZ + 6 - h, 3, h, T('#d8c8b8', .45)); EL(c, x, HZ + 6 - h, 7 + rnd() * 4, 4, T(['#c84a6a', '#8a5ad8', '#d87a3a'][i % 3], .45)); }
    groundBands(c, T, HZ + 10, gcols(E, ['#6ab87a', '#58a86a', '#48985c', '#3a884e'], ['#a8b85a', '#98a84c', '#889840', '#788834'], ['#5aa08e', '#4a907e', '#3e806e', '#327060'], SNOW_G), rnd);
    if (!snow) { blades(c, T, rnd, HZ + 14, 226, 220, ['#3a8a48', '#5cb86a', '#9ae08a']); for (let i = 0; i < 70; i++) { const x = rnd() * PW, y = HZ + 16 + rnd() * 90, cc = ['#ff8ad0', '#ffe45e', '#9ad8ff', '#ffffff', '#c89aff'][i % 5]; R(c, x, y, 2, 2, T(cc)); R(c, x + .5, y + 2, 1, 2, T('#3a8a48')); } }
    else stipple(c, T, rnd, HZ + 14, 226, 80, '#ffffff', 0, 1);
    /* the giant mushrooms */
    P.caps = [];
    P.caps.push(giantShroom(c, T, 54, HZ + 30, 1.15, '#d83a4a', '#fff4e8', { house: true, lit, snow }).cap);
    P.caps.push(giantShroom(c, T, 196, HZ + 26, 1, '#8a4ad8', '#ffe8ff', { house: true, lit, snow }).cap);
    P.caps.push(giantShroom(c, T, 128, HZ + 10, .55, '#e8862a', '#fff0c8', { snow }).cap);
    /* stepping-stone path */
    pathBand(c, T, rnd, snow ? ['#dfe8f3', '#c4d3e5', '#aabcd2'] : ['#c8b48a', '#a8946a', '#8a7650'], { y0: 180, y1: 214 });
    for (let k = 0; k < 11; k++) { const x = 8 + k * 24 + (k % 2) * 6, y = 188 + (k % 3) * 7; EL(c, x, y, 7, 3, T('#9a94a4')); EL(c, x - 1, y - .6, 6, 2.2, T(snow ? '#f6faff' : '#bab4c4')); }
    /* little mushrooms and toadstools up front */
    P.glow = [];
    [[16, 222, 1.3, '#d83a4a'], [34, 228, .9, '#ffe45e'], [226, 224, 1.2, '#4aa8ff'], [244, 214, .9, '#d83a4a'], [100, 228, .8, '#8a4ad8'], [162, 226, 1, '#2ad8b8'], [86, 172, .7, '#2ad8b8'], [176, 170, .7, '#ff8ad0']].forEach(m => {
      const [x, y, s, col] = m; P.glow.push([x, y - 7 * s, col]);
      R(c, x - 1.4 * s, y - 6 * s, 2.8 * s, 6 * s, T('#f0e4cc')); R(c, x + .6 * s, y - 6 * s, .8 * s, 6 * s, T('#c8b898'));
      EL(c, x, y - 7 * s, 6 * s, 3.6 * s, T(W.shade(col, -.25))); EL(c, x - .6 * s, y - 7.6 * s, 4.8 * s, 2.6 * s, T(col)); R(c, x - 3 * s, y - 8.5 * s, 1.4 * s, 1.4 * s, '#ffffff'); R(c, x + 1.6 * s, y - 9 * s, 1.2 * s, 1.2 * s, '#ffffff');
      if (snow) EL(c, x, y - 9.5 * s, 5 * s, 1.2, '#f6faff');
    });
    /* signpost + log */
    R(c, 238, 178, 2, 22, T('#6a4a28')); R(c, 226, 180, 22, 6, T('#a8803e')); R(c, 226, 180, 22, 1, T('#d0a860')); tri(c, 250, 180, 0, 1, T('#a8803e')); R(c, 229, 182.5, 14, .8, T('#5a3a1a')); if (snow) R(c, 226, 179, 22, 1.5, '#f6faff');
    R(c, 128, 214, 32, 8, T('#6a4424')); R(c, 128, 214, 32, 1, T('#8a6038')); EL(c, 128, 218, 2, 4, T('#c9a068')); EL(c, 128, 218, 1, 2, T('#8a6038')); for (const k of [6, 14, 22]) { R(c, 128 + k, 212, 2, 2, T('#e8d0b0')); EL(c, 129 + k, 211.5, 2.6, 1.2, T('#d8604a')); }
  };
  ANIM.mushroom = function (c, E, t, X, P) {
    const dark = E.night || E.dusk || E.kind === 'fog' || E.kind === 'storm';
    /* glowing caps */
    (P.glow || []).forEach((g, i) => { c.globalAlpha = (dark ? .26 : .08) + .07 * Math.sin(t / 650 + i * 1.3); DC(c, g[0], g[1], dark ? 11 : 7, g[2]); c.globalAlpha = 1; });
    if (dark) (P.caps || []).forEach((cp, i) => { c.globalAlpha = .07 + .03 * Math.sin(t / 900 + i); EL(c, cp[0], cp[1] + 14, cp[2] * 1.1, 8, '#ffe0f0'); c.globalAlpha = 1; });
    /* drifting spores */
    const n = E.wet ? 10 : 30; for (let i = 0; i < n; i++) { const ph = ((t / (7000 + (i % 5) * 900)) + i / n) % 1, x = (i * 53 + Math.sin(t / 1200 + i) * 14 + ph * 30) % PW, y = 214 - ph * 190; c.globalAlpha = Math.sin(ph * Math.PI) * (dark ? .95 : .6); R(c, x, y, 1, 1, ['#ffe8ff', '#c8f0ff', '#fff8c0', '#ffc8e8'][i % 4]); if (dark && i % 3 === 0) { c.globalAlpha *= .3; R(c, x - 1, y - 1, 3, 3, '#ffffff'); } c.globalAlpha = 1; }
    /* a snail on the log, a frog that hops on a cap */
    const sx = 140 + ((t / 400) % 40), sy = 212; if (!E.snow) { DC(c, sx, sy - 2, 2.2, '#c87a3a'); DC(c, sx, sy - 2, 1, '#e8b070'); R(c, sx + 1, sy - .5, 4, 1.2, '#c8d8a0'); R(c, sx + 4, sy - 2.5, .6, 2, '#c8d8a0'); }
    if (!E.night && !E.wet) for (let i = 0; i < 2; i++) { const bx = ((t / 34 + i * 120) % (PW + 30)) - 10, by = 150 + i * 18 + Math.sin(t / 300 + i * 2) * 6, f = Math.floor(t / 130 + i) % 2, col = i ? '#ff8ad0' : '#9ad8ff'; R(c, bx - 2, by - f, 2, 2, col); R(c, bx + 1, by - f, 2, 2, col); R(c, bx, by, 1, 2, '#2a2a3a'); }
    if (E.night && !E.wet) for (let i = 0; i < 22; i++) { const x = (i * 79 + Math.sin(t / 1100 + i) * 14) % PW, y = 120 + (i * 37) % 100 + Math.sin(t / 700 + i) * 6, a = .4 + .6 * Math.sin(t / 380 + i * 1.9); if (a > .4) { c.globalAlpha = a; R(c, x, y, 1.5, 1.5, '#c8ff9a'); c.globalAlpha = 1; } }
  };
})();
