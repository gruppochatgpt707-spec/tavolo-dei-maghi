/* Icona della Ludoteca: una carta, una tessera e una pedina sul tavolo, con lo stesso pennello delle carte. */
(function (root) {
  'use strict';
  var A = root.ART, f = A.f;
  function rr(cx, cy, w, h, r, deg) {
    var pts = [], k, n = 5;
    [[w / 2 - r, -h / 2 + r, -90], [w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90], [-w / 2 + r, -h / 2 + r, 180]].forEach(function (c) {
      for (k = 0; k <= n; k++) { var a = (c[2] + k * 90 / n) * Math.PI / 180; pts.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); }
    });
    return pts.map(function (p) { return A.rot([cx + p[0], cy + p[1]], [cx, cy], deg || 0); });
  }
  A.logo = function (opt) {
    opt = opt || {};
    A.uid = 0;
    var S = 1024, s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">' + A.defs(11);
    s += '<radialGradient id="lbg" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#f3b45a"/><stop offset=".45" stop-color="#b8522e"/><stop offset="1" stop-color="#3a1a3a"/></radialGradient>';
    s += '<rect width="1024" height="1024" fill="url(#lbg)"/>';
    s += '<g filter="url(#rough)">';
    /* raggi di luce */
    for (var k = 0; k < 16; k++) { var a = k * 22.5; s += '<path d="' + A.poly([A.polar([512, 470], 120, a - 3), A.polar([512, 470], 760, a - 6), A.polar([512, 470], 760, a + 6), A.polar([512, 470], 120, a + 3)], true) + '" fill="#ffe2a0" opacity="' + (k % 2 ? 0.06 : 0.11) + '"/>'; }
    /* il tavolo */
    s += A.shape([[60, 780], [964, 780], [1000, 1030], [24, 1030]], { fill: '#7a4a2a', k: 6, ink: 7, rimColor: '#c88a4a', rim: 5 });
    /* carta (a sinistra) */
    var card = rr(360, 500, 300, 440, 30, -14);
    s += A.shape(card.map(function (p) { return [p[0] + 18, p[1] + 22]; }), { fill: '#2a120e', shade: false, ink: 0 }).replace(/fill="#2a120e"/, 'fill="#2a120e" opacity=".35"');
    s += A.shape(card, { fill: '#f6ead0', k: 6, ink: 8, rimColor: '#fff8e8', rim: 4 });
    s += A.shape(rr(360, 500, 244, 384, 18, -14), { fill: '#2b4a8f', k: 4, ink: 5, shade: false });
    var st = []; for (var q = 0; q < 10; q++) st.push(A.polar(A.rot([360, 490], [360, 500], -14), q % 2 ? 40 : 98, q * 36 - 90 - 14));
    s += A.shape(st, { fill: '#ffd24a', k: 5, ink: 7, rimColor: '#fff2b0' });
    /* tessera (a destra) */
    var tile = rr(680, 520, 330, 330, 22, 12);
    s += A.shape(tile.map(function (p) { return [p[0] + 18, p[1] + 22]; }), { fill: '#2a120e', shade: false, ink: 0 }).replace(/fill="#2a120e"/, 'fill="#2a120e" opacity=".35"');
    s += A.shape(tile, { fill: '#7fae4f', k: 6, ink: 8, rimColor: '#c8e890', rim: 4 });
    var R = function (x, y) { return A.rot([x, y], [680, 520], 12); };
    s += '<clipPath id="ltc"><path d="' + A.poly(tile, true) + '"/></clipPath><g clip-path="url(#ltc)">';
    var cap = [R(500, 340), R(860, 340), R(860, 400)]; for (var u = 1; u < 8; u++) { var t = u / 8; cap.push(R(860 - t * 360, 400 + Math.sin(t * Math.PI) * 70)); } cap.push(R(500, 400));
    s += A.shape(cap, { fill: '#dcc392', k: 4, ink: 0, shade: false });
    var wall = []; for (var w = 0; w <= 8; w++) { var tw = w / 8; wall.push(R(860 - tw * 360, 400 + Math.sin(tw * Math.PI) * 70)); }
    s += A.inkLine(wall, 22, 5, '#8a7e6a', { vary: 0.15 });
    [[560, 378], [628, 398], [700, 402], [772, 392], [826, 372], [600, 356], [740, 358]].forEach(function (h, i) {
      var c = R(h[0], h[1]), ww = 26;
      s += A.shape([[c[0] - ww, c[1] - 6], [c[0] + ww, c[1] - 6], [c[0] + ww, c[1] + 22], [c[0] - ww, c[1] + 22]], { fill: '#f3e6c8', k: 2, ink: 4, shade: false });
      s += A.shape([[c[0] - ww - 6, c[1] - 4], [c[0], c[1] - 30], [c[0] + ww + 6, c[1] - 4]], { fill: i % 2 ? '#c8452f' : '#a8382a', k: 2, ink: 4, shade: false });
    });
    s += A.inkLine([R(690, 700), R(700, 620), R(684, 540), R(690, 470)], 52, 3, '#5a4020', { vary: 0.1 });
    s += A.inkLine([R(690, 700), R(700, 620), R(684, 540), R(690, 470)], 38, 4, '#efe0b0', { vary: 0.1 });
    [[570, 600], [800, 560], [805, 650]].forEach(function (tq) { var c = R(tq[0], tq[1]); s += A.shape(A.ellipsePts(c, 36, 32, 9), { fill: '#3f7a2a', k: 5, ink: 5, rimColor: '#9fd070', rim: 3 }); });
    s += '</g>';
    /* pedina davanti */
    var mp = [[512, 470], [560, 488], [574, 540], [552, 580], [650, 622], [676, 668], [640, 700], [596, 700], [636, 820], [604, 850], [556, 850], [512, 770], [468, 850], [420, 850], [388, 820], [428, 700], [384, 700], [348, 668], [374, 622], [472, 580], [450, 540], [464, 488]];
    s += A.shape(mp.map(function (p) { return [p[0] + 20, p[1] + 24]; }), { fill: '#2a120e', shade: false, ink: 0 }).replace(/fill="#2a120e"/, 'fill="#2a120e" opacity=".4"');
    s += A.shape(mp, { fill: '#d23a2a', k: 8, ink: 9, rimColor: '#ff9a7a', rim: 6 });
    s += '</g>';
    if (!opt.flat) s += '<rect width="1024" height="1024" filter="url(#grain)" opacity=".35" style="mix-blend-mode:multiply"/>';
    return s + '</svg>';
  };
})(typeof self !== 'undefined' ? self : this);
