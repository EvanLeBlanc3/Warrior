/* Warrior — 5-life.js
   Little accidents, visitors, extra badges and How to Play.
   Contains, in load order: ailments.js, visitors.js, extras.js, help.js.
   Each section starts with a ===== FILE: name.js ===== marker so things are easy to find.
   One section failing no longer stops the rest of this file. */
'use strict';

/* ===================================== FILE: ailments.js ===================================== */
try {
/* Warrior — little accidents (v4.7)
   Every so often your Warrior has a small mishap: a stubbed toe, poison ivy, a bug bite, a bee sting, a splinter…
   Each one takes some Health, changes how they look AND how they move (limping, scratching, holding a hand,
   clutching their tummy, sneezing, wobbling) and slowly drains a little Health until you tap HEAL.
   Some only happen in the right place or weather (jellyfish at the beach, cactus prickles in the desert, sniffles in the cold).
   Loads after anim.js and the other add-ons. */
(function () {
  'use strict';
  if (!window.W || !W.Anim || !W.Game) return;
  const A = W.Anim, GY = () => W.GROUND_Y, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const sceneId = () => { try { return W.landscapeFor(W.G); } catch (e) { return ''; } };
  const envNow = () => { try { return W.getEnv(W.G); } catch (e) { return {}; } };

  /* ---------- the accidents ---------- */
  const AIL = {
    toe: { name: 'Stubbed Toe', e: '🦶', dmg: 4, anim: 'limp', how: ['stubbed a toe on a rock', 'kicked a tree root by accident', 'dropped a pebble right on their toe'], say: ['OW OW OW my toe!', 'Who put that rock there?!', 'Hopping… hopping… ouch.'] },
    ankle: { name: 'Twisted Ankle', e: '🩼', dmg: 7, anim: 'limp', heavy: true, how: ['twisted an ankle stepping in a hole', 'rolled an ankle doing a fancy spin', 'landed a jump wrong'], say: ['My ankle went sideways!', 'Ow… I can still walk. Sort of.', 'That was not a cool landing.'] },
    ivy: { name: 'Poison Ivy', e: '🌿', dmg: 5, anim: 'scratch', ok: E => !E.snow, how: ['walked through a patch of poison ivy', 'used the wrong leaf as a napkin', 'hugged a very itchy bush'], say: ['Itchy itchy ITCHY!', 'Do not scratch. Do not scratch. *scratches*', 'Leaves of three… I forgot!'] },
    bug: { name: 'Bug Bite', e: '🦟', dmg: 3, anim: 'scratch', ok: E => !E.cold && !E.snow, how: ['got bitten by a sneaky mosquito', 'was nibbled by a tiny bug', 'met a very hungry mosquito'], say: ['A bug BIT me!', 'Buzz off, mosquito!', 'Why is it always my elbow?'] },
    bee: { name: 'Bee Sting', e: '🐝', dmg: 5, anim: 'wince', ok: E => !E.cold && !E.snow && !E.night, how: ['got stung by a grumpy bee', 'sniffed a flower that had a bee in it', 'tried to pet a bee'], say: ['A BEE! On my FACE!', 'My nose is puffy now…', 'I just wanted to smell the flower!'] },
    splinter: { name: 'Splinter', e: '🪵', dmg: 3, anim: 'hand', how: ['got a splinter from an old fence', 'grabbed a rough branch', 'picked up a splintery stick'], say: ['Tiny wood, BIG pain.', 'There is a tree in my hand.', 'Ow! Splinter!'] },
    bump: { name: 'Bonked Head', e: '🤕', dmg: 6, anim: 'dizzy', how: ['bonked their head on a low branch', 'walked right into a sign', 'stood up under a rock ledge'], say: ['Ow… seeing stars…', 'Who moved that branch?', 'My head goes BONK.'] },
    sunburn: { name: 'Sunburn', e: '☀️', dmg: 4, anim: 'wince', ok: E => E.hot || (E.kind === 'clear' && !E.night && !E.cold), how: ['forgot the sunscreen', 'napped in the sun too long', 'got toasty in the sunshine'], say: ['I am a lobster now.', 'Too much sun!', 'My face is spicy.'] },
    tummy: { name: 'Tummy Ache', e: '🤢', dmg: 5, anim: 'tummy', how: ['ate a suspicious berry', 'ate dessert way too fast', 'tried a mystery mushroom'], say: ['My belly is grumbling…', 'Bad berry. BAD.', 'Never eating that again.'] },
    sniffles: { name: 'Sniffles', e: '🤧', dmg: 3, anim: 'sniffle', ok: E => E.cold || E.snow || E.kind === 'rain' || E.kind === 'storm', how: ['caught the sniffles', 'got chilly and drippy', 'started sneezing in the cold'], say: ['Ah… ah… ACHOO!', '*sniff* I am fine. *sniff*', 'My nose is a faucet.'] },
    knee: { name: 'Scraped Knee', e: '🩹', dmg: 4, anim: 'limp', how: ['tripped and scraped a knee', 'slid into home base a bit too hard', 'fell off a log'], say: ['My knee!', 'I meant to do that.', 'Scraped… but brave!'] },
    cactus: { name: 'Cactus Prickles', e: '🌵', dmg: 5, anim: 'wince', ok: (E, s) => ['desert', 'canyon5'].includes(s), how: ['backed into a cactus', 'sat on a cactus by mistake', 'hugged the wrong plant'], say: ['Prickles! Everywhere!', 'Why are plants pointy here?!', 'Ow ow ow ow.'] },
    jelly: { name: 'Jellyfish Sting', e: '🪼', dmg: 6, anim: 'limp', ok: (E, s) => ['beach', 'cove4', 'isle6'].includes(s) && !E.snow, how: ['got stung by a jellyfish while wading', 'stepped on a jellyfish'], say: ['A jellyfish got me!', 'Stingy wiggly thing!', 'The ocean bit me!'] },
    burn: { name: 'Burnt Fingers', e: '🔥', dmg: 4, anim: 'hand', how: ['touched something hot', 'grabbed a toasty marshmallow stick', 'poked a campfire'], say: ['Hot hot HOT!', '*blows on fingers*', 'Lesson learned: fire is hot.'] }
  };
  W.AILMENTS = AIL;

  /* ---------- starting and healing ---------- */
  let lastCheck = 0, lastDrain = 0, prevX = null;
  function start(id, quiet) {
    const G = W.G, a = AIL[id]; if (!G || !a || G.ailment) return false;
    G.ailment = { id, t: Date.now(), prevInj: !!G.injured };
    G.injured = true;
    G.stats.health = Math.max(1, G.stats.health - a.dmg);
    W.Game.applyFx({ happiness: -3, fun: -2 }, 1, false);
    const T = G.totals; T.ailments = (T.ailments || 0) + 1;
    const day = new Date().toDateString(); if (T.ailDay !== day) { T.ailDay = day; T.ailToday = 0; } T.ailToday = (T.ailToday || 0) + 1;
    T.ailKinds = T.ailKinds || []; if (!T.ailKinds.includes(id)) T.ailKinds.push(id);
    W.Game.log('bad', `${a.e} ${G.name} ${pick(a.how)}: ${a.name}! (-${a.dmg} Health) Tap Heal to fix it.`);
    if (!quiet) {
      W.bus.emit('say', pick(a.say)); A.lastSay = performance.now();
      if (W.audio) W.audio.play('hurt');
      try { W.UI.toast(`${a.e} Ouch! ${G.name} has a ${a.name.toLowerCase()}. Tap Heal to fix it.`, 3800); } catch (e) { }
      A.force(a.anim === 'dizzy' ? 'scared' : 'sad', 1600);
    }
    if (W.UI && W.UI.hud) W.UI.hud(); W.Game.save();
    return true;
  }
  W.startAilment = start;
  function healed() {
    const G = W.G, a = AIL[G.ailment.id];
    G.ailment = null; G.ailHealedAt = Date.now();
    G.totals.ailHealed = (G.totals.ailHealed || 0) + 1;
    if (a) { W.Game.log('care', `💚 ${G.name}'s ${a.name.toLowerCase()} is all better!`); setTimeout(() => { W.bus.emit('say', pick(['All better! Thank you!', 'Good as new!', 'That feels SO much better.', 'Ahh, relief!'])); }, 600); }
    if (W.Game.checkBadges) W.Game.checkBadges(); W.Game.save();
  }

  /* ---------- Animation: hide the generic "injured" look (bandaged head, limp for everything)
     and use the ailment's own look and movement instead ---------- */
  const alt = (t, ms) => Math.floor(t / ms) % 2;
  const upd0 = A.update;
  A.update = function (now, G, env) {
    const ail = G && G.ailment;
    if (ail && !G.injured) { healed(); return upd0.apply(this, arguments); }
    if (!ail) return upd0.apply(this, arguments);
    const x0 = A.x; G.injured = !!ail.prevInj;
    let r;
    try { r = upd0.apply(this, arguments); } finally { if (G.injured) ail.prevInj = true; G.injured = true; }
    if (G.sleeping || G.ko) return r;
    const a = AIL[ail.id]; if (!a) return r;
    const P = A.pose || {}, t = now;
    const busy = (W.Enemies && W.Enemies.cur && W.Enemies.cur.state === 'fight') || A.act === 'music' || (W.Visitors && W.Visitors.cur);
    switch (a.anim) {
      case 'limp':
        if (A.x !== x0) { A.x = x0 + (A.x - x0) * (a.heavy ? .35 : .5); P.bob = alt(t, 260) ? -1 : 1; P.headDy = alt(t, 260) ? 1 : 0; P.legs = alt(t, 260) ? 1 : 0; }
        if (alt(t, 1600) && Math.sin(t / 300) > .7) { P.eyes = 'sad'; P.mouth = 'wavy'; }
        break;
      case 'scratch':
        if (!busy && (t % 3200) < 1100) { P.armF = alt(t, 110) ? 3 : 4; P.mouth = 'wavy'; P.eyes = alt(t, 220) ? 'closed' : 'sad'; }
        break;
      case 'hand':
        if (!busy && (t % 3600) < 1400) { P.armF = 5; P.mouth = 'o'; P.eyes = 'sad'; P.weapon = false; }
        break;
      case 'tummy':
        if (!busy) { P.armF = 4; P.armB = 4; P.headDy = 1; if ((t % 2800) < 900) { P.mouth = 'wavy'; P.eyes = 'closed'; } }
        break;
      case 'dizzy':
        A.dx = (A.dx || 0) + Math.sin(t / 260) * .8; if ((t % 4000) < 1200) P.eyes = 'dizzy';
        break;
      case 'sniffle':
        if ((t % 5200) < 300) { P.eyes = 'closed'; P.mouth = 'open'; if (!A._sneezed) { A._sneezed = true; try { W.Particles.burst('puff', A.anc.headX + A.dir * 6, A.anc.mouthY, 4, { speed: 12, g: 0, life: 500 }); } catch (e) { } } } else A._sneezed = false;
        break;
      case 'wince':
        if ((t % 3000) < 500) { P.eyes = 'closed'; P.mouth = 'frown'; }
        break;
    }
    A.pose = P;
    return r;
  };
  const dw0 = W.drawWarrior;
  W.drawWarrior = function (ctx, dna, o) {
    const G = W.G;
    if (G && G.ailment && o && o.injured && !G.ailment.prevInj && W.Anim && (o.pose === W.Anim.pose)) o = Object.assign({}, o, { injured: false });
    return dw0.call(this, ctx, dna, o);
  };

  /* ---------- the look: drawn on top of the Warrior ---------- */
  let drawing = false;
  const rend0 = A.render;
  A.render = function () { drawing = true; try { return rend0.apply(this, arguments); } finally { drawing = false; } };
  const front0 = W.drawSceneFront;
  W.drawSceneFront = function (ctx, env, t) {
    try { if (drawing && W.G && W.G.ailment && !W.G.sleeping && !W.G.ko && A.anc) paintAilment(ctx, W.G.ailment.id, t); } catch (e) { console.error(e); }
    return front0.apply(this, arguments);
  };
  function paintAilment(ctx, id, t) {
    const a = A.anc, d = A.dir || 1, hx = a.headX, hw = a.hw || 12, top = a.headY, mouth = a.mouthY, eye = mouth - 3, feet = GY() + (A.dy || 0), body = a.bodyTop;
    const fx = (dx) => hx + d * dx;
    ctx.save(); ctx.scale(2, 2);
    const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, w, h); };
    const throb = .5 + .5 * Math.sin(t / 180);
    switch (id) {
      case 'toe': { const x = fx(3); ctx.globalAlpha = .9; R(x - 1, feet - 1.5, 2.5, 1.5, '#ff3a4a'); ctx.globalAlpha = throb; R(x - 2.5, feet - 4, .5, 1.5, '#ff6a7a'); R(x + 2.5, feet - 4, .5, 1.5, '#ff6a7a'); R(x, feet - 5, .5, 1.5, '#ff6a7a'); break; }
      case 'ankle': { const x = fx(2); R(x - 2, feet - 3.5, 4, 2.5, '#f4f0e8'); R(x - 2, feet - 2.5, 4, .5, '#d8d0c0'); R(x - 2, feet - 3.5, 4, .5, '#ffffff'); break; }
      case 'knee': { const x = fx(1.5); R(x - 1.5, feet - 4, 3, 1.5, '#f0c890'); R(x - .5, feet - 4, 1, 1.5, '#e0a870'); break; }
      case 'jelly': { const x = fx(1); ctx.globalAlpha = .9; for (let k = 0; k < 4; k++) R(x - 2 + k, feet - 5 + (k % 2), .5, 2.5, '#ff4a6a'); break; }
      case 'ivy': { ctx.globalAlpha = .85; [[-3, 1], [2, 2], [-1, 4], [3, -1], [-4, 3]].forEach(p => R(fx(p[0]), eye + p[1], 1, 1, '#ff5a7a')); [[hw / 2 + 1, 6], [hw / 2 + 1.5, 8], [-hw / 2 - 1, 7]].forEach(p => R(fx(p[0]), body + p[1] - 4, 1, 1, '#ff5a7a')); ctx.globalAlpha = throb * .6; R(fx(-hw / 2 - 2), eye - 2, .5, 1.5, '#ffd84a'); R(fx(hw / 2 + 2), eye - 1, .5, 1.5, '#ffd84a'); break; }
      case 'bug': { R(fx(hw / 2 - 2), eye + 2, 1.5, 1.5, '#ff4a5a'); R(fx(hw / 2 - 2) + .5, eye + 2, .5, .5, '#ffb0b8'); const ang = t / 160, bx = hx + Math.cos(ang) * (hw * .8), by = top - 2 + Math.sin(ang * 1.7) * 3; R(bx, by, 1, .5, '#2a2a34'); ctx.globalAlpha = .7; R(bx - .5, by - .5, .5, .5, '#e8f0ff'); R(bx + 1, by - .5, .5, .5, '#e8f0ff'); break; }
      case 'bee': { ctx.globalAlpha = .9; ctx.fillStyle = '#ff6a6a'; ctx.beginPath(); ctx.ellipse(fx(hw / 2 - 1.5), eye + 2.5, 2 + throb * .4, 1.6 + throb * .3, 0, 0, 6.3); ctx.fill(); R(fx(hw / 2 - 1.5) - .25, eye + 2, .5, .5, '#1a1a1a'); break; }
      case 'splinter': case 'burn': { const x = fx(hw / 2 + 1.5), y = body + 4; R(x - 1, y, 2, 1.5, id === 'burn' ? '#ff5a2a' : '#ff4a5a'); ctx.globalAlpha = throb; R(x - 2, y - 2, .5, 1, '#ffd84a'); R(x + 1.5, y - 2, .5, 1, '#ffd84a'); if (id === 'burn') { ctx.globalAlpha = .5; for (let k = 0; k < 3; k++) { const ph = ((t / 900) + k / 3) % 1; R(x + Math.sin(ph * 6) * .8, y - 2 - ph * 6, 1, 1, '#c8c8d0'); } } break; }
      case 'bump': { const x = fx(-1); ctx.fillStyle = '#ff8a9a'; ctx.beginPath(); ctx.ellipse(x, top - .5, 2.2, 1.6, 0, Math.PI, 0); ctx.fill(); R(x - .5, top - 1.5, 1, .5, '#ffd0d8'); for (let k = 0; k < 3; k++) { const ang = t / 240 + k * 2.1, sx = hx + Math.cos(ang) * (hw * .6), sy = top - 3 + Math.sin(ang) * 1.5; ctx.globalAlpha = 1; R(sx - .5, sy, 1.5, .5, '#ffd84a'); R(sx, sy - .5, .5, 1.5, '#ffd84a'); } break; }
      case 'sunburn': { ctx.globalAlpha = .35; ctx.fillStyle = '#ff4a3a'; ctx.beginPath(); ctx.ellipse(hx, (top + mouth) / 2 + 1, hw / 2 - .5, (mouth - top) / 2 + .5, 0, 0, 6.3); ctx.fill(); ctx.globalAlpha = .8; R(fx(-2), eye + 2, 1.5, .5, '#ff6a5a'); R(fx(2), eye + 2, 1.5, .5, '#ff6a5a'); break; }
      case 'tummy': { ctx.globalAlpha = .3; ctx.fillStyle = '#7ad84a'; ctx.beginPath(); ctx.ellipse(hx, (top + mouth) / 2 + 1, hw / 2 - .5, (mouth - top) / 2 + .5, 0, 0, 6.3); ctx.fill(); ctx.globalAlpha = .8; const ang = t / 300; for (let k = 0; k < 6; k++) R(fx(-hw / 2 - 2) + Math.cos(ang + k) * k * .35, top - 2 + Math.sin(ang + k) * k * .35, .5, .5, '#9ae06a'); break; }
      case 'sniffles': { R(fx(hw / 2 - 1), eye + 2, 1.5, 1, '#ff6a7a'); const ph = (t % 2200) / 2200; ctx.globalAlpha = .85; R(fx(hw / 2 - .5), eye + 3 + ph * 3, .5, 1, '#bfe6ff'); break; }
      case 'cactus': { for (let k = 0; k < 5; k++) { const x = fx(-2 + k), y = feet - 6 + (k % 2) * 2; R(x, y, .5, 1.5, '#4a8a2a'); R(x - .5, y, 1.5, .5, '#e8e0c0'); } break; }
    }
    ctx.restore();
  }

  /* ---------- random chance (checks every 30 s on the home screen) ---------- */
  function homeVisible() { const h = document.getElementById('v-home'), ov = document.getElementById('overlay-root'), sh = document.getElementById('sheet-root'); return h && h.classList.contains('active') && !document.hidden && !(ov && ov.childElementCount) && !(sh && sh.childElementCount); }
  setInterval(() => {
    const G = W.G; if (!G || G.stage !== 'alive' || G.needsName) return;
    const now = Date.now();
    if (G.ailment) {
      if (G.injured === false) { healed(); return; }
      if (!G.sleeping && !G.ko && now - Math.max(G.ailment.t, lastDrain) > 10 * 60e3) { lastDrain = now; if (G.stats.health > 5) { G.stats.health -= 1; if (W.UI && W.UI.hud) W.UI.hud(); } }
      return;
    }
    if (!homeVisible() || G.sleeping || G.ko || (W.Enemies && W.Enemies.cur) || (W.Visitors && W.Visitors.cur) || A.act === 'music') return;
    if (now - (G.ailHealedAt || 0) < 20 * 60e3) return;
    if (Math.random() > 1 / 50) return;               /* about once every 25 minutes of time on the home screen */
    const E = envNow(), sc = sceneId(), ids = Object.keys(AIL).filter(id => { const a = AIL[id]; try { return !a.ok || a.ok(E, sc); } catch (e) { return false; } });
    if (ids.length) start(pick(ids));
  }, 30e3);

  /* ---------- badges ---------- */
  if (W.BADGES) {
    const has = id => W.BADGES.some(b => b.id === id), T = G => G.totals || {};
    const add = (b) => { if (!has(b.id)) W.BADGES.push(Object.assign({ secret: false }, b)); };
    add({ cat: 'care', tier: 1, id: 'patchup', e: '🩹', n: 'Patched Up', d: 'Heal your Warrior after an accident.', t: G => (T(G).ailHealed || 0) >= 1 });
    add({ cat: 'care', tier: 2, id: 'medic10', e: '⛑️', n: 'Field Medic', d: 'Heal 10 accidents.', t: G => (T(G).ailHealed || 0) >= 10, p: G => [Math.min(T(G).ailHealed || 0, 10), 10] });
    add({ cat: 'care', tier: 3, id: 'medic50', e: '🏥', n: 'Head Healer', d: 'Heal 50 accidents.', t: G => (T(G).ailHealed || 0) >= 50, p: G => [Math.min(T(G).ailHealed || 0, 50), 50] });
    add({ cat: 'world', tier: 2, id: 'clumsy', e: '🤸', n: 'Professional Klutz', d: 'Have 8 different kinds of accidents.', t: G => (T(G).ailKinds || []).length >= 8, p: G => [Math.min((T(G).ailKinds || []).length, 8), 8] });
    add({ cat: 'secret', tier: 1, id: 'badday', e: '🫠', n: 'One of Those Days', d: 'Have 3 accidents in a single day.', secret: true, t: G => T(G).ailDay === new Date().toDateString() && (T(G).ailToday || 0) >= 3 });
  }
})();
} catch (e) { console.error("Warrior: ailments.js failed to start", e); }

