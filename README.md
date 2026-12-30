# P.A.G.O.

**Progetta Avventure per Green Oaks.** App web per il Narratore di Green Oaks, il gioco di ruolo di Roberto de Luca. È la compagna di [C.A.G.O.](https://github.com/cellicom/cago), l'app dei giocatori. Serve il manuale.

## Cosa fa

- **Avventure:** generazione completa in un tocco, avventura vuota, più avventure salvate, esporta e importa. «Importa avventura demo» carica «Le Avventure degli Anziani Impiccioni» (in `demo/`).
- **Prepara:** i passi 1-6 del C.A.N.T.I.E.R.E. (temi dalle carte, antagonisti, Anziani, Pettegolezzi e test segreto, introduzione, trama), Linee e Veli, personaggi del Narratore. Le schede esportate da C.A.G.O. si importano come Anziani.
- **Moduli:** premessa e obiettivo, più elenchi liberi (di partenza Scene, Stanze, Oggetti) da rinominare, togliere o aggiungere; al Tavolo ogni voce si spunta.
- **Tavolo:** briscola, spunti al volo (anziano, descrittori, evento, sproloquio, diceria, dimenticanza, carta), appunti, Rivali ed Epilogo.
- **Impostazioni:** schermo sempre acceso, tipo di carte, download delle immagini, Regole, About, Licenze, installazione e cancellazione di tutti i dati.
- **Regole:** promemoria per il Narratore, dal "?" in alto o dalle Impostazioni.

I dati restano nel browser del dispositivo: per conservarli o spostarli, esporta l'avventura.

## Avvio

```sh
npm start   # http://localhost:8001
npm test
```

Per pubblicarla basta un hosting statico con HTTPS: `index.html`, `manifest.webmanifest`, `sw.js`, `css`, `js`, `data`, `img`. I PDF non vanno pubblicati.

La versione mostrata in About sta in `js/versione.js` e la aggiorna un hook di git, da attivare con `git config core.hooksPath .githooks`.

## Contenuti

`data/tabelle.json` riporta le tabelle delle pagine 20-27 del manuale. `data/spunti.json` contiene spunti originali (antagonisti, piani, luoghi, ganci, rivali, dimenticanze). Gli altri file vengono da C.A.G.O.

## Crediti

Green Oaks è di Roberto de Luca, pubblicato da Fumble srls. Contenuti con licenza CC BY-NC-SA 3.0 IT. Le carte vengono da C.A.G.O.: Custom e Vintage sono generate con Gemini, Dal Negro riproduce il mazzo di Dal Negro, che ne detiene i diritti. L'icona è originale. Il codice ha licenza [PolyForm Noncommercial 1.0.0](LICENSE.md).
