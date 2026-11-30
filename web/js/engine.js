/* Motore di gioco: regole pure, nessun DOM e nessuna rete. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Engine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SUITS = ['y', 'r', 'g', 'b'];
  var SUIT_NAMES = { y: 'Giallo', r: 'Rosso', g: 'Verde', b: 'Blu' };

  function buildDeck() {
    var d = [];
    SUITS.forEach(function (s) {
      for (var v = 1; v <= 13; v++) d.push(s + v);
    });
    for (var i = 1; i <= 4; i++) { d.push('W' + i); d.push('J' + i); }
    return d;
  }
  function isWizard(c) { return c[0] === 'W'; }
  function isJester(c) { return c[0] === 'J'; }
  function isNumber(c) { return !isWizard(c) && !isJester(c); }
  function suitOf(c) { return isNumber(c) ? c[0] : null; }
  function valueOf(c) { return isNumber(c) ? parseInt(c.slice(1), 10) : 0; }
  function cardName(c) {
    if (isWizard(c)) return 'Mago';
    if (isJester(c)) return 'Giullare';
    return valueOf(c) + ' ' + SUIT_NAMES[suitOf(c)];
  }
  function totalRounds(n) { return Math.floor(60 / n); }

  function shuffle(a, rng) {
    var r = rng || Math.random;
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function fill(n, v) { var a = []; for (var i = 0; i < n; i++) a.push(v); return a; }

  /* Durata dell'animazione di distribuzione, uguale per host e client. */
  function dealStep(round, n) { return Math.min(110, Math.round(2300 / (round * n))); }
  function dealDuration(round, n) { return round * n * dealStep(round, n) + 1300; }

  function newGame(n, opts) {
    opts = opts || {};
    return {
      n: n,
      plusMinus: !!opts.plusMinus,
      blind: !!opts.blind,
      lastWizard: !!opts.lastWizard,
      firstDealer: opts.firstDealer || 0,
      round: 0,
      totalRounds: totalRounds(n),
      dealer: opts.firstDealer || 0,
      phase: 'idle',
      hands: [],
      trumpCard: null,
      trumpSuit: null,
      trumpChosen: false,
      deckLeft: 0,
      bids: fill(n, null),
      won: fill(n, 0),
      trick: [],
      leader: 0,
      turn: 0,
      trickWinner: null,
      scores: fill(n, 0),
      history: []
    };
  }

  function startRound(g, rng) {
    g.round += 1;
    if (g.round > 1) g.dealer = (g.dealer + 1) % g.n;
    var deck = shuffle(buildDeck(), rng);
    g.hands = [];
    for (var p = 0; p < g.n; p++) g.hands.push([]);
    var idx = 0;
    /* Si distribuisce a partire dal vicino di sinistra del mazziere. */
    for (var r = 0; r < g.round; r++) {
      for (var q = 1; q <= g.n; q++) {
        g.hands[(g.dealer + q) % g.n].push(deck[idx++]);
      }
    }
    g.deckLeft = 60 - idx;
    g.trumpCard = g.deckLeft > 0 ? deck[idx] : null;
    g.trumpSuit = g.trumpCard ? suitOf(g.trumpCard) : null;
    g.trumpChosen = false;
    g.bids = fill(g.n, null);
    g.won = fill(g.n, 0);
    g.trick = [];
    g.seen = [];
    g.voids = [];
    for (var vq = 0; vq < g.n; vq++) g.voids.push({});
    g.trickWinner = null;
    g.leader = (g.dealer + 1) % g.n;
    g.turn = g.leader;
    g.phase = 'deal';
    return g;
  }

  /* Fine dell'animazione: si passa alla scelta della briscola o alle previsioni. */
  function finishDeal(g) {
    if (g.phase !== 'deal') return g;
    if (g.trumpCard && isWizard(g.trumpCard)) {
      g.phase = 'trump';
      g.turn = g.dealer;
    } else {
      g.phase = 'bid';
      g.turn = (g.dealer + 1) % g.n;
    }
    return g;
  }

  function applyTrump(g, seat, suit) {
    if (g.phase !== 'trump') return { ok: false, why: 'Non è il momento di scegliere la briscola.' };
    if (seat !== g.dealer) return { ok: false, why: 'La briscola la sceglie il mazziere.' };
    if (SUITS.indexOf(suit) < 0) return { ok: false, why: 'Colore non valido.' };
    g.trumpSuit = suit;
    g.trumpChosen = true;
    g.phase = 'bid';
    g.turn = (g.dealer + 1) % g.n;
    return { ok: true };
  }

  function bidsPlaced(g) {
    return g.bids.filter(function (b) { return b !== null; }).length;
  }
  function bidsSum(g) {
    return g.bids.reduce(function (a, b) { return a + (b || 0); }, 0);
  }

  /* Variante "più o meno uno": l'ultimo a prevedere non può far tornare il totale. */
  function forbiddenBid(g) {
    if (!g.plusMinus || g.phase !== 'bid') return null;
    if (bidsPlaced(g) !== g.n - 1) return null;
    var f = g.round - bidsSum(g);
    return f >= 0 && f <= g.round ? f : null;
  }

  function applyBid(g, seat, n) {
    if (g.phase !== 'bid') return { ok: false, why: 'Non è il momento delle previsioni.' };
    if (seat !== g.turn) return { ok: false, why: 'Non è il tuo turno di prevedere.' };
    if (n !== Math.floor(n) || n < 0 || n > g.round) return { ok: false, why: 'Previsione non valida.' };
    if (forbiddenBid(g) === n) return { ok: false, why: 'Con la variante attiva il totale non può essere ' + g.round + '.' };
    g.bids[seat] = n;
    if (bidsPlaced(g) === g.n) {
      g.phase = 'play';
      g.leader = (g.dealer + 1) % g.n;
      g.turn = g.leader;
    } else {
      g.turn = (g.turn + 1) % g.n;
    }
    return { ok: true };
  }

  /* Colore da seguire nella presa in corso. free=true: si può giocare qualunque carta. */
  function leadInfo(trick) {
    for (var i = 0; i < trick.length; i++) {
      var c = trick[i].c;
      if (isJester(c)) continue;
      if (isWizard(c)) return { free: true, suit: null };
      return { free: false, suit: suitOf(c) };
    }
    return { free: true, suit: null };
  }

  function legalCards(g, seat) {
    var hand = g.hands[seat] || [];
    var lead = leadInfo(g.trick);
    if (lead.free) return hand.slice();
    var hasSuit = hand.some(function (c) { return suitOf(c) === lead.suit; });
    if (!hasSuit) return hand.slice();
    return hand.filter(function (c) { return suitOf(c) === lead.suit || !isNumber(c); });
  }

  /* Restituisce la voce vincente della presa (anche parziale).
     lastWizard: variante in cui vince l'ultimo Mago giocato invece del primo. */
  function trickWinnerEntry(trick, trumpSuit, lastWizard) {
    var i, best = null;
    if (lastWizard) { for (i = trick.length - 1; i >= 0; i--) if (isWizard(trick[i].c)) return trick[i]; }
    else for (i = 0; i < trick.length; i++) if (isWizard(trick[i].c)) return trick[i];
    if (trumpSuit) {
      for (i = 0; i < trick.length; i++) {
        if (suitOf(trick[i].c) === trumpSuit && (!best || valueOf(trick[i].c) > valueOf(best.c))) best = trick[i];
      }
      if (best) return best;
    }
    var lead = leadInfo(trick);
    if (lead.suit) {
      for (i = 0; i < trick.length; i++) {
        if (suitOf(trick[i].c) === lead.suit && (!best || valueOf(trick[i].c) > valueOf(best.c))) best = trick[i];
      }
      if (best) return best;
    }
    return trick[0] || null; /* solo Giullari: vince il primo */
  }

  function applyPlay(g, seat, card) {
    if (g.phase !== 'play') return { ok: false, why: 'Non è il momento di giocare.' };
    if (seat !== g.turn) return { ok: false, why: 'Non è il tuo turno.' };
    var hand = g.hands[seat];
    var at = hand.indexOf(card);
    if (at < 0) return { ok: false, why: 'Questa carta non è nella tua mano.' };
    if (legalCards(g, seat).indexOf(card) < 0) return { ok: false, why: 'Devi seguire il colore richiesto.' };
    var lead = leadInfo(g.trick);
    if (!lead.free && suitOf(card) !== lead.suit && isNumber(card) && g.voids) g.voids[seat][lead.suit] = true;
    hand.splice(at, 1);
    g.trick.push({ p: seat, c: card });
    if (g.seen) g.seen.push(card);
    if (g.trick.length === g.n) {
      g.trickWinner = trickWinnerEntry(g.trick, g.trumpSuit, g.lastWizard).p;
      g.phase = 'trickEnd';
    } else {
      g.turn = (g.turn + 1) % g.n;
    }
    return { ok: true };
  }

  function scoreFor(bid, won) {
    return bid === won ? 20 + 10 * won : -10 * Math.abs(bid - won);
  }

  function scoreRound(g) {
    var deltas = [];
    for (var p = 0; p < g.n; p++) {
      var d = scoreFor(g.bids[p], g.won[p]);
      deltas.push(d);
      g.scores[p] += d;
    }
    g.history.push({
      round: g.round,
      dealer: g.dealer,
      trumpSuit: g.trumpSuit,
      bids: g.bids.slice(),
      won: g.won.slice(),
      deltas: deltas,
      totals: g.scores.slice()
    });
    g.phase = 'roundEnd';
  }

  function collectTrick(g) {
    if (g.phase !== 'trickEnd') return g;
    var w = g.trickWinner;
    g.won[w] += 1;
    g.trick = [];
    g.trickWinner = null;
    g.leader = w;
    g.turn = w;
    if (g.hands[w].length === 0) scoreRound(g);
    else g.phase = 'play';
    return g;
  }

  function nextRound(g, rng) {
    if (g.phase !== 'roundEnd') return g;
    if (g.round >= g.totalRounds) { g.phase = 'gameOver'; return g; }
    return startRound(g, rng);
  }

  function winners(g) {
    var top = Math.max.apply(null, g.scores);
    var w = [];
    g.scores.forEach(function (s, i) { if (s === top) w.push(i); });
    return w;
  }

  /* ---- Scelte automatiche: bot, tempo scaduto, giocatore disconnesso ----
     o.level: 'easy' | 'normal' | 'hard'
     o.style: { bias, risk } diverso per ogni bot: c'è chi prevede largo e chi stretto, chi rischia e chi no
     o.rng: casualità, così le scelte non sono sempre le stesse */
  var LEVELS = {
    easy: { noise: 0.7, slip: 0.12, look: false, read: false, spread: 2.2 },
    normal: { noise: 0.3, slip: 0.02, look: true, read: false, spread: 0.9 },
    hard: { noise: 0.16, slip: 0, look: true, read: true, spread: 0.45 }
  };
  function cfg(o) {
    o = o || {};
    var st = o.style || {};
    return {
      L: LEVELS[o.level] || LEVELS.normal, level: LEVELS[o.level] ? o.level : 'normal', rng: o.rng || Math.random,
      bias: typeof st.bias === 'number' ? st.bias : 0, risk: typeof st.risk === 'number' ? st.risk : 0.5
    };
  }
  /* rumore con media 0 e deviazione circa 1 */
  function gauss(r) { return (r() + r() + r() - 1.5) * 2; }
  function pickBest(list, score) {
    var best = null, bs = -Infinity;
    list.forEach(function (x) { var v = score(x); if (v > bs) { bs = v; best = x; } });
    return best;
  }

  function autoTrump(g, seat, o) {
    var C = cfg(o), count = { y: 0, r: 0, g: 0, b: 0 };
    g.hands[seat].forEach(function (c) { var s = suitOf(c); if (s) count[s] += 1 + valueOf(c) / 13; });
    if (C.L.slip && C.rng() < C.L.slip * 1.5) return SUITS[Math.floor(C.rng() * 4)];
    return pickBest(SUITS, function (s) { return count[s] + C.rng() * C.L.noise * 0.6; });
  }

  /* carte che questo posto non ha ancora visto in questa mano */
  function unseenFor(g, seat) {
    var known = {};
    (g.hands[seat] || []).forEach(function (c) { known[c] = 1; });
    (g.seen || []).forEach(function (c) { known[c] = 1; });
    g.trick.forEach(function (e) { known[e.c] = 1; });
    if (g.trumpCard) known[g.trumpCard] = 1;
    return buildDeck().filter(function (c) { return !known[c]; });
  }
  function hasSome(k, U, h) { return k <= 0 || U <= 0 ? 0 : 1 - Math.pow(Math.max(0, 1 - k / U), h); }

  /* Probabilità che la carta, giocata adesso, vinca la presa */
  function winChance(g, seat, card, C) {
    var trick = g.trick.concat([{ p: seat, c: card }]);
    if (trickWinnerEntry(trick, g.trumpSuit, g.lastWizard).p !== seat) return 0;
    var later = g.n - trick.length;
    if (!later) return 1;
    if (isWizard(card) && !g.lastWizard) return 1;
    if (isJester(card)) return 0.02;
    if (!C.L.look) return 0.45 + 0.4 * power(card, g.trumpSuit) / 100;
    var unseen = unseenFor(g, seat), U = unseen.length || 1;
    var lead = leadInfo(trick), t = g.trumpSuit, wiz = 0, hiTrump = 0, hiLead = 0, leadLeft = 0;
    var cardTrump = !isWizard(card) && t && suitOf(card) === t;
    unseen.forEach(function (c) {
      if (isWizard(c)) { wiz++; return; }
      if (!isNumber(c) || isWizard(card)) return;
      if (t && suitOf(c) === t && (!cardTrump || valueOf(c) > valueOf(card))) hiTrump++;
      if (lead.suit && suitOf(c) === lead.suit) { leadLeft++; if (!cardTrump && suitOf(card) === lead.suit && valueOf(c) > valueOf(card)) hiLead++; }
    });
    var win = 1;
    for (var k = 1; k <= later; k++) {
      var q = (seat + k) % g.n, h = (g.hands[q] || []).length;
      if (!h) continue;
      /* un Mago non si spende su ogni presa: con tante carte in mano lo si tiene per dopo */
      var pWiz = hasSome(wiz, U, h) * Math.min(1, 2.5 / h), pThreat;
      if (isWizard(card)) pThreat = pWiz;
      else if (cardTrump || !lead.suit || lead.suit === t) pThreat = pWiz + hasSome(hiTrump, U, h);
      else {
        var known = g.voids && g.voids[q] && g.voids[q][lead.suit];
        var pVoid = known ? 1 : Math.pow(Math.max(0, 1 - leadLeft / U), h);
        pThreat = pWiz + pVoid * hasSome(hiTrump, U, h) + (known ? 0 : hasSome(hiLead, U, h));
      }
      /* chi ha già fatto le sue prese cerca di non prenderne altre */
      var willing = 0.72;
      if (C.L.read && g.bids[q] !== null && g.bids[q] !== undefined) willing = g.bids[q] - g.won[q] > 0 ? 0.92 : 0.3;
      win *= 1 - Math.min(1, pThreat) * willing;
    }
    return win;
  }

  function estimateTricks(g, seat) {
    var t = g.trumpSuit, est = 0, hand = g.hands[seat], crowd = 4 / g.n, len = {};
    hand.forEach(function (c) { var s = suitOf(c); if (s) len[s] = (len[s] || 0) + 1; });
    hand.forEach(function (c) {
      var v = valueOf(c), s = suitOf(c);
      if (isWizard(c)) est += g.lastWizard ? 0.8 : 0.95;
      else if (isJester(c)) est += 0;
      else if (s === t) est += v >= 12 ? 0.86 : v >= 9 ? 0.6 : v >= 6 ? 0.38 : 0.2;
      else {
        var cut = len[s] >= 4 ? 0.7 : 1; /* colori lunghi: prima o poi qualcuno taglia */
        if (v === 13) est += 0.62 * crowd * cut;
        else if (v === 12) est += 0.38 * crowd * cut;
        else if (v === 11) est += 0.18 * crowd * cut;
      }
    });
    if (t && len[t] >= 3) est += (len[t] - 2) * 0.22;
    if (t && len[t] && hand.length >= 5) SUITS.forEach(function (s) { if (s !== t && !len[s]) est += 0.25; });
    return est;
  }

  /* Variante alla cieca: nella prima mano ognuno vede le carte degli altri ma non la propria */
  function blindNow(g) { return !!(g && g.blind && g.round === 1); }
  function blindBid(g, seat, C) {
    var others = [];
    g.hands.forEach(function (h, i) { if (i !== seat && h.length) others.push(h[0]); });
    g.trick.forEach(function (e) { if (e.p !== seat) others.push(e.c); });
    if (others.some(isWizard) && !g.lastWizard) return 0;
    var strong = others.filter(function (c) { return !isJester(c) && (suitOf(c) === g.trumpSuit || valueOf(c) >= 9 || isWizard(c)); }).length;
    var p = strong === 0 ? 0.62 : strong === 1 ? 0.3 : 0.12;
    p += C.bias * 0.15 + (C.rng() - 0.5) * C.L.noise * 0.3;
    return p >= 0.5 ? 1 : 0;
  }
  function autoBid(g, seat, o) {
    var C = cfg(o), forb = forbiddenBid(g), b;
    if (blindNow(g)) {
      b = blindBid(g, seat, C);
      return forb === b ? 1 - b : b;
    }
    var x = estimateTricks(g, seat) + C.bias * 0.6 + gauss(C.rng) * C.L.noise;
    if (C.L.read) {
      /* chi prevede dopo tiene conto di quanto hanno già previsto gli altri */
      var placed = bidsPlaced(g), sum = bidsSum(g);
      if (placed > 0) {
        var expected = g.round * placed / g.n;
        x += Math.max(-0.5, Math.min(0.4, (expected - sum) * 0.18));
      }
    }
    x = Math.max(0, Math.min(g.round, x));
    if (C.level === 'hard') b = Math.round(x);
    else { b = Math.floor(x); if (C.rng() < x - b) b++; }
    b = Math.max(0, Math.min(g.round, b));
    if (forb === b) b = (x > b && b < g.round) || b === 0 ? b + 1 : b - 1;
    return b;
  }

  function power(c, trump) {
    if (isWizard(c)) return 100;
    if (isJester(c)) return -1;
    return (suitOf(c) === trump ? 30 : 0) + valueOf(c);
  }

  function wouldWin(g, seat, card) {
    return trickWinnerEntry(g.trick.concat([{ p: seat, c: card }]), g.trumpSuit, g.lastWizard).p === seat;
  }

  function autoPlay(g, seat, o) {
    var C = cfg(o), r = C.rng, legal = legalCards(g, seat);
    if (legal.length <= 1) return legal[0];
    if (C.L.slip && r() < C.L.slip) return legal[Math.floor(r() * legal.length)];
    var t = g.trumpSuit, need = (g.bids[seat] || 0) - g.won[seat], left = g.hands[seat].length;
    var opts = legal.map(function (c) { return { c: c, w: winChance(g, seat, c, C), p: power(c, t), z: gauss(r) * C.L.spread }; });
    if (need > 0) {
      if (need >= left) return pickBest(opts, function (x) { return x.w * 100 - x.p * 0.05 + x.z * 0.2; }).c;
      var thr = (C.level === 'hard' ? 0.4 : 0.35) - (C.risk - 0.5) * 0.25;
      /* più prese mancano rispetto alle carte, più conviene accontentarsi di una buona occasione */
      thr -= Math.min(0.25, (need / left) * 0.3);
      var good = opts.filter(function (x) { return x.w >= thr; });
      if (good.length) return pickBest(good, function (x) { return -x.p + x.w * 10 + x.z; }).c;
      var any = opts.filter(function (x) { return x.w > 0.2; });
      if (any.length && g.trick.length) return pickBest(any, function (x) { return -x.p + x.z; }).c;
      return pickBest(opts, function (x) { return -x.p + x.z; }).c;
    }
    /* prese già fatte: si cerca di perdere, liberandosi delle carte pericolose */
    var minW = Math.min.apply(null, opts.map(function (x) { return x.w; }));
    var safe = opts.filter(function (x) { return x.w <= minW + 0.06; });
    return pickBest(safe, function (x) { return x.p + x.z; }).c;
  }

  return {
    SUITS: SUITS, SUIT_NAMES: SUIT_NAMES,
    buildDeck: buildDeck, isWizard: isWizard, isJester: isJester, isNumber: isNumber,
    suitOf: suitOf, valueOf: valueOf, cardName: cardName, totalRounds: totalRounds, shuffle: shuffle,
    dealStep: dealStep, dealDuration: dealDuration,
    newGame: newGame, startRound: startRound, finishDeal: finishDeal, applyTrump: applyTrump,
    applyBid: applyBid, bidsPlaced: bidsPlaced, bidsSum: bidsSum, forbiddenBid: forbiddenBid,
    leadInfo: leadInfo, legalCards: legalCards, trickWinnerEntry: trickWinnerEntry, applyPlay: applyPlay,
    scoreFor: scoreFor, collectTrick: collectTrick, nextRound: nextRound, winners: winners,
    autoTrump: autoTrump, autoBid: autoBid, autoPlay: autoPlay, power: power, blindNow: blindNow,
    winChance: function (g, seat, card, o) { return winChance(g, seat, card, cfg(o)); }, LEVELS: Object.keys(LEVELS)
  };
});
