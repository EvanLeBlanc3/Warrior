/* Warrior — pixel-art worlds: six landscapes that each react to weather and time of day, plus particles.
   Scenes are drawn at 256x228 (twice the character grid). Static scenery is cached; animated bits are drawn per frame. */
'use strict';
W.PW = 256; W.PH = 228; W.SW = 128; W.SH = 114; W.GROUND_Y = 100;
const PW = 256, PH = 228, HZ = 136;
W.LANDSCAPES = [
  { id: 'meadow', name: 'Kingdom Meadow', icon: '🏰', desc: 'Castle, windmill and wildflowers.' },
  { id: 'forest', name: 'Whispering Forest', icon: '🌲', desc: 'Towering pines, mushrooms, fireflies.' },
  { id: 'desert', name: 'Sunstone Dunes', icon: '🏜️', desc: 'Dunes, cacti and ancient ruins.' },
  { id: 'beach', name: 'Seaside Cove', icon: '🏖️', desc: 'Waves, palms and a lighthouse.' },
  { id: 'tundra', name: 'Frostpeak Tundra', icon: '❄️', desc: 'Ice, igloo and northern lights.' },
  { id: 'volcano', name: 'Ember Peak', icon: '🌋', desc: 'Lava rivers and a smoking volcano.' }
];
W.landscapeFor = function (G) {
  if (G.landscape && G.landscape !== 'auto' && W.LANDSCAPES.some(l => l.id === G.landscape)) return G.landscape;
  const n = W.LANDSCAPES.length; return W.LANDSCAPES[((G.age || 0) + ((G.seed >>> 0) % 5)) % n].id;
};

/* ---------- sky ---------- */
const SKY = {
  clear: ['#3fb0ff', '#62c3ff', '#86d3ff', '#a8e2ff', '#d0f0ff'], hot: ['#2a9cf0', '#5cbcf8', '#ffe39a', '#ffd07a', '#ffbb62'],
  cloudy: ['#7992ae', '#8da3ba', '#a2b5c8', '#b7c6d6', '#cad6e2'], rain: ['#46536b', '#586680', '#6a788f', '#7c8aa0', '#8e9cae'],
  storm: ['#262140', '#322d4e', '#403a60', '#4f4872', '#5e5784'], snow: ['#a2b2c6', '#b4c2d3', '#c6d1df', '#d8e0ea', '#e9eef4'],
  fog: ['#a8b2ba', '#b5bec5', '#c2cad0', '#d0d6db', '#dde2e6'], night: ['#050920', '#0a1234', '#111b4a', '#1a2864', '#243a7e'],
  dusk: ['#2b2468', '#5a3a86', '#a34a8a', '#e0705a', '#ffb25a']
};
const SKY_TWEAK = { desert: ['#ffd9a0', .16], beach: ['#9fe8e0', .12], volcano: ['#8a3a2a', .38], forest: ['#a8e0a0', .08], tundra: ['#c8e0ff', .12], meadow: null };
function skyStops(E, id) {
  const kind = E.kind === 'clear' ? (E.hot ? 'hot' : 'clear') : E.kind;
  let s = (SKY[kind] || SKY.clear).slice();
  const tw = SKY_TWEAK[id]; if (tw && !E.night) s = s.map((c, i) => W.hexMix(c, tw[0], tw[1] * (i / 4 + .3)));
  if (E.night) s = s.map((c, i) => W.hexMix(c, SKY.night[i], E.kind === 'clear' ? 1 : .72));
  else if (E.dusk) s = s.map((c, i) => W.hexMix(c, SKY.dusk[i], E.kind === 'clear' ? .85 : .5));
  if (id === 'volcano') s = s.map((c, i) => W.hexMix(c, E.night ? '#4a1410' : '#7a2c1a', .18 + i * .1));
  return s;
}
function makeT(E, hz) {
  return (hex, depth = 0) => {
    let c = hex;
    if (E.night) c = W.hexMix(c, '#0a1038', E.kind === 'clear' ? .5 : .42);
    else if (E.dusk) c = W.hexMix(c, '#c0507a', .24);
    if (E.wet) c = W.hexMix(c, '#34425e', .2);
    if (E.kind === 'fog') c = W.hexMix(c, '#cfd6db', .2 + depth * .35);
    if (depth > 0) c = W.hexMix(c, hz, Math.min(.7, depth * .5));
    return c;
  };
}
const fr = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function disc(c, cx, cy, r, col) { c.fillStyle = col; for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy + r * .45)); c.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2 + 1, 1); } }
function ellipse(c, cx, cy, rx, ry, col) { c.fillStyle = col; for (let dy = -ry; dy <= ry; dy++) { const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry)))); c.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2 + 1, 1); } }
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

