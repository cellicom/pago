import { $, el, icona, bottone, conferma } from './dom.js';
import * as L from './logica.js';
import * as archivio from './archivio.js';
import { percorsoCarta, percorsoSeme } from './tema.js';
import { avviaImpostazioni } from './impostazioni.js';

const stato = archivio.carica();
const dati = {};
const aperti = new Set(['storia']);

const attuale = () => stato.avventure.find((a) => a.id === stato.attuale);

function avvisa(testo) {
  $('#avviso').textContent = testo;
  $('#avviso').hidden = !testo;
}

let persistenza = false;
function salva() {
  // Chiede al browser di non cancellare i dati quando lo spazio scarseggia.
  if (!persistenza) navigator.storage?.persist?.().catch(() => {});
  persistenza = true;
  if (!archivio.salva(stato)) avvisa('Salvataggio non riuscito: esporta l’avventura per non perderla.');
}

// Ogni modifica alla struttura passa di qui: salva e ridisegna restando dove si era.
function aggiorna() {
  salva();
  const y = window.scrollY;
  disegna();
  window.scrollTo(0, y);
}

/* ---- Mattoni ---- */

function campo(oggetto, chiave, etichetta, righe = 0) {
  const input = el(righe ? 'textarea' : 'input', { value: oggetto[chiave] });
  if (righe) input.rows = righe;
  input.addEventListener('input', () => { oggetto[chiave] = input.value; salva(); });
  return el('label', {}, etichetta, input);
}

// Campo con dado: riempie il testo con uno spunto casuale, senza cancellare senza chiedere.
function campoConDado(oggetto, chiave, etichetta, lista, righe = 2) {
  const box = el('div', { className: 'con-dado' }, campo(oggetto, chiave, etichetta, righe));
  const dado = bottone('', 'genera', async () => {
    if (oggetto[chiave].trim() && !await conferma(`Sostituire il testo di «${etichetta}»?`)) return;
    oggetto[chiave] = L.scegli(lista);
    aggiorna();
  }, 'dado tenue');
  dado.setAttribute('aria-label', `Spunto casuale: ${etichetta}`);
  box.append(dado);
  return box;
}

function interruttore(oggetto, chiave, etichetta) {
  const input = el('input', { type: 'checkbox', checked: oggetto[chiave] });
  input.setAttribute('role', 'switch');
  input.addEventListener('change', () => { oggetto[chiave] = input.checked; salva(); });
  return el('label', { className: 'interruttore' }, etichetta, input);
}

function sezione(chiave, titolo, ...contenuto) {
  const d = el('details', { open: aperti.has(chiave) }, el('summary', { textContent: titolo }), ...contenuto);
  d.addEventListener('toggle', () => aperti[d.open ? 'add' : 'delete'](chiave));
  return d;
}

// data-carta e data-seme: così applicaTema() cambia anche le immagini già a schermo.
function conDato(img, chiave, valore) {
  img.dataset[chiave] = valore;
  return img;
}

const carta = (id) => conDato(el('img', { src: percorsoCarta(id), alt: L.nomeCarta(id), title: L.nomeCarta(id), width: 200, height: 320, className: 'carta' }), 'carta', id);
const nota = (testo) => el('p', { className: 'nota', textContent: testo });

function togli(lista, voce, nome) {
  return bottone('Rimuovi', 'cestino', async () => {
    if (!await conferma(`Rimuovere ${nome}?`)) return;
    lista.splice(lista.indexOf(voce), 1);
    aggiorna();
  }, 'testo pericolo');
}

function scarica(nome, contenuto) {
  const link = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(contenuto)], { type: 'application/json' })), download: nome });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function sceltaFile(testo, multipli, leggi) {
  const input = el('input', { type: 'file', accept: '.json,application/json', multiple: multipli, className: 'nascosto' });
  input.addEventListener('change', async () => {
    const file = [...input.files];
    input.value = '';
    if (file.length) await leggi(file);
  });
  return el('label', { className: 'bottone tenue' }, icona('importa'), testo, input);
}

/* ---- Avventure ---- */

