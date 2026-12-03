/* Warrior — Monsters v4.1
   1. Truly random arrival times: the wait before the next monster is now an exponential random
      number (like real-life random events), so it can be 1 minute or 15. Average stays the same as the setting.
   2. Fair variety ("shuffle bag"): every monster your Warrior can meet shows up once before any repeats,
      in a random order. Common ones no longer crowd out dragons and goblins.
   3. Goblins can appear from day 0 and Baby Dragons from day 4 (dragons were locked until day 10).
   4. New monsters: Fire Bird, Ice Wolf, Electric Snake.
   Loads after enemies.js and enemies2.js. */
(function () {
  'use strict';
  if (!window.W || !W.ENEMY_KINDS || !W.Enemies) return;
  const KINDS = W.ENEMY_KINDS, En = W.Enemies;

  /* ---------- unlock ages ---------- */
  if (KINDS.goblin) KINDS.goblin.minAge = 0;
  if (KINDS.dragonling) KINDS.dragonling.minAge = 4;

  /* ---------- new monsters ---------- */
  const env = () => { try { return W.getEnv(W.G); } catch (e) { return {}; } };
  const NEW = {
    firebird: { name: 'Fire Bird', e: '🔥', hp: 2, fly: true, speed: 26, h: 10, coins: [3, 5], scary: .25, age: 3, ok: () => { const E = env(); return !E.snow && E.kind !== 'rain'; } },
    icewolf: { name: 'Ice Wolf', e: '🐺', hp: 3, fly: false, speed: 22, h: 12, coins: [3, 6], scary: .3, age: 3, ok: () => !env().hot },
    zapsnake: { name: 'Electric Snake', e: '⚡', hp: 2, fly: false, speed: 18, h: 9, coins: [3, 5], scary: .25, age: 3, ok: () => true }
  };
  Object.keys(NEW).forEach(id => {
    if (KINDS[id]) return;
    const n = NEW[id], k = { name: n.name, e: n.e, hp: n.hp, fly: n.fly, speed: n.speed, h: n.h, coins: n.coins, scary: n.scary };
    Object.defineProperty(k, 'minAge', { enumerable: true, get() { try { return n.ok() ? n.age : Infinity; } catch (e) { return Infinity; } } });
    KINDS[id] = k;
  });

  /* ---------- 1. truly random timing ---------- */
  const expo = () => -Math.log(1 - Math.random());               /* mean 1, any length */
  En.reschedule = function () {
    const g = En.gap();
    En.nextAt = g ? performance.now() + g * Math.min(3, Math.max(.2, expo())) : 0;
  };
  En.reschedule();

  /* ---------- 2. shuffle bag: the spawner asks W.wpick to choose among all monster ids ---------- */
  const isMonsterList = items => Array.isArray(items) && items.length === Object.keys(KINDS).length && items.every(k => typeof k === 'string' && KINDS[k]);
  const wpick0 = W.wpick;
  W.wpick = function (items, wfn, r) {
    if (!isMonsterList(items)) return wpick0.apply(this, arguments);
    const G = W.G || {}, ok = items.filter(id => { try { return wfn(id) > 0; } catch (e) { return false; } });
    if (!ok.length) return wpick0.apply(this, arguments);
    G.monsterBag = Array.isArray(G.monsterBag) ? G.monsterBag : [];
    let left = ok.filter(id => !G.monsterBag.includes(id));
    if (!left.length) { G.monsterBag = []; left = ok.slice(); }
    /* never the same monster twice in a row */
    if (left.length > 1 && G.lastMonster) left = left.filter(id => id !== G.lastMonster);
    const id = left[Math.floor(Math.random() * left.length)];
    G.monsterBag.push(id); G.lastMonster = id;
    return id;
  };
  W.monsterUnlocked = () => Object.keys(KINDS).filter(id => (W.G ? (W.G.age || 0) : 0) >= KINDS[id].minAge);

  /* ---------- drawing ---------- */
  const DK = '#1a1222', GY = () => W.GROUND_Y, alt = (t, ms) => Math.floor(t / ms) % 2;
  const PAINT = {
    firebird(R, ell, fl, t, e, d) {
      const f = alt(t, 100);
      for (let i = 0; i < 6; i++) { const ph = ((t / 400) + i / 6) % 1; R(-4 - ph * 6, -6 + Math.sin(i * 2 + t / 90) * 1.5, 1.2 - ph * .6 + .4, 1, ['#ffd84a', '#ff8a2a', '#ff4a2a'][i % 3]); }
      for (const s of [-1, 1]) { const up = f ? -4 : 1; fl(-1, -7, -3 + s * .5, -11 + up, '#ff6a2a', 1.6); fl(-3 + s * .5, -11 + up, -7, -9 + up * .6, '#ffb030', 1.2); fl(0, -7, -6, -8 + up * .4, '#ffd84a', 1); }
      ell(0, -6.5, 3.6, 2.6, '#ff5a2a'); ell(.5, -6, 2.4, 1.6, '#ffb030');
      ell(3.8, -8.4, 2, 1.9, '#ff5a2a'); R(5.4, -8.4, 2.2, 1, '#ffd84a'); R(5.4, -7.6, 1.6, .6, '#e8a020');
      fl(3, -10, 2, -12.5 - alt(t, 140), '#ffd84a', .8); fl(4, -10.2, 4, -13 - alt(t, 160), '#ff8a2a', .8);
      fl(-3.5, -6, -8, -4 + Math.sin(t / 120), '#ff4a2a', 1.2); fl(-3.5, -5.5, -8.5, -6 + Math.sin(t / 130), '#ffb030', .8);
      if (d) { R(3.9, -9, 1, 1, DK); R(4.2, -9, .4, .4, '#ffffff'); }
    },
    icewolf(R, ell, fl, t, e, d) {
      const f = e.state === 'enter' || e.state === 'leave' ? alt(t, 130) : 0, atk = e.state === 'fight' && alt(t, 280);
      const fur = '#c8e4f8', furD = '#8ab8e0', furL = '#f0faff';
      R(-5, -4 - f, 1.8, 4 + f, furD); R(-2.8, -4 - (1 - f), 1.8, 4 + (1 - f), fur); R(2, -4 - (1 - f), 1.8, 4 + (1 - f), furD); R(4, -4 - f, 1.8, 4 + f, fur);
      ell(0, -6.5, 6, 3, fur); ell(-.5, -7.5, 4.5, 1.6, furL); for (let k = -4; k <= 3; k += 2) R(k, -9.6, 1, 1, furL);
      fl(-5.5, -7, -9, -10 + Math.sin(t / 200) * 1.2, fur, 1.8); R(-9.6, -11 + Math.sin(t / 200) * 1.2, 1.4, 1.4, furL);
      ell(6, -9 - (atk ? 1 : 0), 2.8, 2.4, fur); R(7.6, -8.6 - (atk ? 1 : 0), 2.8, 1.6, fur); R(7.6, -7.4 - (atk ? 1 : 0), 2.8, .8 + (atk ? 1 : 0), furD);
      fl(5, -11, 4.4, -13.6, fur, 1); fl(6.6, -11, 6.8, -13.6, fur, 1);
      for (let k = 0; k < 3; k++) R(-3 + k * 2.4, -9.8 - k % 2, .8, 1.2, '#7ae0ff');
      if (d) { R(6.6, -9.8 - (atk ? 1 : 0), 1, .9, '#2ad8ff'); R(10, -8.6 - (atk ? 1 : 0), .7, .7, DK); if (atk) { R(8, -6.6, .5, .8, '#ffffff'); R(9.2, -6.6, .5, .8, '#ffffff'); } }
    },
    zapsnake(R, ell, fl, t, e, d) {
      const wig = t / 160, segs = 11;
      for (let i = segs; i >= 0; i--) { const x = -7 + i * 1.3, y = -2 + Math.sin(wig + i * .7) * 1.4; ell(x, y, 1.4, 1.3, i % 2 ? '#3a6aff' : '#ffd84a'); }
      const hx = 8.6, hy = -4 + Math.sin(wig + segs * .7) * 1.2 - (e.state === 'fight' ? alt(t, 260) * 2 : 0);
      ell(hx, hy, 2.4, 1.9, '#3a6aff'); R(hx - 1, hy - 1.8, 2, .6, '#ffd84a');
      if (d) { R(hx + .2, hy - .8, .9, .9, '#ffffff'); R(hx + .5, hy - .6, .4, .5, DK); fl(hx + 2.2, hy + .4, hx + 3.6, hy + .4 + Math.sin(t / 90) * .6, '#ff3a5a', .5); }
      if (alt(t, 180)) { const zx = W.rnd(-6, 8), zy = W.rnd(-8, -4); fl(zx, zy, zx + 1.4, zy + 1.4, '#fff48a', .6); fl(zx + 1.4, zy + 1.4, zx + .4, zy + 2.4, '#fff48a', .6); fl(zx + .4, zy + 2.4, zx + 2, zy + 4, '#fff48a', .6); }
    }
  };
  const sn = v => Math.round(v * 2) / 2;
  function draw(ctx, e, t) {
    const k = e.k, flash = t - e.hitT < 140, dir = e.dir, x0 = e.x + dir * (e.lunge || 0), y0 = e.y;
    ctx.save(); ctx.scale(2, 2);
    if (e.state !== 'dead') { ctx.fillStyle = `rgba(10,8,30,${k.fly ? .14 : .24})`; ctx.fillRect(Math.round(e.x - 6), GY() - 1, 12, .5); ctx.fillRect(Math.round(e.x - 4), GY() - .5, 8, .5); }
    ctx.globalAlpha = e.state === 'dead' ? Math.max(0, 1 - (t - e.st) / 400) : 1;
    const glow = { firebird: '#ff8a2a', icewolf: '#7ae0ff', zapsnake: '#fff48a' }[e.id];
    ctx.save(); ctx.globalAlpha *= .16 + .06 * Math.sin(t / 140); ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x0, y0 - k.h / 2, k.h * .9, 0, 6.3); ctx.fill(); ctx.restore();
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
  W.drawMonster3 = draw; W.MONSTER3 = Object.keys(NEW);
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
