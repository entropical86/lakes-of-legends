/* The screen of the mobile version. It began as a copy of the script in ../index.html and goes its own way:
   thumbs in place of keys, sheets in place of a side column, and characters kept apart from those of the PC version.
   The game itself (engine.js, world.js and the rest) is the same, site/build.js puts it next to this file. */
{
'use strict';
const L = window.LAKES, A = window.LAKES_ART, GLOW = window.LAKES_GLOW, $ = i => document.getElementById(i), all = (q, e = document) => [...e.querySelectorAll(q)];
const KEY = 'lakes.mobile.v1', SPARE = KEY + '.copy', PC = 'lakes.v1'; /* PC: the characters of the PC version in this browser. Only ever read, never written */
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), n = x => Math.round(x).toLocaleString('en-US'), cap = s => s[0].toUpperCase() + s.slice(1);
const mem = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } }, drop: k => { try { localStorage.removeItem(k); } catch {} } };
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, asApp = () => navigator.standalone === true || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches, onPC = matchMedia('(hover:hover) and (pointer:fine)').matches && innerWidth > 700;
let me = null, game = null;

/* ---------- pictures ---------- */
const INK = Uint32Array.from(A.PAL, c => (255 << 24 | parseInt(c.slice(5, 7), 16) << 16 | parseInt(c.slice(3, 5), 16) << 8 | parseInt(c.slice(1, 3), 16)) >>> 0); /* the 16 colours, a whole dot at a time */
/* a picture onto its canvas; open: leave the empty dots see-through, instead of black */
function lay(p, c, open) { if (c.width !== p.w || c.height !== p.h) { c.width = p.w; c.height = p.h; } const x = c.getContext('2d'), d = x.createImageData(p.w, p.h), q = new Uint32Array(d.data.buffer), px = p.px; for (let i = 0; i < px.length; i++) { const v = px[i]; if (v >= 0) q[i] = INK[v]; else if (!open) q[i] = INK[0]; } x.putImageData(d, 0, 0); return c; }
const paint = (o, c, w, h) => lay(A.draw(o, w, h), c);
const canvas = () => document.createElement('canvas'), ACC = { mirrormere: '#ffff55', reedmarsh: '#55ff55', willowwood: '#55ff55', chapel: '#55ffff', mistmere: '#d0d0d0', tarn: '#8f9bff', glass: '#55ffff', lyrennis: '#55ffff', embers: '#ff7a55', blackwater: '#c8a060', frostmere: '#8fdcff', starlake: '#ff7bff', darkness: '#b06bff', firstwater: '#ffff55' };
const calm = matchMedia('(prefers-reduced-motion:reduce)'), lively = new Set(), mouse = { x: innerWidth / 2, y: innerHeight / 3 };
addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
/* The flipbook for phones without a fast graphics chip is large, so it comes after the page. It also checks if the chip draws faces well */
let S = { draw: () => false, has: () => false, off: () => -1, ready: () => false };
{ const s = make('script'); s.src = 'book.js'; s.async = true; s.onload = () => { S = GLOW.flip(document, window.LAKES_BOOK); }; const get = () => document.head.append(s); document.readyState === 'complete' ? get() : addEventListener('load', get); }
/* The graphics chip. A phone takes it away from pages in the background, which is no fault: then it is simply asked again.
   Only when it stops again and again, or is slow, the flipbook takes over. */
const G = (() => {
  const want = mem.get('lakes.pictures'); let g = null, falls = [], timed = false, off = want === 'book', warm = false;
  const open = () => { try { g = GLOW.open(document); } catch { g = null; } if (g && want !== 'live' && GLOW.OLD.test(g.card)) { g.close(); g = null; } if (!g) off = true; warm = false; };
  if (!off) open();
  const stop = () => { off = true; if (g) g.close(); g = null; };
  const up = () => { if (off) return false; if (g && g.isLost()) g = null; if (!g) { if (document.hidden) return false; const now = Date.now(); falls = falls.filter(t => now - t < 120000); falls.push(now); if (falls.length > 4) { off = true; return false; } open(); } return !!g; };
  const quick = () => { if (!timed && want !== 'live') { const ms = g.speed(); if (ms) { timed = true; if (ms > 12) { stop(); return false; } } } return true; };
  const preload = () => { if (!up()) return null; const p = g.preload(); if (p.done >= p.all) warm = true; return quick() ? p : null; };
  return { up, stop, preload, done: () => off, warm: () => { if (!warm && up()) preload(); }, draw: (...a) => up() && quick() && g.draw(...a), why: () => g ? g.why() : '' };
})();
function glow(c, o, fps = 20) { c.glow = Object.assign(o, { fps, at: 0, done: '' }); lively.add(c); return c; }
/* a picture from art.js: heads we have sculpted become 3D, all others come alive in their own way */
function show(o, c, w, h, fps) {
  if (o.t === 'face' && GLOW.who(o.name)) { if (S.ready() && !S.has({ kind: 'bust', name: o.name })) paint(o, c, w, h); else if (!c.glow) { c.width = 160; c.height = 120; } return glow(c, { kind: 'bust', name: o.name, aim: [0, 0], look: true }); }
  const image = paint(o, c.glow?.image || canvas(), w, h); if (!c.glow) { c.width = image.width; c.height = image.height; c.getContext('2d').drawImage(image, 0, 0); } if (c.glow?.image) { c.glow.stale = true; c.glow.done = ''; return c; } return glow(c, { kind: 'pic', image, live: o.t === 'face', stale: true }, fps);
}
let slow = 1, beat = 0, pace = 16, loading = false;
function shine(now) {
  requestAnimationFrame(shine); if (document.hidden) { beat = 0; return; } if (beat) pace += (Math.min(400, now - beat) - pace) * .05; beat = now; slow = Math.min(5, Math.max(1, pace / 30)); /* a slow computer gets fewer pictures a second */
  if (loading) return; G.warm();
  const due = []; for (const c of lively) { if (!c.isConnected) { lively.delete(c); continue; } const g = c.glow; if (now - g.at >= 1000 * slow / (G.up() ? g.fps : Math.min(15, g.fps)) - 4) due.push(c); }
  due.sort((a, b) => a.glow.at - b.glow.at); const t0 = performance.now(), dpr = Math.min(2, devicePixelRatio || 1);
  for (const c of due) {
    if (performance.now() - t0 > 9) break; const g = c.glow, b = c.getBoundingClientRect(); if (!b.width || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) { g.at = now; continue; }
    const W = Math.round(c.clientWidth * dpr), H = Math.round(c.clientHeight * dpr), px = Math.max(1, Math.round((g.px || (W / dpr > 1100 ? 5 : W / dpr > 560 ? 4 : W / dpr > 190 ? 3 : 2)) * dpr)), key = [W, H, px, g.name, g.kind].join(); if (calm.matches && g.done === key) { g.at = now; continue; }
    if (g.look && !calm.matches) { const k = .18, x = Math.max(-1, Math.min(1, (mouse.x - b.left - b.width / 2) / 700)), y = Math.max(-1, Math.min(1, (mouse.y - b.top - b.height / 2) / 600)); g.aim[0] += (-x * .36 - g.aim[0]) * k; g.aim[1] += (y * .2 - g.aim[1]) * k; }
    if (g.kind === 'lake' && g.of !== key) { g.of = key; g.image = GLOW.letters(document, Math.ceil(W / px), Math.ceil(H / px)); } if (g.step && !calm.matches) g.step(g, now);
    g.fresh = g.stale; if (G.draw(g, c, W, H, px, calm.matches ? 4 : now / 1000 % 3600)) { g.stale = false; g.at = now; g.done = key; c.classList.add('glow'); continue; }
    /* a picture that stands still is drawn once, and again when something changes */
    if (g.kind === 'pic' && g.still === key && !g.stale && !(g.hurt && g.hurt[0] > 0) && !g.gone && !g.struck) { g.at = now; continue; }
    if (S.draw(g, c, W, H, px, calm.matches ? 4 : now / 1000 % 3600)) { g.stale = false; g.at = now; g.done = key; g.still = key; g.struck = !!(g.hurt && g.hurt[0] > 0 || g.gone); c.classList.add('glow'); } else g.at = now - 1000 / g.fps + 120;
  }
}
requestAnimationFrame(shine);
function cover() { if ($('cover').firstChild) return; const c = canvas(); c.width = 96; c.height = 56; $('cover').replaceChildren(glow(c, { kind: 'lake' }, 20)); }
const tint = v => document.documentElement.style.setProperty('--acc', ACC[v.limbo ? 'darkness' : v.areaId]);
/* gets the pictures ready behind a bar. It never keeps you out */
{
  const t0 = performance.now(); let last = -1, moved = t0, shut = false, judged = false; const close = () => { shut = true; loading = false; $('loading').hidden = true; }; loading = true; $('loading').hidden = false; $('skip').onclick = close;
  const go = () => {
    const now = performance.now(), p = G.preload(); if (now - t0 > 3000) $('skip').hidden = false;
    if (!p) { if (S.ready() || now - t0 > 12000) return close(); return setTimeout(go, 120); }
    if (p.done !== last) { last = p.done; moved = now; } const pct = Math.round(100 * p.done / p.all); $('track').firstChild.style.width = pct + '%'; $('track').setAttribute('aria-valuenow', pct); $('loadnote').textContent = `Preparing the pictures: ${p.done} of ${p.all}`;
    if (!shut && (p.done >= p.all || now - moved > 15000)) close(); if (p.done < p.all) setTimeout(go, shut ? 250 : 30);
  }; go();
  const judge = () => { if (judged || G.done()) return; const off = S.off(G); if (off < 0) return setTimeout(judge, 700); judged = true; if (off > 1.5) G.stop(); }; judge();
}
cover();

