// Giochi di gruppo in rete: Rotte Segrete (squadre, schermo del tavolo, timoniere che si scollega, un telefono solo,
// una ciurma sola) e Cento Lanterne (telefoni condivisi, arrivo in ritardo, fila, tre livelli). Fino a 16 dispositivi.
// Si controlla anche che i segreti non arrivino mai a chi non deve vederli, e che nessun testo resti in italiano.
const assert = require('assert');
const fs = require('fs');
const { startServer, launch, newPlayer } = require('./harness');
const OUT = process.env.OUT || require('path').join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
const PORT = 8151, BASE = `http://localhost:${PORT}/`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log('•', ...a);
async function until(fn, ms = 15000, label = 'condizione') { const t = Date.now(); while (Date.now() - t < ms) { const r = await fn(); if (r) return r; await sleep(80); } throw new Error('Timeout: ' + label); }
const view = p => p.evaluate(() => { const v = window.__S && window.__S.view; return v ? JSON.parse(JSON.stringify(v)) : null; });
const PHONE = { viewport: { width: 390, height: 844 }, touch: true };
const all = [];
async function open(browser, page, name, o) { const p = await newPlayer(browser, BASE + page, Object.assign({}, PHONE, o)); all.push([name, p]); await p.waitForSelector('#home:not([hidden])'); await p.fill('#nameInput', name); return p; }
async function join(p, code) { await p.fill('#codeInput', code); await p.click('#joinBtn'); await p.waitForFunction(() => window.__S.view, null, { timeout: 20000 }); }
const codeOf = async p => { await p.waitForSelector('#lobby:not([hidden])'); return p.$$eval('#codeCells span', s => s.map(x => x.textContent).join('')); };
/* testi rimasti in italiano: qualunque scritta identica a una frase italiana che ha una traduzione diversa */
const left = p => p.evaluate(() => {
  const k = ['en', 'es', 'fr', 'de'].indexOf(I18N.lang) + 1, m = new Set(window.I18N_ROWS.filter(r => r[k] && r[k] !== r[0]).map(r => r[0].replace(/\s+/g, ' ').trim())), same = new Set(window.I18N_ROWS.map(r => String(r[k]).trim())), out = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const t = n.nodeValue.replace(/\s+/g, ' ').trim(), q = n.parentNode; if (!t || ['SCRIPT', 'STYLE'].includes(q.nodeName) || q.closest('[lang="it"],.pn>b')) continue; if (m.has(t) && !same.has(t)) out.push(I18N.lang + ': ' + t); }
  document.querySelectorAll('[placeholder],[aria-label]').forEach(e => ['placeholder', 'aria-label'].forEach(a => { const t = (e.getAttribute(a) || '').trim(); if (m.has(t) && !same.has(t)) out.push(I18N.lang + ' @' + t); }));
  return [...new Set(out)];
});
async function langs(p) { let o = []; for (const l of ['en', 'es', 'fr', 'de']) { await p.evaluate(l => I18N.setLang(l), l); await sleep(120); o = o.concat(await left(p)); } await p.evaluate(() => I18N.setLang('it')); await sleep(100); return o; }

