/* Sabbie dell'Impero: interfaccia. Stessa struttura degli altri giochi della Ludoteca (home, sala, partita, finestre);
   al centro il tabellone con gli spazi per gli agenti, in basso la mano di carte. */
(function () {
  'use strict';
  var E = window.Sabbie, A = window.SabbieArt, D = E.D, N = window.Net, PR = window.Profile, SND = window.Sound;
  var PREVIEW = !!window.__PREVIEW__;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem('sabbie_' + k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('sabbie_' + k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem('sabbie_' + k); } catch (e) {} }
  };
  try { localStorage.setItem('tavolo_lastgame', 'sabbie'); } catch (e) {}
  var ICON = {
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    micoff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 9v2a3 3 0 0 0 5 2.2M15 10V6a3 3 0 0 0-5.7-1.3M5 11a7 7 0 0 0 11.5 5.3M19 11a7 7 0 0 1-.6 2.8M12 18v3M3 3l18 18"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/></svg>',
    sheet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h14v18H5zM5 9h14M5 15h14M12 3v18"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5ZM12 6v14"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    market: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="7" height="11" rx="1.5" transform="rotate(-8 6.5 10.5)"/><rect x="9" y="4" width="7" height="11" rx="1.5"/><rect x="14.5" y="5" width="7" height="11" rx="1.5" transform="rotate(8 18 10.5)"/><path d="M5 20h14"/></svg>'
  };
  var LEVELS = ['easy', 'normal', 'hard'], LEVEL_NAMES = { easy: 'Facile', normal: 'Medio', hard: 'Difficile' };
  /* gruppi del tabellone, nell'ordine in cui si vedono */
  var GROUPS = [
    { id: 'emp', fac: 'emp', spaces: ['servizio', 'legione'] },
    { id: 'gil', fac: 'gil', spaces: ['rifornimenti', 'nave'] },
    { id: 'sor', fac: 'sor', spaces: ['segreti', 'spionaggio'] },
    { id: 'des', fac: 'des', spaces: ['tattiche', 'equipaggio'] },
    { id: 'con', name: 'Consiglio delle Casate', icon: 'con', spaces: ['consiglio', 'privilegio', 'maestro', 'assemblea', 'sostegno'] },
    { id: 'com', name: 'Commercio e Compagnia', icon: 'com', spaces: ['contratto', 'spedizioni'] },
    { id: 'cit', name: 'Le città', icon: 'cit', spaces: ['capitale', 'raffineria', 'stazione', 'rifugio'] },
    { id: 'dsr', name: 'Il deserto', icon: 'com', spaces: ['profondo', 'orientale', 'bacino'] }
  ];
  /* il tabellone della partita a squadre: Casate e Mondi di confine al posto di Imperatore e Popolo, più le plance dei comandanti */
  var TEAM_GROUPS = [
    { id: 'cas', fac: 'cas', spaces: ['t-militare', 't-economico'] },
    { id: 'gil', fac: 'gil', spaces: ['rifornimenti', 'nave'] },
    { id: 'sor', fac: 'sor', spaces: ['segreti', 'spionaggio'] },
    { id: 'mon', fac: 'mon', spaces: ['t-tecnologia', 't-spedizione'] },
    { id: 'con', name: 'Consiglio delle Casate', icon: 'con', spaces: ['consiglio', 'privilegio', 'maestro', 'assemblea', 'sostegno'] },
    { id: 'com', name: 'Commercio e Compagnia', icon: 'com', spaces: ['contratto', 'spedizioni'] },
    { id: 'cit', name: 'Le città', icon: 'cit', spaces: ['capitale', 'raffineria', 'stazione', 'rifugio', 't-cittadella'] },
    { id: 'dsr', name: 'Il deserto', icon: 'com', spaces: ['profondo', 'orientale', 'bacino', 't-erg'] },
    { id: 'pemp', fac: 'emp', personal: 'imp', name: 'La plancia dell\'Imperatore', spaces: ['t-ricchezza', 't-legione'] },
    { id: 'pdes', fac: 'des', personal: 'pro', name: 'La plancia del Profeta', spaces: ['t-maestria', 't-guerrieri'] }
  ];
  var TEAMNAME = { imp: 'Squadra dell\'Imperatore', pro: 'Squadra del Profeta' };
  var TEAMCOL = { imp: '#b8322a', pro: '#2f7a9a' };
  function groupsOf(v) { return v && v.teams ? TEAM_GROUPS : GROUPS; }
  function roleText(v, i) { var t = v.team ? v.team[i] : v.seats && v.seats[i] ? v.seats[i][0] : null, r = v.seats && v.seats[i] ? v.seats[i][1] : (v.players[i] && v.players[i].cmd ? 'cmd' : 'ally'); if (!t) return ''; return T(TEAMNAME[t]) + ' · ' + (r === 'cmd' ? T('comandante') : T('alleato')); }
  var ASKTITLE = {
    faction: 'Scegli una fazione', yesno: 'Abbattere il Bastione?', post: 'Dove piazzi la spia?', trash: 'Vuoi eliminare una carta?', pay: 'Vuoi pagare?',
    choice: 'Scegli una possibilità', costOpt: 'Come vuoi pagare?', deploy: 'Quante truppe schieri nel conflitto?', retreat: 'Quante truppe ritiri?', opp: 'Chi perde una truppa?',
    recall: 'Quale agente richiami?', recallSpy: 'Vuoi richiamare una spia?', contract: 'Scegli un contratto', swap: 'Vuoi cambiare un intrigo?', buy: 'Acquista carte', combat: 'Combattimento: intrighi'
  };

  var S = {
    view: null, token: null, code: null, core: null, link: null, voice: null, name: '',
    chat: [], unread: 0, avatars: {}, timerAt: 0, timeLeft: null, timeTotal: 0, tickSec: null, speaking: {}, voiceAskTakeover: null,
    selCard: null, seenEv: 0, recorded: {}, peek: false, askSig: '', combatShown: 0, place: null, intel: false, log: []
  };
  if (window.__TEST__) window.__S = S;
  function sfx(n, d) { SND.sfx(n, d); }

  /* ------------ Avatar ------------ */
  function avOf(p) {
    if (!p) return PR.avatarURL('p:sabbie-nomade');
    var av = S.avatars[p.pid];
    if (!av && S.view && p === S.view.players[S.view.me]) av = PR.get().av;
    return PR.avatarURL(av || 'p:sabbie-nomade');
  }
  function imgTag(p, cls) { return '<img class="' + (cls || '') + '" src="' + esc(avOf(p)) + '" alt="" draggable="false" decoding="async">'; }

  /* ------------ Comunicazione ------------ */
  function send(m) { if (S.core) S.core.onMessage(S.token, m); else if (S.link) S.link.send(m); }
  function hostOut(token, m) { if (token === S.token) onMsg(m); else if (S.link) S.link.send(token, m); }
  function onMsg(m) {
    switch (m.t) {
      case 'state': return applyView(m);
      case 'avatars': S.avatars = m.map || {}; if (S.view) { if (S.view.phase === 'lobby') renderLobby(S.view); else renderLords(S.view); renderVoice(); } return;
      case 'toast': return toast(m.auto ? autoText(m.auto) : I18N.host(m.text), m.bad);
      case 'emote': return showEmote(m.p, m.e);
      case 'chat': return addChat(m.p, m.text);
      case 'reject': return onReject(m);
      case 'kicked': leave(); return homeMsg(T('Sei stato tolto dalla sala d\'attesa.'));
      case 'ended':
        if (S.core) return;
        if (S.view && S.view.phase === 'gameOver') return hostGone();
        leave(); return homeMsg(T('Chi ha creato la partita l\'ha chiusa.'));
      case 'voiceBusy': stopVoiceLocal(); S.voiceAskTakeover = m.name; renderVoice(); return;
      case 'voiceOff': stopVoiceLocal(); toast(m.by + T(' è entrato in voce per il tuo luogo: sei uscito dalla chat vocale.')); return;
    }
  }
  function autoText(a) { return a.expired ? T('Tempo scaduto: {n} ha giocato in automatico.', { n: a.who }) : T('{n} è assente: ha giocato in automatico.', { n: a.who }); }
  function netError(e) {
    var t = e && e.type;
    if (t === 'lib') return T('Non riesco a caricare il modulo di collegamento. Controlla la connessione internet e riprova.');
    if (t === 'peer-unavailable') return T('Non trovo nessuna partita con questo codice. Controlla le lettere e riprova.');
    if (t === 'timeout') return T('Il tavolo non risponde. Verifica che chi ha creato la partita abbia la pagina aperta e riprova.');
    if (t === 'browser-incompatible') return T('Questo browser non supporta il gioco online. Prova con Chrome, Safari o Firefox aggiornati.');
    return T('Il servizio di collegamento non risponde. Controlla la connessione e riprova tra qualche secondo.');
  }
  function nameOrAsk() {
    var n = $('#nameInput').value.trim();
    if (!n) { homeMsg(T('Scrivi il tuo nome per sederti al tavolo.')); $('#nameInput').focus(); return null; }
    PR.save({ name: n }); renderProfileChip();
    return n;
  }
  function homeMsg(t) { $('#homeMsg').textContent = t || ''; }
  function busy(t, x) { $('#busyTitle').textContent = t; $('#busyText').textContent = x || ''; $('#ovBusy').hidden = false; }
  function unbusy() { $('#ovBusy').hidden = true; }
  function makeVoice() {
    S.voice = new N.Voice({
      getPeer: function () { return S.link && S.link.peer; },
      myPeerId: function () { return S.link && S.link.peer && S.link.peer.id; },
      audioCtx: function () { return SND.ctx(); },
      roomKey: function () { return S.code && S.code !== 'SOLO' ? 'sabbie-' + S.code : null; },
      onSpeaking: applySpeaking,
      onChange: function () { renderVoice(); renderVoiceIcon(); SND.duck(!!(S.voice && S.voice.on)); },
      onBlocked: function () { $('#audioUnlock').hidden = false; }
    });
  }
  function hostCore(code, token, solo) {
    return new window.SabbieCore({ code: code, token: token, out: hostOut, solo: solo, persist: function (d) { if (d) store.set('host', d); else store.del('host'); } });
  }
  function createGame(forcedRetry, match) {
    var name = nameOrAsk();
    if (!name) return;
    if (PREVIEW) return startSolo(name);
    homeMsg('');
    busy(match ? T('Partita trovata') : T('Preparo il tavolo'), match ? T('Preparo il tavolo per i giocatori trovati…') : T('Sto creando il codice della partita…'));
    var code = match ? match.code : N.makeCode(), token = N.makeToken();
    S.token = token; S.code = code; S.name = name;
    S.core = hostCore(code, token, false);
    if (match && match.opts) S.core.opts.contracts = !!match.opts.contracts;
    makeVoice();
    S.link = new N.HostLink(code, S.core, function (c) { S.voice.incoming(c); }, function () {});
    S.link.open(false).then(function (p) {
      unbusy();
      S.core.addPlayer(name, token, p.id, false, PR.get().av);
      S.core.after();
      if (match) autoStart(match);
    }).catch(function (e) {
      unbusy();
      var retry = e && e.type === 'unavailable-id' && !forcedRetry && !match;
      resetSession();
      if (retry) return createGame(true);
      homeMsg(netError(e));
    });
  }
  function autoStart(match) {
    S.matched = true;
    var until = Date.now() + 25000;
    var t = setInterval(function () {
      if (!S.core || S.core.g) return clearInterval(t);
      var humans = S.core.players.filter(function (p) { return !p.bot && p.connected; }).length;
      if (humans < match.humans && Date.now() < until) return;
      clearInterval(t);
      if (S.core.players.length < 2) send({ t: 'addBot' });
      send({ t: 'start' });
    }, 500);
  }
  function expSuffix(o) { return o.contracts ? 'c' : '-'; }
  function startSearch() {
    var name = nameOrAsk();
    if (!name) return;
    if (PREVIEW) { homeMsg(T('Dall\'anteprima non si può cercare online. Usa il sito o l\'app.')); return; }
    homeMsg('');
    var saved = store.get('search_opts') || {};
    $('#searchContracts').checked = !!saved.contracts;
    $('#searchSetup').hidden = false; $('#searchRun').hidden = true;
    openOverlay('#ovSearch');
  }
  function beginSearch() {
    var name = nameOrAsk();
    if (!name) return;
    var vo = { contracts: $('#searchContracts').checked };
    store.set('search_opts', vo);
    $('#searchSetup').hidden = true; $('#searchRun').hidden = false;
    $('#searchList').innerHTML = ''; $('#searchText').textContent = T('Cerco altri giocatori che stanno cercando una partita in questo momento…');
    $('#searchVar').textContent = vo.contracts ? T('Con i contratti della Compagnia.') : T('Solo il gioco base.');
    $('#searchNow').disabled = true;
    S.search = new window.Match.Search({ name: name, av: PR.get().av, room: '-' + expSuffix(vo), min: 2, max: 4 }, {
      status: function (st) {
        if (st.text) { $('#searchText').textContent = T(st.text); return; }
        var n = st.n;
        $('#searchText').textContent = n <= 1 ? T('Per ora ci sei solo tu. Resta in attesa: appena qualcuno cerca, vi metto allo stesso tavolo.') :
          n + T(' giocatori trovati') + (st.left != null ? T('. La partita parte tra ') + Math.ceil(st.left / 1000) + ' s' : '') + '.';
        $('#searchList').innerHTML = st.names.map(function (nm, i) { return '<li><span class="pn">' + esc(nm) + (i === 0 ? T('<small>prepara il tavolo</small>') : '') + '</span></li>'; }).join('');
        $('#searchNow').disabled = n < 2;
      },
      go: function (m) {
        S.search = null; $('#ovSearch').hidden = true; SND.sfx('good');
        m.opts = vo;
        if (m.host) createGame(true, m); else { S.matched = true; joinMatched(m.code, 0); }
      }
    });
    S.search.start().catch(function (e) { $('#ovSearch').hidden = true; S.search = null; homeMsg(netError(e)); });
  }
  function joinMatched(code, tries) { setTimeout(function () { joinGame(code, undefined, function () { if (tries < 4) { joinMatched(code, tries + 1); return true; } return false; }); }, tries === 0 ? 1200 : 1500); }
  function resumeHost(save) {
    S.name = (save.players.filter(function (p) { return p.token === save.hostToken; })[0] || {}).name || 'Host';
    busy(T('Riapro il tavolo'), T('Riprendo la partita ') + save.code + '. ' + T('Può servire qualche secondo.'));
    S.token = save.hostToken; S.code = save.code;
    S.core = hostCore(save.code, save.hostToken, false);
    S.core.restore(save);
    makeVoice();
    S.link = new N.HostLink(save.code, S.core, function (c) { S.voice.incoming(c); }, function () {});
    S.link.open(true).then(function (p) {
      unbusy();
      var me = S.core.players[S.core.seatOf(save.hostToken)];
      me.connected = true; me.peerId = p.id;
      S.core.after();
    }).catch(function (e) { unbusy(); resetSession(); homeMsg(netError(e)); });
  }
  function startSolo(name) {
    var token = N.makeToken();
    S.token = token; S.code = 'SOLO'; S.name = name;
    S.core = hostCore('SOLO', token, true);
    S.core.addPlayer(name, token, null, false, PR.get().av);
    send({ t: 'addBot' }); send({ t: 'addBot' });
  }
  function joinGame(code, claim, onFail) {
    var name = nameOrAsk();
    if (!name) return;
    if (PREVIEW) { homeMsg(T('Dall\'anteprima non ci si può collegare ad altri dispositivi. Usa il sito o l\'app.')); return; }
    code = code.toUpperCase().trim();
    if (code.length !== 5) { homeMsg(T('Il codice è formato da 5 caratteri.')); return; }
    homeMsg(''); $('#seatChoice').hidden = true;
    busy(T('Mi siedo al tavolo'), T('Sto cercando la partita ') + code + '…');
    var saved = store.get('client');
    var token = saved && saved.code === code ? saved.token : N.makeToken();
    S.token = token; S.code = code; S.name = name;
    makeVoice();
    var msg = { t: 'join', name: name, token: token, av: PR.get().av };
    if (typeof claim === 'number') msg.claim = claim;
    S.link = new N.ClientLink(code, msg, { onMessage: onMsg, onCall: function (c) { S.voice.incoming(c); }, onStatus: onLinkStatus });
    S.link.start().then(function () {
      S.joinTimer = setTimeout(function () { if (!S.view) { unbusy(); resetSession(); homeMsg(T('Il tavolo non ha risposto. Riprova.')); } }, 9000);
    }).catch(function (e) { unbusy(); resetSession(); if (onFail && e && e.type === 'peer-unavailable' && onFail()) return; homeMsg(netError(e)); });
  }
  function onReject(m) {
    clearTimeout(S.joinTimer);
    var code = S.code;
    unbusy(); resetSession();
    if (m.why === 'full') return homeMsg(T('Il tavolo è al completo: massimo {n} giocatori.', { n: m.max || 4 }));
    if (m.why === 'started') return homeMsg(T('La partita è già iniziata e non ci sono posti liberi.'));
    if (m.why === 'seats') {
      homeMsg(T('La partita è già iniziata. Riprendi il posto di chi si è disconnesso:'));
      $('#seatChoice').innerHTML = m.seats.map(function (s) { return '<button class="btn ink" data-a="claim" data-i="' + s.i + '" data-code="' + esc(code) + '">' + T('Riprendi il posto di ') + esc(s.name) + '</button>'; }).join('');
      $('#seatChoice').hidden = false;
    }
  }
  function hostGone() {
    if (S.hostGone) return;
    S.hostGone = true;
    var link = S.link; S.link = null;
    if (link) setTimeout(function () { try { link.close(); } catch (e) {} }, 50);
    if (S.voice && S.voice.on) S.voice.stop();
    store.del('client');
    $('#ovConn').hidden = true; $('#rematchBtn').hidden = true;
    $('#endNote').textContent = T('Chi ha creato la partita ha lasciato il tavolo. Puoi guardare il punteggio finale e il tavolo con calma.');
    $('#endNote').hidden = false;
    $('#ovEnd').hidden = false;
  }
  function onLinkStatus(st) {
    if (S.hostGone) return;
    if (S.view && S.view.phase === 'gameOver' && st !== 'online') return hostGone();
    if (st === 'lost') { $('#connTitle').textContent = T('Connessione persa'); $('#connText').textContent = T('Provo a ricollegarmi al tavolo. Il tuo posto resta riservato.'); $('#ovConn').hidden = false; }
    else if (st === 'retry') $('#connText').textContent = T('Il tavolo non risponde ancora. Continuo a provare: chi ha creato la partita deve tenere la pagina aperta.');
    else if (st === 'online') {
      $('#ovConn').hidden = true; toast(T('Di nuovo al tavolo.'));
      if (S.voice && S.voice.on) send({ t: 'voice', on: true, muted: S.voice.muted, listen: S.voice.listen, takeover: true });
    }
  }
  function resetSession() {
    clearTimeout(S.joinTimer);
    if (S.voice && S.voice.on) S.voice.stop();
    if (S.link) { try { S.link.close(); } catch (e) {} }
    if (S.core) { clearTimeout(S.core.t1); clearTimeout(S.core.t2); }
    S.core = null; S.link = null; S.voice = null; S.view = null; S.token = null; S.code = null; S.matched = false; S.hostGone = false;
    S.selCard = null; S.seenEv = 0; S.peek = false; S.askSig = ''; S.combatShown = 0; S.place = null; S.log = []; S.leaderFor = -1; S.playerShown = -1;
    $('#endNote').hidden = true; document.body.classList.remove('paused'); $('#ovPause').hidden = true;
    S.chat = []; S.unread = 0; S.voiceAskTakeover = null; S.avatars = {};
    SND.duck(false);
    releaseWake();
  }
  function leave() { resetSession(); $$('.overlay').forEach(function (o) { o.hidden = true; }); showScreen('home'); renderResumeBox(); }
  function exitNow() {
    if (S.core && S.link) {
      var link = S.link;
      S.core.broadcastRaw({ t: 'ended' });
      store.del('host'); S.link = null;
      setTimeout(function () { link.close(); }, 250);
    } else if (S.link) store.del('client');
    leave();
  }

  /* ------------ Stato ricevuto ------------ */
  function showScreen(id) { ['home', 'lobby', 'game'].forEach(function (x) { $('#' + x).hidden = x !== id; }); document.body.classList.toggle('ingame', id === 'game'); }
  function applyView(v) {
    clearTimeout(S.joinTimer);
    unbusy();
    var prev = S.view;
    S.view = v;
    S.timerAt = performance.now(); S.timeLeft = v.timeLeft; S.timeTotal = v.timeTotal;
    if (S.link && !S.core && !prev) store.set('client', { code: v.code, token: S.token, name: S.name, at: Date.now() });
    if (v.phase === 'lobby') {
      showScreen('lobby'); $('#ovEnd').hidden = true; $('#ovAsk').hidden = true; $('#askBack').hidden = true;
      renderLobby(v);
      S.seenEv = 0; S.selCard = null; S.place = null; S.askSig = ''; S.log = [];
    } else {
      var fresh = $('#game').hidden;
      if (fresh) { showScreen('game'); requestWake(); S.seenEv = prev && prev.events ? S.seenEv : (v.events && v.events.length ? v.events[v.events.length - 1].id : 0); }
      renderGame(v, prev, fresh);
    }
    if (S.voice) S.voice.reconcile(v.players);
    renderVoice(); renderVoiceIcon(); applySpeaking(S.speaking);
  }
  function clockText(ms) { var t = Math.ceil(ms / 1000), m = Math.floor(t / 60), s = t % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
  function timeNow() { if (S.view && S.view.paused) return S.timeLeft; return S.timeLeft === null ? null : Math.max(0, S.timeLeft - (performance.now() - S.timerAt)); }
  setInterval(function () {
    var v = S.view; if (!v || v.phase === 'lobby') return;
    var left = timeNow(), fuse = $('#turnFuse');
    var active = left !== null && v.waiting >= 0 && v.phase !== 'gameOver';
    fuse.style.width = active && S.timeTotal ? (left / S.timeTotal * 100) + '%' : '0%';
    fuse.parentNode.classList.toggle('urgent', active && left < 10000);
    var tt = $('#dockTime'); if (tt) tt.textContent = active ? clockText(left) : '';
    if (active && v.waiting === v.me) { var sec = Math.ceil(left / 1000); if (sec <= 5 && sec > 0 && sec !== S.tickSec) { S.tickSec = sec; sfx('tick'); } }
  }, 200);


  /* ------------ Sala d'attesa ------------ */
  function leaderImg(id) { var L = E.LEAD[id]; return L ? 'art/avatars/' + L.av + '.webp' : ''; }
  function renderLobby(v) {
    $('#codeCells').innerHTML = v.code.split('').map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('');
    $('#codeBox').hidden = v.solo; $('#lobbySub').hidden = v.solo;
    $('#pCount').textContent = T('{n} di {m}', { n: v.players.length, m: v.max });
    $('#pList').innerHTML = v.players.map(function (p, i) {
      var tag = [];
      if (p.isHost && !v.solo) tag.push(T('ha creato la partita'));
      if (p.bot) tag.push(T('bot') + ' · ' + T(LEVEL_NAMES[p.level || 'normal']));
      if (i === v.me) tag.push(T('tu'));
      var tools = '';
      if (v.amHost) {
        tools = '<button class="mini" data-a="order" data-i="' + i + '" data-d="-1" aria-label="' + T('Sposta {n} su', { n: esc(p.name) }) + '"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
          '<button class="mini" data-a="order" data-i="' + i + '" data-d="1" aria-label="' + T('Sposta {n} giù', { n: esc(p.name) }) + '"' + (i === v.players.length - 1 ? ' disabled' : '') + '>↓</button>';
        if (!p.isHost) tools += '<button class="mini" data-a="kick" data-i="' + i + '" aria-label="' + T('Togli {n}', { n: esc(p.name) }) + '">×</button>';
      }
      var lvl = '';
      if (p.bot && v.amHost) {
        var li = LEVELS.indexOf(p.level || 'normal');
        lvl = '<span class="lvl" role="group" aria-label="' + T('Livello di {n}', { n: esc(p.name) }) + '"><button class="mini" data-a="botLevel" data-i="' + i + '" data-d="-1" aria-label="' + T('Più facile') + '"' + (li === 0 ? ' disabled' : '') + '>−</button>' +
          '<span class="pips" aria-hidden="true">' + LEVELS.map(function (l, k) { return '<i class="' + (k <= li ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
          '<button class="mini" data-a="botLevel" data-i="' + i + '" data-d="1" aria-label="' + T('Più difficile') + '"' + (li === LEVELS.length - 1 ? ' disabled' : '') + '>+</button></span>';
      }
      var seatCmd = v.opts.teams && v.seats && v.seats[i] && v.seats[i][1] === 'cmd';
      if (v.opts.teams && v.seats && v.seats[i]) tag.unshift('<span class="teamtag t-' + v.seats[i][0] + '">' + esc(roleText(v, i)) + '</span>');
      var canPick = !seatCmd && (i === v.me || (p.bot && v.amHost)), L = E.LEAD[seatCmd ? (v.seats[i][0] === 'imp' ? 'l-imperatore' : 'l-profeta') : p.leader];
      var ld = '<button class="ldpick" ' + (canPick ? 'data-a="pickLeader" data-i="' + i + '"' : 'disabled') + ' aria-label="' + T('Leader') + '">' +
        (L ? '<img src="' + leaderImg(p.leader) + '" alt=""><span><b>' + esc(T(L.name)) + '</b><small>' + esc(T(L.title)) + '</small></span>' : '<i>?</i><span><b>' + T('Leader a caso') + '</b><small>' + (canPick ? T('tocca per scegliere') : '') + '</small></span>') + '</button>';
      var sw = '<button class="swatch" ' + (i === v.me ? 'data-a="color" ' : 'disabled ') + 'style="--c:' + p.hue + '" aria-label="' + T('Colore') + '"><i></i></button>';
      return '<li style="--hue:' + p.hue + '"' + (v.opts.teams && v.seats && v.seats[i] ? ' class="seat-' + v.seats[i][0] + '"' : '') + '>' + sw + imgTag(p) + '<span class="pn">' + esc(p.name) + '<small>' + tag.join(', ') + '</small>' + lvl + '</span>' + ld + tools + '</li>';
    }).join('');
    $('#seatTools').hidden = !v.amHost;
    $('#optContracts').checked = !!v.opts.contracts; $('#optContracts').disabled = !v.amHost; $('#expContracts').classList.toggle('on', !!v.opts.contracts);
    $('#optTurn').value = String(v.opts.turnSeconds); $('#optTurn').disabled = !v.amHost;
    $('#optTeams').checked = !!v.opts.teams; $('#optTeams').disabled = !v.amHost || S.matched; $('#expTeams').classList.toggle('on', !!v.opts.teams);
    if (v.opts.teams) { $('#optContracts').checked = true; $('#optContracts').disabled = true; $('#expContracts').classList.add('on'); }
    $('#startBtn').hidden = !v.amHost;
    var need = v.opts.teams ? 6 : 2;
    $('#startBtn').disabled = v.opts.teams ? v.players.length !== 6 : v.players.length < 2;
    $('#startBtn').textContent = v.opts.teams && v.players.length !== 6 ? T('Servono 6 giocatori (3 contro 3)') : v.players.length < need ? T('Servono almeno 2 giocatori') : T('Inizia la partita');
    $('#teamHint').hidden = !v.opts.teams;
    $('#waitMsg').textContent = S.matched ? T('Partita trovata con la ricerca globale: inizia da sola appena arrivano tutti.') : v.amHost ? '' : T('In attesa che chi ha creato la partita la faccia iniziare.');
    if (S.matched) $('#startBtn').hidden = true;
    $('#lobbyVoiceBox').hidden = v.solo;
    if (!$('#ovLeader').hidden) renderLeaderPick(S.leaderFor);
  }
  function leaderInfo(id) {
    var L = E.LEAD[id], pas = D.PASSIVE[L.passive] || '';
    return '<img src="' + leaderImg(id) + '" alt=""><div><b>' + esc(T(L.name)) + '</b><small>' + esc(T(L.title)) + '</small><p>' + esc(T(pas)) + '</p><p class="sig">' + A.ic('signet') + '<span>' + T('Sigillo') + ':</span> ' + A.fx(L.signet) + ' <em>' + esc(A.fxText(L.signet)) + '</em></p></div>';
  }
  function renderLeaderPick(i) {
    var v = S.view; if (!v || v.phase !== 'lobby') return;
    var taken = v.players.map(function (p, k) { return k !== i ? p.leader : null; });
    $('#leaderBody').innerHTML = '<p class="hint">' + T('Ogni leader ha una regola speciale e un effetto per l\'Anello con sigillo, una carta del mazzo iniziale.') + '</p><div class="leaders">' +
      '<button class="leader' + (!v.players[i].leader ? ' sel' : '') + '" data-a="setLeader" data-i="' + i + '" data-id=""><i class="rnd">?</i><div><b>' + T('Leader a caso') + '</b><small>' + T('Lo sceglie la sorte all\'inizio della partita.') + '</small></div></button>' +
      D.LEADERS.map(function (L) { var t = taken.indexOf(L.id) >= 0; return '<button class="leader' + (v.players[i].leader === L.id ? ' sel' : '') + '" data-a="setLeader" data-i="' + i + '" data-id="' + L.id + '"' + (t ? ' disabled' : '') + '>' + leaderInfo(L.id) + (t ? '<em class="taken">' + T('già scelto') + '</em>' : '') + '</button>'; }).join('') + '</div>';
    A.paintArts($('#leaderBody'));
  }

  /* ------------ Partita ------------ */
  function me() { return S.view.players[S.view.me]; }
  function pname(i) { var v = S.view; return i === v.me ? T('Tu') : (v.players[i] ? v.players[i].name : '?'); }
  function hueOf(i) { return S.view.players[i] ? S.view.players[i].hue : '#888'; }
  function pawn(i, cls) { return '<span class="pawn ' + (cls || '') + '" style="--c:' + hueOf(i) + '" title="' + esc(pname(i)) + '">' + A.ICONS.agent + '</span>'; }
  function renderGame(v, prev, fresh) {
    renderTop(v); renderLords(v); renderConflict(v); renderBoard(v); renderDock(v); renderPause(v);
    runEvents(v, fresh);
    renderAsk(v);
    if (!$('#ovSheet').hidden) renderSheet();
    if (!$('#ovMarket').hidden) renderMarket();
    if (!$('#ovPlayer').hidden && S.playerShown >= 0) renderPlayer(S.playerShown);
    var myTurn = v.waiting === v.me && v.phase !== 'gameOver';
    var wasMy = prev && prev.waiting === prev.me && prev.phase !== 'gameOver';
    if (myTurn && !wasMy && !fresh) yourTurn();
    if (v.phase === 'gameOver' && (!prev || prev.phase !== 'gameOver')) {
      setTimeout(function () { renderEnd(v); }, fresh ? 100 : 1600);
      recordStats(v);
    }
  }
  function renderTop(v) {
    var c = E.CONF[v.conflict];
    $('#roundChip').innerHTML = '<b>' + T('Round {n}', { n: v.round }) + '</b><small>' + (c ? esc(T(c.name)) : '') + '</small>';
    $('#icPause').hidden = !v.canPause;
  }
  function teamBar(v) {
    if (!v.teams) return '';
    return '<div class="teambar">' + ['imp', 'pro'].map(function (t) { var mine = v.team[v.me] === t; return '<span class="tscore t-' + t + (mine ? ' mine' : '') + '" style="--c:' + TEAMCOL[t] + '">' + A.emblem(t === 'imp' ? 'emp' : 'des', 'tiny') + '<b>' + esc(T(TEAMNAME[t])) + '</b>' + A.ic('vp', v.teamScore[t], 'tiny') + '</span>'; }).join('') + '</div>';
  }
  function renderLords(v) {
    $('#lords').innerHTML = teamBar(v) + v.players.map(function (p, i) {
      var L = E.LEAD[p.leader], on = v.waiting === i && v.phase !== 'gameOver';
      var ag = ''; for (var k = 0; k < p.agents; k++) ag += '<i class="' + (k < p.agents - p.out ? 'on' : '') + '"></i>';
      var tcls = v.teams ? ' t-' + v.team[i] + (p.cmd ? ' cmd' : '') : '';
      return '<button class="lord' + (on ? ' turn' : '') + (p.done ? ' done' : '') + (i === v.me ? ' me' : '') + tcls + '" data-a="showPlayer" data-i="' + i + '" style="--c:' + p.hue + (v.teams ? ';--tc:' + TEAMCOL[v.team[i]] : '') + '">' + imgTag(p, 'av') +
        '<span class="ln"><b>' + esc(i === v.me ? T('Tu') : p.name) + '</b><small>' + (L ? esc(T(L.name)) : '') + (p.cmd ? ' · ' + T('comandante') : '') + '</small><span class="ags" aria-label="' + T('agenti liberi') + '">' + ag + '</span></span>' +
        '<span class="lvp">' + A.ic('vp', p.vp) + '</span>' +
        '<span class="lres">' + A.ic('spezia', p.spezia) + A.ic('oro', p.oro) + A.ic('acqua', p.acqua) + '</span>' +
        (p.done ? '<span class="lflag">' + T('ha rivelato') + '</span>' : '') + '</button>';
    }).join('');
  }
  function renderConflict(v) {
    var c = E.CONF[v.conflict], places = v.players.length >= 4 ? 3 : 2;
    var forces = v.players.map(function (p, i) {
      if (!p.troops && !p.worms) return '';
      var cubes = ''; for (var k = 0; k < p.troops; k++) cubes += '<i class="cube" style="--c:' + p.hue + '"></i>';
      for (var w = 0; w < p.worms; w++) cubes += A.ic('worm', '', 'wormf');
      return '<li style="--c:' + p.hue + '">' + imgTag(p) + '<span class="cubes">' + cubes + '</span><b title="' + T('forza') + '">' + p.str + '</b></li>';
    }).join('');
    $('#conflictBox').innerHTML = '<div class="cf-card">' + (c ? A.conflictHTML(v.conflict, { places: places }) : '') + '</div>' +
      '<div class="cf-side"><div class="cf-meta"><span>' + T('Conflitti rimasti: {n}', { n: v.conflictLeft }) + '</span>' + (v.wall ? '<span class="wallchip' + (v.shielded ? ' on' : '') + '">' + A.ic('wall') + (v.shielded ? T('Il Bastione protegge questo conflitto dai vermi') : T('Il Bastione è in piedi')) + '</span>' : '<span class="wallchip down">' + A.ic('wall') + T('Il Bastione è caduto') + '</span>') + '</div>' +
      '<ul class="forces">' + (forces || '<li class="none">' + T('Ancora nessuna truppa nel conflitto.') + '</li>') + '</ul></div>';
  }
  function spaceHTML(v, sid, legalSet) {
    var s = E.SP[sid], occ = v.occ[sid] || [], mine = me();
    var cost = s.cost === 'maestro' ? { oro: v.swordTaken ? 6 : 8 } : s.cost;
    var costH = cost && Object.keys(cost).length ? '<span class="sp-cost">' + A.fx([['gain', cost]]) + '</span>' : s.costOpt ? '<span class="sp-cost opt">' + T('gratis o') + ' ' + A.fx([['gain', s.costOpt[1]]]) + '</span>' : '';
    var req = s.req && s.req.inf ? '<span class="sp-req">' + A.emblem(s.req.inf[0], 'tiny') + s.req.inf[1] + '+</span>' : '';
    var eff = s.eff ? A.fx(s.eff) : '';
    if (s.paidEff) eff += '<span class="paid">' + T('se paghi') + ' ' + A.fx(s.paidEff) + '</span>';
    if (s.fac) eff += A.emblem(s.fac, 'small') + '<b class="up">+1</b>';
    var tags = (s.combat ? A.ic('combat', '', 'tag') : '') + (s.maker ? '<span class="maker">' + A.ic('spezia', v.maker[sid] || 0) + '</span>' : '') + (s.control ? '<span class="ctrl' + (v.control[sid] >= 0 ? ' own' : '') + '" style="--c:' + (v.control[sid] >= 0 ? hueOf(v.control[sid]) : 'transparent') + '" title="' + T('Controllo') + '">' + A.ic('crown', '', 'tiny') + A.ic(s.control, '+1', 'tiny') + '</span>' : '');
    var eyes = (E.POSTOF[sid] || []).map(function (pid) { var o = v.posts[pid]; return '<span class="eye' + (o >= 0 ? ' on' : '') + '" style="--c:' + (o >= 0 ? hueOf(o) : 'transparent') + '" title="' + (o >= 0 ? T('Spia di {n}', { n: esc(pname(o)) }) : T('Posto di osservazione libero')) + '">' + A.ICONS.spy + '</span>'; }).join('');
    var lg = legalSet && legalSet[sid];
    return '<button class="space' + (lg ? ' go' + (lg.inf ? ' infil' : '') : '') + (occ.length ? ' busy' : '') + (sid === 'consiglio' && mine.council ? ' seated' : '') + '" data-a="space" data-s="' + sid + '" style="--c:' + A.FCOL[s.icon] + '">' +
      '<span class="sp-top">' + A.emblem(s.icon, 'small') + '<b class="sp-name">' + esc(T(s.name)) + '</b>' + tags + '</span>' +
      '<span class="sp-mid">' + costH + req + '<span class="sp-fx">' + eff + '</span></span>' +
      '<span class="sp-bot"><span class="sp-eyes">' + eyes + '</span><span class="sp-occ">' + occ.map(function (i) { return pawn(i); }).join('') + '</span></span>' +
      (lg && lg.inf ? '<em class="infnote">' + T('con la spia') + '</em>' : '') + '</button>';
  }
  var TEAM_REWARD_FX = { emp: { 1: [['team', [['gain', { oro: 1 }]]]], 3: [['team', [['spy']]]] }, des: { 1: [['team', [['gain', { spezia: 1 }]]]], 3: [['team', [['gain', { acqua: 1 }]]]] } };
  function track(v, f, personal) {
    var cells = '';
    for (var k = 0; k <= 6; k++) {
      var who = v.players.map(function (p, i) { return (p.inf[f] || 0) === k && (!v.teams || (personal ? p.cmd && v.team[i] === personal : !p.cmd)) ? i : -1; }).filter(function (i) { return i >= 0; });
      var mark = k === 2 ? A.ic('vp', '', 'tiny') : personal ? (k === 1 || k === 3 ? A.fx(TEAM_REWARD_FX[f][k]) : k === 4 ? A.ic('star', '', 'tiny') : '') : k === 4 ? A.fx(D.FAC[f].bonus4) : '';
      cells += '<span class="tc' + (k === 2 || k === 4 || (personal && (k === 1 || k === 3)) ? ' key' : '') + '"><i class="tn">' + k + '</i>' + mark + '<span class="tw">' + who.map(function (i) { return '<i class="cube" style="--c:' + hueOf(i) + '"></i>'; }).join('') + '</span></span>';
    }
    var al = v.alliance[f];
    return '<div class="track">' + cells + '<span class="ally' + (al >= 0 ? ' own' : '') + '" style="--c:' + (al >= 0 ? hueOf(al) : 'transparent') + '" title="' + (al >= 0 ? T('Alleanza: {n}', { n: esc(pname(al)) }) : T('Alleanza libera: va al primo che arriva a 4')) + '">' + A.ic('star', '', 'tiny') + A.ic('vp', 1, 'tiny') + '</span></div>';
  }
  function renderBoard(v) {
    var legalSet = null;
    if (S.selCard !== null && v.legal) {
      var row = v.legal.filter(function (x) { return x[0] === S.selCard; })[0];
      if (row) { legalSet = {}; row[1].forEach(function (sp) { legalSet[sp[0]] = { inf: sp[1] }; }); }
      else S.selCard = null;
    }
    $('#sgroups').innerHTML = groupsOf(v).map(function (gp) {
      var head = gp.personal ? A.emblem(gp.fac) + '<h3>' + esc(T(gp.name)) + '</h3><small class="only">' + esc(T('solo il comandante')) + '</small>' : gp.fac ? A.emblem(gp.fac) + '<h3>' + esc(T(D.FAC[gp.fac].name)) + '</h3>' : A.emblem(gp.icon) + '<h3>' + esc(T(gp.name)) + '</h3>';
      return '<section class="sgroup g-' + gp.id + (gp.personal ? ' personal' : '') + '" style="--c:' + A.FCOL[gp.fac || gp.icon] + '"><header>' + head + '</header>' + (gp.fac ? track(v, gp.fac, gp.personal) : '') +
        '<div class="spaces">' + gp.spaces.map(function (sid) { return spaceHTML(v, sid, legalSet); }).join('') + '</div></section>';
    }).join('');
    $('#sboard').classList.toggle('picking', !!legalSet);
  }
  function resHTML(p) {
    return A.ic('spezia', p.spezia) + A.ic('oro', p.oro) + A.ic('acqua', p.acqua) + '<span class="sep"></span>' + (p.cmd ? '' : A.ic('troop', p.garrison)) + A.ic('spy', p.spies) + (p.hooks ? A.ic('hooks', '', 'tiny') : '') + (p.council ? A.ic('council', '', 'tiny') : '') +
      (p.cmd && p.tokens ? '<span class="sep"></span><span class="toks" title="' + T('alleati ancora da attivare') + '">' + p.tokens.map(function (t) { return t === 'any' ? '<i class="tok any">★</i>' : '<i class="tok" style="--c:' + hueOf(t) + '"></i>'; }).join('') + '</span>' : '');
  }
  function statusText(v) {
    var w = v.waiting, p = me();
    if (v.phase === 'gameOver') return T('Partita finita.');
    if (v.phase === 'combat') return v.pend ? T('Combattimento: {n} decide se giocare un intrigo.', { n: pname(v.pend.seat) }) : T('Combattimento in corso…');
    if (w !== v.me) return v.pend ? T('{n} sta decidendo…', { n: pname(w) }) : T('Turno di {n}.', { n: pname(w) });
    if (v.ask) return v.ask.type === 'buy' ? T('Spendi la persuasione per comprare carte, poi chiudi il turno.') : T('Devi fare una scelta.');
    if (p.done) return T('Hai già rivelato: aspetta il combattimento.');
    if (p.out >= p.agents) return T('Hai usato tutti gli agenti: rivela la mano.');
    if (!(v.legal && v.legal.length)) return T('Nessuna carta può mandare un agente: rivela la mano.');
    if (S.selCard !== null) return T('Tocca uno spazio illuminato per mandare l\'agente. Tocca di nuovo la carta per leggerla.');
    if (p.cmd) return T('Tocca a te, comandante: gioca una carta con un agente e scegli quale alleato attivare, oppure rivela la mano.');
    return T('Tocca a te: gioca una carta con un agente, oppure rivela la mano.');
  }
  function renderDock(v) {
    var p = me(), mine = v.waiting === v.me && v.phase !== 'gameOver';
    $('#myRes').innerHTML = resHTML(p) + (p.done || p.pers ? '<span class="sep"></span>' + A.ic('pers', p.pers) + A.ic('sword', p.swords) : '');
    $('#dockText').textContent = statusText(v);
    $('#dock').classList.toggle('mine', mine); $('#dock').style.setProperty('--c', p.hue);
    var legalCards = {}; (v.legal || []).forEach(function (x) { legalCards[x[0]] = 1; });
    $('#hand').innerHTML = (v.hand || []).map(function (h) {
      var cls = (legalCards[h[0]] ? 'can' : '') + (S.selCard === h[0] ? ' sel' : '');
      return A.cardHTML(h[1], { cls: cls, attrs: ' data-a="handCard" data-u="' + h[0] + '" role="button" tabindex="0"' });
    }).join('') || '<p class="empty">' + (p.done ? T('Hai rivelato tutte le carte.') : T('Nessuna carta in mano.')) + '</p>';
    A.paintArts($('#hand'));
    var canPlot = mine && (!v.ask || v.ask.type === 'buy') && v.intr.some(function (id) { return E.INTR[id].t === 'plot'; });
    $('#dockTools').innerHTML = '<button class="tool" data-a="openIntr" aria-label="' + T('Intrighi') + '" title="' + T('Intrighi') + '"' + (v.intr.length ? '' : ' disabled') + '>' + A.ic('intrigue', v.intr.length) + (canPlot ? '<i class="pip"></i>' : '') + '</button>' +
      '<button class="tool" data-a="openDeck" aria-label="' + T('Mazzo') + '" title="' + T('Mazzo') + '">' + A.ic('card', p.deckN) + '</button>';
    var acts = '';
    if (mine && !v.ask && !p.done && v.phase === 'turns') acts += S.selCard !== null ? '<button class="btn ghost small" data-a="unselect">' + T('Annulla') + '</button>' : '<button class="btn gold" data-a="reveal">' + T('Rivela la mano') + '</button>';
    if (v.ask && mine && S.peek) acts += '<button class="btn gold" data-a="unpeek">' + T('Torna alla scelta') + '</button>';
    $('#dockAct').innerHTML = acts;
    document.body.style.setProperty('--dockh', $('#dock').offsetHeight + 'px');
  }
  function renderPause(v) {
    var on = !!v.paused;
    document.body.classList.toggle('paused', on);
    $('#ovPause').hidden = !on || !$('#ovMenu').hidden;
  }

  /* ------------ Scelte (pending) e conferma del piazzamento ------------ */
  function stepper(max, val, act) {
    var b = ''; for (var k = 0; k <= max; k++) b += '<button class="btn ' + (k === val ? 'gold' : 'ghost') + ' small num" data-a="' + act + '" data-v="' + k + '">' + k + '</button>';
    return '<div class="stepper">' + b + '</div>';
  }
  function postName(pid) { var post = D.POSTS.filter(function (q) { return q.id === pid; })[0]; return post ? post.spaces.map(function (s) { return T(E.SP[s].name); }).join(' · ') : pid; }
  function askBody(v, a) {
    var p = me(), h = '';
    switch (a.type) {
      case 'faction':
        h = '<div class="facpick">' + (a.opts || D.FACTIONS).map(function (f) { var x = p.cmd && f !== (v.team[v.me] === 'imp' ? 'emp' : 'des') ? Math.max.apply(null, v.allies[v.team[v.me]].map(function (k) { return v.players[k].inf[f] || 0; })) : p.inf[f] || 0, note = x === 1 ? T('arrivi a 2: +1 punto') : x === 3 ? T('arrivi a 4: premio') : ''; return '<button class="facbtn" data-a="ans" data-v="' + f + '" style="--c:' + A.FCOL[f] + '"' + (x >= 6 ? ' disabled' : '') + '>' + A.emblem(f) + '<b>' + esc(T(D.FAC[f].short)) + '</b><small>' + T('influenza {n}', { n: x }) + (note ? ' · ' + note : '') + '</small></button>'; }).join('') + '</div>';
        return { t: T('Scegli una fazione (+{n} influenza)', { n: a.n || 1 }), h: h };
      case 'activate': {
        var why = a.reveal ? T('Le spade delle carte che riveli vanno all\'alleato che scegli (conta solo se ha truppe nel conflitto).') : T('Truppe, schieramento, forza e influenza di questo effetto vanno all\'alleato che scegli.');
        h = '<div class="opts">' + a.opts.map(function (k) { var q = v.players[k]; return '<button class="opt" data-a="ans" data-v="' + k + '">' + imgTag(q) + '<span><b>' + esc(pname(k)) + '</b> · ' + A.ic('troop', q.garrison, 'tiny') + (q.troops ? ' → ' + A.ic('troop', q.troops, 'tiny') : '') + (q.str ? ' · ' + T('forza {n}', { n: q.str }) : '') + '</span></button>'; }).join('') + '</div>';
        return { t: T('Quale alleato attivi?'), s: why, h: h };
      }
      case 'split': {
        var A0 = v.players[a.to[0]], A1 = v.players[a.to[1]];
        h = '<p class="hint">' + T('Quante delle {n} truppe vanno a {a}? Le altre vanno a {b}. Ognuno potrà schierarle subito nel conflitto.', { n: a.n, a: esc(pname(a.to[0])), b: esc(pname(a.to[1])) }) + '</p>' + stepper(a.n, Math.ceil(a.n / 2), 'ans');
        return { t: T('Rinforzi per gli alleati'), h: '<div class="splitw">' + imgTag(A0) + '<span>' + esc(pname(a.to[0])) + '</span><i>⇄</i>' + imgTag(A1) + '<span>' + esc(pname(a.to[1])) + '</span></div>' + h };
      }
      case 'tradeGive': return { t: T('Scambio con la squadra'), s: T('Dai a un compagno quanto vuoi di un solo tipo di bene; poi lui potrà darti qualcosa in cambio.'), h: tradeHTML(v, a, true) };
      case 'tradeBack': return { t: T('{n} ti ha fatto un dono. Ricambi?', { n: esc(pname(a.from)) }), s: T('Puoi dare un solo tipo di bene, oppure niente.'), h: tradeHTML(v, a, false) };
      case 'throne':
        h = '<div class="minicards">' + a.opts.map(function (x) { return A.cardHTML(x[1], { cls: 'sm pick', attrs: ' data-a="ans" data-v="' + x[0] + '" role="button"' }); }).join('') + '</div><div class="row"><button class="btn ghost" data-a="ans" data-v="">' + T('Nessuna') + '</button></div>';
        return { t: T('Quale carta sposti nella Fila del trono?'), s: T('Le carte nella Fila del trono le può comprare solo la squadra dell\'Imperatore; il posto nella fila dell\'Impero si riempie subito.'), h: h };
      case 'yesno':
        return { t: T(ASKTITLE.yesno), s: T('Senza il Bastione i vermi possono entrare in tutti i conflitti, anche nella Capitale, nella Raffineria e nel Bacino imperiale.'), h: '<div class="row"><button class="btn ghost" data-a="ans" data-v="0">' + T('No, lascialo') + '</button><button class="btn gold" data-a="ans" data-v="1">' + T('Sì, abbattilo') + '</button></div>' };
      case 'post':
        h = '<div class="opts">' + a.posts.map(function (pid) { return '<button class="opt" data-a="ans" data-v="' + pid + '">' + A.ic('spy') + '<span>' + esc(postName(pid)) + '</span></button>'; }).join('') + '</div>';
        return { t: a.recallFirst ? T('Non hai spie libere: quale richiami?') : T(ASKTITLE.post), s: a.recallFirst ? '' : T('La spia guarda gli spazi indicati: lì potrai infiltrarti anche se sono occupati, oppure richiamarla per pescare una carta.'), h: h };
      case 'trash': {
        var where = { hand: T('In mano'), discard: T('Negli scarti'), play: T('In gioco') };
        h = ['hand', 'play', 'discard'].map(function (w) { var cs = a.cands.filter(function (c) { return c[0] === w; }); if (!cs.length) return ''; return '<h4>' + where[w] + '</h4><div class="minicards">' + cs.map(function (c) { return A.cardHTML(c[2], { cls: 'sm pick', attrs: ' data-a="ans" data-v="' + c[1] + '" role="button"' }); }).join('') + '</div>'; }).join('');
        return { t: T(ASKTITLE.trash), s: T('Una carta eliminata esce dal tuo mazzo per sempre: così peschi più spesso le carte migliori.'), h: h + '<div class="row"><button class="btn ghost" data-a="ans" data-v="">' + T('Non eliminare nulla') + '</button></div>' };
      }
      case 'pay':
        return { t: T(ASKTITLE.pay), s: A.fxText([['pay', a.cost, a.effs]]), h: '<p class="bigfx">' + A.fx([['pay', a.cost, a.effs]]) + '</p><div class="row"><button class="btn ghost" data-a="ans" data-v="0">' + T('No') + '</button><button class="btn gold" data-a="ans" data-v="1">' + T('Sì, pago') + '</button></div>' };
      case 'choice':
        h = '<div class="opts">' + a.opts.map(function (o, i) { return '<button class="opt" data-a="ans" data-v="' + i + '"><span class="ofx">' + A.fx(o) + '</span><small>' + esc(A.fxText(o)) + '</small></button>'; }).join('') + '</div>';
        return { t: T(ASKTITLE.choice), h: h };
      case 'costOpt': {
        var s = E.SP[a.space];
        h = '<div class="opts">' + a.opts.map(function (i) { var c = s.costOpt[i], eff = A.mergeGains(i ? s.eff.concat(s.paidEff) : s.eff); return '<button class="opt" data-a="ans" data-v="' + i + '"><span class="ofx">' + (i ? T('Paghi') + ' ' + A.fx([['gain', c]]) + '<i>→</i>' : '<b>' + T('Gratis') + '</b><i>→</i>') + A.fx(eff) + '</span><small>' + esc(A.fxText(eff)) + '</small></button>'; }).join('') + '</div>';
        return { t: T(ASKTITLE.costOpt), h: h };
      }
      case 'deploy': {
        var str = p.troops * 2 + p.worms * 3;
        return { t: T(ASKTITLE.deploy), s: (p.garrison === 1 ? T('Hai 1 truppa nella guarnigione.') : T('Hai {g} truppe nella guarnigione.', { g: p.garrison })) + ' ' + T('Puoi schierarne fino a {n}: ogni truppa vale 2 di forza. Le truppe nel conflitto tornano nella riserva dopo la battaglia.', { n: a.max }) + (str ? ' ' + T('Forza attuale: {s}.', { s: str }) : ''), h: stepper(a.max, a.max, 'ans') };
      }
      case 'retreat': return { t: T(ASKTITLE.retreat), h: stepper(a.max, 0, 'ans') };
      case 'opp': return { t: T(ASKTITLE.opp), h: '<div class="opts">' + a.opts.map(function (i) { return '<button class="opt" data-a="ans" data-v="' + i + '">' + imgTag(S.view.players[i]) + '<span>' + esc(pname(i)) + ' · ' + (S.view.players[i].troops === 1 ? T('1 truppa') : T('{n} truppe', { n: S.view.players[i].troops })) + '</span></button>'; }).join('') + '</div>' };
      case 'recall': return { t: T(ASKTITLE.recall), s: T('L\'agente torna da te e puoi usarlo ancora in questo round.'), h: '<div class="opts">' + a.spaces.map(function (sid) { return '<button class="opt" data-a="ans" data-v="' + sid + '">' + A.emblem(E.SP[sid].icon, 'small') + '<span>' + esc(T(E.SP[sid].name)) + '</span></button>'; }).join('') + '</div>' };
      case 'recallSpy': return { t: T(ASKTITLE.recallSpy), s: A.fxText([['recallSpy', a.effs]]), h: '<div class="opts">' + a.posts.map(function (pid) { return '<button class="opt" data-a="ans" data-v="' + pid + '">' + A.ic('recall') + A.ic('spy') + '<span>' + esc(postName(pid)) + '</span></button>'; }).join('') + '</div><div class="row"><button class="btn ghost" data-a="ans" data-v="">' + T('No, tienila') + '</button></div>' };
      case 'contract': return { t: T(ASKTITLE.contract), h: '<div class="opts">' + a.opts.map(function (cid) { return '<button class="opt" data-a="ans" data-v="' + cid + '">' + contractHTML(cid) + '</button>'; }).join('') + '</div>' };
      case 'swap': return { t: T(ASKTITLE.swap), s: T('Scarta un intrigo e pescane un altro, oppure tieni quelli che hai.'), h: '<div class="minicards">' + v.intr.map(function (id, i) { return A.intrHTML(id, { cls: 'pick', attrs: ' data-a="ans" data-v="' + i + '" role="button"' }); }).join('') + '</div><div class="row"><button class="btn ghost" data-a="ans" data-v="">' + T('Tieni i miei intrighi') + '</button></div>' };
      case 'buy': return { t: T(ASKTITLE.buy), s: T('Hai {n} persuasione da spendere. Le carte comprate vanno negli scarti e torneranno in mano quando rimescoli.', { n: a.pers }), h: buyBody(v, a) };
      case 'combat': {
        var cs = v.intr.map(function (id, i) { return [id, i]; }).filter(function (x) { return E.INTR[x[0]].t === 'combat'; });
        var tbl = v.players.map(function (q, i) { return q.troops + q.worms ? '<span class="fstr" style="--c:' + q.hue + '">' + esc(pname(i)) + ' <b>' + q.str + '</b></span>' : ''; }).join('');
        return { t: T(ASKTITLE.combat), s: T('Prima della battaglia, a turno, si possono giocare intrighi di combattimento. Quando tutti passano di fila, vince chi ha più forza.'), h: '<p class="fstrs">' + tbl + '</p><div class="minicards">' + cs.map(function (x) { return A.intrHTML(x[0], { cls: 'pick', attrs: ' data-a="playIntr" data-i="' + x[1] + '" role="button"' }); }).join('') + '</div><div class="row"><button class="btn gold" data-a="passCombat">' + T('Passa') + '</button></div>' };
      }
    }
    return { t: T('Scelta'), h: '' };
  }
  /* scambio tra compagni: un solo tipo di bene */
  function tradeHTML(v, a, give) {
    var p = me(), st = S.trade || {}, mates = give ? a.mates : [a.from];
    if (st.sig !== JSON.stringify(a)) { st = S.trade = { sig: JSON.stringify(a), to: mates[0], res: null, n: 0, idx: [] }; }
    var h = '';
    if (give && mates.length > 1) h += '<div class="row tradeto">' + mates.map(function (k) { return '<button class="btn small ' + (st.to === k ? 'gold' : 'ghost') + '" data-a="tradeSet" data-k="to" data-v="' + k + '">' + esc(pname(k)) + '</button>'; }).join('') + '</div>';
    h += '<div class="row traderes">' + ['spezia', 'oro', 'acqua', 'intr'].map(function (r) { var have = r === 'intr' ? v.intr.length : p[r]; return '<button class="btn small ' + (st.res === r ? 'gold' : 'ghost') + '" data-a="tradeSet" data-k="res" data-v="' + r + '"' + (have ? '' : ' disabled') + '>' + A.ic(r === 'intr' ? 'intrigue' : r, have) + '</button>'; }).join('') + '</div>';
    if (st.res && st.res !== 'intr') { var max = p[st.res]; h += stepperT(max, st.n); }
    if (st.res === 'intr') h += '<div class="minicards">' + v.intr.map(function (id, i) { return A.intrHTML(id, { cls: 'pick' + (st.idx.indexOf(i) >= 0 ? ' sel' : ''), attrs: ' data-a="tradeIntr" data-i="' + i + '" role="button"' }); }).join('') + '</div>';
    var ok = st.res && (st.res === 'intr' ? st.idx.length : st.n > 0);
    h += '<div class="row"><button class="btn ghost" data-a="ans" data-v="">' + T('Niente') + '</button><button class="btn gold" data-a="tradeGo"' + (ok ? '' : ' disabled') + '>' + (give ? T('Dai') : T('Ricambia')) + '</button></div>';
    return h;
  }
  function stepperT(max, val) { var b = ''; for (var k = 1; k <= Math.min(max, 12); k++) b += '<button class="btn ' + (k === val ? 'gold' : 'ghost') + ' small num" data-a="tradeSet" data-k="n" data-v="' + k + '">' + k + '</button>'; return '<div class="stepper">' + b + '</div>'; }
  function contractHTML(cid) {
    var c = E.CONTR[cid], on = c.on, where;
    if (on.indexOf('space:') === 0) where = T('Manda un agente in: {s}', { s: T(E.SP[on.slice(6)].name) });
    else where = { harvest: T('Raccogli spezia in uno spazio del deserto'), now: T('Subito'), spice: T('Compra La spezia deve scorrere') }[on];
    return '<span class="contract">' + A.ic('contract') + '<span><b>' + esc(where) + '</b><span class="cfx">' + A.fx(c.r) + '</span></span></span>';
  }
  function buyBody(v, a) {
    var p = me(), h = '';
    h += '<div class="buybar"><span class="bigfx" title="' + T('persuasione') + ' · ' + T('forza') + '">' + A.ic('pers', a.pers) + A.ic('sword', p.swords) + '</span><button class="btn gold" data-a="endReveal">' + T('Fine turno') + '</button></div>';
    h += marketHTML(v, a.pers);
    if (p.revealed && p.revealed.length) h += '<h4>' + T('Carte rivelate') + '</h4><div class="minicards">' + p.revealed.map(function (id) { return A.cardHTML(id, { cls: 'sm' }); }).join('') + '</div>';
    return h;
  }
  function marketHTML(v, pers) {
    var buying = pers !== undefined;
    var card = function (id, key) {
      var c = E.CARD[id], can = buying && c.cost <= pers;
      return '<div class="mk">' + A.cardHTML(id, { cls: can ? 'can' : '', attrs: ' data-a="cardInfo" data-id="' + id + '" role="button"' }) + (buying ? '<button class="btn ' + (can ? 'gold' : 'ghost') + ' small" data-a="buy" data-v="' + key + '"' + (can ? '' : ' disabled') + '>' + T('Compra') + ' · ' + c.cost + '</button>' : '') + '</div>';
    };
    var h = '<h4>' + T('La fila dell\'Impero') + ' <small>' + T('{n} carte nel mazzo', { n: v.deckLeft }) + '</small></h4><div class="mkrow">' + v.row.map(function (r) { return card(r[1], r[0]); }).join('') + '</div>';
    if (v.teams) {
      var canThrone = v.team[v.me] === 'imp';
      h += '<h4>' + A.ic('crown', '', 'tiny') + ' ' + T('La Fila del trono') + ' <small>' + T('solo la squadra dell\'Imperatore può comprarle') + '</small></h4><div class="mkrow">' + (v.throne.length ? v.throne.map(function (r) { return canThrone ? card(r[1], r[0]) : '<div class="mk">' + A.cardHTML(r[1], { attrs: ' data-a="cardInfo" data-id="' + r[1] + '" role="button"' }) + '</div>'; }).join('') : '<p class="hint">' + T('vuota') + '</p>') + '</div>';
    }
    h += '<h4>' + T('Sempre disponibili') + '</h4><div class="mkrow">' + ['r-strada', 'r-spezia'].map(function (k) { return v.reserve[k] ? '<div class="mkwrap">' + card(k, k) + '<small>' + T('{n} rimaste', { n: v.reserve[k] }) + '</small></div>' : ''; }).join('') + '</div>';
    if (v.gopts && v.gopts.contracts && v.cOffer && v.cOffer.length) h += '<h4>' + T('Contratti offerti') + '</h4><div class="opts">' + v.cOffer.map(function (c) { return '<div class="opt static">' + contractHTML(c) + '</div>'; }).join('') + '</div>';
    return h;
  }
  function renderAsk(v) {
    var a = v.ask, box = $('#ovAsk');
    if (!a) {
      if (S.place && myTurnFree()) return;
      S.place = null;
      box.hidden = true; $('#askBack').hidden = true; S.peek = false; S.askSig = ''; return;
    }
    S.place = null;
    var sig = JSON.stringify(a) + '|' + (a.type === 'buy' ? JSON.stringify(v.row) + v.intr.length : '') + I18N.lang;
    if (sig !== S.askSig) {
      S.askSig = sig;
      var b = askBody(v, a);
      $('#askTitle').textContent = b.t; $('#askSub').textContent = b.s || ''; $('#askSub').hidden = !b.s;
      $('#askBody').innerHTML = b.h;
      A.paintArts($('#askBody'));
      if (a.type !== 'buy' && a.type !== 'combat') S.peek = false;
    }
    box.classList.toggle('tall', a.type === 'buy' || a.type === 'trash' || a.type === 'combat');
    box.hidden = S.peek; $('#askBack').hidden = !S.peek;
  }
  /* conferma del piazzamento: carta + spazio, prima di mandare l'agente */
  function openPlace(sid) {
    var v = S.view, row = (v.legal || []).filter(function (x) { return x[0] === S.selCard; })[0];
    if (!row) return;
    var sp = row[1].filter(function (x) { return x[0] === sid; })[0];
    if (!sp) return;
    var cid = (v.hand.filter(function (h) { return h[0] === S.selCard; })[0] || [])[1], c = E.CARD[cid], s = E.SP[sid];
    var mySpies = (E.POSTOF[sid] || []).filter(function (pid) { return v.posts[pid] === v.me && pid !== sp[1]; });
    S.place = { card: S.selCard, space: sid, ally: v.canAct && v.canAct.length ? v.canAct[0] : undefined }; S.intel = false;
    var cost = s.cost === 'maestro' ? { oro: v.swordTaken ? 6 : 8 } : s.cost;
    var h = '<div class="placebox"><div class="pl-card">' + A.cardHTML(cid, { cls: 'sm' }) + '</div><div class="pl-info">' +
      '<p><b>' + esc(T(s.name)) + '</b></p>' +
      (cost && Object.keys(cost).length ? '<p>' + T('Costo') + ': ' + A.fx([['gain', cost]]) + '</p>' : s.costOpt ? '<p>' + T('Costo: gratis, oppure paghi per avere di più') + '</p>' : '') +
      '<p>' + T('Effetto dello spazio') + ': ' + A.fx(s.eff) + (s.fac ? ' ' + A.emblem(s.fac, 'small') + '<b class="up">+1</b>' : '') + '</p>' +
      (c.agent ? '<p>' + T('Effetto della carta') + ': ' + A.fx(c.agent) + '</p>' : '') +
      (s.combat ? '<p class="hint">' + A.ic('combat', '', 'tiny') + T('Spazio di combattimento: dopo potrai schierare nel conflitto le truppe reclutate e fino a 2 dalla guarnigione.') + '</p>' : '') +
      (sp[1] ? '<p class="hint">' + A.ic('spy', '', 'tiny') + T('Lo spazio è occupato: ti infiltri richiamando la tua spia.') + '</p>' : '') +
      (mySpies.length ? '<label class="toggle"><input type="checkbox" id="placeIntel"><span>' + T('Raccogli informazioni: richiama la spia e pesca una carta') + '</span></label>' : '') +
      (v.canAct && v.canAct.length ? '<div class="actpick"><p><b>' + T('Alleato da attivare') + ':</b></p><div class="row">' + v.canAct.map(function (k, j) { return '<button class="btn small ' + (j === 0 ? 'gold' : 'ghost') + '" data-a="placeAlly" data-v="' + k + '">' + imgTag(v.players[k]) + esc(pname(k)) + '</button>'; }).join('') + '</div><p class="hint">' + T('Truppe, schieramento e influenza di questa azione vanno a lui.') + '</p></div>' : '') +
      '<p class="hint">' + esc(A.fxText(s.eff)) + '</p>' +
      '</div></div><div class="row"><button class="btn ghost" data-a="cancelPlace">' + T('Annulla') + '</button><button class="btn gold" data-a="confirmPlace">' + T('Manda l\'agente') + '</button></div>';
    $('#askTitle').textContent = T('Mandare l\'agente qui?'); $('#askSub').hidden = true;
    $('#askBody').innerHTML = h; A.paintArts($('#askBody'));
    $('#ovAsk').classList.remove('tall'); $('#ovAsk').hidden = false; S.askSig = '';
  }

  /* ------------ Finestre: punteggio, carte in vendita, giocatore, carta ------------ */
  function renderSheet() {
    var v = S.view; if (!v || !v.players[0].inf) return;
    var FS = v.facs || D.FACTIONS;
    var rows = v.players.map(function (p, i) {
      return '<tr style="--c:' + p.hue + '"' + (v.teams ? ' class="t-' + v.team[i] + '"' : '') + '><th><span class="dot"></span>' + imgTag(p) + '<span class="nm">' + esc(pname(i)) + (p.cmd ? ' <small>' + T('comandante') + '</small>' : '') + '</span></th><td><b>' + p.vp + '</b></td>' +
        FS.map(function (f) { var x = p.inf[f] || 0, show = !v.teams || (p.cmd ? (f === 'emp' && v.team[i] === 'imp') || (f === 'des' && v.team[i] === 'pro') : f !== 'emp' && f !== 'des'); return '<td>' + (show ? x : '·') + (v.alliance[f] === i ? A.ic('star', '', 'tiny') : '') + '</td>'; }).join('') +
        '<td>' + p.won.length + '</td><td>' + p.spezia + '</td><td>' + p.oro + '</td><td>' + p.acqua + '</td></tr>';
    }).join('');
    var head = '<tr><th></th><th>' + A.ic('vp') + '</th>' + FS.map(function (f) { return '<th title="' + esc(T(D.FAC[f].short)) + '">' + A.emblem(f, 'small') + '</th>'; }).join('') + '<th title="' + T('Conflitti vinti') + '">' + A.ic('combat') + '</th><th>' + A.ic('spezia') + '</th><th>' + A.ic('oro') + '</th><th>' + A.ic('acqua') + '</th></tr>';
    var log = S.log.slice(-14).reverse().map(function (l) { return '<li>' + l + '</li>'; }).join('');
    $('#scoreWrap').innerHTML = teamBar(v) + '<div class="scoregrid-wrap"><table class="scoregrid stab"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="hint">' + (v.teams ? T('A squadre si sommano i punti dei tre giocatori. La partita finisce alla fine del round in cui qualcuno arriva a 10 punti, oppure dopo il nono conflitto. A parità contano le risorse della squadra messe insieme.') : T('Si vince a 10 punti: la partita finisce alla fine del round in cui qualcuno li raggiunge, oppure quando finiscono i conflitti. A parità contano spezia, poi oro, poi acqua, poi truppe nella guarnigione.')) + '</p>' +
      '<h3>' + T('Cronaca') + '</h3><ul class="chron">' + (log || '<li>' + T('Ancora niente da raccontare.') + '</li>') + '</ul>';
  }
  function renderMarket() {
    var v = S.view; if (!v || !v.row) return;
    $('#marketBody').innerHTML = '<p class="hint">' + T('Le carte si comprano con la persuasione nel turno di rivelazione. Tocca una carta per leggerla.') + '</p>' + marketHTML(v);
    A.paintArts($('#marketBody'));
  }
  function renderPlayer(i) {
    var v = S.view, p = v.players[i], L = E.LEAD[p.leader], obj = E.OBJ(p.obj);
    $('#plTitle').textContent = pname(i);
    var won = p.won.map(function (id) { return '<span class="wonc' + (p.flipped.indexOf(id) >= 0 ? ' flip' : '') + '">' + (E.CONF[id].icon ? A.ic(E.CONF[id].icon, '', 'tiny') : '') + esc(T(E.CONF[id].name)) + '</span>'; }).join('') || '<span class="hint">' + T('nessuno') + '</span>';
    var h = (v.teams ? '<p class="teamtag t-' + v.team[i] + '">' + esc(roleText(v, i)) + '</p>' : '') + '<div class="leadercard">' + leaderInfo(p.leader) + '</div>' +
      (p.cmd ? '<p class="hint">' + T('Il comandante non ha truppe né cubi sul tabellone: truppe, forza e influenza vanno all\'alleato che attiva. Ha la sua plancia personale e non vince premi dei conflitti.') + '</p>' : '') +
      '<p class="pres">' + resHTML(p) + '<span class="sep"></span>' + A.ic('vp', p.vp) + A.ic('intrigue', p.intrN) + '</p>' +
      (obj ? '<p>' + T('Obiettivo') + ': ' + A.ic(obj.icon, '', 'bicon') + (p.objFlipped ? ' <em>' + T('già in coppia') + '</em>' : '') + '</p>' : '') +
      '<p>' + T('Conflitti vinti') + ': ' + won + '</p>' +
      '<p>' + T('Mazzo: {d} carte, scarti: {s}, in mano: {h}', { d: p.deckN, s: p.discardN, h: p.handN }) + '</p>' +
      (p.contracts && p.contracts.length ? '<h4>' + T('Contratti da completare') + '</h4><div class="opts">' + p.contracts.map(function (c) { return '<div class="opt static">' + contractHTML(c) + '</div>'; }).join('') + '</div>' : '') +
      (p.played.length ? '<h4>' + T('Carte giocate con gli agenti in questo round') + '</h4><div class="minicards">' + p.played.map(function (id) { return A.cardHTML(id, { cls: 'sm' }); }).join('') + '</div>' : '') +
      (p.revealed.length ? '<h4>' + T('Carte rivelate') + '</h4><div class="minicards">' + p.revealed.map(function (id) { return A.cardHTML(id, { cls: 'sm' }); }).join('') + '</div>' : '');
    $('#playerBody').innerHTML = h; A.paintArts($('#playerBody'));
  }
  function showCard(id) {
    var c = E.CARD[id]; if (!c) return;
    var txt = '';
    if (c.icons.length) txt += '<p><b>' + T('Icone di agente') + ':</b> ' + c.icons.map(function (k) { return T(A.ICONNAME[k]); }).join(', ') + '</p>';
    if (c.agent) txt += '<p><b>' + T('Con l\'agente') + ':</b> ' + esc(A.fxText(c.agent)) + '</p>';
    if (c.reveal) txt += '<p><b>' + T('Rivelata') + ':</b> ' + esc(A.fxText(c.reveal)) + '</p>';
    if (c.acquire) txt += '<p><b>' + T('Quando la compri') + ':</b> ' + esc(A.fxText(c.acquire)) + '</p>';
    if (c.fac) txt += '<p class="hint">' + T('Carta della fazione: {f}', { f: T(D.FAC[c.fac].name) }) + '</p>';
    $('#cardBody').innerHTML = '<div class="bigcard">' + A.cardHTML(id, { cls: 'big' }) + '</div><div class="cardtext">' + txt + '</div>';
    A.paintArts($('#cardBody'));
    openOverlay('#ovCard');
  }
  function showIntrigues() {
    var v = S.view, mine = v.waiting === v.me && (!v.ask || v.ask.type === 'buy') && v.phase === 'turns';
    $('#cdTitle').textContent = T('I tuoi intrighi');
    $('#cardBody').innerHTML = '<h2>' + T('I tuoi intrighi') + '</h2><p class="hint">' + T('Trama: si gioca nel tuo turno. Combattimento: prima della battaglia. Fine partita: si usano da soli alla fine.') + '</p><div class="minicards">' +
      v.intr.map(function (id, i) { var c = E.INTR[id], can = mine && c.t === 'plot'; return '<div class="mk">' + A.intrHTML(id) + '<small>' + esc(A.fxText(c.eff)) + '</small>' + (can ? '<button class="btn gold small" data-a="playIntr" data-i="' + i + '">' + T('Gioca') + '</button>' : '') + '</div>'; }).join('') + '</div>';
    openOverlay('#ovCard');
  }
  function showDeck() {
    var v = S.view, cnt = function (list) { var m = {}; list.forEach(function (id) { m[id] = (m[id] || 0) + 1; }); return m; };
    var block = function (title, list) { var m = cnt(list), ids = Object.keys(m); return '<h4>' + title + ' (' + list.length + ')</h4>' + (ids.length ? '<div class="minicards">' + ids.map(function (id) { return '<div class="mkwrap">' + A.cardHTML(id, { cls: 'sm', attrs: ' data-a="cardInfo" data-id="' + id + '" role="button"' }) + (m[id] > 1 ? '<small>×' + m[id] + '</small>' : '') + '</div>'; }).join('') + '</div>' : '<p class="hint">' + T('vuoto') + '</p>'); };
    $('#cardBody').innerHTML = '<h2>' + T('Il tuo mazzo') + '</h2>' + block(T('Da pescare (in ordine casuale)'), v.myDeck || []) + block(T('Scarti'), v.myDiscard || []);
    A.paintArts($('#cardBody'));
    openOverlay('#ovCard');
  }

  /* ------------ Eventi: cronaca, avvisi, risultato del combattimento ------------ */
  function evName(i) { var p = S.view.players[i]; return p ? p.name : '?'; }
  function evText(v, e) {
    var who = e.by !== undefined ? evName(e.by) : '';
    switch (e.kind) {
      case 'agent': return e.act !== undefined && e.act !== null ? T('{n} manda un agente in {s} con «{c}» e attiva {a}.', { n: who, s: T(E.SP[e.space].name), c: T(E.CARD[e.card].name), a: evName(e.act) }) : T('{n} manda un agente in {s} con «{c}».', { n: who, s: T(E.SP[e.space].name), c: T(E.CARD[e.card].name) });
      case 'teamReward': return T('{n} fa guadagnare un premio a tutta la squadra.', { n: who });
      case 'trade': return T('{n} dà {k} {r} a {m}.', { n: who, k: e.n, r: T(e.res === 'intr' ? 'intrighi' : e.res), m: evName(e.to) });
      case 'reinforce': return T('{n} manda {k} truppe di rinforzo a {m}.', { n: who, k: e.n, m: evName(e.to) });
      case 'throne': return T('{n} sposta «{c}» nella Fila del trono.', { n: who, c: T(E.CARD[e.card].name) });
      case 'infiltrate': return T('{n} si infiltra con una spia in {s}.', { n: who, s: T(E.SP[e.space].name) });
      case 'reveal': return T('{n} rivela la mano.', { n: who });
      case 'buy': return T('{n} compra «{c}».', { n: who, c: T(E.CARD[e.card].name) });
      case 'alliance': return T('{n} stringe un\'alleanza con {f}!', { n: who, f: T(D.FAC[e.f].name) });
      case 'worm': return T('{n} evoca {k} verme delle sabbie!', { n: who, k: e.n });
      case 'wall': return T('{n} abbatte il Bastione: ora i vermi possono entrare ovunque.', { n: who });
      case 'council': return T('{n} prende un seggio nell\'Alto Consiglio.', { n: who });
      case 'sword': return T('{n} assume il Maestro d\'armi: ha un terzo agente.', { n: who });
      case 'pair': return T('{n} forma una coppia di icone di battaglia: +1 punto.', { n: who });
      case 'contract': return T('{n} completa un contratto.', { n: who });
      case 'intrigue': return T('{n} gioca l\'intrigo «{c}».', { n: who, c: T(E.INTR[e.card].name) });
      case 'kill': return T('{n} fa perdere una truppa a {m}.', { n: who, m: evName(e.to) });
      case 'deploy': return T('{n} schiera {k} truppe nel conflitto.', { n: who, k: e.n });
      case 'round': return T('Nuovo round: {c}.', { c: T(E.CONF[e.conflict].name) });
      case 'spy': return T('{n} piazza una spia.', { n: who });
      case 'intel': return T('{n} richiama una spia per raccogliere informazioni.', { n: who });
      case 'trash': return T('{n} elimina «{c}».', { n: who, c: T(E.CARD[e.card].name) });
      case 'inf': return e.d > 0 ? T('{n}: +{k} influenza con {f}.', { n: who, k: e.d, f: T(D.FAC[e.f].short) }) : '';
      case 'vp': return T('{n}: +{k} punti vittoria.', { n: who, k: e.n });
      case 'takeContract': return T('{n} prende un contratto.', { n: who });
      case 'combatResult': return e.winner >= 0 ? T('{c}: vince {n}.', { c: T(E.CONF[e.conflict].name), n: evName(e.winner) }) : T('{c}: nessun vincitore.', { c: T(E.CONF[e.conflict].name) });
      case 'gameOver': return T('Partita finita.');
    }
    return '';
  }
  var LOUD = { teamReward: 1, trade: 1, throne: 1, alliance: 1, worm: 1, wall: 1, council: 1, sword: 1, pair: 1, intrigue: 1, kill: 1, round: 1 };
  function runEvents(v, fresh) {
    var evs = (v.events || []).filter(function (e) { return e.id > S.seenEv; });
    if (!evs.length) return;
    S.seenEv = evs[evs.length - 1].id;
    evs.forEach(function (e) {
      var t = evText(v, e);
      if (t) { S.log.push(esc(t)); if (S.log.length > 80) S.log.shift(); }
      if (fresh) return;
      if (e.kind === 'combatResult') { showCombat(v, e); return; }
      if (e.kind === 'agent' && e.by !== v.me) { flashSpace(e.space, hueOf(e.by)); sfx('card'); }
      if (e.kind === 'buy') sfx('ui');
      if (e.kind === 'worm') sfx('score');
      if (e.kind === 'alliance' || e.kind === 'pair') sfx(e.by === v.me ? 'good' : 'score');
      if (t && (LOUD[e.kind] || (e.by !== v.me && (e.kind === 'agent' || e.kind === 'reveal' || e.kind === 'buy')))) toast(t);
    });
  }
  function flashSpace(sid, col) {
    var el = $('.space[data-s="' + sid + '"]'); if (!el) return;
    el.style.setProperty('--flash', col); el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
  }
  function showCombat(v, e) {
    var c = E.CONF[e.conflict], b = $('#banner'), rk = ['1°', '2°', '3°'];
    var list = e.rewards.map(function (r) { return '<li style="--c:' + hueOf(r[0]) + '"><b>' + rk[r[1]] + '</b> ' + esc(pname(r[0])) + ' <small>(' + T('forza {n}', { n: e.str[r[0]] }) + ')</small> ' + A.fx(c.r[r[1]]) + '</li>'; }).join('');
    b.innerHTML = '<h3>' + esc(T(c.name)) + '</h3>' + (e.winner >= 0 ? '<p>' + (e.winner === v.me ? T('Hai vinto tu!') : T('Vince {n}!', { n: esc(evName(e.winner)) })) + '</p>' : list ? '<p>' + T('Pareggio al primo posto: nessuno vince il conflitto.') + '</p>' : '<p>' + T('Nessuno ha combattuto.') + '</p>') + (list ? '<ol>' + list + '</ol>' : '');
    b.hidden = false; b.classList.remove('in'); void b.offsetWidth; b.classList.add('in');
    sfx(e.winner === v.me ? 'win' : 'score');
    clearTimeout(S.bannerT); S.bannerT = setTimeout(function () { b.hidden = true; }, 4200);
  }
  function yourTurn() { sfx('turn'); SND.vibrate(90); if (document.hidden) flashTitle(); }
  var baseTitle = document.title, titleT = null;
  function flashTitle() { clearInterval(titleT); var on = false; titleT = setInterval(function () { on = !on; document.title = on ? T('Tocca a te!') : baseTitle; if (!document.hidden) { clearInterval(titleT); document.title = baseTitle; } }, 900); }

  /* ------------ Fine partita e statistiche ------------ */
  function renderEnd(v) {
    if (!S.view || S.view.phase !== 'gameOver') return;
    var w = v.winners || [], mi = v.me, order = v.rank || v.players.map(function (p, i) { return i; });
    if (v.teams) {
      var wt = w.length === 3 ? v.team[w[0]] : null;
      $('#endTitle').textContent = !wt ? T('Le due squadre sono pari!') : wt === v.team[mi] ? T('Ha vinto la tua squadra!') : T('Ha vinto la {t}', { t: T(TEAMNAME[wt]) });
    } else
    $('#endTitle').textContent = w.indexOf(mi) >= 0 ? (w.length > 1 ? T('Pari al primo posto!') : T('Hai vinto!')) : (w.length > 1 ? T('Pari tra {n}', { n: w.map(function (i) { return v.players[i].name; }).join(' e ') }) : T('Ha vinto {n}', { n: v.players[w[0]].name }));
    $('#podium').innerHTML = (v.teams ? teamBar(v) : '') + '<ol class="fpod">' + order.map(function (i, k) { var p = v.players[i]; return '<li style="--c:' + p.hue + '" class="' + (k === 0 ? 'first' : '') + '">' + imgTag(p) + '<span>' + esc(pname(i)) + '</span><b>' + p.vp + '</b></li>'; }).join('') + '</ol>';
    var head = '<tr><th></th><th>' + A.ic('vp') + '</th><th title="' + T('Conflitti vinti') + '">' + A.ic('combat') + '</th><th title="' + T('Alleanze') + '">' + A.ic('star') + '</th><th title="' + T('Carte comprate') + '">' + A.ic('card') + '</th><th>' + A.ic('spezia') + '</th><th>' + A.ic('oro') + '</th><th>' + A.ic('acqua') + '</th></tr>';
    $('#endTable').innerHTML = '<table class="scoregrid stab"><thead>' + head + '</thead><tbody>' + order.map(function (i) {
      var p = v.players[i], al = (v.facs || D.FACTIONS).filter(function (f) { return v.alliance[f] === i; }).length;
      return '<tr style="--c:' + p.hue + '"' + (i === mi ? ' class="cur"' : '') + '><th><span class="dot"></span>' + imgTag(p) + '<span class="nm">' + esc(pname(i)) + '</span></th><td><b>' + p.vp + '</b></td><td>' + p.won.length + '</td><td>' + al + '</td><td>' + (p.st ? p.st.bought : 0) + '</td><td>' + p.spezia + '</td><td>' + p.oro + '</td><td>' + p.acqua + '</td></tr>';
    }).join('') + '</tbody></table>';
    var place = order.indexOf(mi) + 1;
    $('#endStat').textContent = v.teams ? T('Punti della squadra dell\'Imperatore: {a}. Punti della squadra del Profeta: {b}. La partita è salvata nelle statistiche del profilo.', { a: v.teamScore.imp, b: v.teamScore.pro }) : T('Sei arrivato {n}° su {m}. La partita è salvata nelle statistiche del profilo.', { n: place, m: v.players.length });
    $('#rematchBtn').hidden = !v.amHost || !!S.hostGone;
    $('#ovEnd').hidden = false;
    sfx(w.indexOf(mi) >= 0 ? 'win' : 'end');
  }
  function recordStats(v) {
    if (S.recorded[v.gameId]) return; S.recorded[v.gameId] = 1;
    var mi = v.me, others = v.players.filter(function (p, i) { return i !== mi; }), bots = others.filter(function (p) { return p.bot; }).length;
    var kind = bots === others.length ? 'bots' : bots ? 'mixed' : 'humans', P = v.players[mi];
    var place = v.teams ? ((v.winners || []).indexOf(mi) >= 0 ? 1 : 2) : (v.rank || []).indexOf(mi) + 1 || 1;
    PR.recordFor('sabbie', v.gameId, kind, { score: P.vp, place: place, extra: { conflicts: P.won.length, alliances: (v.facs || D.FACTIONS).filter(function (f) { return v.alliance[f] === mi; }).length, cards: P.st ? P.st.bought : 0, spice: P.spezia } }, v.players.length);
    renderProfileChip();
  }
  /* ------------ Chat e reazioni ------------ */
  function lordEl(p) { return $$('#lords .lord')[p]; }
  function showEmote(p, e) {
    if (!S.view) return;
    var el = document.createElement('div'), anchor = lordEl(p), r = anchor ? anchor.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    el.className = 'emote'; el.textContent = e;
    $('#bubbles').appendChild(el);
    var x = r.left + r.width / 2 - 18, y = r.top + r.height;
    el.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) scale(.5)', opacity: 0 }, { transform: 'translate(' + x + 'px,' + (y + 20) + 'px) scale(1.25)', opacity: 1, offset: 0.2 }, { transform: 'translate(' + x + 'px,' + (y + 60) + 'px) scale(1)', opacity: 0 }], { duration: 1900, easing: 'ease-out' }).onfinish = function () { el.remove(); };
  }
  function addChat(p, text) {
    var v = S.view; if (!v) return;
    S.chat.push({ p: p, text: text }); if (S.chat.length > 60) S.chat.shift();
    renderChat();
    if ($('#ovChat').hidden) {
      S.unread++; renderChatPip();
      var b = document.createElement('div'); b.className = 'bubble';
      b.innerHTML = '<b>' + esc(v.players[p].name) + ':</b> ' + esc(text);
      $('#bubbles').appendChild(b); setTimeout(function () { b.remove(); }, 4200);
    }
  }
  function renderChat() { var v = S.view; if (!v) return; var log = $('#chatLog'); log.innerHTML = S.chat.map(function (m) { return '<div><b>' + esc(v.players[m.p] ? v.players[m.p].name : '') + ':</b> ' + esc(m.text) + '</div>'; }).join(''); log.scrollTop = log.scrollHeight; }
  function renderChatPip() { var b = $('#icChat'), p = b.querySelector('.pip'); if (S.unread && !p) { p = document.createElement('i'); p.className = 'pip'; b.appendChild(p); } if (!S.unread && p) p.remove(); }
  function toast(t, bad) { var box = $('#toasts'); while (box.children.length >= 3) box.firstChild.remove(); var d = document.createElement('div'); d.className = 'toast' + (bad ? ' bad' : ''); d.textContent = t; box.appendChild(d); setTimeout(function () { d.remove(); }, bad ? 3400 : 3000); }

  /* ------------ Regolamento e ricerca ------------ */
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function hiRegex(terms) { var map = { a: '[aàá]', e: '[eèé]', i: '[iìí]', o: '[oòó]', u: '[uùú]' }; return new RegExp('(' + terms.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[aeiou]/g, function (c) { return map[c]; }); }).join('|') + ')', 'gi'); }
  function renderRules(q) {
    var terms = norm(q || '').split(/\s+/).filter(function (t) { return t.length > 1; }), re = terms.length ? hiRegex(terms) : null;
    var hi = function (s) { var e = esc(s); return re ? e.replace(re, '<mark>$1</mark>') : e; }, html = '', found = 0;
    ((window.SABBIE_RULES_I18N && window.SABBIE_RULES_I18N[I18N.lang]) || window.SABBIE_RULES).forEach(function (sec) {
      var items = sec.items.filter(function (it) { if (!terms.length) return true; var hay = norm(sec.sec + ' ' + it.t + ' ' + it.a + ' ' + it.k); return terms.every(function (t) { return hay.indexOf(t) >= 0; }); });
      if (!items.length) return;
      found += items.length;
      html += '<section class="rulesec"><h3>' + esc(sec.sec) + '</h3>' + items.map(function (it) {
        var extra = it.cards ? '<div class="rulecards">' + it.cards.map(function (id) { return A.cardHTML(id, { cls: 'sm' }); }).join('') + '</div>' : it.icons ? '<div class="ruleicons">' + it.icons.split(' ').map(function (n) { return A.ic(n); }).join('') + '</div>' : '';
        return '<div class="ruleitem"><b>' + hi(it.t) + '</b>' + hi(it.a) + extra + '</div>';
      }).join('') + '</section>';
    });
    $('#ruleList').innerHTML = found ? html : '<p class="empty">' + T('Nessuna regola trovata per questa ricerca. Prova con una parola sola, come «spia» o «verme».') + '</p>';
    A.paintArts($('#ruleList'));
  }
  function renderQuick() {
    $('#ruleQuick').innerHTML = ['Agente', 'Rivelazione', 'Persuasione', 'Spia', 'Verme', 'Bastione', 'Conflitto', 'Influenza', 'Alleanza', 'Consiglio', 'Intrigo', 'Contratto', 'Leader', 'Fine'].map(function (k) { var q = esc(T(k)); return '<button data-a="quickRule" data-q="' + q + '">' + q + '</button>'; }).join('');
  }
  function renderLangPick() {
    $$('[data-langpick]').forEach(function (box) {
      box.innerHTML = I18N.LANGS.map(function (l) { return '<button type="button" data-a="lang" data-l="' + l + '" lang="' + l + '" title="' + I18N.NAMES[l] + '" aria-pressed="' + (l === I18N.lang) + '" class="' + (l === I18N.lang ? 'sel' : '') + '">' + l.toUpperCase() + '<small>' + I18N.NAMES[l] + '</small></button>'; }).join('');
    });
  }
  window.addEventListener('langchange', function () {
    renderLangPick(); renderQuick(); renderProfileChip(); renderResumeBox();
    if (!$('#ovRules').hidden) renderRules($('#ruleSearch').value);
    var v = S.view;
    if (v) { if (v.phase === 'lobby') renderLobby(v); else { S.askSig = ''; renderGame(v, v, false); } renderVoice(); renderVoiceIcon(); renderChat(); }
  });

  /* ------------ Chat vocale ------------ */
  function renderVoiceIcon() {
    var b = $('#icVoice'); if (!S.view) return;
    var on = S.voice && S.voice.on;
    b.hidden = S.view.solo;
    b.innerHTML = on && S.voice.muted ? ICON.micoff : ICON.mic;
    b.classList.toggle('on', !!on && !S.voice.muted); b.classList.toggle('off', !!on && S.voice.muted);
  }
  function renderVoice() {
    var box = $('#voiceBody'), v = S.view;
    if ($('#ovVoice').hidden || !v) return;
    var vc = S.voice, on = vc && vc.on, me = v.players[v.me], html = '';
    if (S.voiceAskTakeover) html += '<div class="note">' + esc(S.voiceAskTakeover) + T(' è già in voce per il luogo ') + me.place + T('. Vuoi prendere il suo posto?<div class="row"><button class="btn ink small" data-a="voiceTake">Prendi il suo posto</button><button class="btn ghost small" data-a="voiceCancel">Annulla</button></div></div>');
    if (!on) html += T('<p>Entra solo con il dispositivo che deve parlare e ascoltare per il vostro gruppo.</p><button class="btn gold big" data-a="voiceJoin">Entra nella chat vocale</button>');
    else {
      html += '<p>' + (vc.listen ? T('Sei in solo ascolto: il microfono non è disponibile.') : vc.muted ? T('Il microfono è spento: gli altri non ti sentono.') : T('Sei in voce: gli altri ti sentono.')) + '</p><div class="row">';
      if (!vc.listen) html += '<button class="btn ' + (vc.muted ? 'gold' : 'ink') + '" data-a="voiceMute">' + (vc.muted ? T('Riaccendi il microfono') : T('Spegni il microfono')) + '</button>';
      html += T('<button class="btn danger" data-a="voiceLeave">Esci dalla voce</button></div>');
    }
    html += T('<h3>Dove ti trovi?</h3><p class="hint">Chi è nello stesso posto sceglie la stessa lettera: un solo dispositivo per luogo può stare in voce, così l\'audio non si accavalla.</p><div class="placepick">') +
      N.PLACES.split('').map(function (l) { return '<button class="' + (me.place === l ? 'sel' : '') + '" data-a="place" data-l="' + l + '" aria-label="' + T('Luogo {l}', { l: l }) + '">' + l + '</button>'; }).join('') + '</div>';
    html += T('<h3>Al tavolo</h3><ul class="vlist">') + v.players.map(function (p, i) {
      if (p.bot) return '';
      var isMe = i === v.me, st;
      if (!p.connected) st = T('assente'); else if (!p.voice) st = T('non in voce'); else if (p.listen) st = T('in ascolto'); else if (p.muted) st = T('microfono spento'); else st = T('in voce');
      if (p.voice && !isMe && on && vc.peerState(p.peerId) === 'connecting') st = T('mi sto collegando…');
      if (p.voice && !isMe && on && vc.peerState(p.peerId) === 'relay') st = T('in voce, con la strada di riserva');
      var mute = p.voice && !isMe && on ? '<button class="btn ghost small" data-a="peerMute" data-p="' + esc(p.peerId) + '">' + (vc.volumes[p.peerId] ? T('Riattiva') : T('Silenzia')) + '</button>' : '';
      return '<li data-peer="' + esc(p.peerId || '') + '">' + imgTag(p) + '<span class="pn">' + esc(isMe ? T('Tu') : p.name) + T('<small>Luogo ') + p.place + ', ' + st + '</small></span>' + mute + '</li>';
    }).join('') + '</ul>';
    box.innerHTML = html;
    applySpeaking(S.speaking);
  }
  function applySpeaking(map) { S.speaking = map || {}; $$('[data-peer]').forEach(function (el) { var id = el.getAttribute('data-peer'); el.classList.toggle('speaking', !!(id && S.speaking[id])); }); }
  function stopVoiceLocal() { if (S.voice && S.voice.on) S.voice.stop(); else renderVoice(); }
  function voiceJoin(takeover) {
    var vc = S.voice, v = S.view;
    S.voiceAskTakeover = null;
    if (!vc || vc.on) return;
    var me = v.players[v.me];
    if (!takeover) { var other = v.players.filter(function (p, i) { return i !== v.me && p.voice && p.place === me.place; })[0]; if (other) { S.voiceAskTakeover = other.name; renderVoice(); return; } }
    var go = function () { vc.on = true; vc.startMeters(); send({ t: 'voice', on: true, muted: false, listen: vc.listen, takeover: !!takeover }); renderVoice(); renderVoiceIcon(); SND.duck(true); };
    vc.acquire().then(go).catch(function (err) {
      if (err && err.name === 'NoSecure') { toast(T('La voce funziona solo su un sito con indirizzo https.'), true); return; }
      vc.silentStream(); toast(T('Microfono non disponibile: entri in solo ascolto.'), true); go();
    });
  }
  setInterval(function () { if (S.voice && S.voice.on && S.view) S.voice.reconcile(S.view.players); }, 4000);

  /* ------------ Profilo ------------ */
  function renderProfileChip() {
    var p = PR.get();
    $('#pcAva').src = PR.avatarURL(p.av);
    $('#pcName').textContent = p.name || T('Il tuo profilo');
    $('#pcSub').textContent = LudoProfile.summary('sabbie');
    if (!$('#nameInput').value && p.name) $('#nameInput').value = p.name;
  }
  function profileChanged() {
    renderProfileChip();
    var p = PR.get();
    if (S.view) { S.avatars[(S.view.players[S.view.me] || {}).pid] = p.av; send({ t: 'profile', av: p.av, name: p.name }); }
  }
  function renderSettings() {
    var s = SND.settings();
    $('#setMusic').checked = s.music; $('#setMusicVol').value = s.musicVol; $('#setMusicVol').disabled = !s.music;
    $('#setSfx').checked = s.sfx; $('#setSfxVol').value = s.sfxVol; $('#setSfxVol').disabled = !s.sfx;
    $('#setFx').checked = s.fx; $('#setVib').checked = s.vibrate;
  }
  var wake = null;
  function requestWake() { if (!navigator.wakeLock || wake) return; navigator.wakeLock.request('screen').then(function (w) { wake = w; w.addEventListener('release', function () { wake = null; }); }).catch(function () {}); }
  function releaseWake() { if (wake) { wake.release().catch(function () {}); wake = null; } }

  /* ------------ Azioni ------------ */
  var TRANSIENT = ['#ovSheet', '#ovRules', '#ovVoice', '#ovChat', '#ovMenu', '#ovSettings', '#ovProfile', '#ovMarket', '#ovPlayer', '#ovCard', '#ovLeader'];
  function openOverlay(id) { TRANSIENT.forEach(function (s) { if (s !== id) $(s).hidden = true; }); $(id).hidden = false; }
  function closeTransient() { TRANSIENT.forEach(function (s) { $(s).hidden = true; }); S.playerShown = -1; }
  function publicBase() {
    var web = /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    return web ? location.origin + location.pathname : ((window.TAVOLO_URL || location.origin + '/') + 'sabbie.html');
  }
  function copyText(t, ok) { var done = function () { toast(ok); }, fail = function () { toast(t); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fail); else fail(); }
  function move(m) { send({ t: 'move', m: m }); }
  /* il valore di una risposta, dal testo del pulsante al tipo giusto per il motore */
  function ansVal(type, raw) {
    if (raw === '' || raw === undefined) return null;
    if (type === 'yesno' || type === 'pay') return raw === '1';
    if (/^\d+$/.test(raw)) return +raw;
    return raw;
  }
  function myTurnFree() { var v = S.view; return v && v.phase === 'turns' && v.waiting === v.me && !v.ask; }
  function showSpace(sid) {
    var v = S.view, s = E.SP[sid], occ = v.occ[sid] || [];
    var cost = s.cost === 'maestro' ? { oro: v.swordTaken ? 6 : 8 } : s.cost;
    var h = '<h2>' + A.emblem(s.icon, 'small') + ' ' + esc(T(s.name)) + '</h2>';
    h += '<p><b>' + T('Icona richiesta') + ':</b> ' + esc(T(A.ICONNAME[s.icon])) + '</p>';
    if (cost && Object.keys(cost).length) h += '<p><b>' + T('Costo') + ':</b> ' + esc(A.costText(cost)) + '</p>';
    if (s.costOpt) h += '<p><b>' + T('Costo') + ':</b> ' + T('gratis, oppure paghi {c} per avere anche: {x}', { c: A.costText(s.costOpt[1]), x: A.fxText(s.paidEff) }) + '</p>';
    if (s.req) h += '<p><b>' + T('Requisito') + ':</b> ' + T('almeno {n} di influenza con {f}', { n: s.req.inf[1], f: T(D.FAC[s.req.inf[0]].short) }) + '</p>';
    h += '<p><b>' + T('Effetto') + ':</b> ' + esc(A.fxText(s.eff)) + '</p>';
    if (s.fac) h += '<p>' + T('Ottieni anche +1 influenza con {f}.', { f: T(D.FAC[s.fac].short) }) + '</p>';
    if (s.combat) h += '<p>' + A.ic('combat', '', 'tiny') + T('Spazio di combattimento: puoi schierare nel conflitto le truppe reclutate qui e fino a 2 dalla guarnigione.') + '</p>';
    if (s.maker) h += '<p>' + A.ic('spezia', '', 'tiny') + T('Ogni round in cui nessuno ci va, qui si accumula 1 spezia in più per il prossimo.') + (v.maker[sid] ? ' ' + T('Adesso ci sono {n} spezia di bonus.', { n: v.maker[sid] }) : '') + '</p>';
    if (s.control) h += '<p>' + A.ic('crown', '', 'tiny') + T('Chi controlla questo luogo riceve 1 {r} ogni volta che un agente ci va.', { r: T(s.control) }) + (v.control[sid] >= 0 ? ' ' + T('Lo controlla: {n}.', { n: esc(pname(v.control[sid])) }) : '') + '</p>';
    if (E.D.SHIELDED.indexOf(sid) >= 0) h += '<p>' + A.ic('wall', '', 'tiny') + T('Finché il Bastione è in piedi, nei conflitti di questo luogo non si possono evocare vermi.') + '</p>';
    h += '<p><b>' + T('Agenti qui') + ':</b> ' + (occ.length ? occ.map(function (i) { return esc(pname(i)); }).join(', ') : T('nessuno')) + '</p>';
    if (S.selCard !== null) h += '<p class="hint">' + T('Con la carta scelta non puoi mandare un agente qui: guarda le icone in basso sulla carta.') + '</p>';
    $('#cardBody').innerHTML = h;
    openOverlay('#ovCard');
  }
  function askReveal() {
    var v = S.view, p = me();
    if (p.out < p.agents && v.legal && v.legal.length) {
      S.place = { reveal: true };
      $('#askTitle').textContent = T('Rivelare la mano adesso?');
      $('#askSub').hidden = false; $('#askSub').textContent = T('Hai ancora {n} agenti liberi. Se riveli ora non potrai più mandarli in questo round: tutte le carte rimaste in mano danno persuasione e forza.', { n: p.agents - p.out });
      $('#askBody').innerHTML = '<div class="minicards">' + v.hand.map(function (h) { return A.cardHTML(h[1], { cls: 'sm' }); }).join('') + '</div><div class="row"><button class="btn ghost" data-a="cancelPlace">' + T('Annulla') + '</button><button class="btn gold" data-a="revealNow">' + T('Sì, rivela') + '</button></div>';
      A.paintArts($('#askBody'));
      $('#ovAsk').classList.add('tall'); $('#ovAsk').hidden = false; S.askSig = '';
      return;
    }
    move({ t: 'reveal' });
  }
  var ACTIONS = {
    create: function () { createGame(false); },
    solo: function () { var n = $('#nameInput').value.trim() || PR.get().name || T('Viandante'); PR.save({ name: n }); renderProfileChip(); startSolo(n); },
    rules: function () { $('#ruleSearch').value = ''; renderRules(''); openOverlay('#ovRules'); },
    rulesSearch: function () { $('#ruleSearch').value = ''; renderRules(''); openOverlay('#ovRules'); $('#ruleSearch').focus(); },
    lang: function (b) { I18N.setLang(b.dataset.l); },
    quickRule: function (b) { $('#ruleSearch').value = b.dataset.q; renderRules(b.dataset.q); },
    botLevel: function (b) { var v = S.view, p = v && v.players[+b.dataset.i]; if (!p) return; var k = Math.max(0, Math.min(2, LEVELS.indexOf(p.level || 'normal') + (+b.dataset.d))); send({ t: 'botLevel', i: +b.dataset.i, v: LEVELS[k] }); },
    color: function () {
      var v = S.view, cs = window.SabbieCore.COLORS, mine = v.players[v.me].hue, used = v.players.map(function (p) { return p.hue; });
      for (var k = 1; k <= cs.length; k++) { var c = cs[(cs.indexOf(mine) + k) % cs.length]; if (used.indexOf(c) < 0) { send({ t: 'color', c: c }); return; } }
    },
    pickLeader: function (b) { S.leaderFor = +b.dataset.i; renderLeaderPick(S.leaderFor); openOverlay('#ovLeader'); },
    setLeader: function (b) {
      var i = +b.dataset.i, v = S.view, id = b.dataset.id || '';
      if (i === v.me) send({ t: 'leader', id: id }); else send({ t: 'botLeader', i: i, id: id });
      closeTransient();
    },
    pause: function () { send({ t: 'pause', v: true }); },
    resume: function () { send({ t: 'pause', v: false }); },
    close: closeTransient,
    copyCode: function () { copyText(S.view.code, T('Codice copiato.')); },
    copyLink: function () { copyText(publicBase() + '?p=' + S.view.code, T('Invito copiato.')); },
    order: function (b) { send({ t: 'order', i: +b.dataset.i, d: +b.dataset.d }); },
    kick: function (b) { send({ t: 'kick', i: +b.dataset.i }); },
    addBot: function () { send({ t: 'addBot' }); },
    start: function () { send({ t: 'start' }); },
    search: startSearch,
    searchNow: function () { if (S.search) S.search.startNow(); },
    searchGo: beginSearch,
    searchCancel: function () { if (S.search) S.search.cancel(); S.search = null; $('#ovSearch').hidden = true; },
    /* gioco */
    handCard: function (b) {
      var v = S.view, uid = +b.dataset.u, cid = b.dataset.card;
      var legal = myTurnFree() && (v.legal || []).some(function (x) { return x[0] === uid; });
      if (!legal) { showCard(cid); return; }
      if (S.selCard === uid) { showCard(cid); return; }
      S.selCard = uid; renderBoard(v); renderDock(v);
      var first = $('.space.go'); if (first && first.scrollIntoView) first.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    },
    space: function (b) {
      var v = S.view, sid = b.dataset.s;
      if (S.selCard !== null && myTurnFree() && b.classList.contains('go')) { openPlace(sid); return; }
      showSpace(sid);
    },
    confirmPlace: function () {
      if (!S.place || S.place.reveal) return;
      var intel = $('#placeIntel'); intel = !!(intel && intel.checked);
      var pl = S.place;
      S.place = null; S.selCard = null; S.askSig = ''; $('#ovAsk').hidden = true;
      var mv = { t: 'agent', card: pl.card, space: pl.space, intel: intel }; if (pl.ally !== undefined) mv.ally = pl.ally;
      move(mv);
    },
    placeAlly: function (b) { if (!S.place) return; S.place.ally = +b.dataset.v; $$('#askBody [data-a="placeAlly"]').forEach(function (x) { x.classList.toggle('gold', x === b); x.classList.toggle('ghost', x !== b); }); },
    tradeSet: function (b) { var st = S.trade; if (!st) return; var k = b.dataset.k, val = b.dataset.v; st[k] = k === 'res' ? val : +val; if (k === 'res') { st.n = st.res === 'intr' ? 0 : 1; st.idx = []; } S.askSig = ''; renderAsk(S.view); },
    tradeIntr: function (b) { var st = S.trade; if (!st) return; var i = +b.dataset.i, k = st.idx.indexOf(i); if (k >= 0) st.idx.splice(k, 1); else st.idx.push(i); S.askSig = ''; renderAsk(S.view); },
    tradeGo: function () { var st = S.trade, a = S.view && S.view.ask; if (!st || !a) return; var o = { res: st.res, n: st.n, idx: st.idx }; if (a.type === 'tradeGive') o.to = st.to; move({ t: 'answer', v: o }); S.trade = null; },
    cancelPlace: function () { S.place = null; $('#ovAsk').hidden = true; S.askSig = ''; if (S.view) renderAsk(S.view); },
    unselect: function () { S.selCard = null; renderBoard(S.view); renderDock(S.view); },
    reveal: askReveal,
    revealNow: function () { S.place = null; S.askSig = ''; $('#ovAsk').hidden = true; S.selCard = null; move({ t: 'reveal' }); },
    buy: function (b) { move({ t: 'buy', v: b.dataset.v }); },
    endReveal: function () { move({ t: 'endReveal' }); },
    ans: function (b) { var a = S.view && S.view.ask; if (!a) return; move({ t: 'answer', v: ansVal(a.type, b.dataset.v) }); },
    playIntr: function (b) { closeTransient(); move({ t: 'intrigue', i: +b.dataset.i }); },
    passCombat: function () { move({ t: 'pass' }); },
    openIntr: showIntrigues,
    openDeck: showDeck,
    cardInfo: function (b) { showCard(b.dataset.id); },
    showPlayer: function (b) { S.playerShown = +b.dataset.i; renderPlayer(S.playerShown); openOverlay('#ovPlayer'); S.playerShown = +b.dataset.i; },
    peekBoard: function () { S.peek = true; $('#ovAsk').hidden = true; $('#askBack').hidden = false; if (S.view) renderDock(S.view); },
    unpeek: function () { S.peek = false; $('#askBack').hidden = true; if (S.place) $('#ovAsk').hidden = false; else if (S.view) renderAsk(S.view); if (S.view) renderDock(S.view); },
    rematch: function () { send({ t: 'rematch' }); },
    viewBoard: function () { $('#ovEnd').hidden = true; },
    openSheet: function () { renderSheet(); openOverlay('#ovSheet'); },
    openMarket: function () { renderMarket(); openOverlay('#ovMarket'); },
    openVoice: function () { openOverlay('#ovVoice'); renderVoice(); },
    openChat: function () { S.unread = 0; renderChatPip(); renderChat(); openOverlay('#ovChat'); },
    openMenu: function () { $('#exitConfirm').hidden = true; $('#menuList').hidden = false; $('#menuInvite').hidden = !S.view || S.view.solo; openOverlay('#ovMenu'); $('#ovPause').hidden = true; },
    openSettings: function () { renderSettings(); openOverlay('#ovSettings'); },
    openProfile: function () { closeTransient(); LudoProfile.open(); },
    fullscreen: function () {
      var d = document;
      if (d.fullscreenElement) d.exitFullscreen();
      else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(function () { toast(T('Schermo intero non disponibile su questo dispositivo.')); });
      else toast(T('Schermo intero non disponibile su questo dispositivo.'));
      closeTransient();
    },
    askExit: function () {
      $('#menuList').hidden = true;
      $('#exitText').textContent = S.core && S.link ? T('Hai creato tu la partita: se esci, finisce per tutti.') : S.core ? T('La partita di prova terminerà.') : T('Potrai rientrare inserendo di nuovo il codice.');
      $('#exitConfirm').hidden = false;
    },
    exitNow: exitNow,
    claim: function (b) { joinGame(b.dataset.code, +b.dataset.i); },
    resumeHost: function () { var s = store.get('host'); if (s) resumeHost(s); },
    resumeClient: function () { var s = store.get('client'); if (s) { $('#nameInput').value = s.name || $('#nameInput').value; joinGame(s.code); } },
    forget: function () { store.del('host'); store.del('client'); renderResumeBox(); },
    voiceJoin: function () { voiceJoin(false); },
    voiceTake: function () { voiceJoin(true); },
    voiceCancel: function () { S.voiceAskTakeover = null; renderVoice(); },
    voiceLeave: function () { S.voice.stop(); send({ t: 'voice', on: false }); renderVoice(); SND.duck(false); },
    voiceMute: function () { S.voice.setMuted(!S.voice.muted); send({ t: 'voice', on: true, muted: S.voice.muted, listen: S.voice.listen, takeover: true }); },
    peerMute: function (b) { var id = b.dataset.p; S.voice.setPeerMuted(id, !S.voice.volumes[id]); renderVoice(); },
    place: function (b) { send({ t: 'place', place: b.dataset.l }); },
    unlockAudio: function () { if (S.voice) Object.keys(S.voice.calls).forEach(function (k) { var a = S.voice.calls[k].audio; if (a) a.play().catch(function () {}); }); $('#audioUnlock').hidden = true; },
    emote: function (b) { send({ t: 'emote', e: b.dataset.e }); closeTransient(); }
  };
  var unlocked = false;
  document.addEventListener('pointerdown', function () { if (!unlocked) { unlocked = true; SND.unlock(); } }, true);
  document.addEventListener('keydown', function () { if (!unlocked) { unlocked = true; SND.unlock(); } }, true);
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]');
    if (b && ACTIONS[b.dataset.a] && !b.disabled) { sfx('ui'); ACTIONS[b.dataset.a](b, e); return; }
    if (e.target.classList && e.target.classList.contains('overlay') && TRANSIENT.indexOf('#' + e.target.id) >= 0) closeTransient();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (S.place) ACTIONS.cancelPlace(); else if (S.selCard !== null && TRANSIENT.every(function (s) { return $(s).hidden; })) ACTIONS.unselect(); else closeTransient(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[role="button"][data-a]')) { e.preventDefault(); e.target.click(); }
  });
  $('#joinForm').addEventListener('submit', function (e) { e.preventDefault(); joinGame($('#codeInput').value); });
  $('#chatForm').addEventListener('submit', function (e) { e.preventDefault(); var i = $('#chatInput'), t = i.value.trim(); if (t) { send({ t: 'chat', text: t }); i.value = ''; } });
  $('#ruleSearch').addEventListener('input', function (e) { renderRules(e.target.value); });
  $('#optContracts').addEventListener('change', function (e) { send({ t: 'opt', k: 'contracts', v: e.target.checked }); });
  $('#optTeams').addEventListener('change', function (e) { send({ t: 'opt', k: 'teams', v: e.target.checked }); });
  $('#optTurn').addEventListener('change', function (e) { send({ t: 'opt', k: 'turnSeconds', v: +e.target.value }); });
  $('#codeInput').addEventListener('input', function (e) { e.target.value = e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, ''); });
  $('#nameInput').addEventListener('change', function (e) { var n = e.target.value.trim(); if (n) { PR.save({ name: n }); renderProfileChip(); } });
  [['#setMusic', 'music'], ['#setSfx', 'sfx'], ['#setFx', 'fx'], ['#setVib', 'vibrate']].forEach(function (x) { $(x[0]).addEventListener('change', function (e) { SND.set(x[1], e.target.checked); renderSettings(); }); });
  [['#setMusicVol', 'musicVol'], ['#setSfxVol', 'sfxVol']].forEach(function (x) { $(x[0]).addEventListener('input', function (e) { SND.set(x[1], +e.target.value); }); });
  $('#setSfxVol').addEventListener('change', function () { sfx('card'); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (S.core && S.view && S.view.canPause && !S.view.paused) send({ t: 'pause', v: true }); return; }
    if (S.link && S.link.checkNow) S.link.checkNow();
    if (S.view && S.view.phase !== 'lobby') requestWake();
  });
  window.addEventListener('beforeunload', function (e) { if (S.core && S.link && S.view && S.view.phase !== 'gameOver' && S.view.phase !== 'lobby') { e.preventDefault(); e.returnValue = ''; } });

  /* ------------ Avvio ------------ */
  function tear(el) {
    var p = [], n = 30, r = function () { return (Math.random() * 6).toFixed(1); }, i;
    for (i = 0; i <= n; i++) p.push((i / n * 100).toFixed(1) + '% ' + r() + 'px');
    for (i = 1; i < n; i++) p.push('calc(100% - ' + r() + 'px) ' + (i / n * 100).toFixed(1) + '%');
    for (i = n; i >= 0; i--) p.push((i / n * 100).toFixed(1) + '% calc(100% - ' + r() + 'px)');
    for (i = n - 1; i > 0; i--) p.push(r() + 'px ' + (i / n * 100).toFixed(1) + '%');
    el.style.clipPath = 'polygon(' + p.join(',') + ')';
  }
  function renderResumeBox() {
    var box = $('#resumeBox'), h = store.get('host'), c = store.get('client'), fresh = function (t) { return t && Date.now() - t < 12 * 3600 * 1000; }, html = '';
    if (!PREVIEW && h && fresh(h.savedAt) && h.g) html = T('Hai una partita in corso (codice ') + esc(h.code) + T(').<div class="row"><button class="btn ink small" data-a="resumeHost">Riprendi la partita</button><button class="btn ghost small" data-a="forget">Dimentica</button></div>');
    else if (!PREVIEW && c && fresh(c.at)) html = T('Eri nella partita ') + esc(c.code) + '.<div class="row"><button class="btn ink small" data-a="resumeClient">' + T('Rientra') + '</button><button class="btn ghost small" data-a="forget">' + T('Dimentica') + '</button></div>';
    box.innerHTML = html; box.hidden = !html;
  }
  /* nella pagina iniziale: un ventaglio di carte sopra le dune */
  function renderHero() {
    var ids = ['i-cavalcavermi', 'i-madre', 's-sigillo', 'i-pilota', 'i-trono'];
    $('#homeHero').innerHTML = '<div class="sfan">' + ids.map(function (id, i) { return A.cardHTML(id, { cls: 'sm', attrs: ' style="--k:' + (i - 2) + '"' }); }).join('') + '</div>';
    A.paintArts($('#homeHero'));
    $('#expImg').innerHTML = A.ic('contract');
  }
  function boot() {
    $$('.torn').forEach(tear);
    $('#icChat').innerHTML = ICON.chat; $('#icSheet').innerHTML = ICON.sheet; $('#icRules').innerHTML = ICON.book; $('#icMenu').innerHTML = ICON.menu;
    $('#icPause').innerHTML = ICON.pause; $('#icVoice').innerHTML = ICON.mic; $('#icMarket').innerHTML = ICON.market;
    renderHero();
    I18N.applyStatic(); renderLangPick(); renderQuick();
    $('#emotes').innerHTML = ['😂', '😱', '🔥', '👏', '🪱', '🏜️', '😈', '🙏'].map(function (e) { return '<button data-a="emote" data-e="' + e + '" aria-label="' + T('Reazione {e}', { e: e }) + '">' + e + '</button>'; }).join('');
    if (PREVIEW) { $('#previewNote').hidden = false; $('#createBtn').hidden = true; $('#joinForm').hidden = true; $('#orLine').hidden = true; $('#searchBtn').hidden = true; }
    renderProfileChip();
    var m = /[?&]p=([0-9A-Za-z]{5})/.exec(location.search);
    if (m) $('#codeInput').value = m[1].toUpperCase();
    renderResumeBox();
    if (window.Hub) window.Hub.init('sabbie');
    LudoProfile.init({ game: 'sabbie', onChange: profileChanged });
    if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname !== 'localhost' && !window.Capacitor && !PREVIEW) navigator.serviceWorker.register('sw.js').catch(function () {});
  }
  boot();
})();
