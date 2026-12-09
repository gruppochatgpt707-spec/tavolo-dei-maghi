/* Duello dei Prodigi: icone (risorse, simboli, collegamenti), carte, prodigi, gettoni e illustrazioni dipinte su canvas.
   Tavolozza mediterranea: marmo, terracotta, bronzo, blu lapislazzuli, oro. */
(function (root) {
  'use strict';
  var D = root.DuelloData, T = function (s, v) { return root.T ? root.T(s, v) : String(s).replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] != null ? v[k] : m; }); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var CARD = {}, WON = {}, TOK = {};
  D.CARDS.forEach(function (c) { CARD[c.id] = c; }); D.WONDERS.forEach(function (w) { WON[w.id] = w; }); D.TOKENS.forEach(function (t) { TOK[t.id] = t; });
  var COLHEX = { brown: '#8a5a32', grey: '#7d8288', yellow: '#d9a520', red: '#b83226', blue: '#2f64b0', green: '#3c8a46', purple: '#7a4396' };
  var COLNAME = { brown: 'Materie prime', grey: 'Manufatti', yellow: 'Commercio', red: 'Militari', blue: 'Civili', green: 'Scientifici', purple: 'Gilde' };
  var RESNAME = { legno: 'legno', argilla: 'argilla', pietra: 'pietra', vetro: 'vetro', papiro: 'papiro' };
  var SCINAME = { astro: 'Sfera armillare', ruota: 'Ruota', meridiana: 'Meridiana', mortaio: 'Mortaio', squadra: 'Squadra', penna: 'Penna', bilancia: 'Bilancia' };
  var CHAINNAME = { maschera: 'Maschera', luna: 'Luna', goccia: 'Goccia', libro: 'Libro', ingranaggio: 'Ingranaggio', ferro: 'Ferro di cavallo', spada: 'Spada', torre: 'Torre', anfora: 'Anfora', colonna: 'Colonna', sole: 'Sole', cupola: 'Cupola', lira: 'Lira', lampada: 'Lampada', bersaglio: 'Bersaglio', elmo: 'Elmo', botte: 'Botte' };
  var K = 'stroke="#2a1608" stroke-width="1.3" stroke-linejoin="round"';
  var Wt = 'fill="#fff8e8"';
  var ICONS = {
    /* risorse */
    legno: '<svg viewBox="0 0 24 24"><rect x="2.5" y="8" width="16" height="9" rx="4.5" fill="#8a5a2a" ' + K + '/><path d="M6 10.5h7M5 14.5h8" stroke="#5a3414" stroke-width="1"/><ellipse cx="18.5" cy="12.5" rx="3" ry="4.5" fill="#e0b47a" ' + K + '/><ellipse cx="18.5" cy="12.5" rx="1.3" ry="2.1" fill="none" stroke="#9a6a3a" stroke-width="1"/></svg>',
    argilla: '<svg viewBox="0 0 24 24"><path d="M2.5 12.5h10v6h-10zM11.5 12.5h10v6h-10zM7 6.5h10v6H7z" fill="#c8643a" ' + K + '/><path d="M3.5 13.6h8M12.5 13.6h8M8 7.6h8" stroke="#f0a070" stroke-width="1"/></svg>',
    pietra: '<svg viewBox="0 0 24 24"><path d="M3 18l1.6-7.4L10 6.5l7 .8 4 5.2-1 6-7.5 2z" fill="#a4a9b0" ' + K + '/><path d="M10 6.5l1.5 6.5 8.5-.5M11.5 13l-2.5 7" fill="none" stroke="#5a5e66" stroke-width="1.1"/><path d="M5.5 11l4-3" stroke="#e4e8ee" stroke-width="1.2"/></svg>',
    vetro: '<svg viewBox="0 0 24 24"><path d="M9.5 2.5h5v5.2l4.6 8.6a3.4 3.4 0 0 1-3 5.2H7.9a3.4 3.4 0 0 1-3-5.2l4.6-8.6z" fill="#7ad4ee" ' + K + '/><path d="M6.8 15h10.4" stroke="#1a6a86" stroke-width="1"/><path d="M8.2 17.5c.5-1.6 1.2-3 2-4.4" stroke="#e8fbff" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>',
    papiro: '<svg viewBox="0 0 24 24"><path d="M5 5h13v14H5z" fill="#f2dfa8" ' + K + '/><rect x="3" y="3.5" width="4" height="17" rx="2" fill="#d8b46a" ' + K + '/><rect x="17" y="3.5" width="4" height="17" rx="2" fill="#d8b46a" ' + K + '/><path d="M9 8.5h6M9 11.5h6M9 14.5h4" stroke="#8a6a3a" stroke-width="1.1"/></svg>',
    /* moneta, punti, scudo */
    coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#f2c94c" stroke="#7a5410" stroke-width="1.4"/><circle cx="12" cy="12" r="7.2" fill="none" stroke="#c8962a" stroke-width="1.1"/></svg>',
    vp: '<svg viewBox="0 0 24 24"><g fill="#3e8a4f" stroke="#173a1e" stroke-width=".9"><ellipse cx="5.2" cy="15.5" rx="1.6" ry="2.8" transform="rotate(-35 5.2 15.5)"/><ellipse cx="4" cy="10.5" rx="1.5" ry="2.7" transform="rotate(-10 4 10.5)"/><ellipse cx="5.2" cy="5.8" rx="1.4" ry="2.5" transform="rotate(25 5.2 5.8)"/><ellipse cx="18.8" cy="15.5" rx="1.6" ry="2.8" transform="rotate(35 18.8 15.5)"/><ellipse cx="20" cy="10.5" rx="1.5" ry="2.7" transform="rotate(10 20 10.5)"/><ellipse cx="18.8" cy="5.8" rx="1.4" ry="2.5" transform="rotate(-25 18.8 5.8)"/></g><path d="M7.5 20.5c-3-2-4.5-5-4.5-9M16.5 20.5c3-2 4.5-5 4.5-9" fill="none" stroke="#173a1e" stroke-width="1.2"/><circle cx="12" cy="12" r="6.6" fill="#f6e3a8" stroke="#8a6410" stroke-width="1.1"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 2.2l8.2 3v6.3c0 5.2-3.6 8.6-8.2 10.6-4.6-2-8.2-5.4-8.2-10.6V5.2z" fill="#c8372b" ' + K + '/><path d="M12 4.5l5.8 2.1v5c0 3.8-2.5 6.4-5.8 8z" fill="#e8604a"/><path d="M12 6v13" stroke="#f6d27a" stroke-width="1.6"/><path d="M7 11h10" stroke="#f6d27a" stroke-width="1.6"/></svg>',
    replay: '<svg viewBox="0 0 24 24"><path d="M18.5 9A7.2 7.2 0 0 0 5.4 8.2M5.5 15a7.2 7.2 0 0 0 13.1.8" fill="none" stroke="#2a1608" stroke-width="2.4" stroke-linecap="round"/><path d="M19.8 3.5v6.4h-6.4zM4.2 20.5v-6.4h6.4z" fill="#2a1608"/></svg>',
    wonder: '<svg viewBox="0 0 24 24"><path d="M12 3l9.5 17h-19z" fill="#e6c27a" ' + K + '/><path d="M12 3l-3 17h6z" fill="#c89a4a"/><path d="M6.5 13h11M4.5 16.6h15" stroke="#8a6a2a" stroke-width="1"/></svg>',
    card: '<svg viewBox="0 0 24 24"><rect x="5" y="2.5" width="14" height="19" rx="2" fill="#f2e2bc" ' + K + '/><rect x="7.2" y="5" width="9.6" height="7" rx="1" fill="#c88a4a"/><path d="M8 15h8M8 17.8h6" stroke="#5a3a1a" stroke-width="1.2"/></svg>',
    discard: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="12" height="16" rx="2" fill="#e8d4a8" ' + K + ' transform="rotate(-12 10 12)"/><circle cx="16.5" cy="15.5" r="6" fill="#f2c94c" stroke="#7a5410" stroke-width="1.3"/><path d="M16.5 12.5v6M13.5 15.5h6" stroke="#5a3a08" stroke-width="1.8"/></svg>',
    destroy: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2" fill="#e8d4a8" ' + K + '/><path d="M7 6l10 12M17 6L7 18" stroke="#b8221a" stroke-width="2.6" stroke-linecap="round"/></svg>',
    revive: '<svg viewBox="0 0 24 24"><path d="M4 16h16v5H4z" fill="#a8946a" ' + K + '/><rect x="7" y="3" width="10" height="11" rx="1.6" fill="#f2e2bc" ' + K + '/><path d="M12 12V6M9.5 8.5L12 6l2.5 2.5" fill="none" stroke="#2f7a3a" stroke-width="1.8" stroke-linecap="round"/></svg>',
    library: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#3c8a46" ' + K + '/><path d="M12 5.5l1.8 3.9 4.2.4-3.2 2.8.9 4.1L12 14.5l-3.7 2.2.9-4.1L6 9.8l4.2-.4z" fill="#fff2c0"/></svg>',
    token: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#3c8a46" ' + K + '/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#bfe8b0" stroke-width="1.2"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="#8a7a6a" ' + K + '/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="#2a1608" stroke-width="2"/></svg>',
    laurel: '<svg viewBox="0 0 24 24"><path d="M12 21.5c-5-1.5-8.4-5.4-8.4-11.5M12 21.5c5-1.5 8.4-5.4 8.4-11.5" fill="none" stroke="#c8962a" stroke-width="1.6"/><g fill="#e3b24a" stroke="#7a5410" stroke-width=".7"><ellipse cx="5" cy="16" rx="1.5" ry="2.6" transform="rotate(-40 5 16)"/><ellipse cx="3.8" cy="11" rx="1.4" ry="2.5" transform="rotate(-12 3.8 11)"/><ellipse cx="4.8" cy="6" rx="1.3" ry="2.3" transform="rotate(22 4.8 6)"/><ellipse cx="19" cy="16" rx="1.5" ry="2.6" transform="rotate(40 19 16)"/><ellipse cx="20.2" cy="11" rx="1.4" ry="2.5" transform="rotate(12 20.2 11)"/><ellipse cx="19.2" cy="6" rx="1.3" ry="2.3" transform="rotate(-22 19.2 6)"/></g></svg>',
    flask: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#3c8a46" ' + K + '/><path d="M10 6h4v3.5l3.2 5.8A1.8 1.8 0 0 1 15.6 18H8.4a1.8 1.8 0 0 1-1.6-2.7L10 9.5z" fill="#e8f6e0"/></svg>',
    /* simboli scientifici (bianchi, su disco verde) */
    astro: '<svg viewBox="0 0 24 24"><g fill="none" stroke="#fff8e8" stroke-width="1.7"><circle cx="12" cy="10" r="6.2"/><ellipse cx="12" cy="10" rx="6.2" ry="2.2" transform="rotate(-24 12 10)"/><path d="M12 3.8v12.4"/></g><path ' + Wt + ' d="M9 18.5h6l1 2.5H8z"/><circle ' + Wt + ' cx="12" cy="10" r="1.6"/></svg>',
    ruota: '<svg viewBox="0 0 24 24"><g fill="none" stroke="#fff8e8" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7"/></g><circle ' + Wt + ' cx="12" cy="12" r="2.4"/></svg>',
    meridiana: '<svg viewBox="0 0 24 24"><path ' + Wt + ' d="M3 15a9 9 0 0 1 18 0z"/><path d="M12 15V6l5 9" fill="none" stroke="#3c8a46" stroke-width="1.6"/><g stroke="#3c8a46" stroke-width="1.1"><path d="M5.5 13l2 .8M8 9.6l1.3 1.5M18.5 13l-2 .8"/></g><path ' + Wt + ' d="M7 16.5h10l.8 2.5H6.2z"/></svg>',
    mortaio: '<svg viewBox="0 0 24 24"><path ' + Wt + ' d="M3.5 11h17a8.5 7.5 0 0 1-17 0z"/><path d="M15 3.5l-4.2 9" stroke="#fff8e8" stroke-width="2.6" stroke-linecap="round"/><path d="M8 20h8" stroke="#fff8e8" stroke-width="2.2"/></svg>',
    squadra: '<svg viewBox="0 0 24 24"><path d="M4 20V4l16 16z" fill="none" stroke="#fff8e8" stroke-width="2.4" stroke-linejoin="round"/><path d="M7.5 16.5V12l4.5 4.5z" ' + Wt + '/><path d="M18 3v6" stroke="#fff8e8" stroke-width="1.2"/><path ' + Wt + ' d="M18 9l1.8 3h-3.6z"/></svg>',
    penna: '<svg viewBox="0 0 24 24"><path ' + Wt + ' d="M20.5 3c-6 .5-10.5 4.5-12.5 11l2 1C12 11 15 7.5 20.5 3z"/><path d="M8.8 14.8L6 20" stroke="#fff8e8" stroke-width="1.6" stroke-linecap="round"/><path ' + Wt + ' d="M13 15h7l-.8 6h-5.4z"/></svg>',
    bilancia: '<svg viewBox="0 0 24 24"><path d="M12 4v16M5 7h14M8 21h8" stroke="#fff8e8" stroke-width="1.9" stroke-linecap="round"/><path ' + Wt + ' d="M2.5 13.5L5 7l2.5 6.5a2.5 2 0 0 1-5 0zM16.5 13.5L19 7l2.5 6.5a2.5 2 0 0 1-5 0z"/><circle ' + Wt + ' cx="12" cy="4" r="1.6"/></svg>',
    /* simboli di collegamento (bianchi, su disco scuro) */
    maschera: '<svg viewBox="0 0 24 24"><path ' + Wt + ' d="M4 6c5 2 11 2 16 0 0 7-2 13-8 14C6 19 4 13 4 6z"/><g fill="#3a2a1a"><ellipse cx="8.6" cy="10" rx="2" ry="1.3"/><ellipse cx="15.4" cy="10" rx="2" ry="1.3"/><path d="M8.5 14c2 2.2 5 2.2 7 0-2 1-5 1-7 0z"/></g></svg>',
    luna: '<svg viewBox="0 0 24 24"><path ' + Wt + ' d="M15 3a9 9 0 1 0 6 15A7.5 7.5 0 0 1 15 3z"/></svg>',
    goccia: '<svg viewBox="0 0 24 24"><path ' + Wt + ' d="M12 2.5c4 5.4 6.5 9 6.5 12.2a6.5 6.5 0 0 1-13 0C5.5 11.5 8 7.9 12 2.5z"/></svg>',
    libro: '<svg viewBox="0 0 24 24"><path ' + Wt + ' d="M2.5 5.5c3.5-1 6.6-.6 9 1.2v13.6c-2.4-1.6-5.5-2-9-1zM21.5 5.5c-3.5-1-6.6-.6-9 1.2v13.6c2.4-1.6 5.5-2 9-1z"/></svg>',
    ingranaggio: '<svg viewBox="0 0 24 24"><path ' + Wt + ' d="M10.5 2h3l.5 2.6 2 .9 2.2-1.5 2.1 2.1-1.5 2.2.9 2 2.6.5v3l-2.6.5-.9 2 1.5 2.2-2.1 2.1-2.2-1.5-2 .9-.5 2.6h-3l-.5-2.6-2-.9-2.2 1.5-2.1-2.1 1.5-2.2-.9-2L2 13.5v-3l2.6-.5.9-2L4 5.8l2.1-2.1 2.2 1.5 2-.9z"/><circle cx="12" cy="12" r="3.3" fill="#4a3a2a"/></svg>',
    ferro: '<svg viewBox="0 0 24 24"><path d="M6.5 20.5V11a5.5 5.5 0 0 1 11 0v9.5" fill="none" stroke="#fff8e8" stroke-width="3.6" stroke-linecap="round"/></svg>',
    spada: '<svg viewBox="0 0 24 24"><path ' + Wt + ' d="M11 2h2l.6 13h-3.2z"/><path ' + Wt + ' d="M6.5 15h11v2.2h-11zM11 17.2h2V21h-2z"/></svg>',
    torre: '<svg viewBox="0 0 24 24"><path ' + Wt + ' d="M6 21V9h12v12zM5 9V4h3v2.5h2.5V4h3v2.5H16V4h3v5z"/><path d="M10.5 21v-5h3v5" fill="#4a3a2a"/></svg>',
    anfora: '<svg viewBox="0 0 24 24"><path ' + Wt + ' d="M9.5 2.5h5v2.5c3.5 2 4.5 5 4 9-.5 3.5-3 6-6.5 7.5C8.5 20 6 17.5 5.5 14c-.5-4 .5-7 4-9z"/><path d="M9.5 6c-3 0-4 2.5-3.5 4.5M14.5 6c3 0 4 2.5 3.5 4.5" fill="none" stroke="#fff8e8" stroke-width="1.6"/></svg>',
    colonna: '<svg viewBox="0 0 24 24"><path ' + Wt + ' d="M5 3h14v2.5H5zM7 5.5h10v1.5H7zM8 7h8v12H8zM6.5 19h11v2h-11z"/><path d="M10.5 8v10.5M13.5 8v10.5" stroke="#6a5a4a" stroke-width="1"/></svg>',
    sole: '<svg viewBox="0 0 24 24"><circle ' + Wt + ' cx="12" cy="12" r="4.6"/><g stroke="#fff8e8" stroke-width="2" stroke-linecap="round"><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></g></svg>',
    cupola: '<svg viewBox="0 0 24 24"><path ' + Wt + ' d="M4 14a8 8 0 0 1 16 0zM3 14h18v2H3zM5 16h2v5H5zM11 16h2v5h-2zM17 16h2v5h-2z"/><path ' + Wt + ' d="M11.2 3.2h1.6V6h-1.6z"/></svg>',
    lira: '<svg viewBox="0 0 24 24"><path d="M6 3c-1 5 1 9 4 11M18 3c1 5-1 9-4 11" fill="none" stroke="#fff8e8" stroke-width="2.2" stroke-linecap="round"/><path ' + Wt + ' d="M7.5 14h9l-1 6.5h-7z"/><path d="M10 7.5v6.5M12 7v7M14 7.5v6.5M7.2 7.5h9.6" stroke="#fff8e8" stroke-width="1"/></svg>',
    lampada: '<svg viewBox="0 0 24 24"><path ' + Wt + ' d="M3 14c3-3.5 10-3.5 14-1l4-2.5c-.5 3-2 5-5 6.5H7.5C5.5 17 4 15.8 3 14z"/><path ' + Wt + ' d="M6.5 11.5C6 9 7.2 6.5 8.5 5c0 2 1.3 3 1 6z"/><path d="M8 18.5h8" stroke="#fff8e8" stroke-width="1.8"/></svg>',
    bersaglio: '<svg viewBox="0 0 24 24"><g fill="none" stroke="#fff8e8" stroke-width="2"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.6"/></g><circle ' + Wt + ' cx="12" cy="12" r="1.6"/></svg>',
    elmo: '<svg viewBox="0 0 24 24"><path ' + Wt + ' d="M4.5 13a7.5 8 0 0 1 15 0v7.5h-4.5v-5H9v5H4.5z"/><path ' + Wt + ' d="M9 2.5c2-1 4.5-.5 6 1l-1 2.5c-1.5-1-3-1.2-4.5-.6z"/></svg>',
    botte: '<svg viewBox="0 0 24 24"><path ' + Wt + ' d="M7 3h10c2 3 2 15 0 18H7C5 18 5 6 7 3z"/><path d="M5.8 8h12.4M5.8 16h12.4" stroke="#4a3a2a" stroke-width="1.6"/></svg>'
  };
  /* simboli dei gettoni dei progressi */
  var TOKICON = {
    't-raccolti': '<svg viewBox="0 0 24 24"><path d="M12 21V8" stroke="#fff8e8" stroke-width="1.8"/><g fill="#fff8e8"><ellipse cx="9.4" cy="9" rx="1.6" ry="2.6" transform="rotate(-25 9.4 9)"/><ellipse cx="14.6" cy="9" rx="1.6" ry="2.6" transform="rotate(25 14.6 9)"/><ellipse cx="9.4" cy="13.5" rx="1.6" ry="2.6" transform="rotate(-25 9.4 13.5)"/><ellipse cx="14.6" cy="13.5" rx="1.6" ry="2.6" transform="rotate(25 14.6 13.5)"/><ellipse cx="12" cy="5" rx="1.5" ry="2.5"/></g></svg>',
    't-architettura': '<svg viewBox="0 0 24 24"><path d="M12 3l8 14H4z" fill="none" stroke="#fff8e8" stroke-width="2"/><path d="M3 20h18" stroke="#fff8e8" stroke-width="2"/><path d="M12 8v9" stroke="#fff8e8" stroke-width="1.3"/></svg>',
    't-economia': '<svg viewBox="0 0 24 24"><circle cx="9" cy="14" r="5.5" fill="none" stroke="#fff8e8" stroke-width="1.8"/><circle cx="15" cy="10" r="5.5" fill="#fff8e8"/><path d="M15 7.5v5" stroke="#3c8a46" stroke-width="1.8"/></svg>',
    't-legge': ICONS.bilancia.replace('<svg viewBox="0 0 24 24">', '<svg viewBox="0 0 24 24">'),
    't-muratura': '<svg viewBox="0 0 24 24"><path d="M3 9h18v6H3zM3 15h9v5H3zM12 15h9v5h-9zM7 4h10v5H7z" fill="none" stroke="#fff8e8" stroke-width="1.7"/></svg>',
    't-matematica': '<svg viewBox="0 0 24 24"><path d="M4 20L20 4M4 4l5 5M9 4L4 9" stroke="#fff8e8" stroke-width="1.8" stroke-linecap="round"/><circle cx="16.5" cy="16.5" r="3.6" fill="none" stroke="#fff8e8" stroke-width="1.8"/></svg>',
    't-filosofia': '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.2" fill="#fff8e8"/><path d="M5 21c.5-5 3.5-7.5 7-7.5s6.5 2.5 7 7.5z" fill="#fff8e8"/><path d="M10 9.5c1 1.6 3 1.6 4 0" stroke="#3c8a46" stroke-width="1.1" fill="none"/></svg>',
    't-strategia': '<svg viewBox="0 0 24 24"><path d="M6 21h12l-1.5-3h-9zM9 18l1-6h4l1 6zM8.5 12c-1-2-1-5 1-7l2 2 2-3c2.5 2 3 5 1.5 8z" fill="#fff8e8"/></svg>',
    't-teologia': '<svg viewBox="0 0 24 24"><path d="M12 3l3 5 5.5 1-4 4 1 5.5L12 16l-5.5 2.5 1-5.5-4-4L9 8z" fill="none" stroke="#fff8e8" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="11.5" r="2.2" fill="#fff8e8"/></svg>',
    't-urbanistica': '<svg viewBox="0 0 24 24"><path d="M3 21V11l5-3v13M8 21V6l6-3v18M14 21V9l7 2v10z" fill="none" stroke="#fff8e8" stroke-width="1.6" stroke-linejoin="round"/></svg>'
  };

  /* ---------- piccoli pezzi html ---------- */
  function ic(name, n, cls) {
    var b = n === undefined || n === null || n === '' ? '' : '<b>' + esc(n) + '</b>';
    return '<i class="di ' + name + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + (ICONS[name] || '') + b + '</i>';
  }
  function coin(n, cls) { return '<i class="dcoin' + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + ICONS.coin + '<b>' + esc(n) + '</b></i>'; }
  function vp(n, cls) { return '<i class="dvp' + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + ICONS.vp + '<b>' + esc(n) + '</b></i>'; }
  function sci(sym, cls) { return '<i class="dsci' + (cls ? ' ' + cls : '') + '" title="' + esc(T(SCINAME[sym] || '')) + '" aria-hidden="true">' + (ICONS[sym] || '') + '</i>'; }
  function chain(sym, cls) { return '<i class="dchain' + (cls ? ' ' + cls : '') + '" title="' + esc(T(CHAINNAME[sym] || '')) + '" aria-hidden="true">' + (ICONS[sym] || '') + '</i>'; }
  function chip(col, n) { return '<i class="dchip c-' + col + '" aria-hidden="true">' + (n !== undefined ? '<b>' + n + '</b>' : '') + '</i>'; }
  function resList(o) { var h = ''; D.RES.forEach(function (r) { for (var k = 0; k < (o[r] || 0); k++) h += ic(r); }); return h; }
  function costHTML(cost) {
    cost = cost || {};
    var h = cost.c ? coin(cost.c, 'sm') : '';
    h += resList(cost);
    return h || '<i class="dfree">' + esc(T('gratis')) + '</i>';
  }
  function tokenDisc(id, cls) { return '<i class="dtok2' + (cls ? ' ' + cls : '') + '" title="' + esc(T(TOK[id] ? TOK[id].name : '')) + '">' + (TOKICON[id] || '') + '</i>'; }
  /* gli effetti di una carta, in icone */
  function fxHTML(c) {
    var h = '';
    if (c.prod) D.RES.forEach(function (r) { for (var k = 0; k < (c.prod[r] || 0); k++) h += ic(r); });
    if (c.choice) h += '<span class="dor">' + c.choice.map(function (r) { return ic(r); }).join('<i>/</i>') + '</span>';
    if (c.fixed) h += c.fixed.map(function (r) { return '<span class="dfix">' + ic(r) + coin(1, 'xs') + '</span>'; }).join('');
    if (c.shields) for (var s = 0; s < c.shields; s++) h += ic('shield');
    if (c.sci) h += sci(c.sci);
    if (c.coins) h += coin(c.coins);
    if (c.per) h += '<span class="dper">' + coin(c.per.c, 'sm') + '<i>/</i>' + (c.per.what === 'wonder' ? ic('wonder') : chip(c.per.what)) + '</span>';
    if (c.guild) {
      var g = c.guild === 'wonder' ? ic('wonder') : c.guild === 'coins' ? '<span class="dper">' + coin(3, 'sm') + '</span>' : c.guild === 'browngrey' ? chip('brown') + chip('grey') : chip(c.guild);
      h += '<span class="dguild">' + (c.guild === 'wonder' ? vp(2, 'sm') : vp(1, 'sm')) + (c.guild !== 'wonder' && c.guild !== 'coins' ? coin(1, 'sm') : '') + '<i>/</i>' + g + '<i class="most">⇄</i></span>';
    }
    if (c.vp) h += vp(c.vp);
    return h;
  }
  function wfxHTML(w) {
    var h = '';
    if (w.choice) h += '<span class="dor">' + w.choice.map(function (r) { return ic(r); }).join('<i>/</i>') + '</span>';
    if (w.coins) h += coin(w.coins);
    if (w.oppLose) h += '<span class="dlose">−' + coin(w.oppLose, 'sm') + '</span>';
    if (w.shields) for (var s = 0; s < w.shields; s++) h += ic('shield');
    if (w.destroy) h += '<span class="ddes">' + ic('destroy') + chip(w.destroy) + '</span>';
    if (w.library) h += ic('library');
    if (w.mausoleum) h += ic('revive');
    if (w.replay) h += ic('replay');
    if (w.vp) h += vp(w.vp);
    return h;
  }
  /* il testo degli effetti (per la finestra della carta) */
  function resName(r) { return T(RESNAME[r]); }
  function fxText(c) {
    var out = [];
    if (c.prod) D.RES.forEach(function (r) { if (c.prod[r]) out.push(T('Produce {n} {r} a ogni turno.', { n: c.prod[r], r: resName(r) })); });
    if (c.choice) out.push(T('Produce a ogni turno una risorsa a scelta tra: {l}.', { l: c.choice.map(resName).join(', ') }));
    if (c.fixed) out.push(T('Compri {l} a 1 moneta l\'una (dal turno dopo).', { l: c.fixed.map(resName).join(T(' e ')) }));
    if (c.shields) out.push(c.shields === 1 ? T('1 scudo: sposta il conflitto di 1 casella verso la capitale avversaria.') : T('{n} scudi: spostano il conflitto di {n} caselle verso la capitale avversaria.', { n: c.shields }));
    if (c.sci) out.push(T('Simbolo scientifico: {s}.', { s: T(SCINAME[c.sci]) }));
    if (c.coins) out.push(T('Prendi subito {n} monete.', { n: c.coins }));
    if (c.per) {
      var what = T({ wonder: 'prodigio costruito', yellow: 'carta gialla (commercio)', grey: 'carta grigia', brown: 'carta marrone', red: 'carta rossa (militare)' }[c.per.what]);
      out.push(T('Prendi subito {n} monete per ogni {w} nella tua città.', { n: c.per.c, w: what }));
    }
    if (c.guild) {
      var G = { yellow: T('carta gialla (commercio)'), browngrey: T('carta marrone o grigia'), blue: T('carta blu (civile)'), green: T('carta verde (scientifica)'), red: T('carta rossa (militare)') };
      if (c.guild === 'wonder') out.push(T('A fine partita: 2 punti per ogni prodigio costruito nella città che ne ha di più.'));
      else if (c.guild === 'coins') out.push(T('A fine partita: 1 punto per ogni 3 monete della città più ricca.'));
      else out.push(T('Prendi subito 1 moneta per ogni {g} nella città che ne ha di più. A fine partita: 1 punto per ognuna, contate di nuovo.', { g: G[c.guild] }));
    }
    if (c.vp) out.push(c.vp === 1 ? T('Vale 1 punto.') : T('Vale {n} punti.', { n: c.vp }));
    if (c.chainFrom) out.push(T('Collegamento: se hai già il simbolo {s}, la costruisci gratis.', { s: T(CHAINNAME[c.chainFrom]) }));
    if (c.chainTo) { var nxt = D.CARDS.filter(function (x) { return x.chainFrom === c.chainTo; })[0]; out.push(T('Dà il simbolo {s}: più avanti costruirai gratis «{c}».', { s: T(CHAINNAME[c.chainTo]), c: nxt ? T(nxt.name) : '' })); }
    return out;
  }
  function wfxText(w) {
    var out = [];
    if (w.choice) out.push(T('Produce a ogni turno una risorsa a scelta tra: {l}.', { l: w.choice.map(resName).join(', ') }));
    if (w.coins) out.push(T('Prendi subito {n} monete.', { n: w.coins }));
    if (w.oppLose) out.push(T('L\'avversario perde {n} monete.', { n: w.oppLose }));
    if (w.shields) out.push(w.shields === 1 ? T('1 scudo: sposta il conflitto di 1 casella.') : T('{n} scudi: spostano il conflitto di {n} caselle.', { n: w.shields }));
    if (w.destroy) out.push(w.destroy === 'brown' ? T('Scegli una carta marrone dell\'avversario: finisce tra gli scarti.') : T('Scegli una carta grigia dell\'avversario: finisce tra gli scarti.'));
    if (w.library) out.push(T('Pesca 3 gettoni dei progressi tra quelli rimasti fuori dal tabellone e tienine uno.'));
    if (w.mausoleum) out.push(T('Scegli una carta tra quelle scartate e costruiscila gratis.'));
    if (w.replay) out.push(T('Giochi subito un altro turno.'));
    if (w.vp) out.push(T('Vale {n} punti.', { n: w.vp }));
    return out;
  }

  /* ---------- carte ---------- */
  function cardHTML(id, o) {
    o = o || {};
    var c = CARD[id]; if (!c) return '';
    return '<div class="dc c-' + c.col + (o.cls ? ' ' + o.cls : '') + '" data-card="' + id + '"' + (o.attrs || '') + '>' +
      '<div class="dc-fx">' + fxHTML(c) + (c.chainTo ? chain(c.chainTo, 'to') : '') + '</div>' +
      '<div class="dc-art"><canvas data-art="' + id + '" width="150" height="104"></canvas></div>' +
      '<div class="dc-cost">' + (c.chainFrom ? chain(c.chainFrom, 'from') : '') + costHTML(c.cost) + '</div>' +
      '<div class="dc-name"><span>' + esc(T(c.name)) + '</span></div></div>';
  }
  function backHTML(age, guild, o) {
    o = o || {};
    return '<div class="dc back ' + (guild ? 'b-guild' : 'b-' + age) + (o.cls ? ' ' + o.cls : '') + '"' + (o.attrs || '') + '><span class="bk">' + (guild ? ICONS.laurel : ['I', 'II', 'III'][age - 1]) + '</span></div>';
  }
  function wonderHTML(id, o) {
    o = o || {};
    var w = WON[id]; if (!w) return '';
    return '<div class="dw' + (o.cls ? ' ' + o.cls : '') + '" data-w="' + id + '"' + (o.attrs || '') + '>' +
      '<div class="dw-art"><canvas data-wart="' + id + '" width="240" height="150"></canvas></div>' +
      '<div class="dw-cost">' + costHTML(w.cost) + '</div>' +
      '<div class="dw-fx">' + wfxHTML(w) + '</div>' +
      '<div class="dw-name">' + esc(T(w.name)) + '</div>' + (o.extra || '') + '</div>';
  }
  function tokenHTML(id, o) {
    o = o || {};
    var t = TOK[id]; if (!t) return '';
    return '<div class="dtk' + (o.cls ? ' ' + o.cls : '') + '" data-tok="' + id + '"' + (o.attrs || '') + '>' + tokenDisc(id, 'big') + (o.text === false ? '' : '<b>' + esc(T(t.name)) + '</b><small>' + esc(T(t.text)) + '</small>') + '</div>';
  }

  /* ---------- illustrazioni dipinte ---------- */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var x = seed % 2147483646 + 1; return function () { x = (x * 16807) % 2147483647; return x / 2147483647; }; }
  var SKIES = {
    day: ['#6aa6d8', '#bcd8e6', '#f3e2bc'], dusk: ['#3a2a5a', '#c8644a', '#f6c27a'], night: ['#0e1430', '#26305a', '#4a4a6a'],
    dawn: ['#5a7ab0', '#e6a07a', '#f8e0b0'], storm: ['#2a2a3a', '#5a5a6a', '#8a8a8a'], gold: ['#8a5a2a', '#e8a850', '#f8e0a0'], inside: ['#3a2414', '#6a4024', '#8a5a34']
  };
  function sky(x, w, h, kind, R) {
    var c = SKIES[kind] || SKIES.day, g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, c[0]); g.addColorStop(0.62, c[1]); g.addColorStop(1, c[2]);
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    if (kind === 'night' || kind === 'dusk') { x.fillStyle = 'rgba(255,246,220,.8)'; for (var i = 0; i < (kind === 'night' ? 26 : 8); i++) { x.beginPath(); x.arc(R() * w, R() * h * 0.5, 0.4 + R() * 0.9, 0, 7); x.fill(); } }
    if (kind === 'day' || kind === 'dawn') { x.fillStyle = 'rgba(255,255,255,.55)'; for (var k = 0; k < 3; k++) { var cx = R() * w, cy = h * (0.1 + R() * 0.2); [[0, 0, 12], [9, 2, 9], [-9, 2, 8]].forEach(function (q) { x.beginPath(); x.ellipse(cx + q[0] * w / 150, cy + q[1], q[2] * w / 150, q[2] * 0.45 * w / 150, 0, 0, 7); x.fill(); }); } }
  }
  function glow(x, cx, cy, r, col) { var g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
  function sun(x, cx, cy, r, col) { glow(x, cx, cy, r * 3, 'rgba(255,220,140,.45)'); x.fillStyle = col || '#fff0c0'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
  function hills(x, w, h, y, col, R, amp) {
    x.fillStyle = col; x.beginPath(); x.moveTo(0, h); x.lineTo(0, y);
    for (var t = 0; t <= 5; t++) { var px = w * t / 5, py = y + Math.sin(t * 1.3 + R() * 3) * (amp || h * 0.05); x.quadraticCurveTo(px - w / 10, py - (amp || h * 0.05), px, py); }
    x.lineTo(w, h); x.closePath(); x.fill();
  }
  function sea(x, w, h, y, col) {
    var g = x.createLinearGradient(0, y, 0, h); g.addColorStop(0, col || '#3a7ab0'); g.addColorStop(1, '#1a3a60');
    x.fillStyle = g; x.fillRect(0, y, w, h - y);
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1;
    for (var i = 0; i < 6; i++) { var yy = y + 4 + i * (h - y) / 6, xx = (i * 37) % w; x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + w * 0.12, yy); x.stroke(); }
  }
  function ground(x, w, h, y, col) { var g = x.createLinearGradient(0, y, 0, h); g.addColorStop(0, col); g.addColorStop(1, shade(col, -0.35)); x.fillStyle = g; x.fillRect(0, y, w, h - y); }
  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    var f = function (v) { return Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); };
    return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
  }
  function ink(x, lw) { x.strokeStyle = 'rgba(42,22,8,.8)'; x.lineWidth = lw || 1.1; x.stroke(); }
  function rect(x, a, b, w, h, col, noInk) { x.fillStyle = col; x.beginPath(); x.rect(a, b, w, h); x.fill(); if (!noInk) ink(x); }
  function poly(x, pts, col, noInk) { x.fillStyle = col; x.beginPath(); pts.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.closePath(); x.fill(); if (!noInk) ink(x); }
  /* tempio classico: gradini, colonne, frontone */
  function temple(x, cx, by, tw, th, col, ncol) {
    var stone = col || '#efe4cc', n = ncol || 6, step = th * 0.08;
    rect(x, cx - tw / 2 - 4, by - step, tw + 8, step, shade(stone, -0.15));
    rect(x, cx - tw / 2 - 2, by - step * 2, tw + 4, step, shade(stone, -0.08));
    var ch = th * 0.58, top = by - step * 2 - ch, cw = tw / (n * 1.7);
    for (var i = 0; i < n; i++) { var px = cx - tw / 2 + cw * 0.5 + i * (tw - cw) / (n - 1); rect(x, px - cw / 2, top, cw, ch, stone); x.fillStyle = 'rgba(0,0,0,.15)'; x.fillRect(px + cw * 0.15, top, cw * 0.25, ch); }
    rect(x, cx - tw / 2 - 2, top - th * 0.08, tw + 4, th * 0.08, shade(stone, -0.05));
    poly(x, [[cx - tw / 2 - 4, top - th * 0.08], [cx + tw / 2 + 4, top - th * 0.08], [cx, top - th * 0.08 - th * 0.24]], stone);
  }
  function column(x, cx, by, ch, cw, col) { rect(x, cx - cw * 0.7, by - cw * 0.4, cw * 1.4, cw * 0.4, col); rect(x, cx - cw / 2, by - ch, cw, ch - cw * 0.4, col); rect(x, cx - cw * 0.75, by - ch - cw * 0.4, cw * 1.5, cw * 0.4, col); }
  function dome(x, cx, by, r, col) { x.fillStyle = col; x.beginPath(); x.arc(cx, by, r, Math.PI, 0); x.closePath(); x.fill(); ink(x); x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.arc(cx - r * 0.3, by - r * 0.2, r * 0.45, Math.PI, Math.PI * 1.6); x.lineTo(cx - r * 0.3, by); x.fill(); }
  function tower(x, cx, by, tw, th, col, cren) {
    rect(x, cx - tw / 2, by - th, tw, th, col);
    if (cren !== false) { var n = 3, mw = tw / (n * 2 - 1); for (var i = 0; i < n; i++) rect(x, cx - tw / 2 + i * mw * 2, by - th - mw * 0.9, mw, mw * 0.9, col); }
    rect(x, cx - tw * 0.12, by - th * 0.62, tw * 0.24, th * 0.2, '#2a1a10');
  }
  function cypress(x, cx, by, s, col) { x.fillStyle = col || '#2a5a34'; x.beginPath(); x.moveTo(cx, by - s); x.quadraticCurveTo(cx + s * 0.22, by - s * 0.4, cx + s * 0.1, by); x.lineTo(cx - s * 0.1, by); x.quadraticCurveTo(cx - s * 0.22, by - s * 0.4, cx, by - s); x.fill(); ink(x, 0.8); }
  function olive(x, cx, by, s, R) { rect(x, cx - s * 0.05, by - s * 0.5, s * 0.1, s * 0.5, '#6a4a2a', true); x.fillStyle = '#5a7a3a'; for (var i = 0; i < 6; i++) { x.beginPath(); x.ellipse(cx + (R() - 0.5) * s * 0.7, by - s * 0.55 - R() * s * 0.35, s * 0.22, s * 0.15, 0, 0, 7); x.fill(); } }
  function wallLine(x, x0, x1, by, wh, col) { rect(x, x0, by - wh, x1 - x0, wh, col); var m = wh * 0.4; for (var p = x0; p < x1 - m; p += m * 2) rect(x, p, by - wh - m * 0.8, m, m * 0.8, col); }
  function flag(x, px, py, col) { x.strokeStyle = '#3a2a1a'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py - 16); x.stroke(); poly(x, [[px, py - 16], [px + 10, py - 13], [px, py - 10]], col); }
  function sail(x, cx, by, s, col) {
    x.fillStyle = '#6a4024'; x.beginPath(); x.moveTo(cx - s, by - s * 0.3); x.lineTo(cx + s, by - s * 0.3); x.lineTo(cx + s * 0.7, by); x.lineTo(cx - s * 0.7, by); x.closePath(); x.fill(); ink(x);
    x.strokeStyle = '#3a2414'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(cx, by - s * 0.3); x.lineTo(cx, by - s * 1.6); x.stroke();
    poly(x, [[cx - s * 0.6, by - s * 1.5], [cx + s * 0.6, by - s * 1.5], [cx + s * 0.55, by - s * 0.45], [cx - s * 0.55, by - s * 0.45]], col || '#f2e6c8');
  }
  function figureSil(x, cx, by, s, col) { x.fillStyle = col; x.beginPath(); x.arc(cx, by - s * 0.88, s * 0.12, 0, 7); x.fill(); x.beginPath(); x.moveTo(cx - s * 0.2, by); x.lineTo(cx - s * 0.14, by - s * 0.7); x.lineTo(cx + s * 0.14, by - s * 0.7); x.lineTo(cx + s * 0.2, by); x.fill(); }
  function horse(x, cx, by, s, col) {
    x.fillStyle = col; x.beginPath(); x.ellipse(cx, by - s * 0.55, s * 0.42, s * 0.18, 0, 0, 7); x.fill();
    x.beginPath(); x.moveTo(cx + s * 0.3, by - s * 0.6); x.lineTo(cx + s * 0.52, by - s * 1.0); x.lineTo(cx + s * 0.66, by - s * 0.92); x.lineTo(cx + s * 0.44, by - s * 0.52); x.fill();
    [-0.3, -0.15, 0.2, 0.32].forEach(function (k) { x.fillRect(cx + k * s, by - s * 0.45, s * 0.06, s * 0.45); });
    x.beginPath(); x.moveTo(cx - s * 0.42, by - s * 0.6); x.quadraticCurveTo(cx - s * 0.62, by - s * 0.45, cx - s * 0.58, by - s * 0.2); x.lineWidth = s * 0.06; x.strokeStyle = col; x.stroke();
  }
  function amphora(x, cx, by, s, col) { x.fillStyle = col; x.beginPath(); x.moveTo(cx - s * 0.12, by - s); x.lineTo(cx + s * 0.12, by - s); x.quadraticCurveTo(cx + s * 0.45, by - s * 0.6, cx + s * 0.1, by); x.lineTo(cx - s * 0.1, by); x.quadraticCurveTo(cx - s * 0.45, by - s * 0.6, cx - s * 0.12, by - s); x.fill(); ink(x, 0.8); }
  function vignette(x, w, h) { var g = x.createRadialGradient(w / 2, h * 0.45, h * 0.3, w / 2, h / 2, w * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,20,5,.42)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  function grain(x, w, h, R) { x.fillStyle = 'rgba(60,30,10,.07)'; for (var i = 0; i < 160; i++) x.fillRect(R() * w, R() * h, 1, 1); }

  var SCENES = {
    wood: function (x, w, h, R) { sky(x, w, h, 'day', R); hills(x, w, h, h * 0.52, '#7a9a5a', R); for (var i = 0; i < 7; i++) cypress(x, w * (0.08 + i * 0.14) + R() * 6, h * (0.72 + R() * 0.06), h * (0.32 + R() * 0.15)); ground(x, w, h, h * 0.76, '#8a7a4a'); for (var k = 0; k < 3; k++) for (var j = 0; j < 3 - k; j++) { x.fillStyle = '#8a5a2a'; x.beginPath(); x.ellipse(w * 0.62 + j * 14 + k * 7, h * 0.92 - k * 10, 7, 6, 0, 0, 7); x.fill(); ink(x); x.fillStyle = '#e0b47a'; x.beginPath(); x.ellipse(w * 0.62 + j * 14 + k * 7, h * 0.92 - k * 10, 4, 3.5, 0, 0, 7); x.fill(); } },
    clay: function (x, w, h, R) { sky(x, w, h, 'dawn', R); hills(x, w, h, h * 0.55, '#b88a5a', R); sea(x, w, h, h * 0.7, '#4a8aa0'); x.fillStyle = '#a8542a'; x.beginPath(); x.ellipse(w * 0.3, h * 0.78, w * 0.2, h * 0.07, 0, 0, 7); x.fill(); for (var r = 0; r < 3; r++) for (var c = 0; c < 4 - r; c++) rect(x, w * 0.55 + c * 13 + r * 6, h * 0.9 - r * 7, 12, 6, '#c8643a'); },
    stone: function (x, w, h, R) { sky(x, w, h, 'day', R); poly(x, [[0, h * 0.4], [w * 0.35, h * 0.25], [w * 0.6, h * 0.45], [w, h * 0.3], [w, h], [0, h]], '#a8a49a'); x.fillStyle = 'rgba(255,255,255,.18)'; for (var i = 0; i < 5; i++) x.fillRect(w * 0.1 + i * w * 0.17, h * 0.45, w * 0.1, h * 0.3); for (var k = 0; k < 4; k++) rect(x, w * (0.15 + k * 0.2), h * (0.78 + (k % 2) * 0.06), 18, 11, '#c8c4b8'); },
    glass: function (x, w, h, R) { sky(x, w, h, 'inside', R); rect(x, w * 0.25, h * 0.3, w * 0.5, h * 0.6, '#6a4a3a'); glow(x, w * 0.5, h * 0.62, w * 0.3, 'rgba(255,160,60,.8)'); rect(x, w * 0.4, h * 0.5, w * 0.2, h * 0.24, '#ff9a3a'); x.fillStyle = '#ffd890'; x.fillRect(w * 0.44, h * 0.56, w * 0.12, h * 0.14); ['#7ad4ee', '#9ae0a0', '#e0a0e8'].forEach(function (c, i) { amphora(x, w * (0.14 + i * 0.36), h * 0.95, h * 0.24, c); }); },
    papyrus: function (x, w, h, R) { sky(x, w, h, 'gold', R); sun(x, w * 0.75, h * 0.3, h * 0.1); sea(x, w, h, h * 0.72, '#5a8a8a'); for (var i = 0; i < 14; i++) { var px = R() * w, ph = h * (0.25 + R() * 0.2); x.strokeStyle = '#4a6a2a'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(px, h * 0.9); x.lineTo(px + 2, h * 0.9 - ph); x.stroke(); x.fillStyle = '#7a9a3a'; x.beginPath(); x.arc(px + 2, h * 0.9 - ph, 4, 0, 7); x.fill(); } },
    theater: function (x, w, h, R) { sky(x, w, h, 'dusk', R); for (var i = 0; i < 6; i++) { x.strokeStyle = i % 2 ? '#d8c8a8' : '#c8b494'; x.lineWidth = 5; x.beginPath(); x.ellipse(w / 2, h * 0.98, w * (0.46 - i * 0.06), h * (0.6 - i * 0.07), 0, Math.PI, 0); x.stroke(); } rect(x, w * 0.3, h * 0.78, w * 0.4, h * 0.2, '#a8845a'); for (var k = 0; k < 4; k++) column(x, w * (0.33 + k * 0.11), h * 0.8, h * 0.18, 4, '#efe4cc'); },
    altar: function (x, w, h, R) { sky(x, w, h, 'dusk', R); hills(x, w, h, h * 0.68, '#6a4a3a', R); rect(x, w * 0.36, h * 0.6, w * 0.28, h * 0.3, '#e6d8bc'); rect(x, w * 0.32, h * 0.56, w * 0.36, h * 0.06, '#d4c4a4'); glow(x, w * 0.5, h * 0.42, h * 0.3, 'rgba(255,170,60,.9)'); poly(x, [[w * 0.42, h * 0.56], [w * 0.5, h * 0.22], [w * 0.58, h * 0.56]], '#ffb04a', true); poly(x, [[w * 0.46, h * 0.56], [w * 0.5, h * 0.34], [w * 0.54, h * 0.56]], '#fff0a0', true); },
    baths: function (x, w, h, R) { sky(x, w, h, 'day', R); temple(x, w * 0.5, h * 0.66, w * 0.6, h * 0.5, '#e8dcc4', 5); rect(x, w * 0.08, h * 0.72, w * 0.84, h * 0.18, '#5ab0d0'); x.strokeStyle = 'rgba(255,255,255,.5)'; for (var i = 0; i < 5; i++) { x.beginPath(); x.moveTo(w * (0.15 + i * 0.16), h * 0.68); x.bezierCurveTo(w * (0.12 + i * 0.16), h * 0.55, w * (0.2 + i * 0.16), h * 0.5, w * (0.16 + i * 0.16), h * 0.4); x.stroke(); } },
    lab: function (x, w, h, R) { sky(x, w, h, 'inside', R); x.fillStyle = '#2a1a10'; x.beginPath(); x.arc(w * 0.5, h * 0.42, w * 0.22, Math.PI, 0); x.lineTo(w * 0.72, h * 0.75); x.lineTo(w * 0.28, h * 0.75); x.fill(); glow(x, w * 0.5, h * 0.35, w * 0.2, 'rgba(160,220,255,.5)'); rect(x, w * 0.1, h * 0.75, w * 0.8, h * 0.08, '#8a5a2a'); ['#7ad4ee', '#9ae0a0', '#f0c060', '#e080a0'].forEach(function (c, i) { amphora(x, w * (0.2 + i * 0.2), h * 0.75, h * (0.18 + (i % 2) * 0.08), c); glow(x, w * (0.2 + i * 0.2), h * 0.68, 10, 'rgba(255,255,200,.35)'); }); },
    scroll: function (x, w, h, R) { sky(x, w, h, 'inside', R); for (var r = 0; r < 3; r++) { rect(x, w * 0.08, h * (0.2 + r * 0.24), w * 0.84, h * 0.04, '#6a4024'); for (var i = 0; i < 9; i++) { x.fillStyle = ['#f2dfa8', '#e8c890', '#d8b46a'][i % 3]; x.beginPath(); x.ellipse(w * (0.14 + i * 0.09), h * (0.18 + r * 0.24), 3.4, 3.4, 0, 0, 7); x.fill(); ink(x, 0.7); } } glow(x, w * 0.8, h * 0.85, 30, 'rgba(255,200,120,.45)'); },
    stars: function (x, w, h, R) { sky(x, w, h, 'night', R); hills(x, w, h, h * 0.74, '#1a2030', R); dome(x, w * 0.5, h * 0.7, w * 0.17, '#c8c0b0'); rect(x, w * 0.33, h * 0.7, w * 0.34, h * 0.16, '#b8b0a0'); x.strokeStyle = '#e6c27a'; x.lineWidth = 2; x.beginPath(); x.moveTo(w * 0.5, h * 0.58); x.lineTo(w * 0.7, h * 0.36); x.stroke(); glow(x, w * 0.8, h * 0.22, 16, 'rgba(255,255,220,.8)'); },
    tower: function (x, w, h, R) { sky(x, w, h, 'dawn', R); hills(x, w, h, h * 0.68, '#7a8a5a', R); tower(x, w * 0.5, h * 0.82, w * 0.18, h * 0.55, '#b8a88a'); flag(x, w * 0.5, h * 0.22, '#c8372b'); ground(x, w, h, h * 0.82, '#6a7a4a'); },
    horse: function (x, w, h, R) { sky(x, w, h, 'day', R); hills(x, w, h, h * 0.62, '#8aa05a', R); rect(x, w * 0.08, h * 0.45, w * 0.35, h * 0.35, '#a8784a'); poly(x, [[w * 0.05, h * 0.46], [w * 0.255, h * 0.3], [w * 0.46, h * 0.46]], '#8a4a2a'); horse(x, w * 0.66, h * 0.9, h * 0.55, '#5a3a24'); },
    camp: function (x, w, h, R) { sky(x, w, h, 'dusk', R); ground(x, w, h, h * 0.7, '#8a6a3a'); for (var i = 0; i < 4; i++) { var cx = w * (0.15 + i * 0.24), s = h * (0.22 + (i % 2) * 0.08); poly(x, [[cx - s, h * 0.86], [cx, h * 0.86 - s * 1.1], [cx + s, h * 0.86]], i % 2 ? '#e6d4a8' : '#c84a3a'); flag(x, cx, h * 0.86 - s * 1.1, '#e3b24a'); } glow(x, w * 0.5, h * 0.88, 18, 'rgba(255,150,40,.8)'); },
    wall: function (x, w, h, R) { sky(x, w, h, 'day', R); hills(x, w, h, h * 0.6, '#8a9a6a', R); wallLine(x, 0, w, h * 0.86, h * 0.32, '#c4b494'); tower(x, w * 0.2, h * 0.86, w * 0.16, h * 0.5, '#b4a484'); tower(x, w * 0.8, h * 0.86, w * 0.16, h * 0.5, '#b4a484'); rect(x, w * 0.44, h * 0.66, w * 0.12, h * 0.2, '#3a2414'); },
    archery: function (x, w, h, R) { sky(x, w, h, 'day', R); ground(x, w, h, h * 0.7, '#8aa05a'); var cx = w * 0.62, cy = h * 0.5; ['#f2e6c8', '#c8372b', '#f2e6c8', '#c8372b'].forEach(function (c, i) { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, h * (0.28 - i * 0.065), 0, 7); x.fill(); }); ink(x); for (var a = 0; a < 3; a++) { x.strokeStyle = '#3a2a1a'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(cx - 2 + a * 3, cy - 3 + a * 4); x.lineTo(cx - 34 + a * 3, cy - 10 + a * 6); x.stroke(); } },
    siege: function (x, w, h, R) { sky(x, w, h, 'storm', R); ground(x, w, h, h * 0.78, '#6a5a3a'); rect(x, w * 0.25, h * 0.7, w * 0.4, h * 0.08, '#6a4024'); [[0.3], [0.6]].forEach(function (p) { x.fillStyle = '#3a2414'; x.beginPath(); x.arc(w * p[0], h * 0.8, 8, 0, 7); x.fill(); }); x.strokeStyle = '#6a4024'; x.lineWidth = 4; x.beginPath(); x.moveTo(w * 0.35, h * 0.72); x.lineTo(w * 0.72, h * 0.28); x.stroke(); x.fillStyle = '#4a4a4a'; x.beginPath(); x.arc(w * 0.74, h * 0.26, 6, 0, 7); x.fill(); wallLine(x, w * 0.8, w, h * 0.78, h * 0.3, '#9a8a6a'); },
    arena: function (x, w, h, R) { sky(x, w, h, 'day', R); x.fillStyle = '#d8c8a4'; x.beginPath(); x.ellipse(w / 2, h * 0.7, w * 0.44, h * 0.22, 0, 0, 7); x.fill(); ink(x); for (var i = 0; i < 12; i++) { x.fillStyle = 'rgba(60,40,20,.5)'; x.fillRect(w * 0.1 + i * w * 0.068, h * 0.52, 4, 8); } x.fillStyle = '#c8a86a'; x.beginPath(); x.ellipse(w / 2, h * 0.72, w * 0.3, h * 0.12, 0, 0, 7); x.fill(); horse(x, w * 0.45, h * 0.78, h * 0.2, '#5a3a24'); },
    store: function (x, w, h, R) { sky(x, w, h, 'inside', R); rect(x, 0, h * 0.82, w, h * 0.18, '#5a3a24'); for (var i = 0; i < 5; i++) amphora(x, w * (0.12 + i * 0.19), h * 0.88, h * (0.32 + (i % 2) * 0.1), ['#c8643a', '#b8784a', '#a8542a'][i % 3]); for (var k = 0; k < 3; k++) { x.fillStyle = '#d8c090'; x.beginPath(); x.ellipse(w * (0.25 + k * 0.25), h * 0.92, 10, 7, 0, 0, 7); x.fill(); ink(x); } },
    tavern: function (x, w, h, R) { sky(x, w, h, 'night', R); rect(x, w * 0.15, h * 0.4, w * 0.7, h * 0.5, '#8a5a34'); poly(x, [[w * 0.1, h * 0.42], [w * 0.5, h * 0.22], [w * 0.9, h * 0.42]], '#a83a24'); rect(x, w * 0.42, h * 0.62, w * 0.16, h * 0.28, '#3a2414'); glow(x, w * 0.5, h * 0.7, 26, 'rgba(255,190,90,.7)'); rect(x, w * 0.22, h * 0.52, w * 0.12, h * 0.1, '#ffd890'); rect(x, w * 0.66, h * 0.52, w * 0.12, h * 0.1, '#ffd890'); },
    market: function (x, w, h, R) { sky(x, w, h, 'day', R); ground(x, w, h, h * 0.72, '#c8a874'); ['#c8372b', '#2f64b0', '#e3b24a'].forEach(function (c, i) { var cx = w * (0.18 + i * 0.32); rect(x, cx - 18, h * 0.6, 36, h * 0.25, '#8a5a34'); for (var s = 0; s < 4; s++) poly(x, [[cx - 22 + s * 11, h * 0.46], [cx - 11 + s * 11, h * 0.46], [cx - 11 + s * 11, h * 0.6], [cx - 22 + s * 11, h * 0.6]], s % 2 ? '#f2e6c8' : c, true); }); temple(x, w * 0.5, h * 0.42, w * 0.3, h * 0.25, '#efe4cc', 4); },
    caravan: function (x, w, h, R) { sky(x, w, h, 'gold', R); sun(x, w * 0.2, h * 0.32, h * 0.1); hills(x, w, h, h * 0.66, '#d8a860', R, h * 0.08); hills(x, w, h, h * 0.8, '#c08a44', R, h * 0.06); for (var i = 0; i < 4; i++) { var bx = w * (0.3 + i * 0.16), by = h * 0.76; x.fillStyle = '#3a2418'; x.beginPath(); x.ellipse(bx, by - 8, 8, 5, 0, 0, 7); x.fill(); x.beginPath(); x.arc(bx + 8, by - 14, 3.4, 0, 7); x.fill(); x.fillRect(bx - 6, by - 4, 2, 8); x.fillRect(bx + 4, by - 4, 2, 8); } },
    harbor: function (x, w, h, R) { sky(x, w, h, 'day', R); sea(x, w, h, h * 0.62); rect(x, 0, h * 0.78, w * 0.45, h * 0.22, '#a8845a'); sail(x, w * 0.68, h * 0.78, h * 0.16, '#f2e6c8'); sail(x, w * 0.88, h * 0.7, h * 0.1, '#e8c890'); for (var i = 0; i < 3; i++) amphora(x, w * (0.08 + i * 0.1), h * 0.86, h * 0.14, '#c8643a'); },
    lantern: function (x, w, h, R) { sky(x, w, h, 'night', R); sea(x, w, h, h * 0.68, '#1a3a5a'); tower(x, w * 0.36, h * 0.84, w * 0.13, h * 0.5, '#c4b494', false); glow(x, w * 0.36, h * 0.3, h * 0.3, 'rgba(255,210,120,.85)'); x.fillStyle = '#fff0b0'; x.beginPath(); x.arc(w * 0.36, h * 0.3, 5, 0, 7); x.fill(); sail(x, w * 0.75, h * 0.76, h * 0.1, '#8a8aa0'); },
    armory: function (x, w, h, R) { sky(x, w, h, 'inside', R); rect(x, w * 0.06, h * 0.3, w * 0.88, h * 0.06, '#6a4024'); for (var i = 0; i < 5; i++) { x.strokeStyle = '#8a6a4a'; x.lineWidth = 2; x.beginPath(); x.moveTo(w * (0.12 + i * 0.19), h * 0.2); x.lineTo(w * (0.12 + i * 0.19), h * 0.9); x.stroke(); poly(x, [[w * (0.12 + i * 0.19) - 3, h * 0.2], [w * (0.12 + i * 0.19), h * 0.1], [w * (0.12 + i * 0.19) + 3, h * 0.2]], '#c8ccd4'); } ['#c8372b', '#2f64b0', '#e3b24a'].forEach(function (c, i) { x.fillStyle = c; x.beginPath(); x.arc(w * (0.25 + i * 0.25), h * 0.66, h * 0.15, 0, 7); x.fill(); ink(x); x.fillStyle = '#e8d090'; x.beginPath(); x.arc(w * (0.25 + i * 0.25), h * 0.66, h * 0.04, 0, 7); x.fill(); }); },
    temple: function (x, w, h, R) { sky(x, w, h, 'day', R); hills(x, w, h, h * 0.7, '#8aa05a', R); cypress(x, w * 0.1, h * 0.86, h * 0.4); cypress(x, w * 0.9, h * 0.86, h * 0.36); temple(x, w * 0.5, h * 0.9, w * 0.62, h * 0.7, '#f2e8d4', 6); },
    statue: function (x, w, h, R) { sky(x, w, h, 'dawn', R); hills(x, w, h, h * 0.75, '#8a9a6a', R); rect(x, w * 0.38, h * 0.7, w * 0.24, h * 0.22, '#e6dcc8'); figureSil(x, w * 0.5, h * 0.7, h * 0.55, '#c8a86a'); x.strokeStyle = '#c8a86a'; x.lineWidth = 3; x.beginPath(); x.moveTo(w * 0.53, h * 0.38); x.lineTo(w * 0.62, h * 0.18); x.stroke(); },
    aqueduct: function (x, w, h, R) { sky(x, w, h, 'day', R); hills(x, w, h, h * 0.62, '#7a9a5a', R); x.fillStyle = '#d8c8a4'; x.fillRect(0, h * 0.38, w, h * 0.08); for (var i = 0; i < 6; i++) { var px = i * w / 5.2; x.fillStyle = '#d0bf98'; x.fillRect(px, h * 0.46, w * 0.05, h * 0.5); } x.strokeStyle = 'rgba(42,22,8,.6)'; x.lineWidth = 1; for (var k = 0; k < 6; k++) { x.beginPath(); x.arc(k * w / 5.2 + w * 0.12, h * 0.6, w * 0.07, Math.PI, 0); x.stroke(); } sea(x, w, h, h * 0.88, '#4a8ab0'); },
    rostrum: function (x, w, h, R) { sky(x, w, h, 'day', R); ground(x, w, h, h * 0.75, '#c8b494'); rect(x, w * 0.3, h * 0.55, w * 0.4, h * 0.22, '#e6dcc8'); for (var k = 0; k < 4; k++) column(x, w * (0.33 + k * 0.113), h * 0.55, h * 0.3, 4, '#f2e8d4'); figureSil(x, w * 0.5, h * 0.55, h * 0.22, '#7a2a3a'); for (var i = 0; i < 8; i++) figureSil(x, w * (0.06 + i * 0.125), h * 0.98, h * 0.18, 'rgba(60,40,30,.75)'); },
    obelisk: function (x, w, h, R) { sky(x, w, h, 'gold', R); sun(x, w * 0.75, h * 0.25, h * 0.09); ground(x, w, h, h * 0.8, '#d8b070'); poly(x, [[w * 0.45, h * 0.82], [w * 0.47, h * 0.18], [w * 0.5, h * 0.1], [w * 0.53, h * 0.18], [w * 0.55, h * 0.82]], '#e6cc94'); x.fillStyle = 'rgba(0,0,0,.15)'; x.fillRect(w * 0.5, h * 0.18, w * 0.05, h * 0.64); rect(x, w * 0.4, h * 0.8, w * 0.2, h * 0.07, '#c8b080'); },
    garden: function (x, w, h, R) { sky(x, w, h, 'day', R); ground(x, w, h, h * 0.66, '#6a9a4a'); for (var i = 0; i < 5; i++) olive(x, w * (0.08 + i * 0.21), h * 0.74, h * 0.4, R); rect(x, w * 0.4, h * 0.78, w * 0.2, h * 0.08, '#e6dcc8'); x.strokeStyle = 'rgba(160,220,255,.9)'; x.lineWidth = 1.5; for (var k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(w * 0.5, h * 0.6); x.quadraticCurveTo(w * 0.5 + k * 6, h * 0.5, w * 0.5 + k * 10, h * 0.78); x.stroke(); } },
    palace: function (x, w, h, R) { sky(x, w, h, 'dusk', R); ground(x, w, h, h * 0.86, '#a8845a'); dome(x, w * 0.5, h * 0.42, w * 0.16, '#e3b24a'); temple(x, w * 0.5, h * 0.9, w * 0.8, h * 0.5, '#f2e8d4', 8); tower(x, w * 0.1, h * 0.86, w * 0.1, h * 0.5, '#e6dcc8'); tower(x, w * 0.9, h * 0.86, w * 0.1, h * 0.5, '#e6dcc8'); },
    guild: function (x, w, h, R) { sky(x, w, h, 'inside', R); rect(x, w * 0.1, h * 0.2, w * 0.8, h * 0.75, '#4a2a4a'); for (var i = 0; i < 3; i++) { poly(x, [[w * (0.2 + i * 0.25), h * 0.22], [w * (0.3 + i * 0.25), h * 0.22], [w * (0.3 + i * 0.25), h * 0.6], [w * (0.25 + i * 0.25), h * 0.52], [w * (0.2 + i * 0.25), h * 0.6]], ['#7a4396', '#e3b24a', '#7a4396'][i]); } rect(x, w * 0.25, h * 0.72, w * 0.5, h * 0.08, '#8a5a34'); glow(x, w * 0.5, h * 0.62, 34, 'rgba(255,210,140,.45)'); },
    /* ----- prodigi ----- */
    road: function (x, w, h, R) { sky(x, w, h, 'dusk', R); sun(x, w * 0.5, h * 0.42, h * 0.1, '#ffd890'); hills(x, w, h, h * 0.5, '#6a5a6a', R); hills(x, w, h, h * 0.6, '#7a6a4a', R); ground(x, w, h, h * 0.62, '#8a7a4a'); poly(x, [[w * 0.48, h * 0.6], [w * 0.52, h * 0.6], [w * 0.8, h], [w * 0.2, h]], '#c8b494'); x.strokeStyle = 'rgba(60,40,20,.5)'; for (var i = 0; i < 7; i++) { var yy = h * 0.6 + (i * i) * h * 0.012; x.beginPath(); x.moveTo(w * 0.5 - (yy - h * 0.6) * 0.75, yy); x.lineTo(w * 0.5 + (yy - h * 0.6) * 0.75, yy); x.stroke(); } for (var k = 0; k < 4; k++) { cypress(x, w * (0.38 - k * 0.09), h * (0.64 + k * 0.08), h * (0.12 + k * 0.08)); cypress(x, w * (0.62 + k * 0.09), h * (0.64 + k * 0.08), h * (0.12 + k * 0.08)); } },
    hippodrome: function (x, w, h, R) { sky(x, w, h, 'day', R); hills(x, w, h, h * 0.44, '#8aa05a', R); x.fillStyle = '#d8c8a4'; x.beginPath(); x.ellipse(w / 2, h * 0.72, w * 0.48, h * 0.26, 0, 0, 7); x.fill(); ink(x); x.fillStyle = '#c8a86a'; x.beginPath(); x.ellipse(w / 2, h * 0.74, w * 0.38, h * 0.17, 0, 0, 7); x.fill(); rect(x, w * 0.28, h * 0.72, w * 0.44, 4, '#efe4cc'); obeliskMini(x, w * 0.5, h * 0.72, h * 0.22); horse(x, w * 0.3, h * 0.86, h * 0.16, '#3a2418'); horse(x, w * 0.62, h * 0.66, h * 0.14, '#6a3a24'); for (var i = 0; i < 16; i++) { x.fillStyle = ['#c8372b', '#2f64b0', '#e3b24a', '#f2e6c8'][i % 4]; x.fillRect(w * 0.05 + i * w * 0.057, h * 0.48 + Math.sin(i) * 2, 3, 5); } },
    colossus: function (x, w, h, R) { sky(x, w, h, 'dawn', R); sun(x, w * 0.82, h * 0.5, h * 0.08); sea(x, w, h, h * 0.66); rect(x, w * 0.2, h * 0.82, w * 0.14, h * 0.18, '#b8a888'); rect(x, w * 0.66, h * 0.82, w * 0.14, h * 0.18, '#b8a888'); var col = '#b07a3a'; x.fillStyle = col; x.beginPath(); x.moveTo(w * 0.27, h * 0.82); x.lineTo(w * 0.44, h * 0.42); x.lineTo(w * 0.56, h * 0.42); x.lineTo(w * 0.73, h * 0.82); x.lineTo(w * 0.62, h * 0.82); x.lineTo(w * 0.5, h * 0.55); x.lineTo(w * 0.38, h * 0.82); x.closePath(); x.fill(); ink(x); poly(x, [[w * 0.43, h * 0.44], [w * 0.57, h * 0.44], [w * 0.55, h * 0.2], [w * 0.45, h * 0.2]], col); x.beginPath(); x.arc(w * 0.5, h * 0.14, h * 0.065, 0, 7); x.fill(); ink(x); x.strokeStyle = col; x.lineWidth = 5; x.beginPath(); x.moveTo(w * 0.55, h * 0.24); x.lineTo(w * 0.66, h * 0.06); x.stroke(); glow(x, w * 0.67, h * 0.05, 14, 'rgba(255,200,100,.9)'); for (var r = 0; r < 7; r++) { x.strokeStyle = '#e3b24a'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(w * 0.5 + Math.cos(r - 3) * h * 0.07, h * 0.14 + Math.sin(r - 3) * h * 0.07); x.lineTo(w * 0.5 + Math.cos(r - 3) * h * 0.11, h * 0.14 + Math.sin(r - 3) * h * 0.11); x.stroke(); } sail(x, w * 0.5, h * 0.95, h * 0.08, '#f2e6c8'); },
    library: function (x, w, h, R) { sky(x, w, h, 'night', R); glow(x, w * 0.5, h * 0.35, w * 0.4, 'rgba(120,140,255,.25)'); ground(x, w, h, h * 0.86, '#5a5a6a'); dome(x, w * 0.5, h * 0.42, w * 0.2, '#3a4a8a'); x.fillStyle = '#ffe9ad'; for (var s = 0; s < 9; s++) { x.beginPath(); x.arc(w * 0.5 + Math.cos(s * 0.8 + 3.3) * w * 0.13, h * 0.4 + Math.sin(s * 0.8 + 3.3) * w * 0.1, 1.4, 0, 7); x.fill(); } temple(x, w * 0.5, h * 0.92, w * 0.7, h * 0.5, '#e6dcc8', 7); for (var i = 0; i < 6; i++) { glow(x, w * (0.22 + i * 0.112), h * 0.75, 7, 'rgba(255,210,130,.75)'); } },
    lighthouse: function (x, w, h, R) { sky(x, w, h, 'dusk', R); sea(x, w, h, h * 0.7, '#2a4a7a'); poly(x, [[w * 0.3, h], [w * 0.36, h * 0.74], [w * 0.64, h * 0.74], [w * 0.7, h]], '#8a7a6a'); poly(x, [[w * 0.4, h * 0.76], [w * 0.43, h * 0.34], [w * 0.57, h * 0.34], [w * 0.6, h * 0.76]], '#e6dcc8'); poly(x, [[w * 0.44, h * 0.34], [w * 0.46, h * 0.18], [w * 0.54, h * 0.18], [w * 0.56, h * 0.34]], '#d8ccb4'); x.fillStyle = 'rgba(140,230,255,.25)'; x.beginPath(); x.moveTo(w * 0.5, h * 0.12); x.lineTo(0, h * 0.02); x.lineTo(0, h * 0.24); x.fill(); x.beginPath(); x.moveTo(w * 0.5, h * 0.12); x.lineTo(w, h * 0.04); x.lineTo(w, h * 0.22); x.fill(); glow(x, w * 0.5, h * 0.12, h * 0.22, 'rgba(160,240,255,.95)'); poly(x, [[w * 0.47, h * 0.18], [w * 0.5, h * 0.04], [w * 0.53, h * 0.18]], '#c8f4ff'); sail(x, w * 0.16, h * 0.82, h * 0.08, '#f2e6c8'); },
    gardens: function (x, w, h, R) { sky(x, w, h, 'day', R); for (var i = 0; i < 4; i++) { var tw = w * (0.86 - i * 0.18), ty = h * (0.92 - i * 0.18); rect(x, w / 2 - tw / 2, ty - h * 0.14, tw, h * 0.14, '#d8c8a4'); for (var k = 0; k < 7 - i; k++) { x.fillStyle = ['#4a8a3a', '#6aa04a', '#3a7a3a'][k % 3]; x.beginPath(); x.ellipse(w / 2 - tw / 2 + 8 + k * (tw - 16) / Math.max(1, 6 - i), ty - h * 0.14, 8, 6, 0, 0, 7); x.fill(); } x.strokeStyle = 'rgba(120,200,255,.85)'; x.lineWidth = 2; x.beginPath(); x.moveTo(w / 2 + tw / 2 - 6, ty - h * 0.14); x.lineTo(w / 2 + tw / 2 - 4, ty); x.stroke(); } x.fillStyle = '#e05a8a'; for (var f = 0; f < 18; f++) { x.beginPath(); x.arc(w * (0.1 + R() * 0.8), h * (0.3 + R() * 0.6), 1.4, 0, 7); x.fill(); } },
    crypt: function (x, w, h, R) { sky(x, w, h, 'night', R); x.fillStyle = '#f6ecd0'; x.beginPath(); x.arc(w * 0.82, h * 0.2, h * 0.08, 0, 7); x.fill(); hills(x, w, h, h * 0.8, '#2a2a3a', R); rect(x, w * 0.24, h * 0.56, w * 0.52, h * 0.3, '#b8b0a0'); for (var k = 0; k < 6; k++) column(x, w * (0.28 + k * 0.088), h * 0.56, h * 0.18, 3.4, '#d8d0c0'); for (var s = 0; s < 4; s++) rect(x, w * (0.3 + s * 0.04), h * (0.36 - s * 0.05), w * (0.4 - s * 0.08), h * 0.05, '#c8c0b0'); glow(x, w * 0.5, h * 0.76, 22, 'rgba(255,200,120,.6)'); rect(x, w * 0.46, h * 0.72, w * 0.08, h * 0.14, '#3a2a1a'); },
    port: function (x, w, h, R) { sky(x, w, h, 'day', R); sea(x, w, h, h * 0.55); for (var i = 0; i < 9; i++) sail(x, w * (0.08 + (i % 5) * 0.21 + (i > 4 ? 0.1 : 0)), h * (i > 4 ? 0.7 : 0.88), h * (i > 4 ? 0.08 : 0.12), ['#f2e6c8', '#e8c890', '#c84a3a'][i % 3]); rect(x, 0, h * 0.9, w, h * 0.1, '#a8845a'); tower(x, w * 0.92, h * 0.9, w * 0.08, h * 0.45, '#c4b494'); },
    ziggurat: function (x, w, h, R) { sky(x, w, h, 'gold', R); sun(x, w * 0.5, h * 0.2, h * 0.09, '#fff0b0'); ground(x, w, h, h * 0.86, '#d8a860'); for (var i = 0; i < 5; i++) { var tw = w * (0.8 - i * 0.14), th = h * 0.12; rect(x, w / 2 - tw / 2, h * 0.86 - th * (i + 1), tw, th, ['#d8b07a', '#cca470', '#c09866', '#b48c5c', '#a88052'][i]); } rect(x, w * 0.47, h * 0.26, w * 0.06, h * 0.6, '#8a6a42'); for (var k = 0; k < 2; k++) cypress(x, w * (0.06 + k * 0.88), h * 0.9, h * 0.3, '#3a5a2a'); },
    sphinx: function (x, w, h, R) {
      sky(x, w, h, 'dusk', R); sun(x, w * 0.84, h * 0.36, h * 0.07);
      poly(x, [[w * 0.66, h * 0.66], [w * 0.78, h * 0.38], [w * 0.9, h * 0.66]], '#b8844a'); poly(x, [[w * 0.84, h * 0.66], [w * 0.92, h * 0.5], [w, h * 0.66]], '#a8743a');
      ground(x, w, h, h * 0.66, '#d0a060');
      var c = '#d8aa6a';
      x.fillStyle = c; x.beginPath(); x.moveTo(w * 0.1, h * 0.86); x.quadraticCurveTo(w * 0.08, h * 0.6, w * 0.24, h * 0.6); x.lineTo(w * 0.5, h * 0.62); x.lineTo(w * 0.56, h * 0.86); x.closePath(); x.fill(); ink(x);
      rect(x, w * 0.5, h * 0.8, w * 0.3, h * 0.06, shade(c, 0.1));
      poly(x, [[w * 0.48, h * 0.86], [w * 0.5, h * 0.56], [w * 0.62, h * 0.54], [w * 0.62, h * 0.82]], c);
      poly(x, [[w * 0.49, h * 0.6], [w * 0.52, h * 0.3], [w * 0.64, h * 0.3], [w * 0.68, h * 0.6]], '#e3b24a');
      x.strokeStyle = '#2f5a8a'; x.lineWidth = 2.2;
      for (var i = 0; i < 5; i++) { x.beginPath(); x.moveTo(w * (0.5 + i * 0.009), h * (0.58 - i * 0.055)); x.lineTo(w * (0.665 - i * 0.008), h * (0.58 - i * 0.055)); x.stroke(); }
      x.fillStyle = c; x.beginPath(); x.ellipse(w * 0.58, h * 0.42, w * 0.032, h * 0.085, 0, 0, 7); x.fill(); ink(x, 0.9);
      x.fillStyle = '#2a1608'; x.fillRect(w * 0.567, h * 0.4, 2, 1.5); x.fillRect(w * 0.588, h * 0.4, 2, 1.5);
      rect(x, w * 0.566, h * 0.5, w * 0.028, h * 0.06, '#e3b24a');
    },
    thunder: function (x, w, h, R) { sky(x, w, h, 'storm', R); poly(x, [[0, h], [w * 0.3, h * 0.4], [w * 0.5, h * 0.55], [w * 0.7, h * 0.3], [w, h * 0.7], [w, h]], '#5a5a6a'); rect(x, w * 0.36, h * 0.6, w * 0.28, h * 0.3, '#e6dcc8'); rect(x, w * 0.4, h * 0.36, w * 0.2, h * 0.26, '#c8a040'); rect(x, w * 0.36, h * 0.56, w * 0.28, h * 0.06, '#e3b24a'); glow(x, w * 0.2, h * 0.2, 40, 'rgba(255,255,200,.5)'); x.strokeStyle = '#fff6b0'; x.lineWidth = 3; x.beginPath(); x.moveTo(w * 0.24, 0); x.lineTo(w * 0.18, h * 0.18); x.lineTo(w * 0.26, h * 0.2); x.lineTo(w * 0.16, h * 0.46); x.stroke(); x.beginPath(); x.moveTo(w * 0.86, 0); x.lineTo(w * 0.8, h * 0.14); x.lineTo(w * 0.86, h * 0.16); x.lineTo(w * 0.78, h * 0.34); x.stroke(); },
    moon: function (x, w, h, R) { sky(x, w, h, 'night', R); glow(x, w * 0.5, h * 0.32, h * 0.5, 'rgba(220,230,255,.35)'); x.fillStyle = '#f2eedc'; x.beginPath(); x.arc(w * 0.5, h * 0.3, h * 0.2, 0, 7); x.fill(); x.fillStyle = 'rgba(160,160,180,.35)'; [[-0.06, -0.04, 0.04], [0.05, 0.03, 0.03], [-0.02, 0.07, 0.025]].forEach(function (q) { x.beginPath(); x.arc(w * 0.5 + q[0] * w, h * 0.3 + q[1] * h, q[2] * w, 0, 7); x.fill(); }); hills(x, w, h, h * 0.78, '#1e2440', R); temple(x, w * 0.5, h * 0.92, w * 0.66, h * 0.48, '#d8d8e8', 8); cypress(x, w * 0.08, h * 0.92, h * 0.4, '#1a3a2a'); cypress(x, w * 0.92, h * 0.92, h * 0.36, '#1a3a2a'); }
  };
  function obeliskMini(x, cx, by, s) { poly(x, [[cx - s * 0.08, by], [cx - s * 0.05, by - s], [cx, by - s * 1.12], [cx + s * 0.05, by - s], [cx + s * 0.08, by]], '#e6cc94'); }
  function paintScene(cv, key, seed) {
    var x = cv.getContext('2d'), w = cv.width, h = cv.height, R = rng(seed || hash(key));
    x.save(); (SCENES[key] || SCENES.temple)(x, w, h, R); x.restore();
    grain(x, w, h, R); vignette(x, w, h);
  }
  function paintArts(scope) {
    Array.prototype.forEach.call((scope || document).querySelectorAll('canvas[data-art]:not([data-painted]),canvas[data-wart]:not([data-painted])'), function (cv) {
      cv.setAttribute('data-painted', '1');
      try {
        var id = cv.getAttribute('data-art') || cv.getAttribute('data-wart'), c = CARD[id] || WON[id];
        paintScene(cv, c ? c.art : id, hash(id));
      } catch (e) {}
    });
  }
  root.DuelloArt = { ICONS: ICONS, TOKICON: TOKICON, COLHEX: COLHEX, COLNAME: COLNAME, RESNAME: RESNAME, SCINAME: SCINAME, CHAINNAME: CHAINNAME,
    ic: ic, coin: coin, vp: vp, sci: sci, chain: chain, chip: chip, resList: resList, costHTML: costHTML, fxHTML: fxHTML, wfxHTML: wfxHTML, fxText: fxText, wfxText: wfxText,
    cardHTML: cardHTML, backHTML: backHTML, wonderHTML: wonderHTML, tokenHTML: tokenHTML, tokenDisc: tokenDisc, paintArts: paintArts, paintScene: paintScene, esc: esc, CARD: CARD, WON: WON, TOK: TOK };
})(typeof self !== 'undefined' ? self : this);
