/* Il menu dei giochi: le tre linee in alto a sinistra aprono la raccolta, un tocco porta nell'altro mondo. */
(function (root) {
  'use strict';
  var GAMES = [
    { id: 'maghi', href: 'index.html', name: 'Il Tavolo dei Maghi', sub: 'Carte e previsioni · da 3 a 6 giocatori', img: 'art/hub/maghi.webp', bg: '#141a2e', fg: '#ffe9ad' },
    { id: 'feudo', href: 'feudo.html', name: 'Il Feudo', sub: 'Tessere, città e seguaci · da 2 a 6 giocatori', img: 'art/hub/feudo.webp', bg: '#2c3f22', fg: '#ffe9ad' },
    { id: 'sabbie', href: 'sabbie.html', name: "Sabbie dell'Impero", sub: 'Carte, agenti e vermi delle sabbie · da 2 a 6 giocatori', img: 'art/hub/sabbie.webp', bg: '#3a1f14', fg: '#ffe3b0' },
    { id: 'duello', href: 'duello.html', name: 'Duello dei Prodigi', sub: 'Carte, città e prodigi · per 2 giocatori', img: 'art/hub/duello.webp', bg: '#13213f', fg: '#ffe7a8' },
    { id: 'rotte', href: 'rotte.html', name: 'Rotte Segrete', sub: 'Parole e indizi a squadre · da 2 a 16 e più persone', img: 'art/hub/rotte.webp', bg: '#123a4a', fg: '#ffe7a8' },
    { id: 'lanterne', href: 'lanterne.html', name: 'Cento Lanterne', sub: 'Indizi, tutti insieme · da 2 a 24 persone', img: 'art/hub/lanterne.webp', bg: '#1b1740', fg: '#ffdf9a' }
  ];
  var cur = null, box = null;
  var tt = function (s) { return root.T ? root.T(s) : s; };
  function build() {
    box = document.createElement('div');
    box.className = 'hub'; box.hidden = true;
    box.innerHTML = '<div class="hub-panel sheet-paper" role="dialog" aria-modal="true" aria-labelledby="hubTitle"><button class="x" data-hubclose aria-label="' + tt('Chiudi') + '">×</button>' +
      '<div class="hub-brand"><img src="icons/icon-192.png" alt=""><b>Ludoteca</b></div><h2 id="hubTitle">' + tt('I giochi') + '</h2><p class="hint">' + tt('Scegli a cosa giocare. Profilo, nome e lingua restano gli stessi.') + '</p><div class="hub-list"></div>' +
      '<p class="hub-soon">' + tt('Altri giochi in arrivo.') + '</p></div>';
    document.body.appendChild(box);
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.closest('[data-hubclose]')) return close();
      var c = e.target.closest('[data-game]');
      if (c) go(c.dataset.game);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
    root.addEventListener('langchange', render);
    render();
  }
  function render() {
    if (!box) return;
    box.querySelector('#hubTitle').textContent = tt('I giochi');
    box.querySelector('.hint').textContent = tt('Scegli a cosa giocare. Profilo, nome e lingua restano gli stessi.');
    box.querySelector('.hub-soon').textContent = tt('Altri giochi in arrivo.');
    box.querySelector('.hub-list').innerHTML = GAMES.map(function (g) {
      var here = g.id === cur;
      return '<button class="hub-card' + (here ? ' here' : '') + '" data-game="' + g.id + '" style="--bg:' + g.bg + ';--fg:' + g.fg + '">' +
        '<img src="' + g.img + '" alt="" loading="lazy"><span class="hub-txt"><span class="hub-name">' + tt(g.name) + '</span><span class="hub-sub">' + tt(g.sub) + '</span></span>' +
        (here ? '<span class="hub-here">' + tt('Sei qui') + '</span>' : '') + '</button>';
    }).join('');
  }
  /* le pagine degli altri giochi si scaricano in anticipo, così il passaggio è immediato */
  var fetched = false;
  function prefetch() {
    if (fetched) return; fetched = true;
    GAMES.forEach(function (g) { if (g.id === cur) return; var l = document.createElement('link'); l.rel = 'prefetch'; l.href = g.href; document.head.appendChild(l); });
  }
  function open() { if (!box) build(); prefetch(); box.hidden = false; requestAnimationFrame(function () { box.classList.add('open'); }); var f = box.querySelector('.hub-card:not(.here)'); if (f) f.focus(); }
  function close() { if (!box) return; box.classList.remove('open'); setTimeout(function () { box.hidden = true; }, 220); }
  function go(id) {
    var g = GAMES.filter(function (x) { return x.id === id; })[0];
    if (!g || id === cur) return close();
    try { localStorage.setItem('tavolo_lastgame', id); sessionStorage.setItem('hub_arrive', JSON.stringify({ id: id, name: tt(g.name), bg: g.bg, fg: g.fg })); } catch (e) {}
    var veil = document.createElement('div');
    veil.className = 'hubveil'; veil.style.setProperty('--bg', g.bg); veil.style.setProperty('--fg', g.fg);
    veil.innerHTML = '<span>' + tt(g.name) + '</span>';
    document.body.appendChild(veil);
    void veil.offsetWidth;
    veil.classList.add('in');
    var gone = false, leave = function () { if (gone) return; gone = true; location.href = g.href; };
    veil.addEventListener('transitionend', function (e) { if (e.target === veil) leave(); });
    setTimeout(leave, 600);
  }
  /* arrivo: la schermata col nome è già disegnata dalla pagina (html[data-arrive]); sfuma quando il gioco è pronto */
  function arrive() {
    var de = document.documentElement;
    try { sessionStorage.removeItem('hub_arrive'); } catch (e) {}
    if (!de.hasAttribute('data-arrive')) return;
    var done = function () { de.classList.add('arrive-out'); setTimeout(function () { de.removeAttribute('data-arrive'); de.classList.remove('arrive-out'); }, 750); };
    var start = function () { requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(done, 180); }); }); };
    if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 400); })]).then(start); else start();
  }
  root.Hub = {
    GAMES: GAMES,
    init: function (id) {
      cur = id;
      Array.prototype.forEach.call(document.querySelectorAll('[data-hub]'), function (b) { b.addEventListener('click', open); });
      arrive();
    },
    open: open, close: close
  };
})(typeof self !== 'undefined' ? self : this);
