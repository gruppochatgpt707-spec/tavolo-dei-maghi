// Novità: pausa contro i bot, livello dei bot, variante "vince l'ultimo Mago", statistiche divise, punteggio finale anche se chi ha creato esce.
const assert = require('assert');
const { startServer, launch, newPlayer } = require('./harness');
const PORT = 8135, BASE = `http://localhost:${PORT}/`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log('•', ...a);
async function until(fn, ms = 15000, label = 'condizione') {
  const t = Date.now();
  while (Date.now() - t < ms) { const r = await fn(); if (r) return r; await sleep(150); }
  throw new Error('Timeout: ' + label);
}
(async () => {
  const srv = await startServer(PORT), browser = await launch();
  let failed = false;
  try {
    /* ---- partita contro i bot ---- */
    const p = await newPlayer(browser, BASE, { viewport: { width: 412, height: 860 }, touch: true });
    await p.fill('#nameInput', 'Ann'); await p.click('[data-a="solo"]'); await p.waitForSelector('#lobby:not([hidden])');
    await sleep(300);
    assert.strictEqual(await p.isChecked('#optLW'), false, 'variante ultimo Mago spenta di base');
    await p.check('#optLW'); await sleep(200);
    /* livello dei bot: il primo bot va su Difficile, il secondo su Facile */
    await p.click('#pList li:nth-child(2) [data-a="botLevel"][data-d="1"]'); await sleep(150);
    await p.click('#pList li:nth-child(3) [data-a="botLevel"][data-d="-1"]'); await sleep(150);
    const lv = await p.evaluate(() => window.__S.core.players.map(x => x.bot ? x.level : 'umano'));
    assert.deepStrictEqual(lv, ['umano', 'hard', 'easy', 'normal']); log('livelli dei bot scelti in sala:', lv.join(', '));
    assert((await p.textContent('#pList li:nth-child(2) small')).includes('Difficile'));
    await p.click('#startBtn');
    await p.waitForSelector('#game:not([hidden])');
    assert.strictEqual(await p.evaluate(() => window.__S.core.g.lastWizard), true); log('variante "vince l\'ultimo Mago" attiva nella partita');
    await until(() => p.evaluate(() => !document.querySelector('#icPause').hidden), 5000, 'pulsante pausa');
    /* in pausa niente si muove */
    await until(() => p.evaluate(() => window.__S.view.phase === 'bid' && window.__S.view.turn !== window.__S.view.me), 15000, 'turno di un bot');
    await p.click('#icPause');
    await until(() => p.evaluate(() => !document.querySelector('#ovPause').hidden), 3000, 'schermata di pausa');
    const before = await p.evaluate(() => JSON.stringify([window.__S.view.turn, window.__S.view.players.map(x => x.bid)]));
    await sleep(600); const t1 = await p.textContent('#status');
    await sleep(5000);
    const after = await p.evaluate(() => JSON.stringify([window.__S.view.turn, window.__S.view.players.map(x => x.bid)]));
    assert.strictEqual(after, before, 'in pausa i bot non giocano');
    assert.strictEqual(await p.textContent('#status'), t1, 'in pausa il tempo non scorre');
    log('in pausa i bot aspettano e il tempo è fermo');
    await p.click('#ovPause [data-a="resume"]');
    await until(() => p.evaluate(b => JSON.stringify([window.__S.view.turn, window.__S.view.players.map(x => x.bid)]) !== b, before), 8000, 'si riparte');
    assert(await p.isHidden('#ovPause')); log('ripresa: la partita va avanti');
    /* totale delle previsioni in alto */
    await until(() => p.evaluate(() => !document.querySelector('#sumChip').hidden), 15000, 'totale previsioni');
    const sum = await p.evaluate(() => [document.querySelector('#sumChip b').textContent, window.__S.view.bidSum + '/' + window.__S.view.round]);
    assert.strictEqual(sum[0], sum[1]); log('totale delle previsioni visibile in alto:', sum[0]);
    assert(await p.evaluate(() => document.body.classList.contains('has-trump') || !window.__S.view.trumpSuit)); 
    /* statistiche divise */
    await p.evaluate(() => {
      const mk = (others, gid) => ({ gameId: gid, me: 0, history: [{ bids: [1, 0, 0], won: [1, 0, 0] }], players: [{ name: 'Ann', score: 30 }].concat(others.map((b, i) => ({ name: 'X' + i, bot: b, score: 10 }))) });
      Profile.recordGame(mk([true, true], 'g1')); Profile.recordGame(mk([false, false], 'g2')); Profile.recordGame(mk([false, true], 'g3'));
    });
    await p.evaluate(() => { document.querySelector('[data-a="openMenu"]').click(); });
    await p.click('#ovMenu [data-a="openProfile"]'); await sleep(300);
    const counts = {};
    await p.click('#ovProfile [data-lp="game"][data-k="maghi"]'); await sleep(120);
    for (const k of ['all', 'humans', 'mixed', 'bots']) { await p.click(`#lpCats [data-k="${k}"]`); await sleep(120); counts[k] = await p.evaluate(() => { const b = document.querySelector('#lpStats .stat b'); return b ? +b.textContent : 0; }); }
    assert.deepStrictEqual(counts, { all: 3, humans: 1, mixed: 1, bots: 1 }); log('statistiche: tutte 3, solo persone 1, persone e bot 1, solo bot 1');
    await p.screenshot({ path: (process.env.OUT || __dirname + '/shots') + '/v5-stats.png' });
    /* vecchie statistiche: si sommano in "Tutte" */
    const mig = await p.evaluate(() => { localStorage.setItem('tavolo_stats', JSON.stringify({ real: { games: 4, wins: 2, points: 100, best: 60, worst: -10, rounds: 40, exact: 20, streak: 0, bestStreak: 5, places: 8, tricks: 30 }, bots: { games: 2, wins: 1, points: 50, best: 40, worst: 10, rounds: 20, exact: 10, streak: 1, bestStreak: 3, places: 3, tricks: 12 }, recent: [], recorded: [] })); const s = Profile.stats(); return [s.all.games, s.bots.games, s.humans.games, s.legacy.games]; });
    assert.deepStrictEqual(mig, [6, 2, 0, 4]); log('le statistiche della versione precedente restano e contano in "Tutte"');
    await p.evaluate(() => localStorage.removeItem('tavolo_stats'));

    /* ---- chi ha creato la partita esce a partita finita ---- */
    const h = await newPlayer(browser, BASE, { viewport: { width: 412, height: 860 } });
    const g1 = await newPlayer(browser, BASE, { viewport: { width: 412, height: 860 } });
    const g2 = await newPlayer(browser, BASE, { viewport: { width: 412, height: 860 }, noDirect: true });
    await h.fill('#nameInput', 'Host'); await h.click('#createBtn'); await h.waitForSelector('#lobby:not([hidden])');
    const code = await h.$$eval('#codeCells span', s => s.map(x => x.textContent).join(''));
    for (const [q, n] of [[g1, 'Gigi'], [g2, 'Iris']]) { await q.fill('#nameInput', n); await q.fill('#codeInput', code); await q.click('#joinBtn'); await q.waitForSelector('#lobby:not([hidden])', { timeout: 25000 }); }
    await h.click('#startBtn');
    await h.waitForSelector('#game:not([hidden])');
    await h.evaluate(() => { const c = window.__S.core, g = c.g; g.history = [{ round: 1, dealer: 0, trumpSuit: 'r', bids: [1, 0, 0], won: [1, 0, 0], deltas: [30, 20, 20], totals: [30, 20, 20] }]; g.scores = [30, 20, 20]; g.phase = 'gameOver'; c.after(); });
    for (const q of [g1, g2]) await q.waitForSelector('#ovEnd:not([hidden])', { timeout: 10000 });
    log('fine partita per tutti');
    await h.click('#ovEnd [data-a="exitNow"]');
    for (const q of [g1, g2]) {
      await until(() => q.evaluate(() => !document.querySelector('#endNote').hidden), 15000, 'avviso di uscita');
      assert(!(await q.isHidden('#ovEnd')), 'il punteggio finale resta'); assert(await q.isHidden('#home'), 'non torna alla pagina iniziale');
    }
    await sleep(4000);
    for (const q of [g1, g2]) { assert(!(await q.isHidden('#ovEnd'))); assert(await q.isHidden('#ovConn'), 'nessun avviso di connessione persa'); }
    await g1.click('#ovEnd [data-a="openSheet"]'); await sleep(300);
    assert(!(await g1.isHidden('#ovSheet'))); log('chi ha creato la partita è uscito: gli altri restano sul punteggio finale e possono aprire il registro');
    await g1.click('#ovSheet [data-a="close"]');
    await g2.click('#ovEnd [data-a="exitNow"]'); await g2.waitForSelector('#home:not([hidden])');
    log('con «Esci» si torna alla pagina iniziale');
    const errs = [p, h, g1, g2].flatMap(x => x.errors || []);
    assert.deepStrictEqual(errs, [], 'errori JS: ' + errs.join(' | ')); log('nessun errore JavaScript');
  } catch (e) { failed = true; console.error('ERRORE', e); }
  await browser.close(); srv.close(); process.exit(failed ? 1 : 0);
})();
