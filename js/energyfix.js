/* Warrior — Energy / sleep fix
   Problem: when iPhone reloads the app (common overnight), the startup code reset the "last seen" clock to NOW
   before working out how long you were away, so the whole night was discarded and Energy never recovered.
   Fixes here:
   1. Remember the real last-seen time across a relaunch and replay the time away.
   2. Replay the time away in 15-minute slices, honoring sleep (manual or bedtime) and refilling Energy.
   3. Sleeping restores Energy a bit faster (about 19 per hour) so a full night always tops it up.
   4. Wake-up rules: a sleeping Warrior wakes up rested, not half-charged.
   5. Journal notes for bedtime / wake-up / "slept while you were away".
   Loads after ui.js. Needs no DOM. */
(function () {
  'use strict';
  if (!window.W || !W.Game) return;
  var Game = W.Game, BASE = ['hunger', 'thirst', 'fun', 'energy', 'hygiene'];
  var clamp = W.clamp || function (v, a, b) { return Math.max(a == null ? 0 : a, Math.min(b == null ? 100 : b, v)); };

  /* ---------- 1. remember the real last-seen time across a relaunch ---------- */
  var savedLast = null, restored = false;
  var origLoad = Game.load;
  Game.load = function () {
    var r = origLoad.apply(this, arguments), G = W.G;
    restored = false; savedLast = null;
    if (G && G.stage === 'alive' && !G.needsName && typeof G.lastTick === 'number') savedLast = G.lastTick;
    return r;
  };
  var origTick = Game.tick;
  Game.tick = function (now) {
    var G = W.G;
    if (!restored && G && G.stage === 'alive' && !G.needsName) {
      restored = true;
      /* the app has just started and already stamped lastTick = now; put the real value back so the time away is counted */
      if (savedLast && now - savedLast > 120000 && savedLast < G.lastTick && now - G.lastTick < 20000) G.lastTick = savedLast;
      var res = origTick.apply(this, arguments);
      oneTimeRescue(now);
      return res;
    }
    return origTick.apply(this, arguments);
  };

  /* ---------- 3. sleeping refills Energy a little faster ---------- */
  var origAdvance = Game.advance;
  Game.advance = function (dt) {
    var G = W.G, asleep = !!(G && G.sleeping && !G.ko);
    var r = origAdvance.apply(this, arguments);
    if (asleep && !G.ko) G.stats.energy = clamp(G.stats.energy + 4 * dt / 3600);
    return r;
  };

  /* ---------- 4. bedtime / wake-up rules ---------- */
  var isNight = function (hr) { return hr >= 22 || hr < 7; };
  Game.autoSleepCheck = function () {
    var G = W.G; if (!G || G.ko) return;
    var hr = new Date().getHours(), night = isNight(hr), bed = G.settings && G.settings.bedtime !== false, E = G.stats.energy;
    if (bed && !G.sleeping && night && E < 70 && !G.manualWake) this.sleep(true);
    if (G.sleeping) {
      var auto = !!G.autoSleep && bed;
      if (auto) { if (!night && E >= 60) this.wake(true); }          /* bedtime sleep: up in the morning once rested */
      else if (E >= 99.9) this.wake(true);                            /* nap: up when fully charged */
    }
    if (!night) G.manualWake = false;
  };

  /* ---------- 2. replay the time away, slice by slice ---------- */
  Game.catchUp = function (now, dt) {
    var G = W.G, S = G.stats, self = this, before = {};
    BASE.concat(['health']).forEach(function (k) { before[k] = S[k]; });
    if (dt > 900) G.pending.push({ type: 'away', mins: Math.round(dt / 60) });
    if (G.ko && before.health <= 0) return;                         /* knocked out when you left: stays knocked out */
    var STEP = 900, span = Math.min(dt, 48 * 3600), t = now - span * 1000;
    var bed = !(G.settings && G.settings.bedtime === false);
    var sleeping = !!G.sleeping, auto = !!G.autoSleep && bed, awakeLeft = 10 * 3600, sleptSec = 0, e0 = S.energy;
    while (t < now - 500) {
      var sec = Math.min(STEP, (now - t) / 1000), hr = new Date(t).getHours(), night = isNight(hr);
      if (!sleeping && bed && night && S.energy < 70) { sleeping = true; auto = true; }
      if (sleeping) { if (auto) { if (!night && S.energy >= 60) sleeping = false; } else if (S.energy >= 99.9) sleeping = false; }
      G.ko = false; G.sleeping = sleeping;
      if (sleeping) { self.advance(sec, true); sleptSec += sec; }
      else if (awakeLeft > 0) { self.advance(Math.min(sec, awakeLeft), true); awakeLeft -= sec; }
      if (S.health < 12) S.health = 12;                          /* never reaches 0 while you are away (so no knock-out notes) */
      t += sec * 1000;
    }
    G.sleeping = sleeping; G.autoSleep = sleeping ? auto : false;
    if (G.ko) { G.ko = false; S.health = Math.max(S.health, 25); }
    BASE.forEach(function (k) { S[k] = Math.max(S[k], Math.min(before[k], 12)); });   /* gentle: never drained to nothing while away */
    S.health = Math.max(S.health, Math.min(before.health, 40));
    if (sleptSec >= 1800) {
      var hrs = Math.round(sleptSec / 360) / 10, from = Math.round(e0), to = Math.round(S.energy);
      G.lastSleepReport = { at: now, hours: hrs, from: from, to: to };
      self.log('care', '😴 ' + G.name + ' slept about ' + hrs + ' h while you were away. Energy ' + from + ' → ' + to + '.');
      setTimeout(function () { try { W.bus.emit('toast', '😴 Slept ' + hrs + ' h · Energy ' + from + ' → ' + to); } catch (e) { } }, 2200);
    }
  };

  /* ---------- 5. journal notes when bedtime starts / ends ---------- */
  var origSleep = Game.sleep, origWake = Game.wake;
  Game.sleep = function (auto) {
    var G = W.G, was = !!(G && G.sleeping), r = origSleep.apply(this, arguments);
    if (G && !was && G.sleeping && !G.autoSleep && !G.ko && G.settings && G.settings.bedtime !== false && isNight(new Date().getHours())) G.autoSleep = true;   /* put to bed at night = sleeps through to morning */
    if (G && !was && G.sleeping) this.log('care', '🌙 ' + G.name + ' ' + (auto ? 'went to bed' : 'lay down for a nap') + ' (energy ' + Math.round(G.stats.energy) + ').');
    return r;
  };
  Game.wake = function (auto) {
    var G = W.G, was = !!(G && G.sleeping), r = origWake.apply(this, arguments);
    if (G && was && !G.sleeping) this.log('care', '☀️ ' + G.name + ' woke up' + (auto ? ' rested' : '') + ' (energy ' + Math.round(G.stats.energy) + ').');
    return r;
  };

  /* ---------- one-time rescue for a Warrior stuck at very low energy because of the old bug ---------- */
  function oneTimeRescue(now) {
    var G = W.G; if (!G) return; G.fixes = G.fixes || {};
    if (G.fixes.energyV4) return; G.fixes.energyV4 = true;
    var hr = new Date(now).getHours();
    if (G.stats.energy < 25 && !G.sleeping && !isNight(hr)) {
      G.stats.energy = 80;
      Game.log('care', '⚡ ' + G.name + ' got a proper rest after the update (energy restored).');
      setTimeout(function () { try { W.bus.emit('toast', '⚡ Energy restored after the update'); } catch (e) { } }, 2600);
    }
  }
})();
