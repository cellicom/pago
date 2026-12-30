// Tipo di carte: immagini in img/temi/<tema>/{carte,semi}.
const CHIAVE = 'pago:tema';
export const TEMI = ['custom', 'vintage', 'dal-negro'];

let tema = 'custom';
try {
  const salvato = localStorage.getItem(CHIAVE);
  if (TEMI.includes(salvato)) tema = salvato;
} catch { /* memoria non disponibile */ }

export const temaAttuale = () => tema;
export const percorsoCarta = (id) => `img/temi/${tema}/carte/carta-${id}.jpg`;
export const percorsoSeme = (seme) => `img/temi/${tema}/semi/seme-${seme}.png`;

// Aggiorna anche le carte e i semi già a schermo.
export function applicaTema() {
  for (const img of document.querySelectorAll('img[data-carta]')) img.src = percorsoCarta(img.dataset.carta);
  for (const img of document.querySelectorAll('img[data-seme]')) img.src = percorsoSeme(img.dataset.seme);
}

export function impostaTema(nuovo) {
  if (!TEMI.includes(nuovo)) return;
  tema = nuovo;
  try { localStorage.setItem(CHIAVE, nuovo); } catch { /* memoria non disponibile */ }
  applicaTema();
}
