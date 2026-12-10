// Duello dei Prodigi, solo il motore: partite intere tra bot di ogni livello e prove mirate delle regole
// (piramidi, costi e commercio, collegamenti, militare, scienza, prodigi, gilde, conteggio finale).
const assert = require('assert');
const E = require('../web/js/duello-engine.js');
const D = E.D;

function play(seed, levels) {
  const g = E.newGame({}, seed);
  let steps = 0;
  while (g.phase !== 'gameOver' && steps < 600) {
    const w = E.waitingFor(g);
    assert(w === 0 || w === 1, 'nessuno deve agire, fase ' + g.phase);
    const m = E.botMove(g, w, levels[w]);
    assert(m, 'il bot non sa cosa fare ' + JSON.stringify(g.pending));
    const err = E.act(g, w, m);
    assert(!err, 'mossa rifiutata: ' + err + ' ' + JSON.stringify(m));
    steps++;
    g.pl.forEach((p, i) => assert(p.coins >= 0, 'monete negative di ' + i));
    assert(Math.abs(g.pawn) <= 9, 'conflitto fuori dal tracciato');
    const built = E.wondersBuilt(g);
    assert(built <= 7, 'più di 7 prodigi');
    if (g.phase === 'play') E.accessibleList(g).forEach(k => assert(g.struct[k].up, 'carta libera ma coperta'));
  }
  assert.equal(g.phase, 'gameOver', 'partita infinita');
  return g;
}

/* 1. la struttura dei dati */
assert.equal(D.CARDS.filter(c => c.age === 1).length, 23, 'carte Era I');
assert.equal(D.CARDS.filter(c => c.age === 2).length, 23, 'carte Era II');
assert.equal(D.CARDS.filter(c => c.age === 3 && c.col !== 'purple').length, 20, 'carte Era III');
assert.equal(D.CARDS.filter(c => c.col === 'purple').length, 7, 'gilde');
assert.equal(D.WONDERS.length, 12, 'prodigi');
assert.equal(D.TOKENS.length, 10, 'gettoni');
[1, 2, 3].forEach(a => assert.equal(D.LAYOUT[a].length, 20, 'piramide Era ' + a));
const ids = new Set(); D.CARDS.forEach(c => { assert(!ids.has(c.id), 'id doppio ' + c.id); ids.add(c.id); });
/* ogni simbolo scientifico delle carte compare due volte; ogni collegamento ha un'origine e un arrivo */
D.SCI.filter(s => s !== 'bilancia').forEach(s => assert.equal(D.CARDS.filter(c => c.sci === s).length, 2, 'simbolo ' + s));
D.CHAINS.forEach(k => { assert.equal(D.CARDS.filter(c => c.chainTo === k).length, 1, 'origine ' + k); assert.equal(D.CARDS.filter(c => c.chainFrom === k).length, 1, 'arrivo ' + k); });

/* 2. preparazione e scelta dei prodigi */
let g = E.newGame({ first: 0 }, 99);
assert.equal(g.phase, 'draft');
assert.equal(g.board.length, 5); assert.equal(g.box.length, 5);
assert.deepEqual(g.draft.order[0], [0, 1, 1, 0]);
let order = [];
while (g.phase === 'draft') { const w = E.waitingFor(g); order.push(w); assert(!E.act(g, w, { t: 'draft', w: g.draft.offer[0] })); }
assert.deepEqual(order, [0, 1, 1, 1, 0, 0], 'ordine della scelta: l\'ultimo prodigio di ogni offerta va da solo');
assert.equal(g.pl[0].wonders.length, 4); assert.equal(g.pl[1].wonders.length, 4);
assert.equal(g.phase, 'play'); assert.equal(g.age, 1); assert.equal(g.cur, 0);
assert.equal(E.accessibleList(g).length, 6, 'Era I: 6 carte libere in basso');
assert.equal(g.struct.filter(s => s.up).length, 12, 'Era I: 12 carte scoperte');

/* 3. prendere una carta scopre quelle sopra quando restano libere */
let before = g.struct.filter(s => s.up).length;
assert(E.act(g, 0, { t: 'discard', slot: 9 })); // non è libera
assert(!E.act(g, 0, { t: 'discard', slot: 19 }));
assert.equal(g.pl[0].coins, 7 + 2, 'scartare dà 2 monete');
assert(!E.act(g, 1, { t: 'discard', slot: 18 }));
assert.equal(g.struct.filter(s => s.up).length, before + 1, 'la carta sopra si scopre quando è libera');

