/* Warrior — Monster ages (v4.2)
   Settings > Wandering Monsters > "Which monsters":
     • Age-appropriate (default): young Warriors only meet "little" monsters a kid could beat.
       The tough ones start showing up once your Warrior is grown (day 10, when they find their life path).
     • All monsters, any age: everything can show up from day 0. A young Warrior who meets a grown-up
       monster will almost always hide (they can't really win), so tap to bonk it and help!
   Place/weather rules still apply in both modes (crabs at the beach, yeti cubs in the cold, wisps at night…).
   Loads after enemies.js, enemies2.js and enemies3.js. */
(function () {
  'use strict';
  if (!window.W || !W.ENEMY_KINDS) return;
  const KINDS = W.ENEMY_KINDS, GROWN = 10;

  /* Little monsters: small, slow or silly. A hatchling with a stick can handle these. */
  const LITTLE = ['rat', 'bat', 'slime', 'spider', 'crab', 'shroom', 'wisp', 'goblin', 'ghost', 'imp'];
  /* Grown-up monsters: big, armored, fire/ice/lightning, or just plain terrifying. */
  const GROWNUP = ['skeleton', 'mimic', 'dragonling', 'eyeball', 'yeti', 'firebird', 'icewolf', 'zapsnake'];
  W.MONSTER_TIER = id => GROWNUP.includes(id) ? 'grown' : 'little';
  W.ENEMY_AGES = [
    { id: 'proper', name: 'Age-appropriate', hint: 'tough monsters wait until day ' + GROWN },
    { id: 'any', name: 'All monsters, any age', hint: 'anything can show up' }
  ];
  const mode = () => (W.G && W.G.settings && W.G.settings.enemyAges) || 'proper';
  const age = () => (W.G ? (W.G.age || 0) : 0);

  /* Older monster files lock their minAge, so each monster is swapped for a copy with new rules.
     (The spawner looks monsters up by name every time, so it picks up the copies.) */
  Object.keys(KINDS).forEach(id => {
    const old = KINDS[id], d = Object.getOwnPropertyDescriptor(old, 'minAge') || {};
    const base = d.get ? () => d.get.call(old) : () => old.minAge || 0;   /* keeps place/weather rules (Infinity = not here) */
    const scary0 = old.scary || 0, k = {};
    Object.keys(old).forEach(p => { if (p !== 'minAge' && p !== 'scary') k[p] = old[p]; });
    Object.defineProperty(k, 'minAge', {
      enumerable: true, configurable: true,
      get() { const b = base(); if (b === Infinity) return Infinity; return mode() === 'any' || !GROWNUP.includes(id) ? 0 : GROWN; }
    });
    /* a kid facing a grown-up monster nearly always hides */
    Object.defineProperty(k, 'scary', { enumerable: true, configurable: true, get() { return GROWNUP.includes(id) && age() < GROWN ? 5 : scary0; } });
    KINDS[id] = k;
  });

  /* ---------- Settings control (added under "How often monsters show up") ---------- */
  function inject() {
    const freq = document.getElementById('e-freq'); if (!freq || document.getElementById('e-ages')) return;
    const card = freq.closest('.card') || freq.parentNode, G = W.G, cur = mode();
    const box = document.createElement('div');
    box.innerHTML = `<div class="lbl" style="margin-top:14px">Which monsters</div>
      <select id="e-ages">${W.ENEMY_AGES.map(o => `<option value="${o.id}" ${cur === o.id ? 'selected' : ''}>${o.name} (${o.hint})</option>`).join('')}</select>
      <div class="muted" id="e-ages-note" style="margin-top:6px"></div>`;
    const btn = card.querySelector('#e-now'); card.insertBefore(box, btn || null);
    const note = () => {
      const m = mode(), young = age() < GROWN, nm = W.esc ? W.esc(G.name) : G.name;
      const L = LITTLE.map(i => KINDS[i] && KINDS[i].e).filter(Boolean).join(' '), Gr = GROWNUP.map(i => KINDS[i] && KINDS[i].e).filter(Boolean).join(' ');
      document.getElementById('e-ages-note').innerHTML = `<b>Little monsters</b> (any age): ${L}<br><b>Grown-up monsters</b> (day ${GROWN}+): ${Gr}<br>` +
        (m === 'any' ? (young ? `${nm} is still young, so they'll usually hide from grown-up monsters. Tap to bonk them and help!` : `${nm} is grown, so they can take on anything.`)
          : (young ? `${nm} will only meet little monsters until day ${GROWN}.` : `${nm} is grown and can meet every monster.`));
    };
    note();
    document.getElementById('e-ages').onchange = e => {
      G.settings.enemyAges = e.target.value; W.Game.save(); G.monsterBag = [];
      if (W.audio) W.audio.play('select'); note();
      if (W.UI && W.UI.toast) W.UI.toast(e.target.value === 'any' ? 'All monsters can show up now. Yikes! 👹' : 'Monsters will match your Warrior\'s age.', 2600);
    };
  }
  const host = document.getElementById('v-settings');
  if (host && window.MutationObserver) new MutationObserver(inject).observe(host, { childList: true, subtree: true });
  inject();
})();
