/* La memoria di parole e temi già usati. Ogni dispositivo tiene l'elenco di ciò che ha già visto (un bit per voce);
   chi crea la partita mette insieme gli elenchi di tutti e pesca prima ciò che nessuno ha mai visto. */
(function (root) {
  'use strict';
  function bytes(s) { try { return typeof atob === 'function' ? atob(s || '') : Buffer.from(s || '', 'base64').toString('binary'); } catch (e) { return ''; } }
  function b64(s) { return typeof btoa === 'function' ? btoa(s) : Buffer.from(s, 'binary').toString('base64'); }
  function has(b, i) { return ((b.charCodeAt(i >> 3) || 0) >> (i & 7)) & 1; }
  function count(b, n) { var c = 0; for (var i = 0; i < n; i++) c += has(b, i) ? 1 : 0; return c; }
  /* segna le voci idx; quando l'archivio è quasi finito ricomincia da capo */
  function add(s, idx, n) {
    var b = bytes(s), a = [], i;
    for (i = 0; i < Math.ceil(n / 8); i++) a.push(b.charCodeAt(i) || 0);
    var mark = function () { idx.forEach(function (k) { if (k >= 0 && k < n) a[k >> 3] |= 1 << (k & 7); }); };
    mark();
    var out = String.fromCharCode.apply(null, a);
    if (n - count(out, n) < 40) { a = a.map(function () { return 0; }); mark(); out = String.fromCharCode.apply(null, a); }
    return b64(out);
  }
  /* pesca k voci su n: prima le meno viste; back = quante devono essere ritorni voluti; ok(i, scelte) può scartare */
  function pick(n, k, seen, rng, back, ok) {
    var bs = (seen || []).map(bytes), all = [], i;
    for (i = 0; i < n; i++) { var c = 0; bs.forEach(function (b) { c += has(b, i) ? 1 : 0; }); all.push({ i: i, c: c, r: rng() }); }
    var out = [], take = function (list, m) { for (var j = 0; j < list.length && m > 0; j++) if (out.indexOf(list[j].i) < 0 && (!ok || ok(list[j].i, out))) { out.push(list[j].i); m--; } };
    if (back) take(all.filter(function (x) { return x.c > 0; }).sort(function (a, b) { return a.r - b.r; }), Math.min(back, k));
    take(all.sort(function (a, b) { return a.c - b.c || a.r - b.r; }), k - out.length);
    return out;
  }
  var API = { add: add, pick: pick, count: function (s, n) { return count(bytes(s), n); } };
  root.PartyBag = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof self !== 'undefined' ? self : this);
