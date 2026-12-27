/* The help library. Pages are built from the game's own numbers, so they stay true when you change the balance.
   A topic: id, group, one-line summary, other words that find it, related topics, and body(p) with colour codes. */
(function (root) {
'use strict';
const build = api => {
const { S, W, RACES, CLASSES, RANKS, COLOURS, ORBS, SLOTS, F, SHORT, SOCIAL, COMPANIONS, RARE, meldCost, meldCap, DAMAGE, CHAOTIC, tierOf, paintHit, paintNum, HOUND } = api, tales = api.quests.TALES.length;
const cap = s => s[0].toUpperCase() + s.slice(1), num = n => Math.round(n).toLocaleString('en-US');
const area = id => W.AREAS.find(a => a.id === id), H = s => `{C${s}{x`, c = s => `{W${s}{x`;
const list = l => l.map(s => '  * ' + s).join('\n');
const table = (rows, w) => rows.map(r => '  ' + r.map((x, i) => i < r.length - 1 ? String(x).padEnd(w[i]) : x).join('')).join('\n');
const DIR = { n: 'north', s: 'south', e: 'east', w: 'west', u: 'up', d: 'down' };
/* the way from Eagle Plaza to a place in town, worked out from the map */
const way = tag => { const q = [[W.start, []]], seen = { [W.start]: 1 }; while (q.length) { const [id, path] = q.shift(), r = W.rooms[id]; if (r.tag === tag && r.area === 'mirrormere') return path.join(', '); for (const d in r.ex) { const to = r.ex[d]; if (!seen[to] && W.rooms[to].area === 'mirrormere') { seen[to] = 1; q.push([to, [...path, DIR[d]]]); } } } return ''; };
const KIND = {
  hit: k => `Strikes for ${k[4]} times a normal blow.`, open: k => `Strikes for ${k[4]} times a normal blow, or ${k[4] * 1.5} times when you start the fight with it.`,
  heal: k => `Heals ${k[4]}% of full health. Add a player's name to heal them.`, dot: k => `Hurts for ${k[4]} times a normal blow, every round for 5 rounds.`,
  weak: k => `Hits for 0.8 of a normal blow, and your foe does ${k[4]}% less damage for 6 rounds.`, stun: k => `Hits for ${k[4]} times a normal blow. 80% chance to stun a creature, 45% for a lake boss.`,
  area: k => `Strikes for ${k[4]} times a normal blow, and hits every other creature in the room for ${Math.round(F.splash * 100)}% of that. All of them will join the fight.`, panic: k => `Hits everything in the room for ${k[4]} of a normal blow (others ${Math.round(F.splash * 100)}% of that). They hit 20% less hard for 5 rounds, and two in three lose a turn or two.`,
  drain: k => `Hits for ${k[4]} times a normal blow and heals you for 40% of the damage, up to a quarter of your health.`, swing: k => `Always on. Gives a ${k[4] * 100}% chance of an extra blow every round.`,
  buff: k => { const n = { dmg: '% more damage', ward: ' points of protection', dodge: '% more dodging', swing: '% chance of an extra blow' }; return `For ${k[4].t} seconds: ${Object.keys(k[4]).filter(x => x !== 't').map(x => (x === 'ward' ? Math.round(k[4][x] * .7) : k[4][x]) + n[x]).join(' and ')}.`; }
};
const initials = n => n.split(' ').map(w => w[0]).join('');

/* every command: how to type it, what it does, and the page that explains it */
const COMMANDS = {
  look: ['look [who]', 'Look around, or at a creature or player.', 'moving'], map: ['map', 'Draw a map of this lake.', 'moving'], recall: ['recall', 'Return to Eagle Plaza from anywhere, for free.', 'moving'], travel: ['travel <lake>', 'Take the ferry from any dock.', 'moving'], astral: ['astral, or astral <place>', 'List every place Victoria can take you, or go there at once.', 'astral'], areas: ['areas', 'List all lakes and their levels.', 'lakes'],
  scan: ['scan', 'See who is around you, up to three places away in every direction.', 'moving'],
  kill: ['kill <who>', 'Attack. If there are two, use kill 2.rat.', 'fighting'], flee: ['flee', 'Run from a fight. Works 3 times in 4.', 'fighting'], consider: ['consider <who>', 'Judge how hard a creature is before you attack.', 'fighting'], quaff: ['quaff', 'Drink a healing potion.', 'healing'], wimpy: ['wimpy <percent>', 'Choose when you are warned about low health. It does not flee for you.', 'fighting'],
  cast: ['cast <skill> [who]', 'Use a skill. The word cast can be left out.', 'skills'], skills: ['skills', 'List your skills, their levels and short forms.', 'skills'], affects: ['affects', 'Show what is strengthening you and how long they last.', 'skills'],
  score: ['score', 'Show everything about your character.', 'stats'], rest: ['rest', 'Sit down and heal faster.', 'healing'], sleep: ['sleep', 'Heal fastest of all.', 'healing'], stand: ['stand', 'Get up again. Walking also does this.', 'healing'],
  inventory: ['inventory', 'Show what you carry.', 'gear'], equipment: ['equipment', 'Your whole outfit on one big screen: a picture of every piece, how good it is, and what to replace. "look self" does the same.', 'gear'], wear: ['wear <item>, or wear all', 'Put something on. "wear all" picks the best you have.', 'gear'], remove: ['remove <item>', 'Take something off.', 'gear'], get: ['get <item>, or get all', 'Pick things up from the ground.', 'gear'], drop: ['drop <item>', 'Put something down. It stays for five minutes.', 'gear'], autoloot: ['autoloot', 'Switch automatic pick-up on or off.', 'gear'],
  shop: ['shop', 'Open Victoria\'s bag, anywhere, and choose with the number keys.', 'shop'], list: ['list', 'In Tarn\'s shop: see what he sells. Anywhere else: the same as shop.', 'shop'], buy: ['buy <thing>', 'Buy by name, such as buy 5 potions or buy epic helm of might.', 'shop'], sell: ['sell <item>, or sell all', '"sell all" keeps anything better than what you wear.', 'shop'],
  quest: ['quest, quest abandon, or quest buy', 'Choose a quest, look at it or carry on with it, drop it, or spend quest points.', 'quests'], clues: ['clues', 'In a mystery: your notebook and the suspects.', 'mystery'], accuse: ['accuse <who>', 'In a mystery: name the thief. You can do this once.', 'mystery'], dig: ['dig', 'In a treasure hunt: dig here.', 'treasure'], dice: ['dice', 'Play twenty-one against Quill in the tavern.', 'dice'], brace: ['brace', 'Get ready for the great blow of a boss. b is enough.', 'bosses'], rank: ['rank', 'See or claim your next rank.', 'ranks'], choose: ['choose single, or choose dual <class>', 'Your choice at level 100.', 'level100'],
  weapon: ['weapon', 'Look at your weapon of Eternal Chaos.', 'chaos'], meld: ['meld, meld <colour>, or meld all', 'Feed orbs to your weapon, anywhere.', 'chaos'], orbs: ['orbs', 'Count your orbs and see the cost of the next meld.', 'chaos'], transmute: ['transmute <colour>', 'Turn all your other orbs into this colour, two for one.', 'chaos'],
  challenge: ['challenge', 'Fight a gladiator for quest points.', 'battlefield'], hire: ['hire <who>', 'Hire a companion for 40 kills.', 'companions'], victoria: ['victoria <anything>', 'Talk to Victoria. v is enough.', 'victoria'],
  jack: ['jack <anything>', 'Talk to Jack. j is enough.', 'jack'], reborn: ['reborn <race> [male or female]', 'Become somebody else. You keep everything you earned.', 'races'], pray: ['pray', 'Kneel for one minute to wake Jack when he has fainted.', 'jack'],
  who: ['who', 'List the players who are on.', 'talking'], say: ['say <words>', 'Speak to the room. A quote mark does the same: \'hello', 'talking'], tell: ['tell <player> <words>', 'Speak to one player in private.', 'talking'], reply: ['reply <words>', 'Answer the last tell.', 'talking'], gossip: ['gossip <words>', 'Speak to everyone on the lakes.', 'talking'], emote: ['emote <action>', 'Act something out, such as emote skips a stone.', 'talking'],
  follow: ['follow <player>', 'Walk along with someone. Without a name, stop.', 'groups'], group: ['group <player>', 'Share fights with someone who follows you.', 'groups'], gtell: ['gtell <words>', 'Speak to your group.', 'groups'], clan: ['clan create, invite, accept or leave', 'Found or join a clan.', 'clans'], clantalk: ['clantalk <words>', 'Speak to your clan.', 'clans'], title: ['title <words>', 'Words shown after your name.', 'talking'],
  alias: ['alias <word> <commands>', 'Make your own shortcut.', 'shortcuts'], unalias: ['unalias <word>', 'Remove a shortcut.', 'shortcuts'], art: ['art on, or art off', 'Show or hide the pictures.', 'settings'], hint: ['hint', 'Tells you what to do next.', 'start'], save: ['save', 'Save now. The game also saves you every minute.', 'settings'], quit: ['quit', 'Save and leave.', 'settings'], help: ['help <anything>', 'Open a page. Works for commands, skills, races, classes, lakes and creatures.', 'start']
};

const T = [];
const add = (id, group, title, sum, words, see, body) => T.push({ id, group, title, sum, words: words.split('|').filter(Boolean), see, body });

/* ---------- first steps ---------- */
add('start', 'First steps', 'Getting started', 'Your first ten minutes, step by step.', 'begin|beginner|new|newbie|tutorial|basics|how to play|introduction', ['fighting', 'healing', 'quests', 'roadmap'], () =>
`Lakes of Legends is a game of words. You type what you want to do and read what happens. The aim is to climb from level 1 to level 1,001 and become a Legend.

${H('Your first ten minutes')}
  1. You start on Eagle Plaza. Type ${c('look')} to see where you are.
  2. Type ${c('quest')} and choose one of the three with a number.
  3. Type ${c('astral reedmarsh')}. Victoria takes you there.
  4. Walk with ${c('n s e w')}. When you see a creature, type ${c('kill rat')}, or whatever it is called.
  5. In a fight, use your skill. Every class knows one from the start: see ${c('skills')}.
  6. When you are hurt, type ${c('rest')}. If you may lose the fight, ${c('quaff')} a potion or ${c('flee')}.
  7. Type ${c('wear all')} whenever you find better gear.
  8. When the quest is done you are paid at once, wherever you are. Type ${c('quest')} for the next.

Lost? Type ${c('hint')} at any moment. It always knows your next step. You can also ask Victoria: ${c('v what now')}.`);
add('roadmap', 'First steps', 'The road to 1,001', 'What opens up at which level.', 'milestones|goals|progress|path|what next|endgame|unlock|unlocks', ['levels', 'lakes', 'ranks', 'chaos'], p =>
`${table([['1', 'Your weapon of Eternal Chaos, the Reedmarsh, quests, the Battlefield and hired companions'], ['20', 'Quests may now send you after a lake boss'], ['100', 'Choose: master one class, or learn a second'], ...RANKS.map(r => [num(r[0]), `Rank: ${r[1]}, after defeating ${area(r[2]).boss[0]}`])].map(r => [`{Y${r[0].padEnd(7)}{x`, r[1]]), [0, 0])}

A new lake opens roughly every time you outgrow the last one: see ${c('help lakes')}. New skills arrive up to level 620: see ${c('skills')}.
You are level {Y${num(p.level)}{x.`);
add('moving', 'First steps', 'Moving around', 'Walking, the map, recall and the ferry.', 'move|walk|direction|directions|north|south|east|west|up|down|navigate|ferry|boat|dock|exits', ['town', 'lakes'], () =>
`Type ${c('n s e w u d')} or the whole word. The line "Exits" shows where you can go. On a keyboard with a number pad, 8 2 4 6 also walk.

${H('Long distances')}
${list([`${c('astral <place>')} is the fastest: Victoria teleports you from anywhere. See ${c('help astral')}.`, `${c('recall')} takes you to Eagle Plaza from anywhere. It is free, and does not work during a fight.`, `${c('travel <lake>')} takes the ferry, for free, from any dock. The town dock is ${way('dock')} of Eagle Plaza, and the first place of every lake is a landing.`, `The Ferrymaster takes you to a lake from 5 levels below its lowest level.`, `Every boss lair also has a way ${c('down')} into the next lake.`])}

Every lake is one winding path from the landing to the lair. Creatures get stronger as you go deeper.`);
add('astral', 'First steps', 'Astral travel', 'Victoria teleports you to any place, from anywhere.', 'teleport|teleportation|astral plane|astral travel|tp|fast travel', ['moving', 'victoria', 'lakes'], () =>
`Type ${c('astral')} to see every place Victoria can take you. Then type it with a name, or click the name on the web page.

${list([`${c('astral reedmarsh')}: the landing of a lake. A lake opens 5 levels below its lowest level.`, `${c('astral forge')}: a place in town. Also plaza, temple, shop, tavern, hall, battlefield and dock.`, `${c('astral heron shallows')}: any place you have already walked to, even next to a boss.`])}

It is free and works from anywhere, except during a fight. Victoria has to be with you: ${c('v come')}. Jack comes along, even when he has fainted.`);
add('town', 'First steps', 'Mirrormere, the town', 'Where everything is, and how to walk there.', 'mirrormere|places|where|plaza|city|temple|forge|hall|hall of legends|hub|home', ['shop', 'quests', 'chaos', 'battlefield'], () =>
`Nothing attacks you in town. All directions start at Eagle Plaza, where ${c('recall')} takes you.

${table([['temple', 'Temple of Still Water', 'heal at double speed'], ['shop', 'Tarn & Daughter', 'armour and potions'], ['forge', 'The Chaos Forge', 'melds surge more often here'], ['tavern', 'The Drowned Rat', 'hire a companion'], ['quest', 'The Hall of Legends', 'quests and ranks'], ['arena', 'The Battlefield Gate', 'gladiators and duels'], ['dock', 'The Long Dock', 'ferry to every lake']].map(([t, n, w]) => [`{Y${n.padEnd(23)}{x${way(t).padEnd(20)}`, w]), [0, 0])}`);
add('tips', 'First steps', 'Good advice', 'Small things that save a lot of time.', 'advice|tricks|strategy|hints', ['fighting', 'gear', 'shortcuts'], () =>
list([`Always carry a quest, and vary them: riddles, mysteries and tales pay as much as fighting. Each pays nearly a whole level below level 100, and more than one after that.`, `${c('consider')} a boss before you attack it.`, `Rest before you walk deeper, and keep five potions or more.`, `Creatures shown in {Rred{x attack you first, unless you are far above their level.`, `Spend gold: type ${c('shop')} anywhere. Armour in every slot helps more than one good sword, and beads work for ever.`, `Keep your weapon at the highest rank your level allows: ${c('meld all')}.`, `Start fights with skills that weaken or stun, then use your strongest attack.`, `Chain commands with a semicolon: ${c('kill rat;kick')}.`]));

/* ---------- fighting ---------- */
add('fighting', 'Fighting', 'Fighting', 'How rounds, blows and damage work.', 'fight|combat|battle|attack|round|rounds|dodge|aggressive|boss fight', ['damage', 'skills', 'healing', 'death'], () =>
`Type ${c('kill <who>')}. After that you strike by yourself, one round every two seconds. Your job is to choose skills.

${H('In a fight')}
${list([`Type a skill name, or its initials: ${c('mt')} for mind thrust. Each one takes two seconds, and up to four wait in line.`, `${c('quaff')} heals you. ${c('flee')} works 3 times in 4 and takes you to a neighbouring place.`, 'After every round you see a health bar for each creature that fights you: green, then yellow, then red. The top one is the one you aim at.', 'When several creatures attack at once, the ones you are not aiming at hit half as hard.', `The number in brackets is the damage. The words grow with it, from "tickle" all the way to CHAOTIC: ${c('help damage')}.`, `Some creatures cast spells. Spells hurt half as much again and cannot be dodged.`])}

${H('Levels matter')}
A foe above your level hits harder and takes less damage. ${c('consider <who>')} tells you what to expect. In the list of a room, {Yyellow{x creatures wait, {Rred{x ones attack you first, and {Mpink{x is the boss. The number behind a name is its level, and the tag tells you how it measures up to you: {W[{DWORTHLESS{W]{x teaches you nothing any more, {W[{3EASY{W]{x you will win, {W[{2HARD{W]{x bring potions, {W[{1SUICIDE{W]{x do not.

A creature returns ${F.respawn} seconds after it dies, a boss after ${F.bossRespawn / 60} minutes.`);
const hitWord = d => { const t = tierOf(d); return paintHit(DAMAGE[t][1].replace(/^.*\|(.*)\|.*$/, '$1'), t) + '{x'; };
add('damage', 'Fighting', 'The ladder of damage', 'Every damage word, from 0 to CHAOTIC.', 'damages|damage words|dam|chaotic|critical|critical hit|hits|annihilate|obliterate|scratch|graze|hardest blow', ['stats', 'chaos', 'fighting'], p => {
  const g = api.Game.prototype, s = g.stats(p), k = g.skills(p).filter(k => k.known && ['hit', 'open', 'drain'].includes(k.kind)).sort((a, b) => b.pow - a.pow)[0], row = (n, x, d = Math.round(x)) => `  ${n.padEnd(31)}${num(d).padStart(7)}   ${hitWord(d)}`;
  return `Every blow has a word, and the word depends on the damage alone. The same words are used when something hits you.

${DAMAGE.map((r, i) => `  {D${(i === CHAOTIC ? num(r[0]) + ' and up' : i ? `${num(r[0])} to ${num(DAMAGE[i + 1][0] - 1)}` : '0').padEnd(19)}${hitWord(r[0])}`).join('\n')}

CHAOTIC is the ultimate form of damage: one blow of ${num(DAMAGE[CHAOTIC][0])} or more. Only the strongest skills of heroes near the end of the road reach it, and mostly with a critical hit.

${H('You, against a foe of your level')}
${row('a normal blow', s.swing)}
${row('a critical blow', s.swing * 2)}${k ? '\n' + row(k.name, s.swing * k.pow) + '\n' + row(k.name + ', critical', s.swing * k.pow * 2) : ''}${p.top ? '\n' + row('your hardest blow ever', p.top) : ''}

${H('Climbing the ladder')}
${list(['Raise your weapon, and meld crimson for damage and golden for criticals.', `Buy might with quest points: ${c('help questpoints')}.`, `Learn the big skill of your class at level 600 to 620.`, 'Wear items "of might" and "of needles".'])}`;
});
add('skills', 'Fighting', 'Skills', 'Using them, short forms, mana and waiting time.', 'skill|spell|spells|cast|mana|cooldown|ability|abilities|magic|buff', ['classes', 'shortcuts', 'fighting'], p =>
`Skills are learned by themselves when you reach their level. Type the name: ${c('mind thrust')}. Or the initials: ${c('mt')}. Or part of it: ${c('cast mind')}. Outside a fight, add who it is for: ${c('mt rat')}.

${H('What it costs')}
${list(['Every active skill costs a share of your full mana. Mana returns slowly in fights and quickly while you rest.', 'After use, a skill needs a few rounds before it works again. A round is two seconds.', 'Skills marked "always active", such as second attack, cost nothing and work by themselves.'])}

${H('Kinds')}
${table([['damage', 'one strong hit'], ['weakens', 'your foe hits less hard for 6 rounds'], ['stuns', 'your foe may lose its next turns'], ['over time', 'hurts every round for 5 rounds'], ['steals life', 'damage that also heals you'], ['hits everything', 'every creature in the room, and all of them join in'], ['strengthens', 'makes you better for a while: see affects']], [14, 0])}

Every skill has its own page: ${c('help ' + CLASSES[p.cls].skills[0][0])}. See all of yours with ${c('skills')}.`);
add('healing', 'Fighting', 'Healing and potions', 'Resting, the temple, potions and healing skills.', 'heal|health|hp|rest|sleep|potion|potions|regen|regeneration|recover|hurt|quaff', ['death', 'shop', 'victoria'], p =>
`${H('Outside a fight')}, every three seconds you regain:
${table([['standing', '4% of your health and mana'], ['rest', '10%'], ['sleep', '16%'], ['in the temple', 'double']], [16, 0])}
Trolls and Lakeborn heal faster still. In a fight health does not return by itself, and mana returns at about 3.5%.

${H('Potions')}
${c('quaff')} heals 40% of your health at once, every three rounds at most. They cost ${num(5 + p.level * 2)} gold each at your level, creatures sometimes drop one, and you can carry 20. You have ${p.potions}.

${H('Others')}
Victoria heals you by herself when you are hurt, or when you ask: ${c('v heal me')}. She does it with three bolts of light, called Penance. She can only do so much in one fight: ${c('help victoria')}. Clerics, Psionicists and Lakewardens have healing skills of their own.`);
add('death', 'Fighting', 'Dying', 'What you lose, what you keep, and why the Unliving lose nothing.', 'die|dead|killed|respawn|lose|penalty|corpse', ['healing', 'fighting'], () =>
`When you die you wake in the Temple of Still Water with 30% of your health.

${H('You lose')} 25 points from the bar to your next level. You never lose a level.
${H('You keep')} everything else: gear, gold, orbs, potions, your quest and your weapon.

${c('rest')} in the temple first, because it heals twice as fast. On the Battlefield you lose nothing at all.

The Unliving do not die. Death asks them a riddle instead: ${c('help riddle')}.`);
add('riddle', 'Fighting', 'Death\'s riddle', 'What happens when an Unliving falls.', 'limbo|riddle of death|undead|undying|redeem|redemption|contemplate|rise|hourglass|deaths riddle', ['unliving', 'death', 'victoria', 'jack'], () =>
`One of the Unliving cannot die. When you fall, everything goes dark, and Death looks up from her clipboard.

  1. She asks you a riddle. Type the answer. You may try as often as you like, and a wrong answer costs nothing.
  2. Stuck? Say ${c('Victoria, help me please')} or ${c('Jack, help me please')}. Both keep helping until you have it.
  3. For another riddle, say ${c('another riddle')}.
  4. When you are right, you sit for one minute and think about why you exist. If you have a thought, type it. It will be remembered.
  5. You rise on the same spot, with half your health and no loss at all.

There is one price: whatever struck you down has healed completely in the meantime. For ${c('20')} seconds nothing attacks you first.`);
add('bosses', 'Fighting', 'Lake bosses', 'The master of every lake, and what they drop.', 'boss|lair|master|masters|unique|conquer|conquered', ['ranks', 'lakes', 'companions'], p =>
`Each lake ends in a lair with its master. A boss has ${F.bossHp} times the health of a normal creature, hits about half as hard again, and casts spells.

${H('The great blow')}
Now and then a boss draws back, and the text says so with {1>>>{x and {1<<<{x. You have four seconds.
${list([`Type ${c('brace')}, or just ${c('b')}. On the web page there is a button, and the B key works too. The blow then does less than a quarter, and your next hit is half as strong again.`, 'Or stun the boss, and the blow never comes.', 'Do nothing, and it hits you for more than three normal blows at once.'])}

${H('Rewards')}
${list(['Three orbs of chaos, six times the gold and three times the experience.', 'The first time: its own unique item, for certain. After that, 1 chance in 4.', 'Eight of them must fall before you can take the ranks.'])}

${table(W.AREAS.map(a => [`{Y${String(a.hi).padEnd(6)}{x${a.boss[0].padEnd(34)}`, p.slain[a.id] ? '{Gdefeated{x' : a.name]), [0, 0])}

Go in with full health and five potions or more, and think about hiring a shieldmate.`);
add('battlefield', 'Fighting', 'The Battlefield', 'Gladiators, duels and winning streaks.', 'arena|gladiator|gladiators|pvp|duel|duels|streak|challenge|sand', ['questpoints', 'groups'], p =>
`The Battlefield Gate is ${way('arena')} from Eagle Plaza. You lose nothing there if you fall, except your streak.

${H('Gladiators')}
Type ${c('challenge')}. A gladiator of your own level steps out. Every win earns 4 to 10 quest points, more as your streak grows, and closes your wounds. Each win also makes the next one tougher, up to 20 in a row. Fleeing ends the streak.

${H('Duels')}
On a shared server, two players can fight here with ${c('kill <player>')}. It is the only place where players can fight each other.

Your streak is ${p.streak}, your best is ${p.best}.`);

/* ---------- character ---------- */
add('classes', 'Your character', 'Classes', 'The six classes and what they are good at.', 'class|profession|job', ['level100', 'skills', 'races'], () =>
`${Object.keys(CLASSES).map(k => `{Y${cap(k).padEnd(12)}{x ${CLASSES[k].blurb}`).join('\n')}

Each class has ten skills (the Psionicist has thirteen, four of which hit everybody at once) and its own weapon of Eternal Chaos. Read more with ${Object.keys(CLASSES).map(k => c('help ' + k)).join(', ')}.
At level 100 you can add a second class: ${c('help level100')}.`);
add('races', 'Your character', 'Races', 'The seven races and their gifts.', 'race|species|gender|sex|male|female|man|woman|reborn|change race', ['classes', 'stats'], () =>
`${Object.keys(RACES).map(k => `{Y${cap(k).padEnd(10)}{x ${RACES[k].blurb}`).join('\n')}

Every race has men and women. The difference is only in the portrait.

You can become somebody else at any quiet moment, for free, and keep all you earned: ${c('reborn unliving male')}, or ${c('reborn elf female')}. The exact numbers are on each page, such as ${c('help troll')}.`);
add('levels', 'Your character', 'Levels and experience', 'What gives experience, and what stops it.', 'level|xp|exp|experience|leveling|levelling|gain|stuck', ['roadmap', 'quests', 'ranks', 'level100'], p =>
`The green bar shows how far you are to your next level. A full bar is always one level.

${H('What fills it')}
${list([`A creature of your own level: about ${F.killXp(1)}% below level 10, ${F.killXp(50)}% below level 100, ${F.killXp(500)}% after that.`, 'A finished quest: 90% below level 100, 160% after that.', 'A boss: three times a normal creature.', 'Stronger foes give up to half as much again. Foes far below you give less, and then nothing.', 'In a group everyone gets 70%, which is more in total.'])}

${H('If the bar stays at 99%')}
You have reached a gate: level 100 (${c('help level100')}) or the level of a rank (${c('help ranks')}). ${c('hint')} tells you what it wants.

Every level gives more health, mana and damage by itself. You are level ${num(p.level)}, at ${Math.floor(p.xp)}%.`);
add('level100', 'Your character', 'The choice at level 100', 'Master one class, or learn a second.', 'choose|dual|single|dual class|dualclass|mastery|master class|multiclass|100|remort', ['classes', 'levels'], p =>
`At level 100 you stop until you choose. ${p.mastery || p.cls2 ? 'You have already chosen.' : p.level < 100 ? `You are level ${p.level}, so this is still ahead.` : '{YIt is time to choose.{x'} {RIt cannot be undone.{x

${H('choose single')}
You master your own class: 20% more damage and 15% more health, for ever. Simple and strong.

${H('choose dual <class>')}
You learn every skill of a second class, up to your level. Your health, mana and damage become the average of both. More to do in a fight, and you can fill gaps: a Mage with a Cleric's healing, for example.`);
add('stats', 'Your character', 'Your numbers', 'What the lines of the score mean.', 'score|statistics|attributes|protection|armour class|ac|ward|blow|might|vigour', ['gear', 'questpoints', 'chaos'], () =>
`Type ${c('score')} to see them.

${table([['Health', 'at zero you die'], ['Mana', 'pays for skills'], ['Blow', 'damage of one normal hit, and how many you may land in a round'], ['Critical', 'chance of a hit for double damage'], ['Protection', 'the share of all damage you ignore, 75% at most'], ['Dodge', 'chance that a blow misses you'], ['Battlefield', 'wins in a row against gladiators']].map(r => [`{Y${r[0].padEnd(13)}{x`, r[1]]), [0, 0])}

${H('How to raise them')}
Health and mana grow with your level. Blow grows with your weapon, Protection with your armour in all ${Object.keys(SLOTS).length} slots. Quest points buy lasting ${c('might')} and ${c('vigour')}. Golden orbs raise Critical.`);
add('ranks', 'Your character', 'Ranks', 'From Champion to Legend: levels and bosses.', 'rank|champion|hero|paragon|exalted|ascendant|mythic|eternal|legend|title ranks|gate', ['bosses', 'levels', 'town'], p =>
`At certain levels you must prove yourself before you can rise further. Defeat the boss, then type ${c('rank')} in the Hall of Legends.

${RANKS.map((r, i) => `  {Y${num(r[0]).padEnd(7)}{x${r[1].padEnd(12)}${area(r[2]).boss[0]}${i < p.rank ? ' {G(yours){x' : p.slain[r[2]] ? ' {G(boss defeated){x' : ''}`).join('\n')}

Every rank gives 5 orbs, 40 quest points and a title before your name. You may defeat a boss early; it still counts.`);

/* ---------- gear ---------- */
add('chaos', 'Gear and magic', 'Your weapon of Eternal Chaos', 'The only weapon you will ever have, and how to make it grow.', 'chaos weapon|chaosweapon|weapon|weapons|eternal|staff|sword|greatsword|dagger|daggers|hammer|warhammer|grimoire|trident|meld|melding|forge|chaos forge|orb|orbs|transmute|chaos meld|surge|crimson|azure|verdant|golden|umbral', ['quests', 'bosses', 'shop', 'gear'], p =>
`You carry one weapon, from your first day to your last. It never breaks, is never lost and is never replaced. Yours is ${api.weapon(p)}. Type ${c('weapon')} to look at it.

${api.ARMS.ARMS[p.cls].lore}

${H('Waking it')}
It sleeps until you meld your first orb of chaos into it. Type ${c('meld')}. ${p.chaos ? '{G(done){x' : 'A finished quest gives two orbs.'}

${H('Making it stronger')}
Type ${c('meld')} anywhere outside a fight and choose a colour with the number keys, or ${c('meld all')} to use everything you have.
${list(['Every meld raises its rank by 1. One in ten surges and counts twice. At the Chaos Forge that is one in four.', 'Cost: 1 orb of one colour, and 1 more for every ten ranks. The last ranks cost 10.', `Limit: a quarter of your level, plus 3. At your level that is rank ${meldCap(p.level)}. The highest rank is 100.`, `Wrong colours? ${c('transmute azure')} turns every two orbs of other colours into one azure.`])}

${H('The five colours')}
${COLOURS.map(k => `  {${ORBS[k][0]}${k.padEnd(10)}{x${ORBS[k][1]}. The weapon ${api.ARMS.LOOK[k]}.`).join('\n')}
Crimson, azure, golden and umbral stop helping after 50 melds, verdant after 40. The rank itself always adds damage. The colour you meld most colours the name.

${H('Where orbs come from')}
${table([['a finished quest', '2'], ['a lake boss', '3'], ['a new rank', '5'], ['any other creature', '1, once in 20 kills'], ['quest points', '1 for 8 points: quest buy orb'], ['Victoria', num(S.PRICE.orb(p.level)) + ' gold: buy crimson orb']], [22, 0])}

${H('The six weapons')}
${table(Object.keys(CLASSES).map(k => [cap(k), 'the ' + api.ARMS.ARMS[k].name]), [13, 0])}
With two classes you keep the weapon of your first.
${p.chaos ? `\n{YYours is rank ${p.chaos.rank}.${p.chaos.rank < 100 ? ` The next meld costs ${meldCost(p.chaos.rank)} of one colour.` : ''}{x` : ''}`);
add('gear', 'Gear and magic', 'Armour and items', 'Finding, wearing and comparing gear.', 'equipment|item|items|armour|armor|loot|wear|inventory|slots|rare|epic|fine|affix|drop|pack', ['shop', 'chaos', 'stats'], () =>
`Creatures drop gear about once in three kills, and you pick it up by yourself. Type ${c('wear all')} to put on the best of what you carry. "Better than yours" is shown in green.

${H('Your outfit on one screen')}
Type ${c('equipment')}, ${c('eq')} or ${c('look self')}. Every piece has its picture, and its colour is its quality, here and everywhere in the game: {wgrey{x is common, {Ggreen{x is fine, {Ccyan{x is rare, {Mpink{x is epic. The bar compares it with your own level: a short one has been outgrown. What Victoria sells as "blessed" is common gear of your level. The metal follows the name, so ember-forged things burn.

${H('Slots')}
${Object.keys(SLOTS).join(', ')}. An empty slot costs you protection, so fill them all.

${H('What makes an item good')}
Its level first, then its quality:
${table([['common', 'no extras'], ...RARE.slice(1).map((r, i) => [r[1].trim(), `${Math.round((r[2] - 1) * 100)}% stronger, and ${i === 2 ? 'two bonuses' : 'one bonus'} of ${r[3]}%`])], [10, 0]).replace('fine ', '{gfine {x').replace('rare ', '{Crare {x').replace('epic ', '{Mepic {x')}
Bonuses: might is damage, vigour is health, wells is mana, needles is critical, wards is protection.

You can wear items up to 5 levels above your own. Your pack holds 40 things. Extra items fall to the ground and vanish after five minutes.`);
add('shop', 'Gear and magic', 'The shop and gold', 'Victoria\'s bag: what to spend gold on, prices, selling.', 'buy|sell|gold|money|store|price|prices|cost|tarn|shopping|rich|bead|beads|bracelet|bag|merchant|sausage|candle|surprise|spend', ['gear', 'chaos', 'victoria', 'jack'], p =>
`Victoria carries a bottomless bag. Type ${c('shop')} anywhere outside a fight and choose with the number keys. You can also buy by name, and ${c('sell all')} works anywhere too.

${H('Beads: stronger for ever')}
${table(Object.keys(S.BEADS).map(k => { const n = p.beads[k] || 0; return [`buy ${k}`, `+${S.BEADS[k][1]}${S.BEADS[k][2]}. You have ${n}${n < S.BEAD_MAX ? `; the next costs ${num(S.beadCost(n))}` : ', all of them'}`]; }), [15, 0])}
You can have ${S.BEAD_MAX} of each. Every bead costs more than the one before it: the first ${num(S.beadCost(0))} gold, the tenth ${num(S.beadCost(9))}, the last ${num(S.beadCost(S.BEAD_MAX - 1))}.

${H('Everything else, at level ' + num(p.level))}
${table([['buy crimson orb', num(S.PRICE.orb(p.level)) + ` gold, any colour, from level ${S.ORB_LEVEL}`], ['buy helm', num(F.gearCost(p.level)) + ' gold for plain armour'], ['buy outfit', 'new plain gear for every slot that has fallen behind'], ['buy fine helm', num(F.gearCost(p.level) * S.TIERS.fine[1]) + ' gold, one power'], ['buy rare helm', num(F.gearCost(p.level) * S.TIERS.rare[1]) + ' gold, one stronger power'], ['buy epic helm', num(F.gearCost(p.level) * S.TIERS.epic[1]) + ' gold, two powers'], ['buy 5 potions', num(S.PRICE.potion(p.level)) + ' gold each'], ['buy sausage', num(S.PRICE.sausage(p.level)) + ` gold: heals Jack, who bites half as hard again for ${S.TREAT} fights`], ['buy candle', num(S.PRICE.candle(p.level)) + ' gold: fills Victoria\'s grace at once'], ['buy surprise', num(S.PRICE.surprise(p.level)) + ' gold: a box. Anything could be in it']], [17, 0])}
You choose the power of fine, rare and epic things: ${c('buy epic helm of might')}. The powers are might, vigour, wells, needles and wards.

${H('Selling')}
${c('sell all')} sells what you do not need and keeps anything better than you wear. You get a quarter of the plain price, and more for finer things.

Tarn & Daughter, ${way('shop')} from Eagle Plaza, sells plain gear and potions for the same prices, for when Victoria is waiting at the temple.

${H('Gold comes from')} creatures, bosses (six times as much), quests and selling. Halflings find half as much again.`);

/* ---------- town life ---------- */
add('quests', 'Quests and allies', 'Quests', 'Taking them, finishing them, and what they pay.', 'quest|questmaster|mission|missions|task', ['questpoints', 'chaos', 'levels'], p =>
`Type ${c('quest')}, wherever you are. The page from the Questmaster's ledger shows three quests: one fight, and two of another kind. Choose with a number. When you finish, you are paid on the spot.

${H('The kinds')}
${table([['Hunt', 'defeat three to five creatures of one kind, or a lake boss'], ['Riddles', 'three right answers: help riddles'], ['Mystery', 'find the thief among five suspects: help mystery'], ['Treasure hunt', 'a clue, Jack\'s nose and a spade: help treasure'], ['Tale', 'a story in which you decide what happens: help tales']], [15, 0])}

${H('Good to know')}
${list([`${c('quest')} again shows what to do next, and carries on where you were.`, `The hint line and ${c('hint')} always name the next step.`, `Too hard, or not in the mood? ${c('quest abandon')} costs nothing.`])}

${H('It pays')}
${list(['most of a level (90%), and more than a level after level 100 (160%)', '10 to 15 quest points, and 8 more for a boss', `two orbs of chaos and ${num(F.gold(p.level) * 12)} gold at your level`, 'up to a third more when you do it beautifully: no wrong riddles, a hard case solved, a wise ending'])}
${p.quest ? `\n{YYour quest: ${api.Game.prototype.questText(p.quest)}.{x` : 'You have no quest now.'}`);
add('riddles', 'Quests and allies', 'Riddles', 'Three right answers from somebody odd.', 'riddle|sphinx|heron|toad', ['quests', 'tales'], () =>
`Somebody on the lake will only sign your page after three right answers. Choose with a number. You can walk away and come back.

${list(['A wrong answer costs 15% of your health, and you get another riddle. It never kills you.', 'Victoria can strike out two wrong answers, once in every quest.', 'Jack also has suggestions. Jack has never been right.', 'No mistakes at all pays a quarter more.'])}`);
add('mystery', 'Quests and allies', 'Mysteries', 'A theft, four witnesses, five suspects.', 'mysteries|detective|thief quest|clues|witness|witnesses|suspect|suspects|accuse', ['quests', 'town'], () =>
`Something has been stolen in Mirrormere. Four witnesses are spread over the town, and each of them noticed one thing about the thief.

  1. Walk around, or let Victoria take you. A witness talks to you as soon as you come in.
  2. ${c('clues')} shows what you know, next to the five suspects.
  3. ${c('accuse')} when you are sure. You can only do that once.

${H('The hard cases')}
After your first case, one of the four witnesses may be mistaken. You are told when that is so. Then the thief fits exactly three of the four clues, and nobody else fits more than two.`);
add('treasure', 'Quests and allies', 'Treasure hunts', 'Read the clue, follow Jack\'s nose, dig.', 'treasure hunt|map quest|dig|digging|chest|warmer|colder', ['quests', 'jack'], () =>
`The clue is a line from the description of one place on the lake. Find the place where those words are written, and type ${c('dig')}.

${list(['Jack tells you whether you are getting warmer or colder.', 'You have four tries for each half of the map. A wrong hole may annoy somebody.', 'The first hole gives you the second half, and the second gives you the chest.', 'The chest has a lock, and there is more than one way to open it. Some classes know a better one.'])}`);
add('tales', 'Quests and allies', 'Tales', 'Stories in which you decide.', 'tale|story|stories|choice|choices|goose|surprise|surprises|event|events', ['quests', 'riddles'], p =>
`A tale is a quest that you talk, think and gamble your way through. You choose what to do with a number, and the choice is yours to live with: some people remember it, and turn up again later.

${list(['Options marked "risky" can go wrong.', 'Your class can open an option that others never see.', 'If you walk away or a fight breaks out, quest takes you back to the same page.'])}

${H('Surprises')}
Odd things also happen on the road, in every lake. Answer with a number, or just walk on. Ignoring them costs nothing.

You have finished ${p.story.told.length} of ${tales} tales. When you have done them all, you can play them again and choose differently.`);
add('dice', 'Quests and allies', 'Dice in the tavern', 'Twenty-one against Quill.', 'gamble|gambling|tavern game|twenty-one|21|bet', ['shop', 'companions'], p =>
`Quill plays dice in the Drowned Rat. Type ${c('astral tavern')} and ${c('dice')}. At your level the stake is ${num(Math.max(5, Math.round(F.gold(p.level) * 4)))} gold.

You both roll a ten-sided die as often as you like. Closest to twenty-one wins, and whoever goes over is out. You go first. Quill stops at seventeen or more. A draw gives you your stake back.`);
add('questpoints', 'Quests and allies', 'Quest points', 'How to earn them and what to buy.', 'qp|quest points|points|might|vigour|train|training', ['quests', 'battlefield', 'ranks'], p =>
`You have {Y${num(p.qp)}{x quest points. Spend them in the Hall of Legends with ${c('quest buy <thing>')}.

${table([['orb', '8 points', 'a random orb of chaos'], ['might', `${20 + p.might * 3} points`, `+1% damage for ever (you have ${p.might}%)`], ['vigour', `${20 + p.vigour * 3} points`, `+1% health for ever (you have ${p.vigour}%)`]], [9, 12, 0])}
Might and vigour cost 3 more each time, and stop at 30%.

${H('You earn them from')} quests (10 or more), gladiators (4 to 10) and ranks (40).`);
add('victoria', 'Quests and allies', 'Victoria', 'What she does, and how to talk to her.', 'vic|banshee queen|wailing queen|banshee|psychic scream|banshee scream|penance|companion victoria|cleric companion|chat with victoria|quiet', ['jack', 'companions', 'healing'], p =>
`The Wailing Queen, and a cleric with a long past and an opinion about everything. She drowned once, and came back with a crown. She travels with you for free, and never leaves unless you ask.

Her blessing is always on you: 10% more damage and some protection. It never wears off. She can also teleport you anywhere: ${c('help astral')}. And she is a merchant, with a shop in her handbag: type ${c('shop')}, or see ${c('help shop')}.

${H('In a fight')}
${list(['She wails now and then, for half a blow, and one wail in five makes your foe hit 15% less hard for a moment.', 'She heals with Penance: three bolts of holy light, one after the other.', 'When you are above 75% health, with enough grace left, she throws Penance at your foe instead. That takes no grace, but her next small heal has to wait a moment.', 'She heals Jack with Penance as well. That is free, and never delays yours. You can ask for it too: v heal jack.', 'Below 60% health she heals you a little, by herself, every few rounds.', 'Below 28% she gives you a big heal, by herself.', 'All of that comes out of her grace, the bar in her panel. A small heal takes 10 of the 100, a big one 35, and one you ask for 20.', 'When her grace is used up she cannot heal until the fight is over. It comes back in about two and a half minutes, and in one when you rest.', 'She stays out of duels and gladiator fights.'])}

${H('Banshee Scream')}
When you are below 25% health and she has no healing left, or it is not ready yet, she screams. Everything in the room flees to the places next door, for ${api.UNDEAD.AWAY} seconds. Then it comes back, and it is not happy. Use the time: ${c('quaff')}, or walk away. Her voice needs ${api.UNDEAD.REST} seconds before she can do it again. You can also ask her: ${c('v scream')}.

${H('Talking')}
Type ${c('v')} and anything you like: ${c('v how do I get a chaos weapon?')} On the web page you can also press the Victoria button, and then just type.

${H('She understands')}
${table([['v heal me', '40% of your health, or 15% in a fight'], ['v take me to the forge', 'she teleports you'], ['v wait here', 'she goes to the temple'], ['v come', 'she joins you again'], ['v what do you sell?', 'she opens the shop'], ['v sell my stuff', 'she buys what you do not need'], ['v be quiet', 'she only speaks when spoken to'], ['v talk more', 'she chatters again']], [24, 0])}

On the web page these have their own keys: ${c('help shortcuts')}.

The more you talk and fight together, the closer you become, and the better she heals. ${p.vic && p.vic.on ? '' : 'She is waiting at the temple now.'}`);
add('jack', 'Quests and allies', 'Jack', 'What he does, and how to wake him when he faints.', 'faint|fainted|fainting|pray|prayer|praying|resurrect|resurrection|revive|dog|boerenfox|terrier|hond', ['victoria', 'fighting', 'companions'], p =>
`Jack is a Boerenfox: the small white farm terrier of Holland and Flanders, with a black ear, a brown ear, a golden halo and no fear of anything smaller than a barn. He talks, and nobody has ever managed to stop him. He is always with you, for free.

${H('What he does')}
${list(['He jumps in front of you. One blow in four lands on him instead.', `He bites along in most rounds. Right after a skill of yours he follows your lead, and bites more than twice as hard. So keep using your skills.`, `He lands the killing blow. As soon as a creature is below ${HOUND.end * 100}% health, or a boss below ${HOUND.boss * 100}%, he leaps in. Also when your own blow would finish something that was already hurt. The kill, the experience and the loot stay yours.`, `When you use an area skill he gets the zoomies: he bites everything in the fight, and finishes whatever is nearly dead.`, 'On a treasure hunt he smells whether you are getting warmer.', 'He digs through pockets. After one kill in eight he finds gold or a potion.', 'He heals by himself between fights, and twice as fast in the temple. In a fight Victoria heals him with Penance, and that never costs grace.', 'He stays out of duels and gladiator fights.'])}

${H('He faints')}
Jack cannot die, and he does not faint easily. The great blow of a boss hits him too, unless you ${c('brace')}: then he hides behind you. When his health runs out he faints, with an alarm you cannot miss, and he does nothing until you bring him back.
  1. Finish the fight.
  2. Type ${c('pray')}, and stay with him for one minute.
  3. If you must stop, the prayer goes on later from where you were.
While you pray nothing attacks you first, and you heal as if you were resting.

${H('Talking')}
Type ${c('j')} and anything you like: ${c('j who is a good boy?')}
${p.jack ? p.jack.down ? '{YHe has fainted now.{x' : `He is at ${Math.round(p.jack.hp * 100)}% health.` : ''}`);
add('companions', 'Quests and allies', 'Hired companions', 'Three sellswords in the tavern.', 'companion|hire|sellsword|shieldmate|healer|mercenary|tavern|drowned rat|brann|oona|quill|pet', ['victoria', 'bosses', 'shop'], p =>
`In the Drowned Rat (${way('tavern')} from Eagle Plaza) you can hire one helper at a time, besides Victoria and Jack. At your level that costs ${num(40 + p.level * 14)} gold, and lasts 40 kills.

${table([['hire shieldmate', 'Brann. You take a third less damage. Best for bosses.'], ['hire healer', 'Oona. Heals 5% of your health every round.'], ['hire sellsword', 'Quill. One extra blow a round, at three quarters strength.']], [18, 0])}

Hiring another one replaces the first.${p.comp ? ` ${COMPANIONS[p.comp.k][0]} is with you for ${p.comp.n} more kills.` : ''}`);
add('talking', 'Quests and allies', 'Talking to players', 'say, tell, gossip, emotes and titles.', 'chat|talk|communication|channels|social|socials|emotes|players|multiplayer|friends', ['groups', 'clans', 'victoria'], () =>
`On the web page you play with Victoria and Jack. Other players are there when somebody runs the game as a server.

If you say something while alone, Victoria answers.

${H('Gestures')}
${Object.keys(SOCIAL).join(', ')}. For anything else: ${c('emote skips a stone')}.`);
add('groups', 'Quests and allies', 'Groups', 'Fighting together on a shared server.', 'party|team|grouping|coop', ['talking', 'clans', 'fighting'], () =>
`  1. Stand in the same place, and let your friend type ${c('follow <you>')}.
  2. Type ${c('group <friend>')}.
  3. Followers now walk and travel with you.

Everyone in the group who is present shares in every kill: 70% of the experience and gold each, and it counts for everyone's quest. Healing skills work on friends: ${c('cure anna')}.`);
add('clans', 'Quests and allies', 'Clans', 'Founding and joining a clan.', 'guild|guilds', ['groups', 'talking'], () =>
`Founding a clan costs 5,000 gold: ${c('clan create Salty Dogs')}. Members invite others with ${c('clan invite <player>')}, who then type ${c('clan accept')}. The name of your clan is shown behind yours.`);

/* ---------- the world ---------- */
add('lakes', 'The world', 'The thirteen lakes', 'Levels, names and masters of every lake.', 'lake|area|areas|zones|zone|world|where to hunt|hunt|hunting', ['astral', 'bosses', 'roadmap'], p =>
`${W.AREAS.map(a => `  ${p.level < a.lo - 5 ? '{D' : p.level >= a.lo && p.level < a.hi ? '{G' : '{w'}${(a.lo + ' to ' + a.hi).padEnd(13)}${a.name.padEnd(24)}astral ${a.id}${p.slain[a.id] ? '  (conquered)' : ''}{x`).join('\n')}

{GGreen{x fits your level, {Dgrey{x is still closed to you. Each lake has a page of its own, such as ${c('help ' + W.AREAS[0].id)}.`);

/* ---------- comfort ---------- */
add('shortcuts', 'Commands and settings', 'Shortcuts and aliases', 'Type less: initials, number keys, your own words.', 'shortcut|keybind|keybinds|keybinding|keyboard|bind|binds|aliases|short|macro|macros|abbreviation|semicolon|keys|hotkey|hotkeys|initials', ['skills', 'commands'], p =>
`${H('Built in')}
${list([`Skills of two words or more work by their initials: ${c('mt')} is mind thrust. In a fight these win over other commands.`, `Commands can be cut short: ${c('inv')}, ${c('eq')}, ${c('k rat')}.`, `Chain up to ten with a semicolon: ${c('astral forge;meld')}.`, `On the web page, keys 1 to 9 press the buttons above the command line while it is empty.`])}

${H('Keys, on the web page')}
You never have to click first. While the text field is empty, the numpad walks. A letter starts typing, Enter sends it, and then the numpad walks again.
${table([['numpad', '8 2 4 6 walk, 9 up, 3 down, 5 look'], ['1 to 9', 'your choices, or the buttons above the command line'], ['F1', 'Victoria heals you'], ['F2', 'Victoria\'s shop'], ['F3', 'astral: where Victoria can take you'], ['F4', 'scan: who is nearby'], ['F6', 'sell what you do not need'], ['F7', 'talk to Victoria: type, then Enter'], ['F8', 'ask Victoria for advice'], ['F9', 'meld orbs into your weapon'], ['F10', 'talk to Jack, or pray for him when he has fainted'], ['B', 'brace, when a boss takes a deep breath'], ['up, down', 'what you typed before'], ['Esc', 'clear the text field']], [10, 0])}

${H('Your own')}
${table([['alias zap cast mind thrust', 'now zap does it, and zap rat works too'], ['alias go kill rat;kick', 'several commands in one word'], ['alias', 'show them all'], ['unalias zap', 'remove one']], [30, 0])}
You can have forty, and they are saved with your character. You have ${Object.keys(p.alias).length}. On the web page the Shortcuts button does the same.`);
add('commands', 'Commands and settings', 'All commands', 'Every command, in one list.', 'command|command list|all|list of commands|verbs', ['shortcuts', 'start'], () =>
`${Object.keys(COMMANDS).sort().map(k => `  {W${k.padEnd(11)}{x${COMMANDS[k][1]}`).join('\n')}

${H('Short forms')}
${Object.keys(SHORT).filter(k => k.length < SHORT[k].length).map(k => `${k} = ${SHORT[k]}`).join(', ')}.`);
add('settings', 'Commands and settings', 'Settings and saving', 'Text size, pictures, warnings, and how you are saved.', 'setting|options|option|config|font|text size|save|saving|pictures|art|colour|color|voice|sound|quit|leave|logout', ['shortcuts', 'victoria'], p =>
`${H('Saving')}
The game saves you every minute, at every level and when you leave. On the web page your characters are kept in your browser and with your Claude account.

${H('On the web page')}
A- and A+ change the size of the text. If your browser offers it, Victoria has a Voice button.

${H('Commands')}
${table([['art off', `hide the pictures (now ${p.opt.art === false ? 'off' : 'on'})`], ['autoloot', `pick up gear by yourself (now ${p.opt.loot ? 'on' : 'off'})`], ['wimpy 30', `warn me below 30% health (now ${p.opt.wimpy}%)`], ['title the Brave', 'words after your name']], [18, 0])}`);

/* ---------- one page for each race, class, lake, skill and creature ---------- */
const extra = {};
const put = (id, title, see, body) => { const k = id.toLowerCase(); if (!Object.hasOwn(extra, k)) extra[k] = { id: k, title, see, body }; };
const pc = x => x === 1 ? 'average' : `${x > 1 ? '+' : ''}${Math.round((x - 1) * 100)}%`;
for (const k in RACES) { const r = RACES[k]; put(k, cap(k), k === 'unliving' ? ['riddle', 'races', 'classes'] : ['races', 'classes'], () => `${r.blurb}\n\n${table([['Health', pc(r.hp)], ['Damage', pc(r.dmg)], ['Mana', pc(r.mana)], ...(r.crit ? [['Critical', `+${r.crit} points`]] : []), ...(r.regen ? [['Healing', `${r.regen} times as fast outside fights`]] : []), ...(r.gold ? [['Gold', pc(r.gold)]] : []), ...(r.xp ? [['Experience', pc(r.xp)]] : [])], [13, 0])}`); }
for (const k in CLASSES) { const q = CLASSES[k]; put(k, cap(k), ['classes', 'skills', 'level100'], p => `${q.blurb}\n\n${table([['Health', pc(q.hp)], ['Damage', pc(q.dmg)], ['Mana', pc(q.mana)], ...(q.crit ? [['Critical', `+${q.crit} points`]] : []), ['Weapon', 'the ' + api.ARMS.ARMS[k].name]], [15, 0])}\n\n${H('Skills')}\n${q.skills.map(s => `  {Y${String(s[1]).padEnd(5)}{x${s[0].padEnd(21)}${KIND[s[2]](s)}`).join('\n')}\n\nEach one has its own page: ${c('help ' + q.skills[0][0])}.`); }
const who = {}; for (const k in CLASSES) for (const s of CLASSES[k].skills) (who[s[0]] = who[s[0]] || []).push([k, s]);
for (const n in who) { const s = who[n][0][1], b = who[n]; put(n, cap(n), ['skills', ...b.slice(0, 2).map(x => x[0])], () => `${b.length === 1 ? `Learned by the ${cap(b[0][0])} at level ${s[1]}. ${KIND[s[2]](s)}` : b.map(([k, t]) => `Learned by the ${cap(k)} at level ${t[1]}. ${KIND[t[2]](t)}`).join('\n')}${s[2] === 'swing' ? '\n\nYou do not have to type anything.' : `\n\n${table([['Mana', `${s[3]}% of your full mana`], ['Ready again', `after ${s[5]} round${s[5] === 1 ? '' : 's'}, ${s[5] * 2} seconds`]], [14, 0])}\n\nType ${c(n)}${n.includes(' ') ? `, or just ${c(initials(n))}` : ''}${['heal', 'buff'].includes(s[2]) ? '' : `. To start a fight with it: ${c(n + ' rat')}`}.`}`); }
for (const a of W.AREAS) {
  const lv = i => Math.round(a.lo + (a.hi - a.lo) * i / 4), page = p => `${a.intro}\n\n${table([['Levels', `${a.lo} to ${a.hi}`], ['Opens at', `level ${Math.max(1, a.lo - 5)}`], ['Get there', `astral ${a.id}, or the ferry: travel ${a.id}`], ['Places', `${a.rooms.length}, from landing to lair`]], [12, 0])}\n\n${H('Creatures, from landing to lair')}\n${a.mobs.map((m, i) => `  ${m[0].padEnd(30)}about ${String(lv(i)).padEnd(6)}${[m[2].includes('a') ? 'attacks first' : '', m[2].includes('c') ? 'casts spells' : ''].filter(Boolean).join(', ')}`).join('\n')}\n\n${H('Master')}\n  ${a.boss[0]}, level ${a.hi}. Drops: ${a.boss[2]}.${p.slain[a.id] ? ` {GDefeated ${p.slain[a.id]} time${p.slain[a.id] > 1 ? 's' : ''}.{x` : ''}`;
  put(a.id, a.name, ['lakes', 'bosses'], page); put(a.name, a.name, ['lakes', 'bosses'], page); put(a.name.replace(/^The /, ''), a.name, ['lakes', 'bosses'], page);
  const beast = (n, line, l, f, boss) => put(n.replace(/^(an?|the) /i, ''), cap(n), [a.id, 'fighting'], () => `${line}\n\nLives in ${a.name}, ${boss ? `in the lair at the very end. Level ${l}` : `around level ${l}`}.${f.includes('a') ? ' It attacks first.' : ''}${f.includes('c') ? ' It casts spells.' : ''}${boss ? `\nDrops ${a.boss[2]}. See ${c('help bosses')}.` : ''}`);
  a.mobs.forEach((m, i) => beast(m[0], m[1], lv(i), m[2])); beast(a.boss[0], a.boss[1], a.hi, 'c', true);
  for (const w of a.boss[0].split(' ')) if (w.length > 4 && !/captain|queen|lakes/i.test(w)) extra[w.toLowerCase()] = extra[w.toLowerCase()] || extra[a.boss[0].replace(/^the /i, '').toLowerCase()];
}

/* ---------- finding a page ---------- */
const byId = {}; for (const t of T) byId[t.id] = t;
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
const command = s => Object.hasOwn(COMMANDS, s) ? s : Object.hasOwn(SHORT, s) && Object.hasOwn(COMMANDS, SHORT[s]) ? SHORT[s] : null;
function find(q, p) {
  q = norm(q).replace(/^(the|an?|about) /, ''); if (!q) return null; q = api.raceOf(q) || q; /* old names of races too */
  if (Object.hasOwn(byId, q)) return byId[q]; if (Object.hasOwn(extra, q)) return extra[q];
  const t = T.find(t => t.words.includes(q)); if (t) return t;
  const cm = command(q); if (cm) return byId[COMMANDS[cm][2]];
  const mine = p ? [p.cls, p.cls2].filter(Boolean) : [], sk = Object.keys(who).filter(n => n.includes(' ') && initials(n) === q); if (sk.length) return extra[sk.find(n => who[n].some(x => mine.includes(x[0]))) || sk[0]];
  if (q.length < 3) return null; const one = q.replace(/s$/, '');
  return T.find(t => t.id.startsWith(one) || t.words.some(w => w.startsWith(one))) || extra[Object.keys(extra).find(k => k.startsWith(q))] || extra[Object.keys(extra).find(k => k.includes(q))] || null;
}
/* pages whose text mentions the words, best first */
function search(q, p) {
  const ws = norm(q).split(' ').filter(w => w.length > 2); if (!ws.length) return [];
  const score = (t, x) => { const head = norm(`${t.id} ${t.title} ${(t.words || []).join(' ')} ${t.sum || ''}`), text = norm(t.body(p)); let s = 0; for (const w of ws) { const v = (head.includes(w) ? 10 : 0) + Math.min(5, text.split(w).length - 1); if (!v) return 0; s += v; } return s - x; };
  const seen = {}; return [...T.map(t => [t, score(t, 0)]), ...Object.values(extra).map(t => [t, score(t, 3)])].filter(x => x[1] > 0 && !seen[x[0].title] && (seen[x[0].title] = 1)).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]);
}
/* pages that help with a question asked in plain words */
const SKIP = new Set('all new where leave talk short quiet gain home list keys up down what next friends social tell say who points sound voice master up north south east west drop cost level gate item items task pack pet option begin introduction hurt heal rest wear buy sell lose dead die killed hit save save title start hint help look rich lake moving talking'.split(' '));
function about(text) {
  const s = ` ${norm(text)} `, has = w => s.includes(` ${w} `) || s.includes(` ${w}s `), l = [];
  const len = t => Math.max(0, ...[t.id, ...t.words].filter(w => (!SKIP.has(w) || /\b(how|what|when|where|why|which|can i|do i)\b/.test(s)) && has(w)).map(w => w.length + (SKIP.has(w) ? 0 : 20)));
  for (const t of T) { const n = len(t); if (n && t.id !== 'victoria' && t.id !== 'commands') l.push([t, n]); }
  for (const k in extra) if (k.length > 4 && has(k)) l.push([extra[k], k.length + 25]);
  return l.sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
}
function text(t, p) {
  const cs = Object.keys(COMMANDS).filter(k => COMMANDS[k][2] === t.id);
  return `{Y== ${t.title} =={x\n\n${t.body(p).replace(/^\n+|\s+$/g, '')}\n` + (cs.length && t.id !== 'commands' ? `\n${H('Commands')}\n${cs.map(k => `  {W${COMMANDS[k][0]}{x\n      ${COMMANDS[k][1]}`).join('\n')}\n` : '') + (t.see.length ? `\n${H('See also')}\n  ${t.see.map(s => c('help ' + s)).join(', ')}\n` : '');
}
const groups = () => { const g = []; for (const t of T) { let x = g.find(x => x[0] === t.group); if (!x) g.push(x = [t.group, []]); x[1].push(t); } return g; };
const index = () => `{Y== Help =={x\nType ${c('help')} and a word, such as ${c('help chaos')}. It also works for any command, skill, race, class, lake or creature.\n${groups().map(([g, l]) => `\n${H(g)}\n${l.map(t => `  {W${('help ' + t.id).padEnd(18)}{x${t.sum}`).join('\n')}`).join('\n')}\n\nWant to know what to do right now? Type ${c('hint')}.`;
return { topics: T, extra, COMMANDS, find, search, about, text, index, groups };
};
if (typeof module !== 'undefined' && module.exports) module.exports = build; else root.LAKES_HELP = build;
})(typeof self !== 'undefined' ? self : this);
