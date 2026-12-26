// Las reglas: doce números, rojo y negro, cuánto se gana y qué le gusta apostar a cada uno.
const buf = new Uint32Array(1);
// Azar del navegador, sin favorecer ningún número
export function azar(n) { const tope = 4294967296 - (4294967296 % n); do crypto.getRandomValues(buf); while (buf[0] >= tope); return buf[0] % n; }
export const NUMEROS = 12, ORDEN = [1, 8, 5, 12, 3, 10, 7, 2, 11, 6, 9, 4]; // tal como van en la ruleta
export const color = (n) => (n % 2 ? 'rojo' : 'negro'), CASILLAS = [...Array.from({ length: 12 }, (_, i) => i + 1), 'rojo', 'negro'];
export const tirar = () => azar(NUMEROS) + 1;
export const PREMIO = { numero: 12, color: 2 }, SALIDA = 20, REGALO = 5, TOPE = 5; // TOPE: bolas de una persona en la misma casilla
export const METAS = { corta: 50, larga: 100 };
export const paga = (casilla, sale) => (casilla === sale ? PREMIO.numero : casilla === color(sale) ? PREMIO.color : 0);
// apuestas: { casilla: bolas }. Bolas que se lleva, contando las que puso
export const premio = (apuestas, sale) => Object.entries(apuestas).reduce((a, [c, q]) => a + q * paga(isNaN(c) ? c : +c, sale), 0);
// Qué pone cada rival: lista de [casilla, bolas]
export function gusto(nombre, tiene, tuyas = []) {
  const cabe = Math.min(tiene, TOPE), poco = Math.min(cabe, 1 + Math.floor(tiene / 25)), l = [], n = () => 1 + azar(12), mas = (c, q) => { const ya = l.reduce((a, x) => a + x[1], 0); q = Math.min(q, tiene - ya); if (q > 0 && !l.some((x) => x[0] === c)) l.push([c, q]); };
  if (nombre === 'Bruno') { mas(11, Math.min(cabe, poco + 1)); if (azar(3) === 0) mas('rojo', poco); } // siempre al 11, a lo grande
  else if (nombre === 'Nina') { mas(n(), 1); mas(n(), 1); if (azar(2)) mas(n(), 1); } // quiere probarlos todos
  else if (nombre === 'Greta') { mas(azar(2) ? 'rojo' : 'negro', Math.min(cabe, poco + 1)); if (azar(3) === 0) mas(n(), 1); } // va a lo seguro
  else { const c = tuyas.length && azar(3) ? tuyas[azar(tuyas.length)] : azar(2) ? n() : 'negro'; mas(c, poco); } // Rufo te copia cuando no se decide
  return l;
}
