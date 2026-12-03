/* Warrior — v4.6
   1. Food and drinks cost more coins.
   2. Weapon picker (before hatching): just the weapon, no little hand squares, with much more detailed pixel art.
   3. During monster fights the Warrior always holds their chosen weapon (not a stick or an instrument).
   4. Settings no longer jumps to the top when you tap something. Screens that SHOULD change
      (like "Summon one now" taking you Home) still do.
   Loads after ui.js and sprite.js (anywhere after the core files). */
(function () {
  'use strict';
  if (!window.W) return;

  /* ---------- 1. prices ---------- */
  const PRICE = {
    bread: 2, apple: 2, cheese: 3, mushroom: 3, drumstick: 5, fish: 5, stew: 7, cake: 8,
    water: 1, milk: 2, juice: 3, cocoa: 4, tea: 4, mana: 8
  };
  [W.FOODS, W.DRINKS].forEach(list => (list || []).forEach(f => {
    f.cost = PRICE[f.id] != null ? PRICE[f.id] : Math.max(2, Math.round((f.cost || 0) * 3 + 2));
  }));

  /* ---------- 2. detailed weapon art ---------- */
  const OUT = '#1a1222';
  function art(id) {
    /* 64x64 half-unit canvas, drawn then outlined */
    const S = 64, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
    const px = (X, Y, col) => { x.fillStyle = col; x.fillRect(Math.round(X), Math.round(Y), 1, 1); };
    const rect = (X, Y, w, h, col) => { x.fillStyle = col; x.fillRect(Math.round(X), Math.round(Y), Math.round(w), Math.round(h)); };
    /* diagonal frame: u runs from bottom-left to top-right, v is across */
    const O = [10, 54], D = [Math.SQRT1_2, -Math.SQRT1_2], N = [Math.SQRT1_2, Math.SQRT1_2];
    const at = (u, v) => [O[0] + D[0] * u + N[0] * v, O[1] + D[1] * u + N[1] * v];
    /* fill a shape given as [u, v] points */
    const poly = (pts, col) => {
      const P = pts.map(p => at(p[0], p[1])); let y0 = 1e9, y1 = -1e9; P.forEach(p => { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
      x.fillStyle = col;
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
        const yc = y + .5, xs = [];
        for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
        xs.sort((p, q) => p - q);
        for (let k = 0; k + 1 < xs.length; k += 2) { const a = Math.round(xs[k]), b = Math.round(xs[k + 1]); if (b > a) x.fillRect(a, y, b - a, 1); }
      }
    };
    const bar = (u0, u1, v0, v1, col) => poly([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], col);
    const line = (u0, v0, u1, v1, col) => { const n = Math.ceil(Math.hypot(u1 - u0, v1 - v0) * 1.5) + 1; for (let i = 0; i <= n; i++) { const p = at(u0 + (u1 - u0) * i / n, v0 + (v1 - v0) * i / n); px(p[0], p[1], col); } };
    const disc = (u, v, r, col) => { const p = at(u, v); x.fillStyle = col; for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); x.fillRect(Math.round(p[0] - w), Math.round(p[1] + dy), w * 2 + 1, 1); } };
    const gem = (u, v, r, col) => { disc(u, v, r, W.shade(col, -.35)); disc(u - .4, v - .4, r - 1, col); const p = at(u - .8, v - .8); px(p[0], p[1], '#ffffff'); };
    const grip = (u0, u1, w, a, b) => { bar(u0, u1, -w, w, a); for (let u = u0 + .5; u < u1; u += 2) line(u, -w, u + 1.2, w, b); };
    const STEEL = ['#eef3fa', '#c6d0de', '#8a96aa', '#5a6478'], GOLD = ['#fff1a8', '#ffd24a', '#d89a20', '#9a6410'], WOOD = ['#c8905a', '#9a6634', '#6e4420', '#4a2c12'];
    const blade = (u0, u1, w, tipL, col) => {          /* straight double-edged blade with fuller */
      poly([[u0, -w], [u1, -w], [u1 + tipL, 0], [u1, w], [u0, w]], col[2]);
      poly([[u0, -w], [u1, -w], [u1 + tipL, 0], [u0, 0]], col[1]);
      poly([[u0, -w], [u1, -w], [u1 + tipL * .55, -w * .45], [u0, -w + .9]], col[0]);
      line(u0 + 1, .3, u1 - 1, .3, col[3]); line(u0 + 1, -.6, u1 - 2, -.6, '#ffffff');
    };
    switch (id) {
      case 'sword': {
        blade(13, 44, 2.6, 7, STEEL);
        bar(10.5, 13, -7.5, 7.5, GOLD[2]); bar(10.5, 12, -7.5, 7.5, GOLD[1]); line(11, -7, 11, 7, GOLD[0]);
        disc(11.8, -7.6, 1.6, GOLD[2]); disc(11.8, 7.6, 1.6, GOLD[2]); gem(11.8, 0, 2.2, '#e8304a');
        grip(3.5, 10.5, 1.8, '#5a3420', '#8a5a34');
        disc(2, 0, 3, GOLD[2]); disc(1.6, -.4, 2, GOLD[1]); gem(1.8, 0, 1.4, '#3a8aff');
        break;
      }
      case 'katana': {
        const curve = u => -Math.pow((u - 14) / 34, 2) * 4;
        for (let u = 14; u < 48; u += .5) { const v = curve(u), w = 1.9 * (u > 44 ? (48 - u) / 4 : 1); bar(u, u + .7, v - w, v + w * .9, STEEL[2]); bar(u, u + .7, v - w, v, STEEL[1]); bar(u, u + .7, v - w, v - w + .8, STEEL[0]); px(...at(u, v + Math.sin(u * 1.3) * .5 + .5), '#ffffff'); }
        bar(13.4, 14.4, -2.2, 2.2, GOLD[2]);
        disc(12.4, 0, 4, '#2a2a34'); disc(12.4, 0, 3, '#4a4a5a'); disc(12.4, 0, 1.2, '#1a1a22'); px(...at(11.5, -2.5), '#8a8aa0');
        bar(1, 11, -1.9, 1.9, '#f2eee4'); for (let u = 1.5; u < 11; u += 2.2) { line(u, -1.9, u + 1.1, 1.9, '#1a1a2a'); line(u + 1.1, -1.9, u, 1.9, '#1a1a2a'); }
        bar(0, 1.2, -2, 2, GOLD[2]);
        line(4, 2, 1, 6, '#d83a4a'); line(5, 2, 3, 7, '#d83a4a'); disc(1, 7, 1, '#d83a4a');
        break;
      }
      case 'dagger': {
        const s = 8;
        blade(s + 9, s + 24, 2.2, 5, STEEL);
        poly([[s + 6.5, -5.5], [s + 9, -3.5], [s + 9, 3.5], [s + 6.5, 5.5], [s + 7.5, 0]], GOLD[2]); bar(s + 7, s + 9, -3.5, 3.5, GOLD[1]);
        disc(s + 7, -5.5, 1, GOLD[0]); disc(s + 7, 5.5, 1, GOLD[0]);
        grip(s + 1.5, s + 7, 1.6, '#3a2a4a', '#6a5a8a');
        disc(s + .6, 0, 2.2, GOLD[2]); gem(s + .6, 0, 1.2, '#3ad87a');
        break;
      }
      case 'axe': {
        bar(0, 40, -1.4, 1.4, WOOD[2]); bar(0, 40, -1.4, -.2, WOOD[1]); line(0, -1, 40, -1, WOOD[0]);
        for (const u of [6, 9, 12]) bar(u, u + 1, -1.6, 1.6, '#3a2414');
        bar(0, 2, -1.8, 1.8, STEEL[2]);
        poly([[28, 1.4], [27, 5], [24, 12], [30, 14.5], [37, 14], [42, 11], [38, 5], [36, 1.4]], STEEL[2]);
        poly([[28, 1.4], [27, 5], [24, 12], [30, 14.5], [33, 6], [33, 1.4]], STEEL[1]);
        line(24.5, 12, 30, 14.2, STEEL[0]); line(30, 14.2, 37, 13.8, STEEL[0]); line(37, 13.8, 41.5, 11, STEEL[0]);
        poly([[29, -1.4], [35, -1.4], [33, -6], [31, -6]], STEEL[2]); poly([[29, -1.4], [32, -1.4], [31.5, -6], [31, -6]], STEEL[1]);
        bar(27.5, 36.5, -1.8, 1.8, '#4a4a5a'); disc(30, 0, .8, GOLD[1]); disc(34, 0, .8, GOLD[1]);
        break;
      }
      case 'hammer': {
        bar(0, 36, -1.4, 1.4, WOOD[2]); bar(0, 36, -1.4, -.2, WOOD[1]); line(0, -1, 36, -1, WOOD[0]);
        grip(1, 10, 1.7, '#5a3420', '#8a5a34'); disc(.6, 0, 2, GOLD[2]);
        bar(32, 44, -9, 9, STEEL[2]); bar(32, 44, -9, 0, STEEL[1]); bar(32, 33.5, -9, 9, STEEL[3]); bar(42.5, 44, -9, 9, STEEL[0]);
        bar(31, 45, -9.5, -7, GOLD[2]); bar(31, 45, 7, 9.5, GOLD[2]); bar(31, 45, -9.5, -8.6, GOLD[1]); bar(31, 45, 7, 7.9, GOLD[1]);
        for (const u of [35, 41]) for (const v of [-4, 3]) { disc(u, v, .9, STEEL[3]); px(...at(u - .3, v - .3), '#ffffff'); }
        gem(38, 0, 2, '#e8304a');
        break;
      }
      case 'spear': {
        bar(-4, 40, -1.1, 1.1, WOOD[2]); bar(-4, 40, -1.1, -.1, WOOD[1]); line(-4, -.8, 40, -.8, WOOD[0]);
        for (const u of [10, 16]) bar(u, u + 3, -1.4, 1.4, '#5a3420');
        bar(-5, -3, -1.5, 1.5, STEEL[3]);
        poly([[40, -2.2], [44, -4.5], [52, -2], [56, 0], [52, 2], [44, 4.5], [40, 2.2]], STEEL[2]);
        poly([[40, -2.2], [44, -4.5], [52, -2], [56, 0], [40, 0]], STEEL[1]); line(42, -3.5, 53, -1.2, STEEL[0]); line(41, 0, 54, 0, STEEL[3]);
        bar(37, 40.5, -2.2, 2.2, GOLD[2]); bar(37, 40.5, -2.2, -1, GOLD[1]); line(38.7, -2.2, 38.7, 2.2, GOLD[3]);
        for (let i = 0; i < 6; i++) line(37, (i - 2.5) * .6, 32 - (i % 3), (i - 2.5) * 1.4 + 2, i % 2 ? '#ff4a5a' : '#c8203a');
        break;
      }
      case 'mace': {
        bar(0, 34, -1.6, 1.6, STEEL[3]); bar(0, 34, -1.6, -.2, STEEL[2]); line(0, -1.2, 34, -1.2, STEEL[1]);
        grip(2, 13, 2, '#5a3420', '#8a5a34'); disc(1, 0, 2.2, GOLD[2]); disc(.6, -.4, 1.2, GOLD[1]);
        bar(32, 35, -2.6, 2.6, GOLD[2]);
        for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, cu = 41 + Math.cos(a) * 6, cv = Math.sin(a) * 6, tu = 41 + Math.cos(a) * 10.5, tv = Math.sin(a) * 10.5; poly([[cu - Math.sin(a) * 2, cv + Math.cos(a) * 2], [tu, tv], [cu + Math.sin(a) * 2, cv - Math.cos(a) * 2]], STEEL[2]); line(cu, cv, tu, tv, STEEL[0]); }
        disc(41, 0, 7, STEEL[2]); disc(40, -1, 5.5, STEEL[1]); disc(39, -2, 2.5, STEEL[0]); px(...at(38.5, -2.5), '#ffffff');
        gem(41, 0, 1.6, '#b46bff');
        break;
      }
      case 'bow': {
        /* the bow stands upright across the frame */
        const cx = 26, top = 6, bot = 58, bend = 13;
        const bx = t => cx + Math.sin(t * Math.PI) * bend * (1 - Math.abs(t - .5) * .4);
        for (let y = top; y <= bot; y++) { const t = (y - top) / (bot - top), X = bx(t), w = t > .42 && t < .58 ? 3 : 2.2; rect(X - w / 2, y, w + .5, 1, WOOD[2]); rect(X - w / 2, y, 1, 1, WOOD[0]); rect(X + w / 2 - .5, y, 1, 1, WOOD[3]); }
        rect(bx(.5) - 2, 28, 4.5, 8, '#5a3420'); for (let y = 28; y < 36; y += 2) rect(bx(.5) - 2, y, 4.5, 1, '#8a5a34');
        for (const [t, s] of [[0, 1], [1, -1]]) { const y = t ? bot : top; rect(bx(t) - 1.5, y - (s > 0 ? 0 : 2), 3, 3, GOLD[2]); rect(bx(t) - 1, y - (s > 0 ? 0 : 2), 1, 1, GOLD[0]); }
        for (let y = top + 1; y < bot; y++) rect(cx + 1, y, 1, 1, '#f4ecd8');
        /* nocked arrow */
        rect(10, 31, 38, 1, WOOD[1]); rect(10, 32, 38, .6, WOOD[3]);
        x.fillStyle = STEEL[1]; x.beginPath(); x.moveTo(48, 28.5); x.lineTo(55, 31.5); x.lineTo(48, 34.5); x.closePath(); x.fill(); rect(48, 30, 4, 1, STEEL[0]);
        for (let i = 0; i < 5; i++) { rect(10 + i, 28 + i * .4, 1, 3 - i * .3, '#e8403a'); rect(10 + i, 32, 1, 3 - i * .3, '#ffffff'); }
        break;
      }
      case 'staff': {
        for (let u = 0; u < 40; u += .5) { const v = Math.sin(u * .35) * .9; bar(u, u + .6, v - 1.6, v + 1.6, WOOD[2]); bar(u, u + .6, v - 1.6, v - .4, WOOD[1]); if (Math.floor(u * 2) % 9 === 0) bar(u, u + .6, v - 1.6, v + 1.6, WOOD[3]); }
        for (const u of [14, 20]) bar(u, u + 2.5, -2.2, 2.2, GOLD[2]);
        line(16, 2, 13, 6, '#3a9a48'); disc(12.5, 6.5, 1.2, '#5cc060');
        bar(-1, 1, -2, 2, GOLD[2]);
        for (const s of [-1, 1]) { line(38, s * 1.5, 44, s * 6, WOOD[2]); line(44, s * 6, 49, s * 4, WOOD[2]); line(38.5, s * 1, 44, s * 5.2, WOOD[1]); }
        disc(46, 0, 6.5, '#2a5aff'); disc(46, 0, 5.5, '#4a8aff'); disc(45, -1, 3.5, '#8ac8ff'); disc(44, -2, 1.5, '#e0f4ff'); px(...at(43.5, -2.5), '#ffffff');
        for (const [u, v] of [[52, -7], [40, -8], [53, 6]]) { const p = at(u, v); rect(p[0], p[1] - 2, 1, 5, '#bfe8ff'); rect(p[0] - 2, p[1], 5, 1, '#bfe8ff'); px(p[0], p[1], '#ffffff'); }
        break;
      }
      default: blade(13, 44, 2.6, 7, STEEL);
    }
    /* outline pass */
    const img = x.getImageData(0, 0, S, S), d = img.data, a = i => d[i * 4 + 3];
    const add = [];
    for (let y = 0; y < S; y++) for (let X = 0; X < S; X++) { const i = y * S + X; if (a(i) > 40) continue; if ((X > 0 && a(i - 1) > 40) || (X < S - 1 && a(i + 1) > 40) || (y > 0 && a(i - S) > 40) || (y < S - 1 && a(i + S) > 40)) add.push(i); }
    add.forEach(i => { d[i * 4] = 26; d[i * 4 + 1] = 18; d[i * 4 + 2] = 34; d[i * 4 + 3] = 255; });
    x.putImageData(img, 0, 0);
    return c;
  }
  const CACHE = {};
  W.weaponArt = id => CACHE[id] || (CACHE[id] = art(id));
  W.weaponIcon = function (canvas, id) {
    const sz = W.fitBitmap ? W.fitBitmap(canvas) : [canvas.width, canvas.height], cw = sz[0], ch = sz[1];
    const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, cw, ch); ctx.imageSmoothingEnabled = false;
    const src = W.weaponArt(id), s = Math.max(1, Math.floor(Math.min(cw, ch) * .92 / 64)), w = 64 * s;
    ctx.drawImage(src, Math.round((cw - w) / 2), Math.round((ch - w) / 2), w, w);
  };
  /* no backgrounds/boxes behind the picker icons either */
  const st = document.createElement('style');
  st.textContent = '.wcard canvas{background:none!important;box-shadow:none!important;border:0!important}';
  document.head.appendChild(st);

  /* ---------- 3. hold the chosen weapon while fighting ---------- */
  const WEAPON_GAMES = ['draw', 'duel', 'splat'];
  if (W.MG && W.MG.open && !W.MG.open._tracked) { const op0 = W.MG.open; W.MG.open = function (id) { W._mgId = id; return op0.apply(this, arguments); }; W.MG.open._tracked = true; }
  const fighting = () => { const e = W.Enemies && W.Enemies.cur, G = W.G; return !!(e && G && !G.sleeping && !G.ko && (e.state === 'fight' || (e.state === 'standoff' && e.brave) || (e.state === 'enter' && false))); };
  let inFight = false;
  const pw0 = W.paintWeapon;
  if (pw0) W.paintWeapon = function (R, tools, id, hx, hy, ang, Lb, tier, pal, t, stick) {
    if (inFight) { stick = false; Lb = Math.max(Lb, 9); tier = Math.max(tier, 1); }
    return pw0.call(this, R, tools, id, hx, hy, ang, Lb, tier, pal, t, stick);
  };
  const dw0 = W.drawWarrior;
  if (dw0) W.drawWarrior = function (ctx, dna, o) {
    /* v5.0: also while training / swinging at home, and in mini-games that use a weapon (Quick Draw, Dummy Duel, Slime Splat) */
    const G = W.G, A = W.Anim, mg = document.querySelector('#overlay-root .mg-screen');
    const home = !mg && A && o && o.pose === A.pose && (fighting() || ['train', 'swing'].includes(A.act));
    const game = !!(mg && G && dna === G.dna && WEAPON_GAMES.includes(W._mgId) && o.pose && o.pose.weapon !== false);
    const fight = o && !o.lying && !(o.pose && o.pose.instrument && !home) && (home || game);
    if (!fight) return dw0.apply(this, arguments);
    const pose = Object.assign({}, o.pose); delete pose.instrument; delete pose.prop; pose.weapon = true;
    inFight = true;
    try {
      const anc = dw0.call(this, ctx, dna, Object.assign({}, o, { pose }));
      /* day 0-1 hatchlings are too small to have a hand drawn for the weapon, so draw it in front of them */
      if ((o.age || 0) < 2 && pw0 && anc) {
        const dir = o.dir || 1, hx = Math.round(o.x), hy = Math.round(o.y) - 5;
        ctx.save(); ctx.scale(2, 2);
        const R = (X, Y, w, h, c) => { if (!c || w <= 0 || h <= 0) return; ctx.fillStyle = c; const xx = dir > 0 ? hx + X : hx - X - w; ctx.fillRect(Math.round(xx * 2) / 2, Math.round((hy + Y) * 2) / 2, Math.max(.5, w), Math.max(.5, h)); };
        const fl = (x0, y0, x1, y1, c, th = .5) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2)); for (let i = 0; i <= n; i++) R(x0 + (x1 - x0) * i / n - th / 2, y0 + (y1 - y0) * i / n - th / 2, th, th, c); };
        const ell = (cx, cy, rx, ry, c) => { for (let y = -ry; y < ry; y += .5) { const w = rx * Math.sqrt(Math.max(0, 1 - ((y + .25) / ry) * ((y + .25) / ry))) * 2; if (w > 0) R(cx - w / 2, cy + y, w, .5, c); } };
        const fp = (pts, c) => { let mn = 1e9, mx = -1e9; pts.forEach(p => { mn = Math.min(mn, p[1]); mx = Math.max(mx, p[1]); }); for (let y = Math.floor(mn * 2) / 2; y <= mx; y += .5) { const yc = y + .25, xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((p, q) => p - q); for (let k = 0; k + 1 < xs.length; k += 2) R(xs[k], y, xs[k + 1] - xs[k], .5, c); } };
        const CL = dna.cls < 0 ? W.CLASS_NEUTRAL : W.CLASSES[dna.cls];
        pw0(R, { fl, fp, ell }, dna.weapon || 'sword', 5, 0, pose.wAng || 30, 7, 1, (CL || W.CLASS_NEUTRAL).p, o.t || 0, false);
        ctx.restore();
      }
      return anc;
    } finally { inFight = false; }
  };

  /* ---------- 4. Settings keeps its scroll position ---------- */
  const view = document.getElementById('v-settings');
  if (view && window.MutationObserver) {
    const scrollers = () => { const out = []; for (let el = view; el && el !== document.documentElement; el = el.parentElement) { const cs = getComputedStyle(el); if (/(auto|scroll)/.test(cs.overflowY) || el.scrollTop > 0) out.push(el); } out.push(document.scrollingElement || document.documentElement); return out; };
    let saved = null, tapAt = 0, restoring = false;
    const save = () => { if (restoring) return; saved = scrollers().map(el => [el, el.scrollTop]); };
    const restore = () => {
      if (!saved || !view.classList.contains('active') || Date.now() - tapAt > 15000) return;
      restoring = true;
      saved.forEach(([el, top]) => { if (Math.abs(el.scrollTop - top) > 1) el.scrollTop = top; });
      requestAnimationFrame(() => { saved && saved.forEach(([el, top]) => { if (Math.abs(el.scrollTop - top) > 1) el.scrollTop = top; }); restoring = false; });
    };
    /* remember where you are */
    document.addEventListener('scroll', () => { if (view.classList.contains('active')) save(); }, true);
    ['pointerdown', 'touchstart', 'change', 'focusin'].forEach(ev => view.addEventListener(ev, () => { if (view.classList.contains('active')) { tapAt = Date.now(); save(); } }, true));
    /* when Settings redraws itself after a tap, put you back where you were */
    new MutationObserver(() => restore()).observe(view, { childList: true });
    /* buttons/selects shouldn't scroll themselves into view on focus */
    view.addEventListener('focusin', e => { const t = e.target; if (t && (t.tagName === 'BUTTON' || t.tagName === 'SELECT')) { const s = saved; setTimeout(() => { if (s === saved) restore(); }, 0); } }, true);
  }
})();