function apri(avventura) {
  stato.avventure.unshift(avventura);
  stato.attuale = avventura.id;
  salva();
  location.hash = 'prepara';
}

async function importaAvventura(leggi) {
  try {
    const letto = JSON.parse(await leggi());
    if (letto?.tipo !== 'pago' || !letto.avventura) throw new Error('non è un’avventura');
    avvisa('');
    // Sempre un id nuovo: un file importato non sovrascrive mai un'avventura già salvata.
    apri(L.pulisci({ ...letto.avventura, id: '' }));
  } catch {
    avvisa('File non valido: non è un’avventura di P.A.G.O.');
  }
}

async function scaricaDemo() {
  const r = await fetch('demo/anziani-impiccioni.pago.json');
  if (!r.ok) throw new Error('demo');
  return r.text();
}

function paginaAvventure() {
  const righe = stato.avventure.map((a) => {
    const titolo = a.titolo || 'Avventura senza titolo';
    const apriRiga = bottone(titolo, 'scheda', () => { stato.attuale = a.id; salva(); location.hash = 'prepara'; }, 'riga');
    apriRiga.querySelector('span').append(el('small', { textContent: a.temi.map((t) => t.tema).join(' · ') }));
    return el('div', { className: `card voce${a.id === stato.attuale ? ' scelta' : ''}` }, apriRiga,
      el('div', { className: 'azioni' },
        bottone('Esporta', 'esporta', () => scarica(`avventura-${titolo}.json`, { tipo: 'pago', avventura: a }), 'testo'),
        bottone('Elimina', 'cestino', async () => {
          if (!await conferma(`Eliminare «${titolo}»? Non si può recuperare.`)) return;
          stato.avventure.splice(stato.avventure.indexOf(a), 1);
          if (stato.attuale === a.id) stato.attuale = '';
          aggiorna();
        }, 'testo pericolo')));
  });
  return [
    bottone('Genera un’avventura', 'genera', () => apri(L.genera(dati)), 'gigante'),
    el('div', { className: 'griglia' },
      bottone('Nuova, vuota', 'nuova', () => apri(L.pulisci({})), 'tenue'),
      sceltaFile('Importa', false, ([file]) => importaAvventura(() => file.text()))),
    bottone('Importa avventura demo', 'importa', () => importaAvventura(scaricaDemo), 'largo tenue'),
    ...(righe.length ? righe : [nota('Nessuna avventura. Generane una o parti da zero.')]),
  ];
}

/* ---- Prepara: i passi del C.A.N.T.I.E.R.E. ---- */

function temi(a) {
  const carte = el('div', { className: 'temi' }, ...a.temi.map((t, i) => {
    const scelte = el('select', {}, ...[...new Set([...(dati.tabelle[t.carta]?.temi ?? []), t.tema])].map((v) => new Option(v, v, false, v === t.tema)));
    scelte.setAttribute('aria-label', `Tema ${i + 1}`);
    scelte.addEventListener('change', () => { t.tema = scelte.value; aggiorna(); });
    return el('div', {}, t.carta >= 0 ? carta(t.carta) : null, scelte);
  }));
  return [
    a.temi.length ? carte : nota('Estrai tre carte, poi scegli un tema per ciascuna.'),
    bottone(a.temi.length ? 'Estrai altri temi' : 'Estrai i tre temi', 'prova', async () => {
      if (a.temi.length && !await conferma('Sostituire i temi estratti?')) return;
      a.temi = L.estraiTemi(dati.tabelle);
      aggiorna();
    }, 'largo'),
  ];
}

function briscola(a) {
  const semi = el('div', { className: 'semi' }, ...L.SEMI.map((s) => {
    const input = el('input', { type: 'radio', name: 'briscola', value: s, checked: a.briscola === s });
    input.addEventListener('change', () => { a.briscola = s; aggiorna(); });
    return el('label', { className: 'seme' }, input, el('span', {}, conDato(el('img', { src: percorsoSeme(s), alt: s, width: 56, height: 56 }), 'seme', s)));
  }));
  return el('fieldset', { className: 'card' },
    el('legend', { textContent: a.briscola ? `Briscola: ${a.briscola}` : 'Briscola da scegliere' }),
    semi,
    bottone('Gira una carta', 'mescola', () => { a.briscola = L.semeCarta(L.pesca()[0]); aggiorna(); }, 'largo tenue'));
}

