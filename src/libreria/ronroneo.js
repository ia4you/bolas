// El ronroneo del gato: seguido, echando y tomando aire. Un ronroneo de verdad es tan grave que los altavoces de las gafas no lo dan: aquí cada latido lleva también tonos medios (300-1500 Hz).
import { audio } from '../fitness/musica.js';
export function onda(sr) { // una respiración entera, para repetirla sin que se note el corte
  const T = 2.9, n = Math.round(T * sr), d = new Float32Array(n), al = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), golpe = (t0, v, k) => { const i0 = Math.round(t0 * sr), L = Math.round(0.055 * sr), R = [[95, 0.55, 60], [205, 0.7, 75], [390, 0.75, 95], [640, 0.5, 120], [1050, 0.26, 150], [1600, 0.1, 190]].map(([f, a, q]) => [f * k * (0.97 + 0.06 * al()) * 2 * Math.PI, a * (0.8 + 0.4 * al()), q]); let r = 0; for (let i = 0; i < L; i++) { const t = i / sr; let x = 0; for (const [w, a, q] of R) x += a * Math.sin(w * t) * Math.exp(-q * t); r += 0.35 * (al() * 2 - 1 - r); x += 0.5 * r * Math.exp(-70 * t); d[(i0 + i) % n] += v * x * Math.min(1, t * 700); } };
  for (const [a, b, hz, v, k] of [[0.02, 1.5, 25, 1, 1], [1.62, 2.8, 27.5, 0.72, 1.13]]) { const N = Math.round((b - a) * hz); for (let i = 0; i < N; i++) { const u = (i + 0.5) / N; golpe(a + (i + 0.12 * al()) / hz, v * Math.min(1, Math.sin(u * Math.PI) * 1.9) * (0.85 + 0.3 * al()), k); } }
  let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); return d.map((x) => x / m * 0.8);
}
let nodo = null;
export const ronroneo = { fuerza: 0 }; // cuánto suena ahora (para las pruebas)
// fuerza de 0 a 1; lado de -1 (izquierda) a 1. Se llama en cada paso
export function ronronea(fuerza, lado) {
  ronroneo.fuerza = fuerza; const s = audio(); if (!s) return; const C = s.base.context; if (nodo && nodo.C !== C) nodo = null;
  if (!nodo) { if (fuerza < 0.02) return; const w = onda(C.sampleRate), b = C.createBuffer(1, w.length, C.sampleRate); b.getChannelData(0).set(w); const o = C.createBufferSource(), g = C.createGain(), p = C.createStereoPanner ? C.createStereoPanner() : null; o.buffer = b; o.loop = true; g.gain.value = 0; o.connect(g); if (p) { g.connect(p); p.connect(s.salida); } else g.connect(s.salida); o.start(); nodo = { C, g, p }; }
  nodo.g.gain.setTargetAtTime(fuerza < 0.02 ? 0 : fuerza * 0.62, s.t, 0.18); nodo.p?.pan.setTargetAtTime(lado, s.t, 0.1);
}
