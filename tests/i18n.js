// Lingue: ogni schermata, passata in un'altra lingua, non deve lasciare testi italiani.
const assert = require('assert');
const path = require('path');
const { startServer, launch, newPlayer } = require('./harness');
const PORT = 8131, BASE = `http://localhost:${PORT}/`;
const OUT = process.env.OUT || path.join(__dirname, 'shots');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const IT = /\b(il|della|delle|che|non|per|una|sono|partita|carte|giocatori|previste|fatte|mano|briscola|mazziere|sei|chi|tocca|presa|prese|punti|giullare|nessun\w*|scegli|entra|crea|cerca)\b/i;
async function leftovers(p) {
  return p.evaluate((src) => {
    const re = new RegExp(src, 'i'), out = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) {
      const t = n.nodeValue.replace(/\s+/g, ' ').trim(), par = n.parentNode;
      if (!t || ['SCRIPT', 'STYLE'].includes(par.nodeName) || par.closest('.legal,.pn,.chatlog,.who,#pList,.wordmark,[lang="it"]')) continue;
      if (re.test(t)) out.push(t);
    }
    document.querySelectorAll('[placeholder],[aria-label],[title]').forEach(el => ['placeholder', 'aria-label', 'title'].forEach(a => { const v = el.getAttribute(a); if (v && re.test(v) && !el.closest('[lang="it"]')) out.push('@' + a + ': ' + v); }));
    return [...new Set(out)];
  }, IT.source);
}
(async () => {
  const srv = await startServer(PORT), browser = await launch(); let failed = false;
  try {
    const p = await newPlayer(browser, BASE, { viewport: { width: 412, height: 860 }, touch: true });
    await sleep(600);
    assert.strictEqual(await p.textContent('#searchBtn'), 'Cerca giocatori online'); console.log('• italiano predefinito');
    await p.click('.home-form [data-l="en"]'); await sleep(300);
    assert.strictEqual(await p.textContent('#searchBtn'), 'Find players online');
    let left = await leftovers(p); console.log('• home EN, testi italiani rimasti:', left);
    await p.screenshot({ path: path.join(OUT, 'i18n-en-home.png') });
    await p.click('[data-a="rules"]'); await sleep(300);
    assert((await p.textContent('#ruleList')).includes('Order of strength')); await p.click('#ruleQuick button >> nth=0'); await sleep(200);
    assert((await p.textContent('#ruleList')).toLowerCase().includes('jester'), 'ricerca rapida in inglese');
    left = left.concat(await leftovers(p)); await p.click('#ovRules [data-a="close"]');
    await p.click('#profileChip'); await sleep(300); left = left.concat(await leftovers(p)); await p.click('#ovProfile [data-lp="close"]');
    await p.fill('#nameInput', 'Ann'); await p.click('[data-a="solo"]'); await p.waitForSelector('#lobby:not([hidden])'); await sleep(400);
    left = left.concat(await leftovers(p)); await p.screenshot({ path: path.join(OUT, 'i18n-en-lobby.png') });
    await p.evaluate(() => window.__S.core.start());
    await p.waitForFunction(() => window.__S.view && ['bid', 'trump'].includes(window.__S.view.phase), null, { timeout: 15000 }).catch(async e => { console.log(await p.evaluate(() => JSON.stringify({ ph: window.__S.view && window.__S.view.phase, paused: window.__S.view && window.__S.view.paused, err: 0 })), p.errors); throw e; }); await sleep(1500);
    left = left.concat(await leftovers(p)); await p.screenshot({ path: path.join(OUT, 'i18n-en-game.png') });
    /* cambio lingua a partita in corso */
    for (const l of ['de', 'fr', 'es']) {
      await p.evaluate(l => I18N.setLang(l), l); await sleep(400);
      await p.screenshot({ path: path.join(OUT, 'i18n-' + l + '-game.png') });
    }
    const bidTitle = await p.textContent('#bidPanel'); console.log('• pannello previsione in spagnolo:', bidTitle.replace(/\s+/g, ' ').slice(0, 90));
    await p.evaluate(() => I18N.setLang('it')); await sleep(300);
    assert.strictEqual(await p.evaluate(() => document.documentElement.lang), 'it');
    const uniq = [...new Set(left)]; console.log('• testi italiani rimasti in inglese:', uniq.length ? uniq : 'nessuno');
    assert.deepStrictEqual(p.errors || [], [], 'errori JS');

    /* IL FEUDO in ogni lingua */
    const FIT = /(?<!\p{L})(della|delle|degli|sono|giocatori|tessere?|seguac\p{L}*|contadin\p{L}*|città|monasteri|prati|strade|nessun\p{L}*|scegli|tocca|metti|posa|partita|espansioni|fiume|locande|mercanti|abbazia|brigante|punti)(?!\p{L})/iu;
    const leftF = q => q.evaluate((src) => {
      const re = new RegExp(src, 'iu'), out = [];
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n; while ((n = w.nextNode())) {
        const t = n.nodeValue.replace(/\s+/g, ' ').trim(), par = n.parentNode;
        if (!t || ['SCRIPT', 'STYLE'].includes(par.nodeName) || par.closest('[hidden],.legal,.pn,.chatlog,.who,#pList,.wordmark,[lang="it"],.lord b,.fpod b,#endTable td:first-child')) continue;
        if (re.test(t)) out.push(t);
      }
      document.querySelectorAll('[placeholder],[aria-label],[title]').forEach(el => ['placeholder', 'aria-label', 'title'].forEach(a => { const v = el.getAttribute(a); if (v && re.test(v) && !el.closest('[lang="it"]')) out.push('@' + a + ': ' + v); }));
      return [...new Set(out)];
    }, FIT.source);
    const f = await newPlayer(browser, BASE + 'feudo.html', { viewport: { width: 412, height: 860 }, touch: true, speed: 4 });
    await f.waitForSelector('#home:not([hidden])'); await sleep(300);
    let fl = [];
    for (const l of ['en', 'es', 'fr', 'de']) {
      await f.evaluate(l => I18N.setLang(l), l); await sleep(250);
      const got = await leftF(f); fl = fl.concat(got.map(t => l + ': ' + t));
    }
    await f.evaluate(() => I18N.setLang('en')); await sleep(200);
    await f.click('#home [data-a="rules"]'); await sleep(300);
    assert((await f.textContent('#ruleList')).includes('Completed city'), 'regolamento del Feudo in inglese');
    fl = fl.concat((await leftF(f)).map(t => 'rules: ' + t)); await f.click('#ovRules [data-a="close"]');
    await f.click('#profileChip'); await sleep(300); fl = fl.concat((await leftF(f)).map(t => 'profile: ' + t)); await f.click('#ovProfile [data-lp="close"]');
    await f.fill('#nameInput', 'Ann'); await f.click('[data-a="solo"]'); await f.waitForSelector('#lobby:not([hidden])'); await sleep(400);
    for (const k of ['river', 'inns', 'traders', 'king', 'abbey']) { await f.click(`label:has(#o-${k})`); await sleep(120); }
    fl = fl.concat((await leftF(f)).map(t => 'lobby: ' + t)); await f.screenshot({ path: path.join(OUT, 'i18n-en-feudo-lobby.png') });
    await f.click('#startBtn'); await f.waitForSelector('#game:not([hidden])'); await sleep(1500);
    fl = fl.concat((await leftF(f)).map(t => 'game: ' + t)); await f.screenshot({ path: path.join(OUT, 'i18n-en-feudo-game.png') });
    await f.click('[data-a="openLeft"]'); await sleep(300); fl = fl.concat((await leftF(f)).map(t => 'left: ' + t)); await f.click('#ovLeft .x');
    await f.click('[data-a="openSheet"]').catch(() => {}); await sleep(300); fl = fl.concat((await leftF(f)).map(t => 'sheet: ' + t));
    for (const l of ['de', 'fr', 'es']) { await f.evaluate(l => I18N.setLang(l), l); await sleep(300); fl = fl.concat((await leftF(f)).map(t => l + ' game: ' + t)); }
    await f.screenshot({ path: path.join(OUT, 'i18n-es-feudo-game.png') });
    const uf = [...new Set(fl)]; console.log('• Feudo, testi italiani rimasti:', uf.length ? uf : 'nessuno');
    assert.deepStrictEqual(uf, [], 'testi italiani nel Feudo');
    assert.deepStrictEqual(f.errors || [], [], 'errori JS Feudo');

    /* SABBIE DELL'IMPERO in ogni lingua */
    const SIT = /(?<!\p{L})(della|delle|degli|sono|giocatori|agenti|spi[ae]|vermi?|truppe?|spezia|acqua|fazion[ei]|influenza|alleanz[ae]|intrigh?[io]|contratt[io]|nessun\p{L}*|scegli|tocca|partita|rivela|persuasione|guarnigione|bastione|punti)(?!\p{L})/iu;
    const leftS = q => q.evaluate((src) => {
      const re = new RegExp(src, 'iu'), out = [];
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n; while ((n = w.nextNode())) {
        const t = n.nodeValue.replace(/\s+/g, ' ').trim(), par = n.parentNode;
        if (!t || ['SCRIPT', 'STYLE'].includes(par.nodeName) || par.closest('[hidden],.legal,.pn,.chatlog,.who,#pList,.wordmark,[lang="it"],.lord b,.fpod b')) continue;
        if (re.test(t)) out.push(t);
      }
      document.querySelectorAll('[placeholder],[aria-label],[title]').forEach(el => ['placeholder', 'aria-label', 'title'].forEach(a => { const v = el.getAttribute(a); if (v && re.test(v) && !el.closest('[lang="it"],[hidden]')) out.push('@' + a + ': ' + v); }));
      return [...new Set(out)];
    }, SIT.source);
    const z = await newPlayer(browser, BASE + 'sabbie.html', { viewport: { width: 412, height: 860 }, touch: true, speed: 4 });
    await z.waitForSelector('#home:not([hidden])'); await sleep(300);
    let zl = [];
    for (const l of ['en', 'es', 'fr', 'de']) { await z.evaluate(l => I18N.setLang(l), l); await sleep(250); zl = zl.concat((await leftS(z)).map(t => l + ': ' + t)); }
    await z.evaluate(() => I18N.setLang('en')); await sleep(200);
    await z.click('#home [data-a="rules"]'); await sleep(300);
    assert((await z.textContent('#ovRules')).includes('Sandworms and the Bulwark'), 'regolamento delle Sabbie in inglese');
    zl = zl.concat((await leftS(z)).map(t => 'rules: ' + t)); await z.click('#ovRules [data-a="close"]');
    await z.click('#profileChip'); await sleep(300); zl = zl.concat((await leftS(z)).map(t => 'profile: ' + t)); await z.click('#ovProfile [data-lp="close"]');
    await z.fill('#nameInput', 'Ann'); await z.click('[data-a="solo"]'); await z.waitForSelector('#lobby:not([hidden])'); await sleep(400);
    await z.click('label:has(#optContracts)'); await sleep(200);
    zl = zl.concat((await leftS(z)).map(t => 'lobby: ' + t));
    await z.click('[data-a="start"]'); await z.waitForSelector('#game:not([hidden])'); await sleep(1500);
    zl = zl.concat((await leftS(z)).map(t => 'game: ' + t)); await z.screenshot({ path: path.join(OUT, 'i18n-en-sabbie-game.png') });
    for (const [b, ov] of [['openSheet', '#ovSheet'], ['openMarket', '#ovMarket'], ['openRules', null]]) {
      if (!ov) continue;
      await z.click('[data-a="' + b + '"]'); await sleep(300); zl = zl.concat((await leftS(z)).map(t => b + ': ' + t)); await z.click(ov + ' [data-a="close"]');
    }
    for (const l of ['de', 'fr', 'es']) { await z.evaluate(l => I18N.setLang(l), l); await sleep(300); zl = zl.concat((await leftS(z)).map(t => l + ' game: ' + t)); }
    await z.screenshot({ path: path.join(OUT, 'i18n-de-sabbie-game.png') });
    /* partita a squadre in inglese */
    const zt = await newPlayer(browser, BASE + 'sabbie.html', { viewport: { width: 412, height: 860 }, touch: true, speed: 4 });
    await zt.waitForSelector('#home:not([hidden])'); await zt.evaluate(() => I18N.setLang('en')); await sleep(200);
    await zt.fill('#nameInput', 'Ann'); await zt.click('[data-a="solo"]'); await zt.waitForSelector('#lobby:not([hidden])');
    await zt.click('label:has(#optTeams)'); await sleep(200);
    for (let k = 0; k < 5; k++) { await zt.click('[data-a="addBot"]'); await sleep(100); }
    zl = zl.concat((await leftS(zt)).map(t => 'teams lobby: ' + t));
    await zt.click('[data-a="start"]'); await zt.waitForSelector('#game:not([hidden])'); await sleep(1200);
    zl = zl.concat((await leftS(zt)).map(t => 'teams game: ' + t)); await zt.screenshot({ path: path.join(OUT, 'i18n-en-sabbie-teams.png') });
    assert.deepStrictEqual(zt.errors || [], [], 'errori JS Sabbie a squadre');
    const uz = [...new Set(zl)]; console.log('• Sabbie, testi italiani rimasti:', uz.length ? uz : 'nessuno');
    assert.deepStrictEqual(uz, [], 'testi italiani nelle Sabbie');
    assert.deepStrictEqual(z.errors || [], [], 'errori JS Sabbie');

    /* DUELLO DEI PRODIGI in ogni lingua */
    const DIT = /(?<!\p{L})(della|delle|degli|sono|monete|prodigi?o?|gettoni?|scudi?|scienza|costruisci|scarta\p{L}*|piramide|nessun\p{L}*|scegli|tocca|partita|punti|città|legno|argilla|pietra|vetro|papiro|gilda)(?!\p{L})/iu;
    const leftD = q => q.evaluate((src) => {
      const re = new RegExp(src, 'iu'), out = [];
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n; while ((n = w.nextNode())) {
        const t = n.nodeValue.replace(/\s+/g, ' ').trim(), par = n.parentNode;
        if (!t || ['SCRIPT', 'STYLE'].includes(par.nodeName) || par.closest('[hidden],.legal,.pn,.chatlog,.cname,#pList,[lang="it"],.dpod span')) continue;
        if (re.test(t)) out.push(t);
      }
      document.querySelectorAll('[placeholder],[aria-label],[title]').forEach(el => ['placeholder', 'aria-label', 'title'].forEach(a => { const v = el.getAttribute(a); if (v && re.test(v) && !el.closest('[lang="it"],[hidden]')) out.push('@' + a + ': ' + v); }));
      return [...new Set(out)];
    }, DIT.source);
    const d = await newPlayer(browser, BASE + 'duello.html', { viewport: { width: 412, height: 860 }, touch: true, speed: 4 });
    await d.waitForSelector('#home:not([hidden])'); await sleep(300);
    let dl = [];
    for (const l of ['en', 'es', 'fr', 'de']) { await d.evaluate(l => I18N.setLang(l), l); await sleep(250); dl = dl.concat((await leftD(d)).map(t => l + ': ' + t)); }
    await d.evaluate(() => I18N.setLang('en')); await sleep(200);
    await d.click('#home [data-a="rules"]'); await sleep(300);
    assert((await d.textContent('#ovRules')).includes('Scientific supremacy'), 'regolamento del Duello in inglese');
    dl = dl.concat((await leftD(d)).map(t => 'rules: ' + t)); await d.click('#ovRules [data-a="close"]');
    await d.fill('#nameInput', 'Ann'); await d.click('[data-a="solo"]'); await d.waitForSelector('#lobby:not([hidden])'); await sleep(400);
    dl = dl.concat((await leftD(d)).map(t => 'lobby: ' + t));
    await d.evaluate(() => { window.__S.core.opts.first = 'host'; });
    await d.click('[data-a="start"]'); await d.waitForSelector('#game:not([hidden])'); await sleep(800);
    dl = dl.concat((await leftD(d)).map(t => 'draft: ' + t)); await d.screenshot({ path: path.join(OUT, 'i18n-en-duello-draft.png') });
    await d.click('#draftBox .dw'); await sleep(300); dl = dl.concat((await leftD(d)).map(t => 'wonder: ' + t)); await d.click('#ovCard [data-a="close"]');
    /* scelta dei prodigi fatta in fretta dal motore, poi la piramide */
    await d.evaluate(async () => { const S = window.__S, E = window.Duello; for (let i = 0; i < 40 && S.core.g.phase === 'draft'; i++) { const w = E.waitingFor(S.core.g); if (w === S.view.me) S.core.onMessage(S.token, { t: 'move', m: E.botMove(S.core.g, w, 'normal') }); else S.core.autoAct(false); await new Promise(r => setTimeout(r, 20)); } });
    await d.waitForFunction(() => window.__S.view.phase === 'play' && window.__S.view.waiting === window.__S.view.me, null, { timeout: 15000 }); await sleep(900);
    dl = dl.concat((await leftD(d)).map(t => 'game: ' + t)); await d.screenshot({ path: path.join(OUT, 'i18n-en-duello-game.png') });
    await d.click('#pyr .pc.acc >> nth=0'); await sleep(300); dl = dl.concat((await leftD(d)).map(t => 'card: ' + t)); await d.click('#ovCard [data-a="close"]');
    for (const [b, ov] of [['openSheet', '#ovSheet'], ['openDiscard', '#ovDiscard']]) { await d.click('[data-a="' + b + '"]'); await sleep(300); dl = dl.concat((await leftD(d)).map(t => b + ': ' + t)); await d.click(ov + ' [data-a="close"]'); }
    await d.click('#cityOpp .chead'); await sleep(300); dl = dl.concat((await leftD(d)).map(t => 'city: ' + t)); await d.click('#ovCity [data-a="close"]');
    for (const l of ['de', 'fr', 'es']) { await d.evaluate(l => I18N.setLang(l), l); await sleep(300); dl = dl.concat((await leftD(d)).map(t => l + ' game: ' + t)); }
    await d.screenshot({ path: path.join(OUT, 'i18n-de-duello-game.png') });
    const ud = [...new Set(dl)]; console.log('• Duello, testi italiani rimasti:', ud.length ? ud : 'nessuno');
    assert.deepStrictEqual(ud, [], 'testi italiani nel Duello');
    assert.deepStrictEqual(d.errors || [], [], 'errori JS Duello');
  } catch (e) { failed = true; console.error('ERRORE', e); }
  await browser.close(); srv.close(); process.exit(failed ? 1 : 0);
})();