// Pettegolezzo con l'esito segreto del test.
function pettegolezzo(voce, etichetta) {
  const box = el('div', {}, campo(voce, 'testo', etichetta, 2));
  if (!voce.verita) return box;
  const segreto = el('details', { className: 'segreto' },
    el('summary', { textContent: 'Segreto del Narratore' }),
    el('p', { className: `verdetto ${voce.verita}`, textContent: voce.verita === 'vero' ? 'VERO' : 'FALSO' }),
    voce.carta >= 0 ? carta(voce.carta) : null,
    bottone(voce.verita === 'vero' ? 'Rendilo falso' : 'Rendilo vero', 'ok', () => {
      voce.verita = voce.verita === 'vero' ? 'falso' : 'vero';
      voce.carta = -1;
      aggiorna();
    }, 'largo tenue'));
  box.append(segreto);
  return box;
}

function testPettegolezzi(a) {
  const tutti = L.tuttiIPettegolezzi(a);
  const soloFalsi = tutti.length && tutti.every((v) => v.verita === 'falso');
  return [
    nota(a.briscola ? 'Di Briscola è vero, altrimenti falso. Non dirlo agli Anziani!' : 'Scegli prima la briscola.'),
    soloFalsi ? el('p', { className: 'attenzione', textContent: 'Sono tutti falsi: scegline uno e rendilo vero.' }) : null,
    el('button', { type: 'button', className: 'largo', disabled: !a.briscola || !tutti.some((v) => !v.verita), textContent: 'Testa i Pettegolezzi', onclick: () => { L.testa(a); aggiorna(); } }),
  ];
}

function anziano(a, p, i) {
  const chi = p.nome || `Anziano ${i + 1}`;
  return el('div', { className: 'card' },
    campo(p, 'nome', `Anziano ${i + 1}: nome`),
    campo(p, 'ex', 'Ex'), campo(p, 'pensione', 'In pensione come'), campo(p, 'hobby', 'Con l’hobby di'),
    bottone('Descrittori dalle carte', 'genera', async () => {
      if ((p.ex || p.pensione || p.hobby) && !await conferma(`Sostituire i Descrittori di ${chi}?`)) return;
      Object.assign(p, L.descrittoriCasuali(dati.tabelle));
      aggiorna();
    }, 'largo tenue'),
    campo(p, 'descrizione', 'Descrizione', 3),
    ...p.pettegolezzi.map((v) => el('div', {}, pettegolezzo(v, 'Il suo Pettegolezzo'), togli(p.pettegolezzi, v, 'il Pettegolezzo'))),
    bottone('Altro Pettegolezzo', 'piu', () => { p.pettegolezzi.push(L.nuovaVoce()); aggiorna(); }, 'largo tenue'),
    togli(a.anziani, p, chi));
}

function anziani(a) {
  return [
    campo(a, 'circolo', 'Circolo ricreativo'),
    ...a.anziani.map((p, i) => anziano(a, p, i)),
    el('div', { className: 'griglia' },
      bottone('Aggiungi Anziano', 'piu', () => { a.anziani.push(L.nuovoAnziano({})); aggiorna(); }),
      sceltaFile('Schede C.A.G.O.', true, async (file) => {
        let scartati = 0;
        for (const f of file) {
          try {
            const p = L.daScheda(JSON.parse(await f.text()));
            if (p) a.anziani.push(p); else scartati++;
          } catch { scartati++; }
        }
        avvisa(scartati ? `File non validi: ${scartati}.` : '');
        aggiorna();
      })),
  ];
}

function voci(a) {
  return [
    nota('Voci di altri residenti o del telegiornale, da aggiungere a quelle degli Anziani.'),
    ...a.voci.map((v) => el('div', { className: 'card' }, pettegolezzo(v, 'Pettegolezzo'), togli(a.voci, v, 'il Pettegolezzo'))),
    el('div', { className: 'griglia' },
      bottone('Scrivine uno', 'piu', () => { a.voci.push(L.nuovaVoce()); aggiorna(); }),
      bottone('A caso', 'voce', () => { a.voci.push(L.nuovaVoce(L.scegli(Object.values(dati.pettegolezzi).flat()))); aggiorna(); }, 'tenue')),
  ];
}

