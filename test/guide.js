/* Checks that docs/COMMANDS.md leaves nothing out.   node test/guide.js */
const fs = require('fs'), path = require('path'), { CMD, SHORT, SOCIAL, CLASSES, RACES, W, COLOURS, SLOTS } = require('../engine.js');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), guide = read('docs/COMMANDS.md'), lower = guide.toLowerCase(), missing = [];
const code = new Set([...guide.matchAll(/`([^`]+)`/g)].map(m => m[1])), starts = w => [...code].some(c => c === w || c.startsWith(w + ' ')), need = (ok, what) => { if (!ok) missing.push(what); };
for (const c in CMD) need(starts(c), 'command ' + c);
const table = guide.split('## Every short form')[1].split('\n## ')[0];
for (const s in SHORT) need(table.split('\n').some(l => l.startsWith(`| \`${SHORT[s]}\` |`) && l.includes(`\`${s}\``)), `short form ${s} = ${SHORT[s]}`);
for (const k in CLASSES) { const part = (guide.split(new RegExp(`### ${k}\\n`, 'i'))[1] || '').split('\n#')[0]; for (const [name, level] of CLASSES[k].skills) need(part.split('\n').some(l => l.startsWith(`| ${level} | `) && l.replace(/`/g, '').includes(`| ${name} |`)), `skill ${name} of the ${k}, level ${level}`); }
for (const s of [...Object.keys(SOCIAL), ...COLOURS, ...Object.keys(SLOTS)]) need(code.has(s), 'word ' + s);
for (const r in RACES) need(lower.includes(r), 'race ' + r);
for (const a of W.AREAS) need(code.has('astral ' + a.id) && guide.includes(`${a.lo} to ${a.hi} | ${a.name} |`), 'lake ' + a.name);
for (const k of read('index.html').match(/const FKEY = \{([^}]*)\}/)[1].match(/F\d+/g)) need(guide.includes(`| ${k} |`), 'key ' + k);
for (const [, to] of guide.matchAll(/\]\(#([^)]+)\)/g)) need(guide.split('\n').some(l => /^#+ /.test(l) && l.replace(/^#+ /, '').toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-') === to), 'heading for the link #' + to);
if (missing.length) { console.log('missing from docs/COMMANDS.md:\n  ' + missing.join('\n  ')); process.exit(1); }
console.log('the command guide is complete');
