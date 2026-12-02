/* Warrior — procedural pixel-art character renderer (high-detail, fine-grid, outlined).
   Characters are authored on a coarse grid but rendered at 2x with half-pixel details. Every Warrior is generated from a DNA seed. */
'use strict';

W.blit = function (ctx, rows, x, y, pal, col) {
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j];
    for (let i = 0; i < row.length; i++) {
      const ch = row[i]; if (ch === '.' || ch === ' ') continue;
      ctx.fillStyle = col || (pal && pal[ch]) || W.PAL[ch] || ch;
      ctx.fillRect(x + i, y + j, 1, 1);
    }
  }
};
W.disc = function (ctx, cx, cy, r, col) {
  ctx.fillStyle = col;
  for (let j = -r; j <= r; j += .5) {
    const w = Math.sqrt(Math.max(0, r * r - j * j + r * 0.6));
    ctx.fillRect(cx - w, cy + j, w * 2 + .5, .5);
  }
};
W.MINI = {
  meat: ['.ooo..', 'oooOo.', 'ooooo.', '.ooow.', '...ww.', '....w.'],
  apple: ['..g...', '.rrr..', 'rrrrr.', 'rrrrr.', '.rrr..'],
  bread: ['.nnn..', 'nttnn.', 'ntttn.', '.nnn..'],
  fish: ['..sss.', 'sssssO', '.sssO.', '..ss..'],
  cheese: ['yyyyy.', 'yYyyY.', 'yyyyy.', '.yyy..'],
  stew: ['wwwww.', 'wNNNNw', 'wNnNNw', '.www..'],
  cake: ['..r...', 'mmmmm.', 'wwwww.', 'nnnnn.'],
  mushroom: ['.rrr..', 'rwrwr.', '.rrr..', '..t...', '..t...'],
  cup: ['sxxxs.', 'sxxxs.', '.sss..'],
  heart: ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'],
  star: ['..y..', '.yyy.', 'yyyyy', '.yyy.', '..y..'],
  sparkle: ['.w.', 'www', '.w.'],
  note: ['..ww', '..w.', '..w.', 'ww..', 'ww..'],
  drop: ['.b.', 'bbb', 'bbb', '.b.'],
  tear: ['b', 'b'],
  anger: ['.r.r.', 'rrrrr', '.r.r.', 'rrrrr', '.r.r.'],
  Z: ['www', '..w', '.w.', 'w..', 'www'],
  coin: ['.yy.', 'yYYy', 'yYYy', '.yy.'],
  ring: ['.ww.', 'w..w', 'w..w', '.ww.'],
  puff: ['.ww.', 'wwww', '.ww.'],
  flake: ['.w.', 'www', '.w.'],
  exclaim: ['y', 'y', 'y', '.', 'y'],
  plus: ['.g.', 'ggg', '.g.'],
  skullm: ['.www.', 'wkwkw', '.www.', '.w.w.']
};
const FOOD_MINI = { bread: 'bread', apple: 'apple', drumstick: 'meat', fish: 'fish', cheese: 'cheese', stew: 'stew', cake: 'cake', mushroom: 'mushroom' };
const DRINK_COL = { water: '#6fc8ff', milk: '#ffffff', juice: '#c04fd8', mana: '#4a7bff', cocoa: '#7a4a2a', tea: '#e8a850' };
W.drawMini = function (ctx, id, x, y, frac = 1) {
  if (FOOD_MINI[id]) {
    const rows = W.MINI[FOOD_MINI[id]], cols = Math.ceil(rows[0].length * frac);
    W.blit(ctx, rows.map(r => r.slice(0, cols)), x, y);
  } else if (DRINK_COL[id]) {
    const pal = Object.assign({}, W.PAL, { x: DRINK_COL[id] });
    const rows = W.MINI.cup.slice(Math.min(2, Math.floor((1 - frac) * 2)));
    W.blit(ctx, rows, x, y + Math.min(2, Math.floor((1 - frac) * 2)), pal);
  }
};

/* ---------- DNA ---------- */
W.CLASS_WEAPON = ['sword', 'staff', 'dagger', 'axe', 'mace', 'bow', 'katana', 'axe', 'staff', 'staff', 'sword'];
W.makeDNA = function (seed, gender, race, opts) {
  opts = opts || {};
  const r = W.mulberry(seed);
  const RC = W.RACES[race], male = gender === 'male';
  const maleW = [10, 9, 3, 2, 5, 1, 1, 0, 5, 7, 2, 3, 7, 2, 2], femW = [3, 2, 10, 9, 2, 8, 8, 7, 5, 6, 9, 8, 3, 8, 1];
  const roll = r();
  const rarity = roll < 0.52 ? 'common' : roll < 0.78 ? 'uncommon' : roll < 0.92 ? 'rare' : roll < 0.985 ? 'epic' : 'legendary';
  const hairC = W.wpick(W.HAIR_COLORS, h => h[1], r)[0];
  const weapon = opts.weapon || W.pick(W.WEAPONS, r).id;
  const pool = W.WEAPON_CLASSES[weapon] || [0];
  const cls = r() < .75 ? pool[Math.floor(r() * pool.length)] : Math.floor(r() * W.CLASSES.length);
  const skinIdx = opts.skin != null ? opts.skin : Math.floor(r() * RC.skins.length);
  const dna = {
    seed, gender, race, rarity, weapon,
    skin: skinIdx,
    hair: W.wpick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], i => (male ? maleW : femW)[i] + 1, r),
    hairColor: hairC,
    eyeColor: W.EYE_COLORS[Math.floor(r() * W.EYE_COLORS.length)],
    cls,
    marking: Math.floor(r() * W.MARKINGS.length),
    cape: W.CAPES[Math.floor(r() * W.CAPES.length)],
    faceW: Math.floor(r() * 3) - 1, build: Math.floor(r() * 3) - 1,
    horns: Math.floor(r() * 3), beardType: r(), companion: ['orb', 'bat', 'slime', 'fairy', 'owl'][Math.floor(r() * 5)],
    glowEyes: rarity === 'rare' || rarity === 'epic' || rarity === 'legendary',
    hasCompanion: rarity === 'epic' || rarity === 'legendary',
    aura: rarity === 'legendary', cyberHair: r() < 0.4
  };
  dna.code = (seed >>> 0).toString(36).toUpperCase().slice(-6);
  return dna;
};
W.describeDNA = function (d) {
  const c = d.cls < 0 ? W.CLASS_NEUTRAL : W.CLASSES[d.cls], wid = d.weapon || W.CLASS_WEAPON[d.cls] || 'sword';
  const wp = W.WEAPONS.find(w => w.id === wid);
  return { hair: W.HAIR_NAMES[d.hair], marking: W.MARKINGS[d.marking], cls: c.name, weapon: wp ? wp.name : 'Sword' };
};

/* ---------- drawing tools ---------- */
const sn = v => Math.round(v * 2) / 2;
function mkTools(R) {
  const fl = (x0, y0, x1, y1, c, th = .5) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) R(x0 + (x1 - x0) * i / n - th / 2, y0 + (y1 - y0) * i / n - th / 2, th, th, c);
  };
  const fp = (pts, c) => {
    let mn = 1e9, mx = -1e9; pts.forEach(p => { mn = Math.min(mn, p[1]); mx = Math.max(mx, p[1]); });
    for (let y = Math.floor(mn * 2) / 2; y <= mx; y += .5) {
      const yc = y + .25, xs = [];
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) R(xs[k], y, xs[k + 1] - xs[k], .5, c);
    }
  };
  const ell = (cx, cy, rx, ry, c) => { for (let y = -ry; y < ry; y += .5) { const w = rx * Math.sqrt(Math.max(0, 1 - ((y + .25) / ry) * ((y + .25) / ry))) * 2; if (w > 0) R(cx - w / 2, cy + y, w, .5, c); } };
  return { fl, fp, ell };
}
const TIER_BLADE = ['#a8794a', '#aab4c2', '#d7e3f2', '#ffe08a', '#8ff3ff', '#d8b4ff'];

