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
