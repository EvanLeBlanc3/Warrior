/* Warrior — up-to-date help text (v4.7)
   1. How to Play: matches everything the game does now. Counts (scenes, monsters, mini-games, instruments,
      badges, themes, accidents) are read live from the game, so they stay correct after future updates.
   2. Settings > Wandering Monsters: accurate description. Loads last. */
(function () {
  'use strict';
  if (!window.W || !W.UI) return;
  const UI = W.UI, esc = W.esc || (s => String(s));
  const count = {
    scenes: () => (W.LANDSCAPES || []).length,
    monsters: () => Object.keys(W.ENEMY_KINDS || {}).length,
    games: () => Object.keys((W.MG && W.MG.GAMES) || {}).length,
    instruments: () => (W.INSTRUMENTS || []).length,
    badges: () => (W.BADGES || []).length,
    themes: () => (W.THEMES || []).length,
    transitions: () => (W.TRANSITIONS || []).length,
    ailments: () => Object.keys(W.AILMENTS || {}).length
  };
  const grownDay = 10;

  UI.howTo = function () {
    const G = W.G || {}, nm = esc(G.name || 'your Warrior');
    const sec = (icon, title, body) => `<p>${icon} <b>${title}</b> ${body}</p>`;
    UI.sheet(`<h3>❓ How to play</h3><div class="sub">Raise ${nm} from a tiny egg to a legend.</div>
      <div class="card">
        ${sec('🍖', 'Take care of them.', 'Feed, Drink, Clean, Play, Train and Sleep keep the six meters up (Belly, Water, Fun, Energy, Clean, Health). Hungry, dirty or bored Warriors get sad, sick or grumpy. <b>Tap any meter</b> to see its exact number for 2 seconds.')}
        ${sec('⭐☠️', 'Share your real day.', 'Report good or bad news. Your Warrior reacts in a new, surprising way every time: growth, injuries, scars, new skills and mood swings.')}
        ${sec('🌅', 'They grow up.', `Every 24 hours they age a day and their personality shifts. At <b>day ${grownDay}</b> they find a <b>life path</b> (Brawler, Sage, Guardian…) and are considered grown.`)}
        ${sec('💬', 'They talk.', 'Speech bubbles pop up right over their head. What they say depends on their mood, personality, life path and the weather.')}
        ${sec('👋', 'Visitors stop by.', 'Villagers and warriors of every race wander past and hang out for a few seconds. They chat, joke, shake hands, high-five, dance, play music together, trade gifts, spar or bow, then go on their way. Everyone looks different. Set how often in Settings > Visitors.')}
        ${sec('🤕', `${count.ailments()} kinds of little accidents.`, 'Stubbed toes, poison ivy, bug bites, bee stings, splinters, sniffles and more. Each one takes some Health, changes how they look and move (limping, scratching, sneezing, wobbling…) and slowly drains Health until you tap <b>Heal</b>.')}
        ${sec('🌦️', 'Real weather.', 'Set your location in Settings and the scene matches your sky, updated every minute. They shiver in the cold, sweat in the heat and play in snow and rain.')}
        ${sec('🏞️', `${count.scenes()} places to live.`, 'Tap the mountain button on the device to pick the scenery and the device frame color. Outdoor places react to weather and time of day. Indoors (the Starship and the Haunted Manor) and on the Moon there\'s no rain or snow, but day and night still change.')}
        ${sec('😴', 'Bedtime.', 'Tap Sleep and they crawl into a little tent with Z\'s floating out. With Auto bedtime on, they also turn in at night (10 pm–7 am) when tired.')}
        ${sec('👹', `${count.monsters()} wandering monsters.`, `They sneak onto the home screen at random times. Brave Warriors fight; timid ones hide and the monster makes mischief. <b>Monsters hurt:</b> bigger ones hit harder, and Strength, Courage, level and age protect your Warrior. <b>Tap a monster to bonk it</b> and help! Wins pay coins. In Settings you choose how often they come and whether tough monsters wait until day ${grownDay}.`)}
        ${sec('🎵', `${count.instruments()} instruments.`, 'Your Warrior makes up songs while wandering. Squeaky at first, masterpieces by old age. Under 20 energy they play short sleepy songs and yawn halfway through; at 12 or below they\'re too tired to play. Switch instruments for free in Settings.')}
        ${sec('🎮', `${count.games()} mini-games.`, 'Under Play, including Star Catcher, Fishing Pond, Goblin Whack, Archery Range, Rune Echo and Lava Leap. They earn coins and boost stats, and remember your best scores.')}
        ${sec('🪙', 'Coins.', 'Earn them from games, monsters, training, good news, visitor gifts and daily check-ins. Spend them on food, drinks and renaming (tap the name at the top).')}
        ${sec('🏅', `${count.badges()} badges.`, 'Across Care, Growth, Heart, Games, World and Style, plus secret ones. Bronze, silver and gold badges pay out coins.')}
        ${sec('📖', 'Journal.', 'Everything that happens is saved by day, newest at the top.')}
        ${sec('🎨', 'Make it yours.', `${count.themes()} color themes and ${count.transitions()} screen transitions in Settings. The transitions always match your theme.`)}
        ${sec('⌄', 'Closing pop-ups.', 'Tap the round arrow button at the top of any pop-up to close it.')}
        ${sec('👆', 'Little things.', 'Tap your Warrior to poke them. Tap the flame light on the device to see what they need.')}
        ${sec('💾', 'Back up.', 'Settings > Backup saves a file or code so you never lose them.')}
        ${sec('🛟', 'No game over.', 'Warriors never die. If health hits zero they get knocked out. Use Heal to revive them.')}
      </div><button class="btn gold block" id="ht-ok">Got it</button>`);
    const b = document.getElementById('ht-ok'); if (b) b.onclick = () => UI.closeSheet();
  };

  /* ---------- Wandering Monsters description ---------- */
  function fixMonsterText() {
    const sel = document.getElementById('e-freq'); if (!sel) return;
    const d = sel.nextElementSibling; if (!d || !d.classList.contains('muted') || d.dataset.fixed) return;
    const G = W.G || {}, nm = esc(G.name || 'Your Warrior'), beaten = (G.totals && G.totals.monsters) || 0;
    d.dataset.fixed = '1';
    d.innerHTML = `${count.monsters()} kinds of monsters wander onto the home screen at random times. Each one shows up before any repeat. ` +
      `Some only appear in the right place or weather (crabs at the beach, Yeti Cubs in the cold, wisps at night). ` +
      `${nm} fights them or hides depending on how brave they are. <b>Tap a monster to bonk it!</b> Beating one pays coins and XP. ` +
      `Monsters only come while you're on the home screen and ${nm} is awake. <b>${beaten}</b> beaten so far.`;
  }
  const host = document.getElementById('v-settings');
  if (host && window.MutationObserver) new MutationObserver(fixMonsterText).observe(host, { childList: true, subtree: true });
  fixMonsterText();
})();
