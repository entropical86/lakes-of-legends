/* Makes book.js, the flipbook for computers without a (fast) graphics card: every head in seven positions, the lake and the scream.
   Run it again when faces, races, classes or the pictures in glow.js change. Needs Playwright: node test/book.js */
const fs = require('fs'), http = require('http'), path = require('path'), { chromium } = require('playwright'), root = path.join(__dirname, '..');
const { RACES, CLASSES } = require('../engine.js'), { faces } = require('../art.js'), { who } = require('../glow.js');
const names = ['Victoria', 'Jack', ...Object.keys(faces).filter(f => who(f))].filter((f, i, l) => l.indexOf(f) === i); for (const r in RACES) for (const s of ['m', 'f']) for (const c of ['', ...Object.keys(CLASSES)]) names.push(`you:${r}:${c}:${s}`);
(async () => {
  const used = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<script src="([\w-]+\.js)">/g)].map(m => m[1]).filter(f => f !== 'book.js' && f !== 'disk.js');
  const web = http.createServer((q, r) => { const f = q.url.slice(1), js = used.includes(f); r.setHeader('content-type', js ? 'text/javascript' : 'text/html'); r.end(js ? fs.readFileSync(path.join(root, f)) : '<!DOCTYPE html>' + used.map(f => `<script src="${f}"></script>`).join('')); }).listen(0);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage(); p.on('pageerror', e => console.error(e.message)); await p.goto(`http://localhost:${web.address().port}/`);
  const out = await p.evaluate(async names => {
    const X = LAKES_GLOW, G = X.open(document); for (;;) { const q = G.preload(); if (q.done >= q.all) break; await new Promise(r => setTimeout(r, 30)); }
    const cell = [96, 72], aims = [-3, -2, -1, 0, 1, 2, 3].map(a => a * .11), cols = 3, big = document.createElement('canvas'), c = document.createElement('canvas'), rows = Math.ceil(names.length / cols), W = cell[0] * aims.length * cols; big.width = W;
    const strips = [['lake', 384, 66, 8], ['lake', 256, 76, 5], ['lake', 130, 77, 5], ['scream', 320, 153, 6], ['scream', 96, 170, 6]], data = { cell, cols, aims, names, lake: [], scream: [] }; let x0 = 0; const top = rows * cell[1];
    for (const [k, w, h, n] of strips) { data[k].push([x0, top, w, h, n]); x0 += w; } if (x0 > W) throw new Error('too wide'); big.height = top + Math.max(...strips.map(s => s[2] * s[3])); const x = big.getContext('2d');
    names.forEach((name, i) => aims.forEach((a, k) => { if (!G.draw({ kind: 'bust', name, aim: [-a, 0], raw: true }, c, cell[0], cell[1], 1, 4 + k * .13)) throw new Error(name); x.drawImage(c, (i % cols * aims.length + k) * cell[0], Math.floor(i / cols) * cell[1]); }));
    for (const [k, w, h, n] of strips) { const [x1, y1] = data[k].find(s => s[2] === w); for (let i = 0; i < n; i++) { if (!G.draw({ kind: k, raw: true, fresh: true, age: .03 + .85 * i / (n - 1), image: (k === 'lake' ? X.letters : X.shout)(document, w, h) }, c, w, h, 1, 4 + i * 1.1)) throw new Error(k); x.drawImage(c, x1, y1 + i * h); } }
    data.src = big.toDataURL('image/webp', .72); return data;
  }, names);
  fs.writeFileSync(path.join(root, 'book.js'), `/* made by test/book.js: do not change it by hand */\n(typeof self !== 'undefined' ? self : this).LAKES_BOOK = ${JSON.stringify(out)};\n`); console.log(names.length + ' heads, ' + Math.round(out.src.length / 1024) + ' KB'); await b.close(); web.close();
})();