/* ---------- weapons (shared by the sprite and the weapon picker) ---------- */
W.paintWeapon = function (R, tools, id, hx, hy, angDeg, Lb, tier, pal, t, stick) {
  const { fl, fp, ell } = tools;
  const a = angDeg * Math.PI / 180, ux = Math.sin(a), uy = -Math.cos(a), vx = Math.cos(a), vy = Math.sin(a);
  const at = (u, v = 0) => [hx + ux * u + vx * v, hy + uy * u + vy * v];
  const seg = (u0, v0, u1, v1, c, th) => { const p = at(u0, v0), q = at(u1, v1); fl(p[0], p[1], q[0], q[1], c, th); };
  const dot = (u, v, w, h, c) => { const p = at(u, v); R(p[0] - w / 2, p[1] - h / 2, w, h, c); };
  const poly = (pts, c) => fp(pts.map(p => at(p[0], p[1])), c);
  const ball = (u, v, r, c) => { const p = at(u, v); ell(p[0], p[1], r, r, c); };
  const bc = TIER_BLADE[tier] || TIER_BLADE[1], bh = W.shade(bc, .6), bs = W.shade(bc, -.35), bd = W.shade(bc, -.6);
  const wood = '#7a4f28', woodH = '#b07a44', woodS = '#4e3118', gold = pal[2], goldS = W.shade(pal[2], -.35), goldH = W.shade(pal[2], .5);
  const haft = (u0, u1) => { seg(u0, 0, u1, 0, wood, 1); seg(u0, -.35, u1, -.35, woodH, .5); seg(u0, .4, u1, .4, woodS, .5); };
  switch (stick ? 'stick' : id) {
    case 'stick': haft(-1, Lb - 1); seg(Lb - 3, 0, Lb - 1.5, 1.6, woodH, .5); dot(Lb - 1, 1.8, 1, 1, '#6bbf4a'); dot(Lb - 1.5, 2.2, .5, .5, '#9be06f'); break;
    case 'sword': {
      const bl = Lb + 2, wide = tier >= 2 ? 1.5 : 1;
      seg(1.5, 0, bl - 1, 0, bc, wide);
      poly([[bl - 1.2, -wide / 2], [bl + 1, 0], [bl - 1.2, wide / 2]], bc);
      seg(1.5, -wide / 2 + .25, bl, -wide / 2 + .25, bh, .5);
      seg(1.5, wide / 2 - .25, bl - 1, wide / 2 - .25, bs, .5);
      if (tier >= 1) seg(2.5, 0, bl - 3, 0, bd, .5);
      seg(1, -2.5, 1, 2.5, gold, 1); seg(.5, -2.5, .5, 2.5, goldS, .5); dot(1, -2.5, .5, .5, goldH); dot(1, 2.5, .5, .5, goldH);
      seg(-1.2, 0, .6, 0, '#5a3a22', 1); seg(-.8, -.5, -.8, .5, '#3a2414', .5); seg(-.2, -.5, -.2, .5, '#3a2414', .5);
      ball(-2, 0, .7, gold); dot(-2.2, -.25, .5, .5, goldH);
      if (tier >= 3) dot(1, 0, 1, 1, '#ff5e7a');
      break;
    }
    case 'katana': {
      const bl = Lb + 3;
      for (let u = 2; u <= bl; u += .5) { const v = -(u - 2) * (u - 2) * 0.014; dot(u, v, 1, 1, tier >= 2 ? '#e8f0ff' : '#c9d0da'); dot(u, v - .45, .5, .5, '#ffffff'); dot(u, v + .5, .5, .5, '#8794a8'); }
      dot(bl + .3, -(bl - 2) * (bl - 2) * 0.014, .5, .5, '#fff');
      ball(1.5, 0, 1.6, gold); ball(1.5, 0, .7, goldS); dot(1.5, -1.5, .5, .5, goldH);
      seg(-2.5, 0, .5, 0, '#2a2230', 1); for (let u = -2; u < .5; u += 1) dot(u, 0, .5, 1, pal[0]);
      dot(-3, 0, 1, 1, gold);
      break;
    }
    case 'dagger': {
      const bl = Math.round(Lb * .62) + 1;
      seg(1, 0, bl - .5, 0, bc, 1); poly([[bl - 1, -.5], [bl + .8, 0], [bl - 1, .5]], bc); seg(1, -.25, bl, -.25, bh, .5); seg(1, .4, bl - 1, .4, bs, .5);
      seg(.6, -1.8, .6, 1.8, gold, .5 + .5); seg(-1.2, 0, .3, 0, '#5a3a22', 1); seg(-.8, -.5, -.8, .5, '#3a2414', .5); ball(-1.8, 0, .6, gold);
      break;
    }
    case 'axe': {
      haft(-2.5, Lb + 2);
      poly([[Lb - 1.6, .4], [Lb + .6, 3.4], [Lb - .6, 6.4], [Lb - 5.8, 5.8], [Lb - 6.6, 3.2], [Lb - 5.2, .4]], bc);
      seg(Lb + .6, 3.4, Lb - .6, 6.4, bh, .5); seg(Lb - .6, 6.4, Lb - 5.8, 5.8, bh, .5); seg(Lb - .2, 3.4, Lb - .2, 5.4, bh, .5);
      seg(Lb - 5, 1.2, Lb - 1.6, 1.2, bs, .5); seg(Lb - 4.4, 2.8, Lb - 1.8, 3.8, bd, .5); seg(Lb - 5.6, 5.2, Lb - 2, 4.8, bs, .5);
      poly([[Lb - 1.8, -.5], [Lb - .4, -2.2], [Lb - 4.2, -.5]], bs); dot(Lb - 2.5, 0, .5, .5, goldH);
      seg(Lb - 1.5, -.5, Lb - 5, -.5, gold, .5); dot(Lb - 3, 3, .5, .5, '#fff');
      break;
    }
    case 'hammer': {
      haft(-2.5, Lb + 3);
      poly([[Lb - .5, -3.2], [Lb + 3.5, -3.2], [Lb + 3.5, 3.2], [Lb - .5, 3.2]], bc);
      poly([[Lb - .5, -3.2], [Lb + 3.5, -3.2], [Lb + 3.5, -2.4], [Lb - .5, -2.4]], bh);
      poly([[Lb - .5, 2.4], [Lb + 3.5, 2.4], [Lb + 3.5, 3.2], [Lb - .5, 3.2]], bs);
      seg(Lb + 1.5, -3.2, Lb + 1.5, 3.2, gold, .5); dot(Lb + 1.5, 0, 1, 1, goldH);
      poly([[Lb + 3.5, -1.4], [Lb + 4.8, 0], [Lb + 3.5, 1.4]], bs); poly([[Lb - .5, -1.2], [Lb - 1.6, 0], [Lb - .5, 1.2]], bs);
      break;
    }
    case 'spear': {
      haft(-3, Lb + 5);
      poly([[Lb + 4.5, -1.3], [Lb + 8.6, 0], [Lb + 4.5, 1.3], [Lb + 3.6, 0]], bc);
      seg(Lb + 4.5, -.7, Lb + 8, 0, bh, .5); seg(Lb + 4.5, .6, Lb + 7, .1, bs, .5); seg(Lb + 4.5, 0, Lb + 7.4, 0, bd, .5);
      seg(Lb + 3.5, -.9, Lb + 3.5, .9, gold, .5); seg(Lb + 3.2, -.9, Lb + 3.2, .9, goldS, .5);
      const fl2 = Math.sin((t || 0) / 260);
      seg(Lb + 3, 0, Lb + 1.8, 1.6 + fl2 * .4, '#d83a3a', .5); seg(Lb + 3, .3, Lb + 2.4, 2.2 + fl2 * .4, '#a02828', .5);
      break;
    }
    case 'mace': {
      haft(-2.5, Lb);
      ball(Lb + 1.2, 0, 2.7, tier >= 2 ? gold : '#9aa0aa'); ball(Lb + 1.2, 0, 1.9, tier >= 2 ? goldS : '#6a7080'); ball(Lb + .8, -.6, .9, tier >= 2 ? goldH : '#c8ccd4');
      dot(Lb + .4, -.8, .5, .5, '#fff');
      [[0, -3.2], [0, 3.2], [3.4, 0], [-1, 0]].forEach(s => dot(Lb + 1.2 + s[0], s[1], 1, 1, bc));
      [[2.2, -2.2], [2.2, 2.2], [-1.8, -2.2], [-1.8, 2.2]].forEach(s => dot(Lb + 1.2 + s[0], s[1], .5, .5, bh));
      break;
    }
    case 'bow': {
      const H = Lb + 4, u0 = 1.5;
      for (let s = -1; s <= 1; s += .06) { const u = u0 + s * H / 2, v = 2.4 * (1 - s * s) + .3; dot(u, v, 1, 1, '#7a4a20'); dot(u, v - .4, .5, .5, woodH); }
      seg(u0 - H / 2, .3, u0 + H / 2, .3, '#f2efe6', .5);
      dot(u0, 2.7, 1.6, 1.6, '#4e3118'); dot(u0, 2.3, 1.6, .5, '#8a5a2e');
      dot(u0 - H / 2, .3, 1, 1, gold); dot(u0 + H / 2, .3, 1, 1, gold);
      seg(u0 - 3.5, .3, u0 + 4, .3, '#c8a878', .5); poly([[u0 + 4, -.4], [u0 + 5.4, .3], [u0 + 4, 1]], '#d0d8e0'); seg(u0 - 3.5, -.3, u0 - 2.5, -.9, '#e04a4a', .5);
      break;
    }
    case 'staff': {
      haft(-3, Lb + 4);
      seg(Lb + 2.5, 0, Lb + 4.6, -1.8, woodH, .5); seg(Lb + 2.5, 0, Lb + 4.6, 1.8, woodH, .5); seg(Lb + 2.3, -.8, Lb + 2.3, .8, gold, .5);
      const gl = .55 + .35 * Math.sin((t || 0) / 220);
      ball(Lb + 5, 0, 3.6, 'rgba(155,224,255,' + (0.1 + .12 * gl).toFixed(2) + ')');
      ball(Lb + 5, 0, 1.8, pal[3]); ball(Lb + 5, 0, 1.1, W.shade(pal[3], .4)); dot(Lb + 4.5, -.6, .5, .5, '#fff');
      break;
    }
  }
};

/* ---------- layers + outline ---------- */
const _layers = {};
function getLayer(w, h) {
  const k = w + 'x' + h;
  if (!_layers[k]) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; _layers[k] = { c, x }; }
  return _layers[k];
}
function outline(L, rx, ry, rw, rh) {
  if (rw <= 0 || rh <= 0) return;
  const id = L.getImageData(rx, ry, rw, rh), d = id.data, n = rw * rh, a = new Uint8Array(n);
  for (let i = 0; i < n; i++) a[i] = d[i * 4 + 3];
  for (let y = 0; y < rh; y++) for (let x = 0; x < rw; x++) {
    const i = y * rw + x; if (a[i] > 30) continue;
    let j = -1;
    if (x > 0 && a[i - 1] > 200) j = i - 1; else if (x < rw - 1 && a[i + 1] > 200) j = i + 1; else if (y > 0 && a[i - rw] > 200) j = i - rw; else if (y < rh - 1 && a[i + rw] > 200) j = i + rw;
    if (j < 0) continue;
    const o = i * 4, s = j * 4;
    d[o] = d[s] * .30 + 14; d[o + 1] = d[s + 1] * .26 + 10; d[o + 2] = d[s + 2] * .34 + 24; d[o + 3] = 255;
  }
  L.putImageData(id, rx, ry);
}

/* ---------- Warrior renderer ---------- */
W.drawWarrior = function (ctx, dna, o) {
  const cw = ctx.canvas.width, ch = ctx.canvas.height, lay = getLayer(cw, ch), L = lay.x;
  L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(0, 0, cw, ch);
  L.save(); L.scale(2, 2); ctx.save(); ctx.scale(2, 2);
  const anc = paint(L, ctx, dna, o);
  ctx.restore(); L.restore();
  const cx = Math.round(o.x) * 2, fy = Math.round(o.y) * 2;
  const rx = Math.max(0, cx - 110), ry = Math.max(0, fy - 150), rw = Math.min(cw - rx, 220), rh = Math.min(ch - ry, 176);
  outline(L, rx, ry, rw, rh);
  ctx.drawImage(lay.c, 0, 0);
  return anc;
};

