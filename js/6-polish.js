/* Warrior — 6-polish.js
   Button feel, quiet mini-games, extra chatter and the hit indicator.
   Contains, in load order: buttons.js, quiet.js, chatter.js, hitfx.js.
   Each section starts with a ===== FILE: name.js ===== marker so things are easy to find.
   One section failing no longer stops the rest of this file. */
'use strict';

/* ===================================== FILE: buttons.js ===================================== */
try {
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
} catch (e) { console.error("Warrior: buttons.js failed to start", e); }

/* ===================================== FILE: quiet.js ===================================== */
try {
/* Warrior — v5.0. Loads last.
   1. Quiet mini-games: while a mini-game is open, the home screen behind it is completely paused.
      No songs, monsters, visitors, accidents, thunder, footsteps, chatter or "slime mess" alerts.
      Anything important that happened (like a mess appearing) is shown after you finish the game.
   2. The "mess" left by slimes is now drawn as a goo puddle (no eyes, doesn't wiggle like a creature),
      so it can't be mistaken for a monster that's stuck. Tap Clean to wipe it up. */
(function () {
  'use strict';
  if (!window.W || !W.Anim) return;
  const A = W.Anim, inGame = () => !!document.querySelector('#overlay-root .mg-screen');

  /* ---------- 1. pause the home screen during mini-games ---------- */
  let paused = false, held = [];
  const upd0 = A.update;
  A.update = function (now, G, env) {
    if (inGame()) {
      if (!paused) {
        paused = true;
        try { if (W.Bard && W.Bard.playing && W.Bard.playing.who === 'anim') W.Bard.stop(); } catch (e) { }
      }
      A.last = now;                                   /* no time jump when the game closes */
      return;
    }
    if (paused) { paused = false; resume(); }
    return upd0.apply(this, arguments);
  };
  const rend0 = A.render;
  A.render = function () { if (inGame()) return W.moodOf ? W.moodOf(W.G) : null; return rend0.apply(this, arguments); };

  /* hold back home-screen events while a game is open */
  if (W.bus && W.bus.emit) {
    const emit0 = W.bus.emit.bind(W.bus);
    W.bus.emit = function (ev) {
      if (inGame()) {
        if (ev === 'mess') { held.push(Array.prototype.slice.call(arguments)); return; }
        if (ev === 'say' || ev === 'anim') return;    /* idle chatter / reactions: skip */
      }
      return emit0.apply(null, arguments);
    };
    W.bus._emit0 = emit0;
  }
  function resume() {
    const q = held; held = [];
    q.forEach((a, i) => setTimeout(() => { try { W.bus._emit0.apply(null, a); } catch (e) { } }, 700 + i * 1200));
  }
  /* monsters, visitors and accidents already wait for the home screen; push their timers back a bit after a game */
  const mo = new MutationObserver(() => {
    if (!inGame()) {
      const now = performance.now();
      if (W.Enemies && W.Enemies.nextAt && W.Enemies.nextAt < now + 6000) W.Enemies.nextAt = now + 6000;
      if (W.Visitors && W.Visitors.nextAt && W.Visitors.nextAt < now + 6000) W.Visitors.nextAt = now + 6000;
    }
  });
  const ov = document.getElementById('overlay-root'); if (ov) mo.observe(ov, { childList: true });

  /* ---------- 2. slime mess = a goo puddle ---------- */
  W.drawMess = function (ctx, x, y, t, i) {
    ctx.save(); ctx.scale(2, 2);
    const P = (c, X, Y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(X * 2) / 2, Math.round(Y * 2) / 2, w, h); };
    const shape = [[-6, 2, 13, 1.5], [-5, 1, 11, 1], [-4, .5, 7, .5], [3, .5, 2.5, .5], [-7.5, 2.5, 3, 1], [5, 2.5, 3, 1]];
    shape.forEach(r => P('#1f6a34', r[0] + x, r[1] + y, r[2], r[3]));                 /* dark rim */
    P('#38b85a', x - 5, y + 1.5, 10, 1); P('#38b85a', x - 4, y + 1, 6, .5); P('#38b85a', x - 7, y + 2.5, 2.5, .5); P('#38b85a', x + 5, y + 2.5, 2.5, .5);
    P('#5ad87a', x - 3.5, y + 1.5, 5, .5);                                              /* wet top */
    P('#c8ffd8', x - 3, y + 1, 1.5, .5); P('#c8ffd8', x + 2, y + 2, .5, .5);           /* shine */
    /* a couple of drips and a slow bubble, so it reads as goo */
    P('#2a8a44', x + 7.5, y + 3, 1, .5); P('#2a8a44', x - 8.5, y + 3, 1, .5);
    const ph = ((t / 1800) + i * .37) % 1;
    if (ph < .7) { const r = .5 + ph; ctx.globalAlpha = .9 - ph; P('#9af0b4', x - 1 + i, y + .5 - ph * 2, r, r); ctx.globalAlpha = 1; }
    ctx.restore();
  };
})();
} catch (e) { console.error("Warrior: quiet.js failed to start", e); }

