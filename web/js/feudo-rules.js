/* Regolamento del Feudo: { sec, items: [{ t: titolo, a: risposta, k: parole chiave, tiles: tessere da mostrare (id@rotazione) }] } */
(function (root) {
  'use strict';
  root.FEUDO_RULES = [
    { sec: 'Lo scopo del gioco', items: [
      { t: 'Cosa si deve fare', a: 'A turno ognuno pesca una tessera e la posa accanto a quelle già sul tavolo, così il paesaggio cresce: città, strade, monasteri e prati. Poi può mettere un suo seguace su una parte della tessera appena posata. Chi completa città, strade e monasteri occupati dai suoi seguaci guadagna punti. Vince chi ha più punti quando le tessere finiscono.', k: 'scopo obiettivo come si gioca vincere' },
      { t: 'Quanti giocatori', a: 'Da 2 a 5 giocatori, fino a 6 con l\'espansione Locande e cattedrali. Si può giocare anche contro i bot.', k: 'numero giocatori quanti sei bot' },
      { t: 'Le tessere', a: 'Il gioco base ha 72 tessere. Ogni tessera mostra pezzi di città (con le mura), strade, prati e a volte un monastero. Alcune città hanno uno stemma blu, che vale punti in più.', k: 'tessere quante 72 stemma scudo', tiles: ['E', 'U', 'B', 'M'] }
    ]},
    { sec: 'Il turno', items: [
      { t: '1. Posare la tessera', a: 'La tessera pescata va messa accanto ad almeno una tessera già sul tavolo, toccandola con un lato intero (non solo con un angolo). Tutti i lati che toccano altre tessere devono combaciare: città con città, strada con strada, prato con prato. Puoi girarla come vuoi.', k: 'posare tessera combaciare lati ruotare girare' },
      { t: 'Come si fa nell\'app', a: 'Quando tocca a te, le caselle dove la tessera può andare si illuminano del tuo colore. Toccane una: la tessera appare lì. Toccala di nuovo, o usa le frecce, per girarla tra le posizioni valide. Poi premi Posa. Puoi spostare il tavolo trascinandolo e ingrandirlo con due dita, con la rotella o con i pulsanti + e −.', k: 'app toccare caselle illuminate frecce ruotare posa zoom trascinare' },
      { t: 'Se la tessera non si può posare', a: 'Se una tessera non combacia da nessuna parte, viene scartata e se ne pesca un\'altra. L\'app lo fa da sola e te lo segnala.', k: 'scartata non si può posare impossibile' },
      { t: '2. Mettere un seguace', a: 'Dopo aver posato la tessera puoi mettere uno dei tuoi seguaci su una sua parte: su una città diventa un cavaliere, su una strada un brigante, su un monastero un monaco, su un prato un contadino (sdraiato). Non puoi metterlo su una città, strada o prato già occupati da qualcuno, anche lontano, se la tua tessera li collega. Mettere un seguace è facoltativo.', k: 'seguace pedina cavaliere brigante monaco contadino occupato' },
      { t: 'Quanti seguaci hai', a: 'Ognuno ha 7 seguaci. Quelli su città, strade e monasteri tornano in mano quando la costruzione viene completata e conteggiata. I contadini restano sui prati fino alla fine.', k: 'sette seguaci quanti tornano ritorno' },
      { t: '3. Contare i punti', a: 'Se la tessera posata completa una città, una strada o un monastero, si contano subito i punti e i seguaci che c\'erano tornano ai loro proprietari. Può succedere anche a costruzioni di altri giocatori.', k: 'contare punti completare subito' }
    ]},
    { sec: 'I punti durante la partita', items: [
      { t: 'Città completata', a: 'Una città è completa quando è chiusa da mura tutto intorno, senza buchi. Vale 2 punti per ogni tessera della città e 2 punti in più per ogni stemma.', k: 'città completa mura punti stemma due', tiles: ['E', 'E@2'] },
      { t: 'Strada completata', a: 'Una strada è completa quando entrambi i suoi capi finiscono in un incrocio, in una città, in un monastero, o si chiude in un anello. Vale 1 punto per ogni tessera.', k: 'strada completa incrocio punti uno', tiles: ['V', 'U'] },
      { t: 'Monastero completato', a: 'Un monastero è completo quando è circondato da 8 tessere, anche in diagonale. Vale 9 punti: 1 per sé e 1 per ogni tessera intorno.', k: 'monastero chiostro completo otto nove punti', tiles: ['B', 'A'] },
      { t: 'Più seguaci sulla stessa costruzione', a: 'Due città o strade separate, ciascuna con un seguace, possono unirsi grazie a una nuova tessera. Allora prende i punti chi ha più seguaci; in caso di parità li prendono tutti, interi.', k: 'maggioranza parità unire più seguaci condividere rubare' }
    ]},
    { sec: 'I punti alla fine', items: [
      { t: 'Quando finisce', a: 'La partita finisce quando viene posata l\'ultima tessera. Poi si contano le costruzioni rimaste incomplete e i prati.', k: 'fine partita ultima tessera' },
      { t: 'Città, strade e monasteri incompleti', a: 'Una città incompleta vale 1 punto per tessera e 1 per stemma. Una strada incompleta vale 1 punto per tessera. Un monastero incompleto vale 1 punto più 1 per ogni tessera che lo circonda.', k: 'incompleta incompleto fine punti metà' },
      { t: 'I prati e i contadini', a: 'Un prato è uno spazio verde delimitato da strade, città, fiumi e dal bordo del tavolo. Alla fine, chi ha più contadini in un prato prende 3 punti per ogni città completata che quel prato tocca. Una città conta una volta sola per prato, ma può far guadagnare in prati diversi.', k: 'prato contadino fine tre punti città completate fattoria' }
    ]},
    { sec: 'Varianti', items: [
      { t: 'Senza contadini', a: 'Variante più semplice, ideale per imparare: non si mettono seguaci sui prati e i prati non danno punti.', k: 'variante senza contadini semplice principianti prati' }
    ]},
    { sec: 'Espansione: Il fiume', items: [
      { t: 'Come funziona', a: 'Si attiva in sala d\'attesa. Al posto della tessera iniziale si parte dalla sorgente, e le prime 12 tessere pescate sono di fiume, l\'ultima è il lago. Ogni tessera di fiume deve continuare il fiume. Il fiume non può fare due curve di fila nello stesso verso, così non torna su se stesso. Poi si gioca normalmente; la tessera iniziale del gioco base finisce nel mucchio.', k: 'fiume sorgente lago acqua curve espansione', tiles: ['RS', 'R1', 'R3', 'RL'] },
      { t: 'Il fiume divide i prati', a: 'Il fiume separa i prati che si trovano sulle sue due rive. Sui fiumi non si mettono seguaci; sulle città, strade, monasteri e prati delle tessere di fiume sì.', k: 'fiume divide prati rive ponte' }
    ]},
    { sec: 'Espansione: Locande e cattedrali', items: [
      { t: 'Cosa aggiunge', a: '18 tessere nuove, un seguace grande per ciascuno e la possibilità di giocare in 6.', k: 'locande cattedrali espansione sesto giocatore diciotto' },
      { t: 'Le locande', a: 'Una strada con una locanda (il laghetto con la casetta) vale 2 punti per tessera se completata, ma 0 punti se a fine partita è ancora incompleta.', k: 'locanda lago strada doppio zero', tiles: ['I2', 'I5'] },
      { t: 'Le cattedrali', a: 'Una città con una cattedrale vale 3 punti per tessera e 3 per stemma se completata, ma 0 punti se resta incompleta. Grandi guadagni, grandi rischi.', k: 'cattedrale città tre punti zero rischio', tiles: ['I1'] },
      { t: 'Il seguace grande', a: 'Si usa come un seguace normale, ma per decidere chi ha la maggioranza conta come due. Torna in mano come gli altri. Nel pannello in basso scegli la pedina da mettere.', k: 'seguace grande vale due maggioranza' }
    ]},
    { sec: 'Espansione: Mercanti e costruttori', items: [
      { t: 'Le merci', a: 'Alcune città mostrano vino, grano o stoffa. Chi completa la città prende tutte le merci che contiene, anche se in quella città non ha seguaci. A fine partita chi ha più merci di ogni tipo prende 10 punti (in caso di parità, tutti i pari).', k: 'merci vino grano stoffa dieci punti mercanti', tiles: ['T1', 'T2', 'T3'] },
      { t: 'Il costruttore', a: 'Al posto di un seguace puoi mettere il costruttore su una città o una strada della tessera appena posata, se lì hai già un tuo seguace. Ogni volta che poi allunghi quella città o strada con una nuova tessera, giochi subito un turno in più. Il costruttore torna in mano quando la costruzione è completata.', k: 'costruttore turno extra doppio città strada' },
      { t: 'Il maiale', a: 'Al posto di un seguace puoi mettere il maiale su un prato della tessera appena posata dove hai già un contadino. A fine partita, se hai la maggioranza in quel prato, prendi 4 punti per città invece di 3.', k: 'maiale prato contadino quattro punti' }
    ]},
    { sec: 'Espansione: Il re e il brigante', items: [
      { t: 'Il re', a: 'Chi completa la prima città diventa re. Chi poi completa una città più grande (con più tessere) gli toglie il titolo. A fine partita il re prende 1 punto per ogni città completata sul tavolo.', k: 're città più grande corona punti' },
      { t: 'Il brigante', a: 'Allo stesso modo, chi completa la strada più lunga prende il brigante. A fine partita vale 1 punto per ogni strada completata sul tavolo. Il titolo va a chi posa la tessera che completa, anche senza seguaci lì.', k: 'brigante strada più lunga punti' }
    ]},
    { sec: 'Espansione: L\'abbazia', items: [
      { t: 'Come funziona', a: 'Ognuno ha una tessera abbazia. Nel tuo turno puoi posarla al posto della tessera pescata, che torna nel mucchio. L\'abbazia va solo in un buco circondato su tutti e quattro i lati. È un monastero, e chiude tutto ciò che tocca: città e strade che finiscono contro l\'abbazia possono così completarsi.', k: 'abbazia buco monastero chiudere quattro lati', tiles: ['AB'] }
    ]},
    { sec: 'Come funziona l\'app', items: [
      { t: 'Giocatori e punti', a: 'In alto vedi i giocatori nell\'ordine dei turni, con i punti, i seguaci rimasti e le pedine speciali. Chi sta giocando è illuminato. Il pulsante con la tabella mostra i punti per città, strade, monasteri e prati.', k: 'giocatori punti barra turno tabella' },
      { t: 'Tessere rimaste', a: 'Il pulsante con i quadrati mostra quante tessere di ogni tipo restano nel mucchio, per decidere meglio.', k: 'tessere rimaste mucchio contare' },
      { t: 'Tempo per il turno', a: 'Di base 1 minuto per turno, modificabile in sala d\'attesa. Se il tempo scade, la tessera viene posata in automatico.', k: 'tempo limite minuto timer automatico' },
      { t: 'Bot e pausa', a: 'In sala d\'attesa puoi aggiungere bot e sceglierne il livello: Facile, Medio o Difficile. Contro soli bot puoi mettere in pausa con il pulsante con le due barre.', k: 'bot livello facile medio difficile pausa' },
      { t: 'Partita online e voce', a: 'Crei la partita e dai il codice di 5 caratteri agli amici, oppure tocchi «Cerca giocatori online» per giocare con altre persone. Con la chat vocale vi sentite mentre giocate. Il dispositivo che crea la partita deve restare acceso.', k: 'online codice amici voce ricerca globale connessione' },
      { t: 'Gli altri giochi', a: 'Dalla pagina iniziale, le tre linee in alto a sinistra aprono la Ludoteca, con tutti i giochi. Il profilo è uno solo: nome, immagine e lingua valgono ovunque, e nel profilo scegli di quale gioco vedere le statistiche.', k: 'altri giochi menu tre linee ludoteca profilo' }
    ]}
  ];
})(typeof self !== 'undefined' ? self : this);
