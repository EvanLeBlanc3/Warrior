/* Warrior — 7-companion.js
   QR codes, conversations, the companion, prices and the "together" update.
   Contains, in load order: qr.js, talk.js, companion.js, prices.js, together.js.
   Each section starts with a ===== FILE: name.js ===== marker so things are easy to find.
   One section failing no longer stops the rest of this file. */
'use strict';

/* ===================================== FILE: qr.js ===================================== */
try {
/* Warrior — QR codes (v5.4), made in code so they work offline. No libraries.
   W.QR.encode(text)          -> { size, get(x, y) }   (byte mode, error-correction level M, versions 1–15)
   W.QR.draw(canvas, text)    draws a crisp QR code with a white quiet zone
   W.QR.decode(gray, w, h)    reads a QR code out of a grayscale camera frame -> text or null
   The reader finds the three corner squares, straightens the picture (even if tilted), fixes small
   read errors with Reed–Solomon, and returns the text. */
(function (root) {
  'use strict';
  /* ---------- GF(256) math ---------- */
  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  (function () { let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
  const mul = (a, b) => (a && b) ? EXP[LOG[a] + LOG[b]] : 0;
  const div = (a, b) => a ? EXP[(LOG[a] + 255 - LOG[b]) % 255] : 0;
  const pw = (a, n) => EXP[((LOG[a] * n) % 255 + 255) % 255];
  const inv = a => EXP[255 - LOG[a]];
  /* polynomials: index 0 = highest power */
  const pMulS = (p, s) => p.map(c => mul(c, s));
  const pAdd = (p, q) => { const r = new Array(Math.max(p.length, q.length)).fill(0); for (let i = 0; i < p.length; i++) r[i + r.length - p.length] = p[i]; for (let i = 0; i < q.length; i++) r[i + r.length - q.length] ^= q[i]; return r; };
  const pMul = (p, q) => { const r = new Array(p.length + q.length - 1).fill(0); for (let j = 0; j < q.length; j++) for (let i = 0; i < p.length; i++) r[i + j] ^= mul(p[i], q[j]); return r; };
  const pEval = (p, x) => { let y = p[0]; for (let i = 1; i < p.length; i++) y = mul(y, x) ^ p[i]; return y; };
  function rsGen(n) { let g = [1]; for (let i = 0; i < n; i++) g = pMul(g, [1, pw(2, i)]); return g; }
  function rsEncode(data, n) {
    const g = rsGen(n), out = data.concat(new Array(n).fill(0));
    for (let i = 0; i < data.length; i++) { const c = out[i]; if (c) for (let j = 1; j < g.length; j++) out[i + j] ^= mul(g[j], c); }
    return out.slice(data.length);
  }
  /* Reed–Solomon decoding (Berlekamp–Massey + Chien + Forney). Returns corrected copy or null. */
  function rsDecode(msg, n) {
    const synd = []; let bad = false;
    for (let i = 0; i < n; i++) { const s = pEval(msg, pw(2, i)); synd.push(s); if (s) bad = true; }
    if (!bad) return msg.slice();
    /* error locator, BM */
    let errLoc = [1], oldLoc = [1];
    for (let i = 0; i < n; i++) {
      let delta = synd[i];
      for (let j = 1; j < errLoc.length; j++) delta ^= mul(errLoc[errLoc.length - 1 - j], synd[i - j]);
      oldLoc = oldLoc.concat([0]);
      if (delta) {
        if (oldLoc.length > errLoc.length) { const nl = pMulS(oldLoc, delta); oldLoc = pMulS(errLoc, inv(delta)); errLoc = nl; }
        errLoc = pAdd(errLoc, pMulS(oldLoc, delta));
      }
    }
    while (errLoc.length && errLoc[0] === 0) errLoc.shift();
    const errs = errLoc.length - 1; if (errs * 2 > n) return null;
    /* Chien search */
    const L = msg.length, pos = [];
    const rl = errLoc.slice().reverse();
    for (let i = 0; i < L; i++) if (pEval(rl, pw(2, i)) === 0) pos.push(L - 1 - i);
    if (pos.length !== errs) return null;
    /* Forney */
    const coef = pos.map(p => L - 1 - p);
    let eLoc = [1]; coef.forEach(c => { eLoc = pMul(eLoc, pAdd([1], [pw(2, c), 0])); });
    const sR = synd.slice().reverse().concat([0]);
    let eval_ = pMul(sR, eLoc); eval_ = eval_.slice(eval_.length - eLoc.length);
    const X = coef.map(c => pw(2, c)), out = msg.slice();
    for (let i = 0; i < X.length; i++) {
      const Xi = X[i], XiInv = inv(Xi); let den = 1;
      for (let j = 0; j < X.length; j++) if (j !== i) den = mul(den, 1 ^ mul(XiInv, X[j]));
      if (!den) return null;
      const y = mul(pEval(eval_, XiInv), Xi);   /* (fcr = 0) */
      out[pos[i]] ^= div(y, den);
    }
    for (let i = 0; i < n; i++) if (pEval(out, pw(2, i))) return null;
    return out;
  }
  /* ---------- tables (level M; L kept for reading codes made by other apps) ---------- */
  const ECC = { M: [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24], L: [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22], Q: [0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30], H: [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24] };
  const BLK = { M: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10], L: [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6], Q: [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12], H: [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18] };
  const FMT = { L: 1, M: 0, Q: 3, H: 2 };
  const MAXV = 15;
  function rawModules(v) { let r = (16 * v + 128) * v + 64; if (v >= 2) { const na = Math.floor(v / 7) + 2; r -= (25 * na - 10) * na - 55; if (v >= 7) r -= 36; } return r; }
  const dataCw = (v, l) => Math.floor(rawModules(v) / 8) - ECC[l][v] * BLK[l][v];
  function alignPos(v) {
    if (v === 1) return [];
    const n = Math.floor(v / 7) + 2, size = v * 4 + 17, step = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, r = [6];
    for (let p = size - 7; r.length < n; p -= step) r.splice(1, 0, p);
    return r;
  }
  function formatBits(l, mask) { const d = (FMT[l] << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); return ((d << 10) | r) ^ 0x5412; }
  function versionBits(v) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); return (v << 12) | r; }
  const MASKS = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x, y) => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
  /* builds the fixed parts of a symbol; returns { m (modules), f (is function) } */
  function frame(v) {
    const size = v * 4 + 17, m = [], f = [];
    for (let y = 0; y < size; y++) { m.push(new Array(size).fill(false)); f.push(new Array(size).fill(false)); }
    const set = (x, y, d) => { if (x < 0 || y < 0 || x >= size || y >= size) return; m[y][x] = d; f[y][x] = true; };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, d !== 2 && d !== 4); } };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    const ap = alignPos(v), n = ap.length;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ap[i] + dx, ap[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    /* reserve format areas (+ dark module) */
    for (let i = 0; i < 9; i++) { if (i !== 6) { set(8, i, false); set(i, 8, false); } }
    for (let i = 0; i < 8; i++) { set(size - 1 - i, 8, false); set(8, size - 1 - i, false); }
    set(8, size - 8, true);
    if (v >= 7) { const b = versionBits(v); for (let i = 0; i < 18; i++) { const d = ((b >>> i) & 1) === 1, a = size - 11 + i % 3, c = Math.floor(i / 3); set(a, c, d); set(c, a, d); } }
    return { m, f, size };
  }
  function putFormat(S, l, mask) {
    const b = formatBits(l, mask), g = i => ((b >>> i) & 1) === 1, m = S.m, size = S.size;
    for (let i = 0; i <= 5; i++) m[i][8] = g(i);
    m[7][8] = g(6); m[8][8] = g(7); m[8][7] = g(8);
    for (let i = 9; i < 15; i++) m[8][14 - i] = g(i);
    for (let i = 0; i < 8; i++) m[8][size - 1 - i] = g(i);
    for (let i = 8; i < 15; i++) m[size - 15 + i][8] = g(i);
    m[size - 8][8] = true;
  }
  function zigzag(size, f, fn) {
    let i = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
        if (!f[y][x]) { fn(x, y, i); i++; }
      }
    }
  }
  function penalty(m, size) {
    let p = 0;
    for (let y = 0; y < size; y++) { let run = 1; for (let x = 1; x < size; x++) { if (m[y][x] === m[y][x - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
    for (let x = 0; x < size; x++) { let run = 1; for (let y = 1; y < size; y++) { if (m[y][x] === m[y - 1][x]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
    for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) { const c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
    let dark = 0; for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (m[y][x]) dark++;
    p += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
    return p;
  }
  function utf8(s) { return Array.from(unescape(encodeURIComponent(s)), c => c.charCodeAt(0)); }
  function encode(text, level) {
    const l = level || 'M', bytes = utf8(String(text));
    let v = 1; for (; v <= MAXV; v++) { const cc = v < 10 ? 8 : 16; if (4 + cc + bytes.length * 8 <= dataCw(v, l) * 8) break; }
    if (v > MAXV) throw new Error('Too much data for a QR code');
    const cap = dataCw(v, l) * 8, bits = [];
    const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
    put(0, Math.min(4, cap - bits.length)); while (bits.length % 8) bits.push(0);
    const data = []; for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; data.push(b); }
    for (let p = 0xec; data.length < cap / 8; p ^= 0xec ^ 0x11) data.push(p);
    /* blocks + interleave */
    const nb = BLK[l][v], ecl = ECC[l][v], raw = Math.floor(rawModules(v) / 8), nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), blocks = [];
    for (let i = 0, k = 0; i < nb; i++) { const dat = data.slice(k, k + shortLen - ecl + (i < nShort ? 0 : 1)); k += dat.length; const ec = rsEncode(dat, ecl); if (i < nShort) dat.push(0); blocks.push(dat.concat(ec)); }
    const cw = []; for (let i = 0; i < blocks[0].length; i++) for (let j = 0; j < blocks.length; j++) if (i !== shortLen - ecl || j >= nShort) cw.push(blocks[j][i]);
    const S = frame(v), size = S.size;
    zigzag(size, S.f, (x, y, i) => { S.m[y][x] = i < cw.length * 8 ? ((cw[i >>> 3] >>> (7 - (i & 7))) & 1) === 1 : false; });
    let best = null, bestP = 1e9;
    for (let k = 0; k < 8; k++) {
      const m = S.m.map(r => r.slice()), T = { m, size };
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!S.f[y][x] && MASKS[k](x, y)) m[y][x] = !m[y][x];
      putFormat(T, l, k);
      const p = penalty(m, size); if (p < bestP) { bestP = p; best = m; }
    }
    return { size, version: v, get: (x, y) => x >= 0 && y >= 0 && x < size && y < size && best[y][x] };
  }
  function draw(canvas, text, px) {
    const q = encode(text), quiet = 4, n = q.size + quiet * 2;
    const cssW = canvas.clientWidth || 240, dpr = (root.devicePixelRatio || 1), target = Math.round((px || cssW) * dpr);
    const s = Math.max(2, Math.floor(target / n)), dim = n * s;
    canvas.width = dim; canvas.height = dim;
    const c = canvas.getContext('2d'); c.imageSmoothingEnabled = false;
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, dim, dim); c.fillStyle = '#000000';
    for (let y = 0; y < q.size; y++) for (let x = 0; x < q.size; x++) if (q.get(x, y)) c.fillRect((x + quiet) * s, (y + quiet) * s, s, s);
    return q;
  }
  /* ---------- reading ---------- */
  function binarize(gray, w, h, k) {
    const I = new Float64Array((w + 1) * (h + 1));
    for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += gray[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + row; } }
    const r = Math.max(6, Math.floor(Math.min(w, h) / 9)), out = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
      for (let x = 0; x < w; x++) {
        const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1);
        const s = I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0], mean = s / ((x1 - x0) * (y1 - y0));
        out[y * w + x] = gray[y * w + x] < mean * k ? 1 : 0;
      }
    }
    return out;
  }
  function ratioOK(c) {
    const tot = c[0] + c[1] + c[2] + c[3] + c[4]; if (tot < 7) return 0;
    const m = tot / 7, v = m * .7;
    return Math.abs(m - c[0]) < v && Math.abs(m - c[1]) < v && Math.abs(3 * m - c[2]) < 3 * v && Math.abs(m - c[3]) < v && Math.abs(m - c[4]) < v ? m : 0;
  }
  /* counts runs along a line through (x, y) in direction (dx, dy); returns centre offset & module size, or null */
  function cross(B, w, h, x, y, dx, dy, maxC) {
    const at = (i) => { const X = Math.round(x + dx * i), Y = Math.round(y + dy * i); return X >= 0 && Y >= 0 && X < w && Y < h ? B[Y * w + X] : -1; };
    if (at(0) !== 1) return null;
    const c = [0, 0, 0, 0, 0];
    let i = 0; while (at(i) === 1 && c[2] <= maxC) { c[2]++; i--; }
    while (at(i) === 0 && c[1] <= maxC) { c[1]++; i--; }
    while (at(i) === 1 && c[0] <= maxC) { c[0]++; i--; }
    const lo = i + 1;
    i = 1; while (at(i) === 1 && c[2] <= maxC * 3) { c[2]++; i++; }
    while (at(i) === 0 && c[3] <= maxC) { c[3]++; i++; }
    while (at(i) === 1 && c[4] <= maxC) { c[4]++; i++; }
    const hi = i - 1;
    const m = ratioOK(c); if (!m) return null;
    return { off: hi - c[4] - c[3] - c[2] / 2 + .5, m, lo, hi };
  }
  function findFinders(B, w, h) {
    const cands = [], step = Math.max(1, Math.floor(h / 360));
    const handle = (c, x, y) => {
      const m = ratioOK(c); if (!m) return false;
      let cx = x - c[4] - c[3] - c[2] / 2 - .5;
      const v = cross(B, w, h, cx, y, 0, 1, m * 4); if (!v) return false;
      const cy = y + v.off, hh = cross(B, w, h, cx, cy, 1, 0, m * 4); if (!hh) return false;
      cx = cx + hh.off; const mm = (m + v.m + hh.m) / 3;
      const hit = cands.find(p => Math.abs(p.x - cx) < mm * 2.5 && Math.abs(p.y - cy) < mm * 2.5 && Math.abs(p.m - mm) < mm);
      if (hit) { hit.x = (hit.x * hit.n + cx) / (hit.n + 1); hit.y = (hit.y * hit.n + cy) / (hit.n + 1); hit.m = (hit.m * hit.n + mm) / (hit.n + 1); hit.n++; }
      else cands.push({ x: cx, y: cy, m: mm, n: 1 });
      return true;
    };
    for (let y = 0; y < h; y += step) {
      let c = [0, 0, 0, 0, 0], st = 0;
      for (let x = 0; x <= w; x++) {
        const d = x < w ? B[y * w + x] : 0;
        if (d === 1) { if (st & 1) st++; c[st]++; }
        else {
          if (st === 0 && c[0] === 0) continue;
          if ((st & 1) === 0) {
            if (st === 4) {
              if (handle(c, x, y)) { c = [0, 0, 0, 0, 0]; st = 0; continue; }
              c = [c[2], c[3], c[4], 1, 0]; st = 3;
            } else { st++; c[st]++; }
          } else c[st]++;
        }
      }
    }
    return cands;
  }
  /* exact centre + module size from the solid 3x3 middle of a finder (works at any angle) */
  function refine(B, w, h, p) {
    const sx = Math.round(p.x), sy = Math.round(p.y); if (sx < 0 || sy < 0 || sx >= w || sy >= h || B[sy * w + sx] !== 1) return p;
    const cap = Math.ceil(p.m * p.m * 9 * 2.2), seen = new Set([sy * w + sx]), st = [sy * w + sx]; let n = 0, X = 0, Y = 0;
    while (st.length) {
      const i = st.pop(), x = i % w, y = (i - x) / w; n++; X += x; Y += y; if (n > cap) return p;
      if (Math.abs(x - sx) > p.m * 3 || Math.abs(y - sy) > p.m * 3) return p;
      for (const j of [i - 1, i + 1, i - w, i + w]) { if (j < 0 || j >= w * h || seen.has(j) || B[j] !== 1) continue; if ((j === i - 1 && x === 0) || (j === i + 1 && x === w - 1)) continue; seen.add(j); st.push(j); }
    }
    if (n < 9) return p;
    return Object.assign({}, p, { x: X / n, y: Y / n, m: Math.sqrt(n) / 3 });
  }
  function pickThree(cands) {
    const list = cands.filter(c => c.n >= 2).sort((a, b) => b.n - a.n).slice(0, 12);
    const L = list.length >= 3 ? list : cands.slice().sort((a, b) => b.n - a.n).slice(0, 12);
    let best = null, bs = 1e9;
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) for (let k = j + 1; k < L.length; k++) {
      const P = [L[i], L[j], L[k]], ms = P.map(p => p.m), mx = Math.max(...ms), mn = Math.min(...ms);
      if (mx > mn * 1.6) continue;
      const d = [dist(P[1], P[2]), dist(P[0], P[2]), dist(P[0], P[1])], hi = d.indexOf(Math.max(...d)), o = d.filter((_, q) => q !== hi);
      if (o[0] < mx * 10 || o[1] < mx * 10) continue;
      const s = Math.abs(o[0] - o[1]) / Math.max(o[0], o[1]) + Math.abs(d[hi] / Math.hypot(o[0], o[1]) - 1) * 2 + (mx - mn) / mx;
      if (s < bs) { bs = s; best = [P[hi], P[(hi + 1) % 3], P[(hi + 2) % 3]]; }
    }
    if (!best || bs > .5) return null;
    let [tl, b, c] = best;
    if ((b.x - tl.x) * (c.y - tl.y) - (b.y - tl.y) * (c.x - tl.x) < 0) { const t = b; b = c; c = t; }
    return { tl, tr: b, bl: c };
  }
  /* 4-point homography: module space (u, v) -> image (x, y) */
  function homography(src, dst) {
    const A = [], bv = [];
    for (let i = 0; i < 4; i++) {
      const [u, v] = src[i], [x, y] = dst[i];
      A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); bv.push(x);
      A.push([0, 0, 0, u, v, 1, -u * y, -v * y]); bv.push(y);
    }
    const n = 8;
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]]; [bv[c], bv[p]] = [bv[p], bv[c]];
      if (Math.abs(A[c][c]) < 1e-12) return null;
      for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; bv[r] -= f * bv[c]; }
    }
    const h = bv.map((v, i) => v / A[i][i]);
    return (u, v) => { const z = h[6] * u + h[7] * v + 1; return [(h[0] * u + h[1] * v + h[2]) / z, (h[3] * u + h[4] * v + h[5]) / z]; };
  }
  /* alignment pattern near (ex, ey); du / dv are one module along the code's own axes */
  function findAlign(B, w, h, ex, ey, du, dv) {
    const at = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < w && y < h ? B[y * w + x] : -1; };
    const m = (Math.hypot(du[0], du[1]) + Math.hypot(dv[0], dv[1])) / 2, R = Math.round(m * 9), hits = [];
    const P = (x, y, a, b, k) => at(x + (a * du[0] + b * dv[0]) * k, y + (a * du[1] + b * dv[1]) * k);
    const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const x = ex + dx, y = ey + dy; if (at(x, y) !== 1) continue;
      let s = 0;
      for (const [a, b] of DIRS) { if (P(x, y, a, b, 1) === 0) s++; if (P(x, y, a, b, 2) === 1) s++; if (P(x, y, a, b, .35) === 1) s += .25; }
      if (s < 15) continue;
      hits.push([x, y, s - Math.hypot(dx, dy) / (m * 8)]);
    }
    hits.sort((a, b) => b[2] - a[2]);
    const out = [];
    for (const h2 of hits) { if (out.every(o => Math.hypot(o[0] - h2[0], o[1] - h2[1]) > m * 1.5)) out.push(h2); if (out.length >= 3) break; }
    return out.map(o => { const r = refine(B, w, h, { x: o[0], y: o[1], m: m / 3, n: 1 }); return [r.x, r.y]; });
  }
  function readGrid(B, w, h, map, size) {
    const g = [];
    for (let y = 0; y < size; y++) { const row = []; for (let x = 0; x < size; x++) { const [px, py] = map(x + .5, y + .5), X = Math.round(px), Y = Math.round(py); row.push(X >= 0 && Y >= 0 && X < w && Y < h ? B[Y * w + X] === 1 : false); } g.push(row); }
    return g;
  }
  function decodeGrid(g) {
    const size = g.length, v = (size - 17) / 4; if (v < 1 || v > MAXV || v % 1) return null;
    const bit = (x, y) => g[y][x] ? 1 : 0;
    let f1 = 0; for (let i = 0; i <= 5; i++) f1 |= bit(8, i) << i; f1 |= bit(8, 7) << 6; f1 |= bit(8, 8) << 7; f1 |= bit(7, 8) << 8; for (let i = 9; i < 15; i++) f1 |= bit(14 - i, 8) << i;
    let f2 = 0; for (let i = 0; i < 8; i++) f2 |= bit(size - 1 - i, 8) << i; for (let i = 8; i < 15; i++) f2 |= bit(8, size - 15 + i) << i;
    let bl = null, bm = 0, bd = 99;
    for (const l of ['L', 'M', 'Q', 'H']) for (let k = 0; k < 8; k++) { const fb = formatBits(l, k); for (const f of [f1, f2]) { let x = fb ^ f, d = 0; while (x) { d += x & 1; x >>>= 1; } if (d < bd) { bd = d; bl = l; bm = k; } } }
    if (bd > 3 || !ECC[bl][v]) return null;
    const S = frame(v), bits = [];
    zigzag(size, S.f, (x, y) => { bits.push((g[y][x] !== MASKS[bm](x, y)) ? 1 : 0); });
    const raw = Math.floor(rawModules(v) / 8), cw = []; for (let i = 0; i < raw; i++) { let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j]; cw.push(b); }
    const nb = BLK[bl][v], ecl = ECC[bl][v], nShort = nb - raw % nb, shortLen = Math.floor(raw / nb);
    const blocks = []; for (let j = 0; j < nb; j++) blocks.push(new Array(shortLen + 1).fill(0));
    let p = 0; for (let i = 0; i < shortLen + 1; i++) for (let j = 0; j < nb; j++) if (i !== shortLen - ecl || j >= nShort) blocks[j][i] = cw[p++];
    const data = [];
    for (let j = 0; j < nb; j++) {
      const dl = shortLen - ecl + (j < nShort ? 0 : 1), msg = blocks[j].slice(0, dl).concat(blocks[j].slice(shortLen + 1 - ecl));
      const fixed = rsDecode(msg, ecl); if (!fixed) return null;
      data.push(...fixed.slice(0, dl));
    }
    /* parse: byte mode only (plus a terminator) */
    let pos = 0; const rd = n => { let r = 0; for (let i = 0; i < n; i++) { r = (r << 1) | ((data[pos >>> 3] >>> (7 - (pos & 7))) & 1); pos++; } return r; };
    let out = [];
    while (pos + 4 <= data.length * 8) {
      const mode = rd(4); if (mode === 0) break;
      if (mode !== 4) return null;
      const n = rd(v < 10 ? 8 : 16); if (pos + n * 8 > data.length * 8) return null;
      for (let i = 0; i < n; i++) out.push(rd(8));
    }
    try { return decodeURIComponent(escape(String.fromCharCode.apply(null, out))); } catch (e) { return String.fromCharCode.apply(null, out); }
  }
  function decode(gray, w, h) {
    for (const k of [.88, .8, .94]) {
      const B = binarize(gray, w, h, k), F = findFinders(B, w, h); if (F.length < 3) continue;
      const P0 = pickThree(F); if (!P0) continue;
      const tl = refine(B, w, h, P0.tl), tr = refine(B, w, h, P0.tr), bl = refine(B, w, h, P0.bl);
      const ax = (a, b) => { const L = Math.hypot(b.x - a.x, b.y - a.y); return [(b.x - a.x) / L, (b.y - a.y) / L]; };
      const U = ax(tl, tr), V = ax(tl, bl), ms = [];
      [tl, tr, bl].forEach(p => [U, V].forEach(d => { const c = cross(B, w, h, p.x, p.y, d[0], d[1], p.m * 4); if (c) ms.push(c.m); }));
      const m = (tl.m + tr.m + bl.m) / 3 * .5 + (ms.length ? ms.reduce((a, b) => a + b, 0) / ms.length : (tl.m + tr.m + bl.m) / 3) * .5;
      const est = Math.round((Math.hypot(tr.x - tl.x, tr.y - tl.y) + Math.hypot(bl.x - tl.x, bl.y - tl.y)) / 2 / m) + 7;
      const dims = []; for (let d = est - 6; d <= est + 6; d++) if (d % 4 === 1 && d >= 21 && d <= 17 + 4 * MAXV) dims.push(d);
      dims.sort((a, b) => Math.abs(a - est) - Math.abs(b - est));
      for (const size of dims) {
        const brx = tr.x + bl.x - tl.x, bry = tr.y + bl.y - tl.y, tries = [];
        if (size > 21) {
          const f = (size - 10) / (size - 7), ex = tl.x + (tr.x - tl.x) * f + (bl.x - tl.x) * f, ey = tl.y + (tr.y - tl.y) * f + (bl.y - tl.y) * f;
          const du = [(tr.x - tl.x) / (size - 7), (tr.y - tl.y) / (size - 7)], dv = [(bl.x - tl.x) / (size - 7), (bl.y - tl.y) / (size - 7)];
          findAlign(B, w, h, ex, ey, du, dv).forEach(a => tries.push([[size - 6.5, size - 6.5], a]));
        }
        tries.push([[size - 3.5, size - 3.5], [brx, bry]]);
        for (const [s4, d4] of tries) {
          const map = homography([[3.5, 3.5], [size - 3.5, 3.5], [3.5, size - 3.5], s4], [[tl.x, tl.y], [tr.x, tr.y], [bl.x, bl.y], d4]);
          if (!map) continue;
          const txt = decodeGrid(readGrid(B, w, h, map, size));
          if (txt != null) return txt;
        }
      }
    }
    return null;
  }
  root.W = root.W || {};
  root.W.QR = { encode, draw, decode, _rs: { rsEncode, rsDecode } };
})(typeof window !== 'undefined' ? window : globalThis);
} catch (e) { console.error("Warrior: qr.js failed to start", e); }

