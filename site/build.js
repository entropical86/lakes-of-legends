/* Puts the website together: the pages in site/, the game itself in play/, and the mobile version in mobile/.
   node site/build.js [where to put it] */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), root = path.join(__dirname, '..'), out = path.resolve(process.argv[2] || path.join(root, 'dist'));
fs.mkdirSync(path.join(out, 'play'), { recursive: true });
for (const f of ['index.html', 'style.css', 'site.js', 'fonts', 'pic']) fs.cpSync(path.join(__dirname, f), path.join(out, f), { recursive: true });
const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), used = [...page.matchAll(/<script src="([\w-]+\.js)">/g)].map(m => m[1]);
if (!used.includes('engine.js')) throw new Error('the scripts of the game were not found'); for (const f of ['index.html', 'disk.js', ...used]) fs.copyFileSync(path.join(root, f), path.join(out, 'play', f));
/* the mobile version: its own screen from mobile/, with the same game files as the PC version */
const phone = path.join(out, 'mobile'); fs.rmSync(phone, { recursive: true, force: true }); fs.cpSync(path.join(root, 'mobile'), phone, { recursive: true });
const needs = [...fs.readFileSync(path.join(phone, 'index.html'), 'utf8').matchAll(/<script src="([\w-]+\.js)">/g)].map(m => m[1]); for (const f of [...needs, 'book.js']) if (!fs.existsSync(path.join(phone, f))) fs.copyFileSync(path.join(root, f), path.join(phone, f));
for (const [f, as] of [['atkinson-hyperlegible-mono.woff2', 'mono.woff2'], ['atkinson-hyperlegible-next.woff2', 'next.woff2']]) fs.copyFileSync(path.join(__dirname, 'fonts', f), path.join(phone, as));
/* sw.js gets the list of all files, each with its fingerprint, so that phones notice a new version */
const prints = Object.fromEntries(fs.readdirSync(phone).filter(f => f !== 'sw.js').sort().map(f => [f, crypto.createHash('sha256').update(fs.readFileSync(path.join(phone, f))).digest('hex').slice(0, 16)]));
const worker = path.join(phone, 'sw.js'), version = crypto.createHash('sha256').update(JSON.stringify(prints) + fs.readFileSync(worker)).digest('hex').slice(0, 12); fs.writeFileSync(worker, fs.readFileSync(worker, 'utf8').replace('{/*FILES*/}', JSON.stringify(prints)).replace('/*VERSION*/', version));
for (const m of fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').matchAll(/(?:src|href)="([\w-][\w./-]*\.\w+)"/g)) if (!fs.existsSync(path.join(out, m[1]))) throw new Error('the page asks for ' + m[1] + ', which is not there');
console.log(out);
