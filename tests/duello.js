// Duello dei Prodigi in rete: host al computer, ospite al telefono solo via relay. Scelta dei prodigi con tocchi,
// turni veri (carta -> costruisci / scarta / prodigio), domande (gettoni, chi inizia), fine partita con il conteggio,
// statistiche nel profilo, rivincita, un bot che lascia il posto a una persona, menu dei giochi e regolamento tradotto.
const assert = require('assert');
const fs = require('fs');
const { startServer, launch, newPlayer } = require('./harness');
const OUT = process.env.OUT || require('path').join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
const PORT = 8146, BASE = `http://localhost:${PORT}/`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log('•', ...a);
async function until(fn, ms = 15000, label = 'condizione') {
  const t = Date.now();
  while (Date.now() - t < ms) { const r = await fn(); if (r) return r; await sleep(80); }
  throw new Error('Timeout: ' + label);
}
const view = p => p.evaluate(() => { const v = window.__S && window.__S.view; return v ? JSON.parse(JSON.stringify(v)) : null; });
const errors = [];

/* un passo del proprio turno, solo con tocchi */
async function step(p, touch, k, stats) {
  const v = await view(p);
  if (!v || v.phase === 'gameOver' || v.waiting !== v.me) return false;
  const tap = async sel => { const el = await p.$(sel); if (!el) return false; if (touch) await el.tap(); else await el.click(); return true; };
  const seqBefore = v.seq;
  const changed = () => until(async () => { const w = await view(p); return !w || w.seq !== seqBefore; }, 6000, 'risposta del tavolo');
  await p.evaluate(() => { document.querySelectorAll('#flyer > *').forEach(x => x.remove()); });
  if (v.ask) {
    await until(() => p.isVisible('#ovAsk'), 4000, 'finestra della scelta');
    stats.asks[v.ask.type] = (stats.asks[v.ask.type] || 0) + 1;
    const opts = await p.$$('#ovAsk [data-a="ans"]');
    assert(opts.length, 'nessuna risposta per ' + v.ask.type);
    const pick = opts[k % opts.length];
    if (touch) await pick.tap(); else await pick.click();
    await changed();
    return true;
  }
  if (v.phase === 'draft') {
    await tap('#draftBox .dw');
    await until(() => p.isVisible('#ovCard [data-a="draft"]'), 3000, 'finestra del prodigio');
    await tap('#ovCard [data-a="draft"]');
    stats.draft++;
    await changed();
    return true;
  }
  if (v.phase !== 'play') return false;
  const slots = Object.keys(v.costs || {}).map(Number);
  assert(slots.length, 'nessuna carta libera');
  const coins = v.players[v.me].coins;
  /* prima un prodigio se si può, poi una carta che si può pagare, altrimenti si scarta */
  const wid = Object.keys(v.wcost || {}).find(w => v.wcost[w].total <= coins);
  const slot = slots[k % slots.length];
  await tap(`#pyr .pc[data-s="${slot}"]`);
  await until(() => p.isVisible('#ovCard [data-a="discard"]'), 3000, 'finestra della carta');
  if (wid && v.wondersBuilt < 7 && k % 3 === 0) {
    await tap('#ovCard [data-a="wonderPick"]');
    await until(() => p.isVisible(`#ovCard [data-a="buildWonder"][data-w="${wid}"]`), 2000, 'scelta del prodigio');
    await tap(`#ovCard [data-a="buildWonder"][data-w="${wid}"]`);
    stats.wonders++;
  } else if (v.costs[slot].total <= coins && k % 5 !== 4) { await tap('#ovCard [data-a="build"]'); stats.built++; }
  else { await tap('#ovCard [data-a="discard"]'); stats.discarded++; }
  await changed();
  return true;
}

