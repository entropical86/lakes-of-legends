/* Multiplayer telnet server. Needs Node 18 or newer and nothing else.
   node server.js            listens on port 3456
   PORT=4000 node server.js  another port
   XP_RATE=2 node server.js  twice the experience
   Characters are kept in ./players, one file each, with hashed passwords. */
'use strict';
const net = require('net'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { Game, RACES, raceOf, CLASSES, validName, newName } = require('./engine.js'), SEX = { male: { blurb: 'A man.' }, female: { blurb: 'A woman.' } };
const { draw, ansi } = require('./art.js');
const PORT = +process.env.PORT || 3456, DIR = process.env.PLAYERS || path.join(__dirname, 'players'), MAX_ALL = 200, MAX_IP = 6;
fs.mkdirSync(DIR, { recursive: true, mode: 0o700 });

const ANSI = { r: 31, g: 32, y: 33, b: 34, m: 35, c: 36, w: 37, d: 90, R: 91, G: 92, Y: 93, B: 94, M: 95, C: 96, W: 97, D: 90, x: 0, 1: '1;91', 2: '1;93', 3: '1;92', 4: '1;96', 5: '1;94', 6: '1;95' };
const paint = s => s.replace(/\{([a-zA-Z1-6])/g, (a, k) => k in ANSI ? `\x1b[0;${ANSI[k]}m` : a).replace(/\r?\n/g, '\r\n');
const file = n => path.join(DIR, n.toLowerCase() + '.json');
const load = n => { try { return JSON.parse(fs.readFileSync(file(n), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } };
const store = (n, o) => { const f = file(n), t = f + '.tmp'; fs.writeFileSync(t, JSON.stringify(o), { mode: 0o600 }); fs.renameSync(t, f); };
const hash = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw, salt, 32, (e, k) => e ? no(e) : ok(k)));

const conns = new Set(), fails = new Map();
const game = new Game({ xpRate: +process.env.XP_RATE || 1, onSave(d, p) { try { store(d.name, { auth: p.auth, data: d }); } catch (e) { console.error('save failed', d.name, e.message); } } });
const clans = new Set(fs.readdirSync(DIR).filter(f => f.endsWith('.json')).map(f => { try { return (JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')).data.clan || '').toLowerCase(); } catch { return ''; } }));
game.clanTaken = n => { n = n.toLowerCase(); if (clans.has(n)) return true; return false; };
setInterval(() => { for (const p of game.players) if (p.clan) clans.add(p.clan.toLowerCase()); }, 1000);

const LOGO = ansi(draw({ t: 'logo' }, 80, 40)), BANNER = `
      {wA thousand and one levels across thirteen lakes.
      {DA tribute, written from scratch, with love for the original.{x
      {DOdd symbols above? Set your client to UTF-8, or type {Wart off{D once you are in.{x

`;
class Conn {
  constructor(sock) {
    this.s = sock; this.ip = sock.remoteAddress || ''; this.buf = ''; this.busy = false; this.lines = []; this.count = 0; this.tries = 0; this.p = null; this.iac = 0;
    sock.setTimeout(30 * 60000, () => this.end('\nYou drifted off. Goodbye.\n'));
    sock.on('data', d => this.data(d)); sock.on('error', () => {}); sock.on('close', () => { conns.delete(this); if (this.p && this.p.conn === this) game.leave(this.p); this.p = null; });
    sock.write(LOGO); this.out(BANNER); this.ask('What is your name? ', this.name);
  }
  out(s) { if (this.s.writable) { if (this.s.writableLength > 1e6) return this.s.destroy(); this.s.write(paint(s)); } }
  ask(q, f) { this.out(q); this.next = f; }
  end(s) { this.out(s); this.s.end(); }
  echo(on) { if (this.s.writable) this.s.write(Buffer.from([255, on ? 252 : 251, 1])); }
  data(d) {
    /* drop telnet negotiation bytes, even when split between packets */
    const o = []; for (const b of d) { if (this.iac === 3) { if (b === 255) this.iac = 4; } else if (this.iac === 4) this.iac = b === 240 ? 0 : 3; else if (this.iac === 2) this.iac = 0; else if (this.iac === 1) this.iac = b === 250 ? 3 : b >= 251 && b <= 254 ? 2 : 0; else if (b === 255) this.iac = 1; else if (b === 8 || b === 127) o.push(8); else if (b) o.push(b); }
    this.buf += Buffer.from(o).toString('latin1'); if (this.buf.length > 4096) return this.end('\nToo much at once.\n');
    let i; while ((i = this.buf.indexOf('\n')) >= 0) { let l = this.buf.slice(0, i).replace(/\r/g, ''); this.buf = this.buf.slice(i + 1); while (/[^\x08]\x08/.test(l)) l = l.replace(/[^\x08]\x08/, ''); this.lines.push(Buffer.from(l.replace(/\x08/g, ''), 'latin1').toString('utf8')); }
    if (this.lines.length > 60) return this.end('\nSlow down!\n'); this.pump();
  }
  async pump() {
    if (this.busy) return; this.busy = true;
    try { while (this.lines.length && this.s.writable && (!this.p || this.count < 12)) { this.count++; const l = this.lines.shift(); if (this.p) game.input(this.p, l); else await this.next.call(this, l.trim()); } }
    catch (e) { console.error(e); this.end('\nSomething broke. Your last save is safe.\n'); } finally { this.busy = false; }
  }
  name(n) {
    if (!validName(n)) return this.ask('Two to fourteen letters, please. Name? ', this.name); this.n = n[0].toUpperCase() + n.slice(1).toLowerCase(); this.rec = load(this.n); this.echo(false);
    if (this.rec) return this.ask('Password? ', this.pass); if (!newName(n)) { this.echo(true); return this.ask('\nThat is the name of a companion. Another name? ', this.name); } this.ask(`A new face! Choose a password for ${this.n} (eight characters or more): `, this.newpass);
  }
  async pass(w) {
    const f = fails.get(this.ip) || 0; if (f >= 12) return this.end('\nToo many wrong passwords. Try again in ten minutes.\n');
    const a = this.rec.auth, k = await hash(w, Buffer.from(a.salt, 'hex')); if (!crypto.timingSafeEqual(k, Buffer.from(a.key, 'hex'))) { fails.set(this.ip, f + 1); return ++this.tries >= 3 ? this.end('\nWrong password.\n') : this.ask('\nWrong. Password? ', this.pass); }
    this.echo(true); const old = game.players.find(q => q.name === this.n); if (old) { const c = old.conn; game.leave(old); if (c) { c.p = null; c.end('\nYou have signed in from somewhere else.\n'); } }
    this.rec = load(this.n); this.play(this.rec.data, this.rec.auth);
  }
  async newpass(w) { if (w.length < 8) return this.ask('\nLonger, please: ', this.newpass); const salt = crypto.randomBytes(16); this.auth = { salt: salt.toString('hex'), key: (await hash(w, salt)).toString('hex') }; this.ask('\nOnce more: ', this.again); }
  async again(w) { const k = await hash(w, Buffer.from(this.auth.salt, 'hex')); if (k.toString('hex') !== this.auth.key) return this.ask('\nThey differ. Choose a password: ', this.newpass); this.echo(true); this.menu('race', RACES, this.race); }
  menu(what, set, f) { this.ask(`\n{CChoose a ${what}{x\n` + Object.keys(set).map(k => `  {W${(k[0].toUpperCase() + k.slice(1)).padEnd(11)}{x ${set[k].blurb}`).join('\n') + '\n> ', f); }
  choice(set, a) { a = a.toLowerCase(); return a && Object.keys(set).find(k => k.startsWith(a)); }
  race(a) { this.r = this.choice(RACES, a) || raceOf(a.toLowerCase()); this.r ? this.menu('gender', SEX, this.body) : this.menu('race', RACES, this.race); }
  body(a) { this.x = this.choice(SEX, a); this.x ? this.menu('class', CLASSES, this.cls) : this.menu('gender', SEX, this.body); }
  cls(a) {
    const c = this.choice(CLASSES, a); if (!c) return this.menu('class', CLASSES, this.cls); if (load(this.n) || game.players.some(q => q.name === this.n)) return this.end('\nSomebody has just taken that name.\n');
    this.play(game.create(this.n, this.r, c, this.x === 'male' ? 'm' : 'f'), this.auth);
  }
  play(d, auth) { this.out('\n'); const p = game.enter(d, (s, k) => k === 'art' ? this.s.writable && this.s.write(ansi(draw(s, 80, 36))) : this.out(s)); p.auth = auth; p.conn = this; p.onQuit = () => { this.p = null; this.end(''); }; this.p = p; game.save(p); }
}
const server = net.createServer(s => {
  if (conns.size >= MAX_ALL || [...conns].filter(c => c.ip === s.remoteAddress).length >= MAX_IP) { s.on('error', () => {}); return s.end('The boats are full. Try again soon.\r\n'); }
  conns.add(new Conn(s));
});
setInterval(() => { try { game.tick(); } catch (e) { console.error('tick', e); } for (const c of conns) { c.count = 0; if (c.p) c.pump(); } }, 1000);
setInterval(() => fails.clear(), 600000);
const stop = () => { for (const p of [...game.players]) { game.save(p); p.conn.out('\n{RThe server is going down. You are saved.{x\n'); } process.exit(0); };
process.on('SIGINT', stop); process.on('SIGTERM', stop);
server.listen(PORT, () => console.log(`The lakes are open on port ${PORT}.`));
