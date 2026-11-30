// Chat vocale con un iPhone che non riesce a fare la chiamata diretta: la voce passa dalla strada di riserva.
const assert = require('assert');
const { startServer, launch, newPlayer } = require('./harness');
const PORT = 8133, BASE = `http://localhost:${PORT}/`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log('•', ...a);
async function until(fn, ms = 15000, label = 'condizione') {
  const t = Date.now();
  while (Date.now() - t < ms) { const r = await fn(); if (r) return r; await sleep(200); }
  throw new Error('Timeout: ' + label);
}
(async () => {
  const srv = await startServer(PORT), browser = await launch();
  let failed = false;
  try {
    const android = await newPlayer(browser, BASE, { viewport: { width: 412, height: 860 } });
    const iphone = await newPlayer(browser, BASE, { viewport: { width: 390, height: 844 }, noDirect: true });
    const android2 = await newPlayer(browser, BASE, { viewport: { width: 412, height: 860 } });
    await android.fill('#nameInput', 'Anna'); await android.click('#createBtn'); await android.waitForSelector('#lobby:not([hidden])');
    const code = await android.$$eval('#codeCells span', s => s.map(x => x.textContent).join(''));
    for (const [p, n] of [[iphone, 'Ines'], [android2, 'Bruno']]) { await p.fill('#nameInput', n); await p.fill('#codeInput', code); await p.click('#joinBtn'); await p.waitForSelector('#lobby:not([hidden])', { timeout: 25000 }); }
    /* luoghi diversi, poi tutti in voce */
    const places = ['A', 'B', 'C'];
    for (const [i, p] of [android, iphone, android2].entries()) {
      await p.click('#lobbyVoice'); await p.click(`[data-a="place"][data-l="${places[i]}"]`); await p.click('[data-a=voiceJoin]');
    }
    await until(() => android.evaluate(() => window.__S.view.players.filter(p => p.voice).length === 3), 10000, 'tutti in voce');
    log('tre dispositivi in voce, uno è un iPhone senza chiamata diretta');
    const pid = p => p.evaluate(() => window.__S.link.peer.id);
    const [aId, iId, bId] = await Promise.all([android, iphone, android2].map(pid));
    await until(() => android.evaluate(b => window.__S.voice.peerState(b) === 'live', bId), 15000, 'Android-Android diretti');
    log('i due Android si sentono con la chiamata diretta');
    await until(() => iphone.evaluate(a => window.__S.voice.peerState(a) === 'relay' && window.__S.voice.rx[a] && Date.now() - window.__S.voice.rx[a].at < 2000, aId), 30000, 'l\'iPhone sente Anna dalla riserva');
    await until(() => android.evaluate(i => window.__S.voice.rx[i] && Date.now() - window.__S.voice.rx[i].at < 2000, iId), 30000, 'Anna sente l\'iPhone');
    await until(() => android2.evaluate(i => window.__S.voice.rx[i] && Date.now() - window.__S.voice.rx[i].at < 2000, iId), 30000, 'Bruno sente l\'iPhone');
    log('l\'iPhone sente gli altri e gli altri sentono l\'iPhone, dalla strada di riserva');
    const dup = await android.evaluate(b => window.__S.voice.rx[b] ? Date.now() - window.__S.voice.rx[b].at : null, bId);
    assert(dup === null || dup > 1500, 'tra i due Android la voce non deve arrivare due volte');
    log('tra i due Android la voce arriva solo dalla chiamata diretta, senza doppioni');
    const st = await iphone.evaluate(() => document.querySelector('#ovVoice') && document.querySelector('#ovVoice').textContent);
    /* microfono spento: l'iPhone smette di spedire */
    await iphone.evaluate(() => window.__S.voice.setMuted(true)); await sleep(2500);
    const quiet = await android.evaluate(i => Date.now() - window.__S.voice.rx[i].at, iId);
    assert(quiet > 1500, 'con il microfono spento non deve arrivare voce'); log('con il microfono spento la voce smette di arrivare');
    const errs = [android, iphone, android2].flatMap(p => p.errors || []);
    assert.deepStrictEqual(errs, [], 'errori JS: ' + errs.join(' | ')); log('nessun errore JavaScript');
  } catch (e) { failed = true; console.error('ERRORE', e); }
  await browser.close(); srv.close(); process.exit(failed ? 1 : 0);
})();
