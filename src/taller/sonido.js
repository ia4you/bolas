// Sonidos del taller, fabricados al momento. La música del baile es la del juego de ejercicio, más suave.
import { tono, soplo, audio } from '../fitness/musica.js';
export { arrancar, pausar, paso as pasoMusica, volumenMusica } from '../fitness/musica.js';
const ya = (f) => (...x) => { const s = audio(); if (s) f(s.salida, s.t, ...x); };
export const son = {
  toque: ya((o, t) => tono(o, 660, 880, t, 0.1, 0.18, 'triangle')), coge: ya((o, t) => tono(o, 420, 640, t, 0.09, 0.2, 'triangle')), vuelve: ya((o, t) => tono(o, 520, 300, t, 0.14, 0.15, 'triangle')),
  pone: ya((o, t) => { soplo(o, t, 0.2, 0.18, 'bandpass', 900, 2600); [659, 880, 1175].forEach((f, i) => tono(o, f, f, t + 0.05 + i * 0.06, 0.22, 0.12, 'triangle')); }),
  pinta: ya((o, t) => { soplo(o, t, 0.22, 0.4, 'lowpass', 2400, 300); tono(o, 260, 720, t, 0.16, 0.2); tono(o, 784, 784, t + 0.13, 0.3, 0.1, 'triangle'); }),
  flota: ya((o, t) => tono(o, 180, 720, t, 0.9, 0.14)),
  // Habla inventada: una sílaba detrás de otra. voz va de 0 (grave) a 1 (aguda)
  habla: ya((o, t, silabas, voz) => { const f = 105 * 2 ** (voz * 1.75); for (let i = 0; i < silabas; i++) { const a = f * (0.92 + Math.random() * 0.24) * (i === silabas - 1 ? 1.12 : 1), q = t + i * 0.125; tono(o, a, a * (0.94 + Math.random() * 0.1), q, 0.115, 0.2, 'sawtooth', 700 + Math.random() * 1100 + voz * 500); tono(o, a * 2, a * 2, q, 0.1, 0.05, 'triangle'); } })
};
