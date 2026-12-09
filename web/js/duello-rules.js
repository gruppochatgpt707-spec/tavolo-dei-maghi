/* Duello dei Prodigi: il regolamento, diviso in sezioni e cercabile. k = parole in più per la ricerca. */
(function (root) {
  'use strict';
  root.DUELLO_RULES = [
    { sec: 'Lo scopo', items: [
      { t: 'Tre modi per vincere', a: 'Si gioca in due, in tre ere. Vinci subito con la supremazia militare (il segnalino del conflitto arriva nella capitale avversaria) o con la supremazia scientifica (6 simboli scientifici diversi). Se nessuno ci riesce, alla fine della terza era vince chi ha più punti: è la vittoria civile.', k: 'vittoria vincere supremazia civile' },
      { t: 'La città', a: 'Tutte le carte che costruisci e i prodigi che innalzi formano la tua città. In alto c\'è sempre quella dell\'avversario, in basso la tua (su uno schermo largo: la tua a sinistra, la sua a destra). Toccale per vederle per intero.', k: 'città carte edifici' }
    ] },
    { sec: 'Preparazione', items: [
      { t: 'Monete e gettoni', a: 'Ognuno parte con 7 monete. Sul tabellone ci sono 5 gettoni dei progressi presi a caso; gli altri 5 restano fuori dal gioco (servono solo all\'Archivio delle Stelle).', k: 'inizio monete gettoni' },
      { t: 'La scelta dei prodigi', a: 'Si scoprono 4 prodigi: chi comincia ne prende 1, l\'altro 2, l\'ultimo va a chi ha cominciato. Poi altri 4: questa volta sceglie per primo l\'altro giocatore, con lo stesso schema. Alla fine ognuno ha 4 prodigi.', k: 'prodigi draft scelta' },
      { t: 'I mazzi delle ere', a: 'Ogni era ha il suo mazzo: 23 carte per l\'Era I e l\'Era II, 20 per l\'Era III. Da ogni mazzo si tolgono 3 carte a caso senza guardarle; nell\'Era III si aggiungono 3 gilde a caso. Restano 20 carte per era.', k: 'mazzo carte gilde era' }
    ] },
    { sec: 'La piramide e il turno', items: [
      { t: 'La piramide', a: 'All\'inizio di ogni era le 20 carte si dispongono a piramide: alcune righe scoperte, altre coperte. La forma cambia da un\'era all\'altra.', k: 'piramide struttura righe' },
      { t: 'Carte libere', a: 'Puoi prendere solo una carta libera, cioè non coperta (neanche in parte) da altre carte. Quando una carta coperta diventa libera, si gira subito. Le gilde coperte si riconoscono dal dorso viola.', k: 'libera coperta girare' },
      { t: 'Il tuo turno', a: 'Prendi una carta libera e fai una di queste tre cose: costruisci l\'edificio, scarta la carta per prendere monete, oppure usala per costruire uno dei tuoi prodigi. Poi tocca all\'avversario.', k: 'turno azione costruire scartare prodigio' }
    ] },
    { sec: 'Costruire', items: [
      { t: 'Il costo', a: 'Ogni carta indica a sinistra cosa serve: monete e/o risorse (legno, argilla, pietra, vetro, papiro). Le monete si pagano alla banca. Le risorse non si spendono: basta produrle. Alcune carte sono gratis.', k: 'costo risorse monete pagare' },
      { t: 'Produzione', a: 'Le carte marroni producono materie prime (legno, argilla, pietra), le grigie i manufatti (vetro, papiro). Ogni turno la tua città produce sempre tutto quello che indicano: è come avere quelle risorse per ogni costruzione.', k: 'produzione marrone grigia' },
      { t: 'Commercio', a: 'Le risorse che ti mancano le compri dalla banca. Ognuna costa 2 monete più 1 per ogni simbolo di quella risorsa prodotto dall\'avversario con le sue carte marroni e grigie. Per questo produrre una risorsa la rende più cara anche all\'altro. Il gioco calcola da solo il prezzo più basso.', k: 'commercio comprare prezzo banca' },
      { t: 'Depositi e dogana', a: 'Deposito di pietra, d\'argilla e di legname e la Dogana (vetro e papiro) fissano il prezzo di quella risorsa a 1 moneta, qualunque cosa produca l\'avversario.', k: 'deposito dogana prezzo fisso' },
      { t: 'Risorse a scelta', a: 'Foro, Caravanserraglio, Faro di Cristallo e Porto delle Cento Vele producono ogni turno una risorsa a scelta tra quelle indicate. Non contano per il prezzo che paga l\'avversario.', k: 'scelta foro caravanserraglio' },
      { t: 'Collegamenti', a: 'Molte carte mostrano un piccolo simbolo bianco (maschera, luna, libro, torre…). Più avanti, la carta con lo stesso simbolo nel costo si costruisce gratis. Le carte gratis grazie a un collegamento sono bordate di verde.', k: 'collegamento catena simbolo gratis' },
      { t: 'Scartare', a: 'Puoi sempre scartare una carta libera: prendi 2 monete più 1 per ogni carta gialla della tua città. Le carte scartate restano visibili (pulsante con le due carte in alto).', k: 'scartare scarti monete gialla' }
    ] },
    { sec: 'I prodigi', items: [
      { t: 'Costruire un prodigio', a: 'Prendi una carta libera e usala per costruire uno dei tuoi prodigi, pagandone il costo: la carta finisce sotto il prodigio e non conta come edificio. L\'effetto del prodigio vale subito.', k: 'prodigio costruire costo' },
      { t: 'Al massimo 7', a: 'In tutta la partita si possono costruire solo 7 prodigi. Quando viene costruito il settimo, l\'ottavo esce dal gioco.', k: 'sette prodigi limite' },
      { t: 'Un altro turno', a: 'Alcuni prodigi (Via dei Consoli, Terrazze Fiorite, Porto delle Cento Vele, Guardiano di Pietra, Santuario della Luna) ti fanno giocare subito un altro turno. Se però era l\'ultima carta dell\'era, il turno in più si perde.', k: 'turno in più gioca ancora' },
      { t: 'Gli effetti', a: 'Trono del Tuono e Grande Ippodromo fanno scartare all\'avversario una sua carta marrone o grigia; l\'Archivio delle Stelle fa scegliere un gettone tra 3 di quelli rimasti fuori; la Cripta dei Re fa costruire gratis una carta scartata; il Gigante di Bronzo dà 2 scudi. Tocca un prodigio per leggerlo.', k: 'effetti distruggere archivio cripta' }
    ] },
    { sec: 'Il conflitto', items: [
      { t: 'Scudi', a: 'Ogni scudo delle carte rosse (e di alcuni prodigi) sposta il segnalino del conflitto di una casella verso la capitale avversaria.', k: 'scudi militare rosso segnalino' },
      { t: 'Saccheggi', a: 'Sul tracciato ci sono dei gettoni: quando il segnalino entra per la prima volta nella zona a 3 caselle dal centro, l\'avversario perde 2 monete; a 6 caselle ne perde 5. Ogni gettone si usa una volta sola.', k: 'saccheggio monete perdere' },
      { t: 'Supremazia militare', a: 'Se il segnalino arriva nella capitale avversaria (9 caselle dal centro), vinci subito.', k: 'supremazia militare capitale vittoria' },
      { t: 'Punti militari', a: 'A fine partita chi ha il segnalino dalla sua parte prende 2 punti (1-2 caselle), 5 punti (3-5) o 10 punti (6-8). Al centro nessuno prende punti.', k: 'punti militari zona' }
    ] },
    { sec: 'La scienza', items: [
      { t: 'Simboli scientifici', a: 'Le carte verdi hanno un simbolo scientifico. Ci sono 7 simboli diversi; ognuno (tranne la bilancia) compare su due carte.', k: 'scienza simboli verde' },
      { t: 'Coppie e gettoni', a: 'Quando hai due carte con lo stesso simbolo, scegli subito uno dei gettoni dei progressi sul tabellone.', k: 'coppia gettone progressi' },
      { t: 'Supremazia scientifica', a: 'Se raccogli 6 simboli scientifici diversi (la bilancia del gettone Legge conta), vinci subito.', k: 'supremazia scientifica sei simboli' }
    ] },
    { sec: 'Gettoni dei progressi', items: [
      { t: 'Raccolti', a: '6 monete subito e 4 punti a fine partita.', k: 'gettone' },
      { t: 'Architettura', a: 'I prodigi che costruirai costano 2 risorse in meno (le più care).', k: 'gettone sconto' },
      { t: 'Economia', a: 'Le monete che l\'avversario spende per comprare risorse vanno a te.', k: 'gettone commercio' },
      { t: 'Legge', a: 'Vale come un simbolo scientifico in più: la bilancia.', k: 'gettone scienza' },
      { t: 'Muratura', a: 'Gli edifici blu che costruirai costano 2 risorse in meno.', k: 'gettone sconto blu' },
      { t: 'Matematica', a: 'A fine partita, 3 punti per ogni gettone dei progressi che hai, compreso questo.', k: 'gettone punti' },
      { t: 'Filosofia', a: '7 punti a fine partita.', k: 'gettone punti' },
      { t: 'Strategia', a: 'Ogni edificio militare che costruirai dà 1 scudo in più.', k: 'gettone scudi' },
      { t: 'Teologia', a: 'Tutti i prodigi che costruirai ti fanno giocare un altro turno.', k: 'gettone turno' },
      { t: 'Urbanistica', a: '6 monete subito, e 4 monete ogni volta che costruisci gratis grazie a un collegamento.', k: 'gettone collegamento' }
    ] },
    { sec: 'Le carte', items: [
      { t: 'I colori', a: 'Marroni: materie prime. Grigie: manufatti. Gialle: commercio (monete, prezzi fissi, risorse a scelta; quelle dell\'Era III danno anche 3 punti). Rosse: scudi. Blu: punti. Verdi: simboli scientifici e qualche punto. Viola: gilde.', k: 'colori tipi carte' },
      { t: 'Gilde', a: 'Le gilde arrivano solo nell\'Era III. Contano le carte (o i prodigi, o le monete) della città che ne ha di più tra le due: danno subito monete e, a fine partita, punti contati di nuovo. Le gilde dei costruttori e dei prestatori danno solo punti.', k: 'gilda viola' }
    ] },
    { sec: 'Le ere e la fine', items: [
      { t: 'Fine di un\'era', a: 'L\'era finisce quando sono state prese tutte le 20 carte. Chi è più debole nel conflitto (il segnalino è dalla sua parte) sceglie chi inizia l\'era successiva; se il segnalino è al centro, sceglie chi ha preso l\'ultima carta.', k: 'era fine chi inizia' },
      { t: 'Conteggio finale', a: 'Alla fine dell\'Era III si sommano: punti delle carte blu, verdi, gialle e delle gilde, punti dei prodigi, dei gettoni, del conflitto e 1 punto ogni 3 monete. Il punteggio del momento si vede sempre con il pulsante della tabella in alto.', k: 'punti conteggio finale' },
      { t: 'Pareggio', a: 'A parità di punti vince chi ha più punti dagli edifici civili (blu). Se c\'è ancora parità, la vittoria è condivisa.', k: 'pareggio parità' }
    ] },
    { sec: 'Le differenze', items: [
      { t: 'Nomi e illustrazioni', a: 'Le regole seguono fedelmente quelle del gioco originale per due; nomi di carte, prodigi e gettoni e tutte le illustrazioni sono nuovi. Gli effetti di ogni carta sono gli stessi.', k: 'differenze originale' },
      { t: 'Online e bot', a: 'Si gioca con un amico (con un codice o con la ricerca globale) oppure contro un bot su tre livelli. Il tempo per ogni turno si sceglie nella sala d\'attesa; se scade, il gioco fa una mossa per te.', k: 'online bot tempo' }
    ] }
  ];
})(typeof self !== 'undefined' ? self : this);
