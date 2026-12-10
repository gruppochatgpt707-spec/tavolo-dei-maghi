// Sabbie dell'Impero, partita a squadre 3 contro 3: da solo contro 5 bot, al telefono, giocando da Imperatore (comandante).
// Si scelgono le squadre nella sala, si gioca con tocchi veri (carta -> spazio -> alleato -> conferma, risposte),
// si controllano plance personali, punteggio di squadra, Fila del trono e la fine con la squadra vincitrice.
const assert = require('assert');
const fs = require('fs');
const { startServer, launch, newPlayer } = require('./harness');
const OUT = process.env.OUT || require('path').join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
const PORT = 8144, BASE = `http://localhost:${PORT}/`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log('•', ...a);
async function until(fn, ms = 15000, label = 'condizione') {
  const t = Date.now();
  while (Date.now() - t < ms) { const r = await fn(); if (r) return r; await sleep(60); }
  throw new Error('Timeout: ' + label);
}
const view = p => p.evaluate(() => { const v = window.__S && window.__S.view; return v ? JSON.parse(JSON.stringify(v)) : null; });

(async () => {
  const srv = await startServer(PORT);
  const browser = await launch();
  let failed = false;
  const errors = [];
  try {
    const p = await newPlayer(browser, BASE + 'sabbie.html', { viewport: { width: 390, height: 844 }, touch: true, speed: 6 });
    p.on('pageerror', e => errors.push(String(e)));
    await p.waitForSelector('#home:not([hidden])');
    await p.fill('#nameInput', 'Francesco'); await p.tap('[data-a="solo"]');
    await p.waitForSelector('#lobby:not([hidden])');
    await p.tap('label:has(#optTeams)');
    await until(async () => (await view(p)).opts.teams, 5000, 'opzione squadre');
    assert(await p.isVisible('#teamHint'), 'spiegazione dei posti');
    for (let k = 0; k < 5; k++) { await p.tap('[data-a="addBot"]'); await sleep(120); }
    await until(async () => (await view(p)).players.length === 6, 5000, '6 giocatori');
    assert.equal(await p.$eval('#optContracts', e => e.checked && e.disabled), true, 'contratti obbligatori a squadre');
    /* il giocatore va al quinto posto: l'Imperatore */
    for (let k = 0; k < 4; k++) { const i = (await view(p)).me; await p.tap(`[data-a="order"][data-i="${i}"][data-d="1"]`); await sleep(150); }
    const lv = await view(p);
    assert.equal(lv.me, 4, 'il giocatore è al posto dell\'Imperatore');
    assert(/Imperatore/.test(await p.textContent('#pList li:nth-child(5)')), 'etichetta del comandante');
    await p.screenshot({ path: OUT + '/sabbie-teams-lobby.png' });
    await p.tap('[data-a="start"]');
    await until(async () => { const v = await view(p); return v && v.phase === 'turns'; }, 10000, 'partita iniziata');
    let v = await view(p);
    assert(v.teams && v.players[4].cmd && v.players[1].cmd, 'due comandanti');
    assert.equal(v.players[4].leader, 'l-imperatore');
    assert(await p.$('.sgroup.g-pemp.personal') && await p.$('.sgroup.g-pdes.personal'), 'plance personali sul tabellone');
    assert(await p.$('.sgroup.g-cas') && !(await p.$('.space[data-s="legione"]')), 'tabellone a squadre');
    assert.equal((await p.$$('#lords .tscore')).length, 2, 'punteggio delle due squadre');
    log('a squadre: Imperatore e Profeta comandano, plance personali e punteggio di squadra visibili');
    /* partita corta: due conflitti */
    await p.evaluate(() => { const g = window.__S.core.g; g.conflictDeck = g.conflictDeck.slice(0, 1); });
    const stats = { agents: 0, ally: 0, asks: {} };
    let k = 0, idle = 0, shot = false;
    while (true) {
      v = await view(p);
      if (!v || v.phase === 'gameOver') break;
      if (v.waiting !== v.me) { idle++; assert(idle < 900, 'partita ferma'); await sleep(80); continue; }
      idle = 0; k++;
      const seq = v.seq;
      if (v.ask) {
        await until(() => p.isVisible('#ovAsk'), 4000, 'scelta');
        stats.asks[v.ask.type] = (stats.asks[v.ask.type] || 0) + 1;
        if (v.ask.type === 'buy') {
          const b = await p.$$('#ovAsk [data-a="buy"]:not([disabled])');
          if (b.length && k % 2) await b[0].tap(); else await p.tap('#ovAsk [data-a="endReveal"]');
        } else if (v.ask.type === 'combat') {
          await p.tap('#ovAsk [data-a="passCombat"]');
        } else {
          const opts = await p.$$('#ovAsk [data-a="ans"]:not([disabled])');
          assert(opts.length, 'nessuna risposta per ' + v.ask.type);
          await opts[k % opts.length].tap();
        }
      } else if (v.phase === 'turns' && v.legal && v.legal.length && k % 5 !== 4) {
        const [uid, spaces] = v.legal[k % v.legal.length], sid = spaces[0][0];
        if (!(await p.$(`#hand [data-a="handCard"][data-u="${uid}"]`))) { console.log('MANO', JSON.stringify(v.hand), await p.$$eval('#hand [data-u]', es => es.map(e => e.dataset.u)), await p.textContent('#dockText')); await p.screenshot({ path: OUT + '/dbg.png' }); }
        await p.tap(`#hand [data-a="handCard"][data-u="${uid}"]`);
        await until(() => p.$(`.space.go[data-s="${sid}"]`), 3000, 'spazio');
        await p.tap(`.space.go[data-s="${sid}"]`);
        await until(() => p.isVisible('#ovAsk [data-a="confirmPlace"]'), 3000, 'riepilogo');
        const allies = await p.$$('#ovAsk [data-a="placeAlly"]');
        assert(allies.length >= 1, 'il comandante sceglie quale alleato attivare');
        if (allies.length > 1) { await allies[1].tap(); stats.ally++; }
        if (!shot) { await p.screenshot({ path: OUT + '/sabbie-teams-place.png' }); shot = true; }
        await p.tap('#ovAsk [data-a="confirmPlace"]');
        stats.agents++;
      } else if (v.phase === 'turns') {
        await p.tap('[data-a="reveal"]'); await sleep(120);
        if (await p.isVisible('#ovAsk [data-a="revealNow"]')) await p.tap('#ovAsk [data-a="revealNow"]');
      } else { await sleep(80); continue; }
      await until(async () => { const w = await view(p); return !w || w.seq !== seq; }, 6000, 'risposta del tavolo');
    }
    log('giocato da comandante:', JSON.stringify(stats));
    assert(stats.agents >= 2 && stats.asks.activate >= 1, 'agenti mandati e alleato scelto alla rivelazione');
    await until(() => p.isVisible('#ovEnd'), 10000, 'fine');
    v = await view(p);
    assert(v.winners.length === 3 || v.winners.length === 6, 'vince una squadra');
    assert(/squadra|pari/i.test(await p.textContent('#endTitle')), 'titolo di squadra');
    await p.screenshot({ path: OUT + '/sabbie-teams-end.png' });
    log('fine:', await p.textContent('#endTitle'), JSON.stringify(v.teamScore));
    await p.tap('#ovEnd [data-a="viewBoard"]').catch(() => {});
    await p.tap('[data-a="openMarket"]'); await p.waitForSelector('#ovMarket:not([hidden])');
    assert(/Fila del trono/.test(await p.textContent('#ovMarket')), 'Fila del trono nel mercato');
    assert.deepEqual(errors, [], 'errori JavaScript');
    log('OK: squadre 3 contro 3');
  } catch (e) { failed = true; console.error(e); console.error(errors.join('\n')); }
  await browser.close(); srv.close();
  process.exit(failed ? 1 : 0);
})();
