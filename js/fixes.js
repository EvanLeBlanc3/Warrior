/* Warrior — v4.0 fixes. Loads last.
   1. Weather refreshes every minute (and right away when you come back to the app).
   2. Prices in the Feed / Drink / shop lists use the game's own pixel coin, not the 🪙 emoji
      (which iPhone draws small enough to look like a little moon).
   3. Sound keeps working: if iOS pauses or "interrupts" the audio (a call, Siri, another app's sound,
      locking the phone, leaving the app), it is woken back up automatically or on your next tap.
   4. Journal lists the newest entries at the top of each day, oldest at the bottom. */
(function () {
  'use strict';
  if (!window.W) return;

  /* ---------- 1. weather every minute ---------- */
  let wxBusy = false;
  async function refreshWeather() {
    const G = W.G; if (!G || G.stage !== 'alive' || !G.loc || G.loc.lat == null || wxBusy || document.hidden) return;
    wxBusy = true;
    try { const ok = await W.Game.fetchWeather(true); if (ok && W.UI && W.UI.hud) W.UI.hud(); } catch (e) { } finally { wxBusy = false; }
  }
  setInterval(refreshWeather, 60e3);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshWeather(); });
  setTimeout(refreshWeather, 4000);

  /* ---------- 2. pixel coins on prices ---------- */
  function coinify(root) {
    (root || document).querySelectorAll('.cost').forEach(el => {
      if (el.dataset.coin || el.textContent.indexOf('🪙') < 0) return;
      const n = el.textContent.replace('🪙', '').trim();
      el.dataset.coin = '1';
      el.innerHTML = `<span class="wpc">${W.esc ? W.esc(n) : n}${W.iconImg ? W.iconImg('coin', 1) : ''}</span>`;
    });
  }
  const st = document.createElement('style');
  st.textContent = '.wpc{display:inline-flex;align-items:center;gap:3px;white-space:nowrap}.wpc img,.wpc canvas{width:14px;height:14px;image-rendering:pixelated}';
  document.head.appendChild(st);
  const sheets = document.getElementById('sheet-root');
  if (sheets && window.MutationObserver) new MutationObserver(() => coinify(sheets)).observe(sheets, { childList: true, subtree: true });

  /* ---------- 3. keep the sound alive ---------- */
  const AU = W.audio;
  if (AU) {
    const wake = () => {
      try {
        if (!AU.ctx) return;
        if (AU.ctx.state === 'closed') { AU.ctx = null; AU.init(); return; }
        if (AU.ctx.state !== 'running') AU.ctx.resume().catch(() => { });
      } catch (e) { }
    };
    /* init() only woke a "suspended" context; iOS also uses "interrupted" */
    const init0 = AU.init.bind(AU);
    AU.init = function () { init0(); wake(); };
    ['pointerdown', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, wake, { capture: true, passive: true }));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
    window.addEventListener('pageshow', wake); window.addEventListener('focus', wake);
    setInterval(() => { if (AU.sfxOn && !document.hidden) wake(); }, 3000);
    const hook = () => { if (AU.ctx && !AU.ctx._wpkHooked) { AU.ctx._wpkHooked = true; AU.ctx.addEventListener('statechange', () => { if (!document.hidden) setTimeout(wake, 300); }); } };
    setInterval(hook, 2000);
    /* a single bad note (e.g. a volume of 0 in a ramp) used to throw and could break the rest of a sound */
    const tone0 = AU.tone.bind(AU);
    AU.tone = function (f, dur, type, vol, when, slideTo, dest) {
      try { return tone0(f > 0 ? f : 20, dur > 0 ? dur : .02, type, vol === undefined ? undefined : (vol > 0 ? vol : .0002), when > 0 ? when : 0, slideTo, dest); } catch (e) { }
    };
    const play0 = AU.play.bind(AU);
    AU.play = function (name) { try { return play0(name); } catch (e) { } };
  }

  /* ---------- 4. journal: newest first ---------- */
  const host = document.getElementById('v-journal');
  function flip() {
    if (!host) return;
    host.querySelectorAll('.jx-list').forEach(list => {
      if (list.dataset.newest) return; list.dataset.newest = '1';
      const rows = Array.prototype.slice.call(list.children);
      if (rows.length > 1) rows.reverse().forEach(r => list.appendChild(r));
    });
  }
  if (host && window.MutationObserver) { new MutationObserver(flip).observe(host, { childList: true, subtree: true }); flip(); }
})();
