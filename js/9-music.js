/* Warrior — 9-music.js
   Music Mode (v6.0): a little jam session with your Warrior.
   Tap 🎵 Music in the bottom bar. The screen zooms in on the Warrior (companions step out of the shot),
   they pull out their own instrument, and the buttons under the screen swap for a chord pad
   (the most popular major and minor keys) plus a melody keyboard in whatever key you picked last.
   Every note is made on the spot with the same synth voices the Warrior already uses. No audio files.
   While jamming: no monsters, visitors or new accidents. Weather, time of day and stats keep going.
   Tap ◀ Back (or the Music button again) to put the instrument away.
   Loads last. Contains: music.js. */
'use strict';

/* ===================================== FILE: music.js ===================================== */
try {
(function () {
  'use strict';
  if (!window.W || !W.Anim || !W.Bard || !W.INSTRUMENTS) return;
  const A = W.Anim, $ = s => document.querySelector(s), GY = () => W.GROUND_Y;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const INS = id => W.INSTRUMENTS.find(i => i.id === id) || null;

  /* ---------- the keys ---------- */
  const MAJ = [['C', 0], ['G', 7], ['D', 2], ['A', 9], ['E', 4], ['F', 5]];
  const MIN = [['Am', 9], ['Em', 4], ['Dm', 2], ['Bm', 11], ['Gm', 7], ['Cm', 0]];
  const SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  const FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  const FLAT_KEYS = ['F', 'Dm', 'Gm', 'Cm'];
  const SCALE = { maj: [0, 2, 4, 5, 7, 9, 11, 12], min: [0, 2, 3, 5, 7, 8, 10, 12] };
  const DRUM_KEYS = [['Kick', 'kick', 0], ['Snare', 'snare', 0], ['Hat', 'hat', 0], ['Tom 1', 'tom', 0], ['Tom 2', 'tom', 3], ['Tom 3', 'tom', 5], ['Tom 4', 'tom', 7], ['Crash', 'crash', 0]];
  const RAINBOW = ['#ff5a6a', '#ff9a3a', '#ffd84a', '#7ee85a', '#3de0c2', '#4aa8ff', '#9a6bff', '#ff7ad8'];
  const padCol = (pc, minor) => `hsl(${(pc * 30 + 350) % 360},${minor ? 52 : 78}%,${minor ? 44 : 56}%)`;

  /* ---------- state ---------- */
  const M = W.Music = {
    on: false, phase: 'off', t0: 0, ins: null, key: { name: 'C', pc: 0, minor: false },
    Z: 2, ox: 0, oy: 0, hits: [], lastHit: 0, hitN: 0, notes: 0, funGiven: 0, rep: {}, lastSayAt: 0, said: {},
    anc: null, popAt: 0, bgWas: false, sessionWas: null
  };

  /* ---------- sound: one-off notes through the Warrior's own instrument voices ---------- */
  const oldGains = [];
  function play(notes, ins) {
    const a = W.audio; a.init(); if (!a.ctx) return;
    const B = W.Bard;
    /* keep the previous notes ringing: hand the old output to a cleanup list instead of letting Bard fade it */
    if (B.gain) { const g = B.gain; oldGains.push(g); setTimeout(() => { try { g.disconnect(); } catch (e) { } const i = oldGains.indexOf(g); if (i >= 0) oldGains.splice(i, 1); }, 4500); B.gain = null; }
    const beats = notes.reduce((m, n) => Math.max(m, n.t + n.d), 0) + 4.2;   /* long enough that Bard's big-finish slowdown never kicks in */
    const song = { title: '', tier: 4, bpm: 60, beats, notes, key: '', ins };
    const was = a.sfxOn; a.sfxOn = true;                     /* you asked for music, so it plays even with sound effects off */
    try { B.play(song, ins, 'preview'); } catch (e) { console.error(e); } finally { a.sfxOn = was; }
  }
  const baseOf = id => (INS(id) || { base: 60 }).base;
  const rootMidi = (id, pc) => { const b = baseOf(id); let r = b + ((pc - (b % 12)) + 12) % 12; if (r - b > 6) r -= 12; return r; };
  const isPoly = id => { const i = INS(id); return !!(i && i.poly); };

  function chordNotes(id, pc, minor, variant) {
    const r = rootMidi(id, pc), third = minor ? 3 : 4, tones = [0, third, 7, 12];
    if (id === 'drum') {
      const n = [{ t: 0, d: .3, m: 0, v: .95, x: minor ? 'snare' : 'kick' }, { t: .02, d: .3, m: pc % 8, v: .8, x: 'tom' }];
      if (variant === 2) n.push({ t: .14, d: .2, m: (pc + 4) % 8, v: .7, x: 'tom' });
      if (variant === 3) n.push({ t: .12, d: .1, m: 0, v: .4, x: 'hat' }, { t: .24, d: .1, m: 0, v: .4, x: 'hat' });
      return n;
    }
    const poly = isPoly(id), gap = id === 'harp' ? .045 : id === 'bells' || id === 'xylophone' ? .06 : .022;
    switch (variant) {
      case 1: return tones.map((s, k) => ({ t: k * .085, d: .3, m: r + s, v: .7 + k * .05, x: null }));                 /* quick run up */
      case 2: { const s = W.pick([third, 7, 12]) + 12; return [{ t: 0, d: .6, m: r + s - (baseOf(id) >= 69 ? 12 : 0), v: .85, x: null }, poly ? { t: 0, d: .8, m: r - 12, v: .45, x: 'bass' } : null].filter(Boolean); }
      case 3: return tones.slice().reverse().map((s, k) => ({ t: k * .085, d: .3, m: r + s, v: .85 - k * .05, x: null })); /* run down */
      default:
        if (poly) return tones.map((s, k) => ({ t: k * gap, d: .9, m: r + s, v: .75, x: null })).concat([{ t: 0, d: 1, m: r - 12, v: .5, x: 'bass' }]);
        return [0, third, 7].map((s, k) => ({ t: k * .075, d: k === 2 ? .45 : .2, m: r + s, v: .8, x: null }));   /* one-note instruments roll the chord */
    }
  }
  function melodyNote(id, i) {
    if (id === 'drum') { const d = DRUM_KEYS[i]; return [{ t: 0, d: .3, m: d[2], v: .9, x: d[1] }]; }
    const k = M.key, r = rootMidi(id, k.pc) + (baseOf(id) < 60 ? 12 : 0), sc = SCALE[k.minor ? 'min' : 'maj'];
    const wind = !!(INS(id) || {}).wind;
    return [{ t: 0, d: wind ? .38 : .55, m: r + sc[i], v: .85, x: null }];
  }

  /* ---------- the Warrior reacting ---------- */
  function hit(kind, col, count) {
    const now = performance.now();
    M.lastHit = now; M.hitN++; M.notes += count || 1;
    M.hits.push(now); while (M.hits.length && now - M.hits[0] > 3000) M.hits.shift();
    const a = M.anc, P = W.Particles; if (!a) return;
    const id = M.ins, ins = INS(id) || {}, dir = A.dir || 1, hot = M.hits.length >= 10;
    const x0 = a.headX + dir * (a.hw / 2 + 3), y0 = a.top + 2;
    const n = kind === 'chord' ? 2 + (hot ? 1 : 0) : 1;
    for (let i = 0; i < n; i++) P.add({ kind: 'note', x: x0 + W.rnd(-4, 4), y: y0 + W.rnd(-2, 3), vy: -14 - W.rnd(0, 6), vx: dir * W.rnd(2, 10), life: 1200, col: i === 0 ? (col || ins.col) : (ins.col || '#ffd84a') });
    if (hot) P.add({ kind: 'sparkle', x: a.headX + W.rnd(-12, 12), y: a.headY + W.rnd(-4, 16), vy: -8, life: 700, col: W.pick(['#fff', '#ffe45e', col || '#9be0ff']) });
    if (M.hits.length >= 14 && Math.random() < .35) P.add({ kind: 'star', x: a.headX + W.rnd(-14, 14), y: a.headY + W.rnd(-6, 10), vy: -10, life: 600 });
    reward(); chatter();
  }
  function reward() {
    const G = W.G; if (!G || !G.stats) return;
    if (M.notes >= (M.funGiven / 2 + 1) * 20 && M.funGiven < 24) {
      M.funGiven += 2; G.stats.fun = W.clamp(G.stats.fun + 2); G.stats.happiness = W.clamp(G.stats.happiness + 1);
      if (W.UI && W.UI.hud) W.UI.hud();
    }
  }
  const LINES = {
    start: ['🎵 A concert? For me? Let\'s jam!', '🎶 Warming up the {ins}…', '🎵 Ahem. This one\'s for you.', '🎶 Ready when you are, maestro!', '🎵 Tap the keys and I\'ll play along!'],
    hot: ['🔥 We\'re SHREDDING!', '🔥 My fingers are on fire!', '⚡ Too fast! I love it!', '🔥 Encore! ENCORE!'],
    minor: ['🎻 Ooh… a sad one.', '🌧️ This feels like a rainy-day song.', '🎶 Moody. I like it.'],
    general: ['🎶 We\'re making a banger!', '🎵 Is this a hit? I think it\'s a hit.', '🎶 The slimes are dancing out there.', '🎵 Write this one down!', '🎶 Best. Band. Ever.', '🎵 La la laaa!'],
    tired: ['🥱 …one more song… then a nap…', '😴 *plays a sleepy note*', '🥱 My eyelids are playing a lullaby.'],
    hungry: ['🍖 Playing makes me hungry…', '🍞 Will play for snacks.'],
    thirsty: ['💧 Singing along made me thirsty…'],
    idle: ['🎵 Still here! Tap a key!', '🎶 *taps foot*', '🎵 Your turn, maestro!']
  };
  function line(k) { const G = W.G, ins = INS(M.ins); return W.pick(LINES[k]).replace('{ins}', ins ? ins.name.toLowerCase() : 'instrument').replace('{name}', G ? G.name : 'Warrior'); }
  function say(k, force) {
    const now = performance.now(); if (!force && now - M.lastSayAt < 9000) return;
    M.lastSayAt = now; if (W.UI && W.UI.say) W.UI.say(line(k), 3200);
  }
  /* v6.2: a much bigger songbook of things to say while jamming */
  const MORE = {
    start: ["🎵 Okay, okay, I'm ready. Hit me with a key!", "🎶 Tuning… tuning… perfect. Probably.", "🎵 Welcome to the {name} show!", "🎶 Let's make something nobody's ever heard before.", "🎵 My {ins} has been waiting all day for this!", "🎶 Quiet, everyone. Genius at work."],
    hot: ["🔥 The crowd goes WILD!", "⚡ My {ins} is smoking!", "🔥 Somebody call the bards, they're out of a job!", "⚡ Faster! FASTER!", "🔥 Can't stop, won't stop!", "🔥 This is my favorite part!"],
    minor: ["🌙 This sounds like a moonlit night.", "🎻 Makes me miss someone I've never met.", "🌧️ Sad songs are still good songs.", "🎶 Spooky… I love it.", "🕯️ This one's for the quiet nights."],
    major: ["☀️ Ooh, a happy key! Bouncy!", "🌻 This sounds like a sunny morning!", "🎉 Party key! Everybody dance!", "☀️ Bright and cheerful, like me!"],
    general: ["🎶 This one's going on my album.", "🎵 I think the birds are joining in.", "🎶 Feel that rhythm!", "🎵 Wait, play that bit again!", "🎶 Did that sound good? It sounded good.", "🎵 We should start a band. Name ideas?", "🎶 The monsters are going to love this. Maybe they'll leave us alone.", "🎵 Hum along if you know it!", "🎶 Music makes everything better.", "🎵 I'm basically a legend now.", "🎶 Somewhere a bard is crying with jealousy.", "🎵 Ooh, that note gave me goosebumps!"],
    calm: ["🎶 Nice and slow. I like it.", "🎵 Peaceful… like a lazy river.", "🎶 This is a good song to nap to. Not that I'm napping."],
    tired: ["😴 Every note sounds like a lullaby right now…", "🥱 My fingers are falling asleep before me.", "😴 After this song… bed."],
    hungry: ["🍰 This song is about cake. Every song is about cake right now.", "🍖 Playing on an empty stomach is hard!"],
    thirsty: ["💧 Bard rule number one: stay hydrated.", "🥤 Can I get a drink between songs?"],
    idle: ["🎵 The stage is yours!", "🎶 Don't be shy, any key works!", "🎵 *practices a scale while waiting*", "🎶 Ready for the next verse?"],
    drum: ["🥁 BOOM-tss! BOOM-tss!", "🥁 Feel that beat in your chest!", "🥁 Drummers keep the whole band together, you know.", "🥁 Crash cymbal! My favorite!"],
    switch: ["🎶 New key! Fresh sound!", "🎵 Ooh, changing it up!", "🎶 Key change! Dramatic!", "🎵 Now we're somewhere new."]
  };
  Object.keys(MORE).forEach(k => { LINES[k] = (LINES[k] || []).concat(MORE[k]); });
  let lastKey = null, lastKeyMinor = null;
  function chatter() {
    const G = W.G, S = (G && G.stats) || {};
    if (M.hits.length >= 10 && !M.said.hot) { M.said.hot = true; return say('hot', true); }
    if (M.key.minor && !M.said.minor && M.notes > 4) { M.said.minor = true; return say('minor'); }
    if (!M.key.minor && !M.said.major && M.notes > 6 && M.key.name !== 'C') { M.said.major = true; return say('major'); }
    if (lastKey && lastKey !== M.key.name && M.notes > 10 && Math.random() < .35) { lastKey = M.key.name; return say(lastKeyMinor === M.key.minor ? 'switch' : (M.key.minor ? 'minor' : 'major')); }
    lastKey = M.key.name; lastKeyMinor = M.key.minor;
    if (M.notes % 24 !== 0 || Math.random() < .3) return;
    if (S.energy < 22) return say('tired');
    if (S.hunger < 25) return say('hungry');
    if (S.thirst < 25) return say('thirsty');
    if (M.ins === 'drum' && Math.random() < .5) return say('drum');
    say(M.hits.length >= 10 ? 'hot' : M.hits.length <= 3 ? (Math.random() < .5 ? 'calm' : 'general') : 'general');
  }


  /* the pose, worked out fresh every frame on top of whatever mood face the Warrior has right now */
  function jamPose(now, base) {
    const G = W.G, S = G.stats || {}, id = M.ins, ins = INS(id) || {};
    const P = Object.assign({}, base);
    const since = now - M.t0;
    if (M.phase === 'zoomin' || M.phase === 'zoomout') { P.weapon = M.phase === 'zoomout' ? false : undefined; if (M.phase === 'zoomout') Object.assign(P, W.instrumentPose(id)); return P; }
    if (M.phase === 'pull') {
      if (since < 320) { P.armF = 2; P.armB = 2; P.eyes = 'wide'; P.mouth = 'o'; return P; }
      Object.assign(P, W.instrumentPose(id), { eyes: 'happy', mouth: 'grin' }); P._hop = since < 520 ? -2 : 0; return P;
    }
    /* playing */
    Object.assign(P, W.instrumentPose(id));
    P.eyes = base.eyes; P.mouth = ins.wind ? 'o' : base.mouth;
    const recent = now - M.lastHit, rate = M.hits.length, tired = S.energy < 22, glum = S.hunger < 25 || S.thirst < 25 || S.sadness > 65;
    if (recent < 260) {
      /* borrow the Warrior's real playing animation, stepped once per tap */
      const fake = { song: { bpm: 120, tier: 2, notes: [], beats: 4 }, _ni: 0 }, saved = A.params;
      try { A.params = fake; const mp = A.ACTS.music(M.hitN * 250 + 10, G) || {}; ['armF', 'armB', 'bob', 'headDy', 'instrument', 'weapon'].forEach(k => { if (mp[k] !== undefined) P[k] = mp[k]; }); } catch (e) { } finally { A.params = saved; }
      P.bob = -1;
      if (!tired) P.eyes = rate >= 10 ? 'happy' : M.key.minor && M.hitN % 2 ? 'closed' : 'happy';
      if (!ins.wind) P.mouth = rate >= 10 ? 'grin' : glum ? 'neutral' : 'smile';
      if (rate >= 10) { P.blush = 1; P._hop = recent < 120 ? -1.5 : 0; }
    } else {
      P.headDy = Math.floor(now / 900) % 2;                                 /* gentle sway, waiting for the next note */
      if (recent > 6000) P.look = Math.floor(now / 1400) % 3 === 1 ? (A.dir > 0 ? 1 : -1) : 0;
      if (tired) { P.eyes = Math.floor(now / 1300) % 3 === 0 ? 'closed' : 'sad'; }
    }
    return P;
  }

  /* ---------- camera ---------- */
  function camera(G) {
    const top = A.anc && A.anc.top != null ? A.anc.top : GY() - 30, h = Math.max(10, GY() - top);
    M.Z = h * 3 <= 114 * .62 ? 3 : 2;
    const VW = 128 / M.Z, VH = 114 / M.Z;
    M.ox = clamp(A.x - VW / 2, 0, 128 - VW); M.oy = clamp(GY() - VH * .84, 0, 114 - VH);
  }
  function view(now) {
    let e = 1;
    if (M.phase === 'zoomin') e = ease(clamp((now - M.t0) / 650, 0, 1));
    else if (M.phase === 'zoomout') e = 1 - ease(clamp((now - M.t0) / 480, 0, 1));
    const z = 1 + (M.Z - 1) * e;
    return { z, e, tx: Math.round(-M.ox * e * 2 * z), ty: Math.round(-M.oy * e * 2 * z) };
  }

  /* ---------- drawing (replaces the normal home render while jamming) ---------- */
  const MESS_POS = [[30, 103], [98, 104], [54, 106], [76, 103]];
  function render(ctx, G, env, now) {
    const v = view(now), id = M.ins;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W.PW, W.PH);
    ctx.setTransform(v.z, 0, 0, v.z, v.tx, v.ty);
    W.drawSceneBack(ctx, env, now, { landscape: W.landscapeFor(G), noFire: false });
    for (let i = 0; i < Math.min(4, G.messes || 0); i++) W.drawMess(ctx, MESS_POS[i][0], MESS_POS[i][1], now, i);
    const pose = jamPose(now, A.pose || {}); const hop = pose._hop || 0; delete pose._hop;
    A.pose = pose;
    const glow = G.streaks && G.streaks.pos >= 5 ? .8 : 0;
    const anc = W.drawWarrior(ctx, G.dna, { x: A.x + (A.dx || 0), y: GY() + (A.dy || 0) + hop, dir: A.dir, age: G.age, t: now, pose, scars: G.scars, injured: G.injured, sick: G.sick, glow, traits: G.traits, build: G.build, pers: G.pers, path: G.path });
    if (anc) M.anc = anc;
    /* the "pull out" poof */
    if (M.phase === 'pull' && !M.popAt && now - M.t0 >= 320 && M.anc) {
      M.popAt = now; const a = M.anc;
      W.Particles.burst('puff', a.headX + A.dir * 6, a.bodyTop + 3, 5, { speed: 16, g: 0, life: 520 });
      W.Particles.burst('sparkle', a.headX + A.dir * 6, a.bodyTop + 2, 6, { speed: 22, life: 600, col: (INS(id) || {}).col });
      W.audio.init(); const was = W.audio.sfxOn; W.audio.sfxOn = true; W.audio.play('equip'); W.audio.sfxOn = was;
    }
    W.Particles.draw(ctx, now);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    W.drawSceneFront(ctx, env, now, { flash: A.flash, boltX: A.boltX });
    /* stage spotlight: soft dark edges, a little stronger at night */
    if (v.e > 0 && M.anc) {
      const cx = (M.anc.headX * v.z * 2 + v.tx), cy = ((M.anc.headY + 8) * v.z * 2 + v.ty);
      const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, 230);
      const dark = (env && env.night ? .5 : .3) * v.e;
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(6,2,20,${dark.toFixed(3)})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W.PW, W.PH);
    }
    ctx.restore();
    /* speech bubbles follow the zoomed-in head */
    if (M.anc) {
      const a = M.anc, X = x => x * v.z + v.tx / 2, Y = y => y * v.z + v.ty / 2;
      A.anc = Object.assign({}, a, { headX: X(a.headX), headY: Y(a.headY), mouthY: Y(a.mouthY), top: Y(a.top), bodyTop: Y(a.bodyTop), hw: a.hw * v.z });
    }
    return W.moodOf ? W.moodOf(G) : null;
  }

  /* ---------- hooks into the behaviour engine ---------- */
  A.ACTS.jam = function () { return { _fx: [] }; };      /* stands still; the pose is drawn by Music Mode */
  const start0 = A.start;
  A.start = function (name) {
    if (M.on && !['jam', 'sleep', 'ko'].includes(name)) return;          /* nothing interrupts the jam */
    return start0.apply(this, arguments);
  };
  const upd0 = A.update;
  A.update = function (now, G, env) {
    if (M.on) holdMarker();
    const r = upd0.apply(this, arguments);
    try {
      if (M.on && M.phase !== 'zoomout') {
        if (G.sleeping || G.ko || A.act === 'sleep' || A.act === 'ko') { exit(true); if (W.UI) W.UI.toast(G.ko ? `${G.name} got knocked out! Use Heal. 😵` : `${G.name} dozed off mid-song 😴`, 3000); }
        else {
          if (M.phase === 'zoomin' && now - M.t0 >= 650) { M.phase = 'pull'; M.t0 = now; M.popAt = 0; }
          else if (M.phase === 'pull' && now - M.t0 >= 700) { M.phase = 'play'; M.t0 = now; if (M.picked) { W.UI.say(M.picked, 4000); M.picked = null; M.lastSayAt = now; } else say('start', true); showBack(true); }
          else if (M.phase === 'play' && now - M.lastHit > 15000 && now - M.lastSayAt > 20000 && M.notes > 0) say('idle', true);
          if (M.phase === 'play' && W.G.stats.energy < 22 && Math.random() < .004 && M.anc) W.Particles.add({ kind: 'zzz', x: M.anc.headX + M.anc.hw / 2 + 2, y: M.anc.headY - 2, vy: -7, vx: 4, life: 2200 });
        }
      }
    } catch (e) { console.error(e); }
    return r;
  };
  const rend0 = A.render;
  A.render = function (ctx, G, env, now) {
    if (M.on || M.phase === 'zoomout') { try { return render(ctx, G, env, now); } catch (e) { console.error(e); try { ctx.setTransform(1, 0, 0, 1, 0, 0); } catch (e2) { } } }
    return rend0.apply(this, arguments);
  };

  /* a hidden marker in the overlay layer: monsters, visitors, accidents, companion chatter and
     background songs all already wait while something is open on top of the home screen */
  function holdMarker() {
    const ov = $('#overlay-root'); if (!ov) return;
    if (!$('#mus-hold')) { const d = document.createElement('div'); d.id = 'mus-hold'; d.hidden = true; ov.appendChild(d); }
  }
  function dropMarker() { const d = $('#mus-hold'); if (d) d.remove(); }

  /* ---------- the controls ---------- */
  function css() {
    if ($('#music-css')) return;
    const st = document.createElement('style'); st.id = 'music-css';
    st.textContent = [
      '#tabs button.mus-tab .ti img{image-rendering:pixelated}',
      '#v-home.mus-out #meters,#v-home.mus-out #actions,#v-home.mus-out #reports{animation:musDrop .3s ease-in both;pointer-events:none}',
      '#v-home.mus-on #meters,#v-home.mus-on #actions,#v-home.mus-on #reports{display:none}',
      '#v-home.mus-back #meters,#v-home.mus-back #actions,#v-home.mus-back #reports{animation:musRise .38s cubic-bezier(.2,.9,.3,1.15) both}',
      '@keyframes musDrop{to{transform:translateY(70px);opacity:0}}',
      '@keyframes musRise{from{transform:translateY(70px);opacity:0}to{transform:none;opacity:1}}',
      '#mus-panel{display:none;margin:12px auto 0;max-width:360px;touch-action:manipulation;-webkit-user-select:none;user-select:none}',
      '#v-home.mus-on #mus-panel{display:block;animation:musRise .4s cubic-bezier(.2,.9,.3,1.15) both}',
      '#v-home.mus-leave #mus-panel{animation:musDrop .28s ease-in both;pointer-events:none}',
      '.mus-head{display:flex;align-items:center;justify-content:space-between;gap:8px;background:var(--panel);border:2px solid var(--line);border-radius:12px;padding:5px 10px;margin-bottom:6px}',
      '.mus-ins{display:flex;align-items:center;gap:6px;font-weight:900;font-size:12px;letter-spacing:.8px;text-transform:uppercase;color:var(--gold)}',
      '.mus-ins canvas{width:26px;height:26px;image-rendering:pixelated}',
      '.mus-keyname{font-size:12px;font-weight:900;color:#fff;background:#120a28;border-radius:8px;padding:3px 8px;border:2px solid var(--line)}',
      '.mus-lbl{font-size:10px;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;color:var(--dim);margin:2px 2px 4px}',
      '.mus-pads{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-bottom:6px}',
      '.mus-pad{height:42px;border-radius:12px;border:2px solid rgba(0,0,0,.45);border-bottom-width:5px;color:#fff;font-weight:900;font-size:15px;text-shadow:1px 1px 0 rgba(0,0,0,.55);background:var(--c);position:relative;touch-action:manipulation}',
      '.mus-pad.on{box-shadow:0 0 0 3px #fff,0 0 12px var(--c)}',
      '.mus-pad.hit,.mus-key.hit{transform:translateY(3px);border-bottom-width:2px;filter:brightness(1.35)}',
      '.mus-keys{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;background:#120a28;border:2px solid var(--line);border-radius:12px;padding:6px}',
      '.mus-keys .mus-key{height:58px;border-radius:8px;border:2px solid rgba(0,0,0,.45);border-bottom-width:6px;background:linear-gradient(#fff,var(--c));color:#1a1325;font-weight:900;font-size:11px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:5px;touch-action:manipulation}',
      '.mus-hint{font-size:11px;color:var(--dim);text-align:center;margin:8px 4px 0;line-height:1.35}',
      '#mus-backbtn{position:absolute;left:12px;top:12px;z-index:4;background:rgba(10,6,24,.72);color:#fff;border:2px solid var(--gold);border-radius:10px;padding:4px 10px;font-size:12px;font-weight:900;letter-spacing:.8px;opacity:0;transform:translateY(-6px);transition:opacity .2s,transform .2s;pointer-events:none}',
      '#mus-backbtn.show{opacity:1;transform:none;pointer-events:auto}',
      '#v-home.mus-on #statbox{display:none}',
      '#app.mus-mode #cbubble,#app.mus-mode #vbubble{display:none!important}'
    ].join('\n');
    document.head.appendChild(st);
  }
  if (W.ICONS && !W.ICONS.music) W.ICONS.music = ['....yyyyyy', '....yYYYYy', '....y....y', '....y....y', '....y....y', '..yyy..yyy', '.yyyY.yyyY', '.yyyY.yyyY', '..YY...YY.'];

  function buildPanel() {
    if ($('#mus-panel')) return;
    const home = $('#v-home'), dev = $('#device'); if (!home || !dev) return;
    const p = document.createElement('div'); p.id = 'mus-panel';
    p.innerHTML = `
      <div class="mus-head"><span class="mus-ins"><canvas id="mus-ic" width="26" height="26"></canvas><span id="mus-insname"></span></span><span class="mus-keyname" id="mus-keyname"></span></div>
      <div class="mus-lbl">Major keys</div>
      <div class="mus-pads">${MAJ.map(k => `<button class="mus-pad" data-k="${k[0]}" data-pc="${k[1]}" data-min="0" style="--c:${padCol(k[1], false)}">${k[0]}</button>`).join('')}</div>
      <div class="mus-lbl">Minor keys</div>
      <div class="mus-pads">${MIN.map(k => `<button class="mus-pad" data-k="${k[0]}" data-pc="${k[1]}" data-min="1" style="--c:${padCol(k[1], true)}">${k[0]}</button>`).join('')}</div>
      <div class="mus-lbl" id="mus-mlbl">Melody</div>
      <div class="mus-keys">${RAINBOW.map((c, i) => `<button class="mus-key" data-i="${i}" style="--c:${c}"></button>`).join('')}</div>
      <div class="mus-hint">Pick a key for a chord, then play the bars. Everything fits, so tap away! Tapping your Warrior strums too.</div>`;
    dev.insertAdjacentElement('afterend', p);
    const flash = el => { el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 110); };
    p.addEventListener('pointerdown', e => {
      if (!M.on) return;
      const pad = e.target.closest('.mus-pad'), key = e.target.closest('.mus-key');
      if (pad) {
        e.preventDefault(); flash(pad);
        const pc = +pad.dataset.pc, minor = pad.dataset.min === '1', name = pad.dataset.k;
        if (M.key.name !== name) { M.key = { name, pc, minor }; M.rep[name] = 0; labels(); }
        const vr = (M.rep[name] = ((M.rep[name] || 0) + 1)) - 1;
        playChord(vr % 4);
      } else if (key) {
        e.preventDefault(); flash(key);
        const i = +key.dataset.i;
        if (M.phase !== 'play') return;
        play(melodyNote(M.ins, i), M.ins); hit('note', RAINBOW[i], 1);
      }
    });
    const scr = $('#screenwrap');
    if (scr && !$('#mus-backbtn')) {
      const b = document.createElement('button'); b.id = 'mus-backbtn'; b.textContent = '◀ Back'; b.setAttribute('aria-label', 'Leave music mode');
      b.onclick = e => { e.stopPropagation(); if (M.on) { W.audio.play('back'); exit(false); } };
      scr.appendChild(b);
      /* tapping the screen strums the current chord instead of poking */
      scr.addEventListener('pointerdown', e => {
        if (!M.on) return;
        if (e.target.closest('#mus-backbtn')) { e.stopPropagation(); return; }
        if (e.target.closest('#bubble')) return;
        e.stopPropagation(); e.stopImmediatePropagation();
        if (M.phase === 'play') playChord(0);
      }, true);
    }
  }
  function playChord(variant) {
    if (M.phase !== 'play') return;
    const k = M.key; play(chordNotes(M.ins, k.pc, k.minor, variant), M.ins);
    hit('chord', padCol(k.pc, k.minor), variant === 2 ? 1 : 3);
  }
  function labels() {
    const k = M.key, names = FLAT_KEYS.includes(k.name) ? FLAT : SHARP, sc = SCALE[k.minor ? 'min' : 'maj'];
    const kn = $('#mus-keyname'); if (kn) kn.textContent = (k.minor ? k.name.replace('m', '') + ' minor' : k.name + ' major');
    const ml = $('#mus-mlbl'); if (ml) ml.textContent = M.ins === 'drum' ? 'Drum kit' : `Melody · ${k.minor ? k.name.replace('m', '') + ' minor' : k.name + ' major'}`;
    document.querySelectorAll('#mus-panel .mus-pad').forEach(b => b.classList.toggle('on', b.dataset.k === k.name));
    document.querySelectorAll('#mus-panel .mus-key').forEach((b, i) => { b.textContent = M.ins === 'drum' ? DRUM_KEYS[i][0] : names[(k.pc + sc[i]) % 12]; });
  }
  function showBack(on) { const b = $('#mus-backbtn'); if (b) b.classList.toggle('show', !!on); }

  /* ---------- the Music button in the bottom bar ---------- */
  function addTab() {
    const tabs = $('#tabs'); if (!tabs || $('#tabs .mus-tab')) return;
    const b = document.createElement('button'); b.className = 'mus-tab'; b._wrapped = true; b.setAttribute('aria-label', 'Music');
    b.innerHTML = `<span class="ti" data-i="music">${W.iconImg ? W.iconImg('music', 2) : '🎵'}</span><span>Music</span>`;
    b.onclick = () => { W.audio.init(); if (M.on) { W.audio.play('back'); exit(false); } else open(); };
    tabs.appendChild(b);
    /* any other tab while jamming: put the instrument away first */
    tabs.addEventListener('click', e => {
      const t = e.target.closest('button[data-tab]'); if (!t || !M.on) return;
      if (t.dataset.tab === 'home') { e.stopImmediatePropagation(); W.audio.play('back'); exit(false); return; }
      exit(true);
    }, true);
  }
  function tabLights() {
    const home = $('#v-home'), onHome = home && home.classList.contains('active');
    document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('active', M.on ? x.classList.contains('mus-tab') : (x.dataset.tab ? onHome ? x.dataset.tab === 'home' : $('#v-' + x.dataset.tab) && $('#v-' + x.dataset.tab).classList.contains('active') : false)));
  }

  /* ---------- enter / leave ---------- */
  function open() {
    const G = W.G, UI = W.UI;
    if (!G || G.stage !== 'alive' || G.needsName || !G.dna) return;
    if (G.sleeping) { UI.toast(`Shh… ${G.name} is asleep. Wake them first to jam.`, 2600); tabLights(); return; }
    if (G.ko) { UI.toast(`${G.name} is knocked out. Heal them first!`, 2600); tabLights(); return; }
    if (W.Enemies && W.Enemies.cur) { UI.toast(`A monster is here! Deal with it first. ⚔️`, 2600); tabLights(); return; }
    if (W.Visitors && W.Visitors.cur) { UI.toast(`${G.name} has a visitor. Jam after they leave! 👋`, 2600); tabLights(); return; }
    const home = $('#v-home');
    if (home && home.classList.contains('active')) return enter();
    const hb = $('#tabs [data-tab="home"]'); if (hb) hb.click();
    let tries = 0; const wait = setInterval(() => { tries++; const h = $('#v-home'); if ((h && h.classList.contains('active') && tries > 3) || tries > 40) { clearInterval(wait); if (h && h.classList.contains('active')) setTimeout(enter, 250); } }, 100);
  }
  function enter() {
    const G = W.G; if (M.on || !G) return;
    css(); buildPanel();
    if (!G.instrument || !INS(G.instrument)) {
      const pk = W.pick(W.INSTRUMENTS); G.instrument = pk.id; W.Game.save();
      M.picked = `🎵 I found a ${pk.name.toLowerCase()}! (You can change it in Settings.)`;
    }
    M.ins = G.instrument; M.on = true; M.phase = 'zoomin'; M.t0 = performance.now(); M.popAt = 0;
    M.hits = []; M.lastHit = 0; M.hitN = 0; M.notes = 0; M.funGiven = 0; M.rep = {}; M.said = {}; M.lastSayAt = 0;
    if (!M.key || !M.key.name) M.key = { name: 'C', pc: 0, minor: false };
    holdMarker();
    try { if (W.Bard.playing) W.Bard.stop(true); } catch (e) { }
    const a = W.audio; a.init(); M.bgWas = !!a._mt; if (a._mt) a.stopMusic();
    /* iPhone: let the jam play even with the ring/silent switch on (Safari 16.4+) */
    try { if (navigator.audioSession) { M.sessionWas = navigator.audioSession.type; navigator.audioSession.type = 'playback'; } } catch (e) { }
    camera(G);
    A.queue = []; A.dx = 0; A.dy = 0; start0.call(A, 'jam', 1e9, {}, M.t0); A.forced = true;
    const bub = $('#bubble'); if (bub) bub.classList.add('hidden');
    $('#app').classList.add('mus-mode');
    const ins = INS(M.ins); $('#mus-insname').textContent = ins ? ins.name : 'Music';
    try { W.instrumentIcon($('#mus-ic'), M.ins); } catch (e) { }
    labels();
    const h = $('#v-home'); h.classList.remove('mus-back', 'mus-leave'); h.classList.add('mus-out');
    setTimeout(() => { if (!M.on) return; h.classList.remove('mus-out'); h.classList.add('mus-on'); try { W.instrumentIcon($('#mus-ic'), M.ins); } catch (e) { } }, 300);
    tabLights();
  }
  function exit(quick) {
    if (!M.on) return;
    const G = W.G, h = $('#v-home');
    M.on = false; showBack(false);
    const bub = $('#bubble'); if (bub) bub.classList.add('hidden');
    const finish = () => {
      M.phase = 'off'; dropMarker();
      $('#app').classList.remove('mus-mode');
      if (h) { h.classList.remove('mus-on', 'mus-out', 'mus-leave'); if (!quick) { h.classList.add('mus-back'); setTimeout(() => h.classList.remove('mus-back'), 420); } }
      if (G && !G.sleeping && !G.ko) start0.call(A, 'idle', 1800, {}, performance.now());
      A.forced = false;
      try { if (navigator.audioSession && M.sessionWas != null) navigator.audioSession.type = M.sessionWas; } catch (e) { }
      if (M.bgWas && G && G.settings.music) setTimeout(() => { if (!W.Bard.playing) W.audio.startMusic(); }, 600);
      /* a proper jam counts as a song (badges) */
      if (G && M.notes >= 12) {
        G.totals.songs = (G.totals.songs || 0) + 1; W.Game.save();
        if (W.UI) W.UI.toast(`🎶 Jam session over: ${M.notes} notes! ${M.funGiven ? `+${M.funGiven} Fun` : ''}`, 2800);
      }
      if (W.Enemies && W.Enemies.nextAt && W.Enemies.nextAt < performance.now() + 8000) W.Enemies.nextAt = performance.now() + 8000;
      if (W.Visitors && W.Visitors.nextAt && W.Visitors.nextAt < performance.now() + 8000) W.Visitors.nextAt = performance.now() + 8000;
      tabLights();
      if (W.UI && W.UI.hud) W.UI.hud();
    };
    if (quick) { finish(); return; }
    M.phase = 'zoomout'; M.t0 = performance.now();
    if (h) { h.classList.add('mus-leave'); }
    setTimeout(finish, 480);
  }
  M.open = open; M.exit = exit;

  function init() { css(); addTab(); buildPanel(); }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => setTimeout(init, 0)); else init();
  document.addEventListener('visibilitychange', () => { if (document.hidden && M.on) exit(true); });
})();
} catch (e) { console.error("Warrior: music.js failed to start", e); }
