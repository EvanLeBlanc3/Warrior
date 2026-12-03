/* Warrior — 4-looks.js
   Color themes, monster damage, weapon art and prices, Castaway Island and space scenes, 6 more mini-games.
   Contains, in load order: theme.js, damage.js, weapons2.js, scene6.js, games3.js.
   Each section starts with a ===== FILE: name.js ===== marker so things are easy to find.
   One section failing no longer stops the rest of this file. */
'use strict';

/* ===================================== FILE: theme.js ===================================== */
try {
/* Warrior — Color Themes (v4.3)
   Settings > Color Theme. Recolors the whole app (backgrounds, cards, buttons, tabs, sheets, the stat box,
   text accents) AND the screen transitions, so they always match. Classic = the original purple + gold.
   How it works: every purple in the app's styles is shifted to the theme's color, and every gold accent
   becomes the theme's accent. The transition canvas gets the same color swap while it draws.
   The game screen itself (scenery, Warrior, monsters) is never recolored. Loads after ui.js. */
(function () {
  'use strict';
  if (!window.W) return;

  W.THEMES = [
    { id: 'classic', name: 'Classic Arcade', e: '💜', note: 'purple + gold', h: null },
    { id: 'ocean', name: 'Deep Ocean', e: '🌊', note: 'blue + coral', h: 205, s: 1, acc: '#ff9a6a' },
    { id: 'forest', name: 'Enchanted Forest', e: '🌲', note: 'green + gold', h: 145, s: .8, acc: '#ffd84a' },
    { id: 'ember', name: 'Dragon Ember', e: '🔥', note: 'red + orange', h: 6, s: .85, acc: '#ffa830' },
    { id: 'rose', name: 'Rose Quartz', e: '🌸', note: 'pink + aqua', h: 325, s: .85, acc: '#7ae8ff' },
    { id: 'mint', name: 'Mint Crystal', e: '💎', note: 'teal + pink', h: 172, s: .8, acc: '#ff9ac8' },
    { id: 'midnight', name: 'Midnight', e: '🌙', note: 'navy + ice', h: 222, s: .75, acc: '#bfe4ff' },
    { id: 'slate', name: 'Stone Slate', e: '🪨', note: 'gray + gold', h: 220, s: .12, acc: '#ffcf4a' }
  ];
  const LS = 'warrior-theme';
  const cur = () => (W.G && W.G.settings && W.G.settings.theme) || localStorage.getItem(LS) || 'classic';
  const themeOf = id => W.THEMES.find(t => t.id === id) || W.THEMES[0];

  /* ---------- color math ---------- */
  function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  function hsl2rgb(h, s, l) { h = ((h % 360) + 360) % 360 / 360; if (!s) { const v = Math.round(l * 255); return [v, v, v]; } const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => Math.round(v * 255)); }
  const hex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
  function parseHex(h) { h = h.slice(1); if (h.length === 3 || h.length === 4) h = h.split('').map(c => c + c).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  /* returns new [r,g,b] or null if this color isn't part of the theme */
  function shift(r, g, b, T) {
    const [h, s, l] = rgb2hsl(r, g, b);
    if (s > .1 && h >= 232 && h <= 302) return hsl2rgb(T.h, Math.min(1, s * T.s), l);                  /* purples → theme */
    if (s > .55 && h >= 36 && h <= 54 && l > .45) {                                                      /* gold → accent */
      const a = parseHex(T.acc), [ah, as, al] = rgb2hsl(a[0], a[1], a[2]);
      return hsl2rgb(ah, as, Math.max(.3, Math.min(.92, l + (al - .64))));
    }
    return null;
  }
  W.themeColor = function (c, T) {
    T = T || themeOf(cur()); if (!T.h && T.h !== 0 || typeof c !== 'string') return c;
    return c.replace(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g, m => {
      let r, g, b, a = null;
      if (m[0] === '#') { if (![4, 5, 7, 9].includes(m.length)) return m; [r, g, b] = parseHex(m); if (m.length === 9) a = parseInt(m.slice(7, 9), 16) / 255; if (m.length === 5) a = parseInt(m[4] + m[4], 16) / 255; }
      else { const v = m.match(/[\d.]+%?/g); if (!v || v.length < 3) return m; [r, g, b] = v.slice(0, 3).map(Number); if (v[3] != null) a = parseFloat(v[3]); }
      const o = shift(r, g, b, T); if (!o) return m;
      return a == null ? hex(o[0], o[1], o[2]) : `rgba(${o[0]},${o[1]},${o[2]},${+a.toFixed(3)})`;
    });
  };

  /* ---------- 1. restyle the app ---------- */
  let sheetEl = null;
  function buildCSS(T) {
    const out = [];
    const walk = (rules, wrapOpen, wrapClose) => {
      for (const rule of rules) {
        if (rule.cssRules && rule.media) { walk(rule.cssRules, '@media ' + rule.media.mediaText + '{', '}'); continue; }
        if (rule.type === 7 /* keyframes */) { const txt = W.themeColor(rule.cssText, T); if (txt !== rule.cssText) out.push(txt.replace(/@(-webkit-)?keyframes\s+([\w-]+)/, '@keyframes $2')); continue; }
        if (!rule.style || !rule.selectorText) continue;
        const decl = [];
        for (let i = 0; i < rule.style.length; i++) {
          const p = rule.style[i], v = rule.style.getPropertyValue(p); if (!v) continue;
          const nv = W.themeColor(v, T); if (nv !== v) decl.push(`${p}:${nv}${rule.style.getPropertyPriority(p) ? ' !important' : ''}`);
        }
        if (decl.length) out.push(`${wrapOpen}${rule.selectorText}{${decl.join(';')}}${wrapClose}`);
      }
    };
    for (const sh of Array.from(document.styleSheets)) { if (sh.ownerNode === sheetEl) continue; try { walk(sh.cssRules, '', ''); } catch (e) { } }
    return out.join('\n');
  }
  let applying = false;
  function apply() {
    if (applying) return; applying = true;
    try {
      const T = themeOf(cur());
      if (!sheetEl) { sheetEl = document.createElement('style'); sheetEl.id = 'theme-css'; }
      sheetEl.textContent = T.h == null ? '' : buildCSS(T);
      document.head.appendChild(sheetEl);                              /* always last, so it wins */
      document.documentElement.dataset.theme = T.id;
      const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = T.h == null ? '#120a22' : W.themeColor('#120a22', T);
    } finally { applying = false; }
  }
  W.applyTheme = apply;
  /* other add-ons inject their own <style> tags later; re-theme when that happens */
  if (window.MutationObserver) new MutationObserver(ms => { if (applying) return; if (ms.some(m => Array.from(m.addedNodes).some(n => n.nodeName === 'STYLE' && n !== sheetEl || n.nodeName === 'LINK'))) setTimeout(apply, 0); })
    .observe(document.head, { childList: true });

  /* ---------- 2. transitions use the same colors ---------- */
  const proto = CanvasRenderingContext2D.prototype, FS = Object.getOwnPropertyDescriptor(proto, 'fillStyle'), SS = Object.getOwnPropertyDescriptor(proto, 'strokeStyle');
  function themeCanvas(cv) {
    if (!cv || cv._themed) return; cv._themed = true;
    const ctx = cv.getContext('2d');
    Object.defineProperty(ctx, 'fillStyle', { configurable: true, get() { return FS.get.call(this); }, set(v) { FS.set.call(this, typeof v === 'string' ? W.themeColor(v) : v); } });
    Object.defineProperty(ctx, 'strokeStyle', { configurable: true, get() { return SS.get.call(this); }, set(v) { SS.set.call(this, typeof v === 'string' ? W.themeColor(v) : v); } });
  }
  function hookWipe() {
    if (!W.UI || !W.UI.wipe || W.UI.wipe._themed) return;
    const wipe0 = W.UI.wipe;
    W.UI.wipe = function () { themeCanvas(document.getElementById('wipe')); return wipe0.apply(this, arguments); };
    W.UI.wipe._themed = true;
  }

  /* ---------- 3. Settings > Color Theme ---------- */
  function swatch(T) {
    const c = k => T.h == null ? k : W.themeColor(k, T);
    return `<span class="thm-sw" style="background:linear-gradient(135deg,${c('#1d1040')} 0 40%,${c('#4a2fa0')} 40% 75%,${c('#ffcf4a')} 75%)"></span>`;
  }
  function inject() {
    const tt = document.getElementById('t-type'); if (!tt || document.getElementById('thm-card')) return;
    const card = tt.closest('.card'); if (!card) return;
    const now = cur(), wrap = document.createElement('div');
    wrap.innerHTML = `<h2 class="sec">Color Theme</h2><div class="card" id="thm-card">
      <div class="muted" style="margin-bottom:8px">Recolors the app and the screen transitions together. The game screen stays the same.</div>
      <div class="thm-grid">${W.THEMES.map(T => `<button class="thm ${T.id === now ? 'sel' : ''}" data-t="${T.id}">${swatch(T)}<b>${T.e} ${T.name}</b><small>${T.note}</small></button>`).join('')}</div></div>`;
    card.after(...wrap.childNodes);
    document.querySelectorAll('#thm-card .thm').forEach(b => b.onclick = () => {
      const id = b.dataset.t; if (id === cur()) return;
      if (W.G && W.G.settings) { W.G.settings.theme = id; W.Game.save(); } localStorage.setItem(LS, id);
      if (W.audio) { W.audio.init(); W.audio.play('equip'); }
      const go = () => { apply(); document.querySelectorAll('#thm-card .thm').forEach(x => x.classList.toggle('sel', x === b)); };
      if (W.UI && W.UI.wipe) { hookWipe(); W.UI.wipe(go); } else go();
      if (W.UI && W.UI.toast) setTimeout(() => W.UI.toast('Theme: ' + themeOf(id).name, 2200), 700);
    });
  }
  const st = document.createElement('style'); st.id = 'thm-ui';
  st.textContent = '.thm-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.thm{display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:8px;border-radius:12px;border:2px solid var(--line);background:var(--panel2);text-align:left}.thm b{font-size:11.5px}.thm small{font-size:10px;color:var(--dim)}.thm.sel{border-color:var(--gold);box-shadow:0 0 0 2px var(--gold)}.thm-sw{display:block;width:100%;height:16px;border-radius:6px;border:2px solid rgba(0,0,0,.35)}';
  document.head.appendChild(st);

  function start() {
    hookWipe(); apply();
    const host = document.getElementById('v-settings');
    if (host && window.MutationObserver) new MutationObserver(inject).observe(host, { childList: true, subtree: true });
    inject();
    /* once the save loads, use the theme stored with the Warrior (and keep localStorage in sync) */
    let n = 0; const iv = setInterval(() => { if (W.G && W.G.settings) { if (!W.G.settings.theme) W.G.settings.theme = localStorage.getItem(LS) || 'classic'; localStorage.setItem(LS, W.G.settings.theme); apply(); clearInterval(iv); } else if (++n > 40) clearInterval(iv); }, 250);
  }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => setTimeout(start, 0)); else start();
  apply();   /* early pass from localStorage so there's no purple flash */
})();
} catch (e) { console.error("Warrior: theme.js failed to start", e); }