/* 4. costi: produzione, commercio (2 + produzione avversaria), depositi, scelte e collegamenti */
function setup() {
  const h = E.newGame({ first: 0 }, 5);
  while (h.phase === 'draft') { const w = E.waitingFor(h); E.act(h, w, { t: 'draft', w: h.draft.offer[0] }); }
  return h;
}
g = setup();
g.pl[0].cards = []; g.pl[1].cards = ['a1-cava', 'a2-gradoni'];
let c = E.costFor(g, 0, 'a2-acquedotto', false);
assert.equal(c.trade, 3 * (2 + 3), 'pietra comprata a 2 + 3 dell\'avversario');
g.pl[0].cards = ['a1-dep-pietra'];
assert.equal(E.costFor(g, 0, 'a2-acquedotto', false).trade, 3, 'deposito: 1 moneta l\'una');
g.pl[0].cards = ['a1-cava', 'a2-foro'];
c = E.costFor(g, 0, 'a2-tribunale', false);
assert.equal(c.trade, 2 * 2, 'il foro dà il vetro, il legno si compra');
g.pl[0].cards = ['a1-teatro'];
c = E.costFor(g, 0, 'a2-statua', false);
assert(c.chain && c.total === 0, 'collegamento: gratis');
g.pl[0].cards = []; g.pl[0].tokens = ['t-muratura'];
assert.equal(E.costFor(g, 0, 'a3-palazzo', false).trade, 3 * 2, 'muratura: 2 risorse in meno sui blu');
g.pl[0].tokens = ['t-architettura']; g.pl[1].cards = [];
assert.equal(E.costFor(g, 0, 'w-ziggurat', true).trade, 2 * 2, 'architettura: 2 risorse in meno sui prodigi (le più care)');
g.pl[0].tokens = [];
g.pl[0].wonders[0] = { id: 'w-faro', built: true };
g.pl[0].cards = [];
assert.equal(E.costFor(g, 0, 'a2-acquedotto', false).trade, 2 * 2, 'il Faro produce una pietra a scelta');

/* 5. economia: le monete del commercio vanno all'avversario */
g = setup();
g.pl[1].tokens = ['t-economia'];
const slot = E.accessibleList(g).find(k => (D.CARDS.find(x => x.id === g.struct[k].c).cost.legno || 0) + (D.CARDS.find(x => x.id === g.struct[k].c).cost.argilla || 0) + (D.CARDS.find(x => x.id === g.struct[k].c).cost.pietra || 0) + (D.CARDS.find(x => x.id === g.struct[k].c).cost.vetro || 0) + (D.CARDS.find(x => x.id === g.struct[k].c).cost.papiro || 0) > 0);
if (slot !== undefined) {
  const cost = E.costFor(g, 0, g.struct[slot].c, false), c1 = g.pl[1].coins;
  assert(!E.act(g, 0, { t: 'build', slot }));
  assert.equal(g.pl[1].coins, c1 + cost.trade, 'economia');
}

/* 6. militare: saccheggi a 3 e 6, supremazia a 9 */
g = setup();
g.pl[1].coins = 10;
g.pl[0].cards = [];
g.pawn = 2;
const torreSlot = () => { const k = E.accessibleList(g)[0]; g.struct[k].c = 'a3-pretorio'; g.pl[0].coins = 20; return k; };
assert(!E.act(g, 0, { t: 'build', slot: torreSlot() }));
assert.equal(g.pawn, 5); assert.equal(g.pl[1].coins, 8, 'saccheggio da 2 entrando a 3');
g.cur = 0;
assert(!E.act(g, 0, { t: 'build', slot: torreSlot() }));
assert.equal(g.pawn, 8); assert.equal(g.pl[1].coins, 3, 'saccheggio da 5 entrando a 6');
g.cur = 0;
assert(!E.act(g, 0, { t: 'build', slot: torreSlot() }));
assert.equal(g.phase, 'gameOver'); assert.deepEqual(g.win, { p: 0, how: 'military' }, 'supremazia militare');
assert.equal(g.pawn, 9);

/* 7. scienza: coppia = gettone; 6 simboli diversi = vittoria */
g = setup();
g.pl[0].cards = ['a1-speziale'];
let k0 = E.accessibleList(g)[0]; g.struct[k0].c = 'a2-scuola'; g.pl[0].coins = 30;
assert(!E.act(g, 0, { t: 'build', slot: k0 }));
assert(g.pending && g.pending.type === 'progress' && g.pending.seat === 0, 'coppia: si sceglie un gettone');
const tok = g.board[0];
assert(E.act(g, 0, { t: 'build', slot: E.accessibleList(g)[0] }), 'prima si risponde');
assert(!E.act(g, 0, { t: 'answer', v: tok }));
assert(g.pl[0].tokens.indexOf(tok) >= 0 && g.board.length === 4);
assert.equal(g.cur, 1, 'poi tocca all\'avversario');
g = setup();
g.pl[0].cards = ['a1-speziale', 'a1-bottega', 'a1-scrittoio', 'a1-farmacia', 'a3-accademia'];
g.board = g.board.filter(t => t !== 't-legge');
k0 = E.accessibleList(g)[0]; g.struct[k0].c = 'a3-universita'; g.pl[0].coins = 30;
assert(!E.act(g, 0, { t: 'build', slot: k0 }));
assert.deepEqual(g.win, { p: 0, how: 'science' }, 'supremazia scientifica');

