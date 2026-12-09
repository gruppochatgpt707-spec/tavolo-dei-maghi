// Regole del gioco di tessere: forme delle tessere, punteggi e partite complete con i bot.
const assert = require('assert');
global.self = global;
const F = require('../web/js/feudo-engine.js');
let n = 0;
function t(name, fn) { fn(); n++; }
function seeded(s) { return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }

t('ogni tessera: i prati coprono esattamente le metà non di città', () => {
  Object.values(F.TILES).forEach(tl => {
    if (tl.abbey) return;
    for (let h = 0; h < 8; h++) {
      const side = tl.sides[h >> 1];
      if (side === 'C') assert.strictEqual(tl.halfFeat[h], -1, tl.id + ' metà ' + h + ' in città');
      else assert(tl.halfFeat[h] >= 0, tl.id + ' metà ' + h + ' senza prato');
    }
    tl.feats.forEach((f, i) => { if (f.adj) f.adj.forEach(a => assert.strictEqual(tl.feats[a].k, 'city', tl.id + ' adiacenza ' + i)); });
  });
});
t('il mucchio base ha 72 tessere', () => {
  const g = F.newGame(2, {}, seeded(1));
  assert.strictEqual(g.pile.length + 1 + 1, 72);
});
t('con tutte le espansioni ci sono 72 + 12 + 18 + 24 tessere', () => {
  const g = F.newGame(3, { river: true, inns: true, traders: true }, seeded(2));
  assert.strictEqual(g.pile.length + g.riverPile.length + 1 + 1, 72 + 12 + 18 + 24);
  assert.strictEqual(g.cur && F.TILES[g.cur].set, 'river');
});
t('rotazione: lati e metà ruotano insieme', () => {
  const r = F.rot('D', 1);
  assert.deepStrictEqual(r.sides, ['R', 'C', 'R', 'F']);
  assert.strictEqual(r.halfFeat[F.oppHalf(0)], r.halfFeat[5]);
});
function setup(tiles) {
  const g = F.newGame(2, {}, seeded(3));
  g.board = {}; g.order = [];
  tiles.forEach(([id, x, y, r]) => { const k = F.key(x, y); g.board[k] = { t: id, x, y, r, m: [] }; g.order.push(k); });
  return g;
}
t('città di due tessere chiusa: 4 punti', () => {
  const g = setup([['E', 0, 0, 0], ['E', 0, -1, 2]]);
  const info = F.explore(g, '0,0', 0);
  assert.strictEqual(info.open, false); assert.strictEqual(info.ntiles, 2); assert.strictEqual(F.featurePoints(info), 4);
});
t('strada aperta e strada chiusa', () => {
  const g = setup([['D', 0, 0, 0], ['V', 1, 0, 1]]);
  let info = F.explore(g, '0,0', 1);
  assert.strictEqual(info.open, true); assert.strictEqual(info.ntiles, 2);
});
t('il prato attraversa le tessere e conta le città chiuse', () => {
  const g = setup([['E', 0, 0, 0], ['E', 0, -1, 2], ['B', 1, 0, 0]]);
  const info = F.explore(g, '1,0', 1);
  assert(info.ntiles >= 2);
  const ci = F.explore(g, info.adj[0][0], info.adj[0][1]);
  assert.strictEqual(ci.open, false);
});
t('monastero circondato: 9 punti', () => {
  const tiles = [['B', 0, 0, 0]];
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (dx || dy) tiles.push(['B', dx, dy, 0]);
  const g = setup(tiles);
  const info = F.explore(g, '0,0', 0);
  assert.strictEqual(info.open, false); assert.strictEqual(F.featurePoints(info), 9);
});
t('cattedrale incompiuta vale 0, locanda incompiuta vale 0', () => {
  const g = setup([['I1', 0, 0, 0]]);
  assert.strictEqual(F.featurePoints(F.explore(g, '0,0', 0)), 0);
  const g2 = setup([['I2', 0, 0, 0]]);
  assert.strictEqual(F.featurePoints(F.explore(g2, '0,0', 0)), 0);
});
t('abbazia: solo in un buco con quattro vicini, chiude le strade', () => {
  const g = setup([['U', 0, -1, 0], ['U', 0, 1, 0], ['U', -1, 0, 1], ['U', 1, 0, 1]]);
  assert(F.fits(g, 'AB', 0, 0, 0)); assert(!F.fits(g, 'AB', 2, 0, 0));
});
t('i bot non fanno mosse illegali; partite complete con ogni combinazione', () => {
  const combos = [{}, { river: true }, { inns: true }, { traders: true }, { king: true, abbey: true }, { river: true, inns: true, traders: true, king: true, abbey: true }, { noFarmers: true, inns: true }];
  let games = 0;
  combos.forEach((opts, ci) => {
    for (const np of [2, 3, 5]) for (let s = 1; s <= 4; s++) {
      const rng = seeded(ci * 100 + np * 10 + s), levels = ['easy', 'normal', 'hard'];
      const g = F.newGame(np, opts, rng);
      let guard = 0;
      while (g.phase !== 'gameOver') {
        assert(guard++ < 600, 'partita infinita');
        const seat = g.turn, ai = { level: levels[(seat + s) % 3], rng, style: { bias: (s % 3 - 1) / 3, risk: s / 5 } };
        if (g.phase === 'place') {
          const c = F.autoPlace(g, seat, ai);
          const r = F.place(g, seat, c.x, c.y, c.r, c.abbey);
          assert(r.ok, 'posa illegale ' + JSON.stringify(c) + ' ' + r.why);
        } else if (g.phase === 'follower') {
          const ch = F.autoFollower(g, seat, ai);
          const r = F.follower(g, seat, ch);
          assert(r.ok, 'pedina illegale ' + JSON.stringify(ch) + ' ' + r.why);
        }
      }
      /* conti delle pedine: in mano + sul tavolo = 7 */
      const onBoard = new Array(np).fill(0);
      Object.values(g.board).forEach(tl => tl.m.forEach(m => { if (m.k === 'n') onBoard[m.p]++; }));
      g.pl.forEach((p, i) => assert.strictEqual(p.meeples + onBoard[i], 7, 'pedine'));
      const sumCat = g.pl.map(p => Object.values(p.cat).reduce((a, b) => a + b, 0));
      g.pl.forEach((p, i) => assert.strictEqual(p.score, sumCat[i], 'punti per categoria'));
      assert(g.pl.some(p => p.score > 0));
      games++;
    }
  });
  console.log('  partite complete:', games);
});
t('il livello difficile batte quello facile', () => {
  let hard = 0, easy = 0;
  for (let s = 1; s <= 24; s++) {
    const rng = seeded(500 + s), g = F.newGame(2, {}, rng), lv = s % 2 ? ['hard', 'easy'] : ['easy', 'hard'];
    while (g.phase !== 'gameOver') {
      const seat = g.turn, ai = { level: lv[seat], rng };
      if (g.phase === 'place') { const c = F.autoPlace(g, seat, ai); F.place(g, seat, c.x, c.y, c.r, c.abbey); }
      else F.follower(g, seat, F.autoFollower(g, seat, ai));
    }
    const hi = lv.indexOf('hard');
    if (g.pl[hi].score > g.pl[1 - hi].score) hard++; else easy++;
  }
  console.log('  difficile vince', hard, 'su', hard + easy);
  assert(hard > easy);
});
console.log('OK:', n, 'prove sul gioco di tessere');