/* ---------- characters: in this browser only, under a name of their own ---------- */
const read = k => { try { const o = JSON.parse(mem.get(k)); return o && typeof o === 'object' ? o : null; } catch { return null; } };
let store = read(KEY); if (store) mem.set(SPARE, JSON.stringify(store)); else store = read(SPARE) || {}; /* a copy from the last visit, for when a save went wrong */
/* another tab may have saved too: whatever is newer there stays */
function keep() { const there = read(KEY) || {}; for (const k in there) if (there[k] && (!store[k] || (there[k].stamp || 0) > (store[k].stamp || 0)) && !(me && me.name.toLowerCase() === k)) store[k] = there[k]; const ok = mem.set(KEY, JSON.stringify(store)); $('nosave').hidden = ok; return ok; }
const put = d => { store[d.name.toLowerCase()] = { stamp: Date.now(), data: d }; keep(); };
const sound = d => { try { L.renew(d); } catch { return false; } return !!d && typeof d.name === 'string' && L.validName(d.name) && Object.hasOwn(L.RACES, d.race) && Object.hasOwn(L.CLASSES, d.cls) && d.level >= 1; };
const people = o => Object.keys(o || {}).filter(k => o[k]?.data && sound(o[k].data)).sort((a, b) => (o[b].stamp || 0) - (o[a].stamp || 0));
/* takes characters in. Two with one name: nobody is lost, the one with the highest level keeps the name */
function welcome(o) {
  const got = [], same = [], both = [];
  for (const e of Object.values(o || {})) {
    const d = e?.data; if (!sound(d)) continue; const k = d.name.toLowerCase(), had = store[k]?.data, at = Math.max(Date.now(), (store[k]?.stamp || 0) + 1); if (had && JSON.stringify(had) === JSON.stringify(d)) { same.push(d.name); continue; } let keeps = d;
    if (had) { const lower = had.level > d.level ? d : had; keeps = lower === d ? had : d; let q = ''; for (let i = 0; !q || !L.validName(q) || store[q.toLowerCase()]?.data; i++) q = d.name.slice(0, 11 - (i ? 1 : 0)) + 'Old' + (i ? String.fromCharCode(96 + i) : ''); store[q.toLowerCase()] = { stamp: at, data: Object.assign({}, lower, { name: q }) }; both.push(`${d.name} (level ${keeps.level}) and ${q} (level ${lower.level})`); }
    store[k] = { stamp: at, data: keeps }; got.push(d.name);
  }
  keep(); chars(); return got.length ? `${got.join(', ')} arrived.${both.length ? ` The name was taken, so both are kept: ${both.join('; ')}.` : ''}` : same.length ? `${same.join(', ')}: already here, exactly the same.` : 'There is no character in that.';
}

/* ---------- a character in a scan code ---------- */
/* A code holds little, so rooms seen and creatures met become numbers in a list, and only the last words with Victoria travel along.
   Both sides must have the same lists: mark says so. */
const LISTS = { seen: Object.keys(window.LAKES_WORLD.rooms), met: Object.keys(A.faces) }, SIGNS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$*+-:';
const mark = (() => { let h = 7; for (const c of LISTS.seen.join() + LISTS.met.join()) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return h.toString(36); })();
const through = async (bytes, s) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(s)).arrayBuffer());
async function pack(d) {
  const o = JSON.parse(JSON.stringify(d)); o.is = mark; for (const k in LISTS) o[k] = (o[k] || []).map(x => { const i = LISTS[k].indexOf(x); return i < 0 ? x : i; }).sort(); if (o.vic?.mem) o.vic.mem = o.vic.mem.slice(-6);
  const b = await through(new TextEncoder().encode(JSON.stringify(o)), new CompressionStream('deflate')); let s = '';
  for (let i = 0; i < b.length; i += 2) { const two = i + 1 < b.length; let x = two ? b[i] * 256 + b[i + 1] : b[i]; for (let j = two ? 3 : 2; j; j--) { s += SIGNS[x % 41]; x = Math.floor(x / 41); } } return s;
}
async function unpack(s) {
  const b = []; for (let i = 0; i < s.length; i += 3) { const t = [...s.slice(i, i + 3)].map(c => SIGNS.indexOf(c)); if (t.includes(-1)) throw new Error('signs'); const x = t.reduceRight((a, c) => a * 41 + c, 0); if (t.length === 3) b.push(x >> 8, x & 255); else b.push(x); }
  const o = JSON.parse(new TextDecoder().decode(await through(new Uint8Array(b), new DecompressionStream('deflate')))); if (o.is !== mark) throw new Error('lists'); delete o.is;
  for (const k in LISTS) o[k] = o[k].map(x => typeof x === 'number' ? LISTS[k][x] : x).filter(x => typeof x === 'string'); return o;
}
const here = location.href.split('#')[0].replace(/index\.html$/, '');
/* on a computer: shows the characters of the PC version as codes to scan with a phone */
async function codes() {
  const o = Object.assign({}, read(KEY), read(PC)), l = people(o), box = $('codes'); $('topc').hidden = false; $('qwho').replaceChildren();
  const draw = (rows, text) => { const N = rows.length, s = Math.max(3, Math.floor(620 / (N + 8))), c = $('qr'); c.width = c.height = (N + 8) * s; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.width); x.fillStyle = '#000'; rows.forEach((r, j) => r.forEach((on, i) => { if (on) x.fillRect((i + 4) * s, (j + 4) * s, s, s); })); $('qtext').textContent = text; };
  const pick = async k => { for (const b of $('qwho').children) b.setAttribute('aria-pressed', b.dataset.k === k); const plain = () => draw(window.LAKES_QR(here), 'Scan this with the camera of your phone to open the mobile version.'); if (!k) return plain();
    try { const rows = window.LAKES_QR(here + '#c=', await pack(o[k].data)); if (!rows) throw new Error('large'); draw(rows, `Scan this with the camera of your phone. ${o[k].data.name} comes along, as they are now. They stay here on the PC too.`); } catch { plain(); $('qtext').textContent = `${o[k].data.name} carries too much for a scan code. Scan this to open the game, and use the text below for ${o[k].data.name}.`; } };
  for (const k of l) { const b = make('button', '', `${o[k].data.name}, level ${o[k].data.level}`); b.dataset.k = k; b.onclick = () => pick(k); $('qwho').append(b); } const b = make('button', '', 'Only the game'); b.dataset.k = ''; b.onclick = () => pick(''); $('qwho').append(b); box.hidden = false; await pick(l[0] || '');
}
/* on the phone: somebody arrives in the address */
async function arrival() {
  const c = location.hash.match(/^#c=(.+)$/); if (!c) return; history.replaceState(null, '', location.pathname + location.search); $('arrive').hidden = false; const say = s => { $('atext').textContent = s; };
  let d; try { d = await unpack(decodeURIComponent(c[1])); if (!sound(d)) throw 0; } catch (e) { $('ayes').hidden = true; return say(e?.message === 'lists' ? 'The PC and this phone have different versions of the game. Refresh the page on both, and scan again.' : 'The code did not come through whole. Scan it once more.'); }
  $('ayes').hidden = false; say(`${d.name}, level ${d.level} ${L.breed(d)} ${L.calling(d)}, wants to come in.`);
  $('ayes').onclick = () => { $('ayes').hidden = true; say(welcome({ x: { data: d } }) + (iphone && !asApp() ? ' If you want the icon on your home screen: that keeps its own characters. Press Copy below, open the icon, and press Paste there.' : '')); };
}

/* ---------- start screen ---------- */
let race = 'human', cls = 'warrior', sex = 'm', sure = '';
const face = (c, name, area) => show({ t: 'face', name, area }, c), faceOf = d => `you:${d.race}:${d.cls}${d.sex ? ':' + d.sex : ''}`;
function picks(el, set, get, choose, who, note) {
  const draw = () => { const at = el.scrollLeft; el.innerHTML = Object.keys(set).map(k => `<button class="pick" data-k="${k}" aria-pressed="${k === get()}"><canvas></canvas><b>${cap(k)}</b></button>`).join(''); for (const b of el.children) face(b.firstChild, who(b.dataset.k), el.id === 'races' ? 'mirrormere' : 'starlake'); el.scrollLeft = at; note.textContent = set[get()].blurb; };
  draw(); el.onclick = e => { const b = e.target.closest('button'); if (b) { choose(b.dataset.k); draw(); } }; return draw;
}
const again = picks($('classes'), L.CLASSES, () => cls, k => cls = k, k => `you:${race}:${k}:${sex}`, $('cnote2')), kin = picks($('races'), L.RACES, () => race, k => { race = k; again(); }, k => `you:${k}::${sex}`, $('rnote'));
$('sexes').onclick = e => { const b = e.target.closest('button'); if (!b) return; sex = b.dataset.s; for (const x of $('sexes').children) x.setAttribute('aria-pressed', x === b); kin(); again(); };
const card = (k, d, extra) => `<div class="char"><button class="pick" data-k="${esc(k)}"><canvas></canvas><span><b>${esc(d.name)}</b><span>Level ${+d.level} ${esc(L.breed(d))} ${esc(L.calling(d))}</span></span></button>${extra}</div>`;
function chars() {
  const l = people(store); $('saved').hidden = !l.length; $('newone').open = !l.length || $('newone').open; $('chars').innerHTML = l.map(k => card(k, store[k].data, `<button data-x="${esc(k)}" aria-label="Delete ${esc(store[k].data.name)}">${sure === k ? 'Sure?' : 'Delete'}</button>`)).join('');
  for (const c of all('canvas', $('chars'))) face(c, faceOf(store[c.parentNode.dataset.k].data), 'embers');
  /* characters of the PC version in this same browser can be copied, the originals stay as they are */
  const o = read(PC), f = onPC ? [] : people(o).filter(k => !store[k]?.data); $('frompc').hidden = !f.length; $('pcchars').innerHTML = f.map(k => card(k, o[k].data, '')).join(''); for (const c of all('canvas', $('pcchars'))) face(c, faceOf(o[c.parentNode.dataset.k].data), 'embers');
  $('pcchars').onclick = e => { const b = e.target.closest('button'); if (b) { $('cnote').textContent = welcome({ x: o[b.dataset.k] }); } };
}
$('chars').onclick = e => { const b = e.target.closest('button'); if (!b) return; const x = b.dataset.x; if (x) { if (sure === x) { store[x] = { stamp: Date.now(), data: null }; keep(); sure = ''; } else sure = x; return chars(); } const k = b.dataset.k; if (!me && store[k].data) play(store[k].data); };
$('begin').onclick = () => { const s = $('name').value.trim(), warn = t => { $('warn').textContent = t; $('name').scrollIntoView({ block: 'center' }); }; if (!L.newName(s)) return warn('Your name needs 2 to 14 letters, with no spaces. (Victoria, Jack and Death are taken.)'); if (me) return; if (store[s.toLowerCase()]?.data) return warn('You already have a character with that name.'); $('name').value = ''; play(game.create(s, race, cls, sex)); };
$('name').onkeydown = e => { if (e.key === 'Enter') $('name').blur(); };
$('cout').onclick = async () => {
  const o = {}; for (const k of people(store)) o[k] = store[k]; const t = $('ctext'); if (!Object.keys(o).length) { $('cnote').textContent = 'There is no character here yet.'; return; }
  t.value = JSON.stringify({ game: 'Lakes of Legends', characters: o }); let ok = false; try { await navigator.clipboard.writeText(t.value); ok = true; } catch { t.focus(); t.select(); try { ok = document.execCommand('copy'); } catch {} } $('cnote').textContent = ok ? 'Copied. Paste it in a message to yourself, or in the game on your home screen.' : 'Hold the text, choose Select all, and then Copy.';
};
$('cpaste').onclick = async () => { try { const s = await navigator.clipboard.readText(); if (s.trim()) $('ctext').value = s; } catch {} if ($('ctext').value.trim()) $('cin').click(); else $('cnote').textContent = 'Hold your finger on the box, choose Paste, and press Load.'; };
$('cin').onclick = () => { let o; try { o = JSON.parse($('ctext').value.trim()).characters; } catch {} if (!o || typeof o !== 'object') { $('cnote').textContent = 'That is not a complete character text. Copy all of it again.'; return; } $('cnote').textContent = welcome(o); $('ctext').value = ''; scrollTo(0, 0); };

/* ---------- the icon on the home screen ---------- */
let offer = null; const inviting = () => { const can = !asApp() && !onPC && (offer || iphone); $('install').hidden = $('m-install').hidden = !can; $('itext').textContent = iphone ? 'Press the Share button of Safari, and then Add to Home Screen. The icon opens the game full screen. It keeps its own characters, so bring yours over with Copy and Paste below.' : 'Puts an icon on your home screen, and opens the game full screen.'; $('iyes').hidden = iphone; };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; inviting(); }); addEventListener('appinstalled', () => { offer = null; inviting(); }); $('iyes').onclick = $('m-install').onclick = async () => { if (!offer) { if (iphone) print('{Y' + $('itext').textContent + '{x'); return close2(); } const o = offer; offer = null; await o.prompt(); inviting(); }; inviting();