/* ---------- reusable scenery pieces ---------- */
function ridge(c, T, y0, amp, seed, col, depth, o = {}) {
  const hs = [];
  for (let x = 0; x < PW; x++) {
    let h;
    if (o.peaky) h = amp * (.25 + .75 * Math.pow(1 - Math.abs(Math.sin(x * .017 + seed)), 1.4)) * (.8 + .2 * Math.sin(x * .09 + seed * 2));
    else h = amp * (.55 + .25 * Math.sin(x * .021 + seed) + .15 * Math.sin(x * .057 + seed * 2.1) + .08 * Math.sin(x * .13 + seed * 3.3));
    h += (o.rough ? 1.4 * Math.sin(x * .5 + seed) + .8 * Math.sin(x * 1.1) : 0);
    hs.push(Math.round(h));
  }
  const base = T(col, depth), lit = T(W.shade(col, .2), depth), dk = T(W.shade(col, -.22), depth);
  for (let x = 0; x < PW; x++) {
    const h = hs[x], d = h - (hs[x - 1] != null ? hs[x - 1] : h), top = y0 - h;
    fr(c, x, top, 1, h + (o.down || 16), base);
    if (d > 0) { fr(c, x, top, 1, 2, lit); fr(c, x, top + 2, 1, 1, lit); } else if (d < 0) { fr(c, x, top, 1, 3, dk); }
    if (h > 8 && x % 3 === 0) fr(c, x, top + 6 + (x % 9), 1, 2, dk);
    if (o.snow) { const th = amp * (o.snowLine || .58); if (h > th) { const s = Math.min(14, Math.round((h - th) * .9) + 2); fr(c, x, top, 1, s, T('#f6faff', depth)); if (d >= 0) fr(c, x, top, 1, Math.min(2, s), '#ffffff'); else fr(c, x, top + s - 1, 1, 1, T('#c8d8ee', depth)); } }
  }
  return hs;
}
function pine(c, T, x, yb, h, w, snow, depth = 0, lush = 1) {
  const n = Math.max(3, Math.round(h / 11)), th = h / n * 1.45;
  const cA = T(W.hexMix('#2f8a4a', '#1f6a3a', 1 - lush), depth), cB = T('#256e3c', depth), cC = T('#1a5230', depth), cH = T('#58b062', depth);
  fr(c, x - 1, yb - 6, 3, 6, T('#5a3a1e', depth)); fr(c, x + 1, yb - 6, 1, 6, T('#3e2812', depth));
  for (let i = 0; i < n; i++) {
    const topY = yb - 5 - h + i * (h / n) * .8, hw0 = w / 2 * (.42 + .58 * (i + 1) / n);
    for (let j = 0; j < th; j++) {
      const f = (j + 1) / th, hw = Math.max(1, hw0 * f) + (j % 2 && f > .3 ? .5 : 0), y = topY + j;
      fr(c, x - hw, y, hw * 2, 1, cA); fr(c, x + hw * .15, y, hw * .85, 1, cB); fr(c, x + hw * .55, y, hw * .45, 1, cC);
      if (j % 3 === 1) fr(c, x - hw + 1, y, 2, 1, cH);
      if (snow && (f < .38 || (j === Math.floor(th) - 1))) fr(c, x - hw * (f < .38 ? .9 : 1), y, hw * (f < .38 ? 1.8 : 2), 1, f < .2 ? '#ffffff' : T('#e6f0fb', depth));
    }
    for (let k = 0; k < 4; k++) fr(c, x - hw0 * .6 + k * hw0 * .35, topY + th * .7, 1, 1, cC);
  }
}
function oak(c, T, x, yb, s, snow, leaf, depth = 0, rnd = Math.random) {
  fr(c, x - 2 * s, yb - 14 * s, 4 * s, 14 * s, T('#6a4424', depth)); fr(c, x + s, yb - 14 * s, 1.5 * s, 14 * s, T('#4a2e14', depth)); fr(c, x - 2 * s, yb - 14 * s, 1, 14 * s, T('#8a6038', depth));
  fr(c, x - 4 * s, yb - 1, 8 * s, 2, T('#5a3a1e', depth));
  const lc = T(leaf, depth), lH = T(W.shade(leaf, .28), depth), lD = T(W.shade(leaf, -.28), depth), lDD = T(W.shade(leaf, -.45), depth);
  const blobs = [[0, -26, 12], [-9, -20, 9], [9, -20, 9], [-5, -30, 8], [6, -29, 8], [0, -18, 10], [-12, -14, 6], [12, -14, 6]];
  blobs.forEach(b => disc(c, x + b[0] * s, yb + b[1] * s, b[2] * s, lD));
  blobs.forEach(b => disc(c, x + (b[0] - .6) * s, yb + (b[1] - .8) * s, b[2] * s * .88, lc));
  blobs.slice(0, 6).forEach(b => disc(c, x + (b[0] - 2) * s, yb + (b[1] - 3) * s, b[2] * s * .45, lH));
  for (let i = 0; i < 24; i++) { const a = rnd() * 6.28, r = rnd() * 12 * s; fr(c, x + Math.cos(a) * r, yb - 24 * s + Math.sin(a) * r * .9, 2, 1, rnd() < .5 ? lDD : lH); }
  if (snow) blobs.slice(0, 5).forEach(b => { ellipse(c, x + b[0] * s, yb + (b[1] - b[2] * .6) * s, b[2] * s * .7, 2, '#f4f8fd'); });
}
function rock(c, T, x, yb, w, h, col, snow, depth = 0) {
  const base = T(col, depth), lit = T(W.shade(col, .25), depth), dk = T(W.shade(col, -.3), depth);
  for (let j = 0; j < h; j++) { const f = (j + 1) / h, ww = w * (.55 + .45 * Math.sqrt(f)), x0 = x - ww / 2 + Math.sin(j * 1.3) * .8; fr(c, x0, yb - h + j, ww, 1, base); fr(c, x0, yb - h + j, Math.max(1, ww * .25), 1, lit); fr(c, x0 + ww * .7, yb - h + j, ww * .3, 1, dk); }
  fr(c, x - w * .1, yb - h * .5, 1, h * .3, dk); fr(c, x - w * .1 + 1, yb - h * .3, 2, 1, dk);
  if (snow) { fr(c, x - w * .3, yb - h, w * .6, 2, '#f6faff'); fr(c, x - w * .4, yb - h + 2, w * .8, 1, '#e0ebf8'); }
}
function bush(c, T, x, yb, w, col, depth = 0, flowers) {
  const b = T(col, depth), l = T(W.shade(col, .25), depth), d = T(W.shade(col, -.3), depth);
  for (let i = 0; i < 4; i++) disc(c, x - w / 2 + i * w / 3, yb - 4 - (i % 2) * 2, 5 + (i % 2), d);
  for (let i = 0; i < 4; i++) disc(c, x - w / 2 + i * w / 3 - .5, yb - 5 - (i % 2) * 2, 4 + (i % 2), b);
  for (let i = 0; i < 4; i++) fr(c, x - w / 2 + i * w / 3 - 2, yb - 8 - (i % 2) * 2, 2, 1, l);
  if (flowers) for (let i = 0; i < 5; i++) fr(c, x - w / 2 + 2 + i * w / 5, yb - 5 - (i * 3) % 5, 1.5, 1.5, flowers[i % flowers.length]);
}
function blades(c, T, rnd, y0, y1, n, cols, depth = 0) {
  for (let i = 0; i < n; i++) { const x = rnd() * PW, y = y0 + rnd() * (y1 - y0), h = 2 + Math.floor(rnd() * 3); fr(c, x, y - h, 1, h, T(cols[Math.floor(rnd() * cols.length)], depth)); if (rnd() < .4) fr(c, x + 1, y - h + 1, 1, h - 1, T(cols[0], depth)); }
}
function stipple(c, T, rnd, y0, y1, n, col, depth = 0, size = 1) { for (let i = 0; i < n; i++) fr(c, rnd() * PW, y0 + rnd() * (y1 - y0), size + (rnd() < .3 ? 1 : 0), size, T(col, depth)); }
function groundBands(c, T, y0, cols, rnd) {
  const n = cols.length, h = PH - y0;
  for (let i = 0; i < n; i++) {
    const ya = y0 + Math.floor(h * i / n), yb = y0 + Math.floor(h * (i + 1) / n); fr(c, 0, ya, PW, yb - ya, T(cols[i]));
    if (i < n - 1) { for (let x = 0; x < PW; x += 2) { fr(c, x + (i % 2), yb - 1, 1, 1, T(cols[i + 1])); fr(c, x + ((i + 1) % 2), yb - 2, 1, 1, T(cols[i + 1])); if (rnd() < .5) fr(c, x, yb - 3, 1, 1, T(cols[i + 1])); } }
  }
}
function pathBand(c, T, rnd, cols, o = {}) {
  const y0 = o.y0 || 178, y1 = o.y1 || 214;
  for (let x = 0; x < PW; x++) {
    const ty = Math.round(y0 + Math.sin(x * .045) * 2.2 + Math.sin(x * .13) * 1.2), by = Math.round(y1 + Math.sin(x * .05 + 1) * 2 + Math.sin(x * .17) * 1);
    fr(c, x, ty, 1, by - ty, T(cols[0])); fr(c, x, ty, 1, 2, T(W.shade(cols[0], .2))); fr(c, x, ty + 2, 1, 1, T(W.shade(cols[0], .1))); fr(c, x, by - 3, 1, 3, T(cols[1])); fr(c, x, by - 1, 1, 1, T(cols[2] || cols[1]));
  }
  for (let i = 0; i < 46; i++) { const x = rnd() * PW, y = y0 + 6 + rnd() * (y1 - y0 - 10), w = 1 + Math.floor(rnd() * 3); fr(c, x, y, w, 1, T(cols[1])); if (rnd() < .5) fr(c, x, y - 1, 1, 1, T(W.shade(cols[0], .25))); }
  if (o.rocks) for (let i = 0; i < 9; i++) { const x = rnd() * PW; fr(c, x, y0 - 1 + Math.sin(x * .045) * 2, 3, 2, T(o.rocks)); }
}
function castle(c, T, E, x, yb, lit) {
  const st = T('#9096b8'), sD = T('#6a7298'), sL = T('#b4bad6'), sDD = T('#565e84'), ro = T('#b8403a'), roD = T('#8a2a2a'), roL = T('#e0645a');
  const tower = (tx, tw, th, rh) => {
    fr(c, tx, yb - th, tw, th, st); fr(c, tx, yb - th, 2, th, sL); fr(c, tx + tw - 3, yb - th, 3, th, sD);
    for (let j = 4; j < th; j += 5) { fr(c, tx, yb - th + j, tw, 1, sD); for (let k = (j / 5 | 0) % 2 * 3; k < tw; k += 6) fr(c, tx + k, yb - th + j - 4, 1, 4, sD); }
    for (let k = 0; k < tw; k += 4) fr(c, tx + k, yb - th - 3, 3, 3, st); fr(c, tx - 1, yb - th, tw + 2, 2, sL);
    for (let j = 0; j < rh; j++) { const w = tw + 3 - j * (tw + 3) / rh; fr(c, tx - 1.5 + (tw + 3 - w) / 2, yb - th - 3 - j, w, 1, j % 4 === 3 ? roD : ro); fr(c, tx - 1.5 + (tw + 3 - w) / 2, yb - th - 3 - j, 1, 1, roL); }
    fr(c, tx + tw / 2, yb - th - 3 - rh - 6, 1, 7, '#4a3a2a');
  };
  fr(c, x + 14, yb - 24, 54, 24, st); fr(c, x + 14, yb - 24, 54, 2, sL); fr(c, x + 14, yb - 3, 54, 3, sD);
  for (let j = 5; j < 24; j += 5) { fr(c, x + 14, yb - 24 + j, 54, 1, sD); for (let k = (j / 5 | 0) % 2 * 4; k < 54; k += 8) fr(c, x + 14 + k, yb - 24 + j - 4, 1, 4, sD); }
  for (let k = 0; k < 54; k += 8) fr(c, x + 14 + k, yb - 28, 5, 4, st);
  tower(x, 16, 40, 14); tower(x + 64, 16, 40, 14); tower(x + 26, 28, 50, 20);
  const win = (wx, wy, w, h) => { fr(c, wx, wy, w, h, lit ? '#ffd46a' : T('#2a3050')); fr(c, wx, wy, w, 1, sDD); fr(c, wx, wy, 1, h, sDD); if (lit) fr(c, wx + 1, wy + 1, w - 2, 1, '#fff2b0'); };
  win(x + 5, yb - 30, 5, 8); win(x + 69, yb - 30, 5, 8); win(x + 37, yb - 40, 5, 10); win(x + 46, yb - 40, 5, 10); win(x + 41, yb - 22, 6, 9);
  fr(c, x + 35, yb - 15, 12, 15, T('#4a3220')); ellipse(c, x + 41, yb - 15, 6, 4, T('#4a3220')); fr(c, x + 36, yb - 12, 10, 12, T('#2a1c10')); for (let j = 0; j < 12; j += 3) fr(c, x + 36, yb - 12 + j, 10, 1, T('#3a2818'));
}
function drawWindmillBody(c, T, E, x, yb, lit) {
  const w0 = 18, h = 46;
  for (let j = 0; j < h; j++) { const w = w0 - j * .22, xx = x - w / 2; fr(c, xx, yb - h + j, w, 1, T('#d8c9a6')); fr(c, xx, yb - h + j, 3, 1, T('#efe3c4')); fr(c, xx + w - 4, yb - h + j, 4, 1, T('#a89870')); if (j % 6 === 5) fr(c, xx, yb - h + j, w, 1, T('#b8a880')); }
  for (let j = 0; j < 10; j++) { const w = 22 - j * 2.2; fr(c, x - w / 2, yb - h - 8 + j, w, 1, j > 5 ? T('#8a3a2a') : T('#a8483a')); if (j) fr(c, x - w / 2, yb - h - 8 + j, 2, 1, T('#d8685a')); }
  fr(c, x - 3, yb - 14, 7, 14, T('#6a4424')); ellipse(c, x, yb - 14, 3, 3, T('#6a4424'));
  fr(c, x - 3, yb - 32, 6, 8, lit ? '#ffd46a' : T('#3a3a5a')); fr(c, x - 3, yb - 32, 6, 1, T('#7a5a30'));
  fr(c, x - 2, yb - h + 6, 4, 4, T('#6a4424'));
}
function windmillBlades(c, x, y, t, col, wet) {
  const ang = t / (wet ? 700 : 1300);
  for (let k = 0; k < 4; k++) {
    const a = ang + k * Math.PI / 2, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
    for (let s = 3; s < 28; s += .7) { const px = x + ux * s, py = y + uy * s; fr(c, px, py, 1.5, 1.5, '#7a5a30'); }
    for (let s = 7; s < 27; s += 1) for (let w = 0; w < 6; w++) { const px = x + ux * s + vx * (w + 1), py = y + uy * s + vy * (w + 1); fr(c, px, py, 1.4, 1.4, w === 5 ? '#e8dcc0' : col); }
  }
  disc(c, x, y, 2, '#4a3220');
}
function cactus(c, T, x, yb, h, snow, flower) {
  const g = T('#4a9a4a'), gl = T('#74c26a'), gd = T('#2f7438');
  const col = (cx, y0, hh, w) => { fr(c, cx - w / 2, y0, w, hh, g); fr(c, cx - w / 2, y0, 2, hh, gl); fr(c, cx + w / 2 - 3, y0, 3, hh, gd); for (let j = 3; j < hh; j += 4) { fr(c, cx - w / 2 - 1, y0 + j, 1, 1, '#e8e4c0'); fr(c, cx + w / 2, y0 + j + 1, 1, 1, '#e8e4c0'); } fr(c, cx - w / 2 + 1, y0 - 1, w - 2, 1, g); };
  col(x, yb - h, h, 8);
  fr(c, x - 12, yb - h * .55, 10, 5, g); fr(c, x - 12, yb - h * .55, 10, 1, gl); col(x - 12, yb - h * .55 - h * .3, h * .3 + 5, 6);
  fr(c, x + 5, yb - h * .4, 10, 5, g); fr(c, x + 5, yb - h * .4, 10, 1, gl); col(x + 12, yb - h * .4 - h * .28, h * .28 + 5, 6);
  if (flower) { fr(c, x - 2, yb - h - 3, 4, 3, '#ff6a9a'); fr(c, x - 1, yb - h - 4, 2, 1, '#ffb0c8'); }
  if (snow) { fr(c, x - 4, yb - h - 1, 8, 2, '#f6faff'); fr(c, x - 15, yb - h * .85 - 1, 6, 2, '#f6faff'); fr(c, x + 9, yb - h * .68 - 1, 6, 2, '#f6faff'); }
}
function dunes(c, T, y0, amp, seed, cols, depth, rnd) {
  for (let x = 0; x < PW; x++) {
    const h = Math.round(amp * (.5 + .3 * Math.sin(x * .018 + seed) + .2 * Math.sin(x * .05 + seed * 1.7))), top = y0 - h, nxt = Math.round(amp * (.5 + .3 * Math.sin((x + 1) * .018 + seed) + .2 * Math.sin((x + 1) * .05 + seed * 1.7)));
    fr(c, x, top, 1, h + 18, T(cols[0], depth)); fr(c, x, top, 1, 2, T(cols[1], depth));
    if (nxt < h) { fr(c, x, top + 2, 1, 6, T(cols[2], depth)); } else if (nxt - h > 0) fr(c, x, top, 1, 3, T(cols[1], depth));
    if (x % 4 === 0) fr(c, x, top + 8 + (x * 7) % 12, 2, 1, T(cols[2], depth));
  }
}
function palmTrunk(c, T, x, yb, h, lean) {
  for (let j = 0; j < h; j++) { const px = x + lean * Math.pow(j / h, 1.6) * h * .5; fr(c, px - 2, yb - j, 4, 1, j % 4 < 2 ? T('#8a5a30') : T('#6e4624')); fr(c, px - 2, yb - j, 1, 1, T('#b07a44')); fr(c, px + 1, yb - j, 1, 1, T('#4a2e14')); }
  return [x + lean * h * .5, yb - h];
}
function pagoda() { }
function crystal(c, T, x, yb, h, col) { const b = T(col), l = T(W.shade(col, .4)), d = T(W.shade(col, -.35)); for (let j = 0; j < h; j++) { const w = Math.max(1, (4 - Math.abs(j - h * .6) * 4 / h * 1.2)); fr(c, x - w / 2, yb - j, w + 1, 1, b); fr(c, x - w / 2, yb - j, 1, 1, l); fr(c, x + w / 2, yb - j, 1, 1, d); } }
function igloo(c, T, E, x, yb, lit) {
  const sn = T('#f4f8fd'), sd = T('#c4d4e8'), sdd = T('#9cb4d0');
  for (let j = 0; j < 22; j++) { const w = Math.sqrt(Math.max(0, 22 * 22 - (22 - j) * (22 - j))) * 1.5; fr(c, x - w, yb - 22 + j, w * 2, 1, sn); fr(c, x + w * .35, yb - 22 + j, w * .65, 1, sd); if (j % 5 === 4) fr(c, x - w, yb - 22 + j, w * 2, 1, sd); }
  for (let j = 0; j < 22; j += 5) for (let k = -30; k < 30; k += 8) { const w = Math.sqrt(Math.max(0, 22 * 22 - (22 - j) * (22 - j))) * 1.5; if (Math.abs(k + (j % 10 ? 4 : 0)) < w - 2) fr(c, x + k + (j % 10 ? 4 : 0), yb - 22 + j, 1, 5, sdd); }
  fr(c, x - 8, yb - 12, 16, 12, sd); ellipse(c, x, yb - 12, 8, 6, sd); fr(c, x - 6, yb - 11, 12, 11, lit ? '#ffcf70' : '#26304a'); ellipse(c, x, yb - 11, 6, 5, lit ? '#ffcf70' : '#26304a'); if (lit) { fr(c, x - 3, yb - 10, 6, 6, '#fff0b0'); }
  fr(c, x - 8, yb - 1, 16, 1, sdd);
}
function cabin(c, T, E, x, yb, lit) {
  const lg = T('#8a5a30'), lgl = T('#b07a44'), lgd = T('#5a3a1e');
  fr(c, x, yb - 24, 40, 24, lg); for (let j = 0; j < 24; j += 4) { fr(c, x, yb - 24 + j, 40, 1, lgl); fr(c, x, yb - 24 + j + 3, 40, 1, lgd); } for (let j = 0; j < 24; j += 4) { fr(c, x - 1, yb - 24 + j, 3, 4, lgd); fr(c, x + 38, yb - 24 + j, 3, 4, lgd); }
  for (let j = 0; j < 14; j++) { const w = 48 - j * 3.2; fr(c, x + 20 - w / 2, yb - 24 - j, w, 1, j % 3 === 2 ? T('#5a3a28') : T('#6e4632')); fr(c, x + 20 - w / 2, yb - 24 - j, w, 1, '#f6faff'); if (j < 4) fr(c, x + 20 - w / 2, yb - 24 - j, w, 3, '#f6faff'); }
  fr(c, x + 26, yb - 44, 8, 14, T('#6a6a7a')); fr(c, x + 26, yb - 44, 8, 2, '#f6faff'); fr(c, x + 26, yb - 44, 2, 14, T('#8a8a9a'));
  fr(c, x + 6, yb - 20, 10, 10, lit ? '#ffcf70' : T('#26304a')); fr(c, x + 6, yb - 20, 10, 1, lgd); fr(c, x + 6, yb - 15, 10, 1, lgd); fr(c, x + 10, yb - 20, 1, 10, lgd); if (lit) fr(c, x + 7, yb - 19, 3, 3, '#fff2b0');
  fr(c, x + 24, yb - 18, 10, 18, T('#4a2e14')); fr(c, x + 24, yb - 18, 10, 1, lgd); fr(c, x + 31, yb - 9, 1, 2, '#e0b84a');
}
function lighthouse(c, T, E, x, yb, lit) {
  for (let j = 0; j < 64; j++) { const w = 16 - j * .13, xx = x - w / 2, band = Math.floor(j / 8) % 2; fr(c, xx, yb - j, w, 1, band ? T('#c43c36') : T('#f2f0ea')); fr(c, xx, yb - j, 2, 1, band ? T('#e86a5e') : '#ffffff'); fr(c, xx + w - 3, yb - j, 3, 1, band ? T('#8a2622') : T('#b8b4a8')); }
  fr(c, x - 11, yb - 66, 22, 3, T('#3a3a4a')); fr(c, x - 11, yb - 66, 22, 1, T('#6a6a7a'));
  for (let k = -10; k <= 10; k += 4) fr(c, x + k, yb - 70, 1, 4, T('#3a3a4a')); fr(c, x - 10, yb - 70, 21, 1, T('#3a3a4a'));
  fr(c, x - 7, yb - 80, 14, 10, lit ? '#fff4a0' : T('#9ec8d8')); fr(c, x - 7, yb - 80, 14, 1, T('#3a3a4a')); fr(c, x - 1, yb - 80, 2, 10, T('#3a3a4a'));
  for (let j = 0; j < 8; j++) { const w = 18 - j * 2.2; fr(c, x - w / 2, yb - 88 + j, w, 1, j > 5 ? T('#a02a28') : T('#c43c36')); } fr(c, x - 1, yb - 92, 2, 5, T('#3a3a4a'));
  fr(c, x - 3, yb - 14, 6, 14, T('#3a2a22')); fr(c, x - 3, yb - 14, 6, 1, T('#5a4a42')); fr(c, x - 3, yb - 46, 6, 6, lit ? '#ffd46a' : T('#3a4a6a'));
}
function volcanoCone(c, T, E, cx, yb, h, wBase) {
  const base = T('#4a3a40', .25), lit = T('#6a525a', .25), dk = T('#2e2428', .25);
  for (let j = 0; j < h; j++) { const f = j / h, w = 16 + (wBase - 16) * Math.pow(f, .85), y = yb - h + j; fr(c, cx - w / 2, y, w, 1, base); fr(c, cx - w / 2, y, w * .3, 1, lit); fr(c, cx + w * .12, y, w * .38, 1, dk); if (j % 7 === 3) { fr(c, cx - w * .3, y, w * .15, 1, dk); fr(c, cx + w * .05, y, w * .2, 1, lit); } }
  fr(c, cx - 10, yb - h - 1, 20, 4, T('#2a2024', .2));
}