function paint(L, M, dna, o) {
  const age = o.age || 0, t = o.t || 0, dir = o.dir || 1;
  const P = Object.assign({ bob: 0, legs: 0, armF: 0, armB: 0, wAng: 18, eyes: 'open', mouth: 'smile', look: 0, headDy: 0, blush: 0 }, o.pose || {});
  const RC = W.RACES[dna.race], CL = dna.cls < 0 ? W.CLASS_NEUTRAL : W.CLASSES[dna.cls], pal = CL.p, male = dna.gender === 'male';
  const traits = o.traits || [], pers = o.pers || {}, build = o.build || 0;
  const has = id => traits.indexOf(id) >= 0;
  const weaponId = dna.weapon || W.CLASS_WEAPON[dna.cls] || 'sword';
  const g = Math.min(1, age / 45), sz = RC.size;
  let [sk, sh, hi] = RC.skins[dna.skin % RC.skins.length];
  if (o.sick) { sk = W.hexMix(sk, '#9fd36a', .5); sh = W.hexMix(sh, '#6fa63a', .5); hi = W.hexMix(hi, '#c4e890', .5); }
  const skD = W.shade(sk, -.38);
  const gray = age > 42 ? Math.min(1, (age - 42) / 50) : 0;
  const hc = gray ? W.hexMix(dna.hairColor, '#e8e8f0', gray * .85) : dna.hairColor, hcS = W.shade(hc, -.3), hcH = W.shade(hc, .34), hcD = W.shade(hc, -.5);
  const DK = '#1d1626';
  const tier = age >= 100 ? 5 : age >= 60 ? 4 : age >= 35 ? 3 : age >= 15 ? 2 : age >= 5 ? 1 : 0;
  const hasHead = age >= 4, headband = age >= 2 && age < 4, shell = age < 2;
  const hasCape = age >= 10, hasWeapon = age >= 2;
  const oneHand = ['sword', 'axe', 'mace', 'dagger', 'spear'].indexOf(weaponId) >= 0;
  const hasShield = !!CL.shield && age >= 12 && oneHand;
  const hairExt = Math.min(3, Math.floor(age / 8));
  const legH = Math.max(2, Math.round((2 + g * 5) * sz));
  const bodyH = Math.max(5, Math.round((5 + g * 5) * sz));
  const headH = Math.max(10, Math.round((10.5 + g * 2.5) * sz));
  const hw = Math.max(10, 2 * Math.round((5.6 + g * 1.6 + (RC.stocky > 0 ? .6 : RC.stocky < 0 ? -.2 : 0) + dna.faceW * .4) * sz));
  const bw = Math.max(6, 2 * Math.round((3.3 + g * 1.5 + (RC.stocky > 0 ? 1 : 0) + dna.build * .5 + build * .5) * sz));
  const armH = Math.max(3, Math.round((3 + g * 3) * sz));
  const legW = bw >= 10 ? 3 : 2;
  const sit = P.legs === 3;
  const LH = sit ? 2 : legH;
  const bodyBot = -LH, bodyTop = bodyBot - bodyH;
  const headBot = bodyTop + 2, hT = headBot - headH + (P.headDy || 0);
  const eyeY = hT + Math.round(headH * 0.5), mouthY = hT + Math.round(headH * 0.78);
  const ex = Math.round(hw * 0.28);
  const sy = bodyTop + 1;

  let cx = Math.round(o.x), fy = Math.round(o.y + (P.bob || 0));
  const gx = cx, gy = Math.round(o.y);
  /* soft ground shadow (on the main canvas, no outline) */
  if (!o.noShadow) {
    M.fillStyle = 'rgba(10,8,30,.26)';
    const sw = o.lying ? 22 : bw + 8; for (let j = 0; j < 3; j++) { const w = sw - j * 3; M.fillRect(gx - w / 2, gy - 1 + j * .5 + (o.lying ? 0 : 0), w, .5); }
    M.fillStyle = 'rgba(10,8,30,.14)'; M.fillRect(gx - (sw + 4) / 2, gy - 1.5, sw + 4, .5);
  }
  const R = (x, y, w, h, c) => {
    if (!c || w <= 0 || h <= 0) return;
    L.fillStyle = c; const X = dir > 0 ? cx + x : cx - x - w;
    L.fillRect(sn(X), sn(fy + y), Math.max(.5, sn(w)), Math.max(.5, sn(h)));
  };
  const both = (x, y, w, h, c) => { R(x, y, w, h, c); R(-x - w, y, w, h, c); };
  const RS = (side, u, y, w, h, c) => R(side > 0 ? bw / 2 + u : -(bw / 2 + u) - w, y, w, h, c);
  const { fl, fp, ell } = mkTools(R);
  /* lying down: line the head up with the pillow (right end of the bedroll), whatever size the Warrior is */
  if (o.lying) { const tot = LH + bodyH + headH - 2, fx = cx + 10 + Math.round(headH / 2) - tot; W.lyingFeetX = fx; W.lyingGeo = { feetX: fx, neckX: fx - bodyTop, headX: fx - hT, cy: fy - 5, half: Math.max(hw, bw) / 2, ground: Math.round(o.y) }; L.translate(fx, fy - 5); L.rotate(Math.PI / 2); cx = 0; fy = 0; }

  /* aura + wings go on the main canvas, behind the character */
  if (o.glow || dna.aura) {
    const pulse = 0.14 + 0.07 * Math.sin(t / 280);
    M.globalAlpha = Math.min(0.4, pulse * (dna.aura ? 1.6 : (o.glow || 0.8)));
    M.fillStyle = dna.aura ? '#ffd24a' : '#7dffc0'; const rr = Math.round(14 + g * 6 + Math.sin(t / 300));
    for (let j = -rr; j <= rr; j++) { const w = Math.floor(Math.sqrt(rr * rr - j * j)); M.fillRect(gx - w, gy - 16 + j, w * 2, 1); }
    M.globalAlpha = 1;
  }
  if (has('wings') && !o.lying) {
    const flap = Math.sin(t / 360) * .14;
    for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
      const bx = gx + side * (bw / 2 + 1), by = gy + bodyTop + 3 + i * 1.1 + (P.bob || 0), a = 1.05 - i * .24 + flap, len = 15 - i * 1.5;
      for (let s = 0; s <= len; s += .5) { M.globalAlpha = .85 - s / len * .3; M.fillStyle = s > len * .7 ? '#8fe0ff' : '#f0fbff'; M.fillRect(sn(bx + side * Math.cos(a) * s), sn(by - Math.sin(a) * s), 1.5, 1.5); }
    }
    M.globalAlpha = 1;
  }
  if (has('orbs') && !o.lying) {
    ['#7ee8ff', '#ffd84a', '#ff8fd0'].forEach((c, i) => {
      const ang = t / 520 + i * 2.1, x = gx + Math.cos(ang) * (hw / 2 + 5), y = gy + hT + 4 + Math.sin(ang) * 3 + (P.bob || 0);
      M.globalAlpha = .28; M.fillStyle = c; M.fillRect(sn(x - 1.5), sn(y - 1.5), 3, 3); M.globalAlpha = 1; M.fillRect(sn(x - .5), sn(y - .5), 1, 1); M.fillStyle = '#fff'; M.fillRect(sn(x - .5), sn(y - .5), .5, .5);
    });
  }

  /* dragonkin tail */
  if (dna.race === 'dragonkin') {
    const sw = Math.round(Math.sin(t / 350) * 1);
    R(bw / 2 - 1, bodyBot - 3, 3, 2, sk); R(bw / 2 + 1, bodyBot - 2 + sw, 3, 2, sk); R(bw / 2 + 3, bodyBot - 4 + sw, 2, 3, sh); R(bw / 2 + 4, bodyBot - 6 + sw, 2, 2, sh);
    R(bw / 2 + 5, bodyBot - 8 + sw, 2, 2, '#ffb347'); R(bw / 2 + 5, bodyBot - 8 + sw, 1, .5, '#ffe29a'); R(bw / 2 - 1, bodyBot - 3, 3, .5, hi);
  }
  /* cape */
  if (hasCape) {
    const cw = bw + 4, chh = bodyH + Math.round(LH * 0.9) - 1, sw = Math.round(Math.sin(t / 420) * 1);
    const cc = dna.cape, cs = W.shade(cc, -.32), ch2 = W.shade(cc, .25);
    R(-cw / 2, bodyTop + 1, cw, chh, cc); R(cw / 2 - 2, bodyTop + 1, 2, chh, cs); R(-cw / 2, bodyTop + 1, .5, chh, ch2);
    for (let i = 2; i < cw - 1; i += 2.5) R(-cw / 2 + i, bodyTop + 2, .5, chh - 1, cs);
    for (let i = 0; i < cw; i += 2) R(-cw / 2 + i, bodyTop + 1 + chh, 1, 1 + ((i / 2 + (sw > 0 ? 1 : 0)) % 2), cs);
    R(-cw / 2, bodyTop + chh - .5, cw, .5, W.shade(pal[2], -.1));
    if (tier >= 2) R(-cw / 2, bodyTop + 1, cw, 1, pal[2]);
  }
  /* hair behind the head */
  const ext = hairExt, showHair = !(dna.race === 'cyber' && dna.cyberHair) && dna.hair !== 14;
  const backHair = () => {
    switch (dna.hair) {
      case 2: R(-hw / 2 - 1, hT + 3, hw + 2, headBot - hT - 3 + Math.round(bodyH * .6) + ext, hc); R(hw / 2 - 1, hT + 3, 2, headBot - hT - 3 + Math.round(bodyH * .6) + ext, hcS); for (let j = 0; j < 8; j += 2) R(-hw / 2 + j + 1, hT + 5, .5, 5 + ext, hcH); break;
      case 3: { const s = Math.round(Math.sin(t / 300) * 1); R(hw / 2 - 1, hT + 2, 3, 3, hc); R(hw / 2 + 1 + s, hT + 4, 2, 5 + ext, hc); R(hw / 2 + s, hT + 7 + ext, 2, 2, hcS); R(hw / 2 - 1, hT + 3, 3, 1, pal[2]); R(hw / 2 + 1 + s, hT + 4, .5, 4, hcH); break; }
      case 6: R(-hw / 2 - 1, hT + 2, hw + 2, headH - 1, hc); R(-hw / 2 - 1, hT + 2, .5, headH - 2, hcH); break;
      case 7: both(-hw / 2 - 3, hT + 4, 3, 5 + ext, hc); both(-hw / 2 - 3, hT + 4, 3, 1, pal[2]); both(-hw / 2 - 3, hT + 5, .5, 4 + ext, hcH); break;
      case 8: R(-hw / 2 - 2, hT - 3, hw + 4, Math.round(headH * .7) + 2, hc); R(-hw / 2 - 1, hT - 4, hw + 2, 1, hc); break;
      case 10: for (const s of [-1, 1]) { const bx = s < 0 ? -hw / 2 - 2 : hw / 2; for (let j = 0; j < 7 + ext; j++) { R(bx, hT + 4 + j, 2, 1, j % 2 ? hc : hcS); R(bx + (j % 2 ? 0 : 1), hT + 4 + j, .5, 1, hcH); } R(bx, hT + 11 + ext, 2, 1, pal[2]); R(bx, hT + 12 + ext, 2, 1, hcS); } break;
      case 11: ell(0, hT - 1.5, hw / 2 + 3.5, 6.5, hc); ell(-1, hT - 3, hw / 2 + 1.5, 3, hcH); for (let i = 0; i < 9; i++) R(-hw / 2 - 2 + (i * 2.7) % (hw + 4), hT - 6 + (i * 1.9) % 7, 1, .5, hcS); break;
      case 13: R(-hw / 2 - 1, hT + 3, hw + 2, headBot - hT - 3 + Math.round(bodyH * .7) + ext, hc); for (let j = 0; j < hw; j += 2) R(-hw / 2 + j, hT + 5, .5, 7 + ext, j % 4 ? hcH : hcS); break;
    }
    if (dna.race === 'dwarf' && !male) both(-hw / 2 - 1, hT + 6, 2, 6 + ext, hc);
  };
  if (showHair) backHair();
  if (hasHead && dna.cls === 2) R(-hw / 2 - 1, hT - 1, hw + 2, headH + 1, pal[0]);

  /* legs */
  const bootC = tier >= 1 ? W.shade(pal[1], -.1) : '#6a4f35', legC = tier >= 1 ? pal[1] : '#8a6c4a';
  const robe = (dna.cls === 1 || dna.cls === 8 || dna.cls === 9) && tier >= 1;
  const lxL = -bw / 2 + 1, lxR = bw / 2 - 1 - legW;
  if (sit) {
    R(lxL - 1, -2, legW + 2, 2, bootC); R(lxR - 1, -2, legW + 2, 2, bootC); R(lxL, -3, legW, 1, legC); R(lxR, -3, legW, 1, legC);
    R(lxL - 1, -2, legW + 2, .5, W.shade(bootC, .3)); R(lxR - 1, -2, legW + 2, .5, W.shade(bootC, .3)); R(lxL - 1, -.5, legW + 2, .5, DK); R(lxR - 1, -.5, legW + 2, .5, DK);
  } else {
    const liftL = P.legs === 1 ? 1 : 0, liftR = P.legs === 2 ? 1 : 0;
    [[lxL, liftL, -1], [lxR, liftR, 0]].forEach(([lx, lift, ox]) => {
      R(lx, -LH, legW, LH - 2 - lift, legC); R(lx + legW - .5, -LH, .5, LH - 2 - lift, W.shade(legC, -.3)); R(lx, -LH, .5, LH - 2 - lift, W.shade(legC, .2));
      R(lx + ox, -2 - lift, legW + 1, 2, bootC); R(lx + ox, -2 - lift, legW + 1, .5, W.shade(bootC, .4)); R(lx + ox, -.5 - lift, legW + 1, .5, DK);
      R(lx + ox + legW, -1.5 - lift, .5, 1, W.shade(bootC, -.3)); R(lx + ox, -2.5 - lift, legW + 1, .5, W.shade(bootC, -.2));
    });
    if (robe) { R(-bw / 2 - 1, -LH, bw + 2, LH - 2, pal[0]); R(-bw / 2 - 1, -3, bw + 2, 1, pal[2]); R(bw / 2, -LH, 1, LH - 2, W.shade(pal[0], -.25)); for (let i = 1; i < bw + 1; i += 2) R(-bw / 2 - 1 + i, -LH + 1, .5, LH - 4, W.shade(pal[0], -.15)); }
  }

  /* body */
  const tunic = tier === 0 ? '#d9c08f' : pal[0], tunS = W.shade(tunic, -.24), tunH = W.shade(tunic, .24);
  R(-bw / 2, bodyTop, bw, bodyH, tunic); R(bw / 2 - 1, bodyTop + 1, 1, bodyH - 1, tunS); R(-bw / 2, bodyTop, bw, 1, tunH); R(-bw / 2, bodyTop + 1, .5, bodyH - 1, tunH);
  for (let j = 2; j < bodyH - 2; j += 2) R(bw / 2 - 2, bodyTop + j, .5, .5, tunS);
  const belt = tier >= 1 ? pal[1] : '#8a6c4a';
  R(-bw / 2, bodyBot - 2, bw, 1, belt); R(-bw / 2, bodyBot - 2, bw, .5, W.shade(belt, .25)); R(-1, bodyBot - 2, 2, 1, tier >= 1 ? pal[2] : '#c9a860'); R(-.5, bodyBot - 1.5, 1, .5, belt); R(-1, bodyBot - 2, 2, .5, '#fff3b0');
  R(bw / 2 - 2.5, bodyBot - 1.5, 2, 1.5, '#7a5a3a'); R(bw / 2 - 2.5, bodyBot - 1.5, 2, .5, '#a07a50');
  if (tier >= 1) {
    switch (dna.cls) {
      case 0: if (tier >= 2) { R(-bw / 2 + 1, bodyTop + 1, bw - 2, bodyH - 4, pal[3]); R(-bw / 2 + 1, bodyTop + 1, .5, bodyH - 4, '#fff'); R(bw / 2 - 2, bodyTop + 1, 1, bodyH - 4, W.shade(pal[3], -.3)); R(-1, bodyTop + 2, 2, 2, pal[2]); R(-.5, bodyTop + 2, .5, .5, '#fff3b0'); R(-bw / 2 + 1, bodyTop + 1, bw - 2, .5, '#fff'); for (const s of [-1, 1]) R(s * (bw / 2 - 1.5) - .25, bodyTop + 2, .5, .5, pal[2]); } else { R(-bw / 2 + 1, bodyTop + 1, bw - 2, 1, pal[3]); } break;
      case 1: for (let i = 0; i < 4; i++) R(-bw / 2 + 1 + ((i * 3) % (bw - 2)), bodyTop + 1 + (i * 2) % Math.max(1, bodyH - 3), 1, 1, pal[2]); R(-bw / 2, bodyTop, bw, 1, pal[2]); R(-bw / 2 + 2, bodyTop + 3, .5, .5, pal[3]); R(bw / 2 - 3, bodyTop + 4, .5, .5, pal[3]); break;
      case 2: for (let i = 0; i < Math.min(bodyH - 3, bw - 2); i++) { R(-bw / 2 + 1 + i, bodyTop + 1 + i, 1, 1, pal[2]); R(bw / 2 - 2 - i, bodyTop + 1 + i, 1, 1, pal[2]); } R(-bw / 2, bodyTop + 1, 1, bodyH - 3, '#14141c'); break;
      case 3: R(-bw / 2, bodyTop, bw, 2, '#e8dcc0'); for (let i = 0; i < bw; i += 2) R(-bw / 2 + i, bodyTop + 2, 1, 1, '#e8dcc0'); R(-bw / 2, bodyTop + 2, bw, .5, '#b8a888'); R(-1, bodyTop + 3, 2, 1, pal[2]); break;
      case 4: R(-1, bodyTop + 1, 2, bodyH - 3, pal[2]); R(-3, bodyTop + 3, 6, 1, pal[2]); R(-1, bodyTop + 1, .5, bodyH - 3, '#fff3b0'); R(-3, bodyTop + 3, 6, .5, '#fff3b0'); break;
      case 5: for (let i = 0; i < Math.min(bodyH - 3, bw - 2); i++) R(-bw / 2 + 1 + i, bodyTop + 1 + i, 1, 1, '#7a5a30'); R(-bw / 2 + 2, bodyTop - 1, 2, 2, '#7a5a30'); R(-bw / 2 + 2, bodyTop - 1, 2, .5, '#a88050'); break;
      case 6: for (let j = 2; j < bodyH - 2; j += 2) R(-bw / 2, bodyTop + j, bw, 1, pal[1]); R(-1, bodyTop + 1, 2, bodyH - 4, pal[2]); for (let j = 2; j < bodyH - 2; j += 2) R(-bw / 2, bodyTop + j, bw, .5, W.shade(pal[1], .3)); break;
      case 7: R(-bw / 2, bodyTop, bw, 2, '#e0e0e0'); for (let i = 0; i < bw; i += 2) R(-bw / 2 + i, bodyTop + 2, 1, 1, '#e0e0e0'); for (let i = 1; i < bw; i += 3) R(-bw / 2 + i, bodyBot - 2, 1, 1, '#fff'); R(-bw / 2, bodyTop + 2, bw, .5, '#9a9aa8'); break;
      case 8: R(-bw / 2, bodyTop, bw, .5, pal[3]); [[-bw / 2 + 1, 2], [bw / 2 - 3, 3], [-1, 4], [-bw / 2 + 2, 5.5]].forEach(p => { R(p[0], bodyTop + p[1], 2, 1, pal[3]); R(p[0] + .5, bodyTop + p[1] - .5, 1, .5, W.shade(pal[3], .3)); }); fl(-bw / 2 + 1, bodyTop + 1, bw / 2, bodyBot - 3, '#3a2a18', .5); break;
      case 9: for (let i = 0; i < bw / 2 - .5; i++) { R(-bw / 2 + 1 + i, bodyTop + 1 + i, 1, 1, pal[2]); R(bw / 2 - 2 - i, bodyTop + 1 + i, 1, 1, pal[2]); } R(-bw / 2, bodyBot - 3, bw, 2, '#c05a14'); R(-bw / 2, bodyBot - 3, bw, .5, '#f0a050'); break;
      case 10: for (let j = 1; j < bodyH - 2; j += 2) R(-bw / 2, bodyTop + j, bw, 1, '#f0ece4'); R(-bw / 2, bodyTop, 2, bodyH - 2, pal[0]); R(bw / 2 - 2, bodyTop, 2, bodyH - 2, pal[0]); R(-bw / 2 + 2, bodyTop, .5, bodyH - 2, pal[2]); R(bw / 2 - 2.5, bodyTop, .5, bodyH - 2, pal[2]); break;
    }
    if (tier >= 2 && [0, 4, 6, 7].includes(dna.cls)) both(-bw / 2 - 1, bodyTop, 3, 2, pal[3]);
  }
  if (tier >= 3) { R(-1, bodyTop + Math.round(bodyH / 2) - 1, 2, 2, tier >= 4 ? '#8ff3ff' : '#ff5e7a'); R(-1, bodyTop + Math.round(bodyH / 2) - 1, .5, .5, '#fff'); }
  if (tier >= 4) { M.globalAlpha = .5 + .3 * Math.sin(t / 250); R(-bw / 2 - 1, bodyTop, 1, bodyH, tier >= 5 ? '#d8b4ff' : '#8ff3ff'); R(bw / 2, bodyTop, 1, bodyH, tier >= 5 ? '#d8b4ff' : '#8ff3ff'); M.globalAlpha = 1; }
  const scarfOn = P.scarf || has('scarf');
  if (scarfOn) { const sc = P.scarf ? '#e04a4a' : W.shade(dna.cape, .1); R(-bw / 2 - 1, bodyTop - 1, bw + 2, 3, sc); R(-bw / 2 - 1, bodyTop + 1, bw + 2, 1, W.shade(sc, -.3)); R(-bw / 2 - 1, bodyTop - 1, bw + 2, .5, W.shade(sc, .3)); R(bw / 2 - 1, bodyTop + 2, 2, 4, sc); R(bw / 2 - 1, bodyTop + 4, 2, 1, '#fff'); R(bw / 2 - 1, bodyTop + 5.5, 2, .5, W.shade(sc, -.3)); }
  if (has('furcollar')) { const fc = '#ece2cc'; R(-bw / 2 - 2, bodyTop - 1, bw + 4, 2.5, fc); for (let i = 0; i < bw + 4; i++) R(-bw / 2 - 2 + i, bodyTop + 1.5, .5 + (i % 2) * .5, 1 + (i % 3 === 0 ? .5 : 0), fc); R(-bw / 2 - 2, bodyTop + 1, bw + 4, .5, '#b8a888'); for (let i = 0; i < bw + 3; i += 2) R(-bw / 2 - 2 + i, bodyTop - .5, .5, .5, '#fff'); }

  /* arms */
  const armSleeve = tier === 0 ? '#d9c08f' : ([0, 6, 7].includes(dna.cls) ? pal[1] : pal[0]);
  const armTarget = st => {
    if (typeof st === 'object') return st;
    switch (st) {
      case 1: return { u: armH - 1, y: sy };
      case 2: return { u: 1, y: sy - armH + 1 };
      case 3: return { u: armH - 2, y: sy - armH + 2 };
      case 5: return { u: Math.round(hw / 2 - bw / 2 - 1), y: mouthY - 1 };
      case 6: return { u: 2, y: sy + armH - 4 };
      default: return { u: 0, y: sy + armH - 2 };
    }
  };
  const drawArm = (side, st) => {
    if (st === 4) { if (side < 0) return null; R(-bw / 2 + 1, sy + 2, bw - 2, 2, armSleeve); R(-bw / 2 + 1, sy + 2, 2, 2, sk); R(bw / 2 - 3, sy + 2, 2, 2, sk); R(-bw / 2 + 1, sy + 3.5, bw - 2, .5, W.shade(armSleeve, -.3)); return { x: 0, y: sy + 3 }; }
    const tg = armTarget(st), steps = Math.max(Math.abs(tg.u), Math.abs(tg.y - sy), 1);
    for (let i = 0; i < steps; i++) { const uu = Math.round(tg.u * i / steps), yy = Math.round(sy + (tg.y - sy) * i / steps); RS(side, uu, yy, 2, 2, armSleeve); RS(side, uu + 1.5, yy, .5, 2, W.shade(armSleeve, -.28)); RS(side, uu, yy, 1, .5, W.shade(armSleeve, .25)); }
    if (has('armbands')) RS(side, Math.round(tg.u * .3), Math.round(sy + (tg.y - sy) * .3) + .5, 2, 1, pal[2] && tier >= 1 ? pal[2] : '#e0b84a');
    if (tier >= 1) RS(side, tg.u, tg.y - .5, 2, .5, pal[2]);
    RS(side, tg.u, tg.y, 2, 2, sk); RS(side, tg.u + 1.5, tg.y, .5, 2, sh); RS(side, tg.u, tg.y, 1, .5, hi); RS(side, tg.u, tg.y + 1.5, 2, .5, sh);
    RS(side, tg.u + .5, tg.y + 1.5, .5, .5, skD);
    return { x: side > 0 ? bw / 2 + tg.u + 1 : -(bw / 2 + tg.u) - 1, y: tg.y + 1 };
  };
  const handB = drawArm(-1, P.armB);
  const handF = drawArm(1, P.armF);
  if (has('pauldrons') && tier >= 1) { for (const s of [-1, 1]) { RS(s, -1, bodyTop - .5, 4, 3, pal[3]); RS(s, -1, bodyTop - .5, 4, .5, '#fff'); RS(s, 1.5, bodyTop, .5, 2.5, W.shade(pal[3], -.35)); RS(s, -1, bodyTop + 2.5, 4, .5, W.shade(pal[3], -.45)); RS(s, .5, bodyTop + .5, 1, 1, pal[2]); RS(s, .5, bodyTop + .5, .5, .5, '#fff3b0'); } }

  /* head */
  const earsBefore = () => {
    const ey = eyeY;
    switch (dna.race) {
      case 'human': case 'dwarf': both(-hw / 2 - 1, ey - 1, 1, 3, sh); both(-hw / 2 - 1, ey - 1, .5, 1, sk); break;
      case 'elf': both(-hw / 2 - 3, ey - 1, 3, 2, sk); both(-hw / 2 - 4, ey - 2, 2, 1, sk); both(-hw / 2 - 2, ey, 1, 1, sh); both(-hw / 2 - 4.5, ey - 2.5, .5, .5, sk); both(-hw / 2 - 3, ey - 1, 2, .5, hi); break;
      case 'goblin': both(-hw / 2 - 5, ey - 1, 5, 3, sk); both(-hw / 2 - 6, ey - 3, 2, 3, sk); both(-hw / 2 - 4, ey, 2, 1, '#e88aa0'); both(-hw / 2 - 5, ey - 1, 4, .5, hi); both(-hw / 2 - 6.5, ey - 3, .5, 1, sk); break;
      case 'orc': both(-hw / 2 - 2, ey - 1, 2, 3, sk); both(-hw / 2 - 2, ey - 2, 1, 1, sk); both(-hw / 2 - 1.5, ey, .5, 1.5, skD); break;
      case 'dragonkin': both(-hw / 2 - 2, ey - 2, 2, 2, sh); both(-hw / 2 - 3, ey - 3, 1, 1, sh); both(-hw / 2 - 2, ey, 2, 2, sk); both(-hw / 2 - 2, ey - 2, 2, .5, hi); break;
      case 'undead': both(-hw / 2 - 1, ey, 1, 2, sh); break;
      case 'cyber': both(-hw / 2 - 2, ey - 1, 2, 4, '#7d8896'); both(-hw / 2 - 2, ey, 1, 1, '#4af0ff'); both(-hw / 2 - 2, ey - 1, 2, .5, '#aab4c0'); break;
    }
  };
  earsBefore();
  R(-hw / 2 + 1, hT, hw - 2, 1, sk); R(-hw / 2, hT + 1, hw, headH - 2, sk); R(-hw / 2 + 1, hT + headH - 1, hw - 2, 1, sh);
  R(hw / 2 - 1, hT + 2, 1, headH - 3, sh); R(hw / 2 - 1.5, hT + 3, .5, headH - 5, W.shade(sh, -.1)); R(-hw / 2 + 2, hT + 2, 2, 1, hi);
  R(-hw / 2 + 1, hT + 1, hw - 2, .5, hi); R(-hw / 2, hT + 2, .5, headH - 4, hi);
  R(-hw / 2 + 1, hT + headH - 2, hw - 2, .5, W.shade(sk, -.08));
  R(-ex - 1.5, eyeY + 2.5, 1, .5, hi); R(ex + .5, eyeY + 2.5, 1, .5, hi);
  R(-hw / 4, bodyTop + 1.5, hw / 2, .5, 'rgba(0,0,0,.22)');
  if (dna.race === 'orc') R(-hw / 2 + 1, hT + headH - 3, hw - 2, 2, sh);
  if (dna.race === 'dragonkin') { [[-3, hT + 3], [2, hT + 3], [-hw / 2 + 1, eyeY + 3], [hw / 2 - 2, eyeY + 3], [0, hT + 2], [-4.5, hT + 5], [3.5, hT + 5.5]].forEach(p => { R(p[0], p[1], 1, 1, sh); R(p[0], p[1], .5, .5, hi); }); }
  if (dna.race === 'undead') { R(-hw / 2 + 2, mouthY - 2, 1, 3, sh); R(hw / 2 - 3, mouthY - 2, 1, 3, sh); R(-hw / 2 + 1, eyeY + 2, 2, 1, sh); R(hw / 2 - 3, eyeY + 2, 2, 1, sh); R(-3, hT + 2, 1, 2, '#6a7a70'); R(-4, hT + 3, 3, 1, '#6a7a70'); for (let i = 0; i < 4; i++) R(-4 + i, hT + 2.5, .5, 1.5, '#3a4a40'); }
  if (dna.race === 'cyber') { R(hw / 2 - 3, hT + 1, 2, 1, '#4af0ff'); R(-hw / 2 + 1, mouthY + 1, 2, 1, '#6a7480'); R(hw / 2 - 3, mouthY + 1, 2, 1, '#6a7480'); R(0, hT + 1, .5, headH - 3, 'rgba(0,0,0,.25)'); }
  if (dna.race === 'goblin') { R(1, eyeY + 4, .5, .5, skD); R(-3, eyeY + 3, .5, .5, skD); }
  /* markings */
  switch (dna.marking) {
    case 1: [[-ex - 1, eyeY + 2], [-ex + 1, eyeY + 3], [ex, eyeY + 2], [ex - 2, eyeY + 3], [ex + 1, eyeY + 3], [-ex, eyeY + 3.5], [ex - 1, eyeY + 2.5]].forEach(p => R(p[0], p[1], .5, .5, skD)); break;
    case 2: both(-ex - 1, eyeY + 2, 1, 3, pal[2]); both(-ex + 1, eyeY + 2, 1, 3, pal[2]); both(-ex - 1, eyeY + 2, .5, 3, '#fff'); break;
    case 3: both(-ex - 1, mouthY - 2, 3, 1, '#ff9aa8'); both(-ex - .5, mouthY - 2, 2, .5, '#ffc8d0'); break;
    case 4: R(hw / 2 - 4, eyeY - 1, 1, 6, '#2a2a40'); R(hw / 2 - 4, eyeY - 1, .5, 6, '#4a4a70'); break;
    case 5: R(0, hT + 2, 1, 3, '#ffd24a'); R(-1, hT + 3, 3, 1, '#ffd24a'); R(0, hT + 2, .5, .5, '#fff'); break;
    case 6: fl(ex + .5, eyeY + 1, ex + 2, eyeY + 2.5, '#ffe45e', .5); fl(ex + 2, eyeY + 2.5, ex + .5, eyeY + 3, '#ffe45e', .5); fl(ex + .5, eyeY + 3, ex + 1.5, eyeY + 4.5, '#ffe45e', .5); break;
    case 7: R(-.5, hT + 2.5, 1, 2, '#bfe6ff'); R(-1, hT + 3, 1, 1, '#bfe6ff'); R(-.5, hT + 2.5, .5, 2, '#fff'); break;
    case 8: for (let i = 0; i < 3; i++) { both(-ex - 1.5, eyeY + 2 + i, 2.5, .5, '#a82a2a'); } break;
    case 9: [[-ex, eyeY + 3], [ex - .5, eyeY + 3], [-ex - 1.5, eyeY + 4], [ex + 1, eyeY + 4]].forEach((p, i) => { R(p[0], p[1], .5, .5, ['#5ee8ff', '#ff8fd0', '#ffd84a', '#7aff9a'][i]); }); break;
  }
  if (P.blush || pers.warmth > 38) both(-ex - 1, mouthY - 2, 2, 1, P.blush ? '#ff8fa3' : 'rgba(255,143,163,.55)');
  /* brows + eyes */
  const eyeCol = dna.eyeColor;
  const browC = (dna.race === 'undead' || dna.race === 'cyber') ? hcS : hcD;
  const browMode = P.eyes === 'angry' ? 'angry' : P.eyes === 'sad' ? 'sad' : (P.eyes === 'closed' || P.eyes === 'happy' || P.eyes === 'dizzy' || P.eyes === 'blink') ? 'flat' : pers.temper > 28 ? 'angry' : pers.bravery < -28 ? 'sad' : 'flat';
  const brow = s => {
    if (dna.race === 'cyber' && !['happy', 'closed', 'blink', 'dizzy'].includes(P.eyes)) return;
    if (dna.race === 'goblin' || hT + 3 >= eyeY - 2) { }
    const c = s * ex + (P.look || 0), x0 = c - 1, outerX = s < 0 ? x0 : x0 + 1, innerX = s < 0 ? x0 + 1 : x0;
    const by = eyeY - 3;
    if (browMode === 'angry') { R(outerX, by - .5, 1, .5, browC); R(innerX, by + .5, 1, .5, browC); R(innerX + (s < 0 ? .5 : 0), by, .5, .5, browC); }
    else if (browMode === 'sad') { R(outerX, by + .5, 1, .5, browC); R(innerX, by - .5, 1, .5, browC); R(innerX + (s < 0 ? .5 : 0), by, .5, .5, browC); }
    else { R(x0, by, 2, .5, browC); R(outerX + (s < 0 ? 0 : .5), by + .5, .5, .5, browC); }
  };
  if (!has('domino')) { brow(-1); if (!has('eyepatch')) brow(1); } else if (has('domino')) { R(-hw / 2 + 1, eyeY - 2, hw - 2, 4, '#241a34'); R(-hw / 2 + 1, eyeY - 2, hw - 2, .5, '#3a2c50'); R(-hw / 2, eyeY - .5, 1, 1.5, '#241a34'); R(hw / 2 - 1, eyeY - .5, 1, 1.5, '#241a34'); }
  const drawEye = s => {
    const c = s * ex + (P.look || 0), x0 = c - 1, y0 = eyeY - 1, style = P.eyes;
    if (s === 1 && has('eyepatch')) return;
    const lash = !male && dna.race !== 'cyber' && dna.race !== 'undead';
    if (dna.race === 'cyber' && !['happy', 'closed', 'blink', 'dizzy'].includes(style)) return;
    if (has('domino') && !['happy', 'closed', 'blink', 'dizzy'].includes(style)) R(x0 - .5, y0, 3, 3, '#f4f0e8');
    switch (style) {
      case 'happy': R(c - 1.5, eyeY + 1, .5, .5, DK); R(c - 1, eyeY + .5, .5, .5, DK); R(c - .5, eyeY, 1, .5, DK); R(c + .5, eyeY + .5, .5, .5, DK); R(c + 1, eyeY + 1, .5, .5, DK); if (lash) R(s < 0 ? c - 2 : c + 1.5, eyeY + .5, .5, .5, DK); break;
      case 'closed': case 'blink': R(c - 1.5, eyeY + 1, 3, .5, DK); if (lash) { R(s < 0 ? c - 2 : c + 1.5, eyeY + .5, .5, .5, DK); R(s < 0 ? c - 1.5 : c + 1, eyeY + 1.5, .5, .5, DK); } break;
      case 'dizzy': [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]].forEach(p => R(c + p[0] - .5, eyeY + p[1], 1, 1, DK)); break;
      case 'wide': R(c - 1.5, eyeY - 1.5, 3, 3.5, '#fff'); R(c - 1.5, eyeY - 1.5, 3, .5, DK); R(c - .5, eyeY - .5, 1, 1.5, DK); R(c - .5, eyeY - .5, .5, .5, '#fff'); R(c - 1.5, eyeY + 1.5, 3, .5, '#d8d8e8'); break;
      default: {
        if (dna.race === 'undead') { R(x0 - 1, eyeY - 1, 4, 3, '#14101c'); R(x0 - 1, eyeY - 1, 4, .5, '#2a2036'); R(x0 + (s < 0 ? 1 : 0), eyeY, 1, 1, dna.glowEyes ? '#ffffff' : eyeCol); R(x0 + (s < 0 ? 1 : 0), eyeY, 1, 1, '#66ffcc'); R(x0 + (s < 0 ? 1 : 0), eyeY, .5, .5, '#fff'); break; }
        if (dna.race === 'dragonkin') { R(x0, eyeY - 1, 2, 3, DK); R(x0 + (s < 0 ? 0 : 1), eyeY - 1, 1, 3, W.shade(eyeCol, .25)); R(x0 + (s < 0 ? 0 : 1), eyeY, 1, 1, '#fff7c0'); R(x0 + (s < 0 ? 0 : 1) + .25, eyeY - .5, .5, 2, DK); break; }
        const half = pers.vigor < -38 && style === 'open';
        R(x0, y0, 2, .5, DK); R(x0, y0 + .5, 2, 2, eyeCol); R(x0, y0 + .5, 2, .5, W.shade(eyeCol, -.4));
        R(x0 + .5, y0 + 1, 1, 1.5, DK); R(x0, y0 + .5, .5, .5, '#fff'); R(x0 + 1.5, y0 + 1.5, .5, .5, W.shade(eyeCol, .65)); R(x0, y0 + 2.5, 2, .5, W.shade(sk, -.14));
        if (pers.curiosity > 40) R(x0 + .5, y0 + 1, .5, .5, '#fff');
        if (dna.glowEyes) { M.globalAlpha = .55 + .25 * Math.sin(t / 260); R(x0 - 1, eyeY - 1, 4, .5, '#ffffff'); M.globalAlpha = 1; }
        if (lash) { R(s < 0 ? x0 - 1 : x0 + 2, eyeY - 1, 1, .5, DK); R(s < 0 ? x0 - 1 : x0 + 2, eyeY - .5, .5, 1.5, DK); R(s < 0 ? x0 - .5 : x0 + 2, y0, .5, .5, DK); }
        if (half) { R(x0, y0 + .5, 2, 1, sk); R(x0, y0 + 1, 2, .5, DK); }
      }
    }
    if (style === 'angry') { R(x0, eyeY - 1.5, 2, .5, '#ff6a6a'); }
  };
  drawEye(-1); drawEye(1);
  if (dna.race === 'cyber' && !['happy', 'closed', 'blink', 'dizzy'].includes(P.eyes)) {
    R(-hw / 2 + 1, eyeY - 1, hw - 2, 3, '#0e1a26'); R(-hw / 2 + 2, eyeY, hw - 4, 1, '#12384a'); R(-hw / 2 + 1, eyeY - 1, hw - 2, .5, '#223a4e');
    const scan = Math.floor(((t / 90) % (hw - 5))); R(-hw / 2 + 2 + scan, eyeY - 1, 2, 3, '#4af0ff'); R(-hw / 2 + 2 + scan, eyeY, 2, 1, '#b8fbff');
    if (P.eyes === 'wide') R(-hw / 2 + 2, eyeY - 1, hw - 4, 3, '#ff4a4a');
  }
  /* nose */
  if (dna.race === 'goblin') { R(-1, eyeY + 1.5, 2, 2, sh); R(-1, eyeY + 1.5, 1, .5, hi); R(-.5, eyeY + 3, 1, .5, skD); }
  else if (dna.race === 'orc') { R(-1, eyeY + 2, 2, 1.5, sh); R(-1, eyeY + 2, 1, .5, hi); R(-1, eyeY + 3.5, .5, .5, skD); R(.5, eyeY + 3.5, .5, .5, skD); }
  else if (dna.race !== 'cyber' && dna.race !== 'undead') { R(0, eyeY + 2, .5, 1, sh); R(-.5, eyeY + 3, 1.5, .5, skD); R(0, eyeY + 2, .5, .5, hi); }
  else if (dna.race === 'undead') { R(0, eyeY + 2, 1, 1.5, '#222'); }
  /* mouth */
  const lip = W.shade(sk, -.3);
  switch (P.mouth) {
    case 'smile': R(-2, mouthY, 1, 1, DK); R(-1, mouthY + 1, 3, 1, DK); R(2, mouthY, 1, 1, DK); R(-1, mouthY + 1.5, 3, .5, lip); break;
    case 'grin': R(-2, mouthY, 5, 1, DK); R(-1.5, mouthY + .5, 4, 1, '#fff'); R(-1, mouthY + 1.5, 3, 1, '#c24a5a'); R(-1, mouthY + 2.5, 3, .5, DK); R(-2, mouthY - .5, .5, .5, DK); R(2.5, mouthY - .5, .5, .5, DK); break;
    case 'neutral': R(-1, mouthY + 1, 3, 1, DK); R(-1, mouthY + 2, 3, .5, lip); break;
    case 'frown': R(-1, mouthY, 3, 1, DK); R(-2, mouthY + 1, 1, 1, DK); R(2, mouthY + 1, 1, 1, DK); break;
    case 'open': R(-1, mouthY, 3, 2, DK); R(0, mouthY + 1, 1, 1, '#e8566e'); R(-1, mouthY, 3, .5, '#fff'); break;
    case 'o': R(0, mouthY, 2, 2, DK); R(.5, mouthY + 1, 1, .5, '#e8566e'); break;
    case 'chew': { const k = Math.floor(t / 130) % 2; k ? R(-1, mouthY, 3, 2, DK) : R(-1, mouthY + 1, 3, 1, DK); break; }
    case 'wavy': R(-2, mouthY + 1, 1, 1, DK); R(-1, mouthY, 1, 1, DK); R(0, mouthY + 1, 1, 1, DK); R(1, mouthY, 1, 1, DK); R(2, mouthY + 1, 1, 1, DK); break;
    case 'tongue': R(-2, mouthY, 5, 1, DK); R(-1, mouthY + 1, 2, 2, '#e8566e'); R(-1, mouthY + 1, 1, .5, '#ff8fa3'); break;
  }
  if (dna.race === 'undead' && P.mouth !== 'open') for (let i = -2; i <= 2; i += 1) R(i, mouthY + 2, 1, 1, i % 2 ? '#fff' : '#9aa090');
  if (dna.race === 'orc') { both(-3, mouthY - 1.5, 1, 2.5, '#fff7e0'); both(-3, mouthY - 1.5, .5, 2.5, '#fff'); both(-3, mouthY - 1.5, 1, .5, '#d8cfb0'); }
  /* beard */
  const beard = dna.race === 'dwarf' ? (male ? (age >= 3 ? (age >= 10 ? 2 : 1) : 0) : 0)
    : (male && ['human', 'orc', 'undead'].includes(dna.race) && dna.beardType < .45 ? (age >= 30 ? 2 : age >= 14 ? 1 : 0) : 0);
  if (beard === 1) { for (let i = -hw / 2 + 2; i < hw / 2 - 2; i += 2) { R(i, mouthY + 2, 1, 1, hcS); R(i + 1, mouthY + 1, 1, 1, hcS); R(i, mouthY + 2, .5, .5, hc); } }
  if (beard === 2) {
    const bl = (dna.race === 'dwarf' ? 6 : 3) + (dna.race === 'dwarf' ? Math.min(3, Math.floor(age / 20)) : 0);
    R(-hw / 2 + 1, mouthY + 2, hw - 2, 2, hc); R(-hw / 2 + 2, mouthY + 4, hw - 4, bl - 3, hc); R(-hw / 2 + 4, mouthY + bl + 1, hw - 8, 2, hcS);
    R(-hw / 2 + 1, mouthY - 1, 3, 1, hc); R(hw / 2 - 4, mouthY - 1, 3, 1, hc); R(-2, mouthY, 5, 1, hc);
    if (P.mouth === 'open' || P.mouth === 'chew' || P.mouth === 'o') R(-1, mouthY + 1, 3, 1, DK); else R(-1, mouthY + 1, 3, 1, W.shade(hc, -.5));
    R(-hw / 2 + 2, mouthY + 2, 1, bl, hcH); for (let j = 3; j < bl + 2; j += 2) { R(-hw / 2 + 3.5, mouthY + j, .5, 1.5, hcS); R(hw / 2 - 4.5, mouthY + j, .5, 1.5, hcS); }
  }
  /* scars */
  const sc = o.scars || 0;
  if (sc >= 1) { fl(-ex - 2, eyeY - 4, -ex + 2, eyeY + 2, '#c95d6a', 1); R(-ex, eyeY - 1, 1, 1, '#fff2f2'); fl(-ex - 1.5, eyeY - 2.5, -ex + 1.5, eyeY + 1.5, '#e8a0a8', .5); }
  if (sc >= 2) { R(ex - 1, mouthY - 2, 1, 1, '#c95d6a'); R(ex, mouthY - 1, 1, 1, '#c95d6a'); R(ex + 1, mouthY, 1, 1, '#c95d6a'); }
  if (sc >= 3) { R(-2, hT + 2, 2, 1, '#c95d6a'); R(-1, hT + 3, 2, 1, '#c95d6a'); }
  if (age >= 60) { both(-ex - 2, eyeY + 1, 1, .5, W.shade(sh, -.2)); both(-ex - 2, eyeY + 2, 1, .5, W.shade(sh, -.2)); }
  /* hair in front */
  const cap = rows => { R(-hw / 2 + 1, hT - 1, hw - 2, 1, hc); R(-hw / 2, hT, hw, rows, hc); R(-hw / 2 + 3, hT - 1, 3, 1, hcH); R(hw / 2 - 2, hT + 1, 2, rows - 1, hcS); R(-hw / 2 + 1, hT - 1, hw - 2, .5, hcH); R(-hw / 2, hT + rows - .5, hw, .5, hcS); for (let i = 0; i < hw - 2; i += 2) R(-hw / 2 + 1.5 + i, hT + .5, .5, rows - .5, i % 4 ? hcH : hcS); };
  const sburn = len => both(-hw / 2, hT + 2, 1, len, hc);
  if (showHair) switch (dna.hair) {
    case 0: cap(2); R(-hw / 2, hT + 2, 3, 1, hc); R(hw / 2 - 3, hT + 2, 3, 1, hc); sburn(3); break;
    case 1: cap(2); R(-hw / 2 + 1, hT - 3, 2, 2, hc); R(-3, hT - 4, 2, 3, hc); R(0, hT - 5, 2, 4, hc); R(3, hT - 4, 2, 3, hc); R(hw / 2 - 3, hT - 3, 2, 2, hc); for (let i = -hw / 2; i < hw / 2 - 1; i += 3) R(i, hT + 2, 2, 1, hc); R(0, hT - 5, .5, 3, hcH); R(-3, hT - 4, .5, 2, hcH); sburn(3); break;
    case 2: cap(3); both(-hw / 2 - 1, hT + 2, 2, headH - 2, hc); R(0, hT, 1, 2, hcS); both(-hw / 2 - 1, hT + 3, .5, headH - 4, hcH); break;
    case 3: cap(2); R(-hw / 2, hT + 2, 4, 1, hc); R(hw / 2 - 3, hT + 2, 3, 1, hc); sburn(3); break;
    case 4: R(-1, hT - 6, 3, 8, hc); R(0, hT - 7, 1, 1, hc); R(-1, hT - 5, 1, 4, hcH); both(-hw / 2, hT + 1, 1, 2, hcS); R(-1, hT - 6, .5, 8, hcH); R(1, hT - 5, .5, 6, hcS); break;
    case 5: cap(2); R(-2, hT - 4, 4, 3, hc); R(-3, hT - 3, 6, 1, hc); R(-2, hT - 4, 2, 1, hcH); R(-2, hT - 1, 4, 1, pal[2]); R(-hw / 2, hT + 2, 3, 1, hc); sburn(3); R(1.5, hT - 3.5, .5, 2, hcS); break;
    case 6: cap(3); both(-hw / 2, hT + 3, 2, headH - 4, hc); break;
    case 7: cap(2); R(-hw / 2, hT + 2, 4, 1, hc); R(hw / 2 - 4, hT + 2, 4, 1, hc); sburn(3); break;
    case 8: R(-hw / 2 - 1, hT - 3, hw + 2, 5, hc); R(-hw / 2 + 1, hT - 4, hw - 2, 1, hc); R(-hw / 2 + 3, hT - 4, 3, 1, hcH); both(-hw / 2, hT + 2, 1, 3, hc); R(hw / 2 - 2, hT - 2, 2, 3, hcS); for (let i = 0; i < 6; i++) R(-hw / 2 + i * 2.2, hT - 3 + (i % 2) * 1.5, .5, .5, hcH); break;
    case 9: cap(2); R(-hw / 2, hT + 2, hw - 3, 2, hc); R(-hw / 2, hT + 4, 3, 1, hc); R(hw / 2 - 1, hT + 2, 1, 3, hc); R(-hw / 2 + 2, hT + 3, 2, 1, hcH); fl(-hw / 2 + 1, hT + 2, hw / 2, hT + .5, hcS, .5); break;
    case 10: cap(2); sburn(3); R(-hw / 2, hT + 2, 3, 1, hc); R(hw / 2 - 3, hT + 2, 3, 1, hc); break;
    case 11: cap(1); R(-hw / 2 + 1, hT - 2, hw - 2, 2, hc); for (let i = 0; i < 6; i++) R(-hw / 2 + 2 + i * 1.8, hT - 2 + (i % 2), 1, .5, hcH); break;
    case 12: cap(2); R(hw / 2 - 5, hT - 3, 7, 3, hc); R(hw / 2 - 4, hT - 4, 5, 1, hc); R(hw / 2 - 5, hT - 3, 3, .5, hcH); R(hw / 2 - 1, hT - 2, 3, 2, hcS); both(-hw / 2, hT + 2, 1, 2, hcS); break;
    case 13: cap(3); both(-hw / 2 - 1, hT + 2, 2, headH + Math.round(bodyH * .35), hc); R(-1, hT, 1, 3, hcS); R(-hw / 2 - 1, hT + 3, .5, headH, hcH); break;
    case 14: if (RC.stocky < 3) { R(-hw / 2 + 1, hT, hw - 2, 2, W.hexMix(sk, dna.hairColor, .22)); R(-hw / 2 + 2, hT + .5, 3, .5, W.hexMix(hi, dna.hairColor, .1)); } break;
  }
  if (gray > .6 && showHair) { R(-hw / 2 + 2, hT, 1, 2, '#f4f4f4'); R(hw / 2 - 4, hT, 1, 2, '#f4f4f4'); }
  if (age >= 35) { both(-ex - 1, eyeY - 4, 3, .5, W.shade(sh, -.2)); }
  if (dna.race === 'dragonkin') {
    const hc2 = '#f4ead0', hs = '#c9b78e';
    if (dna.horns === 0) { both(-hw / 2 + 1, hT - 3, 2, 3, hc2); both(-hw / 2, hT - 5, 1, 2, hc2); both(-hw / 2 + 1, hT - 3, .5, 3, '#fff'); both(-hw / 2 + 2.5, hT - 2, .5, 2, hs); }
    else if (dna.horns === 1) { both(-hw / 2 - 1, hT - 1, 2, 2, hc2); both(-hw / 2 - 2, hT - 3, 2, 2, hc2); both(-hw / 2 - 2, hT - 4, 1, 1, hs); both(-hw / 2 - 1, hT - 1, .5, 2, '#fff'); }
    else { both(-hw / 2 + 2, hT - 2, 1, 3, hc2); both(-hw / 2 + 1, hT - 3, 1, 1, hs); R(0, hT - 1, 1, 2, hc2); R(0, hT - 1, .5, 2, '#fff'); }
  }
  if (dna.race === 'cyber') {
    if (dna.cyberHair) { R(-hw / 2, hT - 1, hw, 3, '#6a7480'); R(-hw / 2 + 1, hT - 2, hw - 2, 1, '#8a96a4'); both(-hw / 2, hT + 2, 2, 3, '#6a7480'); R(-3, hT - 1, 6, 1, hc); R(-hw / 2 + 1, hT - 2, hw - 2, .5, '#c0ccd8'); }
    R(hw / 2 - 3, hT - 5, 1, 4, '#8793a0'); const on = Math.floor(t / 400) % 2; R(hw / 2 - 4, hT - 7, 3, 2, on ? '#ff4a6a' : '#6a2030'); R(hw / 2 - 4, hT - 7, 1, .5, on ? '#ffb0c0' : '#8a3a4a');
  }
  /* headgear */
  if (shell) {
    R(-hw / 2 + 1, hT - 3, hw - 2, 4, '#fff7e6'); R(-hw / 2, hT + 1, hw, 1, '#fff7e6');
    for (let i = -hw / 2; i < hw / 2; i += 2) R(i, hT + 2, 1, 1, '#fff7e6');
    R(hw / 2 - 3, hT - 3, 2, 4, '#e8d9b8'); R(-3, hT - 1, 1, 1, '#c9b07a'); R(1, hT - 2, 2, 1, '#c9b07a'); R(2, hT, 1, 1, '#c9b07a'); R(-hw / 2 + 2, hT - 3, 2, .5, '#fff');
  } else if (headband) {
    R(-hw / 2, hT + 2, hw, 2, pal[2]); R(hw / 2, hT + 3, 2, 3, pal[2]); R(hw / 2 + 1, hT + 5, 2, 2, pal[2]); R(-hw / 2, hT + 2, hw, .5, W.shade(pal[2], .4)); R(-hw / 2, hT + 3.5, hw, .5, W.shade(pal[2], -.3));
  } else if (hasHead) {
    switch (dna.cls) {
      case 0: R(-hw / 2, hT - 2, hw, 5, pal[3]); R(-hw / 2 + 1, hT - 3, hw - 2, 1, '#fff'); R(-hw / 2, hT + 2, hw, 1, pal[1]); R(-1, hT + 3, 2, 3, pal[3]); R(-1, hT - 6, 2, 3, pal[2]); R(0, hT - 7, 1, 1, pal[2]); both(-hw / 2, hT + 3, 1, 2, pal[3]); R(hw / 2 - 1.5, hT - 2, 1.5, 5, W.shade(pal[3], -.3)); R(-hw / 2 + 1, hT - 2, 2, .5, '#fff'); if (tier >= 2) R(-hw / 2, hT - 2, hw, 1, pal[2]); both(-ex - 1, hT + 1, 3, .5, '#2a2a3a'); break;
      case 1: R(-hw / 2 - 3, hT, hw + 6, 2, pal[0]); R(-hw / 2 - 3, hT + 1, hw + 6, 1, pal[1]); for (let i = 0; i < 6; i++) { const w = Math.max(2, hw - 2 - i * 2); R(-w / 2 + (i > 3 ? 1 : 0), hT - 1 - i, w, 1, pal[0]); R(-w / 2 + (i > 3 ? 1 : 0), hT - 1 - i, .5, 1, W.shade(pal[0], .3)); R(w / 2 - 1 + (i > 3 ? 1 : 0), hT - 1 - i, 1, 1, W.shade(pal[0], -.25)); } R(-hw / 2 + 1, hT - 1, hw - 2, 1, pal[2]); R(1, hT - 8, 3, 1, pal[0]); R(3, hT - 9, 2, 1, pal[0]); R(-1, hT - 4, 1, 1, pal[3]); break;
      case 2: R(-hw / 2 - 1, hT - 2, hw + 2, 5, pal[0]); R(-hw / 2, hT - 3, hw, 1, pal[0]); both(-hw / 2 - 1, hT + 3, 2, headH - 4, pal[0]); R(-hw / 2 + 1, hT + 3, hw - 2, 1, '#14141c'); R(-hw / 2 - 1, hT, hw + 2, 1, pal[2]); R(-hw / 2, hT - 3, hw, .5, W.shade(pal[0], .3)); R(hw / 2 - 1, hT - 2, 2, 5, W.shade(pal[0], -.3)); break;
      case 3: R(-hw / 2, hT + 1, hw, 2, '#e8dcc0'); for (let i = 0; i < hw; i += 2) R(-hw / 2 + i, hT + 3, 1, 1, '#e8dcc0'); both(-hw / 2 - 1, hT - 2, 2, 3, '#f4ead0'); both(-hw / 2 - 2, hT - 4, 1, 2, '#f4ead0'); R(-hw / 2, hT + 1, hw, .5, '#fff'); R(-hw / 2, hT + 2.5, hw, .5, '#b8a888'); break;
      case 4: R(-hw / 2, hT + 1, hw, 1, pal[2]); both(-hw / 2 - 3, hT - 1, 3, 2, '#fff'); both(-hw / 2 - 4, hT - 2, 2, 1, '#fff'); both(-hw / 2 - 3, hT + 1, 2, 1, '#e8e8f4'); R(0, hT, 1, 2, '#6ae0ff'); R(-hw / 2, hT + 1, hw, .5, '#fff3b0'); both(-hw / 2 - 3.5, hT - 2, .5, 3, '#fff'); break;
      case 5: R(-hw / 2, hT - 1, hw, 3, pal[0]); R(-hw / 2 + 1, hT - 2, hw - 2, 1, pal[0]); R(-hw / 2 - 1, hT + 2, hw + 2, 1, pal[1]); R(hw / 2 - 3, hT - 6, 1, 5, pal[2]); R(hw / 2 - 2, hT - 7, 1, 4, '#e84a4a'); R(hw / 2 - 2, hT - 3, 1, 1, '#fff'); R(-hw / 2 + 1, hT - 2, hw - 2, .5, W.shade(pal[0], .35)); R(hw / 2 - 2, hT - 1, 2, 3, W.shade(pal[0], -.3)); break;
      case 6: R(-hw / 2, hT - 1, hw, 4, pal[1]); R(-hw / 2 + 1, hT - 2, hw - 2, 1, pal[1]); both(-hw / 2 - 1, hT + 2, 2, 4, pal[1]); R(-hw / 2, hT + 2, hw, 1, pal[0]); R(-4, hT - 5, 2, 2, pal[2]); R(2, hT - 5, 2, 2, pal[2]); R(-3, hT - 3, 1, 2, pal[2]); R(2, hT - 3, 1, 2, pal[2]); R(-1, hT, 2, 1, pal[2]); R(-hw / 2 + 1, hT - 2, hw - 2, .5, W.shade(pal[1], .4)); break;
      case 7: R(-hw / 2, hT - 1, hw, 3, pal[3]); R(-hw / 2 + 1, hT - 2, hw - 2, 1, '#cfd6e0'); R(-1, hT + 2, 2, 3, pal[3]); both(-hw / 2 - 2, hT - 3, 2, 3, '#f4f4f4'); both(-hw / 2 - 3, hT - 5, 1, 3, '#f4f4f4'); both(-hw / 2 - 3, hT - 5, 2, 1, '#e0e0e0'); R(-hw / 2, hT + 1, hw, 1, pal[1]); R(-hw / 2 + 1, hT - 2, hw - 2, .5, '#fff'); R(hw / 2 - 1.5, hT - 1, 1.5, 3, W.shade(pal[3], -.3)); break;
      case 8: R(-hw / 2, hT - .5, hw, 1.5, '#3f6a2e'); for (let i = 0; i < hw - 1; i += 2) { R(-hw / 2 + i, hT - 2, 1.5, 2, i % 4 ? '#5a9a3a' : '#8fd070'); R(-hw / 2 + i, hT - 2, .5, 1, '#c8f0a0'); } R(2, hT - 3, 1, 1, '#d83a5a'); R(-3, hT - 2.5, 1, 1, '#d83a5a'); both(-hw / 2 - 1, hT - 3, 1, 3, '#7a5a30'); both(-hw / 2 - 2, hT - 4, 1, 1.5, '#7a5a30'); break;
      case 9: R(-hw / 2, hT + 1.5, hw, 2, pal[0]); R(hw / 2, hT + 2, 2, 3, pal[0]); R(hw / 2 + 1, hT + 4, 2, 2, pal[0]); R(-hw / 2, hT + 1.5, hw, .5, pal[2]); R(-1, hT + 1.5, 2, 2, pal[2]); R(-.5, hT + 2, 1, 1, pal[0]); break;
      case 10: R(-hw / 2 - .5, hT - .5, hw + 1, 3.5, '#b02a2a'); R(-hw / 2 + 1, hT - 1.5, hw - 2, 1, '#b02a2a'); R(-hw / 2 - .5, hT - .5, hw + 1, .5, '#e05a5a'); for (let i = 0; i < hw; i += 3) R(-hw / 2 + i + 1, hT + .5, .5, .5, '#fff'); R(hw / 2, hT + 1, 2, 2, '#b02a2a'); R(hw / 2 + 1, hT + 3, 2, 2, '#8a1a1a'); R(hw / 2 + 2, hT + 4.5, 1, 1.5, '#8a1a1a'); R(-hw / 2 - .5, hT + 2.5, hw + 1, .5, '#7a1a1a'); break;
    }
    if (tier >= 3 && ![1, 3, 8, 9, 10].includes(dna.cls)) R(-1, hT - 1, 2, 1, tier >= 4 ? '#8ff3ff' : '#ff5e7a');
  }
  if (dna.aura) { const hy = hT - 3 - (hasHead ? 4 : 0); R(-hw / 2 + 1, hy, hw - 2, 1, '#ffd24a'); R(-hw / 2 + 1, hy - 1, 2, 1, '#ffd24a'); R(-1, hy - 2, 2, 1, '#ffd24a'); R(hw / 2 - 3, hy - 1, 2, 1, '#ffd24a'); R(-hw / 2 + 1, hy, hw - 2, .5, '#fff3b0'); }
  /* traits on the face / head */
  if (has('glasses')) {
    const fc = '#2a2236', lens = 'rgba(170,225,255,.28)';
    for (const s of [-1, 1]) { const c = s * ex + (P.look || 0); R(c - 2, eyeY - 1.5, 4, .5, fc); R(c - 2, eyeY + 1.5, 4, .5, fc); R(c - 2, eyeY - 1, .5, 2.5, fc); R(c + 1.5, eyeY - 1, .5, 2.5, fc); R(c - 1.5, eyeY - 1, 3, 2.5, lens); R(c - 1.5, eyeY - 1, 1, .5, 'rgba(255,255,255,.7)'); }
    R(-ex + 2, eyeY - .5, 2 * ex - 4, .5, fc); R(-hw / 2, eyeY - .5, hw / 2 - ex - 1.5, .5, fc); R(ex + 2, eyeY - .5, hw / 2 - ex - 1.5, .5, fc);
  }
  if (has('eyepatch')) { R(ex - 1.5, eyeY - 1.5, 3.5, 3.5, '#16121c'); R(ex - 1.5, eyeY - 1.5, 3.5, .5, '#2e2840'); fl(ex - 1.5, eyeY - 1, hw / 2, hT + 2, '#16121c', .5); fl(ex - 1.5, eyeY - 1, -hw / 2, hT + 3.5, '#16121c', .5); R(ex - .5, eyeY - .5, 1, 1, '#2e2840'); }
  if (has('warpaint')) { both(-ex - 2, eyeY + 2, 4.5, 1, '#d83030'); both(-ex - 2, eyeY + 2, 1, .5, '#ff8a8a'); R(-ex, eyeY + 1, 2 * ex, .5, '#f4f4f4'); R(-1, hT + 2, 2, 3, '#f4f4f4'); R(-.5, hT + 2, 1, 1, '#d83030'); }
  if (has('tattoo')) { M.globalAlpha = 1; const pu = .7 + .3 * Math.sin(t / 380); R(hw / 2 - 3.5, eyeY + 2, .5, 3, '#5ee8ff'); R(hw / 2 - 4.5, eyeY + 3, 2.5, .5, '#5ee8ff'); R(hw / 2 - 3.5, eyeY + 2, .5, .5, '#fff'); M.globalAlpha = 1; R(hw / 2 - 4, eyeY + 2.5, 1.5, 1.5, 'rgba(94,232,255,' + (.15 * pu).toFixed(2) + ')'); }
  if (has('earring')) { R(hw / 2 - .5, eyeY + 2, .5, 1, '#e0b84a'); R(hw / 2 - 1, eyeY + 3, 1.5, 1.5, '#ff5e7a'); R(hw / 2 - 1, eyeY + 3, .5, .5, '#fff'); }
  if (has('goggles')) { R(-hw / 2, hT + 1.5, hw, 1, '#5a3a22'); R(-hw / 2, hT + 1.5, hw, .5, '#7a5a3a'); for (const s of [-1, 1]) { const c = s * 3.2; R(c - 2, hT - 1, 4, 3.5, '#b08a3a'); R(c - 1.5, hT - .5, 3, 2.5, '#7ad8ff'); R(c - 1.5, hT - .5, 1, .5, '#fff'); R(c - 2, hT - 1, 4, .5, '#e0c060'); R(c - 2, hT + 2, 4, .5, '#6a4a1a'); } R(-1.2, hT + .5, 2.4, 1, '#b08a3a'); }
  if (has('halo')) { const hy = hT - (hasHead ? 7.5 : 5) + Math.sin(t / 420) * .8; R(-3, hy, 6, 1, '#ffd24a'); R(-5, hy + 1, 2, .5, '#ffd24a'); R(3, hy + 1, 2, .5, '#ffd24a'); R(-3, hy + 1.5, 6, 1, '#e0a020'); R(-3, hy, 6, .5, '#fff3b0'); ell(0, hy + 1, 7.5, 2.6, 'rgba(255,233,160,.28)'); }
  if (o.injured) { R(-hw / 2, hT + 1, hw, 2, '#f7f3ea'); R(-hw / 2, hT + 2, hw, 1, '#e3dccb'); R(1, hT + 1, 2, 2, '#e84a5f'); R(hw / 2 - 4, eyeY + 2, 3, 1, '#f7f3ea'); R(hw / 2 - 3, eyeY + 1, 1, 3, '#f7f3ea'); }
  if (P.sun) { R(-ex - 2, eyeY - 1, 4, 3, '#101018'); R(ex - 1, eyeY - 1, 4, 3, '#101018'); R(-ex + 2, eyeY - 1, 2 * ex - 3, 1, '#101018'); R(-ex - 2, eyeY - 1, 1.5, .5, '#6a6a90'); R(ex - 1, eyeY - 1, 1.5, .5, '#6a6a90'); }
  if (P.thermo) { R(hw / 2 - 3, mouthY, 5, 1, '#e8e8f4'); R(hw / 2 + 2, mouthY, 1, 1, '#ff4a4a'); }
  if (P.sleepcap) { R(-hw / 2, hT - 1, hw, 2, '#6a5acd'); R(-hw / 2 + 2, hT - 3, hw - 4, 2, '#6a5acd'); R(-1, hT - 5, 3, 2, '#6a5acd'); R(0, hT - 6, 2, 2, '#fff'); R(-hw / 2, hT - 1, hw, .5, '#9a8aef'); }

  /* weapon + shield */
  let anc = {};
  if (!o.lying && handF) {
    const ang = P.wAng || 0, stick = age < 5, WPN = P.weapon === false || P.instrument ? null : weaponId;
    if (hasWeapon && WPN && P.prop !== 'food' && P.prop !== 'cup') {
      const Lbase = Math.round(6 + 7 * g);
      W.paintWeapon(R, { fl, fp, ell }, WPN, handF.x, handF.y, ang, Lbase, tier, pal, t, stick);
    }
  }
  if (!o.lying && P.instrument && W.paintInstrument) W.paintInstrument(R, { fl, fp, ell }, P.instrument, { hf: handF, hb: handB, bw, hw, sy, bodyTop, bodyBot, mouthY, s: .75 + .35 * g }, t);
  if (!o.lying && hasShield && handB && P.prop !== 'shieldUp' && !P.instrument) {
    const bx = Math.round(handB.x), by = Math.round(handB.y) - 2, inx = bx + 1;
    if (CL.shield === 'round') {
      ell(inx - .5, by + .5, 4, 4, W.shade(pal[3], -.3)); ell(inx - .5, by + .5, 3.5, 3.5, pal[3]); ell(inx - .5, by + .5, 2.5, 2.5, pal[0]); ell(inx - .5, by + .5, 1.1, 1.1, pal[2]);
      R(inx - 4, by - 2, 1, 1, '#fff'); R(inx - 3, by - 3, 2, .5, '#fff'); R(inx - 1, by - 2, .5, 5, pal[2]); R(inx - 3, by, 5, .5, pal[2]); R(inx - .5, by, .5, .5, '#fff3b0');
    } else {
      R(inx - 3, by - 4, 7, 4, pal[3]); R(inx - 3, by - 3, 7, 3, pal[0]); R(inx - 2, by, 5, 2, pal[0]); R(inx - 1, by + 2, 3, 1, pal[0]); R(inx, by + 3, 1, 1, pal[0]); R(inx - 3, by - 4, 7, 1, pal[3]); R(inx, by - 3, 1, 5, pal[2]); R(inx - 2, by - 1, 5, 1, pal[2]); R(inx - 3, by - 4, 7, .5, '#fff'); R(inx - 3, by - 3, .5, 3, W.shade(pal[0], .4)); R(inx, by - 3, .5, 5, '#fff3b0'); R(inx + 3, by - 3, .5, 3, W.shade(pal[0], -.35));
    }
  }
  if (P.prop === 'shieldUp' && hasShield) {
    const sx = -4; R(sx, hT + 1, 9, 5, pal[3]); R(sx + 1, hT + 3, 7, 5, pal[0]); R(sx + 2, hT + 7, 5, 2, pal[0]); R(sx + 3, hT + 9, 3, 1, pal[0]); R(sx + 4, hT + 2, 1, 8, pal[2]); R(sx + 1, hT + 5, 7, 1, pal[2]); R(sx, hT + 1, 9, .5, '#fff');
  } else if (P.prop === 'shieldUp') { R(-6, hT + 2, 12, 9, '#9aa4b0'); R(-5, hT + 3, 10, 7, '#c8d0da'); R(-1, hT + 4, 2, 5, '#8a5a2a'); R(-6, hT + 2, 12, .5, '#e8eef6'); }
  if (P.prop === 'food' && P.item) {
    const px = Math.round(hw / 2 + 0), py = mouthY - 1;
    if (dir > 0) W.drawMini(L, P.item, cx + px, fy + py, P.itemFrac == null ? 1 : P.itemFrac);
    else { L.save(); L.translate(cx - px, fy); L.scale(-1, 1); W.drawMini(L, P.item, 0, py, P.itemFrac == null ? 1 : P.itemFrac); L.restore(); }
  }
  if (P.umbrella) {
    const ux0 = bw / 2 + 1, top = hT - 9; R(ux0, top + 3, 1, sy - top - 1, '#5a4a3a'); const uc = P.umbrellaCol || '#e84a5f';
    R(-hw / 2 - 5, top + 2, hw + 14, 2, uc); R(-hw / 2 - 3, top, hw + 10, 2, uc); R(-hw / 2 - 1, top - 1, hw + 6, 1, uc); R(-hw / 2 + 1, top - 2, hw + 2, 1, uc);
    for (let i = -hw / 2 - 4; i < hw / 2 + 8; i += 4) R(i, top + 2, 1, 2, '#fff');
    R(-hw / 2 + 2, top, 3, 1, 'rgba(255,255,255,.55)'); R(-hw / 2 - 5, top + 3.5, hw + 14, .5, W.shade(uc, -.35)); R(ux0 - .5, top - 3, 2, 1.5, '#8a5a2a');
  }
  /* companions + floating tome */
  if (!o.lying) {
    if (has('tome')) {
      const bx = -Math.round(bw / 2 + 9), by = Math.round(bodyTop - 12 + Math.sin(t / 380) * 2), fl2 = Math.floor(t / 300) % 2;
      R(bx, by, 7, 5, pal[0] === '#8a7a5c' ? '#5a3a6a' : W.shade(pal[0], -.15)); R(bx, by, 7, .5, W.shade(pal[0], .3)); R(bx + 1, by + .5, 5, 4, '#f4ecd8'); R(bx + 3.5, by + .5, .5, 4, '#c9b890'); R(bx + 1, by + 1.5, 2, .5, '#b0a080'); R(bx + 4.5, by + 1.5, 1.5, .5, '#b0a080'); R(bx + 1, by + 2.5, 2, .5, '#b0a080'); R(bx + 4.5, by + 2.5, 1.5, .5, '#b0a080'); R(bx, by + 4.5, 7, .5, '#14101c');
      R(bx + 2 + fl2 * 2, by - 1.5 - fl2, .5, .5, '#9be0ff'); R(bx + 4 - fl2, by - 2.5, .5, .5, '#fff'); R(bx + 3, by - 1.5, .5, .5, '#9be0ff');
    }
    if (dna.hasCompanion) {
      const bx = -Math.round(bw / 2 + 9), by = Math.round(bodyTop - 3 + Math.sin(t / 330) * 2), ac = pal[2];
      if (dna.companion === 'orb') { M.globalAlpha = .35; ell(bx + 1.5, by + 1, 4, 4, ac); M.globalAlpha = 1; R(bx, by - 1, 3, 3, ac); R(bx - 1, by, 5, 1, ac); R(bx, by - 1, 1, 1, '#fff'); R(bx + 1.5, by + 1.5, 1.5, .5, W.shade(ac, -.3)); }
      else if (dna.companion === 'bat') { const f = Math.floor(t / 180) % 2; R(bx, by, 3, 2, '#3a2a50'); R(bx - 2, by - f, 2, 1, '#5a4a78'); R(bx + 3, by - f, 2, 1, '#5a4a78'); R(bx, by - 1, 1, 1, '#3a2a50'); R(bx + 2, by - 1, 1, 1, '#3a2a50'); R(bx, by, 1, 1, '#ff6a6a'); R(bx + 2, by, 1, 1, '#ff6a6a'); R(bx - 2, by - f, 2, .5, '#7a6a98'); }
      else if (dna.companion === 'slime') { R(bx - 1, by + 1, 5, 3, '#6be08f'); R(bx, by, 3, 1, '#6be08f'); R(bx, by + 1, 1, 1, '#14301c'); R(bx + 2, by + 1, 1, 1, '#14301c'); R(bx, by + 1, .5, .5, '#fff'); R(bx - 1, by + 3, 5, 1, '#3aa060'); R(bx, by, 1.5, .5, '#b8ffd0'); }
      else if (dna.companion === 'fairy') { const f = Math.floor(t / 110) % 2; M.globalAlpha = .3; ell(bx + 1, by + 1, 4, 4, '#fff6a0'); M.globalAlpha = 1; R(bx, by, 2, 3, '#ffe8f0'); R(bx, by - 1, 2, 1.5, '#ffd0b0'); R(bx - 2, by - f, 2, 2, '#c8f4ff'); R(bx + 2, by - f, 2, 2, '#c8f4ff'); R(bx, by - 1.5, 2, .5, '#ffd84a'); R(bx, by + 3, .5, .5, '#ffd84a'); }
      else { R(bx - 1, by, 4, 4, '#a07a52'); R(bx - 1, by - 1, 1, 1, '#a07a52'); R(bx + 2, by - 1, 1, 1, '#a07a52'); R(bx - .5, by + .5, 1, 1, '#fff'); R(bx + 1.5, by + .5, 1, 1, '#fff'); R(bx - .5, by + .5, .5, .5, DK); R(bx + 1.5, by + .5, .5, .5, DK); R(bx + .5, by + 2, 1, 1, '#e0a020'); R(bx - 1, by + 3, 4, 1, '#7a5a38'); R(bx, by + 1.5, 2, 1, '#d8c0a0'); }
    }
  }
  const by2 = Math.round(o.y + (P.bob || 0));
  anc = { headX: Math.round(o.x), headY: by2 + hT, mouthY: by2 + mouthY, top: by2 + hT - 6, hw, bodyTop: by2 + bodyTop };
  return anc;
}

