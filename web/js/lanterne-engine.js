/* Cento Lanterne: le regole. Ognuno ha una o più lanterne con una luce segreta da 1 a 100; insieme si mettono in fila
   dalla più fioca alla più forte, poi si accendono una alla volta. who = pid della persona. */
(function (root) {
  'use strict';
  var LIVES = 3, CAP = 24;
  function newGame(who, o) {
    return { who: who.slice(), mode: o.mode, levels: o.mode === 'rapida' ? 1 : o.mode === 'infinita' ? 999 : 3, level: 0, lives: o.mode === 'rapida' ? 1 : LIVES, phase: 'levelEnd', theme: null, choices: [], swap: 1,
      cards: [], row: [], ready: {}, lit: 0, max: 0, errs: 0, lights: 0, hist: [], win: null, step: 0, guide: 0 };
  }
  function perSeat(g) { return Math.max(1, Math.min(g.level, 3, Math.floor(CAP / Math.max(1, g.who.length)))); }
  function startLevel(g, themes, rng) {
    g.level++; g.step++; g.phase = 'theme'; g.choices = themes; g.swap = 1; g.theme = null; g.row = []; g.ready = {}; g.lit = 0; g.max = 0; g.errs = 0; g.gain = false;
    g.guide = (g.level - 1) % g.who.length;
    var used = {}, k = perSeat(g), id = 0; g.cards = [];
    g.who.forEach(function (w) { for (var j = 0; j < k; j++) { var n; do { n = 1 + Math.floor(rng() * 100); } while (used[n]); used[n] = 1; g.cards.push({ id: id++, who: w, n: n, hint: '', ok: null }); } });
  }
  function card(g, id) { return g.cards.filter(function (c) { return c.id === id; })[0]; }
  function hintError(h, n) { return /\d/.test(h) || /\b(uno|due|tre|quattro|cinque|sei|sette|otto|nove|dieci|venti|trenta|quaranta|cinquanta|sessanta|settanta|ottanta|novanta|cento)\b/i.test(h) ? 'Niente numeri negli indizi: fai un esempio legato al tema.' : null; }
  /* mine(pid): la persona è su questo dispositivo */
  function act(g, m, mine, dev, all) {
    if (g.phase === 'theme') {
      if (m.t !== 'theme') return 'Prima si sceglie il tema.';
      if (g.choices.indexOf(m.v) < 0) return 'Scegli uno dei temi.';
      g.theme = m.v; g.phase = 'order'; g.step++; return null;
    }
    if (g.phase !== 'order') return 'Adesso non si può.';
    if (m.t === 'ready') {
      if (g.row.length < g.cards.length) return 'Mancano ancora delle lanterne in fila.';
      if (m.v === false) delete g.ready[dev]; else g.ready[dev] = 1;
      if (m.force || all.every(function (d) { return g.ready[d]; })) { g.phase = 'reveal'; g.step++; }
      return null;
    }
    var c = card(g, m.id);
    if (!c || !mine(c.who)) return 'Puoi spostare solo le tue lanterne.';
    if (m.t === 'hint') { var h = String(m.h || '').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 40), e = hintError(h); if (e) return e; c.hint = h; return null; }
    var at = g.row.indexOf(c.id);
    if (m.t === 'place') {
      var to = Math.max(0, Math.min(g.row.length, m.at | 0));
      if (at >= 0) { g.row.splice(at, 1); if (to > at) to--; }
      g.row.splice(to, 0, c.id); g.ready = {}; return null;
    }
    if (m.t === 'back') { if (at >= 0) { g.row.splice(at, 1); g.ready = {}; } return null; }
    return 'Mossa sconosciuta.';
  }
  /* accende la lanterna successiva; false quando sono finite */
  function light(g) {
    if (g.phase !== 'reveal') return false;
    if (g.lit < g.row.length) {
      var c = card(g, g.row[g.lit++]); g.step++;
      c.ok = c.n > g.max; if (c.ok) { g.max = c.n; g.lights++; } else { g.errs++; if (g.lives > 0) g.lives--; }
      return true;
    }
    g.step++; g.hist.push({ theme: g.theme, errs: g.errs, n: g.cards.length });
    if (g.lives <= 0) { g.phase = 'gameOver'; g.win = false; }
    else if (g.level >= g.levels) { g.phase = 'gameOver'; g.win = true; }
    else { if (!g.errs && g.lives < LIVES) { g.lives++; g.gain = true; } g.phase = 'levelEnd'; }
    return false;
  }
  var API = { newGame: newGame, startLevel: startLevel, act: act, light: light, card: card, perSeat: perSeat, LIVES: LIVES, hintError: hintError };
  root.Lanterne = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof self !== 'undefined' ? self : this);
