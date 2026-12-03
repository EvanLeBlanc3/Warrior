/* Warrior — monster damage (v4.4)
   Monsters now really hurt your Warrior. How much depends on two things:
     • how strong the monster is (its POWER, 1 for a rat up to 9 for a baby dragon), and
     • how tough your Warrior is (DEFENSE, from Strength, Courage, level, age, life path, shield).
   Damage per hit = POWER × (1 − DEFENSE), at least 1, with a little randomness. Sick, injured or exhausted
   Warriors take extra damage.
   When it happens:
     • During a fight, every time the monster hits.
     • When your Warrior hides, the monster gets one parting shot (smaller).
   If health reaches 0 they're knocked out (Heal revives them), as before. Warriors never die.
   Strong grown-up hits can also leave them injured. Loads after the enemies files. */
(function () {
  'use strict';
  if (!window.W || !W.Enemies || !W.Anim) return;
  const En = W.Enemies, A = W.Anim, rnd = (a, b) => a + Math.random() * (b - a);

  /* 1 = pest, 9 = really dangerous */
  W.MONSTER_POWER = {
    rat: 1, bat: 1, slime: 1, crab: 2, spider: 2, wisp: 2, shroom: 2, goblin: 3, ghost: 3, imp: 3,
    skeleton: 5, mimic: 5, eyeball: 6, zapsnake: 6, firebird: 7, icewolf: 7, yeti: 8, dragonling: 9
  };
  const FLOAT = [];
  const power = id => W.MONSTER_POWER[id] || 3;

  /* 0 = no protection, 0.75 = max */
  W.warriorDefense = function (G) {
    G = G || W.G; const S = G.stats;
    let d = S.strength / 220 + S.courage / 450 + Math.min(G.level || 1, 30) / 150 + Math.min(G.age || 0, 60) / 400;
    if (['guardian', 'brawler', 'berserker', 'survivor'].includes(G.path)) d += .1;
    if (G.dna && G.dna.weapon && (G.age || 0) >= 12 && ['sword', 'axe', 'mace', 'dagger', 'spear'].includes(G.dna.weapon)) d += .04;   /* shield */
    return Math.max(0, Math.min(.75, d));
  };
  function damage(id, scale) {
    const G = W.G, def = W.warriorDefense(G);
    let dmg = power(id) * (1 - def) * rnd(.75, 1.25) * scale;
    if (G.sick) dmg *= 1.25; if (G.injured) dmg *= 1.2; if (G.stats.energy < 15) dmg *= 1.15;
    return Math.max(1, Math.round(dmg));
  }
  function hurt(id, scale, why) {
    const G = W.G; if (!G || G.ko || G.sleeping) return 0;
    const dmg = damage(id, scale), S = G.stats;
    S.health = Math.max(0, S.health - dmg);
    G.totals.dmgTaken = (G.totals.dmgTaken || 0) + dmg;
    try {
      const a = A.anc; if (a) FLOAT.push({ x: a.headX + rnd(-3, 3), y: a.top - 2, t0: performance.now(), txt: '-' + dmg });
      W.Particles.burst('star', a ? a.headX : A.x, a ? a.headY : 80, Math.min(6, 1 + Math.floor(dmg / 2)), { speed: 20, life: 400 });
    } catch (e) { }
    if (W.audio) W.audio.play(dmg >= 6 ? 'hurt' : 'poke');
    A.flash = performance.now();
    /* big hits from grown-up monsters can injure */
    if (dmg >= 7 && !G.injured && Math.random() < .3) { G.injured = true; W.Game.log('bad', `${G.name} got hurt by ${aName(id)} and needs a Heal. 🤕`); }
    if (S.health <= 0 && !G.ko) {
      G.ko = true; S.health = 0; G.sleeping = false;
      W.Game.log('bad', `${G.name} was knocked out by ${aName(id)}! Needs healing.`);
      W.bus.emit('ko'); if (En.cur) En.cur.state = 'leave';
    }
    if (W.UI && W.UI.hud) W.UI.hud();
    return dmg;
  }
  const aName = id => { const k = W.ENEMY_KINDS[id]; if (!k) return 'a monster'; const n = k.name.toLowerCase(); return (/^[aeiou]/.test(n) ? 'an ' : 'a ') + n; };
  W.monsterHurt = hurt;

  /* the original code already takes 1 health per bite and a tiny bit from mischief; we add the rest */
  let lastBite = 0, lastId = null, lastState = null, fightStart = 0;
  const upd0 = A.update;
  A.update = function (now, G, env) {
    const r = upd0.apply(this, arguments);
    try {
      const e = En.cur;
      if (e && e !== lastId) { lastId = e; lastBite = e.biteT || 0; lastState = e.state; fightStart = 0; }
      if (e) {
        if (e.state === 'fight' && !fightStart) fightStart = now;
        /* each new bite during a fight */
        if (e.biteT && e.biteT !== lastBite) { lastBite = e.biteT; if (!G.ko) G.stats.health = Math.min(100, G.stats.health + 1); /* undo the old fixed 1 */ hurt(e.id, 1, 'bite'); }
        /* hid: the monster's parting shot */
        if (lastState === 'scare' && e.state === 'leave') hurt(e.id, .6, 'hide');
        lastState = e.state;
      } else { lastId = null; }
    } catch (err) { console.error(err); }
    return r;
  };

  /* floating "-3" damage numbers (drawn on top of the scene) */
  const front0 = W.drawSceneFront;
  W.drawSceneFront = function (ctx, env, t) {
    const r = front0.apply(this, arguments);
    try {
      const now = performance.now();
      for (let i = FLOAT.length - 1; i >= 0; i--) {
        const f = FLOAT[i], age = now - f.t0; if (age > 1000) { FLOAT.splice(i, 1); continue; }
        ctx.save(); ctx.scale(2, 2); ctx.globalAlpha = Math.min(1, (1000 - age) / 350); ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
        const y = f.y - age / 70; ctx.fillStyle = '#1a0a10'; ctx.fillText(f.txt, f.x + .6, y + .6); ctx.fillStyle = '#ff4a5a'; ctx.fillText(f.txt, f.x, y); ctx.restore();
      }
    } catch (e) { }
    return r;
  };

  /* show the monster's danger level in the Settings list */
  const host = document.getElementById('v-settings');
  function note() {
    const el = document.getElementById('e-ages-note'); if (!el || el.dataset.dmg) return; el.dataset.dmg = '1';
    const G = W.G; if (!G) return;
    const pct = Math.round(W.warriorDefense(G) * 100);
    el.insertAdjacentHTML('beforeend', `<br><br><b>Monsters can hurt ${W.esc ? W.esc(G.name) : G.name}.</b> Bigger monsters hit harder. Strength, Courage, level, age and life path protect them (right now they block about <b>${pct}%</b> of each hit). Keep Health up and use Heal after a rough fight.`);
  }
  if (host && window.MutationObserver) new MutationObserver(note).observe(host, { childList: true, subtree: true });
})();
