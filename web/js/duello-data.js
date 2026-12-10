/* Duello dei Prodigi: i dati del gioco. Nomi, carte e prodigi sono originali; le regole seguono un celebre gioco
   di carte per due giocatori ambientato nell'antichità.
   Risorse: legno, argilla, pietra (materie prime, carte marroni) e vetro, papiro (manufatti, carte grigie).
   Costo: { c: monete, legno: n, ... }. Effetti: prod (produzione fissa), choice (una a scelta per turno),
   fixed (si compra a 1 moneta), vp, shields, sci (simbolo scientifico), coins (subito), per (monete subito e punti a fine
   partita, contati su qualcosa), chainFrom/chainTo (simboli di collegamento: chi ha il simbolo costruisce gratis). */
(function (root) {
  'use strict';
  var RES = ['legno', 'argilla', 'pietra', 'vetro', 'papiro'];
  var RAW = ['legno', 'argilla', 'pietra'], MAN = ['vetro', 'papiro'];
  var COLS = ['brown', 'grey', 'yellow', 'red', 'blue', 'green', 'purple'];
  /* i sette simboli scientifici (la bilancia esiste solo come gettone) */
  var SCI = ['astro', 'ruota', 'meridiana', 'mortaio', 'squadra', 'penna', 'bilancia'];
  var C = function (o) { return o; };
  var CARDS = [
    /* ---------------- Era I ---------------- */
    C({ id: 'a1-taglialegna', age: 1, col: 'brown', name: 'Taglialegna', cost: {}, prod: { legno: 1 }, art: 'wood' }),
    C({ id: 'a1-boscaioli', age: 1, col: 'brown', name: 'Campo dei boscaioli', cost: { c: 1 }, prod: { legno: 1 }, art: 'wood' }),
    C({ id: 'a1-pozza', age: 1, col: 'brown', name: 'Pozza d\'argilla', cost: {}, prod: { argilla: 1 }, art: 'clay' }),
    C({ id: 'a1-fossa', age: 1, col: 'brown', name: 'Fossa d\'argilla', cost: { c: 1 }, prod: { argilla: 1 }, art: 'clay' }),
    C({ id: 'a1-cava', age: 1, col: 'brown', name: 'Cava', cost: {}, prod: { pietra: 1 }, art: 'stone' }),
    C({ id: 'a1-scavo', age: 1, col: 'brown', name: 'Scavo di pietra', cost: { c: 1 }, prod: { pietra: 1 }, art: 'stone' }),
    C({ id: 'a1-vetreria', age: 1, col: 'grey', name: 'Vetreria', cost: { c: 1 }, prod: { vetro: 1 }, art: 'glass' }),
    C({ id: 'a1-torchio', age: 1, col: 'grey', name: 'Torchio', cost: { c: 1 }, prod: { papiro: 1 }, art: 'papyrus' }),
    C({ id: 'a1-teatro', age: 1, col: 'blue', name: 'Teatro', cost: {}, vp: 3, chainTo: 'maschera', art: 'theater' }),
    C({ id: 'a1-altare', age: 1, col: 'blue', name: 'Altare del fuoco', cost: {}, vp: 3, chainTo: 'luna', art: 'altar' }),
    C({ id: 'a1-bagni', age: 1, col: 'blue', name: 'Bagni pubblici', cost: { pietra: 1 }, vp: 3, chainTo: 'goccia', art: 'baths' }),
    C({ id: 'a1-speziale', age: 1, col: 'green', name: 'Speziale', cost: { vetro: 1 }, sci: 'ruota', vp: 1, art: 'lab' }),
    C({ id: 'a1-bottega', age: 1, col: 'green', name: 'Bottega dei mastri', cost: { papiro: 1 }, sci: 'squadra', vp: 1, art: 'lab' }),
    C({ id: 'a1-scrittoio', age: 1, col: 'green', name: 'Scrittoio', cost: { c: 2 }, sci: 'penna', chainTo: 'libro', art: 'scroll' }),
    C({ id: 'a1-farmacia', age: 1, col: 'green', name: 'Farmacia', cost: { c: 2 }, sci: 'mortaio', chainTo: 'ingranaggio', art: 'lab' }),
    C({ id: 'a1-torre', age: 1, col: 'red', name: 'Torre di guardia', cost: {}, shields: 1, art: 'tower' }),
    C({ id: 'a1-scuderia', age: 1, col: 'red', name: 'Scuderia', cost: { legno: 1 }, shields: 1, chainTo: 'ferro', art: 'horse' }),
    C({ id: 'a1-presidio', age: 1, col: 'red', name: 'Presidio', cost: { argilla: 1 }, shields: 1, chainTo: 'spada', art: 'camp' }),
    C({ id: 'a1-palizzata', age: 1, col: 'red', name: 'Palizzata', cost: { c: 2 }, shields: 1, chainTo: 'torre', art: 'wall' }),
    C({ id: 'a1-dep-pietra', age: 1, col: 'yellow', name: 'Deposito di pietra', cost: { c: 3 }, fixed: ['pietra'], art: 'store' }),
    C({ id: 'a1-dep-argilla', age: 1, col: 'yellow', name: 'Deposito d\'argilla', cost: { c: 3 }, fixed: ['argilla'], art: 'store' }),
    C({ id: 'a1-dep-legno', age: 1, col: 'yellow', name: 'Deposito di legname', cost: { c: 3 }, fixed: ['legno'], art: 'store' }),
    C({ id: 'a1-taverna', age: 1, col: 'yellow', name: 'Taverna', cost: {}, coins: 4, chainTo: 'anfora', art: 'tavern' }),
    /* ---------------- Era II ---------------- */
    C({ id: 'a2-segheria', age: 2, col: 'brown', name: 'Segheria', cost: { c: 2 }, prod: { legno: 2 }, art: 'wood' }),
    C({ id: 'a2-fornace', age: 2, col: 'brown', name: 'Fornace di mattoni', cost: { c: 2 }, prod: { argilla: 2 }, art: 'clay' }),
    C({ id: 'a2-gradoni', age: 2, col: 'brown', name: 'Cava a gradoni', cost: { c: 2 }, prod: { pietra: 2 }, art: 'stone' }),
    C({ id: 'a2-soffieria', age: 2, col: 'grey', name: 'Soffieria', cost: {}, prod: { vetro: 1 }, art: 'glass' }),
    C({ id: 'a2-essiccatoio', age: 2, col: 'grey', name: 'Essiccatoio', cost: {}, prod: { papiro: 1 }, art: 'papyrus' }),
    C({ id: 'a2-tribunale', age: 2, col: 'blue', name: 'Tribunale', cost: { legno: 2, vetro: 1 }, vp: 5, art: 'temple' }),
    C({ id: 'a2-statua', age: 2, col: 'blue', name: 'Statua', cost: { argilla: 2 }, vp: 4, chainFrom: 'maschera', chainTo: 'colonna', art: 'statue' }),
    C({ id: 'a2-tempio', age: 2, col: 'blue', name: 'Tempio', cost: { legno: 1, papiro: 1 }, vp: 4, chainFrom: 'luna', chainTo: 'sole', art: 'temple' }),
    C({ id: 'a2-acquedotto', age: 2, col: 'blue', name: 'Acquedotto', cost: { pietra: 3 }, vp: 5, chainFrom: 'goccia', art: 'aqueduct' }),
    C({ id: 'a2-rostri', age: 2, col: 'blue', name: 'Rostri', cost: { pietra: 1, legno: 1 }, vp: 4, chainTo: 'cupola', art: 'rostrum' }),
    C({ id: 'a2-biblioteca', age: 2, col: 'green', name: 'Biblioteca', cost: { pietra: 1, legno: 1, vetro: 1 }, sci: 'penna', vp: 2, chainFrom: 'libro', art: 'scroll' }),
    C({ id: 'a2-dispensario', age: 2, col: 'green', name: 'Dispensario', cost: { argilla: 2, pietra: 1 }, sci: 'mortaio', vp: 2, chainFrom: 'ingranaggio', art: 'lab' }),
    C({ id: 'a2-scuola', age: 2, col: 'green', name: 'Scuola', cost: { legno: 1, papiro: 2 }, sci: 'ruota', vp: 1, chainTo: 'lira', art: 'scroll' }),
    C({ id: 'a2-laboratorio', age: 2, col: 'green', name: 'Laboratorio', cost: { legno: 1, vetro: 2 }, sci: 'squadra', vp: 1, chainTo: 'lampada', art: 'lab' }),
    C({ id: 'a2-allevamento', age: 2, col: 'red', name: 'Allevamento di cavalli', cost: { argilla: 1, legno: 1 }, shields: 1, chainFrom: 'ferro', art: 'horse' }),
    C({ id: 'a2-caserma', age: 2, col: 'red', name: 'Caserma', cost: { c: 3 }, shields: 1, chainFrom: 'spada', art: 'camp' }),
    C({ id: 'a2-arcieri', age: 2, col: 'red', name: 'Campo degli arcieri', cost: { pietra: 1, legno: 1, papiro: 1 }, shields: 2, chainTo: 'bersaglio', art: 'archery' }),
    C({ id: 'a2-piazza', age: 2, col: 'red', name: 'Piazza d\'armi', cost: { argilla: 2, vetro: 1 }, shields: 2, chainTo: 'elmo', art: 'camp' }),
    C({ id: 'a2-mura', age: 2, col: 'red', name: 'Mura', cost: { pietra: 2 }, shields: 2, art: 'wall' }),
    C({ id: 'a2-foro', age: 2, col: 'yellow', name: 'Foro', cost: { c: 3, argilla: 1 }, choice: ['vetro', 'papiro'], art: 'market' }),
    C({ id: 'a2-caravanserraglio', age: 2, col: 'yellow', name: 'Caravanserraglio', cost: { c: 2, vetro: 1, papiro: 1 }, choice: ['legno', 'argilla', 'pietra'], art: 'caravan' }),
    C({ id: 'a2-dogana', age: 2, col: 'yellow', name: 'Dogana', cost: { c: 4 }, fixed: ['vetro', 'papiro'], art: 'store' }),
    C({ id: 'a2-birrificio', age: 2, col: 'yellow', name: 'Birrificio', cost: {}, coins: 6, chainTo: 'botte', art: 'tavern' }),
    /* ---------------- Era III ---------------- */
    C({ id: 'a3-senato', age: 3, col: 'blue', name: 'Senato', cost: { argilla: 2, pietra: 1, papiro: 1 }, vp: 5, chainFrom: 'cupola', art: 'rostrum' }),
    C({ id: 'a3-obelisco', age: 3, col: 'blue', name: 'Obelisco', cost: { pietra: 2, vetro: 1 }, vp: 5, art: 'obelisk' }),
    C({ id: 'a3-orti', age: 3, col: 'blue', name: 'Orti pubblici', cost: { argilla: 2, legno: 2 }, vp: 6, chainFrom: 'colonna', art: 'garden' }),
    C({ id: 'a3-pantheon', age: 3, col: 'blue', name: 'Pantheon', cost: { argilla: 1, legno: 1, papiro: 2 }, vp: 6, chainFrom: 'sole', art: 'temple' }),
    C({ id: 'a3-palazzo', age: 3, col: 'blue', name: 'Palazzo', cost: { argilla: 1, pietra: 1, legno: 1, vetro: 2 }, vp: 7, art: 'palace' }),
    C({ id: 'a3-municipio', age: 3, col: 'blue', name: 'Municipio', cost: { pietra: 3, legno: 2 }, vp: 7, art: 'palace' }),
    C({ id: 'a3-accademia', age: 3, col: 'green', name: 'Accademia', cost: { pietra: 1, legno: 1, vetro: 2 }, sci: 'meridiana', vp: 3, art: 'scroll' }),
    C({ id: 'a3-studio', age: 3, col: 'green', name: 'Studio', cost: { legno: 2, vetro: 1, papiro: 1 }, sci: 'meridiana', vp: 3, art: 'scroll' }),
    C({ id: 'a3-universita', age: 3, col: 'green', name: 'Università', cost: { argilla: 1, vetro: 1, papiro: 1 }, sci: 'astro', vp: 2, chainFrom: 'lira', art: 'stars' }),
    C({ id: 'a3-osservatorio', age: 3, col: 'green', name: 'Osservatorio', cost: { pietra: 1, papiro: 2 }, sci: 'astro', vp: 2, chainFrom: 'lampada', art: 'stars' }),
    C({ id: 'a3-arsenale', age: 3, col: 'red', name: 'Arsenale', cost: { argilla: 3, legno: 2 }, shields: 3, art: 'camp' }),
    C({ id: 'a3-pretorio', age: 3, col: 'red', name: 'Pretorio', cost: { c: 8 }, shields: 3, art: 'tower' }),
    C({ id: 'a3-fortificazioni', age: 3, col: 'red', name: 'Fortificazioni', cost: { pietra: 2, argilla: 1, papiro: 1 }, shields: 2, chainFrom: 'torre', art: 'wall' }),
    C({ id: 'a3-assedio', age: 3, col: 'red', name: 'Officina d\'assedio', cost: { legno: 3, vetro: 1 }, shields: 2, chainFrom: 'bersaglio', art: 'siege' }),
    C({ id: 'a3-circo', age: 3, col: 'red', name: 'Circo', cost: { argilla: 2, pietra: 2 }, shields: 2, chainFrom: 'elmo', art: 'arena' }),
    C({ id: 'a3-arena', age: 3, col: 'yellow', name: 'Arena', cost: { argilla: 1, pietra: 1, legno: 1 }, vp: 3, per: { what: 'wonder', c: 2, mine: true }, chainFrom: 'botte', art: 'arena' }),
    C({ id: 'a3-lanterna', age: 3, col: 'yellow', name: 'Lanterna del porto', cost: { argilla: 2, vetro: 1 }, vp: 3, per: { what: 'yellow', c: 1, mine: true }, chainFrom: 'anfora', art: 'lantern' }),
    C({ id: 'a3-camera', age: 3, col: 'yellow', name: 'Camera di commercio', cost: { papiro: 2 }, vp: 3, per: { what: 'grey', c: 3, mine: true }, art: 'market' }),
    C({ id: 'a3-darsena', age: 3, col: 'yellow', name: 'Darsena', cost: { legno: 1, vetro: 1, papiro: 1 }, vp: 3, per: { what: 'brown', c: 2, mine: true }, art: 'harbor' }),
    C({ id: 'a3-armeria', age: 3, col: 'yellow', name: 'Armeria', cost: { pietra: 2, vetro: 1 }, vp: 3, per: { what: 'red', c: 1, mine: true }, art: 'armory' }),
    /* ---------------- Gilde (3 a caso nell'Era III) ---------------- */
    C({ id: 'g-mercanti', age: 3, col: 'purple', guild: 'yellow', name: 'Gilda dei mercanti', cost: { argilla: 1, legno: 1, vetro: 1, papiro: 1 }, art: 'guild' }),
    C({ id: 'g-armatori', age: 3, col: 'purple', guild: 'browngrey', name: 'Gilda degli armatori', cost: { argilla: 1, pietra: 1, vetro: 1, papiro: 1 }, art: 'guild' }),
    C({ id: 'g-costruttori', age: 3, col: 'purple', guild: 'wonder', name: 'Gilda dei costruttori', cost: { pietra: 2, argilla: 1, legno: 1, vetro: 1 }, art: 'guild' }),
    C({ id: 'g-magistrati', age: 3, col: 'purple', guild: 'blue', name: 'Gilda dei magistrati', cost: { legno: 2, argilla: 1, papiro: 1 }, art: 'guild' }),
    C({ id: 'g-sapienti', age: 3, col: 'purple', guild: 'green', name: 'Gilda dei sapienti', cost: { argilla: 2, legno: 2 }, art: 'guild' }),
    C({ id: 'g-prestatori', age: 3, col: 'purple', guild: 'coins', name: 'Gilda dei prestatori', cost: { pietra: 2, legno: 2 }, art: 'guild' }),
    C({ id: 'g-strateghi', age: 3, col: 'purple', guild: 'red', name: 'Gilda degli strateghi', cost: { pietra: 2, argilla: 1, papiro: 1 }, art: 'guild' })
  ];
  /* i dodici prodigi */
  var WONDERS = [
    { id: 'w-via', name: 'Via dei Consoli', cost: { papiro: 2, argilla: 2, pietra: 1 }, vp: 3, coins: 3, oppLose: 3, replay: true, art: 'road' },
    { id: 'w-ippodromo', name: 'Grande Ippodromo', cost: { pietra: 2, legno: 1, vetro: 1 }, vp: 3, shields: 1, destroy: 'grey', art: 'hippodrome' },
    { id: 'w-gigante', name: 'Gigante di Bronzo', cost: { argilla: 3, vetro: 1 }, vp: 3, shields: 2, art: 'colossus' },
    { id: 'w-archivio', name: 'Archivio delle Stelle', cost: { legno: 3, vetro: 1, papiro: 1 }, vp: 4, library: true, art: 'library' },
    { id: 'w-faro', name: 'Faro di Cristallo', cost: { legno: 1, pietra: 1, papiro: 2 }, vp: 4, choice: ['legno', 'argilla', 'pietra'], art: 'lighthouse' },
    { id: 'w-terrazze', name: 'Terrazze Fiorite', cost: { legno: 2, vetro: 1, papiro: 1 }, vp: 3, coins: 6, replay: true, art: 'gardens' },
    { id: 'w-cripta', name: 'Cripta dei Re', cost: { argilla: 2, vetro: 2, papiro: 1 }, vp: 2, mausoleum: true, art: 'crypt' },
    { id: 'w-porto', name: 'Porto delle Cento Vele', cost: { legno: 2, pietra: 1, argilla: 1 }, vp: 2, choice: ['vetro', 'papiro'], replay: true, art: 'port' },
    { id: 'w-ziggurat', name: 'Ziggurat del Sole', cost: { pietra: 3, papiro: 1 }, vp: 9, art: 'ziggurat' },
    { id: 'w-guardiano', name: 'Guardiano di Pietra', cost: { pietra: 1, argilla: 1, vetro: 2 }, vp: 6, replay: true, art: 'sphinx' },
    { id: 'w-trono', name: 'Trono del Tuono', cost: { pietra: 1, legno: 1, argilla: 1, papiro: 2 }, vp: 3, shields: 1, destroy: 'brown', art: 'thunder' },
    { id: 'w-santuario', name: 'Santuario della Luna', cost: { legno: 1, pietra: 1, vetro: 1, papiro: 1 }, vp: 0, coins: 12, replay: true, art: 'moon' }
  ];
  /* i dieci gettoni dei progressi */
  var TOKENS = [
    { id: 't-raccolti', name: 'Raccolti', text: 'Prendi subito 6 monete. A fine partita vale 4 punti.', coins: 6, vp: 4 },
    { id: 't-architettura', name: 'Architettura', text: 'I prodigi che costruirai costano 2 risorse in meno, a tua scelta.' },
    { id: 't-economia', name: 'Economia', text: 'Le monete che l\'avversario spende per comprare risorse finiscono a te.' },
    { id: 't-legge', name: 'Legge', text: 'Vale come un simbolo scientifico: la bilancia.', sci: 'bilancia' },
    { id: 't-muratura', name: 'Muratura', text: 'Gli edifici blu che costruirai costano 2 risorse in meno, a tua scelta.' },
    { id: 't-matematica', name: 'Matematica', text: 'A fine partita: 3 punti per ogni gettone dei progressi che hai, compreso questo.' },
    { id: 't-filosofia', name: 'Filosofia', text: 'A fine partita vale 7 punti.', vp: 7 },
    { id: 't-strategia', name: 'Strategia', text: 'Ogni edificio militare che costruirai dà 1 scudo in più.' },
    { id: 't-teologia', name: 'Teologia', text: 'Tutti i prodigi che costruirai ti fanno giocare un altro turno.' },
    { id: 't-urbanistica', name: 'Urbanistica', text: 'Prendi subito 6 monete. Ogni volta che costruisci gratis grazie a un collegamento, prendi 4 monete.', coins: 6 }
  ];
  /* le piramidi di carte: righe dall'alto (la più lontana) al basso (la più vicina), x in mezze carte */
  function rowsToSlots(rows, up, xs) {
    var out = [];
    rows.forEach(function (n, r) { for (var i = 0; i < n; i++) out.push({ r: r, x: xs ? xs[r][i] : (6 - n) + 2 * i, up: up[r] }); });
    return out;
  }
  var LAYOUT = {
    1: rowsToSlots([2, 3, 4, 5, 6], [true, false, true, false, true]),
    2: rowsToSlots([6, 5, 4, 3, 2], [true, false, true, false, true]),
    3: rowsToSlots([2, 3, 4, 2, 4, 3, 2], [true, false, true, false, true, false, true], [[2, 4], [1, 3, 5], [0, 2, 4, 6], [1, 5], [0, 2, 4, 6], [1, 3, 5], [2, 4]])
  };
  /* colonne della piramide: le Ere I e II sono larghe 6 carte, la III 4 */
  var WIDTH = { 1: 12, 2: 12, 3: 8 };
  /* tracciato militare: 9 caselle per parte; i segnalini saccheggio stanno a 3 e a 6 */
  var MIL = { cap: 9, loot: [[3, 2], [6, 5]], vp: function (d) { return d >= 6 ? 10 : d >= 3 ? 5 : d >= 1 ? 2 : 0; } };
  var CHAINS = ['maschera', 'luna', 'goccia', 'libro', 'ingranaggio', 'ferro', 'spada', 'torre', 'anfora', 'colonna', 'sole', 'cupola', 'lira', 'lampada', 'bersaglio', 'elmo', 'botte'];
  var API = { RES: RES, RAW: RAW, MAN: MAN, COLS: COLS, SCI: SCI, CARDS: CARDS, WONDERS: WONDERS, TOKENS: TOKENS, LAYOUT: LAYOUT, WIDTH: WIDTH, MIL: MIL, CHAINS: CHAINS };
  root.DuelloData = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof self !== 'undefined' ? self : this);
