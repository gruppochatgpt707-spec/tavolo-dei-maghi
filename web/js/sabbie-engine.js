/* Sabbie dell'Impero: il motore delle regole. Lo stato è un oggetto semplice (si salva in JSON) con il suo generatore
   di numeri casuali; act() applica una mossa e restituisce un testo d'errore oppure null. Le decisioni a metà effetto
   (scegli una fazione, quante truppe, ...) diventano una domanda in g.pending, a cui si risponde con {t:'answer', v}. */
(function (root) {
  'use strict';
  var D = root.SabbieData || (typeof require === 'function' ? require('./sabbie-data.js') : null);
  var FACTIONS = D.FACTIONS, RES = ['spezia', 'oro', 'acqua'];
  var SP = {}, CARD = {}, INTR = {}, CONF = {}, LEAD = {}, CONTR = {}, POSTOF = {};
  D.SPACES.forEach(function (s) { SP[s.id] = s; });
  D.STARTER.concat(D.RESERVE, D.IMPERIUM).forEach(function (c) { CARD[c.id] = c; });
  D.INTRIGUE.forEach(function (c) { INTR[c.id] = c; });
  D.CONFLICTS.forEach(function (c) { CONF[c.id] = c; });
  D.LEADERS.forEach(function (l) { LEAD[l.id] = l; });
  D.CONTRACTS.forEach(function (c) { CONTR[c.id] = c; });
  D.POSTS.forEach(function (p) { p.spaces.forEach(function (s) { (POSTOF[s] = POSTOF[s] || []).push(p.id); }); });
  var LEVELS = ['easy', 'normal', 'hard'];

  function rnd(g) { g.rs = (g.rs * 16807) % 2147483647; return (g.rs - 1) / 2147483646; }
  function shuffle(g, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(g) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  /* ---------- Preparazione ---------- */
  function newGame(n, opts, seed) {
    opts = opts || {};
    var g = { v: 1, n: n, opts: { contracts: !!opts.contracts }, rs: (seed || Math.floor(Math.random() * 2147483646)) % 2147483646 + 1, cards: [], evSeq: 0, events: [] };
    function mk(id) { g.cards.push(id); return g.cards.length - 1; }
    /* mazzo dell'Impero e fila di 5 */
    g.deck = []; D.IMPERIUM.forEach(function (c) { for (var k = 0; k < c.n; k++) g.deck.push(mk(c.id)); });
    shuffle(g, g.deck); g.row = g.deck.splice(0, 5);
    g.reserve = { 'r-strada': 8, 'r-spezia': 10 };
    g.intrDeck = []; D.INTRIGUE.forEach(function (c) { for (var k = 0; k < c.n; k++) g.intrDeck.push(c.id); });
    shuffle(g, g.intrDeck); g.intrDisc = [];
    /* conflitti: 1 di livello I, 5 di livello II, 4 di livello III */
    var lv = function (l) { return shuffle(g, D.CONFLICTS.filter(function (c) { return c.lv === l; }).map(function (c) { return c.id; })); };
    g.conflictDeck = lv(1).slice(0, 1).concat(lv(2).slice(0, 5), lv(3).slice(0, 4));
    g.conflict = null;
    g.occ = {}; D.SPACES.forEach(function (s) { g.occ[s.id] = []; });
    g.posts = {}; D.POSTS.forEach(function (p) { g.posts[p.id] = -1; });
    g.maker = { profondo: 0, orientale: 0, bacino: 0 };
    g.wall = true; g.control = { capitale: -1, raffineria: -1, bacino: -1 };
    g.alliance = { emp: -1, gil: -1, sor: -1, des: -1 };
    g.swordTaken = false;
    g.cDeck = []; g.cOffer = [];
    if (g.opts.contracts) { g.cDeck = shuffle(g, D.CONTRACTS.map(function (c) { return c.id; })); g.cOffer = g.cDeck.splice(0, 2); }
    /* leader: scelti o a caso, tutti diversi */
    var pool = shuffle(g, D.LEADERS.map(function (l) { return l.id; })), chosen = (opts.leaders || []).slice();
    chosen.forEach(function (l) { var k = pool.indexOf(l); if (k >= 0) pool.splice(k, 1); });
    /* obiettivi: uno a testa, compreso quello che decide chi inizia */
    var objs = D.OBJECTIVES.map(function (o) { return o.id; }), firstObj = objs.shift();
    objs = [firstObj].concat(shuffle(g, objs).slice(0, n - 1)); shuffle(g, objs);
    g.pl = [];
    for (var i = 0; i < n; i++) {
      var lid = chosen[i] && LEAD[chosen[i]] ? chosen[i] : pool.shift();
      var p = { leader: lid, deck: [], hand: [], discard: [], played: [], revealed: [], spezia: 0, oro: 0, acqua: 1, supply: 9, garrison: 3, troops: 0, worms: 0,
        agents: 2, out: 0, spies: 3, hooks: false, council: false, sword: false, inf: { emp: 0, gil: 0, sor: 0, des: 0 }, vp: n === 4 ? 1 : 0,
        done: false, pers: 0, swords: 0, intr: [], won: [], flipped: [], obj: objs[i], objFlipped: false, contracts: [], contractsDone: 0, assembly: false,
        st: { bought: 0, conflicts: 0 } };
      D.STARTER.forEach(function (c) { for (var k = 0; k < c.n; k++) p.deck.push(mk(c.id)); });
      shuffle(g, p.deck);
      var L = LEAD[lid], s0 = L.start || {};
      if (s0.inf) Object.keys(s0.inf).forEach(function (f) { p.inf[f] += s0.inf[f]; });
      if (s0.hooks) p.hooks = true;
      RES.forEach(function (r) { if (s0[r]) p[r] += s0[r]; });
      g.pl.push(p);
    }
    g.first = objs.indexOf(firstObj);
    /* la Madre della Sorellanza parte con una spia sul tavolo */
    g.pl.forEach(function (p, i) { if (LEAD[p.leader].start && LEAD[p.leader].start.spyStart) { var post = g.posts['p-sor'] < 0 ? 'p-sor' : D.POSTS.filter(function (q) { return g.posts[q.id] < 0; })[0].id; g.posts[post] = i; p.spies--; } });
    g.round = 0; g.queue = []; g.pending = null; g.phase = 'turns'; g.combat = null; g.lastCombat = null; g.rank = null;
    startRound(g);
    return g;
  }

  function pushEvent(g, e) { e.id = ++g.evSeq; e.round = g.round; g.events.push(e); if (g.events.length > 40) g.events.shift(); }
  function draw(g, seat, n) {
    var p = g.pl[seat], got = 0;
    for (var i = 0; i < n; i++) {
      if (!p.deck.length) { if (!p.discard.length) break; p.deck = shuffle(g, p.discard); p.discard = []; }
      var c = p.deck.shift();
      if (p.done) { p.revealed.push(c); revealCard(g, seat, c, true); } else p.hand.push(c);
      got++;
    }
    return got;
  }
  function drawIntr(g, seat, n) {
    for (var i = 0; i < n; i++) {
      if (!g.intrDeck.length) { if (!g.intrDisc.length) return; g.intrDeck = shuffle(g, g.intrDisc); g.intrDisc = []; }
      g.pl[seat].intr.push(g.intrDeck.shift());
    }
  }

  function startRound(g) {
    g.round++;
    g.conflict = g.conflictDeck.shift();
    var cf = CONF[g.conflict];
    g.pl.forEach(function (p, i) {
      p.done = false; p.played = []; p.revealed = []; p.pers = 0; p.swords = 0; p.assembly = false; p.out = 0;
      /* chi controlla il luogo del conflitto può schierare subito una truppa dalla riserva */
      if (cf.loc && g.control[cf.loc] === i && p.supply > 0) { p.supply--; p.troops++; }
      draw(g, i, 5);
    });
    pushEvent(g, { kind: 'round', conflict: g.conflict });
    g.phase = 'turns'; g.turn = g.first; g.combat = null;
  }

  /* ---------- Domande facili sullo stato ---------- */
  function shielded(g) { var cf = CONF[g.conflict]; return !!(cf && g.wall && cf.loc && D.SHIELDED.indexOf(cf.loc) >= 0); }
  function costOf(g, space, opt) {
    var s = SP[space];
    if (s.cost === 'maestro') return { oro: g.swordTaken ? 6 : 8 };
    if (s.costOpt) return s.costOpt[opt || 0];
    return s.cost || {};
  }
  function canPay(p, cost) { return RES.every(function (r) { return (p[r] || 0) >= (cost[r] || 0); }); }
  function pay(p, cost) { RES.forEach(function (r) { p[r] -= cost[r] || 0; }); }
  function mySpiesOn(g, seat, space) { return (POSTOF[space] || []).filter(function (pid) { return g.posts[pid] === seat; }); }
  function spiesOnBoard(g, seat) { return D.POSTS.filter(function (q) { return g.posts[q.id] === seat; }).length; }
  function inPlayFac(g, seat, fac, exceptUid) {
    var p = g.pl[seat];
    return p.played.concat(p.revealed).some(function (u) { return u !== exceptUid && CARD[g.cards[u]].fac === fac; });
  }
  function alliances(g, seat) { return FACTIONS.filter(function (f) { return g.alliance[f] === seat; }).length; }
  function cond(g, seat, c) {
    var p = g.pl[seat];
    if (c.alliance) return g.alliance[c.alliance] === seat;
    if (c.inf) return p.inf[c.inf[0]] >= c.inf[1];
    if (c.spies) return spiesOnBoard(g, seat) >= c.spies;
    if (c.hooks) return p.hooks;
    if (c.worm) return p.worms > 0;
    if (c.alliances) return alliances(g, seat) >= c.alliances;
    if (c.res) return p[c.res[0]] >= c.res[1];
    return false;
  }
  /* Spazi raggiungibili da una carta: icona giusta, oppure icona spia e una tua spia che guarda lo spazio */
  function spaceOpen(g, seat, space, card) {
    var s = SP[space], p = g.pl[seat], icons = card ? CARD[card].icons : [];
    var viaIcon = icons.indexOf(s.icon) >= 0, viaSpy = icons.indexOf('spy') >= 0 && mySpiesOn(g, seat, space).length > 0;
    if (!viaIcon && !viaSpy) return null;
    if (s.req && s.req.inf && p.inf[s.req.inf[0]] < s.req.inf[1]) return null;
    if (space === 'maestro' && p.sword) return null;
    var affordable = s.costOpt ? s.costOpt.some(function (c) { return canPay(p, c); }) : canPay(p, costOf(g, space));
    if (!affordable) return null;
    var occ = g.occ[space];
    if (occ.indexOf(seat) >= 0) return null;
    if (occ.length) {
      /* occupato: serve una spia per infiltrarsi */
      var sp = mySpiesOn(g, seat, space);
      if (!sp.length) return null;
      return { infiltrate: sp[0] };
    }
    return {};
  }
  function legalAgent(g, seat) {
    var p = g.pl[seat], out = [];
    if (g.phase !== 'turns' || g.turn !== seat || p.done || p.out >= p.agents || g.pending || g.queue.length) return out;
    p.hand.forEach(function (u) {
      var cid = g.cards[u], icons = CARD[cid].icons;
      if (!icons.length) return;
      var spaces = [];
      D.SPACES.forEach(function (s) { var o = spaceOpen(g, seat, s.id, cid); if (o) spaces.push([s.id, o.infiltrate || null]); });
      if (spaces.length) out.push([u, spaces]);
    });
    return out;
  }

  /* ---------- Influenza, alleanze, punti ---------- */
  function setInf(g, seat, f, delta) {
    var p = g.pl[seat], old = p.inf[f], nw = Math.max(0, Math.min(6, old + delta));
    if (nw === old) return;
    p.inf[f] = nw;
    if (old < 2 && nw >= 2) { p.vp++; if (f === 'gil' && LEAD[p.leader].passive === 'guild') p.oro += 2; }
    if (old >= 2 && nw < 2) p.vp--;
    if (old < 4 && nw >= 4) g.queue.unshift({ seat: seat, e: ['seq', clone(D.FAC[f].bonus4)], ctx: {} });
    pushEvent(g, { kind: 'inf', by: seat, f: f, d: nw - old });
    updateAlliance(g, f);
  }
  function updateAlliance(g, f) {
    var h = g.alliance[f], best = -1, bestV = 3;
    for (var k = 0; k < g.n; k++) { var i = (g.first + k) % g.n, v = g.pl[i].inf[f]; if (v > bestV) { bestV = v; best = i; } }
    if (h >= 0) {
      var hv = g.pl[h].inf[f];
      if (hv < 4) { g.pl[h].vp--; g.alliance[f] = -1; h = -1; }
      else if (best >= 0 && best !== h && bestV > hv) { g.pl[h].vp--; g.alliance[f] = -1; h = -1; }
      else return;
    }
    if (h < 0 && best >= 0) { g.alliance[f] = best; g.pl[best].vp++; pushEvent(g, { kind: 'alliance', by: best, f: f }); }
  }

  /* ---------- Coda degli effetti ---------- */
  function q(g, seat, e, ctx, front) { var it = { seat: seat, e: e, ctx: ctx || {} }; if (front) g.queue.unshift(it); else g.queue.push(it); }
  function qList(g, seat, list, ctx, front) {
    var items = (list || []).map(function (e) { return { seat: seat, e: e, ctx: ctx || {} }; });
    if (front) g.queue = items.concat(g.queue); else g.queue = g.queue.concat(items);
  }
  function ask(g, seat, type, data) { g.pending = Object.assign({ seat: seat, type: type }, data || {}); return false; }

  /* Esegue la coda finché finisce o serve una decisione. */
  function run(g) {
    var guard = 0;
    while (!g.pending && g.queue.length && g.phase !== 'gameOver' && guard++ < 2000) exec(g, g.queue.shift());
  }
  function exec(g, it) {
    var seat = it.seat, e = it.e, ctx = it.ctx, p = g.pl[seat], a = e[1];
    switch (e[0]) {
      case 'seq': qList(g, seat, a, ctx, true); return;
      case 'gain': RES.forEach(function (r) { if (a[r]) p[r] += a[r]; }); return;
      case 'recruit': { var got = Math.min(a, p.supply); p.supply -= got; p.garrison += got; ctx.recruited = (ctx.recruited || 0) + got; return; }
      case 'draw': draw(g, seat, a); return;
      case 'intrigue': drawIntr(g, seat, a); return;
      case 'vp': p.vp += a; pushEvent(g, { kind: 'vp', by: seat, n: a }); return;
      case 'pers': p.pers += a; return;
      case 'sword': p.swords += a; return;
      case 'hooks': p.hooks = true; return;
      case 'inf':
        if (a === 'any') { ask(g, seat, 'faction', { n: e[2], ctx: ctx }); return; }
        setInf(g, seat, a, e[2]); return;
      case 'worm':
        if (p.hooks && !shielded(g)) { p.worms += a; pushEvent(g, { kind: 'worm', by: seat, n: a }); }
        return;
      case 'wall': if (g.wall) ask(g, seat, 'yesno', { what: 'wall', ctx: ctx }); return;
      case 'spy': {
        if (!D.POSTS.some(function (q2) { return g.posts[q2.id] < 0; })) return;
        if (p.spies <= 0) { var mine = D.POSTS.filter(function (q2) { return g.posts[q2.id] === seat; }).map(function (q2) { return q2.id; }); if (!mine.length) return; ask(g, seat, 'post', { recallFirst: true, posts: mine, ctx: ctx }); return; }
        ask(g, seat, 'post', { posts: D.POSTS.filter(function (q2) { return g.posts[q2.id] < 0; }).map(function (q2) { return q2.id; }), ctx: ctx }); return;
      }
      case 'trash': { var cands = trashable(g, seat); if (cands.length) ask(g, seat, 'trash', { cands: cands, ctx: ctx }); return; }
      case 'trashSelf': { var w = p.played.indexOf(ctx.src); if (w >= 0) { p.played.splice(w, 1); pushEvent(g, { kind: 'trash', by: seat, card: g.cards[ctx.src] }); } return; }
      case 'steal':
        g.pl.forEach(function (o, i) { if (i !== seat && o.intr.length >= 4) { var x = Math.floor(rnd(g) * o.intr.length); p.intr.push(o.intr.splice(x, 1)[0]); } });
        return;
      case 'pay': if (canPay(p, a)) ask(g, seat, 'pay', { cost: a, effs: e[2], ctx: ctx }); return;
      case 'choice': ask(g, seat, 'choice', { opts: e.slice(1), ctx: ctx }); return;
      case 'if': if (cond(g, seat, a)) qList(g, seat, e[2], ctx, true); else if (e[3]) qList(g, seat, e[3], ctx, true); return;
      case 'bond': if (inPlayFac(g, seat, 'des', ctx.src)) qList(g, seat, a, ctx, true); return;
      case 'deploy': if (p.garrison > 0) ask(g, seat, 'deploy', { max: Math.min(a, p.garrison), ctx: ctx }); return;
      case 'retreat': if (p.troops > 0) ask(g, seat, 'retreat', { max: Math.min(a, p.troops), ctx: ctx }); return;
      case 'killOpp': { var opp = []; g.pl.forEach(function (o, i) { if (i !== seat && o.troops > 0) opp.push(i); }); if (opp.length) ask(g, seat, 'opp', { opts: opp, ctx: ctx }); return; }
      case 'recallAgent': {
        var spaces = D.SPACES.filter(function (s) { return g.occ[s.id].indexOf(seat) >= 0 && s.id !== ctx.space; }).map(function (s) { return s.id; });
        if (spaces.length) ask(g, seat, 'recall', { spaces: spaces, ctx: ctx }); return;
      }
      case 'recallSpy': { var mine2 = D.POSTS.filter(function (q2) { return g.posts[q2.id] === seat; }).map(function (q2) { return q2.id; }); if (mine2.length) ask(g, seat, 'recallSpy', { posts: mine2, effs: a, ctx: ctx }); return; }
      case 'contract':
        if (g.opts.contracts && g.cOffer.length) { ask(g, seat, 'contract', { opts: g.cOffer.slice(), ctx: ctx }); return; }
        p.oro += 2; return;
      case 'signet': qList(g, seat, LEAD[p.leader].signet, ctx, true); return;
      case 'council':
        if (!p.council) { p.council = true; pushEvent(g, { kind: 'council', by: seat }); }
        else { p.spezia += 2; drawIntr(g, seat, 1); q(g, seat, ['recruit', 3], ctx, true); }
        return;
      case 'swapIntrigue': if (p.intr.length) ask(g, seat, 'swap', { ctx: ctx }); return;
      case 'thirdAgent': p.sword = true; p.agents = 3; g.swordTaken = true; pushEvent(g, { kind: 'sword', by: seat }); return;
      case 'assembly': p.assembly = true; return;
      case 'bonusSpice': { var b = g.maker[ctx.space] || 0; if (b) { p.spezia += b; g.maker[ctx.space] = 0; } return; }
      case 'harvest':
        if (p.hooks && !shielded(g)) { ask(g, seat, 'choice', { opts: [[['_spice', a]], [['worm', e[2]]]], ctx: ctx, what: 'harvest' }); return; }
        q(g, seat, ['_spice', a], ctx, true); return;
      case '_spice': p.spezia += a + (LEAD[p.leader].passive === 'harvest' ? 1 : 0); completeContracts(g, seat, 'harvest'); return;
      case 'refuge': {
        var opts = []; if (!p.hooks) opts.push([['hooks'], ['recruit', 1], ['gain', { acqua: 1 }]]);
        opts.push([['gain', { acqua: 1 }], ['wall']]);
        if (opts.length === 1) { qList(g, seat, opts[0], ctx, true); return; }
        ask(g, seat, 'choice', { opts: opts, ctx: ctx, what: 'refuge' }); return;
      }
      /* passi interni del turno di agente */
      case '_intel': { var ps = mySpiesOn(g, seat, ctx.space).filter(function (x) { return x !== ctx.infiltrate; }); if (ps.length) { recallSpy(g, ps[0]); draw(g, seat, 1); if (LEAD[p.leader].passive === 'spyDraw') drawIntr(g, seat, 1); pushEvent(g, { kind: 'intel', by: seat }); } return; }
      case '_cost': {
        var s = SP[ctx.space];
        if (s.costOpt) {
          var ok = s.costOpt.map(function (c, i) { return canPay(p, c) ? i : -1; }).filter(function (i) { return i >= 0; });
          if (ok.length > 1) { ask(g, seat, 'costOpt', { opts: ok, ctx: ctx }); return; }
          ctx.paidOpt = ok[0]; pay(p, s.costOpt[ok[0]]); if (ok[0] > 0) qList(g, seat, s.paidEff, ctx, true); return;
        }
        pay(p, costOf(g, ctx.space)); return;
      }
      case '_fac': setInf(g, seat, a, 1); return;
      case '_control': { var cs = SP[ctx.space], ow = g.control[ctx.space]; if (cs.control && ow >= 0) g.pl[ow][cs.control] += 1; return; }
      case '_contracts': completeContracts(g, seat, 'space:' + ctx.space); return;
      case '_deploy': {
        var max = Math.min(p.garrison, (ctx.recruited || 0) + 2 + (LEAD[p.leader].passive === 'deploy' ? 1 : 0));
        if (max > 0) ask(g, seat, 'deploy', { max: max, ctx: ctx, agent: true }); return;
      }
      case '_buy': ask(g, seat, 'buy', { ctx: ctx }); return;
      case '_endAgent': nextTurn(g); return;
      case '_endReveal': nextTurn(g); return;
      case '_combatNext': combatNext(g); return;
      case '_rewardsDone': afterCombat(g); return;
    }
  }

  function trashable(g, seat) {
    var p = g.pl[seat], out = [];
    p.hand.forEach(function (u) { out.push(['hand', u]); });
    p.discard.forEach(function (u) { out.push(['discard', u]); });
    p.played.concat(p.revealed).forEach(function (u) { out.push(['play', u]); });
    return out;
  }
  function doTrash(g, seat, u) {
    var p = g.pl[seat];
    ['hand', 'discard', 'played', 'revealed'].forEach(function (k) { var i = p[k].indexOf(u); if (i >= 0) p[k].splice(i, 1); });
    var cid = g.cards[u];
    if (g.reserve[cid] !== undefined) g.reserve[cid]++;
    pushEvent(g, { kind: 'trash', by: seat, card: cid });
  }
  function recallSpy(g, post) { var s = g.posts[post]; if (s >= 0) { g.pl[s].spies++; g.posts[post] = -1; } }
  function completeContracts(g, seat, on) {
    var p = g.pl[seat];
    p.contracts.slice().forEach(function (cid) {
      if (CONTR[cid].on !== on) return;
      p.contracts.splice(p.contracts.indexOf(cid), 1); p.contractsDone++;
      qList(g, seat, CONTR[cid].r, {}, true);
      pushEvent(g, { kind: 'contract', by: seat, c: cid });
    });
  }

  /* ---------- Turni ---------- */
  function playAgent(g, seat, uid, space, intel) {
    var p = g.pl[seat];
    if (g.phase !== 'turns' || g.turn !== seat || p.done || g.pending || g.queue.length) return 'Non è il momento.';
    if (p.out >= p.agents) return 'Questa carta non si può giocare adesso.';
    uid = +uid;
    var hi = p.hand.indexOf(uid);
    if (hi < 0) return 'Questa carta non si può giocare adesso.';
    var cid = g.cards[uid], card = CARD[cid], s = SP[space];
    if (!s) return 'Questo spazio non è disponibile con questa carta.';
    var open = spaceOpen(g, seat, space, cid);
    if (!open) return 'Questo spazio non è disponibile con questa carta.';
    p.hand.splice(hi, 1); p.played.push(uid); p.out++;
    g.occ[space].push(seat);
    var ctx = { space: space, src: uid, recruited: 0 };
    if (open.infiltrate) { ctx.infiltrate = open.infiltrate; recallSpy(g, open.infiltrate); pushEvent(g, { kind: 'infiltrate', by: seat, space: space }); }
    pushEvent(g, { kind: 'agent', by: seat, space: space, card: cid });
    var list = [];
    if (intel) list.push(['_intel']);
    list.push(['_cost']);
    (card.agent || []).forEach(function (e) { list.push(e); });
    (s.eff || []).forEach(function (e) { list.push(e); });
    if (s.fac) list.push(['_fac', s.fac]);
    if (s.control) list.push(['_control']);
    if (g.opts.contracts) list.push(['_contracts']);
    if (s.combat) list.push(['_deploy']);
    list.push(['_endAgent']);
    qList(g, seat, list, ctx);
    run(g);
    return null;
  }
  function revealCard(g, seat, u, front) {
    var card = CARD[g.cards[u]];
    qList(g, seat, card.reveal || [], { src: u, reveal: true }, front);
  }
  function reveal(g, seat) {
    var p = g.pl[seat];
    if (g.phase !== 'turns' || g.turn !== seat || p.done || g.pending || g.queue.length) return 'Non è il momento di rivelare.';
    p.done = true;
    p.revealed = p.hand.slice(); p.hand = [];
    pushEvent(g, { kind: 'reveal', by: seat, cards: p.revealed.map(function (u) { return g.cards[u]; }) });
    p.revealed.forEach(function (u) { revealCard(g, seat, u); });
    var extra = (p.council ? 2 : 0) + (p.assembly ? 1 : 0) + (LEAD[p.leader].passive === 'mind' ? 1 : 0);
    if (extra) q(g, seat, ['pers', extra], {});
    q(g, seat, ['_buy'], {});
    run(g);
    return null;
  }
  function buy(g, seat, what) {
    var p = g.pl[seat], pd = g.pending;
    if (!pd || pd.type !== 'buy' || pd.seat !== seat) return 'Non è il momento di acquistare.';
    var cid, uid = null, fromRow = -1;
    if (what === 'r-strada' || what === 'r-spezia') { if (!g.reserve[what]) return 'Esaurite.'; cid = what; }
    else { fromRow = g.row.indexOf(+what); if (fromRow < 0) return 'Questa carta non è nella fila.'; uid = +what; cid = g.cards[uid]; }
    var c = CARD[cid];
    if (c.cost > p.pers) return 'Non hai abbastanza persuasione.';
    p.pers -= c.cost;
    if (uid === null) { g.reserve[cid]--; g.cards.push(cid); uid = g.cards.length - 1; }
    else { g.row.splice(fromRow, 1); if (g.deck.length) g.row.splice(fromRow, 0, g.deck.shift()); }
    p.discard.push(uid); p.st.bought++;
    pushEvent(g, { kind: 'buy', by: seat, card: cid });
    g.pending = null;
    if (LEAD[p.leader].passive === 'buyer' && c.cost >= 5) p.oro += 1;
    if (cid === 'r-spezia') completeContracts(g, seat, 'spice');
    qList(g, seat, c.acquire || [], {});
    q(g, seat, ['_buy'], {});
    run(g);
    return null;
  }
  function endReveal(g, seat) {
    var pd = g.pending;
    if (!pd || pd.type !== 'buy' || pd.seat !== seat) return 'Non è il momento.';
    g.pending = null; g.pl[seat].pers = 0;
    q(g, seat, ['_endReveal'], {});
    run(g);
    return null;
  }
  function nextTurn(g) {
    for (var k = 1; k <= g.n; k++) {
      var i = (g.turn + k) % g.n;
      if (!g.pl[i].done) { g.turn = i; return; }
    }
    startCombat(g);
  }
  function playIntrigue(g, seat, i) {
    var p = g.pl[seat], id = p.intr[i];
    if (!id) return 'Intrigo non trovato.';
    var c = INTR[id], pd = g.pending;
    if (c.t === 'end') return 'Gli intrighi di fine partita si usano da soli alla fine.';
    if (c.t === 'plot') {
      var free = g.phase === 'turns' && g.turn === seat && !g.queue.length && (!pd || (pd.type === 'buy' && pd.seat === seat));
      if (!free) return 'Gli intrighi di trama si giocano nel tuo turno.';
      p.intr.splice(i, 1); g.intrDisc.push(id);
      pushEvent(g, { kind: 'intrigue', by: seat, card: id });
      var reask = pd && pd.type === 'buy';
      g.pending = null;
      qList(g, seat, c.eff, {});
      if (reask) q(g, seat, ['_buy'], {});
      run(g); return null;
    }
    if (!pd || pd.type !== 'combat' || pd.seat !== seat) return 'Gli intrighi di combattimento si giocano durante il combattimento.';
    p.intr.splice(i, 1); g.intrDisc.push(id);
    pushEvent(g, { kind: 'intrigue', by: seat, card: id });
    g.pending = null; g.combat.passes = 0;
    qList(g, seat, c.eff, { combat: true });
    q(g, seat, ['_combatNext'], {});
    run(g); return null;
  }

  /* ---------- Combattimento ---------- */
  function strength(g, i) { var p = g.pl[i]; if (p.troops + p.worms <= 0) return 0; return p.troops * 2 + p.worms * 3 + p.swords; }
  function startCombat(g) {
    g.phase = 'combat'; g.turn = -1;
    var order = [];
    for (var k = 0; k < g.n; k++) { var i = (g.first + k) % g.n; if (g.pl[i].troops + g.pl[i].worms > 0) order.push(i); }
    g.combat = { order: order, idx: -1, passes: 0 };
    pushEvent(g, { kind: 'combat' });
    combatNext(g);
  }
  function hasCombatIntr(p) { return p.intr.some(function (id) { return INTR[id].t === 'combat'; }); }
  function combatNext(g) {
    var c = g.combat, n = c.order.length;
    while (c.passes < n) {
      c.idx = (c.idx + 1) % n;
      var s = c.order[c.idx];
      if (hasCombatIntr(g.pl[s])) { ask(g, s, 'combat', {}); return; }
      c.passes++;
    }
    resolveCombat(g);
  }
  function combatPass(g, seat) {
    var pd = g.pending;
    if (!pd || pd.type !== 'combat' || pd.seat !== seat) return 'Non è il momento.';
    g.pending = null; g.combat.passes++; combatNext(g); run(g); return null;
  }
  function ranking(g) {
    var parts = g.combat.order.map(function (i) { return [i, strength(g, i)]; }).filter(function (x) { return x[1] > 0; });
    var groups = [];
    parts.sort(function (a, b) { return b[1] - a[1]; }).forEach(function (x) { var last = groups[groups.length - 1]; if (last && last.s === x[1]) last.p.push(x[0]); else groups.push({ s: x[1], p: [x[0]] }); });
    var four = g.n >= 4, out = { winner: -1, rewards: [] }; /* rewards: [seat, rank] */
    if (!groups.length) return out;
    var G1 = groups[0], G2 = groups[1], G3 = groups[2];
    if (G1.p.length >= 2) {
      G1.p.forEach(function (s) { out.rewards.push([s, 1]); });
      if (four && G1.p.length === 2 && G2 && G2.p.length === 1) out.rewards.push([G2.p[0], 2]);
      return out;
    }
    out.winner = G1.p[0]; out.rewards.push([G1.p[0], 0]);
    if (!G2) return out;
    if (G2.p.length >= 2) { G2.p.forEach(function (s) { out.rewards.push([s, 2]); }); return out; }
    out.rewards.push([G2.p[0], 1]);
    if (four && G3 && G3.p.length === 1) out.rewards.push([G3.p[0], 2]);
    return out;
  }
  function OBJ(id) { return D.OBJECTIVES.filter(function (o) { return o.id === id; })[0]; }
  function resolveCombat(g) {
    g.pending = null;
    var cf = CONF[g.conflict], rk = ranking(g);
    g.lastCombat = { conflict: g.conflict, winner: rk.winner, rewards: rk.rewards, str: g.pl.map(function (p, i) { return strength(g, i); }) };
    pushEvent(g, { kind: 'combatResult', conflict: g.conflict, winner: rk.winner, rewards: rk.rewards, str: g.lastCombat.str });
    rk.rewards.forEach(function (r) {
      var s = r[0], list = cf.r[r[1]] || [], times = g.pl[s].worms > 0 ? 2 : 1;
      for (var t = 0; t < times; t++) qList(g, s, clone(list), { reward: true });
    });
    if (rk.winner >= 0) {
      var w = g.pl[rk.winner];
      w.won.push(g.conflict); w.st.conflicts++;
      if (cf.loc) g.control[cf.loc] = rk.winner;
      /* coppia di icone di battaglia: un conflitto vinto o l'obiettivo con la stessa icona */
      if (cf.icon) {
        var mate = null;
        if (!w.objFlipped && OBJ(w.obj).icon === cf.icon) mate = 'obj';
        else w.won.slice(0, -1).forEach(function (id) { if (!mate && CONF[id].icon === cf.icon && w.flipped.indexOf(id) < 0) mate = id; });
        if (mate) { if (mate === 'obj') w.objFlipped = true; else w.flipped.push(mate); w.flipped.push(g.conflict); w.vp++; pushEvent(g, { kind: 'pair', by: rk.winner, icon: cf.icon }); }
      }
    }
    q(g, 0, ['_rewardsDone'], {});
    run(g);
  }
  function afterCombat(g) {
    g.pl.forEach(function (p) {
      p.supply += p.troops; p.troops = 0; p.worms = 0; p.swords = 0; p.pers = 0;
      p.discard = p.discard.concat(p.played, p.revealed, p.hand); p.played = []; p.revealed = []; p.hand = [];
    });
    /* creatori: spezia in più dove nessuno è andato */
    Object.keys(g.maker).forEach(function (s) { if (!g.occ[s].length) g.maker[s]++; });
    var top = Math.max.apply(null, g.pl.map(function (p) { return p.vp; }));
    if (top >= 10 || !g.conflictDeck.length) { endGame(g); return; }
    /* richiamo degli agenti */
    D.SPACES.forEach(function (s) { g.occ[s.id] = []; });
    g.first = (g.first + 1) % g.n;
    startRound(g);
  }
  function endGame(g) {
    g.phase = 'end';
    /* intrighi di fine partita: si usano da soli */
    g.pl.forEach(function (p, i) {
      p.intr.slice().forEach(function (id) { if (INTR[id].t === 'end') { p.intr.splice(p.intr.indexOf(id), 1); qList(g, i, INTR[id].eff, { end: true }); pushEvent(g, { kind: 'intrigue', by: i, card: id }); } });
    });
    var guard = 0;
    while (g.queue.length && guard++ < 200) { var it = g.queue.shift(); if (it.e[0] === 'if' || it.e[0] === 'vp' || it.e[0] === 'gain' || it.e[0] === 'seq') exec(g, it); }
    g.pending = null; g.queue = [];
    g.phase = 'gameOver'; g.turn = -1;
    g.rank = rankFinal(g);
    pushEvent(g, { kind: 'gameOver' });
  }
  function tieKey(p) { return [p.vp, p.spezia, p.oro, p.acqua, p.garrison]; }
  function cmpKey(a, b) { for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return b[i] - a[i]; return 0; }
  function rankFinal(g) { return g.pl.map(function (p, i) { return i; }).sort(function (a, b) { return cmpKey(tieKey(g.pl[a]), tieKey(g.pl[b])) || a - b; }); }
  function winners(g) {
    if (g.phase !== 'gameOver') return [];
    var rk = g.rank || rankFinal(g), top = tieKey(g.pl[rk[0]]);
    return rk.filter(function (i) { return cmpKey(tieKey(g.pl[i]), top) === 0; });
  }

  /* ---------- Risposte alle domande ---------- */
  function answer(g, seat, ans) {
    var pd = g.pending, p = g.pl[seat];
    if (!pd || pd.seat !== seat || pd.type === 'buy' || pd.type === 'combat') return 'Nessuna domanda per te.';
    var ctx = pd.ctx || {};
    switch (pd.type) {
      case 'faction':
        if (FACTIONS.indexOf(ans) < 0) return 'Scegli una fazione.';
        g.pending = null; setInf(g, seat, ans, pd.n || 1); break;
      case 'yesno':
        g.pending = null; if (ans === true) { g.wall = false; pushEvent(g, { kind: 'wall', by: seat }); } break;
      case 'post':
        if (pd.posts.indexOf(ans) < 0) return 'Scegli un posto.';
        g.pending = null;
        if (pd.recallFirst) { recallSpy(g, ans); q(g, seat, ['spy'], ctx, true); }
        else { g.posts[ans] = seat; p.spies--; pushEvent(g, { kind: 'spy', by: seat }); }
        break;
      case 'trash':
        if (ans !== null && ans !== undefined && !pd.cands.some(function (c) { return c[1] === +ans; })) return 'Scegli un\'opzione.';
        g.pending = null; if (ans !== null && ans !== undefined) doTrash(g, seat, +ans); break;
      case 'pay':
        g.pending = null; if (ans === true && canPay(p, pd.cost)) { pay(p, pd.cost); qList(g, seat, pd.effs, ctx, true); } break;
      case 'choice':
        if (!(ans >= 0 && ans < pd.opts.length)) return 'Scegli un\'opzione.';
        g.pending = null; qList(g, seat, pd.opts[ans], ctx, true); break;
      case 'costOpt': {
        if (pd.opts.indexOf(+ans) < 0) return 'Scegli come pagare.';
        g.pending = null; var s = SP[ctx.space]; ctx.paidOpt = +ans; pay(p, s.costOpt[+ans]); if (+ans > 0) qList(g, seat, s.paidEff, ctx, true); break;
      }
      case 'deploy': {
        var n = Math.max(0, Math.min(pd.max, +ans || 0));
        g.pending = null; if (n) { p.garrison -= n; p.troops += n; pushEvent(g, { kind: 'deploy', by: seat, n: n }); } break;
      }
      case 'retreat': {
        var r = Math.max(0, Math.min(pd.max, +ans || 0));
        g.pending = null; p.troops -= r; p.garrison += r; break;
      }
      case 'opp':
        if (pd.opts.indexOf(+ans) < 0) return 'Scegli un avversario.';
        g.pending = null; var o = g.pl[+ans]; if (o.troops > 0) { o.troops--; o.supply++; pushEvent(g, { kind: 'kill', by: seat, to: +ans }); } break;
      case 'recall':
        if (pd.spaces.indexOf(ans) < 0) return 'Scegli un agente.';
        g.pending = null; g.occ[ans].splice(g.occ[ans].indexOf(seat), 1); p.out--; break;
      case 'recallSpy':
        if (ans !== null && ans !== undefined && pd.posts.indexOf(ans) < 0) return 'Scegli un posto.';
        g.pending = null; if (ans) { recallSpy(g, ans); qList(g, seat, pd.effs, ctx, true); } break;
      case 'contract':
        if (pd.opts.indexOf(ans) < 0) return 'Scegli un contratto.';
        g.pending = null; g.cOffer.splice(g.cOffer.indexOf(ans), 1); if (g.cDeck.length) g.cOffer.push(g.cDeck.shift());
        pushEvent(g, { kind: 'takeContract', by: seat, c: ans });
        if (CONTR[ans].on === 'now') { p.contractsDone++; qList(g, seat, CONTR[ans].r, {}, true); pushEvent(g, { kind: 'contract', by: seat, c: ans }); }
        else p.contracts.push(ans);
        break;
      case 'swap':
        if (ans !== null && ans !== undefined && !(ans >= 0 && ans < p.intr.length)) return 'Scegli un\'opzione.';
        g.pending = null; if (ans !== null && ans !== undefined) { g.intrDisc.push(p.intr.splice(+ans, 1)[0]); drawIntr(g, seat, 1); } break;
      default: return 'Domanda sconosciuta.';
    }
    run(g);
    return null;
  }

  function act(g, seat, m) {
    if (!m || !m.t) return 'Mossa vuota.';
    if (g.phase === 'gameOver') return 'Non è il momento.';
    switch (m.t) {
      case 'agent': return playAgent(g, seat, m.card, m.space, !!m.intel);
      case 'reveal': return reveal(g, seat);
      case 'buy': return buy(g, seat, m.v);
      case 'endReveal': return endReveal(g, seat);
      case 'intrigue': return playIntrigue(g, seat, +m.i);
      case 'pass': return combatPass(g, seat);
      case 'answer': return answer(g, seat, m.v);
    }
    return 'Mossa sconosciuta.';
  }
  function waitingFor(g) {
    if (g.phase === 'gameOver') return -1;
    if (g.pending) return g.pending.seat;
    if (g.phase === 'turns' && !g.queue.length) return g.turn;
    return -1;
  }

  /* ---------- I bot ---------- */
  /* quanto vale vincere il conflitto di questo round (in punti "moneta") */
  function conflictWorth(g) { var cf = CONF[g.conflict]; return cf ? (cf.lv === 3 ? 1.6 : cf.lv === 2 ? 1.2 : 0.7) : 0; }
  function late(g) { return Math.min(1, (g.round - 1) / 8); }
  function oroW(p) { return p.oro >= 8 ? 0.55 : 0.85; }
  function infVal(g, seat, f, n) {
    var p = g.pl[seat], cur = p.inf[f], to = Math.min(6, cur + n), v = 0, L = late(g);
    if (to === cur) return 0;
    v += (to - cur) * 1.1;
    if (cur < 2 && to >= 2) v += 4 + L * 3;
    if (cur < 4 && to >= 4) { v += val(g, seat, D.FAC[f].bonus4, {}); if (g.alliance[f] < 0) v += 4 + L * 3; }
    var h = g.alliance[f]; if (h >= 0 && h !== seat && to > g.pl[h].inf[f]) v += 6;
    return v;
  }
  function val(g, seat, list, ctx) {
    var p = g.pl[seat], v = 0, L = late(g);
    (list || []).forEach(function (e) {
      var a = e[1];
      switch (e[0]) {
        case 'seq': v += val(g, seat, a, ctx); break;
        case 'gain': v += (a.spezia || 0) * 1.0 + (a.oro || 0) * oroW(p) + (a.acqua || 0) * 1.4; break;
        case 'recruit': v += Math.min(a, p.supply) * (0.6 + 0.6 * conflictWorth(g) * (ctx && ctx.combatSpace ? 1 : 0.4)); break;
        case 'draw': v += a * (p.done ? 0.9 : 1.3); break;
        case 'intrigue': v += a * 1.4; break;
        case 'vp': v += a * (4 + L * 3); break;
        case 'pers': v += a * 0.9; break;
        case 'sword': v += p.troops + p.worms > 0 ? a * 0.8 * conflictWorth(g) : 0; break;
        case 'hooks': v += p.hooks ? 0 : 2.6 * (1 - L * 0.6); break;
        case 'inf': v += a === 'any' ? Math.max.apply(null, FACTIONS.map(function (f) { return infVal(g, seat, f, e[2]); })) : infVal(g, seat, a, e[2]); break;
        case 'worm': v += p.hooks && !shielded(g) ? a * 3.2 * conflictWorth(g) : 0; break;
        case 'wall': v += g.wall && p.hooks ? 0.8 : 0; break;
        case 'spy': v += p.spies > 0 ? 1.4 : 0.5; break;
        case 'trash': v += 1.2 * (1 - L); break;
        case 'trashSelf': v += 0.4; break;
        case 'steal': v += g.pl.filter(function (o, i) { return i !== seat && o.intr.length >= 4; }).length * 1.4; break;
        case 'pay': v += canPay(p, a) ? Math.max(0, val(g, seat, e[2], ctx) - costVal(p, a)) : 0; break;
        case 'choice': v += Math.max.apply(null, e.slice(1).map(function (o) { return val(g, seat, o, ctx); })); break;
        case 'if': v += cond(g, seat, a) ? val(g, seat, e[2], ctx) : val(g, seat, e[3] || [], ctx); break;
        case 'bond': v += inPlayFac(g, seat, 'des', ctx && ctx.src) ? val(g, seat, a, ctx) : 0.3; break;
        case 'deploy': v += Math.min(a, p.garrison) * 1.1 * conflictWorth(g); break;
        case 'retreat': break;
        case 'killOpp': v += g.pl.some(function (o, i) { return i !== seat && o.troops > 0; }) ? 1.6 : 0; break;
        case 'recallAgent': v += 2.5; break;
        case 'recallSpy': v += spiesOnBoard(g, seat) ? val(g, seat, a, ctx) * 0.8 : 0; break;
        case 'contract': v += 2; break;
        case 'signet': v += val(g, seat, LEAD[p.leader].signet, ctx); break;
        case 'council': v += p.council ? 2 + 1.4 + 3 * 0.6 : 11 * (1 - L * 0.8); break;
        case 'swapIntrigue': v += p.intr.length ? 0.4 : 0; break;
        case 'thirdAgent': v += 12 * (1 - L); break;
        case 'assembly': v += 0.9; break;
        case 'bonusSpice': v += (g.maker[ctx && ctx.space] || 0) * 1.0; break;
        case 'harvest': v += Math.max(a * 1.0, p.hooks && !shielded(g) ? e[2] * 3.2 * conflictWorth(g) : 0); break;
        case '_spice': v += a * 1.0; break;
        case 'refuge': v += !p.hooks ? 2.6 + 0.6 + 1.4 : 1.4 + (g.wall ? 0.8 : 0); break;
      }
    });
    return v;
  }
  function costVal(p, c) { return (c.spezia || 0) * 1.0 + (c.oro || 0) * oroW(p) + (c.acqua || 0) * 1.4; }
  function cardVal(g, seat, cid) {
    var c = CARD[cid];
    return val(g, seat, c.agent || [], {}) * 0.8 + val(g, seat, c.reveal || [], {}) * 0.9 + c.icons.length * 0.35;
  }
  /* valore complessivo di una posizione per un giocatore (meno la media degli avversari) */
  function evalState(g, seat) {
    function score(i) {
      var p = g.pl[i], L = late(g), s = p.vp * (6 + L * 4) + p.spezia * 1.0 + p.oro * 0.8 + p.acqua * 1.3 + p.garrison * 0.6 + p.intr.length * 1.2;
      s += p.troops * 1.3 * conflictWorth(g) + p.worms * 3 * conflictWorth(g) + p.swords * 0.5 * conflictWorth(g);
      FACTIONS.forEach(function (f) { s += p.inf[f] * 0.9 + (p.inf[f] === 3 ? 1.2 : 0) + (p.inf[f] === 1 ? 0.6 : 0); });
      s += p.agents === 3 ? 8 * (1 - L) : 0; s += p.council ? 6 * (1 - L) : 0; s += p.hooks ? 1.5 : 0;
      s += spiesOnBoard(g, i) * 0.8 + p.hand.length * 0.6 + p.pers * 0.4;
      return s;
    }
    var mine = score(seat), others = 0;
    for (var i = 0; i < g.n; i++) if (i !== seat) others = Math.max(others, score(i));
    return mine - others * 0.5;
  }
  function answerFor(g, seat, pd, level) {
    var p = g.pl[seat], ctx = pd.ctx || {};
    switch (pd.type) {
      case 'faction': { var bf = FACTIONS[0], bv = -1; FACTIONS.forEach(function (f) { var v = infVal(g, seat, f, pd.n || 1) + rnd(g) * 0.2; if (v > bv) { bv = v; bf = f; } }); return bf; }
      case 'yesno': return !!p.hooks;
      case 'post': {
        var best = pd.posts[0], bvp = -1;
        pd.posts.forEach(function (pid) { var post = D.POSTS.filter(function (x) { return x.id === pid; })[0], v = 0; post.spaces.forEach(function (s) { v += val(g, seat, SP[s].eff, { space: s }) * 0.3 + (g.occ[s].length ? 0.5 : 0); }); v += rnd(g) * 0.3; if (v > bvp) { bvp = v; best = pid; } });
        return best;
      }
      case 'trash': {
        var worst = null, wv = 99;
        pd.cands.forEach(function (c) { var cid = g.cards[c[1]]; if (cid === 's-sigillo') return; var v = cardVal(g, seat, cid) + (c[0] === 'hand' ? 0.8 : 0); if (v < wv) { wv = v; worst = c[1]; } });
        return wv < 2.2 ? worst : null;
      }
      case 'pay': return val(g, seat, pd.effs, ctx) > costVal(p, pd.cost) + 0.2;
      case 'choice': { var bi = 0, bc = -1; pd.opts.forEach(function (o, i) { var v = val(g, seat, o, ctx); if (v > bc) { bc = v; bi = i; } }); return bi; }
      case 'costOpt': { var s = SP[ctx.space]; return pd.opts.indexOf(1) >= 0 && val(g, seat, s.paidEff, ctx) > costVal(p, s.costOpt[1]) + 0.1 ? 1 : pd.opts[0]; }
      case 'deploy': return level === 'easy' && rnd(g) < 0.3 ? Math.floor(pd.max / 2) : (conflictWorth(g) >= 0.7 || level === 'hard' ? pd.max : Math.ceil(pd.max / 2));
      case 'retreat': return 0;
      case 'opp': { var bo = pd.opts[0]; pd.opts.forEach(function (i) { if (g.pl[i].troops > g.pl[bo].troops || (g.pl[i].troops === g.pl[bo].troops && g.pl[i].vp > g.pl[bo].vp)) bo = i; }); return bo; }
      case 'recall': { var br = pd.spaces[0], bvr = -1; pd.spaces.forEach(function (s) { var v = val(g, seat, SP[s].eff, { space: s }); if (v > bvr) { bvr = v; br = s; } }); return br; }
      case 'recallSpy': return val(g, seat, pd.effs, ctx) >= 1.5 ? pd.posts[0] : null;
      case 'contract': { var bc2 = pd.opts[0], bcv = -1; pd.opts.forEach(function (c) { var vv = val(g, seat, CONTR[c].r, {}) + (CONTR[c].on === 'now' ? 1 : 0); if (vv > bcv) { bcv = vv; bc2 = c; } }); return bc2; }
      case 'swap': return null;
    }
    return null;
  }
  function buyMove(g, seat, level) {
    var p = g.pl[seat], L = late(g), opts = [];
    g.row.forEach(function (u) { var c = CARD[g.cards[u]]; if (c.cost <= p.pers) opts.push([String(u), cardVal(g, seat, c.id) * (1 - L * 0.5) + val(g, seat, c.acquire || [], {}) + c.cost * 0.25]); });
    if (g.reserve['r-spezia'] && p.pers >= 9) opts.push(['r-spezia', 4 + L * 3 + 1]);
    if (g.reserve['r-strada'] && p.pers >= 2) opts.push(['r-strada', 1.8 * (1 - L * 0.7)]);
    if (!opts.length) return { t: 'endReveal' };
    opts.sort(function (a, b) { return b[1] - a[1]; });
    var pick = level === 'easy' ? opts[Math.floor(rnd(g) * Math.min(3, opts.length))] : opts[0];
    if (pick[1] < 1.2 && level !== 'easy') return { t: 'endReveal' };
    return { t: 'buy', v: pick[0] };
  }
  function combatMove(g, seat, level) {
    var p = g.pl[seat], mine = strength(g, seat), bestO = 0;
    g.pl.forEach(function (o, i) { if (i !== seat) bestO = Math.max(bestO, strength(g, i)); });
    var idx = -1;
    p.intr.forEach(function (id, i) { if (idx < 0 && INTR[id].t === 'combat') idx = i; });
    if (idx < 0) return { t: 'pass' };
    if (mine <= bestO + (level === 'easy' ? 0 : 1) && (level !== 'easy' || rnd(g) < 0.5)) return { t: 'intrigue', i: idx };
    return { t: 'pass' };
  }
  /* simula una mossa su una copia dello stato, rispondendo alle proprie domande, e valuta il risultato */
  function simulate(g, seat, m) {
    var c = clone(g);
    if (act(c, seat, m)) return -1e9;
    var guard = 0;
    while (c.pending && c.pending.seat === seat && c.pending.type !== 'buy' && c.pending.type !== 'combat' && guard++ < 20) act(c, seat, { t: 'answer', v: answerFor(c, seat, c.pending, 'normal') });
    return evalState(c, seat);
  }
  function agentMove(g, seat, level) {
    var legal = legalAgent(g, seat), p = g.pl[seat], cands = [];
    legal.forEach(function (row) {
      var cid = g.cards[row[0]], card = CARD[cid], keep = val(g, seat, card.reveal || [], {}) * 0.55;
      row[1].forEach(function (sp) {
        var s = SP[sp[0]], ctx = { space: sp[0], src: row[0], combatSpace: !!s.combat };
        var v = val(g, seat, card.agent || [], ctx) + val(g, seat, s.eff, ctx) - keep;
        if (s.paidEff && s.costOpt && canPay(p, s.costOpt[1])) v += Math.max(0, val(g, seat, s.paidEff, ctx) - costVal(p, s.costOpt[1]));
        else v -= costVal(p, costOf(g, sp[0]));
        if (s.fac) v += infVal(g, seat, s.fac, 1);
        if (s.combat) v += Math.min(p.garrison, 2) * 0.9 * conflictWorth(g);
        if (sp[1]) v -= 0.8;
        cands.push({ m: { t: 'agent', card: row[0], space: sp[0], intel: false }, v: v });
      });
    });
    if (!cands.length) return null;
    cands.sort(function (a, b) { return b.v - a.v; });
    if (level === 'easy') return cands[Math.floor(rnd(g) * Math.min(4, cands.length))].m;
    if (level === 'hard') {
      var top = cands.slice(0, 10), best = top[0], bv = -1e9;
      top.forEach(function (c) { var v = simulate(g, seat, c.m) + c.v * 0.3; if (v > bv) { bv = v; best = c; } });
      return best.m;
    }
    return cands[0].m;
  }
  function botMove(g, seat, level) {
    level = level || 'normal';
    var pd = g.pending;
    if (pd && pd.seat === seat) {
      if (pd.type === 'buy') {
        var p = g.pl[seat], plot = -1;
        if (level !== 'easy') p.intr.forEach(function (id, i) { if (plot < 0 && INTR[id].t === 'plot' && val(g, seat, INTR[id].eff, {}) > 1.2) plot = i; });
        if (plot >= 0) return { t: 'intrigue', i: plot };
        return buyMove(g, seat, level);
      }
      if (pd.type === 'combat') return combatMove(g, seat, level);
      return { t: 'answer', v: answerFor(g, seat, pd, level) };
    }
    if (g.phase === 'turns' && g.turn === seat && !g.queue.length) {
      var m = agentMove(g, seat, level);
      return m || { t: 'reveal' };
    }
    return null;
  }

  var API = { D: D, SP: SP, CARD: CARD, INTR: INTR, CONF: CONF, LEAD: LEAD, CONTR: CONTR, POSTOF: POSTOF, LEVELS: LEVELS,
    newGame: newGame, act: act, botMove: botMove, waitingFor: waitingFor, legalAgent: legalAgent, spaceOpen: spaceOpen, strength: strength,
    shielded: shielded, costOf: costOf, canPay: canPay, winners: winners, ranking: ranking, alliances: alliances, spiesOnBoard: spiesOnBoard,
    mySpiesOn: mySpiesOn, val: val, OBJ: OBJ };
  root.Sabbie = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof self !== 'undefined' ? self : this);