/* 8. prodigi: turno in più, distruzione, 7 al massimo */
g = setup();
g.pl[0].wonders = [{ id: 'w-guardiano', built: false }, { id: 'w-trono', built: false }, { id: 'w-ziggurat', built: false }, { id: 'w-via', built: false }];
g.pl[0].coins = 60; g.pl[1].cards = ['a1-cava', 'a1-taglialegna'];
assert(!E.act(g, 0, { t: 'wonder', slot: E.accessibleList(g)[0], w: 'w-guardiano' }));
assert.equal(g.cur, 0, 'il Guardiano fa giocare ancora');
assert(!E.act(g, 0, { t: 'wonder', slot: E.accessibleList(g)[0], w: 'w-trono' }));
assert(g.pending && g.pending.type === 'destroy' && g.pending.col === 'brown');
assert(!E.act(g, 0, { t: 'answer', v: 'a1-cava' }));
assert.deepEqual(g.pl[1].cards, ['a1-taglialegna']); assert(g.discard.indexOf('a1-cava') >= 0);
assert.equal(g.cur, 1, 'il Trono non fa giocare ancora');
g.pl[0].wonders.forEach(w => { if (!w.built) w.built = true; });
g.pl[1].wonders.forEach((w, i) => { w.built = i < 2; });
assert.equal(E.wondersBuilt(g), 6);
g.pl[1].coins = 60;
assert(!E.act(g, 1, { t: 'wonder', slot: E.accessibleList(g)[0], w: g.pl[1].wonders[2].id }));
assert(g.pl[1].wonders[3].lost, 'al settimo prodigio l\'ultimo esce dal gioco');

/* 9. gilde e conteggio finale */
g = setup();
g.pl[0].cards = ['g-magistrati', 'a1-teatro']; g.pl[1].cards = ['a1-altare', 'a1-bagni', 'a2-tempio'];
g.pl[0].coins = 10; g.pl[1].coins = 2; g.pawn = 4;
g.pl[0].tokens = ['t-matematica', 't-filosofia'];
let sc = E.scoreOf(g, 0);
assert.equal(sc.guild, 3, 'gilda dei magistrati: blu della città che ne ha di più');
assert.equal(sc.blue, 3); assert.equal(sc.military, 5); assert.equal(sc.coins, 3); assert.equal(sc.token, 7 + 6);
assert.equal(E.scoreOf(g, 1).military, 0);

/* 10. fine era: sceglie chi è più debole */
g = setup();
let guard = 0;
while (g.phase === 'play' && g.age === 1 && guard++ < 40) { const w = E.waitingFor(g); E.act(g, w, { t: 'discard', slot: E.accessibleList(g)[0] }); }
assert(g.pending && g.pending.type === 'start', 'fine dell\'Era I: si sceglie chi inizia');
assert(!E.act(g, g.pending.seat, { t: 'answer', v: 1 }));
assert.equal(g.age, 2); assert.equal(g.cur, 1);
assert.equal(E.accessibleList(g).length, 2, 'Era II: 2 carte libere in basso');

/* 11. partite intere tra bot */
const t0 = Date.now();
let hardWins = 0, normalWins = 0, games = 0, how = {};
for (let s = 1; s <= 60; s++) {
  const lv = s % 2 ? ['hard', 'normal'] : ['normal', 'hard'];
  const gg = play(s * 7919, lv);
  games++; how[gg.win.how] = (how[gg.win.how] || 0) + 1;
  const hs = lv.indexOf('hard');
  if (E.winners(gg).length === 1 && E.winners(gg)[0] === hs) hardWins++;
  if (gg.win.how === 'civil') {
    assert(gg.final && gg.final.length === 2, 'punteggio finale');
    const n = gg.pl[0].cards.length + gg.pl[1].cards.length + gg.discard.length + E.wondersBuilt(gg);
    assert.equal(n, 60, 'tutte le 60 carte sono finite da qualche parte');
  }
}
for (let s = 1; s <= 40; s++) { const gg = play(s * 31, s % 2 ? ['normal', 'easy'] : ['easy', 'normal']); const ns = s % 2 ? 0 : 1; if (E.winners(gg).length === 1 && E.winners(gg)[0] === ns) normalWins++; }
console.log('partite:', games, JSON.stringify(how), '· il difficile vince', hardWins, 'su', games, '· il medio batte il facile', normalWins, 'su 40 ·', Date.now() - t0, 'ms');
assert(hardWins >= games * 0.6, 'il bot difficile deve vincere più spesso del medio');
assert(normalWins >= 30, 'il bot medio deve battere il facile');
console.log('Duello: motore ok');
