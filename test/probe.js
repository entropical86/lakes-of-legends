/* How hard is the game? For each class and level: an ordinary fight, two at once, and a lake boss
   with a player who braces, and with one who does not. Shows rounds / health lost, and how often you die.
   node test/probe.js [fights per number] */
const { Game, CLASSES } = require('../engine.js'); const N = +process.argv[2] || 40;
const ALL = ['shield', 'head', 'body', 'arms', 'hands', 'waist', 'legs', 'feet', 'cloak', 'neck', 'finger', 'light'];
function fight(c, L, o) {
  const g = new Game(); g.mobs = []; const d = g.create('Probe', 'human', c); d.level = L; d.room = 'reedmarsh:7'; if (L > 100) d.mastery = true;
  for (const s of ALL) if (L > 3 || d.eq[s]) d.eq[s] = { n: 'x', s, l: Math.max(1, Math.round(L * .92)), r: 0 };
  if (L >= 10) d.chaos = { rank: Math.min(100, Math.ceil(L / 6)), melds: { crimson: Math.min(20, L / 12), verdant: Math.min(20, L / 12), umbral: Math.min(20, L / 12) }, held: true };
  const p = g.enter(d, () => {}); p.potions = o.potions || 0; const ms = []; for (let i = 0; i < (o.n || 1); i++) ms.push(g.spawn({ name: 'dummy', line: '.', fl: o.boss ? 'c' : '', lv: L, room: p.room, area: 'reedmarsh', boss: !!o.boss }));
  g.input(p, 'kill dummy'); for (const m of ms) if (!m.foes.includes(p)) m.foes.push(p); let n = 0, low = 1;
  while (g.mobs.length && !p.deaths && n < 600) {
    const st = g.stats(p); low = Math.min(low, p.hp / st.hp); if (o.potions && p.hp < st.hp * .4 && p.potions && !p.cd.potion) g.input(p, 'quaff'); if (o.brace && p.foe && p.foe.wind && !p.guard && Math.random() < .45) g.input(p, 'brace');
    if (p.lag <= 0) { const l = g.skills(p).filter(k => k.known && k.kind !== 'swing' && !p.cd[k.name] && p.mana >= st.mana * k.cost / 100), v = k => k.kind === 'area' ? k.pow * (1 + .65 * (g.mobs.length - 1)) : k.pow > 9 ? 1 : k.pow, h = l.filter(k => k.kind === 'heal').pop(), b = o.boss && l.find(k => k.kind === 'buff' && !p.fx[k.name]), k = h && p.hp < st.hp * .45 ? h : b || l.filter(k => !['heal', 'buff'].includes(k.kind)).sort((a, b) => v(b) - v(a))[0]; if (k) g.input(p, k.name); }
    g.tick(); n++; }
  return { r: n / 2, dead: p.deaths, lost: 1 - low };
}
const avg = (c, L, o) => { let r = 0, l = 0, d = 0; for (let i = 0; i < N; i++) { const f = fight(c, L, o); r += f.r; l += f.lost; d += f.dead; } return `${(r / N).toFixed(0).padStart(3)}r${String(Math.round(l / N * 100)).padStart(4)}%${String(Math.round(d / N * 100)).padStart(4)}†`; };
for (const c in CLASSES) { console.log(c.padEnd(12) + 'one creature   two at once    boss, bracing  boss, not'); for (const L of [5, 10, 25, 70, 164, 350, 600, 1000]) console.log(String(L).padStart(10) + '  ' + [{}, { n: 2 }, { boss: 1, brace: 1, potions: 4 }, { boss: 1, potions: 4 }].map(o => avg(c, L, o)).join('  ')); }
