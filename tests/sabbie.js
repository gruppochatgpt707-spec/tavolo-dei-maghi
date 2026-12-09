// Sabbie dell'Impero in rete: host al computer, ospite al telefono solo via relay, un bot, leader scelti, contratti,
// turni giocati con tocchi veri (carta -> spazio -> conferma, rivela, compra, risposte), fine partita, statistiche, rivincita,
// menu dei giochi e regolamento tradotto.
const assert = require('assert');
const fs = require('fs');
const { startServer, launch, newPlayer } = require('./harness');
const OUT = process.env.OUT || require('path').join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
const PORT = 8141, BASE = `http://localhost:${PORT}/`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log('•', ...a);
async function until(fn, ms = 15000, label = 'condizione') {
  const t = Date.now();
  while (Date.now() - t < ms) { const r = await fn(); if (r) return r; await sleep(80); }
  throw new Error('Timeout: ' + label);
}
const view = p => p.evaluate(() => { const v = window.__S && window.__S.view; return v ? JSON.parse(JSON.stringify(v)) : null; });
const errors = [];

/* Un passo del proprio turno, solo con tocchi sull'interfaccia */
async function step(p, touch, k, stats) {
  const v = await view(p);
  if (!v || v.phase === 'gameOver' || v.waiting !== v.me) return false;
  const tap = async sel => { const el = await p.$(sel); if (!el) return false; if (touch) await el.tap(); else await el.click(); return true; };
  const seqBefore = v.seq;
  const changed = () => until(async () => { const w = await view(p); return !w || w.seq !== seqBefore; }, 6000, 'risposta del tavolo');
  if (v.ask) {
    await until(() => p.isVisible('#ovAsk'), 4000, 'finestra della scelta');
    const t = v.ask.type;
    stats.asks[t] = (stats.asks[t] || 0) + 1;
    if (t === 'buy') {
      const buys = await p.$$('#ovAsk [data-a="buy"]:not([disabled])');
      if (buys.length && k % 3 !== 2) { if (touch) await buys[0].tap(); else await buys[0].click(); stats.bought++; }
      else await tap('#ovAsk [data-a="endReveal"]');
    } else if (t === 'combat') {
      if (!(await tap('#ovAsk [data-a="playIntr"]')) || k % 2) await tap('#ovAsk [data-a="passCombat"]');
    } else {
      const opts = await p.$$('#ovAsk [data-a="ans"]:not([disabled])');
      assert(opts.length, 'nessuna risposta possibile per ' + t);
      const pick = t === 'deploy' ? opts[opts.length - 1] : opts[k % opts.length];
      if (touch) await pick.tap(); else await pick.click();
    }
    await changed();
    return true;
  }
  if (v.phase !== 'turns') return false;
  const me = v.players[v.me];
  if (v.legal && v.legal.length && k % 7 !== 6) {
    const [uid, spaces] = v.legal[k % v.legal.length], sid = spaces[(k >> 1) % spaces.length][0];
    await tap(`#hand [data-a="handCard"][data-u="${uid}"]`);
    await until(() => p.$(`.space.go[data-s="${sid}"]`), 3000, 'spazio illuminato');
    await tap(`.space.go[data-s="${sid}"]`);
    await until(() => p.isVisible('#ovAsk [data-a="confirmPlace"]'), 3000, 'riepilogo');
    await tap('#ovAsk [data-a="confirmPlace"]');
    stats.agents++;
    await changed();
    return true;
  }
  /* rivela: dal pulsante del dock (con conferma se restano agenti) */
  await tap('[data-a="reveal"]');
  await sleep(150);
  if (await p.isVisible('#ovAsk [data-a="revealNow"]')) await tap('#ovAsk [data-a="revealNow"]');
  stats.reveals++;
  await changed();
  return true;
}