/* ---------- the text ---------- */
const COL = { r: '#e58080', g: '#7fc08a', y: '#d3a56c', b: '#8fa8e8', m: '#cf9ad6', c: '#74bfc6', w: '#d3d8e0', d: '#949db3', D: '#949db3', R: '#f09090', G: '#9ad9a0', Y: '#ecd98a', B: '#9dc3f2', M: '#e3a8e6', C: '#8fdde2', W: '#f2f4f8', 1: '#ff5a4d', 2: '#ffc93c', 3: '#5fe36b', 4: '#4fe3ea', 5: '#7d9bff', 6: '#ff74ea' };
const log = $('log'); let stick = true; log.addEventListener('scroll', () => { stick = log.scrollHeight - log.scrollTop - log.clientHeight < 60; $('down').hidden = stick; }, { passive: true }); /* stay at the newest line, unless you scrolled up */
const bottom = () => { log.scrollTop = log.scrollHeight; }; $('down').onclick = () => { stick = true; bottom(); };
new ResizeObserver(() => { if (stick) bottom(); }).observe(log);
game = new L.Game({ onSave: put });
function coloured(s) {
  const d = document.createElement('div'); let c = '', hot = false;
  s.replace(/\n$/, '').split(/(\{[a-zA-Z1-6])/).forEach(t => { if (/^\{[a-zA-Z1-6]$/.test(t)) { c = COL[t[1]] || ''; hot = /[1-6]/.test(t[1]); return; } if (t) { const l = /^(help|astral) [a-z]/.test(t), e = document.createElement(l ? 'button' : 'span'); if (l) { e.className = 'link'; e.type = 'button'; t[0] === 'h' ? e.dataset.h = t.trim().slice(5) : e.dataset.c = t.trim(); } else if (c) e.style.color = c; if (hot) e.style.fontWeight = 600; e.textContent = t; d.append(e); } }); return d; }
function print(s) {
  const end = log.scrollHeight - log.scrollTop - log.clientHeight < 60, d = coloured(s);
  if (!d.childNodes.length) d.textContent = '\u00a0'; log.append(d); while (log.childNodes.length > 500) log.firstChild.remove(); if (end) log.scrollTop = log.scrollHeight;
}
function print(s) { const d = coloured(s); if (!d.childNodes.length) d.textContent = '\u00a0'; log.append(d); while (log.childNodes.length > 320) log.firstChild.remove(); if (stick) bottom(); }
const SAY = { face: o => 'Portrait of ' + o.name, death: () => 'A skull: you were slain', banner: o => [o.sub, o.s].join(' '), scream: () => 'Banshee Scream', weapon: o => `Your weapon, the ${o.name}`, scene: () => 'The lake' };
function picture(o) {
  if (o.t === 'scene' || o.t === 'prayer') return; if (o.t === 'scream') { buzz(300); return scream(); } if (o.t === 'gear') return wardrobe(o); if (o.t === 'finish' || o.t === 'faint') { if (o.t === 'faint') buzz([120, 60, 120]); return boom(o); }
  const c = show(o, canvas()); c.className = o.t; c.style.aspectRatio = o.t === 'face' ? '4 / 3' : c.width + ' / ' + c.height; c.setAttribute('role', 'img'); c.setAttribute('aria-label', SAY[o.t](o)); log.append(c); if (stick) bottom();
}
/* Jack's finishing moves fly over the text, and his fainting stops the clock. Both are a few hundred dots wide, so any computer can draw them. */
let bang = null;
function boom(o) {
  if (!me || me.opt.art === false) return; const alarm = o.t === 'faint', now = performance.now(); if (bang && bang.o.t === 'faint' && !alarm && now - bang.t0 < 3600) return;
  const c = $('boom'), r = log.getBoundingClientRect(), w = alarm ? 220 : 270, px = Math.min(2, (r.width - 10) / w), h = Math.round(w * (alarm ? .5 : .375)), going = !!bang;
  c.className = alarm ? 'alarm' : ''; c.style.cssText = `width:${w * px}px;height:${h * px}px;left:${Math.round(r.left + (r.width - w * px) / 2)}px;top:${Math.round(r.top + Math.max(4, (r.height - h * px) * (alarm ? .4 : .12)))}px`;
  bang = { o, w, h, t0: now, long: alarm ? 4200 : o.boss ? 2600 : 1500, at: 0 }; c.hidden = false; if (!going) requestAnimationFrame(bangFrame);
}
function bangFrame(now) {
  const c = $('boom'), b = bang; if (!b || !me || now - b.t0 > b.long) { c.hidden = true; bang = null; return; } requestAnimationFrame(bangFrame); if (now - b.at < 45 * slow || calm.matches && b.at) return; b.at = now;
  const alarm = b.o.t === 'faint', t = Math.max(0, now - b.t0), p = A.draw(Object.assign({}, b.o, { f: calm.matches ? .55 : alarm ? t / 1000 : Math.min(1, t / b.long) }), b.w, b.h); lay(p, c, true);
  c.style.transform = alarm && !calm.matches ? t < 260 ? `scale(${2.2 - t / 217})` : t < 800 ? `translate(${Math.sin(t / 18) * 9}px,${Math.cos(t / 23) * 5}px)` : '' : ''; c.style.opacity = b.long - t < 250 ? (b.long - t) / 250 : 1;
}
/* Banshee Scream: for three seconds it is everywhere */
let wail = 0;
function scream() {
  if (me && me.opt && me.opt.art === false) return; const c = $('scream'), t0 = wail = performance.now(), LONG = 3300; c.hidden = false; c.glow = null; const still = calm.matches; if (still) { lively.delete(c); if (!S.draw({ kind: 'scream', age: .4 }, c, 700, 336, 3, 4)) paint({ t: 'scream' }, c); c.style.cssText = 'inset:auto 0 auto 50%;top:20%;width:min(700px,90vw);height:auto;transform:translateX(-50%)'; setTimeout(() => { if (wail === t0) c.hidden = true; }, 2200); return; }
  c.style.cssText = ''; c.width = c.height = 1; const px = innerWidth > 1100 ? 6 : 4, d = Math.min(2, devicePixelRatio || 1); glow(c, { kind: 'scream', px, age: 0, image: GLOW.shout(document, Math.ceil(innerWidth * d / Math.round(px * d)), Math.ceil(innerHeight * d / Math.round(px * d))) }, 24); let first = 0;
  c.glow.step = (g, now) => { if (!first && c.classList.contains('glow')) first = now; g.age = first ? Math.min(1, (now - first) / LONG) : .02; c.style.opacity = first ? Math.min(.94, Math.min(now - first, LONG - (now - first)) / 260) : 0; c.style.transform = first && !G.up() ? `scale(${1.06 + .05 * Math.sin((now - first) / 70)})` : ''; if (g.age >= 1 || now - t0 > 6000) { c.hidden = true; lively.delete(c); } }; c.classList.remove('glow');
}

/* ---------- praying for Jack, and the minute in which an Unliving thinks ---------- */
/* the prayer for Jack, a minute of candlelight; and the minute in which an Unliving thinks about why they exist */
let vigil = null, own = '';
function kneel(v) {
  const mind = v.limbo?.s === 'mind', j = mind || vigil?.mind ? { praying: mind, down: !!v.limbo, pray: v.limbo?.n || 0 } : v.jack; if (vigil?.mind && vigil.rise && !mind) return show2(v); if (j.praying && j.down) { if (!vigil || vigil.mind !== mind) { vigil = { t0: performance.now(), rise: 0, mind }; requestAnimationFrame(vigilFrame); } if (vigil.pray !== j.pray) { vigil.pray = j.pray; vigil.at = performance.now(); } }
  else if (vigil && !vigil.rise) { if (j.down) vigil = null; else vigil.rise = performance.now(); }
  show2(v, j);
}
function show2(v, j) {
  const show = !!vigil && v.art && (!v.ask || vigil.mind); if ($('prayer').hidden === show) { $('prayer').hidden = !show; log.style.paddingTop = show ? $('prayer').offsetHeight + 10 + 'px' : ''; log.scrollTop = log.scrollHeight; } if (show) { $('prayer').querySelector('p').textContent = vigil.mind ? vigil.rise ? 'You are redeemed. You rise.' : `Why do you exist? ${LAKES.UNDEAD.MIND - j.pray} seconds to think. Type a thought if one comes.` : vigil.rise ? 'Jack is awake!' : `Praying for Jack, ${L.PRAYER - j.pray} seconds`; $('prayer').querySelector('button').hidden = !!vigil.rise || vigil.mind; }
}
function vigilFrame(now) {
  if (!vigil || !me) return; const el = $('prayer'), up = vigil.rise ? (now - vigil.rise) / 1000 : 0; if (up > 6) { vigil = null; el.hidden = true; log.style.paddingTop = ''; log.scrollTop = log.scrollHeight; return; }
  if (!el.hidden && now - (vigil.last || 0) > (calm.matches ? 950 : 75)) { vigil.last = now; const px = el.clientWidth > 700 ? 4 : 2, p = vigil.rise ? 1 : Math.min(1, (vigil.pray + Math.min(1, (now - vigil.at) / 1000)) / (vigil.mind ? L.UNDEAD.MIND : L.PRAYER)), c = el.querySelector('canvas'), ri = vigil.rise ? calm.matches ? 1 : Math.min(1, .01 + up / 3.4) : 0;
    if (vigil.mind && G.up()) { if (c.glow?.kind !== 'mind') { paint({ t: 'prayer', mind: true, p }, c, 160, 90); c.glow = null; glow(c, { kind: 'mind' }, 24); } c.glow.pr = p; c.glow.ri = calm.matches ? 0 : ri; if (calm.matches) c.glow.done = ''; return requestAnimationFrame(vigilFrame); } if (c.glow?.kind === 'mind') c.glow = null;
    show({ t: 'prayer', mind: vigil.mind, p, f: calm.matches ? 0 : (now - vigil.t0) / 1000, rise: vigil.rise ? calm.matches ? 1 : Math.min(1, .01 + up / 2.4) : 0, vic: me.vic.on }, c, Math.ceil(el.clientWidth / px), Math.ceil(el.clientHeight / px)); }
  requestAnimationFrame(vigilFrame);
}
$('prayer').querySelector('button').onclick = () => send('stand');

/* ---------- what you wear ---------- */
const STARS = ['common', '\u2605 fine', '\u2605\u2605 rare', '\u2605\u2605\u2605 epic']; let closet = null;
function wardrobe(o) {
  const el = make('div'), live = [], head = make('div', 'mirror'), f1 = canvas(), arm = canvas(), nums = make('dl'); f1.className = 'face'; arm.className = 'arm'; face(f1, o.face, o.area); show(o.arm, arm, 160, 64);
  for (const [k, v, c] of [['Protection', o.ward + '%', 'C'], ['Dodge', o.dodge + '%', 'G'], ['Critical', o.crit + '%', 'Y'], ['Health', n(o.hp), 'R'], ['Mana', n(o.mana), 'B']]) { const w = make('div', 'k' + c); w.append(make('dt', '', k), make('dd', '', v)); nums.append(w); }
  const name = coloured(o.name), an = coloured(o.armName); name.className = 'name'; an.className = 'weapon'; const side = make('div'); side.append(name, make('div', 'who', o.who), arm, an, make('div', 'who', o.rank ? `rank ${o.rank}` : 'asleep')); head.append(f1, side, nums); if (o.sum.length) head.append(make('div', 'sum', o.sum.join(', '))); el.append(head);
  if (o.own) { const f = make('div', 'keys'), b = (t, c, go) => { const x = make('button', go ? 'go' : '', t); x.dataset.c = c; f.append(x); }; if (o.better) b('Wear the best', 'wear all', true); if (o.trader) b('Victoria\'s shop', 'shop', !o.better && !!o.old); if (o.meld) b('Meld', 'meld'); if (f.firstChild) el.append(f); el.append(coloured(game.gearTip(o).replace(/: \{W.*/, '.{x'))); }
  const rack = make('div', 'rack'); for (const s of window.LAKES_GEAR.ORDER) {
    const it = o.eq[s], d = make('div', `piece r${it ? it.r : 'x'}`), c = canvas(), t = make('div'), order = { t: 'piece', s, n: it?.n, r: it?.r || 0 }; c.setAttribute('aria-hidden', 'true'); paint(order, c, 44, 44); if (it?.r) live.push([order, c]);
    t.append(make('small', '', it ? `${s} \u00b7 ${STARS[it.r]}` : s), make('b', '', it ? it.n.replace(/^an? /, '') : 'nothing at all')); if (it) { t.append(make('span', it.fit < .9 ? 'fit worn' : 'fit', `level ${n(it.l)}${it.fit < .6 ? ', outgrown' : it.fit < .9 ? ', getting old' : ''}`)); if (it.plus.length) t.append(make('em', '', it.plus.join(', '))); } d.append(c, t); rack.append(d);
  } el.append(rack);
  $('s-gear').replaceChildren(el); closet = { live, t0: performance.now() }; sheet('gear', o.own ? 'What you wear' : L.plain(o.name));
}
setInterval(() => { if (shown !== 'gear' || !closet?.live.length || document.hidden || calm.matches || slow > 2.5) return; const f = (performance.now() - closet.t0) / 1000; for (const [o, c] of closet.live) { const r = c.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) paint(Object.assign(o, { f }), c, 44, 44); } }, 200);

/* ---------- sheets: everything that is one tap away ---------- */
let shown = '';
const TITLE = { you: 'You', vic: 'Victoria', jack: 'Jack', travel: 'Travel', menu: 'Menu', help: 'Help', keys: 'Your shortcuts' };
function sheet(k, title) {
  if (k === 'travel') { spot = ''; places(); } if (k === 'keys') keys(); shown = k; for (const s of $('sheets').children) s.hidden = s.id !== 's-' + k; $('stitle').textContent = title || TITLE[k]; $('hback').hidden = k !== 'help';
  if (!$('sheet').open) $('sheet').showModal(); $('sheets').scrollTop = 0; draw();
}
const close2 = () => { if ($('sheet').open) $('sheet').close(); };
$('sheet').addEventListener('close', () => { shown = ''; if (me) draw(); }); $('sclose').onclick = close2; $('sheet').onclick = e => { if (e.target === $('sheet')) close2(); };
/* a button in a sheet: data-c is a command, data-o an order for Victoria or Jack, data-s another sheet, data-h a help page */
const STAY = ['wear all'];
$('sheets').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const { c, o, s, h } = b.dataset;
  if (h !== undefined) return openHelp(h); if (s) return sheet(s); if (c && STAY.includes(c)) { send(c); return send('equipment', false); } if (c) { if (c !== 'equipment') close2(); return send(c); } if (o) { close2(); order(o); }
});
function order(o) {
  if (o === 'jack' && me.jack.down) return send('pray'); if (o === 'talk' || o === 'jack') return type(o === 'jack' ? 'jack' : 'victoria'); if (o === 'advice') return send('victoria what now?', false); game.vicOrder(me, o); draw();
}
function places() {
  const l = me.level, now = game.view(me), W = window.LAKES_WORLD, goes = now.vic.on ? 'astral ' : 'travel ', b = (t, c, cls = '', note = '', off = false) => `<button class="${cls}" data-c="${esc(c)}"${off ? ' disabled' : ''}><b>${esc(t)}</b>${note ? `<span>${esc(note)}</span>` : ''}</button>`;
  $('tnote').textContent = me.foe ? 'You are in a fight. First win it, or flee.' : now.vic.on ? 'Victoria takes you anywhere, at once and for free.' : 'Victoria is at the temple. Without her only the ferry sails, from a dock.';
  $('lakes').innerHTML = b('Home', 'recall', 'home', 'Eagle Plaza, Mirrormere', !!me.foe) + W.AREAS.map(a => { const shut = l < a.lo - 5, mine = l >= a.lo && l < a.hi; return b(a.name, goes + a.id, mine ? 'go' : '', shut ? `opens at level ${a.lo - 5}` : `level ${a.lo} to ${a.hi}${mine ? ', yours' : ''}${me.slain[a.id] ? ', conquered' : ''}`, shut || !!me.foe || a.id === now.areaId); }).join('');
  $('town').innerHTML = now.vic.on ? [['Temple', 'temple'], ['Shop', 'shop'], ['Chaos Forge', 'forge'], ['Tavern', 'tavern'], ['Hall of Legends', 'hall'], ['Battlefield', 'battlefield'], ['Dock', 'dock']].map(([t, k]) => b(t, 'astral ' + k, '', '', !!me.foe)).join('') : ''; $('towns').hidden = !now.vic.on;
}
for (const b of all('#tabs [data-s]')) b.onclick = () => me && sheet(b.dataset.s); $('menubtn').onclick = () => sheet('menu'); $('title').onclick = $('map').onclick = () => sheet('travel');
/* help */
const HOWTO = '{WOn your phone.{x Walk with the cross on the left. The buttons on the right are what you can do here. In a fight they become your skills: a number on one says how many seconds it still needs. {WBRACE!{x appears when a great blow is coming.\n\nThe row at the bottom opens you, Victoria, Jack and the map. {WType{x is for everything else: every command in these pages works. Function keys and the numpad are for the PC version.';
/* the help book: a list of topics, a page, or search results */
function topics(l, title) { const d = document.createElement('section'), h = document.createElement('h3'), g = document.createElement('div'); h.textContent = title; g.className = 'topics'; for (const t of l) { const b = document.createElement('button'), n = document.createElement('b'), s = document.createElement('span'); b.dataset.h = t.id; n.textContent = t.title; s.textContent = t.sum || L.plain(t.body(me)).split('\n')[0]; b.append(n, s); g.append(b); } d.append(h, g); return d; }
function showHelp(q, typing) {
  const body = $('hbody'), H = L.HELP; q = q.trim(); body.classList.remove('list'); body.replaceChildren(); if (!typing) $('hq').value = ''; const t = q && !typing && H.find(q, me);
  if (t) body.append(coloured(H.text(t, me))); else { body.classList.add('list'); const f = q && H.find(q, me), l = q ? [...new Set([f, ...H.search(q, me)].filter(Boolean))] : []; if (q) l.length ? body.append(topics(l, `Pages about "${q}"`)) : body.append(coloured(`Nothing found about "${q}". Try another word, or ask Victoria.`)); else { const d = coloured(HOWTO); d.className = 'howto'; body.append(d); for (const [g, x] of H.groups()) body.append(topics(x, g)); } }
  $('hback').disabled = !q && !typing;
}
function openHelp(q) { showHelp(q); sheet('help'); }
$('hq').oninput = e => showHelp(e.target.value, true); $('hback').onclick = () => { showHelp(''); $('sheets').scrollTop = 0; }; $('m-help').onclick = () => openHelp('');
/* your own shortcuts */
function keys() { $('mineal').innerHTML = Object.keys(me.alias).map(k => `<li><button data-c="${esc(k)}" class="go">${esc(k)}</button><span>${esc(me.alias[k])}</span><button data-r="${esc(k)}" aria-label="Remove ${esc(k)}">Remove</button></li>`).join('') || '<li class="quiet">None yet. Make one below.</li>'; }
$('mineal').onclick = e => { const b = e.target.closest('[data-r]'); if (b) { send('unalias ' + b.dataset.r, false); keys(); } };
$('addal').onsubmit = e => { e.preventDefault(); const k = $('ak').value.trim().toLowerCase(), c = $('av').value.trim(); if (!/^[a-z0-9]{1,12}$/.test(k) || !c) { $('alnote').textContent = 'The name is one word of letters and digits. Then say what it should do.'; return; } send(`alias ${k} ${c}`, false); keys(); $('alnote').textContent = me.alias[k] ? 'Saved.' : 'That one could not be saved. You may have forty already, or the word is reserved.'; if (me.alias[k]) $('ak').value = $('av').value = ''; };
/* settings */
let fs = +mem.get('lakes.mobile.text') || 15, shake = mem.get('lakes.mobile.shake') !== 'no'; const size = x => { fs = Math.max(12, Math.min(24, x)); document.documentElement.style.setProperty('--fs', fs + 'px'); $('fsnow').textContent = fs; if (stick) bottom(); }; size(fs);
for (const [id, by] of [['small', -1], ['large', 1]]) $(id).onclick = () => { size(fs + by); mem.set('lakes.mobile.text', fs); };
const buzz = p => { if (shake && navigator.vibrate) try { navigator.vibrate(p); } catch {} }, shakes = () => { $('m-shake').hidden = !navigator.vibrate || onPC; $('m-shake').textContent = `Vibration: ${shake ? 'on' : 'off'}`; }; shakes(); $('m-shake').onclick = () => { shake = !shake; mem.set('lakes.mobile.shake', shake ? 'yes' : 'no'); shakes(); buzz(80); };
$('m-full').hidden = !document.documentElement.requestFullscreen || asApp() || onPC; $('m-full').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); close2(); };
$('leave').onclick = () => { close2(); if (me.foe) return print('{YYou cannot leave in the middle of a fight. Try flee.{x'); close(); };

