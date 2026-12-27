// La clase: qué viene y cuándo. Todo se mide en tiempos de la música, en frases de 8. Nada obliga a mover los pies.
// Golpes: r recto, g gancho (de lado), a hacia arriba, c diana que enseña un rival. i bola inocente.
// Se esquivan: e puñetazo de un rival (inclinarse al otro lado), h gancho de un rival (agacharse), t tronco, d tronco inclinado,
// p bola de pinchos, S bola gigante (sentadilla). Bloques largos: C cuerda, P puerta, G giro, L costado, U puntillas. K bola de piedra.
import { EJERCICIOS } from './ejercicios.js';
// Ojo: las canciones de la clase están cortadas y ajustadas a este bpm; si cambia, hay que rehacerlas
export const INTENSIDAD = { suave: { bpm: 108, nivel: 1, tope: 2.6, viaje: 2.9, baja: 0.24, lado: 0.13 }, media: { bpm: 122, nivel: 2, tope: 4, viaje: 2.5, baja: 0.3, lado: 0.17 }, fuerte: { bpm: 134, nivel: 3, tope: 4, viaje: 2.1, baja: 0.36, lado: 0.2 } };
const I = 0, D = 1;
const FRASES = {
  r: [[[0, 'r', I], [2, 'r', D], [4, 'r', I], [6, 'r', D]], [[0, 'r', I], [1, 'r', D], [4, 'r', I], [5, 'r', D]], [[0, 'r', I], [1, 'r', I], [2, 'r', D], [4, 'r', I], [5, 'r', I], [6, 'r', D]], [[0, 'r', I], [0.5, 'r', D], [2, 'r', I], [3, 'r', D], [4, 'r', I], [4.5, 'r', D], [6, 'r', I], [7, 'r', D]], [[0, 'r', I], [0.5, 'r', D], [1, 'r', I], [2, 'r', D], [3, 'r', I], [3.5, 'r', D], [4, 'r', I], [5, 'r', D], [6, 'r', I], [6.5, 'r', D]]],
  g: [[[0, 'g', I], [2, 'g', D], [4, 'g', I], [6, 'g', D]], [[0, 'r', I], [2, 'g', D], [4, 'r', I], [5, 'g', D]], [[0, 'r', I], [1, 'r', D], [2, 'g', I], [4, 'r', I], [5, 'r', D], [6, 'g', I]], [[0, 'g', I], [1, 'g', D], [2, 'r', I], [2.5, 'r', D], [4, 'g', I], [5, 'g', D], [6, 'r', I]], [[0, 'r', I], [0.5, 'r', D], [1, 'g', I], [2, 'g', D], [3, 'r', I], [4, 'r', D], [4.5, 'r', I], [5, 'g', D], [6, 'g', I], [7, 'r', D]]],
  a: [[[0, 'a', I], [2, 'a', D], [4, 'a', I], [6, 'a', D]], [[0, 'a', I], [1, 'a', D], [4, 'a', I], [5, 'a', D]], [[0, 'r', I], [1, 'a', D], [2, 'r', I], [4, 'r', D], [5, 'a', I], [6, 'r', D]], [[0, 'a', I], [1, 'a', D], [2, 'g', I], [3, 'r', D], [4, 'a', I], [5, 'a', D], [6, 'g', I]], [[0, 'a', I], [0.5, 'a', D], [1, 'r', I], [2, 'g', D], [3, 'a', I], [4, 'a', D], [4.5, 'a', I], [5, 'r', D], [6, 'g', I], [7, 'r', D]]],
  s: [[[0, 'S'], [4, 'S']], [[0, 'S'], [4, 'S'], [6, 'a', I]], [[0, 'S'], [1.5, 'a', I], [3.5, 'S'], [5, 'a', D]], [[0, 'S'], [1.5, 'a', I], [2, 'a', D], [4, 'S'], [5.5, 'a', I], [6, 'a', D]], [[0, 'S'], [1.5, 'a', I], [2, 'a', D], [3.5, 'S'], [5, 'a', I], [5.5, 'a', D], [7, 'S']]],
  e: [[[0, 'e', I], [2, 'c', D], [4, 'e', D], [6, 'c', I]], [[0, 'e', I], [2, 'c', D], [3, 'c', I], [4.5, 'e', D], [6, 'c', I]], [[0, 'e', I], [1.5, 'c', D], [2.5, 'c', I], [4, 'e', D], [5.5, 'c', I], [6, 'c', D]], [[0, 'e', I], [1.5, 'e', D], [3, 'c', I], [3.5, 'c', D], [4.5, 'h'], [6, 'c', I]], [[0, 'e', I], [1.5, 'e', D], [2.5, 'c', I], [3, 'c', D], [4, 'h'], [5.5, 'c', I], [6, 'c', D]]],
  z: [[[0, 'h'], [2, 'c', I], [4, 'e', I], [6, 'c', D]], [[0, 'e', I], [2, 'h'], [4, 'c', D], [5, 'c', I]], [[0, 'e', I], [1.5, 'h'], [3, 'c', D], [3.5, 'c', I], [5, 'e', D], [6, 'c', I]], [[0, 'h'], [1.5, 'e', I], [3, 'c', I], [3.5, 'c', D], [4.5, 'e', D], [6, 'c', I]], [[0, 'e', I], [1.5, 'h'], [2.5, 'c', I], [3, 'c', D], [4, 'e', D], [5.5, 'h'], [6.5, 'c', I]]],
  d: [[[1, 'd', I], [5, 'd', D]], [[0, 'r', I], [2, 'd', I], [4, 'r', D], [6, 'd', D]], [[0, 'd', I], [2, 'a', D], [3, 'r', I], [4.5, 'd', D], [6.5, 'a', I]], [[0, 'd', I], [1.5, 'a', D], [3, 'd', D], [4.5, 'a', I], [6, 't'], [7.5, 'r', D]], [[0, 'd', I], [1.5, 'a', D], [2, 'r', I], [3.5, 'd', D], [5, 'a', I], [5.5, 'r', D], [7, 't']]],
  p: [[[1, 'p'], [5, 'p']], [[0, 'r', I], [2, 'p'], [4, 'r', D], [6, 'p']], [[0, 'r', I], [1, 'r', D], [2.5, 'p'], [4, 'r', I], [5, 'g', D], [6.5, 'p']], [[0, 'p'], [1.5, 'r', I], [2, 'r', D], [3.5, 'p'], [5, 'g', I], [5.5, 'g', D], [7, 'p']], [[0, 'p'], [1, 'r', I], [1.5, 'r', D], [3, 'p'], [4, 'g', I], [4.5, 'g', D], [6, 'p'], [7, 'r', I], [7.5, 'r', D]]],
  i: [[[0, 'r', I], [2, 'i'], [4, 'r', D], [6, 'i']], [[0, 'r', I], [1, 'r', D], [3, 'i'], [5, 'r', I]], [[0, 'r', I], [1, 'i'], [2, 'r', D], [4, 'r', I], [5, 'r', D], [6, 'i']], [[0, 'r', I], [1, 'r', D], [2, 'i'], [3, 'r', I], [4, 'i'], [5, 'r', D], [6, 'r', I]], [[0, 'r', I], [0.5, 'r', D], [1.5, 'i'], [3, 'g', I], [4, 'r', D], [5, 'i'], [6, 'r', I], [7, 'g', D]]]
};
// Qué zona se trabaja en cada asalto, para que las demás descansen. Todos acaban con la bola de piedra.
const ASALTOS = [{ n: 'Espalda y pecho', di: 'Hoy tiramos y empujamos', f: 'reCgPerzgpir' }, { n: 'Cintura', di: 'Gira el cuerpo, pies quietos', f: 'eGrLzdgeip' }, { n: 'Piernas', di: '¡Abajo y arriba!', f: 'saseUsrzsad' }, { n: 'Ganchos y fuerza', di: 'De lado: sigue la flecha', f: 'gePgCzgrap' }, { n: 'Todo mezclado', di: 'Todo junto: ¡ojos abiertos!', f: 'esGzUrdLsg' }];
export const FRASES_PIEDRA = 3;
// Reparte los bloques en las frases del asalto; los que no caben se saltan
function reparte(f, n) { const l = []; for (let i = 0, salta = 0; l.length < n && salta < 40; i++) { const k = f[i % f.length], largo = EJERCICIOS[k]?.frases || 1; if (l.length + largo > n) { salta++; continue; } l.push(k); for (let q = 1; q < largo; q++) l.push('.'); } return l; }
const CUANTOS = { 5: 4, 10: 8, 15: 12 };
export function clase(minutos, intensidad, sentado) {
  const c = INTENSIDAD[intensidad], n = CUANTOS[minutos], t8 = 8 * 60 / c.bpm, total = minutos * 60, cal = 18, asalto = (total - cal) / n, fases = []; let en = 1; // sin descansos: quien quiera parar tiene la pausa
  const mete = (tipo, seg, x = {}) => { const frases = Math.max(1, Math.round(seg / t8)); fases.push({ tipo, desde: en, hasta: en + frases, ...x, lista: x.f && reparte(x.f, frases - (tipo === 'asalto' ? FRASES_PIEDRA : 0)) }); en += frases; };
  mete('calienta', cal, { n: 'Calentamiento', di: 'Suave, para entrar en calor', f: 'rgsre' });
  for (let i = 0; i < n; i++) { mete('asalto', asalto, { num: i + 1, de: n, ...ASALTOS[i % 5] }); }
  // Una canción por asalto; la primera suena ya en el calentamiento
  const canciones = [0, ...fases.filter((f) => f.num > 1).map((f) => f.desde)];
  return { ...c, intensidad, fases, canciones, frases: en, t8, dura: en * t8 };
}
// Mete puñetazos en los ratos vacíos. Tras esquivar se deja un momento para volver al sitio; si hay un rival, son dianas suyas
const ESQUIVA = 'tedphS';
function sinHuecos(l, nivel, azar) {
  const cada = nivel < 0.6 ? 1.5 : 1, rival = l.some((e) => 'ehc'.includes(e.k)), fin = rival ? 6.5 : 7.5; let mano = azar() < 0.5 ? 0 : 1;
  for (let b = 0; b <= fin; b += 0.5) { const antes = l.filter((e) => e.b <= b).at(-1), luego = l.find((e) => e.b > b); if (antes && b - antes.b < (ESQUIVA.includes(antes.k) ? 1.5 : cada)) continue; if (luego && luego.b - b < (ESQUIVA.includes(luego.k) ? 1 : cada)) continue; mano = antes?.m != null && !ESQUIVA.includes(antes.k) ? 1 - antes.m : 1 - mano; l.push({ b, k: rival ? 'c' : 'r', m: mano }); l.sort((x, y) => x.b - y.b); }
  return l;
}
// Los golpes de una frase, según el nivel de ese momento (0 a 4)
export function frase(fase, num, nivel, sentado, azar) {
  const i = num - fase.desde, tipo = fase.lista[i]; if (i === fase.lista.length && fase.tipo === 'asalto') return [{ b: 0, k: 'K', m: null }]; if (!tipo || tipo === '.') return [];
  if (EJERCICIOS[tipo]) return [{ b: 0, k: tipo, m: null }];
  return sinHuecos(golpes(tipo, fase.tipo === 'calienta' ? 0 : nivel, sentado, azar), nivel, azar);
}
// Bolas para seguir cuando un ejercicio o la piedra acaban antes de tiempo
export const relleno = (nivel, sentado, azar) => sinHuecos(golpes('rgar'[Math.floor(azar() * 4)], nivel, sentado, azar), nivel, azar);
function golpes(tipo, nivel, sentado, azar) {
  const l = FRASES[tipo], q = Math.max(0, Math.min(l.length - 1, Math.round(nivel))), gira = azar() < 0.5;
  return l[q].map(([b, k, m]) => ({ b, k, m: m === undefined ? null : gira ? 1 - m : m })).map((e) => (sentado && 'tdhS'.includes(e.k) ? { ...e, k: 'e', m: e.m ?? (azar() < 0.5 ? 0 : 1) } : e)); // sentado, todo se esquiva de lado
}