/* ---------- landscape builders (static layer) ---------- */
const B = {};
const gcols = (E, normal, dry, cold, snow) => E.snow ? snow : E.hot ? dry : E.cold ? cold : normal;
const pk = (E, n, d, c, s) => E.snow ? s : E.hot ? d : E.cold ? c : n;
const SNOW_G = ['#f2f7fc', '#e4edf7', '#d3e0ef', '#bfd0e4'];
B.meadow = function (c, E, T, rnd, P) {
  const snow = E.snow, lit = E.night;
  ridge(c, T, HZ + 2, 66, 1.2, '#8aa4cc', .6, { peaky: true, snow: snow || E.cold, snowLine: .55 });
  ridge(c, T, HZ + 6, 44, 4.4, '#6f95c4', .42, { rough: true, snow, snowLine: .7 });
  for (let i = 0; i < 40; i++) pine(c, T, 4 + i * 6.6 + rnd() * 3, HZ + 6, 10 + rnd() * 8, 8, snow, .5);
  ridge(c, T, HZ + 10, 20, 2.2, pk(E, '#4f9a54', '#9aa24a', '#4a8a72', '#dbe6f2'), .25);
  /* hill with castle */
  ellipse(c, 70, HZ + 12, 74, 15, T(pk(E, '#58b058', '#a4ae4c', '#4f967e', '#e4edf7'), .12)); ellipse(c, 66, HZ + 9, 60, 7, T(W.shade(pk(E, '#58b058', '#a4ae4c', '#4f967e', '#e4edf7'), .12), .1));
  castle(c, T, E, 30, HZ + 10, lit); P.castle = { x: 30 + 33, y: HZ + 10 - 52 - 28 };
  if (snow) { fr(c, 46, HZ - 26, 28, 3, '#f6faff'); }
  /* windmill on far right hill */
  ellipse(c, 196, HZ + 15, 50, 11, T(pk(E, '#5eb85a', '#a8b24e', '#52987e', '#e4edf7'), .1));
  drawWindmillBody(c, T, E, 196, HZ + 14, lit); P.mill = { x: 196, y: HZ + 14 - 46 + 2 };
  groundBands(c, T, HZ + 14, gcols(E, ['#6ec762', '#5cb554', '#4aa043', '#3a8a38'], ['#b8c25a', '#a2ae48', '#8f9b3a', '#7a8630'], ['#6da08a', '#5a8c78', '#4a7a68', '#3b6858'], SNOW_G), rnd);
  /* fence */
  for (let i = 0; i < 9; i++) { const fx = 104 + i * 9; fr(c, fx, HZ + 14, 2, 10, T('#8a6a40')); fr(c, fx, HZ + 14, 1, 10, T('#b08a58')); if (snow) fr(c, fx - .5, HZ + 13, 3, 2, '#f6faff'); }
  fr(c, 104, HZ + 17, 74, 1, T('#7a5a34')); fr(c, 104, HZ + 21, 74, 1, T('#7a5a34'));
  blades(c, T, rnd, HZ + 30, 225, E.snow ? 0 : 220, ['#3a8a38', '#5cb554', '#8ad870']);
  if (!E.snow) { for (let i = 0; i < 46; i++) { const fx = rnd() * PW, fy = HZ + 22 + rnd() * 70, cc = ['#ff6a8a', '#ffe45e', '#ffffff', '#c28bff', '#ff9a5a'][i % 5]; fr(c, fx, fy, 2, 2, T(cc)); fr(c, fx, fy - 1, 1, 1, T(W.shade(cc, .3))); fr(c, fx, fy + 2, 1, 2, T('#3a8a38')); } }
  else stipple(c, T, rnd, HZ + 26, 225, 70, '#ffffff', 0, 1);
  pathBand(c, T, rnd, E.snow ? ['#dce6f1', '#c0d0e2', '#aabcd2'] : ['#d4b27a', '#b8955c', '#9c7a46'], { rocks: E.snow ? '#9fb0c4' : '#9a9aa8' });
  pine(c, T, 14, 168, 34, 22, snow, 0); pine(c, T, 32, 152, 26, 18, snow, .15); oak(c, T, 232, 176, 1.15, snow, E.hot ? '#a0a838' : E.cold ? '#4a8a70' : '#3fa84a', 0, rnd);
  oak(c, T, 210, 150, .7, snow, E.hot ? '#a0a838' : '#3fa84a', .2, rnd);
  rock(c, T, 80, 228, 18, 10, '#8a8a9a', snow); rock(c, T, 242, 226, 22, 12, '#8a8a9a', snow);
  bush(c, T, 18, 226, 34, E.hot ? '#9aa23a' : '#3a9a48', 0, snow ? null : ['#ff6a8a', '#ffe45e']);
  fr(c, 44, 196, 3, 14, T('#7a5a34')); fr(c, 38, 196, 16, 6, T('#a8803e')); fr(c, 38, 196, 16, 1, T('#d0a860')); fr(c, 39, 201, 14, 1, T('#7a5a34')); if (snow) fr(c, 38, 195, 16, 2, '#f6faff');
};
B.forest = function (c, E, T, rnd, P) {
  const snow = E.snow, lit = E.night;
  ridge(c, T, HZ + 4, 52, 2.4, '#6a8ab0', .65, { peaky: true, snow: snow || E.cold, snowLine: .6 });
  for (let i = 0; i < 60; i++) pine(c, T, rnd() * PW, HZ + 8, 18 + rnd() * 16, 12, snow, .55, .8);
  for (let i = 0; i < 40; i++) pine(c, T, rnd() * PW, HZ + 14, 24 + rnd() * 18, 16, snow, .38, .85);
  groundBands(c, T, HZ + 14, gcols(E, ['#47813f', '#3d7236', '#33622e', '#2a5226'], ['#7e8a3c', '#6e7a34', '#5e6a2c', '#4e5a26'], ['#3e7a62', '#34685a', '#2c5a4c', '#244a40'], SNOW_G), rnd);
  for (let i = 0; i < 18; i++) pine(c, T, 8 + i * 14 + rnd() * 6, HZ + 30 + (i % 3) * 5, 34 + rnd() * 14, 24, snow, .2, .9);
  /* god rays are animated; mossy ground */
  stipple(c, T, rnd, HZ + 30, 225, 120, '#2a5226', 0, 1); stipple(c, T, rnd, HZ + 30, 225, 80, '#5aa04a', 0, 1);
  blades(c, T, rnd, HZ + 34, 225, snow ? 0 : 160, ['#2f6a2c', '#4a9a3e', '#7ac060']);
  pathBand(c, T, rnd, snow ? ['#dfe8f3', '#c4d3e5', '#aabcd2'] : ['#8a6a3a', '#6e5230', '#58401f'], { rocks: '#5a5a66' });
  if (!snow) for (let i = 0; i < 60; i++) fr(c, rnd() * PW, 178 + rnd() * 36, 2, 1, T(['#c8782a', '#a8582a', '#d8a030'][i % 3]));
  /* giant trunks framing the scene */
  const trunk = (x, w) => { for (let j = 0; j < 228; j++) { const ww = w + Math.sin(j * .09 + x) * 1.5; fr(c, x - ww / 2, j, ww, 1, T('#5a3c22')); fr(c, x - ww / 2, j, 3, 1, T('#7a5530')); fr(c, x + ww / 2 - 5, j, 5, 1, T('#3a2412')); if (j % 7 === 3) fr(c, x - ww / 2 + 5, j, 2, 4, T('#3a2412')); if (j % 11 === 5) fr(c, x - ww / 2 + 2, j, 1, 5, T('#8a6a40')); } for (let k = -2; k <= 2; k++) { fr(c, x + k * w * .4 - 4, 218, 9, 10, T('#4a3018')); } };
  trunk(-3, 30); trunk(PW + 2, 26);
  for (let i = 0; i < 9; i++) { ellipse(c, 10 + i * 30, 0, 22, 12 + (i % 3) * 3, T('#1f5a2e')); ellipse(c, 14 + i * 30, 0, 14, 8 + (i % 2) * 3, T('#2f7a3e')); }
  if (snow) for (let i = 0; i < 9; i++) ellipse(c, 10 + i * 30, 1, 20, 3, '#f0f6fc');
  /* mushrooms */
  P.mush = [];
  [[40, 205, 1.3], [200, 212, 1.1], [222, 200, 1.5], [18, 216, 1], [138, 222, 1]].forEach(m => {
    const [x, y, s] = m; P.mush.push([x, y - 5 * s]); fr(c, x - 1.5 * s, y - 5 * s, 3 * s, 6 * s, T('#e8dcc0')); fr(c, x + .5 * s, y - 5 * s, 1.5 * s, 6 * s, T('#b8a888'));
    ellipse(c, x, y - 7 * s, 6 * s, 4 * s, T(snow ? '#e0e8f0' : '#d8403a')); ellipse(c, x - s, y - 8 * s, 4 * s, 2 * s, T(snow ? '#ffffff' : '#ee6a5a')); [[-3, -8], [2, -9], [3, -6], [-1, -10]].forEach(d => fr(c, x + d[0] * s, y + d[1] * s, 1.5 * s, 1.5 * s, T('#fff4e8')));
  });
  rock(c, T, 88, 224, 30, 14, '#6a6a78', snow); rock(c, T, 160, 228, 18, 10, '#7a7a88', snow);
  fr(c, 100, 214, 36, 9, T('#6a4424')); ellipse(c, 118, 214, 18, 3, T('#8a6038')); ellipse(c, 118, 214, 14, 2, T('#b88850')); fr(c, 104, 214, 28, 1, T('#8a5a30')); if (snow) ellipse(c, 118, 212, 18, 2, '#f6faff');
  for (let i = 0; i < 12; i++) { const fx = rnd() * PW, fy = 192 + rnd() * 30; fr(c, fx, fy, 3, 5, T('#3a7a3a')); fr(c, fx + 1, fy - 3, 1, 3, T('#4a9a48')); fr(c, fx - 2, fy - 1, 2, 1, T('#4a9a48')); }
};
B.desert = function (c, E, T, rnd, P) {
  const snow = E.snow;
  /* distant mesas + pyramids */
  ridge(c, T, HZ + 6, 34, 3.1, '#c88a58', .55, { rough: true });
  for (let i = 0; i < 3; i++) { const px = 40 + i * 90, ph = 26 + (i % 2) * 8; for (let j = 0; j < ph; j++) { const w = j * 1.7; fr(c, px - w / 2, HZ + 4 - ph + j, w, 1, T('#d8a868', .4)); fr(c, px + w * .1, HZ + 4 - ph + j, w * .4, 1, T('#b88848', .4)); } }
  dunes(c, T, HZ + 10, 20, 1.3, ['#e0b878', '#f0d09a', '#c89a58'], .35, rnd);
  /* ruins */
  const ruin = (x, yb) => { const cl = T('#d8c294'), cd = T('#a89868'), cll = T('#f0e0b8'); [[0, 30], [22, 22], [44, 34]].forEach(([dx, h]) => { fr(c, x + dx, yb - h, 8, h, cl); fr(c, x + dx, yb - h, 2, h, cll); fr(c, x + dx + 6, yb - h, 2, h, cd); fr(c, x + dx - 2, yb - h - 3, 12, 3, cl); fr(c, x + dx - 2, yb - h - 3, 12, 1, cll); for (let j = 4; j < h; j += 6) fr(c, x + dx, yb - h + j, 8, 1, cd); }); fr(c, x - 2, yb - 40, 60, 5, cl); fr(c, x - 2, yb - 40, 60, 1, cll); fr(c, x - 2, yb - 36, 60, 1, cd); if (snow) { fr(c, x - 2, yb - 42, 60, 2, '#f6faff'); } };
  ruin(150, HZ + 24); P.ruin = { x: 176, y: HZ - 10 };
  dunes(c, T, HZ + 24, 26, 4.7, ['#e8c885', '#f6dca4', '#d0a462'], .15, rnd);
  groundBands(c, T, HZ + 30, snow ? SNOW_G : E.cold ? ['#c8c0b0', '#b8b0a0', '#a89f90', '#988f80'] : ['#ead08e', '#e2c47e', '#d6b46c', '#c8a45c'], rnd);
  for (let k = 0; k < 20; k++) { const y = HZ + 38 + k * 4.5; for (let x = 0; x < PW; x += 1) { const yy = y + Math.sin(x * .09 + k * 1.7) * 1.6; if ((x + k) % 3) fr(c, x, yy, 1, 1, T(snow ? '#c0d2e6' : '#c8a460')); if ((x * 3 + k) % 11 === 0) fr(c, x, yy - 1, 1, 1, T(snow ? '#ffffff' : '#f6e2b0')); } }
  pathBand(c, T, rnd, snow ? ['#dce6f1', '#c0d0e2', '#aabcd2'] : ['#f0d79a', '#d8b878', '#c4a062'], { rocks: '#b8946a' });
  cactus(c, T, 22, 224, 44, snow, !snow && !E.night); cactus(c, T, 236, 186, 32, snow, !snow); cactus(c, T, 118, 172, 20, snow, false);
  rock(c, T, 70, 226, 26, 14, '#b88a5a', snow); rock(c, T, 196, 224, 20, 10, '#c8986a', snow);
  /* skull + dry grass */
  fr(c, 96, 210, 8, 5, T('#f0ead8')); fr(c, 97, 211, 2, 2, T('#3a2a18')); fr(c, 101, 211, 2, 2, T('#3a2a18')); fr(c, 96, 210, 8, 1, '#ffffff'); fr(c, 97, 215, 6, 2, T('#e0d8c0'));
  for (let i = 0; i < 18; i++) { const x = rnd() * PW, y = 190 + rnd() * 34; fr(c, x, y - 5, 1, 5, T('#b8a050')); fr(c, x + 1, y - 4, 1, 4, T('#98803c')); fr(c, x - 1, y - 3, 1, 3, T('#c8b060')); }
};
B.beach = function (c, E, T, rnd, P) {
  const snow = E.snow, lit = E.night;
  const seaTop = HZ - 2, seaBot = 178;
  /* ocean (static base gradient; waves animated) */
  const o1 = E.night ? '#0c2a5a' : E.wet ? '#3a5a78' : '#2a9ad0', o2 = E.night ? '#08204a' : E.wet ? '#2a4a68' : '#2088c0', o3 = E.night ? '#061a3c' : E.wet ? '#223c58' : '#176ea8';
  for (let y = seaTop; y < seaBot + 4; y++) { const f = (y - seaTop) / (seaBot - seaTop); fr(c, 0, y, PW, 1, E.kind === 'fog' ? T(W.hexMix(o1, o3, f), .4 * (1 - f)) : W.hexMix(o1, o3, f)); }
  /* far island + sailboat marker */
  ridge(c, T, seaTop + 1, 14, 3.9, '#4a8a6a', .55, { down: 0 });
  ellipse(c, 70, seaTop + 1, 40, 3, T('#e8d49a', .4));
  /* cliff + lighthouse right */
  for (let j = 0; j < 50; j++) { const w = 54 - j * .1 + Math.sin(j * .5) * 3; fr(c, PW - w, seaTop + 14 + j - 8, w, 1, T('#6a5a58')); fr(c, PW - w, seaTop + 14 + j - 8, 5, 1, T('#8a7a76')); fr(c, PW - 12, seaTop + 14 + j - 8, 12, 1, T('#463a38')); if (j % 7 === 3) fr(c, PW - w + 10, seaTop + 14 + j - 8, 8, 1, T('#463a38')); }
  fr(c, PW - 54, seaTop + 4, 54, 3, T(snow ? '#f6faff' : '#4a8a4a')); fr(c, PW - 54, seaTop + 4, 54, 1, T(snow ? '#ffffff' : '#74b868'));
  lighthouse(c, T, E, PW - 30, seaTop + 6, lit || E.dusk || E.kind === 'fog' || E.kind === 'storm'); P.lh = { x: PW - 30, y: seaTop + 6 - 79 };
  /* sand */
  const sandC = snow ? ['#eef3f9', '#dfe8f3', '#cfdcec', '#bccce0'] : E.cold ? ['#d8d0bc', '#c8c0aa', '#b8b098', '#a8a088'] : ['#f2dca0', '#ead294', '#dcc384', '#cdb474'];
  P.shoreY = seaBot;
  for (let x = 0; x < PW; x++) { const sy = Math.round(seaBot + Math.sin(x * .05) * 3 + Math.sin(x * .15) * 1.3); fr(c, x, sy, 1, PH - sy, T(sandC[0])); fr(c, x, sy, 1, 4, T(W.hexMix(sandC[0], '#7a6a4a', .35))); fr(c, x, sy + 4, 1, 3, T(W.hexMix(sandC[0], '#7a6a4a', .15))); }
  groundBands(c, T, seaBot + 12, sandC, rnd);
  stipple(c, T, rnd, seaBot + 12, 225, 120, snow ? '#ffffff' : '#e8d49a', 0, 1); stipple(c, T, rnd, seaBot + 12, 225, 90, snow ? '#b8c8dc' : '#b89c64', 0, 1);
  pathBand(c, T, rnd, snow ? ['#dce6f1', '#c0d0e2', '#aabcd2'] : ['#f6e4b0', '#dcc488', '#c8b070'], { y0: 184, y1: 214 });
  /* palms trunk (fronds animated) + shells + rocks */
  P.palms = [palmTrunk(c, T, 22, 224, 78, .45), palmTrunk(c, T, 238, 232, 60, -.5)];
  rock(c, T, 70, 226, 28, 12, '#7a7a88', snow); rock(c, T, 180, 222, 16, 8, '#8a8a98', snow); rock(c, T, 120, 150, 22, 8, '#6a6a78', snow);
  [[90, 212, '#ff9ab0'], [150, 218, '#fff0e0'], [200, 208, '#ffd8a0'], [40, 212, '#ffb0c8']].forEach(s => { disc(c, s[0], s[1], 2, T(s[2])); fr(c, s[0] - 1, s[1] - 1, 1, 1, '#fff'); });
  fr(c, 130, 202, 16, 5, T('#a07a44')); fr(c, 130, 202, 16, 1, T('#c89a5a')); fr(c, 142, 190, 2, 12, T('#6a4a22')); fr(c, 136, 190, 14, 5, T('#e04a4a')); fr(c, 136, 190, 14, 1, T('#ff8a7a')); fr(c, 140, 195, 6, 1, T('#a02a2a'));
  void 0;
};
B.tundra = function (c, E, T, rnd, P) {
  const lit = E.night, melt = E.hot;
  ridge(c, T, HZ + 6, 78, 5.1, '#9fb6d8', .62, { peaky: true, snow: true, snowLine: .35 });
  ridge(c, T, HZ + 8, 52, 1.7, '#b4c6e2', .5, { peaky: true, snow: true, snowLine: .3, rough: true });
  /* glacier ice shelf */
  for (let x = 0; x < PW; x++) { const h = 6 + Math.round(3 * Math.sin(x * .07) + 2 * Math.sin(x * .21)); fr(c, x, HZ + 8 - h, 1, h + 6, T('#a8dcf0', .25)); fr(c, x, HZ + 8 - h, 1, 2, T('#e0f6ff', .25)); if (x % 6 < 2) fr(c, x, HZ + 8 - h + 4, 1, 5, T('#78bcd8', .25)); }
  for (let i = 0; i < 24; i++) pine(c, T, 6 + i * 10.4 + rnd() * 4, HZ + 14, 14 + rnd() * 12, 11, !melt, .45, .7);
  groundBands(c, T, HZ + 16, melt ? ['#dfe8f2', '#cdd8e4', '#a8a090', '#8a8272'] : SNOW_G, rnd);
  if (melt) { for (let i = 0; i < 26; i++) { const x = rnd() * PW, y = HZ + 36 + rnd() * 80; ellipse(c, x, y, 6 + rnd() * 10, 2 + rnd() * 2, T('#7a7062')); ellipse(c, x, y - 1, 4, 1, T('#9a9082')); } }
  stipple(c, T, rnd, HZ + 20, 225, 140, '#ffffff', 0, 1); stipple(c, T, rnd, HZ + 20, 225, 90, '#a8c0dc', 0, 1);
  for (let k = 0; k < 14; k++) { const y = HZ + 30 + k * 6; for (let x = 0; x < PW; x += 2) { const yy = y + Math.sin(x * .06 + k * 2.3) * 2; fr(c, x, yy, 2, 1, T('#c4d6ea')); } }
  /* frozen pond */
  P.pond = { x: 60, y: HZ + 44, rx: 40, ry: 7 };
  ellipse(c, 60, HZ + 44, 42, 8, T('#9ac8e0')); ellipse(c, 60, HZ + 44, 40, 7, melt ? T('#5a9ac0') : T('#bfe6f6')); ellipse(c, 56, HZ + 43, 24, 3, T('#e6f8ff')); fr(c, 40, HZ + 42, 12, 1, '#ffffff'); fr(c, 70, HZ + 46, 14, 1, T('#9ac8e0'));
  cabin(c, T, E, 160, HZ + 34, lit); P.cabin = { x: 160 + 29, y: HZ + 34 - 44 };
  igloo(c, T, E, 226, HZ + 54, lit);
  pathBand(c, T, rnd, ['#d4e0ee', '#b4c6dc', '#9db2cc'], { y0: 178, y1: 214, rocks: '#8a9ab0' });
  pine(c, T, 14, 214, 44, 26, !melt, 0, .7); pine(c, T, 34, 186, 30, 20, !melt, .12, .7); pine(c, T, 244, 226, 50, 28, !melt, 0, .7);
  crystal(c, T, 100, 226, 18, '#8ae0ff'); crystal(c, T, 108, 228, 12, '#b0f0ff'); crystal(c, T, 94, 228, 9, '#6ac8f0');
  rock(c, T, 190, 224, 24, 12, '#8a9ab0', true); fr(c, 52, 204, 3, 12, T('#7a5a34')); fr(c, 46, 204, 16, 5, T('#a8803e')); fr(c, 46, 203, 16, 2, '#f6faff');
  /* snowman */
  disc(c, 130, 200, 8, '#f4f8fd'); disc(c, 130, 190, 6, '#f4f8fd'); disc(c, 130, 182, 4, '#f4f8fd'); fr(c, 128, 181, 1, 1, '#1a1a2a'); fr(c, 131, 181, 1, 1, '#1a1a2a'); fr(c, 129, 183, 4, 1, '#e8a040'); fr(c, 126, 176, 8, 2, '#2a2a3a'); fr(c, 127, 172, 6, 4, '#2a2a3a'); fr(c, 126, 186, 8, 2, '#d03a3a'); fr(c, 133, 186, 2, 6, '#d03a3a'); fr(c, 128, 190, 1, 1, '#1a1a2a'); fr(c, 128, 195, 1, 1, '#1a1a2a');
  fr(c, 122, 188, 5, 1, '#6a4424'); fr(c, 134, 190, 6, 1, '#6a4424'); disc(c, 130, 200, 8, 'rgba(0,0,0,0)');
  if (melt) { ellipse(c, 130, 208, 14, 3, T('#7a9ab8')); }
};
B.volcano = function (c, E, T, rnd, P) {
  const snow = E.snow;
  ridge(c, T, HZ + 6, 50, 2.8, '#5a4448', .6, { peaky: true, rough: true, snow, snowLine: .7 });
  volcanoCone(c, T, E, 150, HZ + 8, 86, 190); P.crater = { x: 150, y: HZ + 8 - 86 };
  ridge(c, T, HZ + 14, 28, 6.2, '#3a2c30', .3, { rough: true, snow, snowLine: .8 });
  groundBands(c, T, HZ + 14, snow ? ['#d8e0ea', '#c0ccda', '#8a8890', '#4a4048'] : ['#4a3a3e', '#3e3034', '#322a2e', '#262024'], rnd);
  stipple(c, T, rnd, HZ + 16, 225, 200, '#5a484c', 0, 1); stipple(c, T, rnd, HZ + 16, 225, 120, '#1c1618', 0, 1); stipple(c, T, rnd, HZ + 16, 225, 60, '#7a6064', 0, 1);
  /* lava river cracks (static glow base; pulse animated) */
  P.lava = [];
  const river = (x0, y0, x1, y1, w) => { const n = 60; for (let i = 0; i <= n; i++) { const f = i / n, x = x0 + (x1 - x0) * f + Math.sin(f * 9) * 5, y = y0 + (y1 - y0) * f; P.lava.push([x, y, w * (1 - .3 * f)]); fr(c, x - w, y - 1, w * 2, 3, '#2a1010'); fr(c, x - w + 1, y, w * 2 - 2, 2, '#d8401a'); fr(c, x - w + 2, y, w * 2 - 4, 1, '#ff9a2a'); if (i % 5 === 0) fr(c, x - 1, y, 2, 1, '#ffe27a'); } };
  river(60, HZ + 20, 20, 205, 4); river(210, HZ + 20, 236, 190, 3); river(120, HZ + 24, 90, 150, 2);
  P.lavaPool = { x: 36, y: 214 }; ellipse(c, 36, 214, 22, 6, '#2a1010'); ellipse(c, 36, 214, 20, 5, '#d8401a'); ellipse(c, 36, 214, 14, 3, '#ff9a2a'); ellipse(c, 36, 213, 6, 1, '#ffe27a');
  pathBand(c, T, rnd, snow ? ['#dce6f1', '#c0d0e2', '#aabcd2'] : ['#5a484c', '#463a3e', '#342a2e'], { y0: 178, y1: 214, rocks: '#7a6a70' });
  for (let i = 0; i < 30; i++) { const x = 60 + rnd() * 140, y = 180 + rnd() * 32; fr(c, x, y, 1, 1, '#ff6a2a'); if (rnd() < .5) fr(c, x + 1, y, 3, 1, '#2a1c1c'); }
  crystal(c, T, 200, 226, 20, '#9a4aff'); crystal(c, T, 208, 228, 13, '#c88aff'); crystal(c, T, 192, 228, 10, '#7a2adf'); crystal(c, T, 20, 190, 16, '#ff5a3a');
  rock(c, T, 80, 226, 34, 16, '#4a3a40', snow); rock(c, T, 240, 224, 24, 12, '#3a2c30', snow); rock(c, T, 130, 222, 14, 8, '#5a484c', snow);
  /* dead tree */
  const dt = (x, yb, h) => { fr(c, x - 2, yb - h, 4, h, T('#2a2020')); fr(c, x - 2, yb - h, 1, h, T('#4a3838')); fr(c, x - 10, yb - h * .6, 10, 2, T('#2a2020')); fr(c, x - 10, yb - h * .6 - 6, 2, 6, T('#2a2020')); fr(c, x + 2, yb - h * .75, 10, 2, T('#2a2020')); fr(c, x + 10, yb - h * .75 - 8, 2, 8, T('#2a2020')); fr(c, x - 1, yb - h - 5, 2, 5, T('#2a2020')); if (snow) { fr(c, x - 10, yb - h * .6 - 1, 10, 1, '#f6faff'); fr(c, x + 2, yb - h * .75 - 1, 10, 1, '#f6faff'); } };
  dt(232, 214, 54); dt(176, 160, 24);
  for (let i = 0; i < 10; i++) { const x = rnd() * PW, y = 192 + rnd() * 30; fr(c, x, y, 3, 2, '#1c1618'); fr(c, x + 1, y - 1, 2, 1, '#3a2c30'); }
};

