/* Makes the version for your own computer: one HTML page with everything in it, which saves in a folder.
   node build-local.js [where to put it] */
const fs = require('fs'), path = require('path'), here = f => path.join(__dirname, f), out = process.argv[2] || here('Lakes of Legends.html');
let s = fs.readFileSync(here('index.html'), 'utf8').replace(/<script>[^<]*'file:'[^\n]*\n/, '').replace(/<script src="world\.js">/, '<script src="disk.js"></script>\n$&');
s = s.replace(/<script src="([\w-]+\.js)"><\/script>/g, (_, f) => `<script>\n${fs.readFileSync(here(f), 'utf8').replace(/<\/script/gi, '<\\/script')}\n</script>`);
if (/<script src=/.test(s)) throw new Error('a script was left out'); if (!/<meta charset/i.test(s)) s = s.replace(/<head>/i, '$&\n<meta charset="utf-8">');
fs.writeFileSync(out, s); console.log(out, Math.round(s.length / 1024) + ' KB');