/* ===================================== FILE: talk.js ===================================== */
try {
/* Warrior — Companion conversations (v5.5). Loads right before companion.js.
   Every conversation is a list of [who, line]. who: 'c' = companion, 'w' = your Warrior, 'v' = a visitor.
   Grouped by how the companion's age compares to your Warrior's: 'older', 'younger' or 'peer' (about the same).
   {c} companion name · {me} your Warrior · {v} visitor · {cw}/{mw} weapons · {cins}/{mins} instruments
   {mon} monsters your Warrior has beaten · {diff} age gap in days · {place} a random scene name */
(function () {
  'use strict';
  window.W = window.W || {};
  const T = W.CMP_TALK = {};

  /* ===================== companion + your Warrior, at home ===================== */
  T.home = {
    older: [
      [['c', "You're getting so big, {me}."], ['w', "I'm catching up to you, {c}!"]],
      [['c', 'When I was your age, I could barely lift a {cw}.'], ['w', 'Really? You make it look so easy.'], ['c', 'Years of practice. And a few bruised toes.']],
      [['c', 'Remember: stretch before you swing.'], ['w', 'Yes, {c}. I know, {c}. Every time, {c}.']],
      [['c', 'Proud of you. Just so you know.'], ['w', '…Thanks. That means a lot.']],
      [['c', "Tip: watch a monster's feet, not its teeth."], ['w', 'Feet. Got it. Wait, why feet?'], ['c', 'Feet tell you where it jumps next.']],
      [['c', 'Did you eat something green today?'], ['w', 'Does a green potion count?'], ['c', 'It does not.']],
      [['w', '{c}, what was it like when you were little?'], ['c', 'Loud. Mostly loud. And a lot of naps.']],
      [['w', '{c}, will I ever be as tough as you?'], ['c', 'Tougher. You have a better trainer than I did.']],
      [['w', 'Hey {c}, any advice?'], ['c', 'Rest is part of training. And never skip snacks.']],
      [['c', 'I lost a whole summer to a bad shield once.'], ['w', 'What happened?'], ['c', 'It was a lid. A pot lid. I was very confident.']],
      [['w', 'Do you ever get scared, {c}?'], ['c', 'Every fight. Being brave just means going anyway.'], ['w', '…I like that.']],
      [['c', 'Your stance is wider than last week.'], ['w', 'You noticed!'], ['c', 'I notice everything. Like the crumbs on your armor.']],
      [['c', 'I knew a warrior who never trained.'], ['w', 'What happened to them?'], ['c', 'A slime. A small one. We do not talk about it.']],
      [['w', "What's the hardest fight you've ever had?"], ['c', 'A dragon at dusk. Took three days to stop smelling like smoke.'], ['w', 'Whoa.']],
      [['c', 'Sit up straight, {me}.'], ['w', "I'm a warrior, not a statue."], ['c', 'Warriors with good posture live longer.']],
      [['w', 'Why do you always polish your {cw}?'], ['c', 'A clean blade is a calm mind.'], ['w', 'Mine is… mostly calm.']],
      [['c', 'Old knees, sharp eyes. Something moved in those trees.'], ['w', 'Where?!'], ['c', 'Just a squirrel. Good reflexes, though.']]
    ],
    younger: [
      [['c', '{me}! Teach me a move!'], ['w', 'Okay, watch closely. Spin, step, swing!'], ['c', 'Spin… step… whoa, dizzy.']],
      [['c', 'How did you get so strong?'], ['w', 'Training. And a LOT of snacks.']],
      [['c', 'Are you scared of anything?'], ['w', "Thunder. Don't tell anyone."], ['c', 'Your secret is safe with me.']],
      [['c', 'Can I carry your {mw} someday?'], ['w', 'When your arms are a little longer.']],
      [['c', 'Is it true you beat {mon} monsters?'], ['w', 'Every single one. Well, most of them.']],
      [['c', "What's the scariest thing out there?"], ['w', 'Mimics. Never trust a box with teeth.'], ['c', 'I will never open a box again.']],
      [['w', 'Stay close to me, okay, {c}?'], ['c', "I'm right here!"]],
      [['w', "You're doing great, {c}."], ['c', 'Really? You think so?!']],
      [['w', '{c}, want to learn a trick?'], ['c', 'Yes. Yes yes yes.'], ['w', 'Okay. First trick: patience.'], ['c', 'Aww, that is not a trick.']],
      [['c', 'I practiced my battle cry. Wanna hear it?'], ['w', 'Go for it.'], ['c', 'HYAAAAH!'], ['w', 'Okay, my ears are ringing.']],
      [['c', 'When I grow up I want a cape.'], ['w', 'Capes get caught on everything.'], ['c', 'Then I want TWO capes.']],
      [['c', 'Why is the sky blue?'], ['w', 'Because… uh… it just is.'], ['c', 'That is not a real answer, {me}.']],
      [['c', 'I found a feather! Is it from a griffin?'], ['w', "That's a pigeon feather."], ['c', 'A GRIFFIN pigeon.']],
      [['w', 'How is your {cw} practice going?'], ['c', 'I only hit myself twice today!'], ['w', "That's… progress."]],
      [['c', 'Do monsters have moms?'], ['w', '…I never thought about that.'], ['c', 'Now we both have to think about it.']],
      [['c', 'Can we stay up late tonight?'], ['w', 'Not if you want to grow tall.'], ['c', 'I can grow tall tomorrow.']],
      [['c', 'Sometimes I hear whispers at night.'], ['w', "That's just the wind. Probably."], ['c', 'Probably?!']]
    ],
    peer: [
      [['c', 'Race you to the {place}?'], ['w', "You're on! …After a snack."]],
      [['c', 'Bet I beat more monsters than you.'], ['w', "I'm at {mon}. Beat that, {c}."], ['c', '…I will. Eventually.']],
      [['c', 'Your {mw} needs polishing.'], ['w', 'Your face needs polishing.']],
      [['c', 'Did you hear that noise last night?'], ['w', 'That was you snoring, {c}.']],
      [['c', 'Best day ever or what?'], ['w', "Every day's a good day with a buddy."]],
      [['c', 'If a dragon shows up, I call dibs.'], ['w', 'No way. Dragon dibs are mine.']],
      [['w', "{c}, what's your favorite thing to fight?"], ['c', 'Goblins. Slow, and they drop coins.']],
      [['w', "Hey {c}, how's my hair?"], ['c', 'Heroic. Slightly crunchy.']],
      [['w', '{c}, you hungry?'], ['c', "Always. That's a silly question."]],
      [['c', 'Truth or dare?'], ['w', 'Dare.'], ['c', 'I dare you to pet the next slime.'], ['w', 'Truth. I pick truth.']],
      [['w', 'If you could have any weapon, what would it be?'], ['c', 'A sword that also makes sandwiches.'], ['w', 'Genius.']],
      [['c', 'Rock, paper, scissors for the last snack?'], ['w', 'Deal. Rock!'], ['c', 'Paper! Ha!'], ['w', 'Best two out of three.']],
      [['c', "I think that cloud looks like you."], ['w', 'Handsome and heroic?'], ['c', 'Lumpy.']],
      [['w', 'We should make a secret handshake.'], ['c', 'Bump, slap, spin, bow?'], ['w', 'Perfect. Nobody can ever know.']],
      [['c', "What's the worst thing you ever ate?"], ['w', 'A mushroom that winked at me.'], ['c', 'Why would you eat a winking mushroom?!']],
      [['w', 'Sometimes I wonder what is past the mountains.'], ['c', 'More mountains. And probably trolls.'], ['w', 'Let’s go someday.'], ['c', 'Together. Obviously.']],
      [['c', 'Do you ever feel like something is watching us?'], ['w', '…Now I do. Thanks, {c}.']]
    ]
  };
  /* single thoughts the companion says out loud */
  T.solo = {
    older: ['Ah, a quiet moment. Rare.', 'These old knees have seen some adventures.', '{me} has come a long way.', 'Mm. Smells like rain soon.', 'Back in my day, we fought slimes with sticks.', 'Every scar has a story. Most of mine are embarrassing.', 'Patience wins more fights than muscles.', 'I should write my stories down someday.'],
    younger: ['Everything here is so cool!', "I'm gonna be the bravest warrior ever!", 'Is that a cloud shaped like a dragon?!', 'I found a shiny rock! …It’s just a rock.', '{me} is the best!', 'One day my {cw} will be legendary.', 'Hyah! Hyah! …Did anyone see that?', 'I am not scared of the dark. Mostly.'],
    peer: ['Nice spot to hang out.', 'I could use a snack.', 'Anyone else hear that? No? Just me?', 'Practicing my battle pose. Hyah!', 'Having a buddy around is the best.', 'My {cw} feels lucky today.', 'Somebody should build a snack fort.', 'I wonder what {me} dreams about.']
  };
  T.weather = {
    rain: ['Rain again! Puddle jumping later?', 'My boots are full of water.', 'The rain sounds nice on the tent.'], storm: ['That thunder was LOUD.', 'Stay away from tall trees, {me}!', 'Count with me: one… two… BOOM.'],
    snow: ['Snowball fight! Ready, {me}?', 'My nose is frozen.', 'Every snowflake is different. Like monsters.'], fog: ["Can't see a thing in this fog.", 'Fog like this hides monsters…', 'Stay close. Something could be right behind us.'],
    hot: ['It’s so hot my armor is cooking me.', 'Water. Need water.', 'I could fry an egg on my helmet.'], cold: ['Brrr! Scoot closer, {me}.', 'My breath looks like smoke!', 'My fingers forgot how to fingers.'],
    night: ['Look at all those stars.', 'Night sounds are kind of spooky.', 'Did that shadow just move?'], clear: ['What a nice day.', 'Sun’s out, swords out!', 'Perfect day for an adventure.']
  };
  /* comments when you take care of your Warrior (the companion is never cared for themselves) */
  T.care = {
    feed: { older: ['Chew slowly, {me}.', 'Good. You need your strength.', 'Eat your greens, too.', 'A full belly makes a steady sword arm.'], younger: ['Can I have a bite? Just one?', 'Ooh, what is that?', 'That smells AMAZING.', 'Save the crunchy part for me!'], peer: ['Save me some!', 'Mmm, that smells good.', "Don't get crumbs on my side.", 'You eat like a hungry troll.'] },
    drink: { older: ['Good. Stay hydrated.', 'Small sips, {me}.', 'Water first, adventure second.'], younger: ['Bubbles! Is it fizzy?', 'I’m thirsty too! …Kidding.', 'Do a big gulp!'], peer: ['Cheers!', "Don't slosh it everywhere.", 'Chug! Chug! …Okay, sip.'] },
    clean: { older: ['Much better. You were getting ripe.', 'Clean warriors fight better. True story.', 'Behind the ears too.'], younger: ['You smell like flowers now!', 'Bath time! Splash splash!', 'You’re so shiny!'], peer: ['Finally. You smelled like a goblin.', 'Squeaky clean! Show-off.', "Now I'm the smelly one."] },
    train: { older: ['Keep your elbow up.', 'Good form! Again!', 'Breathe, then strike.', 'Slower. Then faster.'], younger: ['Whoa! Teach me that!', 'So cool! Hyah! Hyah!', 'Can I try next?', 'You’re like a real hero!'], peer: ["Nice! But I'm still faster.", 'Ooh, that one looked strong.', 'Show-off. Do it again.', 'Okay, that was actually cool.'] },
    heal: { older: ['Easy now. Rest a bit.', "That's better. Don't scare me like that."], younger: ['Are you okay?! You’re okay!', 'Phew! All better?'], peer: ['Back on your feet, champ.', 'Good as new!'] },
    pet: { older: ['Heh. {me} loves that.', 'Aww.'], younger: ['Me next! Me next!', 'Aww!'], peer: ['Look at that smile.', 'Somebody’s a big softie.'] }
  };
  /* fights */
  T.fightBrave = { older: ['Stay behind me, {me}!', "I've handled worse than a {m}.", 'Together, {me}! On three!', 'Steady. Let it come to us.'], younger: ['I’ll help, {me}! Hyah!', 'Not on my watch, {m}!', "{me}, I'm with you!", 'My first big fight! Okay! Okay!'], peer: ["I've got your back, {me}!", "Flank it! I'll go left!", "Let's show this {m} who's boss!", 'Last one to hit it buys snacks!'] };
  T.fightScared = ['{me}… that {m} is HUGE.', "I'll… cheer from back here!", "Is it gone? Tell me when it's gone.", 'Nope. Nope nope nope.'];
  T.getBrave = ['Okay… okay, I’m helping!', 'Fine! Nobody picks on my friend!', 'Here goes nothing!', 'Deep breath… CHARGE!'];
  T.hit = ['Take that!', 'Got it!', '{me}, now!', 'Hyah!', 'Right on the nose!', 'Bullseye!', 'Ha! Felt that one, huh?'];
  T.miss = ['Whoops!', 'Slippery thing!', 'Hold still!', 'It dodged!'];
  T.win = ['Teamwork!', 'High five, {me}!', 'We make a great team!', 'One less {m}!', 'Did you see that?!'];
  T.winW = ["Couldn't have done it without you, {c}!", 'Nice moves, {c}!', "You're a beast, {c}!", 'Same time tomorrow, {c}?'];
  T.fled = ['Yeah, keep running!', "And don't come back!", 'Scaredy-{m}!'];
  T.withVisitor = ['{v}, keep it busy!', 'Nice one, {v}!', '{v}! Watch out!', 'Three on one, {m}!', '{v}, on your left!'];
  T.ko = ['Hang on, {me}! Somebody tap Heal!', '{me}? Wake up! Please!', "I'll keep watch until you're better."];
  T.sick = ["You don't look so good, {me}.", 'Need me to get the healer?', 'Lie down. I’ll guard you.'];
  /* music */
  T.hearMain = { lo: ['That was… interesting!', 'I think that was a song?', 'Keep practicing! …Loudly, I guess.'], mid: ['Ooh, I like this one!', 'Play it again, {me}!', 'That {mins} sounds great!', 'My foot is tapping by itself.'], hi: ['That gave me chills.', 'Bravo! Bravo!', 'You should play at the castle.', 'I forgot where I was. That was beautiful.'] };
  T.playC = ['Your turn to listen, {me}!', 'I wrote this one myself.', 'Here’s a little tune.', 'This one goes out to {me}.'];
  T.hearC = ['Nice {cins}, {c}!', "Ooh, that's catchy, {c}!", 'Encore, {c}!', 'Not bad, {c}! Not bad at all.', "We should start a band."];
  T.wake = ['Morning, {me}!', '*yaaawn* Who stole the blanket?', 'Rise and shine!', 'You snore like a dragon, {me}.'];
  T.poke = ['Hey! That tickles!', 'Boop to you too!', 'Hi there!', 'Careful, I bite. Not really.', 'Yes? Need something?'];
  T.hello = [[['c', "Hi, {me}! I'm {c}. Nice place!"], ['w', 'Welcome, {c}! Make yourself at home.']], [['c', 'So THIS is where you live, {me}!'], ['w', 'A new friend! Hi, {c}!']], [['c', 'Hello! {c} reporting for duty!'], ['w', "Hey {c}! Glad you're here."]]];

  /* ===================== visitors meeting both of them ===================== */
  T.greetV = ["And who's this? A friend of {me}'s?", 'Oh! Two warriors!', 'Double the heroes today!', 'Well, look at you two!', "I don't think we've met. I'm {v}."];
  T.greetC = { older: ["I'm {c}. I look after this one.", 'Name’s {c}. I keep {me} out of trouble.', '{c}. Old friend of the family.'], younger: ["I'm {c}! {me}'s my hero!", "Hi! I'm {c}! I’m learning to be a warrior!", "I'm {c}! I’m way stronger than I look!"], peer: ["I'm {c}, {me}'s best friend!", '{c}. We’re a team.', "Hey! I'm {c}. We go way back."] };
  T.greetW = { older: ['{c} taught me almost everything.', '{c} still beats me at arm wrestling.'], younger: ['{c} follows me everywhere. It’s nice.', '{c} is getting stronger every day.'], peer: ["We're a team!", 'Best buddies. Most of the time.'] };
  T.greetV2 = ['A team! I love it.', 'You two look like trouble. The good kind.', "Well, it's nice to meet you both!", 'Two heroes for the price of one.'];
  /* mid-visit chats. Mix of: visitor talks to the companion, to your Warrior, or to both */
  T.visit = {
    any: [
      /* to both */
      [['v', 'How did you two meet?'], ['c', "{me}'s friend shared my DNA. Long story."], ['w', 'Best trade ever.']],
      [['v', 'Who is stronger, you or {c}?'], ['w', 'Me, obviously.'], ['c', "We'll see about that."]],
      [['v', 'Do you two train together?'], ['c', 'Every day. Well, most days.'], ['w', 'Unless there are snacks.']],
      [['v', 'Which of you snores louder?'], ['c', '{me}. By a mile.'], ['w', 'Lies. All lies.']],
      [['v', 'Got any good monster stories?'], ['c', 'Once a mimic tried to eat my boot. With me in it.'], ['w', 'I had to pull you out by the ankles!']],
      [['v', 'You two ever argue?'], ['w', 'Only about snacks.'], ['c', 'And whose turn it is to keep watch.'], ['v', 'So, always.']],
      [['v', 'What would you two do with a pile of gold?'], ['c', 'Buy a castle.'], ['w', 'Buy a castle made of cake.'], ['v', 'I like your thinking.']],
      [['v', 'Have you two ever seen a ghost?'], ['c', 'Once. It asked for directions.'], ['w', 'We sent it the wrong way.'], ['v', '…You did WHAT?']],
      [['v', 'Who is the better cook?'], ['w', '{c}.'], ['c', 'Definitely me. {me} once burned water.']],
      [['v', 'If a dragon showed up right now, what would you do?'], ['w', 'Fight it!'], ['c', 'Hide behind {me}. Then fight it.']],
      /* to the companion */
      [['v', '{c}, is {me} always this chatty?'], ['c', 'Always.'], ['w', 'Hey!']],
      [['v', 'Where are you from, {c}?'], ['c', 'Far from here. A friend sent me.'], ['v', "Well, you're welcome here anytime."]],
      [['v', 'That {cw} looks well used, {c}.'], ['c', 'It’s seen a few monsters.'], ['w', 'More than a few.']],
      [['v', '{c}, what do you like most about it here?'], ['c', 'The company. And the snacks.'], ['w', 'Mostly the snacks.']],
      [['v', '{c}, any tips for a traveler like me?'], ['c', 'Carry extra socks. Trust me.'], ['v', 'Wise words.']],
      [['v', 'Do you play anything, {c}?'], ['c', 'The {cins}. Badly, according to {me}.'], ['w', 'I said "loudly," not "badly."']],
      /* to your Warrior */
      [['v', '{me}, is {c} a good roommate?'], ['w', 'The best. Except the snoring.'], ['c', "That's YOU."]],
      [['v', 'So, {me}, does {c} help with monsters?'], ['w', 'Every time.'], ['c', 'Somebody has to.']],
      [['v', '{me}, how many monsters now?'], ['w', '{mon} and counting!'], ['c', 'I helped with the hard ones.']],
      [['v', 'You look happier with a friend around, {me}.'], ['w', 'I am.'], ['c', 'Aww.']],
      /* spooky */
      [['v', 'Did you hear about the lights in the woods last night?'], ['c', 'Lights?'], ['v', 'Floating. Green. No one carrying them.'], ['w', '…We’re sleeping with the lantern on.']],
      [['v', 'Something followed me here. I think it’s gone now.'], ['c', 'You THINK?'], ['w', '{c}, check behind the tent.'], ['c', 'You check behind the tent!']],
      [['v', 'They say a shadow knight walks the roads at midnight.'], ['w', 'Have you seen it?'], ['v', 'I’ve heard its armor. Clank… clank…'], ['c', 'Okay, I’m done with this story.']]
    ],
    older: [
      [['v', '{c}, you look older than {me}!'], ['c', 'By {diff} days. And I never let {me} forget it.'], ['w', 'Every. Single. Day.']],
      [['v', 'Any advice for {me}, {c}?'], ['c', 'Eat, rest, and never trust a smiling goblin.'], ['w', "I'll write that down."]],
      [['v', 'Is {c} your mentor, {me}?'], ['w', 'Kind of. A bossy one.'], ['c', 'A HELPFUL one.']],
      [['v', 'You must have seen a lot, {c}.'], ['c', 'Enough to know when to run.'], ['w', 'Which is never.'], ['c', 'Which is sometimes.']],
      [['v', '{me}, do you listen to {c}?'], ['w', 'Most of the time.'], ['c', 'Some of the time.']]
    ],
    younger: [
      [['v', 'Is {c} your little buddy, {me}?'], ['c', "I'm not THAT little!"], ['w', "You're perfectly sized, {c}."]],
      [['v', '{c}, what do you want to be when you grow up?'], ['c', 'As brave as {me}!'], ['w', 'Aww, stop it.']],
      [['v', 'Are you keeping {c} out of trouble, {me}?'], ['w', 'Trying to.'], ['c', 'I am NEVER in trouble.'], ['w', 'Yesterday. The beehive.']],
      [['v', '{c}, has {me} taught you any moves?'], ['c', 'The spin! Watch! …Whoa.'], ['v', 'Very… dizzy. Very nice.']],
      [['v', 'You’re lucky to have a big hero looking after you, {c}.'], ['c', 'I know!'], ['w', 'And I’m lucky too.']]
    ],
    peer: [
      [['v', 'Are you two the same age?'], ['c', "Pretty close. I'm the cooler one."], ['w', "Nope. That's me."]],
      [['v', 'You two are like twins.'], ['c', 'I’m the good-looking one.'], ['w', 'Keep dreaming.']],
      [['v', 'Who wins when you two spar?'], ['w', 'Me.'], ['c', 'Me.'], ['v', '…I’ll take that as a tie.']],
      [['v', 'Do you two ever go adventuring?'], ['c', 'We’re planning one past the mountains.'], ['w', 'With lots of snacks.']]
    ]
  };
  T.byeC = { older: ['Safe roads, {v}.', 'Come back anytime, {v}.', 'Keep your boots dry, {v}.'], younger: ['Bye, {v}! Come back soon!', 'Bye bye, {v}! Bring snacks!', 'Bye, {v}! I’ll practice till you’re back!'], peer: ['See ya, {v}!', 'Later, {v}!', 'Take care out there, {v}!'] };
  /* after a fight a visitor helped with */
  T.afterFight = [
    [['v', '{c}, that was some fine swordwork!'], ['c', "Thanks! You weren't bad yourself, {v}."]],
    [['v', 'You two fight like a real team!'], ['w', 'We practice.'], ['c', 'Sometimes.']],
    [['v', '{me}, {c}, remind me never to make you angry!'], ['c', 'Anytime, {v}!']],
    [['v', 'Is everyone okay?'], ['w', 'All good!'], ['c', 'My hair is ruined. Otherwise fine.']],
    [['v', 'Did you see how it ran from {c}?'], ['c', 'It ran from all of us.'], ['w', 'Mostly from {c}.']]
  ];
  /* a visitor shouting during a fight */
  T.visitorShout = ['{c}, watch its tail!', '{me}! {c}! Push it back!', 'Go, {c}!', 'Nice swing, {c}!', '{me}, behind you!', 'Together now!'];
})();
} catch (e) { console.error("Warrior: talk.js failed to start", e); }

