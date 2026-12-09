/* Duello dei Prodigi: interfaccia. Stessa struttura degli altri giochi della Ludoteca (home, sala, partita, finestre);
   al centro la piramide di carte con il conflitto e i gettoni dei progressi, sopra e sotto le due città. */
(function () {
  'use strict';
  var E = window.Duello, A = window.DuelloArt, D = E.D, N = window.Net, PR = window.Profile, SND = window.Sound;
  var PREVIEW = !!window.__PREVIEW__;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = A.esc;
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem('duello_' + k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('duello_' + k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem('duello_' + k); } catch (e) {} }
  };
  try { localStorage.setItem('tavolo_lastgame', 'duello'); } catch (e) {}
  var ICON = {
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    micoff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 9v2a3 3 0 0 0 5 2.2M15 10V6a3 3 0 0 0-5.7-1.3M5 11a7 7 0 0 0 11.5 5.3M19 11a7 7 0 0 1-.6 2.8M12 18v3M3 3l18 18"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/></svg>',
    sheet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h14v18H5zM5 9h14M5 15h14M12 3v18"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5ZM12 6v14"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    discard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="6" width="10" height="14" rx="1.5" transform="rotate(-10 9 13)"/><rect x="10" y="4" width="10" height="14" rx="1.5" transform="rotate(8 15 11)"/></svg>',
    castle: '<svg viewBox="0 0 24 24"><path fill="#fff8e8" d="M4 21V10h2V7h2v3h2V5h4v5h2V7h2v3h2v11h-6v-5h-4v5z"/></svg>',
    pawn: '<svg viewBox="0 0 20 30"><path d="M10 1l3 5h-6z" fill="#e6b84a" stroke="#3a1804" stroke-width=".8"/><ellipse cx="10" cy="26" rx="8.5" ry="3.2" fill="#7a1a10" stroke="#2a0804" stroke-width="1"/><path d="M4 26c1-6 2-10 3-14h6c1 4 2 8 3 14z" fill="#c8372b" stroke="#2a0804" stroke-width="1"/><circle cx="10" cy="9" r="4.4" fill="#e8504a" stroke="#2a0804" stroke-width="1"/></svg>'
  };
  var LEVELS = ['easy', 'normal', 'hard'], LEVEL_NAMES = { easy: 'Facile', normal: 'Medio', hard: 'Difficile' };
  var AGE = ['', 'I', 'II', 'III'];
  var CATS = [['blue', 'Edifici civili'], ['green', 'Edifici scientifici'], ['yellow', 'Commercio'], ['guild', 'Gilde'], ['wonder', 'Prodigi'], ['token', 'Progressi'], ['military', 'Conflitto'], ['coins', 'Monete (1 punto ogni 3)']];

  var S = {
    view: null, token: null, code: null, core: null, link: null, voice: null, name: '',
    chat: [], unread: 0, avatars: {}, timerAt: 0, timeLeft: null, timeTotal: 0, tickSec: null, speaking: {}, voiceAskTakeover: null,
    seenEv: 0, recorded: {}, askSig: '', pyr: null, slotShown: -1, peek: false, tallyT: null, endShown: false
  };
  if (window.__TEST__) window.__S = S;
  function sfx(n, d) { SND.sfx(n, d); }

  /* ------------ Avatar ------------ */
  function avOf(p) {
    if (!p) return PR.avatarURL('p:duello-architetta');
    var av = S.avatars[p.pid];
    if (!av && S.view && p === S.view.players[S.view.me]) av = PR.get().av;
    return PR.avatarURL(av || 'p:duello-architetta');
  }
  function imgTag(p, cls) { return '<img class="' + (cls || '') + '" src="' + esc(avOf(p)) + '" alt="" draggable="false" decoding="async">'; }

  /* ------------ Comunicazione ------------ */
  function send(m) { if (S.core) S.core.onMessage(S.token, m); else if (S.link) S.link.send(m); }
  function hostOut(token, m) { if (token === S.token) onMsg(m); else if (S.link) S.link.send(token, m); }
  function onMsg(m) {
    switch (m.t) {
      case 'state': return applyView(m);
      case 'avatars': S.avatars = m.map || {}; if (S.view) { if (S.view.phase === 'lobby') renderLobby(S.view); else renderCities(S.view); renderVoice(); } return;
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
      roomKey: function () { return S.code && S.code !== 'SOLO' ? 'duello-' + S.code : null; },
      onSpeaking: applySpeaking,
      onChange: function () { renderVoice(); renderVoiceIcon(); SND.duck(!!(S.voice && S.voice.on)); },
      onBlocked: function () { $('#audioUnlock').hidden = false; }
    });
  }
  function hostCore(code, token, solo) {
    return new window.DuelloCore({ code: code, token: token, out: hostOut, solo: solo, persist: function (d) { if (d) store.set('host', d); else store.del('host'); } });
  }
  function createGame(forcedRetry, match) {
    var name = nameOrAsk();
    if (!name) return;
    if (PREVIEW) return startSolo(name);
    homeMsg('');
    busy(match ? T('Partita trovata') : T('Preparo il tavolo'), match ? T('Preparo il tavolo per l\'avversario trovato…') : T('Sto creando il codice della partita…'));
    var code = match ? match.code : N.makeCode(), token = N.makeToken();
    S.token = token; S.code = code; S.name = name;
    S.core = hostCore(code, token, false);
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
      if (humans < 2 && Date.now() < until) return;
      clearInterval(t);
      if (S.core.players.length < 2) send({ t: 'addBot' });
      send({ t: 'start' });
    }, 500);
  }
  function startSearch() {
    var name = nameOrAsk();
    if (!name) return;
    if (PREVIEW) { homeMsg(T('Dall\'anteprima non si può cercare online. Usa il sito o l\'app.')); return; }
    homeMsg('');
    $('#searchList').innerHTML = ''; $('#searchText').textContent = T('Cerco qualcuno che sta cercando una partita in questo momento…');
    openOverlay('#ovSearch');
    S.search = new window.Match.Search({ name: name, av: PR.get().av, room: '-duel', min: 2, max: 2 }, {
      status: function (st) {
        if (st.text) { $('#searchText').textContent = T(st.text); return; }
        $('#searchText').textContent = st.n <= 1 ? T('Per ora ci sei solo tu. Resta in attesa: appena qualcuno cerca, vi metto allo stesso tavolo.') : T('Avversario trovato!');
        $('#searchList').innerHTML = st.names.map(function (nm) { return '<li><span class="pn">' + esc(nm) + '</span></li>'; }).join('');
      },
      go: function (m) {
        S.search = null; $('#ovSearch').hidden = true; SND.sfx('good');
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
    send({ t: 'addBot' });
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
    if (m.why === 'full') return homeMsg(T('Il tavolo è al completo: si gioca in due.'));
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
    clearTimeout(S.joinTimer); clearTimeout(S.tallyT); clearTimeout(S.endT);
    if (S.voice && S.voice.on) S.voice.stop();
    if (S.link) { try { S.link.close(); } catch (e) {} }
    if (S.core) { clearTimeout(S.core.t1); clearTimeout(S.core.t2); }
    S.core = null; S.link = null; S.voice = null; S.view = null; S.token = null; S.code = null; S.matched = false; S.hostGone = false;
    S.seenEv = 0; S.askSig = ''; S.pyr = null; S.slotShown = -1; S.peek = false; S.endShown = false;
    $('#endNote').hidden = true; document.body.classList.remove('paused'); $('#ovPause').hidden = true; $('#ovTally').hidden = true;
    $('#pyr').innerHTML = ''; $('#track').innerHTML = '';
    S.chat = []; S.unread = 0; S.voiceAskTakeover = null; S.avatars = {};
    SND.duck(false);
    releaseWake();
  }
  function leave() { resetSession(); $$('.overlay').forEach(function (o) { o.hidden = true; }); $('#askBack').hidden = true; showScreen('home'); renderResumeBox(); }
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
      showScreen('lobby'); $('#ovEnd').hidden = true; $('#ovAsk').hidden = true; $('#askBack').hidden = true; $('#ovTally').hidden = true;
      renderLobby(v);
      S.seenEv = 0; S.askSig = ''; S.pyr = null; S.endShown = false; $('#pyr').innerHTML = ''; $('#track').innerHTML = '';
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
    $('#dockTime').textContent = active ? clockText(left) : '';
    if (active && v.waiting === v.me) { var sec = Math.ceil(left / 1000); if (sec <= 5 && sec > 0 && sec !== S.tickSec) { S.tickSec = sec; sfx('tick'); } }
  }, 200);

  /* ------------ Sala d'attesa ------------ */
  function renderLobby(v) {
    $('#codeCells').innerHTML = v.code.split('').map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('');
    $('#codeBox').hidden = v.solo; $('#lobbySub').hidden = v.solo;
    $('#pCount').textContent = T('{n} di {m}', { n: v.players.length, m: 2 });
    $('#pList').innerHTML = v.players.map(function (p, i) {
      var tag = [];
      if (p.isHost && !v.solo) tag.push(T('ha creato la partita'));
      if (p.bot) tag.push(T('bot') + ' · ' + T(LEVEL_NAMES[p.level || 'normal']));
      if (i === v.me) tag.push(T('tu'));
      var tools = v.amHost && !p.isHost ? '<button class="mini" data-a="kick" data-i="' + i + '" aria-label="' + T('Togli {n}', { n: esc(p.name) }) + '">×</button>' : '';
      var lvl = '';
      if (p.bot && v.amHost) {
        var li = LEVELS.indexOf(p.level || 'normal');
        lvl = '<span class="lvl" role="group" aria-label="' + T('Livello di {n}', { n: esc(p.name) }) + '"><button class="mini" data-a="botLevel" data-i="' + i + '" data-d="-1" aria-label="' + T('Più facile') + '"' + (li === 0 ? ' disabled' : '') + '>−</button>' +
          '<span class="pips" aria-hidden="true">' + LEVELS.map(function (l, k) { return '<i class="' + (k <= li ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
          '<button class="mini" data-a="botLevel" data-i="' + i + '" data-d="1" aria-label="' + T('Più difficile') + '"' + (li === LEVELS.length - 1 ? ' disabled' : '') + '>+</button></span>';
      }
      var sw = '<button class="swatch" ' + (i === v.me ? 'data-a="color" ' : 'disabled ') + 'style="--c:' + p.hue + '" aria-label="' + T('Colore') + '"></button>';
      return '<li style="--hue:' + p.hue + '">' + sw + imgTag(p) + '<span class="pn">' + esc(p.name) + '<small>' + tag.join(', ') + '</small>' + lvl + '</span>' + tools + '</li>';
    }).join('');
    $('#seatTools').hidden = !v.amHost || v.players.length >= 2;
    $('#optTurn').value = String(v.opts.turnSeconds); $('#optTurn').disabled = !v.amHost;
    $('#optFirst').value = v.opts.first || 'random'; $('#optFirst').disabled = !v.amHost;
    $('#startBtn').hidden = !v.amHost;
    $('#startBtn').disabled = v.players.length !== 2;
    $('#startBtn').textContent = v.players.length < 2 ? T('Aspetta l\'avversario o sfida un bot') : T('Inizia la partita');
    $('#waitMsg').textContent = S.matched ? T('Partita trovata con la ricerca globale: inizia da sola appena arriva l\'avversario.') : v.amHost ? '' : T('In attesa che chi ha creato la partita la faccia iniziare.');
    if (S.matched) $('#startBtn').hidden = true;
    $('#lobbyVoiceBox').hidden = v.solo;
  }

  /* ------------ Partita ------------ */
  function meSeat() { return S.view.me; }
  function opSeat() { return 1 - S.view.me; }
  function pname(i) { var v = S.view; return i === v.me ? T('Tu') : (v.players[i] ? v.players[i].name : '?'); }
  function pn(i) { var v = S.view; return v.players[i] ? v.players[i].name : '?'; }
  function hueOf(i) { return S.view.players[i] ? S.view.players[i].hue : '#888'; }
  function myTurnFree() { var v = S.view; return v && v.phase === 'play' && v.waiting === v.me && !v.ask; }
  function renderGame(v, prev, fresh) {
    renderTop(v);
    runEvents(v, fresh);
    renderCities(v); renderTrack(v); renderTokens(v); renderDock(v); renderBoardCenter(v); renderPause(v);
    renderAsk(v);
    if (!$('#ovSheet').hidden) renderSheet();
    if (!$('#ovCard').hidden && S.slotShown >= 0) { var s = v.struct && v.struct[S.slotShown]; if (!s || s.gone) closeTransient(); else showSlot(S.slotShown, true); }
    if (!$('#ovCity').hidden && S.cityShown >= 0) showCity(S.cityShown, true);
    var myTurn = v.waiting === v.me && v.phase !== 'gameOver';
    var wasMy = prev && prev.waiting === prev.me && prev.phase !== 'gameOver';
    if (myTurn && !wasMy && !fresh) yourTurn();
    if (v.phase === 'gameOver' && (!prev || prev.phase !== 'gameOver')) { recordStats(v); finale(v, fresh); }
  }
  function renderTop(v) {
    var left = v.phase === 'draft' ? T('Scelta dei prodigi') : v.age ? T('Era {n}', { n: AGE[v.age] }) : '';
    var sub = v.phase === 'play' ? (v.left === 1 ? T('1 carta') : T('{n} carte', { n: v.left })) : '';
    $('#ageChip').innerHTML = '<b>' + esc(left) + '</b><small>' + esc(sub) + '</small>';
    $('#icPause').hidden = !v.canPause;
  }

  /* --- conflitto: la mia capitale a sinistra, quella avversaria a destra --- */
  function myDist(v) { return v.me === 0 ? v.pawn : -v.pawn; }
  function renderTrack(v) {
    var box = $('#track');
    if (!box.firstChild) {
      var cells = '';
      for (var i = 0; i < 19; i++) {
        var d = Math.abs(i - 9), z = d === 0 ? 'mid' : d <= 2 ? 'z1' : d <= 5 ? 'z2' : d <= 8 ? 'z3' : 'z4';
        var lab = d === 1 ? '2' : d === 3 ? '5' : d === 6 ? '10' : '';
        cells += '<span class="' + z + '"' + (lab ? ' data-vp="' + lab + '"' : '') + ' data-i="' + i + '"></span>';
      }
      box.innerHTML = '<span class="cap me" id="capMe">' + ICON.castle + '</span><div class="cells" id="cells">' + cells + '<i class="pawn" id="pawn">' + ICON.pawn + '</i></div><span class="cap opp" id="capOpp">' + ICON.castle + '</span>';
    }
    $('#capMe').style.setProperty('--c', hueOf(v.me)); $('#capOpp').style.setProperty('--c', hueOf(1 - v.me));
    $('#capMe').title = T('La tua capitale'); $('#capOpp').title = T('La capitale di {n}', { n: pn(1 - v.me) });
    var idx = 9 + myDist(v);
    $('#pawn').style.left = ((idx + 0.5) / 19 * 100) + '%';
    var want = {};
    /* saccheggi: sul lato avversario a +3 e +6, sul mio a −3 e −6 */
    [[1 - v.me, 1], [v.me, -1]].forEach(function (x) { D.MIL.loot.forEach(function (L, li) { if (v.loot[x[0]][li]) want[9 + x[1] * L[0]] = L[1]; }); });
    $$('#cells > span[data-i]').forEach(function (c) {
      var i = +c.dataset.i, has = c.querySelector('.loot');
      if (want[i] && !has) c.insertAdjacentHTML('beforeend', '<i class="loot">−' + want[i] + '</i>');
      if (!want[i] && has && !has.classList.contains('pop')) { has.classList.add('pop'); setTimeout(function () { has.remove(); }, 800); }
    });
    box.setAttribute('aria-label', T('Il conflitto: {t}', { t: milText(v) }));
  }
  function milText(v) { var d = myDist(v); return d === 0 ? T('in equilibrio') : d > 0 ? T('sei avanti di {n}', { n: d }) : T('{p} è avanti di {n}', { p: pn(1 - v.me), n: -d }); }

  /* --- gettoni dei progressi --- */
  function renderTokens(v) {
    var pick = v.ask && v.ask.type === 'progress';
    $('#ptoks').innerHTML = v.board.map(function (t) { return '<button class="' + (pick ? 'pick' : '') + '" data-a="' + (pick ? 'ans' : 'tokInfo') + '" data-v="' + t + '" data-t="' + t + '" aria-label="' + esc(T(A.TOK[t].name)) + '">' + A.tokenDisc(t) + '</button>'; }).join('') +
      (v.board.length ? '' : '<span class="plabel">' + T('Nessun gettone rimasto') + '</span>');
  }

  /* --- piramide o scelta dei prodigi --- */
  function renderBoardCenter(v) {
    if (v.phase === 'draft') { $('#pyr').hidden = true; $('#draftBox').hidden = false; renderDraft(v); return; }
    $('#draftBox').hidden = true; $('#pyr').hidden = false;
    renderPyramid(v);
  }
  function renderDraft(v) {
    var dr = v.draft, box = $('#draftBox'), wrap = $('#pyrWrap');
    var who = dr.order[dr.round][dr.step], mine = who === v.me && v.waiting === v.me;
    var left = 0; for (var k = dr.step; k < 3; k++) if (dr.order[dr.round][k] === who) left++; else break;
    var W = wrap.clientWidth || 360, H = wrap.clientHeight || 300;
    var dw = Math.max(110, Math.min(230, (W - 24) / 2, (H - 84) / 2 * 1.6));
    box.style.setProperty('--dwv', dw + 'px');
    var head = mine ? (left > 1 ? T('Scegli 2 prodigi, uno alla volta') : T('Scegli un prodigio')) : T('{n} sta scegliendo un prodigio…', { n: pn(who) });
    box.innerHTML = '<h3>' + esc(head) + '</h3><div class="offer">' + dr.offer.map(function (id) {
      return A.wonderHTML(id, { cls: mine ? 'mine pick' : '', attrs: ' data-a="wonderInfo" data-w="' + id + '" role="button" tabindex="0"' });
    }).join('') + '</div><p>' + esc(T('Turno {r} di 2. Ognuno avrà 4 prodigi: toccane uno per leggerlo.', { r: dr.round + 1 })) + '</p>';
    A.paintArts(box);
  }
  function layoutPyr(v) {
    var wrap = $('#pyrWrap'), W = wrap.clientWidth || 360, H = wrap.clientHeight || 300;
    var half = D.WIDTH[v.age] || 12, rows = 0;
    v.struct.forEach(function (s) { rows = Math.max(rows, s.r + 1); });
    var gap = 1.06, wW = W / ((half - 2) / 2 * gap + 1), wH = H / (1.4 * (0.5 * (rows - 1) + 1));
    var w = Math.floor(Math.max(36, Math.min(118, wW, wH))), h = w * 1.4, sx = w * gap / 2;
    /* se avanza spazio in altezza, le righe si allargano e si vede di più di ogni carta */
    var sy = rows > 1 ? Math.max(h * 0.5, Math.min(h * 0.78, (H - h) / (rows - 1))) : h;
    var totW = (half - 2) * sx + w, totH = (rows - 1) * sy + h;
    return { w: w, h: h, sx: sx, sy: sy, ox: Math.max(0, (W - totW) / 2), oy: Math.max(0, (H - totH) / 2) };
  }
  function renderPyramid(v) {
    var box = $('#pyr');
    if (!v.struct || !v.struct.length) { box.innerHTML = ''; S.pyr = null; return; }
    var L = layoutPyr(v), fresh = !S.pyr || S.pyr.age !== v.age;
    box.style.setProperty('--pw', L.w + 'px');
    if (fresh) {
      box.innerHTML = '';
      S.pyr = { age: v.age, els: [], face: [] };
      v.struct.forEach(function (s, k) {
        var el = document.createElement('div');
        el.className = 'pc'; el.dataset.a = 'slot'; el.dataset.s = k; el.setAttribute('role', 'button'); el.tabIndex = -1;
        el.style.zIndex = String(s.r + 1);
        box.appendChild(el); S.pyr.els.push(el); S.pyr.face.push(null);
      });
      /* le carte arrivano dall'alto una dopo l'altra */
      S.pyr.els.forEach(function (el, k) { el.style.opacity = '0'; setTimeout(function () { el.style.opacity = ''; }, 60 + k * 35); });
      sfx('shuffle');
    }
    var mine = myTurnFree(), coins = v.players[v.me].coins;
    v.struct.forEach(function (s, k) {
      var el = S.pyr.els[k]; if (!el) return;
      el.style.setProperty('--pos', 'translate(' + (L.ox + s.x * L.sx).toFixed(1) + 'px,' + (L.oy + s.r * L.sy).toFixed(1) + 'px)');
      var face = s.gone ? 'gone' : s.up ? s.c : (s.guild ? 'G' : 'B');
      if (S.pyr.face[k] !== face && face !== 'gone') {
        var flip = S.pyr.face[k] === 'B' || S.pyr.face[k] === 'G';
        el.innerHTML = s.up ? A.cardHTML(s.c) : A.backHTML(v.age, s.guild);
        if (s.up) A.paintArts(el);
        if (flip && !fresh) { el.classList.remove('flipin'); void el.offsetWidth; el.classList.add('flipin'); sfx('flip'); }
        S.pyr.face[k] = face;
      }
      if (face === 'gone') { S.pyr.face[k] = 'gone'; }
      el.classList.toggle('gone', s.gone);
      el.classList.toggle('acc', !!s.acc);
      var cost = mine && s.acc && v.costs ? v.costs[k] : null;
      el.classList.toggle('can', !!(cost && cost.total <= coins && !cost.chain));
      el.classList.toggle('free', !!(cost && cost.chain));
      el.tabIndex = s.acc ? 0 : -1;
      el.setAttribute('aria-label', s.up ? T(A.CARD[s.c].name) + (s.acc ? ' · ' + T('libera') : '') : T('Carta coperta'));
    });
  }
  window.addEventListener('resize', function () { var v = S.view; if (v && v.phase !== 'lobby') { if (v.phase === 'draft') renderDraft(v); else if (v.struct && v.struct.length) renderPyramid(v); } });

  /* --- le due città --- */
  function prodOf(P) {
    var fixed = {}, choice = [], cheap = {};
    P.cards.forEach(function (id) { var c = A.CARD[id]; if (c.prod) Object.keys(c.prod).forEach(function (r) { fixed[r] = (fixed[r] || 0) + c.prod[r]; }); if (c.choice) choice.push(c.choice); if (c.fixed) c.fixed.forEach(function (r) { cheap[r] = 1; }); });
    P.wonders.forEach(function (w) { if (w.built && A.WON[w.id].choice) choice.push(A.WON[w.id].choice); });
    return { fixed: fixed, choice: choice, cheap: cheap };
  }
  function colCount(P) { var o = {}; P.cards.forEach(function (id) { var c = A.CARD[id].col; o[c] = (o[c] || 0) + 1; }); return o; }
  function cityHTML(v, seat) {
    var P = v.players[seat], pr = prodOf(P), cc = colCount(P), turn = v.waiting === seat && v.phase !== 'gameOver';
    var prod = D.RES.filter(function (r) { return pr.fixed[r]; }).map(function (r) { return '<span class="grp">' + A.ic(r, pr.fixed[r] > 1 ? pr.fixed[r] : '') + '</span>'; }).join('') +
      pr.choice.map(function (ch) { return '<span class="dor">' + ch.map(function (r) { return A.ic(r); }).join('<i>/</i>') + '</span>'; }).join('');
    var chips = D.COLS.filter(function (c) { return cc[c]; }).map(function (c) { return A.chip(c, cc[c]); }).join('');
    var sci = Object.keys(P.sci || {}).map(function (s) { return A.sci(s); }).join('');
    var toks = P.tokens.map(function (t) { return A.tokenDisc(t); }).join('');
    var won = P.wonders.map(function (w) { return A.wonderHTML(w.id, { cls: w.built ? 'built' : w.lost ? 'lost' : 'unbuilt' }); }).join('');
    var score = P.score ? P.score.total : 0;
    return imgTag(P, 'cav') + '<div class="chead"><span class="cname">' + esc(seat === v.me ? T('Tu') : P.name) + '<small>' + (P.connected === false && !P.bot ? T('assente') : P.bot ? T('bot') + ' · ' + T(LEVEL_NAMES[P.level || 'normal']) : '') + '</small></span>' +
      (sci ? '<span class="csci">' + sci + '</span>' : '') + (toks ? '<span class="ctok">' + toks + '</span>' : '') +
      '<span class="cstat"><span class="coinbig" title="' + esc(T('Monete')) + '" data-coins="' + seat + '">' + A.ICONS.coin.replace('<svg', '<svg width="22" height="22"') + P.coins + '</span><span class="vpbig" title="' + esc(T('Punti se finisse adesso')) + '">' + A.vp(score, 'sm') + '</span></span></div>' +
      '<div class="crow"><div class="cwon">' + won + '</div>' + (chips ? '<span class="cchips">' + chips + '</span>' : '') + '</div>' +
      '<div class="cprod">' + (prod || '<small>' + esc(T('Nessuna produzione')) + '</small>') + '</div>' +
      (turn ? '<span class="tflag">' + esc(seat === v.me ? T('Tocca a te') : T('Sta giocando')) + '</span>' : '');
  }
  function renderCities(v) {
    [[v.me, '#cityMe'], [1 - v.me, '#cityOpp']].forEach(function (x) {
      var el = $(x[1]), P = v.players[x[0]]; if (!P) return;
      el.innerHTML = cityHTML(v, x[0]);
      el.dataset.a = 'showCity'; el.dataset.i = x[0];
      el.style.setProperty('--c', P.hue);
      el.classList.toggle('turn', v.waiting === x[0] && v.phase !== 'gameOver');
      A.paintArts(el);
    });
  }

  /* --- barra in basso --- */
  function statusText(v) {
    var w = v.waiting;
    if (v.phase === 'gameOver') return T('Partita finita.');
    if (v.phase === 'draft') return w === v.me ? T('Scegli un prodigio: tocca una carta per leggerla, poi prendila.') : T('{n} sceglie un prodigio.', { n: pn(w) });
    if (v.pend && v.pend.seat !== v.me) {
      var t = v.pend.type;
      return t === 'progress' ? T('{n} sceglie un gettone dei progressi.', { n: pn(w) }) : t === 'library' ? T('{n} consulta l\'Archivio delle Stelle.', { n: pn(w) }) : t === 'destroy' ? T('{n} sceglie una tua carta da distruggere.', { n: pn(w) }) :
        t === 'mausoleum' ? T('{n} sceglie una carta tra gli scarti.', { n: pn(w) }) : t === 'start' ? T('{n} decide chi inizia l\'Era {e}.', { n: pn(w), e: AGE[v.age + 1] }) : T('Tocca a {n}.', { n: pn(w) });
    }
    if (v.ask) return T('Fai la tua scelta.');
    if (w === v.me) return T('Tocca a te: prendi una carta libera della piramide.') + '<small>' + T('Le carte che puoi costruire sono bordate d\'oro, quelle gratis di verde.') + '</small>';
    return T('Tocca a {n}…', { n: pn(w) });
  }
  function renderDock(v) { $('#dockText').innerHTML = statusText(v); }
  function renderPause(v) {
    var on = !!v.paused;
    document.body.classList.toggle('paused', on);
    $('#ovPause').hidden = !on || !$('#ovMenu').hidden;
  }

  /* ------------ Domande ------------ */
  function renderAsk(v) {
    var a = v.ask;
    if (!a || v.phase === 'gameOver') { if (!S.askOpenForPlace) $('#ovAsk').hidden = true; $('#askBack').hidden = true; S.askSig = ''; S.peek = false; return; }
    if (S.peek) { $('#askBack').hidden = false; return; }
    var sig = JSON.stringify(a) + '|' + v.board.join(',') + '|' + v.discard.length + '|' + I18N.lang;
    if (sig === S.askSig && !$('#ovAsk').hidden) return;
    S.askSig = sig;
    var t = '', sub = '', body = '';
    if (a.type === 'progress') {
      t = T('Scegli un gettone dei progressi'); sub = T('Hai due simboli scientifici uguali: prendi uno dei gettoni sul tabellone.');
      body = '<div class="toklist">' + v.board.map(function (id) { return A.tokenHTML(id, { attrs: ' data-a="ans" data-v="' + id + '" role="button" tabindex="0"' }); }).join('') + '</div>';
    } else if (a.type === 'library') {
      t = T('Archivio delle Stelle'); sub = T('Hai pescato 3 gettoni tra quelli rimasti fuori dal gioco: tienine uno.');
      body = '<div class="toklist">' + a.opts.map(function (id) { return A.tokenHTML(id, { attrs: ' data-a="ans" data-v="' + id + '" role="button" tabindex="0"' }); }).join('') + '</div>';
    } else if (a.type === 'destroy') {
      t = a.col === 'brown' ? T('Distruggi una carta marrone di {n}', { n: pn(opSeat()) }) : T('Distruggi una carta grigia di {n}', { n: pn(opSeat()) });
      sub = T('La carta finisce tra gli scarti e smette di produrre.');
      body = '<div class="pickcards">' + v.players[opSeat()].cards.filter(function (id) { return A.CARD[id].col === a.col; }).map(function (id) { return A.cardHTML(id, { attrs: ' data-a="ans" data-v="' + id + '" role="button" tabindex="0"' }); }).join('') + '</div>';
    } else if (a.type === 'mausoleum') {
      t = T('Cripta dei Re: costruisci gratis una carta scartata'); sub = T('Scegli una delle carte scartate dall\'inizio della partita.');
      body = '<div class="pickcards">' + v.discard.map(function (id) { return A.cardHTML(id, { attrs: ' data-a="ans" data-v="' + id + '" role="button" tabindex="0"' }); }).join('') + '</div>';
    } else if (a.type === 'start') {
      t = T('Chi inizia l\'Era {e}?', { e: AGE[a.age] });
      sub = v.pawn === 0 ? T('Il conflitto è in equilibrio: sceglie chi ha giocato l\'ultima carta, cioè tu.') : T('Sei più debole nel conflitto, quindi scegli tu.');
      body = '<div class="startpick"><button class="btn gold" data-a="ans" data-v="' + v.me + '">' + T('Inizio io') + '</button><button class="btn ink" data-a="ans" data-v="' + opSeat() + '">' + T('Inizia {n}', { n: esc(pn(opSeat())) }) + '</button></div>';
    }
    $('#askTitle').textContent = t; $('#askSub').textContent = sub; $('#askSub').hidden = !sub;
    $('#askBody').innerHTML = body; A.paintArts($('#askBody'));
    $('#askPeek').hidden = false;
    closeTransient();
    $('#ovAsk').hidden = false;
    yourTurn();
  }

  /* ------------ Finestre ------------ */
  function kindText(c) { return T(A.COLNAME[c.col]) + ' · ' + (c.col === 'purple' ? T('Gilda') : T('Era {n}', { n: AGE[c.age] })); }
  function costLine(v, cost, c) {
    if (cost.chain) return '<p class="costline">' + A.chain(c.chainFrom) + ' <b>' + T('Gratis') + '</b>: ' + T('hai già il simbolo {s}.', { s: T(A.CHAINNAME[c.chainFrom]) }) + '</p>';
    var parts = [];
    if (cost.coins) parts.push(cost.coins === 1 ? T('1 moneta') : T('{n} monete', { n: cost.coins }));
    Object.keys(cost.buy || {}).forEach(function (r) {
      var k = cost.buy[r], p = v.prices[v.me][r];
      parts.push(T('{k} {r} da comprare ({p} monete l\'una)', { k: k, r: T(A.RESNAME[r]), p: p }));
    });
    if (!parts.length) return '<p class="costline"><b>' + T('Gratis') + '</b>: ' + T('produci già tutto quello che serve.') + '</p>';
    return '<p class="costline"><b>' + T('Costo') + ':</b> ' + esc(parts.join(' + ')) + ' = ' + A.coin(cost.total, 'sm') + (cost.trade && Object.keys(cost.buy).length ? '<br><small>' + T('Il prezzo di una risorsa è 2 monete più quante ne produce {n} con le carte marroni e grigie.', { n: esc(pn(opSeat())) }) + '</small>' : '') + '</p>';
  }
  function showSlot(k, keep) {
    var v = S.view, s = v.struct[k]; if (!s) return;
    S.slotShown = k;
    var h;
    if (!s.up) {
      h = '<div class="cardsheet"><div class="big">' + A.backHTML(v.age, s.guild) + '</div><div><h2>' + T('Carta coperta') + '</h2><p>' + (s.guild ? T('È una gilda: lo si capisce dal dorso viola.') : T('Una carta dell\'Era {n}.', { n: AGE[v.age] })) + ' ' + T('Si scopre appena nessuna carta la copre più.') + '</p></div></div>';
    } else {
      var c = A.CARD[s.c], mine = myTurnFree() && s.acc, P = v.players[v.me];
      h = '<div class="cardsheet"><div class="big">' + A.cardHTML(s.c) + '</div><div><h2>' + esc(T(c.name)) + '</h2><p class="kind">' + esc(kindText(c)) + '</p><ul>' + A.fxText(c).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
      if (mine && v.costs && v.costs[k]) {
        var cost = v.costs[k], can = cost.total <= P.coins;
        h += costLine(v, cost, c);
        h += '<div class="acts"><button class="btn gold" data-a="build" data-s="' + k + '"' + (can ? '' : ' disabled') + '>' + (cost.total ? T('Costruisci') + ' · ' + A.coin(cost.total, 'sm') : T('Costruisci gratis')) + '</button>' +
          (can ? '' : '<p class="hint">' + T('Ti mancano {n} monete.', { n: cost.total - P.coins }) + '</p>') +
          '<button class="btn ink" data-a="discard" data-s="' + k + '">' + T('Scartala e prendi') + ' ' + A.coin(v.disc, 'sm') + '</button>';
        var un = P.wonders.filter(function (w) { return !w.built && !w.lost; });
        if (un.length && v.wondersBuilt < 7) {
          h += '<button class="btn ghost" data-a="wonderPick">' + A.ic('wonder') + ' ' + T('Usala per costruire un prodigio') + '</button><div class="wpick" id="wpick" hidden>' + un.map(function (w) {
            var wc = v.wcost[w.id], ok = wc && wc.total <= P.coins;
            return '<button data-a="buildWonder" data-s="' + k + '" data-w="' + w.id + '"' + (ok ? '' : ' disabled') + '>' + A.wonderHTML(w.id) + '<span><b>' + esc(T(A.WON[w.id].name)) + '</b>' + (wc ? (wc.total ? T('Costa {n} monete', { n: wc.total }) : T('Gratis')) : '') + (ok ? '' : ' · ' + T('non ti bastano le monete')) + '</span></button>';
          }).join('') + '</div>';
        }
        h += '</div>';
      } else if (s.acc && v.phase === 'play') h += '<p class="hint">' + T('È libera: chi è di turno può prenderla.') + '</p>';
      else if (!s.acc) h += '<p class="hint">' + T('È coperta da altre carte: si libera quando vengono prese.') + '</p>';
      h += '</div></div>';
    }
    $('#cardBody').innerHTML = h; A.paintArts($('#cardBody'));
    if (!keep) openOverlay('#ovCard');
  }
  function showCardId(id) {
    var c = A.CARD[id]; if (!c) return;
    S.slotShown = -1;
    $('#cardBody').innerHTML = '<div class="cardsheet"><div class="big">' + A.cardHTML(id) + '</div><div><h2>' + esc(T(c.name)) + '</h2><p class="kind">' + esc(kindText(c)) + '</p><ul>' + A.fxText(c).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><p class="costline"><b>' + T('Costo') + ':</b> ' + A.costHTML(c.cost) + '</p></div></div>';
    A.paintArts($('#cardBody'));
    openOverlay('#ovCard');
  }
  function wonderOwner(v, id) { for (var i = 0; i < 2; i++) { var P = v.players[i]; if (P && P.wonders) for (var k = 0; k < P.wonders.length; k++) if (P.wonders[k].id === id) return { seat: i, w: P.wonders[k] }; } return null; }
  function showWonder(id) {
    var v = S.view, w = A.WON[id], own = v ? wonderOwner(v, id) : null;
    S.slotShown = -1;
    var st = own ? (own.w.built ? T('Costruito da {n}.', { n: pname(own.seat) }) : own.w.lost ? T('Fuori gioco: sono già stati costruiti 7 prodigi.') : T('Di {n}, ancora da costruire.', { n: pname(own.seat) })) : '';
    var h = '<div class="cardsheet"><div class="big">' + A.wonderHTML(id) + '</div><div><h2>' + esc(T(w.name)) + '</h2><p class="kind">' + T('Prodigio') + (st ? ' · ' + esc(st) : '') + '</p><ul>' + A.wfxText(w).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<p class="costline"><b>' + T('Costo') + ':</b> ' + A.costHTML(w.cost) + (v && v.wcost && v.wcost[id] ? ' · ' + T('per te adesso: {n} monete', { n: v.wcost[id].total }) : '') + '</p>';
    if (v && v.phase === 'draft' && v.waiting === v.me && v.draft.offer.indexOf(id) >= 0) h += '<div class="acts"><button class="btn gold" data-a="draft" data-w="' + id + '">' + T('Prendi questo prodigio') + '</button></div>';
    else if (own && own.seat === v.me && !own.w.built && !own.w.lost && v.phase === 'play') h += '<p class="hint">' + T('Per costruirlo, tocca una carta libera della piramide e scegli «Usala per costruire un prodigio»: la carta finisce sotto il prodigio.') + '</p>';
    h += '</div></div>';
    $('#cardBody').innerHTML = h; A.paintArts($('#cardBody'));
    openOverlay('#ovCard');
  }
  function showToken(id) {
    S.slotShown = -1;
    $('#cardBody').innerHTML = '<h2>' + esc(T(A.TOK[id].name)) + '</h2>' + A.tokenHTML(id) + '<p class="hint">' + T('Si prende formando una coppia di simboli scientifici uguali.') + '</p>';
    openOverlay('#ovCard');
  }
  function showCity(seat, keep) {
    var v = S.view, P = v.players[seat]; if (!P) return;
    S.cityShown = seat;
    var pr = prodOf(P), h = '<div class="cityfull">';
    h += '<h3>' + A.ic('wonder') + T('Prodigi') + '</h3><div class="wons">' + P.wonders.map(function (w) { return A.wonderHTML(w.id, { cls: w.built ? 'built' : w.lost ? 'lost' : 'unbuilt', attrs: ' data-a="wonderInfo" data-w="' + w.id + '" role="button" tabindex="0"', extra: w.built ? '' : w.lost ? '<span class="wbadge">' + T('fuori gioco') + '</span>' : '<span class="wbadge">' + T('da costruire') + '</span>' }); }).join('') + '</div>';
    h += '<h3>' + T('Produzione') + '</h3><div class="prodtable">' + (D.RES.map(function (r) { return pr.fixed[r] ? '<span class="pr">' + A.ic(r) + '×' + pr.fixed[r] + '</span>' : ''; }).join('') || '<small>' + T('Nessuna produzione fissa.') + '</small>') +
      pr.choice.map(function (ch) { return '<span class="dor">' + ch.map(function (r) { return A.ic(r); }).join('<i>/</i>') + '</span>'; }).join('') + '</div>';
    h += '<p class="hint">' + (seat === v.me ? T('Quanto paghi tu ogni risorsa che ti manca:') : T('Quanto paga {n} ogni risorsa che gli manca:', { n: esc(pn(seat)) })) + ' ' + D.RES.map(function (r) { return A.ic(r) + ' ' + v.prices[seat][r]; }).join(' · ') + '</p>';
    var sciK = Object.keys(P.sci || {});
    h += '<h3>' + A.ic('flask') + T('Scienza') + ' <small class="count">' + (sciK.length === 1 ? T('1 simbolo su 6 diversi') : T('{n} simboli diversi su 6', { n: sciK.length })) + '</small></h3><div class="prodtable">' + (sciK.map(function (s) { return '<span class="pr">' + A.sci(s) + (P.sci[s] > 1 ? '×2' : '') + ' <small>' + esc(T(A.SCINAME[s])) + '</small></span>'; }).join('') || '<small>' + T('Ancora nessun simbolo.') + '</small>') + '</div>';
    if (P.tokens.length) h += '<h3>' + A.ic('token') + T('Gettoni dei progressi') + '</h3><div class="toks">' + P.tokens.map(function (t) { return A.tokenHTML(t); }).join('') + '</div>';
    D.COLS.forEach(function (col) {
      var list = P.cards.filter(function (id) { return A.CARD[id].col === col; });
      if (!list.length) return;
      h += '<h3>' + A.chip(col) + esc(T(A.COLNAME[col])) + ' <small class="count">' + list.length + '</small></h3><div class="cards">' + list.map(function (id) { return A.cardHTML(id, { attrs: ' data-a="cardInfo" data-id="' + id + '" role="button" tabindex="0"' }); }).join('') + '</div>';
    });
    if (!P.cards.length) h += '<p class="hint">' + T('Nessun edificio ancora.') + '</p>';
    h += '</div>';
    $('#ctTitle').textContent = seat === v.me ? T('La tua città') : T('La città di {n}', { n: pn(seat) });
    $('#cityBody').innerHTML = h; A.paintArts($('#cityBody'));
    if (!keep) openOverlay('#ovCity');
  }
  function showDiscard() {
    var v = S.view;
    $('#discardBody').innerHTML = v && v.discard.length ? '<p class="hint">' + T('Le carte scartate restano qui fino alla fine: la Cripta dei Re ne fa costruire una gratis.') + '</p><div class="discards">' + v.discard.map(function (id) { return A.cardHTML(id, { attrs: ' data-a="cardInfo" data-id="' + id + '" role="button" tabindex="0"' }); }).join('') + '</div>' : '<p class="hint">' + T('Ancora nessuna carta scartata.') + '</p>';
    A.paintArts($('#discardBody'));
    openOverlay('#ovDiscard');
  }
  var CATIC = { blue: function () { return A.chip('blue'); }, green: function () { return A.chip('green'); }, yellow: function () { return A.chip('yellow'); }, guild: function () { return A.chip('purple'); }, wonder: function () { return A.ic('wonder'); }, token: function () { return A.ic('token'); }, military: function () { return A.ic('shield'); }, coins: function () { return A.ic('coin'); } };
  function scoreTable(v, sc) {
    var a = v.me, b = 1 - v.me;
    return '<table class="scoregrid dscore"><thead><tr><th></th><th>' + imgTag(v.players[a]) + esc(T('Tu')) + '</th><th>' + imgTag(v.players[b]) + esc(v.players[b].name) + '</th></tr></thead><tbody>' +
      CATS.map(function (c) { return '<tr><th><span class="catic">' + CATIC[c[0]]() + esc(T(c[1])) + '</span></th><td>' + sc[a][c[0]] + '</td><td>' + sc[b][c[0]] + '</td></tr>'; }).join('') +
      '<tr class="tot"><th>' + T('Totale') + '</th><td><b>' + sc[a].total + '</b></td><td><b>' + sc[b].total + '</b></td></tr></tbody></table>';
  }
  function renderSheet() {
    var v = S.view; if (!v || !v.players[0].score) return;
    $('#scoreWrap').innerHTML = scoreTable(v, [v.players[0].score, v.players[1].score]) +
      '<p class="hint">' + T('Conflitto: {t}. Scienza: tu {a} simboli diversi, {n} {b}. Con 6 simboli diversi o con il segnalino nella capitale avversaria si vince subito.', { t: milText(v), a: Object.keys(v.players[v.me].sci).length, n: esc(pn(opSeat())), b: Object.keys(v.players[opSeat()].sci).length }) + '</p>';
  }

  /* ------------ Animazioni ed eventi ------------ */
  function rectOf(el) { return el ? el.getBoundingClientRect() : null; }
  function floatText(el, text, bad) {
    var r = rectOf(el); if (!r || !r.width) return;
    var f = document.createElement('div'); f.className = 'float' + (bad ? ' bad' : ''); f.textContent = text;
    f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + r.height / 2 - 10) + 'px';
    document.body.appendChild(f); setTimeout(function () { f.remove(); }, 1500);
  }
  function fly(fromEl, toEl, html, done) {
    var a = rectOf(fromEl), b = rectOf(toEl);
    if (!a || !b || !a.width) { if (done) done(); return; }
    var ghost = document.createElement('div');
    ghost.innerHTML = html || fromEl.innerHTML;
    ghost.style.width = a.width + 'px'; ghost.style.height = a.height + 'px';
    ghost.style.transform = 'translate(' + a.left + 'px,' + a.top + 'px)';
    ghost.style.setProperty('--pw', a.width + 'px');
    ghost.firstChild && ghost.firstChild.style && ghost.firstChild.style.setProperty('--w', a.width + 'px');
    $('#flyer').appendChild(ghost);
    var sc = Math.min(1, Math.max(0.3, b.height / a.height * 0.9));
    var tx = b.left + b.width / 2 - a.width * sc / 2, ty = b.top + b.height / 2 - a.height * sc / 2;
    var anim = ghost.animate([
      { transform: 'translate(' + a.left + 'px,' + a.top + 'px) scale(1)', opacity: 1 },
      { transform: 'translate(' + (a.left + (tx - a.left) * 0.4) + 'px,' + (Math.min(a.top, ty) - 30) + 'px) scale(1.12) rotate(-4deg)', opacity: 1, offset: 0.35 },
      { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + sc + ')', opacity: 0.15 }
    ], { duration: 760, easing: 'cubic-bezier(.4,.1,.3,1)' });
    anim.onfinish = function () { ghost.remove(); if (done) done(); };
  }
  function cityEl(seat) { return seat === S.view.me ? $('#cityMe') : $('#cityOpp'); }
  function coinEl(seat) { return cityEl(seat).querySelector('.coinbig') || cityEl(seat); }
  function wonderEl(seat, wid) { var c = cityEl(seat); return c.querySelector('.dw[data-w="' + wid + '"]') || c; }
  function banner(title, sub, cls) {
    var b = $('#banner');
    b.className = 'banner sheet-paper ' + (cls || '');
    b.innerHTML = '<h3>' + esc(title) + '</h3>' + (sub ? '<p>' + esc(sub) + '</p>' : '');
    b.hidden = false; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
    clearTimeout(S.bannerT); S.bannerT = setTimeout(function () { b.hidden = true; }, 2900);
  }
  function runEvents(v, fresh) {
    var evs = (v.events || []).filter(function (e) { return e.id > S.seenEv; });
    if (!evs.length) return;
    S.seenEv = evs[evs.length - 1].id;
    if (fresh) return;
    var delay = 0;
    evs.forEach(function (e) {
      var who = e.p, el;
      switch (e.t) {
        case 'build':
          el = S.pyr && S.pyr.els[e.slot];
          if (el) { var tgt = cityEl(who).querySelector('.cchips') || cityEl(who); fly(el, tgt); el.classList.add('gone'); }
          sfx('card');
          if (e.paid) setTimeout(function () { floatText(coinEl(who), '−' + e.paid, true); }, 300);
          if (e.chain) setTimeout(function () { floatText(cityEl(who), T('Collegamento: gratis!')); }, 350);
          if (who !== v.me) toast(T('{n} costruisce «{c}».', { n: pn(who), c: T(A.CARD[e.card].name) }));
          break;
        case 'discard':
          el = S.pyr && S.pyr.els[e.slot];
          if (el) { fly(el, $('#icDiscard')); el.classList.add('gone'); }
          sfx('gather'); setTimeout(function () { sfx('coin'); floatText(coinEl(who), '+' + e.n); }, 420);
          if (who !== v.me) toast(T('{n} scarta «{c}» e prende {k} monete.', { n: pn(who), c: T(A.CARD[e.card].name), k: e.n }));
          break;
        case 'wonder':
          el = S.pyr && S.pyr.els[e.slot];
          if (el) { fly(el, wonderEl(who, e.w)); el.classList.add('gone'); }
          sfx('wonder');
          banner(T(A.WON[e.w].name), who === v.me ? T('Hai costruito un prodigio!') : T('{n} costruisce un prodigio.', { n: pn(who) }), 'wonderb');
          if (e.paid) setTimeout(function () { floatText(coinEl(who), '−' + e.paid, true); }, 300);
          break;
        case 'military':
          setTimeout(function () { sfx('war'); var p = $('#pawn'); if (p) { p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake'); } }, 250);
          break;
        case 'loot':
          setTimeout(function () { floatText(coinEl(e.to), '−' + e.n, true); }, 700);
          toast(who === v.me ? T('Saccheggio! {n} perde {k} monete.', { n: pn(e.to), k: e.n }) : T('Saccheggio! Perdi {k} monete.', { k: e.n }));
          break;
        case 'pair': sfx('good'); toast(who === v.me ? T('Coppia di simboli scientifici: scegli un gettone dei progressi!') : T('{n} forma una coppia di simboli scientifici.', { n: pn(who) })); break;
        case 'token': sfx('stamp'); if (who !== v.me) toast(T('{n} prende il gettone «{t}».', { n: pn(who), t: T(A.TOK[e.tok].name) })); break;
        case 'destroy': sfx('bad'); toast(T('{n} distrugge «{c}» di {m}.', { n: pname(who), c: T(A.CARD[e.card].name), m: pn(e.to) })); break;
        case 'revive': sfx('good'); toast(T('{n} costruisce gratis «{c}» dagli scarti.', { n: pname(who), c: T(A.CARD[e.card].name) })); break;
        case 'age': delay = 1; setTimeout(function () { banner(T('Era {n}', { n: AGE[e.age] }), T('Inizia {n}.', { n: pname(e.p) }), 'age'); }, 200); break;
        case 'replay': toast(who === v.me ? T('Giochi un altro turno!') : T('{n} gioca un altro turno.', { n: pn(who) })); break;
        case 'wonderLost': toast(T('«{w}» esce dal gioco: sono già stati costruiti 7 prodigi.', { w: T(A.WON[e.w].name) })); break;
        case 'economy': setTimeout(function () { floatText(coinEl(who), '+' + e.n); }, 500); break;
        case 'urban': setTimeout(function () { floatText(coinEl(who), '+4'); }, 600); break;
        case 'lose': setTimeout(function () { floatText(coinEl(who), '−' + e.n, true); }, 500); break;
        case 'draft': sfx('select'); if (who !== v.me) toast(T('{n} prende «{w}».', { n: pn(who), w: T(A.WON[e.w].name) })); break;
        case 'startChoice': if (who !== v.me) toast(T('{n} decide: inizia {m}.', { n: pn(who), m: pname(e.who) })); break;
        case 'ageEnd': sfx('end'); break;
      }
    });
    return delay;
  }
  function yourTurn() { sfx('turn'); SND.vibrate(90); if (document.hidden) flashTitle(); }
  var baseTitle = document.title, titleT = null;
  function flashTitle() { clearInterval(titleT); var on = false; titleT = setInterval(function () { on = !on; document.title = on ? T('Tocca a te!') : baseTitle; if (!document.hidden) { clearInterval(titleT); document.title = baseTitle; } }, 900); }

  /* ------------ Fine partita ------------ */
  function finale(v, fresh) {
    if (S.endShown) return;
    S.endShown = true;
    closeTransient(); $('#ovAsk').hidden = true;
    var how = v.win ? v.win.how : 'civil';
    if (fresh) { renderEnd(v); return; }
    if (how === 'military' || how === 'science') {
      var mine = v.win.p === v.me;
      banner(how === 'military' ? T('Supremazia militare!') : T('Supremazia scientifica!'), mine ? T('Hai vinto subito!') : T('Vince {n}.', { n: pn(v.win.p) }), 'win');
      sfx(mine ? 'win' : 'bad');
      S.endT = setTimeout(function () { renderEnd(v); }, 2600);
      return;
    }
    S.endT = setTimeout(function () { tally(v); }, 900);
  }
  /* il conteggio finale, una voce alla volta */
  function tally(v) {
    if (!S.view || S.view.phase !== 'gameOver') return;
    var a = v.me, b = 1 - v.me, F = v.final, run = [0, 0];
    var rows = '<div class="trow head"><span></span><span style="--c:' + hueOf(a) + '">' + imgTag(v.players[a]) + '<span>' + esc(T('Tu')) + '</span></span><span style="--c:' + hueOf(b) + '">' + imgTag(v.players[b]) + '<span>' + esc(v.players[b].name) + '</span></span></div>' +
      CATS.map(function (c, k) { return '<div class="trow" data-k="' + k + '"><span class="cat">' + CATIC[c[0]]() + esc(T(c[1])) + '</span><span class="n" data-s="a"></span><span class="n" data-s="b"></span></div>'; }).join('') +
      '<div class="trow tot"><span class="cat"><b>' + T('Totale') + '</b></span><span class="n" id="ttA">0</span><span class="n" id="ttB">0</span></div>';
    $('#tallyBody').innerHTML = rows;
    openOverlay('#ovTally');
    var k = 0;
    var step = function () {
      if ($('#ovTally').hidden) return;
      if (k >= CATS.length) {
        var w = v.winners || [];
        $('#ttA').classList.toggle('lead', w.indexOf(a) >= 0); $('#ttB').classList.toggle('lead', w.indexOf(b) >= 0);
        sfx(w.indexOf(a) >= 0 ? 'win' : 'end');
        S.tallyT = setTimeout(function () { $('#ovTally').hidden = true; renderEnd(v); }, 1800);
        return;
      }
      var key = CATS[k][0], row = $('#tallyBody .trow[data-k="' + k + '"]');
      row.classList.add('on');
      row.querySelector('[data-s="a"]').textContent = F[a][key]; row.querySelector('[data-s="b"]').textContent = F[b][key];
      run[0] += F[a][key]; run[1] += F[b][key];
      $('#ttA').textContent = run[0]; $('#ttB').textContent = run[1];
      sfx(F[a][key] || F[b][key] ? 'score' : 'select');
      k++;
      S.tallyT = setTimeout(step, 700);
    };
    S.tallyT = setTimeout(step, 500);
  }
  function renderEnd(v) {
    if (!S.view || S.view.phase !== 'gameOver') return;
    $('#ovTally').hidden = true;
    var w = v.winners || [], mi = v.me, op = 1 - mi, how = v.win ? v.win.how : 'civil', F = v.final;
    $('#endTitle').textContent = w.length > 1 ? T('Pareggio!') : w[0] === mi ? T('Hai vinto!') : T('Ha vinto {n}', { n: pn(w[0]) });
    var wn = w.length === 1 ? pn(w[0]) : '', iw = w.length === 1 && w[0] === mi;
    $('#endHow').textContent = how === 'military' ? (iw ? T('Supremazia militare: il tuo esercito ha raggiunto la capitale avversaria.') : T('Supremazia militare: l\'esercito di {n} ha raggiunto la tua capitale.', { n: wn })) :
      how === 'science' ? (iw ? T('Supremazia scientifica: hai raccolto 6 simboli scientifici diversi.') : T('Supremazia scientifica: {n} ha raccolto 6 simboli scientifici diversi.', { n: wn })) :
      w.length > 1 ? T('Stessi punti e stessi punti civili: la vittoria è condivisa.') : F[w[0]].total === F[1 - w[0]].total ? T('Vittoria civile: a pari punti vince chi ha più punti dagli edifici civili.') : iw ? T('Vittoria civile: hai più punti alla fine della terza era.') : T('Vittoria civile: {n} ha più punti alla fine della terza era.', { n: wn });
    $('#podium').innerHTML = '<div class="dpod">' + [mi, op].map(function (i) { return '<div class="pp' + (w.indexOf(i) >= 0 ? ' win' : '') + '" style="--c:' + hueOf(i) + '">' + imgTag(v.players[i]) + '<span>' + esc(pname(i)) + '</span><b>' + F[i].total + '</b></div>'; }).join('') + '</div>';
    $('#endTable').innerHTML = scoreTable(v, F);
    $('#endStat').textContent = (how === 'civil' ? '' : T('Con la supremazia si vince subito: i punti qui sopra sono solo per curiosità.') + ' ') + T('La partita è salvata nelle statistiche del profilo.');
    $('#rematchBtn').hidden = !v.amHost || !!S.hostGone;
    $('#ovEnd').hidden = false;
  }
  function recordStats(v) {
    if (S.recorded[v.gameId]) return; S.recorded[v.gameId] = 1;
    var mi = v.me, other = v.players[1 - mi], kind = other.bot ? 'bots' : 'humans', P = v.players[mi], w = v.winners || [];
    var place = w.indexOf(mi) >= 0 ? 1 : 2, how = v.win ? v.win.how : 'civil', won = w.length === 1 && w[0] === mi;
    PR.recordFor('duello', v.gameId, kind, { score: v.final[mi].total, place: place, extra: { milWins: won && how === 'military' ? 1 : 0, sciWins: won && how === 'science' ? 1 : 0, wonders: P.wonders.filter(function (x) { return x.built; }).length, cards: P.cards.length } }, 2);
    renderProfileChip();
  }

  /* ------------ Chat e reazioni ------------ */
  function showEmote(p, e) {
    if (!S.view) return;
    var el = document.createElement('div'), anchor = cityEl(p), r = anchor ? anchor.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    el.className = 'emote'; el.textContent = e;
    $('#bubbles').appendChild(el);
    var x = r.left + r.width / 2 - 18, y = r.top + r.height / 2 - 20;
    el.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) scale(.5)', opacity: 0 }, { transform: 'translate(' + x + 'px,' + (y - 20) + 'px) scale(1.25)', opacity: 1, offset: 0.2 }, { transform: 'translate(' + x + 'px,' + (y - 60) + 'px) scale(1)', opacity: 0 }], { duration: 1900, easing: 'ease-out' }).onfinish = function () { el.remove(); };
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
    ((window.DUELLO_RULES_I18N && window.DUELLO_RULES_I18N[I18N.lang]) || window.DUELLO_RULES).forEach(function (sec) {
      var items = sec.items.filter(function (it) { if (!terms.length) return true; var hay = norm(sec.sec + ' ' + it.t + ' ' + it.a + ' ' + (it.k || '')); return terms.every(function (t) { return hay.indexOf(t) >= 0; }); });
      if (!items.length) return;
      found += items.length;
      html += '<section class="rulesec"><h3>' + esc(sec.sec) + '</h3>' + items.map(function (it) { return '<div class="ruleitem"><b>' + hi(it.t) + '</b>' + hi(it.a) + '</div>'; }).join('') + '</section>';
    });
    $('#ruleList').innerHTML = found ? html : '<p class="empty">' + T('Nessuna regola trovata per questa ricerca. Prova con una parola sola, come «prodigio» o «scienza».') + '</p>';
  }
  function renderQuick() {
    $('#ruleQuick').innerHTML = ['Piramide', 'Costruire', 'Commercio', 'Collegamento', 'Scartare', 'Prodigio', 'Conflitto', 'Scienza', 'Progressi', 'Gilda', 'Era', 'Punti'].map(function (k) { var q = esc(T(k)); return '<button data-a="quickRule" data-q="' + q + '">' + q + '</button>'; }).join('');
  }
  function renderLangPick() {
    $$('[data-langpick]').forEach(function (box) {
      box.innerHTML = I18N.LANGS.map(function (l) { return '<button type="button" data-a="lang" data-l="' + l + '" lang="' + l + '" title="' + I18N.NAMES[l] + '" aria-pressed="' + (l === I18N.lang) + '" class="' + (l === I18N.lang ? 'sel' : '') + '">' + l.toUpperCase() + '<small>' + I18N.NAMES[l] + '</small></button>'; }).join('');
    });
  }
  window.addEventListener('langchange', function () {
    renderLangPick(); renderQuick(); renderProfileChip(); renderResumeBox(); renderHero();
    if (!$('#ovRules').hidden) renderRules($('#ruleSearch').value);
    var v = S.view;
    if (v) {
      if (v.phase === 'lobby') renderLobby(v);
      else { S.askSig = ''; if (S.pyr) S.pyr.face = S.pyr.face.map(function () { return null; }); renderGame(v, v, false); }
      renderVoice(); renderVoiceIcon(); renderChat();
    }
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
    $('#pcSub').textContent = LudoProfile.summary('duello');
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
  var TRANSIENT = ['#ovSheet', '#ovRules', '#ovVoice', '#ovChat', '#ovMenu', '#ovSettings', '#ovProfile', '#ovCard', '#ovCity', '#ovDiscard'];
  function openOverlay(id) { TRANSIENT.forEach(function (s) { if (s !== id) $(s).hidden = true; }); $(id).hidden = false; }
  function closeTransient() { TRANSIENT.forEach(function (s) { $(s).hidden = true; }); S.slotShown = -1; S.cityShown = -1; }
  function publicBase() {
    var web = /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    return web ? location.origin + location.pathname : ((window.TAVOLO_URL || location.origin + '/') + 'duello.html');
  }
  function copyText(t, ok) { var done = function () { toast(ok); }, fail = function () { toast(t); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fail); else fail(); }
  function move(m) { closeTransient(); send({ t: 'move', m: m }); }
  var ACTIONS = {
    create: function () { createGame(false); },
    solo: function () { var n = $('#nameInput').value.trim() || PR.get().name || T('Viandante'); PR.save({ name: n }); renderProfileChip(); startSolo(n); },
    rules: function () { $('#ruleSearch').value = ''; renderRules(''); openOverlay('#ovRules'); },
    rulesSearch: function () { $('#ruleSearch').value = ''; renderRules(''); openOverlay('#ovRules'); $('#ruleSearch').focus(); },
    lang: function (b) { I18N.setLang(b.dataset.l); },
    quickRule: function (b) { $('#ruleSearch').value = b.dataset.q; renderRules(b.dataset.q); },
    botLevel: function (b) { var v = S.view, p = v && v.players[+b.dataset.i]; if (!p) return; var k = Math.max(0, Math.min(2, LEVELS.indexOf(p.level || 'normal') + (+b.dataset.d))); send({ t: 'botLevel', i: +b.dataset.i, v: LEVELS[k] }); },
    color: function () {
      var v = S.view, cs = window.DuelloCore.COLORS, mine = v.players[v.me].hue, used = v.players.map(function (p) { return p.hue; });
      for (var k = 1; k <= cs.length; k++) { var c = cs[(cs.indexOf(mine) + k) % cs.length]; if (used.indexOf(c) < 0) { send({ t: 'color', c: c }); return; } }
    },
    pause: function () { send({ t: 'pause', v: true }); },
    resume: function () { send({ t: 'pause', v: false }); },
    close: closeTransient,
    copyCode: function () { copyText(S.view.code, T('Codice copiato.')); },
    copyLink: function () { copyText(publicBase() + '?p=' + S.view.code, T('Invito copiato.')); },
    kick: function (b) { send({ t: 'kick', i: +b.dataset.i }); },
    addBot: function () { send({ t: 'addBot' }); },
    start: function () { send({ t: 'start' }); },
    search: startSearch,
    searchCancel: function () { if (S.search) S.search.cancel(); S.search = null; $('#ovSearch').hidden = true; },
    /* gioco */
    slot: function (b) { showSlot(+b.dataset.s); },
    build: function (b) { move({ t: 'build', slot: +b.dataset.s }); },
    discard: function (b) { move({ t: 'discard', slot: +b.dataset.s }); },
    wonderPick: function () { var w = $('#wpick'); if (w) w.hidden = !w.hidden; },
    buildWonder: function (b) { move({ t: 'wonder', slot: +b.dataset.s, w: b.dataset.w }); },
    draft: function (b) { move({ t: 'draft', w: b.dataset.w }); },
    wonderInfo: function (b) { showWonder(b.dataset.w); },
    tokInfo: function (b) { showToken(b.dataset.t); },
    cardInfo: function (b) { showCardId(b.dataset.id); },
    showCity: function (b, e) { if (e && e.target.closest('.dw[data-w]') && e.target.closest('.cwon')) { showWonder(e.target.closest('.dw[data-w]').dataset.w); return; } showCity(+b.dataset.i); },
    openDiscard: showDiscard,
    ans: function (b) {
      var a = S.view && S.view.ask; if (!a) return;
      var val = b.dataset.v; if (a.type === 'start') val = +val;
      $('#ovAsk').hidden = true; S.askSig = '';
      send({ t: 'move', m: { t: 'answer', v: val } });
    },
    peekBoard: function () { S.peek = true; $('#ovAsk').hidden = true; $('#askBack').hidden = false; },
    unpeek: function () { S.peek = false; $('#askBack').hidden = true; S.askSig = ''; if (S.view) renderAsk(S.view); },
    skipTally: function () { clearTimeout(S.tallyT); $('#ovTally').hidden = true; if (S.view) renderEnd(S.view); },
    rematch: function () { send({ t: 'rematch' }); },
    viewBoard: function () { $('#ovEnd').hidden = true; },
    openSheet: function () { renderSheet(); openOverlay('#ovSheet'); },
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
    if (e.key === 'Escape') { closeTransient(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[role="button"][data-a]')) { e.preventDefault(); e.target.click(); }
  });
  $('#joinForm').addEventListener('submit', function (e) { e.preventDefault(); joinGame($('#codeInput').value); });
  $('#chatForm').addEventListener('submit', function (e) { e.preventDefault(); var i = $('#chatInput'), t = i.value.trim(); if (t) { send({ t: 'chat', text: t }); i.value = ''; } });
  $('#ruleSearch').addEventListener('input', function (e) { renderRules(e.target.value); });
  $('#optTurn').addEventListener('change', function (e) { send({ t: 'opt', k: 'turnSeconds', v: +e.target.value }); });
  $('#optFirst').addEventListener('change', function (e) { send({ t: 'opt', k: 'first', v: e.target.value }); });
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
  /* nella pagina iniziale: un ventaglio di tre prodigi */
  function renderHero() {
    var ids = ['w-faro', 'w-ziggurat', 'w-gigante'];
    $('#homeHero').innerHTML = ids.map(function (id, i) { return A.wonderHTML(id, { attrs: ' style="--k:' + (i - 1) + '"' }); }).join('');
    A.paintArts($('#homeHero'));
  }
  function boot() {
    $$('.torn').forEach(tear);
    $('#icChat').innerHTML = ICON.chat; $('#icSheet').innerHTML = ICON.sheet; $('#icRules').innerHTML = ICON.book; $('#icMenu').innerHTML = ICON.menu;
    $('#icPause').innerHTML = ICON.pause; $('#icVoice').innerHTML = ICON.mic; $('#icDiscard').innerHTML = ICON.discard;
    renderHero();
    I18N.applyStatic(); renderLangPick(); renderQuick();
    $('#emotes').innerHTML = ['😂', '😱', '🔥', '👏', '🏛️', '⚔️', '🔬', '🙏'].map(function (e) { return '<button data-a="emote" data-e="' + e + '" aria-label="' + T('Reazione {e}', { e: e }) + '">' + e + '</button>'; }).join('');
    if (PREVIEW) { $('#previewNote').hidden = false; $('#createBtn').hidden = true; $('#joinForm').hidden = true; $('#orLine').hidden = true; $('#searchBtn').hidden = true; }
    renderProfileChip();
    var m = /[?&]p=([0-9A-Za-z]{5})/.exec(location.search);
    if (m) $('#codeInput').value = m[1].toUpperCase();
    renderResumeBox();
    if (window.Hub) window.Hub.init('duello');
    LudoProfile.init({ game: 'duello', onChange: profileChanged });
    if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname !== 'localhost' && !window.Capacitor && !PREVIEW) navigator.serviceWorker.register('sw.js').catch(function () {});
  }
  boot();
})();