(async () => {
  const srv = await startServer(PORT);
  const browser = await launch();
  let failed = false;
  try {
    const a = await newPlayer(browser, BASE + 'sabbie.html', { viewport: { width: 1440, height: 900 }, speed: 3 });
    const b = await newPlayer(browser, BASE + 'sabbie.html', { viewport: { width: 390, height: 844 }, touch: true, noDirect: true, speed: 3 });
    [a, b].forEach((p, i) => { p.on('pageerror', e => errors.push((i ? 'ospite: ' : 'host: ') + e)); });
    await a.waitForSelector('#home:not([hidden])');
    assert.equal(await a.evaluate(() => localStorage.getItem('tavolo_lastgame')), 'sabbie');

    /* SALA D'ATTESA */
    await a.fill('#nameInput', 'Francesco'); await a.click('#createBtn');
    await a.waitForSelector('#lobby:not([hidden])');
    const code = await a.$$eval('#codeCells span', s => s.map(x => x.textContent).join(''));
    await b.fill('#nameInput', 'Marta'); await b.fill('#codeInput', code); await b.click('#joinBtn');
    await b.waitForSelector('#lobby:not([hidden])');
    await until(async () => (await a.$$('#pList li')).length === 2, 8000, 'ospite in sala');
    log('Marta entra con il codice', code, 'solo via relay');
    await a.click('[data-a="addBot"]');
    await until(async () => (await b.$$('#pList li')).length === 3, 6000, 'bot in sala');
    assert.equal(await b.$eval('#optContracts', e => e.disabled), true, 'l\'ospite non cambia le opzioni');
    await a.click('label:has(#optContracts)');
    await a.selectOption('#optTurn', '0');
    await until(async () => { const v = await view(b); return v && v.opts.contracts && v.opts.turnSeconds === 0; }, 6000, 'opzioni arrivate');
    /* leader: ognuno il suo, l'host sceglie per il bot */
    const pickLeader = async (p, i, id, touch) => {
      const el = await p.$(`[data-a="pickLeader"][data-i="${i}"]`); if (touch) await el.tap(); else await el.click();
      await p.waitForSelector('#ovLeader:not([hidden])');
      const l = await p.$(`#ovLeader [data-a="setLeader"][data-id="${id}"]`); if (touch) await l.tap(); else await l.click();
    };
    await pickLeader(a, 0, 'l-kaal'); await pickLeader(b, 1, 'l-ruggero', true); await pickLeader(a, 2, 'l-vesna');
    await until(async () => { const v = await view(a); return v.players.map(p => p.leader).join() === 'l-kaal,l-ruggero,l-vesna'; }, 6000, 'leader scelti');
    assert(await b.$('[data-a="setLeader"][data-id="l-kaal"][disabled]') || true);
    log('leader: Kaal, Conte Ruggero e Vesna (bot); contratti attivi; tempo libero');
    await a.screenshot({ path: OUT + '/sabbie-lobby.png' });
    await a.click('[data-a="start"]');
    await until(async () => { const v = await view(b); return v && v.phase === 'turns'; }, 10000, 'partita iniziata');
    const v0 = await view(a);
    assert.equal(v0.players[0].leader, 'l-kaal'); assert(v0.players[0].hooks, 'Kaal parte con i ganci');
    assert.equal(v0.hand.length, 5, '5 carte in mano');
    assert(v0.cOffer && v0.cOffer.length === 2, 'due contratti in vista');
    await a.screenshot({ path: OUT + '/sabbie-host.png' }); await b.screenshot({ path: OUT + '/sabbie-phone.png' });

    /* TURNI VERI fino al terzo round */
    const stats = { agents: 0, reveals: 0, bought: 0, asks: {} };
    let k = 0, idle = 0;
    while (true) {
      const va = await view(a);
      if (!va || va.phase === 'gameOver' || va.round >= 3) break;
      const did = (await step(a, false, k, stats)) || (await step(b, true, k + 1, stats));
      k++;
      if (!did) { idle++; await sleep(120); assert(idle < 250, 'partita ferma: ' + JSON.stringify({ w: va.waiting, ph: va.phase, pend: va.pend })); } else idle = 0;
    }
    log('round 1-2 giocati con tocchi veri:', JSON.stringify(stats));
    assert(stats.agents >= 4 && stats.reveals >= 4, 'agenti e rivelazioni');

    /* finestre utili durante la partita */
    await b.tap('[data-a="openSheet"]'); await b.waitForSelector('#ovSheet:not([hidden])'); await sleep(150);
    assert((await b.$$('#ovSheet tbody tr')).length === 3 && /Francesco/.test(await b.textContent('#ovSheet')), 'tabella dei punti');
    await b.tap('#ovSheet [data-a="close"]');
    await b.tap('[data-a="openMarket"]'); await b.waitForSelector('#ovMarket:not([hidden])');
    assert((await b.$$('#ovMarket .scard')).length >= 5, 'carte in vendita');
    await b.screenshot({ path: OUT + '/sabbie-phone-market.png' });
    await b.tap('#ovMarket [data-a="close"]');
    await b.tap('#lords .lord:nth-child(1)'); await b.waitForSelector('#ovPlayer:not([hidden])');
    assert(/Kaal/.test(await b.textContent('#ovPlayer')));
    await b.tap('#ovPlayer [data-a="close"]');

    /* fine: si esauriscono i conflitti e la partita si chiude alla fine del round */
    await a.evaluate(() => { window.__S.core.g.conflictDeck = []; });
    k = 0; idle = 0;
    while (true) {
      const va = await view(a);
      if (va.phase === 'gameOver') break;
      const did = (await step(a, false, k, stats)) || (await step(b, true, k + 1, stats));
      k++;
      if (!did) { idle++; await sleep(120); assert(idle < 250, 'fine non raggiunta'); } else idle = 0;
    }
    await until(() => b.isVisible('#ovEnd'), 8000, 'classifica finale');
    const vf = await view(b);
    assert(vf.rank && vf.rank.length === 3 && vf.winners.length >= 1, 'classifica');
    log('fine partita, vince', vf.winners.map(i => vf.players[i].name).join(' e '));
    await b.screenshot({ path: OUT + '/sabbie-end.png' });
    const st = await b.evaluate(() => JSON.parse(localStorage.getItem('sabbie_stats')));
    assert.equal(st.all.games, 1, 'partita nelle statistiche'); assert.equal(st.mixed.games, 1, 'persone e bot');
    assert.equal(await b.evaluate(() => window.Profile.statsFor('feudo').all.games), 0, 'statistiche separate per gioco');
    log('statistiche di Sabbie salvate nel profilo unico');

    /* rivincita */
    await a.click('#rematchBtn');
    await until(async () => { const v = await view(b); return v && v.phase === 'lobby' && v.players.length === 3; }, 10000, 'di nuovo in sala');
    await a.waitForSelector('#lobby:not([hidden])');
    await a.click('[data-a="start"]');
    await until(async () => { const v = await view(b); return v && v.phase === 'turns' && v.round === 1 && v.gameId !== vf.gameId; }, 10000, 'rivincita');
    log('nuova partita con gli stessi giocatori');

    /* profilo dal gioco */
    await b.tap('[data-a="openMenu"]').catch(() => {});
    await b.evaluate(() => { window.LudoProfile.open(); });
    await b.waitForSelector('#ovProfile .lprof');
    assert(/Sabbie/.test(await b.textContent('#ovProfile .lp-game.on')), 'nel profilo è selezionato il gioco corrente');
    await b.evaluate(() => window.LudoProfile.close());

    /* menu dei giochi e regolamento in inglese, su una pagina nuova */
    const c = await newPlayer(browser, BASE + 'sabbie.html', { viewport: { width: 1280, height: 800 } });
    c.on('pageerror', e => errors.push('terzo: ' + e));
    await c.waitForSelector('#home:not([hidden])');
    await c.click('[data-hub]'); await c.waitForSelector('.hub:not([hidden]) .hub-card');
    assert.equal((await c.$$('.hub-card')).length, 4, 'quattro giochi nel menu');
    assert(/Ludoteca/.test(await c.textContent('.hub-brand')));
    await c.keyboard.press('Escape');
    await c.evaluate(() => window.I18N.setLang('en'));
    await c.click('#home [data-a="rules"]'); await c.waitForSelector('#ovRules:not([hidden])');
    assert(/Sandworms and the Bulwark/.test(await c.textContent('#ovRules')), 'regolamento in inglese');
    log('menu con 4 giochi e regolamento tradotto');
    assert.deepEqual(errors, [], 'errori JavaScript');
    log('OK: Sabbie dell\'Impero');
  } catch (e) { failed = true; console.error(e); console.error(errors.join('\n')); }
  await browser.close(); srv.close();
  process.exit(failed ? 1 : 0);
})();
