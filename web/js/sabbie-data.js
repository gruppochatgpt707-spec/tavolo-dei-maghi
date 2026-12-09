/* Sabbie dell'Impero: tutti i dati del gioco (fazioni, spazi, carte, intrighi, conflitti, leader, contratti).
   Gli effetti sono liste di passi, eseguiti in ordine dal motore:
   ['gain', {spezia, oro, acqua}]  ['recruit', n]  ['draw', n]  ['intrigue', n]  ['vp', n]  ['pers', n]  ['sword', n]
   ['inf', fazione | 'any', n]  ['spy']  ['trash']  ['trashSelf']  ['steal']  ['worm', n]  ['hooks']  ['wall']
   ['pay', costo, effetti]  ['choice', effettiA, effettiB, ...]  ['if', condizione, effetti, altrimenti]  ['bond', effetti]
   ['deploy', n]  ['retreat', n]  ['killOpp']  ['recallAgent']  ['recallSpy', effetti]  ['contract']  ['signet']
   ['council']  ['swapIntrigue']  ['thirdAgent']  ['assembly']  ['bonusSpice']  ['harvest', spezia, vermi]  ['_spice', n]  ['refuge']
   Condizioni: {alliance: f}  {inf: [f, n]}  {spies: n}  {hooks: 1}  {worm: 1}  {alliances: n}  {res: [risorsa, n]} */
