WARRIOR - UPDATE
Simpler icon | energy/sleep fix | 8 new mini-games | day-by-day journal

FILES IN THIS BUNDLE
  index.html                   (top level, replace the old one)
  icons/icon-192.png           (replace)
  icons/icon-512.png           (replace)
  icons/apple-touch-icon.png   (replace)
  js/energyfix.js              (NEW, put it in your js folder)
  js/games2.js                 (NEW, put it in your js folder)
  js/journal.js                (NEW, put it in your js folder)

index.html also loads js/statbox.js from the previous update. Keep that file in your js folder.

HOW TO UPDATE
1. Open your warrior repository on GitHub.
2. Add file > Upload files. Drag in index.html and the icons folder. Commit.
3. Open the js folder > Add file > Upload files. Drag in energyfix.js, games2.js and journal.js. Commit.
4. Wait about a minute, fully close Warrior (swipe it away), then open it again.
   Do this twice if you still see the old version. Your Warrior and progress carry over.

WHAT CHANGED
- Energy: if iPhone closed the app overnight, the time you were away used to be thrown away, so a Warrior who
  slept all night still woke up at 1. Time away is now replayed (including sleep), and sleeping refills about
  19 energy per hour. If your Warrior is stuck at very low energy in the daytime when you first open the update,
  they get one free rest (energy 80), once.
- Games: Castle Stack, Boulder Dodge, Tug of War, Tightrope, Merchant Math, Dungeon Tic-Tac-Toe,
  Higher or Lower and Potion Pour. They show in Play with best scores, rewards and new badges.
- Journal: pick any Warrior day (day strip, jump to a day number, calendar date, previous/next, or the All Days
  list). Each day shows what happened, filters, and the Warrior's stats from now on at the end of each day.
  The journal now keeps up to 3000 entries (it used to keep 400), so days before this update may be missing.

HOME SCREEN ICON
iPhone only reads the app icon when the app is added to the Home Screen. To see the new icon there, export a
backup (Settings > Backup), remove Warrior, add it again from Safari, then import the backup.
