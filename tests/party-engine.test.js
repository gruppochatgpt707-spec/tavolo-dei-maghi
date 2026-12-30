// Rotte Segrete e Cento Lanterne: prove dei motori e della memoria delle parole.
const assert = require('assert');
const B = require('../web/js/party-bag.js'), W = require('../web/js/rotte-parole.js'), TH = require('../web/js/lanterne-temi.js'), R = require('../web/js/rotte-engine.js'), L = require('../web/js/lanterne-engine.js');
assert(W.length >= 3000 && new Set(W).size === W.length && W.every(w => /^[a-zàèéìòù]+$/.test(w)), 'archivio di parole');
/* nessuna parola torna finché l'archivio non è finito */
let seen = '', used = new Set(), games = 0;
while (true) {
  const p = B.pick(W.length, 25, [seen], Math.random, 0, (i, out) => !out.some(o => R.similar(W[i], W[o])));
  assert.equal(p.length, 25);
  if (p.some(i => used.has(i))) break;
  p.forEach(i => used.add(i)); seen = B.add(seen, p, W.length); games++;
}
assert(games >= Math.floor((W.length - 40) / 25) - 2, 'partite senza ripetizioni: ' + games);
const s1 = B.add('', [1, 2, 3, 4, 5, 6], W.length), bk = B.pick(W.length, 25, [s1], Math.random, 3);
assert.equal(bk.filter(i => i >= 1 && i <= 6).length, 3, 'ritorni voluti');
/* rotte */
const mk = o => R.newGame(W.slice(0, 25), Object.assign({ first: 0 }, o), Math.random);
let g = mk();
assert.deepEqual([0, 1, 2, 3].map(k => g.key.filter(x => x === k).length), [9, 8, 7, 1]);
const at = (g, c) => g.key.findIndex((k, i) => k === c && !g.open[i]);
assert(R.act(g, { t: 'open', i: 0 }, 'a', Math.random), 'serve prima l\'indizio');
assert(R.act(g, { t: 'clue', w: g.words[3], n: 1 }, 'a', Math.random), 'indizio uguale a una parola');
assert(R.act(g, { t: 'clue', w: 'due parole', n: 1 }, 'a', Math.random));
assert(!R.act(g, { t: 'clue', w: 'xylo', n: 1 }, 'a', Math.random));
assert(R.act(g, { t: 'stop' }, 'a', Math.random), 'almeno un tentativo');
assert(!R.act(g, { t: 'open', i: at(g, 0) }, 'a', Math.random)); assert.equal(g.turn, 0);
assert(!R.act(g, { t: 'open', i: at(g, 0) }, 'a', Math.random)); assert.equal(g.turn, 1, 'numero + 1 tentativi');
R.act(g, { t: 'clue', w: '', n: 2 }, 'b', Math.random); R.act(g, { t: 'open', i: at(g, 2) }, 'b', Math.random); assert.equal(g.turn, 0, 'mare calmo: turno finito');
R.act(g, { t: 'clue', w: '', n: -1 }, 'a', Math.random); R.act(g, { t: 'open', i: at(g, 3) }, 'a', Math.random); assert.deepEqual(g.win, { team: 1, how: 'kraken' });
g = mk(); R.act(g, { t: 'clue', w: '', n: 0 }, 'a', Math.random); for (let i = 0; i < 9; i++) assert(!R.act(g, { t: 'open', i: at(g, 0) }, 'a', Math.random)); assert.deepEqual(g.win, { team: 0, how: 'words' });
g = mk({ coop: true }); for (let i = 0; i < 8; i++) { assert(!g.win); R.expire(g, Math.random); } assert.equal(g.win.team, 1, 'da soli: 8 turni al massimo');
/* lanterne */
const play = (mode, good) => {
  const l = L.newGame(['a', 'b', 'c'], { mode }); let n = 0;
  while (l.phase !== 'gameOver' && n++ < 50) {
    L.startLevel(l, [0, 1], Math.random); assert.equal(l.cards.length, 3 * Math.min(l.level, 3)); assert.equal(new Set(l.cards.map(c => c.n)).size, l.cards.length);
    assert(!L.act(l, { t: 'theme', v: 1 }, () => true, 'a', ['a']));
    assert(L.act(l, { t: 'ready' }, () => true, 'a', ['a']), 'tutte in fila');
    assert(L.act(l, { t: 'hint', id: 0, h: 'tipo 50' }, () => true)); assert(L.act(l, { t: 'place', id: 0, at: 0 }, () => false), 'solo le proprie');
    l.cards.slice().sort((x, y) => good ? x.n - y.n : y.n - x.n).forEach((c, i) => assert(!L.act(l, { t: 'place', id: c.id, at: i }, () => true)));
    assert(!L.act(l, { t: 'ready' }, () => true, 'a', ['a', 'b'])); assert.equal(l.phase, 'order'); L.act(l, { t: 'ready' }, () => true, 'b', ['a', 'b']); assert.equal(l.phase, 'reveal');
    while (L.light(l));
  }
  return l;
};
assert.equal(play('viaggio', true).win, true); assert.equal(play('viaggio', false).win, false); assert.equal(play('rapida', true).level, 1);
const mv = L.newGame(['a'], { mode: 'viaggio' }); L.startLevel(mv, [0], Math.random); mv.phase = 'order'; mv.cards = [0, 1, 2].map(id => ({ id, who: 'a', n: id + 1 })); mv.row = [0, 1, 2];
L.act(mv, { t: 'place', id: 0, at: 3 }, () => true); assert.deepEqual(mv.row, [1, 2, 0]); L.act(mv, { t: 'place', id: 0, at: 0 }, () => true); assert.deepEqual(mv.row, [0, 1, 2]);
console.log('Giochi di gruppo: motori ok ·', W.length, 'parole,', TH.length, 'temi,', games, 'partite senza ripetere una parola');
