/* Ritratti per il profilo: personaggi del Feudo e di Sabbie dell'Impero, disegnati con lo stesso pennello delle carte.
   Uso: node render.js portraits [cartella]  ->  un PNG 512x512 per ritratto (poi convertiti in webp). */
(function (root) {
  'use strict';
  var A = root.ART, f = A.f, dark = A.dark, light = A.light;
  function arm(a1, a2, hand) { return { a1: a1, a2: a2, hand: hand || 'fist' }; }
  function leg(a1, a2) { return { a1: a1, a2: a2 }; }
  var POSE = { legs: [leg(6, 3), leg(6, 3)], arms: [arm(14, -18), arm(14, -18)] };
  /* g genere, sk pelle, hs/hc capelli, bd barba, age, e espressione, n naso, t rotazione, w abito, h cappello, hood cappuccio */
  var P = {
    'feudo-castellana': { set: 'feudo', g: 'f', sk: 1, hs: 'bun', hc: 'brn', e: 'smile', n: 'button', t: 0.2, w: { type: 'dress', main: '#7a2a3a', second: '#a8485a', accent: '#e3b24a', trim: '#e3b24a', sleeves: 'bell', cape: { color: '#4a1a26', lining: '#e3b24a', wind: 8 } }, h: { type: 'crown', accent: '#c8372b' } },
    'feudo-cavaliere': { set: 'feudo', g: 'm', sk: 3, hs: 'short', hc: 'dbr', bd: 'goatee', e: 'determined', n: 'long', t: -0.2, w: { type: 'armor', main: '#8a9098', accent: '#e3b24a', cape: { color: '#a82a22', lining: '#e3b24a', wind: 10 } }, h: { type: 'none' } },
    'feudo-contadina': { set: 'feudo', g: 'f', sk: 4, hs: 'braid', hc: 'blk', e: 'laugh', n: 'round', t: 0.25, w: { type: 'dress', main: '#6a8a3a', accent: '#c84a3a', apron: '#efe2c4' }, h: { type: 'kerchief', color: '#c84a3a', accent: '#f6e6c0' } },
    'feudo-monaco': { set: 'feudo', g: 'm', sk: 0, hs: 'bald', hc: 'gry', age: 'old', e: 'calm', n: 'round', t: 0.15, w: { type: 'robe', main: '#6b4a2e', accent: '#d8c49a', trim: '#d8c49a', belt: '#d8c49a', sleeves: 'bell' }, h: { type: 'none' } },
    'feudo-badessa': { set: 'feudo', g: 'f', sk: 2, hs: 'bun', hc: 'gry', age: 'old', e: 'smile', n: 'hook', t: -0.2, w: { type: 'robe', main: '#2a2a34', accent: '#f1ece2', trim: '#f1ece2', sleeves: 'bell' }, h: { type: 'hood', color: '#2a2a34' } },
    'feudo-mastro': { set: 'feudo', g: 'm', sk: 5, hs: 'short', hc: 'blk', bd: 'full', e: 'grin', n: 'round', t: 0.2, bw: 1.2, w: { type: 'tunic', main: '#3a5a8a', accent: '#e3b24a', apron: '#7a4a28', belt: '#4a2a18', sleeves: 'short' }, h: { type: 'cap', color: '#8a5a2a', accent: '#e3b24a' } },
    'feudo-pastore': { set: 'feudo', g: 'm', sk: 2, hs: 'curly', hc: 'brn', e: 'smile', n: 'button', t: -0.25, fr: 1, w: { type: 'tunic', main: '#a88a5a', accent: '#5a7a3a', belt: '#5a3a24' }, h: { type: 'cap', color: '#5a7a3a', accent: '#e8d8a8' } },
    'feudo-mugnaia': { set: 'feudo', g: 'f', sk: 0, hs: 'ponytail', hc: 'gin', e: 'grin', n: 'button', t: 0.3, fr: 1, flour: true, w: { type: 'dress', main: '#c8a86a', accent: '#8a5a2a', apron: '#f7efdc' }, h: { type: 'kerchief', color: '#f7efdc', accent: '#8a5a2a' } },
    'feudo-viandante': { set: 'feudo', g: 'm', sk: 4, hs: 'long', hc: 'gry', bd: 'long', age: 'mid', e: 'smirk', n: 'hook', t: -0.15, w: { type: 'robe', main: '#4a5a3a', accent: '#c8a050', trim: '#c8a050', belt: '#6b4a2a', sleeves: 'long' }, h: { type: 'feather', color: '#5a4030', accent: '#c8a050', feather: '#f3e6c8' } },
    'feudo-locandiere': { set: 'feudo', g: 'm', sk: 1, hs: 'bald', hc: 'dbr', bd: 'mustache', e: 'laugh', n: 'round', t: 0.2, bw: 1.35, w: { type: 'tunic', main: '#8a3a2a', accent: '#e3b24a', apron: '#efe2c4', sleeves: 'short' }, h: { type: 'none' } },
    'feudo-cartografa': { set: 'feudo', g: 'f', sk: 6, hs: 'afro', hc: 'blk', e: 'smile', n: 'round', t: -0.2, glasses: 1, w: { type: 'robe', main: '#2a5a6a', accent: '#e3b24a', trim: '#e3b24a', belt: '#e3b24a', sleeves: 'bell' }, h: { type: 'none' } },
    'feudo-araldo': { set: 'feudo', g: 'm', sk: 3, hs: 'short', hc: 'bln', e: 'grin', n: 'long', t: 0.25, w: { type: 'tunic', pattern: 'diamond', main: '#c8a02a', second: '#2a4a8a', accent: '#f2c442', trim: '#f2c442', sleeves: 'puffy', sleeveColor: '#2a4a8a' }, h: { type: 'feather', color: '#2a4a8a', accent: '#f2c442', feather: '#e39a3a' } },

    'sabbie-principessa': { set: 'sabbie', g: 'f', sk: 2, hs: 'long', hc: 'blk', e: 'calm', n: 'button', t: 0.2, w: { type: 'dress', main: '#c8b080', second: '#e8d8a8', accent: '#e3b24a', trim: '#e3b24a', sleeves: 'bell', cape: { color: '#8a3a22', lining: '#e3b24a', wind: 14 } }, h: { type: 'crown', accent: '#2f62b8' } },
    'sabbie-capitano': { set: 'sabbie', g: 'm', sk: 5, hs: 'short', hc: 'blk', bd: 'goatee', e: 'determined', n: 'long', t: -0.2, w: { type: 'armor', main: '#6a6458', accent: '#c8a050', cape: { color: '#8a3a22', lining: '#c8a050', wind: 12 } }, h: { type: 'none' } },
    'sabbie-reverenda': { set: 'sabbie', g: 'f', sk: 0, hs: 'long', hc: 'wht', age: 'old', e: 'calm', n: 'hook', t: 0.15, w: { type: 'robe', main: '#1e1a24', accent: '#a88ad8', trim: '#a88ad8', belt: '#a88ad8', sleeves: 'bell' }, h: { type: 'hood', color: '#1e1a24' } },
    'sabbie-nomade': { set: 'sabbie', g: 'f', sk: 4, hs: 'braid', hc: 'blk', e: 'determined', n: 'long', t: -0.25, w: { type: 'tunic', main: '#5a4e40', accent: '#a8865a', trousers: '#4a4034', boots: '#3a3028', belt: '#3a2a1e' }, hood: '#a8865a', h: { type: 'none' } },
    'sabbie-mercante': { set: 'sabbie', g: 'm', sk: 3, hs: 'short', hc: 'gry', age: 'mid', e: 'smirk', n: 'hook', t: 0.2, w: { type: 'robe', main: '#3a5a3a', second: '#c8a040', accent: '#c8a040', trim: '#c8a040', belt: '#c8a040', sleeves: 'bell' }, h: { type: 'turban', color: '#c8a040', accent: '#c8372b' } },
    'sabbie-navigatore': { set: 'sabbie', g: 'm', sk: 1, hs: 'bald', hc: 'gry', age: 'old', e: 'surprised', n: 'long', t: -0.15, w: { type: 'robe', main: '#4a3a6a', accent: '#8ae0ff', trim: '#8ae0ff', sleeves: 'long' }, h: { type: 'goggles', lens: '#8ae0ff' } },
    'sabbie-consigliere': { set: 'sabbie', g: 'm', sk: 2, hs: 'short', hc: 'wht', bd: 'long', age: 'old', e: 'calm', n: 'hook', t: 0.2, w: { type: 'robe', main: '#5a1e2a', accent: '#e3b24a', trim: '#e3b24a', panel: 1, second: '#2a1218', sleeves: 'bell' }, h: { type: 'tall', color: '#5a1e2a', accent: '#e3b24a' } },
    'sabbie-contrabbandiera': { set: 'sabbie', g: 'f', sk: 3, hs: 'ponytail', hc: 'aub', e: 'smirk', n: 'button', t: -0.25, fr: 1, w: { type: 'tunic', main: '#4a3a2a', accent: '#c87a1e', trousers: '#3a2e22', boots: '#2a1e14', belt: '#2a1e14' }, h: { type: 'kerchief', color: '#a85a2a', accent: '#f0d8a0' } },
    'sabbie-anziana': { set: 'sabbie', g: 'f', sk: 5, hs: 'bun', hc: 'gry', age: 'old', e: 'smile', n: 'round', t: 0.2, w: { type: 'robe', main: '#8a6a44', accent: '#2f7a9a', trim: '#2f7a9a', sleeves: 'long' }, hood: '#7a5a38', h: { type: 'none' } },
    'sabbie-guerriera': { set: 'sabbie', g: 'f', sk: 6, hs: 'short', hc: 'blk', e: 'determined', n: 'round', t: -0.2, w: { type: 'armor', main: '#7a5a3a', accent: '#2f7a9a', cape: { color: '#3a2a1e', lining: '#c8a050', wind: 16 } }, h: { type: 'none' } },
    'sabbie-imperatore': { set: 'sabbie', g: 'm', sk: 0, hs: 'short', hc: 'gin', bd: 'full', age: 'mid', e: 'smirk', n: 'long', t: 0.15, w: { type: 'robe', main: '#7a1a1a', second: '#e3b24a', accent: '#e3b24a', trim: '#e3b24a', belt: '#e3b24a', sleeves: 'bell', cape: { color: '#4a0e10', lining: '#e3b24a', wind: 10 } }, h: { type: 'kingCrown', accent: '#b8322a' } },
    'duello-architetta': { set: 'duello', g: 'f', sk: 2, hs: 'bun', hc: 'dbr', e: 'smile', n: 'button', t: 0.2, w: { type: 'robe', main: '#e8dcc0', second: '#c8b48a', accent: '#2f64b0', trim: '#2f64b0', belt: '#2f64b0', sleeves: 'bell' }, h: { type: 'none' } },
    'duello-stratega': { set: 'duello', g: 'f', sk: 3, hs: 'ponytail', hc: 'blk', e: 'determined', n: 'long', t: -0.2, w: { type: 'armor', main: '#b07a3a', accent: '#c8372b', cape: { color: '#a82a22', lining: '#e3b24a', wind: 12 } }, h: { type: 'none' } },
    'duello-astronoma': { set: 'duello', g: 'f', sk: 5, hs: 'long', hc: 'blk', e: 'calm', n: 'round', t: 0.15, w: { type: 'robe', main: '#1d3466', accent: '#e3b24a', trim: '#e3b24a', panel: 1, second: '#2a4a88', sleeves: 'bell' }, h: { type: 'none' } },
    'duello-mercante': { set: 'duello', g: 'm', sk: 4, hs: 'short', hc: 'blk', bd: 'full', age: 'mid', e: 'grin', n: 'hook', t: 0.2, bw: 1.2, w: { type: 'robe', main: '#b8522a', second: '#e3b24a', accent: '#e3b24a', trim: '#e3b24a', belt: '#5a2a14', sleeves: 'bell' }, h: { type: 'turban', color: '#e8d8b0', accent: '#2f64b0' } },
    'duello-sacerdotessa': { set: 'duello', g: 'f', sk: 1, hs: 'long', hc: 'aub', e: 'calm', n: 'button', t: -0.15, w: { type: 'dress', main: '#f2ecdc', second: '#e3d4b4', accent: '#e3b24a', trim: '#e3b24a', sleeves: 'bell' }, h: { type: 'leaves', color: '#e3b24a' } },
    'duello-generale': { set: 'duello', g: 'm', sk: 2, hs: 'short', hc: 'gry', bd: 'goatee', age: 'mid', e: 'determined', n: 'long', t: -0.2, w: { type: 'armor', main: '#c8a050', accent: '#a82a22', cape: { color: '#a82a22', lining: '#4a0e10', wind: 14 } }, h: { type: 'cap', color: '#b8902a', accent: '#c8372b' } },
    'duello-poetessa': { set: 'duello', g: 'f', sk: 0, hs: 'wavy', hc: 'gin', e: 'smile', n: 'button', t: 0.25, fr: 1, w: { type: 'dress', main: '#6a9a8a', second: '#a8d0c0', accent: '#f2e6c8', trim: '#f2e6c8', sleeves: 'bell' }, h: { type: 'leaves' } },
    'duello-re': { set: 'duello', g: 'm', sk: 4, hs: 'short', hc: 'blk', bd: 'long', e: 'smirk', n: 'hook', t: 0.15, w: { type: 'robe', main: '#4a2a6a', second: '#e3b24a', accent: '#e3b24a', trim: '#e3b24a', belt: '#e3b24a', sleeves: 'bell', cape: { color: '#2a1a4a', lining: '#e3b24a', wind: 10 } }, h: { type: 'kingCrown', accent: '#2f64b0' } },
    'duello-filosofo': { set: 'duello', g: 'm', sk: 1, hs: 'bald', hc: 'wht', bd: 'long', age: 'old', e: 'calm', n: 'round', t: -0.2, w: { type: 'robe', main: '#efe7d6', accent: '#8a6a3a', trim: '#8a6a3a', sleeves: 'long' }, h: { type: 'none' } },
    'duello-scultrice': { set: 'duello', g: 'f', sk: 3, hs: 'short', hc: 'brn', e: 'grin', n: 'round', t: 0.25, fr: 1, w: { type: 'tunic', main: '#8a6a4a', accent: '#efe7d6', apron: '#d8ccb4', belt: '#4a3020', sleeves: 'short' }, h: { type: 'kerchief', color: '#2f64b0', accent: '#f2e6c8' } },
    'duello-ammiraglio': { set: 'duello', g: 'm', sk: 3, hs: 'curly', hc: 'dbr', bd: 'full', e: 'laugh', n: 'long', t: 0.2, w: { type: 'tunic', main: '#2a4a7a', accent: '#e3b24a', trousers: '#1a2a44', boots: '#3a2414', belt: '#e3b24a', cape: { color: '#1a2a44', lining: '#e3b24a', wind: 16 } }, h: { type: 'none' } },
    'duello-regina': { set: 'duello', g: 'f', sk: 4, hs: 'bob', hc: 'blk', e: 'smirk', n: 'long', t: -0.15, w: { type: 'dress', main: '#f2ecdc', second: '#2f64b0', accent: '#e3b24a', trim: '#e3b24a', sleeves: 'bell' }, h: { type: 'crown', accent: '#2f9a8a' } },
    'sabbie-legionario': { set: 'sabbie', g: 'm', sk: 4, hs: 'short', hc: 'blk', e: 'determined', n: 'round', t: -0.2, w: { type: 'armor', main: '#8a8a80', accent: '#b8322a', cape: { color: '#b8322a', lining: '#e3b24a', wind: 8 } }, h: { type: 'cap', color: '#6a6a62', accent: '#b8322a' } },

    'rotte-capitana': { set: 'rotte', g: 'f', sk: 2, hs: 'wavy', hc: 'aub', e: 'determined', n: 'long', t: 0.2, w: { type: 'tunic', main: '#7a2418', accent: '#e3b24a', trim: '#e3b24a', belt: '#2a1a10', sleeves: 'puffy', sleeveColor: '#f2e6c8', cape: { color: '#12384a', lining: '#e3b24a', wind: 16 } }, h: { type: 'feather', color: '#2a1a14', accent: '#e3b24a', feather: '#c9482f' } },
    'rotte-nostromo': { set: 'rotte', g: 'm', sk: 4, hs: 'bald', hc: 'blk', bd: 'full', age: 'mid', e: 'grin', n: 'round', t: -0.2, bw: 1.35, w: { type: 'tunic', main: '#17757a', accent: '#f2e6c8', belt: '#3a2414', sleeves: 'short' }, h: { type: 'kerchief', color: '#c9482f', accent: '#f2e6c8' } },
    'rotte-cartografa': { set: 'rotte', g: 'f', sk: 5, hs: 'bun', hc: 'blk', e: 'smile', n: 'button', t: 0.25, glasses: 1, w: { type: 'robe', main: '#3a4a7a', accent: '#e3b24a', trim: '#e3b24a', belt: '#e3b24a', sleeves: 'bell' }, h: { type: 'none' } },
    'rotte-cuoco': { set: 'rotte', g: 'm', sk: 1, hs: 'curly', hc: 'gin', bd: 'mustache', e: 'laugh', n: 'round', t: 0.2, bw: 1.3, fr: 1, w: { type: 'tunic', main: '#d8c49a', accent: '#c9482f', apron: '#f7efdc', belt: '#8a5a2a', sleeves: 'short' }, h: { type: 'cap', color: '#f7efdc', accent: '#c9482f' } },
    'rotte-corsara': { set: 'rotte', g: 'f', sk: 6, hs: 'braid', hc: 'blk', e: 'smirk', n: 'round', t: -0.25, w: { type: 'armor', main: '#5a4634', accent: '#e3b24a', cape: { color: '#6a1e3a', lining: '#e3b24a', wind: 18 } }, h: { type: 'kerchief', color: '#6a1e3a', accent: '#e3b24a' } },
    'rotte-guardiano': { set: 'rotte', g: 'm', sk: 0, hs: 'long', hc: 'wht', bd: 'long', age: 'old', e: 'calm', n: 'hook', t: 0.15, w: { type: 'robe', main: '#c8a02a', accent: '#2a3a4a', trim: '#2a3a4a', sleeves: 'long' }, h: { type: 'hood', color: '#c8a02a' } },
    'rotte-mozzo': { set: 'rotte', g: 'm', sk: 3, hs: 'curly', hc: 'dbr', e: 'surprised', n: 'button', t: -0.2, fr: 1, w: { type: 'tunic', main: '#f2e6c8', second: '#2f64b0', accent: '#2f64b0', belt: '#5a3a24', sleeves: 'short' }, h: { type: 'cap', color: '#2f64b0', accent: '#f2e6c8' } },
    'rotte-sirena': { set: 'rotte', g: 'f', sk: 1, hs: 'long', hc: 'gin', e: 'smile', n: 'button', t: 0.2, w: { type: 'dress', main: '#1fa39a', second: '#8adccc', accent: '#ffe7a8', trim: '#ffe7a8', sleeves: 'bell' }, h: { type: 'leaves', color: '#c9688a' } },

    'lanterne-lampionaia': { set: 'lanterne', g: 'f', sk: 3, hs: 'bun', hc: 'blk', e: 'smile', n: 'button', t: 0.2, w: { type: 'robe', main: '#8a2c4a', second: '#e8a040', accent: '#f0c060', trim: '#f0c060', belt: '#f0c060', sleeves: 'bell' }, h: { type: 'none' } },
    'lanterne-soffiatore': { set: 'lanterne', g: 'm', sk: 2, hs: 'short', hc: 'brn', bd: 'goatee', e: 'determined', n: 'long', t: -0.2, w: { type: 'tunic', main: '#4a3a7a', accent: '#f0a63a', apron: '#6a4a2a', belt: '#2a1a14', sleeves: 'short' }, h: { type: 'goggles', lens: '#ffcf6a' } },
    'lanterne-guardiana': { set: 'lanterne', g: 'f', sk: 5, hs: 'long', hc: 'wht', age: 'old', e: 'calm', n: 'hook', t: 0.15, w: { type: 'robe', main: '#2a4a5a', accent: '#f0c060', trim: '#f0c060', sleeves: 'long' }, h: { type: 'hood', color: '#2a4a5a' } },
    'lanterne-monaco': { set: 'lanterne', g: 'm', sk: 4, hs: 'bald', hc: 'gry', age: 'mid', e: 'laugh', n: 'round', t: -0.2, bw: 1.25, w: { type: 'robe', main: '#c8702a', accent: '#7a2c1a', trim: '#7a2c1a', belt: '#7a2c1a', sleeves: 'bell' }, h: { type: 'none' } },
    'lanterne-danzatrice': { set: 'lanterne', g: 'f', sk: 6, hs: 'afro', hc: 'blk', e: 'grin', n: 'round', t: 0.25, w: { type: 'dress', main: '#c8486a', second: '#f0a63a', accent: '#ffe2a0', trim: '#ffe2a0', sleeves: 'bell' }, h: { type: 'leaves', color: '#ffcf6a' } },
    'lanterne-ceraio': { set: 'lanterne', g: 'm', sk: 0, hs: 'short', hc: 'gry', bd: 'full', age: 'old', e: 'smile', n: 'round', t: 0.2, bw: 1.2, w: { type: 'tunic', main: '#6a5a3a', accent: '#f7efdc', apron: '#f0dca8', belt: '#4a2a18' }, h: { type: 'cap', color: '#4a3a7a', accent: '#f0c060' } },
    'lanterne-apprendista': { set: 'lanterne', g: 'f', sk: 1, hs: 'braid', hc: 'bln', e: 'surprised', n: 'button', t: -0.25, fr: 1, w: { type: 'dress', main: '#3a6a7a', accent: '#f0a63a', apron: '#f7efdc' }, h: { type: 'kerchief', color: '#f0a63a', accent: '#fff3d6' } },
    'lanterne-viandante': { set: 'lanterne', g: 'm', sk: 3, hs: 'ponytail', hc: 'blk', e: 'smirk', n: 'long', t: 0.2, w: { type: 'robe', main: '#2a2a4a', accent: '#c8486a', trim: '#c8486a', belt: '#c8486a', sleeves: 'long', cape: { color: '#4a2a6a', lining: '#f0a63a', wind: 12 } }, h: { type: 'none' } }
  };
  function spec(id) {
    var c = P[id], female = c.g === 'f';
    var sp = {
      cx: 300, base: 860, H: 560, bw: c.bw || 1, waist: female ? 0.84 : 1, hip: female ? 1.08 : 1,
      skin: A.SKIN[c.sk], age: c.age,
      hair: { style: c.hs, color: A.HAIR[c.hc], len: 1.5, side: 1 },
      beard: c.bd ? { style: c.bd, color: A.HAIR[c.bc || c.hc] } : null,
      face: { nose: c.n, expr: c.e, turn: c.t || 0, freckles: c.fr, lids: c.age === 'mid', thickBrows: c.g === 'm', glasses: c.glasses },
      lashes: female, garment: c.w, hat: c.h, pose: POSE, props: {}, flour: c.flour, hood: c.hood
    };
    if (sp.beard && sp.beard.style === 'mustache') sp.beard = { style: 'goatee', color: sp.beard.color, mustache: true, only: true };
    return sp;
  }
  /* sfondo: colline e castello per il Feudo; dune e due lune per le Sabbie */
  function backdrop(set, box, seed) {
    var r = A.rng(seed), x = box[0], y = box[1], s = box[2], o = '', gid = 'pb' + (A.uid++);
    var sky = set === 'sabbie' ? ['#3a1e3a', '#b8582e', '#f2b25a'] : set === 'duello' ? ['#22386a', '#c8705a', '#f6cf8a'] : set === 'rotte' ? ['#1f5a78', '#7ac0c0', '#f6e2b0'] : set === 'lanterne' ? ['#17143a', '#4a2a5e', '#b0604a'] : ['#6a9ac8', '#bcd6e0', '#f6e6c0'];
    o += '<linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset=".6" stop-color="' + sky[1] + '"/><stop offset="1" stop-color="' + sky[2] + '"/></linearGradient>';
    o += '<rect x="' + f(x - 20) + '" y="' + f(y - 20) + '" width="' + f(s + 40) + '" height="' + f(s + 40) + '" fill="url(#' + gid + ')"/>';
    var side = r() < 0.5 ? 0.18 : 0.82;
    if (set === 'rotte') {
      o += '<circle cx="' + f(x + s * side) + '" cy="' + f(y + s * 0.24) + '" r="' + f(s * 0.09) + '" fill="#fff2c0" opacity=".9"/>';
      var bx = side < 0.5 ? x + s * 0.84 : x + s * 0.15, by = y + s * 0.6;
      o += '<g transform="translate(' + f(bx) + ' ' + f(by) + ') scale(' + f(s / 420) + ')"><path d="M-46 0h92l-16 26h-60z" fill="#5a3420" stroke="#241208" stroke-width="3"/><path d="M0 0v-120" stroke="#3a2212" stroke-width="5"/><path d="M4 -114q56 38 40 96h-40z" fill="#c9482f" stroke="#5a1a10" stroke-width="3"/><path d="M-4 -96q-44 30 -34 78h34z" fill="#f2e6c8" stroke="#7a6a4a" stroke-width="3"/></g>';
      [[0.66, '#2f8a94'], [0.76, '#1f6a7a'], [0.88, '#12465a']].forEach(function (d, i) {
        var yy = y + s * d[0], pts = [[x - 20, yy + 20]];
        for (var k = 0; k <= 10; k++) pts.push([x - 20 + (s + 40) * k / 10, yy - (k % 2 ? 1 : 0.1) * s * 0.028 - r() * s * 0.01]);
        pts.push([x + s + 20, y + s + 20], [x - 20, y + s + 20]);
        o += A.shape(pts, { fill: d[1], k: 6, ink: 1.6, inkOp: 0.4, shade: false });
      });
    } else if (set === 'lanterne') {
      for (var st = 0; st < 26; st++) o += '<circle cx="' + f(x + r() * s) + '" cy="' + f(y + r() * s * 0.5) + '" r="' + f(s * (0.002 + r() * 0.003)) + '" fill="#fff6dc" opacity="' + f(0.4 + r() * 0.6) + '"/>';
      [[0.12, 0.2, 1], [0.88, 0.14, 0.9], [0.06, 0.52, 0.7], [0.93, 0.48, 1.05], [0.27, 0.07, 0.55], [0.74, 0.05, 0.5]].forEach(function (l) {
        var lx = x + s * l[0], ly = y + s * l[1], k = l[2] * s * 0.05;
        o += '<circle cx="' + f(lx) + '" cy="' + f(ly) + '" r="' + f(k * 2.7) + '" fill="#ffb84a" opacity=".2"/><circle cx="' + f(lx) + '" cy="' + f(ly) + '" r="' + f(k * 1.8) + '" fill="#ffc860" opacity=".25"/>';
        o += '<path d="M' + f(lx - k * 0.7) + ' ' + f(ly - k) + 'h' + f(k * 1.4) + 'q' + f(k * 0.8) + ' ' + f(k) + ' 0 ' + f(k * 2) + 'h' + f(-k * 1.4) + 'q' + f(-k * 0.8) + ' ' + f(-k) + ' 0 ' + f(-k * 2) + 'z" fill="#ffc65a" stroke="#7a3a14" stroke-width="' + f(k * 0.13) + '"/><path d="M' + f(lx) + ' ' + f(ly - k) + 'v' + f(k * 2) + 'M' + f(lx - k * 0.7) + ' ' + f(ly - k * 1.12) + 'h' + f(k * 1.4) + 'M' + f(lx - k * 0.6) + ' ' + f(ly + k * 1.1) + 'h' + f(k * 1.2) + '" stroke="#7a3a14" stroke-width="' + f(k * 0.16) + '"/>';
      });
      [[0.74, '#3a2250'], [0.86, '#241640']].forEach(function (d, i) {
        var yy = y + s * d[0], pts = [[x - 20, yy + 30]];
        for (var k = 0; k <= 5; k++) pts.push([x - 20 + (s + 40) * k / 5, yy - Math.sin(k * 1.3 + i * 1.7 + r()) * s * 0.05]);
        pts.push([x + s + 20, y + s + 20], [x - 20, y + s + 20]);
        o += A.shape(pts, { fill: d[1], k: 6, ink: 1.6, inkOp: 0.4, shade: false });
      });
    } else if (set === 'duello') {
      o += '<circle cx="' + f(x + s * side) + '" cy="' + f(y + s * 0.5) + '" r="' + f(s * 0.1) + '" fill="#ffe2a0" opacity=".9"/>';
      o += '<rect x="' + f(x - 20) + '" y="' + f(y + s * 0.56) + '" width="' + f(s + 40) + '" height="' + f(s * 0.5) + '" fill="#24507a"/>';
      o += '<rect x="' + f(x - 20) + '" y="' + f(y + s * 0.56) + '" width="' + f(s + 40) + '" height="3" fill="#ffe2a0" opacity=".6"/>';
      var cx0 = side < 0.5 ? x + s * 0.78 : x + s * 0.06, cw = s * 0.045;
      for (var cc = 0; cc < 3; cc++) o += A.shape([[cx0 + cc * cw * 2.2, y + s * 0.72], [cx0 + cc * cw * 2.2 + cw, y + s * 0.72], [cx0 + cc * cw * 2.2 + cw, y + s * 0.3], [cx0 + cc * cw * 2.2, y + s * 0.3]], { fill: '#efe4cc', k: 3, ink: 1.4, inkOp: 0.5, shade: false });
      o += A.shape([[cx0 - cw * 0.6, y + s * 0.3], [cx0 + cw * 5.8, y + s * 0.3], [cx0 + cw * 2.6, y + s * 0.2]], { fill: '#efe4cc', k: 3, ink: 1.4, inkOp: 0.5, shade: false });
      o += A.shape([[x - 20, y + s * 0.78], [x + s * 0.4, y + s * 0.7], [x + s + 20, y + s * 0.76], [x + s + 20, y + s + 20], [x - 20, y + s + 20]], { fill: '#b8a07a', k: 6, ink: 1.6, inkOp: 0.4, shade: false });
    } else if (set === 'sabbie') {
      o += '<circle cx="' + f(x + s * side) + '" cy="' + f(y + s * 0.2) + '" r="' + f(s * 0.09) + '" fill="#f6e2b8" opacity=".9"/>';
      o += '<circle cx="' + f(x + s * (side + (side < 0.5 ? 0.13 : -0.13))) + '" cy="' + f(y + s * 0.3) + '" r="' + f(s * 0.045) + '" fill="#f0c890" opacity=".8"/>';
      [[0.62, '#c87a3a'], [0.72, '#a85a2a'], [0.84, '#7a3a1e']].forEach(function (d, i) {
        var yy = y + s * d[0], pts = [[x - 20, yy + 30]];
        for (var k = 0; k <= 6; k++) pts.push([x - 20 + (s + 40) * k / 6, yy - Math.sin(k * 1.1 + i * 2 + r()) * s * 0.05]);
        pts.push([x + s + 20, y + s + 20], [x - 20, y + s + 20]);
        o += A.shape(pts, { fill: d[1], k: 6, ink: 1.6, inkOp: 0.4, shade: false });
      });
    } else {
      o += '<circle cx="' + f(x + s * side) + '" cy="' + f(y + s * 0.18) + '" r="' + f(s * 0.07) + '" fill="#fff2c0" opacity=".9"/>';
      [[0.22, 0.3], [0.7, 0.12], [0.5, 0.4]].forEach(function (cl) {
        var cx = x + s * cl[0] + (r() - 0.5) * s * 0.1, cy = y + s * cl[1];
        o += '<g opacity=".85" fill="#fbf6ea">' + [[0, 0, 0.07], [0.06, 0.01, 0.05], [-0.06, 0.015, 0.045]].map(function (q) { return '<ellipse cx="' + f(cx + q[0] * s) + '" cy="' + f(cy + q[1] * s) + '" rx="' + f(q[2] * s) + '" ry="' + f(q[2] * s * 0.6) + '"/>'; }).join('') + '</g>';
      });
      [[0.66, '#7aa04a'], [0.76, '#5a8a3a'], [0.88, '#3e6a2e']].forEach(function (d, i) {
        var yy = y + s * d[0], pts = [[x - 20, yy + 30]];
        for (var k = 0; k <= 5; k++) pts.push([x - 20 + (s + 40) * k / 5, yy - Math.sin(k * 0.9 + i * 1.7 + r()) * s * 0.06]);
        pts.push([x + s + 20, y + s + 20], [x - 20, y + s + 20]);
        o += A.shape(pts, { fill: d[1], k: 6, ink: 1.6, inkOp: 0.4, shade: false });
      });
    }
    return o;
  }
  A.portraitIds = function () { return Object.keys(P); };
  A.portrait = function (id) {
    A.uid = 0;
    var c = P[id], sp = spec(id), F = A.skeleton(sp), h = F.headC, u = F.u, s = u * 3.6;
    var box = [h[0] - s / 2, h[1] - s * 0.44, s];
    var seed = A.hash(id), fig = A.figure(sp, A.norm([-0.6, -0.8]));
    var out = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + f(box[0]) + ' ' + f(box[1]) + ' ' + f(s) + ' ' + f(s) + '" width="512" height="512">' + A.defs(seed);
    out += '<g filter="url(#rough)">' + backdrop(c.set, box, seed) + '</g>';
    out += fig.svg;
    out += '<rect x="' + f(box[0]) + '" y="' + f(box[1]) + '" width="' + f(s) + '" height="' + f(s) + '" fill="' + (c.set === 'sabbie' ? '#ff9a4a' : c.set === 'duello' ? '#ffb070' : '#ffd08a') + '" opacity=".08" style="mix-blend-mode:soft-light"/>';
    out += '<rect x="' + f(box[0]) + '" y="' + f(box[1]) + '" width="' + f(s) + '" height="' + f(s) + '" filter="url(#grain)" opacity=".35" style="mix-blend-mode:multiply"/>';
    return out + '</svg>';
  };
})(typeof self !== 'undefined' ? self : this);
