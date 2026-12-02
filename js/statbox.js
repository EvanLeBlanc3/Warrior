/* Warrior — Stat Box
   Shows stat updates in a little box UNDER the device frame instead of a pop-up covering the screen.
   Loads after ui.js; it re-routes the app's pop-up messages and results into the box. */
(function () {
  'use strict';
  if (!window.W || !W.UI || !W.Game) return;
  var UI = W.UI;
  var q = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* icon + short label for every stat the game can change */
  var STAT = {
    hunger: ['🍖', 'Belly'], thirst: ['💧', 'Water'], fun: ['🎮', 'Fun'], energy: ['⚡', 'Energy'], hygiene: ['🫧', 'Clean'], health: ['❤️', 'Health'],
    happiness: ['😊', 'Happy'], sadness: ['😢', 'Sad'], strength: ['💪', 'Str'], wisdom: ['🧠', 'Wis'], courage: ['🦁', 'Guts'], bond: ['💞', 'Bond'],
    xp: ['✨', 'XP'], coins: ['🪙', 'Coins']
  };

  var css = [
    '#v-home #meters,#v-home #actions,#v-home #reports{margin-top:8px}',
    '#statbox{box-sizing:border-box;position:relative;width:100%;max-width:360px;margin:8px auto 0;padding:5px 9px 6px;background:linear-gradient(#2a1c58,#201348);border:2px solid var(--line,#4a3489);border-radius:14px;box-shadow:0 4px 0 #0c0620;transition:border-color .3s,box-shadow .3s}',
    '#statbox.fresh{border-color:var(--gold,#ffcf4a);box-shadow:0 4px 0 #0c0620,0 0 0 2px rgba(255,207,74,.22);animation:sbxPop .28s steps(4)}',
    '@keyframes sbxPop{from{transform:scale(.96);opacity:.55}to{transform:none;opacity:1}}',
    '.sbx-head{display:flex;align-items:center;gap:7px;height:14px;font-size:11.5px;font-weight:900;letter-spacing:.4px;text-transform:uppercase;color:var(--gold,#ffcf4a);white-space:nowrap}',
    '.sbx-t{flex:none}',
    '.sbx-note{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;color:#cbbfee;font-weight:700;font-size:10.5px;letter-spacing:0;text-transform:none}',
    '.sbx-tag{margin-left:auto;flex:none;font-size:8.5px;letter-spacing:1px;color:var(--dim,#a99bd0);background:#120a28;border-radius:6px;padding:2px 5px}',
    '#statbox.fresh .sbx-tag{color:#1d1626;background:var(--gold,#ffcf4a)}',
    '.sbx-chips{display:flex;flex-wrap:wrap;align-content:flex-start;gap:3px;margin-top:4px;min-height:37px}',
    '.sbx-c{display:inline-flex;align-items:center;gap:3px;height:17px;padding:0 5px;border-radius:7px;font-size:10px;font-weight:900;line-height:1;white-space:nowrap;background:#120a28;border:2px solid #4a3489;color:#e8e0ff}',
    '.sbx-c i{font-style:normal;font-size:10px}.sbx-c b{font-weight:800;opacity:.85}',
    '.sbx-c.p{color:#7affaa;border-color:#1e9a52}.sbx-c.n{color:#ff9ab0;border-color:#a82a48}',
    '.sbx-msg{margin-top:4px;min-height:37px;font-size:11.5px;line-height:1.25;font-weight:700;color:#eadfff;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.sbx-msg.dim{color:var(--dim,#a99bd0);font-weight:600}',
    /* small floating version, only used when the box is scrolled out of view or you are on another tab */
    '#sbx-float{position:absolute;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 72px);z-index:22;pointer-events:none;opacity:0;transform:translateY(10px);transition:opacity .2s,transform .2s}',
    '#sbx-float.on{opacity:1;transform:none}',
    '.sbx-fl{background:rgba(26,16,58,.96);border:2px solid var(--gold,#ffcf4a);border-radius:12px;padding:6px 9px;box-shadow:0 4px 0 #0c0620;font-size:11px;font-weight:700;color:#eadfff;line-height:1.3}',
    '.sbx-fl>b{color:var(--gold,#ffcf4a);text-transform:uppercase;letter-spacing:.4px;font-size:11px}',
    '.sbx-fl .sbx-chips{min-height:0;margin-top:4px}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var box = null, fl = null, fadeT = 0, flT = 0, pend = false;

  function chipsHTML(out, compact) {
    return out.map(function (o) {
      var s = STAT[o.k] || ['•', o.k], bad = o.abs ? false : (o.k === 'sadness' ? o.v > 0 : o.v < 0), cls = o.abs ? '' : (bad ? 'n' : 'p');
      var val = o.abs ? String(Math.round(o.v)) : (o.v > 0 ? '+' : '') + o.v;
      return '<span class="sbx-c ' + cls + '" title="' + esc(s[1]) + '"><i>' + s[0] + '</i>' + esc(val) + (compact ? '' : ' <b>' + esc(s[1]) + '</b>') + '</span>';
    }).join('');
  }

  function idle() {
    box.classList.remove('fresh');
    box.innerHTML = '<div class="sbx-head"><span class="sbx-t">📋 Stat box</span><span class="sbx-tag">READY</span></div><div class="sbx-msg dim">Stat changes from training, playing, sleeping and care show up here.</div>';
  }

  function paint(d) {
    var h = '<div class="sbx-head"><span class="sbx-t">' + esc(d.title) + '</span>' + (d.note ? '<span class="sbx-note">' + esc(d.note) + '</span>' : '') + '<span class="sbx-tag">JUST NOW</span></div>';
    if (d.out && d.out.length) h += '<div class="sbx-chips">' + chipsHTML(d.out, false) + '</div>';
    else h += '<div class="sbx-msg' + (d.msg ? '' : ' dim') + '">' + esc(d.msg || 'No stats changed.') + '</div>';
    box.innerHTML = h;
    /* keep the box a fixed height: if the labels need more than two rows, drop the labels and keep icon + number */
    var ch = q('.sbx-chips', box); if (ch && ch.clientHeight && ch.scrollHeight > 40) ch.innerHTML = chipsHTML(d.out, true);
    box.classList.remove('fresh'); void box.offsetWidth; box.classList.add('fresh');
    clearTimeout(fadeT); fadeT = setTimeout(function () { box.classList.remove('fresh'); var t = q('.sbx-tag', box); if (t) t.textContent = 'LAST UPDATE'; }, 6500);
  }

  function boxVisible() {
    var v = q('#v-home'); if (!box || !v || !v.classList.contains('active')) return false;
    var vr = v.getBoundingClientRect(), br = box.getBoundingClientRect();
    return br.height > 0 && br.bottom > vr.top + 6 && br.top < vr.bottom - 6;
  }

  function floatShow(d) {
    var h = '<div class="sbx-fl"><b>' + esc(d.title) + '</b>' + (d.note ? ' <span>' + esc(d.note) + '</span>' : '') + (d.msg && !(d.out && d.out.length) ? ' <span>' + esc(d.msg) + '</span>' : '') + (d.out && d.out.length ? '<div class="sbx-chips">' + chipsHTML(d.out, true) + '</div>' : '') + '</div>';
    fl.innerHTML = h; fl.classList.add('on'); clearTimeout(flT); flT = setTimeout(function () { fl.classList.remove('on'); }, 3400);
  }

  function show(d) {
    if (!box) return;
    var vis = boxVisible(); paint(d);               /* the box always holds the latest update */
    if (!vis) floatShow(d); else fl.classList.remove('on');
  }

  /* plain text pop-ups (badges, warnings, bedtime...) */
  function plain(txt) {
    var d = { title: '💬 Update', msg: txt };
    if (/unlocked/i.test(txt)) d.title = '🏅 Badge';
    else if (/sweet dreams|went to bed/i.test(txt)) { d.title = '😴 Sleeping'; d.out = [{ k: 'energy', v: W.G ? W.G.stats.energy : 0, abs: true }]; d.msg = ''; d.note = txt.replace(/\s*[🌙]\s*$/u, ''); }
    else if (/good morning/i.test(txt)) { d.title = '☀️ Awake'; d.out = [{ k: 'energy', v: W.G ? W.G.stats.energy : 0, abs: true }]; d.msg = ''; d.note = 'Good morning!'; }
    else if (/knocked out|sniffles|mess/i.test(txt)) d.title = '⚠️ Heads up';
    else if (/not enough|full|sloshing|tired|sleeping|asleep|needs|already|feels fine|overwhelmed/i.test(txt)) d.title = '✋ Not now';
    return d;
  }

  /* re-route the app's old on-screen pop-up */
  UI.toast = function (txt) {
    if (pend) return;                               /* a structured result was already shown in the box */
    show(plain(String(txt == null ? '' : txt)));
  };
  var oldT = q('#toast'); if (oldT) oldT.style.display = 'none';

  /* structured results from care actions and mini-games */
  var ICON = { feed: '🍽️', drink: '🥤', trainAction: '💪', clean: '🫧', heal: '💚', pet: '💗' };
  var NAME = { trainAction: 'Training', clean: 'Cleaned up', heal: 'Healed', pet: 'Petted' };
  ['feed', 'drink', 'trainAction', 'clean', 'heal', 'pet'].forEach(function (k) {
    var f = W.Game[k]; if (typeof f !== 'function') return;
    W.Game[k] = function () {
      var r = f.apply(this, arguments);
      try { if (r && r.ok) { show({ title: ICON[k] + ' ' + (r.name || NAME[k]), note: r.note || '', out: r.out || [] }); pend = true; setTimeout(function () { pend = false; }, 0); } } catch (e) { }
      return r;
    };
  });
  var fg = W.Game.finishGame;
  if (typeof fg === 'function') W.Game.finishGame = function (id) {
    var r = fg.apply(this, arguments);
    try { var g = (W.MG && W.MG.GAMES && W.MG.GAMES[id]) || {}; show({ title: '🎮 ' + (g.name || 'Game'), note: arguments[1] + '/' + arguments[2] + (r && r.perfect ? ' · Perfect!' : ''), out: (r && r.out) || [] }); } catch (e) { }
    return r;
  };

  /* build the box right under the device frame */
  function sync() { if (!box) return; var m = q('#meters'); box.style.maxWidth = (m && m.style.maxWidth) || '360px'; }
  var dev = q('#device');
  if (dev) {
    box = document.createElement('div'); box.id = 'statbox'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite');
    dev.insertAdjacentElement('afterend', box);
    fl = document.createElement('div'); fl.id = 'sbx-float'; (q('#app') || document.body).appendChild(fl);
    idle(); sync();
    var m = q('#meters'); if (m && window.MutationObserver) new MutationObserver(sync).observe(m, { attributes: true, attributeFilter: ['style'] });
    window.addEventListener('resize', function () { setTimeout(sync, 80); });
  }
})();