/* ---------- scene cache ---------- */
const _cache = {}, _order = [];
function normEnv(env) { return Object.assign({}, env, { wet: env.kind === 'rain' || env.kind === 'storm', snow: env.kind === 'snow' }); }
function getScene(id, env) {
  const E = normEnv(env), key = [id, E.kind, E.night ? 1 : 0, E.dusk ? 1 : 0, E.hot ? 1 : 0, E.cold ? 1 : 0].join('|');
  if (_cache[key]) return _cache[key];
  const sky = document.createElement('canvas'), scn = document.createElement('canvas'); sky.width = scn.width = PW; sky.height = scn.height = PH;
  const sc = sky.getContext('2d'), c = scn.getContext('2d'), stops = skyStops(E, id), hz = stops[4], T = makeT(E, hz), rnd = W.mulberry(hash(id) + 7), P = {};
  for (let y = 0; y < PH; y++) { const f = Math.min(1, y / (HZ + 6)) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(f)); sc.fillStyle = W.hexMix(stops[i], stops[i + 1], f - i); sc.fillRect(0, y, PW, 1); }
  if (E.dusk || (E.night && E.kind === 'clear')) { for (let x = 0; x < PW; x += 2) { sc.fillStyle = 'rgba(255,255,255,.05)'; sc.fillRect(x, HZ - 20 + (x % 6), 1, 1); } }
  B[id](c, E, T, rnd, P);
  if (E.wet) {  /* puddles + wet sheen */
    for (let i = 0; i < 7; i++) { const x = 20 + rnd() * 216, y = 182 + rnd() * 34, w = 8 + rnd() * 16; ellipse(c, x, y, w, 2, T('#6a86a8')); ellipse(c, x - 1, y - 1, w * .6, 1, 'rgba(220,235,255,.5)'); }
  }
  if (E.snow) { for (let i = 0; i < 7; i++) { const x = 10 + rnd() * 230, y = 190 + rnd() * 30; ellipse(c, x, y, 7 + rnd() * 9, 2, '#fbfdff'); ellipse(c, x + 2, y + 1, 5, 1, '#d4e2f2'); } }
  const out = { sky, scn, P, hz }; _cache[key] = out; _order.push(key); if (_order.length > 18) delete _cache[_order.shift()];
  return out;
}
let _thumbCv = null;
W.renderSceneThumb = function (canvas, id, env) {
  if (!_thumbCv) { _thumbCv = document.createElement('canvas'); _thumbCv.width = PW; _thumbCv.height = PH; }
  const t = _thumbCv.getContext('2d'); t.imageSmoothingEnabled = false; W.drawSceneBack(t, env, 5300, { landscape: id, noFire: false });
  const x = canvas.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, canvas.width, canvas.height); x.drawImage(_thumbCv, 0, 0, PW, PH, 0, 0, canvas.width, canvas.height);
};

