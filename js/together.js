/* Warrior — Together (v5.7). Loads last, after companion.js.
   1. The companion notices how your Warrior is doing (sleepy, hungry, thirsty, dirty, bored, sad, sick, hurt,
      low health, very happy, very strong, very close) and says something about it, often with a reply from your
      Warrior. They act on it too: yawning along, hugging, flexing, dancing.
   2. More care reactions: petting, eating, drinking, washing, training and healing. When your Warrior eats or
      drinks, the companion can react to the actual food or drink.
   3. Personal space: anyone can walk past or behind anyone, and stand close by, but nobody stays standing right
      in front of someone else. After about a second, the companion or visitor steps aside.
   Every line waits its turn: only one speech bubble is ever on screen. */
(function () {
  'use strict';
  if (!window.W || !W.Anim || !W.Game || !W.UI) return;
  const A = W.Anim, $ = id => document.getElementById(id);
  const pick = a => a[Math.floor(Math.random() * a.length)], rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const C = W.Companion || null, TALK = W.CMP_TALK || null;
  const TAG = '\u2063\u2063';
  const readMs = txt => clamp(350 + String(txt).length * 52, 1500, 5000);
  const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
  const cmpOn = () => !!(C && C.active && C.active());
  const visitor = () => (W.Visitors && W.Visitors.cur) || null;
  const enemy = () => { const e = W.Enemies && W.Enemies.cur; return e && e.k && e.state !== 'leave' && e.state !== 'dead' ? e : null; };
  function homeVisible() { const h = $('v-home'), ov = $('overlay-root'), sh = $('sheet-root'); return !!(h && h.classList.contains('active') && !document.hidden && !(ov && ov.childElementCount) && !(sh && sh.childElementCount)); }
  function rel() { const c = C.get(), d = ((c && c.age) || 0) - ((W.G && W.G.age) || 0); return d >= 8 ? 'older' : d <= -8 ? 'younger' : 'peer'; }
  function vars(extra) { const c = C.get() || {}, G = W.G; return Object.assign({ c: c.name || 'Friend', me: G.name }, extra || {}); }

  /* =================== WHAT THE COMPANION SAYS ABOUT YOUR WARRIOR =================== */
  /* each entry is a conversation: [who, line]. 'c' = companion, 'w' = your Warrior */
  const STAT = {
    sleepy: {
      older: [[['c', 'You can barely keep your eyes open, {me}.'], ['w', "I'm fine. I'm totally… *yawn*… fine."], ['c', 'Bed. Now. Warrior orders.']], [['c', 'Rest is training too. Go lie down.'], ['w', 'Five more minutes…']], [['c', 'Even heroes need sleep, {me}.']]],
      younger: [[['c', "Are you sleepy? You're doing the droopy face."], ['w', "I don't have a droopy face."], ['c', "You're doing it right now!"]], [['c', '*yaaawn* …Now I’m sleepy too. Thanks, {me}.']], [['c', 'Want me to keep watch while you nap?'], ['w', 'Would you? Thanks, {c}.']]],
      peer: [[['c', 'You just yawned so big I saw your lunch.'], ['w', 'Rude. Accurate, but rude.']], [['c', "Nap race? First one asleep wins."], ['w', "You're on. Zzz…"]], [['c', "You look like a zombie, {me}. A tired zombie."]]]
    },
    hungry: {
      older: [[['c', 'When did you last eat, {me}?'], ['w', '…What day is it?'], ['c', 'Food. Now.']], [['c', "Your stomach is louder than a troll's snore."]], [['c', 'An empty belly makes a shaky sword arm.']]],
      younger: [[['c', 'Your tummy just growled at me!'], ['w', "That wasn't me. That was… a bear."]], [['c', 'Should we get snacks? Please say snacks.']], [['c', 'I can hear your belly from here, {me}!']]],
      peer: [[['c', 'Was that thunder, or your stomach?'], ['w', 'Stomach. Definitely stomach.']], [['c', "You're staring at that rock like it's a sandwich."], ['w', 'It does look kind of crunchy.']], [['c', 'Someone feed {me} before they eat my boots.']]]
    },
    thirsty: {
      older: [[['c', 'Your lips are cracked, {me}. Drink something.'], ['w', 'I was getting to it.']], [['c', 'Water first. Adventures later.']], [['c', "You can't fight thirsty. Trust me."]]],
      younger: [[['c', 'You look like a dried-up raisin!'], ['w', 'A heroic raisin, thank you.']], [['c', 'Want to share a juice? …You can have most of it.']], [['c', 'Drink something, {me}! You’re all crunchy!']]],
      peer: [[['c', 'You sound like sandpaper, {me}.'], ['w', '*croak* …Water, please.']], [['c', 'Someone get this warrior a drink!']], [['c', "Last one to the water barrel is a slime."], ['w', '*too thirsty to run*']]]
    },
    dirty: {
      older: [[['c', 'When did you last wash, {me}?'], ['w', '…Does rain count?'], ['c', 'No.']], [['c', 'A clean warrior is a healthy warrior. Bath time.']], [['c', "I've smelled goblin caves fresher than you right now."]]],
      younger: [[['c', 'Phew! {me}, you smell like old socks!'], ['w', "I'll have you know these socks are vintage."]], [['c', 'Are those flies following you?!']], [['c', "Can I help wash you? I'll bring bubbles!"]]],
      peer: [[['c', 'Stand downwind, {me}. Please.'], ['w', 'This is my natural scent.'], ['c', "Nature is crying."]], [['c', 'I can see a mud mustache on you.']], [['c', 'Bath. Now. For both our sakes.']]]
    },
    bored: {
      older: [[['c', "You look bored. Want to hear a story from my glory days?"], ['w', '…Maybe a game instead?'], ['c', 'Rude. But fair.']], [['c', 'A bored warrior gets into trouble. Go play something.']], [['c', 'When I was bored, I polished my {cw}. You could too.'], ['w', "I'd rather play a game."]]],
      younger: [[['c', "I'm bored. Are you bored? Let's do something!"], ['w', 'Like what?'], ['c', "Anything! Everything! Let's go!"]], [['c', 'Wanna play? Please? Pleeeease?']], [['c', "Let's play a game! I'll even let you win. Maybe."]]],
      peer: [[['c', "I'm so bored I counted the grass."], ['w', 'How many?'], ['c', 'Lost count at seven.']], [['c', 'Wanna play a game? Loser does pushups.']], [['c', "You've been staring at that cloud for an hour."], ['w', 'It looks like a sandwich.']]]
    },
    sad: {
      older: [[['c', 'Hey. Rough day?'], ['w', '…Yeah.'], ['c', "Sit with me. You don't have to talk."]], [['c', "Even the bravest warriors have sad days. It's okay."], ['w', 'Thanks, {c}.']], [['c', "I'm right here, {me}. Always."]]],
      younger: [[['c', 'Are you sad, {me}? Do you want a hug?'], ['w', '…Yeah. I really do.']], [['c', "I made you a flower crown! Well, it's mostly weeds."], ['w', "It's perfect. Thank you."]], [['c', "Don't be sad! I'll do my silly dance!"]]],
      peer: [[['c', 'You okay? You seem down.'], ['w', 'Just one of those days.'], ['c', 'Then we ride it out together.']], [['c', 'Want me to tell a terrible joke? It might help.'], ['w', 'Okay. Hit me.'], ['c', "What's a ghost's favorite fruit? Boo-berries."], ['w', '…Heh. That was terrible.']], [['c', 'Hey. I’m glad you’re my friend, {me}.']]]
    },
    sick: {
      older: [[['c', "You're burning up, {me}. Lie down."], ['w', "I'm okay… mostly…"]], [['c', 'Someone tap Heal for this one. Please.']], [['c', "I'll keep watch. You just rest."]]],
      younger: [[['c', 'Are you sick? You look green. Greener than usual.'], ['w', '*sniffle* …Maybe a little.']], [['c', 'I’ll make you soup! …Do we have soup?']], [['c', 'Get better soon, okay? Promise?']]],
      peer: [[['c', "Don't sneeze on me, {me}."], ['w', '*ACHOO!*'], ['c', '…Thanks for that.']], [['c', 'You look terrible. Like, really terrible. Get some healing.']], [['c', "I'll fight the monsters today. You just rest."]]]
    },
    hurt: {
      older: [[['c', "Let me see that. Hmm. You'll live."], ['w', 'That’s reassuring?']], [['c', 'Walk it off slowly. Or better, get it healed.']], [['c', 'Every warrior limps sometimes. Heal up.']]],
      younger: [[['c', 'Are you hurt?! Does it hurt a lot?'], ['w', "Only when I move. Or breathe."]], [['c', 'I’ll kiss it better! …Or maybe the healer should.']], [['c', 'You’re so brave, {me}. Even hurt.']]],
      peer: [[['c', "You're limping, {me}."], ['w', "It's a cool new walk."], ['c', "It's really not."]], [['c', 'Lean on me. Come on.']], [['c', 'Need me to carry your {mw}?']]]
    },
    lowhp: {
      older: [[['c', "You look worn out, {me}. Heal up before the next fight."]], [['c', 'Your health is low. No heroics today.']]],
      younger: [[['c', "{me}, you don't look so good… Are you okay?"], ['w', "I'll be alright, {c}."]], [['c', "Please heal up! I'm worried!"]]],
      peer: [[['c', 'You look rough. Like, monster-chewed rough.'], ['w', 'Thanks, {c}. Really.']], [['c', 'Heal up. I need my sparring partner in one piece.']]]
    },
    happy: {
      older: [[['c', "It's good to see you smiling, {me}."], ['w', "It's a good day, {c}."]], [['c', 'You’re glowing. Must be all that hard work.']]],
      younger: [[['c', "You're so happy today! I'm happy too!"], ['w', 'Then let’s be happy together!']], [['c', 'Your smile is the best, {me}!']]],
      peer: [[['c', "Okay, what's with the big grin?"], ['w', 'Just a great day!'], ['c', "Fine. I'm grinning too now."]], [['c', 'Best mood ever, huh? Love to see it.']]]
    },
    strong: {
      older: [[['c', "Look at those arms. You've been training."], ['w', 'Every single day!']], [['c', "You might be stronger than me now. Might."]]],
      younger: [[['c', 'Whoa, you’re SO strong! Can you lift me?'], ['w', 'With one hand!'], ['c', 'Wheee!']], [['c', 'I want muscles like yours someday!']]],
      peer: [[['c', 'Show-off. Your muscles have muscles.'], ['w', 'Jealous?'], ['c', '…A little.']], [['c', "Arm wrestle me. I bet I still win."], ['w', "You won't."]]]
    },
    close: {
      older: [[['c', "I'm proud to be your friend, {me}."], ['w', 'Me too, {c}. More than you know.']], [['c', 'We make a good team, you and I.']]],
      younger: [[['c', "You're my favorite person ever, {me}."], ['w', "And you're mine, {c}."]], [['c', 'Best friends forever? Pinky promise?'], ['w', 'Pinky promise.']]],
      peer: [[['c', "Hey. You're the best, you know that?"], ['w', 'I know. You too.']], [['c', 'Partners in crime. Well, partners in monster-bonking.']]]
    }
  };
  /* what the companion does while saying it (only poses they already know) */
  const STAT_POSE = { sleepy: 'sleepy', hungry: 'think', thirsty: 'look', dirty: 'look', bored: 'jump', sad: 'hearts', sick: 'sad', hurt: 'sad', lowhp: 'think', happy: 'dance', strong: 'flex', close: 'hearts' };
  /* which one matters most right now (first match wins) */
  function statKey(G) {
    const S = G.stats || {};
    if (G.sick) return 'sick';
    if (G.injured) return 'hurt';
    if (S.health < 40) return 'lowhp';
    if (S.hunger < 25) return 'hungry';
    if (S.thirst < 25) return 'thirsty';
    if (S.energy < 28) return 'sleepy';
    if (S.hygiene < 25 || (G.messes || 0) >= 2) return 'dirty';
    if (S.sadness > 65) return 'sad';
    if (S.fun < 25) return 'bored';
    const good = [];
    if (S.happiness > 80) good.push('happy');
    if (S.strength > 75) good.push('strong');
    if (S.bond > 80) good.push('close');
    return good.length ? pick(good) : null;
  }

  /* =================== MORE CARE REACTIONS =================== */
  const MORE_CARE = {
    feed: { older: ['Not too fast. You’ll get hiccups.', 'Good choice. Fuel for the fight.', 'Remember to chew. Warriors chew.'], younger: ['Is it yummy? It looks yummy!', 'Crumbs everywhere! Haha!', 'Save me the last bite!'], peer: ['You eat like a hungry dragon.', 'Hey, that one was mine!', 'Mmm. Now I’m hungry.'] },
    drink: { older: ['That’s it. Stay sharp.', 'Better than any potion, a good drink.'], younger: ['Glug glug glug!', 'Did you just burp?! Haha!'], peer: ['To us! *clink*', 'Leave some for the rest of us!'] },
    clean: { older: ['Much better. Smells like a hero now.', 'Don’t forget your boots.'], younger: ['Bubbles! Can I pop them?', 'You’re so sparkly now!'], peer: ['Finally! I can breathe again.', 'Look at you, all shiny.'] },
    train: { older: ['Feet steady. Shoulders loose.', 'Again. Slower this time.', 'You’re getting there.'], younger: ['Hyah! Hyah! I’m training too!', 'You hit that dummy SO hard!', 'Teach me that one later!'], peer: ['Not bad. My turn next.', 'That dummy never stood a chance.', 'Okay, that was actually impressive.'] },
    heal: { older: ['There. Good as new.', 'Be more careful next time.'], younger: ['Yay! You’re all better!', 'You glowed! That was so cool!'], peer: ['Back in action!', 'Patched up and ready to go.'] },
    pet: { older: ['Heh. Someone’s spoiled.', 'Look at that happy face.'], younger: ['Pet me too! Pet me too!', 'Awww, so cute!'], peer: ['Softie.', 'You’re blushing, {me}!'] }
  };
  /* reactions to the exact food or drink */
  const ITEM = {
    bread: ['Plain bread? Bold choice.', 'Bread! The hero’s classic.'], apple: ['An apple a day keeps the healer away.', 'Crunchy! Good pick.'],
    cheese: ['Cheese! Now we’re talking.', 'Smelly cheese, happy warrior.'], mushroom: ['That mushroom isn’t winking at you, is it?', 'Mushrooms! Earthy.'],
    drumstick: ['Ooh, a drumstick! Fancy.', 'Hold it like a sword! Ha!'], fish: ['Fish! Watch out for bones.', 'Smells like the river.'],
    stew: ['Stew! That smells amazing.', 'A warm stew on a good day.'], cake: ['CAKE?! Is it someone’s birthday?', 'Cake for a warrior. Earned it.'],
    water: ['Plain water. Smart.', 'Nothing beats cold water.'], milk: ['Milk! Strong bones!', 'Milk mustache! Ha!'],
    juice: ['Juice! Sweet.', 'Ooh, that juice smells fruity.'], cocoa: ['Cocoa! Save me a sip?', 'Hot cocoa is the best.'],
    tea: ['Tea time! Very fancy, {me}.', 'Ah, tea. Very calming.'], mana: ['Whoa, a mana potion? It’s glowing!', 'Careful, that stuff fizzes!']
  };
  if (TALK && TALK.care) Object.keys(MORE_CARE).forEach(k => { const t = TALK.care[k]; if (!t) return; ['older', 'younger', 'peer'].forEach(r => { if (Array.isArray(t[r])) MORE_CARE[k][r].forEach(l => { if (!t[r].includes(l)) t[r].push(l); }); }); });
  const itemName = id => { const f = [].concat(W.FOODS || [], W.DRINKS || []).find(x => x.id === id); return f ? String(f.name).toLowerCase() : 'that'; };

  /* =================== OUR LINES WAIT THEIR TURN =================== */
  const Q = []; let gap = 0;
  function onScreen() { const b = $('bubble'), v = $('vbubble'), c = $('cbubble'); return !!(b && !b.classList.contains('hidden')) || !!(v && v.classList.contains('show')) || !!(c && c.classList.contains('show')); }
  function say(who, txt, o) { o = o || {}; if (Q.length > 6) return; Q.push({ who, txt, at: performance.now(), after: o.delay ? performance.now() + o.delay : 0, life: o.life || 12000, chain: !!o.chain, pose: o.pose }); }
  function convo(lines, v, pose) { (lines || []).forEach((l, i) => say(l[0], fill(l[1], v), i ? { chain: true } : { pose })); }
  function pump(now, G) {
    for (let i = Q.length - 1; i >= 0; i--) if (!Q[i].chain && now - Q[i].at > Q[i].life) { Q.splice(i, 1); while (Q[i] && Q[i].chain) Q.splice(i, 1); }
    if (!Q.length || !cmpOn()) { if (!cmpOn()) Q.length = 0; return; }
    if (onScreen() || now < gap || visitor() || enemy() || !homeVisible() || G.sleeping || G.ko) return;
    const it = Q[0]; if (it.after && now < it.after) return;
    Q.shift();
    const ms = readMs(it.txt);
    try { W.UI.say(it.who === 'c' ? TAG + it.txt : it.txt, ms); } catch (e) { }
    if (it.pose && C.rt && C.rt.act !== 'walk' && !C.rt.music && !C.rt.fight) { C.rt.act = it.pose; C.rt.t0 = now; C.rt.dur = 3200; }
    gap = now + ms + 650;
    if (Q[0] && Q[0].chain) Q[0].at = now;
  }

  /* =================== NOTICING YOUR WARRIOR'S STATS =================== */
  const lastKey = {}; let nextLook = performance.now() + 20000;
  function statTick(now, G) {
    if (now < nextLook) return;
    nextLook = now + rnd(35, 70) * 1000;
    if (!cmpOn() || G.sleeping || G.ko || visitor() || enemy() || Q.length || !homeVisible() || A.act === 'music' || (C.rt && C.rt.music)) return;
    const k = statKey(G); if (!k) return;
    if (now - (lastKey[k] || -1e9) < 4 * 60e3) return;           /* don't nag about the same thing too often */
    const urgent = ['sick', 'hurt', 'lowhp', 'hungry', 'thirsty', 'sleepy', 'dirty', 'sad'].includes(k);
    if (Math.random() > (urgent ? .8 : .45)) return;
    lastKey[k] = now;
    const r = rel(), c = C.get() || {}, wp = (W.WEAPONS || []).find(w => w.id === (c.dna && c.dna.weapon)) || { name: 'sword' }, mwp = (W.WEAPONS || []).find(w => w.id === (G.dna && G.dna.weapon)) || { name: 'sword' };
    convo(pick(STAT[k][r]), vars({ cw: wp.name.toLowerCase(), mw: mwp.name.toLowerCase() }), STAT_POSE[k]);
  }

  /* =================== CARE: exact food/drink + more petting =================== */
  function itemId(a) { return typeof a === 'string' ? a : (a && a.id) || null; }
  ['feed', 'drink'].forEach(fn => {
    const f = W.Game[fn]; if (typeof f !== 'function' || !TALK || !TALK.care) return;
    W.Game[fn] = function (arg) {
      const id = itemId(arg), lines = id && ITEM[id];
      if (!lines || !cmpOn() || Math.random() < .4) return f.apply(this, arguments);
      /* swap in lines about this exact item just for this one reaction */
      const key = fn, orig = TALK.care[key], nm = itemName(id), spec = lines.map(l => fill(l, { item: nm, me: W.G.name }));
      TALK.care[key] = { older: spec, younger: spec, peer: spec };
      try { return f.apply(this, arguments); } finally { TALK.care[key] = orig; }
    };
  });
  (function () {
    const f = W.Game.pet; if (typeof f !== 'function') return;
    W.Game.pet = function () {
      const before = C && C.rt && C.rt.react ? C.rt.react.until : 0;
      const r = f.apply(this, arguments);
      try {
        const reacted = C && C.rt && C.rt.react && C.rt.react.until !== before;
        if (r && r.ok && cmpOn() && !reacted && !W.G.sleeping && Math.random() < .55) { const ls = TALK.care.pet[rel()]; say('c', fill(pick(ls), vars()), { delay: 1600, pose: 'hearts' }); }
      } catch (e) { }
      return r;
    };
  })();

  /* =================== PERSONAL SPACE =================== */
  const MIN = 9, GAP = 12, XL = 10, XR = 118, STILL = 800;
  const ent = {};
  function track(id, raw, now) {
    let e = ent[id];
    if (!e || now - e.seen > 1500) e = ent[id] = { raw, still: now, off: 0, tgt: 0, vel: 0, seen: now };
    if (Math.abs(raw - e.raw) > .04) e.still = now;
    e.raw = raw; e.seen = now; return e;
  }
  /* blockers: [{x, standing}] — only people who are standing still count */
  function resolve(e, blockers, now) {
    const standing = now - e.still > STILL, bl = blockers.filter(b => b.standing).map(b => b.x);
    const clear = (x, m) => x >= XL && x <= XR && bl.every(b => Math.abs(x - b) >= m);
    if (!standing || clear(e.raw, MIN)) e.tgt = 0;
    else if (!(e.tgt && clear(e.raw + e.tgt, MIN))) {
      const cand = []; bl.forEach(b => { cand.push(b + GAP, b - GAP, b + GAP * 2, b - GAP * 2); });
      const ok = cand.filter(x => clear(x, GAP - .5)).sort((a, b) => Math.abs(a - e.raw) - Math.abs(b - e.raw));
      e.tgt = ok.length ? ok[0] - e.raw : 0;
    }
  }
  function ease(e, dt) { const d = e.tgt - e.off, step = Math.sign(d) * Math.min(Math.abs(d), 26 * dt); e.off += step; e.vel = dt ? step / dt : 0; }
  let rendering = false, lastR = 0;
  function solve(now) {
    const G = W.G; if (!G || G.stage !== 'alive') return;
    const dt = Math.min(.1, (now - (lastR || now)) / 1000); lastR = now;
    const m = track('main', A.x, now), mainX = A.x + (A.dx || 0);
    const blockers = [{ x: mainX, standing: now - m.still > STILL && !A.lying }];
    const v = visitor();
    if (v && v.state !== 'leave') { const e = track('vis', v.x, now); resolve(e, blockers, now); ease(e, dt); blockers.push({ x: e.raw + e.off, standing: now - e.still > STILL }); }
    else if (ent.vis) { ent.vis.tgt = 0; ease(ent.vis, dt); }
    if (cmpOn() && C.rt && !C.rt.hidden && !G.sleeping) { const e = track('cmp', C.rt.x, now); resolve(e, blockers, now); ease(e, dt); }
    else if (ent.cmp) { ent.cmp.tgt = 0; ease(ent.cmp, dt); }
  }
  const rend0 = A.render;
  A.render = function (ctx, G, env, now) {
    try { solve(performance.now()); } catch (e) { }
    rendering = true; try { return rend0.apply(this, arguments); } finally { rendering = false; }
  };
  const dw0 = W.drawWarrior;
  if (typeof dw0 === 'function') W.drawWarrior = function (ctx, dna, o) {
    if (rendering && o && dna && W.G && dna !== W.G.dna) {
      const v = visitor(), cd = cmpOn() ? (C.get() || {}).dna : null;
      const e = v && dna === v.dna ? ent.vis : cd && dna === cd ? ent.cmp : null;
      if (e && Math.abs(e.off) > .05) {
        o = Object.assign({}, o, { x: o.x + e.off });
        /* stepping aside: little walking feet while they shuffle over */
        if (Math.abs(e.vel) > 2 && !o.lying) { const f = Math.floor(performance.now() / 170) % 2; o.pose = Object.assign({}, o.pose, { legs: f ? 1 : 2, bob: f ? -1 : 0 }); }
      }
    }
    return dw0.call(this, ctx, dna, o);
  };
  /* the companion remembers where it ended up, so it doesn't drift back in front of anyone */
  function settle(now) {
    const e = ent.cmp; if (!e || !cmpOn() || !C.rt) return;
    const rt = C.rt;
    if (Math.abs(e.off) > 1 && Math.abs(e.off - e.tgt) < .3 && !rt.fight && !rt.music && !visitor() && rt.act !== 'walk' && now - e.still > 2500) {
      rt.x = clamp(rt.x + e.off, XL, XR); rt.side = rt.x < A.x ? -1 : 1; e.raw = rt.x; e.off = 0; e.tgt = 0; e.still = now - STILL - 1;
    }
  }

  /* =================== PER FRAME =================== */
  const upd0 = A.update;
  A.update = function (now, G, env) {
    const r = upd0.apply(this, arguments);
    try { if (G && G.stage === 'alive') { pump(now, G); if (C) { statTick(now, G); settle(now); } } } catch (e) { console.error(e); }
    return r;
  };
  W.Together = { STAT, ITEM, statKey, _ent: ent, _solve: solve };
})();
