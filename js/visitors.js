/* Warrior — passing visitors (v4.7)
   Villagers and warriors of every race wander by, stop to hang out with your Warrior for a few seconds,
   then walk off. Every visitor looks different (random race, gender, age, hair, armor, colors).
   They chat, shake hands, laugh, high-five, dance, play music together, trade gifts, spar or bow.
   Settings > Visitors sets how often they come. Loads after anim.js (and after enemies files). */
(function () {
  'use strict';
  if (!window.W || !W.Anim || !W.Game) return;
  const A = W.Anim, GY = () => W.GROUND_Y, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const V = W.Visitors = { cur: null, nextAt: 0, soon: false };

  W.VISIT_FREQ = [
    { id: 'off', name: 'Never', gap: 0 },
    { id: 'rarely', name: 'Rarely', gap: 15 * 60e3, hint: 'about every 15 minutes' },
    { id: 'sometimes', name: 'Sometimes', gap: 6 * 60e3, hint: 'about every 6 minutes' },
    { id: 'often', name: 'Often', gap: 2.5 * 60e3, hint: 'every couple of minutes' },
    { id: 'constantly', name: 'Constantly', gap: 50e3, hint: 'about every minute' }
  ];
  const ROLES = [
    { n: 'baker', e: '🥖' }, { n: 'farmer', e: '🌾' }, { n: 'merchant', e: '💰' }, { n: 'bard', e: '🎻' }, { n: 'fisher', e: '🎣' },
    { n: 'blacksmith', e: '⚒️' }, { n: 'healer', e: '🌿' }, { n: 'scholar', e: '📚' }, { n: 'traveler', e: '🎒' }, { n: 'gardener', e: '🌻' },
    { n: 'mail carrier', e: '✉️' }, { n: 'kid', e: '🧒', kid: true }
  ];
  const NAMES = ['Pip', 'Bramble', 'Odo', 'Mira', 'Tobias', 'Fern', 'Grizzle', 'Lark', 'Juniper', 'Hollis', 'Quill', 'Rosie', 'Thane', 'Wren', 'Bolt', 'Clover', 'Dax', 'Ember', 'Fizz', 'Gus', 'Hazel', 'Ivo', 'Jasper', 'Kip', 'Lulu', 'Mungo', 'Nell', 'Ozzie', 'Pebble', 'Ragna', 'Sprout', 'Tilda', 'Ulf', 'Vera', 'Wally', 'Yara', 'Zed'];

  /* ---------- what they say (lots of variety) ---------- */
  const L = {
    hi: ['Well hello there!', 'Oh! A fellow adventurer!', 'Hey you! Nice day, huh?', 'Greetings, friend!', 'Ho there, traveler!', 'Oh hi! Didn\'t see you there.', 'Yo! What\'s up?', 'Good {time}!', 'Psst! Hey!', 'Fancy meeting you here!', 'Ahoy!', 'Howdy, partner!'],
    hiBack: ['Hi! I\'m {me}!', 'Hey there, {them}!', 'Oh, hello! Welcome!', 'Hiya! Nice to meet you!', 'Greetings! I am {me} the brave!', 'Hello, friend!', 'Hey! Love your {thing}!', 'Ahoy to you too!', 'Well met!'],
    talk: [
      ['Did you hear? The {role2} found a giant turnip.', 'A GIANT turnip?! Amazing.'],
      ['The weather\'s been {wx} lately, hasn\'t it?', 'Tell me about it!'],
      ['I\'m off to the market. Need anything?', 'Maybe a snack… or ten.'],
      ['I heard there\'s a dragon nearby…', 'Dragons don\'t scare me! …much.'],
      ['Your armor is so shiny!', 'Thanks! I polish it every day!'],
      ['I lost my hat somewhere around here.', 'I\'ll keep an eye out!'],
      ['What brings you to these parts?', 'Adventure! And snacks.'],
      ['Have you ever seen a two-headed frog?', 'No… but now I want to!'],
      ['I\'ve walked SO far today.', 'Your feet must be tired!'],
      ['Know any good jokes?', 'Why did the knight run? Night was falling!'],
      ['The stars were amazing last night.', 'I counted a million! Then fell asleep.'],
      ['My cat learned a new trick.', 'Cats know tricks?!'],
      ['They say there\'s treasure under the old oak.', 'I\'m digging there tomorrow!'],
      ['You look strong! Been training?', 'Every day! Look at these muscles!'],
      ['I\'m writing a song about heroes.', 'Can I be in it? Please?'],
      ['Ever been to the {place}?', 'Not yet, but it\'s on my list!']
    ],
    jokes: ['What do you call a lazy kangaroo? A pouch potato!', 'Why don\'t skeletons fight? No guts!', 'What\'s a goblin\'s favorite snack? Goblin-cakes!', 'Why did the scarecrow get a medal? Outstanding in his field!', 'What do dragons eat? Fire-crackers!', 'How does a knight say goodbye? Sir-ender!'],
    laughBack: ['HAHAHA! Good one!', '*snort* That\'s terrible. I love it!', 'Hehehe! Tell me another!', 'Ha! I\'m stealing that one.', 'BAHAHA!'],
    shake: ['Let\'s shake on it, friend!', 'Pleasure to meet you!', 'A handshake for good luck!', 'Friends?'],
    shakeBack: ['Friends!', 'Strong grip!', 'The pleasure is mine!', 'Deal!'],
    high: ['High five!', 'Up top!', 'Gimme five!'],
    highBack: ['YEAH!', '*SMACK!* Ow! Worth it!', 'Woo-hoo!'],
    jam: ['Wanna make some music?', 'Let\'s jam together!', 'I\'ve got a tune, join in!'],
    jamBack: ['Let\'s rock!', 'One, two, three, four!', 'I\'ll play the harmony!'],
    jamEnd: ['We should start a band!', 'That was beautiful!', 'Encore! Encore!'],
    dance: ['Wanna dance? I know a jig!', 'Dance party!', 'Bet you can\'t do the goblin shuffle!'],
    danceBack: ['Watch my moves!', 'Oh, it\'s ON!', 'Spin! Spin! Spin!'],
    gift: ['Here, I brought you something!', 'Take this, for good luck!', 'A little gift from the village!', 'I had extra. It\'s yours!'],
    giftBack: ['For me?! Thank you!', 'Wow, you\'re so kind!', 'I\'ll treasure it forever!', 'You\'re the best!'],
    spar: ['Care for a friendly spar?', 'Show me your moves!', 'Let\'s test our blades!'],
    sparBack: ['En garde!', 'Ha! Prepare yourself!', 'Friendly, right? RIGHT?'],
    sparEnd: ['Good match!', 'You\'re tough!', 'We\'re evenly matched!'],
    bow: ['*bows politely*', 'Honored to meet a fellow warrior.', 'May your blade stay sharp.'],
    bowBack: ['*bows back*', 'The honor is mine.', 'And may your shield stay strong.'],
    bye: ['Well, I\'d better be off!', 'See you around!', 'Gotta go, take care!', 'Bye now!', 'Until next time, friend!', 'Off I go! Adventure awaits!', 'Stay safe out there!', 'Catch you later!'],
    byeBack: ['Bye! Come back soon!', 'See ya!', 'Take care, {them}!', 'Safe travels!', 'Bye bye!'],
    flee: ['Yikes! A monster! Bye!', 'Nope! I\'m outta here!', 'Good luck with THAT!']
  };
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));

  /* ---------- making a visitor ---------- */
  function makeVisitor() {
    const G = W.G, warrior = Math.random() < .35, role = warrior ? null : pick(ROLES), race = pick(W.RACE_ORDER), gender = Math.random() < .5 ? 'male' : 'female';
    const dna = W.makeDNA(Math.floor(Math.random() * 4294967295), gender, race, { weapon: pick(W.WEAPONS).id });
    const age = role && role.kid ? Math.floor(rnd(2, 4)) : warrior ? Math.floor(rnd(12, 80)) : Math.floor(rnd(6, 95));
    const rc = (W.RACES[race] || {}).name || race;
    return {
      dna, age, warrior, role, race: rc, raceId: race, name: pick(NAMES), e: warrior ? '⚔️' : role.e,
      title: warrior ? `${rc} warrior` : `${rc} ${role.n}`, ins: (W.INSTRUMENTS && W.INSTRUMENTS.length) ? pick(W.INSTRUMENTS).id : null,
      traits: Math.random() < .3 && W.TRAITS ? [pick(Object.keys(W.TRAITS))] : [], build: Math.floor(rnd(-1, 2))
    };
  }
  function chooseAct(v) {
    const G = W.G, opts = [['talk', 4], ['joke', 2.5], ['shake', 2.5], ['high', 2], ['dance', 1.6], ['gift', v.warrior ? .6 : 2]];
    if (G.instrument && W.Bard && v.ins && v.age >= 4) opts.push(['jam', 2]);
    if (v.warrior && (G.age || 0) >= 3) { opts.push(['spar', 2]); opts.push(['bow', 1.5]); }
    let tot = 0; opts.forEach(o => tot += o[1]); let r = Math.random() * tot; for (const o of opts) { r -= o[1]; if (r <= 0) return o[0]; } return 'talk';
  }
  function buildScript(v, act) {
    const G = W.G, wx = (() => { try { const e = W.getEnv(G); return e.kind === 'rain' ? 'rainy' : e.kind === 'snow' ? 'snowy' : e.hot ? 'hot' : e.cold ? 'chilly' : 'lovely'; } catch (e) { return 'lovely'; } })();
    const h = new Date().getHours(), vars = { me: G.name, them: v.name, role2: pick(ROLES).n, wx, place: pick(W.LANDSCAPES || [{ name: 'Crystal Grotto' }]).name, thing: pick(['cape', 'boots', 'hair', 'smile', 'style']), time: h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening' };
    const s = [], V2 = (k, who, pose) => s.push({ who, txt: fill(pick(L[k]), vars), pose });
    V2('hi', 'v', 'wave'); V2('hiBack', 'w', 'wave');
    switch (act) {
      case 'talk': { const t = pick(L.talk); s.push({ who: 'v', txt: fill(t[0], vars), pose: 'talk' }); s.push({ who: 'w', txt: fill(t[1], vars), pose: 'talk' }); break; }
      case 'joke': s.push({ who: 'v', txt: pick(L.jokes), pose: 'talk' }); V2('laughBack', 'w', 'laugh'); s.push({ who: 'v', txt: pick(['Hehehe!', 'I knew you\'d like it!', 'Ha! Classic.']), pose: 'laugh' }); break;
      case 'shake': V2('shake', 'v', 'shake'); V2('shakeBack', 'w', 'shake'); break;
      case 'high': V2('high', 'v', 'high'); V2('highBack', 'w', 'high'); break;
      case 'dance': V2('dance', 'v', 'dance'); V2('danceBack', 'w', 'dance'); s.push({ who: 'v', txt: pick(['Woo!', 'You\'ve got moves!', 'Look at us go!']), pose: 'dance' }); break;
      case 'gift': V2('gift', 'v', 'gift'); V2('giftBack', 'w', 'cheer'); break;
      case 'jam': V2('jam', 'v', 'jam'); V2('jamBack', 'w', 'jam'); s.push({ who: 'v', txt: '♪ ♫ ♪', pose: 'jam', long: true }); V2('jamEnd', 'w', 'cheer'); break;
      case 'spar': V2('spar', 'v', 'ready'); V2('sparBack', 'w', 'ready'); s.push({ who: 'v', txt: '*CLANG! CLANG!*', pose: 'spar' }); V2('sparEnd', 'w', 'bow'); break;
      case 'bow': V2('bow', 'v', 'bow'); V2('bowBack', 'w', 'bow'); break;
    }
    V2('bye', 'v', 'wave'); V2('byeBack', 'w', 'wave');
    return s;
  }

  /* ---------- poses ---------- */
  const alt = (t, ms) => Math.floor(t / ms) % 2;
  function poseFor(kind, t, who, v) {
    switch (kind) {
      case 'wave': return { armF: alt(t, 220) ? 2 : 3, eyes: 'happy', mouth: 'grin' };
      case 'talk': return { mouth: alt(t, 160) ? 'open' : 'smile', eyes: 'open', headDy: alt(t, 700) };
      case 'laugh': return { eyes: 'happy', mouth: 'grin', bob: alt(t, 120) ? -1 : 0, headDy: alt(t, 120) };
      case 'shake': return { armF: 1, wAng: 80, eyes: 'happy', mouth: 'smile', bob: alt(t, 160) ? -1 : 0, weapon: false };
      case 'high': return { armF: 2, eyes: 'happy', mouth: 'grin', weapon: false };
      case 'dance': { const f = alt(t, 260); return { legs: f ? 1 : 2, armF: f ? 2 : 0, armB: f ? 0 : 2, bob: f ? -1 : 0, eyes: 'happy', mouth: 'grin' }; }
      case 'gift': return { armF: 1, eyes: 'happy', mouth: 'smile', weapon: false };
      case 'cheer': return { armF: 2, armB: 2, eyes: 'happy', mouth: 'grin', _dy: -Math.abs(Math.sin(t / 180)) * 3 };
      case 'jam': { const ins = who === 'w' ? W.G.instrument : v.ins; const p = W.instrumentPose ? W.instrumentPose(ins) : {}; return Object.assign({}, p, { bob: alt(t, 300) ? -1 : 0 }); }
      case 'ready': return { armF: 3, wAng: 40, eyes: 'angry', mouth: 'grin' };
      case 'spar': { const c = (t % 600) / 600; return { armF: c < .5 ? 3 : 1, wAng: c < .5 ? -30 + c * 300 : 120 - (c - .5) * 300, eyes: 'angry', mouth: 'grin', legs: alt(t, 300) ? 1 : 2 }; }
      case 'bow': return { headDy: 2, armF: 0, eyes: 'closed', mouth: 'smile' };
    }
    return { eyes: 'open', mouth: 'smile' };
  }

  /* ---------- timing ---------- */
  const expo = () => -Math.log(1 - Math.random());
  V.gap = () => { const G = W.G, f = W.VISIT_FREQ.find(x => x.id === ((G && G.settings.visitFreq) || 'sometimes')); return f ? f.gap : 0; };
  V.reschedule = () => { const g = V.gap(); V.nextAt = g ? performance.now() + g * Math.min(3, Math.max(.25, expo())) : 0; };
  V.inviteSoon = () => { V.soon = true; V.nextAt = performance.now() + 1500; };
  function homeVisible() { const h = document.getElementById('v-home'), ov = document.getElementById('overlay-root'), sh = document.getElementById('sheet-root'); return h && h.classList.contains('active') && !document.hidden && !(ov && ov.childElementCount) && !(sh && sh.childElementCount); }
  function canStart(G) { return G && G.stage === 'alive' && !G.needsName && !G.sleeping && !G.ko && !(W.Enemies && W.Enemies.cur) && A.act !== 'music' && homeVisible(); }

  function begin(now) {
    const G = W.G, v = makeVisitor(), fromRight = A.x < 64, stop = Math.max(14, Math.min(114, A.x + (fromRight ? 20 : -20)));
    v.x = fromRight ? 142 : -14; v.dir = fromRight ? -1 : 1; v.stop = stop; v.state = 'enter'; v.act = chooseAct(v); v.script = buildScript(v, v.act); v.step = -1; v.stepT = 0; v.lockX = A.x; v.t0 = now;
    V.cur = v; A.force('look', 60000); A.forced = true;
  }
  function finishVisit(v, now, fled) {
    const G = W.G;
    if (!fled) {
      const fx = { bond: 2, fun: 5, happiness: 4, sadness: -3 }, out = W.Game.applyFx(fx, 1, false); let gift = 0;
      if (v.act === 'gift') { gift = Math.floor(rnd(2, 6)); G.coins += gift; try { W.Particles.add({ kind: 'coin', x: A.x, y: GY() - 18, vx: 0, vy: -30, g: 90, life: 900 }); W.audio.play('coin'); } catch (e) { } }
      const T = G.totals; T.visitors = (T.visitors || 0) + 1; T.visitRaces = T.visitRaces || []; if (!T.visitRaces.includes(v.raceId)) T.visitRaces.push(v.raceId);
      T['v_' + v.act] = (T['v_' + v.act] || 0) + 1; if (v.warrior) T.visitWarriors = (T.visitWarriors || 0) + 1; else T.visitVillagers = (T.visitVillagers || 0) + 1;
      const verb = { talk: 'had a nice chat', joke: 'laughed at silly jokes', shake: 'shook hands', high: 'high-fived', dance: 'danced a jig', gift: `traded gifts (+${gift} coins)`, jam: 'played music together', spar: 'had a friendly spar', bow: 'bowed to each other' }[v.act];
      W.Game.log('event', `👋 ${G.name} met ${v.name} the ${v.title} ${v.e} and they ${verb}.`);
      try { if (W.UI && W.UI.hud) W.UI.hud(); } catch (e) { }
      if (W.Game.checkBadges) W.Game.checkBadges(); W.Game.save();
    }
    if (W.Bard && W.Bard.playing && W.Bard.playing.who === 'preview') W.Bard.stop();
    v.state = 'leave'; v.dir = v.x < A.x ? -1 : 1; v.speed = fled ? 50 : 22;
    A.forced = false; A.start('idle', 1200, {}, now);
  }

  /* ---------- per-frame ---------- */
  const upd0 = A.update;
  A.update = function (now, G, env) {
    const r = upd0.apply(this, arguments);
    try { tick(now, G); } catch (e) { console.error(e); V.cur = null; A.forced = false; }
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
    if (now - v.t0 > 45000) { V.cur = null; A.forced = false; return; }
    if (v.state !== 'leave' && ((W.Enemies && W.Enemies.cur) || G.sleeping || G.ko)) { v.bubble = { txt: pick(L.flee), until: now + 1500 }; finishVisit(v, now, true); }
    if (v.state === 'enter') {
      const d = v.stop - v.x; v.x += Math.sign(d) * Math.min(Math.abs(d), 24 * dt); v.dir = d >= 0 ? 1 : -1; v.walk = true;
      A.x = v.lockX; A.dir = v.x > A.x ? 1 : -1;
      if (Math.abs(d) < .6) { v.state = 'talk'; v.walk = false; v.dir = A.x > v.x ? 1 : -1; v.step = -1; v.stepT = now; }
    }
    if (v.state === 'talk') {
      A.x = v.lockX; A.dir = v.x > A.x ? 1 : -1;
      const cur = v.script[v.step], dur = cur ? (cur.long ? 3600 : Math.max(1500, 900 + cur.txt.length * 38)) : 0;
      if (v.step < 0 || now - v.stepT > dur) {
        v.step++; v.stepT = now;
        if (v.step >= v.script.length) { finishVisit(v, now, false); }
        else {
          const ln = v.script[v.step];
          if (ln.who === 'v') v.bubble = { txt: ln.txt, until: now + (ln.long ? 3600 : Math.max(1500, 900 + ln.txt.length * 38)) };
          else { W.bus.emit('say', ln.txt); A.lastSay = now; }
          if (ln.pose === 'jam' && W.Bard && W.G.settings.sfx !== false && !v.jammed) { v.jammed = true; try { W.Bard.preview(G.instrument, { tier: Math.min(3, Math.floor((G.age || 0) / 10) + 1), maxBeats: 12 }); } catch (e) { } }
          if (ln.pose === 'high' && ln.who === 'w') { try { W.Particles.burst('star', (A.x + v.x) / 2, GY() - 22, 6, { speed: 24, life: 500 }); W.audio.play('hit'); } catch (e) { } }
          if (ln.pose === 'shake' && ln.who === 'w') { try { W.Particles.burst('sparkle', (A.x + v.x) / 2, GY() - 12, 5, { speed: 16, life: 500 }); } catch (e) { } }
          if (ln.pose === 'spar') { try { W.audio.play('hit'); setTimeout(() => W.audio.play('hit'), 300); W.Particles.burst('sparkle', (A.x + v.x) / 2, GY() - 16, 8, { speed: 26, life: 400 }); } catch (e) { } }
          if (ln.pose === 'laugh' || ln.pose === 'cheer') { try { W.Particles.add({ kind: 'heart', x: A.x, y: GY() - 26, vy: -12, life: 1000 }); } catch (e) { } }
        }
      }
      if (V.cur && v.state === 'talk') {
        const ln = v.script[v.step], t = now - v.t0;
        if (ln) { v.pose = poseFor(ln.pose, t, 'v', v); A.pose = Object.assign({}, A.pose, poseFor(ln.pose, t + 90, 'w', v)); if (A.pose._dy) { A.dy = A.pose._dy; } }
        if (ln && (ln.pose === 'jam' || ln.pose === 'dance') && Math.floor(t / 400) !== Math.floor((t - 50) / 400)) { try { W.Particles.add({ kind: 'note', x: (A.x + v.x) / 2 + rnd(-10, 10), y: GY() - 26, vy: -14, vx: rnd(-6, 6), life: 1300, col: pick(['#ffd84a', '#7ee8c8', '#ff9ad0', '#9bb8ff']) }); } catch (e) { } }
      }
    }
    if (v.state === 'leave') {
      v.x += v.dir * (v.speed || 22) * dt; v.walk = true;
      if (v.x < -20 || v.x > 148) V.cur = null;
    }
    if (v.walk) { const f = alt(now, 170); v.pose = { legs: f ? 1 : 2, bob: f ? -1 : 0, armF: f ? 0 : 6, armB: f ? 6 : 0, eyes: 'open', mouth: 'smile' }; }
  }

  /* ---------- drawing ---------- */
  let drawing = false;
  const rend0 = A.render;
  A.render = function () { drawing = true; try { return rend0.apply(this, arguments); } finally { drawing = false; } };
  const front0 = W.drawSceneFront;
  W.drawSceneFront = function (ctx, env, t) {
    const v = V.cur;
    if (drawing && v) { try { drawVisitor(ctx, v, t); } catch (e) { console.error(e); } }
    return front0.apply(this, arguments);
  };
  function drawVisitor(ctx, v, t) {
    const pose = Object.assign({ eyes: 'open', mouth: 'smile' }, v.pose || {}); if (!v.warrior && pose.weapon == null && !pose.instrument) pose.weapon = false;
    const m = ctx.getTransform();
    const anc = W.drawWarrior(ctx, v.dna, { x: v.x, y: GY() + (pose._dy || 0), dir: v.dir, age: v.age, t, pose, traits: v.traits, build: v.build, pers: {} });
    ctx.setTransform(m); ctx.globalAlpha = 1;
    if (!anc) return;
    /* role badge over their head while they hang out */
    if (v.state === 'talk' && !v.bubble) { ctx.font = '10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(v.e, anc.headX * 2, anc.top * 2 - 2); }
    const b = v.bubble; if (!b || performance.now() > b.until) { v.bubble = null; return; }
    bubble(ctx, b.txt, anc.headX * 2, anc.top * 2 - 4, `${v.e} ${v.name}`);
  }
  function wrap(ctx, txt, maxW) { const words = txt.split(' '), lines = []; let cur = ''; words.forEach(w => { const tst = cur ? cur + ' ' + w : w; if (ctx.measureText(tst).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tst; }); if (cur) lines.push(cur); return lines.slice(0, 3); }
  function bubble(ctx, txt, x, y, who) {
    ctx.save(); ctx.font = 'bold 9px sans-serif';
    const lines = wrap(ctx, txt, 104), lh = 10, w = Math.min(118, Math.max(46, ...lines.map(l => ctx.measureText(l).width)) + 12), h = lines.length * lh + 15;
    let bx = Math.round(Math.max(3, Math.min(253 - w, x - w / 2))), by = Math.round(Math.max(3, y - h - 6));
    ctx.fillStyle = 'rgba(20,12,40,.9)'; ctx.fillRect(bx - 1, by - 1, w + 2, h + 2);
    ctx.fillStyle = '#fffaf0'; ctx.fillRect(bx, by, w, h); ctx.fillStyle = '#e8dcc8'; ctx.fillRect(bx, by + h - 2, w, 2);
    const tx = Math.max(bx + 6, Math.min(bx + w - 8, x)); ctx.fillStyle = '#fffaf0'; ctx.fillRect(tx - 3, by + h, 6, 2); ctx.fillRect(tx - 1, by + h + 2, 3, 2);
    ctx.fillStyle = '#7a4ab8'; ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'left'; ctx.fillText(who, bx + 5, by + 9);
    ctx.fillStyle = '#2a1a38'; ctx.font = 'bold 9px sans-serif'; lines.forEach((l, i) => ctx.fillText(l, bx + 5, by + 19 + i * lh));
    ctx.restore();
  }

  /* ---------- Settings > Visitors ---------- */
  function inject() {
    if (document.getElementById('vz-freq')) return;
    const anchor = (document.getElementById('e-freq') || document.getElementById('t-type')); if (!anchor) return;
    const card = anchor.closest('.card'); if (!card) return;
    const G = W.G, s = G.settings, cur = s.visitFreq || 'sometimes', T = G.totals || {};
    const wrapEl = document.createElement('div');
    wrapEl.innerHTML = `<h2 class="sec">Visitors</h2><div class="card" id="vz-card">
      <div class="lbl" style="margin-top:0">How often villagers and warriors stop by</div>
      <select id="vz-freq">${W.VISIT_FREQ.map(f => `<option value="${f.id}" ${cur === f.id ? 'selected' : ''}>${f.name}${f.hint ? ` (${f.hint})` : ''}</option>`).join('')}</select>
      <div class="muted" style="margin-top:6px">Bakers, farmers, bards, kids and warriors of every race wander by and hang out with ${W.esc ? W.esc(G.name) : G.name} for a few seconds. They chat, tell jokes, shake hands, high-five, dance, play music together, trade gifts, spar or bow, then go on their way. Everyone looks different. <b>${T.visitors || 0}</b> visitors so far.</div>
      <button class="btn block" id="vz-now" style="margin-top:10px">👋 Invite someone now</button></div>`;
    card.after(...wrapEl.childNodes);
    document.getElementById('vz-freq').onchange = e => { s.visitFreq = e.target.value; W.Game.save(); V.reschedule(); if (W.audio) W.audio.play('select'); const f = W.VISIT_FREQ.find(x => x.id === s.visitFreq); try { W.UI.toast(s.visitFreq === 'off' ? 'No more visitors. Peace and quiet!' : `Visitors will come ${f.name.toLowerCase()}.`, 2500); } catch (er) { } };
    document.getElementById('vz-now').onclick = () => {
      if (W.audio) { W.audio.init(); W.audio.play('tap'); } V.inviteSoon();
      const home = document.querySelector('#tabs [data-tab="home"], #tabs [data-t="home"], #tabs [data-v="home"], #tabs .tab[data-id="home"]');
      if (home) home.click();
      try { W.UI.toast(home ? 'Someone\'s coming to say hi! 👋' : 'Head to Home: someone\'s on the way! 👋', 2600); } catch (er) { }
    };
  }
  const host = document.getElementById('v-settings');
  if (host && window.MutationObserver) new MutationObserver(inject).observe(host, { childList: true, subtree: true });

  /* ---------- badges ---------- */
  if (W.BADGES) {
    const has = id => W.BADGES.some(b => b.id === id), T = G => G.totals || {}, n = (G, k) => T(G)[k] || 0;
    const add = b => { if (!has(b.id)) W.BADGES.push(Object.assign({ secret: false }, b)); };
    add({ cat: 'heart', tier: 1, id: 'newfriend', e: '👋', n: 'New Friend', d: 'Meet your first visitor.', t: G => n(G, 'visitors') >= 1 });
    add({ cat: 'heart', tier: 2, id: 'socialite', e: '🫂', n: 'Social Butterfly', d: 'Meet 25 visitors.', t: G => n(G, 'visitors') >= 25, p: G => [Math.min(n(G, 'visitors'), 25), 25] });
    add({ cat: 'heart', tier: 3, id: 'mayor', e: '🎖️', n: 'Town Favorite', d: 'Meet 100 visitors.', t: G => n(G, 'visitors') >= 100, p: G => [Math.min(n(G, 'visitors'), 100), 100] });
    add({ cat: 'heart', tier: 2, id: 'allraces', e: '🌍', n: 'Friends Everywhere', d: 'Meet a visitor of every race.', t: G => (T(G).visitRaces || []).length >= W.RACE_ORDER.length, p: G => [(T(G).visitRaces || []).length, W.RACE_ORDER.length] });
    add({ cat: 'heart', tier: 1, id: 'bandmates', e: '🎶', n: 'Bandmates', d: 'Play music with 5 visitors.', t: G => n(G, 'v_jam') >= 5, p: G => [Math.min(n(G, 'v_jam'), 5), 5] });
    add({ cat: 'heart', tier: 1, id: 'handshaker', e: '🤝', n: 'Firm Handshake', d: 'Shake hands with 10 visitors.', t: G => n(G, 'v_shake') >= 10, p: G => [Math.min(n(G, 'v_shake'), 10), 10] });
    add({ cat: 'heart', tier: 1, id: 'comedian', e: '😂', n: 'Tough Crowd', d: 'Hear 10 jokes from visitors.', t: G => n(G, 'v_joke') >= 10, p: G => [Math.min(n(G, 'v_joke'), 10), 10] });
    add({ cat: 'heart', tier: 1, id: 'sparmate', e: '⚔️', n: 'Sparring Partner', d: 'Have 5 friendly spars with visiting warriors.', t: G => n(G, 'v_spar') >= 5, p: G => [Math.min(n(G, 'v_spar'), 5), 5] });
    add({ cat: 'heart', tier: 1, id: 'giftee', e: '🎁', n: 'Thoughtful Neighbors', d: 'Receive 5 gifts from visitors.', t: G => n(G, 'v_gift') >= 5, p: G => [Math.min(n(G, 'v_gift'), 5), 5] });
  }
})();
