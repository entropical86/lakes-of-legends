/* Game engine. No dependencies; runs the same in a browser and in Node.
   Text uses {r {g {y {b {m {c {w {d (and capitals for bright) and {x to reset. */
(function (root) {
'use strict';
const W = typeof module !== 'undefined' && module.exports ? require('./world.js') : root.LAKES_WORLD;
const Q = typeof module !== 'undefined' && module.exports ? require('./quests.js') : root.LAKES_QUESTS;
const S = typeof module !== 'undefined' && module.exports ? require('./shop.js') : root.LAKES_SHOP;
const UNDEAD = typeof module !== 'undefined' && module.exports ? require('./unliving.js') : root.LAKES_UNLIVING;
const ARMS = typeof module !== 'undefined' && module.exports ? require('./weapons.js') : root.LAKES_ARMS;
const V = typeof module !== 'undefined' && module.exports ? require('./victoria.js') : root.LAKES_VIC;
const build = typeof module !== 'undefined' && module.exports ? require('./help.js') : root.LAKES_HELP;
const MAX = 1001, PRAYER = 60;

/* ---------- rules data ---------- */
const RACES = {
  human:    { hp: 1, dmg: 1, mana: 1, xp: 1.1, blurb: 'Quick learners. +10% experience.' },
  elf:      { hp: .93, dmg: 1, mana: 1.2, crit: 3, blurb: 'Frail, precise, full of mana.' },
  dwarf:    { hp: 1.12, dmg: 1, mana: .95, blurb: 'Hard to kill and proud of it.' },
  halfling: { hp: .97, dmg: .98, mana: 1, crit: 2, gold: 1.5, blurb: 'Light feet, heavy purses. +50% gold.' },
  troll:    { hp: 1.15, dmg: 1.05, mana: .75, regen: 1.6, xp: .95, blurb: 'Huge, strong, heals fast, learns slowly.' },
  lakeborn: { hp: 1, dmg: 1, mana: 1.1, regen: 1.3, blurb: 'Raised underwater. Heals well, never seasick.' },
  unliving: { hp: .96, dmg: 1.05, mana: 1.05, blurb: 'Cannot die. Death asks a riddle instead, and then you rise.' }
};
/* skill: name, level, kind, mana % of max, power, cooldown in rounds, line */
/* races that have a new name; characters saved under the old one, and people who type it, get the new one */
const ONCE = { forsaken: 'unliving' }, RENAMED = [[/Forsaken/g, 'Unliving'], [/Banshee Queen/g, 'Wailing Queen'], [/Psychic Scream/g, 'Banshee Scream']];
const renew = d => { if (d && Object.hasOwn(ONCE, d.race)) d.race = ONCE[d.race]; return d; };
const retell = x => x && JSON.parse(RENAMED.reduce((s, [a, b]) => s.replace(a, b), JSON.stringify(x)));
/* class and race names have a capital wherever somebody reads them; commands take them in any case */
const breed = p => cap(p.race), calling = (p, by = '/') => [p.cls, p.cls2].filter(Boolean).map(cap).join(by);
const raceOf = w => w.length > 2 ? Object.keys(RACES).find(r => r.startsWith(w)) || (w.length > 3 && ONCE[Object.keys(ONCE).find(r => r.startsWith(w))]) || undefined : undefined;
const CLASSES = {
  warrior: { hp: 1.2, dmg: 1.05, mana: .8, blurb: 'Steel, muscle and volume.', skills: [
    ['kick', 1, 'hit', 5, 1.4, 2, 'Your boot connects'], ['bash', 8, 'stun', 10, 1, 6, 'You slam into your foe'],
    ['second attack', 20, 'swing', 0, .6], ['war cry', 35, 'buff', 15, { dmg: 25, t: 30 }, 25, 'Your roar shakes the water!'],
    ['cleave', 55, 'hit', 12, 2.4, 3, 'You swing a great arc'], ['third attack', 80, 'swing', 0, .5],
    ['shield wall', 120, 'buff', 18, { ward: 30, t: 24 }, 25, 'You plant your feet and set your guard.'], ['whirlwind', 220, 'hit', 18, 3.6, 4, 'You become a wheel of steel'],
    ['fourth attack', 380, 'swing', 0, .4], ['titan strike', 600, 'hit', 24, 5.4, 6, 'The lake itself recoils from your blow']] },
  thief: { hp: .98, dmg: 1.05, mana: .9, crit: 8, blurb: 'If the fight is fair, somebody made a mistake.', skills: [
    ['backstab', 1, 'open', 8, 3, 4, 'You strike from behind'], ['envenom', 8, 'dot', 10, .7, 5, 'Venom drips into the wound'],
    ['second attack', 15, 'swing', 0, .7], ['dirt kick', 30, 'weak', 10, 30, 7, 'You kick dirt into your foe\'s eyes'],
    ['circle', 50, 'hit', 11, 2.5, 3, 'You circle and stab'], ['shadow step', 90, 'buff', 15, { dodge: 30, t: 24 }, 25, 'You step half out of the light.'],
    ['third attack', 130, 'swing', 0, .6], ['assassinate', 240, 'hit', 20, 4, 5, 'You find the one weak point'],
    ['thousand cuts', 420, 'dot', 20, 1.8, 6, 'A blur of tiny wounds opens'], ['perfect crime', 620, 'hit', 24, 5.6, 6, 'Nobody will ever know how you did that']] },
  cleric: { hp: 1.08, dmg: .88, mana: 1.15, blurb: 'Heals first, then hits with the holy hammer.', skills: [
    ['cure', 1, 'heal', 10, 22, 2, 'Warm light closes your wounds.'], ['smite', 5, 'hit', 8, 1.9, 2, 'A bar of light falls'],
    ['bless', 15, 'buff', 12, { dmg: 15, ward: 10, t: 60 }, 30, 'A blessing settles on your shoulders.'], ['second attack', 30, 'swing', 0, .5],
    ['curse', 45, 'weak', 10, 25, 7, 'You speak a grim word over your foe'], ['heal', 70, 'heal', 16, 42, 4, 'Light floods through you.'],
    ['holy fire', 110, 'hit', 14, 3, 3, 'White flame descends'], ['sanctuary', 180, 'buff', 22, { ward: 35, t: 30 }, 30, 'A white aura surrounds you.'],
    ['wrath of the deep', 340, 'hit', 20, 4.4, 5, 'The lake answers your prayer with its fist'], ['miracle', 560, 'heal', 30, 85, 12, 'For a moment, nothing in the world is broken.']] },
  mage: { hp: .92, dmg: .82, mana: 1.4, blurb: 'Small health bar, large consequences.', skills: [
    ['magic missile', 1, 'hit', 7, 2.1, 1, 'Darts of force streak out'], ['chill touch', 8, 'weak', 9, 25, 6, 'Frost creeps over your foe'],
    ['mage armour', 14, 'buff', 12, { ward: 20, t: 60 }, 30, 'Plates of light lock around you.'], ['fireball', 28, 'hit', 12, 3, 2, 'A ball of flame bursts'],
    ['lightning bolt', 55, 'hit', 13, 3.4, 2, 'Lightning leaps from your hand'], ['acid rain', 95, 'dot', 14, 1.1, 5, 'Green rain begins to fall'],
    ['haste', 150, 'buff', 18, { swing: 60, t: 30 }, 25, 'The world slows down politely.'], ['maelstrom', 260, 'hit', 18, 4.6, 3, 'You turn the lake upside down on your foe'],
    ['time stop', 420, 'stun', 22, 2.5, 9, 'The clock misses a beat'], ['starfall', 620, 'hit', 24, 6.2, 5, 'You pull down a star']] },
  psionicist: { hp: .97, dmg: .88, mana: 1.3, blurb: 'Knew you would read this line.', skills: [
    ['mind thrust', 1, 'hit', 7, 1.9, 1, 'You push a thought like a needle'], ['ego whip', 10, 'weak', 9, 28, 6, 'You remind your foe of an old embarrassment'],
    ['mind storm', 12, 'area', 13, 1.4, 3, 'Your thoughts burst out in every direction'],
    ['body control', 18, 'heal', 13, 25, 4, 'You tell your body to stop bleeding. It obeys.'], ['psychic blade', 32, 'swing', 0, .6],
    ['psychic crush', 50, 'hit', 12, 3.1, 2, 'You close your mind like a fist'], ['id insinuation', 85, 'stun', 14, 1.4, 7, 'Your foe argues with itself'],
    ['mass hysteria', 110, 'panic', 18, .9, 8, 'You put the same bad dream in every head'], ['inertial barrier', 140, 'buff', 16, { ward: 28, t: 40 }, 28, 'The air around you thickens.'], ['ultrablast', 250, 'area', 18, 4.2, 4, 'A silent wave rolls outward'],
    ['drain will', 400, 'drain', 18, 3, 5, 'You drink your foe\'s resolve'], ['mindquake', 480, 'area', 22, 5, 5, 'The floor of the world remembers how to shake'], ['unmake', 620, 'hit', 24, 6, 6, 'You stop believing in your foe']] },
  lakewarden: { hp: 1.08, dmg: .98, mana: 1.05, blurb: 'Friend to otters. Enemy to most other things.', skills: [
    ['spear cast', 1, 'hit', 6, 1.6, 2, 'You drive your weapon forward'], ['otter companion', 10, 'swing', 0, .5],
    ['still waters', 18, 'heal', 13, 24, 4, 'Cool water rises around you and recedes.'], ['undertow', 32, 'weak', 10, 26, 7, 'The current takes your foe\'s feet'],
    ['tidal strike', 52, 'hit', 12, 2.7, 3, 'You strike with a wave behind you'], ['second attack', 75, 'swing', 0, .5],
    ['heron stance', 115, 'buff', 14, { dodge: 18, dmg: 15, t: 40 }, 28, 'You stand very still on one leg.'], ['drowning grasp', 230, 'drain', 17, 2.6, 4, 'Cold hands rise from the water'],
    ['leviathan', 400, 'hit', 20, 4.6, 5, 'Something vast comes when you call'], ['voice of the lakes', 610, 'hit', 24, 5.5, 6, 'Every lake speaks at once']] }
};
const RANKS = [
  [164, 'Champion', 'glass'], [250, 'Hero', 'lyrennis'], [350, 'Paragon', 'embers'], [475, 'Exalted', 'blackwater'],
  [600, 'Ascendant', 'frostmere'], [725, 'Mythic', 'starlake'], [875, 'Eternal', 'darkness'], [1001, 'Legend', 'firstwater']];
const ORBS = {
  crimson: ['R', '+0.6% damage per meld'], azure: ['B', 'returns mana as you hit'], verdant: ['G', 'steals life as you hit'],
  golden: ['Y', '+0.5% critical chance per meld'], umbral: ['M', '+1.2% chance of an extra swing per meld'] };
const COLOURS = Object.keys(ORBS);
const SLOTS = { shield: ['shield', 'buckler'], head: ['helm', 'hood'], body: ['breastplate', 'jerkin'], arms: ['bracers', 'sleeves'], hands: ['gauntlets', 'gloves'],
  waist: ['belt', 'sash'], legs: ['greaves', 'leggings'], feet: ['boots', 'sandals'], cloak: ['cloak', 'mantle'], neck: ['amulet', 'torc'], finger: ['ring', 'band'], light: ['lantern', 'lamp'] };
const ARMOUR = Object.keys(SLOTS); /* there is no slot for a weapon: everybody has exactly one, for ever (weapons.js) */
const RARE = [['w', '', 1, 0], ['g', 'fine ', 1.07, 1], ['C', 'rare ', 1.14, 2], ['M', 'epic ', 1.22, 3.5]];
const AFFIX = { might: 'dmg', vigour: 'hp', wells: 'mana', needles: 'crit', wards: 'ward' };
const COMPANIONS = {
  shieldmate: ['Brann the shieldmate', 'takes a third of the blows meant for you'],
  healer: ['Oona the hedge-healer', 'mends you a little every round'],
  sellsword: ['Quill the sellsword', 'fights hard and complains harder'] };
/* the ladder of damage: from how much, then "it ...s you", "you ... it", "it is ...". Words between bars are painted. */
const DAMAGE = [[0, 'misses', 'miss', 'missed'], [1, 'tickles', 'tickle', 'tickled'], [4, 'scratches', 'scratch', 'scratched'], [8, 'grazes', 'graze', 'grazed'], [14, 'hits', 'hit', 'hit'], [24, 'wounds', 'wound', 'wounded'], [40, 'mauls', 'maul', 'mauled'], [65, 'batters', 'batter', 'battered'], [100, 'devastates', 'devastate', 'devastated'],
  [160, 'MUTILATES', 'MUTILATE', 'MUTILATED'], [250, 'MASSACRES', 'MASSACRE', 'MASSACRED'], [400, 'DEMOLISHES', 'DEMOLISH', 'DEMOLISHED'], [650, 'PULVERISES', 'PULVERISE', 'PULVERISED'], [1000, 'ANNIHILATES', 'ANNIHILATE', 'ANNIHILATED'], [1600, 'OBLITERATES', 'OBLITERATE', 'OBLITERATED'], [2500, 'VAPORISES', 'VAPORISE', 'VAPORISED'],
  [4000, 'ERADICATES', 'ERADICATE', 'ERADICATED'], [6500, 'ATOMISES', 'ATOMISE', 'ATOMISED'], [10000, 'DISINTEGRATES', 'DISINTEGRATE', 'DISINTEGRATED'], [16000, 'UNMAKES', 'UNMAKE', 'UNMADE'], [25000, 'ERASES', 'ERASE', 'ERASED'], [40000, 'unleashes |CHAOTIC| damage on', 'unleash |CHAOTIC| damage on', 'struck by |CHAOTIC| damage']];
const CHAOTIC = DAMAGE.length - 1, tierOf = d => { let i = CHAOTIC; while (i && d < DAMAGE[i][0]) i--; return i; };
/* codes {1 to {6 are the vivid colours: red gold green cyan blue pink */
const shade = (w, c) => [...w].map((x, i) => x === ' ' ? x : `{${c[Math.floor(i * c.length / w.length) % c.length]}${x}`).join('');
const EDGE = [['', ''], ['', ''], ['*** ', ' ***'], ['\u2592\u2593 ', ' \u2593\u2592'], ['\u2591\u2592\u2593\u2588 ', ' \u2588\u2593\u2592\u2591'], ['\u2591\u2592\u2593\u2588\u2588 ', ' \u2588\u2588\u2593\u2592\u2591']];
const HUES = ['d', 'w', 'w', 'g', 'G', '3', 'y', '2', '1', '21', '12', '121', '25', '45', '343', '56', '656', '4W4', '1212', '6W6', 'W1W', '123456'];
function paintHit(word, t) {
  const h = [...HUES[t]], top = t === CHAOTIC, e = EDGE[t < 9 ? 0 : t < 11 ? 1 : t < 14 ? 2 : t < 17 ? 3 : t < 20 ? 4 : 5];
  const dress = w => t < 9 ? `{${h[0]}${w}` : top ? `${shade(e[0], '123')}${shade([...w].join(' '), '123456')}${shade(e[1], '456')}` : `{${h[0]}${e[0]}${shade(w, h)}{${h[0]}${e[1]}`;
  return word.includes('|') ? word.split('|').map((x, i) => i % 2 ? dress(x) : `{W${x}`).join('') : dress(word);
}
const paintNum = (d, t) => `{${HUES[t][0]}[{W${num(d)}{${HUES[t][0]}]{x`;
const FULL = { n: 'north', s: 'south', e: 'east', w: 'west', u: 'up', d: 'down' }, BACK = { n: 's', s: 'n', e: 'w', w: 'e', u: 'd', d: 'u' };
const SHORT = { l: 'look', i: 'inventory', inv: 'inventory', eq: 'equipment', k: 'kill', c: 'cast', use: 'cast', sc: 'score', q: 'quest', '?': 'help', wield: 'wear', hold: 'wear', rec: 'recall', con: 'consider', gt: 'gtell', ct: 'clantalk', ferry: 'travel', drink: 'quaff', attack: 'kill', goss: 'gossip', gos: 'gossip', v: 'victoria', vic: 'victoria', ask: 'victoria', j: 'jack', revive: 'pray', resurrect: 'pray', staff: 'weapon', sword: 'weapon', greatsword: 'weapon', daggers: 'weapon', hammer: 'weapon', warhammer: 'weapon', grimoire: 'weapon', trident: 'weapon', bag: 'shop', store: 'shop', market: 'shop', beads: 'shop', teleport: 'astral', tp: 'astral', b: 'brace', chat: 'gossip', arena: 'challenge', st: 'stand', aff: 'affects', wake: 'stand', stats: 'score' };
const SOCIAL = { smile: 'smiles', bow: 'bows deeply', laugh: 'laughs out loud', dance: 'dances a jig', wave: 'waves', nod: 'nods', hug: 'hugs everyone in reach', cheer: 'cheers', shrug: 'shrugs', cry: 'bursts into tears' };
const KEEP = ['name', 'race', 'cls', 'cls2', 'mastery', 'level', 'xp', 'hp', 'mana', 'gold', 'qp', 'room', 'eq', 'inv', 'potions', 'orbs', 'chaos', 'quest', 'questsDone', 'slain', 'rank', 'kills', 'deaths', 'streak', 'best', 'might', 'vigour', 'comp', 'clan', 'seen', 'title', 'opt', 'alias', 'played', 'born', 'met', 'vic', 'jack', 'top', 'story', 'beads', 'sex', 'limbo', 'falls', 'riddled'];

/* each lake has its own colour, and some words carry theirs */
const TINT = { mirrormere: 'Y', reedmarsh: 'G', willowwood: 'G', chapel: 'C', mistmere: 'w', tarn: 'B', glass: 'C', lyrennis: 'C', embers: 'R', blackwater: 'y', frostmere: 'B', starlake: 'M', darkness: 'm', firstwater: 'Y' };
const WORDS = [['B', 'water|lakes?|rivers?|raindrop|rain|wave|waves|blue|azure|sky'], ['R', 'fire|fires?|flames?|furnace|crimson|red|ember|lava|boils|burn(?:s|ing)?|blood'], ['Y', 'gold|golden|brass|bronze|coins?|lanterns?|light|stars?|sun|glow(?:s|ing)?|candle'], ['G', 'green|reeds|bulrushes|moss|mossy|leaves|kelp|trees?|willow|branches|roots'], ['C', 'ice|glass|frost|cold|snow|shards|mist|pearl'], ['M', 'chaos|colours|wishes|wish|voices|dragon|coral|rainbows'], ['D', 'black|dark|shadow|ash|bones?|skulls|dead'], ['y', 'wood|mud|sand|stones?|rock|planks|barrels|logs']].map(([c, w]) => [c, new RegExp('\\b(' + w + ')\\b', 'gi')]);
const glow = (s, base) => { for (const [c, re] of WORDS) s = s.replace(re, `\u0001${c}$1\u0002`); return `{${base}` + s.replace(/\u0001(.)/g, '{$1').replace(/\u0002/g, `{${base}`) + '{x'; };
const rainbow = s => [...s].map((c, i) => c === ' ' ? c : `{${'RYGCBM'[i % 6]}${c}`).join('') + '{x';
const cap = s => s[0].toUpperCase() + s.slice(1);
const plain = s => String(s).replace(/\{[a-zA-Z1-6]/g, '');
const clean = s => String(s).replace(/[{}\x00-\x1f\x7f-\x9f]/g, '').slice(0, 300);
/* every creature wears its own colours, always the same ones; the master of a lake wears them all */
const COATS = ['R2Y', '3GC', '4CW', '6MB', '2YG', '5BC', '1Ry', 'YG3', 'M6R', 'CB5', 'y2W', 'G4B', 'BM6', 'W4C', '2R6', 'gY3'];
const coat = {}; function dressed(f) {
  if (f.isPlayer) return f.name; if (coat[f.name]) return coat[f.name]; const [, art, name] = /^((?:an?|the) )?(.*)$/i.exec(f.name); let h = 7; for (const c of f.name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return coat[f.name] = `${art ? '{w' + art : ''}${shade(name, f.boss ? '123456' : COATS[h % COATS.length])}`;
}
/* a name in colour inside a sentence; back is the colour the sentence goes on in */
const nm = (f, back = 'x') => `${dressed(f)}{${back}`, Nm = (f, back) => nm(f, back).replace(/^((?:\{.)*)([^{])/, (_, c, x) => c + x.toUpperCase());
/* how a creature measures up to you. WORTHLESS ones teach you nothing any more */
const tolerance = level => Math.max(4, level * .08), measure = (p, m) => (m.lv - p.level) / Math.max(12, p.level) + (m.boss ? .3 : 0);
const threat = (p, m) => { const d = measure(p, m); return !m.boss && m.lv - p.level <= -2 * tolerance(p.level) ? 'WORTHLESS' : d < .1 ? 'EASY' : d < .35 ? 'HARD' : 'SUICIDE'; };
const THREAT = { WORTHLESS: 'D', EASY: '3', HARD: '2' }, tag = (p, m) => { if (m.isPlayer || m.gladiator) return ''; const t = threat(p, m); return ` {W[${THREAT[t] ? `{${THREAT[t]}${t}` : shade(t, '1216121')}{W]{x`; };
/* the line of a creature in a room, with its name in colour and the tag behind it */
const sighting = (p, m) => { const c = m.boss ? 'M' : m.fl.includes('a') ? 'R' : 'Y', i = m.line.toLowerCase().indexOf(m.name.toLowerCase()); return i < 0 ? `{${c}${m.line}${tag(p, m)}` : `{${c}${m.line.slice(0, i)}${m.line[i] === m.name[0] ? nm(m, c) : Nm(m, c)}${tag(p, m)}{${c}${m.line.slice(i + m.name.length)}`; };
const areaOf = id => id === 'mirrormere' ? W.TOWN : W.AREAS.find(a => a.id === id);
const validName = n => /^[A-Za-z]{2,14}$/.test(n), newName = n => validName(n) && !/^(victoria|jack|death)$/i.test(n); /* older characters may carry a companion's name */
const num = n => Math.round(n).toLocaleString('en-US');

/* ---------- formulas (tune the balance here) ---------- */
const F = {
  ramp: L => Math.min(1, L / 150),
  mobHp: L => 1.25 * (14 + 9 * L) * (1 + 1.5 * F.ramp(L) + 2.6 * L / 1000),
  mobDmg: L => (1.4 + 1.75 * L) * (1 + .5 * Math.min(1, L / 40) + .7 * F.ramp(L) + .65 * L / 1000),
  swing: L => 2.2 + 1.15 * L,
  hp: L => 45 + 12 * L,
  mana: L => 100 + 2 * L,
  killXp: L => L < 10 ? 50 : L < 100 ? 34 : 60,
  gold: L => 3 + L * 1.4,
  gearCost: L => Math.round(15 + L * 9),
  bossHp: 6, bossDmg: 1.5, blow: 4, splash: .65, crowd: .5, respawn: 45, bossRespawn: 150
};

/* Jack in a fight. bite: how often he bites (%), and how hard, in your blows; lead: how hard right after a skill of yours,
   because he follows your lead. zoom: his own area attack, when you use one. end and boss: below which share of its health
   a creature, or a boss, is his to finish. steal: a blow of yours that would kill something already below this share only
   brings it to its knees, and he does the rest. block: how often he takes a blow for you (%), and how much of it he feels.
   blow: what the great blow of a boss does to him when you did not brace. mend: Victoria heals him below this share of his health, by so much, every so many rounds. It costs her no grace. */
const HOUND = { bite: [75, .3], lead: .8, zoom: .3, end: .2, boss: .06, steal: .6, block: [25, .7], blow: .6, mend: [.6, .3, 4] };

class Game {
  constructor(o = {}) {
    this.rng = o.rng || Math.random; this.xpRate = o.xpRate || 1; this.onSave = o.onSave || (() => {});
    this.t = 0; this.players = []; this.mobs = []; this.dead = []; this.ground = {}; this.nid = 1;
    for (const a of W.AREAS) this.fill(a);
  }
  r(n) { return Math.floor(this.rng() * n); }
  pick(a) { return a[this.r(a.length)]; }
  chance(pc) { return this.rng() * 100 < pc; }
  fill(a) {
    const n = a.rooms.length;
    for (let k = 1; k < n - 1; k++) for (let j = 0; j < 3 + k % 2; j++) {
      const dep = (k - 1) / (n - 3), i = Math.min(4, Math.max(0, Math.round(dep * 4) + [0, k % 2 ? 1 : -1, 0, k % 2 ? -1 : 1][j]));
      const m = a.mobs[i];
      this.spawn({ name: m[0], line: m[1], fl: m[2], lv: Math.max(a.lo, Math.round(a.lo + (a.hi - a.lo) * (dep - (j > 1 ? .06 : 0)))), room: a.id + ':' + k, area: a.id });
    }
    this.spawn({ name: a.boss[0], line: a.boss[1], fl: 'c', lv: a.hi, room: a.id + ':' + (n - 1), area: a.id, boss: true });
  }
  spawn(b) {
    const m = Object.assign({ id: this.nid++, base: b, fx: {}, foes: [] }, b);
    m.max = m.hp = Math.round(F.mobHp(m.lv) * (m.boss ? F.bossHp : 1) * (m.tough || 1)); this.mobs.push(m); return m;
  }

  /* ---------- players ---------- */
  create(name, race, cls, sex) {
    name = cap(name.toLowerCase());
    if (!validName(name) || !Object.hasOwn(RACES, race) || !Object.hasOwn(CLASSES, cls)) throw Error('bad character');
    return { name, race, cls, sex: sex === 'm' || sex === 'f' ? sex : undefined, limbo: null, falls: 0, riddled: [], cls2: null, mastery: false, level: 1, xp: 0, hp: 9999, mana: 9999, gold: 60, qp: 0, room: W.start,
      eq: { body: { n: 'a hand-me-down jerkin', s: 'body', l: 1, r: 0 }, light: { n: 'a jam-jar lantern', s: 'light', l: 1, r: 0 } },
      inv: [], potions: 3, orbs: {}, chaos: null, quest: null, questsDone: 0, slain: {}, rank: 0, kills: 0, deaths: 0, streak: 0, best: 0, might: 0, vigour: 0, comp: null, clan: '', seen: [], title: '', opt: { loot: true, wimpy: 15 }, alias: {}, met: [], vic: null, jack: null, top: 0, story: quests.blank(), beads: {}, played: 0, born: 1 };
  }
  enter(data, send) {
    data = renew(JSON.parse(JSON.stringify(data))); const p = Object.assign(this.create(data.name, data.race, data.cls), data);
    if (p.deeds) p.deeds = retell(p.deeds); if (p.vic && p.vic.mem) p.vic.mem = retell(p.vic.mem);
    /* characters from before there was only one weapon: ordinary weapons turn into gold */
    const old = [p.eq.weapon, ...p.inv.filter(i => i.s === 'weapon')].filter(Boolean), paid = old.reduce((t, i) => t + Math.ceil(F.gearCost(i.l) * RARE[i.r][2] ** 3 / 2), 0); p.gold += paid; p.inv = p.inv.filter(i => i.s !== 'weapon'); if (p.chaos) p.chaos.held = true;
    for (const s in p.eq) if (!SLOTS[s] || !p.eq[s]) delete p.eq[s];
    Object.assign(p, { send, foe: null, fx: {}, cd: {}, lag: 0, queue: [], pose: 'standing', follow: null, group: null, invited: null, isPlayer: true, reply: null });
    if (!W.rooms[p.room]) p.room = W.start; if (p.limbo) p.pose = 'fallen';
    p.story = Object.assign(quests.blank(), p.story); if (p.vic && p.vic.grace === undefined) p.vic.grace = 100;
    const s = this.stats(p); p.hp = Math.max(1, Math.min(p.hp, s.hp)); p.mana = Math.min(p.mana, s.mana);
    this.players.push(p);
    this.room(p, `{D${p.name} steps out of the mist.{x`, p);
    if (p.born === 1) {
      p.born = 2;
      this.tell(p, `{CWelcome to Mirrormere, ${p.name}.{x\nA thousand and one levels lie between you and the title of Legend.\nWalk with {Wn s e w{x, look with {Wlook{x, fight with {Wkill{x, type {Whint{x whenever you wonder what to do next, and {Whelp{x to look anything up.\nYour first hunting ground is the Reedmarsh: type {Wastral reedmarsh{x and Victoria will take you there. You will meet her in a moment.\n`);
    } else this.tell(p, `{CWelcome back, ${p.name}.{x The lakes kept your place.\n`);
    if (old.length) { this.art(p, this.armArt(p)); this.tell(p, `{MFrom now on you carry one weapon, for ever: {x${this.chaosName(p)}{M.{x ${p.chaos ? `It kept its rank, ${p.chaos.rank}, and every orb you melded.` : 'It is asleep, and one orb of chaos will wake it: {Wmeld{x.'} Your other weapons turned into {Y${num(paid)} gold{x. {D(More: {Whelp weapon{D){x`); }
    this.look(p);
    if (!p.vic) { p.vic = { on: true, talk: 2, bond: 0, mem: [], grace: 100, queen: 1 }; this.art(p, { t: 'face', name: 'Victoria', area: 'firstwater' }); this.tell(p, '{WA woman walks to you across the lake, on top of the water. Her hair floats as if she were still under it, a black crown sits on it, and her eyes shine violet. She wrings out her hem, and looks you over like a professional.{x'); this.vicSay(p, V.LINES.meet[0]); this.tell(p, '{D(Talk to her: {Wvictoria how are you{D, or just {Wv hello{D. Ask her to heal you, wait, or come along.){x'); }
    else if (!p.vic.queen) { p.vic.queen = 1; this.art(p, { t: 'face', name: 'Victoria', area: 'darkness' }); this.tell(p, '{MThe lamps go out, one by one. Somebody is singing under the lake, very high and very clear. Then Victoria walks up out of the water in a black crown, and her eyes shine violet.{x'); for (const l of V.LINES.queen) this.vicSay(p, l); this.tell(p, '{D(Victoria is the Wailing Queen now. She heals with Penance, and when nothing else can save you she screams. More: {Whelp victoria{D){x'); if (p.jack) { this.art(p, { t: 'face', name: 'Jack', area: 'firstwater' }); this.jackSay(p, 'And look at ME! I have a HALO! It lights up when I am good. ...It flickers a bit.'); } }
    else if (!p.limbo) this.vicEvent(p, 'back', '', 100);
    if (!p.jack) { p.jack = { hp: 1, down: false, pray: 0 }; this.art(p, { t: 'face', name: 'Jack', area: 'mirrormere' }); this.tell(p, '{yA small white dog with one black ear, one brown ear and a blue neckerchief and, for some reason, a golden halo jumps off the ferry before it has quite stopped, lands in the shallows, and shakes himself dry all over your boots.{x'); this.jackSay(p, V.JACK.LINES.meet[0]); this.tell(p, '{D(Jack is a Boerenfox, and yes, he talks. He takes some of the blows meant for you. Talk to him: {Wjack hello{D. More: {Whelp jack{D){x'); }
    if (p.quest && p.quest.done >= p.quest.n) this.pay(p, 1); /* done under the old rules, when you still had to walk back */
    if (p.limbo) { this.tell(p, '{D(Death looks up from her clipboard. "Where were we?"){x'); p.limbo.s === 'riddle' ? this.askRiddle(p) : this.tell(p, `{DThe minute goes on. ${UNDEAD.MIND - p.limbo.n} seconds to go.{x`); }
    this.prompt(p); return p;
  }
  leave(p) {
    if (!this.players.includes(p)) return;
    this.stopFight(p); this.save(p); this.players = this.players.filter(q => q !== p);
    for (const q of this.players) { if (q.follow === p) q.follow = null; if (q.group === p) q.group = null; if (q.reply === p) q.reply = null; if (q.invited && q.invited.by === p) q.invited = null; }
    this.room(p, `{D${p.name} fades into the mist.{x`);
  }
  data(p) { const o = {}; for (const k of KEEP) o[k] = p[k]; return JSON.parse(JSON.stringify(o)); }
  save(p) { this.onSave(this.data(p), p); }
  art(p, o) { if (p.opt.art !== false) p.send(o, 'art'); }
  /* initials work as a short form: mt = mind thrust */
  shorts(p) { const o = {}; for (const k of this.skills(p)) if (k.known && k.kind !== 'swing' && k.name.includes(' ')) { const i = k.name.split(' ').map(w => w[0]).join(''); if (!Object.hasOwn(o, i)) o[i] = k; } return o; }
  tell(p, s) { p.send(s + (s.endsWith('\n') ? '' : '\n'), 'text'); p.dirty = true; }
  prompt(p) { const s = this.stats(p); p.dirty = false; p.send(`{D<{G${num(p.hp)}{D/${num(s.hp)}hp {C${num(p.mana)}{D/${num(s.mana)}m {Y${Math.floor(p.xp)}%{D>{x `, 'prompt'); }
  here(p) { return this.players.filter(q => q.room === p.room); }
  room(p, s, except) { for (const q of this.players) if (q.room === p.room && q !== p && q !== except) this.tell(q, s); }
  mobsIn(id) { return this.mobs.filter(m => m.room === id); }

  /* ---------- Victoria ---------- */
  vicSay(p, line, kind) {
    p.vic.at = this.t; p.vic.last = line; this.remember(p, 'v', line); this.tell(p, `{WVictoria{M ${kind || 'says'}, "{Y${clean(line)}{M"{x`); if (p.onVictoria) p.onVictoria(line);
  }
  remember(p, who, s) { p.vic.mem.push([who, clean(s).slice(0, 400)]); if (p.vic.mem.length > 30) p.vic.mem.splice(0, p.vic.mem.length - 30); }
  vicFill(p, s) { return s.replace(/\{n\}/g, p.name).replace(/\{l\}/g, p.level).replace(/\{h\}/g, () => plain(this.hint(p))); }
  /* where Victoria can take you: a word for each place in town, every lake, and any place you have seen */
  dest(p, a) {
    a = a.toLowerCase().replace(/^(to )?(the )?/, ''); if (!a) return null;
    const t = Object.keys(SPOTS).find(k => k.startsWith(a) || k === a.split(' ').pop()); if (t) return { room: SPOTS[t], lo: 0 };
    const l = W.AREAS.find(x => x.id.startsWith(a) || x.name.toLowerCase().replace('the ', '').startsWith(a)) || W.AREAS.find(x => x.name.toLowerCase().includes(a)); if (l) return { room: l.id + ':0', lo: l.lo - 5 };
    const id = a.length > 2 && p.seen.find(i => W.rooms[i] && W.rooms[i].name.toLowerCase().includes(a)); return id ? { room: id, lo: 0 } : null;
  }
  /* ---------- Jack ---------- */
  jackSay(p, line) { p.vic.at = this.t; this.remember(p, 'j', line); this.tell(p, `{yJack{c says, "{W${clean(line)}{c"{x`); if (p.onJack) p.onJack(line); }
  jackLine(p, l) { const f = l.filter(x => !(p.said || []).includes(x)), x = this.pick(f.length ? f : l); p.said = [...(p.said || []), x].slice(-24); this.jackSay(p, this.vicFill(p, x)); }
  jackAnswer(p, text) { this.jackLine(p, V.JACK.REPLIES.find(q => q[0].test(text))[1]); }
  jackTalk(p, text) {
    this.remember(p, 'p', '(to Jack) ' + text); if (p.jack.down) return this.tell(p, `{y${this.pick(V.JACK.LINES.snore)}{x\n{D(He has fainted. {Wpray{D for a minute to bring him back.){x`);
    if (!(p.onTalk && p.onTalk(text, [], 'jack'))) this.jackAnswer(p, text);
  }
  /* he steps in front of a blow. The damage is a share of your full health, taken from his. */
  jackBlock(p, m, d) {
    const j = p.jack; if (!j || j.down || m.gladiator || !this.chance(HOUND.block[0])) return false;
    const up = this.jackHurt(p, d / this.stats(p).hp * HOUND.block[1], `{y${this.pick(['Jack leaps in front of you and takes the blow!', 'Jack throws himself in between, all eleven kilos of him!', 'Jack barks at the blow. It hits him instead!'])} {D[${num(d)}]{x`);
    if (up && p.vic.talk && this.t - (p.vic.at || 0) > 8 && this.chance(20)) this.jackLine(p, V.JACK.LINES.block); return true;
  }
  /* he loses this share of his health; false when he faints */
  jackHurt(p, by, words) {
    const j = p.jack; j.hp -= by; this.tell(p, words); if (j.hp > 0) return true;
    j.hp = 0; j.down = true; j.pray = 0; this.art(p, { t: 'faint' }); this.tell(p, `\n${['', '   !!!   J A C K   H A S   F A I N T E D   !!!', ''].map(x => x ? `{1${x}{x` : shade('\u2588\u2588\u2593\u2592'.repeat(12), '121212121212')).join('\n')}\n{YJack says "Oh", rolls over with all four paws in the air, and is gone to the world.{x\n{DHe cannot die. After the fight, type {Wpray{D and stay with him for a minute.{x`);
    if (p.vic.on) this.vicSay(p, this.pick(V.JACK.DOWN)); (p.deeds = p.deeds || []).push('Jack fainted protecting the player'); return false;
  }
  /* can he bite this one now? One killing blow a second is enough for one dog. */
  jackReady(p, f) { const j = p.jack; return !!j && !j.down && !p.limbo && f && !f.isPlayer && !f.gladiator && f.hp > 0 && f.room === p.room && (p.zoom || j.at !== this.t); }
  low(m) { return m.hp <= m.max * (m.boss ? HOUND.boss : HOUND.end); }
  jackRound(p) {
    const j = p.jack; if (!j || j.down) return;
    const weak = this.foes(p).filter(m => this.jackReady(p, m) && this.low(m)).sort((a, b) => b.lv - a.lv)[0]; if (weak) return this.jackKill(p, weak);
    const led = this.t - (p.lead || -9) < 3; if (this.t - (j.ran || -9) > 1 && this.jackReady(p, p.foe) && (led || this.chance(HOUND.bite[0]))) this.hurt(p, p.foe, this.stats(p).swing * (led ? HOUND.lead : HOUND.bite[1]) * (j.treat > 0 ? 1.5 : 1), `{y${led ? 'Jack follows your lead, and ' + this.pick(['his bite', 'his flying leap', 'his charge']) : this.pick(['Jack\'s bite', 'Jack\'s flying leap', 'Jack\'s bite in the ankle', 'Jack\'s charge'])}{w`, true, null, { by: 'jack' });
  }
  /* you hit everything, so he runs circles through everything. What your wave brought to its knees, he finishes. */
  jackZoom(p, s) {
    const j = p.jack, l = this.foes(p), got = []; j.ran = this.t; this.tell(p, `{2\u2726 ${shade('ZOOMIES!', '123456')} {2\u2726 {YJack runs circles through ${l.length > 1 ? 'all ' + l.length + ' of them' : 'the fight'}, biting whatever goes past!{x`);
    for (const m of l) { if (!this.mobs.includes(m) || !this.players.includes(p)) continue; if (this.low(m)) { got.push(m); this.jackKill(p, m, true); } else { this.hurt(p, m, s.swing * HOUND.zoom * (j.treat > 0 ? 1.5 : 1), '{yJack\'s zoomies{w', true, s, { by: 'jack' }); if (this.mobs.includes(m) && this.low(m)) { got.push(m); this.jackKill(p, m, true); } } }
    if (got.length && p.panels) this.art(p, { t: 'finish', move: got.length > 1 ? got.length + ' at once' : 'zoomies', kills: j.kills, boss: got.some(m => m.boss) });
  }
  /* the killing blow. The kill is yours: experience, gold, loot and quests count as always. */
  jackKill(p, m, quiet) {
    const j = p.jack, d = Math.max(1, Math.ceil(m.hp), Math.round(this.stats(p).swing * (.9 + this.rng() * .6))), n = tierOf(d); j.at = this.t; j.kills = (j.kills || 0) + 1; m.hp = 0; const nth = ` {D(killing blow number ${num(j.kills)}){x`;
    if (p.hits) p.hits.push({ to: 'foe', d, n, dead: true, by: 'jack', end: true });
    if (quiet) { this.tell(p, `{2\u2726 {YJack snaps up ${nm(m, 'Y')} on the way past! ${paintNum(d, n)}${nth}`); return this.slay(p, m); }
    const [move, how] = this.pick(m.boss ? V.JACK.ENDBOSS : V.JACK.END), name = move.toUpperCase(), bar = '\u2580\u2584'.repeat(4); if (p.panels || m.boss || j.kills % 100 === 0) this.art(p, { t: 'finish', move: name, kills: j.kills, boss: !!m.boss });
    this.tell(p, `${shade(bar, '1246')} {2\u2726 {WJACK: {x${shade(name + '!', '122456')} {2\u2726 ${shade(bar, '6421')}{x\n{Y${how}{x ${paintNum(d, n)}${nth}`); this.slay(p, m);
    if (j.kills % 100 === 0 && !m.boss) this.jackSay(p, `That was number ${num(j.kills)}! I have been counting. On my toes.`);
  }
  /* Victoria looks after him too, and that never costs you anything */
  jackMend(p) {
    const j = p.jack, [below, by, wait] = HOUND.mend; if (j && j.mend > 0) j.mend--; if (!j || j.down || !p.vic || !p.vic.on || j.mend > 0 || j.hp >= below) return;
    j.mend = wait; j.hp = Math.min(1, j.hp + by); this.penance(p, Math.round(by * 100), this.pick(['turns to Jack, and three bolts of light find him.', 'sings one low note over Jack, and the light obeys.', 'points at Jack without even looking.']), 'jack');
  }
  jackFinds(p, m) {
    if (!p.jack || p.jack.down || !this.chance(12)) return; if (this.chance(25) && p.potions < 20) { p.potions++; return this.tell(p, '{yJack trots up with a healing potion in his mouth. "Fowwnd it," he says, and drops it on your foot.{x'); }
    const g = Math.ceil(F.gold(m.lv) * 2); p.gold += g; this.tell(p, `{yJack digs through its pockets and finds {Y${num(g)} gold{y.{x`);
  }
  /* one second of prayer */
  prayer(p) {
    const j = p.jack; if (p.pose !== 'praying') { if (p.wasPraying) { p.wasPraying = false; if (j.down) this.tell(p, `{DYou break off the prayer after ${j.pray} seconds. The candles will wait for you: {Wpray{D goes on from there.{x`); } return; }
    if (!j.down) { p.pose = 'standing'; p.wasPraying = false; return; } p.wasPraying = true; j.pray++;
    const l = V.JACK.PRAY.find(x => x[0] === j.pray); if (l) this.tell(p, `{Y${l[1]}{x`); if (j.pray === 30) this.art(p, { t: 'prayer', p: .5, vic: p.vic.on });
    if (j.pray < PRAYER) return;
    j.down = false; j.hp = 1; j.pray = 0; p.pose = 'standing'; p.wasPraying = false; this.art(p, { t: 'prayer', p: 1, rise: 1, vic: p.vic.on }); this.tell(p, `${rainbow('*** The light bursts, and Jack jumps up! ***')}`); this.room(p, `{YLight bursts around ${p.name}, and Jack jumps up!{x`);
    (p.deeds = p.deeds || []).push('the player prayed for a minute and brought Jack back'); this.jackLine(p, V.JACK.LINES.wake); if (p.vic.on) this.vicSay(p, this.vicFill(p, this.pick(V.JACK.UP))); this.save(p);
  }
  banter(p) { const b = V.JACK.BANTER.filter(b => !(p.said || []).includes(b[0][1])), l = this.pick(b.length ? b : V.JACK.BANTER); p.said = [...(p.said || []), l[0][1]].slice(-24); for (const [w, x] of l) w === 'j' ? this.jackSay(p, x) : this.vicSay(p, x); }
  /* something happened: note it, and maybe remark on it */
  vicEvent(p, ev, note, chance) {
    const v = p.vic; if (!v) return; p.deeds = p.deeds || []; if (note) { p.deeds.push(note); if (p.deeds.length > 8) p.deeds.shift(); }
    const up = p.jack && !p.jack.down;
    if ((!v.on && !up) || !v.talk || (chance < 100 && (this.t - (v.at || 0) < 8 || !this.chance(v.talk > 1 ? chance : chance / 3)))) return;
    if (up && v.on && ev === 'idle' && this.chance(35)) return this.banter(p);
    if (up && V.JACK.LINES[ev] && (!v.on || this.chance(40))) return this.jackLine(p, V.JACK.LINES[ev]); if (!v.on) return;
    if (note && chance >= 100 && p.onBigMoment && p.onBigMoment(note)) return;
    const l = ev === 'area' ? [V.LINES.area[W.rooms[p.room].area]] : V.LINES[ev], fresh = l.filter(x => !(p.said || []).includes(x)), x = this.pick(fresh.length ? fresh : l); p.said = [...(p.said || []), x].slice(-24); this.vicSay(p, this.vicFill(p, x));
  }
  /* healing comes out of her grace: 100 at most. It returns between fights, faster while you rest. */
  grace(p, n) { p.vic.grace = Math.max(0, p.vic.grace - n); if (n && p.vic.grace < 10) this.tell(p, '{MVictoria\'s light flickers. {DShe has no more healing in her until this fight is over.{x'); }
  vicHeal(p, pc, words, plainly) { const s = this.stats(p), h = Math.round(s.hp * pc / 100 * (1 + Math.min(.2, p.vic.bond / 5000)) * (1 + (p.beads.mercy || 0) / 50)); p.hp = Math.min(s.hp, p.hp + h); if (!plainly) return this.penance(p, h, words); this.tell(p, `{WVictoria{G ${words} {D[+${num(h)}]{x`); }
  vicRound(p) {
    const v = p.vic, f = p.foe; if (!v || !v.on || !f || f.isPlayer || f.gladiator) return; const s = this.stats(p); for (const k of ['cure', 'save', 'smite']) if (p['v' + k] > 0) p['v' + k]--;
    if (p.hp < s.hp * .28 && !p.vsave && v.grace >= 35) { p.vsave = 5; this.vicHeal(p, 28, 'rises into the air, and three bolts of light tear out of her hands into you!'); this.grace(p, 35); return this.vicEvent(p, 'save', '', 60); }
    if (p.hp < s.hp * .6 && !p.vcure && v.grace >= 10) { p.vcure = 3; this.vicHeal(p, 8, 'points at you, and the light obeys.'); this.grace(p, 10); return this.vicEvent(p, 'heal', '', 10); }
    if (this.lastBreath(p, s)) return;
    /* nobody needs her light just now, so the foe gets it. Her next small heal waits for it. */
    if (!p.vsmite && !p.vcure && p.hp > s.hp * .75 && v.grace >= 35 && !f.wind) { p.vsmite = 4; p.vcure = 3; p.vheal = Math.max(p.vheal || 0, this.t + 6); return this.smite(p, s); }
    if (this.chance(35)) { this.hurt(p, f, s.swing * .5, `{M${this.pick(['Victoria\'s wail', 'Victoria\'s lament', 'Victoria\'s cold hand'])}{w`, true, s, { by: 'vic' }); if (this.mobs.includes(f) && !f.fx.weak && this.chance(20)) { f.fx.weak = { n: 3, v: 15 }; this.tell(p, `{M${Nm(f, 'M')} shivers. {DIt hits 15% less hard for a moment.{x`); } }
  }
  /* you spoke to her: do what was asked, then answer. Returns what she did, for the talking part. */
  vicHear(p, text) {
    const v = p.vic, did = []; v.bond++; this.remember(p, 'p', text);
    if (/\b(come|follow|join|let'?s go)\b/i.test(text) && !v.on) { v.on = true; did.push('she rejoined the player'); this.tell(p, '{WVictoria gathers her skirts and falls in beside you.{x'); }
    if (!v.on) { this.tell(p, '{DVictoria is waiting at the temple. Say {Wvictoria come{D to call her.{x'); return null; }
    if (/\b(stay|wait) (here|behind)\b|\bgo (home|away)\b/i.test(text)) { v.on = false; this.vicSay(p, 'As you wish. I\'ll be at the temple, reorganising the candles. Call me and I\'ll come.'); return null; }
    if (/\b(be quiet|hush|shut up|silence)\b/i.test(text)) { v.talk = 0; did.push('she agreed to stop chattering unless spoken to'); } else if (/\b(talk more|be chatty|chatty|speak up)\b/i.test(text)) { v.talk = 2; did.push('she agreed to chatter freely'); }
    if (/\b(heal|cure|patch|mend|genees)/i.test(text) && /\bjack\b/i.test(text)) { if (p.jack.down) did.push('she could not heal Jack: he has fainted, and only a minute of prayer wakes him'); else { p.jack.hp = 1; did.push('she healed Jack completely, which costs her nothing'); this.tell(p, '{WVictoria{G lays one finger on Jack\'s nose. He is as good as new.{x'); } }
    else if (/\b(heal|cure|patch|hurt|genees)/i.test(text) && p.hp < this.stats(p).hp) { if (this.t < (p.vheal || 0)) did.push('she is still catching her breath from the last healing'); else if (v.grace < 20) { did.push('she could not heal: her grace is used up and only returns between fights'); this.tell(p, '{MVictoria holds out her hands, and nothing comes. {DHer grace returns between fights, and faster while you rest.{x'); } else { p.vheal = this.t + 10; this.vicHeal(p, p.foe ? 15 : 40, 'closes her eyes, and warmth pours into you.'); this.grace(p, 20); did.push('she healed the player'); } }
    if (/\bscream\b/i.test(text)) { if (this.canScream(p)) { this.bansheeScream(p); return null; } this.vicSay(p, p.foe && !p.foe.gladiator ? `I cannot scream again yet. Give my throat ${Math.max(1, Math.ceil((p.screamAt || 0) - this.t))} seconds, dear.` : 'I keep that one for a real fight. It is terrible for the glassware.'); return null; }
    if (/\b(bless|protect|buff)\b/i.test(text)) did.push('nothing new: her blessing is always on the player and never wears off');
    if (/\bsell (all|everything|my|this|the|these|it)\b/i.test(text)) { CMD.sell(this, p, 'all'); return null; }
    const want = text.match(/^(?:please |can i |i want to |let me )?buy (?:me )?(.+)$/i); if (want && !/something|anything/.test(want[1])) { CMD.buy(this, p, want[1].replace(/[^a-z0-9 ]/gi, '')); return null; }
    if (!/\b(take|bring|astral|teleport)\b/i.test(text) && /\b(shop|store|wares|for sale|merchant|bag|do you sell|are you selling|buy something|buy anything|spend)\b|\bgold\b.*\b(for|on)\b/i.test(text)) { CMD.shop(this, p); return null; }
    const to = text.match(/\b(?:astral|teleport|take (?:me|us)|bring (?:me|us)|beam (?:me|us)(?: up)?)\b\s*(?:me|us)?\s*(?:to)?\s*(.*)$/i); if (to && to[1] && this.dest(p, to[1].replace(/[^a-z' ]/gi, '').trim())) { CMD.astral(this, p, to[1].replace(/[^a-z' ]/gi, '').trim()); did.push('she teleported the player through the astral plane'); }
    return did;
  }
  vicAnswer(p, text) {
    const t = !/what (now|next)/i.test(text) && /\?|\b(how|what|when|where|why|which|explain)\b/i.test(text) && HELP.about(text)[0]; if (t) return this.vicSay(p, this.pick(['Ah, I know this one.', 'A sensible question. Who are you and what have you done with my friend?', 'I wrote half that book, dear.']) + ` ${t.sum || t.title + '.'} It is all written down: type help ${t.id}.`);
    const [, l] = V.REPLIES.find(q => q[0].test(text)) || V.REPLIES[V.REPLIES.length - 1]; const f = l.filter(x => !(p.said || []).includes(x)), x = this.pick(f.length ? f : l); p.said = [...(p.said || []), x].slice(-24); this.vicSay(p, this.vicFill(p, x)); }
  /* a key or button in a client: heal, bless, follow (come or wait), chat (quiet or chatty) */
  vicOrder(p, k) {
    if (p.limbo) return p.limbo.s === 'riddle' ? this.riddleHint(p, 'v') : this.tell(p, '{DVictoria sits beside your body, and waits.{x');
    const v = p.vic, wait = Math.ceil((p.vheal || 0) - this.t), say = x => this.vicSay(p, this.pick(V.ORDERS[x]));
    if (k === 'follow') { const on = v.on; this.vicHear(p, on ? 'wait here' : 'come along'); if (!on) say('come'); return; }
    if (!v.on) return this.vicHear(p, k);
    if (k === 'chat') { const q = v.talk > 0; this.vicHear(p, q ? 'be quiet' : 'talk more'); return say(q ? 'quiet' : 'chatty'); }
    if (k === 'heal') { if (p.hp >= this.stats(p).hp) return say('well'); if (wait > 0) return this.tell(p, `{DVictoria is catching her breath. She can heal you again in ${wait} second${wait > 1 ? 's' : ''}.{x`); if (v.grace < 20) return this.vicHear(p, 'heal me'); this.vicHear(p, 'heal me'); return say('heal'); }
  }
  talk(p, text) { const did = this.vicHear(p, text); if (did && !(p.onTalk && p.onTalk(text, did))) this.vicAnswer(p, text); }

  /* ---------- numbers ---------- */
  classes(p) { return p.cls2 ? [CLASSES[p.cls], CLASSES[p.cls2]] : [CLASSES[p.cls]]; }
  skills(p) {
    const seen = {}, out = [];
    for (const c of this.classes(p)) for (const k of c.skills) if (!seen[k[0]]) { seen[k[0]] = 1; out.push({ name: k[0], lv: k[1], kind: k[2], cost: k[3], pow: k[4], cd: k[5] || 0, line: k[6], known: p.level >= k[1] }); }
    return out.sort((a, b) => a.lv - b.lv);
  }
  arm(p) { return ARMS.ARMS[p.cls]; }
  armArt(p) { return { t: 'weapon', kind: this.arm(p).kind, name: this.arm(p).name, rank: p.chaos ? p.chaos.rank : 0, melds: p.chaos ? Object.assign({}, p.chaos.melds) : {} }; }
  /* the weapon in colour: it takes the colour melded most, and a grander word as it grows */
  chaosName(p) {
    const c = p.chaos, A = this.arm(p); if (!c) return `{D${A.plain}{x`;
    const top = COLOURS.filter(k => c.melds[k]).sort((a, b) => c.melds[b] - c.melds[a])[0] || 'crimson', age = ARMS.AGES.find(x => c.rank >= x[0]);
    return `{${ORBS[top][0]}the ${age ? age[1] + ' ' : ''}${A.name}{x`;
  }
  /* one meld: how much it counted (1 or 2), or why it could not be done */
  meldOne(p, c) {
    const have = p.orbs[c] || 0; if (!p.chaos) { if (!have) return `You need an orb of chaos to wake your weapon. Quests and lake bosses give them, and Victoria sells them: {Wshop{x.`; p.orbs[c]--; p.chaos = { rank: 1, melds: { [c]: 1 }, held: true }; return 1; }
    const r = p.chaos.rank, cost = meldCost(r), top = meldCap(p.level); if (r >= 100) return 'Your weapon can hold no more chaos. Frankly, neither can the building.'; if (r >= top) return `At level ${num(p.level)} your weapon can only reach rank ${top}. Grow, and it will grow with you.`;
    if (have < cost) return `This meld needs ${cost} ${c} orb${cost > 1 ? 's' : ''}. You have ${have}. You can {Wtransmute ${c}{x: two of other colours make one.`;
    p.orbs[c] -= cost; const n = this.chance(W.rooms[p.room].tag === 'forge' ? 25 : 10) && r + 2 <= top ? 2 : 1; p.chaos.rank += n; p.chaos.melds[c] = (p.chaos.melds[c] || 0) + n; return n;
  }
  canMeld(p) { return !p.chaos ? COLOURS.some(c => p.orbs[c] > 0) : p.chaos.rank < meldCap(p.level) && COLOURS.some(c => (p.orbs[c] || 0) >= meldCost(p.chaos.rank)); }
  meldMenu(p) {
    if (!this.canMeld(p)) { if (!p.chaos) return this.tell(p, this.meldOne(p, 'crimson')); const r = p.chaos.rank; CMD.orbs(this, p); if (r >= 100 || r >= meldCap(p.level)) this.tell(p, this.meldOne(p, 'crimson')); return; }
    const cost = p.chaos ? meldCost(p.chaos.rank) : 1, can = COLOURS.filter(c => (p.orbs[c] || 0) >= cost), go = a => () => { CMD.meld(this, p, a); if (this.canMeld(p)) this.meldMenu(p); };
    this.tell(p, `{CWhat shall ${this.chaosName(p)}{C eat?{x {D(${cost} orb${cost > 1 ? 's' : ''} for one meld)`);
    this.offer(p, [...can.map(c => [`{${ORBS[c][0]}${c}{x: ${ORBS[c][1]} {D(you have ${p.orbs[c]}){x`, go(c)]), ['{WAs much as it can take{x', () => CMD.meld(this, p, 'all')]]);
  }
  itemPower(i) { return i.l * RARE[i.r][2]; }
  stats(p) {
    const L = p.level, cs = this.classes(p), avg = k => cs.reduce((t, c) => t + (c[k] || 0), 0) / cs.length, R = RACES[p.race];
    const b = { dmg: 0, hp: 0, mana: 0, crit: 0, ward: 0, dodge: 0, swing: 0 };
    if (p.vic) { b.dmg += 10; b.ward += 10; } /* Victoria's blessing never wears off */
    let arm = 0;
    for (const s in p.eq) {
      const i = p.eq[s]; arm += this.itemPower(i);
      for (const a of i.a || []) b[AFFIX[a]] += RARE[i.r][3];
    }
    for (const k in p.fx) for (const s in p.fx[k]) if (s in b) b[s] += p.fx[k][s];
    const ch = p.chaos, cm = ch ? ch.melds : {};
    const wr = .95 + .01 * (ch ? ch.rank : 0);
    const m = p.mastery;
    const extra = this.skills(p).filter(k => k.known && k.kind === 'swing').map(k => k.pow * 100).sort((x, y) => y - x).slice(0, 4);
    if (b.swing) extra.push(b.swing); if (cm.umbral) extra.push(Math.min(60, cm.umbral * 1.2));
    return {
      hp: Math.round(F.hp(L) * avg('hp') * R.hp * (1 + b.hp / 100) * (1 + p.vigour / 100) * (1 + (p.beads.life || 0) / 100) * (m ? 1.15 : 1)),
      mana: Math.round(F.mana(L) * avg('mana') * R.mana * (1 + b.mana / 100) * (1 + (p.beads.spirit || 0) / 50)),
      swing: F.swing(L) * (.45 + .65 * wr) * avg('dmg') * R.dmg * (1 + b.dmg / 100) * (1 + p.might / 100) * (1 + (p.beads.strength || 0) / 100) * (1 + Math.min(30, (cm.crimson || 0) * .6) / 100) * (m ? 1.2 : 1),
      crit: 5 + avg('crit') + (R.crit || 0) + b.crit + Math.min(25, (cm.golden || 0) * .5),
      ward: Math.min(75, 45 * Math.min(1.25, arm / ARMOUR.length / L) + b.ward * .7), dodge: 8 + b.dodge, extra,
      leech: Math.min(10, (cm.verdant || 0) * .25), sip: Math.min(3, (cm.azure || 0) * .06), regen: R.regen || 1
    };
  }

  /* ---------- the clock: call once a second ---------- */
  tick() {
    this.t++;
    for (const d of this.dead.filter(d => d.at <= this.t)) { this.dead.splice(this.dead.indexOf(d), 1); const m = this.spawn(d.b); for (const p of this.players) if (p.room === m.room) this.tell(p, `{D${Nm(m, 'D')}${tag(p, m)}{D arrives.{x`); }
    for (const id in this.ground) { this.ground[id] = this.ground[id].filter(g => g.until > this.t); if (!this.ground[id].length) delete this.ground[id]; }
    if (this.t % 2 === 0) this.round();
    for (const p of [...this.players]) {
      p.played++;
      for (const k in p.fx) if (--p.fx[k].t <= 0) { delete p.fx[k]; this.tell(p, `{D${cap(k)} wears off.{x`); }
      if (p.limbo) { this.limboTick(p); if (this.t % 60 === 0) this.save(p); if (p.dirty) this.prompt(p); continue; }
      if (p.lag > 0) p.lag--;
      while (p.queue.length && p.lag <= 0) this.run(p, p.queue.shift());
      if (p.jack) this.prayer(p);
      if (this.t % 3 === 0) this.regen(p);
      if (p.again && !p.foe) { p.again = false; if (this.canArrive(p)) this.arrive(p); }
      if (!p.foe && p.pose === 'standing' && this.t > (p.calm || 0) && this.t % 4 === 0 && !(p.ask && this.t - p.ask.at < 90)) {
        const m = this.mobsIn(p.room).find(m => m.fl.includes('a') && !m.scared && !m.foes.length && m.lv > p.level * .75 && !m.fx.stun);
        if (m && this.chance(40)) { this.tell(p, `{R${Nm(m, 'R')}${tag(p, m)}{R attacks you!{x`); this.engage(p, m); }
      }
      if (p.vic && !p.foe && !p.ask && p.pose !== 'praying' && this.t - (p.vic.at || 0) > (p.vic.talk > 1 ? 45 : 150) && this.t % 5 === 0) this.vicEvent(p, p.vic.on && this.chance(30) && p.gold > S.beadCost(p.beads[this.nextBead(p)] || 0) * 1.2 && this.beads(p) < 100 ? 'rich' : 'idle', '', 25);
      if (this.t % 60 === 0) this.save(p);
      if (p.dirty) this.prompt(p);
    }
    this.mobs = this.mobs.filter(m => !m.until || m.until > this.t || m.foes.length); /* strays wander off */
    for (const m of this.mobs) if (m.scared && m.scared.until <= this.t) this.comeBack(m);
    if (this.t % 3 === 0) for (const m of this.mobs) if (!m.scared && !m.foes.length && (m.wind = 0, m.hp < m.max)) m.hp = Math.min(m.max, m.hp + Math.ceil(m.max * .12));
  }
  regen(p) {
    const s = this.stats(p), temple = W.rooms[p.room].tag === 'temple' ? 2 : 1, was = p.hp + p.mana;
    const rate = p.foe ? 0 : { standing: 4, resting: 10, praying: 10, sleeping: 16 }[p.pose];
    p.hp = Math.min(s.hp, p.hp + Math.ceil(s.hp * rate * s.regen * temple / 100));
    p.mana = Math.min(s.mana, p.mana + Math.ceil(s.mana * (rate * temple || 3.5) / 100));
    if (p.vic && !p.foe) { const v = p.vic, g = v.grace; v.grace = Math.min(100, g + ({ standing: 2, resting: 5, praying: 5, sleeping: 5 }[p.pose]) * temple); if (v.on && p.pose === 'standing' && p.hp < s.hp * .5 && v.grace > 60) { this.vicHeal(p, 20, 'mends the worst of it while you walk.', true); v.grace -= 15; } }
    if (p.jack && !p.jack.down && !p.foe) p.jack.hp = Math.min(1, p.jack.hp + (p.vic && p.vic.on ? .15 : .06) * temple);
    if (p.pose !== 'standing' && p.hp + p.mana > was && p.hp === s.hp && p.mana === s.mana) this.tell(p, '{GYou feel completely restored.{x');
  }

  /* ---------- fighting ---------- */
  engage(p, foe) {
    if (p.limbo || foe.limbo) return; p.pose = 'standing'; p.foe = foe; p.ask = null; p.again = true;
    if (!foe.isPlayer && (foe.boss || foe.gladiator || !p.met.includes(foe.name))) { if (!foe.gladiator && !p.met.includes(foe.name)) p.met.push(foe.name); this.art(p, { t: 'face', name: foe.name, area: foe.area }); if (foe.boss) this.vicEvent(p, 'bossfight', '', 100); }
    if (foe.isPlayer) { if (!foe.foe) { foe.foe = p; foe.pose = 'standing'; } } else if (!foe.foes.includes(p)) foe.foes.push(p);
  }
  stopFight(p) {
    if (p.foe && !p.foe.isPlayer) p.foe.foes = p.foe.foes.filter(q => q !== p);
    for (const m of this.mobs) if (m.foes.includes(p)) m.foes = m.foes.filter(q => q !== p);
    for (const q of this.players) if (q.foe === p) q.foe = null;
    if (p.foe && p.foe.gladiator && !p.foe.foes.length) this.mobs = this.mobs.filter(m => m !== p.foe);
    p.foe = null;
  }
  round() {
    for (const p of [...this.players]) {
      if (!p.foe) continue;
      if (p.foe.hp <= 0 || p.foe.room !== p.room) { this.stopFight(p); continue; }
      const s = this.stats(p); let n = 1; for (const e of s.extra) if (this.chance(e)) n++;
      for (let i = 0; i < n && p.foe; i++) this.strike(p, 1, null, s);
      if (p.foe && p.comp && !p.foe.isPlayer) {
        if (p.comp.k === 'sellsword') this.hurt(p, p.foe, s.swing * .75, `{y${COMPANIONS.sellsword[0].split(' ')[0]}`);
        if (p.comp.k === 'healer') p.hp = Math.min(s.hp, p.hp + Math.ceil(s.hp * .05));
      }
      if (p.foe) this.vicRound(p);
      if (p.foe) this.jackRound(p); if (p.foe && !p.foe.isPlayer && !p.foe.gladiator) this.jackMend(p);
      for (const k in p.cd) if (--p.cd[k] <= 0) delete p.cd[k];
    }
    for (const p of this.players) if (!p.foe) for (const k in p.cd) if (--p.cd[k] <= 0) delete p.cd[k];
    for (const m of [...this.mobs]) {
      if (!this.mobs.includes(m)) continue;
      if (m.fx.dot && m.fx.dot.n-- > 0) { const d = m.fx.dot; if (this.players.includes(d.by) && d.by.room === m.room) { this.hurt(d.by, m, d.dmg, '{gYour ' + d.name, true); if (!this.mobs.includes(m)) continue; } } else delete m.fx.dot;
      if (m.fx.weak && --m.fx.weak.n <= 0) delete m.fx.weak;
      if (m.fx.stun && --m.fx.stun >= 0) { if (!m.fx.stun) delete m.fx.stun; continue; }
      m.foes = m.foes.filter(p => this.players.includes(p) && p.room === m.room);
      if (m.foes.length) this.mobTurn(m);
    }
    for (const p of this.players) if (p.foe) this.tell(p, this.bars(p)); /* how the fight stands, after every round */
  }
  /* everything that fights you, the one you aim at first */
  foes(p) { return p.foe ? p.foe.isPlayer ? [p.foe] : [p.foe, ...this.mobs.filter(m => m !== p.foe && m.foes.includes(p) && m.room === p.room)] : []; }
  bars(p) {
    const l = this.foes(p), show = l.slice(0, 5), w = Math.min(22, Math.max(...show.map(m => m.name.length)));
    return show.map((m, i) => { const f = Math.max(0, Math.min(1, m.hp / (m.isPlayer ? this.stats(m).hp : m.max))), n = Math.max(1, Math.round(f * 12)), c = f > .6 ? 'G' : f > .3 ? 'Y' : 'R'; return `  {${i ? 'D' : 'W'}${m.name.length > w ? m.name.slice(0, w - 1) + '.' : dressed(m) + ' '.repeat(w - m.name.length)} {D[{${c}${'\u2588'.repeat(n)}{D${'\u2591'.repeat(12 - n)}] {${c}${String(Math.max(1, Math.ceil(f * 100))).padStart(3)}%{x${tag(p, m)}${m.fx.stun ? ' {Ystunned{x' : ''}`; }).join('\n') + (l.length > 5 ? `\n  {Dand ${l.length - 5} more{x` : '');
  }
  mobTurn(m) {
    const p = m.wind && m.foes.includes(m.aim) ? m.aim : this.pick(m.foes); if (!p.foe) p.foe = m;
    const s = this.stats(p);
    /* a boss draws back for one great blow, and gives you time to brace */
    if (m.boss) {
      if (m.wind) { if (--m.wind) return; m.rest = 4 + this.r(3); return this.blow(p, m, s); }
      m.rest = m.rest === undefined ? 3 : m.rest - 1; if (m.rest <= 0) { m.wind = 2; m.aim = p; p.guard = 0; return this.tell(p, `\n{1>>> {W${Nm(m, 'W')} ${this.pick(['draws back for a terrible blow', 'takes a deep, deep breath', 'gathers everything it has'])}! {1<<<{x  {YType {Wbrace{Y, or just {Wb{Y, or stun it. Quickly!{x`); }
    }
    const spell = m.fl.includes('c') && this.chance(22);
    if (!spell && this.chance(s.dodge)) return this.tell(p, `{c${Nm(m, 'c')} swings and misses you.{x`);
    let d = F.mobDmg(m.lv) * (m.boss ? F.bossDmg : 1) * (m.tough || 1) * (.75 + this.rng() * .5) * (spell ? 1.5 : 1);
    if (m.fx.weak) d *= 1 - m.fx.weak.v / 100;
    /* being far above or below your level matters */
    d *= Math.min(2.5, Math.max(.4, 1 + (m.lv - p.level) / Math.max(12, p.level) * 1.5));
    d *= 1 - s.ward / 100;
    if (p.comp && p.comp.k === 'shieldmate') d *= .67; if (m !== p.foe) d *= F.crowd; /* a crowd gets in its own way */
    d = Math.max(1, Math.round(d)); if (this.jackBlock(p, m, d)) return; p.hp -= d;
    const n = tierOf(d), v = paintHit(DAMAGE[n][1], n); if (p.hits) p.hits.push({ to: 'me', d, n });
    this.tell(p, spell ? `{M${Nm(m, 'M')} hurls a spell that ${v}{M you! ${paintNum(d, n)}` : `{r${Nm(m, 'r')} ${v}{r you. ${paintNum(d, n)}`);
    if (p.hp <= 0) return this.die(p, m.name); if (this.lastBreath(p, s)) return;
    if (p.hp < s.hp * p.opt.wimpy / 100 && !p.warned) { p.warned = true; this.tell(p, '{RYou are badly hurt! Try {Wquaff{R or {Wflee{R.{x'); }
    if (p.hp > s.hp * .5) p.warned = false;
  }
  /* the great blow of a boss */
  blow(p, m, s) {
    const ready = p.guard > 0; p.guard = 0; let d = F.mobDmg(m.lv) * F.bossDmg * F.blow * (.9 + this.rng() * .2) * (m.fx.weak ? 1 - m.fx.weak.v / 100 : 1) * Math.min(2.5, Math.max(.4, 1 + (m.lv - p.level) / Math.max(12, p.level) * 1.5)) * (1 - s.ward / 100) * (ready ? .22 : 1) * (p.comp && p.comp.k === 'shieldmate' ? .67 : 1); d = Math.max(1, Math.round(d)); p.hp -= d;
    const n = tierOf(d); if (p.hits) p.hits.push({ to: 'me', d, n, big: true, held: ready }); this.tell(p, ready ? `{G${Nm(m, 'G')} strikes, and you hold! {x${paintNum(d, n)} {GIt staggers: your next blow hits half as hard again.{x` : `{1${Nm(m, '1')} lands the great blow! {xIt ${paintHit(DAMAGE[n][1], n)}{R you. ${paintNum(d, n)}{x`); if (ready) p.open = this.t + 8;
    if (!ready && p.jack && !p.jack.down) this.jackHurt(p, HOUND.blow, `{yThe blow catches Jack as well, and he rolls over three times. {D(Had you braced, he would have hidden behind you.){x`);
    if (p.hp <= 0) return this.die(p, m.name); this.lastBreath(p, s);
  }
  /* skills that reach everybody in the room; whoever is hit joins the fight */
  area(p, k, s) {
    const main = p.foe, all = this.mobsIn(p.room).filter(m => !m.gladiator && m !== main); if (main.isPlayer || main.gladiator) return this.strike(p, k.pow, k.line, s);
    this.tell(p, `{C${k.line}${all.length ? `, and it reaches all ${all.length + 1} of them` : ''}!{x`); const hit = [main, ...all]; p.zoom = !!p.jack && !p.jack.down; for (const m of all) { if (!m.foes.includes(p)) m.foes.push(p); }
    for (const m of hit) { if (!this.mobs.includes(m) || !this.players.includes(p)) continue; this.hurt(p, m, s.swing * k.pow * (m === main ? 1 : F.splash), k.kind === 'panic' ? '{MThe nightmare' : '{CThe wave', false, s); if (k.kind === 'panic' && this.mobs.includes(m)) { m.fx.weak = { n: 5, v: 20 }; if (this.chance(m.boss ? 30 : 65)) { this.stun(p, m, m.boss ? 1 : 2, 'flees in circles from something only it can see'); } } }
    if (p.zoom) this.jackZoom(p, s); p.zoom = false; if (!p.foe) { const o = this.mobs.find(m => m.foes.includes(p) && m.room === p.room); if (o) p.foe = o; }
  }
  stun(p, m, n, how) { m.fx.stun = n; this.tell(p, `{Y${Nm(m, 'Y')} ${how || 'is stunned'}!{x${m.wind ? ' {GThe great blow comes to nothing.{x' : ''}`); if (m.wind) { m.wind = 0; m.rest = 4 + this.r(3); } }
  strike(p, mult, line, s) {
    const f = p.foe; s = s || this.stats(p);
    if (!line && this.chance(f.isPlayer ? this.stats(f).dodge : 6)) return this.tell(p, `{DYou miss ${nm(f, 'D')}.{x`);
    this.hurt(p, f, s.swing * mult, line, false, s);
  }
  hurt(p, f, d, line, quiet, s, by) {
    s = s || this.stats(p); if (!quiet && p.open) { if (p.open >= this.t) d *= 1.5; p.open = 0; }
    const crit = !quiet && this.chance(s.crit), fl = f.level || f.lv; d *= (.85 + this.rng() * .3) * (crit ? 2 : 1);
    d *= Math.min(1.4, Math.max(.4, 1 + (p.level - fl) / Math.max(12, fl) * .8));
    if (f.isPlayer) d *= .45 * (1 - this.stats(f).ward / 100);
    d = Math.max(1, Math.round(d));
    const n = tierOf(d), v = i => paintHit(DAMAGE[n][i], n), his = f.hp <= f.max * HOUND.steal && this.jackReady(p, f); f.hp -= d; const jacks = f.hp <= 0 && his; if (jacks) f.hp = 1; if (p.hits) p.hits.push({ to: 'foe', d, n, crit, dead: f.hp <= 0, ...by }); if (f.hits) f.hits.push({ to: 'me', d, n });
    if (!quiet) p.top = Math.max(p.top || 0, d);
    if (n === CHAOTIC && !quiet && this.t - (p.chaosAt || -99) > 45) { p.chaosAt = this.t; this.art(p, { t: 'banner', s: 'CHAOTIC', ramp: 'fire', sub: d + ' DAMAGE' }); }
    this.tell(p, (line ? line.startsWith('{') ? `${line} ${v(1)} {y${nm(f, 'y')}` : `{C${line}, and {y${nm(f, 'C')} is ${v(3)}` : `{wYou ${v(2)} {y${nm(f, 'y')}`) + (crit ? `{D, ${shade('CRITICAL HIT!', '1212')}` : '{D.') + ` ${paintNum(d, n)}`);
    if (f.isPlayer) this.tell(f, `{r${p.name} ${v(1)}{r you. ${paintNum(d, n)}`);
    if (s.leech && !quiet) p.hp = Math.min(s.hp, p.hp + Math.ceil(d * s.leech / 100));
    if (s.sip && !quiet) p.mana = Math.min(s.mana, p.mana + Math.ceil(s.mana * s.sip / 100));
    if (jacks || !p.zoom && f.hp > 0 && this.jackReady(p, f) && this.low(f)) { if (!p.zoom) this.jackKill(p, f); } else if (f.hp <= 0) f.isPlayer ? this.duelWon(p, f) : this.slay(p, f);
    return d;
  }
  duelWon(p, f) {
    this.stopFight(f); this.stopFight(p); f.hp = this.stats(f).hp; p.hp = this.stats(p).hp; p.streak++; p.best = Math.max(p.best, p.streak); f.streak = 0;
    for (const q of this.players) this.tell(q, `{Y[Battlefield] ${p.name} defeats ${f.name}!{x`);
  }
  die(p, by) {
    const foe = p.foe, sand = foe && foe.gladiator; this.stopFight(p); p.fx = {}; p.queue = []; p.lag = 0; p.warned = false;
    if (sand) { p.hp = this.stats(p).hp; p.streak = 0; return this.tell(p, `{YYou fall to the sand, and the sand politely puts you back together.{x Nothing is lost here except your winning streak.`); }
    if (p.race === 'unliving') return this.undying(p, by, foe);
    p.deaths++; p.xp = Math.max(0, p.xp - 25); this.art(p, { t: 'death' }); this.tell(p, `\n{R*** ${cap(by)} has slain you. ***{x\nCold water closes over your head...\n`);
    this.room(p, `{R${p.name} has fallen!{x`); p.room = W.temple; p.pose = 'standing'; p.hp = Math.ceil(this.stats(p).hp * .3); this.look(p); this.vicEvent(p, 'death', `the player was killed by ${by} and woke in the temple`, 100);
    this.tell(p, '{DYou keep everything you carry, but lose some progress towards your next level. {WRest{D here to heal. More: {Whelp death{D.{x'); this.save(p);
  }
  party(p) { const lead = p.group || p; return this.players.filter(q => (q === lead || q.group === lead) && q.room === p.room); }
  slay(p, m) {
    this.mobs = this.mobs.filter(x => x !== m);
    const hunters = [...new Set([...m.foes, p, ...this.party(p)])].filter(q => this.players.includes(q) && q.room === m.room);
    for (const q of hunters) if (q.foe === m) q.foe = null;
    for (const q of hunters) if (!q.foe) { const o = this.mobs.find(x => x.foes.includes(q)); if (o) q.foe = o; }
    this.tell(p, `{Y${Nm(m, 'Y')} is DEAD!{x`); this.room(p, `{D${p.name} has slain ${nm(m, 'D')}.{x`);
    if (m.gladiator) {
      p.streak++; p.best = Math.max(p.best, p.streak); const q = 3 + Math.min(7, p.streak); p.qp += q; p.hp = this.stats(p).hp;
      return this.tell(p, `{YThe crowd roars!{x Win number ${p.streak} in a row earns you {C${q} quest points{x. Your wounds close.`);
    }
    if (!m.stray) this.dead.push({ at: this.t + (m.boss ? F.bossRespawn : F.respawn), b: m.base });
    const share = hunters.length > 1 ? .7 : 1;
    for (const q of hunters) {
      q.kills++;
      const tol = tolerance(q.level), diff = m.lv - q.level;
      const f = diff >= -tol ? 1 + Math.min(.5, Math.max(0, diff) / (2 * tol)) : Math.max(0, 1 + (diff + tol) / tol);
      const g = Math.ceil(F.gold(m.lv) * (.7 + this.rng() * .6) * (m.boss ? 6 : 1) * (RACES[q.race].gold || 1) * (1 + (q.beads.fortune || 0) * .03) * share); q.gold += g;
      const xp = F.killXp(q.level) * f * share * (m.boss ? 3 : 1);
      this.tell(q, `{DYou gain {Y${num(g)} gold{D${xp > 0 ? ` and {Y${Math.round(xp * (RACES[q.race].xp || 1) * this.xpRate)}%{D of a level` : ', but learn nothing from so weak a foe'}.{x`);
      if (m.boss) {
        const first = !q.slain[m.area]; q.slain[m.area] = (q.slain[m.area] || 0) + 1;
        if (first) { this.art(q, { t: 'banner', s: 'VICTORY', ramp: 'gold', sub: 'LAKE CONQUERED' }); this.tell(q, `{M*** You have conquered ${areaOf(m.area).name}! ***{x`); for (const o of this.players) if (o !== q) this.tell(o, `{M[Deeds] ${q.name} has defeated ${m.name}!{x`); }
        this.orb(q, 3);
        const b = areaOf(m.area).boss; if (first || this.chance(25)) this.give(q, { n: b[2], s: b[3], l: Math.round(m.lv * 1.06) + 1, r: 3, a: this.affixes(3), u: 1 });
      } else if (this.chance(5)) this.orb(q, 1);
      if (q.comp && --q.comp.n <= 0) { this.tell(q, `{y${COMPANIONS[q.comp.k][0]} shakes your hand. The contract is done.{x`); q.comp = null; }
      if (q.jack && q.jack.treat > 0 && !--q.jack.treat) this.tell(q, '{yJack licks his chops. The strength of the sausage has left him.{x');
      this.jackFinds(q, m);
      if (q.vic && q.vic.on) q.vic.bond += m.boss ? 5 : .2; m.boss ? this.vicEvent(q, 'boss', `together they defeated ${m.name}, master of ${areaOf(m.area).name}`, 100) : this.vicEvent(q, 'kill', '', 16);
      this.questKill(q, m); if (xp > 0) this.gain(q, xp);
    }
    const lucky = this.pick(hunters);
    if (!m.boss && this.chance(32)) this.give(lucky, this.item(m.lv, areaOf(m.area)));
    if (this.chance(6) && lucky.potions < 20) { lucky.potions++; this.tell(lucky, '{gYou find a healing potion.{x'); }
  }
  orb(p, n) { for (; n > 0; n--) { const c = this.pick(COLOURS); p.orbs[c] = (p.orbs[c] || 0) + 1; this.tell(p, `{${ORBS[c][0]}A${/^[au]/.test(c) ? 'n' : ''} ${c} orb of chaos{x rolls into your hand, humming.`); } }
  affixes(r) { const k = Object.keys(AFFIX), n = r > 2 ? 2 : r ? 1 : 0, o = []; while (o.length < n) { const a = this.pick(k); if (!o.includes(a)) o.push(a); } return o; }
  item(l, area, slot) {
    const s = slot || this.pick(ARMOUR), x = this.rng() * 100, r = x < 3 ? 3 : x < 14 ? 2 : x < 45 ? 1 : 0;
    const a = this.affixes(r), base = `${area.adj} ${this.pick(SLOTS[s])}`;
    return { n: `${/^[aeiou]/.test(RARE[r][1] + base) ? 'an' : 'a'} ${RARE[r][1]}${base}${a[0] ? ' of ' + a[0] : ''}`, s, l: Math.max(1, l), r, a };
  }
  itemText(i) { return `{${RARE[i.r][0]}${i.n}{x {D(${i.s}, level ${i.l}${(i.a || []).map(a => `, +${RARE[i.r][3]}% ${{ dmg: 'damage', hp: 'health', mana: 'mana', crit: 'critical', ward: 'ward' }[AFFIX[a]]}`).join('')}){x`; }
  /* everything about what q wears, for the picture and for the text */
  gearOf(q, own) {
    const st = this.stats(q), sum = {}, eq = {}, word = { dmg: 'damage', hp: 'health', mana: 'mana', crit: 'critical', ward: 'ward' };
    for (const s of ARMOUR) { const i = q.eq[s]; if (!i) continue; const by = RARE[i.r][3]; for (const a of i.a || []) sum[word[AFFIX[a]]] = (sum[word[AFFIX[a]]] || 0) + by; eq[s] = { n: i.n, l: i.l, r: i.r, plus: (i.a || []).map(a => `+${by}% ${word[AFFIX[a]]}`), fit: this.itemPower(i) / q.level }; }
    const o = { t: 'gear', name: this.shown(q), face: this.faceOf(q), area: W.rooms[q.room].area, who: `level ${num(q.level)} ${breed(q)} ${calling(q)}`, arm: this.armArt(q), armName: this.chaosName(q), rank: q.chaos ? q.chaos.rank : 0, eq, sum: Object.keys(sum).map(k => `+${sum[k]}% ${k}`), ward: Math.round(st.ward), dodge: Math.round(st.dodge), crit: Math.round(st.crit), hp: Math.round(st.hp), mana: Math.round(st.mana), own: !!own };
    if (own) { o.weak = this.weakest(q)[0]; o.better = new Set(q.inv.filter(i => i.l <= q.level + 5 && this.better(q, i)).map(i => i.s)).size; o.old = this.worn(q).length; o.gold = q.gold; o.price = F.gearCost(q.level); o.trader = !!q.vic.on; o.meld = this.canMeld(q); }
    return o;
  }
  wardrobe(p, q = p) {
    const o = this.gearOf(q, q === p); this.art(p, o); if (p.panels && p.opt.art !== false) return; /* the browser builds a whole screen of it */
    const rule = c => shade(c.repeat(74), 'RYGCBM'), bar = (f, r) => { const n = Math.max(1, Math.min(8, Math.round(f * 8))); return `{${'wGCM'[r]}${'\u2588'.repeat(n)}{D${'\u2591'.repeat(8 - n)}`; };
    const row = s => { const i = o.eq[s], t = `  {${i ? 'c' : 'D'}${s.padEnd(7)}`; if (!i) return `${t}{Dnothing at all`; return `${t}${shade(i.n, ['w', 'gG', 'cC4', 'mM6'][i.r])}${' '.repeat(Math.max(1, 47 - i.n.length))}${bar(i.fit, i.r)} {${'wGCM'[i.r]}${num(i.l)}{x${i.fit < .6 ? ' {Rold{x' : ''}`; };
    this.tell(p, [rule('\u2580'), `  ${o.name}{x, ${o.who}`, `  {WIn your hands{x  ${o.armName}{x {D(${o.rank ? 'rank ' + o.rank : 'asleep'}){x`.replace('your', q === p ? 'your' : 'their'), rule('\u2500'), ...ARMOUR.map(row), rule('\u2500'), `  {CProtection{x ${o.ward}%   {CDodge{x ${o.dodge}%   {CCritical{x ${o.crit}%   {CHealth{x ${num(o.hp)}   {CMana{x ${num(o.mana)}`, ...(o.sum.length ? [`  {MFrom your finery:{x ${o.sum.join(', ')}`.replace('your', q === p ? 'your' : 'their')] : []), ...(o.own ? ['  ' + this.gearTip(o)] : []), rule('\u2584') + '{x'].join('\n'));
  }
  gearTip(o) { const plainOnes = Object.values(o.eq).filter(i => !i.r).length; return o.better ? `{GYou carry something better for ${o.better} of these: {Wwear all{x` : o.old && o.trader ? `{YYour weakest piece is your ${SLOTS[o.weak][0]}. Victoria can help: {Wshop{x` : plainOnes && o.trader ? `{Y${plainOnes === 1 ? 'One piece is' : plainOnes + ' pieces are'} only common. Victoria sells fine, rare and epic: {Wshop{x` : '{GNothing here needs replacing. Look at you.{x'; }
  score(i) { return this.itemPower(i) * (1 + (i.a || []).length * RARE[i.r][3] / 60); }
  better(p, i) { return !p.eq[i.s] || this.score(i) > this.score(p.eq[i.s]); }
  give(p, i) {
    if (!p.opt.loot || p.inv.length >= 40) { (this.ground[p.room] = this.ground[p.room] || []).push({ i, until: this.t + 300 }); return this.tell(p, `${cap(this.itemText(i))} falls to the ground.`); }
    p.inv.push(i); this.tell(p, `You take ${this.itemText(i)}${this.better(p, i) ? ' {G(better than yours){x' : ''}`);
  }

  /* ---------- levels ---------- */
  gate(p) {
    if (p.level >= MAX) return 'You stand at level 1,001. There is nothing above you but sky.';
    if (p.level === 100 && !p.mastery && !p.cls2) return 'You have reached level 100. {WChoose single{Y to master your class, or {Wchoose dual <class>{Y to learn a second one.';
    const r = RANKS[p.rank]; if (r && p.level === r[0]) return p.slain[r[2]] ? `The Hall of Legends awaits you. Return there and type {Wrank{Y to become ${/^[AEIOU]/.test(r[1]) ? 'an' : 'a'} ${r[1]}.` : `To rise further you must prove yourself: defeat ${areaOf(r[2]).boss[0]} in ${areaOf(r[2]).name}, then type {Wrank{Y in the Hall of Legends.`;
    return '';
  }
  gain(p, pc) {
    p.xp += pc * (RACES[p.race].xp || 1) * this.xpRate; let up = 0, from = p.level;
    while (p.xp >= 100) { if (this.gate(p)) { p.xp = 99; break; } p.xp -= 100; p.level++; up++; }
    if (!up) { if (p.xp === 99 && this.gate(p) && this.t - (p.gateAt || -99) > 30) { p.gateAt = this.t; this.tell(p, `{Y${this.gate(p)}{x`); } return; }
    const s = this.stats(p); p.hp = Math.min(s.hp, p.hp + Math.ceil(s.hp * .3)); p.mana = Math.min(s.mana, p.mana + Math.ceil(s.mana * .3));
    if (Math.floor(p.level / 10) > Math.floor(from / 10) || p.level === MAX) this.art(p, { t: 'banner', s: String(p.level), ramp: ['fire', 'gold', 'lime', 'ice', 'pink'][Math.floor(p.level / 10) % 5], sub: 'LEVEL' });
    this.tell(p, `\n${rainbow(`*** You have reached level ${p.level}! ***`)}`);
    for (const k of this.skills(p)) if (k.lv > from && k.lv <= p.level) this.tell(p, `{CYou have learned {W${k.name}{C.{x ${k.kind === 'swing' ? 'It works by itself in every fight.' : `Type {W${k.name}{x in a fight.`}`);
    for (const a of W.AREAS) if (a.lo > from && a.lo <= p.level) this.tell(p, `{BA new lake is open to you, {W${a.name}{B: {Wastral ${a.id}{x`);
    if (p.level % 100 === 0 || p.level === MAX) for (const q of this.players) if (q !== p) this.tell(q, `{Y[Deeds] ${p.name} has reached level ${p.level}!{x`);
    if (this.gate(p)) this.tell(p, `{Y${this.gate(p)}{x`);
    this.vicEvent(p, 'level', p.level % 25 === 0 ? `the player reached level ${p.level}` : '', p.level % 10 === 0 ? 100 : 12);
    this.save(p);
  }

  /* ---------- quests ---------- */
  huntArea(p) { return W.AREAS.find(a => p.level < a.hi && p.level >= a.lo) || W.AREAS[W.AREAS.length - 1]; }
  hint(p) {
    const s = this.stats(p), a = this.huntArea(p), q = p.quest, g = this.gate(p);
    if (p.limbo) return p.limbo.s === 'riddle' ? 'Answer Death\'s riddle: just type it. Stuck? Say: Victoria, help me please. Or: Jack, help me please.' : `Think about why you exist. ${UNDEAD.MIND - p.limbo.n} seconds to go. If a thought comes up, type it.`;
    if (p.ask) return 'Choose: type a number, or press the key.';
    if (p.foe && this.foes(p).some(m => m.wind && m.aim === p) && !p.guard) return 'A great blow is coming! Type brace, or b. Stunning the boss stops it as well.';
    if (p.foe) return `You are fighting. Use a skill, such as ${this.skills(p).filter(k => k.known && ['hit', 'open', 'area'].includes(k.kind)).map(k => k.name).pop() || this.skills(p)[0].name}. If it goes badly: quaff, or flee.`;
    if (p.hp < s.hp * .4) return 'You are hurt. Rest until you are well, then stand. The temple heals fastest: recall.';
    if (g && p.xp >= 95) return plain(g);
    if (p.jack && p.jack.down) return p.pose === 'praying' ? `Stay with Jack. ${PRAYER - p.jack.pray} seconds to go.` : 'Jack has fainted. Type pray and stay with him for a minute to bring him back.';
    if (this.canMeld(p)) return p.chaos ? 'You have orbs your weapon can eat. Type meld.' : 'You hold an orb of chaos. Type meld, and your weapon wakes up.';
    if (p.inv.some(i => this.better(p, i) && i.l <= p.level + 5)) return 'You carry better gear than you wear. Type wear all.';
    if (q) return this.questHint(p);
    return `Take a quest: type quest. Or hunt in ${a.name}: ${p.vic && p.vic.on ? 'type astral' : 'go to a dock and travel'} ${a.id}.`;
  }

  /* ---------- looking ---------- */
  look(p) {
    const r = W.rooms[p.room], a = areaOf(r.area); if (!p.seen.includes(r.id)) p.seen.push(r.id);
    const tc = TINT[a.id]; let o = `{W${r.name}{x  {${tc}~ ${a.name} ~{x\n${glow(r.desc, tc === 'D' || a.id === 'mistmere' ? 'c' : tc.toLowerCase())}\n{DExits: {W${Object.keys(r.ex).map(d => FULL[d]).join(' ')}{x`;
    const help = { dock: '{BA ferry waits here: {Wtravel{x', shop: '{BGoods for sale: {Wlist, buy, sell{x', forge: '{BThe forge roars: a meld surges more often here. {Wmeld{x', quest: '{BThe Questmaster nods: {Wquest, quest buy, rank{x', arena: '{BThe sand is raked: {Wchallenge{x', tavern: '{BSellswords for hire: {Whire{B. Quill has {Wdice{x', temple: '{BHealing waters: {Wrest{x' }[r.tag]; if (help) o += '\n' + help;
    for (const g of this.ground[r.id] || []) o += `\n{y${cap(g.i.n)} lies here.{x`;
    for (const m of this.mobsIn(r.id)) o += `\n${sighting(p, m)} {D[${m.lv}]${p.quest && !p.quest.kind && p.quest.mob === m.name && p.quest.area === m.area ? ' {C(quest){x' : ''}{x`;
    for (const q of this.here(p)) if (q !== p) o += `\n{G${this.shown(q)} is ${q.foe ? 'fighting' : q.pose}${q.foe ? ' ' + q.foe.name : ' here'}.{x`;
    this.tell(p, o);
  }
  shown(q) { return `${q.rank ? RANKS[q.rank - 1][1] + ' ' : ''}${q.name}${q.title ? ' ' + q.title : ''}${q.clan ? ` <${q.clan}>` : ''}`; }
  move(p, d) {
    if (p.foe) return this.tell(p, 'You are fighting! Try {Wflee{x.');
    if (p.pose !== 'standing') { p.pose = 'standing'; this.tell(p, 'You stand up.'); }
    const to = W.rooms[p.room].ex[d]; if (!to) return this.tell(p, 'You cannot go that way.');
    this.go(p, to, FULL[d]);
  }
  go(p, to, how) {
    const from = p.room, a0 = W.rooms[from].area, r = W.rooms[to]; p.ask = null; p.again = false;
    this.room(p, `{D${p.name} leaves ${how}.{x`); p.room = to; this.room(p, `{D${p.name} arrives.{x`);
    if (r.area !== a0) { const a = areaOf(r.area); this.art(p, { t: 'scene', id: a.id }); this.tell(p, `\n{B~~~ ${a.name}${a.safe ? '' : `  (levels ${a.lo} to ${a.hi})`} ~~~{x\n{D${a.intro}{x`); if (!a.safe && a.lo > p.level + 8) this.tell(p, '{RThis place is far beyond you. Turn back.{x'); }
    this.look(p); if (r.area !== a0) this.vicEvent(p, 'area', '', r.area === 'mirrormere' ? 40 : 100);
    if (!this.arrive(p)) this.surprise(p);
    for (const q of [...this.players]) if (q.follow === p && q.room === from && !q.foe) this.go(q, to, how);
  }

  /* ---------- input ---------- */
  input(p, line) {
    line = clean(line).trim(); if (!line) return this.prompt(p);
    if (p.limbo) { this.limboInput(p, line, l => { const w = l.toLowerCase().split(/\s+/); return w.length < 3 && (Object.hasOwn(FULL, w[0]) || Object.values(FULL).includes(w[0]) || Object.hasOwn(CMD, w[0]) || Object.hasOwn(SHORT, w[0]) || !!this.findSkill(p, l)); }); if (this.players.includes(p) && p.dirty) this.prompt(p); return; }
    if (p.ask && /^\d$/.test(line)) { if (line === '0') { p.ask = null; this.tell(p, 'Another time, then.'); } else if (!this.answer(p, +line)) this.tell(p, `Type a number from 1 to ${p.ask.opts.length}.`); if (p.dirty) this.prompt(p); return; }
    const open = t => { t = t.trim(); const w = t.split(/\s+/)[0].toLowerCase(); return Object.hasOwn(p.alias, w) ? (p.alias[w] + t.slice(w.length)).split(';') : [t]; };
    const parts = /^(un)?alias\b/i.test(line) ? [line] : line.split(';').flatMap(open).slice(0, 10);
    for (const t of parts.map(t => t.trim())) if (t) { if (p.lag > 0 && p.foe && this.isSkill(p, t)) { if (p.queue.length < 4) p.queue.push(t); } else this.run(p, t); }
    if (this.players.includes(p) && p.dirty) this.prompt(p);
  }
  isSkill(p, s) { s = s.toLowerCase().replace(/^(cast|c|use) /, '').replace(/'/g, ''); return Object.hasOwn(this.shorts(p), s.split(' ')[0]) || this.skills(p).some(k => s.startsWith(k.name) || k.name.split(' ')[0] === s.split(' ')[0]); }
  findSkill(p, s, loose) {
    s = s.toLowerCase().replace(/['"]/g, '').trim(); const ks = this.skills(p).filter(k => k.kind !== 'swing'), w = s.split(' '), sh = this.shorts(p); if (Object.hasOwn(sh, w[0])) return { k: sh[w[0]], arg: w.slice(1).join(' ') };
    const k = ks.find(k => s === k.name || s.startsWith(k.name + ' ')) || ks.filter(k => k.known).find(k => k.name.split(' ')[0] === w[0]) || (loose && s.length > 1 && (ks.filter(k => k.known).find(k => k.name.startsWith(s)) || ks.filter(k => k.known).find(k => k.name.startsWith(w[0])))); if (!k) return null;
    return { k, arg: s.startsWith(k.name) ? s.slice(k.name.length).trim() : w.slice(1).join(' ') };
  }
  run(p, line) {
    const sp = line.search(/\s/); let c = (sp < 0 ? line : line.slice(0, sp)).toLowerCase(), arg = sp < 0 ? '' : line.slice(sp + 1).trim();
    if (p.foe && Object.hasOwn(this.shorts(p), c)) return this.skill(p, { k: this.shorts(p)[c], arg });
    if (c[0] === "'" && c.length) { arg = line.slice(1).trim(); c = 'say'; }
    const dir = Object.hasOwn(FULL, c) ? c : Object.keys(FULL).find(d => FULL[d] === c); if (dir) return this.move(p, dir);
    if (Object.hasOwn(SHORT, c)) c = SHORT[c];
    if (Object.hasOwn(CMD, c)) return CMD[c](this, p, arg);
    let f = this.findSkill(p, line); if (f) return this.skill(p, f);
    const m = Object.keys(CMD).find(k => k.startsWith(c)); if (m && c.length > 1) return CMD[m](this, p, arg);
    f = this.findSkill(p, line, true); if (f) return this.skill(p, f);
    if (Object.hasOwn(SOCIAL, c)) { this.tell(p, `{gYou ${c}.{x`); return this.room(p, `{g${p.name} ${SOCIAL[c]}.{x`); }
    this.tell(p, `The lake does not know the word "${c}". Try {Whelp{x or {Whint{x.`);
  }
  target(p, s) {
    s = s.toLowerCase(); let n = 1; const m = s.match(/^(\d+)\.(.*)/); if (m) { n = +m[1]; s = m[2]; }
    const hit = this.mobsIn(p.room).filter(x => !x.gladiator || x.foes.includes(p)).filter(x => !s || x.name.toLowerCase().includes(s)); return hit[n - 1];
  }
  skill(p, { k, arg }) {
    if (!k.known) return this.tell(p, `You will learn ${k.name} at level ${k.lv}.`);
    if (p.cd[k.name]) return this.tell(p, `{D${cap(k.name)} is not ready yet.{x`);
    const s = this.stats(p), cost = Math.ceil(s.mana * k.cost / 100), self = k.kind === 'heal' || k.kind === 'buff';
    if (p.mana < cost) return this.tell(p, `{DYou are too tired for ${k.name}. (needs ${cost} mana){x`);
    if (!self) {
      if (!p.foe) { const m = this.target(p, arg); if (!m) return this.tell(p, arg ? 'You do not see that here.' : `Use ${k.name} on whom?`); this.engage(p, m); if (k.kind === 'open') k = Object.assign({}, k, { pow: k.pow * 1.5 }); }
    }
    let who = p;
    if (k.kind === 'heal' && arg) { who = this.here(p).find(q => q.name.toLowerCase().startsWith(arg.toLowerCase())); if (!who) return this.tell(p, 'They are not here.'); }
    p.mana -= cost; p.cd[k.name] = k.cd; p.lag = 2; if (p.pose !== 'standing') p.pose = 'standing';
    const f = p.foe; if (!self) p.lead = this.t;
    if (k.kind === 'heal') { const h = Math.round(this.stats(who).hp * k.pow / 100); who.hp = Math.min(this.stats(who).hp, who.hp + h); this.tell(p, `{G${k.line} {D[+${num(h)}]{x`); if (who !== p) this.tell(who, `{G${p.name} heals you. {D[+${num(h)}]{x`); return; }
    if (k.kind === 'buff') { p.fx[k.name] = Object.assign({}, k.pow); return this.tell(p, `{C${k.line}{x`); }
    if (k.kind === 'area' || k.kind === 'panic') return this.area(p, k, s);
    if (k.kind === 'hit' || k.kind === 'open') return this.strike(p, k.pow, k.line, s);
    if (k.kind === 'drain') { const d = this.hurt(p, f, s.swing * k.pow, k.line, false, s); p.hp = Math.min(s.hp, p.hp + Math.round(Math.min(d * .4, s.hp * .25))); return; }
    if (f.isPlayer) return this.strike(p, 1.5, k.line, s);
    if (k.kind === 'dot') { f.fx.dot = { n: 5, dmg: s.swing * k.pow, by: p, name: k.name }; return this.tell(p, `{g${k.line}.{x`); }
    if (k.kind === 'weak') { f.fx.weak = { n: 6, v: k.pow }; return this.strike(p, .8, k.line, s); }
    if (k.kind === 'stun') { this.strike(p, k.pow, k.line, s); if (this.mobs.includes(f)) { if (this.chance(f.boss ? 45 : 80)) { this.stun(p, f, f.boss ? 1 : 2); } } }
  }

  /* ---------- what a graphical client needs ---------- */
  view(p) {
    const sh = this.shorts(p), s = this.stats(p), r = W.rooms[p.room], a = areaOf(r.area);
    return {
      name: p.name, shown: this.shown(p), race: breed(p), cls: calling(p, ' / '), level: p.level, xp: p.xp, hp: Math.max(0, p.hp), maxHp: s.hp, mana: p.mana, maxMana: s.mana, gold: p.gold, qp: p.qp, potions: p.potions, pose: p.pose, tag: r.tag,
      room: r.name, area: a.name, areaId: a.id, art: p.opt.art !== false, exits: Object.keys(r.ex), foe: p.foe ? { name: p.foe.name, hp: Math.max(0, p.foe.hp / (p.foe.isPlayer ? this.stats(p.foe).hp : p.foe.max)), lv: p.foe.lv || p.foe.level, tag: p.foe.isPlayer || p.foe.gladiator ? '' : threat(p, p.foe), n: this.foes(p).length, wind: !!p.foe.wind, guard: p.guard > 0, face: p.foe.isPlayer ? this.faceOf(p.foe) : p.foe.name, area: p.foe.area || a.id } : null, face: this.faceOf(p), sex: p.sex || '', limbo: p.limbo ? { s: p.limbo.s, n: p.limbo.n || 0, q: p.limbo.s === 'riddle' ? UNDEAD.RIDDLES[p.limbo.id][0] : '' } : null, spot: +r.id.split(':')[1],
      mobs: this.mobsIn(p.room).map(m => ({ name: m.name, lv: m.lv, boss: !!m.boss, tag: m.gladiator ? '' : threat(p, m) })), hint: this.hint(p), ask: p.ask ? { opts: p.ask.opts.map(o => plain(o[0])) } : null, go: !p.foe && p.quest ? { way: this.questWay(p), open: this.canArrive(p), kind: p.quest.kind || 'hunt', dig: p.quest.kind === 'treasure' && r.area === p.quest.area, accuse: p.quest.kind === 'mystery' && p.quest.heard.length === p.quest.wit.length } : null, quest: p.quest ? this.questText(p.quest) : '',
      map: a.rooms.map((q, k) => ({ x: q[0], y: q[1], id: a.id + ':' + k, name: q[2], tag: W.rooms[a.id + ':' + k].tag, here: a.id + ':' + k === r.id, seen: p.seen.includes(a.id + ':' + k) })),
      skills: this.skills(p).filter(k => k.known && k.kind !== 'swing').map(k => ({ name: k.name, short: Object.keys(sh).find(i => sh[i] === k || sh[i].name === k.name) || '', kind: k.kind, cd: p.cd[k.name] || 0, ok: p.mana >= Math.ceil(s.mana * k.cost / 100) })),
      vic: { on: p.vic.on, bond: V.bond(p.vic.bond), last: p.vic.last || '', talk: p.vic.talk, wait: Math.max(0, Math.ceil((p.vheal || 0) - this.t)), grace: p.vic.grace }, jack: { hp: p.jack ? p.jack.hp : 1, down: !!p.jack && p.jack.down, kills: p.jack && p.jack.kills || 0, pray: p.jack ? p.jack.pray : 0, praying: p.pose === 'praying' }, chaos: p.chaos ? { name: plain(this.chaosName(p)), rank: p.chaos.rank } : null, arm: Object.assign(this.armArt(p), { name: plain(this.chaosName(p)), can: this.canMeld(p) }), orbs: p.orbs, spare: this.spare(p).length, better: p.inv.some(i => this.better(p, i) && i.l <= p.level + 5), fx: ['Victoria\'s blessing', ...Object.keys(p.fx)]
    };
  }
}

/* ---------- commands ---------- */
const at = (g, p, tag, msg) => W.rooms[p.room].tag === tag || (g.tell(p, msg), false);
const find = (l, s) => l.find(i => i.n.toLowerCase().includes(s.toLowerCase()) || i.s === s.toLowerCase());
const mate = (g, s) => s && g.players.find(q => q.name.toLowerCase().startsWith(s.toLowerCase()));
const meldCost = r => 1 + Math.floor(r / 10), meldCap = L => Math.min(100, Math.floor(L / 4) + 3);
const SPOTS = { town: W.start, plaza: W.start, home: W.start, mirrormere: W.start }; for (const [k, t] of [['temple', 'temple'], ['shop', 'shop'], ['forge', 'forge'], ['tavern', 'tavern'], ['hall', 'quest'], ['battlefield', 'arena'], ['arena', 'arena'], ['dock', 'dock']]) SPOTS[k] = Object.keys(W.rooms).find(i => W.rooms[i].area === 'mirrormere' && W.rooms[i].tag === t); Object.assign(SPOTS, { netmenders: 'mirrormere:2', lanterns: 'mirrormere:5', pebbles: 'mirrormere:10', boathouse: 'mirrormere:11' });
const CMD = {
  look(g, p, a) {
    if (!a) return g.look(p); if (/^(self|me|myself)$/i.test(a) || a.toLowerCase() === p.name.toLowerCase()) return g.wardrobe(p); const m = g.target(p, a); if (m) return CMD.consider(g, p, a);
    const q = mate(g, a); if (q && q.room === p.room) return g.wardrobe(p, q);
    g.look(p);
  },
  kill(g, p, a) {
    const q = a && mate(g, a);
    if (q && q !== p && q.room === p.room) { if (W.rooms[p.room].tag !== 'arena') return g.tell(p, 'Players may only fight at the Battlefield Gate.'); if (q.foe || p.foe) return g.tell(p, 'One of you is busy fighting.'); g.tell(q, `{R${p.name} challenges you on the sand!{x`); g.engage(p, q); return; }
    const m = g.target(p, a); if (!m) return g.tell(p, a ? 'They are not here.' : 'There is nothing here to fight.');
    if (p.foe === m) return g.tell(p, 'You are doing your best!'); if (p.foe && p.foe.isPlayer) return g.tell(p, 'Finish your duel first.');
    g.tell(p, `{RYou attack ${nm(m, 'R')}${tag(p, m)}{R!{x`); g.engage(p, m); g.strike(p, 1);
  },
  flee(g, p) {
    if (!p.foe) return g.tell(p, 'You are not fighting.'); if (p.foe.gladiator || p.foe.isPlayer) { g.stopFight(p); p.streak = 0; return g.tell(p, 'You vault the rail. The crowd boos, fondly.'); }
    if (p.lag > 0) return g.tell(p, 'You are off balance! Try again.'); p.lag = 2; if (!g.chance(75)) return g.tell(p, '{RYou cannot get away!{x');
    g.stopFight(p); const ex = Object.keys(W.rooms[p.room].ex).filter(d => d !== 'd'); g.tell(p, '{yYou run for it!{x'); g.go(p, W.rooms[p.room].ex[g.pick(ex)], 'in a hurry');
  },
  consider(g, p, a) {
    const m = g.target(p, a); if (!m) return g.tell(p, 'Consider whom?'); g.art(p, { t: 'face', name: m.name, area: m.area }); const d = measure(p, m);
    g.tell(p, `${sighting(p, m)}\n${Nm(m)}${tag(p, m)} is level ${m.lv}${m.boss ? ', the master of this place' : ''}. ` + (d < -.3 ? 'You could do this asleep.' : d < -.08 ? 'An easy fight.' : d < .1 ? 'A fair fight.' : d < .35 ? '{YBring potions, or a friend.{x' : '{RDeath will thank you for the business.{x'));
  },
  cast(g, p, a) { if (!a) return CMD.skills(g, p); const f = g.findSkill(p, a, true); f ? g.skill(p, f) : g.tell(p, 'You do not know that one.'); },
  skills(g, p) { const sh = g.shorts(p); g.tell(p, '{CYour skills{x  {D(the yellow letters are the short form){x\n' + g.skills(p).map(k => `  ${k.known ? '{W' : '{D'}${String(k.lv).padStart(4)}  ${k.name.padEnd(20)}{Y${(Object.keys(sh).find(i => sh[i].name === k.name) || '').padEnd(4)}{D${{ hit: 'damage', open: 'damage, best as an opener', heal: 'heals', buff: 'strengthens you', area: 'hits everything here', panic: 'hits and frightens everything here', weak: 'weakens a foe', stun: 'stuns', dot: 'damage over time', drain: 'steals life', swing: 'always active' }[k.kind]}${k.cost ? `, ${k.cost}% mana` : ''}{x`).join('\n')); },
  score(g, p) {
    const s = g.stats(p), v = (n, x) => `  {D${n.padEnd(14)}{x${x}`;
    g.tell(p, [`{C${g.shown(p)}{x, level ${num(p.level)} ${breed(p)} ${calling(p)}${p.mastery ? ' (master)' : ''}`, v('Health', `${num(p.hp)} of ${num(s.hp)}`), v('Mana', `${num(p.mana)} of ${num(s.mana)}`), v('Next level', Math.floor(p.xp) + '%'), v('Blow', `about ${num(s.swing)}, up to ${1 + s.extra.length} a round`), v('Hardest blow', p.top ? `${num(p.top)}, ${paintHit(DAMAGE[tierOf(p.top)][1].replace(/^.*\|(.*)\|.*$/, '$1'), tierOf(p.top))}{x` : 'none yet'), v('Critical', Math.round(s.crit) + '%'), v('Protection', `${Math.round(s.ward)}%, dodge ${Math.round(s.dodge)}%`), v('Gold', num(p.gold)), v('Beads', Object.keys(S.BEADS).filter(k => p.beads[k]).map(k => `${k} ${p.beads[k]}`).join(', ') || 'none yet. Victoria sells them: shop'), v('Quest points', `${num(p.qp)}, from ${p.questsDone} quests`), v('Kills', `${num(p.kills)}, deaths ${p.deaths}`), v('Battlefield', `streak ${p.streak}, best ${p.best}`), v('Conquered', `${Object.keys(p.slain).length} of ${W.AREAS.length} lakes`), v('Weapon', `${g.chaosName(p)}{x${p.chaos ? `, rank ${p.chaos.rank}` : ''}`), p.comp ? v('Companion', `${COMPANIONS[p.comp.k][0]}, ${p.comp.n} fights left`) : ''].filter(Boolean).join('\n'));
  },
  inventory(g, p) { g.tell(p, `{CYou carry{x {Y${num(p.gold)} gold{x, ${p.potions} healing potion${p.potions === 1 ? '' : 's'}\n` + (p.inv.length ? p.inv.map(i => `  ${g.itemText(i)}${g.better(p, i) ? ' {G(better){x' : ''}`).join('\n') : '  nothing else')); },
  equipment(g, p) { g.wardrobe(p); },
  wear(g, p, a) {
    if (/^(chaos|weapon|staff|sword|greatsword|daggers?|hammer|warhammer|grimoire|trident)$/i.test(a)) return g.tell(p, `You already hold ${g.chaosName(p)}{x. It purrs.`);
    let l; if (!a || a === 'all' || a === 'best') { l = []; for (const s in SLOTS) { const b = p.inv.filter(i => i.s === s && i.l <= p.level + 5).sort((x, y) => g.score(y) - g.score(x))[0]; if (b && g.better(p, b)) l.push(b); } if (!l.length) return g.tell(p, 'You are already wearing the best you have.'); }
    else { const i = find(p.inv, a); if (!i) return g.tell(p, 'You do not carry that.'); if (i.l > p.level + 5) return g.tell(p, `You must be level ${i.l - 5} to use that.`); l = [i]; }
    for (const i of l) { p.inv.splice(p.inv.indexOf(i), 1); if (p.eq[i.s]) p.inv.push(p.eq[i.s]); p.eq[i.s] = i; g.tell(p, `You wear ${g.itemText(i)}`); }
    const s = g.stats(p); p.hp = Math.min(p.hp, s.hp); p.mana = Math.min(p.mana, s.mana);
  },
  remove(g, p, a) { const s = Object.keys(p.eq).find(s => a && (s === a.toLowerCase() || p.eq[s].n.toLowerCase().includes(a.toLowerCase()))); if (!s) return g.tell(p, 'You are not wearing that.'); if (p.inv.length >= 40) return g.tell(p, 'Your pack is full.'); p.inv.push(p.eq[s]); g.tell(p, `You remove ${g.itemText(p.eq[s])}`); delete p.eq[s]; },
  get(g, p, a) { const l = g.ground[p.room] || [], t = l.filter(x => !a || a === 'all' || x.i.n.toLowerCase().includes(a.toLowerCase())); if (!t.length) return g.tell(p, 'There is nothing like that here.'); for (const x of t) { if (p.inv.length >= 40) return g.tell(p, 'Your pack is full.'); l.splice(l.indexOf(x), 1); p.inv.push(x.i); g.tell(p, `You take ${g.itemText(x.i)}`); } },
  drop(g, p, a) { const i = a && find(p.inv, a); if (!i) return g.tell(p, 'You do not carry that.'); p.inv.splice(p.inv.indexOf(i), 1); (g.ground[p.room] = g.ground[p.room] || []).push({ i, until: g.t + 300 }); g.tell(p, `You drop ${i.n}.`); g.room(p, `${p.name} drops ${i.n}.`); },
  quaff(g, p) { if (!p.potions) return g.tell(p, 'You have no potions left.'); if (p.cd.potion) return g.tell(p, '{DYour stomach is still sloshing from the last one.{x'); const h = g.stats(p).hp; p.potions--; p.cd.potion = 3; p.hp = Math.min(h, p.hp + Math.round(h * .4)); g.tell(p, `{GThe potion tastes of mint and lake water. {D[+${num(h * .4)}, ${p.potions} left]{x`); },
  rest(g, p) { if (p.foe) return g.tell(p, 'Not while fighting!'); p.pose = 'resting'; g.tell(p, 'You sit down and rest.'); g.vicEvent(p, 'rest', '', 30); },
  sleep(g, p) { if (p.foe) return g.tell(p, 'Not while fighting!'); p.pose = 'sleeping'; g.tell(p, 'You curl up and sleep. Type {Wstand{x to wake.'); },
  stand(g, p) { p.pose = 'standing'; g.tell(p, 'You stand up.'); },
  recall(g, p) { if (p.foe) return g.tell(p, 'You cannot concentrate while fighting! Try {Wflee{x.'); if (p.room === W.start) return g.tell(p, 'You are already home.'); p.pose = 'standing'; g.tell(p, '{BYou close your eyes and think of the bronze eagle.{x'); g.go(p, W.start, 'in a swirl of mist'); },
  travel(g, p, a) {
    if (p.foe) return g.tell(p, 'Not while fighting!'); if (!at(g, p, 'dock', 'You need a dock. The Long Dock is south of Eagle Plaza, and every lake has a landing.')) return;
    if (!a) return CMD.areas(g, p); a = a.toLowerCase().replace(/^(to )?(the )?/, ''); if (/^(town|mir|home)/.test(a)) return g.go(p, 'mirrormere:9', 'by ferry');
    const t = W.AREAS.find(x => x.id.startsWith(a) || x.name.toLowerCase().replace('the ', '').startsWith(a) || x.name.toLowerCase().includes(a)); if (!t) return g.tell(p, 'The Ferrymaster has never heard of it. Type {Wareas{x.');
    if (p.level < t.lo - 5) return g.tell(p, `"Come back at level ${t.lo - 5}," says the Ferrymaster. "I like you alive."`);
    p.pose = 'standing'; g.tell(p, '{BThe ferry slides out into the mist, and in again somewhere else.{x'); g.go(p, t.id + ':0', 'by ferry');
  },
  astral(g, p, a) {
    if (!a) {
      const here = W.rooms[p.room].area, near = here === 'mirrormere' ? [] : p.seen.filter(i => W.rooms[i] && W.rooms[i].area === here && i !== p.room), row = (k, n, x = '') => `  {W${'astral ' + k}{x${' '.repeat(Math.max(1, 20 - k.length))}${n}${x}`;
      return g.tell(p, `{MVictoria can take you through the astral plane, from anywhere:{x\n\n{CMirrormere{x\n${['plaza', 'temple', 'shop', 'forge', 'tavern', 'hall', 'battlefield', 'dock', 'netmenders', 'lanterns', 'pebbles', 'boathouse'].map(k => row(k, W.rooms[SPOTS[k]].name)).join('\n')}\n\n{CThe lakes{x\n${W.AREAS.map(l => p.level < l.lo - 5 ? `  {D${('from level ' + (l.lo - 5)).padEnd(27)}${l.name}{x` : row(l.id, l.name, `, ${l.lo} to ${l.hi}${p.level >= l.lo && p.level < l.hi ? '  {G(your level){x' : ''}`)).join('\n')}${near.length ? `\n\n{CPlaces you have seen on this lake{x\n${near.map(i => { const n = W.rooms[i].name; return `  {Wastral ${n.toLowerCase()}{x`; }).join('\n')}` : ''}`);
    }
    if (p.foe) return g.tell(p, 'Victoria needs both hands for that. Finish the fight, or {Wflee{x.'); if (!p.vic.on) return g.tell(p, 'Victoria is waiting at the temple. Call her with {Wv come{x, or take the ferry.');
    const d = g.dest(p, a); if (!d) return g.tell(p, `Victoria has never heard of "${a}". Type {Wastral{x for the list.`); if (p.level < d.lo) return g.tell(p, `"Not before level ${d.lo}," says Victoria. "I would like to bring all of you back."`); if (d.room === p.room) return g.tell(p, 'You are already there.');
    p.pose = 'standing'; g.tell(p, `{MVictoria takes your hand${p.jack.down ? ' and tucks Jack under one arm' : ', and Jack jumps into her other arm'}. The world folds into violet light, and unfolds somewhere else.{x`); g.go(p, d.room, 'in a shimmer of violet light');
  },
  areas(g, p) { g.tell(p, '{CThe lakes{x\n' + W.AREAS.map(a => `  ${p.level < a.lo - 5 ? '{D' : p.level < a.hi && p.level >= a.lo ? '{G' : '{w'}${(a.lo + ' to ' + a.hi).padEnd(13)}${a.name.padEnd(24)}travel ${a.id}${p.slain[a.id] ? ' {M(conquered){x' : ''}{x`).join('\n')); },
  map(g, p) {
    const v = g.view(p).map, xs = v.map(r => r.x), ys = v.map(r => r.y); let o = `{C${areaOf(W.rooms[p.room].area).name}{x\n`;
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) { let a = '  ', b = '  '; for (let x = Math.min(...xs); x <= Math.max(...xs); x++) { const r = v.find(r => r.x === x && r.y === y); const E = r && W.rooms[r.id].ex; a += r ? (r.here ? '{R[@]{x' : r.tag === 'lair' ? '{M[!]{x' : r.seen ? '{W[ ]{x' : '{D[?]{x') + (E.e ? '-' : ' ') : '    '; b += r && E.s ? ' |  ' : '    '; } o += a + '\n' + b + '\n'; }
    g.tell(p, o.trimEnd() + '\n{D@ you, ! lair, ? not yet seen{x');
  },
  /* look along every exit, up to three places far */
  scan(g, p) {
    const here = W.rooms[p.room], out = [], far = ['next door', 'two away', 'three away'];
    const who = id => {
      const n = {}; for (const m of g.mobsIn(id)) { if (m.gladiator) continue; const k = m.name + m.lv; (n[k] = n[k] || { m, c: 0 }).c++; }
      return [...Object.values(n).map(({ m, c }) => `${m.boss ? '{M' : m.fl.includes('a') ? '{R' : '{Y'}${nm(m, m.fl.includes('a') ? 'R' : 'Y')}${c > 1 ? ` x${c}` : ''}${tag(p, m)} {D[${m.lv}]${p.quest && !p.quest.kind && p.quest.mob === m.name && p.quest.area === m.area ? ' {C(quest)' : ''}{x`), ...g.players.filter(q => q !== p && q.room === id).map(q => `{G${q.name}{x`)];
    };
    const row = (label, id) => { const l = who(id); out.push(`  {D${label.padEnd(11)}{W${W.rooms[id].name}{x${l.length ? '\n' + l.map(x => `      ${x}`).join('\n') : ' {D(nobody){x'}`); };
    row('here', p.room);
    for (const d in here.ex) { out.push(`{C${cap(FULL[d])}{x`); let id = p.room; for (let i = 0; i < 3 && W.rooms[id].ex[d]; i++) { const to = W.rooms[id].ex[d]; if (W.rooms[to].area !== here.area) { if (!i) out.push(`  {Danother lake: ${areaOf(W.rooms[to].area).name}{x`); break; } id = to; row(far[i], id); } }
    g.tell(p, '{CYou look around in every direction.{x\n' + out.join('\n') + '\n{DCreatures in {Rred{D attack first.{x'); g.room(p, `{D${p.name} scans the horizon.{x`);
  },
  brace(g, p) {
    if (!p.foe) return g.tell(p, 'You brace yourself. A duck is impressed.'); const m = p.foe.wind ? p.foe : g.foes(p).find(m => m.wind); if (!m || m.aim !== p) return g.tell(p, 'There is nothing to brace against. Wait until a boss draws back.');
    if (p.guard > 0) return g.tell(p, '{DYou are as ready as you will ever be.{x'); p.guard = 1; p.queue = []; p.lag = 2; g.tell(p, '{GYou dig in your heels and wait for it.{x');
  },
  rank(g, p) {
    const r = RANKS[p.rank]; if (!r) return g.tell(p, 'You are a Legend. The highest frame in the Hall holds your portrait.');
    if (p.level < r[0]) return g.tell(p, `Your next rank is {W${r[1]}{x, at level ${r[0]}. You must also defeat ${areaOf(r[2]).boss[0]}${p.slain[r[2]] ? ' {G(done){x' : ''}.`);
    if (!p.slain[r[2]]) return g.tell(p, `{Y${g.gate(p) || `Defeat ${areaOf(r[2]).boss[0]} first.`}{x`); if (!at(g, p, 'quest', 'Ranks are granted in the Hall of Legends.')) return;
    p.rank++; g.art(p, { t: 'banner', s: r[1], ramp: 'fire', sub: 'OF THE LAKES' }); g.orb(p, 5); p.qp += 40; for (const q of g.players) g.tell(q, `{Y*** ${p.name} is now ${/^[AEIOU]/.test(r[1]) ? 'an' : 'a'} ${r[1]} of the Lakes! ***{x`);
    if (r[1] === 'Legend') g.tell(p, '{CThe Questmaster climbs a ladder and hangs your portrait in the highest frame.\nIt was never empty, he says. It was waiting.{x'); g.save(p);
  },
  choose(g, p, a) {
    const [w, c] = a.toLowerCase().split(/\s+/); if (p.level < 100) return g.tell(p, 'At level 100 you will choose: master one class, or learn a second. See {Whelp level100{x.'); if (p.mastery || p.cls2) return g.tell(p, 'Your path is already chosen.');
    if (w === 'single') { p.mastery = true; g.tell(p, `{YYou are now a master ${cap(p.cls)}.{x +20% damage, +15% health.`); }
    else if (w === 'dual' && Object.hasOwn(CLASSES, c || '') && c !== p.cls) { p.cls2 = c; g.tell(p, `{YYou are now a ${cap(p.cls)} and a ${cap(c)}.{x You know every ${cap(c)} skill up to your level.`); }
    else return g.tell(p, `{Wchoose single{x: +20% damage and +15% health.\n{Wchoose dual <class>{x: all the skills of a second class. Pick from ${Object.keys(CLASSES).filter(k => k !== p.cls).map(cap).join(', ')}.\n{RThis cannot be undone.{x`);
    g.save(p); if (p.xp >= 99) g.gain(p, 1);
  },
  weapon(g, p) {
    const A = g.arm(p), c = p.chaos, m = c ? c.melds : {}; g.art(p, g.armArt(p));
    g.tell(p, `${g.chaosName(p).replace(/^(\{.)([a-z])/, (_, x, y) => x + y.toUpperCase())}{x${c ? `, rank {W${c.rank}{x of 100` : '. {DIt is asleep. Meld one orb of chaos into it and it wakes: {Wmeld{x'}\n{D${A.lore}{x` + (c ? '\n' + COLOURS.filter(k => m[k]).map(k => `  {${ORBS[k][0]}${k.padEnd(9)}{x ${String(m[k]).padStart(3)}   It ${ARMS.LOOK[k]}. {D${ORBS[k][1]}{x`).join('\n') + (c.rank < 100 ? `\n{DAt your level it can reach rank ${meldCap(p.level)}. The next meld takes ${meldCost(c.rank)} orb${meldCost(c.rank) > 1 ? 's' : ''} of one colour: {Wmeld{x` : '') : ''));
  },
  /* orbs go into the weapon anywhere. At the Chaos Forge a surge is likelier. */
  meld(g, p, a) {
    if (p.foe) return g.tell(p, 'Not while fighting! Your weapon needs both your hands for this.'); const w = a.toLowerCase().split(/\s+/)[0], all = /^(all|everything|max)$/.test(w), c = !all && w && COLOURS.find(k => k.startsWith(w));
    if (w && !all && !c) return g.tell(p, `The colours are ${COLOURS.join(', ')}. {Wmeld all{x uses everything you have.`);
    if (!w) return g.meldMenu(p); const was = p.chaos ? p.chaos.rank : 0, n = {}; let last = '';
    if (all) for (;;) { const k = COLOURS.filter(k => p.orbs[k]).sort((x, y) => p.orbs[y] - p.orbs[x])[0]; if (!k) { last = last || 'You have no orbs of chaos.'; break; } const r = g.meldOne(p, k); if (typeof r === 'string') { last = r; break; } n[k] = (n[k] || 0) + r; }
    else { const r = g.meldOne(p, c); if (typeof r === 'string') return g.tell(p, r); n[c] = r; }
    if (!Object.keys(n).length) return g.tell(p, last); const rank = p.chaos.rank, k = Object.keys(n).sort((x, y) => n[y] - n[x])[0], surge = !all && n[c] > 1;
    if (!was || all || surge || Math.floor(rank / 5) > Math.floor(was / 5)) g.art(p, g.armArt(p));
    if (!was) g.tell(p, `{MThe orb touches ${g.arm(p).plain}, and sinks in. For a moment nothing happens. Then something very old opens its eyes.{x\nYou are holding ${g.chaosName(p)}{x. It will never break, never be lost, and never be replaced.`);
    else g.tell(p, all ? `${Object.keys(n).map(k => `{${ORBS[k][0]}${n[k]} ${k}{x`).join(', ')}: the orbs burst one after another and pour themselves into your weapon.` : `{${ORBS[k][0]}The ${k} orb bursts and pours itself into your weapon.{x${surge ? ' ' + rainbow('*** CHAOS SURGE! The meld counts twice! ***') : ''}`);
    g.tell(p, `${g.chaosName(p).replace(/^(\{.)the/, '$1The')}{x is now rank {W${rank}{x${was < 1 || !(p.chaos.melds[k] - n[k]) ? `, and it ${ARMS.LOOK[k]}` : ''}.`);
    g.vicEvent(p, 'meld', '', 35);
    if (g.chance(20)) g.tell(p, '{D' + g.pick(['Your weapon hiccups. A teapot appears, thinks better of it, and leaves.', 'For one second everybody in the room is left-handed.', 'Your shadow gives you a thumbs up.', 'Somewhere, a goose becomes a duke.', 'Your weapon hums a tune you loved when you were nine.']) + '{x');
  },
  orbs(g, p) { g.tell(p, '{COrbs of chaos{x\n' + COLOURS.map(c => `  {${ORBS[c][0]}${c.padEnd(9)}{x ${String(p.orbs[c] || 0).padStart(3)}   {D${ORBS[c][1]}${p.chaos ? `, melded ${p.chaos.melds[c] || 0}` : ''}{x`).join('\n') + (p.chaos ? `\n${g.chaosName(p)}{x, rank ${p.chaos.rank}. Next meld: ${meldCost(p.chaos.rank)} of one colour.` : '\nYour weapon is asleep. One orb wakes it: {Wmeld{x.')); },
  transmute(g, p, a) {
    if (p.foe) return g.tell(p, 'Not while fighting!'); const c = COLOURS.find(k => a && k.startsWith(a.toLowerCase().split(/\s+/).pop())); if (!c) return g.tell(p, 'Type {Wtransmute <colour you want>{x. Two orbs of other colours make one.');
    let n = 0; const o = Object.assign({}, p.orbs); for (;;) { const two = []; for (let i = 0; i < 2; i++) { const k = COLOURS.filter(k => k !== c && o[k] > 0).sort((x, y) => o[y] - o[x])[0]; if (!k) break; o[k]--; two.push(k); } if (two.length < 2) { for (const k of two) o[k]++; break; } o[c] = (o[c] || 0) + 1; n++; }
    if (!n) return g.tell(p, 'You need two orbs of other colours.'); p.orbs = o; g.tell(p, `Your weapon swallows ${n * 2} orbs, chews, and spits out {${ORBS[c][0]}${n} ${c}{x.`);
  },
  challenge(g, p) {
    if (!at(g, p, 'arena', 'The Battlefield is north of the Hall of Legends, on the east side of Mirrormere.')) return; if (p.foe) return g.tell(p, 'One at a time!');
    const m = g.spawn({ name: g.pick(['Ironjaw', 'the Eel', 'Lady Bruise', 'Two-Boat Tom', 'the Heron', 'Gravel Annie', 'Sir Splash']), line: 'A gladiator salutes the crowd.', fl: '', lv: p.level, room: p.room, area: 'mirrormere', gladiator: true, tough: 1 + Math.min(20, p.streak) * .06 });
    g.tell(p, `{Y"In this corner... ${m.name}!"{x The sand is safe: you lose nothing if you fall.`); g.engage(p, m);
  },
  hire(g, p, a) {
    if (!at(g, p, 'tavern', 'Companions wait in the Drowned Rat, off Lantern Street.')) return; const k = Object.keys(COMPANIONS).find(k => a && k.startsWith(a.toLowerCase())), c = Math.round(40 + p.level * 14);
    if (!k) return g.tell(p, `{CLooking for work{x ({Y${num(c)} gold{x for 40 fights)\n` + Object.keys(COMPANIONS).map(k => `  {Whire ${k.padEnd(11)}{x ${COMPANIONS[k].join(' ')}`).join('\n'));
    if (p.gold < c) return g.tell(p, `That costs ${num(c)} gold.`); p.gold -= c; p.comp = { k, n: 40 }; g.tell(p, `{y${COMPANIONS[k][0]} finishes a drink and falls in beside you.{x`);
  },
  affects(g, p) { const k = Object.keys(p.fx); g.tell(p, ['  Victoria\'s blessing, always: +10% damage and protection', ...k.map(x => `  ${x}, ${p.fx[x].t} seconds`)].join('\n')); },
  who(g, p) { g.tell(p, '{COn the lakes now{x\n' + g.players.map(q => `  [${String(q.level).padStart(4)}] ${g.shown(q)}  {D${breed(q)} ${calling(q)}{x`).join('\n')); },
  say(g, p, a) { if (!a) return g.tell(p, 'Say what?'); g.tell(p, `{gYou say, "${a}"{x`); g.room(p, `{g${p.name} says, "${a}"{x`); if (p.jack && /\bjack\b/i.test(a)) g.jackTalk(p, a); else if (p.vic && p.vic.on && (g.here(p).length === 1 || /\bvic(toria)?\b/i.test(a))) g.talk(p, a); },
  victoria(g, p, a) {
    if (!a) return g.tell(p, `{WVictoria{x is ${p.vic.on ? 'at your side' : 'waiting at the temple'}. You are ${V.bond(p.vic.bond)}.\nTalk to her with {Wv <anything>{x. She understands requests such as {Wheal me{x, {Wtake me to the forge{x, {Wwait here{x, {Wcome{x, {Wbe quiet{x and {Wtalk more{x.`);
    g.tell(p, `{gYou say to Victoria, "${a}"{x`); g.talk(p, a);
  },
  jack(g, p, a) {
    const j = p.jack; if (!a) return g.tell(p, j.down ? '{yJack{x has fainted. Type {Wpray{x and stay with him for a minute.' : `{yJack{x is at your side, at ${Math.round(j.hp * 100)}% health${j.kills ? `, with ${num(j.kills)} killing blow${j.kills > 1 ? 's' : ''} to his name` : ''}. Talk to him with {Wj <anything>{x.`);
    g.tell(p, `{gYou say to Jack, "${a}"{x`); g.jackTalk(p, a);
  },
  reborn(g, p, a) {
    const w = a.toLowerCase().split(/\s+/), sex = w.some(x => /^(f|female|woman|girl)$/.test(x)) ? 'f' : w.some(x => /^(m|male|man|boy)$/.test(x)) ? 'm' : '', race = w.map(raceOf).find(Boolean); if (p.foe) return g.tell(p, 'Not while fighting!');
    if (!race && !sex) return g.tell(p, `You are ${/^[aeiou]/.test(p.race) ? 'an' : 'a'} ${breed(p)}${p.sex ? p.sex === 'm' ? ', a man' : ', a woman' : ''}. Become somebody else, and keep all you earned: {Wreborn unliving male{x, or {Wreborn elf female{x.\nRaces: ${Object.keys(RACES).map(cap).join(', ')}.`); g.rebirth(p, race || p.race, sex || p.sex);
  },
  pray(g, p) {
    if (p.foe) return g.tell(p, 'Not while fighting!'); if (!p.jack.down) { g.tell(p, 'You say a quiet word to the lake. It seems pleased.'); return; } if (p.pose === 'praying') return g.tell(p, `You are praying. ${PRAYER - p.jack.pray} seconds to go.`);
    p.pose = 'praying'; g.room(p, `{D${p.name} kneels to pray.{x`); g.tell(p, `{YYou kneel beside Jack${p.vic.on ? ', and Victoria kneels across from you' : ''}.{x {D(${PRAYER - p.jack.pray} seconds. Walking away or standing up breaks the prayer.){x`);
  },
  gossip(g, p, a) { if (!a) return g.tell(p, 'Gossip what?'); for (const q of g.players) g.tell(q, `{m[gossip] ${p.name}: ${a}{x`); },
  tell(g, p, a) { const [n, ...r] = a.split(/\s+/), q = mate(g, n); if (!q || !r.length) return g.tell(p, 'Tell whom what?'); q.reply = p; g.tell(q, `{c${p.name} tells you, "${r.join(' ')}"{x`); g.tell(p, `{cYou tell ${q.name}, "${r.join(' ')}"{x`); },
  reply(g, p, a) { if (!p.reply || !g.players.includes(p.reply)) return g.tell(p, 'Nobody has told you anything.'); CMD.tell(g, p, p.reply.name + ' ' + a); },
  emote(g, p, a) { if (a) for (const q of g.here(p)) g.tell(q, `{g${p.name} ${a}{x`); },
  follow(g, p, a) { const q = mate(g, a); if (!q || q === p || q.room !== p.room) { p.follow = null; p.group = null; return g.tell(p, 'You follow nobody.'); } for (let x = q; x; x = x.follow) if (x === p) return g.tell(p, 'You would only walk in circles.'); p.follow = q; g.tell(p, `You now follow ${q.name}.`); g.tell(q, `${p.name} now follows you. Type {Wgroup ${p.name}{x to share fights.`); },
  group(g, p, a) {
    if (a) { const q = mate(g, a); if (!q || q.follow !== p) return g.tell(p, 'They must {Wfollow{x you first.'); if (p.group) return g.tell(p, 'Only the leader can do that.'); for (const o of g.players) if (o.group === q) o.group = null; q.group = p; g.tell(p, `${q.name} joins your group.`); return g.tell(q, `You join ${p.name}'s group.`); }
    const l = p.group || p; g.tell(p, '{CYour group{x\n' + g.players.filter(q => q === l || q.group === l).map(q => { const s = g.stats(q); return `  ${q.name.padEnd(15)} level ${q.level}, ${Math.round(q.hp / s.hp * 100)}% health`; }).join('\n'));
  },
  gtell(g, p, a) { const l = p.group || p; if (a) for (const q of g.players) if (q === l || q.group === l) g.tell(q, `{c[group] ${p.name}: ${a}{x`); },
  clan(g, p, a) {
    const [w, ...r] = a.split(/\s+/), n = r.join(' ').replace(/[^A-Za-z' ]/g, '').slice(0, 24);
    if (w === 'create') { if (p.clan) return g.tell(p, 'Leave your clan first.'); if (n.length < 3) return g.tell(p, 'Clan names need three letters or more.'); if (g.players.some(q => q.clan.toLowerCase() === n.toLowerCase()) || (g.clanTaken && g.clanTaken(n))) return g.tell(p, 'That name is taken.'); if (p.gold < 5000) return g.tell(p, 'Founding a clan costs 5,000 gold.'); p.gold -= 5000; p.clan = n; for (const q of g.players) g.tell(q, `{Y${p.name} founds the clan ${n}!{x`); return; }
    if (w === 'invite') { const q = mate(g, n); if (!p.clan || !q) return g.tell(p, 'You need a clan, and somebody to invite.'); q.invited = { clan: p.clan, by: p }; g.tell(q, `{Y${p.name} invites you to join ${p.clan}. Type {Wclan accept{Y.{x`); return g.tell(p, 'Invited.'); }
    if (w === 'accept') { if (!p.invited) return g.tell(p, 'Nobody has invited you.'); p.clan = p.invited.clan; p.invited = null; return g.tell(p, `You are now of ${p.clan}.`); }
    if (w === 'leave') { p.clan = ''; return g.tell(p, 'You stand alone.'); }
    g.tell(p, `${p.clan ? `You belong to ${p.clan}.` : 'You have no clan.'}\n{Wclan create <name>{x (5,000 gold), {Wclan invite <player>{x, {Wclan accept{x, {Wclan leave{x, {Wct <message>{x`);
  },
  clantalk(g, p, a) { if (!p.clan) return g.tell(p, 'You have no clan.'); if (a) for (const q of g.players) if (q.clan === p.clan) g.tell(q, `{y[${p.clan}] ${p.name}: ${a}{x`); },
  title(g, p, a) { p.title = a.slice(0, 40); g.tell(p, `You are now known as ${g.shown(p)}.`); },
  autoloot(g, p) { p.opt.loot = !p.opt.loot; g.tell(p, `Autoloot is ${p.opt.loot ? 'on' : 'off'}.`); },
  wimpy(g, p, a) { p.opt.wimpy = Math.max(0, Math.min(90, parseInt(a, 10) || 0)); g.tell(p, `You will be warned below ${p.opt.wimpy}% health.`); },
  alias(g, p, a) {
    const [w, ...r] = a.split(/\s+/), k = w.toLowerCase();
    if (!k) return g.tell(p, '{CYour shortcuts{x\n' + (Object.keys(p.alias).map(x => `  {Y${x.padEnd(12)}{x ${p.alias[x]}`).join('\n') || '  none yet') + '\nMake one: {Walias mt cast mind thrust{x\nChain with a semicolon: {Walias go kill rat;mt{x\nRemove one: {Wunalias mt{x');
    if (!r.length) return g.tell(p, Object.hasOwn(p.alias, k) ? `{Y${k}{x means: ${p.alias[k]}` : `Type {Walias ${k} <what it should do>{x.`);
    if (!/^[a-z0-9]{1,12}$/.test(k) || ['alias', 'unalias'].includes(k)) return g.tell(p, 'A shortcut is one word of letters and digits, twelve at most.');
    if (!Object.hasOwn(p.alias, k) && Object.keys(p.alias).length >= 40) return g.tell(p, 'You have forty shortcuts already.');
    Object.defineProperty(p.alias, k, { value: r.join(' '), enumerable: true, writable: true, configurable: true }); g.tell(p, `{Y${k}{x now means: ${p.alias[k]}`); g.save(p);
  },
  unalias(g, p, a) { const k = a.toLowerCase(); if (!Object.hasOwn(p.alias, k)) return g.tell(p, 'You have no such shortcut.'); delete p.alias[k]; g.tell(p, `Shortcut ${k} removed.`); g.save(p); },
  art(g, p, a) { p.opt.art = /^on/i.test(a) ? true : /^off/i.test(a) ? false : p.opt.art === false; g.tell(p, `Pictures are ${p.opt.art ? 'on' : 'off'}.`); if (p.opt.art) g.art(p, { t: 'scene', id: W.rooms[p.room].area }); },
  hint(g, p) { g.tell(p, `{C${g.hint(p)}{x`); },
  save(g, p) { g.save(p); g.tell(p, 'Saved. (The lakes also save you every minute.)'); },
  quit(g, p) { if (p.foe) return g.tell(p, 'Not while fighting!'); g.tell(p, 'The mist closes softly behind you. Until next time.'); g.leave(p); if (p.onQuit) p.onQuit(); },
  help(g, p, a) {
    if (!a) return g.tell(p, HELP.index()); const t = HELP.find(a, p); if (t) return g.tell(p, HELP.text(t, p));
    const l = HELP.search(a, p); g.tell(p, l.length ? `No page is called "${a}", but these mention it:\n${l.map(t => `  {Whelp ${t.id}{x`).join('\n')}` : `There is no page about "${a}". Type {Whelp{x for the list, or ask Victoria: {Wv ${a}{x`);
  }
};

const api = { ARMS, S, HOUND, Game, W, RACES, CLASSES, RANKS, COLOURS, ORBS, SLOTS, F, CMD, SHORT, SOCIAL, COMPANIONS, RARE, meldCost, meldCap, plain, validName, newName, DAMAGE, CHAOTIC, tierOf, paintHit, paintNum, PRAYER, MAX, UNDEAD, renew, raceOf, breed, calling };
Object.assign(Game.prototype, UNDEAD.make({ W, rainbow, cap }));
S.install(Game, CMD, { W, F, V, SLOTS, RARE, AFFIX, COLOURS, ORBS, num });
const quests = Q.install(Game, CMD, { W, F, V, num, plain, cap, areaOf, FULL, SPOTS });
api.quests = Q; api.weapon = p => Game.prototype.chaosName.call(Game.prototype, p) + '{x'; const HELP = api.HELP = build(api);
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LAKES = api;
})(typeof self !== 'undefined' ? self : this);
