/* Warrior — more Wandering Monsters (v4.0)
   Adds: Angry Slime, Shroomling, Will-o'-Wisp, Snappy Crab, Yeti Cub, Floating Eyeball.
   Some only show up in the right place or weather (crabs at the beach/cove, yeti cubs in the cold).
   Hand-drawn pixel art, no image files. Loads after enemies.js and scene4.js. */
(function () {
  'use strict';
  if (!window.W || !W.ENEMY_KINDS || !W.Enemies) return;
  const KINDS = W.ENEMY_KINDS, En = W.Enemies;
  const scene = () => { try { return W.landscapeFor ? W.landscapeFor(W.G) : ''; } catch (e) { return ''; } };
  const env = () => { try { return W.getEnv(W.G); } catch (e) { return {}; } };
  const NEW = {
    slime: { name: 'Angry Slime', e: '🟢', hp: 1, fly: false, speed: 14, h: 8, coins: [1, 2], scary: 0, age: 0, ok: () => true },
    shroom: { name: 'Shroomling', e: '🍄', hp: 2, fly: false, speed: 16, h: 13, coins: [2, 3], scary: .05, age: 1, ok: () => !env().snow },
    wisp: { name: "Will-o'-Wisp", e: '✨', hp: 1, fly: true, speed: 22, h: 8, coins: [2, 4], scary: .25, age: 0, ok: () => { const E = env(); return E.night || E.dusk || E.kind === 'fog'; } },
    crab: { name: 'Snappy Crab', e: '🦀', hp: 2, fly: false, speed: 24, h: 8, coins: [2, 3], scary: .05, age: 0, ok: () => ['beach', 'cove4'].includes(scene()) },
    yeti: { name: 'Yeti Cub', e: '❄️', hp: 3, fly: false, speed: 15, h: 17, coins: [4, 6], scary: .3, age: 6, ok: () => { const E = env(); return E.snow || E.cold || scene() === 'tundra'; } },
    eyeball: { name: 'Floating Eyeball', e: '👁️', hp: 2, fly: true, speed: 13, h: 11, coins: [3, 5], scary: .35, age: 8, ok: () => true }
  };
  /* The spawner skips any monster whose minAge is above the Warrior's age, so a getter
     that returns Infinity is how "only in the right place / weather" is enforced. */
  Object.keys(NEW).forEach(id => {
    if (KINDS[id]) return;
    const n = NEW[id], k = { name: n.name, e: n.e, hp: n.hp, fly: n.fly, speed: n.speed, h: n.h, coins: n.coins, scary: n.scary };
    Object.defineProperty(k, 'minAge', { enumerable: true, get() { try { return n.ok() ? n.age : Infinity; } catch (e) { return Infinity; } } });
    KINDS[id] = k;
  });

  /* ---------- drawing ---------- */
  const DK = '#1a1222', GY = () => W.GROUND_Y;
  const alt = (t, ms) => Math.floor(t / ms) % 2;
  const PAINT = {
    slime(R, ell, fl, t, e, d) {
      const sq = Math.abs(Math.sin(t / 180)), w = 5 + sq * 1.2, h = 4.5 - sq * 1;
      ell(0, -h, w, h, '#4cd37b'); ell(-1, -h - 1, w * .6, h * .5, '#8af0a8'); R(-w + .5, -1, w * 2 - 1, 1, '#2a9a52');
      if (d) { R(-2.6, -h - .5, 1.4, 1.6, DK); R(1.2, -h - .5, 1.4, 1.6, DK); fl(-3.4, -h - 2.2, -1.2, -h - 1.4, DK, .5); fl(3.4, -h - 2.2, 1.2, -h - 1.4, DK, .5); R(-1.2, -h + 1.6, 2.4, .6, DK); R(-3.2, -h - 3, 1, 1, '#ffffff'); }
    },
    shroom(R, ell, fl, t, e, d) {
      const f = e.state === 'enter' || e.state === 'leave' ? alt(t, 160) : 0;
      R(-2.4, -3 - f, 1.8, 3 + f, '#e8d8b8'); R(.6, -3 - (1 - f), 1.8, 3 + (1 - f), '#e8d8b8');
      R(-3, -8, 6, 5, '#f0e4cc'); R(1.6, -8, 1.4, 5, '#c8b898');
      fl(-3, -6, -5, -4 + (e.state === 'fight' ? -alt(t, 250) * 3 : 0), '#f0e4cc', 1);
      ell(0, -10.5, 7, 4, '#c8303a'); ell(-1, -11.5, 5, 2.5, '#e84a50'); R(-7, -8, 14, 1, '#9a2028');
      if (d) { R(-4, -12, 2, 2, '#fff4e8'); R(1, -13, 2.2, 2, '#fff4e8'); R(4, -10.5, 1.6, 1.6, '#fff4e8'); R(-2, -7.2, 1.2, 1.4, DK); R(.8, -7.2, 1.2, 1.4, DK); fl(-2.4, -8, -.8, -7.6, DK, .5); fl(2.4, -8, .8, -7.6, DK, .5); R(-1, -5, 2, .6, DK); }
    },
    wisp(R, ell, fl, t, e, d) {
      const p = 1 + .2 * Math.sin(t / 120);
      for (let i = 0; i < 5; i++) { const ph = ((t / 500) + i / 5) % 1; R(-1 - ph * 2 + Math.sin(i + t / 200), -4 + ph * 5, 1, 1, i % 2 ? '#7aeaff' : '#c8f8ff'); }
      ell(0, -6, 3.4 * p, 3.6 * p, '#5ac8ff'); ell(0, -6.4, 2.4 * p, 2.6 * p, '#a8ecff'); ell(0, -6.6, 1.3, 1.4, '#ffffff');
      fl(0, -9.6 * p, Math.sin(t / 150) * 1.5, -12.5, '#a8ecff', 1);
      if (d) { R(-1.4, -6.6, .8, 1, '#1a3a5a'); R(.6, -6.6, .8, 1, '#1a3a5a'); }
    },
    crab(R, ell, fl, t, e, d) {
      const f = alt(t, 110), snap = e.state === 'fight' ? alt(t, 200) : alt(t, 700);
      for (let k = 0; k < 3; k++) { fl(-3 + k, -2, -6 + k * .5, f ? 0 : -.5, '#c8401a', .8); fl(3 - k, -2, 6 - k * .5, f ? -.5 : 0, '#c8401a', .8); }
      ell(0, -3.5, 5.5, 2.8, '#e8502a'); ell(-1, -4.3, 3.6, 1.4, '#ff7a4a');
      for (const s of [-1, 1]) { fl(s * 4, -4, s * 6.5, -7.5, '#e8502a', 1); ell(s * 7.5, -8.5, 2.2, 1.8, '#e8502a'); R(s > 0 ? 7 : -9.6, -9.6 - snap, 2.6, 1, '#ff7a4a'); }
      R(-2, -7.5, .8, 2.5, '#e8502a'); R(1.2, -7.5, .8, 2.5, '#e8502a');
      if (d) { R(-2.3, -8.6, 1.4, 1.4, '#ffffff'); R(.9, -8.6, 1.4, 1.4, '#ffffff'); R(-1.8, -8.2, .6, .6, DK); R(1.4, -8.2, .6, .6, DK); R(-1.4, -3, 2.8, .5, '#8a2a10'); }
    },
    yeti(R, ell, fl, t, e, d) {
      const f = e.state === 'enter' || e.state === 'leave' ? alt(t, 180) : 0, atk = e.state === 'fight' && alt(t, 300);
      R(-4, -4 - f, 3, 4 + f, '#e8eef6'); R(1, -4 - (1 - f), 3, 4 + (1 - f), '#e8eef6'); R(-4.5, -1, 3.5, 1, '#8aa0b8'); R(.5, -1, 3.5, 1, '#8aa0b8');
      ell(0, -9, 6, 6, '#f4f8ff'); for (let k = -5; k <= 5; k += 2) R(k, -4, 1, 1.2, '#dce6f2');
      ell(0, -9, 3.4, 4, '#c8d8ec');
      fl(-5.5, -10, -8, atk ? -15 : -5, '#f4f8ff', 2.2); fl(5.5, -10, 8, atk ? -15 : -5, '#f4f8ff', 2.2);
      ell(0, -15.5, 4.4, 3.6, '#f4f8ff'); ell(0, -14.6, 3, 2.4, '#8ab0d8');
      fl(-3.6, -17.5, -5, -20, '#c8d0e0', .9); fl(3.6, -17.5, 5, -20, '#c8d0e0', .9);
      if (d) { R(-1.8, -15.6, 1.2, 1.2, DK); R(.6, -15.6, 1.2, 1.2, DK); R(-1.6, -15.5, .5, .5, '#ffffff'); R(.8, -15.5, .5, .5, '#ffffff'); R(-1.2, -13.6, 2.4, .6, DK); R(-.8, -13.2, .5, .7, '#ffffff'); R(.4, -13.2, .5, .7, '#ffffff'); }
    },
    eyeball(R, ell, fl, t, e, d) {
      const look = Math.sin(t / 700) * 1.2;
      for (let i = 0; i < 4; i++) fl(-2 + i * 1.3, -2, -2.5 + i * 1.3 + Math.sin(t / 200 + i) * 1.2, 3, '#c83a5a', .7);
      ell(0, -6, 5.5, 5.5, '#fff4f0'); ell(1.2, -5, 3.6, 3.8, '#f0dcd8');
      for (let k = 0; k < 3; k++) fl(-5 + k, -4 + k * 2, -2.5 + k, -5 + k, '#e06a7a', .5);
      ell(look, -6, 2.8, 2.8, '#8a3aff'); ell(look, -6, 1.5, 1.6, DK); R(look - 1.3, -7.6, .9, .9, '#ffffff');
      const blink = Math.floor(t / 2400) % 4 === 0 && (t % 2400) < 180; if (blink) ell(0, -6, 5.5, 5.5, '#d8a0a8');
    }
  };
  const sn = v => Math.round(v * 2) / 2;
  function draw(ctx, e, t) {
    const k = e.k, flash = t - e.hitT < 140, dir = e.dir, x0 = e.x + dir * (e.lunge || 0), y0 = e.y;
    ctx.save(); ctx.scale(2, 2);
    if (e.state !== 'dead') { ctx.fillStyle = `rgba(10,8,30,${k.fly ? .14 : .24})`; ctx.fillRect(Math.round(e.x - 5), GY() - 1, 10, .5); ctx.fillRect(Math.round(e.x - 3.5), GY() - .5, 7, .5); }
    ctx.globalAlpha = e.state === 'dead' ? Math.max(0, 1 - (t - e.st) / 400) : e.state === 'leave' && e.id === 'wisp' ? .8 : 1;
    if (e.id === 'wisp') { ctx.save(); ctx.globalAlpha *= .22 + .08 * Math.sin(t / 150); ctx.fillStyle = '#7aeaff'; ctx.beginPath(); ctx.arc(x0, y0 - 6, 9, 0, 6.3); ctx.fill(); ctx.restore(); }
    for (const pass of [0, 1]) {
      const R = (x, y, w, h, c) => {
        if (w <= 0 || h <= 0) return; const X = dir > 0 ? x0 + x : x0 - x - w;
        if (pass === 0) { ctx.fillStyle = DK; ctx.fillRect(sn(X - .5), sn(y0 + y - .5), sn(w + 1), sn(h + 1)); }
        else { ctx.fillStyle = flash ? '#ffffff' : c; ctx.fillRect(sn(X), sn(y0 + y), Math.max(.5, sn(w)), Math.max(.5, sn(h))); }
      };
      const ell = (cx, cy, rx, ry, c) => { for (let y = -ry; y < ry; y += .5) { const w = rx * Math.sqrt(Math.max(0, 1 - ((y + .25) / ry) * ((y + .25) / ry))) * 2; if (w > 0) R(cx - w / 2, cy + y, w, .5, c); } };
      const fl = (xa, ya, xb, yb, c, th = .5) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(xb - xa), Math.abs(yb - ya)) * 2)); for (let i = 0; i <= n; i++) R(xa + (xb - xa) * i / n - th / 2, ya + (yb - ya) * i / n - th / 2, th, th, c); };
      PAINT[e.id](R, ell, fl, t, e, pass === 1);
    }
    ctx.globalAlpha = 1;
    if (e.state === 'fight' && e.max > 1) for (let i = 0; i < e.max; i++) { ctx.fillStyle = i < e.hp ? '#ff5a6a' : 'rgba(30,20,40,.6)'; ctx.fillRect(Math.round(e.x - e.max * 1.5 + i * 3), Math.round(e.y - k.h - 6), 2, 1.5); }
    ctx.restore();
  }
  W.drawMonster2 = draw; W.MONSTER2 = Object.keys(NEW);

  /* draw ours, and hide them from the original drawer (which doesn't know them) */
  const front = W.drawSceneFront;
  W.drawSceneFront = function (ctx, envv, t) {
    const e = En.cur;
    if (e && PAINT[e.id]) {
      if (En.drawing) { try { draw(ctx, e, t); } catch (err) { console.error(err); } }
      En.cur = null; try { return front.apply(this, arguments); } finally { En.cur = e; }
    }
    return front.apply(this, arguments);
  };
})();
