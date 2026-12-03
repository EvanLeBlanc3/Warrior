/* Warrior — more things to say (v5.1)
   Hundreds of new lines for the Warrior: at random, about the weather, and in monster fights.
   What they say grows up with them: wide-eyed curiosity as a hatchling, excited kid chatter, moody teen lines,
   steady adult lines, and wise (and slightly grumpy) elder lines.
   At night, in fog and storms, or in spooky places, some lines get creepy.
   Loads after anim.js, enemies.js and visitors.js. */
(function () {
  'use strict';
  if (!window.W || !W.Anim) return;
  const A = W.Anim, pick = a => a[Math.floor(Math.random() * a.length)];
  const stageOf = W.lifeStage || (G => { const a = (G && G.age) || 0; return a < 4 ? 'baby' : a < 12 ? 'kid' : a < 25 ? 'teen' : a < 60 ? 'adult' : 'elder'; });
  const fill = (s, G) => s.replace(/\{me\}/g, G.name || 'me');

  /* ---------- random thoughts, by life stage ---------- */
  const RANDOM = {
    baby: ["Everything is so new!", "What's that? And that? And THAT?", "I just learned how to jump. Watch!", "Is the world always this big?", "I found a shiny pebble. It's mine now.", "I'm small, but I'm fast!", "Hi, bird! Want to be friends?", "One day I'll be a real hero.", "My legs are still figuring things out.", "Can I hold the sword yet? Please?", "I'm not tired. I'm just resting my eyes.", "Everything smells like adventure."],
    kid: ["When I grow up I'm gonna fight a dragon. A big one!", "I bet I could jump over that rock. Watch! …Okay, don't watch.", "Do clouds taste like cotton candy?", "I'm practicing my battle cry. HYAAAAA!", "Is it snack time yet? It feels like snack time.", "I found a stick that looks like a sword. Best day ever.", "Why is the sky so big?", "Race you! …To nowhere. Just run!", "I'm not scared of anything! Except spiders. And the dark. And loud noises.", "Bet you can't count all the stars. I got to forty-two!", "Look! I can almost do a cartwheel!", "Knights don't take baths, right? …Right?"],
    teen: ["Ugh. Nobody gets me.", "I'm basically an adult now. I can stay up past moonrise.", "Training is so boring. But I'll do it. Again.", "What's the point of all this? …Eh, never mind.", "I could totally beat a dragon. Probably.", "My sword arm is getting stronger. Feel it. No, don't.", "Everyone's always telling me what to do.", "I wonder what's past those mountains.", "I need a cooler weapon name. Something like 'Doombringer'.", "Some days I feel invincible. Other days I trip over air.", "Do you think I'll be remembered someday?", "I'm not sulking. I'm thinking dramatically."],
    adult: ["Another day, another adventure.", "The village is quiet. Good. Let's keep it that way.", "My {weapon} needs sharpening again.", "I remember when I could barely hold a sword.", "Responsibility is heavy. Good thing I'm strong.", "A warrior's work is never done.", "Patrol, train, eat, rest. Repeat.", "I've learned more from losing than winning.", "Someone has to protect this place. Might as well be me.", "Nice weather for keeping watch.", "Do I hear a monster, or is that my stomach?", "Strong arms, steady heart."],
    elder: ["Back in my day, slimes were bigger. And meaner.", "My knees predict rain better than any wizard.", "I've fought a hundred battles. Remember maybe forty.", "Where did I put my glasses? …Oh, I don't wear glasses.", "Young warriors these days. Always rushing.", "A good nap is worth more than gold.", "I've outlived three dragons and a very stubborn goose.", "Slow and steady. That's the secret.", "Let me tell you about the Great Goblin War… wait, did I already?", "Hm? Did someone say snacks?", "My sword is older than most trees here.", "Every scar has a story. Most of them are embarrassing."]
  };
  /* ---------- weather, by life stage (falls back to "any") ---------- */
  const WEATHER = {
    rain: { any: ["Rain again? My socks are crying.", "Puddle count: too many.", "The rain sounds like tiny drums."], baby: ["Puddles! Splash!", "The sky is leaking!"], kid: ["PUDDLE JUMP! Splash!", "I'm a fish now! Blub blub!"], teen: ["Great. My hair is ruined.", "Rain fits my mood, honestly."], adult: ["Rain keeps the monsters home. Mostly.", "Good for the crops, bad for my armor."], elder: ["Rain gets into my old bones.", "I've seen floods. This is a drizzle."] },
    storm: { any: ["The sky is angry today.", "That thunder rattled my teeth!"], baby: ["That was LOUD! Is it over?", "I'll stay close to you until it stops."], kid: ["Was that a DRAGON?! Oh. Thunder.", "Count with me! One… two… BOOM!"], teen: ["Lightning is kinda cool. From over here.", "I'm not scared. You're scared."], adult: ["Stay low. Stay safe. Wait it out.", "Storms pass. They always do."], elder: ["I was struck by lightning once. Hair never recovered.", "Thunder used to scare me. Now it just wakes me up."] },
    snow: { any: ["Snowflakes! Each one different, like warriors.", "My breath looks like dragon smoke!"], baby: ["The ground turned white overnight!", "I caught a snowflake on my tongue!"], kid: ["Snowball fight! Ready? GO!", "I'm making a snow-dragon!"], teen: ["Snow's cool. Literally.", "Wanna build a snow fort? I mean, if you want."], adult: ["Watch your footing. Ice is sneaky.", "Snow muffles every sound. Keep your ears sharp."], elder: ["Snow is beautiful. Shoveling it is not.", "I've seen eighty winters. This one's pretty."] },
    fog: { any: ["I can barely see my own hand.", "Fog is just a cloud that got lost."], baby: ["Where did everything go?", "The whole world turned into a cloud!"], kid: ["Fog ninja mode! You can't see me!", "Is something in there?"], teen: ["Mysterious. I like it.", "Perfect weather for brooding."], adult: ["Stay close. Fog hides things.", "Eyes open. Ears open."], elder: ["Fog reminds me of the old marsh days.", "Can't see a thing. Same as usual."] },
    hot: { any: ["It's so hot I could fry an egg on my shield.", "Melting… melting…"], baby: ["Too hot! I need water.", "I'm going to sit in the shade."], kid: ["Can we go swimming? PLEASE?", "Ice cream weather!"], teen: ["Too hot to care about anything.", "Ugh. Sweat in my armor."], adult: ["Drink water. Stay in the shade.", "Heat makes monsters cranky. Me too."], elder: ["Too hot. Wake me when it's autumn.", "In my day, we didn't have heat. We had warmth."] },
    cold: { any: ["Brrr! Teeth chattering!", "I need a bigger cape."], baby: ["So cold! Can I borrow a cape?", "My fingers are frozen!"], kid: ["My nose is a popsicle!", "Can we light a fire? A BIG one?"], teen: ["I'm fine. I'm totally fine. *shivers*", "Hot cocoa or I quit."], adult: ["Cold sharpens the mind.", "Keep moving. Stay warm."], elder: ["The cold and I are old friends. We don't get along.", "Pass me a blanket. And another."] },
    night: { any: ["The stars are out. Make a wish!", "Moonlight looks good on steel."], baby: ["The moon is so big tonight!", "I'm not sleepy. Okay, maybe a little."], kid: ["I bet I can stay up ALL night!", "Is that star moving? It's moving!"], teen: ["Nights are when I think the most.", "Everyone's asleep. The world feels bigger."], adult: ["Night watch. My favorite kind of quiet.", "Rest easy, village. I'm on guard."], elder: ["Every star is someone I once knew.", "Night comes earlier when you're old."] },
    sun: { any: ["What a beautiful day!", "Sunshine on my sword! Sparkly!"], baby: ["Sunshine! Let's go explore!", "It's warm and bright. Perfect!"], kid: ["Perfect day for an adventure!", "Let's go explore EVERYTHING!"], teen: ["Nice day. I guess.", "Sun's out. Not bad."], adult: ["Good day to train.", "Clear skies, clear mind."], elder: ["A sunny day is a gift. I'll take it.", "Warm sun on old bones. Lovely."] }
  };
  /* ---------- spooky (night, fog, storms, or creepy places) ---------- */
  const SPOOKY = ["Did… did that tree just move?", "Something is watching us. I can feel it.", "I heard my name. Nobody said my name.", "Why did the crickets stop?", "There's a shadow over there that wasn't there before.", "I don't like this silence.", "Did you hear footsteps? I heard footsteps.", "My candle just flickered… but there's no wind.", "Something cold just brushed past me.", "Whatever's out there… it knows we're here.", "The moon looks wrong tonight.", "I keep hearing scratching. Under the ground.", "Shh. Listen. …Do you hear breathing?", "I swear something blinked at me from the dark.", "Let's stay in the light. Please."];
  const SPOOKY_BY = { baby: ["That's scary… stay close, okay?", "I don't like the dark very much."], kid: ["I'm not scared! …Can I hold your hand though?", "If a ghost shows up, I'm gonna scream SO loud."], teen: ["Okay this is actually creepy.", "This is fine. Everything's fine. *it is not fine*"], adult: ["Stay calm. Fear is just a feeling.", "Something's off. Weapon ready."], elder: ["I've seen real ghosts. This feels like one.", "Old warriors know that feeling. Something is coming."] };
  const spookyNow = (G, env) => env.night || env.kind === 'fog' || env.kind === 'storm' || /haunt|manor|grave|lair|grotto|cave/i.test(String((W.landscapeFor && W.landscapeFor(G)) || ''));

  /* ---------- monster fights, by life stage ---------- */
  const BRAVE = { baby: ["I'm small but I'm brave!", "Go away! This is my home!", "I can do this. I CAN do this!"], kid: ["I'm not scared of you!", "My first boss fight!", "Watch this move I invented!", "Get ready to get bonked!"], teen: ["Finally, something to fight!", "You picked the wrong warrior.", "Let's see what you've got.", "Bring it on, ugly!"], adult: ["Stand down, or fall down.", "Not in my village.", "I've handled worse before breakfast.", "Steel up. Let's do this."], elder: ["Back in my day, we ate monsters like you for breakfast.", "Old, not slow. Come on then.", "My bones creak but my sword doesn't.", "I've seen a hundred of your kind."] };
  const SCARED = { baby: ["Too big! Too big!", "I need to hide!", "Someone help!"], kid: ["AAAH! It's real! It's REALLY real!", "I'll be brave tomorrow!", "Is it gone? Tell me when it's gone!"], teen: ["Nope. Not today.", "I'm… strategically retreating.", "This is NOT what I signed up for."], adult: ["Wait for an opening… wait for it…", "Even warriors pick their battles.", "Let it pass. Not worth it."], elder: ["My back says no to this one.", "I'll let the young ones handle this.", "I fought plenty. Today I rest."] };
  const WIN = { baby: ["I did it! I really did it!", "Did you see that? I won!", "That was my first real win!"], kid: ["Did you SEE that?!", "I'm telling EVERYONE!", "I'm basically a legend now!"], teen: ["Too easy.", "Was that it?", "Yeah, I'm kind of a big deal."], adult: ["Village is safe. For now.", "Another one down.", "Clean fight. Good."], elder: ["Still got it.", "Heh. Like old times.", "Time for a nap after that one."] };
  const SPOOKY_FIGHT = ["That thing came out of the dark… what else is out there?", "Its eyes… I'll see them in my dreams.", "Monsters are worse at night. Stay close."];

  /* ---------- hook: random + weather lines ---------- */
  const ctx0 = A.sayContext;
  A.sayContext = function (G, env) {
    try {
      const st = stageOf(G), r = Math.random();
      if (spookyNow(G, env) && r < .22) return Math.random() < .5 ? pick(SPOOKY) : pick(SPOOKY_BY[st]);
      const wk = env.kind === 'storm' ? 'storm' : env.kind === 'rain' ? 'rain' : env.kind === 'snow' ? 'snow' : env.kind === 'fog' ? 'fog' : env.hot ? 'hot' : env.cold ? 'cold' : env.night ? 'night' : 'sun';
      if (r < .45) { const w = WEATHER[wk]; return fill(pick(Math.random() < .65 && w[st] ? w[st] : w.any), G); }
      if (r < .75) { const wpn = W.WEAPONS && G.dna ? (W.WEAPONS.find(w => w.id === G.dna.weapon) || { name: 'sword' }).name.toLowerCase() : 'sword'; return fill(pick(RANDOM[st]), G).replace('{weapon}', wpn); }
    } catch (e) { }
    return ctx0.apply(this, arguments);
  };

  /* ---------- hook: monster fight lines ---------- */
  if (W.bus && W.bus.emit) {
    const emit0 = W.bus.emit.bind(W.bus);
    let lastState = null, lastFoe = null;
    W.bus.emit = function (ev, txt) {
      try {
        const e = W.Enemies && W.Enemies.cur, G = W.G;
        if (ev === 'say' && e && G && e !== lastFoe && (e.state === 'standoff' || e.state === 'enter')) {
          lastFoe = e; const st = stageOf(G);
          if (Math.random() < .7) { const env = W.getEnv ? W.getEnv(G) : {}; const pool = e.brave ? BRAVE[st] : SCARED[st]; txt = spookyNow(G, env) && Math.random() < .3 ? pick(SPOOKY_FIGHT) : pick(pool); }
          return emit0('say', txt);
        }
        if (ev === 'say' && e && G && e.state === 'dead' && lastState !== 'won') {
          lastState = 'won'; if (Math.random() < .7) txt = pick(WIN[stageOf(G)]);
          setTimeout(() => { lastState = null; }, 3000);
          return emit0('say', txt);
        }
      } catch (er) { }
      return emit0.apply(null, arguments);
    };
  }
  W.CHATTER = { RANDOM, WEATHER, SPOOKY, BRAVE, SCARED, WIN };
})();
