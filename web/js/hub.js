/* Il menu dei giochi: le tre linee in alto a sinistra aprono la raccolta, un tocco porta nell'altro mondo. */
(function (root) {
  'use strict';
  var GAMES = [
    { id: 'maghi', href: 'index.html', name: 'Il Tavolo dei Maghi', sub: 'Carte e previsioni · da 3 a 6 giocatori', img: 'art/hub/maghi.webp', bg: '#141a2e', fg: '#ffe9ad' },
    { id: 'feudo', href: 'feudo.html', name: 'Il Feudo', sub: 'Tessere, città e seguaci · da 2 a 6 giocatori', img: 'art/hub/feudo.webp', bg: '#2c3f22', fg: '#ffe9ad' },
    { id: 'sabbie', href: 'sabbie.html', name: "Sabbie dell'Impero", sub: 'Carte, agenti e vermi delle sabbie · da 2 a 4 giocatori', img: 'art/hub/sabbie.webp', bg: '#3a1f14', fg: '#ffe3b0' }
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
        '<img src="' + g.img + '" alt="" loading="lazy"><span class="hub-name">' + tt(g.name) + '</span><span class="hub-sub">' + tt(g.sub) + '</span>' +
        (here ? '<span class="hub-here">' + tt('Sei qui') + '</span>' : '') + '</button>';
    }).join('');
  }
  function open() { if (!box) build(); box.hidden = false; requestAnimationFrame(function () { box.classList.add('open'); }); var f = box.querySelector('.hub-card:not(.here)'); if (f) f.focus(); }
  function close() { if (!box) return; box.classList.remove('open'); setTimeout(function () { box.hidden = true; }, 220); }
  function go(id) {
    var g = GAMES.filter(function (x) { return x.id === id; })[0];
    if (!g || id === cur) return close();
    try { localStorage.setItem('tavolo_lastgame', id); sessionStorage.setItem('hub_arrive', id); } catch (e) {}
    var veil = document.createElement('div');
    veil.className = 'hubveil'; veil.style.setProperty('--bg', g.bg); veil.style.setProperty('--fg', g.fg);
    veil.innerHTML = '<span>' + tt(g.name) + '</span>';
    document.body.appendChild(veil);
    requestAnimationFrame(function () { veil.classList.add('in'); });
    setTimeout(function () { location.href = g.href; }, 520);
  }
  function arrive() {
    var id = null; try { id = sessionStorage.getItem('hub_arrive'); sessionStorage.removeItem('hub_arrive'); } catch (e) {}
    if (id !== cur) return;
    var g = GAMES.filter(function (x) { return x.id === id; })[0];
    var veil = document.createElement('div');
    veil.className = 'hubveil in'; veil.style.setProperty('--bg', g.bg); veil.style.setProperty('--fg', g.fg);
    veil.innerHTML = '<span>' + tt(g.name) + '</span>';
    document.body.appendChild(veil);
    setTimeout(function () { veil.classList.add('out'); }, 120);
    setTimeout(function () { veil.remove(); }, 900);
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
