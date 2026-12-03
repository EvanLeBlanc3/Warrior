/* Warrior — v4.7 extras
   1. Pop-up sheets get a real "close" button (a down arrow) at the top instead of the little grab line.
   2. More badges: exploring scenes (space, island, haunted manor…), growing up, getting rich, themes, renames, arcade wins.
   Loads last. */
(function () {
  'use strict';
  if (!window.W) return;

  /* ---------- 1. down-arrow close button on every sheet ---------- */
  const css = document.createElement('style');
  css.textContent = [
    '.sheet .grab{display:none!important}',
    '.sheet-x{display:flex;align-items:center;justify-content:center;width:52px;height:30px;margin:-4px auto 8px;padding:0;border-radius:15px;',
    'background:var(--panel2,#2a1c58);border:2px solid var(--line,#4a3489);box-shadow:0 3px 0 rgba(0,0,0,.35);color:var(--gold,#ffcf4a);cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.sheet-x:active{transform:translateY(2px);box-shadow:0 1px 0 rgba(0,0,0,.35)}',
    '.sheet-x svg{width:22px;height:22px;display:block}'
  ].join('');
  document.head.appendChild(css);
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.5l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function addButtons(root) {
    const base = root || document; if (!base.querySelectorAll) return;
    base.querySelectorAll('.sheet').forEach(sh => {
      if (sh.querySelector(':scope > .sheet-x')) return;
      const b = document.createElement('button'); b.className = 'sheet-x'; b.type = 'button'; b.setAttribute('aria-label', 'Close'); b.innerHTML = ARROW;
      b.onclick = e => { e.stopPropagation(); if (W.UI && W.UI.closeSheet) W.UI.closeSheet(); else sh.remove(); };
      const g = sh.querySelector(':scope > .grab'); if (g) g.after(b); else sh.prepend(b);
    });
  }
  const sr = document.getElementById('sheet-root');
  if (sr && window.MutationObserver) new MutationObserver(() => addButtons(sr)).observe(sr, { childList: true, subtree: true });
  addButtons(sr);

  /* ---------- 2. tracking for the new badges ---------- */
  setInterval(() => {
    const G = W.G; if (!G || G.stage !== 'alive') return;
    const T = G.totals || (G.totals = {});
    try {
      const id = W.landscapeFor(G); T.seen = T.seen || []; if (id && !T.seen.includes(id)) T.seen.push(id);
      if (id === 'haunt6') { const e = W.getEnv(G); if (e.night) T.hauntNight = 1; }
    } catch (e) { }
    const th = (G.settings && G.settings.theme) || 'classic'; T.themes = T.themes || []; if (!T.themes.includes(th)) T.themes.push(th);
    T.maxCoins = Math.max(T.maxCoins || 0, G.coins || 0);
  }, 20e3);

  if (W.BADGES) {
    const has = id => W.BADGES.some(b => b.id === id), T = G => G.totals || {}, seen = G => T(G).seen || [];
    const add = b => { if (!has(b.id)) W.BADGES.push(Object.assign({ secret: false }, b)); };
    /* world */
    add({ cat: 'world', tier: 1, id: 'x_castaway', e: '🏝️', n: 'Castaway', d: 'Spend time on Castaway Island.', t: G => seen(G).includes('isle6') });
    add({ cat: 'world', tier: 2, id: 'x_space', e: '🚀', n: 'Space Cadet', d: 'Visit the Moon Base, the Alien World and the Starship Bridge.', t: G => ['moon6', 'alien6', 'ship6'].every(s => seen(G).includes(s)), p: G => [['moon6', 'alien6', 'ship6'].filter(s => seen(G).includes(s)).length, 3] });
    add({ cat: 'world', tier: 1, id: 'x_moonwalk', e: '🌕', n: 'One Small Step', d: 'Stand on the Moon.', t: G => seen(G).includes('moon6') });
    add({ cat: 'world', tier: 2, id: 'x_globe', e: '🧭', n: 'Globetrotter', d: 'Spend time in 15 different places.', t: G => seen(G).length >= 15, p: G => [Math.min(seen(G).length, 15), 15] });
    add({ cat: 'world', tier: 3, id: 'x_tour', e: '🗺️', n: 'World Tour', d: 'Spend time in every single place.', t: G => (W.LANDSCAPES || []).every(l => seen(G).includes(l.id)), p: G => [(W.LANDSCAPES || []).filter(l => seen(G).includes(l.id)).length, (W.LANDSCAPES || []).length] });
    add({ cat: 'secret', tier: 2, id: 'x_ghost', e: '👻', n: 'Ghost Hunter', d: 'Visit the Haunted Manor at night.', secret: true, t: G => !!T(G).hauntNight });
    /* growth */
    add({ cat: 'growth', tier: 2, id: 'x_lv25', e: '🌟', n: 'Seasoned Hero', d: 'Reach level 25.', t: G => (G.level || 0) >= 25, p: G => [Math.min(G.level || 0, 25), 25] });
    add({ cat: 'growth', tier: 3, id: 'x_day150', e: '🏛️', n: 'Living Legend', d: 'Raise your Warrior to day 150.', t: G => (G.age || 0) >= 150, p: G => [Math.min(G.age || 0, 150), 150] });
    add({ cat: 'growth', tier: 2, id: 'x_rich500', e: '💰', n: 'Treasure Hoarder', d: 'Have 500 coins at once.', t: G => Math.max(G.coins || 0, T(G).maxCoins || 0) >= 500, p: G => [Math.min(Math.max(G.coins || 0, T(G).maxCoins || 0), 500), 500] });
    add({ cat: 'growth', tier: 3, id: 'x_rich1000', e: '👑', n: 'Dragon\'s Fortune', d: 'Have 1,000 coins at once.', t: G => Math.max(G.coins || 0, T(G).maxCoins || 0) >= 1000, p: G => [Math.min(Math.max(G.coins || 0, T(G).maxCoins || 0), 1000), 1000] });
    /* style */
    add({ cat: 'style', tier: 1, id: 'x_themes', e: '🎨', n: 'Interior Decorator', d: 'Try 3 different color themes.', t: G => (T(G).themes || []).length >= 3, p: G => [Math.min((T(G).themes || []).length, 3), 3] });
    add({ cat: 'style', tier: 1, id: 'x_renames', e: '🏷️', n: 'Name Collector', d: 'Rename your Warrior 3 times.', t: G => (G.renames || 0) >= 3, p: G => [Math.min(G.renames || 0, 3), 3] });
    /* games */
    const winsAll = G => Object.values((T(G).gameWins) || {}).reduce((a, b) => a + (b || 0), 0);
    add({ cat: 'games', tier: 2, id: 'x_arcade20', e: '🕹️', n: 'Arcade Regular', d: 'Win 20 mini-games in total.', t: G => winsAll(G) >= 20, p: G => [Math.min(winsAll(G), 20), 20] });
    add({ cat: 'games', tier: 3, id: 'x_arcade100', e: '🏆', n: 'Arcade Legend', d: 'Win 100 mini-games in total.', t: G => winsAll(G) >= 100, p: G => [Math.min(winsAll(G), 100), 100] });
  }
})();
