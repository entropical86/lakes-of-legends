/* Victoria's bottomless bag: a magical shop that travels with you, and what gold is good for.
   Tarn & Daughter in town sells the plain things from here too. Prices are tuned to income: a player earns
   roughly 5 gold times their level in each level, so 2.6 times the square of the level altogether. */
(function (root) {
'use strict';
/* beads last for ever. Each one of a kind costs more than the one before; twenty of a kind at most. */
const BEADS = {
  strength: ['R', 1, '% damage'], life: ['G', 1, '% health'], spirit: ['C', 2, '% mana'],
  mercy: ['M', 2, '% stronger healing by Victoria'], fortune: ['Y', 3, '% gold from creatures'] };
const BEAD_MAX = 20, beadCost = n => 250 * (n + 1) ** 2;
const TIERS = { fine: [1, 3], rare: [2, 8], epic: [3, 25] }; /* rarity, and how many times the plain price */
const PRICE = { potion: L => 5 + L * 2, orb: L => 50 + L * 25, candle: L => 5 + L * 3, sausage: L => 10 + L * 6, surprise: L => 20 + L * 15 };
const TREAT = 40, ORB_LEVEL = 1;
const SILLY = ['A small brass duck. It is looking at you as if you owe it something.', 'A scarf, three metres long, knitted for somebody with no neck.', 'A jar labelled "Tuesday". It is empty.', 'A very small door. It is locked.', 'A signed portrait of the Goose Duke.', 'Another box, slightly smaller. Then another. Then a polite note.'];

function install(Game, CMD, T) {
  const { W, F, V, SLOTS, RARE, AFFIX, COLOURS, ORBS, num } = T;
  const slotOf = w => Object.hasOwn(SLOTS, w) ? w : Object.keys(SLOTS).find(k => SLOTS[k].includes(w));
  const gear = L => F.gearCost(L), ONE = /^(weapon|sword|greatsword|axe|mace|spear|daggers?|staff|hammer|warhammer|grimoire|trident)$/;

  Object.assign(Game.prototype, {
    /* who is trading with you: Tarn in the shop, Victoria anywhere else */
    trader(p, quiet) {
      const no = s => { if (!quiet) this.tell(p, s); return ''; };
      if (p.foe) return no('Not while fighting! Victoria does not open the bag with teeth in the room.');
      if (W.rooms[p.room].tag === 'shop') return 'Tarn';
      return p.vic && p.vic.on ? 'Victoria' : no('There is no shop here, and Victoria is waiting at the temple with her bag. Type {Wv come{x to call her, or {Wastral shop{x is a walk north of Netmenders\' Row.');
    },
    pays(p, c) { if (p.gold < c) { this.tell(p, `That costs {Y${num(c)} gold{x. You have ${num(p.gold)}.`); return false; } p.gold -= c; return true; },
    beads(p) { return Object.values(p.beads).reduce((a, b) => a + b, 0); },
    nextBead(p) { return Object.keys(BEADS).filter(k => (p.beads[k] || 0) < BEAD_MAX).sort((a, b) => (p.beads[a] || 0) - (p.beads[b] || 0))[0]; },
    /* put a new thing on at once when it is better; otherwise it goes into the pack */
    dress(p, i) {
      if (this.better(p, i)) { const old = p.eq[i.s]; p.eq[i.s] = i; if (old && p.inv.length < 40) p.inv.push(old); else if (old) this.give(p, old); this.tell(p, `You wear ${this.itemText(i)}`); } else this.give(p, i);
    },
    /* slots where plain new armour would beat what you wear, worst first */
    worn(p) { return Object.keys(SLOTS).filter(s => (!p.eq[s] || p.level > this.score(p.eq[s]) * 1.1)).sort((a, b) => (p.eq[a] ? this.score(p.eq[a]) : 0) - (p.eq[b] ? this.score(p.eq[b]) : 0)); },
    weakest(p) { return Object.keys(SLOTS).sort((a, b) => (p.eq[a] ? this.score(p.eq[a]) : 0) - (p.eq[b] ? this.score(p.eq[b]) : 0)); },
    spare(p) { return p.inv.filter(i => !this.better(p, i)); },

    /* the menus */
    shop(p, words) {
      if (!this.trader(p)) return; const L = p.level, n = this.worn(p), sp = this.spare(p), o = [], add = (t, price, f) => o.push([`{W${t}{x${price ? `: {Y${num(price)} gold{x` : ''}`, () => { f(); if (!p.ask && !p.foe) this.shop(p); }]);
      if (words) this.tell(p, `\n{M~*~ {WVICTORIA'S BOTTOMLESS BAG {M~*~{x\n{D${words}{x`); this.tell(p, `{CYou have {Y${num(p.gold)} gold{C. What will it be?{x`);
      if (sp.length) add(`Sell ${sp.length} thing${sp.length > 1 ? 's' : ''} you do not need`, 0, () => CMD.sell(this, p, 'all'));
      add('Beads that make you stronger for ever', 0, () => this.beadShop(p));
      if (L >= ORB_LEVEL) add('Orbs of chaos', 0, () => this.orbShop(p));
      if (n.length) add(`New gear for ${n.length === 1 ? 'your worst slot' : `your ${n.length} worst slots`}`, n.reduce((t, s) => t + gear(L), 0), () => this.outfit(p));
      add('Fine, rare and epic gear', 0, () => this.tierShop(p));
      const k = Math.min(5, 20 - p.potions); if (k > 0) add(`${k} healing potion${k > 1 ? 's' : ''}`, k * PRICE.potion(L), () => this.purchase(p, `${k} potions`));
      if (!p.jack.down) add('A sausage for Jack', PRICE.sausage(L), () => this.purchase(p, 'sausage'));
      if (p.vic.grace < 100) add('A candle, to refill Victoria\'s grace', PRICE.candle(L), () => this.purchase(p, 'candle'));
      add('A surprise box', PRICE.surprise(L), () => this.purchase(p, 'surprise'));
      this.offer(p, o.slice(0, 9));
    },
    left(p) { this.tell(p, `{CYou have {Y${num(p.gold)} gold{C left.{x`); },
    back(p) { return ['Back', () => this.shop(p)]; },
    beadShop(p, again) {
      if (again) this.left(p); else this.tell(p, '{CBeads for your bracelet.{x They work for ever, and no one can take them from you.');
      const l = Object.keys(BEADS).filter(k => (p.beads[k] || 0) < BEAD_MAX); if (!l.length) this.tell(p, 'Your bracelet is full. Victoria gives a small, respectful whistle.');
      this.offer(p, [...l.map(k => { const [c, by, what] = BEADS[k], n = p.beads[k] || 0; return [`{${c}Bead of ${k}{x, +${by}${what}: {Y${num(beadCost(n))} gold{x {D(you have ${n} of ${BEAD_MAX}){x`, () => { this.purchase(p, 'bead of ' + k); this.beadShop(p, true); }]; }), this.back(p)]);
    },
    orbShop(p, again) {
      if (again) this.left(p); else this.tell(p, `{COrbs of chaos,{x {Y${num(PRICE.orb(p.level))} gold{x each. Your weapon eats them: {Wmeld{x.`);
      this.offer(p, [...COLOURS.map(c => [`{${ORBS[c][0]}${c}{x {D(${ORBS[c][1]}, you have ${p.orbs[c] || 0}){x`, () => { this.purchase(p, c + ' orb'); this.orbShop(p, true); }]), this.back(p)]);
    },
    tierShop(p) {
      this.tell(p, `{CMade for level ${num(p.level)}.{x You can also ask for one thing by name: {Wbuy epic helm of might{x. The powers are ${Object.keys(AFFIX).join(', ')}.`);
      this.offer(p, [...Object.keys(TIERS).map(t => [`{${RARE[TIERS[t][0]][0]}${t}{x: {Y${num(F.gearCost(p.level) * TIERS[t][1])} gold{x {D(${Math.round((RARE[TIERS[t][0]][2] - 1) * 100)}% better, ${t === 'epic' ? 'two powers' : 'one power'}){x`, () => this.slotShop(p, t)]), this.back(p)]);
    },
    slotShop(p, t, again) {
      if (again) this.left(p); else this.tell(p, `{CWhich piece?{x Your weakest come first.`);
      this.offer(p, [...this.weakest(p).slice(0, 7).map(s => [`${t} ${SLOTS[s][0]}: {Y${num(gear(p.level) * TIERS[t][1])} gold{x {D(now: ${p.eq[s] ? `${p.eq[s].n}, level ${p.eq[s].l}` : 'nothing'}){x`, () => { this.purchase(p, `${t} ${s}`); this.slotShop(p, t, true); }]), this.back(p)]);
    },
    outfit(p) {
      const l = this.worn(p); if (!l.length) return this.tell(p, 'Nothing plain is better than what you wear. Ask for {Wrare{x or {Wepic{x.');
      let n = 0; for (const s of l) { if (p.gold < gear(p.level)) break; this.plainBuy(p, s, SLOTS[s][0]); n++; }
      if (n < l.length) this.tell(p, `Your gold runs out after ${n} of ${l.length}. The worst ones came first.`);
    },
    plainBuy(p, s, name) { const c = gear(p.level); if (!this.pays(p, c)) return false; const i = { n: `a ${W.rooms[p.room].tag === 'shop' ? 'Tarn-made' : 'blessed'} ${name}`, s, l: p.level, r: 0 }; this.tell(p, `You buy ${this.itemText(i)} for ${num(c)} gold.`); this.dress(p, i); return true; },

    /* buying by name. Everything ends up here. */
    purchase(p, a) {
      const m = a.toLowerCase().trim().match(/^(\d+)?\s*(.*)$/), w = m[2].replace(/^(an?|the|some) /, ''), many = Math.min(99, +m[1] || 1), L = p.level;
      if (/^potions?$/.test(w)) { if (p.potions >= 20) return this.tell(p, 'You can carry twenty potions at most.'); const n = Math.max(1, Math.min(20 - p.potions, many)), c = n * PRICE.potion(L); if (!this.pays(p, c)) return; p.potions += n; return this.tell(p, `You buy ${n} healing potion${n > 1 ? 's' : ''} for ${num(c)} gold.`); }
      if (/^(outfit|gear|new gear|armou?r|everything|all)$/.test(w)) return this.outfit(p);
      if (ONE.test(w.replace(/^(fine|rare|epic) /, '').replace(/ of .*/, ''))) return this.tell(p, `"You have ${this.chaosName(p)}{x," says Victoria. "It would eat anything else I sold you. Feed it orbs instead." {D(buy crimson orb){x`);
      const tier = w.match(/^(fine|rare|epic) (.+?)(?: of (\w+))?$/), s = slotOf(tier ? tier[2] : w);
      if (s && !tier) return void this.plainBuy(p, s, SLOTS[s].includes(w) ? w : SLOTS[s][0]);
      if (W.rooms[p.room].tag === 'shop' && !p.vic.on) return CMD.list(this, p);
      if (s) {
        const [r, k] = TIERS[tier[1]]; if (tier[3] && !Object.hasOwn(AFFIX, tier[3])) return this.tell(p, `The powers are ${Object.keys(AFFIX).join(', ')}.`); const c = gear(L) * k; if (!this.pays(p, c)) return;
        let x = this.affixes(r); if (tier[3]) x = [tier[3], ...x.filter(y => y !== tier[3])].slice(0, x.length); const i = { n: `${tier[1] === 'epic' ? 'an' : 'a'} ${RARE[r][1]}moonlit ${SLOTS[s].includes(tier[2]) ? tier[2] : SLOTS[s][0]} of ${x[0]}`, s, l: L, r, a: x };
        this.tell(p, `Victoria reaches in up to the shoulder, says "Aha," and pulls out ${this.itemText(i)}.`); return this.dress(p, i);
      }
      const o = w.match(/^(\w+)(?: orbs?(?: of chaos)?)?$/), col = o && COLOURS.find(c => c === o[1]);
      if (col || /^orbs?( of chaos)?$/.test(w)) { if (L < ORB_LEVEL) return this.tell(p, `"Orbs? At your age?" says Victoria. She sells them from level ${ORB_LEVEL}.`); if (!col) return this.orbShop(p); const c = many * PRICE.orb(L); if (!this.pays(p, c)) return; p.orbs[col] = (p.orbs[col] || 0) + many; return this.tell(p, `{${ORBS[col][0]}${many > 1 ? `${many} ${col} orbs roll` : `A${/^[au]/.test(col) ? 'n' : ''} ${col} orb rolls`} out of the bag, humming.{x You have ${p.orbs[col]}.`); }
      const b = w.match(/^(?:beads? ?(?:of )?)?(\w*)( beads?)?$/), kind = b && Object.keys(BEADS).find(k => k === b[1]);
      if (kind || /^(beads?|bracelet)$/.test(w)) {
        if (!kind) return this.beadShop(p); const n = p.beads[kind] || 0, [c, by, what] = BEADS[kind]; if (n >= BEAD_MAX) return this.tell(p, `You have all ${BEAD_MAX} beads of ${kind}.`); if (!this.pays(p, beadCost(n))) return;
        p.beads[kind] = n + 1; this.tell(p, `{${c}*** The bead of ${kind} clicks onto your bracelet and begins to glow. ***{x Now +${(n + 1) * by}${what}, for ever.`); return this.save(p);
      }
      if (/^sausages?$/.test(w)) { if (p.jack.down) return this.tell(p, 'Jack has fainted, and that is the one thing a sausage cannot fix. {Wpray{x for him.'); if (!this.pays(p, PRICE.sausage(L))) return; p.jack.treat = (p.jack.treat || 0) + TREAT; p.jack.hp = 1; this.tell(p, `{yThe sausage is gone before it leaves the bag. Jack is completely healed, and he bites half as hard again for {Y${p.jack.treat}{y fights.{x`); return this.jackSay(p, this.pick(V.JACK.SAUSAGE)); }
      if (/^candles?$/.test(w)) { if (p.vic.grace >= 100) return this.tell(p, 'Victoria is as full of grace as she can be. She agrees.'); if (!this.pays(p, PRICE.candle(L))) return; p.vic.grace = 100; return this.tell(p, '{MVictoria lights the candle and breathes in. {WHer grace is full again.{x'); }
      if (/^(surprise|box|surprise box)$/.test(w)) return this.openBox(p);
      this.tell(p, 'Victoria rummages for a long time and shakes her head. Type {Wshop{x to see what she has.');
    },
    openBox(p) {
      const L = p.level; if (!this.pays(p, PRICE.surprise(L))) return; this.tell(p, '{CThe box ticks. Jack takes one step back. You lift the lid...{x'); const x = this.rng() * 100;
      if (x < 45) { const y = this.rng() * 100, r = y < 12 ? 3 : y < 45 ? 2 : 1, s = this.pick(Object.keys(SLOTS)), a = this.affixes(r); return this.dress(p, { n: `${r === 3 ? 'an' : 'a'} ${RARE[r][1]}boxed ${this.pick(SLOTS[s])} of ${a[0]}`, s, l: L, r, a }); }
      if (x < 65 && L >= ORB_LEVEL) return this.orb(p, 2);
      if (x < 80 && p.potions < 20) { const n = Math.min(4, 20 - p.potions); p.potions += n; return this.tell(p, `{g${n} healing potion${n > 1 ? 's' : ''}, still warm.{x`); }
      if (x < 90) { const n = Math.round(PRICE.surprise(L) * 2.5); p.gold += n; return this.tell(p, `{YCoins! ${num(n)} gold, all of it slightly sticky.{x`); }
      const k = x < 94 && this.nextBead(p); if (k) { p.beads[k] = (p.beads[k] || 0) + 1; return this.tell(p, `{${BEADS[k][0]}*** A bead of ${k}! It climbs onto your bracelet by itself. ***{x +${p.beads[k] * BEADS[k][1]}${BEADS[k][2]}, for ever.`); }
      this.tell(p, `{y${this.pick(SILLY)}{x`);
    }
  });

  Object.assign(CMD, {
    shop(g, p) { if (!g.trader(p)) return; if (!p.vic.on) return CMD.list(g, p); g.shop(p, g.pick(V.ORDERS.shop)); },
    list(g, p) {
      const t = W.rooms[p.room].tag; if (t === 'quest') return CMD.quest(g, p, 'buy'); if (t !== 'shop') return CMD.shop(g, p); if (!g.trader(p)) return; const c = F.gearCost(p.level);
      g.tell(p, `{CTarn & Daughter: made to your measure (level ${num(p.level)}){x\n  ${Object.keys(SLOTS).join(', ')}\n  {Y${num(c)} gold{x each\n  healing {Wpotion{x, {Y${num(PRICE.potion(p.level))} gold{x (you have ${p.potions})\nType {Wbuy <thing>{x, or {Wsell all{x to clear your pack.${p.vic.on ? ' Victoria has more than this in her bag: {Wshop{x.' : ''}`);
    },
    buy(g, p, a) {
      if (W.rooms[p.room].tag === 'quest' && /^(orbs?|might|vigour|)$/i.test(a)) return CMD.quest(g, p, 'buy ' + a);
      if (!a) return CMD.list(g, p); if (g.trader(p)) g.purchase(p, a);
    },
    sell(g, p, a) {
      const who = g.trader(p); if (!who) return; const w = a.toLowerCase(), l = w === 'all' ? g.spare(p) : [w && p.inv.find(i => i.n.toLowerCase().includes(w) || i.s === w)].filter(Boolean); if (!l.length) return g.tell(p, w === 'all' ? 'You carry nothing you should part with.' : 'You do not carry that.');
      let t = 0; for (const i of l) { t += Math.ceil(F.gearCost(i.l) * .25 * RARE[i.r][2] ** 3); p.inv.splice(p.inv.indexOf(i), 1); } p.gold += t; g.tell(p, `${who === 'Tarn' ? 'Tarn grumbles and pays' : 'Victoria drops it all into the bag, which burps, and hands you'} {Y${num(t)} gold{x for ${l.length} item${l.length > 1 ? 's' : ''}. {DYou have ${num(p.gold)}.{x`);
    }
  });
}
const api = { BEADS, BEAD_MAX, beadCost, TIERS, PRICE, TREAT, ORB_LEVEL, install };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LAKES_SHOP = api;
})(typeof self !== 'undefined' ? self : this);
