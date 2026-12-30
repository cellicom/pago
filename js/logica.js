// Regole del C.A.N.T.I.E.R.E. e dati dell'avventura: funzioni pure. `caso` è sostituibile nei test.
export const SEMI = ['denari', 'coppe', 'bastoni', 'spade'];
const VALORI = ['Asso', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei', 'Sette', 'Donna', 'Cavallo', 'Re'];

export const scegli = (lista, caso = Math.random) => lista[Math.floor(caso() * lista.length)];

// Carte numerate da 0 a 39: dieci per seme.
export const nomeCarta = (id) => `${VALORI[id % 10]} di ${SEMI[Math.floor(id / 10)]}`;
export const semeCarta = (id) => SEMI[Math.floor(id / 10)];

export function pesca(quante = 1, caso = Math.random) {
  const mazzo = Array.from({ length: 40 }, (_, i) => i);
  return Array.from({ length: quante }, () => mazzo.splice(Math.floor(caso() * mazzo.length), 1)[0]);
}

export const estraiTemi = (tabelle, caso = Math.random) =>
  pesca(3, caso).map((carta) => ({ carta, tema: scegli(tabelle[carta].temi, caso) }));

// Un Anziano casuale: una carta per ogni Descrittore (pp. 20-27).
export function descrittoriCasuali(tabelle, caso = Math.random) {
  const [a, b, c] = [0, 1, 2].map(() => pesca(1, caso)[0]);
  return { ex: tabelle[a].ex, pensione: tabelle[b].pensione, hobby: tabelle[c].hobby };
}

const VOCE = { testo: '', carta: -1, verita: '' }; // verita: '' da testare, 'vero', 'falso'
const PNG = { nome: '', note: '' };
const ANZIANO = {
  nome: '', ex: '', pensione: '', hobby: '', descrizione: '', pettegolezzi: [],
  rivale: '', sfida: '', necrologio: false, sagge: false, epilogo: '',
};
const ELEMENTO = { nome: '', testo: '', azione: '', note: '', fatto: false };
const MODULO = { titolo: '', tipo: '', elementi: [] };
// Il tipo decide le parole di un modulo: resta anche se il Narratore lo rinomina.
export const TIPI = {
  scene: { voce: 'scena', nuova: 'Aggiungi scena', da: 'Da giocare', fatta: 'Giocata', fatte: 'giocate' },
  stanze: { voce: 'stanza', nuova: 'Aggiungi stanza', da: 'Da visitare', fatta: 'Visitata', fatte: 'visitate', azione: 'Cosa fare qui' },
  oggetti: { voce: 'oggetto', nuova: 'Aggiungi oggetto', da: 'Da trovare', fatta: 'Trovato', fatte: 'trovati' },
  '': { voce: 'voce', nuova: 'Aggiungi voce', da: 'Da fare', fatta: 'Fatta', fatte: 'fatte' },
};
// Moduli di partenza: il Narratore li rinomina, li toglie o ne aggiunge altri.
const MODULI = ['Scene', 'Stanze', 'Oggetti'];
const VUOTA = {
  id: '', titolo: '', premessa: '', obiettivo: '', difficolta: '', moduli: [], temi: [], antagonisti: '', piano: '', luogo: '', gancio: '', trama: '',
  briscola: '', circolo: '', anziani: [], voci: [], png: [], linee: '', veli: '', note: '', epilogo: '',
};
const FORME = { temi: { carta: -1, tema: '' }, anziani: ANZIANO, voci: VOCE, png: PNG, pettegolezzi: VOCE, moduli: MODULO, elementi: ELEMENTO };

// Dati da disco o da file importato: si tengono solo campi noti e del tipo giusto.
function conforma(forma, dati) {
  const pulito = {};
  for (const [k, base] of Object.entries(forma)) {
    const v = dati?.[k];
    if (Array.isArray(base)) pulito[k] = Array.isArray(v) ? v.map((x) => conforma(FORME[k], x)) : [];
    else pulito[k] = typeof v === typeof base ? v : base;
  }
  if ('carta' in pulito && !(Number.isInteger(pulito.carta) && pulito.carta >= 0 && pulito.carta < 40)) pulito.carta = -1;
  return pulito;
}

export const nuovoId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
export const pulisci = (dati) => {
  const a = conforma(VUOTA, dati);
  a.id ||= nuovoId();
  a.anziani = a.anziani.map((x, i) => nuovoAnziano(dati.anziani[i]));
  if (!Array.isArray(dati?.moduli)) a.moduli = MODULI.map(nuovoModulo);
  for (const m of a.moduli) if (!m.tipo || !Object.hasOwn(TIPI, m.tipo)) m.tipo = tipoDa(m.titolo);
  if (!SEMI.includes(a.briscola)) a.briscola = '';
  return a;
};
export function nuovoAnziano(dati) {
  // Le avventure salvate prima avevano un solo `pettegolezzo`.
  const vecchio = dati?.pettegolezzi ?? (dati?.pettegolezzo ? [dati.pettegolezzo] : []);
  const a = conforma(ANZIANO, { ...dati, pettegolezzi: vecchio });
  if (!a.pettegolezzi.length) a.pettegolezzi.push({ ...VOCE });
  return a;
}
const tipoDa = (titolo) => (Object.hasOwn(TIPI, titolo.toLowerCase()) ? titolo.toLowerCase() : '');
export const nuovoModulo = (titolo) => ({ titolo, tipo: tipoDa(titolo), elementi: [] });
export const nuovoElemento = () => ({ ...ELEMENTO });
export const nuovaVoce = (testo = '') => ({ ...VOCE, testo });

// Scheda esportata da C.A.G.O.: null se il file non ha l'aspetto di una scheda.
export function daScheda(s) {
  const testo = (k) => (typeof s?.[k] === 'string' ? s[k].trim() : '');
  const nome = [testo('nome'), testo('soprannome') && `"${testo('soprannome')}"`, testo('cognome')].filter(Boolean).join(' ');
  if (!nome && !testo('ex') && !testo('pensione') && !testo('hobby')) return null;
  return nuovoAnziano({
    nome, ex: testo('ex'), pensione: testo('pensione'), hobby: testo('hobby'),
    necrologio: s.necrologio === true, sagge: s.sagge === true,
    pettegolezzi: testo('pettegolezzi').split('\n').map((t) => t.trim()).filter(Boolean).map(nuovaVoce),
  });
}

export const tuttiIPettegolezzi = (a) =>
  [...a.anziani.flatMap((x) => x.pettegolezzi), ...a.voci].filter((v) => v.testo.trim());

// p. 17: una carta di nascosto per ogni Pettegolezzo, di Briscola è vero. Quelli già testati restano.
export function testa(avventura, caso = Math.random) {
  for (const voce of tuttiIPettegolezzi(avventura)) {
    if (voce.verita) continue;
    [voce.carta] = pesca(1, caso);
    voce.verita = semeCarta(voce.carta) === avventura.briscola ? 'vero' : 'falso';
  }
}

const maiuscola = (t) => t.replace(/(^|\s)\p{L}/gu, (l) => l.toUpperCase());

// Come in C.A.G.O.: tratti e descrizione di un residente, nome (stesso sesso) e cognome di altri.
export function anzianoCasuale(personaggi, caso = Math.random) {
  const storia = scegli(personaggi, caso);
  const { nome } = scegli(personaggi.filter((p) => p.sesso === storia.sesso), caso);
  const { cognome } = scegli(personaggi, caso);
  return {
    nome: maiuscola([nome, storia.soprannome && `"${storia.soprannome}"`, cognome].filter(Boolean).join(' ')),
    ex: storia.ex, pensione: storia.pensione, hobby: storia.hobby, descrizione: storia.descrizione,
  };
}

export function genera({ tabelle, spunti, pettegolezzi, personaggi }, caso = Math.random) {
  const temi = estraiTemi(tabelle, caso);
  const voci = Object.values(pettegolezzi).flat();
  const [p, q] = [scegli(personaggi, caso), scegli(personaggi, caso)];
  return pulisci({
    titolo: `${temi[0].tema} a Green Oaks`,
    temi,
    antagonisti: scegli(spunti.antagonisti, caso),
    piano: scegli(spunti.piani, caso),
    luogo: scegli(spunti.luoghi, caso),
    gancio: scegli(spunti.ganci, caso),
    voci: [nuovaVoce(scegli(voci, caso)), nuovaVoce(scegli(voci, caso))],
    png: [p, q].map((x) => ({
      nome: maiuscola(`${x.nome} ${x.cognome}`),
      note: `Ex ${x.ex}, ${x.pensione} in pensione, hobby: ${x.hobby}.`,
    })),
  });
}
