# P.A.G.O.

<p align="center"><img src="img/icone/icona-192.png" alt="Logo di P.A.G.O." width="160"></p>

**Progetta Avventure per Green Oaks.** App web da telefono per il Narratore di **Green Oaks**, il gioco di ruolo in cui si interpretano gli anziani di una casa di riposo: genera avventure, aiuta a preparare la Sessione e a gestirla al tavolo. È la compagna di [C.A.G.O.](https://github.com/cellicom/cago), l'app dei giocatori. Serve il manuale: l'app non lo sostituisce.

**Provala:** <https://cellicom.github.io/pago/>

## Cosa fa

- **Avventure:** generazione completa in un tocco, avventura vuota o demo («Le Avventure degli Anziani Impiccioni»). Più avventure salvate, da esportare, importare o eliminare.
- **Prepara:** i passi 1-6 del C.A.N.T.I.E.R.E.: temi estratti dalle carte, antagonisti e piano, Anziani e Pettegolezzi, test segreto vero o falso, introduzione e trama. In più Linee e Veli, premessa, obiettivo, difficoltà e personaggi del Narratore. Le schede esportate da C.A.G.O. si importano come Anziani. Un dado propone spunti casuali.
- **Moduli:** ogni avventura parte con Scene (giocate), Stanze (visitate, con "Cosa fare qui") e Oggetti (trovati). Si rinominano, si tolgono, se ne aggiungono altri. Ogni voce è a fisarmonica, con descrizione, note e spunta.
- **Tavolo:** briscola, spunti al volo (anziano, descrittori, evento, sproloquio, diceria, dimenticanza, carta) con "Pulisci", moduli, appunti, ripasso dell'avventura, Rivali ed Epilogo (passi 7 e 8).
- **Regole:** promemoria per il Narratore. Si aprono dalle Impostazioni o dal "?" in alto.
- **Impostazioni:** schermo sempre acceso, tipo di carte, download delle immagini, Regole, About, Licenze, installazione e cancellazione di tutti i dati.

## Tipo di carte

| Tema | Immagini | Cartella |
| --- | --- | --- |
| **Custom** (predefinito) | generate con Gemini | `img/temi/custom/` |
| **Vintage** | generate con Gemini | `img/temi/vintage/` |
| **Dal Negro** | mazzo siciliano di Dal Negro | `img/temi/dal-negro/` |

Ogni tema ha `carte/carta-0.jpg` … `carta-39.jpg` (denari, coppe, bastoni, spade; per ogni seme asso, 2-7, donna, cavallo, re) e `semi/seme-<seme>.png`.

## Offline e dati

L'app si può installare e funziona offline. L'app, i contenuti e l'avventura demo si salvano da soli. Le immagini delle carte si salvano tutte insieme con "Download immagini" nelle Impostazioni; senza, offline si vedono solo quelle già visualizzate.

Non c'è un server: i dati restano nel browser del dispositivo. "Cancella tutti i dati" elimina avventure, preferenze e immagini scaricate. Si perde tutto anche cancellando i dati del sito, quindi conviene esportare le avventure.

## Avvio in locale

Servono Python 3 (per il server) e Node.js (per i test). Non ci sono dipendenze da installare né passi di build.

```sh
npm start   # http://localhost:8001
npm test
```

Aprire `index.html` con un doppio clic non funziona: il browser non carica moduli e dati da `file://`.

## Versione

La versione mostrata in "Impostazioni", "About", ha il formato `AAAAMMGGHHMM` e si trova in `js/versione.js`. La aggiorna un hook di git a ogni commit. Dopo un clone va attivato una volta:

```sh
git config core.hooksPath .githooks
```

## Pubblicazione

Basta un hosting statico con HTTPS, per esempio GitHub Pages. HTTPS è necessario per l'installazione e l'uso offline.

Vanno pubblicati `index.html`, `manifest.webmanifest`, `sw.js` e le cartelle `css`, `js`, `data`, `demo`, `img`. I PDF del manuale e della scheda non vanno pubblicati.

Per installare l'app:

- **Android:** pulsante "Installa l'app" in Impostazioni, oppure il menu del browser.
- **iPhone e iPad:** "Condividi", poi "Aggiungi alla schermata Home".

## Struttura

```
index.html               schermate, Regole e icone SVG
css/app.css              stile
js/app.js                Avventure, Prepara, Tavolo e navigazione
js/logica.js             regole e dati dell'avventura, estrazioni casuali
js/archivio.js           salvataggio delle avventure
js/dom.js                elementi, pulsanti e finestra di conferma
js/impostazioni.js       schermo acceso, tipo di carte, download, installazione e cancellazione
js/tema.js               tema delle carte
js/immagini.js           elenco delle immagini da scaricare
js/versione.js           versione, scritta dall'hook di git
sw.js                    uso offline
data/                    contenuti in JSON
demo/                    avventura demo
img/                     temi delle carte e icone dell'app
test/                    test (node --test)
```

## Modificare i contenuti

Si modificano senza toccare il codice i file in `data/`:

- `tabelle.json`: temi e Descrittori per carta (pp. 20-27 del manuale);
- `spunti.json`: antagonisti, piani, luoghi, ganci, rivali e dimenticanze, testi originali;
- `personaggi.json`, `pettegolezzi.json`, `eventi.json`: residenti, dicerie ed eventi, come in C.A.G.O.

Le Regole del Narratore sono scritte in `index.html`. I tipi di modulo (scene, stanze, oggetti) sono in `js/logica.js`.

Un nuovo file in `css`, `js`, `data`, `demo` o `img/icone` va aggiunto all'elenco in `sw.js`. Le immagini dei temi stanno invece in `js/immagini.js`: un nuovo tema si aggiunge a `TEMI` in `js/tema.js` e alle scelte in `index.html`. Un test segnala i file mancanti in `css`, `js`, `data` e `demo`.

## Scelte sulle regole

Dove il manuale non è chiaro o è in contraddizione, l'app si comporta così:

- Le Parole Sagge scattano con l'asso di briscola (la tabella di p. 13 le mette sul tre, il testo di p. 11 sull'asso).
- Un Pettegolezzo già testato non si riestrae con gli altri; il Narratore può rovesciarne l'esito a mano.
- Se tutti i Pettegolezzi risultano falsi, l'app invita a renderne vero uno.

