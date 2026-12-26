/* Talks to a real server over a socket. node test/server.js */
const net = require('net'), { spawn } = require('child_process'), assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lakes-')), PORT = 34561, srv = spawn('node', [path.join(__dirname, '../server.js')], { env: Object.assign({}, process.env, { PORT, PLAYERS: dir }) });
const zz = ms => new Promise(r => setTimeout(r, ms)); let err = ''; srv.stderr.on('data', d => err += d);
const open = () => new Promise(r => { const s = net.connect(PORT, '127.0.0.1', () => r(c)), c = { s, t: '', send: async l => { s.write(l + '\r\n'); await zz(250); } }; s.on('data', d => c.t += d.toString('latin1')); s.on('error', () => {}); });
(async () => {
  await zz(500); const a = await open(); a.s.write(Buffer.from([255, 253, 1, 255, 250, 24, 0, 1, 255, 240]));
  for (const l of ['../evil', 'Maeve', 'short', 'correct horse', 'correct horse', 'troll', 'female', 'mage', 'say hello']) await a.send(l); assert(/Welcome to Mirrormere, Maeve/.test(a.t), a.t.slice(-300)); assert(/You say, "hello"/.test(a.t));
  const raw = fs.readFileSync(path.join(dir, 'maeve.json'), 'utf8'); assert(!raw.includes('correct horse')); 
  const b = await open(); await b.send('maeve'); await b.send('wrong password'); assert(/Wrong/.test(b.t)); await b.send('correct horse'); assert(/Welcome back/.test(b.t)); assert(/somewhere else/.test(a.t)); await b.send('who'); assert.equal((b.t.match(/Maeve  /g) || []).length, 1);
  await b.send('s'); await b.send('quit'); await zz(200); assert(b.s.destroyed || b.s.readableEnded); assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'maeve.json'))).data.room, 'mirrormere:9');
  const c = await open(); c.s.write('x'.repeat(9000)); await zz(200); const d = await open(); await d.send('Bob'); assert(/password/.test(d.t));
  assert.equal(err, ''); console.log('server passes'); srv.kill('SIGTERM'); fs.rmSync(dir, { recursive: true }); process.exit(0);
})().catch(e => { console.error(e, err); srv.kill(); process.exit(1); });
