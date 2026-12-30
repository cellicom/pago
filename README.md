<p align="center"><img src="img/icone/icona.svg" alt="Icona di P.A.G.O." width="160"></p>

<h1 align="center">P.A.G.O.</h1>

<p align="center"><b>Progetta Avventure per Green Oaks</b></p>

App web da telefono per il Narratore di **Green Oaks**, il gioco di ruolo di Roberto de Luca: genera avventure, aiuta a preparare la Sessione e a gestirla al tavolo. È la compagna di [C.A.G.O.](https://github.com/cellicom/cago), l'app dei giocatori. Serve il manuale: l'app non lo sostituisce.

**Provala:** https://cellicom.github.io/pago/

## Cosa fa

In basso ci sono quattro pagine: **Avventure**, **Prepara**, **Tavolo** e **Impostazioni**. Il "?" in alto apre le **Regole**.

### Avventure

- **Genera un'avventura** in un tocco: titolo, tre temi, antagonisti, piano, luogo, scena d'apertura, due Pettegolezzi e due personaggi del Narratore.
- **Nuova, vuota** per partire da zero.
- **Importa** un'avventura esportata da P.A.G.O.
- **Importa avventura demo:** carica «Le Avventure degli Anziani Impiccioni» (`demo/anziani-impiccioni.pago.json`). Ogni tocco ne aggiunge una copia.
- Più avventure salvate, ognuna da aprire, esportare o eliminare.

### Prepara

| Sezione | Contenuto |
| --- | --- |
| Linee e Veli | Argomenti esclusi e argomenti senza dettagli |
| Premessa e obiettivo | Premessa, obiettivo degli Anziani, difficoltà |
| Scene, Stanze, Oggetti | Moduli, descritti sotto |
| 1. La storia | Tre temi estratti dalle carte, antagonisti, piano |
| 2. Gli Anziani e i Pettegolezzi | Circolo ricreativo; per ogni Anziano nome, Ex, pensione, hobby, descrizione e Pettegolezzi. Descrittori dalle carte; si importano le schede di C.A.G.O. |
| 3. Altri Pettegolezzi | Voci di altri residenti, scritte o a caso |
| 4. Testare i Pettegolezzi | Briscola e test segreto: vero o falso, visibile solo al Narratore |
| 5. Introduzione | Luogo di ritrovo e scena d'apertura |
| 6. La trama | Piste, indizi e scene |
| Personaggi del Narratore | Nome, chi è e cosa vuole; a mano o a caso |

Antagonisti, piano, luogo e apertura hanno un dado che propone uno spunto casuale.

### Moduli

Ogni avventura parte con **Scene**, **Stanze** e **Oggetti**. Si possono rinominare, togliere, e se ne possono aggiungere altri.

Ogni voce è a fisarmonica e ha nome, descrizione, note e una spunta. Il titolo del modulo conta le voci spuntate.

| Modulo | Stato | In più |
| --- | --- | --- |
| Scene | Da giocare / Giocata | |
| Stanze | Da visitare / Visitata | Cosa fare qui |
| Oggetti | Da trovare / Trovato | |
| Modulo aggiunto | Da fare / Fatta | |

### Tavolo

- **Briscola:** scelta a mano o girando una carta.
- **Spunti al volo:** Anziano, Descrittori, Evento, Sproloquio, Diceria, Dimenticanza e Carta. **Pulisci** nasconde l'ultimo risultato.
- **Moduli:** spunte e note durante la partita.
- **Appunti di Sessione** e **Ripasso dell'avventura**.
- **7. Rivali** e **8. Epilogo**, gli ultimi due passi del C.A.N.T.I.E.R.E.: nemesi di ogni Anziano, Necrologio, Parole Sagge, epilogo.

### Regole

Promemoria per il Narratore: narrare le Prove, esiti delle carte, turni e combattimento, Vantaggio e Svantaggio, Aiuto e Anziano contro Anziano, Pennichella, Scenata, Sproloquio, Dimenticanza.

### Impostazioni

Schermo sempre acceso, tipo di carte (Custom, Vintage, Dal Negro), download delle immagini, Regole, About, Licenze, installazione e cancellazione di tutti i dati.

## Offline e dati

P.A.G.O. è una PWA: si installa sul telefono e, dopo la prima apertura, funziona anche senza rete. Le immagini delle carte vanno scaricate dalle Impostazioni.

Avventure e preferenze restano nel browser del dispositivo, senza account né server. Per conservarle o spostarle, esporta l'avventura (file JSON).

## Avvio

HTML, CSS e moduli JavaScript, senza dipendenze né build.

```sh
npm start   # http://localhost:8001 (serve Python 3)
npm test    # serve Node.js
```

Per pubblicarla basta un hosting statico con HTTPS: `index.html`, `manifest.webmanifest`, `sw.js`, `css`, `js`, `data`, `demo`, `img`. I PDF non vanno pubblicati.

La versione mostrata in About sta in `js/versione.js` e la aggiorna un hook di git, da attivare con `git config core.hooksPath .githooks`.

## Struttura

| Percorso | Contenuto |
| --- | --- |
| `js/logica.js` | Regole e dati dell'avventura, funzioni pure |
| `js/app.js` | Pagine e navigazione |
| `js/archivio.js` | Salvataggio nel browser |
| `js/impostazioni.js`, `js/tema.js`, `js/immagini.js` | Impostazioni, tipo di carte, download |
| `data/tabelle.json` | Tabelle delle pagine 20-27 del manuale |
| `data/spunti.json` | Spunti originali: antagonisti, piani, luoghi, ganci, rivali, dimenticanze |
| `data/personaggi.json`, `data/pettegolezzi.json`, `data/eventi.json` | Residenti, dicerie ed eventi, come in C.A.G.O. |
| `demo/` | Avventura demo |
| `test/` | Test automatici |

## Crediti

Green Oaks è di Roberto de Luca, pubblicato da Fumble srls. Contenuti con licenza CC BY-NC-SA 3.0 IT. Le carte vengono da C.A.G.O.: Custom e Vintage sono generate con Gemini, Dal Negro riproduce il mazzo di Dal Negro, che ne detiene i diritti. L'icona è originale. Il codice ha licenza [PolyForm Noncommercial 1.0.0](LICENSE.md).

Created with ♥ by [cellicom](https://linktr.ee/cellicom).
