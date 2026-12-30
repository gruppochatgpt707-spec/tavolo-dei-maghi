/* Profilo unico della Ludoteca: nome, immagine e statistiche di tutti i giochi, salvati su questo dispositivo.
   Si può spostare su un altro dispositivo con un codice di 6 cifre (via internet) o con un testo da copiare. */
(function (root) {
  'use strict';
  var KEY = 'tavolo_profile', SKEY = 'tavolo_stats';
  /* Immagini del profilo, raggruppate per gioco come sulle piattaforme di film */
  var GROUPS = [
    { id: 'maghi', name: 'Il Tavolo dei Maghi', list: [
      ['mago-fuoco', 'Maga del fuoco'], ['maga-luce', 'Maga della luce'], ['alchimista', 'Alchimista'], ['giullare', 'Giullare'],
      ['giullara', 'Giullara'], ['regina', 'Regina'], ['re', 'Re'], ['bardo', 'Bardo'], ['cacciatrice', 'Cacciatrice'],
      ['cavaliera', 'Cavaliera'], ['fornaio', 'Fornaio'], ['mercante', 'Mercante'], ['messaggera', 'Messaggera'],
      ['fabbra', 'Fabbra'], ['monella', 'Monella'], ['pescatore', 'Pescatore']] },
    { id: 'feudo', name: 'Il Feudo', list: [
      ['feudo-castellana', 'Castellana'], ['feudo-cavaliere', 'Cavaliere'], ['feudo-contadina', 'Contadina'], ['feudo-monaco', 'Monaco'],
      ['feudo-badessa', 'Badessa'], ['feudo-mastro', 'Mastro costruttore'], ['feudo-pastore', 'Pastore'], ['feudo-mugnaia', 'Mugnaia'],
      ['feudo-viandante', 'Viandante'], ['feudo-locandiere', 'Locandiere'], ['feudo-cartografa', 'Cartografa'], ['feudo-araldo', 'Araldo']] },
    { id: 'sabbie', name: "Sabbie dell'Impero", list: [
      ['sabbie-principessa', 'Principessa'], ['sabbie-capitano', 'Capitano'], ['sabbie-reverenda', 'Reverenda Madre'], ['sabbie-nomade', 'Nomade del deserto'],
      ['sabbie-mercante', 'Mercante della Compagnia'], ['sabbie-navigatore', 'Navigatore'], ['sabbie-consigliere', 'Consigliere'], ['sabbie-contrabbandiera', 'Contrabbandiera'],
      ['sabbie-anziana', 'Anziana delle sabbie'], ['sabbie-guerriera', 'Guerriera'], ['sabbie-imperatore', 'Imperatore'], ['sabbie-legionario', 'Legionario']] },
    { id: 'duello', name: 'Duello dei Prodigi', list: [
      ['duello-architetta', 'Architetta'], ['duello-stratega', 'Stratega'], ['duello-astronoma', 'Astronoma'], ['duello-mercante', 'Mercante di spezie'],
      ['duello-sacerdotessa', 'Sacerdotessa'], ['duello-generale', 'Generale'], ['duello-poetessa', 'Poetessa'], ['duello-re', 'Re guerriero'],
      ['duello-filosofo', 'Filosofo'], ['duello-scultrice', 'Scultrice'], ['duello-ammiraglio', 'Ammiraglio'], ['duello-regina', 'Regina del Nilo']] },
    { id: 'rotte', name: 'Rotte Segrete', list: [
      ['rotte-capitana', 'Capitana'], ['rotte-nostromo', 'Nostromo'], ['rotte-cartografa', 'Cartografa di bordo'], ['rotte-cuoco', 'Cuoco di bordo'],
      ['rotte-corsara', 'Corsara'], ['rotte-guardiano', 'Guardiano del faro'], ['rotte-mozzo', 'Mozzo'], ['rotte-sirena', 'Sirena']] },
    { id: 'lanterne', name: 'Cento Lanterne', list: [
      ['lanterne-lampionaia', 'Lampionaia'], ['lanterne-soffiatore', 'Soffiatore di vetro'], ['lanterne-guardiana', 'Guardiana della notte'], ['lanterne-monaco', 'Monaco errante'],
      ['lanterne-danzatrice', 'Danzatrice'], ['lanterne-ceraio', 'Ceraio'], ['lanterne-apprendista', 'Apprendista'], ['lanterne-viandante', 'Viandante notturno']] }
  ];
  var PRESETS = [];
  GROUPS.forEach(function (g) { g.list.forEach(function (a) { PRESETS.push(a); }); });
  function botAvatars(game) {
    var g = GROUPS.filter(function (x) { return x.id === game; })[0] || GROUPS[0];
    return g.list.map(function (a) { return 'p:' + a[0]; });
  }
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

  function emptyCat() { return { games: 0, wins: 0, points: 0, best: null, worst: null, rounds: 0, exact: 0, streak: 0, bestStreak: 0, places: 0, tricks: 0 }; }
  function get() {
    var p = read(KEY);
    if (!p || !p.id) {
      p = { id: 'g' + Math.random().toString(36).slice(2, 10), name: read('tavolo_name') || '', av: 'p:' + PRESETS[Math.floor(Math.random() * PRESETS.length)][0], created: Date.now() };
      write(KEY, p);
    }
    return p;
  }
  function save(patch) { var p = get(); Object.keys(patch).forEach(function (k) { p[k] = patch[k]; }); write(KEY, p); return p; }
  /* Categorie: all = tutte; humans = gli altri erano tutte persone; mixed = persone e bot; bots = solo bot.
     legacy = partite con persone registrate prima della divisione (contano solo in "Tutte"). */
  var CATS = ['all', 'humans', 'mixed', 'bots'];
  function merge(a, b) {
    var c = emptyCat();
    ['games', 'wins', 'points', 'rounds', 'exact', 'places', 'tricks'].forEach(function (k) { c[k] = (a[k] || 0) + (b[k] || 0); });
    var bs = [a.best, b.best].filter(function (x) { return x !== null && x !== undefined; }), ws = [a.worst, b.worst].filter(function (x) { return x !== null && x !== undefined; });
    c.best = bs.length ? Math.max.apply(null, bs) : null; c.worst = ws.length ? Math.min.apply(null, ws) : null;
    c.bestStreak = Math.max(a.bestStreak || 0, b.bestStreak || 0);
    return c;
  }
  /* Statistiche del Tavolo dei Maghi (formato storico) */
  function stats() {
    var s = read(SKEY);
    if (s && s.real && !s.all) {
      s = { all: merge(s.real, s.bots), humans: emptyCat(), mixed: emptyCat(), bots: s.bots, legacy: s.real, recent: (s.recent || []).map(function (r) { r.kind = r.real ? 'legacy' : 'bots'; return r; }), recorded: s.recorded || [] };
      write(SKEY, s);
    }
    if (!s || !s.all) s = { all: emptyCat(), humans: emptyCat(), mixed: emptyCat(), bots: emptyCat(), legacy: emptyCat(), recent: [], recorded: [] };
    return s;
  }
  function kindOf(v) {
    var me = v.me, others = v.players.filter(function (p, i) { return i !== me; });
    var bots = others.filter(function (p) { return p.bot; }).length;
    return bots === others.length ? 'bots' : bots ? 'mixed' : 'humans';
  }
  function add(c, v, me, mine, place) {
    c.games++; if (place === 1) c.wins++;
    c.points += mine; c.places += place;
    c.best = c.best === null ? mine : Math.max(c.best, mine);
    c.worst = c.worst === null ? mine : Math.min(c.worst, mine);
    v.history.forEach(function (h) {
      c.rounds++; c.tricks += h.won[me];
      if (h.bids[me] === h.won[me]) { c.exact++; c.streak++; c.bestStreak = Math.max(c.bestStreak, c.streak); } else c.streak = 0;
    });
  }
  /* A fine partita: ogni dispositivo registra i numeri del proprio posto */
  function recordGame(v) {
    if (!v || !v.history || !v.history.length || !v.gameId) return null;
    var s = stats();
    if (s.recorded.indexOf(v.gameId) >= 0) return null;
    var me = v.me, kind = kindOf(v), real = kind !== 'bots';
    var scores = v.players.map(function (p) { return p.score; }), mine = scores[me];
    var place = 1 + scores.filter(function (x) { return x > mine; }).length;
    add(s.all, v, me, mine, place); add(s[kind], v, me, mine, place);
    var top = Math.max.apply(null, scores);
    s.recent.unshift({ at: Date.now(), kind: kind, real: real, n: v.players.length, place: place, score: mine, winner: v.players[scores.indexOf(top)].name, me: place === 1 });
    s.recent = s.recent.slice(0, 20);
    s.recorded.push(v.gameId); s.recorded = s.recorded.slice(-40);
    write(SKEY, s);
    return { place: place, real: real, kind: kind };
  }

  /* Statistiche degli altri giochi: stesse categorie, più i numeri propri di ogni gioco (extra) */
  var GKEY = { feudo: 'feudo_stats', sabbie: 'sabbie_stats', duello: 'duello_stats', rotte: 'rotte_stats', lanterne: 'lanterne_stats' };
  function gEmpty() { return { games: 0, wins: 0, points: 0, best: null, places: 0 }; }
  function statsFor(game) {
    if (game === 'maghi') return stats();
    var s = read(GKEY[game]);
    if (!s || !s.all) s = { all: gEmpty(), humans: gEmpty(), mixed: gEmpty(), bots: gEmpty(), recent: [], recorded: [] };
    return s;
  }
  function recordFor(game, gameId, kind, r, n) {
    var s = statsFor(game);
    if (!gameId || s.recorded.indexOf(gameId) >= 0) return null;
    [s.all, s[kind]].forEach(function (c) {
      c.games++; if (r.place === 1) c.wins++; c.points += r.score; c.places += r.place;
      c.best = c.best === null || c.best === undefined ? r.score : Math.max(c.best, r.score);
      Object.keys(r.extra || {}).forEach(function (k) { c[k] = (c[k] || 0) + (r.extra[k] || 0); });
    });
    s.recent.unshift({ at: Date.now(), kind: kind, n: n, place: r.place, score: r.score });
    s.recent = s.recent.slice(0, 20); s.recorded.push(gameId); s.recorded = s.recorded.slice(-60);
    write(GKEY[game], s);
    return { place: r.place, kind: kind };
  }
  function resetStats(game) {
    if (!game || game === 'maghi') { write(SKEY, { all: emptyCat(), humans: emptyCat(), mixed: emptyCat(), bots: emptyCat(), legacy: emptyCat(), recent: [], recorded: stats().recorded }); return; }
    write(GKEY[game], { all: gEmpty(), humans: gEmpty(), mixed: gEmpty(), bots: gEmpty(), recent: [], recorded: statsFor(game).recorded });
  }
  function totalGames() { return ['maghi', 'feudo', 'sabbie', 'duello', 'rotte', 'lanterne'].reduce(function (a, g) { return a + statsFor(g).all.games; }, 0); }

  function avatarURL(av) {
    if (av && av.indexOf('data:image/') === 0) return av;
    var n = av && av.indexOf('p:') === 0 ? av.slice(2) : 'monella';
    return 'art/avatars/' + n + '.webp';
  }

  /* Foto: ritaglio quadrato al centro, 160 px, JPEG leggero per viaggiare tra i dispositivi */
  function processPhoto(file) {
    return new Promise(function (res, rej) {
      if (!file || !/^image\//.test(file.type)) { rej(new Error('Scegli un file immagine (JPG o PNG).')); return; }
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var side = Math.min(img.naturalWidth, img.naturalHeight), sx = (img.naturalWidth - side) / 2, sy = (img.naturalHeight - side) / 2;
        var c = document.createElement('canvas'); c.width = c.height = 160;
        var g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
        g.drawImage(img, sx, sy, side, side, 0, 0, 160, 160);
        URL.revokeObjectURL(url);
        var q = 0.8, out = c.toDataURL('image/jpeg', q);
        while (out.length > 40000 && q > 0.4) { q -= 0.1; out = c.toDataURL('image/jpeg', q); }
        res(out);
      };
      img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('Non riesco a leggere questa immagine. Prova con un altro file.')); };
      img.src = url;
    });
  }

  /* Tutto il profilo in un pacchetto: nome, immagine e statistiche di ogni gioco */
  function bundle() { return { v: 2, profile: get(), stats: { maghi: stats(), feudo: statsFor('feudo'), sabbie: statsFor('sabbie'), duello: statsFor('duello'), rotte: statsFor('rotte'), lanterne: statsFor('lanterne') } }; }
  function applyBundle(data) {
    if (!data || !data.profile || !data.stats) throw new Error('La copia del profilo è incompleta.');
    if (data.v === 2) {
      write(KEY, data.profile);
      if (data.stats.maghi) write(SKEY, data.stats.maghi);
      Object.keys(GKEY).forEach(function (g) { if (data.stats[g]) write(GKEY[g], data.stats[g]); });
    } else { write(KEY, data.profile); write(SKEY, data.stats); }
    return data.profile;
  }
  function enc(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
  function dec(t) { return JSON.parse(decodeURIComponent(escape(atob(t)))); }
  function exportAll() { return 'LUDO2:' + enc(bundle()); }
  function importAll(txt) {
    txt = String(txt || '').trim();
    var data;
    try {
      if (txt.indexOf('LUDO2:') === 0) data = dec(txt.slice(6));
      else if (txt.indexOf('TAVOLO1:') === 0) data = dec(txt.slice(8));
    } catch (e) { data = null; }
    if (!data) throw new Error('Questo testo non è una copia del profilo.');
    return applyBundle(data);
  }

  /* Trasferimento via internet: chi invia mostra un codice di 6 cifre, chi riceve lo scrive. */
  var TPREFIX = 'ludoteca-trasf-v1-';
  function sendOnline(onDone, onError) {
    var code = String(Math.floor(100000 + Math.random() * 900000)), link = null, finished = false;
    var core = {
      join: function (m, reply) { reply({ t: 'bundle', data: bundle() }); return 'r' + Math.random().toString(36).slice(2, 8); },
      after: function () {}, lost: function () {},
      onMessage: function (token, m) { if (m && m.t === 'got' && !finished) { finished = true; if (onDone) onDone(); setTimeout(stop, 800); } }
    };
    var timer = setTimeout(function () { if (!finished) { stop(); if (onError) onError(new Error('Il codice è scaduto. Creane uno nuovo.')); } }, 10 * 60 * 1000);
    function stop() { clearTimeout(timer); if (link) { try { link.close(); } catch (e) {} link = null; } }
    try {
      link = new root.Net.HostLink(code, core, function () {}, function () {}, TPREFIX);
      link.open().catch(function () { stop(); if (onError) onError(new Error('Non riesco a collegarmi a internet. Controlla la connessione e riprova.')); });
    } catch (e) { if (onError) onError(new Error('Non riesco a collegarmi a internet. Controlla la connessione e riprova.')); }
    return { code: code, stop: stop };
  }
  function receiveOnline(code) {
    code = String(code || '').replace(/\D/g, '');
    return new Promise(function (res, rej) {
      if (code.length !== 6) { rej(new Error('Il codice ha 6 cifre.')); return; }
      var done = false, cl = null;
      var t = setTimeout(function () { if (!done) { done = true; if (cl) cl.close(); rej(new Error('Nessun dispositivo risponde a questo codice. Controlla le cifre e che l\'altro dispositivo mostri ancora il codice.')); } }, 25000);
      cl = new root.Net.ClientLink(code, { t: 'join', token: 'r' + Math.random().toString(36).slice(2, 8), name: '' }, {
        onMessage: function (m) {
          if (done || !m || m.t !== 'bundle') return;
          try { var p = applyBundle(m.data); cl.send({ t: 'got' }); done = true; clearTimeout(t); setTimeout(function () { cl.close(); }, 600); res(p); }
          catch (e) { done = true; clearTimeout(t); cl.close(); rej(e); }
        },
        onStatus: function () {}, onCall: function () {}
      }, TPREFIX);
      cl.start().catch(function () { if (done) return; done = true; clearTimeout(t); cl.close(); rej(new Error('Nessun dispositivo risponde a questo codice. Controlla le cifre e che l\'altro dispositivo mostri ancora il codice.')); });
    });
  }

  root.Profile = {
    GROUPS: GROUPS, PRESETS: PRESETS, CATS: CATS, botAvatars: botAvatars, kindOf: kindOf, get: get, save: save,
    stats: stats, statsFor: statsFor, recordGame: recordGame, recordFor: recordFor, resetStats: resetStats, totalGames: totalGames,
    avatarURL: avatarURL, processPhoto: processPhoto, bundle: bundle, exportAll: exportAll, importAll: importAll,
    exportCode: exportAll, importCode: importAll, sendOnline: sendOnline, receiveOnline: receiveOnline
  };
})(typeof self !== 'undefined' ? self : this);