/* ---------- playing ---------- */
let clock = 0, hist = []; const NOW = 'lakes.mobile.now';
function play(data) {
  $('start').hidden = true; $('game').hidden = false; log.textContent = ''; $('warn').textContent = ''; stick = true; rows.clear(); $('acts').replaceChildren(); mode = '';
  me = game.enter(data, (s, k) => { if (k === 'text') print(s); else if (k === 'art') picture(s); }); me.hits = []; own = ''; me.onQuit = close; me.buttons = me.panels = true; game.save(me);
  /* the lake waits while you look at another app, or at a sheet in the middle of a fight */
  clearInterval(clock); clock = setInterval(() => { if (!me || document.hidden || me.foe && shown) return; game.tick(); if (me) draw(); }, 1000); armed = null; draw(); face($('vtab'), 'Victoria', 'firstwater'); face($('jtab'), 'Jack', 'mirrormere'); face($('vface'), 'Victoria', 'firstwater'); face($('jface'), 'Jack', 'mirrormere');
  mem.set(NOW, JSON.stringify({ k: me.name.toLowerCase(), at: Date.now() })); if (!history.state?.lakes) history.pushState({ lakes: 1 }, ''); try { navigator.storage?.persist?.(); } catch {}
}
function close() { mem.drop(NOW); vigil = null; duel = null; bang = null; hush(); close2(); $('duel').hidden = true; $('prayer').hidden = true; log.style.paddingTop = ''; clearInterval(clock); if (me) game.leave(me); me = null; $('game').hidden = true; $('start').hidden = false; chars(); cover(); scrollTo(0, 0); fresh(); }
/* the back button of the phone closes what is open, and never throws you out of the game */
addEventListener('popstate', () => { if (!me) return; history.pushState({ lakes: 1 }, ''); if (shown) close2(); else if (typing) hush(); else sheet('menu'); });
function send(c, echo = true) {
  if (!me) return; const hm = !me.limbo && c.match(/^(?:help|\?)(?:\s+(.*))?$/i); if (hm && !Object.hasOwn(me.alias, c.split(/\s/)[0].toLowerCase())) return openHelp(hm[1] || '');
  stick = true; if (echo) { log.append(make('div', 'you', '> ' + c)); bottom(); } game.input(me, c); if (me) draw();
}
log.onclick = e => { const b = e.target.closest('[data-h],[data-c]'); if (b) b.dataset.h ? openHelp(b.dataset.h) : send(b.dataset.c); };

