// La clase: qué viene y cuándo. Todo se mide en tiempos de la música, en frases de 8.
// Golpes: r recto, g gancho (de lado), a hacia arriba. t tronco (agacharse), i bola inocente.
export const INTENSIDAD = { suave: { bpm: 100, nivel: 0, tope: 2, viaje: 2.9, baja: 0.24 }, media: { bpm: 118, nivel: 1.4, tope: 3, viaje: 2.5, baja: 0.3 }, fuerte: { bpm: 132, nivel: 2.6, tope: 4, viaje: 2.1, baja: 0.36 } };
const I = 0, D = 1;
const FRASES = {
  r: [[[0, 'r', I], [2, 'r', D], [4, 'r', I], [6, 'r', D]], [[0, 'r', I], [1, 'r', D], [4, 'r', I], [5, 'r', D]], [[0, 'r', I], [1, 'r', I], [2, 'r', D], [4, 'r', I], [5, 'r', I], [6, 'r', D]], [[0, 'r', I], [0.5, 'r', D], [2, 'r', I], [3, 'r', D], [4, 'r', I], [4.5, 'r', D], [6, 'r', I], [7, 'r', D]], [[0, 'r', I], [0.5, 'r', D], [1, 'r', I], [2, 'r', D], [3, 'r', I], [3.5, 'r', D], [4, 'r', I], [5, 'r', D], [6, 'r', I], [6.5, 'r', D]]],
  g: [[[0, 'g', I], [2, 'g', D], [4, 'g', I], [6, 'g', D]], [[0, 'r', I], [2, 'g', D], [4, 'r', I], [5, 'g', D]], [[0, 'r', I], [1, 'r', D], [2, 'g', I], [4, 'r', I], [5, 'r', D], [6, 'g', I]], [[0, 'g', I], [1, 'g', D], [2, 'r', I], [2.5, 'r', D], [4, 'g', I], [5, 'g', D], [6, 'r', I]], [[0, 'r', I], [0.5, 'r', D], [1, 'g', I], [2, 'g', D], [3, 'r', I], [4, 'r', D], [4.5, 'r', I], [5, 'g', D], [6, 'g', I], [7, 'r', D]]],
  a: [[[0, 'a', I], [2, 'a', D], [4, 'a', I], [6, 'a', D]], [[0, 'a', I], [1, 'a', D], [4, 'a', I], [5, 'a', D]], [[0, 'r', I], [1, 'a', D], [2, 'r', I], [4, 'r', D], [5, 'a', I], [6, 'r', D]], [[0, 'a', I], [1, 'a', D], [2, 'g', I], [3, 'r', D], [4, 'a', I], [5, 'a', D], [6, 'g', I]], [[0, 'a', I], [0.5, 'a', D], [1, 'r', I], [2, 'g', D], [3, 'a', I], [4, 'a', D], [4.5, 'a', I], [5, 'r', D], [6, 'g', I], [7, 'r', D]]],
  t: [[[1, 'r', I], [4, 't']], [[0, 'r', I], [1, 'r', D], [4, 't']], [[0, 'r', I], [1, 'r', D], [4, 't'], [7, 'r', I]], [[1, 't'], [4, 'a', I], [5, 't']], [[1, 't'], [3, 'a', I], [3.5, 'a', D], [5.5, 't'], [7.5, 'r', I]]],
  i: [[[0, 'r', I], [2, 'i'], [4, 'r', D], [6, 'i']], [[0, 'r', I], [1, 'r', D], [3, 'i'], [5, 'r', I]], [[0, 'r', I], [1, 'i'], [2, 'r', D], [4, 'r', I], [5, 'r', D], [6, 'i']], [[0, 'r', I], [1, 'r', D], [2, 'i'], [3, 'r', I], [4, 'i'], [5, 'r', D], [6, 'r', I]], [[0, 'r', I], [0.5, 'r', D], [1.5, 'i'], [3, 'g', I], [4, 'r', D], [5, 'i'], [6, 'r', I], [7, 'g', D]]]
};
// Qué se trabaja en cada asalto. Los tres primeros enseñan; luego se mezcla todo.
const ASALTOS = [{ n: 'Rectos y piernas', di: 'Golpe recto y vuelve a la guardia', f: 'rrtrrtrt' }, { n: 'Ganchos', di: 'Ahora de lado: sigue la flecha', f: 'grgtigrtgi' }, { n: 'Hacia arriba', di: 'De abajo arriba, con las piernas', f: 'araatgaiat' }, { n: 'Piernas', di: '¡A por las piernas!', f: 'trtattgtrt' }, { n: 'Todo mezclado', di: 'Todo junto: ¡ojos abiertos!', f: 'rgatigartgai' }];
const CUANTOS = { 5: 3, 10: 6, 15: 9 };
export function clase(minutos, intensidad, sentado) {
  const c = INTENSIDAD[intensidad], n = CUANTOS[minutos], t8 = 8 * 60 / c.bpm, total = minutos * 60, cal = 35, calma = 32, resp = 20, asalto = (total - cal - calma - resp * (n - 1)) / n, fases = []; let en = 1;
  const mete = (tipo, seg, x = {}) => { const frases = Math.max(1, Math.round(seg / t8)); fases.push({ tipo, desde: en, hasta: en + frases, ...x }); en += frases; };
  mete('calienta', cal, { n: 'Calentamiento', di: 'Suave, para entrar en calor', f: sentado ? 'rr' : 'rrt' });
  for (let i = 0; i < n; i++) { mete('asalto', asalto, { num: i + 1, de: n, ...ASALTOS[i % 5] }); if (i < n - 1) mete('respiro', resp, { n: 'Respira', di: 'Respira con la bola' }); }
  mete('calma', calma, { n: 'Vuelta a la calma', di: 'Sube los brazos al coger aire' });
  return { ...c, fases, frases: en, t8, dura: en * t8 };
}
// Los golpes de una frase, según el nivel de ese momento (0 a 4)
export function frase(fase, num, nivel, sentado, azar) {
  if (fase.tipo === 'respiro' || fase.tipo === 'calma') return []; let tipo = fase.f[(num - fase.desde) % fase.f.length]; if (sentado && tipo === 't') tipo = 'a';
  const l = FRASES[tipo], q = Math.max(0, Math.min(l.length - 1, fase.tipo === 'calienta' ? 0 : Math.round(nivel))), gira = azar() < 0.5;
  return l[q].map(([b, k, m]) => ({ b, k, m: m === undefined ? null : gira ? 1 - m : m }));
}
