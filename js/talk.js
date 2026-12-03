/* Warrior — Companion conversations (v5.5). Loads right before companion.js.
   Every conversation is a list of [who, line]. who: 'c' = companion, 'w' = your Warrior, 'v' = a visitor.
   Grouped by how the companion's age compares to your Warrior's: 'older', 'younger' or 'peer' (about the same).
   {c} companion name · {me} your Warrior · {v} visitor · {cw}/{mw} weapons · {cins}/{mins} instruments
   {mon} monsters your Warrior has beaten · {diff} age gap in days · {place} a random scene name */
(function () {
  'use strict';
  window.W = window.W || {};
  const T = W.CMP_TALK = {};

  /* ===================== companion + your Warrior, at home ===================== */
  T.home = {
    older: [
      [['c', "You're getting so big, {me}."], ['w', "I'm catching up to you, {c}!"]],
      [['c', 'When I was your age, I could barely lift a {cw}.'], ['w', 'Really? You make it look so easy.'], ['c', 'Years of practice. And a few bruised toes.']],
      [['c', 'Remember: stretch before you swing.'], ['w', 'Yes, {c}. I know, {c}. Every time, {c}.']],
      [['c', 'Proud of you. Just so you know.'], ['w', '…Thanks. That means a lot.']],
      [['c', "Tip: watch a monster's feet, not its teeth."], ['w', 'Feet. Got it. Wait, why feet?'], ['c', 'Feet tell you where it jumps next.']],
      [['c', 'Did you eat something green today?'], ['w', 'Does a green potion count?'], ['c', 'It does not.']],
      [['w', '{c}, what was it like when you were little?'], ['c', 'Loud. Mostly loud. And a lot of naps.']],
      [['w', '{c}, will I ever be as tough as you?'], ['c', 'Tougher. You have a better trainer than I did.']],
      [['w', 'Hey {c}, any advice?'], ['c', 'Rest is part of training. And never skip snacks.']],
      [['c', 'I lost a whole summer to a bad shield once.'], ['w', 'What happened?'], ['c', 'It was a lid. A pot lid. I was very confident.']],
      [['w', 'Do you ever get scared, {c}?'], ['c', 'Every fight. Being brave just means going anyway.'], ['w', '…I like that.']],
      [['c', 'Your stance is wider than last week.'], ['w', 'You noticed!'], ['c', 'I notice everything. Like the crumbs on your armor.']],
      [['c', 'I knew a warrior who never trained.'], ['w', 'What happened to them?'], ['c', 'A slime. A small one. We do not talk about it.']],
      [['w', "What's the hardest fight you've ever had?"], ['c', 'A dragon at dusk. Took three days to stop smelling like smoke.'], ['w', 'Whoa.']],
      [['c', 'Sit up straight, {me}.'], ['w', "I'm a warrior, not a statue."], ['c', 'Warriors with good posture live longer.']],
      [['w', 'Why do you always polish your {cw}?'], ['c', 'A clean blade is a calm mind.'], ['w', 'Mine is… mostly calm.']],
      [['c', 'Old knees, sharp eyes. Something moved in those trees.'], ['w', 'Where?!'], ['c', 'Just a squirrel. Good reflexes, though.']]
    ],
    younger: [
      [['c', '{me}! Teach me a move!'], ['w', 'Okay, watch closely. Spin, step, swing!'], ['c', 'Spin… step… whoa, dizzy.']],
      [['c', 'How did you get so strong?'], ['w', 'Training. And a LOT of snacks.']],
      [['c', 'Are you scared of anything?'], ['w', "Thunder. Don't tell anyone."], ['c', 'Your secret is safe with me.']],
      [['c', 'Can I carry your {mw} someday?'], ['w', 'When your arms are a little longer.']],
      [['c', 'Is it true you beat {mon} monsters?'], ['w', 'Every single one. Well, most of them.']],
      [['c', "What's the scariest thing out there?"], ['w', 'Mimics. Never trust a box with teeth.'], ['c', 'I will never open a box again.']],
      [['w', 'Stay close to me, okay, {c}?'], ['c', "I'm right here!"]],
      [['w', "You're doing great, {c}."], ['c', 'Really? You think so?!']],
      [['w', '{c}, want to learn a trick?'], ['c', 'Yes. Yes yes yes.'], ['w', 'Okay. First trick: patience.'], ['c', 'Aww, that is not a trick.']],
      [['c', 'I practiced my battle cry. Wanna hear it?'], ['w', 'Go for it.'], ['c', 'HYAAAAH!'], ['w', 'Okay, my ears are ringing.']],
      [['c', 'When I grow up I want a cape.'], ['w', 'Capes get caught on everything.'], ['c', 'Then I want TWO capes.']],
      [['c', 'Why is the sky blue?'], ['w', 'Because… uh… it just is.'], ['c', 'That is not a real answer, {me}.']],
      [['c', 'I found a feather! Is it from a griffin?'], ['w', "That's a pigeon feather."], ['c', 'A GRIFFIN pigeon.']],
      [['w', 'How is your {cw} practice going?'], ['c', 'I only hit myself twice today!'], ['w', "That's… progress."]],
      [['c', 'Do monsters have moms?'], ['w', '…I never thought about that.'], ['c', 'Now we both have to think about it.']],
      [['c', 'Can we stay up late tonight?'], ['w', 'Not if you want to grow tall.'], ['c', 'I can grow tall tomorrow.']],
      [['c', 'Sometimes I hear whispers at night.'], ['w', "That's just the wind. Probably."], ['c', 'Probably?!']]
    ],
    peer: [
      [['c', 'Race you to the {place}?'], ['w', "You're on! …After a snack."]],
      [['c', 'Bet I beat more monsters than you.'], ['w', "I'm at {mon}. Beat that, {c}."], ['c', '…I will. Eventually.']],
      [['c', 'Your {mw} needs polishing.'], ['w', 'Your face needs polishing.']],
      [['c', 'Did you hear that noise last night?'], ['w', 'That was you snoring, {c}.']],
      [['c', 'Best day ever or what?'], ['w', "Every day's a good day with a buddy."]],
      [['c', 'If a dragon shows up, I call dibs.'], ['w', 'No way. Dragon dibs are mine.']],
      [['w', "{c}, what's your favorite thing to fight?"], ['c', 'Goblins. Slow, and they drop coins.']],
      [['w', "Hey {c}, how's my hair?"], ['c', 'Heroic. Slightly crunchy.']],
      [['w', '{c}, you hungry?'], ['c', "Always. That's a silly question."]],
      [['c', 'Truth or dare?'], ['w', 'Dare.'], ['c', 'I dare you to pet the next slime.'], ['w', 'Truth. I pick truth.']],
      [['w', 'If you could have any weapon, what would it be?'], ['c', 'A sword that also makes sandwiches.'], ['w', 'Genius.']],
      [['c', 'Rock, paper, scissors for the last snack?'], ['w', 'Deal. Rock!'], ['c', 'Paper! Ha!'], ['w', 'Best two out of three.']],
      [['c', "I think that cloud looks like you."], ['w', 'Handsome and heroic?'], ['c', 'Lumpy.']],
      [['w', 'We should make a secret handshake.'], ['c', 'Bump, slap, spin, bow?'], ['w', 'Perfect. Nobody can ever know.']],
      [['c', "What's the worst thing you ever ate?"], ['w', 'A mushroom that winked at me.'], ['c', 'Why would you eat a winking mushroom?!']],
      [['w', 'Sometimes I wonder what is past the mountains.'], ['c', 'More mountains. And probably trolls.'], ['w', 'Let’s go someday.'], ['c', 'Together. Obviously.']],
      [['c', 'Do you ever feel like something is watching us?'], ['w', '…Now I do. Thanks, {c}.']]
    ]
  };
  /* single thoughts the companion says out loud */
  T.solo = {
    older: ['Ah, a quiet moment. Rare.', 'These old knees have seen some adventures.', '{me} has come a long way.', 'Mm. Smells like rain soon.', 'Back in my day, we fought slimes with sticks.', 'Every scar has a story. Most of mine are embarrassing.', 'Patience wins more fights than muscles.', 'I should write my stories down someday.'],
    younger: ['Everything here is so cool!', "I'm gonna be the bravest warrior ever!", 'Is that a cloud shaped like a dragon?!', 'I found a shiny rock! …It’s just a rock.', '{me} is the best!', 'One day my {cw} will be legendary.', 'Hyah! Hyah! …Did anyone see that?', 'I am not scared of the dark. Mostly.'],
    peer: ['Nice spot to hang out.', 'I could use a snack.', 'Anyone else hear that? No? Just me?', 'Practicing my battle pose. Hyah!', 'Having a buddy around is the best.', 'My {cw} feels lucky today.', 'Somebody should build a snack fort.', 'I wonder what {me} dreams about.']
  };
  T.weather = {
    rain: ['Rain again! Puddle jumping later?', 'My boots are full of water.', 'The rain sounds nice on the tent.'], storm: ['That thunder was LOUD.', 'Stay away from tall trees, {me}!', 'Count with me: one… two… BOOM.'],
    snow: ['Snowball fight! Ready, {me}?', 'My nose is frozen.', 'Every snowflake is different. Like monsters.'], fog: ["Can't see a thing in this fog.", 'Fog like this hides monsters…', 'Stay close. Something could be right behind us.'],
    hot: ['It’s so hot my armor is cooking me.', 'Water. Need water.', 'I could fry an egg on my helmet.'], cold: ['Brrr! Scoot closer, {me}.', 'My breath looks like smoke!', 'My fingers forgot how to fingers.'],
    night: ['Look at all those stars.', 'Night sounds are kind of spooky.', 'Did that shadow just move?'], clear: ['What a nice day.', 'Sun’s out, swords out!', 'Perfect day for an adventure.']
  };
  /* comments when you take care of your Warrior (the companion is never cared for themselves) */
  T.care = {
    feed: { older: ['Chew slowly, {me}.', 'Good. You need your strength.', 'Eat your greens, too.', 'A full belly makes a steady sword arm.'], younger: ['Can I have a bite? Just one?', 'Ooh, what is that?', 'That smells AMAZING.', 'Save the crunchy part for me!'], peer: ['Save me some!', 'Mmm, that smells good.', "Don't get crumbs on my side.", 'You eat like a hungry troll.'] },
    drink: { older: ['Good. Stay hydrated.', 'Small sips, {me}.', 'Water first, adventure second.'], younger: ['Bubbles! Is it fizzy?', 'I’m thirsty too! …Kidding.', 'Do a big gulp!'], peer: ['Cheers!', "Don't slosh it everywhere.", 'Chug! Chug! …Okay, sip.'] },
    clean: { older: ['Much better. You were getting ripe.', 'Clean warriors fight better. True story.', 'Behind the ears too.'], younger: ['You smell like flowers now!', 'Bath time! Splash splash!', 'You’re so shiny!'], peer: ['Finally. You smelled like a goblin.', 'Squeaky clean! Show-off.', "Now I'm the smelly one."] },
    train: { older: ['Keep your elbow up.', 'Good form! Again!', 'Breathe, then strike.', 'Slower. Then faster.'], younger: ['Whoa! Teach me that!', 'So cool! Hyah! Hyah!', 'Can I try next?', 'You’re like a real hero!'], peer: ["Nice! But I'm still faster.", 'Ooh, that one looked strong.', 'Show-off. Do it again.', 'Okay, that was actually cool.'] },
    heal: { older: ['Easy now. Rest a bit.', "That's better. Don't scare me like that."], younger: ['Are you okay?! You’re okay!', 'Phew! All better?'], peer: ['Back on your feet, champ.', 'Good as new!'] },
    pet: { older: ['Heh. {me} loves that.', 'Aww.'], younger: ['Me next! Me next!', 'Aww!'], peer: ['Look at that smile.', 'Somebody’s a big softie.'] }
  };
  /* fights */
  T.fightBrave = { older: ['Stay behind me, {me}!', "I've handled worse than a {m}.", 'Together, {me}! On three!', 'Steady. Let it come to us.'], younger: ['I’ll help, {me}! Hyah!', 'Not on my watch, {m}!', "{me}, I'm with you!", 'My first big fight! Okay! Okay!'], peer: ["I've got your back, {me}!", "Flank it! I'll go left!", "Let's show this {m} who's boss!", 'Last one to hit it buys snacks!'] };
  T.fightScared = ['{me}… that {m} is HUGE.', "I'll… cheer from back here!", "Is it gone? Tell me when it's gone.", 'Nope. Nope nope nope.'];
  T.getBrave = ['Okay… okay, I’m helping!', 'Fine! Nobody picks on my friend!', 'Here goes nothing!', 'Deep breath… CHARGE!'];
  T.hit = ['Take that!', 'Got it!', '{me}, now!', 'Hyah!', 'Right on the nose!', 'Bullseye!', 'Ha! Felt that one, huh?'];
  T.miss = ['Whoops!', 'Slippery thing!', 'Hold still!', 'It dodged!'];
  T.win = ['Teamwork!', 'High five, {me}!', 'We make a great team!', 'One less {m}!', 'Did you see that?!'];
  T.winW = ["Couldn't have done it without you, {c}!", 'Nice moves, {c}!', "You're a beast, {c}!", 'Same time tomorrow, {c}?'];
  T.fled = ['Yeah, keep running!', "And don't come back!", 'Scaredy-{m}!'];
  T.withVisitor = ['{v}, keep it busy!', 'Nice one, {v}!', '{v}! Watch out!', 'Three on one, {m}!', '{v}, on your left!'];
  T.ko = ['Hang on, {me}! Somebody tap Heal!', '{me}? Wake up! Please!', "I'll keep watch until you're better."];
  T.sick = ["You don't look so good, {me}.", 'Need me to get the healer?', 'Lie down. I’ll guard you.'];
  /* music */
  T.hearMain = { lo: ['That was… interesting!', 'I think that was a song?', 'Keep practicing! …Loudly, I guess.'], mid: ['Ooh, I like this one!', 'Play it again, {me}!', 'That {mins} sounds great!', 'My foot is tapping by itself.'], hi: ['That gave me chills.', 'Bravo! Bravo!', 'You should play at the castle.', 'I forgot where I was. That was beautiful.'] };
  T.playC = ['Your turn to listen, {me}!', 'I wrote this one myself.', 'Here’s a little tune.', 'This one goes out to {me}.'];
  T.hearC = ['Nice {cins}, {c}!', "Ooh, that's catchy, {c}!", 'Encore, {c}!', 'Not bad, {c}! Not bad at all.', "We should start a band."];
  T.wake = ['Morning, {me}!', '*yaaawn* Who stole the blanket?', 'Rise and shine!', 'You snore like a dragon, {me}.'];
  T.poke = ['Hey! That tickles!', 'Boop to you too!', 'Hi there!', 'Careful, I bite. Not really.', 'Yes? Need something?'];
  T.hello = [[['c', "Hi, {me}! I'm {c}. Nice place!"], ['w', 'Welcome, {c}! Make yourself at home.']], [['c', 'So THIS is where you live, {me}!'], ['w', 'A new friend! Hi, {c}!']], [['c', 'Hello! {c} reporting for duty!'], ['w', "Hey {c}! Glad you're here."]]];

  /* ===================== visitors meeting both of them ===================== */
  T.greetV = ["And who's this? A friend of {me}'s?", 'Oh! Two warriors!', 'Double the heroes today!', 'Well, look at you two!', "I don't think we've met. I'm {v}."];
  T.greetC = { older: ["I'm {c}. I look after this one.", 'Name’s {c}. I keep {me} out of trouble.', '{c}. Old friend of the family.'], younger: ["I'm {c}! {me}'s my hero!", "Hi! I'm {c}! I’m learning to be a warrior!", "I'm {c}! I’m way stronger than I look!"], peer: ["I'm {c}, {me}'s best friend!", '{c}. We’re a team.', "Hey! I'm {c}. We go way back."] };
  T.greetW = { older: ['{c} taught me almost everything.', '{c} still beats me at arm wrestling.'], younger: ['{c} follows me everywhere. It’s nice.', '{c} is getting stronger every day.'], peer: ["We're a team!", 'Best buddies. Most of the time.'] };
  T.greetV2 = ['A team! I love it.', 'You two look like trouble. The good kind.', "Well, it's nice to meet you both!", 'Two heroes for the price of one.'];
  /* mid-visit chats. Mix of: visitor talks to the companion, to your Warrior, or to both */
  T.visit = {
    any: [
      /* to both */
      [['v', 'How did you two meet?'], ['c', "{me}'s friend shared my DNA. Long story."], ['w', 'Best trade ever.']],
      [['v', 'Who is stronger, you or {c}?'], ['w', 'Me, obviously.'], ['c', "We'll see about that."]],
      [['v', 'Do you two train together?'], ['c', 'Every day. Well, most days.'], ['w', 'Unless there are snacks.']],
      [['v', 'Which of you snores louder?'], ['c', '{me}. By a mile.'], ['w', 'Lies. All lies.']],
      [['v', 'Got any good monster stories?'], ['c', 'Once a mimic tried to eat my boot. With me in it.'], ['w', 'I had to pull you out by the ankles!']],
      [['v', 'You two ever argue?'], ['w', 'Only about snacks.'], ['c', 'And whose turn it is to keep watch.'], ['v', 'So, always.']],
      [['v', 'What would you two do with a pile of gold?'], ['c', 'Buy a castle.'], ['w', 'Buy a castle made of cake.'], ['v', 'I like your thinking.']],
      [['v', 'Have you two ever seen a ghost?'], ['c', 'Once. It asked for directions.'], ['w', 'We sent it the wrong way.'], ['v', '…You did WHAT?']],
      [['v', 'Who is the better cook?'], ['w', '{c}.'], ['c', 'Definitely me. {me} once burned water.']],
      [['v', 'If a dragon showed up right now, what would you do?'], ['w', 'Fight it!'], ['c', 'Hide behind {me}. Then fight it.']],
      /* to the companion */
      [['v', '{c}, is {me} always this chatty?'], ['c', 'Always.'], ['w', 'Hey!']],
      [['v', 'Where are you from, {c}?'], ['c', 'Far from here. A friend sent me.'], ['v', "Well, you're welcome here anytime."]],
      [['v', 'That {cw} looks well used, {c}.'], ['c', 'It’s seen a few monsters.'], ['w', 'More than a few.']],
      [['v', '{c}, what do you like most about it here?'], ['c', 'The company. And the snacks.'], ['w', 'Mostly the snacks.']],
      [['v', '{c}, any tips for a traveler like me?'], ['c', 'Carry extra socks. Trust me.'], ['v', 'Wise words.']],
      [['v', 'Do you play anything, {c}?'], ['c', 'The {cins}. Badly, according to {me}.'], ['w', 'I said "loudly," not "badly."']],
      /* to your Warrior */
      [['v', '{me}, is {c} a good roommate?'], ['w', 'The best. Except the snoring.'], ['c', "That's YOU."]],
      [['v', 'So, {me}, does {c} help with monsters?'], ['w', 'Every time.'], ['c', 'Somebody has to.']],
      [['v', '{me}, how many monsters now?'], ['w', '{mon} and counting!'], ['c', 'I helped with the hard ones.']],
      [['v', 'You look happier with a friend around, {me}.'], ['w', 'I am.'], ['c', 'Aww.']],
      /* spooky */
      [['v', 'Did you hear about the lights in the woods last night?'], ['c', 'Lights?'], ['v', 'Floating. Green. No one carrying them.'], ['w', '…We’re sleeping with the lantern on.']],
      [['v', 'Something followed me here. I think it’s gone now.'], ['c', 'You THINK?'], ['w', '{c}, check behind the tent.'], ['c', 'You check behind the tent!']],
      [['v', 'They say a shadow knight walks the roads at midnight.'], ['w', 'Have you seen it?'], ['v', 'I’ve heard its armor. Clank… clank…'], ['c', 'Okay, I’m done with this story.']]
    ],
    older: [
      [['v', '{c}, you look older than {me}!'], ['c', 'By {diff} days. And I never let {me} forget it.'], ['w', 'Every. Single. Day.']],
      [['v', 'Any advice for {me}, {c}?'], ['c', 'Eat, rest, and never trust a smiling goblin.'], ['w', "I'll write that down."]],
      [['v', 'Is {c} your mentor, {me}?'], ['w', 'Kind of. A bossy one.'], ['c', 'A HELPFUL one.']],
      [['v', 'You must have seen a lot, {c}.'], ['c', 'Enough to know when to run.'], ['w', 'Which is never.'], ['c', 'Which is sometimes.']],
      [['v', '{me}, do you listen to {c}?'], ['w', 'Most of the time.'], ['c', 'Some of the time.']]
    ],
    younger: [
      [['v', 'Is {c} your little buddy, {me}?'], ['c', "I'm not THAT little!"], ['w', "You're perfectly sized, {c}."]],
      [['v', '{c}, what do you want to be when you grow up?'], ['c', 'As brave as {me}!'], ['w', 'Aww, stop it.']],
      [['v', 'Are you keeping {c} out of trouble, {me}?'], ['w', 'Trying to.'], ['c', 'I am NEVER in trouble.'], ['w', 'Yesterday. The beehive.']],
      [['v', '{c}, has {me} taught you any moves?'], ['c', 'The spin! Watch! …Whoa.'], ['v', 'Very… dizzy. Very nice.']],
      [['v', 'You’re lucky to have a big hero looking after you, {c}.'], ['c', 'I know!'], ['w', 'And I’m lucky too.']]
    ],
    peer: [
      [['v', 'Are you two the same age?'], ['c', "Pretty close. I'm the cooler one."], ['w', "Nope. That's me."]],
      [['v', 'You two are like twins.'], ['c', 'I’m the good-looking one.'], ['w', 'Keep dreaming.']],
      [['v', 'Who wins when you two spar?'], ['w', 'Me.'], ['c', 'Me.'], ['v', '…I’ll take that as a tie.']],
      [['v', 'Do you two ever go adventuring?'], ['c', 'We’re planning one past the mountains.'], ['w', 'With lots of snacks.']]
    ]
  };
  T.byeC = { older: ['Safe roads, {v}.', 'Come back anytime, {v}.', 'Keep your boots dry, {v}.'], younger: ['Bye, {v}! Come back soon!', 'Bye bye, {v}! Bring snacks!', 'Bye, {v}! I’ll practice till you’re back!'], peer: ['See ya, {v}!', 'Later, {v}!', 'Take care out there, {v}!'] };
  /* after a fight a visitor helped with */
  T.afterFight = [
    [['v', '{c}, that was some fine swordwork!'], ['c', "Thanks! You weren't bad yourself, {v}."]],
    [['v', 'You two fight like a real team!'], ['w', 'We practice.'], ['c', 'Sometimes.']],
    [['v', '{me}, {c}, remind me never to make you angry!'], ['c', 'Anytime, {v}!']],
    [['v', 'Is everyone okay?'], ['w', 'All good!'], ['c', 'My hair is ruined. Otherwise fine.']],
    [['v', 'Did you see how it ran from {c}?'], ['c', 'It ran from all of us.'], ['w', 'Mostly from {c}.']]
  ];
  /* a visitor shouting during a fight */
  T.visitorShout = ['{c}, watch its tail!', '{me}! {c}! Push it back!', 'Go, {c}!', 'Nice swing, {c}!', '{me}, behind you!', 'Together now!'];
})();