/* ---------- typing ---------- */
let typing = '';
function type(to) {
  if (me.limbo) to = 'command'; typing = to; $('game').classList.add('typing'); for (const b of $('towhom').children) b.setAttribute('aria-pressed', b.dataset.t === to); $('towhom').hidden = !!me.limbo; $('cmd').placeholder = me.limbo ? 'Your answer' : to === 'command' ? 'A command, such as kill rat' : `Say something to ${cap(to)}`;
  const l = to === 'command' ? [...new Set([...hist].reverse())].slice(0, 6) : to === 'jack' ? ['good dog', 'how are you?', 'tell me a story'] : ['what now?', 'how are you?', 'scream!', 'tell me about this place']; $('recent').replaceChildren(...(me.limbo ? [] : l).map(t => { const b = make('button', '', t); b.type = 'button'; b.dataset.say = t; return b; })); $('cmd').focus(); if (stick) bottom();
}
const hush = () => { typing = ''; $('game').classList.remove('typing'); $('cmd').blur(); }, say = c => { if (hist[hist.length - 1] !== c && typing === 'command') hist.push(c); send(!me.limbo && typing !== 'command' ? typing + ' ' + c : c); };
$('form').onsubmit = e => { e.preventDefault(); const c = $('cmd').value.trim(); $('cmd').value = ''; if (!c) return hush(); const to = typing; say(c); if (to === 'command' && typing) hush(); };
$('recent').onclick = e => { const b = e.target.closest('button'); if (!b) return; const to = typing; say(b.dataset.say); if (to === 'command') hush(); }; $('towhom').onclick = e => { const b = e.target.closest('[data-t]'); if (b) type(b.dataset.t); }; $('hush').onclick = hush; $('typebtn').onclick = () => type('command');
/* the screen is as high as what the keyboard leaves free, also on an iPhone, where the page itself does not shrink */
const vv = window.visualViewport, fit = () => { if (vv && vv.scale > 1.05) return; const s = document.documentElement.style; s.setProperty('--h', (vv ? vv.height : innerHeight) + 'px'); s.setProperty('--top', (vv ? vv.offsetTop : 0) + 'px'); if (me && stick) bottom(); }; fit(); vv?.addEventListener('resize', fit); vv?.addEventListener('scroll', fit); addEventListener('resize', () => { fit(); if (me) draw(); });

