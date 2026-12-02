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