(function (root) {
  'use strict';
  var FACTIONS = ['emp', 'gil', 'sor', 'des'];
  var FAC = {
    emp: { name: 'L\'Imperatore', short: 'Imperatore', bonus4: [['recruit', 2]] },
    gil: { name: 'La Gilda', short: 'Gilda', bonus4: [['gain', { oro: 3 }]] },
    sor: { name: 'La Sorellanza', short: 'Sorellanza', bonus4: [['intrigue', 1]] },
    des: { name: 'Il Popolo delle sabbie', short: 'Popolo', bonus4: [['gain', { acqua: 1 }]] },
    /* solo nella partita a squadre: prendono il posto di Imperatore e Popolo sul tabellone comune */
    cas: { name: 'Le Grandi Casate', short: 'Casate', bonus4: [['recruit', 2]] },
    mon: { name: 'I Mondi di confine', short: 'Confine', bonus4: [['gain', { acqua: 1 }]] }
  };
  /* icone degli spazi (e delle carte): le quattro fazioni, il Consiglio, il commercio della spezia, le città, la spia */
  var ICONS = ['emp', 'gil', 'sor', 'des', 'con', 'com', 'cit', 'spy'];

  var SPACES = [
    { id: 'servizio', name: 'Servizio leale', icon: 'emp', fac: 'emp', eff: [['contract']] },
    { id: 'legione', name: 'Legione imperiale', icon: 'emp', fac: 'emp', cost: { spezia: 4 }, eff: [['intrigue', 1], ['recruit', 4]] },
    { id: 'rifornimenti', name: 'Consegna di rifornimenti', icon: 'gil', fac: 'gil', eff: [['gain', { acqua: 1 }]] },
    { id: 'nave', name: 'La grande nave', icon: 'gil', fac: 'gil', cost: { spezia: 5 }, combat: true, eff: [['recruit', 5]] },
    { id: 'segreti', name: 'Segreti', icon: 'sor', fac: 'sor', eff: [['intrigue', 1], ['steal']] },
    { id: 'spionaggio', name: 'Spionaggio', icon: 'sor', fac: 'sor', cost: { spezia: 1 }, eff: [['draw', 1], ['spy']] },
    { id: 'tattiche', name: 'Tattiche del deserto', icon: 'des', fac: 'des', cost: { acqua: 1 }, combat: true, eff: [['recruit', 1], ['trash']] },
    { id: 'equipaggio', name: 'Equipaggiamento nomade', icon: 'des', fac: 'des', combat: true, eff: [['draw', 1]] },
    { id: 'consiglio', name: 'Alto Consiglio', icon: 'con', cost: { oro: 5 }, eff: [['council']] },
    { id: 'privilegio', name: 'Privilegio imperiale', icon: 'con', cost: { oro: 3 }, req: { inf: ['emp', 2] }, eff: [['swapIntrigue'], ['recallAgent'], ['draw', 1]] },
    { id: 'maestro', name: 'Maestro d\'armi', icon: 'con', cost: 'maestro', eff: [['thirdAgent']] },
    { id: 'assemblea', name: 'Sala dell\'assemblea', icon: 'con', eff: [['intrigue', 1], ['assembly']] },
    { id: 'sostegno', name: 'Raccogliere sostegno', icon: 'con', costOpt: [{}, { oro: 2 }], eff: [['recruit', 2]], paidEff: [['gain', { acqua: 1 }]] },
    { id: 'contratto', name: 'Accettare un contratto', icon: 'com', eff: [['draw', 1], ['contract']] },
    { id: 'spedizioni', name: 'Spedizioni', icon: 'com', cost: { spezia: 3 }, req: { inf: ['gil', 2] }, eff: [['gain', { oro: 5 }], ['inf', 'any', 1]] },
    { id: 'profondo', name: 'Deserto profondo', icon: 'com', cost: { acqua: 3 }, combat: true, maker: true, eff: [['bonusSpice'], ['harvest', 4, 2]] },
    { id: 'orientale', name: 'Bacino orientale', icon: 'com', cost: { acqua: 1 }, combat: true, maker: true, eff: [['bonusSpice'], ['harvest', 2, 1]] },
    { id: 'bacino', name: 'Bacino imperiale', icon: 'com', combat: true, maker: true, control: 'spezia', eff: [['bonusSpice'], ['_spice', 1]] },
    { id: 'capitale', name: 'La Capitale', icon: 'cit', combat: true, control: 'oro', eff: [['recruit', 1], ['draw', 1]] },
    { id: 'raffineria', name: 'La Raffineria', icon: 'cit', combat: true, control: 'oro', costOpt: [{}, { spezia: 1 }], eff: [['gain', { oro: 2 }]], paidEff: [['gain', { oro: 2 }]] },
    { id: 'stazione', name: 'Stazione di ricerca', icon: 'cit', combat: true, cost: { acqua: 2 }, eff: [['recruit', 2], ['draw', 2]] },
    { id: 'rifugio', name: 'Il Rifugio di roccia', icon: 'cit', combat: true, req: { inf: ['des', 2] }, eff: [['refuge']] },
    /* ---- partita a squadre (3 contro 3): spazi del tabellone comune ---- */
    { id: 't-militare', team: 1, name: 'Sostegno militare', icon: 'emp', fac: 'cas', cost: { spezia: 2 }, eff: [['reinforce', 3]] },
    { id: 't-economico', team: 1, name: 'Sostegno economico', icon: 'emp', fac: 'cas', eff: [['gain', { spezia: 1 }], ['trade']] },
    { id: 't-tecnologia', team: 1, name: 'Tecnologia controversa', icon: 'des', fac: 'mon', cost: { spezia: 2 }, eff: [['intrigue', 1], ['draw', 1], ['trash']] },
    { id: 't-spedizione', team: 1, name: 'Spedizione', icon: 'des', fac: 'mon', eff: [['contract']] },
    { id: 't-cittadella', team: 1, name: 'La Cittadella', icon: 'cit', combat: true, eff: [['recruit', 1], ['intrigue', 1]] },
    { id: 't-erg', team: 1, name: 'L\'Erg lontano', icon: 'com', combat: true, maker: true, cost: { acqua: 1 }, eff: [['bonusSpice'], ['_spice', 2], ['draw', 1]] },
    /* plance personali dei comandanti: solo il loro comandante può mandarci un agente */
    { id: 't-ricchezza', team: 1, only: 'imp', name: 'Ricchezze del trono', icon: 'emp', fac: 'emp', eff: [['gain', { oro: 3 }]] },
    { id: 't-legione', team: 1, only: 'imp', name: 'Legione del trono', icon: 'emp', fac: 'emp', combat: true, cost: { spezia: 2 }, eff: [['intrigue', 1], ['recruit', 4]] },
    { id: 't-maestria', team: 1, only: 'pro', name: 'Maestria del deserto', icon: 'des', fac: 'des', combat: true, eff: [['draw', 1], ['gain', { spezia: 1 }]] },
    { id: 't-guerrieri', team: 1, only: 'pro', name: 'Guerrieri tenaci', icon: 'des', fac: 'des', combat: true, cost: { acqua: 1 }, eff: [['recruit', 2]] }
  ];
  /* spazi che nella partita a squadre lasciano il tabellone comune (diventano le plance dei comandanti) */
  var SOLO_SPACES = ['servizio', 'legione', 'tattiche', 'equipaggio'];
  /* luoghi protetti dal Bastione: nei loro conflitti non si possono evocare vermi finché è in piedi */
  var SHIELDED = ['capitale', 'raffineria', 'bacino'];
  /* posti di osservazione delle spie: ognuno guarda alcuni spazi */
  var POSTS = [
    { id: 'p-emp', spaces: ['servizio', 'legione', 't-militare', 't-economico'] },
    { id: 'p-gil', spaces: ['rifornimenti', 'nave'] },
    { id: 'p-sor', spaces: ['segreti', 'spionaggio'] },
    { id: 'p-des', spaces: ['tattiche', 'equipaggio', 't-tecnologia', 't-spedizione'] },
    { id: 'p-con1', spaces: ['consiglio', 'privilegio'] },
    { id: 'p-con2', spaces: ['maestro', 'assemblea', 'sostegno'] },
    { id: 'p-com', spaces: ['contratto', 'spedizioni'] },
    { id: 'p-cit1', spaces: ['capitale', 'stazione', 't-cittadella'] },
    { id: 'p-cit2', spaces: ['raffineria', 'rifugio'] },
    { id: 'p-des1', spaces: ['profondo', 'orientale'] },
    { id: 'p-des2', spaces: ['orientale', 'bacino', 't-erg'] }
  ];

  /* ---------- Carte ---------- */
  function C(id, name, cost, fac, icons, agent, reveal, acquire, n, art) {
    return { id: id, name: name, cost: cost, fac: fac || null, icons: icons, agent: agent || null, reveal: reveal || null, acquire: acquire || null, n: n || 1, art: art || null };
  }
  var STARTER = [
    C('s-argomento', 'Argomento convincente', 0, null, [], null, [['pers', 2]], null, 2, 'talk'),
    C('s-pugnale', 'Pugnale', 0, null, ['con'], null, [['sword', 1]], null, 2, 'dagger'),
    C('s-diplomazia', 'Diplomazia', 0, null, ['emp', 'gil', 'sor', 'des'], null, [['pers', 1]], null, 1, 'scroll'),
    C('s-pianeta', 'Il pianeta delle sabbie', 0, null, ['com'], null, [['pers', 1]], null, 2, 'planet'),
    C('s-ricognizione', 'Ricognizione', 0, null, ['cit'], null, [['pers', 1]], null, 1, 'city'),
    C('s-alleati', 'Cercare alleati', 0, null, ['emp', 'gil', 'sor', 'des'], [['trashSelf']], null, null, 1, 'hands'),
    C('s-sigillo', 'Anello con sigillo', 0, null, ['con', 'cit', 'com'], [['signet']], [['pers', 1]], null, 1, 'ring')
  ];
  var RESERVE = [
    C('r-strada', 'Aprire la strada', 2, null, ['con', 'cit'], null, [['pers', 2]], null, 1, 'road'),
    C('r-spezia', 'La spezia deve scorrere', 9, null, [], null, [['gain', { spezia: 1 }]], [['vp', 1]], 1, 'spice')
  ];
  var IMPERIUM = [
    /* Imperatore */
    C('i-legionario', 'Legionario imperiale', 3, 'emp', ['emp', 'con'], null, [['pers', 1], ['sword', 2]], null, 2, 'p:sabbie-legionario'),
    C('i-esattore', 'Esattore di corte', 4, 'emp', ['emp', 'con'], [['gain', { oro: 2 }]], [['pers', 1], ['if', { alliance: 'emp' }, [['gain', { oro: 2 }]]]], null, 1, 'coins'),
    C('i-favore', 'Favore dell\'Imperatore', 5, 'emp', ['emp'], [['inf', 'emp', 1]], [['pers', 2], ['if', { alliance: 'emp' }, [['intrigue', 1]]]], null, 1, 'throne'),
    C('i-comandante', 'Comandante della legione', 6, 'emp', ['emp', 'cit'], [['recruit', 3]], [['sword', 3], ['if', { alliance: 'emp' }, [['sword', 2]]]], null, 1, 'p:sabbie-capitano'),
    C('i-decreto', 'Decreto imperiale', 4, 'emp', ['emp', 'con'], [['pay', { oro: 2 }, [['inf', 'any', 1]]]], [['pers', 2]], null, 1, 'scroll'),
    C('i-spiapalazzo', 'Spia di palazzo', 3, 'emp', ['emp', 'spy'], [['spy']], [['pers', 1], ['if', { spies: 2 }, [['gain', { oro: 1 }]]]], null, 1, 'eye'),
    C('i-trono', 'L\'ombra del trono', 7, 'emp', ['emp', 'con', 'cit'], [['inf', 'emp', 1], ['intrigue', 1]], [['pers', 2], ['sword', 2]], [['inf', 'emp', 1]], 1, 'p:sabbie-imperatore'),
    C('i-ufficiale', 'Ufficiale di corte', 2, 'emp', ['emp'], [['gain', { oro: 1 }]], [['pers', 1]], null, 2, 'p:sabbie-consigliere'),
    /* Gilda */
    C('i-pilota', 'Pilota della Gilda', 3, 'gil', ['gil', 'com'], [['draw', 1]], [['pers', 1], ['gain', { oro: 1 }]], null, 2, 'ship'),
    C('i-rotta', 'Rotta piegata', 5, 'gil', ['gil', 'com', 'cit'], [['draw', 2]], [['pers', 2]], null, 1, 'fold'),
    C('i-banchiere', 'Banchiere della Gilda', 4, 'gil', ['gil'], [['gain', { oro: 3 }]], [['pers', 1], ['if', { alliance: 'gil' }, [['gain', { oro: 2 }]]]], null, 1, 'coins'),
    C('i-cargo', 'Nave da carico', 6, 'gil', ['gil', 'com'], [['pay', { spezia: 2 }, [['gain', { oro: 5 }], ['inf', 'gil', 1]]]], [['pers', 2], ['gain', { oro: 1 }]], null, 1, 'ship'),
    C('i-navigatore', 'Navigatore cieco', 5, 'gil', ['gil', 'spy'], [['inf', 'gil', 1]], [['pers', 3]], null, 1, 'p:sabbie-navigatore'),
    C('i-cambio', 'Agente di cambio', 2, 'gil', ['gil'], [['pay', { spezia: 1 }, [['gain', { oro: 3 }]]]], [['pers', 1]], null, 2, 'scale'),
    /* Sorellanza */
    C('i-osservatrice', 'Sorella osservatrice', 3, 'sor', ['sor', 'spy'], [['spy']], [['pers', 2]], null, 2, 'p:sabbie-reverenda'),
    C('i-voce', 'La Voce', 4, 'sor', ['sor', 'con'], [['intrigue', 1]], [['pers', 2]], null, 1, 'voice'),
    C('i-verita', 'Verità rivelata', 5, 'sor', ['sor', 'emp', 'gil'], [['draw', 1], ['intrigue', 1]], [['pers', 2]], null, 1, 'eye'),
    C('i-madre', 'Madre superiora', 7, 'sor', ['sor', 'con', 'spy'], [['inf', 'sor', 1], ['draw', 1], ['intrigue', 1]], [['pers', 3]], [['inf', 'sor', 1]], 1, 'p:sabbie-anziana'),
    C('i-novizia', 'Novizia', 2, 'sor', ['sor'], [['trash']], [['pers', 1]], null, 2, 'candle'),
    C('i-piani', 'Piani nei piani', 6, 'sor', ['sor', 'spy'], [['spy'], ['intrigue', 1]], [['pers', 2], ['if', { spies: 3 }, [['vp', 1]]]], null, 1, 'web'),
    /* Popolo delle sabbie */
    C('i-guerriero', 'Guerriero delle dune', 3, 'des', ['des', 'cit'], [['recruit', 1]], [['sword', 2], ['bond', [['sword', 1]]]], null, 2, 'p:sabbie-guerriera'),
    C('i-cavalcavermi', 'Cavalcavermi', 5, 'des', ['des', 'com'], [['if', { hooks: 1 }, [['worm', 1]], [['hooks']]]], [['pers', 1], ['sword', 2]], null, 1, 'worm'),
    C('i-sentinella', 'Sentinella della roccia', 2, 'des', ['des'], [['gain', { acqua: 1 }]], [['pers', 1], ['bond', [['pers', 1]]]], null, 2, 'rock'),
    C('i-anziana', 'Anziana del rifugio', 4, 'des', ['des', 'cit'], [['gain', { acqua: 1 }], ['trash']], [['pers', 2]], null, 1, 'p:sabbie-anziana'),
    C('i-tamburo', 'Tamburo nelle sabbie', 3, 'des', ['des', 'com'], [['if', { hooks: 1 }, [['gain', { spezia: 2 }]], [['hooks']]]], [['pers', 1]], null, 1, 'drum'),
    C('i-acqua', 'Raccoglitori di rugiada', 4, 'des', ['des'], [['gain', { acqua: 2 }]], [['pers', 1], ['bond', [['gain', { acqua: 1 }]]]], null, 1, 'water'),
    C('i-capo', 'Capo della tribù', 7, 'des', ['des', 'cit', 'com'], [['inf', 'des', 1], ['recruit', 2]], [['sword', 3], ['pers', 1]], [['inf', 'des', 1]], 1, 'p:sabbie-nomade'),
    C('i-assalto', 'Assalto dal mare di sabbia', 6, 'des', ['des', 'cit'], [['recruit', 2], ['deploy', 2]], [['sword', 3], ['if', { worm: 1 }, [['sword', 3]]]], null, 1, 'worm'),
    C('i-esploratrice', 'Esploratrice dei bacini', 3, 'des', ['des', 'com'], [['gain', { spezia: 1 }]], [['pers', 1], ['bond', [['gain', { spezia: 1 }]]]], null, 2, 'p:sabbie-guerriera'),
    /* senza fazione */
    C('i-mercenari', 'Mercenari', 3, null, ['con', 'cit'], [['pay', { oro: 2 }, [['recruit', 3]]]], [['sword', 2]], null, 2, 'p:sabbie-capitano'),
    C('i-contrabbandieri', 'Contrabbandieri', 3, null, ['com', 'cit'], [['gain', { spezia: 1 }]], [['pers', 1], ['gain', { oro: 1 }]], null, 2, 'p:sabbie-contrabbandiera'),
    C('i-ingegnere', 'Ingegnera del deserto', 4, null, ['cit', 'com'], [['gain', { acqua: 1 }], ['wall']], [['pers', 2]], null, 1, 'gear'),
    C('i-archivio', 'Archivio segreto', 4, null, ['con', 'spy'], [['draw', 1]], [['pers', 2]], null, 1, 'books'),
    C('i-calcolatore', 'Il calcolatore', 5, null, ['con', 'cit', 'com'], [['draw', 1]], [['pers', 2]], null, 1, 'p:sabbie-consigliere'),
    C('i-informatori', 'Rete di informatori', 4, null, ['spy', 'cit'], [['spy'], ['draw', 1]], [['pers', 1]], null, 1, 'web'),
    C('i-assassina', 'Lama nell\'ombra', 5, null, ['sor', 'cit'], [['killOpp']], [['sword', 3]], null, 1, 'dagger'),
    C('i-raffinatore', 'Raffinatore', 3, null, ['cit'], [['pay', { spezia: 1 }, [['gain', { oro: 3 }]]]], [['pers', 1]], null, 2, 'gear'),
    C('i-ricchezza', 'Vena di spezia', 6, null, ['com'], [['gain', { spezia: 3 }]], [['pers', 1], ['gain', { spezia: 1 }]], null, 1, 'spice'),
    C('i-diplomatica', 'Diplomatica', 4, null, ['emp', 'gil', 'sor', 'des'], [['inf', 'any', 1]], [['pers', 1]], null, 1, 'p:sabbie-principessa'),
    C('i-generale', 'Generale veterano', 6, null, ['con', 'cit'], [['recruit', 2], ['deploy', 2]], [['sword', 4]], null, 1, 'p:sabbie-legionario'),
    C('i-erede', 'Erede della casata', 8, null, ['con', 'emp'], [['gain', { oro: 2 }], ['intrigue', 1]], [['pers', 2]], [['vp', 1]], 1, 'p:sabbie-principessa'),
    C('i-spedizione', 'Spedizione nel profondo', 5, null, ['com', 'des'], [['if', { hooks: 1 }, [['worm', 1]], [['gain', { spezia: 2 }]]]], [['pers', 1], ['sword', 2]], null, 1, 'worm'),
    C('i-doppio', 'Doppio agente', 4, null, ['spy', 'emp', 'sor'], [['recallSpy', [['draw', 2]]]], [['pers', 2]], null, 1, 'mask'),
    C('i-trattativa', 'Trattativa della Compagnia', 3, null, ['com', 'con'], [['contract']], [['pers', 1], ['gain', { oro: 1 }]], null, 1, 'scroll'),
    C('i-fuga', 'Pozzo nascosto', 2, null, ['cit'], [['gain', { acqua: 1 }]], [['pers', 1]], null, 2, 'water'),
    C('i-carovana', 'Carovana armata', 4, null, ['com', 'cit'], [['recruit', 1], ['gain', { spezia: 1 }]], [['pers', 1], ['sword', 1]], null, 2, 'caravan'),
    C('i-ambasciatrice', 'Ambasciatrice delle Casate', 5, null, ['con', 'emp', 'gil'], [['inf', 'any', 1], ['gain', { oro: 1 }]], [['pers', 2]], null, 1, 'p:sabbie-principessa')
  ];

  /* ---------- Intrighi: trama (nel tuo turno), combattimento, fine partita ---------- */
  function I(id, name, t, eff, n) { return { id: id, name: name, t: t, eff: eff, n: n || 1 }; }
  var INTRIGUE = [
    I('x-riserva', 'Riserva segreta', 'plot', [['gain', { spezia: 2 }]], 2),
    I('x-bustarella', 'Bustarella', 'plot', [['pay', { oro: 2 }, [['inf', 'any', 1]]]], 2),
    I('x-rinforzi', 'Rinforzi', 'plot', [['pay', { oro: 3 }, [['recruit', 3]]]]),
    I('x-informatore', 'Informatore', 'plot', [['spy'], ['draw', 1]]),
    I('x-contrabbando', 'Accordo di contrabbando', 'plot', [['gain', { oro: 2 }]], 2),
    I('x-scorte', 'Scorte d\'acqua', 'plot', [['gain', { acqua: 1 }]], 2),
    I('x-corte', 'Favore a corte', 'plot', [['inf', 'emp', 1]]),
    I('x-debito', 'Debito con la Gilda', 'plot', [['gain', { oro: 3 }]]),
    I('x-notte', 'Ricognizione notturna', 'plot', [['draw', 2]]),
    I('x-sussurri', 'Sussurri della Sorellanza', 'plot', [['inf', 'sor', 1]]),
    I('x-mappa', 'Mappa delle dune', 'plot', [['inf', 'des', 1]]),
    I('x-ricatto', 'Ricatto', 'plot', [['steal'], ['gain', { oro: 1 }]]),
    I('x-arpioni', 'Arpioni di riserva', 'plot', [['if', { hooks: 1 }, [['gain', { spezia: 2 }]], [['hooks']]]]),
    I('x-mercato', 'Mercato nero', 'plot', [['pay', { spezia: 2 }, [['gain', { oro: 5 }]]]]),
    I('x-voti', 'Comprare voti', 'plot', [['pay', { oro: 4 }, [['vp', 1]]]]),
    I('x-assalto', 'Assalto improvviso', 'combat', [['sword', 3]], 2),
    I('x-lame', 'Lame nel buio', 'combat', [['sword', 2], ['killOpp']]),
    I('x-vento', 'Vento di sabbia', 'combat', [['if', { worm: 1 }, [['sword', 4]], [['sword', 2]]]]),
    I('x-ritirata', 'Ritirata ordinata', 'combat', [['retreat', 2], ['gain', { oro: 2 }]]),
    I('x-imboscata', 'Imboscata', 'combat', [['sword', 4]], 2),
    I('x-tradimento', 'Tradimento', 'combat', [['killOpp'], ['sword', 1]]),
    I('x-carica', 'Carica dei vermi', 'combat', [['worm', 1]]),
    I('x-scudi', 'Scudi personali', 'combat', [['sword', 2]], 2),
    I('x-eredita', 'Eredità della casata', 'end', [['if', { alliances: 2 }, [['vp', 1]]]]),
    I('x-tesoro', 'Tesoro di spezia', 'end', [['if', { res: ['spezia', 7] }, [['vp', 1]]]], 2),
    I('x-retespie', 'Rete di spie', 'end', [['if', { spies: 3 }, [['vp', 1]]]]),
    I('x-forziere', 'Forziere della casata', 'end', [['if', { res: ['oro', 10] }, [['vp', 1]]]])
  ];

  /* ---------- Conflitti: premi per 1°, 2° e 3° posto ---------- */
  function K(id, name, lv, r, loc, icon) { return { id: id, name: name, lv: lv, r: r, loc: loc || null, icon: icon || null }; }
  var CONFLICTS = [
    K('c-pattuglia', 'Pattuglia di frontiera', 1, [[['inf', 'any', 1], ['gain', { acqua: 1 }]], [['gain', { oro: 2 }]], [['gain', { spezia: 1 }]]], null, 'pug'),
    K('c-razzia', 'Razzia ai depositi', 1, [[['gain', { spezia: 3 }]], [['gain', { spezia: 2 }]], [['gain', { spezia: 1 }]]], null, 'ger'),
    K('c-scaramuccia', 'Scaramuccia notturna', 1, [[['intrigue', 1], ['gain', { oro: 2 }]], [['intrigue', 1]], [['gain', { oro: 1 }]]], null, 'lib'),
    K('c-assediocap', 'Assedio della Capitale', 2, [[['vp', 1]], [['gain', { oro: 4 }]], [['gain', { oro: 2 }]]], 'capitale', 'pug'),
    K('c-assedioraf', 'Assedio della Raffineria', 2, [[['vp', 1]], [['gain', { oro: 3, spezia: 1 }]], [['gain', { oro: 2 }]]], 'raffineria', 'lib'),
    K('c-presabac', 'Presa del Bacino imperiale', 2, [[['vp', 1]], [['gain', { spezia: 3 }]], [['gain', { spezia: 1 }]]], 'bacino', 'ger'),
    K('c-convoglio', 'Assalto al convoglio della Gilda', 2, [[['gain', { oro: 6 }]], [['gain', { oro: 4 }]], [['gain', { oro: 2 }]]], null, 'lib'),
    K('c-palazzo', 'Intrighi di palazzo', 2, [[['vp', 1], ['intrigue', 1]], [['intrigue', 1], ['gain', { oro: 1 }]], [['gain', { oro: 1 }]]], null, 'pug'),
    K('c-caccia', 'Caccia nel deserto profondo', 2, [[['vp', 1], ['gain', { acqua: 1 }]], [['gain', { spezia: 3 }]], [['gain', { spezia: 1 }]]], null, 'ger'),
    K('c-patto', 'Patto con le tribù', 2, [[['vp', 1], ['inf', 'des', 1]], [['inf', 'any', 1]], [['gain', { acqua: 1 }]]], null, 'ger'),
    K('c-acqua', 'Lotta per l\'acqua', 2, [[['vp', 1], ['gain', { acqua: 2 }]], [['gain', { acqua: 2 }]], [['gain', { acqua: 1 }]]], null, 'lib'),
    K('c-ombre', 'Ombre sul Consiglio', 2, [[['vp', 1], ['trash']], [['intrigue', 1], ['gain', { oro: 2 }]], [['gain', { oro: 2 }]]], null, 'pug'),
    K('c-battcap', 'Battaglia per la Capitale', 3, [[['vp', 2]], [['intrigue', 1], ['gain', { oro: 3 }]], [['gain', { oro: 2 }]]], 'capitale'),
    K('c-battraf', 'Battaglia per la Raffineria', 3, [[['vp', 2]], [['gain', { oro: 4 }]], [['gain', { oro: 2 }]]], 'raffineria'),
    K('c-battbac', 'Battaglia del Bacino imperiale', 3, [[['vp', 2]], [['gain', { spezia: 5 }]], [['gain', { spezia: 3 }]]], 'bacino'),
    K('c-visione', 'La grande visione', 3, [[['vp', 2], ['inf', 'any', 1]], [['intrigue', 2]], [['intrigue', 1]]])
  ];
  /* obiettivi: uno a testa, quello col segno del primo giocatore decide chi comincia */
  var OBJECTIVES = [
    { id: 'o-pug1', icon: 'pug', first: true }, { id: 'o-ger1', icon: 'ger' }, { id: 'o-lib1', icon: 'lib' },
    { id: 'o-pug2', icon: 'pug' }, { id: 'o-ger2', icon: 'ger' }, { id: 'o-lib2', icon: 'lib' }
  ];

  /* ---------- Leader ---------- */
  var LEADERS = [
    { id: 'l-ilenia', name: 'Principessa Ilenia', title: 'Erede della corte', av: 'sabbie-principessa', passive: 'court', start: { inf: { emp: 1 } }, signet: [['gain', { oro: 2 }]] },
    { id: 'l-brann', name: 'Capitano Brann', title: 'Signore dei mercenari', av: 'sabbie-capitano', passive: 'deploy', signet: [['recruit', 1]] },
    { id: 'l-severa', name: 'Madre Severa', title: 'Voce della Sorellanza', av: 'sabbie-reverenda', passive: 'spyDraw', start: { spyStart: 1 }, signet: [['spy']] },
    { id: 'l-kaal', name: 'Kaal', title: 'Cavalcavermi', av: 'sabbie-nomade', passive: 'worms', start: { hooks: 1 }, signet: [['gain', { acqua: 1 }]] },
    { id: 'l-ottavia', name: 'Ottavia Serra', title: 'Agente della Compagnia', av: 'sabbie-mercante', passive: 'buyer', start: { oro: 2 }, signet: [['pay', { spezia: 1 }, [['gain', { oro: 3 }]]]] },
    { id: 'l-ezo', name: 'Ezo', title: 'Navigatore della Gilda', av: 'sabbie-navigatore', passive: 'guild', signet: [['draw', 1]] },
    { id: 'l-ruggero', name: 'Conte Ruggero', title: 'Il calcolatore', av: 'sabbie-consigliere', passive: 'mind', signet: [['intrigue', 1]] },
    { id: 'l-vesna', name: 'Vesna', title: 'Regina dei contrabbandieri', av: 'sabbie-contrabbandiera', passive: 'harvest', start: { spezia: 1 }, signet: [['gain', { spezia: 1 }]] }
  ];
  /* ---------- Partita a squadre: i due comandanti ---------- */
  var COMMANDERS = [
    { id: 'l-imperatore', cmd: 'imp', name: 'L\'Imperatore', title: 'Signore del Trono del Leone', av: 'sabbie-imperatore', passive: 'throne', signet: [['gain', { oro: 1 }], ['intrigue', 1]] },
    { id: 'l-profeta', cmd: 'pro', name: 'Il Profeta', title: 'Guida del Popolo delle sabbie', av: 'sabbie-anziana', passive: 'prophet', signet: [['gain', { spezia: 1, acqua: 1 }]] }
  ];
  /* mazzi iniziali dei comandanti (10 carte ciascuno, al posto del mazzo normale) */
  var CMD_DECK = {
    imp: [['s-argomento', 1], ['c-potenza', 1], ['c-carichi', 1], ['c-risultati', 1], ['c-assalto', 1], ['c-ornitottero', 2], ['c-tenda', 1], ['s-alleati', 1], ['s-sigillo', 1]],
    pro: [['c-rispetto', 1], ['s-argomento', 1], ['c-attenzione', 1], ['c-richiamo', 1], ['c-accesso', 2], ['s-alleati', 1], ['s-sigillo', 1], ['c-minaccia', 1], ['c-nome', 1]]
  };
  var PASSIVE = {
    court: 'Inizi con 1 influenza presso l\'Imperatore.',
    deploy: 'Quando mandi un agente in uno spazio di combattimento, puoi schierare 1 truppa in più dalla guarnigione.',
    spyDraw: 'Inizi con una spia già sul tavolo. Quando richiami una spia per raccogliere informazioni, peschi anche 1 intrigo.',
    worms: 'Inizi con gli Arpioni.',
    buyer: 'Inizi con 2 oro. Quando acquisti una carta da 5 o più, guadagni 1 oro.',
    guild: 'Quando raggiungi 2 di influenza con la Gilda, guadagni 2 oro.',
    mind: 'Nel tuo turno di rivelazione guadagni 1 persuasione in più.',
    harvest: 'Inizi con 1 spezia. Quando raccogli spezia in uno spazio del deserto, ne prendi 1 in più.',
    throne: 'Comandante della squadra imperiale. Quando giochi una carta con l\'icona dell\'Imperatore per mandare un agente, guadagni 1 oro. Con la Tenda imperiale sposti carte nella Fila del trono, che solo la tua squadra può comprare. La guardia imperiale: i tuoi alleati hanno +1 di forza a ogni turno di rivelazione.',
    prophet: 'Comandante del Popolo delle sabbie. Solo la tua squadra può evocare i vermi. Inizi con gli Arpioni: i vermi che evochi vanno all\'alleato che attivi.'
  };

  /* ---------- Contratti della Compagnia (modulo) ---------- */
  var CONTRACTS = [
    { id: 'k1', on: 'space:capitale', r: [['gain', { oro: 3 }]] },
    { id: 'k2', on: 'space:capitale', r: [['intrigue', 1], ['gain', { oro: 1 }]] },
    { id: 'k3', on: 'space:raffineria', r: [['gain', { acqua: 1, oro: 2 }]] },
    { id: 'k4', on: 'space:stazione', r: [['draw', 1], ['gain', { oro: 1 }]] },
    { id: 'k5', on: 'space:stazione', r: [['gain', { spezia: 2 }]] },
    { id: 'k6', on: 'space:rifugio', r: [['gain', { acqua: 1, spezia: 1 }]] },
    { id: 'k7', on: 'space:nave', r: [['gain', { oro: 3 }]] },
    { id: 'k8', on: 'space:legione', r: [['intrigue', 1], ['gain', { acqua: 1 }]] },
    { id: 'k9', on: 'space:spedizioni', r: [['gain', { spezia: 2 }]] },
    { id: 'k10', on: 'space:consiglio', r: [['gain', { spezia: 2, acqua: 1 }]] },
    { id: 'k11', on: 'space:spionaggio', r: [['gain', { oro: 2 }]] },
    { id: 'k12', on: 'space:tattiche', r: [['gain', { oro: 2, spezia: 1 }]] },
    { id: 'k13', on: 'space:rifornimenti', r: [['gain', { oro: 2 }]] },
    { id: 'k14', on: 'space:profondo', r: [['gain', { oro: 4 }]] },
    { id: 'k15', on: 'harvest', r: [['gain', { oro: 2 }]] },
    { id: 'k16', on: 'harvest', r: [['gain', { acqua: 1 }], ['intrigue', 1]] },
    { id: 'k17', on: 'harvest', r: [['recruit', 2]] },
    { id: 'k18', on: 'spice', r: [['gain', { oro: 4 }]] },
    { id: 'k19', on: 'now', r: [['gain', { oro: 2 }]] },
    { id: 'k20', on: 'now', r: [['gain', { spezia: 1 }], ['draw', 1]] }
  ];

  /* carte dei mazzi dei comandanti */
  var CMD_CARDS = [
    C('c-potenza', 'La potenza del trono', 0, 'emp', ['emp'], [['recruit', 1]], [['sword', 2]], null, 1, 'p:sabbie-legionario'),
    C('c-carichi', 'Carichi preziosi', 0, null, ['gil', 'com'], [['gain', { spezia: 1 }]], [['pers', 1], ['gain', { oro: 1 }]], null, 1, 'ship'),
    C('c-risultati', 'Pretendere risultati', 0, 'emp', ['emp', 'con'], null, [['pers', 2]], null, 1, 'p:sabbie-imperatore'),
    C('c-assalto', 'Assalto devastante', 0, null, ['cit'], [['deploy', 1]], [['sword', 3]], null, 1, 'dagger'),
    C('c-ornitottero', 'Ornitottero imperiale', 0, null, ['cit', 'com'], null, [['pers', 1], ['sword', 1]], null, 2, 'ship'),
    C('c-tenda', 'La Tenda imperiale', 0, 'emp', ['emp', 'sor'], [['throne'], ['gain', { oro: 1 }]], [['pers', 2]], null, 1, 'throne'),
    C('c-rispetto', 'Esigere rispetto', 0, 'des', ['des', 'con'], [['choice', [], [['trashSelf'], ['trade']]]], [['pers', 1], ['sword', 1]], null, 1, 'p:sabbie-guerriera'),
    C('c-attenzione', 'Richiamare l\'attenzione', 0, null, ['con', 'cit'], [['draw', 1]], [['pers', 1]], null, 1, 'scroll'),
    C('c-richiamo', 'Il richiamo del deserto', 0, 'des', ['des', 'com'], [['gain', { acqua: 1 }]], [['sword', 2]], null, 1, 'worm'),
    C('c-accesso', 'Accesso limitato al Consiglio', 0, null, ['con'], null, [['pers', 1]], null, 2, 'hands'),
    C('c-minaccia', 'Minacciare la produzione di spezia', 0, 'des', ['com'], [['if', { worm: 1 }, [['gain', { spezia: 2 }]], [['gain', { spezia: 1 }]]]], [['pers', 1], ['sword', 1]], null, 1, 'planet'),
    C('c-nome', 'Il nome segreto', 0, 'des', ['des', 'emp', 'sor', 'gil'], [['team', [['gain', { spezia: 1 }]]]], [['pers', 1], ['sword', 1]], null, 1, 'p:sabbie-anziana')
  ];
  var DATA = { FACTIONS: FACTIONS, FAC: FAC, ICONS: ICONS, SPACES: SPACES, SHIELDED: SHIELDED, POSTS: POSTS, STARTER: STARTER, RESERVE: RESERVE,
    IMPERIUM: IMPERIUM, INTRIGUE: INTRIGUE, CONFLICTS: CONFLICTS, OBJECTIVES: OBJECTIVES, LEADERS: LEADERS, PASSIVE: PASSIVE, CONTRACTS: CONTRACTS,
    COMMANDERS: COMMANDERS, CMD_DECK: CMD_DECK, CMD_CARDS: CMD_CARDS, SOLO_SPACES: SOLO_SPACES,
    TEAM_FACTIONS: ['cas', 'gil', 'sor', 'mon'], PERSONAL: { imp: 'emp', pro: 'des' },
    /* posti a sedere (ordine di turno): Alleato imperiale, Profeta, Alleato imperiale, Alleato del Profeta, Imperatore, Alleato del Profeta */
    SEATS: [['imp', 'ally'], ['pro', 'cmd'], ['imp', 'ally'], ['pro', 'ally'], ['imp', 'cmd'], ['pro', 'ally']] };
  root.SabbieData = DATA;
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
})(typeof self !== 'undefined' ? self : this);
