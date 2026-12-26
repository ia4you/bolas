// Música tranquila de club y sonidos de cartas y bolas, fabricados al momento.
import { tono, soplo, audio } from '../fitness/musica.js';
export { arrancar, pausar } from '../fitness/musica.js';
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
// Cada compás: bajo (cuatro notas que caminan) y acorde
const VUELTA = [[[38, 41, 45, 44], [60, 65, 69, 76]], [[43, 47, 50, 49], [59, 65, 69, 76]], [[36, 40, 43, 42], [59, 64, 67, 74]], [[41, 45, 48, 47], [57, 60, 64, 67]], [[47, 50, 53, 51], [57, 62, 65, 69]], [[40, 44, 47, 46], [56, 62, 67, 71]], [[45, 48, 52, 51], [55, 60, 64, 71]], [[45, 43, 41, 39], [55, 61, 64, 70]]];
const FRASE = { 4: 76, 7: 74, 10: 72, 22: 71, 26: 74, 36: 76, 39: 79, 42: 76, 54: 72, 58: 69, 68: 69, 71: 72, 74: 74, 86: 71, 90: 68, 100: 72, 103: 71, 106: 69 };
// Cada paso es una corchea con balanceo; seg es lo que dura
export function paso(n, dentro, seg) {
  const s = audio(); if (!s) return; const k = n % 8, t = s.t + Math.max(0.005, dentro) + (k % 2 ? seg * 0.3 : 0), c = Math.floor(n / 8), [bajo, ac] = VUELTA[c % 8], b = s.base, nota = (m, d, v, tipo, corte) => tono(b, hz(m), hz(m), t, d, v, tipo, corte);
  if (k % 2 === 0) nota(bajo[k / 2], seg * 1.9, 0.3, 'triangle', 500);
  if (k === 0 || k === 3) ac.forEach((m) => nota(m, k ? seg * 1.2 : seg * 3.4, 0.032, 'triangle', 1500));
  if (k === 2 || k === 6) soplo(b, t, 0.05, 0.05, 'highpass', 7000); if (k % 2 === 0 || k === 3 || k === 7) soplo(b, t, 0.09, 0.022, 'highpass', 5200);
  const m = Math.floor(c / 8) % 2 && FRASE[n % 64 * 2 - (n % 2)]; if (m) nota(m, seg * 2.2, 0.06, 'sine');
}
const ya = (f) => (...x) => { const s = audio(); if (s) f(s.salida, s.t, ...x); };
export const son = {
  carta: ya((o, t) => { soplo(o, t, 0.09, 0.22, 'bandpass', 2600, 5200, 0.7); soplo(o, t + 0.09, 0.03, 0.12, 'lowpass', 1400, 500); }),
  voltea: ya((o, t) => { soplo(o, t, 0.05, 0.25, 'bandpass', 1800, 4200); tono(o, 210, 130, t + 0.03, 0.05, 0.12); }),
  baraja: ya((o, t) => { for (let i = 0; i < 16; i++) soplo(o, t + i * 0.034, 0.03, 0.13 + 0.05 * Math.sin(i), 'bandpass', 2200 + i * 90, 3800); }),
  bola: ya((o, t, v = 1) => { const f = 1500 + Math.random() * 700; tono(o, f, f * 0.96, t, 0.09, 0.13 * v, 'triangle'); tono(o, f * 2.4, f * 2.3, t, 0.04, 0.05 * v); }),
  coge: ya((o, t) => tono(o, 620, 930, t, 0.07, 0.14, 'triangle')), toque: ya((o, t) => tono(o, 660, 880, t, 0.1, 0.2, 'triangle')),
  turno: ya((o, t) => { tono(o, 784, 784, t, 0.16, 0.14, 'triangle'); tono(o, 1047, 1047, t + 0.13, 0.26, 0.14, 'triangle'); }),
  nudillos: ya((o, t) => [0, 0.13].forEach((q) => { tono(o, 190, 110, t + q, 0.06, 0.35); soplo(o, t + q, 0.03, 0.2, 'lowpass', 900, 300); })),
  deja: ya((o, t) => { soplo(o, t, 0.16, 0.18, 'bandpass', 2400, 800); tono(o, 300, 200, t, 0.16, 0.08, 'triangle'); }),
  sube: ya((o, t) => [523, 659].forEach((f, i) => tono(o, f, f, t + i * 0.07, 0.14, 0.1, 'triangle'))),
  gana: ya((o, t) => [60, 64, 67, 72, 76].forEach((m, i) => tono(o, hz(m + 7), hz(m + 7), t + i * 0.09, 0.4, 0.16, 'triangle'))), pierde: ya((o, t) => [67, 64, 60].forEach((m, i) => tono(o, hz(m), hz(m), t + i * 0.2, 0.4, 0.12, 'triangle')))
};