function png(a) {
  return [
    ...a.png.map((p) => el('div', { className: 'card' }, campo(p, 'nome', 'Nome'), campo(p, 'note', 'Chi è e cosa vuole', 3), togli(a.png, p, p.nome || 'il personaggio'))),
    el('div', { className: 'griglia' },
      bottone('Aggiungi', 'piu', () => { a.png.push({ nome: '', note: '' }); aggiorna(); }),
      bottone('A caso', 'genera', () => { a.png.push(L.genera(dati).png[0]); aggiorna(); }, 'tenue')),
  ];
}

// Modulo (scene, stanze, oggetti o libero): il titolo lo decide il Narratore.
function titoloModulo(m) {
  const fatte = m.elementi.filter((e) => e.fatto).length;
  return `${m.titolo || 'Modulo senza nome'} · ${fatte}/${m.elementi.length} ${L.TIPI[m.tipo].fatte}`;
}

// Una scena, stanza o oggetto: a fisarmonica, con nome e stato nel titolo.
function elemento(m, e, sommarioModulo, ...contenuto) {
  const t = L.TIPI[m.tipo];
  const titolo = () => `${e.nome || 'Senza nome'} · ${e.fatto ? t.fatta : t.da}`;
  const d = sezione(e, titolo());
  d.className = 'elemento';
  const sommario = d.querySelector('summary');
  const spunta = interruttore(e, 'fatto', t.fatta);
  d.append(spunta, ...contenuto, campo(e, 'note', 'Note', 3));
  d.addEventListener('input', () => { sommario.textContent = titolo(); });
  spunta.addEventListener('change', () => {
    sommario.textContent = titolo();
    sommarioModulo.textContent = titoloModulo(m);
  });
  return d;
}

function modulo(a, m) {
  const t = L.TIPI[m.tipo];
  const d = sezione(m, titoloModulo(m));
  const sommario = d.querySelector('summary');
  const titolo = campo(m, 'titolo', 'Nome del modulo');
  titolo.addEventListener('input', () => { sommario.textContent = titoloModulo(m); });
  d.append(titolo,
    ...m.elementi.map((e) => elemento(m, e, sommario,
      campo(e, 'nome', 'Nome'), campo(e, 'testo', 'Descrizione', 3),
      t.azione ? campo(e, 'azione', t.azione, 3) : '',
      togli(m.elementi, e, e.nome || `la voce (${t.voce})`))),
    bottone(t.nuova, 'piu', () => {
      const e = L.nuovoElemento();
      m.elementi.push(e);
      aperti.add(e);
      aggiorna();
    }, 'largo'),
    togli(a.moduli, m, `il modulo «${m.titolo}» e il suo contenuto`));
  return d;
}

function spuntabili(m) {
  const d = sezione(`tavolo-${m.titolo}`, titoloModulo(m));
  d.append(...(m.elementi.length ? m.elementi.map((e) => elemento(m, e, d.querySelector('summary'),
    e.testo ? el('p', { className: 'testo-lungo', textContent: e.testo }) : '',
    e.azione ? el('p', { className: 'testo-lungo' }, el('b', { textContent: 'Cosa fare: ' }), e.azione) : '')) : [nota('Vuoto: riempilo nella pagina Prepara.')]));
  return d;
}

