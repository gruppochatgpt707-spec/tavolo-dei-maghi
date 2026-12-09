/* Regia della partita (host), collegamento tra dispositivi e chat vocale. */
(function (root) {
  'use strict';
  var E = root.Engine;

  var PREFIX = root.GAME_PREFIX || 'tavolo-maghi-v1-';
  var CODE_CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  var BOT_NAMES = ['Merlino', 'Morgana', 'Circe', 'Prospero', 'Nimue', 'Medea', 'Faust', 'Viviana'];
  var BOT_AV = ['p:mago-fuoco', 'p:maga-luce', 'p:alchimista', 'p:giullare', 'p:re', 'p:regina', 'p:bardo', 'p:cacciatrice'];
  function cleanAv(av) {
    av = String(av || '');
    if (/^p:[a-z-]{2,32}$/.test(av)) return av;
    if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(av) && av.length < 60000) return av;
    return 'p:monella';
  }
  function makePid() { return 'u' + Math.random().toString(36).slice(2, 9); }
  var HUES = ['#d4a02c', '#c5432f', '#2f8f57', '#2f76c5', '#8a56c2', '#cf6f9b'];
  var PLACES = 'ABCDEF';
  var GRACE = 30000;

  function makeCode() {
    var s = '';
    for (var i = 0; i < 5; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    return s;
  }
  function makeToken() {
    return 't' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
  function cleanName(n) {
    return String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14) || 'Apprendista';
  }

  /* ------------------------------------------------------------------ */
  /* HostCore: tiene lo stato vero della partita e decide tutto.          */
  /* ------------------------------------------------------------------ */
  function HostCore(cfg) {
    this.code = cfg.code;
    this.out = cfg.out;           /* out(token, msg) */
    this.persist = cfg.persist || function () {};
    this.rng = cfg.rng || Math.random;
    this.solo = !!cfg.solo;
    this.players = [];
    this.g = null;
    this.opts = { plusMinus: true, blind: true, lastWizard: false, bidSeconds: 60, playSeconds: 30, firstDealer: 0 };
    this.paused = false; this.pauseLeft = null;
    this.avSig = '';
    this.hostToken = cfg.token;
    this.key = null; this.deadline = null; this.total = 0;
    this.t1 = null; this.t2 = null;
    this.seq = 0;
  }
  var H = HostCore.prototype;

  H.seatOf = function (token) {
    for (var i = 0; i < this.players.length; i++) if (this.players[i].token === token) return i;
    return -1;
  };

  H.addPlayer = function (name, token, peerId, bot, av) {
    var taken = this.players.map(function (p) { return p.name.toLowerCase(); });
    var base = cleanName(name), nm = base, k = 2;
    while (taken.indexOf(nm.toLowerCase()) >= 0) { nm = base.slice(0, 12) + ' ' + k; k++; }
    var used = this.players.map(function (p) { return p.place; });
    var place = PLACES.split('').filter(function (l) { return used.indexOf(l) < 0; })[0] || 'A';
    var usedHue = this.players.map(function (p) { return p.hue; });
    var hue = HUES.filter(function (h) { return usedHue.indexOf(h) < 0; })[0] || HUES[0];
    if (bot && !av) {
      var usedAv = this.players.map(function (x) { return x.av; });
      av = BOT_AV.filter(function (a) { return usedAv.indexOf(a) < 0; })[0] || BOT_AV[0];
    }
    var p = { token: token, name: nm, hue: hue, peerId: peerId || null, connected: true, bot: !!bot, pid: makePid(), av: cleanAv(av), avv: 1,
      place: place, voice: false, muted: false, listen: false, ready: false, lostAt: 0 };
    if (bot) { p.level = 'normal'; p.style = { bias: Math.round((this.rng() * 0.8 - 0.4) * 100) / 100, risk: Math.round(this.rng() * 100) / 100 }; }
    this.players.push(p);
    return p;
  };

  /* Un dispositivo chiede di entrare o rientrare. reply(msg) risponde solo a lui. */
  H.join = function (msg, reply) {
    var token = msg.token, seat = this.seatOf(token), self = this;
    if (seat >= 0) {
      var p = this.players[seat];
      p.connected = true; p.lostAt = 0; p.peerId = msg.peerId || p.peerId;
      if (msg.av) { var na = cleanAv(msg.av); if (na !== p.av) { p.av = na; p.avv++; } }
      p.voice = false; p.muted = false; p.listen = false;
      this.after();
      return token;
    }
    if (this.g) {
      if (typeof msg.claim === 'number' && this.players[msg.claim] && !this.players[msg.claim].connected && !this.players[msg.claim].bot) {
        var q = this.players[msg.claim];
        q.token = token; q.peerId = msg.peerId; q.connected = true; q.lostAt = 0;
        if (msg.av) { q.av = cleanAv(msg.av); q.avv++; }
        this.after();
        return token;
      }
      var free = [];
      this.players.forEach(function (pl, i) { if (!pl.connected && !pl.bot) free.push({ i: i, name: pl.name }); });
      reply({ t: 'reject', why: free.length ? 'seats' : 'started', seats: free });
      return null;
    }
    if (this.players.length >= 6) { reply({ t: 'reject', why: 'full' }); return null; }
    this.addPlayer(msg.name, token, msg.peerId, false, msg.av);
    self.after();
    return token;
  };

  H.lost = function (token) {
    var s = this.seatOf(token);
    if (s < 0) return;
    var p = this.players[s];
    p.voice = false; p.muted = false; p.listen = false;
    if (!this.g) {
      /* In sala d'attesa chi esce libera il posto (l'host resta sempre). */
      if (token !== this.hostToken) this.players.splice(s, 1);
      this.after();
      return;
    }
    p.connected = false; p.lostAt = Date.now();
    this.after();
  };

  H.isHost = function (token) { return token === this.hostToken; };

  H.onMessage = function (token, m) {
    var seat = this.seatOf(token);
    if (seat < 0 || !m) return;
    var g = this.g, p = this.players[seat], r;
    switch (m.t) {
      case 'bid':
        if (!g || this.paused) return;
        r = E.applyBid(g, seat, m.n);
        if (!r.ok) return this.out(token, { t: 'toast', text: r.why, bad: true });
        return this.after();
      case 'trump':
        if (!g || this.paused) return;
        r = E.applyTrump(g, seat, m.s);
        if (!r.ok) return this.out(token, { t: 'toast', text: r.why, bad: true });
        return this.after();
      case 'play':
        if (!g || this.paused) return;
        /* alla cieca il giocatore non conosce la sua carta: gioca quella coperta */
        if (m.c === 'X' && E.blindNow(g) && g.hands[seat].length) m.c = g.hands[seat][0];
        r = E.applyPlay(g, seat, m.c);
        if (!r.ok) return this.out(token, { t: 'toast', text: r.why, bad: true });
        return this.after();
      case 'ready':
        if (!g || g.phase !== 'roundEnd') return;
        p.ready = true;
        if (this.players.every(function (x) { return x.bot || !x.connected || x.ready; })) return this.advanceRound();
        return this.after();
      case 'emote':
        return this.broadcastRaw({ t: 'emote', p: seat, e: String(m.e).slice(0, 8) });
      case 'chat':
        var text = String(m.text || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 240);
        if (text) this.broadcastRaw({ t: 'chat', p: seat, text: text });
        return;
      case 'place':
        if (PLACES.indexOf(m.place) < 0) return;
        p.place = m.place;
        if (p.voice && this.voiceOwner(p.place, token)) {
          p.voice = false; p.muted = false; p.listen = false;
          this.out(token, { t: 'voiceOff', by: this.voiceOwner(p.place, token).name });
        }
        return this.after();
      case 'voice':
        return this.onVoice(token, p, m);
      case 'profile':
        if (m.av) { var na = cleanAv(m.av); if (na !== p.av) { p.av = na; p.avv++; } }
        if (m.name && !this.g) {
          var nn = cleanName(m.name), clash = this.players.some(function (x) { return x !== p && x.name.toLowerCase() === nn.toLowerCase(); });
          if (!clash) p.name = nn;
        }
        return this.after();
    }
    if (!this.isHost(token)) return;
    /* Comandi riservati a chi ha creato la partita */
    switch (m.t) {
      case 'opt':
        if (this.g) return;
        if (m.k === 'plusMinus') this.opts.plusMinus = !!m.v;
        if (m.k === 'blind') this.opts.blind = !!m.v;
        if (m.k === 'lastWizard') this.opts.lastWizard = !!m.v;
        if (m.k === 'playSeconds' && [0, 15, 30, 60, 120].indexOf(m.v) >= 0) this.opts.playSeconds = m.v;
        if (m.k === 'bidSeconds' && [0, 30, 60, 90, 120, 180].indexOf(m.v) >= 0) this.opts.bidSeconds = m.v;
        return this.after();
      case 'move':
        if (this.g) return;
        var j = m.i + m.d;
        if (j < 0 || j >= this.players.length || !this.players[m.i]) return;
        var tmp = this.players[m.i]; this.players[m.i] = this.players[j]; this.players[j] = tmp;
        return this.after();
      case 'shuffle':
        if (this.g) return;
        E.shuffle(this.players, this.rng);
        return this.after();
      case 'addBot':
        if (this.g || this.players.length >= 6) return;
        var names = this.players.map(function (x) { return x.name; });
        var nm = BOT_NAMES.filter(function (b) { return names.indexOf(b) < 0; })[0];
        this.addPlayer(nm, 'bot' + makeToken(), null, true);
        return this.after();
      case 'botLevel':
        if (this.g || !this.players[m.i] || !this.players[m.i].bot || E.LEVELS.indexOf(m.v) < 0) return;
        this.players[m.i].level = m.v;
        return this.after();
      case 'pause':
        return this.setPause(!!m.v);
      case 'kick':
        if (this.g || !this.players[m.i] || this.players[m.i].token === this.hostToken) return;
        var out = this.players[m.i];
        this.players.splice(m.i, 1);
        if (!out.bot) this.out(out.token, { t: 'kicked' });
        return this.after();
      case 'start':
        return this.start();
      case 'rematch':
        if (!this.g || this.g.phase !== 'gameOver') return;
        this.g = null;
        this.players.forEach(function (x) { x.ready = false; });
        this.key = null;
        return this.after();
    }
  };

  H.voiceOwner = function (place, exceptToken) {
    for (var i = 0; i < this.players.length; i++) {
      var p = this.players[i];
      if (p.voice && p.place === place && p.token !== exceptToken) return p;
    }
    return null;
  };

  H.onVoice = function (token, p, m) {
    if (m.on) {
      var other = this.voiceOwner(p.place, token);
      if (other && !m.takeover) { this.out(token, { t: 'voiceBusy', name: other.name }); return; }
      if (other) {
        other.voice = false; other.muted = false; other.listen = false;
        this.out(other.token, { t: 'voiceOff', by: p.name });
      }
      p.voice = true;
      p.muted = !!m.muted;
      p.listen = !!m.listen;
    } else {
      p.voice = false; p.muted = false; p.listen = false;
    }
    this.after();
  };

  H.start = function () {
    if (this.g || this.players.length < 3) return;
    this.g = E.newGame(this.players.length, { plusMinus: this.opts.plusMinus, blind: this.opts.blind, lastWizard: this.opts.lastWizard, firstDealer: 0 });
    this.paused = false; this.pauseLeft = null;
    this.g.id = this.code + '-' + Date.now().toString(36);
    this.players.forEach(function (p) { p.ready = false; });
    E.startRound(this.g, this.rng);
    this.after();
  };

  H.advanceRound = function () {
    var g = this.g;
    if (!g || g.phase !== 'roundEnd') return;
    this.players.forEach(function (p) { p.ready = false; });
    E.nextRound(g, this.rng);
    this.after();
  };

  H.after = function () {
    this.schedule();
    this.sendAvatars();
    this.broadcast();
    this.save();
  };

  /* Pausa: possibile solo quando gli altri al tavolo sono tutti bot, perché nessuno resta ad aspettare */
  H.canPause = function () {
    var self = this;
    return !!this.g && this.g.phase !== 'gameOver' && this.players.every(function (p) { return p.bot || p.token === self.hostToken; });
  };
  H.setPause = function (on) {
    if (on === this.paused || (on && !this.canPause())) return;
    var now = Date.now();
    if (on) { this.pauseLeft = this.deadline ? Math.max(0, this.deadline - now) : null; this.deadline = null; this.paused = true; }
    else { this.paused = false; if (this.pauseLeft !== null) this.deadline = now + this.pauseLeft; this.pauseLeft = null; }
    this.after();
  };

  H.schedule = function () {
    clearTimeout(this.t1); clearTimeout(this.t2);
    var g = this.g, self = this;
    if (!g || g.phase === 'gameOver') { this.deadline = null; this.total = 0; this.key = null; this.paused = false; return; }
    if (this.paused) return;
    var now = Date.now();
    var key = [g.phase, g.round, g.turn, g.trick.length].join('|');
    if (key !== this.key) {
      this.key = key;
      var limit = 0;
      if (g.phase === 'deal') limit = E.dealDuration(g.round, g.n);
      else if (g.phase === 'trump') limit = 60000;
      else if (g.phase === 'bid') limit = this.opts.bidSeconds * 1000;
      else if (g.phase === 'play') limit = this.opts.playSeconds * 1000;
      else if (g.phase === 'trickEnd') limit = 2500;
      else if (g.phase === 'roundEnd') limit = 60000;
      this.total = limit;
      this.deadline = limit ? now + limit : null;
    }
    if (this.deadline) {
      this.t1 = setTimeout(function () { self.onDeadline(); }, Math.max(0, this.deadline - now));
    }
    if (g.phase === 'trump' || g.phase === 'bid' || g.phase === 'play') {
      var p = this.players[g.turn], delay = null;
      if (p.bot) delay = 900 + this.rng() * 900;
      else if (!p.connected) delay = Math.max(4000, (p.lostAt || now) + GRACE - now);
      if (delay !== null) this.t2 = setTimeout(function () { self.autoAct(false); }, delay);
    }
  };

  H.onDeadline = function () {
    var g = this.g;
    if (!g) return;
    if (g.phase === 'deal') { E.finishDeal(g); return this.after(); }
    if (g.phase === 'trickEnd') { E.collectTrick(g); return this.after(); }
    if (g.phase === 'roundEnd') return this.advanceRound();
    this.autoAct(true);
  };

  /* Scelta automatica per bot, tempo scaduto o giocatore assente. */
  H.autoAct = function (expired) {
    var g = this.g;
    if (!g) return;
    var seat = g.turn, p = this.players[seat], what = '';
    if (this.paused) return;
    /* i bot giocano al loro livello e con il loro carattere; per chi è assente si sceglie con il livello medio */
    var ai = p.bot ? { level: p.level || 'normal', style: p.style, rng: this.rng } : { level: 'normal', rng: this.rng };
    if (g.phase === 'trump') { E.applyTrump(g, seat, E.autoTrump(g, seat, ai)); what = 'la briscola'; }
    else if (g.phase === 'bid') { E.applyBid(g, seat, E.autoBid(g, seat, ai)); what = 'la previsione'; }
    else if (g.phase === 'play') { E.applyPlay(g, seat, E.autoPlay(g, seat, ai)); what = 'la carta'; }
    else return;
    if (!p.bot) {
      var kind = g.phase === 'trump' || what === 'la briscola' ? 'trump' : what === 'la previsione' ? 'bid' : 'card';
      this.broadcastRaw({ t: 'toast', auto: { expired: !!expired, who: p.name, what: kind }, text: (expired ? 'Tempo scaduto: ' : p.name + ' è assente: ') + what + (expired ? ' di ' + p.name : '') + ' è stata scelta in automatico.' });
    }
    this.after();
  };

  /* Le foto profilo viaggiano a parte, solo quando cambiano: lo stato resta leggero */
  H.sendAvatars = function (force) {
    var sig = this.players.map(function (p) { return p.pid + ':' + p.avv; }).join('|');
    if (sig === this.avSig && !force) return;
    this.avSig = sig;
    var map = {};
    this.players.forEach(function (p) { map[p.pid] = p.av; });
    this.broadcastRaw({ t: 'avatars', map: map });
  };

  H.viewFor = function (seat) {
    var g = this.g, self = this;
    var v = {
      t: 'state', code: this.code, seq: ++this.seq, phase: g ? g.phase : 'lobby', me: seat,
      amHost: this.players[seat] && this.players[seat].token === this.hostToken, solo: this.solo,
      opts: this.opts,
      players: this.players.map(function (p, i) {
        return { name: p.name, hue: p.hue, connected: p.connected, bot: p.bot, level: p.bot ? p.level || 'normal' : undefined, place: p.place, voice: p.voice, pid: p.pid, avv: p.avv,
          muted: p.muted, listen: p.listen, peerId: p.peerId, ready: p.ready,
          isHost: p.token === self.hostToken,
          cards: g ? g.hands[i].length : 0, bid: g ? g.bids[i] : null, won: g ? g.won[i] : 0, score: g ? g.scores[i] : 0 };
      })
    };
    if (g) {
      v.round = g.round; v.totalRounds = g.totalRounds; v.dealer = g.dealer; v.turn = g.turn;
      v.trumpCard = g.trumpCard; v.trumpSuit = g.trumpSuit; v.trumpChosen = g.trumpChosen; v.deckLeft = g.deckLeft;
      v.hand = g.hands[seat].slice();
      v.trick = g.trick; v.trickWinner = g.trickWinner; v.leader = g.leader;
      v.legal = g.phase === 'play' && g.turn === seat ? E.legalCards(g, seat) : [];
      v.lead = E.leadInfo(g.trick);
      v.forbidden = g.phase === 'bid' && g.turn === seat ? E.forbiddenBid(g) : null;
      v.bidSum = E.bidsSum(g);
      v.history = g.history;
      v.plusMinus = g.plusMinus;
      v.blind = g.blind;
      v.lastWizard = g.lastWizard;
      v.paused = this.paused;
      v.canPause = this.canPause();
      if (E.blindNow(g) && g.phase !== 'roundEnd' && g.phase !== 'gameOver') {
        /* la propria carta resta coperta; si vedono quelle ancora in mano agli altri */
        v.hand = v.hand.map(function () { return 'X'; });
        v.legal = v.legal.length ? ['X'] : [];
        v.peek = g.hands.map(function (h, i) { return i !== seat && h.length ? h[0] : null; });
      }
      v.gameId = g.id;
      if (g.phase === 'gameOver') v.winners = E.winners(g);
    }
    v.timeLeft = this.paused ? this.pauseLeft : this.deadline ? Math.max(0, this.deadline - Date.now()) : null;
    v.timeTotal = this.total;
    return v;
  };

  H.broadcast = function () {
    var self = this;
    this.players.forEach(function (p, i) {
      if (!p.bot && p.connected) self.out(p.token, self.viewFor(i));
    });
  };
  H.broadcastRaw = function (m) {
    var self = this;
    this.players.forEach(function (p) { if (!p.bot && p.connected) self.out(p.token, m); });
  };

  H.save = function () {
    if (this.solo) return;
    if (this.g && this.g.phase === 'gameOver') { this.persist(null); return; }
    this.persist({
      code: this.code, g: this.g, opts: this.opts, hostToken: this.hostToken, key: null, savedAt: Date.now(),
      players: this.players.map(function (p) {
        return { token: p.token, name: p.name, hue: p.hue, peerId: null, connected: p.bot, bot: p.bot, level: p.level, style: p.style, place: p.place, pid: p.pid, av: p.av, avv: p.avv,
          voice: false, muted: false, listen: false, ready: p.ready, lostAt: p.bot ? 0 : Date.now() };
      })
    });
  };

  H.restore = function (s) {
    this.g = s.g; this.opts = s.opts; this.players = s.players; this.hostToken = s.hostToken;
    this.players.forEach(function (p) { if (!p.pid) p.pid = makePid(); if (!p.av) p.av = 'p:monella'; p.avv = (p.avv || 1) + 1; });
  };

  /* ------------------------------------------------------------------ */
  /* Libreria di collegamento                                            */
  /* ------------------------------------------------------------------ */
  var PEER_URLS = [
    'vendor/peerjs.min.js',
    'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js',
    'https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js'
  ];
  var peerLibPromise = null;
  function loadPeerLib() {
    if (root.Peer) return Promise.resolve();
    if (peerLibPromise) return peerLibPromise;
    peerLibPromise = new Promise(function (res, rej) {
      var i = 0;
      (function next() {
        if (i >= PEER_URLS.length) { peerLibPromise = null; rej({ type: 'lib' }); return; }
        var s = document.createElement('script');
        s.src = PEER_URLS[i++];
        s.onload = function () { res(); };
        s.onerror = function () { s.remove(); next(); };
        document.head.appendChild(s);
      })();
    });
    return peerLibPromise;
  }

  var PEER_OPTS = {
    debug: 1,
    config: {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun.cloudflare.com:3478' }
      ],
      sdpSemantics: 'unified-plan'
    }
  };
  /* Ponte TURN gratuito di Open Relay (Metered), con credenziali temporanee calcolate qui:
     serve soprattutto alla chat vocale quando due dispositivi non si raggiungono direttamente. */
  (function addTurn() {
    var c = root.crypto && root.crypto.subtle;
    if (!c || !root.TextEncoder) return;
    var user = (Math.floor(Date.now() / 1000) + 24 * 3600) + ':tavolo', te = new TextEncoder();
    c.importKey('raw', te.encode('openrelayprojectsecret'), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']).then(function (k) {
      return c.sign('HMAC', k, te.encode(user));
    }).then(function (sig) {
      var b = '', u = new Uint8Array(sig); for (var i = 0; i < u.length; i++) b += String.fromCharCode(u[i]);
      PEER_OPTS.config.iceServers.push({
        urls: ['turn:staticauth.openrelay.metered.ca:80', 'turn:staticauth.openrelay.metered.ca:80?transport=tcp', 'turn:staticauth.openrelay.metered.ca:443', 'turns:staticauth.openrelay.metered.ca:443?transport=tcp'],
        username: user, credential: btoa(b)
      });
    }).catch(function () {});
  })();

  /* La libreria spedisce in formato testo solo messaggi sotto i 16 KB e scarta in silenzio quelli più lunghi
     (per esempio quando ci sono foto profilo). Qui i messaggi lunghi vengono spezzati e ricomposti. */
  var PART = 5000;
  function fixConn(c) {
    if (!c || c.relay || c.__fixed) return c;
    c.__fixed = true;
    var send = c.send.bind(c), emit = c.emit.bind(c), parts = {};
    c.send = function (m) {
      var s = JSON.stringify(m);
      if (s.length <= PART) return send(m);
      var id = Math.random().toString(36).slice(2, 9), n = Math.ceil(s.length / PART);
      for (var i = 0; i < n; i++) send({ __p: id, i: i, n: n, s: s.slice(i * PART, (i + 1) * PART) });
    };
    c.emit = function (ev, d) {
      if (ev === 'data' && d && d.__p) {
        var b = parts[d.__p] || (parts[d.__p] = { got: 0, a: [] });
        if (b.a[d.i] === undefined) { b.a[d.i] = d.s; b.got++; }
        if (b.got === d.n) { delete parts[d.__p]; var m; try { m = JSON.parse(b.a.join('')); } catch (e) { return true; } return emit('data', m); }
        return true;
      }
      return emit.apply(null, arguments);
    };
    return c;
  }

  /* Collegarsi a un tavolo: prima la strada diretta; se dopo qualche secondo non si apre,
     si prova anche quella di riserva (Relay) e vince la prima che risponde. */
  function dial(peer, id, o) {
    o = o || {};
    var done = false, direct = null, spare = null, failedDirect = false, failedSpare = false, t1 = null, t2 = null, ctl = {};
    ctl.promise = new Promise(function (res, rej) {
      function finish(err, c) {
        if (done) { if (c) { try { c.close(); } catch (e) {} } return; }
        done = true; clearTimeout(t1); clearTimeout(t2);
        [direct, spare].forEach(function (x) { if (x && x !== c) { try { x.close(); } catch (e) {} } });
        if (err) rej(err); else res(c);
      }
      ctl.abort = function (e) { finish(e || { type: 'aborted' }); };
      function startSpare() {
        if (done || spare || !root.Relay) { if (!root.Relay) { failedSpare = true; if (failedDirect) finish({ type: 'timeout' }); } return; }
        spare = root.Relay.connect(id);
        spare.on('open', function () { finish(null, spare); });
        var bad = function (e) { if (spare && spare.open) return; failedSpare = true; if (failedDirect) finish(e && e.type ? e : { type: 'timeout' }); };
        spare.on('error', bad); spare.on('close', bad);
      }
      try { direct = fixConn(peer.connect(id, { reliable: true, serialization: 'json' })); } catch (e) { direct = null; failedDirect = true; startSpare(); }
      if (direct) {
        direct.on('open', function () { finish(null, direct); });
        direct.on('error', function () { failedDirect = true; startSpare(); if (failedSpare) finish({ type: 'timeout' }); });
      }
      t1 = setTimeout(startSpare, o.spareAfter || 3500);
      t2 = setTimeout(function () { finish({ type: 'timeout' }); }, o.timeout || 18000);
    });
    return ctl;
  }

  /* Lato host: accetta i dispositivi e li collega a HostCore. */
  function HostLink(code, core, onCall, onStatus, prefix) {
    this.prefix = prefix || PREFIX;
    this.code = code; this.core = core; this.onCall = onCall; this.onStatus = onStatus || function () {};
    this.peer = null; this.byToken = {}; this.conns = [];
    this.hb = null;
  }
  HostLink.prototype.open = function (isResume) {
    var self = this;
    return loadPeerLib().then(function () {
      return new Promise(function (res, rej) {
        var attempts = 0;
        (function tryOpen() {
          var p = new root.Peer(self.prefix + self.code.toLowerCase(), PEER_OPTS);
          var opened = false;
          p.on('open', function () {
            opened = true; self.peer = p; self.startHeartbeat();
            if (root.Relay && !self.spare) self.spare = root.Relay.listen(self.prefix + self.code.toLowerCase(), function (c) { self.adopt(c); });
            res(p);
          });
          p.on('connection', function (c) { self.adopt(fixConn(c)); });
          p.on('call', function (c) { self.onCall(c); });
          p.on('disconnected', function () {
            if (p.destroyed) return;
            setTimeout(function () { if (!p.destroyed && p.disconnected) { try { p.reconnect(); } catch (e) {} } }, 2000);
          });
          p.on('error', function (e) {
            if (!opened && e.type === 'unavailable-id') {
              p.destroy();
              if (isResume && attempts++ < 30) { setTimeout(tryOpen, 3000); return; }
              rej(e);
            } else if (!opened) { p.destroy(); rej(e); }
            else if (e.type !== 'peer-unavailable') { self.onStatus('warn', e.type); }
          });
        })();
      });
    });
  };
  HostLink.prototype.adopt = function (c) {
    var self = this, token = null;
    c.lastSeen = Date.now();
    this.conns.push(c);
    c.on('data', function (m) {
      c.lastSeen = Date.now();
      if (!m || m.t === 'pong') return;
      if (m.t === 'join') {
        var prev = self.byToken[m.token];
        if (prev && prev !== c) { prev.replaced = true; try { prev.close(); } catch (e) {} }
        var got = self.core.join(m, function (r) { try { c.send(r); } catch (e) {} });
        if (got) { token = got; c.token = got; self.byToken[got] = c; self.core.avSig = ''; self.core.after(); }
        return;
      }
      if (token) self.core.onMessage(token, m);
    });
    function gone() {
      self.conns = self.conns.filter(function (x) { return x !== c; });
      if (c.replaced || !token || self.byToken[token] !== c) return;
      delete self.byToken[token];
      self.core.lost(token);
    }
    c.on('close', gone);
    c.on('error', function () {});
    c.drop = gone;
  };
  HostLink.prototype.startHeartbeat = function () {
    var self = this;
    clearInterval(this.hb);
    this.hb = setInterval(function () {
      var now = Date.now();
      /* Se si perde il contatto con il servizio di collegamento, chi vuole entrare non troverebbe il tavolo */
      if (self.peer && !self.peer.destroyed && self.peer.disconnected) { try { self.peer.reconnect(); } catch (e) {} }
      self.conns.slice().forEach(function (c) {
        if (now - c.lastSeen > 14000) { try { c.close(); } catch (e) {} c.drop(); return; }
        try { if (c.open) c.send({ t: 'ping' }); } catch (e) {}
      });
    }, 3000);
  };
  HostLink.prototype.send = function (token, m) {
    var c = this.byToken[token];
    if (c && c.open) { try { c.send(m); } catch (e) {} }
  };
  HostLink.prototype.close = function () {
    clearInterval(this.hb);
    if (this.spare) { this.spare.close(); this.spare = null; }
    this.conns.slice().forEach(function (c) { if (c.relay) { try { c.close(); } catch (e) {} } });
    if (this.peer) this.peer.destroy();
  };

  /* Lato giocatore: entra con il codice e si ricollega da solo. */
  function ClientLink(code, joinMsg, handlers, prefix) {
    this.prefix = prefix || PREFIX;
    this.code = code; this.joinMsg = joinMsg; this.h = handlers;
    this.peer = null; this.conn = null; this.closed = false; this.online = false; this.lastSeen = 0;
    this.everJoined = false; this.loop = false; this.wd = null;
  }
  var C = ClientLink.prototype;
  C.hostId = function () { return this.prefix + this.code.toLowerCase(); };
  C.makePeer = function () {
    var self = this;
    return loadPeerLib().then(function () {
      return new Promise(function (res, rej) {
        var p = new root.Peer(PEER_OPTS), opened = false;
        p.on('open', function (id) { opened = true; self.peer = p; self.joinMsg.peerId = id; res(p); });
        p.on('call', function (c) { self.h.onCall(c); });
        p.on('disconnected', function () {
          if (p.destroyed || self.closed) return;
          setTimeout(function () { if (!p.destroyed && p.disconnected) { try { p.reconnect(); } catch (e) {} } }, 1500);
        });
        p.on('error', function (e) {
          if (!opened) { p.destroy(); rej(e); return; }
          if (e.type === 'peer-unavailable' && self.pendingReject) { var r = self.pendingReject; self.pendingReject = null; r(e); }
        });
      });
    });
  };
  C.openConn = function () {
    var self = this;
    return new Promise(function (res, rej) {
      var d = dial(self.peer, self.hostId(), { spareAfter: self.spareFirst ? 1 : 3500 });
      self.pendingReject = function (e) { self.pendingReject = null; d.abort(e); };
      d.promise.then(function (c) {
        self.pendingReject = null;
        /* se una volta è servita la strada di riserva, ai prossimi tentativi la si prova subito */
        if (c.relay) self.spareFirst = true;
        self.conn = c; self.lastSeen = Date.now(); self.online = true;
        self.via = c.relay ? 'relay' : 'direct';
        wire(c);
        c.send(self.joinMsg);
        self.startWatchdog();
        res();
      }, function (e) { self.pendingReject = null; rej(e); });
    });
    function wire(c) {
      c.on('data', function (m) {
        if (c !== self.conn) return;
        self.lastSeen = Date.now();
        if (m.t === 'ping') { try { c.send({ t: 'pong' }); } catch (e) {} return; }
        self.h.onMessage(m);
      });
      c.on('close', function () { if (c === self.conn) self.onDrop(); });
      c.on('error', function () {});
    }
  };
  C.start = function () {
    var self = this;
    return this.makePeer().then(function () { return self.openConn(); });
  };
  C.startWatchdog = function () {
    var self = this;
    clearInterval(this.wd);
    this.wd = setInterval(function () {
      if (self.online && Date.now() - self.lastSeen > 12000) self.onDrop();
    }, 2000);
  };
  C.checkNow = function () { if (this.online && Date.now() - this.lastSeen > 8000) this.onDrop(); };
  C.onDrop = function () {
    if (this.closed || !this.online) return;
    this.online = false; this.conn = null;
    clearInterval(this.wd);
    this.h.onStatus('lost');
    this.reconnect();
  };
  C.reconnect = function () {
    if (this.loop || this.closed) return;
    this.loop = true;
    var self = this, attempt = 0;
    (function step() {
      if (self.closed) { self.loop = false; return; }
      var ready = self.peer && !self.peer.destroyed && !self.peer.disconnected ? Promise.resolve()
        : (self.peer && !self.peer.destroyed ? (self.peer.destroy(), self.makePeer()) : self.makePeer());
      ready.then(function () { return self.openConn(); }).then(function () {
        self.loop = false;
        self.h.onStatus('online');
      }).catch(function () {
        attempt++;
        self.h.onStatus('retry', attempt);
        setTimeout(step, Math.min(1500 + attempt * 700, 5000));
      });
    })();
  };
  C.send = function (m) {
    if (this.conn && this.conn.open) { try { this.conn.send(m); return true; } catch (e) {} }
    return false;
  };
  C.close = function () {
    this.closed = true; clearInterval(this.wd);
    if (this.conn && this.conn.relay) { try { this.conn.close(); } catch (e) {} }
    if (this.peer) this.peer.destroy();
  };

  /* ------------------------------------------------------------------ */
  /* Chat vocale: ogni dispositivo in voce parla direttamente agli altri. */
  /* ------------------------------------------------------------------ */
  function Voice(api) {
    this.api = api;           /* {getPeer, myPeerId, audioCtx, onSpeaking, onChange, onBlocked} */
    this.stream = null; this.on = false; this.muted = false; this.listen = false;
    this.calls = {};          /* peerId -> {call, audio, stream, analyser, retryAt} */
    this.volumes = {};        /* peerId -> muted */
    this.meter = null; this.localAnalyser = null;
    this.since = {};          /* peerId -> da quando lo vogliamo sentire */
    this.rx = {};             /* peerId -> {seq, at, t, level, gain} voce arrivata dalla strada di riserva */
    this.rch = null; this.cap = null; this.sending = false; this.rseq = 0; this.rtimer = null;
  }
  var V = Voice.prototype;

  /* ---- Voce di riserva: se la chiamata diretta non parte (succede con iPhone e dati del telefono),
     la voce viaggia cifrata sul collegamento di riserva, compressa a 8000 campioni al secondo (mu-law). ---- */
  var RATE = 8000, FRAME = 960;
  function mulawEnc(x) {
    var s = Math.max(-1, Math.min(1, x)) * 32635, sign = s < 0 ? 0x80 : 0; if (sign) s = -s;
    s += 132; var e = 7; for (var m = 0x4000; (s & m) === 0 && e > 0; m >>= 1) e--;
    return ~(sign | (e << 4) | ((s >> (e + 3)) & 0x0f)) & 0xff;
  }
  var MU = new Float32Array(256);
  (function () { for (var i = 0; i < 256; i++) { var u = ~i & 0xff, sign = u & 0x80, e = (u >> 4) & 7, m = u & 0x0f, x = ((m << 3) + 132) << e; x -= 132; MU[i] = (sign ? -x : x) / 32635; } })();
  /* l'evento "stream" arriva anche quando il collegamento audio non si è ancora aperto: si guarda lo stato vero */
  V.isLive = function (id) {
    var c = this.calls[id];
    if (!c || c.state !== 'live') return false;
    var pc = c.call && (c.call.peerConnection || c.call.pc);
    if (!pc) return true;
    return pc.iceConnectionState === 'connected' || pc.iceConnectionState === 'completed' || pc.connectionState === 'connected';
  };
  V.relayOpen = function () {
    if (this.rch || !root.Relay || !this.api.roomKey) return;
    var self = this, key = this.api.roomKey();
    if (!key) return;
    this.rch = root.Relay.channel('voce|' + key, function (b) { self.relayIn(b); });
    clearInterval(this.rtimer);
    this.rtimer = setInterval(function () { self.relayCheck(); }, 1500);
  };
  V.relayClose = function () {
    clearInterval(this.rtimer); this.rtimer = null;
    if (this.rch) this.rch.close(); this.rch = null;
    if (this.cap) { try { this.cap.src.disconnect(); this.cap.node.disconnect(); this.cap.sink.disconnect(); } catch (e) {} }
    this.cap = null; this.sending = false; this.rx = {}; this.since = {};
  };
  /* serve la strada di riserva se qualcuno che vogliamo sentire non è collegato direttamente da qualche secondo */
  V.relayCheck = function () {
    if (!this.on) return;
    var self = this, now = Date.now(), need = false;
    Object.keys(this.since).forEach(function (id) { if (!self.isLive(id) && now - self.since[id] > 6000) need = true; });
    this.sending = need && !this.listen;
    if (this.sending && !this.cap) this.relayCapture();
  };
  V.relayCapture = function () {
    var ctx = this.api.audioCtx(), self = this;
    if (!ctx || !this.stream || !ctx.createScriptProcessor) return;
    try {
      var src = ctx.createMediaStreamSource(this.stream), node = ctx.createScriptProcessor(2048, 1, 1), sink = ctx.createGain();
      sink.gain.value = 0; src.connect(node); node.connect(sink); sink.connect(ctx.destination);
      var ratio = ctx.sampleRate / RATE, pos = 0, acc = 0, cnt = 0, buf = new Float32Array(FRAME), n = 0;
      node.onaudioprocess = function (ev) {
        var x = ev.inputBuffer.getChannelData(0);
        for (var i = 0; i < x.length; i++) {
          acc += x[i]; cnt++; pos += 1;
          if (pos >= ratio) {
            pos -= ratio; buf[n++] = acc / cnt; acc = 0; cnt = 0;
            if (n === FRAME) { self.relayOut(buf); n = 0; }
          }
        }
      };
      this.cap = { src: src, node: node, sink: sink };
    } catch (e) { this.cap = null; }
  };
  V.relayOut = function (buf) {
    if (!this.sending || this.muted || !this.rch) return;
    var s = 0, i; for (i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    var lvl = Math.sqrt(s / buf.length);
    /* si spedisce solo quando si parla (con un breve strascico), per non intasare il collegamento */
    if (lvl > 0.012) this.talkUntil = Date.now() + 500;
    if (!this.talkUntil || Date.now() > this.talkUntil) return;
    var me = String(this.api.myPeerId() || ''), idb = new TextEncoder().encode(me);
    var out = new Uint8Array(2 + idb.length + 5 + buf.length), o = 0;
    out[o++] = 1; out[o++] = idb.length; out.set(idb, o); o += idb.length;
    var sq = ++this.rseq; out[o++] = (sq >>> 24) & 255; out[o++] = (sq >>> 16) & 255; out[o++] = (sq >>> 8) & 255; out[o++] = sq & 255;
    out[o++] = Math.min(255, Math.round(lvl * 1000));
    for (i = 0; i < buf.length; i++) out[o++] = mulawEnc(buf[i]);
    this.rch.send(out);
  };
  V.relayIn = function (b) {
    if (!this.on || b[0] !== 1) return;
    var L = b[1], id = new TextDecoder().decode(b.subarray(2, 2 + L)), o = 2 + L;
    if (!id || id === String(this.api.myPeerId())) return;
    if (this.isLive(id)) return; /* già lo sentiamo dalla chiamata diretta */
    var sq = ((b[o] << 24) >>> 0) + (b[o + 1] << 16) + (b[o + 2] << 8) + b[o + 3]; o += 4;
    var lvl = b[o++] / 1000, ctx = this.api.audioCtx();
    var r = this.rx[id] || (this.rx[id] = { seq: 0, t: 0, at: 0, level: 0, gain: null });
    if (sq <= r.seq && sq > r.seq - 1000) return; /* doppione da un secondo server */
    r.seq = sq; r.at = Date.now(); r.level = lvl;
    if (!ctx) return;
    if (!r.gain) { r.gain = ctx.createGain(); r.gain.connect(ctx.destination); }
    r.gain.gain.value = this.volumes[id] ? 0 : 1;
    var pcm = b.subarray(o), up = ctx.sampleRate / RATE, n = Math.floor(pcm.length * up), ab = ctx.createBuffer(1, n, ctx.sampleRate), d = ab.getChannelData(0);
    for (var i = 0; i < n; i++) { var t = i / up, k = Math.floor(t), f = t - k, a = MU[pcm[k]], z = MU[pcm[Math.min(pcm.length - 1, k + 1)]]; d[i] = a + (z - a) * f; }
    var now = ctx.currentTime;
    if (r.t < now + 0.04) r.t = now + 0.16;   /* piccola riserva contro i ritardi della rete */
    if (r.t > now + 1.2) return;               /* troppo indietro: si salta, meglio che accumulare ritardo */
    var s = ctx.createBufferSource(); s.buffer = ab; s.connect(r.gain); s.start(r.t);
    r.t += ab.duration;
  };

  V.acquire = function () {
    var self = this;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return Promise.reject({ name: 'NoSecure' });
    }
    return navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false
    }).then(function (s) { self.stream = s; self.listen = false; return s; });
  };

  /* Traccia muta per chi ascolta soltanto (microfono negato o assente). */
  V.silentStream = function () {
    var ctx = this.api.audioCtx();
    var dest = ctx.createMediaStreamDestination();
    var osc = ctx.createConstantSource ? ctx.createConstantSource() : ctx.createOscillator();
    var g = ctx.createGain(); g.gain.value = 0;
    osc.connect(g); g.connect(dest); osc.start();
    this.stream = dest.stream; this.listen = true;
    return dest.stream;
  };

  V.startMeters = function () {
    var self = this, ctx = this.api.audioCtx();
    if (!this.listen && this.stream) {
      try {
        var src = ctx.createMediaStreamSource(this.stream);
        this.localAnalyser = ctx.createAnalyser(); this.localAnalyser.fftSize = 512;
        src.connect(this.localAnalyser);
      } catch (e) { this.localAnalyser = null; }
    }
    clearInterval(this.meter);
    this.meter = setInterval(function () {
      var map = {};
      if (self.localAnalyser && !self.muted) map[self.api.myPeerId()] = level(self.localAnalyser) > 0.035;
      Object.keys(self.calls).forEach(function (id) {
        var c = self.calls[id];
        if (c.analyser) map[id] = level(c.analyser) > 0.035;
      });
      Object.keys(self.rx).forEach(function (id) { var r = self.rx[id]; if (Date.now() - r.at < 400 && r.level > 0.02) map[id] = true; });
      self.api.onSpeaking(map);
    }, 140);
  };
  function level(an) {
    var d = new Uint8Array(an.fftSize);
    an.getByteTimeDomainData(d);
    var s = 0;
    for (var i = 0; i < d.length; i++) { var x = (d[i] - 128) / 128; s += x * x; }
    return Math.sqrt(s / d.length);
  }

  V.stop = function () {
    var self = this;
    this.on = false;
    Object.keys(this.calls).forEach(function (id) { self.drop(id); });
    if (this.stream) this.stream.getTracks().forEach(function (t) { t.stop(); });
    this.relayClose();
    this.stream = null; this.localAnalyser = null; this.muted = false; this.listen = false;
    clearInterval(this.meter);
    this.api.onSpeaking({});
    this.api.onChange();
  };

  V.setMuted = function (b) {
    this.muted = b;
    if (this.stream && !this.listen) this.stream.getAudioTracks().forEach(function (t) { t.enabled = !b; });
    this.api.onChange();
  };

  V.setPeerMuted = function (id, b) {
    this.volumes[id] = b;
    if (this.calls[id] && this.calls[id].audio) this.calls[id].audio.muted = b;
    if (this.rx[id] && this.rx[id].gain) this.rx[id].gain.gain.value = b ? 0 : 1;
  };

  V.drop = function (id) {
    var c = this.calls[id];
    if (!c) return;
    delete this.calls[id];
    try { c.call.close(); } catch (e) {}
    if (c.audio) { c.audio.srcObject = null; c.audio.remove(); }
    this.api.onChange();
  };

  V.attach = function (id, call) {
    var self = this;
    var entry = { call: call, audio: null, stream: null, analyser: null, state: 'connecting', at: Date.now() };
    this.calls[id] = entry;
    call.on('stream', function (remote) {
      if (self.calls[id] !== entry || entry.stream === remote) return;
      entry.stream = remote;
      entry.state = 'live';
      var a = document.createElement('audio');
      a.autoplay = true; a.setAttribute('playsinline', ''); a.srcObject = remote;
      a.muted = !!self.volumes[id];
      a.style.display = 'none';
      document.body.appendChild(a);
      entry.audio = a;
      var p = a.play();
      if (p && p.catch) p.catch(function () { self.api.onBlocked(); });
      try {
        var ctx = self.api.audioCtx();
        var src = ctx.createMediaStreamSource(remote);
        entry.analyser = ctx.createAnalyser(); entry.analyser.fftSize = 512;
        src.connect(entry.analyser);
      } catch (e) {}
      self.api.onChange();
    });
    function ended() {
      if (self.calls[id] === entry) { self.drop(id); self.retry[id] = Date.now() + 4000; }
    }
    call.on('close', ended);
    call.on('error', ended);
    this.api.onChange();
  };
  V.retry = {};

  V.incoming = function (call) {
    if (!this.on || !this.stream) { try { call.close(); } catch (e) {} return; }
    var id = call.peer;
    if (this.calls[id]) this.drop(id);
    call.answer(this.stream);
    this.attach(id, call);
  };

  /* Allinea le chiamate con chi risulta in voce nello stato di gioco. */
  V.reconcile = function (players) {
    if (!this.on || !this.stream) return;
    var me = this.api.myPeerId(), self = this, peer = this.api.getPeer();
    if (!me || !peer) return;
    var want = {};
    players.forEach(function (p) { if (p.voice && p.peerId && p.peerId !== me) want[p.peerId] = true; });
    this.relayOpen();
    Object.keys(want).forEach(function (id) { if (!self.since[id]) self.since[id] = Date.now(); });
    Object.keys(this.since).forEach(function (id) { if (!want[id]) { delete self.since[id]; delete self.rx[id]; } });
    this.relayCheck();
    Object.keys(this.calls).forEach(function (id) {
      var c = self.calls[id];
      if (!want[id] || (c.state === 'connecting' && Date.now() - c.at > 15000)) self.drop(id);
    });
    Object.keys(want).forEach(function (id) {
      if (self.calls[id]) return;
      if (me > id) return; /* chiama sempre chi ha l'identificativo minore: niente doppie chiamate */
      if (self.retry[id] && Date.now() < self.retry[id]) return;
      self.retry[id] = Date.now() + 5000;
      var call = peer.call(id, self.stream);
      if (call) self.attach(id, call);
    });
  };

  V.peerState = function (id) {
    var c = this.calls[id];
    if (this.isLive(id)) return 'live';
    if (this.rx[id] && Date.now() - this.rx[id].at < 8000) return 'relay';
    if (this.sending && this.since[id] && Date.now() - this.since[id] > 6000) return 'relay';
    return c ? c.state : null;
  };

  root.Net = {
    makeCode: makeCode, makeToken: makeToken, cleanName: cleanName, HostCore: HostCore, HostLink: HostLink,
    ClientLink: ClientLink, Voice: Voice, loadPeerLib: loadPeerLib, PREFIX: PREFIX, PLACES: PLACES, HUES: HUES, PEER_OPTS: PEER_OPTS, dial: dial, fixConn: fixConn
  };
})(typeof self !== 'undefined' ? self : this);
