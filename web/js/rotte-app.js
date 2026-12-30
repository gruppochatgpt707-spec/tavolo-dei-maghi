/* Rotte Segrete: il tavolo. 25 isole-parola, due ciurme, un timoniere per parte con la carta segreta. */
(function () {
  'use strict';
  var A, $, esc, S, TEAM = ['Alba', 'Luna'], TCOL = ['a', 'l', 'm', 'k'];
  var IC = {
    a: '<svg viewBox="0 0 40 40"><path d="M20 1l4 7 7-4 0 8 8 0-4 7 5 5-8 2 1 8-8-3-5 6-5-6-8 3 1-8-8-2 5-5-4-7 8 0 0-8 7 4z" fill="#ffd77a"/><circle cx="20" cy="19" r="8" fill="#fff1c4" stroke="#8e2f1c" stroke-width="1.6"/></svg>',
    l: '<svg viewBox="0 0 40 40"><path d="M27 4a16 16 0 1 0 9 22A14 14 0 0 1 27 4z" fill="#d6f4ee" stroke="#0d4a4e" stroke-width="1.6"/><circle cx="31" cy="11" r="1.8" fill="#d6f4ee"/><circle cx="36" cy="17" r="1.2" fill="#d6f4ee"/></svg>',
    m: '<svg viewBox="0 0 40 40" fill="none" stroke="#8d7446" stroke-width="2.6" stroke-linecap="round"><path d="M4 13q5-6 10 0t10 0 12 0M4 21q5-6 10 0t10 0 12 0M4 29q5-6 10 0t10 0 12 0"/></svg>',
    k: '<svg viewBox="0 0 40 40"><path d="M20 4c-8 0-11 7-9 14-4 2-8 7-6 12 1 4 6 3 5-1-1-3 2-6 4-6-1 5-3 9-1 13 1 2 4 1 4-1 0-4 0-8 3-10 3 2 3 6 3 10 0 2 3 3 4 1 2-4 0-8-1-13 2 0 5 3 4 6-1 4 4 5 5 1 2-5-2-10-6-12 2-7-1-14-9-14z" fill="#b79bff" stroke="#160a2c" stroke-width="1.5"/><circle cx="16.5" cy="13" r="2" fill="#160a2c"/><circle cx="23.5" cy="13" r="2" fill="#160a2c"/></svg>',
    helm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M12 1v22M1 12h22M4.2 4.2l15.6 15.6M19.8 4.2L4.2 19.8"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>'
  };
  var L = { sel: null, peek: false, hide: false, num: 1, tab: false };
  function nm(t) { return T('Ciurma ' + TEAM[t]); }
  function num(n) { return n < 0 ? '∞' : String(n); }
  function who(pid) { var p = pid && A.by(pid); return p ? p.name : ''; }
  function crew(v, t) { return v.players.filter(function (p) { return p.team === t; }); }

  function face(p, v) { return '<span class="fc' + (p.connected ? '' : ' away') + (p.pid === v.players[v.me].pid ? ' me' : '') + '" style="--hue:' + p.hue + '" title="' + esc(p.name) + '">' + A.img(p) + (p.cap ? '<i class="hm">' + IC.helm + '</i>' : '') + '<b>' + esc(p.name) + '</b></span>'; }
  function panel(v, t) {
    var l = crew(v, t), ghost = v.coop && !l.length;
    return '<div class="crew ' + TCOL[t] + (v.turn === t && !v.win ? ' on' : '') + '"><div class="ch"><span class="ci">' + IC[TCOL[t]] + '</span><span class="cn">' + (ghost ? T('Ciurma fantasma') : nm(t)) + '</span><b class="left" aria-label="' + T('Isole da trovare') + '">' + v.left[t] + '</b></div>' +
      (v.solo ? '' : '<div class="faces">' + (ghost ? '<small>' + T('Scopre un\'isola ogni volta che finite il turno.') + '</small>' : l.map(function (p) { return face(p, v); }).join('')) + '</div>') + '</div>';
  }
  function logLine(v, e) {
    var c = TCOL[e.t], w = who(e.by);
    if (e.k === 'clue') return '<li class="cl ' + c + '"><b>' + (e.w ? esc(e.w) : T('a voce')) + '</b><i>' + num(e.n) + '</i></li>';
    if (e.k === 'open') return '<li class="op"><span class="wd ' + TCOL[e.c] + '">' + esc(v.words[e.i]) + '</span>' + (w ? '<small>' + esc(w) + '</small>' : '') + '</li>';
    return '<li class="op"><small>' + (e.k === 'time' ? T('Tempo scaduto') : (w ? esc(w) + ' · ' : '') + T('turno finito')) + '</small></li>';
  }
  function status(v) {
    var t = v.turn, mine = v.team === t;
    if (v.win) return v.coop ? (v.win.team === v.team ? T('Rotta completata!') : T('Il mare ha vinto.')) : T('Vince la {c}!', { c: nm(v.win.team) });
    if (v.phase === 'clue') {
      if (v.solo) return T('{c}: il timoniere dà un indizio', { c: nm(t) });
      if (v.can.clue) return T('Dai un indizio alla tua ciurma');
      var cap = crew(v, t).filter(function (p) { return p.cap; })[0];
      return T('{n} sta pensando all\'indizio', { n: cap ? cap.name : nm(t) });
    }
    if (v.can.open) return v.solo || v.team === 2 ? T('{c}: toccate le isole', { c: nm(t) }) : T('Tocca un\'isola, poi confermala');
    return mine ? T('La tua ciurma sta indovinando') : T('{c} sta indovinando', { c: nm(t) });
  }
  function bottom(v) {
    var h = '', c = v.clue;
    if (v.win) return '<div class="act"><button class="btn gold" data-a="showEnd">' + T('Vedi il risultato') + '</button></div>';
    if (c) h += '<div class="clue ' + TCOL[v.turn] + '"><small>' + T('Indizio') + '</small><b>' + (c.w ? esc(c.w) : T('detto a voce')) + '</b><i>' + num(c.n) + '</i></div>';
    if (v.can.clue) {
      h += '<form id="clueForm" class="clueform" autocomplete="off"><label class="vh" for="clueIn">' + T('Indizio') + '</label><input id="clueIn" maxlength="24" placeholder="' + T('Una parola (o dilla a voce)') + '" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done">' +
        '<div class="nums" role="group" aria-label="' + T('Quante isole') + '">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, -1].map(function (n) { return '<button type="button" data-a="num" data-n="' + n + '" class="' + (n === L.num ? 'sel' : '') + '">' + num(n) + '</button>'; }).join('') + '</div><button class="btn gold" type="submit">' + T('Dai l\'indizio') + '</button></form>';
    }
    if (v.can.open) {
      var s = L.sel !== null && !v.open[L.sel] ? L.sel : null;
      h += '<div class="act">' + (v.stop ? '<button class="btn ghost" data-a="stop">' + T('Fine turno') + '</button>' : '') + '<button class="btn gold" data-a="openIsle"' + (s === null ? ' disabled' : '') + '>' + (s === null ? T('Scegli un\'isola') : T('Scopri {w}', { w: '«' + esc(v.words[s]).toUpperCase() + '»' })) + '</button></div>';
    }
    if (v.can.helm) h += '<div class="act"><span class="hint">' + T('Il timoniere non è collegato.') + '</span><button class="btn ghost small" data-a="helm">' + T('Prendi il timone') + '</button></div>';
    return h;
  }
  function render(v, prev) {
    if (!prev) { L.sel = null; L.hide = false; L.peek = false; L.num = 1; }
    if (prev && (prev.turn !== v.turn || prev.phase !== v.phase)) L.sel = null;
    if (L.sel !== null && v.open[L.sel]) L.sel = null;
    var keep = $('#clueIn'), txt = keep ? keep.value : '', foc = keep && document.activeElement === keep;
    var showKey = v.key && (v.win || (v.solo ? L.peek : !L.hide));
    $('#game').classList.toggle('solo', !!v.solo); $('#game').classList.toggle('coop', !!v.coop);
    $('#topInfo').innerHTML = '<span class="agechip"><b>' + T('Rotte Segrete') + '</b>' + (v.solo || v.coop ? '' : '<small><span>' + T('Partite vinte') + '</span> ' + v.tally[0] + '–' + v.tally[1] + '</small>') + '</span>';
    $('#crewA').innerHTML = panel(v, 0); $('#crewL').innerHTML = panel(v, 1);
    $('#status').className = 'rstat ' + TCOL[v.win ? v.win.team : v.turn]; $('#status').innerHTML = '<span>' + esc(status(v)) + '</span>';
    var fresh = {}; if (prev) v.open.forEach(function (o, i) { if (o && !prev.open[i]) fresh[i] = 1; });
    $('#isles').innerHTML = v.words.map(function (w, i) {
      var o = v.open[i], k = o ? TCOL[o.c] : showKey ? TCOL[v.key[i]] : '', mk = v.marks[i] || [];
      return '<button class="isle' + (o ? ' open ' + k : k ? ' key ' + k : '') + (fresh[i] ? ' flip' : '') + (L.sel === i ? ' sel' : '') + '" data-a="isle" data-i="' + i + '"' + (v.can.open && !o ? '' : ' disabled') + ' style="--n:' + Math.max(6, w.length) + ';--d:' + (i * 23) + 'ms" aria-label="' + esc(w) + (k ? ' (' + T({ a: 'Ciurma Alba', l: 'Ciurma Luna', m: 'mare calmo', k: 'Kraken' }[k]) + ')' : '') + '">' +
        (k ? '<i class="ico">' + IC[k] + '</i>' : '') + '<span class="w">' + esc(w) + '</span>' + (mk.length ? '<span class="mk">' + mk.slice(0, 4).map(function (x) { var p = A.by(x); return p ? '<em style="--hue:' + p.hue + '">' + A.img(p) + '</em>' : ''; }).join('') + (mk.length > 4 ? '<em>+' + (mk.length - 4) + '</em>' : '') + '</span>' : '') + '</button>';
    }).join('');
    $('#isles').classList.toggle('deal', !prev);
    var ky = $('#keyBtn'); ky.hidden = !v.key || !!v.win; ky.innerHTML = IC.eye + '<span>' + (v.solo ? T('Timoniere: tieni premuto per la carta segreta') : L.hide ? T('Mostra la carta segreta') : T('Nascondi la carta segreta')) + '</span>'; ky.classList.toggle('hold', !!v.solo);
    $('#bottom').innerHTML = bottom(v);
    var ni = $('#clueIn'); if (ni) { ni.value = txt; if (foc) { ni.focus(); ni.setSelectionRange(txt.length, txt.length); } }
    var log = v.log.map(function (e) { return logLine(v, e); }); $('#log').innerHTML = '<ol>' + (log.join('') || '<li class="op"><small>' + T('Qui compaiono indizi e isole scoperte.') + '</small></li>') + '</ol>'; var ol = $('#log ol'); ol.scrollTop = ol.scrollHeight;
    $('#logMini').innerHTML = '<ol>' + log.slice(-3).join('') + '</ol>';
    sounds(v, prev);
    if (!prev || prev.gameId !== v.gameId) A.markSeen(v.idx, v.archive);
  }
  function sounds(v, prev) {
    if (!prev) { A.sfx('shuffle'); if (!v.solo && v.can.clue) A.yourTurn(); return; }
    v.log.slice(prev.log.length).forEach(function (e, i) {
      if (e.k === 'open') { A.sfx('flip', i * 0.3); A.sfx(e.c === 3 ? 'war' : e.c === 2 ? 'whoosh' : e.c === e.t ? 'good' : 'bad', i * 0.3 + 0.25); if (e.c === 3) A.banner(T('Il Kraken!'), T('Era l\'isola {w}.', { w: '«' + v.words[e.i] + '»' })); }
      if (e.k === 'clue') { A.sfx('stamp'); if (!v.solo) A.banner((e.w ? e.w.toUpperCase() : T('Indizio a voce')) + ' · ' + num(e.n), nm(e.t)); }
    });
    if (v.phase !== prev.phase || v.turn !== prev.turn) { if (!v.win && !v.solo && (v.can.clue || (v.can.open && v.team !== 2))) A.yourTurn(); }
    if (v.win && !prev.win) A.sfx(v.win.team === v.team || v.solo || v.team === 2 ? 'win' : 'end', 0.8);
  }

  /* sala d'attesa */
  function person(v, p, i) {
    var me = i === v.me, own = me || v.amHost, h = '<li style="--hue:' + p.hue + '">' + A.img(p) + '<span class="pn">' + esc(p.name) + (me ? ' <em>' + T('(tu)') + '</em>' : '') + '<small>' + (p.cap ? T('timoniere') : p.team === 2 ? T('schermo al centro del tavolo') : T('ciurma')) + '</small></span>';
    if (own) h += '<span class="mv">' + (p.team < 2 && !p.cap ? '<button class="mini" data-a="cap" data-p="' + p.pid + '" title="' + T('Fai il timoniere') + '" aria-label="' + T('Fai il timoniere') + '">' + IC.helm + '</button>' : '') + (p.team !== 0 ? '<button class="mini a" data-a="team" data-p="' + p.pid + '" data-t="0" aria-label="' + T('Passa alla Ciurma Alba') + '">' + IC.a + '</button>' : '') + (p.team !== 1 ? '<button class="mini l" data-a="team" data-p="' + p.pid + '" data-t="1" aria-label="' + T('Passa alla Ciurma Luna') + '">' + IC.l + '</button>' : '') + (v.amHost && !me ? '<button class="mini" data-a="kick" data-i="' + i + '" aria-label="' + T('Togli dal tavolo') + '">×</button>' : '') + '</span>';
    return h + '</li>';
  }
  function lobby(v) {
    var col = function (t) { return v.players.map(function (p, i) { return p.team === t ? person(v, p, i) : ''; }).join(''); }, me = v.players[v.me];
    $('#teams').hidden = v.solo; $('#soloNote').hidden = !v.solo;
    $('#teamA').innerHTML = col(0) || '<li class="none">' + T('Nessuno, per ora.') + '</li>'; $('#teamL').innerHTML = col(1) || '<li class="none">' + T('Nessuno, per ora.') + '</li>'; $('#teamT').innerHTML = col(2);
    $('#tableBtn').hidden = me.team === 2; $('#mixBtn').hidden = !v.amHost; $('#lobbyCount').textContent = v.players.length + ' / ' + v.max;
    $('#coopNote').hidden = v.solo || !v.coopLobby || v.players.length < 2;
    var o = v.opts, dis = v.amHost ? '' : ' disabled';
    var seg = function (k, list) { return '<div class="seg">' + list.map(function (x) { return '<button data-a="opt" data-k="' + k + '" data-v="' + x[0] + '" class="' + (o[k] === x[0] ? 'sel' : '') + '"' + dis + '>' + x[1] + '</button>'; }).join('') + '</div>'; };
    $('#optBox').innerHTML = '<div class="opt"><b>' + T('Tempo per ogni turno') + '</b>' + seg('turnSeconds', [[0, T('Libero')], [60, '1 min'], [90, '1,5'], [120, '2 min'], [180, '3 min']]) + '</div>' +
      '<div class="opt"><b>' + T('Parole che ritornano apposta') + '</b>' + seg('back', [[0, T('Nessuna')], [3, '3'], [6, '6']]) + '<small>' + T('Di norma non rivedete una parola finché l\'archivio non è finito ({n} parole). Qui potete farne tornare qualcuna in mezzo a parole nuove, per creare collegamenti diversi.', { n: v.archive }) + '</small></div>' +
      (v.amHost ? '<div class="opt"><label class="toggle"><input type="checkbox" id="useCustom"' + (o.useCustom ? ' checked' : '') + '><span>' + T('Aggiungi parole vostre (5 a partita)') + '</span></label><textarea id="customWords" rows="2" placeholder="' + T('Nomi di amici, posti, soprannomi… separati da virgola') + '"' + (o.useCustom ? '' : ' hidden') + '>' + esc(o.custom.join(', ')) + '</textarea></div>' : '');
    I18N.applyStatic($('#lobby'));
  }
  function end(v) {
    var w = v.win, mine = v.team === w.team, t = v.coop ? (mine ? T('Rotta completata!') : T('Il mare ha vinto')) : T('Vince la {c}!', { c: nm(w.team) });
    var opened = [0, 0], clues = [0, 0]; v.log.forEach(function (e) { if (e.k === 'open' && e.by && e.c === e.t) opened[e.t]++; if (e.k === 'clue') clues[e.t]++; });
    var row = function (i) { return '<tr class="' + TCOL[i] + (i === w.team ? ' win' : '') + '"><th>' + IC[TCOL[i]] + ' ' + (v.coop && !crew(v, i).length ? T('Ciurma fantasma') : nm(i)) + '</th><td>' + clues[i] + '</td><td>' + opened[i] + '</td><td>' + v.left[i] + '</td></tr>'; };
    return { title: t, html: '<p class="center">' + (w.how === 'kraken' ? T('Il Kraken ha affondato la nave avversaria: la {c} vince subito.', { c: v.coop && !crew(v, w.team).length ? T('Ciurma fantasma') : nm(w.team) }) : T('Tutte le isole della {c} sono state trovate.', { c: v.coop && !crew(v, w.team).length ? T('Ciurma fantasma') : nm(w.team) })) + '</p>' +
      '<table class="endt"><thead><tr><th></th><td>' + T('Indizi') + '</td><td>' + T('Trovate') + '</td><td>' + T('Mancanti') + '</td></tr></thead><tbody>' + row(0) + row(1) + '</tbody></table>' + (v.coop || v.solo ? '' : '<p class="center hint">' + T('Partite vinte in questa serata') + ': ' + nm(0) + ' ' + v.tally[0] + ' · ' + nm(1) + ' ' + v.tally[1] + '</p>') };
  }

  window.addEventListener('DOMContentLoaded', function () { A = window.PartyApp({
    id: 'rotte', name: 'Rotte Segrete', hero0: 'capitana', game: window.RotteGame, hero: '<img src="art/hub/rotte.webp" alt="">',
    tagline: 'Venticinque isole, due ciurme e una carta segreta. Il timoniere dice una sola parola: la sua ciurma deve capire quali isole intende, senza svegliare il Kraken.',
    legal: 'Gioco di parole a squadre fatto in casa, con regole, personaggi e disegni propri.', emotes: ['⛵', '🐙', '🌟', '👏', '😂', '🤔', '😱', '🤦'], rules: window.ROTTE_RULES,
    transient: ['#ovLog'],
    lobby: '<div id="soloNote" class="note" hidden>Un solo telefono: passatelo di mano in mano. I timonieri tengono premuto un pulsante per vedere la carta segreta, poi lo rimettono al centro.</div>' +
      '<div id="teams"><div class="teamhead"><h3>Le ciurme <span class="count" id="lobbyCount"></span></h3><button class="btn ghost small" data-a="mix" id="mixBtn">Mescola le squadre</button></div><div class="teamcols"><div class="tc a"><h4>' + IC.a + '<span>Ciurma Alba</span></h4><ul class="plist" id="teamA"></ul></div><div class="tc l"><h4>' + IC.l + '<span>Ciurma Luna</span></h4><ul class="plist" id="teamL"></ul></div></div>' +
      '<ul class="plist" id="teamT"></ul><button class="btn ghost small" data-a="team" data-t="2" id="tableBtn">Usa questo dispositivo come schermo al centro del tavolo</button><p class="note" id="coopNote" hidden>Una ciurma è vuota: si gioca insieme contro il mare. Alla fine di ogni vostro turno la ciurma fantasma scopre un\'isola: trovate le vostre prima che finisca.</p></div>' +
      '<div id="optBox"></div>',
    board: '<div class="rz"><div id="crewA"></div><div class="mid"><div id="status" class="rstat"></div><div id="isles" class="isles"></div><button id="keyBtn" class="keybtn" data-a="key"></button><button id="logMini" class="logmini" data-a="log" aria-label="Diario di bordo"></button><div id="bottom"></div></div><div id="crewL"></div><aside id="log"></aside></div>',
    overlays: '<div class="overlay side" id="ovLog" hidden><div class="sheet side sheet-paper" role="dialog" aria-label="Diario di bordo"><button class="x" data-a="close" aria-label="Chiudi">×</button><h2>Diario di bordo</h2><div id="logFull" class="log"></div></div></div>',
    init: function (a) {
      A = a; $ = A.$; esc = A.esc; S = A.S;
      var set = function (x) { return function (e) { if (!S.view || !S.view.solo || !e.target.closest('#keyBtn')) return; if (x) e.preventDefault(); if (L.peek === x) return; L.peek = x; S.view && A.redraw(); }; };
      var off = function () { if (L.peek) { L.peek = false; if (S.view && S.view.phase !== 'lobby') A.redraw(); } };
      document.addEventListener('pointerdown', set(true)); ['pointerup', 'pointercancel', 'blur'].forEach(function (n) { window.addEventListener(n, off); });
      document.addEventListener('contextmenu', function (e) { if (e.target.closest('#keyBtn')) e.preventDefault(); });
      document.addEventListener('change', function (e) {
        if (e.target.id === 'useCustom') A.setOpt('useCustom', e.target.checked);
        if (e.target.id === 'customWords') A.setOpt('custom', e.target.value.split(/[,;\n]+/));
      });
    },
    newGame: function () {}, render: render, renderLobby: lobby, end: end, reset: function () { L.sel = null; L.peek = false; },
    stats: function (v) { if (v.team > 1) return null; var w = v.win.team === v.team, f = v.log.filter(function (e) { return e.k === 'open' && e.t === v.team && e.c === v.team && e.by; }).length; return { score: f, place: w ? 1 : 2, extra: { cap: v.cap ? 1 : 0, capWins: v.cap && w ? 1 : 0, kraken: !w && v.win.how === 'kraken' ? 1 : 0 } }; },
    submit: function (f) { if (f.id === 'clueForm') { A.move({ t: 'clue', w: $('#clueIn').value.trim(), n: L.num }); document.activeElement && document.activeElement.blur(); } },
    actions: function () { return {
      isle: function (b) { var i = +b.dataset.i, v = S.view, me = v.players[v.me].pid, has = (v.marks[i] || []).indexOf(me) >= 0; if (L.sel === i) { L.sel = null; if (has) return A.move({ t: 'mark', i: i }); } else { L.sel = i; if (!has && !v.solo) return A.move({ t: 'mark', i: i }); } A.redraw(); },
      openIsle: function () { var i = L.sel; if (i === null) return; L.sel = null; A.move({ t: 'open', i: i }); }, stop: function () { A.move({ t: 'stop' }); }, helm: function () { A.move({ t: 'helm' }); },
      num: function (b) { L.num = +b.dataset.n; A.$$('.nums button').forEach(function (x) { x.classList.toggle('sel', x === b); }); },
      key: function () { if (S.view.solo) return; L.hide = !L.hide; A.redraw(); }, showEnd: function () { $('#ovEnd').hidden = false; },
      log: function () { $('#logFull').innerHTML = $('#log').innerHTML; A.open('#ovLog'); var o = $('#logFull ol'); o.scrollTop = o.scrollHeight; },
      team: function (b) { A.send({ t: 'team', v: +b.dataset.t, p: b.dataset.p }); }, cap: function (b) { A.send({ t: 'cap', p: b.dataset.p }); }, mix: function () { A.send({ t: 'mix' }); }, opt: function (b) { A.setOpt(b.dataset.k, +b.dataset.v); }
    }; }
  }); });
})();
