/* Il Feudo: il tavolo che tiene la partita (sul dispositivo di chi la crea). Stessa struttura del tavolo dei Maghi. */
(function (root) {
  'use strict';
  var F = root.Feudo, N = root.Net;
  var BOT_NAMES = ['Guglielmo', 'Matilde', 'Ugolino', 'Beatrice', 'Rinaldo', 'Costanza', 'Bertoldo', 'Ildegarda'];
  var BOT_AV = ['p:feudo-castellana', 'p:feudo-cavaliere', 'p:feudo-contadina', 'p:feudo-monaco', 'p:feudo-mastro', 'p:feudo-mugnaia', 'p:feudo-araldo', 'p:feudo-viandante'];
  var COLORS = ['#c8372b', '#2f62b8', '#3d8f3e', '#e2b21e', '#2e2a2a', '#b45cc0'];
  var PLACES = 'ABCDEF', GRACE = 30000;
  function cleanAv(av) {
    av = String(av || '');
    if (/^p:[a-z-]{2,32}$/.test(av)) return av;
    if (/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(av) && av.length < 60000) return av;
    return 'p:monella';
  }
  function cleanName(n) { n = String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14); return n || 'Viandante'; }
  function makePid() { return 'u' + Math.random().toString(36).slice(2, 9); }

  function FeudoCore(cfg) {
    this.code = cfg.code; this.out = cfg.out; this.persist = cfg.persist || function () {};
    this.rng = cfg.rng || Math.random; this.solo = !!cfg.solo;
    this.players = []; this.g = null;
    this.opts = { river: false, inns: false, traders: false, king: false, abbey: false, noFarmers: false, turnSeconds: 60 };
    this.paused = false; this.pauseLeft = null; this.avSig = ''; this.hostToken = cfg.token;
    this.key = null; this.deadline = null; this.total = 0; this.t1 = null; this.t2 = null; this.seq = 0;
  }
  var H = FeudoCore.prototype;
  H.max = function () { return F.maxPlayers(this.opts); };
  H.seatOf = function (token) { for (var i = 0; i < this.players.length; i++) if (this.players[i].token === token) return i; return -1; };
  H.addPlayer = function (name, token, peerId, bot, av) {
    var taken = this.players.map(function (p) { return p.name.toLowerCase(); }), base = cleanName(name), nm = base, k = 2;
    while (taken.indexOf(nm.toLowerCase()) >= 0) { nm = base.slice(0, 12) + ' ' + k; k++; }
    var used = this.players.map(function (p) { return p.place; });
    var place = PLACES.split('').filter(function (l) { return used.indexOf(l) < 0; })[0] || 'A';
    var usedC = this.players.map(function (p) { return p.hue; });
    var hue = COLORS.filter(function (h) { return usedC.indexOf(h) < 0; })[0] || COLORS[0];
    if (bot && !av) { var usedAv = this.players.map(function (x) { return x.av; }); av = BOT_AV.filter(function (a) { return usedAv.indexOf(a) < 0; })[0] || BOT_AV[0]; }
    var p = { token: token, name: nm, hue: hue, peerId: peerId || null, connected: true, bot: !!bot, pid: makePid(), av: cleanAv(av), avv: 1, place: place, voice: false, muted: false, listen: false, lostAt: 0 };
    if (bot) { p.level = 'normal'; p.style = { bias: Math.round((this.rng() * 0.8 - 0.4) * 100) / 100, risk: Math.round(this.rng() * 100) / 100 }; }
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
    if (this.players.length >= this.max()) { reply({ t: 'reject', why: 'full', max: this.max() }); return null; }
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
    var g = this.g, p = this.players[seat], r;
    switch (m.t) {
      case 'tile':
        if (!g || this.paused) return;
        r = F.place(g, seat, +m.x, +m.y, +m.r, !!m.abbey);
        if (!r.ok) return this.out(token, { t: 'toast', text: r.why, bad: true });
        return this.after();
      case 'fol':
        if (!g || this.paused) return;
        r = F.follower(g, seat, m.skip ? null : { f: +m.f, k: String(m.k) });
        if (!r.ok) return this.out(token, { t: 'toast', text: r.why, bad: true });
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
        if (['river', 'inns', 'traders', 'king', 'abbey', 'noFarmers'].indexOf(m.k) >= 0) this.opts[m.k] = !!m.v;
        if (m.k === 'turnSeconds' && [0, 30, 45, 60, 90, 120, 180].indexOf(m.v) >= 0) this.opts.turnSeconds = m.v;
        /* senza locande e cattedrali si torna al massimo di 5 */
        while (this.players.length > this.max()) { var out = this.players.filter(function (x) { return x.bot; }).pop(); if (!out) { this.opts.inns = true; break; } this.players.splice(this.players.indexOf(out), 1); }
        return this.after();
      case 'move':
        if (this.g) return;
        var j = m.i + m.d;
        if (j < 0 || j >= this.players.length || !this.players[m.i]) return;
        var tmp = this.players[m.i]; this.players[m.i] = this.players[j]; this.players[j] = tmp;
        return this.after();
      case 'shuffle': if (this.g) return; F.shuffle(this.players, this.rng); return this.after();
      case 'addBot':
        if (this.g || this.players.length >= this.max()) return;
        var names = this.players.map(function (x) { return x.name; });
        this.addPlayer(BOT_NAMES.filter(function (b) { return names.indexOf(b) < 0; })[0], 'bot' + N.makeToken(), null, true);
        return this.after();
      case 'botLevel':
        if (this.g || !this.players[m.i] || !this.players[m.i].bot || F.LEVELS.indexOf(m.v) < 0) return;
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
    if (this.g || this.players.length < 2) return;
    this.g = F.newGame(this.players.length, this.opts, this.rng);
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
    var now = Date.now(), key = g.turnNo + '|' + g.turn;
    if (key !== this.key) {
      this.key = key;
      var limit = this.opts.turnSeconds * 1000;
      this.total = limit; this.deadline = limit ? now + limit : null;
    }
    if (this.deadline) this.t1 = setTimeout(function () { self.autoAct(true); }, Math.max(0, this.deadline - now));
    var p = this.players[g.turn], delay = null;
    if (p.bot) delay = g.phase === 'place' ? 1100 + this.rng() * 900 : 550 + this.rng() * 500;
    else if (!p.connected) delay = Math.max(3000, (p.lostAt || now) + GRACE - now);
    if (delay !== null) this.t2 = setTimeout(function () { self.autoAct(false); }, delay);
  };
  H.autoAct = function (expired) {
    var g = this.g;
    if (!g || this.paused || g.phase === 'gameOver') return;
    var seat = g.turn, p = this.players[seat];
    var ai = p.bot ? { level: p.level || 'normal', style: p.style, rng: this.rng } : { level: 'normal', rng: this.rng };
    if (g.phase === 'place') {
      var c = F.autoPlace(g, seat, ai);
      if (c) F.place(g, seat, c.x, c.y, c.r, c.abbey);
      if (g.phase === 'follower' && g.turn === seat && !p.bot) F.follower(g, seat, F.autoFollower(g, seat, ai));
    } else if (g.phase === 'follower') F.follower(g, seat, F.autoFollower(g, seat, ai));
    if (!p.bot) this.broadcastRaw({ t: 'toast', auto: { expired: !!expired, who: p.name, what: 'tile' }, text: (expired ? 'Tempo scaduto: ' : p.name + ' è assente: ') + 'la tessera è stata posata in automatico.' });
    this.after();
  };
  H.sendAvatars = function (force) {
    var sig = this.players.map(function (p) { return p.pid + ':' + p.avv; }).join('|');
    if (sig === this.avSig && !force) return;
    this.avSig = sig;
    var map = {}; this.players.forEach(function (p) { map[p.pid] = p.av; });
    this.broadcastRaw({ t: 'avatars', map: map });
  };
  H.viewFor = function (seat) {
    var g = this.g, self = this;
    var v = { t: 'state', game: 'feudo', code: this.code, seq: ++this.seq, phase: g ? g.phase : 'lobby', me: seat, amHost: this.players[seat] && this.players[seat].token === this.hostToken,
      solo: this.solo, opts: this.opts, max: this.max(),
      players: this.players.map(function (p, i) {
        var P = g ? g.pl[i] : null;
        return { name: p.name, hue: p.hue, connected: p.connected, bot: p.bot, level: p.bot ? p.level || 'normal' : undefined, place: p.place, voice: p.voice, pid: p.pid, avv: p.avv,
          muted: p.muted, listen: p.listen, peerId: p.peerId, isHost: p.token === self.hostToken,
          score: P ? P.score : 0, meeples: P ? P.meeples : 0, big: P ? P.big : 0, builder: P ? P.builder : 0, pig: P ? P.pig : 0, abbey: P ? P.abbey : 0, goods: P ? P.goods : null, cat: P ? P.cat : null };
      }) };
    if (g) {
      v.board = g.order.map(function (k) { var t = g.board[k]; return [t.t, t.x, t.y, t.r, t.m.map(function (m) { return [m.f, m.p, m.k]; })]; });
      v.turn = g.turn; v.cur = g.cur; v.last = g.last; v.turnNo = g.turnNo; v.bonus = g.bonus;
      v.pileLeft = F.remaining(g); v.riverLeft = g.riverPile.length; v.left = F.remainingCount(g);
      v.events = g.events; v.king = g.king; v.robber = g.robber; v.discards = g.discards.length; v.gopts = g.opts;
      if (g.turn === seat && g.phase === 'place') {
        v.legal = F.legal(g, g.cur);
        if (g.opts.abbey && g.pl[seat].abbey > 0) v.abbeyLegal = F.legal(g, 'AB').map(function (c) { return [c[0], c[1]]; });
      }
      if (g.turn === seat && g.phase === 'follower') v.fopts = F.followerOptions(g, seat);
      v.paused = this.paused; v.canPause = this.canPause(); v.gameId = g.id;
      if (g.phase === 'gameOver') { v.final = g.final; v.winners = F.winners(g); }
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
      players: this.players.map(function (p) { return { token: p.token, name: p.name, hue: p.hue, peerId: null, connected: p.bot, bot: p.bot, level: p.level, style: p.style, place: p.place, pid: p.pid, av: p.av, avv: p.avv, voice: false, muted: false, listen: false, lostAt: p.bot ? 0 : Date.now() }; }) });
  };
  H.restore = function (s) {
    this.g = s.g; this.opts = s.opts; this.players = s.players; this.hostToken = s.hostToken;
    this.players.forEach(function (p) { if (!p.pid) p.pid = makePid(); p.avv = (p.avv || 1) + 1; });
  };
  root.FeudoCore = FeudoCore;
  root.FeudoCore.COLORS = COLORS;
})(typeof self !== 'undefined' ? self : this);
