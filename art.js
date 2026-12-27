/* 16-colour ANSI art, drawn in code. A picture is {w, h, px}: px holds one colour (0 to 15) per dot,
   and two dots stacked make one text cell, so an 80 x 48 picture is 80 columns by 24 rows.
   Pictures are asked for by a small order: {t:'scene'|'face'|'logo'|'death'|'banner'|'weapon'|'gear'|'piece'|'finish'|'faint', ...}. */
(function (root) {
'use strict';
const PAL = ['#000000', '#0000aa', '#00aa00', '#00aaaa', '#aa0000', '#aa00aa', '#aa5500', '#aaaaaa', '#555555', '#5555ff', '#55ff55', '#55ffff', '#ff5555', '#ff55ff', '#ffff55', '#ffffff'];
/* ramps run from shadow to light; dots are mixed between neighbours */
const R = { red: [0, 4, 12, 15], green: [0, 2, 10, 15], blue: [0, 1, 9, 11, 15], cyan: [0, 3, 11, 15], pink: [0, 5, 13, 15], gold: [0, 6, 14, 15], grey: [0, 8, 7, 15], skin: [4, 6, 12, 14, 15], brown: [0, 4, 6, 14], bone: [8, 7, 15, 15], fire: [4, 12, 14, 15], ice: [1, 3, 11, 15], moss: [0, 2, 6, 14], violet: [0, 1, 5, 13], night: [0, 1, 8], lime: [2, 10, 14, 15], toxic: [0, 5, 2, 10], sun: [12, 14, 15], sea: [1, 9, 3, 11], dusk: [1, 5, 12, 14], ash: [0, 8, 6, 7] };
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const DIM = [0, 0, 0, 1, 0, 1, 0, 8, 0, 1, 2, 3, 4, 5, 6, 7], cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seeded = s => { let n = 7; for (const c of String(s)) n = (n * 31 + c.charCodeAt(0)) % 2147483647; n = n || 1; return () => (n = n * 16807 % 2147483647) / 2147483647; };

class Pic {
  constructor(w, h, bg = 0) { this.w = w; this.h = h; this.px = new Int8Array(w * h).fill(bg); }
  set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.px[(y | 0) * this.w + (x | 0)] : -1; }
  mix(x, y, ramp, t) {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const n = ramp.length - 1, p = (t > 1 ? 1 : t < 0 ? 0 : t) * n, i = Math.floor(p), k = p - i > BAY[(y & 3) * 4 + (x & 3)] ? i + 1 : i; this.px[y * this.w + x] = ramp[k > n ? n : k];
  }
  /* a lit ball; light from the upper left */
  ball(cx, cy, rx, ry, ramp, k = 1) {
    const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(this.w - 1, cx + rx), y1 = Math.min(this.h - 1, cy + ry);
    for (let y = Math.max(0, Math.floor(cy - ry)); y <= y1; y++) { const v = (y - cy) / ry, vv = v * v; if (vv <= 1) for (let x = x0; x <= x1; x++) { const u = (x - cx) / rx, d = u * u + vv; if (d <= 1) this.mix(x, y, ramp, k * (.62 - u * .32 - v * .38 - d * .22 + (d < .8 ? .06 : -.12))); } }
  }
  dot(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.set(x, y, c); }
  /* a filled shape shaded along x (dx) and y (dy). For each row: where the edges cross it, and then only the dots in between. */
  poly(pts, ramp, dx = -.5, dy = -.5, base = .5) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const [x, y] of pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const flat = typeof ramp === 'number', wide = x1 - x0 || 1, high = y1 - y0 || 1, left = Math.max(0, Math.floor(x0)), right = Math.min(this.w - 1, Math.floor(x1)), low = Math.min(this.h - 1, y1), n = pts.length, cut = [];
    for (let y = Math.max(0, Math.floor(y0)); y <= low; y++) {
      const Y = y + .5; cut.length = 0; for (let i = 0, j = n - 1; i < n; j = i++) { const p = pts[i], q = pts[j]; if (p[1] > Y !== q[1] > Y) cut.push((q[0] - p[0]) * (Y - p[1]) / (q[1] - p[1]) + p[0]); }
      if (cut.length > 2) cut.sort((a, b) => a - b); const down = dy * ((y - y0) / high - .5);
      for (let c = 0; c + 1 < cut.length; c += 2) { const end = cut[c + 1], one = cut.length === 2 && cut[0] > end, a = one ? end : cut[c], b = one ? cut[0] : end; for (let x = Math.max(left, Math.ceil(a - .5)); x <= right && x + .5 < b; x++) flat ? this.px[y * this.w + x] = ramp : this.mix(x, y, ramp, base + dx * ((x - x0) / wide - .5) + down); }
    }
  }
  line(x0, y0, x1, y1, c, t = 1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) this.set(x0 + (x1 - x0) * i / n + a, y0 + (y1 - y0) * i / n + b, c); }
  /* lay a picture (with -1 as clear) on top, with an outline */
  over(p, ox = 0, oy = 0, edge = 0) {
    const { w, h, px } = p; let a = w, b = -1, c = h, d = -1; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (px[i] >= 0) { if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; d = y; } if (b < 0) return; /* only the part where something was drawn */
    if (edge !== null) { const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && px[y * w + x] >= 0; for (let y = c - 1; y <= d + 1; y++) for (let x = a - 1; x <= b + 1; x++) if (!on(x, y) && (on(x + 1, y) || on(x - 1, y) || on(x, y + 1) || on(x, y - 1) || on(x + 1, y + 1) || on(x - 1, y - 1) || on(x + 1, y - 1) || on(x - 1, y + 1))) this.set(x + ox, y + oy, edge); }
    for (let y = c; y <= d; y++) for (let x = a; x <= b; x++) { const v = px[y * w + x]; if (v >= 0) this.set(x + ox, y + oy, v); }
  }
}
const clear = (w, h) => new Pic(w, h, -1);

/* ---------- letters ---------- */
const FONT = {}; '0:3E5149453E 1:00427F4000 2:4261514946 3:2141454B31 4:1814127F10 5:2745454539 6:3C4A494930 7:0171090503 8:3649494936 9:064949291E A:7E1111117E B:7F49494936 C:3E41414122 D:7F4141221C E:7F49494941 F:7F09090901 G:3E4149497A H:7F0808087F I:00417F4100 J:2040413F01 K:7F08142241 L:7F40404040 M:7F020C027F N:7F0408107F O:3E4141413E P:7F09090906 Q:3E4151215E R:7F09192946 S:4649494931 T:01017F0101 U:3F4040403F V:1F2040201F W:3F4038403F X:6314081463 Y:0708700807 Z:6151494543 !:00005F0000'.split(' ').forEach(s => { FONT[s[0]] = s.slice(2).match(/../g).map(h => parseInt(h, 16)); });
const wide = (s, k, gap = 1) => s.length * (5 * k + gap) - gap;
function text(p, s, x, y, k, ramp, o = {}) {
  s = s.toUpperCase(); const gap = o.gap === undefined ? 1 : o.gap, W = wide(s, k, gap) + 8, H = 7 * k + 2, l = clear(W, H);
  [...s].forEach((c, i) => { const f = FONT[c]; if (f) for (let a = 0; a < 5 * k; a++) for (let b = 0; b < 7 * k; b++) if (f[a / k | 0] >> (b / k | 0) & 1) { const sh = o.slant ? Math.floor((7 * k - b) * o.slant) : 0, X = i * (5 * k + gap) + a + sh; b < Math.max(1, k * .5) && k > 1 ? l.set(X, b, 15) : l.mix(X, b, ramp, 1 - b / (7 * k) * .85); } });
  if (o.shadow !== undefined) { const q = clear(W, H); l.px.forEach((v, i) => { if (v >= 0) q.px[i] = o.shadow; }); p.over(q, x + k, y + k, 0); }
  p.over(l, x, y, 0);
}

