# ⚔️ Warrior

A Tamagotchi-style pocket pet for iPhone with a retro video-game look. A tiny warrior hatches the first time you open the app, and from then on it's up to you to raise them. Everything is hand-drawn pixel art and synthesized 8-bit sound made in code: no image or audio files, and it works offline.

Current version: **v4.5**

---

## Features

### Raising your Warrior
- **Hatching:** pick boy or girl, race, skin tone, weapon and instrument, then tap the egg to hatch them. Every Warrior gets unique DNA (hair, armor, markings, rare traits) and a name you choose.
- **Care:** Feed, Drink, Clean, Play, Train, Sleep, Heal and Pet. The six meters (Belly, Water, Fun, Energy, Clean, Health) drop over time. **Tap a meter** to see its exact number for 2 seconds.
- **Your real day:** report good or bad news and your Warrior reacts in a random, surprising way (growth, injuries, scars, skills, mood swings).
- **Growing up:** they age one day every 24 hours, their personality shifts, and at **day 10** they find a **life path** (Brawler, Sage, Guardian and more) and count as grown.
- **They talk:** speech bubbles appear right over their head, based on mood, personality, life path and weather.
- **Bedtime:** they sleep in a little tent with Z's floating out. Auto bedtime (10 pm–7 am) is optional.
- **No game over:** Warriors never die. At zero health they're knocked out until you Heal them.

### World
- **26 scenes,** all reacting to weather and time of day: Kingdom Meadow, Whispering Forest, Sunstone Dunes, Seaside Cove, Frostpeak Tundra, Ember Peak and others, plus Market Village, Maplewood Lake, Crystal Grotto, Mushroom Grove, Pirate Cove, Blossom Temple, Ancient Ruins, Wizard's Tower, Candy Kingdom, Dragon's Hoard, Clockwork Town, Red Rock Canyon and Sunflower Valley.
- **Live weather** from your location (or a city search), refreshed every minute: rain, snow, storms, fog, heat, cold, day and night. There's also a weather preview mode just for fun.

### Wandering monsters (18 kinds)
- They show up on the home screen at **truly random times** (exponential timing), and every monster appears once before any repeats.
- **How often:** Never, Rarely, Sometimes, Often or Constantly.
- **Which monsters:**
  - *Age-appropriate* (default): young Warriors only meet little monsters; grown-up monsters wait until day 10.
  - *All monsters, any age:* anything can appear, and young Warriors usually hide from the big ones.
- **Little monsters:** Evil Rat, Vampire Bat, Angry Slime, Giant Spider, Snappy Crab, Shroomling, Will-o'-Wisp, Sneaky Goblin, Spooky Ghost, Mischief Imp.
- **Grown-up monsters:** Rattly Skeleton, Hungry Mimic, Baby Dragon, Floating Eyeball, Yeti Cub, Fire Bird, Ice Wolf, Electric Snake.
- Some only appear in the right place or weather: crabs at the beach or cove, Yeti Cubs in the cold, wisps at night, dusk or fog, Fire Birds never in rain or snow, Ice Wolves never in heat waves.
- Brave Warriors fight; timid ones hide and the monster makes mischief. **Tap a monster to bonk it.** Wins pay coins and XP, and there are monster badges to earn.
- **Monsters hurt.** Every monster has a power level, from 1 (rats, bats, slimes) to 9 (Baby Dragon). Each hit takes Health equal to the monster's power, reduced by your Warrior's defense (Strength, Courage, level, age, life path and shield, up to 75%), and always at least 1. Sick, injured or exhausted Warriors take extra damage. Hiding still costs one smaller parting hit. Heavy hits can injure, and Health at 0 means knocked out (Heal revives them).

### Music (12 instruments)
Harp, Ocarina, Guitar, Horn, Flute, Fiddle, Drum, Bells, Lute, Pan Pipes, Accordion and Xylophone. Your Warrior makes up songs as they wander, and the songs improve with age. Below 20 energy they play short, sleepy songs and yawn halfway through; at 12 or below they're too tired to play. You can change how often they play and switch instruments for free.

