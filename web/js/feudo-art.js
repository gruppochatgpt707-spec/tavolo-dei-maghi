/* Il Feudo: disegno delle tessere e delle pedine, tutto generato dal codice (grafica originale). */
(function (root) {
  'use strict';
  var F = root.Feudo;
  var cache = {}, cacheN = 0, thumbs = {};
  function srand(str) { var s = 0; for (var i = 0; i < str.length; i++) s = (s * 131 + str.charCodeAt(i)) % 2147483647; s = s || 7; return function () { s = (s * 48271) % 2147483647; return s / 2147483647; }; }
  /* rotazione di un punto del quadrato unitario attorno al centro, k quarti di giro in senso orario */
  function rp(x, y, k) { for (var i = 0; i < k; i++) { var t = x; x = 1 - y; y = t; } return [x, y]; }
  var SC = [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]];

  function P(S) { return new Path2D(); }
  function mv(p, S, k, x, y) { var q = rp(x, y, k); p.moveTo(q[0] * S, q[1] * S); }
  function ln(p, S, k, x, y) { var q = rp(x, y, k); p.lineTo(q[0] * S, q[1] * S); }
  function bz(p, S, k, a, b, c, d, e, f) { var q1 = rp(a, b, k), q2 = rp(c, d, k), q3 = rp(e, f, k); p.bezierCurveTo(q1[0] * S, q1[1] * S, q2[0] * S, q2[1] * S, q3[0] * S, q3[1] * S); }

  /* Forme delle città: area da riempire e tratto di mura (solo verso l'interno della tessera) */
  function cityShape(sides, S, tight) {
    var fill = new Path2D(), wall = new Path2D(), n = sides.length, k;
    if (n === 4) { fill.rect(0, 0, S, S); return { fill: fill, wall: wall, k: 0, type: 'full' }; }
    if (n === 1) {
      k = sides[0];
      mv(fill, S, k, 0, 0); ln(fill, S, k, 1, 0); bz(fill, S, k, 0.82, 0.38, 0.18, 0.38, 0, 0);
      mv(wall, S, k, 1, 0); bz(wall, S, k, 0.82, 0.38, 0.18, 0.38, 0, 0);
      return { fill: fill, wall: wall, k: k, type: 'cap' };
    }
    if (n === 2 && (sides[0] + 2) % 4 === sides[1]) {
      k = sides.indexOf(0) >= 0 ? 0 : 1;
      mv(fill, S, k, 0, 0); ln(fill, S, k, 1, 0); bz(fill, S, k, 0.7, 0.32, 0.7, 0.68, 1, 1); ln(fill, S, k, 0, 1); bz(fill, S, k, 0.3, 0.68, 0.3, 0.32, 0, 0);
      mv(wall, S, k, 1, 0); bz(wall, S, k, 0.7, 0.32, 0.7, 0.68, 1, 1); mv(wall, S, k, 0, 1); bz(wall, S, k, 0.3, 0.68, 0.3, 0.32, 0, 0);
      return { fill: fill, wall: wall, k: k, type: 'band' };
    }
    if (n === 2) {
      k = sides.filter(function (s) { return sides.indexOf((s + 3) % 4) >= 0; })[0];
      var c1 = tight ? [0.3, 0.7] : [0.26, 0.58], c2 = tight ? [0.7, 0.3] : [0.58, 0.26];
      mv(fill, S, k, 1, 0); ln(fill, S, k, 0, 0); ln(fill, S, k, 0, 1); bz(fill, S, k, c1[0], c1[1], c2[0], c2[1], 1, 0);
      mv(wall, S, k, 0, 1); bz(wall, S, k, c1[0], c1[1], c2[0], c2[1], 1, 0);
      return { fill: fill, wall: wall, k: k, type: 'corner' };
    }
    var miss = [0, 1, 2, 3].filter(function (s) { return sides.indexOf(s) < 0; })[0];
    k = (miss + 2) % 4;
    mv(fill, S, k, 0, 1); ln(fill, S, k, 0, 0); ln(fill, S, k, 1, 0); ln(fill, S, k, 1, 1); bz(fill, S, k, 0.76, 0.6, 0.24, 0.6, 0, 1);
    mv(wall, S, k, 1, 1); bz(wall, S, k, 0.76, 0.6, 0.24, 0.6, 0, 1);
    return { fill: fill, wall: wall, k: k, type: 'three' };
  }
  function linePath(f, S) {
    var p = new Path2D(), a = SC[f.s[0]];
    p.moveTo(a[0] * S, a[1] * S);
    if (f.s.length === 1) p.lineTo(S / 2, S / 2);
    else {
      var b = SC[f.s[1]];
      if ((f.s[0] + 2) % 4 === f.s[1]) p.lineTo(b[0] * S, b[1] * S);
      else p.quadraticCurveTo(S / 2, S / 2, b[0] * S, b[1] * S);
    }
    return p;
  }

  /* ---- Elementi di decoro ---- */
  function tree(c, x, y, r, R) {
    c.fillStyle = 'rgba(20,40,10,.3)'; c.beginPath(); c.ellipse(x + r * 0.35, y + r * 0.55, r * 1.1, r * 0.62, 0, 0, 7); c.fill();
    c.fillStyle = '#6a4424'; c.fillRect(x - r * 0.12, y, r * 0.24, r * 0.75);
    var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1);
    var hue = R() < 0.5 ? ['#7fae4f', '#3f6e2a', '#2c4f1d'] : ['#93b35a', '#4d7a2c', '#33561f'];
    g.addColorStop(0, hue[0]); g.addColorStop(0.6, hue[1]); g.addColorStop(1, hue[2]);
    c.fillStyle = g;
    c.beginPath();
    for (var i = 0; i < 7; i++) { var a = i / 7 * Math.PI * 2, rr = r * (0.75 + R() * 0.3); c.arc(x + Math.cos(a) * r * 0.32, y + Math.sin(a) * r * 0.32, rr * 0.62, 0, 7); }
    c.fill();
    c.strokeStyle = 'rgba(25,45,15,.55)'; c.lineWidth = Math.max(0.7, r * 0.08); c.stroke();
    c.fillStyle = 'rgba(230,245,170,.35)'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.35, r * 0.28, 0, 7); c.fill();
  }
  function bush(c, x, y, r, R) {
    c.fillStyle = 'rgba(20,40,10,.25)'; c.beginPath(); c.ellipse(x + r * 0.2, y + r * 0.35, r * 1.1, r * 0.5, 0, 0, 7); c.fill();
    c.fillStyle = R() < 0.5 ? '#5f8f36' : '#6e9a3e';
    c.beginPath(); [-0.5, 0, 0.5].forEach(function (d) { c.arc(x + d * r, y - Math.abs(d) * r * 0.2, r * 0.55, 0, 7); }); c.fill();
    if (R() < 0.6) { c.fillStyle = ['#f2d36a', '#f0f0f0', '#e98aa8'][Math.floor(R() * 3)]; for (var i = 0; i < 3; i++) { c.beginPath(); c.arc(x + (R() - 0.5) * r * 1.2, y - R() * r * 0.4, r * 0.12, 0, 7); c.fill(); } }
  }
  function sheep(c, x, y, s) {
    c.fillStyle = 'rgba(30,40,10,.3)'; c.beginPath(); c.ellipse(x + s * 0.1, y + s * 0.35, s * 0.7, s * 0.25, 0, 0, 7); c.fill();
    c.fillStyle = '#3a3030'; c.fillRect(x - s * 0.35, y + s * 0.05, s * 0.1, s * 0.3); c.fillRect(x + s * 0.2, y + s * 0.05, s * 0.1, s * 0.3);
    c.fillStyle = '#f6f1e4'; c.beginPath(); [-0.3, 0, 0.3].forEach(function (d) { c.arc(x + d * s, y, s * 0.3, 0, 7); }); c.fill();
    c.strokeStyle = 'rgba(80,70,50,.5)'; c.lineWidth = s * 0.06; c.stroke();
    c.fillStyle = '#3a3030'; c.beginPath(); c.ellipse(x + s * 0.62, y - s * 0.05, s * 0.18, s * 0.14, 0, 0, 7); c.fill();
  }
  function house(c, x, y, w, R, roofCol) {
    var h = w * (0.55 + R() * 0.25);
    if (!roofCol && R() < 0.12) { tower(c, x, y, w * 0.8, R); return; }
    c.fillStyle = 'rgba(40,25,10,.3)'; c.fillRect(x - w / 2 + w * 0.12, y - h / 2 + w * 0.12, w, h);
    c.fillStyle = ['#efe3c6', '#f3e8d2', '#e6d5b2', '#eadcc0'][Math.floor(R() * 4)]; c.fillRect(x - w / 2, y - h / 2, w, h);
    c.strokeStyle = 'rgba(60,30,15,.45)'; c.lineWidth = Math.max(0.6, w * 0.04); c.strokeRect(x - w / 2, y - h / 2, w, h);
    c.fillStyle = 'rgba(70,90,110,.6)'; c.fillRect(x - w * 0.36, y - h * 0.02, w * 0.14, h * 0.18); c.fillRect(x + w * 0.22, y - h * 0.02, w * 0.14, h * 0.18);
    c.fillStyle = roofCol || ['#b8452f', '#a23a27', '#c4583a', '#9a4a2c'][Math.floor(R() * 4)];
    c.beginPath(); c.moveTo(x - w / 2 - w * 0.08, y - h / 2 + h * 0.48); c.lineTo(x, y - h / 2 - h * 0.35); c.lineTo(x + w / 2 + w * 0.08, y - h / 2 + h * 0.48); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(60,30,15,.55)'; c.lineWidth = Math.max(0.6, w * 0.05); c.stroke();
    c.fillStyle = 'rgba(70,40,20,.65)'; c.fillRect(x - w * 0.08, y + h * 0.05, w * 0.16, h * 0.42);
  }
  function tower(c, x, y, w, R) {
    var h = w * 1.25;
    c.fillStyle = 'rgba(40,25,10,.3)'; c.fillRect(x - w / 2 + w * 0.15, y - h / 2 + w * 0.15, w, h);
    c.fillStyle = '#d9ccb0'; c.fillRect(x - w / 2, y - h / 2, w, h);
    c.strokeStyle = 'rgba(60,40,20,.6)'; c.lineWidth = Math.max(0.6, w * 0.05); c.strokeRect(x - w / 2, y - h / 2, w, h);
    c.fillStyle = '#5f6f86'; c.beginPath(); c.moveTo(x - w * 0.62, y - h / 2); c.lineTo(x, y - h / 2 - w * 0.75); c.lineTo(x + w * 0.62, y - h / 2); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#c8372b'; c.beginPath(); c.moveTo(x, y - h / 2 - w * 0.75); c.lineTo(x, y - h / 2 - w * 1.05); c.lineTo(x + w * 0.35, y - h / 2 - w * 0.95); c.lineTo(x, y - h / 2 - w * 0.85); c.fill();
    c.fillStyle = 'rgba(40,30,20,.7)'; c.fillRect(x - w * 0.1, y - h * 0.15, w * 0.2, h * 0.22);
  }
  function shield(c, x, y, s) {
    c.save(); c.translate(x + s * 0.12, y + s * 0.16); c.globalAlpha = 0.35;
    c.beginPath(); c.moveTo(-s, -s); c.lineTo(s, -s); c.lineTo(s, s * 0.2); c.quadraticCurveTo(s * 0.9, s * 1.1, 0, s * 1.45); c.quadraticCurveTo(-s * 0.9, s * 1.1, -s, s * 0.2); c.closePath(); c.fillStyle = '#1a1008'; c.fill();
    c.restore();
    c.save(); c.translate(x, y);
    c.beginPath(); c.moveTo(-s, -s); c.lineTo(s, -s); c.lineTo(s, s * 0.2); c.quadraticCurveTo(s * 0.9, s * 1.1, 0, s * 1.45); c.quadraticCurveTo(-s * 0.9, s * 1.1, -s, s * 0.2); c.closePath();
    var sg = c.createLinearGradient(-s, -s, s, s); sg.addColorStop(0, '#4a7fd6'); sg.addColorStop(1, '#1f4590');
    c.fillStyle = sg; c.fill(); c.lineWidth = s * 0.34; c.strokeStyle = '#2a1a0a'; c.stroke(); c.lineWidth = s * 0.2; c.strokeStyle = '#f2cf5a'; c.stroke();
    c.beginPath(); c.moveTo(-s * 0.6, -s * 0.15); c.lineTo(0, s * 0.5); c.lineTo(s * 0.6, -s * 0.15); c.lineWidth = s * 0.28; c.strokeStyle = '#f6e7b6'; c.lineJoin = 'round'; c.stroke();
    c.restore();
  }
  function cathedral(c, x, y, s) {
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(40,25,10,.3)'; c.fillRect(-s * 0.55, -s * 0.15, s * 1.25, s * 0.95);
    c.fillStyle = '#f2e9d2'; c.fillRect(-s * 0.6, -s * 0.25, s * 1.2, s * 0.85);
    c.fillRect(-s * 0.6, -s * 0.85, s * 0.34, s * 0.7); c.fillRect(s * 0.26, -s * 0.85, s * 0.34, s * 0.7);
    c.fillStyle = '#5f6f86';
    [[-0.6, -0.85], [0.26, -0.85]].forEach(function (p) { c.beginPath(); c.moveTo(p[0] * s - s * 0.04, p[1] * s); c.lineTo(p[0] * s + s * 0.17, p[1] * s - s * 0.42); c.lineTo(p[0] * s + s * 0.38, p[1] * s); c.closePath(); c.fill(); });
    c.beginPath(); c.moveTo(-s * 0.66, -s * 0.25); c.lineTo(0, -s * 0.7); c.lineTo(s * 0.66, -s * 0.25); c.closePath(); c.fillStyle = '#5f6f86'; c.fill();
    c.fillStyle = '#7a5a2a'; c.beginPath(); c.arc(0, s * 0.18, s * 0.17, Math.PI, 0); c.lineTo(s * 0.17, s * 0.6); c.lineTo(-s * 0.17, s * 0.6); c.fill();
    c.fillStyle = '#e8b84a'; c.beginPath(); c.arc(0, -s * 0.33, s * 0.1, 0, 7); c.fill();
    c.strokeStyle = 'rgba(50,40,30,.6)'; c.lineWidth = s * 0.04; c.strokeRect(-s * 0.6, -s * 0.25, s * 1.2, s * 0.85);
    c.restore();
  }
  function cloister(c, x, y, s) {
    c.save(); c.translate(x, y);
    c.fillStyle = '#5d8a37'; c.beginPath(); c.ellipse(0, s * 0.15, s * 1.05, s * 0.8, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(240,230,200,.8)'; c.lineWidth = s * 0.05; c.stroke();
    c.fillStyle = 'rgba(40,25,10,.3)'; c.fillRect(-s * 0.5, -s * 0.05, s * 1.12, s * 0.7);
    c.fillStyle = '#f0e6cd'; c.fillRect(-s * 0.58, -s * 0.15, s * 1.0, s * 0.7);
    c.fillStyle = '#a8442f'; c.beginPath(); c.moveTo(-s * 0.66, -s * 0.12); c.lineTo(-s * 0.08, -s * 0.58); c.lineTo(s * 0.5, -s * 0.12); c.closePath(); c.fill();
    c.fillStyle = '#e9dcbd'; c.fillRect(s * 0.38, -s * 0.62, s * 0.3, s * 1.17);
    c.fillStyle = '#8c3a28'; c.beginPath(); c.moveTo(s * 0.33, -s * 0.62); c.lineTo(s * 0.53, -s * 0.95); c.lineTo(s * 0.73, -s * 0.62); c.closePath(); c.fill();
    c.fillStyle = '#3a2a1a'; c.fillRect(s * 0.47, -s * 0.48, s * 0.12, s * 0.16);
    c.fillStyle = '#6a4b2b'; c.beginPath(); c.arc(-s * 0.08, s * 0.32, s * 0.11, Math.PI, 0); c.lineTo(s * 0.03, s * 0.55); c.lineTo(-s * 0.19, s * 0.55); c.fill();
    c.strokeStyle = 'rgba(60,30,15,.5)'; c.lineWidth = s * 0.035; c.strokeRect(-s * 0.58, -s * 0.15, s * 1.0, s * 0.7);
    c.restore();
  }
  function well(c, x, y, s) {
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(40,25,10,.3)'; c.beginPath(); c.arc(s * 0.12, s * 0.12, s * 0.55, 0, 7); c.fill();
    c.fillStyle = '#b8ab95'; c.beginPath(); c.arc(0, 0, s * 0.55, 0, 7); c.fill();
    c.fillStyle = '#3b6f99'; c.beginPath(); c.arc(0, 0, s * 0.32, 0, 7); c.fill();
    c.strokeStyle = '#6d6252'; c.lineWidth = s * 0.08; c.beginPath(); c.arc(0, 0, s * 0.55, 0, 7); c.stroke();
    c.restore();
  }
  function inn(c, x, y, s, R) {
    c.save();
    var lg = c.createRadialGradient(x - s * 0.6, y + s * 0.05, s * 0.05, x - s * 0.5, y + s * 0.15, s * 0.7);
    lg.addColorStop(0, '#7cc0ea'); lg.addColorStop(1, '#2f74ad');
    c.fillStyle = '#c3cf8e'; c.beginPath(); c.ellipse(x - s * 0.5, y + s * 0.15, s * 0.72, s * 0.48, -0.3, 0, 7); c.fill();
    c.fillStyle = lg; c.beginPath(); c.ellipse(x - s * 0.5, y + s * 0.15, s * 0.62, s * 0.4, -0.3, 0, 7); c.fill();
    c.strokeStyle = 'rgba(20,60,100,.6)'; c.lineWidth = s * 0.05; c.stroke();
    c.strokeStyle = 'rgba(230,245,255,.75)'; c.lineWidth = s * 0.04; c.beginPath(); c.moveTo(x - s * 0.8, y + s * 0.05); c.quadraticCurveTo(x - s * 0.65, y - s * 0.02, x - s * 0.5, y + s * 0.05); c.stroke();
    c.strokeStyle = '#4d6a2a'; c.lineWidth = s * 0.04; [[-1.05, 0.25], [-0.98, 0.38], [-0.12, 0.42]].forEach(function (q) { c.beginPath(); c.moveTo(x + q[0] * s, y + q[1] * s); c.lineTo(x + q[0] * s - s * 0.04, y + q[1] * s - s * 0.25); c.stroke(); });
    house(c, x + s * 0.38, y - s * 0.05, s * 0.85, R, '#7b4a2a');
    c.fillStyle = '#3a220e'; c.fillRect(x + s * 0.82, y - s * 0.45, s * 0.05, s * 0.4);
    c.fillStyle = '#f2c94c'; c.strokeStyle = '#3a220e'; c.lineWidth = s * 0.04; c.fillRect(x + s * 0.72, y - s * 0.36, s * 0.26, s * 0.18); c.strokeRect(x + s * 0.72, y - s * 0.36, s * 0.26, s * 0.18);
    c.restore();
  }
  var GOOD_COL = { wine: '#7a2b48', grain: '#d8a933', cloth: '#3f6fb3' };
  function good(c, x, y, s, kind) {
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(20,10,0,.35)'; c.beginPath(); c.arc(s * 0.08, s * 0.1, s * 0.66, 0, 7); c.fill();
    c.fillStyle = '#fff8e2'; c.beginPath(); c.arc(0, 0, s * 0.64, 0, 7); c.fill();
    c.lineWidth = s * 0.12; c.strokeStyle = GOOD_COL[kind]; c.stroke(); c.lineWidth = s * 0.05; c.strokeStyle = '#3a220e'; c.beginPath(); c.arc(0, 0, s * 0.71, 0, 7); c.stroke();
    c.fillStyle = GOOD_COL[kind]; c.strokeStyle = 'rgba(40,20,10,.7)'; c.lineWidth = s * 0.06;
    if (kind === 'wine') { c.beginPath(); c.ellipse(0, s * 0.04, s * 0.3, s * 0.36, 0, 0, 7); c.fill(); c.stroke(); c.fillRect(-s * 0.08, -s * 0.46, s * 0.16, s * 0.18); }
    else if (kind === 'grain') { for (var i = -1; i <= 1; i++) { c.beginPath(); c.ellipse(i * s * 0.15, -s * 0.12, s * 0.09, s * 0.22, i * 0.35, 0, 7); c.fill(); c.stroke(); } c.fillRect(-s * 0.04, -s * 0.02, s * 0.08, s * 0.42); }
    else { c.beginPath(); c.rect(-s * 0.36, -s * 0.24, s * 0.72, s * 0.48); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.moveTo(-s * 0.2, -s * 0.24); c.lineTo(-s * 0.2, s * 0.24); c.moveTo(s * 0.1, -s * 0.24); c.lineTo(s * 0.1, s * 0.24); c.stroke(); }
    c.restore();
  }

  /* ---- Una tessera intera, orientamento originale ---- */
  /* la tessera viene disegnata già ruotata, così case, stemmi e chiese restano dritti */
  function render(id, S, r) {
    var t0 = F.TILES[id], t = t0, cv = document.createElement('canvas'), c;
    if (r) { t = {}; Object.keys(t0).forEach(function (k) { t[k] = t0[k]; }); var ro = F.rot(id, r); ['feats', 'spots', 'sides', 'sideFeat', 'halfFeat'].forEach(function (k) { t[k] = ro[k]; }); }
    cv.width = cv.height = S; c = cv.getContext('2d');
    var R = srand(id + 'x');
    /* prato */
    var bg = c.createLinearGradient(0, 0, S, S); bg.addColorStop(0, '#86ad55'); bg.addColorStop(1, '#6a9443');
    c.fillStyle = bg; c.fillRect(0, 0, S, S);
    for (var i = 0; i < S * 1.6; i++) {
      var x = R() * S, y = R() * S, l = S * (0.008 + R() * 0.02);
      c.strokeStyle = R() < 0.5 ? 'rgba(170,205,110,.35)' : 'rgba(55,90,30,.28)';
      c.lineWidth = Math.max(0.6, S * 0.004); c.beginPath(); c.moveTo(x, y); c.lineTo(x + l * 0.3, y - l); c.stroke();
    }
    for (var pz = 0; pz < 5; pz++) { var px = R() * S, py = R() * S, pr = S * (0.12 + R() * 0.16); var pg = c.createRadialGradient(px, py, 0, px, py, pr); pg.addColorStop(0, R() < 0.5 ? 'rgba(170,200,95,.35)' : 'rgba(80,120,45,.25)'); pg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = pg; c.fillRect(px - pr, py - pr, pr * 2, pr * 2); }
    for (var j = 0; j < 16; j++) { var fx0 = R() * S, fy0 = R() * S; c.fillStyle = ['rgba(255,235,140,.85)', 'rgba(255,255,255,.8)', 'rgba(235,140,180,.75)', 'rgba(190,170,255,.7)'][j % 4]; for (var fq = 0; fq < 3; fq++) { c.beginPath(); c.arc(fx0 + (R() - 0.5) * S * 0.03, fy0 + (R() - 0.5) * S * 0.03, S * 0.007, 0, 7); c.fill(); } }
    if (t.abbey) {
      c.fillStyle = '#b9ab8e'; c.fillRect(S * 0.08, S * 0.08, S * 0.84, S * 0.84);
      c.strokeStyle = '#7f725b'; c.lineWidth = S * 0.04; c.strokeRect(S * 0.08, S * 0.08, S * 0.84, S * 0.84);
      cloister(c, S * 0.47, S * 0.52, S * 0.3);
      return cv;
    }
    var rivers = t.feats.filter(function (f) { return f.k === 'river'; }), roads = t.feats.filter(function (f) { return f.k === 'road'; });
    var cities = t.feats.filter(function (f) { return f.k === 'city'; }), hasCl = t.feats.some(function (f) { return f.k === 'cloister'; });
    var block = [];
    var cityShapes = cities.map(function (f) { return cityShape(f.s, S, cities.length === 2 && cities.every(function (x) { return x.s.length === 2; })); });
    var roadPaths = roads.map(function (f) { return linePath(f, S); });
    var riverPaths = rivers.map(function (f) { return linePath(f, S); });
    /* alberi lontani da strade, fiumi, città ed edifici */
    var probe = document.createElement('canvas').getContext('2d');
    function free(x, y, m) {
      probe.lineWidth = S * 0.2 + m;
      if (roadPaths.some(function (p) { return probe.isPointInStroke(p, x, y); })) return false;
      probe.lineWidth = S * 0.3 + m;
      if (riverPaths.some(function (p) { return probe.isPointInStroke(p, x, y); })) return false;
      if (cityShapes.some(function (cs) { return probe.isPointInPath(cs.fill, x, y); })) return false;
      probe.lineWidth = S * 0.09 + m;
      if (cityShapes.some(function (cs) { return probe.isPointInStroke(cs.wall, x, y); })) return false;
      if ((hasCl || roads.filter(function (f) { return f.s.length === 1; }).length >= 3 || rivers.some(function (f) { return f.s.length === 1; })) && Math.hypot(x - S / 2, y - S / 2) < S * 0.3) return false;
      return block.every(function (b) { return Math.hypot(x - b[0], y - b[1]) > b[2]; });
    }
    var nt = 3 + Math.floor(R() * 4), nb = 2 + Math.floor(R() * 3), ns = R() < 0.35 ? 1 + Math.floor(R() * 2) : 0;
    for (var tries = 0; tries < 90 && (nt > 0 || nb > 0 || ns > 0); tries++) {
      var tx = S * (0.08 + R() * 0.84), ty = S * (0.08 + R() * 0.84), tr = S * (0.05 + R() * 0.03);
      if (nt > 0) { if (free(tx, ty, tr * 2)) { tree(c, tx, ty, tr, R); block.push([tx, ty, tr * 2.4]); nt--; if (R() < 0.5) { var t2x = tx + tr * 1.4, t2y = ty + tr * 0.4; if (free(t2x, t2y, tr * 1.6)) { tree(c, t2x, t2y, tr * 0.8, R); block.push([t2x, t2y, tr * 2]); } } } }
      else if (nb > 0) { if (free(tx, ty, tr * 1.4)) { bush(c, tx, ty, tr * 0.6, R); block.push([tx, ty, tr * 1.6]); nb--; } }
      else if (free(tx, ty, tr * 1.6)) { sheep(c, tx, ty, S * 0.09); block.push([tx, ty, tr * 2]); ns--; }
    }
    /* fiume */
    riverPaths.forEach(function (p, ri) {
      c.lineCap = 'butt';
      c.strokeStyle = '#c3cf8e'; c.lineWidth = S * 0.25; c.stroke(p);
      c.strokeStyle = '#3f86bf'; c.lineWidth = S * 0.17; c.stroke(p);
      c.strokeStyle = '#2c6aa0'; c.lineWidth = S * 0.09; c.stroke(p);
      c.strokeStyle = 'rgba(190,225,245,.75)'; c.lineWidth = S * 0.018; c.setLineDash([S * 0.05, S * 0.07]); c.stroke(p); c.setLineDash([]);
      if (rivers[ri].s.length === 1) {
        c.fillStyle = '#c3cf8e'; c.beginPath(); c.ellipse(S / 2, S / 2, S * 0.27, S * 0.22, 0, 0, 7); c.fill();
        c.fillStyle = '#3f86bf'; c.beginPath(); c.ellipse(S / 2, S / 2, S * 0.22, S * 0.17, 0, 0, 7); c.fill();
        c.fillStyle = 'rgba(200,230,250,.6)'; c.beginPath(); c.ellipse(S * 0.45, S * 0.46, S * 0.08, S * 0.03, 0, 0, 7); c.fill();
        if (t.spring) { c.fillStyle = '#9d9380'; [[0.3, 0.38], [0.68, 0.4], [0.62, 0.66], [0.34, 0.64]].forEach(function (q) { c.beginPath(); c.arc(q[0] * S, q[1] * S, S * 0.035, 0, 7); c.fill(); }); }
      }
    });
    /* strade */
    roadPaths.forEach(function (p, ri) {
      c.lineCap = roads[ri].s.length === 1 ? 'round' : 'butt';
      c.strokeStyle = 'rgba(50,32,12,.45)'; c.lineWidth = S * 0.16; c.stroke(p);
      c.strokeStyle = '#a89270'; c.lineWidth = S * 0.135; c.setLineDash([S * 0.025, S * 0.012]); c.stroke(p); c.setLineDash([]);
      c.strokeStyle = '#e6d6aa'; c.lineWidth = S * 0.11; c.stroke(p);
      c.strokeStyle = 'rgba(150,120,70,.5)'; c.lineWidth = S * 0.012; c.setLineDash([S * 0.025, S * 0.045]); c.stroke(p); c.setLineDash([]);
    });
    if (rivers.length && roads.length && rivers[0].s.length === 2 && roads.some(function (f) { return f.s.length === 2 && (f.s[0] + 2) % 4 === f.s[1]; })) {
      /* ponte */
      c.save(); var horiz = roads[0].s.indexOf(1) >= 0;
      c.translate(S / 2, S / 2); if (!horiz) c.rotate(Math.PI / 2);
      c.fillStyle = '#b39b74'; c.fillRect(-S * 0.17, -S * 0.085, S * 0.34, S * 0.17);
      c.strokeStyle = '#6f5b3c'; c.lineWidth = S * 0.025; c.strokeRect(-S * 0.17, -S * 0.085, S * 0.34, S * 0.17);
      c.restore();
    }
    var ends = roads.filter(function (f) { return f.s.length === 1; }).length;
    /* città */
    cityShapes.forEach(function (cs, ci) {
      var f = cities[ci];
      c.save(); c.clip(cs.fill);
      var cg = c.createRadialGradient(S / 2, S / 2, S * 0.1, S / 2, S / 2, S * 0.8);
      cg.addColorStop(0, '#dcc89e'); cg.addColorStop(1, '#c5ab78');
      c.fillStyle = cg; c.fillRect(0, 0, S, S);
      for (var b = 0; b < S * 0.5; b++) { c.fillStyle = R() < 0.5 ? 'rgba(120,90,50,.12)' : 'rgba(255,245,215,.15)'; c.fillRect(R() * S, R() * S, S * 0.03, S * 0.012); }
      var step = S * 0.17, houses = [];
      for (var hy = step * 0.4; hy < S; hy += step * 0.92) for (var hx = step * 0.4 + ((hy / step) % 2) * step * 0.4; hx < S; hx += step * 1.05) {
        var jx = hx + (R() - 0.5) * step * 0.4, jy = hy + (R() - 0.5) * step * 0.3;
        if (c.isPointInPath(cs.fill, jx, jy) && !probe.isPointInStroke((probe.lineWidth = S * 0.16, cs.wall), jx, jy)) houses.push([jx, jy]);
      }
      houses.forEach(function (h) { if (R() < 0.9) house(c, h[0], h[1], step * (0.6 + R() * 0.18), R); });
      c.restore();
      /* mura */
      c.lineCap = 'round';
      c.strokeStyle = '#5a5143'; c.lineWidth = S * 0.075; c.stroke(cs.wall);
      c.strokeStyle = '#a69a85'; c.lineWidth = S * 0.05; c.stroke(cs.wall);
      c.strokeStyle = '#d8cdb6'; c.lineWidth = S * 0.03; c.setLineDash([S * 0.028, S * 0.022]); c.lineCap = 'butt'; c.stroke(cs.wall); c.setLineDash([]); c.lineCap = 'round';
      var sp = t.spots[t.feats.indexOf(f)], cx = (sp[0] + 0.5) * S, cy = (sp[1] + 0.5) * S;
      if (f.cat) cathedral(c, S / 2, S * 0.5, S * 0.27);
      if (f.pen) { var pq = cs.type === 'full' ? [0.22, 0.2] : cs.type === 'cap' ? rp(0.24, 0.12, cs.k) : cs.type === 'corner' ? rp(0.12, 0.2, cs.k) : cs.type === 'band' ? rp(0.5, 0.12, cs.k) : rp(0.15, 0.25, cs.k); shield(c, pq[0] * S, pq[1] * S, S * 0.085); }
      if (f.good) { var gq = cs.type === 'full' ? [0.76, 0.74] : cs.type === 'cap' ? rp(0.74, 0.12, cs.k) : cs.type === 'corner' ? rp(0.28, 0.1, cs.k) : cs.type === 'band' ? rp(0.5, 0.88, cs.k) : rp(0.85, 0.25, cs.k); good(c, gq[0] * S, gq[1] * S, S * 0.14, f.good); }
    });
    t.feats.forEach(function (f, i) {
      if (f.k === 'road' && f.inn) {
        var sp = t.spots[i], ax = (sp[0] + 0.5) * S, ay = (sp[1] + 0.5) * S, side = f.s[0], off = side % 2 ? [0, -0.16] : [0.16, 0];
        inn(c, ax + off[0] * S, ay + off[1] * S, S * 0.21, R);
      }
    });
    if (hasCl) cloister(c, S / 2, S * 0.5, S * 0.25);
    else if (ends >= 3 || (ends === 2 && !cities.length && !rivers.length)) well(c, S / 2, S / 2, S * 0.11);
    /* luce e bordo */
    var vg = c.createRadialGradient(S * 0.4, S * 0.35, S * 0.2, S / 2, S / 2, S * 0.75);
    vg.addColorStop(0, 'rgba(255,250,220,.08)'); vg.addColorStop(1, 'rgba(30,20,5,.18)');
    c.fillStyle = vg; c.fillRect(0, 0, S, S);
    c.strokeStyle = 'rgba(40,28,10,.35)'; c.lineWidth = Math.max(1, S * 0.012); c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, S - c.lineWidth, S - c.lineWidth);
    c.strokeStyle = 'rgba(255,250,225,.18)'; c.lineWidth = Math.max(1, S * 0.008); c.strokeRect(S * 0.012, S * 0.012, S * 0.976, S * 0.976);
    return cv;
  }
  function tileCanvas(id, S, r) {
    r = ((r || 0) % 4 + 4) % 4;
    var k = id + '@' + r + '@' + S;
    if (!cache[k]) { if (++cacheN > 140) { cache = {}; cacheN = 1; } cache[k] = render(id, S, r); }
    return cache[k];
  }
  function thumb(id, r, px) {
    var k = id + '@' + (r || 0) + '@' + (px || 96);
    if (thumbs[k]) return thumbs[k];
    var S = px || 96, cv = document.createElement('canvas'); cv.width = cv.height = S;
    var c = cv.getContext('2d');
    c.drawImage(tileCanvas(id, S * 2, r), 0, 0, S, S);
    thumbs[k] = cv.toDataURL('image/png');
    return thumbs[k];
  }

  /* ---- Pedine ---- */
  var MEEPLE = new Path2D('M50 4c10 0 17 8 17 17 0 5-2 9-5 12l24 10c6 3 9 7 9 12 0 6-5 9-10 9H71l11 28c2 5-1 9-6 9H59l-9-19-9 19H24c-5 0-8-4-6-9l11-28H15c-5 0-10-3-10-9 0-5 3-9 9-12l24-10c-3-3-5-7-5-12 0-9 7-17 17-17z');
  var BUILDER = new Path2D('M50 0l14 8-4 10c4 3 6 7 6 11 0 4-1 7-4 10l20 8c6 3 9 7 9 12 0 6-5 9-10 9H71l11 23c2 5-1 9-6 9H59l-9-17-9 17H24c-5 0-8-4-6-9l11-23H15c-5 0-10-3-10-9 0-5 3-9 9-12l20-8c-3-3-4-6-4-10 0-4 2-8 6-11l-4-10z');
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    var m = function (v) { return Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))); };
    return 'rgb(' + m(r) + ',' + m(g) + ',' + m(b) + ')';
  }
  function figure(c, x, y, size, color, kind, lying) {
    c.save(); c.translate(x, y);
    if (kind === 'pig') {
      var s = size * 0.55;
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(s * 0.1, s * 0.15, s * 0.9, s * 0.55, 0, 0, 7); c.fill();
      c.fillStyle = '#f0a9b6'; c.strokeStyle = shade(color, -0.2); c.lineWidth = s * 0.18;
      c.beginPath(); c.ellipse(0, 0, s * 0.85, s * 0.55, 0, 0, 7); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(s * 0.82, -s * 0.05, s * 0.22, s * 0.18, 0, 0, 7); c.fillStyle = '#e38c9c'; c.fill();
      c.fillStyle = '#3a2020'; c.beginPath(); c.arc(s * 0.5, -s * 0.2, s * 0.07, 0, 7); c.fill();
      c.restore(); return;
    }
    var sc = size / 100 * (kind === 'big' ? 1.3 : 1);
    if (lying) c.rotate(-Math.PI / 2);
    c.scale(sc, sc); c.translate(-50, -52);
    c.save(); c.translate(6, 7); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill(kind === 'b' ? BUILDER : MEEPLE); c.restore();
    var gr = c.createLinearGradient(0, 0, 100, 100); gr.addColorStop(0, shade(color, 0.28)); gr.addColorStop(1, shade(color, -0.25));
    c.fillStyle = gr; c.fill(kind === 'b' ? BUILDER : MEEPLE);
    c.lineWidth = 6; c.strokeStyle = shade(color, -0.55); c.stroke(kind === 'b' ? BUILDER : MEEPLE);
    if (kind === 'big') { c.fillStyle = 'rgba(255,240,190,.85)'; c.beginPath(); c.arc(50, 52, 7, 0, 7); c.fill(); }
    c.restore();
  }
  function figureURL(color, kind, px) {
    var k = 'f' + color + kind + px;
    if (thumbs[k]) return thumbs[k];
    var cv = document.createElement('canvas'); cv.width = cv.height = px; var c = cv.getContext('2d');
    figure(c, px / 2, px / 2, px * 0.8, color, kind, false);
    thumbs[k] = cv.toDataURL('image/png');
    return thumbs[k];
  }

  root.FeudoArt = { tileCanvas: tileCanvas, thumb: thumb, figure: figure, figureURL: figureURL, shade: shade, GOOD_COL: GOOD_COL, goodIcon: function (kind, px) {
    var k = 'g' + kind + px; if (thumbs[k]) return thumbs[k];
    var cv = document.createElement('canvas'); cv.width = cv.height = px; good(cv.getContext('2d'), px / 2, px / 2, px * 0.75, kind);
    return (thumbs[k] = cv.toDataURL('image/png'));
  } };
})(typeof self !== 'undefined' ? self : this);