/* ---------- the lakes ---------- */
const SKY = { mirrormere: R.dusk, reedmarsh: [3, 2, 10, 14], willowwood: [0, 2, 3, 10], chapel: [0, 1, 3, 11], mistmere: [8, 7, 7, 15], tarn: [1, 9, 13, 14], glass: [9, 11, 15], lyrennis: [0, 1, 9, 3], embers: [0, 4, 12, 14], blackwater: [0, 8, 2, 6], frostmere: [0, 1, 3, 11], starlake: [0, 0, 1, 5], darkness: [0, 0, 0, 8], firstwater: [9, 11, 15, 14] };
const HILL = { mirrormere: R.violet, reedmarsh: R.green, willowwood: [0, 2, 3], chapel: R.night, mistmere: [8, 7, 15], tarn: [1, 8, 7, 15], glass: [3, 11, 15], lyrennis: [0, 1, 3], embers: [0, 0, 4, 6], blackwater: [0, 0, 8], frostmere: [1, 9, 11, 15], starlake: [0, 1, 5], darkness: [0, 0, 0, 8], firstwater: [2, 10, 14] };
const SUN = { mirrormere: 14, reedmarsh: 14, willowwood: 15, chapel: 11, mistmere: 15, tarn: 15, glass: 15, lyrennis: 11, embers: 14, blackwater: 7, frostmere: 15, starlake: 15, darkness: 8, firstwater: 14 };
function scene(id, w = 80, h = 40, seed = 0) {
  if (!SKY[id]) id = 'mirrormere'; const p = new Pic(w, h), r = seeded(id + ':' + seed), Y = Math.round(h * .68), k = Y / 28, sky = SKY[id], hr = HILL[id];
  for (let y = 0; y < Y; y++) for (let x = 0; x < w; x++) p.mix(x, y, sky, (y + .5) / Y + Math.sin(x / 9 + y / 3 + seed) * .035);
  const sx = Math.round(w * (.62 + r() * .2)), sy = Math.round(Y * (.28 + r() * .15)), sr = 4.5 * k;
  if (id === 'starlake' || id === 'frostmere' || id === 'chapel') for (let i = 0; i < w * Y / 34; i++) p.set(r() * w, r() * Y, r() < .3 ? 15 : r() < .5 ? 11 : 7);
  if (id === 'firstwater') for (let a = 0; a < 26; a += 2) p.poly([[sx, sy], [sx + Math.cos(a / 26 * 6.283) * w, sy + Math.sin(a / 26 * 6.283) * w], [sx + Math.cos((a + .9) / 26 * 6.283) * w, sy + Math.sin((a + .9) / 26 * 6.283) * w]].map(q => [cl(q[0], -9, w + 9), cl(q[1], -9, Y)]), [14, 15], 0, 0, .6);
  if (id === 'frostmere') for (let j = 0; j < 3; j++) for (let x = 0; x < w; x++) { const y0 = (4 + j * 4) * k + Math.sin(x / 11 + j * 2 + seed) * 3 * k; for (let y = 0; y < 6 * k; y++) p.mix(x, y0 + y, j % 2 ? [0, 5, 13] : [1, 2, 10, 15], .95 - y / (6 * k)); }
  if (id !== 'darkness') { for (let y = -sr * 1.6; y <= sr * 1.6; y++) for (let x = -sr * 1.6; x <= sr * 1.6; x++) { const d = Math.hypot(x, y) / sr; if (d > 1 && d < 1.6 && (1.6 - d) * 1.1 > BAY[((y + sr * 2) & 3) * 4 + ((x + sr * 2) & 3)]) p.set(sx + x, sy + y, SUN[id]); } p.dot(sx, sy, sr, sr, SUN[id]); if (SUN[id] !== 14) p.dot(sx + sr * .3, sy + sr * .2, sr * .25, sr * .2, 7); }
  if (['mirrormere', 'reedmarsh', 'tarn', 'firstwater', 'blackwater', 'willowwood'].includes(id)) for (let i = 0; i < w / 22; i++) { const x = r() * w, y = 2 + r() * Y * .4, c = id === 'blackwater' ? R.grey : id === 'mirrormere' ? [5, 13, 14] : [7, 15]; for (let j = 0; j < 4; j++) p.ball(x + j * 4 * k, y + (j % 2) * k, 4 * k, 1.6 * k, c, 1.1); }
  const hill = (base, amp, ramp, f) => { const a = r() * 9, b = r() * 9; for (let x = 0; x < w; x++) { const t = Y - base - amp * (.5 + .32 * Math.sin(x / f + a) + .18 * Math.sin(x / (f * .37) + b)); for (let y = Math.floor(t); y < Y; y++) p.mix(x, y, ramp, .85 - (y - t) / (base + amp) * .8 + Math.sin(x / 3 + y) * .06); } };
  hill(3 * k, 9 * k, hr, 15 * k); hill(1 * k, 5 * k, hr.map(c => DIM[c]), 9 * k);
  const each = (gap, f) => { for (let x = r() * gap * k; x < w; x += gap * k * (.7 + r() * .6)) f(Math.round(x)); };
  const spike = (x, b, hh, ramp) => { p.poly([[x - b, Y], [x, Y - hh], [x + b * .3, Y]], ramp, -.3, -.6, .8); p.poly([[x, Y - hh], [x + b * .3, Y], [x + b, Y]], ramp, 0, -.4, .35); };
  ({
    mirrormere() { each(7, x => { const b = (3 + r() * 2) * k, t = (5 + r() * 7) * k, c = r() < .5 ? [0, 4, 6] : [0, 1, 5]; p.poly([[x - b, Y], [x - b, Y - t], [x + b, Y - t], [x + b, Y]], c, -.8, 0, .55); p.poly([[x - b - 1, Y - t], [x, Y - t - 4 * k], [x + b + 1, Y - t]], [0, 4, 12], -.6, 0, .6); for (let y = Y - t + 2 * k; y < Y - 1; y += 3 * k) for (let q = -1; q < 2; q += 2) if (r() < .75) p.dot(x + q * b * .45, y, .6 * k, .8 * k, 14); }); if (seed === 3) return; const x = Math.round(w * .5), q = clear(w, Y); q.poly([[x - 1.2 * k, Y], [x - 1.2 * k, Y - 12 * k], [x + 1.2 * k, Y - 12 * k], [x + 1.2 * k, Y]], R.gold); q.poly([[x, Y - 11 * k], [x - 9 * k, Y - 20 * k], [x - 3 * k, Y - 17 * k], [x, Y - 21 * k], [x + 3 * k, Y - 17 * k], [x + 9 * k, Y - 20 * k]], R.gold, -.6, -.6, .6); p.over(q); },
    reedmarsh() { p.after = () => each(2.2, x => { const t = (8 + r() * 17) * k, l = r() * 5 - 2.5; p.line(x, h, x + l, h - t, r() < .5 ? 2 : 10); if (r() < .6) { p.ball(x + l, h - t, 1.1 * k, 2.8 * k, R.brown); p.line(x + l, h - t - 3 * k, x + l, h - t - 5 * k, 14); } }); },
    willowwood() { each(26, x => { p.poly([[x - 2 * k, Y], [x - k, Y - 14 * k], [x + k, Y - 14 * k], [x + 3 * k, Y]], R.brown); for (let i = -9; i <= 9; i++) { const L = (7 + r() * 9) * k; for (let t = 0; t < 1; t += .05) p.set(x + i * 1.35 * k * Math.min(1, t * 2.4), Y - 21 * k + Math.abs(i) * .4 * k + t * t * L + (t < .4 ? (1 - t * 2.5) * k : 0), r() < .3 ? 14 : i % 2 ? 10 : 2); } p.ball(x, Y - 18 * k, 9 * k, 4 * k, R.green); }); },
    chapel() { const x = Math.round(w * .4), q = clear(w, Y); q.poly([[x - 5 * k, Y], [x - 5 * k, Y - 11 * k], [x + 5 * k, Y - 11 * k], [x + 5 * k, Y]], [0, 1, 8, 3], -.9, 0, .55); q.poly([[x - 6 * k, Y - 11 * k], [x, Y - 24 * k], [x + 6 * k, Y - 11 * k]], [0, 3, 11], -.9, 0, .5); q.dot(x, Y - 6 * k, 2 * k, 3 * k, 14); q.dot(x, Y - 6 * k, k, 2 * k, 12); q.line(x, Y - 27 * k, x, Y - 23 * k, 15); q.line(x - 1.5 * k, Y - 26 * k, x + 1.5 * k, Y - 26 * k, 15); q.poly([[x + 7 * k, Y], [x + 9 * k, Y - 5 * k], [x + 26 * k, Y - 5 * k], [x + 28 * k, Y]], [0, 1, 3], 0, -.8, .5); p.over(q); },
    mistmere() { each(9, x => { const t = (7 + r() * 10) * k; p.poly([[x - 2.4 * k, Y], [x - 1.6 * k, Y - t], [x + 1.5 * k, Y - t - k], [x + 2.6 * k, Y]], [0, 8, 3, 7], -.9, 0, .5); }); for (let y = Y - 9 * k; y < Y; y++) for (let x = 0; x < w; x++) if (BAY[(y & 3) * 4 + (x & 3)] < .45 + .35 * Math.sin(x / 13 + y / 2)) p.set(x, y, y % 3 ? 15 : 11); },
    tarn() { each(24, x => { const t = (16 + r() * 9) * k, b = 13 * k; p.poly([[x - b, Y], [x, Y - t], [x + b, Y]], [0, 1, 8, 7], -1, 0, .5); p.poly([[x - b * .36, Y - t * .64], [x, Y - t], [x + b * .36, Y - t * .64], [x + b * .15, Y - t * .7], [x, Y - t * .58], [x - b * .16, Y - t * .7]], [9, 11, 15], -.6, 0, .8); }); },
    glass() { each(6, x => spike(x, (2 + r() * 3) * k, (6 + r() * 16) * k, [1, 9, 11, 15])); each(17, x => spike(x, 2 * k, (5 + r() * 8) * k, [5, 13, 15])); },
    lyrennis() { each(15, x => { const b = (4 + r() * 4) * k; p.ball(x, Y, b, b * 1.5, [1, 3, 11, 15]); p.line(x, Y - b * 1.5 - 4 * k, x, Y - b * 1.5, 14); p.dot(x, Y - 2 * k, 1.2 * k, 2 * k, 14); }); for (let i = 0; i < w / 4; i++) { const x = r() * w, y = r() * Y; p.set(x, y, 11); p.set(x + 1, y, 15); } each(30, x => { const y = (4 + r() * 10) * k; p.ball(x, y, 3 * k, 1.5 * k, R.fire); p.poly([[x + 2 * k, y], [x + 5 * k, y - 2 * k], [x + 5 * k, y + 2 * k]], 12); p.set(x - 2 * k, y, 0); }); },
    embers() { const x = Math.round(w * .38); p.poly([[x - 24 * k, Y], [x - 4 * k, Y - 20 * k], [x + 4 * k, Y - 20 * k], [x + 24 * k, Y]], [0, 0, 4, 8], -1, 0, .45); for (let j = -1; j < 2; j++) { let q = x + j * 2 * k; for (let y = Y - 20 * k; y < Y; y++) { q += (r() - .5) * 1.6 + j * .5; p.line(q, y, q + k, y, y % 3 ? 12 : 14); } } for (let i = 0; i < 90 * k; i++) { const t = r(); p.set(x + (r() - .5) * (8 + t * 40) * k, Y - 20 * k - t * 10 * k, r() < .5 ? 14 : 12); } p.ball(x, Y - 22 * k, 6 * k, 3 * k, R.fire); },
    blackwater() { each(25, x => { const t = (15 + r() * 7) * k; p.poly([[x - 10 * k, Y - 4 * k], [x + 10 * k, Y - 5 * k], [x + 7 * k, Y + k], [x - 7 * k, Y + k]], [0, 4, 6], 0, -.8, .5); p.line(x, Y - 4 * k, x, Y - t - 3 * k, 6, Math.max(1, k | 0)); p.poly([[x - 6 * k, Y - t], [x + 6 * k, Y - t], [x + 8 * k, Y - t * .5], [x - 5 * k, Y - t * .5]], [0, 8, 7], -.8, 0, .5); p.dot(x + k, Y - t * .76, 1.7 * k, 1.5 * k, 15); p.set(x, Y - t * .76, 0); p.set(x + 2 * k, Y - t * .76, 0); p.poly([[x, Y - t - 3 * k], [x + 5 * k, Y - t - 2 * k], [x, Y - t - k]], 4); }); },
    frostmere() { each(9, x => spike(x, (3 + r() * 4) * k, (5 + r() * 12) * k, [9, 11, 15, 15])); },
    starlake() { let a = [w * .1, Y * .35]; for (let i = 0; i < 5; i++) { const b = [a[0] + (6 + r() * 7) * k, cl(a[1] + (r() - .5) * 12 * k, 3, Y * .7)]; p.line(a[0], a[1], b[0], b[1], 5); p.dot(b[0], b[1], 1.1 * k, 1.1 * k, 14); a = b; } const x = w * .4, y = Y * .3; p.ball(x, y, 5 * k, 5 * k, R.pink); for (let t = -9; t <= 9; t += .25) p.set(x + t * k, y + t * .25 * k + (Math.abs(t) < 5 ? 1.5 * k : 0), 14); },
    darkness() { const x = Math.round(w * .5); p.dot(x, Y - 6 * k, 22 * k, 13 * k, 0); for (let s = -1; s < 2; s += 2) { p.poly([[x + s * 3 * k, Y - 9 * k], [x + s * 10 * k, Y - 13 * k], [x + s * 9 * k, Y - 8 * k]], R.fire, 0, 0, .55); p.dot(x + s * 7 * k, Y - 10 * k, .7 * k, 1.4 * k, 0); } for (let i = -7; i <= 7; i++) p.poly([[x + i * 1.6 * k, Y - 5 * k + Math.abs(i) * -.35 * k], [x + (i + 1) * 1.6 * k, Y - 5 * k + Math.abs(i) * -.35 * k], [x + (i + .5) * 1.6 * k, Y - 1.6 * k]], 7); },
    firstwater() { const x = Math.round(w * .42), q = clear(w, Y); q.poly([[x - 1.3 * k, Y - 7 * k], [x - 1.3 * k, Y - 22 * k], [x, Y - 26 * k], [x + 1.3 * k, Y - 22 * k], [x + 1.3 * k, Y - 7 * k]], [9, 11, 15], -1, 0, .6); q.poly([[x - 5 * k, Y - 7 * k], [x + 5 * k, Y - 7 * k], [x + 5 * k, Y - 5 * k], [x - 5 * k, Y - 5 * k]], R.gold); q.poly([[x - k, Y - 5 * k], [x + k, Y - 5 * k], [x + k, Y - k], [x - k, Y - k]], [4, 6, 12]); q.ball(x, Y - 2 * k, 2.6 * k, 2.4 * k, R.skin); p.over(q); }
  })[id]();
  /* water: the picture above, upside down, darker and rippling */
  for (let y = Y; y < h; y++) { const d = y - Y, sh = Math.round(Math.sin(d * 1.7 + seed) * (1 + d * .25)); for (let x = 0; x < w; x++) { let c = p.get(cl(x + sh, 0, w - 1), Math.max(0, Y - 1 - Math.floor(d * 1.9))); if (id === 'embers') { p.mix(x, y, R.fire, .35 + .35 * Math.sin(x / 5 + y * 1.3) + r() * .2); continue; } if (BAY[(y & 3) * 4 + (x & 3)] < .55) c = DIM[c]; if (r() < .1) c = { blackwater: 8, darkness: 0, willowwood: 3, reedmarsh: 3 }[id] ?? 9; p.set(x, y, c); } if (id !== 'darkness') { const b = 1 + r() * sr * 1.2; for (let x = -b; x < b; x++) if (r() < .75) p.set(sx + x + sh, y, SUN[id]); } }
  if (p.after) p.after(); return p;
}

