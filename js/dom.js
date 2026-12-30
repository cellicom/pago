// Piccoli costruttori di elementi.
export const $ = (s) => document.querySelector(s);

export function el(tag, props = {}, ...figli) {
  const nodo = Object.assign(document.createElement(tag), props);
  nodo.append(...figli.filter((f) => f !== null && f !== false));
  return nodo;
}

export function icona(nome) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'icona');
  svg.setAttribute('aria-hidden', 'true');
  const uso = document.createElementNS(NS, 'use');
  uso.setAttribute('href', `#i-${nome}`);
  svg.append(uso);
  return svg;
}

export function bottone(testo, simbolo, azione, classe = '') {
  const b = el('button', { type: 'button', className: classe }, simbolo && icona(simbolo), el('span', { textContent: testo }));
  b.addEventListener('click', azione);
  return b;
}

// Finestra Sì/No: true solo con Sì (Esc vale No).
export function conferma(testo) {
  const finestra = $('#conferma');
  finestra.querySelector('p').textContent = testo;
  finestra.returnValue = '';
  finestra.showModal();
  return new Promise((risolvi) => {
    finestra.addEventListener('close', () => risolvi(finestra.returnValue === 'si'), { once: true });
  });
}
