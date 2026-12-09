/* Duello dei Prodigi: il motore delle regole. Lo stato è un oggetto semplice (si salva in JSON) con il suo generatore
   di numeri casuali; act() applica una mossa e restituisce un testo d'errore oppure null.
   Mosse: {t:'draft', w} · {t:'build', slot} · {t:'discard', slot} · {t:'wonder', slot, w} · {t:'answer', v}.
   Le scelte a metà effetto (un gettone dei progressi, la carta da distruggere, chi inizia l'era...) diventano una
   domanda in g.pending. Il segnalino del conflitto: positivo verso la capitale del giocatore 1. */
(function (root) {
  'use strict';
  var D = root.DuelloData || (typeof require === 'function' ? require('./duello-data.js') : null);
  var CARD = {}, WON = {}, TOK = {};
  D.CARDS.forEach(function (c) { CARD[c.id] = c; });
  D.WONDERS.forEach(function (w) { WON[w.id] = w; });
  D.TOKENS.forEach(function (t) { TOK[t.id] = t; });
  var RES = D.RES, LEVELS = ['easy', 'normal', 'hard'];

  function rnd(g) { g.rs = (g.rs * 16807) % 2147483647; return (g.rs - 1) / 2147483646; }
  function shuffle(g, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(g) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function ev(g, e) { e.id = ++g.evSeq; g.events.push(e); if (g.events.length > 60) g.events.shift(); }

  /* ---------- Preparazione ---------- */
  function mkP() { return { coins: 7, cards: [], wonders: [], tokens: [], st: { built: 0, discarded: 0, wonders: 0, traded: 0, earned: 0 } }; }
  function newGame(opts, seed) {
    opts = opts || {};
    var g = { v: 1, rs: (seed || Math.floor(Math.random() * 2147483646)) % 2147483646 + 1, evSeq: 0, events: [], phase: 'draft', age: 0,
      pl: [mkP(), mkP()], discard: [], pawn: 0, loot: [[true, true], [true, true]], pending: null, queue: [], win: null };
    g.first = typeof opts.first === 'number' ? opts.first : (rnd(g) < 0.5 ? 0 : 1);
    var f = g.first, s = 1 - f;
    var ws = shuffle(g, D.WONDERS.map(function (w) { return w.id; }));
    g.draft = { offers: [ws.slice(0, 4), ws.slice(4, 8)], order: [[f, s, s, f], [s, f, f, s]], round: 0, step: 0, offer: ws.slice(0, 4) };
    var toks = shuffle(g, D.TOKENS.map(function (t) { return t.id; }));
    g.board = toks.slice(0, 5); g.box = toks.slice(5);
    var byAge = function (a) { return shuffle(g, D.CARDS.filter(function (c) { return c.age === a && c.col !== 'purple'; }).map(function (c) { return c.id; })); };
    var guilds = shuffle(g, D.CARDS.filter(function (c) { return c.col === 'purple'; }).map(function (c) { return c.id; })).slice(0, 3);
    g.decks = { 1: byAge(1).slice(0, 20), 2: byAge(2).slice(0, 20), 3: shuffle(g, byAge(3).slice(0, 17).concat(guilds)) };
    g.struct = [];
    ev(g, { t: 'draftStart', p: f });
    return g;
  }
  function startAge(g, age, starter) {
    g.age = age; g.phase = 'play'; g.cur = starter;
    g.struct = D.LAYOUT[age].map(function (s, i) { return { c: g.decks[age][i], r: s.r, x: s.x, up: s.up, gone: false }; });
    ev(g, { t: 'age', age: age, p: starter });
  }

  /* ---------- Piramide ---------- */
  function coveredBy(g, i) {
    var s = g.struct[i], out = [];
    g.struct.forEach(function (o, k) { if (!o.gone && o.r === s.r + 1 && Math.abs(o.x - s.x) === 1) out.push(k); });
    return out;
  }
  function accessible(g, i) { var s = g.struct[i]; return !!s && !s.gone && !coveredBy(g, i).length; }
  function accessibleList(g) { var out = []; g.struct.forEach(function (s, i) { if (accessible(g, i)) out.push(i); }); return out; }
  function takeSlot(g, i) {
    var s = g.struct[i]; s.gone = true;
    g.struct.forEach(function (o, k) { if (!o.gone && !o.up && accessible(g, k)) { o.up = true; ev(g, { t: 'flip', slot: k, card: o.c }); } });
    return s.c;
  }
  function structLeft(g) { return g.struct.filter(function (s) { return !s.gone; }).length; }

  /* ---------- La città ---------- */
  function cardsOf(P, col) { return P.cards.filter(function (id) { return CARD[id].col === col; }); }
  function countCol(P, col) {
    if (col === 'wonder') return P.wonders.filter(function (w) { return w.built; }).length;
    if (col === 'browngrey') return cardsOf(P, 'brown').length + cardsOf(P, 'grey').length;
    if (col === 'coins') return Math.floor(P.coins / 3);
    return cardsOf(P, col).length;
  }
  function hasTok(P, t) { return P.tokens.indexOf(t) >= 0; }
  function prodBG(P, r) { var n = 0; P.cards.forEach(function (id) { var c = CARD[id]; if (c.prod && c.prod[r]) n += c.prod[r]; }); return n; }
  function choices(P) {
    var out = [];
    P.cards.forEach(function (id) { if (CARD[id].choice) out.push(CARD[id].choice); });
    P.wonders.forEach(function (w) { if (w.built && WON[w.id].choice) out.push(WON[w.id].choice); });
    return out;
  }
  function fixed1(P, r) { return P.cards.some(function (id) { var c = CARD[id]; return c.fixed && c.fixed.indexOf(r) >= 0; }); }
  function chains(P) { var o = {}; P.cards.forEach(function (id) { var c = CARD[id]; if (c.chainTo) o[c.chainTo] = true; }); return o; }
  function sciSymbols(P) {
    var o = {};
    P.cards.forEach(function (id) { var c = CARD[id]; if (c.sci) o[c.sci] = (o[c.sci] || 0) + 1; });
    P.tokens.forEach(function (t) { if (TOK[t].sci) o[TOK[t].sci] = (o[TOK[t].sci] || 0) + 1; });
    return o;
  }
  function sciCount(P) { return Object.keys(sciSymbols(P)).length; }
  function shieldsOf(P) { var n = 0; P.cards.forEach(function (id) { n += CARD[id].shields || 0; }); return n; }
  function price(g, s, r) { return fixed1(g.pl[s], r) ? 1 : 2 + prodBG(g.pl[1 - s], r); }
  /* quanto costa una carta o un prodigio: monete fisse + risorse da comprare; i produttori «a scelta» e gli sconti
     (Muratura, Architettura) coprono le risorse più care */
  function costFor(g, s, id, isWonder) {
    var P = g.pl[s], c = isWonder ? WON[id] : CARD[id], cc = c.cost || {};
    if (!isWonder && c.chainFrom && chains(P)[c.chainFrom]) return { coins: 0, trade: 0, total: 0, chain: true, buy: {} };
    var need = {}, any = false;
    RES.forEach(function (r) { var n = (cc[r] || 0) - prodBG(P, r); if (n > 0) { need[r] = n; any = true; } });
    var base = cc.c || 0;
    if (!any) return { coins: base, trade: 0, total: base, chain: false, buy: {} };
    var disc = isWonder ? (hasTok(P, 't-architettura') ? 2 : 0) : (c.col === 'blue' && hasTok(P, 't-muratura') ? 2 : 0);
    var pr = {}; RES.forEach(function (r) { pr[r] = price(g, s, r); });
    var ch = choices(P), best = null;
    (function rec(k, nd) {
      if (k === ch.length) {
        var units = [];
        RES.forEach(function (r) { for (var n = 0; n < (nd[r] || 0); n++) units.push(r); });
        units.sort(function (a, b) { return pr[b] - pr[a]; });
        var bought = units.slice(disc), cost = 0, buy = {};
        bought.forEach(function (r) { cost += pr[r]; buy[r] = (buy[r] || 0) + 1; });
        if (!best || cost < best.trade) best = { trade: cost, buy: buy };
        return;
      }
      var used = false;
      ch[k].forEach(function (r) { if (nd[r] > 0) { used = true; nd[r]--; rec(k + 1, nd); nd[r]++; } });
      if (!used) rec(k + 1, nd);
    })(0, need);
    return { coins: base, trade: best.trade, total: base + best.trade, chain: false, buy: best.buy };
  }
  function discardValue(g, s) { return 2 + cardsOf(g.pl[s], 'yellow').length; }
  function wondersBuilt(g) { return g.pl[0].wonders.filter(function (w) { return w.built; }).length + g.pl[1].wonders.filter(function (w) { return w.built; }).length; }

  /* ---------- Militare e scienza ---------- */
  function dist(g, s) { return s === 0 ? g.pawn : -g.pawn; }
  function military(g, s, n) {
    if (!n) return;
    var o = 1 - s, from = g.pawn;
    for (var k = 0; k < n; k++) {
      g.pawn += s === 0 ? 1 : -1;
      var d = dist(g, s);
      D.MIL.loot.forEach(function (L, li) {
        if (d >= L[0] && g.loot[o][li]) {
          g.loot[o][li] = false;
          var lost = Math.min(L[1], g.pl[o].coins); g.pl[o].coins -= lost;
          ev(g, { t: 'loot', p: s, to: o, n: lost, k: L[1] });
        }
      });
      if (d >= D.MIL.cap) { g.pawn = s === 0 ? D.MIL.cap : -D.MIL.cap; ev(g, { t: 'military', p: s, n: k + 1, from: from, to: g.pawn }); return win(g, s, 'military'); }
    }
    ev(g, { t: 'military', p: s, n: n, from: from, to: g.pawn });
  }
  function checkScience(g, s) { if (!g.win && sciCount(g.pl[s]) >= 6) win(g, s, 'science'); }
  function win(g, s, how) {
    g.win = { p: s, how: how }; g.phase = 'gameOver'; g.pending = null; g.queue = [];
    ev(g, { t: 'win', p: s, how: how });
  }
  function gainCoins(g, s, n) { if (n > 0) { g.pl[s].coins += n; g.pl[s].st.earned += n; } }

  /* ---------- Costruzione ---------- */
  function applyCard(g, s, id, viaChain) {
    var P = g.pl[s], c = CARD[id], o = g.pl[1 - s];
    P.cards.push(id); P.st.built++;
    if (viaChain && hasTok(P, 't-urbanistica')) { gainCoins(g, s, 4); ev(g, { t: 'urban', p: s }); }
    if (c.coins) gainCoins(g, s, c.coins);
    if (c.per) gainCoins(g, s, c.per.c * countCol(P, c.per.what));
    if (c.guild && c.guild !== 'wonder' && c.guild !== 'coins') gainCoins(g, s, Math.max(countCol(P, c.guild), countCol(o, c.guild)));
    if (c.shields) military(g, s, c.shields + (hasTok(P, 't-strategia') ? 1 : 0));
    if (g.win) return;
    if (c.sci) {
      var n = P.cards.filter(function (x) { return CARD[x].sci === c.sci; }).length;
      if (n === 2) { ev(g, { t: 'pair', p: s, sym: c.sci }); if (g.board.length) g.queue.push({ type: 'progress', seat: s }); }
      checkScience(g, s);
    }
  }
  function applyWonder(g, s, wid) {
    var P = g.pl[s], w = WON[wid], o = 1 - s;
    if (w.coins) gainCoins(g, s, w.coins);
    if (w.oppLose) { var l = Math.min(w.oppLose, g.pl[o].coins); g.pl[o].coins -= l; if (l) ev(g, { t: 'lose', p: o, n: l }); }
    if (w.shields) military(g, s, w.shields);
    if (g.win) return;
    if (w.destroy && cardsOf(g.pl[o], w.destroy).length) g.queue.push({ type: 'destroy', seat: s, col: w.destroy });
    if (w.library && g.box.length) g.queue.push({ type: 'library', seat: s, opts: shuffle(g, g.box.slice()).slice(0, 3) });
    if (w.mausoleum && g.discard.length) g.queue.push({ type: 'mausoleum', seat: s });
  }
  function takeToken(g, s, t) {
    var P = g.pl[s];
    P.tokens.push(t);
    ev(g, { t: 'token', p: s, tok: t });
    if (TOK[t].coins) gainCoins(g, s, TOK[t].coins);
    if (TOK[t].sci) checkScience(g, s);
  }
  /* pagamento: le monete spese per comprare risorse vanno all'avversario se ha Economia */
  function pay(g, s, cost) {
    var P = g.pl[s], o = g.pl[1 - s];
    P.coins -= cost.total; P.st.traded += cost.trade;
    if (cost.trade && hasTok(o, 't-economia')) { o.coins += cost.trade; ev(g, { t: 'economy', p: 1 - s, n: cost.trade }); }
  }

  /* ---------- Turni ---------- */
  function waitingFor(g) {
    if (g.phase === 'gameOver') return -1;
    if (g.pending) return g.pending.seat;
    if (g.phase === 'draft') return g.draft.order[g.draft.round][g.draft.step];
    if (g.phase === 'play') return g.cur;
    return -1;
  }
  /* dopo ogni azione: prima le domande in coda, poi la fine dell'era o il turno successivo */
  function proceed(g) {
    if (g.win) return;
    while (g.queue.length) {
      var q = g.queue.shift();
      if (q.type === 'progress' && !g.board.length) continue;
      if (q.type === 'destroy' && !cardsOf(g.pl[1 - q.seat], q.col).length) continue;
      if (q.type === 'mausoleum' && !g.discard.length) continue;
      g.pending = q; return;
    }
    g.pending = null;
    var s = g.turnSeat;
    if (!structLeft(g)) {
      if (g.age === 3) return finish(g);
      /* chi è più debole militarmente sceglie chi inizia; a pari, chi ha giocato l'ultima carta */
      var chooser = g.pawn > 0 ? 1 : g.pawn < 0 ? 0 : s;
      ev(g, { t: 'ageEnd', age: g.age });
      g.phase = 'start'; g.pending = { type: 'start', seat: chooser, age: g.age + 1 };
      return;
    }
    g.cur = g.turnReplay ? s : 1 - s;
    if (g.turnReplay) ev(g, { t: 'replay', p: s });
  }
  function act(g, seat, m) {
    if (!m || g.phase === 'gameOver') return 'La partita è finita.';
    if (waitingFor(g) !== seat) return 'Non è il tuo turno.';
    var P = g.pl[seat], pd = g.pending;
    if (pd) {
      if (m.t !== 'answer') return 'Prima rispondi alla domanda.';
      return answer(g, seat, pd, m.v);
    }
    if (g.phase === 'draft') {
      if (m.t !== 'draft') return 'Scegli un prodigio.';
      var dr = g.draft, k = dr.offer.indexOf(m.w);
      if (k < 0) return 'Questo prodigio non è disponibile.';
      dr.offer.splice(k, 1); P.wonders.push({ id: m.w, built: false });
      ev(g, { t: 'draft', p: seat, w: m.w });
      dr.step++;
      if (dr.step === 3) {
        /* l'ultimo prodigio dell'offerta va da solo a chi tocca */
        var last = dr.offer[0], who = dr.order[dr.round][3];
        dr.offer = []; g.pl[who].wonders.push({ id: last, built: false }); ev(g, { t: 'draft', p: who, w: last });
        dr.round++; dr.step = 0;
        if (dr.round === 2) { g.draft = null; startAge(g, 1, g.first); return null; }
        dr.offer = dr.offers[dr.round].slice();
      }
      return null;
    }
    if (g.phase !== 'play') return 'Adesso non si può.';
    var slot = m.slot;
    if (typeof slot !== 'number' || !accessible(g, slot)) return 'Questa carta non è libera: prendi una carta che non è coperta da altre.';
    var id = g.struct[slot].c;
    g.turnSeat = seat; g.turnReplay = false;
    if (m.t === 'build') {
      var cost = costFor(g, seat, id, false);
      if (cost.total > P.coins) return 'Non hai abbastanza monete per costruirla.';
      pay(g, seat, cost); takeSlot(g, slot);
      ev(g, { t: 'build', p: seat, card: id, slot: slot, paid: cost.total, trade: cost.trade, chain: cost.chain });
      applyCard(g, seat, id, cost.chain);
    } else if (m.t === 'discard') {
      var gain = discardValue(g, seat);
      takeSlot(g, slot); g.discard.push(id); gainCoins(g, seat, gain); P.st.discarded++;
      ev(g, { t: 'discard', p: seat, card: id, slot: slot, n: gain });
    } else if (m.t === 'wonder') {
      var w = P.wonders.filter(function (x) { return x.id === m.w && !x.built && !x.lost; })[0];
      if (!w) return 'Questo prodigio non è tuo o è già costruito.';
      if (wondersBuilt(g) >= 7) return 'Sono già stati costruiti 7 prodigi: non se ne possono costruire altri.';
      var wc = costFor(g, seat, m.w, true);
      if (wc.total > P.coins) return 'Non hai abbastanza monete per questo prodigio.';
      pay(g, seat, wc); takeSlot(g, slot);
      w.built = true; w.age = g.age; w.card = id; P.st.wonders++;
      ev(g, { t: 'wonder', p: seat, w: m.w, card: id, slot: slot, paid: wc.total, trade: wc.trade });
      /* al settimo prodigio, quello rimasto da costruire esce dal gioco */
      if (wondersBuilt(g) === 7) g.pl.forEach(function (Q, qs) { Q.wonders.forEach(function (x) { if (!x.built && !x.lost) { x.lost = true; ev(g, { t: 'wonderLost', p: qs, w: x.id }); } }); });
      g.turnReplay = !!WON[m.w].replay || hasTok(P, 't-teologia');
      applyWonder(g, seat, m.w);
    } else return 'Mossa sconosciuta.';
    if (g.win) return null;
    proceed(g);
    return null;
  }
  function answer(g, seat, pd, v) {
    var P = g.pl[seat], o = 1 - seat;
    switch (pd.type) {
      case 'progress': {
        var k = g.board.indexOf(v);
        if (k < 0) return 'Scegli uno dei gettoni sul tabellone.';
        g.board.splice(k, 1); g.pending = null; takeToken(g, seat, v);
        break;
      }
      case 'library': {
        if (pd.opts.indexOf(v) < 0) return 'Scegli uno dei tre gettoni.';
        g.box.splice(g.box.indexOf(v), 1); g.pending = null; takeToken(g, seat, v);
        break;
      }
      case 'destroy': {
        var Q = g.pl[o], i = Q.cards.indexOf(v);
        if (i < 0 || CARD[v].col !== pd.col) return 'Scegli una carta di quel colore nella città avversaria.';
        Q.cards.splice(i, 1); g.discard.push(v); g.pending = null;
        ev(g, { t: 'destroy', p: seat, to: o, card: v });
        break;
      }
      case 'mausoleum': {
        var j = g.discard.indexOf(v);
        if (j < 0) return 'Scegli una carta tra quelle scartate.';
        g.discard.splice(j, 1); g.pending = null;
        ev(g, { t: 'revive', p: seat, card: v });
        applyCard(g, seat, v, false);
        break;
      }
      case 'start': {
        if (v !== 0 && v !== 1) return 'Scegli chi inizia.';
        g.pending = null;
        ev(g, { t: 'startChoice', p: seat, who: v });
        startAge(g, pd.age, v);
        return null;
      }
      default: return 'Domanda sconosciuta.';
    }
    if (g.win) return null;
    proceed(g);
    return null;
  }

  /* ---------- Fine partita ---------- */
  function guildVP(g, s, gid) {
    var c = CARD[gid], a = countCol(g.pl[0], c.guild), b = countCol(g.pl[1], c.guild), m = Math.max(a, b);
    return c.guild === 'wonder' ? 2 * m : m;
  }
  function scoreOf(g, s) {
    var P = g.pl[s], r = { blue: 0, green: 0, yellow: 0, guild: 0, wonder: 0, token: 0, military: 0, coins: 0 };
    P.cards.forEach(function (id) {
      var c = CARD[id];
      if (c.col === 'blue') r.blue += c.vp || 0;
      else if (c.col === 'green') r.green += c.vp || 0;
      else if (c.col === 'yellow') r.yellow += c.vp || 0;
      else if (c.col === 'purple') r.guild += guildVP(g, s, id);
    });
    P.wonders.forEach(function (w) { if (w.built) r.wonder += WON[w.id].vp || 0; });
    P.tokens.forEach(function (t) { if (TOK[t].vp) r.token += TOK[t].vp; if (t === 't-matematica') r.token += 3 * P.tokens.length; });
    r.military = D.MIL.vp(dist(g, s));
    r.coins = Math.floor(P.coins / 3);
    r.total = r.blue + r.green + r.yellow + r.guild + r.wonder + r.token + r.military + r.coins;
    return r;
  }
  function finish(g) {
    g.final = [scoreOf(g, 0), scoreOf(g, 1)];
    var a = g.final[0], b = g.final[1], w;
    if (a.total !== b.total) w = a.total > b.total ? [0] : [1];
    else if (a.blue !== b.blue) w = a.blue > b.blue ? [0] : [1];
    else w = [0, 1];
    g.win = { p: w.length === 1 ? w[0] : -1, how: 'civil', tie: w.length > 1 };
    g.phase = 'gameOver'; g.pending = null;
    ev(g, { t: 'win', p: g.win.p, how: 'civil' });
  }
  function winners(g) { if (!g.win) return []; return g.win.p < 0 ? [0, 1] : [g.win.p]; }

  /* ---------- Bot ---------- */
  function coinV(g) { return g.age <= 1 ? 0.5 : g.age === 2 ? 0.42 : 0.36; }
  /* quanto vale spostare il conflitto di n caselle per s (punti di fine partita, saccheggi, minaccia di vittoria) */
  function milValue(g, s, n) {
    if (!n) return 0;
    var d0 = dist(g, s), d1 = Math.min(D.MIL.cap, d0 + n), o = 1 - s, v = 0;
    if (d1 >= D.MIL.cap) return 1000;
    var vpOf = function (d) { return d > 0 ? D.MIL.vp(d) : -D.MIL.vp(-d); };
    v += vpOf(d1) - vpOf(d0);
    D.MIL.loot.forEach(function (L, li) { if (g.loot[o][li] && d0 < L[0] && d1 >= L[0]) v += Math.min(L[1], g.pl[o].coins) * coinV(g) * 1.2; });
    v += n * 0.9;
    if (d0 < 0) v += Math.min(n, -d0) * 0.9; /* allontanare il pericolo */
    if (d1 >= 6) v += (d1 - 5) * 1.5; /* minaccia */
    if (-d0 >= 6) v += 3; /* difesa disperata */
    return v;
  }
  var TOKV = { 't-raccolti': 6, 't-architettura': 4, 't-economia': 3, 't-legge': 4, 't-muratura': 3.5, 't-matematica': 5, 't-filosofia': 7, 't-strategia': 4, 't-teologia': 4, 't-urbanistica': 5 };
  function tokenValue(g, s, t) {
    var P = g.pl[s], v = TOKV[t];
    if (t === 't-raccolti' || t === 't-urbanistica') v = 4 + 6 * coinV(g) + (t === 't-raccolti' ? 0 : -2);
    if (t === 't-matematica') v = 3 * (P.tokens.length + 1) + (g.age < 3 ? 2 : 0);
    if (t === 't-legge') { var sc = sciCount(P); v = sc >= 5 ? 900 : 2 + sc * 1.2; }
    if (t === 't-architettura' || t === 't-teologia') { var un = P.wonders.filter(function (w) { return !w.built && !w.lost; }).length; v = 1 + un * (t === 't-teologia' ? 2 : 1.6); if (wondersBuilt(g) >= 6) v = 1; }
    if (t === 't-strategia') v = g.age === 3 ? 3 : 5;
    if (t === 't-muratura') v = g.age === 3 ? 2.5 : 4;
    return v;
  }
  /* valore di una carta per s se la costruisse adesso (senza il costo) */
  function cardGain(g, s, id) {
    var P = g.pl[s], c = CARD[id], o = g.pl[1 - s], v = 0, cv = coinV(g), age = g.age;
    if (c.prod) RES.forEach(function (r) {
      var n = c.prod[r] || 0; if (!n) return;
      var have = prodBG(P, r), unit = (age === 1 ? 2.2 : age === 2 ? 1.6 : 0.4) / (1 + have * 0.7);
      v += n * unit + n * 0.35 * (age < 3 ? 1 : 0); /* rende più care le stesse risorse all'avversario */
    });
    if (c.choice) v += age === 1 ? 2.5 : age === 2 ? 2.6 : 0.8;
    if (c.fixed) c.fixed.forEach(function (r) { v += (prodBG(o, r) + 1) * (age === 3 ? 0.3 : 0.7); });
    if (c.vp) v += c.vp;
    if (c.coins) v += c.coins * cv;
    if (c.per) v += c.per.c * countCol(P, c.per.what) * cv;
    if (c.shields) v += milValue(g, s, c.shields + (hasTok(P, 't-strategia') ? 1 : 0));
    if (c.sci) {
      var have2 = sciSymbols(P), n2 = have2[c.sci] || 0, cnt = Object.keys(have2).length;
      if (!n2) { v += 1.6 + cnt * 0.9; if (cnt + 1 >= 6) v += 1000; }
      if (n2 === 1 && g.board.length) { var bt = 0; g.board.forEach(function (t) { bt = Math.max(bt, tokenValue(g, s, t)); }); v += bt; }
    }
    if (c.guild) {
      var a = countCol(P, c.guild), b = countCol(o, c.guild), m = Math.max(a, b);
      v += (c.guild === 'wonder' ? 2 * m : m) + (c.guild !== 'wonder' && c.guild !== 'coins' ? m * cv : 0);
    }
    if (c.chainTo && age < 3) v += 0.9;
    return v;
  }
  function wonderGain(g, s, wid) {
    var w = WON[wid], P = g.pl[s], v = w.vp || 0, cv = coinV(g), o = g.pl[1 - s];
    if (w.coins) v += w.coins * cv;
    if (w.oppLose) v += Math.min(w.oppLose, o.coins) * cv * 0.8;
    if (w.shields) v += milValue(g, s, w.shields);
    if (w.replay || hasTok(P, 't-teologia')) v += 2.5;
    if (w.choice) v += g.age === 3 ? 1 : 3;
    if (w.destroy) { var best = 0; cardsOf(o, w.destroy).forEach(function () { best = Math.max(best, 2); }); v += best; }
    if (w.library) v += 3.5;
    if (w.mausoleum) { var bm = 0; g.discard.forEach(function (id) { bm = Math.max(bm, cardGain(g, s, id)); }); v += bm; }
    return v;
  }
  /* le mosse possibili, con il valore stimato per s; known: carte visibili (i bot non guardano le carte coperte) */
  function options(g, s) {
    var P = g.pl[s], out = [], cv = coinV(g), acc = accessibleList(g), canW = wondersBuilt(g) < 7;
    acc.forEach(function (slot) {
      var id = g.struct[slot].c, cost = costFor(g, s, id, false);
      if (cost.total <= P.coins) out.push({ m: { t: 'build', slot: slot }, v: cardGain(g, s, id) - cost.total * cv, id: id });
      out.push({ m: { t: 'discard', slot: slot }, v: discardValue(g, s) * cv - 0.6, id: id });
      if (canW) P.wonders.forEach(function (w) {
        if (w.built || w.lost) return;
        var wc = costFor(g, s, w.id, true);
        if (wc.total <= P.coins) out.push({ m: { t: 'wonder', slot: slot, w: w.id }, v: wonderGain(g, s, w.id) - wc.total * cv + 0.4, id: id });
      });
    });
    return out;
  }
  /* quanto varrebbe per l'avversario la carta: se la prendo io, a lui non resta */
  function denial(g, s, id) {
    var o = 1 - s, c = CARD[id], cost = costFor(g, o, id, false), gv = cardGain(g, o, id);
    if (gv >= 900) return 900; /* gli darebbe la vittoria */
    if (cost.total > g.pl[o].coins) gv *= 0.35;
    return Math.max(0, gv - cost.total * coinV(g) * 0.6) * (c.col === 'green' || c.col === 'red' ? 1.1 : 0.8);
  }
  /* valutazione di una posizione per s (differenza con l'avversario): punti già sicuri, produzione, scienza, minacce */
  var TOKPASS = { 't-architettura': 2.5, 't-economia': 2, 't-muratura': 2, 't-strategia': 2.5, 't-teologia': 2, 't-urbanistica': 1 };
  function side(g, s) {
    var P = g.pl[s], sc = scoreOf(g, s), cv = coinV(g), v = sc.total - sc.coins + P.coins * cv;
    var left = g.phase === 'play' ? structLeft(g) / 20 : 0;
    var ageW = g.age <= 1 ? 1 : g.age === 2 ? 0.8 : 0.25 * left, W = [2.6, 1.6, 0.8];
    RES.forEach(function (r) {
      var n = prodBG(P, r), man = r === 'vetro' || r === 'papiro';
      for (var k = 0; k < Math.min(n, 3); k++) v += W[k] * ageW * (man ? 1.15 : 1);
      if (g.age < 3) v += n * 0.35;
      if (fixed1(P, r)) v += 0.8 * ageW;
    });
    v += choices(P).length * 2.2 * ageW;
    var sc2 = sciCount(P); v += sc2 * 1.0 + (sc2 >= 4 ? (sc2 - 3) * 2 : 0);
    var d = dist(g, s); if (d >= 6) v += (d - 5) * 2;
    if (g.age < 3) { var ch = chains(P), built = {}; P.cards.forEach(function (id) { if (CARD[id].chainFrom) built[CARD[id].chainFrom] = 1; }); Object.keys(ch).forEach(function (k) { if (!built[k]) v += 0.6; }); }
    if (wondersBuilt(g) < 7) v += P.wonders.filter(function (w) { return !w.built && !w.lost; }).length * 1.5 * (g.age === 3 ? left + 0.2 : 1);
    P.tokens.forEach(function (t) { v += TOKPASS[t] || 0; });
    return v;
  }
  function evalState(g, s) {
    if (g.win) { if (g.win.p === s) return 1000; if (g.win.p === 1 - s) return -1000; if (g.final) return 0; }
    return side(g, s) - side(g, 1 - s);
  }
  /* risponde da solo alle domande di chi ha mosso (per le simulazioni) */
  function settle(h, who) { var k = 0; while (h.pending && h.pending.seat === who && h.pending.type !== 'start' && k++ < 6) { if (act(h, who, { t: 'answer', v: answerFor(h, who, h.pending, 'normal') })) break; } }
  function greedy(g, s) {
    var opts = options(g, s);
    opts.forEach(function (o) { if (g.struct[o.m.slot].known !== false) o.v += denial(g, s, o.id) * 0.45; });
    return opts.sort(function (a, b) { return b.v - a.v; });
  }
  /* livello difficile: provo le mosse migliori e per ognuna la risposta migliore dell'avversario */
  function hardMove(g, s) {
    g.struct.forEach(function (sl) { sl.known = sl.up; });
    var cands = greedy(g, s).slice(0, 10), best = null, bv = -1e9, o = 1 - s;
    cands.forEach(function (c) {
      var h = clone(g); h.events = [];
      if (act(h, s, c.m)) return;
      settle(h, s);
      var v;
      if (h.win || h.phase === 'gameOver') v = evalState(h, s);
      else if (h.phase === 'play' && !h.pending && h.cur === s) v = evalState(h, s) + 1.2;
      else if (h.phase === 'play' && !h.pending && h.cur === o) {
        var base = evalState(h, s), worst = 1e9, unknown = false;
        h.struct.forEach(function (sl, k) { if (!sl.gone && sl.up && !sl.known && accessible(h, k)) unknown = true; });
        var resp = options(h, o).filter(function (r) { return h.struct[r.m.slot].known; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 7);
        resp.forEach(function (r) {
          var h2 = clone(h);
          if (act(h2, o, r.m)) return;
          settle(h2, o);
          var e = evalState(h2, s);
          if (!h2.win && h2.phase === 'play' && !h2.pending && h2.cur === o) e -= 1.2;
          if (e < worst) worst = e;
        });
        if (unknown) worst = Math.min(worst, base - 2);
        v = worst === 1e9 ? base : worst;
      } else v = evalState(h, s);
      v += rnd(g) * 0.05;
      if (v > bv) { bv = v; best = c; }
    });
    g.struct.forEach(function (sl) { delete sl.known; });
    return best ? best.m : null;
  }
  function draftValue(g, s, wid) { var base = { 'w-via': 8.5, 'w-ippodromo': 5.5, 'w-gigante': 6, 'w-archivio': 7, 'w-faro': 6.5, 'w-terrazze': 7.5, 'w-cripta': 6, 'w-porto': 7.5, 'w-ziggurat': 8, 'w-guardiano': 8, 'w-trono': 6.5, 'w-santuario': 8 }; return base[wid] || 6; }
  function answerFor(g, s, pd, level) {
    var R = function () { return rnd(g); };
    if (pd.type === 'progress' || pd.type === 'library') {
      var list = pd.type === 'progress' ? g.board : pd.opts, bt = list[0], bv = -1e9;
      list.forEach(function (t) { var v = tokenValue(g, s, t) + (level === 'easy' ? R() * 6 : R() * 0.5); if (v > bv) { bv = v; bt = t; } });
      return bt;
    }
    if (pd.type === 'destroy') {
      var opts = cardsOf(g.pl[1 - s], pd.col), bc = opts[0], bcv = -1;
      opts.forEach(function (id) { var c = CARD[id], v = 0; RES.forEach(function (r) { v += (c.prod && c.prod[r] || 0) * (prodBG(g.pl[s], r) === 0 ? 1.5 : 1); }); v += R() * 0.3; if (v > bcv) { bcv = v; bc = id; } });
      return bc;
    }
    if (pd.type === 'mausoleum') {
      var bd = g.discard[0], bdv = -1e9;
      g.discard.forEach(function (id) { var v = cardGain(g, s, id) + R() * 0.3; if (v > bdv) { bdv = v; bd = id; } });
      return bd;
    }
    if (pd.type === 'start') return level === 'easy' && R() < 0.3 ? 1 - s : s;
    return null;
  }
  function botMove(g, s, level) {
    level = level || 'normal';
    var pd = g.pending;
    if (pd && pd.seat === s) return { t: 'answer', v: answerFor(g, s, pd, level) };
    if (g.phase === 'draft') {
      var off = g.draft.offer, bw = off[0], bv = -1e9;
      off.forEach(function (w) { var v = draftValue(g, s, w) + (level === 'easy' ? rnd(g) * 8 : rnd(g) * 1.5); if (v > bv) { bv = v; bw = w; } });
      return { t: 'draft', w: bw };
    }
    if (g.phase !== 'play' || g.cur !== s) return null;
    if (level === 'hard') { var hm = hardMove(g, s); if (hm) return hm; }
    var opts = options(g, s);
    if (!opts.length) return null;
    /* le carte visibili: i bot non sbirciano quelle coperte */
    g.struct.forEach(function (sl) { sl.known = sl.up; });
    opts.forEach(function (o) {
      var dn = denial(g, s, o.id);
      if (level === 'easy') o.v += rnd(g) * 3;
      else o.v += dn * 0.45 + rnd(g) * 0.4;
    });
    g.struct.forEach(function (sl) { delete sl.known; });
    opts.sort(function (a, b) { return b.v - a.v; });
    if (level === 'easy') return opts[Math.floor(rnd(g) * Math.min(4, opts.length))].m;
    return opts[0].m;
  }

  var API = { D: D, CARD: CARD, WON: WON, TOK: TOK, LEVELS: LEVELS,
    newGame: newGame, act: act, botMove: botMove, waitingFor: waitingFor, accessible: accessible, accessibleList: accessibleList, coveredBy: coveredBy,
    costFor: costFor, discardValue: discardValue, wondersBuilt: wondersBuilt, scoreOf: scoreOf, winners: winners, sciSymbols: sciSymbols, sciCount: sciCount,
    prodBG: prodBG, choices: choices, fixed1: fixed1, chains: chains, price: price, dist: dist, countCol: countCol, cardsOf: cardsOf, shieldsOf: shieldsOf,
    structLeft: structLeft, cardGain: cardGain, tokenValue: tokenValue };
  root.Duello = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof self !== 'undefined' ? self : this);
