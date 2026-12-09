/* Warrior — 1-core.js
   The original app: helpers, data, sound, drawing, the first scenes, game rules, behavior, music, monsters, the first mini-games and all the screens.
   Contains, in load order: util.js, data.js, audio.js, sprite.js, scene.js, scene2.js, scene3.js, game.js, anim.js, bard.js, enemies.js, minigames.js, ui.js, layout.js.
   Each section starts with a ===== FILE: name.js ===== marker so things are easy to find.
   One section failing no longer stops the rest of this file. */
'use strict';

/* ===================================== FILE: util.js ===================================== */
/* Warrior — utilities */
'use strict';
const W = window.W = { v: 2 };
W.$ = (s, r = document) => r.querySelector(s);
W.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));
W.clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
W.rnd = (a, b) => a + Math.random() * (b - a);
W.rint = (a, b) => Math.floor(W.rnd(a, b + 1));
W.pick = (arr, r = Math.random) => arr[Math.floor(r() * arr.length)];
W.chance = p => Math.random() < p;
W.mulberry = function (a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
};
W.wpick = function (items, wfn, r = Math.random) {
  let tot = 0; const ws = items.map(i => { const w = Math.max(0, wfn(i)); tot += w; return w; });
  if (tot <= 0) return items[Math.floor(r() * items.length)];
  let x = r() * tot;
  for (let i = 0; i < items.length; i++) { x -= ws[i]; if (x <= 0) return items[i]; }
  return items[items.length - 1];
};
W.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
W.cap = s => s.charAt(0).toUpperCase() + s.slice(1);
W.sleep = ms => new Promise(r => setTimeout(r, ms));
W.fmtDate = ts => new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
W.fmtTime = ts => new Date(ts).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
W.cToF = c => c * 9 / 5 + 32;
W._hx = {};
W.hexMix = function (a, b, t) {
  const k = a + b + (t * 100 | 0); if (W._hx[k]) return W._hx[k];
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round((pa >> 16) * (1 - t) + (pb >> 16) * t);
  const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
  const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
  const out = '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  if (Object.keys(W._hx).length > 6000) W._hx = {};
  return (W._hx[k] = out);
};
W.shade = (hex, amt) => amt >= 0 ? W.hexMix(hex, '#ffffff', amt) : W.hexMix(hex, '#000000', -amt);
/* size a canvas bitmap to its on-screen size so art stays crisp on high-density phone screens */
W.fitBitmap = function (c) {
  const r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1;
  const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  return [w, h];
};
W.KEY = 'warrior.save.v1';
W.store = {
  load() { try { const r = localStorage.getItem(W.KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } },
  save(s) { try { localStorage.setItem(W.KEY, JSON.stringify(s)); return true; } catch (e) { return false; } },
  clear() { try { localStorage.removeItem(W.KEY); } catch (e) { } }
};
;

/* ===================================== FILE: data.js ===================================== */
/* Warrior — game data: races, weapons, classes, growth paths, traits, foods, events, dialogue, pixel icons */
'use strict';

/* ---------- Pixel icons (tiny bitmaps) ---------- */
W.PAL = {
  k: '#1a1325', w: '#ffffff', r: '#ef4f62', R: '#a52a3d', o: '#ff9f43', O: '#d9741e', y: '#ffd84a', Y: '#c9962b',
  g: '#4cd37b', G: '#2a8f52', b: '#4aa8ff', B: '#2a6fc9', p: '#b46bff', P: '#7a3fc4', n: '#9a6a3c', N: '#6a4424',
  s: '#d7dfeb', S: '#8794a6', c: '#5eead4', m: '#f7a8c4', t: '#f2d2a4', d: '#3b2c57'
};
W.ICONS = {
  heart: ['.rr...rr.', 'rwrr.rrrr', 'rrrrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'],
  feed: ['....oooo..', '...ooooOo.', '..oooooooo', '..ooooooOo', '...oooooo.', '..woooo...', '.wwo......', 'wwww......', '.ww.......'],
  drink: ['...nnnn...', '....ww....', '....ww....', '...wppw...', '..wpppPw..', '.wppppPPw.', '.wppwpPPw.', '.wpppPPPw.', '..wPPPPw..', '...wwww...'],
  play: ['..........', '.SSSSSSSS.', 'SSSSSSSSSS', 'SSkSSSSySS', 'SkkkSSySSS', 'SSkSSSSbSS', 'SSSSSSSSSS', '.SSS..SSS.'],
  train: ['.......wss', '......wsSs', '.....wsS..', '....wsS...', '.y.wsS....', '.yywS.....', '..yy......', '.nyyy.....', 'nn..y.....', 'n.........'],
  clean: ['..........', '...wwww...', '..wbbbbw..', '.wbwbbbbw.', '.wbbbbbbw.', '.wbbbbbbw.', '..wbbbbw..', '...wwww...'],
  sleep: ['....yyyy..', '..yyyyy...', '.yyyy.....', '.yyy......', 'yyyy......', 'yyyy......', '.yyyy..y..', '.yyyyyyy..', '..yyyyy...', '....yyy...'],
  heal: ['...gggg...', '...gwwg...', '.gggwwggg.', '.gwwwwwwg.', '.gwwwwwwg.', '.gggwwggg.', '...gwwg...', '...gggg...'],
  pet: ['.mm....mm.', 'mmmm..mmmm', 'mmmm..mmmm', '.mm....mm.', '..mmmmmm..', '.mmmmmmmm.', '.mmmmmmmm.', '..mm..mm..'],
  star: ['....yy....', '....yy....', '...yyyy...', 'yyyyyyyyyy', '.yyyyyyyy.', '..yyyyyy..', '..yyyyyy..', '.yyy..yyy.', '.yy....yy.'],
  skull: ['..wwwwww..', '.wwwwwwww.', 'wwwwwwwwww', 'wwkkwwkkww', 'wwkkwwkkww', 'wwwwkkwwww', '.wwwwwwww.', '..wkwkwkw.', '..wwwwwww.'],
  castle: ['s.s.ss.s.s', 'ssssssssss', '.SSSSSSSS.', '.SSkSSkSS.', '.SSSSSSSS.', '.SSSkkSSS.', '.SSSkkSSS.', '.SSSkkSSS.'],
  chart: ['..........', '.......gg.', '...bb..gg.', '...bb..gg.', '.rr.bb.gg.', '.rr.bb.gg.', '.rr.bb.gg.', 'kkkkkkkkkk'],
  scroll: ['.tttttttt.', 'tt.ttttttt', '.t.NNNNNt.', '.t.t...tt.', '.t.NNNNNt.', '.t.t...tt.', '.t.NNNNNt.', 'ttttttttt.', '.tttttttt.'],
  gear: ['....ss....', '.s.ssss.s.', '.ssssssss.', '..ssSSss..', 'sssSkkSsss', 'sssSkkSsss', '..ssSSss..', '.ssssssss.', '.s.ssss.s.', '....ss....'],
  drop: ['....bb....', '....bb....', '...bbbb...', '..bbbbbb..', '.bbwbbbbb.', '.bwbbbbbb.', '.bbbbbbbb.', '..bbbbbb..', '...bbbb...'],
  bolt: ['.....yyy..', '....yyy...', '...yyy....', '..yyyyyy..', '....yyy...', '...yy.....', '..yy......', '.y........'],
  coin: ['...yyyy...', '..yYYYYy..', '.yYyyyyYy.', '.yYyYYyYy.', '.yYyyyyYy.', '.yYyYYyYy.', '..yYYYYy..', '...yyyy...'],
  fun: ['..........', '.pppppppp.', 'ppppppppp.', 'ppkpppyppp', 'pkkkppyypp', 'ppkpppppbp', 'pppppppppp', '.ppp..ppp.'],
  egg: ['...wwww...', '..wwwwww..', '.wwwppwww.', '.wwwwwwww.', 'wwpwwwwwww', 'wwwwwwpwww', 'wwwwwwwwww', '.wwwwwwww.', '..wwwwww..'],
  dice: ['wwwwwwwwww', 'wkkwwwwkkw', 'wkkwwwwkkw', 'wwwwkkwwww', 'wwwwkkwwww', 'wkkwwwwkkw', 'wkkwwwwkkw', 'wwwwwwwwww'],
  mtn: ['..........', '.....w....', '....www...', '...wwSw...', '..wSSSSw.s', '.SSSSSSSSS', 'SSSSSSSSSS', 'GGGGGGGGGG']
};
W.iconCache = {};
W.icon = function (name, scale = 2) {
  const key = name + '@' + scale;
  if (W.iconCache[key]) return W.iconCache[key];
  const rows = W.ICONS[name]; if (!rows) return '';
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const c = document.createElement('canvas'); c.width = w * scale; c.height = h * scale;
  const x = c.getContext('2d');
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.' || !W.PAL[ch]) return;
    x.fillStyle = W.PAL[ch]; x.fillRect(i * scale, j * scale, scale, scale);
  }));
  return (W.iconCache[key] = c.toDataURL());
};
W.iconImg = (name, scale = 2, cls = '') => `<img class="pxi ${cls}" alt="" src="${W.icon(name, scale)}">`;

/* ---------- Races (skin tones are user-selectable; each is a base colour) ---------- */
const S3 = b => [b, W.shade(b, -.17), W.shade(b, .2)];
W.RACES = {
  human: {
    name: 'Human', blurb: 'Adaptable & stubborn. Great at pretending to know the plan.',
    tones: ['#fbe3cf', '#f6d2b5', '#e8b78d', '#d9a07a', '#c68a5e', '#a8744a', '#8d5a3b', '#5c3a26'], stocky: 0, size: 1
  },
  elf: {
    name: 'Elf', blurb: 'Graceful, pointy-eared, and very opinionated about trees.',
    tones: ['#f6e6d8', '#f2dcc8', '#dbe7d2', '#c8e3d8', '#d4c7ee', '#e8d0a8', '#b88a5e', '#8a6a52'], stocky: -1, size: 1
  },
  dwarf: {
    name: 'Dwarf', blurb: 'Short, sturdy, and powered entirely by stubbornness and stew.',
    tones: ['#f0c4a4', '#e9b08c', '#d99a76', '#b87a58', '#8b5a40', '#6c4129'], stocky: 2, size: 0.92
  },
  orc: {
    name: 'Orc', blurb: 'Big, green, and surprisingly into poetry. Tusks included.',
    tones: ['#6fa35a', '#4f7f3f', '#5b8a6b', '#a6b585', '#7d8b94', '#9a6a58', '#7a6a9a'], stocky: 2, size: 1.05
  },
  goblin: {
    name: 'Goblin', blurb: 'Tiny, clever, gigantic ears. Will absolutely steal your snacks.',
    tones: ['#9acd4a', '#c9d44a', '#6fc2a2', '#8fbf5f', '#c0a060', '#7fb8a0'], stocky: 0, size: 0.9
  },
  dragonkin: {
    name: 'Dragonkin', blurb: 'Scaly, horned, tail-equipped. Warm to the touch, hot in a debate.',
    tones: ['#d9533f', '#3f8fd9', '#3fbf7a', '#e0b43a', '#9a5fd9', '#2fb5b5', '#e4e4ea', '#3d4250'], stocky: 1, size: 1.02
  },
  undead: {
    name: 'Undead', blurb: 'Pale, spooky, and shockingly cheerful for someone with no pulse.',
    tones: ['#d8dccb', '#a7b5ad', '#9eb3c9', '#c9c0a6', '#8fa078', '#b0a0c0'], stocky: -1, size: 1
  },
  cyber: {
    name: 'Cyber', blurb: 'Beep-boop but make it heroic. Runs on snacks and firmware.',
    tones: ['#b8c2cc', '#d6b45a', '#5f7fb8', '#c0c0d0', '#7a8a7a', '#c85a5a', '#3d4250'], stocky: 0, size: 1
  }
};
Object.values(W.RACES).forEach(r => { r.skins = r.tones.map(S3); });
W.RACE_ORDER = ['human', 'elf', 'dwarf', 'orc', 'goblin', 'dragonkin', 'undead', 'cyber'];
W.EGG_TINT = { human: '#ffe8c8', elf: '#d8f4e0', dwarf: '#e9c9a0', orc: '#b8e0a0', goblin: '#d6f08a', dragonkin: '#ffb3a0', undead: '#d6dcee', cyber: '#bfe3f5' };

W.HAIR_COLORS = [
  ['#2a2230', 8], ['#4a2f23', 9], ['#7a4a2a', 9], ['#a2432b', 6], ['#e6c15a', 7], ['#efe9d2', 4], ['#c8372d', 4], ['#9aa0a8', 4],
  ['#f4f4f4', 2], ['#3a6fd8', 2], ['#e86fb0', 2], ['#3fb76a', 2], ['#8a4fd8', 2], ['#2fc2b8', 2]
];
W.EYE_COLORS = ['#6b3f23', '#1e1e2a', '#3a78d8', '#3a9a52', '#8a7a2a', '#7a8794', '#8a4fd8', '#e0a020', '#d83a3a', '#35d8e8'];
W.HAIR_NAMES = ['Short Crop', 'Spiky', 'Long & Flowing', 'Ponytail', 'Mohawk', 'Top Bun', 'Bob Cut', 'Pigtails', 'Big Fluffy', 'Side Swoop', 'Braids', 'Curly Puff', 'Slick Quiff', 'Long Locks', 'Shaved'];

/* ---------- Weapons (chosen by the player before birth) ---------- */
W.WEAPONS = [
  { id: 'sword', name: 'Sword', desc: 'Balanced, classic, shiny.' },
  { id: 'axe', name: 'Axe', desc: 'Chops trees. And problems.' },
  { id: 'hammer', name: 'Warhammer', desc: 'Subtle as a falling anvil.' },
  { id: 'spear', name: 'Spear', desc: 'Reach is a lifestyle.' },
  { id: 'mace', name: 'Mace', desc: 'Spiky. Thoughtful. Heavy.' },
  { id: 'bow', name: 'Longbow', desc: 'Keeps trouble at a distance.' },
  { id: 'staff', name: 'Magic Staff', desc: 'Glows. Occasionally fizzles.' },
  { id: 'dagger', name: 'Dagger', desc: 'Small, fast, sneaky.' },
  { id: 'katana', name: 'Katana', desc: 'Elegant, sharp, dramatic.' }
];
/* which armour styles tend to go with each weapon (the style is still a surprise) */
W.WEAPON_CLASSES = { sword: [0, 4, 7, 10], axe: [3, 7], hammer: [7, 3, 4, 0], spear: [5, 7, 0, 6, 8], mace: [4, 0, 9], bow: [5, 2, 8], staff: [1, 8, 9, 4], dagger: [2, 5, 10, 1], katana: [6, 2, 9] };

W.CLASSES = [
  { id: 'knight', name: 'Knight', p: ['#7d8ca3', '#4a5a75', '#e8c64a', '#c8d3e0'], shield: 'kite' },
  { id: 'mage', name: 'Mage', p: ['#5d3bb0', '#3a2478', '#f0d24a', '#9be0ff'], shield: null },
  { id: 'rogue', name: 'Rogue', p: ['#3b3f4a', '#23262e', '#b84a3a', '#9aa1ad'], shield: null },
  { id: 'barbarian', name: 'Barbarian', p: ['#a8683a', '#6e4220', '#e8dcc0', '#b0b0b0'], shield: null },
  { id: 'paladin', name: 'Paladin', p: ['#f0ead8', '#c9b88a', '#ffd24a', '#fff6c0'], shield: 'round' },
  { id: 'ranger', name: 'Ranger', p: ['#3e8a4a', '#27593a', '#d8b25a', '#8a6a3a'], shield: null },
  { id: 'samurai', name: 'Samurai', p: ['#b8302f', '#2e2a33', '#e0b84a', '#d0d6de'], shield: null },
  { id: 'viking', name: 'Viking', p: ['#3a6aa8', '#7a4a26', '#e0e0e0', '#9aa0a8'], shield: 'round' },
  { id: 'druid', name: 'Druid', p: ['#4a7a3a', '#2f5428', '#c8a850', '#8fd070'], shield: null },
  { id: 'monk', name: 'Monk', p: ['#d9782a', '#8a4a18', '#f0e0c0', '#e8c890'], shield: null },
  { id: 'pirate', name: 'Buccaneer', p: ['#7a2a2a', '#2a2a3a', '#e0b84a', '#c0c8d0'], shield: null }
];
W.CLASS_NEUTRAL = { id: 'neutral', name: 'Adventurer', p: ['#8a7a5c', '#54483a', '#d2b46a', '#b8bcc4'], shield: null };
W.CAPES = ['#c0392b', '#2c6fd1', '#2e9e5b', '#8e44ad', '#e08a1e', '#26263a', '#d0457a', '#2aa7a7', '#7a1f2e', '#1f4a7a', '#4a6a1f', '#c9a227'];
W.MARKINGS = ['None', 'Freckles', 'War Paint', 'Cheek Blush', 'Tattoo Line', 'Star Mark', 'Lightning Bolt', 'Moon Mark', 'Tribal Stripes', 'Face Gems'];
W.RARITY = [
  { id: 'common', name: 'Common', color: '#cfd8e3' }, { id: 'uncommon', name: 'Uncommon', color: '#6be08f' },
  { id: 'rare', name: 'Rare', color: '#5aa8ff' }, { id: 'epic', name: 'Epic', color: '#c07bff' },
  { id: 'legendary', name: 'Legendary', color: '#ffc83d' }
];
W.STAGES = [
  { min: 0, name: 'Hatchling', blurb: 'Still wearing part of the egg. Adorable. Mostly confused.' },
  { min: 2, name: 'Recruit', blurb: 'Learning which end of the stick is the pointy one.' },
  { min: 5, name: 'Squire', blurb: 'Carries your snacks and dreams of glory.' },
  { min: 10, name: 'Fighter', blurb: 'Armor is coming together. Confidence: also coming together.' },
  { min: 20, name: 'Veteran', blurb: 'Has seen things. Mostly slimes, but still.' },
  { min: 35, name: 'Champion', blurb: 'Gleaming gear, legendary posture.' },
  { min: 60, name: 'Legend', blurb: 'Bards write songs about this one. Bad songs, but songs.' },
  { min: 100, name: 'Mythic', blurb: 'Glows faintly. Has opinions about dragons. Dragons agree.' }
];
W.stageOf = age => { let s = 0; W.STAGES.forEach((st, i) => { if (age >= st.min) s = i; }); return s; };

W.NAMES = ['Sir Munchalot', 'Brunhilda', 'Gronk', 'Pixel', 'Fizzwick', 'Bartholomew', 'Zelda-ish', 'Thorn', 'Mira', 'Kaz', 'Pip', 'Rowan', 'Ember', 'Bjorn', 'Nyx', 'Waffles', 'Boomer', 'Astra', 'Ragnar', 'Tilly', 'Duke', 'Luna', 'Grimble', 'Sparrow', 'Moxie', 'Orin', 'Poppy', 'Axel', 'Sir Reginald', 'Hiccup'];

/* ---------- Personality ---------- */
W.AXES = {
  bravery: { pos: 'Bold', neg: 'Timid', npos: 'Daredevil', nneg: 'Worrier', icon: '🛡️' },
  temper: { pos: 'Fiery', neg: 'Calm', npos: 'Hothead', nneg: 'Zen Master', icon: '🔥' },
  vigor: { pos: 'Hyper', neg: 'Lazy', npos: 'Whirlwind', nneg: 'Couch Knight', icon: '⚡' },
  warmth: { pos: 'Affectionate', neg: 'Aloof', npos: 'Softie', nneg: 'Lone Wolf', icon: '💗' },
  curiosity: { pos: 'Curious', neg: 'Stoic', npos: 'Scholar', nneg: 'Boulder', icon: '🔮' }
};
W.AXIS_KEYS = Object.keys(W.AXES);

/* ---------- Growth paths: a Warrior's life story shapes how they look, act and talk ---------- */
W.PATHS = {
  brawler: { name: 'Brawler', icon: '💪', blurb: 'Solves problems with muscles and enthusiasm.', stat: 'strength', tiers: ['Scrapper', 'Pit Fighter', 'Warlord'], traits: ['armbands', 'pauldrons', 'furcollar'] },
  sage: { name: 'Sage', icon: '📖', blurb: 'Reads the manual. Then the footnotes. Then the other manual.', stat: 'wisdom', tiers: ['Bookworm', 'Scholar', 'Archsage'], traits: ['glasses', 'tome', 'tattoo'] },
  guardian: { name: 'Guardian', icon: '🛡️', blurb: 'Stands in front of the scary thing so you do not have to.', stat: 'courage', tiers: ['Defender', 'Protector', 'Bulwark'], traits: ['pauldrons', 'scarf', 'halo'] },
  daredevil: { name: 'Daredevil', icon: '🪂', blurb: 'Has jumped off a roof "to see". Landed. Mostly.', stat: 'courage', tiers: ['Show-off', 'Stuntknight', 'Skyrunner'], traits: ['goggles', 'scarf', 'earring'] },
  trickster: { name: 'Trickster', icon: '🎭', blurb: 'Smiles a lot. Knows where your snacks are. Suspicious.', stat: 'wisdom', tiers: ['Prankster', 'Rascal', 'Shadowfox'], traits: ['domino', 'earring', 'goggles'] },
  mystic: { name: 'Mystic', icon: '🔮', blurb: 'Hears the wind. The wind is not saying anything. Still nice.', stat: 'wisdom', tiers: ['Seeker', 'Seer', 'Oracle'], traits: ['orbs', 'tattoo', 'halo'] },
  berserker: { name: 'Berserker', icon: '🔥', blurb: 'Loud. Proud. Occasionally on fire (metaphorically).', stat: 'strength', tiers: ['Brawler-ish', 'Rager', 'Stormbringer'], traits: ['warpaint', 'furcollar', 'armbands'] },
  dreamer: { name: 'Dreamer', icon: '🌙', blurb: 'Has a rich inner life. Mostly involving naps.', stat: 'bond', tiers: ['Napper', 'Daydreamer', 'Moonwalker'], traits: ['scarf', 'earring', 'orbs'] },
  survivor: { name: 'Survivor', icon: '⚔️', blurb: 'Every scar has a story. Most of them are about slimes.', stat: 'courage', tiers: ['Scrapper', 'Veteran', 'Unbreakable'], traits: ['eyepatch', 'armbands', 'scarf'] },
  radiant: { name: 'Radiant', icon: '☀️', blurb: 'Sunshine in boots. Occasionally literally glowing.', stat: 'bond', tiers: ['Sparkler', 'Beacon', 'Dawnbringer'], traits: ['halo', 'earring', 'orbs'] }
};
W.PATH_KEYS = Object.keys(W.PATHS);
W.TRAITS = {
  glasses: { n: 'Round Glasses', e: '👓' }, goggles: { n: 'Adventure Goggles', e: '🥽' }, eyepatch: { n: 'Eyepatch', e: '🏴‍☠️' },
  warpaint: { n: 'War Paint', e: '🎨' }, tattoo: { n: 'Glowing Rune Mark', e: '🔷' }, armbands: { n: 'Gold Armbands', e: '💛' },
  halo: { n: 'Halo', e: '😇' }, earring: { n: 'Gem Earring', e: '💎' }, scarf: { n: 'Cozy Scarf', e: '🧣' },
  furcollar: { n: 'Fur Collar', e: '🧥' }, pauldrons: { n: 'Big Shoulder Plates', e: '🛡️' }, domino: { n: 'Domino Mask', e: '🎭' },
  tome: { n: 'Floating Tome', e: '📖' }, orbs: { n: 'Orbiting Orbs', e: '🔮' }, wings: { n: 'Spectral Wings', e: '🪽' }
};

/* ---------- Foods and drinks ---------- */
W.FOODS = [
  { id: 'bread', name: 'Bread Loaf', icon: '🍞', hunger: 24, hint: '+Hunger', cost: 0 },
  { id: 'apple', name: 'Crisp Apple', icon: '🍎', hunger: 13, health: 4, hint: '+Hunger, +Health', cost: 0 },
  { id: 'drumstick', name: 'Giant Drumstick', icon: '🍗', hunger: 36, strength: 0.6, hint: '++Hunger, +Strength', cost: 1 },
  { id: 'fish', name: 'Grilled Fish', icon: '🐟', hunger: 28, wisdom: 0.5, hint: '+Hunger, +Wisdom', cost: 1 },
  { id: 'cheese', name: 'Cheese Wheel', icon: '🧀', hunger: 18, fun: 6, hint: '+Hunger, +Fun', cost: 0 },
  { id: 'stew', name: 'Hearty Stew', icon: '🍲', hunger: 32, warm: true, hint: '++Hunger, warms up', cost: 2 },
  { id: 'cake', name: 'Victory Cake', icon: '🍰', hunger: 14, fun: 22, health: -3, hygiene: -4, hint: 'Treat: +Fun, -Health', cost: 2, treat: true },
  { id: 'mushroom', name: '??? Mushroom', icon: '🍄', hunger: 8, mystery: true, hint: 'Mystery! Could be anything', cost: 0 }
];
W.DRINKS = [
  { id: 'water', name: 'Spring Water', icon: '💧', thirst: 32, hint: '+Thirst', cost: 0 },
  { id: 'milk', name: 'Warm Milk', icon: '🥛', thirst: 22, health: 3, energy: 4, hint: '+Thirst, +Health', cost: 0 },
  { id: 'juice', name: 'Berry Juice', icon: '🫐', thirst: 26, fun: 6, hint: '+Thirst, +Fun', cost: 0 },
  { id: 'mana', name: 'Mana Potion', icon: '🧪', thirst: 18, energy: 16, hint: '+Energy', cost: 3 },
  { id: 'cocoa', name: 'Hot Cocoa', icon: '☕', thirst: 25, fun: 6, warm: true, hint: 'Cozy. Great when cold', cost: 1 },
  { id: 'tea', name: 'Iced Tea', icon: '🧊', thirst: 28, cool: true, hint: 'Refreshing. Great when hot', cost: 1 }
];

/* ---------- Good / bad outcomes ---------- */
W.GOOD_CATS = [
  { id: 'work', name: 'Work / School', icon: '💼' }, { id: 'fitness', name: 'Fitness', icon: '🏃' },
  { id: 'kindness', name: 'Kindness', icon: '🤝' }, { id: 'social', name: 'Social', icon: '🎉' },
  { id: 'creative', name: 'Creative', icon: '🎨' }, { id: 'learning', name: 'Learning', icon: '📚' },
  { id: 'home', name: 'Chores / Home', icon: '🏠' }, { id: 'selfcare', name: 'Self-care', icon: '🧘' },
  { id: 'other', name: 'Something else', icon: '✨' }
];
W.BAD_CATS = [
  { id: 'work', name: 'Work / School', icon: '💼' }, { id: 'health', name: 'Health', icon: '🤒' },
  { id: 'conflict', name: 'Conflict', icon: '💢' }, { id: 'money', name: 'Money', icon: '💸' },
  { id: 'stress', name: 'Stress', icon: '🌪️' }, { id: 'mistake', name: 'Mistake', icon: '🙈' },
  { id: 'loss', name: 'Loss / Lonely', icon: '🌧️' }, { id: 'other', name: 'Something else', icon: '❓' }
];
W.SIZES = [
  { id: 'small', name: 'Small', mult: 0.6, d: 'a minor moment' },
  { id: 'medium', name: 'Medium', mult: 1, d: 'a solid one' },
  { id: 'big', name: 'Big', mult: 1.5, d: 'a major one' },
  { id: 'epic', name: 'Epic', mult: 2.2, d: 'a life-sized one' }
];
W.GOOD = [
  { id: 'surge', t: 'Power Surge', e: '💪', anim: 'flex', cats: ['fitness', 'work'], w: 10, fx: { strength: 6, xp: 18, happiness: 6 }, txt: '{n} felt a surge of power and flexed so hard a nearby slime applauded.' },
  { id: 'dance', t: 'Victory Dance', e: '🕺', anim: 'dance', cats: ['social', 'creative', 'other'], w: 9, fx: { happiness: 14, fun: 16, sadness: -8 }, txt: '{n} broke into a victory dance. Nobody asked. Everybody enjoyed it.' },
  { id: 'treasure', t: 'Treasure Found', e: '💰', anim: 'treasure', cats: ['work', 'home', 'other'], w: 9, fx: { coins: 7, happiness: 8, xp: 10 }, txt: '{n} dug up a chest hidden under a suspiciously fluffy bush.' },
  { id: 'scroll', t: 'Wisdom Scroll', e: '📜', anim: 'think', cats: ['learning', 'creative', 'work'], w: 10, fx: { wisdom: 6, xp: 16 }, p: { curiosity: 6 }, txt: '{n} unrolled an ancient scroll. It said "read the manual." Still, wisdom increased.' },
  { id: 'courage', t: 'Courage Boost', e: '🦁', anim: 'roar', cats: ['fitness', 'conflict', 'other', 'work'], w: 9, fx: { courage: 7, xp: 14 }, p: { bravery: 6 }, txt: '{n} let out a mighty roar. Birds left. Confidence arrived.' },
  { id: 'welcome', t: "Hero's Welcome", e: '🏰', anim: 'hearts', cats: ['kindness', 'social'], w: 10, fx: { bond: 7, happiness: 10, sadness: -10 }, p: { warmth: 5 }, txt: 'The village cheered for {n}. Someone threw flowers. Someone else threw a turnip, but lovingly.' },
  { id: 'wind', t: 'Second Wind', e: '🌬️', anim: 'cheer', cats: ['selfcare', 'fitness', 'home'], w: 8, fx: { energy: 28, health: 12, happiness: 5 }, txt: '{n} caught a second wind and then a third. Somebody call a tailor for the cape.' },
  { id: 'loot', t: 'Epic Loot Drop', e: '🎁', anim: 'treasure', cats: ['work', 'other'], w: 6, fx: { coins: 11, xp: 20, happiness: 8 }, special: 'skill', txt: 'A loot crate fell from the sky. {n} got coins AND a shiny new skill.' },
  { id: 'battlecry', t: 'Battle Cry', e: '📣', anim: 'roar', cats: ['fitness', 'work', 'conflict'], w: 8, fx: { strength: 4, courage: 4, xp: 12 }, p: { temper: 2, bravery: 3 }, txt: '{n} shouted something dramatic. The echo shouted back, a bit embarrassed.' },
  { id: 'peace', t: 'Inner Peace', e: '☮️', anim: 'meditate', cats: ['selfcare', 'kindness'], w: 9, fx: { sadness: -22, wisdom: 3, happiness: 8 }, p: { temper: -7 }, txt: '{n} sat very still and achieved the rare state of "no thoughts, only vibes."' },
  { id: 'montage', t: 'Training Montage', e: '🥋', anim: 'train', cats: ['fitness', 'work', 'learning'], w: 10, fx: { strength: 8, xp: 26, energy: -8, hunger: -6 }, p: { vigor: 3 }, txt: 'Dramatic music started. {n} hit a dummy 400 times. The dummy filed a complaint.' },
  { id: 'charm', t: 'Lucky Charm', e: '🍀', anim: 'sparkle', cats: ['other', 'creative', 'social'], w: 6, fx: { coins: 3, happiness: 7, xp: 8 }, special: 'quirk', txt: '{n} found a four-leaf clover and is now insufferably lucky.' },
  { id: 'feast', t: 'Feast Unlocked', e: '🍖', anim: 'eat', cats: ['social', 'home', 'selfcare'], w: 7, fx: { hunger: 32, thirst: 20, fun: 10, happiness: 6 }, txt: 'A banquet appeared. {n} ate with the passion of a thousand tiny dragons.' },
  { id: 'sidekick', t: 'Friendly Sidekick', e: '🐾', anim: 'hearts', cats: ['kindness', 'social'], w: 8, fx: { bond: 8, fun: 12, happiness: 8 }, p: { warmth: 6 }, txt: 'A very polite slime asked to join the party. {n} said yes immediately.' },
  { id: 'crit', t: 'Critical Hit!', e: '🎯', anim: 'swing', cats: ['work', 'learning', 'fitness'], w: 8, fx: { xp: 42, strength: 3, happiness: 6 }, txt: 'CRITICAL HIT! {n} did triple damage to a tax-form-shaped monster.' },
  { id: 'rainbow', t: 'Rainbow Blessing', e: '🌈', anim: 'cheer', cats: ['selfcare', 'kindness', 'other'], w: 3, fx: { happiness: 28, sadness: -30, bond: 4, health: 10 }, txt: 'A rainbow landed directly on {n}. This is not normal. It is wonderful.' },
  { id: 'quest', t: 'Quest Complete', e: '🏁', anim: 'cheer', cats: ['work', 'home', 'learning'], w: 10, fx: { xp: 36, coins: 6, happiness: 8 }, p: { vigor: 2 }, txt: 'QUEST COMPLETE! {n} checked the box and did a tiny, proud jig.' },
  { id: 'skill', t: 'Shiny New Skill', e: '✨', anim: 'sparkle', cats: ['learning', 'creative', 'work'], w: 8, fx: { wisdom: 3, xp: 18 }, special: 'skill', txt: '{n} concentrated really hard and a new skill popped out like a toaster waffle.' },
  { id: 'hyper', t: 'Hyper Mode', e: '⚡', anim: 'zoom', cats: ['fitness', 'social', 'creative'], w: 6, fx: { fun: 22, energy: 10, happiness: 8 }, p: { vigor: 8 }, txt: '{n} activated Hyper Mode and lapped the campsite 14 times.' },
  { id: 'heartc', t: 'Heart Container', e: '❤️', anim: 'sparkle', cats: ['selfcare', 'fitness'], w: 6, fx: { health: 40, happiness: 6 }, special: 'vitality', txt: 'A heart container! {n} feels sturdier. Mostly in the knees.' },
  { id: 'bard', t: "Bard's Song", e: '🎵', anim: 'sing', cats: ['creative', 'social', 'kindness'], w: 8, fx: { happiness: 14, bond: 4, fun: 10 }, p: { warmth: 3 }, txt: 'A bard wrote a song about the day. The rhyme scheme was questionable, the vibes immaculate.' },
  { id: 'meditate', t: 'Meditation Gains', e: '🧘', anim: 'meditate', cats: ['selfcare', 'learning'], w: 8, fx: { wisdom: 5, sadness: -12, energy: 6 }, p: { vigor: -3, temper: -3 }, txt: '{n} meditated by a stream. A frog nodded respectfully.' },
  { id: 'reroll', t: 'Lucky Reroll', e: '🎲', anim: 'sparkle', cats: ['other', 'creative'], w: 6, fx: {}, special: 'randomStats', txt: 'The gods of RNG smiled. {n} got a handful of random upgrades.' },
  { id: 'pep', t: 'Pep Talk', e: '🗣️', anim: 'cheer', cats: ['kindness', 'social', 'selfcare', 'work'], w: 9, fx: { happiness: 9, courage: 3, wisdom: 2, strength: 2, bond: 3 }, txt: 'You gave {n} a pep talk. They are now 40% more heroic and 100% sparkly-eyed.' },
  { id: 'gearup', t: 'Gear Upgrade', e: '⚙️', anim: 'flex', cats: ['work', 'home', 'creative'], w: 6, fx: { strength: 3, courage: 2, xp: 22 }, special: 'accessory', txt: '{n} polished, patched and upgraded their gear. Looking sharper already.' },
  { id: 'mentor', t: 'Wise Mentor', e: '🧙', anim: 'think', cats: ['learning', 'social', 'work'], w: 6, fx: { wisdom: 5, courage: 2, xp: 22 }, p: { curiosity: 4 }, txt: 'A mysterious stranger shared one (1) incredible tip. Then vanished into a bush. Classic.' }
];
W.BAD = [
  { id: 'ankle', t: 'Twisted Ankle', e: '🦶', anim: 'limp', cats: ['health', 'stress', 'mistake'], w: 8, minSize: 1, fx: { health: -16, strength: -2, happiness: -8 }, special: 'injure', txt: '{n} stepped on a rogue pebble and twisted an ankle. The pebble felt nothing.' },
  { id: 'sniffles', t: 'Sudden Sniffles', e: '🤧', anim: 'sneeze', cats: ['health', 'stress'], w: 9, fx: { energy: -16, happiness: -8 }, special: 'sick', txt: '{n} has the sniffles. Achoo! A nearby bat fainted.' },
  { id: 'nightmare', t: 'Nightmare', e: '😱', anim: 'scared', cats: ['stress', 'loss', 'other'], w: 8, fx: { energy: -20, courage: -4, sadness: 10 }, p: { bravery: -4 }, txt: '{n} dreamed a giant spoon was chasing them. The spoon was weirdly fast.' },
  { id: 'grumpy', t: 'Grumpy Cloud', e: '😤', anim: 'stomp', cats: ['conflict', 'stress', 'work'], w: 9, fx: { happiness: -15, fun: -6 }, p: { temper: 8 }, txt: 'A personal storm cloud followed {n} around all day. It had opinions.' },
  { id: 'hide', t: 'Hiding Behind the Shield', e: '🛡️', anim: 'hide', cats: ['conflict', 'mistake', 'stress'], w: 8, fx: { courage: -6, sadness: 10 }, p: { bravery: -6 }, txt: '{n} hid behind their shield until the scary feeling passed. Valid strategy.' },
  { id: 'slimeambush', t: 'Slime Ambush', e: '🟢', anim: 'scared', cats: ['home', 'mistake', 'other'], w: 7, fx: { health: -8, hygiene: -35 }, special: 'slime', txt: 'A slime ambushed {n} and left a mess. Everything is sticky. Everything.' },
  { id: 'heartache', t: 'Heartache', e: '💔', anim: 'cry', cats: ['loss', 'conflict'], w: 9, fx: { sadness: 26, happiness: -16 }, p: { warmth: 2 }, txt: '{n} sat by a puddle and had a good, long cry. Puddles are great listeners.' },
  { id: 'snacks', t: 'Dropped the Snacks', e: '🍪', anim: 'sad', cats: ['mistake', 'other'], w: 7, fx: { hunger: -22, fun: -8, sadness: 6 }, txt: '{n} dropped the snacks. A seagull took them. A SEAGULL.' },
  { id: 'scar', t: 'Battle Scar', e: '⚔️', anim: 'hurt', cats: ['conflict', 'health', 'stress'], w: 6, minSize: 1, fx: { health: -12, courage: 3, happiness: -6 }, special: 'scar', txt: '{n} came out of it with a scar. It looks tough. It also stings.' },
  { id: 'coins', t: 'Lost Coins', e: '🪙', anim: 'sad', cats: ['money', 'mistake'], w: 9, fx: { coins: -4, happiness: -9 }, txt: 'A hole in the coin pouch. {n} watched shiny coins roll away, one by one.' },
  { id: 'burnout', t: 'Burnout', e: '🪫', anim: 'sleepy', cats: ['work', 'stress'], w: 10, fx: { energy: -30, fun: -15, happiness: -8 }, p: { vigor: -5 }, txt: '{n} ran out of battery. Not a metaphor. Mostly a metaphor.' },
  { id: 'lonely', t: 'Lonely Campfire', e: '🔥', anim: 'sad', cats: ['loss', 'conflict'], w: 8, fx: { bond: -4, sadness: 16, happiness: -8 }, p: { warmth: -4 }, txt: 'The campfire felt quiet tonight. {n} stared at it a lot.' },
  { id: 'sore', t: 'Sore Muscles', e: '🦵', anim: 'limp', cats: ['health', 'stress'], w: 7, fx: { strength: -3, energy: -10 }, txt: '{n} is so sore that even sitting is an epic quest.' },
  { id: 'lost', t: 'Confused in a Maze', e: '🌀', anim: 'dizzy', cats: ['work', 'mistake', 'other'], w: 7, fx: { fun: -10, happiness: -6, xp: 4 }, p: { curiosity: 2 }, txt: '{n} got lost in a hedge maze. They did eventually find the exit. It was the entrance.' },
  { id: 'ragequit', t: 'Rage Quit', e: '🎮', anim: 'rage', cats: ['conflict', 'stress', 'work'], w: 8, fx: { fun: -10, happiness: -12 }, p: { temper: 10 }, txt: '{n} threw the controller. The controller is fine. The controller is always fine.' },
  { id: 'cursedsock', t: 'Cursed Sock', e: '🧦', anim: 'scared', cats: ['other', 'mistake', 'home'], w: 6, fx: {}, special: 'randomHurt', txt: '{n} put on a cursed sock. It is slightly damp, and something got worse.' },
  { id: 'embarrassed', t: 'Embarrassed', e: '😳', anim: 'blush', cats: ['mistake', 'conflict', 'work'], w: 8, fx: { happiness: -10, sadness: 8 }, p: { bravery: -2 }, txt: '{n} tripped over their own cape in front of everyone. A single cricket chirped.' },
  { id: 'stomach', t: 'Stomachache', e: '🤢', anim: 'sick', cats: ['health', 'home'], w: 7, fx: { hunger: -14, health: -9 }, txt: '{n} ate something questionable. Their stomach is hosting a dragon rave.' },
  { id: 'dented', t: 'Dented Shield', e: '🔨', anim: 'sad', cats: ['mistake', 'work', 'conflict'], w: 7, fx: { courage: -3, sadness: 7 }, txt: 'The shield got a big dent. {n} stared at it. "Character," they whispered.' },
  { id: 'lining', t: 'Silver Lining', e: '🌤️', anim: 'think', cats: ['loss', 'conflict', 'mistake', 'stress', 'work'], w: 9, fx: { sadness: 10, wisdom: 7, courage: 3 }, p: { curiosity: 3 }, txt: 'It hurt. But {n} squinted at the mess and learned something real. Ouch AND growth.' },
  { id: 'resolve', t: 'Steeled Resolve', e: '🧱', anim: 'flex', cats: ['conflict', 'stress', 'work', 'money'], w: 8, fx: { strength: 3, courage: 5, happiness: -8 }, p: { bravery: 4 }, txt: 'Knocked down. {n} got up. Grumbled. Got up again.' },
  { id: 'dread', t: 'Existential Dread', e: '🌌', anim: 'think', cats: ['stress', 'loss', 'other'], w: 7, fx: { sadness: 12, wisdom: 3, happiness: -6 }, txt: '{n} wondered what slimes dream about. Then wondered about everything else.' },
  { id: 'fog', t: 'Brain Fog', e: '🌫️', anim: 'dizzy', cats: ['stress', 'health', 'work'], w: 8, fx: { fun: -12, energy: -8, wisdom: -2 }, txt: '{n} walked into a room and forgot why. Then forgot the room.' },
  { id: 'boss', t: 'Boss Fight Loss', e: '👹', anim: 'ko', cats: ['work', 'conflict', 'money', 'health'], w: 5, minSize: 2, fx: { health: -22, sadness: 15, happiness: -14 }, special: 'injure', txt: 'A big boss won this round. {n} is bruised and very, very dramatic about it.' },
  { id: 'rustygear', t: 'Rusty Armor', e: '🟫', anim: 'sad', cats: ['money', 'home', 'mistake'], w: 5, fx: { courage: -2, happiness: -7, hygiene: -10 }, txt: 'Rain got into the armor. {n} now squeaks when they walk. Confidence: also squeaky.' },
  { id: 'rival', t: 'Rival Appears', e: '😈', anim: 'angry', cats: ['conflict', 'work', 'social'], w: 6, fx: { happiness: -8, strength: 1, courage: 2 }, p: { temper: 5, bravery: 3 }, txt: 'A smug rival warrior showed up with a shinier sword. {n} did not like that one bit. {n} is training harder now.' }
];

/* ---------- Skills, quirks, growth events ---------- */
W.SKILLS = ['Whirlwind Slash', 'Shield Bash', 'Healing Hands', 'Fireball Fizzle', 'Sneaky Sneak', 'Power Nap', 'Perfect Parry', 'Treasure Sense', 'Dragon Whisperer', 'Backflip', 'Taunt', "Bard's Lullaby", 'Lockpick', 'Camp Cooking', 'Cartography', 'Rune Reading', 'Moonwalk', 'Critical Eye', 'Stone Skin', 'Quick Draw', 'Slime Wrangling', 'Victory Pose', 'Battle Hum', 'Dramatic Entrance', 'Weather Sense', 'Campfire Stories', 'Knot Tying', 'Tracking', 'Herb Lore', 'Sky Dive'];
W.QUIRKS = ['Collects shiny pebbles', 'Hums while walking', 'Names every slime', 'Refuses to step on cracks', 'Rehearses tiny speeches', 'Salutes the sun', 'Talks to the training dummy', 'Checks every chest for mimics', 'Sleeps with one eye open', 'Loves puddles', 'Hoards snacks', 'Does a victory spin', 'Afraid of butterflies', 'Doodles maps', 'Sighs dramatically', 'Waves at clouds', 'Hugs trees', 'Counts clouds', 'Always has one sock off', 'Names their weapons', 'Sniffs the weather', 'Bows to puddles', 'Pretends floors are lava'];
W.GROWTH = [
  { t: 'had a growth spurt and outgrew their boots.', fx: { strength: 2 } },
  { t: 'learned to whistle. Badly. Constantly.', fx: { fun: 8 }, quirk: true },
  { t: 'stared at a cloud shaped like a dragon for an hour.', fx: { wisdom: 2 }, p: { curiosity: 5 } },
  { t: 'dreamed about being a legendary hero.', fx: { courage: 3, happiness: 5 }, p: { bravery: 3 } },
  { t: 'lost a tooth and the Tooth Goblin left a coin.', fx: { coins: 3 } },
  { t: 'discovered the echo in the cave and yelled at it for ages.', fx: { fun: 8 }, p: { vigor: 3 } },
  { t: 'picked a fight with a bush. The bush won.', fx: { courage: 1, happiness: -3 }, p: { temper: 4 } },
  { t: 'slept through a thunderstorm like a champ.', fx: { energy: 5 }, p: { bravery: 4 } },
  { t: 'made friends with a very polite slime.', fx: { bond: 2 }, p: { warmth: 5 } },
  { t: 'wrote a poem about snacks. It rhymed. Almost.', fx: { wisdom: 1 }, p: { curiosity: 3, warmth: 2 } },
  { t: 'practiced footwork until way past bedtime.', fx: { strength: 2, energy: -6 }, p: { vigor: 3 } },
  { t: 'had a small existential crisis about swords.', fx: { wisdom: 3, happiness: -3 }, p: { curiosity: 2 } },
  { t: 'found a really, really good stick.', fx: { happiness: 6 } },
  { t: 'became mildly obsessed with maps.', fx: { wisdom: 1 }, p: { curiosity: 5 }, quirk: true },
  { t: 'got way too confident after beating a pinecone.', fx: { courage: 3 }, p: { bravery: 4, temper: 2 } },
  { t: 'tried meditation and fell asleep sitting up.', fx: { energy: 6 }, p: { temper: -4, vigor: -3 } },
  { t: 'developed a strong opinion about hats.', fx: {}, p: { curiosity: 2 }, quirk: true },
  { t: 'hugged a very surprised tree.', fx: { happiness: 5 }, p: { warmth: 5 } },
  { t: 'discovered naps are a skill and went pro.', fx: { energy: 8 }, p: { vigor: -4 } },
  { t: 'sprinted around the camp for no reason at all.', fx: { fun: 10, energy: -6 }, p: { vigor: 5 } },
  /* ---- more variations ---- */
  { t: 'taught a bird to salute. The bird is now technically a lieutenant.', fx: { fun: 6, bond: 1 }, p: { warmth: 2, curiosity: 2 } },
  { t: 'tried to arm-wrestle a boulder. Result: tie.', fx: { strength: 2, happiness: 2 }, p: { bravery: 2 } },
  { t: 'organized the sock drawer by "heroic potential".', fx: { wisdom: 1 }, p: { curiosity: 3 }, quirk: true },
  { t: 'spent the whole day perfecting a dramatic cape swish.', fx: { fun: 4 }, p: { vigor: 1 } },
  { t: 'accidentally befriended a grumpy goose.', fx: { bond: 2, happiness: -2 }, p: { warmth: 3, temper: 2 } },
  { t: 'found a map. It was upside down. Adventure still happened.', fx: { fun: 6, wisdom: 1 }, p: { curiosity: 4 } },
  { t: 'wrote their name in the dirt. Spelled it right on the third try.', fx: { wisdom: 1, happiness: 3 } },
  { t: 'looked into a puddle and decided they look heroic.', fx: { courage: 2, happiness: 4 }, p: { bravery: 2 } },
  { t: 'got into a staring contest with a statue. Still going.', fx: { courage: 1 }, p: { temper: -3 } },
  { t: 'baked bread. It could be used as a weapon. Maybe will.', fx: { hunger: 6, fun: 4 }, p: { warmth: 2 } },
  { t: 'got tangled in their own cape and called it a "tactical roll".', fx: { fun: 5 }, p: { vigor: 2 } },
  { t: 'wanted to be a bard for exactly eleven minutes.', fx: { fun: 6, happiness: 3 }, p: { curiosity: 2 } },
  { t: 'saved a worm from the sun. Got emotional.', fx: { bond: 2, happiness: 3 }, p: { warmth: 4 } },
  { t: 'rehearsed a villain monologue. Villain: a doorknob.', fx: { fun: 5 }, p: { temper: 2, curiosity: 1 } },
  { t: 'carried a log all day for training and refused to put it down.', fx: { strength: 3, energy: -8 }, p: { vigor: 2, temper: 2 } },
  { t: 'found a cave. Did not go in. Wrote "later" on the wall.', fx: { wisdom: 2 }, p: { bravery: -2, curiosity: 3 } },
  { t: 'learned to juggle three rocks and one slime. Slime is fine.', fx: { fun: 8, wisdom: 1 }, p: { vigor: 2 } },
  { t: 'had a staring match with the moon. Moon blinked first.', fx: { courage: 2 }, p: { curiosity: 2 } },
  { t: 'tried on a helmet two sizes too big and refused to take it off.', fx: { fun: 6, happiness: 3 } },
  { t: 'wrote a motivational speech for a pebble.', fx: { wisdom: 1, bond: 1 }, p: { warmth: 3 }, quirk: true },
  { t: 'stayed up too late and fought imaginary monsters. Won all of them.', fx: { courage: 2, energy: -8 }, p: { bravery: 3, vigor: 2 } },
  { t: 'discovered that being kind also feels good. Told no one.', fx: { happiness: 5, bond: 2 }, p: { warmth: 5 } },
  { t: 'was shy around a butterfly for most of the afternoon.', fx: { courage: -1 }, p: { bravery: -3 }, quirk: true },
  { t: 'built a tiny fort and named it Fort Nap.', fx: { energy: 6, fun: 4 }, p: { vigor: -3 } },
  { t: 'got a pep talk from a very wise pigeon.', fx: { wisdom: 2, courage: 1 }, p: { curiosity: 2 } },
  /* weather and time-of-day flavored */
  { t: 'built a snowman and gave it a tiny sword. The snowman is now a bodyguard.', fx: { fun: 10, happiness: 5 }, when: (G, E) => E.kind === 'snow' },
  { t: 'caught a snowflake on their tongue and called it a sacred relic.', fx: { fun: 7 }, p: { curiosity: 2 }, when: (G, E) => E.kind === 'snow' },
  { t: 'slid down a hill on their shield. It was both a triumph and an emergency.', fx: { fun: 12, health: -3 }, p: { bravery: 3, vigor: 3 }, when: (G, E) => E.kind === 'snow' || E.cold },
  { t: 'splashed in every puddle in a ten-mile radius.', fx: { fun: 10, hygiene: -8 }, p: { vigor: 3 }, when: (G, E) => E.kind === 'rain' },
  { t: 'listened to rain on the shield. Called it free music.', fx: { happiness: 4, wisdom: 1 }, p: { temper: -3 }, when: (G, E) => E.kind === 'rain' || E.kind === 'storm' },
  { t: 'counted the seconds between lightning and thunder. Counted wrong. Proud anyway.', fx: { wisdom: 1, courage: 2 }, p: { bravery: 3, curiosity: 2 }, when: (G, E) => E.kind === 'storm' },
  { t: 'napped in the sun like a lizard in armor.', fx: { energy: 8, happiness: 3 }, p: { vigor: -2 }, when: (G, E) => E.kind === 'clear' && !E.night },
  { t: 'tried to sell lemonade to a passing knight for three coins. Knight paid in compliments.', fx: { coins: 2, happiness: 3 }, when: (G, E) => E.hot },
  { t: 'sat in the shade and became extremely philosophical about shade.', fx: { wisdom: 2 }, p: { curiosity: 2, temper: -2 }, when: (G, E) => E.hot },
  { t: 'stargazed until a shooting star said "go to bed".', fx: { wisdom: 1, happiness: 4 }, p: { curiosity: 3 }, when: (G, E) => E.night && E.kind === 'clear' },
  { t: 'walked into fog, said "spooky", and walked out again.', fx: { courage: 1 }, p: { bravery: -1 }, when: (G, E) => E.kind === 'fog' },
  { t: 'wrote "WARM" on a snow bank with a big arrow pointing at the campfire.', fx: { fun: 4 }, when: (G, E) => E.cold },
  /* state-driven */
  { t: 'bent a practice sword in half out of sheer enthusiasm.', fx: { strength: 2 }, p: { vigor: 2 }, when: G => G.stats.strength >= 30 },
  { t: 'taught a slime to count to three. The slime refused to go higher.', fx: { wisdom: 2, bond: 1 }, p: { curiosity: 3 }, when: G => G.stats.wisdom >= 25 },
  { t: 'wrote you a thank-you note in crayon. It is mostly pictures of swords.', fx: { bond: 3, happiness: 5 }, p: { warmth: 4 }, when: G => G.stats.bond >= 30 },
  { t: 'told a wildly exaggerated story about their scar. The dragon got bigger every time.', fx: { courage: 2, fun: 4 }, p: { bravery: 2 }, when: G => G.scars > 0 },
  { t: 'got a bit cocky after a good week. Walked into a door.', fx: { happiness: -2, courage: 1 }, p: { temper: 2 }, when: G => G.streaks.pos >= 3 },
  { t: 'dreamed about a really big pie. Woke up hungry.', fx: { hunger: -6 }, when: G => G.stats.hunger < 50 },
  { t: 'learned that rough days end. Looked at the sunrise like it owed them money.', fx: { wisdom: 3, sadness: -5 }, p: { bravery: 2 }, when: G => G.streaks.neg >= 2 },
  { t: 'showed off a new move. It had a lot of spinning. It worked once.', fx: { fun: 6, strength: 1 }, p: { vigor: 3 }, when: G => G.stats.happiness > 70 },
  { t: 'rearranged the whole camp "for better flow".', fx: { wisdom: 1, hygiene: 4 }, p: { curiosity: 2 }, when: G => G.stats.hygiene > 60 },
  { t: 'cuddled up with their weapon and called it "buddy".', fx: { bond: 1, happiness: 3 }, p: { warmth: 3 }, when: G => G.stats.sadness > 40 },
  /* path flavored */
  { t: 'lifted the biggest rock in the area and held it for dramatic effect.', fx: { strength: 3 }, when: G => G.path === 'brawler' },
  { t: 'read the same scroll four times and found a new meaning each time.', fx: { wisdom: 3 }, p: { curiosity: 3 }, when: G => G.path === 'sage' },
  { t: 'stood guard all night because a shadow looked suspicious. It was a tree.', fx: { courage: 3, energy: -6 }, when: G => G.path === 'guardian' },
  { t: 'jumped off the training platform "just to see". Landed in a hay pile. 10/10.', fx: { fun: 8, courage: 2 }, p: { vigor: 3 }, when: G => G.path === 'daredevil' },
  { t: 'swapped everyone\'s boots. Nobody noticed for hours. Legendary.', fx: { fun: 9, wisdom: 1 }, p: { curiosity: 2 }, when: G => G.path === 'trickster' },
  { t: 'heard the wind whisper something. It was "bless you". But still.', fx: { wisdom: 2 }, p: { curiosity: 3 }, when: G => G.path === 'mystic' },
  { t: 'yelled at a rock. The rock yelled back (echo). Round two.', fx: { strength: 1, fun: 4 }, p: { temper: 3 }, when: G => G.path === 'berserker' },
  { t: 'drifted off mid-training and woke up with a fine new sword-shaped dream.', fx: { energy: 7, happiness: 3 }, p: { vigor: -2 }, when: G => G.path === 'dreamer' },
  { t: 'wore the scar like a medal today. Posture: excellent.', fx: { courage: 3 }, when: G => G.path === 'survivor' },
  { t: 'glowed a bit at breakfast. Everyone brought sunglasses.', fx: { happiness: 6, bond: 1 }, p: { warmth: 3 }, when: G => G.path === 'radiant' }
];
W.MILESTONES = {
  1: { t: 'survived the very first day. Everyone is proud. Slimes included.', fx: { happiness: 8, coins: 2 } },
  3: { t: 'is officially "not a baby anymore". They told a goose.', fx: { courage: 2, coins: 3 } },
  7: { t: 'celebrated one whole week! There was a small parade of one slime.', fx: { happiness: 12, coins: 5, bond: 3 } },
  14: { t: 'has been around two weeks and is already telling stories about "back in the day".', fx: { wisdom: 3, coins: 6 } },
  21: { t: 'has a three-week streak of being awesome. Declared a mini-holiday.', fx: { happiness: 12, bond: 4, coins: 8 } },
  30: { t: 'turned one month old! A very long cheer was held. Cake was involved.', fx: { happiness: 18, coins: 12, strength: 2, wisdom: 2 } },
  50: { t: 'hit day fifty. The bards now sing about them, slightly out of tune.', fx: { happiness: 15, coins: 15, courage: 3 } },
  75: { t: 'reached day seventy-five with the confidence of a hundred.', fx: { happiness: 15, coins: 15, wisdom: 3 } },
  100: { t: 'turned one hundred days old. Something ancient and nice stirred. The sky applauded.', fx: { happiness: 25, coins: 30, strength: 4, wisdom: 4, courage: 4 } }
};

/* ---------- Dialogue ---------- */
W.SAY = {
  hungry: ['My belly is making dragon noises!', 'Snack quest, please? 🍖', 'I could eat a whole roasted boar. Or a cracker.', 'Hungry. Very. Send food.'],
  thirsty: ['So thirsty I could drink a moat.', 'Water, please? My tongue is a desert.', 'Potion? Juice? Puddle? Anything!'],
  bored: ['Bored. Can we fight something? Or play?', 'I counted every pebble. Twice.', 'Entertain me, noble friend!'],
  tired: ['Yaaawn. Cape is heavy.', 'Nap quest: accepted.', 'Eyelids: at 3% durability.'],
  dirty: ['I smell like a slime had a party.', 'Soap quest, please. Urgent.', 'Something sticky is following me...'],
  sad: ['*sniff* Today is a grey cloud kind of day.', 'I need a hug. A big one.', 'Pet me? Please?'],
  sick: ['Ugh... feeling woozy.', 'Medicine would be very heroic of you.', 'Everything is a bit spinny.'],
  injured: ['Ow ow ow. Bandage time.', 'It is just a flesh wound. (It hurts.)', 'My leg says "no" to adventures.'],
  happy: ['Best. Day. Ever. 🎉', 'I feel like I could fight a hundred slimes!', 'Life is good, friend!', 'Is this what winning feels like?'],
  poke: ['Hehe, that tickles!', 'Boop received.', 'Yes, noble friend?', 'Did you bring snacks?', 'I am 100% warrior and 100% silly.'],
  bold: ['I could take on a dragon. A small one.', 'Fear is just an NPC.', 'Charge! Toward... that tree!'],
  timid: ['Was that a noise? It was a noise.', 'Can the dragon be on a different map?', 'I brave things... from behind the shield.'],
  fiery: ['Grrr! Why is everything so SLOW?', 'I am calm! (I am not calm.)', 'Somebody hold my sword, I am about to yell.'],
  calm: ['Breathe in. Breathe out. Slay later.', 'Peace is a power-up.', 'Inner calm: loaded.'],
  hyper: ['ZOOM ZOOM ZOOM!', 'Can we go again? Again? AGAIN?', 'I have so much energy it is a problem.'],
  lazy: ['Is it nap o\u2019clock yet?', 'Heroes need rest. Lots. Constantly.', 'I will fight evil right after this sit.'],
  affectionate: ['You are my favorite person in this whole world.', 'Group hug? There is only you? Okay, hug!', 'I saved you the biggest rock.'],
  aloof: ['I am fine. Do not look at me.', 'I work alone. Mostly. Sometimes with snacks.', '...Thanks. Not that I needed it.'],
  curious: ['Why do swords have two edges? Why?', 'I found a bug. I named it Gary.', 'What is on the other side of that hill?'],
  stoic: ['...', 'Hm.', 'I have thoughts. They remain inside.'],
  sun: ['Sunshine! My armor is a toaster. ☀️', 'Perfect day for adventure!', 'Shades on. Heroism up.'],
  hot: ['It is HOT. I am a roasted turkey in plate armor.', 'Why did I wear a metal outfit today?!', 'Cold drink, please. Urgent.'],
  cold: ['B-b-brr! My sword is an icicle.', 'Cold! Stew! Cocoa! Now!', 'I can see my breath. It is judging me.'],
  rain: ['Splish splash! Puddle quest!', 'Rain. Free bath for the armor.', 'My umbrella is my new weapon.'],
  snow: ['SNOW! Snowball fight! You versus... me!', 'Everything is a sparkly fluffy cake!', 'Ooh, I caught a snowflake!'],
  storm: ['T-t-thunder! Did the sky just yell?!', 'Hold me, I am a big brave baby.', 'Lightning is just the sky taking photos. Right?'],
  fog: ['I can not see anything. Not even my feet. Hi feet!', 'Spooky fog. Ghost vibes.'],
  night: ['The stars are so pretty...', 'Is it bedtime? It feels like bedtime.'],
  levelup: ['LEVEL UP! New stats unlocked!', 'I feel stronger! And taller! Maybe!'],
  full: ['I am stuffed like a dragon burrito.', 'No more food. Even I have limits.'],
  gift: ['Ooh, I found something!', 'A shiny thing! Mine now!'],
  p_brawler: ['Did somebody say "lift"?', 'My muscles have muscles.', 'Smash first, ask later. Kidding! ...Mostly.'],
  p_sage: ['Fascinating. Let me consult my notes.', 'Actually, the correct term is "sword-shaped".', 'I read a book about reading books.'],
  p_guardian: ['Stay behind me. I have a shield!', 'Nothing gets past me. Except snacks.', 'I will protect you from that scary leaf.'],
  p_daredevil: ['Hold my cape.', 'It is only dangerous if you think about it!', 'Watch this! ...Okay, do not watch this.'],
  p_trickster: ['Psst. I borrowed your hat.', 'I did not do it. (I did it.)', 'Fun fact: your boots are now mine.'],
  p_mystic: ['The stars told me something. I forgot what.', 'Everything is connected. Especially snacks.', 'I sense... a nap approaching.'],
  p_berserker: ['RAAAAH! ...Sorry. Habit.', 'My battle cry has a battle cry.', 'Louder is better. That is science.'],
  p_dreamer: ['I was just thinking about clouds. Specifically soft ones.', 'Five more minutes of daydreaming.', 'In my dream I was a dragon. A sleepy one.'],
  p_survivor: ['I have survived worse. Like Tuesday.', 'Scars are just souvenirs.', 'Still standing. Barely. But standing.'],
  p_radiant: ['Is it me or is it extra sunny today?', 'Smile! It is contagious!', 'I brought sparkles. Want some?']
};

/* ---------- More things to say (v3.3): extra lines for every feeling, new moods, and mood + weather combos ---------- */
(function () {
  const MORE = {
    hungry: ['I just ate a pebble by accident. Still hungry.', 'My stomach is writing a strongly worded letter.', 'Is that a sandwich? No. It is a rock. Sad.', 'I would trade my sword for a muffin. Do not tell my sword.', 'Grrrowl. That was my belly, not a monster.', 'Feed me and I will slay ANYTHING. After a nap.'],
    thirsty: ['My throat is drier than an old scroll.', 'I licked a dewdrop. It was not enough.', 'Hydration check: failed.', 'If I were a plant I would be crunchy right now.', 'Water. Wet. Please.'],
    bored: ['I have named every cloud. Twice.', 'Can we do a quest? A tiny one?', 'I tried fighting my shadow. It copied all my moves.', 'Boredom level: watching paint dry on a shield.', 'Play with me or I will start doing interpretive dance.', 'I am so bored I alphabetized my snacks.'],
    tired: ['My sword weighs a thousand pounds now.', 'Just resting my eyes. Heroically.', 'Zzz… huh? I was awake. Totally.', 'Battery at 1%. Please plug in a bed.', 'If a dragon shows up, tell it to come back tomorrow.'],
    dirty: ['A fly is following me. It has friends now.', 'I smell like a swamp that gave up.', 'There is mud in places mud should not be.', 'Bath? Bath. BATH.', 'Even the slimes think I need a wash.'],
    sad: ['Today feels heavy, like wet armor.', 'Can you sit with me for a bit?', 'I am okay. Mostly. Kind of. Not really.', 'Even my cape looks droopy today.', 'A hug would fix about 80% of this.', 'I tried to be brave today. It was hard.'],
    sick: ['Achoo! Sorry. That one had a sword in it.', 'My nose is a waterfall.', 'Everything tastes like old socks.', 'Am I green? I feel green.', 'Please tell the bards I fought bravely against these germs.'],
    injured: ['I am walking like a crab. A brave crab.', 'Bandages are just armor for your feelings.', 'Ouch. That spot. Yes, that one.', 'I will heal. Probably. With snacks.'],
    happy: ['I feel like a sunbeam with a sword!', 'Everything is awesome and I am awesome in it.', 'Today I could high-five a dragon.', 'My heart is doing a little jig.', 'You are the best adventure buddy ever!', 'I am so happy my boots are happy.'],
    ecstatic: ['BEST DAY IN THE HISTORY OF DAYS!', 'I could lift a castle right now. Maybe two.', 'I am glowing. Am I glowing? I feel glowing.', 'Somebody write a song about this moment!', 'I am so happy I might explode into confetti.', 'Everything is perfect. Even the slimes look cute.'],
    content: ['Not bad. Not bad at all.', 'A calm, steady kind of day.', 'I am cozy and that is enough.', 'Just vibing. Warrior style.', 'All quiet on the warrior front.', 'Life is pretty okay, friend.'],
    meh: ['Eh. It is a day.', 'I am fine. Just… fine.', 'Feeling kind of beige today.', 'Could be better. Could be worse. Could be lunch.', 'My enthusiasm is on a coffee break.'],
    angry: ['Hmph! Everything is annoying today.', 'Do NOT talk to me before snacks.', 'I am counting to ten. I am at four. It is not working.', 'Who put this rock here?! I will fight it.', 'Grr. Grr I say!', 'I am not grumpy. I am "strategically irritated".'],
    cold: ['My teeth are playing drums.', 'I would hug a campfire if it let me.', 'Cold cold cold cold cold.', 'I can not feel my toes. Are they still there?', 'Brr. Even my sword wants a scarf.'],
    bold: ['Point me at the scariest thing. I will wave at it. Bravely.', 'Danger is my middle name. My first name is also Danger.', 'No fear. Only snacks and courage.'],
    timid: ['I am brave on the inside. Very far inside.', 'Did the bushes just move? Please say no.', 'I will be right behind you. Way behind.'],
    fiery: ['I am a volcano of determination!', 'Something is about to get bonked.', 'My temper has a temper.'],
    calm: ['Like a quiet lake on a still morning.', 'Breathe. The sword can wait.', 'Calm is my superpower.'],
    hyper: ['Race you to that tree! And back! And again!', 'I had ONE berry and now I can see sounds.', 'Let us do everything. Right now. All of it.'],
    lazy: ['Walking is just falling with extra steps.', 'I am conserving energy for something important. Probably napping.', 'Carry me? Please?'],
    affectionate: ['You make every day a good quest.', 'I made you a flower crown. It is mostly weeds. With love.', 'Best. Friend. Ever.'],
    aloof: ['I suppose you are… acceptable company.', 'Hmph. Fine. You can stay.', 'I do not need help. (Maybe a little.)'],
    curious: ['What happens if I lick the moon? Asking for science.', 'This leaf has seven sides! Wait, no, five.', 'Where do clouds go at night?'],
    stoic: ['The mountain does not complain. Neither do I.', 'Noted.', '…Yes.'],
    sun: ['The sun says hi. I said hi back.', 'Warm armor, warm heart.', 'Squinting heroically into the sunshine.'],
    hot: ['I am basically a toasted marshmallow.', 'Sweating in places armor does not cover.', 'Is the ground lava? It feels like lava.'],
    cold_w: [],
    rain: ['The puddles are calling my name!', 'Wet socks: the true enemy.', 'Pitter patter, let us get at her! Wait, that is not right.'],
    snow: ['I made a snow angel. It looks like a snow potato.', 'Snowball fight! You are on!', 'Look, my footprints are following me!'],
    storm: ['The sky is VERY upset about something.', 'I am not scared. My knees are just dancing.', 'Thunder? More like BLUNDER. …Please make it stop.'],
    fog: ['Fog is just a cloud that got lost.', 'Hello? Is anyone there? Hello, tree.', 'Perfect weather for sneaking.'],
    night: ['The moon is my night light.', 'Shh. The world is sleeping.', 'I see a star that looks like a sword!'],
    cloudy: ['Clouds are just sky pillows.', 'Grey skies, but my sword is still shiny.', 'The sun is playing hide and seek.'],
    /* mood + weather together */
    rain_sad: ['The rain matches my mood today.', 'Even the sky is crying with me.', 'Rainy day blues…'],
    rain_happy: ['Puddle stomp party! Who is in?', 'Singing in the rain! Badly, but happily!'],
    snow_sad: ['The snow is pretty, but I feel kind of chilly inside.', 'I tried to build a snowman. It looked lonely.'],
    snow_happy: ['SNOW DAY! Best present ever!', 'I am a happy little snowflake with a sword!'],
    storm_sad: ['Stormy outside, stormy inside.', 'Can we hide under a blanket until this passes?'],
    storm_happy: ['Lightning! Nature is doing fireworks for me!', 'Even the thunder cannot ruin my good mood!'],
    sun_sad: ['The sun is out, but I am still a bit cloudy.', 'Sunshine helps. A little.'],
    sun_happy: ['Sun is out and so is my smile!', 'Perfect day to be a hero!'],
    night_sad: ['The night feels extra long tonight.', 'Can you leave a light on for me?'],
    night_happy: ['The stars are winking at me!', 'Best night ever. Even the owls agree.'],
    hot_sad: ['Too hot and too blue. Ugh.', 'I am melting and moping.'],
    hot_happy: ['Hot day, cool warrior.', 'Beach day! Wait, is there a beach? Imagine a beach!'],
    cold_sad: ['Cold and grumpy, like a frozen goblin.', 'I need cocoa and a cuddle.'],
    cold_happy: ['Crisp air, happy heart!', 'Cold is just nature saying "wear a cape".'],
    fog_sad: ['I feel as foggy as the weather.', 'Lost in the fog. And in my feelings.'],
    fog_happy: ['Mysterious fog! Adventure awaits!', 'I am a sneaky fog ninja now!']
  };
  Object.keys(MORE).forEach(k => { if (!MORE[k].length) return; W.SAY[k] = (W.SAY[k] || []).concat(MORE[k]); });
})();
/* ---------- Ambient random events ---------- */
W.AMBIENT = [
  { id: 'coin', say: 'Found a shiny coin on the ground!', fx: { coins: 1, happiness: 2 }, anim: 'cheer', w: 10, em: '🪙' },
  { id: 'butterfly', say: 'A butterfly landed on my sword. I am a flower now.', fx: { happiness: 3, fun: 6 }, anim: 'look', w: 9, em: '🦋' },
  { id: 'slime', say: 'A wild slime appeared! ...and left. Rude.', fx: { fun: 5 }, anim: 'swing', w: 8, em: '🟢' },
  { id: 'bard', say: 'A passing bard played a song just for me!', fx: { happiness: 5, fun: 5 }, anim: 'dance', w: 7, em: '🎶' },
  { id: 'mimic', say: 'The chest was a MIMIC! I escaped. Barely. Sort of.', fx: { courage: 1, happiness: -2, fun: 4 }, anim: 'scared', w: 5, em: '📦' },
  { id: 'rock', say: 'Found a rock shaped like a sword. Best day ever.', fx: { happiness: 4, wisdom: 0.5 }, anim: 'cheer', w: 8, em: '🪨' },
  { id: 'stretch', say: 'Doing my morning stretches. Hero stuff.', fx: { energy: 2 }, anim: 'flex', w: 8, em: '🤸' },
  { id: 'cloud', say: 'Cloud shaped like a dragon! (Or a fluffy sock.)', fx: { fun: 4, wisdom: 0.3 }, anim: 'look', w: 8, em: '☁️' },
  { id: 'gift', say: 'Somebody left a gift at the gate! Mystery!', fx: { coins: 2, happiness: 4 }, anim: 'treasure', w: 5, em: '🎁' }
];

/* ---------- Device frame colors ---------- */
W.FRAMES = [
  { id: 'auto', n: 'Match cape' }, { id: '#6a4fd8', n: 'Royal Purple' }, { id: '#c8344a', n: 'Crimson' }, { id: '#2f7fe0', n: 'Ocean Blue' },
  { id: '#2e9e5b', n: 'Forest Green' }, { id: '#e0a020', n: 'Gold' }, { id: '#2a2f45', n: 'Midnight' }, { id: '#e8e4f0', n: 'Pearl' },
  { id: '#e86fa8', n: 'Rose' }, { id: '#1fb5a5', n: 'Teal' }, { id: '#e8762a', n: 'Ember Orange' }, { id: '#8794a6', n: 'Steel' }, { id: '#7ac830', n: 'Lime' }
];
;

/* ===================================== FILE: audio.js ===================================== */
try {
/* Warrior — synthesized 8-bit sound effects + generative chiptune (no audio files needed, works offline) */
'use strict';
W.audio = {
  ctx: null, master: null, sfxOn: true, musicOn: false, vol: 0.7, _mt: null, _step: 0, _next: 0, _loop: 0,
  init() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        this.master = this.ctx.createGain(); this.master.gain.value = this.vol; this.master.connect(this.ctx.destination);
        this.musicGain = this.ctx.createGain(); this.musicGain.gain.value = 0.55; this.musicGain.connect(this.master);
      } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  setVol(v) { this.vol = v; if (this.master) this.master.gain.value = v; },
  tone(f, dur, type = 'square', vol = 0.16, when = 0, slideTo = null, dest = null) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.master);
    o.start(t); o.stop(t + dur + 0.05);
  },
  noise(dur, vol = 0.15, when = 0, freq = 2000, type = 'lowpass') {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + when, n = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = this.ctx.createBufferSource(); s.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t);
  },
  seq(notes, step = 0.09, type = 'square', vol = 0.15) {
    notes.forEach((n, i) => { if (n) this.tone(n, step * 1.2, type, vol, i * step); });
  },
  play(name) {
    if (!this.sfxOn) return; this.init(); if (!this.ctx) return;
    const N = { C4: 262, D4: 294, E4: 330, F4: 349, G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880, C6: 1047 };
    switch (name) {
      case 'tap': this.tone(660, 0.05, 'square', 0.1); break;
      case 'select': this.seq([N.E5, N.A5], 0.05, 'square', 0.1); break;
      case 'back': this.seq([N.A4, N.E4], 0.05, 'square', 0.1); break;
      case 'open': this.tone(300, 0.14, 'square', 0.1, 0, 900); break;
      case 'close': this.tone(800, 0.12, 'square', 0.1, 0, 300); break;
      case 'eat': for (let i = 0; i < 5; i++) { this.noise(0.05, 0.12, i * 0.2, 1200); this.tone(180 + (i % 2) * 40, 0.06, 'square', 0.07, i * 0.2); } break;
      case 'drink': for (let i = 0; i < 5; i++) this.tone(300 + i * 70 + Math.random() * 60, 0.09, 'sine', 0.14, i * 0.14, 700 + i * 80); break;
      case 'good': this.seq([N.C5, N.E5, N.G5, N.C6], 0.09, 'square', 0.14); this.tone(N.C6, 0.4, 'triangle', 0.12, 0.4); break;
      case 'bad': this.seq([N.E4, N.D4, N.C4], 0.16, 'sawtooth', 0.09); this.tone(110, 0.5, 'triangle', 0.14, 0.45); break;
      case 'hatch': this.seq([N.C5, N.E5, N.G5, N.C6, N.G5, N.C6, N.E5 * 2], 0.11, 'square', 0.14); this.tone(N.C6, 0.6, 'triangle', 0.14, 0.8); break;
      case 'crack': this.noise(0.12, 0.2, 0, 3500, 'highpass'); this.tone(900, 0.06, 'square', 0.08); break;
      case 'level': this.seq([N.C5, N.G4, N.C5, N.E5, N.G5, 0, N.E5, N.G5, N.C6], 0.085, 'square', 0.14); break;
      case 'hurt': this.tone(400, 0.25, 'sawtooth', 0.14, 0, 90); this.noise(0.12, 0.12, 0, 800); break;
      case 'coin': this.seq([988, 1319], 0.07, 'square', 0.12); break;
      case 'heal': this.seq([N.G5, N.A5, N.C6, N.E5 * 2, N.G5 * 2], 0.07, 'sine', 0.16); break;
      case 'alert': this.seq([N.A5, 0, N.A5, 0, N.A5], 0.08, 'square', 0.1); break;
      case 'sleep': this.seq([N.E4, N.G4, N.C5, N.G4, N.E4], 0.2, 'sine', 0.12); break;
      case 'wake': this.seq([N.C5, N.E5, N.G5], 0.08, 'triangle', 0.12); break;
      case 'thunder': this.noise(1.1, 0.35, 0, 350); this.tone(60, 0.8, 'sawtooth', 0.1, 0, 30); break;
      case 'swing': this.noise(0.15, 0.1, 0, 3000, 'bandpass'); this.tone(500, 0.1, 'triangle', 0.05, 0, 150); break;
      case 'hit': this.noise(0.1, 0.18, 0, 1500); this.tone(120, 0.12, 'square', 0.12, 0, 60); break;
      case 'win': this.seq([N.C5, N.E5, N.G5, N.E5, N.G5, N.C6], 0.1, 'square', 0.13); break;
      case 'lose': this.seq([N.G4, N.E4, N.C4], 0.18, 'triangle', 0.14); break;
      case 'wrong': this.tone(140, 0.25, 'sawtooth', 0.12); break;
      case 'step': this.tone(110 + Math.random() * 30, 0.04, 'square', 0.04); break;
      case 'poke': this.tone(500 + Math.random() * 200, 0.08, 'triangle', 0.12, 0, 900); break;
      case 'pet': this.seq([N.E5, N.G5, N.E5], 0.08, 'sine', 0.14); break;
      case 'bubble': for (let i = 0; i < 6; i++) this.tone(500 + Math.random() * 500, 0.07, 'sine', 0.1, i * 0.1, 1200); break;
      case 'dice': for (let i = 0; i < 8; i++) this.tone(260 + Math.random() * 300, 0.04, 'square', 0.08, i * 0.09); break;
      case 'roar': this.tone(180, 0.5, 'sawtooth', 0.14, 0, 60); this.noise(0.4, 0.1, 0, 600); break;
      case 'rune0': this.tone(N.C5, 0.25, 'sine', 0.2); break;
      case 'rune1': this.tone(N.E5, 0.25, 'sine', 0.2); break;
      case 'rune2': this.tone(N.G5, 0.25, 'sine', 0.2); break;
      case 'rune3': this.tone(N.A5, 0.25, 'sine', 0.2); break;
      case 'wipe': this.tone(200, 0.28, 'square', 0.07, 0, 900); break;
      case 'boing': this.tone(200, 0.2, 'sine', 0.16, 0, 700); break;
      case 'equip': this.seq([N.G4, N.C5, N.E5], 0.06, 'square', 0.1); this.noise(0.08, 0.08, 0.1, 5000, 'highpass'); break;
    }
  },
  /* generative chiptune: pentatonic lead over C-Am-F-G, different every loop */
  startMusic() {
    this.init(); if (!this.ctx || this._mt) return;
    this._next = this.ctx.currentTime + 0.1; this._step = 0;
    this._mt = setInterval(() => this._sched(), 120);
  },
  stopMusic() { clearInterval(this._mt); this._mt = null; },
  setMusic(on) { this.musicOn = on; on ? this.startMusic() : this.stopMusic(); },
  _sched() {
    if (!this.ctx) return;
    const bpm = 96, stepDur = 60 / bpm / 2;
    const chords = [[48, 55, 52], [45, 52, 48], [41, 48, 45], [43, 50, 47]];
    const pent = [60, 62, 64, 67, 69, 72, 74, 76];
    const mf = m => 440 * Math.pow(2, (m - 69) / 12);
    while (this._next < this.ctx.currentTime + 0.4) {
      const s = this._step % 32, bar = Math.floor(s / 8) % 4, ch = chords[bar];
      if (s % 8 === 0) { this.tone(mf(ch[0]), stepDur * 3.6, 'triangle', 0.16, this._next - this.ctx.currentTime, null, this.musicGain); }
      if (s % 8 === 4) { this.tone(mf(ch[1]), stepDur * 1.8, 'triangle', 0.1, this._next - this.ctx.currentTime, null, this.musicGain); }
      if (s % 2 === 0 && Math.random() < 0.6) {
        const base = ch[2] + 12; const choices = pent.filter(n => Math.abs(n - base) <= 7);
        const n = W.pick(choices.length ? choices : pent);
        this.tone(mf(n), stepDur * 1.6, 'square', 0.045, this._next - this.ctx.currentTime, null, this.musicGain);
      }
      if (s % 4 === 2) this.noise(0.03, 0.02, this._next - this.ctx.currentTime, 6000, 'highpass');
      this._next += stepDur; this._step++;
    }
  }
};
} catch (e) { console.error("Warrior: audio.js failed to start", e); }

/* ===================================== FILE: sprite.js ===================================== */
/* Warrior — procedural pixel-art character renderer (high-detail, fine-grid, outlined).
   Characters are authored on a coarse grid but rendered at 2x with half-pixel details. Every Warrior is generated from a DNA seed. */
'use strict';

W.blit = function (ctx, rows, x, y, pal, col) {
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j];
    for (let i = 0; i < row.length; i++) {
      const ch = row[i]; if (ch === '.' || ch === ' ') continue;
      ctx.fillStyle = col || (pal && pal[ch]) || W.PAL[ch] || ch;
      ctx.fillRect(x + i, y + j, 1, 1);
    }
  }
};
W.disc = function (ctx, cx, cy, r, col) {
  ctx.fillStyle = col;
  for (let j = -r; j <= r; j += .5) {
    const w = Math.sqrt(Math.max(0, r * r - j * j + r * 0.6));
    ctx.fillRect(cx - w, cy + j, w * 2 + .5, .5);
  }
};
W.MINI = {
  meat: ['.ooo..', 'oooOo.', 'ooooo.', '.ooow.', '...ww.', '....w.'],
  apple: ['..g...', '.rrr..', 'rrrrr.', 'rrrrr.', '.rrr..'],
  bread: ['.nnn..', 'nttnn.', 'ntttn.', '.nnn..'],
  fish: ['..sss.', 'sssssO', '.sssO.', '..ss..'],
  cheese: ['yyyyy.', 'yYyyY.', 'yyyyy.', '.yyy..'],
  stew: ['wwwww.', 'wNNNNw', 'wNnNNw', '.www..'],
  cake: ['..r...', 'mmmmm.', 'wwwww.', 'nnnnn.'],
  mushroom: ['.rrr..', 'rwrwr.', '.rrr..', '..t...', '..t...'],
  cup: ['sxxxs.', 'sxxxs.', '.sss..'],
  heart: ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'],
  star: ['..y..', '.yyy.', 'yyyyy', '.yyy.', '..y..'],
  sparkle: ['.w.', 'www', '.w.'],
  note: ['..ww', '..w.', '..w.', 'ww..', 'ww..'],
  drop: ['.b.', 'bbb', 'bbb', '.b.'],
  tear: ['b', 'b'],
  anger: ['.r.r.', 'rrrrr', '.r.r.', 'rrrrr', '.r.r.'],
  Z: ['www', '..w', '.w.', 'w..', 'www'],
  coin: ['.yy.', 'yYYy', 'yYYy', '.yy.'],
  ring: ['.ww.', 'w..w', 'w..w', '.ww.'],
  puff: ['.ww.', 'wwww', '.ww.'],
  flake: ['.w.', 'www', '.w.'],
  exclaim: ['y', 'y', 'y', '.', 'y'],
  plus: ['.g.', 'ggg', '.g.'],
  skullm: ['.www.', 'wkwkw', '.www.', '.w.w.']
};
const FOOD_MINI = { bread: 'bread', apple: 'apple', drumstick: 'meat', fish: 'fish', cheese: 'cheese', stew: 'stew', cake: 'cake', mushroom: 'mushroom' };
const DRINK_COL = { water: '#6fc8ff', milk: '#ffffff', juice: '#c04fd8', mana: '#4a7bff', cocoa: '#7a4a2a', tea: '#e8a850' };
W.drawMini = function (ctx, id, x, y, frac = 1) {
  if (FOOD_MINI[id]) {
    const rows = W.MINI[FOOD_MINI[id]], cols = Math.ceil(rows[0].length * frac);
    W.blit(ctx, rows.map(r => r.slice(0, cols)), x, y);
  } else if (DRINK_COL[id]) {
    const pal = Object.assign({}, W.PAL, { x: DRINK_COL[id] });
    const rows = W.MINI.cup.slice(Math.min(2, Math.floor((1 - frac) * 2)));
    W.blit(ctx, rows, x, y + Math.min(2, Math.floor((1 - frac) * 2)), pal);
  }
};

/* ---------- DNA ---------- */
W.CLASS_WEAPON = ['sword', 'staff', 'dagger', 'axe', 'mace', 'bow', 'katana', 'axe', 'staff', 'staff', 'sword'];
W.makeDNA = function (seed, gender, race, opts) {
  opts = opts || {};
  const r = W.mulberry(seed);
  const RC = W.RACES[race], male = gender === 'male';
  const maleW = [10, 9, 3, 2, 5, 1, 1, 0, 5, 7, 2, 3, 7, 2, 2], femW = [3, 2, 10, 9, 2, 8, 8, 7, 5, 6, 9, 8, 3, 8, 1];
  const roll = r();
  const rarity = roll < 0.52 ? 'common' : roll < 0.78 ? 'uncommon' : roll < 0.92 ? 'rare' : roll < 0.985 ? 'epic' : 'legendary';
  const hairC = W.wpick(W.HAIR_COLORS, h => h[1], r)[0];
  const weapon = opts.weapon || W.pick(W.WEAPONS, r).id;
  const pool = W.WEAPON_CLASSES[weapon] || [0];
  const cls = r() < .75 ? pool[Math.floor(r() * pool.length)] : Math.floor(r() * W.CLASSES.length);
  const skinIdx = opts.skin != null ? opts.skin : Math.floor(r() * RC.skins.length);
  const dna = {
    seed, gender, race, rarity, weapon,
    skin: skinIdx,
    hair: W.wpick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], i => (male ? maleW : femW)[i] + 1, r),
    hairColor: hairC,
    eyeColor: W.EYE_COLORS[Math.floor(r() * W.EYE_COLORS.length)],
    cls,
    marking: Math.floor(r() * W.MARKINGS.length),
    cape: W.CAPES[Math.floor(r() * W.CAPES.length)],
    faceW: Math.floor(r() * 3) - 1, build: Math.floor(r() * 3) - 1,
    horns: Math.floor(r() * 3), beardType: r(), companion: ['orb', 'bat', 'slime', 'fairy', 'owl'][Math.floor(r() * 5)],
    glowEyes: rarity === 'rare' || rarity === 'epic' || rarity === 'legendary',
    hasCompanion: rarity === 'epic' || rarity === 'legendary',
    aura: rarity === 'legendary', cyberHair: r() < 0.4
  };
  dna.code = (seed >>> 0).toString(36).toUpperCase().slice(-6);
  return dna;
};
W.describeDNA = function (d) {
  const c = d.cls < 0 ? W.CLASS_NEUTRAL : W.CLASSES[d.cls], wid = d.weapon || W.CLASS_WEAPON[d.cls] || 'sword';
  const wp = W.WEAPONS.find(w => w.id === wid);
  return { hair: W.HAIR_NAMES[d.hair], marking: W.MARKINGS[d.marking], cls: c.name, weapon: wp ? wp.name : 'Sword' };
};

/* ---------- drawing tools ---------- */
const sn = v => Math.round(v * 2) / 2;
function mkTools(R) {
  const fl = (x0, y0, x1, y1, c, th = .5) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) R(x0 + (x1 - x0) * i / n - th / 2, y0 + (y1 - y0) * i / n - th / 2, th, th, c);
  };
  const fp = (pts, c) => {
    let mn = 1e9, mx = -1e9; pts.forEach(p => { mn = Math.min(mn, p[1]); mx = Math.max(mx, p[1]); });
    for (let y = Math.floor(mn * 2) / 2; y <= mx; y += .5) {
      const yc = y + .25, xs = [];
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) R(xs[k], y, xs[k + 1] - xs[k], .5, c);
    }
  };
  const ell = (cx, cy, rx, ry, c) => { for (let y = -ry; y < ry; y += .5) { const w = rx * Math.sqrt(Math.max(0, 1 - ((y + .25) / ry) * ((y + .25) / ry))) * 2; if (w > 0) R(cx - w / 2, cy + y, w, .5, c); } };
  return { fl, fp, ell };
}
const TIER_BLADE = ['#a8794a', '#aab4c2', '#d7e3f2', '#ffe08a', '#8ff3ff', '#d8b4ff'];

/* ---------- weapons (shared by the sprite and the weapon picker) ---------- */
W.paintWeapon = function (R, tools, id, hx, hy, angDeg, Lb, tier, pal, t, stick) {
  const { fl, fp, ell } = tools;
  const a = angDeg * Math.PI / 180, ux = Math.sin(a), uy = -Math.cos(a), vx = Math.cos(a), vy = Math.sin(a);
  const at = (u, v = 0) => [hx + ux * u + vx * v, hy + uy * u + vy * v];
  const seg = (u0, v0, u1, v1, c, th) => { const p = at(u0, v0), q = at(u1, v1); fl(p[0], p[1], q[0], q[1], c, th); };
  const dot = (u, v, w, h, c) => { const p = at(u, v); R(p[0] - w / 2, p[1] - h / 2, w, h, c); };
  const poly = (pts, c) => fp(pts.map(p => at(p[0], p[1])), c);
  const ball = (u, v, r, c) => { const p = at(u, v); ell(p[0], p[1], r, r, c); };
  const bc = TIER_BLADE[tier] || TIER_BLADE[1], bh = W.shade(bc, .6), bs = W.shade(bc, -.35), bd = W.shade(bc, -.6);
  const wood = '#7a4f28', woodH = '#b07a44', woodS = '#4e3118', gold = pal[2], goldS = W.shade(pal[2], -.35), goldH = W.shade(pal[2], .5);
  const haft = (u0, u1) => { seg(u0, 0, u1, 0, wood, 1); seg(u0, -.35, u1, -.35, woodH, .5); seg(u0, .4, u1, .4, woodS, .5); };
  switch (stick ? 'stick' : id) {
    case 'stick': haft(-1, Lb - 1); seg(Lb - 3, 0, Lb - 1.5, 1.6, woodH, .5); dot(Lb - 1, 1.8, 1, 1, '#6bbf4a'); dot(Lb - 1.5, 2.2, .5, .5, '#9be06f'); break;
    case 'sword': {
      const bl = Lb + 2, wide = tier >= 2 ? 1.5 : 1;
      seg(1.5, 0, bl - 1, 0, bc, wide);
      poly([[bl - 1.2, -wide / 2], [bl + 1, 0], [bl - 1.2, wide / 2]], bc);
      seg(1.5, -wide / 2 + .25, bl, -wide / 2 + .25, bh, .5);
      seg(1.5, wide / 2 - .25, bl - 1, wide / 2 - .25, bs, .5);
      if (tier >= 1) seg(2.5, 0, bl - 3, 0, bd, .5);
      seg(1, -2.5, 1, 2.5, gold, 1); seg(.5, -2.5, .5, 2.5, goldS, .5); dot(1, -2.5, .5, .5, goldH); dot(1, 2.5, .5, .5, goldH);
      seg(-1.2, 0, .6, 0, '#5a3a22', 1); seg(-.8, -.5, -.8, .5, '#3a2414', .5); seg(-.2, -.5, -.2, .5, '#3a2414', .5);
      ball(-2, 0, .7, gold); dot(-2.2, -.25, .5, .5, goldH);
      if (tier >= 3) dot(1, 0, 1, 1, '#ff5e7a');
      break;
    }
    case 'katana': {
      const bl = Lb + 3;
      for (let u = 2; u <= bl; u += .5) { const v = -(u - 2) * (u - 2) * 0.014; dot(u, v, 1, 1, tier >= 2 ? '#e8f0ff' : '#c9d0da'); dot(u, v - .45, .5, .5, '#ffffff'); dot(u, v + .5, .5, .5, '#8794a8'); }
      dot(bl + .3, -(bl - 2) * (bl - 2) * 0.014, .5, .5, '#fff');
      ball(1.5, 0, 1.6, gold); ball(1.5, 0, .7, goldS); dot(1.5, -1.5, .5, .5, goldH);
      seg(-2.5, 0, .5, 0, '#2a2230', 1); for (let u = -2; u < .5; u += 1) dot(u, 0, .5, 1, pal[0]);
      dot(-3, 0, 1, 1, gold);
      break;
    }
    case 'dagger': {
      const bl = Math.round(Lb * .62) + 1;
      seg(1, 0, bl - .5, 0, bc, 1); poly([[bl - 1, -.5], [bl + .8, 0], [bl - 1, .5]], bc); seg(1, -.25, bl, -.25, bh, .5); seg(1, .4, bl - 1, .4, bs, .5);
      seg(.6, -1.8, .6, 1.8, gold, .5 + .5); seg(-1.2, 0, .3, 0, '#5a3a22', 1); seg(-.8, -.5, -.8, .5, '#3a2414', .5); ball(-1.8, 0, .6, gold);
      break;
    }
    case 'axe': {
      haft(-2.5, Lb + 2);
      poly([[Lb - 1.6, .4], [Lb + .6, 3.4], [Lb - .6, 6.4], [Lb - 5.8, 5.8], [Lb - 6.6, 3.2], [Lb - 5.2, .4]], bc);
      seg(Lb + .6, 3.4, Lb - .6, 6.4, bh, .5); seg(Lb - .6, 6.4, Lb - 5.8, 5.8, bh, .5); seg(Lb - .2, 3.4, Lb - .2, 5.4, bh, .5);
      seg(Lb - 5, 1.2, Lb - 1.6, 1.2, bs, .5); seg(Lb - 4.4, 2.8, Lb - 1.8, 3.8, bd, .5); seg(Lb - 5.6, 5.2, Lb - 2, 4.8, bs, .5);
      poly([[Lb - 1.8, -.5], [Lb - .4, -2.2], [Lb - 4.2, -.5]], bs); dot(Lb - 2.5, 0, .5, .5, goldH);
      seg(Lb - 1.5, -.5, Lb - 5, -.5, gold, .5); dot(Lb - 3, 3, .5, .5, '#fff');
      break;
    }
    case 'hammer': {
      haft(-2.5, Lb + 3);
      poly([[Lb - .5, -3.2], [Lb + 3.5, -3.2], [Lb + 3.5, 3.2], [Lb - .5, 3.2]], bc);
      poly([[Lb - .5, -3.2], [Lb + 3.5, -3.2], [Lb + 3.5, -2.4], [Lb - .5, -2.4]], bh);
      poly([[Lb - .5, 2.4], [Lb + 3.5, 2.4], [Lb + 3.5, 3.2], [Lb - .5, 3.2]], bs);
      seg(Lb + 1.5, -3.2, Lb + 1.5, 3.2, gold, .5); dot(Lb + 1.5, 0, 1, 1, goldH);
      poly([[Lb + 3.5, -1.4], [Lb + 4.8, 0], [Lb + 3.5, 1.4]], bs); poly([[Lb - .5, -1.2], [Lb - 1.6, 0], [Lb - .5, 1.2]], bs);
      break;
    }
    case 'spear': {
      haft(-3, Lb + 5);
      poly([[Lb + 4.5, -1.3], [Lb + 8.6, 0], [Lb + 4.5, 1.3], [Lb + 3.6, 0]], bc);
      seg(Lb + 4.5, -.7, Lb + 8, 0, bh, .5); seg(Lb + 4.5, .6, Lb + 7, .1, bs, .5); seg(Lb + 4.5, 0, Lb + 7.4, 0, bd, .5);
      seg(Lb + 3.5, -.9, Lb + 3.5, .9, gold, .5); seg(Lb + 3.2, -.9, Lb + 3.2, .9, goldS, .5);
      const fl2 = Math.sin((t || 0) / 260);
      seg(Lb + 3, 0, Lb + 1.8, 1.6 + fl2 * .4, '#d83a3a', .5); seg(Lb + 3, .3, Lb + 2.4, 2.2 + fl2 * .4, '#a02828', .5);
      break;
    }
    case 'mace': {
      haft(-2.5, Lb);
      ball(Lb + 1.2, 0, 2.7, tier >= 2 ? gold : '#9aa0aa'); ball(Lb + 1.2, 0, 1.9, tier >= 2 ? goldS : '#6a7080'); ball(Lb + .8, -.6, .9, tier >= 2 ? goldH : '#c8ccd4');
      dot(Lb + .4, -.8, .5, .5, '#fff');
      [[0, -3.2], [0, 3.2], [3.4, 0], [-1, 0]].forEach(s => dot(Lb + 1.2 + s[0], s[1], 1, 1, bc));
      [[2.2, -2.2], [2.2, 2.2], [-1.8, -2.2], [-1.8, 2.2]].forEach(s => dot(Lb + 1.2 + s[0], s[1], .5, .5, bh));
      break;
    }
    case 'bow': {
      const H = Lb + 4, u0 = 1.5;
      for (let s = -1; s <= 1; s += .06) { const u = u0 + s * H / 2, v = 2.4 * (1 - s * s) + .3; dot(u, v, 1, 1, '#7a4a20'); dot(u, v - .4, .5, .5, woodH); }
      seg(u0 - H / 2, .3, u0 + H / 2, .3, '#f2efe6', .5);
      dot(u0, 2.7, 1.6, 1.6, '#4e3118'); dot(u0, 2.3, 1.6, .5, '#8a5a2e');
      dot(u0 - H / 2, .3, 1, 1, gold); dot(u0 + H / 2, .3, 1, 1, gold);
      seg(u0 - 3.5, .3, u0 + 4, .3, '#c8a878', .5); poly([[u0 + 4, -.4], [u0 + 5.4, .3], [u0 + 4, 1]], '#d0d8e0'); seg(u0 - 3.5, -.3, u0 - 2.5, -.9, '#e04a4a', .5);
      break;
    }
    case 'staff': {
      haft(-3, Lb + 4);
      seg(Lb + 2.5, 0, Lb + 4.6, -1.8, woodH, .5); seg(Lb + 2.5, 0, Lb + 4.6, 1.8, woodH, .5); seg(Lb + 2.3, -.8, Lb + 2.3, .8, gold, .5);
      const gl = .55 + .35 * Math.sin((t || 0) / 220);
      ball(Lb + 5, 0, 3.6, 'rgba(155,224,255,' + (0.1 + .12 * gl).toFixed(2) + ')');
      ball(Lb + 5, 0, 1.8, pal[3]); ball(Lb + 5, 0, 1.1, W.shade(pal[3], .4)); dot(Lb + 4.5, -.6, .5, .5, '#fff');
      break;
    }
  }
};

/* ---------- layers + outline ---------- */
const _layers = {};
function getLayer(w, h) {
  const k = w + 'x' + h;
  if (!_layers[k]) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; _layers[k] = { c, x }; }
  return _layers[k];
}
function outline(L, rx, ry, rw, rh) {
  if (rw <= 0 || rh <= 0) return;
  const id = L.getImageData(rx, ry, rw, rh), d = id.data, n = rw * rh, a = new Uint8Array(n);
  for (let i = 0; i < n; i++) a[i] = d[i * 4 + 3];
  for (let y = 0; y < rh; y++) for (let x = 0; x < rw; x++) {
    const i = y * rw + x; if (a[i] > 30) continue;
    let j = -1;
    if (x > 0 && a[i - 1] > 200) j = i - 1; else if (x < rw - 1 && a[i + 1] > 200) j = i + 1; else if (y > 0 && a[i - rw] > 200) j = i - rw; else if (y < rh - 1 && a[i + rw] > 200) j = i + rw;
    if (j < 0) continue;
    const o = i * 4, s = j * 4;
    d[o] = d[s] * .30 + 14; d[o + 1] = d[s + 1] * .26 + 10; d[o + 2] = d[s + 2] * .34 + 24; d[o + 3] = 255;
  }
  L.putImageData(id, rx, ry);
}

/* ---------- Warrior renderer ---------- */
W.drawWarrior = function (ctx, dna, o) {
  const cw = ctx.canvas.width, ch = ctx.canvas.height, lay = getLayer(cw, ch), L = lay.x;
  L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(0, 0, cw, ch);
  L.save(); L.scale(2, 2); ctx.save(); ctx.scale(2, 2);
  const anc = paint(L, ctx, dna, o);
  ctx.restore(); L.restore();
  const cx = Math.round(o.x) * 2, fy = Math.round(o.y) * 2;
  const rx = Math.max(0, cx - 110), ry = Math.max(0, fy - 150), rw = Math.min(cw - rx, 220), rh = Math.min(ch - ry, 176);
  outline(L, rx, ry, rw, rh);
  ctx.drawImage(lay.c, 0, 0);
  return anc;
};

function paint(L, M, dna, o) {
  const age = o.age || 0, t = o.t || 0, dir = o.dir || 1;
  const P = Object.assign({ bob: 0, legs: 0, armF: 0, armB: 0, wAng: 18, eyes: 'open', mouth: 'smile', look: 0, headDy: 0, blush: 0 }, o.pose || {});
  const RC = W.RACES[dna.race], CL = dna.cls < 0 ? W.CLASS_NEUTRAL : W.CLASSES[dna.cls], pal = CL.p, male = dna.gender === 'male';
  const traits = o.traits || [], pers = o.pers || {}, build = o.build || 0;
  const has = id => traits.indexOf(id) >= 0;
  const weaponId = dna.weapon || W.CLASS_WEAPON[dna.cls] || 'sword';
  const g = Math.min(1, age / 45), sz = RC.size;
  let [sk, sh, hi] = RC.skins[dna.skin % RC.skins.length];
  if (o.sick) { sk = W.hexMix(sk, '#9fd36a', .5); sh = W.hexMix(sh, '#6fa63a', .5); hi = W.hexMix(hi, '#c4e890', .5); }
  const skD = W.shade(sk, -.38);
  const gray = age > 42 ? Math.min(1, (age - 42) / 50) : 0;
  const hc = gray ? W.hexMix(dna.hairColor, '#e8e8f0', gray * .85) : dna.hairColor, hcS = W.shade(hc, -.3), hcH = W.shade(hc, .34), hcD = W.shade(hc, -.5);
  const DK = '#1d1626';
  const tier = age >= 100 ? 5 : age >= 60 ? 4 : age >= 35 ? 3 : age >= 15 ? 2 : age >= 5 ? 1 : 0;
  const hasHead = age >= 4, headband = age >= 2 && age < 4, shell = age < 2;
  const hasCape = age >= 10, hasWeapon = age >= 2;
  const oneHand = ['sword', 'axe', 'mace', 'dagger', 'spear'].indexOf(weaponId) >= 0;
  const hasShield = !!CL.shield && age >= 12 && oneHand;
  const hairExt = Math.min(3, Math.floor(age / 8));
  const legH = Math.max(2, Math.round((2 + g * 5) * sz));
  const bodyH = Math.max(5, Math.round((5 + g * 5) * sz));
  const headH = Math.max(10, Math.round((10.5 + g * 2.5) * sz));
  const hw = Math.max(10, 2 * Math.round((5.6 + g * 1.6 + (RC.stocky > 0 ? .6 : RC.stocky < 0 ? -.2 : 0) + dna.faceW * .4) * sz));
  const bw = Math.max(6, 2 * Math.round((3.3 + g * 1.5 + (RC.stocky > 0 ? 1 : 0) + dna.build * .5 + build * .5) * sz));
  const armH = Math.max(3, Math.round((3 + g * 3) * sz));
  const legW = bw >= 10 ? 3 : 2;
  const sit = P.legs === 3;
  const LH = sit ? 2 : legH;
  const bodyBot = -LH, bodyTop = bodyBot - bodyH;
  const headBot = bodyTop + 2, hT = headBot - headH + (P.headDy || 0);
  const eyeY = hT + Math.round(headH * 0.5), mouthY = hT + Math.round(headH * 0.78);
  const ex = Math.round(hw * 0.28);
  const sy = bodyTop + 1;

  let cx = Math.round(o.x), fy = Math.round(o.y + (P.bob || 0));
  const gx = cx, gy = Math.round(o.y);
  /* soft ground shadow (on the main canvas, no outline) */
  if (!o.noShadow) {
    M.fillStyle = 'rgba(10,8,30,.26)';
    const sw = o.lying ? 22 : bw + 8; for (let j = 0; j < 3; j++) { const w = sw - j * 3; M.fillRect(gx - w / 2, gy - 1 + j * .5 + (o.lying ? 0 : 0), w, .5); }
    M.fillStyle = 'rgba(10,8,30,.14)'; M.fillRect(gx - (sw + 4) / 2, gy - 1.5, sw + 4, .5);
  }
  const R = (x, y, w, h, c) => {
    if (!c || w <= 0 || h <= 0) return;
    L.fillStyle = c; const X = dir > 0 ? cx + x : cx - x - w;
    L.fillRect(sn(X), sn(fy + y), Math.max(.5, sn(w)), Math.max(.5, sn(h)));
  };
  const both = (x, y, w, h, c) => { R(x, y, w, h, c); R(-x - w, y, w, h, c); };
  const RS = (side, u, y, w, h, c) => R(side > 0 ? bw / 2 + u : -(bw / 2 + u) - w, y, w, h, c);
  const { fl, fp, ell } = mkTools(R);
  /* lying down: line the head up with the pillow (right end of the bedroll), whatever size the Warrior is */
  if (o.lying) { const tot = LH + bodyH + headH - 2, fx = cx + 10 + Math.round(headH / 2) - tot; W.lyingFeetX = fx; W.lyingGeo = { feetX: fx, neckX: fx - bodyTop, headX: fx - hT, cy: fy - 5, half: Math.max(hw, bw) / 2, ground: Math.round(o.y) }; L.translate(fx, fy - 5); L.rotate(Math.PI / 2); cx = 0; fy = 0; }

  /* aura + wings go on the main canvas, behind the character */
  if (o.glow || dna.aura) {
    const pulse = 0.14 + 0.07 * Math.sin(t / 280);
    M.globalAlpha = Math.min(0.4, pulse * (dna.aura ? 1.6 : (o.glow || 0.8)));
    M.fillStyle = dna.aura ? '#ffd24a' : '#7dffc0'; const rr = Math.round(14 + g * 6 + Math.sin(t / 300));
    for (let j = -rr; j <= rr; j++) { const w = Math.floor(Math.sqrt(rr * rr - j * j)); M.fillRect(gx - w, gy - 16 + j, w * 2, 1); }
    M.globalAlpha = 1;
  }
  if (has('wings') && !o.lying) {
    const flap = Math.sin(t / 360) * .14;
    for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
      const bx = gx + side * (bw / 2 + 1), by = gy + bodyTop + 3 + i * 1.1 + (P.bob || 0), a = 1.05 - i * .24 + flap, len = 15 - i * 1.5;
      for (let s = 0; s <= len; s += .5) { M.globalAlpha = .85 - s / len * .3; M.fillStyle = s > len * .7 ? '#8fe0ff' : '#f0fbff'; M.fillRect(sn(bx + side * Math.cos(a) * s), sn(by - Math.sin(a) * s), 1.5, 1.5); }
    }
    M.globalAlpha = 1;
  }
  if (has('orbs') && !o.lying) {
    ['#7ee8ff', '#ffd84a', '#ff8fd0'].forEach((c, i) => {
      const ang = t / 520 + i * 2.1, x = gx + Math.cos(ang) * (hw / 2 + 5), y = gy + hT + 4 + Math.sin(ang) * 3 + (P.bob || 0);
      M.globalAlpha = .28; M.fillStyle = c; M.fillRect(sn(x - 1.5), sn(y - 1.5), 3, 3); M.globalAlpha = 1; M.fillRect(sn(x - .5), sn(y - .5), 1, 1); M.fillStyle = '#fff'; M.fillRect(sn(x - .5), sn(y - .5), .5, .5);
    });
  }

  /* dragonkin tail */
  if (dna.race === 'dragonkin') {
    const sw = Math.round(Math.sin(t / 350) * 1);
    R(bw / 2 - 1, bodyBot - 3, 3, 2, sk); R(bw / 2 + 1, bodyBot - 2 + sw, 3, 2, sk); R(bw / 2 + 3, bodyBot - 4 + sw, 2, 3, sh); R(bw / 2 + 4, bodyBot - 6 + sw, 2, 2, sh);
    R(bw / 2 + 5, bodyBot - 8 + sw, 2, 2, '#ffb347'); R(bw / 2 + 5, bodyBot - 8 + sw, 1, .5, '#ffe29a'); R(bw / 2 - 1, bodyBot - 3, 3, .5, hi);
  }
  /* cape */
  if (hasCape) {
    const cw = bw + 4, chh = bodyH + Math.round(LH * 0.9) - 1, sw = Math.round(Math.sin(t / 420) * 1);
    const cc = dna.cape, cs = W.shade(cc, -.32), ch2 = W.shade(cc, .25);
    R(-cw / 2, bodyTop + 1, cw, chh, cc); R(cw / 2 - 2, bodyTop + 1, 2, chh, cs); R(-cw / 2, bodyTop + 1, .5, chh, ch2);
    for (let i = 2; i < cw - 1; i += 2.5) R(-cw / 2 + i, bodyTop + 2, .5, chh - 1, cs);
    for (let i = 0; i < cw; i += 2) R(-cw / 2 + i, bodyTop + 1 + chh, 1, 1 + ((i / 2 + (sw > 0 ? 1 : 0)) % 2), cs);
    R(-cw / 2, bodyTop + chh - .5, cw, .5, W.shade(pal[2], -.1));
    if (tier >= 2) R(-cw / 2, bodyTop + 1, cw, 1, pal[2]);
  }
  /* hair behind the head */
  const ext = hairExt, showHair = !(dna.race === 'cyber' && dna.cyberHair) && dna.hair !== 14;
  const backHair = () => {
    switch (dna.hair) {
      case 2: R(-hw / 2 - 1, hT + 3, hw + 2, headBot - hT - 3 + Math.round(bodyH * .6) + ext, hc); R(hw / 2 - 1, hT + 3, 2, headBot - hT - 3 + Math.round(bodyH * .6) + ext, hcS); for (let j = 0; j < 8; j += 2) R(-hw / 2 + j + 1, hT + 5, .5, 5 + ext, hcH); break;
      case 3: { const s = Math.round(Math.sin(t / 300) * 1); R(hw / 2 - 1, hT + 2, 3, 3, hc); R(hw / 2 + 1 + s, hT + 4, 2, 5 + ext, hc); R(hw / 2 + s, hT + 7 + ext, 2, 2, hcS); R(hw / 2 - 1, hT + 3, 3, 1, pal[2]); R(hw / 2 + 1 + s, hT + 4, .5, 4, hcH); break; }
      case 6: R(-hw / 2 - 1, hT + 2, hw + 2, headH - 1, hc); R(-hw / 2 - 1, hT + 2, .5, headH - 2, hcH); break;
      case 7: both(-hw / 2 - 3, hT + 4, 3, 5 + ext, hc); both(-hw / 2 - 3, hT + 4, 3, 1, pal[2]); both(-hw / 2 - 3, hT + 5, .5, 4 + ext, hcH); break;
      case 8: R(-hw / 2 - 2, hT - 3, hw + 4, Math.round(headH * .7) + 2, hc); R(-hw / 2 - 1, hT - 4, hw + 2, 1, hc); break;
      case 10: for (const s of [-1, 1]) { const bx = s < 0 ? -hw / 2 - 2 : hw / 2; for (let j = 0; j < 7 + ext; j++) { R(bx, hT + 4 + j, 2, 1, j % 2 ? hc : hcS); R(bx + (j % 2 ? 0 : 1), hT + 4 + j, .5, 1, hcH); } R(bx, hT + 11 + ext, 2, 1, pal[2]); R(bx, hT + 12 + ext, 2, 1, hcS); } break;
      case 11: ell(0, hT - 1.5, hw / 2 + 3.5, 6.5, hc); ell(-1, hT - 3, hw / 2 + 1.5, 3, hcH); for (let i = 0; i < 9; i++) R(-hw / 2 - 2 + (i * 2.7) % (hw + 4), hT - 6 + (i * 1.9) % 7, 1, .5, hcS); break;
      case 13: R(-hw / 2 - 1, hT + 3, hw + 2, headBot - hT - 3 + Math.round(bodyH * .7) + ext, hc); for (let j = 0; j < hw; j += 2) R(-hw / 2 + j, hT + 5, .5, 7 + ext, j % 4 ? hcH : hcS); break;
    }
    if (dna.race === 'dwarf' && !male) both(-hw / 2 - 1, hT + 6, 2, 6 + ext, hc);
  };
  if (showHair) backHair();
  if (hasHead && dna.cls === 2) R(-hw / 2 - 1, hT - 1, hw + 2, headH + 1, pal[0]);

  /* legs */
  const bootC = tier >= 1 ? W.shade(pal[1], -.1) : '#6a4f35', legC = tier >= 1 ? pal[1] : '#8a6c4a';
  const robe = (dna.cls === 1 || dna.cls === 8 || dna.cls === 9) && tier >= 1;
  const lxL = -bw / 2 + 1, lxR = bw / 2 - 1 - legW;
  if (sit) {
    R(lxL - 1, -2, legW + 2, 2, bootC); R(lxR - 1, -2, legW + 2, 2, bootC); R(lxL, -3, legW, 1, legC); R(lxR, -3, legW, 1, legC);
    R(lxL - 1, -2, legW + 2, .5, W.shade(bootC, .3)); R(lxR - 1, -2, legW + 2, .5, W.shade(bootC, .3)); R(lxL - 1, -.5, legW + 2, .5, DK); R(lxR - 1, -.5, legW + 2, .5, DK);
  } else {
    const liftL = P.legs === 1 ? 1 : 0, liftR = P.legs === 2 ? 1 : 0;
    [[lxL, liftL, -1], [lxR, liftR, 0]].forEach(([lx, lift, ox]) => {
      R(lx, -LH, legW, LH - 2 - lift, legC); R(lx + legW - .5, -LH, .5, LH - 2 - lift, W.shade(legC, -.3)); R(lx, -LH, .5, LH - 2 - lift, W.shade(legC, .2));
      R(lx + ox, -2 - lift, legW + 1, 2, bootC); R(lx + ox, -2 - lift, legW + 1, .5, W.shade(bootC, .4)); R(lx + ox, -.5 - lift, legW + 1, .5, DK);
      R(lx + ox + legW, -1.5 - lift, .5, 1, W.shade(bootC, -.3)); R(lx + ox, -2.5 - lift, legW + 1, .5, W.shade(bootC, -.2));
    });
    if (robe) { R(-bw / 2 - 1, -LH, bw + 2, LH - 2, pal[0]); R(-bw / 2 - 1, -3, bw + 2, 1, pal[2]); R(bw / 2, -LH, 1, LH - 2, W.shade(pal[0], -.25)); for (let i = 1; i < bw + 1; i += 2) R(-bw / 2 - 1 + i, -LH + 1, .5, LH - 4, W.shade(pal[0], -.15)); }
  }

  /* body */
  const tunic = tier === 0 ? '#d9c08f' : pal[0], tunS = W.shade(tunic, -.24), tunH = W.shade(tunic, .24);
  R(-bw / 2, bodyTop, bw, bodyH, tunic); R(bw / 2 - 1, bodyTop + 1, 1, bodyH - 1, tunS); R(-bw / 2, bodyTop, bw, 1, tunH); R(-bw / 2, bodyTop + 1, .5, bodyH - 1, tunH);
  for (let j = 2; j < bodyH - 2; j += 2) R(bw / 2 - 2, bodyTop + j, .5, .5, tunS);
  const belt = tier >= 1 ? pal[1] : '#8a6c4a';
  R(-bw / 2, bodyBot - 2, bw, 1, belt); R(-bw / 2, bodyBot - 2, bw, .5, W.shade(belt, .25)); R(-1, bodyBot - 2, 2, 1, tier >= 1 ? pal[2] : '#c9a860'); R(-.5, bodyBot - 1.5, 1, .5, belt); R(-1, bodyBot - 2, 2, .5, '#fff3b0');
  R(bw / 2 - 2.5, bodyBot - 1.5, 2, 1.5, '#7a5a3a'); R(bw / 2 - 2.5, bodyBot - 1.5, 2, .5, '#a07a50');
  if (tier >= 1) {
    switch (dna.cls) {
      case 0: if (tier >= 2) { R(-bw / 2 + 1, bodyTop + 1, bw - 2, bodyH - 4, pal[3]); R(-bw / 2 + 1, bodyTop + 1, .5, bodyH - 4, '#fff'); R(bw / 2 - 2, bodyTop + 1, 1, bodyH - 4, W.shade(pal[3], -.3)); R(-1, bodyTop + 2, 2, 2, pal[2]); R(-.5, bodyTop + 2, .5, .5, '#fff3b0'); R(-bw / 2 + 1, bodyTop + 1, bw - 2, .5, '#fff'); for (const s of [-1, 1]) R(s * (bw / 2 - 1.5) - .25, bodyTop + 2, .5, .5, pal[2]); } else { R(-bw / 2 + 1, bodyTop + 1, bw - 2, 1, pal[3]); } break;
      case 1: for (let i = 0; i < 4; i++) R(-bw / 2 + 1 + ((i * 3) % (bw - 2)), bodyTop + 1 + (i * 2) % Math.max(1, bodyH - 3), 1, 1, pal[2]); R(-bw / 2, bodyTop, bw, 1, pal[2]); R(-bw / 2 + 2, bodyTop + 3, .5, .5, pal[3]); R(bw / 2 - 3, bodyTop + 4, .5, .5, pal[3]); break;
      case 2: for (let i = 0; i < Math.min(bodyH - 3, bw - 2); i++) { R(-bw / 2 + 1 + i, bodyTop + 1 + i, 1, 1, pal[2]); R(bw / 2 - 2 - i, bodyTop + 1 + i, 1, 1, pal[2]); } R(-bw / 2, bodyTop + 1, 1, bodyH - 3, '#14141c'); break;
      case 3: R(-bw / 2, bodyTop, bw, 2, '#e8dcc0'); for (let i = 0; i < bw; i += 2) R(-bw / 2 + i, bodyTop + 2, 1, 1, '#e8dcc0'); R(-bw / 2, bodyTop + 2, bw, .5, '#b8a888'); R(-1, bodyTop + 3, 2, 1, pal[2]); break;
      case 4: R(-1, bodyTop + 1, 2, bodyH - 3, pal[2]); R(-3, bodyTop + 3, 6, 1, pal[2]); R(-1, bodyTop + 1, .5, bodyH - 3, '#fff3b0'); R(-3, bodyTop + 3, 6, .5, '#fff3b0'); break;
      case 5: for (let i = 0; i < Math.min(bodyH - 3, bw - 2); i++) R(-bw / 2 + 1 + i, bodyTop + 1 + i, 1, 1, '#7a5a30'); R(-bw / 2 + 2, bodyTop - 1, 2, 2, '#7a5a30'); R(-bw / 2 + 2, bodyTop - 1, 2, .5, '#a88050'); break;
      case 6: for (let j = 2; j < bodyH - 2; j += 2) R(-bw / 2, bodyTop + j, bw, 1, pal[1]); R(-1, bodyTop + 1, 2, bodyH - 4, pal[2]); for (let j = 2; j < bodyH - 2; j += 2) R(-bw / 2, bodyTop + j, bw, .5, W.shade(pal[1], .3)); break;
      case 7: R(-bw / 2, bodyTop, bw, 2, '#e0e0e0'); for (let i = 0; i < bw; i += 2) R(-bw / 2 + i, bodyTop + 2, 1, 1, '#e0e0e0'); for (let i = 1; i < bw; i += 3) R(-bw / 2 + i, bodyBot - 2, 1, 1, '#fff'); R(-bw / 2, bodyTop + 2, bw, .5, '#9a9aa8'); break;
      case 8: R(-bw / 2, bodyTop, bw, .5, pal[3]); [[-bw / 2 + 1, 2], [bw / 2 - 3, 3], [-1, 4], [-bw / 2 + 2, 5.5]].forEach(p => { R(p[0], bodyTop + p[1], 2, 1, pal[3]); R(p[0] + .5, bodyTop + p[1] - .5, 1, .5, W.shade(pal[3], .3)); }); fl(-bw / 2 + 1, bodyTop + 1, bw / 2, bodyBot - 3, '#3a2a18', .5); break;
      case 9: for (let i = 0; i < bw / 2 - .5; i++) { R(-bw / 2 + 1 + i, bodyTop + 1 + i, 1, 1, pal[2]); R(bw / 2 - 2 - i, bodyTop + 1 + i, 1, 1, pal[2]); } R(-bw / 2, bodyBot - 3, bw, 2, '#c05a14'); R(-bw / 2, bodyBot - 3, bw, .5, '#f0a050'); break;
      case 10: for (let j = 1; j < bodyH - 2; j += 2) R(-bw / 2, bodyTop + j, bw, 1, '#f0ece4'); R(-bw / 2, bodyTop, 2, bodyH - 2, pal[0]); R(bw / 2 - 2, bodyTop, 2, bodyH - 2, pal[0]); R(-bw / 2 + 2, bodyTop, .5, bodyH - 2, pal[2]); R(bw / 2 - 2.5, bodyTop, .5, bodyH - 2, pal[2]); break;
    }
    if (tier >= 2 && [0, 4, 6, 7].includes(dna.cls)) both(-bw / 2 - 1, bodyTop, 3, 2, pal[3]);
  }
  if (tier >= 3) { R(-1, bodyTop + Math.round(bodyH / 2) - 1, 2, 2, tier >= 4 ? '#8ff3ff' : '#ff5e7a'); R(-1, bodyTop + Math.round(bodyH / 2) - 1, .5, .5, '#fff'); }
  if (tier >= 4) { M.globalAlpha = .5 + .3 * Math.sin(t / 250); R(-bw / 2 - 1, bodyTop, 1, bodyH, tier >= 5 ? '#d8b4ff' : '#8ff3ff'); R(bw / 2, bodyTop, 1, bodyH, tier >= 5 ? '#d8b4ff' : '#8ff3ff'); M.globalAlpha = 1; }
  const scarfOn = P.scarf || has('scarf');
  if (scarfOn) { const sc = P.scarf ? '#e04a4a' : W.shade(dna.cape, .1); R(-bw / 2 - 1, bodyTop - 1, bw + 2, 3, sc); R(-bw / 2 - 1, bodyTop + 1, bw + 2, 1, W.shade(sc, -.3)); R(-bw / 2 - 1, bodyTop - 1, bw + 2, .5, W.shade(sc, .3)); R(bw / 2 - 1, bodyTop + 2, 2, 4, sc); R(bw / 2 - 1, bodyTop + 4, 2, 1, '#fff'); R(bw / 2 - 1, bodyTop + 5.5, 2, .5, W.shade(sc, -.3)); }
  if (has('furcollar')) { const fc = '#ece2cc'; R(-bw / 2 - 2, bodyTop - 1, bw + 4, 2.5, fc); for (let i = 0; i < bw + 4; i++) R(-bw / 2 - 2 + i, bodyTop + 1.5, .5 + (i % 2) * .5, 1 + (i % 3 === 0 ? .5 : 0), fc); R(-bw / 2 - 2, bodyTop + 1, bw + 4, .5, '#b8a888'); for (let i = 0; i < bw + 3; i += 2) R(-bw / 2 - 2 + i, bodyTop - .5, .5, .5, '#fff'); }

  /* arms */
  const armSleeve = tier === 0 ? '#d9c08f' : ([0, 6, 7].includes(dna.cls) ? pal[1] : pal[0]);
  const armTarget = st => {
    if (typeof st === 'object') return st;
    switch (st) {
      case 1: return { u: armH - 1, y: sy };
      case 2: return { u: 1, y: sy - armH + 1 };
      case 3: return { u: armH - 2, y: sy - armH + 2 };
      case 5: return { u: Math.round(hw / 2 - bw / 2 - 1), y: mouthY - 1 };
      case 6: return { u: 2, y: sy + armH - 4 };
      default: return { u: 0, y: sy + armH - 2 };
    }
  };
  const drawArm = (side, st) => {
    if (st === 4) { if (side < 0) return null; R(-bw / 2 + 1, sy + 2, bw - 2, 2, armSleeve); R(-bw / 2 + 1, sy + 2, 2, 2, sk); R(bw / 2 - 3, sy + 2, 2, 2, sk); R(-bw / 2 + 1, sy + 3.5, bw - 2, .5, W.shade(armSleeve, -.3)); return { x: 0, y: sy + 3 }; }
    const tg = armTarget(st), steps = Math.max(Math.abs(tg.u), Math.abs(tg.y - sy), 1);
    for (let i = 0; i < steps; i++) { const uu = Math.round(tg.u * i / steps), yy = Math.round(sy + (tg.y - sy) * i / steps); RS(side, uu, yy, 2, 2, armSleeve); RS(side, uu + 1.5, yy, .5, 2, W.shade(armSleeve, -.28)); RS(side, uu, yy, 1, .5, W.shade(armSleeve, .25)); }
    if (has('armbands')) RS(side, Math.round(tg.u * .3), Math.round(sy + (tg.y - sy) * .3) + .5, 2, 1, pal[2] && tier >= 1 ? pal[2] : '#e0b84a');
    if (tier >= 1) RS(side, tg.u, tg.y - .5, 2, .5, pal[2]);
    RS(side, tg.u, tg.y, 2, 2, sk); RS(side, tg.u + 1.5, tg.y, .5, 2, sh); RS(side, tg.u, tg.y, 1, .5, hi); RS(side, tg.u, tg.y + 1.5, 2, .5, sh);
    RS(side, tg.u + .5, tg.y + 1.5, .5, .5, skD);
    return { x: side > 0 ? bw / 2 + tg.u + 1 : -(bw / 2 + tg.u) - 1, y: tg.y + 1 };
  };
  const handB = drawArm(-1, P.armB);
  const handF = drawArm(1, P.armF);
  if (has('pauldrons') && tier >= 1) { for (const s of [-1, 1]) { RS(s, -1, bodyTop - .5, 4, 3, pal[3]); RS(s, -1, bodyTop - .5, 4, .5, '#fff'); RS(s, 1.5, bodyTop, .5, 2.5, W.shade(pal[3], -.35)); RS(s, -1, bodyTop + 2.5, 4, .5, W.shade(pal[3], -.45)); RS(s, .5, bodyTop + .5, 1, 1, pal[2]); RS(s, .5, bodyTop + .5, .5, .5, '#fff3b0'); } }

  /* head */
  const earsBefore = () => {
    const ey = eyeY;
    switch (dna.race) {
      case 'human': case 'dwarf': both(-hw / 2 - 1, ey - 1, 1, 3, sh); both(-hw / 2 - 1, ey - 1, .5, 1, sk); break;
      case 'elf': both(-hw / 2 - 3, ey - 1, 3, 2, sk); both(-hw / 2 - 4, ey - 2, 2, 1, sk); both(-hw / 2 - 2, ey, 1, 1, sh); both(-hw / 2 - 4.5, ey - 2.5, .5, .5, sk); both(-hw / 2 - 3, ey - 1, 2, .5, hi); break;
      case 'goblin': both(-hw / 2 - 5, ey - 1, 5, 3, sk); both(-hw / 2 - 6, ey - 3, 2, 3, sk); both(-hw / 2 - 4, ey, 2, 1, '#e88aa0'); both(-hw / 2 - 5, ey - 1, 4, .5, hi); both(-hw / 2 - 6.5, ey - 3, .5, 1, sk); break;
      case 'orc': both(-hw / 2 - 2, ey - 1, 2, 3, sk); both(-hw / 2 - 2, ey - 2, 1, 1, sk); both(-hw / 2 - 1.5, ey, .5, 1.5, skD); break;
      case 'dragonkin': both(-hw / 2 - 2, ey - 2, 2, 2, sh); both(-hw / 2 - 3, ey - 3, 1, 1, sh); both(-hw / 2 - 2, ey, 2, 2, sk); both(-hw / 2 - 2, ey - 2, 2, .5, hi); break;
      case 'undead': both(-hw / 2 - 1, ey, 1, 2, sh); break;
      case 'cyber': both(-hw / 2 - 2, ey - 1, 2, 4, '#7d8896'); both(-hw / 2 - 2, ey, 1, 1, '#4af0ff'); both(-hw / 2 - 2, ey - 1, 2, .5, '#aab4c0'); break;
    }
  };
  earsBefore();
  R(-hw / 2 + 1, hT, hw - 2, 1, sk); R(-hw / 2, hT + 1, hw, headH - 2, sk); R(-hw / 2 + 1, hT + headH - 1, hw - 2, 1, sh);
  R(hw / 2 - 1, hT + 2, 1, headH - 3, sh); R(hw / 2 - 1.5, hT + 3, .5, headH - 5, W.shade(sh, -.1)); R(-hw / 2 + 2, hT + 2, 2, 1, hi);
  R(-hw / 2 + 1, hT + 1, hw - 2, .5, hi); R(-hw / 2, hT + 2, .5, headH - 4, hi);
  R(-hw / 2 + 1, hT + headH - 2, hw - 2, .5, W.shade(sk, -.08));
  R(-ex - 1.5, eyeY + 2.5, 1, .5, hi); R(ex + .5, eyeY + 2.5, 1, .5, hi);
  R(-hw / 4, bodyTop + 1.5, hw / 2, .5, 'rgba(0,0,0,.22)');
  if (dna.race === 'orc') R(-hw / 2 + 1, hT + headH - 3, hw - 2, 2, sh);
  if (dna.race === 'dragonkin') { [[-3, hT + 3], [2, hT + 3], [-hw / 2 + 1, eyeY + 3], [hw / 2 - 2, eyeY + 3], [0, hT + 2], [-4.5, hT + 5], [3.5, hT + 5.5]].forEach(p => { R(p[0], p[1], 1, 1, sh); R(p[0], p[1], .5, .5, hi); }); }
  if (dna.race === 'undead') { R(-hw / 2 + 2, mouthY - 2, 1, 3, sh); R(hw / 2 - 3, mouthY - 2, 1, 3, sh); R(-hw / 2 + 1, eyeY + 2, 2, 1, sh); R(hw / 2 - 3, eyeY + 2, 2, 1, sh); R(-3, hT + 2, 1, 2, '#6a7a70'); R(-4, hT + 3, 3, 1, '#6a7a70'); for (let i = 0; i < 4; i++) R(-4 + i, hT + 2.5, .5, 1.5, '#3a4a40'); }
  if (dna.race === 'cyber') { R(hw / 2 - 3, hT + 1, 2, 1, '#4af0ff'); R(-hw / 2 + 1, mouthY + 1, 2, 1, '#6a7480'); R(hw / 2 - 3, mouthY + 1, 2, 1, '#6a7480'); R(0, hT + 1, .5, headH - 3, 'rgba(0,0,0,.25)'); }
  if (dna.race === 'goblin') { R(1, eyeY + 4, .5, .5, skD); R(-3, eyeY + 3, .5, .5, skD); }
  /* markings */
  switch (dna.marking) {
    case 1: [[-ex - 1, eyeY + 2], [-ex + 1, eyeY + 3], [ex, eyeY + 2], [ex - 2, eyeY + 3], [ex + 1, eyeY + 3], [-ex, eyeY + 3.5], [ex - 1, eyeY + 2.5]].forEach(p => R(p[0], p[1], .5, .5, skD)); break;
    case 2: both(-ex - 1, eyeY + 2, 1, 3, pal[2]); both(-ex + 1, eyeY + 2, 1, 3, pal[2]); both(-ex - 1, eyeY + 2, .5, 3, '#fff'); break;
    case 3: both(-ex - 1, mouthY - 2, 3, 1, '#ff9aa8'); both(-ex - .5, mouthY - 2, 2, .5, '#ffc8d0'); break;
    case 4: R(hw / 2 - 4, eyeY - 1, 1, 6, '#2a2a40'); R(hw / 2 - 4, eyeY - 1, .5, 6, '#4a4a70'); break;
    case 5: R(0, hT + 2, 1, 3, '#ffd24a'); R(-1, hT + 3, 3, 1, '#ffd24a'); R(0, hT + 2, .5, .5, '#fff'); break;
    case 6: fl(ex + .5, eyeY + 1, ex + 2, eyeY + 2.5, '#ffe45e', .5); fl(ex + 2, eyeY + 2.5, ex + .5, eyeY + 3, '#ffe45e', .5); fl(ex + .5, eyeY + 3, ex + 1.5, eyeY + 4.5, '#ffe45e', .5); break;
    case 7: R(-.5, hT + 2.5, 1, 2, '#bfe6ff'); R(-1, hT + 3, 1, 1, '#bfe6ff'); R(-.5, hT + 2.5, .5, 2, '#fff'); break;
    case 8: for (let i = 0; i < 3; i++) { both(-ex - 1.5, eyeY + 2 + i, 2.5, .5, '#a82a2a'); } break;
    case 9: [[-ex, eyeY + 3], [ex - .5, eyeY + 3], [-ex - 1.5, eyeY + 4], [ex + 1, eyeY + 4]].forEach((p, i) => { R(p[0], p[1], .5, .5, ['#5ee8ff', '#ff8fd0', '#ffd84a', '#7aff9a'][i]); }); break;
  }
  if (P.blush || pers.warmth > 38) both(-ex - 1, mouthY - 2, 2, 1, P.blush ? '#ff8fa3' : 'rgba(255,143,163,.55)');
  /* brows + eyes */
  const eyeCol = dna.eyeColor;
  const browC = (dna.race === 'undead' || dna.race === 'cyber') ? hcS : hcD;
  const browMode = P.eyes === 'angry' ? 'angry' : P.eyes === 'sad' ? 'sad' : (P.eyes === 'closed' || P.eyes === 'happy' || P.eyes === 'dizzy' || P.eyes === 'blink') ? 'flat' : pers.temper > 28 ? 'angry' : pers.bravery < -28 ? 'sad' : 'flat';
  const brow = s => {
    if (dna.race === 'cyber' && !['happy', 'closed', 'blink', 'dizzy'].includes(P.eyes)) return;
    if (dna.race === 'goblin' || hT + 3 >= eyeY - 2) { }
    const c = s * ex + (P.look || 0), x0 = c - 1, outerX = s < 0 ? x0 : x0 + 1, innerX = s < 0 ? x0 + 1 : x0;
    const by = eyeY - 3;
    if (browMode === 'angry') { R(outerX, by - .5, 1, .5, browC); R(innerX, by + .5, 1, .5, browC); R(innerX + (s < 0 ? .5 : 0), by, .5, .5, browC); }
    else if (browMode === 'sad') { R(outerX, by + .5, 1, .5, browC); R(innerX, by - .5, 1, .5, browC); R(innerX + (s < 0 ? .5 : 0), by, .5, .5, browC); }
    else { R(x0, by, 2, .5, browC); R(outerX + (s < 0 ? 0 : .5), by + .5, .5, .5, browC); }
  };
  if (!has('domino')) { brow(-1); if (!has('eyepatch')) brow(1); } else if (has('domino')) { R(-hw / 2 + 1, eyeY - 2, hw - 2, 4, '#241a34'); R(-hw / 2 + 1, eyeY - 2, hw - 2, .5, '#3a2c50'); R(-hw / 2, eyeY - .5, 1, 1.5, '#241a34'); R(hw / 2 - 1, eyeY - .5, 1, 1.5, '#241a34'); }
  const drawEye = s => {
    const c = s * ex + (P.look || 0), x0 = c - 1, y0 = eyeY - 1, style = P.eyes;
    if (s === 1 && has('eyepatch')) return;
    const lash = !male && dna.race !== 'cyber' && dna.race !== 'undead';
    if (dna.race === 'cyber' && !['happy', 'closed', 'blink', 'dizzy'].includes(style)) return;
    if (has('domino') && !['happy', 'closed', 'blink', 'dizzy'].includes(style)) R(x0 - .5, y0, 3, 3, '#f4f0e8');
    switch (style) {
      case 'happy': R(c - 1.5, eyeY + 1, .5, .5, DK); R(c - 1, eyeY + .5, .5, .5, DK); R(c - .5, eyeY, 1, .5, DK); R(c + .5, eyeY + .5, .5, .5, DK); R(c + 1, eyeY + 1, .5, .5, DK); if (lash) R(s < 0 ? c - 2 : c + 1.5, eyeY + .5, .5, .5, DK); break;
      case 'closed': case 'blink': R(c - 1.5, eyeY + 1, 3, .5, DK); if (lash) { R(s < 0 ? c - 2 : c + 1.5, eyeY + .5, .5, .5, DK); R(s < 0 ? c - 1.5 : c + 1, eyeY + 1.5, .5, .5, DK); } break;
      case 'dizzy': [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]].forEach(p => R(c + p[0] - .5, eyeY + p[1], 1, 1, DK)); break;
      case 'wide': R(c - 1.5, eyeY - 1.5, 3, 3.5, '#fff'); R(c - 1.5, eyeY - 1.5, 3, .5, DK); R(c - .5, eyeY - .5, 1, 1.5, DK); R(c - .5, eyeY - .5, .5, .5, '#fff'); R(c - 1.5, eyeY + 1.5, 3, .5, '#d8d8e8'); break;
      default: {
        if (dna.race === 'undead') { R(x0 - 1, eyeY - 1, 4, 3, '#14101c'); R(x0 - 1, eyeY - 1, 4, .5, '#2a2036'); R(x0 + (s < 0 ? 1 : 0), eyeY, 1, 1, dna.glowEyes ? '#ffffff' : eyeCol); R(x0 + (s < 0 ? 1 : 0), eyeY, 1, 1, '#66ffcc'); R(x0 + (s < 0 ? 1 : 0), eyeY, .5, .5, '#fff'); break; }
        if (dna.race === 'dragonkin') { R(x0, eyeY - 1, 2, 3, DK); R(x0 + (s < 0 ? 0 : 1), eyeY - 1, 1, 3, W.shade(eyeCol, .25)); R(x0 + (s < 0 ? 0 : 1), eyeY, 1, 1, '#fff7c0'); R(x0 + (s < 0 ? 0 : 1) + .25, eyeY - .5, .5, 2, DK); break; }
        const half = pers.vigor < -38 && style === 'open';
        R(x0, y0, 2, .5, DK); R(x0, y0 + .5, 2, 2, eyeCol); R(x0, y0 + .5, 2, .5, W.shade(eyeCol, -.4));
        R(x0 + .5, y0 + 1, 1, 1.5, DK); R(x0, y0 + .5, .5, .5, '#fff'); R(x0 + 1.5, y0 + 1.5, .5, .5, W.shade(eyeCol, .65)); R(x0, y0 + 2.5, 2, .5, W.shade(sk, -.14));
        if (pers.curiosity > 40) R(x0 + .5, y0 + 1, .5, .5, '#fff');
        if (dna.glowEyes) { M.globalAlpha = .55 + .25 * Math.sin(t / 260); R(x0 - 1, eyeY - 1, 4, .5, '#ffffff'); M.globalAlpha = 1; }
        if (lash) { R(s < 0 ? x0 - 1 : x0 + 2, eyeY - 1, 1, .5, DK); R(s < 0 ? x0 - 1 : x0 + 2, eyeY - .5, .5, 1.5, DK); R(s < 0 ? x0 - .5 : x0 + 2, y0, .5, .5, DK); }
        if (half) { R(x0, y0 + .5, 2, 1, sk); R(x0, y0 + 1, 2, .5, DK); }
      }
    }
    if (style === 'angry') { R(x0, eyeY - 1.5, 2, .5, '#ff6a6a'); }
  };
  drawEye(-1); drawEye(1);
  if (dna.race === 'cyber' && !['happy', 'closed', 'blink', 'dizzy'].includes(P.eyes)) {
    R(-hw / 2 + 1, eyeY - 1, hw - 2, 3, '#0e1a26'); R(-hw / 2 + 2, eyeY, hw - 4, 1, '#12384a'); R(-hw / 2 + 1, eyeY - 1, hw - 2, .5, '#223a4e');
    const scan = Math.floor(((t / 90) % (hw - 5))); R(-hw / 2 + 2 + scan, eyeY - 1, 2, 3, '#4af0ff'); R(-hw / 2 + 2 + scan, eyeY, 2, 1, '#b8fbff');
    if (P.eyes === 'wide') R(-hw / 2 + 2, eyeY - 1, hw - 4, 3, '#ff4a4a');
  }
  /* nose */
  if (dna.race === 'goblin') { R(-1, eyeY + 1.5, 2, 2, sh); R(-1, eyeY + 1.5, 1, .5, hi); R(-.5, eyeY + 3, 1, .5, skD); }
  else if (dna.race === 'orc') { R(-1, eyeY + 2, 2, 1.5, sh); R(-1, eyeY + 2, 1, .5, hi); R(-1, eyeY + 3.5, .5, .5, skD); R(.5, eyeY + 3.5, .5, .5, skD); }
  else if (dna.race !== 'cyber' && dna.race !== 'undead') { R(0, eyeY + 2, .5, 1, sh); R(-.5, eyeY + 3, 1.5, .5, skD); R(0, eyeY + 2, .5, .5, hi); }
  else if (dna.race === 'undead') { R(0, eyeY + 2, 1, 1.5, '#222'); }
  /* mouth */
  const lip = W.shade(sk, -.3);
  switch (P.mouth) {
    case 'smile': R(-2, mouthY, 1, 1, DK); R(-1, mouthY + 1, 3, 1, DK); R(2, mouthY, 1, 1, DK); R(-1, mouthY + 1.5, 3, .5, lip); break;
    case 'grin': R(-2, mouthY, 5, 1, DK); R(-1.5, mouthY + .5, 4, 1, '#fff'); R(-1, mouthY + 1.5, 3, 1, '#c24a5a'); R(-1, mouthY + 2.5, 3, .5, DK); R(-2, mouthY - .5, .5, .5, DK); R(2.5, mouthY - .5, .5, .5, DK); break;
    case 'neutral': R(-1, mouthY + 1, 3, 1, DK); R(-1, mouthY + 2, 3, .5, lip); break;
    case 'frown': R(-1, mouthY, 3, 1, DK); R(-2, mouthY + 1, 1, 1, DK); R(2, mouthY + 1, 1, 1, DK); break;
    case 'open': R(-1, mouthY, 3, 2, DK); R(0, mouthY + 1, 1, 1, '#e8566e'); R(-1, mouthY, 3, .5, '#fff'); break;
    case 'o': R(0, mouthY, 2, 2, DK); R(.5, mouthY + 1, 1, .5, '#e8566e'); break;
    case 'chew': { const k = Math.floor(t / 130) % 2; k ? R(-1, mouthY, 3, 2, DK) : R(-1, mouthY + 1, 3, 1, DK); break; }
    case 'wavy': R(-2, mouthY + 1, 1, 1, DK); R(-1, mouthY, 1, 1, DK); R(0, mouthY + 1, 1, 1, DK); R(1, mouthY, 1, 1, DK); R(2, mouthY + 1, 1, 1, DK); break;
    case 'tongue': R(-2, mouthY, 5, 1, DK); R(-1, mouthY + 1, 2, 2, '#e8566e'); R(-1, mouthY + 1, 1, .5, '#ff8fa3'); break;
  }
  if (dna.race === 'undead' && P.mouth !== 'open') for (let i = -2; i <= 2; i += 1) R(i, mouthY + 2, 1, 1, i % 2 ? '#fff' : '#9aa090');
  if (dna.race === 'orc') { both(-3, mouthY - 1.5, 1, 2.5, '#fff7e0'); both(-3, mouthY - 1.5, .5, 2.5, '#fff'); both(-3, mouthY - 1.5, 1, .5, '#d8cfb0'); }
  /* beard */
  const beard = dna.race === 'dwarf' ? (male ? (age >= 3 ? (age >= 10 ? 2 : 1) : 0) : 0)
    : (male && ['human', 'orc', 'undead'].includes(dna.race) && dna.beardType < .45 ? (age >= 30 ? 2 : age >= 14 ? 1 : 0) : 0);
  if (beard === 1) { for (let i = -hw / 2 + 2; i < hw / 2 - 2; i += 2) { R(i, mouthY + 2, 1, 1, hcS); R(i + 1, mouthY + 1, 1, 1, hcS); R(i, mouthY + 2, .5, .5, hc); } }
  if (beard === 2) {
    const bl = (dna.race === 'dwarf' ? 6 : 3) + (dna.race === 'dwarf' ? Math.min(3, Math.floor(age / 20)) : 0);
    R(-hw / 2 + 1, mouthY + 2, hw - 2, 2, hc); R(-hw / 2 + 2, mouthY + 4, hw - 4, bl - 3, hc); R(-hw / 2 + 4, mouthY + bl + 1, hw - 8, 2, hcS);
    R(-hw / 2 + 1, mouthY - 1, 3, 1, hc); R(hw / 2 - 4, mouthY - 1, 3, 1, hc); R(-2, mouthY, 5, 1, hc);
    if (P.mouth === 'open' || P.mouth === 'chew' || P.mouth === 'o') R(-1, mouthY + 1, 3, 1, DK); else R(-1, mouthY + 1, 3, 1, W.shade(hc, -.5));
    R(-hw / 2 + 2, mouthY + 2, 1, bl, hcH); for (let j = 3; j < bl + 2; j += 2) { R(-hw / 2 + 3.5, mouthY + j, .5, 1.5, hcS); R(hw / 2 - 4.5, mouthY + j, .5, 1.5, hcS); }
  }
  /* scars */
  const sc = o.scars || 0;
  if (sc >= 1) { fl(-ex - 2, eyeY - 4, -ex + 2, eyeY + 2, '#c95d6a', 1); R(-ex, eyeY - 1, 1, 1, '#fff2f2'); fl(-ex - 1.5, eyeY - 2.5, -ex + 1.5, eyeY + 1.5, '#e8a0a8', .5); }
  if (sc >= 2) { R(ex - 1, mouthY - 2, 1, 1, '#c95d6a'); R(ex, mouthY - 1, 1, 1, '#c95d6a'); R(ex + 1, mouthY, 1, 1, '#c95d6a'); }
  if (sc >= 3) { R(-2, hT + 2, 2, 1, '#c95d6a'); R(-1, hT + 3, 2, 1, '#c95d6a'); }
  if (age >= 60) { both(-ex - 2, eyeY + 1, 1, .5, W.shade(sh, -.2)); both(-ex - 2, eyeY + 2, 1, .5, W.shade(sh, -.2)); }
  /* hair in front */
  const cap = rows => { R(-hw / 2 + 1, hT - 1, hw - 2, 1, hc); R(-hw / 2, hT, hw, rows, hc); R(-hw / 2 + 3, hT - 1, 3, 1, hcH); R(hw / 2 - 2, hT + 1, 2, rows - 1, hcS); R(-hw / 2 + 1, hT - 1, hw - 2, .5, hcH); R(-hw / 2, hT + rows - .5, hw, .5, hcS); for (let i = 0; i < hw - 2; i += 2) R(-hw / 2 + 1.5 + i, hT + .5, .5, rows - .5, i % 4 ? hcH : hcS); };
  const sburn = len => both(-hw / 2, hT + 2, 1, len, hc);
  if (showHair) switch (dna.hair) {
    case 0: cap(2); R(-hw / 2, hT + 2, 3, 1, hc); R(hw / 2 - 3, hT + 2, 3, 1, hc); sburn(3); break;
    case 1: cap(2); R(-hw / 2 + 1, hT - 3, 2, 2, hc); R(-3, hT - 4, 2, 3, hc); R(0, hT - 5, 2, 4, hc); R(3, hT - 4, 2, 3, hc); R(hw / 2 - 3, hT - 3, 2, 2, hc); for (let i = -hw / 2; i < hw / 2 - 1; i += 3) R(i, hT + 2, 2, 1, hc); R(0, hT - 5, .5, 3, hcH); R(-3, hT - 4, .5, 2, hcH); sburn(3); break;
    case 2: cap(3); both(-hw / 2 - 1, hT + 2, 2, headH - 2, hc); R(0, hT, 1, 2, hcS); both(-hw / 2 - 1, hT + 3, .5, headH - 4, hcH); break;
    case 3: cap(2); R(-hw / 2, hT + 2, 4, 1, hc); R(hw / 2 - 3, hT + 2, 3, 1, hc); sburn(3); break;
    case 4: R(-1, hT - 6, 3, 8, hc); R(0, hT - 7, 1, 1, hc); R(-1, hT - 5, 1, 4, hcH); both(-hw / 2, hT + 1, 1, 2, hcS); R(-1, hT - 6, .5, 8, hcH); R(1, hT - 5, .5, 6, hcS); break;
    case 5: cap(2); R(-2, hT - 4, 4, 3, hc); R(-3, hT - 3, 6, 1, hc); R(-2, hT - 4, 2, 1, hcH); R(-2, hT - 1, 4, 1, pal[2]); R(-hw / 2, hT + 2, 3, 1, hc); sburn(3); R(1.5, hT - 3.5, .5, 2, hcS); break;
    case 6: cap(3); both(-hw / 2, hT + 3, 2, headH - 4, hc); break;
    case 7: cap(2); R(-hw / 2, hT + 2, 4, 1, hc); R(hw / 2 - 4, hT + 2, 4, 1, hc); sburn(3); break;
    case 8: R(-hw / 2 - 1, hT - 3, hw + 2, 5, hc); R(-hw / 2 + 1, hT - 4, hw - 2, 1, hc); R(-hw / 2 + 3, hT - 4, 3, 1, hcH); both(-hw / 2, hT + 2, 1, 3, hc); R(hw / 2 - 2, hT - 2, 2, 3, hcS); for (let i = 0; i < 6; i++) R(-hw / 2 + i * 2.2, hT - 3 + (i % 2) * 1.5, .5, .5, hcH); break;
    case 9: cap(2); R(-hw / 2, hT + 2, hw - 3, 2, hc); R(-hw / 2, hT + 4, 3, 1, hc); R(hw / 2 - 1, hT + 2, 1, 3, hc); R(-hw / 2 + 2, hT + 3, 2, 1, hcH); fl(-hw / 2 + 1, hT + 2, hw / 2, hT + .5, hcS, .5); break;
    case 10: cap(2); sburn(3); R(-hw / 2, hT + 2, 3, 1, hc); R(hw / 2 - 3, hT + 2, 3, 1, hc); break;
    case 11: cap(1); R(-hw / 2 + 1, hT - 2, hw - 2, 2, hc); for (let i = 0; i < 6; i++) R(-hw / 2 + 2 + i * 1.8, hT - 2 + (i % 2), 1, .5, hcH); break;
    case 12: cap(2); R(hw / 2 - 5, hT - 3, 7, 3, hc); R(hw / 2 - 4, hT - 4, 5, 1, hc); R(hw / 2 - 5, hT - 3, 3, .5, hcH); R(hw / 2 - 1, hT - 2, 3, 2, hcS); both(-hw / 2, hT + 2, 1, 2, hcS); break;
    case 13: cap(3); both(-hw / 2 - 1, hT + 2, 2, headH + Math.round(bodyH * .35), hc); R(-1, hT, 1, 3, hcS); R(-hw / 2 - 1, hT + 3, .5, headH, hcH); break;
    case 14: if (RC.stocky < 3) { R(-hw / 2 + 1, hT, hw - 2, 2, W.hexMix(sk, dna.hairColor, .22)); R(-hw / 2 + 2, hT + .5, 3, .5, W.hexMix(hi, dna.hairColor, .1)); } break;
  }
  if (gray > .6 && showHair) { R(-hw / 2 + 2, hT, 1, 2, '#f4f4f4'); R(hw / 2 - 4, hT, 1, 2, '#f4f4f4'); }
  if (age >= 35) { both(-ex - 1, eyeY - 4, 3, .5, W.shade(sh, -.2)); }
  if (dna.race === 'dragonkin') {
    const hc2 = '#f4ead0', hs = '#c9b78e';
    if (dna.horns === 0) { both(-hw / 2 + 1, hT - 3, 2, 3, hc2); both(-hw / 2, hT - 5, 1, 2, hc2); both(-hw / 2 + 1, hT - 3, .5, 3, '#fff'); both(-hw / 2 + 2.5, hT - 2, .5, 2, hs); }
    else if (dna.horns === 1) { both(-hw / 2 - 1, hT - 1, 2, 2, hc2); both(-hw / 2 - 2, hT - 3, 2, 2, hc2); both(-hw / 2 - 2, hT - 4, 1, 1, hs); both(-hw / 2 - 1, hT - 1, .5, 2, '#fff'); }
    else { both(-hw / 2 + 2, hT - 2, 1, 3, hc2); both(-hw / 2 + 1, hT - 3, 1, 1, hs); R(0, hT - 1, 1, 2, hc2); R(0, hT - 1, .5, 2, '#fff'); }
  }
  if (dna.race === 'cyber') {
    if (dna.cyberHair) { R(-hw / 2, hT - 1, hw, 3, '#6a7480'); R(-hw / 2 + 1, hT - 2, hw - 2, 1, '#8a96a4'); both(-hw / 2, hT + 2, 2, 3, '#6a7480'); R(-3, hT - 1, 6, 1, hc); R(-hw / 2 + 1, hT - 2, hw - 2, .5, '#c0ccd8'); }
    R(hw / 2 - 3, hT - 5, 1, 4, '#8793a0'); const on = Math.floor(t / 400) % 2; R(hw / 2 - 4, hT - 7, 3, 2, on ? '#ff4a6a' : '#6a2030'); R(hw / 2 - 4, hT - 7, 1, .5, on ? '#ffb0c0' : '#8a3a4a');
  }
  /* headgear */
  if (shell) {
    R(-hw / 2 + 1, hT - 3, hw - 2, 4, '#fff7e6'); R(-hw / 2, hT + 1, hw, 1, '#fff7e6');
    for (let i = -hw / 2; i < hw / 2; i += 2) R(i, hT + 2, 1, 1, '#fff7e6');
    R(hw / 2 - 3, hT - 3, 2, 4, '#e8d9b8'); R(-3, hT - 1, 1, 1, '#c9b07a'); R(1, hT - 2, 2, 1, '#c9b07a'); R(2, hT, 1, 1, '#c9b07a'); R(-hw / 2 + 2, hT - 3, 2, .5, '#fff');
  } else if (headband) {
    R(-hw / 2, hT + 2, hw, 2, pal[2]); R(hw / 2, hT + 3, 2, 3, pal[2]); R(hw / 2 + 1, hT + 5, 2, 2, pal[2]); R(-hw / 2, hT + 2, hw, .5, W.shade(pal[2], .4)); R(-hw / 2, hT + 3.5, hw, .5, W.shade(pal[2], -.3));
  } else if (hasHead) {
    switch (dna.cls) {
      case 0: R(-hw / 2, hT - 2, hw, 5, pal[3]); R(-hw / 2 + 1, hT - 3, hw - 2, 1, '#fff'); R(-hw / 2, hT + 2, hw, 1, pal[1]); R(-1, hT + 3, 2, 3, pal[3]); R(-1, hT - 6, 2, 3, pal[2]); R(0, hT - 7, 1, 1, pal[2]); both(-hw / 2, hT + 3, 1, 2, pal[3]); R(hw / 2 - 1.5, hT - 2, 1.5, 5, W.shade(pal[3], -.3)); R(-hw / 2 + 1, hT - 2, 2, .5, '#fff'); if (tier >= 2) R(-hw / 2, hT - 2, hw, 1, pal[2]); both(-ex - 1, hT + 1, 3, .5, '#2a2a3a'); break;
      case 1: R(-hw / 2 - 3, hT, hw + 6, 2, pal[0]); R(-hw / 2 - 3, hT + 1, hw + 6, 1, pal[1]); for (let i = 0; i < 6; i++) { const w = Math.max(2, hw - 2 - i * 2); R(-w / 2 + (i > 3 ? 1 : 0), hT - 1 - i, w, 1, pal[0]); R(-w / 2 + (i > 3 ? 1 : 0), hT - 1 - i, .5, 1, W.shade(pal[0], .3)); R(w / 2 - 1 + (i > 3 ? 1 : 0), hT - 1 - i, 1, 1, W.shade(pal[0], -.25)); } R(-hw / 2 + 1, hT - 1, hw - 2, 1, pal[2]); R(1, hT - 8, 3, 1, pal[0]); R(3, hT - 9, 2, 1, pal[0]); R(-1, hT - 4, 1, 1, pal[3]); break;
      case 2: R(-hw / 2 - 1, hT - 2, hw + 2, 5, pal[0]); R(-hw / 2, hT - 3, hw, 1, pal[0]); both(-hw / 2 - 1, hT + 3, 2, headH - 4, pal[0]); R(-hw / 2 + 1, hT + 3, hw - 2, 1, '#14141c'); R(-hw / 2 - 1, hT, hw + 2, 1, pal[2]); R(-hw / 2, hT - 3, hw, .5, W.shade(pal[0], .3)); R(hw / 2 - 1, hT - 2, 2, 5, W.shade(pal[0], -.3)); break;
      case 3: R(-hw / 2, hT + 1, hw, 2, '#e8dcc0'); for (let i = 0; i < hw; i += 2) R(-hw / 2 + i, hT + 3, 1, 1, '#e8dcc0'); both(-hw / 2 - 1, hT - 2, 2, 3, '#f4ead0'); both(-hw / 2 - 2, hT - 4, 1, 2, '#f4ead0'); R(-hw / 2, hT + 1, hw, .5, '#fff'); R(-hw / 2, hT + 2.5, hw, .5, '#b8a888'); break;
      case 4: R(-hw / 2, hT + 1, hw, 1, pal[2]); both(-hw / 2 - 3, hT - 1, 3, 2, '#fff'); both(-hw / 2 - 4, hT - 2, 2, 1, '#fff'); both(-hw / 2 - 3, hT + 1, 2, 1, '#e8e8f4'); R(0, hT, 1, 2, '#6ae0ff'); R(-hw / 2, hT + 1, hw, .5, '#fff3b0'); both(-hw / 2 - 3.5, hT - 2, .5, 3, '#fff'); break;
      case 5: R(-hw / 2, hT - 1, hw, 3, pal[0]); R(-hw / 2 + 1, hT - 2, hw - 2, 1, pal[0]); R(-hw / 2 - 1, hT + 2, hw + 2, 1, pal[1]); R(hw / 2 - 3, hT - 6, 1, 5, pal[2]); R(hw / 2 - 2, hT - 7, 1, 4, '#e84a4a'); R(hw / 2 - 2, hT - 3, 1, 1, '#fff'); R(-hw / 2 + 1, hT - 2, hw - 2, .5, W.shade(pal[0], .35)); R(hw / 2 - 2, hT - 1, 2, 3, W.shade(pal[0], -.3)); break;
      case 6: R(-hw / 2, hT - 1, hw, 4, pal[1]); R(-hw / 2 + 1, hT - 2, hw - 2, 1, pal[1]); both(-hw / 2 - 1, hT + 2, 2, 4, pal[1]); R(-hw / 2, hT + 2, hw, 1, pal[0]); R(-4, hT - 5, 2, 2, pal[2]); R(2, hT - 5, 2, 2, pal[2]); R(-3, hT - 3, 1, 2, pal[2]); R(2, hT - 3, 1, 2, pal[2]); R(-1, hT, 2, 1, pal[2]); R(-hw / 2 + 1, hT - 2, hw - 2, .5, W.shade(pal[1], .4)); break;
      case 7: R(-hw / 2, hT - 1, hw, 3, pal[3]); R(-hw / 2 + 1, hT - 2, hw - 2, 1, '#cfd6e0'); R(-1, hT + 2, 2, 3, pal[3]); both(-hw / 2 - 2, hT - 3, 2, 3, '#f4f4f4'); both(-hw / 2 - 3, hT - 5, 1, 3, '#f4f4f4'); both(-hw / 2 - 3, hT - 5, 2, 1, '#e0e0e0'); R(-hw / 2, hT + 1, hw, 1, pal[1]); R(-hw / 2 + 1, hT - 2, hw - 2, .5, '#fff'); R(hw / 2 - 1.5, hT - 1, 1.5, 3, W.shade(pal[3], -.3)); break;
      case 8: R(-hw / 2, hT - .5, hw, 1.5, '#3f6a2e'); for (let i = 0; i < hw - 1; i += 2) { R(-hw / 2 + i, hT - 2, 1.5, 2, i % 4 ? '#5a9a3a' : '#8fd070'); R(-hw / 2 + i, hT - 2, .5, 1, '#c8f0a0'); } R(2, hT - 3, 1, 1, '#d83a5a'); R(-3, hT - 2.5, 1, 1, '#d83a5a'); both(-hw / 2 - 1, hT - 3, 1, 3, '#7a5a30'); both(-hw / 2 - 2, hT - 4, 1, 1.5, '#7a5a30'); break;
      case 9: R(-hw / 2, hT + 1.5, hw, 2, pal[0]); R(hw / 2, hT + 2, 2, 3, pal[0]); R(hw / 2 + 1, hT + 4, 2, 2, pal[0]); R(-hw / 2, hT + 1.5, hw, .5, pal[2]); R(-1, hT + 1.5, 2, 2, pal[2]); R(-.5, hT + 2, 1, 1, pal[0]); break;
      case 10: R(-hw / 2 - .5, hT - .5, hw + 1, 3.5, '#b02a2a'); R(-hw / 2 + 1, hT - 1.5, hw - 2, 1, '#b02a2a'); R(-hw / 2 - .5, hT - .5, hw + 1, .5, '#e05a5a'); for (let i = 0; i < hw; i += 3) R(-hw / 2 + i + 1, hT + .5, .5, .5, '#fff'); R(hw / 2, hT + 1, 2, 2, '#b02a2a'); R(hw / 2 + 1, hT + 3, 2, 2, '#8a1a1a'); R(hw / 2 + 2, hT + 4.5, 1, 1.5, '#8a1a1a'); R(-hw / 2 - .5, hT + 2.5, hw + 1, .5, '#7a1a1a'); break;
    }
    if (tier >= 3 && ![1, 3, 8, 9, 10].includes(dna.cls)) R(-1, hT - 1, 2, 1, tier >= 4 ? '#8ff3ff' : '#ff5e7a');
  }
  if (dna.aura) { const hy = hT - 3 - (hasHead ? 4 : 0); R(-hw / 2 + 1, hy, hw - 2, 1, '#ffd24a'); R(-hw / 2 + 1, hy - 1, 2, 1, '#ffd24a'); R(-1, hy - 2, 2, 1, '#ffd24a'); R(hw / 2 - 3, hy - 1, 2, 1, '#ffd24a'); R(-hw / 2 + 1, hy, hw - 2, .5, '#fff3b0'); }
  /* traits on the face / head */
  if (has('glasses')) {
    const fc = '#2a2236', lens = 'rgba(170,225,255,.28)';
    for (const s of [-1, 1]) { const c = s * ex + (P.look || 0); R(c - 2, eyeY - 1.5, 4, .5, fc); R(c - 2, eyeY + 1.5, 4, .5, fc); R(c - 2, eyeY - 1, .5, 2.5, fc); R(c + 1.5, eyeY - 1, .5, 2.5, fc); R(c - 1.5, eyeY - 1, 3, 2.5, lens); R(c - 1.5, eyeY - 1, 1, .5, 'rgba(255,255,255,.7)'); }
    R(-ex + 2, eyeY - .5, 2 * ex - 4, .5, fc); R(-hw / 2, eyeY - .5, hw / 2 - ex - 1.5, .5, fc); R(ex + 2, eyeY - .5, hw / 2 - ex - 1.5, .5, fc);
  }
  if (has('eyepatch')) { R(ex - 1.5, eyeY - 1.5, 3.5, 3.5, '#16121c'); R(ex - 1.5, eyeY - 1.5, 3.5, .5, '#2e2840'); fl(ex - 1.5, eyeY - 1, hw / 2, hT + 2, '#16121c', .5); fl(ex - 1.5, eyeY - 1, -hw / 2, hT + 3.5, '#16121c', .5); R(ex - .5, eyeY - .5, 1, 1, '#2e2840'); }
  if (has('warpaint')) { both(-ex - 2, eyeY + 2, 4.5, 1, '#d83030'); both(-ex - 2, eyeY + 2, 1, .5, '#ff8a8a'); R(-ex, eyeY + 1, 2 * ex, .5, '#f4f4f4'); R(-1, hT + 2, 2, 3, '#f4f4f4'); R(-.5, hT + 2, 1, 1, '#d83030'); }
  if (has('tattoo')) { M.globalAlpha = 1; const pu = .7 + .3 * Math.sin(t / 380); R(hw / 2 - 3.5, eyeY + 2, .5, 3, '#5ee8ff'); R(hw / 2 - 4.5, eyeY + 3, 2.5, .5, '#5ee8ff'); R(hw / 2 - 3.5, eyeY + 2, .5, .5, '#fff'); M.globalAlpha = 1; R(hw / 2 - 4, eyeY + 2.5, 1.5, 1.5, 'rgba(94,232,255,' + (.15 * pu).toFixed(2) + ')'); }
  if (has('earring')) { R(hw / 2 - .5, eyeY + 2, .5, 1, '#e0b84a'); R(hw / 2 - 1, eyeY + 3, 1.5, 1.5, '#ff5e7a'); R(hw / 2 - 1, eyeY + 3, .5, .5, '#fff'); }
  if (has('goggles')) { R(-hw / 2, hT + 1.5, hw, 1, '#5a3a22'); R(-hw / 2, hT + 1.5, hw, .5, '#7a5a3a'); for (const s of [-1, 1]) { const c = s * 3.2; R(c - 2, hT - 1, 4, 3.5, '#b08a3a'); R(c - 1.5, hT - .5, 3, 2.5, '#7ad8ff'); R(c - 1.5, hT - .5, 1, .5, '#fff'); R(c - 2, hT - 1, 4, .5, '#e0c060'); R(c - 2, hT + 2, 4, .5, '#6a4a1a'); } R(-1.2, hT + .5, 2.4, 1, '#b08a3a'); }
  if (has('halo')) { const hy = hT - (hasHead ? 7.5 : 5) + Math.sin(t / 420) * .8; R(-3, hy, 6, 1, '#ffd24a'); R(-5, hy + 1, 2, .5, '#ffd24a'); R(3, hy + 1, 2, .5, '#ffd24a'); R(-3, hy + 1.5, 6, 1, '#e0a020'); R(-3, hy, 6, .5, '#fff3b0'); ell(0, hy + 1, 7.5, 2.6, 'rgba(255,233,160,.28)'); }
  if (o.injured) { R(-hw / 2, hT + 1, hw, 2, '#f7f3ea'); R(-hw / 2, hT + 2, hw, 1, '#e3dccb'); R(1, hT + 1, 2, 2, '#e84a5f'); R(hw / 2 - 4, eyeY + 2, 3, 1, '#f7f3ea'); R(hw / 2 - 3, eyeY + 1, 1, 3, '#f7f3ea'); }
  if (P.sun) { R(-ex - 2, eyeY - 1, 4, 3, '#101018'); R(ex - 1, eyeY - 1, 4, 3, '#101018'); R(-ex + 2, eyeY - 1, 2 * ex - 3, 1, '#101018'); R(-ex - 2, eyeY - 1, 1.5, .5, '#6a6a90'); R(ex - 1, eyeY - 1, 1.5, .5, '#6a6a90'); }
  if (P.thermo) { R(hw / 2 - 3, mouthY, 5, 1, '#e8e8f4'); R(hw / 2 + 2, mouthY, 1, 1, '#ff4a4a'); }
  if (P.sleepcap) { R(-hw / 2, hT - 1, hw, 2, '#6a5acd'); R(-hw / 2 + 2, hT - 3, hw - 4, 2, '#6a5acd'); R(-1, hT - 5, 3, 2, '#6a5acd'); R(0, hT - 6, 2, 2, '#fff'); R(-hw / 2, hT - 1, hw, .5, '#9a8aef'); }

  /* weapon + shield */
  let anc = {};
  if (!o.lying && handF) {
    const ang = P.wAng || 0, stick = age < 5, WPN = P.weapon === false || P.instrument ? null : weaponId;
    if (hasWeapon && WPN && P.prop !== 'food' && P.prop !== 'cup') {
      const Lbase = Math.round(6 + 7 * g);
      W.paintWeapon(R, { fl, fp, ell }, WPN, handF.x, handF.y, ang, Lbase, tier, pal, t, stick);
    }
  }
  if (!o.lying && P.instrument && W.paintInstrument) W.paintInstrument(R, { fl, fp, ell }, P.instrument, { hf: handF, hb: handB, bw, hw, sy, bodyTop, bodyBot, mouthY, s: .75 + .35 * g }, t);
  if (!o.lying && hasShield && handB && P.prop !== 'shieldUp' && !P.instrument) {
    const bx = Math.round(handB.x), by = Math.round(handB.y) - 2, inx = bx + 1;
    if (CL.shield === 'round') {
      ell(inx - .5, by + .5, 4, 4, W.shade(pal[3], -.3)); ell(inx - .5, by + .5, 3.5, 3.5, pal[3]); ell(inx - .5, by + .5, 2.5, 2.5, pal[0]); ell(inx - .5, by + .5, 1.1, 1.1, pal[2]);
      R(inx - 4, by - 2, 1, 1, '#fff'); R(inx - 3, by - 3, 2, .5, '#fff'); R(inx - 1, by - 2, .5, 5, pal[2]); R(inx - 3, by, 5, .5, pal[2]); R(inx - .5, by, .5, .5, '#fff3b0');
    } else {
      R(inx - 3, by - 4, 7, 4, pal[3]); R(inx - 3, by - 3, 7, 3, pal[0]); R(inx - 2, by, 5, 2, pal[0]); R(inx - 1, by + 2, 3, 1, pal[0]); R(inx, by + 3, 1, 1, pal[0]); R(inx - 3, by - 4, 7, 1, pal[3]); R(inx, by - 3, 1, 5, pal[2]); R(inx - 2, by - 1, 5, 1, pal[2]); R(inx - 3, by - 4, 7, .5, '#fff'); R(inx - 3, by - 3, .5, 3, W.shade(pal[0], .4)); R(inx, by - 3, .5, 5, '#fff3b0'); R(inx + 3, by - 3, .5, 3, W.shade(pal[0], -.35));
    }
  }
  if (P.prop === 'shieldUp' && hasShield) {
    const sx = -4; R(sx, hT + 1, 9, 5, pal[3]); R(sx + 1, hT + 3, 7, 5, pal[0]); R(sx + 2, hT + 7, 5, 2, pal[0]); R(sx + 3, hT + 9, 3, 1, pal[0]); R(sx + 4, hT + 2, 1, 8, pal[2]); R(sx + 1, hT + 5, 7, 1, pal[2]); R(sx, hT + 1, 9, .5, '#fff');
  } else if (P.prop === 'shieldUp') { R(-6, hT + 2, 12, 9, '#9aa4b0'); R(-5, hT + 3, 10, 7, '#c8d0da'); R(-1, hT + 4, 2, 5, '#8a5a2a'); R(-6, hT + 2, 12, .5, '#e8eef6'); }
  if (P.prop === 'food' && P.item) {
    const px = Math.round(hw / 2 + 0), py = mouthY - 1;
    if (dir > 0) W.drawMini(L, P.item, cx + px, fy + py, P.itemFrac == null ? 1 : P.itemFrac);
    else { L.save(); L.translate(cx - px, fy); L.scale(-1, 1); W.drawMini(L, P.item, 0, py, P.itemFrac == null ? 1 : P.itemFrac); L.restore(); }
  }
  if (P.umbrella) {
    const ux0 = bw / 2 + 1, top = hT - 9; R(ux0, top + 3, 1, sy - top - 1, '#5a4a3a'); const uc = P.umbrellaCol || '#e84a5f';
    R(-hw / 2 - 5, top + 2, hw + 14, 2, uc); R(-hw / 2 - 3, top, hw + 10, 2, uc); R(-hw / 2 - 1, top - 1, hw + 6, 1, uc); R(-hw / 2 + 1, top - 2, hw + 2, 1, uc);
    for (let i = -hw / 2 - 4; i < hw / 2 + 8; i += 4) R(i, top + 2, 1, 2, '#fff');
    R(-hw / 2 + 2, top, 3, 1, 'rgba(255,255,255,.55)'); R(-hw / 2 - 5, top + 3.5, hw + 14, .5, W.shade(uc, -.35)); R(ux0 - .5, top - 3, 2, 1.5, '#8a5a2a');
  }
  /* companions + floating tome */
  if (!o.lying) {
    if (has('tome')) {
      const bx = -Math.round(bw / 2 + 9), by = Math.round(bodyTop - 12 + Math.sin(t / 380) * 2), fl2 = Math.floor(t / 300) % 2;
      R(bx, by, 7, 5, pal[0] === '#8a7a5c' ? '#5a3a6a' : W.shade(pal[0], -.15)); R(bx, by, 7, .5, W.shade(pal[0], .3)); R(bx + 1, by + .5, 5, 4, '#f4ecd8'); R(bx + 3.5, by + .5, .5, 4, '#c9b890'); R(bx + 1, by + 1.5, 2, .5, '#b0a080'); R(bx + 4.5, by + 1.5, 1.5, .5, '#b0a080'); R(bx + 1, by + 2.5, 2, .5, '#b0a080'); R(bx + 4.5, by + 2.5, 1.5, .5, '#b0a080'); R(bx, by + 4.5, 7, .5, '#14101c');
      R(bx + 2 + fl2 * 2, by - 1.5 - fl2, .5, .5, '#9be0ff'); R(bx + 4 - fl2, by - 2.5, .5, .5, '#fff'); R(bx + 3, by - 1.5, .5, .5, '#9be0ff');
    }
    if (dna.hasCompanion) {
      const bx = -Math.round(bw / 2 + 9), by = Math.round(bodyTop - 3 + Math.sin(t / 330) * 2), ac = pal[2];
      if (dna.companion === 'orb') { M.globalAlpha = .35; ell(bx + 1.5, by + 1, 4, 4, ac); M.globalAlpha = 1; R(bx, by - 1, 3, 3, ac); R(bx - 1, by, 5, 1, ac); R(bx, by - 1, 1, 1, '#fff'); R(bx + 1.5, by + 1.5, 1.5, .5, W.shade(ac, -.3)); }
      else if (dna.companion === 'bat') { const f = Math.floor(t / 180) % 2; R(bx, by, 3, 2, '#3a2a50'); R(bx - 2, by - f, 2, 1, '#5a4a78'); R(bx + 3, by - f, 2, 1, '#5a4a78'); R(bx, by - 1, 1, 1, '#3a2a50'); R(bx + 2, by - 1, 1, 1, '#3a2a50'); R(bx, by, 1, 1, '#ff6a6a'); R(bx + 2, by, 1, 1, '#ff6a6a'); R(bx - 2, by - f, 2, .5, '#7a6a98'); }
      else if (dna.companion === 'slime') { R(bx - 1, by + 1, 5, 3, '#6be08f'); R(bx, by, 3, 1, '#6be08f'); R(bx, by + 1, 1, 1, '#14301c'); R(bx + 2, by + 1, 1, 1, '#14301c'); R(bx, by + 1, .5, .5, '#fff'); R(bx - 1, by + 3, 5, 1, '#3aa060'); R(bx, by, 1.5, .5, '#b8ffd0'); }
      else if (dna.companion === 'fairy') { const f = Math.floor(t / 110) % 2; M.globalAlpha = .3; ell(bx + 1, by + 1, 4, 4, '#fff6a0'); M.globalAlpha = 1; R(bx, by, 2, 3, '#ffe8f0'); R(bx, by - 1, 2, 1.5, '#ffd0b0'); R(bx - 2, by - f, 2, 2, '#c8f4ff'); R(bx + 2, by - f, 2, 2, '#c8f4ff'); R(bx, by - 1.5, 2, .5, '#ffd84a'); R(bx, by + 3, .5, .5, '#ffd84a'); }
      else { R(bx - 1, by, 4, 4, '#a07a52'); R(bx - 1, by - 1, 1, 1, '#a07a52'); R(bx + 2, by - 1, 1, 1, '#a07a52'); R(bx - .5, by + .5, 1, 1, '#fff'); R(bx + 1.5, by + .5, 1, 1, '#fff'); R(bx - .5, by + .5, .5, .5, DK); R(bx + 1.5, by + .5, .5, .5, DK); R(bx + .5, by + 2, 1, 1, '#e0a020'); R(bx - 1, by + 3, 4, 1, '#7a5a38'); R(bx, by + 1.5, 2, 1, '#d8c0a0'); }
    }
  }
  const by2 = Math.round(o.y + (P.bob || 0));
  anc = { headX: Math.round(o.x), headY: by2 + hT, mouthY: by2 + mouthY, top: by2 + hT - 6, hw, bodyTop: by2 + bodyTop };
  return anc;
}

/* ---------- Egg ---------- */
W.drawEgg = function (ctx, x, y, tint, crack, t, wobble, glow) {
  ctx.save(); ctx.scale(2, 2);
  const H = 26, A = 9, rows = [];
  for (let j = 0; j < H; j += .5) {
    const ny = (j - H * 0.58) / (H * 0.58), taper = j < H * 0.58 ? 0.78 + 0.22 * (j / (H * 0.58)) : 1;
    rows.push(A * Math.sqrt(Math.max(0, 1 - ny * ny)) * taper * 2);
  }
  const ox = Math.round(Math.sin(t / 60) * wobble), top = Math.round(y - H);
  if (glow) { ctx.globalAlpha = .25 + .15 * Math.sin(t / 150); W.disc(ctx, Math.round(x), Math.round(y - 13), 17, '#fff7a8'); ctx.globalAlpha = 1; }
  const dark = W.shade(tint, -.28), light = W.shade(tint, .4), mid = W.shade(tint, -.1), spot = W.hexMix(tint, '#8a5aff', .38), outl = W.shade(tint, -.62);
  rows.forEach((w, j) => {
    if (w <= 0) return; const x0 = Math.round((x - w / 2) * 2) / 2 + ox, yy = top + j * .5;
    ctx.fillStyle = outl; ctx.fillRect(x0 - .5, yy, w + 1, .5);
    ctx.fillStyle = tint; ctx.fillRect(x0, yy, w, .5);
    ctx.fillStyle = mid; ctx.fillRect(x0 + w * .55, yy, w * .45 - 1, .5);
    ctx.fillStyle = dark; ctx.fillRect(x0 + w - 2, yy, 2, .5);
    ctx.fillStyle = light; ctx.fillRect(x0 + 1, yy, Math.min(2, w / 3), .5);
  });
  [[-3, 8, 3, 2], [3, 12, 3, 3], [-5, 16, 3, 2], [1, 18, 4, 2], [-1, 5, 2, 1], [4, 6, 2, 1], [-4, 12, 1, 1], [5, 19, 2, 1]].forEach(s => { ctx.fillStyle = spot; ctx.fillRect(Math.round(x) + s[0] + ox, top + s[1], s[2], s[3]); ctx.fillStyle = W.shade(spot, .35); ctx.fillRect(Math.round(x) + s[0] + ox, top + s[1], s[2], .5); });
  ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x) - 5 + ox, top + 6, 1, 3); ctx.fillRect(Math.round(x) - 4 + ox, top + 4, 2, .5);
  if (crack > 0) {
    ctx.fillStyle = '#2a1f3a';
    const path = [[0, 6], [1, 7], [0, 8], [-1, 9], [0, 10], [1, 11], [2, 12], [1, 13], [0, 14], [-1, 15], [-2, 16], [-1, 17], [0, 18], [1, 19], [-3, 11], [-4, 12], [-3, 13], [4, 15], [5, 16], [4, 17], [3, 9], [4, 8], [-3, 4], [-2, 5]];
    const n = Math.min(path.length, Math.round(path.length * crack));
    for (let i = 0; i < n; i++) ctx.fillRect(Math.round(x) + path[i][0] + ox, top + path[i][1], 1, 1);
  }
  ctx.restore();
};

/* ---------- portraits (auto-framed so a head is never cut off) + weapon icons ---------- */
let _tmp = null;
W.portrait = function (canvas, dna, o, opt) {
  opt = opt || {};
  const [cw, ch] = W.fitBitmap(canvas);
  if (!_tmp) { const c = document.createElement('canvas'); c.width = 256; c.height = 228; _tmp = { c, x: c.getContext('2d', { willReadFrequently: true }) }; }
  const T = _tmp.x; T.setTransform(1, 0, 0, 1, 0, 0); T.clearRect(0, 0, 256, 228);
  W.drawWarrior(T, dna, Object.assign({ x: 64, y: 100, dir: 1, t: 600, noShadow: true }, o));
  const d = T.getImageData(0, 0, 256, 228).data; let mnx = 999, mny = 999, mxx = -1, mxy = -1;
  for (let y = 0; y < 228; y++) for (let x = 0; x < 256; x++) if (d[(y * 256 + x) * 4 + 3] > 20) { if (x < mnx) mnx = x; if (x > mxx) mxx = x; if (y < mny) mny = y; if (y > mxy) mxy = y; }
  if (mxx < 0) return;
  const bw = mxx - mnx + 1, bh = mxy - mny + 1, dpr = window.devicePixelRatio || 1, pad = (opt.pad == null ? 4 : opt.pad) * dpr;
  let s = Math.min((cw - pad * 2) / bw, (ch - pad * 2) / bh); if (s >= 2) s = Math.floor(s);
  const ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false; if (!opt.keep) ctx.clearRect(0, 0, cw, ch);
  const dw = bw * s, dh = bh * s, dx = Math.round((cw - dw) / 2), dy = Math.round(opt.align === 'bottom' ? ch - pad - dh : (ch - dh) / 2);
  ctx.drawImage(_tmp.c, mnx, mny, bw, bh, dx, dy, dw, dh);
};
W.weaponIcon = function (canvas, id) {
  const [cw, ch] = W.fitBitmap(canvas); const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, cw, ch);
  const k = Math.max(2, 2 * Math.floor(Math.min(cw, ch) / 44));
  const R = (x, y, w, h, c) => { if (!c || w <= 0 || h <= 0) return; ctx.fillStyle = c; ctx.fillRect(Math.round(x * 2) / 2 * k, Math.round(y * 2) / 2 * k, Math.max(.5, Math.round(w * 2) / 2) * k, Math.max(.5, Math.round(h * 2) / 2) * k); };
  const tools = mkTools(R), off = (cw / k - 24) / 2, offY = (ch / k - 24) / 2;
  ctx.save(); ctx.translate(off * k, offY * k);
  const bowLike = id === 'bow';
  W.paintWeapon(R, tools, id, 6, 21, bowLike ? 8 : 36, id === 'dagger' ? 18 : id === 'staff' ? 12 : id === 'spear' ? 9 : 12, 1, W.CLASS_NEUTRAL.p, 500, false);
  // little hand
  R(4.5, 20, 3, 3, '#e8b78d'); R(4.5, 20, 3, .5, '#fbe3cf'); R(4.5, 22.5, 3, .5, '#c9906a');
  ctx.restore();
};
;

/* ===================================== FILE: scene.js ===================================== */
/* Warrior — pixel-art worlds: six landscapes that each react to weather and time of day, plus particles.
   Scenes are drawn at 256x228 (twice the character grid). Static scenery is cached; animated bits are drawn per frame. */
'use strict';
W.PW = 256; W.PH = 228; W.SW = 128; W.SH = 114; W.GROUND_Y = 100;
const PW = 256, PH = 228, HZ = 136;
W.LANDSCAPES = [
  { id: 'meadow', name: 'Kingdom Meadow', icon: '🏰', desc: 'Castle, windmill and wildflowers.' },
  { id: 'forest', name: 'Whispering Forest', icon: '🌲', desc: 'Towering pines, mushrooms, fireflies.' },
  { id: 'desert', name: 'Sunstone Dunes', icon: '🏜️', desc: 'Dunes, cacti and ancient ruins.' },
  { id: 'beach', name: 'Seaside Cove', icon: '🏖️', desc: 'Waves, palms and a lighthouse.' },
  { id: 'tundra', name: 'Frostpeak Tundra', icon: '❄️', desc: 'Ice, igloo and northern lights.' },
  { id: 'volcano', name: 'Ember Peak', icon: '🌋', desc: 'Lava rivers and a smoking volcano.' }
];
W.landscapeFor = function (G) {
  if (G.landscape && G.landscape !== 'auto' && W.LANDSCAPES.some(l => l.id === G.landscape)) return G.landscape;
  const n = W.LANDSCAPES.length; return W.LANDSCAPES[((G.age || 0) + ((G.seed >>> 0) % 5)) % n].id;
};

/* ---------- sky ---------- */
const SKY = {
  clear: ['#3fb0ff', '#62c3ff', '#86d3ff', '#a8e2ff', '#d0f0ff'], hot: ['#2a9cf0', '#5cbcf8', '#ffe39a', '#ffd07a', '#ffbb62'],
  cloudy: ['#7992ae', '#8da3ba', '#a2b5c8', '#b7c6d6', '#cad6e2'], rain: ['#46536b', '#586680', '#6a788f', '#7c8aa0', '#8e9cae'],
  storm: ['#262140', '#322d4e', '#403a60', '#4f4872', '#5e5784'], snow: ['#a2b2c6', '#b4c2d3', '#c6d1df', '#d8e0ea', '#e9eef4'],
  fog: ['#a8b2ba', '#b5bec5', '#c2cad0', '#d0d6db', '#dde2e6'], night: ['#050920', '#0a1234', '#111b4a', '#1a2864', '#243a7e'],
  dusk: ['#2b2468', '#5a3a86', '#a34a8a', '#e0705a', '#ffb25a']
};
const SKY_TWEAK = { desert: ['#ffd9a0', .16], beach: ['#9fe8e0', .12], volcano: ['#8a3a2a', .38], forest: ['#a8e0a0', .08], tundra: ['#c8e0ff', .12], meadow: null };
function skyStops(E, id) {
  const kind = E.kind === 'clear' ? (E.hot ? 'hot' : 'clear') : E.kind;
  let s = (SKY[kind] || SKY.clear).slice();
  const tw = SKY_TWEAK[id]; if (tw && !E.night) s = s.map((c, i) => W.hexMix(c, tw[0], tw[1] * (i / 4 + .3)));
  if (E.night) s = s.map((c, i) => W.hexMix(c, SKY.night[i], E.kind === 'clear' ? 1 : .72));
  else if (E.dusk) s = s.map((c, i) => W.hexMix(c, SKY.dusk[i], E.kind === 'clear' ? .85 : .5));
  if (id === 'volcano') s = s.map((c, i) => W.hexMix(c, E.night ? '#4a1410' : '#7a2c1a', .18 + i * .1));
  return s;
}
function makeT(E, hz) {
  return (hex, depth = 0) => {
    let c = hex;
    if (E.night) c = W.hexMix(c, '#0a1038', E.kind === 'clear' ? .5 : .42);
    else if (E.dusk) c = W.hexMix(c, '#c0507a', .24);
    if (E.wet) c = W.hexMix(c, '#34425e', .2);
    if (E.kind === 'fog') c = W.hexMix(c, '#cfd6db', .2 + depth * .35);
    if (depth > 0) c = W.hexMix(c, hz, Math.min(.7, depth * .5));
    return c;
  };
}
const fr = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function disc(c, cx, cy, r, col) { c.fillStyle = col; for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy + r * .45)); c.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2 + 1, 1); } }
function ellipse(c, cx, cy, rx, ry, col) { c.fillStyle = col; for (let dy = -ry; dy <= ry; dy++) { const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry)))); c.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2 + 1, 1); } }
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

/* ---------- reusable scenery pieces ---------- */
function ridge(c, T, y0, amp, seed, col, depth, o = {}) {
  const hs = [];
  for (let x = 0; x < PW; x++) {
    let h;
    if (o.peaky) h = amp * (.25 + .75 * Math.pow(1 - Math.abs(Math.sin(x * .017 + seed)), 1.4)) * (.8 + .2 * Math.sin(x * .09 + seed * 2));
    else h = amp * (.55 + .25 * Math.sin(x * .021 + seed) + .15 * Math.sin(x * .057 + seed * 2.1) + .08 * Math.sin(x * .13 + seed * 3.3));
    h += (o.rough ? 1.4 * Math.sin(x * .5 + seed) + .8 * Math.sin(x * 1.1) : 0);
    hs.push(Math.round(h));
  }
  const base = T(col, depth), lit = T(W.shade(col, .2), depth), dk = T(W.shade(col, -.22), depth);
  for (let x = 0; x < PW; x++) {
    const h = hs[x], d = h - (hs[x - 1] != null ? hs[x - 1] : h), top = y0 - h;
    fr(c, x, top, 1, h + (o.down || 16), base);
    if (d > 0) { fr(c, x, top, 1, 2, lit); fr(c, x, top + 2, 1, 1, lit); } else if (d < 0) { fr(c, x, top, 1, 3, dk); }
    if (h > 8 && x % 3 === 0) fr(c, x, top + 6 + (x % 9), 1, 2, dk);
    if (o.snow) { const th = amp * (o.snowLine || .58); if (h > th) { const s = Math.min(14, Math.round((h - th) * .9) + 2); fr(c, x, top, 1, s, T('#f6faff', depth)); if (d >= 0) fr(c, x, top, 1, Math.min(2, s), '#ffffff'); else fr(c, x, top + s - 1, 1, 1, T('#c8d8ee', depth)); } }
  }
  return hs;
}
function pine(c, T, x, yb, h, w, snow, depth = 0, lush = 1) {
  const n = Math.max(3, Math.round(h / 11)), th = h / n * 1.45;
  const cA = T(W.hexMix('#2f8a4a', '#1f6a3a', 1 - lush), depth), cB = T('#256e3c', depth), cC = T('#1a5230', depth), cH = T('#58b062', depth);
  fr(c, x - 1, yb - 6, 3, 6, T('#5a3a1e', depth)); fr(c, x + 1, yb - 6, 1, 6, T('#3e2812', depth));
  for (let i = 0; i < n; i++) {
    const topY = yb - 5 - h + i * (h / n) * .8, hw0 = w / 2 * (.42 + .58 * (i + 1) / n);
    for (let j = 0; j < th; j++) {
      const f = (j + 1) / th, hw = Math.max(1, hw0 * f) + (j % 2 && f > .3 ? .5 : 0), y = topY + j;
      fr(c, x - hw, y, hw * 2, 1, cA); fr(c, x + hw * .15, y, hw * .85, 1, cB); fr(c, x + hw * .55, y, hw * .45, 1, cC);
      if (j % 3 === 1) fr(c, x - hw + 1, y, 2, 1, cH);
      if (snow && (f < .38 || (j === Math.floor(th) - 1))) fr(c, x - hw * (f < .38 ? .9 : 1), y, hw * (f < .38 ? 1.8 : 2), 1, f < .2 ? '#ffffff' : T('#e6f0fb', depth));
    }
    for (let k = 0; k < 4; k++) fr(c, x - hw0 * .6 + k * hw0 * .35, topY + th * .7, 1, 1, cC);
  }
}
function oak(c, T, x, yb, s, snow, leaf, depth = 0, rnd = Math.random) {
  fr(c, x - 2 * s, yb - 14 * s, 4 * s, 14 * s, T('#6a4424', depth)); fr(c, x + s, yb - 14 * s, 1.5 * s, 14 * s, T('#4a2e14', depth)); fr(c, x - 2 * s, yb - 14 * s, 1, 14 * s, T('#8a6038', depth));
  fr(c, x - 4 * s, yb - 1, 8 * s, 2, T('#5a3a1e', depth));
  const lc = T(leaf, depth), lH = T(W.shade(leaf, .28), depth), lD = T(W.shade(leaf, -.28), depth), lDD = T(W.shade(leaf, -.45), depth);
  const blobs = [[0, -26, 12], [-9, -20, 9], [9, -20, 9], [-5, -30, 8], [6, -29, 8], [0, -18, 10], [-12, -14, 6], [12, -14, 6]];
  blobs.forEach(b => disc(c, x + b[0] * s, yb + b[1] * s, b[2] * s, lD));
  blobs.forEach(b => disc(c, x + (b[0] - .6) * s, yb + (b[1] - .8) * s, b[2] * s * .88, lc));
  blobs.slice(0, 6).forEach(b => disc(c, x + (b[0] - 2) * s, yb + (b[1] - 3) * s, b[2] * s * .45, lH));
  for (let i = 0; i < 24; i++) { const a = rnd() * 6.28, r = rnd() * 12 * s; fr(c, x + Math.cos(a) * r, yb - 24 * s + Math.sin(a) * r * .9, 2, 1, rnd() < .5 ? lDD : lH); }
  if (snow) blobs.slice(0, 5).forEach(b => { ellipse(c, x + b[0] * s, yb + (b[1] - b[2] * .6) * s, b[2] * s * .7, 2, '#f4f8fd'); });
}
function rock(c, T, x, yb, w, h, col, snow, depth = 0) {
  const base = T(col, depth), lit = T(W.shade(col, .25), depth), dk = T(W.shade(col, -.3), depth);
  for (let j = 0; j < h; j++) { const f = (j + 1) / h, ww = w * (.55 + .45 * Math.sqrt(f)), x0 = x - ww / 2 + Math.sin(j * 1.3) * .8; fr(c, x0, yb - h + j, ww, 1, base); fr(c, x0, yb - h + j, Math.max(1, ww * .25), 1, lit); fr(c, x0 + ww * .7, yb - h + j, ww * .3, 1, dk); }
  fr(c, x - w * .1, yb - h * .5, 1, h * .3, dk); fr(c, x - w * .1 + 1, yb - h * .3, 2, 1, dk);
  if (snow) { fr(c, x - w * .3, yb - h, w * .6, 2, '#f6faff'); fr(c, x - w * .4, yb - h + 2, w * .8, 1, '#e0ebf8'); }
}
function bush(c, T, x, yb, w, col, depth = 0, flowers) {
  const b = T(col, depth), l = T(W.shade(col, .25), depth), d = T(W.shade(col, -.3), depth);
  for (let i = 0; i < 4; i++) disc(c, x - w / 2 + i * w / 3, yb - 4 - (i % 2) * 2, 5 + (i % 2), d);
  for (let i = 0; i < 4; i++) disc(c, x - w / 2 + i * w / 3 - .5, yb - 5 - (i % 2) * 2, 4 + (i % 2), b);
  for (let i = 0; i < 4; i++) fr(c, x - w / 2 + i * w / 3 - 2, yb - 8 - (i % 2) * 2, 2, 1, l);
  if (flowers) for (let i = 0; i < 5; i++) fr(c, x - w / 2 + 2 + i * w / 5, yb - 5 - (i * 3) % 5, 1.5, 1.5, flowers[i % flowers.length]);
}
function blades(c, T, rnd, y0, y1, n, cols, depth = 0) {
  for (let i = 0; i < n; i++) { const x = rnd() * PW, y = y0 + rnd() * (y1 - y0), h = 2 + Math.floor(rnd() * 3); fr(c, x, y - h, 1, h, T(cols[Math.floor(rnd() * cols.length)], depth)); if (rnd() < .4) fr(c, x + 1, y - h + 1, 1, h - 1, T(cols[0], depth)); }
}
function stipple(c, T, rnd, y0, y1, n, col, depth = 0, size = 1) { for (let i = 0; i < n; i++) fr(c, rnd() * PW, y0 + rnd() * (y1 - y0), size + (rnd() < .3 ? 1 : 0), size, T(col, depth)); }
function groundBands(c, T, y0, cols, rnd) {
  const n = cols.length, h = PH - y0;
  for (let i = 0; i < n; i++) {
    const ya = y0 + Math.floor(h * i / n), yb = y0 + Math.floor(h * (i + 1) / n); fr(c, 0, ya, PW, yb - ya, T(cols[i]));
    if (i < n - 1) { for (let x = 0; x < PW; x += 2) { fr(c, x + (i % 2), yb - 1, 1, 1, T(cols[i + 1])); fr(c, x + ((i + 1) % 2), yb - 2, 1, 1, T(cols[i + 1])); if (rnd() < .5) fr(c, x, yb - 3, 1, 1, T(cols[i + 1])); } }
  }
}
function pathBand(c, T, rnd, cols, o = {}) {
  const y0 = o.y0 || 178, y1 = o.y1 || 214;
  for (let x = 0; x < PW; x++) {
    const ty = Math.round(y0 + Math.sin(x * .045) * 2.2 + Math.sin(x * .13) * 1.2), by = Math.round(y1 + Math.sin(x * .05 + 1) * 2 + Math.sin(x * .17) * 1);
    fr(c, x, ty, 1, by - ty, T(cols[0])); fr(c, x, ty, 1, 2, T(W.shade(cols[0], .2))); fr(c, x, ty + 2, 1, 1, T(W.shade(cols[0], .1))); fr(c, x, by - 3, 1, 3, T(cols[1])); fr(c, x, by - 1, 1, 1, T(cols[2] || cols[1]));
  }
  for (let i = 0; i < 46; i++) { const x = rnd() * PW, y = y0 + 6 + rnd() * (y1 - y0 - 10), w = 1 + Math.floor(rnd() * 3); fr(c, x, y, w, 1, T(cols[1])); if (rnd() < .5) fr(c, x, y - 1, 1, 1, T(W.shade(cols[0], .25))); }
  if (o.rocks) for (let i = 0; i < 9; i++) { const x = rnd() * PW; fr(c, x, y0 - 1 + Math.sin(x * .045) * 2, 3, 2, T(o.rocks)); }
}
function castle(c, T, E, x, yb, lit) {
  const st = T('#9096b8'), sD = T('#6a7298'), sL = T('#b4bad6'), sDD = T('#565e84'), ro = T('#b8403a'), roD = T('#8a2a2a'), roL = T('#e0645a');
  const tower = (tx, tw, th, rh) => {
    fr(c, tx, yb - th, tw, th, st); fr(c, tx, yb - th, 2, th, sL); fr(c, tx + tw - 3, yb - th, 3, th, sD);
    for (let j = 4; j < th; j += 5) { fr(c, tx, yb - th + j, tw, 1, sD); for (let k = (j / 5 | 0) % 2 * 3; k < tw; k += 6) fr(c, tx + k, yb - th + j - 4, 1, 4, sD); }
    for (let k = 0; k < tw; k += 4) fr(c, tx + k, yb - th - 3, 3, 3, st); fr(c, tx - 1, yb - th, tw + 2, 2, sL);
    for (let j = 0; j < rh; j++) { const w = tw + 3 - j * (tw + 3) / rh; fr(c, tx - 1.5 + (tw + 3 - w) / 2, yb - th - 3 - j, w, 1, j % 4 === 3 ? roD : ro); fr(c, tx - 1.5 + (tw + 3 - w) / 2, yb - th - 3 - j, 1, 1, roL); }
    fr(c, tx + tw / 2, yb - th - 3 - rh - 6, 1, 7, '#4a3a2a');
  };
  fr(c, x + 14, yb - 24, 54, 24, st); fr(c, x + 14, yb - 24, 54, 2, sL); fr(c, x + 14, yb - 3, 54, 3, sD);
  for (let j = 5; j < 24; j += 5) { fr(c, x + 14, yb - 24 + j, 54, 1, sD); for (let k = (j / 5 | 0) % 2 * 4; k < 54; k += 8) fr(c, x + 14 + k, yb - 24 + j - 4, 1, 4, sD); }
  for (let k = 0; k < 54; k += 8) fr(c, x + 14 + k, yb - 28, 5, 4, st);
  tower(x, 16, 40, 14); tower(x + 64, 16, 40, 14); tower(x + 26, 28, 50, 20);
  const win = (wx, wy, w, h) => { fr(c, wx, wy, w, h, lit ? '#ffd46a' : T('#2a3050')); fr(c, wx, wy, w, 1, sDD); fr(c, wx, wy, 1, h, sDD); if (lit) fr(c, wx + 1, wy + 1, w - 2, 1, '#fff2b0'); };
  win(x + 5, yb - 30, 5, 8); win(x + 69, yb - 30, 5, 8); win(x + 37, yb - 40, 5, 10); win(x + 46, yb - 40, 5, 10); win(x + 41, yb - 22, 6, 9);
  fr(c, x + 35, yb - 15, 12, 15, T('#4a3220')); ellipse(c, x + 41, yb - 15, 6, 4, T('#4a3220')); fr(c, x + 36, yb - 12, 10, 12, T('#2a1c10')); for (let j = 0; j < 12; j += 3) fr(c, x + 36, yb - 12 + j, 10, 1, T('#3a2818'));
}
function drawWindmillBody(c, T, E, x, yb, lit) {
  const w0 = 18, h = 46;
  for (let j = 0; j < h; j++) { const w = w0 - j * .22, xx = x - w / 2; fr(c, xx, yb - h + j, w, 1, T('#d8c9a6')); fr(c, xx, yb - h + j, 3, 1, T('#efe3c4')); fr(c, xx + w - 4, yb - h + j, 4, 1, T('#a89870')); if (j % 6 === 5) fr(c, xx, yb - h + j, w, 1, T('#b8a880')); }
  for (let j = 0; j < 10; j++) { const w = 22 - j * 2.2; fr(c, x - w / 2, yb - h - 8 + j, w, 1, j > 5 ? T('#8a3a2a') : T('#a8483a')); if (j) fr(c, x - w / 2, yb - h - 8 + j, 2, 1, T('#d8685a')); }
  fr(c, x - 3, yb - 14, 7, 14, T('#6a4424')); ellipse(c, x, yb - 14, 3, 3, T('#6a4424'));
  fr(c, x - 3, yb - 32, 6, 8, lit ? '#ffd46a' : T('#3a3a5a')); fr(c, x - 3, yb - 32, 6, 1, T('#7a5a30'));
  fr(c, x - 2, yb - h + 6, 4, 4, T('#6a4424'));
}
function windmillBlades(c, x, y, t, col, wet) {
  const ang = t / (wet ? 700 : 1300);
  for (let k = 0; k < 4; k++) {
    const a = ang + k * Math.PI / 2, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
    for (let s = 3; s < 28; s += .7) { const px = x + ux * s, py = y + uy * s; fr(c, px, py, 1.5, 1.5, '#7a5a30'); }
    for (let s = 7; s < 27; s += 1) for (let w = 0; w < 6; w++) { const px = x + ux * s + vx * (w + 1), py = y + uy * s + vy * (w + 1); fr(c, px, py, 1.4, 1.4, w === 5 ? '#e8dcc0' : col); }
  }
  disc(c, x, y, 2, '#4a3220');
}
function cactus(c, T, x, yb, h, snow, flower) {
  const g = T('#4a9a4a'), gl = T('#74c26a'), gd = T('#2f7438');
  const col = (cx, y0, hh, w) => { fr(c, cx - w / 2, y0, w, hh, g); fr(c, cx - w / 2, y0, 2, hh, gl); fr(c, cx + w / 2 - 3, y0, 3, hh, gd); for (let j = 3; j < hh; j += 4) { fr(c, cx - w / 2 - 1, y0 + j, 1, 1, '#e8e4c0'); fr(c, cx + w / 2, y0 + j + 1, 1, 1, '#e8e4c0'); } fr(c, cx - w / 2 + 1, y0 - 1, w - 2, 1, g); };
  col(x, yb - h, h, 8);
  fr(c, x - 12, yb - h * .55, 10, 5, g); fr(c, x - 12, yb - h * .55, 10, 1, gl); col(x - 12, yb - h * .55 - h * .3, h * .3 + 5, 6);
  fr(c, x + 5, yb - h * .4, 10, 5, g); fr(c, x + 5, yb - h * .4, 10, 1, gl); col(x + 12, yb - h * .4 - h * .28, h * .28 + 5, 6);
  if (flower) { fr(c, x - 2, yb - h - 3, 4, 3, '#ff6a9a'); fr(c, x - 1, yb - h - 4, 2, 1, '#ffb0c8'); }
  if (snow) { fr(c, x - 4, yb - h - 1, 8, 2, '#f6faff'); fr(c, x - 15, yb - h * .85 - 1, 6, 2, '#f6faff'); fr(c, x + 9, yb - h * .68 - 1, 6, 2, '#f6faff'); }
}
function dunes(c, T, y0, amp, seed, cols, depth, rnd) {
  for (let x = 0; x < PW; x++) {
    const h = Math.round(amp * (.5 + .3 * Math.sin(x * .018 + seed) + .2 * Math.sin(x * .05 + seed * 1.7))), top = y0 - h, nxt = Math.round(amp * (.5 + .3 * Math.sin((x + 1) * .018 + seed) + .2 * Math.sin((x + 1) * .05 + seed * 1.7)));
    fr(c, x, top, 1, h + 18, T(cols[0], depth)); fr(c, x, top, 1, 2, T(cols[1], depth));
    if (nxt < h) { fr(c, x, top + 2, 1, 6, T(cols[2], depth)); } else if (nxt - h > 0) fr(c, x, top, 1, 3, T(cols[1], depth));
    if (x % 4 === 0) fr(c, x, top + 8 + (x * 7) % 12, 2, 1, T(cols[2], depth));
  }
}
function palmTrunk(c, T, x, yb, h, lean) {
  for (let j = 0; j < h; j++) { const px = x + lean * Math.pow(j / h, 1.6) * h * .5; fr(c, px - 2, yb - j, 4, 1, j % 4 < 2 ? T('#8a5a30') : T('#6e4624')); fr(c, px - 2, yb - j, 1, 1, T('#b07a44')); fr(c, px + 1, yb - j, 1, 1, T('#4a2e14')); }
  return [x + lean * h * .5, yb - h];
}
function pagoda() { }
function crystal(c, T, x, yb, h, col) { const b = T(col), l = T(W.shade(col, .4)), d = T(W.shade(col, -.35)); for (let j = 0; j < h; j++) { const w = Math.max(1, (4 - Math.abs(j - h * .6) * 4 / h * 1.2)); fr(c, x - w / 2, yb - j, w + 1, 1, b); fr(c, x - w / 2, yb - j, 1, 1, l); fr(c, x + w / 2, yb - j, 1, 1, d); } }
function igloo(c, T, E, x, yb, lit) {
  const sn = T('#f4f8fd'), sd = T('#c4d4e8'), sdd = T('#9cb4d0');
  for (let j = 0; j < 22; j++) { const w = Math.sqrt(Math.max(0, 22 * 22 - (22 - j) * (22 - j))) * 1.5; fr(c, x - w, yb - 22 + j, w * 2, 1, sn); fr(c, x + w * .35, yb - 22 + j, w * .65, 1, sd); if (j % 5 === 4) fr(c, x - w, yb - 22 + j, w * 2, 1, sd); }
  for (let j = 0; j < 22; j += 5) for (let k = -30; k < 30; k += 8) { const w = Math.sqrt(Math.max(0, 22 * 22 - (22 - j) * (22 - j))) * 1.5; if (Math.abs(k + (j % 10 ? 4 : 0)) < w - 2) fr(c, x + k + (j % 10 ? 4 : 0), yb - 22 + j, 1, 5, sdd); }
  fr(c, x - 8, yb - 12, 16, 12, sd); ellipse(c, x, yb - 12, 8, 6, sd); fr(c, x - 6, yb - 11, 12, 11, lit ? '#ffcf70' : '#26304a'); ellipse(c, x, yb - 11, 6, 5, lit ? '#ffcf70' : '#26304a'); if (lit) { fr(c, x - 3, yb - 10, 6, 6, '#fff0b0'); }
  fr(c, x - 8, yb - 1, 16, 1, sdd);
}
function cabin(c, T, E, x, yb, lit) {
  const lg = T('#8a5a30'), lgl = T('#b07a44'), lgd = T('#5a3a1e');
  fr(c, x, yb - 24, 40, 24, lg); for (let j = 0; j < 24; j += 4) { fr(c, x, yb - 24 + j, 40, 1, lgl); fr(c, x, yb - 24 + j + 3, 40, 1, lgd); } for (let j = 0; j < 24; j += 4) { fr(c, x - 1, yb - 24 + j, 3, 4, lgd); fr(c, x + 38, yb - 24 + j, 3, 4, lgd); }
  for (let j = 0; j < 14; j++) { const w = 48 - j * 3.2; fr(c, x + 20 - w / 2, yb - 24 - j, w, 1, j % 3 === 2 ? T('#5a3a28') : T('#6e4632')); fr(c, x + 20 - w / 2, yb - 24 - j, w, 1, '#f6faff'); if (j < 4) fr(c, x + 20 - w / 2, yb - 24 - j, w, 3, '#f6faff'); }
  fr(c, x + 26, yb - 44, 8, 14, T('#6a6a7a')); fr(c, x + 26, yb - 44, 8, 2, '#f6faff'); fr(c, x + 26, yb - 44, 2, 14, T('#8a8a9a'));
  fr(c, x + 6, yb - 20, 10, 10, lit ? '#ffcf70' : T('#26304a')); fr(c, x + 6, yb - 20, 10, 1, lgd); fr(c, x + 6, yb - 15, 10, 1, lgd); fr(c, x + 10, yb - 20, 1, 10, lgd); if (lit) fr(c, x + 7, yb - 19, 3, 3, '#fff2b0');
  fr(c, x + 24, yb - 18, 10, 18, T('#4a2e14')); fr(c, x + 24, yb - 18, 10, 1, lgd); fr(c, x + 31, yb - 9, 1, 2, '#e0b84a');
}
function lighthouse(c, T, E, x, yb, lit) {
  for (let j = 0; j < 64; j++) { const w = 16 - j * .13, xx = x - w / 2, band = Math.floor(j / 8) % 2; fr(c, xx, yb - j, w, 1, band ? T('#c43c36') : T('#f2f0ea')); fr(c, xx, yb - j, 2, 1, band ? T('#e86a5e') : '#ffffff'); fr(c, xx + w - 3, yb - j, 3, 1, band ? T('#8a2622') : T('#b8b4a8')); }
  fr(c, x - 11, yb - 66, 22, 3, T('#3a3a4a')); fr(c, x - 11, yb - 66, 22, 1, T('#6a6a7a'));
  for (let k = -10; k <= 10; k += 4) fr(c, x + k, yb - 70, 1, 4, T('#3a3a4a')); fr(c, x - 10, yb - 70, 21, 1, T('#3a3a4a'));
  fr(c, x - 7, yb - 80, 14, 10, lit ? '#fff4a0' : T('#9ec8d8')); fr(c, x - 7, yb - 80, 14, 1, T('#3a3a4a')); fr(c, x - 1, yb - 80, 2, 10, T('#3a3a4a'));
  for (let j = 0; j < 8; j++) { const w = 18 - j * 2.2; fr(c, x - w / 2, yb - 88 + j, w, 1, j > 5 ? T('#a02a28') : T('#c43c36')); } fr(c, x - 1, yb - 92, 2, 5, T('#3a3a4a'));
  fr(c, x - 3, yb - 14, 6, 14, T('#3a2a22')); fr(c, x - 3, yb - 14, 6, 1, T('#5a4a42')); fr(c, x - 3, yb - 46, 6, 6, lit ? '#ffd46a' : T('#3a4a6a'));
}
function volcanoCone(c, T, E, cx, yb, h, wBase) {
  const base = T('#4a3a40', .25), lit = T('#6a525a', .25), dk = T('#2e2428', .25);
  for (let j = 0; j < h; j++) { const f = j / h, w = 16 + (wBase - 16) * Math.pow(f, .85), y = yb - h + j; fr(c, cx - w / 2, y, w, 1, base); fr(c, cx - w / 2, y, w * .3, 1, lit); fr(c, cx + w * .12, y, w * .38, 1, dk); if (j % 7 === 3) { fr(c, cx - w * .3, y, w * .15, 1, dk); fr(c, cx + w * .05, y, w * .2, 1, lit); } }
  fr(c, cx - 10, yb - h - 1, 20, 4, T('#2a2024', .2));
}

/* ---------- landscape builders (static layer) ---------- */
const B = {};
const gcols = (E, normal, dry, cold, snow) => E.snow ? snow : E.hot ? dry : E.cold ? cold : normal;
const pk = (E, n, d, c, s) => E.snow ? s : E.hot ? d : E.cold ? c : n;
const SNOW_G = ['#f2f7fc', '#e4edf7', '#d3e0ef', '#bfd0e4'];
B.meadow = function (c, E, T, rnd, P) {
  const snow = E.snow, lit = E.night;
  ridge(c, T, HZ + 2, 66, 1.2, '#8aa4cc', .6, { peaky: true, snow: snow || E.cold, snowLine: .55 });
  ridge(c, T, HZ + 6, 44, 4.4, '#6f95c4', .42, { rough: true, snow, snowLine: .7 });
  for (let i = 0; i < 40; i++) pine(c, T, 4 + i * 6.6 + rnd() * 3, HZ + 6, 10 + rnd() * 8, 8, snow, .5);
  ridge(c, T, HZ + 10, 20, 2.2, pk(E, '#4f9a54', '#9aa24a', '#4a8a72', '#dbe6f2'), .25);
  /* hill with castle */
  ellipse(c, 70, HZ + 12, 74, 15, T(pk(E, '#58b058', '#a4ae4c', '#4f967e', '#e4edf7'), .12)); ellipse(c, 66, HZ + 9, 60, 7, T(W.shade(pk(E, '#58b058', '#a4ae4c', '#4f967e', '#e4edf7'), .12), .1));
  castle(c, T, E, 30, HZ + 10, lit); P.castle = { x: 30 + 33, y: HZ + 10 - 52 - 28 };
  if (snow) { fr(c, 46, HZ - 26, 28, 3, '#f6faff'); }
  /* windmill on far right hill */
  ellipse(c, 196, HZ + 15, 50, 11, T(pk(E, '#5eb85a', '#a8b24e', '#52987e', '#e4edf7'), .1));
  drawWindmillBody(c, T, E, 196, HZ + 14, lit); P.mill = { x: 196, y: HZ + 14 - 46 + 2 };
  groundBands(c, T, HZ + 14, gcols(E, ['#6ec762', '#5cb554', '#4aa043', '#3a8a38'], ['#b8c25a', '#a2ae48', '#8f9b3a', '#7a8630'], ['#6da08a', '#5a8c78', '#4a7a68', '#3b6858'], SNOW_G), rnd);
  /* fence */
  for (let i = 0; i < 9; i++) { const fx = 104 + i * 9; fr(c, fx, HZ + 14, 2, 10, T('#8a6a40')); fr(c, fx, HZ + 14, 1, 10, T('#b08a58')); if (snow) fr(c, fx - .5, HZ + 13, 3, 2, '#f6faff'); }
  fr(c, 104, HZ + 17, 74, 1, T('#7a5a34')); fr(c, 104, HZ + 21, 74, 1, T('#7a5a34'));
  blades(c, T, rnd, HZ + 30, 225, E.snow ? 0 : 220, ['#3a8a38', '#5cb554', '#8ad870']);
  if (!E.snow) { for (let i = 0; i < 46; i++) { const fx = rnd() * PW, fy = HZ + 22 + rnd() * 70, cc = ['#ff6a8a', '#ffe45e', '#ffffff', '#c28bff', '#ff9a5a'][i % 5]; fr(c, fx, fy, 2, 2, T(cc)); fr(c, fx, fy - 1, 1, 1, T(W.shade(cc, .3))); fr(c, fx, fy + 2, 1, 2, T('#3a8a38')); } }
  else stipple(c, T, rnd, HZ + 26, 225, 70, '#ffffff', 0, 1);
  pathBand(c, T, rnd, E.snow ? ['#dce6f1', '#c0d0e2', '#aabcd2'] : ['#d4b27a', '#b8955c', '#9c7a46'], { rocks: E.snow ? '#9fb0c4' : '#9a9aa8' });
  pine(c, T, 14, 168, 34, 22, snow, 0); pine(c, T, 32, 152, 26, 18, snow, .15); oak(c, T, 232, 176, 1.15, snow, E.hot ? '#a0a838' : E.cold ? '#4a8a70' : '#3fa84a', 0, rnd);
  oak(c, T, 210, 150, .7, snow, E.hot ? '#a0a838' : '#3fa84a', .2, rnd);
  rock(c, T, 80, 228, 18, 10, '#8a8a9a', snow); rock(c, T, 242, 226, 22, 12, '#8a8a9a', snow);
  bush(c, T, 18, 226, 34, E.hot ? '#9aa23a' : '#3a9a48', 0, snow ? null : ['#ff6a8a', '#ffe45e']);
  fr(c, 44, 196, 3, 14, T('#7a5a34')); fr(c, 38, 196, 16, 6, T('#a8803e')); fr(c, 38, 196, 16, 1, T('#d0a860')); fr(c, 39, 201, 14, 1, T('#7a5a34')); if (snow) fr(c, 38, 195, 16, 2, '#f6faff');
};
B.forest = function (c, E, T, rnd, P) {
  const snow = E.snow, lit = E.night;
  ridge(c, T, HZ + 4, 52, 2.4, '#6a8ab0', .65, { peaky: true, snow: snow || E.cold, snowLine: .6 });
  for (let i = 0; i < 60; i++) pine(c, T, rnd() * PW, HZ + 8, 18 + rnd() * 16, 12, snow, .55, .8);
  for (let i = 0; i < 40; i++) pine(c, T, rnd() * PW, HZ + 14, 24 + rnd() * 18, 16, snow, .38, .85);
  groundBands(c, T, HZ + 14, gcols(E, ['#47813f', '#3d7236', '#33622e', '#2a5226'], ['#7e8a3c', '#6e7a34', '#5e6a2c', '#4e5a26'], ['#3e7a62', '#34685a', '#2c5a4c', '#244a40'], SNOW_G), rnd);
  for (let i = 0; i < 18; i++) pine(c, T, 8 + i * 14 + rnd() * 6, HZ + 30 + (i % 3) * 5, 34 + rnd() * 14, 24, snow, .2, .9);
  /* god rays are animated; mossy ground */
  stipple(c, T, rnd, HZ + 30, 225, 120, '#2a5226', 0, 1); stipple(c, T, rnd, HZ + 30, 225, 80, '#5aa04a', 0, 1);
  blades(c, T, rnd, HZ + 34, 225, snow ? 0 : 160, ['#2f6a2c', '#4a9a3e', '#7ac060']);
  pathBand(c, T, rnd, snow ? ['#dfe8f3', '#c4d3e5', '#aabcd2'] : ['#8a6a3a', '#6e5230', '#58401f'], { rocks: '#5a5a66' });
  if (!snow) for (let i = 0; i < 60; i++) fr(c, rnd() * PW, 178 + rnd() * 36, 2, 1, T(['#c8782a', '#a8582a', '#d8a030'][i % 3]));
  /* giant trunks framing the scene */
  const trunk = (x, w) => { for (let j = 0; j < 228; j++) { const ww = w + Math.sin(j * .09 + x) * 1.5; fr(c, x - ww / 2, j, ww, 1, T('#5a3c22')); fr(c, x - ww / 2, j, 3, 1, T('#7a5530')); fr(c, x + ww / 2 - 5, j, 5, 1, T('#3a2412')); if (j % 7 === 3) fr(c, x - ww / 2 + 5, j, 2, 4, T('#3a2412')); if (j % 11 === 5) fr(c, x - ww / 2 + 2, j, 1, 5, T('#8a6a40')); } for (let k = -2; k <= 2; k++) { fr(c, x + k * w * .4 - 4, 218, 9, 10, T('#4a3018')); } };
  trunk(-3, 30); trunk(PW + 2, 26);
  for (let i = 0; i < 9; i++) { ellipse(c, 10 + i * 30, 0, 22, 12 + (i % 3) * 3, T('#1f5a2e')); ellipse(c, 14 + i * 30, 0, 14, 8 + (i % 2) * 3, T('#2f7a3e')); }
  if (snow) for (let i = 0; i < 9; i++) ellipse(c, 10 + i * 30, 1, 20, 3, '#f0f6fc');
  /* mushrooms */
  P.mush = [];
  [[40, 205, 1.3], [200, 212, 1.1], [222, 200, 1.5], [18, 216, 1], [138, 222, 1]].forEach(m => {
    const [x, y, s] = m; P.mush.push([x, y - 5 * s]); fr(c, x - 1.5 * s, y - 5 * s, 3 * s, 6 * s, T('#e8dcc0')); fr(c, x + .5 * s, y - 5 * s, 1.5 * s, 6 * s, T('#b8a888'));
    ellipse(c, x, y - 7 * s, 6 * s, 4 * s, T(snow ? '#e0e8f0' : '#d8403a')); ellipse(c, x - s, y - 8 * s, 4 * s, 2 * s, T(snow ? '#ffffff' : '#ee6a5a')); [[-3, -8], [2, -9], [3, -6], [-1, -10]].forEach(d => fr(c, x + d[0] * s, y + d[1] * s, 1.5 * s, 1.5 * s, T('#fff4e8')));
  });
  rock(c, T, 88, 224, 30, 14, '#6a6a78', snow); rock(c, T, 160, 228, 18, 10, '#7a7a88', snow);
  fr(c, 100, 214, 36, 9, T('#6a4424')); ellipse(c, 118, 214, 18, 3, T('#8a6038')); ellipse(c, 118, 214, 14, 2, T('#b88850')); fr(c, 104, 214, 28, 1, T('#8a5a30')); if (snow) ellipse(c, 118, 212, 18, 2, '#f6faff');
  for (let i = 0; i < 12; i++) { const fx = rnd() * PW, fy = 192 + rnd() * 30; fr(c, fx, fy, 3, 5, T('#3a7a3a')); fr(c, fx + 1, fy - 3, 1, 3, T('#4a9a48')); fr(c, fx - 2, fy - 1, 2, 1, T('#4a9a48')); }
};
B.desert = function (c, E, T, rnd, P) {
  const snow = E.snow;
  /* distant mesas + pyramids */
  ridge(c, T, HZ + 6, 34, 3.1, '#c88a58', .55, { rough: true });
  for (let i = 0; i < 3; i++) { const px = 40 + i * 90, ph = 26 + (i % 2) * 8; for (let j = 0; j < ph; j++) { const w = j * 1.7; fr(c, px - w / 2, HZ + 4 - ph + j, w, 1, T('#d8a868', .4)); fr(c, px + w * .1, HZ + 4 - ph + j, w * .4, 1, T('#b88848', .4)); } }
  dunes(c, T, HZ + 10, 20, 1.3, ['#e0b878', '#f0d09a', '#c89a58'], .35, rnd);
  /* ruins */
  const ruin = (x, yb) => { const cl = T('#d8c294'), cd = T('#a89868'), cll = T('#f0e0b8'); [[0, 30], [22, 22], [44, 34]].forEach(([dx, h]) => { fr(c, x + dx, yb - h, 8, h, cl); fr(c, x + dx, yb - h, 2, h, cll); fr(c, x + dx + 6, yb - h, 2, h, cd); fr(c, x + dx - 2, yb - h - 3, 12, 3, cl); fr(c, x + dx - 2, yb - h - 3, 12, 1, cll); for (let j = 4; j < h; j += 6) fr(c, x + dx, yb - h + j, 8, 1, cd); }); fr(c, x - 2, yb - 40, 60, 5, cl); fr(c, x - 2, yb - 40, 60, 1, cll); fr(c, x - 2, yb - 36, 60, 1, cd); if (snow) { fr(c, x - 2, yb - 42, 60, 2, '#f6faff'); } };
  ruin(150, HZ + 24); P.ruin = { x: 176, y: HZ - 10 };
  dunes(c, T, HZ + 24, 26, 4.7, ['#e8c885', '#f6dca4', '#d0a462'], .15, rnd);
  groundBands(c, T, HZ + 30, snow ? SNOW_G : E.cold ? ['#c8c0b0', '#b8b0a0', '#a89f90', '#988f80'] : ['#ead08e', '#e2c47e', '#d6b46c', '#c8a45c'], rnd);
  for (let k = 0; k < 20; k++) { const y = HZ + 38 + k * 4.5; for (let x = 0; x < PW; x += 1) { const yy = y + Math.sin(x * .09 + k * 1.7) * 1.6; if ((x + k) % 3) fr(c, x, yy, 1, 1, T(snow ? '#c0d2e6' : '#c8a460')); if ((x * 3 + k) % 11 === 0) fr(c, x, yy - 1, 1, 1, T(snow ? '#ffffff' : '#f6e2b0')); } }
  pathBand(c, T, rnd, snow ? ['#dce6f1', '#c0d0e2', '#aabcd2'] : ['#f0d79a', '#d8b878', '#c4a062'], { rocks: '#b8946a' });
  cactus(c, T, 22, 224, 44, snow, !snow && !E.night); cactus(c, T, 236, 186, 32, snow, !snow); cactus(c, T, 118, 172, 20, snow, false);
  rock(c, T, 70, 226, 26, 14, '#b88a5a', snow); rock(c, T, 196, 224, 20, 10, '#c8986a', snow);
  /* skull + dry grass */
  fr(c, 96, 210, 8, 5, T('#f0ead8')); fr(c, 97, 211, 2, 2, T('#3a2a18')); fr(c, 101, 211, 2, 2, T('#3a2a18')); fr(c, 96, 210, 8, 1, '#ffffff'); fr(c, 97, 215, 6, 2, T('#e0d8c0'));
  for (let i = 0; i < 18; i++) { const x = rnd() * PW, y = 190 + rnd() * 34; fr(c, x, y - 5, 1, 5, T('#b8a050')); fr(c, x + 1, y - 4, 1, 4, T('#98803c')); fr(c, x - 1, y - 3, 1, 3, T('#c8b060')); }
};
B.beach = function (c, E, T, rnd, P) {
  const snow = E.snow, lit = E.night;
  const seaTop = HZ - 2, seaBot = 178;
  /* ocean (static base gradient; waves animated) */
  const o1 = E.night ? '#0c2a5a' : E.wet ? '#3a5a78' : '#2a9ad0', o2 = E.night ? '#08204a' : E.wet ? '#2a4a68' : '#2088c0', o3 = E.night ? '#061a3c' : E.wet ? '#223c58' : '#176ea8';
  for (let y = seaTop; y < seaBot + 4; y++) { const f = (y - seaTop) / (seaBot - seaTop); fr(c, 0, y, PW, 1, E.kind === 'fog' ? T(W.hexMix(o1, o3, f), .4 * (1 - f)) : W.hexMix(o1, o3, f)); }
  /* far island + sailboat marker */
  ridge(c, T, seaTop + 1, 14, 3.9, '#4a8a6a', .55, { down: 0 });
  ellipse(c, 70, seaTop + 1, 40, 3, T('#e8d49a', .4));
  /* cliff + lighthouse right */
  for (let j = 0; j < 50; j++) { const w = 54 - j * .1 + Math.sin(j * .5) * 3; fr(c, PW - w, seaTop + 14 + j - 8, w, 1, T('#6a5a58')); fr(c, PW - w, seaTop + 14 + j - 8, 5, 1, T('#8a7a76')); fr(c, PW - 12, seaTop + 14 + j - 8, 12, 1, T('#463a38')); if (j % 7 === 3) fr(c, PW - w + 10, seaTop + 14 + j - 8, 8, 1, T('#463a38')); }
  fr(c, PW - 54, seaTop + 4, 54, 3, T(snow ? '#f6faff' : '#4a8a4a')); fr(c, PW - 54, seaTop + 4, 54, 1, T(snow ? '#ffffff' : '#74b868'));
  lighthouse(c, T, E, PW - 30, seaTop + 6, lit || E.dusk || E.kind === 'fog' || E.kind === 'storm'); P.lh = { x: PW - 30, y: seaTop + 6 - 79 };
  /* sand */
  const sandC = snow ? ['#eef3f9', '#dfe8f3', '#cfdcec', '#bccce0'] : E.cold ? ['#d8d0bc', '#c8c0aa', '#b8b098', '#a8a088'] : ['#f2dca0', '#ead294', '#dcc384', '#cdb474'];
  P.shoreY = seaBot;
  for (let x = 0; x < PW; x++) { const sy = Math.round(seaBot + Math.sin(x * .05) * 3 + Math.sin(x * .15) * 1.3); fr(c, x, sy, 1, PH - sy, T(sandC[0])); fr(c, x, sy, 1, 4, T(W.hexMix(sandC[0], '#7a6a4a', .35))); fr(c, x, sy + 4, 1, 3, T(W.hexMix(sandC[0], '#7a6a4a', .15))); }
  groundBands(c, T, seaBot + 12, sandC, rnd);
  stipple(c, T, rnd, seaBot + 12, 225, 120, snow ? '#ffffff' : '#e8d49a', 0, 1); stipple(c, T, rnd, seaBot + 12, 225, 90, snow ? '#b8c8dc' : '#b89c64', 0, 1);
  pathBand(c, T, rnd, snow ? ['#dce6f1', '#c0d0e2', '#aabcd2'] : ['#f6e4b0', '#dcc488', '#c8b070'], { y0: 184, y1: 214 });
  /* palms trunk (fronds animated) + shells + rocks */
  P.palms = [palmTrunk(c, T, 22, 224, 78, .45), palmTrunk(c, T, 238, 232, 60, -.5)];
  rock(c, T, 70, 226, 28, 12, '#7a7a88', snow); rock(c, T, 180, 222, 16, 8, '#8a8a98', snow); rock(c, T, 120, 150, 22, 8, '#6a6a78', snow);
  [[90, 212, '#ff9ab0'], [150, 218, '#fff0e0'], [200, 208, '#ffd8a0'], [40, 212, '#ffb0c8']].forEach(s => { disc(c, s[0], s[1], 2, T(s[2])); fr(c, s[0] - 1, s[1] - 1, 1, 1, '#fff'); });
  fr(c, 130, 202, 16, 5, T('#a07a44')); fr(c, 130, 202, 16, 1, T('#c89a5a')); fr(c, 142, 190, 2, 12, T('#6a4a22')); fr(c, 136, 190, 14, 5, T('#e04a4a')); fr(c, 136, 190, 14, 1, T('#ff8a7a')); fr(c, 140, 195, 6, 1, T('#a02a2a'));
  void 0;
};
B.tundra = function (c, E, T, rnd, P) {
  const lit = E.night, melt = E.hot;
  ridge(c, T, HZ + 6, 78, 5.1, '#9fb6d8', .62, { peaky: true, snow: true, snowLine: .35 });
  ridge(c, T, HZ + 8, 52, 1.7, '#b4c6e2', .5, { peaky: true, snow: true, snowLine: .3, rough: true });
  /* glacier ice shelf */
  for (let x = 0; x < PW; x++) { const h = 6 + Math.round(3 * Math.sin(x * .07) + 2 * Math.sin(x * .21)); fr(c, x, HZ + 8 - h, 1, h + 6, T('#a8dcf0', .25)); fr(c, x, HZ + 8 - h, 1, 2, T('#e0f6ff', .25)); if (x % 6 < 2) fr(c, x, HZ + 8 - h + 4, 1, 5, T('#78bcd8', .25)); }
  for (let i = 0; i < 24; i++) pine(c, T, 6 + i * 10.4 + rnd() * 4, HZ + 14, 14 + rnd() * 12, 11, !melt, .45, .7);
  groundBands(c, T, HZ + 16, melt ? ['#dfe8f2', '#cdd8e4', '#a8a090', '#8a8272'] : SNOW_G, rnd);
  if (melt) { for (let i = 0; i < 26; i++) { const x = rnd() * PW, y = HZ + 36 + rnd() * 80; ellipse(c, x, y, 6 + rnd() * 10, 2 + rnd() * 2, T('#7a7062')); ellipse(c, x, y - 1, 4, 1, T('#9a9082')); } }
  stipple(c, T, rnd, HZ + 20, 225, 140, '#ffffff', 0, 1); stipple(c, T, rnd, HZ + 20, 225, 90, '#a8c0dc', 0, 1);
  for (let k = 0; k < 14; k++) { const y = HZ + 30 + k * 6; for (let x = 0; x < PW; x += 2) { const yy = y + Math.sin(x * .06 + k * 2.3) * 2; fr(c, x, yy, 2, 1, T('#c4d6ea')); } }
  /* frozen pond */
  P.pond = { x: 60, y: HZ + 44, rx: 40, ry: 7 };
  ellipse(c, 60, HZ + 44, 42, 8, T('#9ac8e0')); ellipse(c, 60, HZ + 44, 40, 7, melt ? T('#5a9ac0') : T('#bfe6f6')); ellipse(c, 56, HZ + 43, 24, 3, T('#e6f8ff')); fr(c, 40, HZ + 42, 12, 1, '#ffffff'); fr(c, 70, HZ + 46, 14, 1, T('#9ac8e0'));
  cabin(c, T, E, 160, HZ + 34, lit); P.cabin = { x: 160 + 29, y: HZ + 34 - 44 };
  igloo(c, T, E, 226, HZ + 54, lit);
  pathBand(c, T, rnd, ['#d4e0ee', '#b4c6dc', '#9db2cc'], { y0: 178, y1: 214, rocks: '#8a9ab0' });
  pine(c, T, 14, 214, 44, 26, !melt, 0, .7); pine(c, T, 34, 186, 30, 20, !melt, .12, .7); pine(c, T, 244, 226, 50, 28, !melt, 0, .7);
  crystal(c, T, 100, 226, 18, '#8ae0ff'); crystal(c, T, 108, 228, 12, '#b0f0ff'); crystal(c, T, 94, 228, 9, '#6ac8f0');
  rock(c, T, 190, 224, 24, 12, '#8a9ab0', true); fr(c, 52, 204, 3, 12, T('#7a5a34')); fr(c, 46, 204, 16, 5, T('#a8803e')); fr(c, 46, 203, 16, 2, '#f6faff');
  /* snowman */
  disc(c, 130, 200, 8, '#f4f8fd'); disc(c, 130, 190, 6, '#f4f8fd'); disc(c, 130, 182, 4, '#f4f8fd'); fr(c, 128, 181, 1, 1, '#1a1a2a'); fr(c, 131, 181, 1, 1, '#1a1a2a'); fr(c, 129, 183, 4, 1, '#e8a040'); fr(c, 126, 176, 8, 2, '#2a2a3a'); fr(c, 127, 172, 6, 4, '#2a2a3a'); fr(c, 126, 186, 8, 2, '#d03a3a'); fr(c, 133, 186, 2, 6, '#d03a3a'); fr(c, 128, 190, 1, 1, '#1a1a2a'); fr(c, 128, 195, 1, 1, '#1a1a2a');
  fr(c, 122, 188, 5, 1, '#6a4424'); fr(c, 134, 190, 6, 1, '#6a4424'); disc(c, 130, 200, 8, 'rgba(0,0,0,0)');
  if (melt) { ellipse(c, 130, 208, 14, 3, T('#7a9ab8')); }
};
B.volcano = function (c, E, T, rnd, P) {
  const snow = E.snow;
  ridge(c, T, HZ + 6, 50, 2.8, '#5a4448', .6, { peaky: true, rough: true, snow, snowLine: .7 });
  volcanoCone(c, T, E, 150, HZ + 8, 86, 190); P.crater = { x: 150, y: HZ + 8 - 86 };
  ridge(c, T, HZ + 14, 28, 6.2, '#3a2c30', .3, { rough: true, snow, snowLine: .8 });
  groundBands(c, T, HZ + 14, snow ? ['#d8e0ea', '#c0ccda', '#8a8890', '#4a4048'] : ['#4a3a3e', '#3e3034', '#322a2e', '#262024'], rnd);
  stipple(c, T, rnd, HZ + 16, 225, 200, '#5a484c', 0, 1); stipple(c, T, rnd, HZ + 16, 225, 120, '#1c1618', 0, 1); stipple(c, T, rnd, HZ + 16, 225, 60, '#7a6064', 0, 1);
  /* lava river cracks (static glow base; pulse animated) */
  P.lava = [];
  const river = (x0, y0, x1, y1, w) => { const n = 60; for (let i = 0; i <= n; i++) { const f = i / n, x = x0 + (x1 - x0) * f + Math.sin(f * 9) * 5, y = y0 + (y1 - y0) * f; P.lava.push([x, y, w * (1 - .3 * f)]); fr(c, x - w, y - 1, w * 2, 3, '#2a1010'); fr(c, x - w + 1, y, w * 2 - 2, 2, '#d8401a'); fr(c, x - w + 2, y, w * 2 - 4, 1, '#ff9a2a'); if (i % 5 === 0) fr(c, x - 1, y, 2, 1, '#ffe27a'); } };
  river(60, HZ + 20, 20, 205, 4); river(210, HZ + 20, 236, 190, 3); river(120, HZ + 24, 90, 150, 2);
  P.lavaPool = { x: 36, y: 214 }; ellipse(c, 36, 214, 22, 6, '#2a1010'); ellipse(c, 36, 214, 20, 5, '#d8401a'); ellipse(c, 36, 214, 14, 3, '#ff9a2a'); ellipse(c, 36, 213, 6, 1, '#ffe27a');
  pathBand(c, T, rnd, snow ? ['#dce6f1', '#c0d0e2', '#aabcd2'] : ['#5a484c', '#463a3e', '#342a2e'], { y0: 178, y1: 214, rocks: '#7a6a70' });
  for (let i = 0; i < 30; i++) { const x = 60 + rnd() * 140, y = 180 + rnd() * 32; fr(c, x, y, 1, 1, '#ff6a2a'); if (rnd() < .5) fr(c, x + 1, y, 3, 1, '#2a1c1c'); }
  crystal(c, T, 200, 226, 20, '#9a4aff'); crystal(c, T, 208, 228, 13, '#c88aff'); crystal(c, T, 192, 228, 10, '#7a2adf'); crystal(c, T, 20, 190, 16, '#ff5a3a');
  rock(c, T, 80, 226, 34, 16, '#4a3a40', snow); rock(c, T, 240, 224, 24, 12, '#3a2c30', snow); rock(c, T, 130, 222, 14, 8, '#5a484c', snow);
  /* dead tree */
  const dt = (x, yb, h) => { fr(c, x - 2, yb - h, 4, h, T('#2a2020')); fr(c, x - 2, yb - h, 1, h, T('#4a3838')); fr(c, x - 10, yb - h * .6, 10, 2, T('#2a2020')); fr(c, x - 10, yb - h * .6 - 6, 2, 6, T('#2a2020')); fr(c, x + 2, yb - h * .75, 10, 2, T('#2a2020')); fr(c, x + 10, yb - h * .75 - 8, 2, 8, T('#2a2020')); fr(c, x - 1, yb - h - 5, 2, 5, T('#2a2020')); if (snow) { fr(c, x - 10, yb - h * .6 - 1, 10, 1, '#f6faff'); fr(c, x + 2, yb - h * .75 - 1, 10, 1, '#f6faff'); } };
  dt(232, 214, 54); dt(176, 160, 24);
  for (let i = 0; i < 10; i++) { const x = rnd() * PW, y = 192 + rnd() * 30; fr(c, x, y, 3, 2, '#1c1618'); fr(c, x + 1, y - 1, 2, 1, '#3a2c30'); }
};

/* ---------- scene cache ---------- */
const _cache = {}, _order = [];
function normEnv(env) { return Object.assign({}, env, { wet: env.kind === 'rain' || env.kind === 'storm', snow: env.kind === 'snow' }); }
function getScene(id, env) {
  const E = normEnv(env), key = [id, E.kind, E.night ? 1 : 0, E.dusk ? 1 : 0, E.hot ? 1 : 0, E.cold ? 1 : 0].join('|');
  if (_cache[key]) return _cache[key];
  const sky = document.createElement('canvas'), scn = document.createElement('canvas'); sky.width = scn.width = PW; sky.height = scn.height = PH;
  const sc = sky.getContext('2d'), c = scn.getContext('2d'), stops = skyStops(E, id), hz = stops[4], T = makeT(E, hz), rnd = W.mulberry(hash(id) + 7), P = {};
  for (let y = 0; y < PH; y++) { const f = Math.min(1, y / (HZ + 6)) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(f)); sc.fillStyle = W.hexMix(stops[i], stops[i + 1], f - i); sc.fillRect(0, y, PW, 1); }
  if (E.dusk || (E.night && E.kind === 'clear')) { for (let x = 0; x < PW; x += 2) { sc.fillStyle = 'rgba(255,255,255,.05)'; sc.fillRect(x, HZ - 20 + (x % 6), 1, 1); } }
  B[id](c, E, T, rnd, P);
  if (E.wet) {  /* puddles + wet sheen */
    for (let i = 0; i < 7; i++) { const x = 20 + rnd() * 216, y = 182 + rnd() * 34, w = 8 + rnd() * 16; ellipse(c, x, y, w, 2, T('#6a86a8')); ellipse(c, x - 1, y - 1, w * .6, 1, 'rgba(220,235,255,.5)'); }
  }
  if (E.snow) { for (let i = 0; i < 7; i++) { const x = 10 + rnd() * 230, y = 190 + rnd() * 30; ellipse(c, x, y, 7 + rnd() * 9, 2, '#fbfdff'); ellipse(c, x + 2, y + 1, 5, 1, '#d4e2f2'); } }
  const out = { sky, scn, P, hz }; _cache[key] = out; _order.push(key); if (_order.length > 18) delete _cache[_order.shift()];
  return out;
}
let _thumbCv = null;
W.renderSceneThumb = function (canvas, id, env) {
  if (!_thumbCv) { _thumbCv = document.createElement('canvas'); _thumbCv.width = PW; _thumbCv.height = PH; }
  const t = _thumbCv.getContext('2d'); t.imageSmoothingEnabled = false; W.drawSceneBack(t, env, 5300, { landscape: id, noFire: false });
  const x = canvas.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, canvas.width, canvas.height); x.drawImage(_thumbCv, 0, 0, PW, PH, 0, 0, canvas.width, canvas.height);
};

/* ---------- animated sky ---------- */
const _cloudCache = {};
function cloudSprite(col, shd, w, h, seed) {
  const k = col + shd + w + h + seed; if (_cloudCache[k]) return _cloudCache[k];
  const cv = document.createElement('canvas'); cv.width = w + 4; cv.height = h + 4; const x = cv.getContext('2d'), r = W.mulberry(seed);
  const n = 5 + Math.floor(w / 18);
  for (let i = 0; i < n; i++) { const bx = 8 + (w - 16) * (i / (n - 1)), by = h * .55 - Math.sin(i / (n - 1) * Math.PI) * h * .35, br = h * (.28 + r() * .16); disc(x, bx, by + 1.5, br, shd); }
  for (let i = 0; i < n; i++) { const bx = 8 + (w - 16) * (i / (n - 1)), by = h * .55 - Math.sin(i / (n - 1) * Math.PI) * h * .35, br = h * (.28 + r() * .16); disc(x, bx, by, br, col); }
  x.fillStyle = col; x.fillRect(6, Math.round(h * .55), w - 10, Math.round(h * .22));
  x.fillStyle = shd; x.fillRect(6, Math.round(h * .55) + Math.round(h * .2), w - 10, 2);
  x.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < n; i++) { const bx = 8 + (w - 16) * (i / (n - 1)), by = h * .55 - Math.sin(i / (n - 1) * Math.PI) * h * .35; x.fillRect(bx - 3, by - h * .26, 5, 1); }
  return (_cloudCache[k] = cv);
}
function celestial(E) {
  const d = new Date(), hr = d.getHours() + d.getMinutes() / 60; let f;
  if (E.sim && E.sim !== 'auto') f = .36; else f = E.night ? (((hr < 12 ? hr + 24 : hr) - 19) / 11) : ((hr - 6) / 13);
  f = Math.max(.03, Math.min(.97, f)); return { f, x: 22 + f * (PW - 44), y: HZ - 8 - Math.sin(f * Math.PI) * 86 };
}
function moonPhase() { const days = (Date.now() / 864e5 - 10957.3) % 29.53; return ((days % 29.53) + 29.53) % 29.53 / 29.53; }
function animSky(ctx, E, t, id) {
  const cel = celestial(E), heavy = ['rain', 'storm', 'snow', 'fog', 'cloudy'].includes(E.kind);
  if (E.night) {
    if (E.kind !== 'storm') for (let i = 0; i < 80; i++) {
      if (heavy && i % 3) continue; const sx = (i * 53 + 11) % PW, sy = (i * 31 + 5) % (HZ - 36), tw = Math.sin(t / 500 + i * 1.7), big = i % 11 === 0;
      ctx.fillStyle = tw > .3 ? '#ffffff' : '#8a98c8'; ctx.fillRect(sx, sy, 1, 1);
      if (big && tw > .1) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(sx - 1, sy, 3, 1); ctx.fillRect(sx, sy - 1, 1, 3); }
    }
    if (E.kind === 'clear' && Math.floor(t / 9000) % 3 === 0) { const ph = (t % 9000) / 1400; if (ph < 1) { const sx = 40 + ph * 120, sy = 14 + ph * 40; for (let k = 0; k < 9; k++) { ctx.fillStyle = 'rgba(255,255,255,' + (1 - k / 9) + ')'; ctx.fillRect(sx - k * 2, sy - k, 1, 1); } } }
    if (!['storm', 'rain'].includes(E.kind)) {
      const r = 10, px = cel.x, py = cel.y, ph = moonPhase(), k = Math.max(.22, (1 - Math.cos(ph * 6.2832)) / 2), dim = E.kind === 'clear' ? 1 : .6;
      ctx.globalAlpha = .12 * dim; disc(ctx, px, py, r + 9, '#cfe0ff'); ctx.globalAlpha = .12 * dim; disc(ctx, px, py, r + 5, '#cfe0ff'); ctx.globalAlpha = dim;
      const mc = document.createElement('canvas'); mc.width = mc.height = 40; const m = mc.getContext('2d'); disc(m, 20, 20, r, '#f4f0d8'); disc(m, 16, 17, 2, '#d8d2b4'); disc(m, 24, 23, 3, '#d8d2b4'); disc(m, 22, 14, 1, '#d8d2b4'); disc(m, 14, 24, 1, '#d8d2b4');
      m.globalCompositeOperation = 'destination-out'; const dx = (ph < .5 ? -1 : 1) * 2 * r * k * 1.02; disc(m, 20 + dx, 20, r + 1, '#000'); ctx.drawImage(mc, Math.round(px - 20), Math.round(py - 20)); ctx.globalAlpha = 1;
    }
  } else if (['clear', 'cloudy'].includes(E.kind)) {
    const sx = cel.x, sy = cel.y, r = E.hot ? 11 : 8, dim = E.kind === 'cloudy' ? .55 : 1;
    ctx.globalAlpha = dim * (E.dusk ? .9 : 1);
    ctx.globalAlpha = .1 * dim; disc(ctx, sx, sy, r + 14, E.dusk ? '#ff9a5a' : '#fff2a0'); ctx.globalAlpha = .12 * dim; disc(ctx, sx, sy, r + 8, E.dusk ? '#ff9a5a' : '#fff2a0'); ctx.globalAlpha = dim;
    const rot = t / 2600;
    for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI * 2 / 10, l1 = r + 3, l2 = r + 7 + (i % 2) * 3 + (E.hot ? 3 : 0); for (let k = l1; k <= l2; k += 1) { ctx.fillStyle = E.hot ? '#ffb02e' : '#ffe45e'; ctx.fillRect(Math.round(sx + Math.cos(a) * k), Math.round(sy + Math.sin(a) * k), 1, 1); } }
    disc(ctx, sx, sy, r, E.hot ? '#ff9a1e' : E.dusk ? '#ff8a3a' : '#ffd23a'); disc(ctx, sx, sy, r - 2, E.hot ? '#ffd24a' : E.dusk ? '#ffc060' : '#fff0a0'); disc(ctx, sx - 2, sy - 2, 2, '#fffbe0');
    ctx.globalAlpha = 1;
  }
  if (id === 'tundra' && (E.night || E.dusk) && ['clear', 'cloudy'].includes(E.kind)) {
    for (let b = 0; b < 3; b++) for (let x = 0; x < PW; x += 2) {
      const y0 = 24 + b * 13 + Math.sin(x * .03 + t / 1700 + b * 2) * 10 + Math.sin(x * .09 + t / 900) * 3, hh = 22 + 8 * Math.sin(x * .05 + t / 1300 + b);
      const g = ctx.createLinearGradient(0, y0, 0, y0 + hh); const col = [[90, 255, 170], [120, 200, 255], [190, 120, 255]][b];
      g.addColorStop(0, 'rgba(' + col + ',0)'); g.addColorStop(.35, 'rgba(' + col + ',' + (.22 + .1 * Math.sin(x * .08 + t / 600)).toFixed(2) + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); ctx.fillStyle = g; ctx.fillRect(x, y0, 2, hh);
    }
  }
  const nC = { clear: 3, hot: 2, cloudy: 7, rain: 8, storm: 9, snow: 7, fog: 4 }[E.kind] || 3;
  const cc = E.night ? '#7a86b0' : E.kind === 'storm' ? '#4b4663' : E.kind === 'rain' ? '#76849a' : E.kind === 'cloudy' ? '#c6d1dd' : E.kind === 'snow' ? '#e2e8ef' : E.dusk ? '#ffd0c0' : '#ffffff';
  const cs = W.shade(cc, E.night ? -.3 : -.14);
  for (let i = 0; i < nC; i++) { const w = 40 + (i * 23) % 44, h = 16 + (i * 7) % 10, sp = 2.2 + (i % 3) * 1.4, x = ((i * 71 + t / 1000 * sp) % (PW + 80)) - 50, y = 8 + (i * 17) % 52; ctx.drawImage(cloudSprite(cc, cs, w, h, i * 13 + 5), Math.round(x), y); }
  if (E.kind === 'clear' && !E.night && !E.dusk && id !== 'volcano') for (let i = 0; i < 3; i++) { const bx = ((t / 60 + i * 80) % (PW + 40)) - 20, by = 36 + i * 14 + Math.sin(t / 700 + i) * 3, f = Math.floor(t / 200 + i) % 2; ctx.fillStyle = '#2a2a3a'; const bxr = Math.round(bx), byr = Math.round(by); ctx.fillRect(bxr, byr, 2, 1); ctx.fillRect(bxr - 3, byr - f, 3, 1); ctx.fillRect(bxr + 2, byr - f, 3, 1); ctx.fillRect(bxr - 4, byr - f + 1, 1, 1); ctx.fillRect(bxr + 5, byr - f + 1, 1, 1); }
}

/* ---------- animated scenery (per landscape) ---------- */
const ANIM = {};
ANIM.meadow = function (c, E, t, X, P) {
  if (P.mill) windmillBlades(c, P.mill.x, P.mill.y, t, E.night ? '#8a826a' : '#f0e6c8', E.wet);
  if (P.castle) { const fx = P.castle.x + 1, fy = P.castle.y + 6; fr(c, fx, fy, 1, 8, '#4a3a2a'); for (let i = 0; i < 9; i++) fr(c, fx + 1 + i, fy + Math.sin(t / 220 - i * .6) * (1 + i * .2), 1, 5 - i * .3, i % 3 === 2 ? '#e0645a' : '#c0403a'); }
  if (E.night && !E.wet) fireflies(c, t, 24, 150, 230, 215, 22);
  if (!E.night && E.kind === 'clear' && !E.hot) for (let i = 0; i < 4; i++) { const bx = ((t / 28 + i * 70) % (PW + 30)) - 10, by = 170 + (i * 13) % 36 + Math.sin(t / 300 + i * 2) * 5, f = Math.floor(t / 140 + i) % 2; const col = ['#ffd84a', '#ff8fd0', '#9be0ff', '#ffffff'][i]; fr(c, bx - 2, by - f, 2, 2, col); fr(c, bx + 1, by - f, 2, 2, col); fr(c, bx, by, 1, 2, '#2a2a3a'); }
};
function fireflies(c, t, x0, y0, x1, y1, n) { for (let i = 0; i < n; i++) { const x = x0 + ((i * 97 + Math.sin(t / 1300 + i) * 16 + t / 90 * (i % 3 - 1)) % (x1 - x0) + (x1 - x0)) % (x1 - x0), y = y0 + ((i * 53) % (y1 - y0)) + Math.sin(t / 700 + i * 2) * 8, a = .5 + .5 * Math.sin(t / 420 + i * 1.9); c.globalAlpha = a * .35; fr(c, x - 2, y - 2, 5, 5, '#e8ff7a'); c.globalAlpha = a; fr(c, x, y, 1, 1, '#fffbb0'); fr(c, x, y, 2, 1, '#e8ff7a'); c.globalAlpha = 1; } }
ANIM.forest = function (c, E, t, X, P) {
  if (!E.night && ['clear', 'cloudy', 'hot'].includes(E.kind)) { c.globalAlpha = (E.kind === 'clear' ? .1 : .05) * (1 + .3 * Math.sin(t / 2000)); for (let i = 0; i < 4; i++) { const x0 = 40 + i * 54 + Math.sin(t / 3000 + i) * 6; c.fillStyle = '#fff6b0'; for (let y = 0; y < 190; y += 2) { const sh = y * .35; c.fillRect(x0 + sh, y, 14 + i * 2, 2); } } c.globalAlpha = 1; }
  if (E.night) { fireflies(c, t, 20, 120, 236, 215, 30); if (P.mush) P.mush.forEach((m, i) => { const a = .35 + .25 * Math.sin(t / 700 + i * 1.3); c.globalAlpha = a; disc(c, m[0], m[1], 9, '#5affd0'); c.globalAlpha = 1; fr(c, m[0] - 2, m[1], 4, 2, '#b8fff0'); }); }
  if (!E.night && !E.snow && !E.wet) for (let i = 0; i < 7; i++) { const lx = ((t / 40 + i * 41) % (PW + 20)) - 10, ly = ((t / 28 + i * 37) % 200), sw = Math.sin(t / 400 + i * 2) * 5; fr(c, lx + sw, ly, 2, 1, ['#c8782a', '#d8a030', '#a8582a'][i % 3]); fr(c, lx + sw, ly - 1, 1, 1, '#f0c868'); }
  if (E.wet) for (let i = 0; i < 12; i++) { const x = (i * 23 + 7) % PW, ph = (t / 600 + i * .37) % 1; fr(c, x, 36 + ph * 12, 1, 2, 'rgba(190,225,255,.8)'); }
};
ANIM.desert = function (c, E, t, X, P) {
  const ph = (t / 22000) % 1, x = -20 + ph * (PW + 60), by = 196 + Math.abs(Math.sin(ph * 40)) * -7;
  if (!E.snow && !E.wet) { const rr = ph * 40; disc(c, x, by - 5, 5, E.night ? '#5a4a30' : '#9a7a44'); for (let k = 0; k < 6; k++) { const a = rr + k * 1.05; fr(c, x + Math.cos(a) * 5 - 1, by - 5 + Math.sin(a) * 5, 2, 1, E.night ? '#3a2e1c' : '#6a5028'); } fr(c, x - 3, by - 7, 2, 1, E.night ? '#7a6840' : '#c0a060'); }
  if (!E.night && !E.wet && !E.snow && E.kind !== 'fog') { const bx = ((t / 70) % (PW + 60)) - 20, byy = 38 + Math.sin(t / 900) * 10, f = Math.floor(t / 320) % 2; fr(c, bx, byy, 1, 1, '#2a2020'); fr(c, bx - 4, byy - 1 - f, 4, 1, '#2a2020'); fr(c, bx + 1, byy - 1 - f, 4, 1, '#2a2020'); }
  if (E.night && !E.wet) for (let i = 0; i < 3; i++) { const a = .5 + .5 * Math.sin(t / 900 + i); c.globalAlpha = a * .8; fr(c, 30 + i * 90, 200 + i * 6, 1, 1, '#ffe27a'); c.globalAlpha = 1; }
};
ANIM.beach = function (c, E, t, X, P) {
  const rough = E.kind === 'storm' ? 2.2 : E.wet ? 1.4 : 1, top = HZ - 2, bot = P.shoreY;
  for (let k = 0; k < 15; k++) { const y0 = top + 3 + k * k * .52 + k * 2; if (y0 > bot - 1) break; const amp = (.5 + k * .22) * rough; for (let x = 0; x < PW; x++) { const yy = y0 + Math.sin(x * (.09 - k * .003) + t / (800 - k * 20) + k * 1.9) * amp; const a = ((x + k * 13) % 9) < 4; if (a) { c.fillStyle = E.night ? 'rgba(120,190,255,.22)' : 'rgba(255,255,255,' + (.16 + k * .015) + ')'; c.fillRect(x, Math.round(yy), 1, 1); } if (E.kind === 'storm' && ((x * 3 + k) % 17) === 0) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x, Math.round(yy) - 1, 3, 1); } } }
  if (!E.night && ['clear', 'cloudy'].includes(E.kind)) { const cel = celestial(E); for (let j = 0; j < 22; j++) { const y = top + 4 + j * 2.6, w = 2 + Math.round(Math.abs(Math.sin(t / 300 + j * 1.3)) * (3 + j * .3)); c.fillStyle = 'rgba(255,248,200,' + (.5 - j * .018) + ')'; c.fillRect(Math.round(cel.x - w / 2 + Math.sin(t / 500 + j) * 2), Math.round(y), w, 1); } }
  if (E.night && E.kind !== 'storm') { for (let i = 0; i < 16; i++) { const x = (i * 59 + Math.sin(t / 900 + i) * 6) % PW, y = top + 20 + (i * 31) % 36, a = .4 + .6 * Math.sin(t / 500 + i * 1.7); if (a > .5) { c.globalAlpha = a; fr(c, x, y, 1, 1, '#7affff'); c.globalAlpha = 1; } } }
  const bob = Math.sin(t / 900) * 1.2, bx = 165 + Math.sin(t / 23000) * 9, by = top + 33 + bob;   /* v5.5: out on the water, not up on the far hills */ fr(c, bx - 9, by, 18, 3, '#6a3a22'); fr(c, bx - 9, by, 18, 1, '#9a5a32'); fr(c, bx, by - 20, 1, 20, '#3a2a1a'); for (let j = 0; j < 17; j++) fr(c, bx + 2, by - 19 + j, 8 - j * .35, 1, E.night ? '#8a8aa0' : '#f4f0e6'); for (let j = 0; j < 12; j++) fr(c, bx - 1 - (8 - j * .5), by - 14 + j, 8 - j * .5, 1, E.night ? '#707088' : '#e0d8c8');
  c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(Math.round(bx - 11), Math.round(by + 3), 22, 1); c.fillStyle = E.night ? 'rgba(10,30,70,.5)' : 'rgba(20,90,150,.45)'; c.fillRect(Math.round(bx - 9), Math.round(by + 4), 18, 1);
  /* shore foam */
  for (let x = 0; x < PW; x++) { const sy = Math.round(bot + Math.sin(x * .05) * 3 + Math.sin(x * .15) * 1.3), push = (Math.sin(t / 1100 + x * .02) * .5 + .5) * 3 * rough; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x, sy - 1 - Math.round(push), 1, 2); if (x % 3 === 0) { c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x, sy - 3 - Math.round(push), 1, 1); } }
  /* palms */
  (P.palms || []).forEach((p, pi) => {
    const sway = Math.sin(t / (E.kind === 'storm' ? 220 : 900) + pi) * (E.kind === 'storm' ? 6 : 2.4);
    for (let f = 0; f < 7; f++) {
      const a = -Math.PI / 2 + (f - 3) * .56 + sway * .05, len = 26 + (f % 2) * 4;
      for (let s = 0; s < len; s += .8) { const droop = Math.pow(s / len, 2) * 14, x = p[0] + Math.cos(a) * s + (f - 3) * s * .12, y = p[1] + Math.sin(a) * s * .7 + droop; const col = s > len * .6 ? '#2f8a3a' : '#3fae48'; fr(c, x, y, 2, 2, E.night ? W.hexMix(col, '#0a1a2a', .5) : col); if (s % 3 < 1.2) fr(c, x - 1 + (f < 3 ? 0 : 3), y + 2, 1, 2, E.night ? '#14402a' : '#2a7a34'); }
    }
    fr(c, p[0] - 3, p[1] + 1, 3, 3, E.night ? '#3a2a1a' : '#6a4a22'); fr(c, p[0] + 1, p[1] + 2, 3, 3, E.night ? '#3a2a1a' : '#6a4a22');
  });
  /* lighthouse beam */
  if (P.lh && (E.night || E.dusk || E.kind === 'fog' || E.kind === 'storm')) {
    const a = t / 1700, lx = P.lh.x, ly = P.lh.y + 14; const dirx = Math.cos(a), vis = Math.abs(dirx);
    c.globalAlpha = .22 * vis; c.fillStyle = '#fff6b0'; const L = 110 * (dirx > 0 ? 1 : -1) * Math.max(.2, vis);
    for (let k = 0; k < 40; k++) { const f = k / 40, w = 2 + f * 22; c.fillRect(Math.round(lx + L * f), Math.round(ly - w / 2 + f * 6), 3, Math.round(w)); }
    c.globalAlpha = .35 + .15 * Math.sin(t / 200); disc(c, lx, ly, 14, '#ffee90'); c.globalAlpha = 1;
  }
  if (!E.night && !E.wet && E.kind !== 'fog') for (let i = 0; i < 3; i++) { const gx = ((t / 50 + i * 90) % (PW + 40)) - 20, gy = 40 + i * 14 + Math.sin(t / 600 + i * 3) * 6, f = Math.floor(t / 230 + i) % 2; fr(c, gx - 3, gy - f, 3, 1, '#ffffff'); fr(c, gx + 1, gy - f, 3, 1, '#ffffff'); fr(c, gx, gy, 1, 1, '#ffffff'); fr(c, gx - 3, gy - f + 1, 2, 1, '#c8c8d8'); }
  /* crab */
  const cxp = 150 + Math.sin(t / 2600) * 30, cy = 212; fr(c, cxp - 3, cy - 2, 6, 3, E.night ? '#7a2a22' : '#e0503a'); fr(c, cxp - 4, cy - 4, 2, 2, E.night ? '#7a2a22' : '#e0503a'); fr(c, cxp + 3, cy - 4, 2, 2, E.night ? '#7a2a22' : '#e0503a'); fr(c, cxp - 2, cy - 3, 1, 1, '#fff'); fr(c, cxp + 1, cy - 3, 1, 1, '#fff'); fr(c, cxp - 4, cy + 1, 1, 1, '#a02a1a'); fr(c, cxp + 4, cy + 1, 1, 1, '#a02a1a');
};
ANIM.tundra = function (c, E, t, X, P) {
  if (P.cabin) for (let i = 0; i < 9; i++) { const ph = ((t / 2400) + i / 9) % 1, sx = P.cabin.x + Math.sin(ph * 6 + i) * 3 + ph * 16, sy = P.cabin.y - ph * 40; c.globalAlpha = (1 - ph) * .7; disc(c, sx, sy, 2 + ph * 4, E.night ? '#7a8098' : '#dfe4ec'); } c.globalAlpha = 1;
  if (!E.night && !E.wet) for (let i = 0; i < 60; i++) { const x = (i * 47) % PW, y = 160 + (i * 29) % 60, a = Math.sin(t / 400 + i * 2.1); if (a > .86) { fr(c, x, y, 1, 1, '#ffffff'); fr(c, x - 1, y, 3, 1, 'rgba(255,255,255,.6)'); fr(c, x, y - 1, 1, 3, 'rgba(255,255,255,.6)'); } }
  if (P.pond) { const g = (t / 700) % 1; fr(c, P.pond.x - 30 + g * 50, P.pond.y - 2, 6, 1, 'rgba(255,255,255,.7)'); }
};
ANIM.volcano = function (c, E, t, X, P) {
  const glowA = .5 + .5 * Math.sin(t / 500);
  (P.lava || []).forEach((l, i) => { if (i % 3 === 0) { const a = .35 + .35 * Math.sin(t / 400 + i * .5); c.globalAlpha = a; fr(c, l[0] - l[2], l[1], l[2] * 2, 2, '#ffd24a'); c.globalAlpha = 1; } if (i % 9 === 0 && Math.sin(t / 600 + i) > .6) fr(c, l[0], l[1] - 3 - ((t / 80 + i) % 6), 1, 2, '#ffb03a'); });
  if (P.lavaPool) { const p = P.lavaPool; for (let i = 0; i < 6; i++) { const ph = (t / 900 + i / 6) % 1; if (ph < .3) { fr(c, p.x - 14 + i * 5, p.y - 1, 2, 1, '#fff0a0'); } } c.globalAlpha = .1 + .05 * glowA; disc(c, p.x, p.y, 26, '#ff7a2a'); c.globalAlpha = 1; }
  if (P.crater) { const cx = P.crater.x, cy = P.crater.y; c.globalAlpha = .3 + .15 * glowA + (E.night ? .15 : 0); disc(c, cx, cy + 2, 16, '#ff6a2a'); c.globalAlpha = 1; ellipse(c, cx, cy + 1, 9, 2, '#ff8a2a'); ellipse(c, cx, cy + 1, 5, 1, '#ffe27a');
    for (let i = 0; i < 14; i++) { const ph = ((t / (E.wet ? 1800 : 3000)) + i / 14) % 1, sx = cx + Math.sin(ph * 5 + i) * 7 + ph * (E.kind === 'clear' ? 22 : 10), sy = cy - ph * 70, r = 5 + ph * 10, a = (1 - ph) * .85; c.globalAlpha = a; disc(c, sx, sy, r, E.night ? '#3a2a30' : (i % 2 ? '#5a4a4c' : '#6a5a5c')); c.globalAlpha = a * .6; disc(c, sx - r * .3, sy - r * .3, r * .5, E.night ? '#5a3a34' : '#8a7a7c'); } c.globalAlpha = 1;
    for (let i = 0; i < 18; i++) { const ph = ((t / 1400) + i * .37) % 1, sx = cx + Math.sin(i * 7) * 10 + (ph - .3) * 40 * (i % 2 ? 1 : -1), sy = cy - Math.sin(ph * Math.PI) * 40 + ph * 20; if (ph < .9) { fr(c, sx, sy, 1, 1, ph < .5 ? '#ffd24a' : '#ff6a2a'); if (E.night) { c.globalAlpha = .3; fr(c, sx - 1, sy - 1, 3, 3, '#ff8a2a'); c.globalAlpha = 1; } } } }
  if (E.wet) for (let i = 0; i < 12; i++) { const ph = ((t / 1600) + i / 12) % 1, x = 30 + (i * 53) % 190, y = 214 - ph * 36; c.globalAlpha = (1 - ph) * .5; disc(c, x + Math.sin(ph * 6 + i) * 4, y, 4 + ph * 6, '#dfe6ee'); } c.globalAlpha = 1;
};
function drawDummy(c, T, E) {
  const dx = 216, dy = 204; fr(c, dx - 1, dy - 28, 3, 28, '#7a5226'); fr(c, dx - 1, dy - 28, 1, 28, '#a8783a'); fr(c, dx - 11, dy - 32, 22, 7, '#c9a86a'); fr(c, dx - 11, dy - 32, 22, 1, '#e8cc90'); fr(c, dx - 11, dy - 26, 22, 1, '#a8844a'); fr(c, dx - 7, dy - 42, 14, 11, '#c9a86a'); fr(c, dx - 7, dy - 42, 14, 1, '#e8cc90'); fr(c, dx - 7, dy - 32, 14, 1, '#a8844a'); fr(c, dx - 2, dy - 38, 5, 5, '#e04a4a'); fr(c, dx - 1, dy - 37, 3, 3, '#fff'); fr(c, dx, dy - 36, 1, 1, '#e04a4a'); fr(c, dx - 8, dy - 1, 17, 3, '#7a5226'); fr(c, dx - 8, dy - 1, 17, 1, '#a8783a');
}
function campfire(c, t, x, y, E) {
  const fl = Math.floor(t / 110) % 3;
  c.globalAlpha = .12 + fl * .02; disc(c, x, y - 4, 30, '#ffb040'); c.globalAlpha = .1; disc(c, x, y - 4, 18, '#ffd070'); c.globalAlpha = 1;
  fr(c, x - 9, y, 18, 3, '#3a2412'); fr(c, x - 7, y - 2, 14, 2, '#5a3a1a'); fr(c, x - 7, y - 2, 14, 1, '#7a5228'); fr(c, x - 9, y, 18, 1, '#5a3a1a');
  fr(c, x - 5, y - 10 - fl, 10, 10 + fl, '#e0501a'); fr(c, x - 3, y - 13 - fl, 6, 13 + fl, '#ff8a1a'); fr(c, x - 2, y - 9, 4, 9, '#ffc83d'); fr(c, x - 1, y - 5, 2, 5, '#fff3a0'); fr(c, x - 1, y - 16 - fl, 2, 3, '#ff9a2a');
  for (let i = 0; i < 4; i++) { const ph = ((t / 700) + i * .26) % 1; fr(c, x - 4 + Math.sin(ph * 6 + i) * 4 + i * 2, y - 14 - ph * 26, 1, 1, ph < .6 ? '#ffcf4a' : '#a83a1a'); }
}

/* background compositor */
W.drawSceneBack = function (ctx, env, t, extra) {
  extra = extra || {}; const id = extra.landscape || 'meadow', E = normEnv(env), S = getScene(id, env);
  ctx.drawImage(S.sky, 0, 0); animSky(ctx, E, t, id);
  ctx.drawImage(S.scn, 0, 0);
  (ANIM[id] || (() => { }))(ctx, E, t, extra, S.P);
  if (extra.dummy) drawDummy(ctx, null, E);
  if (E.night && !extra.noFire) { const fx = id === 'beach' ? 214 : 22; campfire(ctx, t, fx, 218, E); }
  /* ground haze + time-of-day vignette */
  if (E.dusk) { ctx.fillStyle = 'rgba(255,120,80,.07)'; ctx.fillRect(0, 0, PW, PH); }
};
W.drawMess = function (ctx, x, y, t, i) {
  ctx.save(); ctx.scale(2, 2);
  const w = Math.round(Math.sin(t / 400 + i) * 0.6);
  ctx.fillStyle = '#1a5a2a'; ctx.fillRect(x - 4.5, y + .5, 10, 3); ctx.fillStyle = '#2a8a3a'; ctx.fillRect(x - 4, y, 9, 3); ctx.fillRect(x - 3 + w, y - 1, 7, 1);
  ctx.fillStyle = '#4fd06a'; ctx.fillRect(x - 3, y - 2, 6, 2); ctx.fillRect(x - 2 + w, y - 3, 4, 1);
  ctx.fillStyle = '#a8ffb8'; ctx.fillRect(x - 2, y - 2, 1, 1); ctx.fillRect(x - 1.5, y - 2.5, .5, .5);
  ctx.fillStyle = '#1a3a22'; ctx.fillRect(x - 1, y - 1, 1, 1); ctx.fillRect(x + 2, y - 1, 1, 1);
  if (Math.floor(t / 600 + i) % 3 === 0) { ctx.fillStyle = '#9ad45a'; ctx.fillRect(x + 4, y - 5 - (Math.floor(t / 200) % 2), 1, 2); }
  ctx.restore();
};
/* Sleeping tent: the Warrior crawls inside a little pixel tent and Z's drift out of the doorway.
   Reacts to snow (roof), rain (drips) and night (a soft lantern glow inside). Character-grid coordinates. */
W.drawTent = function (ctx, x, y, t, env) {
  const E = normEnv(env || {}), w = 30, h = 20, x0 = Math.round(x), y0 = Math.round(y);
  const P = (c, X, Y, ww, hh) => { ctx.fillStyle = c; ctx.fillRect(X, Y, ww, hh); };
  const dim = c => E.night ? W.hexMix(c, '#0a1038', .35) : c;
  ctx.save(); ctx.scale(2, 2);
  P('rgba(10,8,30,.28)', x0 - w / 2 - 2, y0, w + 4, 1); P('rgba(10,8,30,.14)', x0 - w / 2 - 4, y0 + 1, w + 8, .5);
  ctx.fillStyle = dim('#d8c8a0'); for (let k = 0; k < 8; k++) { ctx.fillRect(x0 - w / 2 - 4 + k * .5, y0 - 6 + k * .75, .5, .5); ctx.fillRect(x0 + w / 2 + 3.5 - k * .5, y0 - 6 + k * .75, .5, .5); }
  P(dim('#6a4a28'), x0 - w / 2 - 4.5, y0 - 1, 1, 2); P(dim('#6a4a28'), x0 + w / 2 + 3.5, y0 - 1, 1, 2);
  const body = dim('#d0763a'), side = dim('#a85a2a'), lite = dim('#ec9a58'), edge = '#2a1820';
  for (let j = 0; j < h; j++) {
    const half = (j + 1) / h * w / 2, yy = y0 - h + j;
    P(edge, x0 - half - .5, yy, half * 2 + 1, 1);
    P(body, x0 - half, yy, half, 1); P(side, x0, yy, half, 1);
    P(lite, x0 - half, yy, Math.min(1.5, half), 1);
    if (j % 5 === 4) { P(dim('#b8622e'), x0 - half, yy, half, .5); P(dim('#8a4a22'), x0, yy, half, .5); }
  }
  P(dim('#7a3e1c'), x0 - .5, y0 - h, 1, h);
  const dTop = Math.round(h * .38);
  for (let j = dTop; j < h; j++) { const f = (j - dTop) / (h - dTop), half = 1 + f * w * .2; P('#1c1220', x0 - half, y0 - h + j, half * 2, 1); }
  if (E.night) { ctx.globalAlpha = .45 + .1 * Math.sin(t / 500); for (let j = dTop + 4; j < h; j++) { const f = (j - dTop) / (h - dTop), half = f * w * .14; P('#ffb85a', x0 - half, y0 - h + j, half * 2, 1); } ctx.globalAlpha = 1; }
  for (let j = dTop; j < h; j++) { const f = (j - dTop) / (h - dTop), half = 1 + f * w * .2, yy = y0 - h + j; P(dim('#f0b070'), x0 - half - 1.5, yy, 1.5, 1); P(dim('#c0703a'), x0 + half, yy, 1.5, 1); }
  P(dim('#5a3a20'), x0 - w * .2 - 2, y0 - h * .35, 2, 1); P(dim('#5a3a20'), x0 + w * .2, y0 - h * .35, 2, 1);
  P(dim('#6a4f35'), x0 - 3, y0 - 2, 2.5, 2); P(dim('#6a4f35'), x0 + .5, y0 - 2, 2.5, 2); P(dim('#8a6c4a'), x0 - 3, y0 - 2, 2.5, .5); P(dim('#8a6c4a'), x0 + .5, y0 - 2, 2.5, .5);
  P(dim('#6a4a28'), x0 - .5, y0 - h - 4, 1, 4); const fl = Math.floor(t / 300) % 2;
  P(dim('#ffd84a'), x0 + .5, y0 - h - 4, 4, 1); P(dim('#ffd84a'), x0 + .5, y0 - h - 3, 3 - fl, 1);
  if (E.snow) for (let j = 0; j < 7; j++) { const half = (j + 1) / h * w / 2; P(j < 5 ? '#f6faff' : '#dce8f4', x0 - half - .5, y0 - h + j, half * 2 + 1, 1); }
  if (E.wet) for (let i = 0; i < 4; i++) { const ph = ((t / 700) + i * .25) % 1, s = i % 2 ? 1 : -1, dx = x0 + s * (w / 2 + .5); ctx.globalAlpha = 1 - ph; P('#bfe0ff', dx, y0 - 2 + ph * 3, .5, 1); ctx.globalAlpha = 1; }
  ctx.restore();
};
/* kept so any older calls still work; the bed is retired */
W.drawBedroll = function () { };
W.drawBlanket = function () { };
/* foreground weather (drawn after the warrior) */
W.drawSceneFront = function (ctx, env, t, state) {
  const E = normEnv(env);
  if (E.kind === 'rain' || E.kind === 'storm') {
    const n = E.kind === 'storm' ? 150 : 96, sp = E.kind === 'storm' ? .5 : .34, sl = E.kind === 'storm' ? .35 : .15;
    for (let i = 0; i < n; i++) {
      const x0 = (i * 37.7) % (PW + 30), y = ((i * 23.3) % PH + t * sp * (.8 + (i % 4) * .15)) % PH, x = ((x0 - y * sl) % (PW + 30) + PW + 30) % (PW + 30) - 10, big = i % 3 === 0;
      ctx.fillStyle = big ? 'rgba(210,235,255,.85)' : 'rgba(170,205,240,.6)'; ctx.fillRect(Math.round(x), Math.round(y), 1, big ? 6 : 4); ctx.fillRect(Math.round(x) - 1, Math.round(y) + (big ? 6 : 4), 1, 1);
    }
    for (let i = 0; i < 10; i++) { const ph = (t / 330 + i * .43) % 1; if (ph < .5) { const x = (i * 43 + Math.floor(t / 330) * 17) % PW, y = 190 + (i * 11) % 30, r = ph * 8; ctx.strokeStyle = 'rgba(220,238,255,' + (.7 - ph) + ')'; ctx.lineWidth = 1; ctx.strokeRect(Math.round(x - r), Math.round(y - r * .3), Math.round(r * 2), Math.max(1, Math.round(r * .6))); } }
  }
  if (E.kind === 'snow') {
    for (let i = 0; i < 90; i++) {
      const z = 1 + (i % 3) * .5, x = ((i * 29 + Math.sin(t / 700 + i) * 6 + t * .012 * z) % PW + PW) % PW, y = ((i * 17) % PH + t * .035 * z) % PH, s = i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1;
      ctx.fillStyle = i % 4 === 0 ? '#ffffff' : '#e6f0ff'; ctx.fillRect(Math.round(x), Math.round(y), s, s); if (s === 3) { ctx.fillRect(Math.round(x) - 1, Math.round(y) + 1, 5, 1); ctx.fillRect(Math.round(x) + 1, Math.round(y) - 1, 1, 5); ctx.clearRect(Math.round(x) + 1, Math.round(y) + 1, 1, 1); ctx.fillStyle = '#e6f0ff'; ctx.fillRect(Math.round(x) + 1, Math.round(y) + 1, 1, 1); }
    }
  }
  if (E.kind === 'fog') {
    for (let i = 0; i < 6; i++) { const x = ((t / 130 * (1 + i * .2)) + i * 50) % (PW + 140) - 100; const g = ctx.createLinearGradient(0, 100 + i * 16, 0, 120 + i * 16); g.addColorStop(0, 'rgba(235,240,245,0)'); g.addColorStop(.5, 'rgba(235,240,245,.28)'); g.addColorStop(1, 'rgba(235,240,245,0)'); ctx.fillStyle = g; ctx.fillRect(Math.round(x), 100 + i * 16, 140, 20); }
    ctx.fillStyle = 'rgba(230,236,240,.18)'; ctx.fillRect(0, 108, PW, 120);
  }
  if (E.hot && E.kind === 'clear' && !E.night) {
    ctx.fillStyle = 'rgba(255,170,60,.08)'; ctx.fillRect(0, 0, PW, PH);
    for (let i = 0; i < 9; i++) { const y = 140 + i * 8, off = Math.round(Math.sin(t / 220 + i) * 3); ctx.fillStyle = 'rgba(255,240,200,.22)'; ctx.fillRect(20 + off + i * 28, y, 22, 1); ctx.fillRect(140 + off - i * 14, y + 3, 18, 1); }
  }
  if (E.cold && !E.night && E.kind !== 'snow') { ctx.fillStyle = 'rgba(120,170,255,.07)'; ctx.fillRect(0, 0, PW, PH); }
  if (E.night) { ctx.fillStyle = 'rgba(8,12,50,.16)'; ctx.fillRect(0, 0, PW, PH); } else if (E.dusk) { ctx.fillStyle = 'rgba(255,110,70,.06)'; ctx.fillRect(0, 0, PW, PH); }
  if (state && state.flash > 0) {
    ctx.fillStyle = 'rgba(255,255,255,' + Math.min(.85, state.flash) + ')'; ctx.fillRect(0, 0, PW, PH);
    if (state.flash > .5) { let bx = (state.boltX || 50) * 2; ctx.fillStyle = '#fff6a0'; const br = []; for (let y = 0; y < 130; y += 6) { bx += (y % 12 ? 6 : -6) + Math.sin(y) * 2; ctx.fillRect(bx, y, 3, 6); if (y % 36 === 30) br.push([bx, y]); } ctx.fillStyle = '#ffe97a'; br.forEach(b => { for (let k = 0; k < 4; k++) ctx.fillRect(b[0] + k * 4, b[1] + k * 4, 2, 4); }); }
  }
};

/* ---------- particles (positions in character grid; drawn at 2x) ---------- */
W.Particles = {
  list: [],
  add(p) { p.life = p.life || 1000; p.max = p.life; p.vx = p.vx || 0; p.vy = p.vy || 0; p.g = p.g || 0; this.list.push(p); if (this.list.length > 160) this.list.shift(); },
  burst(kind, x, y, n, o) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = (o && o.speed || 25) * (.4 + Math.random() * .8); this.add(Object.assign({ kind, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 10, g: 40, life: 700 + Math.random() * 500 }, o || {})); } },
  update(dt) { const s = dt / 1000; this.list = this.list.filter(p => { p.life -= dt; p.x += p.vx * s; p.y += p.vy * s; p.vy += p.g * s; return p.life > 0; }); },
  draw(ctx, t) {
    ctx.save(); ctx.scale(2, 2);
    for (const p of this.list) {
      const a = p.life / p.max, x = Math.round(p.x), y = Math.round(p.y);
      if (a < .25 && Math.floor(t / 70) % 2) continue;
      switch (p.kind) {
        case 'heart': W.blit(ctx, W.MINI.heart, x, y); break;
        case 'star': W.blit(ctx, W.MINI.star, x - 2, y - 2); break;
        case 'sparkle': W.blit(ctx, W.MINI.sparkle, x, y, null, p.col || '#fff'); break;
        case 'note': W.blit(ctx, W.MINI.note, x, y, null, p.col || '#ffd84a'); break;
        case 'drop': W.blit(ctx, W.MINI.drop, x, y); break;
        case 'tear': ctx.fillStyle = '#7ec8ff'; ctx.fillRect(x, y, 1, 2); break;
        case 'zzz': ctx.globalAlpha = Math.min(1, a * 1.5); W.blit(ctx, W.MINI.Z, x + .5, y + .5, null, '#2a2458'); W.blit(ctx, W.MINI.Z, x, y, null, '#e8ecff'); ctx.globalAlpha = 1; break;
        case 'puff': ctx.globalAlpha = a; W.blit(ctx, W.MINI.puff, x, y, null, '#f4f8ff'); ctx.globalAlpha = 1; break;
        case 'anger': W.blit(ctx, W.MINI.anger, x, y); break;
        case 'plus': W.blit(ctx, W.MINI.plus, x, y); break;
        case 'coin': W.blit(ctx, W.MINI.coin, x, y); break;
        case 'ring': { ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.lineWidth = .5; const r = (1 - a) * (p.r || 24) + 2; ctx.strokeRect(Math.round(p.x - r) + .25, Math.round(p.y - r * .5) + .25, Math.round(r * 2), Math.round(r)); break; }
        case 'dust': ctx.globalAlpha = a; ctx.fillStyle = '#e8d8b8'; ctx.fillRect(x, y, 2, 2); ctx.globalAlpha = 1; break;
        case 'crumb': ctx.fillStyle = p.col || '#d9a860'; ctx.fillRect(x, y, 1, 1); break;
        case 'bubble': W.blit(ctx, W.MINI.ring, x, y, null, '#bfe9ff'); break;
        case 'conf': ctx.fillStyle = p.col; ctx.fillRect(x, y, 2, 2); break;
        case 'q': W.blit(ctx, ['.www.', 'w...w', '...w.', '..w..', '.....', '..w..'], x, y, null, '#fff'); break;
        case 'excl': W.blit(ctx, W.MINI.exclaim, x, y, null, '#ffd84a'); break;
        case 'splash': ctx.fillStyle = '#bfe3ff'; ctx.fillRect(x, y, 1, 1); ctx.fillRect(x - 1, y + 1, 1, 1); ctx.fillRect(x + 1, y + 1, 1, 1); break;
        case 'ball': W.disc(ctx, x, y, 2, '#ff5a5a'); ctx.fillStyle = '#fff'; ctx.fillRect(x - 1, y - 1, 1, 1); break;
        case 'bolt': W.blit(ctx, ['.yy', 'yy.', '.yy', 'yy.'], x, y); break;
        case 'skull': W.blit(ctx, W.MINI.skullm, x, y); break;
        case 'food': W.drawMini(ctx, p.item, x, y); break;
      }
    }
    ctx.restore();
  },
  clear() { this.list = []; }
};
;

/* ===================================== FILE: scene2.js ===================================== */
try {
/* Warrior — extra landscapes (7 more): Cherry Blossom Shrine, Mystic Swamp, Jungle Temple, Harvest Farm,
   Haunted Hollow, Sky Isles, Champion's Arena. Each reacts to weather and time of day. Uses helpers from scene.js. */
(function () {
  'use strict';
  W.LANDSCAPES.push(
    { id: 'shrine', name: 'Cherry Blossom Shrine', icon: '🌸', desc: 'Pagoda, torii gate and drifting petals.' },
    { id: 'swamp', name: 'Mystic Swamp', icon: '🐸', desc: 'Mossy bog, wisps and glowing mushrooms.' },
    { id: 'jungle', name: 'Jungle Temple', icon: '🦜', desc: 'Vines, a waterfall and an ancient temple.' },
    { id: 'farm', name: 'Harvest Farm', icon: '🌾', desc: 'Barn, scarecrow, pumpkins and wheat.' },
    { id: 'graveyard', name: 'Haunted Hollow', icon: '👻', desc: 'Crooked mansion, old graves and bats.' },
    { id: 'sky', name: 'Sky Isles', icon: '☁️', desc: 'Floating islands above a sea of clouds.' },
    { id: 'arena', name: "Champion's Arena", icon: '⚔️', desc: 'Stone colosseum, banners and torches.' }
  );
  SKY_TWEAK.shrine = ['#ffd0e0', .16]; SKY_TWEAK.swamp = ['#6a9a78', .34]; SKY_TWEAK.jungle = ['#8fe0a0', .14]; SKY_TWEAK.farm = ['#ffe2a8', .14];
  SKY_TWEAK.graveyard = ['#6a5a8a', .45]; SKY_TWEAK.sky = ['#bfe8ff', .12]; SKY_TWEAK.arena = ['#ffd8a0', .1];

  const R = fr, EL = ellipse, DC = disc;
  const line = (c, x0, y0, x1, y1, col, th = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) R(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, th, th, col); };
  const spr = (w, h, fn) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; fn(cv.getContext('2d')); return cv; };

  /* ---------- shared pieces ---------- */
  function torii(c, T, x, yb) {
    const red = T('#d6402c'), redD = T('#9a2a1e'), redL = T('#f27a5a'), blk = T('#2a2226'), blkL = T('#5a5058');
    for (const s of [-1, 1]) { const px = x + s * 17 - 2; R(c, px, yb - 40, 4, 40, red); R(c, px, yb - 40, 1, 40, redL); R(c, px + 3, yb - 40, 1, 40, redD); R(c, px - 1, yb - 3, 6, 3, blk); R(c, px - 1, yb - 3, 6, 1, blkL); }
    R(c, x - 21, yb - 31, 42, 3, red); R(c, x - 21, yb - 31, 42, 1, redL); R(c, x - 21, yb - 29, 42, 1, redD);
    R(c, x - 3, yb - 40, 6, 9, redD); R(c, x - 2, yb - 39, 4, 7, T('#e8c84a'));
    for (let k = -27; k <= 27; k++) { const lift = Math.pow(Math.abs(k) / 27, 2.2) * 6; R(c, x + k, yb - 47 - lift, 1, 4, blk); R(c, x + k, yb - 47 - lift, 1, 1, blkL); R(c, x + k, yb - 43 - lift, 1, 2, red); }
  }
  function pagoda(c, T, x, yb, lit) {
    const wall = T('#f0e4cc'), wallD = T('#c8b898'), post = T('#a8322a'), roof = T('#3a3448'), roofL = T('#6a6488'), roofD = T('#262234'), gold = T('#e8c04a');
    let y = yb; const tiers = 4;
    for (let i = 0; i < tiers; i++) {
      const w = 36 - i * 6, h = 9;
      R(c, x - w * .38, y - h, w * .76, h, wall); R(c, x + w * .38 - 5, y - h, 5, h, wallD); R(c, x - w * .38, y - h, 2, h, post); R(c, x + w * .38 - 2, y - h, 2, h, post);
      R(c, x - 2, y - h + 2, 4, 5, lit ? '#ffd46a' : T('#4a3a2e')); R(c, x - 2, y - h + 2, 4, 1, post);
      for (let j = 0; j < 6; j++) { const ww = w + 8 - j * (w * .1); R(c, x - ww / 2, y - h - 6 + j, ww, 1, j === 0 ? roofL : j > 3 ? roofD : roof); }
      R(c, x - w / 2 - 5, y - h - 7, 4, 2, roof); R(c, x + w / 2 + 1, y - h - 7, 4, 2, roof); R(c, x - w / 2 - 6, y - h - 8, 2, 1, roofL); R(c, x + w / 2 + 4, y - h - 8, 2, 1, roofL);
      y -= h + 4;
    }
    R(c, x - .5, y - 10, 1.5, 10, gold); for (let k = 0; k < 4; k++) R(c, x - 2 + k * .3, y - 9 + k * 2, 4 - k * .6, 1, gold); R(c, x - .5, y - 12, 1.5, 3, T('#fff3a0'));
  }
  function lanternStone(c, T, x, yb, lit) {
    const st = T('#a8a4a0'), sd = T('#78746e'), sl = T('#d0ccc6');
    R(c, x - 3, yb - 4, 6, 4, sd); R(c, x - 1.5, yb - 12, 3, 8, st); R(c, x - 5, yb - 14, 10, 3, sd); R(c, x - 4, yb - 20, 8, 6, lit ? '#ffcf70' : T('#3a3a48')); R(c, x - 4, yb - 20, 8, 1, st); R(c, x - 4, yb - 15, 8, 1, st); R(c, x - 6, yb - 23, 12, 3, st); R(c, x - 6, yb - 23, 12, 1, sl); R(c, x - 3, yb - 25, 6, 2, sd); R(c, x - 1, yb - 27, 2, 2, sl);
    if (lit) { c.globalAlpha = .18; DC(c, x, yb - 17, 12, '#ffcf70'); c.globalAlpha = 1; }
  }
  function sakura(c, T, x, yb, s, E, rnd) {
    const tr = T('#5a3a2e'), trl = T('#7a5444'), trd = T('#3e261c');
    R(c, x - 3 * s, yb - 30 * s, 6 * s, 30 * s, tr); R(c, x - 3 * s, yb - 30 * s, 1.5 * s, 30 * s, trl); R(c, x + 1.5 * s, yb - 30 * s, 1.5 * s, 30 * s, trd);
    line(c, x, yb - 22 * s, x - 15 * s, yb - 34 * s, tr, 2.4); line(c, x, yb - 24 * s, x + 16 * s, yb - 36 * s, tr, 2.4); line(c, x, yb - 28 * s, x - 3 * s, yb - 42 * s, tr, 2);
    const cols = ['#ff9ec0', '#ffb8d0', '#ff7aa8'], hi = '#ffe0ec';
    const blobs = [[0, -44, 14], [-14, -37, 11], [14, -39, 11], [-6, -52, 9], [8, -51, 9], [-20, -30, 8], [20, -32, 8], [0, -34, 12]];
    blobs.forEach((b, i) => DC(c, x + b[0] * s, yb + b[1] * s, b[2] * s, T(W.shade(cols[i % 3], -.2))));
    blobs.forEach((b, i) => DC(c, x + (b[0] - .6) * s, yb + (b[1] - .8) * s, b[2] * s * .88, T(cols[i % 3])));
    blobs.slice(0, 6).forEach(b => DC(c, x + (b[0] - 3) * s, yb + (b[1] - 3.5) * s, b[2] * s * .42, T(hi)));
    for (let i = 0; i < 34; i++) { const a = rnd() * 6.28, r = rnd() * 17 * s; R(c, x + Math.cos(a) * r, yb - 42 * s + Math.sin(a) * r * .8, 2, 1, T(rnd() < .5 ? '#ff5e94' : '#ffd0e0')); }
    if (E.snow) blobs.slice(0, 5).forEach(b => EL(c, x + b[0] * s, yb + (b[1] - b[2] * .62) * s, b[2] * s * .6, 2, '#f6faff'));
  }
  function mossTree(c, T, x, yb, h, w, depth = 0) {
    R(c, x - w / 2, yb - h, w, h, T('#3a3a2a', depth)); R(c, x - w / 2, yb - h, 2, h, T('#5a5a40', depth)); R(c, x + w / 2 - 2, yb - h, 2, h, T('#26261a', depth));
    for (let k = 0; k < 6; k++) R(c, x - w / 2 - 1 + k * (w / 5), yb - h + 8 + (k * 13) % 14, 1.5, 12 + (k * 7) % 22, T('#5a9a5e', depth));
    line(c, x, yb - h + 8, x - 16, yb - h - 4, T('#3a3a2a', depth), 2.4); line(c, x, yb - h + 12, x + 18, yb - h - 2, T('#3a3a2a', depth), 2.4);
  }
  function willow(c, T, x, yb, s, rnd) {
    R(c, x - 4 * s, yb - 42 * s, 8 * s, 42 * s, T('#4a3a2a')); R(c, x - 4 * s, yb - 42 * s, 2 * s, 42 * s, T('#6a5640')); R(c, x + 2 * s, yb - 42 * s, 2 * s, 42 * s, T('#2e2218'));
    line(c, x, yb - 36 * s, x - 22 * s, yb - 48 * s, T('#4a3a2a'), 3); line(c, x, yb - 38 * s, x + 24 * s, yb - 50 * s, T('#4a3a2a'), 3);
    for (let i = -22; i <= 24; i += 2) { const len = 24 + rnd() * 30, top = yb - (46 + Math.abs(i) * .2) * s; for (let j = 0; j < len * s; j++) R(c, x + i * s + Math.sin(j * .2 + i) * 1.2, top + j, 1.5, 1, j % 5 === 0 ? T('#8ac07a') : T(j % 2 ? '#4a8a4e' : '#3a7440')); }
    EL(c, x, yb - 50 * s, 28 * s, 6 * s, T('#3a7440'));
  }
  function bigLeaf(c, T, x, yb, s, flip, col) {
    for (let k = 0; k < 5; k++) { const a = -1.9 + k * .42; for (let u = 0; u < 22 * s; u += .7) { const w = Math.sin(u / (22 * s) * Math.PI) * 3.2 * s; R(c, x + Math.cos(a) * u * (flip ? -1 : 1) - w / 2, yb + Math.sin(a) * u * .9 + Math.pow(u / (22 * s), 2) * 6, w, 1, T(u % 3 < 1 ? col[1] : col[0])); } line(c, x, yb, x + Math.cos(a) * 20 * s * (flip ? -1 : 1), yb + Math.sin(a) * 18 * s + 6, T(col[2]), 1); }
  }
  function tombstone(c, T, x, yb, h, w, type, snow, lean) {
    const st = T('#9a9aa8'), sl = T('#c4c4d0'), sd = T('#6a6a7a'), mo = T('#5a8a5a');
    if (type === 'cross') { R(c, x - 2, yb - h, 4, h, st); R(c, x - 7, yb - h * .7, 14, 3.5, st); R(c, x - 2, yb - h, 1, h, sl); R(c, x + 1, yb - h, 1, h, sd); if (snow) R(c, x - 7, yb - h * .7 - 1, 14, 1.5, '#f6faff'); }
    else { for (let j = 0; j < h; j++) { const ww = j < 5 ? w - (5 - j) * 1.2 : w; R(c, x - ww / 2 + (lean ? j * .1 * lean : 0), yb - h + j, ww, 1, st); R(c, x - ww / 2 + (lean ? j * .1 * lean : 0), yb - h + j, 2, 1, sl); R(c, x + ww / 2 - 3 + (lean ? j * .1 * lean : 0), yb - h + j, 3, 1, sd); } R(c, x - 2, yb - h + 6, 4, 1, sd); R(c, x - 1, yb - h + 8, 2, 1, sd); R(c, x - 2, yb - h + 10, 4, 1, sd); if (snow) R(c, x - w / 2, yb - h, w, 2, '#f6faff'); }
    R(c, x - w / 2 - 2, yb - 2, w + 4, 2, sd); R(c, x - w / 2 - 1, yb - 2, 5, 2, mo);
  }
  function jack(c, T, x, yb, lit) { EL(c, x, yb - 4, 5.5, 4.5, T('#e8761e')); EL(c, x - 1, yb - 4.8, 4, 3.4, T('#ff9a3a')); R(c, x - .5, yb - 9.5, 1.5, 2.5, T('#4a6a2a')); const f = lit ? '#ffe45e' : T('#4a2a10'); R(c, x - 3, yb - 6, 2, 2, f); R(c, x + 1.5, yb - 6, 2, 2, f); R(c, x - 3, yb - 2.8, 6, 1.3, f); if (lit) { c.globalAlpha = .22; DC(c, x, yb - 4, 10, '#ff9a2a'); c.globalAlpha = 1; } }
  function pumpkin(c, T, x, yb, s, col) { EL(c, x, yb - 3 * s, 5 * s, 3.8 * s, T(W.shade(col, -.3))); EL(c, x - 1, yb - 3.3 * s, 4 * s, 3.4 * s, T(col)); for (const d of [-2, 0, 2]) R(c, x + d * s - .3, yb - 6 * s, .6, 5 * s, T(W.shade(col, -.35))); R(c, x - .5, yb - 7 * s, 1.6, 2 * s, T('#4a6a2a')); R(c, x - 3 * s, yb - 5 * s, 2 * s, 1, T(W.shade(col, .4))); }
  function cattail(c, T, x, yb, h) { R(c, x, yb - h, 1, h, T('#4a7a3a')); R(c, x - .5, yb - h - 4, 2, 5, T('#6a3a22')); R(c, x - .5, yb - h - 4, .5, 5, T('#8a5a3a')); }
  function lily(c, T, x, y, r, flower) { EL(c, x, y, r, r * .38, T('#2e6a34')); EL(c, x - .5, y - .4, r - 1, r * .3, T('#4a9a48')); R(c, x + r * .2, y - r * .1, r * .6, .8, T('#2a5a2c')); if (flower) { R(c, x - 1, y - 2, 2, 1.5, T('#ffb8d0')); R(c, x - .5, y - 2.8, 1, 1, T('#ffe0ec')); } }
  function wheatField(c, T, y0, y1, cols, rnd, bend) { for (let y = y0; y < y1; y++) { const f = (y - y0) / (y1 - y0), row = Math.floor(f * f * 16); const cc = row % 2 ? cols[0] : cols[1]; R(c, 0, y, PW, 1, T(cc)); if (row % 2) { for (let x = 0; x < PW; x += 2 + Math.floor((1 - f) * 2)) { if ((x + y) % 4 < 2) R(c, x, y, 1, 1, T(cols[2])); } } } }

  /* ====================== SHRINE ====================== */
  B.shrine = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night || E.dusk;
    ridge(c, T, HZ + 4, 74, 2.9, '#a3b3d8', .62, { peaky: true, snow: true, snowLine: .5 });
    ridge(c, T, HZ + 8, 34, 5.7, '#8aa6c8', .45, { rough: true, snow });
    for (let i = 0; i < 40; i++) pine(c, T, rnd() * PW, HZ + 10, 9 + rnd() * 9, 7, snow, .5, .8);
    EL(c, 62, HZ + 17, 84, 17, T(pk(E, '#7cc86a', '#b4b85a', '#5c9a82', '#e8eff7'), .1)); EL(c, 58, HZ + 12, 64, 8, T(W.shade(pk(E, '#7cc86a', '#b4b85a', '#5c9a82', '#e8eff7'), .12), .1));
    pagoda(c, T, 56, HZ + 15, lit); P.pagoda = { x: 56, y: HZ - 50 };
    for (let i = 0; i < 14; i++) pine(c, T, 100 + i * 9 + rnd() * 4, HZ + 18, 14 + rnd() * 8, 9, snow, .28, 1);
    groundBands(c, T, HZ + 18, gcols(E, ['#84cc72', '#70ba5e', '#5ca64e', '#4a9042'], ['#b8bc62', '#a4a853', '#909444', '#7c8038'], ['#6aa88c', '#5a967c', '#4a846c', '#3c725c'], SNOW_G), rnd);
    if (!snow) for (let i = 0; i < 160; i++) { const x = rnd() * PW, y = HZ + 22 + rnd() * 70; R(c, x, y, 1, 1, T(['#ffb8d0', '#ff9ec0', '#ffe0ec'][i % 3])); }
    torii(c, T, 178, HZ + 44); P.torii = { x: 178, y: HZ + 44 };
    /* stone path with slabs */
    pathBand(c, T, rnd, snow ? ['#dfe6ef', '#c4d0e0', '#a8b8cc'] : ['#d6cfc2', '#b4ac9e', '#968e80'], { rocks: '#8a8478' });
    for (let k = 0; k < 9; k++) { const x = 4 + k * 30 + (k % 2) * 6; for (let y = 182; y < 212; y += 8) { R(c, x + ((y / 8 | 0) % 2) * 10, y, 22, 1, T('#8a8274')); R(c, x + ((y / 8 | 0) % 2) * 10, y, 1, 8, T('#8a8274')); } }
    lanternStone(c, T, 112, HZ + 56, lit); lanternStone(c, T, 240, HZ + 66, lit);
    /* koi pond */
    P.pond = { x: 150, y: 219, rx: 34, ry: 5 }; EL(c, 150, 219, 36, 6.5, T('#8a8274')); EL(c, 150, 219, 34, 5.5, E.cold || snow ? T('#bfe6f6') : T(E.wet ? '#3a6a8a' : '#4aa8d0')); EL(c, 146, 218, 20, 2.4, T(E.cold || snow ? '#e6f8ff' : '#7ad0f0')); lily(c, T, 132, 220, 4, true); lily(c, T, 166, 218, 3.4, false);
    sakura(c, T, 22, 200, 1.4, E, rnd); sakura(c, T, 236, 190, 1.15, E, rnd);
    rock(c, T, 80, 226, 20, 9, '#8a8a98', snow); bush(c, T, 222, 226, 28, E.hot ? '#9aa23a' : '#4a9a58', 0, snow ? null : ['#ffb8d0', '#ffe0ec']);
    if (!E.wet && !snow) for (let i = 0; i < 16; i++) R(c, 6 + rnd() * 244, 200 + rnd() * 26, 2, 1, T('#ffc8dc'));
  };
  ANIM.shrine = function (c, E, t, X, P) {
    if (!E.wet && E.kind !== 'storm') { const n = E.snow ? 0 : 46; for (let i = 0; i < n; i++) { const sp = .02 + (i % 4) * .008, x = ((i * 37 + t * sp + Math.sin(t / 900 + i) * 8) % (PW + 30)) - 10, y = ((i * 29 + t * (.02 + (i % 3) * .01)) % (PH + 10)); R(c, x, y, 2, 1, E.night ? '#b890a8' : (i % 3 ? '#ffb8d0' : '#ffe0ec')); if (i % 5 === 0) R(c, x + 1, y + 1, 1, 1, E.night ? '#9a7088' : '#ff8fb8'); } }
    if (P.pond) { for (let k = 0; k < 2; k++) { const ph = (t / 3000 + k * .5) % 1, kx = P.pond.x - 18 + ph * 36, ky = P.pond.y + Math.sin(ph * 6.28 * 2 + k) * 1.6 - 1; R(c, kx, ky, 4, 2, E.night ? '#a85a28' : '#ff8a3a'); R(c, kx + (k ? -1 : 4), ky + .5, 1.5, 1, E.night ? '#a85a28' : '#ffa860'); R(c, kx + 1, ky, 1, 1, '#fff'); } const g = (t / 900) % 1; c.strokeStyle = 'rgba(255,255,255,' + (.5 - g * .5) + ')'; c.lineWidth = 1; c.strokeRect(P.pond.x + 6 - g * 8, P.pond.y - g * 2.5, g * 16, g * 5); }
    if (E.night || E.dusk) { [112, 240].forEach((lx, i) => { const fl = .12 + .04 * Math.sin(t / 130 + i * 2); c.globalAlpha = fl; DC(c, lx, 160 + (i ? 10 : 0), 18, '#ffcf70'); c.globalAlpha = 1; }); if (P.pagoda) { c.globalAlpha = .1 + .03 * Math.sin(t / 300); DC(c, P.pagoda.x, P.pagoda.y + 50, 30, '#ffcf70'); c.globalAlpha = 1; } }
    if (!E.night && !E.wet && E.kind === 'clear') for (let i = 0; i < 3; i++) { const bx = ((t / 32 + i * 80) % (PW + 30)) - 10, by = 176 + (i * 13) % 34 + Math.sin(t / 300 + i * 2) * 5, f = Math.floor(t / 140 + i) % 2; const col = ['#ffd84a', '#ff9ec0', '#ffffff'][i]; R(c, bx - 2, by - f, 2, 2, col); R(c, bx + 1, by - f, 2, 2, col); R(c, bx, by, 1, 2, '#2a2a3a'); }
  };

  /* ====================== SWAMP ====================== */
  B.swamp = function (c, E, T, rnd, P) {
    const lit = E.night || E.dusk, snow = E.snow, froz = snow || E.cold;
    ridge(c, T, HZ + 18, 62, 3.3, '#2a4a3a', .52, { rough: true, down: 12 }); ridge(c, T, HZ + 18, 44, 6.1, '#1f3a2e', .36, { rough: true, down: 12 });
    const swTree = (x, yb, h, w, d) => {
      R(c, x - w / 2, yb - h, w, h, T('#33332a', d)); R(c, x - w / 2, yb - h, 2, h, T('#52523e', d)); R(c, x + w / 2 - 2, yb - h, 2, h, T('#1e1e16', d));
      line(c, x, yb - h * .7, x - 16, yb - h * .86, T('#33332a', d), 2.6); line(c, x, yb - h * .78, x + 18, yb - h * .94, T('#33332a', d), 2.6);
      [[0, -h - 2, 16], [-15, -h * .86 - 2, 11], [17, -h * .94 - 2, 11], [-6, -h - 8, 10]].forEach(q => DC(c, x + q[0], yb + q[1], q[2], T('#2a5a40', d + .05)));
      [[0, -h - 3, 12], [-14, -h * .86 - 3, 8]].forEach(q => DC(c, x + q[0] - 1, yb + q[1] - 1, q[2] * .8, T('#3a7a52', d + .05)));
      for (let m = -16; m <= 18; m += 3) { const len = 18 + ((m * 13) & 15) + (d < .45 ? 10 : 0); for (let j = 0; j < len; j++) R(c, x + m + Math.sin(j * .25 + m) * 1.1, yb - h * .8 + j, 1.4, 1, j % 5 === 0 ? T('#9ac89a', d) : T(j % 2 ? '#5a8a62' : '#487650', d)); }
    };
    for (let i = 0; i < 9; i++) swTree(14 + i * 29 + rnd() * 10, HZ + 18, 62 + rnd() * 34, 5 + rnd() * 3, .5);
    for (let i = 0; i < 4; i++) swTree(40 + i * 62 + rnd() * 16, HZ + 24, 78 + rnd() * 30, 8 + rnd() * 3, .32);
    /* water */
    const wTop = HZ + 16, wBot = 190;
    for (let y = wTop; y < wBot; y++) { const f = (y - wTop) / (wBot - wTop); R(c, 0, y, PW, 1, froz ? T(W.hexMix('#cfe6ee', '#9cc2d2', f)) : T(W.hexMix('#3f7f7a', '#1c4650', f))); }
    for (let i = 0; i < 90; i++) { const x = rnd() * PW, y = wTop + 3 + rnd() * (wBot - wTop - 8); R(c, x, y, 3 + rnd() * 9, 1, T(froz ? '#f2fbff' : i % 3 ? '#6ab4ae' : '#8ad0c8')); }
    for (let i = 0; i < 14; i++) { const x = rnd() * PW; R(c, x, wTop + 1, 1, 6 + rnd() * 10, T(froz ? '#dff1f8' : '#3a7a62')); }
    if (froz) for (let i = 0; i < 12; i++) line(c, rnd() * PW, wTop + 8 + rnd() * 30, rnd() * PW, wTop + 8 + rnd() * 30, '#9cc0d0', 1);
    for (let i = 0; i < 14; i++) lily(c, T, 12 + rnd() * 230, wTop + 8 + rnd() * 26, 4 + rnd() * 3, i % 4 === 0);
    for (let i = 0; i < 9; i++) cattail(c, T, rnd() * PW, wTop + 8 + rnd() * 6, 12 + rnd() * 10);
    /* log */
    R(c, 70, wTop + 26, 36, 5, T('#5a4228')); R(c, 70, wTop + 26, 36, 1, T('#8a6a40')); EL(c, 70, wTop + 28.5, 1.8, 2.8, T('#c9a068')); R(c, 90, wTop + 24, 4, 3, T('#4a7a38'));
    /* witch hut on stilts */
    const hx = 204, hy = wTop + 40;
    for (const k of [-1, 1]) for (let j = 0; j < 14; j++) R(c, hx + k * 14 - 1, hy - 14 + j + 6, 2, 1, T('#3a2a1a'));
    R(c, hx - 20, hy - 8, 40, 3, T('#5a4228')); R(c, hx - 18, hy - 32, 36, 24, T('#6a5238')); for (let j = 0; j < 24; j += 4) { R(c, hx - 18, hy - 32 + j, 36, 1, T('#8a6a46')); R(c, hx - 18, hy - 29 + j, 36, 1, T('#3e2e1c')); }
    for (let j = 0; j < 16; j++) { const w = 46 - j * 2.7; R(c, hx - w / 2, hy - 48 + j, w, 1, j % 3 === 2 ? T('#2a3a2a') : T('#3a4e36')); } R(c, hx + 2, hy - 56, 5, 8, T('#3a4e36')); R(c, hx - 2, hy - 50, 6, 3, T('#5a8a52'));
    R(c, hx - 12, hy - 26, 9, 9, lit ? '#9dff7a' : T('#2a4a38')); R(c, hx - 12, hy - 26, 9, 1, T('#3e2e1c')); R(c, hx - 8, hy - 26, 1, 9, T('#3e2e1c')); R(c, hx + 4, hy - 24, 8, 16, T('#3a2818')); R(c, hx + 4, hy - 24, 8, 1, T('#5a4228')); R(c, hx + 9, hy - 16, 1.5, 1.5, '#d8b84a');
    R(c, hx + 20, hy - 18, 1, 8, T('#3a2a1a')); R(c, hx + 18, hy - 12, 5, 6, lit ? '#9dff7a' : T('#4a6a50')); P.hut = { x: hx, y: hy };
    willow(c, T, 20, 214, 1.1, rnd); willow(c, T, 246, 200, .8, rnd);
    const gcol = froz ? SNOW_G : ['#4a6a3a', '#3e5c34', '#32502c', '#284422'];
    groundBands(c, T, wBot - 2, gcol, rnd);
    pathBand(c, T, rnd, froz ? ['#dfe8f3', '#c4d3e5', '#aabcd2'] : ['#7a5a3a', '#5e4228', '#46301c'], { y0: 180, y1: 214 });
    for (let y = 184; y < 212; y += 5) { R(c, 0, y, PW, 1, T('#3e2a18')); R(c, 0, y + 1, PW, 1, T('#8a6a44')); for (let x = (y / 5 | 0) % 2 * 17; x < PW; x += 34) R(c, x, y, 1, 5, T('#3e2a18')); }
    P.mush = []; [[40, 220, 1.2], [116, 224, 1], [212, 216, 1.3], [160, 228, .9]].forEach(m => { const [x, y, s] = m; P.mush.push([x, y - 6 * s]); R(c, x - 1.2 * s, y - 5 * s, 2.4 * s, 5 * s, T('#c8d8c0')); ellipse(c, x, y - 6.4 * s, 5.4 * s, 3.4 * s, T('#2a9a8a')); ellipse(c, x - .8 * s, y - 7 * s, 3.6 * s, 1.8 * s, T('#5affd0')); [[-2, -7], [2, -6.5]].forEach(d => R(c, x + d[0] * s, y + d[1] * s, 1.2 * s, 1.2 * s, '#e6fff4')); });
    stipple(c, T, rnd, 192, 226, 120, '#2a4a24', 0, 1); stipple(c, T, rnd, 192, 226, 70, '#6aa05a', 0, 1);
    if (snow) { stipple(c, T, rnd, 192, 226, 60, '#ffffff', 0, 2); }
  };
  ANIM.swamp = function (c, E, t, X, P) {
    const dark = E.night || E.dusk || E.kind === 'fog' || E.kind === 'storm' || E.kind === 'rain';
    const mistA = E.kind === 'fog' ? .3 : .16; for (let i = 0; i < 4; i++) { const x = ((t / (140 + i * 30)) + i * 70) % (PW + 160) - 100; const g = c.createLinearGradient(0, 150 + i * 10, 0, 170 + i * 10); g.addColorStop(0, 'rgba(200,230,210,0)'); g.addColorStop(.5, 'rgba(200,230,210,' + mistA + ')'); g.addColorStop(1, 'rgba(200,230,210,0)'); c.fillStyle = g; c.fillRect(Math.round(x), 150 + i * 10, 150, 20); }
    if (dark) for (let i = 0; i < 9; i++) { const x = 20 + ((i * 61 + Math.sin(t / 1300 + i) * 24 + t * .008 * (i % 2 ? 1 : -1)) % 216 + 216) % 216, y = 120 + (i * 23) % 70 + Math.sin(t / 700 + i * 2) * 7, a = .45 + .4 * Math.sin(t / 380 + i * 1.7); c.globalAlpha = a * .3; DC(c, x, y, 5, '#6affc0'); c.globalAlpha = a; R(c, x - 1, y - 1, 2, 2, '#c8fff0'); R(c, x, y, 1, 1, '#ffffff'); c.globalAlpha = a * .4; for (let k = 1; k < 5; k++) R(c, x - k * 2 * (i % 2 ? 1 : -1), y + k * .8, 1, 1, '#6affc0'); c.globalAlpha = 1; }
    if (E.night && P.mush) P.mush.forEach((m, i) => { c.globalAlpha = .3 + .22 * Math.sin(t / 700 + i * 1.3); DC(c, m[0], m[1], 10, '#5affd0'); c.globalAlpha = 1; });
    for (let i = 0; i < 6; i++) { const ph = (t / 2600 + i * .17) % 1, x = 30 + i * 36 + Math.sin(i) * 6, y = 188 - ph * 36; c.globalAlpha = (1 - ph) * .7; R(c, x + Math.sin(ph * 9 + i) * 2, y, 1.5, 1.5, '#bfffe8'); c.globalAlpha = 1; }
    const fj = Math.floor(t / 4200) % 2, ph = (t % 4200) / 4200, fx = 118 + (fj ? -1 : 1) * (ph < .1 ? ph * 40 : 4), fy = 160 - (ph < .1 ? Math.sin(ph / .1 * Math.PI) * 9 : 0); R(c, fx - 3, fy, 7, 4, E.night ? '#2a5a2a' : '#4aa84a'); R(c, fx - 2, fy - 2, 2, 2, E.night ? '#2a5a2a' : '#4aa84a'); R(c, fx + 2, fy - 2, 2, 2, E.night ? '#2a5a2a' : '#4aa84a'); R(c, fx - 2, fy - 2, 1, 1, '#fff'); R(c, fx + 3, fy - 2, 1, 1, '#fff'); R(c, fx - 1, fy + 3, 5, 1, '#a8e8a8'); if (Math.floor(t / 3000) % 2 && ph > .5 && ph < .6) { c.globalAlpha = .9; DC(c, fx + 1, fy + 2, 2.5, '#9ad89a'); c.globalAlpha = 1; }
    if (E.wet) for (let i = 0; i < 12; i++) { const ph2 = (t / 400 + i * .31) % 1, x = (i * 43 + Math.floor(t / 400) * 11) % PW, y = 150 + (i * 17) % 36, r = ph2 * 6; c.strokeStyle = 'rgba(220,240,230,' + (.7 - ph2) + ')'; c.lineWidth = 1; c.strokeRect(Math.round(x - r), Math.round(y - r * .3), Math.round(r * 2), Math.max(1, Math.round(r * .6))); }
    else for (let i = 0; i < 3; i++) { const ph2 = (t / 2400 + i * .33) % 1, x = 40 + i * 80 + Math.sin(i * 7) * 20, y = 160 + i * 9, r = ph2 * 9; c.strokeStyle = 'rgba(220,240,230,' + (.45 - ph2 * .45) + ')'; c.lineWidth = 1; c.strokeRect(Math.round(x - r), Math.round(y - r * .3), Math.round(r * 2), Math.max(1, Math.round(r * .6))); }
    if (P.hut && (E.night || E.dusk || E.kind !== 'clear')) { c.globalAlpha = .14 + .05 * Math.sin(t / 160); DC(c, P.hut.x - 8, P.hut.y - 22, 22, '#9dff7a'); c.globalAlpha = 1; }
  };

  /* ====================== JUNGLE ====================== */
  B.jungle = function (c, E, T, rnd, P) {
    const lit = E.night || E.dusk, snow = E.snow;
    ridge(c, T, HZ + 6, 60, 2.2, '#4a8a6a', .62, { rough: true }); ridge(c, T, HZ + 10, 38, 5.4, '#3a7a58', .46, { rough: true });
    /* temple */
    const tx = 150, ty = HZ + 16, tiers = 6;
    for (let i = 0; i < tiers; i++) { const w = 92 - i * 13, h = 8, y = ty - i * h; R(c, tx - w / 2, y - h, w, h, T('#7e8f72', 0)); R(c, tx - w / 2, y - h, w, 1, T('#a8b99a', 0)); R(c, tx + w / 2 - 7, y - h, 7, h, T('#4a5a48', 0)); for (let k = 0; k < w; k += 9) R(c, tx - w / 2 + k + (i % 2) * 4, y - h + 3, 5, 1, T('#566652', 0)); for (let k = 0; k < 5; k++) R(c, tx - w / 2 + 4 + rnd() * (w - 10), y - h, 3, 1.5, T('#4a8a4a', 0)); }
    R(c, tx - 6, ty - 44, 12, 44, T('#566652', 0)); for (let j = 0; j < 44; j += 3) R(c, tx - 6, ty - 44 + j, 12, 1, T('#7e8f72', 0));
    R(c, tx - 17, ty - 62, 34, 20, T('#7e8f72', 0)); R(c, tx - 17, ty - 62, 34, 2, T('#a8b99a', 0)); R(c, tx + 10, ty - 62, 7, 20, T('#4a5a48', 0)); R(c, tx - 17, ty - 64, 34, 2, T('#566652', 0)); R(c, tx - 7, ty - 56, 14, 14, T('#1a2a22')); P.glyph = { x: tx, y: ty - 49 }; R(c, tx - 6, ty - 55, 12, 1, T('#3a5a4a'));
    for (let k = -1; k <= 1; k += 2) { R(c, tx + k * 12 - 2, ty - 70, 4, 6, T('#566652', 0)); }
    /* waterfall cliff on the left */
    for (let x = 0; x < 78; x++) { const h = 96 - Math.abs(x - 40) * .55 + Math.sin(x * .4) * 3; R(c, x, HZ + 14 - h, 1, h, T('#5a6a5a', .18)); if (x % 3 === 0) R(c, x, HZ + 14 - h + (x * 7) % 40, 1, 6, T('#3a4a3c', .18)); R(c, x, HZ + 14 - h, 1, 3, T('#4a9a4a', .18)); }
    P.fall = { x: 26, w: 18, y0: HZ + 14 - 70, y1: HZ + 24 }; R(c, 26, P.fall.y0, 18, P.fall.y1 - P.fall.y0, T('#bfe8f0')); R(c, 26, P.fall.y0, 2, P.fall.y1 - P.fall.y0, T('#e6f8ff')); R(c, 42, P.fall.y0, 2, P.fall.y1 - P.fall.y0, T('#8ac0d0'));
    EL(c, 36, HZ + 26, 26, 5, T('#6ab8c8')); EL(c, 36, HZ + 25, 22, 3.5, T('#9ad8e4'));
    for (let i = 0; i < 26; i++) { const x = rnd() * PW; if (x > 14 && x < 60) continue; mossTree(c, T, x, HZ + 16, 40 + rnd() * 40, 5 + rnd() * 3, .4 + rnd() * .1); ellipse(c, x, HZ + 16 - 40 - rnd() * 30, 14 + rnd() * 8, 7, T('#2f8a4a', .4)); }
    groundBands(c, T, HZ + 16, snow ? SNOW_G : E.hot ? ['#4aa04a', '#3e8e40', '#327e38', '#286c30'] : ['#3a9a4a', '#2e8a40', '#247a38', '#1c6a30'], rnd);
    /* stream */
    for (let y = HZ + 26; y < HZ + 44; y++) { const f = (y - HZ - 26) / 18; R(c, 0, y, PW, 1, snow || E.cold ? T(W.hexMix('#d8eef6', '#a8c8d8', f)) : T(W.hexMix('#5ab8c8', '#2e8aa0', f))); } for (let i = 0; i < 40; i++) R(c, rnd() * PW, HZ + 27 + rnd() * 16, 3 + rnd() * 5, 1, T('#bff0f8'));
    for (let i = 0; i < 6; i++) { EL(c, 70 + i * 28, HZ + 42, 6, 2.6, T('#8a8a8a')); EL(c, 70 + i * 28 - 1, HZ + 41.2, 5, 1.8, T('#aaaaaa')); }
    pathBand(c, T, rnd, snow ? ['#dfe8f3', '#c4d3e5', '#aabcd2'] : ['#9a7a4a', '#7a5c34', '#5e4424'], { y0: 180, y1: 214, rocks: '#6a6a62' });
    for (let i = 0; i < 40; i++) { const x = rnd() * PW, y = 176 + rnd() * 50; R(c, x, y, 1, 4, T('#1e7a38')); R(c, x + 1, y + 1, 1, 3, T('#38a850')); } 
    for (let i = 0; i < 24; i++) { const x = rnd() * PW, y = 190 + rnd() * 34, cc = ['#ff5a4a', '#ffb02a', '#ff6ab8', '#ffe45e'][i % 4]; if (!snow) { R(c, x, y, 2, 2, T(cc)); R(c, x, y + 2, 1, 2, T('#1e7a38')); } }
    bigLeaf(c, T, 12, 212, 1.2, false, ['#2e9a4a', '#44b85e', '#1e7a38']); bigLeaf(c, T, 244, 218, 1.35, true, ['#2e9a4a', '#44b85e', '#1e7a38']); bigLeaf(c, T, 214, 196, .8, true, ['#3aa852', '#58c870', '#228a3e']);
    for (let i = 0; i < 12; i++) { const x = 6 + i * 22 + rnd() * 8, len = 20 + rnd() * 50; for (let j = 0; j < len; j++) R(c, x + Math.sin(j * .3 + i) * 1.5, j, 1.5, 1, j % 6 === 0 ? T('#7ad870') : T('#2e8a3e')); }
    for (let i = 0; i < 8; i++) ellipse(c, 10 + i * 36, 0, 22, 10 + (i % 3) * 3, T('#2a8a3e'));
  };
  ANIM.jungle = function (c, E, t, X, P) {
    if (P.fall) { for (let i = 0; i < 18; i++) { const x = P.fall.x + 1 + (i * 7) % (P.fall.w - 2), ph = ((t / 700) + i * .13) % 1, y = P.fall.y0 + ph * (P.fall.y1 - P.fall.y0); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(x, y, 1, 6); } for (let i = 0; i < 10; i++) { const ph = ((t / 1600) + i / 10) % 1; c.globalAlpha = (1 - ph) * .5; DC(c, 36 + Math.sin(i * 3 + ph * 4) * 14, P.fall.y1 - ph * 12, 3 + ph * 4, '#e6f8ff'); } c.globalAlpha = 1; }
    if (P.glyph) { const a = .35 + .3 * Math.sin(t / 600), nt = E.night || E.dusk || E.kind === 'storm' || E.kind === 'rain'; c.globalAlpha = nt ? a + .1 : a * .25; DC(c, P.glyph.x, P.glyph.y, nt ? 13 : 6, '#5affc8'); c.globalAlpha = 1; R(c, P.glyph.x - 3, P.glyph.y - 3, 6, 1, '#5affc8'); R(c, P.glyph.x - 1, P.glyph.y - 3, 2, 8, '#5affc8'); R(c, P.glyph.x - 4, P.glyph.y + 1, 8, 1, '#c8fff0'); }
    for (let i = 0; i < 6; i++) { const ph = ((t / 1400) + i / 6) % 1; c.globalAlpha = (1 - ph) * .3; DC(c, 150 + (i - 3) * 26, 150 - ph * 4, 14, '#e6f4ee'); } c.globalAlpha = 1;
    if (!E.night && !E.wet && E.kind !== 'fog') for (let i = 0; i < 2; i++) { const x = ((t / 26 + i * 130) % (PW + 60)) - 20, y = 50 + i * 24 + Math.sin(t / 400 + i) * 7, f = Math.floor(t / 120 + i) % 2, body = i ? '#2a6ae0' : '#e03a2a', wing = i ? '#ffd84a' : '#2a6ae0'; R(c, x, y, 5, 2, body); R(c, x + 4, y - .5, 2, 2, body); R(c, x - 5, y + .5, 5, 1, i ? '#2a6ae0' : '#e03a2a'); R(c, x + 1, y - f * 2 - 1, 3, 2, wing); R(c, x + 5, y, 2, .5, '#ffa020'); R(c, x + 5, y - .3, .5, .5, '#fff'); }
    if (E.night) for (let i = 0; i < 26; i++) { const x = (i * 83 + Math.sin(t / 1100 + i) * 14) % PW, y = 80 + (i * 37) % 130 + Math.sin(t / 700 + i) * 6, a = .4 + .6 * Math.sin(t / 380 + i * 1.9); if (a > .4) { c.globalAlpha = a; R(c, x, y, 1.5, 1.5, '#e8ff7a'); c.globalAlpha = 1; } }
    if (E.wet) for (let i = 0; i < 14; i++) { const x = (i * 19 + 5) % PW, ph = (t / 500 + i * .21) % 1; R(c, x, 70 + ph * 80, 1, 3, 'rgba(200,235,255,.7)'); }
  };

  /* ====================== FARM ====================== */
  B.farm = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night, gold = snow ? ['#eef3f9', '#dce6f1', '#fff'] : E.wet ? ['#a8923a', '#8a7a2e', '#c8b050'] : E.hot ? ['#e8c040', '#d4a82a', '#f6d870'] : ['#e0b848', '#c89a30', '#f2d070'];
    ridge(c, T, HZ + 6, 34, 1.9, '#8aaa78', .5, { rough: true, snow }); ridge(c, T, HZ + 10, 22, 4.7, '#7aa268', .34, { rough: true, snow });
    /* far fields */
    for (let y = HZ + 12; y < HZ + 30; y++) { const f = (y - HZ - 12) / 18, row = Math.floor(f * 8); R(c, 0, y, PW, 1, T(row % 2 ? pk(E, '#9ac060', '#c8b050', '#6a9a78', '#e8eff7') : pk(E, '#82b050', '#b8a040', '#5a8a6a', '#dce6f1'), .2)); }
    /* barn + silo */
    const bx = 22, by = HZ + 34;
    R(c, bx, by - 36, 62, 36, T('#b8342a')); for (let k = 0; k < 62; k += 4) R(c, bx + k, by - 36, 1, 36, T('#9a2a22')); R(c, bx, by - 36, 62, 1, T('#d85a4a')); R(c, bx, by - 1, 62, 1, T('#7a1e1a'));
    for (let j = 0; j < 22; j++) { const w = 24 + j * 46 / 21;   /* v5.5: narrow at the peak, wide at the eaves (was upside down) */ R(c, bx + 31 - w / 2, by - 58 + j, w, 1, j % 5 === 0 ? T('#7a7a8a') : j > 14 ? T('#4a4a5a') : T('#5a5a6c')); } R(c, bx - 5, by - 36, 72, 2, T('#e8e0d0'));
    R(c, bx + 22, by - 26, 18, 26, T('#e8e0d0')); R(c, bx + 24, by - 24, 14, 24, T('#c8362c')); line(c, bx + 24, by - 24, bx + 38, by, T('#e8e0d0'), 1.6); line(c, bx + 38, by - 24, bx + 24, by, T('#e8e0d0'), 1.6);
    R(c, bx + 27, by - 50, 8, 8, lit ? '#ffd46a' : T('#3a2a2a')); R(c, bx + 27, by - 50, 8, 1, T('#e8e0d0')); R(c, bx + 27, by - 46, 8, 1, T('#e8e0d0')); R(c, bx + 31, by - 50, 1, 8, T('#e8e0d0')); if (snow) for (let j = 0; j < 22; j += 3) { const w = 24 + j * 46 / 21; R(c, bx + 31 - w / 2, by - 59 + j, w, 1, '#f6faff'); }
    R(c, bx + 66, by - 60, 16, 60, T('#aab4c4')); R(c, bx + 66, by - 60, 3, 60, T('#d4dce8')); R(c, bx + 78, by - 60, 4, 60, T('#7a8498')); for (let j = 6; j < 60; j += 8) R(c, bx + 66, by - 60 + j, 16, 1, T('#7a8498')); ellipse(c, bx + 74, by - 61, 8, 5, T('#7a8498')); ellipse(c, bx + 73, by - 62, 7, 4, T('#9aa4b8')); P.vane = { x: bx + 31, y: by - 66 }; R(c, bx + 31, by - 66, 1, 8, T('#3a3a3a'));
    /* hills & fields */
    ellipse(c, 150, HZ + 34, 130, 10, T(pk(E, '#6ec062', '#b8b050', '#52967a', '#e8eff7'), .1));
    wheatField(c, T, HZ + 38, 176, [gold[0], gold[1], gold[2]], rnd);
    P.field = { y0: HZ + 38, y1: 176, gold };
    /* fence */
    for (let i = 0; i < 12; i++) { const fx = 120 + i * 11; R(c, fx, HZ + 32, 2, 12, T('#8a6a40')); R(c, fx, HZ + 32, 1, 12, T('#b08a58')); if (snow) R(c, fx - .5, HZ + 31, 3, 2, '#f6faff'); } R(c, 120, HZ + 35, 130, 1, T('#7a5a34')); R(c, 120, HZ + 40, 130, 1, T('#7a5a34'));
    groundBands(c, T, 176, snow ? SNOW_G : E.hot ? ['#a8b04a', '#98a03e', '#889032', '#788028'] : ['#5ea85a', '#4e9a4c', '#408a40', '#337a36'], rnd);
    blades(c, T, rnd, 178, 226, snow ? 0 : 150, ['#3a8a38', '#5cb554', '#9ad870']);
    pathBand(c, T, rnd, snow ? ['#dce6f1', '#c0d0e2', '#aabcd2'] : E.wet ? ['#8a6a44', '#6a4e30', '#503a22'] : ['#cfae74', '#b8955c', '#9c7a46'], { y0: 180, y1: 214, rocks: '#9a9aa8' });
    /* scarecrow */
    const sx = 188, sy = 204;
    R(c, sx - 1, sy - 38, 3, 38, T('#6a4a28')); R(c, sx - 12, sy - 30, 24, 3, T('#6a4a28')); R(c, sx - 6, sy - 32, 12, 16, T('#4a8ac8')); R(c, sx - 6, sy - 32, 12, 1, T('#6aaae0')); for (let k = 0; k < 12; k += 3) R(c, sx - 6 + k, sy - 32, 1, 16, T('#2a5a98')); R(c, sx - 5, sy - 22, 10, 3, T('#c8362c'));
    for (let k = 0; k < 5; k++) { R(c, sx - 14 - k, sy - 30 + k * .5, 1, 3, T('#e8c84a')); R(c, sx + 12 + k, sy - 30 + k * .5, 1, 3, T('#e8c84a')); }
    DC(c, sx, sy - 40, 6, T('#e8d098')); DC(c, sx - 1, sy - 41, 4.5, T('#f4e0b0')); R(c, sx - 3, sy - 41, 2, 2, '#14101c'); R(c, sx + 1, sy - 41, 2, 2, '#14101c'); R(c, sx - 3, sy - 37, 6, 1, '#14101c'); R(c, sx - 9, sy - 47, 18, 2, T('#5a3a22')); R(c, sx - 5, sy - 54, 10, 7, T('#6a4a2a')); R(c, sx - 5, sy - 49, 10, 1, T('#c8362c')); R(c, sx - 5, sy - 54, 10, 1, T('#8a6a40')); if (snow) R(c, sx - 5, sy - 55, 10, 2, '#f6faff');
    /* hay + pumpkins + tree */
    for (const hb of [[236, 216], [214, 224], [250, 226]]) { R(c, hb[0] - 10, hb[1] - 12, 20, 12, T('#d8b448')); for (let k = 0; k < 20; k += 3) R(c, hb[0] - 10 + k, hb[1] - 12, 1, 12, T('#b89030')); R(c, hb[0] - 10, hb[1] - 12, 20, 1, T('#f2d070')); R(c, hb[0] - 10, hb[1] - 8, 20, 1, T('#8a6a28')); R(c, hb[0] - 10, hb[1] - 4, 20, 1, T('#8a6a28')); if (snow) R(c, hb[0] - 10, hb[1] - 13, 20, 2, '#f6faff'); }
    [[60, 226, 1.4, '#e8761e'], [78, 220, 1, '#ff9a3a'], [34, 218, 1.1, '#e8761e'], [100, 228, 1.2, '#f08a2a'], [120, 222, .9, '#ff9a3a']].forEach(p => pumpkin(c, T, p[0], p[1], p[2], p[3]));
    oak(c, T, 8, 176, 1.3, snow, '#c8602a', 0, rnd); P.apple = [8, 176];
    for (let i = 0; i < 9; i++) R(c, -12 + 8 + (rnd() - .5) * 30, 176 - 26 - rnd() * 22, 2, 2, T('#e03a2a'));
    rock(c, T, 150, 228, 18, 8, '#8a8a98', snow);
  };
  ANIM.farm = function (c, E, t, X, P) {
    if (P.field && !E.snow) for (let i = 0; i < 14; i++) { const ph = ((t / 2400) + i / 14) % 1, x = ph * (PW + 40) - 20, y = P.field.y0 + 6 + ((i * 37) % (P.field.y1 - P.field.y0 - 12)); c.globalAlpha = .3; R(c, x, y, 18 + (i % 3) * 6, 1, P.field.gold[2]); R(c, x + 4, y + 1, 10, 1, P.field.gold[2]); c.globalAlpha = 1; }
    if (P.vane) { const ang = Math.sin(t / (E.kind === 'storm' ? 240 : 1600)) * (E.kind === 'storm' ? 1.4 : .7), vx = P.vane.x, vy = P.vane.y; R(c, vx + Math.cos(ang) * 6 - 1, vy - 1, 6, 3, '#2a2a2a'); R(c, vx - Math.cos(ang) * 6, vy - 2, 3, 4, '#2a2a2a'); R(c, vx - 1, vy - 3, 2, 3, '#e0a020'); }
    for (let k = 0; k < 2; k++) { const hx = 120 + ((t / 2400 + k * .5) % 1) * 100, hy = 214 + k * 8, f = Math.floor(t / 400 + k) % 2, peck = Math.floor(t / 900 + k * 3) % 3 === 0, dir = k ? -1 : 1; if (E.snow) continue; R(c, hx, hy - 5, 5, 4, k ? '#c8a060' : '#f4f0e8'); R(c, hx + (dir > 0 ? 4 : -2), hy - (peck ? 3 : 7), 2, 3, k ? '#c8a060' : '#f4f0e8'); R(c, hx + (dir > 0 ? 6 : -3), hy - (peck ? 2 : 6), 1, 1, '#e8a020'); R(c, hx + (dir > 0 ? 5 : -2), hy - (peck ? 3 : 8), 1, 1.5, '#d83a2a'); R(c, hx + 1, hy - 1, 1, 2 + f, '#e8a020'); R(c, hx + 3, hy - 1, 1, 2 + (1 - f), '#e8a020'); }
    if (E.dusk || E.kind === 'cloudy' || (!E.night && E.kind === 'clear' && Math.floor(t / 11000) % 2)) for (let i = 0; i < 3; i++) { const bx = ((t / 38 + i * 70) % (PW + 40)) - 20, by = 40 + i * 12 + Math.sin(t / 500 + i * 2) * 5, f = Math.floor(t / 150 + i) % 2; R(c, bx, by, 3, 1, '#1a1a1a'); R(c, bx - 3, by - f, 3, 1, '#1a1a1a'); R(c, bx + 3, by - f, 3, 1, '#1a1a1a'); }
    if (E.night) { c.globalAlpha = .16 + .04 * Math.sin(t / 150); DC(c, 50, 166, 30, '#ffcf70'); c.globalAlpha = 1; for (let i = 0; i < 20; i++) { const x = (i * 71 + t * .01) % PW, y = 100 + (i * 29) % 110, a = .4 + .6 * Math.sin(t / 420 + i * 1.8); if (a > .4) { c.globalAlpha = a; R(c, x, y, 1, 1, '#f4ff8a'); c.globalAlpha = 1; } } }
  };

  /* ====================== GRAVEYARD ====================== */
  B.graveyard = function (c, E, T, rnd, P) {
    const lit = E.night || E.dusk || E.kind === 'storm' || E.kind === 'fog' || E.kind === 'rain', snow = E.snow;
    ridge(c, T, HZ + 4, 54, 3.7, '#5a4a78', .55, { peaky: true, rough: true, snow, snowLine: .65 });
    ridge(c, T, HZ + 10, 30, 6.1, '#3e3258', .35, { rough: true, snow });
    /* hill + mansion */
    ellipse(c, 78, HZ + 22, 100, 26, T('#2e2a3e', .1)); ellipse(c, 78, HZ + 18, 82, 14, T(snow ? '#d0d8e6' : '#3a3650', .1));
    const mx = 40, my = HZ + 20, wallc = '#3e3552', wallL = '#5a4e74', win = lit ? '#ffd46a' : '#1a1624';
    R(c, mx, my - 44, 80, 44, T(wallc)); R(c, mx, my - 44, 80, 1, T(wallL)); R(c, mx + 70, my - 44, 10, 44, T('#2e2842'));
    for (let j = 0; j < 16; j++) { const w = 26 + j * 4.6; R(c, mx + 40 - w / 2, my - 60 + j, w, 1, j > 12 ? T('#1e1a2c') : j < 2 ? T('#4a4264') : T('#2c2640')); } R(c, mx + 22, my - 68, 6, 14, T('#2e2842')); R(c, mx + 21, my - 69, 8, 2, T('#3e3658')); R(c, mx + 56, my - 64, 6, 12, T('#2e2842')); R(c, mx + 55, my - 65, 8, 2, T('#3e3658'));   /* v5.5: roof now sits on the walls */
    for (let j = 0; j < 18; j++) { const w = 2 + j * 1.25; R(c, mx - 10 + 11 - w / 2, my - 80 + j, w, 1, j % 5 === 4 ? T('#1e1a2c') : T('#2c2640')); } R(c, mx + .7, my - 94, 1.5, 14, T('#1e1a2c')); R(c, mx - 1, my - 96, 5, 2, T('#1e1a2c'));
    R(c, mx - 10, my - 62, 22, 34, T(wallc)); R(c, mx - 10, my - 62, 22, 1, T(wallL)); R(c, mx - 5, my - 52, 6, 9, win); R(c, mx - 5, my - 52, 6, 1, T('#14101c')); R(c, mx - 3, my - 52, 1, 9, T('#14101c'));
    for (let r2 = 0; r2 < 2; r2++) for (let k = 0; k < 4; k++) { const wx = mx + 10 + k * 16, wy = my - 38 + r2 * 18; R(c, wx, wy, 7, 10, (k + r2) % 3 === 1 && lit ? '#9dff9a' : win); R(c, wx, wy, 7, 1, T('#14101c')); R(c, wx + 3, wy, 1, 10, T('#14101c')); R(c, wx, wy + 5, 7, 1, T('#14101c')); P.mwin = P.mwin || []; P.mwin.push([wx + 3, wy + 5]); }
    R(c, mx + 33, my - 14, 14, 14, T('#1a1624')); ellipse(c, mx + 40, my - 14, 7, 5, T('#1a1624')); R(c, mx + 40, my - 14, 1, 14, T('#3a3050'));
    R(c, mx + 38, my - 57, 3, 6, win); R(c, mx - 14, my - 38, 4, 2, T('#14101c'));
    for (let i = 0; i < 5; i++) { const tx = 140 + i * 22; R(c, tx - 1, HZ + 6, 3, 18, T('#22182e', .3)); }
    groundBands(c, T, HZ + 18, snow ? SNOW_G : E.hot ? ['#6a6a48', '#5a5a3c', '#4a4a30', '#3c3c26'] : ['#4a5a3e', '#3e4e34', '#323f2a', '#283322'], rnd);
    stipple(c, T, rnd, HZ + 22, 225, 160, '#222c1c', 0, 1); stipple(c, T, rnd, HZ + 22, 225, 80, '#5a6e48', 0, 1);
    /* iron fence */
    for (let i = 0; i < 26; i++) { const fx = 4 + i * 10; R(c, fx, HZ + 30, 1.5, 20, T('#1a1620')); R(c, fx - .5, HZ + 28, 2.5, 3, T('#2a2432')); R(c, fx + .3, HZ + 26, 1, 2, T('#2a2432')); if (snow) R(c, fx - .5, HZ + 27, 2.5, 1.5, '#f6faff'); } R(c, 0, HZ + 34, PW, 1.5, T('#1a1620')); R(c, 0, HZ + 44, PW, 1.5, T('#1a1620'));
    R(c, 114, HZ + 24, 6, 28, T('#4a4458')); R(c, 138, HZ + 24, 6, 28, T('#4a4458')); R(c, 114, HZ + 24, 2, 28, T('#6a647a')); R(c, 138, HZ + 24, 2, 28, T('#6a647a')); ellipse(c, 117, HZ + 23, 4, 2.4, T('#6a647a')); ellipse(c, 141, HZ + 23, 4, 2.4, T('#6a647a'));
    for (const g of [[20, HZ + 30, 12, 8, 'round', 1], [48, HZ + 33, 10, 7, 'cross', 0], [76, HZ + 29, 12, 8, 'round', -1], [160, HZ + 33, 14, 9, 'round', 1], [192, HZ + 30, 12, 8, 'cross', 0], [226, HZ + 34, 13, 8, 'round', -1]]) tombstone(c, T, g[0], g[1], g[2], g[3], g[4], snow, g[5]);
    for (const g of [[26, 206, 34, 18, 'round', 1], [58, 224, 24, 15, 'cross', 0], [140, 228, 22, 14, 'round', -1], [226, 222, 36, 19, 'round', 0], [196, 226, 26, 16, 'cross', 0]]) tombstone(c, T, g[0], g[1], g[2], g[3], g[4], snow, g[5]);
    pathBand(c, T, rnd, snow ? ['#dfe6ef', '#c4d0e0', '#a8b8cc'] : ['#7a7488', '#5e586c', '#463f54'], { y0: 180, y1: 214, rocks: '#4a4458' });
    P.jacks = [[186, 222], [92, 214], [244, 198]]; P.jacks.forEach(j => jack(c, T, j[0], j[1], lit));
    /* dead trees */
    const dead = (x, yb, h) => { R(c, x - 3, yb - h, 6, h, T('#1e1a24')); R(c, x - 3, yb - h, 1.5, h, T('#3a3446')); line(c, x, yb - h * .6, x - 22, yb - h * .9, T('#1e1a24'), 3); line(c, x - 22, yb - h * .9, x - 30, yb - h * .85, T('#1e1a24'), 2); line(c, x - 22, yb - h * .9, x - 24, yb - h - 8, T('#1e1a24'), 2); line(c, x, yb - h * .72, x + 24, yb - h * .98, T('#1e1a24'), 3); line(c, x + 24, yb - h * .98, x + 32, yb - h * 1.1, T('#1e1a24'), 2); line(c, x, yb - h, x + 4, yb - h - 12, T('#1e1a24'), 2.4); if (snow) { R(c, x - 22, yb - h * .9 - 1, 14, 1.5, '#f6faff'); R(c, x + 4, yb - h * .98 - 1, 20, 1.5, '#f6faff'); } };
    dead(14, 226, 96); dead(246, 210, 70); P.eyes = [[10, 160], [250, 170]];
    R(c, 70, 206, 30, 3, T('#222')); R(c, 70, 206, 30, 1, T('#3a3a3a')); ellipse(c, 85, 211, 15, 4, T('#14101c')); ellipse(c, 85, 210, 13, 3, T('#241e30')); ellipse(c, 118, 212, 9, 3.4, T('#3a2c22')); ellipse(c, 118, 211, 8, 2.6, T('#5a4432'));
  };
  ANIM.graveyard = function (c, E, t, X, P) {
    const spooky = E.night || E.dusk || E.kind === 'fog' || E.kind === 'storm' || E.kind === 'rain';
    if (P.mwin && spooky) P.mwin.forEach((w, i) => { const fl = .1 + .06 * Math.sin(t / (140 + i * 20) + i); c.globalAlpha = fl; DC(c, w[0], w[1], 9, i % 3 === 1 ? '#9dff9a' : '#ffd46a'); c.globalAlpha = 1; });
    const nb = spooky ? 5 : 2; for (let i = 0; i < nb; i++) { const bx = ((t / (24 + i * 4) + i * 55) % (PW + 60)) - 20, by = 28 + (i * 19) % 60 + Math.sin(t / 260 + i * 2) * 8, f = Math.floor(t / 90 + i) % 2; R(c, bx, by, 3, 2, '#14101c'); R(c, bx - 4, by - f * 2, 4, 1, '#14101c'); R(c, bx + 3, by - f * 2, 4, 1, '#14101c'); R(c, bx - 5, by - f * 2 + 1, 1, 1, '#14101c'); R(c, bx + 7, by - f * 2 + 1, 1, 1, '#14101c'); R(c, bx, by - 1, 1, 1, '#14101c'); R(c, bx + 2, by - 1, 1, 1, '#14101c'); }
    if (spooky) for (let i = 0; i < 2; i++) { const gx = 120 + Math.sin(t / 2200 + i * 3) * 60 + i * 40, gy = 150 + Math.sin(t / 900 + i) * 8 + i * 22; c.globalAlpha = .38 + .12 * Math.sin(t / 500 + i); R(c, gx - 5, gy - 14, 10, 14, '#e8f0ff'); DC(c, gx, gy - 14, 5, '#e8f0ff'); for (let k = 0; k < 4; k++) R(c, gx - 5 + k * 2.5, gy - 1 + Math.sin(t / 200 + k) * 1.5, 2.5, 3, '#e8f0ff'); c.globalAlpha = .8; R(c, gx - 3, gy - 14, 2, 3, '#1a1624'); R(c, gx + 1, gy - 14, 2, 3, '#1a1624'); R(c, gx - 1, gy - 9, 3, 2, '#1a1624'); c.globalAlpha = 1; }
    if (P.eyes && spooky) P.eyes.forEach((e, i) => { if (Math.floor(t / 2600 + i * 5) % 6 === 0) return; R(c, e[0], e[1], 2, 1.5, '#ffe45e'); R(c, e[0] + 5, e[1], 2, 1.5, '#ffe45e'); });
    if (P.jacks && spooky) P.jacks.forEach((j, i) => { c.globalAlpha = .12 + .06 * Math.sin(t / 110 + i * 2); DC(c, j[0], j[1] - 4, 16, '#ff9a2a'); c.globalAlpha = 1; });
    for (let i = 0; i < 4; i++) { const x = ((t / (120 + i * 20)) + i * 70) % (PW + 160) - 100, g = c.createLinearGradient(0, 196 + i * 8, 0, 214 + i * 8); const a = E.kind === 'fog' ? .3 : spooky ? .16 : .08; g.addColorStop(0, 'rgba(210,215,235,0)'); g.addColorStop(.5, 'rgba(210,215,235,' + a + ')'); g.addColorStop(1, 'rgba(210,215,235,0)'); c.fillStyle = g; c.fillRect(Math.round(x), 196 + i * 8, 150, 18); }
  };

  /* ====================== SKY ISLES ====================== */
  function makeIsland(w, h, kind, E, T, seed) {
    const rnd = W.mulberry(seed), night = E.night;
    return spr(w, h + 40, c => {
      const topY = 24, tc = night ? '#2f7a4a' : '#5ec45a', tcL = night ? '#4a9a62' : '#86e070', rc = night ? '#4a4258' : '#8a7a6c', rcD = night ? '#2e2a3c' : '#5e5046', rcL = night ? '#6a6280' : '#b0a08c';
      for (let y = 0; y < h; y++) { const f = y / h, ww = w * (1 - Math.pow(f, 1.25) * .86) + Math.sin(y * 1.3) * 1.2; R(c, w / 2 - ww / 2, topY + y, ww, 1, y < 4 ? tc : rc); if (y >= 4) { R(c, w / 2 - ww / 2, topY + y, Math.max(1, ww * .22), 1, rcL); R(c, w / 2 + ww * .22, topY + y, ww * .28, 1, rcD); } if (y < 4) R(c, w / 2 - ww / 2, topY + y, ww, 1, y < 2 ? tcL : tc); if (y % 6 === 3 && y > 6) R(c, w / 2 - ww * .3, topY + y, ww * .5, 1, rcD); }
      for (let i = 0; i < 6; i++) { const x = w * .2 + rnd() * w * .6, len = 6 + rnd() * 14; for (let j = 0; j < len; j++) R(c, x + Math.sin(j * .5 + i) * 1.2, topY + h * .38 + j, 1, 1, j % 4 === 0 ? '#86e070' : '#3a8a48'); }
      if (kind === 'tree' || kind === 'both') { R(c, w * .35, topY - 14, 3, 14, '#6a4424'); DC(c, w * .35 + 1, topY - 18, 9, night ? '#2a6a3a' : '#3fa84a'); DC(c, w * .35 - 1, topY - 20, 6, night ? '#3a8a52' : '#66cc62'); }
      if (kind === 'house' || kind === 'both') { const hx = w * .62; R(c, hx, topY - 10, 12, 10, '#e8dcc0'); for (let j = 0; j < 6; j++) R(c, hx - 2 + j * .4, topY - 16 + j, 16 - j * .8, 1, j > 3 ? '#a8302a' : '#c8403a'); R(c, hx + 4, topY - 6, 4, 6, '#6a4424'); R(c, hx + 1, topY - 8, 3, 3, night ? '#ffd46a' : '#7ad0f0'); }
      if (kind === 'tower') { R(c, w * .4, topY - 30, 14, 30, '#b8b4c8'); R(c, w * .4, topY - 30, 3, 30, '#dcd8ec'); R(c, w * .4 + 11, topY - 30, 3, 30, '#8a86a0'); for (let j = 0; j < 10; j++) R(c, w * .4 - 2 + j * .4, topY - 40 + j, 18 - j * .8, 1, j > 6 ? '#a8302a' : '#d84a3a'); R(c, w * .4 + 5, topY - 22, 4, 6, night ? '#ffd46a' : '#3a4a6a'); R(c, w * .4 + 6.5, topY - 46, 1.5, 7, '#4a3a2a'); R(c, w * .4 + 8, topY - 46, 6, 3, '#e04a4a'); }
      if (kind === 'crystal') { [[.3, 18, '#7aeaff'], [.5, 26, '#c88aff'], [.66, 14, '#7aeaff']].forEach(q => { for (let j = 0; j < q[1]; j++) { const ww = Math.max(1, 5 - Math.abs(j - q[1] * .6) * 5 / q[1]); R(c, w * q[0] - ww / 2, topY - j, ww + 1, 1, q[2]); R(c, w * q[0] - ww / 2, topY - j, 1, 1, '#fff'); } }); }
    });
  }
  B.sky = function (c, E, T, rnd, P) {
    const snow = E.snow, night = E.night;
    /* sea of clouds */
    for (let y = HZ - 6; y < HZ + 20; y++) { const f = (y - HZ + 6) / 26; R(c, 0, y, PW, 1, T(W.hexMix('#e8f0fa', '#b4c8e4', f), .1)); }
    for (let row = 0; row < 6; row++) for (let i = 0; i < 14; i++) { const x = i * 20 + (row % 2) * 10 + rnd() * 6, y = HZ - 8 + row * 4 + rnd() * 2, r = 7 + rnd() * 5; DC(c, x, y, r, T(W.hexMix('#ffffff', '#c4d4ec', row / 6), .08)); DC(c, x - 2, y - 2, r * .6, T('#ffffff', .05)); }
    P.islands = [
      { cv: makeIsland(76, 34, 'tower', E, T, 11), x: 168, y: 54, ph: 0, a: 1.6 }, { cv: makeIsland(58, 26, 'both', E, T, 23), x: 40, y: 74, ph: 2, a: 1.2 },
      { cv: makeIsland(34, 18, 'crystal', E, T, 35), x: 112, y: 36, ph: 4, a: 2 }, { cv: makeIsland(30, 16, 'tree', E, T, 47), x: 226, y: 112, ph: 1, a: 1.4 }
    ];
    /* plateau with ruins */
    groundBands(c, T, HZ + 16, snow ? SNOW_G : E.hot ? ['#a8c05a', '#98b04a', '#88a03e', '#789032'] : E.cold ? ['#6ab090', '#5aa080', '#4a9070', '#3c8060'] : ['#76d068', '#64c05a', '#52b04e', '#42a042'], rnd);
    for (let x = 0; x < PW; x++) { const lip = Math.round(Math.sin(x * .15) * 1.2 + Math.sin(x * .41) * .8); R(c, x, HZ + 12 + lip, 1, 6, T(snow ? '#f6faff' : '#6ad060')); R(c, x, HZ + 14 + lip, 1, 3, T('#8a7a6c')); if (x % 9 === 0) { for (let j = 0; j < 5 + (x % 7); j++) R(c, x, HZ + 17 + lip + j, 1, 1, T(j % 3 === 0 ? '#86e070' : '#3a8a48')); } }
    blades(c, T, rnd, HZ + 28, 225, snow ? 0 : 200, ['#3a9a40', '#5cc454', '#9aec80']);
    pathBand(c, T, rnd, snow ? ['#e6edf6', '#cdd8e6', '#b4c2d6'] : ['#e8dcc0', '#cfc0a0', '#b4a684'], { y0: 180, y1: 214, rocks: '#b8b0a0' });
    for (let k = 0; k < 8; k++) { const x = 6 + k * 34; for (let y = 184; y < 212; y += 9) { R(c, x + ((y / 9 | 0) % 2) * 12, y, 26, 1, T('#a89c84')); R(c, x + ((y / 9 | 0) % 2) * 12, y, 1, 9, T('#a89c84')); } }
    /* portal arch */
    const ax = 178, ay = HZ + 46;
    R(c, ax - 24, ay - 46, 9, 46, T('#c8c4d4')); R(c, ax + 15, ay - 46, 9, 46, T('#c8c4d4')); R(c, ax - 24, ay - 46, 2, 46, T('#e8e4f4')); R(c, ax + 21, ay - 46, 3, 46, T('#8a86a0')); R(c, ax - 24, ay - 3, 9, 3, T('#9a96b0')); R(c, ax + 15, ay - 3, 9, 3, T('#9a96b0'));
    for (let k = -24; k <= 24; k++) { const arch = Math.sqrt(Math.max(0, 1 - (k / 25) * (k / 25))) * 12; R(c, ax + k, ay - 46 - arch, 1, 5, T('#c8c4d4')); R(c, ax + k, ay - 46 - arch, 1, 1, T('#e8e4f4')); } R(c, ax - 3, ay - 62, 6, 5, T('#e0b84a'));
    for (let k = 0; k < 14; k++) R(c, ax - 24 + (k * 7) % 46, ay - 44 + (k * 11) % 40, 1, 5, T('#4a9a4a'));
    P.portal = { x: ax, y: ay - 26 };
    oak(c, T, 18, 190, 1.1, snow, E.hot ? '#a0a838' : '#4cc254', 0, rnd); oak(c, T, 244, 174, .8, snow, '#58c860', .1, rnd);
    for (let i = 0; i < 24; i++) { const x = rnd() * PW, y = 190 + rnd() * 34, cc = ['#ffffff', '#ffe45e', '#ff9ac8', '#9ad8ff'][i % 4]; if (!snow) { R(c, x, y, 2, 2, T(cc)); R(c, x, y + 2, 1, 2, T('#3a9a40')); } }
    rock(c, T, 70, 226, 22, 10, '#a8a4b8', snow); rock(c, T, 150, 224, 14, 7, '#b8b4c8', snow);
  };
  ANIM.sky = function (c, E, t, X, P) {
    const drift = ((t / 70) % (PW + 140)) - 70;
    (P.islands || []).forEach(isl => { const by = Math.sin(t / 1400 + isl.ph) * isl.a, bx = Math.sin(t / 2600 + isl.ph) * 1.2; c.drawImage(isl.cv, Math.round(isl.x - isl.cv.width / 2 + bx), Math.round(isl.y - 24 + by)); });
    for (let i = 0; i < 3; i++) { const isl = (P.islands || [])[i === 2 ? 1 : i]; if (!isl) continue; const wx = isl.x + (i === 1 ? 12 : -8), wy = isl.y + 8 + Math.sin(t / 1400 + isl.ph) * isl.a; if (i === 2) continue; for (let k = 0; k < 14; k++) { const ph = ((t / 900) + k * .11) % 1, y = wy + ph * 28; c.globalAlpha = (1 - ph) * .75; R(c, wx + (k % 3), y, 1, 4, '#e6f8ff'); } c.globalAlpha = 1; }
    const ax = -50 + ((t / 45) % (PW + 130)), ay = 40 + Math.sin(t / 900) * 3;
    R(c, ax, ay + 10, 28, 7, E.night ? '#5a3a22' : '#8a5a32'); R(c, ax, ay + 10, 28, 1, E.night ? '#7a5a3a' : '#c89a60'); R(c, ax + 2, ay + 17, 24, 2, E.night ? '#3a2412' : '#5a3a1a'); ellipse(c, ax + 14, ay - 2, 17, 11, E.night ? '#8a2a2a' : '#d84a3a'); ellipse(c, ax + 12, ay - 3, 14, 8, E.night ? '#a83a3a' : '#f26a5a'); for (let k = -2; k <= 2; k++) line(c, ax + 14 + k * 5, ay + 7, ax + 14 + k * 3, ay + 10, '#3a2a1a', 1); R(c, ax + 4, ay - 6, 3, 14, E.night ? '#d8c8a0' : '#fff0c8'); R(c, ax + 14, ay - 8, 3, 16, E.night ? '#d8c8a0' : '#fff0c8'); R(c, ax + 24, ay + 12, 6, 2, '#6a6a7a'); const pr = Math.floor(t / 70) % 2; R(c, ax + 30, ay + 11, 1, 4 + pr, '#9a9aaa');
    if (P.portal) { const px = P.portal.x, py = P.portal.y; for (let r = 0; r < 5; r++) { const a = t / 700 + r * 1.26; c.globalAlpha = .75 - r * .12; ellipse(c, px, py, 10 - r * 1.7, 20 - r * 3.4, ['#7a4aff', '#b48aff', '#5affd8', '#8ad0ff', '#ffffff'][r]); } c.globalAlpha = 1; for (let k = 0; k < 8; k++) { const a = t / 500 + k * .78; R(c, px + Math.cos(a) * 7, py + Math.sin(a) * 15, 1.5, 1.5, '#ffffff'); } c.globalAlpha = .12 + .05 * Math.sin(t / 300); DC(c, px, py, 30, '#a88aff'); c.globalAlpha = 1; }
    for (let i = 0; i < 18; i++) { const x = ((i * 53 + t * .014 * (1 + i % 3)) % PW), y = 20 + (i * 41) % 150 + Math.sin(t / 700 + i) * 4; c.globalAlpha = E.night ? .8 : .45; R(c, x, y, 1, 1, E.night ? '#e8fbff' : '#ffffff'); c.globalAlpha = 1; }
    if (!E.night && !E.wet) for (let i = 0; i < 2; i++) { const bx = ((t / 40 + i * 100) % (PW + 40)) - 20, by = 90 + i * 20 + Math.sin(t / 500 + i * 2) * 6, f = Math.floor(t / 150 + i) % 2; R(c, bx, by, 3, 1, '#fff'); R(c, bx - 3, by - f, 3, 1, '#fff'); R(c, bx + 3, by - f, 3, 1, '#fff'); R(c, bx, by + 1, 3, 1, '#c8c8d8'); }
  };

  /* ====================== ARENA ====================== */
  B.arena = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night || E.dusk;
    const wall = '#b8a888', wallL = '#d8c8a8', wallD = '#8a7a5e';
    ridge(c, T, HZ - 24, 38, 3.2, '#9aa8c0', .6, { rough: true, snow, down: 30 });
    /* outer wall */
    for (let y = 58; y < HZ + 14; y++) { R(c, 0, y, PW, 1, T(y < 72 ? '#c8b896' : wall)); }
    R(c, 0, 54, PW, 4, T(wallL)); R(c, 0, 58, PW, 1, T(wallD)); if (snow) { R(c, 0, 52, PW, 3, '#f6faff'); }
    /* crowd stands */
    P.crowd = []; for (let row = 0; row < 3; row++) { const y = 62 + row * 9; R(c, 0, y + 8, PW, 1, T(wallD)); for (let i = 0; i < 40; i++) { const x = 3 + i * 6.4 + (row % 2) * 3, cc = ['#e03a2a', '#2a6ae0', '#e0b02a', '#3aa84a', '#a84ac8', '#f4f0e8'][Math.floor(rnd() * 6)], sk = ['#f4d4b0', '#d8a078', '#a8744a', '#7a4a2a'][Math.floor(rnd() * 4)]; P.crowd.push([x, y, rnd() * 6.28, cc]); R(c, x - 1.5, y + 3, 3, 5, T(cc)); R(c, x - 1.5, y, 3, 3, T(sk)); R(c, x - 1.5, y, 3, 1, T(['#2a1a10', '#6a3a1a', '#d8b050', '#8a8a8a'][Math.floor(rnd() * 4)])); } }
    /* arches */
    for (let i = 0; i < 9; i++) { const ax = 14 + i * 29; if (Math.abs(ax - 128) < 20) continue; R(c, ax - 7, 92, 14, 58, T('#1e1a24')); EL(c, ax, 92, 7, 6, T('#1e1a24')); R(c, ax - 9, 90, 2, 60, T(wallL)); R(c, ax + 7, 90, 2, 60, T(wallD)); EL(c, ax, 91, 9, 8, T(wallL)); EL(c, ax, 92, 7, 6, T('#1e1a24')); for (let k = -5; k <= 5; k += 2.5) R(c, ax + k, 96, .8, 54, T('#3a3440')); R(c, ax - 6, 130, 12, .8, T('#3a3440')); }
    /* central gate */
    R(c, 100, 84, 56, 66, T('#2a2430')); EL(c, 128, 84, 28, 18, T('#2a2430')); R(c, 96, 82, 5, 68, T(wallL)); R(c, 155, 82, 5, 68, T(wallD)); EL(c, 128, 82, 32, 22, T(wallL)); EL(c, 128, 84, 28, 18, T('#2a2430')); for (let k = -26; k <= 26; k += 5) R(c, 128 + k, 70, 1.5, 80, T('#5a5460')); for (let j = 74; j < 150; j += 14) R(c, 100, j, 56, 1.5, T('#5a5460')); R(c, 100, 120, 56, 30, T('#14101c')); for (let k = -26; k <= 26; k += 5) R(c, 128 + k, 120, 1.5, 30, T('#3a3440'));
    /* columns + torches + banners */
    P.torch = []; for (const tx of [36, 88, 168, 220]) { R(c, tx - 4, 86, 8, 64, T(wallL)); R(c, tx - 4, 86, 2, 64, T('#ece0c4')); R(c, tx + 2, 86, 2, 64, T(wallD)); R(c, tx - 6, 84, 12, 4, T(wallL)); R(c, tx - 6, 148, 12, 4, T(wallD)); R(c, tx - 3, 118, 6, 2, T('#4a4450')); R(c, tx - 2, 112, 4, 6, T('#3a3440')); R(c, tx - 3, 110, 6, 2, T('#5a5460')); P.torch.push([tx, 109]); }
    [[62, '#c8362c'], [194, '#2a6ac8'], [128, '#e0b02a']].forEach(b => { const bx = b[0], top = 62; R(c, bx - 7, top, 14, 2, T('#3a3440')); for (let j = 0; j < 40; j++) { const w = 12 - (j > 32 ? (j - 32) * 1.6 : 0); R(c, bx - w / 2, top + 2 + j, w, 1, T(b[1])); } R(c, bx - 6, top + 2, 1.5, 38, T(W.shade(b[1], .3))); R(c, bx - 2, top + 12, 4, 10, T('#f4e8a8')); R(c, bx - 1, top + 14, 2, 6, T(b[1])); });
    /* sand floor */
    const fl = snow ? SNOW_G : E.wet ? ['#a8905e', '#9a8450', '#8a7444', '#7a6638'] : E.hot ? ['#ecd096', '#e4c488', '#d8b478', '#cca468'] : E.cold ? ['#c8bca4', '#baae96', '#ac9f88', '#9e917a'] : ['#e4c488', '#d8b676', '#c8a464', '#b89256'];
    groundBands(c, T, HZ + 14, fl, rnd);
    for (let k = 0; k < 6; k++) { const rx = 160 - k * 18, ry = 28 - k * 4; c.strokeStyle = T(k % 2 ? fl[1] : fl[2]); c.lineWidth = 1; c.beginPath(); c.ellipse(128, 206, rx * 1.6, ry * 1.2, 0, 0, 6.28); c.stroke(); }
    stipple(c, T, rnd, HZ + 20, 226, 190, snow ? '#ffffff' : '#a8864c', 0, 1); stipple(c, T, rnd, HZ + 20, 226, 110, snow ? '#b8c8dc' : '#f4dca4', 0, 1);
    for (let i = 0; i < 14; i++) { const x = 20 + rnd() * 216, y = 170 + rnd() * 50; R(c, x, y, 3, 1, T(fl[3])); R(c, x + 1, y + 1, 3, 1, T(fl[3])); }
    pathBand(c, T, rnd, snow ? ['#dce6f1', '#c0d0e2', '#aabcd2'] : [fl[1], fl[3], fl[3]], { y0: 186, y1: 212 });
    /* weapon rack + shield wall + barrels */
    R(c, 14, 190, 3, 22, T('#6a4a28')); R(c, 58, 190, 3, 22, T('#6a4a28')); R(c, 14, 190, 47, 3, T('#7a5a34')); R(c, 14, 202, 47, 2, T('#7a5a34'));
    for (let k = 0; k < 5; k++) { const x = 20 + k * 8; if (k % 2) { R(c, x, 168, 2, 36, T('#7a5a34')); line(c, x + 1, 168, x + 1, 160, T('#c8d0dc'), 2); } else { R(c, x, 176, 2, 28, T('#c8d0dc')); R(c, x - 2, 174, 6, 2, T('#e0b84a')); R(c, x, 204, 2, 4, T('#6a4a28')); } }
    for (const bx of [92, 104]) { R(c, bx, 214, 12, 14, T('#8a5a2e')); for (const j of [3, 10]) R(c, bx, 214 + j, 12, 1.5, T('#3a3440')); R(c, bx, 214, 12, 1, T('#b88a52')); R(c, bx + 9, 214, 3, 14, T('#6a4220')); }
    if (snow) { R(c, 14, 188, 47, 2, '#f6faff'); }
    rock(c, T, 236, 226, 18, 8, '#9a8a6a', snow);
  };
  ANIM.arena = function (c, E, t, X, P) {
    const cheer = E.kind === 'clear' || E.kind === 'cloudy' || E.dusk;
    (P.crowd || []).forEach((p, i) => { const a = Math.sin(t / (cheer ? 220 : 520) + p[2]); if (a > (cheer ? .5 : .85)) { R(c, p[0] - 1.5, p[1] - 2.5, 3, 2, 'rgba(0,0,0,0)'); R(c, p[0] + 2, p[1] - 1.5, 1, 3, '#f0d0b0'); if (i % 7 === 0) { R(c, p[0] + 2, p[1] - 4.5, 3, 2, p[3]); R(c, p[0] + 2, p[1] - 4.5, 1, 4, '#8a6a40'); } } });
    (P.torch || []).forEach((q, i) => { const fl = Math.floor(t / 110 + i) % 3, big = E.night || E.dusk ? 1.3 : 1; c.globalAlpha = (E.night ? .24 : E.dusk ? .18 : .1) + fl * .02; DC(c, q[0], q[1] - 5, 20 * big, '#ffb040'); c.globalAlpha = 1; R(c, q[0] - 3, q[1] - 8 - fl, 6, 8 + fl, '#e0501a'); R(c, q[0] - 2, q[1] - 12 - fl, 4, 12 + fl, '#ff8a1a'); R(c, q[0] - 1, q[1] - 9, 2, 9, '#ffc83d'); R(c, q[0] - .5, q[1] - 6, 1, 6, '#fff3a0'); for (let k = 0; k < 3; k++) { const ph = ((t / 700) + k * .33 + i * .2) % 1; R(c, q[0] - 2 + Math.sin(ph * 6 + k) * 3 + k, q[1] - 14 - ph * 20, 1, 1, ph < .6 ? '#ffcf4a' : '#a83a1a'); } });
    if (E.kind === 'clear' && !E.night) { c.globalAlpha = .06; for (let i = 0; i < 4; i++) { c.fillStyle = '#fff6b0'; for (let y = 0; y < 150; y += 2) c.fillRect(30 + i * 54 + y * .3, y, 12, 2); } c.globalAlpha = 1; }
    if (!E.night && !E.wet && E.kind !== 'fog') for (let i = 0; i < 2; i++) { const bx = ((t / 52 + i * 120) % (PW + 40)) - 20, by = 22 + i * 14 + Math.sin(t / 450 + i * 2) * 5, f = Math.floor(t / 160 + i) % 2; R(c, bx, by, 3, 1, '#2a2a3a'); R(c, bx - 3, by - f, 3, 1, '#2a2a3a'); R(c, bx + 3, by - f, 3, 1, '#2a2a3a'); }
  };
})();
} catch (e) { console.error("Warrior: scene2.js failed to start", e); }

/* ===================================== FILE: scene3.js ===================================== */
try {
/* Warrior — even more landscapes (v3.3): Market Village, Maplewood Lake, Crystal Grotto, Mushroom Grove.
   Hand-drawn pixel art (code-painted, no photos or AI images). Every one reacts to rain, snow, fog, storms,
   heat, cold, dusk and night. Uses the shared helpers from scene.js. Loads after scene2.js. */
(function () {
  'use strict';
  W.LANDSCAPES.push(
    { id: 'village', name: 'Market Village', icon: '🏘️', desc: 'Timber houses, a market stall and a well.' },
    { id: 'autumn', name: 'Maplewood Lake', icon: '🍁', desc: 'Red maples, a quiet lake and a little dock.' },
    { id: 'grotto', name: 'Crystal Grotto', icon: '💎', desc: 'Glowing crystals, a mine cart and a cave.' },
    { id: 'mushroom', name: 'Mushroom Grove', icon: '🍄', desc: 'Giant mushrooms, tiny houses and spores.' }
  );
  SKY_TWEAK.village = ['#ffe8c0', .1]; SKY_TWEAK.autumn = ['#ffc890', .2]; SKY_TWEAK.grotto = ['#9a8ac8', .28]; SKY_TWEAK.mushroom = ['#e0b0ff', .22];
  const R = fr, EL = ellipse, DC = disc;
  const line = (c, x0, y0, x1, y1, col, th = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) R(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, th, th, col); };
  const tri = (c, cx, top, w, h, col) => { for (let j = 0; j < h; j++) { const ww = w * (j + 1) / h; R(c, cx - ww / 2, top + j, ww, 1, col); } };

  /* ====================== MARKET VILLAGE ====================== */
  function house(c, T, E, x, yb, w, h, roofCol, wallCol, lit, rnd, opt) {
    opt = opt || {};
    const snow = E.snow, beam = T('#5a3a22'), beamL = T('#7a5232'), wall = T(wallCol), wallD = T(W.shade(wallCol, -.15)), rf = T(roofCol), rfD = T(W.shade(roofCol, -.3)), rfL = T(W.shade(roofCol, .25));
    /* stone foundation */
    R(c, x - 1, yb - 5, w + 2, 5, T('#8a8494')); for (let k = 0; k < w; k += 5) { R(c, x + k, yb - 5, 1, 5, T('#6a6474')); R(c, x + k + 2, yb - 3, 4, 1, T('#6a6474')); } R(c, x - 1, yb - 5, w + 2, 1, T('#aaa4b4'));
    /* plaster wall with timber frame */
    R(c, x, yb - h, w, h - 5, wall); R(c, x + w - 3, yb - h, 3, h - 5, wallD);
    R(c, x, yb - h, w, 2, beam); R(c, x, yb - 7, w, 2, beam); R(c, x, yb - h, 2, h - 5, beam); R(c, x + w - 2, yb - h, 2, h - 5, beam); R(c, x, yb - h, w, .8, beamL);
    const mid = Math.round(yb - h / 2 - 3); R(c, x, mid, w, 2, beam);
    for (let k = 1; k < 3; k++) { const bx = x + Math.round(w * k / 3); R(c, bx - 1, yb - h, 2, h - 5, beam); }
    line(c, x + 2, mid, x + w / 3, yb - h + 2, beam, 1.2); line(c, x + w - 2, mid, x + w * 2 / 3, yb - h + 2, beam, 1.2);
    /* windows with shutters and flower boxes */
    const win = (wx, wy) => {
      R(c, wx - 1, wy - 1, 9, 10, beam); R(c, wx, wy, 7, 8, lit ? '#ffd46a' : T('#3a4a6a')); if (!lit) { R(c, wx, wy, 3, 3, T('#6a8ab8')); } else R(c, wx + 1, wy + 1, 2, 2, '#fff2b0');
      R(c, wx + 3, wy, 1, 8, beam); R(c, wx, wy + 4, 7, 1, beam);
      R(c, wx - 4, wy, 3, 8, T('#3a6a8a')); R(c, wx + 8, wy, 3, 8, T('#3a6a8a')); R(c, wx - 4, wy, 1, 8, T('#5a8aaa')); R(c, wx + 8, wy, 1, 8, T('#5a8aaa'));
      R(c, wx - 1, wy + 9, 9, 2, T('#7a4a2a'));
      if (!snow && !E.cold) for (let k = 0; k < 4; k++) { R(c, wx + k * 2, wy + 7.5, 1.5, 1.5, T(['#ff5a7a', '#ffe45e', '#ff9ac8', '#ffffff'][k])); R(c, wx + k * 2, wy + 9, 1, 1, T('#3a8a38')); }
      else if (snow) R(c, wx - 1, wy + 8.5, 9, 1, '#f6faff');
    };
    win(x + 6, mid - 13 + (h > 40 ? 0 : 3)); if (w > 34) win(x + w - 15, mid - 13 + (h > 40 ? 0 : 3));
    if (opt.door !== false) { const dx = x + Math.round(w / 2) - 5; R(c, dx - 1, yb - 19, 12, 14, beam); R(c, dx, yb - 18, 10, 13, T('#6a3a1e')); for (let k = 2; k < 10; k += 3) R(c, dx + k, yb - 18, 1, 13, T('#4a2812')); R(c, dx + 7, yb - 12, 1.5, 1.5, '#e0b84a'); EL(c, dx + 5, yb - 18, 5, 2, beam); }
    else win(x + Math.round(w / 2) - 3, yb - 19);
    /* steep roof with tiles */
    const rh = opt.rh || Math.round(w * .55), ov = 4;
    for (let j = 0; j < rh; j++) { const ww = (w + ov * 2) * (j + 1) / rh, x0 = x + w / 2 - ww / 2, y = yb - h - rh + j; R(c, x0, y, ww, 1, j % 4 === 3 ? rfD : rf); if (j % 4 === 1) for (let k = (j % 8 === 1 ? 0 : 3); k < ww; k += 6) R(c, x0 + k, y, 1, 3, rfD); R(c, x0, y, 1.5, 1, rfL); R(c, x0 + ww - 2, y, 2, 1, rfD); }
    if (snow) for (let j = 0; j < rh; j++) { const ww = (w + ov * 2) * (j + 1) / rh, x0 = x + w / 2 - ww / 2, y = yb - h - rh + j; R(c, x0, y, ww * (j < 3 ? 1 : .45), 1, j % 3 === 2 ? '#dde8f4' : '#f6faff'); }
    if (snow) R(c, x - ov, yb - h - 1, w + ov * 2, 2, '#f6faff');
    /* chimney */
    const chx = x + Math.round(w * .7), chy = yb - h - Math.round(rh * .55);
    R(c, chx, chy - 10, 6, 12, T('#8a5a4a')); R(c, chx, chy - 10, 6, 1, T('#aa7a6a')); R(c, chx - 1, chy - 12, 8, 2, T('#6a4a3a')); for (let j = 0; j < 10; j += 3) R(c, chx, chy - 9 + j, 6, .8, T('#6a3a2a')); if (snow) R(c, chx - 1, chy - 13, 8, 1.5, '#f6faff');
    return { chimney: [chx + 3, chy - 13], top: yb - h - rh };
  }
  function lampPost(c, T, x, yb, lit) {
    R(c, x - 1, yb - 30, 2, 30, T('#2a2a3a')); R(c, x - 3, yb - 2, 6, 2, T('#2a2a3a')); R(c, x - 4, yb - 33, 8, 2, T('#2a2a3a'));
    R(c, x - 3, yb - 39, 6, 6, lit ? '#ffe08a' : T('#8a9ab0')); R(c, x - 3, yb - 39, 6, 1, T('#2a2a3a')); R(c, x - 1, yb - 39, 2, 6, lit ? '#fff4c0' : T('#aabacc')); R(c, x - 4, yb - 41, 8, 2, T('#2a2a3a')); R(c, x - 1, yb - 43, 2, 2, T('#2a2a3a'));
  }
  B.village = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night || E.dusk || E.kind === 'storm';
    ridge(c, T, HZ + 2, 54, 2.1, '#8aa0c8', .62, { peaky: true, snow: snow || E.cold, snowLine: .55 });
    ridge(c, T, HZ + 6, 26, 5.2, pk(E, '#6aa060', '#a8a850', '#5a9078', '#dfe8f2'), .4, { rough: true });
    /* far church with spire + town wall */
    const cx = 196, cy = HZ + 6;
    R(c, cx - 10, cy - 26, 20, 26, T('#c8c0b0', .3)); R(c, cx + 6, cy - 26, 4, 26, T('#a8a090', .3)); tri(c, cx, cy - 64, 12, 38, T('#5a5a78', .3)); R(c, cx - .5, cy - 72, 1.5, 9, T('#d8b84a', .3)); R(c, cx - 3, cy - 69, 7, 1.5, T('#d8b84a', .3)); EL(c, cx, cy - 18, 3, 4, lit ? '#ffd46a' : T('#3a3a5a', .3));
    for (let x = 0; x < PW; x++) { R(c, x, HZ + 2, 1, 6, T('#9a94a4', .35)); if (x % 8 < 4) R(c, x, HZ, 1, 2, T('#9a94a4', .35)); }
    groundBands(c, T, HZ + 8, gcols(E, ['#7ab86a', '#68a85c', '#58984e', '#4a8842'], ['#b8b860', '#a8a850', '#989844', '#888838'], ['#6aa08a', '#5a907a', '#4a806a', '#3e705c'], SNOW_G), rnd);
    /* houses row */
    const hs = [];
    hs.push(house(c, T, E, 4, HZ + 40, 40, 34, '#b8483a', '#f0e4cc', lit, rnd, {}));
    hs.push(house(c, T, E, 52, HZ + 36, 34, 30, '#4a6a9a', '#e8dcc0', lit, rnd, { door: false }));
    hs.push(house(c, T, E, 148, HZ + 38, 44, 36, '#6a8a3a', '#f4ecd8', lit, rnd, {}));
    hs.push(house(c, T, E, 202, HZ + 42, 46, 32, '#a8402a', '#ecdcc0', lit, rnd, { door: false, rh: 22 }));
    P.chimneys = hs.map(h => h.chimney);
    /* market stall */
    const sx = 100, sy = HZ + 46;
    R(c, sx - 2, sy - 30, 2, 30, T('#6a4a28')); R(c, sx + 38, sy - 30, 2, 30, T('#6a4a28'));
    R(c, sx - 4, sy - 12, 48, 4, T('#8a5a30')); R(c, sx - 4, sy - 12, 48, 1, T('#b07a44')); R(c, sx - 2, sy - 8, 44, 8, T('#7a4a28')); for (let k = 0; k < 44; k += 6) R(c, sx - 2 + k, sy - 8, 1, 8, T('#5a3418'));
    /* goods */
    for (let k = 0; k < 7; k++) { DC(c, sx + 2 + k * 5, sy - 14, 2, T(['#e03a2a', '#ffb02a', '#7ac83a', '#e03a2a', '#ffd84a', '#c04fd8', '#ff8a2a'][k])); R(c, sx + 1 + k * 5, sy - 15, 1, 1, '#fff'); }
    R(c, sx + 30, sy - 20, 8, 7, T('#c8a060')); R(c, sx + 30, sy - 20, 8, 1, T('#e8c890')); EL(c, sx + 34, sy - 20, 3, 1.5, T('#fff0c8'));
    P.awning = { x: sx - 6, y: sy - 32, w: 52 };
    /* cobblestone plaza (path) */
    pathBand(c, T, rnd, snow ? ['#dfe6ef', '#c4d0e0', '#a8b8cc'] : E.wet ? ['#8a8494', '#6a6474', '#545060'] : ['#b8b0a4', '#968e82', '#7a7266'], { y0: 178, y1: 214 });
    for (let y = 180; y < 213; y += 4) for (let x = ((y / 4) % 2) * 4; x < PW; x += 8) { EL(c, x + 3, y + 1.5, 3, 1.4, T(snow ? '#e8eef6' : E.wet ? '#9a94a4' : '#c8c0b4')); R(c, x + 1, y + 2.5, 5, .8, T(snow ? '#c0ccdc' : '#7a7266')); }
    lampPost(c, T, 92, 186, lit); lampPost(c, T, 176, 184, lit); P.lamps = [[92, 150], [176, 148]];
    /* well */
    const wx = 226, wy = 214;
    EL(c, wx, wy - 2, 13, 4, T('#6a6474')); R(c, wx - 13, wy - 12, 26, 10, T('#9a94a4')); for (let j = 0; j < 10; j += 3) for (let k = (j % 6 ? 0 : 3); k < 26; k += 6) { R(c, wx - 13 + k, wy - 12 + j, 1, 3, T('#7a7484')); } R(c, wx - 13, wy - 12, 26, 1, T('#bab4c4')); R(c, wx - 13, wy - 12, 26, 3, T('#9a94a4')); EL(c, wx, wy - 12, 12, 3, T('#3a3448')); EL(c, wx, wy - 12, 9, 2, E.cold || snow ? T('#bfe6f6') : T('#2a5a7a'));
    R(c, wx - 12, wy - 32, 2, 20, T('#6a4a28')); R(c, wx + 10, wy - 32, 2, 20, T('#6a4a28')); tri(c, wx, wy - 42, 32, 10, T('#8a3a2a')); R(c, wx - 10, wy - 28, 20, 1.5, T('#4a3020')); R(c, wx - 1, wy - 27, 1, 8, T('#c8b890')); R(c, wx - 3, wy - 20, 5, 4, T('#7a5a34'));
    if (snow) { tri(c, wx, wy - 43, 30, 4, '#f6faff'); EL(c, wx, wy - 13, 12, 1.5, '#f6faff'); }

    /* barrels, crates, flowers */
    for (const bx of [8, 20]) { R(c, bx, 212, 11, 14, T('#8a5a2e')); for (const j of [2, 7, 12]) R(c, bx, 212 + j, 11, 1.2, T('#3a3440')); R(c, bx, 212, 11, 1, T('#b88a52')); R(c, bx + 8, 212, 3, 14, T('#6a4220')); if (snow) EL(c, bx + 5.5, 211.5, 5.5, 1.4, '#f6faff'); }
    bush(c, T, 40, 226, 24, E.hot ? '#9aa23a' : '#3a9a48', 0, snow ? null : ['#ff6a8a', '#ffe45e', '#ffffff']);
    if (!snow) blades(c, T, rnd, HZ + 44, 178, 90, ['#3a8a38', '#5cb554', '#8ad870']);
    else stipple(c, T, rnd, HZ + 44, 226, 60, '#ffffff', 0, 1);
  };
  ANIM.village = function (c, E, t, X, P) {
    /* chimney smoke */
    (P.chimneys || []).forEach((ch, ci) => { for (let i = 0; i < 6; i++) { const ph = ((t / (2200 + ci * 300)) + i / 6) % 1, wind = E.kind === 'storm' ? 30 : E.wet ? 16 : 10; c.globalAlpha = (1 - ph) * (E.hot ? .25 : .55); DC(c, ch[0] + ph * wind + Math.sin(ph * 6 + i + ci) * 2, ch[1] - ph * 34, 1.5 + ph * 4, E.night ? '#6a7090' : '#e4e8f0'); } c.globalAlpha = 1; });
    /* market awning (flaps in the wind) */
    if (P.awning) { const a = P.awning, gust = E.kind === 'storm' ? 2.4 : E.wet ? 1.4 : .8; for (let k = 0; k < a.w; k += 2) { const col = Math.floor(k / 6) % 2 ? '#f4f0e8' : '#d83a3a', drop = 6 + Math.sin(t / 260 + k * .3) * gust; R(c, a.x + k, a.y, 2, drop, E.night ? W.hexMix(col, '#0a1038', .45) : col); } R(c, a.x, a.y - 1, a.w, 1.5, E.night ? '#4a2020' : '#8a2222'); if (E.snow) R(c, a.x, a.y - 2, a.w, 1.5, '#f6faff'); }
    /* bunting across the plaza */
    for (let k = 0; k < 24; k++) { const x = 46 + k * 4.4, sag = Math.sin(k / 23 * Math.PI) * 10, y = 112 + sag + Math.sin(t / 400 + k) * (E.kind === 'storm' ? 1.5 : .5), col = ['#ff5a7a', '#ffd84a', '#4aa8ff', '#4cd37b', '#b46bff'][k % 5]; R(c, x, y - .5, 4.4, .6, '#5a4a3a'); if (k % 2 === 0) tri(c, x + 2, y, 3.4, 4, E.night ? W.hexMix(col, '#0a1038', .45) : col); }
    /* street lamps glow */
    if (E.night || E.dusk || E.kind === 'storm' || E.kind === 'fog') (P.lamps || []).forEach((l, i) => { c.globalAlpha = .16 + .04 * Math.sin(t / 170 + i); DC(c, l[0], l[1], 16, '#ffd46a'); c.globalAlpha = 1; });
    /* pigeons by the well, a cat on a roof */
    if (!E.wet && !E.snow) for (let k = 0; k < 3; k++) { const peck = Math.floor(t / 700 + k * 2) % 3 === 0, px = 186 + k * 8 + Math.sin(t / 3000 + k) * 3, py = 222; R(c, px, py - 3, 4, 3, E.night ? '#5a5a6a' : '#9a9aaa'); R(c, px + (peck ? 3.5 : 3), py - (peck ? 2 : 5), 2, 2, E.night ? '#4a4a5a' : '#7a7a8a'); R(c, px + 1, py - 2.5, 2, 1, '#6a9a8a'); R(c, px + (peck ? 5.5 : 5), py - (peck ? 1.5 : 4.5), 1, .8, '#e0a040'); }
    const cat = Math.floor(t / 5000) % 2; R(c, 70, 121.0, 7, 4, '#2a2a34'); R(c, 75, 118.0, 4, 4, '#2a2a34'); R(c, 75, 117.0, 1, 1.5, '#2a2a34'); R(c, 78, 117.0, 1, 1.5, '#2a2a34'); R(c, 76, 119.5, 1, .8, E.night ? '#ffe45e' : '#9ad85a'); R(c, 78, 119.5, .8, .8, E.night ? '#ffe45e' : '#9ad85a'); line(c, 70, 123.0, 66, 119 + cat * 3, '#2a2a34', 1);
  };

  /* ====================== MAPLEWOOD LAKE ====================== */
  function maple(c, T, x, yb, s, E, rnd, pal) {
    const tr = T('#4a3020'), trL = T('#6a4a30'), trD = T('#2e1c10');
    R(c, x - 2.5 * s, yb - 28 * s, 5 * s, 28 * s, tr); R(c, x - 2.5 * s, yb - 28 * s, 1.2 * s, 28 * s, trL); R(c, x + 1.5 * s, yb - 28 * s, 1 * s, 28 * s, trD);
    line(c, x, yb - 20 * s, x - 13 * s, yb - 32 * s, tr, 2); line(c, x, yb - 22 * s, x + 14 * s, yb - 34 * s, tr, 2); line(c, x, yb - 26 * s, x + 2 * s, yb - 42 * s, tr, 1.6);
    const bare = E.snow ? .65 : E.cold ? .35 : 0;
    const blobs = [[0, -42, 13], [-13, -35, 10], [14, -36, 10], [-6, -50, 9], [8, -49, 9], [-19, -27, 7], [20, -28, 7], [0, -32, 11]];
    blobs.forEach((b, i) => { if (rnd() < bare) return; DC(c, x + b[0] * s, yb + b[1] * s, b[2] * s, T(W.shade(pal[i % pal.length], -.25))); });
    blobs.forEach((b, i) => { if (rnd() < bare) return; DC(c, x + (b[0] - .6) * s, yb + (b[1] - .8) * s, b[2] * s * .86, T(pal[i % pal.length])); });
    blobs.slice(0, 5).forEach(b => DC(c, x + (b[0] - 3) * s, yb + (b[1] - 3.5) * s, b[2] * s * .38, T(W.shade(pal[0], .35))));
    for (let i = 0; i < 40; i++) { const a = rnd() * 6.28, r = rnd() * 17 * s; R(c, x + Math.cos(a) * r, yb - 40 * s + Math.sin(a) * r * .8, 2, 1, T(pal[Math.floor(rnd() * pal.length)])); }
    if (E.snow) blobs.slice(0, 6).forEach(b => EL(c, x + b[0] * s, yb + (b[1] - b[2] * .62) * s, b[2] * s * .6, 1.6, '#f6faff'));
  }
  B.autumn = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night || E.dusk;
    ridge(c, T, HZ - 6, 70, 3.6, '#7a88b8', .64, { peaky: true, snow: true, snowLine: snow || E.cold ? .3 : .55 });
    /* far autumn hills dotted with trees */
    ridge(c, T, HZ - 2, 30, 1.4, pk(E, '#a86a3a', '#b8803a', '#7a6a5a', '#dce6f1'), .42, { rough: true });
    for (let i = 0; i < 70; i++) { const x = rnd() * PW, y = HZ - 6 - rnd() * 14; DC(c, x, y, 2 + rnd() * 2, T(['#d84a2a', '#f0a030', '#e8c040', '#a83a2a', '#6a8a3a'][i % 5], .42)); }
    /* lake */
    const lt = HZ - 2, lb = HZ + 34; P.lake = { y0: lt, y1: lb };
    for (let y = lt; y < lb; y++) { const f = (y - lt) / (lb - lt); R(c, 0, y, PW, 1, (E.cold || snow) ? T(W.hexMix('#c8e4f0', '#98c0d8', f)) : T(W.hexMix(E.wet ? '#5a7a98' : '#6aa8d0', E.wet ? '#34506a' : '#2a6a98', f))); }
    /* reflections of the far hills */
    for (let i = 0; i < 90; i++) { const x = rnd() * PW, y = lt + 2 + rnd() * 12; R(c, x, y, 2 + rnd() * 4, 1, T(['#c85a3a', '#e0a040', '#8a7aa0'][i % 3], .5)); }
    /* dock + rowboat */
    const dx = 160; for (let k = 0; k < 6; k++) { R(c, dx + k * 9, lt + 22, 2, 18, T('#4a3020')); } R(c, dx - 4, lt + 20, 56, 4, T('#8a6038')); R(c, dx - 4, lt + 20, 56, 1, T('#b88850')); for (let k = 0; k < 56; k += 5) R(c, dx - 4 + k, lt + 20, .8, 4, T('#5a3a20')); if (snow) R(c, dx - 4, lt + 19, 56, 1.5, '#f6faff');
    P.boat = { x: 120, y: lt + 22 };
    /* shore */
    for (let x = 0; x < PW; x++) { const sy = Math.round(lb + Math.sin(x * .06) * 2 + Math.sin(x * .17)); R(c, x, sy, 1, 4, T(snow ? '#e4edf7' : '#8a7a5a')); R(c, x, sy, 1, 1, T(snow ? '#ffffff' : '#b8a878')); }
    for (let i = 0; i < 12; i++) { const x = rnd() * PW; EL(c, x, lb + 2, 3 + rnd() * 3, 1.6, T('#7a7a88')); }
    groundBands(c, T, lb + 4, snow ? SNOW_G : E.hot ? ['#b8a050', '#a89040', '#988034', '#887028'] : ['#9a8a3a', '#8a7a32', '#7a6a2a', '#6a5a24'], rnd);
    /* leaf carpet */
    if (!snow) for (let i = 0; i < 340; i++) { const x = rnd() * PW, y = lb + 6 + rnd() * (PH - lb - 6); R(c, x, y, 1.5 + (rnd() < .3 ? 1 : 0), 1, T(['#d84a2a', '#f0a030', '#e8c040', '#a83a2a', '#c86a2a'][Math.floor(rnd() * 5)])); }
    else stipple(c, T, rnd, lb + 6, 226, 120, '#ffffff', 0, 1);
    pathBand(c, T, rnd, snow ? ['#dfe8f3', '#c4d3e5', '#aabcd2'] : E.wet ? ['#7a5a3a', '#5e4228', '#46301c'] : ['#b8946a', '#9a7650', '#7a5a3a'], { y0: 180, y1: 214, rocks: '#8a8478' });
    if (!snow) for (let i = 0; i < 40; i++) R(c, rnd() * PW, 184 + rnd() * 28, 2, 1, T(['#d84a2a', '#f0a030', '#e8c040'][i % 3]));
    /* big maples framing the view */
    const red = ['#d8402a', '#e8602a', '#c8302a'], gold = ['#f0b030', '#e8c040', '#d89a2a'], orange = ['#f07a2a', '#e8902a', '#d8602a'];
    maple(c, T, 20, 196, 1.45, E, rnd, red); maple(c, T, 236, 186, 1.25, E, rnd, gold); maple(c, T, 98, 158, .75, E, rnd, orange); P.mapleTops = [[20, 130], [236, 130], [98, 125]];
    /* leaf piles, pumpkins, bench */
    if (!snow) { [[64, 224, 14], [190, 228, 12]].forEach(p => { for (let k = 0; k < 60; k++) { const a = rnd() * Math.PI, r = rnd() * p[2]; R(c, p[0] + Math.cos(a) * r, p[1] - Math.sin(a) * r * .5, 2, 1.5, T(['#d84a2a', '#f0a030', '#e8c040', '#a83a2a'][k % 4])); } }); }
    else { EL(c, 64, 224, 14, 5, '#f6faff'); EL(c, 190, 228, 12, 4, '#f6faff'); }
    R(c, 150, 204, 30, 3, T('#7a5232')); R(c, 150, 204, 30, 1, T('#a87a4a')); R(c, 150, 198, 30, 2, T('#7a5232')); R(c, 152, 207, 2, 7, T('#4a3020')); R(c, 176, 207, 2, 7, T('#4a3020')); R(c, 152, 198, 2, 9, T('#4a3020')); R(c, 176, 198, 2, 9, T('#4a3020')); if (snow) R(c, 150, 203, 30, 1.5, '#f6faff');
    if (!snow) for (const pp of [[120, 224, '#e8761e'], [132, 228, '#f09a3a']]) { EL(c, pp[0], pp[1] - 3, 5, 3.6, T(W.shade(pp[2], -.3))); EL(c, pp[0] - 1, pp[1] - 3.4, 4, 3, T(pp[2])); R(c, pp[0] - .5, pp[1] - 8, 1.4, 2, T('#4a6a2a')); }
    rock(c, T, 214, 226, 20, 9, '#8a8a98', snow);
  };
  ANIM.autumn = function (c, E, t, X, P) {
    /* lake shimmer */
    if (P.lake) { const L = P.lake; for (let k = 0; k < 10; k++) { const y = L.y0 + 4 + k * 3, amp = E.kind === 'storm' ? 2 : 1; for (let x = (k * 13) % 9; x < PW; x += 9) { const w = 3 + Math.round(Math.abs(Math.sin(t / 500 + x * .1 + k)) * 3); c.fillStyle = E.night ? 'rgba(160,200,255,.22)' : 'rgba(255,255,255,.28)'; c.fillRect(Math.round(x + Math.sin(t / 700 + k) * amp), y, w, 1); } } }
    /* rowboat bobbing */
    if (P.boat) { const b = P.boat, by = b.y + Math.sin(t / 900) * 1.2, bx = b.x + Math.sin(t / 4000) * 4; R(c, bx - 12, by, 24, 3, '#8a4a2a'); R(c, bx - 10, by + 3, 20, 2, '#6a3418'); R(c, bx - 12, by, 24, 1, '#b86a3a'); R(c, bx - 4, by - 1, 1, 2, '#4a2a14'); line(c, bx - 4, by, bx + 8, by + 6, '#c8a070', 1); if (!E.night) { c.globalAlpha = .25; R(c, bx - 11, by + 5, 22, 1, '#ffffff'); c.globalAlpha = 1; } }
    /* ducks */
    if (!E.snow && !(E.cold && !E.wet)) for (let k = 0; k < 3; k++) { const ph = ((t / 26000) + k * .12) % 1, x = 260 - ph * 300, y = (P.lake ? P.lake.y0 : 134) + 14 + k * 3 + Math.sin(t / 600 + k) * .5; if (x < -10) continue; R(c, x, y, 5, 2.5, k ? '#8a6a4a' : '#7a5a3a'); R(c, x - 1, y - 2.5, 2.5, 2.5, k ? '#8a6a4a' : '#2a6a3a'); R(c, x - 2.4, y - 1.6, 1.4, .8, '#e8a020'); R(c, x + 3.5, y - .5, 1.5, 1, '#5a4030'); c.globalAlpha = .3; R(c, x + 2, y + 2.5, 8, .6, '#ffffff'); c.globalAlpha = 1; }
    /* falling leaves */
    if (!E.snow) { const n = E.kind === 'storm' ? 40 : E.wet ? 14 : 26; for (let i = 0; i < n; i++) { const sp = .018 + (i % 4) * .006, wind = E.kind === 'storm' ? .06 : .012, x = ((i * 41 + t * wind + Math.sin(t / 700 + i) * 10) % (PW + 20)) - 10, y = ((i * 29 + t * sp) % (PH + 10)) - 5, f = Math.floor(t / 180 + i) % 2, col = ['#e8502a', '#f0a030', '#e8c040', '#c83a2a'][i % 4]; R(c, x, y, f ? 2 : 1, f ? 1 : 2, E.night ? W.hexMix(col, '#0a1038', .45) : col); if (i % 3 === 0) R(c, x + 1, y + 1, 1, 1, E.night ? '#3a1810' : '#a83a1a'); } }
    /* mist over the water at dawn/dusk or fog */
    if (E.dusk || E.kind === 'fog' || E.cold) for (let i = 0; i < 3; i++) { const x = ((t / (160 + i * 40)) + i * 90) % (PW + 160) - 100; const g = c.createLinearGradient(0, 140 + i * 6, 0, 156 + i * 6); g.addColorStop(0, 'rgba(230,236,245,0)'); g.addColorStop(.5, 'rgba(230,236,245,' + (E.kind === 'fog' ? .3 : .16) + ')'); g.addColorStop(1, 'rgba(230,236,245,0)'); c.fillStyle = g; c.fillRect(Math.round(x), 140 + i * 6, 150, 16); }
    if (E.night && !E.wet) for (let i = 0; i < 14; i++) { const x = (i * 67 + Math.sin(t / 1100 + i) * 12) % PW, y = 150 + (i * 31) % 70, a = .4 + .6 * Math.sin(t / 420 + i * 1.7); if (a > .45) { c.globalAlpha = a; R(c, x, y, 1.5, 1.5, '#f4ff8a'); c.globalAlpha = 1; } }
  };

  /* ====================== CRYSTAL GROTTO ====================== */
  function crystalCluster(c, T, x, yb, s, col, P) {
    const shards = [[0, 26, 0], [-6, 18, -.35], [6, 20, .3], [-11, 11, -.6], [11, 12, .55], [-3, 14, -.15], [3, 16, .15]];
    shards.forEach(sh => {
      const h = sh[1] * s, lean = sh[2], bx = x + sh[0] * s;
      for (let j = 0; j < h; j++) { const f = j / h, w = Math.max(1, (4.5 * s) * (f < .82 ? 1 : (1 - f) / .18)), cx = bx + lean * j; R(c, cx - w / 2, yb - j, w, 1, T(col)); R(c, cx - w / 2, yb - j, Math.max(.8, w * .3), 1, T(W.shade(col, .45))); R(c, cx + w / 2 - Math.max(.8, w * .25), yb - j, Math.max(.8, w * .25), 1, T(W.shade(col, -.35))); }
      R(c, bx + lean * h * .6 - .5, yb - h * .6, 1, 1, '#ffffff');
    });
    if (P) P.push([x, yb - 14 * s, col, s]);
  }
  B.grotto = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = true;
    /* towering cliffs */
    for (let x = 0; x < PW; x++) {
      const h = 70 + 24 * Math.sin(x * .021 + 1.3) + 10 * Math.sin(x * .07) + 4 * Math.sin(x * .3), top = HZ + 10 - h;
      R(c, x, top, 1, h + 10, T('#5a4a6a', .12)); if (x % 3 === 0) R(c, x, top + 8 + (x * 7) % 30, 1, 6, T('#463a56', .12)); if (x % 5 === 0) R(c, x, top + 30 + (x * 11) % 30, 1, 4, T('#6e5e80', .12)); R(c, x, top, 1, 2, T(snow ? '#f6faff' : '#7a6a8a', .12));
      if (x % 9 === 0) for (let j = 0; j < 8 + (x % 13); j++) R(c, x, top + 2 + j, 1, 1, T(j % 3 ? '#4a8a4a' : '#6ab06a', .12));
    }
    /* strata lines */
    for (let k = 0; k < 6; k++) for (let x = 0; x < PW; x += 2) R(c, x, HZ - 40 + k * 8 + Math.sin(x * .04 + k) * 3, 2, 1, T('#4a3e5a', .12));
    /* cave mouth */
    const mx = 128, my = HZ + 14;
    for (let j = 0; j < 58; j++) { const w = 46 * Math.sqrt(Math.max(0, 1 - Math.pow((58 - j) / 58, 2))); R(c, mx - w, my - 58 + j, w * 2, 1, '#120c1e'); }
    for (let j = 0; j < 58; j++) { const w = 46 * Math.sqrt(Math.max(0, 1 - Math.pow((58 - j) / 58, 2))); R(c, mx - w - 2, my - 58 + j, 3, 1, T('#7a6a8a')); R(c, mx + w - 1, my - 58 + j, 3, 1, T('#3a2e4a')); }
    for (let k = -38; k <= 38; k += 7) { const h = 4 + Math.abs((k * 7) % 9); tri(c, mx + k, my - 58 + 58 * (1 - Math.sqrt(Math.max(0, 1 - (k / 46) * (k / 46)))) - 1, 4, h, T('#5a4a6a')); }
    /* glow deep inside + rails going in */
    P.mouth = { x: mx, y: my - 20 };
    for (let k = 0; k < 7; k++) { const y = my - 2 - k * 4, w = 30 - k * 4; R(c, mx - w / 2, y, w, 1, T('#5a4a3a')); } line(c, mx - 18, my, mx - 3, my - 28, T('#8a8a9a'), 1); line(c, mx + 18, my, mx + 3, my - 28, T('#8a8a9a'), 1);
    /* wooden mine supports */
    for (const s of [-1, 1]) { R(c, mx + s * 40 - 2, my - 44, 5, 44, T('#6a4a28')); R(c, mx + s * 40 - 2, my - 44, 1.5, 44, T('#8a6a40')); } R(c, mx - 44, my - 48, 88, 5, T('#6a4a28')); R(c, mx - 44, my - 48, 88, 1.5, T('#8a6a40'));
    R(c, mx - 8, my - 58, 16, 8, T('#8a6a40')); R(c, mx - 7, my - 57, 14, 6, T('#b89a60')); R(c, mx - 5, my - 55, 10, 1, T('#5a3a20')); R(c, mx - 4, my - 53, 8, 1, T('#5a3a20'));
    groundBands(c, T, HZ + 14, snow ? SNOW_G : ['#5e5070', '#544664', '#4a3e5a', '#40364e'], rnd);
    stipple(c, T, rnd, HZ + 16, 225, 160, '#3a3048', 0, 1); stipple(c, T, rnd, HZ + 16, 225, 90, '#7a6a8a', 0, 1);
    /* rails toward the viewer */
    for (let y = HZ + 16; y < 178; y += 3) { const f = (y - HZ - 16) / 30, w = 30 + f * 40; R(c, mx - w / 2 - 6, y, w + 12, 1.5, T('#5a3a20')); }
    line(c, mx - 18, my, mx - 40, 178, T('#9a9aaa'), 1.4); line(c, mx + 18, my, mx + 40, 178, T('#9a9aaa'), 1.4);
    /* mine cart */
    const cx = 74, cy = 176; R(c, cx - 14, cy - 14, 28, 11, T('#6a6a7a')); R(c, cx - 14, cy - 14, 28, 2, T('#9a9aaa')); R(c, cx - 14, cy - 5, 28, 2, T('#4a4a58')); for (const k of [-10, 0, 10]) R(c, cx + k - .5, cy - 14, 1, 11, T('#4a4a58'));
    for (const w of [-8, 8]) { DC(c, cx + w, cy - 2, 3, T('#2a2a34')); DC(c, cx + w, cy - 2, 1, T('#8a8a9a')); }
    for (let k = 0; k < 6; k++) crystalCluster(c, T, cx - 9 + k * 3.6, cy - 13, .22, ['#7aeaff', '#c88aff', '#ff8ad0'][k % 3], null);
    pathBand(c, T, rnd, snow ? ['#dfe6ef', '#c4d0e0', '#a8b8cc'] : ['#7a6a8a', '#665878', '#544664'], { y0: 180, y1: 214, rocks: '#4a3e5a' });
    /* crystal clusters (glow is animated) */
    P.crystals = [];
    crystalCluster(c, T, 22, 214, 1.35, '#7aeaff', P.crystals); crystalCluster(c, T, 236, 208, 1.15, '#c88aff', P.crystals); crystalCluster(c, T, 196, 160, .6, '#ff8ad0', P.crystals); crystalCluster(c, T, 44, 154, .55, '#8aff9a', P.crystals); crystalCluster(c, T, 168, 228, .7, '#7aeaff', P.crystals);
    /* lantern posts + pickaxe */
    for (const lx of [98, 160]) { R(c, lx - 1, 152, 2, 22, T('#4a3020')); R(c, lx - 1, 152, 8, 1.5, T('#4a3020')); R(c, lx + 4, 153, 4, 5, lit ? '#ffd46a' : T('#3a3a48')); R(c, lx + 4, 153, 4, 1, T('#2a2a34')); } P.lanterns = [[104, 156], [166, 156]];
    line(c, 210, 226, 222, 212, T('#7a5232'), 1.4); line(c, 216, 210, 228, 216, T('#9aa4b4'), 1.6);
    rock(c, T, 120, 228, 26, 10, '#5a4a6a', snow); rock(c, T, 60, 226, 16, 8, '#6a5a7a', snow);
    if (snow) { for (let i = 0; i < 10; i++) EL(c, 10 + rnd() * 236, 190 + rnd() * 30, 6 + rnd() * 6, 1.6, '#fbfdff'); }
  };
  ANIM.grotto = function (c, E, t, X, P) {
    const dark = E.night || E.dusk || E.kind === 'storm' || E.kind === 'rain' || E.kind === 'fog';
    if (P.mouth) { c.globalAlpha = .16 + .06 * Math.sin(t / 700); DC(c, P.mouth.x, P.mouth.y, 26, '#8a6aff'); c.globalAlpha = .1; DC(c, P.mouth.x, P.mouth.y + 6, 14, '#5affe0'); c.globalAlpha = 1; }
    (P.crystals || []).forEach((cr, i) => { const a = (dark ? .16 : .05) + .04 * Math.sin(t / 600 + i * 1.4); c.globalAlpha = a; DC(c, cr[0], cr[1], 12 * cr[3] + 4, cr[2]); c.globalAlpha = 1; if (Math.sin(t / 300 + i * 2.3) > .7) { const sx = cr[0] + Math.sin(i * 5 + Math.floor(t / 900)) * 8 * cr[3], sy = cr[1] - 6 * cr[3] + Math.cos(i * 3) * 6 * cr[3]; R(c, sx - .5, sy - 2, 1, 4, '#ffffff'); R(c, sx - 2, sy - .5, 4, 1, '#ffffff'); } });
    (P.lanterns || []).forEach((l, i) => { c.globalAlpha = (dark ? .2 : .09) + .04 * Math.sin(t / 140 + i); DC(c, l[0], l[1], 14, '#ffc860'); c.globalAlpha = 1; });
    /* floating motes */
    for (let i = 0; i < 18; i++) { const ph = ((t / 6000) + i / 18) % 1, x = 20 + (i * 47) % 216 + Math.sin(t / 900 + i) * 6, y = 210 - ph * 120; c.globalAlpha = Math.sin(ph * Math.PI) * (dark ? .9 : .5); R(c, x, y, 1, 1, ['#7aeaff', '#c88aff', '#ff8ad0'][i % 3]); c.globalAlpha = 1; }
    /* drips from the cave lip */
    for (let i = 0; i < 4; i++) { const ph = ((t / 1600) + i * .27) % 1, x = 100 + i * 18; if (ph < .7) R(c, x, 96 + ph * 70, .8, 2, 'rgba(190,225,255,.75)'); else { c.globalAlpha = 1 - (ph - .7) / .3; R(c, x - 2, 166, 5, .8, '#bfe6ff'); c.globalAlpha = 1; } }
    /* a bat flutters out of the cave now and then */
    const bp = (t % 14000) / 14000; if (bp < .25) { const k = bp / .25, bx = 128 + k * 140 * (Math.floor(t / 14000) % 2 ? 1 : -1), by = 120 - k * 70 + Math.sin(k * 20) * 4, f = Math.floor(t / 90) % 2; R(c, bx, by, 2, 1.5, '#1a1424'); R(c, bx - 3, by - f, 3, 1, '#2a2034'); R(c, bx + 2, by - f, 3, 1, '#2a2034'); }
  };

  /* ====================== MUSHROOM GROVE ====================== */
  function giantShroom(c, T, x, yb, s, cap, spot, opt) {
    opt = opt || {};
    const stH = 34 * s, stW = 9 * s, stem = T('#f0e4cc'), stemD = T('#c8b898'), stemL = T('#fff8e8');
    for (let j = 0; j < stH; j++) { const w = stW * (1 + .25 * Math.pow(j / stH, 2)); R(c, x - w / 2, yb - stH + j, w, 1, stem); R(c, x - w / 2, yb - stH + j, Math.max(1, w * .2), 1, stemL); R(c, x + w / 2 - Math.max(1, w * .3), yb - stH + j, Math.max(1, w * .3), 1, stemD); }
    if (opt.house) {
      const dw = 7 * s, dh = 11 * s; R(c, x - dw / 2, yb - dh, dw, dh, T('#6a3a1e')); EL(c, x, yb - dh, dw / 2, 2.5 * s, T('#6a3a1e')); for (let k = 1; k < 3; k++) R(c, x - dw / 2 + k * dw / 3, yb - dh, .8, dh, T('#4a2812')); R(c, x + dw / 2 - 2, yb - dh / 2, 1.2, 1.2, '#e0b84a');
      const wy = yb - stH * .62; DC(c, x - stW * .2, wy, 2.4 * s, T('#6a4a28')); DC(c, x - stW * .2, wy, 1.8 * s, opt.lit ? '#ffd46a' : T('#3a4a6a')); R(c, x - stW * .2 - .4, wy - 2 * s, .8, 4 * s, T('#6a4a28')); R(c, x - stW * .2 - 2 * s, wy - .4, 4 * s, .8, T('#6a4a28'));
    }
    /* gills */
    EL(c, x, yb - stH - 1, 24 * s, 4 * s, T('#e8d0b0')); for (let k = -22; k <= 22; k += 2.5) line(c, x, yb - stH - 1, x + k * s, yb - stH + 2 * s, T('#c8a888'), .6);
    /* cap */
    const capC = T(cap), capD = T(W.shade(cap, -.3)), capL = T(W.shade(cap, .3));
    for (let j = 0; j < 20 * s; j++) { const f = j / (20 * s), w = 26 * s * Math.sqrt(Math.max(0, 1 - Math.pow(1 - f, 2))), y = yb - stH - 20 * s + j; R(c, x - w, y, w * 2, 1, capC); R(c, x + w * .5, y, w * .5, 1, capD); R(c, x - w, y, w * .25, 1, capL); }
    R(c, x - 26 * s, yb - stH - 1, 52 * s, 1.5, capD);
    [[-14, -12, 4], [2, -16, 5], [14, -10, 3.5], [-4, -7, 3], [-20, -6, 2.5], [20, -5, 2.5], [8, -6, 2.5]].forEach(p => { DC(c, x + p[0] * s, yb - stH + p[1] * s, p[2] * s, T(spot)); R(c, x + p[0] * s - p[2] * s * .4, yb - stH + p[1] * s - p[2] * s * .5, p[2] * s * .5, .8, '#ffffff'); });
    if (opt.snow) for (let k = -24; k <= 24; k += 1) { const f = Math.abs(k) / 26, y = yb - stH - 20 * s * Math.sqrt(Math.max(0, 1 - f * f)); R(c, x + k * s, y - 1, s + .5, 2.5, '#f6faff'); }
    return { cap: [x, yb - stH - 10 * s, 26 * s] };
  }
  B.mushroom = function (c, E, T, rnd, P) {
    const snow = E.snow, lit = E.night || E.dusk || E.kind === 'storm' || E.kind === 'fog';
    ridge(c, T, HZ + 2, 56, 4.4, '#8a7ab8', .62, { peaky: true, snow: snow || E.cold, snowLine: .55 });
    ridge(c, T, HZ + 6, 30, 1.8, pk(E, '#6aa078', '#9aa060', '#5a8a80', '#dce6f1'), .45, { rough: true });
    /* far mushroom silhouettes */
    for (let i = 0; i < 12; i++) { const x = 6 + i * 22 + rnd() * 8, h = 12 + rnd() * 16; R(c, x - 1.5, HZ + 6 - h, 3, h, T('#d8c8b8', .45)); EL(c, x, HZ + 6 - h, 7 + rnd() * 4, 4, T(['#c84a6a', '#8a5ad8', '#d87a3a'][i % 3], .45)); }
    groundBands(c, T, HZ + 10, gcols(E, ['#6ab87a', '#58a86a', '#48985c', '#3a884e'], ['#a8b85a', '#98a84c', '#889840', '#788834'], ['#5aa08e', '#4a907e', '#3e806e', '#327060'], SNOW_G), rnd);
    if (!snow) { blades(c, T, rnd, HZ + 14, 226, 220, ['#3a8a48', '#5cb86a', '#9ae08a']); for (let i = 0; i < 70; i++) { const x = rnd() * PW, y = HZ + 16 + rnd() * 90, cc = ['#ff8ad0', '#ffe45e', '#9ad8ff', '#ffffff', '#c89aff'][i % 5]; R(c, x, y, 2, 2, T(cc)); R(c, x + .5, y + 2, 1, 2, T('#3a8a48')); } }
    else stipple(c, T, rnd, HZ + 14, 226, 80, '#ffffff', 0, 1);
    /* the giant mushrooms */
    P.caps = [];
    P.caps.push(giantShroom(c, T, 54, HZ + 30, 1.15, '#d83a4a', '#fff4e8', { house: true, lit, snow }).cap);
    P.caps.push(giantShroom(c, T, 196, HZ + 26, 1, '#8a4ad8', '#ffe8ff', { house: true, lit, snow }).cap);
    P.caps.push(giantShroom(c, T, 128, HZ + 10, .55, '#e8862a', '#fff0c8', { snow }).cap);
    /* stepping-stone path */
    pathBand(c, T, rnd, snow ? ['#dfe8f3', '#c4d3e5', '#aabcd2'] : ['#c8b48a', '#a8946a', '#8a7650'], { y0: 180, y1: 214 });
    for (let k = 0; k < 11; k++) { const x = 8 + k * 24 + (k % 2) * 6, y = 188 + (k % 3) * 7; EL(c, x, y, 7, 3, T('#9a94a4')); EL(c, x - 1, y - .6, 6, 2.2, T(snow ? '#f6faff' : '#bab4c4')); }
    /* little mushrooms and toadstools up front */
    P.glow = [];
    [[16, 222, 1.3, '#d83a4a'], [34, 228, .9, '#ffe45e'], [226, 224, 1.2, '#4aa8ff'], [244, 214, .9, '#d83a4a'], [100, 228, .8, '#8a4ad8'], [162, 226, 1, '#2ad8b8'], [86, 172, .7, '#2ad8b8'], [176, 170, .7, '#ff8ad0']].forEach(m => {
      const [x, y, s, col] = m; P.glow.push([x, y - 7 * s, col]);
      R(c, x - 1.4 * s, y - 6 * s, 2.8 * s, 6 * s, T('#f0e4cc')); R(c, x + .6 * s, y - 6 * s, .8 * s, 6 * s, T('#c8b898'));
      EL(c, x, y - 7 * s, 6 * s, 3.6 * s, T(W.shade(col, -.25))); EL(c, x - .6 * s, y - 7.6 * s, 4.8 * s, 2.6 * s, T(col)); R(c, x - 3 * s, y - 8.5 * s, 1.4 * s, 1.4 * s, '#ffffff'); R(c, x + 1.6 * s, y - 9 * s, 1.2 * s, 1.2 * s, '#ffffff');
      if (snow) EL(c, x, y - 9.5 * s, 5 * s, 1.2, '#f6faff');
    });
    /* signpost + log */
    R(c, 238, 178, 2, 22, T('#6a4a28')); R(c, 226, 180, 22, 6, T('#a8803e')); R(c, 226, 180, 22, 1, T('#d0a860')); tri(c, 250, 180, 0, 1, T('#a8803e')); R(c, 229, 182.5, 14, .8, T('#5a3a1a')); if (snow) R(c, 226, 179, 22, 1.5, '#f6faff');
    R(c, 128, 214, 32, 8, T('#6a4424')); R(c, 128, 214, 32, 1, T('#8a6038')); EL(c, 128, 218, 2, 4, T('#c9a068')); EL(c, 128, 218, 1, 2, T('#8a6038')); for (const k of [6, 14, 22]) { R(c, 128 + k, 212, 2, 2, T('#e8d0b0')); EL(c, 129 + k, 211.5, 2.6, 1.2, T('#d8604a')); }
  };
  ANIM.mushroom = function (c, E, t, X, P) {
    const dark = E.night || E.dusk || E.kind === 'fog' || E.kind === 'storm';
    /* glowing caps */
    (P.glow || []).forEach((g, i) => { c.globalAlpha = (dark ? .26 : .08) + .07 * Math.sin(t / 650 + i * 1.3); DC(c, g[0], g[1], dark ? 11 : 7, g[2]); c.globalAlpha = 1; });
    if (dark) (P.caps || []).forEach((cp, i) => { c.globalAlpha = .07 + .03 * Math.sin(t / 900 + i); EL(c, cp[0], cp[1] + 14, cp[2] * 1.1, 8, '#ffe0f0'); c.globalAlpha = 1; });
    /* drifting spores */
    const n = E.wet ? 10 : 30; for (let i = 0; i < n; i++) { const ph = ((t / (7000 + (i % 5) * 900)) + i / n) % 1, x = (i * 53 + Math.sin(t / 1200 + i) * 14 + ph * 30) % PW, y = 214 - ph * 190; c.globalAlpha = Math.sin(ph * Math.PI) * (dark ? .95 : .6); R(c, x, y, 1, 1, ['#ffe8ff', '#c8f0ff', '#fff8c0', '#ffc8e8'][i % 4]); if (dark && i % 3 === 0) { c.globalAlpha *= .3; R(c, x - 1, y - 1, 3, 3, '#ffffff'); } c.globalAlpha = 1; }
    /* a snail on the log, a frog that hops on a cap */
    const sx = 140 + ((t / 400) % 40), sy = 212; if (!E.snow) { DC(c, sx, sy - 2, 2.2, '#c87a3a'); DC(c, sx, sy - 2, 1, '#e8b070'); R(c, sx + 1, sy - .5, 4, 1.2, '#c8d8a0'); R(c, sx + 4, sy - 2.5, .6, 2, '#c8d8a0'); }
    if (!E.night && !E.wet) for (let i = 0; i < 2; i++) { const bx = ((t / 34 + i * 120) % (PW + 30)) - 10, by = 150 + i * 18 + Math.sin(t / 300 + i * 2) * 6, f = Math.floor(t / 130 + i) % 2, col = i ? '#ff8ad0' : '#9ad8ff'; R(c, bx - 2, by - f, 2, 2, col); R(c, bx + 1, by - f, 2, 2, col); R(c, bx, by, 1, 2, '#2a2a3a'); }
    if (E.night && !E.wet) for (let i = 0; i < 22; i++) { const x = (i * 79 + Math.sin(t / 1100 + i) * 14) % PW, y = 120 + (i * 37) % 100 + Math.sin(t / 700 + i) * 6, a = .4 + .6 * Math.sin(t / 380 + i * 1.9); if (a > .4) { c.globalAlpha = a; R(c, x, y, 1.5, 1.5, '#c8ff9a'); c.globalAlpha = 1; } }
  };
})();
} catch (e) { console.error("Warrior: scene3.js failed to start", e); }

/* ===================================== FILE: game.js ===================================== */
/* Warrior — game state, needs simulation, growth, outcomes, weather, backup */
'use strict';

W.bus = { h: {}, on(e, f) { (this.h[e] = this.h[e] || []).push(f); }, emit(e, ...a) { (this.h[e] || []).forEach(f => { try { f(...a); } catch (err) { console.error(err); } }); } };
W.STAT_LABEL = { hunger: 'Belly', thirst: 'Hydration', fun: 'Fun', energy: 'Energy', hygiene: 'Cleanliness', health: 'Health', happiness: 'Happiness', sadness: 'Sadness', strength: 'Strength', wisdom: 'Wisdom', courage: 'Courage', bond: 'Bond', xp: 'XP', coins: 'Coins' };
const BASE = ['hunger', 'thirst', 'fun', 'energy', 'hygiene'];

W.defaultState = function () {
  return {
    v: 2, stage: 'setup', created: Date.now(), born: null,
    name: '', needsName: false, gender: 'male', race: 'human', seed: 0, dna: null, instrument: null, renames: 0,
    loc: { mode: 'none', lat: null, lon: null, label: '' }, weather: null, wsim: 'auto', landscape: 'auto',
    age: 0, level: 1, xp: 0, coins: 5,
    stats: { hunger: 70, thirst: 75, fun: 70, energy: 90, hygiene: 100, health: 100, happiness: 80, sadness: 5, strength: 5, wisdom: 5, courage: 5, bond: 10 },
    moodBoost: 0,
    pers: { bravery: 0, temper: 0, vigor: 0, warmth: 0, curiosity: 0 },
    path: null, traits: [], build: 0, recentGrowth: [],
    streaks: { pos: 0, neg: 0, bestPos: 0, bestNeg: 0, checkin: 1, bestCheckin: 1, lastDay: '' },
    totals: { good: 0, bad: 0, fed: 0, drank: 0, played: 0, won: 0, trained: 0, cleaned: 0, pets: 0, heals: 0, sleeps: 0, pokes: 0, games: {}, gameWins: {}, perfects: 0, wx: [], scenes: [], foods: [], drinks: [], goodCats: [], badCats: [], epic: 0, spent: 0, revived: 0, pathSwitch: 0, exports: 0, mushrooms: 0, frameChanged: 0, nightFeeds: 0, early: 0, perfectDay: 0, songs: 0, monsters: 0, monsterKinds: [], fled: 0 },
    best: {}, badgeV: 3,
    scars: 0, injured: false, sick: false, ko: false, messes: 0, messT: 0, sleeping: false, autoSleep: false,
    skills: [], quirks: [], badges: [], journal: [], lastOutcomes: [], pending: [],
    lastTick: Date.now(), lastWeatherAt: 0, petTimes: [], lastCare: Date.now(),
    settings: { sfx: true, music: false, volume: 0.7, units: 'F', bedtime: true, frame: 'auto', musicFreq: 'sometimes', transition: 'pixels', enemyFreq: 'sometimes' }
  };
};

W.getEnv = function (G) {
  const sim = G.wsim || 'auto', w = G.weather;
  const hr = new Date().getHours();
  let kind = 'clear', tempC = 18, isDay = hr >= 6 && hr < 19, label = 'Mild';
  if (w && Date.now() - w.ts < 6 * 3600e3) { kind = w.kind; tempC = w.temp; isDay = w.isDay; label = w.label; }
  if (sim !== 'auto') {
    label = W.cap(sim);
    if (sim === 'sunny') { kind = 'clear'; tempC = 22; isDay = true; }
    else if (sim === 'hot') { kind = 'clear'; tempC = 36; isDay = true; }
    else if (sim === 'cold') { kind = 'clear'; tempC = -4; isDay = true; }
    else if (sim === 'night') { kind = 'clear'; tempC = 14; isDay = false; }
    else { kind = sim; tempC = sim === 'snow' ? -2 : 14; isDay = true; }
  }
  const dusk = isDay && ((hr >= 17 && hr < 20) || (hr >= 5 && hr < 7)) && sim === 'auto' && kind !== 'storm';
  return { kind, tempC, isDay, night: !isDay, dusk, hot: tempC >= 29, cold: tempC <= 4, label, sim, known: sim !== 'auto' || !!(w && Date.now() - w.ts < 6 * 3600e3) };
};
W.fmtTemp = (G, c) => G.settings.units === 'F' ? Math.round(W.cToF(c)) + '°F' : Math.round(c) + '°C';
W.WCODE = function (c) {
  if (c === 0) return ['clear', 'Clear sky']; if (c === 1) return ['clear', 'Mostly clear']; if (c === 2) return ['cloudy', 'Partly cloudy']; if (c === 3) return ['cloudy', 'Overcast'];
  if (c === 45 || c === 48) return ['fog', 'Foggy']; if (c >= 51 && c <= 57) return ['rain', 'Drizzle']; if (c >= 61 && c <= 67) return ['rain', 'Rain'];
  if (c >= 71 && c <= 77) return ['snow', 'Snow']; if (c >= 80 && c <= 82) return ['rain', 'Rain showers']; if (c === 85 || c === 86) return ['snow', 'Snow showers']; if (c >= 95) return ['storm', 'Thunderstorm'];
  return ['clear', 'Clear'];
};
W.weatherEmoji = function (env) {
  if (env.night && env.kind === 'clear') return '🌙';
  return { clear: env.hot ? '🔥' : env.cold ? '🥶' : '☀️', cloudy: '☁️', rain: '🌧️', snow: '❄️', storm: '⛈️', fog: '🌫️' }[env.kind] || '☀️';
};

W.moodOf = function (G) {
  const S = G.stats, env = W.getEnv(G);
  if (G.ko) return { key: 'ko', label: 'Knocked out', e: '😵' };
  if (G.sleeping) return { key: 'sleep', label: 'Sleeping', e: '😴' };
  if (G.sick) return { key: 'sick', label: 'Under the weather', e: '🤒' };
  if (G.injured) return { key: 'injured', label: 'Injured', e: '🤕' };
  if (S.hunger < 18) return { key: 'hungry', label: 'Starving', e: '🍖' };
  if (S.thirst < 18) return { key: 'thirsty', label: 'Parched', e: '🥵' };
  if (S.energy < 15) return { key: 'tired', label: 'Exhausted', e: '🥱' };
  if (S.hygiene < 20 || G.messes >= 3) return { key: 'dirty', label: 'Stinky', e: '🫧' };
  if (S.sadness > 70) return { key: 'sad', label: 'Very sad', e: '😢' };
  if (G.pers.temper > 35 && S.happiness < 40) return { key: 'angry', label: 'Grumpy', e: '😠' };
  if (S.fun < 22) return { key: 'bored', label: 'Bored', e: '😑' };
  if (env.cold && S.energy < 40) return { key: 'cold', label: 'Chilly', e: '🥶' };
  if (S.happiness > 85 && S.sadness < 20) return { key: 'ecstatic', label: 'Ecstatic', e: '🤩' };
  if (S.happiness > 65) return { key: 'happy', label: 'Happy', e: '😄' };
  if (S.happiness > 40) return { key: 'content', label: 'Content', e: '🙂' };
  return { key: 'meh', label: 'Meh', e: '😐' };
};
W.persTitle = function (p) {
  const arr = W.AXIS_KEYS.map(k => ({ k, v: p[k], a: Math.abs(p[k]) })).sort((a, b) => b.a - a.a);
  if (arr[0].a < 12) return 'Balanced Rookie';
  const a1 = W.AXES[arr[1].k], first = W.AXES[arr[0].k];
  const adj = arr[1].a < 12 ? '' : (arr[1].v > 0 ? a1.pos : a1.neg) + ' ';
  return adj + (arr[0].v > 0 ? first.npos : first.nneg);
};
W.pathTitle = function (G) {
  if (!G.path || !W.PATHS[G.path]) return null;
  const P = W.PATHS[G.path], tier = G.age >= 60 ? 2 : G.age >= 25 ? 1 : 0;
  return P.tiers[tier];
};
W.xpNeed = l => 40 + 30 * (l - 1);

W.BADGE_CATS = [
  { id: 'care', n: 'Care', e: '🍖' }, { id: 'growth', n: 'Growth', e: '🌱' }, { id: 'heart', n: 'Heart', e: '💗' },
  { id: 'games', n: 'Games', e: '🎮' }, { id: 'world', n: 'World', e: '🌍' }, { id: 'style', n: 'Style', e: '👑' }, { id: 'secret', n: 'Secret', e: '❓' }
];
W.BADGE_TIERS = [null, { n: 'Bronze', c: '#d9955a', coins: 2 }, { n: 'Silver', c: '#cfd8e6', coins: 5 }, { n: 'Gold', c: '#ffcf4a', coins: 10 }];
(function () {
  const T = G => G.totals, arr = a => (a || []).length;
  const B = [];
  /* b(cat, tier, id, emoji, name, desc, test, progress?, secret?) */
  const b = (cat, tier, id, e, n, d, t, p, secret) => B.push({ cat, tier, id, e, n, d, t, p, secret: !!secret });
  const cnt = (cat, tier, id, e, n, d, f, k) => b(cat, tier, id, e, n, d, G => f(G) >= k, G => [Math.min(f(G), k), k]);
  const wins = (G, id) => (T(G).gameWins || {})[id] || 0;
  /* CARE */
  b('care', 1, 'hatch', '🥚', 'Hatched!', 'Welcomed a Warrior into the world.', G => true);
  cnt('care', 1, 'fed25', '🍖', 'Hearty Eater', 'Feed your Warrior 25 times.', G => T(G).fed, 25);
  cnt('care', 2, 'fed100', '🍗', 'Feast Master', 'Feed your Warrior 100 times.', G => T(G).fed, 100);
  b('care', 2, 'foods', '🍽️', 'Taste Tester', 'Try every food on the menu.', G => arr(T(G).foods) >= W.FOODS.length, G => [arr(T(G).foods), W.FOODS.length]);
  b('care', 2, 'drinks', '🥤', 'Sommelier', 'Try every drink on the menu.', G => arr(T(G).drinks) >= W.DRINKS.length, G => [arr(T(G).drinks), W.DRINKS.length]);
  cnt('care', 1, 'clean', '🫧', 'Squeaky Clean', 'Clean up 10 times.', G => T(G).cleaned, 10);
  cnt('care', 2, 'clean50', '✨', 'Sparkle Squad', 'Clean up 50 times.', G => T(G).cleaned, 50);
  cnt('care', 1, 'heals5', '🩹', 'Field Medic', 'Heal your Warrior 5 times.', G => T(G).heals, 5);
  cnt('care', 2, 'revived', '❤️‍🔥', 'Back From the Brink', 'Revive a knocked-out Warrior.', G => T(G).revived || 0, 1);
  cnt('care', 2, 'pets50', '💗', 'Cuddle Champion', 'Pet your Warrior 50 times.', G => T(G).pets, 50);
  cnt('care', 1, 'pokes100', '👉', 'Poke Master', 'Poke your Warrior 100 times.', G => T(G).pokes, 100);
  cnt('care', 1, 'sleeps10', '😴', 'Sleepyhead', 'Put your Warrior to bed 10 times.', G => T(G).sleeps, 10);
  cnt('care', 1, 'spent20', '🛍️', 'Big Spender', 'Spend 20 coins on food and drinks.', G => T(G).spent || 0, 20);
  /* GROWTH */
  cnt('growth', 1, 'day1', '🌅', 'Day One', 'Survive the first full day.', G => G.age, 1);
  cnt('growth', 1, 'week', '📅', 'One Week Old', 'Seven days of heroism.', G => G.age, 7);
  cnt('growth', 2, 'month', '🗓️', 'One Month Old', '30 days. Bards are writing songs.', G => G.age, 30);
  cnt('growth', 2, 'day50', '🎂', 'Half Century', 'Reach day 50.', G => G.age, 50);
  cnt('growth', 3, 'mythic', '🌟', 'Mythic', 'Reach day 100.', G => G.age, 100);
  cnt('growth', 1, 'lvl5', '5️⃣', 'Level 5', 'Reach level 5.', G => G.level, 5);
  cnt('growth', 1, 'lvl10', '🔟', 'Level 10', 'Reach level 10.', G => G.level, 10);
  cnt('growth', 2, 'lvl20', '⭐', 'Seasoned Hero', 'Reach level 20.', G => G.level, 20);
  cnt('growth', 3, 'lvl30', '👑', 'Hero of Legend', 'Reach level 30.', G => G.level, 30);
  cnt('growth', 1, 'stage2', '🌠', 'Rising Star', 'Evolve into a Squire.', G => W.stageOf(G.age), 2);
  cnt('growth', 2, 'stage5', '🏆', 'Champion Rank', 'Evolve into a Champion.', G => W.stageOf(G.age), 5);
  cnt('growth', 3, 'stage6', '🏛️', 'Living Legend', 'Evolve into a Legend.', G => W.stageOf(G.age), 6);
  b('growth', 1, 'path', '🧭', 'Found Their Path', 'Grow into a unique life path.', G => !!G.path);
  cnt('growth', 1, 'pathswitch', '🔄', 'Change of Heart', 'Switch to a different life path.', G => T(G).pathSwitch || 0, 1);
  cnt('growth', 2, 'str50', '💪', 'Mighty', 'Strength reached 50.', G => G.stats.strength, 50);
  cnt('growth', 3, 'str90', '🗿', 'Titan', 'Strength reached 90.', G => G.stats.strength, 90);
  cnt('growth', 2, 'wis50', '🧠', 'Sage', 'Wisdom reached 50.', G => G.stats.wisdom, 50);
  cnt('growth', 3, 'wis90', '🔮', 'Oracle', 'Wisdom reached 90.', G => G.stats.wisdom, 90);
  cnt('growth', 2, 'cou50', '🦁', 'Fearless', 'Courage reached 50.', G => G.stats.courage, 50);
  cnt('growth', 2, 'bond50', '💞', 'Best Friends', 'Bond reached 50.', G => G.stats.bond, 50);
  cnt('growth', 3, 'bond90', '🔗', 'Soulbound', 'Bond reached 90.', G => G.stats.bond, 90);
  /* HEART (good and bad news, streaks) */
  cnt('heart', 1, 'good1', '⭐', 'First Good Deed', 'Report a positive moment.', G => T(G).good, 1);
  cnt('heart', 2, 'good25', '☀️', 'Sunshine Spreader', 'Report 25 positive moments.', G => T(G).good, 25);
  cnt('heart', 3, 'good100', '🏮', 'Beacon of Hope', 'Report 100 positive moments.', G => T(G).good, 100);
  cnt('heart', 1, 'bad1', '🛡️', 'Brave Face', 'Report a tough moment. That takes guts.', G => T(G).bad, 1);
  cnt('heart', 2, 'bad10', '🪨', 'Thick Skinned', 'Report 10 tough moments.', G => T(G).bad, 10);
  cnt('heart', 1, 'pos5', '🔥', 'Hot Streak', 'Five positive reports in a row.', G => G.streaks.bestPos, 5);
  cnt('heart', 2, 'pos10', '⚡', 'Unstoppable', 'Ten positive reports in a row.', G => G.streaks.bestPos, 10);
  cnt('heart', 1, 'neg3', '🌩️', 'Storm Survivor', 'Weather three rough reports in a row.', G => G.streaks.bestNeg, 3);
  b('heart', 2, 'comeback', '🌈', 'Comeback Kid', 'A good moment right after a rough streak.', G => !!G._comeback);
  b('heart', 2, 'cats', '🎯', 'Well Rounded', 'Report good news from 6 different areas of life.', G => arr(T(G).goodCats) >= 6, G => [Math.min(6, arr(T(G).goodCats)), 6]);
  cnt('heart', 1, 'epic', '🎆', 'Epic Moment', 'Report an Epic-sized moment.', G => T(G).epic || 0, 1);
  cnt('heart', 1, 'scar', '⚔️', 'Battle-Scarred', 'Earn a scar. Looks cool, stings a lot.', G => G.scars, 1);
  cnt('heart', 2, 'scar3', '🩸', 'Walking Legend', 'Earn three scars.', G => G.scars, 3);
  cnt('heart', 1, 'checkin3', '🗓️', 'Regular', 'Visit 3 days in a row.', G => G.streaks.bestCheckin, 3);
  cnt('heart', 2, 'checkin7', '💌', 'Devoted', 'Visit 7 days in a row.', G => G.streaks.bestCheckin, 7);
  cnt('heart', 3, 'checkin30', '🤝', 'Loyal Companion', 'Visit 30 days in a row.', G => G.streaks.bestCheckin, 30);
  /* GAMES */
  cnt('games', 1, 'games', '🎮', 'Gamer', 'Win 5 mini-games.', G => T(G).won, 5);
  cnt('games', 2, 'won25', '🕹️', 'Arcade Legend', 'Win 25 mini-games.', G => T(G).won, 25);
  b('games', 1, 'sampler', '🎲', 'Game Sampler', 'Play 5 different mini-games.', G => Object.keys(T(G).games || {}).length >= 5, G => [Math.min(5, Object.keys(T(G).games || {}).length), 5]);
  b('games', 3, 'allgames', '🧩', 'Completionist', 'Play every mini-game at least once.', G => Object.keys(T(G).games || {}).length >= Object.keys(W.MG.GAMES).length, G => [Object.keys(T(G).games || {}).length, Object.keys(W.MG.GAMES).length]);
  cnt('games', 2, 'perfect', '💯', 'Perfectionist', 'Get a perfect score in any game.', G => T(G).perfects || 0, 1);
  cnt('games', 3, 'perfect5', '💎', 'Flawless', 'Get 5 perfect scores.', G => T(G).perfects || 0, 5);
  cnt('games', 1, 'w_rain', '🪙', 'Gold Rush', 'Win Treasure Rain 3 times.', G => wins(G, 'rain'), 3);
  cnt('games', 1, 'w_splat', '🟢', 'Slime Slayer', 'Win Slime Splat 3 times.', G => wins(G, 'splat'), 3);
  cnt('games', 1, 'w_cups', '🎩', 'Eagle Eyes', 'Win Cups & Coin 3 times.', G => wins(G, 'cups'), 3);
  cnt('games', 1, 'w_run', '🏃', 'Marathoner', 'Win Rush Run 3 times.', G => wins(G, 'run'), 3);
  cnt('games', 1, 'w_draw', '🤠', 'Fastest Draw', 'Win Quick Draw 3 times.', G => wins(G, 'draw'), 3);
  cnt('games', 1, 'w_match', '🐘', 'Elephant Memory', 'Win Relic Match 3 times.', G => wins(G, 'match'), 3);
  cnt('games', 1, 'w_hoard', '🐉', 'Dragon Tamer', "Win Dragon's Hoard 3 times.", G => wins(G, 'hoard'), 3);
  cnt('games', 1, 'w_bull', '🏹', 'Sharpshooter', 'Win Bullseye 3 times.', G => wins(G, 'bull'), 3);
  cnt('games', 1, 'w_duel', '🗡️', 'Duelist', 'Win Dummy Duel 3 times.', G => wins(G, 'duel'), 3);
  cnt('games', 1, 'w_rune', '🔮', 'Rune Reader', 'Win Rune Memory 3 times.', G => wins(G, 'rune'), 3);
  /* WORLD (weather, time of day, scenery, backups) */
  const wx = k => G => (T(G).wx || []).includes(k);
  b('world', 1, 'wx_rain', '🌧️', 'Rainy Day', 'Experience rain.', wx('rain'));
  b('world', 1, 'wx_snow', '⛄', 'Snow Day', 'Experience snow.', wx('snow'));
  b('world', 2, 'wx_storm', '⛈️', 'Storm Chaser', 'Experience a thunderstorm.', wx('storm'));
  b('world', 1, 'wx_fog', '🌫️', 'Fog Walker', 'Experience fog.', wx('fog'));
  b('world', 1, 'wx_hot', '🥵', 'Heat Wave', 'Survive a hot day.', wx('hot'));
  b('world', 1, 'wx_cold', '🥶', 'Deep Freeze', 'Survive a freezing day.', wx('cold'));
  b('world', 1, 'wx_night', '🦉', 'Night Owl', 'Visit your Warrior at night.', wx('night'));
  b('world', 2, 'wx_all', '🔭', 'Weather Watcher', 'Experience 6 different kinds of weather.', G => arr(T(G).wx) >= 6, G => [Math.min(6, arr(T(G).wx)), 6]);
  b('world', 1, 'scn3', '🧳', 'Tourist', 'Visit 3 different sceneries.', G => arr(T(G).scenes) >= 3, G => [Math.min(3, arr(T(G).scenes)), 3]);
  b('world', 2, 'scn8', '🗺️', 'World Traveler', 'Visit 8 different sceneries.', G => arr(T(G).scenes) >= 8, G => [Math.min(8, arr(T(G).scenes)), 8]);
  b('world', 3, 'scnall', '🌍', 'Globetrotter', 'Visit every scenery.', G => arr(T(G).scenes) >= W.LANDSCAPES.length, G => [arr(T(G).scenes), W.LANDSCAPES.length]);
  b('world', 1, 'loc', '📍', 'Local Hero', 'Set your location for real weather.', G => G.loc && G.loc.lat != null);
  cnt('world', 1, 'backup', '💾', 'Safe & Sound', 'Export a backup of your Warrior.', G => T(G).exports || 0, 1);
  cnt('world', 1, 'rich', '💰', 'Coin Hoarder', 'Hold 50 coins at once.', G => G.coins, 50);
  cnt('world', 2, 'rich150', '🏦', 'Dragon Hoard', 'Hold 150 coins at once.', G => G.coins, 150);
  /* STYLE */
  cnt('style', 1, 'style', '👑', 'Fashion Icon', 'Gain three growth accessories.', G => G.traits.length, 3);
  cnt('style', 2, 'wardrobe', '🧥', 'Walking Wardrobe', 'Gain six growth accessories.', G => G.traits.length, 6);
  b('style', 3, 'winged', '🪽', 'Winged', 'Earn spectral wings.', G => G.traits.includes('wings'));
  cnt('style', 1, 'skills3', '⚡', 'Skill Collector', 'Learn three skills.', G => G.skills.length, 3);
  cnt('style', 2, 'skills10', '🌳', 'Skill Tree', 'Learn ten skills.', G => G.skills.length, 10);
  cnt('style', 3, 'skillsall', '🥋', 'Grandmaster', 'Learn every skill.', G => G.skills.length, W.SKILLS.length);
  cnt('style', 1, 'quirks5', '🤪', 'Quirky', 'Pick up five quirks.', G => G.quirks.length, 5);
  cnt('style', 2, 'quirks12', '🦄', 'One of a Kind', 'Pick up twelve quirks.', G => G.quirks.length, 12);
  cnt('style', 1, 'frame', '🎨', 'Custom Frame', 'Change the color of your device frame.', G => T(G).frameChanged || 0, 1);
  cnt('style', 2, 'build', '🏋️', 'Built Different', 'Grow a Burly build.', G => G.build, 1.5);
  /* SECRET (hidden until unlocked) */
  b('secret', 3, 'legendary', '🌈', 'Born Legendary', 'Hatched a Legendary Warrior.', G => G.dna && G.dna.rarity === 'legendary', null, true);
  b('secret', 1, 'luckyegg', '🍀', 'Lucky Egg', 'Hatched a Rare, Epic or Legendary Warrior.', G => G.dna && ['rare', 'epic', 'legendary'].includes(G.dna.rarity), null, true);
  cnt('secret', 1, 'shroom', '🍄', 'Mushroom Gambler', 'Eat five mystery mushrooms.', G => T(G).mushrooms || 0, 5); B[B.length - 1].secret = true;
  b('secret', 1, 'midnight', '🌙', 'Midnight Snack', 'Feed your Warrior between midnight and 4 am.', G => (T(G).nightFeeds || 0) >= 1, null, true);
  b('secret', 1, 'earlybird', '🐦', 'Early Bird', 'Visit your Warrior between 5 and 7 am.', G => !!T(G).early, null, true);
  b('secret', 2, 'perfectday', '🌤️', 'Perfect Day', 'Have every need and happiness above 90 at once.', G => !!T(G).perfectDay, null, true);
  W.BADGES = B;
})();

/* growth: scoring of life paths based on how the Warrior has lived so far */
W.pathScores = function (G) {
  const S = G.stats, P = G.pers, T = G.totals, St = G.streaks, up = v => Math.max(0, v);
  return {
    brawler: S.strength * 1.1 + T.trained * .8 + up(P.vigor) * .25,
    sage: S.wisdom * 1.2 + up(P.curiosity) * .4 + T.played * .15,
    guardian: S.bond * .9 + S.courage * .6 + up(P.warmth) * .35 + T.pets * .2,
    daredevil: up(P.bravery) * .5 + up(P.vigor) * .45 + S.courage * .6,
    trickster: up(P.curiosity) * .35 + up(P.temper) * .25 + up(-P.warmth) * .2 + T.played * .3,
    mystic: up(P.curiosity) * .45 + S.wisdom * .5 + up(-P.temper) * .35,
    berserker: up(P.temper) * .6 + S.strength * .7 + G.scars * 8,
    dreamer: up(-P.vigor) * .5 + up(P.warmth) * .3 + S.happiness * .2,
    survivor: G.scars * 12 + T.bad * 2 + S.courage * .5 + St.bestNeg * 3,
    radiant: T.good * 2 + St.bestPos * 4 + S.happiness * .3
  };
};
W.pickPath = function (G, bias) {
  const sc = W.pathScores(G);
  return W.wpick(W.PATH_KEYS, k => Math.exp(sc[k] / 28) * W.rnd(.5, 1.5) * (k === bias ? 1.6 : 1));
};
W.lookNote = function (G, age) {
  const d = G.dna, CL = d.cls < 0 ? W.CLASS_NEUTRAL : W.CLASSES[d.cls], male = d.gender === 'male', n = [];
  if (age === 2) n.push('The eggshell fell off. Now rocking a headband.');
  if (age === 4) n.push(`Got a proper ${CL.name} headpiece.`);
  if (age === 5) n.push('Upgraded to real armor and a better weapon.');
  if (age === 10) n.push('Earned a swishy cape!');
  if (age === 12 && CL.shield && ['sword', 'axe', 'mace', 'dagger', 'spear'].includes(d.weapon || 'sword')) n.push('Picked up a shield.');
  if (age === 15) n.push('Armor upgraded to plated gear.');
  if (age === 35) n.push('Gleaming Champion armor with a gem.');
  if (age === 60) n.push('Legendary armor that glows!');
  if (age === 100) n.push('Mythic armor with a lavender glow.');
  if (age > 0 && age % 8 === 0 && age <= 24) n.push('Hair grew a bit longer.');
  if (age === 45) n.push('A few gray hairs showed up. Distinguished!');
  if (age === 70) n.push('Hair is going silver. Very wise-looking.');
  if (male && age === 14 && ['human', 'orc', 'undead'].includes(d.race) && d.beardType < .45) n.push('Stubble is coming in.');
  if (male && age === 30 && ['human', 'orc', 'undead'].includes(d.race) && d.beardType < .45) n.push('Grew a full beard.');
  if (d.race === 'dwarf' && male && age === 3) n.push('A tiny beard appeared.');
  if (d.race === 'dwarf' && male && age === 10) n.push('The beard is magnificent now.');
  return n.join(' ');
};

W.Game = {
  get G() { return W.G; },
  /* ---------- persistence ---------- */
  normalize(s) {
    const d = W.defaultState(), o = Object.assign(d, s);
    ['stats', 'settings', 'pers', 'streaks', 'totals'].forEach(k => { o[k] = Object.assign(W.defaultState()[k], (s && s[k]) || {}); });
    ['skills', 'quirks', 'badges', 'journal', 'lastOutcomes', 'pending', 'petTimes', 'traits', 'recentGrowth'].forEach(k => { if (!Array.isArray(o[k])) o[k] = []; });
    if (typeof o.build !== 'number') o.build = 0;
    if (!o.best || typeof o.best !== 'object') o.best = {};
    ['games', 'gameWins'].forEach(k => { if (!o.totals[k] || typeof o.totals[k] !== 'object' || Array.isArray(o.totals[k])) o.totals[k] = {}; });
    ['wx', 'scenes', 'foods', 'drinks', 'goodCats', 'badCats', 'monsterKinds'].forEach(k => { if (!Array.isArray(o.totals[k])) o.totals[k] = []; });
    if (!o.landscape) o.landscape = 'auto';
    return o;
  },
  load() {
    const s = W.store.load();
    W.G = (s && s.v) ? this.normalize(s) : W.defaultState();
    if (W.G.stage === 'alive' && !W.G.needsName && (W.G.badgeV || 0) < 3) { try { this.checkBadges(true); } catch (e) { } W.G.badgeV = 3; }
    return W.G;
  },
  save() { if (W.G && !W.noSave) W.store.save(W.G); },
  log(k, txt) { const G = W.G; G.journal.unshift({ t: Date.now(), k, txt }); if (G.journal.length > 400) G.journal.length = 400; },
  /* ---------- birth (the name comes AFTER hatching) ---------- */
  hatch(gender, race, opts) {
    const G = W.G; const seed = (crypto.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] : Math.floor(Math.random() * 4294967295));
    G.name = ''; G.needsName = true; G.gender = gender; G.race = race; G.seed = seed; G.dna = W.makeDNA(seed, gender, race, opts);
    G.born = Date.now(); G.stage = 'alive'; G.age = 0; G.lastTick = Date.now();
    G.instrument = (opts && opts.instrument) || null;
    const r = W.mulberry(seed ^ 0x9e3779b9);
    W.AXIS_KEYS.forEach(k => G.pers[k] = Math.round((r() * 2 - 1) * 45));
    G.streaks.lastDay = new Date().toDateString();
    this.checkBadges(true); this.save();
  },
  nameWarrior(name) {
    const G = W.G; G.name = name; G.needsName = false;
    const d = G.dna, rar = W.RARITY.find(x => x.id === d.rarity).name, wp = W.WEAPONS.find(w => w.id === d.weapon);
    const ins = W.INSTRUMENTS && G.instrument ? W.INSTRUMENTS.find(i => i.id === G.instrument) : null;
    this.log('growth', `${name} hatched! A ${rar} ${W.RACES[G.race].name} ${G.gender === 'male' ? 'boy' : 'girl'} warrior, ready with a ${wp ? wp.name.toLowerCase() : 'sword'}${ins ? ` and a little ${ins.name.toLowerCase()}` : ''}.`);
    this.save();
  },
  /* rename after hatching: costs coins (the price goes up a little each time) */
  renameCost() { return 20 + Math.min(4, W.G.renames || 0) * 5; },
  rename(name) {
    const G = W.G, n = String(name || '').trim().replace(/\s+/g, ' ').slice(0, 12), cost = this.renameCost();
    if (!n) return { ok: false, msg: 'Type a new name first.' };
    if (n === G.name) return { ok: false, msg: `${G.name} already has that name.` };
    if (G.coins < cost) return { ok: false, msg: `Not enough coins. A new name costs ${cost} (you have ${G.coins}).` };
    const old = G.name; G.coins -= cost; G.renames = (G.renames || 0) + 1; G.totals.spent = (G.totals.spent || 0) + cost; G.name = n;
    this.log('growth', `${old} is now called ${n}! (-${cost} coins)`);
    this.save(); return { ok: true, old, cost };
  },
  /* ---------- helpers ---------- */
  setStat(k, v) { W.G.stats[k] = W.clamp(v); },
  addXP(n) {
    const G = W.G; if (!n) return; G.xp += n;
    while (G.xp >= W.xpNeed(G.level)) {
      G.xp -= W.xpNeed(G.level); G.level++; G.coins += G.level * 2;
      G.stats.strength = W.clamp(G.stats.strength + 1); G.stats.courage = W.clamp(G.stats.courage + 1);
      this.log('level', `${G.name} reached level ${G.level}! (+${G.level * 2} coins)`);
      W.bus.emit('levelup', G.level);
    }
  },
  applyFx(fx, mult = 1, jitter = true) {
    const G = W.G, out = [];
    Object.keys(fx).forEach(k => {
      let v = fx[k] * mult * (jitter ? W.rnd(.82, 1.22) : 1);
      v = k === 'coins' ? Math.round(v) : Math.round(v * 10) / 10;
      if (!v) return;
      if (k === 'xp') { this.addXP(Math.round(v)); out.push({ k, v: Math.round(v) }); return; }
      if (k === 'coins') { G.coins = Math.max(0, G.coins + v); out.push({ k, v }); return; }
      G.stats[k] = W.clamp(G.stats[k] + v);
      if (k === 'happiness') G.moodBoost = W.clamp(G.moodBoost + v * .5, -35, 35);
      if (k === 'sadness' && v > 0) G.moodBoost = W.clamp(G.moodBoost - v * .3, -35, 35);
      out.push({ k, v: Math.round(v) });
    });
    return out.filter(o => o.v !== 0);
  },
  shiftPers(p, mult = 1) { if (!p) return; Object.keys(p).forEach(k => { W.G.pers[k] = W.clamp(W.G.pers[k] + p[k] * mult * W.rnd(.7, 1.3), -100, 100); }); },
  grantTrait(id) {
    const G = W.G; if (G.traits.includes(id) || (G.traits.length >= 7 && id !== 'wings')) return false;
    G.traits.push(id); const t = W.TRAITS[id]; this.log('growth', `${G.name} gained a new look: ${t.n}.`); return true;
  },
  checkBadges(silent) {
    const G = W.G;
    W.BADGES.forEach(b => {
      if (G.badges.includes(b.id)) return; let ok = false; try { ok = b.t(G); } catch (e) { ok = false; }
      if (!ok) return; G.badges.push(b.id);
      if (!silent) { const tr = W.BADGE_TIERS[b.tier]; G.coins += tr.coins; this.log('badge', `Badge unlocked: ${b.n} (+${tr.coins} coins)`); W.bus.emit('badge', b); }
    });
  },
  /* record weather / scenery / time-of-day sightings (for world badges) */
  noteWorld(env) {
    const G = W.G, T = G.totals, add = (a, v) => { if (!a.includes(v)) a.push(v); };
    add(T.wx, env.kind === 'clear' ? 'clear' : env.kind); if (env.night) add(T.wx, 'night'); if (env.hot) add(T.wx, 'hot'); if (env.cold) add(T.wx, 'cold');
    add(T.scenes, W.landscapeFor(G));
    const hr = new Date().getHours(); if (hr >= 5 && hr < 7) T.early = 1;
    const S = G.stats; if (!G.sleeping && !G.ko && S.hunger > 90 && S.thirst > 90 && S.fun > 90 && S.energy > 90 && S.hygiene > 90 && S.happiness > 90 && S.health > 90) T.perfectDay = 1;
  },
  /* ---------- simulation ---------- */
  advance(dt, offline) {
    const G = W.G, S = G.stats, env = W.getEnv(G), h = dt / 3600, f = offline ? .6 : 1, sl = G.sleeping;
    if (G.ko) { S.sadness = W.clamp(S.sadness + 2 * h); return; }
    const vig = G.pers.vigor;
    let hungerR = 5, thirstR = 7 * (env.hot ? 1.45 : 1) * (env.cold ? .85 : 1), funR = 6 * (1 + vig / 250), energyR = 4 * (1 + vig / 300), hygR = 1.6;
    if (env.cold) hungerR *= 1.25;
    if (sl) { hungerR *= .3; thirstR *= .3; funR *= .3; hygR *= .5; }
    S.hunger -= hungerR * h * f; S.thirst -= thirstR * h * f; S.fun -= funR * h * f; S.hygiene -= hygR * h * f;
    if (sl) S.energy += 15 * h; else S.energy -= energyR * h * f;
    if (G.messes) S.hygiene -= G.messes * 1.5 * h;
    BASE.forEach(k => S[k] = W.clamp(S[k]));
    let dh = 0;
    if (S.hunger < 8 || S.thirst < 8) dh -= 7; if (S.hygiene < 15) dh -= 2; if (G.sick) dh -= 3; if (S.energy < 5) dh -= 2;
    if (dh === 0 && !G.sick && S.hunger > 30 && S.thirst > 30) dh = G.injured ? .6 : 4;
    S.health = W.clamp(S.health + dh * h * (dh < 0 ? f : 1));
    const avg = (S.hunger + S.thirst + S.fun + S.energy + S.hygiene) / 5;
    if (avg < 35) S.sadness += 6 * h; else if (S.happiness > 55) S.sadness -= 3 * h; else S.sadness -= 1 * h;
    S.sadness = W.clamp(S.sadness);
    G.moodBoost -= Math.sign(G.moodBoost) * Math.min(Math.abs(G.moodBoost), 6 * h);
    const target = W.clamp(.55 * avg + .3 * (100 - S.sadness) + .15 * S.bond + G.moodBoost);
    S.happiness = W.clamp(S.happiness + (target - S.happiness) * Math.min(1, dt / 900));
    if (!sl) {
      G.messT = (G.messT || 0) + dt;
      if (G.messT > (G.messNext || (G.messNext = W.rnd(5400, 10800)))) { G.messT = 0; G.messNext = W.rnd(5400, 10800); if (G.messes < 4) { G.messes++; if (!offline) W.bus.emit('mess'); } }
    }
    if (!G.sick && (S.hygiene < 25 || (env.cold && S.energy < 30)) && Math.random() < h * .25) { G.sick = true; this.log('care', `${G.name} caught the sniffles.`); if (!offline) W.bus.emit('toast', `${G.name} caught the sniffles 🤧`); }
    if (S.health <= 0 && !G.ko) { G.ko = true; S.health = 0; G.sleeping = false; this.log('bad', `${G.name} got knocked out! Needs healing.`); if (!offline) { W.bus.emit('ko'); } }
  },
  nightHours(t0, t1) {
    let n = 0; for (let t = t0; t < t1; t += 15 * 60e3) { const hr = new Date(t).getHours(); if (hr >= 22 || hr < 7) n += .25; } return Math.min(n, 9);
  },
  autoSleepCheck() {
    const G = W.G; if (!G.settings.bedtime || G.ko) return;
    const hr = new Date().getHours(), night = hr >= 22 || hr < 7;
    if (!G.sleeping && night && G.stats.energy < 70 && !G.manualWake) { this.sleep(true); }
    if (G.sleeping && G.autoSleep && (!night && hr >= 7 || G.stats.energy >= 100 && !night)) { this.wake(true); }
    if (G.sleeping && !G.autoSleep && G.stats.energy >= 100) this.wake(true);
    if (!night) G.manualWake = false;
  },
  tick(now) {
    const G = W.G; if (!G || G.stage !== 'alive') return;
    const dt = (now - G.lastTick) / 1000; if (dt <= 0) { G.lastTick = now; return; }
    if (dt < 120) this.advance(dt, false);
    else this.catchUp(now, dt);
    G.lastTick = now;
    if (G.needsName) return;
    this.autoSleepCheck(); this.checkDays(now); this.noteWorld(W.getEnv(G)); this.checkBadges();
  },
  catchUp(now, dt) {
    const G = W.G, S = G.stats, before = {}; BASE.concat(['health']).forEach(k => before[k] = S[k]);
    const eff = Math.min(dt, 10 * 3600);
    const night = G.settings.bedtime ? this.nightHours(now - dt * 1000, now) * 3600 : 0;
    const nightEff = Math.min(night, eff * .8), awake = Math.max(0, eff - nightEff);
    if (nightEff > 60) { G.sleeping = true; this.advance(nightEff, true); }
    G.sleeping = false; this.advance(awake, true);
    G.sleeping = false; G.autoSleep = false;
    BASE.forEach(k => { const floor = Math.min(before[k], 12); S[k] = Math.max(S[k], floor); });
    S.health = Math.max(S.health, Math.min(before.health, 40));
    if (G.ko && before.health > 0) { G.ko = false; S.health = Math.max(S.health, 25); }
    const msgs = Math.floor(Math.min(dt, 10 * 3600) / 7200); G.messes = Math.min(4, G.messes + Math.min(msgs, 2));
    if (dt > 900) G.pending.push({ type: 'away', mins: Math.round(dt / 60) });
  },
  checkDays(now) {
    const G = W.G, na = Math.floor((now - G.born) / 864e5);
    let n = 0; while (G.age < na && n < 60) { G.age++; n++; this.dawn(); }
    const today = new Date().toDateString();
    if (G.streaks.lastDay !== today) {
      const y = new Date(Date.now() - 864e5).toDateString();
      G.streaks.checkin = G.streaks.lastDay === y ? G.streaks.checkin + 1 : 1;
      G.streaks.bestCheckin = Math.max(G.streaks.bestCheckin, G.streaks.checkin);
      G.streaks.lastDay = today;
      if (G.streaks.checkin > 1 && G.streaks.checkin % 3 === 0) { const c = G.streaks.checkin; G.coins += Math.min(10, c); G.pending.push({ type: 'checkin', days: c, coins: Math.min(10, c) }); this.log('event', `${c}-day check-in streak! +${Math.min(10, c)} coins.`); }
    }
  },
  /* A new day: growth event, personality drift, physical growth, life path and new looks */
  dawn() {
    const G = W.G, S = G.stats, env = W.getEnv(G), old = W.stageOf(G.age - 1), cur = W.stageOf(G.age);
    const ms = W.MILESTONES[G.age];
    let ev;
    if (ms) ev = ms;
    else {
      const pool = W.GROWTH.filter(e => (!e.when || e.when(G, env)) && !G.recentGrowth.includes(e.t));
      ev = W.wpick(pool.length ? pool : W.GROWTH, e => e.when ? 2.6 : 1);
      G.recentGrowth.push(ev.t); if (G.recentGrowth.length > 22) G.recentGrowth.shift();
    }
    const fx = this.applyFx(ev.fx || {}, 1, true); this.shiftPers(ev.p);
    let extra = '';
    if (ev.quirk) { const free = W.QUIRKS.filter(q => !G.quirks.includes(q)); if (free.length) { const q = W.pick(free); G.quirks.push(q); extra = ` New quirk: "${q}".`; } }
    /* care-driven drift */
    const avg = (S.hunger + S.thirst + S.fun + S.energy + S.hygiene) / 5;
    if (avg > 62) { G.pers.warmth = W.clamp(G.pers.warmth + 2, -100, 100); G.pers.temper = W.clamp(G.pers.temper - 2, -100, 100); }
    else if (avg < 38) { G.pers.temper = W.clamp(G.pers.temper + 3, -100, 100); G.pers.warmth = W.clamp(G.pers.warmth - 2, -100, 100); S.sadness = W.clamp(S.sadness + 6); }
    W.AXIS_KEYS.forEach(k => { G.pers[k] = W.clamp(G.pers[k] + W.rnd(-5, 5), -100, 100); });
    S.strength = W.clamp(S.strength + .6); S.wisdom = W.clamp(S.wisdom + .5); S.courage = W.clamp(S.courage + .4);
    const notes = [];
    /* life path: chosen at day 10, and may evolve at 35, 60 and 100 */
    if (G.age >= 10 && !G.path) {
      G.path = W.pickPath(G); const P = W.PATHS[G.path]; notes.push(`${P.icon} Found their life path: the ${P.name}! ${P.blurb}`);
      this.log('stage', `${G.name} found their path: ${P.name}.`);
      const t = W.pick(P.traits); if (this.grantTrait(t)) notes.push(`${W.TRAITS[t].e} Gained: ${W.TRAITS[t].n}.`);
    } else if (G.path && [35, 60, 100].includes(G.age)) {
      const np = W.pickPath(G, G.path);
      if (np !== G.path) { const P = W.PATHS[np]; G.path = np; G.totals.pathSwitch = (G.totals.pathSwitch || 0) + 1; notes.push(`${P.icon} A change of heart! They now walk the path of the ${P.name}.`); this.log('stage', `${G.name} switched to the ${P.name} path.`); }
      else notes.push(`${W.PATHS[G.path].icon} Mastering the ${W.PATHS[G.path].name} path. Now known as "${W.pathTitle(G)}".`);
    }
    if (G.path) { const P = W.PATHS[G.path]; S[P.stat] = W.clamp(S[P.stat] + .5); if (Math.random() < .2) { const t = P.traits.find(x => !G.traits.includes(x)); if (t && G.age >= 12 && this.grantTrait(t)) notes.push(`${W.TRAITS[t].e} Gained: ${W.TRAITS[t].n}.`); } }
    /* accessories earned through how they have grown */
    const P = G.pers, tg = (id, p) => { if (!G.traits.includes(id) && Math.random() < p && this.grantTrait(id)) notes.push(`${W.TRAITS[id].e} Gained: ${W.TRAITS[id].n}.`); };
    if (G.age >= 6 && S.wisdom >= 18) tg('glasses', .08 + (P.curiosity > 20 ? .08 : 0));
    if (G.age >= 6 && P.curiosity > 20 && P.vigor > 0) tg('goggles', .08);
    if (G.age >= 8 && S.strength >= 25) tg('armbands', .1);
    if (G.age >= 8 && P.temper > 25) tg('warpaint', .08);
    if (G.age >= 10 && G.scars >= 1 && S.courage >= 15) tg('eyepatch', .05 * G.scars);
    if (G.age >= 7) tg('earring', .03);
    if (G.age >= 10 && S.wisdom >= 30 && P.curiosity > 10) tg('tattoo', .07);
    if (G.age >= 7 && G.streaks.bestPos >= 5) tg('halo', .08);
    if (G.age >= 9 && env.cold) tg('scarf', .2);
    if (G.age >= 14 && S.strength >= 40) { tg('furcollar', .06); tg('pauldrons', .06); }
    if (G.age >= 100) tg('wings', .6);
    /* physical growth: muscles follow strength and path */
    const target = Math.max(-1, Math.min(2, (S.strength - 25) / 25 + (['brawler', 'berserker'].includes(G.path) ? .6 : G.path === 'sage' ? -.2 : G.path === 'dreamer' ? -.1 : 0)));
    const oldB = Math.round(G.build); G.build += (target - G.build) * .25; const newB = Math.round(G.build);
    if (newB > oldB) notes.push('💪 Getting broader and stronger. Armor is feeling snug!'); else if (newB < oldB) notes.push('🪶 Slimmer and quicker on their feet.');
    const lookNote = [W.lookNote(G, G.age)].concat(notes).filter(Boolean).join(' ');
    const txt = `Day ${G.age}: ${G.name} ${ev.t}${extra}`;
    this.log('growth', txt);
    const item = { type: 'dawn', age: G.age, look: lookNote, notes, milestone: !!ms, txt, ev: `${G.name} ${ev.t}${extra}`, fx, stage: cur !== old ? cur : null, title: W.persTitle(G.pers), path: G.path };
    G.pending.push(item);
    if (cur !== old) { this.log('stage', `${G.name} evolved into a ${W.STAGES[cur].name}!`); }
    if (G.pending.length > 8) G.pending = G.pending.slice(-8);
  },
  /* ---------- care actions ---------- */
  canAct(kind) {
    const G = W.G;
    if (G.ko && kind !== 'heal') { return { ok: false, msg: `${G.name} is knocked out! Use Heal to revive.` }; }
    if (G.sleeping && !['sleep', 'wake'].includes(kind)) { return { ok: false, msg: `Shh! ${G.name} is sleeping. (Tap Sleep to wake up.)` }; }
    return { ok: true };
  },
  feed(id) {
    const G = W.G, S = G.stats, f = W.FOODS.find(x => x.id === id), c = this.canAct('feed'); if (!c.ok) return c;
    if (G.coins < f.cost) return { ok: false, msg: `Not enough coins (needs ${f.cost}).` };
    if (S.hunger >= 92 || (S.hunger >= 78 && !f.treat && !f.mystery)) { W.bus.emit('anim', 'refuse', 1600); return { ok: false, msg: `${G.name} is full and shakes their head.` }; }
    G.coins -= f.cost; G.totals.fed++; G.totals.spent = (G.totals.spent || 0) + f.cost; if (!G.totals.foods.includes(id)) G.totals.foods.push(id); if (id === 'mushroom') G.totals.mushrooms = (G.totals.mushrooms || 0) + 1; { const hh = new Date().getHours(); if (hh >= 0 && hh < 4) G.totals.nightFeeds = (G.totals.nightFeeds || 0) + 1; } G.lastCare = Date.now();
    const fx = { hunger: f.hunger }; ['fun', 'health', 'hygiene', 'strength', 'wisdom'].forEach(k => { if (f[k]) fx[k] = f[k]; });
    let note = '';
    const env = W.getEnv(G);
    if (f.warm && env.cold) { fx.happiness = 7; fx.energy = 5; note = 'Warm and toasty!'; }
    if (f.mystery) {
      const r = Math.random();
      if (r < .4) { fx.fun = 14; fx.energy = 18; fx.strength = 1.5; fx.happiness = 8; note = 'POWER MUSHROOM! Zoom zoom!'; }
      else if (r < .75) { fx.fun = 6; note = 'Tastes like... mystery. Fine.'; }
      else { fx.health = -8; fx.happiness = -6; fx.hunger = 2; note = 'Uh oh. Questionable mushroom...'; if (Math.random() < .3) { G.sick = true; note += ' (Sniffles!)'; } }
    }
    const out = this.applyFx(fx, 1, false); this.addXP(3);
    if (Math.random() < .22 && G.messes < 4) G.messes++;
    W.bus.emit('anim', 'eat', 2800, { item: id }); return { ok: true, out, note, name: f.name };
  },
  drink(id) {
    const G = W.G, S = G.stats, f = W.DRINKS.find(x => x.id === id), c = this.canAct('drink'); if (!c.ok) return c;
    if (G.coins < f.cost) return { ok: false, msg: `Not enough coins (needs ${f.cost}).` };
    if (S.thirst >= 92) { W.bus.emit('anim', 'refuse', 1600); return { ok: false, msg: `${G.name} is sloshing already.` }; }
    G.coins -= f.cost; G.totals.drank++; G.totals.spent = (G.totals.spent || 0) + f.cost; if (!G.totals.drinks.includes(id)) G.totals.drinks.push(id); G.lastCare = Date.now();
    const env = W.getEnv(G), fx = { thirst: f.thirst }; ['fun', 'health', 'energy'].forEach(k => { if (f[k]) fx[k] = f[k]; });
    let note = '';
    if (f.warm && env.cold) { fx.happiness = 7; note = 'Perfect for cold weather!'; }
    if (f.cool && env.hot) { fx.happiness = 7; fx.energy = 5; note = 'So refreshing in this heat!'; }
    if (f.warm && env.hot) { fx.happiness = -3; note = 'Hot cocoa in this heat? Bold.'; }
    const out = this.applyFx(fx, 1, false); this.addXP(2);
    W.bus.emit('anim', 'drink', 2400, { item: id }); return { ok: true, out, note, name: f.name };
  },
  trainAction() {
    const G = W.G, S = G.stats, c = this.canAct('train'); if (!c.ok) return c;
    if (S.energy < 20) return { ok: false, msg: `${G.name} is too tired to train.` };
    if (S.hunger < 15 || S.thirst < 15) return { ok: false, msg: `${G.name} needs food and water first.` };
    G.totals.trained++;
    const mult = G.injured ? .4 : 1;
    const out = this.applyFx({ strength: 1.6 * mult, courage: .5, energy: -12, hunger: -6, thirst: -7, fun: G.pers.bravery > 0 ? 5 : 1, xp: 8, hygiene: -3 }, 1, true);
    if (Math.random() < .3) { G.coins += 1; out.push({ k: 'coins', v: 1 }); }
    W.bus.emit('anim', 'train', 5200); return { ok: true, out };
  },
  clean() {
    const G = W.G, c = this.canAct('clean'); if (!c.ok) return c;
    if (G.stats.hygiene > 95 && !G.messes) { W.bus.emit('anim', 'refuse', 1400); return { ok: false, msg: `${G.name} is already sparkling clean.` }; }
    const had = G.messes; G.messes = 0; G.stats.hygiene = W.clamp(G.stats.hygiene + 70); G.totals.cleaned++; G.lastCare = Date.now();
    const out = [{ k: 'hygiene', v: 70 }]; if (had) out.push({ k: 'happiness', v: 4 }); this.applyFx({ happiness: had ? 4 : 2 }, 1, false); this.addXP(2);
    W.bus.emit('anim', 'bath', 3200); return { ok: true, out, note: had ? `Cleaned up ${had} slime mess${had > 1 ? 'es' : ''}!` : 'Squeaky clean!' };
  },
  heal() {
    const G = W.G;
    if (G.sleeping) return { ok: false, msg: `Shh! ${G.name} is sleeping.` };
    if (!G.ko && !G.sick && !G.injured && G.stats.health >= 90) { W.bus.emit('anim', 'refuse', 1400); return { ok: false, msg: `${G.name} feels fine! Save the medicine.` }; }
    const parts = []; if (G.ko) { G.ko = false; G.stats.health = 35; G.totals.revived = (G.totals.revived || 0) + 1; parts.push('Revived!'); }
    if (G.sick) { G.sick = false; parts.push('Sniffles cured.'); }
    if (G.injured) { G.injured = false; parts.push('Bandaged up.'); }
    G.stats.health = W.clamp(G.stats.health + 35); G.totals.heals++; G.lastCare = Date.now();
    this.applyFx({ happiness: 3, sadness: -3 }, 1, false); this.log('care', `${G.name} got medical care. ${parts.join(' ')}`);
    W.bus.emit('anim', 'heal', 3200); return { ok: true, out: [{ k: 'health', v: 35 }], note: parts.join(' ') };
  },
  pet() {
    const G = W.G, c = this.canAct('pet'); if (!c.ok) return c;
    const now = Date.now(); G.petTimes = (G.petTimes || []).filter(t => now - t < 45000); G.petTimes.push(now);
    if (G.petTimes.length > 7) { this.shiftPers({ temper: 1.5 }); this.applyFx({ happiness: -2 }, 1, false); W.bus.emit('anim', 'angry', 1800); return { ok: false, msg: `${G.name} is a bit overwhelmed by all the petting.` }; }
    G.totals.pets++; const out = this.applyFx({ bond: 1.2, happiness: 3, sadness: -3 }, 1, false); this.shiftPers({ warmth: .4 });
    W.bus.emit('anim', 'pet', 2400); return { ok: true, out, silent: true };
  },
  sleep(auto) {
    const G = W.G; if (G.ko) return { ok: false, msg: `${G.name} is knocked out.` };
    if (G.sleeping) return this.wake();
    G.sleeping = true; G.autoSleep = !!auto; G.totals.sleeps++; W.bus.emit('sleep', true); return { ok: true, silent: true };
  },
  wake(auto) {
    const G = W.G; if (!G.sleeping) return { ok: false };
    G.sleeping = false;
    if (!auto) { G.manualWake = true; if (G.stats.energy < 60) { this.applyFx({ happiness: -5 }, 1, false); this.shiftPers({ temper: 1 }); W.bus.emit('say', 'Hnnngh. Five more minutes...'); } }
    W.bus.emit('sleep', false); return { ok: true, silent: true };
  },
  finishGame(id, score, max) {
    const G = W.G, T = G.totals, ratio = Math.max(0, Math.min(1, score / max)); T.played++; T.games[id] = (T.games[id] || 0) + 1;
    const won = ratio >= .5; if (won) { T.won++; T.gameWins[id] = (T.gameWins[id] || 0) + 1; }
    const perfect = score >= max; if (perfect) T.perfects = (T.perfects || 0) + 1;
    const prev = G.best[id] || 0, newBest = score > prev; if (newBest) G.best[id] = score;
    const base = { fun: 10 + ratio * 24, energy: -8, hunger: -4, thirst: -4, xp: 5 + ratio * 18, happiness: 3 + ratio * 8 };
    const extra = {
      duel: { strength: 1 + ratio * 2.5, courage: ratio * 1.5 }, rune: { wisdom: 1 + ratio * 2.5 }, lr: { wisdom: ratio, bond: ratio },
      rain: { energy: -4, strength: ratio * .8, xp: ratio * 6 }, splat: { strength: ratio * 1.6, courage: ratio * 1.2 }, cups: { wisdom: ratio * 2 },
      run: { energy: -8, strength: ratio * 1.2, courage: ratio * .8 }, draw: { courage: ratio * 2.2 }, match: { wisdom: 1 + ratio * 2.2 },
      hoard: { wisdom: ratio * 1.2, courage: ratio * 1.2 }, bull: { courage: ratio * 1.2, wisdom: ratio * 1.5 }
    }[id] || {};
    Object.keys(extra).forEach(k => { base[k] = (base[k] || 0) + extra[k]; });
    const out = this.applyFx(base, 1, false);
    const coins = Math.round(1 + ratio * 8 + (won ? 1 : 0) + (perfect ? 3 : 0));   /* v6.2: games pay about twice as much */ if (coins) { G.coins += coins; out.push({ k: 'coins', v: coins }); }
    if (id === 'run') this.shiftPers({ vigor: ratio * 1.2 }); if (id === 'draw') this.shiftPers({ bravery: ratio * 1.5, temper: ratio * .5 }); if (id === 'match' || id === 'cups') this.shiftPers({ curiosity: ratio });
    const nm = (W.MG.GAMES[id] || {}).name || id;
    this.log('care', `${G.name} played ${nm}: ${score}/${max}${newBest && prev ? ' (new best!)' : ''}.`);
    this.checkBadges();
    return { won, out, perfect, newBest: newBest && score > 0, best: G.best[id] };
  },
  noteExport() { const G = W.G; G.totals.exports = (G.totals.exports || 0) + 1; this.checkBadges(); this.save(); },
  noteFrame() { const G = W.G; G.totals.frameChanged = (G.totals.frameChanged || 0) + 1; this.checkBadges(); this.save(); },
  /* ---------- reporting good / bad ---------- */
  report(kind, cat, sizeId, note) {
    const G = W.G, pool = kind === 'good' ? W.GOOD : W.BAD;
    const sizeIdx = W.SIZES.findIndex(s => s.id === sizeId), size = W.SIZES[sizeIdx];
    const P = G.pers;
    let cands = pool.filter(o => (o.minSize || 0) <= sizeIdx && !G.lastOutcomes.includes(o.id));
    if (!cands.length) cands = pool;
    const oc = W.wpick(cands, o => {
      let w = o.w * (o.cats.includes(cat) ? 2.6 : 1) * W.rnd(.55, 1.45);
      if (kind === 'bad') {
        if (o.id === 'grumpy' || o.id === 'ragequit' || o.id === 'rival') w *= 1 + Math.max(0, P.temper) / 60;
        if (o.id === 'hide' || o.id === 'nightmare') w *= 1 + Math.max(0, -P.bravery) / 60;
        if (o.id === 'resolve' || o.id === 'lining') w *= 1 + Math.max(0, P.bravery) / 70 + G.stats.wisdom / 150;
        if (o.id === 'burnout') w *= 1 + Math.max(0, -P.vigor) / 80;
        if (o.id === 'heartache' || o.id === 'lonely') w *= 1 + Math.max(0, P.warmth) / 80;
        if (G.path === 'survivor' && (o.id === 'resolve' || o.id === 'lining')) w *= 1.6;
        if (G.path === 'guardian' && o.id === 'hide') w *= .5;
      } else {
        if (o.id === 'hyper') w *= 1 + Math.max(0, P.vigor) / 60;
        if (o.id === 'scroll' || o.id === 'skill' || o.id === 'mentor') w *= 1 + Math.max(0, P.curiosity) / 70;
        if (o.id === 'welcome' || o.id === 'sidekick') w *= 1 + Math.max(0, P.warmth) / 70;
        if (G.path === 'brawler' && (o.id === 'surge' || o.id === 'montage')) w *= 1.5;
        if (G.path === 'sage' && (o.id === 'scroll' || o.id === 'skill')) w *= 1.5;
      }
      return w;
    });
    G.lastOutcomes.push(oc.id); if (G.lastOutcomes.length > 4) G.lastOutcomes.shift();
    const mult = size.mult * W.rnd(.8, 1.25);
    { const ar = kind === 'good' ? G.totals.goodCats : G.totals.badCats; if (!ar.includes(cat)) ar.push(cat); if (sizeId === 'epic') G.totals.epic = (G.totals.epic || 0) + 1; }
    const fx = Object.assign({}, oc.fx);
    if (kind === 'bad') {
      const sens = P.bravery > 40 ? .75 : P.bravery < -40 ? 1.2 : 1;
      if (fx.sadness > 0) fx.sadness *= sens;
      if (G.stats.wisdom > 40 && fx.sadness > 0) fx.sadness *= .85;
    }
    const out = this.applyFx(fx, mult, false);
    this.shiftPers(oc.p, mult);
    const extras = [];
    switch (oc.special) {
      case 'skill': { const free = W.SKILLS.filter(s => !G.skills.includes(s)); if (free.length) { const s = W.pick(free); G.skills.push(s); extras.push({ icon: '⚡', text: `New skill: ${s}` }); } else { G.coins += 5; extras.push({ icon: '🪙', text: 'All skills learned! +5 coins' }); } break; }
      case 'quirk': { const free = W.QUIRKS.filter(s => !G.quirks.includes(s)); if (free.length) { const q = W.pick(free); G.quirks.push(q); extras.push({ icon: '🍀', text: `New quirk: ${q}` }); } break; }
      case 'vitality': G.stats.strength = W.clamp(G.stats.strength + 2); G.injured = false; G.stats.health = 100; extras.push({ icon: '❤️', text: 'Fully healed and +2 Strength' }); break;
      case 'randomStats': { const ks = ['strength', 'wisdom', 'courage', 'bond', 'energy', 'fun'].sort(() => Math.random() - .5).slice(0, 3); const o2 = this.applyFx(Object.fromEntries(ks.map(k => [k, W.rnd(3, 7)])), mult, false); out.push(...o2); break; }
      case 'randomHurt': { const k = W.pick(['strength', 'wisdom', 'courage', 'bond', 'energy', 'fun']); const o2 = this.applyFx({ [k]: -W.rnd(4, 9) }, mult, false); out.push(...o2); break; }
      case 'injure': if (!G.injured) { G.injured = true; extras.push({ icon: '🤕', text: `${G.name} is injured. A Heal will fix them up.` }); } break;
      case 'sick': if (!G.sick) { G.sick = true; extras.push({ icon: '🤧', text: `${G.name} is sick. Use Heal.` }); } break;
      case 'scar': if (G.scars < 3) { G.scars++; extras.push({ icon: '⚔️', text: 'A permanent scar appeared!' }); } else { out.push(...this.applyFx({ courage: 3 }, 1, false)); } G.injured = G.injured || Math.random() < .5; break;
      case 'slime': G.messes = Math.min(4, G.messes + 2); extras.push({ icon: '🟢', text: 'Two slime messes on the ground.' }); break;
      case 'accessory': { const free = ['earring', 'armbands', 'goggles', 'scarf', 'glasses'].filter(x => !G.traits.includes(x)); if (free.length && G.age >= 5 && Math.random() < .55) { const t = W.pick(free); if (this.grantTrait(t)) extras.push({ icon: W.TRAITS[t].e, text: `New look: ${W.TRAITS[t].n}!` }); } break; }
    }
    if (Math.random() < .14) {
      const tw = kind === 'good'
        ? W.pick([{ t: 'A pigeon delivered a snack.', fx: { hunger: 12 }, e: '🕊️' }, { t: 'Found a shiny coin in the grass.', fx: { coins: 2 }, e: '🪙' }, { t: 'A rainbow showed up. Showoff.', fx: { happiness: 8 }, e: '🌈' }, { t: 'Learned a tiny secret about the world.', fx: { wisdom: 2 }, e: '🧠' }])
        : W.pick([{ t: 'A passing bard hummed something cheerful.', fx: { happiness: 8, sadness: -6 }, e: '🎻' }, { t: 'A very small hug from a very small slime.', fx: { bond: 2, sadness: -5 }, e: '🫂' }, { t: 'Found a lucky pebble in the mud.', fx: { courage: 2 }, e: '🪨' }, { t: 'A cloud broke. Sun peeked out.', fx: { happiness: 6 }, e: '⛅' }]);
      out.push(...this.applyFx(tw.fx, 1, false)); extras.push({ icon: tw.e, text: 'Plot twist! ' + tw.t });
    }
    const st = G.streaks;
    let streakMsg = null, comfort = null;
    if (kind === 'good') {
      if (st.neg >= 3) { G._comeback = true; }
      st.pos++; st.neg = 0; st.bestPos = Math.max(st.bestPos, st.pos); G.totals.good++;
      if ([3, 5, 7, 10, 14, 21, 30].includes(st.pos)) { const b = st.pos * 4; this.addXP(b); const c = Math.ceil(st.pos / 2); G.coins += c; streakMsg = `🔥 ${st.pos}-in-a-row positive streak! +${b} XP, +${c} coins`; }
      this.shiftPers({ warmth: .5, temper: -.4 }, 1);
    } else {
      st.neg++; st.pos = 0; st.bestNeg = Math.max(st.bestNeg, st.neg); G.totals.bad++;
      if (st.neg >= 3) comfort = `${G.name} sees you've had a rough few reports in a row. Be kind to yourself today. A small win (even a snack) counts. 💜`;
    }
    G.lastCare = Date.now();
    const text = oc.txt.replace(/\{n\}/g, G.name);
    this.log(kind, `${kind === 'good' ? '★' : '☠'} ${note ? '"' + note + '" → ' : ''}${oc.t}: ${text}`);
    this.checkBadges();
    W.bus.emit('anim', oc.anim, 4200);
    return { kind, outcome: oc, text, out, extras, streakMsg, comfort, size, note, mult };
  },
  /* ---------- weather & location (with timeouts so nothing ever "just sits there") ---------- */
  async fetchWeather(force) {
    const G = W.G; if (!G.loc || G.loc.lat == null) return false;
    if (!force && Date.now() - G.lastWeatherAt < 20 * 60e3) return false;
    if (navigator.onLine === false) return false;
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 9000);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${G.loc.lat}&longitude=${G.loc.lon}&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m&timezone=auto`;
      const r = await fetch(url, { cache: 'no-store', signal: ctl.signal }); if (!r.ok) throw new Error('weather ' + r.status);
      const j = await r.json(), c = j.current; const [kind, label] = W.WCODE(c.weather_code);
      G.weather = { kind, label, temp: c.apparent_temperature != null ? c.apparent_temperature : c.temperature_2m, actual: c.temperature_2m, code: c.weather_code, isDay: !!c.is_day, wind: c.wind_speed_10m, ts: Date.now() };
      G.lastWeatherAt = Date.now(); this.save(); W.bus.emit('weather'); return true;
    } catch (e) { console.warn('weather failed', e); return false; } finally { clearTimeout(to); }
  },
  getLocation() {
    return new Promise(res => {
      if (!navigator.geolocation) return res({ ok: false, msg: 'Location is not available on this device.' });
      let done = false; const fin = r => { if (!done) { done = true; res(r); } };
      const guard = setTimeout(() => fin({ ok: false, msg: 'Location is taking too long. You can type a city instead.' }), 16000);
      try {
        navigator.geolocation.getCurrentPosition(p => {
          clearTimeout(guard); const G = W.G; G.loc = { mode: 'auto', lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3), label: 'Your location' };
          this.save(); fin({ ok: true });
        }, err => { clearTimeout(guard); fin({ ok: false, msg: err.code === 1 ? 'Location permission was denied. On iPhone: Settings > Privacy & Security > Location Services > Safari Websites. Or type a city below.' : 'Could not get your location. You can type a city instead.' }); }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 });
      } catch (e) { clearTimeout(guard); fin({ ok: false, msg: 'Could not get your location. You can type a city instead.' }); }
    });
  },
  async searchCity(q) {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 9000);
    try { const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`, { signal: ctl.signal }); const j = await r.json(); return (j.results || []).map(x => ({ name: x.name, admin: x.admin1 || '', country: x.country || '', lat: x.latitude, lon: x.longitude })); } catch (e) { return null; } finally { clearTimeout(to); }
  },
  setCity(c) { const G = W.G; G.loc = { mode: 'city', lat: +c.lat.toFixed(3), lon: +c.lon.toFixed(3), label: [c.name, c.admin].filter(Boolean).join(', ') }; G.lastWeatherAt = 0; this.save(); },
  /* ---------- backup ---------- */
  exportJSON() { return JSON.stringify({ app: 'Warrior', version: 2, exportedAt: new Date().toISOString(), data: W.G }, null, 1); },
  exportCode() { return 'WRR1:' + btoa(unescape(encodeURIComponent(JSON.stringify({ app: 'Warrior', version: 2, data: W.G })))); },
  parseBackup(str) {
    try {
      str = String(str).trim(); if (str.startsWith('WRR1:')) str = decodeURIComponent(escape(atob(str.slice(5))));
      const j = JSON.parse(str); const d = j.data || j;
      if (!d || !d.stats || !d.dna || d.stage !== 'alive') return { ok: false, msg: 'That backup does not contain a hatched Warrior.' };
      return { ok: true, data: d };
    } catch (e) { return { ok: false, msg: 'Could not read that backup. Is it a Warrior backup file?' }; }
  },
  restore(d) { W.G = this.normalize(d); W.G.lastTick = Date.now(); W.G.pending = []; this.save(); }
};
;

/* ===================================== FILE: anim.js ===================================== */
try {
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
} catch (e) { console.error("Warrior: anim.js failed to start", e); }

/* ===================================== FILE: bard.js ===================================== */
try {
/* Warrior — Bard: a primary instrument chosen before hatching, and little songs the Warrior makes up
   at random while wandering around. The music is composed on the spot (never the same twice) and
   gets better with age: a Hatchling noodles a few squeaky notes, a Legend plays a full tune with harmony.
   Loads after anim.js and sprite.js (it adds the "music" act and the instrument drawings). No audio files. */
(function () {
  'use strict';
  if (!window.W) return;

  /* ---------- the instruments ---------- */
  W.INSTRUMENTS = [
    { id: 'harp', name: 'Harp', desc: 'Shimmering plucked strings. Dreamy.', col: '#ffd84a', base: 60, poly: true, wind: false },
    { id: 'ocarina', name: 'Ocarina', desc: 'A sweet little clay flute. Very adventurous.', col: '#7ee8c8', base: 72, poly: false, wind: true },
    { id: 'guitar', name: 'Guitar', desc: 'Strummed chords around the campfire.', col: '#ff9f43', base: 55, poly: true, wind: false },
    { id: 'horn', name: 'Horn', desc: 'A bold brass call. Heroic and loud.', col: '#ffcf4a', base: 55, poly: false, wind: true },
    { id: 'flute', name: 'Flute', desc: 'Airy, bright and birdlike.', col: '#9bb8ff', base: 72, poly: false, wind: true },
    { id: 'fiddle', name: 'Fiddle', desc: 'A lively bowed tune for dancing.', col: '#ff9ad0', base: 62, poly: false, wind: false },
    { id: 'drum', name: 'Drum', desc: 'Boom, tak, ba-dum. Pure rhythm.', col: '#ff6a6a', base: 48, poly: false, wind: false },
    { id: 'bells', name: 'Bells', desc: 'Chiming hand bells that ring and sparkle.', col: '#e8f4ff', base: 72, poly: true, wind: false }
  ];
  const INS = id => W.INSTRUMENTS.find(i => i.id === id) || null;

  /* How often they play on their own (average gap between songs) */
  W.MUSIC_FREQ = [
    { id: 'off', name: 'Never', gap: 0 },
    { id: 'rarely', name: 'Rarely', gap: 8 * 60e3, hint: 'about every 8 minutes' },
    { id: 'sometimes', name: 'Sometimes', gap: 3 * 60e3, hint: 'about every 3 minutes' },
    { id: 'often', name: 'Often', gap: 75e3, hint: 'about every minute or so' },
    { id: 'always', name: 'All the time', gap: 25e3, hint: 'every 20 to 30 seconds' }
  ];

  /* Skill grows with age: one level per life stage band */
  W.MUSIC_SKILL = [
    { min: 0, name: 'Squeaky noodling', blurb: 'A few random notes, some of them wrong. Enthusiastic, though.' },
    { min: 2, name: 'Simple tunes', blurb: 'Short repeating patterns and little scale runs.' },
    { min: 10, name: 'Catchy melodies', blurb: 'Real phrases with a beginning, middle and end.' },
    { min: 20, name: 'Fine ballads', blurb: 'Longer songs with chords, harmony and variation.' },
    { min: 60, name: 'Masterpieces', blurb: 'Full compositions with flourishes, dynamics and a big finish.' }
  ];
  W.musicTier = age => { let t = 0; W.MUSIC_SKILL.forEach((s, i) => { if ((age || 0) >= s.min) t = i; }); return t; };

  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const chance = p => Math.random() < p;

  /* ---------- the composer ---------- */
  const SCALES = {
    major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], mixo: [0, 2, 4, 5, 7, 9, 10],
    pentaMaj: [0, 2, 4, 7, 9], pentaMin: [0, 3, 5, 7, 10]
  };
  const KEYS = [['C', 0], ['D', 2], ['E♭', 3], ['F', 5], ['G', 7], ['A', 9], ['B♭', 10]];
  /* chord progressions as scale-degree roots (0 = I) */
  const PROG_MAJ = [[0, 4, 5, 3], [0, 3, 4, 0], [0, 5, 3, 4], [0, 3, 0, 4], [5, 3, 0, 4]];
  const PROG_MIN = [[0, 5, 2, 6], [0, 3, 4, 0], [0, 6, 5, 4], [0, 3, 6, 4]];
  const RHY = [[1, 1, 1, 1], [1, .5, .5, 1, 1], [.5, .5, 1, .5, .5, 1], [1.5, .5, 1, 1], [2, 1, 1], [1, 1, 2], [.5, .5, .5, .5, 1, 1], [1, .5, .5, 2]];
  const END_RHY = [[1, 1, 2], [2, 2], [1, .5, .5, 2], [4]];

  const ADJ = ['Soggy', 'Brave', 'Sleepy', 'Golden', 'Wandering', 'Hungry', 'Moonlit', 'Tiny', 'Stubborn', 'Shiny', 'Lonely', 'Merry', 'Thundering', 'Forgotten', 'Dancing'];
  const NOUN = ['Boot', 'Slime', 'Dragon', 'Meadow', 'Campfire', 'Mushroom', 'Castle', 'Potion', 'Goblin', 'River', 'Sword', 'Snack', 'Mountain', 'Lantern', 'Pigeon'];
  const FORM = ['Ballad', 'Jig', 'Lullaby', 'March', 'Waltz', 'Serenade', 'Hymn', 'Shanty', 'Reel', 'Song'];
  function title(tier, G) {
    if (tier === 0) return pick(['Squeaky Noodle', 'Toot?', 'Bonk Bonk Song', 'Mostly Wrong Notes', 'Accidental Noise No. 3', 'Is This On?', 'Wobble']);
    if (tier === 1) return pick(['Little Marching Tune', 'Snack Time Jingle', 'Practice Piece', 'Puddle Hop', 'Up and Down Song', 'Three Note Wonder', 'Stick Song']);
    const nm = (G && G.name) || 'Warrior';
    return pick([
      () => `The ${pick(FORM)} of the ${pick(ADJ)} ${pick(NOUN)}`,
      () => `${pick(ADJ)} ${pick(NOUN)} ${pick(FORM)}`,
      () => `${nm}'s ${pick(FORM)}`,
      () => `${pick(FORM)} for a ${pick(ADJ)} ${pick(NOUN)}`
    ])();
  }

  /* chooses a mood/scale from how the Warrior is doing right now */
  function moodScale(G, env, tier) {
    const S = (G && G.stats) || {}, sad = (S.sadness || 0) > 55 || (S.happiness || 60) < 35, night = env && env.night;
    let mode = sad ? 'minor' : night ? (chance(.5) ? 'dorian' : 'minor') : (chance(.8) ? 'major' : 'mixo');
    let scale = SCALES[mode];
    if (tier <= 1) scale = (mode === 'major' || mode === 'mixo') ? SCALES.pentaMaj : SCALES.pentaMin;
    const minor = mode === 'minor' || mode === 'dorian';
    const bpm = Math.round((sad ? rnd(70, 84) : night ? rnd(76, 92) : rnd(92, 120)) + (tier === 0 ? rnd(-10, 10) : 0));
    return { scale, minor, bpm, mode };
  }

  /* make a song: [{t, d, m (midi), v (0..1), x: extra}] measured in beats */
  W.composeSong = function (G, insId, opt) {
    opt = opt || {};
    const ins = INS(insId) || W.INSTRUMENTS[0], env = opt.env || (G && W.getEnv ? W.getEnv(G) : {});
    const tier = opt.tier != null ? opt.tier : W.musicTier(G ? G.age : 0);
    const { scale, minor, bpm, mode } = moodScale(G, env, tier);
    const key = pick(KEYS), root = ins.base + key[1] - (key[1] > 6 ? 12 : 0);
    const N = scale.length;
    const deg2m = d => { const o = Math.floor(d / N), i = ((d % N) + N) % N; return root + o * 12 + scale[i]; };
    const notes = [];
    const add = (t, d, m, v, x) => notes.push({ t, d, m, v: v == null ? .8 : v, x: x || null });
    let beats = 0;

    if (ins.id === 'drum') return drumSong(G, tier, bpm, key, root, opt);

    if (tier === 0) {
      /* a hatchling: a handful of random notes, some off-key, wobbly timing */
      const n = W.rint(4, 7); let t = 0;
      for (let i = 0; i < n; i++) {
        const d = pick([.5, 1, 1, 1.5]); let m = deg2m(W.rint(0, N + 2));
        if (chance(.3)) m += pick([-1, 1, 6, -5]);
        add(t, d * .9, m, rnd(.4, 1), chance(.2) ? 'squeak' : null); t += d;
      }
      beats = t;
    } else if (tier === 1) {
      /* a little motif, repeated a step higher (or a run up and back down), landing home */
      let t = 0;
      if (chance(.5)) {
        const motif = [0, pick([1, 2]), pick([0, 2, 1])], step = pick([1, 2]);
        for (let r = 0; r < 3; r++) motif.forEach((d, i) => { add(t, .9, deg2m(d + r * step), .75 + (i === 0 ? .15 : 0)); t += 1; });
        add(t, 1.8, deg2m(0), .8); t += 2;
      } else {
        const top = W.rint(3, 5);
        for (let d = 0; d <= top; d++) { add(t, .45, deg2m(d), .7); t += .5; }
        for (let d = top - 1; d >= 0; d--) { add(t, .45, deg2m(d), .7); t += .5; }
        add(t, 1.6, deg2m(0), .85); t += 2;
      }
      beats = t;
    } else {
      /* real melodies over a chord progression */
      const prog = pick(minor ? PROG_MIN : PROG_MAJ), sevenScale = SCALES[mode] || SCALES.major;
      const form = tier === 2 ? ['A'] : tier === 3 ? ['A', 'B'] : ['I', 'A', 'B', 'A'];
      const chordTones = bar => { const r = prog[bar % prog.length]; return [r, r + 2, r + 4]; }; /* in scale degrees of the 7-note scale */
      const deg7 = d => { const o = Math.floor(d / 7), i = ((d % 7) + 7) % 7; return root + o * 12 + sevenScale[i]; };
      const phrases = {};
      const makePhrase = (nb, startBar, isEnd) => {
        /* returns [{t, d, deg}] for nb bars */
        const out = []; let cur = pick([0, 2, 4]), mot = null;
        for (let b = 0; b < nb; b++) {
          const last = isEnd && b === nb - 1;
          const rh = last ? pick(END_RHY) : (b === 2 && mot && chance(.6) ? mot.rh : pick(RHY));
          if (b === 0) mot = { rh };
          let bt = 0; const ct = chordTones(startBar + b);
          rh.forEach((d, k) => {
            const strong = bt === 0 || bt === 2;
            if (last && k === rh.length - 1) cur = chance(.7) ? 7 : 0;
            else {
              let step = pick([-1, -1, 1, 1, 1, -2, 2, 0, 3, -3]); cur += step;
              if (strong) { /* snap to the nearest chord tone */ let best = cur, bd = 99; [-7, 0, 7].forEach(o => ct.forEach(c => { const dd = Math.abs(c + o - cur); if (dd < bd) { bd = dd; best = c + o; } })); cur = best; }
              cur = Math.max(-2, Math.min(10, cur));
            }
            out.push({ t: b * 4 + bt, d: d, deg: cur, strong }); bt += d;
          });
        }
        return out;
      };
      let bar = 0;
      const pushPhrase = (ph, startBar, transp, dyn) => ph.forEach(n => add((startBar * 4) + n.t, n.d * (tier >= 4 ? .92 : .85), deg7(n.deg + (transp || 0)), (n.strong ? .85 : .7) * (dyn || 1)));
      const resolve = ph => ph.map((n, i, a) => i === a.length - 1 ? Object.assign({}, n, { deg: 0, d: Math.max(2, n.d) }) : n);
      /* tier 2: one 4-bar phrase. tier 3: A then B (8 bars). tier 4: intro, A, B, A (13 bars) */
      phrases.A = makePhrase(4, 0, form.length === 1);
      if (form.includes('B')) phrases.B = makePhrase(4, 4, tier === 3);
      let aCount = form.filter(f => f === 'A').length, aSeen = 0;
      form.forEach((sec, si) => {
        if (sec === 'I') { for (let k = 0; k < 8; k++) add(k * .5, .4, deg7(k), .55 + k * .04); bar += 1; return; }
        let ph = phrases[sec];
        if (sec === 'A') { aSeen++; if (aSeen === aCount && aCount > 1) ph = resolve(ph); }
        const dyn = tier >= 4 ? (sec === 'B' ? 1.1 : aSeen === 1 ? .85 : 1) : 1;
        pushPhrase(ph, bar, 0, dyn);
        bar += 4;
      });
      beats = bar * 4;
      /* harmony: bass on each bar (all tiers 2+), chords for string/bell instruments from tier 3 */
      const off = form[0] === 'I' ? 1 : 0;
      for (let b = off; b < bar; b++) {
        const r = prog[(b - off) % prog.length], bm = deg7(r) - 12;
        add(b * 4, tier >= 3 ? 1.8 : 1.4, bm, .55, 'bass');
        if (tier >= 3 && ins.poly) {
          if (ins.id === 'harp') [0, 2, 4, 7].forEach((c, k) => add(b * 4 + 1 + k * .5, 1.2, deg7(r + c) - (c === 7 ? 12 : 0), .35, 'harm'));
          else if (ins.id === 'guitar') [1, 2.5, 3].forEach(bt => add(b * 4 + bt, .5, deg7(r), .45, 'strum'));
          else add(b * 4 + 2, 1.5, deg7(r + 2), .35, 'harm');
        } else if (tier >= 3) add(b * 4 + 2, 1.6, deg7(r + 4) - 12, .35, 'bass');
      }
      /* ornaments for masters: grace notes before some strong notes */
      if (tier >= 4) notes.filter(n => !n.x && n.d >= 1 && chance(.35)).forEach(n => add(n.t - .12, .1, n.m + pick([2, 1, -1]), .5, 'grace'));
      /* the big finish */
      if (tier >= 3) { const r = prog[0]; [0, 2, 4].forEach((c, k) => add(beats, 2.5, deg7(r + c) + (k === 2 ? 0 : 0), .6, ins.poly ? 'harm' : (k === 0 ? null : 'bass'))); beats += 2.5; }
    }
    notes.sort((a, b) => a.t - b.t);
    const t = opt.maxBeats ? Math.min(beats, opt.maxBeats) : beats;
    const list = opt.maxBeats ? notes.filter(n => n.t < opt.maxBeats) : notes;
    return { title: title(tier, G), tier, bpm, beats: t, notes: list, key: key[0] + (minor ? ' minor' : ' major'), ins: ins.id };
  };

  function drumSong(G, tier, bpm, key, root, opt) {
    const notes = [], add = (t, d, m, v, x) => notes.push({ t, d, m, v, x });
    let beats;
    if (tier === 0) {
      let t = 0; const n = W.rint(4, 8);
      for (let i = 0; i < n; i++) { add(t, .3, 0, rnd(.4, 1), pick(['tom', 'tom', 'kick', 'snare'])); t += pick([.5, .75, 1, 1.25]); }
      beats = t;
    } else {
      const bars = tier === 1 ? 2 : tier === 2 ? 4 : tier === 3 ? 6 : 10;
      for (let b = 0; b < bars; b++) {
        const fill = (b % 4 === 3 && tier >= 2) || b === bars - 1;
        for (let s = 0; s < 8; s++) {
          const t = b * 4 + s * .5;
          if (fill && s >= 4) { if (tier >= 2 || s % 2 === 0) add(t, .3, [0, 2, 4, 7][s - 4] || 0, .7 + s * .03, 'tom'); continue; }
          if (s === 0 || (s === 5 && tier >= 3) || (s === 4 && tier <= 2 && tier >= 1 && chance(.3))) add(t, .3, 0, .9, 'kick');
          if (s === 4 || (tier >= 3 && s === 2 && chance(.25))) add(t, .2, 0, .75, 'snare');
          if (tier >= 2 && s % 2 === 1 || tier >= 4 && s % 2 === 0) add(t, .1, 0, .3, 'hat');
          if (tier >= 3 && s === 6 && chance(.4)) add(t, .3, pick([0, 2, 4]), .6, 'tom');
        }
      }
      add(bars * 4, .6, 0, 1, 'kick'); add(bars * 4, .6, 0, .8, 'crash');
      beats = bars * 4 + 1;
    }
    const tr = { title: title(tier, G), tier, bpm: Math.max(90, bpm), beats, notes, key: 'rhythm', ins: 'drum' };
    if (opt.maxBeats) { tr.notes = notes.filter(n => n.t < opt.maxBeats); tr.beats = Math.min(beats, opt.maxBeats); }
    return tr;
  }

  /* ---------- the synth voices ---------- */
  const Bard = W.Bard = { gain: null, playing: null, endT: 0, watch: 0, bgWasOn: false, nextAt: 0, lastAt: 0 };
  function out() {
    const a = W.audio; a.init(); if (!a.ctx) return null;
    if (!Bard.gain) { Bard.gain = a.ctx.createGain(); Bard.gain.gain.value = .9; Bard.gain.connect(a.master); }
    return Bard.gain;
  }
  function env(g, t, a, peak, dec, end) {
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, end || (t + a + dec));
  }
  function osc(ctx, type, f, t, stop, dest, detune) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (detune) o.detune.setValueAtTime(detune, t); o.connect(dest); o.start(t); o.stop(stop + .05); return o; }
  function vib(ctx, o, t, stop, rate, depth, delay) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = rate; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(depth, t + delay); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(stop + .05); }
  function noiseBuf(ctx) { if (Bard._nb) return Bard._nb; const n = ctx.sampleRate, b = ctx.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (Bard._nb = b); }
  function noise(ctx, t, dur, vol, ftype, freq, dest, q) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf(ctx); const f = ctx.createBiquadFilter(); f.type = ftype; f.frequency.value = freq; if (q) f.Q.value = q;
    const g = ctx.createGain(); env(g, t, .003, vol, dur); s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * .5); s.stop(t + dur + .05);
  }
  /* one note on an instrument. det = detune in cents (wobbly young players) */
  function voice(id, m, t, dur, v, det, x, dest) {
    const ctx = W.audio.ctx, f = mf(m), V = v * .22;
    const g = ctx.createGain(); g.connect(dest);
    switch (id) {
      case 'harp': {
        env(g, t, .004, V, Math.max(.9, dur * 1.6));
        osc(ctx, 'triangle', f, t, t + dur * 1.6 + 1, g, det);
        const g2 = ctx.createGain(); g2.gain.value = .25; g2.connect(g); osc(ctx, 'sine', f * 2, t, t + 1, g2, det);
        break;
      }
      case 'guitar': {
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(500, t + .5); lp.connect(g);
        env(g, t, .003, V * .8, Math.max(.6, dur * 1.3));
        const strum = x === 'strum' || x === 'harm' ? [0, 4, 7] : [0];
        strum.forEach((s, k) => osc(ctx, 'sawtooth', mf(m + s), t + k * .018, t + dur * 1.3 + .8, lp, det));
        break;
      }
      case 'ocarina': {
        const end = t + dur; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(V * 1.1, t + .05); g.gain.setValueAtTime(V * 1.1, end - .06); g.gain.exponentialRampToValueAtTime(.0001, end + .08);
        const o = osc(ctx, 'sine', f, t, end + .1, g, det); vib(ctx, o, t, end + .1, 5.2, f * .008, Math.min(.25, dur * .5));
        const g2 = ctx.createGain(); g2.gain.value = .12; g2.connect(g); osc(ctx, 'triangle', f * 2, t, end + .1, g2, det);
        break;
      }
      case 'flute': {
        const end = t + dur; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(V, t + .07); g.gain.setValueAtTime(V, end - .07); g.gain.exponentialRampToValueAtTime(.0001, end + .1);
        const o = osc(ctx, 'sine', f, t, end + .12, g, det); vib(ctx, o, t, end + .12, 5.8, f * .01, .18);
        const g2 = ctx.createGain(); g2.gain.value = .3; g2.connect(g); osc(ctx, 'triangle', f, t, end + .12, g2, det);
        noise(ctx, t, Math.min(.18, dur), V * .25, 'bandpass', f * 2, dest, 3);
        break;
      }
      case 'horn': {
        const end = t + dur, lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(400, t); lp.frequency.linearRampToValueAtTime(1600 + v * 1200, t + .09); lp.frequency.linearRampToValueAtTime(1100, end); lp.connect(g);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(V * .9, t + .06); g.gain.setValueAtTime(V * .8, end - .05); g.gain.exponentialRampToValueAtTime(.0001, end + .12);
        osc(ctx, 'sawtooth', f, t, end + .15, lp, det); osc(ctx, 'square', f / 2, t, end + .15, lp, det ? det + 4 : 4);
        break;
      }
      case 'fiddle': {
        const end = t + dur, bp = ctx.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 2600; bp.Q.value = 2; bp.connect(g);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(V * .7, t + .05); g.gain.setValueAtTime(V * .65, end - .05); g.gain.exponentialRampToValueAtTime(.0001, end + .1);
        const o = osc(ctx, 'sawtooth', f, t, end + .12, bp, det); vib(ctx, o, t, end + .12, 6.2, f * .012, Math.min(.2, dur * .6));
        break;
      }
      case 'bells': {
        env(g, t, .002, V * .9, Math.max(1.2, dur * 2));
        osc(ctx, 'sine', f, t, t + dur * 2 + 1.3, g, det);
        const g2 = ctx.createGain(); g2.gain.setValueAtTime(.35, t); g2.gain.exponentialRampToValueAtTime(.001, t + .5); g2.connect(g); osc(ctx, 'sine', f * 2.76, t, t + .6, g2, det);
        const g3 = ctx.createGain(); g3.gain.setValueAtTime(.15, t); g3.gain.exponentialRampToValueAtTime(.001, t + .25); g3.connect(g); osc(ctx, 'sine', f * 5.4, t, t + .3, g3, det);
        break;
      }
      case 'drum': {
        const kind = x || 'tom';
        if (kind === 'kick') { env(g, t, .002, V * 1.6, .35); const o = osc(ctx, 'sine', 150, t, t + .4, g); o.frequency.exponentialRampToValueAtTime(45, t + .3); }
        else if (kind === 'snare') { noise(ctx, t, .16, V * 1.1, 'highpass', 1500, dest); env(g, t, .002, V * .7, .1); osc(ctx, 'triangle', 190, t, t + .12, g); }
        else if (kind === 'hat') { noise(ctx, t, .04, V * .5, 'highpass', 7000, dest); }
        else if (kind === 'crash') { noise(ctx, t, 1.1, V * .7, 'highpass', 4500, dest); }
        else { const tf = 110 * Math.pow(2, (m || 0) / 12); env(g, t, .002, V * 1.3, .3); const o = osc(ctx, 'sine', tf * 1.5, t, t + .35, g, det); o.frequency.exponentialRampToValueAtTime(tf, t + .12); }
        break;
      }
    }
    if (x === 'squeak') { const g4 = ctx.createGain(); env(g4, t, .01, V * .5, .15); g4.connect(dest); const o = osc(ctx, 'square', f * 2, t, t + .2, g4); o.frequency.exponentialRampToValueAtTime(f * 3, t + .15); }
  }

  /* schedule a whole song. Young players are a bit off pitch and off beat. */
  function schedule(song, insId, age) {
    const dest = out(); if (!dest) return false;
    const ctx = W.audio.ctx, spb = 60 / song.bpm, t0 = ctx.currentTime + .08, tier = song.tier;
    const sloppy = [70, 30, 9, 3, 0][tier] || 0, late = [.09, .045, .015, .006, 0][tier] || 0;
    const fin = tier >= 4 ? 1.15 : 1; /* masters slow down a little at the very end */
    song.notes.forEach(n => {
      let tb = n.t; if (tier >= 4 && tb > song.beats - 4) tb = song.beats - 4 + (tb - (song.beats - 4)) * fin;
      const jitter = late ? rnd(-late, late) : 0, det = sloppy ? rnd(-sloppy, sloppy) : 0;
      try { voice(insId, n.m, Math.max(t0, t0 + tb * spb + jitter), Math.max(.06, n.d * spb), n.v, det, n.x, dest); } catch (e) { }
    });
    return true;
  }
  Bard.songMs = song => (song.beats * 60 / song.bpm) * 1000 * (song.tier >= 4 ? 1.06 : 1) + 700;

  /* start / stop. "who" is 'anim' (the Warrior playing on screen) or 'preview' */
  Bard.play = function (song, insId, who) {
    Bard.stop(true);
    const a = W.audio, canHear = a.sfxOn !== false;
    if (canHear) {
      if (a._mt) { a.stopMusic(); Bard.bgWasOn = true; }
      schedule(song, insId);
    }
    Bard.playing = { song, ins: insId, who: who || 'anim', t0: performance.now() };
    clearTimeout(Bard.endT); Bard.endT = setTimeout(() => Bard.stop(), Bard.songMs(song));
    clearInterval(Bard.watch); if (who !== 'preview') Bard.watch = setInterval(watchdog, 400);
    return true;
  };
  Bard.stop = function (quick) {
    clearTimeout(Bard.endT); clearInterval(Bard.watch);
    const a = W.audio;
    if (Bard.gain && a.ctx) { const g = Bard.gain; try { g.gain.setTargetAtTime(0.0001, a.ctx.currentTime, .03); } catch (e) { } setTimeout(() => { try { g.disconnect(); } catch (e) { } }, 250); Bard.gain = null; }
    const was = Bard.playing; Bard.playing = null;
    if (Bard.bgWasOn) { Bard.bgWasOn = false; if (W.G && W.G.settings.music) setTimeout(() => { if (!Bard.playing) a.startMusic(); }, quick ? 0 : 400); }
    return was;
  };
  function homeVisible() { const h = document.getElementById('v-home'), ov = document.getElementById('overlay-root'); return h && h.classList.contains('active') && !document.hidden && !(ov && ov.childElementCount); }
  function watchdog() {
    if (!Bard.playing || Bard.playing.who !== 'anim') return;
    if (!homeVisible() || W.Anim.act !== 'music') { Bard.stop(); if (W.Anim.act === 'music') W.Anim.dur = 0; }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && Bard.playing) watchdog(); });

  /* a short sample (instrument picker, settings) */
  Bard.preview = function (insId, opt) {
    opt = opt || {}; W.audio.init();
    const song = W.composeSong(opt.G || null, insId, { tier: opt.tier, maxBeats: opt.maxBeats, env: { night: false } });
    Bard.play(song, insId, 'preview'); return song;
  };

  /* ---------- when to play ---------- */
  Bard.gap = () => { const G = W.G, f = W.MUSIC_FREQ.find(x => x.id === ((G && G.settings.musicFreq) || 'sometimes')); return f ? f.gap : 0; };
  Bard.reschedule = function (soon) { const g = Bard.gap(); Bard.nextAt = g ? performance.now() + g * (soon ? rnd(.15, .45) : rnd(.6, 1.35)) : 0; };
  Bard.canPlay = function (G) {
    return !!(G && G.instrument && INS(G.instrument) && G.stage === 'alive' && !G.needsName && !G.sleeping && !G.ko && !G.sick && G.stats.energy > 12);
  };
  Bard.due = function (G, now) {
    const g = Bard.gap(); if (!g) return false;
    if (!Bard.nextAt) Bard.reschedule(true);
    if (now < Bard.nextAt) return false;
    if (!Bard.canPlay(G) || !homeVisible()) { Bard.nextAt = now + 20000; return false; }
    return true;
  };

  /* ---------- the "music" act + hooks into the behaviour engine ---------- */
  const A = W.Anim;
  if (A && A.ACTS) {
    const alt = (tt, ms) => Math.floor(tt / ms) % 2;
    A.ACTS.music = function (tt, G) {
      const p = A.params || {}, song = p.song, id = (G && G.instrument) || 'harp', tier = song ? song.tier : 0;
      const walking = !!p.walk, f = alt(tt, 300), beatMs = song ? 60000 / song.bpm : 500;
      const pose = { instrument: id, weapon: false, legs: walking ? (f ? 1 : 2) : 0, bob: walking ? (f ? -1 : 0) : (alt(tt, beatMs) ? -1 : 0), headDy: alt(tt, beatMs * 2), _fx: [] };
      if (walking) pose._move = 6 + tier;
      /* feelings: young ones look surprised at the noise; masters close their eyes and feel it */
      pose.eyes = tier === 0 ? (alt(tt, 900) ? 'wide' : 'happy') : tier >= 3 && alt(tt, 2400) ? 'closed' : 'happy';
      pose.mouth = INS(id) && INS(id).wind ? 'o' : tier === 0 ? 'o' : 'smile';
      switch (id) {
        case 'guitar': pose.armF = 1; pose.armB = alt(tt, beatMs / 2) ? 6 : 0; break;
        case 'harp': pose.armF = alt(tt, beatMs / 2) ? 1 : 6; pose.armB = 0; break;
        case 'ocarina': case 'flute': case 'horn': pose.armF = 5; pose.armB = 5; break;
        case 'fiddle': pose.armF = 5; pose.armB = alt(tt, beatMs) ? 6 : 1; break;
        case 'drum': pose.armF = alt(tt, beatMs / 2) ? 2 : 6; pose.armB = alt(tt, beatMs / 2) ? 6 : 2; break;
        case 'bells': pose.armF = alt(tt, beatMs / 2) ? 2 : 3; pose.armB = 0; break;
      }
      /* a floating note for every note played */
      if (song && A.anc) {
        const spb = 60000 / song.bpm; let i = p._ni || 0;
        while (i < song.notes.length && song.notes[i].t * spb <= tt) {
          const n = song.notes[i]; i++;
          if (n.x === 'hat' || n.x === 'grace' || (n.x && n.x !== 'squeak' && Math.random() < .6)) continue;
          const col = n.x === 'squeak' ? '#ff6a6a' : (tier >= 3 && Math.random() < .3 ? '#fff' : INS(id).col);
          W.Particles.add({ kind: 'note', x: A.anc.headX + A.dir * (A.anc.hw / 2 + 3) + W.rnd(-3, 3), y: A.anc.top + 2, vy: -12 - tier * 2, vx: A.dir * W.rnd(2, 8), life: 1100 + tier * 150, col });
          if (tier >= 4 && Math.random() < .25) W.Particles.add({ kind: 'sparkle', x: A.anc.headX + W.rnd(-12, 12), y: A.anc.headY + W.rnd(-4, 14), vy: -6, life: 700, col: '#ffe45e' });
        }
        p._ni = i;
      }
      return pose;
    };

    const origPick = A.pickNext;
    A.pickNext = function (G, env, now) {
      try {
        if (Bard.due(G, now || performance.now())) {
          const song = W.composeSong(G, G.instrument, { env });
          return ['music', Bard.songMs(song), { song, walk: Math.random() < .6 }];
        }
      } catch (e) { console.error(e); }
      return origPick.apply(this, arguments);
    };

    const origStart = A.start;
    A.start = function (name, dur, params, now) {
      const wasMusic = A.act === 'music';
      if (wasMusic && name !== 'music' && Bard.playing && Bard.playing.who === 'anim') Bard.stop();
      if (name === 'music') {
        const G = W.G; params = params || {};
        if (!params.song && G && G.instrument) { params.song = W.composeSong(G, G.instrument, { env: W.getEnv(G) }); dur = Bard.songMs(params.song); }
        if (!params.song) return origStart.call(this, 'idle', 2000, {}, now);
      }
      const r = origStart.call(this, name, dur, params, now);
      if (name === 'music') {
        A.dir = Math.random() < .5 ? -1 : 1; if (A.x < 40) A.dir = 1; if (A.x > 88) A.dir = -1;
        played(params.song);
      }
      return r;
    };
  }

  /* bookkeeping after a song starts: journal milestones, totals, a speech bubble with the title */
  function played(song) {
    const G = W.G; if (!G || !song) return;
    Bard.lastAt = performance.now(); Bard.reschedule(false);
    Bard.play(song, G.instrument, 'anim');
    G.totals.songs = (G.totals.songs || 0) + 1;
    const ins = INS(G.instrument), n = G.totals.songs, sk = W.MUSIC_SKILL[song.tier];
    if (n === 1) W.Game.log('growth', `${G.name} played their very first tune on the ${ins.name.toLowerCase()}: “${song.title}”. It was… a start.`);
    else if ([10, 25, 50, 100, 250, 500, 1000].includes(n)) W.Game.log('growth', `${G.name} has now played ${n} songs on the ${ins.name.toLowerCase()}.`);
    if (G.bardTier == null) G.bardTier = song.tier;
    else if (G.bardTier < song.tier) { G.bardTier = song.tier; W.Game.log('growth', `${G.name}'s music has grown up: now playing ${sk.name.toLowerCase()}.`); }
    G.stats.fun = W.clamp(G.stats.fun + 1); G.stats.happiness = W.clamp(G.stats.happiness + 1);
    if (Math.random() < .75) W.bus.emit('say', `🎶 “${song.title}”`);
    W.Game.save();
  }

  /* ---------- drawing the instrument in the Warrior's hands ---------- */
  /* R/tools are the sprite painter's (facing-aware) drawing functions; a = body anchors */
  W.paintInstrument = function (R, tools, id, a, t) {
    const { fl, fp, ell } = tools, s = a.s || 1, hf = a.hf || { x: a.bw / 2 + 2, y: a.sy + 2 }, hb = a.hb || { x: -a.bw / 2 - 2, y: a.sy + 2 };
    const bw = a.bw, hw = a.hw, sy = a.sy, bb = a.bodyBot, my = a.mouthY;
    const wood = '#8a5228', woodD = '#5a3418', woodH = '#c27a3a', gold = '#e0b040', goldD = '#a87a20', goldH = '#fff0a0';
    switch (id) {
      case 'guitar': {
        const gx = bw / 2 - 1, gy = bb - 2.5 * s;
        fl(gx + 2 * s, gy - 3 * s, hf.x + 1.5, hf.y - 2.5, woodD, 1);
        R(hf.x + 1, hf.y - 4, 2, 2, '#3a2414'); R(hf.x + 1, hf.y - 4, 2, .5, '#7a5030');
        ell(gx, gy, 3.4 * s, 2.8 * s, woodD); ell(gx, gy, 3 * s, 2.4 * s, woodH); ell(gx + 1.6 * s, gy - 2.6 * s, 2.2 * s, 1.8 * s, woodH);
        ell(gx + .8 * s, gy - 1.2 * s, .9, .9, '#2a1408'); R(gx - 1.5 * s, gy + .8 * s, 2, .5, '#3a2414'); R(gx - 2 * s, gy - 1.5 * s, 1, .5, '#ffd8a0');
        break;
      }
      case 'harp': {
        const x0 = bw / 2 - .5, top = sy - 6 * s, bot = bb + 1, px = x0 + 6.5 * s;
        for (let i = 1; i <= 5; i++) { const x = x0 + i * 1.05 * s, yt = top + 3 * s - 3 * s * (x - x0) / (px - x0) + .5, yb = top + 3 * s + (bot - top - 3 * s) * (x - x0) / (px - x0 + .5); if (yb > yt) R(x, yt, .5, yb - yt, i % 2 ? '#f6ecd0' : '#e8d8b0'); }
        fl(x0, top + 3 * s, px, top, gold, 1); fl(x0, top + 3 * s, px - .5, bot, wood, 1.5); fl(px, top, px, bot, gold, 1);
        R(px - .5, top - .5, 1.5, 1, goldH); R(px - .5, bot - .5, 2, 1, goldD);
        break;
      }
      case 'ocarina': {
        const ox = hw / 2 + 1.5, oy = my + 1;
        R(hw / 2 - 1.5, my - .2, 2, 1, '#3a7aa8');
        ell(ox + 1, oy, 3 * s, 1.8 * s, '#2a6a98'); ell(ox + 1, oy - .2, 2.6 * s, 1.4 * s, '#5aa8d8'); R(ox - .5, oy - 1, 2, .5, '#c8ecff');
        R(ox + .5, oy, .5, .5, '#123048'); R(ox + 1.8, oy, .5, .5, '#123048'); R(ox + 3, oy - .2, .5, .5, '#123048');
        break;
      }
      case 'flute': {
        const fx = hw / 2 - 2.5, fy = my;
        R(fx, fy, 14 * s, 1, '#c8ccd8'); R(fx, fy, 14 * s, .5, '#f4f6ff'); R(fx + 14 * s - 1, fy - .2, 1, 1.4, '#9aa0b4');
        for (let i = 0; i < 5; i++) R(fx + 4 + i * 1.9 * s, fy + .2, .5, .5, '#4a4e66');
        break;
      }
      case 'horn': {
        const hx = hw / 2 - 1, hy = my;
        R(hx, hy, 2.5, .8, goldD);
        fl(hx + 2.5, hy + .4, hx + 3.5, hy + 3, gold, 1); fl(hx + 3.5, hy + 3, hx + 6, hy + 3, gold, 1); fl(hx + 6, hy + 3, hx + 6.5, hy + .5, gold, 1);
        fl(hx + 2.5, hy + .4, hx + 6.5, hy + .4, gold, 1);
        for (let i = 0; i < 4; i++) R(hx + 6.5 + i, hy + .4 - i * .7 * s, 1, 1 + i * 1.4 * s, i === 3 ? goldD : gold);
        R(hx + 7, hy - .2, 2, .5, goldH); R(hx + 4, hy + 1.2, 1, 1, '#c89020');
        break;
      }
      case 'fiddle': {
        const fx = hw / 2 - 2, fy = my + 3.5;
        fl(fx + 2, fy - .5, fx + 9 * s, fy - 3, '#2a1a10', 1); R(fx + 9 * s - .5, fy - 4, 1.5, 1.5, woodD);
        ell(fx, fy, 2.8 * s, 2 * s, '#6a2c10'); ell(fx, fy - .2, 2.4 * s, 1.6 * s, '#b0522a'); R(fx - .5, fy - .5, .5, 1, '#2a1408'); R(fx + .5, fy - .5, .5, 1, '#2a1408');
        const off = Math.sin(t / 160) * 2.5;
        fl(fx - 4 + off, fy + 3, fx + 4 + off, fy - 2.5, '#e8dcc0', .5); R(fx - 4.5 + off, fy + 2.5, 1, 1, '#3a2414');
        break;
      }
      case 'drum': {
        const dx = bw / 2 + 1, dy = bb - 1, w = 7 * s, h = 4.5 * s;
        R(dx - w / 2, dy - h, w, h, '#b83030'); R(dx - w / 2, dy - h, w, .8, gold); R(dx - w / 2, dy - .8, w, .8, gold);
        for (let i = 0; i < w - 1; i += 2) { fl(dx - w / 2 + i, dy - h + .8, dx - w / 2 + i + 1, dy - .8, '#f4ead0', .5); }
        ell(dx, dy - h, w / 2, 1, '#f4ead0'); R(dx - w / 2, dy - h - .5, w, .5, '#fff');
        R(dx + w / 2 - .5, dy - h + .8, .5, h - 1.6, '#7a1a1a');
        fl(hf.x, hf.y, hf.x + 2.5, hf.y - 2.5, woodH, .8); R(hf.x + 2.2, hf.y - 3, 1, 1, '#f4ead0');
        fl(hb.x, hb.y, hb.x - 2, hb.y - 2.5, woodH, .8);
        break;
      }
      case 'bells': {
        const sw = Math.sin(t / 120) * 1.2, bx = hf.x + .5, by = hf.y - 1;
        R(bx - .5, by - 3, 1, 3, woodD);
        fp([[bx - 1 + sw * .3, by], [bx + 1 + sw * .3, by], [bx + 2.4 + sw, by + 3.6 * s], [bx - 2.4 + sw, by + 3.6 * s]], gold);
        R(bx - 2.4 + sw, by + 3.6 * s - .5, 4.8, .5, goldD); R(bx - .5 + sw * .3, by + .3, .5, 2, goldH); R(bx - .5 + sw * 1.4, by + 3.6 * s, 1, 1, '#7a5a20');
        break;
      }
    }
  };

  /* a still "holding it" pose for previews */
  W.instrumentPose = function (id) {
    const arms = { guitar: [1, 6], harp: [1, 0], ocarina: [5, 5], flute: [5, 5], horn: [5, 5], fiddle: [5, 1], drum: [2, 6], bells: [2, 0] }[id] || [0, 0];
    const ins = INS(id);
    return { instrument: id, weapon: false, armF: arms[0], armB: arms[1], eyes: 'happy', mouth: ins && ins.wind ? 'o' : 'smile' };
  };
  /* a pixel icon of an instrument (setup picker, settings) */
  let _ic = null;
  W.instrumentIcon = function (canvas, id) {
    const [cw, ch] = W.fitBitmap(canvas); const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, cw, ch);
    if (!_ic) { const c = document.createElement('canvas'); c.width = 160; c.height = 160; _ic = { c, x: c.getContext('2d', { willReadFrequently: true }) }; }
    const T = _ic.x; T.setTransform(1, 0, 0, 1, 0, 0); T.clearRect(0, 0, 160, 160);
    const k = 4, ox = 20, oy = 30;
    const R = (x, y, w, h, c) => { if (!c || w <= 0 || h <= 0) return; T.fillStyle = c; T.fillRect(Math.round((ox + x) * k), Math.round((oy + y) * k), Math.max(2, Math.round(w * k)), Math.max(2, Math.round(h * k))); };
    const a = { bw: 8, hw: 10, sy: -11, bodyTop: -12, bodyBot: -3, mouthY: -15, s: 1, hf: id === 'drum' ? { x: 4.5, y: -10 } : { x: 7, y: -12 }, hb: id === 'drum' ? { x: 3, y: -10 } : { x: -6, y: -9 } };
    W.paintInstrument(R, mkT(R), id, a, 400);
    const d = T.getImageData(0, 0, 160, 160).data; let mnx = 999, mny = 999, mxx = -1, mxy = -1;
    for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) if (d[(y * 160 + x) * 4 + 3] > 20) { if (x < mnx) mnx = x; if (x > mxx) mxx = x; if (y < mny) mny = y; if (y > mxy) mxy = y; }
    if (mxx < 0) return;
    const bw = mxx - mnx + 1, bh = mxy - mny + 1, pad = 6 * (window.devicePixelRatio || 1), sc = Math.min((cw - pad * 2) / bw, (ch - pad * 2) / bh, 3);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(_ic.c, mnx, mny, bw, bh, Math.round((cw - bw * sc) / 2), Math.round((ch - bh * sc) / 2), bw * sc, bh * sc);
  };
  function mkT(R) {
    const fl = (x0, y0, x1, y1, c, th = .5) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2)); for (let i = 0; i <= n; i++) R(x0 + (x1 - x0) * i / n - th / 2, y0 + (y1 - y0) * i / n - th / 2, th, th, c); };
    const fp = (pts, c) => { let mn = 1e9, mx = -1e9; pts.forEach(p => { mn = Math.min(mn, p[1]); mx = Math.max(mx, p[1]); }); for (let y = Math.floor(mn * 2) / 2; y <= mx; y += .5) { const yc = y + .25, xs = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort((p, q) => p - q); for (let k = 0; k + 1 < xs.length; k += 2) R(xs[k], y, xs[k + 1] - xs[k], .5, c); } };
    const ell = (cx, cy, rx, ry, c) => { for (let y = -ry; y < ry; y += .5) { const w = rx * Math.sqrt(Math.max(0, 1 - ((y + .25) / ry) * ((y + .25) / ry))) * 2; if (w > 0) R(cx - w / 2, cy + y, w, .5, c); } };
    return { fl, fp, ell };
  }

  /* ---------- badges for musicians ---------- */
  if (W.BADGES) {
    const has = id => W.BADGES.some(b => b.id === id), T = G => (G.totals && G.totals.songs) || 0;
    const add = (tier, id, e, n, d, k) => { if (!has(id)) W.BADGES.push({ cat: 'heart', tier, id, e, n, d, t: G => T(G) >= k, p: G => [Math.min(T(G), k), k], secret: false }); };
    add(1, 'song1', '🎵', 'First Song', 'Hear your Warrior play their first tune.', 1);
    add(2, 'song25', '🎶', 'Wandering Bard', 'Your Warrior plays 25 songs.', 25);
    add(3, 'song100', '🎼', 'Maestro', 'Your Warrior plays 100 songs.', 100);
    if (!has('masterpiece')) W.BADGES.push({ cat: 'growth', tier: 3, id: 'masterpiece', e: '🏛️', n: 'Masterpiece', d: 'Your Warrior grows old enough to play a masterpiece.', t: G => (G.bardTier || 0) >= 4, secret: false });
  }
})();
} catch (e) { console.error("Warrior: bard.js failed to start", e); }

/* ===================================== FILE: enemies.js ===================================== */
try {
/* Warrior — Wandering Monsters (v3.3)
   Evil rats, bats, goblins, ghosts, little dragons, spiders, skeletons, imps and mimics randomly wander onto the
   home screen. Brave Warriors fight; timid ones hide (and the monster gets up to mischief). Tap a monster to bonk it!
   How often they show up is a setting (Settings > Wandering Monsters). Hand-drawn pixel art, no image files.
   Loads after anim.js and bard.js. */
(function () {
  'use strict';
  if (!window.W || !W.Anim) return;
  const A = W.Anim, GY = () => W.GROUND_Y;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  W.ENEMY_FREQ = [
    { id: 'off', name: 'Never', gap: 0 },
    { id: 'rarely', name: 'Rarely', gap: 12 * 60e3, hint: 'about every 12 minutes' },
    { id: 'sometimes', name: 'Sometimes', gap: 5 * 60e3, hint: 'about every 5 minutes' },
    { id: 'often', name: 'Often', gap: 2 * 60e3, hint: 'every couple of minutes' },
    { id: 'constantly', name: 'Constantly', gap: 45e3, hint: 'about every 45 seconds' }
  ];

  /* ---------- the bestiary ---------- */
  const KINDS = {
    rat: { name: 'Evil Rat', e: '🐀', hp: 1, fly: false, speed: 26, minAge: 0, h: 8, coins: [1, 2], scary: 0 },
    bat: { name: 'Vampire Bat', e: '🦇', hp: 1, fly: true, speed: 30, minAge: 0, h: 8, coins: [1, 2], scary: .1 },
    goblin: { name: 'Sneaky Goblin', e: '👺', hp: 2, fly: false, speed: 18, minAge: 2, h: 16, coins: [2, 4], scary: .15 },
    ghost: { name: 'Spooky Ghost', e: '👻', hp: 2, fly: true, speed: 14, minAge: 0, h: 14, coins: [2, 3], scary: .35 },
    spider: { name: 'Giant Spider', e: '🕷️', hp: 1, fly: false, drop: true, speed: 30, minAge: 0, h: 9, coins: [1, 3], scary: .25 },
    skeleton: { name: 'Rattly Skeleton', e: '💀', hp: 2, fly: false, speed: 15, minAge: 5, h: 18, coins: [2, 4], scary: .25 },
    imp: { name: 'Mischief Imp', e: '😈', hp: 2, fly: true, speed: 24, minAge: 3, h: 12, coins: [2, 4], scary: .15 },
    mimic: { name: 'Hungry Mimic', e: '📦', hp: 2, fly: false, speed: 16, minAge: 4, h: 10, coins: [3, 6], scary: .2 },
    dragonling: { name: 'Baby Dragon', e: '🐉', hp: 3, fly: true, speed: 20, minAge: 10, h: 14, coins: [4, 8], scary: .4 }
  };
  W.ENEMY_KINDS = KINDS;
  function weight(id, G, env, scene) {
    const k = KINDS[id]; if ((G.age || 0) < k.minAge) return 0;
    let w = 1;
    const dark = env.night || env.dusk || env.kind === 'fog' || env.kind === 'storm';
    if (id === 'rat') w = 1.6 + (env.wet ? 1 : 0) + (['village', 'farm', 'swamp'].includes(scene) ? 1 : 0);
    if (id === 'bat') w = .6 + (dark ? 1.6 : 0) + (['grotto', 'graveyard', 'volcano'].includes(scene) ? 1.2 : 0);
    if (id === 'goblin') w = 1.1 + (['forest', 'jungle', 'mushroom', 'swamp'].includes(scene) ? .8 : 0);
    if (id === 'ghost') w = .3 + (dark ? 1.8 : 0) + (scene === 'graveyard' ? 2 : 0);
    if (id === 'spider') w = .8 + (['forest', 'jungle', 'grotto', 'graveyard'].includes(scene) ? 1 : 0);
    if (id === 'skeleton') w = .6 + (env.night ? .8 : 0) + (['graveyard', 'desert', 'arena'].includes(scene) ? 1.2 : 0);
    if (id === 'imp') w = .6 + (['volcano', 'graveyard'].includes(scene) ? 1.6 : 0) + (env.hot ? .6 : 0);
    if (id === 'mimic') w = .5 + (['grotto', 'village', 'arena', 'desert'].includes(scene) ? .6 : 0);
    if (id === 'dragonling') w = .4 + (['volcano', 'sky', 'desert'].includes(scene) ? 1.4 : 0) + (env.hot ? .4 : 0);
    if (env.snow && !['ghost', 'imp', 'dragonling'].includes(id)) w *= .7;
    return w;
  }

  /* ---------- lines ---------- */
  const SAY = {
    brave: ['A wild {m}! Stand back, I got this!', 'You picked the wrong camp, {m}!', 'En garde, {m}!', 'Oh good, a {m}. I needed the exercise.', 'Hey! Shoo, {m}! Or else!', 'Battle time! Finally!'],
    scared: ['Eek! A {m}!', 'Nope nope nope. {M} nope.', 'Is that a {m}?! Hide me!', 'I am brave… from back here.', 'Please go away, {m}. Politely.', 'AAAH! …Is it gone?'],
    help: ['You helped! I feel brave now!', 'Together we are unstoppable!', 'Thanks, partner! My turn!', 'Ha! Two against one!'],
    win: ['Victory! Who else wants some?', 'And STAY out!', 'Easy peasy, monster squeezy.', 'Another one for the bards!', 'Did you see that?! I was amazing!', 'Monster: zero. Me: one.'],
    winHelp: ['We did it! High five!', 'Best. Team. Ever.', 'You bonked it good!'],
    fled: ['It ran away! Cowards always do.', 'Yeah, you better run!', 'Hmph. Come back when you are braver.'],
    rat: ['It took a bite of my snack! Rude!', 'My cheese! That rat took my cheese!'],
    bat: ['It flapped right in my face! Ugh.', 'Bats in my hair. Not cool.'],
    goblin: ['That goblin swiped a coin! Thief!', 'Hey! Give me back my coin!'],
    ghost: ['That ghost gave me the shivers…', 'Boo to you too… *shiver*'],
    spider: ['Webs. Everywhere. EW.', 'It touched me with all eight legs!'],
    skeleton: ['It rattled its bones at me. Creepy!', 'That skeleton laughed at my sword. RUDE.'],
    imp: ['It poked me with a tiny fork!', 'That imp stuck its tongue out at me!'],
    mimic: ['The chest bit me! Chests should not bite!', 'Never trust a box with teeth.'],
    dragonling: ['It singed my cape! Hot hot hot!', 'Tiny dragon, big attitude!']
  };
  const fmt = (s, k) => s.replace(/\{m\}/g, k.name.toLowerCase()).replace(/\{M\}/g, k.name);

  /* ---------- state ---------- */
  const En = W.Enemies = { cur: null, nextAt: 0, drawing: false, soon: false };
  En.busy = () => !!En.cur;
  En.gap = () => { const G = W.G, f = W.ENEMY_FREQ.find(x => x.id === ((G && G.settings.enemyFreq) || 'sometimes')); return f ? f.gap : 0; };
  En.reschedule = function () { const g = En.gap(); En.nextAt = g ? performance.now() + g * rnd(.6, 1.4) : 0; };
  En.summonSoon = function () { En.soon = true; En.nextAt = performance.now() + 1800; };
  function homeVisible() { const h = document.getElementById('v-home'), ov = document.getElementById('overlay-root'); return h && h.classList.contains('active') && !document.hidden && !(ov && ov.childElementCount); }
  function canSpawn(G) { return G && G.stage === 'alive' && !G.needsName && !G.sleeping && !G.ko && A.act !== 'music' && homeVisible(); }

  function spawn(G, env, now) {
    const scene = W.landscapeFor ? W.landscapeFor(G) : 'meadow';
    const id = W.wpick(Object.keys(KINDS), k => weight(k, G, env, scene)), k = KINDS[id];
    const side = A.x > 64 ? -1 : 1, from = Math.random() < .7 ? side : -side;
    const e = { id, k, hp: k.hp, max: k.hp, x: from < 0 ? -14 : 142, y: k.fly ? 70 : GY(), dir: from < 0 ? 1 : -1, state: 'enter', t0: now, st: now, hitT: 0, lunge: 0, nextHit: 0, nextBite: 0, alpha: id === 'ghost' ? 0 : 1, helped: false, bonks: 0 };
    if (k.drop) { e.x = clamp(A.x + (Math.random() < .5 ? -18 : 18), 14, 114); e.y = -6; e.dir = e.x < A.x ? 1 : -1; }
    En.cur = e; W.audio.play(id === 'dragonling' ? 'roar' : 'alert');
  }
  function bravery(G, k) {
    const P = G.pers, S = G.stats;
    let p = .55 + P.bravery / 160 + S.courage / 220 + S.strength / 320 - k.scary;
    if (['brawler', 'berserker', 'guardian', 'daredevil', 'survivor'].includes(G.path)) p += .18;
    if ((G.age || 0) < 2) p -= .2; if (G.injured || G.sick) p -= .25; if (G.stats.energy < 20) p -= .15;
    return clamp(p, .12, .94);
  }
  function say(s) { W.bus.emit('say', s); A.lastSay = performance.now(); }
  function setAct(name, dur, now) { A.start(name, dur, {}, now); A.forced = true; A.queue = []; }

  function startFight(e, now, helped) {
    e.state = 'fight'; e.st = now; e.nextHit = now + 500; e.nextBite = now + 1600 + rnd(0, 600);
    if (helped && !e.helped) { e.helped = true; say(pick(SAY.help)); }
    setAct('swing', 900, now);
  }
  function defeat(e, now, byUser) {
    const G = W.G, k = e.k; e.state = 'dead'; e.st = now;
    const P = W.Particles; P.burst('puff', e.x, e.y - k.h / 2, 6, { speed: 26, g: 0, life: 700 }); P.burst('star', e.x, e.y - k.h / 2, 5, { speed: 30, life: 600 });
    const coins = W.rint(k.coins[0], k.coins[1]); for (let i = 0; i < Math.min(6, coins); i++) P.add({ kind: 'coin', x: e.x, y: e.y - k.h / 2, vx: rnd(-20, 20), vy: -30 - rnd(0, 20), g: 90, life: 1000 });
    W.audio.play('hit'); setTimeout(() => W.audio.play('coin'), 220); setTimeout(() => W.audio.play('win'), 450);
    G.coins += coins; const out = W.Game.applyFx({ xp: 3 + k.hp * 2, courage: .4 + k.hp * .2, fun: 3, happiness: 2 }, 1, false); out.unshift({ k: 'coins', v: coins });
    G.totals.monsters = (G.totals.monsters || 0) + 1; G.totals.monsterKinds = G.totals.monsterKinds || []; if (!G.totals.monsterKinds.includes(e.id)) G.totals.monsterKinds.push(e.id);
    if (byUser) G.totals.bonkWins = (G.totals.bonkWins || 0) + 1;
    W.Game.shiftPers({ bravery: 1.2 });
    W.Game.log('event', `${k.e} ${G.name} ${e.helped ? 'and you ' : ''}beat ${/^[aeiou]/i.test(k.name) ? 'an' : 'a'} ${k.name.toLowerCase()}! (+${coins} coins)`);
    setAct('cheer', 2200, now);
    setTimeout(() => say(pick(e.helped ? SAY.winHelp : SAY.win)), 250);
    try { if (W.UI && W.UI.toast) W.UI.toast(`${k.e} Beat ${/^[aeiou]/i.test(k.name) ? 'an' : 'a'} ${k.name}! ` + out.map(o => `${o.v > 0 ? '+' : ''}${o.v} ${W.STAT_LABEL[o.k] || o.k}`).join(', '), 3400); } catch (x) { }
    W.Game.checkBadges(); W.Game.save(); if (W.UI && W.UI.hud) W.UI.hud();
  }
  function mischief(e, now) {
    const G = W.G, S = G.stats, id = e.id;
    let fx = {};
    if (id === 'rat') fx = { hunger: -5 }; else if (id === 'bat') fx = { energy: -3, fun: -2 }; else if (id === 'ghost') fx = { fun: -3, sadness: 4 };
    else if (id === 'spider') fx = { hygiene: -6 }; else if (id === 'skeleton') fx = { happiness: -3, courage: -.3 }; else if (id === 'imp') fx = { fun: -4 };
    else if (id === 'mimic') fx = { health: -2, happiness: -2 }; else if (id === 'dragonling') fx = { health: -3, hygiene: -3 };
    else if (id === 'goblin') { if (G.coins > 0) { G.coins -= 1; fx = {}; } else fx = { fun: -3 }; }
    W.Game.applyFx(fx, 1, false); W.Game.shiftPers({ bravery: -.6 });
    G.totals.fled = (G.totals.fled || 0) + 1;
    say(pick(SAY[id] || SAY.scared));
    W.Game.log('event', `${e.k.e} ${G.name} hid from ${/^[aeiou]/i.test(e.k.name) ? 'an' : 'a'} ${e.k.name.toLowerCase()}. ${id === 'goblin' ? 'It stole a coin!' : 'It made a little mischief.'}`);
    if (id === 'dragonling') W.Particles.burst('puff', A.x, GY() - 12, 4, { speed: 16, g: 0, life: 600 });
    W.Game.save(); if (W.UI && W.UI.hud) W.UI.hud();
  }
  function leave(e, now) { e.state = 'leave'; e.st = now; e.dir = e.x < 64 ? -1 : 1; }

  /* ---------- update (runs inside the behaviour engine, only while the home screen is drawing) ---------- */
  function update(now, G, env) {
    const e = En.cur;
    if (!e) {
      const g = En.gap(); if (!g && !En.soon) return;
      if (!En.nextAt) En.reschedule();
      if (now < En.nextAt) return;
      if (!canSpawn(G)) { En.nextAt = now + 8000; return; }
      En.soon = false; spawn(G, env, now); En.reschedule(); return;
    }
    const k = e.k, dt = Math.min(100, now - (e.lt || now)) / 1000; e.lt = now;
    if ((G.sleeping || G.ko) && !['leave', 'dead'].includes(e.state)) leave(e, now);
    if (e.id === 'ghost') e.alpha = e.state === 'dead' ? Math.max(0, 1 - (now - e.st) / 400) : e.state === 'leave' ? Math.max(0, e.alpha - dt * 1.2) : Math.min(.82, e.alpha + dt * 1.4);
    const tx = clamp(A.x + (e.x < A.x ? -17 : 17), 10, 118);
    const bob = k.fly ? Math.sin(now / 260) * 3 : 0;
    switch (e.state) {
      case 'enter': {
        if (k.drop) { e.y = Math.min(GY() - 12, e.y + 60 * dt); if (e.y >= GY() - 12) { e.state = 'standoff'; e.st = now; } }
        else { const d = tx - e.x; e.dir = d > 0 ? 1 : -1; e.x += Math.sign(d) * Math.min(Math.abs(d), k.speed * dt); if (k.fly) e.y = 72 + bob; if (Math.abs(d) < 1.5) { e.state = 'standoff'; e.st = now; } }
        if (e.state === 'standoff') {
          e.brave = Math.random() < bravery(G, k);
          say(fmt(pick(e.brave ? SAY.brave : SAY.scared), k));
          W.Particles.add({ kind: 'excl', x: A.anc ? A.anc.headX + 3 : A.x, y: A.anc ? A.anc.headY - 10 : 70, vy: -2, life: 700 });
          setAct(e.brave ? (Math.random() < .5 ? 'roar' : 'flex') : (Math.random() < .5 ? 'scared' : 'hide'), 1300, now);
        }
        break;
      }
      case 'standoff': {
        if (k.fly) e.y = 72 + bob; e.dir = e.x < A.x ? 1 : -1;
        if (now - e.st > 1300) { if (e.brave) startFight(e, now); else { e.state = 'scare'; e.st = now; setAct(Math.random() < .5 ? 'hide' : 'scared', 2600, now); } }
        break;
      }
      case 'scare': {
        if (k.fly) e.y = 72 + bob; e.dir = e.x < A.x ? 1 : -1;
        const ph = now - e.st; e.lunge = Math.max(0, Math.sin(ph / 160)) * 2;
        if (ph > 2600) { mischief(e, now); e.lunge = 0; leave(e, now); setAct('sad', 2200, now); }
        break;
      }
      case 'fight': {
        if (k.fly) e.y = 72 + bob; e.dir = e.x < A.x ? 1 : -1;
        if (A.act !== 'swing' || now - A.t0 > A.dur - 50) setAct('swing', 900, now);
        if (now > e.nextHit) {
          e.nextHit = now + 850;   /* v5.3: Warrior swings a bit slower */
          const p = clamp(.36 + G.stats.strength / 260 + (G.age >= 10 ? .08 : 0) + (e.helped ? .1 : 0), .22, .8);   /* v5.3: harder to land hits */
          if (Math.random() < p) { e.hp--; e.hitT = now; W.audio.play('hit'); W.Particles.burst('star', e.x, e.y - k.h / 2, 3, { speed: 22, life: 450 }); if (e.hp <= 0) { defeat(e, now, false); break; } }
          else W.Particles.add({ kind: 'sparkle', x: (A.x + e.x) / 2, y: e.y - k.h / 2, vy: -6, life: 400 });
        }
        if (now > e.nextBite) { e.nextBite = now + 1250 + rnd(0, 550);   /* v5.3: monsters attack more often */ e.biteT = now; G.stats.health = W.clamp(G.stats.health - 1); W.audio.play('poke'); if (e.id === 'dragonling') for (let i = 0; i < 6; i++) W.Particles.add({ kind: 'sparkle', x: e.x + e.dir * 6, y: e.y - 8, vx: e.dir * rnd(14, 30), vy: rnd(-6, 6), life: 500, col: pick(['#ff8a2a', '#ffd84a', '#ff4a2a']) }); }
        e.lunge = e.biteT && now - e.biteT < 220 ? 3 : 0;
        if (now - e.st > 14000) { say(pick(SAY.fled)); leave(e, now); setAct('flex', 1600, now); }
        break;
      }
      case 'leave': {
        e.x += e.dir * (k.speed * 1.6) * dt; if (k.fly) e.y = Math.max(-20, e.y - 14 * dt + bob * .02); if (k.drop) e.y -= 70 * dt;
        if (e.x < -24 || e.x > 152 || e.y < -16 || (e.id === 'ghost' && e.alpha <= 0)) En.cur = null;
        break;
      }
      case 'dead': if (now - e.st > 450) En.cur = null; break;
    }
    if (En.cur && !['leave', 'dead'].includes(e.state)) A.dir = e.x >= A.x ? 1 : -1;
  }

  /* hook the behaviour engine */
  const origUpdate = A.update;
  A.update = function (now, G, env) { const r = origUpdate.apply(this, arguments); try { update(now, G, env); } catch (err) { console.error(err); En.cur = null; } return r; };
  const origPick = A.pickNext;
  A.pickNext = function (G, env, now) {
    const e = En.cur;
    if (e && !G.sleeping && !G.ko) {
      if (e.state === 'fight') return ['swing', 900];
      if (e.state === 'scare') return [Math.random() < .5 ? 'hide' : 'scared', 1400];
      if (e.state === 'standoff' || e.state === 'enter') return ['look', 1200];
    }
    return origPick.apply(this, arguments);
  };
  const origRender = A.render;
  A.render = function () { En.drawing = true; try { return origRender.apply(this, arguments); } finally { En.drawing = false; } };
  const origFront = W.drawSceneFront;
  W.drawSceneFront = function (ctx, env, t) { if (En.drawing && En.cur) { try { drawEnemy(ctx, En.cur, t); } catch (err) { console.error(err); } } return origFront.apply(this, arguments); };

  /* ---------- tap a monster to bonk it ---------- */
  function bindTap() {
    const wrap = document.getElementById('screenwrap'), cv = document.getElementById('screen'); if (!wrap || !cv) return;
    wrap.addEventListener('pointerdown', ev => {
      const e = En.cur; if (!e || ['leave', 'dead'].includes(e.state)) return;
      const r = cv.getBoundingClientRect(); if (!r.width) return;
      const px = (ev.clientX - r.left) / r.width * 128, py = (ev.clientY - r.top) / r.height * 114, k = e.k;
      if (Math.abs(px - e.x) > 11 || py < e.y - k.h - 6 || py > e.y + 5) return;
      ev.stopImmediatePropagation(); ev.preventDefault();
      W.audio.init(); const now = performance.now(), G = W.G;
      e.hp--; e.hitT = now; e.bonks++; G.totals.bonks = (G.totals.bonks || 0) + 1;
      W.audio.play('hit'); W.Particles.burst('star', e.x, e.y - k.h / 2, 4, { speed: 26, life: 500 });
      if (e.hp <= 0) { e.helped = true; defeat(e, now, true); return; }
      if (e.state !== 'fight') startFight(e, now, true); else if (!e.helped) { e.helped = true; say(pick(SAY.help)); }
    }, true);
  }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bindTap); else bindTap();

  /* ---------- drawing (character grid, rendered at 2x with an outline) ---------- */
  const DK = '#1a1222';
  function drawEnemy(ctx, e, t) {
    const k = e.k, flash = t - e.hitT < 140, dir = e.dir, x0 = e.x + dir * (e.lunge || 0), y0 = e.y;
    ctx.save(); ctx.scale(2, 2);
    /* ground shadow */
    if (e.state !== 'dead') { const sw = e.id === 'mimic' ? 12 : e.id === 'rat' ? 11 : 9, a = k.fly ? .14 : .24; ctx.fillStyle = `rgba(10,8,30,${a})`; for (let j = 0; j < 2; j++) ctx.fillRect(Math.round(e.x - (sw - j * 3) / 2), GY() - 1 + j * .5, sw - j * 3, .5); }
    if (k.drop && e.state !== 'dead') { ctx.fillStyle = 'rgba(240,240,255,.7)'; ctx.fillRect(Math.round(e.x * 2) / 2, 0, .5, Math.max(0, y0 - 6)); }
    ctx.globalAlpha = e.id === 'ghost' ? e.alpha : (e.state === 'dead' ? Math.max(0, 1 - (t - e.st) / 400) : 1);
    const sn = v => Math.round(v * 2) / 2;
    for (const pass of [0, 1]) {
      const R = (x, y, w, h, c) => {
        if (w <= 0 || h <= 0) return; const X = dir > 0 ? x0 + x : x0 - x - w;
        if (pass === 0) { ctx.fillStyle = DK; ctx.fillRect(sn(X - .5), sn(y0 + y - .5), sn(w + 1), sn(h + 1)); }
        else { ctx.fillStyle = flash ? '#ffffff' : c; ctx.fillRect(sn(X), sn(y0 + y), Math.max(.5, sn(w)), Math.max(.5, sn(h))); }
      };
      const ell = (cx, cy, rx, ry, c) => { for (let y = -ry; y < ry; y += .5) { const w = rx * Math.sqrt(Math.max(0, 1 - ((y + .25) / ry) * ((y + .25) / ry))) * 2; if (w > 0) R(cx - w / 2, cy + y, w, .5, c); } };
      const fl = (xa, ya, xb, yb, c, th = .5) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(xb - xa), Math.abs(yb - ya)) * 2)); for (let i = 0; i <= n; i++) R(xa + (xb - xa) * i / n - th / 2, ya + (yb - ya) * i / n - th / 2, th, th, c); };
      const detail = pass === 1; /* thin details only on the colour pass */
      PAINT[e.id](R, ell, fl, t, e, detail);
    }
    ctx.globalAlpha = 1;
    /* little health pips while fighting */
    if (e.state === 'fight' && e.max > 1) { for (let i = 0; i < e.max; i++) { ctx.fillStyle = i < e.hp ? '#ff5a6a' : 'rgba(30,20,40,.6)'; ctx.fillRect(Math.round(e.x - e.max * 1.5 + i * 3), Math.round(e.y - k.h - 6), 2, 1.5); } }
    ctx.restore();
  }
  const alt = (t, ms) => Math.floor(t / ms) % 2;
  const PAINT = {
    rat(R, ell, fl, t, e, d) {
      const f = e.state === 'enter' || e.state === 'leave' ? alt(t, 120) : 0;
      if (d) for (let i = 0; i < 10; i++) R(-6 - i * .8, -2.5 - Math.sin(i * .5 + t / 140) * 1.2 + i * .1, .8, .8, '#d89aa8');
      R(-4 + f, -1.5, 1.2, 1.5, '#4a3a4e'); R(-1 - f, -1.5, 1.2, 1.5, '#4a3a4e'); R(2 + f, -1.5, 1.2, 1.5, '#4a3a4e'); R(4 - f, -1.5, 1.2, 1.5, '#4a3a4e');
      ell(0, -3.5, 5.5, 2.8, '#5e4e64'); ell(-.5, -4.2, 4.2, 1.6, '#7e6e86'); R(-3.5, -1.8, 6, 1, '#a898b0');
      ell(5.2, -4, 2.8, 2.3, '#5e4e64'); R(6.8, -3.8, 2.4, 1.6, '#7e6e86'); R(9, -3.6, .9, .9, '#ff8aa0');
      ell(3.8, -6.6, 1.5, 1.5, '#7e6e86'); if (d) R(3.5, -7, .8, .8, '#ff9ab0');
      if (d) { R(5.6, -5, 1.1, 1.1, '#ff2a2a'); R(5.6, -5, .5, .5, '#ffffff'); R(8, -2.1, .6, 1, '#ffffff'); fl(8.4, -3.4, 11, -4.4, '#d8c8d8', .5); fl(8.4, -3, 11, -2.6, '#d8c8d8', .5); }
    },
    bat(R, ell, fl, t, e, d) {
      const f = alt(t, 110);
      for (const s of [-1, 1]) { const up = f ? -3 : 1.5; const pts = [[0, -2], [s * 4, -3 + up], [s * 7, -2 + up * 1.3], [s * 9, up * 1.4], [s * 7, 1 + up * .6], [s * 5.5, .2 + up * .4], [s * 4, 1.2], [s * 2, 0]]; for (let i = 0; i < pts.length - 1; i++) fl(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], '#3a2a50', 1.2); fl(s * 1.5, -1, s * 7, -1 + up, '#5a4a78', 1.6); }
      ell(0, -1, 2.6, 2.8, '#2e2240'); R(-1.6, -4.6, 1.2, 1.8, '#2e2240'); R(.6, -4.6, 1.2, 1.8, '#2e2240');
      if (d) { R(-1.4, -2, 1, 1, '#ff3a3a'); R(.6, -2, 1, 1, '#ff3a3a'); R(-.8, .4, .5, .8, '#ffffff'); R(.5, .4, .5, .8, '#ffffff'); }
    },
    goblin(R, ell, fl, t, e, d) {
      const f = e.state === 'enter' || e.state === 'leave' ? alt(t, 160) : 0, atk = e.state === 'fight' && alt(t, 300);
      R(-2.5, -4 - f, 2, 4 + f, '#4e8a2e'); R(.8, -4 - (1 - f), 2, 4 + (1 - f), '#4e8a2e'); R(-3, -1, 3, 1, '#3a2a1a'); R(.5, -1, 3, 1, '#3a2a1a');
      R(-3.5, -9, 7, 5.5, '#6a4a2a'); R(-3.5, -9, 7, 1, '#8a6a3a'); for (let i = 0; i < 7; i += 2) R(-3.5 + i, -4, 1, 1, '#6a4a2a');
      R(-4, -9.5, 8, 1, '#4a3018');
      ell(0, -12.5, 4, 3.6, '#7ac04a'); ell(-.6, -13.2, 3, 2.4, '#94d460');
      fl(-3.6, -13, -7.5, -15.5, '#7ac04a', 1.4); fl(3.6, -13, 7.5, -15.5, '#7ac04a', 1.4); if (d) { R(-7, -15.3, 1, .6, '#ff9ab0'); R(6, -15.3, 1, .6, '#ff9ab0'); }
      R(2.6, -12, 2, 1.4, '#94d460');
      if (d) { R(.4, -13.6, 1.2, 1.2, '#ffe23a'); R(2.4, -13.6, 1.2, 1.2, '#ffe23a'); R(.8, -13.4, .5, .6, '#1a1a1a'); R(2.8, -13.4, .5, .6, '#1a1a1a'); fl(.2, -14.6, 1.6, -14.2, '#2a4a1a', .5); fl(2.2, -14.2, 3.6, -14.6, '#2a4a1a', .5); R(.6, -10.8, 3, .6, '#2a1a1a'); R(1, -10.6, .5, .8, '#ffffff'); R(2.6, -10.6, .5, .8, '#ffffff'); }
      R(3, -8.5, 1.6, 3.5, '#7ac04a');
      const a = atk ? -40 : 30, rad = a * Math.PI / 180, hx = 4.2, hy = -6;
      fl(hx, hy, hx + Math.sin(rad) * 7, hy - Math.cos(rad) * 7, '#7a5030', 1.2); ell(hx + Math.sin(rad) * 7.5, hy - Math.cos(rad) * 7.5, 1.8, 1.8, '#6a4020'); if (d) R(hx + Math.sin(rad) * 7.5 - .5, hy - Math.cos(rad) * 7.5 - 1.4, 1, 1, '#bfbfcf');
    },
    ghost(R, ell, fl, t, e, d) {
      const w = Math.sin(t / 200);
      ell(0, -9, 5.2, 5.2, '#eef2ff'); R(-5.2, -9, 10.4, 7, '#eef2ff');
      for (let i = 0; i < 5; i++) { const x = -5.2 + i * 2.1; R(x, -2, 2.1, 1.5 + ((i + Math.floor(t / 180)) % 2) * 1.2, '#eef2ff'); }
      R(3.2, -12, 1.6, 9, '#c8d0ec'); R(-5, -12, 1.2, 4, '#ffffff');
      fl(-5, -6, -8, -8 + w, '#eef2ff', 1.4); fl(5, -6, 8, -9 - w, '#eef2ff', 1.4);
      if (d) { ell(-1.8, -10, 1, 1.5, '#1a1630'); ell(1.8, -10, 1, 1.5, '#1a1630'); ell(0, -6.6, 1.2, 1.4 + Math.abs(w) * .5, '#1a1630'); R(-2.2, -10.6, .5, .5, '#ffffff'); R(1.4, -10.6, .5, .5, '#ffffff'); }
    },
    spider(R, ell, fl, t, e, d) {
      const f = alt(t, 140);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const by = -5 + i * 1.2, kx = s * (4.5 + i * .6), ky = -8 + i * 1.5 + (i % 2 === f ? -1 : 0), fx = s * (6 + i * .8), fy = -1 + i * .4; fl(s * 1.5, by, kx, ky, '#4a3e5a', .9); fl(kx, ky, fx, fy, '#3a3048', .9); }
      ell(0, -7.5, 3.8, 3.4, '#2a2234'); ell(-.6, -8.4, 2.6, 2, '#463a56'); if (d) { R(-1, -8.5, 2, .6, '#ff2a4a'); R(-.5, -9.2, 1, 2, '#ff2a4a'); }
      ell(2.2, -4.2, 2.2, 1.9, '#2a2234');
      if (d) { R(2.6, -5, .9, .9, '#ff3a3a'); R(3.8, -4.8, .7, .7, '#ff3a3a'); R(2.2, -4, .6, .6, '#ff3a3a'); R(3.4, -3.8, .6, .6, '#ff3a3a'); R(3.6, -3, .5, 1.2, '#e8e8f0'); R(2.6, -3, .5, 1.2, '#e8e8f0'); }
    },
    skeleton(R, ell, fl, t, e, d) {
      const f = e.state === 'enter' || e.state === 'leave' ? alt(t, 170) : 0, jaw = alt(t, 200), atk = e.state === 'fight' && alt(t, 300);
      const bone = '#ece6d6', boneD = '#b8b0a0';
      R(-2.4, -6 - f, 1.2, 6 + f, bone); R(1.2, -6 - (1 - f), 1.2, 6 + (1 - f), bone); R(-3, -.8, 2, .8, bone); R(1, -.8, 2, .8, bone);
      R(-2.8, -7.4, 5.6, 1.6, bone); R(-.4, -13, .8, 6, boneD);
      for (let i = 0; i < 3; i++) { R(-3, -12.6 + i * 1.6, 6, .8, bone); }
      fl(-3, -12.6, -4.6, -8.5 + (atk ? 0 : 1), bone, .9);
      ell(0, -16.4, 3.4, 3, bone); R(-2.4, -14.4, 4.8, 1.2 + jaw * .6, bone);
      if (d) { ell(-1.2, -16.6, .9, 1, DK); ell(1.4, -16.6, .9, 1, DK); R(-1.4, -16.8, .5, .5, '#ff4a3a'); R(1.2, -16.8, .5, .5, '#ff4a3a'); R(-.2, -15.2, .5, .8, DK); for (let i = -2; i <= 2; i++) R(i * .9 - .2, -14 + jaw * .6, .4, .6, DK); R(2, -18.4, .5, 1.5, boneD); }
      const a = atk ? -50 : 40, rad = a * Math.PI / 180, hx = 4, hy = -10;
      fl(3, -12.6, hx, hy, bone, .9); fl(hx, hy, hx + Math.sin(rad) * 8, hy - Math.cos(rad) * 8, '#8a7a6a', 1.1); if (d) fl(hx + Math.sin(rad) * 1, hy - Math.cos(rad) * 1, hx + Math.sin(rad) * 8, hy - Math.cos(rad) * 8, '#b8a090', .5); fl(hx - Math.cos(rad) * 1.6, hy - Math.sin(rad) * 1.6, hx + Math.cos(rad) * 1.6, hy + Math.sin(rad) * 1.6, '#6a4a2a', .8);
    },
    imp(R, ell, fl, t, e, d) {
      const f = alt(t, 100), atk = e.state === 'fight' && alt(t, 280);
      for (const s of [-1, 1]) { const up = f ? -2.5 : 1; fl(s * 1.5, -9, s * 6, -12 + up, '#5a1a3a', 1); fl(s * 6, -12 + up, s * 7, -7 + up * .4, '#5a1a3a', 1); fl(s * 1.5, -7.5, s * 6.5, -8 + up * .6, '#8a2a5a', 1.6); }
      ell(0, -7, 2.8, 3.2, '#c83a5a'); ell(0, -11.2, 3, 2.8, '#d84a6a'); R(-1.4, -6, 2.8, 2, '#e8708a');
      fl(-1.8, -13, -3, -15.5, '#2a1a1a', .8); fl(1.8, -13, 3, -15.5, '#2a1a1a', .8);
      fl(-1, -3.6, -1.4, -1.4, '#c83a5a', .9); fl(1, -3.6, 1.4, -1.4, '#c83a5a', .9);
      if (d) { R(-1.6, -11.8, 1.1, 1, '#ffe23a'); R(.6, -11.8, 1.1, 1, '#ffe23a'); R(-1.2, -11.6, .5, .6, DK); R(1, -11.6, .5, .6, DK); fl(-1.2, -10, 1.2, -9.6, DK, .5); R(.8, -9.6, .6, .8, '#ffffff'); for (let i = 0; i < 6; i++) R(-2.4 - i * .7, -5 + Math.sin(i + t / 200) * .8, .6, .6, '#c83a5a'); R(-6.6, -6, 1.2, 1.2, '#c83a5a'); }
      const a = atk ? 70 : 20, rad = a * Math.PI / 180; fl(2.4, -7, 2.4 + Math.sin(rad) * 8, -7 - Math.cos(rad) * 8, '#5a4a3a', .8); const tx = 2.4 + Math.sin(rad) * 8, ty = -7 - Math.cos(rad) * 8; fl(tx - Math.cos(rad) * 1.6, ty - Math.sin(rad) * 1.6, tx + Math.cos(rad) * 1.6, ty + Math.sin(rad) * 1.6, '#c8c8d8', .7); for (const s of [-1, 0, 1]) fl(tx + Math.cos(rad) * 1.6 * s, ty + Math.sin(rad) * 1.6 * s, tx + Math.cos(rad) * 1.6 * s + Math.sin(rad) * 1.8, ty + Math.sin(rad) * 1.6 * s - Math.cos(rad) * 1.8, '#c8c8d8', .6);
    },
    mimic(R, ell, fl, t, e, d) {
      const hop = e.state === 'enter' || e.state === 'leave' ? Math.abs(Math.sin(t / 150)) * 2.5 : 0, open = e.state === 'fight' || e.state === 'scare' ? 1 + Math.abs(Math.sin(t / 160)) * 2 : .8 + alt(t, 600) * .6;
      const y = -hop;
      R(-6, y - 6, 12, 6, '#8a5a2e'); R(-6, y - 6, 12, 1, '#b07a44'); R(-6, y - 1.5, 12, 1.5, '#6a3a1a'); for (const x of [-6, 5]) R(x, y - 6, 1, 6, '#e0b84a'); R(-1, y - 5, 2, 2, '#e0b84a');
      R(-6, y - 6 - open, 12, open, '#3a0a12'); if (d) { for (let i = -5; i < 6; i += 2) { R(i, y - 6 - open, 1, 1, '#ffffff'); R(i + 1, y - 6.8, 1, .8, '#ffffff'); } R(-3, y - 6.5 - open * .3, 6, .8, '#d8405a'); }
      R(-6.5, y - 10.5 - open, 13, 4.5, '#8a5a2e'); R(-6.5, y - 10.5 - open, 13, 1, '#b07a44'); for (const x of [-6.5, 5.5]) R(x, y - 10.5 - open, 1, 4.5, '#e0b84a'); R(-6.5, y - 7 - open, 13, 1, '#e0b84a');
      if (d) { R(-3, y - 9.5 - open, 1.4, 1.4, '#ffe23a'); R(1.6, y - 9.5 - open, 1.4, 1.4, '#ffe23a'); R(-2.6, y - 9.2 - open, .6, .8, DK); R(2, y - 9.2 - open, .6, .8, DK); for (let i = 0; i < 3; i++) R(4 - i, y - 3 + i * .7 + Math.sin(t / 180) * .5, .8, .8, '#d8405a'); }
    },
    dragonling(R, ell, fl, t, e, d) {
      const f = alt(t, 130), sc = '#d84a3a', scL = '#f07a5a', scD = '#9a2a2a', belly = '#ffd08a';
      for (let i = 0; i < 7; i++) R(-4 - i * 1.1, -6 + Math.sin(i * .6 + t / 200) * 1 + i * .5, 1.4, 1.4, i > 4 ? scD : sc); R(-12, -3.4, 1.8, 1.8, '#ffb347');
      const up = f ? -4 : 1; fl(-1, -10, -4, -15 + up, scD, 1); fl(-4, -15 + up, -9, -11 + up * .5, scD, 1); fl(-1, -9.5, -8.5, -10.5 + up * .5, '#e8a04a', 1.8); fl(-1, -8.5, -6, -7 + up * .3, '#e8a04a', 1.4);
      ell(0, -7, 4, 3.4, sc); ell(.6, -6.2, 2.6, 2, belly); ell(-.8, -8.2, 2.6, 1.2, scL);
      R(-2, -4, 1.4, 3, scD); R(1.6, -4, 1.4, 3, scD);
      ell(4.4, -11, 2.8, 2.4, sc); R(5.8, -11, 3, 2, sc); R(5.8, -9.4, 3, .8, belly); R(-1, -11.4, 1.4, 1.2, scD);
      fl(3.4, -13, 2, -15.4, '#f4ead0', .8); fl(5, -13.2, 4.6, -15.6, '#f4ead0', .8);
      for (let i = 0; i < 4; i++) R(-2 + i * 1.4, -10.4 + i * .1, .8, .8, '#ffb347');
      if (d) { R(5, -12, 1.2, 1.2, '#ffe23a'); R(5.5, -11.8, .5, .8, DK); R(8.2, -10.6, .5, .5, DK); R(7, -9.2, .5, .6, '#ffffff'); }
    }
  };

  /* ---------- badges ---------- */
  if (W.BADGES) {
    const has = id => W.BADGES.some(b => b.id === id), M = G => (G.totals && G.totals.monsters) || 0, kinds = G => ((G.totals && G.totals.monsterKinds) || []).length;
    const add = (tier, id, e, n, d, k) => { if (!has(id)) W.BADGES.push({ cat: 'world', tier, id, e, n, d, t: G => M(G) >= k, p: G => [Math.min(M(G), k), k], secret: false }); };
    add(1, 'mon1', '🗡️', 'Monster Smasher', 'Beat your first wandering monster.', 1);
    add(2, 'mon25', '🏹', 'Monster Hunter', 'Beat 25 wandering monsters.', 25);
    add(3, 'mon100', '🐲', 'Exterminator', 'Beat 100 wandering monsters.', 100);
    if (!has('bestiary')) W.BADGES.push({ cat: 'world', tier: 2, id: 'bestiary', e: '📖', n: 'Bestiary', d: 'Beat every kind of monster at least once.', t: G => kinds(G) >= Object.keys(KINDS).length, p: G => [kinds(G), Object.keys(KINDS).length], secret: false });
    if (!has('bonker')) W.BADGES.push({ cat: 'secret', tier: 1, id: 'bonker', e: '🔨', n: 'Helping Hand', d: 'Finish off 10 monsters with your own bonks.', t: G => ((G.totals && G.totals.bonkWins) || 0) >= 10, secret: true });
  }
})();
} catch (e) { console.error("Warrior: enemies.js failed to start", e); }

/* ===================================== FILE: minigames.js ===================================== */
try {
/* Warrior — mini games (11): Dummy Duel, Left or Right?, Rune Memory, Treasure Rain, Slime Splat, Cups & Coin,
   Rush Run, Quick Draw, Relic Match, Dragon's Hoard, Bullseye */
'use strict';
W.MG = (function () {
  const GAMES = {
    duel: { name: 'Dummy Duel', em: '🗡️', tag: 'Timing', desc: 'Time your strikes on the training dummy. 5 rounds.', max: 15, theme: 'day' },
    rain: { name: 'Treasure Rain', em: '💰', tag: 'Arcade', desc: 'Drag to catch falling coins and gems. Dodge the bombs!', max: 35, h: 90, theme: 'day' },
    splat: { name: 'Slime Splat', em: '🟢', tag: 'Reflex', desc: 'Whack the slimes as they pop up. Spare the skull slimes!', max: 30, h: 84, theme: 'day' },
    run: { name: 'Rush Run', em: '🏃', tag: 'Arcade', desc: 'Tap to jump over rocks and logs. You have 3 lives.', max: 15, theme: 'day' },
    draw: { name: 'Quick Draw', em: '🤠', tag: 'Reflex', desc: 'Wait for DRAW! then strike before your rival does.', max: 15, theme: 'dusk' },
    bull: { name: 'Bullseye', em: '🏹', tag: 'Aim', desc: 'Fire at the moving target. 6 arrows to land.', max: 18, theme: 'day' },
    cups: { name: 'Cups & Coin', em: '🎩', tag: 'Focus', desc: 'Follow the coin as the cups shuffle. 5 rounds.', max: 5, theme: 'dusk' },
    match: { name: 'Relic Match', em: '🃏', tag: 'Memory', desc: 'Flip cards and find all six matching pairs.', max: 12, theme: 'cave' },
    rune: { name: 'Rune Memory', em: '🔮', tag: 'Memory', desc: 'Repeat the glowing rune pattern. How far can you go?', max: 8, theme: 'day' },
    hoard: { name: "Dragon's Hoard", em: '🐉', tag: 'Luck', desc: 'Grab treasure but do not wake the dragon. Bank in time!', max: 28, theme: 'cave' },
    lr: { name: 'Left or Right?', em: '👈', tag: 'Luck', desc: 'Guess which way your Warrior will point. Classic!', max: 5, theme: 'day' }
  };
  const THEMES = {
    day: { sky: ['#6cc6ff', '#8fd6ff', '#b8e8ff'], mt: '#7f9bc4', grass: '#59b24f', grass2: '#6ec762', path: '#cfae74', pathD: '#b8955c', cloud: true },
    dusk: { sky: ['#4a3278', '#b8507a', '#ffb25a'], mt: '#523a78', grass: '#3f7a46', grass2: '#4f9250', path: '#a8825a', pathD: '#8a6644' },
    night: { sky: ['#0a1234', '#18235a', '#2a3a7a'], mt: '#1c2750', grass: '#1f4a34', grass2: '#2a5a40', path: '#6a5a48', pathD: '#54463a', stars: true },
    cave: { sky: ['#160c2c', '#241640', '#33205a'], mt: '#2a1a44', grass: '#2f2540', grass2: '#3a2e50', path: '#5a4a72', pathD: '#46385c', stars: true }
  };
  let cur = null;

  const ell = (c, cx, cy, rx, ry, col) => { c.fillStyle = col; for (let y = -ry; y < ry; y += .5) { const w = rx * Math.sqrt(Math.max(0, 1 - ((y + .25) / ry) * ((y + .25) / ry))) * 2; if (w > 0) c.fillRect(cx - w / 2, cy + y, w, .5); } };
  function bg(ctx, t, GH, theme) {
    const T = THEMES[theme || 'day'], hz = GH - 14;
    ctx.fillStyle = T.sky[0]; ctx.fillRect(0, 0, 112, hz * .45); ctx.fillStyle = T.sky[1]; ctx.fillRect(0, hz * .45, 112, hz * .3); ctx.fillStyle = T.sky[2]; ctx.fillRect(0, hz * .75, 112, hz * .25 + 1);
    if (T.stars) { ctx.fillStyle = '#cfd8ff'; for (let i = 0; i < 26; i++) { const tw = Math.sin(t / 500 + i * 1.7) > .2; if (tw) ctx.fillRect((i * 37) % 112, (i * 17) % Math.max(8, hz - 12), .5 + (i % 4 === 0 ? .5 : 0), .5); } }
    ctx.fillStyle = T.mt; for (let x = 0; x < 112; x += .5) { const h = 8 + 6 * Math.sin(x * .09 + 1) + 3 * Math.sin(x * .27); ctx.fillRect(x, hz - h, .5, h + 2); }
    ctx.fillStyle = T.grass; ctx.fillRect(0, hz, 112, 14); ctx.fillStyle = T.grass2; ctx.fillRect(0, hz, 112, 2); ctx.fillStyle = T.path; ctx.fillRect(0, hz + 8, 112, 6); ctx.fillStyle = T.pathD; ctx.fillRect(0, hz + 13, 112, 1);
    ctx.fillStyle = T.grass2; for (let i = 0; i < 40; i++) ctx.fillRect((i * 37) % 112, hz + 3 + (i * 7) % 4, .5, 1.5);
    if (T.cloud) { ctx.fillStyle = '#fff'; const cx = ((t / 400) % 150) - 20; ctx.fillRect(cx, 8, 14, 3); ctx.fillRect(cx + 3, 6, 8, 3); ctx.fillStyle = '#dbe8f4'; ctx.fillRect(cx, 10.5, 14, .5); }
  }

  function open(id) {
    const G = W.G; W.audio.init();
    const cfg = GAMES[id], GH = cfg.h || 60, root = W.$('#overlay-root');
    const ov = document.createElement('div'); ov.className = 'overlay';
    ov.innerHTML = `<div class="mg-screen"><div class="row" style="margin-bottom:8px"><button class="btn ghost" id="mg-x">✕ Quit</button><div class="grow"></div><div style="font-weight:900;letter-spacing:2px;color:var(--gold);text-transform:uppercase">${cfg.name}</div></div>
      <canvas class="mg-canvas" id="mg-c" width="224" height="${GH * 2}" style="aspect-ratio:224/${GH * 2}"></canvas><div class="mg-hud"><span id="h1"></span><span id="h2"></span><span id="h3"></span></div><div id="mg-ui"></div></div>`;
    root.appendChild(ov);
    const cv = W.$('#mg-c', ov), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    const ui = W.$('#mg-ui', ov);
    const st = { x: 40, dir: 1, y: GH - 5, dy: 0, pose: { armF: 0, wAng: 14, eyes: 'open', mouth: 'smile' }, hidden: false };
    let raf = 0, alive = true, timers = [], lastT = performance.now(); const H = {};
    const later = (fn, ms) => { const t = setTimeout(() => { if (alive) fn(); }, ms); timers.push(t); return t; };
    const hud = (a, b, c) => { if (a !== undefined) W.$('#h1', ov).textContent = a; if (b !== undefined) W.$('#h2', ov).textContent = b; if (c !== undefined) W.$('#h3', ov).textContent = c; };
    const gp = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 112, y: (e.clientY - r.top) / r.height * GH }; };
    const sp = (kind, x, y, o) => W.Particles.add(Object.assign({ kind, x, y, life: 600 }, o || {}));
    function loop(now) {
      if (!alive) return; raf = requestAnimationFrame(loop);
      const dt = Math.min(50, now - lastT) * (W.MG.ts || 1); lastT = now;
      ctx.save(); ctx.scale(2, 2); bg(ctx, now, GH, cfg.theme); if (H.drawBack) H.drawBack(ctx, now); ctx.restore();
      if (H.update) H.update(dt, now);
      W.Particles.update(dt);
      if (H.drawRival) H.drawRival(ctx, now);
      if (!st.hidden) W.drawWarrior(ctx, G.dna, { x: st.x, y: st.y + (st.dy || 0), dir: st.dir, age: G.age, t: now, pose: st.pose, scars: G.scars, injured: G.injured, sick: G.sick, traits: G.traits, build: G.build, pers: G.pers, path: G.path });
      W.Particles.draw(ctx, now);
      ctx.save(); ctx.scale(2, 2); if (H.drawFront) H.drawFront(ctx, now); ctx.restore();
    }
    raf = requestAnimationFrame(loop);
    function close() { alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); W.Particles.clear(); ov.remove(); cur = null; W.UI.refresh(); }
    W.$('#mg-x', ov).onclick = () => { W.audio.play('back'); close(); };
    function finish(score, max) {
      score = Math.max(0, Math.min(max, Math.round(score)));
      const before = G.badges.slice(), res = W.Game.finishGame(id, score, max);
      const newB = W.BADGES.filter(b => G.badges.includes(b.id) && !before.includes(b.id)); if (W.UI.dropBadgeToasts) W.UI.dropBadgeToasts(newB.map(b => b.id));
      W.audio.play(res.won ? 'win' : 'lose'); st.pose = res.won ? { armF: 2, armB: 2, eyes: 'happy', mouth: 'grin' } : { eyes: 'sad', mouth: 'frown', headDy: 2 }; st.dy = 0; st.x = Math.min(Math.max(st.x, 20), 92);
      H.update = null; H.drawFront = null;
      if (res.won) for (let i = 0; i < 18; i++) later(() => W.Particles.add({ kind: 'conf', x: W.rnd(10, 100), y: -2, vy: 20, vx: W.rnd(-8, 8), g: 25, life: 1600, col: W.pick(['#ff5a7a', '#ffd84a', '#4cd37b', '#4aa8ff', '#b46bff']) }), i * 60);
      hud('', '', '');
      ui.innerHTML = `<div class="card resultcard"><h3>${res.perfect ? '💯 Perfect!' : res.won ? 'Nice work!' : 'Good effort!'}</h3><div class="big" style="font-size:34px;margin:8px 0">${score} / ${max}</div>
        <div class="muted">${res.newBest ? '🏆 New personal best!' : `Personal best: ${res.best || 0}/${max}`}</div>
        <div class="fxchips" style="justify-content:center">${W.UI.fxChips(res.out)}</div>
        ${newB.map(b => `<div class="card" style="border-color:var(--gold);padding:8px 10px;margin:6px 0;text-align:left">🏅 Badge unlocked: <b>${W.esc(b.e + ' ' + b.n)}</b> <span class="muted">(+${W.BADGE_TIERS[b.tier].coins} coins)</span></div>`).join('')}
        <div class="btns two" style="margin-top:10px"><button class="btn gold" id="mg-again">Play again</button><button class="btn" id="mg-done">Done</button></div></div>`;
      W.$('#mg-again', ui).onclick = () => { W.audio.play('select'); close(); setTimeout(() => open(id), 30); };
      W.$('#mg-done', ui).onclick = () => { W.audio.play('back'); close(); };
      W.UI.hud(); W.Game.save();
    }
    const E = { G, cv, st, ui, hud, later, finish, gp, sp, GH, H, alive: () => alive };
    const GAME = { duel: g_duel, lr: g_lr, rune: g_rune, rain: g_rain, splat: g_splat, cups: g_cups, run: g_run, draw: g_draw, match: g_match, hoard: g_hoard, bull: g_bull }[id];
    GAME(E);
    cur = { close, finish, id };
  }

  /* ---------- Dummy Duel ---------- */
  function g_duel(E) {
    const { st, ui, hud, later, finish, H } = E; let round = 0, score = 0, pos = 0, v = 0, dirm = 1, zone = { c: .5, w: .3 }, running = false, locked = false, hit = 0, lastTick = performance.now();
    ui.innerHTML = `<div class="track" id="d-t"><div class="zone" id="d-z"></div><div class="zone perfect" id="d-p"></div><div class="marker" id="d-m"></div></div><button class="btn gold bigbtn" id="d-go">⚔️ STRIKE!</button><div class="muted" style="text-align:center;margin-top:8px">Tap STRIKE when the marker is in the glowing zone. Green = perfect!</div>`;
    const z = W.$('#d-z', ui), p = W.$('#d-p', ui), m = W.$('#d-m', ui), go = W.$('#d-go', ui);
    H.drawBack = (c) => { const x = 92, y = 55, o = hit ? Math.round(Math.sin(hit * 30) * 2) : 0; c.fillStyle = '#7a5226'; c.fillRect(x - 1 + o, y - 14, 3, 14); c.fillStyle = '#c9a86a'; c.fillRect(x - 5 + o, y - 16, 11, 4); c.fillRect(x - 3 + o, y - 21, 7, 6); c.fillStyle = '#a8844a'; c.fillRect(x - 5 + o, y - 13, 11, 1); c.fillStyle = '#e04a4a'; c.fillRect(x - 1 + o, y - 19, 3, 3); c.fillStyle = '#7a5226'; c.fillRect(x - 4, y, 9, 2); c.fillStyle = '#e8cc90'; c.fillRect(x - 5 + o, y - 16, 11, .5); c.fillRect(x - 3 + o, y - 21, 7, .5); };
    H.update = dt => { if (hit > 0) hit = Math.max(0, hit - .03); const now = performance.now(), d2 = (now - lastTick) / 1000 * (W.MG.ts || 1); lastTick = now; if (running) { pos += dirm * v * d2; if (pos >= 1) { pos = 1; dirm = -1; } if (pos <= 0) { pos = 0; dirm = 1; } m.style.left = `calc(${pos * 100}% - 4px)`; } };
    function setup() {
      const w = Math.max(.12, .3 - round * .035); zone = { c: W.rnd(.3 + w / 2, .7 - w / 2), w };
      z.style.left = (zone.c - zone.w / 2) * 100 + '%'; z.style.width = zone.w * 100 + '%'; p.style.left = (zone.c - zone.w * .16) * 100 + '%'; p.style.width = zone.w * .32 * 100 + '%';
      v = .7 + round * .22; pos = Math.random() < .5 ? 0 : 1; dirm = pos ? -1 : 1; running = true; locked = false; hud(`Round ${round + 1}/5`, '', 'Score ' + score);
    }
    go.onclick = () => {
      if (!running || locked) return; locked = true; running = false; W.audio.init();
      const d = Math.abs(pos - zone.c); let pts = 0;
      if (d <= zone.w * .16) pts = 3; else if (d <= zone.w / 2) pts = 2; else if (d <= zone.w / 2 + .1) pts = 1;
      score += pts; hud(undefined, undefined, 'Score ' + score);
      st.pose = { armF: 3, wAng: 120, eyes: 'angry', mouth: 'grin' }; st.x = 70; W.audio.play('swing');
      later(() => { st.pose = { armF: 1, wAng: 90, eyes: pts ? 'angry' : 'sad', mouth: pts ? 'grin' : 'frown' }; if (pts) { hit = 1; W.audio.play('hit'); W.Particles.burst('star', 84, 36, pts + 1, { speed: 26, life: 500 }); } else W.audio.play('wrong'); }, 140);
      later(() => { st.x = 40; st.pose = { armF: 0, wAng: 14, eyes: 'open', mouth: 'smile' }; }, 600);
      m.style.background = pts === 3 ? '#4cd37b' : pts ? '#ffd84a' : '#ff5c7a';
      later(() => { m.style.background = '#fff'; round++; if (round >= 5) finish(score, 15); else setup(); }, 950);
    };
    setup();
  }

  /* ---------- Left or Right ---------- */
  function g_lr(E) {
    const { G, st, ui, hud, later, finish } = E; let round = 0, score = 0, busy = false;
    ui.innerHTML = `<div class="card" style="text-align:center" id="l-msg">Which way will ${W.esc(G.name)} point?</div><div class="lrrow"><button class="btn gold" id="l-l">◀</button><button class="btn gold" id="l-r2">▶</button></div>`; hud('Round 1/5', '', 'Score 0');
    st.pose = { eyes: 'open', mouth: 'neutral', armF: 0 }; st.x = 56;
    const guess = side => {
      if (busy) return; busy = true; W.audio.init(); W.audio.play('tap');
      const real = Math.random() < .5 ? -1 : 1;
      st.pose = { eyes: 'wide', mouth: 'o', armF: 4 }; E.sp('q', 62, 6, { life: 700 });
      later(() => { st.dir = real; st.x = 56 + real * 6; st.pose = { eyes: 'happy', mouth: 'grin', armF: 1, look: real, wAng: 90 }; W.audio.play('boing'); const ok = real === side; if (ok) { score++; W.audio.play('coin'); W.Particles.burst('star', 56, 22, 4, { speed: 22, life: 500 }); } else W.audio.play('wrong'); W.$('#l-msg', ui).textContent = ok ? `Correct! ${G.name} pointed ${real < 0 ? 'left' : 'right'}.` : `Nope! They pointed ${real < 0 ? 'left' : 'right'}.`; hud(undefined, undefined, 'Score ' + score); }, 800);
      later(() => { round++; st.dir = 1; st.x = 56; st.pose = { eyes: 'open', mouth: 'neutral', armF: 0 }; if (round >= 5) finish(score, 5); else { hud(`Round ${round + 1}/5`); W.$('#l-msg', ui).textContent = `Which way will ${G.name} point?`; busy = false; } }, 2100);
    };
    W.$('#l-l', ui).onclick = () => guess(-1); W.$('#l-r2', ui).onclick = () => guess(1);
  }

  /* ---------- Rune Memory ---------- */
  function g_rune(E) {
    const { st, ui, hud, later, finish } = E;
    const cols = ['#e0476a', '#3a8cff', '#2eb872', '#f0b429'], syms = ['♦', '▲', '●', '★'];
    let seq = [], idx = 0, accepting = false; st.x = 56;
    ui.innerHTML = `<div class="runes">${cols.map((c, i) => `<button class="rune" data-i="${i}" style="background:${c};color:${c}"><span style="color:#fff">${syms[i]}</span></button>`).join('')}</div><div class="muted" style="text-align:center">Watch the runes, then repeat the pattern.</div>`; hud('Watch…', '', 'Best 0');
    const btns = W.$$('.rune', ui);
    const flash = (i, ms = 380) => { btns[i].classList.add('lit'); W.audio.play('rune' + i); setTimeout(() => btns[i].classList.remove('lit'), ms - 80); };
    function playSeq() {
      accepting = false; idx = 0; hud('Watch…'); st.pose = { look: 1, eyes: 'open', mouth: 'neutral' };
      seq.forEach((s, k) => later(() => { flash(s); st.pose = { look: k % 2 ? 1 : -1, eyes: 'open', mouth: 'o' }; }, 700 + k * 560));
      later(() => { accepting = true; hud('Your turn!'); st.pose = { eyes: 'open', mouth: 'smile', armF: 5 }; }, 700 + seq.length * 560);
    }
    function next() { seq.push(Math.floor(Math.random() * 4)); playSeq(); }
    btns.forEach(b => b.onclick = () => {
      if (!accepting) return; W.audio.init(); const i = +b.dataset.i; flash(i, 280);
      if (i === seq[idx]) { idx++; if (idx >= seq.length) { accepting = false; hud(undefined, undefined, 'Best ' + seq.length); W.audio.play('coin'); st.pose = { eyes: 'happy', mouth: 'grin', armF: 2 }; W.Particles.burst('sparkle', 56, 24, 4, { speed: 20, life: 500 }); if (seq.length >= 8) later(() => finish(seq.length, 8), 700); else later(next, 900); } }
      else { accepting = false; W.audio.play('wrong'); st.pose = { eyes: 'sad', mouth: 'frown', headDy: 2 }; later(() => finish(Math.max(0, seq.length - 1), 8), 800); }
    });
    later(next, 600);
  }

  /* ---------- Treasure Rain ---------- */
  function g_rain(E) {
    const { st, ui, hud, finish, H, cv, GH, gp } = E; const DUR = 25000, MAX = 35;
    let t = 0, score = 0, hearts = 3, over = false, items = [], spawn = .5, tx = 56, hurt = 0;
    st.x = 56; st.pose = { armF: 2, armB: 2, eyes: 'happy', mouth: 'smile' };
    ui.innerHTML = `<div class="muted" style="text-align:center">Drag left and right to move. Catch 💰 coins and 💎 gems, dodge 💣 bombs!</div>`;
    const down = e => { try { cv.setPointerCapture(e.pointerId); } catch (x) { } tx = gp(e).x; }, move = e => { if (e.buttons || e.pointerType === 'touch') tx = gp(e).x; };
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move);
    const GEM = ['.bb.', 'bwbb', 'bbbb', '.bb.'], BOMB = ['..y..', '.kkk.', 'kkwkk', 'kkkkk', '.kkk.'];
    H.update = dt => {
      if (over) return; t += dt; const s = dt / 1000;
      const dx = tx - st.x, step = Math.min(Math.abs(dx), 115 * s); if (Math.abs(dx) > .6) { st.x += Math.sign(dx) * step; st.dir = dx > 0 ? 1 : -1; } st.x = Math.max(12, Math.min(100, st.x));
      if (hurt > 0) { hurt -= dt; st.pose = { armF: 4, armB: 4, eyes: 'closed', mouth: 'open' }; if (hurt <= 0) st.pose = { armF: 2, armB: 2, eyes: 'happy', mouth: 'smile' }; }
      spawn -= s; if (spawn <= 0) {
        spawn = Math.max(.26, .5 - t / DUR * .24) * W.rnd(.8, 1.2); const r = Math.random(), bp = .14 + .1 * t / DUR, type = r < bp ? 'bomb' : r < bp + .14 ? 'gem' : 'coin';
        items.push({ type, x: W.rnd(10, 102), y: -4, vy: W.rnd(34, 48) + t / DUR * 26 });
      }
      const catchTop = GH - 5 - 30, catchBot = GH - 5 - 6;
      items = items.filter(it => {
        it.y += it.vy * s;
        if (it.y > catchTop && it.y < catchBot && Math.abs(it.x - st.x) < 10) {
          if (it.type === 'bomb') { hearts--; hurt = 600; W.audio.play('hurt'); W.Particles.burst('star', it.x, it.y, 6, { speed: 30, life: 500 }); }
          else { score += it.type === 'gem' ? 3 : 1; W.audio.play('coin'); W.Particles.burst('sparkle', it.x, it.y, 3, { speed: 16, life: 400 }); }
          return false;
        }
        if (it.y > GH - 3) { if (it.type !== 'bomb') E.sp('dust', it.x, GH - 4, { life: 300 }); return false; }
        return true;
      });
      hud('Time ' + Math.max(0, Math.ceil((DUR - t) / 1000)), '❤️'.repeat(Math.max(0, hearts)) + '🖤'.repeat(3 - Math.max(0, hearts)), 'Score ' + score);
      if (t >= DUR || hearts <= 0) { over = true; E.later(() => finish(score, MAX), 400); }
    };
    H.drawFront = c => { items.forEach(it => { const x = Math.round(it.x), y = Math.round(it.y); c.save(); c.translate(x, y); c.scale(1.7, 1.7); if (it.type === 'coin') W.blit(c, W.MINI.coin, -2, -2); else if (it.type === 'gem') W.blit(c, GEM, -2, -2); else { W.blit(c, BOMB, -2.5, -2.5); if (Math.floor(performance.now() / 120) % 2) { c.fillStyle = '#ffe45e'; c.fillRect(-.5, -4, 1, 1); } } c.restore(); }); };
  }

  /* ---------- Slime Splat ---------- */
  function g_splat(E) {
    const { st, ui, hud, finish, H, cv, GH, gp } = E; const DUR = 22000, MAX = 30;
    const slots = []; [[46, 46], [70, 46], [94, 46], [46, 68], [70, 68], [94, 68]].forEach(p => slots.push({ x: p[0], y: p[1], state: 'empty', t: 0, dur: 0, type: 'green', hit: 0 }));
    let t = 0, score = 0, over = false, spawn = .6, swing = 0, hitCount = 0;
    st.x = 17; st.dir = 1; st.pose = { armF: 0, wAng: 18, eyes: 'open', mouth: 'smile' };
    ui.innerHTML = `<div class="muted" style="text-align:center">Tap the slimes! 🟢 +1 · 🟡 +3 · 💀 skull slimes cost −2.</div>`;
    const COL = { green: ['#4fd06a', '#2a8a3a', '#a8ffb8'], gold: ['#ffd84a', '#c9962b', '#fff3a0'], skull: ['#8a5aa8', '#4a2a6a', '#c9a0e8'] };
    cv.addEventListener('pointerdown', e => {
      if (over) return; const p = gp(e);
      for (const s of slots) if ((s.state === 'up') && !s.hit && Math.abs(p.x - s.x) < 11 && p.y > s.y - 19 && p.y < s.y + 5) {
        s.hit = 1; s.hitT = 0; swing = 220; const pts = s.type === 'gold' ? 3 : s.type === 'skull' ? -2 : 1; score = Math.max(0, score + pts); hitCount++;
        W.audio.play(s.type === 'skull' ? 'wrong' : s.type === 'gold' ? 'coin' : 'hit'); W.Particles.burst(s.type === 'skull' ? 'puff' : 'star', s.x, s.y - 8, 4, { speed: 22, life: 450 });
        E.sp(pts > 0 ? 'plus' : 'excl', s.x - 1, s.y - 20, { vy: -14, life: 500 }); return;
      }
      swing = 160; W.audio.play('swing');
    });
    H.drawBack = c => { slots.forEach(s => { ell(c, s.x, s.y + 1, 10, 3.5, '#2a1a10'); ell(c, s.x, s.y, 9, 2.8, '#4a2e1a'); }); };
    H.update = dt => {
      if (over) return; t += dt; const s = dt / 1000;
      if (swing > 0) { swing -= dt; const c = 1 - Math.max(0, swing) / 220; st.pose = { armF: 3, wAng: -30 + c * 160, eyes: 'angry', mouth: 'grin' }; if (swing <= 0) st.pose = { armF: 0, wAng: 18, eyes: 'open', mouth: 'smile' }; }
      spawn -= s; if (spawn <= 0) {
        spawn = Math.max(.34, .62 - .28 * t / DUR) * W.rnd(.8, 1.2); const free = slots.filter(q => q.state === 'empty');
        if (free.length) { const q = W.pick(free), r = Math.random(); q.state = 'up'; q.t = 0; q.hit = 0; q.type = r < .1 ? 'gold' : r < .28 ? 'skull' : 'green'; q.dur = Math.max(.62, 1.2 - .55 * t / DUR) * 1000 * (q.type === 'gold' ? .8 : 1); }
      }
      slots.forEach(q => { if (q.state !== 'up') return; q.t += dt; if (q.hit) { q.hitT += dt; if (q.hitT > 200) q.state = 'empty'; } else if (q.t > q.dur + 260) q.state = 'empty'; });
      hud('Time ' + Math.max(0, Math.ceil((DUR - t) / 1000)), '', 'Score ' + score);
      if (t >= DUR) { over = true; E.later(() => finish(score, MAX), 500); }
    };
    H.drawFront = c => {
      slots.forEach(q => {
        if (q.state !== 'up') return; const col = COL[q.type]; let h = 15; const rise = Math.min(1, q.t / 140), sink = q.t > q.dur ? Math.max(0, 1 - (q.t - q.dur) / 120) : 1; h = 15 * rise * sink; if (q.hit) h = 15 * rise * Math.max(.25, 1 - q.hitT / 200);
        if (h < 1) return; const sq = q.hit ? 1.4 : 1, rx = 6.5 * sq, cy = q.y - h / 2 + 1;
        ell(c, q.x, cy, rx, h / 2, col[1]); ell(c, q.x - .5, cy - .5, rx - .8, h / 2 - .6, col[0]); ell(c, q.x - 2.5, cy - h * .22, 1.6, 1.1, col[2]);
        if (h > 9 && !q.hit) { c.fillStyle = '#14101c'; c.fillRect(q.x - 3, cy - 1, 1.5, 2); c.fillRect(q.x + 1.5, cy - 1, 1.5, 2); c.fillStyle = q.type === 'skull' ? '#ff4a4a' : '#fff'; c.fillRect(q.x - 3, cy - 1, .5, .5); c.fillRect(q.x + 1.5, cy - 1, .5, .5); c.fillStyle = '#14101c'; c.fillRect(q.x - 1.5, cy + 2, 3, .5); if (q.type === 'skull') { c.fillStyle = '#f4ead0'; c.fillRect(q.x - 5, cy - h / 2 + .5, 1.5, 2.5); c.fillRect(q.x + 3.5, cy - h / 2 + .5, 1.5, 2.5); } if (q.type === 'gold') { c.fillStyle = '#fff'; if (Math.floor(performance.now() / 150) % 2) { c.fillRect(q.x + 4, cy - h / 2, .5, 2); c.fillRect(q.x + 3.2, cy - h / 2 + .8, 2, .5); } } }
        if (q.hit) { c.fillStyle = '#14101c'; c.fillRect(q.x - 3, cy - .5, 2, .5); c.fillRect(q.x + 1, cy - .5, 2, .5); }
        ell(c, q.x, q.y + 1.5, 9.5, 2.4, '#5a3a22'); ell(c, q.x, q.y + 1.2, 8.5, 1.6, '#7a5230');
      });
    };
  }

  /* ---------- Cups & Coin ---------- */
  function g_cups(E) {
    const { st, ui, hud, later, finish, H, cv, GH, gp } = E; const slotX = [48, 70, 92], baseY = GH - 8;
    const cups = [0, 1, 2].map(i => ({ id: i, slot: i, x: slotX[i], y: 0, lift: 0, liftT: 0 }));
    let round = 0, score = 0, coinCup = 0, phase = 'intro', sw = null;
    st.x = 17; st.dir = 1; st.pose = { eyes: 'open', mouth: 'smile', armF: 0 };
    const msg = t => { ui.innerHTML = `<div class="card" style="text-align:center">${t}</div>`; };
    function swaps(list, k, dur, done) {
      if (k >= list.length) return done(); const A = cups.find(c => c.slot === list[k][0]), B = cups.find(c => c.slot === list[k][1]);
      sw = { A, B, t: 0, dur, ax: slotX[A.slot], bx: slotX[B.slot], next() { const sa = A.slot; A.slot = B.slot; B.slot = sa; A.x = slotX[A.slot]; B.x = slotX[B.slot]; A.y = B.y = 0; sw = null; swaps(list, k + 1, dur, done); } };
      if (k % 2 === 0) W.audio.play('tap');
    }
    function startRound() {
      hud(`Round ${round + 1}/5`, '', 'Score ' + score); phase = 'show'; coinCup = Math.floor(Math.random() * 3); cups.forEach(c => { c.liftT = 0; }); msg('Watch the coin…'); st.pose = { look: 1, eyes: 'open', mouth: 'neutral' };
      later(() => { cups[coinCup].liftT = 15; W.audio.play('rune0'); }, 500);
      later(() => { cups[coinCup].liftT = 0; }, 1500);
      later(() => {
        phase = 'shuffle'; msg('Follow the coin…'); const list = []; let last = -1; for (let i = 0; i < 4 + round * 2; i++) { let a, b; do { a = Math.floor(Math.random() * 3); b = Math.floor(Math.random() * 3); } while (a === b || a + b === last); last = a + b; list.push([a, b]); }
        swaps(list, 0, Math.max(210, 520 - round * 70), () => { phase = 'pick'; msg('Which cup hides the coin? Tap it!'); st.pose = { eyes: 'open', mouth: 'o', armF: 5 }; });
      }, 2000);
    }
    cv.addEventListener('pointerdown', e => {
      if (phase !== 'pick') return; const p = gp(e); const c = cups.find(q => Math.abs(p.x - q.x) < 9 && p.y > baseY - 22 && p.y < baseY + 3); if (!c) return;
      phase = 'reveal'; c.liftT = 15; cups[coinCup].liftT = 15; const ok = c.id === coinCup;
      if (ok) { score++; W.audio.play('win'); st.pose = { armF: 2, armB: 2, eyes: 'happy', mouth: 'grin' }; W.Particles.burst('sparkle', c.x, baseY - 14, 6, { speed: 24, life: 600 }); msg('Found it! 🪙'); } else { W.audio.play('wrong'); st.pose = { eyes: 'sad', mouth: 'frown' }; msg('Not that one…'); }
      hud(undefined, undefined, 'Score ' + score); later(() => { round++; if (round >= 5) finish(score, 5); else startRound(); }, 1400);
    });
    H.update = dt => {
      if (sw) { sw.t += dt; const f = Math.min(1, sw.t / sw.dur); sw.A.x = sw.ax + (sw.bx - sw.ax) * f; sw.B.x = sw.bx + (sw.ax - sw.bx) * f; sw.A.y = -Math.sin(f * Math.PI) * 7; sw.B.y = Math.sin(f * Math.PI) * 3.5; if (f >= 1) sw.next(); }
      cups.forEach(c => { c.lift += (c.liftT - c.lift) * Math.min(1, dt / 70); });
    };
    H.drawBack = c => {
      c.fillStyle = '#4a2e1a'; c.fillRect(30, baseY + 3, 78, 4); c.fillStyle = '#8a5a2e'; c.fillRect(30, baseY + 3, 78, 1); c.fillStyle = '#2a1a10'; c.fillRect(30, baseY + 6.5, 78, .5);
      const cc = cups[coinCup]; if (cc.lift > 2.5) { ell(c, cc.x, baseY + 1.5, 3, 1.4, '#c9962b'); ell(c, cc.x, baseY + 1, 3, 1.2, '#ffd84a'); c.fillStyle = '#fff3a0'; c.fillRect(cc.x - 1.5, baseY + .5, 1, .5); }
    };
    H.drawFront = c => {
      const order = cups.slice().sort((a, b) => a.y - b.y);
      order.forEach(q => {
        const top = baseY + 2 - 14 - q.lift + q.y;
        for (let j = 0; j < 14; j++) { const w = 10 + 4 * j / 13, x0 = q.x - w / 2; c.fillStyle = '#b8864a'; c.fillRect(x0, top + j, w, 1); c.fillStyle = '#e0b070'; c.fillRect(x0, top + j, 2, 1); c.fillStyle = '#8a5a2a'; c.fillRect(x0 + w - 3, top + j, 3, 1); }
        c.fillStyle = '#6a4220'; c.fillRect(q.x - 5, top, 10, 1.5); c.fillStyle = '#e8c88a'; c.fillRect(q.x - 5, top, 10, .5); c.fillStyle = '#6a4220'; c.fillRect(q.x - 7, top + 13, 14, 1); c.fillStyle = '#ffd84a'; c.fillRect(q.x - .5, top + 5, 1.5, 4); c.fillRect(q.x - 2, top + 6.5, 4.5, 1);
      });
    };
    later(startRound, 400);
  }

  /* ---------- Rush Run ---------- */
  function g_run(E) {
    const { st, ui, hud, finish, H, cv, GH } = E; const N = 15, WX = 26, ground = GH - 4;
    let worldX = 0, speed = 42, cleared = 0, lives = 3, inv = 0, vy = 0, hgt = 0, over = false, t = 0;
    const obs = []; let pos = 96; const kinds = [{ n: 'rock', w: 7, h: 7 }, { n: 'log', w: 12, h: 6 }, { n: 'crate', w: 9, h: 10 }, { n: 'spike', w: 8, h: 7 }];
    for (let i = 0; i < N; i++) { pos += Math.floor(W.rnd(58, 88)); obs.push(Object.assign({ pos, hit: false, done: false }, W.pick(kinds))); }
    st.x = WX; st.dir = 1; st.pose = { eyes: 'open', mouth: 'grin', armF: 6, armB: 6 };
    ui.innerHTML = `<button class="btn gold bigbtn" id="r-jump">⬆ JUMP!</button><div class="muted" style="text-align:center;margin-top:8px">Tap JUMP (or the screen) to hop over rocks, logs, crates and spikes.</div>`;
    const jump = () => { if (over || hgt > .5) return; vy = 106; W.audio.play('boing'); };
    W.$('#r-jump', ui).addEventListener('pointerdown', e => { e.preventDefault(); jump(); }); cv.addEventListener('pointerdown', jump);
    H.update = dt => {
      if (over) return; const s = dt / 1000; t += dt; speed = 42 + 22 * (cleared / N); worldX += speed * s;
      if (hgt > 0 || vy > 0) { hgt += vy * s; vy -= 245 * s; if (hgt <= 0) { hgt = 0; vy = 0; E.sp('dust', WX, GH - 5, { life: 300 }); } }
      st.dy = -hgt; if (inv > 0) inv -= dt;
      const f = Math.floor(t / 130) % 2; st.pose = hgt > .5 ? { armF: 2, armB: 2, legs: 0, eyes: 'happy', mouth: 'grin' } : { legs: f ? 1 : 2, armF: f ? 0 : 6, armB: f ? 6 : 0, eyes: 'open', mouth: 'grin', bob: f ? -1 : 0 };
      if (inv > 0 && Math.floor(inv / 90) % 2) st.pose.eyes = 'closed';
      obs.forEach(o => {
        const sx = o.pos - worldX;
        if (!o.hit && !o.done && inv <= 0 && sx - o.w / 2 < WX + 4 && sx + o.w / 2 > WX - 4 && hgt < o.h - 1.5) { o.hit = true; lives--; inv = 1100; W.audio.play('hurt'); W.Particles.burst('star', WX, GH - 14, 5, { speed: 26, life: 500 }); }
        if (!o.done && sx + o.w / 2 < WX - 6) { o.done = true; if (!o.hit) { cleared++; E.sp('sparkle', WX + 6, GH - 26, { vy: -10, life: 400 }); } }
      });
      hud('Cleared ' + cleared + '/' + N, '❤️'.repeat(Math.max(0, lives)) + '🖤'.repeat(3 - Math.max(0, lives)), '');
      if (lives <= 0 || obs.every(o => o.done)) { over = true; st.pose = lives <= 0 ? { eyes: 'dizzy', mouth: 'open' } : st.pose; E.later(() => finish(cleared, N), 500); }
    };
    H.drawBack = c => {
      for (let i = 0; i < 9; i++) { const x = ((i * 20 - worldX) % 180 + 180) % 180 - 20; c.fillStyle = '#9c7a46'; c.fillRect(x, GH - 3, 6, .5); c.fillStyle = '#6ec762'; c.fillRect(x + 8, GH - 12 - (i % 3), .5, 2); c.fillRect(x + 9, GH - 11 - (i % 3), .5, 1.5); }
      for (let i = 0; i < 5; i++) { const x = ((i * 31 - worldX * .5) % 150 + 150) % 150 - 20; c.fillStyle = '#4aa043'; ell(c, x, GH - 15, 5, 3, '#3f9a46'); }
    };
    H.drawFront = c => {
      obs.forEach(o => {
        const sx = o.pos - worldX; if (sx < -20 || sx > 130) return; const x = sx - o.w / 2, b = ground;
        if (o.n === 'rock') { ell(c, sx, b - 3, 4, 3.6, '#7a7a8a'); ell(c, sx - .8, b - 3.6, 3, 2.6, '#9a9aa8'); c.fillStyle = '#5a5a68'; c.fillRect(sx + 1, b - 3, 1.5, 3); }
        else if (o.n === 'log') { c.fillStyle = '#6a4424'; c.fillRect(x, b - 6, o.w, 6); c.fillStyle = '#8a6038'; c.fillRect(x, b - 6, o.w, 1.5); c.fillStyle = '#4a2e14'; c.fillRect(x, b - 1.5, o.w, 1.5); ell(c, x + .5, b - 3, 1.8, 3, '#c9a068'); ell(c, x + .5, b - 3, .9, 1.5, '#8a6038'); }
        else if (o.n === 'crate') { c.fillStyle = '#a8803e'; c.fillRect(x, b - 10, o.w, 10); c.fillStyle = '#d0a860'; c.fillRect(x, b - 10, o.w, 1); c.fillStyle = '#6a4a20'; c.fillRect(x, b - 10, 1, 10); c.fillRect(x + o.w - 1, b - 10, 1, 10); c.fillRect(x, b - 1, o.w, 1); c.fillRect(x + 1, b - 10, o.w - 2, 1); for (let k = 0; k < 8; k++) { c.fillRect(x + 1 + k * .5 * 1, b - 9 + k, .5, .5); } }
        else { for (let k = 0; k < 3; k++) { const px = x + 1 + k * 2.6; for (let j = 0; j < 7; j++) { const w = (7 - j) * .55; c.fillStyle = j > 4 ? '#e8eef6' : '#9aa4b4'; c.fillRect(px + 1.3 - w / 2, b - 7 + j, w, 1); } } c.fillStyle = '#4a4a58'; c.fillRect(x, b - 1.5, o.w, 1.5); }
      });
    };
  }

  /* ---------- Quick Draw ---------- */
  function g_draw(E) {
    const { G, st, ui, hud, later, finish, H, cv } = E; let round = 0, score = 0, phase = 'idle', tGo = 0, timers = [], rr = 0;
    st.x = 28; st.dir = 1; st.pose = { eyes: 'open', mouth: 'neutral', armF: 0 };
    const rdna = W.makeDNA(Math.floor(Math.random() * 4e9), Math.random() < .5 ? 'male' : 'female', W.pick(W.RACE_ORDER), { weapon: W.pick(W.WEAPONS).id }); const rival = { x: 86, pose: { eyes: 'angry', mouth: 'neutral', armF: 0, wAng: 10 } };
    ui.innerHTML = `<button class="btn ghost bigbtn" id="d-btn">GET READY…</button><div class="card" id="d-msg" style="text-align:center;margin-top:10px">Wait for the signal. Tap too early and you lose the round!</div>`;
    const btn = W.$('#d-btn', ui), msg = t => { W.$('#d-msg', ui).innerHTML = t; };
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const after = (fn, ms) => { const t = setTimeout(() => { if (E.alive()) fn(); }, ms); timers.push(t); };
    function nextRound() {
      clear(); phase = 'wait'; hud(`Round ${round + 1}/5`, '', 'Score ' + score); btn.className = 'btn ghost bigbtn'; btn.textContent = 'WAIT…'; msg('Steady… 🤠');
      st.pose = { eyes: 'angry', mouth: 'neutral', armF: 0, wAng: 10 }; st.x = 28; rival.pose = { eyes: 'angry', mouth: 'neutral', armF: 0, wAng: 10 }; rival.x = 86;
      after(() => {
        phase = 'go'; tGo = performance.now(); btn.className = 'btn gold bigbtn'; btn.textContent = '⚔️ DRAW!'; W.audio.play('alert'); E.sp('excl', 28, 12, { life: 500 }); E.sp('excl', 86, 12, { life: 500 });
        rr = W.rnd(330, 560) - round * 15; after(() => { if (phase === 'go') resolve(false, rr); }, rr);
      }, W.rnd(1300, 3300));
    }
    function resolve(win, rt, foul) {
      if (phase === 'done') return; phase = 'done'; clear(); btn.className = 'btn ghost bigbtn'; btn.textContent = win ? 'NICE!' : foul ? 'TOO EARLY!' : 'TOO SLOW!';
      let pts = 0; if (win) { pts = rt < 250 ? 3 : rt < 330 ? 2 : 1; score += pts; }
      msg(foul ? 'You drew too early! 0 points.' : win ? `You: <b>${Math.round(rt)} ms</b> vs Rival: ${Math.round(rr)} ms · <b style="color:var(--green)">+${pts}</b>` : `Rival was faster (${Math.round(rr)} ms). 0 points.`);
      if (win) { st.pose = { armF: 3, wAng: 120, eyes: 'angry', mouth: 'grin' }; st.x = 50; W.audio.play('swing'); later(() => { W.audio.play('hit'); rival.pose = { eyes: 'dizzy', mouth: 'open', armF: 4 }; rival.x = 92; W.Particles.burst('star', 80, 30, 5, { speed: 26, life: 500 }); }, 150); }
      else { rival.pose = { eyes: 'angry', mouth: 'grin', armF: 3, wAng: 120 }; rival.x = 64; W.audio.play('swing'); later(() => { W.audio.play('hurt'); st.pose = { eyes: 'closed', mouth: 'open', armF: 4, armB: 4 }; st.x = 20; W.Particles.burst('star', 34, 30, 4, { speed: 24, life: 450 }); }, 150); }
      hud(undefined, undefined, 'Score ' + score); later(() => { round++; if (round >= 5) finish(score, 15); else nextRound(); }, 1700);
    }
    const tap = () => { if (phase === 'wait') resolve(false, 0, true); else if (phase === 'go') resolve(true, performance.now() - tGo); };
    btn.addEventListener('pointerdown', e => { e.preventDefault(); tap(); }); cv.addEventListener('pointerdown', tap);
    const RV = () => ({ x: rival.x, y: 55, dir: -1, age: 28, t: performance.now(), pose: rival.pose, traits: [], pers: {} });
    H.drawRival = ctx2 => { W.drawWarrior(ctx2, rdna, RV()); };
    later(nextRound, 500);
  }

  /* ---------- Relic Match ---------- */
  function g_match(E) {
    const { st, ui, hud, later, finish } = E; const POOL = ['🗡️', '🛡️', '🏹', '🔮', '👑', '🐉', '💎', '🍖', '🧪', '📜', '🪙', '🔥'];
    const set = POOL.slice().sort(() => Math.random() - .5).slice(0, 6), deck = set.concat(set).sort(() => Math.random() - .5);
    let first = -1, lock = false, moves = 0, matched = 0; st.x = 56; st.pose = { eyes: 'open', mouth: 'smile', armF: 5 };
    ui.innerHTML = `<div class="mgrid">${deck.map((e, i) => `<button class="mcard" data-i="${i}"><span class="mb">❓</span><span class="mf">${e}</span></button>`).join('')}</div><div class="muted" style="text-align:center;margin-top:8px">Fewer moves = higher score. 6 moves is perfect-plus!</div>`; hud('Moves 0', 'Pairs 0/6', '');
    const cards = W.$$('.mcard', ui);
    cards.forEach(b => b.onclick = () => {
      const i = +b.dataset.i; if (lock || b.classList.contains('up') || b.classList.contains('done')) return; W.audio.init(); W.audio.play('tap'); b.classList.add('up');
      if (first < 0) { first = i; return; }
      moves++; const a = first; first = -1; hud('Moves ' + moves);
      if (deck[a] === deck[i]) { matched++; cards[a].classList.add('done'); cards[i].classList.add('done'); W.audio.play('coin'); st.pose = { eyes: 'happy', mouth: 'grin', armF: 2 }; W.Particles.burst('sparkle', 56, 24, 5, { speed: 24, life: 500 }); hud(undefined, `Pairs ${matched}/6`); if (matched === 6) { lock = true; later(() => finish(Math.max(0, 12 - (moves - 6)), 12), 900); } else later(() => { st.pose = { eyes: 'open', mouth: 'smile', armF: 5 }; }, 700); }
      else { lock = true; W.audio.play('wrong'); st.pose = { eyes: 'sad', mouth: 'frown', armF: 5 }; later(() => { cards[a].classList.remove('up'); cards[i].classList.remove('up'); lock = false; st.pose = { eyes: 'open', mouth: 'smile', armF: 5 }; }, 850); }
    });
  }

  /* ---------- Dragon's Hoard ---------- */
  function g_hoard(E) {
    const { G, st, ui, hud, later, finish, H } = E; const ROUNDS = 4, MAX = 28;
    let round = 0, banked = 0, pile = 0, grabs = 0, busy = false, wake = 0, roar = 0, seeded = [];
    st.x = 18; st.dir = 1; st.pose = { eyes: 'open', mouth: 'smile', armF: 1 };
    ui.innerHTML = `<div class="btns two"><button class="btn green bigbtn" id="h-grab" style="padding:18px 0;font-size:16px">💰 GRAB</button><button class="btn gold bigbtn" id="h-bank" style="padding:18px 0;font-size:16px">🏦 BANK</button></div><div class="card" id="h-msg" style="text-align:center;margin-top:10px"></div>`;
    const grab = W.$('#h-grab', ui), bank = W.$('#h-bank', ui), msg = t => { W.$('#h-msg', ui).innerHTML = t; };
    const risk = () => .06 + .05 * grabs;
    function refresh() { hud(`Round ${round + 1}/${ROUNDS}`, `Pile ${pile}`, `Banked ${banked}`); bank.disabled = busy || pile === 0; grab.disabled = busy; if (!busy) msg(`Wake chance on the next grab: <b style="color:${risk() > .25 ? 'var(--red)' : 'var(--gold)'}">${Math.round(risk() * 100)}%</b>`); }
    function nextRound() { pile = 0; grabs = 0; seeded = []; busy = false; wake = 0; st.pose = { eyes: 'open', mouth: 'smile', armF: 1 }; st.x = 18; refresh(); }
    function endRound(cb) { busy = true; refresh(); later(() => { round++; if (round >= ROUNDS) finish(banked, MAX); else nextRound(); }, cb); }
    grab.onclick = () => {
      if (busy) return; W.audio.init(); const wakes = Math.random() < risk(); busy = true; st.x = 36; st.pose = { eyes: 'wide', mouth: 'o', armF: 1 };
      if (wakes) {
        wake = 1; roar = 1; pile = 0; W.audio.play('roar'); later(() => W.audio.play('hurt'), 250); W.Particles.burst('star', 62, 38, 8, { speed: 34, life: 600 }); st.pose = { eyes: 'wide', mouth: 'o', armF: 3, armB: 3 }; msg('<b style="color:var(--red)">🐉 The dragon woke up!</b> You lost this round\'s pile.'); hud(undefined, 'Pile 0');
        later(() => { st.x = 10; }, 300); endRound(1700);
      } else {
        const gain = W.rint(1, 4); pile += gain; grabs++; W.audio.play('coin'); W.Particles.burst('sparkle', 56, 40, 4, { speed: 18, life: 500 }); E.sp('plus', 56, 30, { vy: -14, life: 600 });
        for (let k = 0; k < gain; k++) seeded.push(Math.random()); msg(`Grabbed <b style="color:var(--gold)">+${gain}</b>! Shhh…`); later(() => { st.x = 22; st.pose = { eyes: 'open', mouth: 'grin', armF: 1 }; busy = false; refresh(); }, 650); hud(undefined, `Pile ${pile}`);
      }
    };
    bank.onclick = () => { if (busy || pile === 0) return; W.audio.init(); banked += pile; W.audio.play('win'); st.pose = { armF: 2, armB: 2, eyes: 'happy', mouth: 'grin' }; W.Particles.burst('star', 20, 30, 5, { speed: 24, life: 600 }); msg(`🏦 Banked <b style="color:var(--green)">${pile}</b>!`); hud(undefined, undefined, `Banked ${banked}`); endRound(1200); };
    H.update = dt => { if (wake > 0) wake = Math.max(0, wake - dt / 1400); if (roar > 0) roar = Math.max(0, roar - dt / 600); if (!busy && Math.random() < dt / 700 && risk() > .3) E.sp('puff', 66, 42, { vx: -3, vy: -6, life: 700 }); if (wake <= 0 && Math.random() < dt / 1500) E.sp('zzz', 66, 34, { vy: -6, vx: 3, life: 1600 }); };
    H.drawBack = c => {
      const r = Math.min(1, wake > 0 ? 1 : risk() * 2.4), lift = roar * 4, sh = roar > .1 ? Math.round(Math.sin(performance.now() / 30) * roar * 1.5) : 0;
      // treasure pile
      const ph = 2 + pile * .8; ell(c, 48, 55, 17, 4, '#6a4a14'); for (let j = 0; j < ph; j++) { const w = 30 * Math.sqrt(Math.max(.05, 1 - (j / (ph + 4)) * (j / (ph + 4)))); c.fillStyle = j % 2 ? '#e8b82a' : '#ffd84a'; c.fillRect(48 - w / 2, 54 - j, w, 1); } for (let k = 0; k < seeded.length && k < 20; k++) { c.fillStyle = ['#5ee8ff', '#ff8fd0', '#fff3a0'][k % 3]; c.fillRect(40 + seeded[k] * 16, 53 - ph * seeded[(k + 3) % seeded.length] * .8, 1, 1); } c.fillStyle = '#fff3a0'; if (pile > 0 && Math.floor(performance.now() / 300) % 2) c.fillRect(46 + (pile % 5), 53 - ph + 1, .5, .5);
      // dragon
      ell(c, 90 + sh, 48, 21, 9, '#2a7a46'); ell(c, 90 + sh, 46.5, 20, 7.6, '#37a35c'); ell(c, 86 + sh, 43, 10, 3, '#5ac882');
      for (let i = 0; i < 6; i++) { c.fillStyle = '#c9962b'; c.fillRect(78 + i * 5 + sh, 38 - (i % 2), 2, 3); } c.fillStyle = '#2a7a46'; c.fillRect(105 + sh, 46, 7, 4); c.fillRect(108 + sh, 43, 4, 4);
      ell(c, 67 + sh, 44 - lift, 9, 6.4, '#2a7a46'); ell(c, 66.5 + sh, 43.4 - lift, 8.4, 5.6, '#4cbf70'); ell(c, 60 + sh, 46 - lift, 4.4, 3.2, '#4cbf70'); c.fillStyle = '#2a7a46'; c.fillRect(56 + sh, 47 - lift, 4, 1); c.fillStyle = '#14301c'; c.fillRect(57.5 + sh, 44.5 - lift, 1, .8);
      c.fillStyle = '#f4ead0'; c.fillRect(66 + sh, 37.5 - lift, 1.5, 3); c.fillRect(72 + sh, 38 - lift, 1.5, 3);
      const eo = r * 2.2; c.fillStyle = '#14301c'; c.fillRect(64 + sh, 41.5 - lift, 5, .8); if (eo > .3) { c.fillStyle = '#ffd84a'; c.fillRect(64.5 + sh, 41.8 - lift - eo / 2, 4, eo); c.fillStyle = '#14101c'; c.fillRect(66.4 + sh, 41.8 - lift - eo / 2, 1, eo); }
      if (wake > 0) { c.fillStyle = '#ff7a2a'; c.fillRect(52 + sh, 47 - lift, 4, 2); c.fillStyle = '#ffd84a'; c.fillRect(49 + sh, 47.5 - lift, 3, 1); }
    };
    refresh();
  }

  /* ---------- Bullseye ---------- */
  function g_bull(E) {
    const { st, ui, hud, finish, H, cv, GH } = E; const SHOTS = 6, MAX = 18, ax = 30, tx = 94;
    let t = 0, shot = 0, score = 0, arrow = null, stuck = [], busy = false, ay = GH - 5 - 21, last = '';
    st.x = 16; st.dir = 1; st.pose = { eyes: 'angry', mouth: 'neutral', armF: 1, weapon: false };
    ui.innerHTML = `<button class="btn gold bigbtn" id="b-fire">🏹 FIRE!</button><div class="card" id="b-msg" style="text-align:center;margin-top:10px">Tap FIRE! (or the screen) to shoot. The target speeds up!</div>`;
    let phase = 0;
    const msg = t2 => { W.$('#b-msg', ui).innerHTML = t2; }, omega = () => .0021 + .0004 * shot, tY = () => 30 + 13 * Math.sin(phase);
    const fire = () => { if (busy || arrow || shot >= SHOTS) return; W.audio.init(); arrow = { x: ax, t: 0 }; busy = true; W.audio.play('swing'); st.pose = { eyes: 'angry', mouth: 'grin', armF: 3, wAng: 80, weapon: false }; };
    W.$('#b-fire', ui).addEventListener('pointerdown', e => { e.preventDefault(); fire(); }); cv.addEventListener('pointerdown', fire);
    H.update = dt => {
      t += dt; phase += dt * omega();
      if (arrow) {
        arrow.t += dt; arrow.x = ax + (tx - 13 - ax) * Math.min(1, arrow.t / 260);
        if (arrow.t >= 260) {
          const d = Math.abs(tY() - ay); let pts = 0, label = 'Miss'; if (d < 3.2) { pts = 3; label = 'BULLSEYE!'; } else if (d < 7.5) { pts = 2; label = 'Great!'; } else if (d < 13) { pts = 1; label = 'Hit'; }
          shot++; score += pts; stuck.push({ dy: ay - tY(), miss: pts === 0 }); arrow = null; W.audio.play(pts ? (pts === 3 ? 'win' : 'hit') : 'wrong'); if (pts) W.Particles.burst(pts === 3 ? 'star' : 'sparkle', tx - 3, ay, pts + 2, { speed: 22, life: 450 });
          msg(`${label}${pts ? ` <b style="color:var(--green)">+${pts}</b>` : ''} · ${SHOTS - shot} arrow${SHOTS - shot === 1 ? '' : 's'} left`); hud('Arrow ' + Math.min(SHOTS, shot + 1) + '/' + SHOTS, '', 'Score ' + score); st.pose = { eyes: 'angry', mouth: 'neutral', armF: 1, weapon: false };
          if (shot >= SHOTS) { E.later(() => finish(score, MAX), 900); } else E.later(() => { busy = false; }, 250);
        }
      }
      if (!arrow && shot < SHOTS) hud('Arrow ' + (shot + 1) + '/' + SHOTS, '', 'Score ' + score);
    };
    H.drawBack = c => { c.fillStyle = '#4a3220'; c.fillRect(97, 10, 1.5, 40); c.fillStyle = '#6a4a30'; c.fillRect(97, 10, .5, 40); };
    H.drawFront = c => {
      const y = tY(); c.fillStyle = '#14101c'; c.fillRect(91.5, y - 14.5, 6, 29); c.fillStyle = '#f4f0e6'; c.fillRect(92, y - 14, 5, 28); c.fillStyle = '#d8403a'; c.fillRect(92, y - 10, 5, 20); c.fillStyle = '#f4f0e6'; c.fillRect(92, y - 6, 5, 12); c.fillStyle = '#ffd84a'; c.fillRect(92, y - 2.5, 5, 5); c.fillStyle = '#fff'; c.fillRect(92, y - 14, 1, 28); c.fillStyle = '#c9962b'; c.fillRect(92, y - .5, 5, 1);
      stuck.forEach(s => { const yy = y + s.dy; c.fillStyle = '#7a5a30'; c.fillRect(82, yy, 10, .8); c.fillStyle = '#d83a3a'; c.fillRect(81, yy - .6, 2.4, .6); c.fillRect(81, yy + .8, 2.4, .6); });
      // bow in hand
      const bx = st.x + 13, by = ay; for (let s = -1; s <= 1; s += .1) { c.fillStyle = '#7a4a20'; c.fillRect(bx + 3 * (1 - s * s), by + s * 9, 1, 1.2); } c.fillStyle = '#eee'; c.fillRect(bx, by - 9, .5, 18);
      if (arrow) { c.fillStyle = '#c8a878'; c.fillRect(arrow.x, ay, 11, .8); c.fillStyle = '#d0d8e0'; c.fillRect(arrow.x + 11, ay - .6, 2, 2); c.fillStyle = '#d83a3a'; c.fillRect(arrow.x - .5, ay - .6, 2.4, .6); c.fillRect(arrow.x - .5, ay + .8, 2.4, .6); }
      else if (shot < SHOTS) { c.fillStyle = '#c8a878'; c.fillRect(bx - 4, by, 9, .8); c.fillStyle = '#d0d8e0'; c.fillRect(bx + 5, by - .6, 2, 2); }
    };
    hud('Arrow 1/6', '', 'Score 0');
  }

  return { GAMES, open, ts: 1, get current() { return cur; } };
})();
} catch (e) { console.error("Warrior: minigames.js failed to start", e); }

/* ===================================== FILE: ui.js ===================================== */
try {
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
    const sh = UI.sheet(`<h3>✏️ Rename ${esc(G.name)}</h3><div class="sub">A new name costs <b style="color:var(--gold)">${cost} coins</b>. You have ${G.coins}.${(G.renames || 0) < 4 ? ' Each rename costs 3 more than the last.' : ''}</div>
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
} catch (e) { console.error("Warrior: ui.js failed to start", e); }

/* ===================================== FILE: layout.js ===================================== */
try {
/* Warrior — layout fixes (v3.4)
   1. Speech bubbles appear right above the Warrior's head and follow them as they walk,
      instead of stretching across the top of the screen.
   2. (CSS) The LEVEL UP banner no longer pushes the tab bar up.
   Loads after ui.js. */
(function () {
  'use strict';
  if (!window.W || !W.UI) return;
  const UI = W.UI, $ = s => document.querySelector(s);
  let hideT = 0, raf = 0;
  /* ---------- v5.5: keep bubbles off the monster (shared by every speech bubble) ---------- */
  const lastPos = new WeakMap();
  function dangerRects(cv) {
    const E = W.Enemies, e = E && E.cur; if (!e || !e.k || !cv) return [];
    const sx = cv.clientWidth / 128, sy = cv.clientHeight / 114, ox = cv.offsetLeft, oy = cv.offsetTop;
    const h = e.k.h || 10, hw = Math.max(8, h * .65) + 6, out = [];
    const box = (x0, y0, x1, y1) => out.push([ox + x0 * sx, oy + y0 * sy, ox + x1 * sx, oy + y1 * sy]);
    box(e.x - hw, e.y - h - 9, e.x + hw, e.y + 4);
    /* the space between the monster and the Warrior, where swoops, bites and sparks happen */
    const A = W.Anim; if (A && A.anc && Math.abs(A.x - e.x) < 46) { const lo = Math.min(A.x, e.x), hi = Math.max(A.x, e.x); box(lo, Math.min(e.y - h, A.anc.top + 4) - 4, hi, Math.max(e.y, A.anc.top + 10)); }
    return out;
  }
  const overlap = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  /* el: the bubble; L/T: where it wants to go; hx: the speaker's head (px). Returns [L, T]. */
  W.bubbleDodge = function (el, L, T, hx) {
    const cv = document.getElementById('screen'), R = dangerRects(cv);
    if (!R.length) { lastPos.delete(el); return [L, T]; }
    const bw = el.offsetWidth, bh = el.offsetHeight + 10, wrapW = cv.parentElement.clientWidth;
    const hit = (l, t) => R.reduce((s, r) => s + overlap([l, t, l + bw, t + bh], r), 0);
    if (!hit(L, T)) { lastPos.set(el, [L, T]); return [L, T]; }
    const prev = lastPos.get(el) || [L, T], maxL = Math.max(6, wrapW - bw - 6);
    let best = [L, T], bs = 1e12;
    for (let t = 6; t <= T + 24; t += 6) for (let l = 6; l <= maxL + 5; l += 6) {
      const ll = Math.min(l, maxL), tailOff = Math.max(0, hx - (ll + bw - 14), (ll + 14) - hx);
      const s = hit(ll, t) * 1000 + Math.abs(ll - L) + Math.abs(t - T) * 1.6 + tailOff * 2 + (Math.abs(ll - prev[0]) + Math.abs(t - prev[1])) * .6;
      if (s < bs) { bs = s; best = [ll, t]; }
    }
    lastPos.set(el, best); return best;
  };

  function place() {
    const el = $('#bubble'), cv = $('#screen'), a = W.Anim && W.Anim.anc;
    if (!el || el.classList.contains('hidden')) { raf = 0; return; }
    raf = requestAnimationFrame(place);
    if (!cv || !cv.clientWidth) return;
    const wrapW = cv.parentElement.clientWidth, sx = cv.clientWidth / 128, sy = cv.clientHeight / 114;
    const bw = el.offsetWidth, bh = el.offsetHeight;
    const headX = cv.offsetLeft + (a ? a.headX : 64) * sx, headTop = cv.offsetTop + (a ? a.top : 70) * sy;
    let left = Math.max(6, Math.min(wrapW - bw - 6, headX - bw / 2));
    let top = Math.max(6, headTop - bh - 10);
    [left, top] = W.bubbleDodge(el, left, top, headX);
    el.style.left = Math.round(left) + 'px'; el.style.top = Math.round(top) + 'px';
    el.style.setProperty('--tail', Math.round(Math.max(10, Math.min(bw - 22, headX - left - 6))) + 'px');
  }
  UI.say = function (txt, ms = 4200) {
    const el = $('#bubble'); if (!el) return;
    el.textContent = txt; el.classList.remove('hidden');
    el.style.transition = 'none'; place(); void el.offsetWidth; el.style.transition = '';
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    if (!raf) raf = requestAnimationFrame(place);
    clearTimeout(hideT); hideT = setTimeout(() => el.classList.add('hidden'), ms);
  };
})();
} catch (e) { console.error("Warrior: layout.js failed to start", e); }