/* ---------- Egg ---------- */
W.drawEgg = function (ctx, x, y, tint, crack, t, wobble, glow) {
  ctx.save(); ctx.scale(2, 2);
  const H = 26, A = 9, rows = [];
  for (let j = 0; j < H; j += .5) {
    const ny = (j - H * 0.58) / (H * 0.58), taper = j < H * 0.58 ? 0.78 + 0.22 * (j / (H * 0.58)) : 1;
    rows.push(A * Math.sqrt(Math.max(0, 1 - ny * ny)) * taper * 2);
  }
  const ox = Math.round(Math.sin(t / 60) * wobble), top = Math.round(y - H);
  if (glow) { ctx.globalAlpha = .25 + .15 * Math.sin(t / 150); W.disc(ctx, Math.round(x), Math.round(y - 13), 17, '#fff7a8'); ctx.globalAlpha = 1; }
  const dark = W.shade(tint, -.28), light = W.shade(tint, .4), mid = W.shade(tint, -.1), spot = W.hexMix(tint, '#8a5aff', .38), outl = W.shade(tint, -.62);
  rows.forEach((w, j) => {
    if (w <= 0) return; const x0 = Math.round((x - w / 2) * 2) / 2 + ox, yy = top + j * .5;
    ctx.fillStyle = outl; ctx.fillRect(x0 - .5, yy, w + 1, .5);
    ctx.fillStyle = tint; ctx.fillRect(x0, yy, w, .5);
    ctx.fillStyle = mid; ctx.fillRect(x0 + w * .55, yy, w * .45 - 1, .5);
    ctx.fillStyle = dark; ctx.fillRect(x0 + w - 2, yy, 2, .5);
    ctx.fillStyle = light; ctx.fillRect(x0 + 1, yy, Math.min(2, w / 3), .5);
  });
  [[-3, 8, 3, 2], [3, 12, 3, 3], [-5, 16, 3, 2], [1, 18, 4, 2], [-1, 5, 2, 1], [4, 6, 2, 1], [-4, 12, 1, 1], [5, 19, 2, 1]].forEach(s => { ctx.fillStyle = spot; ctx.fillRect(Math.round(x) + s[0] + ox, top + s[1], s[2], s[3]); ctx.fillStyle = W.shade(spot, .35); ctx.fillRect(Math.round(x) + s[0] + ox, top + s[1], s[2], .5); });
  ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x) - 5 + ox, top + 6, 1, 3); ctx.fillRect(Math.round(x) - 4 + ox, top + 4, 2, .5);
  if (crack > 0) {
    ctx.fillStyle = '#2a1f3a';
    const path = [[0, 6], [1, 7], [0, 8], [-1, 9], [0, 10], [1, 11], [2, 12], [1, 13], [0, 14], [-1, 15], [-2, 16], [-1, 17], [0, 18], [1, 19], [-3, 11], [-4, 12], [-3, 13], [4, 15], [5, 16], [4, 17], [3, 9], [4, 8], [-3, 4], [-2, 5]];
    const n = Math.min(path.length, Math.round(path.length * crack));
    for (let i = 0; i < n; i++) ctx.fillRect(Math.round(x) + path[i][0] + ox, top + path[i][1], 1, 1);
  }
  ctx.restore();
};

