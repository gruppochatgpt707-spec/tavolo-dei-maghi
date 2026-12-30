/* Cento Lanterne: il tavolo. Una fila di lanterne dalla più fioca alla più forte, da mettere in ordine senza dire i numeri. */
(function () {
  'use strict';
  var A, $, esc, S, TH = window.LANTERNE_TEMI, L = { sel: null, show: {}, hint: null };
  function lamp(n, cls) { var g = n === null ? 0 : n / 100; return '<svg class="lamp ' + (cls || '') + '" viewBox="0 0 40 52" style="--g:' + g.toFixed(2) + '"><path d="M14 8a6 6 0 0 1 12 0" fill="none" stroke="#caa15a" stroke-width="2"/><rect x="11" y="8" width="18" height="5" rx="2" fill="#7a4d1c"/><path class="gl" d="M10 13h20q5 14 0 28H10q-5-14 0-28z"/><path d="M10 13h20q5 14 0 28H10q-5-14 0-28zM20 13v28M14 13q-3 14 0 28M26 13q3 14 0 28" fill="none" stroke="#7a4d1c" stroke-width="1.3"/><rect x="12" y="41" width="16" height="4" rx="1.5" fill="#7a4d1c"/><path d="M20 45v6" stroke="#caa15a" stroke-width="2"/></svg>'; }
  var FLAME = '<svg viewBox="0 0 24 30"><path d="M12 1c2 6 9 9 9 17a9 9 0 0 1-18 0c0-5 4-6 4-11 3 1 4 4 4 6 2-3 2-7 1-12z"/></svg>';
  function th(i) { return TH[i].split('|'); }
  function pers(pid) { return A.by(pid) || { name: '?', hue: '#999', pid: '' }; }
  function shared(v) { var me = v.players[v.me].pid; return v.solo || v.players.some(function (p) { return p.by === me; }); }
  function lives(v) { var h = '', m = v.mode === 'rapida' ? 1 : 3; for (var i = 0; i < m; i++) h += '<i class="' + (i < v.lives ? 'on' : '') + '">' + FLAME + '</i>'; return '<span class="lives" role="img" aria-label="' + T('Fiamme rimaste: {n}', { n: v.lives }) + '">' + h + '</span>'; }
  function lantern(v, c, inRow) {
    var p = pers(c.who), i = v.row.indexOf(c.id), lit = inRow && i >= 0 && i < v.lit, done = v.phase === 'levelEnd' || v.phase === 'gameOver', order = v.phase === 'order', hid = shared(v) && !L.show[c.id];
    var n = lit || done ? c.n : c.my && c.n !== null && !hid ? c.n : null;
    return '<div class="ln' + (lit ? ' lit' : '') + (c.ok === false ? ' bad' : '') + (c.my ? ' my' : '') + (L.sel === c.id ? ' sel' : '') + (i === v.lit - 1 && v.phase === 'reveal' ? ' now' : '') + '" style="--hue:' + p.hue + ';--g:' + ((lit || done ? c.n : 0) / 100) + '">' +
      '<button class="pick" data-a="pick" data-id="' + c.id + '"' + (c.my && order ? '' : ' disabled') + ' aria-label="' + esc(p.name) + (c.hint ? ': ' + esc(c.hint) : '') + '">' + lamp(lit || done ? c.n : null) + '<span class="who">' + A.img(p) + '<b>' + esc(p.name) + '</b></span><span class="ht">' + (c.hint ? '«' + esc(c.hint) + '»' : order ? '<em>' + (c.my ? T('senza indizio scritto') : T('ascolta il suo esempio')) + '</em>' : '') + '</span></button>' +
      (c.my && order ? '<button class="mini" data-a="hint" data-id="' + c.id + '" aria-label="' + T('Scrivi un indizio') + '">✎</button>' : '') +
      (n !== null ? '<strong class="nn">' + n + '</strong>' : c.my && order ? '<button class="nn hold" data-hold="' + c.id + '" aria-label="' + T('Tieni premuto per vedere il numero di {n}', { n: p.name }) + '">?</button>' : '<strong class="nn q">?</strong>') + '</div>';
  }
  function gap(v, i) { return L.sel !== null && v.phase === 'order' ? '<button class="gap" data-a="gap" data-i="' + i + '"><span>' + T('Metti qui') + '</span></button>' : '<div class="thread"></div>'; }
  function render(v, prev) {
    if (!prev || prev.level !== v.level || v.phase !== 'order') { L.sel = null; L.show = {}; }
    var t = v.theme !== null ? th(v.theme) : null, box = $('#row'), sc = box.scrollTop, me = v.players[v.me], g = pers(v.guide);
    $('#topInfo').innerHTML = '<span class="agechip"><b>' + (v.mode === 'rapida' ? T('Partita rapida') : v.levels > 100 ? T('Livello {n}', { n: v.level }) : T('Livello {n} di {m}', { n: v.level, m: v.levels })) + '</b></span>' + lives(v);
    if (v.phase === 'theme') {
      var lead = v.amHost || g.pid === me.pid || g.by === me.pid || !g.connected;
      $('#theme').innerHTML = '<small>' + T('Scegliete un tema') + '</small>'; $('#theme').classList.remove('set');
      box.innerHTML = '<div class="choose">' + v.choices.map(function (i) { var x = th(i); return '<button class="thc sheet-paper" data-a="theme" data-v="' + i + '"' + (lead ? '' : ' disabled') + '><b>' + esc(x[0]) + '</b><span><i>1</i> ' + esc(x[1]) + '</span><span><i>100</i> ' + esc(x[2]) + '</span></button>'; }).join('') + '<p class="say">' + (lead ? T('Leggeteli ad alta voce e toccate quello che vi piace di più.') : T('Sceglie {n}: ditegli quale preferite.', { n: esc(g.name) })) + '</p>' + (lead && v.swap ? '<button class="btn ghost light" data-a="swap">' + T('Altri due temi') + '</button>' : '') + '</div>';
      $('#tray').innerHTML = '';
    } else {
      $('#theme').classList.add('set'); $('#theme').innerHTML = '<small>' + T('Tema') + '</small><b>' + esc(t[0]) + '</b>';
      var byId = {}; v.cards.forEach(function (c) { byId[c.id] = c; });
      box.innerHTML = '<div class="end lo"><i>1</i><span>' + esc(t[1]) + '</span></div>' + gap(v, 0) + v.row.map(function (id, i) { return lantern(v, byId[id], true) + gap(v, i + 1); }).join('') + (v.row.length || L.sel !== null ? '' : '<p class="say">' + T('La fila è vuota. Tocca una tua lanterna qui sotto e poi il punto dove metterla.') + '</p>') + '<div class="end hi"><i>100</i><span>' + esc(t[2]) + '</span></div>';
      box.scrollTop = sc;
      var rest = v.cards.filter(function (c) { return v.row.indexOf(c.id) < 0; }), mine = rest.filter(function (c) { return c.my; }), oth = rest.filter(function (c) { return !c.my; }), h = '';
      if (v.phase === 'order') {
        if (mine.length) h += '<div class="mine"><small>' + (mine.length > 1 ? T('Le tue lanterne') : T('La tua lanterna')) + (shared(v) ? ' · ' + T('tieni premuto «?» per vedere il numero') : '') + '</small>' + mine.map(function (c) { return lantern(v, c, false); }).join('') + '</div>';
        if (L.sel !== null && v.row.indexOf(L.sel) >= 0) h += '<button class="btn ghost light" data-a="back">' + T('Togli dalla fila') + '</button>';
        if (oth.length) h += '<p class="say">' + T('Mancano: {l}', { l: oth.map(function (c) { return esc(pers(c.who).name); }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(', ') }) + '</p>';
        if (!rest.length) {
          var devs = v.players.filter(function (p) { return !p.by && p.connected && v.cards.some(function (c) { var q = pers(c.who); return q.pid === p.pid || q.by === p.pid; }); }), ok = v.ready.indexOf(me.pid) >= 0, n = devs.filter(function (p) { return v.ready.indexOf(p.pid) >= 0; }).length;
          h += '<p class="say">' + (ok ? T('Aspettiamo gli altri: {a} su {b}', { a: n, b: devs.length }) : T('Vi convince l\'ordine? Potete ancora spostare le vostre lanterne.')) + '</p><div class="act">' + (ok && v.amHost && n < devs.length ? '<button class="btn ghost light" data-a="force">' + T('Accendi comunque') + '</button>' : '') + '<button class="btn gold" data-a="ready" data-v="' + (ok ? 0 : 1) + '">' + (ok ? T('Aspetta, ci ripenso') : T('Accendiamo le lanterne')) + '</button></div>';
        }
      } else if (v.phase === 'reveal') h = '<p class="say big">' + T('Si accendono una alla volta…') + '</p>';
      else if (v.phase === 'levelEnd') h = '<p class="say big">' + (v.errs ? (v.errs === 1 ? T('Una lanterna era fuori posto: si spegne una fiamma.') : T('{n} lanterne erano fuori posto.', { n: v.errs })) : v.gain ? T('Fila perfetta! Si riaccende una fiamma.') : T('Fila perfetta!')) + '</p><div class="act"><button class="btn gold" data-a="next">' + T('Livello successivo') + '</button></div>';
      else h = '<div class="act"><button class="btn gold" data-a="showEnd">' + T('Vedi il risultato') + '</button></div>';
      $('#tray').innerHTML = h;
    }
    fx(v, prev);
    if (v.phase === 'reveal') { var el = $('.ln.now'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  }
  function fx(v, prev) {
    if (v.choices && (!prev || prev.choices.join() !== v.choices.join())) A.markSeen(v.choices, v.archive);
    if (!prev) { A.sfx('shuffle'); return; }
    if (v.phase === 'order' && prev.phase === 'theme') { A.sfx('gather'); A.banner(th(v.theme)[0], th(v.theme)[1] + ' … ' + th(v.theme)[2]); }
    if (v.row.length > prev.row.length) A.sfx('card'); else if (v.row.join() !== prev.row.join()) A.sfx('select');
    if (v.lit > prev.lit) { var c = v.cards.filter(function (x) { return x.id === v.row[v.lit - 1]; })[0]; A.sfx(c.ok === false ? 'bad' : 'good'); if (c.ok === false) window.Sound.vibrate(120); }
    if (v.phase === 'levelEnd' && prev.phase === 'reveal' && !v.errs) A.sfx('wonder');
    if (v.phase === 'gameOver' && prev.phase !== 'gameOver') A.sfx(v.win ? 'win' : 'end');
  }
  function lobby(v) {
    var me = v.players[v.me], n = v.players.length;
    $('#lCount').textContent = n + (n === 1 ? ' ' + T('persona') : ' ' + T('persone'));
    $('#people').innerHTML = v.players.map(function (p, i) { return '<li style="--hue:' + p.hue + '">' + A.img(p) + '<span class="pn">' + esc(p.name) + (i === v.me ? ' <em>' + T('(tu)') + '</em>' : '') + (p.by ? '<small>' + T('sul telefono di {n}', { n: esc(pers(p.by).name) }) + '</small>' : '') + '</span>' + (p.by === me.pid ? '<button class="mini" data-a="unguest" data-p="' + p.pid + '" aria-label="' + T('Togli') + '">×</button>' : v.amHost && i !== v.me ? '<button class="mini" data-a="kick" data-i="' + i + '" aria-label="' + T('Togli dal tavolo') + '">×</button>' : '') + '</li>'; }).join('');
    $('#guestForm').hidden = n >= 24; var o = v.opts, dis = v.amHost ? '' : ' disabled';
    $('#modes').innerHTML = [['viaggio', 'Viaggio', 'Tre livelli: una, due, poi tre lanterne a testa. Tre fiamme in tutto.'], ['rapida', 'Rapida', 'Un solo livello, una lanterna a testa. Al primo errore è finita.'], ['infinita', 'Senza fine', 'Si va avanti finché resta una fiamma: a che livello arrivate?']].map(function (m) { return '<button class="mode' + (o.mode === m[0] ? ' sel' : '') + '" data-a="mode" data-v="' + m[0] + '"' + dis + '><b>' + T(m[1]) + '</b><small>' + T(m[2]) + '</small></button>'; }).join('');
  }
  function end(v) {
    var tot = v.hist.reduce(function (a, h) { return a + h.errs; }, 0);
    return { title: v.win ? T('La notte è illuminata!') : T('Le fiamme si sono spente'), html: '<p class="center">' + (v.win ? tot ? tot === 1 ? T('Ce l\'avete fatta, con una sola lanterna fuori posto.') : T('Ce l\'avete fatta, con {n} lanterne fuori posto.', { n: tot }) : T('Nemmeno una lanterna fuori posto: impresa perfetta.') : T('Siete arrivati al livello {n}.', { n: v.level })) + '</p><ul class="hist">' + v.hist.map(function (h) { return '<li><b>' + esc(th(h.theme)[0]) + '</b><span>' + (h.errs ? T('{a} giuste su {b}', { a: h.n - h.errs, b: h.n }) : T('tutte giuste')) + '</span></li>'; }).join('') + '</ul>' };
  }
  window.addEventListener('DOMContentLoaded', function () { A = window.PartyApp({
    id: 'lanterne', name: 'Cento Lanterne', hero0: 'lampionaia', game: window.LanterneGame, hero: '<img src="art/hub/lanterne.webp" alt="">',
    tagline: 'Tutti insieme, contro il buio. Ognuno ha una lanterna con una luce segreta da 1 a 100: mettetele in ordine senza mai dire i numeri, solo con esempi sul tema.',
    legal: 'Gioco cooperativo di indizi fatto in casa, con temi, personaggi e disegni propri.', emotes: ['🏮', '✨', '👏', '😂', '🤔', '😱', '🤯', '❤️'], rules: window.LANTERNE_RULES,
    transient: ['#ovHint'],
    lobby: '<div class="lobby-cols"><div><h3>Chi gioca <span class="count" id="lCount"></span></h3><ul class="plist" id="people"></ul><form id="guestForm" class="joinrow" autocomplete="off"><label class="vh" for="guestIn">Nome</label><input id="guestIn" maxlength="14" placeholder="Nome di chi usa questo telefono con te"><button class="btn ink" type="submit">Aggiungi</button></form><p class="hint">Se qualcuno non ha il telefono, aggiungilo qui: condividerà questo con te. Si può giocare anche con un telefono solo per tutti.</p></div><div><h3>Come si gioca</h3><div id="modes" class="modes"></div></div></div>',
    board: '<div class="lz"><div id="theme" class="theme"></div><div id="row" class="lrow"></div><div id="tray" class="ltray"></div></div>',
    overlays: '<div class="overlay" id="ovHint" hidden><div class="sheet small sheet-paper torn" role="dialog" aria-label="Il tuo indizio"><button class="x" data-a="close" aria-label="Chiudi">×</button><h2>Il tuo indizio</h2><p class="hint">Un esempio legato al tema che faccia capire quanto è forte la tua luce. Vietato usare numeri. Potete anche dirlo a voce e non scrivere nulla.</p><form id="hintForm" class="joinrow" autocomplete="off"><label class="vh" for="hintIn">Indizio</label><input id="hintIn" maxlength="40" enterkeyhint="done"><button class="btn gold" type="submit">Salva</button></form></div></div>',
    init: function (a) {
      A = a; $ = A.$; esc = A.esc; S = A.S;
      document.addEventListener('pointerdown', function (e) { var b = e.target.closest('[data-hold]'); if (!b) return; e.preventDefault(); L.show[+b.dataset.hold] = 1; b.classList.add('open'); var c = S.view.cards.filter(function (x) { return x.id === +b.dataset.hold; })[0]; b.textContent = c.n === null ? '–' : c.n; });
      ['pointerup', 'pointercancel', 'blur'].forEach(function (n) { window.addEventListener(n, function () { if (Object.keys(L.show).length) { L.show = {}; A.$$('[data-hold].open').forEach(function (b) { b.classList.remove('open'); b.textContent = '?'; }); } }); });
      document.addEventListener('contextmenu', function (e) { if (e.target.closest('[data-hold]')) e.preventDefault(); });
    },
    newGame: function () {}, render: render, renderLobby: lobby, end: end, reset: function () { L.sel = null; L.show = {}; },
    stats: function (v) { return { score: v.level, place: v.win ? 1 : 2, extra: { lights: v.lights, perfect: v.hist.filter(function (h) { return !h.errs; }).length, levels: v.hist.length } }; },
    submit: function (f) {
      if (f.id === 'guestForm') { var i = $('#guestIn'); if (i.value.trim()) { A.send({ t: 'guest', name: i.value }); i.value = ''; i.focus(); } }
      if (f.id === 'hintForm') { A.move({ t: 'hint', id: L.hint, h: $('#hintIn').value }); A.close(); }
    },
    actions: function () { return {
      theme: function (b) { A.move({ t: 'theme', v: +b.dataset.v }); }, swap: function () { A.move({ t: 'swap' }); },
      pick: function (b) { var id = +b.dataset.id; L.sel = L.sel === id ? null : id; A.redraw(); if (L.sel !== null && !S.view.row.length) { L.sel = null; A.move({ t: 'place', id: id, at: 0 }); } },
      gap: function (b) { var id = L.sel; L.sel = null; A.move({ t: 'place', id: id, at: +b.dataset.i }); }, back: function () { var id = L.sel; L.sel = null; A.move({ t: 'back', id: id }); },
      hint: function (b) { L.hint = +b.dataset.id; var c = S.view.cards.filter(function (x) { return x.id === L.hint; })[0]; $('#hintIn').value = c.hint; A.open('#ovHint'); $('#hintIn').focus(); },
      ready: function (b) { A.move({ t: 'ready', v: b.dataset.v === '1' }); }, force: function () { A.move({ t: 'ready', force: true }); }, next: function () { A.move({ t: 'next' }); }, showEnd: function () { $('#ovEnd').hidden = false; },
      unguest: function (b) { A.send({ t: 'unguest', p: b.dataset.p }); }, mode: function (b) { A.setOpt('mode', b.dataset.v); }
    }; }
  }); });
})();
