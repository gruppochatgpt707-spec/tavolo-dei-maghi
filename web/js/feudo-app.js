/* Il Feudo: interfaccia. Stessa struttura del tavolo dei Maghi (home, sala, partita, finestre), tavolo di tessere al posto delle carte. */
(function () {
  'use strict';
  var F = window.Feudo, A = window.FeudoArt, N = window.Net, PR = window.Profile, SND = window.Sound;
  var PREVIEW = !!window.__PREVIEW__;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem('feudo_' + k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('feudo_' + k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem('feudo_' + k); } catch (e) {} }
  };
  try { localStorage.setItem('tavolo_lastgame', 'feudo'); } catch (e) {}
  var ICON = {
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    micoff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 9v2a3 3 0 0 0 5 2.2M15 10V6a3 3 0 0 0-5.7-1.3M5 11a7 7 0 0 0 11.5 5.3M19 11a7 7 0 0 1-.6 2.8M12 18v3M3 3l18 18"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/></svg>',
    sheet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h14v18H5zM5 9h14M5 15h14M12 3v18"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5ZM12 6v14"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    tiles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><path d="M13 17h8M17 13v8"/></svg>',
    fit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    rotL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4"/></svg>',
    rotR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v4h-4"/></svg>'
  };
  var EXPS = [
    { k: 'river', name: 'Il fiume', d: '12 tessere di fiume aprono la partita al posto della tessera iniziale.', tile: 'R3' },
    { k: 'inns', name: 'Locande e cattedrali', d: '18 tessere, il seguace grande e un sesto giocatore.', tile: 'I1' },
    { k: 'traders', name: 'Mercanti e costruttori', d: '24 tessere con merci, il costruttore e il maiale.', tile: 'T7' },
    { k: 'king', name: 'Il re e il brigante', d: 'Premi a chi completa la città e la strada più grandi.', tile: 'C' },
    { k: 'abbey', name: 'L\'abbazia', d: 'Ognuno ha una tessera abbazia da incastrare in un buco.', tile: 'AB' }
  ];
  var KIND_NAME = { n: 'Seguace', big: 'Seguace grande', b: 'Costruttore', pig: 'Maiale' };
  var FEAT_NAME = { city: 'città', road: 'strada', cloister: 'monastero', field: 'prato' };

  var S = {
    view: null, token: null, code: null, core: null, link: null, voice: null, name: '',
    chat: [], unread: 0, avatars: {}, timerAt: 0, timeLeft: null, timeTotal: 0, tickSec: null, speaking: {}, voiceAskTakeover: null,
    sel: null, abbeyMode: false, fsel: null, fkind: 'n', seenEv: 0, boardSig: '', recorded: {},
    statTab: (function () { try { var t = localStorage.getItem('feudo_stattab'); return ['all', 'humans', 'mixed', 'bots'].indexOf(t) >= 0 ? t : 'all'; } catch (e) { return 'all'; } })()
  };
  if (window.__TEST__) window.__S = S;
  function sfx(n, d) { SND.sfx(n, d); }

  /* ------------ Avatar ------------ */
  function avOf(p) {
    if (!p) return PR.avatarURL('p:monella');
    var av = S.avatars[p.pid];
    if (!av && S.view && p === S.view.players[S.view.me]) av = PR.get().av;
    return PR.avatarURL(av || 'p:monella');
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
  function autoText(a) { return a.expired ? T('Tempo scaduto: la tessera di {n} è stata posata in automatico.', { n: a.who }) : T('{n} è assente: la sua tessera è stata posata in automatico.', { n: a.who }); }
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
      roomKey: function () { return S.code && S.code !== 'SOLO' ? 'feudo-' + S.code : null; },
      onSpeaking: applySpeaking,
      onChange: function () { renderVoice(); renderVoiceIcon(); SND.duck(!!(S.voice && S.voice.on)); },
      onBlocked: function () { $('#audioUnlock').hidden = false; }
    });
  }
  function hostCore(code, token, solo) {
    return new window.FeudoCore({ code: code, token: token, out: hostOut, solo: solo, persist: function (d) { if (d) store.set('host', d); else store.del('host'); } });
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
    if (match && match.opts) Object.keys(match.opts).forEach(function (k) { S.core.opts[k] = !!match.opts[k]; });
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
  function expSuffix(o) { return EXPS.map(function (e) { return o[e.k] ? e.k[0] : '-'; }).join('') + (o.noFarmers ? 'n' : ''); }
  function startSearch() {
    var name = nameOrAsk();
    if (!name) return;
    if (PREVIEW) { homeMsg(T('Dall\'anteprima non si può cercare online. Usa il sito o l\'app.')); return; }
    homeMsg('');
    var saved = store.get('search_opts') || {};
    $('#searchExps').innerHTML = expHTML(saved, true, 's');
    $('#searchSetup').hidden = false; $('#searchRun').hidden = true;
    openOverlay('#ovSearch');
  }
  function beginSearch() {
    var name = nameOrAsk();
    if (!name) return;
    var vo = {};
    EXPS.forEach(function (e) { vo[e.k] = !!($('#s-' + e.k) && $('#s-' + e.k).checked); });
    store.set('search_opts', vo);
    $('#searchSetup').hidden = true; $('#searchRun').hidden = false;
    $('#searchList').innerHTML = ''; $('#searchText').textContent = T('Cerco altri giocatori che stanno cercando una partita in questo momento…');
    var names = EXPS.filter(function (e) { return vo[e.k]; }).map(function (e) { return T(e.name); });
    $('#searchVar').textContent = names.length ? T('Espansioni: ') + names.join(', ') + '.' : T('Solo il gioco base.');
    $('#searchNow').disabled = true;
    S.search = new window.Match.Search({ name: name, av: PR.get().av, room: '-' + expSuffix(vo), min: 2, max: vo.inns ? 6 : 5 }, {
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
    if (m.why === 'full') return homeMsg(T('Il tavolo è al completo: massimo {n} giocatori.', { n: m.max || 5 }));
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
    S.sel = null; S.fsel = null; S.abbeyMode = false; S.seenEv = 0; S.boardSig = ''; fx = []; glows = []; drops = {};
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
  function showScreen(id) { ['home', 'lobby', 'game'].forEach(function (x) { $('#' + x).hidden = x !== id; }); if (id === 'game') resizeBoard(); }
  function applyView(v) {
    clearTimeout(S.joinTimer);
    unbusy();
    var prev = S.view;
    S.view = v;
    S.timerAt = performance.now(); S.timeLeft = v.timeLeft; S.timeTotal = v.timeTotal;
    if (S.link && !S.core && !prev) store.set('client', { code: v.code, token: S.token, name: S.name, at: Date.now() });
    if (v.phase === 'lobby') {
      showScreen('lobby'); $('#ovEnd').hidden = true;
      renderLobby(v);
      S.seenEv = 0; S.boardSig = ''; S.sel = null; S.fsel = null;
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
    var active = left !== null && (v.phase === 'place' || v.phase === 'follower');
    fuse.style.width = active && S.timeTotal ? (left / S.timeTotal * 100) + '%' : '0%';
    fuse.parentNode.classList.toggle('urgent', active && left < 10000);
    var tt = $('#dockTime'); if (tt) tt.textContent = active ? clockText(left) : '';
    if (active && v.turn === v.me) { var sec = Math.ceil(left / 1000); if (sec <= 5 && sec > 0 && sec !== S.tickSec) { S.tickSec = sec; sfx('tick'); } }
  }, 200);

  /* ------------ Sala d'attesa ------------ */
  var LEVELS = ['easy', 'normal', 'hard'], LEVEL_NAMES = { easy: 'Facile', normal: 'Medio', hard: 'Difficile' };
  function expHTML(o, enabled, pre) {
    return EXPS.map(function (e) {
      return '<label class="exp' + (o[e.k] ? ' on' : '') + '"><input type="checkbox" id="' + pre + '-' + e.k + '" data-exp="' + e.k + '"' + (o[e.k] ? ' checked' : '') + (enabled ? '' : ' disabled') + '>' +
        '<img src="' + A.thumb(e.tile, 0, 72) + '" alt=""><span><b>' + esc(T(e.name)) + '</b><small>' + esc(T(e.d)) + '</small></span></label>';
    }).join('');
  }
  function renderLobby(v) {
    $('#codeCells').innerHTML = v.code.split('').map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('');
    $('#codeBox').hidden = v.solo; $('#lobbySub').hidden = v.solo;
    $('#pCount').textContent = T('{n} di {m}', { n: v.players.length, m: v.max });
    $('#pList').innerHTML = v.players.map(function (p, i) {
      var tag = [];
      if (i === 0) tag.push(T('gioca per primo'));
      if (p.isHost && !v.solo) tag.push(T('ha creato la partita'));
      if (p.bot) tag.push(T('bot') + ' · ' + T(LEVEL_NAMES[p.level || 'normal']));
      if (i === v.me) tag.push(T('tu'));
      var tools = '';
      if (v.amHost) {
        tools = '<button class="mini" data-a="move" data-i="' + i + '" data-d="-1" aria-label="' + T('Sposta {n} su', { n: esc(p.name) }) + '"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
          '<button class="mini" data-a="move" data-i="' + i + '" data-d="1" aria-label="' + T('Sposta {n} giù', { n: esc(p.name) }) + '"' + (i === v.players.length - 1 ? ' disabled' : '') + '>↓</button>';
        if (!p.isHost) tools += '<button class="mini" data-a="kick" data-i="' + i + '" aria-label="' + T('Togli {n}', { n: esc(p.name) }) + '">×</button>';
      }
      var lvl = '';
      if (p.bot && v.amHost) {
        var li = LEVELS.indexOf(p.level || 'normal');
        lvl = '<span class="lvl" role="group" aria-label="' + T('Livello di {n}', { n: esc(p.name) }) + '"><button class="mini" data-a="botLevel" data-i="' + i + '" data-d="-1" aria-label="' + T('Più facile') + '"' + (li === 0 ? ' disabled' : '') + '>−</button>' +
          '<span class="pips" aria-hidden="true">' + LEVELS.map(function (l, k) { return '<i class="' + (k <= li ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
          '<button class="mini" data-a="botLevel" data-i="' + i + '" data-d="1" aria-label="' + T('Più difficile') + '"' + (li === LEVELS.length - 1 ? ' disabled' : '') + '>+</button></span>';
      }
      var sw = '<button class="swatch" ' + (i === v.me ? 'data-a="color" ' : 'disabled ') + 'style="--c:' + p.hue + '" aria-label="' + T('Colore') + '"><img src="' + A.figureURL(p.hue, 'n', 40) + '" alt=""></button>';
      return '<li style="--hue:' + p.hue + '">' + sw + imgTag(p) + '<span class="pn">' + esc(p.name) + '<small>' + tag.join(', ') + '</small>' + lvl + '</span>' + tools + '</li>';
    }).join('');
    $('#seatTools').hidden = !v.amHost;
    var sig = JSON.stringify(v.opts) + v.amHost + I18N.lang;
    if ($('#expList').dataset.sig !== sig) { $('#expList').innerHTML = expHTML(v.opts, v.amHost, 'o'); $('#expList').dataset.sig = sig; }
    $('#optNoFarm').checked = !!v.opts.noFarmers; $('#optNoFarm').disabled = !v.amHost;
    $('#optTurn').value = String(v.opts.turnSeconds); $('#optTurn').disabled = !v.amHost;
    $('#startBtn').hidden = !v.amHost;
    $('#startBtn').disabled = v.players.length < 2;
    $('#startBtn').textContent = v.players.length < 2 ? T('Servono almeno 2 giocatori') : T('Inizia la partita');
    $('#waitMsg').textContent = S.matched ? T('Partita trovata con la ricerca globale: inizia da sola appena arrivano tutti.') : v.amHost ? '' : T('In attesa che chi ha creato la partita la faccia iniziare.');
    if (S.matched) $('#startBtn').hidden = true;
    $('#lobbyVoiceBox').hidden = v.solo;
  }

  /* ------------ Tavolo: disegno con zoom e spostamento ------------ */
  var cv = $('#board'), ctx = cv.getContext('2d'), DPR = 1, W = 0, H = 0, TS = 92;
  var cam = { x: 0, y: 0, z: 1, tx: null, ty: null, tz: null };
  var fx = [], glows = [], drops = {}, dirty = true, bgPat = null;
  function isWide() { return window.innerWidth >= 900 && window.innerHeight >= 560; }
  function area() {
    var top = 52, bottom = 0, left = 0;
    var dock = $('#dock'), lords = $('#lords');
    if (isWide()) { left = lords.offsetWidth + 18; bottom = dock.offsetHeight + 16; }
    else { top = 52 + lords.offsetHeight + 6; bottom = dock.offsetHeight + 12; }
    return { l: left, t: top, r: W, b: H - bottom, cx: (left + W) / 2, cy: (top + H - bottom) / 2, w: W - left, h: H - bottom - top };
  }
  function resizeBoard() {
    DPR = Math.min(2.5, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    document.body.classList.toggle('wide', isWide());
    dirty = true;
  }
  function w2s(wx, wy) { var a = area(), s = TS * cam.z; return [a.cx + (wx - cam.x) * s, a.cy + (wy - cam.y) * s]; }
  if (window.__TEST__) window.__w2s = function (x, y) { return w2s(x, y); };
  function s2w(sx, sy) { var a = area(), s = TS * cam.z; return [(sx - a.cx) / s + cam.x, (sy - a.cy) / s + cam.y]; }
  function bucket(px) { return px <= 110 ? 128 : px <= 230 ? 256 : 512; }
  function boardBox(v, extra) {
    var xs = [], ys = [];
    (v.board || []).forEach(function (b) { xs.push(b[1]); ys.push(b[2]); });
    (extra || []).forEach(function (c) { xs.push(c[0]); ys.push(c[1]); });
    if (!xs.length) return { x0: 0, x1: 0, y0: 0, y1: 0 };
    return { x0: Math.min.apply(null, xs), x1: Math.max.apply(null, xs), y0: Math.min.apply(null, ys), y1: Math.max.apply(null, ys) };
  }
  function fit(instant) {
    var v = S.view; if (!v || !v.board) return;
    var b = boardBox(v, v.legal), a = area();
    var bw = b.x1 - b.x0 + 1.6, bh = b.y1 - b.y0 + 1.6;
    var z = Math.max(0.32, Math.min(1.35, Math.min(a.w / (bw * TS), a.h / (bh * TS))));
    goTo((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, z, instant);
  }
  function goTo(x, y, z, instant) {
    if (instant) { cam.x = x; cam.y = y; cam.z = z; cam.tx = null; }
    else { cam.tx = x; cam.ty = y; cam.tz = z; }
    dirty = true;
  }
  function ensureVisible(x, y) {
    var p = w2s(x, y), a = area(), m = TS * cam.z * 0.7;
    if (p[0] < a.l + m || p[0] > a.r - m || p[1] < a.t + m || p[1] > a.b - m) goTo(x * 0.6 + cam.x * 0.4, y * 0.6 + cam.y * 0.4, cam.z);
  }
  function pattern() {
    if (bgPat) return bgPat;
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var g = c.getContext('2d'), R = Math.random;
    g.fillStyle = '#d9c08b'; g.fillRect(0, 0, 256, 256);
    for (var i = 0; i < 2600; i++) { g.fillStyle = R() < 0.5 ? 'rgba(120,80,30,.05)' : 'rgba(255,245,210,.06)'; g.fillRect(R() * 256, R() * 256, 1 + R() * 3, 1 + R() * 2); }
    for (var j = 0; j < 40; j++) { g.strokeStyle = 'rgba(110,70,30,.05)'; g.lineWidth = 1; g.beginPath(); var y = R() * 256; g.moveTo(0, y); g.bezierCurveTo(80, y + R() * 20 - 10, 170, y + R() * 20 - 10, 256, y); g.stroke(); }
    bgPat = ctx.createPattern(c, 'repeat');
    return bgPat;
  }
  function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function compass(c, x, y, r) {
    c.save(); c.translate(x, y); r = Math.min(r, 260); c.globalAlpha = 0.1; c.strokeStyle = '#5a3517'; c.fillStyle = '#5a3517'; c.lineWidth = 1.4;
    c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, r * 0.82, 0, 7); c.stroke();
    for (var i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); c.beginPath(); c.moveTo(0, -r * (i % 2 ? 0.6 : 1.12)); c.lineTo(r * 0.1, 0); c.lineTo(-r * 0.1, 0); c.closePath(); i % 2 ? c.stroke() : c.fill(); c.restore(); }
    c.restore();
  }
  function hexA(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function draw(now) {
    var v = S.view;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = pattern();
    var s = TS * cam.z, o = w2s(0, 0);
    ctx.save(); ctx.translate(o[0] % 256, o[1] % 256); ctx.fillRect(-256, -256, W + 512, H + 512); ctx.restore();
    var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(70,40,10,.38)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    if (!v || !v.board) return;
    compass(ctx, o[0], o[1] - s * 0.05, s * 1.9);
    var me = v.players[v.me], myTurn = v.turn === v.me && (v.phase === 'place' || v.phase === 'follower') && !v.paused, col = v.players[v.turn] ? v.players[v.turn].hue : '#e3b455';
    /* tessere */
    v.board.forEach(function (b) {
      var p = w2s(b[1], b[2]), k = b[1] + ',' + b[2];
      if (p[0] < -s || p[0] > W + s || p[1] < -s || p[1] > H + s) return;
      var d = drops[k], sc = 1, al = 1;
      if (d) { var t = Math.min(1, (now - d) / 320); sc = 1 + 0.18 * (1 - t) * (1 - t); al = Math.min(1, t * 2.2); if (t >= 1) delete drops[k]; else dirty = true; }
      ctx.save(); ctx.globalAlpha = al; ctx.translate(p[0], p[1]);
      ctx.fillStyle = 'rgba(50,28,8,.35)'; ctx.fillRect(-s / 2 + s * 0.04, -s / 2 + s * 0.05, s, s);
      ctx.scale(sc, sc);
      ctx.drawImage(A.tileCanvas(b[0], bucket(s * DPR), b[3]), -s / 2, -s / 2, s, s);
      ctx.restore();
    });
    ctx.lineWidth = Math.max(1, s * 0.012); ctx.strokeStyle = 'rgba(40,25,10,.35)';
    v.board.forEach(function (b) { var p = w2s(b[1], b[2]); if (p[0] > -s && p[0] < W + s && p[1] > -s && p[1] < H + s) ctx.strokeRect(p[0] - s / 2, p[1] - s / 2, s, s); });
    /* bagliore delle città e strade appena completate */
    glows = glows.filter(function (gl) {
      var t = (now - gl.t0) / 1600; if (t > 1) return false;
      dirty = true;
      ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, t * 1.2)) * 0.55;
      gl.tiles.forEach(function (k) { var xy = k.split(',').map(Number), p = w2s(xy[0], xy[1]); ctx.fillStyle = hexA(gl.color, 0.55); ctx.fillRect(p[0] - s / 2, p[1] - s / 2, s, s); });
      ctx.restore();
      return true;
    });
    /* ultima tessera */
    if (v.last) {
      var lb = v.board.filter(function (b) { return b[1] + ',' + b[2] === v.last; })[0];
      if (lb) {
        var lp = w2s(lb[1], lb[2]), lastBy = v.lastBy !== undefined ? v.lastBy : null;
        ctx.save(); ctx.lineWidth = Math.max(2, s * 0.045); ctx.strokeStyle = 'rgba(255,233,173,.95)'; ctx.shadowColor = 'rgba(255,220,120,.9)'; ctx.shadowBlur = s * 0.18;
        roundRect(ctx, lp[0] - s / 2 + 1, lp[1] - s / 2 + 1, s - 2, s - 2, s * 0.05); ctx.stroke(); ctx.restore();
      }
    }
    /* pedine */
    v.board.forEach(function (b) {
      if (!b[4].length) return;
      var rd = F.rot(b[0], b[3]);
      b[4].forEach(function (m) {
        var sp = rd.spots[m[0]], p = w2s(b[1] + sp[0], b[2] + sp[1]), kind = rd.feats[m[0]].k, pl = v.players[m[1]];
        A.figure(ctx, p[0], p[1], s * (m[2] === 'pig' ? 0.34 : 0.3), pl ? pl.hue : '#888', m[2], kind === 'field' && m[2] !== 'pig');
      });
    });
    /* turno: caselle possibili, tessera in prova, segnaposto per i seguaci */
    if (myTurn && v.phase === 'place') {
      var pulse = 0.5 + 0.5 * Math.sin(now / 320); dirty = true;
      var cells = S.abbeyMode ? (v.abbeyLegal || []) : (v.legal || []);
      cells.forEach(function (c) {
        if (S.sel && S.sel.x === c[0] && S.sel.y === c[1]) return;
        var p = w2s(c[0], c[1]);
        ctx.save(); ctx.fillStyle = hexA(me.hue, 0.12 + pulse * 0.1); roundRect(ctx, p[0] - s * 0.46, p[1] - s * 0.46, s * 0.92, s * 0.92, s * 0.08); ctx.fill();
        ctx.setLineDash([s * 0.08, s * 0.06]); ctx.lineWidth = Math.max(1.5, s * 0.025); ctx.strokeStyle = hexA(me.hue, 0.65 + pulse * 0.3); ctx.stroke(); ctx.restore();
      });
      if (S.sel) {
        var gp = w2s(S.sel.x, S.sel.y), gid = S.abbeyMode ? 'AB' : v.cur, gr = S.abbeyMode ? 0 : S.sel.r;
        ctx.save(); ctx.translate(gp[0], gp[1]);
        ctx.shadowColor = hexA(me.hue, 0.9); ctx.shadowBlur = s * 0.3;
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-s / 2, -s / 2, s, s); ctx.shadowBlur = 0;
        ctx.globalAlpha = 0.93; ctx.drawImage(A.tileCanvas(gid, bucket(s * DPR), gr), -s / 2, -s / 2, s, s); ctx.globalAlpha = 1;
        ctx.restore();
        ctx.save(); ctx.lineWidth = Math.max(2, s * 0.04); ctx.strokeStyle = me.hue; roundRect(ctx, gp[0] - s / 2, gp[1] - s / 2, s, s, s * 0.04); ctx.stroke(); ctx.restore();
        var nr = S.abbeyMode ? 1 : rotsAt(S.sel.x, S.sel.y).length;
        if (nr > 1) { ctx.save(); ctx.fillStyle = 'rgba(30,20,8,.75)'; ctx.beginPath(); ctx.arc(gp[0] + s * 0.38, gp[1] - s * 0.38, s * 0.13, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffe9ad'; ctx.lineWidth = Math.max(1.5, s * 0.02); ctx.beginPath(); ctx.arc(gp[0] + s * 0.38, gp[1] - s * 0.38, s * 0.07, -2.6, 1.8); ctx.stroke(); ctx.restore(); }
      }
    }
    if (myTurn && v.phase === 'follower' && v.fopts) {
      var lt = v.board.filter(function (b) { return b[1] + ',' + b[2] === v.last; })[0];
      if (lt) {
        var rd2 = F.rot(lt[0], lt[3]), pul = 0.5 + 0.5 * Math.sin(now / 280); dirty = true;
        v.fopts.forEach(function (o) {
          if (o.kinds.indexOf(S.fkind) < 0) return;
          var sp = rd2.spots[o.f], p = w2s(lt[1] + sp[0], lt[2] + sp[1]), on = S.fsel && S.fsel.f === o.f;
          if (on) { ctx.save(); ctx.globalAlpha = 0.92; A.figure(ctx, p[0], p[1], s * 0.32, me.hue, S.fkind, rd2.feats[o.f].k === 'field' && S.fkind !== 'pig'); ctx.restore(); return; }
          ctx.save(); ctx.beginPath(); ctx.arc(p[0], p[1], s * (0.1 + pul * 0.02), 0, 7); ctx.fillStyle = hexA(me.hue, 0.55); ctx.fill();
          ctx.lineWidth = Math.max(2, s * 0.03); ctx.strokeStyle = '#fff8e2'; ctx.stroke(); ctx.restore();
        });
      }
    }
    /* punti che salgono */
    fx = fx.filter(function (e) {
      var t = (now - e.t0) / e.dur; if (t > 1) return false; if (t < 0) { dirty = true; return true; }
      dirty = true;
      var p = w2s(e.x, e.y), rise = t * s * 0.6, a = t < 0.15 ? t / 0.15 : t > 0.7 ? (1 - t) / 0.3 : 1;
      ctx.save(); ctx.globalAlpha = a; ctx.font = '700 ' + Math.round(Math.max(18, s * 0.34)) + 'px TdmAlmendra, Almendra, Georgia, serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(30,18,6,.85)'; ctx.strokeText(e.text, p[0], p[1] - rise);
      ctx.fillStyle = e.color; ctx.fillText(e.text, p[0], p[1] - rise); ctx.restore();
      return true;
    });
  }
  function frame(now) {
    if (cam.tx !== null) {
      cam.x += (cam.tx - cam.x) * 0.16; cam.y += (cam.ty - cam.y) * 0.16; cam.z += (cam.tz - cam.z) * 0.16;
      if (Math.abs(cam.tx - cam.x) < 0.002 && Math.abs(cam.ty - cam.y) < 0.002 && Math.abs(cam.tz - cam.z) < 0.002) { cam.x = cam.tx; cam.y = cam.ty; cam.z = cam.tz; cam.tx = null; }
      dirty = true;
    }
    if (dirty && !$('#game').hidden) { dirty = false; draw(now); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* gesti: trascinare, pizzicare, rotella, tocco */
  var ptrs = {}, gest = null;
  cv.addEventListener('pointerdown', function (e) {
    cv.setPointerCapture(e.pointerId);
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(ptrs);
    if (ids.length === 1) gest = { kind: 'pan', sx: e.clientX, sy: e.clientY, cx: cam.x, cy: cam.y, moved: false };
    else if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; gest = { kind: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.z, m: s2w((a.x + b.x) / 2, (a.y + b.y) / 2) }; }
    cam.tx = null;
  });
  cv.addEventListener('pointermove', function (e) {
    if (!ptrs[e.pointerId]) return;
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (!gest) return;
    if (gest.kind === 'pan') {
      var dx = e.clientX - gest.sx, dy = e.clientY - gest.sy;
      if (!gest.moved && Math.hypot(dx, dy) > 7) gest.moved = true;
      if (gest.moved) { cam.x = gest.cx - dx / (TS * cam.z); cam.y = gest.cy - dy / (TS * cam.z); dirty = true; }
    } else {
      var ids = Object.keys(ptrs); if (ids.length < 2) return;
      var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
      cam.z = Math.max(0.3, Math.min(2.6, gest.z * d / gest.d));
      var mw = s2w((a.x + b.x) / 2, (a.y + b.y) / 2);
      cam.x += gest.m[0] - mw[0]; cam.y += gest.m[1] - mw[1]; dirty = true;
    }
  });
  function endPtr(e) {
    if (!ptrs[e.pointerId]) return;
    delete ptrs[e.pointerId];
    if (gest && gest.kind === 'pan' && !gest.moved && e.type === 'pointerup') tapAt(e.clientX, e.clientY);
    if (!Object.keys(ptrs).length) gest = null;
    else if (gest && gest.kind === 'pinch') { var id = Object.keys(ptrs)[0]; gest = { kind: 'pan', sx: ptrs[id].x, sy: ptrs[id].y, cx: cam.x, cy: cam.y, moved: true }; }
  }
  cv.addEventListener('pointerup', endPtr); cv.addEventListener('pointercancel', endPtr);
  cv.addEventListener('wheel', function (e) {
    e.preventDefault();
    var before = s2w(e.clientX, e.clientY);
    cam.z = Math.max(0.3, Math.min(2.6, cam.z * Math.exp(-e.deltaY * 0.0015)));
    var after = s2w(e.clientX, e.clientY);
    cam.x += before[0] - after[0]; cam.y += before[1] - after[1]; cam.tx = null; dirty = true;
  }, { passive: false });
  function rotsAt(x, y) { var v = S.view, c = (v.legal || []).filter(function (c) { return c[0] === x && c[1] === y; })[0]; return c ? c[2] : []; }
  function tapAt(sx, sy) {
    var v = S.view; if (!v || v.turn !== v.me || v.paused) return;
    var w = s2w(sx, sy);
    if (v.phase === 'place') {
      var x = Math.round(w[0]), y = Math.round(w[1]);
      if (S.abbeyMode) {
        if ((v.abbeyLegal || []).some(function (c) { return c[0] === x && c[1] === y; })) { S.sel = { x: x, y: y, r: 0 }; sfx('select'); }
        else if (S.sel) S.sel = null;
      } else {
        var rots = rotsAt(x, y);
        if (rots.length) {
          if (S.sel && S.sel.x === x && S.sel.y === y) rotate(1);
          else { var keep = S.sel && rots.indexOf(S.sel.r) >= 0 ? S.sel.r : rots[0]; S.sel = { x: x, y: y, r: keep }; sfx('select'); }
        } else if (S.sel && (x !== S.sel.x || y !== S.sel.y)) { S.sel = null; }
      }
      dirty = true; renderDock(v);
    } else if (v.phase === 'follower' && v.fopts) {
      var lt = v.board.filter(function (b) { return b[1] + ',' + b[2] === v.last; })[0];
      if (!lt) return;
      var rd = F.rot(lt[0], lt[3]), best = null, bd = 0.3;
      v.fopts.forEach(function (o) { if (o.kinds.indexOf(S.fkind) < 0) return; var sp = rd.spots[o.f], d = Math.hypot(w[0] - lt[1] - sp[0], w[1] - lt[2] - sp[1]); if (d < bd) { bd = d; best = o; } });
      if (best) { S.fsel = S.fsel && S.fsel.f === best.f ? null : { f: best.f }; sfx('select'); dirty = true; renderDock(v); }
    }
  }
  function rotate(d) {
    var v = S.view; if (!S.sel || S.abbeyMode) return;
    var rots = rotsAt(S.sel.x, S.sel.y); if (rots.length < 2) return;
    var i = rots.indexOf(S.sel.r); S.sel.r = rots[(i + d + rots.length) % rots.length];
    sfx('rotate'); dirty = true; renderDock(v);
  }
  document.addEventListener('keydown', function (e) {
    var v = S.view; if (!v || $('#game').hidden || v.turn !== v.me || document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.key === 'r' || e.key === 'R') rotate(e.shiftKey ? -1 : 1);
    if (e.key === 'Enter') { if (v.phase === 'place' && S.sel) ACTIONS.confirmTile(); else if (v.phase === 'follower') ACTIONS.confirmFol(); }
  });

  /* ------------ Partita: barra dei giocatori, pannello in basso, effetti ------------ */
  function renderGame(v, prev, fresh) {
    var sig = v.board.length + '|' + v.turnNo;
    if (sig !== S.boardSig) {
      var prevKeys = {};
      if (prev && prev.board) prev.board.forEach(function (b) { prevKeys[b[1] + ',' + b[2]] = 1; });
      var added = v.board.filter(function (b) { return !prevKeys[b[1] + ',' + b[2]]; });
      if (!fresh && added.length && added.length < 4) { added.forEach(function (b) { drops[b[1] + ',' + b[2]] = performance.now(); ensureVisible(b[1], b[2]); }); sfx('tile'); }
      if (prev && prev.board && prev.phase === 'follower' && !fresh) {
        var meeplesBefore = prev.board.reduce(function (a, b) { return a + b[4].length; }, 0), after = v.board.reduce(function (a, b) { return a + b[4].length; }, 0);
        if (after > meeplesBefore) sfx('meeple', 0.05);
      }
      S.boardSig = sig;
      if (v.turn !== (prev && prev.turn) || v.turnNo !== (prev && prev.turnNo)) { S.sel = null; S.fsel = null; S.abbeyMode = false; }
    }
    if (v.phase === 'follower' && v.turn === v.me && v.fopts) {
      var kinds = availableKinds(v);
      if (kinds.indexOf(S.fkind) < 0) S.fkind = kinds[0] || 'n';
    }
    if (fresh) { setTimeout(function () { fit(true); }, 30); }
    else if (v.turn === v.me && v.phase === 'place' && !(prev && prev.turn === v.me && prev.phase === 'place')) setTimeout(function () { var b = boardBox(v, v.legal), a = area(); var p0 = w2s(b.x0, b.y0), p1 = w2s(b.x1, b.y1); if (p0[0] < a.l || p1[0] > a.r || p0[1] < a.t || p1[1] > a.b) fit(false); }, 60);
    renderLords(v); renderTop(v); renderDock(v); renderPause(v);
    runEvents(v, fresh);
    if (v.turn === v.me && v.phase === 'place' && !(prev && prev.turn === v.me && prev.phase === 'place' && prev.turnNo === v.turnNo) && !fresh) yourTurn();
    if (!$('#ovSheet').hidden) renderSheet();
    if (!$('#ovLeft').hidden) renderLeft();
    if (v.phase === 'gameOver' && (!prev || prev.phase !== 'gameOver')) {
      var finals = (v.events || []).filter(function (e) { return e.final && e.id > (S.endEv || 0); }).length;
      setTimeout(function () { renderEnd(v); }, fresh ? 100 : Math.min(6000, 900 + finals * 420));
      recordStats(v);
    }
    dirty = true;
  }
  function availableKinds(v) { var k = []; (v.fopts || []).forEach(function (o) { o.kinds.forEach(function (x) { if (k.indexOf(x) < 0) k.push(x); }); }); return ['n', 'big', 'b', 'pig'].filter(function (x) { return k.indexOf(x) >= 0; }); }
  function figs(p, v) {
    var out = '<span class="fg"><img src="' + A.figureURL(p.hue, 'n', 36) + '" alt="">' + p.meeples + '</span>';
    if (v.gopts && v.gopts.inns) out += '<span class="fg' + (p.big ? '' : ' used') + '"><img src="' + A.figureURL(p.hue, 'big', 36) + '" alt="' + T('Seguace grande') + '"></span>';
    if (v.gopts && v.gopts.traders) out += '<span class="fg' + (p.builder ? '' : ' used') + '"><img src="' + A.figureURL(p.hue, 'b', 36) + '" alt="' + T('Costruttore') + '"></span><span class="fg' + (p.pig ? '' : ' used') + '"><img src="' + A.figureURL(p.hue, 'pig', 36) + '" alt="' + T('Maiale') + '"></span>';
    if (v.gopts && v.gopts.abbey) out += '<span class="fg ab' + (p.abbey ? '' : ' used') + '" title="' + T('Abbazia') + '"><img src="' + A.thumb('AB', 0, 36) + '" alt="' + T('Abbazia') + '"></span>';
    return out;
  }
  function renderLords(v) {
    var html = v.players.map(function (p, i) {
      var cls = 'lord' + (i === v.turn && v.phase !== 'gameOver' ? ' turn' : '') + (i === v.me ? ' me' : '') + (!p.connected && !p.bot ? ' away' : '');
      var goods = '';
      if (v.gopts && v.gopts.traders && p.goods) goods = '<span class="goods">' + F.GOODS.map(function (gd) { return '<span><img src="' + A.goodIcon(gd, 28) + '" alt="' + T({ wine: 'vino', grain: 'grano', cloth: 'stoffa' }[gd]) + '">' + p.goods[gd] + '</span>'; }).join('') + '</span>';
      var crowns = '';
      if (v.king && v.king.p === i) crowns += '<span class="crown" title="' + T('Re: città più grande') + '">♔</span>';
      if (v.robber && v.robber.p === i) crowns += '<span class="crown" title="' + T('Brigante: strada più lunga') + '">⚔</span>';
      return '<div class="' + cls + '" style="--c:' + p.hue + '" data-peer="' + esc(p.peerId || '') + '">' + imgTag(p, 'lava') + '<div class="lbody"><b class="ln">' + esc(i === v.me ? T('Tu') : p.name) + crowns + '</b><span class="lfig">' + figs(p, v) + '</span>' + goods + '</div><b class="lsc">' + p.score + '</b></div>';
    }).join('');
    $('#lords').innerHTML = html;
    var t = $('#lords .lord.turn'); if (t && t.scrollIntoView && !isWide()) t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function renderTop(v) {
    $('#pileChip').innerHTML = '<img src="' + A.thumb('B', 0, 40) + '" alt=""><b>' + v.pileLeft + '</b><small>' + (v.riverLeft ? T('tessere, {n} del fiume', { n: v.riverLeft }) : T('tessere')) + '</small>';
    var kc = $('#kingChip');
    kc.hidden = !(v.gopts && v.gopts.king);
    if (!kc.hidden) kc.innerHTML = '<span title="' + T('Re: città più grande') + '">♔ ' + (v.king.p >= 0 ? esc(v.players[v.king.p].name) + ' · ' + v.king.size : '–') + '</span><span title="' + T('Brigante: strada più lunga') + '">⚔ ' + (v.robber.p >= 0 ? esc(v.players[v.robber.p].name) + ' · ' + v.robber.len : '–') + '</span>';
  }
  function renderDock(v) {
    var me = v.players[v.me], cur = v.players[v.turn], mine = v.turn === v.me, text = '', act = '';
    var tile = v.phase === 'place' ? (S.abbeyMode && mine ? 'AB' : v.cur) : null;
    $('#dock').style.setProperty('--c', cur ? cur.hue : '#e3b455');
    $('#dock').classList.toggle('mine', mine && v.phase !== 'gameOver');
    if (tile) { $('#curImg').src = A.thumb(tile, mine && S.sel ? S.sel.r : 0, 120); $('#dockTile').hidden = false; }
    else if (v.phase === 'follower' && v.last) { var lb = v.board.filter(function (b) { return b[1] + ',' + b[2] === v.last; })[0]; $('#curImg').src = A.thumb(lb[0], lb[3], 120); $('#dockTile').hidden = false; }
    else $('#dockTile').hidden = true;
    $('#curWho').textContent = cur ? (mine ? T('Tu') : cur.name) : '';
    var time = '<span class="dtime" id="dockTime"></span>';
    if (v.phase === 'gameOver') { text = T('Partita finita.'); act = '<button class="btn gold small" data-a="showEnd">' + T('Risultati') + '</button>'; }
    else if (v.paused) text = T('Partita in pausa.');
    else if (mine && v.phase === 'place') {
      if (v.bonus) text = '<b>' + T('Turno extra del costruttore!') + '</b> ';
      text += S.sel ? T('Toccala di nuovo o usa le frecce per girarla, poi conferma.') : S.abbeyMode ? T('Scegli un buco circondato da quattro tessere per l\'abbazia.') : T('Tocca a te: tocca una casella illuminata per provare la tessera.');
      var nr = S.sel && !S.abbeyMode ? rotsAt(S.sel.x, S.sel.y).length : 0;
      act = '<button class="ic big" data-a="rotL" aria-label="' + T('Ruota a sinistra') + '"' + (nr > 1 ? '' : ' disabled') + '>' + ICON.rotL + '</button>' +
        '<button class="ic big" data-a="rotR" aria-label="' + T('Ruota a destra') + '"' + (nr > 1 ? '' : ' disabled') + '>' + ICON.rotR + '</button>' +
        (v.abbeyLegal && v.abbeyLegal.length ? '<button class="btn ghost small' + (S.abbeyMode ? ' on' : '') + '" data-a="abbey">' + (S.abbeyMode ? T('Torna alla tessera') : T('Usa l\'abbazia')) + '</button>' : '') +
        '<button class="btn gold" data-a="confirmTile"' + (S.sel ? '' : ' disabled') + '>' + T('Posa') + '</button>';
    } else if (mine && v.phase === 'follower') {
      var kinds = availableKinds(v);
      text = S.fsel ? T('Confermi? Puoi anche toccare un altro segnaposto.') : T('Vuoi mettere una pedina sulla tessera? Tocca un segnaposto.');
      if (kinds.length > 1) act += '<span class="kinds">' + kinds.map(function (k) { return '<button class="kind' + (S.fkind === k ? ' on' : '') + '" data-a="fkind" data-k="' + k + '" aria-label="' + T(KIND_NAME[k]) + '" title="' + T(KIND_NAME[k]) + '"><img src="' + A.figureURL(me.hue, k, 44) + '" alt=""></button>'; }).join('') + '</span>';
      act += '<button class="btn ghost" data-a="skipFol">' + T('Nessuna') + '</button><button class="btn gold" data-a="confirmFol"' + (S.fsel ? '' : ' disabled') + '>' + T('Metti') + '</button>';
    } else if (cur) {
      text = v.phase === 'place' ? T('{n} sta scegliendo dove posare la tessera.', { n: esc(cur.name) }) : T('{n} sta decidendo se mettere una pedina.', { n: esc(cur.name) });
      if (v.bonus) text = '<b>' + T('Turno extra del costruttore.') + '</b> ' + text;
    }
    $('#dockText').innerHTML = text + time;
    $('#dockAct').innerHTML = act;
  }
  function renderPause(v) {
    $('#icPause').hidden = !v.canPause;
    var on = !!v.paused, ov = $('#ovPause');
    if (on && ov.hidden) { ov.hidden = false; SND.duck(true); }
    else if (!on && !ov.hidden) { ov.hidden = true; SND.duck(false); }
    document.body.classList.toggle('paused', on);
  }
  function runEvents(v, fresh) {
    var evs = (v.events || []).filter(function (e) { return e.id > S.seenEv; });
    if (!evs.length) return;
    S.seenEv = evs[evs.length - 1].id;
    if (fresh) return;
    var now = performance.now(), k = 0, mineGood = false;
    evs.forEach(function (e) {
      if (e.kind === 'discard') { toast(T('Una tessera non si poteva posare da nessuna parte: è stata scartata.')); return; }
      if (e.kind === 'bonus') { toast(T('{n} ha fatto crescere la costruzione del suo costruttore: gioca ancora!', { n: v.players[e.by].name })); sfx('good'); return; }
      var delay = e.final ? 600 + k * 420 : k * 180; k++;
      var color = e.win && e.win.length === 1 ? v.players[e.win[0]].hue : '#ffe9ad';
      if (e.win && e.win.length) {
        fx.push({ x: e.at[0], y: e.at[1], text: '+' + e.pts, color: e.win.length > 1 ? '#ffe9ad' : A.shade(color, 0.35), t0: now + delay, dur: 1700 });
        glows.push({ tiles: e.tiles || [], color: color, t0: now + delay });
        if (e.win.indexOf(v.me) >= 0) mineGood = true;
      } else glows.push({ tiles: e.tiles || [], color: '#ffffff', t0: now + delay });
      if (e.goods) toast(T('{n} prende le merci della città.', { n: v.players[e.by].name }));
      if (e.crown === 'king') toast(T('{n} completa la città più grande e prende il re.', { n: v.players[e.by].name }));
      if (e.crown === 'robber') toast(T('{n} completa la strada più lunga e prende il brigante.', { n: v.players[e.by].name }));
      if (e.final) S.endEv = Math.max(S.endEv || 0, e.id);
    });
    if (k) setTimeout(function () { sfx(mineGood ? 'good' : 'score'); }, 200);
    dirty = true;
  }
  function yourTurn() { sfx('turn'); SND.vibrate(90); if (document.hidden) flashTitle(); }
  var baseTitle = document.title, titleT = null;
  function flashTitle() { clearInterval(titleT); var on = false; titleT = setInterval(function () { on = !on; document.title = on ? T('Tocca a te!') : baseTitle; if (!document.hidden) { clearInterval(titleT); document.title = baseTitle; } }, 900); }

  /* ------------ Punteggio, tessere rimaste, fine partita ------------ */
  var CATS = [['city', 'Città'], ['road', 'Strade'], ['cloister', 'Monasteri'], ['field', 'Prati'], ['goods', 'Merci'], ['king', 'Re e brigante']];
  function catsFor(v) { return CATS.filter(function (c) { return (c[0] !== 'goods' || (v.gopts && v.gopts.traders)) && (c[0] !== 'king' || (v.gopts && v.gopts.king)) && (c[0] !== 'field' || !(v.gopts && v.gopts.noFarmers)); }); }
  function scoreTable(v) {
    var cats = catsFor(v);
    var head = '<tr><th></th>' + cats.map(function (c) { return '<th>' + T(c[1]) + '</th>'; }).join('') + '<th>' + T('Totale') + '</th></tr>';
    var order = v.players.map(function (p, i) { return i; }).sort(function (a, b) { return v.players[b].score - v.players[a].score; });
    var rows = order.map(function (i) {
      var p = v.players[i];
      return '<tr' + (i === v.me ? ' class="cur"' : '') + '><th style="--c:' + p.hue + '"><span class="dot"></span>' + imgTag(p) + '<span class="nm">' + esc(i === v.me ? T('Tu') : p.name) + '</span></th>' + cats.map(function (c) { return '<td>' + (p.cat ? p.cat[c[0]] : 0) + '</td>'; }).join('') + '<td><b>' + p.score + '</b></td></tr>';
    }).join('');
    return '<table class="scoregrid fscore"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table>';
  }
  function renderSheet() {
    var v = S.view; if (!v || !v.board) { $('#scoreWrap').innerHTML = '<p>' + T('Il punteggio compare quando inizia la partita.') + '</p>'; return; }
    var extra = '';
    if (v.gopts && v.gopts.traders) extra += '<p class="hint">' + T('Merci: a fine partita chi ne ha di più di ciascun tipo prende 10 punti.') + '</p><table class="scoregrid fscore"><thead><tr><th></th>' + F.GOODS.map(function (gd) { return '<th><img class="gi" src="' + A.goodIcon(gd, 32) + '" alt="">' + T({ wine: 'Vino', grain: 'Grano', cloth: 'Stoffa' }[gd]) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      v.players.map(function (p, i) { return '<tr><th style="--c:' + p.hue + '"><span class="dot"></span>' + esc(i === v.me ? T('Tu') : p.name) + '</th>' + F.GOODS.map(function (gd) { return '<td>' + (p.goods ? p.goods[gd] : 0) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    $('#scoreWrap').innerHTML = (v.phase === 'gameOver' ? '' : '<p class="hint">' + T('Punti già assegnati. Città, strade e monasteri non completati, i prati e le merci si contano alla fine.') + '</p>') + scoreTable(v) + extra;
  }
  function renderLeft() {
    var v = S.view; if (!v || !v.left) return;
    var ids = Object.keys(v.left).sort(function (a, b) { return F.ORDER.indexOf(a) - F.ORDER.indexOf(b); });
    $('#leftSub').textContent = T('Restano {n} tessere da pescare. Ti aiuta a capire cosa può ancora uscire.', { n: v.pileLeft });
    $('#leftGrid').innerHTML = ids.map(function (id) { return '<div class="lt"><img src="' + A.thumb(id, 0, 88) + '" alt=""><b>×' + v.left[id] + '</b></div>'; }).join('') || '<p>' + T('Nessuna tessera rimasta.') + '</p>';
  }
  function renderEnd(v) {
    if (!S.view || S.view.phase !== 'gameOver') return;
    var w = v.winners || [], me = v.me;
    $('#endTitle').textContent = w.indexOf(me) >= 0 ? (w.length > 1 ? T('Pari al primo posto!') : T('Hai vinto!')) : (w.length > 1 ? T('Pari tra {n}', { n: w.map(function (i) { return v.players[i].name; }).join(' e ') }) : T('Ha vinto {n}', { n: v.players[w[0]].name }));
    var order = v.players.map(function (p, i) { return i; }).sort(function (a, b) { return v.players[b].score - v.players[a].score; });
    $('#podium').innerHTML = '<ol class="fpod">' + order.map(function (i, k) { var p = v.players[i]; return '<li style="--c:' + p.hue + '" class="' + (k === 0 ? 'first' : '') + '">' + imgTag(p) + '<span>' + esc(i === me ? T('Tu') : p.name) + '</span><b>' + p.score + '</b></li>'; }).join('') + '</ol>';
    $('#endTable').innerHTML = scoreTable(v);
    var place = 1 + v.players.filter(function (p) { return p.score > v.players[me].score; }).length;
    $('#endStat').textContent = T('Sei arrivato {n}° su {m}. La partita è salvata nelle statistiche del profilo.', { n: place, m: v.players.length });
    $('#rematchBtn').hidden = !v.amHost || !!S.hostGone;
    $('#ovEnd').hidden = false;
    sfx(w.indexOf(me) >= 0 ? 'win' : 'end');
  }

  /* ------------ Statistiche del Feudo (sul dispositivo) ------------ */
  var FS = (function () {
    var KEY = 'feudo_stats';
    function empty() { return { games: 0, wins: 0, points: 0, best: null, places: 0, city: 0, road: 0, cloister: 0, field: 0 }; }
    function get() { var s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} if (!s || !s.all) s = { all: empty(), humans: empty(), mixed: empty(), bots: empty(), recent: [], recorded: [] }; return s; }
    function put(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
    function record(v) {
      var s = get(); if (!v.gameId || s.recorded.indexOf(v.gameId) >= 0) return null;
      var me = v.me, others = v.players.filter(function (p, i) { return i !== me; }), bots = others.filter(function (p) { return p.bot; }).length;
      var kind = bots === others.length ? 'bots' : bots ? 'mixed' : 'humans', P = v.players[me];
      var place = 1 + v.players.filter(function (p) { return p.score > P.score; }).length;
      [s.all, s[kind]].forEach(function (c) {
        c.games++; if (place === 1) c.wins++; c.points += P.score; c.places += place; c.best = c.best === null ? P.score : Math.max(c.best, P.score);
        ['city', 'road', 'cloister', 'field'].forEach(function (k) { c[k] += (P.cat && P.cat[k]) || 0; });
      });
      s.recent.unshift({ at: Date.now(), kind: kind, n: v.players.length, place: place, score: P.score });
      s.recent = s.recent.slice(0, 20); s.recorded.push(v.gameId); s.recorded = s.recorded.slice(-60);
      put(s); return { place: place, kind: kind };
    }
    return { get: get, record: record, reset: function () { var s = get(); put({ all: empty(), humans: empty(), mixed: empty(), bots: empty(), recent: [], recorded: s.recorded }); } };
  })();
  function recordStats(v) { if (!S.recorded[v.gameId]) { S.recorded[v.gameId] = 1; FS.record(v); renderProfileChip(); } }

  /* ------------ Chat e reazioni ------------ */
  function lordEl(p) { return $$('#lords .lord')[p]; }
  function showEmote(p, e) {
    if (!S.view) return;
    var el = document.createElement('div'), anchor = lordEl(p), r = anchor ? anchor.getBoundingClientRect() : { left: W / 2, top: H / 2, width: 0, height: 0 };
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
  function toast(t, bad) { var d = document.createElement('div'); d.className = 'toast' + (bad ? ' bad' : ''); d.textContent = t; $('#toasts').appendChild(d); setTimeout(function () { d.remove(); }, bad ? 3400 : 3000); }

  /* ------------ Regolamento e ricerca ------------ */
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function hiRegex(terms) { var map = { a: '[aàá]', e: '[eèé]', i: '[iìí]', o: '[oòó]', u: '[uùú]' }; return new RegExp('(' + terms.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[aeiou]/g, function (c) { return map[c]; }); }).join('|') + ')', 'gi'); }
  function renderRules(q) {
    var terms = norm(q || '').split(/\s+/).filter(function (t) { return t.length > 1; }), re = terms.length ? hiRegex(terms) : null;
    var hi = function (s) { var e = esc(s); return re ? e.replace(re, '<mark>$1</mark>') : e; }, html = '', found = 0;
    ((window.FEUDO_RULES_I18N && window.FEUDO_RULES_I18N[I18N.lang]) || window.FEUDO_RULES).forEach(function (sec) {
      var items = sec.items.filter(function (it) { if (!terms.length) return true; var hay = norm(sec.sec + ' ' + it.t + ' ' + it.a + ' ' + it.k); return terms.every(function (t) { return hay.indexOf(t) >= 0; }); });
      if (!items.length) return;
      found += items.length;
      html += '<section class="rulesec"><h3>' + esc(sec.sec) + '</h3>' + items.map(function (it) {
        var tiles = it.tiles ? '<div class="ruletiles">' + it.tiles.map(function (t) { var p = String(t).split('@'); return '<img src="' + A.thumb(p[0], +(p[1] || 0), 96) + '" alt="">'; }).join('') + '</div>' : '';
        return '<div class="ruleitem"><b>' + hi(it.t) + '</b>' + hi(it.a) + tiles + '</div>';
      }).join('') + '</section>';
    });
    $('#ruleList').innerHTML = found ? html : '<p class="empty">' + T('Nessuna regola trovata per questa ricerca. Prova con una parola sola, come «città» o «prato».') + '</p>';
  }
  function renderQuick() {
    $('#ruleQuick').innerHTML = ['Città', 'Strada', 'Monastero', 'Prato', 'Seguace', 'Punti', 'Fine', 'Fiume', 'Locanda', 'Cattedrale', 'Costruttore', 'Maiale', 'Merci', 'Abbazia'].map(function (k) { var q = esc(T(k)); return '<button data-a="quickRule" data-q="' + q + '">' + q + '</button>'; }).join('');
  }
  function renderLangPick() {
    $$('[data-langpick]').forEach(function (box) {
      box.innerHTML = I18N.LANGS.map(function (l) { return '<button type="button" data-a="lang" data-l="' + l + '" lang="' + l + '" title="' + I18N.NAMES[l] + '" aria-pressed="' + (l === I18N.lang) + '" class="' + (l === I18N.lang ? 'sel' : '') + '">' + l.toUpperCase() + '<small>' + I18N.NAMES[l] + '</small></button>'; }).join('');
    });
  }
  window.addEventListener('langchange', function () {
    renderLangPick(); renderQuick(); renderProfileChip(); renderResumeBox();
    if (!$('#ovRules').hidden) renderRules($('#ruleSearch').value);
    if (!$('#ovProfile').hidden) renderProfile();
    var v = S.view;
    if (v) { if (v.phase === 'lobby') { $('#expList').dataset.sig = ''; renderLobby(v); } else renderGame(v, v, false); renderVoice(); renderVoiceIcon(); renderChat(); }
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
    var st = FS.get(), g = st.all.games;
    $('#pcSub').textContent = g ? g + (g === 1 ? T(' partita giocata') : T(' partite giocate')) + ' · ' + st.all.wins + T(' vinte') : T('Foto, nome e statistiche');
    if (!$('#nameInput').value && p.name) $('#nameInput').value = p.name;
  }
  function pct(a, b) { return b ? Math.round(a / b * 100) + '%' : '–'; }
  function avg(a, b) { return b ? Math.round(a / b) : '–'; }
  function renderProfile() {
    var p = PR.get(), st = FS.get(), c = st[S.statTab];
    $('#prAva').src = PR.avatarURL(p.av);
    if (document.activeElement !== $('#prName')) $('#prName').value = p.name || '';
    $('#avGrid').innerHTML = PR.PRESETS.map(function (a) { return '<button class="' + (p.av === 'p:' + a[0] ? 'sel' : '') + '" data-a="pickAvatar" data-v="' + a[0] + '" aria-label="' + T(a[1]) + '" title="' + T(a[1]) + '"><img src="art/avatars/' + a[0] + '.webp" alt="" loading="lazy"></button>'; }).join('');
    var TABS = { all: 'Tutte le partite, con o senza bot.', humans: 'Partite in cui gli altri al tavolo erano tutti persone.', mixed: 'Partite con altre persone e anche qualche bot.', bots: 'Partite in cui gli altri erano tutti bot.' };
    $$('#statTabs .tab').forEach(function (b) { var on = b.dataset.k === S.statTab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    $('#statNote').textContent = T(TABS[S.statTab]);
    if (!c.games) { $('#statBody').innerHTML = '<p class="hint">' + T('Ancora nessuna partita completa di questo tipo. Le statistiche si aggiornano alla fine di ogni partita.') + '</p>'; return; }
    var cells = [[c.games, T('partite giocate')], [c.wins, T('vittorie')], [pct(c.wins, c.games), T('partite vinte')], [avg(c.points, c.games), T('punti in media')], [c.best, T('punteggio migliore')], [(c.places / c.games).toFixed(1), T('posizione media')],
      [avg(c.city, c.games), T('punti medi dalle città')], [avg(c.road, c.games), T('punti medi dalle strade')], [avg(c.cloister, c.games), T('punti medi dai monasteri')], [avg(c.field, c.games), T('punti medi dai prati')]];
    var recent = st.recent.filter(function (r) { return S.statTab === 'all' || r.kind === S.statTab; });
    $('#statBody').innerHTML = '<div class="stats">' + cells.map(function (x) { return '<div class="stat"><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</div>' +
      (recent.length ? '<h3 style="margin-top:12px">' + T('Ultime partite') + '</h3><ul class="recent">' + recent.slice(0, 6).map(function (r) { var d = new Date(r.at); return '<li><span>' + d.toLocaleDateString(I18N.locale(), { day: 'numeric', month: 'short' }) + ' · ' + r.n + ' ' + T('giocatori') + '</span><span>' + (r.place === 1 ? T('Vinta') : T('{n}° posto', { n: r.place })) + ', ' + r.score + ' ' + T('punti') + '</span></li>'; }).join('') + '</ul>' : '');
  }
  function profileChanged() {
    renderProfileChip(); renderProfile();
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
  var TRANSIENT = ['#ovSheet', '#ovRules', '#ovVoice', '#ovChat', '#ovMenu', '#ovSettings', '#ovProfile', '#ovLeft'];
  function openOverlay(id) { TRANSIENT.forEach(function (s) { if (s !== id) $(s).hidden = true; }); $(id).hidden = false; }
  function closeTransient() { TRANSIENT.forEach(function (s) { $(s).hidden = true; }); }
  function publicBase() {
    var web = /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    return web ? location.origin + location.pathname : ((window.TAVOLO_URL || location.origin + '/') + 'feudo.html');
  }
  function copyText(t, ok) { var done = function () { toast(ok); }, fail = function () { toast(t); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fail); else fail(); }
  var ACTIONS = {
    create: function () { createGame(false); },
    solo: function () { var n = $('#nameInput').value.trim() || PR.get().name || T('Viandante'); PR.save({ name: n }); renderProfileChip(); startSolo(n); },
    rules: function () { $('#ruleSearch').value = ''; renderRules(''); openOverlay('#ovRules'); },
    rulesSearch: function () { $('#ruleSearch').value = ''; renderRules(''); openOverlay('#ovRules'); $('#ruleSearch').focus(); },
    lang: function (b) { I18N.setLang(b.dataset.l); },
    quickRule: function (b) { $('#ruleSearch').value = b.dataset.q; renderRules(b.dataset.q); },
    botLevel: function (b) { var v = S.view, p = v && v.players[+b.dataset.i]; if (!p) return; var k = Math.max(0, Math.min(2, LEVELS.indexOf(p.level || 'normal') + (+b.dataset.d))); send({ t: 'botLevel', i: +b.dataset.i, v: LEVELS[k] }); },
    color: function () {
      var v = S.view, cs = window.FeudoCore.COLORS, mine = v.players[v.me].hue, used = v.players.map(function (p) { return p.hue; });
      for (var k = 1; k <= cs.length; k++) { var c = cs[(cs.indexOf(mine) + k) % cs.length]; if (used.indexOf(c) < 0) { send({ t: 'color', c: c }); return; } }
    },
    pause: function () { send({ t: 'pause', v: true }); },
    resume: function () { send({ t: 'pause', v: false }); },
    close: closeTransient,
    copyCode: function () { copyText(S.view.code, T('Codice copiato.')); },
    copyLink: function () { copyText(publicBase() + '?p=' + S.view.code, T('Invito copiato.')); },
    move: function (b) { send({ t: 'move', i: +b.dataset.i, d: +b.dataset.d }); },
    kick: function (b) { send({ t: 'kick', i: +b.dataset.i }); },
    shuffle: function () { send({ t: 'shuffle' }); },
    addBot: function () { send({ t: 'addBot' }); },
    start: function () { send({ t: 'start' }); },
    search: startSearch,
    searchNow: function () { if (S.search) S.search.startNow(); },
    searchGo: beginSearch,
    searchCancel: function () { if (S.search) S.search.cancel(); S.search = null; $('#ovSearch').hidden = true; },
    rotL: function () { rotate(-1); },
    rotR: function () { rotate(1); },
    abbey: function () { S.abbeyMode = !S.abbeyMode; S.sel = null; dirty = true; renderDock(S.view); },
    confirmTile: function () { if (!S.sel) return; send({ t: 'tile', x: S.sel.x, y: S.sel.y, r: S.sel.r, abbey: S.abbeyMode }); S.sel = null; S.abbeyMode = false; },
    fkind: function (b) { S.fkind = b.dataset.k; S.fsel = null; dirty = true; renderDock(S.view); },
    skipFol: function () { S.fsel = null; send({ t: 'fol', skip: true }); },
    confirmFol: function () { if (!S.fsel) return; send({ t: 'fol', f: S.fsel.f, k: S.fkind }); S.fsel = null; },
    zoomIn: function () { goTo(cam.x, cam.y, Math.min(2.6, cam.z * 1.3)); },
    zoomOut: function () { goTo(cam.x, cam.y, Math.max(0.3, cam.z / 1.3)); },
    zoomFit: function () { fit(false); },
    rematch: function () { send({ t: 'rematch' }); },
    showEnd: function () { if (S.view && S.view.phase === 'gameOver') renderEnd(S.view); },
    viewBoard: function () { $('#ovEnd').hidden = true; fit(false); },
    openSheet: function () { renderSheet(); openOverlay('#ovSheet'); },
    openLeft: function () { renderLeft(); openOverlay('#ovLeft'); },
    openVoice: function () { openOverlay('#ovVoice'); renderVoice(); },
    openChat: function () { S.unread = 0; renderChatPip(); renderChat(); openOverlay('#ovChat'); },
    openMenu: function () { $('#exitConfirm').hidden = true; $('#menuList').hidden = false; $('#menuInvite').hidden = !S.view || S.view.solo; openOverlay('#ovMenu'); },
    openSettings: function () { renderSettings(); openOverlay('#ovSettings'); },
    openProfile: function () { renderProfile(); openOverlay('#ovProfile'); },
    statTab: function (b) { S.statTab = b.dataset.k; try { localStorage.setItem('feudo_stattab', S.statTab); } catch (e) {} renderProfile(); },
    pickAvatar: function (b) { PR.save({ av: 'p:' + b.dataset.v }); profileChanged(); },
    resetStats: function (b) { if (b.dataset.sure) { FS.reset(); delete b.dataset.sure; b.textContent = T('Azzera le statistiche'); renderProfile(); renderProfileChip(); toast(T('Statistiche azzerate.')); } else { b.dataset.sure = '1'; b.textContent = T('Tocca di nuovo per confermare'); } },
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
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeTransient(); });
  document.addEventListener('change', function (e) {
    var k = e.target.dataset && e.target.dataset.exp;
    if (k && e.target.id.indexOf('o-') === 0) send({ t: 'opt', k: k, v: e.target.checked });
    if (k) e.target.closest('.exp').classList.toggle('on', e.target.checked);
  });
  $('#joinForm').addEventListener('submit', function (e) { e.preventDefault(); joinGame($('#codeInput').value); });
  $('#chatForm').addEventListener('submit', function (e) { e.preventDefault(); var i = $('#chatInput'), t = i.value.trim(); if (t) { send({ t: 'chat', text: t }); i.value = ''; } });
  $('#ruleSearch').addEventListener('input', function (e) { renderRules(e.target.value); });
  $('#optNoFarm').addEventListener('change', function (e) { send({ t: 'opt', k: 'noFarmers', v: e.target.checked }); });
  $('#optTurn').addEventListener('change', function (e) { send({ t: 'opt', k: 'turnSeconds', v: +e.target.value }); });
  $('#codeInput').addEventListener('input', function (e) { e.target.value = e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, ''); });
  $('#nameInput').addEventListener('change', function (e) { var n = e.target.value.trim(); if (n) { PR.save({ name: n }); renderProfileChip(); } });
  $('#prName').addEventListener('change', function (e) { var n = e.target.value.trim(); if (n) { PR.save({ name: n }); $('#nameInput').value = n; profileChanged(); } });
  $('#prPhoto').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0];
    PR.processPhoto(f).then(function (url) { PR.save({ av: url }); profileChanged(); toast(T('Foto aggiornata.')); }).catch(function (err) { toast(err.message, true); });
    e.target.value = '';
  });
  [['#setMusic', 'music'], ['#setSfx', 'sfx'], ['#setFx', 'fx'], ['#setVib', 'vibrate']].forEach(function (x) { $(x[0]).addEventListener('change', function (e) { SND.set(x[1], e.target.checked); renderSettings(); }); });
  [['#setMusicVol', 'musicVol'], ['#setSfxVol', 'sfxVol']].forEach(function (x) { $(x[0]).addEventListener('input', function (e) { SND.set(x[1], +e.target.value); }); });
  $('#setSfxVol').addEventListener('change', function () { sfx('tile'); });
  var rzT = null;
  window.addEventListener('resize', function () { clearTimeout(rzT); rzT = setTimeout(function () { resizeBoard(); }, 80); });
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
  /* un piccolo paesaggio di tessere nella pagina iniziale */
  function renderHero() {
    var layout = [['B', -1, -1, 0], ['E', 0, -1, 2], ['N', 1, -1, 1], ['A', -1, 0, 3], ['D', 0, 0, 0], ['V', 1, 0, 0], ['U', -1, 1, 1], ['V', 0, 1, 0], ['U', 1, 1, 0]];
    var html = layout.map(function (l, i) { return '<img src="' + A.thumb(l[0], l[3], 128) + '" alt="" style="--x:' + l[1] + ';--y:' + l[2] + ';animation-delay:' + (i * 70) + 'ms">'; }).join('');
    html += '<img class="mp" src="' + A.figureURL('#c8372b', 'n', 64) + '" alt="" style="--x:0;--y:-0.62"><img class="mp" src="' + A.figureURL('#2f62b8', 'n', 64) + '" alt="" style="--x:-1;--y:0"><img class="mp" src="' + A.figureURL('#3d8f3e', 'n', 64) + '" alt="" style="--x:1.05;--y:0.2">';
    $('#homeHero').innerHTML = html;
  }
  function boot() {
    $$('.torn').forEach(tear);
    $('#icChat').innerHTML = ICON.chat; $('#icSheet').innerHTML = ICON.sheet; $('#icRules').innerHTML = ICON.book; $('#icMenu').innerHTML = ICON.menu;
    $('#icPause').innerHTML = ICON.pause; $('#icVoice').innerHTML = ICON.mic; $('#icLeft').innerHTML = ICON.tiles; $('#icFit').innerHTML = ICON.fit;
    renderHero();
    I18N.applyStatic(); renderLangPick(); renderQuick();
    $('#emotes').innerHTML = ['😂', '😱', '🔥', '👏', '🏰', '🐑', '😈', '🙏'].map(function (e) { return '<button data-a="emote" data-e="' + e + '" aria-label="' + T('Reazione {e}', { e: e }) + '">' + e + '</button>'; }).join('');
    if (PREVIEW) { $('#previewNote').hidden = false; $('#createBtn').hidden = true; $('#joinForm').hidden = true; $('#orLine').hidden = true; $('#searchBtn').hidden = true; }
    renderProfileChip();
    var m = /[?&]p=([0-9A-Za-z]{5})/.exec(location.search);
    if (m) $('#codeInput').value = m[1].toUpperCase();
    renderResumeBox();
    resizeBoard();
    if (window.Hub) window.Hub.init('feudo');
    if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname !== 'localhost' && !window.Capacitor && !PREVIEW) navigator.serviceWorker.register('sw.js').catch(function () {});
  }
  boot();
})();