/* ===================================== FILE: visitors.js ===================================== */
try {
/* Warrior — passing visitors (v5.1: more conversations, life stages, spooky talk; v5.0: quicker replies, drawn ♀/♂ name icons)
   (v4.8)
   Villagers and warriors of every race wander by, hang out with your Warrior, then walk off.
   Every visitor looks different (random race, gender, age, hair, armor, colors).
   v4.8:
     • Speech bubbles are real text (sharp, same font as your Warrior's), visitors get their own color,
       and the two bubbles never overlap: they slide apart, or stack if there isn't room.
     • Much more variety: 34 kinds of activities (riddles, stories, rock-paper-scissors, arm wrestling,
       races, juggling, catch, snacks, stargazing, fortunes, photos, magic tricks and more), role-specific
       chatter, and lines that react to the weather, time of day and your Warrior.
     • Settings > Visitors > Visit length: Short, Normal, Long or Extra long.
     • If a monster shows up during a visit (still completely random), the visitor stays and helps.
       Warriors fight with their weapon; villagers and kids throw whatever they're carrying.
       Either of them can finish the monster off.
     • "Invite someone now" no longer makes the Settings page jump.
   Settings > Visitors sets how often they come. Loads after anim.js, enemies files and layout.js. */
(function () {
  'use strict';
  if (!window.W || !W.Anim || !W.Game) return;
  const A = W.Anim, GY = () => W.GROUND_Y, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), $ = id => document.getElementById(id);
  const V = W.Visitors = { cur: null, nextAt: 0, soon: false };

  W.VISIT_FREQ = [
    { id: 'off', name: 'Never', gap: 0 },
    { id: 'rarely', name: 'Rarely', gap: 15 * 60e3, hint: 'about every 15 minutes' },
    { id: 'sometimes', name: 'Sometimes', gap: 6 * 60e3, hint: 'about every 6 minutes' },
    { id: 'often', name: 'Often', gap: 2.5 * 60e3, hint: 'every couple of minutes' },
    { id: 'constantly', name: 'Constantly', gap: 50e3, hint: 'about every minute' }
  ];
  W.VISIT_LEN = [
    { id: 'short', name: 'Short', sec: 16, max: 1, hint: 'about 20 seconds' },
    { id: 'normal', name: 'Normal', sec: 28, max: 3, hint: 'about 30 seconds' },
    { id: 'long', name: 'Long', sec: 44, max: 5, hint: 'about 45 seconds' },
    { id: 'extra', name: 'Extra long', sec: 70, max: 8, hint: 'about a minute' }
  ];
  const ROLES = [
    { n: 'baker', e: '🥖', item: 'baguette', gift: 'a warm loaf of bread' }, { n: 'farmer', e: '🌾', item: 'turnip', gift: 'a crunchy apple' },
    { n: 'merchant', e: '💰', item: 'coin purse', gift: 'a shiny trinket' }, { n: 'bard', e: '🎻', item: 'songbook', gift: 'a new song, written just for you' },
    { n: 'fisher', e: '🎣', item: 'fish', gift: 'a fresh fish' }, { n: 'blacksmith', e: '⚒️', item: 'hammer', gift: 'a lucky horseshoe' },
    { n: 'healer', e: '🌿', item: 'herb pouch', gift: 'a pouch of healing herbs' }, { n: 'scholar', e: '📚', item: 'big book', gift: 'a book of tales' },
    { n: 'traveler', e: '🎒', item: 'walking stick', gift: 'a seashell from far away' }, { n: 'gardener', e: '🌻', item: 'watering can', gift: 'a sunflower' },
    { n: 'mail carrier', e: '✉️', item: 'parcel', gift: 'a postcard' }, { n: 'kid', e: '🪁', item: 'pebble', gift: 'a cool rock', kid: true }
  ];
  const NAMES = ['Pip', 'Bramble', 'Odo', 'Mira', 'Tobias', 'Fern', 'Grizzle', 'Lark', 'Juniper', 'Hollis', 'Quill', 'Rosie', 'Thane', 'Wren', 'Bolt', 'Clover', 'Dax', 'Ember', 'Fizz', 'Gus', 'Hazel', 'Ivo', 'Jasper', 'Kip', 'Lulu', 'Mungo', 'Nell', 'Ozzie', 'Pebble', 'Ragna', 'Sprout', 'Tilda', 'Ulf', 'Vera', 'Wally', 'Yara', 'Zed', 'Barnaby', 'Cosmo', 'Daisy', 'Elric', 'Fable', 'Gwen', 'Hob', 'Iris', 'Jinx', 'Kestrel', 'Moss', 'Nimbus', 'Opal', 'Percy', 'Rook', 'Saffron', 'Tumble', 'Willa'];
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));

  /* =================== WHAT THEY SAY =================== */
  const L = {
    hi: ["Well hello there!", "Oh! A fellow adventurer!", "Hey you! Nice day, huh?", "Greetings, friend!", "Ho there, traveler!", "Oh hi! Didn't see you there.", "Yo! What's up?", "Good {time}!", "Psst! Hey!", "Fancy meeting you here!", "Ahoy!", "Howdy, partner!", "Hiya, {me}! Remember me? No? Hi anyway!", "Oh good, a friendly face!", "Mind if I rest here a bit?", "Hello hello hello!"],
    hiBack: ["Hi! I'm {me}!", "Hey there, {them}!", "Oh, hello! Welcome!", "Hiya! Nice to meet you!", "Greetings! I am {me} the brave!", "Hello, friend!", "Hey! Love your {vthing}!", "Ahoy to you too!", "Well met!", "Pull up a rock and sit!", "A visitor! Yay!"],
    hiBackSad: ["Oh… hi. Sorry, rough day.", "Hey. I could use some company.", "Hi… glad you came by."],
    bye: ["Well, I'd better be off!", "See you around!", "Gotta go, take care!", "Bye now!", "Until next time, friend!", "Off I go! Adventure awaits!", "Stay safe out there!", "Catch you later!", "This was fun! Bye!", "I'll tell everyone about you!", "My feet are itching to travel. Farewell!"],
    byeBack: ["Bye! Come back soon!", "See ya!", "Take care, {them}!", "Safe travels!", "Bye bye!", "Don't be a stranger!", "Visit again sometime!", "Bring snacks next time!"],
    filler: ["So, anyway…", "Oh! Also…", "Hey, guess what?", "Ooh, that reminds me…", "Wanna know something?", "Okay, okay, one more thing!"]
  };

  /* =================== v5.1: MORE TALK, LIFE STAGES, SPOOKY STUFF =================== */
  /* the Warrior's life stage changes how visitors greet them and how the Warrior answers */
  const stageOf = G => { const a = (G && G.age) || 0; return a < 4 ? 'baby' : a < 12 ? 'kid' : a < 25 ? 'teen' : a < 60 ? 'adult' : 'elder'; };
  W.lifeStage = stageOf;
  const HI_TO = {
    baby: ["Well, look who just hatched!", "Hello there, young one!", "A brand-new warrior! Welcome to the world!", "You must be new around here.", "Hello, little hero!"],
    kid: ["Hey, kiddo! Practicing your sword moves?", "Hi there, young adventurer!", "Look how big you're getting!", "Hey squirt! Wanna hear something cool?"],
    teen: ["Hey! You're turning into a real warrior.", "Oh, it's you! Getting tall, huh?", "Yo! Heard you've been training hard.", "Hey there, rising star!"],
    adult: ["Greetings, warrior. Your reputation precedes you.", "Ah, the hero of these parts!", "Good to see a seasoned fighter around here.", "Hail, champion!"],
    elder: ["Greetings, honored elder.", "Ah, the legend himself! Or herself!", "Wise one, may I sit with you a while?", "Grandmaster! It's an honor."]
  };
  const HIBACK_BY = {
    baby: ["Hi! I'm {me}! I'm new!", "Hello! Are you a friend?", "Hi! I just learned to walk!", "A visitor! Hello!", "Hi! Everything here is so exciting!"],
    kid: ["Hi! Wanna see my sword?", "Hey! I'm gonna be the best warrior ever!", "Hi! Are you here to play?", "Hiya! I lost a tooth today!"],
    teen: ["Oh, uh, hey. What's up?", "Sup. Nice day for it.", "Hey! Don't tell anyone, but I'm kinda bored.", "Oh hey! Perfect timing!"],
    adult: ["Well met, friend. What news?", "Welcome, traveler. Rest your feet.", "Ah, good to see a friendly face.", "Greetings! The road treat you well?"],
    elder: ["Ah, a visitor. Sit, sit. My knees thank you.", "Welcome, young one. Mind the cane.", "Hello, dear. Back in my day, nobody visited.", "Mm? Oh! Company! Wonderful."]
  };
  const BYEBACK_BY = {
    baby: ["Bye! Come back soon!", "Wait, already? Okay, bye!", "Bye! I'll be bigger next time!", "Visit again, okay?"],
    kid: ["Bye! Next time bring a dragon!", "See ya! I'll be stronger next time!", "Bye! Don't forget me!"],
    teen: ["Later!", "Catch you around.", "Peace out!", "Yeah, see ya. That was actually fun."],
    adult: ["Safe roads, friend.", "May your travels be kind.", "Until we meet again.", "Take care out there."],
    elder: ["Go gently, child.", "Visit an old warrior again soon.", "Off you go. And wear a scarf!", "Farewell. Mind the potholes; they've grown."]
  };
  /* life-stage chats: [visitor line, Warrior answer] */
  const LIFE_TALK = {
    baby: [["Have you learned to hold a sword yet?", "Almost! It's heavier than it looks."], ["Are you tired, young one?", "No! …Maybe a little."], ["What's your favorite thing so far?", "Snacks. And exploring. Mostly snacks."], ["What do you want to do when you're older?", "Everything! Starting with dragons."], ["You're very brave for someone so small.", "Thanks! I'm working on it."]],
    kid: [["What do you want to be when you grow up?", "A dragon slayer! Or a baker. Maybe both."], ["Did you finish your chores?", "…Define 'finish'."], ["How many monsters have you beaten?", "{monsters}! Write it down!"], ["Are you scared of the dark?", "Nope! …Can you stay till sunrise though?"], ["Can you whistle yet?", "*fwoosh* …almost!"]],
    teen: [["Got any big plans?", "Gonna explore past the mountains. Don't tell anyone."], ["You seem a bit grumpy today.", "I'm not grumpy. I'm brooding. It's different."], ["Thinking about your future?", "Every day. It's kind of a lot."], ["Do you have a crush on anyone?", "WHAT? No! …Maybe. Don't ask."], ["Still training every day?", "Gotta beat my old record."]],
    adult: [["How's the warrior life treating you?", "Busy. Monsters don't take days off."], ["Do you ever miss being young?", "Sometimes. I miss the naps most."], ["Any advice for a new adventurer?", "Pack snacks. Then pack more snacks."], ["You've become quite the protector.", "Someone has to keep this place safe."], ["What's the toughest fight you've had?", "A dragon. Or my laundry. Hard to say."]],
    elder: [["Tell me about the old days!", "Ah… the old days. We fought dragons uphill. Both ways."], ["What's the secret to a long life?", "Good friends, warm soup, and never trusting a mimic."], ["Do you still swing that {weapon}?", "Every morning. Slower, but still."], ["You've seen so much.", "Seen a lot, forgotten more. Mostly names."], ["Who taught you to fight?", "An old master. Bald as an egg. Fierce as a storm."]]
  };
  const MORE_TALK = [
    ["The baker's oven exploded again.", "Third time this week!"], ["I found a coin that glows at night.", "Glowing coins are either lucky or cursed. Fun!"],
    ["There's a frog in the well that only croaks in rhymes.", "What does it say?!"], ["My boots squeak when I lie.", "…Are they squeaking right now?"],
    ["I tried to tame a goose.", "Who won?", ], ["The river froze into a perfect slide.", "Race you down it!"],
    ["Someone painted the castle pink overnight.", "Honestly? Improvement."], ["I can juggle three eggs. Usually.", "Usually?"],
    ["A crow follows me everywhere.", "Maybe it's your bodyguard."], ["I saw a rainbow at night once.", "A moonbow! Those are rare!"],
    ["My grandpa swears he arm-wrestled a bear.", "Did the bear agree to it?"], ["The wind stole my hat again.", "The wind has a hat collection, I swear."],
    ["I heard the mountains hum at sunrise.", "Mountains singing? I'd listen to that."], ["My dog dug up an old helmet!", "Ooh, any treasure inside?"],
    ["The traveling circus is coming to town!", "I want to see the fire juggler!"], ["Ever tasted snow candy?", "Every winter. Best treat ever."]
  ];
  /* spooky (night, fog, storms, or haunted places) */
  const SPOOKY = [
    ["Did you hear that? Something's breathing in the bushes.", "…That was me. I think. Probably."],
    ["They say a headless knight walks this road at midnight.", "Then let's be home by eleven."],
    ["The old well whispers names at night. Last night it whispered yours.", "W-what did it say about me?!"],
    ["I saw a lantern floating over the swamp. No one was holding it.", "Nope. Not going near there."],
    ["My candle went out by itself… three times.", "Let's light all the candles. ALL of them."],
    ["Have you noticed the shadows here move a little slower than we do?", "…I'm going to stop looking at my shadow now."],
    ["Something scratched at my door last night. Just once.", "Only once? That's somehow worse."],
    ["There's a house in the woods with fresh footprints going in… and none coming out.", "Let's not visit that house."],
    ["The crows stopped singing. They always do before something comes.", "Something… like what?"],
    ["I keep hearing a lullaby, but nobody in town sings it.", "That's… really creepy, actually."]
  ];
  const GHOST_STORIES = [
    ["Long ago, a knight guarded this very spot…", "…he never left. Some nights you can hear his armor creak.", "*looks around nervously*"],
    ["There once was a girl who whistled at the moon…", "…and the moon whistled back.", "I'm never whistling again."],
    ["A traveler found a door in a hill…", "…he knocked, and something knocked back from inside.", "Did he open it?! Wait, don't tell me."],
    ["In the old mill, the wheel turns on windless nights…", "…and you can hear grinding. But there's no grain.", "*shivers* Spooky…"],
    ["A shepherd counted his sheep one night…", "…there was one extra. It had no face.", "NOPE. Nope nope nope."]
  ];
  const ADVICE = {
    baby: ["Always share your snacks… unless they're cookies.", "Hugs fix most things.", "Naps are a superpower."],
    kid: ["Brave doesn't mean not scared. It means trying anyway.", "Never trust a smiling goblin.", "Practice every day, even a little."],
    teen: ["It's okay not to have it all figured out.", "Real friends show up when it storms.", "Your mistakes don't define you. Your next steps do."],
    adult: ["Protect the small ones. They'll protect the world later.", "Rest is part of training.", "A good warrior knows when NOT to fight."],
    elder: ["Teach what you know. That's how you live forever.", "Every scar is a story. Tell the good ones.", "Slow down. The view is better."]
  };
  const STAGE_REPLY_TO_ADVICE = { baby: ["Okay! I'll remember that."], kid: ["Got it! Writing that down. In my head."], teen: ["…Yeah. That actually helps."], adult: ["Wise words. I'll remember them."], elder: ["Heh. I told someone that once, too."] };
  const TALK = [
    ["Did you hear? The {role2} found a giant turnip.", "A GIANT turnip?! Amazing."], ["I'm off to the market. Need anything?", "Maybe a snack… or ten."],
    ["I heard there's a dragon nearby…", "Dragons don't scare me! …much."], ["Your armor is so shiny!", "Thanks! I polish it every day!"],
    ["I lost my hat somewhere around here.", "I'll keep an eye out!"], ["What brings you to these parts?", "Adventure! And snacks."],
    ["Have you ever seen a two-headed frog?", "No… but now I want to!"], ["I've walked SO far today.", "Your feet must be tired!"],
    ["The stars were amazing last night.", "I counted a million! Then fell asleep."], ["My cat learned a new trick.", "Cats know tricks?!"],
    ["They say there's treasure under the old oak.", "I'm digging there tomorrow!"], ["You look strong! Been training?", "Every day! Look at these muscles!"],
    ["I'm writing a song about heroes.", "Can I be in it? Please?"], ["Ever been to the {place}?", "Not yet, but it's on my list!"],
    ["What's your favorite food?", "Anything with cheese. Or without. I'm not picky."], ["Do you ever get scared?", "Only of spiders. And thunder. And Tuesdays."],
    ["I saw a rainbow this morning!", "Did you find the pot of gold?"], ["How old are you, anyway?", "{age} days! Practically ancient."],
    ["I'm thinking of becoming an adventurer.", "Do it! Bring a sandwich."], ["Is it true you fight monsters?", "{monsters} of them so far!"],
    ["Do you have a favorite color?", "Whatever color dragons are scared of."], ["I had the weirdest dream last night.", "Was there a giant cheese? There's always a giant cheese."],
    ["Have you ever been on a boat?", "Once. The boat did not enjoy it."], ["My grandma says hi.", "Hi, grandma!"],
    ["What do you do for fun?", "Play games, train, nap. Mostly nap."], ["I think a goblin stole my socks.", "Goblins LOVE socks. It's a known fact."],
    ["The {place} is lovely this time of year.", "I'll have to visit!"], ["Do you believe in ghosts?", "I believe in RUNNING from ghosts."],
    ["Wanna hear about my pet rock?", "Always. What's its name?"], ["I'm saving up for a pony.", "A pony! Can I ride it? Please?"]
  ];
  const ROLE_TALK = {
    baker: [["The bread rose extra high today!", "Mmm, I can smell it from here!"], ["Ever tried a dragon-pepper muffin?", "Is it spicy? I bet it's spicy."], ["I've been up since 4 baking.", "That's dedication!"]],
    farmer: [["The pumpkins are HUGE this year.", "Big enough to live in?"], ["A crow stole my best scarecrow's hat.", "Crows have no respect!"], ["My cow keeps mooing at the moon.", "Maybe she's singing!"]],
    merchant: [["Wanna buy a slightly used shield? Kidding!", "Ha! I'll stick with mine."], ["Business is booming! Everyone wants potions.", "I could use a potion right now!"], ["I've got rare goods from across the sea.", "Ooh, like what?"]],
    bard: [["I'm writing an epic about you!", "Make me sound taller!"], ["Every hero needs a theme song.", "Mine goes da-da-DAAA!"], ["The tavern crowd loves sad songs.", "Write one about running out of snacks."]],
    fisher: [["I caught a fish THIS big yesterday!", "Sure you did. Sure."], ["The fish are biting today!", "Tell them to bite gently!"], ["Ever seen a glowing fish?", "No way! Where?!"]],
    blacksmith: [["Your gear holds up nicely.", "It's been through a lot!"], ["My forge is hot enough to melt a dragon scale.", "Whoa. Don't tell the dragons."], ["Need a new blade? I'll give you a deal.", "I'll keep that in mind!"]],
    healer: [["You look a bit tired. Drink water!", "Yes, healer! Right away!"], ["Chamomile cures almost anything.", "Even boredom?"], ["Remember to stretch after training.", "Stretching is my favorite part!"]],
    scholar: [["Did you know snails can sleep for three years?", "Lucky snails."], ["I'm studying ancient runes.", "What do they say?"], ["The library got a new book on dragons!", "I need to read that!"]],
    traveler: [["I just crossed the mountains!", "On foot?! Wow!"], ["Have you seen the {place}? Breathtaking.", "Someday I'll go!"], ["My map has a big X on it.", "X marks the spot! Treasure?"]],
    gardener: [["My roses won first prize!", "Congrats! Can I smell them?"], ["Bees are my best friends.", "Do they hug you? Carefully?"], ["I planted a tree for every friend I have.", "Is there one for me?"]],
    "mail carrier": [["Three letters for the baker, none for me.", "Aw. I'll write you one!"], ["A dog chased me all morning.", "Mail carrier problems!"], ["Rain or shine, the mail gets through!", "That's heroic!"]],
    kid: [["Are you a REAL hero?", "The realest!"], ["Can I hold your {weapon}? Please?", "When you're bigger!"], ["I'm gonna be a warrior when I grow up!", "You'll be amazing!"], ["My mom says I have to be home by dinner.", "Better hurry then!"]]
  };
  const JOKES = ["What do you call a lazy kangaroo? A pouch potato!", "Why don't skeletons fight? No guts!", "What's a goblin's favorite snack? Goblin-cakes!", "Why did the scarecrow get a medal? Outstanding in his field!", "What do dragons eat? Fire-crackers!", "How does a knight say goodbye? Sir-ender!", "Why did the cookie go to the healer? It felt crummy!", "What do you call a sleeping dinosaur? A dino-snore!", "Why can't a nose be 12 inches long? Then it'd be a foot!", "What did the ocean say to the shore? Nothing, it just waved!", "Why did the wizard quit? Too much spell-checking!", "What do you call a bear with no teeth? A gummy bear!", "Why was the math book sad? Too many problems!", "How do trees get online? They log in!", "What do ghosts eat for dessert? I scream!", "Why don't eggs tell jokes? They'd crack up!"];
  const LAUGH = ["HAHAHA! Good one!", "*snort* That's terrible. I love it!", "Hehehe! Tell me another!", "Ha! I'm stealing that one.", "BAHAHA!", "Ugh… that was awful. Again!", "*groans* …okay, that was funny.", "I'm crying! HAHA!"];
  const RIDDLES = [
    ["What has keys but can't open locks?", "a piano", "a goblin"], ["What gets wetter the more it dries?", "a towel", "a fish"],
    ["What has a neck but no head?", "a bottle", "a ghost"], ["What can you catch but not throw?", "a cold", "a dragon"],
    ["What has one eye but can't see?", "a needle", "a cyclops"], ["What goes up but never comes down?", "your age", "a balloon"],
    ["What has hands but can't clap?", "a clock", "a mimic"], ["The more you take, the more you leave behind. What am I?", "footsteps", "cookies"],
    ["What has a ring but no finger?", "a telephone", "a knight"], ["What runs but never walks?", "a river", "a rat"]
  ];
  const STORIES = [
    ["Once, I got lost in the Whispering Forest…", "…and a friendly owl led me home!", "Owls are the best!"],
    ["Last winter, a snowman came alive…", "…and asked ME for directions!", "Where was it going?!"],
    ["I once arm wrestled a troll…", "…and I won! Okay, it was a small troll.", "Still counts!"],
    ["There was a goblin who loved to knit…", "…he made scarves for the whole village!", "Best goblin ever."],
    ["My uncle sailed to the edge of the map…", "…and found ANOTHER map!", "Maps all the way down!"],
    ["I saw a dragon sneeze once…", "…it set its own tail on fire!", "Poor dragon! Hehe."],
    ["A wizard turned my hat into a frog…", "…it's still my favorite hat. It hops now.", "Can I meet it?!"],
    ["Long ago, a hero tamed a thunderstorm…", "…they say you can still hear it giggling.", "Spooky… and kind of cute."],
    ["I found a door in a tree once…", "…behind it was a tiny tea party!", "Did you get any tea?"],
    ["When I was little, I fell in the well…", "…and found three coins and a very surprised frog!", "Lucky you!"]
  ];
  const GOSSIP = [
    ["The mayor tripped into the fountain today!", "No! In front of everyone?"], ["Someone's been leaving pies on doorsteps.", "A pie hero! I respect that."],
    ["The tavern ran out of cocoa.", "A tragedy!"], ["Two goblins opened a hat shop.", "Are the hats any good?"],
    ["The old wizard has a new pet. It's a cloud.", "How do you walk a cloud?"], ["The blacksmith's cat is now a knight.", "Sir Whiskers!"],
    ["They're building a bridge to the {place}.", "Finally!"], ["A bard sang so badly a ghost left town.", "That's one way to do it!"]
  ];
  const FORTUNES = ["I see… snacks in your future. Many snacks.", "A great battle awaits! Against a sock.", "You will find something shiny very soon.", "Someone will tell you a terrible joke. It might be me.", "Your next nap will be legendary.", "Beware of puddles. Trust me.", "A friend will visit you soon! …Oh wait, that's me.", "You'll grow stronger than you can imagine!"];
  const PLACES_NEAR = ["the big rock", "the old oak", "the river", "the hill with the windmill", "the crooked signpost", "that cloud shaped like a duck"];
  const COMPLIMENTS = ["That {weapon} looks fierce!", "You have a very heroic face.", "Your {vthing2} is SO cool!", "You've grown so much, {me}!", "I heard your {ins} playing from the road. Lovely!", "You look really brave today.", "Your cape is magnificent.", "You have the best smile!"];
  const COMP_BACK = ["Aw, thanks!", "*blushes* Stop it!", "You're too kind!", "That made my day!", "Really?! Thanks!"];
  const COMP_RET = ["Your {vthing} is great too!", "And you're super nice!", "You look awesome yourself!", "Takes one to know one!"];

  /* weather & time chatter */
  function weatherTalk(env) {
    if (env.kind === 'storm') return pick([["Whoa, hear that thunder?!", "I'm not scared! *jumps*"], ["This storm is wild!", "Let's stay away from tall trees!"]]);
    if (env.kind === 'rain') return pick([["Rain, rain, go away!", "But puddles are fun!"], ["I forgot my umbrella.", "Share my hood!"]]);
    if (env.kind === 'snow') return pick([["Snow! Wanna build a snowman?", "Let's make it look like a dragon!"], ["My toes are frozen!", "Wiggle them! It helps!"]]);
    if (env.kind === 'fog') return pick([["I can barely see you in this fog!", "Spooky. I like it."], ["Foggy days are for ghost stories.", "Please no ghost stories!"]]);
    if (env.hot) return pick([["It's SO hot today.", "I'm melting like butter!"], ["Got any lemonade?", "I wish!"]]);
    if (env.cold) return pick([["Brrr! It's freezing!", "Hot cocoa time!"], ["My breath looks like dragon smoke!", "Hah! Mine too!"]]);
    if (env.night) return pick([["The moon is so bright tonight.", "It's like a giant night-light!"], ["Shouldn't we be asleep?", "Heroes never sleep! …much."]]);
    return pick([["What a lovely day!", "Perfect for an adventure!"], ["The sun feels nice.", "I could nap right here."], ["Not a cloud in the sky!", "Great day to be a hero!"]]);
  }

  /* =================== MAKING A VISITOR =================== */
  function makeVisitor() {
    const warrior = Math.random() < .35, role = warrior ? null : pick(ROLES), race = pick(W.RACE_ORDER), gender = Math.random() < .5 ? 'male' : 'female';
    const wpn = pick(W.WEAPONS), dna = W.makeDNA(Math.floor(Math.random() * 4294967295), gender, race, { weapon: wpn.id });
    const age = role && role.kid ? Math.floor(rnd(2, 4)) : warrior ? Math.floor(rnd(12, 80)) : Math.floor(rnd(6, 95));
    const rc = (W.RACES[race] || {}).name || race;
    const ins = (W.INSTRUMENTS && W.INSTRUMENTS.length) ? pick(W.INSTRUMENTS) : null;
    return {
      dna, age, warrior, role, race: rc, raceId: race, name: pick(NAMES), e: warrior ? '⚔️' : role.e, kid: !!(role && role.kid), gender, sym: Math.random() < .5,
      title: warrior ? `${rc} warrior` : `${rc} ${role.n}`, ins: ins ? ins.id : null, insName: ins ? ins.name.toLowerCase() : 'flute',
      wpnName: wpn.name.toLowerCase(), item: warrior ? wpn.name.toLowerCase() : role.item,
      traits: Math.random() < .3 && W.TRAITS ? [pick(Object.keys(W.TRAITS))] : [], build: Math.floor(rnd(-1, 2))
    };
  }

  /* =================== ACTIVITIES =================== */
  /* Each returns a list of lines. A line: { who:'v'|'w', txt, pose, lp (listener pose), near, prop, fx, long } */
  const ACTS = {
    talk: { w: 4, verb: 'chatted', run: (v, x) => { const pool = v.role && ROLE_TALK[v.role.n] && Math.random() < .6 ? ROLE_TALK[v.role.n] : TALK, t = pick(pool); return [x.V(t[0], 'talk'), x.W(t[1], 'talk')]; } },
    weather: { w: 2, verb: 'talked about the weather', run: (v, x) => { const t = weatherTalk(x.env); return [x.V(t[0], 'talk'), x.W(t[1], 'talk')]; } },
    gossip: { w: 1.6, ok: v => !v.warrior, verb: 'swapped village gossip', run: (v, x) => { const t = pick(GOSSIP); return [x.V(t[0], 'whisper', { near: true }), x.W(t[1], 'talk', { near: true })]; } },
    joke: { w: 2.5, verb: 'laughed at silly jokes', run: (v, x) => [x.V(pick(JOKES), 'talk'), x.W(pick(LAUGH), 'laugh', { lp: 'laugh', fx: 'laugh' }), x.V(pick(["Hehehe!", "I knew you'd like it!", "Ha! Classic.", "I've got a million of 'em!"]), 'laugh', { lp: 'laugh' })] },
    riddle: { w: 2, verb: 'traded riddles', run: (v, x) => { const r = pick(RIDDLES), right = Math.random() < .5; return [x.V("Riddle time! " + r[0], 'talk', { lp: 'think' }), x.W(right ? `Is it… ${r[1]}?` : `Hmm… ${r[2]}?`, 'think'), x.V(right ? pick(["Yes! You're clever!", "Correct! Wow!"]) : `Nope! It's ${r[1]}!`, right ? 'clap' : 'laugh', { lp: right ? 'cheer' : 'laugh' })]; } },
    story: { w: 1.8, verb: 'shared stories', run: (v, x) => { const s = pick(STORIES); return [x.V(s[0], 'talk', { lp: 'listen' }), x.V(s[1], 'talk', { lp: 'listen' }), x.W(s[2], 'cheer')]; } },
    compliment: { w: 1.6, verb: 'swapped compliments', run: (v, x) => [x.V(pick(COMPLIMENTS), 'talk'), x.W(pick(COMP_BACK), 'cheer'), x.W(pick(COMP_RET), 'talk')] },
    directions: { w: 1.2, verb: 'gave directions', run: (v, x) => [x.V("Which way to the {place}?", 'think'), x.W(`That way! Past ${pick(PLACES_NEAR)}!`, 'point'), x.V(pick(["Thanks! You're a lifesaver!", "Perfect! I'd be lost without you!"]), 'wave')] },
    fortune: { w: 1.2, verb: 'had their fortune told', run: (v, x) => [x.V("Want me to read your fortune?", 'talk'), x.W(pick(["Ooh, yes!", "Sure! Is it good?"]), 'cheer'), x.V(pick(FORTUNES), 'magic', { fx: 'magic', lp: 'listen' }), x.W(pick(["I knew it!", "Whoa…", "I'll be ready!"]), 'talk')] },
    shake: { w: 2, verb: 'shook hands', run: (v, x) => [x.V(pick(["Let's shake on it, friend!", "Pleasure to meet you!", "A handshake for good luck!", "Friends?"]), 'shake', { near: true }), x.W(pick(["Friends!", "Strong grip!", "The pleasure is mine!", "Deal!"]), 'shake', { near: true, fx: 'shake' })] },
    high: { w: 1.8, verb: 'high-fived', run: (v, x) => [x.V(pick(["High five!", "Up top!", "Gimme five!", "Double high five!"]), 'high', { near: true }), x.W(pick(["YEAH!", "*SMACK!* Ow! Worth it!", "Woo-hoo!"]), 'high', { near: true, fx: 'high' })] },
    hug: { w: 1.2, verb: 'shared a big hug', ok: (v, G) => (G.stats.bond > 30 || Math.random() < .4), run: (v, x) => [x.V(pick(["You look like you need a hug!", "Bring it in, friend!"]), 'hug', { near: true }), x.W(pick(["Aww! *hug*", "Best hug ever!"]), 'hug', { near: true, fx: 'hug' })] },
    dance: { w: 1.6, verb: 'danced a jig', run: (v, x) => [x.V(pick(["Wanna dance? I know a jig!", "Dance party!", "Bet you can't do the goblin shuffle!"]), 'dance', { fx: 'notes' }), x.W(pick(["Watch my moves!", "Oh, it's ON!", "Spin! Spin! Spin!"]), 'dance', { fx: 'notes' }), x.V(pick(["Woo!", "You've got moves!", "Look at us go!"]), 'dance', { fx: 'notes' })] },
    danceoff: { w: 1, verb: 'had a dance-off', run: (v, x) => { const win = Math.random() < .5; return [x.V("Dance-off! Loser buys cocoa!", 'ready', { lp: 'ready' }), x.V("*does the windmill*", 'dance', { lp: 'clap', fx: 'notes' }), x.W("*does the worm*", 'dance', { lp: 'clap', fx: 'notes' }), x.V(win ? "Okay, okay, you win!" : "Ha! I win! Cocoa's on you!", win ? 'clap' : 'cheer', { lp: win ? 'cheer' : 'laugh' })]; } },
    jam: { w: 2, verb: 'played music together', ok: (v, G) => G.instrument && W.Bard && v.ins && v.age >= 4, run: (v, x) => [x.V(pick(["Wanna make some music?", "Let's jam together!", "I've got a tune, join in!"]), 'talk'), x.W(pick(["Let's rock!", "One, two, three, four!", "I'll play the harmony!"]), 'jam', { lp: 'jam' }), x.V('♪ ♫ ♪', 'jam', { lp: 'jam', long: true, fx: 'jam' }), x.W(pick(["We should start a band!", "That was beautiful!", "Encore! Encore!"]), 'cheer')] },
    sing: { w: 1.4, verb: 'sang a song together', run: (v, x) => [x.V(pick(["Know the Hero's Ballad? Sing with me!", "Let's sing! La la laaa!"]), 'sing', { fx: 'notes' }), x.W("♪ Fa la la, the hero's song ♪", 'sing', { lp: 'sing', fx: 'notes' }), x.V("♪ …and the dragon ran away! ♪", 'sing', { lp: 'sing', fx: 'notes' }), x.W(pick(["We sound great!", "Bravo! Bravo!"]), 'laugh')] },
    gift: { w: 1.6, verb: 'got a gift', ok: v => !v.warrior, run: (v, x) => [x.V(`Here, I brought you ${v.role.gift}!`, 'gift', { near: true }), x.W(pick(["For me?! Thank you!", "Wow, you're so kind!", "I'll treasure it forever!", "You're the best!"]), 'cheer', { fx: 'gift' })] },
    snack: { w: 1.6, verb: 'shared a snack', run: (v, x) => { const f = pick(["blueberry muffins", "apple slices", "cheese wedges", "honey cakes", "roasted nuts", "cinnamon buns"]); return [x.V(`I packed ${f}. Want some?`, 'gift', { near: true }), x.W(pick(["Yes please!", "You read my mind!", "My belly says YES!"]), 'eat', { lp: 'eat', near: true, fx: 'eat' }), x.V("*munch munch*", 'eat', { lp: 'eat', near: true }), x.W(pick(["Delicious!", "Best snack ever!", "I'm saving one for later."]), 'cheer')]; } },
    juggle: { w: 1.2, ok: v => !v.kid, verb: 'watched a juggling show', run: (v, x) => [x.V("Wanna see a trick?", 'talk'), x.V("Ta-daaa!", 'juggle', { prop: 'juggle', lp: 'clap', long: true }), x.W(pick(["Whoa! How do you DO that?!", "Teach me! Teach me!", "*claps* Amazing!"]), 'clap')] },
    catch: { w: 1.4, verb: 'played catch', run: (v, x) => [x.V("Wanna play catch?", 'talk'), x.W("Throw it here!", 'catch', { prop: 'ball', lp: 'catch', long: true }), x.V(pick(["Nice catch!", "You've got good hands!", "Woo! Again!"]), 'cheer', { lp: 'cheer' })] },
    rps: { w: 1.6, verb: 'played rock-paper-scissors', run: (v, x) => { const H = [['✊', 'Rock'], ['✋', 'Paper'], ['✌️', 'Scissors']], a = Math.floor(Math.random() * 3), b = Math.floor(Math.random() * 3), res = a === b ? 0 : (b - a + 3) % 3 === 1 ? 1 : -1; return [x.V("Rock, paper, scissors… SHOOT!", 'rps', { lp: 'rps' }), x.V(`${H[a][0]} ${H[a][1]}!`, 'rps', { lp: 'rps' }), x.W(`${H[b][0]} ${H[b][1]}! ` + (res === 0 ? "A tie!" : res > 0 ? "I win!" : "Aww, you win!"), res > 0 ? 'cheer' : res < 0 ? 'sad' : 'laugh', { lp: res > 0 ? 'laugh' : 'cheer' })]; } },
    armwrestle: { w: 1.1, ok: v => !v.kid, verb: 'arm wrestled', run: (v, x) => { const win = Math.random() < .35 + x.G.stats.strength / 200; return [x.V("Arm wrestle? Winner gets bragging rights!", 'ready', { lp: 'ready' }), x.W("Nnnngh!", 'strain', { near: true, lp: 'strain' }), x.V("Hrrrrk!", 'strain', { near: true, lp: 'strain' }), x.W(win ? "YES! Victory!" : "Whoa, you're strong!", win ? 'cheer' : 'sad', { fx: win ? 'high' : null })]; } },
    race: { w: 1.1, verb: 'had a race', run: (v, x) => { const win = Math.random() < .3 + x.G.stats.energy / 200; return [x.V("Race you to the tree and back! GO!", 'run', { lp: 'run', fx: 'race' }), x.W("*zoom zoom zoom*", 'run', { lp: 'run', fx: 'race' }), x.V(win ? "*pant* You're… so… fast!" : "Ha! Beat you!", win ? 'tired' : 'cheer', { lp: win ? 'cheer' : 'tired' })]; } },
    photo: { w: 1, verb: 'posed for a painting', run: (v, x) => [x.V("Let's pose! A painter is sketching us!", 'pose', { lp: 'pose', near: true }), x.W("Say cheese!", 'pose', { near: true, fx: 'photo' }), x.V("Perfect! Frame-worthy!", 'cheer')] },
    magic: { w: 1, ok: v => !v.warrior && (['scholar', 'healer', 'bard'].includes(v.role.n) || Math.random() < .3), verb: 'saw a magic trick', run: (v, x) => [x.V("Abra… cadabra!", 'magic', { fx: 'magic', lp: 'look' }), x.W(pick(["Sparkles! How?!", "Do it again!", "Whoa! Real magic!"]), 'cheer')] },
    stargaze: { w: 2, ok: (v, G, env) => env.night && !env.wet, verb: 'gazed at the stars', run: (v, x) => [x.V("Look up! See that constellation?", 'lookup', { lp: 'lookup' }), x.W("It looks like a giant sword!", 'lookup', { lp: 'lookup' }), x.V("They call it the Warrior. Like you!", 'lookup', { lp: 'cheer' })] },
    heal: { w: 3, ok: (v, G) => v.role && v.role.n === 'healer' && G.stats.health < 92, verb: 'got patched up by a healer', run: (v, x) => [x.V("You look banged up. Hold still…", 'magic', { near: true, fx: 'heal' }), x.W("Ooh, that feels better!", 'cheer')] },
    sharpen: { w: 2.5, ok: (v, G) => v.role && v.role.n === 'blacksmith' && (G.age || 0) >= 3, verb: 'got their weapon polished', run: (v, x) => [x.V("Let me polish that {weapon} for you.", 'gift', { near: true, fx: 'sparkle' }), x.W("Wow, it's gleaming!", 'cheer')] },
    letter: { w: 3, ok: v => v.role && v.role.n === 'mail carrier', verb: 'got a letter', run: (v, x) => { const from = pick(["a secret admirer", "the mayor", "a pen pal far away", "the dragon down the road", "someone named… Mom?"]); return [x.V(`Mail for {me}! It's from ${from}!`, 'gift', { near: true }), x.W(pick(["A letter? For me?!", "Ooh, let me read it!"]), 'cheer', { fx: 'gift' })]; } },
    kidq: { w: 3, ok: v => v.kid, verb: 'answered a kid\'s questions', run: (v, x) => { const q = pick([["Why is the sky blue?", "Because it's happy!"], ["How many monsters have you beaten?", "{monsters}! And counting!"], ["Do heroes eat broccoli?", "Every day. It's the secret."], ["Can I be your sidekick?", "You already are!"]]); return [x.V(q[0], 'talk'), x.W(q[1], 'talk'), x.V(pick(["WHOA.", "Coooool!", "I'm telling everyone!"]), 'cheer')]; } },
    spar: { w: 2, ok: (v, G) => v.warrior && (G.age || 0) >= 3, verb: 'had a friendly spar', run: (v, x) => [x.V(pick(["Care for a friendly spar?", "Show me your moves!", "Let's test our blades!"]), 'ready', { lp: 'ready' }), x.W(pick(["En garde!", "Ha! Prepare yourself!", "Friendly, right? RIGHT?"]), 'ready'), x.V('*CLANG! CLANG!*', 'spar', { lp: 'spar', fx: 'spar' }), x.W(pick(["Good match!", "You're tough!", "We're evenly matched!"]), 'bow', { lp: 'bow' })] },
    bow: { w: 1.4, ok: v => v.warrior, verb: 'bowed to each other', run: (v, x) => [x.V(pick(["*bows politely*", "Honored to meet a fellow warrior.", "May your blade stay sharp."]), 'bow', { lp: 'bow' }), x.W(pick(["*bows back*", "The honor is mine.", "And may your shield stay strong."]), 'bow')] },
    compare: { w: 1.6, ok: v => v.warrior, verb: 'compared weapons', run: (v, x) => [x.V(`Check out my ${v.wpnName}!`, 'ready', { lp: 'look' }), x.W("Nice! Here's my {weapon}!", 'ready', { lp: 'look' }), x.V(pick(["Ooh, well balanced!", "That's seen some battles!", "Fine craftsmanship!"]), 'talk')] },
    teach: { w: 1.3, ok: (v, G) => v.warrior && (G.age || 0) >= 3, verb: 'learned a new move', run: (v, x) => [x.V("Want to learn my spinning slash?", 'talk'), x.V("Watch: spin, step, SLASH!", 'spar', { lp: 'look' }), x.W("Spin, step… SLASH!", 'spar', { fx: 'spar' }), x.V("You're a natural!", 'clap')] },

    lifetalk: { w: 3, verb: 'had a good talk', run: (v, x) => { const t = pick(LIFE_TALK[stageOf(x.G)]); return [x.V(t[0], 'talk'), x.W(t[1], stageOf(x.G) === 'baby' ? 'cheer' : 'talk')]; } },
    smalltalk: { w: 2.5, verb: 'caught up on news', run: (v, x) => { const t = pick(MORE_TALK); return [x.V(t[0], 'talk'), x.W(t[1], 'talk')]; } },
    spooky: { w: 2.5, ok: (v, G, env) => env.night || env.kind === 'fog' || env.kind === 'storm' || /haunt|manor|grave|lair|grotto/i.test(String(G.landscape || '')), verb: 'got a little spooked', run: (v, x) => { const t = pick(SPOOKY); return [x.V(t[0], 'whisper', { near: true, lp: 'scared' }), x.W(t[1], 'scared', { near: true })]; } },
    ghoststory: { w: 1.6, ok: (v, G, env) => env.night || env.kind === 'fog' || env.kind === 'storm', verb: 'told ghost stories', run: (v, x) => { const s = pick(GHOST_STORIES); return [x.V(s[0], 'whisper', { lp: 'listen' }), x.V(s[1], 'whisper', { lp: 'scared' }), x.W(s[2], 'scared')]; } },
    advice: { w: 1.4, verb: 'shared some wisdom', run: (v, x) => { const st = stageOf(x.G), older = v.age > (x.G.age || 0); if (older) return [x.V("Can I give you some advice?", 'talk'), x.V(pick(ADVICE[st]), 'talk', { lp: 'listen' }), x.W(pick(STAGE_REPLY_TO_ADVICE[st]), 'talk')]; return [x.W("Want some advice from me?", 'talk'), x.W(pick(ADVICE[st]), 'talk', { lp: 'listen' }), x.V(pick(["Wow, thanks!", "I'll remember that!", "You're so wise!"]), 'cheer')]; } },
    warstory: { w: 1.4, ok: v => v.warrior, verb: 'swapped battle stories', run: (v, x) => { const s = pick([["I once fought a yeti on a frozen lake.", "Did the ice crack?!"], ["A mimic tried to eat my boots last week.", "Mimics are the worst!"], ["I outran a swarm of angry bees.", "Bees are the real bosses."], ["I beat a skeleton at chess.", "Skeletons play chess?!"]]); return [x.V(s[0], 'talk', { lp: 'listen' }), x.W(s[1], 'talk'), x.V("True story!", 'cheer')]; } }
  };
  /* extra effects at the end of a visit, by activity */
  const ACT_FX = { snack: { hunger: 8, happiness: 2 }, heal: { health: 10 }, sharpen: { strength: .6 }, jam: { fun: 3 }, sing: { fun: 3, happiness: 2 }, hug: { bond: 3, sadness: -4 }, stargaze: { wisdom: .6, happiness: 2 }, riddle: { wisdom: .8 }, story: { wisdom: .4 }, fortune: { happiness: 2 }, rps: { fun: 2 }, armwrestle: { strength: .4, courage: .2 }, race: { energy: -4, fun: 3 }, teach: { strength: .5, wisdom: .3 }, spar: { strength: .3, courage: .3 }, catch: { fun: 3 }, juggle: { fun: 2 }, dance: { fun: 2 }, danceoff: { fun: 3 }, joke: { happiness: 2 } };
  /* =================== v6.2: A MUCH BIGGER LIBRARY OF VISITOR TALK =================== */
  /* Every exchange below is written as a matched set: the Warrior's answer always responds to what was actually said. */
  (function () {
    const add = (arr, more) => { more.forEach(m => arr.push(m)); };
    add(TALK, [
      ["Is that a new scar? What happened?", "A goose. We don't talk about the goose."], ["How do you keep your {weapon} so clean?", "Polish, patience, and never using it to stir soup."],
      ["I'm trying to grow a mustache.", "Keep going! It takes time. Like training."], ["Do you know any good fishing spots?", "The river bend. The fish there are lazy."],
      ["I baked cookies but they came out square.", "Square cookies still count as cookies!"], ["I lost a bet and now I have to sing at the tavern.", "Pick a short song. A VERY short song."],
      ["Do you think dragons get lonely?", "Probably. That's why they hoard shiny things. Company."], ["I've decided to learn the lute.", "Start slow. And warn your neighbors."],
      ["My shoes keep untying themselves.", "Double knot! Warrior trick."], ["Is it true heroes never get scared?", "Nope. We just get scared and go anyway."],
      ["I named my goat after you!", "Is it a brave goat?"], ["What's the best way to win a fight?", "Don't start one. Second best: a good stance."],
      ["Do you sleep in your armor?", "Once. Never again. So itchy."], ["I found a map, but half of it is missing.", "Then half the treasure is still out there!"],
      ["Have you ever met a wizard?", "One turned my snack into a pebble. Still mad."], ["Can you teach me to whistle?", "Purse your lips and… *pfff*. I'm still learning too."],
      ["My little brother wants your autograph.", "Sure! Tell him to practice every day."], ["How far can you throw a rock?", "Past the old oak, on a good day."],
      ["I'm scared of the dark.", "Lots of people are. Keep a candle close. And a friend."], ["Why do you carry a {weapon}?", "To protect this place. And to look cool."],
      ["Do you ever get bored out here?", "Sometimes. That's why visits like this are great."], ["What's the scariest thing you've seen?", "A mimic. It looked JUST like my lunchbox."],
      ["I think my chicken laid a golden egg!", "Really?! Or is it just a very yellow egg?"], ["What do heroes eat for breakfast?", "Whatever's warm. And lots of it."],
      ["Do you think I could be a warrior too?", "If you show up every day and try, yes."], ["I keep tripping over that same root.", "Me too! I think it moves on purpose."],
      ["The moon looked orange last night.", "Harvest moon! Good luck, they say."], ["Have you ever lost a fight?", "Sure. You learn more from those than the wins."],
      ["I tried to cook stew and it turned purple.", "Did it taste purple?"], ["My horse refuses to cross bridges.", "Smart horse. Bridges have trolls."],
      ["Do you collect anything?", "Cool rocks. And scars, apparently."], ["What's the best season?", "Autumn. Crunchy leaves are free music."],
      ["I wrote a poem about the river.", "Read it to me sometime!"], ["Somebody keeps stealing my apples.", "I'll keep watch tonight. My bet's on the raccoons."],
      ["You've got leaves in your hair.", "…How long have they been there?"], ["What's your secret to staying strong?", "Training, sleep, and a lot of bread."],
      ["Ever been to a royal feast?", "No, but I dream about the pies."], ["I'm learning to read the stars.", "Which one's your favorite?"]
    ]);
    add(MORE_TALK, [
      ["The windmill started turning backwards.", "Is it un-milling the flour?"], ["A turtle has been crossing the road since Monday.", "Respect. Slow and steady."],
      ["The innkeeper's parrot learned a curse word.", "Oh no. Which one?!"], ["There's a new bakery by the bridge.", "Do they have cinnamon buns? Asking for me."],
      ["Someone carved a smiley face into the big oak.", "The oak looks happier, honestly."], ["The well water tastes like strawberries today.", "That's… either magic or a problem."],
      ["The town crier lost his voice.", "So who's crying the news now?"], ["The mayor's hat blew into the pond.", "Did the ducks keep it?"],
      ["A bard is coming to town next week.", "I hope they know the dragon song!"], ["I found a feather as long as my arm.", "From a giant bird?! Where?!"],
      ["The bees made blue honey this year.", "Blue honey! Does it taste like the sky?"], ["My sheep escaped and ate the scarecrow's hat.", "That sheep has no fear."],
      ["The cobbler made boots that squeak in tune.", "I need those for my band."], ["There were sparkles in the river this morning.", "Fish with glitter? Or treasure?"],
      ["The tavern started a pie-eating contest.", "When? I'm entering."], ["Someone left a lantern burning on the hill all night.", "Maybe a signal. Or a very forgetful person."],
      ["A fox keeps stealing gloves from clotheslines.", "Must have very cold paws."], ["The clock tower struck thirteen yesterday.", "Thirteen?! That's not a real hour!"],
      ["The kids built a fort out of hay bales.", "Did they let you in?"], ["My aunt claims she can talk to cats.", "What do the cats say?"],
      ["A rainbow ended right in the pumpkin patch.", "Did anyone check for gold?"], ["The village choir is looking for new voices.", "I can hum! Does humming count?"],
      ["The river otters are building a dam.", "Tiny engineers! I love them."], ["The library cat sleeps on the dragon books.", "Smart cat. Guarding the good ones."],
      ["The mill's flour came out pink.", "Pink pancakes for everyone!"], ["A merchant is selling 'invisible' hats.", "Did you buy one? I can't tell."],
      ["The smith forged a spoon by accident.", "A very strong spoon, I hope."], ["Snow fell on just one house last night.", "Someone made a wizard angry."],
      ["Wild strawberries popped up all along the road.", "Snack road! My favorite road."], ["The goats climbed onto the chapel roof.", "How do they DO that?"]
    ]);
    add(GOSSIP, [
      ["The baker and the blacksmith are in a cookie feud.", "Whose cookies are winning?"], ["Someone saw the wizard dancing in the rain.", "Good for him, honestly."],
      ["The innkeeper is secretly a retired knight.", "I KNEW those arms were too strong for pouring cocoa."], ["The miller's dog can open doors now.", "Lock up the sausages."],
      ["Two bards had a duel. With lutes.", "Who won? Who's still in tune?"], ["The tax collector got lost in the corn maze.", "Is he still in there?"],
      ["The healer's potions are glowing green now.", "Glowing is good… right?"], ["A goblin applied for a job at the bakery.", "Did they hire him? I'd try his bread."],
      ["The mayor is afraid of butterflies.", "Butterflies?! They're so gentle!"], ["Someone painted mustaches on all the statues.", "…It wasn't me. I promise."],
      ["The farmer's scarecrow moved to a different field overnight.", "Scarecrows don't walk. …Do they?"], ["The new knight keeps saluting the chickens.", "Maybe the chickens outrank him."],
      ["They found a secret door behind the tavern fireplace.", "What's behind it?!"], ["The town's prize pumpkin was stolen!", "Who steals a pumpkin? A very strong thief."]
    ]);
    add(JOKES, [
      "Why did the knight run around his bed? To catch up on sleep!", "What do you call a sleeping dragon? A snore-ing fire hazard!",
      "Why don't goblins play cards? Too many cheetahs!", "What's a ghost's favorite dessert? I scream!", "Why was the sword so tired? It had a long blade day!",
      "What do you call a wizard who lost his magic? Ian!", "Why did the troll cross the bridge? Because it was HIS bridge!",
      "What did the shield say to the arrow? Not today!", "Why did the skeleton go to the party alone? He had no body to go with!",
      "How do you make a slime laugh? Tell it a gooey joke!", "What's a knight's favorite fish? A swordfish!",
      "Why don't mimics ever win at hide-and-seek? They always open their mouths!", "What do you call a dragon with no fire? A lizard with ambition!",
      "Why did the bard get locked out? He lost his keys… and his B-flat.", "What do elves learn in school? The elf-abet!",
      "Why are dragons bad dancers? They have two left wings!", "What kind of room has no walls? A mushroom!",
      "Why did the archer get promoted? He always hit the mark!", "What's an ogre's favorite game? Swallow the leader!",
      "Why did the potion get a job? It wanted to make a solution!", "What do you call a bat in a belfry? A dingbat!",
      "Why don't eggs tell jokes? They'd crack each other up!", "What's brown and sticky? A stick!",
      "Why did the scarecrow become a bard? He had straw-ng vocals!", "What do you call a cow with no legs? Ground beef!"
    ]);
    add(LAUGH, ["*wheeze* Okay, okay, that one got me.", "I'm going to tell that one to everybody.", "HA! …Wait, I don't get it. HA!", "That's so bad it's good!", "*slaps knee* Classic!", "My armor's rattling from laughing!", "Oof. Groan. Do another one!", "Hehe… I'll be giggling about that all day."]);
    add(RIDDLES, [
      ["What has many teeth but can't bite?", "a comb", "a mimic"], ["What can travel the world while staying in a corner?", "a stamp", "a spider"],
      ["What has a head and a tail but no body?", "a coin", "a snake"], ["What can fill a room but takes up no space?", "light", "a dragon"],
      ["What has legs but doesn't walk?", "a table", "a sleepy goblin"], ["What belongs to you but others use it more?", "your name", "your sword"],
      ["What breaks but never falls, and what falls but never breaks?", "day and night", "eggs and rocks"], ["What can you keep after giving it to someone?", "your word", "a cold"],
      ["What has cities but no houses, rivers but no water?", "a map", "a desert"], ["What gets bigger the more you take away?", "a hole", "a pie"],
      ["What has an eye but cannot see, and spins all day?", "a storm", "a needle"], ["What is always in front of you but can't be seen?", "the future", "your nose"],
      ["What kind of band never plays music?", "a rubber band", "a goblin band"], ["I'm tall when I'm young and short when I'm old. What am I?", "a candle", "a wizard"],
      ["What can run but never gets tired?", "water", "a dog"]
    ]);
    add(STORIES, [
      ["A knight once lost his horse in a fog…", "…he found it the next day, having tea with a goat.", "Best friends forever, I hope!"],
      ["There was a girl who could talk to bees…", "…she saved the whole village from a bear by asking nicely.", "Bees are the best negotiators."],
      ["Long ago, the moon fell into the lake…", "…the fish wore it like a crown until morning.", "That's beautiful. And very wet."],
      ["A merchant sold a cloak that made you invisible…", "…to cats. Only to cats.", "Honestly still useful!"],
      ["My grandmother once beat a giant at chess…", "…he cried so hard it made a river.", "Is that the river by the mill?!"],
      ["A bard sang so beautifully that a dragon stopped attacking…", "…and asked for an encore.", "Music saves the day again!"],
      ["There was a goblin who wanted to be a knight…", "…he trained for ten years and became the kindest one of all.", "I'd salute that goblin."],
      ["A snowman once guarded a village all winter…", "…in spring, a flower grew right where he stood.", "Aw… that's so sweet it hurts."],
      ["I once followed a firefly into the woods…", "…it led me to a meadow full of thousands of them.", "That sounds like magic."],
      ["A blacksmith forged a sword that hummed…", "…turns out a tiny fairy was living in the hilt.", "Did she pay rent?"],
      ["Two rival wizards had a duel of flowers…", "…the whole valley bloomed, and nobody remembers who won.", "Sounds like everyone won."],
      ["A shy troll lived under a bridge…", "…he didn't want tolls, just someone to wave at him.", "I'd wave at him every day!"]
    ]);
    add(SPOOKY, [
      ["Every night at the same time, a bell rings in the empty chapel.", "Maybe… don't go check who's ringing it."],
      ["My reflection in the pond blinked before I did.", "Let's stay away from ponds tonight."],
      ["The scarecrow in the north field was facing a different way this morning.", "Scarecrows don't turn around. Right? RIGHT?"],
      ["I heard laughing in the woods, but nobody was there.", "Laughing is worse than growling. Somehow."],
      ["There are tiny footprints on my windowsill. Three toes.", "Three?! What has three toes?!"],
      ["The fog smelled like smoke, but nothing was burning.", "Let's stay close to the campfire, then."],
      ["Something tapped on my roof all night, one tap at a time.", "Probably an acorn… a very patient acorn."],
      ["The candles in the shrine lit themselves.", "Maybe a friendly ghost? …Let's hope friendly."]
    ]);
    add(GHOST_STORIES, [
      ["A lantern-keeper lit the road every night for a hundred years…", "…the road is still lit. Nobody has replaced him.", "So who's lighting it now?!"],
      ["In the old manor, there's a painting of a lady in blue…", "…each year, she's standing a little closer to the frame.", "NOPE. Never visiting that manor."],
      ["A fisherman heard singing from under the ice…", "…he cut a hole, and the singing stopped. Then something knocked.", "*hides behind {weapon}*"],
      ["Once, a whole village went to sleep…", "…and woke up a mile to the left.", "Who moved them?! Why?!"]
    ]);
    ['baby', 'kid', 'teen', 'adult', 'elder'].forEach(k => {
      const more = {
        baby: ["Drink water before you're thirsty.", "Everything is less scary with a friend nearby.", "Say thank you. It's a kind of magic."],
        kid: ["Ask questions. Even the silly ones.", "Losing is just learning with extra steps.", "Be kind to the quiet kids. They notice everything."],
        teen: ["You don't have to be the best. Just better than yesterday.", "Laugh at yourself sometimes. It helps.", "The people who stay are the ones who matter."],
        adult: ["Sharpen your blade and your mind, every day.", "Don't carry every battle home with you.", "Ask for help before you need it."],
        elder: ["The best victories are the fights you never had to fight.", "Tell people you love them. Often.", "Rest is a skill, too."]
      }[k];
      add(ADVICE[k], more);
    });
    const RT = {
      baker: [["I tried a recipe with sparkle-sugar.", "Does it sparkle in your mouth?!"], ["My sourdough starter has a name. It's Gerald.", "Say hi to Gerald for me!"], ["Want to know the secret to fluffy bread?", "Yes! Tell me everything!"], ["I burned the pies, but the birds loved them.", "Happy birds, at least!"]],
      farmer: [["The carrots came up purple this year.", "Purple carrots! Fancy!"], ["My rooster crows at midnight now.", "Maybe he's confused by the moon."], ["Rain's coming. My knee says so.", "Your knee is never wrong!"], ["The corn's taller than me already.", "Corn maze season!"]],
      merchant: [["Prices are up. Everyone wants dragon-proof boots.", "Do they actually work?"], ["I traded a spoon for a goat. Then the goat for a boat.", "What's next, a castle?"], ["Buying low, selling high. Business magic!", "Teach me your ways!"], ["Got a rare spice from the desert caravans.", "Ooh, is it spicy?"]],
      bard: [["What rhymes with 'warrior'?", "Uh… 'sorrier'? 'Quarrier'? 'Snorrier'?"], ["My lute string snapped mid-song yesterday.", "Did you keep going?"], ["Want to hear my new ballad?", "Only if I'm the hero in it!"], ["The crowd threw roses last night!", "Not tomatoes? Nice!"]],
      fisher: [["A fish stole my bait and winked at me.", "That fish is mocking you."], ["Fog on the water means good fishing.", "I'll remember that!"], ["I caught an old boot with a fish inside.", "Two catches in one!"], ["The pond has a giant catfish. I call him Whiskers.", "Is Whiskers friendly?"]],
      blacksmith: [["I forged a horseshoe for a unicorn. Allegedly.", "Allegedly?!"], ["Want me to check your {weapon} for nicks?", "Yes please! It's been busy."], ["Hot iron, steady hand, strong arm.", "That's a good motto!"], ["Anvils are surprisingly good for cracking nuts.", "Snack-smithing!"]],
      healer: [["Remember: rest heals what bandages can't.", "Yes, healer. I'll nap more. For health."], ["Mint tea for a sore tummy.", "I'll keep that in mind!"], ["Lots of scraped knees this week.", "Someone's been climbing trees!"], ["Your color looks good today!", "I feel good, too!"]],
      scholar: [["Did you know octopuses have three hearts?", "Three?! That's so much love."], ["I've been translating an old dwarf song.", "Is it about beards?"], ["The stars move a tiny bit every year.", "Even the stars don't sit still!"], ["Libraries are just treasure caves for words.", "I like that a lot."]],
      traveler: [["I slept under a waterfall last week.", "Wasn't it loud?!"], ["The desert sands sing at night.", "Singing sand? I need to hear that!"], ["I've worn out three pairs of boots this year.", "That's a lot of walking!"], ["The best food I ever had was in a tiny mountain hut.", "What was it?"]],
      gardener: [["Talk to your plants. They grow faster.", "Hi, plants! Grow big!"], ["My sunflowers follow me around.", "They're your biggest fans!"], ["A snail ate all my lettuce.", "One snail? A very hungry snail."], ["I'm growing a pumpkin for the fair.", "Go big or go home!"]],
      "mail carrier": [["I've got a package that keeps ticking.", "Maybe don't shake it."], ["The goose on the hill attacks me daily.", "That goose is a menace."], ["I know every shortcut in the valley.", "Teach me the snack shortcut!"], ["Someone sent a letter to the moon.", "Did it get delivered?"]],
      kid: [["How do you get so strong?", "Eat your veggies and practice every day!"], ["I saw a bug with a hundred legs!", "Did you count them all?"], ["Can you lift me up? Pleeease?", "Up you go! Whee!"], ["I'm not tired. *yawns*", "Sure you're not!"]]
    };
    Object.keys(RT).forEach(k => { if (ROLE_TALK[k]) add(ROLE_TALK[k], RT[k]); });
    const LT = {
      baby: [["Did you sleep well, little one?", "Yes! I dreamed about clouds!"], ["What's that you're holding?", "A rock! It's my best friend now."], ["Have you seen a butterfly yet?", "Yes! It landed on my nose!"], ["Do you know how to count?", "One, two… lots!"], ["What's your favorite sound?", "Rain on leaves. And snack wrappers."], ["Is everything big to you?", "Everything is GIANT. It's great."]],
      kid: [["What's your favorite game?", "Monster tag! I'm always the monster."], ["Did you learn anything new today?", "Rocks don't float. I tested it. A lot."], ["Do you have a best friend?", "You, right now! And my {weapon}."], ["What's the bravest thing you've done?", "I went into the dark shed. Alone. For one second."], ["Do you like school?", "I like recess. That's part of school."], ["How tall are you now?", "Taller than yesterday! I measured!"]],
      teen: [["Got a favorite song right now?", "Something loud. With drums."], ["Who do you look up to?", "The old warriors. Don't tell them I said that."], ["You seem older than last time.", "I feel older. Mostly in the knees."], ["Ever think about leaving to explore?", "All the time. But this place needs me."], ["What's bugging you lately?", "Everyone expects me to know what I'm doing."], ["Learned any new moves?", "A spin attack. Still dizzy, though."]],
      adult: [["You ever think about retiring?", "Someday. When the monsters retire first."], ["Do you have a favorite battle?", "The one where nobody got hurt. Those are the best."], ["How's your back holding up?", "It creaks, but it carries."], ["You teaching any young ones?", "When they visit. They ask good questions."], ["What keeps you going?", "This place. These people. Good bread."], ["Still play the {ins}?", "Every evening. It clears my head."]],
      elder: [["Do you remember your first day?", "Like it was yesterday. I was tiny and the world was huge."], ["Any regrets?", "Only that I didn't nap more when I was young."], ["You still have that fire in you!", "Smaller fire. Warmer, though."], ["What would you tell your younger self?", "Slow down, and eat the cake."], ["Your stories are legendary!", "Half of them are even true."], ["Do your old wounds ache?", "Only when it rains. Or when I remember."]]
    };
    Object.keys(LT).forEach(k => { if (LIFE_TALK[k]) add(LIFE_TALK[k], LT[k]); });
    add(COMPLIMENTS, ["You stand like a real knight.", "Your campfire smells amazing.", "This is the coziest camp in the valley.", "You always seem so calm."]);
    add(FORTUNES, ["You will meet a friend who loves the same snack as you.", "A small kindness today comes back to you tomorrow.", "Beware of geese. That's it. Just geese.", "Your next adventure starts with a wrong turn.", "Something you lost will find its way home."]);

    /* ---------- new conversation styles ---------- */
    /* Would you rather: [question, option A, option B, reason for A, reason for B] */
    const WYR = [
      ["Would you rather fight one horse-sized goblin or ten goblin-sized horses?", "one big goblin", "ten tiny horses", "One target. Easier to keep an eye on.", "Tiny horses! I'd just pet them all."],
      ["Would you rather be able to fly or breathe underwater?", "fly", "breathe underwater", "Imagine seeing the whole valley from above!", "Think of all the sunken treasure!"],
      ["Would you rather have endless snacks or endless naps?", "snacks", "naps", "Snacks fuel adventures. Easy choice.", "A rested hero is an unbeatable hero."],
      ["Would you rather talk to animals or speak every language?", "talk to animals", "every language", "I have SO many questions for owls.", "I could make friends everywhere I go!"],
      ["Would you rather live in a castle or a treehouse?", "a castle", "a treehouse", "Big walls. Bigger kitchen.", "Leaves for walls, birds for neighbors. Perfect."],
      ["Would you rather never be cold or never be hot?", "never cold", "never hot", "Snow days without shivering? Yes, please.", "Summer without sweating in armor? Dream come true."],
      ["Would you rather have a pet dragon or a pet griffin?", "a dragon", "a griffin", "A dragon keeps the campfire going. Free heat!", "A griffin can carry me home when I'm tired."],
      ["Would you rather be super strong or super fast?", "strong", "fast", "Strong enough to lift the whole village cart!", "Fast enough to dodge every hit!"],
      ["Would you rather eat only cake or only soup forever?", "cake", "soup", "Cake for breakfast, lunch and dinner. Obviously.", "Soup is warm, and you can put anything in it."],
      ["Would you rather explore the deep sea or the night sky?", "the deep sea", "the night sky", "Glowing fish and lost ships? Count me in.", "Stars up close? I'd never come back down."],
      ["Would you rather have a magic sword or a magic shield?", "a sword", "a shield", "A sword that never dulls? Yes!", "Protecting people matters more than winning."],
      ["Would you rather know every song or every story?", "every song", "every story", "I'd never run out of music for the campfire.", "Every story means every lesson, too."]
    ];
    ACTS.wyr = { w: 2.2, verb: 'played Would You Rather', run: (v, x) => { const q = pick(WYR), a = Math.random() < .5; return [x.V(q[0], 'think', { lp: 'think' }), x.W(`Hmm… ${a ? q[1] : q[2]}! ${a ? q[3] : q[4]}`, 'talk'), x.V(pick(["Ha! I'd pick the same!", "Really? I'd go the other way!", "Bold choice. I respect it.", "That's a very {me} answer."]), 'laugh', { lp: 'laugh' })]; } };

    /* Favorites: the visitor asks, the Warrior answers, then the visitor shares their own (same topic) */
    const FAVS = [
      ["What's your favorite food?", ["Hearty stew. With extra bread for dipping.", "Victory cake. It tastes like winning.", "Grilled fish by the river."], ["Mine's honey cakes!", "I could eat fried mushrooms every day.", "Warm apple pie, every time."]],
      ["What's your favorite time of day?", ["Sunrise. Everything feels new.", "Sunset. Golden light on everything.", "Nighttime, when the stars come out."], ["I love early mornings too.", "Mine's lunchtime. For obvious reasons.", "Twilight. Everything's so quiet."]],
      ["What's your favorite weather?", ["A soft rain. Perfect for naps.", "Snowy days! Snowball fights!", "Sunny and breezy. Training weather."], ["I love a good thunderstorm. From inside.", "Foggy mornings for me.", "Crisp autumn days are the best."]],
      ["What's your favorite animal?", ["Owls. They're wise AND fluffy.", "Dragons. From a safe distance.", "Wolves. Loyal to the pack."], ["Mine's the hedgehog. Tiny but spiky!", "Horses. They're so brave.", "Cats. They're secretly in charge."]],
      ["What's your favorite sound?", ["A crackling campfire.", "Rain on a tent roof.", "My {ins} when I hit the right note."], ["Birds in the morning.", "A kettle starting to whistle.", "Wind in tall grass."]],
      ["What's your favorite color?", ["Gold. Like treasure.", "Blue. Like the sky before a big adventure.", "Green. Like the forest."], ["Mine's red. Like apples!", "Purple. Very mysterious.", "Orange. Like the sunset."]],
      ["What's your favorite game?", ["Anything with a sword. Or a ball.", "Hide and seek. I'm a great hider.", "Riddles! I love a good puzzle."], ["I love cards.", "Tag! I'm too fast to catch.", "Stone skipping. My record is nine."]]
    ];
    ACTS.favs = { w: 2, verb: 'talked about favorite things', run: (v, x) => { const f = pick(FAVS); return [x.V(f[0], 'talk', { lp: 'think' }), x.W(pick(f[1]), 'talk'), x.V(pick(f[2]), 'cheer')]; } };

    /* A problem and a matching fix */
    const PROBLEMS = [
      ["I can't sleep at night lately.", "Try a warm drink and counting sheep. Or goblins.", "Goblins? …That might actually work."],
      ["My cart wheel keeps squeaking.", "A little oil on the axle should fix it!", "Oh! Why didn't I think of that?"],
      ["I'm nervous about the village fair.", "Practice once more tonight, then trust yourself.", "You're right. I've got this."],
      ["Something keeps eating my garden.", "Put up a little fence and some shiny things. Critters hate shiny.", "I'll try it tomorrow!"],
      ["I got in a fight with my best friend.", "Bring them a snack and say sorry first. Works every time.", "A snack apology… that's genius."],
      ["My dog ran off into the woods.", "Call his name and shake his treat bag. Dogs always come back for treats.", "Good idea. He loves those treats."],
      ["I forgot my mother's birthday.", "Pick some wildflowers on the way home. Late flowers are still flowers.", "Thanks. She does love wildflowers."],
      ["I keep losing at arm wrestling.", "Plant your elbow and use your shoulder, not just your arm.", "Shoulder! Got it. Rematch time!"],
      ["My roof leaks when it rains.", "Patch it with pine pitch and a bit of moss.", "I'll get it done before the next storm."],
      ["I'm too scared to cross the old bridge.", "Look at the other side, not down. I'll walk with you if you want.", "You'd do that? Thank you."],
      ["My bread never rises.", "Keep the dough somewhere warm, like near the fire.", "So that's the trick!"]
    ];
    ACTS.problem = { w: 1.8, verb: 'helped solve a problem', run: (v, x) => { const p = pick(PROBLEMS); return [x.V(p[0], 'sad', { lp: 'listen' }), x.W(p[1], 'point'), x.V(p[2], 'cheer', { lp: 'cheer' })]; } };

    /* A brag contest: visitor brags, Warrior tops it (or doesn't), visitor reacts to THAT */
    const BRAGS = [
      ["I once carried three buckets of water at once!", "I carried a whole barrel. Uphill.", "A barrel?! Fine, you win."],
      ["I can hold my breath for a whole minute!", "I held mine through an entire ghost story.", "That's more about bravery, but okay, impressive."],
      ["I ate twelve pancakes this morning!", "I ate thirteen. Then a fourteenth for luck.", "Fourteen?! Where does it all go?"],
      ["I climbed the tallest tree in the forest!", "I sat on top of it and took a nap.", "A nap?! On TOP?!"],
      ["I stayed awake for a whole night!", "I stayed awake through a thunderstorm AND a goblin raid.", "Okay, that's a better night than mine."],
      ["I caught a fish with my bare hands!", "I caught a fish with my bare hands while it was jumping.", "Show-off. …Teach me?"],
      ["I won the village sack race!", "I won it backwards.", "You did NOT. …Did you?"]
    ];
    ACTS.brag = { w: 1.3, verb: 'had a friendly brag contest', run: (v, x) => { const b = pick(BRAGS); return [x.V(b[0], 'pose', { lp: 'look' }), x.W(b[1], 'pose'), x.V(b[2], 'laugh', { lp: 'laugh' })]; } };

    /* Tongue twisters: the Warrior tries and the reply matches whether they nailed it */
    const TWISTERS = [["Six sly slimes slid slowly sideways.", "Shix shly shlimes… shlid… *bites tongue* OW."], ["Brave Brenda broke big black boulders.", "Brave Brenda bloke… blig… black… bouldy? Ugh."], ["Goblins grab gleaming golden goblets.", "Goblins glab… gleaming… gobble… gobbets? Whatever."], ["Fresh fried fish, fish fresh fried.", "Fresh fried fish, fish fesh… fry… fiss… I give up."], ["Knights knit neat knots nightly.", "Nights knit… knot… neat nits… my tongue is in a knot."]];
    ACTS.twister = { w: 1.2, verb: 'tried tongue twisters', run: (v, x) => { const tw = pick(TWISTERS), t = tw[0], ok = Math.random() < .4; return [x.V(`Say this five times fast: "${t}"`, 'talk', { lp: 'think' }), x.W(ok ? `${t} ${t} …Ha! Nailed it!` : tw[1], ok ? 'cheer' : 'laugh'), x.V(ok ? pick(["Whoa! Nobody gets that one!", "Show-off! Perfect!"]) : pick(["HAHA! You almost had it!", "Everybody trips on that one!"]), ok ? 'clap' : 'laugh', { lp: ok ? 'cheer' : 'laugh' })]; } };

    /* Dreams: visitor shares a dream, Warrior reacts to that exact dream */
    const DREAMS = [
      ["I dreamed I was a giant cheese wheel rolling downhill.", "Did you roll into a sandwich at the bottom?"],
      ["I dreamed the river turned to cocoa.", "Please tell me it was the warm kind."],
      ["I dreamed I could talk to my boots. They complained a lot.", "Boots have a hard life. They're always under pressure."],
      ["I dreamed you fought a dragon made of clouds.", "Did I win? Or did it just rain on me?"],
      ["I dreamed all the trees were dancing.", "Were they any good? I bet the oak has moves."],
      ["I dreamed I forgot how to walk and had to hop everywhere.", "Hopping's faster anyway!"],
      ["I dreamed the moon came down and asked for directions.", "Where was it going? The sun's house?"]
    ];
    ACTS.dream = { w: 1.3, verb: 'shared weird dreams', run: (v, x) => { const d = pick(DREAMS); return [x.V(d[0], 'talk', { lp: 'listen' }), x.W(d[1], 'laugh'), x.V(pick(["Ha! Maybe!", "I'll find out tonight!", "That's what I said!", "Dreams are so strange."]), 'laugh')]; } };

    /* Check-in: the visitor notices how the Warrior is ACTUALLY doing and responds to it */
    ACTS.checkin = { w: 2.4, verb: 'checked in on each other', run: (v, x) => {
      const S = x.G.stats, G = x.G;
      if (G.sick) return [x.V("You look a little green. Feeling okay?", 'talk', { near: true }), x.W("Not really. Achoo! Sorry.", 'sad'), x.V("Get some rest and a Heal, okay? Feel better soon.", 'talk')];
      if (G.injured) return [x.V("You're limping. What happened?", 'talk', { near: true }), x.W("Took a nasty hit. I'll live.", 'sad'), x.V("Get that healed before you fight again!", 'talk')];
      if (S.hunger < 30) return [x.V("Was that your stomach growling?", 'look'), x.W("…Maybe. Okay, yes. I'm starving.", 'sad'), x.V("Go eat something! Heroes need fuel.", 'point')];
      if (S.thirst < 30) return [x.V("Your lips look dry. Drink some water!", 'talk'), x.W("Good idea. I forgot all morning.", 'talk'), x.V("Stay hydrated, hero!", 'wave')];
      if (S.energy < 25) return [x.V("You look exhausted.", 'talk'), x.W("*yawn* I could sleep standing up.", 'tired'), x.V("Then go to bed early tonight. Promise?", 'talk')];
      if (S.hygiene < 30) return [x.V("Um… when did you last take a bath?", 'look'), x.W("Define 'last'.", 'think'), x.V("…Please take a bath. For everyone.", 'laugh')];
      if (S.sadness > 55 || S.happiness < 30) return [x.V("Hey. You seem a little down.", 'talk', { near: true }), x.W("Yeah. It's been a rough few days.", 'sad'), x.V("I'm glad I stopped by, then. You're not alone.", 'hug', { near: true }), x.W("Thanks. That really helps.", 'talk')];
      if (S.happiness > 80) return [x.V("You look SO happy today!", 'cheer'), x.W("I am! Everything's going great!", 'cheer'), x.V("It's contagious. Now I'm smiling too!", 'laugh')];
      if (S.strength > 70) return [x.V("Whoa, look at those arms!", 'look'), x.W("Training every day pays off!", 'pose'), x.V("I should start training too.", 'talk')];
      return [x.V("So how are you, really?", 'talk'), x.W("Pretty good! Can't complain.", 'talk'), x.V("Good. That's what I like to hear.", 'cheer')];
    } };

    /* Trivia, with the answer confirmed or corrected */
    const TRIVIA = [
      ["How many legs does a spider have?", "eight", "six"], ["What do bees make?", "honey", "wax candles"], ["Which way does the sun rise?", "the east", "the west"],
      ["What's frozen water called?", "ice", "snow"], ["How many days are in a week?", "seven", "eight"], ["What do caterpillars turn into?", "butterflies", "moths… always"],
      ["What's the biggest animal in the sea?", "the blue whale", "the kraken"], ["How many colors are in a rainbow?", "seven", "five"],
      ["What do you call a baby frog?", "a tadpole", "a froglet-pup"], ["What gives plants their green color?", "chlorophyll", "green paint"],
      ["What's the closest star to us?", "the sun", "the north star"], ["How many hearts does an octopus have?", "three", "one"]
    ];
    ACTS.trivia = { w: 1.6, verb: 'played trivia', run: (v, x) => { const q = pick(TRIVIA), right = Math.random() < .6; return [x.V("Quiz time! " + q[0], 'talk', { lp: 'think' }), x.W(right ? `Easy! ${q[1][0].toUpperCase() + q[1].slice(1)}!` : `Um… ${q[2]}?`, 'think'), x.V(right ? pick(["Correct! You're smart!", "Yep! Well done!"]) : `Close, but it's ${q[1]}!`, right ? 'clap' : 'laugh', { lp: right ? 'cheer' : 'laugh' })]; } };

    /* Three-line news: the Warrior asks the natural follow-up and gets an answer */
    const NEWS = [
      ["A new family moved into the mill house.", "Oh nice! Are they friendly?", "Very! They brought pie to everyone."],
      ["The bridge to the {place} is finally fixed.", "Really? Who fixed it?", "Some dwarves did it in one afternoon!"],
      ["The village is having a festival next week.", "What kind of festival?", "Lanterns, music, and a pie contest!"],
      ["Someone spotted a white stag in the forest.", "A white stag?! What does it mean?", "They say it means good luck for a whole year."],
      ["The old lighthouse lit up by itself last night.", "By itself? Who's in there?", "Nobody's sure. That's the spooky part."],
      ["The healer had twins!", "Twins! Boys or girls?", "One of each. Both have very loud lungs."],
      ["A traveling zoo got stuck in the mud near town.", "Are the animals okay?", "They're fine. The llama's very grumpy, though."]
    ];
    ACTS.news = { w: 1.8, verb: 'caught up on the news', run: (v, x) => { const n = pick(NEWS); return [x.V(n[0], 'talk'), x.W(n[1], 'think'), x.V(n[2], 'talk', { lp: 'listen' })]; } };

    Object.assign(ACT_FX, { wyr: { fun: 2 }, favs: { bond: 1 }, problem: { wisdom: .5, happiness: 2 }, brag: { fun: 2 }, twister: { fun: 2 }, dream: { fun: 1 }, checkin: { bond: 2, sadness: -2 }, trivia: { wisdom: .6 }, news: { wisdom: .2 } });
  })();


  function buildScript(v) {
    const G = W.G, env = (() => { try { return W.getEnv(G); } catch (e) { return {}; } })();
    const h = new Date().getHours(), wpn = W.WEAPONS.find(w => w.id === (G.dna && G.dna.weapon)) || { name: 'sword' };
    const insName = G.instrument && W.INSTRUMENTS ? (W.INSTRUMENTS.find(i => i.id === G.instrument) || { name: 'flute' }).name.toLowerCase() : 'humming';
    const vars = {
      me: G.name, them: v.name, role2: pick(ROLES).n, place: pick(W.LANDSCAPES || [{ name: 'Crystal Grotto' }]).name, time: h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening',
      vthing: pick(['cape', 'boots', 'hat', 'smile', 'style', 'hair']), vthing2: pick(['cape', 'boots', 'hair', 'armor', 'style']), weapon: wpn.name.toLowerCase(), ins: insName,
      age: G.age || 0, monsters: (G.totals && G.totals.monsters) || 0
    };
    const mk = who => (txt, pose, o) => Object.assign({ who, txt: fill(txt, vars), pose }, o || {});
    const x = { V: mk('v'), W: mk('w'), G, env };
    const len = W.VISIT_LEN.find(l => l.id === ((G.settings && G.settings.visitLen) || 'normal')) || W.VISIT_LEN[1];
    const sad = G.stats.sadness > 60 || G.stats.happiness < 25;
    const st = stageOf(G), s = [x.V(pick(Math.random() < .55 ? HI_TO[st] : L.hi), 'wave', { lp: 'wave' }), x.W(pick(sad ? L.hiBackSad : Math.random() < .65 ? HIBACK_BY[st] : L.hiBack), 'wave')];
    const used = new Set(), acts = [];
    let ms = s.reduce((a, l) => a + lineMs(l), 0);
    while (acts.length < len.max) {
      const opts = Object.keys(ACTS).filter(k => !used.has(k) && (!ACTS[k].ok || ACTS[k].ok(v, G, env)));
      if (!opts.length) break;
      let tot = 0; opts.forEach(k => tot += ACTS[k].w); let r = Math.random() * tot, k = opts[0];
      for (const o of opts) { r -= ACTS[o].w; if (r <= 0) { k = o; break; } }
      used.add(k); acts.push(k);
      const lines = ACTS[k].run(v, x);
      if (acts.length > 1 && Math.random() < .45 && lines[0].who === 'v') lines[0].txt = pick(L.filler) + ' ' + lines[0].txt;
      lines.forEach(l => { l.act = k; s.push(l); ms += lineMs(l); });
      if (ms >= len.sec * 1000 - 3500) break;
    }
    s.push(x.V(pick(L.bye), 'wave', { lp: 'wave' }), x.W(pick(Math.random() < .65 ? BYEBACK_BY[st] : L.byeBack), 'wave'));
    v.acts = acts; v.len = len;
    return s;
  }
  function lineMs(l) { return readMs(l.txt, l.long) + FADE + GAP; }

  /* =================== POSES =================== */
  const alt = (t, ms) => Math.floor(t / ms) % 2;
  function poseFor(kind, t, who, v) {
    switch (kind) {
      case 'wave': return { armF: alt(t, 220) ? 2 : 3, eyes: 'happy', mouth: 'grin' };
      case 'talk': return { mouth: alt(t, 160) ? 'open' : 'smile', eyes: 'open', headDy: alt(t, 700) };
      case 'whisper': return { mouth: alt(t, 200) ? 'o' : 'smile', eyes: 'open', headDy: 1 };
      case 'listen': return { mouth: 'smile', eyes: alt(t, 2400) && (t % 2400) < 150 ? 'closed' : 'open', headDy: alt(t, 900) };
      case 'laugh': return { eyes: 'happy', mouth: 'grin', bob: alt(t, 120) ? -1 : 0, headDy: alt(t, 120) };
      case 'think': return { eyes: alt(t, 900) ? 'closed' : 'open', mouth: 'neutral', headDy: 1, armF: 5 };
      case 'point': return { armF: 3, wAng: 90, eyes: 'open', mouth: 'smile', weapon: false };
      case 'shake': return { armF: 1, wAng: 80, eyes: 'happy', mouth: 'smile', bob: alt(t, 160) ? -1 : 0, weapon: false };
      case 'high': return { armF: 2, eyes: 'happy', mouth: 'grin', weapon: false };
      case 'hug': return { armF: 1, armB: 1, eyes: 'happy', mouth: 'smile', weapon: false };
      case 'dance': { const f = alt(t, 260); return { legs: f ? 1 : 2, armF: f ? 2 : 0, armB: f ? 0 : 2, bob: f ? -1 : 0, eyes: 'happy', mouth: 'grin' }; }
      case 'gift': return { armF: 1, eyes: 'happy', mouth: 'smile', weapon: false };
      case 'cheer': return { armF: 2, armB: 2, eyes: 'happy', mouth: 'grin', _dy: -Math.abs(Math.sin(t / 180)) * 3 };
      case 'clap': return { armF: alt(t, 150) ? 1 : 2, armB: alt(t, 150) ? 1 : 2, eyes: 'happy', mouth: 'grin', weapon: false };
      case 'sad': return { eyes: 'sad', mouth: 'neutral', headDy: 1 };
      case 'tired': return { eyes: 'closed', mouth: 'o', headDy: 1, bob: alt(t, 300) ? -1 : 0 };
      case 'jam': { const ins = who === 'w' ? W.G.instrument : v.ins; const p = W.instrumentPose ? W.instrumentPose(ins) : {}; return Object.assign({}, p, { bob: alt(t, 300) ? -1 : 0 }); }
      case 'sing': return { mouth: alt(t, 300) ? 'o' : 'open', eyes: 'happy', armF: 2, bob: alt(t, 400) ? -1 : 0 };
      case 'eat': return { armF: alt(t, 350) ? 5 : 1, mouth: alt(t, 175) ? 'open' : 'smile', eyes: 'happy', weapon: false };
      case 'juggle': return { armF: alt(t, 180) ? 2 : 1, armB: alt(t, 180) ? 1 : 2, eyes: 'open', mouth: 'grin', weapon: false };
      case 'catch': return { armF: alt(t, 600) ? 2 : 1, eyes: 'open', mouth: 'grin', weapon: false };
      case 'rps': return { armF: alt(t, 250) ? 2 : 1, eyes: 'angry', mouth: 'grin', weapon: false, bob: alt(t, 250) ? -1 : 0 };
      case 'strain': return { armF: 1, eyes: 'angry', mouth: 'grin', bob: alt(t, 90) ? -1 : 0, weapon: false };
      case 'run': { const f = alt(t, 90); return { legs: f ? 1 : 2, bob: f ? -1 : 0, armF: f ? 0 : 6, armB: f ? 6 : 0, eyes: 'open', mouth: 'grin' }; }
      case 'pose': return { armF: 2, eyes: 'happy', mouth: 'grin' };
      case 'magic': return { armF: 2, armB: 2, eyes: 'closed', mouth: 'o', bob: alt(t, 200) ? -1 : 0 };
      case 'lookup': return { eyes: 'open', mouth: 'o', armF: 3, wAng: 120, weapon: false };
      case 'look': return { eyes: 'open', mouth: 'o' };
      case 'ready': return { armF: 3, wAng: 40, eyes: 'angry', mouth: 'grin' };
      case 'spar': { const c = (t % 600) / 600; return { armF: c < .5 ? 3 : 1, wAng: c < .5 ? -30 + c * 300 : 120 - (c - .5) * 300, eyes: 'angry', mouth: 'grin', legs: alt(t, 300) ? 1 : 2 }; }
      case 'throw': { const c = (t % 700) / 700; return { armF: c < .3 ? 3 : c < .5 ? 2 : 1, eyes: 'angry', mouth: 'grin', weapon: false }; }
      case 'scared': return { eyes: 'sad', mouth: 'o', bob: alt(t, 110) ? -1 : 0, armF: 2, weapon: false };
      case 'bow': return { headDy: 2, armF: 0, eyes: 'closed', mouth: 'smile' };
    }
    return { eyes: 'open', mouth: 'smile' };
  }

  /* =================== TIMING =================== */
  const expo = () => -Math.log(1 - Math.random());
  V.gap = () => { const G = W.G, f = W.VISIT_FREQ.find(x => x.id === ((G && G.settings.visitFreq) || 'sometimes')); return f ? f.gap : 0; };
  V.reschedule = () => { const g = V.gap(); V.nextAt = g ? performance.now() + g * Math.min(3, Math.max(.25, expo())) : 0; };
  V._script = v => buildScript(v);   /* for testing */
  V.inviteSoon = () => { V.soon = true; V.nextAt = performance.now() + 1500; };
  function homeVisible() { const h = $('v-home'), ov = $('overlay-root'), sh = $('sheet-root'); return h && h.classList.contains('active') && !document.hidden && !(ov && ov.childElementCount) && !(sh && sh.childElementCount); }
  const enemy = () => { const e = W.Enemies && W.Enemies.cur; return e && e.state !== 'leave' && e.state !== 'dead' ? e : null; };
  function canStart(G) { return G && G.stage === 'alive' && !G.needsName && !G.sleeping && !G.ko && !enemy() && A.act !== 'music' && homeVisible(); }

  function begin(now) {
    const v = makeVisitor(), fromRight = A.x < 64, stop = clamp(A.x + (fromRight ? 20 : -20), 14, 114);
    v.x = fromRight ? 142 : -14; v.dir = fromRight ? -1 : 1; v.stop = stop; v.state = 'enter'; v.script = buildScript(v); v.step = -1; v.stepT = 0; v.lockX = A.x; v.t0 = now; v.paused = 0;
    V.cur = v; A.force('look', 180000); A.forced = true;
  }
  function finishVisit(v, now) {
    const G = W.G, fx = { bond: 2, fun: 5, happiness: 4, sadness: -3 };
    (v.acts || []).forEach(a => { const f = ACT_FX[a]; if (f) for (const k in f) fx[k] = (fx[k] || 0) + f[k]; });
    W.Game.applyFx(fx, 1, false);
    let gift = 0;
    if ((v.acts || []).includes('gift')) { gift = Math.floor(rnd(2, 6)); G.coins += gift; try { W.Particles.add({ kind: 'coin', x: A.x, y: GY() - 18, vx: 0, vy: -30, g: 90, life: 900 }); W.audio.play('coin'); } catch (e) { } }
    const T = G.totals; T.visitors = (T.visitors || 0) + 1; T.visitRaces = T.visitRaces || []; if (!T.visitRaces.includes(v.raceId)) T.visitRaces.push(v.raceId);
    (v.acts || []).forEach(a => { T['v_' + a] = (T['v_' + a] || 0) + 1; }); if (v.warrior) T.visitWarriors = (T.visitWarriors || 0) + 1; else T.visitVillagers = (T.visitVillagers || 0) + 1;
    const verbs = (v.acts || []).map(a => ACTS[a].verb + (a === 'gift' && gift ? ` (+${gift} coins)` : ''));
    if (v.foughtWin) verbs.push('beat a monster together');
    const list = verbs.length > 1 ? verbs.slice(0, -1).join(', ') + ' and ' + verbs[verbs.length - 1] : (verbs[0] || 'said hi');
    W.Game.log('event', `👋 ${G.name} met ${v.name} the ${v.title} ${v.e}. They ${list}.`);
    try { if (W.UI && W.UI.hud) W.UI.hud(); } catch (e) { }
    if (W.Game.checkBadges) W.Game.checkBadges(); W.Game.save();
    leave(v, now, 22);
  }
  function leave(v, now, speed) {
    if (W.Bard && W.Bard.playing && W.Bard.playing.who === 'preview') W.Bard.stop();
    v.state = 'leave'; v.dir = v.x < A.x ? -1 : 1; v.speed = speed || 22; v.prop = null;
    A.forced = false; if (!W.G.ko && !W.G.sleeping && !enemy()) A.start('idle', 1200, {}, now);
  }

  /* =================== SPEECH (one speaker at a time, readable, gentle fades) ===================
     Only ONE bubble is ever on screen. A line stays up long enough to read (based on its length),
     fades out, there's a short pause, then the other person answers. Nobody talks over anybody:
     if someone tries to speak while the other bubble is still fresh, they wait their turn. */
  const FADE = 300, GAP = 200, MINSHOW = 1200;
  /* v5.0: each reply stays up about 1.5 s less than before (still long enough to read) */
  const readMs = (txt, long) => long ? 3000 : clamp(350 + String(txt).length * 52, 1500, 5000);
  const VB = document.createElement('div'); VB.id = 'vbubble';
  let vbHide = 0, vbOff = 0, styled = false, wHideT = 0, wFadeT = 0, ours = false;
  const SP = { who: null, shownAt: 0 };
  (function () {
    const wrap = $('screenwrap'); if (wrap) wrap.appendChild(VB);
    const st = document.createElement('style'); st.id = 'vbubble-css';
    st.textContent = [
      '#vbubble{position:absolute;z-index:6;display:none;width:max-content;max-width:64%;pointer-events:none;background:#e2f6ec;color:#1d2a24;border:3px solid #1f6a4c;border-radius:10px;box-shadow:0 3px 0 rgba(10,30,20,.4);opacity:0;transition:opacity .35s ease,left .15s linear,top .15s linear}',
      '#vbubble.show{display:block}', '#vbubble.on{opacity:1;transition:opacity .22s ease-out,left .15s linear,top .15s linear}',
      '#vbubble .vb-sym{display:inline-block;width:1.05em;height:1.05em;vertical-align:-.18em}#vbubble .vb-sym path,#vbubble .vb-sym circle{fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}',
      '#vbubble .vb-sym.f *{stroke:#d8407a}#vbubble .vb-sym.m *{stroke:#2a7ad8}',
      '#vbubble .vb-who{display:block;font-size:.78em;font-weight:900;color:#1f7a55;letter-spacing:.2px;margin-bottom:1px;white-space:nowrap}',
      '#vbubble::before,#vbubble::after{content:"";position:absolute;left:var(--vtail,50%);width:0;height:0;border-style:solid;border-color:transparent}',
      '#vbubble::before{bottom:-11px;margin-left:-9px;border-width:11px 9px 0;border-top-color:#1f6a4c}',
      '#vbubble::after{bottom:-7px;margin-left:-6px;border-width:7px 6px 0;border-top-color:#e2f6ec}',
      /* your Warrior's bubble: soft fade in/out instead of the jumpy pop */
      '#bubble{animation:wbIn .22s ease-out;transition:left .15s linear,top .15s linear,opacity .35s ease}',
      '@keyframes wbIn{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}'
    ].join('\n');
    document.head.appendChild(st);
  })();
  /* name tag icon: a drawn ♀ / ♂ symbol for about half of visitors, otherwise an icon for what they do */
  function badge(v) {
    if (v && v.sym && v.gender) return v.gender === 'female'
      ? '<svg class="vb-sym f" viewBox="0 0 16 16" aria-label="female"><circle cx="8" cy="6" r="4.2"/><path d="M8 10.2V15M5.4 12.8h5.2"/></svg>'
      : '<svg class="vb-sym m" viewBox="0 0 16 16" aria-label="male"><circle cx="6.4" cy="9.6" r="4.2"/><path d="M9.4 6.6L14.4 1.6M10.2 1.6h4.2v4.2"/></svg>';
    return (v && v.e) || '👋';
  }
  function styleLikeWarrior() {
    if (styled) return; const wb = $('bubble'); if (!wb) return; styled = true;
    const cs = getComputedStyle(wb);
    ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'].forEach(p => { if (cs[p]) VB.style[p] = cs[p]; });
  }
  const vVisible = () => VB.classList.contains('on');
  const wVisible = () => { const wb = $('bubble'); return !!(wb && !wb.classList.contains('hidden') && wb.style.opacity !== '0'); };
  let switching = false;                 /* a bubble is fading out so the other person can talk */
  const Q = { v: null, w: null };        /* people waiting for their turn (newest line per person) */
  function fadeV() {
    clearTimeout(vbHide); clearTimeout(vbOff);
    if (!VB.classList.contains('show')) return;
    VB.classList.remove('on'); vbOff = setTimeout(() => VB.classList.remove('show'), FADE + 20);
  }
  function fadeW() {
    clearTimeout(wHideT); clearTimeout(wFadeT);
    const wb = $('bubble'); if (!wb || wb.classList.contains('hidden')) return;
    wb.style.opacity = '0'; wFadeT = setTimeout(() => { wb.classList.add('hidden'); wb.style.opacity = ''; }, FADE + 20);
  }
  const hideV = () => { fadeV(); Q.v = null; };
  const busy = () => switching || ((vVisible() || wVisible()) && performance.now() - SP.shownAt < MINSHOW);
  /* put a line on screen; if the OTHER person's bubble is up, it fades out first, then this one appears */
  function showNow(who, txt, ms, v) {
    const otherUp = who === 'v' ? wVisible() : vVisible();
    const go = () => {
      switching = false;
      SP.who = who; SP.shownAt = performance.now(); A.lastSay = SP.shownAt;
      if (who === 'v') {
        styleLikeWarrior();
        const esc = W.esc || (s => s), vv = v || V.cur || { e: '👋', name: 'Visitor' };
        clearTimeout(vbHide); clearTimeout(vbOff);
        VB.innerHTML = `<span class="vb-who">${badge(vv)} ${esc(vv.name)}</span>${esc(txt)}`;
        VB.classList.add('show'); placeV(true); void VB.offsetWidth; VB.classList.add('on');
        vbHide = setTimeout(fadeV, ms); loop();
      } else {
        ours = true; try { if (W.UI && W.UI.say) W.UI.say(txt, ms); else W.bus.emit('say', txt); } catch (e) { } finally { ours = false; }
      }
    };
    if (otherUp) { switching = true; if (who === 'v') fadeW(); else fadeV(); setTimeout(go, FADE + 40); } else go();
  }
  /* waiting lines take turns: whoever didn't speak last goes next; stale lines are dropped */
  function pump() {
    const now = performance.now();
    ['v', 'w'].forEach(k => { if (Q[k] && now - Q[k].at > 4000) Q[k] = null; });
    if (!Q.v && !Q.w) return;
    if (busy()) return;
    const k = Q.v && Q.w ? (SP.who === 'v' ? 'w' : 'v') : (Q.v ? 'v' : 'w'), p = Q[k]; Q[k] = null;
    showNow(k, p.txt, p.ms, p.v);
  }
  function speakSoon(who, txt, ms, v) { Q[who] = { txt, ms, v, at: performance.now() }; loop(); pump(); }
  const showV = (v, txt, ms) => speakSoon('v', txt, Math.max(ms || 0, readMs(txt)), v);
  const sayW = (txt, ms) => showNow('w', txt, ms);

  /* every Warrior bubble (from anywhere in the game) goes through here */
  if (W.UI && W.UI.say) {
    const say0 = W.UI.say;
    W.UI.say = function (txt, ms) {
      ms = ms || 4200;
      if (!ours) {
        const v = V.cur;
        /* mid-conversation: no random chatter cutting in */
        if (v && (v.state === 'talk' || v.state === 'enter')) return;
        /* someone is still talking, or someone is waiting: take a turn */
        if (busy() || vVisible() || Q.v || Q.w) { speakSoon('w', txt, Math.max(ms, readMs(txt))); return; }
      }
      const wb = $('bubble'); clearTimeout(wHideT); clearTimeout(wFadeT);
      if (wb) wb.style.opacity = '';
      const r = say0.call(this, txt, 600000);          /* the old code would hide it abruptly; we fade it ourselves */
      SP.who = 'w'; SP.shownAt = performance.now(); A.lastSay = SP.shownAt;
      wHideT = setTimeout(fadeW, ms);
      loop();
      return r;
    };
  }

  /* visitor bubble sits above the visitor's head (smoothly follows them) */
  let looping = false;
  function loop() { if (!looping) { looping = true; requestAnimationFrame(frame); } }
  function frame() {
    if (!VB.classList.contains('show') && !V.cur && !Q.v && !Q.w) { looping = false; return; }
    requestAnimationFrame(frame); pump(); placeV(false);
  }
  function placeV(snap) {
    if (!VB.classList.contains('show')) return;
    const cv = $('screen'); if (!cv || !cv.clientWidth) return;
    const v = V.cur, a = v && v.anc, wrapW = cv.parentElement.clientWidth, sx = cv.clientWidth / 128, sy = cv.clientHeight / 114;
    const hx = cv.offsetLeft + (a ? a.headX : (v ? v.x : 64)) * sx, ht = cv.offsetTop + (a ? a.top : 70) * sy, bw = VB.offsetWidth, bh = VB.offsetHeight;
    let L = Math.round(clamp(hx - bw / 2, 6, Math.max(6, wrapW - bw - 6))), T = Math.round(Math.max(6, ht - bh - 14));
    if (W.bubbleDodge) [L, T] = W.bubbleDodge(VB, L, T, hx);   /* v5.5: never cover a monster fight */
    if (snap) VB.style.transition = 'none';
    VB.style.left = L + 'px'; VB.style.top = T + 'px'; VB.style.setProperty('--vtail', Math.round(clamp(hx - L, 14, bw - 14)) + 'px');
    if (snap) { void VB.offsetWidth; VB.style.transition = ''; }
  }

  /* =================== MONSTER DURING A VISIT =================== */
  const BATTLE = {
    warrior: ["Steel out, {me}! Here it comes!", "I've fought worse. Probably.", "Don't let it flank you!", "A {m}! I'll take the flank!", "Back to back, {me}!", "Finally, some action!", "Draw your {weapon}!", "Not on my watch, {m}!"],
    villager: ["I'm just a {item} person but I'll FIGHT!", "Somebody help! Oh wait, that's us!", "Shoo! SHOO!", "A {m}?! I'll help!", "Get away from my friend!", "I've got a {item} and I'm not afraid to throw it!", "Leave {me} alone, you {m}!"],
    kid: ["Eek! A {m}! …I'll throw pebbles!", "I'm helping! I'm HELPING!", "Go away, meanie!"]
  };
  const HITL = { warrior: ["Take that!", "Hyah!", "Got 'em!", "Ha!"], villager: ["Bonk!", "Eat {item}!", "Bullseye!", "Ha!"], kid: ["Pew pew!", "Got it!", "Bonk!"] };
  const MISSL = ["Missed!", "Whoops!", "Darn, too quick!", "Hold still!"];
  const KILLL = ["Ha! Got it!", "One less {m}!", "And STAY out!", "That's how it's done!"];
  const WINV = ["Phew! Great teamwork!", "We showed that {m}!", "Did you see that?!", "Teamwork makes the dream work!"];
  const WINW = ["We make a great team!", "Thanks for the help!", "High five, partner!", "You were amazing!"];
  const FLEDV = ["Phew, it's gone.", "Is it gone? …It's gone.", "Next time, we'll get it!"];
  const FLEDW = ["Yeah… next time.", "Thanks for sticking around!", "At least we're okay!"];
  const kindOf = v => v.warrior ? 'warrior' : v.kid ? 'kid' : 'villager';
  function bvars(v, e) { const G = W.G, wpn = W.WEAPONS.find(w => w.id === (G.dna && G.dna.weapon)) || { name: 'sword' }; return { m: e ? e.k.name.toLowerCase() : 'monster', me: G.name, item: v.item, weapon: wpn.name.toLowerCase() }; }
  function startBattle(v, e, now) {
    v.prev = v.state === 'enter' ? 'enter' : 'talk'; v.state = 'battle'; v.bT = now; v.foe = e; v.nextAtk = now + 1100 + rnd(0, 500); v.atks = 0; v.prop = null;
    const T = W.G.totals; T.visitFights = (T.visitFights || 0) + 1;
    showV(v, fill(pick(BATTLE[kindOf(v)]), bvars(v, e)), 2200);
    try { W.Particles.add({ kind: 'excl', x: v.x, y: GY() - 26, vy: -2, life: 700 }); } catch (er) { }
  }
  function battleSpot(v, e) {
    const sg = Math.sign(e.x - A.x) || 1;
    if (v.warrior) { let t = e.x + sg * 13; if (t < 8 || t > 120) t = A.x - sg * 15; return clamp(t, 8, 120); }
    return clamp(A.x - sg * 14, 8, 120);                     /* villagers & kids throw from behind your Warrior */
  }
  /* finishing blow: sent through the game's own "tap a monster" code so all the normal rewards happen */
  function tapEnemy(e) {
    const wrap = $('screenwrap'), cv = $('screen'); if (!wrap || !cv) return false;
    const r = cv.getBoundingClientRect(); if (!r.width) return false;
    const cx = r.left + e.x / 128 * r.width, cy = r.top + (e.y - e.k.h / 2) / 114 * r.height, T = W.G.totals, b0 = T.bonks || 0, w0 = T.bonkWins || 0;
    let ev; try { ev = new PointerEvent('pointerdown', { clientX: cx, clientY: cy, bubbles: true, cancelable: true }); } catch (er) { ev = new MouseEvent('pointerdown', { clientX: cx, clientY: cy, bubbles: true, cancelable: true }); }
    wrap.dispatchEvent(ev);
    T.bonks = b0; T.bonkWins = w0;                          /* the visitor did it, not your finger */
    return true;
  }
  function creditJournal(v) {
    const J = W.G.journal; if (!J || !J.length) return; const now = Date.now();
    [J[0], J[J.length - 1]].forEach(j => { if (j && now - (j.t || 0) < 4000 && /and you beat/.test(j.txt)) j.txt = j.txt.replace('and you beat', `and ${v.name} the ${v.title} beat`); });
  }
  function visitorAttack(v, e, now) {
    const kind = kindOf(v), p = kind === 'warrior' ? .62 : kind === 'kid' ? .38 : .48, landed = Math.random() < p;
    v.atks++;
    if (kind !== 'warrior') v.proj = { x0: v.x, y0: GY() - 14, x1: e.x, y1: e.y - e.k.h / 2, t0: now, dur: 380, item: v.item };
    const resolve = () => {
      const cur = W.Enemies && W.Enemies.cur; if (cur !== e || e.state === 'leave' || e.state === 'dead' || V.cur !== v) return;
      const vars = bvars(v, e);
      if (!landed) { if (Math.random() < .5) showV(v, pick(MISSL), 1200); try { W.Particles.add({ kind: 'sparkle', x: e.x + rnd(-4, 4), y: e.y - e.k.h / 2, vy: -6, life: 400 }); } catch (er) { } return; }
      const t = performance.now();
      if (e.hp > 1 && !(v.atks === 1 && e.state !== 'fight' && Math.random() < .5)) {
        e.hp--; e.hitT = t; try { W.audio.play('hit'); W.Particles.burst('star', e.x, e.y - e.k.h / 2, 3, { speed: 22, life: 450 }); } catch (er) { }
        if (Math.random() < .6) showV(v, fill(pick(HITL[kind]), vars), 1300);
      } else {
        /* either the finishing blow, or a first hit that gives a scared Warrior the courage to fight */
        const finishing = e.hp <= 1;
        tapEnemy(e);
        if (finishing) { v.killed = true; const T = W.G.totals; T.visitKills = (T.visitKills || 0) + 1; creditJournal(v); showV(v, fill(pick(KILLL), vars), 1800); }
        else showV(v, "C'mon, {me}! Together!".replace('{me}', W.G.name), 1600);
      }
    };
    if (v.proj) setTimeout(resolve, 380); else resolve();
  }
  function endBattle(v, now, won) {
    const vars = bvars(v, v.foe);
    v.state = v.prev === 'enter' ? 'enter' : 'talk'; v.paused += now - v.bT; v.foe = null; v.proj = null; v.lockX = A.x;
    v.stop = clamp(A.x + (v.x >= A.x ? 20 : -20), 14, 114);
    if (won) v.foughtWin = true;
    /* a quick chat about what just happened, then the visit carries on */
    const after = [{ who: 'v', txt: fill(pick(won ? WINV : FLEDV), vars), pose: won ? 'cheer' : 'talk', lp: won ? 'cheer' : 'listen' }, { who: 'w', txt: fill(pick(won ? WINW : FLEDW), vars), pose: won ? 'high' : 'talk', near: won, fx: won ? 'high' : null }];
    if (v.state === 'talk') { v.script.splice(Math.max(0, v.step + 1), 0, ...after); v.stepT = now - 99999; }
    else v.script.splice(2, 0, ...after);
    A.force('look', 180000); A.forced = true;
    if (W.Game.checkBadges) W.Game.checkBadges();
  }

  /* =================== PER FRAME =================== */
  const upd0 = A.update;
  A.update = function (now, G, env) {
    const r = upd0.apply(this, arguments);
    try { tick(now, G); } catch (e) { console.error(e); V.cur = null; A.forced = false; hideV(); }
    return r;
  };
  function tick(now, G) {
    const v = V.cur;
    if (!v) {
      const g = V.gap(); if (!g && !V.soon) return;
      if (!V.nextAt) V.reschedule();
      if (now < V.nextAt) return;
      if (!canStart(G)) { V.nextAt = now + 8000; return; }
      V.soon = false; begin(now); V.reschedule(); return;
    }
    const dt = Math.min(100, now - (v.lt || now)) / 1000; v.lt = now;
    const cap = (v.len ? v.len.sec : 22) * 2500 + 30000;
    if (v.state !== 'leave' && v.state !== 'battle' && now - v.t0 - v.paused > cap) { leave(v, now, 30); }
    if (now - v.t0 > cap + 120000) { V.cur = null; A.forced = false; hideV(); return; }
    /* asleep or knocked out: say goodbye */
    if (v.state !== 'leave' && (G.sleeping || G.ko)) { showV(v, G.ko ? `Oh no! Hang in there, ${G.name}! I'll get a healer!` : "Shh… sweet dreams. Bye!", 2200); leave(v, now, G.ko ? 46 : 22); }
    /* a monster turned up mid-visit */
    const e = enemy();
    if (e && (v.state === 'enter' || v.state === 'talk')) startBattle(v, e, now);
    if (v.state === 'battle') {
      const cur = W.Enemies && W.Enemies.cur;
      if (!cur || cur !== v.foe || cur.state === 'leave' || cur.state === 'dead') { endBattle(v, now, !!(cur && cur.state === 'dead') || (!cur && v.killed) || (cur && cur.state === 'dead')); }
      else {
        const tx = battleSpot(v, cur), d = tx - v.x;
        v.x += Math.sign(d) * Math.min(Math.abs(d), 40 * dt); v.walk = Math.abs(d) > .8; v.dir = cur.x >= v.x ? 1 : -1;
        if (!v.walk) {
          const kind = kindOf(v), t = now - v.t0;
          v.pose = kind === 'warrior' ? (now - (v.lastSwing || 0) < 600 ? poseFor('spar', t, 'v', v) : poseFor('ready', t, 'v', v)) : kind === 'kid' && cur.state !== 'fight' ? poseFor(now - (v.lastSwing || 0) < 500 ? 'throw' : 'scared', t, 'v', v) : poseFor(now - (v.lastSwing || 0) < 500 ? 'throw' : 'ready', t, 'v', v);
          if (now > v.nextAtk && ['standoff', 'fight', 'scare'].includes(cur.state)) { v.nextAtk = now + 1000 + rnd(0, 600); v.lastSwing = now; visitorAttack(v, cur, now); }
        }
      }
      if (v.walk) walkPose(v, now);
      return;
    }
    if (v.state === 'enter') {
      const d = v.stop - v.x; v.x += Math.sign(d) * Math.min(Math.abs(d), 24 * dt); v.dir = d >= 0 ? 1 : -1; v.walk = true;
      A.x = v.lockX; A.dir = v.x > A.x ? 1 : -1;
      if (Math.abs(d) < .6) { v.state = 'talk'; v.walk = false; v.dir = A.x > v.x ? 1 : -1; v.step = -1; v.stepT = now; }
    }
    if (v.state === 'talk') {
      A.x = v.lockX; A.dir = v.x > A.x ? 1 : -1; A.forced = true;
      const cur = v.script[v.step], dur = cur ? lineMs(cur) : 0;
      const fresh = busy() || Q.v || Q.w;
      if ((v.step < 0 || now - v.stepT > dur) && !fresh) {
        v.step++; v.stepT = now;
        if (v.step >= v.script.length) { finishVisit(v, now); }
        else onLine(v, v.script[v.step], now, G);
      }
      if (V.cur && v.state === 'talk') {
        const ln = v.script[v.step], t = now - v.t0;
        if (ln) {
          /* move closer for handshakes / hugs, back to talking distance otherwise */
          const side = v.stop >= A.x ? 1 : -1, tx = ln.near ? A.x + side * 11 : v.stop, d = tx - v.x;
          if (Math.abs(d) > .4) { v.x += Math.sign(d) * Math.min(Math.abs(d), 30 * dt); }
          v.dir = A.x > v.x ? 1 : -1;
          const vp = ln.who === 'v' ? ln.pose : (ln.lp || 'listen'), wp = ln.who === 'w' ? ln.pose : (ln.lp || 'listen');
          v.pose = poseFor(vp, t, 'v', v);
          A.pose = Object.assign({}, A.pose, poseFor(wp, t + 90, 'w', v)); if (A.pose._dy) A.dy = A.pose._dy;
          if ((ln.fx === 'notes' || ln.fx === 'jam' || ln.pose === 'sing') && Math.floor(t / 400) !== Math.floor((t - 50) / 400)) { try { W.Particles.add({ kind: 'note', x: (A.x + v.x) / 2 + rnd(-10, 10), y: GY() - 26, vy: -14, vx: rnd(-6, 6), life: 1300, col: pick(['#ffd84a', '#7ee8c8', '#ff9ad0', '#9bb8ff']) }); } catch (e) { } }
          if (ln.fx === 'race' && Math.floor(t / 160) !== Math.floor((t - 50) / 160)) { try { W.Particles.add({ kind: 'puff', x: A.x + rnd(-4, 4), y: GY() - 1, vy: -4, vx: rnd(-8, 8), life: 500 }); W.Particles.add({ kind: 'puff', x: v.x + rnd(-4, 4), y: GY() - 1, vy: -4, vx: rnd(-8, 8), life: 500 }); } catch (e) { } }
        }
      }
    }
    if (v.state === 'leave') {
      v.x += v.dir * (v.speed || 22) * dt; v.walk = true;
      if (v.x < -20 || v.x > 148) { V.cur = null; hideV(); }
    }
    if (v.walk) walkPose(v, now);
  }
  function walkPose(v, now) { const f = alt(now, 170); v.pose = { legs: f ? 1 : 2, bob: f ? -1 : 0, armF: f ? 0 : 6, armB: f ? 6 : 0, eyes: 'open', mouth: 'smile', weapon: v.state === 'battle' && v.warrior }; }
  function onLine(v, ln, now, G) {
    const ms = lineMs(ln);
    v.prop = ln.prop || null; v.propT = now;
    const rd = readMs(ln.txt, ln.long); if (ln.who === 'v') showNow('v', ln.txt, rd, v); else sayW(ln.txt, rd);
    const mid = (A.x + v.x) / 2;
    try {
      switch (ln.fx) {
        case 'high': W.Particles.burst('star', mid, GY() - 22, 6, { speed: 24, life: 500 }); W.audio.play('hit'); break;
        case 'shake': W.Particles.burst('sparkle', mid, GY() - 12, 5, { speed: 16, life: 500 }); break;
        case 'hug': for (let i = 0; i < 3; i++) W.Particles.add({ kind: 'heart', x: mid + rnd(-4, 4), y: GY() - 26, vy: -12, life: 1100 }); W.audio.play('pet'); break;
        case 'laugh': W.Particles.add({ kind: 'heart', x: A.x, y: GY() - 26, vy: -12, life: 1000 }); break;
        case 'spar': W.audio.play('hit'); setTimeout(() => W.audio.play('hit'), 300); W.Particles.burst('sparkle', mid, GY() - 16, 8, { speed: 26, life: 400 }); break;
        case 'photo': case 'sparkle': W.Particles.burst('sparkle', ln.fx === 'photo' ? mid : A.x, GY() - 18, 8, { speed: 22, life: 600 }); W.audio.play('select'); break;
        case 'magic': W.Particles.burst('star', A.x, GY() - 30, 7, { speed: 20, life: 700 }); W.Particles.burst('sparkle', v.x, GY() - 22, 6, { speed: 18, life: 600 }); W.audio.play('select'); break;
        case 'heal': W.Particles.burst('sparkle', A.x, GY() - 16, 10, { speed: 18, life: 800 }); W.audio.play('heal'); break;
        case 'gift': W.Particles.burst('star', A.x, GY() - 24, 4, { speed: 16, life: 600 }); W.audio.play('coin'); break;
        case 'eat': W.audio.play('eat'); break;
        case 'jam': if (W.Bard && G.settings.sfx !== false && !v.jammed) { v.jammed = true; W.Bard.preview(G.instrument, { tier: Math.min(3, Math.floor((G.age || 0) / 10) + 1), maxBeats: 12 }); } break;
      }
      if (ln.pose === 'cheer' || ln.pose === 'laugh') W.Particles.add({ kind: 'heart', x: ln.who === 'w' ? A.x : v.x, y: GY() - 26, vy: -12, life: 1000 });
    } catch (e) { }
  }

  /* =================== DRAWING =================== */
  let drawing = false;
  const rend0 = A.render;
  A.render = function () { drawing = true; try { return rend0.apply(this, arguments); } finally { drawing = false; } };
  const front0 = W.drawSceneFront;
  W.drawSceneFront = function (ctx, env, t) {
    const v = V.cur;
    if (drawing && v) { const m = ctx.getTransform(); try { drawVisitor(ctx, v, t); } catch (e) { console.error(e); } finally { ctx.setTransform(m); ctx.globalAlpha = 1; } }
    return front0.apply(this, arguments);
  };
  function drawVisitor(ctx, v, t) {
    const pose = Object.assign({ eyes: 'open', mouth: 'smile' }, v.pose || {});
    if (!v.warrior && pose.weapon == null && !pose.instrument) pose.weapon = false;
    if (v.warrior && v.state === 'battle') pose.weapon = true;
    const m = ctx.getTransform();
    const anc = W.drawWarrior(ctx, v.dna, { x: v.x, y: GY() + (pose._dy || 0), dir: v.dir, age: v.age, t, pose, traits: v.traits, build: v.build, pers: {} });
    ctx.setTransform(m); ctx.globalAlpha = 1;
    if (anc) v.anc = { headX: anc.headX, top: anc.top };
    /* props: juggling balls, a ball for catch, things thrown at monsters */
    ctx.save(); ctx.scale(2, 2);
    const dot = (x, y, c, r) => { ctx.fillStyle = '#1a1222'; ctx.fillRect(Math.round(x - r - .5), Math.round(y - r - .5), r * 2 + 1, r * 2 + 1); ctx.fillStyle = c; ctx.fillRect(Math.round(x - r), Math.round(y - r), r * 2, r * 2); };
    if (v.prop === 'juggle' && anc) { for (let i = 0; i < 3; i++) { const a = t / 260 + i * 2.09, x = v.x + Math.cos(a) * 5, y = anc.top - 6 - Math.abs(Math.sin(a)) * 9; dot(x, y, ['#ff5a7a', '#ffd84a', '#4aa8ff'][i], 1); } }
    if (v.prop === 'ball' && anc && A.anc) { const ph = ((t - (v.propT || 0)) % 1200) / 1200, there = Math.floor((t - (v.propT || 0)) / 1200) % 2, x0 = there ? A.x : v.x, x1 = there ? v.x : A.x, k = ph, x = x0 + (x1 - x0) * k, y = GY() - 16 - Math.sin(k * Math.PI) * 18; dot(x, y, '#ff6a3a', 1.5); }
    if (v.proj) { const k = (performance.now() - v.proj.t0) / v.proj.dur; if (k >= 1) v.proj = null; else { const P = v.proj, x = P.x0 + (P.x1 - P.x0) * k, y = P.y0 + (P.y1 - P.y0) * k - Math.sin(k * Math.PI) * 10; dot(x, y, { baguette: '#d8a060', turnip: '#e8e0f0', fish: '#7ab8e0', hammer: '#9aa4b4', pebble: '#9a948a' }[P.item] || '#c8a070', 1.2); } }
    ctx.restore();
  }

  /* =================== SETTINGS > VISITORS =================== */
  let savedScroll = null;
  const scrollers = el => { const out = []; for (let n = el; n && n !== document.documentElement; n = n.parentElement) { const cs = getComputedStyle(n); if (/(auto|scroll)/.test(cs.overflowY) || n.scrollTop > 0) out.push(n); } out.push(document.scrollingElement || document.documentElement); return out; };
  /* Go to Home without the Settings page jumping first, and come back to the same spot later */
  function goHomeSteady(ev) {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); if (ev.currentTarget && ev.currentTarget.blur) ev.currentTarget.blur(); }
    const view = $('v-settings'), pos = view ? scrollers(view).map(el => [el, el.scrollTop]) : [];
    savedScroll = { pos, at: Date.now() };
    const until = performance.now() + 2000;
    const hold = () => { if (!view || !view.classList.contains('active') || performance.now() > until) return; pos.forEach(([el, t]) => { if (Math.abs(el.scrollTop - t) > 1) el.scrollTop = t; }); requestAnimationFrame(hold); };
    requestAnimationFrame(hold);
    const home = document.querySelector('#tabs [data-tab="home"]'); if (home) home.click();
  }
  function restoreScroll() {
    if (!savedScroll || Date.now() - savedScroll.at > 180000) return; const s = savedScroll; savedScroll = null;
    const go = () => s.pos.forEach(([el, t]) => { el.scrollTop = t; }); go(); requestAnimationFrame(go); setTimeout(go, 120);
  }
  function inject() {
    const host = $('v-settings'); if (!host) return;
    /* the monster "Summon one now" button: same no-jump treatment */
    const en = $('e-now'); if (en && !en.dataset.steady) { en.dataset.steady = '1'; en.onclick = ev => { if (W.audio) { W.audio.init(); W.audio.play('tap'); } if (W.Enemies) W.Enemies.summonSoon(); goHomeSteady(ev); setTimeout(() => { try { W.UI.toast('Something is coming… 👀', 2500); } catch (er) { } }, 650); }; }
    if ($('vz-freq')) return;
    const anchor = $('e-freq') || $('t-type'); if (!anchor) return;
    const card = anchor.closest('.card'); if (!card) return;
    const G = W.G, s = G.settings, cur = s.visitFreq || 'sometimes', curL = s.visitLen || 'normal', T = G.totals || {}, esc = W.esc || (x => x);
    const wrapEl = document.createElement('div');
    wrapEl.innerHTML = `<h2 class="sec">Visitors</h2><div class="card" id="vz-card">
      <div class="lbl" style="margin-top:0">How often villagers and warriors stop by</div>
      <select id="vz-freq">${W.VISIT_FREQ.map(f => `<option value="${f.id}" ${cur === f.id ? 'selected' : ''}>${f.name}${f.hint ? ` (${f.hint})` : ''}</option>`).join('')}</select>
      <div class="lbl">How long they stay</div>
      <select id="vz-len">${W.VISIT_LEN.map(f => `<option value="${f.id}" ${curL === f.id ? 'selected' : ''}>${f.name} (${f.hint})</option>`).join('')}</select>
      <div class="muted" style="margin-top:6px">Bakers, farmers, bards, healers, kids and warriors of every race wander by and hang out with ${esc(G.name)}. They chat, tell jokes and riddles, share stories and snacks, play catch, rock-paper-scissors and music, dance, race, arm wrestle, swap gifts, spar and more. Longer visits mean more activities. If a monster shows up while they're here, they stay and help fight it. Everyone looks different. <b>${T.visitors || 0}</b> visitors so far.</div>
      <button class="btn block" id="vz-now" style="margin-top:10px">👋 Invite someone now</button></div>`;
    card.after(...wrapEl.childNodes);
    $('vz-freq').onchange = e => { s.visitFreq = e.target.value; W.Game.save(); V.reschedule(); if (W.audio) W.audio.play('select'); const f = W.VISIT_FREQ.find(x => x.id === s.visitFreq); try { W.UI.toast(s.visitFreq === 'off' ? 'No more visitors. Peace and quiet!' : `Visitors will come ${f.name.toLowerCase()}.`, 2500); } catch (er) { } };
    $('vz-len').onchange = e => { s.visitLen = e.target.value; W.Game.save(); if (W.audio) W.audio.play('select'); const f = W.VISIT_LEN.find(x => x.id === s.visitLen); try { W.UI.toast(`Visits will be ${f.name.toLowerCase()} (${f.hint}).`, 2500); } catch (er) { } };
    $('vz-now').onclick = ev => { if (W.audio) { W.audio.init(); W.audio.play('tap'); } V.inviteSoon(); goHomeSteady(ev); setTimeout(() => { try { W.UI.toast('Someone\'s coming to say hi! 👋', 2600); } catch (er) { } }, 650); };
  }
  const host = $('v-settings');
  if (host && window.MutationObserver) {
    new MutationObserver(() => { inject(); if (host.classList.contains('active')) restoreScroll(); }).observe(host, { childList: true, subtree: true });
    new MutationObserver(() => { if (host.classList.contains('active')) restoreScroll(); }).observe(host, { attributes: true, attributeFilter: ['class'] });
  }

  /* =================== BADGES =================== */
  if (W.BADGES) {
    const has = id => W.BADGES.some(b => b.id === id), T = G => G.totals || {}, n = (G, k) => T(G)[k] || 0;
    const add = b => { if (!has(b.id)) W.BADGES.push(Object.assign({ secret: false }, b)); };
    const cnt = (tier, id, e, nm, d, key, k) => add({ cat: 'heart', tier, id, e, n: nm, d, t: G => n(G, key) >= k, p: G => [Math.min(n(G, key), k), k] });
    cnt(1, 'newfriend', '👋', 'New Friend', 'Meet your first visitor.', 'visitors', 1);
    cnt(2, 'socialite', '🫂', 'Social Butterfly', 'Meet 25 visitors.', 'visitors', 25);
    cnt(3, 'mayor', '🎖️', 'Town Favorite', 'Meet 100 visitors.', 'visitors', 100);
    add({ cat: 'heart', tier: 2, id: 'allraces', e: '🌍', n: 'Friends Everywhere', d: 'Meet a visitor of every race.', t: G => (T(G).visitRaces || []).length >= W.RACE_ORDER.length, p: G => [(T(G).visitRaces || []).length, W.RACE_ORDER.length] });
    cnt(1, 'bandmates', '🎶', 'Bandmates', 'Play music with 5 visitors.', 'v_jam', 5);
    cnt(1, 'handshaker', '🤝', 'Firm Handshake', 'Shake hands with 10 visitors.', 'v_shake', 10);
    cnt(1, 'comedian', '😂', 'Tough Crowd', 'Hear 10 jokes from visitors.', 'v_joke', 10);
    cnt(1, 'sparmate', '⚔️', 'Sparring Partner', 'Have 5 friendly spars with visiting warriors.', 'v_spar', 5);
    cnt(1, 'giftee', '🎁', 'Thoughtful Neighbors', 'Receive 5 gifts from visitors.', 'v_gift', 5);
    cnt(1, 'riddler', '🧩', 'Riddle Me This', 'Trade 5 riddles with visitors.', 'v_riddle', 5);
    cnt(1, 'rpschamp', '✌️', 'Rock, Paper, Pals', 'Play rock-paper-scissors 5 times.', 'v_rps', 5);
    cnt(1, 'snackbuddy', '🧁', 'Snack Buddies', 'Share 5 snacks with visitors.', 'v_snack', 5);
    cnt(2, 'hugger', '🤗', 'Big Hugger', 'Hug 10 visitors.', 'v_hug', 10);
    cnt(2, 'teamup', '🛡️', 'Team-Up', 'Fight 3 monsters alongside a visitor.', 'visitFights', 3);
    cnt(3, 'unlikelyhero', '🥖', 'Unlikely Hero', 'Let a visitor land the final blow on 5 monsters.', 'visitKills', 5);
  }
})();
} catch (e) { console.error("Warrior: visitors.js failed to start", e); }