## Licenza

Il codice è di [cellicom](https://linktr.ee/cellicom), con licenza [PolyForm Noncommercial 1.0.0](LICENSE.md): si può usare, modificare e ridistribuire, ma non a scopo commerciale. Chi lo ridistribuisce deve includere la licenza e la riga `Required Notice:` in cima al file.

Se usi P.A.G.O. o parti del suo codice, è gradita una citazione o un ringraziamento con il link a <https://github.com/cellicom/pago>. È una richiesta, non un obbligo ulteriore.

La licenza del codice non copre i contenuti di Green Oaks né le immagini delle carte: vedi i Crediti.

## Crediti

Green Oaks è un gioco di Roberto de Luca, pubblicato da Fumble srls. Questa app è un aiuto al gioco, creata da [cellicom](https://linktr.ee/cellicom).

I contenuti di Green Oaks sono distribuiti con licenza [CC BY-NC-SA 3.0 IT](https://creativecommons.org/licenses/by-nc-sa/3.0/it/). L'app li adatta e li amplia: testi originali e aggiunte (le regole e i dati in `data/` e `demo/`) si condividono con la stessa licenza, citando gli autori e non a scopo commerciale. Questa licenza non copre il codice né le immagini delle carte.

Le immagini in `img/temi/dal-negro/` riproducono il mazzo siciliano di Dal Negro (Treviso), che ne detiene i diritti. L'app non è affiliata a Dal Negro. Le carte Custom e Vintage sono generate con Gemini. L'icona di P.A.G.O. è originale.