/* ===================================== FILE: companion.js ===================================== */
try {
/* Warrior — Companion (v5.5)
   Bring a friend's Warrior to live alongside yours.
   • Settings > Companion: share YOUR Warrior's DNA (file through the share sheet: Messages, AirDrop, Mail, Files;
     a copyable code; or a QR code on screen) and import a friend's (file, pasted code, or scan their QR code).
   • One companion at a time. Turn them on or off at any time (off keeps their data), or delete them.
   • The companion is a snapshot: their stats, age and looks stay exactly as they were when shared.
   • They hang out on the home screen, sleep in the tent with your Warrior, fight monsters with the weapon they
     were born with, play their own instrument now and then, chat with your Warrior and with visitors (lines change
     with who is older or younger), and comment when you feed, water, wash or train your Warrior.
   • They never join mini-games and are never fed, washed or trained themselves.
   • Every speech bubble takes turns: only one bubble is ever on screen, and none of them cover a monster fight.
   • v5.5: lots more conversations (js/talk.js); your Warrior's own music always comes first.
   Loads after every other script (and after talk.js). */
(function () {
  'use strict';
  if (!window.W || !W.Anim || !W.Game || !W.UI) return;
  const A = W.Anim, UI = W.UI, GY = () => W.GROUND_Y;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const $ = id => document.getElementById(id), esc = W.esc || (s => String(s));
  const TAG = '\u2063\u2063';               /* invisible marker: "this line belongs to the companion" */
  const FADE = 300, GAP = 260;
  const readMs = (txt, long) => long ? 3000 : clamp(350 + String(txt).length * 52, 1500, 5000);
  const STAT_KEYS = ['hunger', 'thirst', 'fun', 'energy', 'hygiene', 'health', 'happiness', 'sadness', 'strength', 'wisdom', 'courage', 'bond'];
  const AXES = W.AXIS_KEYS || ['bravery', 'temper', 'vigor', 'warmth', 'curiosity'];
  const L = W.CMP_TALK || {};
  const C = W.Companion = {};

  /* =================== DNA: pack / unpack / share code =================== */
  const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const b64d = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); };
  function pack(G) {
    const d = G.dna, regen = W.makeDNA(G.seed, G.gender, G.race, { skin: d.skin, weapon: d.weapon }), diff = {};
    Object.keys(d).forEach(k => { if (k !== 'code' && JSON.stringify(d[k]) !== JSON.stringify(regen[k])) diff[k] = d[k]; });
    return [1, G.name || 'Warrior', G.gender === 'female' ? 'f' : 'm', G.race, G.seed >>> 0, d.skin, d.weapon, G.age || 0, G.level || 1,
      STAT_KEYS.map(k => Math.round((G.stats && G.stats[k]) || 0)), AXES.map(k => Math.round((G.pers && G.pers[k]) || 0)),
      G.path || 0, (G.traits || []).slice(0, 8), Math.round((G.build || 0) * 10) / 10, G.scars || 0, G.instrument || 0,
      (G.totals && G.totals.monsters) || 0, (G.totals && G.totals.songs) || 0, Object.keys(diff).length ? diff : 0, Math.floor(Date.now() / 1000)];
  }
  function unpack(a) {
    if (!Array.isArray(a) || a[0] !== 1 || a.length < 18) throw new Error('bad');
    const [, name, g, race, seed, skin, weapon, age, level, st, pe, path, traits, build, scars, ins, mon, songs, diff, at] = a;
    if (!W.RACES[race]) throw new Error('race');
    const gender = g === 'f' ? 'female' : 'male';
    const dna = Object.assign(W.makeDNA(seed >>> 0, gender, race, { skin, weapon: (W.WEAPONS.some(w => w.id === weapon) ? weapon : undefined) }), diff || {});
    const stats = {}, pers = {};
    STAT_KEYS.forEach((k, i) => stats[k] = clamp(+((st || [])[i]) || 0, 0, 100));
    AXES.forEach((k, i) => pers[k] = clamp(+((pe || [])[i]) || 0, -100, 100));
    return {
      name: String(name || 'Friend').slice(0, 12), gender, race, seed: seed >>> 0, dna, age: Math.max(0, age | 0), level: Math.max(1, level | 0), stats, pers,
      path: path && W.PATHS && W.PATHS[path] ? path : null, traits: (traits || []).filter(t => W.TRAITS && W.TRAITS[t]), build: +build || 0, scars: Math.min(3, scars | 0),
      instrument: ins && W.INSTRUMENTS && W.INSTRUMENTS.some(i => i.id === ins) ? ins : null, monsters: mon | 0, songs: songs | 0, sharedAt: (at || 0) * 1000
    };
  }
  C._t = { pack, unpack, parse };
  C.code = () => 'WCMP1:' + b64e(JSON.stringify(pack(W.G)));
  C.qrText = () => 'WCMP1:' + JSON.stringify(pack(W.G));
  /* reads anything a friend might send: our code, QR text, DNA file, or even a full backup */
  function parse(text) {
    let s = String(text || '').trim();
    if (!s) return { ok: false, msg: 'Nothing to import yet.' };
    try {
      if (s[0] === '{') { const j = JSON.parse(s); if (j && j.kind === 'companion' && j.code) s = String(j.code).trim(); else if (j && (j.data || j.stats)) return fromBackup(s); }
      const at = s.indexOf('WCMP1:'); if (at > 0) s = s.slice(at).split(/\s/)[0];
      if (s.startsWith('WCMP1:')) { const body = s.slice(6), arr = JSON.parse(body[0] === '[' ? body : b64d(body)); return { ok: true, arr, cp: unpack(arr) }; }
      if (s.startsWith('WRR1:')) return fromBackup(s);
    } catch (e) { return { ok: false, msg: 'That code looks damaged. Ask your friend to send it again.' }; }
    return { ok: false, msg: "That isn't Warrior DNA. Ask your friend for their Companion code, file or QR code." };
  }
  function fromBackup(s) {
    const r = W.Game.parseBackup(s); if (!r.ok) return r;
    try { const arr = pack(Object.assign({ totals: {} }, r.data)); return { ok: true, arr, cp: unpack(arr) }; } catch (e) { return { ok: false, msg: 'Could not read that Warrior.' }; }
  }

  /* =================== the saved companion =================== */
  let cache = null, cacheKey = '';
  function cp() {
    const G = W.G, s = G && G.companion; if (!s || !s.d) return null;
    const k = JSON.stringify(s.d); if (k !== cacheKey) { try { cache = unpack(s.d); } catch (e) { cache = null; } cacheKey = k; }
    return cache;
  }
  const active = () => { const G = W.G; return !!(G && G.stage === 'alive' && !G.needsName && G.companion && G.companion.on && cp()); };
  C.get = cp; C.active = active;

  /* =================== who is older? =================== */
  function rel() { const c = cp(), G = W.G, d = (c.age || 0) - (G.age || 0); return d >= 8 ? 'older' : d <= -8 ? 'younger' : 'peer'; }
  function vars(extra) {
    const c = cp(), G = W.G, wp = W.WEAPONS.find(w => w.id === c.dna.weapon) || { name: 'sword' }, mwp = W.WEAPONS.find(w => w.id === (G.dna && G.dna.weapon)) || { name: 'sword' };
    const ins = c.instrument && W.INSTRUMENTS ? (W.INSTRUMENTS.find(i => i.id === c.instrument) || {}).name : null;
    const mins = G.instrument && W.INSTRUMENTS ? (W.INSTRUMENTS.find(i => i.id === G.instrument) || {}).name : null;
    return Object.assign({ c: c.name, me: G.name, cw: wp.name.toLowerCase(), mw: mwp.name.toLowerCase(), cins: (ins || 'humming').toLowerCase(), mins: (mins || 'humming').toLowerCase(), diff: Math.abs((c.age || 0) - (G.age || 0)), mon: (G.totals && G.totals.monsters) || 0, cmon: c.monsters, place: pick(W.LANDSCAPES || [{ name: 'the meadow' }]).name }, extra || {});
  }
  const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
  /* don't repeat a conversation until most of the others have been used */
  const recent = [];
  function pickFresh(list) {
    if (!list || !list.length) return null;
    const fresh = list.filter(x => !recent.includes(x)), it = pick(fresh.length ? fresh : list);
    recent.push(it); if (recent.length > 40) recent.shift();
    return it;
  }

  /* =================== RUNTIME STATE =================== */
  const rt = { x: 50, dir: 1, act: 'idle', t0: 0, dur: 2000, tx: null, pose: {}, anc: null, side: -1, hidden: false, lt: 0, nextChat: 0, nextSong: 0, music: null, fight: null, lastSleep: false, pokeT: 0, talkUntil: 0, seenAwake: false };
  C.rt = rt;
  const inGame = () => !!document.querySelector('#overlay-root .mg-screen');
  function homeVisible() { const h = $('v-home'), ov = $('overlay-root'), sh = $('sheet-root'); return h && h.classList.contains('active') && !document.hidden && !(ov && ov.childElementCount) && !(sh && sh.childElementCount); }
  const enemy = () => { const e = W.Enemies && W.Enemies.cur; return e && e.k && e.k.name && e.state !== 'leave' && e.state !== 'dead' ? e : null; };
  const visitor = () => (W.Visitors && W.Visitors.cur) || null;
  function setAct(a, dur, now) { rt.act = a; rt.t0 = now || performance.now(); rt.dur = dur || 2500; }
  function reset() { rt.x = clamp((A.x || 64) + (A.x > 64 ? -18 : 18), 12, 116); rt.side = rt.x < A.x ? -1 : 1; rt.dir = -rt.side; setAct('idle', 2000); rt.fight = null; endMusic(true); hideC(true); }

  /* =================== SPEECH: one bubble at a time =================== */
  const CB = document.createElement('div'); CB.id = 'cbubble';
  (function () {
    const wrap = $('screenwrap'); if (wrap) wrap.appendChild(CB);
    const st = document.createElement('style'); st.id = 'companion-css';
    st.textContent = [
      '#cbubble{position:absolute;z-index:6;display:none;width:max-content;max-width:64%;pointer-events:none;background:#fff0dc;color:#2a1a10;border:3px solid #8a4a14;border-radius:10px;box-shadow:0 3px 0 rgba(40,20,0,.4);opacity:0;font-size:12px;font-weight:700;line-height:1.25;padding:6px 9px;transition:opacity .3s ease,left .15s linear,top .15s linear}',
      '#cbubble.show{display:block}#cbubble.on{opacity:1;transition:opacity .2s ease-out,left .15s linear,top .15s linear}',
      '#cbubble .cb-who{display:block;font-size:.78em;font-weight:900;color:#b0601a;letter-spacing:.2px;margin-bottom:1px;white-space:nowrap}',
      '#cbubble::before,#cbubble::after{content:"";position:absolute;left:var(--ctail,50%);width:0;height:0;border-style:solid;border-color:transparent}',
      '#cbubble::before{bottom:-11px;margin-left:-9px;border-width:11px 9px 0;border-top-color:#8a4a14}#cbubble::after{bottom:-7px;margin-left:-6px;border-width:7px 6px 0;border-top-color:#fff0dc}',
      '#cmp-card .cmp-top{display:flex;gap:12px;align-items:center}#cmp-card canvas.cmp-pv{width:64px;height:72px;flex:none;image-rendering:pixelated;border-radius:12px;border:2px solid var(--line);background:linear-gradient(#7fd0ff 0 66%,#6ec762 66% 84%,#cfae74 84%)}',
      '#cmp-card details{margin-top:10px;background:#120a28;border:2px solid var(--line);border-radius:12px;padding:0 10px}',
      '#cmp-card summary{cursor:pointer;list-style:none;padding:10px 0;font-weight:900;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:var(--teal);display:flex;align-items:center;gap:8px}',
      '#cmp-card summary::-webkit-details-marker{display:none}#cmp-card summary::after{content:"\\25BE";margin-left:auto;transition:transform .2s}#cmp-card details[open] summary::after{transform:rotate(180deg)}',
      '#cmp-card details .statrow{grid-template-columns:86px 1fr 30px}#cmp-card .cmp-sub{font-size:11px;font-weight:900;letter-spacing:1.5px;color:var(--teal);text-transform:uppercase;margin:12px 0 6px}',
      '.cmp-qr{display:block;margin:8px auto;width:min(78vw,300px);height:min(78vw,300px);image-rendering:pixelated;border-radius:12px;border:4px solid #fff;background:#fff}',
      '.cmp-video{display:block;width:100%;max-height:52vh;object-fit:cover;border-radius:14px;border:3px solid var(--line);background:#000}',
      '.cmp-scanbox{position:relative}.cmp-scanbox::after{content:"";position:absolute;left:18%;right:18%;top:14%;bottom:14%;border:3px dashed rgba(255,207,74,.85);border-radius:12px;pointer-events:none}',
      '.cmp-pv-big{display:block;margin:6px auto;width:120px;height:132px;image-rendering:pixelated;border-radius:12px;border:2px solid var(--line);background:linear-gradient(#7fd0ff 0 66%,#6ec762 66% 84%,#cfae74 84%)}'
    ].join('\n');
    document.head.appendChild(st);
  })();
  let cHideT = 0, cOffT = 0;
  const wb = () => $('bubble'), vb = () => $('vbubble');
  const wVisible = () => { const b = wb(); return !!(b && !b.classList.contains('hidden') && b.style.opacity !== '0'); };
  const vVisible = () => { const b = vb(); return !!(b && b.classList.contains('on') && b.classList.contains('show')); };
  const cVisible = () => CB.classList.contains('show');
  const anyVisible = () => wVisible() || vVisible() || cVisible();
  /* stricter: also counts a bubble that is still fading out */
  const anyOnScreen = () => { const b = wb(), v = vb(); return !!(b && !b.classList.contains('hidden')) || !!(v && v.classList.contains('show')) || cVisible(); };
  function hideC(instant) {
    clearTimeout(cHideT); clearTimeout(cOffT);
    if (!cVisible()) return;
    CB.classList.remove('on');
    if (instant) CB.classList.remove('show'); else cOffT = setTimeout(() => CB.classList.remove('show'), FADE + 20);
  }
  function placeC(snap) {
    if (!cVisible()) return;
    const cv = $('screen'); if (!cv || !cv.clientWidth) return;
    const a = rt.anc, wrapW = cv.parentElement.clientWidth, sx = cv.clientWidth / 128, sy = cv.clientHeight / 114;
    const hx = cv.offsetLeft + (a ? a.headX : rt.x) * sx, ht = cv.offsetTop + (a ? a.top : 70) * sy, bw = CB.offsetWidth, bh = CB.offsetHeight;
    let left = Math.round(clamp(hx - bw / 2, 6, Math.max(6, wrapW - bw - 6))), top = Math.round(Math.max(6, ht - bh - 14));
    if (W.bubbleDodge) [left, top] = W.bubbleDodge(CB, left, top, hx);     /* never cover a monster fight */
    if (snap) CB.style.transition = 'none';
    CB.style.left = left + 'px'; CB.style.top = top + 'px'; CB.style.setProperty('--ctail', Math.round(clamp(hx - left, 14, bw - 14)) + 'px');
    if (snap) { void CB.offsetWidth; CB.style.transition = ''; }
  }
  function showC(txt, ms) {
    const c = cp(); if (!c) return;
    if (wVisible()) { const b = wb(); if (b) { b.classList.add('hidden'); b.style.opacity = ''; } }
    clearTimeout(cHideT); clearTimeout(cOffT);
    CB.innerHTML = `<span class="cb-who">🤝 ${esc(c.name)}</span>${esc(txt)}`;
    CB.classList.add('show'); placeC(true); void CB.offsetWidth; CB.classList.add('on');
    A.lastSay = performance.now(); rt.talkUntil = performance.now() + (ms || readMs(txt));
    cHideT = setTimeout(() => hideC(false), ms || readMs(txt));
  }
  /* a visitor's bubble appearing always clears ours first */
  (function watchV() { const b = vb(); if (!b || !window.MutationObserver) return setTimeout(watchV, 1000); new MutationObserver(() => { if (vVisible() || b.classList.contains('show')) hideC(true); }).observe(b, { attributes: true, attributeFilter: ['class'] }); })();
  /* every Warrior bubble comes through here: companion-tagged lines go to the companion's bubble */
  const say0 = UI.say;
  UI.say = function (txt, ms) {
    if (typeof txt === 'string' && txt.indexOf(TAG) === 0) { showC(txt.slice(TAG.length), ms || readMs(txt)); return; }
    if (cVisible()) hideC(true);
    return say0.apply(this, arguments);
  };
  /* the queue: lines wait until no bubble is showing, then go one at a time */
  const Q = [];
  let gapUntil = 0;
  function say(who, txt, o) { if (!txt) return; o = o || {}; if (Q.length > 8) Q.shift(); Q.push({ who, txt, at: performance.now(), after: o.delay ? performance.now() + o.delay : 0, life: o.life || 9000, chain: !!o.chain }); }
  const sayC = (t, o) => say('c', t, o), sayW = (t, o) => say('w', t, o);
  /* a whole back-and-forth conversation; each line waits for the one before it */
  function convo(lines, v, o) { (lines || []).forEach((ln, i) => say(ln[0], fill(ln[1], v), i ? { chain: true } : (o || {}))); }
  function visitTalking() { const v = visitor(); return !!(v && (v.state === 'talk' || v.state === 'enter')); }
  function pump(now) {
    if (!Q.length) return;
    for (let i = Q.length - 1; i >= 0; i--) if (!Q[i].chain && now - Q[i].at > Q[i].life) { Q.splice(i, 1); while (Q[i] && Q[i].chain) Q.splice(i, 1); }
    if (!Q.length || anyOnScreen() || now < gapUntil || visitTalking() || !homeVisible()) return;
    const it = Q[0]; if (it.after && now < it.after) return;
    Q.shift();
    const ms = readMs(it.txt);
    if (it.who === 'c') showC(it.txt, ms);
    else if (it.who === 'v') visitorShout(it.txt, ms);
    else { try { say0.call(UI, it.txt, ms); } catch (e) { } A.lastSay = now; }
    gapUntil = now + ms + FADE + GAP;
    if (Q[0] && Q[0].chain) Q[0].at = now;          /* the next part of a conversation waits for this one */
  }
  /* a visitor yelling during a fight (uses their own bubble so it looks right) */
  function visitorShout(txt, ms) {
    const v = visitor(), b = vb(); if (!v || !b) return;
    b.innerHTML = `<span class="vb-who">${v.e || '👋'} ${esc(v.name)}</span>${esc(txt)}`;
    b.classList.add('show'); void b.offsetWidth; b.classList.add('on');
    setTimeout(() => { b.classList.remove('on'); setTimeout(() => { if (!b.classList.contains('on')) b.classList.remove('show'); }, FADE + 20); }, ms);
  }

  /* =================== VISITORS: three-way conversations =================== */
  let lastVisit = null, lastVState = null;
  const toLine = (who, t, v) => who === 'c' ? { who: 'c', txt: TAG + fill(t, v), pose: 'listen', lp: 'listen', comp: true }
    : { who, txt: fill(t, v), pose: who === 'v' ? 'talk' : 'talk', lp: 'listen', comp: true };
  const toLines = (conv, v) => conv.map(l => toLine(l[0], l[1], v));
  function joinVisit(v) {
    const s = v.script; if (!Array.isArray(s) || s.length < 4) return;
    const r = rel(), vv = vars({ v: v.name });
    /* hellos (after the first hi / hi-back) */
    const greet = [toLine('v', pick(L.greetV), vv), toLine('c', pick(L.greetC[r]), vv)];
    if (Math.random() < .7) greet.push(toLine('w', pick(L.greetW[r]), vv));
    if (Math.random() < .6) greet.push(toLine('v', pick(L.greetV2), vv));
    s.splice(2, 0, ...greet);
    /* two or three group chats, only between two activities so nothing gets cut in half */
    const pool = L.visit.any.concat(L.visit[r] || []);
    const slots = () => { const out = []; for (let i = 2 + greet.length + 1; i < s.length - 2; i++) if (s[i].act && !s[i].comp && s[i].act !== s[i - 1].act) out.push(i); return out; };
    const n = s.length > 22 ? 3 : 2;
    for (let k = 0; k < n; k++) {
      const sl = slots(); const at = sl.length ? sl[Math.floor(sl.length * (k + .5) / n)] || pick(sl) : s.length - 2;
      s.splice(at, 0, ...toLines(pickFresh(pool), vv));
      if (!sl.length) break;
    }
    /* goodbye */
    s.push(toLine('c', pick(L.byeC[r]), vv));
  }
  function visitTick() {
    const v = visitor();
    if (!v) { lastVisit = null; lastVState = null; return; }
    if (v !== lastVisit) { lastVisit = v; lastVState = v.state; if (v.state === 'enter') try { joinVisit(v); } catch (e) { console.error(e); } return; }
    /* a fight just ended: the visitor talks about it with both of them */
    if (lastVState === 'battle' && v.state !== 'battle' && v.script && (v.foughtWin || Math.random() < .5)) {
      const vv = vars({ v: v.name }), at = v.state === 'talk' ? Math.max(0, v.step + 3) : 4;
      v.script.splice(Math.min(at, v.script.length), 0, ...toLines(pick(L.afterFight), vv));
    }
    lastVState = v.state;
  }
  const curVisitLine = () => { const v = visitor(); return v && v.state === 'talk' && v.script ? v.script[v.step] : null; };

  /* =================== POSES =================== */
  const alt = (t, ms) => Math.floor(t / ms) % 2;
  const SAFE = ['idle', 'walk', 'swing', 'flex', 'jump', 'dance', 'look', 'sit', 'cheer', 'sad', 'scared', 'hide', 'wave', 'think', 'hearts', 'sleepy', 'roar', 'sing', 'blush', 'pet'];
  function actPose(name, tt) {
    const f = A.ACTS && A.ACTS[SAFE.includes(name) ? name : 'idle'];
    let p = {}; try { p = f ? f(tt, W.G) || {} : {}; } catch (e) { p = {}; }
    const o = {}; Object.keys(p).forEach(k => { if (k[0] !== '_') o[k] = p[k]; });
    if (p._dy) o._dy = p._dy;
    return o;
  }
  function basePose(now) {
    const c = cp(), S = c.stats, happy = S.happiness > 55 && S.sadness < 50;
    const p = { bob: 0, legs: 0, armF: 0, armB: 0, wAng: 14 + Math.sin(now / 600) * 3, look: 0, headDy: 0, eyes: 'open', mouth: happy ? 'smile' : 'neutral' };
    if (!rt.blinkAt || now > rt.blinkAt + 130) rt.blinkAt = now + 2200 + Math.random() * 2600;
    else if (now > rt.blinkAt) p.eyes = 'blink';
    return p;
  }

  /* =================== FIGHTS =================== */
  function braveryOf(e) {
    const c = cp(), k = e.k, S = c.stats;
    if (W.MONSTER_TIER && W.MONSTER_TIER(e.id) === 'grown' && c.age < 10) return .12;
    let p = .58 + c.pers.bravery / 160 + S.courage / 220 + S.strength / 320 - (k.scary || 0);
    if (['brawler', 'berserker', 'guardian', 'daredevil', 'survivor'].includes(c.path)) p += .18;
    if (c.age < 2) p -= .2;
    return clamp(p, .15, .95);
  }
  function tapEnemy(e) {
    const wrap = $('screenwrap'), cv = $('screen'); if (!wrap || !cv) return false;
    const r = cv.getBoundingClientRect(); if (!r.width) return false;
    const T = W.G.totals, b0 = T.bonks || 0, w0 = T.bonkWins || 0;
    const ev = { clientX: r.left + e.x / 128 * r.width, clientY: r.top + (e.y - e.k.h / 2) / 114 * r.height, bubbles: true, cancelable: true };
    let x; try { x = new PointerEvent('pointerdown', ev); } catch (er) { x = new MouseEvent('pointerdown', ev); }
    rt.tapping = true; try { wrap.dispatchEvent(x); } finally { rt.tapping = false; }
    T.bonks = b0; T.bonkWins = w0;
    return true;
  }
  function creditJournal(F) {
    const G = W.G, c = cp(), J = G.journal; if (!J || !J.length || !c) return; const now = Date.now();
    const userHelped = F && F.e ? (F.e.bonks || 0) > (F.taps || 0) : true;
    [J[0], J[J.length - 1]].forEach(j => {
      if (!j || now - (j.t || 0) > 5000 || j.cmp || !/ beat /.test(j.txt)) return;
      j.cmp = 1;
      if (j.txt.indexOf(G.name + ' and you beat') >= 0) j.txt = j.txt.replace(G.name + ' and you beat', userHelped ? `${G.name}, ${c.name} and you beat` : `${G.name} and ${c.name} beat`);
      else j.txt = j.txt.replace(G.name + ' ', `${G.name} and ${c.name} `);
    });
  }
  function fightTick(now, G, e, dt) {
    const c = cp(), v = visitor(), vv = vars({ m: e.k.name.toLowerCase(), v: v ? v.name : '' });
    if (!rt.fight || rt.fight.e !== e) {
      rt.fight = { e, brave: Math.random() < braveryOf(e), lines: 0, nextAtk: now + 900 + rnd(0, 600), lastSwing: 0, spoke: false, braveAt: now + rnd(3000, 5500) };
      endMusic(true);
    }
    const F = rt.fight, sg = Math.sign(e.x - A.x) || 1;
    if (!F.spoke && e.state !== 'enter') { F.spoke = true; sayC(fill(F.brave ? pick(L.fightBrave[rel()]) : pick(L.fightScared), vv), { delay: 900, life: 4000 }); }
    if (!F.brave && e.state === 'fight' && now > F.braveAt) { F.braveAt = 1e15; if (Math.random() < .5) { F.brave = true; sayC(pick(L.getBrave), { life: 3000 }); } }
    let tx;
    if (F.brave) {
      const visitorFlanks = v && v.state === 'battle' && v.warrior;
      tx = visitorFlanks ? e.x + sg * 22 : e.x + sg * 13;
      if (tx < 8 || tx > 120) tx = A.x - sg * 15;
    } else tx = A.x - sg * 11;
    tx = clamp(tx, 8, 120);
    const d = tx - rt.x, walking = Math.abs(d) > .8;
    rt.x += Math.sign(d) * Math.min(Math.abs(d), (F.brave ? 40 : 30) * dt);
    rt.dir = e.x >= rt.x ? 1 : -1;
    const tt = now - rt.t0;
    let pose;
    if (walking) pose = actPose('walk', tt);
    else if (F.brave) pose = now - F.lastSwing < 700 ? actPose('swing', (now - F.lastSwing) + 50) : actPose('flex', tt);
    else pose = actPose(alt(now, 1400) ? 'hide' : 'scared', tt);
    pose.weapon = F.brave ? true : pose.weapon;
    if (F.brave && !walking && ['standoff', 'fight', 'scare'].includes(e.state) && now > F.nextAtk) {
      F.nextAtk = now + 1050 + rnd(0, 650); F.lastSwing = now; try { W.audio.play('swing'); } catch (er) { }
      const p = clamp(.34 + c.stats.strength / 260 + (c.age >= 10 ? .08 : 0) + (c.level >= 10 ? .04 : 0), .2, .78);
      setTimeout(() => {
        const cur = W.Enemies && W.Enemies.cur; if (cur !== e || e.state === 'leave' || e.state === 'dead' || !active()) return;
        if (Math.random() < p) {
          if (e.hp > 1) { e.hp--; e.hitT = performance.now(); try { W.audio.play('hit'); W.Particles.burst('star', e.x, e.y - e.k.h / 2, 3, { speed: 22, life: 450 }); } catch (er) { } }
          else { F.killed = true; F.taps = (F.taps || 0) + 1; tapEnemy(e); setTimeout(() => creditJournal(F), 60); }
          if (F.lines < 4 && Math.random() < .35) { F.lines++; sayC(fill(v && Math.random() < .45 ? pick(L.withVisitor) : pick(L.hit), vv), { life: 2500 }); }
          else if (v && v.state === 'battle' && F.lines < 4 && Math.random() < .25) { F.lines++; say('v', fill(pick(L.visitorShout), vv), { life: 2500 }); }
        } else if (F.lines < 4 && Math.random() < .15) { F.lines++; sayC(pick(L.miss), { life: 2200 }); try { W.Particles.add({ kind: 'sparkle', x: e.x + rnd(-4, 4), y: e.y - e.k.h / 2, vy: -6, life: 400 }); } catch (er) { } }
      }, 160);
    }
    return pose;
  }
  function fightOver(now) {
    const F = rt.fight; rt.fight = null; if (!F || !active()) return;
    const e = F.e, vv = vars({ m: e.k.name.toLowerCase() });
    if (e.state === 'dead' || F.killed) {
      if (F.brave) creditJournal(F);
      setAct('cheer', 2200, now);
      sayC(fill(pick(L.win), vv), { delay: 1200, life: 5000 });
      if (F.brave && Math.random() < .5) sayW(fill(pick(L.winW), vv), { chain: true });
      if (F.brave) { const T = W.G.totals; T.cmpFights = (T.cmpFights || 0) + 1; }
    } else if (F.brave) sayC(fill(pick(L.fled), vv), { delay: 800, life: 4000 });
  }

  /* =================== MUSIC =================== */
  /* Your Warrior's music always comes first: same rules as before (energy, sleep, sickness, how often),
     and the companion only plays when your Warrior isn't about to. */
  const Bard = W.Bard;
  function endMusic(stop) {
    if (!rt.music) return;
    if (stop && Bard && Bard.playing && Bard.playing.who === 'companion') Bard.stop();
    rt.music = null; if (rt.act === 'music') setAct('idle', 1500);
    if (Bard && Bard.nextAt && Bard.nextAt < performance.now() + 4000) Bard.nextAt = performance.now() + 4000;   /* a short breath, then it's your Warrior's turn */
  }
  function musicGap() { const G = W.G, f = (W.MUSIC_FREQ || []).find(x => x.id === ((G && G.settings.musicFreq) || 'sometimes')); return f ? f.gap : 0; }
  function canPlayNow(G, now) {
    const c = cp(); if (!c.instrument || !Bard || !W.composeSong) return false;
    if (!musicGap() || G.sleeping || G.ko || enemy() || visitor() || A.act === 'music' || Bard.playing || !homeVisible() || inGame()) return false;
    if (c.stats.energy <= 12) return false;
    if (Bard.nextAt && Bard.nextAt - now < 20000) return false;          /* your Warrior's song is coming up soon */
    return true;
  }
  function startMusic(now) {
    const c = cp(), G = W.G, me = { name: c.name, age: c.age, stats: c.stats };
    let song; try { song = W.composeSong(me, c.instrument, { env: W.getEnv(G) }); } catch (e) { return; }
    if (!song || !song.notes || !song.notes.length) return;
    Bard.play(song, c.instrument, 'companion');
    rt.music = { song, t0: now, ni: 0, ms: Bard.songMs(song) }; setAct('music', rt.music.ms, now);
    rt.dir = A.x > rt.x ? 1 : -1;
    if (Bard.nextAt && Bard.nextAt < now + rt.music.ms + 4000) Bard.nextAt = now + rt.music.ms + 4000;
    const T = G.totals; T.cmpSongs = (T.cmpSongs || 0) + 1;
    if (Math.random() < .5) sayC(fill(pick(L.playC), vars()), { life: 3000 });
    sayC(`🎶 “${song.title}”`, { life: 4000 });
    sayW(fill(pick(L.hearC), vars()), { delay: Math.min(rt.music.ms * .6, 6000), life: rt.music.ms + 2000 });
  }
  function musicPose(now) {
    const M = rt.music, c = cp(), id = c.instrument, song = M.song, tt = now - M.t0, beatMs = 60000 / song.bpm, tier = song.tier;
    const ins = (W.INSTRUMENTS || []).find(i => i.id === id) || {};
    const pose = Object.assign({}, W.instrumentPose ? W.instrumentPose(id) : {}, { instrument: id, weapon: false, bob: alt(tt, beatMs) ? -1 : 0, headDy: alt(tt, beatMs * 2) });
    pose.eyes = tier === 0 ? (alt(tt, 900) ? 'wide' : 'happy') : tier >= 3 && alt(tt, 2400) ? 'closed' : 'happy';
    pose.mouth = ins.wind ? 'o' : 'smile';
    switch (id) {
      case 'guitar': case 'lute': pose.armF = 1; pose.armB = alt(tt, beatMs / 2) ? 6 : 0; break;
      case 'harp': pose.armF = alt(tt, beatMs / 2) ? 1 : 6; pose.armB = 0; break;
      case 'fiddle': pose.armF = 5; pose.armB = alt(tt, beatMs) ? 6 : 1; break;
      case 'drum': case 'xylophone': pose.armF = alt(tt, beatMs / 2) ? 2 : 6; pose.armB = alt(tt, beatMs / 2) ? 6 : 2; break;
      case 'bells': pose.armF = alt(tt, beatMs / 2) ? 2 : 3; break;
    }
    if (rt.anc) {
      const spb = 60000 / song.bpm; let i = M.ni;
      while (i < song.notes.length && song.notes[i].t * spb <= tt) {
        const n = song.notes[i]; i++;
        if (n.x === 'hat' || n.x === 'grace' || (n.x && n.x !== 'squeak' && Math.random() < .6)) continue;
        try { W.Particles.add({ kind: 'note', x: rt.anc.headX + rt.dir * (rt.anc.hw / 2 + 3) + rnd(-3, 3), y: rt.anc.top + 2, vy: -12 - tier * 2, vx: rt.dir * rnd(2, 8), life: 1100 + tier * 150, col: n.x === 'squeak' ? '#ff6a6a' : (ins.col || '#ffd84a') }); } catch (e) { }
      }
      M.ni = i;
    }
    return pose;
  }
  /* your Warrior just waits for the companion's song to finish (their own schedule is kept) */
  if (Bard && Bard.due) { const due0 = Bard.due; Bard.due = function () { if (rt.music && active()) return false; return due0.apply(this, arguments); }; }
  /* the companion listens to your Warrior's songs */
  let heardSong = null;
  function hearTick() {
    const p = A.params || {}, song = A.act === 'music' ? p.song : null;
    if (!song || song === heardSong) return;
    heardSong = song;
    if (Math.random() < .55) { const t = song.tier, key = t <= 0 ? 'lo' : t >= 3 ? 'hi' : 'mid'; sayC(fill(pick(L.hearMain[key]), vars()), { delay: 2200, life: 8000 }); }
  }

  /* =================== CARE REACTIONS =================== */
  const CARE = { feed: 'feed', drink: 'drink', clean: 'clean', trainAction: 'train', heal: 'heal', pet: 'pet' };
  Object.keys(CARE).forEach(fn => {
    const f = W.Game[fn]; if (typeof f !== 'function') return;
    W.Game[fn] = function () {
      const r = f.apply(this, arguments);
      try {
        if (r && r.ok && active() && !W.G.sleeping && (fn !== 'pet' || Math.random() < .35) && Math.random() < .85) {
          const k = CARE[fn]; sayC(fill(pick(L.care[k][rel()]), vars()), { delay: k === 'train' ? 2600 : 1800, life: 9000 });
          rt.react = { kind: k, until: performance.now() + 2600 };
        }
      } catch (e) { }
      return r;
    };
  });

  /* =================== IDLE CHATTER =================== */
  function chatTick(now, G) {
    if (now < rt.nextChat) return;
    rt.nextChat = now + rnd(40, 90) * 1000;
    if (G.sleeping || enemy() || visitor() || Q.length || !homeVisible() || A.act === 'music' || rt.music) return;
    const r = rel(), v = vars(), roll = Math.random();
    if (G.ko) { sayC(fill(pick(L.ko), v)); return; }
    if ((G.sick || G.injured) && roll < .5) { sayC(fill(pick(L.sick), v)); return; }
    if (roll < .68) convo(pickFresh(L.home[r]), v);
    else if (roll < .84) { const env = W.getEnv(G), k = env.kind === 'storm' ? 'storm' : env.kind === 'rain' ? 'rain' : env.kind === 'snow' ? 'snow' : env.kind === 'fog' ? 'fog' : env.hot ? 'hot' : env.cold ? 'cold' : env.night ? 'night' : 'clear'; sayC(fill(pick(L.weather[k]), v)); }
    else sayC(fill(pick(L.solo[r]), v));
  }

  /* =================== PER FRAME =================== */
  const upd0 = A.update;
  A.update = function (now, G, env) {
    const r = upd0.apply(this, arguments);
    try { tick(now, G, env); } catch (e) { console.error(e); }
    return r;
  };
  let wasActive = false;
  function tick(now, G) {
    const dt = Math.min(100, now - (rt.lt || now)) / 1000; rt.lt = now;
    if (inGame()) { endMusic(true); return; }
    const on = active();
    if (on !== wasActive) { wasActive = on; if (on) { reset(); rt.nextChat = now + rnd(15, 30) * 1000; rt.nextSong = now + musicGap() * rnd(.8, 1.5) + 30000; } else { endMusic(true); hideC(true); Q.length = 0; } }
    if (!on) return;
    if (cVisible() && (vVisible() || wVisible())) hideC(true);     /* never two bubbles at once */
    pump(now); placeC(false); visitTick();
    if (rt.music && (!Bard.playing || Bard.playing.song !== rt.music.song || now - rt.music.t0 > rt.music.ms || !homeVisible())) endMusic(!homeVisible());
    /* asleep: tucked in the tent with your Warrior */
    if (G.sleeping && !G.ko) {
      if (!rt.lastSleep) { rt.lastSleep = true; endMusic(true); rt.fight = null; if (rt.seenAwake && homeVisible()) W.Game.log('care', `🏕️ ${G.name} and ${cp().name} crawled into the tent.`); }
      rt.hidden = true;
      if (now - (rt.zT || 0) > 2600) { rt.zT = now; try { W.Particles.add({ kind: 'zzz', x: A.x + rnd(4, 8), y: GY() - 11, vy: -6, vx: rnd(2, 5), life: 2400 }); } catch (e) { } }
      return;
    }
    if (rt.lastSleep) { rt.lastSleep = false; rt.hidden = false; rt.x = clamp(A.x + 15, 12, 116); rt.dir = -1; setAct('sleepy', 2200, now); sayC(fill(pick(L.wake), vars()), { delay: 1500, life: 6000 }); }
    rt.hidden = false; rt.seenAwake = true;
    const c = cp(), tt = now - rt.t0;
    let pose = null;
    const e = enemy();
    if (e && !G.ko) pose = fightTick(now, G, e, dt);
    else if (rt.fight) fightOver(now);
    if (!pose) {
      hearTick();
      if (!rt.music && now > rt.nextSong) { rt.nextSong = now + (musicGap() || 9e9) * rnd(1.6, 2.8); if (canPlayNow(G, now) && Math.random() < .6) startMusic(now); }
      if (rt.music) pose = musicPose(now);
    }
    if (!pose) {
      const v = visitor(), vl = curVisitLine();
      let tx = null;
      if (G.ko) tx = A.x + (rt.side || 1) * 12;
      else if (v && v.state !== 'leave') { const side = v.x >= A.x ? -1 : 1; tx = A.x + side * 16; if (tx < 10 || tx > 118) tx = A.x - side * 9; }
      else if (A.act === 'train') tx = clamp(A.x - 20, 10, 118);
      else {
        const home = A.x + rt.side * 17;
        if (rt.act === 'walk' && rt.tx != null) tx = rt.tx;
        else if (Math.abs(rt.x - home) > 22) tx = home;
        if (now - rt.t0 > rt.dur && rt.act !== 'walk') {
          const roll = Math.random(), S = c.stats, P = c.pers;
          if (roll < .3) { rt.side = Math.random() < .3 ? -rt.side : rt.side; rt.tx = clamp(A.x + rt.side * rnd(13, 26), 10, 118); setAct('walk', 6000, now); }
          else setAct(W.wpick(['idle', 'look', 'sit', 'flex', 'think', 'jump', 'wave', 'hearts', 'dance', 'swing'], k => ({ idle: 4, look: 2, sit: 1.5 + Math.max(0, -P.vigor) / 30, flex: .8 + S.strength / 80, think: .6 + Math.max(0, P.curiosity) / 50, jump: S.happiness > 55 ? 1 : .2, wave: .5, hearts: P.warmth > 20 ? .8 : .1, dance: S.happiness > 70 ? .8 : .1, swing: .5 + Math.max(0, P.bravery) / 50 })[k]), rnd(2500, 5000), now);
        }
      }
      if (tx != null) {
        tx = clamp(tx, 10, 118); const d = tx - rt.x;
        if (Math.abs(d) > .8) { rt.x += Math.sign(d) * Math.min(Math.abs(d), 22 * dt); rt.dir = d > 0 ? 1 : -1; rt.walkTmp = true; }
        else { if (rt.act === 'walk') { rt.tx = null; setAct('idle', rnd(2000, 4000), now); } rt.walkTmp = false; }
      } else rt.walkTmp = false;
      const moving = rt.walkTmp || (rt.act === 'walk' && rt.tx != null);
      if (!moving) { if (v && v.state !== 'leave') rt.dir = (vl && vl.who === 'w') ? (A.x > rt.x ? 1 : -1) : (v.x > rt.x ? 1 : -1); else if (now % 9000 < 6000) rt.dir = A.x > rt.x ? 1 : -1; }
      if (moving) pose = actPose('walk', tt);
      else if (G.ko) pose = actPose('sad', tt);
      else if (rt.react && now < rt.react.until) pose = actPose(rt.react.kind === 'train' ? 'cheer' : rt.react.kind === 'pet' ? 'hearts' : 'wave', tt);
      else if (A.act === 'music') pose = actPose(c.stats.happiness > 55 ? 'dance' : 'sit', tt);
      else if (A.act === 'train') pose = actPose(alt(now, 1800) ? 'cheer' : 'look', tt);
      else if (vl && vl.who === 'c') pose = { mouth: alt(now, 160) ? 'open' : 'smile', eyes: 'open', headDy: alt(now, 700) };
      else if (v && v.state === 'talk') pose = { mouth: 'smile', eyes: 'open', headDy: alt(now, 900) };
      else if (now - rt.pokeT < 900) pose = actPose('jump', now - rt.pokeT);
      else pose = actPose(rt.act === 'walk' ? 'idle' : rt.act, tt);
      if (now < rt.talkUntil && !moving) pose.mouth = alt(now, 160) ? 'open' : (pose.mouth || 'smile');
    }
    rt.pose = Object.assign(basePose(now), pose || {});
    chatTick(now, G);
  }

  /* =================== DRAWING =================== */
  let drawing = false, cFight = false;
  const rend0 = A.render;
  A.render = function () { drawing = true; try { return rend0.apply(this, arguments); } finally { drawing = false; } };
  const front0 = W.drawSceneFront;
  W.drawSceneFront = function (ctx, env, t) {
    if (drawing && active() && !rt.hidden && W.G && !W.G.sleeping && !inGame()) {
      const m = ctx.getTransform ? ctx.getTransform() : null;
      try { drawCompanion(ctx, t); } catch (e) { console.error(e); } finally { if (m) ctx.setTransform(m); ctx.globalAlpha = 1; }
    }
    return front0.apply(this, arguments);
  };
  function drawCompanion(ctx, t) {
    const c = cp(), pose = Object.assign({}, rt.pose || {});
    cFight = !!(rt.fight && rt.fight.brave && pose.weapon);
    try {
      const anc = W.drawWarrior(ctx, c.dna, { x: rt.x, y: GY() + (pose._dy || 0), dir: rt.dir, age: c.age, t, pose, scars: c.scars, traits: c.traits, build: c.build, pers: c.pers, path: c.path, noShadow: true });
      if (anc) rt.anc = anc;
    } finally { cFight = false; }
  }
  /* the companion fights with the real weapon they were born with (not a stick) */
  const pw0 = W.paintWeapon;
  if (pw0) W.paintWeapon = function (R, tools, id, hx, hy, ang, Lb, tier, pal, t, stick) {
    if (cFight) { stick = false; Lb = Math.max(Lb, 9); tier = Math.max(tier, 1); }
    return pw0.call(this, R, tools, id, hx, hy, ang, Lb, tier, pal, t, stick);
  };
  /* tap the companion to say hi */
  (function bindTap() {
    const wrap = $('screenwrap'), cv = $('screen'); if (!wrap || !cv) return;
    wrap.addEventListener('pointerdown', ev => {
      if (rt.tapping || !active() || rt.hidden || !rt.anc || W.G.sleeping) return;
      const r = cv.getBoundingClientRect(); if (!r.width) return;
      const px = (ev.clientX - r.left) / r.width * 128, py = (ev.clientY - r.top) / r.height * 114;
      if (Math.abs(px - rt.x) > 8 || py < rt.anc.top - 2 || py > GY() + 3) return;
      const e = enemy(); if (e && Math.abs(px - e.x) <= 11 && py >= e.y - e.k.h - 6 && py <= e.y + 5) return;
      ev.stopImmediatePropagation(); ev.preventDefault();
      try { W.audio.init(); W.audio.play('poke'); W.Particles.add({ kind: 'heart', x: rt.anc.headX, y: rt.anc.top, vy: -14, life: 1000 }); } catch (e2) { }
      rt.pokeT = performance.now();
      if (!anyOnScreen() && !Q.length && Math.random() < .75) sayC(pick(L.poke), { life: 2500 });
    }, true);
  })();

  /* =================== SETTINGS > COMPANION =================== */
  const portrait = (canvas, c, pose) => { try { W.portrait(canvas, c.dna, { age: c.age, scars: c.scars, traits: c.traits, build: c.build, pers: c.pers, path: c.path, pose: pose || { eyes: 'happy', mouth: 'smile' } }, { align: 'bottom', pad: 4 }); } catch (e) { } };
  const bar = (v, col) => `<div class="bar"><i style="width:${clamp(v, 0, 100)}%;--c:${col}"></i></div>`;
  const statRow = (c, k, col) => `<div class="statrow"><span>${W.STAT_LABEL[k] || k}</span>${bar(c.stats[k], col)}<span class="num">${Math.round(c.stats[k])}</span></div>`;
  function describe(c) {
    const rc = W.RACES[c.race] || { name: c.race }, ds = W.describeDNA(c.dna), rar = (W.RARITY || []).find(r => r.id === c.dna.rarity) || { name: '', color: '#ccc' };
    const stg = W.STAGES[W.stageOf(c.age)], P = c.path && W.PATHS[c.path], ins = c.instrument && W.INSTRUMENTS ? W.INSTRUMENTS.find(i => i.id === c.instrument) : null;
    return { rc, ds, rar, stg, P, ins };
  }
  function cardHTML() {
    const G = W.G, s = G.companion, c = cp();
    let h = '';
    if (c) {
      const D = describe(c), r = rel(), relTxt = r === 'older' ? `${D.stg.name}, ${Math.abs(c.age - G.age)} days older than ${esc(G.name)}` : r === 'younger' ? `${D.stg.name}, ${Math.abs(c.age - G.age)} days younger than ${esc(G.name)}` : `${D.stg.name}, about the same age as ${esc(G.name)}`;
      h += `<div class="cmp-top"><canvas class="cmp-pv" id="cmp-pv"></canvas><div class="grow"><b style="font-size:17px;color:var(--gold)">${esc(c.name)}</b>
          <div class="muted">${c.gender === 'female' ? '♀' : '♂'} ${esc(D.rc.name)} · Day ${c.age} · LV ${c.level}</div><div class="muted">${relTxt}</div></div>
          <button class="toggle ${s.on ? 'on' : ''}" id="cmp-on" aria-label="Companion on or off"></button></div>
        <div class="muted" style="margin-top:8px">${s.on ? `${esc(c.name)} is hanging out with ${esc(G.name)} on the home screen.` : `${esc(c.name)} is resting. Turn them on to bring them back. Nothing is lost while they're off.`}</div>
        <details id="cmp-det"><summary>📋 ${esc(c.name)}'s stats</summary>
          <div class="muted" style="margin-bottom:6px">A snapshot from ${c.sharedAt ? W.fmtDate(c.sharedAt) : 'when they were shared'}. Companions don't age or change here.</div>
          <div><span class="rar" style="color:${D.rar.color};border-color:${D.rar.color}">${esc(D.rar.name)}</span> <span class="tag">${esc(D.stg.name)}</span>${D.P ? `<span class="tag">${D.P.icon} ${esc(D.P.name)}</span>` : ''}</div>
          <p>Weapon: <b>${esc(D.ds.weapon)}</b> · Plays: <b>${D.ins ? esc(D.ins.name) : 'nothing yet'}</b> · Armor: <b>${esc(D.ds.cls)}</b> · Hair: <b>${esc(D.ds.hair)}</b> · Marking: <b>${esc(D.ds.marking)}</b></p>
          <p>Personality: <b>${esc(W.persTitle(c.pers))}</b>${c.scars ? ` · Scars: <b>${c.scars}</b>` : ''} · Monsters beaten: <b>${c.monsters}</b> · Songs played: <b>${c.songs}</b></p>
          ${c.traits.length ? `<div>${c.traits.map(t => `<span class="tag">${W.TRAITS[t].e} ${esc(W.TRAITS[t].n)}</span>`).join('')}</div>` : ''}
          <div class="cmp-sub">Vitals</div>${statRow(c, 'hunger', '#ff9f43')}${statRow(c, 'thirst', '#4aa8ff')}${statRow(c, 'fun', '#b46bff')}${statRow(c, 'energy', '#ffd84a')}${statRow(c, 'hygiene', '#5eead4')}${statRow(c, 'health', '#ff5c7a')}
          <div class="cmp-sub">Heart & Mind</div>${statRow(c, 'happiness', '#4cd37b')}${statRow(c, 'sadness', '#6a8cff')}${statRow(c, 'strength', '#ff7a45')}${statRow(c, 'wisdom', '#9a6bff')}${statRow(c, 'courage', '#ffcf4a')}${statRow(c, 'bond', '#ff7ab8')}
          <p class="muted">DNA #${esc(c.dna.code || '')} · ${(W.G.totals.cmpFights || 0)} fights together · ${(W.G.totals.cmpSongs || 0)} songs played here</p>
        </details>
        <button class="btn ghost block" id="cmp-del" style="margin-top:10px;border-color:#a82a48;color:#ff9ab0">🗑️ Delete companion</button>`;
    } else {
      h += `<div class="muted">Bring a friend's Warrior to live with ${esc(G.name)}. They hang out, sleep in the tent, fight monsters, play music and chat. You can have one companion at a time.</div>`;
    }
    h += `<div class="cmp-sub">Share ${esc(G.name)}'s DNA</div>
      <div class="muted" style="margin-bottom:8px">Send it to a friend so ${esc(G.name)} can be their companion. It's a snapshot of how ${esc(G.name)} looks and feels right now.</div>
      <div class="btns"><button class="btn gold" id="cmp-share">📤 Share DNA file</button>
      <div class="btns two"><button class="btn" id="cmp-copy">📋 Copy code</button><button class="btn" id="cmp-qr">🔳 Show QR code</button></div>
      <button class="btn" id="cmp-text">💬 Send code as a message</button></div>
      <div class="cmp-sub">${c ? 'Replace companion' : 'Import a companion'}</div>
      <div class="btns"><button class="btn ${c ? '' : 'gold'}" id="cmp-scan">📷 Scan a QR code</button>
      <div class="btns two"><button class="btn" id="cmp-file">📂 Import file</button><button class="btn" id="cmp-paste">⌨️ Paste code</button></div></div>
      <input type="file" id="cmp-f" accept=".json,.txt,.warrior,application/json,text/plain" class="vh">`;
    return h;
  }
  function renderCard() {
    const card = $('cmp-card'); if (!card) return;
    const open = $('cmp-det') && $('cmp-det').open;
    card.innerHTML = cardHTML(); bindCard();
    if (open && $('cmp-det')) $('cmp-det').open = true;
    const c = cp(); if (c && $('cmp-pv')) requestAnimationFrame(() => portrait($('cmp-pv'), c));
  }
  C.renderCard = renderCard;
  function bindCard() {
    const G = W.G, tap = () => { try { W.audio.init(); W.audio.play('tap'); } catch (e) { } };
    const on = $('cmp-on'); if (on) on.onclick = () => {
      G.companion.on = !G.companion.on; W.Game.save(); try { W.audio.play(G.companion.on ? 'equip' : 'back'); } catch (e) { }
      const c = cp(); W.Game.log('event', G.companion.on ? `🤝 ${c.name} came back to hang out with ${G.name}.` : `🤝 ${c.name} went off to rest for a while.`);
      UI.toast(G.companion.on ? `${c.name} is back! 🤝` : `${c.name} is resting. Turn them back on any time.`, 2600); renderCard();
    };
    const del = $('cmp-del'); if (del) del.onclick = () => { tap(); confirmDelete(); };
    $('cmp-share').onclick = () => { tap(); shareFile(); };
    $('cmp-copy').onclick = async () => { tap(); const code = C.code(); try { await navigator.clipboard.writeText(code); UI.toast(`${G.name}'s DNA code copied! Paste it to a friend. 📋`, 3200); } catch (e) { showCode(code); } };
    $('cmp-text').onclick = async () => { tap(); const code = C.code(), text = `Meet ${G.name}, my Warrior! Add them as a companion: Settings > Companion > Paste code.\n\n${code}`; try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } showCode(code); };
    $('cmp-qr').onclick = () => { tap(); showQR(); };
    $('cmp-scan').onclick = () => { tap(); scan(); };
    $('cmp-file').onclick = () => { tap(); $('cmp-f').click(); };
    $('cmp-f').onchange = e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => tryImport(String(rd.result)); rd.readAsText(f); e.target.value = ''; };
    $('cmp-paste').onclick = () => { tap(); pasteSheet(); };
  }
  function inject() {
    const host = $('v-settings'); if (!host || $('cmp-card')) return;
    const heads = Array.from(host.querySelectorAll('h2.sec')), bk = heads.find(h => /backup/i.test(h.textContent)); if (!bk) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = `<h2 class="sec">Companion</h2><div class="card" id="cmp-card"></div>`;
    bk.before(...wrap.childNodes);
    renderCard();
  }
  const host = $('v-settings');
  if (host && window.MutationObserver) new MutationObserver(inject).observe(host, { childList: true, subtree: true });

  /* ---------- sharing ---------- */
  async function shareFile() {
    const G = W.G, code = C.code(), json = JSON.stringify({ app: 'Warrior', kind: 'companion', v: 1, name: G.name, code }, null, 1);
    const name = `warrior-dna-${(G.name || 'warrior').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    try {
      const file = new File([json], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: `${G.name}'s Warrior DNA`, text: `Add ${G.name} as a companion in Warrior: Settings > Companion > Import file.` }); UI.toast('DNA shared! 🤝', 2600); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    UI.toast('DNA file saved 💾', 2600);
  }
  function showCode(code) {
    const sh = UI.sheet(`<h3>📋 ${esc(W.G.name)}'s DNA code</h3><div class="sub">Select all of it and copy, then send it to a friend.</div><textarea id="cmp-code" readonly style="min-height:120px;font-size:12px">${esc(code)}</textarea><button class="btn gold block" id="cmp-cok" style="margin-top:10px">Done</button>`);
    const ta = sh.querySelector('#cmp-code'); setTimeout(() => { ta.focus(); ta.select(); }, 300); sh.querySelector('#cmp-cok').onclick = () => UI.closeSheet();
  }
  function showQR() {
    const G = W.G;
    const sh = UI.sheet(`<h3>🔳 ${esc(G.name)}'s DNA</h3><div class="sub">On your friend's phone: <b>Settings › Companion › Scan a QR code</b>, then point the camera here. Turn your brightness up if it's slow.</div>
      <canvas class="cmp-qr" id="cmp-qrc"></canvas><button class="btn gold block" id="cmp-qok" style="margin-top:6px">Done</button>`);
    requestAnimationFrame(() => { try { W.QR.draw(sh.querySelector('#cmp-qrc'), C.qrText(), 300); } catch (e) { UI.toast('Could not make a QR code. Use Copy code instead.', 3200); } });
    sh.querySelector('#cmp-qok').onclick = () => UI.closeSheet();
  }
  /* ---------- importing ---------- */
  function pasteSheet() {
    const sh = UI.sheet(`<h3>⌨️ Paste a companion code</h3><div class="sub">Paste the code your friend sent you (it starts with WCMP1:). A full Warrior backup code works too.</div>
      <textarea id="cmp-in" placeholder="WCMP1:…"></textarea><div class="btns two" style="margin-top:10px"><button class="btn ghost" id="cmp-pno">Cancel</button><button class="btn gold" id="cmp-pgo">Import</button></div>`);
    sh.querySelector('#cmp-pno').onclick = () => UI.closeSheet();
    sh.querySelector('#cmp-pgo').onclick = () => { const v = sh.querySelector('#cmp-in').value; if (!v.trim()) { UI.toast('Paste a code first.'); return; } tryImport(v); };
  }
  function tryImport(text) {
    const r = parse(text);
    if (!r.ok) { UI.toast(r.msg, 4000); try { W.audio.play('wrong'); } catch (e) { } return; }
    if ((r.cp.seed >>> 0) === (W.G.seed >>> 0) && r.cp.race === W.G.race) { UI.toast(`That's ${W.G.name}'s own DNA! Share it with a friend instead. 😄`, 4000); try { W.audio.play('wrong'); } catch (e) { } return; }
    confirmImport(r);
  }
  function confirmImport(r) {
    const G = W.G, c = r.cp, D = describe(c), old = cp();
    const sh = UI.sheet(`<div class="resultcard"><div class="muted">🤝 NEW COMPANION</div><canvas class="cmp-pv-big" id="cmp-big"></canvas><h3>${esc(c.name)}</h3>
      <div class="story"><span class="rar" style="color:${D.rar.color};border-color:${D.rar.color}">${esc(D.rar.name)} ${esc(D.rc.name)}</span><br>${c.gender === 'female' ? '♀ Girl' : '♂ Boy'} · ${esc(D.stg.name)} · Day ${c.age} · Level ${c.level}<br>
      Wields a ${esc(D.ds.weapon.toLowerCase())}${D.ins ? ` · plays the ${esc(D.ins.name.toLowerCase())}` : ''}</div>
      ${old ? `<div class="muted" style="margin-bottom:8px">This replaces ${esc(old.name)}. You can only have one companion.</div>` : ''}
      <div class="btns two"><button class="btn ghost" id="cmp-ino">Cancel</button><button class="btn gold" id="cmp-iyes">Add ${esc(c.name)}</button></div></div>`, { modal: true });
    requestAnimationFrame(() => portrait(sh.querySelector('#cmp-big'), c, { eyes: 'happy', mouth: 'grin', armF: 2, armB: 2 }));
    sh.querySelector('#cmp-ino').onclick = () => UI.closeSheet();
    sh.querySelector('#cmp-iyes').onclick = () => {
      G.companion = { d: r.arr, on: true, at: Date.now() }; cacheKey = '';
      const T = G.totals; T.cmpAdded = (T.cmpAdded || 0) + 1;
      W.Game.log('event', `🤝 ${c.name} the ${(W.RACES[c.race] || {}).name || ''} warrior joined ${G.name} as a companion!`);
      if (W.Game.checkBadges) W.Game.checkBadges(); W.Game.save();
      UI.closeSheet(true); try { W.audio.play('level'); } catch (e) { }
      UI.toast(`${c.name} moved in! Head Home to say hi. 🤝`, 3400); renderCard();
      wasActive = false;
      convo(pick(L.hello), vars(), { delay: 1500, life: 30000 });
    };
  }
  function confirmDelete() {
    const c = cp(); if (!c) return;
    const sh = UI.sheet(`<div class="resultcard"><div class="big">👋</div><h3>Delete ${esc(c.name)}?</h3><div class="story">${esc(c.name)} will leave for good. You can always import them again if your friend shares their DNA. To just give them a break, use the on/off switch instead.</div>
      <div class="btns two"><button class="btn gold" id="cmp-dno">Keep them</button><button class="btn red" id="cmp-dyes">Delete</button></div></div>`, { modal: true });
    sh.querySelector('#cmp-dno').onclick = () => UI.closeSheet();
    sh.querySelector('#cmp-dyes').onclick = () => { const G = W.G; W.Game.log('event', `👋 ${c.name} said goodbye and went home.`); G.companion = null; cacheKey = ''; W.Game.save(); UI.closeSheet(true); try { W.audio.play('back'); } catch (e) { } UI.toast(`${c.name} went home. 👋`, 2600); renderCard(); };
  }
  /* ---------- scanning a QR code with the camera ---------- */
  function scan() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { UI.toast('This device can\'t use the camera here. Ask your friend for the code instead.', 4200); return; }
    let stream = null, raf = 0, done = false, busy = false, detector = null, lastTry = 0;
    const stop = () => { done = true; cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(t => { try { t.stop(); } catch (e) { } }); stream = null; };
    const sh = UI.sheet(`<h3>📷 Scan a QR code</h3><div class="sub">Point the camera at your friend's Warrior DNA QR code (their Settings › Companion › Show QR code).</div>
      <div class="cmp-scanbox"><video class="cmp-video" id="cmp-vid" playsinline muted autoplay></video></div><div class="muted" id="cmp-st" style="text-align:center;margin:8px 0">Starting the camera…</div>
      <button class="btn ghost block" id="cmp-sno">Cancel</button>`, { onClose: stop });
    const vid = sh.querySelector('#cmp-vid'), st = sh.querySelector('#cmp-st'), cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
    sh.querySelector('#cmp-sno').onclick = () => UI.closeSheet();
    try { if ('BarcodeDetector' in window) detector = new window.BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { detector = null; }
    const found = text => {
      if (done) return; const r = parse(text);
      if (!r.ok) { st.textContent = 'That QR code isn\'t Warrior DNA. Keep looking…'; return; }
      stop(); try { W.audio.play('coin'); } catch (e) { } UI.closeSheet(true); setTimeout(() => tryImport(text), 60);
    };
    const loop = async now => {
      if (done) return; raf = requestAnimationFrame(loop);
      if (busy || now - lastTry < 120 || vid.readyState < 2 || !vid.videoWidth) return;
      busy = true; lastTry = now;
      try {
        if (detector) { const codes = await detector.detect(vid); if (codes && codes[0] && codes[0].rawValue) { found(codes[0].rawValue); return; } }
        const sc = Math.min(1, 520 / Math.max(vid.videoWidth, vid.videoHeight)), w = Math.round(vid.videoWidth * sc), h = Math.round(vid.videoHeight * sc);
        if (cv.width !== w) { cv.width = w; cv.height = h; }
        cx.drawImage(vid, 0, 0, w, h);
        const d = cx.getImageData(0, 0, w, h).data, g = new Uint8Array(w * h);
        for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
        const txt = W.QR.decode(g, w, h); if (txt) found(txt);
      } catch (e) { } finally { busy = false; }
    };
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }).then(s => {
      if (done) { s.getTracks().forEach(t => t.stop()); return; }
      stream = s; vid.srcObject = s; const p = vid.play(); if (p && p.catch) p.catch(() => { });
      st.textContent = 'Looking for a QR code…'; raf = requestAnimationFrame(loop);
    }).catch(err => {
      st.innerHTML = err && err.name === 'NotAllowedError' ? 'Camera permission was denied. On iPhone: <b>Settings › Safari › Camera › Allow</b>, then try again. Or use <b>Paste code</b>.' : 'Could not start the camera. Use <b>Paste code</b> or <b>Import file</b> instead.';
    });
  }

  /* =================== BADGES =================== */
  if (W.BADGES) {
    const has = id => W.BADGES.some(b => b.id === id), T = G => G.totals || {};
    const add = b => { if (!has(b.id)) W.BADGES.push(Object.assign({ secret: false }, b)); };
    add({ cat: 'heart', tier: 1, id: 'cmp_add', e: '🤝', n: 'Best Buds', d: 'Add a companion from a friend.', t: G => (T(G).cmpAdded || 0) >= 1 });
    add({ cat: 'heart', tier: 2, id: 'cmp_fight5', e: '⚔️', n: 'Tag Team', d: 'Beat 5 monsters with your companion.', t: G => (T(G).cmpFights || 0) >= 5, p: G => [Math.min(T(G).cmpFights || 0, 5), 5] });
    add({ cat: 'heart', tier: 3, id: 'cmp_fight25', e: '🛡️', n: 'Unbreakable Duo', d: 'Beat 25 monsters with your companion.', t: G => (T(G).cmpFights || 0) >= 25, p: G => [Math.min(T(G).cmpFights || 0, 25), 25] });
    add({ cat: 'heart', tier: 1, id: 'cmp_songs5', e: '🎶', n: 'Front Row Seat', d: 'Hear your companion play 5 songs.', t: G => (T(G).cmpSongs || 0) >= 5, p: G => [Math.min(T(G).cmpSongs || 0, 5), 5] });
  }

  /* =================== HOW TO PLAY: a line about companions =================== */
  const how0 = UI.howTo;
  if (how0) UI.howTo = function () {
    const r = how0.apply(this, arguments);
    try {
      const card = document.querySelector('#sheet-root .sheet .card');
      if (card && !card.querySelector('.cmp-help')) { const p = document.createElement('p'); p.className = 'cmp-help'; p.innerHTML = '🤝 <b>Companions.</b> In Settings › Companion, share your Warrior\'s DNA (file, code or QR code) and import a friend\'s. Their Warrior moves in: they hang out, sleep in the tent, fight monsters with their own weapon, play their own instrument and chat with your Warrior and visitors. They\'re a snapshot, so they don\'t age or need care, and they sit out mini-games. Your Warrior still plays their own music on the usual schedule. Turn the companion off or delete them any time.'; const ref = Array.from(card.querySelectorAll('p')).find(x => /Visitors stop by/.test(x.textContent)); if (ref) ref.after(p); else card.appendChild(p); }
    } catch (e) { }
    return r;
  };
})();
} catch (e) { console.error("Warrior: companion.js failed to start", e); }

