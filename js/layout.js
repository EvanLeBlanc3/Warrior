/* Warrior — layout fixes (v3.4)
   1. Speech bubbles appear right above the Warrior's head and follow them as they walk,
      instead of stretching across the top of the screen.
   2. (CSS) The LEVEL UP banner no longer pushes the tab bar up.
   Loads after ui.js. */
(function () {
  'use strict';
  if (!window.W || !W.UI) return;
  const UI = W.UI, $ = s => document.querySelector(s);
  let hideT = 0, raf = 0;
  /* ---------- v5.5: keep bubbles off the monster (shared by every speech bubble) ---------- */
  const lastPos = new WeakMap();
  function dangerRects(cv) {
    const E = W.Enemies, e = E && E.cur; if (!e || !e.k || !cv) return [];
    const sx = cv.clientWidth / 128, sy = cv.clientHeight / 114, ox = cv.offsetLeft, oy = cv.offsetTop;
    const h = e.k.h || 10, hw = Math.max(8, h * .65) + 6, out = [];
    const box = (x0, y0, x1, y1) => out.push([ox + x0 * sx, oy + y0 * sy, ox + x1 * sx, oy + y1 * sy]);
    box(e.x - hw, e.y - h - 9, e.x + hw, e.y + 4);
    /* the space between the monster and the Warrior, where swoops, bites and sparks happen */
    const A = W.Anim; if (A && A.anc && Math.abs(A.x - e.x) < 46) { const lo = Math.min(A.x, e.x), hi = Math.max(A.x, e.x); box(lo, Math.min(e.y - h, A.anc.top + 4) - 4, hi, Math.max(e.y, A.anc.top + 10)); }
    return out;
  }
  const overlap = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  /* el: the bubble; L/T: where it wants to go; hx: the speaker's head (px). Returns [L, T]. */
  W.bubbleDodge = function (el, L, T, hx) {
    const cv = document.getElementById('screen'), R = dangerRects(cv);
    if (!R.length) { lastPos.delete(el); return [L, T]; }
    const bw = el.offsetWidth, bh = el.offsetHeight + 10, wrapW = cv.parentElement.clientWidth;
    const hit = (l, t) => R.reduce((s, r) => s + overlap([l, t, l + bw, t + bh], r), 0);
    if (!hit(L, T)) { lastPos.set(el, [L, T]); return [L, T]; }
    const prev = lastPos.get(el) || [L, T], maxL = Math.max(6, wrapW - bw - 6);
    let best = [L, T], bs = 1e12;
    for (let t = 6; t <= T + 24; t += 6) for (let l = 6; l <= maxL + 5; l += 6) {
      const ll = Math.min(l, maxL), tailOff = Math.max(0, hx - (ll + bw - 14), (ll + 14) - hx);
      const s = hit(ll, t) * 1000 + Math.abs(ll - L) + Math.abs(t - T) * 1.6 + tailOff * 2 + (Math.abs(ll - prev[0]) + Math.abs(t - prev[1])) * .6;
      if (s < bs) { bs = s; best = [ll, t]; }
    }
    lastPos.set(el, best); return best;
  };

  function place() {
    const el = $('#bubble'), cv = $('#screen'), a = W.Anim && W.Anim.anc;
    if (!el || el.classList.contains('hidden')) { raf = 0; return; }
    raf = requestAnimationFrame(place);
    if (!cv || !cv.clientWidth) return;
    const wrapW = cv.parentElement.clientWidth, sx = cv.clientWidth / 128, sy = cv.clientHeight / 114;
    const bw = el.offsetWidth, bh = el.offsetHeight;
    const headX = cv.offsetLeft + (a ? a.headX : 64) * sx, headTop = cv.offsetTop + (a ? a.top : 70) * sy;
    let left = Math.max(6, Math.min(wrapW - bw - 6, headX - bw / 2));
    let top = Math.max(6, headTop - bh - 10);
    [left, top] = W.bubbleDodge(el, left, top, headX);
    el.style.left = Math.round(left) + 'px'; el.style.top = Math.round(top) + 'px';
    el.style.setProperty('--tail', Math.round(Math.max(10, Math.min(bw - 22, headX - left - 6))) + 'px');
  }
  UI.say = function (txt, ms = 4200) {
    const el = $('#bubble'); if (!el) return;
    el.textContent = txt; el.classList.remove('hidden');
    el.style.transition = 'none'; place(); void el.offsetWidth; el.style.transition = '';
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    if (!raf) raf = requestAnimationFrame(place);
    clearTimeout(hideT); hideT = setTimeout(() => el.classList.add('hidden'), ms);
  };
})();
