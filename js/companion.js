/* Warrior — Companion (v5.4)
   Bring a friend's Warrior to live alongside yours.
   • Settings > Companion: share YOUR Warrior's DNA (file through the share sheet: Messages, AirDrop, Mail, Files;
     a copyable code; or a QR code on screen) and import a friend's (file, pasted code, or scan their QR code).
   • One companion at a time. Turn them on or off at any time (off keeps their data), or delete them.
   • The companion is a snapshot: their stats, age and looks stay exactly as they were when shared.
   • They hang out on the home screen, sleep in the tent with your Warrior, fight monsters with the weapon they
     were born with, play their own instrument now and then, chat with your Warrior and with visitors (lines change
     with who is older or younger), and comment when you feed, water, wash or train your Warrior.
   • They never join mini-games and are never fed, washed or trained themselves.
   • Every speech bubble takes turns: only one bubble is ever on screen.
   Loads after every other script. */
(function () {
  'use strict';
  if (!window.W || !W.Anim || !W.Game || !W.UI) return;
  const A = W.Anim, UI = W.UI, GY = () => W.GROUND_Y;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const $ = id => document.getElementById(id), esc = W.esc || (s => String(s));
  const TAG = '\u2063\u2063';               /* invisible marker: "this line belongs to the companion" */
  const FADE = 300, GAP = 260;
  const readMs = (txt, long) => long ? 3000 : clamp(350 + String(txt).length * 52, 1500, 5000);
  const STAT_KEYS = ['hunger', 'thirst', 'fun', 'energy', 'hygiene', 'health', 'happiness', 'sadness', 'strength', 'wisdom', 'courage', 'bond'];
  const AXES = W.AXIS_KEYS || ['bravery', 'temper', 'vigor', 'warmth', 'curiosity'];
  const C = W.Companion = {};

  /* =================== DNA: pack / unpack / share code =================== */
  const b64e = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const b64d = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); };
  function pack(G) {
    const d = G.dna, regen = W.makeDNA(G.seed, G.gender, G.race, { skin: d.skin, weapon: d.weapon }), diff = {};
    Object.keys(d).forEach(k => { if (k !== 'code' && JSON.stringify(d[k]) !== JSON.stringify(regen[k])) diff[k] = d[k]; });
    return [1, G.name || 'Warrior', G.gender === 'female' ? 'f' : 'm', G.race, G.seed >>> 0, d.skin, d.weapon, G.age || 0, G.level || 1,
      STAT_KEYS.map(k => Math.round((G.stats && G.stats[k]) || 0)), AXES.map(k => Math.round((G.pers && G.pers[k]) || 0)),
      G.path || 0, (G.traits || []).slice(0, 8), Math.round((G.build || 0) * 10) / 10, G.scars || 0, G.instrument || 0,
      (G.totals && G.totals.monsters) || 0, (G.totals && G.totals.songs) || 0, Object.keys(diff).length ? diff : 0, Math.floor(Date.now() / 1000)];
  }
  function unpack(a) {
    if (!Array.isArray(a) || a[0] !== 1 || a.length < 18) throw new Error('bad');
    const [, name, g, race, seed, skin, weapon, age, level, st, pe, path, traits, build, scars, ins, mon, songs, diff, at] = a;
    if (!W.RACES[race]) throw new Error('race');
    const gender = g === 'f' ? 'female' : 'male';
    const dna = Object.assign(W.makeDNA(seed >>> 0, gender, race, { skin, weapon: (W.WEAPONS.some(w => w.id === weapon) ? weapon : undefined) }), diff || {});
    const stats = {}, pers = {};
    STAT_KEYS.forEach((k, i) => stats[k] = clamp(+((st || [])[i]) || 0, 0, 100));
    AXES.forEach((k, i) => pers[k] = clamp(+((pe || [])[i]) || 0, -100, 100));
    return {
      name: String(name || 'Friend').slice(0, 12), gender, race, seed: seed >>> 0, dna, age: Math.max(0, age | 0), level: Math.max(1, level | 0), stats, pers,
      path: path && W.PATHS && W.PATHS[path] ? path : null, traits: (traits || []).filter(t => W.TRAITS && W.TRAITS[t]), build: +build || 0, scars: Math.min(3, scars | 0),
      instrument: ins && W.INSTRUMENTS && W.INSTRUMENTS.some(i => i.id === ins) ? ins : null, monsters: mon | 0, songs: songs | 0, sharedAt: (at || 0) * 1000
    };
  }
  C._t = { pack, unpack, parse, rt: null, Q: null };
  C.code = () => 'WCMP1:' + b64e(JSON.stringify(pack(W.G)));
  C.qrText = () => 'WCMP1:' + JSON.stringify(pack(W.G));
  /* reads anything a friend might send: our code, QR text, DNA file, or even a full backup */
  function parse(text) {
    let s = String(text || '').trim();
    if (!s) return { ok: false, msg: 'Nothing to import yet.' };
    try {
      if (s[0] === '{') { const j = JSON.parse(s); if (j && j.kind === 'companion' && j.code) s = String(j.code).trim(); else if (j && (j.data || j.stats)) return fromBackup(s); }
      const at = s.indexOf('WCMP1:'); if (at > 0) s = s.slice(at).split(/\s/)[0];
      if (s.startsWith('WCMP1:')) { const body = s.slice(6), arr = JSON.parse(body[0] === '[' ? body : b64d(body)); return { ok: true, arr, cp: unpack(arr) }; }
      if (s.startsWith('WRR1:')) return fromBackup(s);
    } catch (e) { return { ok: false, msg: 'That code looks damaged. Ask your friend to send it again.' }; }
    return { ok: false, msg: "That isn't Warrior DNA. Ask your friend for their Companion code, file or QR code." };
  }
  function fromBackup(s) {
    const r = W.Game.parseBackup(s); if (!r.ok) return r;
    try { const arr = pack(Object.assign({ totals: {} }, r.data)); return { ok: true, arr, cp: unpack(arr) }; } catch (e) { return { ok: false, msg: 'Could not read that Warrior.' }; }
  }

  /* =================== the saved companion =================== */
  let cache = null, cacheKey = '';
  function cp() {
    const G = W.G, s = G && G.companion; if (!s || !s.d) return null;
    const k = JSON.stringify(s.d); if (k !== cacheKey) { try { cache = unpack(s.d); } catch (e) { cache = null; } cacheKey = k; }
    return cache;
  }
  const active = () => { const G = W.G; return !!(G && G.stage === 'alive' && !G.needsName && G.companion && G.companion.on && cp()); };
  C.get = cp; C.active = active;

  /* =================== who is older? =================== */
  function rel() { const c = cp(), G = W.G, d = (c.age || 0) - (G.age || 0); return d >= 8 ? 'older' : d <= -8 ? 'younger' : 'peer'; }
  function vars(extra) {
    const c = cp(), G = W.G, wp = W.WEAPONS.find(w => w.id === c.dna.weapon) || { name: 'sword' }, mwp = W.WEAPONS.find(w => w.id === (G.dna && G.dna.weapon)) || { name: 'sword' };
    const ins = c.instrument && W.INSTRUMENTS ? (W.INSTRUMENTS.find(i => i.id === c.instrument) || {}).name : null;
    const mins = G.instrument && W.INSTRUMENTS ? (W.INSTRUMENTS.find(i => i.id === G.instrument) || {}).name : null;
    return Object.assign({ c: c.name, me: G.name, cw: wp.name.toLowerCase(), mw: mwp.name.toLowerCase(), cins: (ins || 'humming').toLowerCase(), mins: (mins || 'humming').toLowerCase(), diff: Math.abs((c.age || 0) - (G.age || 0)), mon: (G.totals && G.totals.monsters) || 0, cmon: c.monsters, place: pick(W.LANDSCAPES || [{ name: 'the meadow' }]).name }, extra || {});
  }
  const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));

  /* =================== WHAT THEY SAY =================== */
  const L = {
    /* companion <-> your Warrior, by who is older ([companion line, Warrior answer]) */
    chatC: {
      older: [["You're getting so big, {me}.", "I'm catching up to you, {c}!"], ["When I was your age, I could barely lift a {cw}.", "Really? You make it look so easy now."], ["Remember: stretch before you swing.", "Yes, {c}. I know, {c}. Every time, {c}."], ["Proud of you, kid. Just so you know.", "…Thanks. That means a lot."], ["Want a tip? Watch a monster's feet, not its teeth.", "Feet. Got it. Wait, why feet?"], ["Did you eat something green today?", "Does a green potion count?"], ["You fought well yesterday.", "I learned from the best!"]],
      younger: [["{me}! Teach me a move!", "Okay, watch closely. Spin, step, swing!"], ["How did you get so strong?", "Training. And a LOT of snacks."], ["Are you scared of anything?", "Thunder. Don't tell anyone."], ["Can I carry your {mw} someday?", "When your arms are a little longer."], ["Is it true you've beaten {mon} monsters?", "Every single one. Well, most of them."], ["What's the scariest thing out there?", "Mimics. Never trust a box with teeth."], ["I want to be just like you.", "Be even better. That's the plan."]],
      peer: [["Race you to the {place}?", "You're on! …After a snack."], ["Bet I've beaten more monsters than you.", "I'm at {mon}. Beat that, {c}."], ["Your {mw} needs polishing.", "Your face needs polishing."], ["Did you hear that noise last night?", "That was you snoring, {c}."], ["Best day ever or what?", "Every day's a good day with a buddy."], ["If a dragon shows up, I call dibs.", "No way. Dragon dibs are mine."], ["Wanna spar later?", "Only if you promise not to cry again."]]
    },
    chatW: {
      older: [["{c}, what was it like when you were little?", "Loud. Mostly loud. And a lot of naps."], ["{c}, will I ever be as tough as you?", "Tougher. You've got a better trainer."], ["Hey {c}, any advice?", "Rest is part of training. And never skip snacks."]],
      younger: [["Stay close to me, okay, {c}?", "I'm right here!"], ["You're doing great, {c}.", "Really? You think so?!"], ["{c}, want to learn a trick?", "Yes yes yes yes!"]],
      peer: [["{c}, what's your favorite thing to fight?", "Goblins. They're slow and they drop coins."], ["Hey {c}, how's my hair?", "Heroic. Slightly crunchy."], ["{c}, you hungry?", "Always. That's a dumb question."]]
    },
    solo: {
      older: ["Ah, a quiet moment. Rare.", "These old knees have seen some adventures.", "{me} has come a long way.", "Mm. Smells like rain soon.", "Back in my day, we fought slimes with sticks."],
      younger: ["Everything here is so cool!", "I'm gonna be the bravest warrior ever!", "Is that a cloud shaped like a dragon?!", "I found a shiny rock! …It's just a rock.", "{me} is the best!"],
      peer: ["Nice spot to hang out.", "I could use a snack.", "Anyone else hear that? No? Just me?", "Practicing my battle pose. Hyah!", "Having a buddy around is the best."]
    },
    weather: {
      rain: ["Rain again! Puddle jumping later?", "My boots are full of water."], storm: ["That thunder was LOUD.", "Stay away from tall trees, {me}!"], snow: ["Snowball fight! Ready, {me}?", "My nose is frozen."],
      fog: ["Can't see a thing in this fog.", "Fog like this hides monsters…"], hot: ["It's so hot my armor is cooking me.", "Water. Need water."], cold: ["Brrr! Scoot closer, {me}.", "My breath looks like smoke!"],
      night: ["Look at all those stars.", "Night sounds are kind of spooky."], clear: ["What a nice day.", "Sun's out, swords out!"]
    },
    /* care: the companion comments, but is never fed, washed or trained */
    care: {
      feed: { older: ["Chew slowly, {me}.", "Good. You need your strength.", "Eat your greens, too."], younger: ["Can I have a bite? Just one?", "Ooh, what is that?", "That smells AMAZING."], peer: ["Save me some!", "Mmm, that smells good.", "Don't get crumbs on my side."] },
      drink: { older: ["Good. Stay hydrated.", "Small sips, {me}."], younger: ["Bubbles! Is it fizzy?", "I'm thirsty too! …Kidding."], peer: ["Cheers!", "Don't slosh it everywhere."] },
      clean: { older: ["Much better. You were getting ripe.", "Clean warriors fight better. True story."], younger: ["You smell like flowers now!", "Bath time! Splash splash!"], peer: ["Finally. You smelled like a goblin.", "Squeaky clean! Show-off."] },
      train: { older: ["Keep your elbow up.", "Good form! Again!", "Breathe, then strike."], younger: ["Whoa! Teach me that!", "So cool! Hyah! Hyah!", "Can I try next?"], peer: ["Nice! But I'm still faster.", "Ooh, that one looked strong.", "Show-off. Do it again."] },
      heal: { older: ["Easy now. Rest a bit.", "That's better. Don't scare me like that."], younger: ["Are you okay?! You're okay!", "Phew! All better?"], peer: ["Back on your feet, champ.", "Good as new!"] },
      pet: { older: ["Heh. {me} loves that.", "Aww."], younger: ["Me next! Me next!", "Aww!"], peer: ["Look at that smile.", "Somebody's a big softie."] }
    },
    /* fights */
    fightBrave: { older: ["Stay behind me, {me}!", "I've handled worse than a {m}.", "Together, {me}! On three!"], younger: ["I'll help, {me}! Hyah!", "Not on my watch, {m}!", "{me}, I'm with you!"], peer: ["I've got your back, {me}!", "Flank it! I'll go left!", "Let's show this {m} who's boss!"] },
    fightScared: ["{me}… that {m} is HUGE.", "I'll… cheer from back here!", "Is it gone? Tell me when it's gone."],
    getBrave: ["Okay… okay, I'm helping!", "Fine! Nobody picks on my friend!", "Here goes nothing!"],
    hit: ["Take that!", "Got it!", "{me}, now!", "Hyah!", "Right on the nose!"],
    miss: ["Whoops!", "Slippery thing!", "Hold still!"],
    win: ["Teamwork!", "High five, {me}!", "We make a great team!", "One less {m}!"],
    winW: ["Couldn't have done it without you, {c}!", "Nice moves, {c}!", "You're a beast, {c}!"],
    fled: ["Yeah, keep running!", "And don't come back!"],
    withVisitor: ["{v}, keep it busy!", "Nice one, {v}!", "{v}! Watch out!", "Three on one, {m}!"],
    visitorShout: ["{c}, watch its tail!", "{me}! {c}! Push it back!", "Go, {c}!", "Nice swing, {c}!"],
    ko: ["Hang on, {me}! Somebody tap Heal!", "{me}? Wake up! Please!", "I'll keep watch until you're better."],
    sick: ["You don't look so good, {me}.", "Need me to get the healer?"],
    /* music */
    hearMain: { lo: ["That was… interesting!", "I think that was a song?", "Keep practicing! …Loudly, I guess."], mid: ["Ooh, I like this one!", "Play it again, {me}!", "That {mins} sounds great!"], hi: ["That gave me chills.", "Bravo! Bravo!", "You should play at the castle."] },
    playC: ["Your turn to listen, {me}!", "I wrote this one myself.", "Here's a little tune."],
    hearC: ["Nice {cins}, {c}!", "Ooh, that's catchy, {c}!", "Encore, {c}!", "Not bad, {c}! Not bad at all."],
    sleep: ["Scoot over, {me}.", "Night, {me}.", "Last one in the tent snores loudest!"],
    wake: ["Morning, {me}!", "*yaaawn* Who stole the blanket?", "Rise and shine!"],
    poke: ["Hey! That tickles!", "Boop to you too!", "Hi there!", "Careful, I bite. Not really."]
  };
  /* visitors: three-way talk */
  const V3 = {
    greetV: ["And who's this? A friend of {me}'s?", "Oh! Two warriors!", "Double the heroes today!", "Hello to you too, friend!"],
    greetC: { older: ["I'm {c}. I look after this one.", "Name's {c}. I keep {me} out of trouble.", "{c}. Old friend of the family."], younger: ["I'm {c}! {me}'s my hero!", "Hi! I'm {c}! I'm learning to be a warrior!", "I'm {c}! I'm way stronger than I look!"], peer: ["I'm {c}, {me}'s best friend!", "{c}. We're a team.", "Hey! I'm {c}. We go way back."] },
    greetW: { older: ["{c} taught me almost everything.", "{c} still beats me at arm wrestling."], younger: ["{c} follows me everywhere. It's nice.", "{c} is getting stronger every day."], peer: ["We're a team!", "Best buddies. Most of the time."] },
    greetV2: ["A team! I love it.", "You two look like trouble. The good kind.", "Well, it's nice to meet you both!"],
    mid: [
      ["How'd you two meet?", "{me}'s friend shared my DNA. Long story.", "Best trade ever."],
      ["Who's stronger, you or {c}?", "Me, obviously.", "We'll see about that."],
      ["{c}, is {me} always this chatty?", "Always.", "Hey!"],
      ["Do you two train together?", "Every day. Well, most days.", "Unless there are snacks."],
      ["Which of you snores louder?", "{me}. By a mile.", "Lies. All lies."],
      ["Got any good monster stories, {c}?", "Once a mimic tried to eat my boot. With me in it.", "I had to pull you out by the ankles!"]
    ],
    midAge: {
      older: [["{c}, you look older than {me}!", "By {diff} days. And I never let {me} forget it.", "Every. Single. Day."], ["Any advice for {me}, {c}?", "Eat, rest, and never trust a smiling goblin.", "I'll write that down."]],
      younger: [["Is {c} your little buddy, {me}?", "I'm not THAT little!", "You're perfectly sized, {c}."], ["{c}, what do you want to be when you grow up?", "As brave as {me}!", "Aww, stop it."]],
      peer: [["Are you two the same age?", "Pretty close. I'm the cooler one.", "Nope. That's me."]]
    },
    byeC: { older: ["Safe roads, {v}.", "Come back anytime, {v}."], younger: ["Bye, {v}! Come back soon!", "Bye bye, {v}! Bring snacks!"], peer: ["See ya, {v}!", "Later, {v}!"] },
    recogV: ["{c}, that was some fine swordwork!", "You two fight like a real team!", "{me}, {c}, remind me to never make you angry!"],
    recogC: ["Thanks! You weren't bad yourself, {v}.", "{me} did the hard part.", "Anytime, {v}!"]
  };

  /* =================== RUNTIME STATE =================== */
  const rt = { x: 50, dir: 1, act: 'idle', t0: 0, dur: 2000, tx: null, pose: {}, anc: null, side: -1, hidden: false, lt: 0, nextChat: 0, nextSong: 0, music: null, fight: null, lastSleep: false, lastKO: false, pokeT: 0, talkUntil: 0 };
  C.rt = rt;
  const inGame = () => !!document.querySelector('#overlay-root .mg-screen');
  function homeVisible() { const h = $('v-home'), ov = $('overlay-root'), sh = $('sheet-root'); return h && h.classList.contains('active') && !document.hidden && !(ov && ov.childElementCount) && !(sh && sh.childElementCount); }
  const enemy = () => { const e = W.Enemies && W.Enemies.cur; return e && e.k && e.k.name && e.state !== 'leave' && e.state !== 'dead' ? e : null; };
  const visitor = () => (W.Visitors && W.Visitors.cur) || null;
  function setAct(a, dur, now) { rt.act = a; rt.t0 = now || performance.now(); rt.dur = dur || 2500; }
  function reset() { rt.x = clamp((A.x || 64) + (A.x > 64 ? -18 : 18), 12, 116); rt.side = rt.x < A.x ? -1 : 1; rt.dir = -rt.side; setAct('idle', 2000); rt.fight = null; endMusic(true); hideC(true); }

  /* =================== SPEECH: one bubble at a time =================== */
  const CB = document.createElement('div'); CB.id = 'cbubble';
  (function () {
    const wrap = $('screenwrap'); if (wrap) wrap.appendChild(CB);
    const st = document.createElement('style'); st.id = 'companion-css';
    st.textContent = [
      '#cbubble{position:absolute;z-index:6;display:none;width:max-content;max-width:64%;pointer-events:none;background:#fff0dc;color:#2a1a10;border:3px solid #8a4a14;border-radius:10px;box-shadow:0 3px 0 rgba(40,20,0,.4);opacity:0;font-size:12px;font-weight:700;line-height:1.25;padding:6px 9px;transition:opacity .3s ease,left .15s linear,top .15s linear}',
      '#cbubble.show{display:block}#cbubble.on{opacity:1;transition:opacity .2s ease-out,left .15s linear,top .15s linear}',
      '#cbubble .cb-who{display:block;font-size:.78em;font-weight:900;color:#b0601a;letter-spacing:.2px;margin-bottom:1px;white-space:nowrap}',
      '#cbubble::before,#cbubble::after{content:"";position:absolute;left:var(--ctail,50%);width:0;height:0;border-style:solid;border-color:transparent}',
      '#cbubble::before{bottom:-11px;margin-left:-9px;border-width:11px 9px 0;border-top-color:#8a4a14}#cbubble::after{bottom:-7px;margin-left:-6px;border-width:7px 6px 0;border-top-color:#fff0dc}',
      /* settings card */
      '#cmp-card .cmp-top{display:flex;gap:12px;align-items:center}#cmp-card canvas.cmp-pv{width:64px;height:72px;flex:none;image-rendering:pixelated;border-radius:12px;border:2px solid var(--line);background:linear-gradient(#7fd0ff 0 66%,#6ec762 66% 84%,#cfae74 84%)}',
      '#cmp-card details{margin-top:10px;background:#120a28;border:2px solid var(--line);border-radius:12px;padding:0 10px}',
      '#cmp-card summary{cursor:pointer;list-style:none;padding:10px 0;font-weight:900;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:var(--teal);display:flex;align-items:center;gap:8px}',
      '#cmp-card summary::-webkit-details-marker{display:none}#cmp-card summary::after{content:"\\25BE";margin-left:auto;transition:transform .2s}#cmp-card details[open] summary::after{transform:rotate(180deg)}',
      '#cmp-card details .statrow{grid-template-columns:86px 1fr 30px}#cmp-card .cmp-sub{font-size:11px;font-weight:900;letter-spacing:1.5px;color:var(--teal);text-transform:uppercase;margin:12px 0 6px}',
      '.cmp-qr{display:block;margin:8px auto;width:min(78vw,300px);height:min(78vw,300px);image-rendering:pixelated;border-radius:12px;border:4px solid #fff;background:#fff}',
      '.cmp-video{display:block;width:100%;max-height:52vh;object-fit:cover;border-radius:14px;border:3px solid var(--line);background:#000}',
      '.cmp-scanbox{position:relative}.cmp-scanbox::after{content:"";position:absolute;left:18%;right:18%;top:14%;bottom:14%;border:3px dashed rgba(255,207,74,.85);border-radius:12px;pointer-events:none}',
      '.cmp-pv-big{display:block;margin:6px auto;width:120px;height:132px;image-rendering:pixelated;border-radius:12px;border:2px solid var(--line);background:linear-gradient(#7fd0ff 0 66%,#6ec762 66% 84%,#cfae74 84%)}'
    ].join('\n');
    document.head.appendChild(st);
  })();
  let cHideT = 0, cOffT = 0;
  const wb = () => $('bubble'), vb = () => $('vbubble');
  const wVisible = () => { const b = wb(); return !!(b && !b.classList.contains('hidden') && b.style.opacity !== '0'); };
  const vVisible = () => { const b = vb(); return !!(b && b.classList.contains('on') && b.classList.contains('show')); };
  const cVisible = () => CB.classList.contains('show');
  const anyVisible = () => wVisible() || vVisible() || cVisible();
  /* stricter: also counts a bubble that is still fading out */
  const anyOnScreen = () => { const b = wb(), v = vb(); return !!(b && !b.classList.contains('hidden')) || !!(v && v.classList.contains('show')) || cVisible(); };
  function hideC(instant) {
    clearTimeout(cHideT); clearTimeout(cOffT);
    if (!cVisible()) return;
    CB.classList.remove('on');
    if (instant) CB.classList.remove('show'); else cOffT = setTimeout(() => CB.classList.remove('show'), FADE + 20);
  }
  function placeC(snap) {
    if (!cVisible()) return;
    const cv = $('screen'); if (!cv || !cv.clientWidth) return;
    const a = rt.anc, wrapW = cv.parentElement.clientWidth, sx = cv.clientWidth / 128, sy = cv.clientHeight / 114;
    const hx = cv.offsetLeft + (a ? a.headX : rt.x) * sx, ht = cv.offsetTop + (a ? a.top : 70) * sy, bw = CB.offsetWidth, bh = CB.offsetHeight;
    const left = Math.round(clamp(hx - bw / 2, 6, Math.max(6, wrapW - bw - 6))), top = Math.round(Math.max(6, ht - bh - 14));
    if (snap) CB.style.transition = 'none';
    CB.style.left = left + 'px'; CB.style.top = top + 'px'; CB.style.setProperty('--ctail', Math.round(clamp(hx - left, 14, bw - 14)) + 'px');
    if (snap) { void CB.offsetWidth; CB.style.transition = ''; }
  }
  function showC(txt, ms) {
    const c = cp(); if (!c) return;
    if (wVisible()) { const b = wb(); if (b) { b.classList.add('hidden'); b.style.opacity = ''; } }
    clearTimeout(cHideT); clearTimeout(cOffT);
    CB.innerHTML = `<span class="cb-who">🤝 ${esc(c.name)}</span>${esc(txt)}`;
    CB.classList.add('show'); placeC(true); void CB.offsetWidth; CB.classList.add('on');
    A.lastSay = performance.now(); rt.talkUntil = performance.now() + (ms || readMs(txt));
    cHideT = setTimeout(() => hideC(false), ms || readMs(txt));
  }
  /* a visitor's bubble appearing always clears ours first */
  (function watchV() { const b = vb(); if (!b || !window.MutationObserver) return setTimeout(watchV, 1000); new MutationObserver(() => { if (vVisible() || b.classList.contains('show')) hideC(true); }).observe(b, { attributes: true, attributeFilter: ['class'] }); })();
  /* every Warrior bubble comes through here: companion-tagged lines go to the companion's bubble */
  const say0 = UI.say;
  UI.say = function (txt, ms) {
    if (typeof txt === 'string' && txt.indexOf(TAG) === 0) { showC(txt.slice(TAG.length), ms || readMs(txt)); return; }
    if (cVisible()) hideC(true);
    return say0.apply(this, arguments);
  };
  /* the queue: lines wait until no bubble is showing, then go one at a time */
  const Q = [];
  let gapUntil = 0;
  function say(who, txt, o) { if (!txt) return; o = o || {}; if (Q.length > 6) Q.shift(); Q.push({ who, txt, at: performance.now(), after: o.delay ? performance.now() + o.delay : 0, life: o.life || 9000, chain: !!o.chain }); }
  const sayC = (t, o) => say('c', t, o), sayW = (t, o) => say('w', t, o);
  function visitTalking() { const v = visitor(); return !!(v && (v.state === 'talk' || v.state === 'enter')); }
  function pump(now) {
    if (!Q.length) return;
    for (let i = Q.length - 1; i >= 0; i--) if (!Q[i].chain && now - Q[i].at > Q[i].life) Q.splice(i, 1);
    if (!Q.length || anyOnScreen() || now < gapUntil || visitTalking() || !homeVisible()) return;
    const it = Q[0]; if (it.after && now < it.after) return;
    Q.shift();
    const ms = readMs(it.txt);
    if (it.who === 'c') showC(it.txt, ms);
    else if (it.who === 'v') visitorShout(it.txt, ms);
    else { try { say0.call(UI, it.txt, ms); } catch (e) { } A.lastSay = now; }
    gapUntil = now + ms + FADE + GAP;
    if (Q[0] && Q[0].chain) Q[0].at = now;          /* the next part of a conversation waits for this one */
  }
  /* a visitor yelling during a fight (uses their own bubble so it looks right) */
  function visitorShout(txt, ms) {
    const v = visitor(), b = vb(); if (!v || !b) return;
    b.innerHTML = `<span class="vb-who">${v.e || '👋'} ${esc(v.name)}</span>${esc(txt)}`;
    b.classList.add('show'); void b.offsetWidth; b.classList.add('on');
    setTimeout(() => { b.classList.remove('on'); setTimeout(() => { if (!b.classList.contains('on')) b.classList.remove('show'); }, FADE + 20); }, ms);
  }

  /* =================== VISITORS: three-way conversations =================== */
  let lastVisit = null, lastVState = null;
  const lnC = (t, v) => ({ who: 'c', txt: TAG + fill(t, v), pose: 'listen', lp: 'listen', comp: true });
  const lnV = (t, v) => ({ who: 'v', txt: fill(t, v), pose: 'talk', lp: 'listen', comp: true });
  const lnW = (t, v) => ({ who: 'w', txt: fill(t, v), pose: 'talk', lp: 'listen', comp: true });
  function joinVisit(v) {
    const s = v.script; if (!Array.isArray(s) || s.length < 4) return;
    const r = rel(), vv = vars({ v: v.name });
    /* hellos (after the first hi / hi-back) */
    const greet = [lnV(pick(V3.greetV), vv), lnC(pick(V3.greetC[r]), vv)];
    if (Math.random() < .7) greet.push(lnW(pick(V3.greetW[r]), vv));
    if (Math.random() < .6) greet.push(lnV(pick(V3.greetV2), vv));
    s.splice(2, 0, ...greet);
    /* one or two three-way chats, slotted between activities */
    const slots = []; for (let i = 2 + greet.length + 1; i < s.length - 2; i++) if (s[i].act && !s[i].comp && s[i].act !== s[i - 1].act) slots.push(i);   /* only between two activities */
    const pool = V3.mid.concat(V3.midAge[r]), used = new Set();
    const tri = () => { let t; do t = pick(pool); while (used.has(t) && used.size < pool.length); used.add(t); return [lnV(t[0], vv), lnC(t[1], vv), lnW(t[2], vv)]; };
    if (slots.length) { const at = pick(slots); s.splice(at, 0, ...tri()); if (slots.length > 2 && Math.random() < .45) { const at2 = slots.map(x => x + 3).find(x => x > at + 4 && x < s.length - 2); if (at2 && s[at2] && s[at2].act && s[at2].act !== s[at2 - 1].act) s.splice(at2, 0, ...tri()); } }
    else s.splice(s.length - 2, 0, ...tri());
    /* goodbye */
    s.push(lnC(pick(V3.byeC[r]), vv));
  }
  function visitTick(now) {
    const v = visitor();
    if (!v) { lastVisit = null; lastVState = null; return; }
    if (v !== lastVisit) { lastVisit = v; lastVState = v.state; if (v.state === 'enter') try { joinVisit(v); } catch (e) { console.error(e); } return; }
    /* a fight just ended: the visitor recognizes the companion */
    if (lastVState === 'battle' && v.state !== 'battle' && v.script && (v.foughtWin || Math.random() < .4)) {
      const vv = vars({ v: v.name }), at = v.state === 'talk' ? Math.max(0, v.step + 3) : 4;
      v.script.splice(Math.min(at, v.script.length), 0, lnV(pick(V3.recogV), vv), lnC(pick(V3.recogC), vv));
    }
    lastVState = v.state;
  }
  const curVisitLine = () => { const v = visitor(); return v && v.state === 'talk' && v.script ? v.script[v.step] : null; };

  /* =================== POSES =================== */
  const alt = (t, ms) => Math.floor(t / ms) % 2;
  const SAFE = ['idle', 'walk', 'swing', 'flex', 'jump', 'dance', 'look', 'sit', 'cheer', 'sad', 'scared', 'hide', 'wave', 'think', 'hearts', 'sleepy', 'roar', 'sing', 'blush', 'pet'];
  function actPose(name, tt) {
    const f = A.ACTS && A.ACTS[SAFE.includes(name) ? name : 'idle'];
    let p = {}; try { p = f ? f(tt, W.G) || {} : {}; } catch (e) { p = {}; }
    const o = {}; Object.keys(p).forEach(k => { if (k[0] !== '_') o[k] = p[k]; });
    if (p._dy) o._dy = p._dy;
    return o;
  }
  function basePose(now) {
    const c = cp(), S = c.stats, happy = S.happiness > 55 && S.sadness < 50;
    const p = { bob: 0, legs: 0, armF: 0, armB: 0, wAng: 14 + Math.sin(now / 600) * 3, look: 0, headDy: 0, eyes: 'open', mouth: happy ? 'smile' : 'neutral' };
    if (!rt.blinkAt || now > rt.blinkAt + 130) rt.blinkAt = now + 2200 + Math.random() * 2600;
    else if (now > rt.blinkAt) p.eyes = 'blink';
    return p;
  }

  /* =================== FIGHTS =================== */
  function braveryOf(e) {
    const c = cp(), k = e.k, S = c.stats;
    if (W.MONSTER_TIER && W.MONSTER_TIER(e.id) === 'grown' && c.age < 10) return .12;
    let p = .58 + c.pers.bravery / 160 + S.courage / 220 + S.strength / 320 - (k.scary || 0);
    if (['brawler', 'berserker', 'guardian', 'daredevil', 'survivor'].includes(c.path)) p += .18;
    if (c.age < 2) p -= .2;
    return clamp(p, .15, .95);
  }
  function tapEnemy(e) {
    const wrap = $('screenwrap'), cv = $('screen'); if (!wrap || !cv) return false;
    const r = cv.getBoundingClientRect(); if (!r.width) return false;
    const T = W.G.totals, b0 = T.bonks || 0, w0 = T.bonkWins || 0;
    const ev = { clientX: r.left + e.x / 128 * r.width, clientY: r.top + (e.y - e.k.h / 2) / 114 * r.height, bubbles: true, cancelable: true };
    let x; try { x = new PointerEvent('pointerdown', ev); } catch (er) { x = new MouseEvent('pointerdown', ev); }
    rt.tapping = true; try { wrap.dispatchEvent(x); } finally { rt.tapping = false; }
    T.bonks = b0; T.bonkWins = w0;
    return true;
  }
  function creditJournal(F) {
    const G = W.G, c = cp(), J = G.journal; if (!J || !J.length || !c) return; const now = Date.now();
    const userHelped = F && F.e ? (F.e.bonks || 0) > (F.taps || 0) : true;
    [J[0], J[J.length - 1]].forEach(j => {
      if (!j || now - (j.t || 0) > 5000 || j.cmp || !/ beat /.test(j.txt)) return;
      j.cmp = 1;
      if (j.txt.indexOf(G.name + ' and you beat') >= 0) j.txt = j.txt.replace(G.name + ' and you beat', userHelped ? `${G.name}, ${c.name} and you beat` : `${G.name} and ${c.name} beat`);
      else j.txt = j.txt.replace(G.name + ' ', `${G.name} and ${c.name} `);
    });
  }
  function fightTick(now, G, e, dt) {
    const c = cp(), vv = vars({ m: e.k.name.toLowerCase() }), v = visitor();
    if (!rt.fight || rt.fight.e !== e) {
      rt.fight = { e, brave: Math.random() < braveryOf(e), lines: 0, nextAtk: now + 900 + rnd(0, 600), lastSwing: 0, spoke: false, braveAt: now + rnd(3000, 5500) };
      endMusic(true);
    }
    const F = rt.fight, sg = Math.sign(e.x - A.x) || 1;
    if (!F.spoke && e.state !== 'enter') { F.spoke = true; sayC(fill(F.brave ? pick(L.fightBrave[rel()]) : pick(L.fightScared), vv), { delay: 900, life: 4000 }); }
    /* a scared companion may find their courage once the fight is on */
    if (!F.brave && e.state === 'fight' && now > F.braveAt) { F.braveAt = 1e15; if (Math.random() < .5) { F.brave = true; sayC(pick(L.getBrave), { life: 3000 }); } }
    let tx;
    if (F.brave) {
      const flank = e.x + sg * 13, visitorFlanks = v && v.state === 'battle' && v.warrior;
      tx = visitorFlanks ? e.x + sg * 22 : flank;
      if (tx < 8 || tx > 120) tx = A.x - sg * 15;
    } else tx = A.x - sg * 11;
    tx = clamp(tx, 8, 120);
    const d = tx - rt.x, walking = Math.abs(d) > .8;
    rt.x += Math.sign(d) * Math.min(Math.abs(d), (F.brave ? 40 : 30) * dt);
    rt.dir = e.x >= rt.x ? 1 : -1;
    const tt = now - rt.t0;
    let pose;
    if (walking) pose = actPose('walk', tt);
    else if (F.brave) pose = now - F.lastSwing < 700 ? actPose('swing', (now - F.lastSwing) + 50) : actPose('flex', tt);
    else pose = actPose(alt(now, 1400) ? 'hide' : 'scared', tt);
    pose.weapon = F.brave ? true : pose.weapon;
    if (F.brave && !walking && ['standoff', 'fight', 'scare'].includes(e.state) && now > F.nextAtk) {
      F.nextAtk = now + 1050 + rnd(0, 650); F.lastSwing = now; try { W.audio.play('swing'); } catch (er) { }
      const p = clamp(.34 + c.stats.strength / 260 + (c.age >= 10 ? .08 : 0) + (c.level >= 10 ? .04 : 0), .2, .78);
      setTimeout(() => {
        const cur = W.Enemies && W.Enemies.cur; if (cur !== e || e.state === 'leave' || e.state === 'dead' || !active()) return;
        if (Math.random() < p) {
          if (e.hp > 1) { e.hp--; e.hitT = performance.now(); try { W.audio.play('hit'); W.Particles.burst('star', e.x, e.y - e.k.h / 2, 3, { speed: 22, life: 450 }); } catch (er) { } }
          else { F.killed = true; F.taps = (F.taps || 0) + 1; tapEnemy(e); setTimeout(() => creditJournal(F), 60); }
          if (F.lines < 4 && Math.random() < .35) { F.lines++; sayC(fill(v && Math.random() < .45 ? pick(L.withVisitor) : pick(L.hit), Object.assign({ v: v ? v.name : '' }, vv)), { life: 2500 }); }
          else if (v && v.state === 'battle' && F.lines < 4 && Math.random() < .2) { F.lines++; say('v', fill(pick(L.visitorShout), vv), { life: 2500 }); }
        } else if (F.lines < 4 && Math.random() < .15) { F.lines++; sayC(pick(L.miss), { life: 2200 }); try { W.Particles.add({ kind: 'sparkle', x: e.x + rnd(-4, 4), y: e.y - e.k.h / 2, vy: -6, life: 400 }); } catch (er) { } }
      }, 160);
    }
    return pose;
  }
  function fightOver(now) {
    const F = rt.fight; rt.fight = null; if (!F || !active()) return;
    const e = F.e, vv = vars({ m: e.k.name.toLowerCase() });
    if (e.state === 'dead' || (W.G.totals && F.killed)) {
      if (F.brave) creditJournal(F);
      setAct('cheer', 2200, now);
      sayC(fill(pick(L.win), vv), { delay: 1200, life: 5000 });
      if (F.brave && Math.random() < .5) sayW(fill(pick(L.winW), vv), { chain: true });
      const T = W.G.totals; if (F.brave) { T.cmpFights = (T.cmpFights || 0) + 1; }
    } else if (F.brave) sayC(pick(L.fled), { delay: 800, life: 4000 });
  }

  /* =================== MUSIC =================== */
  const Bard = W.Bard;
  function endMusic(stop) {
    if (!rt.music) return;
    if (stop && Bard && Bard.playing && Bard.playing.who === 'companion') Bard.stop();
    rt.music = null; if (rt.act === 'music') setAct('idle', 1500);
  }
  function musicGap() { const G = W.G, f = (W.MUSIC_FREQ || []).find(x => x.id === ((G && G.settings.musicFreq) || 'sometimes')); return f ? f.gap : 0; }
  function canPlayNow(G, now) {
    const c = cp(); if (!c.instrument || !Bard || !W.composeSong) return false;
    if (!musicGap() || G.sleeping || G.ko || enemy() || visitor() || A.act === 'music' || (Bard.playing) || !homeVisible() || inGame()) return false;
    if (c.stats.energy <= 12) return false;
    return true;
  }
  function startMusic(now) {
    const c = cp(), G = W.G, me = { name: c.name, age: c.age, stats: c.stats };
    let song; try { song = W.composeSong(me, c.instrument, { env: W.getEnv(G) }); } catch (e) { return; }
    if (!song || !song.notes || !song.notes.length) return;
    Bard.play(song, c.instrument, 'companion');
    rt.music = { song, t0: now, ni: 0, ms: Bard.songMs(song) }; setAct('music', rt.music.ms, now);
    rt.dir = A.x > rt.x ? 1 : -1;
    const T = G.totals; T.cmpSongs = (T.cmpSongs || 0) + 1;
    if (Math.random() < .5) sayC(pick(L.playC), { life: 3000 });
    sayC(`🎶 “${song.title}”`, { life: 4000 });
    sayW(fill(pick(L.hearC), vars()), { delay: Math.min(rt.music.ms * .6, 6000), life: rt.music.ms + 2000 });
  }
  function musicPose(now) {
    const M = rt.music, c = cp(), id = c.instrument, song = M.song, tt = now - M.t0, beatMs = 60000 / song.bpm, tier = song.tier;
    const ins = (W.INSTRUMENTS || []).find(i => i.id === id) || {};
    const pose = Object.assign({}, W.instrumentPose ? W.instrumentPose(id) : {}, { instrument: id, weapon: false, bob: alt(tt, beatMs) ? -1 : 0, headDy: alt(tt, beatMs * 2) });
    pose.eyes = tier === 0 ? (alt(tt, 900) ? 'wide' : 'happy') : tier >= 3 && alt(tt, 2400) ? 'closed' : 'happy';
    pose.mouth = ins.wind ? 'o' : 'smile';
    switch (id) {
      case 'guitar': case 'lute': pose.armF = 1; pose.armB = alt(tt, beatMs / 2) ? 6 : 0; break;
      case 'harp': pose.armF = alt(tt, beatMs / 2) ? 1 : 6; pose.armB = 0; break;
      case 'fiddle': pose.armF = 5; pose.armB = alt(tt, beatMs) ? 6 : 1; break;
      case 'drum': case 'xylophone': pose.armF = alt(tt, beatMs / 2) ? 2 : 6; pose.armB = alt(tt, beatMs / 2) ? 6 : 2; break;
      case 'bells': pose.armF = alt(tt, beatMs / 2) ? 2 : 3; break;
    }
    /* a floating note for every note played */
    if (rt.anc) {
      const spb = 60000 / song.bpm; let i = M.ni;
      while (i < song.notes.length && song.notes[i].t * spb <= tt) {
        const n = song.notes[i]; i++;
        if (n.x === 'hat' || n.x === 'grace' || (n.x && n.x !== 'squeak' && Math.random() < .6)) continue;
        try { W.Particles.add({ kind: 'note', x: rt.anc.headX + rt.dir * (rt.anc.hw / 2 + 3) + rnd(-3, 3), y: rt.anc.top + 2, vy: -12 - tier * 2, vx: rt.dir * rnd(2, 8), life: 1100 + tier * 150, col: n.x === 'squeak' ? '#ff6a6a' : (ins.col || '#ffd84a') }); } catch (e) { }
      }
      M.ni = i;
    }
    return pose;
  }
  /* your Warrior waits while the companion plays */
  if (Bard && Bard.due) { const due0 = Bard.due; Bard.due = function () { if (rt.music && active()) return false; return due0.apply(this, arguments); }; }
  /* the companion listens to your Warrior's songs */
  let heardSong = null;
  function hearTick(now) {
    const p = A.params || {}, song = A.act === 'music' ? p.song : null;
    if (!song || song === heardSong) return;
    heardSong = song;
    if (Math.random() < .55) { const t = song.tier, key = t <= 0 ? 'lo' : t >= 3 ? 'hi' : 'mid'; sayC(fill(pick(L.hearMain[key]), vars()), { delay: 2200, life: 8000 }); }
  }

  /* =================== CARE REACTIONS =================== */
  const CARE = { feed: 'feed', drink: 'drink', clean: 'clean', trainAction: 'train', heal: 'heal', pet: 'pet' };
  Object.keys(CARE).forEach(fn => {
    const f = W.Game[fn]; if (typeof f !== 'function') return;
    W.Game[fn] = function () {
      const r = f.apply(this, arguments);
      try {
        if (r && r.ok && active() && !W.G.sleeping && (fn !== 'pet' || Math.random() < .35) && Math.random() < .85) {
          const k = CARE[fn]; sayC(fill(pick(L.care[k][rel()]), vars()), { delay: k === 'train' ? 2600 : 1800, life: 9000 });
          rt.react = { kind: k, until: performance.now() + 2600 };
        }
      } catch (e) { }
      return r;
    };
  });

  /* =================== IDLE CHATTER =================== */
  function chatTick(now, G) {
    if (now < rt.nextChat) return;
    rt.nextChat = now + rnd(45, 100) * 1000;
    if (G.sleeping || enemy() || visitor() || Q.length || !homeVisible() || A.act === 'music' || rt.music) return;
    const r = rel(), v = vars(), roll = Math.random();
    if (G.ko) { sayC(fill(pick(L.ko), v)); return; }
    if ((G.sick || G.injured) && roll < .5) { sayC(fill(pick(L.sick), v)); return; }
    if (roll < .45) { const t = pick(L.chatC[r]); sayC(fill(t[0], v)); sayW(fill(t[1], v), { chain: true }); }
    else if (roll < .65) { const t = pick(L.chatW[r]); sayW(fill(t[0], v)); sayC(fill(t[1], v), { chain: true }); }
    else if (roll < .82) { const env = W.getEnv(G), k = env.kind === 'storm' ? 'storm' : env.kind === 'rain' ? 'rain' : env.kind === 'snow' ? 'snow' : env.kind === 'fog' ? 'fog' : env.hot ? 'hot' : env.cold ? 'cold' : env.night ? 'night' : 'clear'; sayC(fill(pick(L.weather[k]), v)); }
    else sayC(fill(pick(L.solo[r]), v));
  }

  /* =================== PER FRAME =================== */
  const upd0 = A.update;
  A.update = function (now, G, env) {
    const r = upd0.apply(this, arguments);
    try { tick(now, G, env); } catch (e) { console.error(e); }
    return r;
  };
  let wasActive = false;
  function tick(now, G) {
    const dt = Math.min(100, now - (rt.lt || now)) / 1000; rt.lt = now;
    if (inGame()) { endMusic(true); return; }
    const on = active();
    if (on !== wasActive) { wasActive = on; if (on) { reset(); rt.nextChat = now + rnd(15, 30) * 1000; rt.nextSong = now + musicGap() * rnd(.5, 1.2) + 20000; } else { endMusic(true); hideC(true); Q.length = 0; } }
    if (!on) return;
    if (cVisible() && (vVisible() || wVisible())) hideC(true);     /* never two bubbles at once */
    pump(now); placeC(false); visitTick(now);
    /* the music watchdog */
    if (rt.music && (!Bard.playing || Bard.playing.song !== rt.music.song || now - rt.music.t0 > rt.music.ms || !homeVisible())) endMusic(!homeVisible());
    /* asleep: tucked in the tent with your Warrior */
    if (G.sleeping && !G.ko) {
      if (!rt.lastSleep) { rt.lastSleep = true; endMusic(true); rt.fight = null; if (rt.seenAwake && homeVisible()) W.Game.log('care', `🏕️ ${G.name} and ${cp().name} crawled into the tent.`); }
      rt.hidden = true;
      if (now - (rt.zT || 0) > 2600) { rt.zT = now; try { W.Particles.add({ kind: 'zzz', x: A.x + rnd(4, 8), y: GY() - 11, vy: -6, vx: rnd(2, 5), life: 2400 }); } catch (e) { } }
      return;
    }
    if (rt.lastSleep) { rt.lastSleep = false; rt.hidden = false; rt.x = clamp(A.x + 15, 12, 116); rt.dir = -1; setAct('sleepy', 2200, now); sayC(fill(pick(L.wake), vars()), { delay: 1500, life: 6000 }); }
    rt.hidden = false; rt.seenAwake = true;
    const c = cp(), tt = now - rt.t0;
    let pose = null;
    /* monsters */
    const e = enemy();
    if (e && !G.ko) { pose = fightTick(now, G, e, dt); }
    else if (rt.fight) fightOver(now);
    /* music */
    if (!pose) {
      hearTick(now);
      if (!rt.music && now > rt.nextSong) { rt.nextSong = now + (musicGap() || 9e9) * rnd(1.3, 2.4); if (canPlayNow(G, now) && Math.random() < .7) startMusic(now); }
      if (rt.music) pose = musicPose(now);
    }
    if (!pose) {
      const v = visitor(), vl = curVisitLine();
      let tx = null;
      if (G.ko) { tx = A.x + (rt.side || 1) * 12; }
      else if (v && v.state !== 'leave') { const side = v.x >= A.x ? -1 : 1; tx = A.x + side * 16; if (tx < 10 || tx > 118) tx = A.x - side * 9; }
      else if (A.act === 'train') tx = clamp(A.x - 20, 10, 118);
      else {
        const home = A.x + rt.side * 17;
        if (rt.act === 'walk' && rt.tx != null) tx = rt.tx;
        else if (Math.abs(rt.x - home) > 22) tx = home;
        if (now - rt.t0 > rt.dur && rt.act !== 'walk') {
          const roll = Math.random(), S = c.stats, P = c.pers;
          if (roll < .3) { rt.side = Math.random() < .3 ? -rt.side : rt.side; rt.tx = clamp(A.x + rt.side * rnd(13, 26), 10, 118); setAct('walk', 6000, now); }
          else setAct(W.wpick(['idle', 'look', 'sit', 'flex', 'think', 'jump', 'wave', 'hearts', 'dance', 'swing'], k => ({ idle: 4, look: 2, sit: 1.5 + Math.max(0, -P.vigor) / 30, flex: .8 + S.strength / 80, think: .6 + Math.max(0, P.curiosity) / 50, jump: S.happiness > 55 ? 1 : .2, wave: .5, hearts: P.warmth > 20 ? .8 : .1, dance: S.happiness > 70 ? .8 : .1, swing: .5 + Math.max(0, P.bravery) / 50 })[k]), rnd(2500, 5000), now);
        }
      }
      if (tx != null) {
        tx = clamp(tx, 10, 118); const d = tx - rt.x;
        if (Math.abs(d) > .8) { rt.x += Math.sign(d) * Math.min(Math.abs(d), 22 * dt); rt.dir = d > 0 ? 1 : -1; if (rt.act !== 'walk') { rt.walkTmp = true; } }
        else { if (rt.act === 'walk') { rt.tx = null; setAct('idle', rnd(2000, 4000), now); } rt.walkTmp = false; }
      } else rt.walkTmp = false;
      const moving = rt.walkTmp || (rt.act === 'walk' && rt.tx != null);
      /* who to look at */
      if (!moving) { if (v && v.state !== 'leave') rt.dir = (vl && vl.who === 'w') ? (A.x > rt.x ? 1 : -1) : (v.x > rt.x ? 1 : -1); else if (now % 9000 < 6000) rt.dir = A.x > rt.x ? 1 : -1; }
      if (moving) pose = actPose('walk', tt);
      else if (G.ko) pose = actPose('sad', tt);
      else if (rt.react && now < rt.react.until) pose = actPose(rt.react.kind === 'train' ? 'cheer' : rt.react.kind === 'pet' ? 'hearts' : 'wave', tt);
      else if (A.act === 'music') pose = actPose(c.stats.happiness > 55 ? 'dance' : 'sit', tt);
      else if (A.act === 'train') pose = actPose(alt(now, 1800) ? 'cheer' : 'look', tt);
      else if (vl && vl.who === 'c') pose = { mouth: alt(now, 160) ? 'open' : 'smile', eyes: 'open', headDy: alt(now, 700) };
      else if (v && v.state === 'talk') pose = { mouth: 'smile', eyes: 'open', headDy: alt(now, 900) };
      else if (now - rt.pokeT < 900) pose = actPose('jump', now - rt.pokeT);
      else pose = actPose(rt.act === 'walk' ? 'idle' : rt.act, tt);
      if (now < rt.talkUntil && !moving) { pose.mouth = alt(now, 160) ? 'open' : (pose.mouth || 'smile'); }
    }
    rt.pose = Object.assign(basePose(now), pose || {});
    chatTick(now, G);
  }

  /* =================== DRAWING =================== */
  let drawing = false, cFight = false;
  const rend0 = A.render;
  A.render = function () { drawing = true; try { return rend0.apply(this, arguments); } finally { drawing = false; } };
  const front0 = W.drawSceneFront;
  W.drawSceneFront = function (ctx, env, t) {
    if (drawing && active() && !rt.hidden && W.G && !W.G.sleeping && !inGame()) {
      const m = ctx.getTransform ? ctx.getTransform() : null;
      try { drawCompanion(ctx, t); } catch (e) { console.error(e); } finally { if (m) ctx.setTransform(m); ctx.globalAlpha = 1; }
    }
    return front0.apply(this, arguments);
  };
  function drawCompanion(ctx, t) {
    const c = cp(), pose = Object.assign({}, rt.pose || {});
    cFight = !!(rt.fight && rt.fight.brave && pose.weapon);
    try {
      const anc = W.drawWarrior(ctx, c.dna, { x: rt.x, y: GY() + (pose._dy || 0), dir: rt.dir, age: c.age, t, pose, scars: c.scars, traits: c.traits, build: c.build, pers: c.pers, path: c.path, noShadow: true });
      if (anc) rt.anc = anc;
    } finally { cFight = false; }
  }
  /* the companion fights with the real weapon they were born with (not a stick) */
  const pw0 = W.paintWeapon;
  if (pw0) W.paintWeapon = function (R, tools, id, hx, hy, ang, Lb, tier, pal, t, stick) {
    if (cFight) { stick = false; Lb = Math.max(Lb, 9); tier = Math.max(tier, 1); }
    return pw0.call(this, R, tools, id, hx, hy, ang, Lb, tier, pal, t, stick);
  };
  /* tap the companion to say hi */
  (function bindTap() {
    const wrap = $('screenwrap'), cv = $('screen'); if (!wrap || !cv) return;
    wrap.addEventListener('pointerdown', ev => {
      if (rt.tapping || !active() || rt.hidden || !rt.anc || W.G.sleeping) return;
      const r = cv.getBoundingClientRect(); if (!r.width) return;
      const px = (ev.clientX - r.left) / r.width * 128, py = (ev.clientY - r.top) / r.height * 114;
      if (Math.abs(px - rt.x) > 8 || py < rt.anc.top - 2 || py > GY() + 3) return;
      const e = enemy(); if (e && Math.abs(px - e.x) <= 11 && py >= e.y - e.k.h - 6 && py <= e.y + 5) return;
      ev.stopImmediatePropagation(); ev.preventDefault();
      try { W.audio.init(); W.audio.play('poke'); W.Particles.add({ kind: 'heart', x: rt.anc.headX, y: rt.anc.top, vy: -14, life: 1000 }); } catch (e) { }
      rt.pokeT = performance.now();
      if (!anyOnScreen() && !Q.length && Math.random() < .75) sayC(pick(L.poke), { life: 2500 });
    }, true);
  })();

  /* =================== SETTINGS > COMPANION =================== */
  const portrait = (canvas, c, pose) => { try { W.portrait(canvas, c.dna, { age: c.age, scars: c.scars, traits: c.traits, build: c.build, pers: c.pers, path: c.path, pose: pose || { eyes: 'happy', mouth: 'smile' } }, { align: 'bottom', pad: 4 }); } catch (e) { } };
  const bar = (v, col) => `<div class="bar"><i style="width:${clamp(v, 0, 100)}%;--c:${col}"></i></div>`;
  const statRow = (c, k, col) => `<div class="statrow"><span>${W.STAT_LABEL[k] || k}</span>${bar(c.stats[k], col)}<span class="num">${Math.round(c.stats[k])}</span></div>`;
  function describe(c) {
    const rc = W.RACES[c.race] || { name: c.race }, ds = W.describeDNA(c.dna), rar = (W.RARITY || []).find(r => r.id === c.dna.rarity) || { name: '', color: '#ccc' };
    const stg = W.STAGES[W.stageOf(c.age)], P = c.path && W.PATHS[c.path], ins = c.instrument && W.INSTRUMENTS ? W.INSTRUMENTS.find(i => i.id === c.instrument) : null;
    return { rc, ds, rar, stg, P, ins };
  }
  function cardHTML() {
    const G = W.G, s = G.companion, c = cp();
    let h = '';
    if (c) {
      const D = describe(c), r = rel(), relTxt = r === 'older' ? `${D.stg.name}, ${Math.abs(c.age - G.age)} days older than ${esc(G.name)}` : r === 'younger' ? `${D.stg.name}, ${Math.abs(c.age - G.age)} days younger than ${esc(G.name)}` : `${D.stg.name}, about the same age as ${esc(G.name)}`;
      h += `<div class="cmp-top"><canvas class="cmp-pv" id="cmp-pv"></canvas><div class="grow"><b style="font-size:17px;color:var(--gold)">${esc(c.name)}</b>
          <div class="muted">${c.gender === 'female' ? '♀' : '♂'} ${esc(D.rc.name)} · Day ${c.age} · LV ${c.level}</div><div class="muted">${relTxt}</div></div>
          <button class="toggle ${s.on ? 'on' : ''}" id="cmp-on" aria-label="Companion on or off"></button></div>
        <div class="muted" style="margin-top:8px">${s.on ? `${esc(c.name)} is hanging out with ${esc(G.name)} on the home screen.` : `${esc(c.name)} is resting. Turn them on to bring them back. Nothing is lost while they're off.`}</div>
        <details id="cmp-det"><summary>📋 ${esc(c.name)}'s stats</summary>
          <div class="muted" style="margin-bottom:6px">A snapshot from ${c.sharedAt ? W.fmtDate(c.sharedAt) : 'when they were shared'}. Companions don't age or change here.</div>
          <div><span class="rar" style="color:${D.rar.color};border-color:${D.rar.color}">${esc(D.rar.name)}</span> <span class="tag">${esc(D.stg.name)}</span>${D.P ? `<span class="tag">${D.P.icon} ${esc(D.P.name)}</span>` : ''}</div>
          <p>Weapon: <b>${esc(D.ds.weapon)}</b> · Plays: <b>${D.ins ? esc(D.ins.name) : 'nothing yet'}</b> · Armor: <b>${esc(D.ds.cls)}</b> · Hair: <b>${esc(D.ds.hair)}</b> · Marking: <b>${esc(D.ds.marking)}</b></p>
          <p>Personality: <b>${esc(W.persTitle(c.pers))}</b>${c.scars ? ` · Scars: <b>${c.scars}</b>` : ''} · Monsters beaten: <b>${c.monsters}</b> · Songs played: <b>${c.songs}</b></p>
          ${c.traits.length ? `<div>${c.traits.map(t => `<span class="tag">${W.TRAITS[t].e} ${esc(W.TRAITS[t].n)}</span>`).join('')}</div>` : ''}
          <div class="cmp-sub">Vitals</div>${statRow(c, 'hunger', '#ff9f43')}${statRow(c, 'thirst', '#4aa8ff')}${statRow(c, 'fun', '#b46bff')}${statRow(c, 'energy', '#ffd84a')}${statRow(c, 'hygiene', '#5eead4')}${statRow(c, 'health', '#ff5c7a')}
          <div class="cmp-sub">Heart & Mind</div>${statRow(c, 'happiness', '#4cd37b')}${statRow(c, 'sadness', '#6a8cff')}${statRow(c, 'strength', '#ff7a45')}${statRow(c, 'wisdom', '#9a6bff')}${statRow(c, 'courage', '#ffcf4a')}${statRow(c, 'bond', '#ff7ab8')}
          <p class="muted">DNA #${esc(c.dna.code || '')} · ${(W.G.totals.cmpFights || 0)} fights together · ${(W.G.totals.cmpSongs || 0)} songs played here</p>
        </details>
        <button class="btn ghost block" id="cmp-del" style="margin-top:10px;border-color:#a82a48;color:#ff9ab0">🗑️ Delete companion</button>`;
    } else {
      h += `<div class="muted">Bring a friend's Warrior to live with ${esc(G.name)}. They hang out, sleep in the tent, fight monsters, play music and chat. You can have one companion at a time.</div>`;
    }
    h += `<div class="cmp-sub">Share ${esc(G.name)}'s DNA</div>
      <div class="muted" style="margin-bottom:8px">Send it to a friend so ${esc(G.name)} can be their companion. It's a snapshot of how ${esc(G.name)} looks and feels right now.</div>
      <div class="btns"><button class="btn gold" id="cmp-share">📤 Share DNA file</button>
      <div class="btns two"><button class="btn" id="cmp-copy">📋 Copy code</button><button class="btn" id="cmp-qr">🔳 Show QR code</button></div>
      <button class="btn" id="cmp-text">💬 Send code as a message</button></div>
      <div class="cmp-sub">${c ? 'Replace companion' : 'Import a companion'}</div>
      <div class="btns"><button class="btn ${c ? '' : 'gold'}" id="cmp-scan">📷 Scan a QR code</button>
      <div class="btns two"><button class="btn" id="cmp-file">📂 Import file</button><button class="btn" id="cmp-paste">⌨️ Paste code</button></div></div>
      <input type="file" id="cmp-f" accept=".json,.txt,.warrior,application/json,text/plain" class="vh">`;
    return h;
  }
  function renderCard() {
    const card = $('cmp-card'); if (!card) return;
    const open = $('cmp-det') && $('cmp-det').open;
    card.innerHTML = cardHTML(); bindCard();
    if (open && $('cmp-det')) $('cmp-det').open = true;
    const c = cp(); if (c && $('cmp-pv')) requestAnimationFrame(() => portrait($('cmp-pv'), c));
  }
  C.renderCard = renderCard;
  function bindCard() {
    const G = W.G, tap = () => { try { W.audio.init(); W.audio.play('tap'); } catch (e) { } };
    const on = $('cmp-on'); if (on) on.onclick = () => {
      G.companion.on = !G.companion.on; W.Game.save(); try { W.audio.play(G.companion.on ? 'equip' : 'back'); } catch (e) { }
      const c = cp(); W.Game.log('event', G.companion.on ? `🤝 ${c.name} came back to hang out with ${G.name}.` : `🤝 ${c.name} went off to rest for a while.`);
      UI.toast(G.companion.on ? `${c.name} is back! 🤝` : `${c.name} is resting. Turn them back on any time.`, 2600); renderCard();
    };
    const del = $('cmp-del'); if (del) del.onclick = () => { tap(); confirmDelete(); };
    $('cmp-share').onclick = () => { tap(); shareFile(); };
    $('cmp-copy').onclick = async () => { tap(); const code = C.code(); try { await navigator.clipboard.writeText(code); UI.toast(`${G.name}'s DNA code copied! Paste it to a friend. 📋`, 3200); } catch (e) { showCode(code); } };
    $('cmp-text').onclick = async () => { tap(); const code = C.code(), text = `Meet ${G.name}, my Warrior! Add them as a companion: Settings > Companion > Paste code.\n\n${code}`; try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } showCode(code); };
    $('cmp-qr').onclick = () => { tap(); showQR(); };
    $('cmp-scan').onclick = () => { tap(); scan(); };
    $('cmp-file').onclick = () => { tap(); $('cmp-f').click(); };
    $('cmp-f').onchange = e => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => tryImport(String(rd.result)); rd.readAsText(f); e.target.value = ''; };
    $('cmp-paste').onclick = () => { tap(); pasteSheet(); };
  }
  function inject() {
    const host = $('v-settings'); if (!host || $('cmp-card')) return;
    const heads = Array.from(host.querySelectorAll('h2.sec')), bk = heads.find(h => /backup/i.test(h.textContent)); if (!bk) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = `<h2 class="sec">Companion</h2><div class="card" id="cmp-card"></div>`;
    bk.before(...wrap.childNodes);
    renderCard();
  }
  const host = $('v-settings');
  if (host && window.MutationObserver) new MutationObserver(inject).observe(host, { childList: true, subtree: true });

  /* ---------- sharing ---------- */
  async function shareFile() {
    const G = W.G, code = C.code(), json = JSON.stringify({ app: 'Warrior', kind: 'companion', v: 1, name: G.name, code }, null, 1);
    const name = `warrior-dna-${(G.name || 'warrior').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    try {
      const file = new File([json], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: `${G.name}'s Warrior DNA`, text: `Add ${G.name} as a companion in Warrior: Settings > Companion > Import file.` }); UI.toast('DNA shared! 🤝', 2600); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    UI.toast('DNA file saved 💾', 2600);
  }
  function showCode(code) {
    const sh = UI.sheet(`<h3>📋 ${esc(W.G.name)}'s DNA code</h3><div class="sub">Select all of it and copy, then send it to a friend.</div><textarea id="cmp-code" readonly style="min-height:120px;font-size:12px">${esc(code)}</textarea><button class="btn gold block" id="cmp-cok" style="margin-top:10px">Done</button>`);
    const ta = sh.querySelector('#cmp-code'); setTimeout(() => { ta.focus(); ta.select(); }, 300); sh.querySelector('#cmp-cok').onclick = () => UI.closeSheet();
  }
  function showQR() {
    const G = W.G;
    const sh = UI.sheet(`<h3>🔳 ${esc(G.name)}'s DNA</h3><div class="sub">On your friend's phone: <b>Settings › Companion › Scan a QR code</b>, then point the camera here. Turn your brightness up if it's slow.</div>
      <canvas class="cmp-qr" id="cmp-qrc"></canvas><button class="btn gold block" id="cmp-qok" style="margin-top:6px">Done</button>`);
    requestAnimationFrame(() => { try { W.QR.draw(sh.querySelector('#cmp-qrc'), C.qrText(), 300); } catch (e) { UI.toast('Could not make a QR code. Use Copy code instead.', 3200); } });
    sh.querySelector('#cmp-qok').onclick = () => UI.closeSheet();
  }
  /* ---------- importing ---------- */
  function pasteSheet() {
    const sh = UI.sheet(`<h3>⌨️ Paste a companion code</h3><div class="sub">Paste the code your friend sent you (it starts with WCMP1:). A full Warrior backup code works too.</div>
      <textarea id="cmp-in" placeholder="WCMP1:…"></textarea><div class="btns two" style="margin-top:10px"><button class="btn ghost" id="cmp-pno">Cancel</button><button class="btn gold" id="cmp-pgo">Import</button></div>`);
    sh.querySelector('#cmp-pno').onclick = () => UI.closeSheet();
    sh.querySelector('#cmp-pgo').onclick = () => { const v = sh.querySelector('#cmp-in').value; if (!v.trim()) { UI.toast('Paste a code first.'); return; } tryImport(v); };
  }
  function tryImport(text) {
    const r = parse(text);
    if (!r.ok) { UI.toast(r.msg, 4000); try { W.audio.play('wrong'); } catch (e) { } return; }
    if ((r.cp.seed >>> 0) === (W.G.seed >>> 0) && r.cp.race === W.G.race) { UI.toast(`That's ${W.G.name}'s own DNA! Share it with a friend instead. 😄`, 4000); try { W.audio.play('wrong'); } catch (e) { } return; }
    confirmImport(r);
  }
  function confirmImport(r) {
    const G = W.G, c = r.cp, D = describe(c), old = cp();
    const sh = UI.sheet(`<div class="resultcard"><div class="muted">🤝 NEW COMPANION</div><canvas class="cmp-pv-big" id="cmp-big"></canvas><h3>${esc(c.name)}</h3>
      <div class="story"><span class="rar" style="color:${D.rar.color};border-color:${D.rar.color}">${esc(D.rar.name)} ${esc(D.rc.name)}</span><br>${c.gender === 'female' ? '♀ Girl' : '♂ Boy'} · ${esc(D.stg.name)} · Day ${c.age} · Level ${c.level}<br>
      Wields a ${esc(D.ds.weapon.toLowerCase())}${D.ins ? ` · plays the ${esc(D.ins.name.toLowerCase())}` : ''}</div>
      ${old ? `<div class="muted" style="margin-bottom:8px">This replaces ${esc(old.name)}. You can only have one companion.</div>` : ''}
      <div class="btns two"><button class="btn ghost" id="cmp-ino">Cancel</button><button class="btn gold" id="cmp-iyes">Add ${esc(c.name)}</button></div></div>`, { modal: true });
    requestAnimationFrame(() => portrait(sh.querySelector('#cmp-big'), c, { eyes: 'happy', mouth: 'grin', armF: 2, armB: 2 }));
    sh.querySelector('#cmp-ino').onclick = () => UI.closeSheet();
    sh.querySelector('#cmp-iyes').onclick = () => {
      G.companion = { d: r.arr, on: true, at: Date.now() }; cacheKey = '';
      const T = G.totals; T.cmpAdded = (T.cmpAdded || 0) + 1;
      W.Game.log('event', `🤝 ${c.name} the ${(W.RACES[c.race] || {}).name || ''} warrior joined ${G.name} as a companion!`);
      if (W.Game.checkBadges) W.Game.checkBadges(); W.Game.save();
      UI.closeSheet(true); try { W.audio.play('level'); } catch (e) { }
      UI.toast(`${c.name} moved in! Head Home to say hi. 🤝`, 3400); renderCard();
      wasActive = false;
      const v = vars(); sayC(fill(pick(['Hi, {me}! I\'m {c}. Nice place!', 'So THIS is where you live, {me}!', 'Hello! {c} reporting for duty!']), v), { delay: 1500, life: 30000 }); sayW(fill(pick(['Welcome, {c}! Make yourself at home.', 'A new friend! Hi, {c}!', 'Hey {c}! Glad you\'re here.']), v), { chain: true });
    };
  }
  function confirmDelete() {
    const c = cp(); if (!c) return;
    const sh = UI.sheet(`<div class="resultcard"><div class="big">👋</div><h3>Delete ${esc(c.name)}?</h3><div class="story">${esc(c.name)} will leave for good. You can always import them again if your friend shares their DNA. To just give them a break, use the on/off switch instead.</div>
      <div class="btns two"><button class="btn gold" id="cmp-dno">Keep them</button><button class="btn red" id="cmp-dyes">Delete</button></div></div>`, { modal: true });
    sh.querySelector('#cmp-dno').onclick = () => UI.closeSheet();
    sh.querySelector('#cmp-dyes').onclick = () => { const G = W.G; W.Game.log('event', `👋 ${c.name} said goodbye and went home.`); G.companion = null; cacheKey = ''; W.Game.save(); UI.closeSheet(true); try { W.audio.play('back'); } catch (e) { } UI.toast(`${c.name} went home. 👋`, 2600); renderCard(); };
  }
  /* ---------- scanning a QR code with the camera ---------- */
  function scan() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { UI.toast('This device can\'t use the camera here. Ask your friend for the code instead.', 4200); return; }
    let stream = null, raf = 0, done = false, busy = false, detector = null, lastTry = 0;
    const stop = () => { done = true; cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(t => { try { t.stop(); } catch (e) { } }); stream = null; };
    const sh = UI.sheet(`<h3>📷 Scan a QR code</h3><div class="sub">Point the camera at your friend's Warrior DNA QR code (their Settings › Companion › Show QR code).</div>
      <div class="cmp-scanbox"><video class="cmp-video" id="cmp-vid" playsinline muted autoplay></video></div><div class="muted" id="cmp-st" style="text-align:center;margin:8px 0">Starting the camera…</div>
      <button class="btn ghost block" id="cmp-sno">Cancel</button>`, { onClose: stop });
    const vid = sh.querySelector('#cmp-vid'), st = sh.querySelector('#cmp-st'), cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
    sh.querySelector('#cmp-sno').onclick = () => UI.closeSheet();
    try { if ('BarcodeDetector' in window) detector = new window.BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { detector = null; }
    const found = text => {
      if (done) return; const r = parse(text);
      if (!r.ok) { st.textContent = 'That QR code isn\'t Warrior DNA. Keep looking…'; return; }
      stop(); try { W.audio.play('coin'); } catch (e) { } UI.closeSheet(true); setTimeout(() => tryImport(text), 60);
    };
    const loop = async now => {
      if (done) return; raf = requestAnimationFrame(loop);
      if (busy || now - lastTry < 120 || vid.readyState < 2 || !vid.videoWidth) return;
      busy = true; lastTry = now;
      try {
        if (detector) { const codes = await detector.detect(vid); if (codes && codes[0] && codes[0].rawValue) { found(codes[0].rawValue); return; } }
        const sc = Math.min(1, 520 / Math.max(vid.videoWidth, vid.videoHeight)), w = Math.round(vid.videoWidth * sc), h = Math.round(vid.videoHeight * sc);
        if (cv.width !== w) { cv.width = w; cv.height = h; }
        cx.drawImage(vid, 0, 0, w, h);
        const d = cx.getImageData(0, 0, w, h).data, g = new Uint8Array(w * h);
        for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
        const txt = W.QR.decode(g, w, h); if (txt) found(txt);
      } catch (e) { } finally { busy = false; }
    };
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }).then(s => {
      if (done) { s.getTracks().forEach(t => t.stop()); return; }
      stream = s; vid.srcObject = s; const p = vid.play(); if (p && p.catch) p.catch(() => { });
      st.textContent = 'Looking for a QR code…'; raf = requestAnimationFrame(loop);
    }).catch(err => {
      st.innerHTML = err && err.name === 'NotAllowedError' ? 'Camera permission was denied. On iPhone: <b>Settings › Safari › Camera › Allow</b>, then try again. Or use <b>Paste code</b>.' : 'Could not start the camera. Use <b>Paste code</b> or <b>Import file</b> instead.';
    });
  }

  /* =================== BADGES =================== */
  if (W.BADGES) {
    const has = id => W.BADGES.some(b => b.id === id), T = G => G.totals || {};
    const add = b => { if (!has(b.id)) W.BADGES.push(Object.assign({ secret: false }, b)); };
    add({ cat: 'heart', tier: 1, id: 'cmp_add', e: '🤝', n: 'Best Buds', d: 'Add a companion from a friend.', t: G => (T(G).cmpAdded || 0) >= 1 });
    add({ cat: 'heart', tier: 2, id: 'cmp_fight5', e: '⚔️', n: 'Tag Team', d: 'Beat 5 monsters with your companion.', t: G => (T(G).cmpFights || 0) >= 5, p: G => [Math.min(T(G).cmpFights || 0, 5), 5] });
    add({ cat: 'heart', tier: 3, id: 'cmp_fight25', e: '🛡️', n: 'Unbreakable Duo', d: 'Beat 25 monsters with your companion.', t: G => (T(G).cmpFights || 0) >= 25, p: G => [Math.min(T(G).cmpFights || 0, 25), 25] });
    add({ cat: 'heart', tier: 1, id: 'cmp_songs5', e: '🎶', n: 'Front Row Seat', d: 'Hear your companion play 5 songs.', t: G => (T(G).cmpSongs || 0) >= 5, p: G => [Math.min(T(G).cmpSongs || 0, 5), 5] });
  }

  /* =================== HOW TO PLAY: a line about companions =================== */
  const how0 = UI.howTo;
  if (how0) UI.howTo = function () {
    const r = how0.apply(this, arguments);
    try {
      const card = document.querySelector('#sheet-root .sheet .card');
      if (card && !card.querySelector('.cmp-help')) { const p = document.createElement('p'); p.className = 'cmp-help'; p.innerHTML = '🤝 <b>Companions.</b> In Settings › Companion, share your Warrior\'s DNA (file, code or QR code) and import a friend\'s. Their Warrior moves in: they hang out, sleep in the tent, fight monsters with their own weapon, play their own instrument and chat with your Warrior and visitors. They\'re a snapshot, so they don\'t age or need care, and they sit out mini-games. Turn them off or delete them any time.'; const ref = Array.from(card.querySelectorAll('p')).find(x => /Visitors stop by/.test(x.textContent)); if (ref) ref.after(p); else card.appendChild(p); }
    } catch (e) { }
    return r;
  };
})();