/* ---------- the buttons under your thumbs ---------- */
$('pad').innerHTML = [['u', 'Up'], ['n', 'N'], ['d', 'Down'], ['w', 'W'], ['look', 'Look'], ['e', 'E'], ['', ''], ['s', 'S'], ['', '']].map(([k, t]) => k ? `<button data-c="${k}" aria-label="${{ n: 'North', s: 'South', e: 'East', w: 'West' }[k] || t}">${t}</button>` : '<i></i>').join('');
let mode = '', since = 0;
/* a tap that was meant for the buttons that were there a moment ago does nothing */
const tap = e => { const b = e.target.closest('button'); if (!b || b.disabled || performance.now() - since < 450) return; const { c, o } = b.dataset; if (o === 'type') return type('command'); if (o) return order(o); send(c); }; $('pad').onclick = $('acts').onclick = $('quick').onclick = tap;
$('brace').onclick = () => { since = performance.now(); send('brace'); };
/* buttons stay the same elements while only their text changes, otherwise a tap could fall between two of them */
const rows = new Map();
function lineup(el, l) {
  const used = new Set(); let before = null;
  for (const a of l) {
    let k = a.c || a.o; while (used.has(k)) k += '+'; used.add(k); let b = rows.get(k); if (!b) { b = make('button'); b.append(make('span'), make('small')); rows.set(k, b); } const html = a.k + '|' + a.t + '|' + (a.x || '') + '|' + (a.tag || '') + '|' + !!a.off;
    if (b.was !== html) { b.was = html; b.className = a.k; b.firstChild.textContent = a.t; const s = b.lastChild; s.className = a.tag || ''; s.textContent = a.x || a.tag || ''; b.disabled = !!a.off; if (a.c) b.dataset.c = a.c; else b.dataset.o = a.o; }
    const next = before ? before.nextSibling : el.firstChild; if (next !== b) el.insertBefore(b, next); before = b;
  }
  for (const [k, b] of rows) if (!used.has(k)) { b.remove(); rows.delete(k); }
}
function actions(v) {
  const l = [], add = (t, c, k = '', off = false, more = {}) => l.push(Object.assign({ t, c, k, off }, more)); let m = 'walk';
  if (v.limbo) { m = 'ask'; if (v.limbo.s === 'riddle') { l.push({ t: 'Type your answer', o: 'type', k: 'go' }); add('Victoria, help me please', 'Victoria, help me please', 'skill'); add('Jack, help me please', 'Jack, help me please', 'skill'); add('Repeat the riddle', 'Repeat the riddle'); add('Another riddle', 'Another riddle'); } else l.push({ t: 'Type a thought', o: 'type', k: '' }); }
  else if (v.ask) { m = 'ask'; v.ask.opts.forEach((t, i) => add(t, String(i + 1), 'choice')); add('Not now', '0', 'quiet2'); }
  else if (v.foe) { m = 'fight'; const late = ['heal', 'buff']; [...v.skills].reverse().sort((a, b) => late.includes(a.kind) - late.includes(b.kind)).forEach(s => add(cap(s.name), s.name, late.includes(s.kind) ? 'good' : 'skill', !!s.cd || !s.ok, { x: s.cd ? String(s.cd) : s.ok ? '' : 'mana' })); }
  else {
    const seen = {}; v.mobs.forEach(b => { seen[b.name] = (seen[b.name] || 0) + 1; add(cap(b.name.replace(/^(an?|the) /i, '')), `kill ${seen[b.name]}.${b.name}`, 'foe', false, { tag: b.tag }); });
    const g = v.go; if (g) { if (g.open) add('Continue the quest', 'quest', 'go'); else if (g.way) add('Quest: ' + g.way, g.way, 'go'); if (g.dig) add('Dig here', 'dig', 'go'); if (g.accuse) add('Accuse somebody', 'accuse', 'go'); }
    if (v.jack.down && !v.jack.praying) add('Pray for Jack', 'pray', 'go');
    if (v.pose !== 'standing') add('Stand up', 'stand', 'good'); else if (v.hp < v.maxHp * .95 || v.mana < v.maxMana * .8) add('Rest', 'rest', 'good');
    if (!me.quest) add('Choose a quest', 'quest', 'go'); else if (g && g.kind === 'mystery') add('Clues', 'clues');
    if (me.level === 100 && !me.mastery && !me.cls2) { add('Master one class', 'choose single', 'skill'); add('Learn a second class', 'choose', 'skill'); }
    if (v.better) add('Wear better gear', 'wear all', 'good'); if (v.arm.can) add(v.chaos ? 'Meld orbs' : 'Wake your weapon', 'meld', 'go');
    if (v.vic.on) { const t = game.huntArea(me); if (t.id !== v.areaId) add('Go to ' + t.name, 'astral ' + t.id, 'go'); }
    ({ dock: () => { if (v.vic.on) return; const t = game.huntArea(me); if (t.id !== v.areaId) add('Ferry to ' + t.name, 'travel ' + t.id, 'go'); if (v.areaId !== 'mirrormere') add('Ferry to town', 'travel town'); }, shop: () => { add('Shop', 'list'); add('Buy 5 potions', 'buy 5 potions'); }, quest: () => { add('Spend quest points', 'quest buy'); add('Rank', 'rank'); }, arena: () => add('Challenge a gladiator', 'challenge', 'foe'), tavern: () => { add('Play dice', 'dice'); add('Who is for hire?', 'hire'); ['shieldmate', 'healer', 'sellsword'].forEach(c => add('Hire ' + c, 'hire ' + c)); } }[v.tag] || (() => {}))();
    if (v.areaId !== 'mirrormere') add('Scan around', 'scan'); if (v.vic.on) add('Victoria\'s shop', 'shop', 'skill'); if (v.spare && (v.vic.on || v.tag === 'shop')) add(`Sell spare gear (${v.spare})`, 'sell all'); if (v.areaId !== 'mirrormere') add('Go home', 'recall');
  }
  if (m !== mode) { mode = m; since = performance.now(); $('zone').className = m; $('acts').scrollTop = 0; } lineup($('acts'), l);
  const more = $('acts').scrollHeight - $('acts').clientHeight - $('acts').scrollTop > 8; $('zone').classList.toggle('more', more);
  $('quick').hidden = m !== 'fight'; if (m === 'fight') { const set = (id, t, off) => { const b = $(id); if (b.textContent !== t) b.textContent = t; b.disabled = off; }; set('q-heal', v.vic.wait ? `Heal ${v.vic.wait}` : 'Heal', !!v.vic.wait || !v.vic.on); set('q-potion', `Potion ${v.potions}`, !v.potions); }
  const wind = !!(v.foe && v.foe.wind && !v.foe.guard); if ($('brace').hidden === wind) { $('brace').hidden = !wind; if (wind) buzz([200, 80, 200]); }
}
$('acts').addEventListener('scroll', () => { const a = $('acts'); $('zone').classList.toggle('more', a.scrollHeight - a.clientHeight - a.scrollTop > 8); }, { passive: true });

