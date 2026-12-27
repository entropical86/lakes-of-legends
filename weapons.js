/* The six weapons of Eternal Chaos: one for each class, and the only weapon you will ever hold.
   Each is drawn from scratch and then dressed by the orbs melded into it: crimson burns, azure coils
   around it as water, verdant grows on it, golden writes runes and lays bands, umbral smokes and watches. */
(function (root) {
'use strict';
const ARMS = {
  warrior: { kind: 'Greatsword', name: 'Greatsword of Eternal Chaos', plain: 'a notched old greatsword', lore: 'It was forged to end a war between two lakes. It ended the war, one of the lakes, and the argument about whose fault that was. It has been bored ever since.' },
  thief: { kind: 'Daggers', name: 'Twin Daggers of Eternal Chaos', plain: 'a pair of dull daggers', lore: 'Two blades cut from one shadow. They were stolen from a locked room that had never had a door, and the thief was never found, because the daggers did not mention it.' },
  cleric: { kind: 'Warhammer', name: 'Warhammer of Eternal Chaos', plain: 'a cracked temple hammer', lore: 'It hung in a drowned chapel as the clapper of the great bell. Clerics shed no blood with a blade. The hammer has always felt that this leaves a great deal of room.' },
  mage: { kind: 'Grimoire', name: 'Grimoire of Eternal Chaos', plain: 'a grimoire with blank pages', lore: 'Every mage who owned it wrote one page and tore out another. It opens where it likes, reads itself aloud in thunderstorms, and bites.' },
  psionicist: { kind: 'Staff', name: 'Staff of Eternal Chaos', plain: 'a sleeping crystal staff', lore: 'The crystal is an eye that has not decided whose. It was never carved: somebody thought of it, very hard, a thousand and one years ago, and it has been thinking back.' },
  lakewarden: { kind: 'Trident', name: 'Trident of Eternal Chaos', plain: 'a mossy fishing trident', lore: 'The first warden pulled it from the bottom of the first lake. Something down there was still holding the other end, and let go politely.' }
};
const LOOK = { crimson: 'burns', azure: 'is wrapped in living water', verdant: 'is overgrown with vines that flower', golden: 'is banded with gold and written with runes', umbral: 'trails violet shadow, and the shadow has eyes' };
const AGES = [[100, 'Apocalyptic'], [75, 'Sundering'], [50, 'Howling'], [25, 'Restless'], [10, 'Waking']];

/* What does not move is worked out once: how far every dot is from the weapon, and the weapon itself. Only the last few are kept. */
const kept = new Map(), keep = (key, make) => { let v = kept.get(key); if (!v) { if (kept.size > 11) kept.delete(kept.keys().next().value); kept.set(key, v = make()); } return v; };

/* o: {kind, melds: {colour: n}, rank, f: seconds}. The design is 160 x 64 and scales to any width. */
function draw(o, w, h, { Pic, R, BAY, clear, cl, seeded }) {
  const k = w / 160, p = new Pic(w, h), M = o.melds || {}, rank = o.rank || 0, r = seeded(o.kind + 'x'), full = rank >= 100, f = o.f || 0;
  const RAMP = { crimson: [0, 4, 12, 14, 15], azure: [1, 9, 11, 15], verdant: [0, 2, 10, 14], golden: [0, 6, 14, 15], umbral: [0, 5, 13, 15] }, CORE = { crimson: R.red, azure: R.blue, verdant: R.green, golden: R.gold, umbral: R.pink };
  const has = c => M[c] ? .3 + .7 * Math.min(1, M[c] / 35) : 0, on = Object.keys(RAMP).filter(c => M[c]).sort((a, b) => M[b] - M[a]), main = on[0], awake = !!main;
  const gem = awake ? CORE[main] : [0, 8, 7, 7], glow = awake ? RAMP[main] : [0, 0, 8], steel = awake ? [1, 9, 11, 11, 15] : [0, 8, 7, 7], wood = awake ? [0, 4, 6, 14] : [0, 8, 6], gold = awake ? R.gold : [0, 8, 6, 7];
  const poly = (l, pts, ramp, a, b, c) => l.poly(pts.map(q => [q[0] * k, q[1] * k]), ramp, a, b, c), ball = (l, x, y, a, b, ramp, s) => l.ball(x * k, y * k, Math.max(.7, a * k), Math.max(.7, b * k), ramp, s), dot = (l, x, y, a, b, c) => l.dot(x * k, y * k, Math.max(.6, a * k), Math.max(.6, b * k), c), line = (l, a, b, c, d, col, t = 1) => l.line(a * k, b * k, c * k, d * k, col, Math.max(1, Math.round(t * k)));
  /* where things are: spines run from the grip to the head */
  const G = { Staff: { s: [[8, 38, 116, 32]], head: [130, 31, 12] }, Greatsword: { s: [[42, 32, 150, 32]], head: [36, 32, 6] }, Daggers: { s: [[36, 19, 146, 15], [24, 46, 134, 50]], head: [84, 32, 5] }, Warhammer: { s: [[8, 36, 112, 32]], head: [126, 32, 9] }, Grimoire: { s: [[46, 11, 114, 11], [46, 54, 114, 54]], head: [80, 32, 10] }, Trident: { s: [[6, 36, 108, 32]], head: [108, 32, 6] } }[o.kind];
  const [hx, hy, hr] = G.head, at = (s, t) => { const a = Math.atan2(s[3] - s[1], s[2] - s[0]); return [s[0] + (s[2] - s[0]) * t, s[1] + (s[3] - s[1]) * t, -Math.sin(a), Math.cos(a)]; }, len = s => Math.hypot(s[2] - s[0], s[3] - s[1]);

  /* the air around it: rays and mist in the colours it has eaten */
  const reach = awake ? 26 + rank * .75 : 16;
  const far = keep([o.kind, w, h].join(), () => {
    const d = new Float64Array(w * h), turn = new Float64Array(w * h), near = new Float64Array(w * h);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const X = x / k, Y = y / k; let n = 1e9; for (const s of G.s) { const L = len(s), t = cl(((X - s[0]) * (s[2] - s[0]) + (Y - s[1]) * (s[3] - s[1])) / L / L), q = at(s, t); n = Math.min(n, Math.hypot(X - q[0], Y - q[1])); } near[i] = n; d[i] = Math.hypot(X - hx, (Y - hy) * 1.25); turn[i] = Math.atan2(Y - hy, X - hx); }
    return { d, turn, near };
  });
  const tints = on.map(c => [0, 0, c === 'azure' ? 1 : c === 'golden' ? 6 : RAMP[c][1]]), dark = [0, 0, 0, 8], rays = rank > 40 ? 14 : 9, wide = awake ? 15 + rank * .1 : 9;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const d = far.d[i], a = far.turn[i], ramp = on.length ? tints[Math.floor(((a / 6.2832 + .5) * on.length * 2 + .001) % on.length)] : dark;
    const ray = awake && d < reach * 1.6 ? Math.max(0, Math.cos(a * rays + f * .4)) * .3 * (1 - d / (reach * 1.6)) : 0; p.mix(x, y, ramp, .8 * Math.max(.95 - d / reach, .85 - far.near[i] / wide) + Math.max(0, ray));
  }
  for (let i = 0; i < 40 + rank; i++) p.set(r() * w, r() * h, r() < .25 ? 15 : r() < .5 && awake ? glow[2] : 8);
  /* umbral: smoke that curls away behind the weapon, and looks back */
  const U = has('umbral'); if (U) { const l = clear(w, h), n = Math.round(3 + U * 6); for (let i = 0; i < n; i++) { const s = G.s[i % G.s.length], q = at(s, .1 + .85 * i / n), up = i % 2 ? 1 : -1, L = 14 + U * 16; for (let t = 0; t < 1; t += .02) { const z = 3.6 * (1 - t) + .5; ball(l, q[0] - t * 13 + Math.sin(t * 6 + i + f) * 4, q[1] + up * (3 + t * L), z, z, [0, 1, 5, 13], .95 - t * .35); } } p.over(l, 0, 0, null); for (let i = 0; i < Math.round(U * 5); i++) { const s = G.s[i % G.s.length], q = at(s, .16 + i * .17), y = q[1] + (i % 2 ? 1 : -1) * (13 + i % 3 * 3); if (y > 4 && y < 60) { dot(p, q[0] - 6, y, 5.4, 3.2, 0); dot(p, q[0] - 6, y, 4.4, 2.3, 13); dot(p, q[0] - 6, y, 2.4, 2.2, 14); dot(p, q[0] - 6, y, .7, 2.2, 0); } } }
  /* water and vines wind around: the far half is drawn first, the near half after the weapon */
  const wind = (l, front) => { for (const [c, ph, n] of [['azure', 0, 0], ['verdant', 3.14, 1]]) { const v = has(c); if (!v) continue; for (const s of G.s) { const L = len(s), amp = (o.kind === 'Greatsword' ? 8.5 : 5.5) + v * 2, T = L / (o.kind === 'Daggers' ? 19 : 17) * 3.1416, end = .25 + v * .72; for (let t = .02; t < end; t += .35 / L) { const a = t * T + ph + (n ? 0 : f * 1.5), z = Math.cos(a); if (z > 0 !== front) continue; const q = at(s, t), d = Math.sin(a) * amp, x = q[0] + q[2] * d, y = q[1] + q[3] * d, th = (n ? .75 : 1.1 + v * .5); ball(l, x, y, th, th, n ? R.green : [1, 9, 11, 15], front ? 1.15 : .7); } } } };
  const back = clear(w, h); wind(back, false); p.over(back);

  /* ---------- the weapon itself ---------- */
  const l = keep([o.kind, w, h, main, full].join(), () => {
  const l = clear(w, h), shaft = (x0, y0, x1, y1, t) => { poly(l, [[x0, y0 - t], [x1, y1 - t], [x1, y1 + t], [x0, y0 + t]], wood, .15, -.9, .75); for (let i = 0; i < 1; i += .045) { const x = x0 + (x1 - x0) * i, y = y0 + (y1 - y0) * i; line(l, x, y - t, x + 2.2, y + t, awake ? 4 : 8); } }, band = (x, y, t, ramp = gold) => { poly(l, [[x - 1.7, y - t], [x + 1.7, y - t], [x + 1.7, y + t], [x - 1.7, y + t]], ramp, 0, -.9, .85); };
  const curve = (pts, ramp, a0, a1) => { for (let t = 0; t <= 1; t += .015) { const u = 1 - t, x = u * u * u * pts[0][0] + 3 * u * u * t * pts[1][0] + 3 * u * t * t * pts[2][0] + t * t * t * pts[3][0], y = u * u * u * pts[0][1] + 3 * u * u * t * pts[1][1] + 3 * u * t * t * pts[2][1] + t * t * t * pts[3][1], z = a0 + (a1 - a0) * t; ball(l, x, y, z, z, ramp, 1.05); } };
  const eye = (x, y, z) => { ball(l, x, y, z + 1.6, z + 1.6, gold); ball(l, x, y, z, z, full ? [4, 13, 11, 14, 15] : gem, 1.15); if (awake) { dot(l, x, y, z * .3, z * .82, 0); dot(l, x, y, z * .1, z * .5, 15); } dot(l, x - z * .42, y - z * .46, z * .2, z * .16, awake ? 15 : 7); };
  const blade = (s, base, t0, wide, tip) => { const a = at(s, t0), b = at(s, tip), e = at(s, 1), P = (q, d) => [q[0] + q[2] * d, q[1] + q[3] * d]; poly(l, [P(a, -wide), P(b, -wide * .8), [e[0], e[1]], P(b, wide * .8), P(a, wide)], steel, .25, -.7, .7); poly(l, [P(a, -wide), P(b, -wide * .8), [e[0], e[1]], P(b, 0), P(a, 0)], steel, .1, -.5, 1); const c = at(s, tip * .97); line(l, a[0], a[1], c[0], c[1], awake ? glow[Math.min(2, glow.length - 1)] : 8, 1.4); };
  if (o.kind === 'Staff') {
    shaft(8, 38, 114, 32.6, 2.3); ball(l, 7, 38, 4.4, 4.4, gold); ball(l, 7, 38, 2, 2, gem); for (const t of [.12, .38, .42, .78, .82, .97]) band(8 + 106 * t, 38 - 5.4 * t, 3.4);
    curve([[112, 32], [112, 12], [126, 6], [146, 9]], gold, 3, .8); curve([[112, 32], [112, 54], [126, 58], [146, 53]], gold, 3, .8); curve([[118, 18], [108, 12], [106, 6], [111, 2]], gold, 1.8, .6); curve([[118, 46], [108, 52], [106, 58], [111, 62]], gold, 1.8, .6);
    eye(hx, hy, 11.5);
  } else if (o.kind === 'Greatsword') {
    blade(G.s[0], 0, .02, 6.6, .84); shaft(12, 32, 34, 32, 2.4); band(14, 32, 3.2); band(24, 32, 3.2); ball(l, 9, 32, 4.6, 4.6, gold); ball(l, 9, 32, 2.2, 2.2, gem);
    curve([[36, 32], [40, 20], [40, 12], [49, 6]], gold, 3.6, 1); curve([[36, 32], [40, 44], [40, 52], [49, 58]], gold, 3.6, 1); curve([[40, 25], [46, 22], [50, 23], [54, 26]], gold, 2, .7); curve([[40, 39], [46, 42], [50, 41], [54, 38]], gold, 2, .7); eye(36, 32, 5);
  } else if (o.kind === 'Daggers') {
    for (const s of G.s) { const g = at(s, .14), e = at(s, -.17), d = 1; blade(s, 0, .16, 4.4, .8); shaft(e[0], e[1], g[0], g[1], 2.2); ball(l, e[0], e[1], 3.4, 3.4, gold); ball(l, e[0], e[1], 1.6, 1.6, gem); curve([[g[0], g[1]], [g[0] + g[2] * 5, g[1] + g[3] * 5], [g[0] + g[2] * 9, g[1] + g[3] * 9], [g[0] + g[2] * 10 + 6, g[1] + g[3] * 10]], gold, 2.4, .8); curve([[g[0], g[1]], [g[0] - g[2] * 5, g[1] - g[3] * 5], [g[0] - g[2] * 9, g[1] - g[3] * 9], [g[0] - g[2] * 10 + 6, g[1] - g[3] * 10]], gold, 2.4, .8); ball(l, g[0], g[1], 2.6, 2.6, gem); }
    eye(hx, hy, 5.4);
  } else if (o.kind === 'Warhammer') {
    shaft(8, 36, 112, 32, 2.5); ball(l, 7, 36, 4, 4, gold); for (const t of [.1, .3, .34, .9]) band(8 + 104 * t, 36 - 4 * t, 3.6); const hs = awake ? [0, 8, 7, 7, 15] : [0, 8, 7, 7];
    poly(l, [[114, 15], [138, 15], [141, 17], [141, 48], [138, 50], [114, 50], [111, 48], [111, 17]], hs, -.5, -.5, .85); for (const [y, q] of [[16, -1], [49, 1]]) { poly(l, [[107, y], [145, y], [148, y + q * 7], [104, y + q * 7]], hs, -.5, -.4 * q, .8); poly(l, [[108, y - 1], [144, y - 1], [144, y + 1], [108, y + 1]], gold, -.3, 0, .8); }
    for (const q of [-1, 1]) for (let i = 0; i < 3; i++) dot(l, 119 + i * 7, 32 + q * 12.5, 1.5, 1.5, awake ? glow[2] : 8); poly(l, [[141, 27], [156, 32], [141, 37]], gold, 0, -.6, .8); eye(hx, hy, 8.5);
  } else if (o.kind === 'Grimoire') {
    poly(l, [[41, 7], [116, 7], [119, 10], [119, 57], [44, 57], [41, 54]], [7, 15, 15], -.4, 0, .9); for (let y = 9; y < 57; y += 2.4) line(l, 113, y, 118, y, 8); const lea = awake ? [0, 1, 5, 5, 13] : [0, 8, 6]; poly(l, [[40, 6], [114, 6], [114, 55], [40, 55]], lea, -.45, -.45, .85); poly(l, [[40, 6], [48, 6], [48, 55], [40, 55]], lea, .5, -.3, .4); for (const y of [13, 24, 37, 48]) poly(l, [[39, y - 1.4], [49, y - 1.4], [49, y + 1.4], [39, y + 1.4]], gold, 0, -.5, .85);
    for (const [a, b, c, d] of [[52, 10, 110, 10], [52, 51, 110, 51], [52, 10, 52, 51], [110, 10, 110, 51]]) line(l, a, b, c, d, awake ? 14 : 7); for (const [x, y, a, b] of [[114, 6, -1, 1], [114, 55, -1, -1], [51, 6, 1, 1], [51, 55, 1, -1]]) { poly(l, [[x, y], [x + a * 12, y], [x, y + b * 12]], gold, -.2, -.3, .8); dot(l, x + a * 3.6, y + b * 3.6, 1.6, 1.6, awake ? glow[2] : 8); }
    for (let i = 0; i < 8; i++) { const a = i * .785 + .39; line(l, 80 + Math.cos(a) * 13, 31 + Math.sin(a) * 13, 80 + Math.cos(a) * 18, 31 + Math.sin(a) * 18, awake ? 14 : 7); } poly(l, [[104, 27], [123, 27], [123, 35], [104, 35]], gold, -.3, -.5, .8); dot(l, 117, 31, 2, 2, 0); eye(80, 31, 9.5);
  } else {
    shaft(6, 36, 106, 32, 2.3); ball(l, 6, 36, 3.8, 3.8, gold); for (const t of [.12, .36, .4, .74, .97]) band(6 + 100 * t, 36 - 4 * t, 3.4);
    curve([[108, 32], [106, 18], [112, 10], [124, 10]], gold, 3.4, 2.4); curve([[108, 32], [106, 46], [112, 54], [124, 54]], gold, 3.4, 2.4); for (const [y, x] of [[10, 146], [32, 156], [54, 146]]) { poly(l, [[y === 32 ? 108 : 122, y - 2.6], [x - 14, y - 2.2], [x - 13, y - 6], [x, y], [x - 13, y + 6], [x - 14, y + 2.2], [y === 32 ? 108 : 122, y + 2.6]], steel, .2, -.8, .95); line(l, x - 22, y, x - 5, y, awake ? glow[2] : 8); } eye(hx, hy, 6);
  }
  return l;
  });
  p.over(l);

  /* golden: bands, runes that float above and below, a crown of sparks */
  const A = has('golden'); if (A) { const RUNE = ['101111101', '111010010', '010111010', '110011110', '101010101', '111101100', '011110011', '100111001'], q = clear(w, h), z = Math.max(1, Math.round(1.7 * k)), n = Math.round(2 + A * 4); for (const s of G.s) for (let i = 0; i < n; i++) { const e = at(s, .06 + .82 * i / n), side = i % 2 ? 1 : -1, d = side * (o.kind === 'Grimoire' ? 0 : o.kind === 'Daggers' ? 11 : o.kind === 'Greatsword' ? 15 : 14) + Math.sin(f * 2 + i) * .8, x = Math.round((e[0] + e[2] * d) * k), y = Math.round((e[1] + e[3] * d - 2.5) * k); [...RUNE[(i * 3 + s[1]) % 8]].forEach((b, j) => { if (b === '1') for (let a = 0; a < z; a++) for (let c = 0; c < z; c++) q.set(x + (j % 3) * z + a, y + (j / 3 | 0) * z + c, j < 3 ? 15 : 14); }); } p.over(q, 0, 0, 6); for (let i = 0; i < 14 * A; i++) { const a = i / (14 * A) * 6.283 + f * .3, R0 = hr + 6 + i % 2 * 3; dot(p, hx + Math.cos(a) * R0, hy + Math.sin(a) * R0, .8, .8, i % 2 ? 14 : 15); } }
  const front = clear(w, h); wind(front, true); p.over(front);
  /* verdant: leaves and flowers; azure: drops */
  const V = has('verdant'); if (V) { const q = clear(w, h); for (const s of G.s) { const L = len(s), n = Math.round(4 + V * 9); for (let i = 0; i < n; i++) { const t = .05 + (.2 + V * .7) * i / n, e = at(s, t), d = (i % 2 ? 1 : -1) * (o.kind === 'Greatsword' ? 9.5 : 6.5), x = e[0] + e[2] * d, y = e[1] + e[3] * d, u = i % 2 ? 1 : -1; if (i % 3 === 1 && V > .45) { for (let a = 0; a < 5; a++) dot(q, x + Math.cos(a * 1.257) * 1.8, y + Math.sin(a * 1.257) * 1.8, 1.1, 1.1, i % 2 ? 13 : 15); dot(q, x, y, .8, .8, 14); } else { poly(q, [[x, y], [x + 1.5, y + u * 3.4], [x + 5.5, y + u * 5.5], [x + 4.6, y + u * 1.4]], R.green, .3, -.3, .7); } } } p.over(q); }
  const Z = has('azure'); if (Z) for (let i = 0; i < 26 * Z; i++) { const s = G.s[i % G.s.length], e = at(s, r()), y = e[1] + (r() - .5) * 34; dot(p, e[0], y, .8, 1.1, 11); p.set(e[0] * k, y * k, 15); }
  /* crimson: fire along the business end */
  const C = has('crimson'); if (C) { const q = clear(w, h), fire = (x, y, H, wd) => { for (let t = 0; t < 1; t += .05) { const z = wd * (1 - t) * (1 - t * .3) + .3; ball(q, x - t * t * H * .35 + Math.sin(t * 5 + x) * 1.2, y - t * H, z, z * 1.1, [4, 12, 14, 14, 15], 1.5 - t * 1.15); } }; const spots = o.kind === 'Greatsword' ? Array.from({ length: 15 }, (_, i) => [54 + i * 6.2, 27]) : o.kind === 'Daggers' ? Array.from({ length: 16 }, (_, i) => { const e = at(G.s[i % 2], .3 + .6 * i / 16); return [e[0], e[1] - 3]; }) : o.kind === 'Warhammer' ? Array.from({ length: 9 }, (_, i) => [104 + i * 5.5, 11 + (i % 2)]).concat([[148, 30], [106, 28], [104, 50], [148, 52]]) : o.kind === 'Grimoire' ? Array.from({ length: 13 }, (_, i) => [42 + i * 6.2, 8]) : o.kind === 'Trident' ? [[126, 7], [133, 6], [139, 6], [145, 9], [124, 29], [132, 28], [140, 27], [148, 29], [126, 51], [134, 49], [141, 49], [146, 52]] : [[114, 14], [120, 8], [127, 7], [134, 7], [141, 9], [147, 9], [118, 28], [142, 25], [146, 53], [138, 54]]; spots.forEach(([x, y], i) => { if (i / spots.length < C + .05 && (o.kind !== 'Staff' || i % 2 < 1 || i > 5)) fire(x, y, (7 + r() * 8) * (.6 + C * .8), 1.9 + C * 1.7); }); p.over(q, 0, 0, null); for (let i = 0; i < 22 * C; i++) { const [x, y] = spots[i % spots.length]; p.set((x + r() * 14 - 7) * k, (y - r() * 16) * k, r() < .5 ? 14 : 12); } }
  /* sparks in every colour it carries */
  if (awake) for (let i = 0; i < 12 + rank * .8; i++) { const c = RAMP[on[i % on.length]], x = r() * w, y = r() * h; p.set(x, y, c[c.length - 1]); if (rank > 30 && i % 5 === 0) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.set(x + a, y + b, c[c.length - 2]); }
  return p;
}
const api = { ARMS, LOOK, AGES, draw };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LAKES_ARMS = api;
})(typeof self !== 'undefined' ? self : this);
