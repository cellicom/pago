// Immagini da scaricare per l'uso offline (le icone dell'app le salva già sw.js).
import { TEMI } from './tema.js';
import { SEMI } from './logica.js';

export const IMMAGINI = TEMI.flatMap((tema) => [
  ...Array.from({ length: 40 }, (_, id) => `img/temi/${tema}/carte/carta-${id}.jpg`),
  ...SEMI.map((seme) => `img/temi/${tema}/semi/seme-${seme}.png`),
]);
