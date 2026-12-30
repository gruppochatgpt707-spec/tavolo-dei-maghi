/* La finestra del profilo, uguale in tutti i giochi della Ludoteca:
   nome e immagine (personaggi raggruppati per gioco), statistiche del gioco scelto, spostamento su un altro dispositivo. */
(function (root) {
  'use strict';
  var PR = root.Profile, cfg = { game: 'maghi', onChange: function () {} }, el = null, sel = null, cat = 'all', sending = null;
  var T = function (s, v) { return root.T ? root.T(s, v) : s; };
  var GAMES = [
    { id: 'maghi', name: 'Il Tavolo dei Maghi', img: 'art/hub/maghi.webp' },
    { id: 'feudo', name: 'Il Feudo', img: 'art/hub/feudo.webp' },
    { id: 'sabbie', name: "Sabbie dell'Impero", img: 'art/hub/sabbie.webp' },
    { id: 'duello', name: 'Duello dei Prodigi', img: 'art/hub/duello.webp' },
    { id: 'rotte', name: 'Rotte Segrete', img: 'art/hub/rotte.webp' },
    { id: 'lanterne', name: 'Cento Lanterne', img: 'art/hub/lanterne.webp' }
  ];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pct(a, b) { return b ? Math.round(a / b * 100) + '%' : '–'; }
  function avg(a, b, d) { if (!b) return '–'; var x = a / b; return d ? x.toFixed(d) : Math.round(x); }
  /* Le caselle delle statistiche di ogni gioco */
  var CELLS = {
    maghi: function (c) { return [[c.games, 'partite giocate'], [c.wins, 'vittorie'], [pct(c.wins, c.games), 'partite vinte'], [avg(c.points, c.games), 'punti in media'], [c.best, 'punteggio migliore'], [pct(c.exact, c.rounds), 'previsioni esatte'], [c.bestStreak, 'previsioni esatte di fila (record)'], [avg(c.places, c.games, 1), 'posizione media']]; },
    feudo: function (c) { return [[c.games, 'partite giocate'], [c.wins, 'vittorie'], [pct(c.wins, c.games), 'partite vinte'], [avg(c.points, c.games), 'punti in media'], [c.best, 'punteggio migliore'], [avg(c.places, c.games, 1), 'posizione media'], [avg(c.city || 0, c.games), 'punti medi dalle città'], [avg(c.road || 0, c.games), 'punti medi dalle strade'], [avg(c.cloister || 0, c.games), 'punti medi dai monasteri'], [avg(c.field || 0, c.games), 'punti medi dai prati']]; },
    sabbie: function (c) { return [[c.games, 'partite giocate'], [c.wins, 'vittorie'], [pct(c.wins, c.games), 'partite vinte'], [avg(c.points, c.games, 1), 'punti vittoria in media'], [c.best, 'punteggio migliore'], [avg(c.places, c.games, 1), 'posizione media'], [avg(c.conflicts || 0, c.games, 1), 'conflitti vinti in media'], [avg(c.alliances || 0, c.games, 1), 'alleanze in media'], [avg(c.cards || 0, c.games, 1), 'carte comprate in media']]; },
    duello: function (c) { return [[c.games, 'partite giocate'], [c.wins, 'vittorie'], [pct(c.wins, c.games), 'partite vinte'], [avg(c.points, c.games), 'punti in media'], [c.best, 'punteggio migliore'], [c.milWins || 0, 'vittorie militari'], [c.sciWins || 0, 'vittorie scientifiche'], [avg(c.wonders || 0, c.games, 1), 'prodigi costruiti in media']]; },
    rotte: function (c) { return [[c.games, 'partite giocate'], [c.wins, 'vittorie'], [pct(c.wins, c.games), 'partite vinte'], [avg(c.points, c.games, 1), 'isole trovate in media dalla ciurma'], [c.cap || 0, 'volte al timone'], [c.capWins || 0, 'vittorie al timone'], [c.kraken || 0, 'volte affondati dal Kraken']]; },
    lanterne: function (c) { return [[c.games, 'partite giocate'], [c.wins, 'vittorie di gruppo'], [pct(c.wins, c.games), 'partite vinte'], [c.best, 'livello più alto'], [c.perfect || 0, 'file perfette'], [c.lights || 0, 'lanterne accese al posto giusto']]; }
  };
  var NOTES = { all: 'Tutte le partite, con o senza bot.', humans: 'Partite in cui gli altri al tavolo erano tutti persone.', mixed: 'Partite con altre persone e anche qualche bot.', bots: 'Partite in cui gli altri erano tutti bot.' };
  var CATN = { all: 'Tutte', humans: 'Solo persone', mixed: 'Persone e bot', bots: 'Solo bot' };

  function build() {
    el = document.getElementById('ovProfile');
    if (!el) return;
    el.innerHTML = '<div class="sheet wide sheet-paper torn lprof" role="dialog" aria-modal="true" aria-labelledby="lpTitle">' +
      '<button class="x" data-lp="close" aria-label="Chiudi">×</button><h2 id="lpTitle"></h2><p class="hint" id="lpIntro"></p>' +
      '<div class="lp-head"><img class="prof-ava" id="lpAva" alt=""><div class="lp-id"><label class="field" for="lpName"><span id="lpNameL"></span><input id="lpName" maxlength="14" autocomplete="nickname"></label>' +
      '<label class="btn ink small filebtn" for="lpPhoto"><span id="lpPhotoL"></span><input type="file" id="lpPhoto" accept="image/*"></label><p class="hint" id="lpPhotoH"></p></div></div>' +
      '<h3 id="lpPickT"></h3><div class="lp-groups" id="lpGroups"></div>' +
      '<h3 id="lpStatT"></h3><div class="lp-games" role="tablist" id="lpGames"></div><div class="tabs stattabs" role="tablist" id="lpCats"></div>' +
      '<p class="hint statnote" id="lpNote"></p><div id="lpStats"></div>' +
      '<details class="backup" id="lpMove"><summary id="lpMoveT"></summary><p class="hint" id="lpMoveH"></p>' +
      '<div class="row"><button class="btn ink small" data-lp="send" id="lpSendB"></button></div>' +
      '<div class="lp-send" id="lpSendBox" hidden><span class="lp-code" id="lpCode"></span><p class="hint" id="lpSendMsg"></p><button class="btn ghost small" data-lp="stopSend" id="lpStopB"></button></div>' +
      '<label class="field" for="lpRecv"><span id="lpRecvL"></span><input id="lpRecv" inputmode="numeric" maxlength="7" autocomplete="off"></label>' +
      '<div class="row"><button class="btn ghost small" data-lp="recv" id="lpRecvB"></button></div>' +
      '<p class="hint" id="lpTextH"></p><div class="row"><button class="btn ghost small" data-lp="copy" id="lpCopyB"></button></div>' +
      '<label class="vh" for="lpImport" id="lpImportL"></label><textarea id="lpImport" rows="2"></textarea>' +
      '<div class="row"><button class="btn ghost small" data-lp="paste" id="lpPasteB"></button><button class="btn ghost small" data-lp="reset" id="lpResetB"></button></div></details>' +
      '<p class="lp-msg" id="lpMsg" role="status" aria-live="polite"></p></div>';
    el.addEventListener('click', function (e) {
      if (e.target === el) return close();
      var b = e.target.closest('[data-lp]');
      if (!b) return;
      var a = b.dataset.lp;
      if (ACT[a]) ACT[a](b);
    });
    q('#lpName').addEventListener('change', function (e) { var n = e.target.value.trim(); if (n) { PR.save({ name: n }); changed(); } });
    q('#lpPhoto').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; e.target.value = '';
      PR.processPhoto(f).then(function (url) { PR.save({ av: url }); changed(); msg(T('Foto aggiornata.')); }).catch(function (err) { msg(T(err.message), true); });
    });
    q('#lpRecv').addEventListener('keydown', function (e) { if (e.key === 'Enter') ACT.recv(); });
    root.addEventListener('langchange', function () { if (!el.hidden) render(); });
  }
  function q(s) { return el.querySelector(s); }
  function msg(t, bad) { var m = q('#lpMsg'); m.textContent = t || ''; m.classList.toggle('bad', !!bad); clearTimeout(msg.t); if (t) msg.t = setTimeout(function () { m.textContent = ''; }, 6000); }
  function changed() { render(); try { cfg.onChange(); } catch (e) {} }
  function render() {
    if (!el) build();
    if (!el) return;
    var p = PR.get();
    q('#lpTitle').textContent = T('Il tuo profilo');
    q('#lpIntro').textContent = T('Un solo profilo per tutti i giochi della Ludoteca: nome, immagine e statistiche.');
    q('#lpAva').src = PR.avatarURL(p.av); q('#lpAva').alt = T('La tua immagine del profilo');
    q('#lpNameL').textContent = T('Nome'); q('#lpName').placeholder = T('Come ti chiami?');
    if (document.activeElement !== q('#lpName')) q('#lpName').value = p.name || '';
    q('#lpPhotoL').textContent = T('Carica una foto');
    q('#lpPhotoH').textContent = T('La foto resta su questo dispositivo e viene mostrata solo agli altri giocatori della tua partita.');
    q('#lpPickT').textContent = T('Oppure scegli un personaggio');
    q('#lpGroups').innerHTML = PR.GROUPS.map(function (g) {
      return '<section class="lp-group"><h4>' + esc(T(g.name)) + '</h4><div class="lp-row">' + g.list.map(function (a) {
        var on = p.av === 'p:' + a[0];
        return '<button class="lp-av' + (on ? ' sel' : '') + '" data-lp="pick" data-v="' + a[0] + '" aria-pressed="' + on + '" aria-label="' + esc(T(a[1])) + '" title="' + esc(T(a[1])) + '"><img src="art/avatars/' + a[0] + '.webp" alt="" loading="lazy"><span>' + esc(T(a[1])) + '</span></button>';
      }).join('') + '</div></section>';
    }).join('');
    q('#lpStatT').textContent = T('Statistiche');
    q('#lpGames').innerHTML = GAMES.map(function (g) {
      var on = g.id === sel, n = PR.statsFor(g.id).all.games;
      return '<button role="tab" class="lp-game' + (on ? ' on' : '') + '" aria-selected="' + on + '" data-lp="game" data-k="' + g.id + '"><img src="' + g.img + '" alt=""><b>' + esc(T(g.name)) + '</b><span>' + (n === 1 ? T('1 partita') : T('{n} partite', { n: n })) + '</span></button>';
    }).join('');
    q('#lpCats').innerHTML = PR.CATS.map(function (k) { var on = k === cat; return '<button role="tab" class="tab' + (on ? ' on' : '') + '" aria-selected="' + on + '" data-lp="cat" data-k="' + k + '">' + esc(T(CATN[k])) + '</button>'; }).join('');
    var st = PR.statsFor(sel), c = st[cat] || st.all, note = T(NOTES[cat]);
    if (sel === 'maghi' && cat === 'all' && st.legacy && st.legacy.games) note += ' ' + T('Le {n} partite con altre persone giocate prima della divisione contano solo qui.', { n: st.legacy.games });
    q('#lpNote').textContent = note;
    var recent = (st.recent || []).filter(function (r) { var k = r.kind || (r.real ? 'legacy' : 'bots'); return cat === 'all' || k === cat; });
    if (!c.games) q('#lpStats').innerHTML = '<p class="hint">' + esc(T('Ancora nessuna partita completa di questo tipo. Le statistiche si aggiornano alla fine di ogni partita.')) + '</p>';
    else q('#lpStats').innerHTML = '<div class="stats">' + CELLS[sel](c).map(function (x) { return '<div class="stat"><b>' + esc(x[0] === null || x[0] === undefined ? '–' : x[0]) + '</b><span>' + esc(T(x[1])) + '</span></div>'; }).join('') + '</div>' +
      (recent.length ? '<h3 style="margin-top:12px">' + esc(T('Ultime partite')) + '</h3><ul class="recent">' + recent.slice(0, 6).map(function (r) {
        var d = new Date(r.at), loc = root.I18N ? root.I18N.locale() : 'it-IT';
        return '<li><span>' + d.toLocaleDateString(loc, { day: 'numeric', month: 'short' }) + ' · ' + r.n + ' ' + esc(T('giocatori')) + '</span><span>' + (r.place === 1 ? esc(T('Vinta')) : esc(T('{n}° posto', { n: r.place }))) + ', ' + r.score + ' ' + esc(T('punti')) + '</span></li>';
      }).join('') + '</ul>' : '');
    q('#lpMoveT').textContent = T('Sposta i progressi su un altro dispositivo');
    q('#lpMoveH').textContent = T('Il modo più semplice: tocca «Invia con un codice» qui, poi apri il profilo sull\'altro dispositivo e scrivi il codice in «Ricevi». Servono internet su entrambi.');
    q('#lpSendB').textContent = T('Invia con un codice');
    q('#lpStopB').textContent = T('Annulla');
    q('#lpRecvL').textContent = T('Ricevi da un altro dispositivo'); q('#lpRecv').placeholder = T('Codice di 6 cifre');
    q('#lpRecvB').textContent = T('Ricevi il profilo');
    q('#lpTextH').textContent = T('Senza internet: copia il profilo come testo e incollalo nello stesso riquadro sull\'altro dispositivo.');
    q('#lpCopyB').textContent = T('Copia il mio profilo come testo');
    q('#lpImportL').textContent = T('Incolla un profilo'); q('#lpImport').placeholder = T('Incolla qui il testo copiato dall\'altro dispositivo');
    q('#lpPasteB').textContent = T('Carica il profilo incollato');
    if (!q('#lpResetB').dataset.sure) q('#lpResetB').textContent = T('Azzera le statistiche di questo gioco');
    q('.x').setAttribute('aria-label', T('Chiudi'));
  }
  var ACT = {
    close: function () { close(); },
    pick: function (b) { PR.save({ av: 'p:' + b.dataset.v }); changed(); },
    game: function (b) { sel = b.dataset.k; render(); },
    cat: function (b) { cat = b.dataset.k; try { localStorage.setItem('ludo_stattab', cat); } catch (e) {} render(); },
    send: function () {
      if (sending) sending.stop();
      var box = q('#lpSendBox');
      sending = PR.sendOnline(function () { q('#lpSendMsg').textContent = T('Fatto: il profilo è arrivato sull\'altro dispositivo.'); sending = null; msg(T('Profilo inviato.')); },
        function (err) { box.hidden = true; sending = null; msg(T(err.message), true); });
      q('#lpCode').textContent = sending.code.slice(0, 3) + ' ' + sending.code.slice(3);
      q('#lpSendMsg').textContent = T('Scrivi questo codice sull\'altro dispositivo, nel profilo, sotto «Ricevi». Tieni aperta questa finestra.');
      box.hidden = false;
    },
    stopSend: function () { if (sending) sending.stop(); sending = null; q('#lpSendBox').hidden = true; },
    recv: function () {
      var b = q('#lpRecvB'); if (b.disabled) return;
      b.disabled = true; msg(T('Mi collego all\'altro dispositivo…'));
      PR.receiveOnline(q('#lpRecv').value).then(function () { b.disabled = false; q('#lpRecv').value = ''; changed(); msg(T('Profilo ricevuto: nome, immagine e statistiche sono aggiornati.')); },
        function (err) { b.disabled = false; msg(T(err.message), true); });
    },
    copy: function () {
      var t = PR.exportAll(), ok = function () { msg(T('Profilo copiato: incollalo sull\'altro dispositivo.')); }, fail = function () { q('#lpImport').value = t; q('#lpImport').select(); msg(T('Copia il testo selezionato qui sotto.')); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fail); else fail();
    },
    paste: function () { try { PR.importAll(q('#lpImport').value); q('#lpImport').value = ''; changed(); msg(T('Profilo caricato.')); } catch (e) { msg(T(e.message), true); } },
    reset: function (b) {
      if (b.dataset.sure) { PR.resetStats(sel); delete b.dataset.sure; changed(); msg(T('Statistiche azzerate.')); }
      else { b.dataset.sure = '1'; b.textContent = T('Tocca di nuovo per confermare'); }
    }
  };
  function open() { if (!el) build(); if (!el) return; sel = sel || cfg.game; render(); el.hidden = false; var x = q('.x'); if (x) x.focus(); }
  function close() { if (!el) return; el.hidden = true; if (sending) { sending.stop(); sending = null; q('#lpSendBox').hidden = true; } }
  function summary(game) {
    var c = PR.statsFor(game || cfg.game).all, g = c.games;
    return g ? (g === 1 ? T('1 partita giocata') : T('{n} partite giocate', { n: g })) + ' · ' + (c.wins === 1 ? T('1 vinta') : T('{n} vinte', { n: c.wins })) : T('Foto, nome e statistiche');
  }
  root.LudoProfile = {
    init: function (o) { cfg = Object.assign(cfg, o || {}); sel = cfg.game; try { var k = localStorage.getItem('ludo_stattab'); if (PR.CATS.indexOf(k) >= 0) cat = k; } catch (e) {} build(); if (el) el.hidden = true; },
    open: open, close: close, render: render, summary: summary, GAMES: GAMES
  };
})(typeof self !== 'undefined' ? self : this);
