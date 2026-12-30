/* Giochi di gruppo: la parte di interfaccia in comune (pagina iniziale, sala, collegamento, chat, voce, finestre).
   PartyApp(U): U descrive il gioco (testi, sala, tavolo, azioni). */
(function () {
  'use strict';
  var N = window.Net, PR = window.Profile, SND = window.Sound, PREVIEW = !!window.__PREVIEW__;
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var st = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  var ICON = {
    mic: '<svg viewBox="0 0 24 24" ' + st + '><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    micoff: '<svg viewBox="0 0 24 24" ' + st + '><path d="M9 9v2a3 3 0 0 0 5 2.2M15 10V6a3 3 0 0 0-5.7-1.3M5 11a7 7 0 0 0 11.5 5.3M19 11a7 7 0 0 1-.6 2.8M12 18v3M3 3l18 18"/></svg>',
    chat: '<svg viewBox="0 0 24 24" ' + st + '><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/></svg>',
    book: '<svg viewBox="0 0 24 24" ' + st + '><path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5ZM12 6v14"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>'
  };
  function sheet(id, title, body, cls) { return '<div class="overlay' + (cls === 'side' ? ' side' : '') + '" id="' + id + '" hidden><div class="sheet ' + (cls || 'small') + ' sheet-paper' + (cls === 'side' ? '' : ' torn') + '" role="dialog" aria-label="' + title + '"><button class="x" data-a="close" aria-label="Chiudi">×</button><h2>' + title + '</h2>' + body + '</div></div>'; }
  function shell(U) {
    var lang = '<div class="langpick" role="group" aria-label="Scegli la lingua" data-langpick></div>';
    return '<section id="home" class="screen"><button class="hubbtn" data-hub aria-label="Tutti i giochi" title="Tutti i giochi"><i></i><i></i><i></i></button><div class="home-wrap sheet-paper torn">' +
      '<div class="home-hero"><h1 class="wordmark">' + U.name + '</h1><p class="tagline">' + U.tagline + '</p><div class="phero" id="homeHero" aria-hidden="true"></div></div>' +
      '<div class="home-form">' + lang + '<div id="previewNote" class="note" hidden>Questa è l\'anteprima: puoi provare il gioco passandovi un solo telefono. Per giocare con più telefoni apri il sito o l\'app.</div>' +
      '<button class="profilechip" data-a="openProfile" aria-label="Il tuo profilo e le statistiche"><img id="pcAva" alt=""><span><b id="pcName">Il tuo profilo</b><small id="pcSub"></small></span></button>' +
      '<div id="resumeBox" class="note" hidden></div><label class="field" for="nameInput">Il tuo nome al tavolo<input id="nameInput" maxlength="14" autocomplete="nickname" placeholder="Come ti chiami?"></label>' +
      '<button class="btn gold big" data-a="create" id="createBtn">Crea una partita</button><div class="or" id="orLine"><span>oppure entra con un codice</span></div>' +
      '<form id="joinForm" class="joinrow" autocomplete="off"><label class="vh" for="codeInput">Codice partita</label><input id="codeInput" class="codeinput" maxlength="5" placeholder="CODICE" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go"><button class="btn ink" type="submit" id="joinBtn">Entra</button></form>' +
      '<div id="homeMsg" class="formmsg" role="alert"></div><div id="seatChoice" class="seatchoice" hidden></div>' +
      '<button class="btn ink big" data-a="solo">Un solo telefono per tutti</button>' +
      '<div class="homelinks"><button class="btn ghost" data-a="rules">Regolamento</button><button class="btn ghost" data-a="openSettings">Suoni ed effetti</button></div>' +
      '<p class="legal">' + U.legal + ' <a href="privacy.html" target="_blank" rel="noopener">Privacy</a></p></div></div></section>' +
      '<section id="lobby" class="screen" hidden><div class="lobby-wrap sheet-paper torn"><header class="lobby-head"><div><h2>Sala d\'attesa</h2><p class="sub" id="lobbySub">Dai questo codice agli altri: lo scrivono nella pagina iniziale di questo gioco. Si può entrare anche a partita iniziata.</p></div><button class="btn ghost small" data-a="exitNow">Esci</button></header>' +
      '<div class="codebox" id="codeBox"><div class="codecells" id="codeCells" aria-label="Codice partita"></div><div class="codeact"><button class="btn ink small" data-a="copyCode">Copia codice</button><button class="btn ink small" data-a="copyLink">Copia invito</button></div></div>' +
      U.lobby + '<div class="lobby-foot"><button class="btn ghost" data-a="openVoice" id="lobbyVoice">Chat vocale</button><button class="btn ghost" data-a="rules">Regolamento</button><button class="btn gold big" data-a="start" id="startBtn">Inizia la partita</button><p id="waitMsg" class="hint"></p></div></div></section>' +
      '<section id="game" class="screen" hidden><header class="topbar"><div class="tb-left" id="topInfo"></div><div class="tb-right"><button class="ic" data-a="openVoice" id="icVoice" aria-label="Chat vocale"></button><button class="ic" data-a="openChat" id="icChat" aria-label="Messaggi e reazioni">' + ICON.chat + '</button><button class="ic" data-a="rulesSearch" aria-label="Cerca nelle regole">' + ICON.book + '</button><button class="ic" data-a="openMenu" aria-label="Menu">' + ICON.menu + '</button></div></header>' +
      '<div class="fuse" id="fuse" hidden><div class="fuse-fill" id="turnFuse"></div></div>' + U.board + '<div class="banner" id="banner" hidden></div><div id="bubbles" aria-live="polite"></div></section>' +
      '<div class="overlay" id="ovEnd" hidden><div class="sheet wide sheet-paper torn" role="dialog" aria-labelledby="endTitle"><h2 id="endTitle"></h2><div id="endBody"></div><p class="hint" id="endNote" hidden></p><div class="resfoot"><button class="btn ghost" data-a="viewBoard">Guarda il tavolo</button><button class="btn ghost" data-a="rematch" id="lobbyBtn">Torna alla sala</button><button class="btn gold" data-a="again" id="rematchBtn">Un\'altra partita</button></div></div></div>' +
      sheet('ovRules', 'Regolamento', '<label class="vh" for="ruleSearch">Cerca una regola</label><input id="ruleSearch" class="search" placeholder="Cerca una regola" autocomplete="off"><div id="ruleList" class="rulelist"></div>', 'wide rules') +
      sheet('ovVoice', 'Chat vocale', '<div id="voiceBody"></div>', 'side') +
      sheet('ovChat', 'Reazioni e messaggi', '<div class="emotes" id="emotes"></div><div class="chatlog" id="chatLog"></div><form id="chatForm" class="joinrow"><label class="vh" for="chatInput">Messaggio</label><input id="chatInput" maxlength="240" placeholder="Scrivi al tavolo" autocomplete="off"><button class="btn ink" type="submit">Invia</button></form>', 'side') +
      sheet('ovMenu', 'Menu', '<div class="menulist" id="menuList"><button class="btn ghost" data-a="openSettings">Suoni ed effetti</button><button class="btn ghost" data-a="openProfile">Profilo e statistiche</button><button class="btn ghost" data-a="fullscreen">Schermo intero</button><button class="btn ghost" data-a="copyLink" id="menuInvite">Copia invito</button><button class="btn danger" data-a="askExit">Lascia la partita</button></div><div id="exitConfirm" hidden><p id="exitText"></p><div class="row"><button class="btn ghost" data-a="close">Resta</button><button class="btn danger" data-a="exitNow">Sì, esci</button></div></div>') +
      sheet('ovSettings', 'Suoni ed effetti', '<div class="field">Lingua' + lang + '</div><label class="toggle"><input type="checkbox" id="setMusic"><span>Colonna sonora</span></label><label class="range" for="setMusicVol">Volume della musica<input type="range" id="setMusicVol" min="0" max="1" step="0.05"></label><label class="toggle"><input type="checkbox" id="setSfx"><span>Suoni delle carte e del gioco</span></label><label class="range" for="setSfxVol">Volume dei suoni<input type="range" id="setSfxVol" min="0" max="1" step="0.05"></label><label class="toggle"><input type="checkbox" id="setVib"><span>Vibrazione quando tocca a te</span></label>') +
      '<div class="overlay" id="ovProfile" hidden></div>' + (U.overlays || '') +
      '<div class="overlay" id="ovConn" hidden><div class="sheet small sheet-paper torn"><h2>Connessione persa</h2><p>Provo a ricollegarmi al tavolo…</p><div class="spinner" aria-hidden="true"></div><button class="btn ghost" data-a="exitNow">Torna alla pagina iniziale</button></div></div>' +
      '<div class="overlay" id="ovBusy" hidden><div class="sheet small sheet-paper torn"><h2 id="busyTitle">Un momento</h2><p id="busyText"></p><div class="spinner" aria-hidden="true"></div></div></div>' +
      '<div id="toasts" aria-live="assertive"></div><button id="audioUnlock" class="btn gold" data-a="unlockAudio" hidden>Tocca per sentire la chat vocale</button>';
  }

  window.PartyApp = function (U) {
    var K = U.id + '_', A = {};
    var store = {
      get: function (k) { try { return JSON.parse(localStorage.getItem(K + k)); } catch (e) { return null; } },
      set: function (k, v) { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) {} },
      del: function (k) { try { localStorage.removeItem(K + k); } catch (e) {} }
    };
    try { localStorage.setItem('tavolo_lastgame', U.id); } catch (e) {}
    $('#app').innerHTML = shell(U);
    var S = A.S = { view: null, token: null, code: null, core: null, link: null, voice: null, name: '', chat: [], unread: 0, avatars: {}, timerAt: 0, speaking: {}, voiceAskTakeover: null, recorded: {} };
    if (window.__TEST__) window.__S = S;
    var sfx = A.sfx = function (n, d) { SND.sfx(n, d); };
    A.esc = esc; A.$ = $; A.$$ = $$; A.store = store;
    A.img = function (p, cls) { var av = p && S.avatars[p.pid]; if (!av && S.view && p === S.view.players[S.view.me]) av = PR.get().av; return '<img class="' + (cls || '') + '" src="' + esc(PR.avatarURL(av || 'p:' + U.id + '-' + U.hero0)) + '" alt="" draggable="false">'; };
    A.by = function (pid) { return S.view.players.filter(function (p) { return p.pid === pid; })[0]; };
    /* le voci già viste su questo dispositivo */
    A.markSeen = function (idx, n) { var b = window.PartyBag.add(store.get('seen') || '', idx, n); store.set('seen', b); send({ t: 'seen', b: b }); };

    function send(m) { if (S.core) S.core.onMessage(S.token, m); else if (S.link) S.link.send(m); }
    A.send = send; A.move = function (m) { send({ t: 'move', m: m }); };
    function hostOut(t, m) { if (t === S.token) onMsg(JSON.parse(JSON.stringify(m))); else if (S.link) S.link.send(t, m); }
    function onMsg(m) {
      switch (m.t) {
        case 'state': return applyView(m);
        case 'avatars': S.avatars = m.map || {}; if (S.view) redraw(); return;
        case 'toast': return toast(I18N.host(m.text), m.bad);
        case 'emote': return showEmote(m.p, m.e);
        case 'chat': return addChat(m.p, m.text);
        case 'reject': return onReject(m);
        case 'kicked': leave(); return homeMsg(T('Sei stato tolto dalla sala d\'attesa.'));
        case 'ended': if (S.core) return; if (S.view && S.view.phase === 'gameOver') return hostGone(); leave(); return homeMsg(T('Chi ha creato la partita l\'ha chiusa.'));
        case 'voiceBusy': stopVoice(); S.voiceAskTakeover = m.name; return renderVoice();
        case 'voiceOff': stopVoice(); return toast(m.by + T(' è entrato in voce per il tuo luogo: sei uscito dalla chat vocale.'));
      }
    }
    function netError(e) {
      var t = e && e.type;
      if (t === 'lib') return T('Non riesco a caricare il modulo di collegamento. Controlla la connessione internet e riprova.');
      if (t === 'peer-unavailable') return T('Non trovo nessuna partita con questo codice. Controlla le lettere e riprova.');
      if (t === 'timeout') return T('Il tavolo non risponde. Verifica che chi ha creato la partita abbia la pagina aperta e riprova.');
      if (t === 'browser-incompatible') return T('Questo browser non supporta il gioco online. Prova con Chrome, Safari o Firefox aggiornati.');
      return T('Il servizio di collegamento non risponde. Controlla la connessione e riprova tra qualche secondo.');
    }
    function homeMsg(t) { $('#homeMsg').textContent = t || ''; }
    function nameOrAsk() { var n = $('#nameInput').value.trim(); if (!n) { homeMsg(T('Scrivi il tuo nome per sederti al tavolo.')); $('#nameInput').focus(); return null; } PR.save({ name: n }); chip(); return n; }
    function busy(t, x) { $('#busyTitle').textContent = t; $('#busyText').textContent = x || ''; $('#ovBusy').hidden = false; }
    function unbusy() { $('#ovBusy').hidden = true; }
    function makeVoice() {
      S.voice = new N.Voice({ getPeer: function () { return S.link && S.link.peer; }, myPeerId: function () { return S.link && S.link.peer && S.link.peer.id; }, audioCtx: function () { return SND.ctx(); }, roomKey: function () { return S.code && S.code !== 'SOLO' ? U.id + '-' + S.code : null; },
        onSpeaking: speaking, onChange: function () { renderVoice(); voiceIcon(); SND.duck(!!(S.voice && S.voice.on)); }, onBlocked: function () { $('#audioUnlock').hidden = false; } });
    }
    function core(code, token, solo) { var c = new window.PartyCore({ code: code, token: token, out: hostOut, solo: solo, persist: function (d) { if (d) store.set('host', d); else store.del('host'); } }, U.game); var o = store.get('opts'); if (o) Object.keys(o).forEach(function (k) { U.game.setOpt(c, k, o[k]); }); return c; }
    function hostLink() { return new N.HostLink(S.code, S.core, function (c) { S.voice.incoming(c); }, function () {}); }
    function create(retry) {
      var name = nameOrAsk(); if (!name) return;
      if (PREVIEW) return solo(name);
      homeMsg(''); busy(T('Preparo il tavolo'), T('Sto creando il codice della partita…'));
      S.token = N.makeToken(); S.code = N.makeCode(); S.name = name; S.core = core(S.code, S.token, false); makeVoice(); S.link = hostLink();
      S.link.open(false).then(function (p) { unbusy(); S.core.addPlayer(name, S.token, p.id, false, PR.get().av).seen = store.get('seen') || ''; S.core.after(); })
        .catch(function (e) { unbusy(); reset(); if (e && e.type === 'unavailable-id' && !retry) return create(true); homeMsg(netError(e)); });
    }
    function solo(name) { S.token = N.makeToken(); S.code = 'SOLO'; S.name = name; S.core = core('SOLO', S.token, true); S.core.addPlayer(name, S.token, null, false, PR.get().av).seen = store.get('seen') || ''; S.core.after(); }
    function resumeHost(s) {
      busy(T('Riapro il tavolo'), T('Riprendo la partita ') + s.code + '. ' + T('Può servire qualche secondo.'));
      S.token = s.hostToken; S.code = s.code; S.core = core(s.code, s.hostToken, false); S.core.restore(s); makeVoice(); S.link = hostLink();
      S.link.open(true).then(function (p) { unbusy(); var me = S.core.players[S.core.seatOf(s.hostToken)]; me.connected = true; me.peerId = p.id; S.core.after(); }).catch(function (e) { unbusy(); reset(); homeMsg(netError(e)); });
    }
    function join(code, claim) {
      var name = nameOrAsk(); if (!name) return;
      if (PREVIEW) return homeMsg(T('Dall\'anteprima non ci si può collegare ad altri dispositivi. Usa il sito o l\'app.'));
      code = code.toUpperCase().trim(); if (code.length !== 5) return homeMsg(T('Il codice è formato da 5 caratteri.'));
      homeMsg(''); $('#seatChoice').hidden = true; busy(T('Mi siedo al tavolo'), T('Sto cercando la partita ') + code + '…');
      var sv = store.get('client'); S.token = sv && sv.code === code ? sv.token : N.makeToken(); S.code = code; S.name = name; makeVoice();
      var m = { t: 'join', name: name, token: S.token, av: PR.get().av, seen: store.get('seen') || '' }; if (typeof claim === 'number') m.claim = claim;
      S.link = new N.ClientLink(code, m, { onMessage: onMsg, onCall: function (c) { S.voice.incoming(c); }, onStatus: onStatus });
      S.link.start().then(function () { S.joinTimer = setTimeout(function () { if (!S.view) { unbusy(); reset(); homeMsg(T('Il tavolo non ha risposto. Riprova.')); } }, 9000); }).catch(function (e) { unbusy(); reset(); homeMsg(netError(e)); });
    }
    function onReject(m) {
      clearTimeout(S.joinTimer); var code = S.code; unbusy(); reset();
      if (m.why === 'full') return homeMsg(T('Il tavolo è al completo: massimo 16 dispositivi. Potete condividere un telefono.'));
      homeMsg(T('La partita è già iniziata. Riprendi il posto di chi si è disconnesso:'));
      $('#seatChoice').innerHTML = m.seats.map(function (s) { return '<button class="btn ink" data-a="claim" data-i="' + s.i + '" data-code="' + esc(code) + '">' + T('Riprendi il posto di ') + esc(s.name) + '</button>'; }).join('') + '<button class="btn ghost" data-a="claim" data-i="-1" data-code="' + esc(code) + '">' + T('Entra come nuovo giocatore') + '</button>';
      $('#seatChoice').hidden = false;
    }
    function hostGone() {
      if (S.hostGone) return; S.hostGone = true; var l = S.link; S.link = null; if (l) setTimeout(function () { try { l.close(); } catch (e) {} }, 50);
      if (S.voice && S.voice.on) S.voice.stop(); store.del('client'); $('#ovConn').hidden = true; $('#rematchBtn').hidden = $('#lobbyBtn').hidden = true;
      $('#endNote').textContent = T('Chi ha creato la partita ha lasciato il tavolo.'); $('#endNote').hidden = false; $('#ovEnd').hidden = false;
    }
    function onStatus(s) {
      if (S.hostGone) return;
      if (S.view && S.view.phase === 'gameOver' && s !== 'online') return hostGone();
      if (s === 'lost') $('#ovConn').hidden = false;
      else if (s === 'online') { $('#ovConn').hidden = true; toast(T('Di nuovo al tavolo.')); if (S.voice && S.voice.on) send({ t: 'voice', on: true, muted: S.voice.muted, listen: S.voice.listen, takeover: true }); }
    }
    function reset() {
      clearTimeout(S.joinTimer); clearTimeout(S.endT); if (S.voice && S.voice.on) S.voice.stop(); if (S.link) { try { S.link.close(); } catch (e) {} } if (S.core) clearTimeout(S.core.t1);
      S.core = S.link = S.voice = S.view = S.token = S.code = null; S.hostGone = false; S.chat = []; S.unread = 0; S.voiceAskTakeover = null; S.avatars = {}; $('#endNote').hidden = true; SND.duck(false); sleep(); if (U.reset) U.reset();
    }
    function leave() { reset(); $$('.overlay').forEach(function (o) { o.hidden = true; }); show('home'); resumeBox(); chip(); }
    function exitNow() { if (S.core && S.link) { var l = S.link; S.core.raw({ t: 'ended' }); store.del('host'); S.link = null; setTimeout(function () { l.close(); }, 250); } else if (S.link) store.del('client'); leave(); }

    function show(id) { ['home', 'lobby', 'game'].forEach(function (x) { $('#' + x).hidden = x !== id; }); document.body.classList.toggle('ingame', id === 'game'); }
    function applyView(v) {
      clearTimeout(S.joinTimer); unbusy(); var prev = S.view; S.view = v; S.timerAt = performance.now();
      if (S.link && !S.core && !prev) store.set('client', { code: v.code, token: S.token, name: S.name, at: Date.now() });
      if (v.phase === 'lobby') { show('lobby'); $('#ovEnd').hidden = true; clearTimeout(S.endT); renderLobby(v); }
      else {
        var fresh = $('#game').hidden; if (fresh) { show('game'); wakeUp(); }
        if (!prev || prev.gameId !== v.gameId) { $('#ovEnd').hidden = true; clearTimeout(S.endT); U.newGame(v); }
        U.render(v, prev && prev.gameId === v.gameId ? prev : null);
        if (v.phase === 'gameOver' && (!prev || prev.phase !== 'gameOver' || prev.gameId !== v.gameId)) { record(v); S.endT = setTimeout(function () { end(v); }, prev ? 2400 : 0); }
      }
      if (S.voice) S.voice.reconcile(v.players); renderVoice(); voiceIcon();
    }
    function redraw() { var v = S.view; if (!v) return; if (v.phase === 'lobby') renderLobby(v); else U.render(v, v); renderVoice(); }
    A.redraw = redraw;
    function renderLobby(v) {
      $('#codeCells').innerHTML = v.code.split('').map(function (c) { return '<span>' + esc(c) + '</span>'; }).join(''); $('#codeBox').hidden = $('#lobbySub').hidden = $('#lobbyVoice').hidden = v.solo;
      $('#startBtn').hidden = !v.amHost; $('#waitMsg').textContent = v.amHost ? '' : T('In attesa che chi ha creato la partita la faccia iniziare.');
      U.renderLobby(v);
    }
    function end(v) {
      if (!S.view || S.view.gameId !== v.gameId || S.view.phase !== 'gameOver') return;
      var r = U.end(S.view); $('#endTitle').textContent = r.title; $('#endBody').innerHTML = r.html; $('#rematchBtn').hidden = $('#lobbyBtn').hidden = !v.amHost || !!S.hostGone; closeAll(); $('#ovEnd').hidden = false;
    }
    function record(v) { if (S.recorded[v.gameId]) return; S.recorded[v.gameId] = 1; var r = !v.solo && U.stats(v); if (r) { PR.recordFor(U.id, v.gameId, 'humans', r, v.players.length); chip(); } }
    A.banner = function (t, x) { var b = $('#banner'); b.className = 'banner sheet-paper'; b.innerHTML = '<h3>' + esc(t) + '</h3>' + (x ? '<p>' + esc(x) + '</p>' : ''); b.hidden = false; void b.offsetWidth; b.classList.add('show'); clearTimeout(S.banT); S.banT = setTimeout(function () { b.hidden = true; }, 2700); };
    A.yourTurn = function () { sfx('turn'); SND.vibrate(90); };
    setInterval(function () {
      var v = S.view, on = v && v.phase !== 'lobby' && v.timeLeft !== null && v.phase !== 'gameOver'; $('#fuse').hidden = !on; if (!on) return;
      var l = Math.max(0, v.timeLeft - (performance.now() - S.timerAt)); $('#turnFuse').style.width = (l / v.timeTotal * 100) + '%';
      var s = Math.ceil(l / 1000); if (s <= 5 && s > 0 && s !== S.tick) { S.tick = s; sfx('tick'); }
    }, 200);

    function showEmote(p, e) {
      if (!S.view) return; var el = document.createElement('div'); el.className = 'emote'; el.textContent = e; $('#bubbles').appendChild(el);
      var x = innerWidth * (0.15 + Math.random() * 0.7), y = innerHeight * 0.6;
      el.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) scale(.5)', opacity: 0 }, { transform: 'translate(' + x + 'px,' + (y - 30) + 'px) scale(1.25)', opacity: 1, offset: .2 }, { transform: 'translate(' + x + 'px,' + (y - 110) + 'px)', opacity: 0 }], { duration: 2100, easing: 'ease-out' }).onfinish = function () { el.remove(); };
    }
    function addChat(p, text) {
      var v = S.view; if (!v || !v.players[p]) return; S.chat.push({ n: v.players[p].name, x: text }); if (S.chat.length > 60) S.chat.shift(); renderChat();
      if ($('#ovChat').hidden) { S.unread++; pip(); var b = document.createElement('div'); b.className = 'bubble'; b.innerHTML = '<b>' + esc(v.players[p].name) + ':</b> ' + esc(text); $('#bubbles').appendChild(b); setTimeout(function () { b.remove(); }, 4200); }
    }
    function renderChat() { var l = $('#chatLog'); l.innerHTML = S.chat.map(function (m) { return '<div><b>' + esc(m.n) + ':</b> ' + esc(m.x) + '</div>'; }).join(''); l.scrollTop = l.scrollHeight; }
    function pip() { var b = $('#icChat'), p = b.querySelector('.pip'); if (S.unread && !p) b.insertAdjacentHTML('beforeend', '<i class="pip"></i>'); if (!S.unread && p) p.remove(); }
    function toast(t, bad) { var b = $('#toasts'); while (b.children.length >= 3) b.firstChild.remove(); var d = document.createElement('div'); d.className = 'toast' + (bad ? ' bad' : ''); d.textContent = t; b.appendChild(d); setTimeout(function () { d.remove(); }, 3200); }
    A.toast = toast;

    function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
    function rules(q) {
      var ts = norm(q || '').split(/\s+/).filter(function (t) { return t.length > 1; }), h = '';
      (U.rules[I18N.lang] || U.rules.it).forEach(function (s) {
        var it = s[1].filter(function (x) { var hay = norm(s[0] + ' ' + x[0] + ' ' + x[1]); return ts.every(function (t) { return hay.indexOf(t) >= 0; }); });
        if (it.length) h += '<section class="rulesec"><h3>' + esc(s[0]) + '</h3>' + it.map(function (x) { return '<div class="ruleitem"><b>' + esc(x[0]) + '</b>' + esc(x[1]) + '</div>'; }).join('') + '</section>';
      });
      $('#ruleList').innerHTML = h || '<p class="empty">' + T('Nessuna regola trovata: prova con una parola sola.') + '</p>';
    }
    function langPick() { $$('[data-langpick]').forEach(function (b) { b.innerHTML = I18N.LANGS.map(function (l) { return '<button type="button" data-a="lang" data-l="' + l + '" lang="' + l + '" aria-pressed="' + (l === I18N.lang) + '" class="' + (l === I18N.lang ? 'sel' : '') + '">' + l.toUpperCase() + '<small>' + I18N.NAMES[l] + '</small></button>'; }).join(''); }); }
    window.addEventListener('langchange', function () { langPick(); chip(); resumeBox(); rules($('#ruleSearch').value); redraw(); voiceIcon(); });

    function voiceIcon() { var b = $('#icVoice'), on = S.voice && S.voice.on; if (!S.view) return; b.hidden = S.view.solo; b.innerHTML = on && S.voice.muted ? ICON.micoff : ICON.mic; b.classList.toggle('on', !!on && !S.voice.muted); b.classList.toggle('off', !!on && S.voice.muted); }
    function renderVoice() {
      var v = S.view, vc = S.voice, on = vc && vc.on, h = ''; if ($('#ovVoice').hidden || !v) return; var me = v.players[v.me];
      if (S.voiceAskTakeover) h += '<div class="note">' + esc(S.voiceAskTakeover) + T(' è già in voce per il luogo ') + me.place + T('. Vuoi prendere il suo posto?<div class="row"><button class="btn ink small" data-a="voiceTake">Prendi il suo posto</button><button class="btn ghost small" data-a="voiceCancel">Annulla</button></div></div>');
      if (!on) h += T('<p>Entra solo con il dispositivo che deve parlare e ascoltare per il vostro gruppo.</p><button class="btn gold big" data-a="voiceJoin">Entra nella chat vocale</button>');
      else h += '<p>' + (vc.listen ? T('Sei in solo ascolto: il microfono non è disponibile.') : vc.muted ? T('Il microfono è spento: gli altri non ti sentono.') : T('Sei in voce: gli altri ti sentono.')) + '</p><div class="row">' + (vc.listen ? '' : '<button class="btn ' + (vc.muted ? 'gold' : 'ink') + '" data-a="voiceMute">' + (vc.muted ? T('Riaccendi il microfono') : T('Spegni il microfono')) + '</button>') + T('<button class="btn danger" data-a="voiceLeave">Esci dalla voce</button></div>');
      h += T('<h3>Dove ti trovi?</h3><p class="hint">Chi è nello stesso posto sceglie la stessa lettera: un solo dispositivo per luogo può stare in voce, così l\'audio non si accavalla.</p><div class="placepick">') + N.PLACES.split('').map(function (l) { return '<button class="' + (me.place === l ? 'sel' : '') + '" data-a="place" data-l="' + l + '">' + l + '</button>'; }).join('') + '</div>';
      h += T('<h3>Al tavolo</h3><ul class="vlist">') + v.players.map(function (p, i) { if (p.by) return ''; return '<li data-peer="' + esc(p.peerId || '') + '">' + A.img(p) + '<span class="pn">' + esc(i === v.me ? T('Tu') : p.name) + T('<small>Luogo ') + p.place + ', ' + (!p.connected ? T('assente') : !p.voice ? T('non in voce') : p.listen ? T('in ascolto') : p.muted ? T('microfono spento') : T('in voce')) + '</small></span></li>'; }).join('') + '</ul>';
      $('#voiceBody').innerHTML = h; speaking(S.speaking);
    }
    function speaking(m) { S.speaking = m || {}; $$('[data-peer]').forEach(function (el) { var id = el.getAttribute('data-peer'); el.classList.toggle('speaking', !!(id && S.speaking[id])); }); }
    function stopVoice() { if (S.voice && S.voice.on) S.voice.stop(); else renderVoice(); }
    function voiceJoin(take) {
      var vc = S.voice, v = S.view; S.voiceAskTakeover = null; if (!vc || vc.on) return;
      var go = function () { vc.on = true; vc.startMeters(); send({ t: 'voice', on: true, muted: false, listen: vc.listen, takeover: !!take }); renderVoice(); voiceIcon(); SND.duck(true); };
      if (!take) { var o = v.players.filter(function (p, i) { return i !== v.me && p.voice && p.place === v.players[v.me].place; })[0]; if (o) { S.voiceAskTakeover = o.name; return renderVoice(); } }
      vc.acquire().then(go).catch(function (e) { if (e && e.name === 'NoSecure') return toast(T('La voce funziona solo su un sito con indirizzo https.'), true); vc.silentStream(); toast(T('Microfono non disponibile: entri in solo ascolto.'), true); go(); });
    }
    setInterval(function () { if (S.voice && S.voice.on && S.view) S.voice.reconcile(S.view.players); }, 4000);

    function chip() { var p = PR.get(); $('#pcAva').src = PR.avatarURL(p.av); $('#pcName').textContent = p.name || T('Il tuo profilo'); $('#pcSub').textContent = LudoProfile.summary(U.id); if (!$('#nameInput').value && p.name) $('#nameInput').value = p.name; }
    function settings() { var s = SND.settings(); $('#setMusic').checked = s.music; $('#setMusicVol').value = s.musicVol; $('#setSfx').checked = s.sfx; $('#setSfxVol').value = s.sfxVol; $('#setVib').checked = s.vibrate; }
    var wake = null;
    function wakeUp() { if (!navigator.wakeLock || wake) return; navigator.wakeLock.request('screen').then(function (w) { wake = w; w.addEventListener('release', function () { wake = null; }); }).catch(function () {}); }
    function sleep() { if (wake) { wake.release().catch(function () {}); wake = null; } }
    var OV = ['#ovRules', '#ovVoice', '#ovChat', '#ovMenu', '#ovSettings', '#ovProfile'].concat(U.transient || []);
    function open(id) { closeAll(); $(id).hidden = false; } A.open = open;
    function closeAll() { OV.forEach(function (s) { $(s).hidden = true; }); } A.close = closeAll;
    function base() { var web = /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname); return web ? location.origin + location.pathname : (window.TAVOLO_URL || location.origin + '/') + U.id + '.html'; }
    function copy(t, ok) { var f = function () { toast(t); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast(ok); }, f); else f(); }
    A.setOpt = function (k, v) { send({ t: 'opt', k: k, v: v }); if (S.core) store.set('opts', S.core.opts); };
    var ACT = Object.assign({
      create: function () { create(false); }, solo: function () { var n = $('#nameInput').value.trim() || PR.get().name || T('Viandante'); solo(n); },
      rules: function () { $('#ruleSearch').value = ''; rules(''); open('#ovRules'); }, rulesSearch: function () { $('#ruleSearch').value = ''; rules(''); open('#ovRules'); },
      lang: function (b) { I18N.setLang(b.dataset.l); }, close: closeAll, copyCode: function () { copy(S.view.code, T('Codice copiato.')); }, copyLink: function () { copy(base() + '?p=' + S.view.code, T('Invito copiato.')); },
      kick: function (b) { send({ t: 'kick', i: +b.dataset.i }); }, start: function () { send({ t: 'start' }); }, rematch: function () { send({ t: 'rematch' }); }, again: function () { send({ t: 'rematch', now: true }); }, viewBoard: function () { $('#ovEnd').hidden = true; },
      openVoice: function () { open('#ovVoice'); renderVoice(); }, openChat: function () { S.unread = 0; pip(); renderChat(); open('#ovChat'); },
      openMenu: function () { $('#exitConfirm').hidden = true; $('#menuList').hidden = false; $('#menuInvite').hidden = !S.view || S.view.solo; open('#ovMenu'); }, openSettings: function () { settings(); open('#ovSettings'); }, openProfile: function () { closeAll(); LudoProfile.open(); },
      fullscreen: function () { var d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(function () {}); else toast(T('Schermo intero non disponibile su questo dispositivo.')); closeAll(); },
      askExit: function () { $('#menuList').hidden = true; $('#exitText').textContent = S.core && S.link ? T('Hai creato tu la partita: se esci, finisce per tutti.') : S.core ? T('La partita di prova terminerà.') : T('Potrai rientrare inserendo di nuovo il codice.'); $('#exitConfirm').hidden = false; }, exitNow: exitNow,
      claim: function (b) { join(b.dataset.code, +b.dataset.i); }, resumeHost: function () { var s = store.get('host'); if (s) resumeHost(s); }, resumeClient: function () { var s = store.get('client'); if (s) join(s.code); }, forget: function () { store.del('host'); store.del('client'); resumeBox(); },
      voiceJoin: function () { voiceJoin(false); }, voiceTake: function () { voiceJoin(true); }, voiceCancel: function () { S.voiceAskTakeover = null; renderVoice(); }, voiceLeave: function () { S.voice.stop(); send({ t: 'voice', on: false }); renderVoice(); SND.duck(false); },
      voiceMute: function () { S.voice.setMuted(!S.voice.muted); send({ t: 'voice', on: true, muted: S.voice.muted, listen: S.voice.listen, takeover: true }); }, place: function (b) { send({ t: 'place', place: b.dataset.l }); },
      unlockAudio: function () { if (S.voice) Object.keys(S.voice.calls).forEach(function (k) { var a = S.voice.calls[k].audio; if (a) a.play().catch(function () {}); }); $('#audioUnlock').hidden = true; }, emote: function (b) { send({ t: 'emote', e: b.dataset.e }); closeAll(); }
    }, U.actions(A));
    var unlocked = false; ['pointerdown', 'keydown'].forEach(function (e) { document.addEventListener(e, function () { if (!unlocked) { unlocked = true; SND.unlock(); } }, true); });
    document.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b && ACT[b.dataset.a] && !b.disabled) { sfx('ui'); return ACT[b.dataset.a](b, e); } if (e.target.classList && e.target.classList.contains('overlay') && OV.indexOf('#' + e.target.id) >= 0) closeAll(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
    document.addEventListener('submit', function (e) { e.preventDefault(); if (e.target.id === 'joinForm') join($('#codeInput').value); else if (e.target.id === 'chatForm') { var i = $('#chatInput'), t = i.value.trim(); if (t) { send({ t: 'chat', text: t }); i.value = ''; } } else if (U.submit) U.submit(e.target); });
    $('#ruleSearch').addEventListener('input', function (e) { rules(e.target.value); });
    $('#codeInput').addEventListener('input', function (e) { e.target.value = e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, ''); });
    [['#setMusic', 'music'], ['#setSfx', 'sfx'], ['#setVib', 'vibrate']].forEach(function (x) { $(x[0]).addEventListener('change', function (e) { SND.set(x[1], e.target.checked); }); });
    [['#setMusicVol', 'musicVol'], ['#setSfxVol', 'sfxVol']].forEach(function (x) { $(x[0]).addEventListener('input', function (e) { SND.set(x[1], +e.target.value); }); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (S.link && S.link.checkNow) S.link.checkNow(); if (S.view && S.view.phase !== 'lobby') wakeUp(); });
    window.addEventListener('beforeunload', function (e) { if (S.core && S.link && S.view && S.view.phase !== 'gameOver' && S.view.phase !== 'lobby') { e.preventDefault(); e.returnValue = ''; } });
    function resumeBox() {
      var b = $('#resumeBox'), h = store.get('host'), c = store.get('client'), ok = function (t) { return t && Date.now() - t < 432e5; }, x = '';
      if (!PREVIEW && h && ok(h.savedAt) && h.g) x = T('Hai una partita in corso (codice ') + esc(h.code) + T(').<div class="row"><button class="btn ink small" data-a="resumeHost">Riprendi la partita</button><button class="btn ghost small" data-a="forget">Dimentica</button></div>');
      else if (!PREVIEW && c && ok(c.at)) x = T('Eri nella partita ') + esc(c.code) + '.<div class="row"><button class="btn ink small" data-a="resumeClient">' + T('Rientra') + '</button><button class="btn ghost small" data-a="forget">' + T('Dimentica') + '</button></div>';
      b.innerHTML = x; b.hidden = !x;
    }
    U.init(A); $('#homeHero').innerHTML = U.hero;
    $('#emotes').innerHTML = U.emotes.map(function (e) { return '<button data-a="emote" data-e="' + e + '">' + e + '</button>'; }).join('');
    I18N.applyStatic(); langPick();
    if (PREVIEW) { $('#previewNote').hidden = false; $('#createBtn').hidden = $('#joinForm').hidden = $('#orLine').hidden = true; }
    LudoProfile.init({ game: U.id, onChange: function () { chip(); var p = PR.get(); if (S.view) send({ t: 'profile', av: p.av, name: p.name }); } });
    chip(); resumeBox(); var m = /[?&]p=([0-9A-Za-z]{5})/.exec(location.search); if (m) $('#codeInput').value = m[1].toUpperCase();
    window.Hub.init(U.id);
    if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname !== 'localhost' && !window.Capacitor && !PREVIEW) navigator.serviceWorker.register('sw.js').catch(function () {});
    return A;
  };
})();
