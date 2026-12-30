/* Rotte Segrete: l'archivio delle parole italiane. L'ordine conta (ogni dispositivo ricorda per posizione le parole già viste):
   le parole nuove si aggiungono solo in fondo. */
(function (root) {
  'use strict';
  var P = (
    'cane gatto cavallo mucca toro maiale pecora capra asino mulo coniglio lepre volpe lupo orso cervo cinghiale tasso riccio scoiattolo talpa topo ratto ' +
    'pipistrello leone tigre leopardo ghepardo giaguaro pantera iena elefante rinoceronte ippopotamo giraffa zebra gazzella antilope bufalo bisonte ' +
    'cammello dromedario lama alpaca scimmia gorilla scimpanzé lemure koala canguro panda bradipo formichiere armadillo castoro lontra foca tricheco ' +
    'delfino balena orca squalo razza salmone tonno sardina acciuga trota carpa anguilla merluzzo sogliola spigola orata cernia piranha polpo calamaro ' +
    'seppia medusa granchio aragosta gambero cozza vongola ostrica lumaca chiocciola verme lombrico ragno scorpione zecca pulce pidocchio mosca zanzara ape ' +
    'vespa calabrone formica termite scarabeo coccinella farfalla falena bruco libellula cavalletta grillo cicala mantide lucciola blatta millepiedi rana ' +
    'rospo salamandra tritone lucertola geco iguana camaleonte coccodrillo alligatore tartaruga serpente vipera cobra pitone boa aquila falco poiana gufo ' +
    'civetta avvoltoio condor corvo cornacchia gazza merlo passero rondine piccione colomba gabbiano pellicano cicogna airone fenicottero cigno anatra oca ' +
    'gallo gallina pulcino tacchino fagiano pernice quaglia pavone struzzo pinguino pappagallo canarino usignolo picchio colibrì cuculo upupa criceto ' +
    'furetto ermellino visone puledro vitello agnello cucciolo branco gregge sciame alveare formicaio ragnatela nido tana cuccia guinzaglio museruola ' +
    'zoccolo criniera proboscide zanna artiglio becco piuma pelliccia corno coda pinna squama guscio antenna pungiglione veleno albero quercia pino abete ' +
    'betulla pioppo salice cipresso ulivo castagno faggio platano palma bambù baobab sequoia acero tiglio frassino noce edera rampicante felce muschio ' +
    'lichene fungo tartufo erba prato fieno grano orzo avena segale mais riso rosa tulipano margherita girasole papavero orchidea giglio viola violetta ' +
    'primula narciso garofano geranio ortensia lavanda mimosa ciclamino azalea camelia gardenia magnolia ninfea loto cactus aloe agave ortica trifoglio ' +
    'quadrifoglio menta basilico rosmarino salvia timo origano prezzemolo alloro radice tronco ramo foglia bocciolo petalo stelo spina seme germoglio ' +
    'corteccia resina linfa polline bosco foresta giungla savana steppa tundra deserto oasi duna palude stagno lago laghetto fiume torrente ruscello ' +
    'cascata sorgente foce delta estuario canale mare oceano onda marea corrente spiaggia scogliera scoglio isola arcipelago penisola golfo baia laguna ' +
    'istmo promontorio montagna collina vetta valle canyon gola burrone precipizio altopiano pianura ghiacciaio iceberg valanga frana vulcano lava cratere ' +
    'geyser grotta caverna stalattite roccia sasso ciottolo ghiaia sabbia fango argilla terra zolla polvere sole luna stella pianeta cometa meteora ' +
    'asteroide galassia universo spazio orbita eclissi satellite buco terremoto tsunami uragano tornado ciclone tempesta temporale fulmine lampo tuono ' +
    'pioggia grandine neve nevicata brina gelo ghiaccio nebbia nuvola vento brezza bora scirocco maestrale arcobaleno aurora alba tramonto crepuscolo notte ' +
    'mezzanotte giorno mattina pomeriggio sera primavera estate autunno inverno stagione clima temperatura termometro barometro siccità alluvione incendio ' +
    'fuoco fiamma scintilla brace cenere fumo vapore bolla goccia rugiada pozzanghera ombra luce buio riflesso eco silenzio marte venere giove saturno ' +
    'mercurio nettuno urano plutone terrazza testa fronte occhio palpebra ciglio sopracciglio naso narice bocca labbro lingua dente molare gengiva guancia ' +
    'mento barba baffo orecchio lobo collo nuca spalla braccio gomito polso mano dito pollice indice unghia palmo pugno petto schiena pancia ombelico ' +
    'fianco gamba coscia ginocchio polpaccio caviglia piede tallone alluce pelle neo ruga cicatrice pelo capello ciuffo treccia ricciolo frangia cresta ' +
    'osso cranio mascella costola colonna bacino femore rotula scheletro muscolo tendine nervo cervello cuore polmone fegato rene stomaco intestino vescica ' +
    'milza arteria vena sangue sudore lacrima saliva muco singhiozzo starnuto tosse sbadiglio respiro battito brivido prurito solletico febbre raffreddore ' +
    'influenza allergia ferita livido crosta frattura gesso stampella cerotto benda garza siringa vaccino pillola sciroppo pomata termosifone bisturi ' +
    'stetoscopio radiografia ecografia ricetta farmacia ospedale ambulanza barella chirurgo dottore infermiere dentista veterinario psicologo oculista ' +
    'paziente anestesia operazione trapianto protesi dentiera occhiali lente apparecchio carie otturazione virus batterio microbo epidemia quarantena ' +
    'contagio sintomo cura terapia dieta caloria vitamina proteina pane pizza pasta spaghetti lasagna raviolo tortellino gnocco risotto polenta minestra ' +
    'zuppa brodo insalata bistecca arrosto spezzatino cotoletta hamburger salsiccia prosciutto salame mortadella pancetta speck wurstel polpetta spiedino ' +
    'pollo uovo frittata omelette formaggio mozzarella parmigiano ricotta gorgonzola burro latte panna yogurt olio aceto sale pepe zucchero miele ' +
    'marmellata cioccolato cacao caramella gomma liquirizia torrone biscotto torta crostata tiramisù budino gelato sorbetto granita ghiacciolo cornetto ' +
    'brioche ciambella krapfen bignè cannolo panettone pandoro pancake crepe waffle muffin meringa wafer cracker grissino focaccia piadina panino ' +
    'tramezzino toast bruschetta sandwich kebab sushi taco burrito couscous paella curry fonduta purè patatina popcorn nocciolina arachide mandorla ' +
    'nocciola pistacchio castagna pinolo cocco mela pera arancia limone mandarino pompelmo banana ananas mango papaya kiwi fragola lampone mora mirtillo ' +
    'ribes ciliegia albicocca pesca prugna susina fico dattero uva melone anguria melograno avocado cachi pomodoro patata carota cipolla aglio porro sedano ' +
    'finocchio lattuga spinacio cavolo broccolo cavolfiore verza carciofo asparago zucchina zucca melanzana peperone peperoncino cetriolo ravanello rapa ' +
    'barbabietola pisello fagiolo cece lenticchia fava soia oliva cappero sottaceto ketchup maionese senape pesto ragù besciamella salsa farina lievito ' +
    'impasto mollica briciola fetta spicchio nocciolo buccia polpa succo spremuta frullato frappè acqua vino birra spumante champagne grappa whisky rum ' +
    'vodka gin tequila liquore amaro cocktail aperitivo sidro caffè cappuccino tè tisana camomilla cioccolata limonata aranciata coca bibita cannuccia ' +
    'bicchiere calice tazza tazzina brocca caraffa bottiglia lattina tappo cavatappi borraccia thermos colazione merenda pranzo cena spuntino banchetto ' +
    'buffet picnic grigliata menù antipasto contorno dolce portata porzione avanzo ristorante trattoria pizzeria bar taverna osteria mensa cuoco cameriere ' +
    'sommelier barista pizzaiolo pasticciere macellaio pescivendolo panettiere mancia conto fame sete digiuno appetito indigestione forchetta coltello ' +
    'cucchiaio cucchiaino piatto scodella ciotola vassoio pentola padella coperchio mestolo spatola frusta grattugia colino scolapasta mattarello tagliere ' +
    'imbuto bilancia frullatore tostapane forno microonde fornello frigorifero congelatore cappa grembiule presina tovaglia tovagliolo spugna detersivo ' +
    'straccio casa villa villetta palazzo grattacielo condominio appartamento monolocale mansarda attico cantina soffitta garage balcone terrazzo veranda ' +
    'giardino cortile cancello recinto siepe portico porta portone finestra persiana tapparella tenda davanzale vetro muro parete mattone cemento tegola ' +
    'tetto camino grondaia comignolo scala gradino corrimano ascensore ballatoio pianerottolo corridoio ingresso salotto cucina bagno camera studio ' +
    'ripostiglio pavimento piastrella parquet moquette tappeto zerbino soffitto lampadario lampada lampadina interruttore presa prolunga citofono ' +
    'campanello serratura chiave lucchetto catenaccio maniglia cardine cassaforte tavolo tavolino sedia sgabello poltrona divano pouf letto materasso ' +
    'cuscino lenzuolo coperta piumone cuscinetto comodino armadio cassettone cassetto scaffale mensola libreria scrivania specchio quadro cornice ' +
    'attaccapanni appendino culla amaca dondolo branda sdraio ombrellone rubinetto lavandino lavello doccia vasca water bidet sciacquone tubo scarico ' +
    'idrante pozzo secchio innaffiatoio sapone shampoo balsamo bagnoschiuma asciugamano accappatoio phon spazzola pettine forbice rasoio schiuma spazzolino ' +
    'dentifricio filo profumo deodorante trucco rossetto mascara smalto cipria crema lavatrice asciugatrice bucato molletta stendino ferro asse scopa ' +
    'paletta mocio pattumiera spazzatura discarica maglia maglietta camicia camicetta canottiera felpa maglione cardigan gilet giacca giaccone cappotto ' +
    'impermeabile piumino mantello poncho pantalone jeans pantaloncino bermuda gonna minigonna vestito abito smoking frac tuta pigiama vestaglia slip boxer ' +
    'reggiseno calza calzino collant costume bikini scarpa scarpone stivale sandalo ciabatta infradito pantofola mocassino tacco suola laccio cappello ' +
    'berretto cilindro bombetta sombrero turbante basco elmetto casco cappuccio sciarpa foulard bandana guanto manopola cintura bretella cravatta papillon ' +
    'fazzoletto borsa borsetta zaino valigia trolley marsupio portafoglio portachiavi ombrello bastone ventaglio anello collana bracciale braccialetto ' +
    'orecchino spilla ciondolo medaglione corona diadema gemello bottone cerniera tasca colletto manica polsino orlo cucitura toppa ago ditale gomitolo ' +
    'uncinetto telaio lana cotone seta lino velluto pizzo cuoio raso nylon tessuto stoffa rammendo sarto stilista modella passerella sfilata moda vetrina ' +
    'manichino taglia camerino saldo martello chiodo vite bullone dado cacciavite pinza tenaglia trapano sega motosega lima ascia accetta scalpello pialla ' +
    'morsa livella metro squadra compasso righello goniometro pennello rullo vernice colla nastro scotch corda spago fune catena gancio leva carrucola ' +
    'argano gru scavatrice bulldozer betoniera impalcatura cantiere muratore idraulico elettricista falegname fabbro saldatore imbianchino meccanico ' +
    'officina fucina incudine crogiolo pala piccone zappa rastrello falce falciatrice tosaerba carriola aratro trattore mietitrebbia trebbiatrice serra ' +
    'vaso concime semina raccolto vendemmia fienile stalla pollaio porcile fattoria mulino frantoio vigneto orto frutteto contadino pastore automobile ' +
    'macchina taxi autobus corriera pullman tram filobus treno locomotiva vagone binario stazione rotaia semaforo incrocio rotonda autostrada strada vicolo ' +
    'viale sentiero marciapiede ciclabile parcheggio parchimetro casello pedaggio multa patente targa clacson volante freno frizione acceleratore cambio ' +
    'marcia motore pistone candela batteria radiatore marmitta benzina diesel gasolio distributore ruota pneumatico cerchione copertone cric cofano ' +
    'bagagliaio paraurti parabrezza faro fanale specchietto sedile airbag autoradio navigatore motocicletta moto scooter motorino bicicletta bici triciclo ' +
    'monopattino skateboard pattino pedale manubrio sella carrello furgone camion rimorchio roulotte camper carrozza slitta calesse risciò diligenza ' +
    'funivia seggiovia teleferica nave barca veliero gommone motoscafo canoa kayak zattera gondola traghetto crociera yacht catamarano sottomarino ' +
    'portaerei petroliera peschereccio galeone caravella remo vela ancora timone prua poppa chiglia oblò cabina ponte stiva porto molo pontile banchina ' +
    'salvagente scialuppa naufragio relitto rotta bussola sestante marinaio capitano mozzo nostromo pirata corsaro sirena aereo aeroplano elicottero jet ' +
    'aliante mongolfiera dirigibile deltaplano paracadute drone razzo astronave shuttle navicella aeroporto pista decollo atterraggio turbolenza pilota ' +
    'hostess steward aquilone ala elica turbina fusoliera carlinga scatola radar cielo viaggio vacanza gita escursione safari turista guida mappa cartina ' +
    'atlante mappamondo globo passaporto dogana frontiera confine visto biglietto prenotazione hotel albergo ostello campeggio sacco bungalow resort ' +
    'villaggio souvenir cartolina bagaglio fuso equatore polo tropico emisfero meridiano parallelo continente nazione regione provincia città metropoli ' +
    'paese borgo periferia quartiere piazza fontana monumento statua cattedrale chiesa duomo campanile campana moschea sinagoga tempio pagoda monastero ' +
    'convento abbazia cripta altare castello fortezza torre muraglia fossato reggia piramide sfinge colosseo anfiteatro arena obelisco arco acquedotto ' +
    'rovina museo biblioteca teatro cinema stadio zoo acquario circo tendone italia francia spagna germania inghilterra scozia irlanda grecia turchia ' +
    'egitto marocco kenya india cina giappone corea vietnam thailandia australia canada messico brasile argentina perù cile cuba giamaica russia polonia ' +
    'svezia norvegia finlandia danimarca islanda olanda belgio svizzera austria ungheria portogallo croazia israele iran iraq mongolia nepal tibet africa ' +
    'europa asia america antartide oceania artico atlantico pacifico mediterraneo sahara amazzonia himalaya everest alpi ande appennini vesuvio etna nilo ' +
    'tevere danubio roma milano napoli torino venezia firenze bologna genova palermo bari sicilia sardegna toscana capri parigi londra berlino madrid ' +
    'barcellona lisbona vienna praga amsterdam atene istanbul tokyo pechino hollywood manhattan hawaii tahiti atlantide pompei siena pisa verona assisi ' +
    'scuola asilo liceo università aula lavagna gessetto cancellino banco cattedra professore preside bidello alunno studente compagno pagella voto esame ' +
    'compito ricreazione diario quaderno libro pagina copertina capitolo dizionario enciclopedia vocabolario astuccio matita penna pennarello temperino ' +
    'graffetta puntina spillatrice cartella laurea tesi diploma lezione appunto bocciatura matematica geografia storia scienza chimica fisica biologia ' +
    'filosofia letteratura grammatica latino greco poesia verbo aggettivo sillaba vocale consonante alfabeto lettera frase virgola punto apostrofo accento ' +
    'parentesi numero cifra somma sottrazione divisione frazione equazione teorema formula angolo triangolo quadrato rettangolo cerchio rombo pentagono ' +
    'esagono cubo sfera cono spirale linea diagonale raggio diametro perimetro area volume grafico statistica percentuale zero dieci cento mille milione ' +
    'infinito doppio metà quarto ufficio impiegato segretaria direttore capo collega riunione contratto firma timbro stampante fax archivio pratica modulo ' +
    'documento fattura ricevuta scontrino stipendio pensione ferie sciopero sindacato colloquio curriculum azienda fabbrica operaio magazzino negozio ' +
    'supermercato mercato bancarella edicola tabaccaio libraio gioielliere orologiaio fioraio parrucchiere barbiere estetista calzolaio lattaio postino ' +
    'portiere guardiano bagnino pompiere poliziotto vigile carabiniere giudice avvocato notaio architetto ingegnere geometra scienziato astronomo ' +
    'archeologo geologo biologo inventore giornalista fotografo regista attore scrittore poeta pittore scultore musicista cantante ballerino comico mago ' +
    'giocoliere acrobata domatore clown pagliaccio detective spia agente ladro rapinatore falsario ostaggio testimone complice prigioniero carceriere boia ' +
    'minatore pescatore cacciatore boscaiolo giardiniere allevatore apicoltore autista camionista tassista macchinista astronauta sommozzatore alpinista ' +
    'esploratore interprete traduttore allenatore arbitro atleta campione tifoso moneta banconota euro dollaro sterlina lira spicciolo assegno banca ' +
    'bancomat bonifico prestito mutuo debito credito interesse azione investimento tassa imposta evasione risparmio salvadanaio tesoro forziere lingotto ' +
    'oro argento bronzo rame acciaio piombo alluminio titanio platino uranio diamante rubino smeraldo zaffiro topazio ametista perla corallo ambra ' +
    'cristallo gemma marmo granito gioiello ricchezza povertà lusso eredità testamento asta sconto offerta prezzo commercio pubblicità slogan marchio ' +
    'etichetta pacco scatolone imballaggio cartone busta francobollo raccomandata telegramma cassetta calcio pallone rete rigore fuorigioco corner ' +
    'punizione cartellino ammonizione espulsione centravanti difensore mediano derby scudetto campionato coppa trofeo medaglia podio primato record tennis ' +
    'racchetta pallina volée servizio pallavolo schiacciata canestro rimbalzo rugby mischia meta baseball mazza cricket golf buca hockey disco nuoto tuffo ' +
    'trampolino piscina corsia cuffia boccaglio maschera surf windsurf sci snowboard slalom slittino bob pattinaggio curling scherma fioretto sciabola ' +
    'spada boxe pugile ring gong lotta wrestling judo karate sumo tatami atletica maratona staffetta ostacolo salto giavellotto peso triathlon ciclismo ' +
    'tappa velodromo equitazione ippodromo fantino ginnastica trave cavallina capriola verticale arrampicata moschettone imbragatura piccozza rampone ' +
    'palestra bilanciere cyclette yoga pilates stretching flessione addominale allenamento spogliatoio panchina tribuna striscione fischietto cronometro ' +
    'bandierina traguardo partenza sprint gara torneo finale semifinale pareggio vittoria sconfitta rivincita avversario biliardo stecca bowling birillo ' +
    'bocce freccetta bersaglio tiro freccia faretra gioco giocattolo bambola orsacchiotto pupazzo trenino soldatino trottola yoyo biglia altalena scivolo ' +
    'giostra nascondino girotondo indovinello enigma rebus cruciverba puzzle labirinto pedina scacchiera scacco pedone alfiere regina re domino tombola ' +
    'carta mazzo asso fante jolly briscola poker ramino solitario roulette casinò fiche scommessa lotteria jackpot videogioco joystick livello mostro vita ' +
    'tris bluff azzardo musica nota pentagramma ritmo melodia armonia accordo canzone ritornello strofa coro orchestra banda bacchetta concerto palco ' +
    'applauso fischio microfono altoparlante cassa pianoforte organo tastiera chitarra basso violino violoncello contrabbasso arpa mandolino banjo flauto ' +
    'clarinetto sassofono tromba trombone tuba fisarmonica armonica ocarina cornamusa zampogna tamburo grancassa maracas nacchere tamburello xilofono ' +
    'campanaccio opera soprano tenore baritono sinfonia sonata serenata ninnananna inno valzer tango rumba flamenco tarantella samba balletto danza ' +
    'discoteca rock jazz blues rap metal pop reggae punk vinile giradischi radio playlist karaoke festival pittura dipinto affresco ritratto autoritratto ' +
    'caricatura disegno schizzo bozzetto fumetto vignetta tela cavalletto tavolozza acquerello tempera carboncino pastello mosaico scultura ceramica ' +
    'porcellana terracotta galleria mostra capolavoro falso film scena copione comparsa controfigura protagonista cast trailer sequel oscar schermo ' +
    'proiettore pellicola telecamera ciak doppiaggio sottotitolo montaggio documentario commedia tragedia dramma thriller horror western fantascienza ' +
    'romanzo giallo favola fiaba leggenda mito racconto trama biografia prologo epilogo autore editore stampa giornale rivista quotidiano articolo titolo ' +
    'notizia intervista televisione telecomando telegiornale telenovela quiz reality sipario quinta scenografia marionetta burattino mimo rosso blu verde ' +
    'arancione nero bianco grigio marrone azzurro celeste turchese indaco fucsia lilla porpora beige dorato argentato computer portatile mouse monitor ' +
    'cursore icona file desktop programma software hardware processore memoria chip circuito cavo server internet sito link browser password hacker ' +
    'firewall backup cestino pixel scanner webcam robot androide algoritmo codice bug wifi bluetooth telefono cellulare smartphone tablet suoneria ' +
    'segreteria chiamata messaggio chat emoji faccina selfie profilo follower influencer hashtag notifica applicazione spam posta tasto pulsante levetta ' +
    'schermata laser microchip sensore pannello generatore centrale reattore elettricità calamita magnete bobina molla ingranaggio meccanismo orologio ' +
    'sveglia pendolo clessidra meridiana lancetta calendario agenda cronologia microscopio telescopio cannocchiale binocolo provetta ampolla becher ' +
    'laboratorio esperimento atomo molecola elettrone protone neutrone cellula gene dna clone evoluzione dinosauro fossile mammut estinzione gravità ' +
    'energia attrito pressione densità ossigeno idrogeno elio azoto carbonio gas acido radiazione esplosione dinamite bomba miccia esercito soldato ' +
    'generale colonnello sergente recluta caserma trincea barricata carro cannone mortaio fucile pistola mitra granata proiettile cartuccia mirino fodero ' +
    'pugnale lancia scudo armatura elmo catapulta ariete balestra guerra battaglia assedio invasione tregua pace alleato nemico spionaggio missione ' +
    'bandiera parata divisa uniforme mimetica grado disertore eroe veterano mina missile bunker regno impero imperatore principe principessa duca conte ' +
    'barone marchese cavaliere scudiero giullare trono scettro corte ancella castellano vassallo feudo menestrello alchimista crociata duello gladiatore ' +
    'centurione legione console senatore faraone mummia sarcofago geroglifico vichingo samurai ninja geisha cowboy sceriffo saloon lazo colonia rivoluzione ' +
    'ghigliottina presidente ministro sindaco parlamento senato elezione urna scheda candidato partito comizio legge costituzione repubblica monarchia ' +
    'democrazia dittatore ambasciatore ambasciata tribunale processo sentenza condanna ergastolo prigione cella sbarra alibi indizio impronta prova delitto ' +
    'omicidio furto rapina rapimento riscatto ricatto truffa corruzione mafia denuncia giuria strega stregone fata folletto gnomo elfo orco gigante nano ' +
    'drago unicorno pegaso fenice grifone centauro minotauro ciclope titano kraken vampiro zombie fantasma spettro licantropo demone diavolo angelo alieno ' +
    'ufo pozione incantesimo maledizione profezia oracolo genio amuleto talismano tarocchi oroscopo gemelli cancro vergine sagittario capricorno paradiso ' +
    'inferno purgatorio limbo miracolo reliquia santo papa vescovo prete suora monaco frate chierichetto rabbino profeta messia apostolo eremita battesimo ' +
    'comunione cresima matrimonio funerale cimitero tomba lapide bara messa preghiera rosario incenso croce bibbia vangelo diluvio arca babele presepe ' +
    'natale pasqua epifania befana capodanno carnevale halloween ferragosto compleanno anniversario festa brindisi coriandolo stellina petardo fuochi ' +
    'palloncino regalo fiocco sorpresa invito invitato animatore candelina madre padre figlio fratello sorella nonna zio cugino nipote suocera genero nuora ' +
    'cognato marito moglie fidanzato sposa damigella vedova orfano neonato bambino ragazzo adolescente adulto anziano famiglia parente antenato bisnonno ' +
    'padrino amico amante vicino ospite sconosciuto cittadino straniero folla coppia ciuccio pannolino biberon passeggino carrozzina girello bavaglino tata ' +
    'amore odio gioia tristezza rabbia paura coraggio invidia gelosia vergogna orgoglio noia ansia stress panico terrore stupore meraviglia nostalgia ' +
    'malinconia speranza delusione rimorso rimpianto tenerezza passione desiderio curiosità sogno incubo sonno insonnia sonnambulo ricordo amnesia pensiero ' +
    'idea opinione dubbio certezza verità bugia segreto promessa scherzo barzelletta risata sorriso pianto urlo grido sussurro voce bacio abbraccio carezza ' +
    'schiaffo spinta sgambetto inchino occhiolino smorfia linguaccia stretta gesto saluto addio incontro appuntamento litigio discussione pettegolezzo ' +
    'complimento insulto scusa perdono vendetta tradimento fiducia lealtà onestà astuzia pigrizia fretta pazienza ritardo anticipo puntualità fortuna ' +
    'sfortuna destino coincidenza caso rischio pericolo trappola agguato inseguimento fuga nascondiglio passaggio scorciatoia deviazione bivio successo ' +
    'fallimento errore soluzione problema segnale allarme emergenza soccorso salvataggio incidente scontro crollo caduta scivolata equilibrio vertigine ' +
    'passo corsa passeggiata riposo pausa inizio fine mezzo centro bordo cima fondo lato fila gruppo elenco classifica ordine disordine caos mistero magia ' +
    'illusione miraggio inganno identità nome cognome soprannome età infanzia gioventù vecchiaia nascita morte anima spirito corpo mente istinto talento ' +
    'saggio timido avaro goloso pigro secolo decennio anno mese settimana ora minuto secondo istante attimo passato presente futuro eternità lunedì martedì ' +
    'mercoledì giovedì venerdì sabato domenica gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre weekend ' +
    'solstizio altezza larghezza lunghezza profondità distanza velocità misura chilo grammo tonnellata litro centimetro chilometro miglio watt volt decibel ' +
    'nord sud ovest destra sinistra sacchetto cesto paniere barile botte damigiana tanica bidone baule cofanetto barattolo vasetto tubetto flacone boccetta ' +
    'spray accendino fiammifero sigaretta sigaro pipa posacenere tabacco candelabro lanterna torcia falò legna carbone bombola fornace stufa caminetto ' +
    'ventilatore zanzariera insetticida telo setaccio filtro coltellino machete boomerang fionda amo canna esca mulinello arpione gabbia voliera lettiera ' +
    'briglia sperone staffa giornata nottata mareggiata schiarita foschia acquazzone acquerugiola rovescio bufera tormenta slavina disgelo afa canicola ' +
    'insolazione abbronzatura scottatura acrobazia aforisma alambicco albume allodola altimetro amarena ammiraglio anagramma anfibio anfora aneddoto ' +
    'anestetico animazione annaffiatoio annuncio antidoto antifurto antiquario apnea appello aquilotto arazzo arbusto aringa aroma arrivo arsenale arsenico ' +
    'artigiano ascella asfalto aspirina assistente assolo astice astrologia astronomia atollo autogol autografo autogrill autopsia autostop avventura ' +
    'avviso baccalà bacheca bagliore baionetta ballata balsa bancone bandito banchisa baracca baratro baratto barboncino barracuda barriera basilica ' +
    'bastoncino battello battistero batuffolo bavaglio bazar beffa belva bettola biancheria bigiotteria bilancio biografo biscia bisticcio bivacco blocco ' +
    'boato bocconcino bolide bollitore bonsai borchia borgata borotalco bosso botanica botola bottega bottino bozzolo bracconiere brandina bricco brigante ' +
    'brillantina brontolone bruscolo bucaneve budello buffone bulbo bullo buonanotte burla burrasca busto cabaret caccia caffettiera calamaio calamità ' +
    'calanco caldaia caldarrosta calligrafia callo calvizie calzascarpe cambusa camerata camice camoscio campanella campionario camposanto canapa ' +
    'cancelleria candeggina canfora cannella cannibale canto canzoniere capanna capanno capogiro capolinea caporale capostazione cappella capsula caramello ' +
    'carburante carcere cardo carestia caricatore carosello carovana carriera carrozzeria cartapesta cartoleria cartomante cascina caschetto castagnola ' +
    'catacomba catalogo catasta catino catrame cava cavalcata cavalcavia cavità caviale ceffone cenone censura centrotavola ceppo cera cerbottana cerimonia ' +
    'cervicale cesoia cespuglio cetra chiacchiera chiarore chiasso chiatta chicco chimera chioma chiosco chiromante chiusa cialda cianuro ciarlatano ' +
    'cigolio cinepresa cinghia cinguettio ciocca cisterna citazione clava cliente coccarda coccio cocciuto codino colpo coltivazione comando commissario ' +
    'complotto compressa conchiglia concorso condimento conduttore confetto congelamento congiura coniglietto conquista consegna conserva consiglio ' +
    'consolato contagocce contatore contenitore controllore convegno convoglio copertura copia coppola coprifuoco corazza cordone coreografia cornicione ' +
    'corsetto corteo cosmo cotenna creatura credenza crepa crepaccio criminale crinale crisalide crittografia crocevia crocchetta cruscotto cubetto ' +
    'cuccetta cucciolata culturista cunicolo cupola curva custode custodia damasco danno dardo debutto decorazione dedica defilé delfinario delirio ' +
    'demolizione denaro dentino deposito detenuto detonatore diagnosi dialetto dialogo diapositiva diaframma digestione diluente dimora dinastia diocesi ' +
    'diplomatico direzione dirupo disastro discesa discorso dispensa dispetto distintivo ditta diva divieto divisorio divorzio dogma domanda domestica ' +
    'domicilio dominio donatore dono doppiatore dormiglione dormitorio dorso dosso dote dottorato durata ebanista ebano eccezione economia edificio ' +
    'edredone effetto eleganza elemosina elisir emblema emicrania emigrante emissario emozione enoteca enzima epidermide epitaffio epoca equipaggio ' +
    'equivoco erbario erbivoro eremo ernia erosione eruzione esattore esilio esodo esorcista espositore espresso essenza eucalipto evento evidenza ' +
    'fabbricato faccenda faccia facciata facocero fagotto falegnameria falla fanatico fanfara fantasia faraona farabutto fardello faringe farinata ' +
    'farmacista farsa fascia fascino fascicolo fastidio fatica fattorino faville favore fazione federa felicità fenomeno feretro fermaglio fermata ' +
    'ferraglia ferramenta ferrovia fessura festone feticcio fiaccola fiala fiasco fibbia fibra ficcanaso fidanzamento fienagione fiera figlioccio figurina ' +
    'filastrocca filetto filigrana fioriera fiuto flash flotta fobia focolare fodera folgorazione follia fonderia fontanella foraggio forgia formaggiera ' +
    'formazione fortino foruncolo forza fosforo fossa fossetta foto fotofinish fotogramma fotografia frangetta frammento frangiflutti franchigia frastuono ' +
    'frattaglia freddo freddura frenata frenesia frigobar frittella frittura frontone frottola frumento fruscio frutta fucilata fuliggine fumaiolo ' +
    'fumetteria fumogeno funambolo fungaiolo funghetto funzionario furbo furfante furgoncino furia fusibile fusto gabinetto gaffe galantuomo galateo ' +
    'galeotto galera galleggiante galletto galoppo garanzia garbuglio gargarismo gargoyle garitta gassosa gavetta gazebo gelateria gelatina gelso ' +
    'generazione genitore gerarchia gergo gestore ghianda ghigno ghiottone ghirlanda ghiro giacimento giarrettiera ginepro ginestra gingillo ginocchiera ' +
    'giocata giornalino giramondo giravolta girino giro giubbotto giudizio giuramento giustizia glassa globulo gloria gocciolina goliardia gomitata ' +
    'gondoliere gonfiore gorgo gradinata graffio graffito grammofono granaio grandezza grandinata granello grappolo grata grembo gregario grida grimaldello ' +
    'grinta groppa groviglio gruccia grugnito grumo gruzzolo guado guaio guaritore guardaroba guardia guasto guerriero guizzo gusto identikit idillio idolo ' +
    'idrovolante igloo ignoto imbarcazione imbarco imbottitura imitatore immagine immersione immigrato immondizia impacco impiastro impianto importo ' +
    'impostore imprenditore impresa impulso incantatore inchiesta inchiostro inciampo incisione incisivo incognita incrociatore incubatrice indagine ' +
    'indirizzo indovino industria infarto infermeria infuso ingaggio ingorgo ingrediente iniezione innesto innocente inondazione inquilino inquinamento ' +
    'insegna insegnante insetto insidia insulina intarsio intelletto interfono intermezzo intervallo intonaco intreccio introduzione intruglio intruso ' +
    'intuito invenzione inventario invisibile involtino iride ironia ispettore ispirazione istrice istruzione itinerario lacca lacuna ladruncolo lagna ' +
    'lamento laminato lampione lanciafiamme lancio lapsus lardo larva lastra latitudine latta lattante lavanderia lavavetri lavoro lega legame leggio ' +
    'lentiggine lenza letame letargo lettino lettore levatrice libertà librone licenza lignite limatura limite limousine lingerie linguaggio liquido lista ' +
    'listino litania litorale livrea locanda locandina loggia logica logo longitudine lontananza lotto lupetto lusinga lustrascarpe lutto maestro ' +
    'maggiordomo magma maialino malanno malattia malessere malloppo malta maltempo mammifero mancino mandato mandibola mandria manetta mangiafuoco mangime ' +
    'manico manicure manifesto manovra manto manuale manutenzione maratoneta marca margine marina marmotta marsupiale martire marzapane mascalzone mascotte ' +
    'massaggio massaia masso matassa materia maternità matrigna matrioska mattanza mattatoio mausoleo mazzetta mazzolino medicina medico meditazione ' +
    'melodramma membrana mendicante mercante mercenario merletto mescolanza messaggero messinscena mestiere meteorite meteorologo metodo mezzaluna miagolio ' +
    'midollo milionario militare millefoglie miniatura miniera miope miscela miseria misfatto missiva misurino mobile moccio modello molestia mondo monello ' +
    'monetina monocolo monologo monopolio montagnola montatura morale morso moschettiere mostarda motivo movimento mozzicone mucchio mugnaio mulattiera ' +
    'municipio muta mutazione naftalina narcotico narratore natura naufrago nausea navata navetta nebulosa necropoli neon nicchia nicotina ninfa nobiltà ' +
    'nocca nodo nomade nomignolo nottambulo novità nozze nube nucleo nuotata nutrice obbligo obiettivo occasione occhiata occhiello oculare offesa oggetto ' +
    'olfatto olimpiade oltraggio omaggio ombrellino omertà onomastico onore opale opuscolo ordigno orfanotrofio organetto organismo origami origine ' +
    'orizzonte orma ormeggio ormone ornamento orsetto oscurità ospizio ossessione ostia ottico ovile ovatta ozono pacchetto padiglione padrone paesaggio ' +
    'paga pagaia pagliaio paglia pagliuzza palafitta palanca paletto palio palla pallottola palo palombaro panetto panno pannocchia panorama pantano ' +
    'pantomima papero papiro pappa parabola paracarro paradosso parafulmine paralume parametro parapendio parassita paravento parco parentela parlantina ' +
    'parrocchia parrucca parte particella partigiano partitura pascolo passaparola passatempo passeggero passerotto pasticca pasticcino pasticcio pastiglia ' +
    'pasto pastorella patto pattuglia pattume pazzia pecca peccato pedalò pedana pedata pedicure peluche penalità pendente pendio penitenza pennino ' +
    'pensilina pensionato pentimento pentolino percorso perdita perfezione pergamena pergola periscopio perizia perlina permesso perno personaggio pesce ' +
    'pescecane peste pestello petizione petrolio pettirosso pezza pezzo pianista piano pianta piazzale piazzola picca piccante picche piedistallo piega ' +
    'pietra pigmento pigna pignone pilastro pinacoteca pinzetta pioggerella piolo piombino piovra pirofila piroscafo pistolero pizzico pizzetto plancia ' +
    'plastica plastilina platea plico podere poetessa polena poligono polizia polizza poltiglia polverina pomello pomice pompa ponteggio popolo porcellino ' +
    'porcospino posa posata postazione posto potenza potere potatura pozza prateria precauzione precedenza preda predatore predica prefisso pregiudizio ' +
    'premio prescrizione presentatore presenza presidio pressa pretesto previsione principiante prisma privilegio probabilità procione produttore profitto ' +
    'profugo progetto prole promozione pronostico proposta propulsore prospettiva protesta protezione provino provocazione pubblico pudore pugnalata ' +
    'pulizia pullover pulpito pulsazione puntata puntura punteggio pupilla purga puzza puzzola quadrante quadretto quadriglia qualità quantità quartetto ' +
    'quarzo quattrino querela questionario questura quiete quintale quota raccolta raccordo radura raffica raffineria ragazzata raggiro ragione ragnetto ' +
    'ramanzina rampa rampino randagio rango rantolo rapace rapidità rapporto raschietto rasoiata rassegna rata razione reato reazione recensione recinzione ' +
    'recipiente recita referendum refettorio reddito referto refurtiva regata regia regime registratore registro regola relazione religione remata reparto ' +
    'replica reportage reputazione requisito residenza resistenza respiratore restauro reticolato retina retrobottega retromarcia rettile reumatismo ' +
    'ribalta ribelle ricamo ricattatore ricerca ricercato richiamo richiesta riciclaggio ricompensa ricovero riduzione rifiuto riflettore riforma ' +
    'rifornimento rifugio riga rimedio rima rimozione rimpiattino rimprovero rincorsa ringhiera ringhio rinfresco rinuncia riparo riparazione ripasso ' +
    'ripieno ripresa risaia riscossione riserva risonanza risorsa risposta rissa risultato risveglio ritaglio rito ritorno ritrovo rituale riva rivale ' +
    'rivolta rivoltella roccaforte rocchetto rodeo rogo romantico rompicapo ronda ronzio rosone rosticceria rotolo rottame roveto rubrica rudere ruggine ' +
    'ruggito rullino rumore ruspa ruta sabbiera sabotaggio saccheggio sacrificio saggezza saga sagoma sagra sagrestia sala salamoia salario saldatura ' +
    'saliera salina salita salmo salone salsiera sambuca sanguisuga santuario saponetta saracinesca sarcasmo satira sauna sbaglio sbarco sbornia sbronza ' +
    'scabbia scadenza scafandro scaglia scalata scaletta scalinata scalogna scalpo scambio scampagnata scampo scandalo scantinato scarabocchio scarafaggio ' +
    'scaramanzia scaramuccia scarica scarlattina scarpata scarpetta scarto scasso scatto scavo scettico scheggia schermaglia scherno schiamazzo ' +
    'schieramento schivata schizzinoso sciacallo sciagura sciarada sciatore sciatica scimitarra scippo scisma scivolone scocciatore scodinzolio scomparsa ' +
    'scompiglio scongiuro scoperta scopino scoppio scorbuto scorpacciata scorta scorza scossa scribacchino scritta scrivano scroscio scrupolo scuderia ' +
    'sculacciata scure secchia secchiello seduta seduzione segatura segnalibro segnaposto segnavento segugio selciato selezione selvaggina selvaggio ' +
    'semestre semicerchio seminario seminterrato semolino sentimento sentinella sepolcro sequestro serbatoio serenità serie serpentina serraglio serranda ' +
    'servitore servo sesamo setola sfida sfogliatella sfogo sfondo sforzo sfratto sgabuzzino sgarbo sgocciolio sgombro sgridata sguardo siero siesta ' +
    'sigillo significato silenziatore silicone simbolo simmetria simpatia simulatore siparietto sistema situazione slancio slogatura smacchiatore smania ' +
    'smentita smog sobbalzo socio sofà soffio soffione soffritto soggiorno soglia solaio solco soldo solfeggio solidarietà solista solitudine sollievo ' +
    'somaro sommergibile sommossa sonaglio sonda sondaggio sonnifero soppalco soprammobile sordina sorso sorteggio sorveglianza sosia sosta sostegno ' +
    'sostituto sottobosco sottofondo sottomano sottoveste sottovoce sovrano spaccata spaccatura spaghettata spalto sparo spartito spasimante spasso ' +
    'spazzacamino spazzaneve specchiera specialità specie spedizione spelonca spensierato spesa spettacolo spettatore spezia spianata spiedo spiffero spiga ' +
    'spigolo spilorcio spillo spioncino spiraglio spolverino sponda sponsor sportello sposalizio spranga sprazzo spremiagrumi spruzzo spuma spunta spuntone ' +
    'sputo squadriglia squillo squittio stabilimento staccionata stagista stalagmite stallone stambecco stampo standard stanza stanchezza stato statuto ' +
    'stazza steccato stecchino stemma stendardo sterco sterzo stilografica stima stimolo stipite stirpe stivaletto stormo storno stratagemma strappo strato ' +
    'stravaganza strepito striscia strizzata strofinaccio strumento strillo strillone stucco studioso stufato stuntman stuoia subacqueo subbuglio sudario ' +
    'sughero suggerimento suggeritore suino suite sultano suono superficie supplente supplì suricato sussulto svago svendita sviluppo svenimento svolta ' +
    'tabacchiera tabella tabellone taccagno taccuino tafano taglio tagliola tailleur talco tamarindo tamburino tamponamento tampone tanfo tapiro tappabuchi ' +
    'tappezzeria tarlo tarma tartina tassametro tatto tatuaggio tatuatore teca teglia tegame teiera telecronista telefonata temperamento tempia tempo ' +
    'tendina tenente tensione tentacolo tentazione teppista termine terno terrario terreno territorio terrina teschio tessera testardo testo tettoia ' +
    'tettuccio tifone tigella timballo timpano tinello tinozza tinta tintoria tiranno tirocinio tizzone toboga tocco toga toilette tomaia tombino tonaca ' +
    'tonfo tonnara tonsilla topolino torcicollo torero tormento tornante tornio torpore torso tortora tortura totano tour tovaglietta tracolla traccia ' +
    'tradizione traffico trafiletto tragitto tralcio traliccio trambusto trampolo tramezzo tranello tranquillità transenna trapezio trapezista trapunta ' +
    'trasferta trasfusione trasloco trasparenza trasporto trattato trattino trauma travaso traversa trebbia tremolio trenta tribù tricolore trillo ' +
    'trimestre trio trionfo triplo trippa tritacarne tritatutto troll trombettista troncone trottata truccatore truffatore trullo truppa tubero tucano ' +
    'tugurio tulle tuorlo turno tutore ubriaco uccello udito uditorio ukulele ulcera ululato umanità umidità umore unione unità uncino unguento uomo ' +
    'urgenza urto usanza uscita uscio ustione usuraio utopia uvetta vagabondo vagito valore valuta vampata vandalo vaniglia vantaggio vaporetto varco ' +
    'variante varicella vasaio vaselina vecchietta vedetta veduta vegetariano veglia velina velo vendita ventosa ventriloquo verbale verdura verifica ' +
    'verruca verso vertice vespaio vetrata vetreria viadotto viaggiatore viandante vibrazione vicenda videocamera videoteca vigilia vigna vignaiolo ' +
    'vincitore vincolo violinista viottolo virtù visione visita visiera vista viticcio vittima vivaio viziato vizio vocazione vogatore volantino volatile ' +
    'volo volontà volontario volpino volto vortice vuoto yeti zabaione zafferano zaffata zampa zampillo zampirone zampone zappatore zavorra zecchino zefiro ' +
    'zelo zenit zenzero zeppa zibellino zigomo zigzag zimbello zinco zizzania zodiaco zolfo zolletta zona zotico zucchetto zuccherino zuccheriera zuppiera ').trim().split(' ');
  root.ROTTE_PAROLE = P;
  if (typeof module !== 'undefined' && module.exports) module.exports = P;
})(typeof self !== 'undefined' ? self : this);
