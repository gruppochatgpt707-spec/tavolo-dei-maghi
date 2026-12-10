// Sabbie dell'Impero, solo il motore: partite intere tra bot di ogni livello, da 2 a 4 giocatori, con e senza contratti.
// Controlla che non si blocchi mai, che truppe, spie e risorse tornino sempre e che il bot difficile vinca più spesso.
const assert = require('assert');
const S = require('../web/js/sabbie-engine.js');
function play(n, seed, opts, levels) {
  const g = S.newGame(n, opts, seed);
  let steps = 0;
  while (g.phase !== 'gameOver' && steps < 8000) {
    const w = S.waitingFor(g);
    assert(w >= 0, 'nessuno deve agire, fase ' + g.phase);
    const m = S.botMove(g, w, levels[w]);
    assert(m, 'il bot non sa cosa fare ' + JSON.stringify(g.pending));
    const err = S.act(g, w, m);
    assert(!err, 'mossa rifiutata: ' + err + ' ' + JSON.stringify(m));
    steps++;
    g.pl.forEach((p, i) => {
      assert.equal(p.supply + p.garrison + p.troops, 12, 'truppe di ' + i);
      assert(p.spezia >= 0 && p.oro >= 0 && p.acqua >= 0, 'risorse negative');
      assert.equal(p.spies + S.spiesOnBoard(g, i), 3, 'spie di ' + i);
      assert(p.out <= p.agents && p.agents <= 3, 'agenti');
      ['emp', 'gil', 'sor', 'des'].forEach(f => assert(p.inf[f] >= 0 && p.inf[f] <= 6, 'influenza'));
    });
    /* le alleanze vanno a chi ha almeno 4 */
    Object.keys(g.alliance).forEach(f => { const h = g.alliance[f]; if (h >= 0) assert(g.pl[h].inf[f] >= 4, 'alleanza senza 4'); });
  }
  assert.equal(g.phase, 'gameOver', 'partita infinita');
  assert(g.round <= 10, 'più di 10 round');
  return g;
}
const t0 = Date.now();
let hardWins = 0, games = 0, rounds = 0, ended10 = 0, vps = [];
for (let s = 1; s <= 90; s++) {
  const n = 2 + (s % 3), lv = Array.from({ length: n }, (_, i) => i === 0 ? 'hard' : (s % 2 ? 'easy' : 'normal'));
  const g = play(n, s * 7919, { contracts: s % 2 === 0 }, lv);
  games++; rounds += g.round; if (S.winners(g).indexOf(0) >= 0) hardWins++;
  if (g.pl.some(p => p.vp >= 10)) ended10++;
  vps.push(...g.pl.map(p => p.vp));
  assert(Array.isArray(g.rank) && g.rank.length === n, 'classifica finale');
}
/* scelta dei leader: quelli chiesti vengono rispettati */
const g2 = S.newGame(3, { leaders: ['l-kaal', 'l-vesna'] }, 42);
assert.equal(g2.pl[0].leader, 'l-kaal'); assert.equal(g2.pl[1].leader, 'l-vesna'); assert(g2.pl[0].hooks, 'Kaal parte con gli Arpioni');
assert.equal(new Set(g2.pl.map(p => p.leader)).size, 3, 'leader tutti diversi');
/* in 4 si parte da 1 punto */
assert(S.newGame(4, {}, 5).pl.every(p => p.vp === 1));
/* salvataggio: lo stato si può copiare in JSON e continuare */
const g3 = S.newGame(3, { contracts: true }, 77), lv3 = ['hard', 'normal', 'easy'];
for (let k = 0; k < 40; k++) { const w = S.waitingFor(g3); S.act(g3, w, S.botMove(g3, w, lv3[w])); }
const g4 = JSON.parse(JSON.stringify(g3));
assert(S.waitingFor(g4) >= 0, 'la copia salvata può continuare');
for (let k = 0; k < 30; k++) { const w = S.waitingFor(g4); assert(!S.act(g4, w, S.botMove(g4, w, lv3[w])), 'la copia gioca'); }
/* ---------- partita a squadre, 3 contro 3 ---------- */
let tGames = 0, tRounds = 0, tWins = { imp: 0, pro: 0 }, worms = { imp: 0, pro: 0 }, throne = 0, trades = 0, reinf = 0, acts = 0;
for (let s = 1; s <= 30; s++) {
  const lv = Array.from({ length: 6 }, (_, i) => ['hard', 'normal', 'easy'][(i + s) % 3]);
  const g = S.newGame(6, { teams: true, leaders: ['l-kaal', null, 'l-vesna', 'l-ezo', null, 'l-brann'] }, s * 104729);
  assert(g.teams && g.opts.contracts, 'squadre con i contratti');
  assert.deepEqual(g.pl.map(p => !!p.cmd), [false, true, false, false, true, false], 'comandanti al posto 2 e 5');
  assert.equal(g.pl[4].leader, 'l-imperatore'); assert.equal(g.pl[1].leader, 'l-profeta');
  assert.deepEqual(g.pl.map(p => p.vp), [1, 4, 1, 1, 4, 1], 'punti iniziali');
  assert.equal(g.conflictDeck.length, 8, '9 conflitti (uno già in gioco)');
  assert(g.spaces.indexOf('legione') < 0 && g.spaces.indexOf('t-militare') >= 0, 'tabellone a squadre');
  assert(g.pl[1].hooks && !g.pl[0].hooks && !g.pl[2].hooks && !g.pl[4].hooks, 'il Profeta parte con gli Arpioni, gli imperiali (anche Kaal) mai'); assert(g.pl[0].guard && g.pl[2].guard && !g.pl[3].guard, 'guardia imperiale');
  assert.equal(g.pl.filter(p => p.obj).length, 4, 'obiettivi solo agli alleati');
  let guard = 0;
  while (g.phase !== 'gameOver' && guard++ < 6000) {
    const w = S.waitingFor(g); assert(w >= 0, 'nessuno deve agire: ' + JSON.stringify(g.pending));
    if (g.pending && g.pending.type === 'activate') acts++;
    const m = S.botMove(g, w, lv[w]); assert(m, 'il bot non sa cosa fare: ' + JSON.stringify(g.pending));
    const err = S.act(g, w, m); assert(!err, 'mossa rifiutata: ' + err + ' ' + JSON.stringify(m) + ' ' + JSON.stringify(g.pending));
    g.pl.forEach((p, i) => {
      if (p.cmd) assert.equal(p.supply + p.garrison + p.troops + p.worms, 0, 'il comandante non ha truppe');
      else assert.equal(p.supply + p.garrison + p.troops, 12, 'truppe di ' + i);
      assert(p.spezia >= 0 && p.oro >= 0 && p.acqua >= 0, 'risorse negative');
      assert.equal(p.spies + S.spiesOnBoard(g, i), 3, 'spie di ' + i);
      if (g.team[i] === 'imp') assert.equal(p.worms, 0, 'la squadra imperiale non evoca vermi');
      if (p.cmd) ['cas', 'gil', 'sor', 'mon'].forEach(f => assert.equal(p.inf[f], 0, 'il comandante non ha cubi sul tabellone'));
    });
    Object.keys(g.alliance).forEach(f => { const h = g.alliance[f]; if (h >= 0) assert(g.pl[h].inf[f] >= 4, 'alleanza senza 4'); });
  }
  assert.equal(g.phase, 'gameOver', 'partita a squadre infinita');
  assert(g.round <= 9, 'al massimo 9 round');
  const W = S.winners(g); assert(W.length === 3 || W.length === 6, 'vince una squadra');
  if (W.length === 3) tWins[g.team[W[0]]]++;
  g.events.forEach(e => { if (e.kind === 'trade') trades++; if (e.kind === 'reinforce') reinf++; if (e.kind === 'throne') throne++; });
  g.pl.forEach((p, i) => worms[g.team[i]] += 0);
  tGames++; tRounds += g.round;
}
console.log('squadre: partite', tGames, 'round medi', (tRounds / tGames).toFixed(1), 'vittorie', JSON.stringify(tWins), 'attivazioni chieste', acts);
/* il comandante deve indicare l'alleato quando ne ha due a disposizione */
{
  const g = S.newGame(6, { teams: true }, 99); let w = S.waitingFor(g), guard = 0;
  while (!(w === 4 && !g.pending) && guard++ < 400) { S.act(g, w, S.botMove(g, w, 'normal')); w = S.waitingFor(g); }
  const L = S.legalAgent(g, 4);
  if (L.length) {
    const err = S.act(g, 4, { t: 'agent', card: L[0][0], space: L[0][1][0][0] });
    assert(/alleato/.test(err), 'serve scegliere l\'alleato: ' + err);
  }
}
console.log('partite', games, 'round medi', (rounds / games).toFixed(1), 'finite a 10 punti', ended10, 'PV medi', (vps.reduce((a, b) => a + b, 0) / vps.length).toFixed(1), 'vittorie del bot difficile', hardWins, 'in', Date.now() - t0, 'ms');
assert(hardWins / games > 0.45, 'il bot difficile dovrebbe vincere spesso: ' + hardWins);
console.log('SABBIE MOTORE: OK');
