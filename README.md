# Ludoteca

Una raccolta di giochi da tavolo da fare con gli amici, dal browser o con l'app: si gioca online con un codice, contro i bot o insieme, con chat vocale e un unico profilo per tutti i giochi.

- **Il Tavolo dei Maghi**: carte e previsioni, da 3 a 6 giocatori, 60 carte dipinte.
- **Il Feudo**: tessere, città e seguaci, da 2 a 6 giocatori, con quattro espansioni.
- **Sabbie dell'Impero**: carte, agenti e vermi delle sabbie, da 2 a 4 giocatori, con i contratti della Compagnia, oppure in 6 a squadre (3 contro 3).
- **Duello dei Prodigi**: carte, città e prodigi per 2 giocatori, con tre ere, scienza, conflitto e dodici prodigi dipinti.
- **Rotte Segrete**: parole e indizi a squadre, fino a 16 dispositivi (anche un telefono solo per tutti), con un archivio di quasi 4800 parole italiane che non si ripetono finché non sono finite.
- **Cento Lanterne**: gioco cooperativo di indizi, da 2 a 24 persone anche con telefoni condivisi, con quasi 190 temi originali.

- **Gioca dal browser**: https://gruppochatgpt707-spec.github.io/tavolo-dei-maghi/
- **Scarica l'app** (Android, Mac, Windows, iPhone): pagina [Releases](../../releases/latest)

## Come è fatto

| Cartella | Contenuto |
| --- | --- |
| `web/` | I giochi: pagine, stile, codice, illustrazioni, ritratti del profilo, icone |
| `art/` | Il pittore che genera carte, ritratti e icona (`node art/render.js all`, `portraits`, `logo`) |
| `native/android/`, `native/ios/` | Impacchettamento per telefono con Capacitor |
| `native/desktop/` | App per Mac e Windows con Electron |
| `web/js/party-*.js` | La parte comune ai giochi di gruppo: sala, codice, chat, voce, telefoni condivisi, memoria delle parole già viste |
| `tests/` | Test delle regole e partite simulate a più dispositivi |
| `tools/build.py` | Prepara l'elenco dei file per il gioco senza rete |

Ogni modifica caricata su `main` ricompila sito e app in **Actions**: il sito viene pubblicato su GitHub Pages e le app compaiono nella pagina Releases.

Progetto amatoriale, non affiliato agli editori dei giochi da tavolo a cui si ispira. Nomi, carte e illustrazioni sono originali, generati dal codice in `art/` e `web/js`.
