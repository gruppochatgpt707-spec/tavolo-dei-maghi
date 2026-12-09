/* Sabbie dell'Impero: icone, stemmi delle fazioni, testo degli effetti e illustrazioni dipinte delle carte (su canvas). */
(function (root) {
  'use strict';
  var D = root.SabbieData, T = function (s, v) { return root.T ? root.T(s, v) : s.replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] != null ? v[k] : m; }); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var FCOL = { emp: '#b8322a', gil: '#c87a1e', sor: '#7a4a9a', des: '#2f7a9a', cas: '#8a2a4a', mon: '#3a7a5a', con: '#3e7d4a', com: '#b8862a', cit: '#4a5a7a', spy: '#2a2a32', none: '#7a5a3a' };
  var ICONNAME = { emp: 'Imperatore', gil: 'Gilda', sor: 'Sorellanza', des: 'Popolo delle sabbie', cas: 'Grandi Casate', mon: 'Mondi di confine', con: 'Consiglio delle Casate', com: 'Commercio', cit: 'Città', spy: 'Spia' };
  var W = 'fill="#fff6e0"';
  var ICONS = {
    /* stemmi (bianchi, su disco colorato) */
    emp: '<svg viewBox="0 0 24 24"><path ' + W + ' d="M4 17l1.5-9 4 4L12 5l2.5 7 4-4L20 17z"/><rect ' + W + ' x="4" y="18" width="16" height="2.5" rx="1"/></svg>',
    gil: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5" fill="none" stroke="#fff6e0" stroke-width="2.2"/><circle ' + W + ' cx="12" cy="12" r="3"/><path ' + W + ' d="M11 2h2v4h-2zM11 18h2v4h-2zM2 11h4v2H2zM18 11h4v2h-4z"/></svg>',
    sor: '<svg viewBox="0 0 24 24"><path ' + W + ' d="M2 12c3-5 7-7 10-7s7 2 10 7c-3 5-7 7-10 7S5 17 2 12z"/><circle cx="12" cy="12" r="3.6" fill="currentColor" style="color:#7a4a9a"/><circle ' + W + ' cx="12" cy="12" r="1.4"/></svg>',
    des: '<svg viewBox="0 0 24 24"><path fill="none" stroke="#fff6e0" stroke-width="2.2" stroke-linecap="round" d="M3 9c3-3 6 3 9 0s6 3 9 0M3 14c3-3 6 3 9 0s6 3 9 0M3 19c3-3 6 3 9 0s6 3 9 0"/></svg>',
    cas: '<svg viewBox="0 0 24 24"><path ' + W + ' d="M5 3h14v8.5c0 5-3.5 8-7 9.5-3.5-1.5-7-4.5-7-9.5z"/><path fill="#8a2a4a" d="M12 6.5l1.4 2.9 3.1.4-2.3 2.1.6 3.1L12 13.5l-2.8 1.5.6-3.1-2.3-2.1 3.1-.4z"/></svg>',
    mon: '<svg viewBox="0 0 24 24"><circle cx="9" cy="12" r="6" fill="none" stroke="#fff6e0" stroke-width="2.2"/><circle ' + W + ' cx="18" cy="7" r="3"/><circle ' + W + ' cx="17" cy="18" r="2"/><circle ' + W + ' cx="9" cy="12" r="2"/></svg>',
    con: '<svg viewBox="0 0 24 24"><path ' + W + ' d="M12 3l9 5H3z"/><path ' + W + ' d="M5 10h2.5v7H5zM10.75 10h2.5v7h-2.5zM16.5 10H19v7h-2.5zM3 18h18v2.5H3z"/></svg>',
    com: '<svg viewBox="0 0 24 24"><path ' + W + ' d="M12 2.5c3.5 5 6 8 6 11.5a6 6 0 0 1-12 0c0-3.5 2.5-6.5 6-11.5z"/><circle cx="10" cy="14" r="1.6" fill="#b8862a"/></svg>',
    cit: '<svg viewBox="0 0 24 24"><path ' + W + ' d="M3 21V11l4-3v-4h2v3l3-2 3 2V4h2v4l4 3v10h-6v-5h-6v5z"/></svg>',
    spy: '<svg viewBox="0 0 24 24"><path fill="#2a2a32" d="M2 12c3-5 7-7 10-7s7 2 10 7c-3 5-7 7-10 7S5 17 2 12z"/><circle cx="12" cy="12" r="4" fill="#e8e0ff"/><circle cx="12" cy="12" r="2" fill="#2a2a32"/></svg>',
    /* risorse e altri simboli (a colori) */
    agent: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5.5" r="3.5" fill="currentColor"/><path fill="currentColor" d="M5 22l2.5-11c.4-1.6 1.6-2.5 3-2.5h3c1.4 0 2.6.9 3 2.5L19 22z"/></svg>',
    spezia: '<svg viewBox="0 0 24 24"><path fill="#e8772a" stroke="#7a3410" stroke-width="1.2" d="M12 2.5c3.6 5 6.2 8.2 6.2 11.6a6.2 6.2 0 0 1-12.4 0C5.8 10.7 8.4 7.5 12 2.5z"/><path fill="#ffc27a" d="M9.6 12.5c.6-1.8 1.6-3.4 2.4-4.6-.4 2-.7 3.6-.4 5.2z"/></svg>',
    oro: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#f2c94c" stroke="#8a6410" stroke-width="1.4"/><circle cx="12" cy="12" r="5.6" fill="none" stroke="#b8862a" stroke-width="1.4"/><path fill="#8a6410" d="M11 8.5h2v7h-2z"/></svg>',
    acqua: '<svg viewBox="0 0 24 24"><path fill="#4ab0e0" stroke="#0e4a6a" stroke-width="1.2" d="M12 2.5c3.6 5 6.2 8.2 6.2 11.6a6.2 6.2 0 0 1-12.4 0C5.8 10.7 8.4 7.5 12 2.5z"/><path fill="#d8f4ff" d="M9 14.5c0-1.6.8-3 1.6-4.2-.2 1.8 0 3.2.6 4.6z"/></svg>',
    troop: '<svg viewBox="0 0 24 24"><path fill="#7a5a3a" stroke="#2c1c0e" stroke-width="1.2" d="M4 9l8-4.5L20 9v9l-8 4.5L4 18z"/><path fill="#a8825a" d="M4 9l8 4.5L20 9l-8-4.5z"/><path fill="none" stroke="#2c1c0e" stroke-width="1" d="M12 13.5v9"/></svg>',
    vp: '<svg viewBox="0 0 24 24"><path fill="#f2c94c" stroke="#6a1f0c" stroke-width="1.3" d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/></svg>',
    pers: '<svg viewBox="0 0 24 24"><path fill="#7ac8e0" stroke="#0e3a50" stroke-width="1.3" d="M6 3h12l4 6-10 12L2 9z"/><path fill="#e6f8ff" d="M6 3l3 6h6l3-6zM2 9h20"/></svg>',
    sword: '<svg viewBox="0 0 24 24"><path fill="#c8ccd8" stroke="#2c2c3a" stroke-width="1.1" d="M11 2h2l.5 13h-3z"/><path fill="#8a6410" d="M7 15h10v2H7zM11 17h2v4h-2z"/><circle cx="12" cy="22" r="1.4" fill="#8a6410"/></svg>',
    intrigue: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2" fill="#4a2a6a" stroke="#1a0a2a" stroke-width="1.2"/><path fill="#e8d0ff" d="M12 7l1.3 3 3 .3-2.3 2 .7 3L12 13.8 9.3 15.3l.7-3-2.3-2 3-.3z"/></svg>',
    card: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2" fill="#f6e8c8" stroke="#3a1f14" stroke-width="1.4"/><rect x="7.5" y="6" width="9" height="6" rx="1" fill="#c98e4e"/><path fill="#3a1f14" d="M8 15h8v1.4H8zM8 17.5h6v1.4H8z"/></svg>',
    worm: '<svg viewBox="0 0 24 24"><path fill="none" stroke="#7a4a2a" stroke-width="4.2" stroke-linecap="round" d="M3 20c0-8 5-14 10-14s7 4 7 8"/><path fill="none" stroke="#c08a5a" stroke-width="4.2" stroke-dasharray="1 3" d="M3 20c0-8 5-14 10-14s7 4 7 8"/><circle cx="20" cy="15" r="3" fill="#2a120a"/></svg>',
    wall: '<svg viewBox="0 0 24 24"><path fill="#8a9ab0" stroke="#2c3440" stroke-width="1.2" d="M3 8h18v13H3z"/><path fill="none" stroke="#2c3440" stroke-width="1" d="M3 12.5h18M3 17h18M9 8v4.5M15 8v4.5M6 12.5V17M12 12.5V17M18 12.5V17M9 17v4M15 17v4"/><path fill="#8a9ab0" stroke="#2c3440" stroke-width="1.2" d="M3 8V5h3v3M9 8V5h3v3M15 8V5h3v3"/></svg>',
    hooks: '<svg viewBox="0 0 24 24"><path fill="none" stroke="#5a3a2a" stroke-width="2.4" stroke-linecap="round" d="M7 3v12a4 4 0 0 0 8 0M17 3v8"/><path fill="#5a3a2a" d="M13.5 15l2.8-2 .6 3.6z"/><circle cx="7" cy="3" r="1.6" fill="#5a3a2a"/><circle cx="17" cy="3" r="1.6" fill="#5a3a2a"/></svg>',
    council: '<svg viewBox="0 0 24 24"><path fill="#3e7d4a" stroke="#1a3a20" stroke-width="1.2" d="M6 21V10a6 6 0 0 1 12 0v11z"/><path fill="#a8d0a8" d="M8.5 21v-9a3.5 3.5 0 0 1 7 0v9z"/></svg>',
    combat: '<svg viewBox="0 0 24 24"><path fill="#c8ccd8" stroke="#2c2c3a" stroke-width="1" d="M4 3l2 0 11 13-1.5 1.5zM20 3h-2L7 16l1.5 1.5z"/><path fill="#8a2a10" d="M3 18l3-3 3 3-3 3zM21 18l-3-3-3 3 3 3z"/></svg>',
    crown: '<svg viewBox="0 0 24 24"><path fill="#f2c94c" stroke="#6a4a10" stroke-width="1.2" d="M3 18l1.5-10 4.5 4.5L12 5l3 7.5L19.5 8 21 18z"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path fill="#fff2c0" stroke="#6a4a10" stroke-width="1.3" d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/></svg>',
    contract: '<svg viewBox="0 0 24 24"><path fill="#f6e8c8" stroke="#3a1f14" stroke-width="1.3" d="M6 2.5h9l4 4V21.5H6z"/><path fill="none" stroke="#3a1f14" stroke-width="1.1" d="M15 2.5v4h4M8.5 10h8M8.5 13h8M8.5 16h5"/><circle cx="16" cy="18" r="2.4" fill="#b2381f"/></svg>',
    recall: '<svg viewBox="0 0 24 24"><path fill="none" stroke="#3a1f14" stroke-width="2.2" stroke-linecap="round" d="M19 12a7 7 0 1 1-2.1-5"/><path fill="#3a1f14" d="M20 3v6h-6z"/></svg>',
    signet: '<svg viewBox="0 0 24 24"><circle cx="12" cy="14" r="6.5" fill="none" stroke="#c8962a" stroke-width="2.6"/><path fill="#b2381f" stroke="#6a1f0c" d="M8.5 4h7l1.5 3-5 3-5-3z"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path fill="#7a3a2a" d="M5 6h14l-1.4 15H6.4z"/><path fill="#3a1f14" d="M3 4h18v2H3zM9 2h6v2H9z"/><path fill="none" stroke="#f6e8c8" stroke-width="1.2" d="M9.5 9l.5 9M14.5 9l-.5 9"/></svg>',
    pug: '<svg viewBox="0 0 24 24"><path fill="#c8ccd8" stroke="#2c2c3a" d="M11 2h2l.6 12h-3.2z"/><path fill="#8a2a10" d="M7 14h10v2.2H7zM11 16h2v5h-2z"/></svg>',
    ger: '<svg viewBox="0 0 24 24"><ellipse cx="11" cy="15" rx="7" ry="5" fill="#c08a5a" stroke="#5a3a1a"/><circle cx="17" cy="10" r="3.4" fill="#c08a5a" stroke="#5a3a1a"/><ellipse cx="17.5" cy="6.5" rx="1.6" ry="3" fill="#d8a878" stroke="#5a3a1a"/><circle cx="18" cy="9.6" r=".8" fill="#2a120a"/><path fill="none" stroke="#5a3a1a" stroke-width="1.4" stroke-linecap="round" d="M4 16c-3 0-3 4 0 5"/></svg>',
    lib: '<svg viewBox="0 0 24 24"><path fill="#7a3a2a" stroke="#3a1f14" d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path fill="#f6e8c8" d="M4.5 6.2c2.5-.6 4.8-.4 6.8 1v11.2c-2-1.2-4.3-1.4-6.8-1zM19.5 6.2c-2.5-.6-4.8-.4-6.8 1v11.2c2-1.2 4.3-1.4 6.8-1z"/></svg>'
  };
  function ic(name, n, cls) {
    var b = n === undefined || n === null || n === '' ? '' : '<b>' + esc(n) + '</b>';
    return '<span class="ic ' + name + (cls ? ' ' + cls : '') + '">' + b + (ICONS[name] || '') + '</span>';
  }
  function emblem(f, size) { return '<span class="emb ' + (size || '') + '" style="--c:' + (FCOL[f] || FCOL.none) + '" title="' + esc(T(ICONNAME[f] || '')) + '">' + (ICONS[f] || '') + '</span>'; }
  function gainHTML(a) { return ['spezia', 'oro', 'acqua'].filter(function (r) { return a[r]; }).map(function (r) { return ic(r, a[r]); }).join(''); }
  function condHTML(c) {
    if (c.alliance) return ic('star', '', 'tiny') + emblem(c.alliance, 'tiny');
    if (c.inf) return emblem(c.inf[0], 'tiny') + '<b class="n">' + c.inf[1] + '+</b>';
    if (c.spies) return ic('spy', c.spies + '+', 'tiny');
    if (c.hooks) return ic('hooks', '', 'tiny');
    if (c.worm) return ic('worm', '', 'tiny');
    if (c.alliances) return ic('star', c.alliances + '+', 'tiny');
    if (c.res) return ic(c.res[0], c.res[1] + '+', 'tiny');
    return '';
  }
  function fx(list) {
    return (list || []).map(function (e) {
      var a = e[1];
      switch (e[0]) {
        case 'seq': return fx(a);
        case 'gain': return gainHTML(a);
        case 'recruit': return ic('troop', a);
        case 'draw': return ic('card', a);
        case 'intrigue': return ic('intrigue', a);
        case 'vp': return ic('vp', a);
        case 'pers': return ic('pers', a);
        case 'sword': return ic('sword', a);
        case 'inf': return a === 'any' ? '<span class="anyf">' + D.FACTIONS.map(function (f) { return emblem(f, 'tiny'); }).join('') + '</span><b class="up">+' + e[2] + '</b>' : emblem(a, 'small') + '<b class="up">+' + e[2] + '</b>';
        case 'spy': return ic('spy');
        case 'trash': return ic('trash');
        case 'trashSelf': return ic('trash', '', 'self');
        case 'steal': return '<span class="tx">' + esc(T('ruba')) + '</span>' + ic('intrigue');
        case 'worm': return ic('worm', a);
        case 'hooks': return ic('hooks');
        case 'wall': return ic('wall', '×');
        case 'pay': return '<span class="pay">' + gainHTML(a) + '<i>→</i>' + fx(e[2]) + '</span>';
        case 'choice': return '<span class="or">' + e.slice(1).map(fx).join('<i>' + esc(T('o')) + '</i>') + '</span>';
        case 'if': return '<span class="cond">' + condHTML(a) + '<i>:</i>' + fx(e[2]) + (e[3] ? '<i>' + esc(T('altrimenti')) + '</i>' + fx(e[3]) : '') + '</span>';
        case 'bond': return '<span class="cond bond">' + emblem('des', 'tiny') + emblem('des', 'tiny') + '<i>:</i>' + fx(a) + '</span>';
        case 'deploy': return '<span class="tx">→</span>' + ic('troop', a);
        case 'retreat': return '<span class="tx">←</span>' + ic('troop', a);
        case 'killOpp': return '<span class="tx">' + esc(T('−1 truppa avversaria')) + '</span>';
        case 'recallAgent': return ic('recall') + ic('agent');
        case 'recallSpy': return '<span class="pay">' + ic('recall') + ic('spy') + '<i>→</i>' + fx(a) + '</span>';
        case 'contract': return ic('contract');
        case 'signet': return ic('signet');
        case 'council': return ic('council');
        case 'swapIntrigue': return '<span class="tx">' + esc(T('cambia')) + '</span>' + ic('intrigue');
        case 'thirdAgent': return ic('agent', '+1');
        case 'assembly': return '<span class="tx">' + esc(T('a fine turno')) + '</span>' + ic('pers', 1);
        case 'bonusSpice': return '<span class="tx">' + esc(T('bonus')) + '</span>' + ic('spezia');
        case 'harvest': return '<span class="or">' + ic('spezia', a) + '<i>' + esc(T('o')) + '</i>' + ic('hooks', '', 'tiny') + ic('worm', e[2]) + '</span>';
        case '_spice': return ic('spezia', a);
        case 'refuge': return '<span class="or">' + ic('hooks') + ic('troop', 1) + ic('acqua', 1) + '<i>' + esc(T('o')) + '</i>' + ic('acqua', 1) + ic('wall', '×') + '</span>';
        case 'reinforce': return '<span class="tx">' + esc(T('agli alleati')) + '</span>' + ic('troop', a);
        case 'trade': return '<span class="tx">⇄ ' + esc(T('scambio')) + '</span>';
        case 'team': return '<span class="cond">' + ic('agent', '×3', 'tiny') + '<i>:</i>' + fx(a) + '</span>';
        case 'throne': return '<span class="tx">' + esc(T('fila del trono')) + '</span>' + ic('card');
      }
      return '';
    }).join('');
  }
  var RESNAME = { spezia: 'spezia', oro: 'oro', acqua: 'acqua' };
  function costText(c) { return ['spezia', 'oro', 'acqua'].filter(function (r) { return c && c[r]; }).map(function (r) { return c[r] + ' ' + T(RESNAME[r]); }).join(', '); }
  function condText(c) {
    if (c.alliance) return T('se hai l\'alleanza con {f}', { f: T(D.FAC[c.alliance].name) });
    if (c.inf) return T('se hai almeno {n} di influenza con {f}', { n: c.inf[1], f: T(D.FAC[c.inf[0]].name) });
    if (c.spies) return T('se hai almeno {n} spie sul tavolo', { n: c.spies });
    if (c.hooks) return T('se hai gli Arpioni');
    if (c.worm) return T('se hai un verme nel conflitto');
    if (c.alliances) return T('se hai almeno {n} alleanze', { n: c.alliances });
    if (c.res) return T('se hai almeno {n} {r}', { n: c.res[1], r: T(RESNAME[c.res[0]]) });
    return '';
  }
  function fxText(list) {
    return (list || []).map(function (e) {
      var a = e[1];
      switch (e[0]) {
        case 'seq': return fxText(a);
        case 'gain': return T('ottieni {x}', { x: costText(a) });
        case 'recruit': return a === 1 ? T('recluta una truppa') : T('recluta {n} truppe', { n: a });
        case 'draw': return a === 1 ? T('pesca una carta') : T('pesca {n} carte', { n: a });
        case 'intrigue': return a === 1 ? T('pesca un intrigo') : T('pesca {n} intrighi', { n: a });
        case 'vp': return a === 1 ? T('un punto vittoria') : T('{n} punti vittoria', { n: a });
        case 'pers': return T('{n} persuasione', { n: a });
        case 'sword': return T('{n} di forza in battaglia', { n: a });
        case 'inf': return a === 'any' ? T('+{n} influenza con una fazione a scelta', { n: e[2] }) : T('+{n} influenza con {f}', { n: e[2], f: T(D.FAC[a].short) });
        case 'spy': return T('piazza una spia');
        case 'trash': return T('puoi eliminare una carta');
        case 'trashSelf': return T('elimina questa carta');
        case 'steal': return T('chi ha 4 o più intrighi te ne dà uno a caso');
        case 'worm': return a === 1 ? T('evoca un verme (servono gli Arpioni)') : T('evoca {n} vermi (servono gli Arpioni)', { n: a });
        case 'hooks': return T('prendi gli Arpioni');
        case 'wall': return T('puoi abbattere il Bastione');
        case 'pay': return T('puoi pagare {c} per: {x}', { c: costText(a), x: fxText(e[2]) });
        case 'choice': return T('scegli: {x}', { x: e.slice(1).map(fxText).join(' ' + T('oppure') + ' ') });
        case 'if': return condText(a) + ': ' + fxText(e[2]) + (e[3] ? '; ' + T('altrimenti') + ' ' + fxText(e[3]) : '');
        case 'bond': return T('legame del deserto (un\'altra carta del Popolo in gioco)') + ': ' + fxText(a);
        case 'deploy': return T('schiera fino a {n} truppe dalla guarnigione', { n: a });
        case 'retreat': return T('ritira fino a {n} truppe nella guarnigione', { n: a });
        case 'killOpp': return T('un avversario perde una truppa nel conflitto');
        case 'recallAgent': return T('richiama un altro tuo agente');
        case 'recallSpy': return T('puoi richiamare una spia per: {x}', { x: fxText(a) });
        case 'contract': return T('prendi un contratto (senza il modulo: 2 oro)');
        case 'signet': return T('abilità del sigillo del tuo leader');
        case 'council': return T('prima volta: un seggio nell\'Alto Consiglio (+2 persuasione a ogni rivelazione); poi: 2 spezia, un intrigo e 3 truppe');
        case 'swapIntrigue': return T('puoi scartare un intrigo per pescarne un altro');
        case 'thirdAgent': return T('ottieni il terzo agente, da subito');
        case 'assembly': return T('nel turno di rivelazione: +1 persuasione');
        case 'bonusSpice': return T('prendi la spezia accumulata qui');
        case 'harvest': return T('raccogli {n} spezia oppure, con gli Arpioni, evoca {w} vermi', { n: a, w: e[2] });
        case '_spice': return T('raccogli {n} spezia', { n: a });
        case 'refuge': return T('scegli: Arpioni, una truppa e 1 acqua; oppure 1 acqua e puoi abbattere il Bastione');
        case 'reinforce': return T('recluta {n} truppe per gli alleati della tua squadra, divise come vuoi; possono andare subito nel conflitto', { n: a });
        case 'trade': return T('scambio con un compagno di squadra: ognuno può dare all\'altro un solo tipo di bene (spezia, oro, acqua o intrighi)');
        case 'team': return T('ogni membro della tua squadra: {x}', { x: fxText(a) });
        case 'throne': return T('puoi spostare una carta dalla fila dell\'Impero alla Fila del trono, che solo la squadra imperiale può comprare');
      }
      return '';
    }).filter(Boolean).join(', ');
  }
  /* unisce i guadagni di risorse in una sola voce (per mostrare il totale) */
  function mergeGains(list) {
    var out = [], g = null;
    (list || []).forEach(function (e) {
      if (e[0] === 'gain') { if (!g) { g = {}; out.push(['gain', g]); } Object.keys(e[1]).forEach(function (r) { g[r] = (g[r] || 0) + e[1][r]; }); }
      else out.push(e);
    });
    return out;
  }

  /* ---------- Illustrazioni delle carte ---------- */
  var CARD = {}; D.STARTER.concat(D.RESERVE, D.IMPERIUM, D.CMD_CARDS || []).forEach(function (c) { CARD[c.id] = c; });
  var SKY = {
    emp: ['#3a1220', '#a83a2a', '#f0a060'], gil: ['#2a1a10', '#b86a20', '#f6c870'], sor: ['#1e1030', '#6a3a8a', '#e0a0a0'],
    des: ['#0e2030', '#2f6a8a', '#f0c080'], none: ['#241a44', '#a84a3a', '#f6cf8a']
  };
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var x = seed || 1; return function () { x = (x * 16807) % 2147483647; return x / 2147483647; }; }
  var imgCache = {};
  function loadImg(src, cb) {
    var c = imgCache[src];
    if (c && c.ok) { cb(c.img); return; }
    if (c) { c.wait.push(cb); return; }
    var im = new Image(); c = imgCache[src] = { img: im, ok: false, wait: [cb] };
    im.onload = function () { c.ok = true; c.wait.forEach(function (f) { f(im); }); c.wait = []; };
    im.onerror = function () { c.wait = []; };
    im.src = src;
  }
  function backdrop(x, w, h, fac, R) {
    var s = SKY[fac] || SKY.none, gr = x.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, s[0]); gr.addColorStop(0.55, s[1]); gr.addColorStop(1, s[2]);
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    /* stelle e due lune */
    x.fillStyle = 'rgba(255,244,216,.7)';
    for (var i = 0; i < 7; i++) { x.beginPath(); x.arc(R() * w, R() * h * 0.35, 0.6 + R() * 0.7, 0, 7); x.fill(); }
    var mx = w * (0.62 + R() * 0.28), my = h * (0.16 + R() * 0.1);
    x.fillStyle = 'rgba(246,231,200,.9)'; x.beginPath(); x.arc(mx, my, h * 0.11, 0, 7); x.fill();
    x.fillStyle = 'rgba(234,220,192,.75)'; x.beginPath(); x.arc(mx + h * 0.2, my - h * 0.06, h * 0.05, 0, 7); x.fill();
    /* dune su tre piani */
    var cols = ['#d9884a', '#c06a34', '#a8542a'];
    cols.forEach(function (c, k) {
      var base = h * (0.62 + k * 0.12);
      x.fillStyle = c; x.beginPath(); x.moveTo(0, h);
      x.lineTo(0, base);
      for (var t = 0; t <= 4; t++) { var px = w * t / 4, py = base + Math.sin(t * 1.7 + k + R() * 2) * h * 0.06; x.quadraticCurveTo(px - w / 8, py - h * 0.05, px, py); }
      x.lineTo(w, h); x.closePath(); x.fill();
    });
  }
  function glow(x, cx, cy, r, col) { var g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
  function motif(x, w, h, kind, R) {
    var cx = w / 2, cy = h * 0.52;
    x.save(); x.lineJoin = 'round'; x.lineCap = 'round';
    switch (kind) {
      case 'talk':
        x.fillStyle = '#f6ead0'; x.strokeStyle = '#3a1f14'; x.lineWidth = 2;
        [[cx - 16, cy - 8, 22, 14], [cx + 14, cy + 4, 18, 11]].forEach(function (b, i) { x.beginPath(); x.ellipse(b[0], b[1], b[2], b[3], 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(b[0] + (i ? 6 : -6), b[1] + b[3] - 2); x.lineTo(b[0] + (i ? 14 : -16), b[1] + b[3] + 9); x.lineTo(b[0] + (i ? 1 : -1), b[1] + b[3] - 1); x.fill(); });
        break;
      case 'dagger': case 'pug':
        glow(x, cx, cy, 34, 'rgba(255,240,200,.45)');
        x.fillStyle = '#e8ecf4'; x.strokeStyle = '#2c2c3a'; x.lineWidth = 1.4;
        x.beginPath(); x.moveTo(cx, cy - 34); x.lineTo(cx + 5, cy + 6); x.lineTo(cx - 5, cy + 6); x.closePath(); x.fill(); x.stroke();
        x.fillStyle = '#8a6410'; x.fillRect(cx - 14, cy + 6, 28, 5); x.fillRect(cx - 3, cy + 11, 6, 14);
        x.fillStyle = '#b2381f'; x.beginPath(); x.arc(cx, cy + 27, 4, 0, 7); x.fill();
        break;
      case 'scroll':
        x.fillStyle = '#f2e2bc'; x.strokeStyle = '#5a3a1a'; x.lineWidth = 1.6;
        x.fillRect(cx - 26, cy - 18, 52, 36); x.strokeRect(cx - 26, cy - 18, 52, 36);
        x.fillStyle = '#c8a070'; [-1, 1].forEach(function (s) { x.beginPath(); x.ellipse(cx + s * 28, cy, 5, 20, 0, 0, 7); x.fill(); x.stroke(); });
        x.strokeStyle = '#7a5a3a'; x.lineWidth = 1; for (var l = -10; l <= 10; l += 5) { x.beginPath(); x.moveTo(cx - 18, cy + l); x.lineTo(cx + 18, cy + l); x.stroke(); }
        x.fillStyle = '#b2381f'; x.beginPath(); x.arc(cx + 14, cy + 12, 5, 0, 7); x.fill();
        break;
      case 'planet':
        var pg = x.createRadialGradient(cx - 10, cy - 10, 4, cx, cy, 30); pg.addColorStop(0, '#f6c88a'); pg.addColorStop(1, '#a8542a');
        x.fillStyle = pg; x.beginPath(); x.arc(cx, cy - 4, 28, 0, 7); x.fill();
        x.strokeStyle = 'rgba(90,40,20,.45)'; x.lineWidth = 2; for (var k = -2; k <= 2; k++) { x.beginPath(); x.ellipse(cx, cy - 4 + k * 9, 26 - Math.abs(k) * 4, 2.5, 0, 0, 7); x.stroke(); }
        break;
      case 'city':
        x.fillStyle = '#3a2a3a';
        for (var b = -4; b <= 4; b++) { var bh = 14 + R() * 26, bw = 9; x.fillRect(cx + b * 10 - bw / 2, h * 0.7 - bh, bw, bh); if (R() < 0.5) { x.beginPath(); x.arc(cx + b * 10, h * 0.7 - bh, bw / 2, Math.PI, 0); x.fill(); } }
        x.fillStyle = '#ffd890'; for (var wdw = 0; wdw < 14; wdw++) x.fillRect(cx - 40 + R() * 80, h * 0.7 - 6 - R() * 26, 2, 2.5);
        break;
      case 'hands':
        x.fillStyle = '#c08a5a'; x.strokeStyle = '#5a3a1a'; x.lineWidth = 1.6;
        x.beginPath(); x.ellipse(cx - 14, cy + 4, 20, 9, -0.3, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#d8a878'; x.beginPath(); x.ellipse(cx + 14, cy, 20, 9, 0.3, 0, 7); x.fill(); x.stroke();
        break;
      case 'ring': case 'signet':
        glow(x, cx, cy, 36, 'rgba(255,220,140,.55)');
        x.strokeStyle = '#d8a83a'; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy + 6, 16, 0, 7); x.stroke();
        x.fillStyle = '#b2381f'; x.strokeStyle = '#6a1f0c'; x.lineWidth = 1.4; x.beginPath(); x.ellipse(cx, cy - 12, 10, 7, 0, 0, 7); x.fill(); x.stroke();
        break;
      case 'road':
        x.fillStyle = '#e8d0a0'; x.beginPath(); x.moveTo(cx - 8, h * 0.45); x.lineTo(cx + 8, h * 0.45); x.lineTo(cx + 34, h); x.lineTo(cx - 34, h); x.fill();
        x.strokeStyle = '#a8784a'; x.setLineDash([4, 5]); x.lineWidth = 2; x.beginPath(); x.moveTo(cx, h * 0.47); x.lineTo(cx, h); x.stroke(); x.setLineDash([]);
        break;
      case 'spice':
        for (var sp = 0; sp < 40; sp++) { var a = R() * 7, r = R() * 30; x.fillStyle = 'rgba(' + (220 + R() * 30 | 0) + ',' + (100 + R() * 60 | 0) + ',30,' + (0.5 + R() * 0.5) + ')'; x.beginPath(); x.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.7, 1.5 + R() * 3, 0, 7); x.fill(); }
        glow(x, cx, cy, 30, 'rgba(255,180,80,.45)');
        break;
      case 'coins':
        for (var cn = 0; cn < 6; cn++) { var ox = cx - 20 + (cn % 3) * 18, oy = cy + 12 - Math.floor(cn / 3) * 12; x.fillStyle = '#f2c94c'; x.strokeStyle = '#8a6410'; x.lineWidth = 1.4; x.beginPath(); x.ellipse(ox, oy, 9, 5, 0, 0, 7); x.fill(); x.stroke(); }
        break;
      case 'throne':
        x.fillStyle = '#7a1a14'; x.strokeStyle = '#2c0c08'; x.lineWidth = 1.5;
        x.fillRect(cx - 14, cy - 26, 28, 30); x.strokeRect(cx - 14, cy - 26, 28, 30);
        x.fillStyle = '#d8a83a'; x.fillRect(cx - 20, cy + 4, 40, 8); x.fillRect(cx - 18, cy + 12, 5, 14); x.fillRect(cx + 13, cy + 12, 5, 14);
        x.beginPath(); x.moveTo(cx - 14, cy - 26); x.lineTo(cx, cy - 38); x.lineTo(cx + 14, cy - 26); x.fill();
        break;
      case 'eye':
        x.fillStyle = '#f6ead0'; x.beginPath(); x.moveTo(cx - 34, cy); x.quadraticCurveTo(cx, cy - 26, cx + 34, cy); x.quadraticCurveTo(cx, cy + 26, cx - 34, cy); x.fill();
        x.fillStyle = '#3a5aa8'; x.beginPath(); x.arc(cx, cy, 11, 0, 7); x.fill(); x.fillStyle = '#0a0a14'; x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.fill();
        x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + 3, cy - 3, 2, 0, 7); x.fill();
        break;
      case 'ship':
        x.fillStyle = '#4a4a5a'; x.strokeStyle = '#1a1a24'; x.lineWidth = 1.4;
        x.beginPath(); x.ellipse(cx, cy - 10, 40, 10, 0, 0, 7); x.fill(); x.stroke();
        x.fillStyle = '#8a8aa0'; x.beginPath(); x.ellipse(cx, cy - 14, 18, 5, 0, 0, 7); x.fill();
        glow(x, cx, cy + 4, 22, 'rgba(255,220,160,.5)');
        break;
      case 'fold':
        x.strokeStyle = '#ffe2a6'; x.lineWidth = 2.4;
        x.beginPath(); for (var t2 = 0; t2 < 40; t2++) { var aa = t2 * 0.45, rr = 2 + t2 * 0.8; x.lineTo(cx + Math.cos(aa) * rr, cy - 4 + Math.sin(aa) * rr * 0.7); } x.stroke();
        break;
      case 'scale':
        x.strokeStyle = '#3a2a1a'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(cx, cy - 26); x.lineTo(cx, cy + 22); x.moveTo(cx - 26, cy - 16); x.lineTo(cx + 26, cy - 16); x.stroke();
        x.fillStyle = '#d8a83a'; [-1, 1].forEach(function (s) { x.beginPath(); x.moveTo(cx + s * 26, cy - 16); x.lineTo(cx + s * 34, cy + 2); x.lineTo(cx + s * 18, cy + 2); x.fill(); });
        break;
      case 'voice':
        x.strokeStyle = '#f0d8ff'; x.lineWidth = 2.4;
        for (var vw = 1; vw <= 4; vw++) { x.globalAlpha = 1 - vw * 0.18; x.beginPath(); x.arc(cx - 20, cy, vw * 10, -0.7, 0.7); x.stroke(); }
        x.globalAlpha = 1;
        break;
      case 'candle':
        glow(x, cx, cy - 20, 30, 'rgba(255,220,140,.6)');
        x.fillStyle = '#f2e8d0'; x.fillRect(cx - 6, cy - 12, 12, 34);
        x.fillStyle = '#ffc04a'; x.beginPath(); x.ellipse(cx, cy - 20, 4, 8, 0, 0, 7); x.fill();
        break;
      case 'web':
        x.strokeStyle = 'rgba(240,228,255,.85)'; x.lineWidth = 1.2;
        for (var sw = 0; sw < 8; sw++) { var an = sw * Math.PI / 4; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(an) * 34, cy + Math.sin(an) * 26); x.stroke(); }
        for (var ring = 1; ring <= 3; ring++) { x.beginPath(); for (var s2 = 0; s2 <= 8; s2++) { var an2 = s2 * Math.PI / 4; x.lineTo(cx + Math.cos(an2) * ring * 11, cy + Math.sin(an2) * ring * 8.5); } x.stroke(); }
        break;
      case 'worm':
        x.strokeStyle = '#6a3a20'; x.lineWidth = 16;
        x.beginPath(); x.moveTo(cx - 44, h); x.bezierCurveTo(cx - 30, cy - 40, cx + 16, cy - 40, cx + 28, cy + 6); x.stroke();
        x.strokeStyle = 'rgba(200,140,90,.6)'; x.lineWidth = 16; x.setLineDash([2, 6]); x.stroke(); x.setLineDash([]);
        x.fillStyle = '#2a120a'; x.beginPath(); x.arc(cx + 29, cy + 10, 10, 0, 7); x.fill();
        x.fillStyle = '#e8d8c0'; for (var th = 0; th < 8; th++) { var ta = th * Math.PI / 4; x.beginPath(); x.arc(cx + 29 + Math.cos(ta) * 8, cy + 10 + Math.sin(ta) * 8, 1.4, 0, 7); x.fill(); }
        break;
      case 'rock':
        x.fillStyle = '#5a3a2a'; x.beginPath(); x.moveTo(cx - 44, h * 0.8); x.lineTo(cx - 24, cy - 18); x.lineTo(cx - 4, cy - 6); x.lineTo(cx + 12, cy - 28); x.lineTo(cx + 44, h * 0.8); x.fill();
        x.fillStyle = 'rgba(255,220,160,.25)'; x.beginPath(); x.moveTo(cx - 24, cy - 18); x.lineTo(cx - 4, cy - 6); x.lineTo(cx - 14, h * 0.8); x.fill();
        break;
      case 'drum':
        x.fillStyle = '#8a5a2a'; x.strokeStyle = '#3a1f0e'; x.lineWidth = 1.6;
        x.fillRect(cx - 18, cy - 8, 36, 26); x.strokeRect(cx - 18, cy - 8, 36, 26);
        x.fillStyle = '#e8d0a0'; x.beginPath(); x.ellipse(cx, cy - 8, 18, 6, 0, 0, 7); x.fill(); x.stroke();
        x.strokeStyle = 'rgba(255,240,200,.7)'; for (var dw = 1; dw <= 2; dw++) { x.beginPath(); x.arc(cx, cy - 8, 18 + dw * 8, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
        break;
      case 'water':
        var wg = x.createLinearGradient(0, cy - 30, 0, cy + 24); wg.addColorStop(0, '#9ae0ff'); wg.addColorStop(1, '#2a7ab0');
        x.fillStyle = wg; x.beginPath(); x.moveTo(cx, cy - 30); x.bezierCurveTo(cx + 22, cy - 2, cx + 18, cy + 22, cx, cy + 22); x.bezierCurveTo(cx - 18, cy + 22, cx - 22, cy - 2, cx, cy - 30); x.fill();
        x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(cx - 6, cy + 4, 3, 7, 0.3, 0, 7); x.fill();
        break;
      case 'gear':
        x.fillStyle = '#7a7a8a'; x.strokeStyle = '#2a2a34'; x.lineWidth = 1.4;
        [[cx - 10, cy, 16], [cx + 16, cy - 12, 10]].forEach(function (gg) { x.beginPath(); for (var tt = 0; tt < 24; tt++) { var ga = tt * Math.PI / 12, gr2 = gg[2] + (tt % 2 ? 0 : 4); x.lineTo(gg[0] + Math.cos(ga) * gr2, gg[1] + Math.sin(ga) * gr2); } x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#3a3a44'; x.beginPath(); x.arc(gg[0], gg[1], gg[2] * 0.35, 0, 7); x.fill(); x.fillStyle = '#7a7a8a'; });
        break;
      case 'books':
        ['#7a2a1a', '#2a4a6a', '#3e6a3a', '#6a4a1a'].forEach(function (c, i) { x.fillStyle = c; x.fillRect(cx - 26 + i * 13, cy - 20 + (i % 2) * 4, 11, 40 - (i % 2) * 4); x.fillStyle = '#d8a83a'; x.fillRect(cx - 26 + i * 13, cy - 12, 11, 2); });
        break;
      case 'mask':
        x.fillStyle = '#f2e8e0'; x.strokeStyle = '#2a1a2a'; x.lineWidth = 1.6;
        x.beginPath(); x.moveTo(cx - 28, cy - 10); x.quadraticCurveTo(cx, cy - 24, cx + 28, cy - 10); x.quadraticCurveTo(cx + 24, cy + 14, cx, cy + 20); x.quadraticCurveTo(cx - 24, cy + 14, cx - 28, cy - 10); x.fill(); x.stroke();
        x.fillStyle = '#2a1a2a'; x.beginPath(); x.ellipse(cx - 11, cy - 4, 7, 4, 0.2, 0, 7); x.fill(); x.beginPath(); x.ellipse(cx + 11, cy - 4, 7, 4, -0.2, 0, 7); x.fill();
        break;
      case 'caravan':
        x.fillStyle = '#3a2418';
        for (var cm = 0; cm < 4; cm++) { var bx = cx - 40 + cm * 26, by = h * 0.68; x.beginPath(); x.ellipse(bx, by - 8, 9, 5, 0, 0, 7); x.fill(); x.beginPath(); x.arc(bx - 2, by - 14, 4, 0, 7); x.fill(); x.fillRect(bx - 7, by - 4, 2, 8); x.fillRect(bx + 5, by - 4, 2, 8); x.beginPath(); x.moveTo(bx + 8, by - 10); x.lineTo(bx + 14, by - 18); x.lineWidth = 3; x.strokeStyle = '#3a2418'; x.stroke(); }
        break;
      default:
        glow(x, cx, cy, 30, 'rgba(255,230,180,.5)');
    }
    x.restore();
  }
  function portrait(x, w, h, id, done) {
    var src = 'art/avatars/' + id + '.webp';
    loadImg(src, function (im) {
      var r = h * 0.4, cx = w / 2, cy = h * 0.5;
      x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.clip();
      x.drawImage(im, cx - r, cy - r, r * 2, r * 2); x.restore();
      x.strokeStyle = 'rgba(255,240,210,.9)'; x.lineWidth = 2.5; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke();
      if (done) done();
    });
  }
  function cardArt(cv, id) {
    var c = CARD[id], x = cv.getContext('2d'), w = cv.width, h = cv.height, R = rng(hash(id) % 2147483646 + 1);
    backdrop(x, w, h, (c && c.fac) || 'none', R);
    var kind = (c && c.art) || 'spice';
    if (kind.indexOf('p:') === 0) {
      /* sagoma di riserva mentre il ritratto si carica */
      x.fillStyle = 'rgba(42,20,10,.5)'; x.beginPath(); x.arc(w / 2, h * 0.5, h * 0.4, 0, 7); x.fill();
      portrait(x, w, h, kind.slice(2));
    } else motif(x, w, h, kind, R);
  }
  function paintArts(scope) {
    Array.prototype.forEach.call((scope || document).querySelectorAll('canvas[data-art]:not([data-painted])'), function (cv) {
      cv.setAttribute('data-painted', '1');
      try { cardArt(cv, cv.getAttribute('data-art')); } catch (e) {}
    });
  }
  function cardHTML(id, o) {
    o = o || {};
    var c = CARD[id]; if (!c) return '';
    var icons = c.icons.length ? c.icons.map(function (k) { return emblem(k, 'agent'); }).join('') : '<i class="noag">' + esc(T('solo rivelazione')) + '</i>';
    return '<div class="scard f-' + (c.fac || 'none') + (o.cls ? ' ' + o.cls : '') + '" data-card="' + id + '"' + (o.attrs || '') + '>' +
      '<div class="sc-head">' + (c.cost ? '<span class="sc-cost">' + c.cost + '</span>' : '') + '<b class="sc-name">' + esc(T(c.name)) + '</b></div>' +
      '<div class="sc-art"><canvas data-art="' + id + '" width="160" height="96"></canvas>' + (c.fac ? emblem(c.fac, 'facmark') : '') + '</div>' +
      '<div class="sc-icons">' + icons + '</div>' +
      (c.agent ? '<div class="sc-box ag"><i class="lbl">' + ICONS.agent + '</i>' + fx(c.agent) + '</div>' : '') +
      (c.reveal ? '<div class="sc-box rv"><i class="lbl">' + ICONS.pers + '</i>' + fx(c.reveal) + '</div>' : '') +
      (c.acquire ? '<div class="sc-box aq"><i class="lbl">+</i>' + fx(c.acquire) + '</div>' : '') + '</div>';
  }
  var INTRC = {}; D.INTRIGUE.forEach(function (c) { INTRC[c.id] = c; });
  var ITYPE = { plot: 'Trama', combat: 'Combattimento', end: 'Fine partita' };
  function intrHTML(id, o) {
    o = o || {};
    var c = INTRC[id]; if (!c) return '';
    var sym = c.t === 'combat' ? ICONS.sword : c.t === 'end' ? ICONS.vp : ICONS.intrigue;
    return '<div class="icard t-' + c.t + (o.cls ? ' ' + o.cls : '') + '"' + (o.attrs || '') + '><div class="ic-head">' + sym + '<b>' + esc(T(c.name)) + '</b></div><span class="ic-t">' + esc(T(ITYPE[c.t])) + '</span><div class="ic-fx">' + fx(c.eff) + '</div></div>';
  }
  var CONFC = {}; D.CONFLICTS.forEach(function (c) { CONFC[c.id] = c; });
  var SPN = {}; D.SPACES.forEach(function (s) { SPN[s.id] = s.name; });
  function conflictHTML(id, o) {
    o = o || {};
    var c = CONFC[id]; if (!c) return '';
    var places = o.places || 3, rk = ['1°', '2°', '3°'];
    return '<div class="ccard lv' + c.lv + '"><div class="cc-head"><span class="cc-lv">' + ['I', 'II', 'III'][c.lv - 1] + '</span><b>' + esc(T(c.name)) + '</b>' + (c.icon ? ic(c.icon) : '') + '</div>' +
      (c.loc ? '<div class="cc-loc">' + ic('crown', '', 'tiny') + esc(T('Chi vince controlla: {l}', { l: T(SPN[c.loc]) })) + '</div>' : '') +
      '<ol class="cc-r">' + c.r.slice(0, places).map(function (r, i) { return '<li><i>' + rk[i] + '</i>' + fx(r) + '</li>'; }).join('') + '</ol></div>';
  }
  root.SabbieArt = { ICONS: ICONS, FCOL: FCOL, ICONNAME: ICONNAME, ic: ic, emblem: emblem, fx: fx, fxText: fxText, mergeGains: mergeGains, costText: costText, condText: condText,
    cardArt: cardArt, cardHTML: cardHTML, paintArts: paintArts, intrHTML: intrHTML, conflictHTML: conflictHTML, esc: esc };
})(typeof self !== 'undefined' ? self : this);
