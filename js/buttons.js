/* Warrior — button feel (v4.9)
   1. Every button visibly presses down the instant your finger touches it (iPhone Safari ignores the
      normal "pressed" style unless a page asks for it, so most buttons never looked pressed).
      The bottom tab bar had no pressed look at all; now it does.
   2. Tabs light up the moment you tap them, instead of after the screen transition.
   3. Tapping a tab again while a transition is still running no longer stacks up a second transition;
      a tap on a different tab is remembered and opens right after.
   4. No double-tap-zoom wait on any button.
   Loads after ui.js. */
(function () {
  'use strict';
  if (!window.W || !W.UI) return;
  const SEL = 'button, .btn, .act, .rep, .listbtn, .pick, .wcard, .scn, .thm, .gcard, .rcard, .sw, .toggle, .bcell, #tabs button';
  const st = document.createElement('style'); st.id = 'press-css';
  st.textContent = [
    'button,.btn,.act,.rep,.listbtn,.pick,.wcard,.scn,.thm,.gcard,.rcard,.sw,.toggle,.bcell{touch-action:manipulation;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}',
    /* chunky 3D buttons: sink into their bottom border */
    '.btn.is-pressed,.act.is-pressed,.rep.is-pressed{transform:translateY(3px)!important;border-bottom-width:2px!important;filter:brightness(.9)}',
    '.act.is-pressed{margin-bottom:3px}',
    '.listbtn.is-pressed{transform:translateY(2px)!important;border-bottom-width:2px!important;filter:brightness(.9)}',
    /* flat buttons: squish a little */
    '.pick.is-pressed,.wcard.is-pressed,.scn.is-pressed,.thm.is-pressed,.gcard.is-pressed,.rcard.is-pressed,.bcell.is-pressed,.toggle.is-pressed{transform:scale(.95)!important;filter:brightness(.88)}',
    '.sw.is-pressed{transform:scale(.9)!important}',
    /* the tab bar */
    '#tabs button{transition:transform .06s ease-out,background .12s,color .12s}',
    '#tabs button.is-pressed{transform:translateY(2px) scale(.93)!important;background:rgba(0,0,0,.28)!important;box-shadow:inset 0 3px 0 rgba(0,0,0,.35),inset 0 0 0 2px var(--line)!important}',
    '#tabs button.is-pressed .ti img{opacity:1;filter:none}',
    '#tb-weather.is-pressed,#tb-coins.is-pressed,#scn-btn.is-pressed,#tb-name.is-pressed{transform:translateY(1px) scale(.95)}',
    'button.is-pressed:not(.btn):not(.act):not(.rep):not(.listbtn):not(.pick):not(.wcard):not(.scn):not(.thm):not(.gcard):not(.rcard):not(.sw):not(.toggle):not(.bcell){transform:scale(.94);filter:brightness(.9)}'
  ].join('\n');
  document.head.appendChild(st);

  /* ---------- 1. instant pressed look ---------- */
  const MIN = 110;                       /* a quick tap still shows the press for a moment */
  let cur = null, downAt = 0, sx = 0, sy = 0;
  const release = () => {
    const el = cur; if (!el) return; cur = null;
    const wait = Math.max(0, MIN - (performance.now() - downAt));
    setTimeout(() => el.classList.remove('is-pressed'), wait);
  };
  document.addEventListener('pointerdown', e => {
    const el = e.target.closest && e.target.closest(SEL + ', #tb-weather, #tb-coins, #tb-name');
    if (!el || el.disabled) return;
    if (cur && cur !== el) cur.classList.remove('is-pressed');
    cur = el; downAt = performance.now(); sx = e.clientX; sy = e.clientY;
    el.classList.add('is-pressed');
    /* tabs: light up right away */
    if (el.parentElement && el.parentElement.id === 'tabs') tabTouch(el);
  }, { capture: true, passive: true });
  document.addEventListener('pointermove', e => { if (cur && Math.hypot(e.clientX - sx, e.clientY - sy) > 12) release(); }, { capture: true, passive: true });   /* scrolling, not tapping */
  ['pointerup', 'pointercancel', 'blur'].forEach(ev => (ev === 'blur' ? window : document).addEventListener(ev, release, { capture: true, passive: true }));
  document.addEventListener('touchstart', () => { }, { passive: true });   /* lets iPhone Safari use :active styles too */

  /* ---------- 2 & 3. tabs ---------- */
  let wiping = 0, queued = null;
  const wipe0 = W.UI.wipe;
  W.UI.wipe = function () {
    wiping++;
    let p; try { p = wipe0.apply(this, arguments); } catch (e) { wiping--; throw e; }
    const done = () => { wiping = Math.max(0, wiping - 1); if (!wiping && queued) { const b = queued; queued = null; setTimeout(() => b.click(), 0); } };
    if (p && p.then) p.then(done, done); else done();
    return p;
  };
  const activeTab = () => document.querySelector('#tabs button.active');
  let shown = null;
  function tabTouch(b) {
    /* highlight the tab you touched; the screen follows a moment later */
    shown = activeTab();
    document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('active', x === b));
  }
  function wrapTabs() {
    document.querySelectorAll('#tabs button').forEach(b => {
      if (b._wrapped || !b.onclick) return; b._wrapped = true;
      const orig = b.onclick;
      b.onclick = function (ev) {
        const view = document.getElementById('v-' + b.dataset.tab), onIt = view && view.classList.contains('active');
        if (wiping) { if (!onIt) queued = b; return; }         /* don't stack transitions */
        if (onIt) { document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('active', x === b)); return; }
        return orig.call(this, ev);
      };
    });
  }
  /* if a tap gets cancelled (finger slid off), put the highlight back on the real tab */
  document.addEventListener('pointercancel', () => { if (shown) { const real = document.querySelector('.view.active'); if (real) document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('active', 'v-' + x.dataset.tab === real.id)); shown = null; } }, true);
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', () => setTimeout(wrapTabs, 0)); else wrapTabs();
  setTimeout(wrapTabs, 1500);
})();
