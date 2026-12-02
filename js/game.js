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
    const coins = Math.round(ratio * 4 + (perfect ? 2 : 0)); if (coins) { G.coins += coins; out.push({ k: 'coins', v: coins }); }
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