/* ---------- animated sky ---------- */
const _cloudCache = {};
function cloudSprite(col, shd, w, h, seed) {
  const k = col + shd + w + h + seed; if (_cloudCache[k]) return _cloudCache[k];
  const cv = document.createElement('canvas'); cv.width = w + 4; cv.height = h + 4; const x = cv.getContext('2d'), r = W.mulberry(seed);
  const n = 5 + Math.floor(w / 18);
  for (let i = 0; i < n; i++) { const bx = 8 + (w - 16) * (i / (n - 1)), by = h * .55 - Math.sin(i / (n - 1) * Math.PI) * h * .35, br = h * (.28 + r() * .16); disc(x, bx, by + 1.5, br, shd); }
  for (let i = 0; i < n; i++) { const bx = 8 + (w - 16) * (i / (n - 1)), by = h * .55 - Math.sin(i / (n - 1) * Math.PI) * h * .35, br = h * (.28 + r() * .16); disc(x, bx, by, br, col); }
  x.fillStyle = col; x.fillRect(6, Math.round(h * .55), w - 10, Math.round(h * .22));
  x.fillStyle = shd; x.fillRect(6, Math.round(h * .55) + Math.round(h * .2), w - 10, 2);
  x.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < n; i++) { const bx = 8 + (w - 16) * (i / (n - 1)), by = h * .55 - Math.sin(i / (n - 1) * Math.PI) * h * .35; x.fillRect(bx - 3, by - h * .26, 5, 1); }
  return (_cloudCache[k] = cv);
}
function celestial(E) {
  const d = new Date(), hr = d.getHours() + d.getMinutes() / 60; let f;
  if (E.sim && E.sim !== 'auto') f = .36; else f = E.night ? (((hr < 12 ? hr + 24 : hr) - 19) / 11) : ((hr - 6) / 13);
  f = Math.max(.03, Math.min(.97, f)); return { f, x: 22 + f * (PW - 44), y: HZ - 8 - Math.sin(f * Math.PI) * 86 };
}
function moonPhase() { const days = (Date.now() / 864e5 - 10957.3) % 29.53; return ((days % 29.53) + 29.53) % 29.53 / 29.53; }
function animSky(ctx, E, t, id) {
  const cel = celestial(E), heavy = ['rain', 'storm', 'snow', 'fog', 'cloudy'].includes(E.kind);
  if (E.night) {
    if (E.kind !== 'storm') for (let i = 0; i < 80; i++) {
      if (heavy && i % 3) continue; const sx = (i * 53 + 11) % PW, sy = (i * 31 + 5) % (HZ - 36), tw = Math.sin(t / 500 + i * 1.7), big = i % 11 === 0;
      ctx.fillStyle = tw > .3 ? '#ffffff' : '#8a98c8'; ctx.fillRect(sx, sy, 1, 1);
      if (big && tw > .1) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(sx - 1, sy, 3, 1); ctx.fillRect(sx, sy - 1, 1, 3); }
    }
    if (E.kind === 'clear' && Math.floor(t / 9000) % 3 === 0) { const ph = (t % 9000) / 1400; if (ph < 1) { const sx = 40 + ph * 120, sy = 14 + ph * 40; for (let k = 0; k < 9; k++) { ctx.fillStyle = 'rgba(255,255,255,' + (1 - k / 9) + ')'; ctx.fillRect(sx - k * 2, sy - k, 1, 1); } } }
    if (!['storm', 'rain'].includes(E.kind)) {
      const r = 10, px = cel.x, py = cel.y, ph = moonPhase(), k = Math.max(.22, (1 - Math.cos(ph * 6.2832)) / 2), dim = E.kind === 'clear' ? 1 : .6;
      ctx.globalAlpha = .12 * dim; disc(ctx, px, py, r + 9, '#cfe0ff'); ctx.globalAlpha = .12 * dim; disc(ctx, px, py, r + 5, '#cfe0ff'); ctx.globalAlpha = dim;
      const mc = document.createElement('canvas'); mc.width = mc.height = 40; const m = mc.getContext('2d'); disc(m, 20, 20, r, '#f4f0d8'); disc(m, 16, 17, 2, '#d8d2b4'); disc(m, 24, 23, 3, '#d8d2b4'); disc(m, 22, 14, 1, '#d8d2b4'); disc(m, 14, 24, 1, '#d8d2b4');
      m.globalCompositeOperation = 'destination-out'; const dx = (ph < .5 ? -1 : 1) * 2 * r * k * 1.02; disc(m, 20 + dx, 20, r + 1, '#000'); ctx.drawImage(mc, Math.round(px - 20), Math.round(py - 20)); ctx.globalAlpha = 1;
    }
  } else if (['clear', 'cloudy'].includes(E.kind)) {
    const sx = cel.x, sy = cel.y, r = E.hot ? 11 : 8, dim = E.kind === 'cloudy' ? .55 : 1;
    ctx.globalAlpha = dim * (E.dusk ? .9 : 1);
    ctx.globalAlpha = .1 * dim; disc(ctx, sx, sy, r + 14, E.dusk ? '#ff9a5a' : '#fff2a0'); ctx.globalAlpha = .12 * dim; disc(ctx, sx, sy, r + 8, E.dusk ? '#ff9a5a' : '#fff2a0'); ctx.globalAlpha = dim;
    const rot = t / 2600;
    for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI * 2 / 10, l1 = r + 3, l2 = r + 7 + (i % 2) * 3 + (E.hot ? 3 : 0); for (let k = l1; k <= l2; k += 1) { ctx.fillStyle = E.hot ? '#ffb02e' : '#ffe45e'; ctx.fillRect(Math.round(sx + Math.cos(a) * k), Math.round(sy + Math.sin(a) * k), 1, 1); } }
    disc(ctx, sx, sy, r, E.hot ? '#ff9a1e' : E.dusk ? '#ff8a3a' : '#ffd23a'); disc(ctx, sx, sy, r - 2, E.hot ? '#ffd24a' : E.dusk ? '#ffc060' : '#fff0a0'); disc(ctx, sx - 2, sy - 2, 2, '#fffbe0');
    ctx.globalAlpha = 1;
  }
  if (id === 'tundra' && (E.night || E.dusk) && ['clear', 'cloudy'].includes(E.kind)) {
    for (let b = 0; b < 3; b++) for (let x = 0; x < PW; x += 2) {
      const y0 = 24 + b * 13 + Math.sin(x * .03 + t / 1700 + b * 2) * 10 + Math.sin(x * .09 + t / 900) * 3, hh = 22 + 8 * Math.sin(x * .05 + t / 1300 + b);
      const g = ctx.createLinearGradient(0, y0, 0, y0 + hh); const col = [[90, 255, 170], [120, 200, 255], [190, 120, 255]][b];
      g.addColorStop(0, 'rgba(' + col + ',0)'); g.addColorStop(.35, 'rgba(' + col + ',' + (.22 + .1 * Math.sin(x * .08 + t / 600)).toFixed(2) + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); ctx.fillStyle = g; ctx.fillRect(x, y0, 2, hh);
    }
  }
  const nC = { clear: 3, hot: 2, cloudy: 7, rain: 8, storm: 9, snow: 7, fog: 4 }[E.kind] || 3;
  const cc = E.night ? '#7a86b0' : E.kind === 'storm' ? '#4b4663' : E.kind === 'rain' ? '#76849a' : E.kind === 'cloudy' ? '#c6d1dd' : E.kind === 'snow' ? '#e2e8ef' : E.dusk ? '#ffd0c0' : '#ffffff';
  const cs = W.shade(cc, E.night ? -.3 : -.14);
  for (let i = 0; i < nC; i++) { const w = 40 + (i * 23) % 44, h = 16 + (i * 7) % 10, sp = 2.2 + (i % 3) * 1.4, x = ((i * 71 + t / 1000 * sp) % (PW + 80)) - 50, y = 8 + (i * 17) % 52; ctx.drawImage(cloudSprite(cc, cs, w, h, i * 13 + 5), Math.round(x), y); }
  if (E.kind === 'clear' && !E.night && !E.dusk && id !== 'volcano') for (let i = 0; i < 3; i++) { const bx = ((t / 60 + i * 80) % (PW + 40)) - 20, by = 36 + i * 14 + Math.sin(t / 700 + i) * 3, f = Math.floor(t / 200 + i) % 2; ctx.fillStyle = '#2a2a3a'; const bxr = Math.round(bx), byr = Math.round(by); ctx.fillRect(bxr, byr, 2, 1); ctx.fillRect(bxr - 3, byr - f, 3, 1); ctx.fillRect(bxr + 2, byr - f, 3, 1); ctx.fillRect(bxr - 4, byr - f + 1, 1, 1); ctx.fillRect(bxr + 5, byr - f + 1, 1, 1); }
}