function paginaPrepara(a) {
  const s = dati.spunti;
  return [
    campo(a, 'titolo', 'Titolo dell’avventura'),
    sezione('sicurezza', 'Linee e Veli',
      nota('Da concordare con il tavolo prima di iniziare.'),
      campo(a, 'linee', 'Linee (argomenti esclusi)', 3),
      campo(a, 'veli', 'Veli (ci sono, ma senza dettagli)', 3)),
    sezione('premessa', 'Premessa e obiettivo',
      campo(a, 'premessa', 'Premessa', 4),
      campo(a, 'obiettivo', 'Obiettivo degli Anziani', 3),
      campo(a, 'difficolta', 'Difficoltà', 2)),
    ...a.moduli.map((m) => modulo(a, m)),
    bottone('Aggiungi modulo', 'nuova', () => {
      const m = L.nuovoModulo('Nuovo modulo');
      a.moduli.push(m);
      aperti.add(m);
      aggiorna();
    }, 'largo tenue'),
    sezione('storia', '1. La storia',
      ...temi(a),
      campoConDado(a, 'antagonisti', 'Chi sono gli antagonisti?', s.antagonisti),
      campoConDado(a, 'piano', 'Come toccano l’ospizio o gli Anziani?', s.piani)),
    sezione('anziani', '2. Gli Anziani e i Pettegolezzi', ...anziani(a)),
    sezione('voci', '3. Altri Pettegolezzi', ...voci(a)),
    sezione('test', '4. Testare i Pettegolezzi', briscola(a), ...testPettegolezzi(a)),
    sezione('intro', '5. Introduzione',
      campoConDado(a, 'luogo', 'Luogo di ritrovo del circolo', s.luoghi),
      campoConDado(a, 'gancio', 'Scena d’apertura', s.ganci, 3)),
    sezione('trama', '6. La trama', campo(a, 'trama', 'Piste, indizi e scene', 8)),
    sezione('png', 'Personaggi del Narratore', ...png(a)),
  ];
}

/* ---- Tavolo: durante la Sessione ---- */

const tratti = (p) => `Ex ${p.ex}, ${p.pensione} in pensione, hobby: ${p.hobby}.`;

const SPUNTI = [
  ['Anziano', 'scheda', () => {
    const p = L.anzianoCasuale(dati.personaggi);
    return [p.nome, tratti(p), p.descrizione];
  }],
  ['Descrittori', 'descrittori', () => tratti(L.descrittoriCasuali(dati.tabelle))],
  ['Evento', 'evento', () => L.scegli(dati.eventi)],
  ['Sproloquio', 'voce', () => `Tema dello Sproloquio: ${L.scegli(L.scegli(dati.tabelle).temi)}`],
  ['Diceria', 'voce', () => L.scegli(Object.values(dati.pettegolezzi).flat())],
  ['Dimenticanza', 'tema', () => L.scegli(dati.spunti.dimenticanza)],
  ['Carta', 'prova', () => L.pesca()[0]],
];

