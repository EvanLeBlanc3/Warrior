# ⚔️ Warrior

A Tamagotchi-style pocket pet for iPhone with a retro video-game look. A tiny warrior hatches the first time you open the app, and from then on it's up to you to raise them. Everything is pixel art and 8-bit sound made in code. There are no image or audio files, and it works offline.

Current version: **v5.9**

---

## Features

### Raising your Warrior
- **Loading screen:** a wobbling egg in a little nest. It's a different egg every time you open the app (speckled, green, robotic, elven, dwarven, dragon, starry, ice or shadow).
- **Hatching:** pick boy or girl, race, skin tone, weapon and instrument, then tap the egg until it hatches. Every Warrior gets unique DNA (hair, armor, markings, rare traits) and a name you choose.
- **Care:** Feed, Drink, Clean, Play, Train, Sleep, Heal and Pet.
  - The six meters (Belly, Water, Fun, Energy, Clean, Health) drop over time.
  - **Tap a meter** to see its exact number for 2 seconds.
  - Food costs 3–13 coins and drinks cost 2–13.
- **Your real day:** report good or bad news, and your Warrior reacts in a random, surprising way.
- **Growing up:** they age one day every 24 hours, and their personality shifts. At **day 10** they find a **life path**.
- **They talk:** speech bubbles appear over their head. Only one bubble is on screen at a time, and bubbles move out of the way so they never cover a monster fight.
- **Bedtime:** they sleep in a little tent. Auto bedtime (10 pm–7 am) is optional.
- **No game over:** Warriors never die. At zero health they're knocked out until you Heal them.

### 🤝 Companions
- **Settings → Companion** (just above Backup).
- **Share your Warrior's DNA:** send a file (Messages, AirDrop, Mail, Files), copy a code, send the code as a message, or show a **QR code** on screen.
- **Import a friend's Warrior:** scan their QR code with the camera, import their file, or paste their code. A full backup code works too.
- One companion at a time. A **switch** turns them on or off (off keeps everything). **Delete** removes them.
- A collapsible **stats panel** shows their name, race, age, level, rarity, weapon, instrument, life path, personality, looks and all 12 stats.
- Companions are a **snapshot**: they keep the age, stats and looks they had when shared, and never need care.
- On the home screen they:
  - wander beside your Warrior and **crawl into the tent** at bedtime;
  - **fight monsters** with the weapon they were born with (young ones may hide from grown-up monsters);
  - play songs on **their own instrument**, but your Warrior's music always comes first;
  - chat with your Warrior (50+ conversations that change with who is older or younger);
  - **notice how your Warrior is doing** (sleepy, hungry, thirsty, dirty, bored, sad, sick, hurt, very happy, very strong) and act on it;
  - react when you feed, water, wash, train, heal or pet your Warrior, sometimes to the exact food or drink.
- Visitors talk to the companion, to your Warrior, or to both (35+ group conversations).
- Companions **sit out every mini-game**.
- Nobody stays standing right in front of anyone: if the companion or a visitor stops on top of someone, they step aside.

### Little accidents (14 kinds)
About once every 25 minutes on the home screen, your Warrior has a mishap: stubbed toe, twisted ankle, scraped knee, jellyfish sting, poison ivy, bug bite, bee sting, sunburn, cactus prickles, splinter, burnt fingers, bonked head, tummy ache or sniffles. Each one changes how they look and move, and drains Health until you tap **Heal**.

### Visitors
- Villagers (bakers, farmers, bards, healers, kids…) and warriors of every race wander by. Everyone looks different.
- They chat, tell jokes, riddles and ghost stories, share snacks, play catch, rock-paper-scissors and music, dance, race, arm wrestle, swap gifts, spar and more. What they say depends on your Warrior's age, the weather and the time of day.
- If a monster shows up during a visit, they stay and help fight.
- **Settings → Visitors:** how often (Never to Constantly) and how long (Short to Extra long), plus "Invite someone now."

### World: 31 scenes
- Kingdom Meadow, Whispering Forest, Sunstone Dunes, Seaside Cove, Frostpeak Tundra, Ember Peak
- Cherry Blossom Shrine, Mystic Swamp, Jungle Temple, Harvest Farm, Haunted Hollow, Sky Isles, Champion's Arena
- Market Village, Maplewood Lake, Crystal Grotto, Mushroom Grove
- Pirate Cove, Blossom Temple, Ancient Ruins, Wizard's Tower
- Candy Kingdom, Dragon's Hoard, Clockwork Town, Red Rock Canyon, Sunflower Valley
- Castaway Island, Moon Base, Alien World, Starship Bridge, Haunted Manor
- Outdoor scenes react to **live weather** from your location (refreshed every minute) and the time of day. The Moon, the Starship and the Manor have no rain or snow.