/* ===================================== FILE: chatter.js ===================================== */
try {
/* Warrior — more things to say (v5.1)
   Hundreds of new lines for the Warrior: at random, about the weather, and in monster fights.
   What they say grows up with them: wide-eyed curiosity as a hatchling, excited kid chatter, moody teen lines,
   steady adult lines, and wise (and slightly grumpy) elder lines.
   At night, in fog and storms, or in spooky places, some lines get creepy.
   Loads after anim.js, enemies.js and visitors.js. */
(function () {
  'use strict';
  if (!window.W || !W.Anim) return;
  const A = W.Anim, pick = a => a[Math.floor(Math.random() * a.length)];
  const stageOf = W.lifeStage || (G => { const a = (G && G.age) || 0; return a < 4 ? 'baby' : a < 12 ? 'kid' : a < 25 ? 'teen' : a < 60 ? 'adult' : 'elder'; });
  const fill = (s, G) => s.replace(/\{me\}/g, G.name || 'me');

  /* ---------- random thoughts, by life stage ---------- */
  const RANDOM = {
    baby: ["Everything is so new!", "What's that? And that? And THAT?", "I just learned how to jump. Watch!", "Is the world always this big?", "I found a shiny pebble. It's mine now.", "I'm small, but I'm fast!", "Hi, bird! Want to be friends?", "One day I'll be a real hero.", "My legs are still figuring things out.", "Can I hold the sword yet? Please?", "I'm not tired. I'm just resting my eyes.", "Everything smells like adventure."],
    kid: ["When I grow up I'm gonna fight a dragon. A big one!", "I bet I could jump over that rock. Watch! …Okay, don't watch.", "Do clouds taste like cotton candy?", "I'm practicing my battle cry. HYAAAAA!", "Is it snack time yet? It feels like snack time.", "I found a stick that looks like a sword. Best day ever.", "Why is the sky so big?", "Race you! …To nowhere. Just run!", "I'm not scared of anything! Except spiders. And the dark. And loud noises.", "Bet you can't count all the stars. I got to forty-two!", "Look! I can almost do a cartwheel!", "Knights don't take baths, right? …Right?"],
    teen: ["Ugh. Nobody gets me.", "I'm basically an adult now. I can stay up past moonrise.", "Training is so boring. But I'll do it. Again.", "What's the point of all this? …Eh, never mind.", "I could totally beat a dragon. Probably.", "My sword arm is getting stronger. Feel it. No, don't.", "Everyone's always telling me what to do.", "I wonder what's past those mountains.", "I need a cooler weapon name. Something like 'Doombringer'.", "Some days I feel invincible. Other days I trip over air.", "Do you think I'll be remembered someday?", "I'm not sulking. I'm thinking dramatically."],
    adult: ["Another day, another adventure.", "The village is quiet. Good. Let's keep it that way.", "My {weapon} needs sharpening again.", "I remember when I could barely hold a sword.", "Responsibility is heavy. Good thing I'm strong.", "A warrior's work is never done.", "Patrol, train, eat, rest. Repeat.", "I've learned more from losing than winning.", "Someone has to protect this place. Might as well be me.", "Nice weather for keeping watch.", "Do I hear a monster, or is that my stomach?", "Strong arms, steady heart."],
    elder: ["Back in my day, slimes were bigger. And meaner.", "My knees predict rain better than any wizard.", "I've fought a hundred battles. Remember maybe forty.", "Where did I put my glasses? …Oh, I don't wear glasses.", "Young warriors these days. Always rushing.", "A good nap is worth more than gold.", "I've outlived three dragons and a very stubborn goose.", "Slow and steady. That's the secret.", "Let me tell you about the Great Goblin War… wait, did I already?", "Hm? Did someone say snacks?", "My sword is older than most trees here.", "Every scar has a story. Most of them are embarrassing."]
  };
  /* ---------- weather, by life stage (falls back to "any") ---------- */
  const WEATHER = {
    rain: { any: ["Rain again? My socks are crying.", "Puddle count: too many.", "The rain sounds like tiny drums."], baby: ["Puddles! Splash!", "The sky is leaking!"], kid: ["PUDDLE JUMP! Splash!", "I'm a fish now! Blub blub!"], teen: ["Great. My hair is ruined.", "Rain fits my mood, honestly."], adult: ["Rain keeps the monsters home. Mostly.", "Good for the crops, bad for my armor."], elder: ["Rain gets into my old bones.", "I've seen floods. This is a drizzle."] },
    storm: { any: ["The sky is angry today.", "That thunder rattled my teeth!"], baby: ["That was LOUD! Is it over?", "I'll stay close to you until it stops."], kid: ["Was that a DRAGON?! Oh. Thunder.", "Count with me! One… two… BOOM!"], teen: ["Lightning is kinda cool. From over here.", "I'm not scared. You're scared."], adult: ["Stay low. Stay safe. Wait it out.", "Storms pass. They always do."], elder: ["I was struck by lightning once. Hair never recovered.", "Thunder used to scare me. Now it just wakes me up."] },
    snow: { any: ["Snowflakes! Each one different, like warriors.", "My breath looks like dragon smoke!"], baby: ["The ground turned white overnight!", "I caught a snowflake on my tongue!"], kid: ["Snowball fight! Ready? GO!", "I'm making a snow-dragon!"], teen: ["Snow's cool. Literally.", "Wanna build a snow fort? I mean, if you want."], adult: ["Watch your footing. Ice is sneaky.", "Snow muffles every sound. Keep your ears sharp."], elder: ["Snow is beautiful. Shoveling it is not.", "I've seen eighty winters. This one's pretty."] },
    fog: { any: ["I can barely see my own hand.", "Fog is just a cloud that got lost."], baby: ["Where did everything go?", "The whole world turned into a cloud!"], kid: ["Fog ninja mode! You can't see me!", "Is something in there?"], teen: ["Mysterious. I like it.", "Perfect weather for brooding."], adult: ["Stay close. Fog hides things.", "Eyes open. Ears open."], elder: ["Fog reminds me of the old marsh days.", "Can't see a thing. Same as usual."] },
    hot: { any: ["It's so hot I could fry an egg on my shield.", "Melting… melting…"], baby: ["Too hot! I need water.", "I'm going to sit in the shade."], kid: ["Can we go swimming? PLEASE?", "Ice cream weather!"], teen: ["Too hot to care about anything.", "Ugh. Sweat in my armor."], adult: ["Drink water. Stay in the shade.", "Heat makes monsters cranky. Me too."], elder: ["Too hot. Wake me when it's autumn.", "In my day, we didn't have heat. We had warmth."] },
    cold: { any: ["Brrr! Teeth chattering!", "I need a bigger cape."], baby: ["So cold! Can I borrow a cape?", "My fingers are frozen!"], kid: ["My nose is a popsicle!", "Can we light a fire? A BIG one?"], teen: ["I'm fine. I'm totally fine. *shivers*", "Hot cocoa or I quit."], adult: ["Cold sharpens the mind.", "Keep moving. Stay warm."], elder: ["The cold and I are old friends. We don't get along.", "Pass me a blanket. And another."] },
    night: { any: ["The stars are out. Make a wish!", "Moonlight looks good on steel."], baby: ["The moon is so big tonight!", "I'm not sleepy. Okay, maybe a little."], kid: ["I bet I can stay up ALL night!", "Is that star moving? It's moving!"], teen: ["Nights are when I think the most.", "Everyone's asleep. The world feels bigger."], adult: ["Night watch. My favorite kind of quiet.", "Rest easy, village. I'm on guard."], elder: ["Every star is someone I once knew.", "Night comes earlier when you're old."] },
    sun: { any: ["What a beautiful day!", "Sunshine on my sword! Sparkly!"], baby: ["Sunshine! Let's go explore!", "It's warm and bright. Perfect!"], kid: ["Perfect day for an adventure!", "Let's go explore EVERYTHING!"], teen: ["Nice day. I guess.", "Sun's out. Not bad."], adult: ["Good day to train.", "Clear skies, clear mind."], elder: ["A sunny day is a gift. I'll take it.", "Warm sun on old bones. Lovely."] }
  };
  /* ---------- spooky (night, fog, storms, or creepy places) ---------- */
  const SPOOKY = ["Did… did that tree just move?", "Something is watching us. I can feel it.", "I heard my name. Nobody said my name.", "Why did the crickets stop?", "There's a shadow over there that wasn't there before.", "I don't like this silence.", "Did you hear footsteps? I heard footsteps.", "My candle just flickered… but there's no wind.", "Something cold just brushed past me.", "Whatever's out there… it knows we're here.", "The moon looks wrong tonight.", "I keep hearing scratching. Under the ground.", "Shh. Listen. …Do you hear breathing?", "I swear something blinked at me from the dark.", "Let's stay in the light. Please."];
  const SPOOKY_BY = { baby: ["That's scary… stay close, okay?", "I don't like the dark very much."], kid: ["I'm not scared! …Can I hold your hand though?", "If a ghost shows up, I'm gonna scream SO loud."], teen: ["Okay this is actually creepy.", "This is fine. Everything's fine. *it is not fine*"], adult: ["Stay calm. Fear is just a feeling.", "Something's off. Weapon ready."], elder: ["I've seen real ghosts. This feels like one.", "Old warriors know that feeling. Something is coming."] };
  const spookyNow = (G, env) => env.night || env.kind === 'fog' || env.kind === 'storm' || /haunt|manor|grave|lair|grotto|cave/i.test(String((W.landscapeFor && W.landscapeFor(G)) || ''));

  /* ---------- monster fights, by life stage ---------- */
  const BRAVE = { baby: ["I'm small but I'm brave!", "Go away! This is my home!", "I can do this. I CAN do this!"], kid: ["I'm not scared of you!", "My first boss fight!", "Watch this move I invented!", "Get ready to get bonked!"], teen: ["Finally, something to fight!", "You picked the wrong warrior.", "Let's see what you've got.", "Bring it on, ugly!"], adult: ["Stand down, or fall down.", "Not in my village.", "I've handled worse before breakfast.", "Steel up. Let's do this."], elder: ["Back in my day, we ate monsters like you for breakfast.", "Old, not slow. Come on then.", "My bones creak but my sword doesn't.", "I've seen a hundred of your kind."] };
  const SCARED = { baby: ["Too big! Too big!", "I need to hide!", "Someone help!"], kid: ["AAAH! It's real! It's REALLY real!", "I'll be brave tomorrow!", "Is it gone? Tell me when it's gone!"], teen: ["Nope. Not today.", "I'm… strategically retreating.", "This is NOT what I signed up for."], adult: ["Wait for an opening… wait for it…", "Even warriors pick their battles.", "Let it pass. Not worth it."], elder: ["My back says no to this one.", "I'll let the young ones handle this.", "I fought plenty. Today I rest."] };
  const WIN = { baby: ["I did it! I really did it!", "Did you see that? I won!", "That was my first real win!"], kid: ["Did you SEE that?!", "I'm telling EVERYONE!", "I'm basically a legend now!"], teen: ["Too easy.", "Was that it?", "Yeah, I'm kind of a big deal."], adult: ["Village is safe. For now.", "Another one down.", "Clean fight. Good."], elder: ["Still got it.", "Heh. Like old times.", "Time for a nap after that one."] };
  const SPOOKY_FIGHT = ["That thing came out of the dark… what else is out there?", "Its eyes… I'll see them in my dreams.", "Monsters are worse at night. Stay close."];

  /* ---------- hook: random + weather lines ---------- */
  const ctx0 = A.sayContext;
  A.sayContext = function (G, env) {
    try {
      const st = stageOf(G), r = Math.random();
      if (spookyNow(G, env) && r < .22) return Math.random() < .5 ? pick(SPOOKY) : pick(SPOOKY_BY[st]);
      const wk = env.kind === 'storm' ? 'storm' : env.kind === 'rain' ? 'rain' : env.kind === 'snow' ? 'snow' : env.kind === 'fog' ? 'fog' : env.hot ? 'hot' : env.cold ? 'cold' : env.night ? 'night' : 'sun';
      if (r < .45) { const w = WEATHER[wk]; return fill(pick(Math.random() < .65 && w[st] ? w[st] : w.any), G); }
      if (r < .75) { const wpn = W.WEAPONS && G.dna ? (W.WEAPONS.find(w => w.id === G.dna.weapon) || { name: 'sword' }).name.toLowerCase() : 'sword'; return fill(pick(RANDOM[st]), G).replace('{weapon}', wpn); }
    } catch (e) { }
    return ctx0.apply(this, arguments);
  };

  /* ---------- hook: monster fight lines ---------- */
  if (W.bus && W.bus.emit) {
    const emit0 = W.bus.emit.bind(W.bus);
    let lastState = null, lastFoe = null;
    W.bus.emit = function (ev, txt) {
      try {
        const e = W.Enemies && W.Enemies.cur, G = W.G;
        if (ev === 'say' && e && G && e !== lastFoe && (e.state === 'standoff' || e.state === 'enter')) {
          lastFoe = e; const st = stageOf(G);
          if (Math.random() < .7) { const env = W.getEnv ? W.getEnv(G) : {}; const pool = e.brave ? BRAVE[st] : SCARED[st]; txt = spookyNow(G, env) && Math.random() < .3 ? pick(SPOOKY_FIGHT) : pick(pool); }
          return emit0('say', txt);
        }
        if (ev === 'say' && e && G && e.state === 'dead' && lastState !== 'won') {
          lastState = 'won'; if (Math.random() < .7) txt = pick(WIN[stageOf(G)]);
          setTimeout(() => { lastState = null; }, 3000);
          return emit0('say', txt);
        }
      } catch (er) { }
      return emit0.apply(null, arguments);
    };
  }
  W.CHATTER = { RANDOM, WEATHER, SPOOKY, BRAVE, SCARED, WIN };
})();
} catch (e) { console.error("Warrior: chatter.js failed to start", e); }