/* ---------- animated scenery (per landscape) ---------- */
const ANIM = {};
ANIM.meadow = function (c, E, t, X, P) {
  if (P.mill) windmillBlades(c, P.mill.x, P.mill.y, t, E.night ? '#8a826a' : '#f0e6c8', E.wet);
  if (P.castle) { const fx = P.castle.x + 1, fy = P.castle.y + 6; fr(c, fx, fy, 1, 8, '#4a3a2a'); for (let i = 0; i < 9; i++) fr(c, fx + 1 + i, fy + Math.sin(t / 220 - i * .6) * (1 + i * .2), 1, 5 - i * .3, i % 3 === 2 ? '#e0645a' : '#c0403a'); }
  if (E.night && !E.wet) fireflies(c, t, 24, 150, 230, 215, 22);
  if (!E.night && E.kind === 'clear' && !E.hot) for (let i = 0; i < 4; i++) { const bx = ((t / 28 + i * 70) % (PW + 30)) - 10, by = 170 + (i * 13) % 36 + Math.sin(t / 300 + i * 2) * 5, f = Math.floor(t / 140 + i) % 2; const col = ['#ffd84a', '#ff8fd0', '#9be0ff', '#ffffff'][i]; fr(c, bx - 2, by - f, 2, 2, col); fr(c, bx + 1, by - f, 2, 2, col); fr(c, bx, by, 1, 2, '#2a2a3a'); }
};
function fireflies(c, t, x0, y0, x1, y1, n) { for (let i = 0; i < n; i++) { const x = x0 + ((i * 97 + Math.sin(t / 1300 + i) * 16 + t / 90 * (i % 3 - 1)) % (x1 - x0) + (x1 - x0)) % (x1 - x0), y = y0 + ((i * 53) % (y1 - y0)) + Math.sin(t / 700 + i * 2) * 8, a = .5 + .5 * Math.sin(t / 420 + i * 1.9); c.globalAlpha = a * .35; fr(c, x - 2, y - 2, 5, 5, '#e8ff7a'); c.globalAlpha = a; fr(c, x, y, 1, 1, '#fffbb0'); fr(c, x, y, 2, 1, '#e8ff7a'); c.globalAlpha = 1; } }
ANIM.forest = function (c, E, t, X, P) {
  if (!E.night && ['clear', 'cloudy', 'hot'].includes(E.kind)) { c.globalAlpha = (E.kind === 'clear' ? .1 : .05) * (1 + .3 * Math.sin(t / 2000)); for (let i = 0; i < 4; i++) { const x0 = 40 + i * 54 + Math.sin(t / 3000 + i) * 6; c.fillStyle = '#fff6b0'; for (let y = 0; y < 190; y += 2) { const sh = y * .35; c.fillRect(x0 + sh, y, 14 + i * 2, 2); } } c.globalAlpha = 1; }
  if (E.night) { fireflies(c, t, 20, 120, 236, 215, 30); if (P.mush) P.mush.forEach((m, i) => { const a = .35 + .25 * Math.sin(t / 700 + i * 1.3); c.globalAlpha = a; disc(c, m[0], m[1], 9, '#5affd0'); c.globalAlpha = 1; fr(c, m[0] - 2, m[1], 4, 2, '#b8fff0'); }); }
  if (!E.night && !E.snow && !E.wet) for (let i = 0; i < 7; i++) { const lx = ((t / 40 + i * 41) % (PW + 20)) - 10, ly = ((t / 28 + i * 37) % 200), sw = Math.sin(t / 400 + i * 2) * 5; fr(c, lx + sw, ly, 2, 1, ['#c8782a', '#d8a030', '#a8582a'][i % 3]); fr(c, lx + sw, ly - 1, 1, 1, '#f0c868'); }
  if (E.wet) for (let i = 0; i < 12; i++) { const x = (i * 23 + 7) % PW, ph = (t / 600 + i * .37) % 1; fr(c, x, 36 + ph * 12, 1, 2, 'rgba(190,225,255,.8)'); }
};
ANIM.desert = function (c, E, t, X, P) {
  const ph = (t / 22000) % 1, x = -20 + ph * (PW + 60), by = 196 + Math.abs(Math.sin(ph * 40)) * -7;
  if (!E.snow && !E.wet) { const rr = ph * 40; disc(c, x, by - 5, 5, E.night ? '#5a4a30' : '#9a7a44'); for (let k = 0; k < 6; k++) { const a = rr + k * 1.05; fr(c, x + Math.cos(a) * 5 - 1, by - 5 + Math.sin(a) * 5, 2, 1, E.night ? '#3a2e1c' : '#6a5028'); } fr(c, x - 3, by - 7, 2, 1, E.night ? '#7a6840' : '#c0a060'); }
  if (!E.night && !E.wet && !E.snow && E.kind !== 'fog') { const bx = ((t / 70) % (PW + 60)) - 20, byy = 38 + Math.sin(t / 900) * 10, f = Math.floor(t / 320) % 2; fr(c, bx, byy, 1, 1, '#2a2020'); fr(c, bx - 4, byy - 1 - f, 4, 1, '#2a2020'); fr(c, bx + 1, byy - 1 - f, 4, 1, '#2a2020'); }
  if (E.night && !E.wet) for (let i = 0; i < 3; i++) { const a = .5 + .5 * Math.sin(t / 900 + i); c.globalAlpha = a * .8; fr(c, 30 + i * 90, 200 + i * 6, 1, 1, '#ffe27a'); c.globalAlpha = 1; }
};
ANIM.beach = function (c, E, t, X, P) {
  const rough = E.kind === 'storm' ? 2.2 : E.wet ? 1.4 : 1, top = HZ - 2, bot = P.shoreY;
  for (let k = 0; k < 15; k++) { const y0 = top + 3 + k * k * .52 + k * 2; if (y0 > bot - 1) break; const amp = (.5 + k * .22) * rough; for (let x = 0; x < PW; x++) { const yy = y0 + Math.sin(x * (.09 - k * .003) + t / (800 - k * 20) + k * 1.9) * amp; const a = ((x + k * 13) % 9) < 4; if (a) { c.fillStyle = E.night ? 'rgba(120,190,255,.22)' : 'rgba(255,255,255,' + (.16 + k * .015) + ')'; c.fillRect(x, Math.round(yy), 1, 1); } if (E.kind === 'storm' && ((x * 3 + k) % 17) === 0) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x, Math.round(yy) - 1, 3, 1); } } }
  if (!E.night && ['clear', 'cloudy'].includes(E.kind)) { const cel = celestial(E); for (let j = 0; j < 22; j++) { const y = top + 4 + j * 2.6, w = 2 + Math.round(Math.abs(Math.sin(t / 300 + j * 1.3)) * (3 + j * .3)); c.fillStyle = 'rgba(255,248,200,' + (.5 - j * .018) + ')'; c.fillRect(Math.round(cel.x - w / 2 + Math.sin(t / 500 + j) * 2), Math.round(y), w, 1); } }
  if (E.night && E.kind !== 'storm') { for (let i = 0; i < 16; i++) { const x = (i * 59 + Math.sin(t / 900 + i) * 6) % PW, y = top + 20 + (i * 31) % 36, a = .4 + .6 * Math.sin(t / 500 + i * 1.7); if (a > .5) { c.globalAlpha = a; fr(c, x, y, 1, 1, '#7affff'); c.globalAlpha = 1; } } }
  const bob = Math.sin(t / 900) * 1.2, bx = 165 + Math.sin(t / 23000) * 9, by = top + 33 + bob;   /* v5.5: out on the water, not up on the far hills */ fr(c, bx - 9, by, 18, 3, '#6a3a22'); fr(c, bx - 9, by, 18, 1, '#9a5a32'); fr(c, bx, by - 20, 1, 20, '#3a2a1a'); for (let j = 0; j < 17; j++) fr(c, bx + 2, by - 19 + j, 8 - j * .35, 1, E.night ? '#8a8aa0' : '#f4f0e6'); for (let j = 0; j < 12; j++) fr(c, bx - 1 - (8 - j * .5), by - 14 + j, 8 - j * .5, 1, E.night ? '#707088' : '#e0d8c8');
  c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(Math.round(bx - 11), Math.round(by + 3), 22, 1); c.fillStyle = E.night ? 'rgba(10,30,70,.5)' : 'rgba(20,90,150,.45)'; c.fillRect(Math.round(bx - 9), Math.round(by + 4), 18, 1);
  /* shore foam */
  for (let x = 0; x < PW; x++) { const sy = Math.round(bot + Math.sin(x * .05) * 3 + Math.sin(x * .15) * 1.3), push = (Math.sin(t / 1100 + x * .02) * .5 + .5) * 3 * rough; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x, sy - 1 - Math.round(push), 1, 2); if (x % 3 === 0) { c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x, sy - 3 - Math.round(push), 1, 1); } }
  /* palms */
  (P.palms || []).forEach((p, pi) => {
    const sway = Math.sin(t / (E.kind === 'storm' ? 220 : 900) + pi) * (E.kind === 'storm' ? 6 : 2.4);
    for (let f = 0; f < 7; f++) {
      const a = -Math.PI / 2 + (f - 3) * .56 + sway * .05, len = 26 + (f % 2) * 4;
      for (let s = 0; s < len; s += .8) { const droop = Math.pow(s / len, 2) * 14, x = p[0] + Math.cos(a) * s + (f - 3) * s * .12, y = p[1] + Math.sin(a) * s * .7 + droop; const col = s > len * .6 ? '#2f8a3a' : '#3fae48'; fr(c, x, y, 2, 2, E.night ? W.hexMix(col, '#0a1a2a', .5) : col); if (s % 3 < 1.2) fr(c, x - 1 + (f < 3 ? 0 : 3), y + 2, 1, 2, E.night ? '#14402a' : '#2a7a34'); }
    }
    fr(c, p[0] - 3, p[1] + 1, 3, 3, E.night ? '#3a2a1a' : '#6a4a22'); fr(c, p[0] + 1, p[1] + 2, 3, 3, E.night ? '#3a2a1a' : '#6a4a22');
  });
  /* lighthouse beam */
  if (P.lh && (E.night || E.dusk || E.kind === 'fog' || E.kind === 'storm')) {
    const a = t / 1700, lx = P.lh.x, ly = P.lh.y + 14; const dirx = Math.cos(a), vis = Math.abs(dirx);
    c.globalAlpha = .22 * vis; c.fillStyle = '#fff6b0'; const L = 110 * (dirx > 0 ? 1 : -1) * Math.max(.2, vis);
    for (let k = 0; k < 40; k++) { const f = k / 40, w = 2 + f * 22; c.fillRect(Math.round(lx + L * f), Math.round(ly - w / 2 + f * 6), 3, Math.round(w)); }
    c.globalAlpha = .35 + .15 * Math.sin(t / 200); disc(c, lx, ly, 14, '#ffee90'); c.globalAlpha = 1;
  }
  if (!E.night && !E.wet && E.kind !== 'fog') for (let i = 0; i < 3; i++) { const gx = ((t / 50 + i * 90) % (PW + 40)) - 20, gy = 40 + i * 14 + Math.sin(t / 600 + i * 3) * 6, f = Math.floor(t / 230 + i) % 2; fr(c, gx - 3, gy - f, 3, 1, '#ffffff'); fr(c, gx + 1, gy - f, 3, 1, '#ffffff'); fr(c, gx, gy, 1, 1, '#ffffff'); fr(c, gx - 3, gy - f + 1, 2, 1, '#c8c8d8'); }
  /* crab */
  const cxp = 150 + Math.sin(t / 2600) * 30, cy = 212; fr(c, cxp - 3, cy - 2, 6, 3, E.night ? '#7a2a22' : '#e0503a'); fr(c, cxp - 4, cy - 4, 2, 2, E.night ? '#7a2a22' : '#e0503a'); fr(c, cxp + 3, cy - 4, 2, 2, E.night ? '#7a2a22' : '#e0503a'); fr(c, cxp - 2, cy - 3, 1, 1, '#fff'); fr(c, cxp + 1, cy - 3, 1, 1, '#fff'); fr(c, cxp - 4, cy + 1, 1, 1, '#a02a1a'); fr(c, cxp + 4, cy + 1, 1, 1, '#a02a1a');
};
ANIM.tundra = function (c, E, t, X, P) {
  if (P.cabin) for (let i = 0; i < 9; i++) { const ph = ((t / 2400) + i / 9) % 1, sx = P.cabin.x + Math.sin(ph * 6 + i) * 3 + ph * 16, sy = P.cabin.y - ph * 40; c.globalAlpha = (1 - ph) * .7; disc(c, sx, sy, 2 + ph * 4, E.night ? '#7a8098' : '#dfe4ec'); } c.globalAlpha = 1;
  if (!E.night && !E.wet) for (let i = 0; i < 60; i++) { const x = (i * 47) % PW, y = 160 + (i * 29) % 60, a = Math.sin(t / 400 + i * 2.1); if (a > .86) { fr(c, x, y, 1, 1, '#ffffff'); fr(c, x - 1, y, 3, 1, 'rgba(255,255,255,.6)'); fr(c, x, y - 1, 1, 3, 'rgba(255,255,255,.6)'); } }
  if (P.pond) { const g = (t / 700) % 1; fr(c, P.pond.x - 30 + g * 50, P.pond.y - 2, 6, 1, 'rgba(255,255,255,.7)'); }
};
ANIM.volcano = function (c, E, t, X, P) {
  const glowA = .5 + .5 * Math.sin(t / 500);
  (P.lava || []).forEach((l, i) => { if (i % 3 === 0) { const a = .35 + .35 * Math.sin(t / 400 + i * .5); c.globalAlpha = a; fr(c, l[0] - l[2], l[1], l[2] * 2, 2, '#ffd24a'); c.globalAlpha = 1; } if (i % 9 === 0 && Math.sin(t / 600 + i) > .6) fr(c, l[0], l[1] - 3 - ((t / 80 + i) % 6), 1, 2, '#ffb03a'); });
  if (P.lavaPool) { const p = P.lavaPool; for (let i = 0; i < 6; i++) { const ph = (t / 900 + i / 6) % 1; if (ph < .3) { fr(c, p.x - 14 + i * 5, p.y - 1, 2, 1, '#fff0a0'); } } c.globalAlpha = .1 + .05 * glowA; disc(c, p.x, p.y, 26, '#ff7a2a'); c.globalAlpha = 1; }
  if (P.crater) { const cx = P.crater.x, cy = P.crater.y; c.globalAlpha = .3 + .15 * glowA + (E.night ? .15 : 0); disc(c, cx, cy + 2, 16, '#ff6a2a'); c.globalAlpha = 1; ellipse(c, cx, cy + 1, 9, 2, '#ff8a2a'); ellipse(c, cx, cy + 1, 5, 1, '#ffe27a');
    for (let i = 0; i < 14; i++) { const ph = ((t / (E.wet ? 1800 : 3000)) + i / 14) % 1, sx = cx + Math.sin(ph * 5 + i) * 7 + ph * (E.kind === 'clear' ? 22 : 10), sy = cy - ph * 70, r = 5 + ph * 10, a = (1 - ph) * .85; c.globalAlpha = a; disc(c, sx, sy, r, E.night ? '#3a2a30' : (i % 2 ? '#5a4a4c' : '#6a5a5c')); c.globalAlpha = a * .6; disc(c, sx - r * .3, sy - r * .3, r * .5, E.night ? '#5a3a34' : '#8a7a7c'); } c.globalAlpha = 1;
    for (let i = 0; i < 18; i++) { const ph = ((t / 1400) + i * .37) % 1, sx = cx + Math.sin(i * 7) * 10 + (ph - .3) * 40 * (i % 2 ? 1 : -1), sy = cy - Math.sin(ph * Math.PI) * 40 + ph * 20; if (ph < .9) { fr(c, sx, sy, 1, 1, ph < .5 ? '#ffd24a' : '#ff6a2a'); if (E.night) { c.globalAlpha = .3; fr(c, sx - 1, sy - 1, 3, 3, '#ff8a2a'); c.globalAlpha = 1; } } } }
  if (E.wet) for (let i = 0; i < 12; i++) { const ph = ((t / 1600) + i / 12) % 1, x = 30 + (i * 53) % 190, y = 214 - ph * 36; c.globalAlpha = (1 - ph) * .5; disc(c, x + Math.sin(ph * 6 + i) * 4, y, 4 + ph * 6, '#dfe6ee'); } c.globalAlpha = 1;
};
function drawDummy(c, T, E) {
  const dx = 216, dy = 204; fr(c, dx - 1, dy - 28, 3, 28, '#7a5226'); fr(c, dx - 1, dy - 28, 1, 28, '#a8783a'); fr(c, dx - 11, dy - 32, 22, 7, '#c9a86a'); fr(c, dx - 11, dy - 32, 22, 1, '#e8cc90'); fr(c, dx - 11, dy - 26, 22, 1, '#a8844a'); fr(c, dx - 7, dy - 42, 14, 11, '#c9a86a'); fr(c, dx - 7, dy - 42, 14, 1, '#e8cc90'); fr(c, dx - 7, dy - 32, 14, 1, '#a8844a'); fr(c, dx - 2, dy - 38, 5, 5, '#e04a4a'); fr(c, dx - 1, dy - 37, 3, 3, '#fff'); fr(c, dx, dy - 36, 1, 1, '#e04a4a'); fr(c, dx - 8, dy - 1, 17, 3, '#7a5226'); fr(c, dx - 8, dy - 1, 17, 1, '#a8783a');
}
function campfire(c, t, x, y, E) {
  const fl = Math.floor(t / 110) % 3;
  c.globalAlpha = .12 + fl * .02; disc(c, x, y - 4, 30, '#ffb040'); c.globalAlpha = .1; disc(c, x, y - 4, 18, '#ffd070'); c.globalAlpha = 1;
  fr(c, x - 9, y, 18, 3, '#3a2412'); fr(c, x - 7, y - 2, 14, 2, '#5a3a1a'); fr(c, x - 7, y - 2, 14, 1, '#7a5228'); fr(c, x - 9, y, 18, 1, '#5a3a1a');
  fr(c, x - 5, y - 10 - fl, 10, 10 + fl, '#e0501a'); fr(c, x - 3, y - 13 - fl, 6, 13 + fl, '#ff8a1a'); fr(c, x - 2, y - 9, 4, 9, '#ffc83d'); fr(c, x - 1, y - 5, 2, 5, '#fff3a0'); fr(c, x - 1, y - 16 - fl, 2, 3, '#ff9a2a');
  for (let i = 0; i < 4; i++) { const ph = ((t / 700) + i * .26) % 1; fr(c, x - 4 + Math.sin(ph * 6 + i) * 4 + i * 2, y - 14 - ph * 26, 1, 1, ph < .6 ? '#ffcf4a' : '#a83a1a'); }
}

