/* Warrior — v5.0. Loads last.
   1. Quiet mini-games: while a mini-game is open, the home screen behind it is completely paused.
      No songs, monsters, visitors, accidents, thunder, footsteps, chatter or "slime mess" alerts.
      Anything important that happened (like a mess appearing) is shown after you finish the game.
   2. The "mess" left by slimes is now drawn as a goo puddle (no eyes, doesn't wiggle like a creature),
      so it can't be mistaken for a monster that's stuck. Tap Clean to wipe it up. */
(function () {
  'use strict';
  if (!window.W || !W.Anim) return;
  const A = W.Anim, inGame = () => !!document.querySelector('#overlay-root .mg-screen');

  /* ---------- 1. pause the home screen during mini-games ---------- */
  let paused = false, held = [];
  const upd0 = A.update;
  A.update = function (now, G, env) {
    if (inGame()) {
      if (!paused) {
        paused = true;
        try { if (W.Bard && W.Bard.playing && W.Bard.playing.who === 'anim') W.Bard.stop(); } catch (e) { }
      }
      A.last = now;                                   /* no time jump when the game closes */
      return;
    }
    if (paused) { paused = false; resume(); }
    return upd0.apply(this, arguments);
  };
  const rend0 = A.render;
  A.render = function () { if (inGame()) return W.moodOf ? W.moodOf(W.G) : null; return rend0.apply(this, arguments); };

  /* hold back home-screen events while a game is open */
  if (W.bus && W.bus.emit) {
    const emit0 = W.bus.emit.bind(W.bus);
    W.bus.emit = function (ev) {
      if (inGame()) {
        if (ev === 'mess') { held.push(Array.prototype.slice.call(arguments)); return; }
        if (ev === 'say' || ev === 'anim') return;    /* idle chatter / reactions: skip */
      }
      return emit0.apply(null, arguments);
    };
    W.bus._emit0 = emit0;
  }
  function resume() {
    const q = held; held = [];
    q.forEach((a, i) => setTimeout(() => { try { W.bus._emit0.apply(null, a); } catch (e) { } }, 700 + i * 1200));
  }
  /* monsters, visitors and accidents already wait for the home screen; push their timers back a bit after a game */
  const mo = new MutationObserver(() => {
    if (!inGame()) {
      const now = performance.now();
      if (W.Enemies && W.Enemies.nextAt && W.Enemies.nextAt < now + 6000) W.Enemies.nextAt = now + 6000;
      if (W.Visitors && W.Visitors.nextAt && W.Visitors.nextAt < now + 6000) W.Visitors.nextAt = now + 6000;
    }
  });
  const ov = document.getElementById('overlay-root'); if (ov) mo.observe(ov, { childList: true });

  /* ---------- 2. slime mess = a goo puddle ---------- */
  W.drawMess = function (ctx, x, y, t, i) {
    ctx.save(); ctx.scale(2, 2);
    const P = (c, X, Y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(X * 2) / 2, Math.round(Y * 2) / 2, w, h); };
    const shape = [[-6, 2, 13, 1.5], [-5, 1, 11, 1], [-4, .5, 7, .5], [3, .5, 2.5, .5], [-7.5, 2.5, 3, 1], [5, 2.5, 3, 1]];
    shape.forEach(r => P('#1f6a34', r[0] + x, r[1] + y, r[2], r[3]));                 /* dark rim */
    P('#38b85a', x - 5, y + 1.5, 10, 1); P('#38b85a', x - 4, y + 1, 6, .5); P('#38b85a', x - 7, y + 2.5, 2.5, .5); P('#38b85a', x + 5, y + 2.5, 2.5, .5);
    P('#5ad87a', x - 3.5, y + 1.5, 5, .5);                                              /* wet top */
    P('#c8ffd8', x - 3, y + 1, 1.5, .5); P('#c8ffd8', x + 2, y + 2, .5, .5);           /* shine */
    /* a couple of drips and a slow bubble, so it reads as goo */
    P('#2a8a44', x + 7.5, y + 3, 1, .5); P('#2a8a44', x - 8.5, y + 3, 1, .5);
    const ph = ((t / 1800) + i * .37) % 1;
    if (ph < .7) { const r = .5 + ph; ctx.globalAlpha = .9 - ph; P('#9af0b4', x - 1 + i, y + .5 - ph * 2, r, r); ctx.globalAlpha = 1; }
    ctx.restore();
  };
})();
