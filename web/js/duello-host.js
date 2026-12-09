/* Duello dei Prodigi: il tavolo che tiene la partita (sul dispositivo di chi la crea). Stessa struttura degli altri giochi,
   ma sempre in due: un amico oppure un bot. */
(function (root) {
  'use strict';
  var E = root.Duello, N = root.Net;
  var BOT_NAMES = ['Aspasia', 'Dario', 'Zenobia', 'Ottavio', 'Nefer', 'Leonida', 'Saffo', 'Ciro'];
  var BOT_AV = ['p:duello-architetta', 'p:duello-stratega', 'p:duello-astronoma', 'p:duello-mercante', 'p:duello-sacerdotessa', 'p:duello-generale', 'p:duello-poetessa', 'p:duello-re'];
  var COLORS = ['#c8372b', '#2f62b8', '#3d8f3e', '#e2b21e', '#8a4fb8', '#e07a2a'];
  var PLACES = 'ABCDEF', GRACE = 30000, MAX = 2, TIMES = [0, 30, 45, 60, 90, 120, 180];
  function cleanAv(av) {
    av = String(av || '');
    if (/^p:[a-z-]{2,32}$/.test(av)) return av;
    if (/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(av) && av.length < 60000) return av;
    return 'p:duello-architetta';
  }
  function cleanName(n) { n = String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14); return n || 'Viandante'; }
  function makePid() { return 'u' + Math.random().toString(36).slice(2, 9); }

  function DuelloCore(cfg) {
    this.code = cfg.code; this.out = cfg.out; this.persist = cfg.persist || function () {};
    this.rng = cfg.rng || Math.random; this.solo = !!cfg.solo;
    this.players = []; this.g = null;
    this.opts = { turnSeconds: 90, first: 'random' };
    this.paused = false; this.pauseLeft = null; this.avSig = ''; this.hostToken = cfg.token;
    this.key = null; this.deadline = null; this.total = 0; this.t1 = null; this.t2 = null; this.seq = 0;
  }
  var H = DuelloCore.prototype;
  H.max = function () { return MAX; };
  H.seatOf = function (token) { for (var i = 0; i < this.players.length; i++) if (this.players[i].token === token) return i; return -1; };
  H.addPlayer = function (name, token, peerId, bot, av) {
    var taken = this.players.map(function (p) { return p.name.toLowerCase(); }), base = cleanName(name), nm = base, k = 2;
    while (taken.indexOf(nm.toLowerCase()) >= 0) { nm = base.slice(0, 12) + ' ' + k; k++; }
    var usedC = this.players.map(function (p) { return p.hue; });
    var hue = COLORS.filter(function (h) { return usedC.indexOf(h) < 0; })[0] || COLORS[0];
    var used = this.players.map(function (p) { return p.place; });
    var place = PLACES.split('').filter(function (l) { return used.indexOf(l) < 0; })[0] || 'A';
    if (bot && !av) { var usedAv = this.players.map(function (x) { return x.av; }); av = BOT_AV.filter(function (a) { return usedAv.indexOf(a) < 0; })[0] || BOT_AV[0]; }
    var p = { token: token, name: nm, hue: hue, peerId: peerId || null, connected: true, bot: !!bot, pid: makePid(), av: cleanAv(av), avv: 1, place: place, voice: false, muted: false, listen: false, lostAt: 0 };
    if (bot) p.level = 'normal';
    this.players.push(p);
    return p;
  };
  H.join = function (msg, reply) {
    var token = msg.token, seat = this.seatOf(token);
    if (seat >= 0) {
      var p = this.players[seat];
      p.connected = true; p.lostAt = 0; p.peerId = msg.peerId || p.peerId;
      if (msg.av) { var na = cleanAv(msg.av); if (na !== p.av) { p.av = na; p.avv++; } }
      p.voice = false; p.muted = false; p.listen = false;
      this.after(); return token;
    }
    if (this.g) {
      if (typeof msg.claim === 'number' && this.players[msg.claim] && !this.players[msg.claim].connected && !this.players[msg.claim].bot) {
        var q = this.players[msg.claim];
        q.token = token; q.peerId = msg.peerId; q.connected = true; q.lostAt = 0;
        if (msg.av) { q.av = cleanAv(msg.av); q.avv++; }
        this.after(); return token;
      }
      var free = [];
      this.players.forEach(function (pl, i) { if (!pl.connected && !pl.bot) free.push({ i: i, name: pl.name }); });
      reply({ t: 'reject', why: free.length ? 'seats' : 'started', seats: free });
      return null;
    }
    /* un bot lascia il posto a una persona che arriva */
    if (this.players.length >= MAX) {
      var bi = -1; this.players.forEach(function (pl, i) { if (pl.bot) bi = i; });
      if (bi < 0) { reply({ t: 'reject', why: 'full', max: MAX }); return null; }
      this.players.splice(bi, 1);
    }
    this.addPlayer(msg.name, token, msg.peerId, false, msg.av);
    this.after(); return token;
  };
  H.lost = function (token) {
    var s = this.seatOf(token);
    if (s < 0) return;
    var p = this.players[s];
    p.voice = false; p.muted = false; p.listen = false;
    if (!this.g) { if (token !== this.hostToken) this.players.splice(s, 1); this.after(); return; }
    p.connected = false; p.lostAt = Date.now();
    this.after();
  };
  H.isHost = function (token) { return token === this.hostToken; };
  H.onMessage = function (token, m) {
    var seat = this.seatOf(token);
    if (seat < 0 || !m) return;
    var g = this.g, p = this.players[seat], err;
    switch (m.t) {
      case 'move':
        if (!g || this.paused || !m.m) return;
        err = E.act(g, seat, m.m);
        if (err) return this.out(token, { t: 'toast', text: err, bad: true });
        return this.after();
      case 'emote': return this.broadcastRaw({ t: 'emote', p: seat, e: String(m.e).slice(0, 8) });
      case 'chat':
        var text = String(m.text || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 240);
        if (text) this.broadcastRaw({ t: 'chat', p: seat, text: text });
        return;
      case 'place':
        if (PLACES.indexOf(m.place) < 0) return;
        p.place = m.place;
        if (p.voice && this.voiceOwner(p.place, token)) { p.voice = false; p.muted = false; p.listen = false; this.out(token, { t: 'voiceOff', by: this.voiceOwner(p.place, token).name }); }
        return this.after();
      case 'voice': return this.onVoice(token, p, m);
      case 'profile':
        if (m.av) { var na = cleanAv(m.av); if (na !== p.av) { p.av = na; p.avv++; } }
        if (m.name && !this.g) { var nn = cleanName(m.name); if (!this.players.some(function (x) { return x !== p && x.name.toLowerCase() === nn.toLowerCase(); })) p.name = nn; }
        return this.after();
      case 'color':
        if (this.g || COLORS.indexOf(m.c) < 0 || this.players.some(function (x) { return x.hue === m.c; })) return;
        p.hue = m.c; return this.after();
    }
    if (!this.isHost(token)) return;
    switch (m.t) {
      case 'opt':
        if (this.g) return;
        if (m.k === 'turnSeconds' && TIMES.indexOf(m.v) >= 0) this.opts.turnSeconds = m.v;
        if (m.k === 'first' && ['random', 'host', 'guest'].indexOf(m.v) >= 0) this.opts.first = m.v;
        return this.after();
      case 'addBot':
        if (this.g || this.players.length >= MAX) return;
        var names = this.players.map(function (x) { return x.name; });
        this.addPlayer(BOT_NAMES.filter(function (b) { return names.indexOf(b) < 0; })[Math.floor(this.rng() * 6)] || BOT_NAMES[0], 'bot' + N.makeToken(), null, true);
        return this.after();
      case 'botLevel':
        if (this.g || !this.players[m.i] || !this.players[m.i].bot || E.LEVELS.indexOf(m.v) < 0) return;
        this.players[m.i].level = m.v; return this.after();
      case 'pause': return this.setPause(!!m.v);
      case 'kick':
        if (this.g || !this.players[m.i] || this.players[m.i].token === this.hostToken) return;
        var gone = this.players[m.i]; this.players.splice(m.i, 1);
        if (!gone.bot) this.out(gone.token, { t: 'kicked' });
        return this.after();
      case 'start': return this.start();
      case 'rematch':
        if (!this.g || this.g.phase !== 'gameOver') return;
        this.g = null; this.key = null; return this.after();
    }
  };
  H.voiceOwner = function (place, except) { for (var i = 0; i < this.players.length; i++) { var p = this.players[i]; if (p.voice && p.place === place && p.token !== except) return p; } return null; };
  H.onVoice = function (token, p, m) {
    if (m.on) {
      var other = this.voiceOwner(p.place, token);
      if (other && !m.takeover) { this.out(token, { t: 'voiceBusy', name: other.name }); return; }
      if (other) { other.voice = false; other.muted = false; other.listen = false; this.out(other.token, { t: 'voiceOff', by: p.name }); }
      p.voice = true; p.muted = !!m.muted; p.listen = !!m.listen;
    } else { p.voice = false; p.muted = false; p.listen = false; }
    this.after();
  };
  H.start = function () {
    if (this.g || this.players.length !== 2) return;
    var seed = Math.floor(this.rng() * 2147483000) + 1, hs = this.seatOf(this.hostToken), f;
    if (this.opts.first === 'host') f = hs; else if (this.opts.first === 'guest') f = 1 - hs;
    this.g = E.newGame({ first: f }, seed);
    this.g.id = this.code + '-' + Date.now().toString(36);
    this.paused = false; this.pauseLeft = null;
    this.after();
  };
  H.after = function () { this.schedule(); this.sendAvatars(); this.broadcast(); this.save(); };
  H.canPause = function () { var self = this; return !!this.g && this.g.phase !== 'gameOver' && this.players.every(function (p) { return p.bot || p.token === self.hostToken; }); };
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
    var w = E.waitingFor(g);
    if (w < 0) { this.deadline = null; return; }
    var now = Date.now(), pd = g.pending, key = g.age + '|' + w + '|' + (pd ? pd.type : g.phase) + '|' + g.evSeq;
    if (key !== this.key) {
      this.key = key;
      var limit = this.opts.turnSeconds * 1000;
      this.total = limit; this.deadline = limit ? now + limit : null;
    }
    var p = this.players[w];
    if (this.deadline && !p.bot) this.t1 = setTimeout(function () { self.autoAct(true); }, Math.max(0, this.deadline - now));
    var delay = null;
    /* i bot si prendono un attimo: si vede cosa succede; un po' di più all'inizio di un'era (c'è il cartello) */
    if (p.bot) delay = pd ? 700 + this.rng() * 500 : g.phase === 'draft' ? 1100 + this.rng() * 600 : (this.lastAge !== g.age ? 2600 : 1100 + this.rng() * 900);
    else if (!p.connected) delay = Math.max(3000, (p.lostAt || now) + GRACE - now);
    this.lastAge = g.age;
    if (delay !== null) this.t2 = setTimeout(function () { self.autoAct(false); }, delay);
  };
  H.autoAct = function (expired) {
    var g = this.g;
    if (!g || this.paused || g.phase === 'gameOver') return;
    var w = E.waitingFor(g);
    if (w < 0) return;
    var p = this.players[w], m = E.botMove(g, w, p.bot ? p.level || 'normal' : 'normal');
    if (!m || E.act(g, w, m)) {
      /* rete di sicurezza: se la mossa scelta non va, si fa la mossa più semplice */
      var pd = g.pending;
      if (pd && pd.type === 'start') E.act(g, w, { t: 'answer', v: w });
      else if (g.phase === 'play' && !pd) E.act(g, w, { t: 'discard', slot: E.accessibleList(g)[0] });
    }
    if (!p.bot) this.broadcastRaw({ t: 'toast', auto: { expired: !!expired, who: p.name }, text: (expired ? 'Tempo scaduto: ' : p.name + ' è assente: ') + 'si è giocato in automatico.' });
    this.after();
  };
  H.sendAvatars = function (force) {
    var sig = this.players.map(function (p) { return p.pid + ':' + p.avv; }).join('|');
    if (sig === this.avSig && !force) return;
    this.avSig = sig;
    var map = {}; this.players.forEach(function (p) { map[p.pid] = p.av; });
    this.broadcastRaw({ t: 'avatars', map: map });
  };
  function pub(g, P, i) {
    return { coins: P.coins, cards: P.cards.slice(), wonders: P.wonders.map(function (w) { return { id: w.id, built: !!w.built, lost: !!w.lost, age: w.age || 0 }; }),
      tokens: P.tokens.slice(), sci: E.sciSymbols(P), st: P.st, score: E.scoreOf(g, i) };
  }
  H.viewFor = function (seat) {
    var g = this.g, self = this;
    var v = { t: 'state', game: 'duello', code: this.code, seq: ++this.seq, phase: g ? g.phase : 'lobby', me: seat, amHost: this.players[seat] && this.players[seat].token === this.hostToken,
      solo: this.solo, opts: this.opts, max: MAX,
      players: this.players.map(function (p, i) {
        var o = { name: p.name, hue: p.hue, connected: p.connected, bot: p.bot, level: p.bot ? p.level || 'normal' : undefined, place: p.place, voice: p.voice, pid: p.pid, avv: p.avv,
          muted: p.muted, listen: p.listen, peerId: p.peerId, isHost: p.token === self.hostToken };
        if (g && g.pl[i]) Object.assign(o, pub(g, g.pl[i], i));
        return o;
      }) };
    if (g) {
      var w = E.waitingFor(g), pd = g.pending;
      v.gameId = g.id; v.age = g.age; v.cur = g.cur; v.first = g.first; v.pawn = g.pawn; v.loot = g.loot; v.board = g.board.slice(); v.boxN = g.box.length;
      v.discard = g.discard.slice(); v.wondersBuilt = E.wondersBuilt(g);
      v.draft = g.draft ? { offer: g.draft.offer.slice(), round: g.draft.round, step: g.draft.step, order: g.draft.order } : null;
      v.struct = g.struct.map(function (s, k) { return { c: s.up ? s.c : null, guild: !s.up && E.CARD[s.c].col === 'purple', r: s.r, x: s.x, up: s.up, gone: s.gone, acc: !s.gone && E.accessible(g, k) }; });
      v.left = E.structLeft(g);
      v.events = g.events; v.waiting = w; v.pend = pd ? { seat: pd.seat, type: pd.type } : null;
      if (pd && pd.seat === seat) {
        var a = { type: pd.type };
        if (pd.type === 'destroy') a.col = pd.col;
        if (pd.type === 'library') a.opts = pd.opts.slice();
        if (pd.type === 'start') a.age = pd.age;
        v.ask = a;
      } else v.ask = null;
      /* i costi per chi deve giocare: ogni carta libera e ogni prodigio */
      if (g.phase === 'play' && w === seat && !pd) {
        v.costs = {}; v.wcost = {};
        E.accessibleList(g).forEach(function (k) { v.costs[k] = E.costFor(g, seat, g.struct[k].c, false); });
        g.pl[seat].wonders.forEach(function (x) { if (!x.built && !x.lost) v.wcost[x.id] = E.costFor(g, seat, x.id, true); });
        v.disc = E.discardValue(g, seat);
      }
      v.prices = [0, 1].map(function (s) { var o = {}; E.D.RES.forEach(function (r) { o[r] = E.price(g, s, r); }); return o; });
      v.paused = this.paused; v.canPause = this.canPause();
      if (g.phase === 'gameOver') { v.win = g.win; v.final = g.final || [E.scoreOf(g, 0), E.scoreOf(g, 1)]; v.winners = E.winners(g); }
    }
    v.timeLeft = this.paused ? this.pauseLeft : this.deadline ? Math.max(0, this.deadline - Date.now()) : null;
    v.timeTotal = this.total;
    return v;
  };
  H.broadcast = function () { var self = this; this.players.forEach(function (p, i) { if (!p.bot && p.connected) self.out(p.token, self.viewFor(i)); }); };
  H.broadcastRaw = function (m) { var self = this; this.players.forEach(function (p) { if (!p.bot && p.connected) self.out(p.token, m); }); };
  H.save = function () {
    if (this.solo) return;
    if (this.g && this.g.phase === 'gameOver') { this.persist(null); return; }
    this.persist({ code: this.code, g: this.g, opts: this.opts, hostToken: this.hostToken, savedAt: Date.now(),
      players: this.players.map(function (p) { return { token: p.token, name: p.name, hue: p.hue, peerId: null, connected: p.bot, bot: p.bot, level: p.level, place: p.place, pid: p.pid, av: p.av, avv: p.avv, voice: false, muted: false, listen: false, lostAt: p.bot ? 0 : Date.now() }; }) });
  };
  H.restore = function (s) {
    this.g = s.g; this.opts = s.opts; this.players = s.players; this.hostToken = s.hostToken;
    this.players.forEach(function (p) { if (!p.pid) p.pid = makePid(); p.avv = (p.avv || 1) + 1; });
  };
  root.DuelloCore = DuelloCore;
  root.DuelloCore.COLORS = COLORS;
})(typeof self !== 'undefined' ? self : this);
