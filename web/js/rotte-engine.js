/* Rotte Segrete: le regole. 25 parole-isola; key: 0 Alba, 1 Luna, 2 mare calmo, 3 Kraken.
   Chi può fare cosa lo decide il tavolo (rotte-host.js); qui si controlla solo che la mossa sia lecita. */
(function (root) {
  'use strict';
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, ''); }
  function shuffle(a, rng) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* due parole troppo simili (capra/capre) non stanno sullo stesso tavolo */
  function similar(a, b) { a = norm(a); b = norm(b); if (a === b) return true; var n = Math.min(a.length, b.length); return Math.abs(a.length - b.length) <= 1 && n >= 4 && a.slice(0, n - 1) === b.slice(0, n - 1); }
  function newGame(words, o, rng) {
    var first = o.coop ? o.team || 0 : typeof o.first === 'number' ? o.first : rng() < 0.5 ? 0 : 1, k = [], i;
    for (i = 0; i < 9; i++) k.push(first); for (i = 0; i < 8; i++) k.push(1 - first); for (i = 0; i < 7; i++) k.push(2); k.push(3);
    return { words: words.slice(0, 25), key: shuffle(k, rng), open: words.slice(0, 25).map(function () { return null; }), turn: first, first: first, coop: !!o.coop,
      phase: 'clue', clue: null, made: 0, marks: {}, log: [], win: null, step: 0 };
  }
  function left(g, t) { return g.key.filter(function (k, i) { return k === t && !g.open[i]; }).length; }
  function clueError(g, w) {
    var c = norm(w);
    if (!c) return null; /* indizio detto a voce */
    if (/\s/.test(String(w).trim())) return 'L\'indizio è una parola sola.';
    for (var i = 0; i < 25; i++) { if (g.open[i]) continue; var x = norm(g.words[i]); if (x === c || similar(x, c) || (Math.min(x.length, c.length) >= 4 && (x.indexOf(c) >= 0 || c.indexOf(x) >= 0))) return 'L\'indizio non può contenere una parola ancora sul tavolo.'; }
    return null;
  }
  function win(g, t, how) { g.phase = 'gameOver'; g.win = { team: t, how: how }; g.marks = {}; }
  function check(g) { for (var t = 0; t < 2; t++) if (!g.win && !left(g, t)) win(g, t, 'words'); }
  function endTurn(g, rng) {
    g.clue = null; g.made = 0; g.marks = {}; g.phase = 'clue';
    if (!g.coop) { g.turn = 1 - g.turn; return; }
    /* una ciurma sola: l'altra, invisibile, scopre un'isola sua a ogni turno */
    var c = []; g.key.forEach(function (k, i) { if (k === 1 - g.turn && !g.open[i]) c.push(i); });
    var i = c[Math.floor(rng() * c.length)];
    g.open[i] = { t: 1 - g.turn, by: null }; g.log.push({ k: 'open', i: i, c: 1 - g.turn, t: 1 - g.turn, by: null });
    check(g);
  }
  function act(g, m, by, rng) {
    if (g.phase === 'gameOver') return 'La partita è finita.';
    g.step++;
    if (m.t === 'clue') {
      if (g.phase !== 'clue') return 'Adesso tocca alla ciurma.';
      var w = String(m.w || '').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 24), e = clueError(g, w), n = m.n | 0;
      if (e) return e;
      if (n < -1 || n > 9) return 'Scegli un numero.';
      g.clue = { w: w, n: n }; g.phase = 'guess'; g.made = 0; g.marks = {};
      g.log.push({ k: 'clue', w: w, n: n, t: g.turn, by: by });
      return null;
    }
    if (g.phase !== 'guess') return 'Prima serve l\'indizio del timoniere.';
    if (m.t === 'mark') {
      if (!(m.i >= 0 && m.i < 25) || g.open[m.i]) return null;
      var a = g.marks[m.i] || (g.marks[m.i] = []), p = a.indexOf(by);
      if (p >= 0) a.splice(p, 1); else a.push(by);
      if (!a.length) delete g.marks[m.i];
      return null;
    }
    if (m.t === 'stop') {
      if (!g.made) return 'Prova almeno un\'isola prima di fermarti.';
      g.log.push({ k: 'stop', t: g.turn, by: by }); endTurn(g, rng); return null;
    }
    if (m.t === 'open') {
      if (!(m.i >= 0 && m.i < 25) || g.open[m.i]) return 'Quest\'isola è già scoperta.';
      var c = g.key[m.i], t = g.turn;
      g.open[m.i] = { t: t, by: by }; g.made++; delete g.marks[m.i];
      g.log.push({ k: 'open', i: m.i, c: c, t: t, by: by });
      if (c === 3) { win(g, 1 - t, 'kraken'); return null; }
      check(g); if (g.win) return null;
      if (c !== t || (g.clue.n > 0 && g.made > g.clue.n)) endTurn(g, rng);
      return null;
    }
    return 'Mossa sconosciuta.';
  }
  /* tempo scaduto: il turno passa */
  function expire(g, rng) { if (g.phase === 'gameOver') return; g.step++; g.log.push({ k: 'time', t: g.turn, by: null }); endTurn(g, rng); }
  var API = { newGame: newGame, act: act, expire: expire, left: left, similar: similar, clueError: clueError, norm: norm };
  root.Rotte = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof self !== 'undefined' ? self : this);
