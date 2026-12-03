/* Warrior — Wandering Monsters (v3.3)
   Evil rats, bats, goblins, ghosts, little dragons, spiders, skeletons, imps and mimics randomly wander onto the
   home screen. Brave Warriors fight; timid ones hide (and the monster gets up to mischief). Tap a monster to bonk it!
   How often they show up is a setting (Settings > Wandering Monsters). Hand-drawn pixel art, no image files.
   Loads after anim.js and bard.js. */
(function () {
  'use strict';
  if (!window.W || !W.Anim) return;
  const A = W.Anim, GY = () => W.GROUND_Y;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  W.ENEMY_FREQ = [
    { id: 'off', name: 'Never', gap: 0 },
    { id: 'rarely', name: 'Rarely', gap: 12 * 60e3, hint: 'about every 12 minutes' },
    { id: 'sometimes', name: 'Sometimes', gap: 5 * 60e3, hint: 'about every 5 minutes' },
    { id: 'often', name: 'Often', gap: 2 * 60e3, hint: 'every couple of minutes' },
    { id: 'constantly', name: 'Constantly', gap: 45e3, hint: 'about every 45 seconds' }
  ];

  /* ---------- the bestiary ---------- */
  const KINDS = {
    rat: { name: 'Evil Rat', e: '🐀', hp: 1, fly: false, speed: 26, minAge: 0, h: 8, coins: [1, 2], scary: 0 },
    bat: { name: 'Vampire Bat', e: '🦇', hp: 1, fly: true, speed: 30, minAge: 0, h: 8, coins: [1, 2], scary: .1 },
    goblin: { name: 'Sneaky Goblin', e: '👺', hp: 2, fly: false, speed: 18, minAge: 2, h: 16, coins: [2, 4], scary: .15 },
    ghost: { name: 'Spooky Ghost', e: '👻', hp: 2, fly: true, speed: 14, minAge: 0, h: 14, coins: [2, 3], scary: .35 },
    spider: { name: 'Giant Spider', e: '🕷️', hp: 1, fly: false, drop: true, speed: 30, minAge: 0, h: 9, coins: [1, 3], scary: .25 },
    skeleton: { name: 'Rattly Skeleton', e: '💀', hp: 2, fly: false, speed: 15, minAge: 5, h: 18, coins: [2, 4], scary: .25 },
    imp: { name: 'Mischief Imp', e: '😈', hp: 2, fly: true, speed: 24, minAge: 3, h: 12, coins: [2, 4], scary: .15 },
    mimic: { name: 'Hungry Mimic', e: '📦', hp: 2, fly: false, speed: 16, minAge: 4, h: 10, coins: [3, 6], scary: .2 },
    dragonling: { name: 'Baby Dragon', e: '🐉', hp: 3, fly: true, speed: 20, minAge: 10, h: 14, coins: [4, 8], scary: .4 }
  };
  W.ENEMY_KINDS = KINDS;
  function weight(id, G, env, scene) {
    const k = KINDS[id]; if ((G.age || 0) < k.minAge) return 0;
    let w = 1;
    const dark = env.night || env.dusk || env.kind === 'fog' || env.kind === 'storm';
    if (id === 'rat') w = 1.6 + (env.wet ? 1 : 0) + (['village', 'farm', 'swamp'].includes(scene) ? 1 : 0);
    if (id === 'bat') w = .6 + (dark ? 1.6 : 0) + (['grotto', 'graveyard', 'volcano'].includes(scene) ? 1.2 : 0);
    if (id === 'goblin') w = 1.1 + (['forest', 'jungle', 'mushroom', 'swamp'].includes(scene) ? .8 : 0);
    if (id === 'ghost') w = .3 + (dark ? 1.8 : 0) + (scene === 'graveyard' ? 2 : 0);
    if (id === 'spider') w = .8 + (['forest', 'jungle', 'grotto', 'graveyard'].includes(scene) ? 1 : 0);
    if (id === 'skeleton') w = .6 + (env.night ? .8 : 0) + (['graveyard', 'desert', 'arena'].includes(scene) ? 1.2 : 0);
    if (id === 'imp') w = .6 + (['volcano', 'graveyard'].includes(scene) ? 1.6 : 0) + (env.hot ? .6 : 0);
    if (id === 'mimic') w = .5 + (['grotto', 'village', 'arena', 'desert'].includes(scene) ? .6 : 0);
    if (id === 'dragonling') w = .4 + (['volcano', 'sky', 'desert'].includes(scene) ? 1.4 : 0) + (env.hot ? .4 : 0);
    if (env.snow && !['ghost', 'imp', 'dragonling'].includes(id)) w *= .7;
    return w;
  }

  /* ---------- lines ---------- */
  const SAY = {
    brave: ['A wild {m}! Stand back, I got this!', 'You picked the wrong camp, {m}!', 'En garde, {m}!', 'Oh good, a {m}. I needed the exercise.', 'Hey! Shoo, {m}! Or else!', 'Battle time! Finally!'],
    scared: ['Eek! A {m}!', 'Nope nope nope. {M} nope.', 'Is that a {m}?! Hide me!', 'I am brave… from back here.', 'Please go away, {m}. Politely.', 'AAAH! …Is it gone?'],
    help: ['You helped! I feel brave now!', 'Together we are unstoppable!', 'Thanks, partner! My turn!', 'Ha! Two against one!'],
    win: ['Victory! Who else wants some?', 'And STAY out!', 'Easy peasy, monster squeezy.', 'Another one for the bards!', 'Did you see that?! I was amazing!', 'Monster: zero. Me: one.'],
    winHelp: ['We did it! High five!', 'Best. Team. Ever.', 'You bonked it good!'],
    fled: ['It ran away! Cowards always do.', 'Yeah, you better run!', 'Hmph. Come back when you are braver.'],
    rat: ['It took a bite of my snack! Rude!', 'My cheese! That rat took my cheese!'],
    bat: ['It flapped right in my face! Ugh.', 'Bats in my hair. Not cool.'],
    goblin: ['That goblin swiped a coin! Thief!', 'Hey! Give me back my coin!'],
    ghost: ['That ghost gave me the shivers…', 'Boo to you too… *shiver*'],
    spider: ['Webs. Everywhere. EW.', 'It touched me with all eight legs!'],
    skeleton: ['It rattled its bones at me. Creepy!', 'That skeleton laughed at my sword. RUDE.'],
    imp: ['It poked me with a tiny fork!', 'That imp stuck its tongue out at me!'],
    mimic: ['The chest bit me! Chests should not bite!', 'Never trust a box with teeth.'],
    dragonling: ['It singed my cape! Hot hot hot!', 'Tiny dragon, big attitude!']
  };
  const fmt = (s, k) => s.replace(/\{m\}/g, k.name.toLowerCase()).replace(/\{M\}/g, k.name);

  /* ---------- state ---------- */
  const En = W.Enemies = { cur: null, nextAt: 0, drawing: false, soon: false };
  En.busy = () => !!En.cur;
  En.gap = () => { const G = W.G, f = W.ENEMY_FREQ.find(x => x.id === ((G && G.settings.enemyFreq) || 'sometimes')); return f ? f.gap : 0; };
  En.reschedule = function () { const g = En.gap(); En.nextAt = g ? performance.now() + g * rnd(.6, 1.4) : 0; };
  En.summonSoon = function () { En.soon = true; En.nextAt = performance.now() + 1800; };
  function homeVisible() { const h = document.getElementById('v-home'), ov = document.getElementById('overlay-root'); return h && h.classList.contains('active') && !document.hidden && !(ov && ov.childElementCount); }
  function canSpawn(G) { return G && G.stage === 'alive' && !G.needsName && !G.sleeping && !G.ko && A.act !== 'music' && homeVisible(); }

  function spawn(G, env, now) {
    const scene = W.landscapeFor ? W.landscapeFor(G) : 'meadow';
    const id = W.wpick(Object.keys(KINDS), k => weight(k, G, env, scene)), k = KINDS[id];
    const side = A.x > 64 ? -1 : 1, from = Math.random() < .7 ? side : -side;
    const e = { id, k, hp: k.hp, max: k.hp, x: from < 0 ? -14 : 142, y: k.fly ? 70 : GY(), dir: from < 0 ? 1 : -1, state: 'enter', t0: now, st: now, hitT: 0, lunge: 0, nextHit: 0, nextBite: 0, alpha: id === 'ghost' ? 0 : 1, helped: false, bonks: 0 };
    if (k.drop) { e.x = clamp(A.x + (Math.random() < .5 ? -18 : 18), 14, 114); e.y = -6; e.dir = e.x < A.x ? 1 : -1; }
    En.cur = e; W.audio.play(id === 'dragonling' ? 'roar' : 'alert');
  }
  function bravery(G, k) {
    const P = G.pers, S = G.stats;
    let p = .55 + P.bravery / 160 + S.courage / 220 + S.strength / 320 - k.scary;
    if (['brawler', 'berserker', 'guardian', 'daredevil', 'survivor'].includes(G.path)) p += .18;
    if ((G.age || 0) < 2) p -= .2; if (G.injured || G.sick) p -= .25; if (G.stats.energy < 20) p -= .15;
    return clamp(p, .12, .94);
  }
  function say(s) { W.bus.emit('say', s); A.lastSay = performance.now(); }
  function setAct(name, dur, now) { A.start(name, dur, {}, now); A.forced = true; A.queue = []; }

  function startFight(e, now, helped) {
    e.state = 'fight'; e.st = now; e.nextHit = now + 500; e.nextBite = now + 1600 + rnd(0, 600);
    if (helped && !e.helped) { e.helped = true; say(pick(SAY.help)); }
    setAct('swing', 900, now);
  }
  function defeat(e, now, byUser) {
    const G = W.G, k = e.k; e.state = 'dead'; e.st = now;
    const P = W.Particles; P.burst('puff', e.x, e.y - k.h / 2, 6, { speed: 26, g: 0, life: 700 }); P.burst('star', e.x, e.y - k.h / 2, 5, { speed: 30, life: 600 });
    const coins = W.rint(k.coins[0], k.coins[1]); for (let i = 0; i < Math.min(6, coins); i++) P.add({ kind: 'coin', x: e.x, y: e.y - k.h / 2, vx: rnd(-20, 20), vy: -30 - rnd(0, 20), g: 90, life: 1000 });
    W.audio.play('hit'); setTimeout(() => W.audio.play('coin'), 220); setTimeout(() => W.audio.play('win'), 450);
    G.coins += coins; const out = W.Game.applyFx({ xp: 3 + k.hp * 2, courage: .4 + k.hp * .2, fun: 3, happiness: 2 }, 1, false); out.unshift({ k: 'coins', v: coins });
    G.totals.monsters = (G.totals.monsters || 0) + 1; G.totals.monsterKinds = G.totals.monsterKinds || []; if (!G.totals.monsterKinds.includes(e.id)) G.totals.monsterKinds.push(e.id);
    if (byUser) G.totals.bonkWins = (G.totals.bonkWins || 0) + 1;
    W.Game.shiftPers({ bravery: 1.2 });
    W.Game.log('event', `${k.e} ${G.name} ${e.helped ? 'and you ' : ''}beat ${/^[aeiou]/i.test(k.name) ? 'an' : 'a'} ${k.name.toLowerCase()}! (+${coins} coins)`);
    setAct('cheer', 2200, now);
    setTimeout(() => say(pick(e.helped ? SAY.winHelp : SAY.win)), 250);
    try { if (W.UI && W.UI.toast) W.UI.toast(`${k.e} Beat ${/^[aeiou]/i.test(k.name) ? 'an' : 'a'} ${k.name}! ` + out.map(o => `${o.v > 0 ? '+' : ''}${o.v} ${W.STAT_LABEL[o.k] || o.k}`).join(', '), 3400); } catch (x) { }
    W.Game.checkBadges(); W.Game.save(); if (W.UI && W.UI.hud) W.UI.hud();
  }
  function mischief(e, now) {
    const G = W.G, S = G.stats, id = e.id;
    let fx = {};
    if (id === 'rat') fx = { hunger: -5 }; else if (id === 'bat') fx = { energy: -3, fun: -2 }; else if (id === 'ghost') fx = { fun: -3, sadness: 4 };
    else if (id === 'spider') fx = { hygiene: -6 }; else if (id === 'skeleton') fx = { happiness: -3, courage: -.3 }; else if (id === 'imp') fx = { fun: -4 };
    else if (id === 'mimic') fx = { health: -2, happiness: -2 }; else if (id === 'dragonling') fx = { health: -3, hygiene: -3 };
    else if (id === 'goblin') { if (G.coins > 0) { G.coins -= 1; fx = {}; } else fx = { fun: -3 }; }
    W.Game.applyFx(fx, 1, false); W.Game.shiftPers({ bravery: -.6 });
    G.totals.fled = (G.totals.fled || 0) + 1;
    say(pick(SAY[id] || SAY.scared));
    W.Game.log('event', `${e.k.e} ${G.name} hid from ${/^[aeiou]/i.test(e.k.name) ? 'an' : 'a'} ${e.k.name.toLowerCase()}. ${id === 'goblin' ? 'It stole a coin!' : 'It made a little mischief.'}`);
    if (id === 'dragonling') W.Particles.burst('puff', A.x, GY() - 12, 4, { speed: 16, g: 0, life: 600 });
    W.Game.save(); if (W.UI && W.UI.hud) W.UI.hud();
  }
  function leave(e, now) { e.state = 'leave'; e.st = now; e.dir = e.x < 64 ? -1 : 1; }

  /* ---------- update (runs inside the behaviour engine, only while the home screen is drawing) ---------- */
  function update(now, G, env) {
    const e = En.cur;
    if (!e) {
      const g = En.gap(); if (!g && !En.soon) return;
      if (!En.nextAt) En.reschedule();
      if (now < En.nextAt) return;
      if (!canSpawn(G)) { En.nextAt = now + 8000; return; }
      En.soon = false; spawn(G, env, now); En.reschedule(); return;
    }
    const k = e.k, dt = Math.min(100, now - (e.lt || now)) / 1000; e.lt = now;
    if ((G.sleeping || G.ko) && !['leave', 'dead'].includes(e.state)) leave(e, now);
    if (e.id === 'ghost') e.alpha = e.state === 'dead' ? Math.max(0, 1 - (now - e.st) / 400) : e.state === 'leave' ? Math.max(0, e.alpha - dt * 1.2) : Math.min(.82, e.alpha + dt * 1.4);
    const tx = clamp(A.x + (e.x < A.x ? -17 : 17), 10, 118);
    const bob = k.fly ? Math.sin(now / 260) * 3 : 0;
    switch (e.state) {
      case 'enter': {
        if (k.drop) { e.y = Math.min(GY() - 12, e.y + 60 * dt); if (e.y >= GY() - 12) { e.state = 'standoff'; e.st = now; } }
        else { const d = tx - e.x; e.dir = d > 0 ? 1 : -1; e.x += Math.sign(d) * Math.min(Math.abs(d), k.speed * dt); if (k.fly) e.y = 72 + bob; if (Math.abs(d) < 1.5) { e.state = 'standoff'; e.st = now; } }
        if (e.state === 'standoff') {
          e.brave = Math.random() < bravery(G, k);
          say(fmt(pick(e.brave ? SAY.brave : SAY.scared), k));
          W.Particles.add({ kind: 'excl', x: A.anc ? A.anc.headX + 3 : A.x, y: A.anc ? A.anc.headY - 10 : 70, vy: -2, life: 700 });
          setAct(e.brave ? (Math.random() < .5 ? 'roar' : 'flex') : (Math.random() < .5 ? 'scared' : 'hide'), 1300, now);
        }
        break;
      }
      case 'standoff': {
        if (k.fly) e.y = 72 + bob; e.dir = e.x < A.x ? 1 : -1;
        if (now - e.st > 1300) { if (e.brave) startFight(e, now); else { e.state = 'scare'; e.st = now; setAct(Math.random() < .5 ? 'hide' : 'scared', 2600, now); } }
        break;
      }
      case 'scare': {
        if (k.fly) e.y = 72 + bob; e.dir = e.x < A.x ? 1 : -1;
        const ph = now - e.st; e.lunge = Math.max(0, Math.sin(ph / 160)) * 2;
        if (ph > 2600) { mischief(e, now); e.lunge = 0; leave(e, now); setAct('sad', 2200, now); }
        break;
      }
      case 'fight': {
        if (k.fly) e.y = 72 + bob; e.dir = e.x < A.x ? 1 : -1;
        if (A.act !== 'swing' || now - A.t0 > A.dur - 50) setAct('swing', 900, now);
        if (now > e.nextHit) {
          e.nextHit = now + 850;   /* v5.3: Warrior swings a bit slower */
          const p = clamp(.36 + G.stats.strength / 260 + (G.age >= 10 ? .08 : 0) + (e.helped ? .1 : 0), .22, .8);   /* v5.3: harder to land hits */
          if (Math.random() < p) { e.hp--; e.hitT = now; W.audio.play('hit'); W.Particles.burst('star', e.x, e.y - k.h / 2, 3, { speed: 22, life: 450 }); if (e.hp <= 0) { defeat(e, now, false); break; } }
          else W.Particles.add({ kind: 'sparkle', x: (A.x + e.x) / 2, y: e.y - k.h / 2, vy: -6, life: 400 });
        }
        if (now > e.nextBite) { e.nextBite = now + 1250 + rnd(0, 550);   /* v5.3: monsters attack more often */ e.biteT = now; G.stats.health = W.clamp(G.stats.health - 1); W.audio.play('poke'); if (e.id === 'dragonling') for (let i = 0; i < 6; i++) W.Particles.add({ kind: 'sparkle', x: e.x + e.dir * 6, y: e.y - 8, vx: e.dir * rnd(14, 30), vy: rnd(-6, 6), life: 500, col: pick(['#ff8a2a', '#ffd84a', '#ff4a2a']) }); }
        e.lunge = e.biteT && now - e.biteT < 220 ? 3 : 0;
        if (now - e.st > 14000) { say(pick(SAY.fled)); leave(e, now); setAct('flex', 1600, now); }
        break;
      }
      case 'leave': {
        e.x += e.dir * (k.speed * 1.6) * dt; if (k.fly) e.y = Math.max(-20, e.y - 14 * dt + bob * .02); if (k.drop) e.y -= 70 * dt;
        if (e.x < -24 || e.x > 152 || e.y < -16 || (e.id === 'ghost' && e.alpha <= 0)) En.cur = null;
        break;
      }
      case 'dead': if (now - e.st > 450) En.cur = null; break;
    }
    if (En.cur && !['leave', 'dead'].includes(e.state)) A.dir = e.x >= A.x ? 1 : -1;
  }

  /* hook the behaviour engine */
  const origUpdate = A.update;
  A.update = function (now, G, env) { const r = origUpdate.apply(this, arguments); try { update(now, G, env); } catch (err) { console.error(err); En.cur = null; } return r; };
  const origPick = A.pickNext;
  A.pickNext = function (G, env, now) {
    const e = En.cur;
    if (e && !G.sleeping && !G.ko) {
      if (e.state === 'fight') return ['swing', 900];
      if (e.state === 'scare') return [Math.random() < .5 ? 'hide' : 'scared', 1400];
      if (e.state === 'standoff' || e.state === 'enter') return ['look', 1200];
    }
    return origPick.apply(this, arguments);
  };
  const origRender = A.render;
  A.render = function () { En.drawing = true; try { return origRender.apply(this, arguments); } finally { En.drawing = false; } };
  const origFront = W.drawSceneFront;
  W.drawSceneFront = function (ctx, env, t) { if (En.drawing && En.cur) { try { drawEnemy(ctx, En.cur, t); } catch (err) { console.error(err); } } return origFront.apply(this, arguments); };

  /* ---------- tap a monster to bonk it ---------- */
  function bindTap() {
    const wrap = document.getElementById('screenwrap'), cv = document.getElementById('screen'); if (!wrap || !cv) return;
    wrap.addEventListener('pointerdown', ev => {
      const e = En.cur; if (!e || ['leave', 'dead'].includes(e.state)) return;
      const r = cv.getBoundingClientRect(); if (!r.width) return;
      const px = (ev.clientX - r.left) / r.width * 128, py = (ev.clientY - r.top) / r.height * 114, k = e.k;
      if (Math.abs(px - e.x) > 11 || py < e.y - k.h - 6 || py > e.y + 5) return;
      ev.stopImmediatePropagation(); ev.preventDefault();
      W.audio.init(); const now = performance.now(), G = W.G;
      e.hp--; e.hitT = now; e.bonks++; G.totals.bonks = (G.totals.bonks || 0) + 1;
      W.audio.play('hit'); W.Particles.burst('star', e.x, e.y - k.h / 2, 4, { speed: 26, life: 500 });
      if (e.hp <= 0) { e.helped = true; defeat(e, now, true); return; }
      if (e.state !== 'fight') startFight(e, now, true); else if (!e.helped) { e.helped = true; say(pick(SAY.help)); }
    }, true);
  }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bindTap); else bindTap();

  /* ---------- drawing (character grid, rendered at 2x with an outline) ---------- */
  const DK = '#1a1222';
  function drawEnemy(ctx, e, t) {
    const k = e.k, flash = t - e.hitT < 140, dir = e.dir, x0 = e.x + dir * (e.lunge || 0), y0 = e.y;
    ctx.save(); ctx.scale(2, 2);
    /* ground shadow */
    if (e.state !== 'dead') { const sw = e.id === 'mimic' ? 12 : e.id === 'rat' ? 11 : 9, a = k.fly ? .14 : .24; ctx.fillStyle = `rgba(10,8,30,${a})`; for (let j = 0; j < 2; j++) ctx.fillRect(Math.round(e.x - (sw - j * 3) / 2), GY() - 1 + j * .5, sw - j * 3, .5); }
    if (k.drop && e.state !== 'dead') { ctx.fillStyle = 'rgba(240,240,255,.7)'; ctx.fillRect(Math.round(e.x * 2) / 2, 0, .5, Math.max(0, y0 - 6)); }
    ctx.globalAlpha = e.id === 'ghost' ? e.alpha : (e.state === 'dead' ? Math.max(0, 1 - (t - e.st) / 400) : 1);
    const sn = v => Math.round(v * 2) / 2;
    for (const pass of [0, 1]) {
      const R = (x, y, w, h, c) => {
        if (w <= 0 || h <= 0) return; const X = dir > 0 ? x0 + x : x0 - x - w;
        if (pass === 0) { ctx.fillStyle = DK; ctx.fillRect(sn(X - .5), sn(y0 + y - .5), sn(w + 1), sn(h + 1)); }
        else { ctx.fillStyle = flash ? '#ffffff' : c; ctx.fillRect(sn(X), sn(y0 + y), Math.max(.5, sn(w)), Math.max(.5, sn(h))); }
      };
      const ell = (cx, cy, rx, ry, c) => { for (let y = -ry; y < ry; y += .5) { const w = rx * Math.sqrt(Math.max(0, 1 - ((y + .25) / ry) * ((y + .25) / ry))) * 2; if (w > 0) R(cx - w / 2, cy + y, w, .5, c); } };
      const fl = (xa, ya, xb, yb, c, th = .5) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(xb - xa), Math.abs(yb - ya)) * 2)); for (let i = 0; i <= n; i++) R(xa + (xb - xa) * i / n - th / 2, ya + (yb - ya) * i / n - th / 2, th, th, c); };
      const detail = pass === 1; /* thin details only on the colour pass */
      PAINT[e.id](R, ell, fl, t, e, detail);
    }
    ctx.globalAlpha = 1;
    /* little health pips while fighting */
    if (e.state === 'fight' && e.max > 1) { for (let i = 0; i < e.max; i++) { ctx.fillStyle = i < e.hp ? '#ff5a6a' : 'rgba(30,20,40,.6)'; ctx.fillRect(Math.round(e.x - e.max * 1.5 + i * 3), Math.round(e.y - k.h - 6), 2, 1.5); } }
    ctx.restore();
  }
  const alt = (t, ms) => Math.floor(t / ms) % 2;
  const PAINT = {
    rat(R, ell, fl, t, e, d) {
      const f = e.state === 'enter' || e.state === 'leave' ? alt(t, 120) : 0;
      if (d) for (let i = 0; i < 10; i++) R(-6 - i * .8, -2.5 - Math.sin(i * .5 + t / 140) * 1.2 + i * .1, .8, .8, '#d89aa8');
      R(-4 + f, -1.5, 1.2, 1.5, '#4a3a4e'); R(-1 - f, -1.5, 1.2, 1.5, '#4a3a4e'); R(2 + f, -1.5, 1.2, 1.5, '#4a3a4e'); R(4 - f, -1.5, 1.2, 1.5, '#4a3a4e');
      ell(0, -3.5, 5.5, 2.8, '#5e4e64'); ell(-.5, -4.2, 4.2, 1.6, '#7e6e86'); R(-3.5, -1.8, 6, 1, '#a898b0');
      ell(5.2, -4, 2.8, 2.3, '#5e4e64'); R(6.8, -3.8, 2.4, 1.6, '#7e6e86'); R(9, -3.6, .9, .9, '#ff8aa0');
      ell(3.8, -6.6, 1.5, 1.5, '#7e6e86'); if (d) R(3.5, -7, .8, .8, '#ff9ab0');
      if (d) { R(5.6, -5, 1.1, 1.1, '#ff2a2a'); R(5.6, -5, .5, .5, '#ffffff'); R(8, -2.1, .6, 1, '#ffffff'); fl(8.4, -3.4, 11, -4.4, '#d8c8d8', .5); fl(8.4, -3, 11, -2.6, '#d8c8d8', .5); }
    },
    bat(R, ell, fl, t, e, d) {
      const f = alt(t, 110);
      for (const s of [-1, 1]) { const up = f ? -3 : 1.5; const pts = [[0, -2], [s * 4, -3 + up], [s * 7, -2 + up * 1.3], [s * 9, up * 1.4], [s * 7, 1 + up * .6], [s * 5.5, .2 + up * .4], [s * 4, 1.2], [s * 2, 0]]; for (let i = 0; i < pts.length - 1; i++) fl(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], '#3a2a50', 1.2); fl(s * 1.5, -1, s * 7, -1 + up, '#5a4a78', 1.6); }
      ell(0, -1, 2.6, 2.8, '#2e2240'); R(-1.6, -4.6, 1.2, 1.8, '#2e2240'); R(.6, -4.6, 1.2, 1.8, '#2e2240');
      if (d) { R(-1.4, -2, 1, 1, '#ff3a3a'); R(.6, -2, 1, 1, '#ff3a3a'); R(-.8, .4, .5, .8, '#ffffff'); R(.5, .4, .5, .8, '#ffffff'); }
    },
    goblin(R, ell, fl, t, e, d) {
      const f = e.state === 'enter' || e.state === 'leave' ? alt(t, 160) : 0, atk = e.state === 'fight' && alt(t, 300);
      R(-2.5, -4 - f, 2, 4 + f, '#4e8a2e'); R(.8, -4 - (1 - f), 2, 4 + (1 - f), '#4e8a2e'); R(-3, -1, 3, 1, '#3a2a1a'); R(.5, -1, 3, 1, '#3a2a1a');
      R(-3.5, -9, 7, 5.5, '#6a4a2a'); R(-3.5, -9, 7, 1, '#8a6a3a'); for (let i = 0; i < 7; i += 2) R(-3.5 + i, -4, 1, 1, '#6a4a2a');
      R(-4, -9.5, 8, 1, '#4a3018');
      ell(0, -12.5, 4, 3.6, '#7ac04a'); ell(-.6, -13.2, 3, 2.4, '#94d460');
      fl(-3.6, -13, -7.5, -15.5, '#7ac04a', 1.4); fl(3.6, -13, 7.5, -15.5, '#7ac04a', 1.4); if (d) { R(-7, -15.3, 1, .6, '#ff9ab0'); R(6, -15.3, 1, .6, '#ff9ab0'); }
      R(2.6, -12, 2, 1.4, '#94d460');
      if (d) { R(.4, -13.6, 1.2, 1.2, '#ffe23a'); R(2.4, -13.6, 1.2, 1.2, '#ffe23a'); R(.8, -13.4, .5, .6, '#1a1a1a'); R(2.8, -13.4, .5, .6, '#1a1a1a'); fl(.2, -14.6, 1.6, -14.2, '#2a4a1a', .5); fl(2.2, -14.2, 3.6, -14.6, '#2a4a1a', .5); R(.6, -10.8, 3, .6, '#2a1a1a'); R(1, -10.6, .5, .8, '#ffffff'); R(2.6, -10.6, .5, .8, '#ffffff'); }
      R(3, -8.5, 1.6, 3.5, '#7ac04a');
      const a = atk ? -40 : 30, rad = a * Math.PI / 180, hx = 4.2, hy = -6;
      fl(hx, hy, hx + Math.sin(rad) * 7, hy - Math.cos(rad) * 7, '#7a5030', 1.2); ell(hx + Math.sin(rad) * 7.5, hy - Math.cos(rad) * 7.5, 1.8, 1.8, '#6a4020'); if (d) R(hx + Math.sin(rad) * 7.5 - .5, hy - Math.cos(rad) * 7.5 - 1.4, 1, 1, '#bfbfcf');
    },
    ghost(R, ell, fl, t, e, d) {
      const w = Math.sin(t / 200);
      ell(0, -9, 5.2, 5.2, '#eef2ff'); R(-5.2, -9, 10.4, 7, '#eef2ff');
      for (let i = 0; i < 5; i++) { const x = -5.2 + i * 2.1; R(x, -2, 2.1, 1.5 + ((i + Math.floor(t / 180)) % 2) * 1.2, '#eef2ff'); }
      R(3.2, -12, 1.6, 9, '#c8d0ec'); R(-5, -12, 1.2, 4, '#ffffff');
      fl(-5, -6, -8, -8 + w, '#eef2ff', 1.4); fl(5, -6, 8, -9 - w, '#eef2ff', 1.4);
      if (d) { ell(-1.8, -10, 1, 1.5, '#1a1630'); ell(1.8, -10, 1, 1.5, '#1a1630'); ell(0, -6.6, 1.2, 1.4 + Math.abs(w) * .5, '#1a1630'); R(-2.2, -10.6, .5, .5, '#ffffff'); R(1.4, -10.6, .5, .5, '#ffffff'); }
    },
    spider(R, ell, fl, t, e, d) {
      const f = alt(t, 140);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const by = -5 + i * 1.2, kx = s * (4.5 + i * .6), ky = -8 + i * 1.5 + (i % 2 === f ? -1 : 0), fx = s * (6 + i * .8), fy = -1 + i * .4; fl(s * 1.5, by, kx, ky, '#4a3e5a', .9); fl(kx, ky, fx, fy, '#3a3048', .9); }
      ell(0, -7.5, 3.8, 3.4, '#2a2234'); ell(-.6, -8.4, 2.6, 2, '#463a56'); if (d) { R(-1, -8.5, 2, .6, '#ff2a4a'); R(-.5, -9.2, 1, 2, '#ff2a4a'); }
      ell(2.2, -4.2, 2.2, 1.9, '#2a2234');
      if (d) { R(2.6, -5, .9, .9, '#ff3a3a'); R(3.8, -4.8, .7, .7, '#ff3a3a'); R(2.2, -4, .6, .6, '#ff3a3a'); R(3.4, -3.8, .6, .6, '#ff3a3a'); R(3.6, -3, .5, 1.2, '#e8e8f0'); R(2.6, -3, .5, 1.2, '#e8e8f0'); }
    },
    skeleton(R, ell, fl, t, e, d) {
      const f = e.state === 'enter' || e.state === 'leave' ? alt(t, 170) : 0, jaw = alt(t, 200), atk = e.state === 'fight' && alt(t, 300);
      const bone = '#ece6d6', boneD = '#b8b0a0';
      R(-2.4, -6 - f, 1.2, 6 + f, bone); R(1.2, -6 - (1 - f), 1.2, 6 + (1 - f), bone); R(-3, -.8, 2, .8, bone); R(1, -.8, 2, .8, bone);
      R(-2.8, -7.4, 5.6, 1.6, bone); R(-.4, -13, .8, 6, boneD);
      for (let i = 0; i < 3; i++) { R(-3, -12.6 + i * 1.6, 6, .8, bone); }
      fl(-3, -12.6, -4.6, -8.5 + (atk ? 0 : 1), bone, .9);
      ell(0, -16.4, 3.4, 3, bone); R(-2.4, -14.4, 4.8, 1.2 + jaw * .6, bone);
      if (d) { ell(-1.2, -16.6, .9, 1, DK); ell(1.4, -16.6, .9, 1, DK); R(-1.4, -16.8, .5, .5, '#ff4a3a'); R(1.2, -16.8, .5, .5, '#ff4a3a'); R(-.2, -15.2, .5, .8, DK); for (let i = -2; i <= 2; i++) R(i * .9 - .2, -14 + jaw * .6, .4, .6, DK); R(2, -18.4, .5, 1.5, boneD); }
      const a = atk ? -50 : 40, rad = a * Math.PI / 180, hx = 4, hy = -10;
      fl(3, -12.6, hx, hy, bone, .9); fl(hx, hy, hx + Math.sin(rad) * 8, hy - Math.cos(rad) * 8, '#8a7a6a', 1.1); if (d) fl(hx + Math.sin(rad) * 1, hy - Math.cos(rad) * 1, hx + Math.sin(rad) * 8, hy - Math.cos(rad) * 8, '#b8a090', .5); fl(hx - Math.cos(rad) * 1.6, hy - Math.sin(rad) * 1.6, hx + Math.cos(rad) * 1.6, hy + Math.sin(rad) * 1.6, '#6a4a2a', .8);
    },
    imp(R, ell, fl, t, e, d) {
      const f = alt(t, 100), atk = e.state === 'fight' && alt(t, 280);
      for (const s of [-1, 1]) { const up = f ? -2.5 : 1; fl(s * 1.5, -9, s * 6, -12 + up, '#5a1a3a', 1); fl(s * 6, -12 + up, s * 7, -7 + up * .4, '#5a1a3a', 1); fl(s * 1.5, -7.5, s * 6.5, -8 + up * .6, '#8a2a5a', 1.6); }
      ell(0, -7, 2.8, 3.2, '#c83a5a'); ell(0, -11.2, 3, 2.8, '#d84a6a'); R(-1.4, -6, 2.8, 2, '#e8708a');
      fl(-1.8, -13, -3, -15.5, '#2a1a1a', .8); fl(1.8, -13, 3, -15.5, '#2a1a1a', .8);
      fl(-1, -3.6, -1.4, -1.4, '#c83a5a', .9); fl(1, -3.6, 1.4, -1.4, '#c83a5a', .9);
      if (d) { R(-1.6, -11.8, 1.1, 1, '#ffe23a'); R(.6, -11.8, 1.1, 1, '#ffe23a'); R(-1.2, -11.6, .5, .6, DK); R(1, -11.6, .5, .6, DK); fl(-1.2, -10, 1.2, -9.6, DK, .5); R(.8, -9.6, .6, .8, '#ffffff'); for (let i = 0; i < 6; i++) R(-2.4 - i * .7, -5 + Math.sin(i + t / 200) * .8, .6, .6, '#c83a5a'); R(-6.6, -6, 1.2, 1.2, '#c83a5a'); }
      const a = atk ? 70 : 20, rad = a * Math.PI / 180; fl(2.4, -7, 2.4 + Math.sin(rad) * 8, -7 - Math.cos(rad) * 8, '#5a4a3a', .8); const tx = 2.4 + Math.sin(rad) * 8, ty = -7 - Math.cos(rad) * 8; fl(tx - Math.cos(rad) * 1.6, ty - Math.sin(rad) * 1.6, tx + Math.cos(rad) * 1.6, ty + Math.sin(rad) * 1.6, '#c8c8d8', .7); for (const s of [-1, 0, 1]) fl(tx + Math.cos(rad) * 1.6 * s, ty + Math.sin(rad) * 1.6 * s, tx + Math.cos(rad) * 1.6 * s + Math.sin(rad) * 1.8, ty + Math.sin(rad) * 1.6 * s - Math.cos(rad) * 1.8, '#c8c8d8', .6);
    },
    mimic(R, ell, fl, t, e, d) {
      const hop = e.state === 'enter' || e.state === 'leave' ? Math.abs(Math.sin(t / 150)) * 2.5 : 0, open = e.state === 'fight' || e.state === 'scare' ? 1 + Math.abs(Math.sin(t / 160)) * 2 : .8 + alt(t, 600) * .6;
      const y = -hop;
      R(-6, y - 6, 12, 6, '#8a5a2e'); R(-6, y - 6, 12, 1, '#b07a44'); R(-6, y - 1.5, 12, 1.5, '#6a3a1a'); for (const x of [-6, 5]) R(x, y - 6, 1, 6, '#e0b84a'); R(-1, y - 5, 2, 2, '#e0b84a');
      R(-6, y - 6 - open, 12, open, '#3a0a12'); if (d) { for (let i = -5; i < 6; i += 2) { R(i, y - 6 - open, 1, 1, '#ffffff'); R(i + 1, y - 6.8, 1, .8, '#ffffff'); } R(-3, y - 6.5 - open * .3, 6, .8, '#d8405a'); }
      R(-6.5, y - 10.5 - open, 13, 4.5, '#8a5a2e'); R(-6.5, y - 10.5 - open, 13, 1, '#b07a44'); for (const x of [-6.5, 5.5]) R(x, y - 10.5 - open, 1, 4.5, '#e0b84a'); R(-6.5, y - 7 - open, 13, 1, '#e0b84a');
      if (d) { R(-3, y - 9.5 - open, 1.4, 1.4, '#ffe23a'); R(1.6, y - 9.5 - open, 1.4, 1.4, '#ffe23a'); R(-2.6, y - 9.2 - open, .6, .8, DK); R(2, y - 9.2 - open, .6, .8, DK); for (let i = 0; i < 3; i++) R(4 - i, y - 3 + i * .7 + Math.sin(t / 180) * .5, .8, .8, '#d8405a'); }
    },
    dragonling(R, ell, fl, t, e, d) {
      const f = alt(t, 130), sc = '#d84a3a', scL = '#f07a5a', scD = '#9a2a2a', belly = '#ffd08a';
      for (let i = 0; i < 7; i++) R(-4 - i * 1.1, -6 + Math.sin(i * .6 + t / 200) * 1 + i * .5, 1.4, 1.4, i > 4 ? scD : sc); R(-12, -3.4, 1.8, 1.8, '#ffb347');
      const up = f ? -4 : 1; fl(-1, -10, -4, -15 + up, scD, 1); fl(-4, -15 + up, -9, -11 + up * .5, scD, 1); fl(-1, -9.5, -8.5, -10.5 + up * .5, '#e8a04a', 1.8); fl(-1, -8.5, -6, -7 + up * .3, '#e8a04a', 1.4);
      ell(0, -7, 4, 3.4, sc); ell(.6, -6.2, 2.6, 2, belly); ell(-.8, -8.2, 2.6, 1.2, scL);
      R(-2, -4, 1.4, 3, scD); R(1.6, -4, 1.4, 3, scD);
      ell(4.4, -11, 2.8, 2.4, sc); R(5.8, -11, 3, 2, sc); R(5.8, -9.4, 3, .8, belly); R(-1, -11.4, 1.4, 1.2, scD);
      fl(3.4, -13, 2, -15.4, '#f4ead0', .8); fl(5, -13.2, 4.6, -15.6, '#f4ead0', .8);
      for (let i = 0; i < 4; i++) R(-2 + i * 1.4, -10.4 + i * .1, .8, .8, '#ffb347');
      if (d) { R(5, -12, 1.2, 1.2, '#ffe23a'); R(5.5, -11.8, .5, .8, DK); R(8.2, -10.6, .5, .5, DK); R(7, -9.2, .5, .6, '#ffffff'); }
    }
  };

  /* ---------- badges ---------- */
  if (W.BADGES) {
    const has = id => W.BADGES.some(b => b.id === id), M = G => (G.totals && G.totals.monsters) || 0, kinds = G => ((G.totals && G.totals.monsterKinds) || []).length;
    const add = (tier, id, e, n, d, k) => { if (!has(id)) W.BADGES.push({ cat: 'world', tier, id, e, n, d, t: G => M(G) >= k, p: G => [Math.min(M(G), k), k], secret: false }); };
    add(1, 'mon1', '🗡️', 'Monster Smasher', 'Beat your first wandering monster.', 1);
    add(2, 'mon25', '🏹', 'Monster Hunter', 'Beat 25 wandering monsters.', 25);
    add(3, 'mon100', '🐲', 'Exterminator', 'Beat 100 wandering monsters.', 100);
    if (!has('bestiary')) W.BADGES.push({ cat: 'world', tier: 2, id: 'bestiary', e: '📖', n: 'Bestiary', d: 'Beat every kind of monster at least once.', t: G => kinds(G) >= Object.keys(KINDS).length, p: G => [kinds(G), Object.keys(KINDS).length], secret: false });
    if (!has('bonker')) W.BADGES.push({ cat: 'secret', tier: 1, id: 'bonker', e: '🔨', n: 'Helping Hand', d: 'Finish off 10 monsters with your own bonks.', t: G => ((G.totals && G.totals.bonkWins) || 0) >= 10, secret: true });
  }
})();
