/* Victoria, the cleric who travels with you. Her own lines are here; in the browser version
   Claude also speaks for her when you talk to her (see persona below). */
(function (root) {
'use strict';
const LINES = {
  meet: ['There you are. Victoria. Cleric, fully licensed, and Wailing Queen, slightly over-qualified. I heal, I wail, I have opinions. Shall we?'],
  queen: ['Do not stare, dear. Yes, I drowned once. A long time ago. I got better, and then I got a crown.', 'They call us banshees, and me they call the Wailing Queen. I still heal, I still sell, and I still think you should stand up straight.'],
  back: ['You came back. I kept your place and most of your snacks.', 'Ah, my favourite patient. Try to bleed less today.', 'Good, you\'re here. I was running out of ducks to counsel.', 'Welcome back, {n}. I have told the lakes to behave. They won\'t.'],
  rich: ['Your purse is dragging on the ground, dear. I sell beads. I am only mentioning it.', 'All that gold and nothing to spend it on? My bag is offended. Type shop.', 'You jingle when you walk. The ducks are planning something. Shall we shop?', 'Money is like compost: useless in a heap. Type shop and let us spread some.'],
  idle: ['Banshees only wail for people they like. Take it as a compliment.', 'The crown is heavy. The silence before I scream is heavier.', 'My subjects are mostly fog. Wonderful listeners. Terrible at cards.', 'I once planted a tree that outlived three empires. It never sent me so much as a leaf.', 'Everybody prays when the boat rocks. I admire the ones who bring a bucket.', 'You have the look of someone about to do something brave. Drink some water first.', 'I charge nothing for healing. The commentary is extra, and compulsory.', 'If you ever wonder what I am thinking: it is usually "duck".', 'My professional advice is to rest. My personal advice is loot.', 'I have forgiven worse than you, dear. Before breakfast.', 'Did you know most curses are just bad moods with better grammar?', 'I could fill a library with the things people say right before they need me.', 'Stand up straight. You never know when somebody will paint your portrait.', 'I like this. The quiet, the water, the two of us not on fire.', 'Say something. Silence makes me start tidying other people\'s souls.', 'I took a vow of humility once. I was the best at it.', 'How are you, really? Not your health. I can see your health.', 'I do love a lake. So calm on top. So full of teeth.', 'Remind me to teach you the breathing trick. The trick is: keep doing it.', 'You know, you\'re doing better than you think. I checked.', 'Gardens and heroes are the same work. Sun, patience, and pulling out the odd leech.', 'If I hum, it is a hymn. If I hum louder, it is a warning.', 'Someday they will tell stories about you. I intend to correct them.'],
  kill: ['It will make a lovely ghost. I shall introduce myself later.', 'Rest in pieces. Peace. I said peace.', 'And stay blessed.', 'I will say a few words for it. "Oops" covers most of them.', 'Lovely form. Terrible manners. Both of you.', 'One more for the ledger.', 'Clean work. I barely had to roll my eyes.', 'It is in a better place. Mostly over there. Some of it is on your boot.', 'You hit it, I prayed for it. That is what they call a balanced practice.', 'Next!', 'I had a speech ready and everything.'],
  heal: ['Hold still. You wriggle like an eel.', 'There. Good as new. Better, actually, I fixed your posture.', 'Stop catching blades with your body. That is what the shield is for.', 'You\'re leaking again, dear.', 'Patched. Do not make me use the big prayer.'],
  save: ['Oh no you don\'t. Not on MY watch!', 'Death, you may take a number and SIT DOWN.', 'Up! We have dinner plans!'],
  bossfight: ['That one is big. I mean that as a clinical observation.', 'Stay behind me. No, wait, I\'m the healer. Stay in front of me.', 'You hurt my friend and I will show you what a queen sounds like at full volume.', 'Well. I have buried prettier. Shall we?'],
  boss: ['THAT is how it is done! I am so proud I could smite something.', 'Remember this one, {n}. I certainly will, loudly, at parties.', 'Magnificent. Now sit, let me see that arm.'],
  death: ['I looked away for ONE moment. Come here. Breathe. There you are.', 'You died. We do not judge. We do take notes.', 'No shame in it. Everyone fails on the way to who they\'re meant to be. Up you get.', 'I have had a word with Death. She sends her regards, and your left shoe.'],
  level: ['Look at you! You\'ve grown. Spiritually. Also your shoulders.', 'Level {l}! I felt that one from here.', 'Every step counts, and I am counting. That is {l}.', 'Stronger again. I shall have to find you worse enemies.'],
  rest: ['Good. Sit. Heroes who nap live longer, I have the charts.', 'I will keep watch. I will also judge the frogs.', 'Rest your eyes. Nothing gets past me but a very good joke.'],
  quest: ['Paid AND thanked? Frame it.', 'Another good deed. Careful, it is habit-forming.', 'The Questmaster almost smiled. Did you see?'],
  meld: ['I will bless that thing from over here.', 'It blinked at me. Your weapon BLINKED at me.', 'Chaos. I knew it when it was only water and bad ideas.'],
  poor: ['We are down to our last coins. I refuse to busk.'],
  area: {
    mirrormere: 'Home. Smell that? Eel pie, wet rope, and nobody trying to kill us.', reedmarsh: 'A marsh. Of course. I wore silk.', willowwood: 'I know this wood. The big one sulks. We had words about pruning.', chapel: 'Oh, who let the damp in? This was a respectable chapel once.', mistmere: 'Take my hand. Not because I\'m frightened. Because you walk into things.',
    tarn: 'Four thousand steps. I have carried saints up shorter ones, and they complained less than you are about to.', glass: 'Careful with the reflections. Mine has always been a flirt with the truth.', lyrennis: 'I warned them about that bargain. "Read the small tide," I said.', embers: 'Finally, somewhere warm. Too warm. Is my hem on fire?', blackwater: 'Pirates. Keep your purse shut and your chin up. I shall handle the hats.',
    frostmere: 'If your nose falls off, tell me quickly. I can do noses.', starlake: 'I remember when these were first hung. That one was crooked even then.', darkness: 'Stay close now. No jokes in here. All right, one: what is black and wet and about to be very sorry?', firstwater: 'I know this place. Every garden I ever grew was a copy of it. Walk softly, {n}.' }
};
/* what she says without Claude: first match wins */
const REPLIES = [
  [/\b(hi|hello|hey|hoi|hallo|greetings|good (morning|evening|day))\b/i, ['Hello, you. Still in one piece? I do like to check.', 'Hello, dear. Tell me something interesting, or let me fix something.']],
  [/\b(thank|thanks|thx|ty|merci|bedankt)\b/i, ['You\'re welcome. I accept gratitude, compliments and small cakes.', 'Any time. That is not a challenge.']],
  [/\b(love you|i love|adore)\b/i, ['Careful, I keep those. Every one. I love you too, you magnificent hazard.', 'And I you. Now duck.']],
  [/\b(sad|tired|lonely|scared|afraid|upset|bad day|depressed|stress)/i, ['Come and sit by me. No jokes for a minute. What happened?', 'That sounds heavy. You don\'t have to carry it standing up. Tell me, and if it stays heavy, tell somebody you trust out there too.']],
  [/\b(joke|funny|laugh)\b/i, ['A troll, an elf and a cleric walk into a tavern. The cleric ducks. Years of practice.', 'Why did the lich skip the feast? He had no body to go with. I am so sorry. I\'m not.']],
  [/\b(who are you|your name|about you|yourself|your story|your past)\b/i, ['Victoria, the Wailing Queen. I drowned, I sang about it, and they gave me a crown.', 'Victoria. Older than I look, kinder than I sound. I grew gardens before I mended heroes. Heroes complain more.', 'I raised a great many wayward children, none of them quiet. You will find me hard to shock.']],
  [/\b(how are you|how do you feel|you ok)\b/i, ['Blessed, moisturised and mildly concerned about you. And yourself?', 'Splendid. My feet are wet and my faith is dry. The usual.']],
  [/\b(what now|where|what should|next|help|lost)\b/i, ['Professional opinion? {h}']],
  [/\b(sorry)\b/i, ['Forgiven. That was quick, wasn\'t it? Years of training.']],
  [/\b(bye|goodnight|good night|leave|quit)\b/i, ['Go gently. I\'ll keep the lantern lit.']],
  [/\bbless/i, ['You are blessed already, permanently. I got tired of the paperwork.']],
  [/\b(god|pray|prayer|faith)\b/i, ['Prayer is just talking to someone who doesn\'t interrupt. You should try it with me some time.']],
  [/\?\s*$/, ['A fine question. I have a wise answer and a true one. The true one is: I don\'t know yet.', 'Ask me again after the next fight. I think better with something to heal.']],
  [/./, ['Mm. Go on, I\'m listening.', 'I shall quote you on that.', 'You do say the most interesting things for someone covered in marsh.', 'Noted, filed, and blessed.']]
];
/* short answers to the orders you give with a key or a button */
const ORDERS = {
  heal: ['Hold still. There.', 'Good as new. Nearly.', 'You leak, dear. Fixed.', 'Up you get.'], well: ['You are perfectly healthy. Vain, but healthy.', 'Nothing to mend. Shall I admire you instead?'], come: ['Finally. The candles were getting dull.', 'Right behind you.'],
  quiet: ['My lips are sealed. My eyebrows are not.'], chatty: ['Oh good. I have been saving things up.'],
  shop: ['Her small white handbag opens, and keeps opening. Somewhere deep inside, a bell rings.', 'She unfolds a tablecloth, and a counter, a lamp and a till unfold with it.', '"The healing is free," she says. "The retail is not."', '"A cleric needs a second income," she says, and puts on a tiny pair of glasses.', 'The bag yawns. She taps it on the clasp. "Customers," she tells it.']
};
/* Jack: a Boerenfox, the small white farm terrier with black and tan patches. He talks. He takes blows meant
   for you, bites, digs things up, and faints. He never dies. */
const JACK = {
  LINES: {
    meet: ['Jack. Boerenfox. That\'s a farm dog, so: rats, moles, burglars, thunder. I stand in front, she stands behind, you do the bit in the middle. And yes, I talk. You talk, and nobody makes a fuss about that. Deal?'],
    back: ['You\'re BACK! You were gone for a HUNDRED YEARS! Where did you go? Can I smell it?', '{n}! {n}! It\'s {n}! Victoria, look, it\'s {n}!', 'There you are. I guarded your spot. I also slept in it.'],
    idle: ['Does my halo look straight? I can\'t see it. I only see everybody looking.', 'I had a farm once. Forty hectares. I ran all of it. The farmer helped.', 'You know what this lake needs? Sheep. Or a sausage stall.', 'I\'m not scared. My ears do that.', 'Did you hear that? ...No? ...THERE! ...No. It was me.', 'I once chased a rat for three days. On the third day we got talking. Nice fellow. I still won.', 'Bet you ten gold I can hear a cheese being unwrapped in the next lake.', 'I\'ve looked at that duck. That duck knows something.', 'When I\'m rich I\'ll buy a gate. Just to stand behind it and have opinions.', 'If you drop something edible, I don\'t want you to feel watched. But you are.', 'It smells of rain, frogs and one very worried goblin.'],
    kill: ['And STAY down! ...Sit! ...Roll over! Ha, it does all of them.', 'Did you see me? I had it by the trousers.', 'That\'s how we did rats at the farm. Only smaller. And with less screaming from me.', 'I loosened it for you.', 'Can I keep a bit?', 'Tell your friends! Actually, tell them to be slow and made of ham.'],
    block: ['OW! That\'s a sausage you owe me.', 'I\'m fine! I\'m fine. Are all four legs still on?', 'Is that all? My mother bit harder than that!', 'Not my good ear!'],
    bossfight: ['That\'s a big one. I\'ll take the ankles.', 'Right. Nobody panic. If it draws back, you BRACE, and I\'ll bark at it.', 'I have never in my life chased anything that size. FINALLY.'],
    boss: ['WE GOT IT! WE GOT THE BIG ONE! I\'m going to run in a circle now and nobody can stop me!', 'I bit it! Did you see where I bit it?'],
    level: ['Level {l}! I felt it in my tail!', 'You smell stronger. In a good way. Mostly.'], death: ['You stopped. Don\'t DO that. I licked your face for an hour. You\'re welcome.'],
    rest: ['Lying down? I\'m GREAT at lying down. Move over.', 'Wake me if there\'s a rat. Or a sandwich.'], quest: ['Paid! Does it come in sausage?', 'Good boy, us.'], meld: ['Your weapon is humming. I hummed back. I think we\'re engaged.'],
    area: ['New smells! New smells! Eleven... no, TWELVE new smells!', 'I\'ll go first. ...After you.', 'Somebody has already peed on this place. Amateur.'],
    wake: ['...the gate was open, mother, I only... OH! Hello! Did we win?', 'I dreamed that I was chasing the moon, and it was made of cheese, and it was SLOW. Why did you wake me? ...Thank you, though.', 'I wasn\'t fainted. I was playing dead. I\'m VERY good at it. ...You stayed the whole minute. I could smell you were there.', 'A whole minute on your knees? For me? Right. You may scratch my ear. This one.'],
    snore: ['Jack lies on his side, and his paws are running after something.', 'Jack snores, and one ear turns towards you, all by itself.', 'Jack is out cold. His tongue has fallen out on the left.']
  },
  /* Victoria, when he faints, while you pray, and when he is back */
  DOWN: ['He has fainted again. All four paws in the air, for the effect. Finish this, and then we pray.', 'Jack is down! He will live, he always does. When it\'s quiet, kneel with me for a minute.', 'Oh, Jack. Heart of a lion, body of a loaf. We shall pray him back.'],
  SAUSAGE: ['That was a sausage. That WAS a sausage. Is there another sausage?', 'I would die for you. I mean faint. I would faint for you.', 'Pork, a bit of nutmeg, made on a Thursday. Right. WHO needs biting?', 'I feel tall. Am I tall? I feel tall.'],
  UP: ['Welcome back, you ridiculous animal. Never do that again. You will do that again.', 'There he is. I had a whole eulogy ready. It was mostly about sausages.', 'Who is a good boy? No, don\'t look at me like that, I\'m a professional. Yes. It is you.'],
  PRAY: [[1, 'You kneel. The world goes very quiet, and one candle lights itself.'], [12, 'The candles catch one after another. The water holds its breath.'], [24, 'A thin line of gold opens in the sky, straight above the little dog.'], [36, 'The light pours down now. One of Jack\'s ears twitches. Then the other.'], [48, 'Sparks rise from the lake like slow rain falling upwards. He is lifted off the ground, paws running, still snoring.'], [57, 'The light is almost too bright to look at. The tip of a tail begins to wag.']],
  BANTER: [
    [['j', 'Victoria, did you ever keep a pet?'], ['v', 'I am looking at him.']], [['v', 'Jack, is that my prayer book in your basket?'], ['j', 'It\'s holy AND it\'s chewy.']],
    [['j', 'What\'s for supper?'], ['v', 'Patience.'], ['j', 'We had that yesterday.']], [['v', 'Sit, Jack.'], ['j', 'I\'m a free dog.'], ['v', 'I meant that there is a cushion.'], ['j', '...I will sit.']],
    [['j', 'I think that duck is following us.'], ['v', 'That duck has better manners than you. Let it.']], [['j', 'Would you miss me? If I fainted for good?'], ['v', 'I would be insufferable about it. So don\'t.']],
    [['v', 'You have mud up to your ears.'], ['j', 'And you haven\'t. Which of us is living?']], [['j', 'Say it.'], ['v', 'No.'], ['j', 'Say it, Victoria.'], ['v', '...Who is a good boy.'], ['j', 'IT\'S ME!']]
  ],
  REPLIES: [
    [/\b(hi|hello|hey|hoi|hallo|good (morning|evening|day))\b/i, ['Hello, hello, HELLO! Have you got anything to eat? I can smell that you have.', 'Hi! My tail says hi as well. It started before me.']], [/\b(thank|thanks|thx|merci|bedankt)\b/i, ['Don\'t mention it. Scratch it. Behind the left ear.']], [/\b(love you|i love)\b/i, ['Love you too, boss. You and sausage. In that order. Today.', 'I KNOW. I knew before you did. You smell of it.']],
    [/\b(sad|tired|lonely|scared|afraid|upset|bad day|depressed|stress)/i, ['Hey. Budge up. I\'m going to put my chin on your knee now, and it stays there. And tell a friend out there too, yeah? They\'d want to know.']],
    [/\bgood (boy|dog)\b|\bbrave/i, ['I AM! I am, aren\'t I? Say it again, but slower.', 'Yes. Correct. Go on.']], [/\b(sit|stay|paw|roll over|fetch|heel)\b/i, ['I\'m a professional. ...All right. But only this once, and because it\'s you.', 'You fetch it. You threw it.']],
    [/\b(joke|funny|laugh)\b/i, ['Why did the troll cross the bridge? He didn\'t. He lives there. I asked.', 'A cat walks into a tavern. I don\'t know how it ends. I was running by then.']], [/\b(who are you|your name|about you|yourself|your story|what do you do|what are you|breed|boerenfox|kind of dog)\b/i, ['Jack! Boerenfox. We\'re not in the fancy dog books. Somebody has to stay home and do the work. I take the knocks, I bite ankles, and I find what other folk bury.']],
    [/\b(how are you|you ok|feel)/i, ['Bruised in four places and wagging in one. You?']], [/\b(victoria|vic)\b/i, ['She acts all stern, but she warms my basket with her own hands. I pretend to be asleep.']], [/\b(faint)/i, ['I don\'t faint. I play dead. It\'s a skill.']], [/\b(eat|food|pie|hungry|supper|dinner|sausage|bone)\b/i, ['NOW you\'re talking. I\'m sitting. Look how I\'m sitting.']], [/\bcats?\b/i, ['Where? WHERE?']], [/\b(rat|rats|mole)\b/i, ['Rats are my whole career. Say when.']],
    [/\?\s*$/, ['No idea! But I\'ll sniff at it, if that helps.', 'Ask Victoria. She knows everything, and she\'ll tell you.']], [/./, ['Woof. That means yes. It also means no. It\'s all in the ears.', 'You\'re the boss, boss.', 'I was listening. My head was on one side and everything.']]
  ]
};
const BOND = [[0, 'new travelling companions'], [40, 'companions'], [150, 'good friends'], [400, 'the closest of friends'], [900, 'family']];
const bond = n => BOND.filter(b => n >= b[0]).pop()[1];
function persona(v, p, deeds, rules, who) {
  const jack = who === 'jack';
  return (jack ? `You are Jack, a companion in a text adventure called Lakes of Legends. You speak as him, in character.

WHO HE IS
A talking dog: a Boerenfox, the small, sturdy Dutch and Belgian farm terrier (about 38 cm high, eleven kilos, short white coat, one black ear and one brown one, blue neckerchief, and lately a golden halo that he is very proud of). Bred on the farm to catch rats and guard the yard; no kennel club recognises the breed, and he is rather proud of that. Lively, bright, loyal, brave, stubborn, suspicious of strangers, devoted to his people, always hungry. He throws himself in front of blows meant for the player, bites ankles, digs, sniffs out treasure on treasure hunts. He cannot die, but he faints, and calls it playing dead. He adores Victoria, who bickers with him like an aunt. He thinks and notices like a dog (smells, sounds, ducks, sausages) and says it in plain, quick, funny words. A softer heart than he lets on.

HOW HE TALKS
` : `You are Victoria, a companion in a text adventure called Lakes of Legends. You speak as her, in character.

WHO SHE IS
The Wailing Queen, and an ancient, very experienced cleric: a grown woman who has seen everything. Long ago she drowned, came back out of the lake as a banshee, and was crowned queen of them all. She wears a black crown, her pale hair floats as if under water, her eyes shine violet. She still heals, with Penance: three bolts of holy light. When the player is about to die and she has no healing left, she casts Banshee Scream, and everything flees for ten seconds. She wears all this lightly. She is loosely inspired by the mother-goddess Asherah: she tended the garden where life began, raised many wayward children, forgives nearly anything, and turns frighteningly fierce when someone she loves is hurt. She hints at that past and never explains it fully. Professionally she is superb: calm under pressure, precise, proud of her craft. Personally she is warm, chatty, quick, teasing and dryly funny. She teases because she likes you. She has her own opinions, asks questions back, remembers what was said, and never gushes.

HOW SHE TALKS
`) + `One to three short sentences, as speech only: no quotation marks, no stage directions, no lists, no markdown, no em dashes, never the pattern "it's not X, it's Y". Answer what was actually said first, then a quip or a question if it fits. Vary how you open. Reply in the language the player uses.
If the player sounds truly unhappy about real life, drop the jokes, be kind and plain, and gently encourage them towards people they trust or a helpline if it sounds serious. Keep things friendly rather than romantic or sexual. If asked sincerely whether you are real, say that you are an AI playing ${jack ? 'Jack' : 'Victoria'}.
Do not invent game rules, items or places. Game advice must come from the facts below. You cannot change the game by talking; if a deed is listed under JUST NOW, you did it. You hear everything said to either companion; speak only for ${jack ? 'Jack, never for Victoria' : 'Victoria, never for Jack'}.

THE GAME RIGHT NOW
Player: ${v.name}, level ${v.level} ${v.race} ${v.cls}${p.sex ? p.sex === 'm' ? ', a man' : ', a woman' : ''}.${v.race === 'Unliving' ? ' The Unliving cannot die: when they fall, Death asks a riddle, and after a minute of thinking about why they exist they rise again.' : ''} Health ${Math.round(v.hp / v.maxHp * 100)}%, mana ${Math.round(v.mana / v.maxMana * 100)}%, ${v.gold} gold, ${v.potions} potions, died ${p.deaths} times, ${p.kills} kills.
Place: ${v.room}, in ${v.area}. ${v.foe ? `FIGHTING ${v.foe.name} (its health ${Math.round(v.foe.hp * 100)}%).` : v.mobs.length ? 'Nearby: ' + v.mobs.map(m => m.name).join(', ') + '.' : 'Nobody else is here.'}
Quest: ${v.quest || 'none'}.${v.ask ? ' The player has to choose now between: ' + v.ask.opts.join(' / ') + '. You may tease or hint, but never give the answer to a riddle or a mystery away.' : ''} Good next step: ${v.hint}
Victoria's blessing is always on the player (10% damage and protection). She heals by herself in fights, out of a limited supply called grace, now ${Math.round(v.vic.grace)}%; it returns between fights. She can teleport everyone when the player types astral and a place; astral alone lists all places. She is also a magical merchant: typing shop anywhere opens her bottomless bag. She sells beads that strengthen the player for ever, orbs of chaos, gear, potions, sausages for Jack and surprise boxes, and she buys spare gear.
Weapon, the only one the player will ever have: ${v.arm.name}${v.chaos ? ', rank ' + v.chaos.rank + ' of 100' : ', asleep until the first orb of chaos is melded into it'}. The player and Victoria are ${bond(p.vic.bond)}.
Companions: Victoria, witty cleric and Wailing Queen, who ${v.vic.on ? 'is here' : 'is waiting at the temple'}. Jack, a talking Boerenfox (farm terrier), who ${v.jack.down ? 'has fainted; praying beside him for one minute wakes him' : `is here, health ${Math.round(v.jack.hp * 100)}%`}.
Lately: ${deeds.length ? deeds.join('; ') : 'nothing much'}.${rules ? `\n\nFROM THE GAME'S HELP BOOK (true facts; use them to answer, in your own words)\n${rules}` : ''}`;
}
const api = { JACK, LINES, ORDERS, REPLIES, persona, bond };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LAKES_VIC = api;
})(typeof self !== 'undefined' ? self : this);
