/* The website of the game. Every picture and every fight on it comes from the game itself (play/*.js),
   so when the game changes, the website changes with it. */
{
const L = window.LAKES, W = window.LAKES_WORLD, V = window.LAKES_VIC, Q = window.LAKES_QUESTS, ARMS = window.LAKES_ARMS, A = window.LAKES_ART, GLOW = window.LAKES_GLOW;
const $ = i => document.getElementById(i), el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; };
const cap = s => s[0].toUpperCase() + s.slice(1), num = n => Math.round(n).toLocaleString('en-US'), pick = l => l[Math.floor(Math.random() * l.length)], file = s => 'pic/' + s.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.webp';
let calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- living pictures: glow.js draws those you can see ---------- */
const G = GLOW.keep(document); let S = GLOW.flip(document), asked = false;
/* no graphics card, or an old one: then the flipbook of the game is fetched */
function fetchBook() { if (asked) return; asked = true; const s = el('script'); s.src = 'play/book.js'; s.onload = () => { S = GLOW.flip(document, window.LAKES_BOOK); }; document.head.append(s); }
const lively = new Set(), mouse = { x: innerWidth / 2, y: innerHeight / 3 };
addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
const eye = new IntersectionObserver(l => { for (const e of l) e.target.glow.seen = e.isIntersecting; }, { rootMargin: '80px' });
function live(c, o) { c.glow = Object.assign({ fps: 24, at: 0, done: '', seen: false }, o); if (!lively.has(c)) { lively.add(c); } eye.unobserve(c); eye.observe(c); return c; }
/* a still picture stands in until the graphics card is ready, or when there is none */
function face(c, name, o) { c.style.backgroundImage = `url("${file(name)}")`; return live(c, Object.assign({ kind: 'bust', name, aim: [0, 0] }, o)); }
const RGB = A.PAL.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));
function paint(o, c, w, h) { const p = A.draw(o, w, h); c.width = p.w; c.height = p.h; const x = c.getContext('2d'), d = x.createImageData(p.w, p.h); for (let i = 0; i < p.px.length; i++) { const q = RGB[Math.max(0, p.px[i])]; d.data.set([q[0], q[1], q[2], 255], i * 4); } x.putImageData(d, 0, 0); return c; }
function drawing(c, o, w, h) { const image = paint(o, c.glow ? c.glow.image : el('canvas'), w, h); if (c.glow) { c.glow.stale = true; c.glow.done = ''; return c; } return live(c, { kind: 'pic', image, stale: true }); }
let pace = 16, beat = 0;
function shine(now) {
  requestAnimationFrame(shine); if (beat) pace += (Math.min(400, now - beat) - pace) * .05; beat = now; const on = G.up(); if (!on) fetchBook();
  const slow = Math.min(5, Math.max(1, pace / 30)), dpr = Math.min(2, devicePixelRatio || 1), t0 = performance.now(), due = [];
  for (const c of lively) { const g = c.glow; if (!c.isConnected) { eye.unobserve(c); lively.delete(c); } else if (g.seen && now - g.at >= 1000 * slow / (on ? g.fps : Math.min(15, g.fps)) - 4) due.push(c); }
  due.sort((a, b) => a.glow.at - b.glow.at);
  for (const c of due) {
    if (performance.now() - t0 > 9) break; const g = c.glow, w = c.clientWidth, W_ = Math.round(w * dpr), H = Math.round(c.clientHeight * dpr); if (!W_ || !H) { g.at = now; continue; }
    const px = Math.max(1, Math.round((w > 1100 ? 5 : w > 560 ? 4 : w > 190 ? 3 : 2) * dpr)), key = [W_, H, px, g.name].join(); if (calm && g.done === key && !g.step) { g.at = now; continue; }
    if (g.look && !calm) { const b = c.getBoundingClientRect(), k = .18, x = Math.max(-1, Math.min(1, (mouse.x - b.left - b.width / 2) / 700)), y = Math.max(-1, Math.min(1, (mouse.y - b.top - b.height / 2) / 600)); g.aim[0] += (-x * .36 - g.aim[0]) * k; g.aim[1] += (y * .2 - g.aim[1]) * k; }
    if (g.kind === 'lake' && g.of !== key) { g.of = key; g.image = GLOW.letters(document, Math.ceil(W_ / px), Math.ceil(H / px)); }
    if (g.step) g.step(g, now); g.fresh = g.stale;
    if (G.draw(g, c, W_, H, px, calm ? 4 : now / 1000 % 3600)) { g.stale = false; g.at = now; g.done = key; continue; }
    if (g.kind === 'pic' && g.still === key && !g.stale) { g.at = now; continue; }
    if (S.draw(g, c, W_, H, px, calm ? 4 : now / 1000 % 3600)) { g.stale = false; g.at = now; g.done = g.still = key; } else g.at = now - 1000 / g.fps + 120;
  }
}
requestAnimationFrame(shine);
{ const c = document.querySelector('[data-lake]'); c.style.backgroundImage = `url("${file('lake')}")`; live(c, { kind: 'lake' }); }
for (const c of document.querySelectorAll('[data-face]')) face(c, c.dataset.face, { look: 'look' in c.dataset, aim: [+c.dataset.aim || 0, 0] });
$('calm').onclick = e => { calm = !calm; e.target.setAttribute('aria-pressed', calm); e.target.textContent = calm ? 'Move the pictures again' : 'Stop the moving pictures'; if (calm) setAuto(false); };

