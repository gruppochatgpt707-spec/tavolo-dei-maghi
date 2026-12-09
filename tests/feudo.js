// Il Feudo in rete: host al computer, ospite al telefono via relay, espansioni, bot, turni veri, fine partita,
// menu dei giochi e passaggio da un gioco all'altro.
const assert = require('assert');
const fs = require('fs');
const { startServer, launch, newPlayer } = require('./harness');
const OUT = process.env.OUT || require('path').join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
const PORT = 8137, BASE = `http://localhost:${PORT}/`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log('•', ...a);
async function until(fn, ms = 15000, label = 'condizione') {
  const t = Date.now();
  while (Date.now() - t < ms) { const r = await fn(); if (r) return r; await sleep(80); }
  throw new Error('Timeout: ' + label);
}
const view = p => p.evaluate(() => { const v = window.__S && window.__S.view; return v ? JSON.parse(JSON.stringify(v)) : null; });

// Gioca il proprio turno con tocchi veri sul tabellone (casella, posa, seguace o salta)
async function playTurn(p, touch, k) {
  const v = await view(p);
  if (!v || v.final || v.turn !== v.me) return false;
  const tap = async (x, y) => { if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); };
  if (v.phase === 'place' && v.legal && v.legal.length) {
    const T0 = Date.now();
    const pick = () => p.evaluate(i => {
      const v = window.__S.view, cv = document.getElementById('board'), n = v.legal.length;
      for (let j = 0; j < n; j++) { const c = v.legal[(i + j) % n], q = window.__w2s(c[0], c[1]); if (document.elementFromPoint(q[0], q[1]) === cv) return q; }
      return null;
    }, k);
    let pt = await pick(), prev = null;
    for (let w = 0; w < 20 && pt && (!prev || Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) > 0.5); w++) { prev = pt; await sleep(120); pt = await pick(); }
    if (!pt) { await p.click('[data-a="zoomFit"]'); await sleep(200); pt = await pick(); }
    assert(pt, 'nessuna casella libera visibile');
    await tap(pt[0], pt[1]); await sleep(120);
    if (await p.$('[data-a="confirmTile"][disabled]')) { const d = await p.evaluate(() => [window.__S.sel, window.__S.view.turn, window.__S.view.me]); throw new Error('tocco a vuoto ' + JSON.stringify([pt, d, touch])); }
    if (k % 3 === 0) { if (!(await p.$('[data-a="rotR"][disabled]'))) await p.click('[data-a="rotR"]', { timeout: 2000 }).catch(() => {}); await sleep(60); }
    try { await p.click('[data-a="confirmTile"]', { timeout: 4000 }); }
    catch (e) { const d = await p.evaluate(() => { const v = window.__S.view; return [window.__S.sel, v.turn, v.me, v.phase, v.turnNo, v.paused]; }); throw new Error('posa non riuscita ' + JSON.stringify([v.turnNo, d, touch, Date.now() - T0, await p.evaluate(() => document.querySelector('.toast, #toast') && document.querySelector('.toast, #toast').textContent)])); }
    await until(async () => { const w = await view(p); return !w || w.phase !== 'place' || w.turnNo !== v.turnNo || w.turn !== v.turn; }, 5000, 'tessera posata');
    return true;
  }
  if (v.phase === 'follower' && v.fopts) {
    if (v.fopts.length && k % 2 === 0) {
      const sp = await p.evaluate(() => { const v = window.__S.view, lt = v.board.find(b => b[1] + ',' + b[2] === v.last), rd = window.Feudo.rot(lt[0], lt[3]), o = v.fopts[0], s = rd.spots[o.f]; return window.__w2s(lt[1] + s[0], lt[2] + s[1]); });
      await tap(sp[0], sp[1]); await sleep(120);
      await p.click('[data-a="confirmFol"]');
    } else await p.click('[data-a="skipFol"]');
    await until(async () => { const w = await view(p); return !w || w.phase !== 'follower' || w.turnNo !== v.turnNo || w.turn !== v.turn; }, 5000, 'seguace');
    return true;
  }
  return false;
}
const sig = v => JSON.stringify({ b: v.board, s: v.players.map(x => [x.score, x.meeples]), t: v.turn, n: v.turnNo });

