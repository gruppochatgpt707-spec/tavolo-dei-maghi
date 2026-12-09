/* Il Feudo: regole del gioco di tessere (città, strade, monasteri e prati) con le espansioni.
   Coordinate: x verso destra, y verso il basso. Lati: 0 nord, 1 est, 2 sud, 3 ovest.
   Ogni lato ha due metà per i prati, in senso orario: N1 N2 E1 E2 S1 S2 W1 W2 (0..7). */
(function (root) {
  'use strict';
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  var SIDE = { N: 0, E: 1, S: 2, W: 3 };
  var HALF = { N1: 0, N2: 1, E1: 2, E2: 3, S1: 4, S2: 5, W1: 6, W2: 7 };
  var KIND = { C: 'city', R: 'road', F: 'field', M: 'cloister', W: 'river' };
  function oppHalf(h) { var o = ((h >> 1) + 2) % 4; return (h & 1) ? 2 * o : 2 * o + 1; }
  function key(x, y) { return x + ',' + y; }

  /* ---- Tessere: [id, insieme, quante, caratteristiche, extra] ----
     C:lati città (+p stemma, +c cattedrale, +g=merce), R:lati strada (+i locanda), W:lati fiume,
     F:metà del prato>città toccate (indici nella lista), M monastero. */
  var DEFS = [
    ['A', 'base', 2, ['M', 'R:S', 'F:N1N2E1E2S1S2W1W2']],
    ['B', 'base', 4, ['M', 'F:N1N2E1E2S1S2W1W2']],
    ['C', 'base', 1, ['C:NESW+p']],
    ['D', 'base', 4, ['C:N', 'R:EW', 'F:E1W2>0', 'F:E2S1S2W1'], { start: true }],
    ['E', 'base', 5, ['C:N', 'F:E1E2S1S2W1W2>0']],
    ['F', 'base', 2, ['C:EW+p', 'F:N1N2>0', 'F:S1S2>0']],
    ['G', 'base', 1, ['C:NS', 'F:E1E2>0', 'F:W1W2>0']],
    ['H', 'base', 3, ['C:E', 'C:W', 'F:N1N2S1S2>0,1']],
    ['I', 'base', 2, ['C:N', 'C:E', 'F:S1S2W1W2>0,1']],
    ['J', 'base', 3, ['C:N', 'R:ES', 'F:E2S1', 'F:E1S2W1W2>0']],
    ['K', 'base', 3, ['C:N', 'R:SW', 'F:S2W1', 'F:E1E2S1W2>0']],
    ['L', 'base', 3, ['C:N', 'R:E', 'R:S', 'R:W', 'F:E1W2>0', 'F:E2S1', 'F:S2W1']],
    ['M', 'base', 2, ['C:NW+p', 'F:E1E2S1S2>0']],
    ['N', 'base', 3, ['C:NW', 'F:E1E2S1S2>0']],
    ['O', 'base', 2, ['C:NW+p', 'R:ES', 'F:E2S1', 'F:E1S2>0']],
    ['P', 'base', 3, ['C:NW', 'R:ES', 'F:E2S1', 'F:E1S2>0']],
    ['Q', 'base', 1, ['C:NEW+p', 'F:S1S2>0']],
    ['R', 'base', 3, ['C:NEW', 'F:S1S2>0']],
    ['S', 'base', 2, ['C:NEW+p', 'R:S', 'F:S1>0', 'F:S2>0']],
    ['T', 'base', 1, ['C:NEW', 'R:S', 'F:S1>0', 'F:S2>0']],
    ['U', 'base', 8, ['R:NS', 'F:N2E1E2S1', 'F:S2W1W2N1']],
    ['V', 'base', 9, ['R:SW', 'F:S2W1', 'F:W2N1N2E1E2S1']],
    ['W', 'base', 4, ['R:E', 'R:S', 'R:W', 'F:W2N1N2E1', 'F:E2S1', 'F:S2W1']],
    ['X', 'base', 1, ['R:N', 'R:E', 'R:S', 'R:W', 'F:N2E1', 'F:E2S1', 'F:S2W1', 'F:W2N1']],
    /* Il fiume */
    ['RS', 'river', 1, ['W:S', 'F:N1N2E1E2S1S2W1W2'], { spring: true }],
    ['RL', 'river', 1, ['W:S', 'F:N1N2E1E2S1S2W1W2'], { lake: true }],
    ['R1', 'river', 2, ['W:NS', 'F:N2E1E2S1', 'F:S2W1W2N1']],
    ['R2', 'river', 2, ['W:SW', 'F:S2W1', 'F:W2N1N2E1E2S1']],
    ['R3', 'river', 1, ['W:NS', 'R:EW', 'F:N2E1', 'F:E2S1', 'F:S2W1', 'F:W2N1']],
    ['R4', 'river', 1, ['W:SW', 'R:NE', 'F:N2E1', 'F:S2W1', 'F:W2N1E2S1']],
    ['R5', 'river', 1, ['W:NS', 'C:E', 'F:N2S1>1', 'F:S2W1W2N1']],
    ['R6', 'river', 1, ['W:NS', 'C:E', 'C:W', 'F:N2S1>1', 'F:S2N1>2']],
    ['R7', 'river', 1, ['C:NE', 'W:SW', 'F:S2W1', 'F:S1W2>0']],
    ['R8', 'river', 1, ['W:NS', 'M', 'R:E', 'F:N2E1E2S1', 'F:S2W1W2N1']],
    /* Locande e cattedrali */
    ['I1', 'inns', 2, ['C:NESW+c']],
    ['I2', 'inns', 1, ['R:NS+i', 'F:N2E1E2S1', 'F:S2W1W2N1']],
    ['I3', 'inns', 1, ['R:SW+i', 'F:S2W1', 'F:W2N1N2E1E2S1']],
    ['I4', 'inns', 1, ['R:E', 'R:S+i', 'R:W', 'F:W2N1N2E1', 'F:E2S1', 'F:S2W1']],
    ['I5', 'inns', 1, ['C:N', 'R:EW+i', 'F:E1W2>0', 'F:E2S1S2W1']],
    ['I6', 'inns', 1, ['C:NW', 'R:ES+i', 'F:E2S1', 'F:E1S2>0']],
    ['I7', 'inns', 1, ['C:N', 'R:ES+i', 'F:E2S1', 'F:E1S2W1W2>0']],
    ['I8', 'inns', 1, ['C:NEW', 'R:S+i', 'F:S1>0', 'F:S2>0']],
    ['I9', 'inns', 1, ['C:N', 'C:S', 'R:EW', 'F:E1W2>0', 'F:E2W1>1']],
    ['I10', 'inns', 1, ['C:NE', 'C:S', 'F:W1W2>0,1']],
    ['I11', 'inns', 1, ['C:NW+p', 'C:S', 'F:E1E2>0,1']],
    ['I12', 'inns', 1, ['R:N+i', 'R:E', 'R:S', 'R:W', 'F:N2E1', 'F:E2S1', 'F:S2W1', 'F:W2N1']],
    ['I13', 'inns', 1, ['M', 'R:N', 'R:S', 'F:N2E1E2S1', 'F:S2W1W2N1']],
    ['I14', 'inns', 1, ['C:NEW+p', 'R:S+i', 'F:S1>0', 'F:S2>0']],
    ['I15', 'inns', 1, ['C:NE', 'C:SW']],
    ['I16', 'inns', 1, ['C:NW+p', 'R:ES+i', 'F:E2S1', 'F:E1S2>0']],
    ['I17', 'inns', 1, ['C:E', 'C:W', 'R:NS', 'F:N2S1>0', 'F:S2N1>1']],
    /* Mercanti e costruttori */
    ['T1', 'traders', 1, ['C:N+g=wine', 'F:E1E2S1S2W1W2>0']],
    ['T2', 'traders', 1, ['C:N+g=grain', 'F:E1E2S1S2W1W2>0']],
    ['T3', 'traders', 1, ['C:N+g=cloth', 'F:E1E2S1S2W1W2>0']],
    ['T4', 'traders', 1, ['C:NW+g=cloth', 'R:ES', 'F:E2S1', 'F:E1S2>0']],
    ['T5', 'traders', 1, ['C:NW+g=wine', 'R:ES', 'F:E2S1', 'F:E1S2>0']],
    ['T6', 'traders', 1, ['C:EW+g=grain', 'F:N1N2>0', 'F:S1S2>0']],
    ['T7', 'traders', 1, ['C:EW+p+g=wine', 'F:N1N2>0', 'F:S1S2>0']],
    ['T8', 'traders', 1, ['C:NEW+g=cloth', 'F:S1S2>0']],
    ['T9', 'traders', 1, ['C:NEW+g=grain', 'R:S', 'F:S1>0', 'F:S2>0']],
    ['T10', 'traders', 1, ['C:NESW+g=wine']],
    ['T11', 'traders', 1, ['C:NW+p+g=grain', 'F:E1E2S1S2>0']],
    ['T12', 'traders', 1, ['C:E+g=cloth', 'C:W+g=grain', 'F:N1N2S1S2>0,1']],
    ['T13', 'traders', 1, ['R:E', 'R:S', 'R:W', 'F:W2N1N2E1', 'F:E2S1', 'F:S2W1']],
    ['T14', 'traders', 1, ['R:N', 'R:E', 'R:S', 'R:W', 'F:N2E1', 'F:E2S1', 'F:S2W1', 'F:W2N1']],
    ['T15', 'traders', 1, ['M', 'R:S', 'F:N1N2E1E2S1S2W1W2']],
    ['T16', 'traders', 1, ['R:SW', 'F:S2W1', 'F:W2N1N2E1E2S1']],
    ['T17', 'traders', 1, ['R:NS', 'F:N2E1E2S1', 'F:S2W1W2N1']],
    ['T18', 'traders', 1, ['C:NW+g=wine', 'F:E1E2S1S2>0']],
    ['T19', 'traders', 1, ['C:N+g=grain', 'R:EW', 'F:E1W2>0', 'F:E2S1S2W1']],
    ['T20', 'traders', 1, ['C:N+g=cloth', 'R:E', 'R:S', 'R:W', 'F:E1W2>0', 'F:E2S1', 'F:S2W1']],
    ['T21', 'traders', 1, ['C:N+g=wine', 'R:ES', 'F:E2S1', 'F:E1S2W1W2>0']],
    ['T22', 'traders', 1, ['C:NEW+p+g=wine', 'R:S', 'F:S1>0', 'F:S2>0']],
    ['T23', 'traders', 1, ['M', 'F:N1N2E1E2S1S2W1W2']],
    ['T24', 'traders', 1, ['C:NS+g=wine', 'F:E1E2>0', 'F:W1W2>0']]
  ];
  var TILES = {}, ORDER = [];
  function parse(d) {
    var t = { id: d[0], set: d[1], n: d[2], feats: [], sides: ['F', 'F', 'F', 'F'], sideFeat: [-1, -1, -1, -1], halfFeat: [-1, -1, -1, -1, -1, -1, -1, -1] };
    d[3].forEach(function (spec, i) {
      var parts = spec.split('+'), head = parts[0], c = head[0], arg = head.slice(2), f = { k: KIND[c] };
      if (c === 'C' || c === 'R' || c === 'W') {
        f.s = arg.split('').map(function (x) { return SIDE[x]; });
        f.s.forEach(function (s) { t.sides[s] = c; t.sideFeat[s] = i; });
      }
      if (c === 'F') {
        var a = arg.split('>');
        f.h = a[0].match(/[NESW][12]/g).map(function (h) { return HALF[h]; });
        f.adj = a[1] ? a[1].split(',').map(Number) : [];
        f.h.forEach(function (h) { t.halfFeat[h] = i; });
      }
      parts.slice(1).forEach(function (p) {
        if (p === 'p') f.pen = 1;
        else if (p === 'i') f.inn = 1;
        else if (p === 'c') f.cat = 1;
        else if (p.slice(0, 2) === 'g=') f.good = p.slice(2);
      });
      t.feats.push(f);
    });
    if (d[4]) Object.keys(d[4]).forEach(function (k) { t[k] = d[4][k]; });
    return t;
  }
  DEFS.forEach(function (d) { var t = parse(d); TILES[t.id] = t; ORDER.push(t.id); });
  /* L'abbazia: monastero che si incastra in un buco e chiude tutto ciò che tocca */
  TILES.AB = { id: 'AB', set: 'abbey', n: 0, feats: [{ k: 'cloister' }], sides: ['A', 'A', 'A', 'A'], sideFeat: [-1, -1, -1, -1], halfFeat: [-1, -1, -1, -1, -1, -1, -1, -1], abbey: true };

  /* ---- Posizioni dei segnaposto (coordinate da -0.5 a 0.5) ---- */
  var SV = [[0, -0.5], [0.5, 0], [0, 0.5], [-0.5, 0]];
  var HV = [[-0.25, -0.5], [0.25, -0.5], [0.5, -0.25], [0.5, 0.25], [0.25, 0.5], [-0.25, 0.5], [-0.5, 0.25], [-0.5, -0.25]];
  function spotsOf(t) {
    var out = [], taken = [];
    function far(p) { return taken.every(function (q) { return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.2; }); }
    function put(i, p) { out[i] = p; taken.push(p); }
    var order = [];
    t.feats.forEach(function (f, i) { order.push([{ cloister: 0, city: 1, road: 2, river: 3, field: 4 }[f.k], i]); });
    order.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    order.forEach(function (o) {
      var i = o[1], f = t.feats[i], p;
      if (f.k === 'cloister') p = [0, 0];
      else if (f.k === 'city') {
        var s = f.s;
        if (s.length === 1) p = [SV[s[0]][0] * 0.62, SV[s[0]][1] * 0.62];
        else if (s.length === 2 && (s[0] + 2) % 4 !== s[1]) p = [(SV[s[0]][0] + SV[s[1]][0]) * 0.5, (SV[s[0]][1] + SV[s[1]][1]) * 0.5];
        else if (s.length === 2) p = [0, 0];
        else if (s.length === 3) { var miss = [0, 1, 2, 3].filter(function (x) { return s.indexOf(x) < 0; })[0]; p = [-SV[miss][0] * 0.24, -SV[miss][1] * 0.24]; }
        else p = [0, -0.04];
        if (!far(p)) p = [p[0] * 1.3 + 0.1, p[1] * 1.3];
      } else if (f.k === 'road' || f.k === 'river') {
        var a = SV[f.s[0]];
        if (f.s.length === 1) p = [a[0] * 0.58, a[1] * 0.58];
        else {
          var b = SV[f.s[1]];
          if ((f.s[0] + 2) % 4 === f.s[1]) p = [0, 0]; else p = [(a[0] + b[0]) * 0.25, (a[1] + b[1]) * 0.25];
          if (!far(p)) p = [p[0] + a[0] * 0.5, p[1] + a[1] * 0.5];
        }
      } else {
        var sx = 0, sy = 0;
        f.h.forEach(function (h) { sx += HV[h][0]; sy += HV[h][1]; });
        p = [sx / f.h.length * 0.82, sy / f.h.length * 0.82];
        if (Math.hypot(p[0], p[1]) < 0.12 && f.h.length >= 6) {
          var best = null, bd = -1;
          f.h.forEach(function (h) { var c = [HV[h][0] * 0.66, HV[h][1] * 0.66], d = Math.min.apply(null, taken.map(function (q) { return Math.hypot(c[0] - q[0], c[1] - q[1]); }).concat([9])); if (d > bd) { bd = d; best = c; } });
          p = best;
        } else if (!far(p)) {
          var best2 = null, bd2 = -1;
          f.h.forEach(function (h) { var c = [HV[h][0] * 0.68, HV[h][1] * 0.68], d = Math.min.apply(null, taken.map(function (q) { return Math.hypot(c[0] - q[0], c[1] - q[1]); }).concat([9])); if (d > bd2) { bd2 = d; best2 = c; } });
          p = best2;
        }
      }
      put(i, p);
    });
    return out;
  }
  Object.keys(TILES).forEach(function (id) { TILES[id].spots = spotsOf(TILES[id]); });

  /* ---- Rotazioni (in senso orario, a quarti di giro) ---- */
  var ROTC = {};
  function rotPt(p, r) { var x = p[0], y = p[1]; for (var i = 0; i < r; i++) { var t = x; x = -y; y = t; } return [x, y]; }
  function rot(id, r) {
    var ck = id + '@' + r;
    if (ROTC[ck]) return ROTC[ck];
    var t = TILES[id], o = { id: id, r: r, sides: [], sideFeat: [], halfFeat: [], feats: [], spots: [] };
    for (var s = 0; s < 4; s++) { o.sides[(s + r) % 4] = t.sides[s]; o.sideFeat[(s + r) % 4] = t.sideFeat[s]; }
    for (var h = 0; h < 8; h++) o.halfFeat[(h + 2 * r) % 8] = t.halfFeat[h];
    t.feats.forEach(function (f, i) {
      var g = {}; Object.keys(f).forEach(function (k) { g[k] = f[k]; });
      if (f.s) g.s = f.s.map(function (x) { return (x + r) % 4; });
      if (f.h) g.h = f.h.map(function (x) { return (x + 2 * r) % 8; });
      o.feats.push(g);
      o.spots.push(rotPt(t.spots[i], r));
    });
    ROTC[ck] = o;
    return o;
  }

  function shuffle(a, rng) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((rng || Math.random)() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var GOODS = ['wine', 'grain', 'cloth'];
  function setOn(o, s) { return s === 'base' || (s === 'river' && o.river) || (s === 'inns' && o.inns) || (s === 'traders' && o.traders); }
  function maxPlayers(o) { return o && o.inns ? 6 : 5; }

  function newGame(n, opts, rng) {
    rng = rng || Math.random; opts = opts || {};
    var o = { river: !!opts.river, inns: !!opts.inns, traders: !!opts.traders, king: !!opts.king, abbey: !!opts.abbey, noFarmers: !!opts.noFarmers };
    var g = { n: n, opts: o, board: {}, order: [], pile: [], riverPile: [], turn: (opts.first || 0) % n, phase: 'place', cur: null, last: null,
      pl: [], events: [], evSeq: 0, discards: [], turnNo: 0, bonus: false, bonusPending: false, riverTurn: 0, king: { p: -1, size: 0 }, robber: { p: -1, len: 0 }, final: null };
    for (var i = 0; i < n; i++) g.pl.push({ score: 0, meeples: 7, big: o.inns ? 1 : 0, builder: o.traders ? 1 : 0, pig: o.traders ? 1 : 0, abbey: o.abbey ? 1 : 0,
      goods: { wine: 0, grain: 0, cloth: 0 }, cat: { city: 0, road: 0, cloister: 0, field: 0, goods: 0, king: 0 } });
    ORDER.forEach(function (id) {
      var t = TILES[id];
      if (t.set === 'river' || !setOn(o, t.set)) return;
      var c = t.n - (t.start && !o.river ? 1 : 0);
      for (var k = 0; k < c; k++) g.pile.push(id);
    });
    shuffle(g.pile, rng);
    if (o.river) {
      var mid = [];
      ORDER.forEach(function (id) { var t = TILES[id]; if (t.set === 'river' && !t.spring && !t.lake) for (var k = 0; k < t.n; k++) mid.push(id); });
      g.riverPile = shuffle(mid, rng).concat(['RL']);
      putTile(g, 'RS', 0, 0, 0);
    } else putTile(g, 'D', 0, 0, 0);
    g.last = null;
    draw(g, rng);
    return g;
  }
  function putTile(g, id, x, y, r) {
    var k = key(x, y);
    g.board[k] = { t: id, x: x, y: y, r: r, m: [] };
    g.order.push(k); g.last = k;
    return k;
  }
  function remaining(g) { return g.pile.length + g.riverPile.length; }

  /* ---- Dove si può posare ---- */
  function frontier(g) {
    var seen = {}, out = [];
    g.order.forEach(function (k) {
      var t = g.board[k];
      for (var s = 0; s < 4; s++) { var nx = t.x + DX[s], ny = t.y + DY[s], nk = key(nx, ny); if (!g.board[nk] && !seen[nk]) { seen[nk] = 1; out.push([nx, ny]); } }
    });
    return out;
  }
  function riverInfo(rd) { var f = rd.feats.filter(function (x) { return x.k === 'river'; })[0]; return f ? f.s : null; }
  function fits(g, id, x, y, r, relax) {
    if (g.board[key(x, y)]) return false;
    var rd = rot(id, r), touch = 0, riverJoin = -1, t = TILES[id];
    for (var s = 0; s < 4; s++) {
      var nb = g.board[key(x + DX[s], y + DY[s])];
      if (!nb) continue;
      touch++;
      var ns = rot(nb.t, nb.r).sides[(s + 2) % 4], ms = rd.sides[s];
      if (ms === 'A' || ns === 'A') continue;
      if (ms !== ns) return false;
      if (ms === 'W') riverJoin = s;
    }
    if (!touch) return false;
    if (t.abbey) return touch === 4;
    if (t.set === 'river') {
      if (riverJoin < 0) return false;
      var rs = riverInfo(rd);
      if (rs.length === 2) {
        var out = rs[0] === riverJoin ? rs[1] : rs[0], ox = x + DX[out], oy = y + DY[out];
        if (g.board[key(ox, oy)]) return false;
        /* il fiume non deve tornare indietro: la cella dopo la prossima deve essere libera dai lati */
        var turn = ((out - (riverJoin + 2)) % 4 + 4) % 4;
        if (!relax && turn !== 0 && turn === g.riverTurn) return false;
      }
    }
    return true;
  }
  function legal(g, id) {
    var out = [], f = frontier(g), relax = false;
    for (var pass = 0; pass < 2 && !out.length; pass++) {
      relax = pass === 1;
      f.forEach(function (c) { var rs = []; for (var r = 0; r < 4; r++) if (fits(g, id, c[0], c[1], r, relax)) rs.push(r); if (rs.length) out.push([c[0], c[1], rs]); });
      if (TILES[id].set !== 'river') break;
    }
    if (TILES[id].abbey) out.forEach(function (c) { c[2] = [0]; });
    return out;
  }

  function draw(g, rng) {
    while (true) {
      var id = null;
      if (g.riverPile.length) id = g.riverPile.shift();
      else if (g.pile.length) id = g.pile.pop();
      if (!id) { finalScore(g); return; }
      if (legal(g, id).length) { g.cur = id; g.phase = 'place'; return; }
      g.discards.push(id);
      pushEvent(g, { kind: 'discard', tile: id });
    }
  }
  function pushEvent(g, e) { e.id = ++g.evSeq; e.turnNo = g.turnNo; g.events.push(e); if (g.events.length > 30) g.events.shift(); }

  /* ---- Esplorazione di una città, strada, prato o monastero ---- */
  function explore(g, k0, f0, cache) {
    var nid0 = k0 + '#' + f0;
    if (cache && cache[nid0]) return cache[nid0];
    var t0 = g.board[k0], kind = rot(t0.t, t0.r).feats[f0].k;
    var info = { kind: kind, nodes: [], tiles: {}, ntiles: 0, open: false, openN: 0, pen: 0, inn: false, cat: false, goods: {}, fol: [], bld: [], pig: [], adj: [], neigh: 0, id: nid0 };
    var stack = [[k0, f0]], seen = {}, holes = {};
    while (stack.length) {
      var cur = stack.pop(), nid = cur[0] + '#' + cur[1];
      if (seen[nid]) continue;
      seen[nid] = 1; info.nodes.push(cur);
      if (nid < info.id) info.id = nid;
      var tl = g.board[cur[0]], rd = rot(tl.t, tl.r), f = rd.feats[cur[1]];
      if (!info.tiles[cur[0]]) { info.tiles[cur[0]] = 1; info.ntiles++; }
      if (f.pen) info.pen++;
      if (f.inn) info.inn = true;
      if (f.cat) info.cat = true;
      if (f.good) info.goods[f.good] = (info.goods[f.good] || 0) + 1;
      tl.m.forEach(function (m) {
        if (m.f !== cur[1]) return;
        if (m.k === 'b') info.bld.push(m.p);
        else if (m.k === 'pig') info.pig.push(m.p);
        else info.fol.push({ p: m.p, w: m.k === 'big' ? 2 : 1 });
      });
      if (kind === 'field') {
        (f.adj || []).forEach(function (a) { info.adj.push([cur[0], a]); });
        f.h.forEach(function (h) {
          var s = h >> 1, nk = key(tl.x + DX[s], tl.y + DY[s]), nb = g.board[nk];
          if (!nb) return;
          var nf = rot(nb.t, nb.r).halfFeat[oppHalf(h)];
          if (nf >= 0) stack.push([nk, nf]);
        });
      } else if (kind !== 'cloister') {
        f.s.forEach(function (s) {
          var nk = key(tl.x + DX[s], tl.y + DY[s]), nb = g.board[nk];
          if (!nb) { info.open = true; if (!holes[nk]) { holes[nk] = 1; info.openN++; } return; }
          var nf = rot(nb.t, nb.r).sideFeat[(s + 2) % 4];
          if (nf >= 0) stack.push([nk, nf]);
        });
      }
    }
    if (kind === 'cloister') {
      var c = 0;
      for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) if ((dx || dy) && g.board[key(t0.x + dx, t0.y + dy)]) c++;
      info.neigh = c; info.open = c < 8; info.openN = 8 - c;
    }
    if (cache) info.nodes.forEach(function (n) { cache[n[0] + '#' + n[1]] = info; });
    return info;
  }
  function owners(info) {
    var w = {}, max = 0, out = [];
    info.fol.forEach(function (f) { w[f.p] = (w[f.p] || 0) + f.w; if (w[f.p] > max) max = w[f.p]; });
    if (!max) return out;
    Object.keys(w).forEach(function (p) { if (w[p] === max) out.push(+p); });
    return out;
  }
  function featurePoints(info) {
    if (info.kind === 'city') return info.open ? (info.cat ? 0 : info.ntiles + info.pen) : (info.cat ? 3 : 2) * (info.ntiles + info.pen);
    if (info.kind === 'road') return info.open ? (info.inn ? 0 : info.ntiles) : (info.inn ? 2 : 1) * info.ntiles;
    if (info.kind === 'cloister') return info.open ? 1 + info.neigh : 9;
    return 0;
  }
  function spotOf(g, k, f) { var t = g.board[k], s = rot(t.t, t.r).spots[f]; return [t.x + s[0], t.y + s[1]]; }

  /* ---- Il turno ---- */
  function place(g, seat, x, y, r, useAbbey) {
    if (g.phase !== 'place' || seat !== g.turn) return { ok: false, why: 'Non è il tuo turno.' };
    var id = g.cur;
    if (useAbbey) {
      if (!g.opts.abbey || g.pl[seat].abbey < 1) return { ok: false, why: 'Non hai più l\'abbazia.' };
      if (!fits(g, 'AB', x, y, 0)) return { ok: false, why: 'L\'abbazia va in un buco circondato su tutti e quattro i lati.' };
      g.pl[seat].abbey--;
      g.pile.splice(Math.floor(Math.random() * (g.pile.length + 1)), 0, id);
      id = 'AB'; r = 0;
    } else {
      var okSpot = legal(g, id).some(function (c) { return c[0] === x && c[1] === y && c[2].indexOf(r) >= 0; });
      if (!okSpot) return { ok: false, why: 'La tessera non combacia con quelle vicine.' };
    }
    var k = putTile(g, id, x, y, r);
    if (TILES[id].set === 'river') {
      var rs = riverInfo(rot(id, r));
      if (rs && rs.length === 2) {
        var join = rs.filter(function (s) { var nb = g.board[key(x + DX[s], y + DY[s])]; return nb && rot(nb.t, nb.r).sides[(s + 2) % 4] === 'W'; })[0];
        var out = rs[0] === join ? rs[1] : rs[0], turn = ((out - (join + 2)) % 4 + 4) % 4;
        if (turn) g.riverTurn = turn;
      }
    }
    g.bonusPending = !g.bonus && builderTriggered(g, seat);
    g.cur = null;
    g.phase = 'follower';
    if (!followerOptions(g, seat).length) return endTurn(g, seat, null);
    return { ok: true };
  }
  function builderTriggered(g, seat) {
    if (!g.opts.traders) return false;
    var tl = g.board[g.last], rd = rot(tl.t, tl.r), cache = {};
    return rd.feats.some(function (f, i) { return (f.k === 'city' || f.k === 'road') && explore(g, g.last, i, cache).bld.indexOf(seat) >= 0; });
  }
  function followerOptions(g, seat, k) {
    k = k || g.last;
    var P = g.pl[seat], tl = g.board[k], rd = rot(tl.t, tl.r), cache = {}, out = [];
    rd.feats.forEach(function (f, i) {
      if (f.k === 'river') return;
      if (f.k === 'field' && g.opts.noFarmers) return;
      var info = explore(g, k, i, cache), kinds = [];
      if (!info.fol.length) { if (P.meeples > 0) kinds.push('n'); if (P.big > 0) kinds.push('big'); }
      if (g.opts.traders && info.fol.some(function (x) { return x.p === seat; })) {
        if ((f.k === 'city' || f.k === 'road') && P.builder > 0) kinds.push('b');
        if (f.k === 'field' && P.pig > 0) kinds.push('pig');
      }
      if (kinds.length) out.push({ f: i, kinds: kinds });
    });
    return out;
  }
  function follower(g, seat, choice) {
    if (g.phase !== 'follower' || seat !== g.turn) return { ok: false, why: 'Non è il tuo turno.' };
    if (choice) {
      var opt = followerOptions(g, seat).filter(function (o) { return o.f === choice.f; })[0];
      if (!opt || opt.kinds.indexOf(choice.k) < 0) return { ok: false, why: 'Qui non puoi mettere quella pedina.' };
      var P = g.pl[seat];
      if (choice.k === 'n') P.meeples--; else if (choice.k === 'big') P.big--; else if (choice.k === 'b') P.builder--; else if (choice.k === 'pig') P.pig--;
      g.board[g.last].m.push({ f: choice.f, p: seat, k: choice.k });
    }
    return endTurn(g, seat, choice);
  }
  function giveBack(g, m) {
    var P = g.pl[m.p];
    if (m.k === 'n') P.meeples++; else if (m.k === 'big') P.big++; else if (m.k === 'b') P.builder++; else if (m.k === 'pig') P.pig++;
  }
  function completeFeature(g, info, seat) {
    var pts = featurePoints(info), win = owners(info);
    win.forEach(function (p) { g.pl[p].score += pts; g.pl[p].cat[info.kind] += pts; });
    var goods = null;
    if (info.kind === 'city' && g.opts.traders && Object.keys(info.goods).length) {
      goods = info.goods;
      Object.keys(info.goods).forEach(function (gd) { g.pl[seat].goods[gd] += info.goods[gd]; });
    }
    var crown = null;
    if (g.opts.king) {
      if (info.kind === 'city' && info.ntiles > g.king.size) { if (g.king.p !== seat) crown = 'king'; g.king = { p: seat, size: info.ntiles }; }
      if (info.kind === 'road' && info.ntiles > g.robber.len) { if (g.robber.p !== seat) crown = 'robber'; g.robber = { p: seat, len: info.ntiles }; }
    }
    var back = [];
    info.nodes.forEach(function (n) {
      var tl = g.board[n[0]];
      tl.m = tl.m.filter(function (m) {
        if (m.f === n[1] && m.k !== 'pig') { giveBack(g, m); back.push({ p: m.p, k: m.k, at: spotOf(g, n[0], n[1]) }); return false; }
        return true;
      });
    });
    var sp = spotOf(g, info.nodes[0][0], info.nodes[0][1]);
    pushEvent(g, { kind: info.kind, pts: pts, win: win, tiles: Object.keys(info.tiles), at: sp, goods: goods, by: seat, crown: crown, back: back });
  }
  function endTurn(g, seat) {
    var k = g.last, tl = g.board[k], rd = rot(tl.t, tl.r), cache = {}, done = {};
    function check(kk, fi) {
      var info = explore(g, kk, fi, cache);
      if (info.open || done[info.id]) return;
      done[info.id] = 1;
      completeFeature(g, info, seat);
    }
    rd.feats.forEach(function (f, i) { if (f.k === 'city' || f.k === 'road' || f.k === 'cloister') check(k, i); });
    for (var s = 0; s < 4; s++) {
      var nk = key(tl.x + DX[s], tl.y + DY[s]), nb = g.board[nk];
      if (!nb) continue;
      var nf = rot(nb.t, nb.r).sideFeat[(s + 2) % 4];
      if (nf >= 0 && rot(nb.t, nb.r).feats[nf].k !== 'river') check(nk, nf);
    }
    for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
      if (!dx && !dy) continue;
      var ck = key(tl.x + dx, tl.y + dy), ct = g.board[ck];
      if (!ct) continue;
      rot(ct.t, ct.r).feats.forEach(function (f, i) { if (f.k === 'cloister') check(ck, i); });
    }
    if (g.bonusPending) { g.bonusPending = false; g.bonus = true; pushEvent(g, { kind: 'bonus', by: seat }); }
    else { g.bonus = false; g.turn = (g.turn + 1) % g.n; }
    g.turnNo++;
    draw(g);
    return { ok: true };
  }

  /* ---- Punteggio finale ---- */
  function finalScore(g) {
    var cache = {}, done = {}, n = g.n, fin = [];
    for (var i = 0; i < n; i++) fin.push({ city: 0, road: 0, cloister: 0, field: 0, goods: 0, king: 0 });
    function add(p, c, v) { if (!v) return; fin[p][c] += v; g.pl[p].score += v; g.pl[p].cat[c] += v; }
    var cities = 0, roads = 0, cdone = {};
    g.order.forEach(function (k) {
      var tl = g.board[k], rd = rot(tl.t, tl.r);
      rd.feats.forEach(function (f, i) {
        if (f.k === 'river' || f.k === 'field') return;
        var info = explore(g, k, i, cache);
        if (done[info.id]) return;
        done[info.id] = 1;
        if (!info.open) { if (info.kind === 'city') cities++; if (info.kind === 'road') roads++; return; }
        var pts = featurePoints(info);
        owners(info).forEach(function (p) { add(p, info.kind, pts); });
        if (info.fol.length) pushEvent(g, { kind: info.kind, pts: pts, win: owners(info), tiles: Object.keys(info.tiles), at: spotOf(g, info.nodes[0][0], info.nodes[0][1]), final: true });
      });
    });
    if (!g.opts.noFarmers) g.order.forEach(function (k) {
      var tl = g.board[k], rd = rot(tl.t, tl.r);
      rd.feats.forEach(function (f, i) {
        if (f.k !== 'field') return;
        var info = explore(g, k, i, cache);
        if (done[info.id]) return;
        done[info.id] = 1;
        var win = owners(info);
        if (!win.length) return;
        var cs = {};
        info.adj.forEach(function (a) { var ci = explore(g, a[0], a[1], cache); if (!ci.open) cs[ci.id] = 1; });
        var nc = Object.keys(cs).length;
        if (!nc) return;
        win.forEach(function (p) { add(p, 'field', nc * (info.pig.indexOf(p) >= 0 ? 4 : 3)); });
        pushEvent(g, { kind: 'field', pts: nc * 3, win: win, tiles: Object.keys(info.tiles), at: spotOf(g, info.nodes[0][0], info.nodes[0][1]), final: true });
      });
    });
    if (g.opts.traders) GOODS.forEach(function (gd) {
      var max = Math.max.apply(null, g.pl.map(function (p) { return p.goods[gd]; }));
      if (max > 0) g.pl.forEach(function (p, i) { if (p.goods[gd] === max) add(i, 'goods', 10); });
    });
    if (g.opts.king) {
      if (g.king.p >= 0) add(g.king.p, 'king', cities);
      if (g.robber.p >= 0) add(g.robber.p, 'king', roads);
    }
    g.final = fin; g.cur = null; g.phase = 'gameOver';
  }
  function winners(g) {
    var max = Math.max.apply(null, g.pl.map(function (p) { return p.score; }));
    return g.pl.map(function (p, i) { return p.score === max ? i : -1; }).filter(function (i) { return i >= 0; });
  }

  /* ---- Bot: valutano ogni posizione, rotazione e pedina ----
     livelli: easy, normal, hard; style: { bias: gusto per i prati, risk: voglia di rischiare } */
  var LEVELS = { easy: { noise: 6, opp: 0.25, look: 0.5, slip: 0.15 }, normal: { noise: 2.2, opp: 0.6, look: 1, slip: 0.03 }, hard: { noise: 0.6, opp: 0.9, look: 1, slip: 0 } };
  function cfg(o) { o = o || {}; var st = o.style || {}; return { L: LEVELS[o.level] || LEVELS.normal, rng: o.rng || Math.random, bias: st.bias || 0, risk: typeof st.risk === 'number' ? st.risk : 0.5 }; }
  function gauss(r) { return (r() + r() + r() - 1.5) * 2; }
  /* valore atteso di una caratteristica per ciascun giocatore */
  function featureValue(g, info, cache, C) {
    var win = owners(info), rem = remaining(g), v;
    if (!win.length) return null;
    var prog = Math.min(1, rem / 40);
    if (info.kind === 'field') {
      var cs = {}, sum = 0;
      info.adj.forEach(function (a) { var ci = explore(g, a[0], a[1], cache); if (cs[ci.id]) return; cs[ci.id] = 1; sum += ci.open ? Math.max(0.15, 0.7 * Math.pow(0.8, ci.openN - 1)) * prog + (ci.open ? 0 : 1) : 1; });
      v = sum * 3 * (1 + C.bias * 0.3);
      return { win: win, v: v, pig: info.pig };
    }
    if (!info.open) v = featurePoints(info) + 1;
    else if (info.kind === 'cloister') v = 1 + info.neigh + info.openN * Math.min(1, rem / 25) * 0.85;
    else {
      var q = Math.pow(info.kind === 'road' ? 0.84 : 0.78, Math.max(0, info.openN - 1)) * Math.min(1, rem / (info.openN * 5 + 4)) * (0.85 + C.risk * 0.25);
      var full = (info.kind === 'city' ? (info.cat ? 3 : 2) * (info.ntiles + info.pen + info.openN * 0.6) : (info.inn ? 2 : 1) * (info.ntiles + info.openN * 0.7));
      var part = info.kind === 'city' ? (info.cat ? 0 : info.ntiles + info.pen) : (info.inn ? 0 : info.ntiles);
      v = q * full + (1 - q) * part;
    }
    return { win: win, v: v };
  }
  function touched(g, k, x, y) {
    var list = [], t = g.board[k];
    if (t) rot(t.t, t.r).feats.forEach(function (f, i) { if (f.k !== 'river') list.push([k, i]); });
    for (var s = 0; s < 4; s++) {
      var nk = key(x + DX[s], y + DY[s]), nb = g.board[nk];
      if (!nb) continue;
      var rd = rot(nb.t, nb.r), nf = rd.sideFeat[(s + 2) % 4];
      if (nf >= 0 && rd.feats[nf].k !== 'river') list.push([nk, nf]);
      [0, 1].forEach(function (j) { var hf = rd.halfFeat[oppHalf(2 * s + j)]; if (hf >= 0) list.push([nk, hf]); });
    }
    for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
      var ck = key(x + dx, y + dy), ct = g.board[ck];
      if (ct && (dx || dy)) rot(ct.t, ct.r).feats.forEach(function (f, i) { if (f.k === 'cloister') list.push([ck, i]); });
    }
    return list;
  }
  function utility(g, list, seat, C) {
    var cache = {}, seen = {}, me = 0, oth = new Array(g.n).fill(0);
    list.forEach(function (n) {
      if (!g.board[n[0]]) return;
      var info = explore(g, n[0], n[1], cache);
      if (seen[info.id]) return;
      seen[info.id] = 1;
      var fv = featureValue(g, info, cache, C);
      if (!fv) return;
      fv.win.forEach(function (p) {
        var v = fv.v * (fv.pig && fv.pig.indexOf(p) >= 0 ? 4 / 3 : 1);
        if (p === seat) me += v; else oth[p] += v;
      });
      if (info.kind !== 'field' && info.open && info.bld.indexOf(seat) >= 0) me += 1.5;
    });
    var om = 0; oth.forEach(function (v, p) { if (p !== seat) om = Math.max(om, v); });
    var osum = oth.reduce(function (a, b) { return a + b; }, 0) - (oth[seat] || 0);
    return me - C.L.opp * (0.6 * om + 0.4 * osum / Math.max(1, g.n - 1));
  }
  function meepleCost(g, seat, kind, info, C) {
    if (!info.open && info.kind !== 'field') return 0;
    var P = g.pl[seat], rem = remaining(g), left = P.meeples, base;
    if (kind === 'b') return 1;
    if (kind === 'pig') return 0.5;
    base = info.kind === 'field' ? 4.5 - C.bias * 2 : 1.6;
    if (left <= 2) base += 3;
    else if (left <= 4) base += 1.2;
    if (rem < 12) base *= info.kind === 'field' ? 0.4 : 1.4;
    if (kind === 'big') base += 1.5;
    return base * (1.1 - C.risk * 0.3);
  }
  function bestFollower(g, seat, k, x, y, C, baseU) {
    var opts = followerOptions(g, seat, k), best = { v: 0, c: null }, list = touched(g, k, x, y), tl = g.board[k], cache = {};
    if (baseU === undefined) baseU = utility(g, list, seat, C);
    opts.forEach(function (o) {
      o.kinds.forEach(function (kd) {
        if (C.L.look < 1 && kd !== 'n' && C.rng() < 0.5) return;
        tl.m.push({ f: o.f, p: seat, k: kd });
        var P = g.pl[seat];
        if (kd === 'n') P.meeples--; else if (kd === 'big') P.big--;
        var info = explore(g, k, o.f, {});
        var u = utility(g, list, seat, C) - baseU - meepleCost(g, seat, kd, info, C);
        if (kd === 'b' && info.open) u += 2.5;
        if (kd === 'n') P.meeples++; else if (kd === 'big') P.big++;
        tl.m.pop();
        if (u > best.v) best = { v: u, c: { f: o.f, k: kd } };
      });
    });
    return best;
  }
  function autoPlace(g, seat, o) {
    var C = cfg(o), id = g.cur, cands = [];
    legal(g, id).forEach(function (c) { c[2].forEach(function (r) { cands.push({ x: c[0], y: c[1], r: r }); }); });
    if (g.opts.abbey && g.pl[seat].abbey > 0 && (remaining(g) < 30 || C.L === LEVELS.hard)) legal(g, 'AB').forEach(function (c) { cands.push({ x: c[0], y: c[1], r: 0, abbey: true }); });
    if (!cands.length) return null;
    if (C.L.slip && C.rng() < C.L.slip) { var rc = cands.filter(function (c) { return !c.abbey; }); return rc[Math.floor(C.rng() * rc.length)] || cands[0]; }
    var best = null, bv = -Infinity;
    cands.forEach(function (c) {
      var tid = c.abbey ? 'AB' : id, k = key(c.x, c.y), list = touched(g, k, c.x, c.y);
      var before = utility(g, list, seat, C);
      g.board[k] = { t: tid, x: c.x, y: c.y, r: c.r, m: [] };
      var after = utility(g, list, seat, C);
      var fol = bestFollower(g, seat, k, c.x, c.y, C, after);
      delete g.board[k];
      var v = after - before + fol.v + gauss(C.rng) * C.L.noise * 0.5;
      if (c.abbey) v -= 4;
      /* posizioni vicine al centro: il tavolo resta compatto e leggibile */
      v -= (Math.abs(c.x) + Math.abs(c.y)) * 0.01;
      if (v > bv) { bv = v; best = c; }
    });
    return best;
  }
  function autoFollower(g, seat, o) {
    var C = cfg(o), tl = g.board[g.last];
    if (C.L.slip && C.rng() < C.L.slip * 2) { var op = followerOptions(g, seat); if (!op.length || C.rng() < 0.5) return null; var x = op[Math.floor(C.rng() * op.length)]; return { f: x.f, k: x.kinds[0] }; }
    var b = bestFollower(g, seat, g.last, tl.x, tl.y, C);
    return b.v + gauss(C.rng) * C.L.noise * 0.25 > 0.2 ? b.c : null;
  }
  /* tessere ancora da pescare, per tipo */
  function remainingCount(g) {
    var c = {};
    g.riverPile.concat(g.pile).forEach(function (id) { c[id] = (c[id] || 0) + 1; });
    return c;
  }

  root.Feudo = {
    TILES: TILES, ORDER: ORDER, DX: DX, DY: DY, GOODS: GOODS, key: key, rot: rot, oppHalf: oppHalf, newGame: newGame, legal: legal, fits: fits, place: place, follower: follower,
    followerOptions: followerOptions, explore: explore, owners: owners, featurePoints: featurePoints, winners: winners, remaining: remaining, remainingCount: remainingCount,
    autoPlace: autoPlace, autoFollower: autoFollower, LEVELS: Object.keys(LEVELS), maxPlayers: maxPlayers, shuffle: shuffle, spotOf: spotOf
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Feudo;
})(typeof self !== 'undefined' ? self : this);