/* ---------- the game's text, in its own colours ---------- */
const COL = { r: '#e58080', g: '#7fc08a', y: '#d3a56c', b: '#8fa8e8', m: '#cf9ad6', c: '#74bfc6', w: '#d3d8e0', d: '#949db3', D: '#949db3', R: '#f09090', G: '#9ad9a0', Y: '#ecd98a', B: '#9dc3f2', M: '#e3a8e6', C: '#8fdde2', W: '#f2f4f8', 1: '#ff5a4d', 2: '#ffc93c', 3: '#5fe36b', 4: '#4fe3ea', 5: '#7d9bff', 6: '#ff74ea' };
function coloured(s) { const d = el('div'); let c = '', hot = false; for (const t of s.replace(/^\n+|\s+$/g, '').split(/(\{[a-zA-Z1-6])/)) { if (/^\{[a-zA-Z1-6]$/.test(t)) { c = COL[t[1]] || ''; hot = /[1-6]/.test(t[1]); } else if (t) { const e = el(hot ? 'b' : 'span', '', t); e.style.color = c; d.append(e); } } return d; }
function say(log, s, keep) { if (!L.plain(s).trim()) return; log.append(coloured(s)); while (log.childElementCount > keep) log.firstChild.remove(); log.scrollTop = log.scrollHeight; }

/* the race that cannot die, whatever it is called */
const DEATHLESS = Object.keys(L.RACES).find(k => /cannot die/i.test(L.RACES[k].blurb)) || 'human';
const friends = () => ({ vic: { on: true, talk: 0, bond: 1000, mem: [], grace: 100, queen: 1 }, jack: { hp: 1, down: false, pray: 0 } });
function enter(cls, more, print) { const g = new L.Game(), p = g.enter(Object.assign(g.create('Nyx', DEATHLESS, cls, 'f'), { born: 2, met: Object.keys(A.faces) }, friends(), more), (s, k) => print(s, k)); p.buttons = true; return [g, p]; }

/* ---------- the fight ---------- */
const ROOMS = ['firstwater:3', 'darkness:5', 'firstwater:5', 'darkness:3', 'firstwater:7', 'darkness:2', 'firstwater:1', 'darkness:7'];
const HEAT = ['#c8ccd6', '#e8ecf4', '#7ff0ff', '#6dff9a', '#ffe14a', '#ffa030', '#ff5a3a', '#ff4ad0', '#c070ff'], heat = n => n >= L.CHAOTIC ? '#ff5cf4' : HEAT[Math.min(HEAT.length - 1, Math.floor(n / 2.6))];
let game, me, foes = [], bout = 0, calmly = 0, auto = !calm, over = 0, shout = 0, sound = false;
const jolt = c => { c.glow.step = (g, now) => { const a = (now - (g.hitAt || -9e9)) / 1000; g.hurt = [Math.max(0, 1 - a / .45), Math.max(0, 1 - a / .32), g.slash || .5, 0]; g.gone = g.deadAt ? Math.min(1, (now - g.deadAt) / 1500) : 0; }; };
function arrive() {
  over = 0; calmly = 2; [game, me] = enter('psionicist', { level: 1001, mastery: true, rank: 8, room: ROOMS[bout++ % ROOMS.length], might: 50, vigour: 50, beads: { strength: 60, life: 60, spirit: 40 }, chaos: { held: true, rank: 100, melds: { crimson: 60, azure: 25, verdant: 25, golden: 60, umbral: 30 } } }, (s, k) => { if (k === 'text') { if (sound) say($('alog'), s, 60); } else if (k === 'art' && s.t === 'banner') banner(s); });
  if (!$('a-me').glow) { face($('a-me'), game.faceOf(me), { aim: [-.3, 0] }); for (const c of $('us').children) jolt(c); }
  me.hits = []; const hurt = game.hurt; game.hurt = function (p, f, ...a) { const n = me.hits.length, r = hurt.call(this, p, f, ...a); for (const h of me.hits.slice(n)) if (h.to === 'foe' && !h.id) h.id = f.id; return r; };
  sound = true; const v = game.view(me); say($('alog'), `{C${v.room}, ${v.area}{x`, 60);
  foes = game.mobsIn(me.room).map(m => ({ m, id: m.id })); const them = $('them'); them.replaceChildren(); them.classList.toggle('three', foes.length < 4);
  for (const f of foes) { f.el = el('div', 'foe'); f.c = el('canvas'); f.bar = el('u'); const i = el('i'); i.append(f.bar); f.el.append(f.c, i, el('span', '', cap(f.m.name.replace(/^an? /, '')))); them.append(f.el); face(f.c, f.m.name, { aim: [.3, 0] }); jolt(f.c); if (!calm) f.el.animate([{ opacity: 0, translate: '90px 0' }, { opacity: 1, translate: '0 0' }], { duration: 450, easing: 'ease-out' }); }
  $('who').textContent = `Nyx, level ${num(me.level)} ${cap(me.race)} ${cap(me.cls)}. ${foes.length} against 1, plus a queen and a dog.`; skills();
}
function banner(o) { const c = $('banner'); clearTimeout(shout); c.hidden = false; drawing(c, o); c.glow && (c.glow.seen = true); if (!calm) c.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .6 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' }); shout = setTimeout(() => { c.hidden = true; }, 1500); }
function blow(h) {
  const mine = h.to === 'foe', f = mine && foes.find(f => f.id === h.id), box = mine ? f && f.el : $('us'), c = mine ? f && f.c : $('a-me'); if (!box || !box.isConnected) return; const now = performance.now();
  if (h.to !== 'heal') { c.glow.hitAt = now; c.glow.slash = Math.random(); } if (mine) { f.left = Math.max(0, (f.left ?? f.m.max) - h.d); f.bar.style.width = 100 * f.left / f.m.max + '%'; f.bar.style.background = f.left > f.m.max * .6 ? '#5fe36b' : f.left > f.m.max * .3 ? '#ffc93c' : '#ff5a4d'; if (h.dead) { c.glow.deadAt = now; f.el.classList.add('dead'); } }
  const m = el('div', 'num', (h.to === 'heal' ? '+' : '') + num(h.d) + (h.crit ? '!' : '')); m.style.color = mine ? heat(h.n) : h.to === 'heal' ? '#ffe9a0' : '#ff6a5a'; m.style.fontSize = h.to === 'heal' ? '20px' : Math.min(56, 14 + h.n * 1.35 + (h.crit ? 12 : 0)) * (innerWidth < 640 ? .7 : 1) + 'px'; if (!mine) m.style.left = '64%';
  box.append(m); const dx = (Math.random() - .5) * 60; if (calm) return setTimeout(() => m.remove(), 1200);
  m.animate([{ transform: 'translate(-50%,20px) scale(.4)', opacity: 0 }, { transform: `translate(calc(-50% + ${dx * .5}px),-24px) scale(1.25)`, opacity: 1, offset: .16 }, { transform: `translate(calc(-50% + ${dx}px),-64px)`, opacity: 1, offset: .7 }, { transform: `translate(calc(-50% + ${dx}px),-96px)`, opacity: 0 }], { duration: 1500, easing: 'ease-out' }).onfinish = () => m.remove();
  if (mine) rung(h.n); if (mine && (h.n >= L.CHAOTIC || h.crit && h.n > 15)) $('stage').animate([0, 9, -8, 5, -3, 0].map(d => ({ transform: `translate(${d}px,${-d / 2}px)` })), { duration: 340 });
}
function settle() { me.hits.splice(0).forEach((h, i) => setTimeout(blow, i * 120, h)); skills(); }
const MOVES = ['mindquake', 'ultrablast', 'mind storm', 'mass hysteria'];
function skills() {
  const l = game.view(me).skills.filter(s => MOVES.includes(s.name)).sort((a, b) => MOVES.indexOf(a.name) - MOVES.indexOf(b.name)), box = $('skills');
  for (const s of l) { let b = [...box.children].find(b => b.dataset.s === s.name); if (!b) { b = el('button'); b.dataset.s = s.name; box.append(b); } b.textContent = s.name + (s.cd ? ` (${s.cd})` : ''); b.disabled = !!s.cd || !s.ok || !!over; }
}
function cast(s) { if (over) return; const m = foes.find(f => game.mobs.includes(f.m)); if (!m) return; if (!me.foe) game.input(me, 'kill ' + m.m.name.split(' ').pop()); game.input(me, s); settle(); }
function setAuto(on) { auto = on; $('auto').setAttribute('aria-pressed', on); $('auto').textContent = on ? 'Fighting by itself' : 'Let it fight by itself'; }
$('skills').onclick = e => { const b = e.target.closest('button'); if (b) { setAuto(false); cast(b.dataset.s); } }; $('auto').onclick = () => setAuto(!auto);
let near = false; new IntersectionObserver(l => { near = l[0].isIntersecting; }).observe($('stage'));
function beatFight() {
  if (!near || document.hidden || !(auto || me.foe || over)) return; if (over) { if (performance.now() > over) arrive(); return; }
  game.tick(); if (auto && --calmly < 0 && !me.lag) { const s = game.view(me).skills, m = MOVES.find(n => s.some(k => k.name === n && !k.cd && k.ok)); if (m) { cast(m); calmly = 2; } } settle();
  if (!foes.some(f => game.mobs.includes(f.m)) || me.limbo) { over = performance.now() + 2000; skills(); }
}
L.DAMAGE.forEach((d, i) => { const w = d[1].replace(/^.*\|(.*)\|.*$/, '$1'), li = el('li', '', w); li.style.color = heat(i); li.style.fontSize = .9 + i * .055 + 'em'; $('ladder').append(li); });
const lit = {}; function rung(n) { const li = $('ladder').children[n]; li.classList.add('on'); clearTimeout(lit[n]); lit[n] = setTimeout(() => li.classList.remove('on'), 1600); }
setAuto(auto); arrive(); setInterval(beatFight, 1000);

/* ---------- the weapons ---------- */
const ORB = { crimson: '#ff5a4d', azure: '#5599ff', verdant: '#5fe36b', golden: '#ffe14a', umbral: '#ff74ff' };
const [wg, wp] = enter('psionicist', {}, () => {}); let arm = 'psionicist'; const START = { crimson: 20, golden: 20, umbral: 10 };
const meld = m => { const rank = Object.values(m).reduce((a, b) => a + b, 0); wp.chaos = rank ? { held: true, rank, melds: m } : null; };
function blade() {
  wp.cls = arm; const o = wg.armArt(wp), a = ARMS.ARMS[arm], r = o.rank, name = cap(L.plain(wg.chaosName(wp)));
  if (!calm || !$('blade').glow) o.f = performance.now() / 1000; drawing($('blade'), o, 240, 96); return { a, r, name };
}
function forge() {
  const { a, r, name } = blade(); $('bname').textContent = name; $('blade').setAttribute('aria-label', name); $('lore').textContent = a.lore; $('rank').textContent = r ? `Rank ${r} of 100` : 'Asleep. One orb wakes it.';
  for (const b of $('arms').children) b.setAttribute('aria-pressed', b.dataset.k === arm); $('sleep').disabled = !r;
  for (const b of $('orbs').children) { const n = o_(b.dataset.o); b.lastChild.textContent = n || ''; b.disabled = r >= 100; }
}
const o_ = k => wp.chaos ? wp.chaos.melds[k] || 0 : 0;
for (const k in ARMS.ARMS) { const b = el('button', '', ARMS.ARMS[k].kind); b.dataset.k = k; b.setAttribute('aria-label', `${ARMS.ARMS[k].kind}, for the ${cap(k)}`); $('arms').append(b); }
for (const k of L.COLOURS) { const b = el('button'), i = el('i'); b.dataset.o = k; i.style.setProperty('--c', ORB[k]); b.append(i, el('b', '', k), el('span', '', 'It ' + ARMS.LOOK[k]), el('em')); $('orbs').append(b); }
$('arms').onclick = e => { const b = e.target.closest('button'); if (b) { arm = b.dataset.k; forge(); } };
$('orbs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const m = Object.assign({}, wp.chaos && wp.chaos.melds), r = Object.values(m).reduce((x, y) => x + y, 0); m[b.dataset.o] = (m[b.dataset.o] || 0) + Math.min(10, 100 - r); meld(m); forge(); };
$('sleep').onclick = () => { meld({}); forge(); };
meld(Object.assign({}, START)); forge(); setInterval(() => { if (!calm && !document.hidden && wp.chaos && $('blade').glow?.seen) blade(); }, 160);

/* ---------- the riddles ---------- */
let rg, rp;
function ask() {
  const v = rg.view(rp), q = rp.quest, box = $('answers'); box.replaceChildren();
  if (!q) { $('riddle').textContent = 'Signed, with a flourish. The quest is yours.'; const b = el('button', '', 'Give me three more'); b.dataset.new = 1; box.append(b); return; }
  $('riddle').textContent = Q.RIDDLES[q.id][0]; v.ask.opts.forEach((t, i) => { const b = el('button', /^Ask /.test(t) ? 'hint' : '', t); b.dataset.n = i + 1; box.append(b); });
}
function quest(first) {
  [rg, rp] = enter('psionicist', { level: 60 }, (s, k) => { if (k === 'text' && !/^\s*<[\d,]+\/[\d,]+hp/.test(L.plain(s))) for (const l of s.split('\n')) if (!/Type |Riddles:|^\s*\d\)|^\{Y"/.test(l)) say($('rlog'), l, 5); });
  $('rlog').replaceChildren(); const area = W.AREAS[3].id, faces = ['the bored sphinx', 'the heron in spectacles', 'the crowned toad', 'the door without a wall'];
  /* the game hands out the quest; we only choose riddles, and walk there for you */
  for (let i = 0; i < 400 && !(rp.quest && rp.quest.kind === 'riddle' && (!first || rp.quest.by === faces[0])); i++) { rp.quest = rp.offers = rp.ask = null; rg.input(rp, 'quest'); const a = rg.view(rp).ask, n = a ? a.opts.findIndex(t => /^Riddles/.test(t)) : -1; if (n >= 0) rg.input(rp, String(n + 1)); }
  $('rlog').replaceChildren(); const q = rp.quest; rp.ask = null; rp.room = q.at; if (first) { q.id = 14; q.order = [2, 4, 1, 3]; rp.story.rid.push(14); }
  rg.input(rp, 'quest'); face($('asker'), q.by, { look: true }); $('asker').setAttribute('aria-label', cap(q.by)); $('askname').textContent = cap(q.by); ask();
}
$('answers').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.new) quest(); else { $('rlog').replaceChildren(); rg.input(rp, b.dataset.n); ask(); } $('answers').querySelector('button').focus({ preventScroll: true }); };
quest(true);
for (const [t, s] of [[`${Q.RIDDLES.length} riddles`, 'Asked by a heron in spectacles, a crowned toad, a sphinx and a door. A wrong answer hurts a little.'], ['Mysteries', 'Something was stolen, five people look guilty, and one witness may be mistaken. You accuse once.'], ['Treasure hunts', 'Half a map, one clue, and Jack\'s nose. He says warmer, he says colder, and then he says dig.'], [`${Q.TALES.length} tales`, 'Stories with choices that people remember afterwards.']]) { const li = el('li'); li.append(el('b', '', t), el('span', '', s)); $('kinds').append(li); }

/* ---------- Victoria and Jack ---------- */
const reply = (l, t) => pick(l.find(r => r[0].test(t))[1].filter(s => !s.includes('{')));
const TALK = { v: [$('vsays'), V.REPLIES, V.LINES.queen[0], ['Who are you?', 'Tell me a joke', 'I had a bad day', 'I love you']], j: [$('jsays'), V.JACK.REPLIES, V.JACK.LINES.idle[0], ['Hello, Jack', 'Good boy!', 'What do you do?', 'Are you hungry?']] };
for (const box of document.querySelectorAll('.chips')) { const [out, said, first, l] = TALK[box.dataset.who]; out.textContent = first; for (const t of l) { const b = el('button', '', t); b.onclick = () => { let s = out.textContent; for (let i = 0; i < 9 && s === out.textContent; i++) s = reply(said, t); out.textContent = s; }; box.append(b); } }
let talk = V.JACK.BANTER.length - 1, turn = 0;
function banter() { const l = V.JACK.BANTER[talk], id = ++turn; $('banter').replaceChildren(); l.forEach(([w, s], i) => { const p = el('p', w, s); p.prepend(el('b', '', w === 'v' ? 'Victoria' : 'Jack')); if (calm || !turned) $('banter').append(p); else setTimeout(() => { if (id === turn) $('banter').append(p); }, i * 1100); }); }
let turned = false; banter(); turned = true; $('more').onclick = () => { talk = (talk + 1) % V.JACK.BANTER.length; banter(); };

/* ---------- the heroes ---------- */
const hero = { race: 'troll', cls: 'warrior', sex: 'f' };
const who = () => { const name = `you:${hero.race}:${hero.cls}:${hero.sex}`, title = `${hero.sex === 'f' ? 'Female' : 'Male'} ${cap(hero.race)} ${cap(hero.cls)}`; face($('you'), name, { look: true }); if (name !== 'you:troll:warrior:f') $('you').style.backgroundImage = ''; $('you').setAttribute('aria-label', title); $('youname').textContent = title; $('youtext').textContent = `${cap(hero.race)}: ${L.RACES[hero.race].blurb} ${cap(hero.cls)}: ${L.CLASSES[hero.cls].blurb} Holds the ${ARMS.ARMS[hero.cls].name}.`;
  for (const [i, k] of [['sexes', 'sex'], ['races', 'race'], ['classes', 'cls']]) for (const b of $(i).children) b.setAttribute('aria-pressed', b.dataset.k === hero[k]); };
for (const [i, k, l] of [['sexes', 'sex', [['f', 'Woman'], ['m', 'Man']]], ['races', 'race', Object.keys(L.RACES).map(r => [r, cap(r)])], ['classes', 'cls', Object.keys(L.CLASSES).map(c => [c, cap(c)])]]) { for (const [v, t] of l) { const b = el('button', '', t); b.dataset.k = v; $(i).append(b); } $(i).onclick = e => { const b = e.target.closest('button'); if (b) { hero[k] = b.dataset.k; who(); } }; }
who();

/* ---------- the lakes ---------- */
for (const a of W.AREAS) { const d = el('article'), c = el('canvas'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', cap(a.boss[0])); d.append(c, el('h3', '', cap(a.boss[0])), el('p', '', a.name), el('p', '', `Level ${a.lo} to ${num(a.hi)}`)); $('bosses').append(d); face(c, a.boss[0], { look: true }); }
const slide = d => $('bosses').scrollBy({ left: d * $('bosses').clientWidth * .7, behavior: calm ? 'auto' : 'smooth' }); $('prev').onclick = () => slide(-1); $('next').onclick = () => slide(1);
}
