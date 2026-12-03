/* Warrior — Journal cleanup (v5.8). Loads after journal.js.
   The journal no longer writes down care (feeding, drinks, washing, petting, sleeping and so on).
   Old care entries are removed, and the Care filter is gone.
   Good, Bad, Growth, Level, Badges and Events stay exactly as before. */
(function () {
  'use strict';
  if (!window.W || !W.Game) return;
  /* 1. stop writing care entries */
  var log0 = W.Game.log;
  W.Game.log = function (k) { if (k === 'care') return; return log0.apply(this, arguments); };
  /* 2. clear out the old ones (once per load, after the save is read) */
  function purge() { var G = W.G; if (!G || !G.journal) return false; var n = G.journal.length; G.journal = G.journal.filter(function (e) { return e && e.k !== 'care'; }); if (G.journal.length !== n && W.Game.save) W.Game.save(); return true; }
  if (!purge()) { var tries = 0, iv = setInterval(function () { if (purge() || ++tries > 40) clearInterval(iv); }, 250); }
  /* 3. hide the Care filter button (and drop back to "All" if it was picked) */
  var host = document.getElementById('v-journal'); if (!host || !window.MutationObserver) return;
  function tidy() {
    var b = host.querySelector('.jx-f[data-f="care"]'); if (!b) return;
    var wasOn = b.classList.contains('on'); b.remove();
    if (wasOn) { var all = host.querySelector('.jx-f[data-f="all"]'); if (all) all.click(); }
  }
  new MutationObserver(tidy).observe(host, { childList: true, subtree: true });
  tidy();
})();