### Extras
- **Mini-games** under Play: they earn coins and boost stats.
- **About 100 badges,** including secret ones.
- **Coins:** earned from games, monsters, training, good news and daily check-ins. Spent on food, drinks and renaming.
- **Journal:** everything that happens, by day, newest first.
- **Customization:**
  - 8 color themes: Classic Arcade, Deep Ocean, Enchanted Forest, Dragon Ember, Rose Quartz, Mint Crystal, Midnight and Stone Slate. The screen transitions always use your theme's colors.
  - 11 screen transitions, or Random, or Instant.
  - Device frame colors and scenery choice.
- **Backup:** save a file or a copy-paste code from Settings.

---

## Installing on iPhone
1. Upload the whole folder to a GitHub repository.
2. In the repo, go to **Settings → Pages**, set the source to the `main` branch and the root folder, then save.
3. Open the Pages link in **Safari** on your iPhone.
4. Tap **Share → Add to Home Screen**.

The app runs full-screen and stays in portrait mode. After the first load it works offline.

## Updating
- Upload the changed files to GitHub, replacing the old ones.
- The service worker (`sw.js`) always fetches the newest files when you're online, so just close and reopen the app once or twice to get the update.

---

## Files

| File | What it does |
|---|---|
| `index.html` | Page layout and script order |
| `manifest.webmanifest` | Home-screen app settings |
| `sw.js` | Offline support and auto-update |
| `css/style.css` | Base look (the Classic theme) |
| `js/util.js` | Shared helpers |
| `js/data.js` | Races, foods, events, dialogue |
| `js/audio.js` | 8-bit sound effects |
| `js/sprite.js` | Drawing the Warrior |
| `js/scene.js`, `js/scene2.js`, `js/scene3.js`, `js/scene4.js`, `js/scene5.js` | Scenery, weather effects, the sleeping tent |
| `js/game.js` | Save data, stats, aging, badges, weather |
| `js/anim.js` | Warrior behavior and animation |
| `js/bard.js`, `js/instruments2.js`, `js/sleepy.js` | Music, instruments, sleepy songs, tap-a-meter |
| `js/enemies.js`, `js/enemies2.js`, `js/enemies3.js`, `js/enemyages.js` | Wandering monsters, random timing, age rules |
| `js/minigames.js`, `js/games2.js` | Mini-games |
| `js/ui.js`, `js/layout.js` | Screens, menus, settings, speech bubbles |
| `js/energyfix.js` | Sleep and energy while you're away |
| `js/journal.js` | Journal |
| `js/statbox.js` | The "Last update" box |
| `js/fixes.js` | Weather every minute, sound recovery, journal order |
| `js/coins2.js` | Pixel coins in place of the coin emoji |
| `js/theme.js` | Color themes, including themed transitions |
| `js/help.js` | How to Play and help text |
| `js/damage.js` | Monster damage based on monster power and Warrior defense |

### Script order in `index.html`
The add-on files must load after the core files, in this order. Put them right before `</body>`:

```html
<script src="js/sleepy.js"></script>
<script src="js/scene4.js"></script>
<script src="js/enemies2.js"></script>
<script src="js/fixes.js"></script>
<script src="js/scene5.js"></script>
<script src="js/enemies3.js"></script>
<script src="js/instruments2.js"></script>
<script src="js/coins2.js"></script>
<script src="js/enemyages.js"></script>
<script src="js/theme.js"></script>
<script src="js/help.js"></script>
<script src="js/damage.js"></script>
```

---

## Changelog (recent)
- **v4.5:** Fixed the screen turning white after a monster hit; safety checks so the screen can never get stuck.
- **v4.4:** Monsters deal damage based on their power and your Warrior's defense; floating damage numbers.
- **v4.3:** Color themes with matching transitions; accurate How to Play, monster settings text and README.
- **v4.2:** "Which monsters" setting (age-appropriate or all); little vs. grown-up monsters.
- **v4.1:** Truly random monster timing and fair shuffle; Fire Bird, Ice Wolf, Electric Snake; 5 scenes; 4 instruments; pixel coins everywhere.
- **v4.0:** Weather every minute; sound fix; journal newest-first; 4 scenes; 6 monsters.
- **v3.x:** Sleeping tent, sleepy songs, tap-a-meter, speech bubbles over the head, wandering monsters, 4 scenes, music system.