/* ===================================== FILE: prices.js ===================================== */
try {
/* Warrior — v6.1 prices. Everything is about 35-40% cheaper than v5.5.
   Food and drinks use one clear price list (set here, last, so nothing stacks on top of it),
   and renaming costs 12 coins (+3 per rename, up to 24) instead of 20 (+5, up to 40). */
(function () {
  'use strict';
  if (!window.W || W._prices61) return; W._prices61 = true;
  const PRICE = {
    bread: 2, apple: 2, cheese: 3, mushroom: 3, drumstick: 5, fish: 5, stew: 7, cake: 8,
    water: 1, milk: 2, juice: 3, cocoa: 4, tea: 4, mana: 8
  };
  [W.FOODS, W.DRINKS].forEach(list => (list || []).forEach(f => {
    if (PRICE[f.id] != null) f.cost = PRICE[f.id];
    else { const old = +f.cost || 0; if (old > 0) f.cost = Math.max(1, Math.round(old * .62)); }
  }));
  if (W.Game) W.Game.renameCost = function () { return 12 + Math.min(4, (W.G && W.G.renames) || 0) * 3; };
})();
} catch (e) { console.error("Warrior: prices.js failed to start", e); }

/* ===================================== FILE: together.js ===================================== */
try {
/* Warrior — Together (v5.7). Loads last, after companion.js.
   1. The companion notices how your Warrior is doing (sleepy, hungry, thirsty, dirty, bored, sad, sick, hurt,
      low health, very happy, very strong, very close) and says something about it, often with a reply from your
      Warrior. They act on it too: yawning along, hugging, flexing, dancing.
   2. More care reactions: petting, eating, drinking, washing, training and healing. When your Warrior eats or
      drinks, the companion can react to the actual food or drink.
   3. Personal space: anyone can walk past or behind anyone, and stand close by, but nobody stays standing right
      in front of someone else. After about a second, the companion or visitor steps aside.
   Every line waits its turn: only one speech bubble is ever on screen. */
(function () {
  'use strict';
  if (!window.W || !W.Anim || !W.Game || !W.UI) return;
  const A = W.Anim, $ = id => document.getElementById(id);
  const pick = a => a[Math.floor(Math.random() * a.length)], rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const C = W.Companion || null, TALK = W.CMP_TALK || null;
  const TAG = '\u2063\u2063';
  const readMs = txt => clamp(350 + String(txt).length * 52, 1500, 5000);
  const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
  const cmpOn = () => !!(C && C.active && C.active());
  const visitor = () => (W.Visitors && W.Visitors.cur) || null;
  const enemy = () => { const e = W.Enemies && W.Enemies.cur; return e && e.k && e.state !== 'leave' && e.state !== 'dead' ? e : null; };
  function homeVisible() { const h = $('v-home'), ov = $('overlay-root'), sh = $('sheet-root'); return !!(h && h.classList.contains('active') && !document.hidden && !(ov && ov.childElementCount) && !(sh && sh.childElementCount)); }
  function rel() { const c = C.get(), d = ((c && c.age) || 0) - ((W.G && W.G.age) || 0); return d >= 8 ? 'older' : d <= -8 ? 'younger' : 'peer'; }
  function vars(extra) { const c = C.get() || {}, G = W.G; return Object.assign({ c: c.name || 'Friend', me: G.name }, extra || {}); }

  /* =================== WHAT THE COMPANION SAYS ABOUT YOUR WARRIOR =================== */
  /* each entry is a conversation: [who, line]. 'c' = companion, 'w' = your Warrior */
  const STAT = {
    sleepy: {
      older: [[['c', 'You can barely keep your eyes open, {me}.'], ['w', "I'm fine. I'm totally… *yawn*… fine."], ['c', 'Bed. Now. Warrior orders.']], [['c', 'Rest is training too. Go lie down.'], ['w', 'Five more minutes…']], [['c', 'Even heroes need sleep, {me}.']]],
      younger: [[['c', "Are you sleepy? You're doing the droopy face."], ['w', "I don't have a droopy face."], ['c', "You're doing it right now!"]], [['c', '*yaaawn* …Now I’m sleepy too. Thanks, {me}.']], [['c', 'Want me to keep watch while you nap?'], ['w', 'Would you? Thanks, {c}.']]],
      peer: [[['c', 'You just yawned so big I saw your lunch.'], ['w', 'Rude. Accurate, but rude.']], [['c', "Nap race? First one asleep wins."], ['w', "You're on. Zzz…"]], [['c', "You look like a zombie, {me}. A tired zombie."]]]
    },
    hungry: {
      older: [[['c', 'When did you last eat, {me}?'], ['w', '…What day is it?'], ['c', 'Food. Now.']], [['c', "Your stomach is louder than a troll's snore."]], [['c', 'An empty belly makes a shaky sword arm.']]],
      younger: [[['c', 'Your tummy just growled at me!'], ['w', "That wasn't me. That was… a bear."]], [['c', 'Should we get snacks? Please say snacks.']], [['c', 'I can hear your belly from here, {me}!']]],
      peer: [[['c', 'Was that thunder, or your stomach?'], ['w', 'Stomach. Definitely stomach.']], [['c', "You're staring at that rock like it's a sandwich."], ['w', 'It does look kind of crunchy.']], [['c', 'Someone feed {me} before they eat my boots.']]]
    },
    thirsty: {
      older: [[['c', 'Your lips are cracked, {me}. Drink something.'], ['w', 'I was getting to it.']], [['c', 'Water first. Adventures later.']], [['c', "You can't fight thirsty. Trust me."]]],
      younger: [[['c', 'You look like a dried-up raisin!'], ['w', 'A heroic raisin, thank you.']], [['c', 'Want to share a juice? …You can have most of it.']], [['c', 'Drink something, {me}! You’re all crunchy!']]],
      peer: [[['c', 'You sound like sandpaper, {me}.'], ['w', '*croak* …Water, please.']], [['c', 'Someone get this warrior a drink!']], [['c', "Last one to the water barrel is a slime."], ['w', '*too thirsty to run*']]]
    },
    dirty: {
      older: [[['c', 'When did you last wash, {me}?'], ['w', '…Does rain count?'], ['c', 'No.']], [['c', 'A clean warrior is a healthy warrior. Bath time.']], [['c', "I've smelled goblin caves fresher than you right now."]]],
      younger: [[['c', 'Phew! {me}, you smell like old socks!'], ['w', "I'll have you know these socks are vintage."]], [['c', 'Are those flies following you?!']], [['c', "Can I help wash you? I'll bring bubbles!"]]],
      peer: [[['c', 'Stand downwind, {me}. Please.'], ['w', 'This is my natural scent.'], ['c', "Nature is crying."]], [['c', 'I can see a mud mustache on you.']], [['c', 'Bath. Now. For both our sakes.']]]
    },
    bored: {
      older: [[['c', "You look bored. Want to hear a story from my glory days?"], ['w', '…Maybe a game instead?'], ['c', 'Rude. But fair.']], [['c', 'A bored warrior gets into trouble. Go play something.']], [['c', 'When I was bored, I polished my {cw}. You could too.'], ['w', "I'd rather play a game."]]],
      younger: [[['c', "I'm bored. Are you bored? Let's do something!"], ['w', 'Like what?'], ['c', "Anything! Everything! Let's go!"]], [['c', 'Wanna play? Please? Pleeeease?']], [['c', "Let's play a game! I'll even let you win. Maybe."]]],
      peer: [[['c', "I'm so bored I counted the grass."], ['w', 'How many?'], ['c', 'Lost count at seven.']], [['c', 'Wanna play a game? Loser does pushups.']], [['c', "You've been staring at that cloud for an hour."], ['w', 'It looks like a sandwich.']]]
    },
    sad: {
      older: [[['c', 'Hey. Rough day?'], ['w', '…Yeah.'], ['c', "Sit with me. You don't have to talk."]], [['c', "Even the bravest warriors have sad days. It's okay."], ['w', 'Thanks, {c}.']], [['c', "I'm right here, {me}. Always."]]],
      younger: [[['c', 'Are you sad, {me}? Do you want a hug?'], ['w', '…Yeah. I really do.']], [['c', "I made you a flower crown! Well, it's mostly weeds."], ['w', "It's perfect. Thank you."]], [['c', "Don't be sad! I'll do my silly dance!"]]],
      peer: [[['c', 'You okay? You seem down.'], ['w', 'Just one of those days.'], ['c', 'Then we ride it out together.']], [['c', 'Want me to tell a terrible joke? It might help.'], ['w', 'Okay. Hit me.'], ['c', "What's a ghost's favorite fruit? Boo-berries."], ['w', '…Heh. That was terrible.']], [['c', 'Hey. I’m glad you’re my friend, {me}.']]]
    },
    sick: {
      older: [[['c', "You're burning up, {me}. Lie down."], ['w', "I'm okay… mostly…"]], [['c', 'Someone tap Heal for this one. Please.']], [['c', "I'll keep watch. You just rest."]]],
      younger: [[['c', 'Are you sick? You look green. Greener than usual.'], ['w', '*sniffle* …Maybe a little.']], [['c', 'I’ll make you soup! …Do we have soup?']], [['c', 'Get better soon, okay? Promise?']]],
      peer: [[['c', "Don't sneeze on me, {me}."], ['w', '*ACHOO!*'], ['c', '…Thanks for that.']], [['c', 'You look terrible. Like, really terrible. Get some healing.']], [['c', "I'll fight the monsters today. You just rest."]]]
    },
    hurt: {
      older: [[['c', "Let me see that. Hmm. You'll live."], ['w', 'That’s reassuring?']], [['c', 'Walk it off slowly. Or better, get it healed.']], [['c', 'Every warrior limps sometimes. Heal up.']]],
      younger: [[['c', 'Are you hurt?! Does it hurt a lot?'], ['w', "Only when I move. Or breathe."]], [['c', 'I’ll kiss it better! …Or maybe the healer should.']], [['c', 'You’re so brave, {me}. Even hurt.']]],
      peer: [[['c', "You're limping, {me}."], ['w', "It's a cool new walk."], ['c', "It's really not."]], [['c', 'Lean on me. Come on.']], [['c', 'Need me to carry your {mw}?']]]
    },
    lowhp: {
      older: [[['c', "You look worn out, {me}. Heal up before the next fight."]], [['c', 'Your health is low. No heroics today.']]],
      younger: [[['c', "{me}, you don't look so good… Are you okay?"], ['w', "I'll be alright, {c}."]], [['c', "Please heal up! I'm worried!"]]],
      peer: [[['c', 'You look rough. Like, monster-chewed rough.'], ['w', 'Thanks, {c}. Really.']], [['c', 'Heal up. I need my sparring partner in one piece.']]]
    },
    happy: {
      older: [[['c', "It's good to see you smiling, {me}."], ['w', "It's a good day, {c}."]], [['c', 'You’re glowing. Must be all that hard work.']]],
      younger: [[['c', "You're so happy today! I'm happy too!"], ['w', 'Then let’s be happy together!']], [['c', 'Your smile is the best, {me}!']]],
      peer: [[['c', "Okay, what's with the big grin?"], ['w', 'Just a great day!'], ['c', "Fine. I'm grinning too now."]], [['c', 'Best mood ever, huh? Love to see it.']]]
    },
    strong: {
      older: [[['c', "Look at those arms. You've been training."], ['w', 'Every single day!']], [['c', "You might be stronger than me now. Might."]]],
      younger: [[['c', 'Whoa, you’re SO strong! Can you lift me?'], ['w', 'With one hand!'], ['c', 'Wheee!']], [['c', 'I want muscles like yours someday!']]],
      peer: [[['c', 'Show-off. Your muscles have muscles.'], ['w', 'Jealous?'], ['c', '…A little.']], [['c', "Arm wrestle me. I bet I still win."], ['w', "You won't."]]]
    },
    close: {
      older: [[['c', "I'm proud to be your friend, {me}."], ['w', 'Me too, {c}. More than you know.']], [['c', 'We make a good team, you and I.']]],
      younger: [[['c', "You're my favorite person ever, {me}."], ['w', "And you're mine, {c}."]], [['c', 'Best friends forever? Pinky promise?'], ['w', 'Pinky promise.']]],
      peer: [[['c', "Hey. You're the best, you know that?"], ['w', 'I know. You too.']], [['c', 'Partners in crime. Well, partners in monster-bonking.']]]
    }
  };
  /* what the companion does while saying it (only poses they already know) */
  const STAT_POSE = { sleepy: 'sleepy', hungry: 'think', thirsty: 'look', dirty: 'look', bored: 'jump', sad: 'hearts', sick: 'sad', hurt: 'sad', lowhp: 'think', happy: 'dance', strong: 'flex', close: 'hearts' };
  /* which one matters most right now (first match wins) */
  function statKey(G) {
    const S = G.stats || {};
    if (G.sick) return 'sick';
    if (G.injured) return 'hurt';
    if (S.health < 40) return 'lowhp';
    if (S.hunger < 25) return 'hungry';
    if (S.thirst < 25) return 'thirsty';
    if (S.energy < 28) return 'sleepy';
    if (S.hygiene < 25 || (G.messes || 0) >= 2) return 'dirty';
    if (S.sadness > 65) return 'sad';
    if (S.fun < 25) return 'bored';
    const good = [];
    if (S.happiness > 80) good.push('happy');
    if (S.strength > 75) good.push('strong');
    if (S.bond > 80) good.push('close');
    return good.length ? pick(good) : null;
  }

  /* =================== MORE CARE REACTIONS =================== */
  const MORE_CARE = {
    feed: { older: ['Not too fast. You’ll get hiccups.', 'Good choice. Fuel for the fight.', 'Remember to chew. Warriors chew.'], younger: ['Is it yummy? It looks yummy!', 'Crumbs everywhere! Haha!', 'Save me the last bite!'], peer: ['You eat like a hungry dragon.', 'Hey, that one was mine!', 'Mmm. Now I’m hungry.'] },
    drink: { older: ['That’s it. Stay sharp.', 'Better than any potion, a good drink.'], younger: ['Glug glug glug!', 'Did you just burp?! Haha!'], peer: ['To us! *clink*', 'Leave some for the rest of us!'] },
    clean: { older: ['Much better. Smells like a hero now.', 'Don’t forget your boots.'], younger: ['Bubbles! Can I pop them?', 'You’re so sparkly now!'], peer: ['Finally! I can breathe again.', 'Look at you, all shiny.'] },
    train: { older: ['Feet steady. Shoulders loose.', 'Again. Slower this time.', 'You’re getting there.'], younger: ['Hyah! Hyah! I’m training too!', 'You hit that dummy SO hard!', 'Teach me that one later!'], peer: ['Not bad. My turn next.', 'That dummy never stood a chance.', 'Okay, that was actually impressive.'] },
    heal: { older: ['There. Good as new.', 'Be more careful next time.'], younger: ['Yay! You’re all better!', 'You glowed! That was so cool!'], peer: ['Back in action!', 'Patched up and ready to go.'] },
    pet: { older: ['Heh. Someone’s spoiled.', 'Look at that happy face.'], younger: ['Pet me too! Pet me too!', 'Awww, so cute!'], peer: ['Softie.', 'You’re blushing, {me}!'] }
  };
  /* reactions to the exact food or drink */
  const ITEM = {
    bread: ['Plain bread? Bold choice.', 'Bread! The hero’s classic.'], apple: ['An apple a day keeps the healer away.', 'Crunchy! Good pick.'],
    cheese: ['Cheese! Now we’re talking.', 'Smelly cheese, happy warrior.'], mushroom: ['That mushroom isn’t winking at you, is it?', 'Mushrooms! Earthy.'],
    drumstick: ['Ooh, a drumstick! Fancy.', 'Hold it like a sword! Ha!'], fish: ['Fish! Watch out for bones.', 'Smells like the river.'],
    stew: ['Stew! That smells amazing.', 'A warm stew on a good day.'], cake: ['CAKE?! Is it someone’s birthday?', 'Cake for a warrior. Earned it.'],
    water: ['Plain water. Smart.', 'Nothing beats cold water.'], milk: ['Milk! Strong bones!', 'Milk mustache! Ha!'],
    juice: ['Juice! Sweet.', 'Ooh, that juice smells fruity.'], cocoa: ['Cocoa! Save me a sip?', 'Hot cocoa is the best.'],
    tea: ['Tea time! Very fancy, {me}.', 'Ah, tea. Very calming.'], mana: ['Whoa, a mana potion? It’s glowing!', 'Careful, that stuff fizzes!']
  };
  if (TALK && TALK.care) Object.keys(MORE_CARE).forEach(k => { const t = TALK.care[k]; if (!t) return; ['older', 'younger', 'peer'].forEach(r => { if (Array.isArray(t[r])) MORE_CARE[k][r].forEach(l => { if (!t[r].includes(l)) t[r].push(l); }); }); });
  const itemName = id => { const f = [].concat(W.FOODS || [], W.DRINKS || []).find(x => x.id === id); return f ? String(f.name).toLowerCase() : 'that'; };

  /* =================== OUR LINES WAIT THEIR TURN =================== */
  const Q = []; let gap = 0;
  function onScreen() { const b = $('bubble'), v = $('vbubble'), c = $('cbubble'); return !!(b && !b.classList.contains('hidden')) || !!(v && v.classList.contains('show')) || !!(c && c.classList.contains('show')); }
  function say(who, txt, o) { o = o || {}; if (Q.length > 6) return; Q.push({ who, txt, at: performance.now(), after: o.delay ? performance.now() + o.delay : 0, life: o.life || 12000, chain: !!o.chain, pose: o.pose }); }
  function convo(lines, v, pose) { (lines || []).forEach((l, i) => say(l[0], fill(l[1], v), i ? { chain: true } : { pose })); }
  function pump(now, G) {
    for (let i = Q.length - 1; i >= 0; i--) if (!Q[i].chain && now - Q[i].at > Q[i].life) { Q.splice(i, 1); while (Q[i] && Q[i].chain) Q.splice(i, 1); }
    if (!Q.length || !cmpOn()) { if (!cmpOn()) Q.length = 0; return; }
    if (onScreen() || now < gap || visitor() || enemy() || !homeVisible() || G.sleeping || G.ko) return;
    const it = Q[0]; if (it.after && now < it.after) return;
    Q.shift();
    const ms = readMs(it.txt);
    try { W.UI.say(it.who === 'c' ? TAG + it.txt : it.txt, ms); } catch (e) { }
    if (it.pose && C.rt && C.rt.act !== 'walk' && !C.rt.music && !C.rt.fight) { C.rt.act = it.pose; C.rt.t0 = now; C.rt.dur = 3200; }
    gap = now + ms + 650;
    if (Q[0] && Q[0].chain) Q[0].at = now;
  }

  /* =================== NOTICING YOUR WARRIOR'S STATS =================== */
  const lastKey = {}; let nextLook = performance.now() + 20000;
  function statTick(now, G) {
    if (now < nextLook) return;
    nextLook = now + rnd(35, 70) * 1000;
    if (!cmpOn() || G.sleeping || G.ko || visitor() || enemy() || Q.length || !homeVisible() || A.act === 'music' || (C.rt && C.rt.music)) return;
    const k = statKey(G); if (!k) return;
    if (now - (lastKey[k] || -1e9) < 4 * 60e3) return;           /* don't nag about the same thing too often */
    const urgent = ['sick', 'hurt', 'lowhp', 'hungry', 'thirsty', 'sleepy', 'dirty', 'sad'].includes(k);
    if (Math.random() > (urgent ? .8 : .45)) return;
    lastKey[k] = now;
    const r = rel(), c = C.get() || {}, wp = (W.WEAPONS || []).find(w => w.id === (c.dna && c.dna.weapon)) || { name: 'sword' }, mwp = (W.WEAPONS || []).find(w => w.id === (G.dna && G.dna.weapon)) || { name: 'sword' };
    convo(pick(STAT[k][r]), vars({ cw: wp.name.toLowerCase(), mw: mwp.name.toLowerCase() }), STAT_POSE[k]);
  }

  /* =================== CARE: exact food/drink + more petting =================== */
  function itemId(a) { return typeof a === 'string' ? a : (a && a.id) || null; }
  ['feed', 'drink'].forEach(fn => {
    const f = W.Game[fn]; if (typeof f !== 'function' || !TALK || !TALK.care) return;
    W.Game[fn] = function (arg) {
      const id = itemId(arg), lines = id && ITEM[id];
      if (!lines || !cmpOn() || Math.random() < .4) return f.apply(this, arguments);
      /* swap in lines about this exact item just for this one reaction */
      const key = fn, orig = TALK.care[key], nm = itemName(id), spec = lines.map(l => fill(l, { item: nm, me: W.G.name }));
      TALK.care[key] = { older: spec, younger: spec, peer: spec };
      try { return f.apply(this, arguments); } finally { TALK.care[key] = orig; }
    };
  });
  (function () {
    const f = W.Game.pet; if (typeof f !== 'function') return;
    W.Game.pet = function () {
      const before = C && C.rt && C.rt.react ? C.rt.react.until : 0;
      const r = f.apply(this, arguments);
      try {
        const reacted = C && C.rt && C.rt.react && C.rt.react.until !== before;
        if (r && r.ok && cmpOn() && !reacted && !W.G.sleeping && Math.random() < .55) { const ls = TALK.care.pet[rel()]; say('c', fill(pick(ls), vars()), { delay: 1600, pose: 'hearts' }); }
      } catch (e) { }
      return r;
    };
  })();

  /* =================== PERSONAL SPACE =================== */
  const MIN = 9, GAP = 12, XL = 10, XR = 118, STILL = 800;
  const ent = {};
  function track(id, raw, now) {
    let e = ent[id];
    if (!e || now - e.seen > 1500) e = ent[id] = { raw, still: now, off: 0, tgt: 0, vel: 0, seen: now };
    if (Math.abs(raw - e.raw) > .04) e.still = now;
    e.raw = raw; e.seen = now; return e;
  }
  /* blockers: [{x, standing}] — only people who are standing still count */
  function resolve(e, blockers, now) {
    const standing = now - e.still > STILL, bl = blockers.filter(b => b.standing).map(b => b.x);
    const clear = (x, m) => x >= XL && x <= XR && bl.every(b => Math.abs(x - b) >= m);
    if (!standing || clear(e.raw, MIN)) e.tgt = 0;
    else if (!(e.tgt && clear(e.raw + e.tgt, MIN))) {
      const cand = []; bl.forEach(b => { cand.push(b + GAP, b - GAP, b + GAP * 2, b - GAP * 2); });
      const ok = cand.filter(x => clear(x, GAP - .5)).sort((a, b) => Math.abs(a - e.raw) - Math.abs(b - e.raw));
      e.tgt = ok.length ? ok[0] - e.raw : 0;
    }
  }
  function ease(e, dt) { const d = e.tgt - e.off, step = Math.sign(d) * Math.min(Math.abs(d), 26 * dt); e.off += step; e.vel = dt ? step / dt : 0; }
  let rendering = false, lastR = 0;
  function solve(now) {
    const G = W.G; if (!G || G.stage !== 'alive') return;
    const dt = Math.min(.1, (now - (lastR || now)) / 1000); lastR = now;
    const m = track('main', A.x, now), mainX = A.x + (A.dx || 0);
    const blockers = [{ x: mainX, standing: now - m.still > STILL && !A.lying }];
    const v = visitor();
    if (v && v.state !== 'leave') { const e = track('vis', v.x, now); resolve(e, blockers, now); ease(e, dt); blockers.push({ x: e.raw + e.off, standing: now - e.still > STILL }); }
    else if (ent.vis) { ent.vis.tgt = 0; ease(ent.vis, dt); }
    if (cmpOn() && C.rt && !C.rt.hidden && !G.sleeping) { const e = track('cmp', C.rt.x, now); resolve(e, blockers, now); ease(e, dt); }
    else if (ent.cmp) { ent.cmp.tgt = 0; ease(ent.cmp, dt); }
  }
  const rend0 = A.render;
  A.render = function (ctx, G, env, now) {
    try { solve(performance.now()); } catch (e) { }
    rendering = true; try { return rend0.apply(this, arguments); } finally { rendering = false; }
  };
  const dw0 = W.drawWarrior;
  if (typeof dw0 === 'function') W.drawWarrior = function (ctx, dna, o) {
    if (rendering && o && dna && W.G && dna !== W.G.dna) {
      const v = visitor(), cd = cmpOn() ? (C.get() || {}).dna : null;
      const e = v && dna === v.dna ? ent.vis : cd && dna === cd ? ent.cmp : null;
      if (e && Math.abs(e.off) > .05) {
        o = Object.assign({}, o, { x: o.x + e.off });
        /* stepping aside: little walking feet while they shuffle over */
        if (Math.abs(e.vel) > 2 && !o.lying) { const f = Math.floor(performance.now() / 170) % 2; o.pose = Object.assign({}, o.pose, { legs: f ? 1 : 2, bob: f ? -1 : 0 }); }
      }
    }
    return dw0.call(this, ctx, dna, o);
  };
  /* the companion remembers where it ended up, so it doesn't drift back in front of anyone */
  function settle(now) {
    const e = ent.cmp; if (!e || !cmpOn() || !C.rt) return;
    const rt = C.rt;
    if (Math.abs(e.off) > 1 && Math.abs(e.off - e.tgt) < .3 && !rt.fight && !rt.music && !visitor() && rt.act !== 'walk' && now - e.still > 2500) {
      rt.x = clamp(rt.x + e.off, XL, XR); rt.side = rt.x < A.x ? -1 : 1; e.raw = rt.x; e.off = 0; e.tgt = 0; e.still = now - STILL - 1;
    }
  }

  /* =================== PER FRAME =================== */
  const upd0 = A.update;
  A.update = function (now, G, env) {
    const r = upd0.apply(this, arguments);
    try { if (G && G.stage === 'alive') { pump(now, G); if (C) { statTick(now, G); settle(now); } } } catch (e) { console.error(e); }
    return r;
  };
  W.Together = { STAT, ITEM, statKey, _ent: ent, _solve: solve };
})();
} catch (e) { console.error("Warrior: together.js failed to start", e); }
