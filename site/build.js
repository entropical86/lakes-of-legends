/* Puts the website together: the pages in site/ with the game itself in play/.
   node site/build.js [where to put it] */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), out = path.resolve(process.argv[2] || path.join(root, 'dist'));
fs.mkdirSync(path.join(out, 'play'), { recursive: true });
for (const f of ['index.html', 'style.css', 'site.js', 'fonts', 'pic']) fs.cpSync(path.join(__dirname, f), path.join(out, f), { recursive: true });
const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), used = [...page.matchAll(/<script src="([\w-]+\.js)">/g)].map(m => m[1]);
if (!used.includes('engine.js')) throw new Error('the scripts of the game were not found'); for (const f of ['index.html', 'disk.js', ...used]) fs.copyFileSync(path.join(root, f), path.join(out, 'play', f));
for (const m of fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').matchAll(/(?:src|href)="([\w-][\w./-]*\.\w+)"/g)) if (!fs.existsSync(path.join(out, m[1]))) throw new Error('the page asks for ' + m[1] + ', which is not there');
console.log(out);
