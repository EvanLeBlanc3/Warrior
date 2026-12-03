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