/* ---------- faces: shape, colour, eyes [how many, size, colour, mood], mouth, extras ---------- */
const F = {
  'a fat marsh rat': ['snout', 'brown', [2, 2.2, 12, 'mad'], 'buck', 'round whisk'], 'a bog leech': ['worm', 'toxic', [0], 'ring', ''], 'a reed sprite': ['long', 'lime', [2, 3.6, 13, 'big'], 'smirk', 'point leaf'], 'a marsh goblin': ['wide', 'green', [2, 3, 14, 'mad'], 'fangs', 'long ring'], 'a snapping turtle': ['snout', 'moss', [2, 2.4, 14, 'mad'], 'beak', 'shell'],
  'Grubbolt the Mudking': ['wide', 'brown', [2, 4.4, 10, 'mad'], 'grin', 'crown long wart'],
  'a grey wolf': ['snout', 'grey', [2, 2.4, 14, 'mad'], 'fangs', 'wolf'], 'a wood bandit': ['round', 'skin', [2, 2.6, 9, 'mad'], 'smirk', 'mask hatgreen'], 'a silk spider': ['spider', 'violet', [8, 1.8, 12, ''], 'fangs', ''], 'a bandit archer': ['long', 'skin', [2, 2.4, 2, 'mad'], 'line', 'hoodgreen'], 'a thornling': ['long', 'green', [2, 2.6, 12, 'mad'], 'zig', 'thorns'],
  'Mother Willow': ['tree', 'brown', [2, 4, 10, 'mad'], 'scream', 'branches'],
  'a drowned acolyte': ['long', 'cyan', [2, 3.4, 15, 'dead'], 'scream', 'hoodblue drip'], 'a crypt eel': ['worm', 'blue', [2, 2, 14, 'mad'], 'fangs', ''], 'a weeping statue': ['long', 'grey', [2, 3, 7, 'dead'], 'line', 'hairgrey tears'], 'a bone sexton': ['skull', 'bone', [2, 4, 12, 'pit'], 'grin', 'hatblack'], 'a pale chorister': ['round', 'bone', [2, 3.4, 0, 'pit'], 'scream', 'hairgold'],
  'Bishop Undertow': ['skull', 'cyan', [2, 4.4, 11, 'pit'], 'grin', 'mitre drip'],
  'a will-o\'-wisp': ['orb', 'lime', [2, 3, 0, 'big'], 'smirk', ''], 'a mist hound': ['snout', 'ice', [2, 2.6, 11, 'mad'], 'fangs', 'wolf'], 'a lost sailor': ['round', 'skin', [2, 2.8, 9, 'dead'], 'line', 'beardgrey hatblue'], 'a fog giant': ['wide', 'grey', [1, 6, 9, 'mad'], 'grin', 'beardwhite'], 'a grey lady': ['long', 'bone', [2, 3, 11, 'dead'], 'line', 'hairgrey'],
  'the Widow of the Mere': ['long', 'ice', [2, 4, 12, 'pit'], 'scream', 'hairblack veil'],
  'a mountain goat': ['snout', 'bone', [2, 2.6, 14, 'goat'], 'line', 'ram beardwhite'], 'a crag eagle': ['bird', 'gold', [2, 3, 14, 'mad'], 'beak', 'feather'], 'a stone troll': ['wide', 'ash', [2, 2.4, 14, 'mad'], 'tusks', 'round wart'], 'a novice monk': ['round', 'skin', [2, 2.4, 6, 'shut'], 'line', 'dotmark'], 'a snow leopard': ['snout', 'bone', [2, 3, 11, 'mad'], 'fangs', 'cat spots whisk'],
  'Old Master Tarn': ['long', 'skin', [2, 2.4, 0, 'shut'], 'smirk', 'beardwhite brows'],
  'a glass hound': ['snout', 'ice', [2, 2.6, 13, 'mad'], 'zig', 'wolf shards'], 'a shardling': ['gem', 'ice', [2, 3, 13, 'mad'], 'zig', ''], 'your reflection': ['round', 'cyan', [2, 3.2, 12, 'mad'], 'grin', 'hairblue'], 'a glassblower': ['round', 'pink', [2, 3, 15, 'big'], 'o', 'point'], 'a prism golem': ['gem', 'pink', [1, 5, 14, 'mad'], 'grin', 'shards'],
  'the Mirror Queen': ['long', 'ice', [2, 3.6, 13, 'mad'], 'smirk', 'crown hairpink shards'],
  'a merfolk sentry': ['long', 'cyan', [2, 3, 14, 'mad'], 'line', 'fins'], 'a kelp gardener': ['kraken', 'green', [2, 3.4, 14, 'big'], 'smirk', ''], 'a pearl merchant': ['wide', 'pink', [2, 3.4, 11, 'big'], 'smirk', 'fins ring'], 'a tide priest': ['long', 'blue', [2, 3, 15, 'dead'], 'scream', 'hoodcyan'], 'a coral knight': ['helm', 'red', [2, 2.4, 11, 'mad'], '', 'plume shards'],
  'Tidelord Ennis': ['round', 'sea', [2, 4, 14, 'mad'], 'grin', 'crown fins beardcyan'],
  'a salamander': ['snout', 'fire', [2, 3, 10, 'goat'], 'fangs', 'fins flames'], 'an ash wraith': ['skull', 'ash', [2, 4, 12, 'pit'], 'scream', 'flames'], 'a cinder raider': ['round', 'red', [2, 3, 14, 'mad'], 'grin', 'viking beardfire'], 'a slag golem': ['gem', 'brown', [2, 3.4, 14, 'mad'], 'grin', 'flames'], 'a fire caller': ['long', 'skin', [2, 3, 12, 'mad'], 'scream', 'hoodred flames'],
  'Cindermaw': ['dragon', 'red', [2, 3.6, 14, 'goat'], 'fangs', 'horns flames'],
  'a blackwater cutthroat': ['round', 'skin', [2, 2.8, 2, 'mad'], 'grin', 'patch bandred'], 'a powder monkey': ['round', 'brown', [2, 3.4, 14, 'big'], 'grin', 'round fuse'], 'a tar hag': ['long', 'toxic', [2, 3, 10, 'mad'], 'buck', 'hatwitch wart hairblack'], 'a deck brute': ['wide', 'skin', [2, 2.2, 12, 'mad'], 'tusks', 'bandblue'], 'a young kraken': ['kraken', 'pink', [2, 4, 14, 'goat'], 'beak', ''],
  'Captain Nevermore': ['skull', 'bone', [2, 4.4, 12, 'pit'], 'grin', 'hatpirate hairred'],
  'an ice wolf': ['snout', 'ice', [2, 2.6, 15, 'mad'], 'fangs', 'wolf shards'], 'a thawed soldier': ['skull', 'ice', [2, 3.4, 11, 'pit'], 'grin', 'viking'], 'an aurora witch': ['long', 'bone', [2, 3.2, 10, 'big'], 'smirk', 'hairgreen hatwitch'], 'a woolly mammoth': ['mammoth', 'brown', [2, 2.4, 14, 'mad'], '', ''], 'a frost carving': ['gem', 'ice', [2, 3, 9, 'dead'], 'line', ''],
  'Jarl Hvit': ['round', 'ice', [2, 3.4, 9, 'mad'], 'line', 'viking beardwhite shards'],
  'a star eater': ['orb', 'violet', [3, 3, 14, 'mad'], 'grin', 'stars'], 'a comet hound': ['snout', 'blue', [2, 3, 15, 'mad'], 'fangs', 'wolf flames'], 'a wish clerk': ['long', 'grey', [2, 3.6, 0, 'specs'], 'line', 'hatblack'], 'a moon moth': ['moth', 'gold', [2, 4, 12, 'big'], '', ''], 'a constellation': ['long', 'night', [2, 2.6, 15, 'mad'], 'line', 'stars'],
  'Polaris Unbound': ['round', 'gold', [2, 4, 9, 'mad'], 'smirk', 'crown stars rays'],
  'a nameless shade': ['hood', 'violet', [2, 2.8, 12, 'mad'], '', ''], 'a linkdead hero': ['helm', 'grey', [2, 2.4, 0, 'dead'], '', 'plume'], 'a grue': ['orb', 'night', [2, 4.4, 14, 'mad'], 'fangs', 'horns'], 'a void scribe': ['hood', 'blue', [1, 4.6, 11, 'mad'], '', 'stars'], 'a corrupted guardian': ['helm', 'toxic', [3, 2.2, 12, 'mad'], '', 'horns glitch'],
  'the Purge': ['skull', 'night', [2, 5.4, 12, 'pit'], 'grin', 'horns flames glitch'],
  'a first beast': ['snout', 'dusk', [3, 2.6, 10, 'mad'], 'fangs', 'ram fins'], 'a river lord': ['helm', 'sea', [2, 2.6, 14, 'mad'], '', 'crown drip'], 'a living legend': ['round', 'skin', [2, 3, 9, 'mad'], 'smirk', 'crown hairgold'], 'a dawn seraph': ['long', 'gold', [2, 3.4, 11, 'dead'], 'line', 'wings rays'], 'an elder tide': ['orb', 'sea', [2, 4, 15, 'dead'], 'scream', 'fins'],
  'the Lady of the Lakes': ['long', 'skin', [2, 3.4, 11, 'big'], 'smirk', 'crown haircyan rays']
};
F.Jack = ['terrier', 'bone', [2, 3, 6, ''], '', ''];
/* Jack is a Boerenfox: a small smooth white farm terrier with black and tan patches. (x, y) is the middle of his head, z his size. */
function terrier(l, x, y, z, o = {}) {
  const X = v => x + v * z, Y = v => y + v * z, WHITE = [8, 7, 15, 15, 15], TAN = [4, 6, 6, 14], BLACK = [0, 0, 8, 8];
  for (const q of [-1, 1]) { const c = q < 0 ? BLACK : TAN, t = o.ears || 0; l.poly([[X(q * 5), Y(-9)], [X(q * 11), Y(-21 + t)], [X(q * 17), Y(-6)]], c, 0, -.5, .6); l.poly([[X(q * 9), Y(-10)], [X(q * 11.4), Y(-17 + t)], [X(q * 14), Y(-7)]], [4, 12, 13], 0, 0, .6); l.poly([[X(q * 8.5), Y(-16 + t)], [X(q * 11), Y(-21 + t)], [X(q * 17), Y(-13 + t)], [X(q * 13), Y(-12 + t)]], c, 0, -.7, .8); }
  l.ball(X(0), Y(0), 14.5 * z, 13 * z, WHITE, 1.15); for (const q of [-1, 1]) { l.ball(X(q * 8.6), Y(-2.5), 6 * z, 8.6 * z, q < 0 ? BLACK : TAN, 1.05); }
  l.poly([[X(-2.4), Y(-12.5)], [X(2.4), Y(-12.5)], [X(4), Y(4)], [X(-4), Y(4)]], WHITE, -.2, 0, .9); l.ball(X(0), Y(8), 8.4 * z, 7.4 * z, WHITE, 1.2); l.dot(X(0), Y(4), 3.2 * z, 2.3 * z, 0); l.set(X(-1), Y(3), 15);
  if (o.asleep) for (const q of [-1, 1]) l.line(X(q * 9.5), Y(-1.5), X(q * 5), Y(-.8), q < 0 ? 7 : 0, Math.max(1, z | 0));
  else for (const q of [-1, 1]) { l.dot(X(q * 7), Y(-2), 3.3 * z, 3.4 * z, 0); l.dot(X(q * 7), Y(-2), 2.5 * z, 2.7 * z, 6); l.dot(X(q * 7), Y(-2), 1.6 * z, 1.8 * z, 0); l.dot(X(q * 7 - 1), Y(-3), .9 * z, .9 * z, 15); }
  if (z > .7 && !o.asleep) { l.line(X(0), Y(6), X(0), Y(9), 8); l.poly([[X(-5.5), Y(9)], [X(5.5), Y(9)], [X(3.4), Y(13.4)], [X(-3.4), Y(13.4)]], 0); l.poly([[X(-2.4), Y(10.4)], [X(2.6), Y(10.4)], [X(2.4), Y(17)], [X(-1.6), Y(17)]], [5, 12, 13, 13], -.3, -.5, .7); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) l.set(X(q * (4.4 + i * .8)), Y(5.4 + i), 8); }
}
F.Victoria = ['long', 'ice', [2, 3.2, 13, 'big'], 'smirk', 'hairwhite rays crown collar']; F.Death = ['skull', 'bone', [2, 4, 13, 'pit'], 'grin', 'hoodblue stars'];
/* people and creatures from the quests */
Object.assign(F, (typeof module !== 'undefined' && module.exports ? require('./quests.js') : root.LAKES_QUESTS).FACES);
const RACE = { human: ['round', 'skin', [2, 3, 9, ''], 'smirk', ''], elf: ['long', 'skin', [2, 3.2, 10, ''], 'smirk', 'point hairgold'], dwarf: ['wide', 'skin', [2, 2.8, 9, 'mad'], 'line', 'beardfire'], halfling: ['round', 'skin', [2, 3.4, 6, ''], 'grin', 'round hairred'], troll: ['wide', 'green', [2, 2.6, 12, 'mad'], 'tusks', 'long'], lakeborn: ['long', 'cyan', [2, 3.4, 14, ''], 'smirk', 'fins'], unliving: ['long', 'ash', [2, 3.4, 14, 'dead'], 'line', 'hairblack'] };
const GARB = { warrior: 'viking', thief: 'mask hoodgreen', cleric: 'mitre', mage: 'hatwitch', psionicist: 'rays dotmark', lakewarden: 'leaf' };
const HUE = { green: R.green, blue: R.blue, cyan: R.cyan, red: R.red, black: [0, 0, 8], grey: R.grey, white: R.bone, gold: R.gold, pink: R.pink, fire: R.fire };
const BACK = { mirrormere: [0, 4, 6], reedmarsh: [0, 2, 3], willowwood: [0, 2], chapel: [0, 1, 3], mistmere: [0, 8, 3], tarn: [0, 1, 9], glass: [0, 1, 5], lyrennis: [0, 1, 3], embers: [0, 4, 6], blackwater: [0, 8, 4], frostmere: [0, 1, 9], starlake: [0, 1, 5], darkness: [0, 0, 5], firstwater: [1, 9, 13] };
function face(name, area) {
  const W = 64, H = 48, rnd = seeded(name), bg = BACK[area] || BACK.mirrormere, p = new Pic(W, H); let s = F[name]; const you = name.split(':'); if (you[0] === 'you' && RACE[you[1]]) { s = RACE[you[1]].slice(); s[4] += ' ' + (GARB[you[2]] || ''); }
  if (!s) s = ['helm', ['red', 'blue', 'gold', 'green', 'pink'][name.length % 5], [2, 2.4, 14, 'mad'], '', name.length % 2 ? 'plume' : 'horns'];
  const [shape, hue, [n, er, ec, mood], mouth, more] = s, c = R[hue], x = more.split(' '), has = k => x.includes(k), tail = k => { const f = x.find(v => v.startsWith(k)); return f && HUE[f.slice(k.length)]; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = Math.atan2(j - 24, i - 32); p.mix(i, j, bg, .95 - Math.hypot(i - 32, (j - 24) * 1.2) / 44 + Math.sin(a * 12) * .16); }
  if (has('rays')) for (let a = 0; a < 16; a++) p.poly([[32, 22], [32 + Math.cos(a * .3927) * 60, 22 + Math.sin(a * .3927) * 60], [32 + Math.cos(a * .3927 + .16) * 60, 22 + Math.sin(a * .3927 + .16) * 60]], [6, 14, 15], 0, 0, .55);
  if (has('stars')) for (let i = 0; i < 60; i++) p.set(rnd() * W, rnd() * H, rnd() < .5 ? 15 : 14);
  if (has('flames')) for (let i = 0; i < W; i += 1) { const t = 14 + Math.sin(i * .7) * 6 + Math.sin(i * .23 + 1) * 8 + rnd() * 5; for (let j = 0; j < t; j++) p.mix(i, H - 1 - j, [0, 4, 12, 14, 15], 1 - j / t); }
  if (shape === 'terrier') { const l = clear(W, H); l.poly([[21, 32], [43, 32], [52, 48], [12, 48]], [8, 7, 15, 15], -.5, -.3, .75); l.poly([[43, 34], [52, 48], [41, 48]], [4, 6, 14], 0, -.4, .5); for (let a = 0; a < 6.283; a += .02) for (const d of [0, 1]) l.set(32 + Math.cos(a) * (14 + d), 5 + Math.sin(a) * (3.4 + d * .6), d ? 14 : 15); terrier(l, 32, 22, 1); l.poly([[19, 38], [45, 38], [40, 43], [33, 48], [31, 48], [24, 43]], R.blue, -.5, -.5, .6); for (const [x, y] of [[25, 40], [30, 41], [35, 40], [40, 40], [32, 45]]) l.set(x, y, 15); l.dot(32, 38, 2.4, 2, 14); p.over(l); return p; }
  const b = clear(W, H), f = clear(W, H), two = g => { g(-1); g(1); }; let rx = 17, ry = 18, cy = 25;
  if (shape === 'long') { rx = 13; ry = 20; } if (shape === 'wide') { rx = 23; ry = 16; cy = 28; } if (shape === 'snout' || shape === 'dragon') { rx = 16; ry = 13; cy = 20; } if (shape === 'orb') { rx = ry = 19; cy = 24; } if (shape === 'kraken') { rx = 15; ry = 17; cy = 18; } if (shape === 'worm') { rx = 11; ry = 11; cy = 17; } if (shape === 'spider') { rx = 13; ry = 11; cy = 24; } if (shape === 'skull') { rx = 16; ry = 14; cy = 19; }
  let ey = cy - 2, ex = rx * .45, my = cy + ry * .48, mw = rx * .6;
  /* behind the head */
  if (has('wings')) two(q => { for (let i = 0; i < 6; i++) b.poly([[32 + q * 10, 30], [32 + q * 31, 4 + i * 6], [32 + q * 27, 11 + i * 6]], [7, 15, 14], 0, 0, .6 - i * .06); });
  if (has('shell')) b.ball(32, 22, 29, 20, R.green); if (has('shell')) for (let i = 0; i < 7; i++) b.line(8 + i * 8, 6, 12 + i * 7, 38, 2);
  if (has('fins')) two(q => { for (let i = 0; i < 4; i++) b.poly([[32 + q * rx * .8, cy - 6 + i * 3], [32 + q * (rx + 13 - i * 2), cy - 13 + i * 7], [32 + q * rx * .8, cy + 2 + i * 3]], i % 2 ? R.fire : R.pink, 0, -.5, .6); });
  const hair = tail('hair'); if (hair) { b.ball(32, cy - 1, rx + 6, ry + 4, hair); two(q => b.poly([[32 + q * (rx - 2), cy], [32 + q * (rx + 7), cy], [32 + q * (rx + 9), 47], [32 + q * (rx - 4), 47]], hair, 0, -.6, .5)); for (let i = 0; i < 16; i++) { const X = 32 + (rnd() < .5 ? -1 : 1) * (rx + rnd() * 7); b.line(X, cy - 4, X + rnd() * 4 - 2, 47, hair[1]); } }
  const hood = tail('hood'); if (hood || shape === 'hood') { const h = hood || c; b.poly([[32, -3], [32 + rx + 9, 16], [32 + rx + 15, 48], [32 - rx - 15, 48], [32 - rx - 9, 16]], h, -.7, -.3, .55); if (shape === 'hood') b.dot(32, 24, 13, 17, 0); }
  if (has('wolf') || has('cat')) two(q => { b.poly([[32 + q * 5, 12], [32 + q * (has('cat') ? 14 : 13), has('cat') ? 1 : -2], [32 + q * 18, 17]], c, 0, -.4, .55); b.poly([[32 + q * 9, 11], [32 + q * 13, 4], [32 + q * 15, 14]], [4, 12, 13]); });
  if (has('round')) two(q => { b.ball(32 + q * (rx + 1), cy - ry * .55, 7, 7, c); b.ball(32 + q * (rx + 1), cy - ry * .55, 4, 4, [4, 12, 13], .8); });
  if (has('long') || has('point')) two(q => { const L = has('long') ? 13 : 8; b.poly([[32 + q * (rx - 3), cy - 8], [32 + q * (rx + L), cy - 13], [32 + q * (rx - 2), cy + 4]], c, 0, -.6, .6); b.poly([[32 + q * rx, cy - 6], [32 + q * (rx + L - 4), cy - 11], [32 + q * rx, cy]], [4, 12]); });
  if (has('ring')) b.ball(32 + rx + 6, cy + 1, 3, 3, R.gold);
  if (has('horns') || has('viking')) two(q => { for (let t = 0; t < 1; t += .04) { const a = 4.2 * (1 - t) + .6; b.ball(32 + q * (rx * .7 + 13 * Math.sin(t * 2)), cy - ry * .7 - t * 13, a, a, R.bone, 1 - t * .1); } });
  if (has('ram')) two(q => { for (let t = 0; t < 5; t += .12) { const a = 4.4 - t * .6; b.ball(32 + q * (17 + Math.cos(t + 3.6) * (8 - t)), 13 + Math.sin(t + 3.6) * (9 - t), a, a, t % .5 < .25 ? R.brown : R.bone); } });
  if (has('thorns') || has('shards') || has('feather') || has('leaf')) for (let i = 0; i < 13; i++) { const a = Math.PI * (1.02 + i / 12 * .96), g = has('shards') ? R.ice : has('leaf') ? R.green : has('feather') ? R.brown : R.moss, L = has('leaf') ? 9 : 6 + rnd() * 7; b.poly([[32 + Math.cos(a - .12) * rx, cy + Math.sin(a - .12) * ry], [32 + Math.cos(a) * (rx + L), cy + Math.sin(a) * (ry + L)], [32 + Math.cos(a + .12) * rx, cy + Math.sin(a + .12) * ry]], g, -.4, -.4, .65); }
  if (has('branches')) for (let i = 0; i < 26; i++) { const X = 5 + i * 2.2; for (let t = 0; t < 1; t += .04) b.set(X + (X - 32) * t * .25, 3 + t * (20 + rnd() * 14) + Math.abs(X - 32) * .1, i % 3 ? 10 : 2); }
  if (shape === 'moth') two(q => { b.ball(32 + q * 17, 16, 15, 14, R.gold); b.ball(32 + q * 14, 35, 11, 10, R.pink); b.dot(32 + q * 19, 15, 5, 5, 4); b.dot(32 + q * 19, 15, 2.6, 2.6, 15); b.line(32 + q * 3, 10, 32 + q * 9, 0, 15); });
  if (shape === 'spider') for (let i = 0; i < 4; i++) two(q => { const kx = 32 + q * (20 + i), ky = 6 + i * 7; b.line(32 + q * 8, 22 + i * 2, kx, ky, 5, 2); b.line(kx, ky, 32 + q * 30, 24 + i * 7, 13, 2); });
  if (shape === 'kraken') for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 9; for (let t = 0; t < 1; t += .03) { const X = 32 + a * (.4 + t * .9) + Math.sin(t * 7 + i) * 3, z = 4.5 * (1 - t * .7); b.ball(X, 28 + t * 21, z, z, c); if ((t * 33 | 0) % 6 === 0) b.set(X, 29 + t * 21, 15); } }
  if (shape === 'worm') for (let t = 0; t < 1; t += .025) { const z = 11 - t * 2; b.ball(32 + Math.sin(t * 5) * 15, 19 + t * 30, z, z * .8, (t * 40 | 0) % 4 === 0 ? c.map(v => DIM[v]) : c); }
  if (shape === 'round' || shape === 'long' || shape === 'wide' || shape === 'helm' || shape === 'gem') { const u = hood || (shape === 'helm' ? c : [0, 1, 5, 13]); f.poly([[32 - 8, 36], [32 + 8, 36], [32 + rx + 12, 48], [32 - rx - 12, 48]], u, -.7, -.2, .5); }
  if (shape === 'dragon' || shape === 'snout') b.poly([[18, 26], [46, 26], [54, 48], [10, 48]], c, -.7, -.5, .35);
  /* the head */
  if (shape === 'gem') { f.poly([[32, 3], [49, 15], [46, 36], [32, 45], [18, 36], [15, 15]], c, -.8, -.4, .55); f.poly([[32, 3], [32, 45], [18, 36], [15, 15]], c, .2, -.4, .75); f.poly([[32, 3], [40, 16], [32, 24], [24, 16]], c, -.2, -.4, .95); f.poly([[46, 36], [32, 45], [32, 30]], c, 0, -.4, .25); }
  else if (shape === 'helm') { f.poly([[17, 18], [22, 7], [32, 3], [42, 7], [47, 18], [46, 36], [37, 43], [27, 43], [18, 36]], c, -.9, -.4, .6); f.poly([[20, 18], [44, 18], [42, 26], [34, 25], [33, 40], [31, 40], [30, 25], [22, 26]], 0); for (let i = 0; i < 4; i++) { f.set(23 + i * 2, 33 + i, 0); f.set(41 - i * 2, 33 + i, 0); } f.line(32, 4, 32, 16, 15); ey = 21; ex = 6; }
  else if (shape === 'tree') { f.poly([[19, 48], [21, 8], [27, 3], [37, 3], [43, 8], [46, 48]], c, -.8, -.2, .55); for (let i = 0; i < 22; i++) { const X = 21 + rnd() * 23; f.line(X, 6 + rnd() * 20, X + rnd() * 3 - 1, 20 + rnd() * 26, rnd() < .4 ? 14 : 4); } ey = 20; ex = 7; my = 34; mw = 7; }
  else if (shape === 'mammoth') { b.ball(14, 24, 11, 15, c); b.ball(50, 24, 11, 15, c); f.ball(32, 18, 17, 17, c); f.ball(32, 6, 9, 6, R.brown); for (let t = 0; t < 1; t += .03) f.ball(32 + Math.sin(t * 4) * 3, 24 + t * 25, 5 - t * 2, 4, (t * 33 | 0) % 3 ? c : c.map(v => DIM[v])); two(q => { for (let t = 0; t < 1; t += .04) f.ball(32 + q * (9 + Math.sin(t * 3) * 10), 29 + t * 15 - t * t * 8, 3 - t * 2, 3 - t * 2, R.bone); }); ey = 17; ex = 9; }
  else if (shape === 'moth') { f.ball(32, 20, 8, 9, R.brown); f.ball(32, 36, 5, 12, [4, 6, 14]); ey = 18; ex = 5; }
  else if (shape !== 'hood') { f.ball(32, cy, rx, ry, c); if (shape === 'skull') { f.poly([[22, 27], [42, 27], [40, 42], [24, 42]], c, -.7, -.3, .6); my = 36; mw = 8; ey = 20; ex = 7.4; } }
  if (shape === 'hood') { ey = 22; ex = 5.5; }
  if (shape === 'snout' || shape === 'dragon') { const z = shape === 'dragon' ? 1.25 : 1; f.ball(32, 33, 10.5 * z, 11 * z, c, 1.08); mouth !== 'beak' && f.dot(32, 27, 4, 2.6, 0); if (mouth !== 'beak') f.set(31, 26, 15); if (shape === 'dragon') two(q => f.dot(32 + q * 4, 26, 1.6, 1.2, 12)); my = 36; mw = 8 * z; ey = 17; ex = 8; }
  if (shape === 'bird') { ey = 21; ex = 8; }
  if (has('spots')) for (let i = 0; i < 26; i++) { const X = 18 + rnd() * 28, Y = 8 + rnd() * 24; if (f.get(X, Y) > 0) f.dot(X, Y, 1.4, 1, 8); }
  if (has('wart')) for (let i = 0; i < 5; i++) f.ball(32 + (rnd() - .5) * rx * 1.5, cy + (rnd() - .2) * ry, 1.8, 1.8, [2, 10, 14]);
  if (has('mask')) f.poly([[32 - rx, ey - 4], [32 + rx, ey - 4], [32 + rx, ey + 4], [32 - rx, ey + 4]], [0, 0, 8]);
  /* nose */
  if (['round', 'long', 'wide', 'gem'].includes(shape) && n !== 1) { f.poly([[32, ey + 1], [35, ey + 8], [29, ey + 8]], c, .8, 0, .35); f.set(30, ey + 8, c[0]); f.set(34, ey + 8, c[0]); } if (shape === 'skull') f.poly([[32, ey + 3], [35, ey + 9], [29, ey + 9]], 0);
  /* eyes */
  const eye = (X, Y, q) => {
    if (mood === 'shut') { f.line(X - er - 1, Y, X + er + 1, Y, 0); f.line(X - er, Y + 1, X + er, Y + 1, c[1]); return; }
    if (mood === 'pit') { f.dot(X, Y, er + .6, er + .8, 0); f.ball(X, Y, er * .5, er * .5, [ec === 0 ? 0 : 4, ec, 15]); return; }
    if (mood === 'specs') { f.dot(X, Y, er + 2, er + 2, 0); f.dot(X, Y, er + 1, er + 1, 11); f.line(X - 2, Y + 1, X + 1, Y - 2, 15); return; }
    f.dot(X, Y, er + 1.2, er + 1, 0); f.dot(X, Y, er, er, mood === 'dead' ? 11 : 15); if (mood === 'dead') return void f.dot(X, Y, er * .3, er * .3, 9);
    f.dot(X, Y, er * .72, er * .72, ec); mood === 'goat' ? f.line(X, Y - er + 1, X, Y + er - 1, 0) : f.dot(X, Y, er * .36, er * .36, 0); f.set(X - er * .4, Y - er * .5, 15);
    if (mood === 'mad') f.poly([[X - q * (er + 2), Y + .5], [X - q * (er + 2), Y - er - 2], [X + q * (er + 2.5), Y - er - 3], [X + q * (er + 2.5), Y - er + .4]], shape === 'helm' ? 0 : c, 0, -.4, .3);
  };
  if (n === 1) eye(32, ey, 1); if (n === 2) two(q => eye(Math.round(32 + q * ex), ey, q)); if (n === 3) { two(q => eye(Math.round(32 + q * ex), ey, q)); f.dot(32, ey - er * 2.4, er + 1, er + 1, 0); f.dot(32, ey - er * 2.4, er, er, ec); f.dot(32, ey - er * 2.4, 1, er * .7, 0); } if (n === 8) for (let i = 0; i < 4; i++) two(q => { f.dot(32 + q * (2.4 + i * 2.6), 21 - (i % 2) * 4, er, er, ec); f.set(31 + q * (2.4 + i * 2.6), 20 - (i % 2) * 4, 15); });
  if (has('patch')) { f.dot(32 + ex, ey, 5, 4.4, 0); f.line(32 - rx * .8, ey - 11, 32 + ex, ey - 2, 0); }
  if (has('brows')) two(q => f.poly([[32 + q * 3, ey - 4], [32 + q * 14, ey - 7], [32 + q * 17, ey + 3], [32 + q * 11, ey - 3]], R.bone)); if (has('dotmark')) for (let i = 0; i < 6; i++) f.set(28 + i % 3 * 4, cy - ry + 5 + (i / 3 | 0) * 3, 4);
  /* mouth */
  const beard = tail('beard'); if (beard) { f.poly([[32 - rx * .95, cy + 2], [32 - rx * .4, cy + 8], [32 + rx * .4, cy + 8], [32 + rx * .95, cy + 2], [32 + rx * .7, 44], [36, 47], [32, 52], [27, 47], [32 - rx * .7, 44]], beard, -.6, -.5, .6); for (let i = 0; i < 14; i++) { const X = 32 + (rnd() - .5) * rx * 1.4; f.line(X, cy + 10 + rnd() * 4, X + rnd() * 2 - 1, 46, beard[1]); } }
  const M = ({
    grin() { f.dot(32, my, mw + 2, 5.4, 0); f.dot(32, my, mw + .6, 4, 15); for (let i = -mw; i <= mw; i += 3) f.line(32 + i, my - 4, 32 + i, my + 4, 8); f.line(32 - mw, my, 32 + mw, my, 0); },
    fangs() { f.dot(32, my + 1, mw + 1, 4.6, 0); f.dot(32, my + 3, mw * .6, 2, 12); for (let i = -2; i < 3; i++) if (i) f.poly([[32 + i * mw * .36 - 1.5, my - 3], [32 + i * mw * .36 + 1.6, my - 3], [32 + i * mw * .36, my + (i % 2 ? 1 : 3)]], 15); two(q => f.poly([[32 + q * mw * .55 - 1.2, my + 5], [32 + q * mw * .55 + 1.2, my + 5], [32 + q * mw * .55, my + 1]], 15)); },
    tusks() { f.line(32 - mw, my, 32 + mw, my, 0, 2); two(q => f.poly([[32 + q * mw * .8 - 2, my + 1], [32 + q * mw * .8 + 2, my + 1], [32 + q * (mw * .8 + 1), my - 8]], R.bone, 0, 0, .7)); },
    scream() { f.dot(32, my + 1, mw * .62, 6.4, 0); f.dot(32, my + 4, mw * .4, 2.6, 4); f.line(32 - mw * .35, my - 4, 32 + mw * .35, my - 4, 15); },
    o() { f.dot(32, my, 3, 3, 0); f.line(32, my, 32, 47, 11, 2); f.ball(32, 45, 4, 3, R.ice); },
    smirk() { for (let i = -mw; i <= mw; i++) f.line(32 + i, my + 1.6 - (i / mw) ** 2 * 3 - i * .08, 32 + i, my + 2.4 - (i / mw) ** 2 * 2.4 - i * .08, Math.abs(i) > mw - 1 ? 0 : 4); f.line(32 - mw * .5, my + 1, 32 + mw * .5, my + 1, 12); },
    line() { f.line(32 - mw * .7, my, 32 + mw * .7, my, 0); f.line(32 - mw * .5, my + 1, 32 + mw * .5, my + 1, c[1]); },
    buck() { f.dot(32, my + 1, mw * .7, 3.4, 0); f.poly([[29, my - 2], [35, my - 2], [35, my + 5], [29, my + 5]], 15); f.line(32, my - 2, 32, my + 4, 8); },
    beak() { f.poly([[23, 24], [32, 21], [41, 24], [37, 33], [32, 41], [28, 33]], R.gold, -.8, -.3, .65); f.line(26, 30, 38, 30, 0); },
    zig() { for (let i = -mw; i < mw; i += 3) { f.poly([[32 + i, my - 3], [35 + i, my - 3], [33.5 + i, my + 2]], 15); f.poly([[32 + i, my + 4], [35 + i, my + 4], [33.5 + i, my]], 11); } },
    ring() { f.dot(32, 17, 10, 10, 0); f.dot(32, 17, 9, 9, 4); for (let a = 0; a < 14; a++) f.poly([[32 + Math.cos(a * .449 - .16) * 9, 17 + Math.sin(a * .449 - .16) * 9], [32 + Math.cos(a * .449 + .16) * 9, 17 + Math.sin(a * .449 + .16) * 9], [32 + Math.cos(a * .449) * 4, 17 + Math.sin(a * .449) * 4]], 15); f.dot(32, 17, 3, 3, 0); }
  })[mouth]; if (M && !(beard && mouth === 'line')) M();
  /* in front */
  if (has('whisk')) two(q => { for (let i = -1; i < 2; i++) f.line(32 + q * 7, 31 + i * 2, 32 + q * 22, 30 + i * 5, 15); });
  if (has('tears') || has('drip')) for (let i = 0; i < 9; i++) { const X = has('tears') ? 32 + (i % 2 ? 1 : -1) * ex + (i % 3 - 1) : 14 + rnd() * 36, Y = has('tears') ? ey + 3 + i : 6 + rnd() * 24; f.line(X, Y, X, Y + 5 + rnd() * 6, rnd() < .4 ? 15 : 11); }
  const top = cy - ry, H0 = (k, col, brim) => { f.poly([[32 - rx * .75, top + 5], [32 - rx * .7, top - 5], [32 + rx * .7, top - 6], [32 + rx * .75, top + 5]], col, -.7, -.4, .6); f.poly([[32 - rx - brim, top + 6], [32 + rx + brim, top + 6], [32 + rx + brim - 3, top + 9], [32 - rx - brim + 3, top + 9]], col, -.5, 0, .5); };
  if (has('hatgreen')) { H0(0, R.green, 5); f.poly([[44, top + 5], [53, top - 6], [48, top + 6]], R.red); } if (has('hatblack')) { H0(0, [0, 8, 7], 4); f.line(32 - rx * .7, top + 4, 32 + rx * .7, top + 4, 4, 2); } if (has('hatblue')) H0(0, R.blue, 2);
  if (has('hatwitch')) { f.poly([[32 - rx * .8, top + 6], [38, top - 14], [32 + rx * .8, top + 6]], R.violet, -.7, 0, .6); f.poly([[32 - rx - 9, top + 6], [32 + rx + 9, top + 6], [32 + rx, top + 10], [32 - rx, top + 10]], R.violet); f.line(32 - rx * .7, top + 4, 32 + rx * .7, top + 4, 14, 2); }
  if (has('hatpirate')) { f.poly([[8, 13], [18, 3], [32, 0], [46, 3], [56, 13], [44, 11], [32, 13], [20, 11]], [0, 0, 8], 0, -.6, .6); f.line(9, 12, 20, 10, 14); f.line(20, 10, 32, 12, 14); f.line(32, 12, 44, 10, 14); f.line(44, 10, 55, 12, 14); f.dot(32, 5, 3, 2.6, 15); f.set(31, 5, 0); f.set(33, 5, 0); }
  if (has('mitre')) { f.poly([[21, 12], [20, 3], [32, -8], [44, 3], [43, 12]], R.gold, -.7, 0, .6); f.line(32, 0, 32, 10, 4, 2); f.line(27, 4, 37, 4, 4, 2); }
  if (has('crown')) { f.poly([[32 - rx * .85, top + 7], [32 - rx, top - 5], [32 - rx * .5, top + 1], [32, top - 8], [32 + rx * .5, top + 1], [32 + rx, top - 5], [32 + rx * .85, top + 7]], R.gold, -.5, -.6, .65); for (const [q, col] of [[-.55, 12], [0, 11], [.55, 10]]) f.dot(32 + q * rx, top + 4, 1.6, 1.6, col); }
  if (has('circlet')) { for (let i = -12; i <= 12; i++) f.line(32 + i, cy - 9 - (1 - (i / 12) ** 2) * 3, 32 + i, cy - 8 - (1 - (i / 12) ** 2) * 3, 14); f.dot(32, cy - 11, 2, 2.4, 11); f.set(31, cy - 12, 15); two(q => { f.line(32 + q * 3, ey - 5, 32 + q * 9, ey - 6, 4); f.line(32 + q * 9, ey - 3, 32 + q * 12, ey - 5, 0); }); f.ball(32, my + 1, 4.4, 1.8, [4, 12, 13]); f.line(29, my + 1, 35, my, 4); f.set(36, my - 1, 4); }
  if (has('collar')) { two(q => f.poly([[32 + q * 5, 42], [32 + q * 26, 48], [32 + q * 4, 48]], R.bone)); f.line(32, 43, 32, 47, 14); f.line(30, 45, 34, 45, 14); }
  if (has('viking')) { f.poly([[32 - rx, top + 9], [32 - rx * .8, top], [32, top - 4], [32 + rx * .8, top], [32 + rx, top + 9]], R.grey, -.8, -.3, .65); f.line(32 - rx, top + 8, 32 + rx, top + 8, 14, 2); f.line(32, top - 3, 32, ey + 5, 7, 2); }
  for (const [k, col] of [['bandred', R.red], ['bandblue', R.blue]]) if (has(k)) { f.poly([[32 - rx, top + 10], [32 - rx * .75, top], [32, top - 2], [32 + rx * .75, top], [32 + rx, top + 10]], col, -.7, -.3, .6); for (let i = 0; i < 9; i++) f.dot(22 + i * 5 % 22, top + 2 + i * 3 % 7, .8, .8, 15); f.poly([[32 + rx - 2, top + 8], [32 + rx + 9, top + 13], [32 + rx + 5, top + 19]], col); }
  if (has('plume')) for (let t = 0; t < 1; t += .03) f.ball(32 + t * 17, 4 - Math.sin(t * 3) * 3 + t * 16, 4 - t * 2, 4 - t * 2, R.fire);
  if (has('fuse')) { f.ball(32, 6, 6, 5, [0, 0, 8, 7]); f.line(35, 2, 40, 0, 7); f.dot(41, 1, 2, 2, 14); } if (has('veil')) for (let j = 0; j < 48; j++) for (let i = 12; i < 52; i++) if ((i + j) % 5 === 0 && f.get(i, j) >= 0) f.set(i, j, 7);
  p.over(b); p.over(f);
  if (has('glitch')) for (let i = 0; i < 9; i++) { const y = rnd() * H | 0, s = (rnd() * 16 - 8) | 0, row = Array.from({ length: W }, (_, x) => p.get((x + s + W) % W, y)); row.forEach((v, x) => p.set(x, y, v)); }
  if (mood && mood !== 'x' && shape === 'orb') for (let i = 0; i < 40; i++) { const a = rnd() * 6.283, d = 20 + rnd() * 12; p.set(32 + Math.cos(a) * d, 24 + Math.sin(a) * d, c[2]); }
  return p;
}