(async () => {
  const srv = await startServer(PORT), browser = await launch(); let failed = false; const it = [];
  try {
    if (!process.env.ONLY16) {
    /* ================= ROTTE SEGRETE ================= */
    const a = await open(browser, 'rotte.html', 'Franco');
    it.push(...await langs(a));
    await a.click('#createBtn'); const code = await codeOf(a);
    const names = ['Anna', 'Bea', 'Carlo', 'Tablet'], P = [a];
    for (const n of names) { const p = await open(browser, 'rotte.html', n, n === 'Tablet' ? { viewport: { width: 1280, height: 800 } } : n === 'Bea' ? { noDirect: true } : {}); await join(p, code); P.push(p); }
    const [, b, c, d, t] = P;
    await t.click('#tableBtn');
    await until(async () => (await view(a)).players.filter(p => p.team === 2).length === 1, 6000, 'schermo del tavolo');
    /* Franco e Bea: Alba; Anna e Carlo: Luna; Franco e Anna al timone */
    let v = await view(a); assert.deepEqual(v.players.slice(0, 4).map(p => p.team), [0, 1, 0, 1]); assert.deepEqual(v.players.map(p => p.cap), [true, true, false, false, false]);
    await c.click('[data-a="cap"]'); await until(async () => (await view(a)).players[2].cap, 5000, 'Bea al timone'); await a.click('[data-a="cap"][data-p="' + v.players[0].pid + '"]'); await until(async () => (await view(a)).players[0].cap, 5000, 'Franco al timone');
    await a.click('label:has(#useCustom)'); await a.waitForSelector('#customWords:not([hidden])'); await a.fill('#customWords', 'gattopardo, zio Beppe, Ponza, tombolone, chitarrata, bocciodromo'); await a.press('#customWords', 'Tab');
    await until(async () => (await view(b)).opts.custom.length === 6, 5000, 'parole vostre');
    it.push(...await langs(a)); await a.screenshot({ path: OUT + '/rotte-lobby.png' });
    await a.click('#startBtn'); await until(async () => { const x = await Promise.all(P.map(view)); return x.every(q => q && q.phase === 'clue'); }, 10000, 'partita iniziata');
    let V = await Promise.all(P.map(view));
    assert.equal(V[0].words.length, 25); assert.equal(new Set(V[0].words).size, 25);
    assert.equal(V[0].words.filter(w => ['gattopardo', 'zio beppe', 'ponza', 'tombolone', 'chitarrata', 'bocciodromo'].includes(w)).length, 5, 'cinque parole vostre');
    assert(V[0].key && V[1].key && !V[2].key && !V[3].key && !V[4].key, 'la carta segreta arriva solo ai timonieri');
    assert(!(await c.$('.isle.key')) && (await a.$$('.isle.key')).length === 25 && await c.isHidden('#keyBtn'));
    log('Rotte: 5 dispositivi, carta segreta solo ai due timonieri, 5 parole vostre in tavola');
    const key = V[0].key, caps = [a, b], crew = [c, d]; let turn = V[0].turn;
    /* indizio vietato, poi valido */
    const cap = caps[turn], cr = crew[turn], oth = crew[1 - turn];
    await cap.fill('#clueIn', V[0].words[0]); await cap.click('#clueForm button[type=submit]'); await until(() => cap.isVisible('.toast.bad'), 4000, 'indizio rifiutato'); assert.equal((await view(cap)).phase, 'clue');
    await cap.fill('#clueIn', 'xilofono'); await cap.click('[data-a="num"][data-n="2"]'); await cap.click('#clueForm button[type=submit]');
    await until(async () => { const q = await view(cr); return q.phase === 'guess' && q.clue.w === 'xilofono' && q.clue.n === 2; }, 5000, 'indizio');
    assert(await oth.$eval('.isle', e => e.disabled) && !(await cap.$('[data-a="openIsle"]')), 'solo la ciurma di turno tocca le isole');
    const mine = key.map((k, i) => k === turn ? i : -1).filter(i => i >= 0);
    await cr.tap(`.isle[data-i="${mine[0]}"]`); await until(() => oth.$(`.isle[data-i="${mine[0]}"] .mk`), 5000, 'segno visibile a tutti');
    await sleep(2800); await cr.tap('[data-a="openIsle"]'); await until(async () => (await view(b)).open[mine[0]], 5000, 'isola scoperta'); assert.equal((await view(a)).turn, turn);
    /* lo schermo del tavolo scopre la seconda, poi un'isola di mare calmo chiude il turno */
    await t.click(`.isle[data-i="${mine[1]}"]`); await t.click('[data-a="openIsle"]'); await until(async () => (await view(b)).open[mine[1]], 5000, 'seconda isola dal tavolo');
    await c.screenshot({ path: OUT + '/rotte-phone.png' }); await t.screenshot({ path: OUT + '/rotte-table.png' }); await caps[0].screenshot({ path: OUT + '/rotte-cap.png' });
    await t.click(`.isle[data-i="${key.indexOf(2)}"]`); await t.click('[data-a="openIsle"]'); await until(async () => (await view(b)).turn === 1 - turn, 5000, 'turno passato');
    it.push(...await langs(t)); it.push(...await langs(caps[1 - turn]));
    /* un timoniere si scollega: un altro prende il timone; poi rientra */
    await b.context().close(); await until(async () => !(await view(a)).players[1].connected, 25000, 'Anna si scollega');
    await d.waitForSelector('[data-a="helm"]'); await d.click('[data-a="helm"]'); await until(async () => (await view(d)).key, 5000, 'Carlo vede la carta segreta');
    log('Rotte: indizi, segni, schermo del tavolo e cambio di timoniere');
    /* un nuovo telefono entra a partita iniziata */
    const e = await open(browser, 'rotte.html', 'Elena'); await e.fill('#codeInput', code); await e.click('#joinBtn'); await until(async () => (await view(e)) || await e.isVisible('#seatChoice'), 15000, 'ingresso'); if (!(await view(e))) await e.click('#seatChoice [data-i="-1"]'); await until(async () => (await view(e)), 10000, 'Elena dentro'); assert(!(await view(e)).key);
    /* fino alla fine: il tavolo gioca per tutti */
    for (let n = 0; n < 40; n++) {
      v = await view(t); if (v.phase === 'gameOver') break;
      if (v.phase === 'clue') { const who = v.turn === 0 ? a : d; await who.fill('#clueIn', ''); await who.click('[data-a="num"][data-n="-1"]'); await who.click('#clueForm button[type=submit]'); await until(async () => (await view(t)).phase === 'guess', 5000, 'indizio a voce'); continue; }
      const i = v.open.findIndex((o, j) => !o && key[j] === v.turn), s = v.step; await sleep(60); await t.click(`.isle[data-i="${i}"]`); await t.click('[data-a="openIsle"]'); await until(async () => (await view(t)).step > s && ((await view(t)).open[i]), 5000, 'isola');
    }
    v = await view(c); assert.equal(v.phase, 'gameOver'); assert(v.key, 'alla fine la carta si vede tutta'); await until(() => c.isVisible('#ovEnd'), 9000, 'risultato'); await c.screenshot({ path: OUT + '/rotte-end.png' });
    it.push(...await langs(a));
    assert.equal(await a.evaluate(() => Profile.statsFor('rotte').all.games), 1, 'statistiche'); assert.equal(await t.evaluate(() => Profile.statsFor('rotte').all.games), 0);
    /* rivincita: parole tutte nuove e timonieri ruotati */
    const w1 = v.words; await a.click('#rematchBtn'); await until(async () => { const q = await view(c); return q.phase === 'clue' && q.words.join() !== w1.join(); }, 9000, 'rivincita');
    v = await view(c); const cu = ['gattopardo', 'zio beppe', 'ponza', 'tombolone', 'chitarrata', 'bocciodromo']; assert.equal(v.words.filter(w => w1.includes(w) && !cu.includes(w)).length, 0, 'nessuna parola ripetuta');
    assert(!v.players[0].cap && v.players[2].cap, 'timoniere ruotato');
    log('Rotte: fine partita, statistiche, rivincita con 25 parole nuove');

    /* chi ha creato la partita ricarica la pagina: la riprende e gli altri si ricollegano da soli */
    a.on('dialog', x => x.accept().catch(() => {})); const w2 = v.words.join(); await a.reload(); await a.waitForSelector('[data-a="resumeHost"]'); await a.click('[data-a="resumeHost"]');
    await until(async () => { const q = await view(a); return q && q.words && q.words.join() === w2 && q.players.filter(p => p.connected).length >= 4; }, 45000, 'partita ripresa'); await until(() => c.isHidden('#ovConn'), 15000, 'ospite ricollegato');
    await c.fill('#clueIn', '').catch(() => {}); log('Rotte: dopo una ricarica di chi ha creato la partita si riprende da dove si era');
    /* chi ha creato la partita esce: gli altri vengono avvisati */
    await a.click('[data-a="openMenu"]'); await a.click('[data-a="askExit"]'); await a.click('#exitConfirm [data-a="exitNow"]'); await until(async () => await c.isVisible('#home') && /chiusa/.test(await c.textContent('#homeMsg')), 8000, 'avviso di chiusura');
    /* un telefono solo: la carta si vede solo tenendo premuto */
    const s = await open(browser, 'rotte.html', 'Solo'); await s.click('[data-a="solo"]'); await s.click('#startBtn'); await s.waitForSelector('#game:not([hidden])'); await sleep(1300);
    assert.equal((await s.$$('.isle.key')).length, 0); const bx = await s.locator('#keyBtn').boundingBox(); await s.mouse.move(bx.x + 30, bx.y + 12); await s.mouse.down(); await sleep(150); assert.equal((await s.$$('.isle.key')).length, 25); await s.mouse.up(); await sleep(150); assert.equal((await s.$$('.isle.key')).length, 0);
    /* una ciurma sola in due: la ciurma fantasma */
    const g1 = await open(browser, 'rotte.html', 'Uno'); await g1.click('#createBtn'); const gc = await codeOf(g1); const g2 = await open(browser, 'rotte.html', 'Due'); await join(g2, gc); await g2.click('[data-a="team"][data-t="0"]'); await until(async () => (await view(g1)).coopLobby, 5000, 'una ciurma sola'); await g1.click('#startBtn');
    await until(async () => (await view(g2)).coop, 6000, 'contro il mare'); const gv = await view(g1); await g1.click('#clueForm button[type=submit]'); await until(async () => (await view(g2)).phase === 'guess', 5000); await sleep(2800); await g2.tap(`.isle[data-i="${gv.key.indexOf(2)}"]`); await g2.tap('[data-a="openIsle"]');
    await until(async () => (await view(g2)).left[1] === 7, 5000, 'la ciurma fantasma scopre'); assert.equal((await view(g2)).turn, 0); it.push(...await langs(g2));
    log('Rotte: un telefono solo e una ciurma sola');

    /* ================= CENTO LANTERNE ================= */
    const h = await open(browser, 'lanterne.html', 'Franco'); it.push(...await langs(h)); await h.click('#createBtn'); const lc = await codeOf(h);
    const m = await open(browser, 'lanterne.html', 'Marta', { noDirect: true }); await join(m, lc); const n = await open(browser, 'lanterne.html', 'Nico'); await join(n, lc);
    await n.fill('#guestIn', 'Nonna'); await n.press('#guestIn', 'Enter'); await until(async () => (await view(h)).players.length === 4, 5000, 'persona aggiunta'); it.push(...await langs(n)); await n.screenshot({ path: OUT + '/lanterne-lobby.png' });
    await h.click('#startBtn'); await until(async () => (await view(m)) && (await view(m)).phase === 'theme', 8000, 'temi');
    const LL = [h, m, n]; const at = await view(h); await h.click('[data-a="swap"]'); await until(async () => (await view(h)).choices.join() !== at.choices.join(), 4000, 'altri temi'); it.push(...await langs(m));
    for (let lev = 1; lev <= 3; lev++) {
      if (lev === 2) { LL.push(await open(browser, 'lanterne.html', 'Tardi')); await join(LL[3], lc); assert.equal((await view(LL[3])).cards.filter(x => x.my).length, 0); await h.click('[data-a="next"]'); await until(async () => (await view(h)).level === 2, 5000, 'livello 2'); assert.equal(new Set((await view(h)).cards.map(x => x.who)).size, 5, 'chi arriva tardi entra dal livello dopo'); }
      if (lev === 3) { await m.click('[data-a="next"]'); await until(async () => (await view(h)).level === 3, 5000, 'livello 3'); }
      await h.click('[data-a="theme"]'); await until(async () => (await view(LL[LL.length - 1])).phase === 'order', 5000, 'tema scelto');
      const vs = await Promise.all(LL.map(view)); const num = {};
      vs.forEach(q => q.cards.forEach(x => { if (!x.my) assert.equal(x.n, null, 'il numero degli altri non arriva'); else num[x.id] = x.n; })); assert.equal(Object.keys(num).length, vs[0].cards.length);
      if (lev === 1) {
        assert(!(await h.textContent('#tray')).includes('?') && (await n.textContent('#tray')).includes('?'), 'numero coperto solo sul telefono condiviso');
        const hb = n.locator('[data-hold]').first(); const r = await hb.boundingBox(); await n.mouse.move(r.x + 10, r.y + 10); await n.mouse.down(); assert(/^\d+$/.test(await hb.textContent())); await n.mouse.up(); assert.equal(await hb.textContent(), '?');
        await h.click('[data-a="hint"]'); await h.fill('#hintIn', 'tipo 50'); await h.click('#hintForm button'); await until(() => h.isVisible('.toast.bad'), 4000, 'numeri vietati'); await h.click('[data-a="hint"]'); await h.fill('#hintIn', 'un esempio'); await h.click('#hintForm button'); await until(async () => /un esempio/.test(await m.textContent('#tray') + JSON.stringify((await view(m)).cards)), 4000, 'indizio scritto');
        await sleep(2700); await m.click('.mine .pick'); await until(async () => (await view(h)).row.length === 1, 4000, 'prima lanterna'); await h.click('.mine .pick'); await h.click('.gap >> nth=1'); await until(async () => (await view(h)).row.length === 2, 4000, 'seconda lanterna'); it.push(...await langs(h)); await h.screenshot({ path: OUT + '/lanterne-row.png' });
      }
      /* il resto in ordine giusto (al terzo livello uno scambio voluto) */
      const order = Object.keys(num).map(Number).sort((x, y) => num[x] - num[y]); if (lev === 3) { const z = order[0]; order[0] = order[1]; order[1] = z; }
      for (let i = 0; i < order.length; i++) { const q = LL[vs.findIndex(x => x.cards.some(y => y.id === order[i] && y.my))]; await q.evaluate(([id, at]) => window.__S.core ? window.__S.core.onMessage(window.__S.token, { t: 'move', m: { t: 'place', id, at } }) : window.__S.link.send({ t: 'move', m: { t: 'place', id, at } }), [order[i], i]); await until(async () => (await view(h)).row[i] === order[i], 4000, 'lanterna in fila'); }
      for (const q of LL) { await q.waitForSelector('[data-a="ready"][data-v="1"]'); await q.click('[data-a="ready"]'); }
      await until(async () => ['levelEnd', 'gameOver'].includes((await view(h)).phase), 60000, 'lanterne accese'); const e1 = await view(m); assert.equal(e1.errs, lev === 3 ? 1 : 0); if (lev === 1) { it.push(...await langs(m)); await m.screenshot({ path: OUT + '/lanterne-level.png' }); }
    }
    const lv = await view(m); assert.equal(lv.phase, 'gameOver'); assert.equal(lv.win, true); assert.equal(lv.lives, 2); await until(() => m.isVisible('#ovEnd'), 9000, 'fine'); await m.screenshot({ path: OUT + '/lanterne-end.png' }); assert.equal(await m.evaluate(() => Profile.statsFor('lanterne').all.wins), 1);
    it.push(...await langs(h)); log('Lanterne: telefoni condivisi, numeri segreti, arrivo in ritardo, tre livelli e vittoria');

    }
    let v;
    /* ================= 16 DISPOSITIVI ================= */
    for (const [nm, p] of all.splice(0)) { assert.deepEqual(p.errors, [], 'errori JS di ' + nm); await p.context().close().catch(() => {}); }
    const z = await open(browser, 'rotte.html', 'Capo'); await z.click('#createBtn'); const zc = await codeOf(z), Z = [];
    for (let i = 1; i < 16; i++) { const p = await open(browser, 'rotte.html', 'G' + i, { viewport: { width: 360, height: 640 } }); await join(p, zc); Z.push(p); }
    await until(async () => (await view(z)).players.length === 16, 10000, 'sedici al tavolo'); v = await view(z); assert.equal(v.players.filter(p => p.team === 0).length, 8);
    const x17 = await open(browser, 'rotte.html', 'Troppo'); await x17.fill('#codeInput', zc); await x17.click('#joinBtn'); await until(async () => /16/.test(await x17.textContent('#homeMsg')), 15000, 'diciassettesimo respinto');
    await z.click('#mixBtn'); await sleep(300); await z.click('#startBtn'); await until(async () => (await Promise.all(Z.map(view))).every(q => q.phase === 'clue'), 15000, 'partita in sedici');
    const zs = await Promise.all([z, ...Z].map(view)); assert.equal(zs.filter(q => q.key).length, 2); await sleep(1300); await Z[0].screenshot({ path: OUT + '/rotte-16.png' });
    const fits = await Z[0].evaluate(() => { const r = document.querySelector('#bottom').getBoundingClientRect(), w = [...document.querySelectorAll('.isle .w')].filter(e => e.getBoundingClientRect().width > e.parentNode.getBoundingClientRect().width + 1).length; return { b: r.bottom <= innerHeight + 1, w, sx: document.documentElement.scrollWidth <= innerWidth }; }); assert.deepEqual(fits, { b: true, w: 0, sx: true }, 'tutto dentro lo schermo piccolo');
    log('Rotte in 16 dispositivi, il diciassettesimo riceve il messaggio');
    const u = [...new Set(it)]; log('testi rimasti in italiano:', u.length ? u : 'nessuno'); assert.deepEqual(u, []);
    for (const [nm, p] of all) assert.deepEqual(p.errors, [], 'errori JS di ' + nm);
  } catch (e) { failed = true; console.error('ERRORE', e); for (const [nm, p] of all) if (p.errors.length) console.error(nm, p.errors.slice(0, 3)); }
  await browser.close(); srv.close(); process.exit(failed ? 1 : 0);
})();
