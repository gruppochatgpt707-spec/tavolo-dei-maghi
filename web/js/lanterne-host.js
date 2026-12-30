/* Cento Lanterne al tavolo: ogni dispositivo vede solo i numeri delle persone che lo usano. */
(function (root) {
  'use strict';
  var L = root.Lanterne, B = root.PartyBag, TH = root.LANTERNE_TEMI;
  function themes(c, k) {
    var g = c.g, no = g.used || (g.used = []);
    var out = B.pick(TH.length, k, c.devices().map(function (p) { return p.seen; }), c.rng, 0, function (i) { return no.indexOf(i) < 0; });
    if (out.length < k) { no.length = 0; return themes(c, k); }
    out.forEach(function (i) { no.push(i); }); return out;
  }
  function next(c) {
    /* chi è arrivato a partita iniziata entra dal livello successivo; chi se n'è andato esce */
    c.g.who = c.players.filter(function (p) { return c.online(p); }).map(function (p) { return p.pid; });
    L.startLevel(c.g, themes(c, 2), c.rng);
  }
  root.LanterneGame = {
    id: 'lanterne', guests: true, av: ['p:lanterne-lampionaia', 'p:lanterne-soffiatore', 'p:lanterne-guardiana', 'p:lanterne-monaco', 'p:lanterne-danzatrice', 'p:lanterne-ceraio', 'p:lanterne-apprendista', 'p:lanterne-viandante'],
    opts: { mode: 'viaggio' },
    setOpt: function (c, k, v) { if (k === 'mode' && ['viaggio', 'rapida', 'infinita'].indexOf(v) >= 0) c.opts.mode = v; },
    start: function (c) {
      if (c.players.length < 2) return 'Servono almeno due persone: aggiungine una anche su questo telefono.';
      c.g = L.newGame(c.players.map(function (p) { return p.pid; }), { mode: c.opts.mode }); next(c); return null;
    },
    move: function (c, p, m, host) {
      var g = c.g, mine = function (w) { var q = c.byPid(w); return !!q && (q === p || q.by === p.pid || (host && !c.online(q))); };
      var guide = c.byPid(g.who[g.guide]), lead = host || !guide || mine(guide.pid) || !c.online(guide);
      if (g.phase === 'theme') {
        if (!lead) return 'Il tema lo sceglie la guida di questo livello.';
        if (m.t === 'swap') { if (!g.swap) return 'I temi si cambiano una volta sola.'; g.swap = 0; g.choices = themes(c, 2); return null; }
      }
      if (m.t === 'next') { if (g.phase !== 'levelEnd') return null; next(c); return null; }
      if (m.force && !host) m.force = false;
      var devs = c.devices().filter(function (d) { return d.connected && g.who.some(function (w) { var q = c.byPid(w); return q && c.dev(q) === d; }); }).map(function (d) { return d.pid; });
      return L.act(g, m, mine, p.pid, devs);
    },
    timer: function (c) { var g = c.g; return g.phase === 'reveal' ? { key: 'r' + g.lit, ms: g.lit ? (g.lit >= g.row.length ? 2200 : 1700) : 1200, show: false, run: function () { L.light(g); } } : null; },
    view: function (c, p, v) {
      v.archive = TH.length; var g = c.g; if (!g) return;
      ['level', 'levels', 'lives', 'mode', 'theme', 'choices', 'swap', 'row', 'lit', 'errs', 'lights', 'hist', 'win', 'gain', 'step'].forEach(function (k) { v[k] = g[k]; });
      v.guide = g.who[g.guide]; v.ready = Object.keys(g.ready);
      var done = g.phase === 'levelEnd' || g.phase === 'gameOver';
      v.cards = g.cards.map(function (x) {
        var q = c.byPid(x.who), my = !!q && (q === p || q.by === p.pid || (c.isHost(p.token) && !c.online(q))), lit = g.row.indexOf(x.id) >= 0 && g.row.indexOf(x.id) < g.lit;
        return { id: x.id, who: x.who, hint: x.hint, my: my, ok: x.ok, n: (q === p || (q && q.by === p.pid)) || lit || done ? x.n : null };
      });
    }
  };
})(typeof self !== 'undefined' ? self : this);
