/* Warrior — v5.5 prices. Food and drinks cost about 60% more than in v5.4 (always at least 1 coin more).
   Works on top of whatever prices the earlier files set. Loads after weapons2.js (anywhere near the end). */
(function () {
  'use strict';
  if (!window.W || W._prices55) return; W._prices55 = true;
  [W.FOODS, W.DRINKS].forEach(list => (list || []).forEach(f => {
    const old = +f.cost || 0; if (old <= 0) return;           /* anything free stays free */
    f.cost = Math.max(old + 1, Math.round(old * 1.6));
  }));
})();
