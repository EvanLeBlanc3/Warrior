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
  function place() {
    const el = $('#bubble'), cv = $('#screen'), a = W.Anim && W.Anim.anc;
    if (!el || el.classList.contains('hidden')) { raf = 0; return; }
    raf = requestAnimationFrame(place);
    if (!cv || !cv.clientWidth) return;
    const wrapW = cv.parentElement.clientWidth, sx = cv.clientWidth / 128, sy = cv.clientHeight / 114;
    const bw = el.offsetWidth, bh = el.offsetHeight;
    const headX = cv.offsetLeft + (a ? a.headX : 64) * sx, headTop = cv.offsetTop + (a ? a.top : 70) * sy;
    const left = Math.max(6, Math.min(wrapW - bw - 6, headX - bw / 2));
    const top = Math.max(6, headTop - bh - 10);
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
