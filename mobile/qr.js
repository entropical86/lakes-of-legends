/* Draws a scan code (QR, level L) for a web address and a piece of code of capitals, digits and $*+-:
   LAKES_QR(address, code) gives rows of true (dark) and false, or null when it does not fit. No libraries. */
(function (root) {
'use strict';
const EC = [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30];
const BLOCKS = [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25];
const LETTERS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
/* arithmetic for the repair bytes */
const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
const times = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0;
function repair(data, n) {
  let g = [1]; for (let i = 0; i < n; i++) { const h = g.concat(0); for (let j = 0; j < g.length; j++) h[j + 1] ^= times(g[j], EXP[i]); g = h; }
  const r = data.concat(Array(n).fill(0)); for (let i = 0; i < data.length; i++) { const f = r[i]; if (f) for (let j = 0; j < g.length; j++) r[i + j] ^= times(g[j], f); }
  return r.slice(data.length);
}
const marks = v => { if (v === 1) return []; const n = Math.floor(v / 7) + 2, step = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, l = [6]; for (let p = v * 4 + 10; l.length < n; p -= step) l.splice(1, 0, p); return l; };
const room = v => { let n = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v > 6) n -= 36; } return Math.floor(n / 8); }; /* bytes in a code of this size */

function bits(address, code, v) {
  const o = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) o.push(x >>> i & 1); }, a = [...new TextEncoder().encode(address)];
  put(4, 4); put(a.length, v < 10 ? 8 : 16); for (const x of a) put(x, 8);
  if (code) { put(2, 4); put(code.length, v < 10 ? 9 : v < 27 ? 11 : 13); for (let i = 0; i < code.length; i += 2) { const x = LETTERS.indexOf(code[i]), y = LETTERS.indexOf(code[i + 1]); if (i + 1 < code.length) put(x * 45 + y, 11); else put(x, 6); } }
  return o;
}
function make(address, code = '') {
  let v = 1, b, cap; for (; ; v++) { if (v > 40) return null; b = bits(address, code, v); cap = room(v) - EC[v - 1] * BLOCKS[v - 1]; if (b.length <= cap * 8) break; }
  for (let i = 0; i < 4 && b.length < cap * 8; i++) b.push(0); while (b.length % 8) b.push(0);
  const data = []; for (let i = 0; i < b.length; i += 8) data.push(parseInt(b.slice(i, i + 8).join(''), 2)); for (let i = 0; data.length < cap; i++) data.push(i % 2 ? 0x11 : 0xec);
  /* in blocks, each with its own repair bytes, woven together */
  const n = BLOCKS[v - 1], short = Math.floor(cap / n), long = cap % n, parts = []; for (let i = 0, k = 0; i < n; i++) { const d = data.slice(k, k += short + (i >= n - long ? 1 : 0)); parts.push([d, repair(d, EC[v - 1])]); }
  const all = []; for (let i = 0; i <= short; i++) for (const [d] of parts) if (i < d.length) all.push(d[i]); for (let i = 0; i < EC[v - 1]; i++) for (const [, e] of parts) all.push(e[i]);

  const N = v * 4 + 17, dark = Array.from({ length: N }, () => Array(N).fill(false)), fixed = dark.map(r => r.slice()), set = (x, y, on) => { if (x >= 0 && y >= 0 && x < N && y < N) { dark[y][x] = !!on; fixed[y][x] = true; } };
  for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [x, y] of [[3, 3], [N - 4, 3], [3, N - 4]]) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const d = Math.max(Math.abs(i), Math.abs(j)); set(x + i, y + j, d !== 2 && d !== 4); }
  const m = marks(v); m.forEach((x, i) => m.forEach((y, j) => { if (!i && !j || !i && j === m.length - 1 || i === m.length - 1 && !j) return; for (let a = -2; a <= 2; a++) for (let c = -2; c <= 2; c++) set(x + a, y + c, Math.max(Math.abs(a), Math.abs(c)) !== 1); }));
  const format = mask => { const d = 1 << 3 | mask; let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 0x537; const f = (d << 10 | r) ^ 0x5412, bit = i => f >>> i & 1; for (let i = 0; i < 6; i++) set(8, i, bit(i)); set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i)); for (let i = 0; i < 8; i++) set(N - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) set(8, N - 15 + i, bit(i)); set(8, N - 8, 1); };
  format(0);
  if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 0x1f25; const f = v << 12 | r; for (let i = 0; i < 18; i++) { const a = N - 11 + i % 3, c = Math.floor(i / 3); set(a, c, f >>> i & 1); set(c, a, f >>> i & 1); } }
  let k = 0; for (let right = N - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let s = 0; s < N; s++) for (let j = 0; j < 2; j++) { const x = right - j, y = (right + 1 & 2) === 0 ? N - 1 - s : s; if (!fixed[y][x] && k < all.length * 8) { dark[y][x] = !!(all[k >> 3] >>> 7 - (k & 7) & 1); k++; } } }

  /* eight masks; the one with the fewest confusing shapes wins */
  const M = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const flip = i => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!fixed[y][x] && !M[i](x, y)) dark[y][x] = !dark[y][x]; };
  const ugly = () => {
    let p = 0, count = 0; const line = l => { let run = 1; for (let i = 1; i <= N; i++) { if (i < N && l[i] === l[i - 1]) run++; else { if (run > 4) p += run - 2; run = 1; } } const s = l.map(Number).join(''); for (const w of ['10111010000', '00001011101']) for (let i = s.indexOf(w); i >= 0; i = s.indexOf(w, i + 1)) p += 40; };
    for (let i = 0; i < N; i++) { line(dark[i]); line(dark.map(r => r[i])); for (let j = 0; j < N; j++) { count += dark[i][j]; if (i && j && dark[i][j] === dark[i - 1][j] && dark[i][j] === dark[i][j - 1] && dark[i][j] === dark[i - 1][j - 1]) p += 3; } }
    return p + Math.floor(Math.abs(count * 20 - N * N * 10) / (N * N)) * 10;
  };
  let best = 0, low = Infinity; for (let i = 0; i < 8; i++) { flip(i); format(i); const p = ugly(); if (p < low) { low = p; best = i; } flip(i); } flip(best); format(best); return dark;
}
if (typeof module !== 'undefined' && module.exports) module.exports = make; else root.LAKES_QR = make;
})(typeof self !== 'undefined' ? self : this);