/* ===================================== FILE: extras.js ===================================== */
try {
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
} catch (e) { console.error("Warrior: extras.js failed to start", e); }

/* ===================================== FILE: help.js ===================================== */
try {
/* Warrior — up-to-date help text (v4.7)
   1. How to Play: matches everything the game does now. Counts (scenes, monsters, mini-games, instruments,
      badges, themes, accidents) are read live from the game, so they stay correct after future updates.
   2. Settings > Wandering Monsters: accurate description. Loads last. */
(function () {
  'use strict';
  if (!window.W || !W.UI) return;
  const UI = W.UI, esc = W.esc || (s => String(s));
  const count = {
    scenes: () => (W.LANDSCAPES || []).length,
    monsters: () => Object.keys(W.ENEMY_KINDS || {}).length,
    games: () => Object.keys((W.MG && W.MG.GAMES) || {}).length,
    instruments: () => (W.INSTRUMENTS || []).length,
    badges: () => (W.BADGES || []).length,
    themes: () => (W.THEMES || []).length,
    transitions: () => (W.TRANSITIONS || []).length,
    ailments: () => Object.keys(W.AILMENTS || {}).length
  };
  const grownDay = 10;

  UI.howTo = function () {
    const G = W.G || {}, nm = esc(G.name || 'your Warrior');
    const sec = (icon, title, body) => `<p>${icon} <b>${title}</b> ${body}</p>`;
    UI.sheet(`<h3>❓ How to play</h3><div class="sub">Raise ${nm} from a tiny egg to a legend.</div>
      <div class="card">
        ${sec('🍖', 'Take care of them.', 'Feed, Drink, Clean, Play, Train and Sleep keep the six meters up (Belly, Water, Fun, Energy, Clean, Health). Hungry, dirty or bored Warriors get sad, sick or grumpy. <b>Tap any meter</b> to see its exact number for 2 seconds.')}
        ${sec('⭐☠️', 'Share your real day.', 'Report good or bad news. Your Warrior reacts in a new, surprising way every time: growth, injuries, scars, new skills and mood swings.')}
        ${sec('🌅', 'They grow up.', `Every 24 hours they age a day and their personality shifts. At <b>day ${grownDay}</b> they find a <b>life path</b> (Brawler, Sage, Guardian…) and are considered grown.`)}
        ${sec('💬', 'They talk.', 'Speech bubbles pop up right over their head. What they say depends on their mood, personality, life path and the weather.')}
        ${sec('👋', 'Visitors stop by.', 'Villagers and warriors of every race wander past and hang out for a few seconds. They chat, joke, shake hands, high-five, dance, play music together, trade gifts, spar or bow, then go on their way. Everyone looks different. Set how often in Settings > Visitors.')}
        ${sec('🤕', `${count.ailments()} kinds of little accidents.`, 'Stubbed toes, poison ivy, bug bites, bee stings, splinters, sniffles and more. Each one takes some Health, changes how they look and move (limping, scratching, sneezing, wobbling…) and slowly drains Health until you tap <b>Heal</b>.')}
        ${sec('🌦️', 'Real weather.', 'Set your location in Settings and the scene matches your sky, updated every minute. They shiver in the cold, sweat in the heat and play in snow and rain.')}
        ${sec('🏞️', `${count.scenes()} places to live.`, 'Tap the mountain button on the device to pick the scenery and the device frame color. Outdoor places react to weather and time of day. Indoors (the Starship and the Haunted Manor) and on the Moon there\'s no rain or snow, but day and night still change.')}
        ${sec('😴', 'Bedtime.', 'Tap Sleep and they crawl into a little tent with Z\'s floating out. With Auto bedtime on, they also turn in at night (10 pm–7 am) when tired.')}
        ${sec('👹', `${count.monsters()} wandering monsters.`, `They sneak onto the home screen at random times. Brave Warriors fight; timid ones hide and the monster makes mischief. <b>Monsters hurt:</b> bigger ones hit harder, and Strength, Courage, level and age protect your Warrior. <b>Tap a monster to bonk it</b> and help! Wins pay coins. In Settings you choose how often they come and whether tough monsters wait until day ${grownDay}.`)}
        ${sec('🎵', `${count.instruments()} instruments.`, 'Your Warrior makes up songs while wandering. Squeaky at first, masterpieces by old age. Under 20 energy they play short sleepy songs and yawn halfway through; at 12 or below they\'re too tired to play. Switch instruments for free in Settings.')}
        ${sec('🎮', `${count.games()} mini-games.`, 'Under Play, including Star Catcher, Fishing Pond, Goblin Whack, Archery Range, Rune Echo and Lava Leap. They earn coins and boost stats, and remember your best scores.')}
        ${sec('🪙', 'Coins.', 'Earn them from games, monsters, training, good news, visitor gifts and daily check-ins. Spend them on food, drinks and renaming (tap the name at the top).')}
        ${sec('🏅', `${count.badges()} badges.`, 'Across Care, Growth, Heart, Games, World and Style, plus secret ones. Bronze, silver and gold badges pay out coins.')}
        ${sec('📖', 'Journal.', 'Everything that happens is saved by day, newest at the top.')}
        ${sec('🎨', 'Make it yours.', `${count.themes()} color themes and ${count.transitions()} screen transitions in Settings. The transitions always match your theme.`)}
        ${sec('⌄', 'Closing pop-ups.', 'Tap the round arrow button at the top of any pop-up to close it.')}
        ${sec('👆', 'Little things.', 'Tap your Warrior to poke them. Tap the flame light on the device to see what they need.')}
        ${sec('💾', 'Back up.', 'Settings > Backup saves a file or code so you never lose them.')}
        ${sec('🛟', 'No game over.', 'Warriors never die. If health hits zero they get knocked out. Use Heal to revive them.')}
      </div><button class="btn gold block" id="ht-ok">Got it</button>`);
    const b = document.getElementById('ht-ok'); if (b) b.onclick = () => UI.closeSheet();
  };

  /* ---------- Wandering Monsters description ---------- */
  function fixMonsterText() {
    const sel = document.getElementById('e-freq'); if (!sel) return;
    const d = sel.nextElementSibling; if (!d || !d.classList.contains('muted') || d.dataset.fixed) return;
    const G = W.G || {}, nm = esc(G.name || 'Your Warrior'), beaten = (G.totals && G.totals.monsters) || 0;
    d.dataset.fixed = '1';
    d.innerHTML = `${count.monsters()} kinds of monsters wander onto the home screen at random times. Each one shows up before any repeat. ` +
      `Some only appear in the right place or weather (crabs at the beach, Yeti Cubs in the cold, wisps at night). ` +
      `${nm} fights them or hides depending on how brave they are. <b>Tap a monster to bonk it!</b> Beating one pays coins and XP. ` +
      `Monsters only come while you're on the home screen and ${nm} is awake. <b>${beaten}</b> beaten so far.`;
  }
  const host = document.getElementById('v-settings');
  if (host && window.MutationObserver) new MutationObserver(fixMonsterText).observe(host, { childList: true, subtree: true });
  fixMonsterText();
})();
} catch (e) { console.error("Warrior: help.js failed to start", e); }
