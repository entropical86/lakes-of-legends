/* A bot that plays from level 1 to Legend using only typed commands.
   node test/play.js [class] [second class or "single"] [race] [seed] */
const { Game, W, RANKS, plain, COLOURS, UNDEAD } = require('../engine.js');
const [cls = 'warrior', second = 'single', race = 'human', seed = '1'] = process.argv.slice(2);
let s = +seed; const rng = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const g = new Game({ rng }), log = [];
const p = g.enter(g.create('Tester', race, cls), (x, k) => { if (k === 'text') { log.push(plain(x)); if (log.length > 60) log.shift(); } });
/* the Unliving do not die: ask Victoria, answer Death, and think for a minute */
const rise = () => { if (p.limbo.s === 'riddle') { g.input(p, 'Victoria help me please'); g.input(p, UNDEAD.RIDDLES[p.limbo.id][1][0]); } for (let i = 0; i < 61; i++) g.tick(); if (p.limbo) bad('limbo'); };
const cmd = c => { if (p.limbo) rise(); g.input(p, c); }, bad = why => { console.log('STUCK', why, 'level', p.level, p.room, log.slice(-45).join('')); process.exit(1); };
const wait = n => { for (let i = 0; i < n; i++) g.tick(); };
function path(from, to) { const q = [[from]], seen = { [from]: 1 }; while (q.length) { const r = q.shift(), l = r[r.length - 1]; if (l === to) return r; for (const d in W.rooms[l].ex) { const n = W.rooms[l].ex[d]; if (!seen[n] && W.rooms[n].area === W.rooms[from].area) { seen[n] = 1; q.push([...r, n]); } } } }
function walk(to) { let n = 0; while (p.room !== to) { if (n++ > 200) bad('walk ' + to); if (p.foe) { fight(); continue; } if (W.rooms[p.room].area !== W.rooms[to].area) { sail(W.rooms[to].area); continue; } const r = path(p.room, to), d = Object.keys(W.rooms[p.room].ex).find(d => W.rooms[p.room].ex[d] === r[1]); cmd(d); wait(1); } }
function sail(a) { cmd('recall'); if (a === 'mirrormere') return; cmd('s'); cmd('travel ' + a); if (W.rooms[p.room].area !== a) bad('sail ' + a); }
const rate = k => k.pow > 9 ? 1 : k.kind === 'area' ? k.pow * (1 + .65 * (g.foes(p).length - 1)) : k.pow; /* an area skill is as good as the crowd is large */
function fight() {
  let n = 0; while (p.foe) {
    if (n++ > 900) bad('endless fight'); const st = g.stats(p);
    if (p.hp < st.hp * .35 && p.potions && !p.cd.potion) cmd('quaff');
    if (p.foe.wind && !p.guard && rng() < +(process.env.BRACE || .85) / 2) cmd('b');
    if (p.lag <= 0) { const k = g.skills(p).filter(k => k.known && k.kind !== 'swing' && !p.cd[k.name] && p.mana >= Math.ceil(st.mana * k.cost / 100)); const h = k.filter(k => k.kind === 'heal').pop();
      const u = h && p.hp < st.hp * .5 ? h : k.filter(k => k.kind === 'buff' && !p.fx[k.name] && p.foe.hp > p.foe.max * .5).pop() || k.filter(k => !['heal', 'buff'].includes(k.kind)).sort((a, b) => rate(b) - rate(a))[0]; if (u) cmd(u.name); }
    g.tick();
  }
}
function heal() { let n = 0; while (!p.foe && (p.hp < g.stats(p).hp * .85 || p.mana < g.stats(p).mana * .6)) { if (p.pose !== 'resting') cmd('rest'); g.tick(); if (n++ > 300) bad('rest'); } if (p.pose !== 'standing') cmd('stand'); }
function town() {
  cmd('wear all'); cmd('sell all');
  cmd('buy outfit'); cmd('sell all');
  while (p.potions < 8 && p.gold > 20 + p.level * 4) cmd('buy potion'); cmd('sell all');
  if (g.canMeld(p)) cmd('meld all'); if (p.pose !== 'standing') cmd('stand');
  walk('mirrormere:7'); cmd('rank'); if (!p.quest) { cmd('quest'); cmd('1'); }  while (p.qp >= 20 + p.might * 3 && p.might < 30) cmd('quest buy might');
  if (!process.env.POOR) for (;;) { const k = ['strength', 'life', 'mercy'].filter(k => (p.beads[k] || 0) < 20).sort((a, b) => (p.beads[a] || 0) - (p.beads[b] || 0))[0], n = k && 250 * ((p.beads[k] || 0) + 1) ** 2; if (!k || p.gold < n + 20 * p.level) break; cmd('buy ' + k); }
}
const marks = {}; let guard = 0, deathsAt = {}, stage = 0;
while (p.level < 1001 || p.rank < RANKS.length) {
  if (guard++ > 60000) bad('too long'); 
  if (p.level >= 100 && !p.mastery && !p.cls2) cmd(second === 'single' ? 'choose single' : 'choose dual ' + second);
  town(); const q = p.quest, area = g.huntArea(p), gate = RANKS[p.rank];
  const needBoss = gate && p.level === gate[0] && !p.slain[gate[2]] ? gate[2] : null;
  if (p.jack.down) { cmd('pray'); wait(61); } let trips = 0; const d0 = p.deaths;
  if (needBoss) { const a = W.AREAS.find(a => a.id === needBoss); walk(a.id + ':0'); heal(); for (let i = 0; i < 40 && !p.slain[needBoss] && p.deaths === d0; i++) { walk(a.id + ':' + (a.rooms.length - 2)); heal(); fight(); if (p.deaths !== d0) break; walk(a.id + ':' + (a.rooms.length - 1)); if (g.mobsIn(p.room).length) { cmd('kill'); fight(); } else wait(10); }
    if (p.deaths !== d0) { cmd('rest'); wait(60); cmd('stand'); if (p.gold > 40 + p.level * 14) { walk('mirrormere:6'); cmd('hire shieldmate'); } } continue; }
  while (trips++ < 14 && p.deaths === d0 && (!q || p.quest === q)) {
    const pool = g.mobs.filter(m => q && !q.boss && q.done < q.n && m.area === q.area && m.name === q.mob && m.lv <= p.level * 1.06 + 1).sort((a, b) => b.lv - a.lv); let m = pool[0];
    if (!m) m = g.mobs.filter(m => m.area === area.id && !m.boss && m.lv <= p.level + Math.max(1, p.level * .04)).sort((a, b) => b.lv - a.lv)[0]; if (!m && q && q.boss) m = g.mobs.find(x => x.name === q.mob);
    if (!m) { wait(10); continue; } if (q && q.boss && trips === 14) m = g.mobs.find(x => x.name === q.mob) || m;
    walk(m.room); if (!g.mobs.includes(m) || p.room !== m.room) continue; heal(); if (!p.foe) cmd('kill ' + m.name); fight(); wait(1);
  }
  if (p.deaths > 300) bad('death loop');
  if (p.deaths !== d0) { cmd('rest'); wait(40); cmd('stand'); if (q && q.boss) { walk('mirrormere:7'); cmd('quest abandon'); } }
  if (q && q.boss && q.done < q.n && trips > 14) { walk('mirrormere:7'); cmd('quest abandon'); }
  for (const L of [10, 25, 45, 70, 100, 164, 250, 350, 475, 600, 725, 875, 1001]) if (p.level >= L && !marks[L]) marks[L] = [(g.t / 3600).toFixed(1) + 'h', p.deaths + 'd'].join(' ');
}
console.log(cls, second, race, '| hours', (g.t / 3600).toFixed(1), '| kills', p.kills, '| deaths', p.deaths, '| riddles', p.falls, '| quests', p.questsDone, '| chaos', p.chaos && p.chaos.rank, '| gold', p.gold, '| beads', JSON.stringify(p.beads), '|', JSON.stringify(marks));
JSON.parse(JSON.stringify(g.data(p)));