/* background compositor */
W.drawSceneBack = function (ctx, env, t, extra) {
  extra = extra || {}; const id = extra.landscape || 'meadow', E = normEnv(env), S = getScene(id, env);
  ctx.drawImage(S.sky, 0, 0); animSky(ctx, E, t, id);
  ctx.drawImage(S.scn, 0, 0);
  (ANIM[id] || (() => { }))(ctx, E, t, extra, S.P);
  if (extra.dummy) drawDummy(ctx, null, E);
  if (E.night && !extra.noFire) { const fx = id === 'beach' ? 214 : 22; campfire(ctx, t, fx, 218, E); }
  /* ground haze + time-of-day vignette */
  if (E.dusk) { ctx.fillStyle = 'rgba(255,120,80,.07)'; ctx.fillRect(0, 0, PW, PH); }
};
W.drawMess = function (ctx, x, y, t, i) {
  ctx.save(); ctx.scale(2, 2);
  const w = Math.round(Math.sin(t / 400 + i) * 0.6);
  ctx.fillStyle = '#1a5a2a'; ctx.fillRect(x - 4.5, y + .5, 10, 3); ctx.fillStyle = '#2a8a3a'; ctx.fillRect(x - 4, y, 9, 3); ctx.fillRect(x - 3 + w, y - 1, 7, 1);
  ctx.fillStyle = '#4fd06a'; ctx.fillRect(x - 3, y - 2, 6, 2); ctx.fillRect(x - 2 + w, y - 3, 4, 1);
  ctx.fillStyle = '#a8ffb8'; ctx.fillRect(x - 2, y - 2, 1, 1); ctx.fillRect(x - 1.5, y - 2.5, .5, .5);
  ctx.fillStyle = '#1a3a22'; ctx.fillRect(x - 1, y - 1, 1, 1); ctx.fillRect(x + 2, y - 1, 1, 1);
  if (Math.floor(t / 600 + i) % 3 === 0) { ctx.fillStyle = '#9ad45a'; ctx.fillRect(x + 4, y - 5 - (Math.floor(t / 200) % 2), 1, 2); }
  ctx.restore();
};
/* Sleeping tent: the Warrior crawls inside a little pixel tent and Z's drift out of the doorway.
   Reacts to snow (roof), rain (drips) and night (a soft lantern glow inside). Character-grid coordinates. */
