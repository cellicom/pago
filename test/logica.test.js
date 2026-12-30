import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import * as L from '../js/logica.js';
import { IMMAGINI } from '../js/immagini.js';

const radice = new URL('../', import.meta.url);
const leggi = (n) => JSON.parse(readFileSync(new URL(`data/${n}.json`, radice)));
const dati = Object.fromEntries(['tabelle', 'spunti', 'pettegolezzi', 'personaggi'].map((n) => [n, leggi(n)]));

test('le tabelle coprono le 40 carte, con tre temi e tre descrittori', () => {
  assert.equal(dati.tabelle.length, 40);
  for (const r of dati.tabelle) assert.ok(r.temi.length === 3 && r.ex && r.pensione && r.hobby);
});

test('i tre temi vengono da carte diverse', () => {
  for (let i = 0; i < 200; i++) {
    const temi = L.estraiTemi(dati.tabelle);
    assert.equal(new Set(temi.map((t) => t.carta)).size, 3);
    for (const t of temi) assert.ok(dati.tabelle[t.carta].temi.includes(t.tema));
  }
});

test('di Briscola il Pettegolezzo è vero, quelli già testati restano', () => {
  const a = L.pulisci({ briscola: 'denari', voci: [{ testo: 'uno' }, { testo: 'due', verita: 'falso' }, { testo: ' ' }] });
  L.testa(a, () => 0); // asso di denari
  assert.deepEqual(a.voci.map((v) => v.verita), ['vero', 'falso', '']);
});

test('pulisci scarta campi ignoti, tipi sbagliati e carte inesistenti', () => {
  const a = L.pulisci({ titolo: 5, briscola: 'picche', temi: [{ carta: 99, tema: 'x' }], anziani: [null], extra: 1 });
  assert.equal(a.titolo, '');
  assert.equal(a.briscola, '');
  assert.equal(a.temi[0].carta, -1);
  assert.equal(a.anziani[0].pettegolezzi[0].testo, '');
  assert.equal('extra' in a, false);
  assert.ok(a.id);
});

test('un’avventura generata resta uguale dopo esporta e importa', () => {
  const a = L.genera(dati);
  assert.deepEqual(L.pulisci(JSON.parse(JSON.stringify(a))), a);
  assert.ok(a.titolo && a.antagonisti && a.piano && a.luogo && a.gancio);
});

test('la scheda di C.A.G.O. diventa un Anziano', () => {
  const p = L.daScheda({ nome: 'Ada', soprannome: 'Lama', cognome: 'Neri', ex: 'boia', sagge: true });
  assert.deepEqual([p.nome, p.ex, p.sagge], ['Ada "Lama" Neri', 'boia', true]);
  assert.equal(L.daScheda({ tipo: 'altro' }), null);
});

test('moduli di partenza, vecchi Pettegolezzi conservati, moduli tolti restano tolti', () => {
  const a = L.pulisci({ anziani: [{ pettegolezzo: { testo: 'vecchio' } }] });
  assert.deepEqual(a.moduli.map((m) => m.titolo), ['Scene', 'Stanze', 'Oggetti']);
  assert.equal(L.tuttiIPettegolezzi(a)[0].testo, 'vecchio');
  assert.deepEqual(L.pulisci({ moduli: [] }).moduli, []);
  const b = L.pulisci({ moduli: [{ titolo: 'Indizi', elementi: [{ nome: 'Chiave', fatto: true }] }] });
  assert.deepEqual(b.moduli[0].elementi[0], { nome: 'Chiave', testo: '', azione: '', note: '', fatto: true });
  assert.deepEqual(a.moduli.map((m) => m.tipo), ['scene', 'stanze', 'oggetti']);
  assert.equal(L.pulisci({ moduli: [{ titolo: 'Cantine', tipo: 'stanze' }] }).moduli[0].tipo, 'stanze');
  assert.equal(L.pulisci({ moduli: [{ titolo: 'x', tipo: 'constructor' }] }).moduli[0].tipo, '');
  assert.equal(L.daScheda({ nome: 'Ada', pettegolezzi: 'uno\n\ndue' }).pettegolezzi.length, 2);
});

test('l’Anziano casuale ha tratti di un residente e nome dello stesso sesso', () => {
  for (let i = 0; i < 200; i++) {
    const p = L.anzianoCasuale(dati.personaggi);
    const storia = dati.personaggi.find((x) => x.descrizione === p.descrizione);
    assert.equal(p.ex, storia.ex);
    const nome = p.nome.toLowerCase();
    assert.ok(dati.personaggi.some((x) => x.sesso === storia.sesso && nome.startsWith(`${x.nome.toLowerCase()} `)));
  }
});

test('il service worker copre tutti i file dell’app', () => {
  const sw = readFileSync(new URL('sw.js', radice), 'utf8');
  for (const cartella of ['css', 'js', 'data', 'demo']) {
    for (const f of readdirSync(new URL(`${cartella}/`, radice))) assert.ok(sw.includes(`'${cartella}/${f}'`), f);
  }
  // Un file inesistente farebbe fallire tutto il download.
  for (const f of IMMAGINI) assert.ok(existsSync(new URL(f, radice)), f);
});