/* ---------- big moments ---------- */
function logo(w = 80, h = 46) {
  const p = scene('mirrormere', w, h, 3);
  if (w >= 270) { const k = w >= 330 ? 3 : 3; const W = wide('LAKES OF LEGENDS', k, 1); const x = Math.round((w - W) / 2); text(p, 'LAKES', x, h * .16, k, R.ice, { shadow: 1, slant: .2 }); text(p, 'OF', x + 6 * (5 * k + 1), h * .16, k, R.gold, { shadow: 4, slant: .2 }); text(p, 'LEGENDS', x + 9 * (5 * k + 1), h * .16, k, R.fire, { shadow: 5, slant: .2 }); }
  else { const k = w >= 120 ? 3 : 2, W = wide('LEGENDS', k, 0) + (k > 2 ? 4 : 0), x = Math.max(1, Math.round((w - W) / 2)); text(p, 'LAKES', x, 2, k, R.ice, { shadow: 1, gap: 0 }); text(p, 'OF', x + wide('LAKES', k, 0) + 4, 2 + 7 * (k - 1), 1, R.gold, { shadow: 4 }); text(p, 'LEGENDS', x, 5 + 7 * k, k, R.fire, { shadow: 5, gap: 0 }); }
  return p;
}
function banner(s, ramp, sub) { const p = new Pic(80, sub ? 32 : 22), r = seeded(s); for (let y = 0; y < p.h; y++) for (let x = 0; x < 80; x++) p.mix(x, y, ramp.map(c => DIM[c]), .75 - Math.abs(y - p.h / 2) / p.h * 1.3 + Math.sin(x / 5 + y / 2) * .12); for (let i = 0; i < 40; i++) p.set(r() * 80, r() * p.h, 15); const k = wide(s, 2, 1) <= 74 ? 2 : 1; text(p, s, Math.round((80 - wide(s, k, 1)) / 2), k > 1 ? 3 : 7, k, ramp, { shadow: ramp[1] }); if (sub) text(p, sub, Math.round((80 - wide(sub, 1, 1)) / 2), 22, 1, R.bone); return p; }
function death() { const p = new Pic(80, 48); for (let y = 0; y < 48; y++) for (let x = 0; x < 80; x++) p.mix(x, y, [0, 0, 4], y / 60 + Math.sin(x / 7) * .1); const f = face('a bone sexton', 'embers'), m = clear(64, 34), g = clear(40, 40); g.ball(20, 14, 16, 14, R.bone); g.poly([[10, 22], [30, 22], [28, 34], [12, 34]], R.bone); for (const q of [-1, 1]) { g.dot(20 + q * 7, 15, 5, 5, 0); g.dot(20 + q * 7, 15, 1.6, 1.6, 12); } g.poly([[20, 18], [23, 24], [17, 24]], 0); for (let i = 0; i < 6; i++) g.line(12 + i * 3.2, 28, 12 + i * 3.2, 33, 0); p.over(g, 20, 1); for (let i = 0; i < 80; i += 1) { const t = 3 + Math.abs(Math.sin(i * .9)) * 5 + (i % 7 === 0 ? 7 : 0); for (let y = 0; y < t; y++) p.set(i, y, y > t - 2 ? 12 : 4); } text(p, 'SLAIN', 12, 32, 2, R.red, { shadow: 8 }); return p; }
/* the prayer for Jack. p: 0 to 1, how far; f: seconds, for movement; rise: 0 to 1, his waking */
function prayer(o, w = 80, h = 48) {
  const P = cl(o.p || 0), f = o.f || 0, up = cl(o.rise || 0), p = new Pic(w, h), Y = Math.round(h * .66), k = h / 60, cx = Math.round(w / 2), r = seeded('prayer'), wave = (a, b) => Math.sin(f * a + b);
  const night = [0, 0, 1, 5], dawn = [1, 5, 13, 14], beam = (3 + P * 13 + up * 26) * k;
  for (let y = 0; y < Y; y++) for (let x = 0; x < w; x++) { const t = (y + .5) / Y; p.mix(x, y, P > BAY[((y >> 1) & 3) * 4 + ((x >> 1) & 3)] * 1.25 ? dawn : night, t * (.75 + P * .2) + Math.sin(x / 11 + f * .25) * .03); }
  for (let i = 0; i < w * Y / 60; i++) { const x = r() * w, y = r() * Y * .8, b = r() * 6.3; if (wave(1.5, b) > -.4 + P) p.set(x, y, r() < .3 ? 11 : 15); }
  for (let x = 0; x < w; x++) { const t = Y - (5 + 3 * Math.sin(x / 13 + 1) + 2 * Math.sin(x / 5)) * k; for (let y = Math.floor(t); y < Y; y++) p.set(x, y, P > .7 && y < t + 1 ? 13 : (x + y) % 3 ? 0 : 1); }
  for (let y = Y; y < h; y++) for (let x = 0; x < w; x++) p.mix(x, y, P > .5 ? [1, 5, 13, 14] : [0, 1, 9], .22 + .2 * Math.sin(x / 6 + y * 1.4 + f * 1.3) + P * .15);
  /* turning rays, then the pillar of light */
  const ry = Y - 13 * k; if (P > .55 || up) for (let a = 0; a < 14; a++) { const q = a / 14 * 6.283 + f * .12, L = (P - .4) * w * .7 + up * w; for (let d = 9 * k; d < L; d += .8) { const x = cx + Math.cos(q) * d, y = ry + Math.sin(q) * d * .8; if (y < Y && BAY[(y & 3) * 4 + (x & 3)] < .5) p.set(x, y, a % 2 ? 14 : 15); } }
  if (P > .18) for (let y = 0; y < Y + 3 * k; y++) { const b = beam * cl((P - .18) * 3) * (.45 + y / Y * .75); for (let x = -b; x <= b; x++) if ((1 - Math.abs(x) / b) * (.35 + P * .8) + wave(3, y / 4) * .08 > BAY[(y & 3) * 4 + ((x + 64) & 3)]) p.set(cx + x, y, Math.abs(x) < b * .4 ? 15 : 14); }
  /* a small island */
  p.ball(cx, Y + 9 * k, 40 * k, 9 * k, [0, 2, 10], .9); for (let x = -38; x <= 38; x += 2) p.line(cx + x * k, Y + 1 * k + Math.abs(x) * .1 * k, cx + x * k + wave(1.2, x), Y - 1 * k + Math.abs(x) * .1 * k, x % 4 ? 2 : 10);
  /* people kneeling: q is the side they are on */
  const kneel = (q, hair, robe) => { const l = clear(w, h), x = cx + q * 24 * k, y = Y + 5 * k, n = wave(1.1, q) * .5 * k, X = v => x - q * v * k; l.poly([[X(-9), y], [X(-4), y - 13 * k], [X(4), y - 14 * k], [X(6), y - 5 * k], [X(8), y]], robe, -.5, -.5, .6); l.ball(x, y - 17 * k + n, 5.4 * k, 5.8 * k, hair); l.poly([[X(-5), y - 17 * k + n], [X(1), y - 17 * k + n], [X(-1), y - 7 * k], [X(-7), y - 7 * k]], hair, 0, -.6, .6); l.ball(X(2), y - 16 * k + n, 3.8 * k, 4.4 * k, R.skin); l.line(X(3), y - 16 * k + n, X(4), y - 16 * k + n, 0); l.poly([[X(1), y - 11 * k], [X(8), y - 13 * k], [X(9), y - 15 * k], [X(10), y - 11 * k], [X(3), y - 7 * k]], robe, 0, -.6, .8); l.ball(X(9.5), y - 14.5 * k, 1.6 * k, 2.4 * k, R.skin); p.over(l, 0, 0, 0); };
  if (o.mind) { const l = clear(w, h), y = Y + 4 * k - (cl((P - .6) * 2) * 6 + up * 16) * k + wave(.9, 0) * k; for (const q of [-1, 1]) l.poly([[cx, y - 4 * k], [cx + q * 15 * k, y], [cx + q * 11 * k, y + 3.4 * k], [cx, y + 2 * k]], R.violet, 0, -.5, .5); l.poly([[cx - 8 * k, y], [cx - 6 * k, y - 15 * k], [cx + 6 * k, y - 15 * k], [cx + 8 * k, y]], R.violet, -.5, -.4, .55); l.ball(cx, y - 20 * k, 5.2 * k, 6 * k, R.ash); for (const q of [-1, 1]) l.dot(cx + q * 2 * k, y - 20 * k, .9 * k, .7 * k, 14); l.ball(cx, y - 9 * k, (1 + P * 2.4) * k, (1 + P * 2.4) * k, R.sun, 1.2); p.over(l); return p; }
  kneel(-1, R.brown, R.blue); if (o.vic !== false) kneel(1, R.ice, R.violet);
  /* Jack: lying on his side, floating, jumping up */
  const j = clear(w, h), lift = up ? 0 : cl((P - .7) * 3.4) * 9 * k + (P > .7 ? wave(1.6, 0) * k : 0), FUR = [8, 7, 15, 15], TAN = [4, 6, 14], INK = [0, 0, 8], t1 = Math.max(1, k | 0);
  if (up < .5) { const y = Y + 1 * k - lift - up * 10 * k, tw = P > .55 ? wave(5, 0) * k : 0;
    j.line(cx + 9 * k, y - 4 * k, cx + 13.5 * k, y - 6.5 * k + tw, 15, t1 + 1); for (const [a, b] of [[-3, -5.5], [-1, -3], [6, 4], [8, 6.5]]) j.poly([[cx + a * k, y - 2 * k], [cx + (a + 2) * k, y - 2 * k], [cx + (b + 1.4) * k, y + 3.4 * k], [cx + (b - .4) * k, y + 3.4 * k]], FUR, 0, -.4, .75);
    j.ball(cx + 2 * k, y - 3.4 * k, 9.5 * k, 4.6 * k, FUR, 1.15); j.ball(cx + 5 * k, y - 5 * k, 4 * k, 2.8 * k, INK); j.ball(cx - .5 * k, y - 5.6 * k, 2.6 * k, 1.9 * k, TAN); terrier(j, cx - 9 * k, y - 3 * k, .42 * k, { asleep: 1, ears: 5 }); j.line(cx - 6 * k, y - 0 * k, cx - 4.4 * k, y - 5 * k, 9, t1); }
  else { const y = Y + 3 * k - Math.abs(wave(6, 0)) * 5 * k * (1 - up * .4), a = wave(6, 1) * k, g = wave(16, 0) * 3 * k;
    j.line(cx + 5 * k, y - 8 * k, cx + 10 * k + g, y - 14 * k, 15, t1 + 1); for (const q of [-1, 1]) j.poly([[cx + q * 2 * k, y - 6 * k], [cx + q * 6 * k, y - 6 * k], [cx + q * 6.4 * k, y], [cx + q * 3 * k, y]], FUR, 0, -.3, .75);
    j.ball(cx, y - 9 * k, 6.4 * k, 7.6 * k, FUR, 1.15); j.ball(cx + 3.6 * k, y - 7 * k, 2.8 * k, 3.6 * k, TAN); for (const q of [-1, 1]) { j.poly([[cx + q * 3 * k, y - 14 * k], [cx + q * 6 * k, y - 12 * k], [cx + q * 11 * k, y - 17 * k + a * q], [cx + q * 9 * k, y - 19 * k + a * q]], FUR, 0, -.4, .8); j.ball(cx + q * 10.2 * k, y - 18 * k + a * q, 1.9 * k, 1.7 * k, FUR, 1.2); }
    terrier(j, cx, y - 20.5 * k, .52 * k); j.poly([[cx - 4.6 * k, y - 14.4 * k], [cx + 4.6 * k, y - 14.4 * k], [cx, y - 10 * k]], R.blue, -.5, -.3, .7); }
  p.over(j, 0, 0, 0);
  /* a halo over him, candles in front, sparks going up */
  if (P > .4) for (let a = 0; a < 6.283; a += .05) if (a / 6.283 < (P - .4) * 1.8) p.set(cx + Math.cos(a + f) * 15 * k, ry - lift * .5 - (up ? 18 * k : 0) + Math.sin(a + f) * 3 * k, BAY[(a * 9 & 15)] > .5 ? 14 : 15);
  const N = 12; for (let i = 0; i < N; i++) { const q = (i - (N - 1) / 2) / ((N - 1) / 2), x = cx + q * 36 * k, y = Y + 12 * k - q * q * 4 * k, lit = Math.abs(i * 5 % N) < P * (N - .5) + .6; p.poly([[x - 1.2 * k, y], [x - 1.2 * k, y - 5 * k], [x + 1.2 * k, y - 5 * k], [x + 1.2 * k, y]], R.bone, -.7, 0, .7); if (lit) { const z = wave(7, i * 2) * .5 * k; p.ball(x, y - 7 * k, 3.2 * k, 2.6 * k, [4, 12], .7); p.ball(x + z * .5, y - 7.6 * k + z, 1.2 * k, 2.4 * k, R.sun, 1.2); } else p.set(x, y - 5.5 * k, 8); }
  for (let i = 0; i < 12 + P * 70 + up * 80; i++) { const s = .05 + r() * .09, t = (r() + f * s * (1 + up * 2)) % 1, x = cx + (r() - .5) * w * (.35 + P * .5) + wave(1, i) * 2 * k; p.set(x, h - t * h * 1.05, i % 5 === 0 ? 11 : i % 3 ? 14 : 15); }
  if (o.rise > 0 && o.rise < .16) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (BAY[(y & 3) * 4 + (x & 3)] > o.rise * 6.5) p.set(x, y, 15);
  return p;
}
/* Jack finishes something. f: 0 to 1, how far; the background is left open, so that it can fly over the text */
function finish(o, w = 80, h = 40) {
  const f = o.f === undefined ? .55 : o.f, p = clear(w, h), k = h / 90, r = seeded(o.move + o.kills), cx = w / 2, cy = h * .5, hot = o.boss ? [R.fire, R.gold, R.pink] : [[1, 9, 11, 15], R.gold, R.pink], pop = Math.min(1, f * 5), out = cl((f - .8) * 5);
  /* the burst */
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + r() * .1, L = (.35 + r() * .75) * w * .52 * pop, b = a + .035 + r() * .05; p.poly([[cx, cy], [cx + Math.cos(a) * L, cy + Math.sin(a) * L * .6], [cx + Math.cos(b) * L, cy + Math.sin(b) * L * .6]], [[4, 12, 14], [1, 9, 11], [5, 13, 15]][i % 3], 0, 0, .75 - out * .7); }
  /* three claws */
  if (f > .12) for (const q of [-1, 0, 1]) { const t = cl((f - .12) * 6), x0 = cx + (q * 22 + 34) * k, x1 = cx + (q * 22 - 34) * k; p.poly([[x0, 3 * k], [x0 + (x1 - x0) * t + 3 * k, 3 * k + (h - 6 * k) * t], [x0 + (x1 - x0) * t * .5 - 5 * k, 3 * k + (h - 6 * k) * t * .5]], [12, 14, 15, 15], 0, 0, .9); }
  /* the dog himself flies through it */
  const X = -16 * k + cl(f * 1.25) * (w + 32 * k), Y = 34 * k - Math.sin(cl(f * 1.25) * 3.14) * 8 * k, l = clear(w, h); for (let i = 1; i < 9; i++) { const c = [11, 9, 14, 13][i % 4]; for (const v of [-9, -3, 3, 9]) p.line(X - (10 + i * 6) * k, Y + v * k, X - (14 + i * 6) * k, Y + v * k, c, Math.max(1, k | 0)); }
  terrier(l, X, Y, 1.05 * k); for (let a = 0; a < 6.283; a += .06) l.set(X + Math.cos(a) * 12 * k, Y - 24 * k + Math.sin(a) * 3 * k, a % 1 > .5 ? 14 : 15); p.over(l, 0, 0, 0);
  /* the name of the move, in letters as large as fit, and the count below */
  const put = (s, y, most, ramp, shake) => { const z = Math.max(1, Math.min(most, Math.floor((w - 4) / (s.length * 5.5)))), gap = z > 1 ? 2 : s.length * 6 < w ? 1 : 0; text(p, s, Math.round((w - wide(s, z, gap)) / 2) + shake, Math.round(y), z, ramp, { shadow: 4, gap }); return z; };
  const big = put(o.move + '!', h * .51, Math.max(1, Math.round(4 * k)), hot[(f * 14 | 0) % 3], f < .3 ? Math.round(Math.sin(f * 90) * 2 * k) : 0); put((o.boss && w > 120 ? 'BOSS DOWN  ' : '') + `KILL ${o.kills} FOR JACK`, h - (big > 3 ? 10 : Math.max(9, 18 * k)), big > 3 ? 1 : Math.max(1, Math.round(2 * k)), R.gold, 0);
  return p;
}
/* the alarm: Jack has fainted */
function faint(o, w = 80, h = 48) {
  const f = o.f || 0, p = new Pic(w, h), k = Math.min(h / 110, w / 200), on = Math.sin(f * 9) > -.2, cx = w / 2, b = Math.max(3, Math.round(9 * k));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p.mix(x, y, [0, 4, 4, 12], .16 + .42 * Math.hypot((x - cx) / w, (y - h * .6) / h) + (on ? .14 : 0) + Math.sin(y * .7 + f * 6) * .04);
  const edge = (x, y) => p.set(x, y, (x + y + f * 26 | 0) % (b * 2) < b ? 14 : 0); for (let x = 0; x < w; x++) for (let i = 0; i < b; i++) { edge(x, i); edge(x, h - 1 - i); } for (let y = 0; y < h; y++) for (let i = 0; i < b; i++) { edge(i, y); edge(w - 1 - i, y); }
  const put = (s, y, z, ramp) => text(p, s, Math.round((w - wide(s, z, z > 1 ? 2 : 1)) / 2), Math.round(y), z, ramp, { shadow: 4, gap: z > 1 ? 2 : 1 }), fit = (s, most) => Math.max(1, Math.min(most, Math.floor((w - 2 * b - 6) / (s.length * 5 + (s.length - 1) * .5)))), a = fit('!! JACK !!', Math.max(1, Math.round(4 * k))), c = fit('HAS FAINTED', Math.max(1, Math.round(3 * k)));
  put('!! JACK !!', b + 2, a, on ? [14, 14, 15] : R.fire); put('HAS FAINTED', h - b - 3 - 7 * c, c, on ? [12, 15, 15] : [4, 12, 12]);
  /* flat on his back, four paws up, stars around his head */
  const l = clear(w, h), y = b + 2 + 7 * a + (h - 2 * b - 5 - 7 * a - 7 * c) * .66, z = Math.min(k, (h - 2 * b - 7 * a - 7 * c) / 44), FUR = [8, 7, 15, 15], T = Math.sin(f * 5) * z; l.line(cx + 26 * z, y + 4 * z, cx + 36 * z, y + 1 * z, 15, Math.max(1, Math.round(3 * z)));
  for (const [q, c] of [[-4, 0], [4, 1], [16, 1], [23, 0]]) { l.poly([[cx + (q - 2.4) * z, y], [cx + (q + 2.4) * z, y], [cx + (q + 2) * z + T * (c ? 1 : -1), y - 17 * z], [cx + (q - 2) * z + T * (c ? 1 : -1), y - 17 * z]], FUR, -.4, 0, .75); l.ball(cx + q * z + T * (c ? 1 : -1), y - 17 * z, 2.8 * z, 2.4 * z, FUR, 1.2); }
  l.ball(cx + 10 * z, y + 2 * z, 20 * z, 9 * z, FUR, 1.15); l.ball(cx + 18 * z, y + 3 * z, 7 * z, 5 * z, [0, 0, 8]); l.ball(cx + 4 * z, y + 5 * z, 5 * z, 3.4 * z, [4, 6, 14]); terrier(l, cx - 17 * z, y + 1 * z, .85 * z, { asleep: 1, ears: 6 }); l.poly([[cx - 19 * z, y + 12 * z], [cx - 15 * z, y + 12 * z], [cx - 15.4 * z, y + 18 * z], [cx - 18.6 * z, y + 18 * z]], [12, 13], 0, 0, .6); p.over(l);
  for (let i = 0; i < 6; i++) { const q = i * 1.047 + f * 2.6, X = cx - 17 * z + Math.cos(q) * 21 * z, Y = y - 16 * z + Math.sin(q) * 5 * z, s = Math.max(1, Math.round(1.6 * z)); p.line(X - s, Y, X + s, Y, i % 2 ? 14 : 15); p.line(X, Y - s, X, Y + s, i % 2 ? 14 : 15); }
  return p;
}
const ARMS = typeof module !== 'undefined' && module.exports ? require('./weapons.js') : root.LAKES_ARMS, GEAR = typeof module !== 'undefined' && module.exports ? require('./gear.js') : root.LAKES_GEAR;
const weapon = (o, w = 160, h = 64) => ARMS.draw(o, w, Math.min(h, Math.round(w * .4)), { Pic, R, BAY, clear, cl, seeded });
function draw(o, w, h) {
  switch (o.t) { case 'scene': return scene(o.id, w, h, o.seed || 0); case 'face': return face(o.name, o.area); case 'logo': return logo(w, h); case 'death': return death(); case 'scream': return banner('BANSHEE', R.dusk, 'SCREAM'); case 'prayer': return prayer(o, w, h); case 'finish': return finish(o, w, h); case 'faint': return faint(o, w, h); case 'weapon': return weapon(o, w, h); case 'gear': return GEAR.sheet(o, w, { Pic, clear, cl, seeded }); case 'piece': return GEAR.icon(o, w, { Pic, clear, cl, seeded }); case 'banner': return banner(o.s, R[o.ramp] || R.fire, o.sub); } return new Pic(2, 2);
}
/* for telnet: two dots per character */
const FG = [30, 34, 32, 36, 31, 35, 33, 37, 90, 94, 92, 96, 91, 95, 93, 97];
function ansi(p) { let o = ''; for (let y = 0; y < p.h; y += 2) { let last = ''; for (let x = 0; x < p.w; x++) { const a = Math.max(0, p.get(x, y)), b = Math.max(0, p.get(x, y + 1)), c = `\x1b[${FG[a]};${FG[b] + 10}m`; if (c !== last) { o += c; last = c; } o += a === b ? ' ' : '\u2580'; } o += '\x1b[0m\r\n'; } return o; }
const api = { PAL, Pic, draw, ansi, faces: F, scenes: Object.keys(SKY) };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LAKES_ART = api;
})(typeof self !== 'undefined' ? self : this);
