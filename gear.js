/* What you wear, drawn: one little picture for each of the twelve kinds of armour. The words in the name
   of a thing choose its metal ("ember-forged" burns), its quality chooses the light behind it.
   Everything is drawn on a square of 44 by 44 and scales to any size. */
(function (root) {
'use strict';
/* [first word of the name, the ramp of the metal] */
const STUFF = { reed: [0, 2, 6, 14, 15], willow: [0, 4, 6, 14, 15], verdigrised: [0, 3, 10, 15], mist: [0, 8, 7, 15, 15], granite: [0, 8, 7, 7, 15], glass: [1, 3, 11, 15, 15], pearl: [5, 7, 13, 15, 15], ember: [0, 4, 12, 14, 15], tar: [0, 0, 8, 8, 15], rime: [1, 9, 11, 15, 15], star: [1, 5, 13, 14, 15], night: [0, 1, 5, 9, 13], first: [4, 6, 14, 15, 15], moonlit: [1, 9, 7, 15, 15], blessed: [0, 8, 7, 15, 15], tarn: [0, 1, 9, 7, 15], boxed: [0, 5, 13, 15] };
const metal = n => { const k = Object.keys(STUFF).find(k => new RegExp('\\b' + k, 'i').test(n || '')); return STUFF[k] || [0, 8, 7, 7, 15]; };
/* the cloth, leather or stone that belongs to each slot, so that no two look alike */
const TINT = { shield: [0, 1, 9, 11], head: [4, 12, 14], body: [0, 3, 11, 15], arms: [0, 2, 10, 15], hands: [0, 5, 13, 15], waist: [0, 4, 12, 14], legs: [0, 1, 9, 11], feet: [0, 4, 6, 14], cloak: [0, 5, 5, 13, 15], neck: [0, 2, 10, 15], finger: [1, 9, 11, 15], light: [4, 12, 14, 15] };
const GLOW = [[0, 0, 1, 8], [0, 0, 2, 10], [0, 1, 3, 11], [0, 5, 13, 14]], GOLD = [0, 6, 14, 15];
/* the lighter sort of each thing: [slot]: word */
const SOFT = { shield: 'buckler', head: 'hood', body: 'jerkin', arms: 'sleeves', hands: 'gloves', waist: 'sash', legs: 'leggings', feet: 'sandals', cloak: 'mantle', neck: 'torc', finger: 'band', light: 'lamp' };

/* o: {s: slot, n: name, r: rarity 0 to 3, f: seconds}; without a name it is an empty hook */
function icon(o, w, { Pic, clear, cl, seeded }) {
  const k = w / 44, p = new Pic(w, w), l = clear(w, w), T = TINT[o.s], M = o.n ? metal(o.n) : [0, 8], G = o.r ? GOLD : [0, 8, 7, 15], soft = !!o.n && o.n.includes(SOFT[o.s]), f = o.f || 0, r = seeded((o.n || '') + o.s), full = !!o.n;
  const poly = (pts, ramp, a, b, c) => l.poly(pts.map(q => [q[0] * k, q[1] * k]), full ? ramp : [0, 8], a, b, c), ball = (x, y, a, b, ramp, s) => l.ball(x * k, y * k, Math.max(.8, a * k), Math.max(.8, b * k), full ? ramp : [0, 8], s), dot = (x, y, a, b, c) => l.dot(x * k, y * k, Math.max(.6, a * k), Math.max(.6, b * k), full ? c : 8), line = (a, b, c, d, col, t = 1) => l.line(a * k, b * k, c * k, d * k, full ? col : 8, Math.max(1, Math.round(t * k)));
  const both = g => { g(-1); g(1); }, gem = (x, y, z, ramp = T) => { ball(x, y, z + 1.3, z + 1.3, G); ball(x, y, z, z, ramp, 1.2); dot(x - z * .35, y - z * .4, z * .28, z * .28, 15); }, ring = (cx, cy, a, b, t, ramp, from = 0, to = 6.283) => { for (let q = from; q < to; q += .5 / (a * k + 1)) ball(cx + Math.cos(q) * a, cy + Math.sin(q) * b, t, t, ramp, 1.05); };
  /* the light behind it: a glow, and rays for what is rare */
  const L = full && !o.r ? [0, 0, T[1] || 1, T[1] || 1] : GLOW[o.r || 0];
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const X = x / k - 22, Y = y / k - 22, d = Math.hypot(X, Y) / 26, a = Math.atan2(Y, X), ray = o.r > 1 && full ? Math.max(0, Math.cos(a * (o.r > 2 ? 10 : 8) + f * .8)) * .34 : 0; p.mix(x, y, L, full ? .78 - d * .72 + ray * (1.15 - d) + (o.r ? .06 * Math.sin(f * 2) : 0) : .28 - d * .2); }

  if (o.s === 'shield') {
    if (soft) { ball(22, 22, 16, 16, M); ball(22, 22, 12.5, 12.5, T, 1.05); for (let i = 0; i < 8; i++) { const a = i * .785; dot(22 + Math.cos(a) * 14.3, 22 + Math.sin(a) * 14.3, 1, 1, 15); } gem(22, 22, 4.5, M); }
    else { const S = (z, ramp, b) => poly([[22, 4 + z], [28, 6.5 + z * .7], [37 - z, 7 + z * .7], [36.5 - z, 22], [31 - z * .6, 33 - z * .4], [22, 41 - z * 1.5], [13 + z * .6, 33 - z * .4], [7.5 + z, 22], [7 + z, 7 + z * .7], [16, 6.5 + z * .7]], ramp, -.5, -.6, b); S(0, M, .7); S(3.2, T, .55); poly([[20.2, 8], [23.8, 8], [23.8, 36], [22, 37.5], [20.2, 36]], M, -.6, -.3, .8); poly([[10.5, 17], [33.5, 17], [33.5, 20.6], [10.5, 20.6]], M, -.4, -.6, .8); gem(22, 18.8, 4.2, o.r ? [4, 12, 14, 15] : T); }
  } else if (o.s === 'head') {
    if (soft) { poly([[22, 4], [32, 10], [36, 22], [38, 38], [6, 38], [8, 22], [12, 10]], T, -.5, -.6, .6); ball(22, 24, 8.5, 11, [0, 0, 0, 1], .5); both(q => dot(22 + q * 3.4, 22, 1.5, .9, 14)); poly([[8, 35], [36, 35], [38, 40], [6, 40]], M, -.3, -.6, .8); gem(22, 37.4, 2.2); }
    else { for (let i = 0; i < 9; i++) ball(22 + Math.sin(i * .5 + f) * .4 + i * 1.5, 7 - Math.sin(i * .36) * 3 + i * i * .16, 4 - i * .22, 3.4 - i * .16, T, 1.25 - i * .06); poly([[10, 22], [12, 12], [18, 7], [26, 7], [32, 12], [34, 22], [34, 36], [28, 40], [25, 34], [25, 27], [19, 27], [19, 34], [16, 40], [10, 36]], M, -.6, -.5, .68); poly([[20.4, 7], [23.6, 7], [23.4, 30], [22, 33], [20.6, 30]], G, -.6, 0, .85); poly([[11, 20.5], [20, 22.5], [20, 26.5], [12, 25]], 0); poly([[33, 20.5], [24, 22.5], [24, 26.5], [32, 25]], 0); if (o.r) both(q => dot(22 + q * 5.5, 24, 1.5, 1, 14)); line(10, 18, 34, 18, full ? G[2] : 8, 1.2); both(q => { for (const y of [29, 32, 35]) line(22 + q * 7, y, 22 + q * 10, y, 0); }); }
  } else if (o.s === 'body') {
    both(q => ball(22 + q * 14, 12, 6, 5.5, M, 1.05)); poly([[13, 7], [18, 10], [26, 10], [31, 7], [35, 13], [33, 25], [32, 37], [22, 41], [12, 37], [11, 25], [9, 13]], soft ? [0, 4, 6, 14] : M, -.5, -.5, .64); poly([[17, 7], [27, 7], [25, 12], [22, 13.6], [19, 12]], 0);
    if (soft) { for (let y = 15; y < 38; y += 4) { line(20, y, 24, y + 3, 15); line(24, y, 20, y + 3, 7); } both(q => poly([[22 + q * 5, 15], [22 + q * 9, 14], [22 + q * 8, 36], [22 + q * 5, 38]], T, 0, -.5, .6)); }
    else { both(q => { ball(22 + q * 5.6, 20, 5.8, 6, M, 1.12); for (const y of [29, 32.4, 35.8]) line(22, y + 1.4, 22 + q * 9.4, y, 0); }); line(22, 13, 22, 40, M[1]); poly([[12, 26.4], [32, 26.4], [31.6, 28.6], [12.4, 28.6]], G, -.4, -.5, .8); gem(22, 20.5, 3.3); }
  } else if (o.s === 'arms') {
    both(q => { const x = 22 + q * 9.5; poly([[x - 5.4, 6], [x + 5.4, 6], [x + 4.6, 38], [x - 4.6, 38]], soft ? T : M, -.75, -.3, .6); if (soft) for (let y = 10; y < 36; y += 5) line(x - 5, y, x + 5, y + 2, T[1]); else for (const y of [14, 21, 28]) poly([[x - 6.2, y], [x + 6.2, y], [x + 5, y + 4], [x, y + 6], [x - 5, y + 4]], M, -.7, -.5, .72); poly([[x - 6.4, 5], [x + 6.4, 5], [x + 6, 9], [x - 6, 9]], G, -.5, -.5, .75); poly([[x - 5.4, 36], [x + 5.4, 36], [x + 5.4, 39.6], [x - 5.4, 39.6]], G, -.5, -.5, .7); gem(x, 13, 2.3); });
  } else if (o.s === 'hands') {
    both(q => { const x = 22 + q * 10, F = soft ? [0, 4, 6, 14] : M; for (let i = 0; i < 4; i++) { const a = x + (i - 1.5) * 3.7, t = 5 + Math.abs(i - 1.4) * 2.2; poly([[a - 1.7, t], [a + 1.7, t], [a + 1.8, 21], [a - 1.8, 21]], F, -.8, -.4, .7); if (!soft) for (const y of [11, 16]) line(a - 1.6, y, a + 1.6, y, 0); } poly([[x - 7.4, 18], [x + 7.4, 18], [x + 6.6, 29], [x - 6.6, 29]], F, -.6, -.4, .62); poly([[x - q * 6, 18], [x - q * 9.6, 14.5], [x - q * 11, 18], [x - q * 6.6, 26]], F, 0, -.4, .75); poly([[x - 6, 28], [x + 6, 28], [x + 9, 39], [x - 9, 39]], T, -.6, -.4, .62); poly([[x - 6.6, 27.4], [x + 6.6, 27.4], [x + 6.6, 30], [x - 6.6, 30]], G, -.4, -.4, .75); gem(x, 23, 2); });
  } else if (o.s === 'waist') {
    if (soft) { ring(22, 17, 17, 5.5, 3.6, T); for (const [x, y, z] of [[17, 40, -4], [27, 38, 4]]) poly([[22 - 3, 22], [22 + 3, 22], [x + 4, y], [x - 4, y - 2]], T, -.6, -.2, .65); gem(22, 22.5, 3.6, M); }
    else { ring(22, 19, 18, 5, 3.4, [0, 4, 6, 6, 14]); for (let i = 0; i < 7; i++) { const a = .35 + i * .41; dot(22 + Math.cos(a) * 18, 19 + Math.sin(a) * 5, 1, 1, 14); } both(q => { poly([[22 + q * 8, 25], [22 + q * 13, 24], [22 + q * 13, 35], [22 + q * 8, 36]], [0, 4, 6, 14], -.4, -.5, .7); dot(22 + q * 10.5, 30, 1, 1, 14); }); poly([[14, 17], [30, 17], [31, 24], [30, 31], [14, 31], [13, 24]], M, -.5, -.6, .7); poly([[16.5, 19.5], [27.5, 19.5], [27.5, 28.5], [16.5, 28.5]], G, -.4, .5, .55); gem(22, 24, 3.3); }
  } else if (o.s === 'legs') {
    both(q => { const x = 22 + q * 8.4, F = soft ? T : M; poly([[x - 6.2, 5], [x + 6.2, 5], [x + 5, 21], [x + 5.4, 28], [x + 3.8, 40], [x - 3.8, 40], [x - 5.4, 28], [x - 5, 21]], F, -.75, -.3, .6); if (soft) { for (let y = 10; y < 38; y += 4) line(x - 2, y, x + 2, y + 2, 15); } else { poly([[x - 1.2, 24], [x + 1.2, 24], [x + .8, 39], [x - .8, 39]], 15); ball(x, 20, 5.8, 5.2, M, 1.15); gem(x, 20, 2.1); } poly([[x - 6.4, 4.4], [x + 6.4, 4.4], [x + 6.2, 8], [x - 6.2, 8]], soft ? M : T, -.4, -.5, .7); poly([[x - 4.6, 37], [x + 4.6, 37], [x + 4.6, 40.4], [x - 4.6, 40.4]], G, -.4, -.5, .7); });
  } else if (o.s === 'feet') {
    for (const [x, y] of [[13, -3], [26, 2]]) { const F = soft ? [0, 4, 6, 14] : T; if (soft) { poly([[x - 6, 32 + y], [x + 15, 32 + y], [x + 15, 36 + y], [x - 6, 36 + y]], F, -.2, -.5, .6); for (const i of [0, 4, 8]) poly([[x - 4 + i, 20 + y - i * .4 + 6], [x + 1 + i, 18 + y + 6], [x + 4 + i, 32 + y], [x + 1 + i, 32 + y]], M, -.4, -.4, .8); ring(x - 1, 17 + y, 5.5, 2, 1.4, F); } else { poly([[x - 6, 8 + y], [x + 5, 8 + y], [x + 5, 24 + y], [x + 14, 29 + y], [x + 15, 36 + y], [x - 6, 36 + y]], F, -.45, -.5, .66); poly([[x + 6, 25.6 + y], [x + 14, 29 + y], [x + 15, 36 + y], [x + 7, 36 + y]], M, -.3, -.7, .8); poly([[x - 7, 6.5 + y], [x + 6, 6.5 + y], [x + 6, 11 + y], [x - 7, 11 + y]], M, -.5, -.5, .75); poly([[x - 6.4, 35.6 + y], [x + 15.4, 35.6 + y], [x + 15.4, 38 + y], [x - 6.4, 38 + y]], [0, 0, 8], 0, 0, .7); for (const i of [15, 20]) { line(x - 6, i + y, x + 5, i + y, G[2], 1.3); } if (o.r > 1) poly([[x - 6, 14 + y], [x - 12, 8 + y], [x - 11, 14 + y], [x - 13, 15 + y], [x - 6, 21 + y]], [7, 15, 15], 0, -.4, .8); } }
  } else if (o.s === 'cloak') {
    poly([[15, 7], [29, 7], [37, 34], [35, 39], [29, 36], [25, 40], [19, 36], [14, 40], [9, 36], [6, 38]], T, -.5, -.4, .6); for (const [a, b] of [[17, 11], [21, 18], [25, 25], [28, 32]]) line(a + 1, 12, b, 37, full ? T[1] : 8, 1.4); for (const [a, b] of [[19, 14.5], [26, 29]]) line(a, 13, b, 35, full ? T[T.length - 1] : 8); if (o.r) for (let i = 0; i < 9; i++) dot(10 + r() * 24, 16 + r() * 18, .7, .7, i % 2 ? 14 : 15);
    if (soft) both(q => ball(22 + q * 8, 10, 8, 5.6, [8, 7, 15, 15], 1.05)); else ring(22, 8.5, 8.5, 3, 2.6, M); gem(22, 12.5, 2.9);
  } else if (o.s === 'neck') {
    if (soft) { ring(22, 21, 14, 14, 3.3, M, 2.05, 7.38); for (let a = 2.2; a < 7.3; a += .34) line(22 + Math.cos(a) * 11.4, 21 + Math.sin(a) * 11.4, 22 + Math.cos(a + .12) * 16.8, 21 + Math.sin(a + .12) * 16.8, M[1]); both(q => gem(22 + q * 7, 33.4, 3.8)); }
    else { for (let t = 0; t <= 1; t += .07) both(q => ball(22 + q * 15 * Math.cos(t * 1.5), 5 + 20 * Math.sin(t * 1.5), 1.5, 1.5, M, 1.2)); poly([[22, 20], [31, 29], [22, 41], [13, 29]], G, -.5, -.6, .7); poly([[22, 23], [28, 29], [22, 37.5], [16, 29]], T, -.6, -.7, .65); poly([[22, 23], [22, 29], [16, 29]], 15); }
  } else if (o.s === 'finger') {
    ring(22, 27, 11, 11, 3, M); ring(22, 27, 11, 11, 1, G); if (soft) for (let i = 0; i < 9; i++) { const a = i * .698; dot(22 + Math.cos(a) * 11, 27 + Math.sin(a) * 11, 1.3, 1.3, T[2]); } else { both(q => poly([[22 + q * 4, 17], [22 + q * 9, 9], [22 + q * 6, 18]], G, 0, -.4, .7)); poly([[16, 7], [28, 7], [32, 12], [22, 21], [12, 12]], T, -.5, -.6, .6); poly([[16, 7], [22, 7], [19, 12], [12, 12]], 15); line(12, 12, 32, 12, T[T.length - 1]); line(19, 12, 22, 20, T[1]); line(25, 12, 22, 20, T[1]); }
  } else {
    const z = Math.sin(f * 7) * .5; if (full) for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x / k - 22, y / k - (soft ? 14 : 25)); if (d < 17) p.mix(x, y, [L[1], 4, 6, 14], 1.05 - d / 15 + Math.sin(f * 5) * .04); }
    if (soft) { ball(22, 31, 14, 7, M, 1.05); poly([[33, 28], [41, 22], [41, 26], [34, 34]], M, 0, -.5, .7); ring(9, 29, 4.5, 4.5, 1.3, G); poly([[15, 37], [29, 37], [31, 41], [13, 41]], M, -.4, -.4, .6); ball(22, 24, 5, 2, G); ball(22 + z, 15, 4, 8, T, 1.3); ball(22 + z * .5, 17, 1.8, 4.4, [14, 15], 1.4); }
    else { ring(22, 7, 5.5, 4.5, 1.2, M); poly([[14, 13], [30, 13], [26, 8], [18, 8]], M, -.4, -.5, .7); poly([[13, 13], [31, 13], [32, 36], [12, 36]], [4, 6, 14], 0, 0, .35); ball(22 + z, 26, 5, 8, T, 1.3); ball(22 + z * .5, 28.5, 2.2, 4.4, [14, 15, 15], 1.5); for (const x of [12.6, 18.4, 25.6, 31.4]) poly([[x - .9, 13], [x + .9, 13], [x + .9, 36], [x - .9, 36]], M, -.5, -.4, .75); poly([[11, 35], [33, 35], [35, 40.5], [9, 40.5]], M, -.4, -.5, .7); poly([[11.6, 12], [32.4, 12], [32.4, 14.8], [11.6, 14.8]], G, -.4, -.4, .75); }
  }
  if (full) p.over(l); else l.px.forEach((v, i) => { if (v >= 0 && (i % w + (i / w | 0)) % 2) p.px[i] = v; });
  /* rare things sparkle */
  if (full && o.r) for (let i = 0; i < o.r * 3; i++) { const x = (4 + r() * 36) * k, y = (4 + r() * 36) * k, on = Math.sin(f * 3 + i * 2.1); if (f && on < .2) continue; p.set(x, y, 15); if (o.r > 1) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.set(x + a, y + b, o.r > 2 ? i % 2 ? 14 : 13 : 11); }
  return p;
}
/* for telnet: the whole wardrobe on one sheet, four by three, each in a frame of its own colour */
const ORDER = ['head', 'neck', 'cloak', 'body', 'arms', 'hands', 'finger', 'shield', 'waist', 'legs', 'feet', 'light'], EDGE = [7, 10, 11, 13];
function sheet(o, w, tools) {
  const c = w / 4 | 0, p = new tools.Pic(w, c * 3); ORDER.forEach((s, i) => { const x = i % 4 * c, y = (i / 4 | 0) * c, it = o.eq[s] || {}, q = icon({ s, n: it.n, r: it.r }, c, tools), e = it.n ? EDGE[it.r] : 8; q.px.forEach((v, j) => p.set(x + j % c, y + (j / c | 0), v)); for (let a = 0; a < c; a++) { const n = it.r > 2 && a % 4 > 1 ? 14 : e; for (const [X, Y] of [[a, 0], [a, c - 1], [0, a], [c - 1, a]]) p.set(x + X, y + Y, n); } }); return p;
}
const api = { icon, sheet, ORDER };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LAKES_GEAR = api;
})(typeof self !== 'undefined' ? self : this);
