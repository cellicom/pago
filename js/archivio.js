// Avventure salvate nel browser.
import { pulisci } from './logica.js';

const CHIAVE = 'pago:avventure';

export function carica() {
  let testo = null;
  try {
    testo = localStorage.getItem(CHIAVE);
    const dati = JSON.parse(testo) ?? {};
    return { attuale: String(dati.attuale ?? ''), avventure: (dati.avventure ?? []).map(pulisci) };
  } catch {
    // Dati illeggibili: se ne tiene una copia prima che il prossimo salvataggio li sovrascriva.
    try { if (testo) localStorage.setItem(`${CHIAVE}:corrotta`, testo); } catch { /* memoria non disponibile */ }
    return { attuale: '', avventure: [] };
  }
}

export function salva(archivio) {
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(archivio));
    return true;
  } catch {
    return false;
  }
}
