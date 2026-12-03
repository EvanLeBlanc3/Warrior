/* Warrior — hit indicator (v5.2) + no ground shadows, tougher monsters (v5.3)
   v5.4 fix: the "already toughened" marker used to be stored in the monster list itself, which let an
   invisible, nameless "monster" spawn now and then. The marker now lives outside the list.
   • Removes the white square "shockwave" that flashed at the Warrior's feet when they roared at a monster
     (it was the battle-roar ring particle, drawn as a rectangle).
   • New "you got hit" indicator: a short red glow on the ground under the Warrior's feet, every time a monster lands a hit. Bigger hits glow stronger.
   Loads after damage.js. */
(function () {
  'use strict';
  if (!window.W || !W.Anim || !W.Particles) return;
  const A = W.Anim, GY = () => W.GROUND_Y;
  W.HIT_STYLE = W.HIT_STYLE || 'ground';           /* 'ground' | 'exclaim' | 'both' */

  /* 1. no more square ring */
  const add0 = W.Particles.add;
  W.Particles.add = function (p) { if (p && p.kind === 'ring') return; return add0.apply(this, arguments); };

  /* 2. detect hits: Health dropping while a monster is fighting */
  let lastH = null, hitAt = -1e9, hitAmt = 0;
  const upd0 = A.update;
  A.update = function (now, G, env) {
    const r = upd0.apply(this, arguments);
    try {
      const h = G && G.stats ? G.stats.health : null, e = W.Enemies && W.Enemies.cur;
      if (lastH != null && h != null && h < lastH - .01 && e && ['fight', 'scare', 'standoff', 'leave'].includes(e.state)) { hitAt = performance.now(); hitAmt = lastH - h; }
      lastH = h;
    } catch (er) { }
    return r;
  };
  W._hitNow = amt => { hitAt = performance.now(); hitAmt = amt || 3; };   /* for testing */
  const DUR = 450;
  const k = () => { const t = performance.now() - hitAt; return t >= 0 && t < DUR ? 1 - t / DUR : 0; };

  /* ground glow: drawn under the Warrior */
  const dw0 = W.drawWarrior;
  W.drawWarrior = function (ctx, dna, o) {
    const mine = o && A && o.pose === A.pose && !o.lying, f = mine ? k() : 0, style = W.HIT_STYLE;
    if (f > 0 && (style === 'ground' || style === 'both')) {
      const big = hitAmt >= 6, rx = (big ? 13 : 11) + (1 - f) * 3, ry = 3, x = Math.round(o.x), y = GY() + .5;
      ctx.save(); ctx.scale(2, 2);
      const a = (big ? .95 : .85) * f;
      for (let j = -ry; j <= ry; j += .5) { const w = rx * Math.sqrt(Math.max(0, 1 - (j / ry) * (j / ry))); ctx.fillStyle = `rgba(255,${Math.round(40 + 40 * (Math.abs(j) / ry))},60,${(a * (1 - Math.abs(j) / ry * .55)).toFixed(3)})`; ctx.fillRect(Math.round((x - w) * 2) / 2, y + j, Math.round(w * 4) / 2, .5); }
      ctx.fillStyle = `rgba(255,150,150,${(.7 * f).toFixed(3)})`; ctx.fillRect(Math.round(x - rx * .55), y - .5, Math.round(rx * 1.1), 1);   /* bright core so it shows on dark ground too */
      ctx.restore();
    }
    const r = dw0.apply(this, arguments);
    return r;
  };
  /* exclamation over the head (only used for 'exclaim' / 'both') */
  const front0 = W.drawSceneFront;
  W.drawSceneFront = function (ctx) {
    const r = front0.apply(this, arguments), f = k(), style = W.HIT_STYLE, a = A.anc;
    if (f > 0 && a && (style === 'exclaim' || style === 'both')) {
      const m = ctx.getTransform(); ctx.save(); ctx.scale(2, 2);
      const x = Math.round(a.headX), y = Math.round(a.top - 9 - (1 - f) * 2), P = (c, X, Y, w, h) => { ctx.fillStyle = c; ctx.fillRect(X, Y, w, h); };
      ctx.globalAlpha = Math.min(1, f * 2);
      P('#2a0a10', x - 2, y - 1, 4, 8); P('#2a0a10', x - 2, y + 7, 4, 4);
      P('#ff3a4a', x - 1, y, 2, 6); P('#ff3a4a', x - 1, y + 8, 2, 2); P('#ffb0b8', x - 1, y, 1, 2);
      ctx.restore(); ctx.setTransform(m); ctx.globalAlpha = 1;
    }
    return r;
  };

  /* ---------- v5.3: no dark oval "shadow" under the Warrior, visitors or monsters ---------- */
  const dw1 = W.drawWarrior;
  W.drawWarrior = function (ctx, dna, o) { if (o && !o.noShadow) o = Object.assign({}, o, { noShadow: true }); return dw1.call(this, ctx, dna, o); };
  const isShadow = c => /^rgba\(\s*10\s*,\s*8\s*,\s*30\s*,/.test(String(c));
  const front1 = W.drawSceneFront;
  W.drawSceneFront = function (ctx) {
    /* monster shadows are drawn here; skip those exact fills */
    const fr0 = ctx.fillRect;
    ctx.fillRect = function () { if (isShadow(this.fillStyle)) return; return fr0.apply(this, arguments); };
    try { return front1.apply(this, arguments); } finally { ctx.fillRect = fr0; }
  };

  /* ---------- v5.3: tougher monsters ---------- */
  function toughen() {
    const K = W.ENEMY_KINDS; if (!K || W._monstersToughened) return; W._monstersToughened = true;
    Object.keys(K).forEach(id => { const k = K[id]; if (k && typeof k.hp === 'number') k.hp = Math.max(2, Math.ceil(k.hp * 1.6)); });   /* ~60% more health, pests take at least 2 hits */
    if (W.MONSTER_POWER) Object.keys(W.MONSTER_POWER).forEach(id => { W.MONSTER_POWER[id] = Math.round(W.MONSTER_POWER[id] * 1.3 * 10) / 10; });   /* hit 30% harder */
  }
  toughen(); setTimeout(toughen, 0);
})();