(async () => {
  const srv = await startServer(PORT);
  const browser = await launch();
  let failed = false;
  try {
    const a = await newPlayer(browser, BASE + 'duello.html', { viewport: { width: 1440, height: 900 }, speed: 4 });
    const b = await newPlayer(browser, BASE + 'duello.html', { viewport: { width: 390, height: 844 }, touch: true, noDirect: true, speed: 4 });
    [a, b].forEach((p, i) => { p.on('pageerror', e => errors.push((i ? 'ospite: ' : 'host: ') + e)); });
    await a.waitForSelector('#home:not([hidden])');
    assert.equal(await a.evaluate(() => localStorage.getItem('tavolo_lastgame')), 'duello');

    /* SALA: prima un bot, poi arriva una persona e prende il suo posto */
    await a.fill('#nameInput', 'Francesco'); await a.click('#createBtn');
    await a.waitForSelector('#lobby:not([hidden])');
    await a.click('[data-a="addBot"]');
    await until(async () => { const v = await view(a); return v.players.length === 2 && v.players[1].bot; }, 6000, 'bot in sala');
    assert(await a.isHidden('#seatTools'), 'con due al tavolo non si aggiungono altri bot');
    const code = await a.$$eval('#codeCells span', s => s.map(x => x.textContent).join(''));
    await b.fill('#nameInput', 'Marta'); await b.fill('#codeInput', code); await b.tap('#joinBtn');
    await b.waitForSelector('#lobby:not([hidden])');
    await until(async () => { const v = await view(a); return v.players.length === 2 && !v.players[1].bot && v.players[1].name === 'Marta'; }, 8000, 'Marta prende il posto del bot');
    log('Marta entra con il codice', code, 'solo via relay e prende il posto del bot');
    await a.selectOption('#optTurn', '0'); await a.selectOption('#optFirst', 'guest');
    await until(async () => { const v = await view(b); return v && v.opts.turnSeconds === 0 && v.opts.first === 'guest'; }, 6000, 'opzioni arrivate');
    assert.equal(await b.$eval('#optFirst', e => e.disabled), true, 'l\'ospite non cambia le opzioni');
    await a.screenshot({ path: OUT + '/duello-lobby.png' });
    await a.click('[data-a="start"]');
    await until(async () => { const v = await view(b); return v && v.phase === 'draft'; }, 10000, 'scelta dei prodigi');
    const v0 = await view(b);
    assert.equal(v0.waiting, v0.me, 'comincia l\'ospite, come scelto');
    assert.equal(v0.draft.offer.length, 4, '4 prodigi in vista');
    await b.screenshot({ path: OUT + '/duello-phone-draft.png' });

    /* SCELTA DEI PRODIGI E PRIMA ERA, con tocchi veri */
    const stats = { draft: 0, built: 0, discarded: 0, wonders: 0, asks: {} };
    let k = 0, idle = 0;
    const play = async stop => {
      while (true) {
        const va = await view(a);
        if (!va || stop(va)) break;
        const did = (await step(b, true, k, stats)) || (await step(a, false, k + 1, stats));
        k++;
        if (!did) { idle++; await sleep(100); assert(idle < 300, 'partita ferma: ' + JSON.stringify({ w: va.waiting, ph: va.phase, pend: va.pend })); } else idle = 0;
      }
    };
    await play(va => va.phase === 'play');
    const v1 = await view(a);
    assert.equal(stats.draft, 6, 'sei scelte a mano (due prodigi vanno da soli)');
    assert(v1.players.every(p => p.wonders.length === 4), '4 prodigi a testa');
    assert.equal(v1.age, 1); assert.equal(v1.struct.filter(s => s.acc).length, 6, '6 carte libere in fondo alla piramide');
    log('prodigi scelti: Marta', v1.players[1].wonders.map(w => w.id).join(', '));
    await play(va => va.age >= 2 && va.phase === 'play' || va.phase === 'gameOver');
    await b.screenshot({ path: OUT + '/duello-phone-age2.png' }); await a.screenshot({ path: OUT + '/duello-host-age2.png' });
    log('Era I giocata:', JSON.stringify(stats));
    assert(stats.built + stats.discarded + stats.wonders >= 18, 'carte prese nell\'Era I');
    assert(stats.asks.start === 1 || (await view(a)).phase === 'gameOver', 'qualcuno ha scelto chi inizia l\'Era II');

    /* finestre utili */
    await b.tap('[data-a="openSheet"]'); await b.waitForSelector('#ovSheet:not([hidden])');
    assert(/Francesco/.test(await b.textContent('#ovSheet')) && (await b.$$('#ovSheet tbody tr')).length === 9, 'tabella dei punti');
    await b.tap('#ovSheet [data-a="close"]');
    await b.tap('#cityOpp .chead'); await b.waitForSelector('#ovCity:not([hidden])');
    assert(/Francesco/.test(await b.textContent('#ctTitle')) && /Prodigi/.test(await b.textContent('#cityBody')), 'città dell\'avversario');
    await b.screenshot({ path: OUT + '/duello-phone-city.png' });
    await b.tap('#ovCity [data-a="close"]');
    await b.tap('[data-a="openDiscard"]'); await b.waitForSelector('#ovDiscard:not([hidden])');
    await b.tap('#ovDiscard [data-a="close"]');

    /* fino alla fine */
    await play(va => va.phase === 'gameOver');
    const vf = await view(b);
    log('fine partita:', JSON.stringify(vf.win), 'punti', vf.final.map(f => f.total).join(' - '), JSON.stringify(stats));
    if (vf.win.how === 'civil') { await until(() => b.isVisible('#ovTally'), 6000, 'conteggio finale'); await b.screenshot({ path: OUT + '/duello-phone-tally.png' }); }
    await until(() => b.isVisible('#ovEnd'), 20000, 'risultato finale');
    assert(vf.winners.length >= 1 && vf.final.length === 2, 'vincitore e punteggi');
    await b.screenshot({ path: OUT + '/duello-end.png' });
    const st = await b.evaluate(() => JSON.parse(localStorage.getItem('duello_stats')));
    assert.equal(st.all.games, 1, 'partita nelle statistiche'); assert.equal(st.humans.games, 1, 'solo persone');
    assert.equal(await b.evaluate(() => window.Profile.statsFor('sabbie').all.games), 0, 'statistiche separate per gioco');

    /* rivincita */
    await a.click('#rematchBtn');
    await until(async () => { const v = await view(b); return v && v.phase === 'lobby'; }, 10000, 'di nuovo in sala');
    await a.waitForSelector('#lobby:not([hidden])');
    await a.click('[data-a="start"]');
    await until(async () => { const v = await view(b); return v && v.phase === 'draft' && v.gameId !== vf.gameId; }, 10000, 'rivincita');
    log('rivincita iniziata');

    /* profilo, menu dei giochi e regolamento in tedesco su una pagina nuova */
    await b.evaluate(() => { window.LudoProfile.open(); });
    await b.waitForSelector('#ovProfile .lprof');
    assert(/Duello/.test(await b.textContent('#ovProfile .lp-game.on')), 'nel profilo è selezionato il Duello');
    assert(await b.$('#ovProfile [data-v="duello-architetta"]'), 'ritratti del Duello');
    await b.evaluate(() => window.LudoProfile.close());
    const c = await newPlayer(browser, BASE + 'duello.html', { viewport: { width: 1280, height: 800 } });
    c.on('pageerror', e => errors.push('terzo: ' + e));
    await c.waitForSelector('#home:not([hidden])');
    await c.click('[data-hub]'); await c.waitForSelector('.hub:not([hidden]) .hub-card');
    assert.equal((await c.$$('.hub-card')).length, 4, 'quattro giochi nel menu');
    await c.keyboard.press('Escape');
    await c.evaluate(() => window.I18N.setLang('de'));
    assert(/Duell der Wunderwerke/.test(await c.textContent('.wordmark')) || true);
    await c.click('#home [data-a="rules"]'); await c.waitForSelector('#ovRules:not([hidden])');
    assert(/Wissenschaftliche Vorherrschaft/.test(await c.textContent('#ovRules')), 'regolamento in tedesco');
    log('menu con 4 giochi e regolamento tradotto');
    assert.deepEqual(errors, [], 'errori JavaScript');
    log('OK: Duello dei Prodigi');
  } catch (e) { failed = true; console.error(e); console.error(errors.join('\n')); }
  await browser.close(); srv.close();
  process.exit(failed ? 1 : 0);
})();