/* ===================================== FILE: hitfx.js ===================================== */
try {
/* Warrior — hit indicator (v5.2) + no ground shadows, tougher monsters (v5.3)
   v5.4 fix: the "already toughened" marker used to be stored in the monster list itself, which let an
   invisible, nameless "monster" spawn now and then. The marker now lives outside the list.
   • Removes the white square "shockwave" that flashed at the Warrior's feet when they roared at a monster
     (it was the battle-roar ring particle, drawn as a rectangle).
   • New "you got hit" indicator: a short red glow on the ground under the Warrior's feet, every time a monster lands a hit. Bigger hits glow stronger.
   Loads after damage.js. */
(function () {
  'use strict';
  if (!window.W || !W.Anim || !W.Particles) return;
  const A = W.Anim, GY = () => W.GROUND_Y;
  W.HIT_STYLE = W.HIT_STYLE || 'ground';           /* 'ground' | 'exclaim' | 'both' */

  /* 1. no more square ring */
  const add0 = W.Particles.add;
  W.Particles.add = function (p) { if (p && p.kind === 'ring') return; return add0.apply(this, arguments); };

  /* 2. detect hits: Health dropping while a monster is fighting */
  let lastH = null, hitAt = -1e9, hitAmt = 0;
  const upd0 = A.update;
  A.update = function (now, G, env) {
    const r = upd0.apply(this, arguments);
    try {
      const h = G && G.stats ? G.stats.health : null, e = W.Enemies && W.Enemies.cur;
      if (lastH != null && h != null && h < lastH - .01 && e && ['fight', 'scare', 'standoff', 'leave'].includes(e.state)) { hitAt = performance.now(); hitAmt = lastH - h; }
      lastH = h;
    } catch (er) { }
    return r;
  };
  W._hitNow = amt => { hitAt = performance.now(); hitAmt = amt || 3; };   /* for testing */
  const DUR = 450;
  const k = () => { const t = performance.now() - hitAt; return t >= 0 && t < DUR ? 1 - t / DUR : 0; };

  /* ground glow: drawn under the Warrior */
  const dw0 = W.drawWarrior;
  W.drawWarrior = function (ctx, dna, o) {
    const mine = o && A && o.pose === A.pose && !o.lying, f = mine ? k() : 0, style = W.HIT_STYLE;
    if (f > 0 && (style === 'ground' || style === 'both')) {
      const big = hitAmt >= 6, rx = (big ? 13 : 11) + (1 - f) * 3, ry = 3, x = Math.round(o.x), y = GY() + .5;
      ctx.save(); ctx.scale(2, 2);
      const a = (big ? .95 : .85) * f;
      for (let j = -ry; j <= ry; j += .5) { const w = rx * Math.sqrt(Math.max(0, 1 - (j / ry) * (j / ry))); ctx.fillStyle = `rgba(255,${Math.round(40 + 40 * (Math.abs(j) / ry))},60,${(a * (1 - Math.abs(j) / ry * .55)).toFixed(3)})`; ctx.fillRect(Math.round((x - w) * 2) / 2, y + j, Math.round(w * 4) / 2, .5); }
      ctx.fillStyle = `rgba(255,150,150,${(.7 * f).toFixed(3)})`; ctx.fillRect(Math.round(x - rx * .55), y - .5, Math.round(rx * 1.1), 1);   /* bright core so it shows on dark ground too */
      ctx.restore();
    }
    const r = dw0.apply(this, arguments);
    return r;
  };
  /* exclamation over the head (only used for 'exclaim' / 'both') */
  const front0 = W.drawSceneFront;
  W.drawSceneFront = function (ctx) {
    const r = front0.apply(this, arguments), f = k(), style = W.HIT_STYLE, a = A.anc;
    if (f > 0 && a && (style === 'exclaim' || style === 'both')) {
      const m = ctx.getTransform(); ctx.save(); ctx.scale(2, 2);
      const x = Math.round(a.headX), y = Math.round(a.top - 9 - (1 - f) * 2), P = (c, X, Y, w, h) => { ctx.fillStyle = c; ctx.fillRect(X, Y, w, h); };
      ctx.globalAlpha = Math.min(1, f * 2);
      P('#2a0a10', x - 2, y - 1, 4, 8); P('#2a0a10', x - 2, y + 7, 4, 4);
      P('#ff3a4a', x - 1, y, 2, 6); P('#ff3a4a', x - 1, y + 8, 2, 2); P('#ffb0b8', x - 1, y, 1, 2);
      ctx.restore(); ctx.setTransform(m); ctx.globalAlpha = 1;
    }
    return r;
  };

  /* ---------- v5.3: no dark oval "shadow" under the Warrior, visitors or monsters ---------- */
  const dw1 = W.drawWarrior;
  W.drawWarrior = function (ctx, dna, o) { if (o && !o.noShadow) o = Object.assign({}, o, { noShadow: true }); return dw1.call(this, ctx, dna, o); };
  const isShadow = c => /^rgba\(\s*10\s*,\s*8\s*,\s*30\s*,/.test(String(c));
  const front1 = W.drawSceneFront;
  W.drawSceneFront = function (ctx) {
    /* monster shadows are drawn here; skip those exact fills */
    const fr0 = ctx.fillRect;
    ctx.fillRect = function () { if (isShadow(this.fillStyle)) return; return fr0.apply(this, arguments); };
    try { return front1.apply(this, arguments); } finally { ctx.fillRect = fr0; }
  };

  /* ---------- v5.3: tougher monsters ---------- */
  function toughen() {
    const K = W.ENEMY_KINDS; if (!K || W._monstersToughened) return; W._monstersToughened = true;
    Object.keys(K).forEach(id => { const k = K[id]; if (k && typeof k.hp === 'number') k.hp = Math.max(2, Math.ceil(k.hp * 1.6)); });   /* ~60% more health, pests take at least 2 hits */
    if (W.MONSTER_POWER) Object.keys(W.MONSTER_POWER).forEach(id => { W.MONSTER_POWER[id] = Math.round(W.MONSTER_POWER[id] * 1.3 * 10) / 10; });   /* hit 30% harder */
  }
  toughen(); setTimeout(toughen, 0);
})();
} catch (e) { console.error("Warrior: hitfx.js failed to start", e); }
