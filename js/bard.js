/* Warrior — Bard: a primary instrument chosen before hatching, and little songs the Warrior makes up
   at random while wandering around. The music is composed on the spot (never the same twice) and
   gets better with age: a Hatchling noodles a few squeaky notes, a Legend plays a full tune with harmony.
   Loads after anim.js and sprite.js (it adds the "music" act and the instrument drawings). No audio files. */
(function () {
  'use strict';
  if (!window.W) return;

  /* ---------- the instruments ---------- */
  W.INSTRUMENTS = [
    { id: 'harp', name: 'Harp', desc: 'Shimmering plucked strings. Dreamy.', col: '#ffd84a', base: 60, poly: true, wind: false },
    { id: 'ocarina', name: 'Ocarina', desc: 'A sweet little clay flute. Very adventurous.', col: '#7ee8c8', base: 72, poly: false, wind: true },
    { id: 'guitar', name: 'Guitar', desc: 'Strummed chords around the campfire.', col: '#ff9f43', base: 55, poly: true, wind: false },
    { id: 'horn', name: 'Horn', desc: 'A bold brass call. Heroic and loud.', col: '#ffcf4a', base: 55, poly: false, wind: true },
    { id: 'flute', name: 'Flute', desc: 'Airy, bright and birdlike.', col: '#9bb8ff', base: 72, poly: false, wind: true },
    { id: 'fiddle', name: 'Fiddle', desc: 'A lively bowed tune for dancing.', col: '#ff9ad0', base: 62, poly: false, wind: false },
    { id: 'drum', name: 'Drum', desc: 'Boom, tak, ba-dum. Pure rhythm.', col: '#ff6a6a', base: 48, poly: false, wind: false },
    { id: 'bells', name: 'Bells', desc: 'Chiming hand bells that ring and sparkle.', col: '#e8f4ff', base: 72, poly: true, wind: false }
  ];
  const INS = id => W.INSTRUMENTS.find(i => i.id === id) || null;

  /* How often they play on their own (average gap between songs) */
  W.MUSIC_FREQ = [
    { id: 'off', name: 'Never', gap: 0 },
    { id: 'rarely', name: 'Rarely', gap: 8 * 60e3, hint: 'about every 8 minutes' },
    { id: 'sometimes', name: 'Sometimes', gap: 3 * 60e3, hint: 'about every 3 minutes' },
    { id: 'often', name: 'Often', gap: 75e3, hint: 'about every minute or so' },
    { id: 'always', name: 'All the time', gap: 25e3, hint: 'every 20 to 30 seconds' }
  ];

  /* Skill grows with age: one level per life stage band */
  W.MUSIC_SKILL = [
    { min: 0, name: 'Squeaky noodling', blurb: 'A few random notes, some of them wrong. Enthusiastic, though.' },
    { min: 2, name: 'Simple tunes', blurb: 'Short repeating patterns and little scale runs.' },
    { min: 10, name: 'Catchy melodies', blurb: 'Real phrases with a beginning, middle and end.' },
    { min: 20, name: 'Fine ballads', blurb: 'Longer songs with chords, harmony and variation.' },
    { min: 60, name: 'Masterpieces', blurb: 'Full compositions with flourishes, dynamics and a big finish.' }
  ];
  W.musicTier = age => { let t = 0; W.MUSIC_SKILL.forEach((s, i) => { if ((age || 0) >= s.min) t = i; }); return t; };

  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const chance = p => Math.random() < p;

  /* ---------- the composer ---------- */
  const SCALES = {
    major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], mixo: [0, 2, 4, 5, 7, 9, 10],
    pentaMaj: [0, 2, 4, 7, 9], pentaMin: [0, 3, 5, 7, 10]
  };
  const KEYS = [['C', 0], ['D', 2], ['E♭', 3], ['F', 5], ['G', 7], ['A', 9], ['B♭', 10]];
  /* chord progressions as scale-degree roots (0 = I) */
  const PROG_MAJ = [[0, 4, 5, 3], [0, 3, 4, 0], [0, 5, 3, 4], [0, 3, 0, 4], [5, 3, 0, 4]];
  const PROG_MIN = [[0, 5, 2, 6], [0, 3, 4, 0], [0, 6, 5, 4], [0, 3, 6, 4]];
  const RHY = [[1, 1, 1, 1], [1, .5, .5, 1, 1], [.5, .5, 1, .5, .5, 1], [1.5, .5, 1, 1], [2, 1, 1], [1, 1, 2], [.5, .5, .5, .5, 1, 1], [1, .5, .5, 2]];
  const END_RHY = [[1, 1, 2], [2, 2], [1, .5, .5, 2], [4]];

  const ADJ = ['Soggy', 'Brave', 'Sleepy', 'Golden', 'Wandering', 'Hungry', 'Moonlit', 'Tiny', 'Stubborn', 'Shiny', 'Lonely', 'Merry', 'Thundering', 'Forgotten', 'Dancing'];
  const NOUN = ['Boot', 'Slime', 'Dragon', 'Meadow', 'Campfire', 'Mushroom', 'Castle', 'Potion', 'Goblin', 'River', 'Sword', 'Snack', 'Mountain', 'Lantern', 'Pigeon'];
  const FORM = ['Ballad', 'Jig', 'Lullaby', 'March', 'Waltz', 'Serenade', 'Hymn', 'Shanty', 'Reel', 'Song'];
  function title(tier, G) {
    if (tier === 0) return pick(['Squeaky Noodle', 'Toot?', 'Bonk Bonk Song', 'Mostly Wrong Notes', 'Accidental Noise No. 3', 'Is This On?', 'Wobble']);
    if (tier === 1) return pick(['Little Marching Tune', 'Snack Time Jingle', 'Practice Piece', 'Puddle Hop', 'Up and Down Song', 'Three Note Wonder', 'Stick Song']);
    const nm = (G && G.name) || 'Warrior';
    return pick([
      () => `The ${pick(FORM)} of the ${pick(ADJ)} ${pick(NOUN)}`,
      () => `${pick(ADJ)} ${pick(NOUN)} ${pick(FORM)}`,
      () => `${nm}'s ${pick(FORM)}`,
      () => `${pick(FORM)} for a ${pick(ADJ)} ${pick(NOUN)}`
    ])();
  }

  /* chooses a mood/scale from how the Warrior is doing right now */
  function moodScale(G, env, tier) {
    const S = (G && G.stats) || {}, sad = (S.sadness || 0) > 55 || (S.happiness || 60) < 35, night = env && env.night;
    let mode = sad ? 'minor' : night ? (chance(.5) ? 'dorian' : 'minor') : (chance(.8) ? 'major' : 'mixo');
    let scale = SCALES[mode];
    if (tier <= 1) scale = (mode === 'major' || mode === 'mixo') ? SCALES.pentaMaj : SCALES.pentaMin;
    const minor = mode === 'minor' || mode === 'dorian';
    const bpm = Math.round((sad ? rnd(70, 84) : night ? rnd(76, 92) : rnd(92, 120)) + (tier === 0 ? rnd(-10, 10) : 0));
    return { scale, minor, bpm, mode };
  }

  /* make a song: [{t, d, m (midi), v (0..1), x: extra}] measured in beats */
  W.composeSong = function (G, insId, opt) {
    opt = opt || {};
    const ins = INS(insId) || W.INSTRUMENTS[0], env = opt.env || (G && W.getEnv ? W.getEnv(G) : {});
    const tier = opt.tier != null ? opt.tier : W.musicTier(G ? G.age : 0);
    const { scale, minor, bpm, mode } = moodScale(G, env, tier);
    const key = pick(KEYS), root = ins.base + key[1] - (key[1] > 6 ? 12 : 0);
    const N = scale.length;
    const deg2m = d => { const o = Math.floor(d / N), i = ((d % N) + N) % N; return root + o * 12 + scale[i]; };
    const notes = [];
    const add = (t, d, m, v, x) => notes.push({ t, d, m, v: v == null ? .8 : v, x: x || null });
    let beats = 0;

    if (ins.id === 'drum') return drumSong(G, tier, bpm, key, root, opt);

    if (tier === 0) {
      /* a hatchling: a handful of random notes, some off-key, wobbly timing */
      const n = W.rint(6, 10); let t = 0;
      for (let i = 0; i < n; i++) {
        const d = pick([.5, 1, 1, 1.5]); let m = deg2m(W.rint(0, N + 2));
        if (chance(.3)) m += pick([-1, 1, 6, -5]);
        add(t, d * .9, m, rnd(.4, 1), chance(.2) ? 'squeak' : null); t += d;
      }
      beats = t;
    } else if (tier === 1) {
      /* a little motif, repeated a step higher (or a run up and back down), landing home */
      let t = 0;
      if (chance(.5)) {
        const motif = [0, pick([1, 2]), pick([0, 2, 1])], step = pick([1, 2]);
        for (let r = 0; r < 4; r++) motif.forEach((d, i) => { add(t, .9, deg2m(d + (r < 3 ? r : 1) * step), .75 + (i === 0 ? .15 : 0)); t += 1; });
        add(t, 1.8, deg2m(0), .8); t += 2;
      } else {
        /* two runs: up and back down, then a bigger one */
        [W.rint(2, 4), W.rint(4, 6)].forEach(top => {
          for (let d = 0; d <= top; d++) { add(t, .45, deg2m(d), .7); t += .5; }
          for (let d = top - 1; d >= 0; d--) { add(t, .45, deg2m(d), .7); t += .5; }
        });
        add(t, 1.6, deg2m(0), .85); t += 2;
      }
      beats = t;
    } else {
      /* real melodies over a chord progression */
      const prog = pick(minor ? PROG_MIN : PROG_MAJ), sevenScale = SCALES[mode] || SCALES.major;
      const form = tier === 2 ? ['A', 'E'] : tier === 3 ? ['A', 'B', 'A'] : ['I', 'A', 'A', 'B', 'A'];
      const chordTones = bar => { const r = prog[bar % prog.length]; return [r, r + 2, r + 4]; }; /* in scale degrees of the 7-note scale */
      const deg7 = d => { const o = Math.floor(d / 7), i = ((d % 7) + 7) % 7; return root + o * 12 + sevenScale[i]; };
      const phrases = {};
      const makePhrase = (nb, startBar, isEnd) => {
        /* returns [{t, d, deg}] for nb bars */
        const out = []; let cur = pick([0, 2, 4]), mot = null;
        for (let b = 0; b < nb; b++) {
          const last = isEnd && b === nb - 1;
          const rh = last ? pick(END_RHY) : (b === 2 && mot && chance(.6) ? mot.rh : pick(RHY));
          if (b === 0) mot = { rh };
          let bt = 0; const ct = chordTones(startBar + b);
          rh.forEach((d, k) => {
            const strong = bt === 0 || bt === 2;
            if (last && k === rh.length - 1) cur = chance(.7) ? 7 : 0;
            else {
              let step = pick([-1, -1, 1, 1, 1, -2, 2, 0, 3, -3]); cur += step;
              if (strong) { /* snap to the nearest chord tone */ let best = cur, bd = 99; [-7, 0, 7].forEach(o => ct.forEach(c => { const dd = Math.abs(c + o - cur); if (dd < bd) { bd = dd; best = c + o; } })); cur = best; }
              cur = Math.max(-2, Math.min(10, cur));
            }
            out.push({ t: b * 4 + bt, d: d, deg: cur, strong }); bt += d;
          });
        }
        return out;
      };
      let bar = 0;
      const pushPhrase = (ph, startBar, transp, dyn) => ph.forEach(n => add((startBar * 4) + n.t, n.d * (tier >= 4 ? .92 : .85), deg7(n.deg + (transp || 0)), (n.strong ? .85 : .7) * (dyn || 1)));
      const resolve = ph => ph.map((n, i, a) => i === a.length - 1 ? Object.assign({}, n, { deg: 0, d: Math.max(2, n.d) }) : n);
      /* tier 2: a 4-bar phrase plus a 2-bar ending (6 bars). tier 3: A, B, A (12 bars). tier 4: intro, A, A, B, A (17 bars) */
      phrases.A = makePhrase(4, 0, form.length === 1);
      if (form.includes('B')) phrases.B = makePhrase(4, 4, false);
      if (form.includes('E')) phrases.E = makePhrase(2, 4, true);
      let aCount = form.filter(f => f === 'A').length, aSeen = 0;
      form.forEach((sec, si) => {
        if (sec === 'I') { for (let k = 0; k < 8; k++) add(k * .5, .4, deg7(k), .55 + k * .04); bar += 1; return; }
        let ph = phrases[sec];
        if (sec === 'A') { aSeen++; if (aSeen === aCount && aCount > 1) ph = resolve(ph); }
        const dyn = tier >= 4 ? (sec === 'B' ? 1.1 : aSeen === 1 ? .85 : 1) : 1;
        pushPhrase(ph, bar, 0, dyn);
        bar += sec === 'E' ? 2 : 4;
      });
      beats = bar * 4;
      /* harmony: bass on each bar (all tiers 2+), chords for string/bell instruments from tier 3 */
      const off = form[0] === 'I' ? 1 : 0;
      for (let b = off; b < bar; b++) {
        const r = prog[(b - off) % prog.length], bm = deg7(r) - 12;
        add(b * 4, tier >= 3 ? 1.8 : 1.4, bm, .55, 'bass');
        if (tier >= 3 && ins.poly) {
          if (ins.id === 'harp') [0, 2, 4, 7].forEach((c, k) => add(b * 4 + 1 + k * .5, 1.2, deg7(r + c) - (c === 7 ? 12 : 0), .35, 'harm'));
          else if (ins.id === 'guitar') [1, 2.5, 3].forEach(bt => add(b * 4 + bt, .5, deg7(r), .45, 'strum'));
          else add(b * 4 + 2, 1.5, deg7(r + 2), .35, 'harm');
        } else if (tier >= 3) add(b * 4 + 2, 1.6, deg7(r + 4) - 12, .35, 'bass');
      }
      /* ornaments for masters: grace notes before some strong notes */
      if (tier >= 4) notes.filter(n => !n.x && n.d >= 1 && chance(.35)).forEach(n => add(n.t - .12, .1, n.m + pick([2, 1, -1]), .5, 'grace'));
      /* the big finish */
      if (tier >= 3) { const r = prog[0]; [0, 2, 4].forEach((c, k) => add(beats, 2.5, deg7(r + c) + (k === 2 ? 0 : 0), .6, ins.poly ? 'harm' : (k === 0 ? null : 'bass'))); beats += 2.5; }
    }
    notes.sort((a, b) => a.t - b.t);
    const t = opt.maxBeats ? Math.min(beats, opt.maxBeats) : beats;
    const list = opt.maxBeats ? notes.filter(n => n.t < opt.maxBeats) : notes;
    return { title: title(tier, G), tier, bpm, beats: t, notes: list, key: key[0] + (minor ? ' minor' : ' major'), ins: ins.id };
  };

  function drumSong(G, tier, bpm, key, root, opt) {
    const notes = [], add = (t, d, m, v, x) => notes.push({ t, d, m, v, x });
    let beats;
    if (tier === 0) {
      let t = 0; const n = W.rint(6, 11);
      for (let i = 0; i < n; i++) { add(t, .3, 0, rnd(.4, 1), pick(['tom', 'tom', 'kick', 'snare'])); t += pick([.5, .75, 1, 1.25]); }
      beats = t;
    } else {
      const bars = tier === 1 ? 3 : tier === 2 ? 5 : tier === 3 ? 8 : 13;
      for (let b = 0; b < bars; b++) {
        const fill = (b % 4 === 3 && tier >= 2) || b === bars - 1;
        for (let s = 0; s < 8; s++) {
          const t = b * 4 + s * .5;
          if (fill && s >= 4) { if (tier >= 2 || s % 2 === 0) add(t, .3, [0, 2, 4, 7][s - 4] || 0, .7 + s * .03, 'tom'); continue; }
          if (s === 0 || (s === 5 && tier >= 3) || (s === 4 && tier <= 2 && tier >= 1 && chance(.3))) add(t, .3, 0, .9, 'kick');
          if (s === 4 || (tier >= 3 && s === 2 && chance(.25))) add(t, .2, 0, .75, 'snare');
          if (tier >= 2 && s % 2 === 1 || tier >= 4 && s % 2 === 0) add(t, .1, 0, .3, 'hat');
          if (tier >= 3 && s === 6 && chance(.4)) add(t, .3, pick([0, 2, 4]), .6, 'tom');
        }
      }
      add(bars * 4, .6, 0, 1, 'kick'); add(bars * 4, .6, 0, .8, 'crash');
      beats = bars * 4 + 1;
    }
    const tr = { title: title(tier, G), tier, bpm: Math.max(90, bpm), beats, notes, key: 'rhythm', ins: 'drum' };
    if (opt.maxBeats) { tr.notes = notes.filter(n => n.t < opt.maxBeats); tr.beats = Math.min(beats, opt.maxBeats); }
    return tr;
  }

  /* ---------- the synth voices ---------- */
  const Bard = W.Bard = { gain: null, playing: null, endT: 0, watch: 0, bgWasOn: false, nextAt: 0, lastAt: 0 };
  function out() {
    const a = W.audio; a.init(); if (!a.ctx) return null;
    if (!Bard.gain) { Bard.gain = a.ctx.createGain(); Bard.gain.gain.value = .9; Bard.gain.connect(a.master); }
    return Bard.gain;
  }
  function env(g, t, a, peak, dec, end) {
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, end || (t + a + dec));
  }
  function osc(ctx, type, f, t, stop, dest, detune) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (detune) o.detune.setValueAtTime(detune, t); o.connect(dest); o.start(t); o.stop(stop + .05); return o; }
  function vib(ctx, o, t, stop, rate, depth, delay) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = rate; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(depth, t + delay); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(stop + .05); }
  function noiseBuf(ctx) { if (Bard._nb) return Bard._nb; const n = ctx.sampleRate, b = ctx.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (Bard._nb = b); }
  function noise(ctx, t, dur, vol, ftype, freq, dest, q) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf(ctx); const f = ctx.createBiquadFilter(); f.type = ftype; f.frequency.value = freq; if (q) f.Q.value = q;
    const g = ctx.createGain(); env(g, t, .003, vol, dur); s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * .5); s.stop(t + dur + .05);
  }
  /* one note on an instrument. det = detune in cents (wobbly young players) */
  function voice(id, m, t, dur, v, det, x, dest) {
    const ctx = W.audio.ctx, f = mf(m), V = v * .22;
    const g = ctx.createGain(); g.connect(dest);
    switch (id) {
      case 'harp': {
        env(g, t, .004, V, Math.max(.9, dur * 1.6));
        osc(ctx, 'triangle', f, t, t + dur * 1.6 + 1, g, det);
        const g2 = ctx.createGain(); g2.gain.value = .25; g2.connect(g); osc(ctx, 'sine', f * 2, t, t + 1, g2, det);
        break;
      }
      case 'guitar': {
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(500, t + .5); lp.connect(g);
        env(g, t, .003, V * .8, Math.max(.6, dur * 1.3));
        const strum = x === 'strum' || x === 'harm' ? [0, 4, 7] : [0];
        strum.forEach((s, k) => osc(ctx, 'sawtooth', mf(m + s), t + k * .018, t + dur * 1.3 + .8, lp, det));
        break;
      }
      case 'ocarina': {
        const end = t + dur; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(V * 1.1, t + .05); g.gain.setValueAtTime(V * 1.1, end - .06); g.gain.exponentialRampToValueAtTime(.0001, end + .08);
        const o = osc(ctx, 'sine', f, t, end + .1, g, det); vib(ctx, o, t, end + .1, 5.2, f * .008, Math.min(.25, dur * .5));
        const g2 = ctx.createGain(); g2.gain.value = .12; g2.connect(g); osc(ctx, 'triangle', f * 2, t, end + .1, g2, det);
        break;
      }
      case 'flute': {
        const end = t + dur; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(V, t + .07); g.gain.setValueAtTime(V, end - .07); g.gain.exponentialRampToValueAtTime(.0001, end + .1);
        const o = osc(ctx, 'sine', f, t, end + .12, g, det); vib(ctx, o, t, end + .12, 5.8, f * .01, .18);
        const g2 = ctx.createGain(); g2.gain.value = .3; g2.connect(g); osc(ctx, 'triangle', f, t, end + .12, g2, det);
        noise(ctx, t, Math.min(.18, dur), V * .25, 'bandpass', f * 2, dest, 3);
        break;
      }
      case 'horn': {
        const end = t + dur, lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(400, t); lp.frequency.linearRampToValueAtTime(1600 + v * 1200, t + .09); lp.frequency.linearRampToValueAtTime(1100, end); lp.connect(g);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(V * .9, t + .06); g.gain.setValueAtTime(V * .8, end - .05); g.gain.exponentialRampToValueAtTime(.0001, end + .12);
        osc(ctx, 'sawtooth', f, t, end + .15, lp, det); osc(ctx, 'square', f / 2, t, end + .15, lp, det ? det + 4 : 4);
        break;
      }
      case 'fiddle': {
        const end = t + dur, bp = ctx.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 2600; bp.Q.value = 2; bp.connect(g);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(V * .7, t + .05); g.gain.setValueAtTime(V * .65, end - .05); g.gain.exponentialRampToValueAtTime(.0001, end + .1);
        const o = osc(ctx, 'sawtooth', f, t, end + .12, bp, det); vib(ctx, o, t, end + .12, 6.2, f * .012, Math.min(.2, dur * .6));
        break;
      }
      case 'bells': {
        env(g, t, .002, V * .9, Math.max(1.2, dur * 2));
        osc(ctx, 'sine', f, t, t + dur * 2 + 1.3, g, det);
        const g2 = ctx.createGain(); g2.gain.setValueAtTime(.35, t); g2.gain.exponentialRampToValueAtTime(.001, t + .5); g2.connect(g); osc(ctx, 'sine', f * 2.76, t, t + .6, g2, det);
        const g3 = ctx.createGain(); g3.gain.setValueAtTime(.15, t); g3.gain.exponentialRampToValueAtTime(.001, t + .25); g3.connect(g); osc(ctx, 'sine', f * 5.4, t, t + .3, g3, det);
        break;
      }
      case 'drum': {
        const kind = x || 'tom';
        if (kind === 'kick') { env(g, t, .002, V * 1.6, .35); const o = osc(ctx, 'sine', 150, t, t + .4, g); o.frequency.exponentialRampToValueAtTime(45, t + .3); }
        else if (kind === 'snare') { noise(ctx, t, .16, V * 1.1, 'highpass', 1500, dest); env(g, t, .002, V * .7, .1); osc(ctx, 'triangle', 190, t, t + .12, g); }
        else if (kind === 'hat') { noise(ctx, t, .04, V * .5, 'highpass', 7000, dest); }
        else if (kind === 'crash') { noise(ctx, t, 1.1, V * .7, 'highpass', 4500, dest); }
        else { const tf = 110 * Math.pow(2, (m || 0) / 12); env(g, t, .002, V * 1.3, .3); const o = osc(ctx, 'sine', tf * 1.5, t, t + .35, g, det); o.frequency.exponentialRampToValueAtTime(tf, t + .12); }
        break;
      }
    }
    if (x === 'squeak') { const g4 = ctx.createGain(); env(g4, t, .01, V * .5, .15); g4.connect(dest); const o = osc(ctx, 'square', f * 2, t, t + .2, g4); o.frequency.exponentialRampToValueAtTime(f * 3, t + .15); }
  }

  /* schedule a whole song. Young players are a bit off pitch and off beat. */
  function schedule(song, insId, age) {
    const dest = out(); if (!dest) return false;
    const ctx = W.audio.ctx, spb = 60 / song.bpm, t0 = ctx.currentTime + .08, tier = song.tier;
    const sloppy = [70, 30, 9, 3, 0][tier] || 0, late = [.09, .045, .015, .006, 0][tier] || 0;
    const fin = tier >= 4 ? 1.15 : 1; /* masters slow down a little at the very end */
    song.notes.forEach(n => {
      let tb = n.t; if (tier >= 4 && tb > song.beats - 4) tb = song.beats - 4 + (tb - (song.beats - 4)) * fin;
      const jitter = late ? rnd(-late, late) : 0, det = sloppy ? rnd(-sloppy, sloppy) : 0;
      try { voice(insId, n.m, Math.max(t0, t0 + tb * spb + jitter), Math.max(.06, n.d * spb), n.v, det, n.x, dest); } catch (e) { }
    });
    return true;
  }
  Bard.songMs = song => (song.beats * 60 / song.bpm) * 1000 * (song.tier >= 4 ? 1.06 : 1) + 700;

  /* start / stop. "who" is 'anim' (the Warrior playing on screen) or 'preview' */
  Bard.play = function (song, insId, who) {
    Bard.stop(true);
    const a = W.audio, canHear = a.sfxOn !== false;
    if (canHear) {
      if (a._mt) { a.stopMusic(); Bard.bgWasOn = true; }
      schedule(song, insId);
    }
    Bard.playing = { song, ins: insId, who: who || 'anim', t0: performance.now() };
    clearTimeout(Bard.endT); Bard.endT = setTimeout(() => Bard.stop(), Bard.songMs(song));
    clearInterval(Bard.watch); if (who !== 'preview') Bard.watch = setInterval(watchdog, 400);
    return true;
  };
  Bard.stop = function (quick) {
    clearTimeout(Bard.endT); clearInterval(Bard.watch);
    const a = W.audio;
    if (Bard.gain && a.ctx) { const g = Bard.gain; try { g.gain.setTargetAtTime(0.0001, a.ctx.currentTime, .03); } catch (e) { } setTimeout(() => { try { g.disconnect(); } catch (e) { } }, 250); Bard.gain = null; }
    const was = Bard.playing; Bard.playing = null;
    if (Bard.bgWasOn) { Bard.bgWasOn = false; if (W.G && W.G.settings.music) setTimeout(() => { if (!Bard.playing) a.startMusic(); }, quick ? 0 : 400); }
    return was;
  };
  function homeVisible() { const h = document.getElementById('v-home'), ov = document.getElementById('overlay-root'); return h && h.classList.contains('active') && !document.hidden && !(ov && ov.childElementCount); }
  function watchdog() {
    if (!Bard.playing || Bard.playing.who !== 'anim') return;
    if (!homeVisible() || W.Anim.act !== 'music') { Bard.stop(); if (W.Anim.act === 'music') W.Anim.dur = 0; }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && Bard.playing) watchdog(); });

  /* a short sample (instrument picker, settings) */
  Bard.preview = function (insId, opt) {
    opt = opt || {}; W.audio.init();
    const song = W.composeSong(opt.G || null, insId, { tier: opt.tier, maxBeats: opt.maxBeats, env: { night: false } });
    Bard.play(song, insId, 'preview'); return song;
  };

  /* ---------- when to play ---------- */
  Bard.gap = () => { const G = W.G, f = W.MUSIC_FREQ.find(x => x.id === ((G && G.settings.musicFreq) || 'sometimes')); return f ? f.gap : 0; };
  Bard.reschedule = function (soon) { const g = Bard.gap(); Bard.nextAt = g ? performance.now() + g * (soon ? rnd(.15, .45) : rnd(.6, 1.35)) : 0; };
  Bard.canPlay = function (G) {
    return !!(G && G.instrument && INS(G.instrument) && G.stage === 'alive' && !G.needsName && !G.sleeping && !G.ko && !G.sick && G.stats.energy > 12);
  };
  Bard.due = function (G, now) {
    const g = Bard.gap(); if (!g) return false;
    if (!Bard.nextAt) Bard.reschedule(true);
    if (now < Bard.nextAt) return false;
    if (!Bard.canPlay(G) || !homeVisible()) { Bard.nextAt = now + 20000; return false; }
    return true;
  };

  /* ---------- the "music" act + hooks into the behaviour engine ---------- */
  const A = W.Anim;
  if (A && A.ACTS) {
    const alt = (tt, ms) => Math.floor(tt / ms) % 2;
    A.ACTS.music = function (tt, G) {
      const p = A.params || {}, song = p.song, id = (G && G.instrument) || 'harp', tier = song ? song.tier : 0;
      const walking = !!p.walk, f = alt(tt, 300), beatMs = song ? 60000 / song.bpm : 500;
      const pose = { instrument: id, weapon: false, legs: walking ? (f ? 1 : 2) : 0, bob: walking ? (f ? -1 : 0) : (alt(tt, beatMs) ? -1 : 0), headDy: alt(tt, beatMs * 2), _fx: [] };
      if (walking) pose._move = 6 + tier;
      /* feelings: young ones look surprised at the noise; masters close their eyes and feel it */
      pose.eyes = tier === 0 ? (alt(tt, 900) ? 'wide' : 'happy') : tier >= 3 && alt(tt, 2400) ? 'closed' : 'happy';
      pose.mouth = INS(id) && INS(id).wind ? 'o' : tier === 0 ? 'o' : 'smile';
      switch (id) {
        case 'guitar': pose.armF = 1; pose.armB = alt(tt, beatMs / 2) ? 6 : 0; break;
        case 'harp': pose.armF = alt(tt, beatMs / 2) ? 1 : 6; pose.armB = 0; break;
        case 'ocarina': case 'flute': case 'horn': pose.armF = 5; pose.armB = 5; break;
        case 'fiddle': pose.armF = 5; pose.armB = alt(tt, beatMs) ? 6 : 1; break;
        case 'drum': pose.armF = alt(tt, beatMs / 2) ? 2 : 6; pose.armB = alt(tt, beatMs / 2) ? 6 : 2; break;
        case 'bells': pose.armF = alt(tt, beatMs / 2) ? 2 : 3; pose.armB = 0; break;
      }
      /* a floating note for every note played */
      if (song && A.anc) {
        const spb = 60000 / song.bpm; let i = p._ni || 0;
        while (i < song.notes.length && song.notes[i].t * spb <= tt) {
          const n = song.notes[i]; i++;
          if (n.x === 'hat' || n.x === 'grace' || (n.x && n.x !== 'squeak' && Math.random() < .6)) continue;
          const col = n.x === 'squeak' ? '#ff6a6a' : (tier >= 3 && Math.random() < .3 ? '#fff' : INS(id).col);
          W.Particles.add({ kind: 'note', x: A.anc.headX + A.dir * (A.anc.hw / 2 + 3) + W.rnd(-3, 3), y: A.anc.top + 2, vy: -12 - tier * 2, vx: A.dir * W.rnd(2, 8), life: 1100 + tier * 150, col });
          if (tier >= 4 && Math.random() < .25) W.Particles.add({ kind: 'sparkle', x: A.anc.headX + W.rnd(-12, 12), y: A.anc.headY + W.rnd(-4, 14), vy: -6, life: 700, col: '#ffe45e' });
        }
        p._ni = i;
      }
      return pose;
    };

    const origPick = A.pickNext;
    A.pickNext = function (G, env, now) {
      try {
        if (Bard.due(G, now || performance.now())) {
          const song = W.composeSong(G, G.instrument, { env });
          return ['music', Bard.songMs(song), { song, walk: Math.random() < .6 }];
        }
      } catch (e) { console.error(e); }
      return origPick.apply(this, arguments);
    };

    const origStart = A.start;
    A.start = function (name, dur, params, now) {
      const wasMusic = A.act === 'music';
      if (wasMusic && name !== 'music' && Bard.playing && Bard.playing.who === 'anim') Bard.stop();
      if (name === 'music') {
        const G = W.G; params = params || {};
        if (!params.song && G && G.instrument) { params.song = W.composeSong(G, G.instrument, { env: W.getEnv(G) }); dur = Bard.songMs(params.song); }
        if (!params.song) return origStart.call(this, 'idle', 2000, {}, now);
      }
      const r = origStart.call(this, name, dur, params, now);
      if (name === 'music') {
        A.dir = Math.random() < .5 ? -1 : 1; if (A.x < 40) A.dir = 1; if (A.x > 88) A.dir = -1;
        played(params.song);
      }
      return r;
    };
  }

  /* bookkeeping after a song starts: journal milestones, totals, a speech bubble with the title */
  function played(song) {
    const G = W.G; if (!G || !song) return;
    Bard.lastAt = performance.now(); Bard.reschedule(false);
    Bard.play(song, G.instrument, 'anim');
    G.totals.songs = (G.totals.songs || 0) + 1;
    const ins = INS(G.instrument), n = G.totals.songs, sk = W.MUSIC_SKILL[song.tier];
    if (n === 1) W.Game.log('growth', `${G.name} played their very first tune on the ${ins.name.toLowerCase()}: “${song.title}”. It was… a start.`);
    else if ([10, 25, 50, 100, 250, 500, 1000].includes(n)) W.Game.log('growth', `${G.name} has now played ${n} songs on the ${ins.name.toLowerCase()}.`);
    if (G.bardTier == null) G.bardTier = song.tier;
    else if (G.bardTier < song.tier) { G.bardTier = song.tier; W.Game.log('growth', `${G.name}'s music has grown up: now playing ${sk.name.toLowerCase()}.`); }
    G.stats.fun = W.clamp(G.stats.fun + 1); G.stats.happiness = W.clamp(G.stats.happiness + 1);
    if (Math.random() < .75) W.bus.emit('say', `🎶 “${song.title}”`);
    W.Game.save();
  }

  /* ---------- drawing the instrument in the Warrior's hands ---------- */
  /* R/tools are the sprite painter's (facing-aware) drawing functions; a = body anchors */
  W.paintInstrument = function (R, tools, id, a, t) {
    const { fl, fp, ell } = tools, s = a.s || 1, hf = a.hf || { x: a.bw / 2 + 2, y: a.sy + 2 }, hb = a.hb || { x: -a.bw / 2 - 2, y: a.sy + 2 };
    const bw = a.bw, hw = a.hw, sy = a.sy, bb = a.bodyBot, my = a.mouthY;
    const wood = '#8a5228', woodD = '#5a3418', woodH = '#c27a3a', gold = '#e0b040', goldD = '#a87a20', goldH = '#fff0a0';
    switch (id) {
      case 'guitar': {
        const gx = bw / 2 - 1, gy = bb - 2.5 * s;
        fl(gx + 2 * s, gy - 3 * s, hf.x + 1.5, hf.y - 2.5, woodD, 1);
        R(hf.x + 1, hf.y - 4, 2, 2, '#3a2414'); R(hf.x + 1, hf.y - 4, 2, .5, '#7a5030');
        ell(gx, gy, 3.4 * s, 2.8 * s, woodD); ell(gx, gy, 3 * s, 2.4 * s, woodH); ell(gx + 1.6 * s, gy - 2.6 * s, 2.2 * s, 1.8 * s, woodH);
        ell(gx + .8 * s, gy - 1.2 * s, .9, .9, '#2a1408'); R(gx - 1.5 * s, gy + .8 * s, 2, .5, '#3a2414'); R(gx - 2 * s, gy - 1.5 * s, 1, .5, '#ffd8a0');
        break;
      }
      case 'harp': {
        const x0 = bw / 2 - .5, top = sy - 6 * s, bot = bb + 1, px = x0 + 6.5 * s;
        for (let i = 1; i <= 5; i++) { const x = x0 + i * 1.05 * s, yt = top + 3 * s - 3 * s * (x - x0) / (px - x0) + .5, yb = top + 3 * s + (bot - top - 3 * s) * (x - x0) / (px - x0 + .5); if (yb > yt) R(x, yt, .5, yb - yt, i % 2 ? '#f6ecd0' : '#e8d8b0'); }
        fl(x0, top + 3 * s, px, top, gold, 1); fl(x0, top + 3 * s, px - .5, bot, wood, 1.5); fl(px, top, px, bot, gold, 1);
        R(px - .5, top - .5, 1.5, 1, goldH); R(px - .5, bot - .5, 2, 1, goldD);
        break;
      }
      case 'ocarina': {
        const ox = hw / 2 + 1.5, oy = my + 1;
        R(hw / 2 - 1.5, my - .2, 2, 1, '#3a7aa8');
        ell(ox + 1, oy, 3 * s, 1.8 * s, '#2a6a98'); ell(ox + 1, oy - .2, 2.6 * s, 1.4 * s, '#5aa8d8'); R(ox - .5, oy - 1, 2, .5, '#c8ecff');
        R(ox + .5, oy, .5, .5, '#123048'); R(ox + 1.8, oy, .5, .5, '#123048'); R(ox + 3, oy - .2, .5, .5, '#123048');
        break;
      }
      case 'flute': {
        const fx = hw / 2 - 2.5, fy = my;
        R(fx, fy, 14 * s, 1, '#c8ccd8'); R(fx, fy, 14 * s, .5, '#f4f6ff'); R(fx + 14 * s - 1, fy - .2, 1, 1.4, '#9aa0b4');
        for (let i = 0; i < 5; i++) R(fx + 4 + i * 1.9 * s, fy + .2, .5, .5, '#4a4e66');
        break;
      }
      case 'horn': {
        const hx = hw / 2 - 1, hy = my;
        R(hx, hy, 2.5, .8, goldD);
        fl(hx + 2.5, hy + .4, hx + 3.5, hy + 3, gold, 1); fl(hx + 3.5, hy + 3, hx + 6, hy + 3, gold, 1); fl(hx + 6, hy + 3, hx + 6.5, hy + .5, gold, 1);
        fl(hx + 2.5, hy + .4, hx + 6.5, hy + .4, gold, 1);
        for (let i = 0; i < 4; i++) R(hx + 6.5 + i, hy + .4 - i * .7 * s, 1, 1 + i * 1.4 * s, i === 3 ? goldD : gold);
        R(hx + 7, hy - .2, 2, .5, goldH); R(hx + 4, hy + 1.2, 1, 1, '#c89020');
        break;
      }
      case 'fiddle': {
        const fx = hw / 2 - 2, fy = my + 3.5;
        fl(fx + 2, fy - .5, fx + 9 * s, fy - 3, '#2a1a10', 1); R(fx + 9 * s - .5, fy - 4, 1.5, 1.5, woodD);
        ell(fx, fy, 2.8 * s, 2 * s, '#6a2c10'); ell(fx, fy - .2, 2.4 * s, 1.6 * s, '#b0522a'); R(fx - .5, fy - .5, .5, 1, '#2a1408'); R(fx + .5, fy - .5, .5, 1, '#2a1408');
        const off = Math.sin(t / 160) * 2.5;
        fl(fx - 4 + off, fy + 3, fx + 4 + off, fy - 2.5, '#e8dcc0', .5); R(fx - 4.5 + off, fy + 2.5, 1, 1, '#3a2414');
        break;
      }
      case 'drum': {
        const dx = bw / 2 + 1, dy = bb - 1, w = 7 * s, h = 4.5 * s;
        R(dx - w / 2, dy - h, w, h, '#b83030'); R(dx - w / 2, dy - h, w, .8, gold); R(dx - w / 2, dy - .8, w, .8, gold);
        for (let i = 0; i < w - 1; i += 2) { fl(dx - w / 2 + i, dy - h + .8, dx - w / 2 + i + 1, dy - .8, '#f4ead0', .5); }
        ell(dx, dy - h, w / 2, 1, '#f4ead0'); R(dx - w / 2, dy - h - .5, w, .5, '#fff');
        R(dx + w / 2 - .5, dy - h + .8, .5, h - 1.6, '#7a1a1a');
        fl(hf.x, hf.y, hf.x + 2.5, hf.y - 2.5, woodH, .8); R(hf.x + 2.2, hf.y - 3, 1, 1, '#f4ead0');
        fl(hb.x, hb.y, hb.x - 2, hb.y - 2.5, woodH, .8);
        break;
      }
      case 'bells': {
        const sw = Math.sin(t / 120) * 1.2, bx = hf.x + .5, by = hf.y - 1;
        R(bx - .5, by - 3, 1, 3, woodD);
        fp([[bx - 1 + sw * .3, by], [bx + 1 + sw * .3, by], [bx + 2.4 + sw, by + 3.6 * s], [bx - 2.4 + sw, by + 3.6 * s]], gold);
        R(bx - 2.4 + sw, by + 3.6 * s - .5, 4.8, .5, goldD); R(bx - .5 + sw * .3, by + .3, .5, 2, goldH); R(bx - .5 + sw * 1.4, by + 3.6 * s, 1, 1, '#7a5a20');
        break;
      }
    }
  };

  /* a still "holding it" pose for previews */
  W.instrumentPose = function (id) {
    const arms = { guitar: [1, 6], harp: [1, 0], ocarina: [5, 5], flute: [5, 5], horn: [5, 5], fiddle: [5, 1], drum: [2, 6], bells: [2, 0] }[id] || [0, 0];
    const ins = INS(id);
    return { instrument: id, weapon: false, armF: arms[0], armB: arms[1], eyes: 'happy', mouth: ins && ins.wind ? 'o' : 'smile' };
  };
  /* a pixel icon of an instrument (setup picker, settings) */
  let _ic = null;
  W.instrumentIcon = function (canvas, id) {
    const [cw, ch] = W.fitBitmap(canvas); const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, cw, ch);
    if (!_ic) { const c = document.createElement('canvas'); c.width = 160; c.height = 160; _ic = { c, x: c.getContext('2d', { willReadFrequently: true }) }; }
    const T = _ic.x; T.setTransform(1, 0, 0, 1, 0, 0); T.clearRect(0, 0, 160, 160);
    const k = 4, ox = 20, oy = 30;
    const R = (x, y, w, h, c) => { if (!c || w <= 0 || h <= 0) return; T.fillStyle = c; T.fillRect(Math.round((ox + x) * k), Math.round((oy + y) * k), Math.max(2, Math.round(w * k)), Math.max(2, Math.round(h * k))); };
    const a = { bw: 8, hw: 10, sy: -11, bodyTop: -12, bodyBot: -3, mouthY: -15, s: 1, hf: id === 'drum' ? { x: 4.5, y: -10 } : { x: 7, y: -12 }, hb: id === 'drum' ? { x: 3, y: -10 } : { x: -6, y: -9 } };
    W.paintInstrument(R, mkT(R), id, a, 400);
    const d = T.getImageData(0, 0, 160, 160).data; let mnx = 999, mny = 999, mxx = -1, mxy = -1;
    for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) if (d[(y * 160 + x) * 4 + 3] > 20) { if (x < mnx) mnx = x; if (x > mxx) mxx = x; if (y < mny) mny = y; if (y > mxy) mxy = y; }
    if (mxx < 0) return;
    const bw = mxx - mnx + 1, bh = mxy - mny + 1, pad = 6 * (window.devicePixelRatio || 1), sc = Math.min((cw - pad * 2) / bw, (ch - pad * 2) / bh, 3);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(_ic.c, mnx, mny, bw, bh, Math.round((cw - bw * sc) / 2), Math.round((ch - bh * sc) / 2), bw * sc, bh * sc);
  };
  function mkT(R) {
    const fl = (x0, y0, x1, y1, c, th = .5) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2)); for (let i = 0; i <= n; i++) R(x0 + (x1 - x0) * i / n - th / 2, y0 + (y1 - y0) * i / n - th / 2, th, th, c); };
    const fp = (pts, c) => { let mn = 1e9, mx = -1e9; pts.forEach(p => { mn = Math.min(mn, p[1]); mx = Math.max(mx, p[1]); }); for (let y = Math.floor(mn * 2) / 2; y <= mx; y += .5) { const yc = y + .25, xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((p, q) => p - q); for (let k = 0; k + 1 < xs.length; k += 2) R(xs[k], y, xs[k + 1] - xs[k], .5, c); } };
    const ell = (cx, cy, rx, ry, c) => { for (let y = -ry; y < ry; y += .5) { const w = rx * Math.sqrt(Math.max(0, 1 - ((y + .25) / ry) * ((y + .25) / ry))) * 2; if (w > 0) R(cx - w / 2, cy + y, w, .5, c); } };
    return { fl, fp, ell };
  }

  /* ---------- badges for musicians ---------- */
  if (W.BADGES) {
    const has = id => W.BADGES.some(b => b.id === id), T = G => (G.totals && G.totals.songs) || 0;
    const add = (tier, id, e, n, d, k) => { if (!has(id)) W.BADGES.push({ cat: 'heart', tier, id, e, n, d, t: G => T(G) >= k, p: G => [Math.min(T(G), k), k], secret: false }); };
    add(1, 'song1', '🎵', 'First Song', 'Hear your Warrior play their first tune.', 1);
    add(2, 'song25', '🎶', 'Wandering Bard', 'Your Warrior plays 25 songs.', 25);
    add(3, 'song100', '🎼', 'Maestro', 'Your Warrior plays 100 songs.', 100);
    if (!has('masterpiece')) W.BADGES.push({ cat: 'growth', tier: 3, id: 'masterpiece', e: '🏛️', n: 'Masterpiece', d: 'Your Warrior grows old enough to play a masterpiece.', t: G => (G.bardTier || 0) >= 4, secret: false });
  }
})();
