# Warrior code files

The game's code is split into 8 files. They **must load in number order** (1 to 8), because later files build on and adjust earlier ones.

Each file is made of the original smaller files, joined in their original order. Every section starts with a marker like this, so you can search for it:

```
/* ===== FILE: visitors.js ===== */
```

Each section is walled off: if one ever has an error, the rest of the file keeps running. (Five sections of `1-core.js` — util, data, sprite, scene and game — share names with later code, so they aren't walled off.)

| File | What's inside | Sections |
|---|---|---|
| `1-core.js` | The original app: helpers, game data, sound, drawing the Warrior, the first 13 scenes, game rules, behavior, music, monsters, the first 11 mini-games, all the screens, speech bubble placement | util, data, audio, sprite, scene, scene2, scene3, game, anim, bard, enemies, minigames, ui, layout |
| `2-care.js` | Sleep while away, 8 more mini-games, the day-by-day journal, the stat box, sleepy songs and tap-a-meter | energyfix, games2, journal, statbox, sleepy |
| `3-world.js` | More scenes, more monsters, weather refresh and sound fixes, more instruments, pixel coins, monster age rules | scene4, enemies2, fixes, scene5, enemies3, instruments2, coins2, enemyages |
| `4-looks.js` | Color themes, monster damage, weapon art and base prices, Castaway Island and space scenes, 6 more mini-games | theme, damage, weapons2, scene6, games3 |
| `5-life.js` | Little accidents, visitors, extra badges, How to Play | ailments, visitors, extras, help |
| `6-polish.js` | Button feel, quiet mini-games, extra chatter, hit indicator | buttons, quiet, chatter, hitfx |
| `7-companion.js` | QR codes, companion and visitor conversations, the companion, current prices, stat reactions and personal space | qr, talk, companion, prices, together |
| `8-games.js` | The 4 newest mini-games and the journal cleanup | games4, journal2 |

## Where to look for…

| To change… | Look in |
|---|---|
| A scene | `1-core.js` (scene, scene2, scene3), `3-world.js` (scene4, scene5), `4-looks.js` (scene6) |
| A monster | `1-core.js` (enemies), `3-world.js` (enemies2, enemies3, enemyages), `4-looks.js` (damage) |
| A mini-game | `1-core.js` (minigames), `2-care.js` (games2), `4-looks.js` (games3), `8-games.js` (games4) |
| Food or drink prices | `7-companion.js` (prices), on top of `4-looks.js` (weapons2) |
| What visitors say | `5-life.js` (visitors) |
| What the companion says | `7-companion.js` (talk, together) |
| Badges | `1-core.js` (game), `5-life.js` (extras) and each feature's own section |

If you add a new file later, add it to `index.html` **after** `8-games.js` and to the `FILES` list in `sw.js`, so offline mode caches it.
