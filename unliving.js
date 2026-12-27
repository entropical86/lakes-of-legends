/* The Unliving, who cannot die: a riddle at the edge of the water, then a minute to think about why you are here.
   And what Victoria does as Wailing Queen: Penance and Banshee Scream. Mixed into Game like quests.js and shop.js. */
(function (root) {
'use strict';
const MIND = 60, AWAY = 10, SCREAM_REST = 150;
/* the riddle, the answers that count (the first is the one she names; some are Dutch), Jack's hint, Victoria's hint */
const RIDDLES = [
  ['What gets wetter the more it dries?', ['a towel', 'handdoek'], 'They rub me with it after a swim. I bite it. We both have fun.', 'It hangs in the bathroom, and it has seen you at your worst.'],
  ['I have two hands, and I cannot clap. What am I?', ['a clock', 'watch', 'klok', 'uurwerk', 'horloge'], 'It goes tick, tick, tick, all night, next to my basket.', 'It has a face as well. It tells you that you are late.'],
  ['I have a row of teeth, and I never bite. What am I?', ['a comb', 'kam', 'zipper', 'zip', 'rits', 'saw', 'zaag'], 'Victoria uses it on me when I have burrs in my fur.', 'You drag it through your hair in the morning. In theory.'],
  ['I am full of holes, and I still hold water. What am I?', ['a sponge', 'spons'], 'It is squishy, it lives by the sink, and it tastes awful.', 'You squeeze it when you do the dishes.'],
  ['What goes up and never comes down?', ['your age', 'leeftijd', 'years', 'jaren', 'old', 'oud'], 'Mine is five. Next year it is six. I get a sausage for it.', 'You get one more every birthday, and you stop telling people.'],
  ['You have to break me before you can use me. What am I?', ['an egg', 'ei', 'eitje'], 'It comes out of a hen. The hen is always so surprised.', 'Breakfast. Boiled, fried or scrambled.'],
  ['I have dozens of keys, and I cannot open one single door. What am I?', ['a piano', 'keyboard', 'toetsenbord', 'organ', 'orgel'], 'When the farmer sits down at it, I howl along. Beautifully.', 'The keys are black and white, and they sing.'],
  ['I follow you all day, and when it gets dark I am gone. What am I?', ['your shadow', 'schaduw'], 'I chased mine once. It had exactly my ears!', 'It is made by the sun, and it lies flat on the ground beside you.'],
  ['It belongs to you, and other people use it much more than you do. What is it?', ['your name', 'naam'], 'Mine is Jack. I come running when I hear it. Usually.', 'You were given it when you were born. People shout it across the marsh.'],
  ['I have one eye, and I cannot see a thing. What am I?', ['a needle', 'naald'], 'I sat on one once. ONCE.', 'You put a thread through the eye, and then you mend your trousers.'],
  ['The more you take away from me, the bigger I get. What am I?', ['a hole', 'gat', 'put', 'kuil', 'pit'], 'I make these all over the garden! With my paws!', 'You make one with a spade.'],
  ['You can catch me, and nobody can throw me. What am I?', ['a cold', 'flu', 'verkoudheid', 'verkouden', 'griep'], 'Achoo! Does that help?', 'It comes with sneezing, soup and a great deal of complaining.'],
  ['I travel all over the world, and I never leave my corner. What am I?', ['a stamp', 'postage stamp', 'postzegel'], 'It is tiny and sticky, and the postman brings it. I do not like the postman.', 'You lick it, and it sits on an envelope.'],
  ['I run from the hills to the sea all day, and I never get tired. What am I?', ['a river', 'stream', 'brook', 'rivier', 'beek', 'stroom', 'water'], 'I have peed in it. Everybody has. Do not tell the fish.', 'It has a bed and never sleeps, and boats go up and down on it.'],
  ['I fly without wings, and I cry without eyes. What am I?', ['a cloud', 'wolk', 'clouds'], 'Look up! No, higher! The white fluffy sheep that never comes down!', 'It hangs in the sky, and when it cries you need a coat.'],
  ['As soon as you say my name, I am gone. What am I?', ['silence', 'quiet', 'stilte', 'stil'], 'I am very bad at it. Victoria asks me for it every day.', 'It is what you hear when nobody makes a sound.'],
  ['I fall from the sky all winter, and I never hurt myself. What am I?', ['snow', 'a snowflake', 'sneeuw', 'sneeuwvlok'], 'It is cold and white, and I go completely mad in it!', 'You can make a man out of it, with a carrot.'],
  ['When I am young I am tall, and when I am old I am short. What am I?', ['a candle', 'kaars'], 'You light one when you pray for me. Thank you for that, by the way.', 'It gives light, it drips wax, and it goes on a cake.'],
  ['I have cities without houses, forests without trees and rivers without water. What am I?', ['a map', 'kaart', 'landkaart', 'atlas'], 'You hold it upside down when we hunt for treasure.', 'You unfold it when you are lost, and then nobody can fold it back.'],
  ['We are two sisters, we live next to each other, and we never see each other. What are we?', ['your eyes', 'eye', 'ogen', 'oog'], 'You have two, I have two, and the spider has far too many.', 'You close them when you sleep.'],
  ['I am lighter than a feather, and the strongest troll cannot hold me for ten minutes. What am I?', ['your breath', 'adem', 'air', 'lucht'], 'I lose mine when I chase rats. Hah, hah, hah, hah.', 'In, and out. In, and out. You used to be very good at it.'],
  ['I have a spine, and not a single bone. What am I?', ['a book', 'boek'], 'I ate one once. It was a thriller.', 'It is full of pages, and you read it in bed.'],
  ['I say everything after you, and I have no mouth. What am I?', ['an echo', 'echo'], 'There is another dog who lives in the mountains! He says WOOF, but always after me!', 'Shout something in a cave, and it shouts back.'],
  ['I have a head and a tail, and no body in between. What am I?', ['a coin', 'munt', 'penny', 'money', 'muntstuk'], 'It is small and shiny, and you cannot eat it. I tried.', 'You flip it when you cannot decide, and you pay me with it.'],
  ['Feed me and I live. Give me a drink and I die. What am I?', ['fire', 'a flame', 'vuur', 'vlam'], 'I like to lie in front of it with my belly up.', 'It eats wood, it is hot, and it lives in the hearth.'],
  ['I am black when I am clean, and white when I am dirty. What am I?', ['a blackboard', 'chalkboard', 'schoolbord', 'krijtbord', 'board', 'bord'], 'Children sit and look at it all day. They could be outside!', 'It hangs in a classroom, and the teacher writes on it with chalk.'],
  ['I have more needles than a tailor, and I never sew. What am I?', ['a pine tree', 'christmas tree', 'fir', 'pine', 'kerstboom', 'spar', 'den', 'dennenboom', 'cactus', 'hedgehog', 'egel'], 'In December they put lights on it, and I am NOT allowed to pee on it.', 'It stays green all winter, and presents grow under it.'],
  ['Some nights I am round, some nights I am a slice, and some nights I am gone. What am I?', ['the moon', 'maan'], 'It is up there in the dark, and wolves sing at it. I do too, a bit.', 'It is the lamp of the night, and it pulls at every lake.'],
  ['When the rain comes down, I go up. What am I?', ['an umbrella', 'paraplu'], 'It goes FWOP, and I am NOT scared of it.', 'You hold it over your head and forget it in the tavern.'],
  ['You can break me without touching me, or even looking at me. What am I?', ['a promise', 'belofte', 'word', 'vow', 'silence', 'stilte'], 'You made me one about a sausage. I have not forgotten.', 'You give it to someone, and then you have to keep it.'],
  ['Lift your left hand, and I lift my right. Smile, and I smile too. What am I?', ['a mirror', 'reflection', 'spiegel', 'spiegelbeeld'], 'There is a dog in there! He is very handsome, and he never comes out.', 'It hangs on the wall, and it is painfully honest.'],
  ['I build a net without a rope, and I sit in it and wait for dinner. What am I?', ['a spider', 'spin'], 'It has eight legs. EIGHT. That is two of me!', 'She weaves silk in the corner of the ceiling.']
];
const DEATH = {
  meet: ['Oh, one of yours again. I had just sat down.', 'You do know there is a queue?', 'Back already? I have not even folded your shroud.', 'Hello, old friend. No, stay lying down. You know how it goes.'],
  rule: '"The Unliving do not die. It is terribly bad for my numbers. So we do it properly: a riddle. Answer it, and you may go back and think about what you have done."',
  wrong: ['"No. I liked it, though."', '"Wrong. Take your time. I have all of it."', '"Not even close. Well, a little close. No, not close."', '"No. A ghost at the back just laughed at you."', '"Wrong. Shall I say it more slowly?"', '"No, but I am writing that one down."'],
  right: ['"Correct. How annoying."', '"Yes! I mean: yes. Congratulations."', '"That is it. The ghosts owe me five coppers."'],
  body: ['You reach for it, and your hand goes straight through. You have no body at the moment.', 'You try. Nothing happens. There is a lot of nothing here.'], other: '"Too hard? Very well. Another one."'
};
/* the minute: what passes through your head. Some lines look back at what you really did. */
const num = n => Number(n).toLocaleString('en-US'), THINK = [
  [1, () => 'It is quiet here. You sit down on the water, and the water holds you. {W"Why am I here?"{D you ask, and for once nobody interrupts.'],
  [10, p => p.kills > 20 ? `You have won ${num(p.kills)} fights. You try to remember what each of them was for. You remember a surprising number.` : 'You think of your first day, when the ferry left and you did not know a single soul.'],
  [20, p => p.questsDone ? `${num(p.questsDone)} time${p.questsDone === 1 ? '' : 's'} somebody asked you for help, and you went. Nobody made you do that.` : 'Somebody out there is waiting for help, and does not know yet that it will be you.'],
  [30, p => `You think of ${p.vic && p.vic.bond > 150 ? 'Victoria, who pretends to be stern and keeps your favourite snack in her bag' : 'Victoria, who crossed the water once herself, and came back because someone needed her'}.`],
  [40, p => p.jack && p.jack.down ? 'You think of Jack, who has fainted for you, and who would do it again tomorrow without being asked.' : 'You think of a small white dog who sits beside your body right now, and refuses to let anybody through.'],
  [50, p => p.chaos ? 'Your weapon hums in the dark. It does not ask why it exists. It waits for your hand.' : 'Something warm starts to beat where your heart used to be. It is slow, and stubborn, and yours.'],
  [57, () => 'And there it is, the answer. It is smaller than you expected, and it fits exactly.']
];
const REASON = ['You are here because somebody is glad that you are.', 'You are here to find out what happens next.', 'You are here for the ones who wait at the shore.', 'You are here because the story is not finished, and it needs you in it.', 'You are here to be kind, and to hit things that are not.'];
const HEARD = ['That is a good thought, dear. Hold on to it.', 'Mm. I came back for something very like that.', 'You should say that out loud more often.', 'I have heard kings say less in a whole lifetime.'];
const words = s => ' ' + s.toLowerCase().replace(/[^a-z0-9\u00e0-\u00ff ]/g, ' ').replace(/\s+/g, ' ').trim() + ' ', bare = s => s.replace(/^(an?|the|your) /, '');
const matches = (R, line) => { const w = words(line); return R[1].some(a => w.includes(words(bare(a))) || w.includes(words(bare(a) + 's'))); };

const make = ({ W, paintNum, tierOf, rainbow, cap, plain }) => ({
  /* ---------- an Unliving falls ---------- */
  undying(p, by, foe) {
    p.falls = (p.falls || 0) + 1; p.hp = 1; p.pose = 'fallen'; if (foe && !foe.isPlayer && !foe.foes.length) { foe.hp = foe.max; foe.fx = {}; foe.wind = 0; } p.ask = null; this.art(p, { t: 'face', name: 'Death', area: 'darkness' });
    this.tell(p, `\n{R*** ${cap(by)} strikes you down. ***{x\n{MYou are Unliving, and you do not die.{x The lake closes over you, and it is dark, and somebody sighs.\n`); this.room(p, `{M${p.name} falls, and does not die.{x`);
    p.limbo = { s: 'riddle' }; this.tell(p, `{C${`"${this.pick(DEATH.meet)}"`} {D(This is Death. She carries a clipboard.){x`); if (p.falls === 1) this.tell(p, `{C${DEATH.rule}{x`); this.newRiddle(p); this.save(p);
  },
  newRiddle(p) {
    const l = p.limbo, used = p.riddled || (p.riddled = []); let free = RIDDLES.map((r, i) => i).filter(i => !used.includes(i)); if (!free.length) { p.riddled = []; free = RIDDLES.map((r, i) => i).filter(i => i !== l.id); }
    l.id = this.pick(free); l.v = l.j = l.wrong = 0; p.riddled.push(l.id); this.askRiddle(p); this.tell(p, '{DType your answer. Stuck? Say {WVictoria, help me please{D or {WJack, help me please{D.{x');
  },
  askRiddle(p) { this.tell(p, `\n{2${RIDDLES[p.limbo.id][0]}{x`); },
  riddleHint(p, who) {
    const l = p.limbo, R = RIDDLES[l.id], a = bare(R[1][0]), n = a.replace(/ /g, '').length, say = who === 'j' ? x => this.jackSay(p, x) : x => this.vicSay(p, x); l[who]++;
    if (l.v + l.j >= 5) return who === 'j' ? say(`It is ${R[1][0]}! IT IS ${R[1][0].toUpperCase()}! Sorry. I could not hold it any longer.`) : say(`Come here. It is ${R[1][0]}. You did not hear it from me.`);
    if (l[who] === 1) return say(who === 'j' ? R[2] : R[3]);
    if (who === 'j') return say(`I sniffed at it! It has ${n} letters, and it ends with a ${a[a.length - 1].toUpperCase()}!`);
    say(`It starts with ${a[0].toUpperCase()}, dear, and it has ${n} letters: ${[...a].map((c, i) => c === ' ' ? ' ' : i % 2 ? '.' : c.toUpperCase()).join(' ')}`);
  },
  /* everything typed while you are away from your body */
  limboInput(p, line, known) {
    const l = p.limbo, w = line.split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, '');
    if (/^(quit|save|gossip|gos|goss|tell|gt|gtell|reply|ct|clantalk|alias|unalias|art)$/.test(w)) return this.run(p, line);
    if (l.s === 'mind') { if (known(line)) return this.tell(p, `{D${this.pick(DEATH.body)}{x`); l.thought = line.slice(0, 200); this.tell(p, `{WYou think: "${l.thought}"{x`); this.remember(p, 'p', '(thinking about why they exist) ' + l.thought); return this.vicSay(p, this.pick(HEARD), 'whispers'); }
    const R = RIDDLES[l.id]; if (matches(R, line)) return this.solved(p);
    if (/^(j|jack|pray|revive)$/.test(w)) return this.riddleHint(p, 'j'); if (/^(v|vic|victoria|ask|heal|shop)$/.test(w)) return this.riddleHint(p, 'v');
    if (/^(another|other|skip|pass|different)\b/i.test(line)) { this.tell(p, `{C${DEATH.other}{x`); return this.newRiddle(p); } if (/\b(help|hint|hints)\b/i.test(line)) return this.riddleHint(p, l.v > l.j ? 'j' : 'v');
    if (/^(quest|look|l|riddle|repeat)$/.test(w)) return this.askRiddle(p); if (known(line)) return this.tell(p, `{D${this.pick(DEATH.body)}{x`);
    l.wrong++; this.tell(p, `{C${this.pick(DEATH.wrong)}{x`); if (l.wrong % 3 === 0) this.tell(p, '{D(Say {WJack, help me please{D, {WVictoria, help me please{D, or {Wanother riddle{D.){x'); else this.askRiddle(p);
  },
  solved(p) { this.tell(p, `{C${this.pick(DEATH.right)}{x\n{D"One minute," says Death, and turns a small hourglass. "Sit. Think about why you exist. Everybody should, now and then."{x\n{D(If a thought comes up, type it. It is yours to keep.){x`); p.limbo = { s: 'mind', n: 0 }; this.save(p); },
  limboTick(p) {
    const l = p.limbo; if (l.s !== 'mind') return; l.n++; const t = THINK.find(x => x[0] === l.n); if (t) this.tell(p, `{D${t[1](p)}{x`); if (l.n === 30) this.art(p, { t: 'prayer', mind: true, p: .5 }); if (l.n >= MIND) this.riseAgain(p);
  },
  riseAgain(p) {
    const l = p.limbo, s = this.stats(p); p.limbo = null; p.pose = 'standing'; p.hp = Math.ceil(s.hp * .5); p.mana = Math.max(p.mana, Math.ceil(s.mana * .5)); p.calm = this.t + 20; this.art(p, { t: 'prayer', mind: true, p: 1, rise: 1 });
    this.tell(p, `\n${rainbow('*** YOU ARE REDEEMED. YOU RISE. ***')}\n{W${l.thought ? `You are here because: "${l.thought}"` : this.pick(REASON)}{x\n`); this.room(p, `{M${p.name} opens their eyes, and stands up again.{x`);
    (p.deeds = p.deeds || []).push('the player, one of the Unliving, fell in battle, answered Death\'s riddle and rose again' + (l.thought ? ', and found this reason to exist: ' + l.thought : '')); this.look(p);
    if (this.chance(50) && !p.jack.down) this.jackSay(p, this.pick(['You are BACK! I sat on you the whole time so nobody would take you!', 'You were gone for a minute. That is SEVEN minutes for a dog.', 'I licked your face. It tasted of thinking.'])); else if (p.vic.on) this.vicSay(p, this.pick(['There you are. It suits you, coming back. It took me far longer the first time.', 'Welcome to the club, dear. We meet on the wrong side of the water.', 'Death sends her regards. We play cards on Thursdays.'])); this.save(p);
  },
  /* begin again as somebody else: everything you earned stays */
  rebirth(p, race, sex) { p.race = race; if (sex) p.sex = sex; const s = this.stats(p); p.hp = Math.min(p.hp, s.hp); p.mana = Math.min(p.mana, s.mana); this.art(p, { t: 'face', name: this.faceOf(p), area: 'starlake' }); this.tell(p, `{MThe water takes your shape, turns it over, and gives you back: {W${race === 'unliving' ? 'one of the Unliving' : /^[aeiou]/.test(race) ? 'an ' + cap(race) : 'a ' + cap(race)}${sex ? sex === 'm' ? ', a man' : ', a woman' : ''}{M. Everything you earned is still yours.{x${race === 'unliving' ? '\n{DThe Unliving do not die. If you fall, Death asks you a riddle. More: {Whelp unliving{D.{x' : ''}`); this.save(p); },
  faceOf(p) { return `you:${p.race}:${p.cls}${p.sex ? ':' + p.sex : ''}`; },

  /* ---------- the Wailing Queen ---------- */
  /* a heal in three bolts of holy light, for you or for Jack (then in percents) */
  penance(p, total, words, to = 'heal') {
    const each = Math.floor(total / 3), l = [each, each, total - 2 * each], H = ['2', 'W', '2']; this.tell(p, `{WVictoria{G ${words}  {2\u2726 PENANCE \u2726{x`);
    l.forEach((d, i) => { if (p.hits) p.hits.push({ to, d, i, bolt: true }); this.tell(p, `   {${H[i]}${'\u2550'.repeat(5 + i * 5)}\u2550\u25ba {2\u2726 {WHoly Bolt ${'I'.repeat(i + 1)} {3+${num(d)}${to === 'jack' ? '% for Jack' : ''}{x`); });
  },
  /* the same light, thrown at a foe */
  smite(p, s) {
    this.tell(p, `{WVictoria{M ${this.pick(['sees that you are fine, and turns to the enemy instead.', 'lifts one eyebrow, and then both hands.', 'smiles at it. It is not a kind smile.'])}  {2\u2726 PENANCE \u2726{x`);
    for (let i = 0; i < 3; i++) { const f = p.foe; if (!f || f.isPlayer || f.gladiator) return; this.hurt(p, f, s.swing * .25, `   {${'2W2'[i]}${'\u2550'.repeat(6 + i * 5)}\u25ba {2\u2726 {WHoly Bolt ${'I'.repeat(i + 1)}{w`, true, s, { by: 'vic', bolt: true, i }); }
  },
  /* the last thing she can do for you: nobody who hears it can stay */
  canScream(p) { return p.vic && p.vic.on && p.foe && !p.foe.isPlayer && !p.foe.gladiator && this.t >= (p.screamAt || 0); },
  lastBreath(p, s) { if (p.hp > 0 && p.hp < s.hp * .25 && (p.vsave > 0 || p.vic.grace < 35) && this.canScream(p)) { this.bansheeScream(p); return true; } return false; },
  bansheeScream(p) {
    const here = W.rooms[p.room], out = Object.values(here.ex).filter(r => W.rooms[r].area === here.area), list = this.mobsIn(p.room).filter(m => !m.gladiator); if (!out.length) return; p.screamAt = this.t + SCREAM_REST;
    for (const q of this.here(p)) this.art(q, { t: 'scream' });
    for (const q of this.here(p)) this.tell(q, `\n{5<<<{6<<{x {W${q === p ? '' : p.name + '\'s '}Victoria opens her mouth, and it is not a voice that comes out.{x {6>>{5>>>{x\n${rainbow('A A A A A A A A A A A A H H H H H H H H H !')}\n{6*** BANSHEE SCREAM ***{x`);
    for (const m of list) { const who = m.foes; m.scared = { until: this.t + AWAY, home: m.room, who }; m.foes = []; m.wind = 0; m.room = this.pick(out); }
    for (const q of this.players) if (list.includes(q.foe)) { q.foe = null; const o = this.mobs.find(m => m.foes.includes(q) && m.room === q.room); if (o) q.foe = o; }
    this.tell(p, `{M${list.length === 1 ? cap(list[0].name) + ' flees' : 'Every one of them flees'} to the nearest way out. {YYou have ${AWAY} seconds: {Wquaff{Y, {Wrest{Y, or go.{x`); this.vicSay(p, this.pick(['That was my indoor voice. Drink something. Quickly.', 'I was a soprano once. Ten seconds, dear.', 'They will be back. Breathe. Potion. Now.']));
  },
  comeBack(m) {
    if (m.foes.length) { m.scared.until = this.t + 5; return; } const c = m.scared; m.scared = null; m.room = c.home; m.rest = 2; m.wind = 0; const back = c.who.filter(q => this.players.includes(q) && q.room === m.room && !q.limbo);
    for (const q of this.players) if (q.room === m.room) this.tell(q, `{R${cap(m.name)} comes back${back.includes(q) ? ', and it is furious' : ''}!{x`); for (const q of back) { if (q.foe && q.foe.isPlayer) continue; if (!q.foe) { q.foe = m; q.pose = 'standing'; q.ask = null; } m.foes.push(q); }
  }
});
const api = { make, RIDDLES, matches, MIND, AWAY, REST: SCREAM_REST };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LAKES_UNLIVING = api;
})(typeof self !== 'undefined' ? self : this);