/* ---------- bars, map and the fight ---------- */
const bar = (id, f, a, b) => { const e = $(id), w = Math.max(0, Math.min(100, f * 100)).toFixed(1) + '%', t = a + '|' + b; if (e.w !== w) e.firstChild.style.width = e.w = w; if (e.t !== t) { e.t = t; e.lastChild.replaceChildren(make('b', '', a), make('b', '', b)); } };
const text = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; };
let armed = null;
function armArt(v) { const k = JSON.stringify(v.arm); if (armed?.k === k) return; armed = { k, o: v.arm }; $('armname').textContent = cap(v.arm.name) + (v.chaos ? `, rank ${v.chaos.rank}` : ''); show(v.arm, $('armpic').firstChild, 160, 64); }
setInterval(() => { if (me && shown === 'you' && armed?.o.rank && !document.hidden && !calm.matches) show(Object.assign({ f: performance.now() / 1000 }, armed.o), $('armpic').firstChild, 160, 64); }, 200);
/* the fight on the lake: you, Victoria and Jack against the foe, with every blow in light */
const FXC = ['#c8ccd6', '#e8ecf4', '#7ff0ff', '#6dff9a', '#ffe14a', '#ffa030', '#ff5a3a', '#ff4ad0', '#c070ff']; let duel = null;
const jolt = g => { if (!g) return; g.step = (g, now) => { const a = (now - (g.hitAt || -9e9)) / 1000; g.hurt = [Math.max(0, 1 - a / .45), Math.max(0, 1 - a / .32), g.slash || .5, 0]; g.gone = g.deadAt ? Math.min(1, (now - g.deadAt) / 1500) : 0; }; };
function fight(v) {
  const el = $('duel'), fx = me.hits || []; if (!v.art) { el.hidden = true; duel = null; fx.length = 0; return; }
  if (v.foe) { const k = v.foe.face + '|' + v.foe.area; if (!duel || duel.k !== k && !fx.some(x => x.dead)) { const c = $('dfoe'); if (duel?.k !== k) { c.glow = null; show({ t: 'face', name: v.foe.face, area: v.foe.area }, c, undefined, undefined, 24); } if (c.glow) { c.glow.deadAt = 0; if (c.glow.kind === 'bust') { c.glow.look = false; c.glow.aim = [.3, 0]; } jolt(c.glow); }
      if (!duel) for (const [i, name] of [['dme', v.face], ['dvic', 'Victoria'], ['djack', 'Jack']]) { show({ t: 'face', name, area: v.areaId }, $(i)); $(i).glow.look = false; $(i).glow.aim = [-.3, 0]; jolt($(i).glow); } duel = { k }; } duel.end = 0; if (el.hidden) { el.hidden = false; if (!calm.matches) { el.firstChild.animate([{ transform: 'translateX(-90px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'ease-out' }); el.lastChild.animate([{ transform: 'translateX(90px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'ease-out' }); } } }
  else if (duel && !duel.end) duel.end = performance.now() + 1700; $('dvic').style.display = v.vic.on ? '' : 'none'; $('djack').style.opacity = v.jack.down ? .25 : 1;
  if (duel?.end && performance.now() > duel.end) { el.hidden = true; duel = null; }
  if (duel) { const late = fx.some(x => x.bolt && x.to === 'foe') ? 1100 : 0; fx.filter(x => x.bolt).slice(-6).forEach((x, i) => setTimeout(() => { if (me && duel) blowFx(x); }, 200 + i * 300)); fx.filter(x => !x.bolt).slice(-8).forEach((x, i) => setTimeout(() => { if (me && duel) blowFx(x); }, i * 130 + (x.end ? late : 0))); } fx.length = 0;
}
/* Penance: three bolts of light fly from Victoria to you, to Jack, or into the foe */
function bolt(x) {
  const us = $('duel').children[0], a = $('dvic'), smite = x.to === 'foe', b = $(smite ? 'dfoe' : x.to === 'jack' ? 'djack' : 'dme'), o = us.getBoundingClientRect(), A_ = a.getBoundingClientRect(), B_ = b.getBoundingClientRect(), quiet = calm.matches, make = (c, t, p) => { const e = document.createElement('div'); e.className = c; e.textContent = t; p.append(e); return e; };
  if (x.i === 0) { const l = make('pen', '\u2726 PENANCE \u2726', $('duel')); if (quiet) setTimeout(() => l.remove(), 1600); else l.animate([{ opacity: 0, transform: 'translateX(-50%) scale(1.7)', letterSpacing: '12px' }, { opacity: 1, transform: 'translateX(-50%) scale(1)', letterSpacing: '3px', offset: .18 }, { opacity: 1, transform: 'translateX(-50%) scale(1)', offset: .75 }, { opacity: 0, transform: 'translateX(-50%) translateY(-22px) scale(1)' }], { duration: 2100 }).onfinish = () => l.remove(); }
  const land = () => { if (smite) return blowFx(Object.assign({}, x, { bolt: false })); const m = make('num heal', '+' + n(x.d) + (x.to === 'jack' ? '%' : ''), us); m.style.left = B_.left - o.left + B_.width * (.25 + .25 * x.i) + 'px'; m.style.top = B_.top - o.top + B_.height * (.5 - .14 * x.i) + 'px'; if (quiet) return setTimeout(() => m.remove(), 1600); m.animate([{ transform: 'translate(-50%,16px) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-6px) scale(1.3)', opacity: 1, offset: .15 }, { transform: 'translate(-50%,-26px) scale(1)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,-40px) scale(1)', opacity: 0 }], { duration: 1700, easing: 'ease-out' }).onfinish = () => m.remove(); b.animate([{ filter: 'none' }, { filter: 'brightness(1.9) drop-shadow(0 0 16px #ffe14a)', offset: .25 }, { filter: 'none' }], { duration: 420 }); };
  if (quiet || !B_.width) return land(); const seen = A_.width > 0, x0 = seen ? A_.left - o.left + A_.width * .5 : B_.left - o.left - 180, y0 = seen ? A_.top - o.top + A_.height * .28 : -20, x1 = B_.left - o.left + B_.width * .5, y1 = B_.top - o.top + B_.height * (.3 + .14 * x.i), up = -34 + 26 * x.i, P = f => [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f + up * Math.sin(f * Math.PI)], e = make('bolt', '', us), K = [];
  for (let i = 0; i <= 10; i++) { const f = i / 10, [X, Y] = P(f), [X2, Y2] = P(f + .05); K.push({ transform: `translate(${X}px,${Y}px) rotate(${Math.atan2(Y2 - Y, X2 - X)}rad)`, opacity: i ? 1 : 0 }); } e.style.left = e.style.top = 0; e.animate(K, { duration: 420, easing: 'ease-in' }).onfinish = () => { e.remove(); if (me && duel) land(); };
}
function blowFx(x) {
  if (x.bolt) return bolt(x);
  const foe = x.to === 'foe', side = $('duel').children[foe ? 1 : 0], c = $(foe ? 'dfoe' : 'dme'), g = c.glow, now = performance.now(); if (g) { g.hitAt = now; g.slash = Math.random(); if (foe && x.dead) g.deadAt = now; } if (calm.matches) return;
  $(foe ? { jack: 'djack', vic: 'dvic' }[x.by] || 'dme' : 'dfoe').animate([{ transform: 'none', zIndex: 5 }, { transform: x.end ? 'translate(190px,-70px) scale(1.7) rotate(14deg)' : `translateX(${foe ? x.by === 'jack' ? 60 : 22 : -22}px) scale(${x.by === 'jack' ? 1.2 : 1.06})`, offset: .35, zIndex: 5 }, { transform: 'none', zIndex: 5 }], { duration: x.end ? 620 : 330, easing: 'ease-out' });
  const m = document.createElement('div'), col = x.n >= LAKES.CHAOTIC ? '#ff5cf4' : FXC[Math.min(FXC.length - 1, Math.floor(x.n / 2.6))]; m.className = 'num'; m.textContent = n(x.d) + (x.crit ? '!' : ''); m.style.color = foe ? col : '#ff6a5a'; m.style.fontSize = Math.min(44, 18 + x.n * 1.05 + (x.crit ? 7 : 0)) + 'px'; side.append(m); const dx = (Math.random() - .5) * 60;
  m.animate([{ transform: 'translate(-50%,20px) scale(.4)', opacity: 0 }, { transform: `translate(calc(-50% + ${dx * .5}px),-14px) scale(1.25)`, opacity: 1, offset: .16 }, { transform: `translate(calc(-50% + ${dx}px),-44px) scale(1)`, opacity: 0 }], { duration: 1250, easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => m.remove();
  if (x.big || x.n >= LAKES.CHAOTIC || x.crit && x.n > 9) $('view').animate([0, 7, -6, 4, -3, 0].map(d => ({ transform: `translate(${d}px,${-d / 2}px)` })), { duration: 340 });
}
/* big: the one in Travel, where every place can be tapped */
function chart(m, v, big) {
  const xs = v.map.map(r => r.x), ys = v.map.map(r => r.y), x0 = Math.min(...xs), y0 = Math.min(...ys), W = Math.max(...xs) - x0 + 1, H = Math.max(...ys) - y0 + 1, s = 40, pos = {}, at = r => [(r.x - x0 + .5) * s, (r.y - y0 + .5) * s]; v.map.forEach(r => pos[r.x + ',' + r.y] = r); let o = '';
  for (const r of v.map) { const [x, y] = at(r); if (pos[(r.x + 1) + ',' + r.y]) o += `<path stroke="#5555ff" stroke-width="4" d="M${x} ${y}h${s}"/>`; if (pos[r.x + ',' + (r.y + 1)]) o += `<path stroke="#5555ff" stroke-width="4" d="M${x} ${y}v${s}"/>`; }
  for (const r of v.map) { const [x, y] = at(r), c = r.here ? '#ffff55' : r.tag === 'lair' ? '#ff5555' : r.seen ? '#00aaaa' : '#000055', on = big && spot === r.id; o += `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" rx="5" fill="${c}" stroke="${on ? '#fff' : '#7f8fff'}" stroke-width="${on ? 3 : r.seen ? 0 : 1.5}"/>`; if (big) o += `<rect data-r="${r.id}" x="${x - 20}" y="${y - 20}" width="40" height="40" fill="transparent"/>`; }
  if (m.was !== o) { m.was = o; m.setAttribute('viewBox', `0 0 ${W * s} ${H * s}`); m.innerHTML = o; }
}
/* the place you tapped on the big map: its name, and Victoria brings you there if you have been there before */
let spot = '';
function where(v) {
  const r = v.map.find(r => r.id === spot) || v.map.find(r => r.here), known = r && (r.seen || r.tag === 'lair'); text('spotname', !r ? '' : r.here ? `You are here: ${r.name}` : known ? r.name + (r.tag === 'lair' ? ', a lair' : '') : 'You have not been there yet'); const b = $('spotgo'); b.hidden = !r || r.here || !r.seen || !v.vic.on || !!me.foe || game.dest(me, r.name.toLowerCase())?.room !== r.id; if (r) b.dataset.c = 'astral ' + r.name.toLowerCase();
}
$('bigmap').onclick = e => { const r = e.target.closest('[data-r]'); if (r) { spot = r.dataset.r; draw(); } };
/* the hints of the game speak of typing; here most of it is a button */
const tapped = s => s.replace(/: type quest\. Or hunt in ([^:]+):.*/, ', or hunt in $1.').replace('Type meld, and', 'Tap Wake your weapon, and').replace('Type meld', 'Tap Meld orbs').replace('Type wear all', 'Tap Wear better gear').replace('Type pray', 'Tap Pray for Jack').replace('Type brace, or b', 'Tap BRACE').replace(/^Answer Death's riddle: just type it/, 'Answer Death\'s riddle');
function draw() {
  if (!me) return; const v = game.view(me); if (own !== v.face) { own = v.face; face($('mine'), own, 'starlake'); face($('mtab'), own, 'starlake'); if (v.limbo && typing) hush(); }
  tint(v); kneel(v); text('room', v.room); text('area', v.area); text('hint', v.ask ? 'Tap your choice.' : tapped(v.hint)); $('stage').classList.toggle('fight', !!v.foe || !!duel);
  bar('hp', v.hp / v.maxHp, 'Health', `${n(v.hp)} / ${n(v.maxHp)}`); bar('mp', v.mana / v.maxMana, 'Mana', `${n(v.mana)} / ${n(v.maxMana)}`); bar('xp', v.xp / 100, `Level ${n(v.level)}`, Math.floor(v.xp) + '%'); $('vitals').classList.toggle('low', v.hp < v.maxHp * .3);
  $('foe').hidden = !v.foe; if (v.foe) bar('foe', v.foe.hp, cap(v.foe.name), v.foe.n > 1 ? `and ${v.foe.n - 1} more` : (v.foe.tag ? `[${v.foe.tag}] ` : 'level ') + n(v.foe.lv)); fight(v);
  bar('vt', v.vic.on ? v.vic.grace / 100 : 0, '', ''); bar('jt', v.jack.hp, '', ''); $('t-jack').classList.toggle('out', v.jack.down); $('t-vic').classList.toggle('away', !v.vic.on); $('t-you').classList.toggle('news', v.better || !!v.arm.can); if (!v.foe && !duel) chart($('map'), v, false); actions(v);
  if (shown === 'you') { armArt(v); text('pname', v.shown); text('pinfo', `Level ${n(v.level)} ${v.sex ? v.sex === 'm' ? 'male ' : 'female ' : ''}${v.race} ${v.cls}`); text('purse', `${n(v.gold)} gold, ${n(v.qp)} quest points, ${v.potions} potions`); text('fx', v.fx.length ? `Active: ${v.fx.join(', ')}.` : ''); const oc = { crimson: '#ff5555', azure: '#5599ff', verdant: '#55ff55', golden: '#ffff55', umbral: '#ff55ff' }, h = L.COLOURS.map(c => `<span><i style="background:${oc[c]}"></i>${v.orbs[c] || 0} ${c}</span>`).join(''); if ($('orbs').was !== h) $('orbs').innerHTML = $('orbs').was = h; $('b-meld').disabled = !v.arm.can || !!v.foe; $('b-meld').classList.toggle('go', !!v.arm.can); $('b-best').disabled = !v.better; $('b-best').classList.toggle('go', v.better); $('b-sell').disabled = !v.spare; }
  if (shown === 'vic') { text('vbond', v.vic.on ? 'Wailing Queen. ' + cap(v.vic.bond) + '.' : 'Waiting at the temple.'); bar('grace', v.vic.grace / 100, 'Grace', Math.round(v.vic.grace) + '%'); text('vsaid', v.vic.last ? `"${v.vic.last}"` : ''); text('v-heal', v.vic.wait ? `Heal, in ${v.vic.wait} s` : 'Heal me'); text('v-follow', v.vic.on ? 'Wait at the temple' : 'Come with me'); text('v-chat', v.vic.talk ? 'Talk less' : 'Talk more'); $('v-shop').disabled = !v.vic.on || !!v.foe; }
  if (shown === 'jack') { text('jstate', v.jack.down ? 'Jack has fainted. Pray for him, a minute long, outside a fight.' : `Boerenfox. ${v.jack.kills ? `${n(v.jack.kills)} kill${v.jack.kills > 1 ? 's' : ''}.` : ''}`); bar('jhp', v.jack.hp, 'Health', v.jack.down ? 'Fainted' : Math.round(v.jack.hp * 100) + '%'); $('j-pray').hidden = !v.jack.down; $('j-pray').disabled = v.jack.praying || !!v.foe; $('j-talk').hidden = v.jack.down; }
  if (shown === 'travel') { chart($('bigmap'), v, true); where(v); } if (stick) bottom();
}
addEventListener('visibilitychange', () => { if (me) { game.save(me); mem.set(NOW, JSON.stringify({ k: me.name.toLowerCase(), at: Date.now() })); } else if (!document.hidden) fresh(); }); addEventListener('pagehide', () => { if (me) game.save(me); });

/* ---------- without internet, and new versions ---------- */
/* sw.js keeps the whole game on the phone. A new version comes in by itself, and starts when nobody is playing */
let waiting = null; const fresh = () => { if (waiting && !me && !$('name').value && !location.hash && $('arrive').hidden) waiting.postMessage('start'); };
if ('serviceWorker' in navigator && location.protocol !== 'file:' && !onPC) {
  const had = !!navigator.serviceWorker.controller; let gone = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !gone && !me) { gone = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { const ready = w => { if (w && navigator.serviceWorker.controller) { waiting = w; fresh(); } }; ready(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'installed') ready(w); }); }); addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); }).catch(() => {});
}

chars(); arrival(); if (onPC) codes();
/* the phone may have closed the game in the background: carry on where you were */
{ const o = read(NOW); if (o && !location.hash && $('arrive').hidden && Date.now() - o.at < 45 * 60000 && store[o.k]?.data && sound(store[o.k].data)) play(store[o.k].data); }
}