function paginaTavolo(a) {
  const risultato = el('div', { className: 'risultato' });
  risultato.setAttribute('aria-live', 'polite');
  const spunti = el('div', { className: 'terzine spunti' }, ...SPUNTI.map(([nome, simbolo, estrai]) => bottone(nome, simbolo, () => {
    const uscito = estrai();
    risultato.replaceChildren(el('div', { className: 'card' }, el('h3', { textContent: nome }),
      ...(typeof uscito === 'number' ? [carta(uscito)] : [uscito].flat().map((t) => el('p', { textContent: t })))));
  }, 'tenue')), bottone('Pulisci', 'chiudi', () => risultato.replaceChildren(), 'pericolo-pieno'));
  const nessuno = () => nota('Aggiungi gli Anziani nella pagina Prepara.');

  return [
    briscola(a),
    el('h3', { textContent: 'Spunti al volo' }), spunti, risultato,
    ...a.moduli.map(spuntabili),
    sezione('appunti', 'Appunti di Sessione', campo(a, 'note', 'Cosa è successo', 8)),
    sezione('ripasso', 'Ripasso dell’avventura',
      el('p', { textContent: `Temi: ${a.temi.map((t) => t.tema).join(', ') || '—'}` }),
      ...[['Premessa', a.premessa], ['Obiettivo', a.obiettivo], ['Difficoltà', a.difficolta], ['Antagonisti', a.antagonisti], ['Piano', a.piano], ['Luogo', a.luogo], ['Apertura', a.gancio], ['Trama', a.trama], ['Linee', a.linee], ['Veli', a.veli]]
        .filter(([, t]) => t).map(([k, t]) => el('p', { className: 'testo-lungo' }, el('b', { textContent: `${k}: ` }), t)),
      ...L.tuttiIPettegolezzi(a).map((v) => el('p', {}, el('b', { className: `chiave ${v.verita}`, textContent: `${v.verita || 'da testare'}: ` }), v.testo)),
      ...a.png.map((p) => el('p', {}, el('b', { textContent: `${p.nome}: ` }), p.note))),
    sezione('rivali', '7. Rivali',
      nota('Ogni Anziano racconta chi è la sua nemesi, poi fa una Prova. Un fallimento: l’Anziano perde, ma il gruppo va avanti.'),
      ...(a.anziani.length ? a.anziani.map((p, i) => el('div', { className: 'card' },
        campoConDado(p, 'rivale', `Rivale di ${p.nome || `Anziano ${i + 1}`}`, dati.spunti.rivali),
        campo(p, 'sfida', 'Com’è finita la sfida'))) : [nessuno()])),
    sezione('epilogo', '8. Epilogo',
      nota('Mesi o settimane dopo: sono tutti vivi e attivi? Cosa stanno facendo? L’avventura ha cambiato le loro abitudini?'),
      ...a.anziani.map((p, i) => el('div', { className: 'card' },
        el('h3', { textContent: p.nome || `Anziano ${i + 1}` }),
        interruttore(p, 'necrologio', 'Necrologio (asso non di Briscola)'),
        interruttore(p, 'sagge', 'Parole Sagge (asso di Briscola)'),
        campo(p, 'epilogo', 'Il suo epilogo', 3))),
      campo(a, 'epilogo', 'Epilogo della storia', 4)),
  ];
}

/* ---- Navigazione ---- */

// null: pagine scritte in index.html.
const PAGINE = { avventure: paginaAvventure, prepara: paginaPrepara, tavolo: paginaTavolo, impostazioni: null, regole: null };
const NOMI = { avventure: 'Avventure', prepara: 'Prepara', tavolo: 'Tavolo', impostazioni: 'Impostazioni' };
let pagina = 'avventure';

function disegna() {
  const voluta = location.hash.slice(1);
  const id = Object.hasOwn(PAGINE, voluta) ? voluta : 'avventure';
  const a = attuale();
  for (const s of document.querySelectorAll('main > section')) s.hidden = s.id !== id;
  // Dalle Regole si torna alla pagina da cui si è arrivati.
  if (id !== 'regole') pagina = id;
  $('#ritorno').hash = `#${pagina}`;
  $('#ritorno').textContent = `‹ ${NOMI[pagina]}`;
  $('#aiuto-regole').hidden = id === 'regole';
  for (const l of document.querySelectorAll('nav a')) {
    if (l.hash === `#${pagina}`) l.setAttribute('aria-current', 'page');
    else l.removeAttribute('aria-current');
  }
  $('#sezione').textContent = a && id !== 'avventure' ? a.titolo || 'Avventura senza titolo' : 'Progetta Avventure per Green Oaks';
  if (!PAGINE[id]) return;
  const corpo = $(`#${id} .corpo`);
  if (id !== 'avventure' && !a) {
    corpo.replaceChildren(nota('Nessuna avventura aperta.'), el('a', { href: '#avventure', className: 'bottone largo', textContent: 'Vai alle avventure' }));
  } else {
    corpo.replaceChildren(...PAGINE[id](a).filter(Boolean));
  }
}

async function avvia() {
  avviaImpostazioni();
  try {
    await Promise.all(['tabelle', 'spunti', 'eventi', 'pettegolezzi', 'personaggi'].map(async (nome) => {
      const r = await fetch(`data/${nome}.json`);
      if (!r.ok) throw new Error(nome);
      dati[nome] = await r.json();
    }));
  } catch {
    avvisa('Contenuti non caricati: ricarica la pagina.');
    return;
  }
  window.addEventListener('hashchange', () => { disegna(); window.scrollTo(0, 0); });
  disegna();
}

navigator.serviceWorker?.register('sw.js').catch(() => {});
$('#avviso').addEventListener('click', () => avvisa(''));
avvia();
