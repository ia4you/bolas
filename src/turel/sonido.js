// Música y sonidos del Universo Turel, fabricados al momento.
import { tono, soplo, audio } from '../fitness/musica.js';
export { arrancar, pausar } from '../fitness/musica.js';
const hz = (m) => 440 * 2 ** ((m - 69) / 12), ACORDES = [[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64], [50, 57, 62, 65], [55, 58, 62, 67], [57, 61, 64, 69], [57, 61, 64, 67]];
const TEMA = { 0: [69, 5], 6: [67, 2], 8: [65, 6], 14: [62, 2], 16: [70, 5], 22: [69, 2], 24: [65, 8], 32: [72, 5], 38: [70, 2], 40: [69, 4], 44: [67, 4], 48: [67, 10], 60: [64, 4], 64: [74, 6], 70: [72, 2], 72: [69, 8], 80: [70, 4], 84: [67, 4], 88: [62, 8], 96: [73, 8], 104: [76, 8], 112: [73, 12] };
// fuerza: 0 calma, 1 acción, 2 jefe. Cada paso es una semicorchea
export function paso(n, dentro, fuerza, seg) {
  const s = audio(); if (!s) return; const t = s.t + Math.max(0.005, dentro), k = n % 16, ac = ACORDES[Math.floor(n / 16) % 8], b = s.base, nota = (m, d, v, tipo, corte) => tono(b, hz(m), hz(m), t, d, v, tipo, corte);
  if (k === 0) ac.forEach((m) => { nota(m, seg * 17, 0.06, 'sawtooth', fuerza ? 900 : 520); nota(m + 12.04, seg * 17, 0.028, 'triangle'); });
  const m = TEMA[n % 128]; if (m && (fuerza || Math.floor(n / 128) % 2)) { nota(m[0], seg * m[1] * 1.1, 0.11, 'sawtooth', 1500); nota(m[0] - 12, seg * m[1], 0.07, 'triangle'); }
  if (!fuerza) { if (k % 4 === 2) nota(ac[(n >> 2) % 4] + 24, 0.7, 0.035); return; }
  if (k % 2 === 0) nota(ac[0] - 12 + (k % 8 === 6 ? 12 : 0), seg * 1.6, 0.26, 'sawtooth', 380);
  if (k === 0 || k === 6 || k === 10) { tono(b, 120, 42, t, 0.24, 0.6); soplo(b, t, 0.06, 0.12, 'lowpass', 900, 200); }
  if (k === 4 || k === 12) soplo(b, t, 0.18, 0.24, 'bandpass', 1500, 900);
  if (fuerza > 1 && k % 2) soplo(b, t, 0.04, 0.09, 'highpass', 7000);
  if (fuerza > 1 && k % 4 === 0) nota(ac[(k >> 2) % 4] + 12, seg * 1.5, 0.06, 'square', 1800);
}
const ya = (f) => (...x) => { const s = audio(); if (s) f(s.salida, s.t, ...x); };
export const son = {
  dispara: ya((o, t, v = 1) => { tono(o, 900, 240, t, 0.2, 0.16 * v, 'triangle'); soplo(o, t, 0.08, 0.1 * v, 'bandpass', 2200, 700); }), carga: ya((o, t) => tono(o, 240, 520, t, 0.45, 0.05, 'triangle')),
  devuelve: ya((o, t) => { tono(o, 520, 1560, t, 0.16, 0.26, 'triangle'); soplo(o, t, 0.12, 0.4, 'bandpass', 2600, 1200); tono(o, 130, 60, t, 0.14, 0.4); }), para: ya((o, t) => { soplo(o, t, 0.1, 0.3, 'bandpass', 1500, 600); tono(o, 380, 300, t, 0.1, 0.14, 'triangle'); }),
  choque: ya((o, t) => { soplo(o, t, 0.3, 0.6, 'bandpass', 3200, 700, 1.4); tono(o, 740, 700, t, 0.3, 0.14, 'triangle'); tono(o, 110, 50, t, 0.22, 0.6); }), corta: ya((o, t, f = 1) => soplo(o, t, 0.16, 0.13 * f, 'bandpass', 500 + 400 * f, 1500, 1.2)),
  revienta: ya((o, t) => { tono(o, 210, 48, t, 0.24, 0.6); soplo(o, t, 0.3, 0.45, 'lowpass', 2400, 250); [784, 1175].forEach((f, i) => tono(o, f, f, t + 0.05 + i * 0.06, 0.18, 0.08, 'triangle')); }), rebota: ya((o, t) => { tono(o, 1200, 800, t, 0.12, 0.2, 'triangle'); }),
  dolor: ya((o, t) => { tono(o, 200, 70, t, 0.35, 0.5, 'triangle'); soplo(o, t, 0.3, 0.4, 'lowpass', 900, 200); }), levanta: ya((o, t) => { tono(o, 180, 560, t, 0.5, 0.16, 'triangle'); tono(o, 271, 840, t, 0.5, 0.07); }), lanza: ya((o, t) => { soplo(o, t, 0.35, 0.4, 'bandpass', 500, 2200); tono(o, 560, 160, t, 0.3, 0.15, 'triangle'); }),
  aviso: ya((o, t) => { tono(o, 660, 660, t, 0.1, 0.12, 'triangle'); tono(o, 880, 880, t + 0.11, 0.14, 0.12, 'triangle'); }), risa: ya((o, t) => [0, 0.13, 0.26, 0.39].forEach((q, i) => tono(o, 240 - i * 22, 180 - i * 20, t + q, 0.11, 0.24, 'sawtooth', 700))), toque: ya((o, t) => tono(o, 660, 880, t, 0.1, 0.2, 'triangle')),
  premio: ya((o, t) => [784, 988, 1175].forEach((f, i) => tono(o, f, f, t + i * 0.07, 0.22, 0.14, 'triangle'))), gana: ya((o, t) => [62, 65, 69, 74, 69, 74, 77].forEach((m, i) => tono(o, hz(m), hz(m), t + i * 0.15, 0.5, 0.2, 'triangle'))), pierde: ya((o, t) => [62, 58, 57, 50].forEach((m, i) => tono(o, hz(m), hz(m), t + i * 0.24, 0.5, 0.18, 'triangle')))
};
