/* Sabbie dell'Impero: il tavolo che tiene la partita (sul dispositivo di chi la crea). Stessa struttura degli altri giochi. */
(function (root) {
  'use strict';
  var E = root.Sabbie, N = root.Net;
  var BOT_NAMES = ['Zahra', 'Idris', 'Leyla', 'Omar', 'Samira', 'Tarek', 'Nadia', 'Yusuf'];
  var BOT_AV = ['p:sabbie-nomade', 'p:sabbie-guerriera', 'p:sabbie-contrabbandiera', 'p:sabbie-capitano', 'p:sabbie-anziana', 'p:sabbie-navigatore', 'p:sabbie-mercante', 'p:sabbie-legionario'];
  var COLORS = ['#c8372b', '#2f62b8', '#3d8f3e', '#e2b21e', '#8a4fb8', '#e07a2a'];
  var PLACES = 'ABCDEF', GRACE = 30000, MAX = 4, TIMES = [0, 45, 60, 90, 120, 180];
  function cleanAv(av) {
    av = String(av || '');
    if (/^p:[a-z-]{2,32}$/.test(av)) return av;
    if (/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(av) && av.length < 60000) return av;
    return 'p:sabbie-nomade';
  }
  function cleanName(n) { n = String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14); return n || 'Viandante'; }
  function makePid() { return 'u' + Math.random().toString(36).slice(2, 9); }
  function shuffleArr(a, rng) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function SabbieCore(cfg) {
    this.code = cfg.code; this.out = cfg.out; this.persist = cfg.persist || function () {};
    this.rng = cfg.rng || Math.random; this.solo = !!cfg.solo;
    this.players = []; this.g = null;
    this.opts = { contracts: false, turnSeconds: 90, teams: false };
    this.paused = false; this.pauseLeft = null; this.avSig = ''; this.hostToken = cfg.token;
    this.key = null; this.deadline = null; this.total = 0; this.t1 = null; this.t2 = null; this.seq = 0;
  }
  var H = SabbieCore.prototype;
  /* in 6 si gioca solo a squadre (3 contro 3) */
  H.max = function () { return this.opts.teams ? 6 : MAX; };
  H.seatOf = function (token) { for (var i = 0; i < this.players.length; i++) if (this.players[i].token === token) return i; return -1; };
  H.addPlayer = function (name, token, peerId, bot, av) {
    var taken = this.players.map(function (p) { return p.name.toLowerCase(); }), base = cleanName(name), nm = base, k = 2;
    while (taken.indexOf(nm.toLowerCase()) >= 0) { nm = base.slice(0, 12) + ' ' + k; k++; }
    var used = this.players.map(function (p) { return p.place; });
    var place = PLACES.split('').filter(function (l) { return used.indexOf(l) < 0; })[0] || 'A';
    var usedC = this.players.map(function (p) { return p.hue; });
    var hue = COLORS.filter(function (h) { return usedC.indexOf(h) < 0; })[0] || COLORS[0];
    if (bot && !av) { var usedAv = this.players.map(function (x) { return x.av; }); av = BOT_AV.filter(function (a) { return usedAv.indexOf(a) < 0; })[0] || BOT_AV[0]; }
    var p = { token: token, name: nm, hue: hue, peerId: peerId || null, connected: true, bot: !!bot, pid: makePid(), av: cleanAv(av), avv: 1, place: place, voice: false, muted: false, listen: false, lostAt: 0, leader: null };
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
  H.leaderFree = function (id, except) { return !this.players.some(function (x) { return x !== except && x.leader === id; }); };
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
      case 'leader':
        if (g) return;
        if (m.id && (!E.LEAD[m.id] || !this.leaderFree(m.id, p))) return;
        p.leader = m.id || null; return this.after();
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
        if (m.k === 'contracts') this.opts.contracts = !!m.v;
        if (m.k === 'turnSeconds' && TIMES.indexOf(m.v) >= 0) this.opts.turnSeconds = m.v;
        if (m.k === 'teams') { if (!m.v && this.players.length > MAX) return; this.opts.teams = !!m.v; }
        return this.after();
      case 'order':
        if (this.g) return;
        var j = m.i + m.d;
        if (j < 0 || j >= this.players.length || !this.players[m.i]) return;
        var tmp = this.players[m.i]; this.players[m.i] = this.players[j]; this.players[j] = tmp;
        return this.after();
      case 'addBot':
        if (this.g || this.players.length >= this.max()) return;
        var names = this.players.map(function (x) { return x.name; });
        this.addPlayer(BOT_NAMES.filter(function (b) { return names.indexOf(b) < 0; })[0], 'bot' + N.makeToken(), null, true);
        return this.after();
      case 'botLevel':
        if (this.g || !this.players[m.i] || !this.players[m.i].bot || E.LEVELS.indexOf(m.v) < 0) return;
        this.players[m.i].level = m.v; return this.after();
      case 'botLeader':
        var b = this.players[m.i];
        if (this.g || !b || !b.bot) return;
        if (m.id && (!E.LEAD[m.id] || !this.leaderFree(m.id, b))) return;
        b.leader = m.id || null; return this.after();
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
    var teams = !!this.opts.teams;
    if (teams && this.players.length !== 6) return;
    var seed = Math.floor(this.rng() * 2147483000) + 1;
    this.g = E.newGame(this.players.length, { contracts: this.opts.contracts || teams, teams: teams, leaders: this.players.map(function (p, i) { return teams && E.D.SEATS[i][1] === 'cmd' ? null : p.leader; }) }, seed);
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
    var now = Date.now(), pd = g.pending, key = g.round + '|' + w + '|' + (pd ? pd.type : 'turn') + '|' + g.evSeq;
    if (key !== this.key) {
      this.key = key;
      var limit = this.opts.turnSeconds * 1000;
      this.total = limit; this.deadline = limit ? now + limit : null;
    }
    var p = this.players[w];
    if (this.deadline && !p.bot) this.t1 = setTimeout(function () { self.autoAct(true); }, Math.max(0, this.deadline - now));
    var delay = null;
    if (p.bot) delay = !pd ? 900 + this.rng() * 700 : pd.type === 'buy' ? 650 + this.rng() * 400 : 450 + this.rng() * 450;
    else if (!p.connected) delay = Math.max(3000, (p.lostAt || now) + GRACE - now);
    if (delay !== null) this.t2 = setTimeout(function () { self.autoAct(false); }, delay);
  };
  H.autoAct = function (expired) {
    var g = this.g;
    if (!g || this.paused || g.phase === 'gameOver') return;
    var w = E.waitingFor(g);
    if (w < 0) return;
    var p = this.players[w], m = E.botMove(g, w, p.bot ? p.level || 'normal' : 'normal');
    if (!m || E.act(g, w, m)) {
      /* rete di sicurezza: se la mossa scelta non va, si chiude il passo nel modo più semplice */
      if (g.pending && g.pending.type === 'buy') E.act(g, w, { t: 'endReveal' });
      else if (g.pending && g.pending.type === 'combat') E.act(g, w, { t: 'pass' });
      else if (g.pending) E.act(g, w, { t: 'answer', v: null });
      else E.act(g, w, { t: 'reveal' });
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
    return { vp: P.vp, spezia: P.spezia, oro: P.oro, acqua: P.acqua, supply: P.supply, garrison: P.garrison, troops: P.troops, worms: P.worms,
      agents: P.agents, out: P.out, spies: P.spies, hooks: P.hooks, council: P.council, sword: P.sword || P.swordUsed, done: P.done,
      cmd: !!P.cmd, team: g.teams ? g.team[i] : null, tokens: P.cmd ? P.tokens.slice() : null, guard: P.guard || 0, swordBonus: !!P.swordBonus, revealAct: P.cmd ? P.revealAct : -1, swords: P.done || g.phase !== 'turns' ? P.swords : 0,
      pers: P.done ? P.pers : 0, objFlipped: P.objFlipped, contractsDone: P.contractsDone, inf: P.inf, won: P.won, flipped: P.flipped, obj: P.obj, contracts: P.contracts, st: P.st,
      handN: P.hand.length, deckN: P.deck.length, discardN: P.discard.length, intrN: P.intr.length,
      played: P.played.map(function (u) { return g.cards[u]; }), revealed: P.revealed.map(function (u) { return g.cards[u]; }),
      discardTop: P.discard.length ? g.cards[P.discard[P.discard.length - 1]] : null, str: E.strength(g, i) };
  }
  H.viewFor = function (seat) {
    var g = this.g, self = this;
    var v = { t: 'state', game: 'sabbie', code: this.code, seq: ++this.seq, phase: g ? g.phase : 'lobby', me: seat, amHost: this.players[seat] && this.players[seat].token === this.hostToken,
      solo: this.solo, opts: this.opts, max: this.max(), seats: this.opts.teams ? E.D.SEATS : null,
      players: this.players.map(function (p, i) {
        var o = { name: p.name, hue: p.hue, connected: p.connected, bot: p.bot, level: p.bot ? p.level || 'normal' : undefined, place: p.place, voice: p.voice, pid: p.pid, avv: p.avv,
          muted: p.muted, listen: p.listen, peerId: p.peerId, isHost: p.token === self.hostToken, leader: g ? g.pl[i].leader : p.leader };
        if (g) Object.assign(o, pub(g, g.pl[i], i));
        return o;
      }) };
    if (g) {
      var P = g.pl[seat], w = E.waitingFor(g), pd = g.pending;
      v.gameId = g.id; v.round = g.round; v.turn = g.turn; v.first = g.first; v.conflict = g.conflict; v.conflictLeft = g.conflictDeck.length;
      v.row = g.row.map(function (u) { return [u, g.cards[u]]; }); v.reserve = g.reserve; v.deckLeft = g.deck.length;
      v.occ = g.occ; v.posts = g.posts; v.maker = g.maker; v.wall = g.wall; v.control = g.control; v.alliance = g.alliance; v.swordTaken = g.swordTaken;
      v.cOffer = g.cOffer; v.gopts = g.opts; v.spaces = g.spaces; v.facs = g.facs;
      if (g.teams) { v.teams = true; v.team = g.team; v.cmdSeat = g.cmd; v.allies = g.allies; v.throne = g.throne.map(function (u) { return [u, g.cards[u]]; }); v.teamScore = { imp: E.teamScore(g, 'imp'), pro: E.teamScore(g, 'pro') }; v.canAct = P.cmd ? E.tokenAllies(g, seat) : null; } v.combat = g.combat; v.lastCombat = g.lastCombat; v.events = g.events; v.shielded = E.shielded(g);
      v.waiting = w; v.pend = pd ? { seat: pd.seat, type: pd.type } : null;
      v.hand = P.hand.map(function (u) { return [u, g.cards[u]]; }); v.intr = P.intr.slice();
      v.myDeck = P.deck.map(function (u) { return g.cards[u]; }).sort(); v.myDiscard = P.discard.map(function (u) { return g.cards[u]; });
      if (pd && pd.seat === seat) {
        var a = {}; Object.keys(pd).forEach(function (k) { if (k !== 'ctx') a[k] = pd[k]; });
        if (pd.ctx && pd.ctx.space) a.space = pd.ctx.space;
        if (pd.type === 'trash') a.cands = pd.cands.map(function (c) { return [c[0], c[1], g.cards[c[1]]]; });
        if (pd.type === 'buy') a.pers = P.pers;
        if (pd.type === 'throne') a.opts = pd.opts.map(function (u) { return [u, g.cards[u]]; });
        delete a.then;
        v.ask = a;
      } else v.ask = null;
      v.legal = w === seat && !pd ? E.legalAgent(g, seat) : [];
      v.paused = this.paused; v.canPause = this.canPause();
      if (g.phase === 'gameOver') { v.winners = E.winners(g); v.rank = g.rank; }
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
      players: this.players.map(function (p) { return { token: p.token, name: p.name, hue: p.hue, peerId: null, connected: p.bot, bot: p.bot, level: p.level, place: p.place, pid: p.pid, av: p.av, avv: p.avv, leader: p.leader, voice: false, muted: false, listen: false, lostAt: p.bot ? 0 : Date.now() }; }) });
  };
  H.restore = function (s) {
    this.g = s.g; this.opts = s.opts; this.players = s.players; this.hostToken = s.hostToken;
    this.players.forEach(function (p) { if (!p.pid) p.pid = makePid(); p.avv = (p.avv || 1) + 1; });
  };
  root.SabbieCore = SabbieCore;
  root.SabbieCore.COLORS = COLORS;
  root.SabbieCore.shuffle = shuffleArr;
})(typeof self !== 'undefined' ? self : this);
