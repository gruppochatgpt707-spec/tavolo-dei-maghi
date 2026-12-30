/* Rotte Segrete al tavolo: squadre, timonieri, chi può fare cosa e chi vede la carta segreta.
   team: 0 Alba, 1 Luna, 2 schermo del tavolo. cap: timoniere. Con un solo telefono (solo) si fa tutto da lì. */
(function (root) {
  'use strict';
  var R = root.Rotte, B = root.PartyBag, W = root.ROTTE_PAROLE, TIMES = [0, 60, 90, 120, 180, 240];
  function crew(c, t) { return c.players.filter(function (p) { return p.team === t; }); }
  function balance(c) { return crew(c, 0).length <= crew(c, 1).length ? 0 : 1; }
  function fixCaps(c) { [0, 1].forEach(function (t) { var l = crew(c, t), cap = l.filter(function (p) { return p.cap; }); cap.slice(1).forEach(function (p) { p.cap = false; }); if (l.length && !cap.length) l[0].cap = true; }); }
  function coop(c) { return !c.solo && (!crew(c, 0).length || !crew(c, 1).length); }
  function role(c, p) {
    var g = c.g, t = g.turn, l = crew(c, t), cap = l.filter(function (x) { return x.cap; })[0];
    if (c.solo) return { clue: true, open: true, key: true };
    var hands = l.some(function (x) { return !x.cap && x.connected; });
    return { clue: p === cap, open: p.team === 2 || (p.team === t && (!p.cap || !hands)), key: (p.team < 2 && p.cap), helm: p.team < 2 && !p.cap && !crew(c, p.team).some(function (x) { return x.cap && x.connected; }) };
  }
  root.RotteGame = {
    id: 'rotte', guests: false, av: ['p:rotte-capitana', 'p:rotte-nostromo', 'p:rotte-cartografa', 'p:rotte-cuoco', 'p:rotte-corsara', 'p:rotte-guardiano', 'p:rotte-mozzo', 'p:rotte-sirena'],
    opts: { turnSeconds: 0, back: 0, custom: [], useCustom: false },
    setOpt: function (c, k, v) {
      if (k === 'turnSeconds' && TIMES.indexOf(v) >= 0) c.opts.turnSeconds = v;
      if (k === 'back' && [0, 3, 6].indexOf(v) >= 0) c.opts.back = v;
      if (k === 'useCustom') c.opts.useCustom = !!v;
      if (k === 'custom' && Array.isArray(v)) { var s = {}; c.opts.custom = v.map(function (w) { return String(w).replace(/[<>&"\u0000-\u001f]/g, '').trim().slice(0, 16).toLowerCase(); }).filter(function (w) { if (!w || s[w]) return false; s[w] = 1; return true; }).slice(0, 300); }
    },
    added: function (c, p) { p.team = balance(c); p.cap = false; if (!c.g) fixCaps(c); },
    pub: function (c, q, o) { o.team = q.team; o.cap = q.cap; },
    lobby: function (c, p, m, host) {
      var q = host && m.p ? c.byPid(m.p) || p : p;
      if (m.t === 'team' && [0, 1, 2].indexOf(m.v) >= 0) { q.team = m.v; q.cap = false; }
      if (m.t === 'cap' && q.team < 2) { crew(c, q.team).forEach(function (x) { x.cap = false; }); q.cap = true; }
      if (m.t === 'mix' && host) { var l = c.players.filter(function (x) { return x.team < 2; }); l.map(function (x) { return [c.rng(), x]; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (x, i) { x[1].team = i % 2; x[1].cap = i < 2; }); }
      fixCaps(c);
    },
    /* i timonieri ruotano da soli alla rivincita */
    toLobby: function (c) { [0, 1].forEach(function (t) { var l = crew(c, t), i = l.findIndex(function (p) { return p.cap; }); if (l.length > 1) { l[Math.max(0, i)].cap = false; l[(i + 1) % l.length].cap = true; } }); fixCaps(c); },
    start: function (c) {
      fixCaps(c);
      var co = coop(c), n = crew(c, 0).length + crew(c, 1).length, table = crew(c, 2).length;
      if (!c.solo && n < 2 && !(n === 1 && table)) return 'Servono almeno due dispositivi: un timoniere e chi indovina.';
      var devs = c.devices(), own = [], used = c.mem.custom || (c.mem.custom = []);
      if (c.opts.useCustom && c.opts.custom.length) {
        var pool = c.opts.custom.filter(function (w) { return used.indexOf(w) < 0; }); if (pool.length < 5) { used.length = 0; pool = c.opts.custom.slice(); }
        pool.map(function (w) { return [c.rng(), w]; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (x) { if (own.length < 5 && !own.some(function (o) { return R.similar(o, x[1]); })) own.push(x[1]); });
        own.forEach(function (w) { used.push(w); });
      }
      var idx = B.pick(W.length, 25 - own.length, devs.map(function (p) { return p.seen; }), c.rng, c.opts.back, function (i, out) { return !own.concat(out.map(function (o) { return W[o]; })).some(function (o) { return R.similar(W[i], o); }); });
      var words = idx.map(function (i) { return W[i]; }).concat(own).map(function (w) { return [c.rng(), w]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
      var last = c.mem.first;
      c.g = R.newGame(words, { coop: co, team: crew(c, 0).length ? 0 : 1, first: last === 0 || last === 1 ? 1 - last : undefined }, c.rng);
      c.mem.first = c.g.first; c.g.idx = idx; c.mem.tally = c.mem.tally || [0, 0];
      return null;
    },
    move: function (c, p, m) {
      var g = c.g, r = role(c, p), e;
      if (m.t === 'helm') { if (!r.helm) return 'Il timoniere è ancora al suo posto.'; crew(c, p.team).forEach(function (x) { x.cap = false; }); p.cap = true; return null; }
      if (m.t === 'clue' ? !r.clue : !r.open) return 'Adesso non tocca a te.';
      e = R.act(g, m, p.pid, c.rng);
      if (!e && g.win && !g.counted) { g.counted = 1; c.mem.tally[g.win.team]++; }
      return e;
    },
    timer: function (c) {
      var s = c.opts.turnSeconds, g = c.g; if (!s) return null;
      return { key: g.phase + g.turn + '|' + g.log.filter(function (l) { return l.k !== 'open'; }).length, ms: s * 1000, show: true, run: function () { R.expire(g, c.rng); if (g.win && !g.counted) { g.counted = 1; c.mem.tally[g.win.team]++; } } };
    },
    view: function (c, p, v) {
      v.tally = c.mem.tally || [0, 0]; v.coopLobby = coop(c); v.archive = W.length;
      var g = c.g; if (!g) return;
      var r = role(c, p), end = g.phase === 'gameOver';
      v.words = g.words; v.idx = g.idx; v.turn = g.turn; v.coop = g.coop; v.clue = g.clue; v.made = g.made; v.log = g.log; v.win = g.win; v.first = g.first; v.team = p.team; v.cap = p.cap; v.step = g.step;
      v.left = [R.left(g, 0), R.left(g, 1)]; v.marks = g.marks;
      v.open = g.open.map(function (o, i) { return o ? { c: g.key[i], t: o.t } : null; });
      v.key = r.key || end ? g.key : null;
      v.can = end ? {} : { clue: r.clue && g.phase === 'clue', open: r.open && g.phase === 'guess', helm: r.helm };
      v.stop = v.can.open && g.made > 0;
    }
  };
})(typeof self !== 'undefined' ? self : this);
