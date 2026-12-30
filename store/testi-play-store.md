# Testi per la scheda del Play Store

Da copiare in Play Console → Crescita → Presenza sullo Store → Scheda principale dello Store.

## Nome dell'app (max 30 caratteri)

Ludoteca - Giochi con amici

## Descrizione breve (max 80 caratteri)

Sei giochi da tavolo da fare con gli amici, online o allo stesso tavolo.

## Descrizione completa (max 4000 caratteri)

La Ludoteca è una raccolta di giochi da tavolo da fare con gli amici, al tavolo o a distanza. Un solo profilo, una sola app, e altri giochi in arrivo.

IL TAVOLO DEI MAGHI · carte e previsioni, da 3 a 6 giocatori
A ogni mano ricevi una carta in più e dichiari quante prese farai: se indovini esattamente guadagni punti, se sbagli li perdi. 60 carte dipinte, i Maghi vincono sempre e i Giullari mai.

IL FEUDO · tessere e città, da 2 a 6 giocatori
Pesca una tessera, posala accanto alle altre e costruisci città, strade e monasteri. Piazza i tuoi seguaci al momento giusto. Quattro espansioni: il fiume, le locande e le cattedrali, i mercanti e i costruttori, il re e il brigante, più l'abbazia. A fine partita il conteggio finale arriva una categoria alla volta, con un po' di suspense.

SABBIE DELL'IMPERO · carte e agenti, da 2 a 4 giocatori
Manda i tuoi agenti nei palazzi e nel deserto, costruisci il tuo mazzo, conquista l'appoggio delle quattro fazioni, piazza le spie e combatti per i conflitti. Chiama i vermi delle sabbie e abbatti il Bastione. Otto leader con poteri diversi e i contratti della Compagnia. In sei si gioca a squadre, 3 contro 3: l'Imperatore e il Profeta guidano i loro alleati.

DUELLO DEI PRODIGI · carte e città, per 2 giocatori
Tre ere, una piramide di carte, due città rivali. Prendi una carta libera e costruisci, scarta per fare monete o innalza uno dei tuoi prodigi. Vinci con la scienza raccogliendo sei simboli diversi, con le armi portando l'esercito nella capitale avversaria, oppure con il prestigio della tua civiltà. Dodici prodigi dipinti e dieci gettoni dei progressi.

ROTTE SEGRETE · parole a squadre, fino a 16 telefoni
Due ciurme, venticinque isole e una carta segreta. Il timoniere dice una sola parola e un numero: la sua ciurma deve capire quali isole intende, senza svegliare il Kraken. Quasi 4800 parole italiane, che non tornano finché non sono finite. Si può usare un tablet come tabellone o un solo telefono per tutti.

CENTO LANTERNE · tutti insieme, da 2 a 24 persone
Ognuno ha una luce segreta da 1 a 100. Senza mai dire i numeri, solo con esempi sul tema, mettete tutte le lanterne in ordine dalla più fioca alla più forte. Quasi 190 temi, e chi non ha il telefono gioca su quello di un altro.

GIOCA CON GLI AMICI, OVUNQUE SIANO
• Crei una partita e ricevi un codice di 5 caratteri: gli amici lo scrivono e si siedono al tuo tavolo.
• Oppure cerchi giocatori online con un tocco.
• Funziona su telefono, tablet e computer, anche mescolati nella stessa partita.
• Niente account, niente registrazione. Se qualcuno perde la connessione, rientra al suo posto.

BOT IN TRE LIVELLI
• Gioca da solo contro i bot, o riempi i posti liberi: facile, normale o difficile.

CHAT VOCALE PENSATA PER IL TAVOLO
• Parla con chi gioca da lontano; se siete nella stessa stanza basta un solo telefono in voce, senza eco.

UN SOLO PROFILO
• Scegli un personaggio tra quelli di tutti i giochi o carica una tua foto.
• Statistiche separate per ogni gioco e per tipo di partita (solo persone, persone e bot, solo bot).
• Sposta i progressi su un altro dispositivo con un codice di 6 cifre.

Cinque lingue: italiano, inglese, spagnolo, francese e tedesco (le parole e i temi dei due giochi di gruppo sono in italiano). Regolamenti completi con ricerca, consultabili anche durante la partita.

Nessuna pubblicità, nessun acquisto nell'app. Il profilo e le statistiche restano sul tuo dispositivo.

Progetto amatoriale: nomi, carte e illustrazioni sono originali e non affiliati agli editori dei giochi a cui si ispirano.

## Categoria e dettagli

- Tipo: Gioco
- Categoria: Da tavolo
- Tag suggeriti: Giochi da tavolo, Carte, Multigiocatore, Strategia, Offline/Contro il computer
- Email di contatto: obbligatoria (quella del tuo account sviluppatore va bene)
- Norme sulla privacy: https://gruppochatgpt707-spec.github.io/tavolo-dei-maghi/privacy.html

## Immagini (cartella store/)

- Icona 512×512: `web/icons/icon-512.png`
- Grafica in evidenza 1024×500: `store/grafica-in-evidenza-1024x500.png`
- Screenshot del telefono (almeno 2): `store/telefono-home.png`, `telefono-partita.png`, `telefono-previsione.png`, `telefono-profilo.png` (si possono aggiungere schermate del Feudo e di Sabbie dell'Impero)
- Il nome dell'app sullo Store può cambiare senza problemi: l'app resta la stessa (stesso identificativo), e chi l'ha già installata riceve l'aggiornamento.

## Sicurezza dei dati: risposte consigliate

L'app non ha server propri e non usa statistiche di utilizzo, pubblicità o account. Durante una partita i dati passano direttamente fra i dispositivi dei giocatori (collegamento WebRTC cifrato). Un server pubblico gratuito (PeerJS) serve solo a far incontrare i dispositivi.

La scelta più prudente è dichiarare i dati che passano agli altri giocatori:

| Tipo di dato | Raccolto | Condiviso | Facoltativo | Perché |
|---|---|---|---|---|
| Info personali → Nome (soprannome del giocatore) | Sì | No | Sì | Funzionalità dell'app |
| Foto e video → Foto (foto profilo) | Sì | No | Sì | Funzionalità dell'app |
| Audio → Registrazioni vocali o audio (chat vocale) | Sì | No | Sì | Funzionalità dell'app |

Per tutti e tre:
- dati cifrati durante il trasferimento: **Sì**;
- trattamento temporaneo: **Sì** per l'audio, che non viene registrato;
- l'utente può chiedere l'eliminazione: i dati non restano su nessun server, le statistiche si azzerano dal Profilo e disinstallando l'app si cancella tutto.

Le regole di Google prevedono eccezioni in cui alcuni dati non vanno dichiarati. Prima di inviare, rileggi le domande del modulo.

## Altri moduli di Play Console

- **Classificazione dei contenuti** (questionario IARC). Categoria "Gioco". Niente violenza, niente gioco d'azzardo con soldi veri. Alla domanda sull'interazione tra utenti rispondi **Sì**, perché c'è la chat vocale e scritta, ma solo con chi ha il codice.
- **Pubblico di destinazione.** Scegli 13+ o 16+, non "bambini": un'app per bambini deve seguire regole molto più severe.
- **Annunci:** No.
- **Accesso all'app:** tutte le funzioni sono disponibili senza credenziali.
- **App governativa, finanziaria o sanitaria:** No.
