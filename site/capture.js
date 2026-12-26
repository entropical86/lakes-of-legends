/* Takes the still pictures of the website from the game itself. Run it again when faces, names or the screen change.
   Needs Playwright: node site/capture.js, and then node site/build.js */
const fs = require('fs'), http = require('http'), path = require('path'), { chromium } = require('playwright'), root = path.join(__dirname, '..'), out = path.join(__dirname, 'pic'), TYPE = { '.html': 'text/html', '.js': 'text/javascript' };
const save = (f, url) => fs.writeFileSync(path.join(out, f), Buffer.from(url.split(',')[1], 'base64'));
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const web = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : path.normalize(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', TYPE[path.extname(f)] || 'text/plain'); fs.createReadStream(f).pipe(r); }).listen(0), at = `http://localhost:${web.address().port}/`;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 1920, height: 919 } }); p.on('pageerror', e => console.error(e.message));
  /* a strong character in the middle of a fight */
  await p.goto(at); await p.evaluate(() => {
    const L = LAKES, g = new L.Game(), race = Object.keys(L.RACES).find(k => /cannot die/i.test(L.RACES[k].blurb));
    const d = Object.assign(g.create('Nyx', race, 'psionicist', 'f'), { level: 1001, mastery: true, rank: 8, born: 2, room: 'firstwater:3', gold: 812345, qp: 900, might: 50, vigour: 50, met: Object.keys(LAKES_ART.faces), beads: { strength: 60, life: 60, spirit: 40 }, chaos: { held: true, rank: 100, melds: { crimson: 60, azure: 25, verdant: 25, golden: 60, umbral: 30 } }, vic: { on: true, talk: 0, bond: 1000, mem: [], grace: 100, queen: 1 }, jack: { hp: 1, down: false, pray: 0 } });
    localStorage.setItem('lakes.pictures', 'live'); localStorage.setItem('lakes.turn', '-'); localStorage.setItem('lakes.v1', JSON.stringify({ nyx: { stamp: Date.now(), data: d } }));
  });
  await p.reload(); await p.waitForFunction(() => document.getElementById('loading').hidden, null, { timeout: 120000 });
  /* the faces the website shows before the graphics card is ready */
  const stills = await p.evaluate(async () => {
    const G = LAKES_GLOW.open(document), W = LAKES_WORLD, L = LAKES; for (;;) { const q = G.preload(); if (q.done >= q.all) break; await new Promise(r => setTimeout(r, 60)); }
    const race = Object.keys(L.RACES).find(k => /cannot die/i.test(L.RACES[k].blurb)), lake = id => W.AREAS.find(a => a.id === id).mobs.map(m => m[0]);
    const names = ['Victoria', 'Jack', `you:${race}:psionicist:f`, 'you:troll:warrior:f', 'the bored sphinx', 'the heron in spectacles', 'the crowned toad', 'the door without a wall', ...lake('darkness'), ...lake('firstwater'), ...W.AREAS.map(a => a.boss[0])], o = {};
    for (const name of names) { const c = document.createElement('canvas'); if (!G.draw({ kind: 'bust', name, aim: [0, 0] }, c, 480, 480, 4, 4)) throw new Error(name); o[name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.webp'] = c.toDataURL('image/webp', .72); }
    const lakeAt = (w, h, px, type, q) => { const c = document.createElement('canvas'); G.draw({ kind: 'lake', image: LAKES_GLOW.letters(document, Math.ceil(w / px), Math.ceil(h / px)), fresh: true }, c, w, h, px, 4); return c.toDataURL(type, q); };
    o['lake.webp'] = lakeAt(1440, 840, 5, 'image/webp', .6); o['share.jpg'] = lakeAt(1200, 630, 4, 'image/jpeg', .82);
    const c = document.createElement('canvas'); G.draw({ kind: 'bust', name: 'Jack', aim: [0, 0] }, c, 128, 128, 2, 4); o['icon.png'] = c.toDataURL(); return o;
  });
  for (const f in stills) save(f, stills[f]);
  await p.click('#chars .pick'); await p.waitForTimeout(2500); await p.click('[data-c^="kill"]'); await p.waitForTimeout(2200);
  for (const s of ['mindquake', 'ultrablast', 'mind storm']) { await p.fill('#cmd', s); await p.press('#cmd', 'Enter'); await p.waitForTimeout(700); if (await p.evaluate(() => /C H A O T I C/.test(document.getElementById('log').textContent))) break; await p.waitForTimeout(1500); }
  const shot = 'data:image/png;base64,' + (await p.screenshot()).toString('base64');
  save('game.webp', await p.evaluate(async s => { const i = new Image(); i.src = s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .82); }, shot));
  await b.close(); web.close(); console.log(fs.readdirSync(out).length + ' pictures in ' + out);
})();