### Wandering monsters (18 kinds)
- They arrive at random times. Set how often (Never to Constantly) and whether only little monsters appear until day 10.
- Monsters hurt (power 1–9), and your Warrior's defense blocks up to 75% of each hit. **Tap a monster to bonk it.**
- Your Warrior always fights with their chosen weapon. A hit indicator shows each blow.

### Music (12 instruments)
- Harp, Ocarina, Guitar, Horn, Flute, Fiddle, Drum, Bells, Lute, Pan Pipes, Accordion and Xylophone.
- Your Warrior makes up songs that improve with age. Below 20 energy they play sleepy songs and yawn; at 12 or below they're too tired to play.

### Mini-games (29)
Under **Play**. Each earns coins and stat boosts, and remembers your best score. The 4 newest:

| Game | How to play | Max |
|---|---|---|
| 🎼 Bard Beat | Notes slide down three strings. Tap each one as it hits the line. Perfect timing scores more. | 30 |
| ⛏️ Treasure Dig | Find 4 buried chests with 12 shovels. Each hole shows how many chests are touching it. Watch out for moles. | 15 |
| 🛡️ Shield Wall | Raise your shield left, right or up to block arrows, fireballs and rocks. 3 hearts. | 30 |
| 🟢 Slime Sling | Pull back a slingshot and knock 4 goblins off their crate towers. | 15 |

### Extras
- **Badges:** 169 to collect, some secret.
- **Journal:** a day-by-day index, newest first. It records Good, Bad, Growth, Level, Badges and Events (not routine care).
- **Customization:** 8 color themes, 11 screen transitions, device frame colors.
- **Backup:** save a file or code from Settings.

---

## Installing on iPhone
1. Upload the whole folder to a GitHub repository (keep your `icons` folder).
2. In the repo, go to **Settings → Pages**, set the source to the `main` branch and the root folder, then save.
3. Open the Pages link in **Safari** on your iPhone.
4. Tap **Share → Add to Home Screen**.

## Updating
Upload the changed files to GitHub, then close and reopen the app once or twice. `sw.js` fetches the newest files when you're online.

---

## Files

| File | What it does |
|---|---|
| `index.html` | Page layout, the loading egg, script order |
| `manifest.webmanifest` | Home-screen app settings |
| `sw.js` | Offline support and auto-update |
| `css/style.css` | Base look (Classic theme) |
| `icons/` | Home-screen icons |
| `js/1-core.js` … `js/8-games.js` | All the game code (see `js/README.md`) |

### Script order in `index.html`
The 8 files must load in this order:

```html
<script src="js/1-core.js"></script>
<script src="js/2-care.js"></script>
<script src="js/3-world.js"></script>
<script src="js/4-looks.js"></script>
<script src="js/5-life.js"></script>
<script src="js/6-polish.js"></script>
<script src="js/7-companion.js"></script>
<script src="js/8-games.js"></script>
```

---

## Changelog (recent)
- **v5.9:** The 47 script files are combined into 8. No change to how the app works.
- **v5.8:** 4 new mini-games (Bard Beat, Treasure Dig, Shield Wall, Slime Sling). Care entries and the Care filter removed from the journal.
- **v5.7:** Companions react to your Warrior's stats and to care. Nobody stays standing in front of anyone.
- **v5.6:** New loading screen: a round, wobbling egg in a nest, different every time.
- **v5.5:** Scenery fixes (Castaway Island shark, Seaside Cove boat, Harvest Farm barn roof, Haunted Hollow roof). Speech bubbles avoid monster fights. More conversations. Food and drinks cost about 60% more.
- **v5.4:** Companions, with sharing by file, code or QR code. Fixed an invisible monster.
- **v5.3:** No ground shadows; tougher monsters.
- **v5.2:** Hit indicator.
- **v5.1:** More visitor conversations, life stages, spooky talk.
- **v5.0:** Mini-games pause the home screen; slime messes look like goo.
- **v4.7:** 5 scenes, 6 mini-games, 14 little accidents, visitors, 35 badges.
