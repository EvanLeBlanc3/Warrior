/* Warrior — Day-indexed Journal
   Replaces the plain scrolling journal with a day-by-day index:
   - a scrollable strip of every Warrior day, jump to a day number or a calendar date
   - a summary of the day (good / bad / growth / care / level / badges) and the day's stats
   - filters, an "All days" view, and previous / next day buttons
   Loads after ui.js. It takes over whatever the old journal draws into #v-journal. */
(function () {
  'use strict';
  if (!window.W || !W.Game) return;
  var host = document.getElementById('v-journal'); if (!host) return;
  var DAY = 864e5;
  var q = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- keep much more history (old cap was 400 entries) ----------
     Random "event" lines (butterflies, coins...) can repeat all day, so only a handful per day are written down,
     and when the journal is full the oldest events are dropped first, so real moments from old days survive. */
  W.Game.log = function (k, txt) {
    var G = W.G; if (!G) return; G.journal = G.journal || [];
    var now = Date.now(), i;
    if (k === 'event' && G.born) {
      var d = Math.floor((now - G.born) / DAY), n = 0;
      for (i = 0; i < G.journal.length; i++) { var e = G.journal[i]; if (Math.floor((e.t - G.born) / DAY) < d) break; if (e.k === 'event') n++; }
      if (n >= 10) return;
    }
    G.journal.unshift({ t: now, k: k, txt: txt });
    var CAP = 3000;
    if (G.journal.length > CAP) {
      for (i = G.journal.length - 1; i >= 0 && G.journal.length > CAP; i--) if (G.journal[i].k === 'event') G.journal.splice(i, 1);
      if (G.journal.length > CAP) G.journal.length = CAP;
    }
  };

  /* ---------- end-of-day stat snapshots (from now on) ---------- */
  var lastSnap = 0, tick0 = W.Game.tick;
  W.Game.tick = function (now) {
    var r = tick0.apply(this, arguments);
    try {
      var G = W.G;
      if (G && G.stage === 'alive' && !G.needsName && G.born && now - lastSnap > 15000) {
        lastSnap = now; var d = Math.max(0, Math.floor((now - G.born) / DAY)), S = G.stats; G.dayStats = G.dayStats || {};
        G.dayStats[d] = { lv: G.level, st: Math.round(S.strength), wi: Math.round(S.wisdom), co: Math.round(S.courage), bo: Math.round(S.bond), ha: Math.round(S.happiness), en: Math.round(S.energy), c: G.coins };
      }
    } catch (e) { }
    return r;
  };

  /* ---------- helpers ---------- */
  var KINDS = {
    good: { i: '⭐', n: 'Good', f: ['good'] }, bad: { i: '☠️', n: 'Bad', f: ['bad'] }, growth: { i: '🌱', n: 'Growth', f: ['growth', 'stage'] },
    care: { i: '🍖', n: 'Care', f: ['care'] }, level: { i: '⬆️', n: 'Level', f: ['level'] }, badge: { i: '🏅', n: 'Badges', f: ['badge'] }, event: { i: '🎁', n: 'Events', f: ['event'] }
  };
  var ICON = { good: '⭐', bad: '☠️', growth: '🌱', stage: '🎖️', level: '⬆️', care: '🍖', event: '🎁', badge: '🏅' };
  function groupOf(k) { return k === 'stage' ? 'growth' : (KINDS[k] ? k : 'event'); }
  var dayOf = function (t) { return Math.max(0, Math.floor((t - W.G.born) / DAY)); };
  var dayStart = function (d) { return W.G.born + d * DAY; };
  var fDate = function (t) { return new Date(t).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); };
  var fShort = function (t) { return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };
  var fTime = function (t) { return new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var ymd = function (t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };

  /* ---------- state (kept between visits) ---------- */
  var sel = 'today', filt = 'all', allShown = 14, rendering = false, leftTab = false;

  function build() {
    var G = W.G, by = {}, maxD = Math.max(G.age || 0, dayOf(Date.now()));
    (G.journal || []).forEach(function (e) {
      var d = dayOf(e.t); if (d > maxD) maxD = d; (by[d] = by[d] || []).push(e);
    });
    Object.keys(by).forEach(function (d) { by[d].sort(function (a, b) { return a.t - b.t; }); });
    return { by: by, maxD: maxD, today: Math.max(G.age || 0, dayOf(Date.now())) };
  }
  function keep(list) { if (filt === 'all') return list; var ok = KINDS[filt].f; return list.filter(function (e) { return ok.indexOf(e.k) >= 0; }); }

  function rowHTML(e) {
    return '<div class="jrow ' + esc(e.k) + '"><div class="ji">' + (ICON[e.k] || '•') + '</div><div class="grow"><div class="jtxt">' + esc(e.txt) + '</div><div class="jt">' + fTime(e.t) + '</div></div></div>';
  }
  function countsHTML(list) {
    var c = {}; list.forEach(function (e) { var g = groupOf(e.k); c[g] = (c[g] || 0) + 1; });
    return Object.keys(KINDS).filter(function (k) { return c[k]; }).map(function (k) { return '<span class="jx-c" title="' + KINDS[k].n + '">' + KINDS[k].i + ' ' + c[k] + '</span>'; }).join('');
  }
  function statsHTML(d) {
    var s = (W.G.dayStats || {})[d]; if (!s) return '';
    var t = [['🏆', 'Level', s.lv], ['💪', 'Strength', s.st], ['🧠', 'Wisdom', s.wi], ['🦁', 'Courage', s.co], ['💞', 'Bond', s.bo], ['😊', 'Happy', s.ha], ['🪙', 'Coins', s.c]];
    return '<div class="jx-stats"><div class="jx-sl">' + (d === build().today ? 'Stats so far today' : 'Stats at the end of the day') + '</div><div class="jx-st">' + t.map(function (x) { return '<span><i>' + x[0] + '</i><b>' + x[2] + '</b><small>' + x[1] + '</small></span>'; }).join('') + '</div></div>';
  }

  function render() {
    var G = W.G; if (!G || !G.born) return;
    if (leftTab) { sel = 'today'; allShown = 14; leftTab = false; }
    var B = build(), cur = sel === 'today' ? B.today : sel === 'all' ? null : Math.min(sel, B.maxD);
    var strip = '';
    for (var d = 0; d <= B.maxD; d++) {
      var es = B.by[d] || [], n = es.length, hot = es.some(function (e) { return e.k === 'stage' || e.k === 'level'; }), goodBad = es.some(function (e) { return e.k === 'bad'; }) ? '☠️' : es.some(function (e) { return e.k === 'good'; }) ? '⭐' : '';
      strip += '<button class="jx-d' + (cur === d ? ' on' : '') + (n ? '' : ' empty') + (d === B.today ? ' today' : '') + '" data-d="' + d + '"><b>' + (d === 0 ? '🥚' : d) + '</b><small>' + fShort(dayStart(d)) + '</small><i>' + (hot ? '🎖️' : goodBad || (n ? '·' : '')) + '</i></button>';
    }
    var filters = '<button class="jx-f' + (filt === 'all' ? ' on' : '') + '" data-f="all">All</button>' + Object.keys(KINDS).map(function (k) { return '<button class="jx-f' + (filt === k ? ' on' : '') + '" data-f="' + k + '">' + KINDS[k].i + ' ' + KINDS[k].n + '</button>'; }).join('');
    var body = '';
    if (cur !== null) {
      var all = B.by[cur] || [], list = keep(all), t0 = dayStart(cur);
      body += '<div class="jx-sum"><div class="jx-sumhead"><span>' + all.length + ' ' + (all.length === 1 ? 'entry' : 'entries') + (filt !== 'all' ? ' · showing ' + list.length : '') + '</span><span class="jx-cs">' + countsHTML(all) + '</span></div>' + statsHTML(cur) + '</div>';
      body += list.length ? '<div class="card jx-list">' + list.map(rowHTML).join('') + '</div>' : '<div class="jx-empty">' + (all.length ? 'Nothing matches this filter on this day.' : (cur > B.today ? 'This day has not happened yet.' : 'A quiet day. Nothing was written down.')) + '</div>';
      var nav = '<div class="jx-nav"><button class="jx-ar" data-go="prev"' + (cur <= 0 ? ' disabled' : '') + ' aria-label="Previous day">◀</button><div class="jx-title"><b>' + (cur === 0 ? 'Hatch day' : 'Day ' + cur) + (cur === B.today ? ' <em>TODAY</em>' : '') + '</b><span>' + fDate(t0) + '</span></div><button class="jx-ar" data-go="next"' + (cur >= B.today ? ' disabled' : '') + ' aria-label="Next day">▶</button></div>';
      body = nav + body;
    } else {
      var shown = 0, html = '';
      for (var dd = B.maxD; dd >= 0 && shown < allShown; dd--) {
        var l2 = keep(B.by[dd] || []); if (!l2.length) continue; shown++;
        html += '<div class="jx-grp"><button class="jx-gh" data-d="' + dd + '"><b>' + (dd === 0 ? 'Hatch day' : 'Day ' + dd) + '</b><span>' + fDate(dayStart(dd)) + '</span><em>' + (B.by[dd] || []).length + ' ›</em></button><div class="card jx-list">' + l2.map(rowHTML).join('') + '</div></div>';
      }
      var remaining = 0; for (var d3 = B.maxD; d3 >= 0; d3--) if (keep(B.by[d3] || []).length) remaining++;
      body = '<div class="jx-sumhead" style="margin:8px 2px"><span>' + remaining + ' day' + (remaining === 1 ? '' : 's') + ' with entries</span></div>' + (html || '<div class="jx-empty">Nothing here yet.</div>') + (remaining > shown ? '<button class="btn block" data-more="1" style="margin:6px 0 4px">Show older days</button>' : '');
    }
    var max = B.today, dmin = ymd(G.born), dmax = ymd(Math.max(Date.now(), dayStart(max) + DAY - 1));
    var html2 = '<div class="jx"><h2 class="sec" style="margin-top:6px">' + esc(G.name || 'Warrior') + "'s Journal</h2>"
      + '<div class="jx-strip" id="jx-strip">' + strip + '</div>'
      + '<div class="jx-tools"><button class="jx-b' + (cur === B.today && sel === 'today' ? ' on' : '') + '" data-go="today">📍 Today</button><button class="jx-b' + (cur === null ? ' on' : '') + '" data-go="all">📚 All days</button>'
      + '<label class="jx-in"><span>Day</span><input type="number" inputmode="numeric" min="0" max="' + max + '" id="jx-num" placeholder="#"><button data-go="num" aria-label="Go to day">Go</button></label>'
      + '<label class="jx-in jx-date"><span>Date</span><input type="date" id="jx-date" min="' + dmin + '" max="' + dmax + '"' + (cur !== null ? ' value="' + ymd(dayStart(cur) + DAY - 60000) + '"' : '') + '></label></div>'
      + '<div class="jx-filters">' + filters + '</div>' + body + '</div>';
    rendering = true; mo.disconnect(); var keepScroll = host.scrollTop; host.innerHTML = html2; mo.observe(host, { childList: true }); rendering = false; host.scrollTop = keepScroll;
    bind(B);
    var on = q('.jx-d.on', host); if (on && on.scrollIntoView) { var st = q('#jx-strip', host); st.scrollLeft = on.offsetLeft - st.clientWidth / 2 + on.clientWidth / 2; }
    if (cur === null) { var td = q('.jx-d.today', host), st2 = q('#jx-strip', host); if (td) st2.scrollLeft = td.offsetLeft; }
  }

  function bind(B) {
    var go = function (d) { sel = d === B.today ? 'today' : d; try { W.audio && W.audio.play('tap'); } catch (e) { } host.scrollTop = 0; render(); };
    qa('.jx-d,.jx-gh', host).forEach(function (b) { b.onclick = function () { go(+b.getAttribute('data-d')); }; });
    qa('[data-go]', host).forEach(function (b) {
      b.onclick = function () {
        var g = b.getAttribute('data-go'), cur = sel === 'today' ? B.today : sel === 'all' ? B.today : sel;
        if (g === 'today') { sel = 'today'; render(); } else if (g === 'all') { sel = 'all'; allShown = 14; host.scrollTop = 0; render(); }
        else if (g === 'prev') go(Math.max(0, cur - 1)); else if (g === 'next') go(Math.min(B.today, cur + 1));
        else if (g === 'num') { var v = parseInt(q('#jx-num', host).value, 10); if (isNaN(v)) return; go(Math.max(0, Math.min(B.today, v))); }
      };
    });
    var num = q('#jx-num', host); if (num) num.onkeydown = function (e) { if (e.key === 'Enter') q('[data-go=num]', host).click(); };
    var dt = q('#jx-date', host);
    if (dt) dt.onchange = function () {
      if (!dt.value) return; var p = dt.value.split('-'), endOfDate = new Date(+p[0], +p[1] - 1, +p[2], 23, 59, 0).getTime();
      go(Math.max(0, Math.min(B.today, Math.floor((endOfDate - W.G.born) / DAY))));
    };
    qa('.jx-f', host).forEach(function (b) { b.onclick = function () { filt = b.getAttribute('data-f'); try { W.audio && W.audio.play('select'); } catch (e) { } render(); }; });
    var more = q('[data-more]', host); if (more) more.onclick = function () { allShown += 14; render(); };
  }

  /* ---------- take over the old journal render ---------- */
  var mo = new MutationObserver(function () { if (rendering) return; if (q('.jx', host)) return; try { render(); } catch (e) { console.error(e); } });
  mo.observe(host, { childList: true });
  /* coming back to the tab from another tab starts on today again */
  new MutationObserver(function () { if (!host.classList.contains('active')) leftTab = true; }).observe(host, { attributes: true, attributeFilter: ['class'] });
  if (host.childElementCount && !q('.jx', host)) { try { render(); } catch (e) { } }

  /* ---------- styles ---------- */
  var css = [
    '.jx-strip{display:flex;gap:6px;overflow-x:auto;padding:4px 2px 9px;margin:0 -2px;-webkit-overflow-scrolling:touch;scroll-behavior:smooth;position:relative}',
    '.jx-d{flex:none;width:54px;padding:5px 2px 4px;border-radius:12px;background:#120a28;border:2px solid var(--line,#4a3489);display:flex;flex-direction:column;align-items:center;gap:1px;color:var(--ink,#f4ecff)}',
    '.jx-d b{font-size:15px;line-height:1.1;font-weight:900}.jx-d small{font-size:8.5px;color:var(--dim,#a99bd0);font-weight:800;letter-spacing:.2px;white-space:nowrap}.jx-d i{font-style:normal;font-size:10px;height:12px;line-height:12px}',
    '.jx-d.empty{opacity:.5}.jx-d.today{border-color:var(--teal,#3de0c2)}',
    '.jx-d.on{background:linear-gradient(#4a35a0,#2a1c58);border-color:var(--gold,#ffcf4a);box-shadow:0 0 0 2px rgba(255,207,74,.3);opacity:1}.jx-d.on small{color:#fff}',
    '.jx-tools{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px}',
    '.jx-b{padding:7px 10px;border-radius:10px;background:var(--panel,#261848);border:2px solid var(--line,#4a3489);font-size:11px;font-weight:900;letter-spacing:.4px;text-transform:uppercase;color:var(--ink,#f4ecff)}',
    '.jx-b.on{background:var(--purple,#9a6bff);border-color:#d6c4ff}',
    '.jx-in{display:flex;align-items:center;gap:5px;background:var(--panel,#261848);border:2px solid var(--line,#4a3489);border-radius:10px;padding:3px 4px 3px 8px;font-size:10.5px;font-weight:900;letter-spacing:.4px;text-transform:uppercase;color:var(--dim,#a99bd0)}',
    '.jx-in input{width:58px;background:#120a28;border:2px solid var(--line,#4a3489);border-radius:7px;color:var(--ink,#f4ecff);padding:4px 6px;font-size:14px;font-family:inherit;outline:none}',
    '.jx-in input:focus{border-color:var(--gold,#ffcf4a)}',
    '.jx-in button{padding:5px 8px;border-radius:7px;background:var(--gold,#ffcf4a);color:#3a2200;font-weight:900;font-size:11px}',
    '.jx-date input{width:128px;padding:3px 4px;font-size:12px;color-scheme:dark}',
    '.jx-filters{display:flex;gap:5px;overflow-x:auto;padding:2px 1px 8px;-webkit-overflow-scrolling:touch}',
    '.jx-f{flex:none;padding:5px 9px;border-radius:9px;background:#120a28;border:2px solid var(--line,#4a3489);font-size:10.5px;font-weight:800;color:var(--ink,#f4ecff);white-space:nowrap}',
    '.jx-f.on{background:var(--purple,#9a6bff);border-color:#d6c4ff}',
    '.jx-nav{display:flex;align-items:center;gap:8px;margin:2px 0 8px}',
    '.jx-ar{width:42px;height:42px;border-radius:12px;background:linear-gradient(#4a35a0,#35247a);border:2px solid #6d54c8;border-bottom-width:5px;font-size:16px;color:var(--ink,#f4ecff);flex:none}',
    '.jx-ar:active{transform:translateY(3px);border-bottom-width:2px}.jx-ar[disabled]{opacity:.35;pointer-events:none}',
    '.jx-title{flex:1;text-align:center;min-width:0}.jx-title b{display:block;font-size:19px;letter-spacing:1px;color:var(--gold,#ffcf4a);text-shadow:2px 2px 0 #5a2a00;text-transform:uppercase}',
    '.jx-title em{font-style:normal;font-size:9px;letter-spacing:1px;background:var(--teal,#3de0c2);color:#06322b;padding:2px 6px;border-radius:6px;vertical-align:3px;margin-left:4px;text-shadow:none}',
    '.jx-title span{font-size:11.5px;color:var(--dim,#a99bd0);font-weight:700}',
    '.jx-sum{background:var(--panel,#261848);border:2px solid var(--line,#4a3489);border-radius:14px;padding:8px 10px;margin-bottom:8px}',
    '.jx-sumhead{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;font-weight:800;color:var(--dim,#a99bd0);text-transform:uppercase;letter-spacing:.4px}',
    '.jx-cs{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}.jx-c{background:#120a28;border:2px solid var(--line,#4a3489);border-radius:7px;padding:1px 5px;font-size:10.5px;color:var(--ink,#f4ecff);letter-spacing:0}',
    '.jx-stats{margin-top:8px;border-top:2px dashed #2f2160;padding-top:7px}.jx-sl{font-size:9.5px;font-weight:900;letter-spacing:1.2px;color:var(--teal,#3de0c2);text-transform:uppercase;margin-bottom:5px}',
    '.jx-st{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.jx-st span{display:flex;flex-direction:column;align-items:center;background:#120a28;border-radius:8px;padding:4px 0 3px}',
    '.jx-st i{font-style:normal;font-size:13px;line-height:1.1}.jx-st b{font-size:12.5px;line-height:1.2}.jx-st small{font-size:7.5px;color:var(--dim,#a99bd0);font-weight:800}',
    '.jx-list{padding:4px 12px!important}.jx-list .jrow:last-child{border-bottom:0}',
    '.jx-empty{text-align:center;color:var(--dim,#a99bd0);font-size:12.5px;padding:34px 10px;line-height:1.5}',
    '.jx-grp{margin-bottom:6px}.jx-gh{width:100%;display:flex;align-items:center;gap:8px;padding:8px 4px 6px;text-align:left;color:var(--ink,#f4ecff)}',
    '.jx-gh b{font-size:15px;color:var(--gold,#ffcf4a);text-shadow:2px 2px 0 #5a2a00;letter-spacing:.8px;text-transform:uppercase}.jx-gh span{font-size:11px;color:var(--dim,#a99bd0);font-weight:700}.jx-gh em{margin-left:auto;font-style:normal;font-size:10.5px;color:var(--teal,#3de0c2);font-weight:900}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
