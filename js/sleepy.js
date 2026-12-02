/* Warrior — v3.5 / v3.9
   1. Sleepy songs: under 20 energy, songs are shorter, slower and softer, and the Warrior yawns partway through.
   2. Tap a meter (Belly, Water, Fun, Energy, Clean, Health) to see its exact number in the stat box for 2 seconds.
      v3.9: the number now shows in a separate layer on top of the box, and that layer is always removed after
      2 seconds, so the box can never get stuck on a meter.
   Loads after bard.js and statbox.js. */
(function () {
  'use strict';
  if (!window.W) return;
  const SLEEPY = 20;

  /* ---------- 1. sleepy songs ---------- */
  const compose = W.composeSong;
  if (typeof compose === 'function') W.composeSong = function (G, insId, opt) {
    const song = compose.apply(this, arguments);
    try {
      if (!G || !G.stats || G.stats.energy >= SLEEPY || (opt && opt.maxBeats) || !song || !song.notes.length) return song;
      const keep = Math.max(4, Math.round(song.beats * .4));
      let notes = song.notes.filter(n => n.t < keep).map(n => Object.assign({}, n, { v: n.v * .65, d: Math.min(n.d, keep - n.t) }));
      const yawnAt = Math.max(2, Math.round(keep * .5)), gap = 2.5;
      notes = notes.filter(n => n.t < yawnAt - .2 || n.t >= yawnAt).map(n => n.t >= yawnAt ? Object.assign({}, n, { t: n.t + gap }) : n);
      let beats = keep + gap;
      const last = notes.filter(n => !n.x).pop();
      if (last) { notes.push({ t: beats, d: 1.6, m: last.m - 2, v: .35, x: null }); beats += 1.8; }
      return Object.assign(song, {
        notes, beats, bpm: Math.max(50, Math.round(song.bpm * .85)), sleepy: true, yawnAt, yawnBeats: gap,
        title: song.title + W.pick([' (sleepy version)', ' (half asleep)', ' (with yawns)'])
      });
    } catch (e) { console.error(e); return song; }
  };

  const A = W.Anim;
  if (A && A.ACTS && A.ACTS.music) {
    const music = A.ACTS.music;
    A.ACTS.music = function (tt, G) {
      const pose = music.apply(this, arguments), p = A.params || {}, s = p.song;
      if (!s || !s.sleepy) return pose;
      const spb = 60000 / s.bpm, y0 = s.yawnAt * spb, y1 = (s.yawnAt + s.yawnBeats) * spb;
      if (tt >= y0 && tt < y1) {
        const c = (tt - y0) / (y1 - y0);
        if (!p._yawned) { p._yawned = true; W.bus.emit('say', W.pick(['*yaaaawn*', '*yawn* …where was I?', 'Mmmh… *yaaawn*', '*yawn* sorry, sorry…'])); A.lastSay = performance.now(); }
        pose.eyes = 'closed'; pose.mouth = c > .1 && c < .85 ? 'o' : 'neutral';
        pose.armF = c > .1 && c < .85 ? 5 : pose.armF; pose.armB = 0; pose.headDy = c > .4 ? 1 : 0; pose.bob = 0;
        pose.legs = 0; delete pose._move;
      } else {
        pose.eyes = Math.floor(tt / 700) % 3 === 0 ? 'closed' : 'sad';
        pose.headDy = 1;
        if (pose._move) pose._move = Math.max(3, pose._move - 3);
        pose._fx = (pose._fx || []).concat([['zzz', 2400]]);
      }
      return pose;
    };
  }

  /* ---------- 2. tap a meter to see its number (overlay, never touches the real box contents) ---------- */
  const LABEL = { hunger: ['🍖', 'Belly'], thirst: ['💧', 'Water'], fun: ['🎮', 'Fun'], energy: ['⚡', 'Energy'], hygiene: ['🫧', 'Clean'], health: ['❤️', 'Health'] };
  let timer = 0;
  function clearPeek() {
    clearTimeout(timer); timer = 0;
    document.querySelectorAll('.wpk-peek').forEach(el => el.remove());      /* removes every copy, wherever it ended up */
  }
  function peek(k) {
    const box = document.getElementById('statbox'), G = W.G; if (!box || !G || !LABEL[k]) return;
    clearPeek();
    const v = Math.round(G.stats[k]), L = LABEL[k];
    const el = document.createElement('div'); el.className = 'wpk-peek';
    el.innerHTML = `<div class="wpk-h"><span>${L[0]} ${L[1]}</span><span class="wpk-n">${v} / 100</span></div><div class="wpk-m">${L[1]} is at <b>${v}</b> out of 100.</div>`;
    box.appendChild(el);
    timer = setTimeout(clearPeek, 2000);
  }
  function bind() {
    const m = document.getElementById('meters'); if (!m) return;
    m.addEventListener('click', e => { const el = e.target.closest('.meter'); if (el && el.dataset.k) { if (W.audio && W.audio.play) W.audio.play('tap'); peek(el.dataset.k); } });
    /* safety net: leaving the app or switching tabs also clears it */
    document.addEventListener('visibilitychange', clearPeek);
    const st = document.createElement('style');
    st.textContent = [
      '#meters .meter{cursor:pointer;-webkit-tap-highlight-color:transparent}#meters .meter:active{transform:scale(.96)}',
      '.wpk-peek{position:absolute;inset:0;z-index:3;box-sizing:border-box;padding:5px 9px 6px;border-radius:12px;background:linear-gradient(#2a1c58,#201348);pointer-events:none;animation:wpkIn .2s steps(3)}',
      '.wpk-h{display:flex;align-items:center;height:14px;font-size:11.5px;font-weight:900;letter-spacing:.4px;text-transform:uppercase;color:var(--gold,#ffcf4a);white-space:nowrap}',
      '.wpk-n{margin-left:auto;font-size:8.5px;letter-spacing:1px;color:#1d1626;background:var(--gold,#ffcf4a);border-radius:6px;padding:2px 5px}',
      '.wpk-m{margin-top:4px;font-size:11.5px;line-height:1.25;font-weight:700;color:#eadfff}',
      '@keyframes wpkIn{from{opacity:.4}to{opacity:1}}'
    ].join('\n');
    document.head.appendChild(st);
  }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bind); else bind();
})();