W.drawTent = function (ctx, x, y, t, env) {
  const E = normEnv(env || {}), w = 30, h = 20, x0 = Math.round(x), y0 = Math.round(y);
  const P = (c, X, Y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(X, Y, ww, hh); };
  const dim = c => E.night ? W.hexMix(c, '#0a1038', .35) : c;
  ctx.save(); ctx.scale(2, 2);
  P('rgba(10,8,30,.28)', x0 - w / 2 - 2, y0, w + 4, 1); P('rgba(10,8,30,.14)', x0 - w / 2 - 4, y0 + 1, w + 8, .5);
  ctx.fillStyle = dim('#d8c8a0'); for (let k = 0; k < 8; k++) { ctx.fillRect(x0 - w / 2 - 4 + k * .5, y0 - 6 + k * .75, .5, .5); ctx.fillRect(x0 + w / 2 + 3.5 - k * .5, y0 - 6 + k * .75, .5, .5); }
  P(dim('#6a4a28'), x0 - w / 2 - 4.5, y0 - 1, 1, 2); P(dim('#6a4a28'), x0 + w / 2 + 3.5, y0 - 1, 1, 2);
  const body = dim('#d0763a'), side = dim('#a85a2a'), lite = dim('#ec9a58'), edge = '#2a1820';
  for (let j = 0; j < h; j++) {
    const half = (j + 1) / h * w / 2, yy = y0 - h + j;
    P(edge, x0 - half - .5, yy, half * 2 + 1, 1);
    P(body, x0 - half, yy, half, 1); P(side, x0, yy, half, 1);
    P(lite, x0 - half, yy, Math.min(1.5, half), 1);
    if (j % 5 === 4) { P(dim('#b8622e'), x0 - half, yy, half, .5); P(dim('#8a4a22'), x0, yy, half, .5); }
  }
  P(dim('#7a3e1c'), x0 - .5, y0 - h, 1, h);
  const dTop = Math.round(h * .38);
  for (let j = dTop; j < h; j++) { const f = (j - dTop) / (h - dTop), half = 1 + f * w * .2; P('#1c1220', x0 - half, y0 - h + j, half * 2, 1); }
  if (E.night) { ctx.globalAlpha = .45 + .1 * Math.sin(t / 500); for (let j = dTop + 4; j < h; j++) { const f = (j - dTop) / (h - dTop), half = f * w * .14; P('#ffb85a', x0 - half, y0 - h + j, half * 2, 1); } ctx.globalAlpha = 1; }
  for (let j = dTop; j < h; j++) { const f = (j - dTop) / (h - dTop), half = 1 + f * w * .2, yy = y0 - h + j; P(dim('#f0b070'), x0 - half - 1.5, yy, 1.5, 1); P(dim('#c0703a'), x0 + half, yy, 1.5, 1); }
  P(dim('#5a3a20'), x0 - w * .2 - 2, y0 - h * .35, 2, 1); P(dim('#5a3a20'), x0 + w * .2, y0 - h * .35, 2, 1);
  P(dim('#6a4f35'), x0 - 3, y0 - 2, 2.5, 2); P(dim('#6a4f35'), x0 + .5, y0 - 2, 2.5, 2); P(dim('#8a6c4a'), x0 - 3, y0 - 2, 2.5, .5); P(dim('#8a6c4a'), x0 + .5, y0 - 2, 2.5, .5);
  P(dim('#6a4a28'), x0 - .5, y0 - h - 4, 1, 4); const fl = Math.floor(t / 300) % 2;
  P(dim('#ffd84a'), x0 + .5, y0 - h - 4, 4, 1); P(dim('#ffd84a'), x0 + .5, y0 - h - 3, 3 - fl, 1);
  if (E.snow) for (let j = 0; j < 7; j++) { const half = (j + 1) / h * w / 2; P(j < 5 ? '#f6faff' : '#dce8f4', x0 - half - .5, y0 - h + j, half * 2 + 1, 1); }
  if (E.wet) for (let i = 0; i < 4; i++) { const ph = ((t / 700) + i * .25) % 1, s = i % 2 ? 1 : -1, dx = x0 + s * (w / 2 + .5); ctx.globalAlpha = 1 - ph; P('#bfe0ff', dx, y0 - 2 + ph * 3, .5, 1); ctx.globalAlpha = 1; }
  ctx.restore();
};
/* kept so any older calls still work; the bed is retired */
W.drawBedroll = function () { };
W.drawBlanket = function () { };
/* foreground weather (drawn after the warrior) */
W.drawSceneFront = function (ctx, env, t, state) {
  const E = normEnv(env);
  if (E.kind === 'rain' || E.kind === 'storm') {
    const n = E.kind === 'storm' ? 150 : 96, sp = E.kind === 'storm' ? .5 : .34, sl = E.kind === 'storm' ? .35 : .15;
    for (let i = 0; i < n; i++) {
      const x0 = (i * 37.7) % (PW + 30), y = ((i * 23.3) % PH + t * sp * (.8 + (i % 4) * .15)) % PH, x = ((x0 - y * sl) % (PW + 30) + PW + 30) % (PW + 30) - 10, big = i % 3 === 0;
      ctx.fillStyle = big ? 'rgba(210,235,255,.85)' : 'rgba(170,205,240,.6)'; ctx.fillRect(Math.round(x), Math.round(y), 1, big ? 6 : 4); ctx.fillRect(Math.round(x) - 1, Math.round(y) + (big ? 6 : 4), 1, 1);
    }
    for (let i = 0; i < 10; i++) { const ph = (t / 330 + i * .43) % 1; if (ph < .5) { const x = (i * 43 + Math.floor(t / 330) * 17) % PW, y = 190 + (i * 11) % 30, r = ph * 8; ctx.strokeStyle = 'rgba(220,238,255,' + (.7 - ph) + ')'; ctx.lineWidth = 1; ctx.strokeRect(Math.round(x - r), Math.round(y - r * .3), Math.round(r * 2), Math.max(1, Math.round(r * .6))); } }
  }
  if (E.kind === 'snow') {
    for (let i = 0; i < 90; i++) {
      const z = 1 + (i % 3) * .5, x = ((i * 29 + Math.sin(t / 700 + i) * 6 + t * .012 * z) % PW + PW) % PW, y = ((i * 17) % PH + t * .035 * z) % PH, s = i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1;
      ctx.fillStyle = i % 4 === 0 ? '#ffffff' : '#e6f0ff'; ctx.fillRect(Math.round(x), Math.round(y), s, s); if (s === 3) { ctx.fillRect(Math.round(x) - 1, Math.round(y) + 1, 5, 1); ctx.fillRect(Math.round(x) + 1, Math.round(y) - 1, 1, 5); ctx.clearRect(Math.round(x) + 1, Math.round(y) + 1, 1, 1); ctx.fillStyle = '#e6f0ff'; ctx.fillRect(Math.round(x) + 1, Math.round(y) + 1, 1, 1); }
    }
  }
  if (E.kind === 'fog') {
    for (let i = 0; i < 6; i++) { const x = ((t / 130 * (1 + i * .2)) + i * 50) % (PW + 140) - 100; const g = ctx.createLinearGradient(0, 100 + i * 16, 0, 120 + i * 16); g.addColorStop(0, 'rgba(235,240,245,0)'); g.addColorStop(.5, 'rgba(235,240,245,.28)'); g.addColorStop(1, 'rgba(235,240,245,0)'); ctx.fillStyle = g; ctx.fillRect(Math.round(x), 100 + i * 16, 140, 20); }
    ctx.fillStyle = 'rgba(230,236,240,.18)'; ctx.fillRect(0, 108, PW, 120);
  }
  if (E.hot && E.kind === 'clear' && !E.night) {
    ctx.fillStyle = 'rgba(255,170,60,.08)'; ctx.fillRect(0, 0, PW, PH);
    for (let i = 0; i < 9; i++) { const y = 140 + i * 8, off = Math.round(Math.sin(t / 220 + i) * 3); ctx.fillStyle = 'rgba(255,240,200,.22)'; ctx.fillRect(20 + off + i * 28, y, 22, 1); ctx.fillRect(140 + off - i * 14, y + 3, 18, 1); }
  }
  if (E.cold && !E.night && E.kind !== 'snow') { ctx.fillStyle = 'rgba(120,170,255,.07)'; ctx.fillRect(0, 0, PW, PH); }
  if (E.night) { ctx.fillStyle = 'rgba(8,12,50,.16)'; ctx.fillRect(0, 0, PW, PH); } else if (E.dusk) { ctx.fillStyle = 'rgba(255,110,70,.06)'; ctx.fillRect(0, 0, PW, PH); }
  if (state && state.flash > 0) {
    ctx.fillStyle = 'rgba(255,255,255,' + Math.min(.85, state.flash) + ')'; ctx.fillRect(0, 0, PW, PH);
    if (state.flash > .5) { let bx = (state.boltX || 50) * 2; ctx.fillStyle = '#fff6a0'; const br = []; for (let y = 0; y < 130; y += 6) { bx += (y % 12 ? 6 : -6) + Math.sin(y) * 2; ctx.fillRect(bx, y, 3, 6); if (y % 36 === 30) br.push([bx, y]); } ctx.fillStyle = '#ffe97a'; br.forEach(b => { for (let k = 0; k < 4; k++) ctx.fillRect(b[0] + k * 4, b[1] + k * 4, 2, 4); }); }
  }
};

/* ---------- particles (positions in character grid; drawn at 2x) ---------- */
W.Particles = {
  list: [],
  add(p) { p.life = p.life || 1000; p.max = p.life; p.vx = p.vx || 0; p.vy = p.vy || 0; p.g = p.g || 0; this.list.push(p); if (this.list.length > 160) this.list.shift(); },
  burst(kind, x, y, n, o) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = (o && o.speed || 25) * (.4 + Math.random() * .8); this.add(Object.assign({ kind, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 10, g: 40, life: 700 + Math.random() * 500 }, o || {})); } },
  update(dt) { const s = dt / 1000; this.list = this.list.filter(p => { p.life -= dt; p.x += p.vx * s; p.y += p.vy * s; p.vy += p.g * s; return p.life > 0; }); },
  draw(ctx, t) {
    ctx.save(); ctx.scale(2, 2);
    for (const p of this.list) {
      const a = p.life / p.max, x = Math.round(p.x), y = Math.round(p.y);
      if (a < .25 && Math.floor(t / 70) % 2) continue;
      switch (p.kind) {
        case 'heart': W.blit(ctx, W.MINI.heart, x, y); break;
        case 'star': W.blit(ctx, W.MINI.star, x - 2, y - 2); break;
        case 'sparkle': W.blit(ctx, W.MINI.sparkle, x, y, null, p.col || '#fff'); break;
        case 'note': W.blit(ctx, W.MINI.note, x, y, null, p.col || '#ffd84a'); break;
        case 'drop': W.blit(ctx, W.MINI.drop, x, y); break;
        case 'tear': ctx.fillStyle = '#7ec8ff'; ctx.fillRect(x, y, 1, 2); break;
        case 'zzz': ctx.globalAlpha = Math.min(1, a * 1.5); W.blit(ctx, W.MINI.Z, x + .5, y + .5, null, '#2a2458'); W.blit(ctx, W.MINI.Z, x, y, null, '#e8ecff'); ctx.globalAlpha = 1; break;
        case 'puff': ctx.globalAlpha = a; W.blit(ctx, W.MINI.puff, x, y, null, '#f4f8ff'); ctx.globalAlpha = 1; break;
        case 'anger': W.blit(ctx, W.MINI.anger, x, y); break;
        case 'plus': W.blit(ctx, W.MINI.plus, x, y); break;
        case 'coin': W.blit(ctx, W.MINI.coin, x, y); break;
        case 'ring': { ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.lineWidth = .5; const r = (1 - a) * (p.r || 24) + 2; ctx.strokeRect(Math.round(p.x - r) + .25, Math.round(p.y - r * .5) + .25, Math.round(r * 2), Math.round(r)); break; }
        case 'dust': ctx.globalAlpha = a; ctx.fillStyle = '#e8d8b8'; ctx.fillRect(x, y, 2, 2); ctx.globalAlpha = 1; break;
        case 'crumb': ctx.fillStyle = p.col || '#d9a860'; ctx.fillRect(x, y, 1, 1); break;
        case 'bubble': W.blit(ctx, W.MINI.ring, x, y, null, '#bfe9ff'); break;
        case 'conf': ctx.fillStyle = p.col; ctx.fillRect(x, y, 2, 2); break;
        case 'q': W.blit(ctx, ['.www.', 'w...w', '...w.', '..w..', '.....', '..w..'], x, y, null, '#fff'); break;
        case 'excl': W.blit(ctx, W.MINI.exclaim, x, y, null, '#ffd84a'); break;
        case 'splash': ctx.fillStyle = '#bfe3ff'; ctx.fillRect(x, y, 1, 1); ctx.fillRect(x - 1, y + 1, 1, 1); ctx.fillRect(x + 1, y + 1, 1, 1); break;
        case 'ball': W.disc(ctx, x, y, 2, '#ff5a5a'); ctx.fillStyle = '#fff'; ctx.fillRect(x - 1, y - 1, 1, 1); break;
        case 'bolt': W.blit(ctx, ['.yy', 'yy.', '.yy', 'yy.'], x, y); break;
        case 'skull': W.blit(ctx, W.MINI.skullm, x, y); break;
        case 'food': W.drawMini(ctx, p.item, x, y); break;
      }
    }
    ctx.restore();
  },
  clear() { this.list = []; }
};
