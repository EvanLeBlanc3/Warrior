/* Warrior — utilities */
'use strict';
const W = window.W = { v: 2 };
W.$ = (s, r = document) => r.querySelector(s);
W.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));
W.clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
W.rnd = (a, b) => a + Math.random() * (b - a);
W.rint = (a, b) => Math.floor(W.rnd(a, b + 1));
W.pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length)];
W.chance = p => Math.random() < p;
W.mulberry = function (a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
};
W.wpick = function (items, wfn, r = Math.random) {
  let tot = 0; const ws = items.map(i => { const w = Math.max(0, wfn(i)); tot += w; return w; });
  if (tot <= 0) return items[Math.floor(r() * items.length)];
  let x = r() * tot;
  for (let i = 0; i < items.length; i++) { x -= ws[i]; if (x <= 0) return items[i]; }
  return items[items.length - 1];
};
W.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
W.cap = s => s.charAt(0).toUpperCase() + s.slice(1);
W.sleep = ms => new Promise(r => setTimeout(r, ms));
W.fmtDate = ts => new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
W.fmtTime = ts => new Date(ts).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
W.cToF = c => c * 9 / 5 + 32;
W._hx = {};
W.hexMix = function (a, b, t) {
  const k = a + b + (t * 100 | 0); if (W._hx[k]) return W._hx[k];
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round((pa >> 16) * (1 - t) + (pb >> 16) * t);
  const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
  const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
  const out = '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  if (Object.keys(W._hx).length > 6000) W._hx = {};
  return (W._hx[k] = out);
};
W.shade = (hex, amt) => amt >= 0 ? W.hexMix(hex, '#ffffff', amt) : W.hexMix(hex, '#000000', -amt);
/* size a canvas bitmap to its on-screen size so art stays crisp on high-density phone screens */
W.fitBitmap = function (c) {
  const r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1;
  const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  return [w, h];
};
W.KEY = 'warrior.save.v1';
W.store = {
  load() { try { const r = localStorage.getItem(W.KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } },
  save(s) { try { localStorage.setItem(W.KEY, JSON.stringify(s)); return true; } catch (e) { return false; } },
  clear() { try { localStorage.removeItem(W.KEY); } catch (e) { } }
};
