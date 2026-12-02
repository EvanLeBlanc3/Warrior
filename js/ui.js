/* Warrior — interface: boot, HUD, menus, reports, setup/hatching/naming, stats, journal, settings, backup */
'use strict';
(function () {
  const $ = W.$, $$ = W.$$, esc = W.esc;
  const UI = W.UI = {};
  let tab = 'home', toastT = 0, bubbleT = 0, started = false;

  /* ---------- helpers ---------- */
  /* Size a 256x228 pixel canvas: whole-number scale when it fits well, smooth fractional scale otherwise */
  W.fitScreen = function (cv, availCss, maxCss) {
    const dpr = window.devicePixelRatio || 1, raw = Math.min(availCss, maxCss || 9999) * dpr / W.PW;
    let sc = Math.floor(raw); if (sc < 1 || sc < raw * 0.88) sc = raw;
    cv.style.width = (W.PW * sc / dpr) + 'px'; cv.style.height = (W.PH * sc / dpr) + 'px'; return W.PW * sc / dpr;
  };
  function fitMain() {
    const app = $('#app'), cv = $('#screen'); const w = W.fitScreen(cv, app.clientWidth - 20 - 18 - 10, 360);
    $('#meters').style.maxWidth = $('#actions').style.maxWidth = $('#reports').style.maxWidth = Math.max(300, w + 28) + 'px';
  }
  UI.fxChips = function (out) {
    return (out || []).map((o, i) => {
      const bad = o.k === 'sadness' ? o.v > 0 : o.v < 0; const lbl = W.STAT_LABEL[o.k] || o.k;
      return `<span class="fx ${bad ? 'n' : 'p'}" style="animation-delay:${i * 90}ms">${o.v > 0 ? '+' : ''}${o.v} ${lbl}</span>`;
    }).join('');
  };
  UI.fxText = out => (out || []).map(o => `${o.v > 0 ? '+' : ''}${o.v} ${W.STAT_LABEL[o.k] || o.k}`).join(', ');
  UI.toast = function (txt, ms = 2800) { const el = $('#toast'); el.textContent = txt; el.classList.remove('hidden'); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(toastT); toastT = setTimeout(() => el.classList.add('hidden'), ms); };
  UI.say = function (txt, ms = 4200) {
    const el = $('#bubble'); el.textContent = txt; el.classList.remove('hidden');
    const a = W.Anim; el.style.setProperty('--tail', Math.max(12, Math.min(88, (a.x / 128) * 100)) + '%');
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(bubbleT); bubbleT = setTimeout(() => el.classList.add('hidden'), ms);
  };
  UI.banner = function (title, sub) {
    const b = document.createElement('div'); b.className = 'banner'; b.innerHTML = `<b>${esc(title)}${sub ? `<small>${esc(sub)}</small>` : ''}</b>`; $('#app').appendChild(b); setTimeout(() => b.remove(), 2700);
  };
  /* ---------- screen transitions (Settings > Screen transitions picks one, or Random) ---------- */
  W.TRANSITIONS = [
    { id: 'pixels', name: 'Pixel Blocks', e: '🟪' }, { id: 'fade', name: 'Fade', e: '🌫️' }, { id: 'slide', name: 'Slide', e: '➡️' },
    { id: 'curtains', name: 'Theater Curtains', e: '🎭' }, { id: 'iris', name: 'Iris Circle', e: '⭕' }, { id: 'blinds', name: 'Blinds', e: '🪟' },
    { id: 'diamonds', name: 'Diamonds', e: '🔷' }, { id: 'dissolve', name: 'Dissolve', e: '✨' }, { id: 'spiral', name: 'Spiral', e: '🌀' },
    { id: 'tv', name: 'Old TV', e: '📺' }, { id: 'slash', name: 'Sword Slash', e: '⚔️' }
  ];
  const WIPE_DK = '#1d1040', WIPE_MID = '#4a2fa0', WIPE_GOLD = '#ffcf4a';
  const ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  /* each painter draws the cover at progress p (0..1); cover=true while closing, false while opening */
  const WIPES = {
    pixels(x, w, h, p, cover, S) {
      if (!S.cells) { const cs = 30, cols = Math.ceil(w / cs), rows = Math.ceil(h / cs); S.cs = cs; S.cells = []; for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) S.cells.push({ r, q, d: Math.random() * .55 + ((r + q) / (rows + cols)) * .45 }); }
      const cs = S.cs;
      S.cells.forEach(ce => {
        const s = Math.max(0, Math.min(1, (p - ce.d * .6) / .4)), k = cover ? s : 1 - s; if (k <= 0) return;
        const sz = Math.ceil(cs * k), ox = ce.q * cs + (cs - sz) / 2, oy = ce.r * cs + (cs - sz) / 2;
        x.fillStyle = WIPE_DK; x.fillRect(ox, oy, sz, sz); if (sz > 12) { x.fillStyle = (ce.r + ce.q) % 5 === 0 ? WIPE_GOLD : WIPE_MID; x.fillRect(ox + 3, oy + 3, sz - 6, sz - 6); x.fillStyle = WIPE_DK; x.fillRect(ox + 6, oy + 6, sz - 12, sz - 12); }
      });
    },
    fade(x, w, h, p, cover) { x.globalAlpha = cover ? ease(p) : 1 - ease(p); x.fillStyle = WIPE_DK; x.fillRect(0, 0, w, h); x.globalAlpha = 1; },
    slide(x, w, h, p, cover) {
      const e = ease(p), x0 = cover ? 0 : w * e, x1 = cover ? w * e : w; if (x1 <= x0) return;
      x.fillStyle = WIPE_DK; x.fillRect(x0, 0, x1 - x0, h);
      for (let i = 0; i < h; i += 24) { x.fillStyle = (i / 24) % 2 ? WIPE_MID : '#2a1858'; x.fillRect(x0, i, x1 - x0, 12); }
      x.fillStyle = WIPE_GOLD; if (cover && x1 < w) x.fillRect(x1 - 6, 0, 6, h); if (!cover && x0 > 0) x.fillRect(x0, 0, 6, h);
    },
    curtains(x, w, h, p, cover) {
      const k = cover ? ease(p) : 1 - ease(p), half = w / 2 * k; if (half <= 0) return;
      const side = (x0, dirn) => {
        x.fillStyle = '#8a1626'; x.fillRect(x0, 0, half, h);
        for (let i = 0; i < half; i += 14) { x.fillStyle = '#b02236'; x.fillRect(dirn > 0 ? x0 + i : x0 + half - i - 7, 0, 7, h); x.fillStyle = '#5e0e1a'; x.fillRect(dirn > 0 ? x0 + i + 10 : x0 + half - i - 12, 0, 2, h); }
        x.fillStyle = WIPE_GOLD; x.fillRect(dirn > 0 ? x0 + half - 4 : x0, 0, 4, h);
        for (let y = 8; y < h; y += 16) { x.fillStyle = '#ffe48a'; x.fillRect(dirn > 0 ? x0 + half - 6 : x0 + 2, y, 4, 6); }
      };
      side(0, 1); side(w - half, -1);
      x.fillStyle = '#5e0e1a'; x.fillRect(0, 0, w, 14 * k); x.fillStyle = WIPE_GOLD; x.fillRect(0, 14 * k - 3, w, 3 * k);
    },
    iris(x, w, h, p, cover) {
      const R0 = Math.hypot(w, h) / 2 + 4, r = R0 * (cover ? 1 - ease(p) : ease(p)), cx = w / 2, cy = h * .42;
      x.fillStyle = WIPE_DK; x.fillRect(0, 0, w, h);
      if (r > 1) { x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.globalCompositeOperation = 'source-over'; x.strokeStyle = WIPE_GOLD; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, r + 2, 0, Math.PI * 2); x.stroke(); }
    },
    blinds(x, w, h, p, cover) {
      const n = 12, bh = Math.ceil(h / n);
      for (let i = 0; i < n; i++) {
        const s = Math.max(0, Math.min(1, (p - i / n * .45) / .55)), k = cover ? ease(s) : 1 - ease(s); if (k <= 0) continue;
        const hh = bh * k; x.fillStyle = i % 2 ? WIPE_MID : WIPE_DK; x.fillRect(0, i * bh, w, hh); x.fillStyle = WIPE_GOLD; if (hh > 4) x.fillRect(0, i * bh + hh - 2, w, 2);
      }
    },
    diamonds(x, w, h, p, cover) {
      const cs = 36, cols = Math.ceil(w / cs) + 1, rows = Math.ceil(h / cs) + 1, cx = w / 2, cy = h / 2, md = Math.hypot(cx, cy);
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        const px = q * cs, py = r * cs, d = Math.hypot(px - cx, py - cy) / md, s = Math.max(0, Math.min(1, (p - d * .5) / .5)), k = cover ? s : 1 - s; if (k <= 0) continue;
        const rr = cs * .75 * k; x.fillStyle = (r + q) % 4 === 0 ? WIPE_GOLD : (r + q) % 2 ? WIPE_MID : WIPE_DK;
        x.beginPath(); x.moveTo(px, py - rr); x.lineTo(px + rr, py); x.lineTo(px, py + rr); x.lineTo(px - rr, py); x.closePath(); x.fill();
      }
    },
    dissolve(x, w, h, p, cover, S) {
      if (!S.d) { const cs = 12, cols = Math.ceil(w / cs), rows = Math.ceil(h / cs); S.cs = cs; S.cols = cols; S.d = []; for (let i = 0; i < cols * rows; i++) S.d.push(Math.random()); }
      const cs = S.cs, k = ease(p);
      S.d.forEach((d, i) => { const on = cover ? d < k : d >= k; if (!on) return; x.fillStyle = d < .04 ? WIPE_GOLD : d < .5 ? WIPE_DK : '#24154e'; x.fillRect((i % S.cols) * cs, Math.floor(i / S.cols) * cs, cs, cs); });
    },
    spiral(x, w, h, p, cover, S) {
      if (!S.order) {
        const cs = 32, cols = Math.ceil(w / cs), rows = Math.ceil(h / cs), out = []; let t = 0, b = rows - 1, l = 0, r = cols - 1;
        while (t <= b && l <= r) { for (let q = l; q <= r; q++) out.push([t, q]); t++; for (let rr = t; rr <= b; rr++) out.push([rr, r]); r--; if (t <= b) { for (let q = r; q >= l; q--) out.push([b, q]); b--; } if (l <= r) { for (let rr = b; rr >= t; rr--) out.push([rr, l]); l++; } }
        S.order = out; S.cs = cs;
      }
      const n = S.order.length, k = p * n, cs = S.cs;
      S.order.forEach((c, i) => { const on = cover ? i < k : i >= k; if (!on) return; x.fillStyle = i % 7 === 0 ? WIPE_GOLD : i % 2 ? WIPE_MID : WIPE_DK; x.fillRect(c[1] * cs, c[0] * cs, cs, cs); x.fillStyle = WIPE_DK; x.fillRect(c[1] * cs + 4, c[0] * cs + 4, cs - 8, cs - 8); });
    },
    tv(x, w, h, p, cover) {
      /* closing: the picture squashes to a bright line, then to a dot. opening: the reverse */
      const q = cover ? p : 1 - p, cy = h / 2;
      x.fillStyle = '#05030c';
      if (q < .6) { const k = ease(q / .6), gap = (h / 2) * (1 - k); x.fillRect(0, 0, w, cy - gap); x.fillRect(0, cy + gap, w, cy - gap + 1); x.fillStyle = 'rgba(255,255,255,' + (k * .35).toFixed(2) + ')'; x.fillRect(0, cy - gap, w, gap * 2); }
      else { const k = ease((q - .6) / .4); x.fillRect(0, 0, w, h); const lw = w * (1 - k) + 6; x.fillStyle = '#e8f6ff'; x.fillRect((w - lw) / 2, cy - 2, lw, 4); x.fillStyle = 'rgba(160,220,255,.5)'; x.fillRect((w - lw) / 2 - 4, cy - 5, lw + 8, 10); }
    },
    slash(x, w, h, p, cover) {
      const e = ease(p), tilt = h * .55, edge = (w + tilt) * e;
      const poly = cover ? [[0, 0], [edge, 0], [edge - tilt, h], [0, h]] : [[edge, 0], [w + tilt, 0], [w + tilt, h], [edge - tilt, h]];
      x.fillStyle = WIPE_DK; x.beginPath(); x.moveTo(poly[0][0], poly[0][1]); poly.slice(1).forEach(pt => x.lineTo(pt[0], pt[1])); x.closePath(); x.fill();
      if (p > 0 && p < 1) { x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.moveTo(edge, 0); x.lineTo(edge - tilt, h); x.stroke(); x.strokeStyle = 'rgba(155,224,255,.6)'; x.lineWidth = 14; x.beginPath(); x.moveTo(edge + 6, 0); x.lineTo(edge - tilt + 6, h); x.stroke(); }
    }
  };
  UI.transitionType = function () {
    const s = W.G && W.G.settings, v = (s && s.transition) || 'pixels';
    if (v === 'random') { const opts = W.TRANSITIONS.filter(t => t.id !== UI._lastWipe); const pk = opts[Math.floor(Math.random() * opts.length)].id; UI._lastWipe = pk; return pk; }
    return (WIPES[v] || v === 'none') ? v : 'pixels';
  };
  UI.wipe = function (mid, force) {
    const type = force || UI.transitionType();
    if (type === 'none') { try { mid && mid(); } catch (e) { console.error(e); } return Promise.resolve(); }
    return new Promise(res => {
      const c = $('#wipe'), app = $('#app'), w = app.clientWidth, h = app.clientHeight; c.width = w; c.height = h; const x = c.getContext('2d');
      const paint = WIPES[type] || WIPES.pixels, S = {};
      W.audio.play(type === 'slash' ? 'swing' : 'wipe');
      const draw = (p, cover) => { x.clearRect(0, 0, w, h); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; paint(x, w, h, p, cover, S); };
      const D = { curtains: 380, tv: 300, iris: 320, fade: 240 }[type] || 280; let t0 = performance.now();
      const a = now => { const p = Math.min(1, (now - t0) / D); draw(p, true); if (p < 1) requestAnimationFrame(a); else { try { mid && mid(); } catch (e) { console.error(e); } t0 = performance.now(); requestAnimationFrame(b); } };
      const b = now => { const p = Math.min(1, (now - t0) / D); draw(p, false); if (p < 1) requestAnimationFrame(b); else { x.clearRect(0, 0, w, h); res(); } };
      requestAnimationFrame(a);
    });
  };
  /* ---------- sheets ---------- */
  UI.closeSheet = function (quiet) { const r = $('#sheet-root'); if (r.childElementCount && !quiet) W.audio.play('close'); r.innerHTML = ''; if (UI._onClose) { const f = UI._onClose; UI._onClose = null; f(); } };
  UI.sheet = function (html, o = {}) {
    UI.closeSheet(true); const r = $('#sheet-root'); const scrim = document.createElement('div'); scrim.className = 'scrim'; const sh = document.createElement('div'); sh.className = 'sheet'; sh.innerHTML = '<div class="grab"></div>' + html;
    r.append(scrim, sh); if (!o.modal) scrim.onclick = () => UI.closeSheet(); UI._onClose = o.onClose || null; W.audio.play('open'); return sh;
  };

  /* ---------- HUD ---------- */
  const METERS = [['hunger', 'feed', 'Belly', '#ff9f43'], ['thirst', 'drop', 'Water', '#4aa8ff'], ['fun', 'fun', 'Fun', '#b46bff'], ['energy', 'bolt', 'Energy', '#ffd84a'], ['hygiene', 'clean', 'Clean', '#5eead4'], ['health', 'heart', 'Health', '#ff5c7a']];
  const ACTIONS = [['feed', 'feed', 'Feed'], ['drink', 'drink', 'Drink'], ['play', 'play', 'Play'], ['train', 'train', 'Train'], ['clean', 'clean', 'Clean'], ['sleep', 'sleep', 'Sleep'], ['heal', 'heal', 'Heal'], ['pet', 'pet', 'Pet']];
  function buildHUD() {
    $('#meters').innerHTML = METERS.map(m => `<div class="meter" data-k="${m[0]}"><div class="mh">${W.iconImg(m[1], 1)}<span>${m[2]}</span></div><div class="segs" style="--c:${m[3]}"><i></i><i></i><i></i><i></i><i></i></div></div>`).join('');
    $('#actions').innerHTML = ACTIONS.map(a => `<button class="act" data-a="${a[0]}">${W.iconImg(a[1], 3)}<span class="lbl">${a[2]}</span></button>`).join('');
    $('#btn-good .ri').innerHTML = W.iconImg('star', 2); $('#btn-bad .ri').innerHTML = W.iconImg('skull', 2);
    $$('#tabs .ti').forEach(t => t.innerHTML = W.iconImg(t.dataset.i, 2));
    $('#scn-btn').innerHTML = W.iconImg('mtn', 2);
  }
  UI.hud = function () {
    const G = W.G; if (!G || G.stage !== 'alive' || G.needsName) return;
    const env = W.getEnv(G), st = W.STAGES[W.stageOf(G.age)];
    $('#tb-name').textContent = G.name || 'Warrior';
    $('#tb-sub').textContent = `LV ${G.level} · ${st.name} · Day ${G.age}`;
    $('#tb-weather').innerHTML = env.known ? `<span>${W.weatherEmoji(env)}</span><span>${W.fmtTemp(G, env.tempC)}</span>` : `<span>📍</span><span>Weather</span>`;
    $('#tb-coins').innerHTML = `${W.iconImg('coin', 2)}<span>${G.coins}</span>`;
    $$('#meters .meter').forEach(m => {
      const k = m.dataset.k, v = G.stats[k], n = v <= 0 ? 0 : Math.ceil(v / 20);
      $$('.segs i', m).forEach((s, i) => s.classList.toggle('f', i < n)); m.classList.toggle('low', v < 22 && !G.sleeping);
    });
    const S = G.stats, dot = { feed: S.hunger < 30, drink: S.thirst < 30, play: S.fun < 30, train: false, clean: S.hygiene < 30 || G.messes >= 2, sleep: S.energy < 25 && !G.sleeping, heal: G.sick || G.injured || G.ko || S.health < 45, pet: S.sadness > 60 };
    $$('#actions .act').forEach(b => {
      const a = b.dataset.a; let d = b.querySelector('.dot'); if (dot[a] && !d) { d = document.createElement('i'); d.className = 'dot'; b.appendChild(d); } else if (!dot[a] && d) d.remove();
      if (a === 'sleep') { b.querySelector('.lbl').textContent = G.sleeping ? 'Wake' : 'Sleep'; }
    });
    $('#dev-xp i').style.width = Math.round(G.xp / W.xpNeed(G.level) * 100) + '%'; $('#dev-xp-label').textContent = 'LV ' + G.level; $('#dev-age').textContent = 'DAY ' + G.age;
    $('#led').classList.toggle('on', W.Anim.needsAttention(G));
    const mood = W.moodOf(G); $('#screen-tag').textContent = `${mood.e} ${mood.label}`;
    UI.applyFrame();
    document.body.classList.toggle('sleeping', G.sleeping);
  };

  /* ---------- device frame color ---------- */
  UI.frameColor = function () { const G = W.G, f = G.settings && G.settings.frame; return f && f !== 'auto' ? f : (G.dna ? W.hexMix(G.dna.cape, '#6a4fd8', .55) : '#6a4fd8'); };
  UI.applyFrame = function () {
    const sc = UI.frameColor(), root = document.documentElement.style, n = parseInt(sc.slice(1), 16), lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    root.setProperty('--shell', sc); root.setProperty('--shell-d', W.shade(sc, -.45)); root.setProperty('--shell-l', W.shade(sc, .35));
    root.setProperty('--dev-ink', lum > .62 ? '#2a2236' : 'rgba(255,255,255,.9)'); root.setProperty('--dev-ink-sh', lum > .62 ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.4)');
  };
  UI.frameHTML = function (small) {
    const cur = W.G.settings.frame || 'auto', nm = (W.FRAMES.find(f => f.id === cur) || W.FRAMES[0]).n;
    return `<div class="swatches frame-sw">${W.FRAMES.map(f => `<button class="sw ${small ? 'sm' : ''} ${f.id === 'auto' ? 'auto' : ''} ${f.id === cur ? 'sel' : ''}" data-f="${f.id}" style="background:${f.id === 'auto' ? 'none' : f.id}" aria-label="${esc(f.n)}"></button>`).join('')}</div><div class="frame-name">Frame: <b style="color:var(--gold)">${esc(nm)}</b></div>`;
  };
  UI.bindFrame = function (root, again) {
    $$('.frame-sw .sw', root).forEach(b => b.onclick = () => {
      const G = W.G, v = b.dataset.f; if ((G.settings.frame || 'auto') === v) return; W.audio.init(); W.audio.play('equip'); G.settings.frame = v; UI.applyFrame(); W.Game.noteFrame(); W.Game.save();
      $$('.frame-sw .sw', root).forEach(x => x.classList.toggle('sel', x === b)); const nm = (W.FRAMES.find(f => f.id === v) || W.FRAMES[0]).n; const lab = $('.frame-name', root); if (lab) lab.innerHTML = `Frame: <b style="color:var(--gold)">${esc(nm)}</b>`;
    });
  };

  /* ---------- orientation: counter-rotate so the app always stays upright on the phone ---------- */
  function applyOrientation() {
    const st = $('#stage'), w = window.innerWidth, h = window.innerHeight;
    if (w <= h) { st.style.cssText = ''; return; }
    let o = typeof window.orientation === 'number' ? window.orientation : null;
    if (o === null && screen.orientation) o = screen.orientation.type.includes('secondary') ? -90 : 90;
    const deg = o === -90 || o === 270 ? 90 : -90;
    st.style.cssText = `inset:auto;left:50%;top:50%;width:${h}px;height:${w}px;transform:translate(-50%,-50%) rotate(${deg}deg);`;
  }

  /* ---------- main render loop ---------- */
  let lastDraw = 0, ctx = null;
  function frame(now) {
    requestAnimationFrame(frame);
    const G = W.G; if (!G || G.stage !== 'alive' || !started) return;
    if (tab !== 'home' || document.hidden) return;
    if (now - lastDraw < 48) return; lastDraw = now;
    const env = W.getEnv(G); W.Anim.update(now, G, env);
    if (!ctx) { ctx = $('#screen').getContext('2d'); ctx.imageSmoothingEnabled = false; }
    W.Anim.render(ctx, G, env, now);
  }
  function simTick() {
    const G = W.G; if (!G || G.stage !== 'alive' || !started) return;
    W.Game.tick(Date.now()); UI.hud(); if (Math.random() < .002) W.Game.fetchWeather(false);
    ambient(); if (!UI._sheetOpen()) UI.showPending(); flushBadges();
  }
  UI.badgeQ = []; let badgeT = 0;
  UI.dropBadgeToasts = ids => { UI.badgeQ = UI.badgeQ.filter(b => !ids.includes(b.id)); };
  function flushBadges() { if (!UI.badgeQ.length || tab !== 'home' || UI._sheetOpen() || Date.now() < badgeT) return; const b = UI.badgeQ.shift(); badgeT = Date.now() + 3600; UI.toast(`🏅 ${b.e} ${b.n} unlocked! +${W.BADGE_TIERS[b.tier].coins} coins`, 3400); W.audio.play('coin'); }
  UI._sheetOpen = () => $('#sheet-root').childElementCount > 0 || $('#overlay-root').childElementCount > 0;
  let nextAmb = Date.now() + 90e3;
  function ambient() {
    const G = W.G; if (Date.now() < nextAmb || G.sleeping || G.ko || tab !== 'home' || UI._sheetOpen()) return;
    nextAmb = Date.now() + W.rnd(100, 260) * 1000;
    const ev = W.wpick(W.AMBIENT, e => e.w); W.Game.applyFx(ev.fx, 1, false);
    W.bus.emit('anim', ev.anim, 2800); UI.say(ev.em + ' ' + ev.say); W.Game.log('event', ev.say);
  }

  /* ---------- menus ---------- */
  function listBtns(items, kind) {
    return items.map(f => `<button class="listbtn" data-id="${f.id}"><span class="em">${f.icon || f.em}</span><span><b>${f.name}</b><small>${f.hint || f.desc || ''}</small></span><span class="cost">${f.cost ? f.cost + ' 🪙' : (kind === 'game' ? '' : 'Free')}</span></button>`).join('');
  }
  function doResult(r, emoji) {
    if (!r.ok) { if (r.msg) UI.toast(r.msg); W.audio.play('wrong'); return false; }
    if (!r.silent) UI.toast(`${emoji || '✔️'} ${r.name ? r.name + ': ' : ''}${UI.fxText(r.out)}${r.note ? ' — ' + r.note : ''}`, 3600);
    UI.hud(); W.Game.save(); return true;
  }
  UI.openFeed = function () {
    const G = W.G; const sh = UI.sheet(`<h3>🍖 Feed ${esc(G.name)}</h3><div class="sub">Belly: ${Math.round(G.stats.hunger)}/100 · You have ${G.coins} coins</div>${listBtns(W.FOODS)}`);
    $$('.listbtn', sh).forEach(b => b.onclick = () => { W.audio.init(); const r = W.Game.feed(b.dataset.id); if (r.ok) { UI.closeSheet(true); W.audio.play('eat'); } doResult(r, '🍽️'); });
  };
  UI.openDrink = function () {
    const G = W.G; const sh = UI.sheet(`<h3>🥤 Drinks</h3><div class="sub">Hydration: ${Math.round(G.stats.thirst)}/100 · You have ${G.coins} coins</div>${listBtns(W.DRINKS)}`);
    $$('.listbtn', sh).forEach(b => b.onclick = () => { W.audio.init(); const r = W.Game.drink(b.dataset.id); if (r.ok) { UI.closeSheet(true); W.audio.play('drink'); } doResult(r, '🥤'); });
  };
  UI.openPlay = function () {
    const G = W.G; if (G.sleeping || G.ko) { UI.toast(G.ko ? `${G.name} is knocked out!` : `Shh! ${G.name} is sleeping.`); return; }
    if (G.stats.energy < 12) { UI.toast(`${G.name} is too tired to play.`); return; }
    const items = Object.entries(W.MG.GAMES).map(([id, g]) => ({ id, name: g.name, icon: g.em, desc: `<span style="color:var(--teal);font-weight:900">${g.tag}</span> · ${g.desc}${G.best[id] ? ` <b style="color:var(--gold)">· Best ${G.best[id]}/${g.max}</b>` : ''}` }));
    const sh = UI.sheet(`<h3>🎮 Play</h3><div class="sub">${items.length} mini-games. Each boosts Fun and XP, and some train strength, wisdom or courage. Better scores, better rewards.</div>${listBtns(items, 'game')}`);
    $$('.listbtn', sh).forEach(b => b.onclick = async () => { UI.closeSheet(true); W.audio.init(); await UI.wipe(() => W.MG.open(b.dataset.id)); });
  };
  UI.doAction = function (a) {
    const G = W.G; W.audio.init(); W.audio.play('tap');
    switch (a) {
      case 'feed': if (G.ko || G.sleeping) { UI.toast(W.Game.canAct('feed').msg); break; } UI.openFeed(); break;
      case 'drink': if (G.ko || G.sleeping) { UI.toast(W.Game.canAct('drink').msg); break; } UI.openDrink(); break;
      case 'play': UI.openPlay(); break;
      case 'train': { const r = W.Game.trainAction(); doResult(r, '💪'); break; }
      case 'clean': { const r = W.Game.clean(); if (r.ok) W.audio.play('bubble'); doResult(r, '🫧'); break; }
      case 'heal': { const r = W.Game.heal(); if (r.ok) W.audio.play('heal'); doResult(r, '💚'); break; }
      case 'pet': { const r = W.Game.pet(); if (r.ok) W.audio.play('pet'); doResult(r, '💗'); break; }
      case 'sleep': { const r = W.Game.sleep(false); if (r.ok) { if (W.G.sleeping) { W.audio.play('sleep'); UI.toast(`Sweet dreams, ${G.name}. 🌙`); } else { W.audio.play('wake'); UI.toast('Good morning! ☀️'); } } else if (r.msg) UI.toast(r.msg); UI.hud(); W.Game.save(); break; }
    }
  };

  /* ---------- scenery picker ---------- */
  UI.openScenery = function () {
    const G = W.G, env = W.getEnv(G), cur = G.landscape || 'auto', now = W.landscapeFor(G);
    const items = [{ id: 'auto', name: 'Surprise me', icon: '🎲', desc: 'A new place every day.' }].concat(W.LANDSCAPES);
    const sh = UI.sheet(`<h3>🏞️ Scenery</h3><div class="sub">Every place reacts to the weather and time of day. Now showing: <b style="color:var(--gold)">${esc(W.LANDSCAPES.find(l => l.id === now).name)}</b>.</div>
      <div class="scn-grid">${items.map(l => `<button class="scn ${cur === l.id ? 'sel' : ''}" data-id="${l.id}">${l.id === 'auto' ? '<div class="em" style="font-size:46px;text-align:center;padding:26px 0;background:#120a28;border-radius:8px">🎲</div>' : '<canvas width="256" height="228"></canvas>'}<b>${l.icon} ${esc(l.name)}</b><small>${esc(l.desc)}</small></button>`).join('')}</div>
      <h3 style="margin-top:16px;font-size:15px">🎨 Device frame</h3><div class="sub" style="margin-bottom:6px">Pick the color of the frame around the screen.</div>${UI.frameHTML(true)}`);
    UI.bindFrame(sh);
    $$('.scn', sh).forEach((b, i) => { const id = b.dataset.id; if (id !== 'auto') setTimeout(() => { try { W.renderSceneThumb($('canvas', b), id, env); } catch (e) { } }, 30 + i * 40); b.onclick = () => { W.audio.play('select'); G.landscape = id; W.Game.save(); UI.closeSheet(true); UI.toast('Scenery: ' + (id === 'auto' ? 'Surprise me 🎲' : W.LANDSCAPES.find(l => l.id === id).name), 2500); if (tab === 'settings') renderSettings(); }; });
  };

  /* ---------- report good / bad ---------- */
  UI.openReport = function (kind) {
    const G = W.G, good = kind === 'good', cats = good ? W.GOOD_CATS : W.BAD_CATS; let cat = cats[0].id, size = 'medium';
    const sh = UI.sheet(`<h3>${good ? '★ Something good happened' : '☠ Something rough happened'}</h3>
      <div class="sub">${good ? `Tell ${esc(G.name)} about a win, big or small.` : `Tell ${esc(G.name)} what went wrong. It's okay, they can take it.`} Their reaction is different every time — nobody knows what comes next.</div>
      <div class="lbl">What kind?</div><div class="chips" id="rp-cats">${cats.map((c, i) => `<button class="pick ${i === 0 ? 'sel ' + (good ? 'gd' : 'bd') : ''}" data-c="${c.id}"><span>${c.icon}</span>${c.name}</button>`).join('')}</div>
      <div class="lbl">How big?</div><div class="chips" id="rp-size">${W.SIZES.map(s => `<button class="pick ${s.id === 'medium' ? 'sel ' + (good ? 'gd' : 'bd') : ''}" data-s="${s.id}">${s.name}</button>`).join('')}</div>
      <div class="lbl">What happened? (optional)</div><textarea id="rp-note" maxlength="140" placeholder="${good ? 'e.g. Finished a big project at work' : 'e.g. Had a really stressful meeting'}"></textarea>
      <button class="btn ${good ? 'green' : 'red'} block" id="rp-go" style="margin-top:12px">🎲 Tell ${esc(G.name)}</button>`);
    const sel = (wrap, attr, set) => $$('.pick', $(wrap, sh)).forEach(b => b.onclick = () => { W.audio.play('select'); $$('.pick', $(wrap, sh)).forEach(x => x.classList.remove('sel', 'gd', 'bd')); b.classList.add('sel', good ? 'gd' : 'bd'); set(b.dataset[attr]); });
    sel('#rp-cats', 'c', v => cat = v); sel('#rp-size', 's', v => size = v);
    $('#rp-go', sh).onclick = () => {
      const note = $('#rp-note', sh).value.trim(); W.audio.init(); W.audio.play('dice');
      sh.innerHTML = `<div class="grab"></div><div class="diceroll">🎲</div><div class="muted" style="text-align:center">${esc(G.name)} is thinking…</div>`;
      setTimeout(() => W.audio.play('dice'), 500);
      setTimeout(() => UI.showResult(W.Game.report(kind, cat, size, note)), 1250);
    };
  };
  UI.showResult = function (r) {
    const G = W.G, good = r.kind === 'good';
    const sh = UI.sheet(`<div class="resultcard"><div class="big">${r.outcome.e}</div><h3>${esc(r.outcome.t)}</h3>
      ${r.note ? `<div class="note-quote">"${esc(r.note)}"</div>` : ''}
      <div class="story">${esc(r.text)}</div><div class="fxchips" style="justify-content:center">${UI.fxChips(r.out)}</div>
      ${(r.extras || []).map(e => `<div class="card" style="padding:8px 10px;margin:6px 0;text-align:left">${e.icon} ${esc(e.text)}</div>`).join('')}
      ${r.streakMsg ? `<div class="card" style="border-color:var(--gold);padding:8px 10px;margin:6px 0">${esc(r.streakMsg)}</div>` : ''}
      ${r.comfort ? `<div class="card" style="border-color:var(--purple);padding:8px 10px;margin:6px 0">${esc(r.comfort)}</div>` : ''}
      <div class="muted" style="margin:8px 0">Positive streak ${G.streaks.pos} · Negative streak ${G.streaks.neg}</div>
      <button class="btn ${good ? 'green' : 'ghost'} block" id="rs-ok">${good ? 'Awesome!' : 'Thanks, friend'}</button></div>`, { modal: true });
    W.audio.play(good ? 'good' : 'bad'); if (!good && (r.outcome.special === 'injure' || r.outcome.special === 'scar' || r.outcome.id === 'boss')) setTimeout(() => W.audio.play('hurt'), 400);
    $('#rs-ok', sh).onclick = () => { UI.closeSheet(); UI.hud(); W.Game.save(); };
    UI.hud(); W.Game.save();
  };

  /* ---------- pending popups (daily growth etc.) ---------- */
  function previewCanvas(id, G, age) {
    const c = document.getElementById(id); if (!c) return;
    W.portrait(c, G.dna, { age, scars: G.scars, traits: G.traits, build: G.build, pers: G.pers, pose: { eyes: 'happy', mouth: 'grin' } }, { align: 'bottom', pad: 6 });
  }
  const PV_STYLE = 'image-rendering:pixelated;border-radius:12px;border:2px solid var(--line);margin:6px auto;display:block;background:linear-gradient(#7fd0ff 0 70%,#6ec762 70% 86%,#cfae74 86%)';
  UI.showPending = function () {
    const G = W.G; if (!G || !G.pending || !G.pending.length || G.needsName) return;
    let p = G.pending.shift();
    if (p.type === 'away' && p.mins < 60) return UI.showPending();
    if (p.type === 'dawn' && G.pending.some(x => x.type === 'dawn')) {
      const all = [p].concat(G.pending.filter(x => x.type === 'dawn')); G.pending = G.pending.filter(x => x.type !== 'dawn');
      p = { type: 'multi', items: all };
    }
    W.Game.save();
    let html = '', onMount = null;
    if (p.type === 'dawn') {
      const evolved = p.stage != null, stg = W.STAGES[W.stageOf(G.age)];
      html = `<div class="resultcard"><div class="muted">${evolved ? '✨ EVOLUTION ✨' : p.milestone ? '🎉 MILESTONE 🎉' : '🌅 NEW DAY'}</div><h3>Day ${p.age}</h3>
        <canvas id="pv-c" style="${PV_STYLE};width:${evolved ? 150 : 112}px;height:${evolved ? 165 : 124}px"></canvas>${evolved ? `<h3 style="color:var(--teal);font-size:16px">${esc(G.name)} is now a ${stg.name}!</h3><div class="muted">${stg.blurb}</div>` : ''}
        <div class="story">${esc(p.ev)}</div>${p.look ? `<div class="card" style="text-align:left;padding:8px 10px;margin:6px 0"><div class="lbl" style="margin:0 0 4px">New look & growth</div><div class="muted" style="color:#dcd2f5">${esc(p.look)}</div></div>` : ''}<div class="fxchips" style="justify-content:center">${UI.fxChips(p.fx)}</div>
        <div class="muted">Personality now: <b style="color:var(--gold)">${esc(p.title)}</b></div><button class="btn gold block" id="pd-ok" style="margin-top:12px">${evolved ? 'Wow!' : 'Good morning!'}</button></div>`;
      onMount = () => previewCanvas('pv-c', G, G.age);
      W.audio.play(evolved ? 'level' : 'wake'); if (evolved) UI.banner('EVOLVED!', `${stg.name}`);
    } else if (p.type === 'multi') {
      const last = p.items[p.items.length - 1], evo = p.items.filter(i => i.stage != null).pop(), stg = W.STAGES[W.stageOf(G.age)];
      html = `<div class="resultcard"><div class="muted">${evo ? '✨ EVOLUTION ✨' : '🌅 WHILE YOU WERE AWAY'}</div><h3>Days ${p.items[0].age}–${last.age}</h3>
        <canvas id="pv-c" style="${PV_STYLE};width:130px;height:143px"></canvas>
        ${evo ? `<h3 style="color:var(--teal);font-size:16px">${esc(G.name)} is now a ${stg.name}!</h3>` : ''}
        <div style="text-align:left;max-height:34vh;overflow:auto;margin:8px 0">${p.items.map(i => `<div class="jrow" style="padding:6px 2px"><div class="ji">🌱</div><div class="grow"><div class="jtxt">Day ${i.age}: ${esc(i.ev)}</div>${i.look ? `<div class="jt">👀 ${esc(i.look)}</div>` : ''}</div></div>`).join('')}</div>
        <div class="muted">Personality now: <b style="color:var(--gold)">${esc(last.title)}</b></div><button class="btn gold block" id="pd-ok" style="margin-top:12px">Wow, they grew!</button></div>`;
      onMount = () => previewCanvas('pv-c', G, G.age); W.audio.play(evo ? 'level' : 'wake'); if (evo) UI.banner('EVOLVED!', stg.name);
    } else if (p.type === 'away') {
      const h = Math.round(p.mins / 60 * 10) / 10;
      html = `<div class="resultcard"><div class="big">👋</div><h3>Welcome back!</h3><div class="story">You were away about ${h < 1.5 ? p.mins + ' minutes' : h + ' hours'}. ${esc(G.name)} kept busy, and your needs dropped a little (gently, we promise).</div><button class="btn gold block" id="pd-ok">Let's go</button></div>`;
    } else if (p.type === 'checkin') {
      html = `<div class="resultcard"><div class="big">🔥</div><h3>${p.days}-Day Check-in!</h3><div class="story">You've visited ${esc(G.name)} ${p.days} days in a row. Bonus: +${p.coins} coins!</div><button class="btn gold block" id="pd-ok">Thanks!</button></div>`; W.audio.play('coin');
    } else return UI.showPending();
    const sh = UI.sheet(html, { modal: true }); if (onMount) onMount();
    $('#pd-ok', sh).onclick = () => { UI.closeSheet(); UI.hud(); setTimeout(() => UI.showPending(), 150); };
  };

  /* ---------- tabs ---------- */
  UI.refresh = function () { UI.hud(); if (tab === 'stats') renderStats(); if (tab === 'journal') renderJournal(); if (tab === 'settings') renderSettings(); };
  async function switchTab(t) {
    if (t === tab) return; W.audio.play('select');
    if (W.Bard && W.Bard.playing && W.Bard.playing.who === 'preview') W.Bard.stop();
    await UI.wipe(() => {
      tab = t; $$('.view').forEach(v => v.classList.toggle('active', v.id === 'v-' + t)); $$('#tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
      if (t === 'stats') renderStats(); if (t === 'journal') renderJournal(); if (t === 'settings') renderSettings(); if (t === 'home') { fitMain(); UI.hud(); }
      statsLoop(t === 'stats');
    });
  }
  let statsT = 0, heroTick = 0;
  function drawHero() {
    const c = $('#hero-canvas'); if (!c || !W.G.dna) return; const G = W.G; heroTick++;
    W.portrait(c, G.dna, { age: G.age, scars: G.scars, injured: G.injured, sick: G.sick, traits: G.traits, build: G.build, pers: G.pers, t: heroTick * 700, pose: { eyes: heroTick % 6 === 5 ? 'blink' : 'open', mouth: 'smile', headDy: heroTick % 2 } }, { align: 'bottom', pad: 5 });
  }
  function statsLoop(on) { clearInterval(statsT); if (on) { drawHero(); statsT = setInterval(drawHero, 700); } }
  const BADGE_EMO = { hatch: '🥚', day1: '🌅', week: '📅', month: '🗓️', good1: '⭐', bad1: '🛡️', pos5: '🔥', comeback: '🌈', lvl5: '5️⃣', lvl10: '🔟', skills3: '⚡', scar: '⚔️', games: '🎮', clean: '🫧', str50: '💪', wis50: '🧠', bond50: '💞', rich: '💰', path: '🧭', style: '👑', mythic: '🌟' };
  function bar(v, c) { return `<div class="bar"><i style="width:${W.clamp(v)}%;--c:${c}"></i></div>`; }
  function renderStats() {
    const G = W.G, S = G.stats, d = G.dna, rc = W.RACES[d.race], ds = W.describeDNA(d), rar = W.RARITY.find(r => r.id === d.rarity), stg = W.STAGES[W.stageOf(G.age)], next = W.STAGES[W.stageOf(G.age) + 1];
    const eyeSw = c => `<span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${c};border:2px solid #fff3;vertical-align:-2px"></span>`;
    const stat = (k, c) => `<div class="statrow"><span>${W.STAT_LABEL[k]}</span>${bar(S[k], c)}<span class="num">${Math.round(S[k])}</span></div>`;
    const axes = W.AXIS_KEYS.map(k => { const v = G.pers[k], a = W.AXES[k], w = Math.abs(v) / 2; return `<div class="axis"><div class="lab"><span>${a.neg}</span><span>${a.pos}</span></div><div class="track"><i style="${v >= 0 ? `left:50%;width:${w}%` : `right:50%;width:${w}%`}"></i></div></div>`; }).join('');
    const earned = W.BADGES.filter(b => G.badges.includes(b.id)), recent = G.badges.slice(-8).reverse().map(id => W.BADGES.find(b => b.id === id)).filter(Boolean);
    const bd = `<div class="row"><div class="grow"><b style="font-size:20px;color:var(--gold)">${earned.length}</b><span class="muted"> of ${W.BADGES.length} unlocked</span></div><button class="btn gold" id="bd-open" style="padding:9px 12px">🏅 View all</button></div>${bar(earned.length / W.BADGES.length * 100, '#ffcf4a')}${recent.length ? `<div class="lbl" style="margin-top:10px">Latest</div><div class="bpreview">${recent.map(b => `<span title="${esc(b.n)}">${b.e}</span>`).join('')}</div>` : ''}`;
    const P = G.path ? W.PATHS[G.path] : null, buildTxt = G.build > 1.3 ? 'Burly' : G.build > .5 ? 'Strong' : G.build < -.5 ? 'Lean' : 'Average';
    const pathHtml = P ? `<div class="pathcard"><div class="pi">${P.icon}</div><div class="grow"><b style="font-size:16px;color:var(--gold)">${esc(P.name)}</b> <span class="muted">· ${esc(W.pathTitle(G))}</span><p style="margin:4px 0 0">${esc(P.blurb)}</p></div></div>` : `<div class="muted">${esc(G.name)} will discover a life path at <b>day 10</b>, shaped by how you raise them (strength, wisdom, bravery, kindness…). It can change again at days 35, 60 and 100.</div>`;
    $('#v-stats').innerHTML = `
      <div class="card"><div class="hero"><canvas id="hero-canvas"></canvas><div class="grow"><h3>${esc(G.name)}</h3><div class="muted">${G.gender === 'male' ? '♂ Male' : '♀ Female'} ${rc.name} ${ds.cls}</div><div class="muted">${stg.name} · Day ${G.age} · LV ${G.level}</div><span class="rar" style="color:${rar.color};border-color:${rar.color}">${rar.name}</span></div></div>
        <div style="margin-top:10px">${bar(G.xp / W.xpNeed(G.level) * 100, '#ffcf4a')}<div class="muted" style="margin-top:4px">XP ${G.xp}/${W.xpNeed(G.level)}${next ? ` · Next evolution (${next.name}) at day ${next.min}` : ' · Max evolution reached!'}</div></div>
        <p>${stg.blurb}</p><div><span class="tag">Personality: ${esc(W.persTitle(G.pers))}</span><span class="tag">Build: ${buildTxt}</span>${G.injured ? '<span class="tag" style="color:var(--red)">Injured</span>' : ''}${G.sick ? '<span class="tag" style="color:var(--green)">Sick</span>' : ''}${G.scars ? `<span class="tag">Scars: ${G.scars}</span>` : ''}</div></div>
      <h2 class="sec">Life Path</h2><div class="card">${pathHtml}${G.traits.length ? `<div class="lbl" style="margin-top:10px">Looks earned while growing</div>${G.traits.map(t => `<span class="tag">${W.TRAITS[t].e} ${esc(W.TRAITS[t].n)}</span>`).join('')}` : ''}</div>
      <h2 class="sec">Vitals</h2><div class="card">${stat('hunger', '#ff9f43')}${stat('thirst', '#4aa8ff')}${stat('fun', '#b46bff')}${stat('energy', '#ffd84a')}${stat('hygiene', '#5eead4')}${stat('health', '#ff5c7a')}</div>
      <h2 class="sec">Heart & Mind</h2><div class="card">${stat('happiness', '#4cd37b')}${stat('sadness', '#6a8cff')}${stat('strength', '#ff7a45')}${stat('wisdom', '#9a6bff')}${stat('courage', '#ffcf4a')}${stat('bond', '#ff7ab8')}</div>
      <h2 class="sec">Personality</h2><div class="card">${axes}<div class="muted">Changes a little every day and with the good and bad news you share.</div></div>
      <h2 class="sec">Streaks</h2><div class="card"><div class="row"><div class="grow"><div class="lbl">Positive</div><b style="font-size:22px;color:var(--green)">${G.streaks.pos}</b> <span class="muted">best ${G.streaks.bestPos}</span></div><div class="grow"><div class="lbl">Negative</div><b style="font-size:22px;color:var(--red)">${G.streaks.neg}</b> <span class="muted">best ${G.streaks.bestNeg}</span></div><div class="grow"><div class="lbl">Check-in</div><b style="font-size:22px;color:var(--gold)">${G.streaks.checkin}</b> <span class="muted">best ${G.streaks.bestCheckin}</span></div></div></div>
      <h2 class="sec">Skills & Quirks</h2><div class="card"><div class="lbl">Skills (${G.skills.length}/${W.SKILLS.length})</div>${G.skills.length ? G.skills.map(s => `<span class="tag">⚡ ${esc(s)}</span>`).join('') : '<div class="muted">None yet. Good news can unlock them!</div>'}<div class="lbl" style="margin-top:10px">Quirks</div>${G.quirks.length ? G.quirks.map(s => `<span class="tag">✨ ${esc(s)}</span>`).join('') : '<div class="muted">Quirks show up as they grow.</div>'}</div>
      <h2 class="sec">Born With</h2><div class="card"><div class="muted">Race, gender, skin tone and weapon were your choice; the rest was a surprise. Looks grow and change with age, but the born-with parts stay.</div><p>Race: <b>${rc.name}</b> · Weapon: <b>${ds.weapon}</b>${G.instrument && W.INSTRUMENTS ? ` · Plays: <b>${W.INSTRUMENTS.find(i => i.id === G.instrument).name}</b> <span class="muted">(changeable)</span>` : ''} · Armor style: <b>${ds.cls}</b> · Hair: <b>${ds.hair}</b> ${eyeSw(d.hairColor)} · Eyes ${eyeSw(d.eyeColor)} · Marking: <b>${ds.marking}</b> · Cape ${eyeSw(d.cape)}</p><p class="muted">Hatched ${W.fmtDate(G.born)} · DNA #${d.code}${d.hasCompanion ? ' · Has a floating companion!' : ''}${d.aura ? ' · Golden aura!' : ''}${d.glowEyes ? ' · Glowing eyes' : ''}</p></div>
      <h2 class="sec">Totals</h2><div class="card"><div class="badge-grid" style="grid-template-columns:repeat(3,1fr)">${[['⭐', 'Good', G.totals.good], ['☠️', 'Bad', G.totals.bad], ['🍖', 'Fed', G.totals.fed], ['🥤', 'Drinks', G.totals.drank], ['🎮', 'Games', G.totals.played], ['🏆', 'Won', G.totals.won], ['💪', 'Trained', G.totals.trained], ['🫧', 'Cleaned', G.totals.cleaned], ['💗', 'Pets', G.totals.pets]].map(t => `<div class="bdg on"><span class="e" style="filter:none">${t[0]}</span><b style="font-size:15px">${t[2]}</b><br>${t[1]}</div>`).join('')}</div></div>
      <h2 class="sec">Badges</h2><div class="card">${bd}</div>`;
    const bo = $('#bd-open'); if (bo) bo.onclick = () => { W.audio.init(); W.audio.play('tap'); UI.openBadges(); };
    drawHero();
  }
  /* ---------- badge browser ---------- */
  UI.openBadges = function (cat0) {
    const G = W.G; let cat = cat0 || 'all', selId = null;
    const sh = UI.sheet('<div id="bd-root"></div>');
    const draw = () => {
      const have = id => G.badges.includes(id), list = W.BADGES.filter(b => cat === 'all' || b.cat === cat);
      const tiers = [1, 2, 3].map(t => [t, W.BADGES.filter(b => b.tier === t && have(b.id)).length, W.BADGES.filter(b => b.tier === t).length]);
      const sel = selId && W.BADGES.find(b => b.id === selId);
      const detail = sel ? (() => { const got = have(sel.id), tr = W.BADGE_TIERS[sel.tier], hide = sel.secret && !got, pr = !got && sel.p ? sel.p(G) : null; return `<div class="bdetail ${got ? '' : 'lock'}"><div class="be">${hide ? '❓' : sel.e}</div><div class="grow"><b>${hide ? 'Secret badge' : esc(sel.n)}</b><span class="tierchip" style="color:${tr.c};border-color:${tr.c}">${tr.n}</span><p>${hide ? 'Keep playing to discover this one…' : esc(sel.d)}</p><p class="muted">${got ? `✔ Unlocked${''}` : pr ? `Progress: ${Math.round(pr[0] * 10) / 10}/${pr[1]}` : 'Not unlocked yet'} · Reward ${tr.coins} 🪙</p></div></div>`; })() : '<div class="muted" style="margin:4px 0 8px">Tap a badge to see how to earn it. Bronze, silver and gold badges give coins.</div>';
      $('#bd-root', sh).innerHTML = `<h3>🏅 Badges <span style="color:var(--dim);font-size:13px;text-shadow:none">${G.badges.filter(id => W.BADGES.some(b => b.id === id)).length}/${W.BADGES.length}</span></h3>
        <div class="bsum">${tiers.map(t => `<div style="border-color:${W.BADGE_TIERS[t[0]].c}66;color:${W.BADGE_TIERS[t[0]].c}"><b>${t[1]}/${t[2]}</b>${W.BADGE_TIERS[t[0]].n}</div>`).join('')}</div>
        <div class="bcats">${[{ id: 'all', n: 'All', e: '🏅' }].concat(W.BADGE_CATS).map(c => { const n = W.BADGES.filter(b => (c.id === 'all' || b.cat === c.id) && have(b.id)).length, tot = W.BADGES.filter(b => c.id === 'all' || b.cat === c.id).length; return `<button class="pick ${cat === c.id ? 'sel' : ''}" data-c="${c.id}"><span>${c.e}</span>${c.n} <span style="opacity:.7">${n}/${tot}</span></button>`; }).join('')}</div>
        ${detail}
        <div class="bgrid">${list.map(b => { const got = have(b.id), tr = W.BADGE_TIERS[b.tier], hide = b.secret && !got, pr = !got && !hide && b.p ? b.p(G) : null; return `<button class="bcell ${got ? '' : 'lock'} ${selId === b.id ? 'sel' : ''}" data-id="${b.id}" style="--tc:${tr.c}"><i class="tier"></i><span class="be">${hide ? '❓' : b.e}</span><span class="bn">${hide ? 'Secret' : esc(b.n)}</span>${pr ? `<span class="mini"><i style="width:${Math.round(pr[0] / pr[1] * 100)}%"></i></span>` : ''}</button>`; }).join('')}</div>
        <button class="btn ghost block" id="bd-close" style="margin-top:12px">Close</button>`;
      $$('.bcats .pick', sh).forEach(b => b.onclick = () => { W.audio.play('select'); cat = b.dataset.c; selId = null; draw(); });
      $$('.bcell', sh).forEach(b => b.onclick = () => { W.audio.play('tap'); selId = selId === b.dataset.id ? null : b.dataset.id; draw(); const d = $('.bdetail', sh); if (d) d.scrollIntoView({ block: 'nearest' }); });
      $('#bd-close', sh).onclick = () => UI.closeSheet();
    };
    draw();
  };
  const JI = { good: '⭐', bad: '☠️', growth: '🌱', stage: '🎖️', level: '⬆️', care: '🍖', event: '🎁', badge: '🏅' };
  function renderJournal() {
    const G = W.G; const rows = G.journal.slice(0, 150).map(j => `<div class="jrow ${j.k}"><div class="ji">${JI[j.k] || '•'}</div><div class="grow"><div class="jtxt">${esc(j.txt)}</div><div class="jt">${W.fmtDate(j.t)} · ${W.fmtTime(j.t)}</div></div></div>`).join('');
    $('#v-journal').innerHTML = `<h2 class="sec" style="margin-top:6px">${esc(G.name)}'s Journal</h2>${rows ? `<div class="card" style="padding:4px 12px">${rows}</div>` : `<div class="empty">Nothing yet. Feed, play, or report some news and it will show up here.</div>`}`;
  }

  /* ---------- settings ---------- */
  function tog(id, on) { return `<button class="toggle ${on ? 'on' : ''}" id="${id}" aria-label="toggle"></button>`; }
  function renderSettings() {
    const G = W.G, s = G.settings;
    const locTxt = G.loc && G.loc.lat != null ? `${esc(G.loc.label || 'Location set')} (${G.loc.lat}, ${G.loc.lon})` : 'No location set';
    const wTxt = G.weather ? `${esc(G.weather.label)}, ${W.fmtTemp(G, G.weather.temp)} · updated ${W.fmtTime(G.weather.ts)}` : 'No weather yet';
    const sc = G.landscape === 'auto' || !G.landscape ? 'Surprise me (changes daily)' : W.LANDSCAPES.find(l => l.id === G.landscape).name;
    const ins = G.instrument && W.INSTRUMENTS ? W.INSTRUMENTS.find(i => i.id === G.instrument) : null;
    const tierI = W.musicTier ? W.musicTier(G.age) : 0, skill = W.MUSIC_SKILL ? W.MUSIC_SKILL[tierI] : null, nextSk = W.MUSIC_SKILL ? W.MUSIC_SKILL[tierI + 1] : null;
    const cost = W.Game.renameCost(), freq = s.musicFreq || 'sometimes', trans = s.transition || 'pixels';
    $('#v-settings').innerHTML = `
      <h2 class="sec" style="margin-top:6px">Your Warrior</h2><div class="card">
        <div class="row"><div class="grow"><div class="lbl" style="margin:0">Name</div><b style="font-size:18px;color:var(--gold)">${esc(G.name)}</b></div><button class="btn gold" id="n-ren" style="padding:9px 12px">✏️ Rename · ${cost} 🪙</button></div>
        <div class="muted" style="margin-top:6px">A new name costs coins (you have ${G.coins}). Earn more from games, training and good news.</div>
        <div class="row" style="margin-top:14px;align-items:center"><canvas id="m-ico" style="width:56px;height:56px;flex:none;background:#120a28;border:2px solid var(--line);border-radius:10px"></canvas>
          <div class="grow"><div class="lbl" style="margin:0">Instrument</div>${ins ? `<b>${esc(ins.name)}</b><div class="muted">Plays: <b style="color:var(--ink)">${esc(skill.name)}</b>${nextSk ? `. Gets better at day ${nextSk.min}.` : '. As good as it gets!'}<br>${G.totals.songs || 0} song${(G.totals.songs || 0) === 1 ? '' : 's'} played so far.</div>` : `<b>None yet</b><div class="muted">${esc(G.name)} hatched before instruments existed. Pick one for free.</div>`}</div></div>
        <button class="btn ${ins ? '' : 'gold '}block" id="m-pick" style="margin-top:10px">🎵 ${ins ? 'Change instrument' : 'Choose an instrument'}</button>${ins ? `<div class="muted" style="margin-top:6px">Free to switch any time. Skill comes from age, so ${esc(G.name)} plays the new one just as well.</div>` : ''}</div>
      <h2 class="sec">Music</h2><div class="card">
        <div class="lbl" style="margin-top:0">How often ${esc(G.name)} plays songs on their own</div>
        <select id="m-freq">${W.MUSIC_FREQ.map(f => `<option value="${f.id}" ${freq === f.id ? 'selected' : ''}>${f.name}${f.hint ? ` (${f.hint})` : ''}</option>`).join('')}</select>
        <div class="muted" style="margin-top:6px">They make up a new tune each time, usually while strolling around the home screen. Songs are never the same twice, and they get better with age${skill ? `: right now, ${esc(skill.blurb.charAt(0).toLowerCase() + skill.blurb.slice(1))}` : '.'}</div>
        ${ins ? `<button class="btn block" id="m-hear" style="margin-top:10px">▶ Hear a song now</button>` : ''}
        <div class="row" style="margin-top:14px"><div class="grow"><b>Chiptune music</b><div class="muted">A calm, ever-changing 8-bit background tune. It pauses while ${esc(G.name)} plays.</div></div>${tog('s-music', s.music)}</div></div>
      <h2 class="sec">Wandering Monsters</h2><div class="card">
        <div class="lbl" style="margin-top:0">How often monsters show up</div>
        <select id="e-freq">${(W.ENEMY_FREQ || []).map(f => `<option value="${f.id}" ${(s.enemyFreq || 'sometimes') === f.id ? 'selected' : ''}>${f.name}${f.hint ? ` (${f.hint})` : ''}</option>`).join('')}</select>
        <div class="muted" style="margin-top:6px">Rats, bats, goblins, ghosts, little dragons and more sneak onto the home screen. ${esc(G.name)} fights them or hides, depending on how brave they are. Tap a monster to bonk it! ${(G.totals.monsters || 0)} beaten so far.</div>
        <button class="btn block" id="e-now" style="margin-top:10px">👹 Summon one now</button></div>
      <h2 class="sec">Screen Transitions</h2><div class="card">
        <div class="lbl" style="margin-top:0">Animation between screens</div>
        <div class="row"><select id="t-type" class="grow"><option value="random" ${trans === 'random' ? 'selected' : ''}>🎲 Random (different every time)</option>${W.TRANSITIONS.map(t => `<option value="${t.id}" ${trans === t.id ? 'selected' : ''}>${t.e} ${t.name}${t.id === 'pixels' ? ' (classic)' : ''}</option>`).join('')}<option value="none" ${trans === 'none' ? 'selected' : ''}>⚡ Instant (no animation)</option></select><button class="btn" id="t-prev" style="padding:10px 12px;flex:none">▶ Preview</button></div>
        <div class="muted" style="margin-top:6px">Used when switching tabs, opening games and after naming.</div></div>
      <h2 class="sec">Scenery</h2><div class="card"><div class="muted" style="margin-bottom:8px">${W.LANDSCAPES.length} places to explore. Each one reacts to the weather and time of day.</div><button class="btn block" id="sc-open">🏞️ ${esc(sc)}</button>
        <div class="lbl" style="margin-top:14px">Device frame color</div>${UI.frameHTML(false)}</div>
      <h2 class="sec">Sound</h2><div class="card">
        <div class="row"><div class="grow"><b>Sound effects</b><div class="muted">Also turns your Warrior's songs on or off. You still see them play.</div></div>${tog('s-sfx', s.sfx)}</div>
        <div style="margin-top:12px"><div class="lbl">Volume</div><input type="range" id="s-vol" min="0" max="100" value="${Math.round(s.volume * 100)}"></div>
        <div class="muted" style="margin-top:8px">iPhone tip: if you hear nothing, flip the silent switch off.</div></div>
      <h2 class="sec">Weather & Location</h2><div class="card">
        <div><b>${locTxt}</b></div><div class="muted" style="margin:2px 0 10px" id="w-status">${wTxt}</div>
        <div class="btns two"><button class="btn" id="w-loc">📍 Use my location</button><button class="btn" id="w-ref">🔄 Refresh weather</button></div>
        <div class="lbl" style="margin-top:12px">Or search a city</div><div class="row"><input type="text" id="w-city" placeholder="e.g. Chicago" autocomplete="off"><button class="btn" id="w-go" style="padding:10px 12px">Go</button></div><div id="w-res" style="margin-top:8px"></div>
        <div class="row" style="margin-top:12px"><div class="grow"><b>Temperature units</b></div><div class="btns two" style="width:120px"><button class="btn ${s.units === 'F' ? 'gold' : 'ghost'}" id="u-f" style="padding:8px 0">°F</button><button class="btn ${s.units === 'C' ? 'gold' : 'ghost'}" id="u-c" style="padding:8px 0">°C</button></div></div>
        <div class="lbl" style="margin-top:12px">Weather preview (for fun)</div>
        <select id="w-sim">${[['auto', 'Real weather (automatic)'], ['sunny', '☀️ Sunny'], ['hot', '🔥 Heat wave'], ['cold', '🥶 Freezing'], ['rain', '🌧️ Rain'], ['storm', '⛈️ Thunderstorm'], ['snow', '❄️ Snow'], ['fog', '🌫️ Fog'], ['cloudy', '☁️ Cloudy'], ['night', '🌙 Night']].map(o => `<option value="${o[0]}" ${G.wsim === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>
        <div class="muted" style="margin-top:6px">Preview how ${esc(G.name)} and the scenery react. Set it back to automatic to use real weather.</div></div>
      <h2 class="sec">Care</h2><div class="card"><div class="row"><div class="grow"><b>Auto bedtime</b><div class="muted">${esc(G.name)} naps at night (10 pm–7 am) when sleepy.</div></div>${tog('s-bed', s.bedtime)}</div></div>
      <h2 class="sec">Backup</h2><div class="card"><p class="muted" style="margin-top:0">Save your Warrior to a file or code, then restore it any time (new phone, reinstall, or after clearing Safari data).</p>
        <div class="btns"><button class="btn gold" id="b-exp">💾 Export backup file</button><div class="btns two"><button class="btn" id="b-copy">📋 Copy backup code</button><button class="btn" id="b-imp">📂 Import file</button></div></div>
        <input type="file" id="b-file" accept=".json,.txt,application/json,text/plain" class="vh"><div class="lbl" style="margin-top:12px">Paste a backup code</div><textarea id="b-code" placeholder="WRR1:…"></textarea><button class="btn block" id="b-restore" style="margin-top:8px">Restore from code</button></div>
      <h2 class="sec">Help</h2><div class="card"><button class="btn block" id="h-how">❓ How to play</button><button class="btn block" id="h-install" style="margin-top:8px">📲 Add to Home Screen tips</button></div>
      <h2 class="sec">Danger Zone</h2><div class="card" style="border-color:#7a2a40"><button class="btn red block" id="x-reset">Release ${esc(G.name)} & start over</button><div class="muted" style="margin-top:6px">Export a backup first. This can't be undone.</div></div>
      <div class="muted" style="text-align:center;margin:16px 0">Warrior v3.3 · weather by Open-Meteo</div>`;
    bindSettings();
  }
  function bindSettings() {
    const G = W.G, s = G.settings;
    const sv = () => W.Game.save();
    $('#sc-open').onclick = () => { W.audio.init(); W.audio.play('tap'); UI.openScenery(); }; UI.bindFrame($('#v-settings'));
    if ($('#m-ico')) { if (G.instrument) W.instrumentIcon($('#m-ico'), G.instrument); else { const cx = $('#m-ico').getContext('2d'); cx.clearRect(0, 0, 999, 999); } }
    $('#n-ren').onclick = () => { W.audio.init(); W.audio.play('tap'); UI.openRename(); };
    if ($('#m-pick')) $('#m-pick').onclick = () => { W.audio.init(); W.audio.play('open'); UI.pickInstrument(); };
    $('#m-freq').onchange = e => { s.musicFreq = e.target.value; sv(); if (W.Bard) W.Bard.reschedule(true); W.audio.play('select'); const f = W.MUSIC_FREQ.find(x => x.id === s.musicFreq); UI.toast(s.musicFreq === 'off' ? `${G.name} will keep the music to themselves.` : `${G.name} will play ${f.name.toLowerCase()}.`, 2500); };
    if ($('#m-hear')) $('#m-hear').onclick = e => {
      const btn = e.currentTarget; W.audio.init();
      if (W.Bard.playing && W.Bard.playing.who === 'preview') { W.Bard.stop(); btn.textContent = '▶ Hear a song now'; return; }
      if (!W.audio.sfxOn) { UI.toast('Turn on Sound effects to hear the music.', 3000); return; }
      const song = W.Bard.preview(G.instrument, { G }); btn.textContent = '■ Stop';
      UI.toast(`🎶 “${song.title}” · ${W.MUSIC_SKILL[song.tier].name.toLowerCase()} in ${song.key}`, 4000);
      clearTimeout(UI._hearT); UI._hearT = setTimeout(() => { if (btn.isConnected) btn.textContent = '▶ Hear a song now'; }, W.Bard.songMs(song));
    };
    if ($('#e-freq')) $('#e-freq').onchange = e => { s.enemyFreq = e.target.value; sv(); if (W.Enemies) W.Enemies.reschedule(); W.audio.play('select'); const f = W.ENEMY_FREQ.find(x => x.id === s.enemyFreq); UI.toast(s.enemyFreq === 'off' ? 'No more monsters. Peaceful!' : `Monsters will show up ${f.name.toLowerCase()}.`, 2500); };
    if ($('#e-now')) $('#e-now').onclick = () => { W.audio.init(); W.audio.play('tap'); if (W.Enemies) W.Enemies.summonSoon(); switchTab('home'); UI.toast('Something is coming… 👀', 2500); };
    $('#t-type').onchange = e => { s.transition = e.target.value; sv(); W.audio.play('select'); if (s.transition !== 'none') UI.wipe(() => { }); };
    $('#t-prev').onclick = () => { W.audio.init(); const v = $('#t-type').value; if (v === 'none') { UI.toast('Instant: screens switch with no animation.', 2500); return; } UI.wipe(() => { }, v === 'random' ? null : v); };
    $('#s-sfx').onclick = e => { s.sfx = !s.sfx; W.audio.sfxOn = s.sfx; e.currentTarget.classList.toggle('on', s.sfx); W.audio.play('select'); sv(); };
    $('#s-music').onclick = e => { s.music = !s.music; e.currentTarget.classList.toggle('on', s.music); W.audio.init(); W.audio.setMusic(s.music); sv(); };
    $('#s-vol').oninput = e => { s.volume = e.target.value / 100; W.audio.setVol(s.volume); }; $('#s-vol').onchange = () => { W.audio.play('select'); sv(); };
    $('#s-bed').onclick = e => { s.bedtime = !s.bedtime; e.currentTarget.classList.toggle('on', s.bedtime); sv(); };
    $('#u-f').onclick = () => { s.units = 'F'; sv(); renderSettings(); UI.hud(); }; $('#u-c').onclick = () => { s.units = 'C'; sv(); renderSettings(); UI.hud(); };
    $('#w-sim').onchange = e => { G.wsim = e.target.value; sv(); UI.hud(); W.audio.play('select'); UI.toast('Weather preview: ' + e.target.selectedOptions[0].textContent, 2500); };
    $('#w-loc').onclick = async e => {
      const btn = e.currentTarget; btn.textContent = 'Locating…'; btn.disabled = true; W.audio.init();
      const r = await W.Game.getLocation();
      if (!r.ok) UI.toast(r.msg, 5000); else { $('#w-status').textContent = 'Checking the sky…'; await W.Game.fetchWeather(true); UI.toast(G.weather ? 'Location set! 📍' : 'Location saved. Weather loads when you are online.', 3000); }
      renderSettings(); UI.hud();
    };
    $('#w-ref').onclick = async e => { const btn = e.currentTarget; btn.textContent = 'Refreshing…'; btn.disabled = true; const ok = await W.Game.fetchWeather(true); UI.toast(ok ? 'Weather updated ☁️' : (G.loc.lat == null ? 'Set a location first.' : 'Could not reach the weather service. Offline?')); renderSettings(); UI.hud(); };
    $('#w-go').onclick = async () => {
      const q = $('#w-city').value.trim(); if (!q) return; $('#w-res').innerHTML = '<div class="muted">Searching…</div>'; const r = await W.Game.searchCity(q);
      if (!r) { $('#w-res').innerHTML = '<div class="muted">Could not search (offline?).</div>'; return; }
      if (!r.length) { $('#w-res').innerHTML = '<div class="muted">No matches. Try another spelling.</div>'; return; }
      $('#w-res').innerHTML = r.map((c, i) => `<button class="listbtn" data-i="${i}" style="padding:8px 10px;margin-bottom:6px"><span class="em" style="font-size:20px">📍</span><span><b>${esc(c.name)}</b><small>${esc([c.admin, c.country].filter(Boolean).join(', '))}</small></span></button>`).join('');
      $$('#w-res .listbtn').forEach(b => b.onclick = async () => { W.Game.setCity(r[+b.dataset.i]); $('#w-res').innerHTML = '<div class="muted">Checking the sky…</div>'; await W.Game.fetchWeather(true); UI.toast('Location set! 📍'); renderSettings(); UI.hud(); });
    };
    $('#b-exp').onclick = () => UI.exportFile();
    $('#b-copy').onclick = async () => { const code = W.Game.exportCode(); try { await navigator.clipboard.writeText(code); W.Game.noteExport(); UI.toast('Backup code copied! Paste it somewhere safe. 📋', 3500); } catch (e) { $('#b-code').value = code; $('#b-code').select(); UI.toast('Select and copy the code in the box below.', 3500); } W.audio.play('select'); };
    $('#b-imp').onclick = () => $('#b-file').click();
    $('#b-file').onchange = e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => UI.confirmImport(String(rd.result)); rd.readAsText(f); e.target.value = ''; };
    $('#b-restore').onclick = () => { const v = $('#b-code').value.trim(); if (!v) { UI.toast('Paste a backup code first.'); return; } UI.confirmImport(v); };
    $('#h-how').onclick = () => UI.howTo(); $('#h-install').onclick = () => UI.installTips();
    $('#x-reset').onclick = () => {
      const sh = UI.sheet(`<div class="resultcard"><div class="big">🥺</div><h3>Release ${esc(G.name)}?</h3><div class="story">${esc(G.name)} (Day ${G.age}, level ${G.level}) will be gone for good unless you have a backup.</div><div class="btns two"><button class="btn red" id="rs-yes">Release</button><button class="btn gold" id="rs-no">Keep them!</button></div></div>`, { modal: true });
      $('#rs-no', sh).onclick = () => UI.closeSheet(); $('#rs-yes', sh).onclick = () => { W.noSave = true; W.store.clear(); location.reload(); };
    };
  }
  /* ---------- rename (costs coins) ---------- */
  UI.openRename = function () {
    const G = W.G, cost = W.Game.renameCost(), afford = G.coins >= cost;
    const sh = UI.sheet(`<h3>✏️ Rename ${esc(G.name)}</h3><div class="sub">A new name costs <b style="color:var(--gold)">${cost} coins</b>. You have ${G.coins}.${(G.renames || 0) < 4 ? ' Each rename costs 5 more than the last.' : ''}</div>
      <div class="row"><input type="text" id="rn-in" maxlength="12" placeholder="New name" autocomplete="off" autocapitalize="words"><button class="btn" id="rn-dice" style="padding:10px 12px" aria-label="random name">🎲</button></div>
      ${afford ? '' : `<div class="muted" style="margin-top:8px;color:var(--red)">You need ${cost - G.coins} more coin${cost - G.coins === 1 ? '' : 's'}. Play games, train, or report good news to earn them.</div>`}
      <div class="btns two" style="margin-top:12px"><button class="btn ghost" id="rn-no">Cancel</button><button class="btn gold" id="rn-go" ${afford ? '' : 'disabled style="opacity:.5"'}>Rename · ${cost} 🪙</button></div>`);
    const inp = $('#rn-in', sh);
    $('#rn-dice', sh).onclick = () => { W.audio.play('dice'); let n; do { n = W.pick(W.NAMES); } while (n === G.name && W.NAMES.length > 1); inp.value = n; inp.style.borderColor = ''; };
    $('#rn-no', sh).onclick = () => UI.closeSheet();
    const go = () => {
      if (!afford) { W.audio.play('wrong'); return; }
      const r = W.Game.rename(inp.value);
      if (!r.ok) { W.audio.play('wrong'); inp.style.borderColor = 'var(--red)'; UI.toast(r.msg, 3000); return; }
      UI.closeSheet(true); W.audio.play('coin'); setTimeout(() => W.audio.play('level'), 180);
      UI.hud(); UI.refresh(); UI.banner('NEW NAME!', `${r.old} is now ${G.name}`);
      W.Anim.force('cheer', 2200); setTimeout(() => UI.say(W.pick([`Call me ${G.name}!`, `${G.name}… I like it!`, `${G.name}! Has a ring to it.`, `From now on, I'm ${G.name}!`])), 400);
    };
    $('#rn-go', sh).onclick = go; inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  };
  /* ---------- choose or change the instrument (free; skill comes from age, so it carries over) ---------- */
  UI.pickInstrument = function () {
    const G = W.G, cur = G.instrument && W.INSTRUMENTS.find(i => i.id === G.instrument) ? G.instrument : null; let sel = cur || 'harp';
    const sh = UI.sheet(`<h3>🎵 ${cur ? 'Change instrument' : 'Choose an instrument'}</h3><div class="sub">Tap one to hear it. ${esc(G.name)} will make up songs on it while wandering around, and play better with age.${cur ? ` Now playing: <b>${esc(W.INSTRUMENTS.find(i => i.id === cur).name)}</b>.` : ''}</div>
      <div class="weapon-grid">${W.INSTRUMENTS.map(i => `<button class="wcard" data-m="${i.id}"><canvas></canvas><b>${i.name}${i.id === cur ? ' ✓' : ''}</b><small>${esc(i.desc)}</small></button>`).join('')}</div>
      <div class="btns two" style="margin-top:12px"><button class="btn ghost" id="pi-no">${cur ? 'Cancel' : 'Later'}</button><button class="btn gold" id="pi-go">Choose Harp</button></div>`, { onClose: () => { if (W.Bard) W.Bard.stop(); } });
    const upd = () => {
      $$('.wcard', sh).forEach(b => b.classList.toggle('sel', b.dataset.m === sel));
      const nm = W.INSTRUMENTS.find(i => i.id === sel).name, same = sel === cur, go = $('#pi-go', sh);
      go.textContent = same ? `Keep ${nm}` : cur ? `Switch to ${nm}` : `Choose ${nm}`; go.classList.toggle('ghost', same); go.classList.toggle('gold', !same);
    };
    $$('.wcard', sh).forEach(b => { b.onclick = () => { W.audio.init(); sel = b.dataset.m; upd(); W.Bard.preview(sel, { G, maxBeats: 8 }); }; });
    requestAnimationFrame(() => $$('.wcard', sh).forEach(b => W.instrumentIcon($('canvas', b), b.dataset.m)));
    upd();
    $('#pi-no', sh).onclick = () => UI.closeSheet();
    $('#pi-go', sh).onclick = () => {
      if (sel === cur) { UI.closeSheet(); return; }
      const old = cur ? W.INSTRUMENTS.find(i => i.id === cur) : null, ins = W.INSTRUMENTS.find(i => i.id === sel);
      if (W.Bard) W.Bard.stop();
      G.instrument = sel; G.instrumentSwaps = (G.instrumentSwaps || 0) + 1;
      W.Game.log('growth', old ? `${G.name} put down the ${old.name.toLowerCase()} and picked up a ${ins.name.toLowerCase()}.` : `${G.name} picked up a ${ins.name.toLowerCase()} and started making music.`); W.Game.save();
      UI.closeSheet(true); W.audio.play('equip'); UI.refresh();
      UI.toast(`${G.name} now plays the ${ins.name.toLowerCase()}! 🎵`, 3000);
      if (W.Anim && W.Anim.force) W.Anim.force('cheer', 1800);
      if (W.Bard) W.Bard.reschedule(true);
    };
  };
  UI.exportFile = async function () {
    const json = W.Game.exportJSON(), name = `warrior-${(W.G.name || 'backup').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${new Date().toISOString().slice(0, 10)}.json`;
    const file = new File([json], name, { type: 'application/json' });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Warrior backup' }); W.Game.noteExport(); UI.toast('Backup shared. Save it to Files! 💾', 3500); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); W.Game.noteExport(); UI.toast('Backup downloaded 💾', 3000);
  };
  UI.confirmImport = function (text) {
    const r = W.Game.parseBackup(text); if (!r.ok) { UI.toast(r.msg, 4000); W.audio.play('wrong'); return; }
    const d = r.data, sh = UI.sheet(`<div class="resultcard"><div class="big">📦</div><h3>Backup found!</h3><div class="story"><b>${esc(d.name || 'Your Warrior')}</b> · ${esc(W.RACES[d.race].name)} · Day ${d.age} · Level ${d.level}<br><span class="muted">This will replace the Warrior currently on this device.</span></div><div class="btns two"><button class="btn gold" id="im-yes">Restore</button><button class="btn ghost" id="im-no">Cancel</button></div></div>`, { modal: true });
    $('#im-no', sh).onclick = () => UI.closeSheet();
    $('#im-yes', sh).onclick = async () => { UI.closeSheet(true); W.Game.restore(d); W.audio.play('level'); await UI.wipe(() => { location.reload(); }); };
  };
  UI.howTo = function () {
    UI.sheet(`<h3>❓ How to play</h3><div class="sub">Raise your tiny warrior from egg to legend.</div>
      <div class="card"><p>🍖 <b>Feed, drink, clean, play, train, sleep.</b> Keep the five meters up. Hungry or dirty warriors get sad, sick, or grumpy.</p><p>⭐☠️ <b>Report good or bad news</b> from your real day. Your warrior reacts in a new, surprising way every time: growth, injuries, scars, new skills, and mood swings.</p><p>🌅 <b>Every 24 hours</b> your warrior ages a day, grows, and their personality shifts. At <b>day 10</b> they discover a <b>life path</b> (Brawler, Sage, Guardian…) that changes how they act and look, and they can earn new accessories along the way.</p><p>💬 <b>They talk!</b> What they say depends on how they feel (happy, grumpy, bored, hungry…), their personality and life path, and the weather.</p><p>🌦️ <b>Weather and time of day matter.</b> They shiver in the cold, sweat in the heat, and play in snow and rain. Tap the mountain button on the device to pick from <b>${W.LANDSCAPES.length} sceneries</b>.</p><p>👹 <b>Monsters wander in:</b> rats, bats, goblins, ghosts, little dragons and more. Brave warriors fight, timid ones hide. <b>Tap a monster to bonk it</b> and help out! Wins earn coins. Set how often they show up in Settings.</p><p>🎵 <b>Music:</b> your Warrior makes up songs on their instrument while wandering around. Squeaky at first, masterpieces by old age. Set how often, or switch instruments for free, in Settings.</p><p>✏️ <b>Rename</b> your Warrior any time for coins: tap their name at the top, or go to Settings.</p><p>🎮 <b>${Object.keys(W.MG.GAMES).length} mini-games</b> (reflex, memory, luck, strategy, brain, arcade and aim) live under Play. They earn coins and boost stats, and the game list remembers your best scores.</p><p>🏅 <b>Badges:</b> ${W.BADGES.length} to collect across Care, Growth, Heart, Games, World and Style, plus some secret ones. Bronze, silver and gold badges pay out coins.</p><p>🎨 <b>Make it yours:</b> pick the scenery and the color of the device frame from the mountain button on the device.</p><p>👆 <b>Tap your warrior</b> to poke them. Tap the flame LED to see who needs you.</p><p>💾 <b>Back up</b> from Settings so you never lose them.</p><p>🛟 Warriors never die. If health hits zero they get knocked out. Use Heal to revive.</p></div><button class="btn gold block" id="ht-ok">Got it</button>`);
    $('#ht-ok').onclick = () => UI.closeSheet();
  };
  UI.installTips = function () {
    UI.sheet(`<h3>📲 Add to Home Screen</h3><div class="card"><p>1. Open this page in <b>Safari</b> on your iPhone.</p><p>2. Tap the <b>Share</b> button (square with arrow).</p><p>3. Choose <b>Add to Home Screen</b>, then <b>Add</b>.</p><p>Warrior then opens full screen and works offline. Back up now and then from Settings.</p></div><button class="btn gold block" id="it-ok">Done</button>`);
    $('#it-ok').onclick = () => UI.closeSheet();
  };
  UI.openWeather = function () {
    const G = W.G, env = W.getEnv(G);
    const react = { storm: 'Thunder makes them jumpy.', rain: 'Rain means umbrella time.', snow: 'Snow means twirling and snowflake catching.', fog: 'Fog is spooky.', clear: env.hot ? 'Heat makes them sweaty and thirsty.' : env.cold ? 'The cold makes them shiver and hungrier.' : env.night ? 'A calm night.' : 'Sunshine! Sunglasses on.', cloudy: 'Cloudy but chill.' }[env.kind];
    const sh = UI.sheet(`<div class="resultcard"><div class="big">${W.weatherEmoji(env)}</div><h3>${esc(env.sim !== 'auto' ? env.label + ' (preview)' : env.label)}</h3><div class="story">${W.fmtTemp(G, env.tempC)} · ${esc(G.loc && G.loc.label ? G.loc.label : 'No location set')}<br><span class="muted">${esc(react)}</span></div><div class="btns two"><button class="btn" id="wx-ref">Refresh</button><button class="btn gold" id="wx-set">Settings</button></div></div>`);
    $('#wx-ref', sh).onclick = async () => { const ok = await W.Game.fetchWeather(true); UI.closeSheet(true); UI.hud(); UI.toast(ok ? 'Weather updated ☁️' : 'Could not refresh weather.'); };
    $('#wx-set', sh).onclick = () => { UI.closeSheet(true); switchTab('settings'); };
  };

  /* ---------- SETUP: weather → look (gender, race, skin) → weapon → instrument → egg → hatch → NAME ---------- */
  UI.setup = function () {
    const G = W.G, root = $('#overlay-root'); $('#app').classList.add('booting'); $('#splash').classList.add('gone');
    const ov = document.createElement('div'); ov.className = 'overlay'; root.appendChild(ov);
    const S = { gender: 'male', race: 'human', skin: 0, weapon: 'sword', instrument: 'harp' };
    let raf = 0, advTimer = 0, retry = 0;
    const stop = () => { cancelAnimationFrame(raf); clearTimeout(advTimer); };
    const dots = n => `<div class="step-dots">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i === n ? 'on' : ''}"></i>`).join('')}</div>`;
    const prevDNA = (race, gender, skin, weapon) => {
      const d = W.makeDNA(4242, gender, race, { skin: Math.min(skin, W.RACES[race].skins.length - 1), weapon }); d.hair = gender === 'male' ? 0 : 6; d.cls = -1; d.marking = 0; d.glowEyes = false; d.hasCompanion = false; d.aura = false; d.eyeColor = '#3a2a22'; d.hairColor = '#5a3a24'; d.faceW = 0; d.build = 0; d.cyberHair = false; d.horns = 0; d.cape = '#c0392b'; return d;
    };
    const showCase = (canvas, race, gender, skin, weapon, age, pad) => { W.portrait(canvas, prevDNA(race, gender, skin, weapon), { age, pose: { eyes: 'open', mouth: 'smile', armF: 0, wAng: 22 } }, { align: 'bottom', pad: pad == null ? 4 : pad }); };

    function s0() {
      stop();
      ov.innerHTML = `<div class="title-big">WARRIOR</div><div class="sub-big">A tiny hero is waiting inside an egg.<br>Care for them. Watch them grow.</div><div class="egg-stage"><canvas id="su-c" width="256" height="228"></canvas></div>
        <div class="btns" style="margin-top:12px"><button class="btn gold block" id="su-go" style="font-size:16px;padding:14px">▶ Begin</button><button class="btn ghost block" id="su-bk">I have a backup</button></div>`;
      const c = $('#su-c', ov); W.fitScreen(c, ov.clientWidth - 32, 360); const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      const env = { kind: 'clear', night: false, dusk: true, hot: false, cold: false, sim: 'sunny' };
      const loop = now => { raf = requestAnimationFrame(loop); W.drawSceneBack(x, env, now, { landscape: 'meadow', noFire: true }); W.drawEgg(x, 64, 100, '#ffe8c8', 0, now, Math.floor(now / 900) % 3 === 0 ? 1.4 : 0, true); W.drawSceneFront(x, env, now, {}); };
      raf = requestAnimationFrame(loop);
      $('#su-go', ov).onclick = () => { W.audio.init(); W.audio.play('select'); s1(); };
      $('#su-bk', ov).onclick = () => { W.audio.init(); UI.importFromSetup(); };
    }
    function s1() {
      stop();
      ov.innerHTML = `${dots(0)}<div class="title-big title-step">WEATHER FRIEND</div><div class="sub-big">Your Warrior reacts to the real weather where you live: rain, sun, snow, heat, cold and storms. Share your location once and I'll look up the weather. It stays on your device.</div>
        <div class="card"><div class="wxbox"><div class="big" id="su-ico">🌦️</div><div id="su-wx" class="muted" style="margin-top:6px">Location not set yet.</div></div>
        <button class="btn green block" id="su-loc" style="margin-top:8px">📍 Use my location</button><div class="lbl" style="margin-top:14px">Or type a city</div><div class="row"><input type="text" id="su-city" placeholder="e.g. Chicago" autocomplete="off"><button class="btn" id="su-cg" style="padding:10px 12px">Go</button></div><div id="su-res" style="margin-top:8px"></div></div>
        <div class="btns two" style="margin-top:auto;padding-top:12px"><button class="btn ghost" id="su-skip">Skip for now</button><button class="btn gold" id="su-next">Next ▶</button></div>`;
      let gone = false;
      const note = (t, ico) => { $('#su-wx', ov).innerHTML = t; if (ico) $('#su-ico', ov).textContent = ico; };
      const goNext = () => { if (gone) return; gone = true; clearTimeout(advTimer); W.audio.play('select'); s2(); };
      /* After a location is saved: look up the weather, show the result, then continue by itself */
      const after = async () => {
        note('Checking the sky…', '🔭');
        let ok = false; try { ok = await W.Game.fetchWeather(true); } catch (e) { ok = false; }
        if (gone) return;
        if (ok && W.G.weather) { const e = W.getEnv(W.G); note(`<span class="wxok">✔ Got it!</span><br><b>${esc(W.G.weather.label)}</b>, ${W.fmtTemp(W.G, W.G.weather.temp)}<br>${esc(W.G.loc.label || '')}<br><span class="muted">Continuing…</span>`, W.weatherEmoji(e)); }
        else note('<span class="wxok">✔ Location saved!</span><br>Weather will load as soon as you are online.<br><span class="muted">Continuing…</span>', '📍');
        W.audio.play('good'); $('#su-next', ov).textContent = 'Continue ▶'; advTimer = setTimeout(goNext, 2400);
      };
      $('#su-loc', ov).onclick = async e => {
        const btn = e.currentTarget; W.audio.init(); btn.disabled = true; btn.textContent = 'Locating…'; note('Asking your phone for permission…', '📡');
        const r = await W.Game.getLocation(); if (gone) return;
        btn.disabled = false; btn.textContent = '📍 Use my location';
        if (r.ok) after(); else note(esc(r.msg) + '<br>You can type a city below instead.', '🤔');
      };
      $('#su-cg', ov).onclick = async () => {
        const q = $('#su-city', ov).value.trim(); if (!q) return; $('#su-res', ov).innerHTML = '<div class="muted">Searching…</div>'; const r = await W.Game.searchCity(q); if (gone) return;
        if (!r || !r.length) { $('#su-res', ov).innerHTML = `<div class="muted">${r ? 'No matches.' : 'Could not search (offline?).'}</div>`; return; }
        $('#su-res', ov).innerHTML = r.map((c, i) => `<button class="listbtn" data-i="${i}" style="padding:8px 10px;margin-bottom:6px"><span class="em" style="font-size:20px">📍</span><span><b>${esc(c.name)}</b><small>${esc([c.admin, c.country].filter(Boolean).join(', '))}</small></span></button>`).join('');
        $$('#su-res .listbtn', ov).forEach(b => b.onclick = () => { W.Game.setCity(r[+b.dataset.i]); $('#su-res', ov).innerHTML = ''; after(); });
      };
      $('#su-skip', ov).onclick = goNext; $('#su-next', ov).onclick = goNext;
    }
    function s2() {
      stop();
      ov.innerHTML = `${dots(1)}<div class="title-big title-step">CHOOSE YOUR LOOK</div>
        <div class="pv-sticky"><div id="preview-wrap"><canvas id="pv"></canvas></div><div class="muted" id="pv-desc"></div></div>
        <div class="lbl">Gender</div><div class="gender-row"><button class="gcard" data-g="male"><span class="sym">♂</span>Male</button><button class="gcard" data-g="female"><span class="sym">♀</span>Female</button></div>
        <div class="lbl">Race</div><div class="race-grid">${W.RACE_ORDER.map(r => `<button class="rcard" data-r="${r}"><canvas></canvas>${W.RACES[r].name}</button>`).join('')}</div>
        <div class="lbl" style="margin-top:12px">Skin tone</div><div class="swatches" id="sw"></div>
        <div class="muted" style="margin-bottom:8px">Hair, eyes, markings, armor style and rarity are a surprise at hatching. They can never be changed.</div>
        <div class="btns two" style="margin-top:6px"><button class="btn ghost" id="su-b">◀ Back</button><button class="btn gold" id="su-n">Next ▶</button></div>`;
      const upd = () => {
        const RC = W.RACES[S.race]; S.skin = Math.min(S.skin, RC.tones.length - 1);
        $$('.gcard', ov).forEach(b => b.classList.toggle('sel', b.dataset.g === S.gender)); $$('.rcard', ov).forEach(b => b.classList.toggle('sel', b.dataset.r === S.race));
        $('#sw', ov).innerHTML = RC.tones.map((t, i) => `<button class="sw ${i === S.skin ? 'sel' : ''}" data-i="${i}" style="background:${t}" aria-label="skin tone ${i + 1}"></button>`).join('');
        $$('#sw .sw', ov).forEach(b => b.onclick = () => { W.audio.play('select'); S.skin = +b.dataset.i; upd(); });
        showCase($('#pv', ov), S.race, S.gender, S.skin, S.weapon, 12, 8);
        $('#pv-desc', ov).innerHTML = `<b style="color:var(--gold)">${RC.name}</b>: ${esc(RC.blurb)}`;
        $$('.rcard canvas', ov).forEach((c, i) => showCase(c, W.RACE_ORDER[i], S.gender, S.skin, 'sword', 8, 3));
      };
      $$('.gcard', ov).forEach(b => b.onclick = () => { W.audio.play('select'); S.gender = b.dataset.g; upd(); });
      $$('.rcard', ov).forEach(b => b.onclick = () => { W.audio.play('select'); S.race = b.dataset.r; upd(); });
      upd(); requestAnimationFrame(upd);
      $('#su-b', ov).onclick = () => { W.audio.play('back'); s1(); }; $('#su-n', ov).onclick = () => { W.audio.play('select'); s3(); };
    }
    function s3() {
      stop();
      ov.innerHTML = `${dots(2)}<div class="title-big title-step">CHOOSE A WEAPON</div>
        <div class="pv-sticky"><div id="preview-wrap"><canvas id="pv"></canvas></div><div class="muted" id="pv-desc"></div></div>
        <div class="weapon-grid">${W.WEAPONS.map(w => `<button class="wcard" data-w="${w.id}"><canvas></canvas><b>${w.name}</b><small>${esc(w.desc)}</small></button>`).join('')}</div>
        <div class="muted" style="margin:10px 0 4px">Their armor style will suit their weapon, but the exact look is a surprise.</div>
        <div class="btns two" style="margin-top:6px"><button class="btn ghost" id="su-b">◀ Back</button><button class="btn gold" id="su-n">Next ▶</button></div>`;
      const upd = () => {
        $$('.wcard', ov).forEach(b => b.classList.toggle('sel', b.dataset.w === S.weapon));
        showCase($('#pv', ov), S.race, S.gender, S.skin, S.weapon, 12, 8);
        const wp = W.WEAPONS.find(w => w.id === S.weapon); $('#pv-desc', ov).innerHTML = `<b style="color:var(--gold)">${wp.name}</b>: ${esc(wp.desc)}`;
      };
      $$('.wcard', ov).forEach(b => { b.onclick = () => { W.audio.play('equip'); S.weapon = b.dataset.w; upd(); }; });
      const icons = () => $$('.wcard', ov).forEach(b => W.weaponIcon($('canvas', b), b.dataset.w));
      upd(); icons(); requestAnimationFrame(() => { upd(); icons(); });
      $('#su-b', ov).onclick = () => { W.audio.play('back'); s2(); }; $('#su-n', ov).onclick = () => { W.audio.play('select'); s3m(); };
    }
    /* primary instrument: they will make up songs with it while wandering around */
    function s3m() {
      stop();
      ov.innerHTML = `${dots(3)}<div class="title-big title-step">CHOOSE AN INSTRUMENT</div>
        <div class="pv-sticky"><div id="preview-wrap"><canvas id="pv"></canvas></div><div class="muted" id="pv-desc"></div></div>
        <div class="weapon-grid">${W.INSTRUMENTS.map(i => `<button class="wcard" data-m="${i.id}"><canvas></canvas><b>${i.name}</b><small>${esc(i.desc)}</small></button>`).join('')}</div>
        <div class="muted" style="margin:10px 0 4px">Tap one to hear it. Your Warrior will make up little songs on it while wandering around. The first songs will be squeaky, and they get better as your Warrior grows up.</div>
        <div class="btns two" style="margin-top:6px"><button class="btn ghost" id="su-b">◀ Back</button><button class="btn gold" id="su-n">Warm the egg ▶</button></div>`;
      const upd = () => {
        $$('.wcard', ov).forEach(b => b.classList.toggle('sel', b.dataset.m === S.instrument));
        W.portrait($('#pv', ov), prevDNA(S.race, S.gender, S.skin, S.weapon), { age: 12, pose: W.instrumentPose(S.instrument) }, { align: 'bottom', pad: 8 });
        const ins = W.INSTRUMENTS.find(i => i.id === S.instrument); $('#pv-desc', ov).innerHTML = `<b style="color:var(--gold)">${ins.name}</b>: ${esc(ins.desc)}`;
      };
      $$('.wcard', ov).forEach(b => { b.onclick = () => { W.audio.init(); S.instrument = b.dataset.m; upd(); if (W.Bard) W.Bard.preview(S.instrument, { tier: 2, maxBeats: 8 }); }; });
      const icons = () => $$('.wcard', ov).forEach(b => W.instrumentIcon($('canvas', b), b.dataset.m));
      upd(); icons(); requestAnimationFrame(() => { upd(); icons(); });
      $('#su-b', ov).onclick = () => { if (W.Bard) W.Bard.stop(); W.audio.play('back'); s3(); }; $('#su-n', ov).onclick = () => { if (W.Bard) W.Bard.stop(); W.audio.play('select'); s4(); };
    }
    function s4() {
      stop();
      ov.innerHTML = `${dots(4)}<div class="title-big title-step">THE EGG</div><div class="egg-stage"><canvas id="su-c" width="256" height="228"></canvas></div><div class="hint-pulse" id="eg-hint">Tap the egg to warm it! ♥</div><div class="muted" style="text-align:center">Boy or girl, ${esc(W.RACES[S.race].name)}, wielding a ${esc(W.WEAPONS.find(w => w.id === S.weapon).name.toLowerCase())}, with a ${esc(W.INSTRUMENTS.find(i => i.id === S.instrument).name.toLowerCase())} for music. Who will hatch?</div>`;
      const c = $('#su-c', ov); W.fitScreen(c, ov.clientWidth - 32, 360); const x = c.getContext('2d'); x.imageSmoothingEnabled = false; const env = W.getEnv(G);
      let taps = 0, wob = 0, phase = 'egg', flash = 0, hatchT = 0; const NEED = 7;
      const loop = now => {
        raf = requestAnimationFrame(loop); W.Particles.update(16); wob = Math.max(0, wob - .08);
        W.drawSceneBack(x, env, now, { landscape: phase === 'egg' ? 'meadow' : W.landscapeFor(G), noFire: true });
        if (phase === 'egg') W.drawEgg(x, 64, 100, W.EGG_TINT[S.race], taps / NEED, now, wob * 2.5, taps >= 3);
        else W.drawWarrior(x, G.dna, { x: 64, y: 100 - Math.abs(Math.sin((now - hatchT) / 220)) * 3, dir: 1, age: 0, t: now, pose: { armF: 2, armB: 2, eyes: 'happy', mouth: 'grin' } });
        W.Particles.draw(x, now); W.drawSceneFront(x, env, now, {});
        if (flash > 0) { x.fillStyle = `rgba(255,255,255,${Math.min(1, flash)})`; x.fillRect(0, 0, 256, 228); flash -= .04; }
      };
      raf = requestAnimationFrame(loop);
      c.addEventListener('pointerdown', () => {
        if (phase !== 'egg') return; W.audio.init(); taps++; wob = 1; W.audio.play('crack'); W.Particles.burst('sparkle', 64, 84, 4, { speed: 22, life: 500 });
        if (taps < NEED) { $('#eg-hint', ov).textContent = ['Again!', 'Something moved…', 'It is cracking!', 'Almost…', 'Keep going!', 'One more!'][Math.min(5, taps - 1)]; return; }
        phase = 'hatch'; W.Game.hatch(S.gender, S.race, { skin: S.skin, weapon: S.weapon, instrument: S.instrument }); G.settings.sfx = true; flash = 1.4; hatchT = performance.now(); W.audio.play('hatch');
        for (let i = 0; i < 40; i++) setTimeout(() => W.Particles.add({ kind: 'conf', x: W.rnd(6, 122), y: -2, vy: 20, vx: W.rnd(-10, 10), g: 24, life: 2000, col: W.pick(['#ff5a7a', '#ffd84a', '#4cd37b', '#4aa8ff', '#b46bff']) }), i * 50);
        W.Particles.burst('star', 64, 80, 10, { speed: 34, life: 800 });
        $('#eg-hint', ov).textContent = 'It hatched!'; setTimeout(() => { stop(); W.Particles.clear(); UI.nameScreen(ov); }, 1700);
      });
    }
    UI.importFromSetup = function () {
      const sh = UI.sheet(`<h3>📂 Restore a backup</h3><div class="sub">Choose a Warrior backup file, or paste a backup code.</div><button class="btn gold block" id="ib-file">Choose file…</button><input type="file" id="ib-f" accept=".json,.txt,application/json,text/plain" class="vh"><div class="lbl" style="margin-top:12px">Or paste code</div><textarea id="ib-code" placeholder="WRR1:…"></textarea><button class="btn block" id="ib-go" style="margin-top:8px">Restore from code</button>`);
      $('#ib-file', sh).onclick = () => $('#ib-f', sh).click();
      $('#ib-f', sh).onchange = e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => UI.confirmImport(String(rd.result)); rd.readAsText(f); };
      $('#ib-go', sh).onclick = () => { const v = $('#ib-code', sh).value.trim(); if (v) UI.confirmImport(v); };
    };
    s0();
  };

  /* ---------- NAME SCREEN: shown right after hatching (also resumes if the app was closed before naming) ---------- */
  UI.nameScreen = function (existing) {
    const G = W.G, root = $('#overlay-root'); $('#app').classList.add('booting'); $('#splash').classList.add('gone');
    let ov = existing; if (!ov) { ov = document.createElement('div'); ov.className = 'overlay'; root.appendChild(ov); }
    const d = G.dna, ds = W.describeDNA(d), rar = W.RARITY.find(r => r.id === d.rarity), boy = G.gender === 'male';
    ov.innerHTML = `<div class="step-dots">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i === 5 ? 'on' : ''}"></i>`).join('')}</div>
      <div class="title-big title-step">IT'S A ${boy ? 'BOY' : 'GIRL'}!</div>
      <div class="egg-stage"><canvas id="nm-c" width="256" height="228"></canvas></div>
      <div class="card resultcard" style="margin-top:10px"><span class="rar" style="color:${rar.color};border-color:${rar.color}">${rar.name} ${W.RACES[G.race].name}</span>
        <div class="story" style="margin-top:8px">${ds.cls} armor · ${ds.hair} hair · ${ds.marking === 'None' ? 'no markings' : ds.marking}<br>wielding a ${ds.weapon.toLowerCase()}${G.instrument && W.INSTRUMENTS ? ` · plays the ${W.INSTRUMENTS.find(i => i.id === G.instrument).name.toLowerCase()}` : ''}${d.hasCompanion ? ' · floating companion!' : ''}${d.aura ? ' · golden aura!' : ''}${d.glowEyes ? ' · glowing eyes' : ''}</div>
        <div class="muted">DNA #${d.code}. They will grow, change and surprise you, but this is who they are.</div>
        <div class="lbl" style="margin-top:14px">What will you name them?</div>
        <div class="row"><input type="text" id="nm-in" maxlength="12" placeholder="Type a name" autocomplete="off" autocapitalize="words"><button class="btn" id="nm-dice" style="padding:10px 12px" aria-label="random name">🎲</button></div>
        <button class="btn gold block" id="nm-go" style="margin-top:12px;font-size:15px">Welcome to the world ▶</button></div>`;
    const c = $('#nm-c', ov); W.fitScreen(c, ov.clientWidth - 32, 360); const x = c.getContext('2d'); x.imageSmoothingEnabled = false; const env = W.getEnv(G);
    let raf = 0; const t0 = performance.now();
    for (let i = 0; i < 26; i++) setTimeout(() => W.Particles.add({ kind: 'conf', x: W.rnd(6, 122), y: -2, vy: 20, vx: W.rnd(-10, 10), g: 24, life: 2000, col: W.pick(['#ff5a7a', '#ffd84a', '#4cd37b', '#4aa8ff', '#b46bff']) }), i * 70);
    const loop = now => {
      raf = requestAnimationFrame(loop); W.Particles.update(16);
      W.drawSceneBack(x, env, now, { landscape: W.landscapeFor(G), noFire: true });
      const bob = Math.abs(Math.sin((now - t0) / 260)) * 4;
      W.drawWarrior(x, G.dna, { x: 64, y: 100 - bob, dir: 1, age: 0, t: now, pose: { armF: 2, armB: 2, eyes: 'happy', mouth: 'grin' } });
      W.Particles.draw(x, now); W.drawSceneFront(x, env, now, {});
    };
    raf = requestAnimationFrame(loop);
    $('#nm-dice', ov).onclick = () => { W.audio.init(); W.audio.play('dice'); $('#nm-in', ov).value = W.pick(W.NAMES); $('#nm-in', ov).style.borderColor = ''; };
    const go = async () => {
      const inp = $('#nm-in', ov), n = inp.value.trim().replace(/\s+/g, ' ');
      if (!n) { W.audio.play('wrong'); inp.style.borderColor = 'var(--red)'; inp.focus(); inp.placeholder = 'Every hero needs a name!'; return; }
      W.audio.init(); W.Game.nameWarrior(n.slice(0, 12)); W.audio.play('select'); cancelAnimationFrame(raf);
      await UI.wipe(() => { ov.remove(); UI.start(true); });
    };
    $('#nm-go', ov).onclick = go; $('#nm-in', ov).addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  };

  /* ---------- start ---------- */
  UI.start = function (firstTime) {
    const G = W.G; started = true; $('#app').classList.remove('booting'); $('#splash').classList.add('gone');
    W.audio.sfxOn = G.settings.sfx; W.audio.setVol(G.settings.volume);
    fitMain(); UI.hud(); G.lastTick = Date.now(); G.stage = 'alive';
    W.Anim.x = 64; W.Anim.start(firstTime ? 'cheer' : 'idle', firstTime ? 2600 : 2000, {});
    if (firstTime) { setTimeout(() => UI.howTo(), 900); }
    else { W.Game.tick(Date.now()); UI.hud(); setTimeout(() => UI.showPending(), 700); }
    W.Game.fetchWeather(false); W.Game.save();
    if (G.settings.music) document.addEventListener('pointerdown', () => W.audio.setMusic(true), { once: true });
  };

  /* ---------- events ---------- */
  function bindStatic() {
    $('#actions').addEventListener('click', e => { const b = e.target.closest('.act'); if (b) UI.doAction(b.dataset.a); });
    $('#btn-good').onclick = () => { W.audio.init(); W.audio.play('tap'); UI.openReport('good'); };
    $('#btn-bad').onclick = () => { W.audio.init(); W.audio.play('tap'); UI.openReport('bad'); };
    $$('#tabs button').forEach(b => b.onclick = () => switchTab(b.dataset.tab));
    $('#tb-weather').onclick = () => { W.audio.init(); UI.openWeather(); };
    $('#scn-btn').onclick = () => { W.audio.init(); W.audio.play('tap'); UI.openScenery(); };
    $('#led').onclick = () => { const G = W.G; const need = []; const S = G.stats; if (G.ko) need.push('revive'); if (G.sick || G.injured) need.push('medicine'); if (S.hunger < 25) need.push('food'); if (S.thirst < 25) need.push('a drink'); if (S.fun < 25) need.push('fun'); if (S.energy < 22) need.push('sleep'); if (S.hygiene < 25 || G.messes >= 2) need.push('a clean-up'); if (S.sadness > 65) need.push('cuddles'); UI.toast(need.length ? `${G.name} needs: ${need.join(', ')}` : `${G.name} is doing great!`); };
    $('#screenwrap').addEventListener('pointerdown', e => {
      const G = W.G; if (!G || G.stage !== 'alive' || e.target.closest('#bubble')) return; W.audio.init();
      if (G.sleeping) { UI.toast(`Zzz… (${G.name} is asleep. Tap Wake to wake them.)`, 2000); return; }
      if (G.ko) { UI.toast(`${G.name} is knocked out. Use Heal!`, 2000); return; }
      G.totals.pokes++; W.Anim.force('poke', 900); W.audio.play('poke'); const p = W.Particles;
      if (W.Anim.anc) { p.add({ kind: 'sparkle', x: W.Anim.anc.headX - 6, y: W.Anim.anc.headY - 2, vy: -8, life: 500 }); if (G.stats.bond > 25 && Math.random() < .5) p.add({ kind: 'heart', x: W.Anim.anc.headX + 4, y: W.Anim.anc.top, vy: -14, life: 1000 }); }
      if (Math.random() < .7) UI.say(W.pick(W.SAY.poke));
    });
    W.bus.on('say', t => UI.say(t)); W.bus.on('toast', t => UI.toast(t, 3200));
    W.bus.on('levelup', lv => { W.audio.play('level'); UI.banner('LEVEL UP!', 'Level ' + lv); UI.say(W.pick(W.SAY.levelup)); UI.hud(); });
    W.bus.on('badge', b => { UI.badgeQ.push(b); });
    W.bus.on('ko', () => { W.audio.play('hurt'); UI.toast(`${W.G.name} got knocked out! Use Heal to revive. 😵`, 4000); });
    W.bus.on('mess', () => { UI.toast('Uh oh, a slime left a mess! 🟢', 2500); W.audio.play('alert'); });
    W.bus.on('sleep', on => { UI.hud(); if (on && W.G.autoSleep) UI.toast(`${W.G.name} went to bed 🌙`, 2500); });
    W.bus.on('weather', () => UI.hud());
    $('#tb-name').onclick = () => { const G = W.G; if (!G || G.stage !== 'alive' || G.needsName) return; W.audio.init(); W.audio.play('tap'); UI.openRename(); };
    $('#tb-coins').onclick = () => UI.toast(`You have ${W.G.coins} coins. Earn more from games, training and good news!`);
    window.addEventListener('resize', () => { applyOrientation(); setTimeout(fitMain, 60); }); window.addEventListener('orientationchange', () => { setTimeout(() => { applyOrientation(); fitMain(); }, 200); });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { W.Game.save(); } else if (started && W.G.stage === 'alive') { W.Game.tick(Date.now()); UI.hud(); W.Game.fetchWeather(false); if (W.audio.ctx && W.audio.ctx.state === 'suspended') W.audio.ctx.resume(); setTimeout(() => UI.showPending(), 500); }
    });
    window.addEventListener('pagehide', () => W.Game.save());
    document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
  }

  function boot() {
    W.Game.load(); applyOrientation(); buildHUD(); bindStatic();
    const G = W.G;
    if (G.settings) { W.audio.sfxOn = G.settings.sfx; W.audio.setVol(G.settings.volume); }
    requestAnimationFrame(frame); setInterval(simTick, 1000); setInterval(() => { if (started) W.Game.save(); }, 10000);
    setTimeout(() => { if (G.stage !== 'alive') UI.setup(); else if (G.needsName) UI.nameScreen(); else UI.start(false); }, 700);
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      const had = !!navigator.serviceWorker.controller; let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloaded && !UI._sheetOpen()) { reloaded = true; location.reload(); } });
      navigator.serviceWorker.register('sw.js').catch(() => { });
    }
  }
  window.addEventListener('DOMContentLoaded', boot);
})();