/* ===================================== FILE: damage.js ===================================== */
try {
/* Warrior — monster damage (v4.4)
   Monsters now really hurt your Warrior. How much depends on two things:
     • how strong the monster is (its POWER, 1 for a rat up to 9 for a baby dragon), and
     • how tough your Warrior is (DEFENSE, from Strength, Courage, level, age, life path, shield).
   Damage per hit = POWER × (1 − DEFENSE), at least 1, with a little randomness. Sick, injured or exhausted
   Warriors take extra damage.
   When it happens:
     • During a fight, every time the monster hits.
     • When your Warrior hides, the monster gets one parting shot (smaller).
   If health reaches 0 they're knocked out (Heal revives them), as before. Warriors never die.
   Strong grown-up hits can also leave them injured. Loads after the enemies files. */
(function () {
  'use strict';
  if (!window.W || !W.Enemies || !W.Anim) return;
  const En = W.Enemies, A = W.Anim, rnd = (a, b) => a + Math.random() * (b - a);

  /* 1 = pest, 9 = really dangerous */
  W.MONSTER_POWER = {
    rat: 1, bat: 1, slime: 1, crab: 2, spider: 2, wisp: 2, shroom: 2, goblin: 3, ghost: 3, imp: 3,
    skeleton: 5, mimic: 5, eyeball: 6, zapsnake: 6, firebird: 7, icewolf: 7, yeti: 8, dragonling: 9
  };
  const FLOAT = [];
  let hurtAt = 0, hurtBig = false;   /* short red hit-flash (its own timer; never touches the lightning flash) */
  const power = id => W.MONSTER_POWER[id] || 3;

  /* 0 = no protection, 0.75 = max */
  W.warriorDefense = function (G) {
    G = G || W.G; const S = G.stats;
    let d = S.strength / 220 + S.courage / 450 + Math.min(G.level || 1, 30) / 150 + Math.min(G.age || 0, 60) / 400;
    if (['guardian', 'brawler', 'berserker', 'survivor'].includes(G.path)) d += .1;
    if (G.dna && G.dna.weapon && (G.age || 0) >= 12 && ['sword', 'axe', 'mace', 'dagger', 'spear'].includes(G.dna.weapon)) d += .04;   /* shield */
    return Math.max(0, Math.min(.75, d));
  };
  function damage(id, scale) {
    const G = W.G, def = W.warriorDefense(G);
    let dmg = power(id) * (1 - def) * rnd(.75, 1.25) * scale;
    if (G.sick) dmg *= 1.25; if (G.injured) dmg *= 1.2; if (G.stats.energy < 15) dmg *= 1.15;
    return Math.max(1, Math.round(dmg));
  }
  function hurt(id, scale, why) {
    const G = W.G; if (!G || G.ko || G.sleeping) return 0;
    const dmg = damage(id, scale), S = G.stats;
    S.health = Math.max(0, S.health - dmg);
    G.totals.dmgTaken = (G.totals.dmgTaken || 0) + dmg;
    try {
      const a = A.anc; if (a) FLOAT.push({ x: a.headX + rnd(-3, 3), y: a.top - 2, t0: performance.now(), txt: '-' + dmg });
      W.Particles.burst('star', a ? a.headX : A.x, a ? a.headY : 80, Math.min(6, 1 + Math.floor(dmg / 2)), { speed: 20, life: 400 });
    } catch (e) { }
    if (W.audio) W.audio.play(dmg >= 6 ? 'hurt' : 'poke');
    hurtAt = performance.now(); hurtBig = dmg >= 6;
    /* big hits from grown-up monsters can injure */
    if (dmg >= 7 && !G.injured && Math.random() < .3) { G.injured = true; W.Game.log('bad', `${G.name} got hurt by ${aName(id)} and needs a Heal. 🤕`); }
    if (S.health <= 0 && !G.ko) {
      G.ko = true; S.health = 0; G.sleeping = false;
      W.Game.log('bad', `${G.name} was knocked out by ${aName(id)}! Needs healing.`);
      W.bus.emit('ko'); if (En.cur) En.cur.state = 'leave';
    }
    if (W.UI && W.UI.hud) W.UI.hud();
    return dmg;
  }
  const aName = id => { const k = W.ENEMY_KINDS[id]; if (!k) return 'a monster'; const n = k.name.toLowerCase(); return (/^[aeiou]/.test(n) ? 'an ' : 'a ') + n; };
  W.monsterHurt = hurt;

  /* the original code already takes 1 health per bite and a tiny bit from mischief; we add the rest */
  let lastBite = 0, lastId = null, lastState = null, fightStart = 0;
  const upd0 = A.update;
  A.update = function (now, G, env) {
    const r = upd0.apply(this, arguments);
    try {
      const e = En.cur;
      if (e && e !== lastId) { lastId = e; lastBite = e.biteT || 0; lastState = e.state; fightStart = 0; }
      if (e) {
        if (e.state === 'fight' && !fightStart) fightStart = now;
        /* each new bite during a fight */
        if (e.biteT && e.biteT !== lastBite) { lastBite = e.biteT; if (!G.ko) G.stats.health = Math.min(100, G.stats.health + 1); /* undo the old fixed 1 */ hurt(e.id, 1, 'bite'); }
        /* hid: the monster's parting shot */
        if (lastState === 'scare' && e.state === 'leave') hurt(e.id, .6, 'hide');
        lastState = e.state;
      } else { lastId = null; }
    } catch (err) { console.error(err); }
    return r;
  };

  /* Drawn on top of the scene: the red hit-flash and floating "-3" numbers.
     This is the outermost wrapper, so it also repairs the canvas afterwards: if any monster drawing
     ever fails halfway, the zoom/transparency are reset so the screen can't get stuck looking wrong. */
  const front0 = W.drawSceneFront;
  W.drawSceneFront = function (ctx, env, t) {
    const m = ctx.getTransform ? ctx.getTransform() : null;
    let r;
    try { r = front0.apply(this, arguments); } catch (e) { console.error(e); }
    finally { if (m) ctx.setTransform(m); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    try {
      const now = performance.now(), age = now - hurtAt;
      if (age >= 0 && age < 260) {                       /* quick red edge flash, gone in a quarter second */
        const a = (hurtBig ? .32 : .2) * (1 - age / 260), W2 = ctx.canvas.width, H2 = ctx.canvas.height, e = 10;
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,40,60,${a.toFixed(3)})`;
        ctx.fillRect(0, 0, W2, e); ctx.fillRect(0, H2 - e, W2, e); ctx.fillRect(0, e, e, H2 - 2 * e); ctx.fillRect(W2 - e, e, e, H2 - 2 * e); ctx.restore();
      }
      for (let i = FLOAT.length - 1; i >= 0; i--) {
        const f = FLOAT[i], fa = now - f.t0; if (fa > 1000 || fa < 0) { FLOAT.splice(i, 1); continue; }
        ctx.save(); ctx.scale(2, 2); ctx.globalAlpha = Math.min(1, (1000 - fa) / 350); ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center';
        const y = f.y - fa / 70; ctx.fillStyle = '#1a0a10'; ctx.fillText(f.txt, f.x + .6, y + .6); ctx.fillStyle = '#ff4a5a'; ctx.fillText(f.txt, f.x, y); ctx.restore();
      }
    } catch (e) { } finally { if (m) ctx.setTransform(m); ctx.globalAlpha = 1; }
    return r;
  };

  /* ---------- safety nets (run every frame) ---------- */
  const upd1 = A.update;
  A.update = function (now, G, env) {
    const r = upd1.apply(this, arguments);
    try {
      /* the lightning flash must always be between 0 and 1 (a bad value turned the screen white) */
      if (!(A.flash >= 0 && A.flash <= 1)) A.flash = 0;
      /* a monster can never hang around forever: 40 s max, then it's cleared */
      const e = En.cur;
      if (e) {
        if (!e._born) e._born = now;
        const stuck = now - e._born > 40000 || !isFinite(e.x) || !isFinite(e.y) || (e.state === 'leave' && now - (e.st || e._born) > 8000) || (e.state === 'dead' && now - (e.st || e._born) > 2000);
        if (stuck) { En.cur = null; A.forced = false; if (G && !G.ko && !G.sleeping) A.start('idle', 1500, {}, now); }
      }
      /* knocked out or asleep: make sure no monster is mid-fight */
      if (e && G && (G.ko || G.sleeping) && e.state !== 'leave' && e.state !== 'dead') { e.state = 'leave'; e.st = now; }
    } catch (err) { console.error(err); }
    return r;
  };

  /* show the monster's danger level in the Settings list */
  const host = document.getElementById('v-settings');
  function note() {
    const el = document.getElementById('e-ages-note'); if (!el || el.dataset.dmg) return; el.dataset.dmg = '1';
    const G = W.G; if (!G) return;
    const pct = Math.round(W.warriorDefense(G) * 100);
    el.insertAdjacentHTML('beforeend', `<br><br><b>Monsters can hurt ${W.esc ? W.esc(G.name) : G.name}.</b> Bigger monsters hit harder. Strength, Courage, level, age and life path protect them (right now they block about <b>${pct}%</b> of each hit). Keep Health up and use Heal after a rough fight.`);
  }
  if (host && window.MutationObserver) new MutationObserver(note).observe(host, { childList: true, subtree: true });
})();
} catch (e) { console.error("Warrior: damage.js failed to start", e); }

/* ===================================== FILE: weapons2.js ===================================== */
try {
/* Warrior — v4.6
   1. Food and drinks cost more coins.
   2. Weapon picker (before hatching): just the weapon, no little hand squares, with much more detailed pixel art.
   3. During monster fights the Warrior always holds their chosen weapon (not a stick or an instrument).
   4. Settings no longer jumps to the top when you tap something. Screens that SHOULD change
      (like "Summon one now" taking you Home) still do.
   Loads after ui.js and sprite.js (anywhere after the core files). */
(function () {
  'use strict';
  if (!window.W) return;

  /* ---------- 1. prices ---------- */
  const PRICE = {
    bread: 2, apple: 2, cheese: 3, mushroom: 3, drumstick: 5, fish: 5, stew: 7, cake: 8,
    water: 1, milk: 2, juice: 3, cocoa: 4, tea: 4, mana: 8
  };
  [W.FOODS, W.DRINKS].forEach(list => (list || []).forEach(f => {
    f.cost = PRICE[f.id] != null ? PRICE[f.id] : Math.max(2, Math.round((f.cost || 0) * 3 + 2));
  }));

  /* ---------- 2. detailed weapon art ---------- */
  const OUT = '#1a1222';
  function art(id) {
    /* 64x64 half-unit canvas, drawn then outlined */
    const S = 64, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
    const px = (X, Y, col) => { x.fillStyle = col; x.fillRect(Math.round(X), Math.round(Y), 1, 1); };
    const rect = (X, Y, w, h, col) => { x.fillStyle = col; x.fillRect(Math.round(X), Math.round(Y), Math.round(w), Math.round(h)); };
    /* diagonal frame: u runs from bottom-left to top-right, v is across */
    const O = [10, 54], D = [Math.SQRT1_2, -Math.SQRT1_2], N = [Math.SQRT1_2, Math.SQRT1_2];
    const at = (u, v) => [O[0] + D[0] * u + N[0] * v, O[1] + D[1] * u + N[1] * v];
    /* fill a shape given as [u, v] points */
    const poly = (pts, col) => {
      const P = pts.map(p => at(p[0], p[1])); let y0 = 1e9, y1 = -1e9; P.forEach(p => { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
      x.fillStyle = col;
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
        const yc = y + .5, xs = [];
        for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
        xs.sort((p, q) => p - q);
        for (let k = 0; k + 1 < xs.length; k += 2) { const a = Math.round(xs[k]), b = Math.round(xs[k + 1]); if (b > a) x.fillRect(a, y, b - a, 1); }
      }
    };
    const bar = (u0, u1, v0, v1, col) => poly([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], col);
    const line = (u0, v0, u1, v1, col) => { const n = Math.ceil(Math.hypot(u1 - u0, v1 - v0) * 1.5) + 1; for (let i = 0; i <= n; i++) { const p = at(u0 + (u1 - u0) * i / n, v0 + (v1 - v0) * i / n); px(p[0], p[1], col); } };
    const disc = (u, v, r, col) => { const p = at(u, v); x.fillStyle = col; for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); x.fillRect(Math.round(p[0] - w), Math.round(p[1] + dy), w * 2 + 1, 1); } };
    const gem = (u, v, r, col) => { disc(u, v, r, W.shade(col, -.35)); disc(u - .4, v - .4, r - 1, col); const p = at(u - .8, v - .8); px(p[0], p[1], '#ffffff'); };
    const grip = (u0, u1, w, a, b) => { bar(u0, u1, -w, w, a); for (let u = u0 + .5; u < u1; u += 2) line(u, -w, u + 1.2, w, b); };
    const STEEL = ['#eef3fa', '#c6d0de', '#8a96aa', '#5a6478'], GOLD = ['#fff1a8', '#ffd24a', '#d89a20', '#9a6410'], WOOD = ['#c8905a', '#9a6634', '#6e4420', '#4a2c12'];
    const blade = (u0, u1, w, tipL, col) => {          /* straight double-edged blade with fuller */
      poly([[u0, -w], [u1, -w], [u1 + tipL, 0], [u1, w], [u0, w]], col[2]);
      poly([[u0, -w], [u1, -w], [u1 + tipL, 0], [u0, 0]], col[1]);
      poly([[u0, -w], [u1, -w], [u1 + tipL * .55, -w * .45], [u0, -w + .9]], col[0]);
      line(u0 + 1, .3, u1 - 1, .3, col[3]); line(u0 + 1, -.6, u1 - 2, -.6, '#ffffff');
    };
    switch (id) {
      case 'sword': {
        blade(13, 44, 2.6, 7, STEEL);
        bar(10.5, 13, -7.5, 7.5, GOLD[2]); bar(10.5, 12, -7.5, 7.5, GOLD[1]); line(11, -7, 11, 7, GOLD[0]);
        disc(11.8, -7.6, 1.6, GOLD[2]); disc(11.8, 7.6, 1.6, GOLD[2]); gem(11.8, 0, 2.2, '#e8304a');
        grip(3.5, 10.5, 1.8, '#5a3420', '#8a5a34');
        disc(2, 0, 3, GOLD[2]); disc(1.6, -.4, 2, GOLD[1]); gem(1.8, 0, 1.4, '#3a8aff');
        break;
      }
      case 'katana': {
        const curve = u => -Math.pow((u - 14) / 34, 2) * 4;
        for (let u = 14; u < 48; u += .5) { const v = curve(u), w = 1.9 * (u > 44 ? (48 - u) / 4 : 1); bar(u, u + .7, v - w, v + w * .9, STEEL[2]); bar(u, u + .7, v - w, v, STEEL[1]); bar(u, u + .7, v - w, v - w + .8, STEEL[0]); px(...at(u, v + Math.sin(u * 1.3) * .5 + .5), '#ffffff'); }
        bar(13.4, 14.4, -2.2, 2.2, GOLD[2]);
        disc(12.4, 0, 4, '#2a2a34'); disc(12.4, 0, 3, '#4a4a5a'); disc(12.4, 0, 1.2, '#1a1a22'); px(...at(11.5, -2.5), '#8a8aa0');
        bar(1, 11, -1.9, 1.9, '#f2eee4'); for (let u = 1.5; u < 11; u += 2.2) { line(u, -1.9, u + 1.1, 1.9, '#1a1a2a'); line(u + 1.1, -1.9, u, 1.9, '#1a1a2a'); }
        bar(0, 1.2, -2, 2, GOLD[2]);
        line(4, 2, 1, 6, '#d83a4a'); line(5, 2, 3, 7, '#d83a4a'); disc(1, 7, 1, '#d83a4a');
        break;
      }
      case 'dagger': {
        const s = 8;
        blade(s + 9, s + 24, 2.2, 5, STEEL);
        poly([[s + 6.5, -5.5], [s + 9, -3.5], [s + 9, 3.5], [s + 6.5, 5.5], [s + 7.5, 0]], GOLD[2]); bar(s + 7, s + 9, -3.5, 3.5, GOLD[1]);
        disc(s + 7, -5.5, 1, GOLD[0]); disc(s + 7, 5.5, 1, GOLD[0]);
        grip(s + 1.5, s + 7, 1.6, '#3a2a4a', '#6a5a8a');
        disc(s + .6, 0, 2.2, GOLD[2]); gem(s + .6, 0, 1.2, '#3ad87a');
        break;
      }
      case 'axe': {
        bar(0, 40, -1.4, 1.4, WOOD[2]); bar(0, 40, -1.4, -.2, WOOD[1]); line(0, -1, 40, -1, WOOD[0]);
        for (const u of [6, 9, 12]) bar(u, u + 1, -1.6, 1.6, '#3a2414');
        bar(0, 2, -1.8, 1.8, STEEL[2]);
        poly([[28, 1.4], [27, 5], [24, 12], [30, 14.5], [37, 14], [42, 11], [38, 5], [36, 1.4]], STEEL[2]);
        poly([[28, 1.4], [27, 5], [24, 12], [30, 14.5], [33, 6], [33, 1.4]], STEEL[1]);
        line(24.5, 12, 30, 14.2, STEEL[0]); line(30, 14.2, 37, 13.8, STEEL[0]); line(37, 13.8, 41.5, 11, STEEL[0]);
        poly([[29, -1.4], [35, -1.4], [33, -6], [31, -6]], STEEL[2]); poly([[29, -1.4], [32, -1.4], [31.5, -6], [31, -6]], STEEL[1]);
        bar(27.5, 36.5, -1.8, 1.8, '#4a4a5a'); disc(30, 0, .8, GOLD[1]); disc(34, 0, .8, GOLD[1]);
        break;
      }
      case 'hammer': {
        bar(0, 36, -1.4, 1.4, WOOD[2]); bar(0, 36, -1.4, -.2, WOOD[1]); line(0, -1, 36, -1, WOOD[0]);
        grip(1, 10, 1.7, '#5a3420', '#8a5a34'); disc(.6, 0, 2, GOLD[2]);
        bar(32, 44, -9, 9, STEEL[2]); bar(32, 44, -9, 0, STEEL[1]); bar(32, 33.5, -9, 9, STEEL[3]); bar(42.5, 44, -9, 9, STEEL[0]);
        bar(31, 45, -9.5, -7, GOLD[2]); bar(31, 45, 7, 9.5, GOLD[2]); bar(31, 45, -9.5, -8.6, GOLD[1]); bar(31, 45, 7, 7.9, GOLD[1]);
        for (const u of [35, 41]) for (const v of [-4, 3]) { disc(u, v, .9, STEEL[3]); px(...at(u - .3, v - .3), '#ffffff'); }
        gem(38, 0, 2, '#e8304a');
        break;
      }
      case 'spear': {
        bar(-4, 40, -1.1, 1.1, WOOD[2]); bar(-4, 40, -1.1, -.1, WOOD[1]); line(-4, -.8, 40, -.8, WOOD[0]);
        for (const u of [10, 16]) bar(u, u + 3, -1.4, 1.4, '#5a3420');
        bar(-5, -3, -1.5, 1.5, STEEL[3]);
        poly([[40, -2.2], [44, -4.5], [52, -2], [56, 0], [52, 2], [44, 4.5], [40, 2.2]], STEEL[2]);
        poly([[40, -2.2], [44, -4.5], [52, -2], [56, 0], [40, 0]], STEEL[1]); line(42, -3.5, 53, -1.2, STEEL[0]); line(41, 0, 54, 0, STEEL[3]);
        bar(37, 40.5, -2.2, 2.2, GOLD[2]); bar(37, 40.5, -2.2, -1, GOLD[1]); line(38.7, -2.2, 38.7, 2.2, GOLD[3]);
        for (let i = 0; i < 6; i++) line(37, (i - 2.5) * .6, 32 - (i % 3), (i - 2.5) * 1.4 + 2, i % 2 ? '#ff4a5a' : '#c8203a');
        break;
      }
      case 'mace': {
        bar(0, 34, -1.6, 1.6, STEEL[3]); bar(0, 34, -1.6, -.2, STEEL[2]); line(0, -1.2, 34, -1.2, STEEL[1]);
        grip(2, 13, 2, '#5a3420', '#8a5a34'); disc(1, 0, 2.2, GOLD[2]); disc(.6, -.4, 1.2, GOLD[1]);
        bar(32, 35, -2.6, 2.6, GOLD[2]);
        for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, cu = 41 + Math.cos(a) * 6, cv = Math.sin(a) * 6, tu = 41 + Math.cos(a) * 10.5, tv = Math.sin(a) * 10.5; poly([[cu - Math.sin(a) * 2, cv + Math.cos(a) * 2], [tu, tv], [cu + Math.sin(a) * 2, cv - Math.cos(a) * 2]], STEEL[2]); line(cu, cv, tu, tv, STEEL[0]); }
        disc(41, 0, 7, STEEL[2]); disc(40, -1, 5.5, STEEL[1]); disc(39, -2, 2.5, STEEL[0]); px(...at(38.5, -2.5), '#ffffff');
        gem(41, 0, 1.6, '#b46bff');
        break;
      }
      case 'bow': {
        /* the bow stands upright across the frame */
        const cx = 26, top = 6, bot = 58, bend = 13;
        const bx = t => cx + Math.sin(t * Math.PI) * bend * (1 - Math.abs(t - .5) * .4);
        for (let y = top; y <= bot; y++) { const t = (y - top) / (bot - top), X = bx(t), w = t > .42 && t < .58 ? 3 : 2.2; rect(X - w / 2, y, w + .5, 1, WOOD[2]); rect(X - w / 2, y, 1, 1, WOOD[0]); rect(X + w / 2 - .5, y, 1, 1, WOOD[3]); }
        rect(bx(.5) - 2, 28, 4.5, 8, '#5a3420'); for (let y = 28; y < 36; y += 2) rect(bx(.5) - 2, y, 4.5, 1, '#8a5a34');
        for (const [t, s] of [[0, 1], [1, -1]]) { const y = t ? bot : top; rect(bx(t) - 1.5, y - (s > 0 ? 0 : 2), 3, 3, GOLD[2]); rect(bx(t) - 1, y - (s > 0 ? 0 : 2), 1, 1, GOLD[0]); }
        for (let y = top + 1; y < bot; y++) rect(cx + 1, y, 1, 1, '#f4ecd8');
        /* nocked arrow */
        rect(10, 31, 38, 1, WOOD[1]); rect(10, 32, 38, .6, WOOD[3]);
        x.fillStyle = STEEL[1]; x.beginPath(); x.moveTo(48, 28.5); x.lineTo(55, 31.5); x.lineTo(48, 34.5); x.closePath(); x.fill(); rect(48, 30, 4, 1, STEEL[0]);
        for (let i = 0; i < 5; i++) { rect(10 + i, 28 + i * .4, 1, 3 - i * .3, '#e8403a'); rect(10 + i, 32, 1, 3 - i * .3, '#ffffff'); }
        break;
      }
      case 'staff': {
        for (let u = 0; u < 40; u += .5) { const v = Math.sin(u * .35) * .9; bar(u, u + .6, v - 1.6, v + 1.6, WOOD[2]); bar(u, u + .6, v - 1.6, v - .4, WOOD[1]); if (Math.floor(u * 2) % 9 === 0) bar(u, u + .6, v - 1.6, v + 1.6, WOOD[3]); }
        for (const u of [14, 20]) bar(u, u + 2.5, -2.2, 2.2, GOLD[2]);
        line(16, 2, 13, 6, '#3a9a48'); disc(12.5, 6.5, 1.2, '#5cc060');
        bar(-1, 1, -2, 2, GOLD[2]);
        for (const s of [-1, 1]) { line(38, s * 1.5, 44, s * 6, WOOD[2]); line(44, s * 6, 49, s * 4, WOOD[2]); line(38.5, s * 1, 44, s * 5.2, WOOD[1]); }
        disc(46, 0, 6.5, '#2a5aff'); disc(46, 0, 5.5, '#4a8aff'); disc(45, -1, 3.5, '#8ac8ff'); disc(44, -2, 1.5, '#e0f4ff'); px(...at(43.5, -2.5), '#ffffff');
        for (const [u, v] of [[52, -7], [40, -8], [53, 6]]) { const p = at(u, v); rect(p[0], p[1] - 2, 1, 5, '#bfe8ff'); rect(p[0] - 2, p[1], 5, 1, '#bfe8ff'); px(p[0], p[1], '#ffffff'); }
        break;
      }
      default: blade(13, 44, 2.6, 7, STEEL);
    }
    /* outline pass */
    const img = x.getImageData(0, 0, S, S), d = img.data, a = i => d[i * 4 + 3];
    const add = [];
    for (let y = 0; y < S; y++) for (let X = 0; X < S; X++) { const i = y * S + X; if (a(i) > 40) continue; if ((X > 0 && a(i - 1) > 40) || (X < S - 1 && a(i + 1) > 40) || (y > 0 && a(i - S) > 40) || (y < S - 1 && a(i + S) > 40)) add.push(i); }
    add.forEach(i => { d[i * 4] = 26; d[i * 4 + 1] = 18; d[i * 4 + 2] = 34; d[i * 4 + 3] = 255; });
    x.putImageData(img, 0, 0);
    return c;
  }
  const CACHE = {};
  W.weaponArt = id => CACHE[id] || (CACHE[id] = art(id));
  W.weaponIcon = function (canvas, id) {
    const sz = W.fitBitmap ? W.fitBitmap(canvas) : [canvas.width, canvas.height], cw = sz[0], ch = sz[1];
    const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, cw, ch); ctx.imageSmoothingEnabled = false;
    const src = W.weaponArt(id), s = Math.max(1, Math.floor(Math.min(cw, ch) * .92 / 64)), w = 64 * s;
    ctx.drawImage(src, Math.round((cw - w) / 2), Math.round((ch - w) / 2), w, w);
  };
  /* no backgrounds/boxes behind the picker icons either */
  const st = document.createElement('style');
  st.textContent = '.wcard canvas{background:none!important;box-shadow:none!important;border:0!important}';
  document.head.appendChild(st);

  /* ---------- 3. hold the chosen weapon while fighting ---------- */
  const WEAPON_GAMES = ['draw', 'duel', 'splat'];
  if (W.MG && W.MG.open && !W.MG.open._tracked) { const op0 = W.MG.open; W.MG.open = function (id) { W._mgId = id; return op0.apply(this, arguments); }; W.MG.open._tracked = true; }
  const fighting = () => { const e = W.Enemies && W.Enemies.cur, G = W.G; return !!(e && G && !G.sleeping && !G.ko && (e.state === 'fight' || (e.state === 'standoff' && e.brave) || (e.state === 'enter' && false))); };
  let inFight = false;
  const pw0 = W.paintWeapon;
  if (pw0) W.paintWeapon = function (R, tools, id, hx, hy, ang, Lb, tier, pal, t, stick) {
    if (inFight) { stick = false; Lb = Math.max(Lb, 9); tier = Math.max(tier, 1); }
    return pw0.call(this, R, tools, id, hx, hy, ang, Lb, tier, pal, t, stick);
  };
  const dw0 = W.drawWarrior;
  if (dw0) W.drawWarrior = function (ctx, dna, o) {
    /* v5.0: also while training / swinging at home, and in mini-games that use a weapon (Quick Draw, Dummy Duel, Slime Splat) */
    const G = W.G, A = W.Anim, mg = document.querySelector('#overlay-root .mg-screen');
    const home = !mg && A && o && o.pose === A.pose && (fighting() || ['train', 'swing'].includes(A.act));
    const game = !!(mg && G && dna === G.dna && WEAPON_GAMES.includes(W._mgId) && o.pose && o.pose.weapon !== false);
    const fight = o && !o.lying && !(o.pose && o.pose.instrument && !home) && (home || game);
    if (!fight) return dw0.apply(this, arguments);
    const pose = Object.assign({}, o.pose); delete pose.instrument; delete pose.prop; pose.weapon = true;
    inFight = true;
    try {
      const anc = dw0.call(this, ctx, dna, Object.assign({}, o, { pose }));
      /* day 0-1 hatchlings are too small to have a hand drawn for the weapon, so draw it in front of them */
      if ((o.age || 0) < 2 && pw0 && anc) {
        const dir = o.dir || 1, hx = Math.round(o.x), hy = Math.round(o.y) - 5;
        ctx.save(); ctx.scale(2, 2);
        const R = (X, Y, w, h, c) => { if (!c || w <= 0 || h <= 0) return; ctx.fillStyle = c; const xx = dir > 0 ? hx + X : hx - X - w; ctx.fillRect(Math.round(xx * 2) / 2, Math.round((hy + Y) * 2) / 2, Math.max(.5, w), Math.max(.5, h)); };
        const fl = (x0, y0, x1, y1, c, th = .5) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2)); for (let i = 0; i <= n; i++) R(x0 + (x1 - x0) * i / n - th / 2, y0 + (y1 - y0) * i / n - th / 2, th, th, c); };
        const ell = (cx, cy, rx, ry, c) => { for (let y = -ry; y < ry; y += .5) { const w = rx * Math.sqrt(Math.max(0, 1 - ((y + .25) / ry) * ((y + .25) / ry))) * 2; if (w > 0) R(cx - w / 2, cy + y, w, .5, c); } };
        const fp = (pts, c) => { let mn = 1e9, mx = -1e9; pts.forEach(p => { mn = Math.min(mn, p[1]); mx = Math.max(mx, p[1]); }); for (let y = Math.floor(mn * 2) / 2; y <= mx; y += .5) { const yc = y + .25, xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((p, q) => p - q); for (let k = 0; k + 1 < xs.length; k += 2) R(xs[k], y, xs[k + 1] - xs[k], .5, c); } };
        const CL = dna.cls < 0 ? W.CLASS_NEUTRAL : W.CLASSES[dna.cls];
        pw0(R, { fl, fp, ell }, dna.weapon || 'sword', 5, 0, pose.wAng || 30, 7, 1, (CL || W.CLASS_NEUTRAL).p, o.t || 0, false);
        ctx.restore();
      }
      return anc;
    } finally { inFight = false; }
  };

  /* ---------- 4. Settings keeps its scroll position ---------- */
  const view = document.getElementById('v-settings');
  if (view && window.MutationObserver) {
    const scrollers = () => { const out = []; for (let el = view; el && el !== document.documentElement; el = el.parentElement) { const cs = getComputedStyle(el); if (/(auto|scroll)/.test(cs.overflowY) || el.scrollTop > 0) out.push(el); } out.push(document.scrollingElement || document.documentElement); return out; };
    let saved = null, tapAt = 0, restoring = false;
    const save = () => { if (restoring) return; saved = scrollers().map(el => [el, el.scrollTop]); };
    const restore = () => {
      if (!saved || !view.classList.contains('active') || Date.now() - tapAt > 15000) return;
      restoring = true;
      saved.forEach(([el, top]) => { if (Math.abs(el.scrollTop - top) > 1) el.scrollTop = top; });
      requestAnimationFrame(() => { saved && saved.forEach(([el, top]) => { if (Math.abs(el.scrollTop - top) > 1) el.scrollTop = top; }); restoring = false; });
    };
    /* remember where you are */
    document.addEventListener('scroll', () => { if (view.classList.contains('active')) save(); }, true);
    ['pointerdown', 'touchstart', 'change', 'focusin'].forEach(ev => view.addEventListener(ev, () => { if (view.classList.contains('active')) { tapAt = Date.now(); save(); } }, true));
    /* when Settings redraws itself after a tap, put you back where you were */
    new MutationObserver(() => restore()).observe(view, { childList: true });
    /* buttons/selects shouldn't scroll themselves into view on focus */
    view.addEventListener('focusin', e => { const t = e.target; if (t && (t.tagName === 'BUTTON' || t.tagName === 'SELECT')) { const s = saved; setTimeout(() => { if (s === saved) restore(); }, 0); } }, true);
  }
})();
} catch (e) { console.error("Warrior: weapons2.js failed to start", e); }

/* ===================================== FILE: scene6.js ===================================== */
try {
/* Warrior — v4.7 landscapes: Castaway Island, Moon Base, Alien World, Starship Bridge, Haunted Manor.
   Hand-drawn pixel art painted in code (no photos, no AI images). Loads after scene.js.
   Outdoor scenes react to weather and time of day. Indoor scenes (ship, manor) and the Moon have no rain or snow
   (no sky to fall from!), but still change with day and night. */
(function () {
  'use strict';
  if (!window.W || typeof B === 'undefined' || typeof ANIM === 'undefined') return;
  W.LANDSCAPES.push(
    { id: 'isle6', name: 'Castaway Island', icon: '🏝️', desc: 'A tiny island alone in the middle of the ocean.' },
    { id: 'moon6', name: 'Moon Base', icon: '🌕', desc: 'Craters, a lander and Earth hanging in the sky.' },
    { id: 'alien6', name: 'Alien World', icon: '🪐', desc: 'Strange plants, glowing pools and a UFO.' },
    { id: 'ship6', name: 'Starship Bridge', icon: '🚀', desc: 'Consoles, a hologram and stars rushing by.' },
    { id: 'haunt6', name: 'Haunted Manor', icon: '🏚️', desc: 'Creepy portraits, a chandelier and a ghost.' }
  );
  W.NO_WEATHER_SCENES = (W.NO_WEATHER_SCENES || []).concat(['moon6', 'ship6', 'haunt6']);
  if (typeof SKY_TWEAK !== 'undefined') { SKY_TWEAK.isle6 = ['#9fe8f0', .12]; SKY_TWEAK.alien6 = ['#c86aff', .4]; }

  const W2 = 256, H2 = 228;
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const EL = (c, cx, cy, rx, ry, col) => { c.fillStyle = col; for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry)))); if (w > 0) c.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2, 1); } };
  const DC = (c, cx, cy, r, col) => EL(c, cx, cy, r, r, col);
  const LN = (c, x0, y0, x1, y1, col, th = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) R(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, th, th, col); };
  const TRI = (c, cx, top, w, h, col) => { for (let j = 0; j < h; j++) { const ww = w * (j + 1) / h; R(c, cx - ww / 2, top + j, ww, 1, col); } };
  const SPARK = (c, x, y, s, col) => { R(c, x - s, y, s * 2 + 1, 1, col); R(c, x, y - s, 1, s * 2 + 1, col); };
  const grad = (c, y0, y1, a, b) => { for (let y = y0; y < y1; y++) R(c, 0, y, W2, 1, W.hexMix(a, b, (y - y0) / Math.max(1, y1 - y0 - 1))); };
  const dark = (E, col, k) => E.night ? W.hexMix(col, '#0a0c2a', k == null ? .45 : k) : E.dusk ? W.hexMix(col, '#5a2a4a', .18) : col;

  /* ====================== CASTAWAY ISLAND ====================== */
  B.isle6 = function (c, E, T, rnd, P) {
    const snow = E.snow, cold = E.cold || snow;
    /* the open ocean, all the way to the horizon */
    const top = 118, deep = E.wet ? '#2a4a6a' : cold ? '#3a6a8a' : '#1a7ab0', shal = E.wet ? '#4a7a98' : cold ? '#6a9ab8' : '#38b8d8';
    for (let y = top; y < H2; y++) { const f = (y - top) / (H2 - top); R(c, 0, y, W2, 1, T(W.hexMix(deep, '#0e4a78', f * .6))); }
    R(c, 0, top, W2, 1, T('#d8f4ff')); for (let i = 0; i < 160; i++) R(c, rnd() * W2, top + 2 + rnd() * 100, 2 + rnd() * 6, 1, T(rnd() < .5 ? '#5ac8e8' : '#0e5a90'));
    /* far islands + shipwreck on the horizon */
    EL(c, 30, top + 1, 14, 3, T('#3a6a4a', .5)); R(c, 28, top - 5, 1, 5, T('#5a4a3a', .5)); EL(c, 29, top - 6, 4, 2, T('#3a7a48', .5));
    EL(c, 236, top + 1, 9, 2, T('#4a7a5a', .5));
    R(c, 70, top - 2, 16, 3, T('#4a3a2a', .5)); LN(c, 74, top - 2, 70, top - 14, T('#5a4a3a', .5)); LN(c, 80, top - 2, 84, top - 10, T('#5a4a3a', .5)); R(c, 70, top - 12, 5, 4, T('#c8c0b0', .5));
    /* the island: sand bank with a wet edge and a shallow lagoon ring */
    const cx = 132, cy = 208;
    EL(c, cx, cy + 2, 112, 26, T(shal)); EL(c, cx, cy, 104, 22, T(cold ? '#8ab0c8' : '#7ad8e0'));
    EL(c, cx, cy - 1, 98, 20, T(snow ? '#dfe8f2' : '#c8a870')); EL(c, cx, cy - 3, 94, 18, T(snow ? '#f4f8ff' : '#f0d898')); EL(c, cx - 10, cy - 8, 70, 10, T(snow ? '#ffffff' : '#f8e4ac'));
    for (let i = 0; i < 260; i++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()); R(c, cx + Math.cos(a) * r * 90, cy - 3 + Math.sin(a) * r * 16, 1, 1, T(snow ? '#e0e8f2' : rnd() < .5 ? '#d8b878' : '#fff0c8')); }
    /* palm tree with coconuts */
    const px = 214, pb = 206; for (let j = 0; j < 70; j++) { const x = px - Math.pow(j / 70, 1.5) * 18; R(c, x - 2, pb - j, 5, 1, T(j % 5 < 2 ? '#8a5a30' : '#6e4624')); R(c, x - 2, pb - j, 1, 1, T('#b07a44')); }
    P.palm = [px - 18, pb - 70];
    DC(c, px - 16, pb - 66, 3, T('#6a4a22')); DC(c, px - 21, pb - 64, 3, T('#7a5428')); DC(c, px - 18, pb - 62, 3, T('#5a3c1a'));
    /* sandcastle, bottle, SOS in rocks, driftwood, starfish, shells */
    const sx = 58, sy = 214; const sand = T(snow ? '#e8eef6' : '#e0c080'), sandD = T(snow ? '#c8d4e2' : '#b89858');
    R(c, sx - 12, sy - 8, 24, 8, sand); R(c, sx - 12, sy - 1, 24, 1, sandD); for (const k of [-12, -4, 4]) R(c, sx + k, sy - 14, 8, 6, sand); for (const k of [-12, -8, -4, 0, 4, 8]) R(c, sx + k, sy - 16, 2, 2, sand);
    R(c, sx - 2, sy - 6, 4, 6, sandD); R(c, sx - .5, sy - 24, 1, 8, T('#7a5a3a')); R(c, sx + .5, sy - 24, 5, 3, T('#e8403a'));
    P.bottle = [96, 223];
    const GLYPH = { S: ['111', '100', '111', '001', '111'], O: ['111', '101', '101', '101', '111'] };
    [['S', 108], ['O', 124], ['S', 140]].forEach(([ch, ox]) => GLYPH[ch].forEach((row, j) => row.split('').forEach((v, i) => { if (v === '1') { EL(c, ox + i * 4, 178 + j * 2.4, 2, 1.2, T('#7a7484')); R(c, ox + i * 4 - 1, 177 + j * 2.4, 2, 1, T('#b0aaba')); } })));
    R(c, 150, 220, 28, 3, T('#9a7a5a')); R(c, 150, 220, 28, 1, T('#c8a878')); LN(c, 172, 220, 178, 215, T('#9a7a5a'), 2);
    if (!snow) { for (const [x, y] of [[44, 196], [186, 222]]) { R(c, x - 3, y, 7, 1, T('#ff7a4a')); R(c, x, y - 3, 1, 7, T('#ff7a4a')); LN(c, x - 2, y - 2, x + 2, y + 2, T('#ff7a4a')); LN(c, x - 2, y + 2, x + 2, y - 2, T('#ff7a4a')); } for (let i = 0; i < 8; i++) { const x = 40 + rnd() * 170, y = 192 + rnd() * 30; EL(c, x, y, 2, 1, T('#fff0f0')); R(c, x, y - 1, 1, 2, T('#e8b8b0')); } }
    /* little campfire pit */
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; EL(c, 178 + Math.cos(a) * 6, 200 + Math.sin(a) * 2.5, 2, 1.4, T('#7a7484')); }
    LN(c, 174, 201, 182, 199, T('#5a3a1a'), 2); LN(c, 174, 199, 182, 201, T('#6a4a22'), 2);
    P.fire = [178, 197];
  };
  ANIM.isle6 = function (c, E, t, X, P) {
    const cx = 132, cy = 208, foam = E.night ? 'rgba(200,220,255,.55)' : 'rgba(255,255,255,.85)';
    /* foam lapping around the island */
    for (let a = 0; a < 6.283; a += .09) { const w = 1 + Math.sin(t / 500 + a * 6) * 1.5; c.fillStyle = foam; c.fillRect(Math.round(cx + Math.cos(a) * (100 + w)), Math.round(cy + Math.sin(a) * (21 + w * .3)), 2, 1); }
    /* ocean sparkle */
    for (let i = 0; i < 26; i++) { const x = (i * 53 + t / 40) % W2, y = 124 + (i * 29) % 90; if (Math.abs(x - cx) < 100 && Math.abs(y - cy) < 24) continue; if (Math.sin(t / 300 + i * 2) > .5) R(c, x, y, 3, 1, E.night ? '#8ab0e0' : '#e8fbff'); }
    /* shark fin cruising the open ocean (v5.5: stays out in the water, never crosses the sand) */
    { const sp = t / 26000, fx = 128 + Math.sin(sp * 6.283) * 112, fy = 146 + Math.sin(sp * 6.283 * 2) * 7, d = Math.cos(sp * 6.283) >= 0 ? 1 : -1;
      const ex = (fx - cx) / 116, ey = (fy - cy) / 30;
      if (ex * ex + ey * ey > 1 && fy < 172) {
        const fin = E.night ? '#3a4a5a' : '#5a6a7a', finL = E.night ? '#5a6a7a' : '#8a9aaa';
        for (let j = 0; j < 7; j++) { const w = Math.max(1, 6 - j * .8); R(c, d > 0 ? fx + (6 - w) : fx, fy - j, w, 1, j > 4 ? finL : fin); }
        R(c, fx - 4 * d - (d < 0 ? -2 : 0), fy + 1, 13, 1, foam); R(c, fx - 9 * d, fy + 1, 3, 1, 'rgba(255,255,255,.4)');
      } }
    /* message in a bottle bobbing */
    if (P.bottle) { const [bx, by] = P.bottle, b = Math.sin(t / 600) * 1.2; R(c, bx - 5, by + b, 9, 3, '#3a8a5a'); R(c, bx - 5, by + b, 9, 1, '#6ac08a'); R(c, bx + 4, by + .5 + b, 3, 2, '#3a8a5a'); R(c, bx + 6, by + .5 + b, 1, 2, '#a8803e'); R(c, bx - 3, by + 1 + b, 4, 1, '#f4ecd8'); }
    /* palm fronds sway */
    if (P.palm) { const [x, y] = P.palm, sw = Math.sin(t / 700) * (E.kind === 'storm' ? 3 : 1.2); for (let f = 0; f < 7; f++) { const ang = -2.9 + f * .9, len = 22 + (f % 2) * 5; for (let k = 0; k < len; k++) { const xx = x + Math.cos(ang) * k + sw * k / len, yy = y + Math.sin(ang) * k * .45 + (k * k) / (len * 1.3); R(c, xx, yy, 2, 2, E.night ? '#1e4a2a' : E.snow ? (k % 3 ? '#3a8a48' : '#f6faff') : k % 4 ? '#3a9a48' : '#6ad070'); } } }
    /* campfire */
    if (P.fire && !E.wet) { const [x, y] = P.fire, f = Math.floor(t / 90) % 3; R(c, x - 3, y - 4 + f * .5, 6, 5, '#ff6a2a'); R(c, x - 2, y - 7 + f, 4, 5, '#ffb030'); R(c, x - 1, y - 9 + f, 2, 4, '#fff4a0'); if (E.night || E.dusk) { c.globalAlpha = .18; DC(c, x, y - 3, 18, '#ffb050'); c.globalAlpha = 1; } for (let i = 0; i < 3; i++) { const ph = ((t / 1400) + i / 3) % 1; c.globalAlpha = (1 - ph) * .5; DC(c, x + ph * 6, y - 10 - ph * 26, 1 + ph * 3, '#c8c8d0'); c.globalAlpha = 1; } }
    /* seagulls */
    if (!E.night && !E.wet) for (let i = 0; i < 3; i++) { const x = ((t / 38 + i * 95) % 300) - 20, y = 30 + i * 13 + Math.sin(t / 500 + i) * 4, f = Math.floor(t / 210 + i) % 2; R(c, x - 3, y - f, 3, 1, '#f4f4f4'); R(c, x, y, 1, 1, '#f4f4f4'); R(c, x + 1, y - f, 3, 1, '#f4f4f4'); }
    /* a dolphin leaps now and then */
    const dp = (t % 16000) / 16000; if (dp < .12 && !E.wet) { const k = dp / .12, x = 20 + k * 40, y = 150 - Math.sin(k * Math.PI) * 16; EL(c, x, y, 5, 2, '#6a8aa8'); R(c, x + 4, y - 2, 2, 1, '#6a8aa8'); R(c, x - 6, y - 1, 2, 3, '#6a8aa8'); R(c, x + 1, y - 1, 1, 1, '#1a1a2a'); }
  };

  /* ====================== MOON BASE ====================== */
  B.moon6 = function (c, E, T, rnd, P) {
    grad(c, 0, 140, '#02020c', '#0a0e2a');
    P.stars = []; for (let i = 0; i < 150; i++) { const s = [rnd() * W2, rnd() * 136, rnd()]; P.stars.push(s); R(c, s[0], s[1], 1, 1, s[2] < .15 ? '#ffe8b0' : s[2] < .3 ? '#b8d0ff' : '#ffffff'); }
    for (let i = 0; i < 60; i++) { const x = 140 + i * 2 + Math.sin(i) * 6, y = 10 + i * 1.4 + rnd() * 6; c.globalAlpha = .08; R(c, x, y, 3, 2, '#c8b0ff'); c.globalAlpha = 1; }   /* faint milky way */
    /* Earth */
    const ex = 52, ey = 42; DC(c, ex, ey, 17, '#1a3a8a'); DC(c, ex - 1, ey - 1, 16, '#2a6ad8');
    [[ex - 6, ey - 6, 6, 4], [ex + 5, ey + 2, 5, 6], [ex - 4, ey + 8, 4, 3], [ex + 8, ey - 8, 3, 2]].forEach(l => EL(c, l[0], l[1], l[2], l[3], '#3aa858'));
    for (let k = 0; k < 6; k++) EL(c, ex - 10 + k * 4, ey - 12 + (k * 7) % 22, 4, 1, '#ffffff');
    for (let dy = -17; dy <= 17; dy++) { const w = Math.round(Math.sqrt(289 - dy * dy)); c.globalAlpha = .55; R(c, ex + w * .35, ey + dy, w * .65, 1, '#02040e'); c.globalAlpha = 1; }
    c.globalAlpha = .25; DC(c, ex, ey, 20, '#6ab8ff'); c.globalAlpha = 1; DC(c, ex - 1, ey - 1, 16, 'rgba(0,0,0,0)');
    P.earth = [ex, ey];
    /* far mountains */
    for (let x = 0; x < W2; x++) { const h = 18 + 10 * Math.sin(x * .03 + 1) + 6 * Math.sin(x * .09) + 3 * Math.sin(x * .27); R(c, x, 140 - h, 1, h + 2, '#5a5a6a'); R(c, x, 140 - h, 1, 1, '#9a9aaa'); if (x % 7 === 0) R(c, x, 140 - h + 4, 1, h - 4, '#4a4a5a'); }
    /* lunar ground */
    for (let y = 138; y < H2; y++) { const f = (y - 138) / 90; R(c, 0, y, W2, 1, W.hexMix('#8a8a96', '#6a6a78', f)); }
    for (let i = 0; i < 400; i++) R(c, rnd() * W2, 140 + rnd() * 88, 1, 1, rnd() < .5 ? '#a8a8b4' : '#5a5a66');
    const crater = (x, y, r) => { EL(c, x, y, r, r * .35, '#5a5a66'); EL(c, x + r * .1, y + r * .06, r * .85, r * .26, '#4a4a56'); EL(c, x, y - r * .32, r, 1, '#b8b8c4'); EL(c, x + r * .2, y + r * .2, r * .6, r * .1, '#6a6a76'); };
    [[30, 160, 14], [96, 150, 9], [200, 158, 18], [140, 176, 7], [50, 214, 20], [230, 216, 12], [170, 222, 8]].forEach(k => crater(k[0], k[1], k[2]));
    /* lunar lander */
    const lx = 190, lb = 196;
    for (const s of [-1, 1]) { LN(c, lx + s * 8, lb - 16, lx + s * 18, lb, '#c8c8d0', 1); R(c, lx + s * 18 - 3, lb, 6, 2, '#a8a8b0'); }
    R(c, lx - 12, lb - 22, 24, 10, '#d8a830'); for (let k = 0; k < 24; k += 3) R(c, lx - 12 + k, lb - 22, 1, 10, '#f0c848'); R(c, lx - 12, lb - 13, 24, 1, '#9a7020');
    R(c, lx - 9, lb - 36, 18, 14, '#d8d8e0'); R(c, lx - 9, lb - 36, 18, 2, '#f4f4f8'); R(c, lx + 6, lb - 36, 3, 14, '#a8a8b4');
    R(c, lx - 5, lb - 32, 6, 5, '#1a2a4a'); R(c, lx - 4, lb - 31, 2, 1, '#6a9aff'); R(c, lx - 2, lb - 44, 1, 8, '#c8c8d0'); DC(c, lx - 2, lb - 45, 2, '#e8e8f0');
    TRI(c, lx, lb - 12, 10, 6, '#6a6a76');
    P.lander = [lx, lb];
    /* flag */
    R(c, 62, 166, 1, 30, '#d8d8e0'); R(c, 63, 166, 18, 11, '#2a4aa8'); R(c, 63, 166, 18, 2, '#e83a4a'); R(c, 63, 175, 18, 2, '#e83a4a');
    R(c, 70, 168, 1, 6, '#ffd84a'); R(c, 68, 170, 5, 1, '#ffd84a'); R(c, 69, 173, 3, 1, '#ffd84a');
    /* rover */
    const rx = 120, ry = 214;
    R(c, rx - 16, ry - 10, 32, 6, '#c8c8d0'); R(c, rx - 16, ry - 10, 32, 1, '#e8e8f0'); R(c, rx - 10, ry - 16, 14, 6, '#d8a830'); R(c, rx - 8, ry - 15, 4, 3, '#1a2a4a');
    for (const w of [-12, 0, 12]) { DC(c, rx + w, ry - 3, 4, '#3a3a44'); DC(c, rx + w, ry - 3, 2, '#7a7a86'); }
    LN(c, rx + 10, ry - 10, rx + 14, ry - 22, '#a8a8b0'); P.dish = [rx + 14, ry - 23];
    /* footprints */
    for (let k = 0; k < 10; k++) EL(c, 70 + k * 10, 200 + (k % 2) * 4 + k * .8, 2, 1, '#6a6a76');
  };
  ANIM.moon6 = function (c, E, t, X, P) {
    (P.stars || []).forEach((s, i) => { if (Math.sin(t / 400 + i * 1.7) > .85) { R(c, s[0] - 1, s[1], 3, 1, '#ffffff'); R(c, s[0], s[1] - 1, 1, 3, '#ffffff'); } });
    /* shooting star */
    const ph = (t % 7000) / 7000; if (ph < .1) { const k = ph / .1, x = 230 - k * 120, y = 14 + k * 40; for (let j = 0; j < 14; j++) { c.globalAlpha = 1 - j / 14; R(c, x + j * 2, y - j * .7, 2, 1, '#ffffff'); } c.globalAlpha = 1; }
    /* satellite crossing */
    const sx = ((t / 60) % 320) - 30, sy = 70 + Math.sin(t / 4000) * 6; R(c, sx - 1, sy - 1, 3, 3, '#d8d8e0'); R(c, sx - 7, sy, 5, 1, '#3a6ad8'); R(c, sx + 3, sy, 5, 1, '#3a6ad8'); if (Math.floor(t / 400) % 2) R(c, sx, sy - 2, 1, 1, '#ff4a4a');
    /* earth glow pulse + clouds drifting */
    if (P.earth) { const [ex, ey] = P.earth; for (let k = 0; k < 3; k++) { const x = ex - 14 + ((t / 400 + k * 11) % 26); c.globalAlpha = .7; R(c, x, ey - 6 + k * 6, 4, 1, '#ffffff'); c.globalAlpha = 1; } }
    /* lander lights */
    if (P.lander) { const [lx, lb] = P.lander; R(c, lx - 13, lb - 23, 2, 2, Math.floor(t / 500) % 2 ? '#ff4a4a' : '#5a1a1a'); R(c, lx + 11, lb - 23, 2, 2, Math.floor(t / 500 + 1) % 2 ? '#4aff7a' : '#1a5a2a'); }
    /* rover dish turning */
    if (P.dish) { const [dx, dy] = P.dish, w = Math.round(3 + Math.sin(t / 700) * 2.5); R(c, dx - w, dy - 2, w * 2 + 1, 3, '#e8e8f0'); R(c, dx, dy - 4, 1, 2, '#a8a8b0'); }
    /* drifting dust */
    for (let i = 0; i < 8; i++) { const ph2 = ((t / 9000) + i / 8) % 1; c.globalAlpha = Math.sin(ph2 * Math.PI) * .5; R(c, (i * 37 + ph2 * 40) % W2, 210 - ph2 * 30, 1, 1, '#d8d8e0'); c.globalAlpha = 1; }
  };

  /* ====================== ALIEN WORLD ====================== */
  B.alien6 = function (c, E, T, rnd, P) {
    const sky0 = E.night ? '#08021a' : E.dusk ? '#4a1a5a' : '#2ad8c8', sky1 = E.night ? '#2a0a3a' : E.dusk ? '#e86a8a' : '#c86aff';
    grad(c, 0, 140, sky0, sky1);
    if (E.night) for (let i = 0; i < 90; i++) R(c, rnd() * W2, rnd() * 120, 1, 1, rnd() < .3 ? '#ffb0f0' : '#ffffff');
    /* ringed gas giant + two moons */
    const gx = 190, gy = 46; EL(c, gx, gy, 34, 6, T('#e8c890', .2));
    DC(c, gx, gy, 24, T('#d8804a', .2)); for (let k = -20; k <= 20; k += 5) { const w = Math.sqrt(576 - k * k); R(c, gx - w, gy + k, w * 2, 2, T(k % 10 ? '#e89a5a' : '#b85a3a', .2)); }
    for (let dy = -24; dy <= 24; dy++) { const w = Math.sqrt(576 - dy * dy); c.globalAlpha = .35; R(c, gx + w * .3, gy + dy, w * .7, 1, '#2a0a3a'); c.globalAlpha = 1; }
    EL(c, gx, gy + 2, 34, 4, T('#f4dca8', .2)); EL(c, gx, gy + 2, 26, 2, T('#d8804a', .2)); R(c, gx - 24, gy, 48, 2, T('#d8804a', .2));
    DC(c, 50, 30, 7, T('#e8f0ff', .2)); DC(c, 48, 28, 5, T('#ffffff', .2)); DC(c, 92, 52, 4, T('#a8ffd8', .2));
    /* jagged crystal mountains */
    for (let x = 0; x < W2; x++) { const h = 22 + 14 * Math.abs(Math.sin(x * .05)) + 8 * Math.abs(Math.sin(x * .13 + 2)); R(c, x, 140 - h, 1, h + 2, T('#4a2a7a', .3)); if (x % 9 < 2) R(c, x, 140 - h, 1, h * .5, T('#7a4ab8', .3)); }
    /* ground */
    for (let y = 136; y < H2; y++) { const f = (y - 136) / 92; R(c, 0, y, W2, 1, T(W.hexMix(E.snow ? '#d8e0f8' : '#3a9a8a', E.snow ? '#b8c8e8' : '#1a5a5a', f))); }
    for (let i = 0; i < 300; i++) R(c, rnd() * W2, 138 + rnd() * 90, 1, 1, T(rnd() < .5 ? '#5ad8b8' : '#1a4a4a'));
    /* glowing pool */
    P.pool = [72, 214]; EL(c, 72, 214, 28, 7, T('#1a3a3a')); EL(c, 72, 213, 25, 5.5, '#4affc8'); EL(c, 66, 212, 14, 2, '#c8fff0');
    /* alien plants: spiral stalks with glowing bulbs */
    const stalk = (x, yb, h, col, bulb) => { for (let j = 0; j < h; j++) { const xx = x + Math.sin(j * .18) * 3; R(c, xx, yb - j, 2, 1, T(col)); } DC(c, x + Math.sin(h * .18) * 3 + 1, yb - h - 3, 4, bulb); DC(c, x + Math.sin(h * .18) * 3, yb - h - 4, 2, '#ffffff'); };
    P.bulbs = [];
    [[20, 200, 46, '#2a8a5a', '#ff6ad8'], [36, 196, 30, '#3a9a6a', '#ffd84a'], [228, 204, 52, '#2a8a5a', '#6ad8ff'], [244, 196, 34, '#3a7a5a', '#ff6ad8'], [150, 160, 22, '#3a9a6a', '#ffd84a']].forEach(s => { stalk(s[0], s[1], s[2], s[3], s[4]); P.bulbs.push([s[0] + Math.sin(s[2] * .18) * 3 + 1, s[1] - s[2] - 3, s[4]]); });
    /* giant crystals */
    const crys = (x, yb, h, w, col) => { for (let j = 0; j < h; j++) { const ww = w * (j < h * .2 ? j / (h * .2) : 1); R(c, x - ww / 2, yb - h + j, ww, 1, col); R(c, x - ww / 2, yb - h + j, Math.max(1, ww * .3), 1, W.shade(col, .4)); } };
    crys(176, 214, 30, 8, '#ff6ad8'); crys(186, 214, 20, 6, '#c86aff'); crys(168, 214, 14, 5, '#ff9ae8');
    P.crys = [178, 196];
    /* tentacle plant + spotted mushrooms */
    for (let k = 0; k < 5; k++) for (let j = 0; j < 18; j++) R(c, 110 + k * 4 + Math.sin(j * .4 + k) * 2, 222 - j, 2, 1, T(j > 14 ? '#ff8ac8' : '#c84a8a'));
    for (const [x, y, s] of [[136, 224, 6], [146, 226, 4], [208, 222, 5]]) { R(c, x - 1, y - s, 3, s, T('#e8d8f8')); EL(c, x, y - s, s + 2, s * .6, T('#6a4aff')); R(c, x - 2, y - s - 1, 2, 1, '#ffffff'); R(c, x + 2, y - s, 1, 1, '#ffffff'); }
    if (E.snow) for (let i = 0; i < 12; i++) EL(c, 20 + rnd() * 216, 180 + rnd() * 40, 8, 1.6, '#f6faff');
  };
  ANIM.alien6 = function (c, E, t, X, P) {
    /* glowing pool ripples */
    if (P.pool) { const [x, y] = P.pool; for (let i = 0; i < 3; i++) { const ph = ((t / 1600) + i / 3) % 1; c.globalAlpha = (1 - ph) * .7; EL(c, x + (i - 1) * 8, y, 2 + ph * 10, 1 + ph * 2.5, '#c8fff0'); c.globalAlpha = 1; } c.globalAlpha = .12 + .05 * Math.sin(t / 500); DC(c, x, y - 4, 30, '#4affc8'); c.globalAlpha = 1; }
    (P.bulbs || []).forEach((b, i) => { c.globalAlpha = .2 + .15 * Math.sin(t / 400 + i * 2); DC(c, b[0], b[1], 9, b[2]); c.globalAlpha = 1; });
    if (P.crys) { c.globalAlpha = .14 + .06 * Math.sin(t / 700); DC(c, P.crys[0], P.crys[1], 18, '#ff6ad8'); c.globalAlpha = 1; }
    /* UFO with tractor beam */
    const ux = 128 + Math.sin(t / 3000) * 70, uy = 70 + Math.sin(t / 900) * 4, beam = Math.floor(t / 6000) % 3 === 0;
    if (beam) { c.globalAlpha = .18 + .06 * Math.sin(t / 120); for (let j = 0; j < 130; j++) R(c, ux - 6 - j * .18, uy + 6 + j, 12 + j * .36, 1, '#a8ffe8'); c.globalAlpha = 1; }
    EL(c, ux, uy + 2, 18, 4, '#9aa4b8'); EL(c, ux, uy + 1, 16, 2.5, '#c8d0e0'); EL(c, ux, uy - 3, 8, 5, '#6ad8ff'); EL(c, ux - 2, uy - 5, 3, 2, '#e8fbff');
    for (let k = 0; k < 5; k++) R(c, ux - 12 + k * 6, uy + 3, 2, 1, Math.floor(t / 150 + k) % 3 === 0 ? '#ffd84a' : '#ff4a8a');
    /* floating jelly creatures */
    for (let i = 0; i < 3; i++) { const x = (i * 90 + t / 60) % 290 - 20, y = 96 + i * 12 + Math.sin(t / 800 + i * 2) * 6; c.globalAlpha = .8; EL(c, x, y, 5, 4, ['#ff9ae8', '#9ae8ff', '#e8ff9a'][i]); R(c, x - 2, y - 2, 2, 1, '#ffffff'); for (let k = -3; k <= 3; k += 2) R(c, x + k, y + 4 + Math.sin(t / 200 + k) * 1.5, 1, 4, ['#ff9ae8', '#9ae8ff', '#e8ff9a'][i]); c.globalAlpha = 1; }
    /* drifting spores */
    for (let i = 0; i < 20; i++) { const ph = ((t / 8000) + i / 20) % 1; c.globalAlpha = Math.sin(ph * Math.PI) * .8; R(c, (i * 47 + Math.sin(t / 1000 + i) * 10) % W2, 220 - ph * 150, 1, 1, ['#ff9ae8', '#c8fff0', '#ffe48a'][i % 3]); c.globalAlpha = 1; }
  };

  /* ====================== STARSHIP BRIDGE ====================== */
  B.ship6 = function (c, E, T, rnd, P) {
    const night = E.night, wall = night ? '#2a2236' : '#5a6478', wallD = night ? '#1a1424' : '#3a4256', wallL = night ? '#3a3448' : '#7a8498', trim = night ? '#8a2a3a' : '#2ac8e8';
    R(c, 0, 0, W2, H2, wall);
    /* hull panels with rivets */
    for (let y = 0; y < 170; y += 22) for (let x = (y / 22) % 2 ? -16 : 0; x < W2; x += 32) { R(c, x, y, 31, 21, wallL); R(c, x + 1, y + 1, 30, 19, wall); R(c, x + 1, y + 19, 30, 1, wallD); for (const [a, b] of [[3, 3], [27, 3], [3, 17], [27, 17]]) R(c, x + a, y + b, 1, 1, wallD); }
    /* ceiling + light strips */
    R(c, 0, 0, W2, 10, wallD); for (let x = 8; x < W2; x += 40) R(c, x, 8, 24, 2, night ? '#ff5a6a' : '#e8fbff');
    /* the big viewport */
    const vx = 40, vy = 20, vw = 176, vh = 88; P.view = [vx, vy, vw, vh];
    R(c, vx - 6, vy - 6, vw + 12, vh + 12, wallD); R(c, vx - 4, vy - 4, vw + 8, vh + 8, '#8a94a8'); R(c, vx, vy, vw, vh, '#02030e');
    for (let i = 0; i < 70; i++) R(c, vx + rnd() * vw, vy + rnd() * vh, 1, 1, rnd() < .3 ? '#b8d0ff' : '#ffffff');
    DC(c, vx + 140, vy + 66, 20, '#3a7ad8'); DC(c, vx + 138, vy + 64, 18, '#5a9aff'); EL(c, vx + 134, vy + 58, 7, 3, '#ffffff'); EL(c, vx + 145, vy + 70, 6, 2, '#ffffff');
    R(c, vx - 4, vy + vh / 2 - 1, vw + 8, 3, '#8a94a8'); R(c, vx + vw / 2 - 1, vy - 4, 3, vh + 8, '#8a94a8');
    /* floor */
    for (let y = 168; y < H2; y++) R(c, 0, y, W2, 1, W.hexMix(night ? '#1a1824' : '#3a3e4a', night ? '#0e0c16' : '#22262e', (y - 168) / 60));
    for (let x = -60; x < W2 + 60; x += 20) LN(c, 128 + (x - 128) * .4, 168, x, H2, night ? '#2a2836' : '#4a4e5a');
    for (let y = 172; y < H2; y += 9 + (y - 168) * .25) R(c, 0, y, W2, 1, night ? '#2a2836' : '#4a4e5a');
    R(c, 0, 166, W2, 3, trim); R(c, 0, 166, W2, 1, '#ffffff');
    /* consoles */
    const consl = (x, w) => {
      R(c, x, 140, w, 28, '#2a2e3a'); R(c, x, 140, w, 2, '#6a7488'); for (let k = 0; k < w; k += 2) R(c, x + k, 150, 1, 1, '#1a1e28');
      R(c, x + 3, 132, w - 6, 10, '#3a3e4a'); R(c, x + 4, 133, w - 8, 8, '#0a1a2a');
    };
    consl(6, 50); consl(200, 50);
    P.screens = [[10, 133, 42, 8], [204, 133, 42, 8]];
    P.btns = []; for (const x0 of [10, 204]) for (let k = 0; k < 10; k++) P.btns.push([x0 + 2 + k * 4, 145 + (k % 2) * 5]);
    /* captain's chair */
    const cx = 128; R(c, cx - 12, 152, 24, 14, '#8a2a3a'); R(c, cx - 12, 152, 24, 2, '#b84a5a'); R(c, cx - 10, 128, 20, 26, '#a83a4a'); R(c, cx - 10, 128, 20, 2, '#d85a6a'); R(c, cx - 16, 148, 5, 6, '#4a4e5a'); R(c, cx + 11, 148, 5, 6, '#4a4e5a'); R(c, cx - 2, 166, 4, 6, '#4a4e5a'); R(c, cx - 8, 172, 16, 2, '#4a4e5a');
    R(c, cx + 12, 146, 3, 2, '#ffd84a'); R(c, cx - 15, 146, 3, 2, '#4aff7a');
    /* hologram table */
    P.holo = [56, 196]; R(c, 44, 196, 24, 6, '#4a4e5a'); R(c, 44, 196, 24, 1, '#8a94a8'); R(c, 52, 202, 8, 14, '#3a3e4a'); EL(c, 56, 196, 12, 2, '#2ac8e8');
    /* side door */
    R(c, 226, 172, 26, 4, '#2a2e3a'); for (const y of [176]) R(c, 230, y, 18, 22, '#3a3e4a'); 
    /* pipes */
    R(c, 0, 116, 6, 50, '#7a8498'); R(c, 250, 116, 6, 50, '#7a8498'); for (let y = 120; y < 166; y += 10) { R(c, 0, y, 7, 2, '#5a6478'); R(c, 249, y, 7, 2, '#5a6478'); }
  };
  ANIM.ship6 = function (c, E, t, X, P) {
    /* stars streaking past the viewport (warp speed now and then) */
    if (P.view) {
      const [vx, vy, vw, vh] = P.view, warp = Math.floor(t / 9000) % 3 === 1, cx = vx + vw / 2, cy = vy + vh / 2;
      c.save(); c.beginPath(); c.rect(vx, vy, vw, vh); c.clip();
      for (let i = 0; i < 40; i++) {
        const a = i * 2.39996, ph = ((t / (warp ? 600 : 4000)) + i / 40) % 1, r = ph * ph * 120, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .55;
        if (warp) LN(c, x, y, x - Math.cos(a) * (6 + ph * 14), y - Math.sin(a) * (3 + ph * 7), '#c8e0ff'); else R(c, x, y, ph > .6 ? 2 : 1, 1, '#ffffff');
      }
      if (warp) { c.globalAlpha = .12; R(c, vx, vy, vw, vh, '#6a9aff'); c.globalAlpha = 1; }
      c.restore();
      R(c, vx - 4, vy + vh / 2 - 1, vw + 8, 3, '#8a94a8'); R(c, vx + vw / 2 - 1, vy - 4, 3, vh + 8, '#8a94a8');
    }
    /* console screens scroll data */
    (P.screens || []).forEach((s, i) => { for (let k = 0; k < 5; k++) { const w = 4 + ((Math.floor(t / 300) + k * 7 + i * 3) % 9) * 3; R(c, s[0] + 1, s[1] + 1 + k * 1.4, Math.min(w, s[2] - 2), 1, k % 2 ? '#2ac8e8' : '#4aff7a'); } });
    (P.btns || []).forEach((b, i) => { const on = Math.sin(t / 300 + i * 1.7) > .2; R(c, b[0], b[1], 2, 2, on ? ['#ff4a5a', '#ffd84a', '#4aff7a', '#2ac8e8'][i % 4] : '#1a1e28'); });
    /* hologram of a spinning planet */
    if (P.holo) { const [hx, hy] = P.holo, a = t / 600; c.globalAlpha = .55 + .15 * Math.sin(t / 200); for (let j = 0; j < 24; j++) R(c, hx - 7 + j * .1, hy - 24 + j, 14 - j * .2, 1, 'rgba(42,200,232,.15)'); DC(c, hx, hy - 14, 7, '#2ac8e8'); for (let k = 0; k < 3; k++) { const w = Math.abs(Math.cos(a + k)) * 7; R(c, hx - w, hy - 18 + k * 4, w * 2, 1, '#c8fbff'); } R(c, hx - .5, hy - 21, 1, 14, '#c8fbff'); c.globalAlpha = 1; }
    /* little helper drone */
    const dx = 160 + Math.sin(t / 1800) * 50, dy = 120 + Math.sin(t / 500) * 4; EL(c, dx, dy, 5, 4, '#c8ccd8'); R(c, dx - 2, dy - 1, 4, 2, '#1a2a4a'); R(c, dx - 1, dy - 1, 1, 1, Math.floor(t / 600) % 4 ? '#4aff7a' : '#1a2a4a'); R(c, dx - 6, dy - 5, 12, 1, '#8a94a8'); c.globalAlpha = .3; R(c, dx - 3, dy + 4, 6, 2 + Math.random() * 2, '#2ac8e8'); c.globalAlpha = 1;
    /* red alert pulse at night */
    if (E.night) { c.globalAlpha = .06 + .04 * Math.sin(t / 400); R(c, 0, 0, W2, H2, '#ff2a3a'); c.globalAlpha = 1; }
  };

  /* ====================== HAUNTED MANOR ====================== */
  B.haunt6 = function (c, E, T, rnd, P) {
    const paper = '#3a2a4a', paperD = '#2a1e36', paperL = '#4a3a5a';
    R(c, 0, 0, W2, H2, paper);
    for (let x = 0; x < W2; x += 12) { R(c, x, 0, 6, 150, paperD); for (let y = 6 + (x % 24 ? 10 : 0); y < 150; y += 20) { DC(c, x + 9, y, 2, paperL); R(c, x + 8, y + 3, 2, 3, paperL); } }
    /* ceiling beam + crown molding */
    R(c, 0, 0, W2, 8, '#2a1a14'); R(c, 0, 8, W2, 2, '#5a3a2a');
    /* tall window with the real sky outside (always a little stormy) */
    const wx = 100, wy = 24, ww = 56, wh = 80; P.win = [wx, wy, ww, wh];
    R(c, wx - 5, wy - 8, ww + 10, wh + 14, '#3a2418'); EL(c, wx + ww / 2, wy, ww / 2 + 5, 14, '#3a2418');
    for (let y = wy - 12; y < wy + wh; y++) R(c, wx, y, ww, 1, W.hexMix(E.night ? '#0a0a24' : '#4a5a7a', E.night ? '#1a1a3a' : '#2a3a5a', (y - wy + 12) / (wh + 12)));
    EL(c, wx + ww / 2, wy, ww / 2, 12, E.night ? '#0a0a24' : '#4a5a7a');
    DC(c, wx + 40, wy + 6, 7, E.night ? '#e8e8c8' : '#c8c8b8'); DC(c, wx + 43, wy + 4, 6, E.night ? '#0a0a24' : '#4a5a7a');
    for (let x = wx; x < wx + ww; x++) { const h = 10 + 6 * Math.sin(x * .2); R(c, x, wy + wh - h, 1, h, '#0a0a12'); }
    R(c, wx + 8, wy + wh - 24, 2, 14, '#0a0a12'); LN(c, wx + 9, wy + wh - 22, wx + 3, wy + wh - 30, '#0a0a12'); LN(c, wx + 9, wy + wh - 20, wx + 16, wy + wh - 28, '#0a0a12');
    R(c, wx + ww / 2 - 1, wy - 12, 2, wh + 12, '#3a2418'); R(c, wx, wy + wh / 2, ww, 2, '#3a2418');
    R(c, wx - 8, wy + wh + 4, ww + 16, 4, '#4a3020');
    /* torn curtains */
    for (const s of [-1, 1]) { const cx = s < 0 ? wx - 10 : wx + ww + 2; for (let y = wy - 14; y < wy + wh + 10; y++) { const w = 8 + Math.sin(y * .2) * 2; R(c, cx, y, w, 1, y % 6 < 2 ? '#5a1a2a' : '#7a2a3a'); } for (let k = 0; k < 4; k++) R(c, cx + k * 2, wy + wh + 10 + (k % 2) * 3, 1, 3, '#5a1a2a'); }
    /* portraits (eyes animated) */
    P.portraits = [];
    const portrait = (x, y, w, h, face) => {
      R(c, x - 3, y - 3, w + 6, h + 6, '#a8803e'); R(c, x - 2, y - 2, w + 4, h + 4, '#7a5a28'); R(c, x, y, w, h, '#2a1a14');
      DC(c, x + w / 2, y + h * .42, w * .28, face); R(c, x + w * .2, y + h * .68, w * .6, h * .32, '#3a2a5a'); R(c, x + w * .42, y + h * .66, w * .16, 3, face);
      R(c, x + w * .24, y + h * .15, w * .52, h * .12, '#1a1010');
      P.portraits.push([x + w / 2, y + h * .4, w * .1]);
    };
    portrait(26, 30, 26, 34, '#c8b8a0'); portrait(204, 28, 28, 38, '#b8c8b0');
    /* grandfather clock */
    const gx = 70, gy = 102; R(c, gx - 8, gy, 16, 68, '#4a2a18'); R(c, gx - 9, gy - 4, 18, 6, '#5a3420'); DC(c, gx, gy + 12, 6, '#e8e0c8'); DC(c, gx, gy + 12, 5, '#f4ecd8');
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; R(c, gx + Math.cos(a) * 4, gy + 12 + Math.sin(a) * 4, 1, 1, '#3a2a1a'); }
    R(c, gx - 5, gy + 24, 10, 36, '#2a1810'); P.clock = [gx, gy];
    /* staircase on the right */
    for (let k = 0; k < 8; k++) { const sx = 186 + k * 9, sy = 168 - k * 7; R(c, sx, sy, W2 - sx, 7, '#4a2a18'); R(c, sx, sy, W2 - sx, 2, '#6a4028'); }
    for (let k = 0; k < 8; k++) R(c, 188 + k * 9, 140 - k * 7, 2, 28, '#3a2010'); LN(c, 186, 136, 256, 82, '#5a3420', 2);
    /* wainscoting + floorboards */
    R(c, 0, 150, W2, 20, '#3a2418'); for (let x = 0; x < W2; x += 22) { R(c, x + 2, 153, 18, 14, '#4a3020'); R(c, x + 2, 153, 18, 1, '#5a3a28'); } R(c, 0, 150, W2, 2, '#5a3a28');
    for (let y = 170; y < H2; y++) R(c, 0, y, W2, 1, W.hexMix('#4a3020', '#2a1810', (y - 170) / 58));
    for (let y = 174; y < H2; y += 7) R(c, 0, y, W2, 1, '#2a1810'); for (let k = 0; k < 40; k++) R(c, rnd() * W2, 172 + Math.floor(rnd() * 8) * 7, 1, 6, '#2a1810');
    /* faded rug */
    EL(c, 120, 204, 70, 14, '#5a1a2a'); EL(c, 120, 204, 64, 11, '#7a2a3a'); EL(c, 120, 204, 50, 7, '#5a1a2a'); EL(c, 120, 204, 40, 5, '#8a3a2a');
    /* covered armchair */
    const ax = 30, ay = 196; EL(c, ax, ay, 16, 18, '#d8d4e0'); EL(c, ax - 2, ay - 4, 12, 12, '#e8e4f0'); R(c, ax - 16, ay + 8, 32, 8, '#c8c4d0'); for (let k = -14; k < 16; k += 5) R(c, ax + k, ay + 14, 2, 3, '#c8c4d0');
    /* cobwebs */
    const web = (x, y, s) => { for (let k = 0; k < 5; k++) LN(c, x, y, x + s * Math.cos(k * .39), y + Math.abs(s) * Math.sin(k * .39), 'rgba(220,220,230,.5)'); for (let r = 6; r < Math.abs(s); r += 6) for (let k = 0; k < 4; k++) LN(c, x + Math.sign(s) * r * Math.cos(k * .39), y + r * Math.sin(k * .39), x + Math.sign(s) * r * Math.cos((k + 1) * .39), y + r * Math.sin((k + 1) * .39), 'rgba(220,220,230,.45)'); };
    web(0, 10, 26); web(255, 10, -26);
    /* side table with candles */
    R(c, 222, 156, 26, 3, '#5a3420'); R(c, 226, 159, 3, 16, '#4a2a18'); R(c, 241, 159, 3, 16, '#4a2a18');
    P.candles = [[228, 156], [236, 156], [244, 156]]; P.candles.forEach((k, i) => R(c, k[0] - 1, k[1] - 6 - i, 3, 6 + i, '#f0e8d0'));
    P.chand = [128, 10];
  };
  ANIM.haunt6 = function (c, E, t, X, P) {
    /* lightning in the window */
    if (P.win) { const [wx, wy, ww, wh] = P.win, ph = (t % 8000) / 8000; if (ph < .04 || (ph > .06 && ph < .08)) { c.globalAlpha = .6; R(c, wx, wy - 12, ww, wh + 12, '#e8f0ff'); c.globalAlpha = 1; LN(c, wx + 20, wy - 10, wx + 26, wy + 10, '#ffffff'); LN(c, wx + 26, wy + 10, wx + 18, wy + 26, '#ffffff'); } for (let i = 0; i < 10; i++) { const x = wx + (i * 7 + t / 20) % ww, y = wy - 10 + ((i * 13 + t / 6) % (wh + 10)); c.globalAlpha = .4; R(c, x, y, 1, 3, '#a8b8e0'); c.globalAlpha = 1; } }
    /* swinging chandelier with flickering candles */
    if (P.chand) { const [cx, cy] = P.chand, sw = Math.sin(t / 1200) * 4, bx = cx + sw, by = cy + 30; LN(c, cx, cy, bx, by - 6, '#3a2a1a'); EL(c, bx, by, 18, 3, '#a8803e'); EL(c, bx, by - 1, 16, 1.5, '#d8b050'); for (let k = -2; k <= 2; k++) { const x = bx + k * 7; R(c, x - 1, by - 6, 2, 5, '#f0e8d0'); const f = Math.floor(t / 80 + k) % 3; R(c, x - 1, by - 9 + f * .4, 2, 3, '#ffb030'); R(c, x - .5, by - 10 + f * .4, 1, 2, '#fff4a0'); } c.globalAlpha = .12 + .03 * Math.sin(t / 90); DC(c, bx, by, 40, '#ffb050'); c.globalAlpha = 1; for (let k = 0; k < 4; k++) R(c, bx - 12 + k * 8, by + 3 + (k % 2) * 2, 1, 3, '#e8f0ff'); }
    (P.candles || []).forEach((k, i) => { const f = Math.floor(t / 90 + i * 2) % 3; R(c, k[0] - 1, k[1] - 9 - i + f * .4, 3, 3, '#ffb030'); R(c, k[0], k[1] - 10 - i + f * .4, 1, 2, '#fff4a0'); c.globalAlpha = .14; DC(c, k[0], k[1] - 8 - i, 10, '#ffb050'); c.globalAlpha = 1; });
    /* portrait eyes follow… something */
    (P.portraits || []).forEach((p, i) => { const look = Math.round(Math.sin(t / 1500 + i * 2) * 1.5), creepy = Math.floor(t / 4000 + i) % 5 === 0; R(c, p[0] - 5 + look, p[1], 2, 2, creepy ? '#ff3a3a' : '#1a1010'); R(c, p[0] + 3 + look, p[1], 2, 2, creepy ? '#ff3a3a' : '#1a1010'); });
    /* clock pendulum */
    if (P.clock) { const [gx, gy] = P.clock, a = Math.sin(t / 500) * .4, px = gx + Math.sin(a) * 26, py = gy + 26 + Math.cos(a) * 26; LN(c, gx, gy + 26, px, py, '#d8b050'); DC(c, px, py, 3, '#d8b050'); }
    /* a ghost drifts across now and then */
    const ph = (t % 14000) / 14000; if (ph < .35) { const k = ph / .35, x = -20 + k * 300, y = 120 + Math.sin(k * 12) * 6; c.globalAlpha = Math.sin(k * Math.PI) * .7; DC(c, x, y, 8, '#eef2ff'); R(c, x - 8, y, 16, 8, '#eef2ff'); for (let j = 0; j < 4; j++) R(c, x - 8 + j * 4, y + 8, 3, 2 + (Math.floor(t / 150) + j) % 2, '#eef2ff'); R(c, x - 3, y - 2, 2, 3, '#1a1630'); R(c, x + 2, y - 2, 2, 3, '#1a1630'); EL(c, x, y + 3, 1.5, 2, '#1a1630'); c.globalAlpha = 1; }
    /* bats fluttering near the ceiling */
    for (let i = 0; i < 2; i++) { const x = (i * 140 + t / 30) % 300 - 20, y = 20 + i * 10 + Math.sin(t / 300 + i) * 5, f = Math.floor(t / 100 + i) % 2; R(c, x, y, 2, 2, '#1a1424'); R(c, x - 3, y - f, 3, 1, '#1a1424'); R(c, x + 2, y - f, 3, 1, '#1a1424'); }
    /* dust motes in the candlelight */
    for (let i = 0; i < 10; i++) { const p2 = ((t / 9000) + i / 10) % 1; c.globalAlpha = Math.sin(p2 * Math.PI) * .5; R(c, 60 + (i * 31) % 140 + Math.sin(t / 900 + i) * 6, 160 - p2 * 90, 1, 1, '#ffe8b0'); c.globalAlpha = 1; }
    /* creepy dim corners */
    c.globalAlpha = E.night ? .25 : .12; R(c, 0, 0, 20, H2, '#000'); R(c, W2 - 20, 0, 20, H2, '#000'); c.globalAlpha = 1;
  };

  /* ---------- no rain/snow inside the ship, the manor, or on the airless Moon ---------- */
  const calm = env => Object.assign({}, env, { kind: 'clear', wet: false, snow: false });
  const curScene = () => { try { return W.landscapeFor(W.G); } catch (e) { return null; } };
  const inside = id => W.NO_WEATHER_SCENES.indexOf(id) >= 0;
  const back0 = W.drawSceneBack;
  W.drawSceneBack = function (ctx, env, t, state) { const id = state && state.landscape; if (id && inside(id) && env) env = calm(env); return back0.call(this, ctx, env, t, state); };
  const front0 = W.drawSceneFront;
  W.drawSceneFront = function (ctx, env, t, state) { if (env && inside(curScene())) env = calm(env); return front0.call(this, ctx, env, t, state); };
  if (W.renderSceneThumb) { const th0 = W.renderSceneThumb; W.renderSceneThumb = function (cv, id, env) { if (inside(id) && env) env = calm(env); return th0.call(this, cv, id, env); }; }
  if (W.Anim) {
    if (W.Anim.pickNext) { const pn0 = W.Anim.pickNext; W.Anim.pickNext = function (G, env, now) { if (env && inside(curScene())) env = calm(env); return pn0.call(this, G, env, now); }; }
    if (W.Anim.sayContext) { const sc0 = W.Anim.sayContext; W.Anim.sayContext = function (G, env) { if (env && inside(curScene())) env = calm(env); return sc0.call(this, G, env); }; }
  }
})();
} catch (e) { console.error("Warrior: scene6.js failed to start", e); }

/* ===================================== FILE: games3.js ===================================== */
try {
/* Warrior — 6 more mini-games (v4.7)
   Star Catcher, Fishing Pond, Goblin Whack, Archery Range, Rune Echo, Lava Leap.
   Each has its own hand-drawn animated pixel-art arena. They register into W.MG.GAMES, so they appear under Play
   with best scores, rewards, stat gains and badges, just like the others. Loads after games2.js. */
(function () {
  'use strict';
  if (!window.W || !W.MG || !W.Game || !W.MG.GAMES) return;
  var NEW = {
    starfall: { name: 'Star Catcher', em: '🌠', tag: 'Reflex', desc: 'Catch falling stars and golden comets. Dodge the meteors!', max: 40, h: 84 },
    fish: { name: 'Fishing Pond', em: '🎣', tag: 'Timing', desc: 'Cast your line and tap the moment a fish bites. Rare fish bite fast!', max: 20, h: 90 },
    whack: { name: 'Goblin Whack', em: '🔨', tag: 'Reflex', desc: 'Bonk goblins popping out of the garden. Never bonk the bunnies!', max: 30, h: 84 },
    archery: { name: 'Archery Range', em: '🏹', tag: 'Aim', desc: 'Time your shot at the moving target. Watch the wind!', max: 50, h: 80 },
    runes: { name: 'Rune Echo', em: '🔮', tag: 'Memory', desc: 'Watch the rune stones glow, then repeat the pattern. It grows every round.', max: 12, h: 76 },
    leap: { name: 'Lava Leap', em: '🌋', tag: 'Timing', desc: 'Run across the volcano. Tap to jump over lava pits and rocks!', max: 30, h: 80 }
  };
  Object.keys(NEW).forEach(function (k) { W.MG.GAMES[k] = NEW[k]; });

  /* ---------- extra stat gains ---------- */
  var XTRA = { starfall: { courage: 1.2, wisdom: .4 }, fish: { wisdom: 1.4, bond: .6 }, whack: { strength: 1.6, courage: .6 }, archery: { wisdom: 1.2, strength: 1 }, runes: { wisdom: 2.6 }, leap: { courage: 2, strength: .8 } };
  var fg0 = W.Game.finishGame;
  W.Game.finishGame = function (id, score, max) {
    var r = fg0.apply(this, arguments), x = XTRA[id];
    if (x && r && r.out) { var ratio = Math.max(0, Math.min(1, score / max)), fx = {}; Object.keys(x).forEach(function (k) { fx[k] = x[k] * ratio; }); r.out = r.out.concat(W.Game.applyFx(fx, 1, false)); }
    return r;
  };

  /* ---------- badges ---------- */
  (function () {
    if (!W.BADGES) return;
    var wins = function (G, id) { return ((G.totals && G.totals.gameWins) || {})[id] || 0; };
    var add = function (id, e, n, d, game) { if (W.BADGES.some(function (b) { return b.id === id; })) return; W.BADGES.push({ cat: 'games', tier: 1, id: id, e: e, n: n, d: d, secret: false, t: function (G) { return wins(G, game) >= 3; }, p: function (G) { return [Math.min(wins(G, game), 3), 3]; } }); };
    add('w_starfall', '🌠', 'Star Catcher', 'Win Star Catcher 3 times.', 'starfall'); add('w_fish', '🎣', 'Master Angler', 'Win Fishing Pond 3 times.', 'fish');
    add('w_whack', '🔨', 'Goblin Bonker', 'Win Goblin Whack 3 times.', 'whack'); add('w_archery', '🎯', 'Sharpshooter', 'Win Archery Range 3 times.', 'archery');
    add('w_runes', '🔮', 'Rune Reader', 'Win Rune Echo 3 times.', 'runes'); add('w_leap', '🌋', 'Lava Runner', 'Win Lava Leap 3 times.', 'leap');
    var played = function (G) { return Object.keys((G.totals && G.totals.games) || {}); };
    W.BADGES.push({ cat: 'games', tier: 2, id: 'newgames3', e: '🎪', n: 'Arcade Explorer', d: 'Play all 6 of the newest mini-games.', secret: false, t: function (G) { var p = played(G); return Object.keys(NEW).every(function (k) { return p.indexOf(k) >= 0; }); }, p: function (G) { var p = played(G); return [Object.keys(NEW).filter(function (k) { return p.indexOf(k) >= 0; }).length, 6]; } });
    W.BADGES.push({ cat: 'games', tier: 3, id: 'legendfish', e: '🐋', n: 'The Legend Is Real', d: 'Catch the Legendary Lakefish.', secret: true, t: function (G) { return !!(G.totals && G.totals.legendFish); } });
    W.BADGES.push({ cat: 'games', tier: 2, id: 'bullseye', e: '🎯', n: 'Bullseye!', d: 'Hit 3 bullseyes in one round of Archery Range.', secret: false, t: function (G) { return !!(G.totals && G.totals.bull3); } });
  })();

  /* ---------- helpers ---------- */
  var q = function (s, r) { return (r || document).querySelector(s); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var rint = function (a, b) { return Math.floor(rnd(a, b + 1)); };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var esc = W.esc || function (s) { return String(s); };
  var mix = function (a, b, f) { return W.hexMix(a, b, clamp(f, 0, 1)); };
  /* drawing in game units (112 wide); half-unit precision */
  function R(c, x, y, w, h, col) { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, Math.max(.5, Math.round(w * 2) / 2), Math.max(.5, Math.round(h * 2) / 2)); }
  function EL(c, cx, cy, rx, ry, col) { c.fillStyle = col; for (var y = -ry; y < ry; y += .5) { var w = rx * Math.sqrt(Math.max(0, 1 - ((y + .25) / ry) * ((y + .25) / ry))) * 2; if (w > 0) c.fillRect(Math.round((cx - w / 2) * 2) / 2, Math.round((cy + y) * 2) / 2, Math.round(w * 2) / 2, .5); } }
  function DC(c, x, y, r, col) { EL(c, x, y, r, r, col); }
  function LN(c, x0, y0, x1, y1, col, th) { th = th || .5; var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2)); for (var i = 0; i <= n; i++) R(c, x0 + (x1 - x0) * i / n - th / 2, y0 + (y1 - y0) * i / n - th / 2, th, th, col); }
  function grad(c, y0, y1, a, b) { for (var y = y0; y < y1; y += .5) R(c, 0, y, 112, .5, mix(a, b, (y - y0) / (y1 - y0))); }
  function star5(c, x, y, r, col, core) { for (var k = 0; k < 5; k++) { var a = -Math.PI / 2 + k * 1.2566; LN(c, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, col, 1); } DC(c, x, y, r * .45, core || col); }
  function tone(f, d, type, v) { try { if (W.audio.tone) W.audio.tone(f, d, type || 'square', v || .08); else W.audio.play('select'); } catch (e) { } }

  var css = [
    '.g3row{display:grid;grid-template-columns:1fr 1fr;gap:10px}.g3row .btn{padding:16px 0;font-size:18px}',
    '.g3big{width:100%;padding:18px 0;font-size:20px}',
    '.g3runes{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.g3runes .btn{padding:16px 0;font-size:24px;border-width:3px}',
    '.g3runes .r0{background:linear-gradient(#ff6a7a,#c8304a)}.g3runes .r1{background:linear-gradient(#6ab8ff,#2a6ad8)}.g3runes .r2{background:linear-gradient(#6aff9a,#2aa858)}.g3runes .r3{background:linear-gradient(#ffe06a,#d8a020);color:#3a2a00}',
    '.g3runes .btn.lit{filter:brightness(1.6);transform:scale(1.06)}',
    '.holdbtn{user-select:none;-webkit-user-select:none;touch-action:none}'
  ].join('\n');
  var sty = document.createElement('style'); sty.textContent = css; document.head.appendChild(sty);

  /* ---------- the shared game shell (same flow as the other mini-games) ---------- */
  function open(id) {
    var G = W.G; W.audio.init();
    var cfg = NEW[id], GH = cfg.h || 80, root = q('#overlay-root');
    var ov = document.createElement('div'); ov.className = 'overlay';
    ov.innerHTML = '<div class="mg-screen"><div class="row" style="margin-bottom:8px"><button class="btn ghost" id="mg-x">✕ Quit</button><div class="grow"></div><div style="font-weight:900;letter-spacing:2px;color:var(--gold);text-transform:uppercase">' + esc(cfg.name) + '</div></div>'
      + '<canvas class="mg-canvas" id="mg-c" width="224" height="' + GH * 2 + '" style="aspect-ratio:224/' + GH * 2 + '"></canvas><div class="mg-hud"><span id="h1"></span><span id="h2"></span><span id="h3"></span></div><div id="mg-ui"></div></div>';
    root.appendChild(ov);
    var cv = q('#mg-c', ov), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    var ui = q('#mg-ui', ov), st = { x: 40, dir: 1, y: GH - 5, dy: 0, rot: 0, pose: { armF: 0, wAng: 14, eyes: 'open', mouth: 'smile' }, hidden: false };
    var raf = 0, alive = true, timers = [], ints = [], lastT = performance.now(), H = {}, done = false;
    var later = function (fn, ms) { var t = setTimeout(function () { if (alive) fn(); }, ms); timers.push(t); return t; };
    var hud = function (a, b, c) { if (a !== undefined) q('#h1', ov).textContent = a; if (b !== undefined) q('#h2', ov).textContent = b; if (c !== undefined) q('#h3', ov).textContent = c; };
    var gp = function (e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 112, y: (e.clientY - r.top) / r.height * GH }; };
    var sp = function (kind, x, y, o) { var p = { kind: kind, x: x, y: y, life: 600 }; if (o) for (var k in o) p[k] = o[k]; W.Particles.add(p); };
    function loop(now) {
      if (!alive) return; raf = requestAnimationFrame(loop);
      var dt = Math.min(50, now - lastT); lastT = now;
      try {
        ctx.save(); ctx.scale(2, 2); if (H.drawBack) H.drawBack(ctx, now); ctx.restore();
        if (H.update) H.update(dt, now);
        W.Particles.update(dt);
        if (H.drawMid) { ctx.save(); ctx.scale(2, 2); H.drawMid(ctx, now); ctx.restore(); }
        if (!st.hidden) W.drawWarrior(ctx, G.dna, { x: st.x, y: st.y + (st.dy || 0), dir: st.dir, age: G.age, t: now, pose: st.pose, scars: G.scars, traits: G.traits, build: G.build, pers: G.pers, path: G.path });
        W.Particles.draw(ctx, now);
        if (H.drawFront) { ctx.save(); ctx.scale(2, 2); H.drawFront(ctx, now); ctx.restore(); }
      } catch (err) { console.error(err); }
      finally { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; }
    }
    raf = requestAnimationFrame(loop);
    function close() { alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); ints.forEach(clearInterval); W.Particles.clear(); ov.remove(); if (W.UI && W.UI.refresh) W.UI.refresh(); }
    q('#mg-x', ov).onclick = function () { W.audio.play('back'); close(); };
    function finish(score, max) {
      if (done) return; done = true;
      score = Math.max(0, Math.min(max, Math.round(score)));
      var before = G.badges.slice(), res = W.Game.finishGame(id, score, max);
      if (W.Game.checkBadges) W.Game.checkBadges();
      var newB = W.BADGES.filter(function (b) { return G.badges.indexOf(b.id) >= 0 && before.indexOf(b.id) < 0; });
      if (W.UI.dropBadgeToasts) W.UI.dropBadgeToasts(newB.map(function (b) { return b.id; }));
      W.audio.play(res.won ? 'win' : 'lose'); st.pose = res.won ? { armF: 2, armB: 2, eyes: 'happy', mouth: 'grin' } : { eyes: 'sad', mouth: 'frown', headDy: 2 }; st.dy = 0;
      H.update = null;
      if (res.won) for (var i = 0; i < 18; i++) later(function () { W.Particles.add({ kind: 'conf', x: rnd(10, 100), y: -2, vy: 20, vx: rnd(-8, 8), g: 25, life: 1600, col: pick(['#ff5a7a', '#ffd84a', '#4cd37b', '#4aa8ff', '#b46bff']) }); }, i * 60);
      hud('', '', '');
      ui.innerHTML = '<div class="card resultcard"><h3>' + (res.perfect ? '💯 Perfect!' : res.won ? 'Nice work!' : 'Good effort!') + '</h3><div class="big" style="font-size:34px;margin:8px 0">' + score + ' / ' + max + '</div>'
        + '<div class="muted">' + (res.newBest ? '🏆 New personal best!' : 'Personal best: ' + (res.best || 0) + '/' + max) + '</div>'
        + '<div class="fxchips" style="justify-content:center">' + W.UI.fxChips(res.out) + '</div>'
        + newB.map(function (b) { return '<div class="card" style="border-color:var(--gold);padding:8px 10px;margin:6px 0;text-align:left">🏅 Badge unlocked: <b>' + esc(b.e + ' ' + b.n) + '</b></div>'; }).join('')
        + '<div class="btns two" style="margin-top:10px"><button class="btn gold" id="mg-again">Play again</button><button class="btn" id="mg-done">Done</button></div></div>';
      q('#mg-again', ui).onclick = function () { W.audio.play('select'); close(); setTimeout(function () { open(id); }, 30); };
      q('#mg-done', ui).onclick = function () { W.audio.play('back'); close(); };
      if (W.UI.hud) W.UI.hud(); W.Game.save();
    }
    var E = { G: G, cv: cv, st: st, ui: ui, hud: hud, later: later, finish: finish, gp: gp, sp: sp, GH: GH, H: H, alive: function () { return alive && !done; } };
    GAMES[id](E);
  }
  var open0 = W.MG.open;
  W.MG.open = function (id) { if (NEW[id]) return open(id); return open0.apply(this, arguments); };

  var GAMES = {}; W.MG._g3 = GAMES;

  /* =================================================================== Star Catcher */
  GAMES.starfall = function (E) {
    var st = E.st, H = E.H, GH = E.GH, cv = E.cv, ui = E.ui, GROUND = GH - 6, T = 40000, left = T, score = 0, hearts = 3, items = [], spawnT = 0, tx = 56, hurtT = 0;
    var stars = []; for (var i = 0; i < 60; i++) stars.push([Math.random() * 112, Math.random() * 50, Math.random()]);
    st.x = 56; st.y = GROUND; st.pose = { eyes: 'open', mouth: 'smile', armF: 2, armB: 2, weapon: false };
    ui.innerHTML = '<div class="g3row"><button class="btn holdbtn" id="sl">◀ Left</button><button class="btn holdbtn" id="sr">Right ▶</button></div><div class="muted" style="text-align:center;margin-top:8px">Drag on the sky or hold the buttons. ⭐ +1 · ☄️ golden comet +3 · avoid 🔥 meteors!</div>';
    var hold = 0; [['sl', -1], ['sr', 1]].forEach(function (b) { var el = q('#' + b[0], ui); el.addEventListener('pointerdown', function (e) { e.preventDefault(); hold = b[1]; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { el.addEventListener(ev, function () { if (hold === b[1]) hold = 0; }); }); });
    var drag = function (e) { if (e.buttons || e.type === 'pointerdown') tx = clamp(E.gp(e).x, 6, 106); };
    cv.addEventListener('pointerdown', drag); cv.addEventListener('pointermove', drag);
    var upd = function () { E.hud('⭐ ' + score, '❤️'.repeat(hearts) + '🖤'.repeat(3 - hearts), Math.ceil(left / 1000) + 's'); }; upd();
    H.update = function (dt, now) {
      left -= dt; if (left <= 0 || hearts <= 0) { upd(); E.finish(score, 40); return; }
      if (hold) tx = clamp(st.x + hold * 20, 6, 106);
      var d = tx - st.x; st.x += clamp(d, -dt * .07, dt * .07); st.dir = d > .5 ? 1 : d < -.5 ? -1 : st.dir;
      st.pose = now < hurtT ? { eyes: 'dizzy', mouth: 'o', armF: 0, weapon: false } : { eyes: 'open', mouth: 'smile', armF: 2, armB: 2, weapon: false, legs: Math.abs(d) > 1 ? (Math.floor(now / 150) % 2 ? 1 : 2) : 0 };
      spawnT -= dt; var prog = 1 - left / T;
      if (spawnT <= 0) { spawnT = 520 - prog * 260; var r = Math.random(); items.push({ x: rnd(6, 106), y: -4, v: rnd(18, 26) + prog * 18, k: r < .09 ? 'comet' : r < .34 + prog * .12 ? 'meteor' : 'star', s: rnd(0, 6) }); }
      for (var i = items.length - 1; i >= 0; i--) {
        var it = items[i]; it.y += it.v * dt / 1000; it.s += dt / 300;
        if (it.y > GROUND - 16 && it.y < GROUND - 3 && Math.abs(it.x - st.x) < 7) {
          items.splice(i, 1);
          if (it.k === 'meteor') { if (now > hurtT) { hearts--; hurtT = now + 900; W.audio.play('hurt'); E.sp('puff', it.x, it.y, { vy: -6, life: 500 }); } }
          else { var p = it.k === 'comet' ? 3 : 1; score += p; W.audio.play(p > 1 ? 'coin' : 'tap'); for (var k = 0; k < (p > 1 ? 6 : 3); k++) E.sp('sparkle', it.x, it.y, { vx: rnd(-14, 14), vy: rnd(-16, -4), life: 500, col: p > 1 ? '#ffd84a' : '#ffffff' }); }
          upd(); continue;
        }
        if (it.y > GROUND + 4) { if (it.k === 'meteor') E.sp('puff', it.x, GROUND, { vy: -4, life: 400 }); items.splice(i, 1); }
      }
      if (Math.floor(left / 1000) !== Math.floor((left + dt) / 1000)) upd();
    };
    H.drawBack = function (c, now) {
      grad(c, 0, GH, '#060a24', '#3a2a6a');
      for (var i = 0; i < 6; i++) { c.globalAlpha = .05 + .03 * Math.sin(now / 900 + i); R(c, 0, 8 + i * 3 + Math.sin(now / 1500 + i) * 2, 112, 1.5, i % 2 ? '#5affc8' : '#8a6aff'); } c.globalAlpha = 1;
      stars.forEach(function (s, i) { R(c, s[0], s[1], .5, .5, Math.sin(now / 300 + i) > .6 ? '#ffffff' : s[2] < .3 ? '#ffe8b0' : '#a8b8e8'); });
      DC(c, 92, 12, 6, '#f4f0d8'); DC(c, 94, 11, 5.5, '#060a24'); 
      for (var x = 0; x < 112; x += .5) { var h = 10 + 4 * Math.sin(x * .08) + 2 * Math.sin(x * .3); R(c, x, GH - 6 - h, .5, h, '#1a1438'); }
      [[10, 14], [24, 11], [88, 13], [102, 10]].forEach(function (p) { for (var j = 0; j < p[1]; j++) R(c, p[0] - j * .3, GH - 8 - p[1] + j, j * .6 + .5, 1, '#0e0c24'); });
      R(c, 0, GH - 6, 112, 6, '#1a3a2a'); R(c, 0, GH - 6, 112, .5, '#3a6a4a'); for (var k = 0; k < 40; k++) R(c, (k * 2.9) % 112, GH - 6.5, .5, 1, '#2a5a3a');
      for (var f = 0; f < 6; f++) { var fx = (f * 23 + Math.sin(now / 900 + f) * 6) % 112, fy = GH - 14 + Math.sin(now / 600 + f * 2) * 3; if (Math.sin(now / 400 + f) > 0) R(c, fx, fy, .5, .5, '#e8ff8a'); }
    };
    H.drawMid = function (c, now) {
      items.forEach(function (it) {
        if (it.k === 'star') { star5(c, it.x, it.y, 2.2, '#ffd84a', '#fff4b0'); c.globalAlpha = .3; DC(c, it.x, it.y, 3.5, '#fff4b0'); c.globalAlpha = 1; }
        else if (it.k === 'comet') { for (var j = 0; j < 10; j++) { c.globalAlpha = 1 - j / 10; R(c, it.x - j * .4, it.y - j * 1.1, 1.5 - j * .1, 1, j < 4 ? '#ffffff' : '#ffd84a'); } c.globalAlpha = 1; star5(c, it.x, it.y, 2.6, '#ffb020', '#ffffff'); }
        else { for (var j2 = 0; j2 < 6; j2++) { c.globalAlpha = (1 - j2 / 6) * .9; DC(c, it.x + Math.sin(it.s + j2) * .4, it.y - j2 * 1.3, 2.2 - j2 * .25, j2 < 2 ? '#ffb030' : '#ff5a2a'); } c.globalAlpha = 1; DC(c, it.x, it.y, 2.2, '#6a4a3a'); R(c, it.x - 1, it.y - 1, 1, 1, '#8a6a5a'); R(c, it.x + .5, it.y + .5, .5, .5, '#3a2a1a'); }
      });
    };
    /* the warrior holds a little net */
    H.drawFront = function (c, now) { var hx = st.x + st.dir * 1, hy = st.y - 15; LN(c, hx, hy + 6, hx, hy, '#8a5a30', .5); EL(c, hx, hy - 1.5, 4.5, 1.6, '#d8d0b8'); EL(c, hx, hy - 1.5, 3.8, 1, 'rgba(255,255,255,.25)'); };
  };

  /* =================================================================== Fishing Pond */
  GAMES.fish = function (E) {
    var st = E.st, H = E.H, GH = E.GH, ui = E.ui, cv = E.cv, DOCKY = 46, WATER = 52, casts = 8, score = 0, phase = 'ready', bob = null, biteAt = 0, fishT = null, caught = [], shadows = [], fly = null, spl = [];
    var TYPES = [
      { n: 'Minnow', e: '🐟', p: 1, win: 950, w: 34, col: '#a8c0d0' }, { n: 'Trout', e: '🐟', p: 2, win: 760, w: 24, col: '#8ab07a' },
      { n: 'Bass', e: '🐠', p: 2, win: 700, w: 20, col: '#6a8a4a' }, { n: 'Golden Carp', e: '🐡', p: 3, win: 560, w: 12, col: '#ffc040' },
      { n: 'Legendary Lakefish', e: '🐋', p: 4, win: 420, w: 4, col: '#6a5aff' }
    ];
    for (var i = 0; i < 5; i++) shadows.push({ x: rnd(50, 105), y: rnd(58, GH - 6), v: rnd(4, 9) * (Math.random() < .5 ? -1 : 1), s: rnd(3, 5) });
    st.x = 24; st.y = DOCKY; st.dir = 1; st.pose = { eyes: 'open', mouth: 'smile', armF: 3, weapon: false };
    ui.innerHTML = '<button class="btn gold g3big holdbtn" id="fbtn">🎣 CAST</button><div class="muted" style="text-align:center;margin-top:8px" id="fmsg">Tap CAST, wait for the bobber to dip and the "!" to appear, then tap fast! Tapping too early scares the fish.</div>';
    var btn = q('#fbtn', ui), msg = q('#fmsg', ui);
    var upd = function () { E.hud('🎣 Casts ' + casts, '⭐ ' + score, caught.length ? caught.slice(-3).map(function (f) { return f.e; }).join('') : ''); }; upd();
    function tap() {
      W.audio.init();
      if (phase === 'ready') { if (casts <= 0) return; casts--; phase = 'cast'; bob = { x: 30, y: DOCKY - 18, tx: rnd(62, 100), t: 0 }; W.audio.play('swing'); btn.textContent = '⏳ Wait…'; msg.textContent = 'Shh… wait for the bite.'; upd(); return; }
      if (phase === 'wait') { phase = 'spooked'; W.audio.play('wrong'); msg.textContent = 'Too early! The fish swam away.'; btn.textContent = '…'; E.later(reset, 1100); return; }
      if (phase === 'bite') {
        var tp = fishT; phase = 'caught'; score += tp.p; caught.push(tp); if (tp.p >= 4) W.G.totals.legendFish = 1;
        fly = { tp: tp, t: 0, x: bob.x, y: bob.y }; W.audio.play(tp.p >= 3 ? 'level' : 'coin'); msg.textContent = 'You caught a ' + tp.n + '! ' + tp.e + ' (+' + tp.p + ')';
        for (var k = 0; k < 8; k++) E.sp('sparkle', bob.x, bob.y, { vx: rnd(-14, 14), vy: rnd(-18, -6), life: 600 }); upd(); btn.textContent = '🎉'; E.later(reset, 1400); return;
      }
    }
    function reset() { bob = null; fly = null; if (casts <= 0) { E.finish(score, 20); return; } phase = 'ready'; btn.textContent = '🎣 CAST'; st.pose = { eyes: 'open', mouth: 'smile', armF: 3, weapon: false }; }
    btn.onclick = tap; cv.addEventListener('pointerdown', tap);
    H.update = function (dt, now) {
      shadows.forEach(function (s) { s.x += s.v * dt / 1000; if (s.x < 48 || s.x > 108) s.v *= -1; });
      spl = spl.filter(function (s) { s.t += dt; return s.t < 600; });
      if (phase === 'cast' && bob) { bob.t += dt; var k = Math.min(1, bob.t / 500); bob.x = 30 + (bob.tx - 30) * k; bob.y = DOCKY - 18 - Math.sin(k * Math.PI) * 14 + (WATER + 6 - DOCKY + 18) * k; if (k >= 1) { phase = 'wait'; bob.y = WATER + 6; spl.push({ x: bob.x, y: bob.y, t: 0 }); W.audio.play('drop'); fishT = (function () { var tot = 0; TYPES.forEach(function (f) { tot += f.w; }); var r = Math.random() * tot; for (var i = 0; i < TYPES.length; i++) { r -= TYPES[i].w; if (r <= 0) return TYPES[i]; } return TYPES[0]; })(); biteAt = now + rnd(1400, 4200); } }
      if (phase === 'wait' && now >= biteAt) { phase = 'bite'; biteAt = now + fishT.win; W.audio.play('alert'); btn.textContent = '❗ TAP!'; st.pose = { eyes: 'wide', mouth: 'o', armF: 2, weapon: false }; }
      if (phase === 'bite' && now >= biteAt) { phase = 'lost'; W.audio.play('lose'); msg.textContent = 'It got away… (that was a ' + fishT.n + ')'; btn.textContent = '…'; st.pose = { eyes: 'sad', mouth: 'frown', armF: 3, weapon: false }; E.later(reset, 1200); }
      if (fly) fly.t += dt;
    };
    H.drawBack = function (c, now) {
      grad(c, 0, 30, '#7ac8f8', '#d8f0ff');
      [[20, 8], [70, 12]].forEach(function (cl, i) { var x = (cl[0] + now / 400) % 130 - 10; EL(c, x, cl[1], 9, 2.5, '#ffffff'); EL(c, x + 4, cl[1] - 1.5, 5, 2, '#ffffff'); });
      for (var x = 0; x < 112; x += .5) { var h = 6 + 3 * Math.sin(x * .1) + 2 * Math.sin(x * .33); R(c, x, 30 - h, .5, h, '#4a8a5a'); }
      for (var t = 0; t < 14; t++) { var tx = t * 8 + 3; for (var j = 0; j < 10; j++) R(c, tx - j * .35, 20 + j, j * .7 + .5, 1, j % 3 ? '#2a6a3a' : '#3a7a48'); R(c, tx - .25, 30, .5, 2, '#4a3020'); }
      R(c, 0, 30, 112, 4, '#5a9a4a');
      for (var y = 34; y < GH; y += .5) R(c, 0, y, 112, .5, mix('#4aa0c8', '#1a5a88', (y - 34) / (GH - 34)));
      for (var k = 0; k < 18; k++) { var wx = (k * 13 + now / 120) % 116 - 2, wy = 36 + (k * 7) % (GH - 38); R(c, wx, wy, 2 + (k % 3), .5, 'rgba(255,255,255,.35)'); }
      shadows.forEach(function (s) { c.globalAlpha = .28; EL(c, s.x, s.y, s.s, s.s * .35, '#0a2a4a'); R(c, s.x - s.s * Math.sign(s.v) - (s.v > 0 ? 1 : 0), s.y - .8, 1, 1.6, '#0a2a4a'); c.globalAlpha = 1; });
      [[60, 70], [96, 62], [84, 80]].forEach(function (l) { EL(c, l[0], l[1], 4, 1.4, '#3a9a48'); R(c, l[0] - .5, l[1] - 1.4, 1, 1.4, '#1a5a88'); });
      DC(c, 61, 69, 1, '#ff9ac0');
      for (var r = 0; r < 8; r++) { var rx = 104 + r * 1.2; for (var j2 = 0; j2 < 10 + r % 3 * 3; j2++) R(c, rx + Math.sin(now / 700 + r) * j2 * .05, GH - 2 - j2, .5, .5, '#3a7a3a'); R(c, rx - .5, GH - 14 - r % 3 * 3, 1, 3, '#6a4a2a'); }
      /* the dock */
      R(c, 0, DOCKY, 40, 3, '#9a6a3a'); for (var p = 0; p < 40; p += 4) R(c, p, DOCKY, .5, 3, '#6a4220'); R(c, 0, DOCKY, 40, .5, '#c8905a');
      for (var pp = 4; pp < 40; pp += 12) { R(c, pp, DOCKY + 3, 2, GH - DOCKY, '#6a4220'); R(c, pp, WATER + 1, 2, .5, 'rgba(255,255,255,.4)'); }
      R(c, 4, DOCKY - 4, 5, 4, '#7a5a34'); R(c, 4, DOCKY - 4, 5, .5, '#a8803e');
      caught.slice(-5).forEach(function (f, i) { EL(c, 12 + i * 4.5, DOCKY - 5.5 - (i % 2), 1.8, .8, f.col); });
      spl.forEach(function (s) { var k = s.t / 600; c.globalAlpha = 1 - k; EL(c, s.x, s.y + 1, 1 + k * 6, .5 + k * 1.5, '#ffffff'); c.globalAlpha = 1; });
    };
    H.drawFront = function (c, now) {
      var tipX = st.x + 14, tipY = st.y - 26;
      LN(c, st.x + 3, st.y - 10, tipX, tipY, '#6a4220', .5);
      if (bob) {
        var by = bob.y + (phase === 'wait' ? Math.sin(now / 300) * .4 : phase === 'bite' ? 1.5 + Math.sin(now / 60) * .8 : 0);
        LN(c, tipX, tipY, bob.x, by - 1, 'rgba(240,240,255,.8)', .5);
        R(c, bob.x - 1, by - 2, 2, 1.2, '#e83a3a'); R(c, bob.x - 1, by - .8, 2, 1, '#ffffff');
        if (phase === 'bite') { R(c, bob.x - .5, by - 10, 1.5, 4, '#ffd84a'); R(c, bob.x - .5, by - 5, 1.5, 1.5, '#ffd84a'); EL(c, bob.x, by + .5, 4 + Math.sin(now / 80) * 1.5, 1, 'rgba(255,255,255,.7)'); }
      }
      if (fly) { var k = Math.min(1, fly.t / 700), x = fly.x + (st.x + 6 - fly.x) * k, y = fly.y - Math.sin(k * Math.PI) * 22 + (st.y - 22 - fly.y) * k, f = fly.tp, s = 2 + f.p * .8; EL(c, x, y, s, s * .45, f.col); R(c, x + s - .5, y - s * .4, s * .6, s * .8, f.col); R(c, x - s * .5, y - .5, .5, .5, '#1a1a2a'); if (f.p >= 3) { c.globalAlpha = .4; DC(c, x, y, s + 2, '#fff4b0'); c.globalAlpha = 1; } }
    };
  };

  /* =================================================================== Goblin Whack */
  GAMES.whack = function (E) {
    var st = E.st, H = E.H, GH = E.GH, cv = E.cv, ui = E.ui, T = 30000, left = T, score = 0, holes = [], spawnT = 600, swing = 0, hits = 0;
    [[18, 46], [46, 46], [74, 46], [18, 72], [46, 72], [74, 72]].forEach(function (p) { holes.push({ x: p[0], y: p[1], who: null, t: 0, up: 0, bonk: 0 }); });
    st.x = 100; st.y = GH - 6; st.dir = -1; st.pose = { eyes: 'open', mouth: 'grin', armF: 1, wAng: 60 };
    ui.innerHTML = '<div class="muted" style="text-align:center">Tap the goblins! 👺 +1 · golden goblin +3 · 🐰 bunnies −2</div>';
    var upd = function () { E.hud('👺 ' + score, '', Math.ceil(left / 1000) + 's'); }; upd();
    cv.addEventListener('pointerdown', function (e) {
      if (!E.alive()) return; W.audio.init(); var p = E.gp(e); swing = 220;
      for (var i = 0; i < holes.length; i++) { var h = holes[i]; if (h.who && h.up > .45 && !h.bonk && Math.abs(p.x - h.x) < 9 && p.y > h.y - 16 && p.y < h.y + 4) {
        h.bonk = 1; h.t = Math.min(h.t, 260);
        if (h.who === 'bunny') { score = Math.max(0, score - 2); W.audio.play('wrong'); E.sp('heart', h.x, h.y - 10, { vy: -10, life: 700 }); }
        else { var g = h.who === 'gold' ? 3 : 1; score += g; hits++; W.audio.play('hit'); for (var k = 0; k < 4 + g; k++) E.sp('star', h.x, h.y - 8, { vx: rnd(-16, 16), vy: rnd(-18, -6), life: 450 }); if (g > 1) W.audio.play('coin'); }
        upd(); return; } }
      W.audio.play('poke');
    });
    H.update = function (dt, now) {
      left -= dt; if (left <= 0) { E.finish(score, 30); return; } if (Math.floor(left / 1000) !== Math.floor((left + dt) / 1000)) upd();
      swing = Math.max(0, swing - dt); st.pose = { eyes: swing ? 'angry' : 'open', mouth: 'grin', armF: swing ? 3 : 1, wAng: swing ? 140 : 40 };
      var prog = 1 - left / T; spawnT -= dt;
      if (spawnT <= 0) { spawnT = rnd(420, 760) - prog * 220; var free = holes.filter(function (h) { return !h.who; }); if (free.length) { var h = pick(free), r = Math.random(); h.who = r < .1 ? 'gold' : r < .3 ? 'bunny' : 'gob'; h.t = rnd(950, 1350) - prog * 380; h.up = 0; h.bonk = 0; } }
      holes.forEach(function (h) { if (!h.who) return; h.t -= dt; h.up = h.t > 200 ? Math.min(1, h.up + dt / 140) : Math.max(0, h.t / 200); if (h.t <= 0) h.who = null; });
    };
    H.drawBack = function (c, now) {
      grad(c, 0, 24, '#8ad0ff', '#d8f0ff'); DC(c, 96, 8, 5, '#fff0a0'); c.globalAlpha = .3; DC(c, 96, 8, 8, '#fff8c8'); c.globalAlpha = 1;
      for (var x = 0; x < 112; x += .5) R(c, x, 18 + Math.sin(x * .12) * 2, .5, 8, '#5aa858');
      R(c, 0, 24, 112, GH - 24, '#6ab85a'); for (var i = 0; i < 160; i++) R(c, (i * 17.3) % 112, 25 + (i * 7.7) % (GH - 26), .5, 1, i % 2 ? '#4a9a48' : '#8ad870');
      for (var f = 0; f < 112; f += 6) { R(c, f, 22, 1, 7, '#c8a070'); R(c, f + .2, 22, .5, 7, '#e8c090'); } R(c, 0, 24, 112, .8, '#a87a4a'); R(c, 0, 27, 112, .8, '#a87a4a');
      [[6, 30, '#ff5a7a'], [34, 31, '#ffd84a'], [62, 30, '#b46bff'], [90, 31, '#ff8a3a'], [104, 60, '#ff5a7a'], [100, 84, '#ffd84a']].forEach(function (fl) { R(c, fl[0], fl[1], .5, 3, '#3a8a38'); DC(c, fl[0] + .25, fl[1], 1.2, fl[2]); R(c, fl[0], fl[1] - .3, .6, .6, '#ffffff'); });
      for (var b = 0; b < 3; b++) { var bx = (b * 40 + now / 50) % 130 - 10, by = 14 + Math.sin(now / 300 + b) * 3, w = Math.floor(now / 120 + b) % 2; R(c, bx - 1, by - w * .5, 1, 1, '#ffd84a'); R(c, bx + .5, by - w * .5, 1, 1, '#ffd84a'); }
      holes.forEach(function (h) { EL(c, h.x, h.y + 1, 10, 4, '#7a5a34'); EL(c, h.x, h.y, 8, 3, '#2a1a10'); EL(c, h.x, h.y - .5, 7, 2, '#1a0e08'); });
    };
    H.drawMid = function (c, now) {
      holes.forEach(function (h) {
        if (!h.who) return; var lift = h.up * 11, y = h.y - lift, sq = h.bonk ? .6 : 1;
        c.save(); c.beginPath(); c.rect(h.x - 12, h.y - 30, 24, 30); c.clip();
        if (h.who === 'bunny') { EL(c, h.x, y, 4.5, 4 * sq, '#f4f0f0'); R(c, h.x - 2.5, y - 8 * sq, 1.5, 5 * sq, '#f4f0f0'); R(c, h.x + 1, y - 8 * sq, 1.5, 5 * sq, '#f4f0f0'); R(c, h.x - 2.2, y - 7, .8, 3.5 * sq, '#ffb0c0'); R(c, h.x + 1.3, y - 7, .8, 3.5 * sq, '#ffb0c0'); R(c, h.x - 2, y - 1, 1, 1, '#1a1a2a'); R(c, h.x + 1, y - 1, 1, 1, '#1a1a2a'); R(c, h.x - .5, y + .5, 1, .6, '#ff8aa0'); }
        else {
          var col = h.who === 'gold' ? '#ffd040' : '#7ac04a', colD = h.who === 'gold' ? '#c89a20' : '#4a8a2e';
          EL(c, h.x, y + 1, 5, 5 * sq, col); EL(c, h.x - 1, y, 3.5, 3 * sq, h.who === 'gold' ? '#ffe880' : '#94d460');
          LN(c, h.x - 4, y - 1, h.x - 8, y - 4, col, 1.2); LN(c, h.x + 4, y - 1, h.x + 8, y - 4, col, 1.2);
          if (h.bonk) { LN(c, h.x - 2.5, y - 1.5, h.x - .5, y + .5, '#1a1a1a'); LN(c, h.x - .5, y - 1.5, h.x - 2.5, y + .5, '#1a1a1a'); LN(c, h.x + .5, y - 1.5, h.x + 2.5, y + .5, '#1a1a1a'); LN(c, h.x + 2.5, y - 1.5, h.x + .5, y + .5, '#1a1a1a'); }
          else { R(c, h.x - 2.5, y - 1.5, 1.6, 1.6, '#ffe23a'); R(c, h.x + 1, y - 1.5, 1.6, 1.6, '#ffe23a'); R(c, h.x - 2, y - 1, .6, .8, '#1a1a1a'); R(c, h.x + 1.5, y - 1, .6, .8, '#1a1a1a'); }
          R(c, h.x - 1.5, y + 2, 3, .6, '#2a1a1a'); R(c, h.x - 1, y + 2.4, .5, .6, '#ffffff'); R(c, h.x + .6, y + 2.4, .5, .6, '#ffffff'); R(c, h.x - 4.5, y + 4, 9, 2, colD);
          if (h.who === 'gold') { R(c, h.x - 3, y - 6, 6, 1.5, '#ffd84a'); for (var k = 0; k < 3; k++) R(c, h.x - 3 + k * 2.5, y - 7.5, 1, 1.5, '#ffd84a'); R(c, h.x - .5, y - 5.8, 1, 1, '#ff3a5a'); }
          if (h.bonk) { for (var k2 = 0; k2 < 3; k2++) { var a = now / 150 + k2 * 2.1; star5(c, h.x + Math.cos(a) * 5, y - 6 + Math.sin(a) * 1.5, 1, '#ffd84a'); } }
        }
        c.restore();
        EL(c, h.x, h.y + 1.5, 9, 1.6, '#8a6a3a'); EL(c, h.x, h.y + 1, 8, .8, '#a8804a');
      });
    };
    H.drawFront = function (c, now) {
      var a = swing ? -1.2 : .4, hx = st.x - 3, hy = st.y - 14; LN(c, hx, hy, hx + Math.sin(a) * -9, hy - Math.cos(a) * 9, '#8a5a30', 1);
      var mx = hx + Math.sin(a) * -9, my = hy - Math.cos(a) * 9; R(c, mx - 3, my - 2, 6, 4, '#a87a4a'); R(c, mx - 3, my - 2, 6, 1, '#c8986a'); R(c, mx - 3.2, my - 2, 1, 4, '#7a5430'); R(c, mx + 2.2, my - 2, 1, 4, '#7a5430');
    };
  };

  /* =================================================================== Archery Range */
  GAMES.archery = function (E) {
    var st = E.st, H = E.H, GH = E.GH, cv = E.cv, ui = E.ui, arrows = 5, score = 0, flying = null, stuck = [], wind = 0, tgt = { x: 92, y: 38 }, t0 = performance.now(), bulls = 0, msgT = 0, msg = '';
    st.x = 12; st.y = GH - 6; st.dir = 1; st.pose = { eyes: 'open', mouth: 'smile', armF: 3, weapon: false };
    var BX = function () { return st.x + 5; }, BY = function () { return st.y - 13; };   /* the bow is held at chest height */
    var newWind = function () { wind = Math.round(rnd(-3, 3) * 2) / 2; };
    newWind();
    ui.innerHTML = '<button class="btn gold g3big holdbtn" id="abtn">🏹 SHOOT</button><div class="muted" style="text-align:center;margin-top:8px">The arrow flies straight, but the wind pushes it up or down. Shoot when the target lines up, plus the wind. Gold center = 10!</div>';
    var upd = function () { E.hud('🏹 Arrows ' + arrows, '⭐ ' + score, '💨 Wind ' + (wind === 0 ? 'calm' : (wind > 0 ? '⬇ ' : '⬆ ') + Math.abs(wind))); }; upd();
    function shoot() { if (flying || arrows <= 0 || !E.alive()) return; W.audio.init(); arrows--; flying = { x: BX() + 6, y: BY(), t: 0, sy: 36, x0: BX() + 6, y0: BY() }; W.audio.play('swing'); st.pose = { eyes: 'open', mouth: 'o', armF: 3, weapon: false }; upd(); }
    q('#abtn', ui).onclick = shoot; cv.addEventListener('pointerdown', shoot);
    H.update = function (dt, now) {
      var k = (now - t0) / 1000; tgt.y = 38 + Math.sin(k * 1.6) * 16 + Math.sin(k * .7) * 4;
      if (msgT) msgT = Math.max(0, msgT - dt);
      if (flying) {
        flying.t += dt; var f = Math.min(1, flying.t / 520); flying.x = flying.x0 + (tgt.x - flying.x0) * f; flying.y = flying.y0 + (flying.sy - flying.y0) * f + wind * 2.4 * f * f - Math.sin(f * Math.PI) * 5; flying.a = Math.atan2((flying.sy - flying.y0) + wind * 4.8 * f - Math.cos(f * Math.PI) * 5 * Math.PI, tgt.x - flying.x0);
        if (f >= 1) {
          var d = Math.abs(flying.y - tgt.y), pts = d < 1.6 ? 10 : d < 3.6 ? 7 : d < 5.8 ? 4 : d < 8.2 ? 1 : 0;
          score += pts; if (pts === 10) { bulls++; if (bulls >= 3) W.G.totals.bull3 = 1; }
          msg = pts === 10 ? 'BULLSEYE! +10' : pts ? '+' + pts : 'Miss!'; msgT = 1100;
          if (pts) { stuck.push({ dy: flying.y - tgt.y }); W.audio.play(pts === 10 ? 'level' : 'hit'); for (var i = 0; i < (pts === 10 ? 10 : 4); i++) E.sp(pts === 10 ? 'star' : 'sparkle', tgt.x, flying.y, { vx: rnd(-16, 16), vy: rnd(-16, -2), life: 500 }); }
          else { W.audio.play('wrong'); }
          flying = null; st.pose = { eyes: pts >= 7 ? 'happy' : 'open', mouth: pts ? 'grin' : 'frown', armF: 3, weapon: false }; newWind(); upd();
          if (arrows <= 0) E.later(function () { E.finish(score, 50); }, 900);
        }
      }
    };
    H.drawBack = function (c, now) {
      grad(c, 0, 40, '#6ab8f0', '#d0ecff'); [[24, 10], [80, 6]].forEach(function (cl) { var x = (cl[0] + now / 500) % 130 - 10; EL(c, x, cl[1], 10, 2.5, '#ffffff'); EL(c, x + 3, cl[1] - 1.5, 6, 2, '#ffffff'); });
      for (var x = 0; x < 112; x += .5) { R(c, x, 40 - 8 - 4 * Math.sin(x * .07), .5, 12, '#7aa0c8'); R(c, x, 44 - 5 * Math.sin(x * .05 + 1), .5, 10, '#4a8a5a'); }
      R(c, 0, 48, 112, GH - 48, '#6ab85a'); for (var i = 0; i < 120; i++) R(c, (i * 19.7) % 112, 49 + (i * 5.3) % (GH - 50), .5, .8, i % 2 ? '#4a9a48' : '#8ad870');
      /* lane rope + pennant line */
      for (var p = 0; p < 112; p += 3) R(c, p, 2 + Math.sin(p * .15) * 1.5, 1.5, 2, ['#ff5a7a', '#ffd84a', '#4aa8ff', '#4cd37b'][(p / 3) % 4 | 0]); LN(c, 0, 2, 112, 2, '#6a4a2a', .3);
      /* hay bales */
      [[40, GH - 8], [58, GH - 10], [50, GH - 4]].forEach(function (h) { R(c, h[0] - 5, h[1] - 4, 10, 5, '#e8c060'); for (var k = 0; k < 10; k += 1.5) R(c, h[0] - 5 + k, h[1] - 4, .5, 5, '#c8a040'); R(c, h[0] - 5, h[1] - 2, 10, .5, '#a88030'); });
      /* wind flag on a pole */
      R(c, 70, 18, .8, 30, '#8a8a9a'); var fl = Math.sin(now / 150) * .6, dir = wind === 0 ? 0 : Math.sign(wind);
      for (var j = 0; j < 8; j++) R(c, 70.8 + j, 18 + 1.5 * dir * j / 3 + Math.sin(now / 120 + j) * fl * (Math.abs(wind) > 0 ? 1 : .3), 1, 2.5 - j * .2, j % 2 ? '#ffffff' : '#ff4a4a');
      /* target on its stand */
      R(c, tgt.x - .5, 10, 1, GH - 16, '#7a5a34'); LN(c, tgt.x, GH - 6, tgt.x - 6, GH - 2, '#7a5a34', 1); LN(c, tgt.x, GH - 6, tgt.x + 6, GH - 2, '#7a5a34', 1);
      [[9, '#f4f0e8'], [7.6, '#2a2a3a'], [5.8, '#3a8aff'], [3.8, '#ff3a4a'], [1.8, '#ffd84a']].forEach(function (rg) { EL(c, tgt.x, tgt.y, rg[0] * .45, rg[0], rg[1]); });
      EL(c, tgt.x - .6, tgt.y - 2, .4, 2, 'rgba(255,255,255,.5)');
      stuck.forEach(function (s) { var y = tgt.y + s.dy; R(c, tgt.x - 7, y - .3, 7, .6, '#8a5a30'); R(c, tgt.x - 8, y - 1, 1.5, 2, '#ff4a4a'); });
    };
    H.drawFront = function (c, now) {
      var bx = BX(), by = BY(), pull = !flying && arrows > 0 ? 2.5 : 0;
      /* aim guide: the height arrows fly toward (before the wind pushes them) */
      c.globalAlpha = .35; for (var gx = tgt.x - 16; gx < tgt.x - 5; gx += 2) R(c, gx, 35.8, 1, .4, '#ffffff'); c.globalAlpha = 1;
      /* bow: curved limb, leather grip, string pulled back while an arrow is nocked */
      for (var j = -7; j <= 7; j += .5) { var bend = Math.cos(j / 7 * 1.25) * 3; R(c, bx + bend - .4, by + j, .9, .6, Math.abs(j) < 1.5 ? '#4a2c14' : '#8a5a30'); R(c, bx + bend - .4, by + j, .4, .6, '#c08a50'); }
      R(c, bx + .6, by - 7.4, 1, 1, '#d8a840'); R(c, bx + .6, by + 6.8, 1, 1, '#d8a840');
      LN(c, bx - .2, by - 7, bx - .2 - pull, by, '#f4ecd8', .35); LN(c, bx - .2 - pull, by, bx - .2, by + 7, '#f4ecd8', .35);
      if (!flying && arrows > 0) { R(c, bx - pull - .5, by - .3, 10 + pull, .6, '#8a5a30'); R(c, bx + 9.5, by - .7, 1.8, 1.4, '#c8c8d0'); R(c, bx - pull - 1.5, by - 1, 1.6, .7, '#ff4a4a'); R(c, bx - pull - 1.5, by + .3, 1.6, .7, '#ff4a4a'); }
      if (flying) { var ca = Math.cos(flying.a || 0), sa = Math.sin(flying.a || 0); LN(c, flying.x - ca * 9, flying.y - sa * 9, flying.x, flying.y, '#8a5a30', .6); R(c, flying.x - .2, flying.y - .6, 1.8, 1.2, '#c8c8d0'); R(c, flying.x - ca * 9.5 - .8, flying.y - sa * 9.5 - .8, 1.6, .7, '#ff4a4a'); R(c, flying.x - ca * 9.5 - .8, flying.y - sa * 9.5 + .3, 1.6, .7, '#ff4a4a'); }
      if (msgT) { c.globalAlpha = Math.min(1, msgT / 300); c.font = 'bold 6px monospace'; c.textAlign = 'center'; c.fillStyle = '#1a1028'; c.fillText(msg, 57.5, 12.5); c.fillStyle = msg.indexOf('BULL') === 0 ? '#ffd84a' : '#ffffff'; c.fillText(msg, 57, 12); c.globalAlpha = 1; }
    };
  };

  /* =================================================================== Rune Echo */
  GAMES.runes = function (E) {
    var st = E.st, H = E.H, GH = E.GH, cv = E.cv, ui = E.ui, seq = [], idx = 0, round = 0, phase = 'show', lit = -1, litT = 0, glyph = ['🔥', '💧', '🍃', '⭐'];
    var COLS = [['#ff6a7a', '#c8304a'], ['#6ab8ff', '#2a6ad8'], ['#6aff9a', '#2aa858'], ['#ffe06a', '#d8a020']], FREQ = [330, 392, 494, 587], STONES = [16, 38, 60, 82];
    st.x = 104; st.y = GH - 6; st.dir = -1; st.pose = { eyes: 'open', mouth: 'smile', weapon: false };
    ui.innerHTML = '<div class="g3runes">' + [0, 1, 2, 3].map(function (i) { return '<button class="btn r' + i + '" data-r="' + i + '">' + glyph[i] + '</button>'; }).join('') + '</div><div class="muted" style="text-align:center;margin-top:8px" id="rmsg">Watch the stones…</div>';
    var rmsg = q('#rmsg', ui), btns = Array.prototype.slice.call(ui.querySelectorAll('[data-r]'));
    var upd = function () { E.hud('🔮 Round ' + Math.max(1, round), 'Best possible: 12', ''); };
    function light(i, ms) { lit = i; litT = ms; tone(FREQ[i], ms / 1000 * .8, 'triangle', .1); btns.forEach(function (b, k) { b.classList.toggle('lit', k === i); }); }
    function next() { round++; if (round > 12) { E.finish(12, 12); return; } seq.push(rint(0, 3)); upd(); phase = 'show'; rmsg.textContent = 'Watch the stones…'; st.pose = { eyes: 'open', mouth: 'o', weapon: false }; var gap = Math.max(300, 620 - round * 25); seq.forEach(function (s, k) { E.later(function () { light(s, gap * .7); }, 500 + k * gap); }); E.later(function () { phase = 'input'; idx = 0; rmsg.textContent = 'Your turn! Repeat the ' + seq.length + '-rune pattern.'; st.pose = { eyes: 'open', mouth: 'smile', weapon: false }; }, 500 + seq.length * gap); }
    function press(i) {
      if (phase !== 'input' || !E.alive()) return; W.audio.init(); light(i, 260);
      if (i !== seq[idx]) { phase = 'over'; W.audio.play('wrong'); rmsg.textContent = 'Oops! That was ' + glyph[seq[idx]] + '. You reached round ' + round + '.'; st.pose = { eyes: 'sad', mouth: 'frown', weapon: false }; E.later(function () { E.finish(round - 1, 12); }, 1200); return; }
      idx++; if (idx >= seq.length) { phase = 'wait'; W.audio.play('good'); for (var k = 0; k < 6; k++) E.sp('sparkle', STONES[i], 40, { vx: rnd(-12, 12), vy: rnd(-14, -4), life: 500 }); st.pose = { eyes: 'happy', mouth: 'grin', armF: 2, armB: 2, weapon: false }; E.later(next, 700); }
    }
    btns.forEach(function (b) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); press(+b.dataset.r); }); });
    cv.addEventListener('pointerdown', function (e) { var p = E.gp(e); STONES.forEach(function (x, i) { if (Math.abs(p.x - x) < 8 && p.y > 24 && p.y < 62) press(i); }); });
    H.update = function (dt) { if (litT > 0) { litT -= dt; if (litT <= 0) { lit = -1; btns.forEach(function (b) { b.classList.remove('lit'); }); } } };
    E.later(next, 300);
    H.drawBack = function (c, now) {
      grad(c, 0, GH, '#1a1438', '#3a2a5a');
      for (var i = 0; i < 40; i++) R(c, (i * 29.3) % 112, (i * 11.7) % 30, .5, .5, Math.sin(now / 400 + i) > .5 ? '#ffffff' : '#8a8ab8');
      DC(c, 20, 10, 4, '#e8e8d8');
      for (var x = 0; x < 112; x += .5) R(c, x, 34 - 6 * Math.abs(Math.sin(x * .06)), .5, 10, '#2a2448');
      R(c, 0, 44, 112, GH - 44, '#2a3a2a'); for (var k = 0; k < 80; k++) R(c, (k * 13.7) % 112, 45 + (k * 3.3) % (GH - 46), .5, .8, k % 2 ? '#3a5a3a' : '#1a2a1a');
      EL(c, 49, 60, 46, 7, '#3a3448'); EL(c, 49, 59.5, 44, 6, '#4a4458'); for (var r = 0; r < 12; r++) { var a = r / 12 * 6.283; EL(c, 49 + Math.cos(a) * 40, 60 + Math.sin(a) * 5.5, 1.5, .8, '#5a5468'); }
      c.globalAlpha = .25 + .1 * Math.sin(now / 700); for (var r2 = 0; r2 < 24; r2++) { var a2 = r2 / 24 * 6.283 + now / 4000; R(c, 49 + Math.cos(a2) * 30, 60 + Math.sin(a2) * 4, .8, .5, '#8a6aff'); } c.globalAlpha = 1;
      /* the four standing stones */
      STONES.forEach(function (x, i) {
        var on = lit === i, base = on ? COLS[i][0] : '#6a6478', dark = on ? COLS[i][1] : '#4a4458';
        for (var j = 0; j < 30; j++) { var w = 9 - Math.max(0, (6 - j)) * .7; R(c, x - w / 2, 28 + j, w, 1, j % 7 === 3 ? dark : base); R(c, x + w / 2 - 1.5, 28 + j, 1.5, 1, dark); }
        EL(c, x, 28.5, 3.5, 1.5, base); R(c, x - 4.5, 58, 9, 1.5, '#3a3448');
        var gc = on ? '#ffffff' : '#2a2438', gy = 42;
        if (i === 0) { LN(c, x, gy - 5, x, gy + 5, gc, .8); LN(c, x, gy - 3, x + 3, gy - 5, gc, .8); LN(c, x, gy, x + 3, gy - 2, gc, .8); }
        else if (i === 1) { LN(c, x - 2, gy - 5, x - 2, gy + 5, gc, .8); LN(c, x - 2, gy - 5, x + 2, gy - 2, gc, .8); LN(c, x + 2, gy - 2, x - 2, gy, gc, .8); LN(c, x - 2, gy, x + 2, gy + 5, gc, .8); }
        else if (i === 2) { LN(c, x, gy - 5, x, gy + 5, gc, .8); LN(c, x, gy - 1, x - 3, gy - 5, gc, .8); LN(c, x, gy - 1, x + 3, gy - 5, gc, .8); }
        else { LN(c, x, gy - 5, x - 3, gy - 1, gc, .8); LN(c, x, gy - 5, x + 3, gy - 1, gc, .8); LN(c, x - 3, gy - 1, x, gy + 2, gc, .8); LN(c, x + 3, gy - 1, x, gy + 2, gc, .8); LN(c, x, gy + 2, x - 3, gy + 5, gc, .8); LN(c, x, gy + 2, x + 3, gy + 5, gc, .8); }
        if (on) { c.globalAlpha = .35; DC(c, x, 42, 12, COLS[i][0]); c.globalAlpha = 1; for (var s = 0; s < 3; s++) R(c, x - 4 + s * 4, 26 - ((now / 30 + s * 5) % 10), .5, .5, '#ffffff'); }
      });
      for (var m = 0; m < 6; m++) { var ph = ((now / 5000) + m / 6) % 1; c.globalAlpha = Math.sin(ph * Math.PI) * .7; R(c, 6 + m * 18, 62 - ph * 40, .5, .5, '#c8a8ff'); c.globalAlpha = 1; }
    };
  };

  /* =================================================================== Lava Leap */
  GAMES.leap = function (E) {
    var st = E.st, H = E.H, GH = E.GH, cv = E.cv, ui = E.ui, GROUND = GH - 14, obs = [], gems = [], v = 34, vy = 0, jumpY = 0, cleared = 0, bonus = 0, hearts = 2, inv = 0, dist = 0, spawnD = 40, scroll = 0, over = false, embers = [];
    for (var i = 0; i < 24; i++) embers.push({ x: Math.random() * 112, y: Math.random() * GH, v: rnd(4, 10) });
    st.x = 24; st.y = GROUND; st.dir = 1;
    ui.innerHTML = '<button class="btn gold g3big holdbtn" id="jbtn">⬆ JUMP</button><div class="muted" style="text-align:center;margin-top:8px">Tap to jump over lava pits and rocks. Grab the 💎 gems! Clear 30 obstacles to win.</div>';
    var upd = function () { E.hud('🔥 Cleared ' + cleared + '/30', '💎 ' + bonus, '❤️'.repeat(hearts) + '🖤'.repeat(2 - hearts)); }; upd();
    function jump() { if (over) return; W.audio.init(); if (jumpY >= -0.01) { vy = -82; W.audio.play('boing'); } }
    q('#jbtn', ui).addEventListener('pointerdown', function (e) { e.preventDefault(); jump(); }); cv.addEventListener('pointerdown', jump);
    function end() { over = true; E.finish(Math.min(30, cleared + bonus), 30); }
    H.update = function (dt, now) {
      if (over) return; var s = dt / 1000; v = 34 + Math.min(36, cleared * 1.3); dist += v * s; scroll += v * s;
      vy += 260 * s; jumpY = Math.min(0, jumpY + vy * s); if (jumpY >= 0) { vy = 0; jumpY = 0; }
      st.dy = jumpY; inv = Math.max(0, inv - dt);
      st.pose = jumpY < -1 ? { eyes: 'wide', mouth: 'grin', armF: 2, armB: 2, legs: 1 } : { eyes: inv ? 'dizzy' : 'open', mouth: 'grin', legs: Math.floor(now / 110) % 2 ? 1 : 2, armF: Math.floor(now / 110) % 2 ? 0 : 6, armB: Math.floor(now / 110) % 2 ? 6 : 0, bob: Math.floor(now / 110) % 2 ? -1 : 0 };
      if (dist >= spawnD) { dist = 0; spawnD = rnd(36, 58) - Math.min(10, cleared * .3); var pit = Math.random() < .5; obs.push(pit ? { k: 'pit', x: 118, w: rnd(8, 13) } : { k: 'rock', x: 118, w: rnd(5, 8), h: rnd(5, 8) }); if (Math.random() < .35) gems.push({ x: 118 + rnd(14, 26), y: GROUND - rnd(12, 20) }); }
      obs.forEach(function (o) { o.x -= v * s; }); gems.forEach(function (g) { g.x -= v * s; });
      for (var i = obs.length - 1; i >= 0; i--) {
        var o = obs[i], feet = -jumpY;
        if (!o.hit && st.x + 2 > o.x && st.x - 2 < o.x + o.w) {
          if ((o.k === 'rock' && feet < o.h - .5) || (o.k === 'pit' && feet < .6 && st.x > o.x + 1.5 && st.x < o.x + o.w - 1.5)) {
            if (!inv) { o.hit = 1; hearts--; inv = 1100; W.audio.play('hurt'); E.sp('puff', st.x, GROUND - 4, { vy: -8, life: 500 }); if (o.k === 'pit') { vy = -60; } upd(); if (hearts <= 0) { end(); return; } }
          }
        }
        if (!o.passed && o.x + o.w < st.x - 3) { o.passed = 1; if (!o.hit) { cleared++; W.audio.play('tap'); upd(); if (cleared >= 30) { end(); return; } } }
        if (o.x + o.w < -10) obs.splice(i, 1);
      }
      for (var j = gems.length - 1; j >= 0; j--) { var g = gems[j]; if (Math.abs(g.x - st.x) < 4 && Math.abs(g.y - (st.y + jumpY - 8)) < 7) { gems.splice(j, 1); bonus++; W.audio.play('coin'); for (var k = 0; k < 5; k++) E.sp('sparkle', g.x, g.y, { vx: rnd(-12, 12), vy: rnd(-12, -2), life: 400, col: '#7aeaff' }); upd(); } else if (g.x < -6) gems.splice(j, 1); }
      embers.forEach(function (e) { e.y -= e.v * s; e.x -= v * s * .2; if (e.y < -2 || e.x < -2) { e.y = GH + rnd(0, 6); e.x = rnd(0, 120); } });
    };
    H.drawBack = function (c, now) {
      grad(c, 0, GH - 14, '#2a0a14', '#a8301a');
      /* volcano erupting far away */
      var vx = 80; for (var j = 0; j < 34; j++) { var w = 6 + j * 1.6; R(c, vx - w / 2, 22 + j, w, 1, j % 4 ? '#3a1a1a' : '#4a2420'); }
      for (var k = 0; k < 4; k++) LN(c, vx - 1 + k * .6, 23, vx - 6 + k * 3, 56, '#ff6a2a', .5);
      for (var p = 0; p < 10; p++) { var ph = ((now / 1200) + p / 10) % 1; c.globalAlpha = 1 - ph; DC(c, vx + Math.sin(p * 2.1) * ph * 14, 22 - Math.sin(ph * Math.PI) * 14 + ph * 6, 1.2, ph < .4 ? '#ffd84a' : '#ff5a2a'); c.globalAlpha = 1; }
      c.globalAlpha = .25; DC(c, vx, 20, 10, '#ff8a3a'); c.globalAlpha = 1;
      for (var x = 0; x < 112; x += .5) { var xx = x + scroll * .3, h = 10 + 5 * Math.sin(xx * .07) + 3 * Math.sin(xx * .19); R(c, x, GH - 14 - h, .5, h, '#3a1414'); }
      /* ground + lava under it */
      R(c, 0, GROUND, 112, GH - GROUND, '#ff5a1a'); for (var y = GROUND + 4; y < GH; y += .5) R(c, 0, y, 112, .5, mix('#ff8a2a', '#c8300a', (y - GROUND) / 14));
      var seg = [], x0 = -2; obs.filter(function (o) { return o.k === 'pit'; }).sort(function (a, b) { return a.x - b.x; }).forEach(function (o) { seg.push([x0, o.x]); x0 = o.x + o.w; }); seg.push([x0, 120]);
      seg.forEach(function (sg) { if (sg[1] <= sg[0]) return; R(c, sg[0], GROUND, sg[1] - sg[0], 5, '#3a2a2a'); R(c, sg[0], GROUND, sg[1] - sg[0], .8, '#6a4a3a'); for (var q2 = Math.ceil((sg[0] + scroll) / 7) * 7 - scroll; q2 < sg[1]; q2 += 7) R(c, q2, GROUND + 1.5, .5, 2.5, '#ff6a2a'); R(c, sg[0], GROUND + 4.5, sg[1] - sg[0], .5, '#1a1010'); });
      obs.forEach(function (o) { if (o.k !== 'pit') return; for (var b = 0; b < 3; b++) { var bx = o.x + (b + .5) * o.w / 3, bp = ((now / 600) + b * .3 + o.x) % 1; DC(c, bx, GROUND + 2 - bp * 3, .6 + bp, '#ffd84a'); } c.globalAlpha = .3 + .1 * Math.sin(now / 200); R(c, o.x, GROUND - 6, o.w, 6, '#ff8a3a'); c.globalAlpha = 1; });
    };
    H.drawMid = function (c, now) {
      obs.forEach(function (o) { if (o.k !== 'rock') return; for (var j = 0; j < o.h; j += .5) { var w = o.w * (1 - Math.pow(j / o.h, 2) * .5); R(c, o.x + (o.w - w) / 2, GROUND - j, w, .5, j > o.h * .7 ? '#7a6a6a' : '#5a4a4a'); } R(c, o.x + o.w * .3, GROUND - o.h + 1, 1, 1, '#9a8a8a'); R(c, o.x + o.w * .6, GROUND - o.h * .5, .5, o.h * .4, '#ff6a2a'); });
      gems.forEach(function (g) { var b = Math.sin(now / 200 + g.x) * 1; R(c, g.x - 1.5, g.y + b - 1, 3, 2, '#3ac8ff'); R(c, g.x - 1, g.y + b + 1, 2, 1, '#2a8ad8'); R(c, g.x - .5, g.y + b + 2, 1, .5, '#2a8ad8'); R(c, g.x - 1, g.y + b - 1, 1, .6, '#ffffff'); c.globalAlpha = .3; DC(c, g.x, g.y + b, 3, '#7aeaff'); c.globalAlpha = 1; });
      if (inv && Math.floor(now / 100) % 2) st.hidden = true; else st.hidden = false;
    };
    H.drawFront = function (c, now) { embers.forEach(function (e, i) { c.globalAlpha = .7; R(c, e.x, e.y, .5, .5, i % 3 ? '#ff8a2a' : '#ffd84a'); c.globalAlpha = 1; }); };
  };
})();
} catch (e) { console.error("Warrior: games3.js failed to start", e); }
