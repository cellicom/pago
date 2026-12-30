import { conferma } from './dom.js';
import { temaAttuale, impostaTema, applicaTema } from './tema.js';
import { IMMAGINI } from './immagini.js';
import { VERSIONE } from './versione.js';

// Stessa cache di sw.js, che così le serve offline.
const CACHE = 'pago';
const PREFISSO = 'pago:';
const CHIAVE_SCHERMO = `${PREFISSO}schermo`;

const $ = (selettore) => document.querySelector(selettore);

export function avviaImpostazioni() {
  $('#versione').textContent = VERSIONE;
  $('#apri-about').addEventListener('click', () => $('#about').showModal());
  $('#apri-licenze').addEventListener('click', () => $('#licenze').showModal());
  for (const r of document.querySelectorAll('[name=tema]')) {
    r.checked = r.value === temaAttuale();
    r.addEventListener('change', () => impostaTema(r.value));
  }
  applicaTema();

  const stato = $('#stato-download');
  async function mancanti() {
    const cache = await caches.open(CACHE);
    const salvate = await Promise.all(IMMAGINI.map((f) => cache.match(f, { ignoreSearch: true })));
    return IMMAGINI.filter((_, i) => !salvate[i]);
  }
  if ('caches' in window) {
    mancanti().then((m) => { if (!m.length) stato.textContent = 'Immagini già scaricate.'; });
    $('#scarica').addEventListener('click', async () => {
      $('#scarica').disabled = true;
      stato.textContent = 'Scarico le immagini…';
      try {
        const cache = await caches.open(CACHE);
        const da = await mancanti();
        // A gruppi: quello che è già arrivato resta, e un nuovo tentativo riparte da lì.
        for (let i = 0; i < da.length; i += 8) {
          stato.textContent = `Scarico le immagini… ${IMMAGINI.length - da.length + i}/${IMMAGINI.length}`;
          await Promise.all(da.slice(i, i + 8).map((f) => cache.add(f)));
        }
        stato.textContent = 'Immagini scaricate: ora funzionano anche offline.';
      } catch {
        stato.textContent = 'Download non riuscito: controlla la connessione e riprova.';
      }
      $('#scarica').disabled = false;
    });
  } else {
    $('#scarica').disabled = true;
    stato.textContent = 'Questo browser non lo supporta.';
  }

  const interruttore = $('#schermo');
  let blocco = null;

  async function applicaSchermo() {
    $('#avviso-schermo').textContent = '';
    if (!interruttore.checked) {
      await blocco?.release();
      blocco = null;
    } else if (document.visibilityState === 'visible' && (!blocco || blocco.released)) {
      try {
        blocco = await navigator.wakeLock.request('screen');
      } catch {
        $('#avviso-schermo').textContent = 'Il telefono non lo permette ora (per esempio con il risparmio energetico).';
      }
    }
  }

  if ('wakeLock' in navigator) {
    try { interruttore.checked = localStorage.getItem(CHIAVE_SCHERMO) === '1'; } catch { /* memoria non disponibile */ }
    interruttore.addEventListener('change', () => {
      try { localStorage.setItem(CHIAVE_SCHERMO, interruttore.checked ? '1' : '0'); } catch { /* memoria non disponibile */ }
      applicaSchermo();
    });
    // Il blocco si perde quando l'app va in secondo piano.
    document.addEventListener('visibilitychange', applicaSchermo);
    applicaSchermo();
  } else {
    interruttore.disabled = true;
    $('#avviso-schermo').textContent = 'Questo browser non lo supporta.';
  }

  $('#cancella-tutto').addEventListener('click', async () => {
    if (!await conferma('Cancellare tutti i dati? Avventure, preferenze e immagini scaricate andranno persi e non si possono recuperare.')) return;
    try {
      // Solo le chiavi dell'app: l'indirizzo può essere condiviso con altri siti.
      Object.keys(localStorage).filter((k) => k.startsWith(PREFISSO)).forEach((k) => localStorage.removeItem(k));
    } catch { /* memoria non disponibile */ }
    // Solo le immagini: i file dell'app restano, così si apre anche senza rete.
    try {
      const cache = await caches.open(CACHE);
      await Promise.all(IMMAGINI.map((f) => cache.delete(f, { ignoreSearch: true })));
    } catch { /* cache non disponibile */ }
    location.hash = '#avventure';
    location.reload();
  });

  // Il browser non sempre propone l'installazione (iPhone, Firefox...): in quel caso si spiega come fare.
  let proposta = null;
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    proposta = e;
    $('#aiuto-installa').hidden = true;
  });
  $('#installa').hidden = matchMedia('(display-mode: standalone)').matches;
  $('#installa').addEventListener('click', () => {
    if (proposta) {
      proposta.prompt();
      proposta = null; // si può usare una volta sola
      return;
    }
    $('#aiuto-installa').textContent = 'Apri il menu del browser e scegli "Installa app" o "Aggiungi a schermata Home". Su iPhone: tasto Condividi, poi "Aggiungi alla schermata Home". Se l\'hai già installata, non serve.';
    $('#aiuto-installa').hidden = false;
  });
}
