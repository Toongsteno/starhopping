# StarHopping

App per pianificare le osservazioni astronomiche: oggetti visibili, percorsi di star hopping, avvisi live. Tutto offline, calcoli locali.

## Uso come app web / Android (PWA)
Copia la cartella `PWA` su un hosting HTTPS (anche GitHub Pages), aprila con Chrome su Android → menu → «Installa app».
`StarHopping.html` da solo funziona subito aprendolo in un browser (senza installazione).

## APK Android (WebView nativa)
- **Android Studio**: apri la cartella `android/`, attendi la sincronizzazione Gradle, poi Build → Build APK(s).
- **GitHub**: carica il progetto in un repository, scheda Actions → «Build APK» → scarica `app-debug.apk`.
Dopo aver modificato `src/`, rigenera con `node build.js` e copia `dist/index.html` in `android/app/src/main/assets/index.html`.
L'app nativa salva gli export in Download/StarHopping, usa GPS e notifiche.

## Formati file (JSON)
- `starhopping-catalog`: oggetti (catalogo completo, solo personali, aggiornamenti).
- `starhopping-instruments` (scope `personal` | `assoc`): strumenti, file separati dagli oggetti.
- `starhopping-locations`, `starhopping-backup`.

## Novità (versione 2)

- **Icone SVG** al posto dei simboli speciali (alcuni telefoni non li mostrano).
- **Sciami meteorici** (radiante, periodo, massimo, ZHR, notti migliori): elenco in *Stagioni*, avviso circa 14 giorni prima; non compaiono nei percorsi di star-hopping.
- **Filtri** sotto Cerca (tipo, costellazione, luminosità, altezza, dimensione, distanza dalla Luna, osservabilità…).
- **Sezioni richiudibili** in tutte le schede, chiuse all'avvio; l'app ricorda quelle lasciate aperte.
- **Comete e asteroidi**: *Altro > Comete e asteroidi > Aggiorna dati* (scarica da JPL SBDB). Promemoria: comete ogni 2 settimane, asteroidi ogni mese.
  - Android: lo scarico è nativo (permesso Internet, solo `ssd-api.jpl.nasa.gov`).
  - Browser: può essere bloccato da CORS; in tal caso usa il PC: `python3 tools/aggiorna_dati.py` crea `starhopping-corpi-minori.json`, da copiare sul telefono e importare con *Importa file dal PC*.
- **Mappa** con stelle più piccole, meno etichette e vista a schermo intero con zoom (pizzico/rotella) e trascinamento.
- **Località** ordinabili con le frecce.
- **Attrezzatura**: binocoli con *Ingrandimento* e *Apertura*; telescopi con rapporto focale f/ calcolato; **più associazioni** di astrofili, ciascuna con tasto *Salva*; i moduli si chiudono solo con Salva/Chiudi/X.

## Aggiornamento automatico di comete e asteroidi (nessun file da spostare)

Una pubblicazione su GitHub aggiorna ogni giorno un file dati e l'app lo legge da sola (PC, telefono, PWA e Android, ciascuno in modo indipendente).

Configurazione, una volta sola:
1. Crea un repository GitHub (es. `starhopping`) e carica tutto il contenuto di questa cartella.
2. Repository > **Settings > Pages**: Source = *Deploy from a branch*, Branch = `main`, cartella `/docs`. L'app sarà su `https://TUO-UTENTE.github.io/starhopping/`.
3. Repository > **Actions > Aggiorna comete e asteroidi > Run workflow** (poi gira da solo ogni giorno): crea `docs/dati/corpi-minori.json`.
4. Per l'APK e per l'app aperta da file: scrivi in `config.json` l'indirizzo `{ "dataUrl": "https://TUO-UTENTE.github.io/starhopping/dati/corpi-minori.json" }`, esegui `node build.js` e ricarica il repository.
   Chi apre l'app dall'indirizzo GitHub Pages non deve configurare nulla.

Se il file dati è presente in `docs/dati/` al momento della build, viene incorporato nell'app come dati iniziali (comete disponibili anche offline al primo avvio).

## Sistema orario
In *Altro > Impostazioni*: ora locale (CET/CEST), TMEC fisso (UTC+1) oppure UTC. La sigla compare accanto all'ora.