/* ---------- portraits (auto-framed so a head is never cut off) + weapon icons ---------- */
let _tmp = null;
W.portrait = function (canvas, dna, o, opt) {
  opt = opt || {};
  const [cw, ch] = W.fitBitmap(canvas);
  if (!_tmp) { const c = document.createElement('canvas'); c.width = 256; c.height = 228; _tmp = { c, x: c.getContext('2d', { willReadFrequently: true }) }; }
  const T = _tmp.x; T.setTransform(1, 0, 0, 1, 0, 0); T.clearRect(0, 0, 256, 228);
  W.drawWarrior(T, dna, Object.assign({ x: 64, y: 100, dir: 1, t: 600, noShadow: true }, o));
  const d = T.getImageData(0, 0, 256, 228).data; let mnx = 999, mny = 999, mxx = -1, mxy = -1;
  for (let y = 0; y < 228; y++) for (let x = 0; x < 256; x++) if (d[(y * 256 + x) * 4 + 3] > 20) { if (x < mnx) mnx = x; if (x > mxx) mxx = x; if (y < mny) mny = y; if (y > mxy) mxy = y; }
  if (mxx < 0) return;
  const bw = mxx - mnx + 1, bh = mxy - mny + 1, dpr = window.devicePixelRatio || 1, pad = (opt.pad == null ? 4 : opt.pad) * dpr;
  let s = Math.min((cw - pad * 2) / bw, (ch - pad * 2) / bh); if (s >= 2) s = Math.floor(s);
  const ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false; if (!opt.keep) ctx.clearRect(0, 0, cw, ch);
  const dw = bw * s, dh = bh * s, dx = Math.round((cw - dw) / 2), dy = Math.round(opt.align === 'bottom' ? ch - pad - dh : (ch - dh) / 2);
  ctx.drawImage(_tmp.c, mnx, mny, bw, bh, dx, dy, dw, dh);
};
W.weaponIcon = function (canvas, id) {
  const [cw, ch] = W.fitBitmap(canvas); const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, cw, ch);
  const k = Math.max(2, 2 * Math.floor(Math.min(cw, ch) / 44));
  const R = (x, y, w, h, c) => { if (!c || w <= 0 || h <= 0) return; ctx.fillStyle = c; ctx.fillRect(Math.round(x * 2) / 2 * k, Math.round(y * 2) / 2 * k, Math.max(.5, Math.round(w * 2) / 2) * k, Math.max(.5, Math.round(h * 2) / 2) * k); };
  const tools = mkTools(R), off = (cw / k - 24) / 2, offY = (ch / k - 24) / 2;
  ctx.save(); ctx.translate(off * k, offY * k);
  const bowLike = id === 'bow';
  W.paintWeapon(R, tools, id, 6, 21, bowLike ? 8 : 36, id === 'dagger' ? 18 : id === 'staff' ? 12 : id === 'spear' ? 9 : 12, 1, W.CLASS_NEUTRAL.p, 500, false);
  // little hand
  R(4.5, 20, 3, 3, '#e8b78d'); R(4.5, 20, 3, .5, '#fbe3cf'); R(4.5, 22.5, 3, .5, '#c9906a');
  ctx.restore();
};