(async () => {
  const srv = await startServer(PORT);
  const browser = await launch();
  let failed = false;
  try {
    const a = await newPlayer(browser, BASE + 'feudo.html', { viewport: { width: 1440, height: 900 }, speed: 3 });
    const b = await newPlayer(browser, BASE + 'feudo.html', { viewport: { width: 390, height: 844 }, touch: true, noDirect: true, speed: 3 });
    await a.waitForSelector('#home:not([hidden])');
    assert.equal(await a.evaluate(() => localStorage.getItem('tavolo_lastgame')), 'feudo');

    /* SALA D'ATTESA */
    await a.fill('#nameInput', 'Francesco'); await a.click('#createBtn');
    await a.waitForSelector('#lobby:not([hidden])');
    const code = await a.$$eval('#codeCells span', s => s.map(x => x.textContent).join(''));
    await b.fill('#nameInput', 'Marta'); await b.fill('#codeInput', code); await b.click('#joinBtn');
    await b.waitForSelector('#lobby:not([hidden])');
    await until(async () => (await a.$$('#pList li')).length === 2, 8000, 'ospite in sala');
    log('Marta entra con il codice', code, '(solo relay, niente collegamento diretto)');

    assert.equal(await b.$eval('#o-inns', e => e.disabled), true, 'l\'ospite non può cambiare le espansioni');
    for (const k of ['inns', 'traders', 'king', 'abbey']) { await a.click(`label:has(#o-${k})`); await sleep(150); }
    await a.click('label:has(#optNoFarm)').catch(async () => { await a.check('#optNoFarm'); });
    await until(async () => (await b.$$('#expList .exp.on')).length === 4 && await b.$eval('#optNoFarm', e => e.checked), 6000, 'espansioni arrivate all\'ospite');
    const pc = await b.textContent('#pCount');
    assert(/6/.test(pc), 'con le locande si arriva a 6: ' + pc);
    log('espansioni attive anche per l\'ospite; posti:', pc.trim());

    await a.click('[data-a="addBot"]');
    await until(async () => (await b.$$('#pList li')).length === 3, 6000, 'bot in sala');
    await a.click('[data-a="botLevel"][data-d="1"]');
    await until(async () => { const v = await view(b); return v.players[2].level === 'hard'; }, 4000, 'livello del bot');
    log('bot aggiunto e portato a Difficile');
    await a.screenshot({ path: `${OUT}/feudo-lobby-desktop.png` });
    await b.screenshot({ path: `${OUT}/feudo-lobby-phone.png` });

    /* PARTITA */
    await a.click('#startBtn');
    await Promise.all([a.waitForSelector('#game:not([hidden])'), b.waitForSelector('#game:not([hidden])')]);
    const v0 = await view(b);
    assert.equal(v0.game, 'feudo'); assert.equal(v0.players.length, 3); assert(v0.gopts.inns && v0.gopts.traders && v0.gopts.king && v0.gopts.abbey && v0.gopts.noFarmers);
    log('partita iniziata, tessere nel sacchetto:', v0.pileLeft);

    let k = 0, t0 = Date.now();
    while (Date.now() - t0 < 90000) {
      const va = await view(a); if (va.board.length >= 14) break;
      const did = (await playTurn(a, false, k)) || (await playTurn(b, true, k)); k++;
      if (!did) await sleep(150);
    }
    await until(async () => { const va = await view(a), vb = await view(b); return va && vb && sig(va) === sig(vb); }, 8000, 'viste allineate');
    const vm = await view(a);
    assert(vm.board.length >= 14, 'tessere posate: ' + vm.board.length);
    vm.players.forEach(p => assert(p.meeples >= 0 && p.meeples <= 7));
    log('dopo', vm.board.length, 'tessere le due viste coincidono; punti', vm.players.map(p => p.name + ' ' + p.score).join(', '));
    await a.screenshot({ path: `${OUT}/feudo-game-desktop.png` });
    await b.screenshot({ path: `${OUT}/feudo-game-phone.png` });

    // tabella e tessere rimaste sul telefono
    await b.click('[data-a="openLeft"]'); await b.waitForSelector('#ovLeft:not([hidden])');
    assert((await b.$$('#leftGrid .lt')).length > 5); await b.click('#ovLeft .x');

    /* FINE: si accorcia il sacchetto dell'host */
    await a.evaluate(() => { const g = window.__S.core.g; g.pile.splice(3); g.riverPile = []; });
    t0 = Date.now();
    while (Date.now() - t0 < 60000) {
      if (await a.$('#ovEnd:not([hidden])') || await a.$('#fshow:not([hidden])')) break;
      const did = (await playTurn(a, false, k)) || (await playTurn(b, true, k)); k++;
      if (!did) await sleep(150);
    }
    /* conteggio finale a tappe: sul telefono si salta, al computer si guarda fino in fondo */
    await b.waitForSelector('#fshow.on', { timeout: 15000 });
    const steps = new Set();
    for (let i = 0; i < 40 && !(await b.$('#ovEnd:not([hidden])')); i++) { const st = await b.$eval('#fshow', e => e.dataset.step || '').catch(() => ''); if (st) steps.add(st); if (steps.size >= 1 && i > 6) break; await sleep(250); }
    await b.screenshot({ path: `${OUT}/feudo-show-phone.png` });
    if (await b.$('#fshow:not([hidden]) [data-a="skipShow"]')) await b.tap('#fshow [data-a="skipShow"]');
    log('conteggio finale a tappe:', [...steps].join(', ') || '(nessun punto da contare)', '— saltato sul telefono');
    await Promise.all([a.waitForSelector('#ovEnd:not([hidden])', { timeout: 60000 }), b.waitForSelector('#ovEnd:not([hidden])', { timeout: 15000 })]);
    assert(await a.$('#fshow[hidden]'), 'il conteggio si chiude da solo');
    const ve = await view(b);
    assert(ve.final && ve.winners.length >= 1);
    ve.players.forEach(p => { const c = p.cat, sum = c.city + c.road + c.cloister + c.field + c.goods + c.king; assert.equal(sum, p.score, 'punti per categoria = totale per ' + p.name); });
    assert.equal((await b.$$('#endTable tr')).length >= 4, true, 'tabella finale');
    assert.equal(await b.evaluate(() => window.Profile.statsFor('feudo').all.games), 1, 'statistiche del Feudo nel profilo');
    log('fine partita su entrambi; vince', ve.winners.map(i => ve.players[i].name).join(' e '));
    await b.screenshot({ path: `${OUT}/feudo-end-phone.png` });

    /* MENU DEI GIOCHI */
    const h = await newPlayer(browser, BASE + 'index.html', { viewport: { width: 390, height: 844 }, touch: true });
    await h.waitForSelector('#home:not([hidden])');
    await h.click('.hubbtn'); await h.waitForSelector('.hub.open');
    assert.equal((await h.$$('.hub-card')).length, 3);
    await h.screenshot({ path: `${OUT}/hub-phone.png` });
    await h.click('.hub-card[data-game="feudo"]');
    await h.waitForURL(/feudo\.html/); await h.waitForSelector('body.feudo #home:not([hidden])');
    log('dal Tavolo dei Maghi al Feudo con il menu a tre linee');
    await h.goto(BASE + 'index.html'); await h.waitForURL(/feudo\.html/);
    log('riaprendo il sito si torna all\'ultimo gioco usato');
    await h.click('.hubbtn'); await h.waitForSelector('.hub.open'); await h.click('.hub-card[data-game="maghi"]');
    await h.waitForURL(u => !/feudo/.test(u)); await h.waitForSelector('#home:not([hidden])'); await sleep(300);
    assert(!/feudo/.test(h.url())); assert.equal(await h.evaluate(() => localStorage.getItem('tavolo_lastgame')), 'maghi');
    log('e di nuovo ai Maghi');

    /* LINGUA */
    const e = await newPlayer(browser, BASE + 'feudo.html', { viewport: { width: 390, height: 844 }, touch: true });
    await e.waitForSelector('#home:not([hidden])');
    await e.click('[data-langpick] [data-l="en"]'); await sleep(200);
    await e.click('#home [data-a="rules"]'); await e.waitForSelector('#ovRules:not([hidden])');
    const rt = await e.textContent('#ovRules');
    assert(/The goal/.test(rt) && /Expansion: The river/.test(rt) && !/Lo scopo/.test(rt), 'regolamento in inglese');
    log('regolamento in inglese');

    for (const [n, p] of [['host', a], ['ospite', b], ['menu', h], ['lingua', e]]) assert.deepEqual(p.errors, [], 'errori JS ' + n + ': ' + p.errors.join(' | '));
    log('nessun errore JS');
  } catch (err) { failed = true; console.error('✗', err.message); }
  await browser.close(); srv.close();
  console.log(failed ? 'FEUDO: FALLITO' : 'FEUDO: OK');
  process.exit(failed ? 1 : 0);
})();
