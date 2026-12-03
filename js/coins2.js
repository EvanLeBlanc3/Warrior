/* Warrior — v4.1: swap every 🪙 emoji in the app (Rename sheet, Settings, shop lists, pop-ups…)
   for the game's own gold pixel coin. iPhone draws 🪙 so small it looks like a little moon. Loads last. */
(function () {
  'use strict';
  if (!window.W || !W.iconImg || !window.MutationObserver) return;
  const COIN = '\uD83E\uDE99', SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, SELECT: 1, TITLE: 1 };
  const st = document.createElement('style');
  st.textContent = '.wpc2{display:inline-block;width:1em;height:1em;vertical-align:-.15em;line-height:0}.wpc2 img,.wpc2 canvas{width:100%!important;height:100%!important;image-rendering:pixelated}';
  document.head.appendChild(st);
  let busy = false;
  function swap(root) {
    if (busy || !root) return; busy = true;
    try {
      const walker = document.createTreeWalker(root.nodeType === 3 ? root.parentNode || document.body : root, NodeFilter.SHOW_TEXT, {
        acceptNode: n => n.nodeValue.indexOf(COIN) < 0 || (n.parentNode && SKIP[n.parentNode.nodeName]) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
      });
      const hits = []; while (walker.nextNode()) hits.push(walker.currentNode);
      hits.forEach(n => {
        const parts = n.nodeValue.split(COIN), frag = document.createDocumentFragment();
        parts.forEach((p, i) => { if (p) frag.appendChild(document.createTextNode(p)); if (i < parts.length - 1) { const s = document.createElement('span'); s.className = 'wpc2'; s.innerHTML = W.iconImg('coin', 1); frag.appendChild(s); } });
        n.parentNode.replaceChild(frag, n);
      });
    } catch (e) { } finally { busy = false; }
  }
  new MutationObserver(ms => { if (busy) return; const seen = new Set(); ms.forEach(m => { const t = m.type === 'characterData' ? m.target.parentNode : m.target; if (t && !seen.has(t)) { seen.add(t); swap(t); } }); })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
  swap(document.body);
})();
