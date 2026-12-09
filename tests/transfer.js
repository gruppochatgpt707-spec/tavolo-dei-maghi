// Profilo unico: spostarlo su un altro dispositivo con il codice di 6 cifre (e con il testo da copiare).
const assert = require('assert');
const { startServer, launch, newPlayer } = require('./harness');
const PORT = 8143, BASE = `http://localhost:${PORT}/`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const srv = await startServer(PORT), browser = await launch(); let failed = false;
  try {
    const a = await newPlayer(browser, BASE + 'feudo.html', { viewport: { width: 1280, height: 860 } });
    const b = await newPlayer(browser, BASE + 'sabbie.html', { viewport: { width: 390, height: 844 }, touch: true, noDirect: true });
    await a.waitForSelector('#home:not([hidden])'); await b.waitForSelector('#home:not([hidden])');
    await a.evaluate(() => {
      Profile.save({ name: 'Francesco', av: 'p:sabbie-reverenda' });
      Profile.recordFor('feudo', 'f1', 'bots', { score: 80, place: 1, extra: { city: 30, road: 20, cloister: 10, field: 20 } }, 3);
      Profile.recordFor('sabbie', 's1', 'mixed', { score: 11, place: 1, extra: { conflicts: 4, alliances: 2, cards: 9 } }, 4);
    });
    await a.click('#profileChip'); await a.waitForSelector('#ovProfile .lprof');
    assert(/Il Feudo/.test(await a.textContent('#lpGames .lp-game.on')), 'nel Feudo il profilo mostra il Feudo');
    assert.equal(await a.textContent('#lpStats .stat b'), '1');
    await a.click('#lpMove summary'); await a.click('[data-lp="send"]');
    await a.waitForSelector('#lpSendBox:not([hidden])');
    const code = (await a.textContent('#lpCode')).replace(/\D/g, '');
    assert.equal(code.length, 6);
    console.log('• codice di trasferimento', code);
    await b.tap('#profileChip'); await b.waitForSelector('#ovProfile .lprof');
    await b.tap('#lpMove summary'); await b.fill('#lpRecv', code); await b.tap('[data-lp="recv"]');
    await b.waitForFunction(() => /ricevuto/.test(document.querySelector('#lpMsg').textContent), null, { timeout: 30000 });
    const got = await b.evaluate(() => [Profile.get().name, Profile.get().av, Profile.statsFor('feudo').all.games, Profile.statsFor('sabbie').mixed.games]);
    assert.deepEqual(got, ['Francesco', 'p:sabbie-reverenda', 1, 1]);
    assert.equal(await b.getAttribute('#lpAva', 'src'), 'art/avatars/sabbie-reverenda.webp');
    await a.waitForFunction(() => /arrivato/.test(document.querySelector('#lpSendMsg').textContent), null, { timeout: 10000 });
    console.log('• profilo arrivato sul telefono: nome, immagine e statistiche dei due giochi');
    /* con il testo */
    const txt = await a.evaluate(() => Profile.exportAll());
    assert(/^LUDO2:/.test(txt));
    await b.evaluate(() => { localStorage.clear(); });
    await b.fill('#lpImport', txt); await b.tap('[data-lp="paste"]');
    assert.equal(await b.evaluate(() => Profile.statsFor('feudo').all.games), 1);
    /* copia vecchia del Tavolo dei Maghi */
    const old = 'TAVOLO1:' + Buffer.from(JSON.stringify({ v: 1, profile: { id: 'gx', name: 'Vecchio', av: 'p:re' }, stats: { all: { games: 2 }, humans: {}, mixed: {}, bots: {}, legacy: {}, recent: [], recorded: [] } })).toString('base64');
    await b.fill('#lpImport', old); await b.tap('[data-lp="paste"]');
    assert.equal(await b.evaluate(() => Profile.get().name), 'Vecchio');
    console.log('• funzionano anche il testo nuovo e la vecchia copia del Tavolo dei Maghi');
    assert.deepEqual([...(a.errors || []), ...(b.errors || [])], [], 'errori JS');
    console.log('TRASFERIMENTO: OK');
  } catch (e) { failed = true; console.error(e); }
  await browser.close(); srv.close(); process.exit(failed ? 1 : 0);
})();
