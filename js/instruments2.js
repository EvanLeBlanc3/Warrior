/* Warrior — more instruments (v4.1): Lute, Pan Pipes, Accordion, Xylophone.
   Each has its own synthesized sound (no audio files), its own pixel drawing in the Warrior's hands,
   and its own playing animation. They show up in the instrument picker (setup and Settings).
   Loads after bard.js (and after sleepy.js if present). */
(function () {
  'use strict';
  if (!window.W || !W.INSTRUMENTS || !W.Bard) return;
  const ADD = [
    { id: 'lute', name: 'Lute', desc: 'A round-backed medieval lute. Very bard.', col: '#e8b060', base: 57, poly: true, wind: false },
    { id: 'panpipes', name: 'Pan Pipes', desc: 'Breathy little pipes from the hills.', col: '#a8e06a', base: 69, poly: false, wind: true },
    { id: 'accordion', name: 'Accordion', desc: 'Squeeze-box polkas and sea shanties.', col: '#ff7a8a', base: 60, poly: true, wind: false },
    { id: 'xylophone', name: 'Xylophone', desc: 'Bright rainbow bars, bonk bonk bonk.', col: '#7ad8ff', base: 72, poly: true, wind: false }
  ];
  ADD.forEach(i => { if (!W.INSTRUMENTS.some(x => x.id === i.id)) W.INSTRUMENTS.push(i); });
  const NEW = ADD.map(i => i.id), isNew = id => NEW.includes(id);
  const mf = m => 440 * Math.pow(2, (m - 69) / 12), rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- sound ---------- */
  let nb = null;
  const noiseBuf = ctx => { if (nb) return nb; const n = ctx.sampleRate, b = ctx.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (nb = b); };
  function osc(ctx, type, f, t, stop, dest, det) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (det) o.detune.setValueAtTime(det, t); o.connect(dest); o.start(t); o.stop(stop + .05); return o; }
  function pluck(g, t, peak, dec) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dec); }
  function held(g, t, peak, att, end) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + att); g.gain.setValueAtTime(Math.max(.0002, peak * .9), Math.max(t + att, end - .05)); g.gain.exponentialRampToValueAtTime(.0001, end + .1); }
  function voice(id, m, t, dur, v, det, x, dest) {
    const ctx = W.audio.ctx, f = mf(m), V = v * .22 * (x === 'bass' ? .8 : x === 'harm' ? .7 : 1), g = ctx.createGain(); g.connect(dest);
    switch (id) {
      case 'lute': {
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2400, t); lp.frequency.exponentialRampToValueAtTime(600, t + .4); lp.connect(g);
        pluck(g, t, V * .9, Math.max(.7, dur * 1.4));
        osc(ctx, 'triangle', f, t, t + dur * 1.4 + .8, lp, det); const g2 = ctx.createGain(); g2.gain.value = .35; g2.connect(lp); osc(ctx, 'sawtooth', f, t, t + .6, g2, (det || 0) + 6);
        break;
      }
      case 'panpipes': {
        const end = t + dur; held(g, t, V * 1.05, .06, end);
        osc(ctx, 'sine', f, t, end + .12, g, det); const g2 = ctx.createGain(); g2.gain.value = .18; g2.connect(g); osc(ctx, 'sine', f * 2, t, end + .12, g2, det);
        const s = ctx.createBufferSource(); s.buffer = noiseBuf(ctx); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 1.5; bp.Q.value = 4; const ng = ctx.createGain();
        held(ng, t, V * .35, .03, end); s.connect(bp); bp.connect(ng); ng.connect(dest); s.start(t, Math.random() * .5); s.stop(end + .15);
        break;
      }
      case 'accordion': {
        const end = t + dur, lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; lp.connect(g);
        held(g, t, V * .55, .05, end);
        osc(ctx, 'sawtooth', f, t, end + .12, lp, (det || 0) - 7); osc(ctx, 'sawtooth', f, t, end + .12, lp, (det || 0) + 7); osc(ctx, 'square', f / 2, t, end + .12, lp, det);
        const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.5; lg.gain.value = V * .12; l.connect(lg); lg.connect(g.gain); l.start(t); l.stop(end + .15);
        break;
      }
      case 'xylophone': {
        pluck(g, t, V * 1.2, .5);
        osc(ctx, 'sine', f, t, t + .6, g, det);
        const g2 = ctx.createGain(); pluck(g2, t, .45, .12); g2.connect(g); osc(ctx, 'sine', f * 3.93, t, t + .15, g2, det);
        const s = ctx.createBufferSource(); s.buffer = noiseBuf(ctx); const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3000; const ng = ctx.createGain(); pluck(ng, t, V * .4, .03); s.connect(hp); hp.connect(ng); ng.connect(dest); s.start(t); s.stop(t + .05);
        break;
      }
    }
  }
  const play0 = W.Bard.play;
  W.Bard.play = function (song, insId, who) {
    const r = play0.apply(this, arguments);     /* original bookkeeping (its own synth stays silent for these) */
    try {
      if (isNew(insId) && W.audio.sfxOn !== false && W.audio.ctx && W.Bard.gain) {
        const ctx = W.audio.ctx, dest = W.Bard.gain, spb = 60 / song.bpm, t0 = ctx.currentTime + .08, tier = song.tier || 0;
        const sloppy = [70, 30, 9, 3, 0][tier] || 0, late = [.09, .045, .015, .006, 0][tier] || 0;
        song.notes.forEach(n => { if (n.x === 'kick' || n.x === 'snare' || n.x === 'hat' || n.x === 'crash' || n.x === 'tom') return; try { voice(insId, n.m, Math.max(t0, t0 + n.t * spb + (late ? rnd(-late, late) : 0)), Math.max(.06, n.d * spb), n.v, sloppy ? rnd(-sloppy, sloppy) : 0, n.x, dest); } catch (e) { } });
      }
    } catch (e) { console.error(e); }
    return r;
  };

  /* ---------- drawing ---------- */
  const paint0 = W.paintInstrument;
  W.paintInstrument = function (R, tools, id, a, t) {
    if (!isNew(id)) return paint0.apply(this, arguments);
    const { fl, fp, ell } = tools, s = a.s || 1, hf = a.hf || { x: a.bw / 2 + 2, y: a.sy + 2 }, hb = a.hb || { x: -a.bw / 2 - 2, y: a.sy + 2 };
    const bw = a.bw, hw = a.hw, sy = a.sy, bb = a.bodyBot, my = a.mouthY;
    switch (id) {
      case 'lute': {
        const gx = bw / 2 - 1, gy = bb - 2.8 * s;
        fl(gx + 2 * s, gy - 3 * s, hf.x + 1.5, hf.y - 2.5, '#5a3418', 1);
        fl(hf.x + 1.5, hf.y - 2.5, hf.x + 3.5, hf.y - 1.2, '#3a2010', 1.2); for (let k = 0; k < 3; k++) R(hf.x + 2 + k * .7, hf.y - 2.6 + k * .45, .5, .5, '#f0e0b0');
        ell(gx, gy, 3.8 * s, 3 * s, '#5a3418'); ell(gx, gy, 3.4 * s, 2.6 * s, '#d89a50'); for (let k = -2; k <= 2; k += 1.3) R(gx + k * s, gy - 2.4 * s, .4, 4.6 * s, '#b07a38');
        ell(gx + .6 * s, gy - .8 * s, 1, 1, '#2a1408'); R(gx - 1.6 * s, gy + 1 * s, 2.4, .6, '#3a2414');
        break;
      }
      case 'panpipes': {
        const px = hw / 2 - 1, py = my - .5;
        for (let i = 0; i < 6; i++) { const h = (6 - i * .7) * s; R(px + i * 1.1, py, 1, h, i % 2 ? '#c8a860' : '#e0c078'); R(px + i * 1.1, py, .5, h, '#f4e0a8'); R(px + i * 1.1 + .2, py, .6, .5, '#3a2a10'); }
        R(px - .2, py + 2 * s, 6.8, .8, '#8a3a2a');
        break;
      }
      case 'accordion': {
        const sq = 1 + .5 * Math.sin(t / 220), cx = 1, cy = sy + 2.5, half = (bw / 2 + 1) * sq, h = 5 * s;
        R(cx - half - 2, cy, 2, h, '#7a2a3a'); R(cx + half, cy, 2, h, '#7a2a3a'); R(cx - half - 2, cy, 2, .5, '#c84a5a'); R(cx + half, cy, 2, .5, '#c84a5a');
        for (let k = 0; k < 3; k++) { R(cx - half - 1.6, cy + 1 + k * 1.3, .6, .6, '#f4ead0'); R(cx + half + .9, cy + 1 + k * 1.3, .6, .6, '#2a2a2a'); }
        for (let x = cx - half; x < cx + half; x += 1) R(x, cy + .3, 1, h - .6, Math.floor(x) % 2 ? '#e8e0d0' : '#ff7a8a');
        R(cx - half, cy, half * 2, .5, '#d8c060'); R(cx - half, cy + h - .5, half * 2, .5, '#d8c060');
        break;
      }
      case 'xylophone': {
        const x0 = bw / 2 - 1, y0 = bb - 2, cols = ['#ff5a5a', '#ff9a3a', '#ffd84a', '#5ad85a', '#4aa8ff', '#9a6aff'];
        R(x0 - .5, y0 + 1.2, 9 * s, .8, '#6a4a28'); R(x0 - .5, y0 - 2.4, 9 * s, .6, '#6a4a28');
        for (let i = 0; i < 6; i++) { const h = (4 - i * .35) * s; R(x0 + i * 1.4 * s, y0 - h / 2 - .4, 1.1 * s, h, cols[i]); R(x0 + i * 1.4 * s, y0 - h / 2 - .4, 1.1 * s, .4, '#ffffff'); }
        const hit = Math.sin(t / 130) > 0 ? 1 : 0;
        fl(hf.x, hf.y, x0 + 4 + hit * 3, y0 - 3.5, '#c8a070', .6); ell(x0 + 4 + hit * 3, y0 - 3.5, .9, .9, '#ff5a7a');
        fl(hb.x, hb.y, x0 + 1, y0 - 3.2 - hit, '#c8a070', .6); ell(x0 + 1, y0 - 3.2 - hit, .9, .9, '#ff5a7a');
        break;
      }
    }
  };
  const ARMS = { lute: [1, 6], panpipes: [5, 5], accordion: [2, 2], xylophone: [2, 6] };
  const pose0 = W.instrumentPose;
  W.instrumentPose = function (id) {
    if (!isNew(id)) return pose0.apply(this, arguments);
    const ins = W.INSTRUMENTS.find(i => i.id === id), a = ARMS[id];
    return { instrument: id, weapon: false, armF: a[0], armB: a[1], eyes: 'happy', mouth: ins && ins.wind ? 'o' : 'smile' };
  };
  const A = W.Anim;
  if (A && A.ACTS && A.ACTS.music) {
    const music0 = A.ACTS.music, alt = (tt, ms) => Math.floor(tt / ms) % 2;
    A.ACTS.music = function (tt, G) {
      const pose = music0.apply(this, arguments), id = G && G.instrument;
      if (!isNew(id)) return pose;
      const song = (A.params || {}).song, beat = song ? 60000 / song.bpm : 500;
      if (id === 'lute') { pose.armF = 1; pose.armB = alt(tt, beat / 2) ? 6 : 0; }
      else if (id === 'panpipes') { pose.armF = 5; pose.armB = 5; pose.mouth = 'o'; }
      else if (id === 'accordion') { pose.armF = alt(tt, beat) ? 2 : 3; pose.armB = alt(tt, beat) ? 3 : 2; }
      else if (id === 'xylophone') { pose.armF = alt(tt, beat / 2) ? 2 : 6; pose.armB = alt(tt, beat / 2) ? 6 : 2; }
      return pose;
    };
  }
})();
