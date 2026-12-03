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
