/* Warrior — behaviour engine: acts, poses, particles, weather reactions, personality-driven idling */
'use strict';
(function () {
  const A = W.Anim = {
    act: 'idle', t0: 0, dur: 3000, x: 64, dir: 1, tx: null, speed: 0, params: {}, queue: [], lastFx: {}, blinkAt: 0, anc: null,
    flash: 0, nextFlash: 0, lastSay: 0, pose: {}, last: 0, forced: false, tint: null
  };
  const GY = () => W.GROUND_Y;
  const LONG = ['sleep', 'ko'];
  const XMIN = 28, XMAX = 100;

  A.start = function (name, dur, params, now) {
    now = now || performance.now();
    A.act = name; A.t0 = now; A.dur = dur || 3000; A.params = params || {}; A.tx = null; A.lastFx = {};
    if (name === 'train') { A.tx = 92; A.speed = 26; A.dir = 1; }
    if (name === 'sleep' || name === 'ko') { A.x = 64; }
    if (name === 'walk') { A.speed = 12 + Math.max(0, (W.G.pers.vigor + 100) / 200) * 10; A.dir = Math.random() < .5 ? -1 : 1; if (A.x < XMIN + 8) A.dir = 1; if (A.x > XMAX - 8) A.dir = -1; }
    if (name === 'zoom') { A.speed = 46; A.dir = Math.random() < .5 ? -1 : 1; }
    if (name === 'poke') { W.audio.play('poke'); }
  };
  A.force = function (name, dur, params) { A.queue = []; A.start(name, dur, params); A.forced = true; };

  function baseFace(G, mood) {
    switch (mood.key) {
      case 'ecstatic': return { eyes: 'happy', mouth: 'grin', blush: 1 };
      case 'happy': return { eyes: 'open', mouth: 'smile' };
      case 'content': return { eyes: 'open', mouth: 'smile' };
      case 'meh': case 'bored': return { eyes: 'open', mouth: 'neutral' };
      case 'sad': case 'injured': case 'hungry': case 'thirsty': return { eyes: 'sad', mouth: 'frown' };
      case 'angry': return { eyes: 'angry', mouth: 'frown' };
      case 'tired': return { eyes: 'closed', mouth: 'neutral' };
      case 'sick': case 'cold': case 'dirty': return { eyes: 'sad', mouth: 'wavy' };
      case 'sleep': return { eyes: 'closed', mouth: 'neutral' };
      case 'ko': return { eyes: 'dizzy', mouth: 'open' };
    }
    return { eyes: 'open', mouth: 'smile' };
  }
  const alt = (tt, ms) => Math.floor(tt / ms) % 2;

  const ACTS = {
    idle(tt, G) { return { headDy: alt(tt, 650), _fx: [] }; },
    walk(tt) { const f = alt(tt, 170); return { legs: f ? 1 : 2, bob: f ? -1 : 0, armF: f ? 0 : 6, armB: f ? 6 : 0, _move: A.speed, _fx: [['dust', 520]], _snd: ['step', 340] }; },
    swing(tt) { const c = (tt % 700) / 700; const w = c < .55 ? -40 + c / .55 * 170 : 130 - (c - .55) / .45 * 150; return { armF: c < .55 ? 3 : 1, wAng: w, mouth: 'grin', legs: alt(tt, 350) ? 1 : 2, _fx: c > .5 && c < .6 ? [['sparkle', 1, { x: 18, y: -12 }]] : [], _snd: c > .05 && c < .12 ? ['swing', 600] : null }; },
    flex(tt) { return { armF: 3, armB: 3, mouth: 'grin', eyes: 'happy', bob: alt(tt, 220) ? -1 : 0, _fx: [['sparkle', 350]] }; },
    jump(tt) { const c = (tt % 600) / 600; return { _dy: -Math.abs(Math.sin(c * Math.PI)) * 11, armF: 2, armB: 2, eyes: 'happy', mouth: 'grin', legs: c > .1 && c < .9 ? 1 : 0, _snd: c < .04 ? ['boing', 500] : null }; },
    dance(tt) { const f = alt(tt, 280); return { legs: f ? 1 : 2, armF: f ? 2 : 0, armB: f ? 0 : 2, bob: f ? -1 : 0, eyes: 'happy', mouth: 'grin', _dx: Math.sin(tt / 280 * Math.PI) * 2, _fx: [['note', 420], ['heart', 1200]], blush: 1 }; },
    look(tt) { const k = Math.floor(tt / 700) % 4; return { look: [0, -1, 1, 0][k], mouth: 'neutral', headDy: alt(tt, 650), _fx: [] }; },
    yawn(tt, G) { const c = tt / A.dur; return { eyes: 'closed', mouth: c > .15 && c < .8 ? 'o' : 'neutral', armF: c > .15 && c < .8 ? 5 : 0, headDy: c > .5 ? 1 : 0, _fx: c > .5 && c < .55 ? [['zzz', 1]] : [] }; },
    sit(tt) { return { legs: 3, headDy: alt(tt, 800), mouth: 'smile', _fx: [] }; },
    eat(tt) { const c = tt / A.dur; return { prop: 'food', item: A.params.item, itemFrac: Math.max(0, 1 - c * 1.05), armF: 5, mouth: 'chew', eyes: 'happy', bob: alt(tt, 260) ? -1 : 0, _fx: [['crumb', 220]], _snd: ['eatsnd', 99999] }; },
    drink(tt) { const c = tt / A.dur; return { prop: 'food', item: A.params.item, itemFrac: Math.max(0, 1 - c), armF: 5, mouth: 'chew', eyes: 'closed', _fx: [['bubble', 380]] }; },
    cheer(tt) { const c = (tt % 560) / 560; return { _dy: -Math.abs(Math.sin(c * Math.PI)) * 9, armF: 2, armB: 2, eyes: 'happy', mouth: 'grin', _fx: [['star', 300], ['conf', 120]] }; },
    sad(tt) { return { headDy: 2, eyes: 'sad', mouth: 'frown', armF: 0, armB: 0, legs: 0, _dx: 0, _fx: [] }; },
    cry(tt) { return { headDy: 2, eyes: 'sad', mouth: 'open', _dx: alt(tt, 90) ? .6 : -.6, _fx: [['tear', 160, { two: 1 }]] }; },
    angry(tt) { const f = alt(tt, 150); return { eyes: 'angry', mouth: f ? 'open' : 'frown', legs: f ? 1 : 2, armF: 2, armB: 2, _dx: f ? 1 : -1, _fx: [['anger', 500]], _snd: ['hit', 700] }; },
    scared(tt) { return { eyes: 'wide', mouth: 'o', armF: 3, armB: 3, _dx: alt(tt, 70) ? 1 : -1, _fx: [['drop', 350], ['excl', 900]] }; },
    shiver(tt) { return { eyes: 'closed', mouth: 'wavy', armF: 4, armB: 4, scarf: true, _dx: alt(tt, 60) ? 1 : -1, headDy: 1, _fx: [['puff', 900]] }; },
    hot(tt) { return { eyes: 'sad', mouth: 'tongue', armF: 2, headDy: 1, _fx: [['drop', 450]], bob: alt(tt, 500) }; },
    sun(tt) { return { sun: true, legs: 3, mouth: 'smile', headDy: alt(tt, 900), armF: 0, _fx: [['sparkle', 900]] }; },
    rain(tt) { const f = alt(tt, 340); return { umbrella: true, armF: 2, mouth: 'smile', legs: f ? 1 : 2, bob: f ? -1 : 0, _move: 5, _fx: [['splash', 160]], eyes: 'happy' }; },
    snow(tt) { return { scarf: true, mouth: 'tongue', eyes: 'happy', armF: 3, armB: 3, _dir: alt(tt, 420) ? 1 : -1, bob: alt(tt, 210) ? -1 : 0, _fx: [['flake', 500]] }; },
    storm(tt) { return { eyes: 'wide', mouth: 'o', armF: 3, armB: 3, _dy: -Math.abs(Math.sin(tt / 140)) * 3, _dx: alt(tt, 70) ? 1 : -1, _fx: [['excl', 700]] }; },
    sneeze(tt) { const c = tt / A.dur; return { eyes: c > .55 && c < .7 ? 'closed' : 'sad', mouth: c > .6 ? 'open' : 'o', headDy: c > .6 ? 3 : c > .4 ? -1 : 0, armF: 5, _dx: c > .6 && c < .7 ? -2 : 0, _fx: c > .6 && c < .65 ? [['puff', 1, { burst: 3 }]] : [] }; },
    sick(tt) { return { eyes: alt(tt, 800) ? 'dizzy' : 'sad', mouth: 'wavy', thermo: true, headDy: 2, _dx: Math.sin(tt / 300), _fx: [['plus', 1400]] }; },
    limp(tt) { const f = alt(tt, 420); return { legs: f ? 1 : 0, bob: f ? -1 : 0, eyes: 'sad', mouth: 'frown', armB: 4, armF: 4, _move: 5, headDy: 1, _fx: [['drop', 900]] }; },
    hurt(tt) { return { eyes: 'closed', mouth: 'open', armF: 4, armB: 4, headDy: 2, _dx: alt(tt, 80) ? 1 : -1, _fx: [['star', 260]] }; },
    ko(tt) { return { _lying: true, eyes: 'dizzy', mouth: 'open', legs: 0, _fx: [['star', 500, { orbit: 1 }]] }; },
    sleep(tt) { return { _lying: true, eyes: 'closed', mouth: 'neutral', sleepcap: true, weapon: false, _fx: [['zzz', 1700]] }; },
    train(tt) { if (A.tx != null) { const f = alt(tt, 150); return { legs: f ? 1 : 2, armF: f ? 0 : 6, armB: f ? 6 : 0, bob: f ? -1 : 0, mouth: 'grin', eyes: 'angry', _fx: [['dust', 400]], _extra: { dummy: true } }; } const c = (tt % 640) / 640; const w = c < .5 ? -30 + c / .5 * 150 : 120 - (c - .5) / .5 * 150; return { armF: c < .5 ? 3 : 1, wAng: w, eyes: 'angry', mouth: 'grin', legs: alt(tt, 320) ? 1 : 2, _extra: { dummy: true }, _fx: c > .46 && c < .56 ? [['star', 1, { x: 26, y: -16 }], ['sparkle', 1, { x: 24, y: -12 }]] : [], _snd: c > .44 && c < .5 ? ['hit', 500] : null }; },
    play(tt) { const f = alt(tt, 260); return { _dy: -Math.abs(Math.sin(tt / 260 * Math.PI)) * 6, armF: f ? 2 : 0, armB: f ? 0 : 2, eyes: 'happy', mouth: 'grin', legs: f ? 1 : 2, _fx: [['ball', 1], ['note', 700]] }; },
    pet(tt) { return { eyes: 'happy', mouth: 'smile', blush: 1, headDy: 1 + alt(tt, 500), _fx: [['heart', 380]] }; },
    bath(tt) { return { eyes: 'closed', mouth: 'smile', headDy: alt(tt, 400), armF: 2, armB: 2, _fx: [['bubble', 90], ['sparkle', 500]] }; },
    heal(tt) { return { eyes: 'closed', mouth: 'smile', armF: 3, armB: 3, _fx: [['plus', 160], ['sparkle', 230]], glow: 1, _dy: -1 }; },
    roar(tt) { return { armF: 3, armB: 3, mouth: 'open', eyes: 'angry', _dx: alt(tt, 60) ? .6 : -.6, _fx: [['ring', 520]], _snd: ['roar', 99999] }; },
    hide(tt) { return { prop: 'shieldUp', eyes: 'wide', mouth: 'o', _dx: alt(tt, 80) ? .6 : -.6, armF: 2, armB: 2, _fx: [['drop', 600]] }; },
    treasure(tt) { const c = (tt % 700) / 700; return { _dy: -Math.abs(Math.sin(c * Math.PI)) * 8, armF: 2, armB: 2, eyes: 'happy', mouth: 'grin', _fx: [['coin', 110, { spray: 1 }], ['sparkle', 200]] }; },
    meditate(tt) { return { legs: 3, eyes: 'closed', mouth: 'neutral', armF: 6, armB: 6, _dy: -2 - alt(tt, 900), glow: 1, _fx: [['ring', 1400], ['sparkle', 600]] }; },
    sing(tt) { return { mouth: alt(tt, 240) ? 'open' : 'o', eyes: 'happy', armF: 5, _dx: Math.sin(tt / 380) * 1.5, _fx: [['note', 300]], blush: 1 }; },
    think(tt) { return { armF: 5, look: alt(tt, 900) ? -1 : 1, mouth: 'neutral', headDy: 0, _fx: [['q', 1100]] }; },
    zoom(tt) { const f = alt(tt, 90); return { legs: f ? 1 : 2, armF: f ? 0 : 6, armB: f ? 6 : 0, bob: f ? -1 : 0, mouth: 'grin', eyes: 'happy', _move: A.speed, _fx: [['dust', 100]] }; },
    blush(tt) { return { blush: 1, look: -1, headDy: 1, mouth: 'smile', eyes: 'open', _fx: [['heart', 1000]] }; },
    sleepy(tt) { return { eyes: alt(tt, 600) ? 'closed' : 'sad', mouth: 'neutral', headDy: 2, _fx: [['zzz', 1800]] }; },
    dizzy(tt) { return { eyes: 'dizzy', mouth: 'wavy', _dx: Math.sin(tt / 140) * 2, _fx: [['star', 400, { orbit: 1 }]] }; },
    hearts(tt) { return { eyes: 'happy', mouth: 'smile', blush: 1, _fx: [['heart', 300]], armF: 4 }; },
    sparkle(tt) { return { eyes: 'happy', mouth: 'grin', armF: 3, _fx: [['sparkle', 160], ['star', 500]] }; },
    refuse(tt) { return { look: alt(tt, 160) ? -1 : 1, mouth: 'frown', eyes: 'closed', armF: 4, armB: 4, _fx: [] }; },
    poke(tt) { const c = tt / A.dur; return { _dy: -Math.abs(Math.sin(Math.min(1, c * 1.4) * Math.PI)) * 6, eyes: 'wide', mouth: 'o', _fx: [] }; },
    wave(tt) { return { armF: alt(tt, 220) ? 2 : 3, mouth: 'grin', eyes: 'happy', _fx: [] }; }
  };
  A.ACTS = ACTS;

  function emit(kind, tt, opt, now) {
    const a = A.anc; if (!a) return; const P = W.Particles;
    const hx = a.headX; opt = opt || {};
    switch (kind) {
      case 'heart': P.add({ kind: 'heart', x: hx + W.rnd(-7, 5), y: a.top, vy: -13, vx: W.rnd(-3, 3), life: 1300 }); break;
      case 'star': if (opt.orbit) { const ang = now / 300; P.add({ kind: 'star', x: hx + Math.cos(ang) * 8, y: a.headY - 4 + Math.sin(ang) * 3, life: 350 }); } else if (opt.x !== undefined) { P.burst('star', hx + opt.x * A.dir, a.headY + 14 + (opt.y || 0), 3, { speed: 20, life: 500 }); } else P.add({ kind: 'star', x: hx + W.rnd(-12, 12), y: a.headY + W.rnd(-8, 12), vy: -10, life: 600 }); break;
      case 'sparkle': if (opt.x !== undefined) P.burst('sparkle', hx + opt.x * A.dir, a.headY + 14 + (opt.y || 0), 5, { speed: 24, life: 450 }); else P.add({ kind: 'sparkle', x: hx + W.rnd(-12, 12), y: a.headY + W.rnd(-8, 22), vy: -6, life: 800, col: W.pick(['#fff', '#ffe45e', '#9be0ff']) }); break;
      case 'note': P.add({ kind: 'note', x: hx + W.rnd(-10, 10), y: a.top, vy: -14, vx: W.rnd(-6, 6), life: 1300, col: W.pick(['#ffd84a', '#7ee8c8', '#ff9ad0', '#9bb8ff']) }); break;
      case 'drop': P.add({ kind: 'drop', x: hx + a.hw / 2 + 1, y: a.headY + 3, vy: 6, g: 34, life: 800 }); break;
      case 'tear': { const e = Math.round(a.hw * .28); P.add({ kind: 'tear', x: hx - e, y: a.headY + 7, vy: 10, g: 40, life: 600 }); P.add({ kind: 'tear', x: hx + e, y: a.headY + 7, vy: 10, g: 40, life: 600 }); break; }
      case 'zzz': P.add({ kind: 'zzz', x: hx + (A.act === 'sleep' ? W.rnd(-1, 2) : a.hw / 2 + 2), y: a.headY - 2, vy: -7, vx: A.act === 'sleep' ? W.rnd(2, 5) : 4, life: 2400 }); break;
      case 'puff': if (opt.burst) P.burst('puff', hx + a.hw / 2, a.mouthY, opt.burst, { speed: 14, g: 0, life: 600 }); else P.add({ kind: 'puff', x: hx + a.hw / 2 * A.dir + 2, y: a.mouthY, vx: 10 * A.dir, vy: -3, life: 700 }); break;
      case 'anger': P.add({ kind: 'anger', x: hx + a.hw / 2 - 1, y: a.headY - 4, life: 450 }); break;
      case 'plus': P.add({ kind: 'plus', x: hx + W.rnd(-12, 12), y: a.headY + W.rnd(0, 20), vy: -12, life: 900 }); break;
      case 'dust': P.add({ kind: 'dust', x: hx + W.rnd(-3, 3), y: GY() - 1, vy: -4, vx: -A.dir * 6, life: 400 }); break;
      case 'splash': P.add({ kind: 'splash', x: hx + W.rnd(-12, 12), y: GY() + W.rnd(-1, 3), life: 260 }); break;
      case 'coin': if (opt.spray) P.add({ kind: 'coin', x: hx, y: a.headY + 6, vx: W.rnd(-18, 18), vy: -34, g: 90, life: 1000 }); break;
      case 'ring': P.add({ kind: 'ring', x: hx, y: GY() - 1, life: 800, r: opt.r || 22 }); break;
      case 'bubble': P.add({ kind: 'bubble', x: hx + W.rnd(-12, 12), y: GY() - W.rnd(4, 26), vy: -14, life: 1100 }); break;
      case 'crumb': P.add({ kind: 'crumb', x: hx + a.hw / 2 * A.dir, y: a.mouthY + 2, vx: W.rnd(-4, 4), vy: 2, g: 60, life: 400, col: W.pick(['#d9a860', '#b8864a', '#f0d090']) }); break;
      case 'conf': P.add({ kind: 'conf', x: hx + W.rnd(-30, 30), y: a.headY - 14, vy: 8, vx: W.rnd(-6, 6), g: 28, life: 1200, col: W.pick(['#ff5a7a', '#ffd84a', '#4cd37b', '#4aa8ff', '#b46bff']) }); break;
      case 'q': P.add({ kind: 'q', x: hx + a.hw / 2 + 2, y: a.headY - 9, vy: -2, life: 1000 }); break;
      case 'excl': P.add({ kind: 'excl', x: hx + a.hw / 2 + 3, y: a.headY - 8, vy: -2, life: 650 }); break;
      case 'flake': P.add({ kind: 'sparkle', x: hx + W.rnd(-14, 14), y: a.headY - 6, vy: 8, life: 900, col: '#e8f4ff' }); break;
      case 'ball': P.add({ kind: 'ball', x: hx + 10 * Math.sin(now / 520 * 2), y: GY() - 6 - Math.abs(Math.sin(now / 520 * 2)) * 18, life: 70 }); break;
    }
  }

  A.pickNext = function (G, env, now) {
    if (G.ko) return ['ko', 60000];
    if (G.sleeping) return ['sleep', 60000];
    const S = G.stats, P = G.pers, mood = W.moodOf(G);
    const opts = [];
    const add = (n, w, d) => { if (w > 0) opts.push([n, w, d]); };
    const wk = env.kind;
    if (Math.random() < .42) {
      if (wk === 'storm') { add('scared', 5, 2600); add('hide', 2, 3000); add('storm', 3, 2600); }
      else if (wk === 'rain') { add('rain', 7, 5500); }
      else if (wk === 'snow') { add('snow', 7, 4800); }
      else if (env.hot && !env.night) { add('hot', 6, 4200); add('sun', 2, 4000); }
      else if (env.cold) { add('shiver', 7, 4200); }
      else if (wk === 'clear' && !env.night) { add('sun', 3, 4200); }
      else if (wk === 'fog') { add('look', 4, 3000); add('scared', 1, 2200); }
      else if (env.night) { add('sit', 2, 4200); add('look', 2, 3000); add('yawn', 2, 2600); }
    }
    if (G.sick) { add('sick', 5, 4500); add('sneeze', 3, 2200); add('sit', 2, 4000); }
    if (G.injured) { add('limp', 5, 5000); add('sit', 3, 4000); add('sad', 2, 3000); }
    if (S.sadness > 65) { add('sad', 5, 4200); add('cry', 3, 3600); add('sit', 2, 4000); }
    if (S.hunger < 25 || S.thirst < 25) { add('sad', 3, 3000); add('look', 2, 2400); }
    if (S.energy < 28) { add('yawn', 4, 2600); add('sleepy', 4, 3200); add('sit', 3, 4000); }
    if (S.fun < 25) { add('sit', 3, 4000); add('look', 2, 2600); }
    if (mood.key === 'angry') { add('angry', 5, 2600); }
    if (G.streaks.pos >= 3) { add('cheer', 2 + G.streaks.pos / 3, 2400); add('flex', 2, 2200); add('sparkle', 2, 2400); add('dance', 2, 3200); }
    if (G.streaks.neg >= 2) { add('sad', 3 + G.streaks.neg, 3600); add('sit', 3, 4200); add('hide', G.streaks.neg >= 3 ? 2 : 0, 3000); }
    if (G.scars > 0) add('flex', .6 * G.scars, 2200);
    /* life path flavor */
    switch (G.path) {
      case 'brawler': add('flex', 3, 2400); add('swing', 2, 2400); add('roar', 1, 2000); break;
      case 'sage': add('think', 3, 3200); add('look', 2, 2800); add('meditate', 1.2, 4200); break;
      case 'guardian': add('hide', .8, 2600); add('flex', 1.5, 2400); add('hearts', 2, 2600); break;
      case 'daredevil': add('jump', 3, 1800); add('zoom', 2, 3000); add('roar', 1, 2000); break;
      case 'trickster': add('look', 3, 2600); add('blush', 1, 2400); add('wave', 1.5, 2000); add('zoom', 1, 2600); break;
      case 'mystic': add('meditate', 3, 4600); add('sparkle', 2, 2600); add('think', 2, 3000); break;
      case 'berserker': add('angry', 2, 2200); add('roar', 2.5, 2200); add('swing', 3, 2400); break;
      case 'dreamer': add('sleepy', 2.5, 3400); add('sit', 3, 4400); add('sing', 2, 3400); break;
      case 'survivor': add('flex', 2, 2400); add('sit', 2, 4000); add('swing', 1.5, 2400); break;
      case 'radiant': add('cheer', 2.5, 2400); add('sparkle', 3, 2600); add('dance', 2, 3200); add('hearts', 1.5, 2600); break;
    }
    add('idle', 3, 3500 + Math.random() * 2500);
    add('walk', 3 + Math.max(0, P.vigor) / 25 - Math.max(0, -P.vigor) / 60, 3200 + Math.random() * 2500);
    add('swing', 1.5 + Math.max(0, P.bravery) / 30, 2400);
    add('flex', .8 + Math.max(0, P.bravery) / 40 + S.strength / 80, 2200);
    add('look', 1.5 + Math.max(0, P.curiosity) / 25, 2800);
    add('think', .6 + Math.max(0, P.curiosity) / 40, 3000);
    add('sit', 1.2 + Math.max(0, -P.vigor) / 25, 4500);
    add('yawn', .7 + Math.max(0, -P.vigor) / 40, 2400);
    add('jump', S.happiness > 55 ? .8 + Math.max(0, P.vigor) / 35 : 0, 1800);
    add('dance', S.happiness > 72 ? 2 : 0, 3200);
    add('zoom', P.vigor > 25 ? P.vigor / 40 : 0, 3000);
    add('hearts', P.warmth > 20 && S.happiness > 50 ? P.warmth / 40 : 0, 2600);
    add('angry', P.temper > 35 ? P.temper / 60 : 0, 2200);
    add('wave', S.happiness > 60 ? .6 : 0, 2000);
    add('sing', S.happiness > 65 ? .8 : 0, 3400);
    add('meditate', P.temper < -30 ? .7 : 0, 4500);
    add('blush', P.warmth > 40 ? .4 : 0, 2400);
    if (G.age < 2) { opts.forEach(o => { if (['swing', 'flex', 'angry', 'zoom', 'roar'].includes(o[0])) o[1] *= .2; }); }
    const pk = W.wpick(opts, o => o[1]);
    return [pk[0], pk[2] || 3000];
  };
  A.sayContext = function (G, env) {
    const mood = W.moodOf(G), S = G.stats, P = G.pers; const L = W.SAY;
    const pk = k => (L[k] && L[k].length ? W.pick(L[k]) : null);
    /* urgent needs always win */
    if (['hungry', 'thirsty', 'tired', 'dirty', 'sick', 'injured'].includes(mood.key)) return pk(mood.key);
    if (S.hunger < 28) return pk('hungry'); if (S.thirst < 28) return pk('thirsty');
    /* weather key for this moment */
    const wk = env.kind === 'storm' ? 'storm' : env.kind === 'rain' ? 'rain' : env.kind === 'snow' ? 'snow' : env.kind === 'fog' ? 'fog'
      : env.hot ? 'hot' : env.cold ? 'cold' : env.night ? 'night' : env.kind === 'cloudy' ? 'cloudy' : 'sun';
    const glum = ['sad', 'bored', 'angry', 'meh', 'cold'].includes(mood.key) || S.sadness > 55, cheery = ['ecstatic', 'happy'].includes(mood.key);
    const r = Math.random();
    /* feelings + weather together */
    if (r < .2 && (glum || cheery)) { const l = pk(wk + (glum ? '_sad' : '_happy')); if (l) return l; }
    /* weather reactions (kept from before) */
    if (r < .42) { const l = pk(wk); if (l) return l; }
    /* how they feel right now */
    if (r < .72) { const l = pk(mood.key); if (l) return l; }
    if (S.fun < 30) return pk('bored');
    if (r < .84 && G.path && L['p_' + G.path]) return pk('p_' + G.path);
    { const ks = W.AXIS_KEYS.map(k => ({ k, v: P[k] })).filter(o => Math.abs(o.v) > 25); if (ks.length) { const o = W.pick(ks); const nm = { bravery: ['timid', 'bold'], temper: ['calm', 'fiery'], vigor: ['lazy', 'hyper'], warmth: ['aloof', 'affectionate'], curiosity: ['stoic', 'curious'] }[o.k][o.v > 0 ? 1 : 0]; return pk(nm); } }
    if (S.happiness > 70) return pk('happy');
    return pk(mood.key) || pk('content');
  };
  A.update = function (now, G, env) {
    const dt = Math.min(100, now - (A.last || now)); A.last = now;
    if (!A.t0) A.t0 = now;
    if (G.ko && A.act !== 'ko') A.start('ko', 60000, {}, now);
    else if (G.sleeping && A.act !== 'sleep' && !G.ko) A.start('sleep', 60000, {}, now);
    else if (!G.sleeping && A.act === 'sleep') A.start('idle', 1500, {}, now);
    else if (!G.ko && A.act === 'ko') A.start('idle', 1500, {}, now);
    if (now - A.t0 > A.dur && !LONG.includes(A.act)) {
      A.forced = false;
      let next = A.queue.shift();
      if (!next) next = A.pickNext(G, env, now);
      A.start(next[0], next[1], next[2], now);
      if (!G.sleeping && !G.ko && A.act !== 'music' && !(W.Enemies && W.Enemies.busy()) && now - A.lastSay > 20000 && Math.random() < .34) { const s = A.sayContext(G, env); if (s) { A.lastSay = now; W.bus.emit('say', s); } }
    }
    const tt = now - A.t0, fn = ACTS[A.act] || ACTS.idle;
    const p = fn(tt, G) || {};
    const mood = W.moodOf(G), face = baseFace(G, mood);
    const pose = Object.assign({ bob: 0, legs: 0, armF: 0, armB: 0, wAng: 14 + Math.sin(now / 600) * 3, look: 0, headDy: 0 }, face, p);
    if (pose.eyes === 'open' && now > A.blinkAt && now < A.blinkAt + 130) pose.eyes = 'blink';
    if (now > A.blinkAt + 130) A.blinkAt = now + 2200 + Math.random() * 2600;
    if (G.injured && !p.armB && !['train', 'swing'].includes(A.act)) pose.armB = pose.armB || 4;
    let move = p._move || 0; if (A.tx != null) { const d = A.tx - A.x; if (Math.abs(d) < 1.5) { A.tx = null; A.t0 = now; } else { A.dir = d > 0 ? 1 : -1; move = A.speed; } }
    if (move) {
      if (A.tx == null && !p._dir) { A.x += A.dir * move * dt / 1000; }
      else if (A.tx != null) A.x += A.dir * move * dt / 1000;
      if (A.x < XMIN) { A.x = XMIN; A.dir = 1; } if (A.x > XMAX) { A.x = XMAX; A.dir = -1; }
    }
    if (p._dir) A.dir = p._dir;
    A.pose = pose; A.lying = !!p._lying; A.dx = p._dx || 0; A.dy = p._dy || 0; A.extra = p._extra || {};
    if (p._fx) p._fx.forEach(f => { const k = f[0], every = f[1], opt = f[2]; const key = k + (opt && opt.x !== undefined ? 'x' : ''); const last = A.lastFx[key] || 0; if (now - last >= every) { A.lastFx[key] = now; emit(k, tt, opt, now); } });
    if (p._snd) { const k = 'snd' + p._snd[0]; if (now - (A.lastFx[k] || 0) >= p._snd[1]) { A.lastFx[k] = now; if (p._snd[0] === 'eatsnd') W.audio.play('eat'); else W.audio.play(p._snd[0]); } }
    if (env.kind === 'storm') {
      if (!A.nextFlash) A.nextFlash = now + W.rnd(3000, 7000);
      if (now > A.nextFlash) { A.flash = 1; A.boltX = W.rint(20, 100); A.nextFlash = now + W.rnd(7000, 15000); setTimeout(() => W.audio.play('thunder'), 350); if (!G.sleeping && !G.ko && Math.random() < .6 && !['scared', 'hide', 'storm'].includes(A.act)) { A.start('scared', 2400, {}, now); } }
    } else A.nextFlash = 0;
    if (A.flash > 0) A.flash = Math.max(0, A.flash - dt / 380);
    W.Particles.update(dt);
  };

  const MESS_POS = [[30, 103], [98, 104], [54, 106], [76, 103]];
  A.render = function (ctx, G, env, now) {
    const lying = A.lying;
    W.drawSceneBack(ctx, env, now, { landscape: W.landscapeFor(G), dummy: A.extra && A.extra.dummy, noFire: G.sleeping });
    for (let i = 0; i < Math.min(4, G.messes); i++) W.drawMess(ctx, MESS_POS[i][0], MESS_POS[i][1], now, i);
    const glow = G.streaks.pos >= 5 ? .8 : (A.pose.glow ? 1 : 0);
    if (G.sleeping && !G.ko) {
      /* asleep inside a little tent; Z's float out of the doorway */
      const tx = Math.round(A.x); W.drawTent(ctx, tx, GY(), now, env);
      A.anc = { headX: tx, headY: GY() - 12, mouthY: GY() - 8, top: GY() - 26, hw: 10, bodyTop: GY() - 8 };
    } else {
      const anc = W.drawWarrior(ctx, G.dna, { x: A.x + (A.dx || 0), y: GY() + (A.dy || 0), dir: A.dir, age: G.age, t: now, pose: A.pose, lying, scars: G.scars, injured: G.injured, sick: G.sick || A.act === 'sick', glow, traits: G.traits, build: G.build, pers: G.pers, path: G.path });
      A.anc = anc;
    }
    W.Particles.draw(ctx, now);
    W.drawSceneFront(ctx, env, now, { flash: A.flash, boltX: A.boltX });
    if (G.sleeping) { ctx.fillStyle = 'rgba(6,8,36,.42)'; ctx.fillRect(0, 0, W.PW, W.PH); }
    if (!G.sleeping && Math.floor(now / 600) % 2 === 0) {
      const S = G.stats, ic = [];
      if (G.ko || G.sick || G.injured || S.health < 40) ic.push('heal');
      if (S.hunger < 25) ic.push('feed'); if (S.thirst < 25) ic.push('drop'); if (S.fun < 25) ic.push('fun'); if (S.energy < 22) ic.push('bolt');
      if (S.hygiene < 25 || G.messes >= 2) ic.push('clean'); if (S.sadness > 65) ic.push('heart');
      ctx.save(); ctx.scale(2, 2);
      ic.slice(0, 4).forEach((n, i) => { const rows = W.ICONS[n]; ctx.fillStyle = 'rgba(10,6,24,.55)'; ctx.fillRect(2 + i * 13, 2, 12, 12); W.blit(ctx, rows, 3 + i * 13, 3); });
      ctx.restore();
    }
    return W.moodOf(G);
  };
  A.needsAttention = function (G) { const S = G.stats; return !G.sleeping && (G.ko || G.sick || G.injured || S.hunger < 25 || S.thirst < 25 || S.fun < 25 || S.energy < 22 || S.hygiene < 25 || G.messes >= 2 || S.sadness > 65); };

  W.bus.on('anim', (name, dur, params) => {
    if (!W.G || W.G.stage !== 'alive') return;
    const G = W.G; if (G.sleeping && name !== 'ko') return;
    A.force(name, dur, params);
  });
})();
