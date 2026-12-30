/* Giochi di gruppo: il tavolo comune (Rotte Segrete, Cento Lanterne). Fino a 16 dispositivi; su un dispositivo possono
   stare più persone (guests). Le regole di ogni gioco arrivano in G: opts, setOpt, lobby, start, move, view, timer. */
(function (root) {
  'use strict';
  var PLACES = 'ABCDEF', MAX = 16, SEATS = 24;
  var COLORS = ['#d9483b', '#2f7fd0', '#3c9a4c', '#e0a51e', '#8a55c4', '#e57a2c', '#1fa39a', '#d1569a', '#7a8b2a', '#5a6bd8', '#b0623a', '#4aa8d8', '#a83a5e', '#6bb04a', '#c79a5a', '#7d7f8c'];
  function cleanAv(av, d) {
    av = String(av || '');
    if (/^p:[a-z-]{2,32}$/.test(av)) return av;
    if (/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(av) && av.length < 60000) return av;
    return d;
  }
  function cleanName(n) { n = String(n || '').replace(/[\u0000-\u001f<>&"]/g, '').trim().slice(0, 14); return n || 'Viandante'; }
  function pid() { return 'u' + Math.random().toString(36).slice(2, 9); }

  function PartyCore(cfg, G) {
    this.G = G; this.code = cfg.code; this.out = cfg.out; this.persist = cfg.persist || function () {}; this.rng = cfg.rng || Math.random; this.solo = !!cfg.solo;
    this.players = []; this.g = null; this.opts = JSON.parse(JSON.stringify(G.opts)); this.hostToken = cfg.token; this.avSig = ''; this.seq = 0; this.key = null; this.deadline = null; this.total = 0; this.mem = {};
  }
  var H = PartyCore.prototype;
  H.seatOf = function (t) { for (var i = 0; i < this.players.length; i++) if (this.players[i].token === t) return i; return -1; };
  H.byPid = function (x) { return this.players.filter(function (p) { return p.pid === x; })[0]; };
  H.devices = function () { return this.players.filter(function (p) { return !p.by; }); };
  H.dev = function (p) { return p.by ? this.byPid(p.by) || p : p; };
  H.online = function (p) { return this.dev(p).connected; };
  H.isHost = function (t) { return t === this.hostToken; };
  H.addPlayer = function (name, token, peerId, bot, av, by) {
    var names = this.players.map(function (p) { return p.name.toLowerCase(); }), base = cleanName(name), nm = base, k = 2;
    while (names.indexOf(nm.toLowerCase()) >= 0) nm = base.slice(0, 11) + ' ' + k++;
    var used = this.players.map(function (p) { return p.hue; }), pl = this.players.map(function (p) { return p.place; });
    var p = { token: token, name: nm, hue: COLORS.filter(function (c) { return used.indexOf(c) < 0; })[0] || COLORS[this.players.length % 16], peerId: peerId || null, connected: true, bot: false, pid: pid(),
      av: cleanAv(av, this.G.av[this.players.length % this.G.av.length]), avv: 1, place: by ? 'A' : PLACES.split('').filter(function (l) { return pl.indexOf(l) < 0; })[0] || 'F', voice: false, muted: false, listen: false, seen: '', by: by || null };
    this.players.push(p);
    if (this.G.added) this.G.added(this, p);
    return p;
  };
  H.join = function (m, reply) {
    var i = this.seatOf(m.token), p;
    if (i >= 0) {
      p = this.players[i]; p.connected = true; p.peerId = m.peerId || p.peerId; p.voice = p.muted = p.listen = false; if (m.seen) p.seen = String(m.seen).slice(0, 4000);
      this.after(); return m.token;
    }
    if (this.g) {
      p = typeof m.claim === 'number' ? this.players[m.claim] : null;
      if (p && !p.connected && !p.by) { p.token = m.token; p.peerId = m.peerId; p.connected = true; if (m.seen) p.seen = String(m.seen).slice(0, 4000); this.after(); return m.token; }
      var nm = cleanName(m.name).toLowerCase(), free = [];
      this.players.forEach(function (x, k) { if (!x.connected && !x.by) free.push({ i: k, name: x.name }); });
      if (free.length && m.claim !== -1 && (this.devices().length >= MAX || free.some(function (f) { return f.name.toLowerCase() === nm; }))) { reply({ t: 'reject', why: 'seats', seats: free }); return null; }
    }
    if (this.devices().length >= MAX) { reply({ t: 'reject', why: 'full' }); return null; }
    p = this.addPlayer(m.name, m.token, m.peerId, false, m.av);
    p.seen = String(m.seen || '').slice(0, 4000);
    this.after(); return m.token;
  };
  H.drop = function (p) { this.players = this.players.filter(function (x) { return x !== p && x.by !== p.pid; }); };
  H.lost = function (t) {
    var p = this.players[this.seatOf(t)]; if (!p) return;
    p.voice = p.muted = p.listen = false;
    if (!this.g && t !== this.hostToken) this.drop(p); else p.connected = false;
    this.after();
  };
  H.toast = function (t, text) { this.out(t, { t: 'toast', text: text, bad: true }); };
  H.voiceOwner = function (place, x) { return this.players.filter(function (p) { return p.voice && p.place === place && p.token !== x; })[0]; };
  H.onMessage = function (token, m) {
    var i = this.seatOf(token), p = this.players[i], self = this, host = this.isHost(token), o, x;
    if (!p || !m) return;
    switch (m.t) {
      case 'move': if (this.g && m.m) { x = this.G.move(this, p, m.m, host); if (x) this.toast(token, x); this.after(); } return;
      case 'emote': return this.raw({ t: 'emote', p: i, e: String(m.e).slice(0, 8) });
      case 'chat': x = String(m.text || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 240); if (x) this.raw({ t: 'chat', p: i, text: x }); return;
      case 'place':
        if (m.place.length !== 1 || PLACES.indexOf(m.place) < 0) return;
        p.place = m.place; o = p.voice && this.voiceOwner(p.place, token);
        if (o) { p.voice = p.muted = p.listen = false; this.out(token, { t: 'voiceOff', by: o.name }); }
        return this.after();
      case 'voice':
        if (m.on) {
          o = this.voiceOwner(p.place, token);
          if (o && !m.takeover) return this.out(token, { t: 'voiceBusy', name: o.name });
          if (o) { o.voice = o.muted = o.listen = false; this.out(o.token, { t: 'voiceOff', by: p.name }); }
        }
        p.voice = !!m.on; p.muted = !!(m.on && m.muted); p.listen = !!(m.on && m.listen); return this.after();
      case 'profile':
        x = cleanAv(m.av, p.av); if (x !== p.av) { p.av = x; p.avv++; }
        if (m.name && !this.g) { x = cleanName(m.name); if (!this.players.some(function (q) { return q !== p && q.name.toLowerCase() === x.toLowerCase(); })) p.name = x; }
        return this.after();
      case 'seen': p.seen = String(m.b || '').slice(0, 4000); return;
      case 'guest': if (!this.g && this.G.guests && this.players.length < SEATS && String(m.name || '').trim()) { this.addPlayer(m.name, token + '~' + pid(), null, false, null, p.pid); this.after(); } return;
      case 'unguest': o = this.byPid(m.p); if (!this.g && o && o.by === p.pid) { this.drop(o); this.after(); } return;
      case 'start': if (host && !this.g) { x = this.G.start(this); if (x) return this.toast(token, x); this.g.id = this.code + '-' + Date.now().toString(36); this.after(); } return;
      case 'rematch': if (host && this.g && this.g.phase === 'gameOver') { this.toLobby(); if (m.now) return this.onMessage(token, { t: 'start' }); this.after(); } return;
      case 'kick': o = this.players[m.i]; if (host && !this.g && o && o.token !== token) { this.drop(o); if (!o.by) this.out(o.token, { t: 'kicked' }); this.after(); } return;
      case 'opt': if (host && !this.g) { this.G.setOpt(this, m.k, m.v); this.after(); } return;
    }
    if (this.G.lobby && !this.g) { this.G.lobby(this, p, m, host); this.after(); }
  };
  H.toLobby = function () { this.g = null; this.key = null; var s = this; this.players.filter(function (p) { return !p.by && !p.connected && p.token !== s.hostToken; }).forEach(function (p) { s.drop(p); }); if (this.G.toLobby) this.G.toLobby(this); };
  H.after = function () { this.schedule(); this.sendAvatars(); this.broadcast(); this.save(); };
  /* G.timer: {key, ms, show, run} oppure null */
  H.schedule = function () {
    clearTimeout(this.t1);
    var t = this.g && this.g.phase !== 'gameOver' ? this.G.timer(this) : null, now = Date.now(), self = this;
    if (!t) { this.deadline = null; this.total = 0; this.key = null; return; }
    if (t.key !== this.key) { this.key = t.key; this.deadline = now + t.ms; this.total = t.ms; }
    this.show = t.show;
    this.t1 = setTimeout(function () { self.key = null; t.run(); self.after(); }, Math.max(0, this.deadline - now));
  };
  H.sendAvatars = function () {
    var sig = this.players.map(function (p) { return p.pid + ':' + p.avv; }).join('|'), map = {};
    if (sig === this.avSig) return; this.avSig = sig;
    this.players.forEach(function (p) { map[p.pid] = p.av; }); this.raw({ t: 'avatars', map: map });
  };
  H.viewFor = function (i) {
    var p = this.players[i], g = this.g, self = this;
    var v = { t: 'state', game: this.G.id, code: this.code, seq: ++this.seq, phase: g ? g.phase : 'lobby', me: i, amHost: this.isHost(p.token), solo: this.solo, opts: this.opts, max: MAX,
      players: this.players.map(function (q) { var o = { name: q.name, hue: q.hue, connected: self.online(q), place: q.place, voice: q.voice, muted: q.muted, listen: q.listen, pid: q.pid, avv: q.avv, peerId: q.peerId, isHost: q.token === self.hostToken, by: q.by }; if (self.G.pub) self.G.pub(self, q, o); return o; }) };
    v.timeLeft = this.deadline && this.show ? Math.max(0, this.deadline - Date.now()) : null; v.timeTotal = this.total;
    if (g) v.gameId = g.id;
    this.G.view(this, p, v);
    return v;
  };
  H.broadcast = function () { var s = this; this.players.forEach(function (p, i) { if (!p.by && p.connected) s.out(p.token, s.viewFor(i)); }); };
  H.raw = H.broadcastRaw = function (m) { var s = this; this.players.forEach(function (p) { if (!p.by && p.connected) s.out(p.token, m); }); };
  H.save = function () {
    if (this.solo) return;
    if (!this.g || this.g.phase === 'gameOver') return this.persist(null);
    this.persist({ code: this.code, g: this.g, opts: this.opts, mem: this.mem, hostToken: this.hostToken, savedAt: Date.now(), players: this.players.map(function (p) { var o = Object.assign({}, p); o.peerId = null; o.connected = false; o.voice = o.muted = o.listen = false; return o; }) });
  };
  H.restore = function (s) { this.g = s.g; this.opts = s.opts; this.mem = s.mem || {}; this.players = s.players; this.hostToken = s.hostToken; this.players.forEach(function (p) { p.avv++; }); };
  PartyCore.COLORS = COLORS; PartyCore.MAX = MAX;
  root.PartyCore = PartyCore;
  if (typeof module !== 'undefined' && module.exports) module.exports = PartyCore;
})(typeof self !== 'undefined' ? self : this);
