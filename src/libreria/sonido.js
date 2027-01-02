// Sonidos de la librería, fabricados al momento: acordes muy lentos, el agua y los grillos fuera, el fuego dentro.
import { audio, tono, soplo, arrancar, pausar } from '../fitness/musica.js';
export { arrancar, pausar };
const hz = (m) => 440 * 2 ** ((m - 69) / 12), ya = (f) => { const g = (...x) => { const s = audio(); if (s) f(s.t, s.salida, ...x); }; g.f = f; return g; };
// el mismo sonido, pero más lejos y por un lado (de -1, izquierda, a 1, derecha)
export const sonEn = (n, fuerza, lado, ...x) => { const s = audio(); if (!s || fuerza < 0.02) return; const C = s.base.context, g = C.createGain(); g.gain.value = fuerza; let u = g; if (C.createStereoPanner) { u = C.createStereoPanner(); u.pan.value = lado; g.connect(u); } u.connect(s.salida); son[n].f(s.t, g, ...x); setTimeout(() => u.disconnect(), 5000); };
export const son = {
  roza: ya((t, d) => tono(d, 1240, 1240, t, 0.09, 0.03)),
  coge: ya((t, d) => { soplo(d, t, 0.3, 0.12, 'bandpass', 700, 1800, 1.1); tono(d, 196, 262, t, 0.3, 0.07, 'triangle'); }),
  abre: ya((t, d) => { soplo(d, t, 0.45, 0.16, 'bandpass', 2600, 900, 0.8); [60, 64, 67, 71, 74, 79].forEach((m, i) => { tono(d, hz(m), hz(m), t + 0.15 + i * 0.13, 2.2, 0.05, 'triangle', 2400); tono(d, hz(m + 12), hz(m + 12), t + 0.18 + i * 0.13, 1.5, 0.018); }); }),
  deja: ya((t, d) => { soplo(d, t, 0.25, 0.12, 'bandpass', 1500, 600, 0.9); tono(d, 120, 70, t + 0.9, 0.18, 0.2, 'triangle'); }),
  lanza: ya((t, d) => { soplo(d, t, 0.32, 0.1, 'bandpass', 900, 2600, 1.2); for (let i = 0; i < 9; i++) soplo(d, t + 0.1 + i * 0.07, 0.012, 0.035, 'bandpass', 3200, 2600, 3); }),
  carrete: ya((t, d) => { for (let i = 0; i < 15; i++) soplo(d, t + i * 0.055, 0.012, 0.045, 'bandpass', 3400, 2700, 3); }),
  salpica: ya((t, d, f) => { soplo(d, t, 0.12 + 0.4 * f, 0.08 + 0.2 * f, 'lowpass', 2600, 500); tono(d, 300 + 200 * (1 - f), 900, t + 0.02, 0.08, 0.05 + 0.05 * f); if (f > 0.3) for (let i = 0; i < 5; i++) tono(d, 500 + Math.random() * 700, 1300, t + 0.15 + Math.random() * 0.45, 0.05, 0.02); }),
  pica: ya((t, d) => { tono(d, 260, 620, t, 0.12, 0.13); [76, 81].forEach((m, i) => tono(d, hz(m), hz(m), t + 0.08 + i * 0.12, 0.7, 0.04, 'triangle')); }),
  // una cuerda de piano: varios armónicos que se apagan a distinto ritmo, y el golpe del macillo
  tecla: ya((t, d, m, v) => { const f = hz(m), L = Math.min(5, 5.2 * 2 ** ((48 - m) / 26)); [[1, 1, 1], [2, 0.42, 0.7], [3, 0.2, 0.5], [4.01, 0.12, 0.38], [5.03, 0.06, 0.28]].forEach(([k, a, l]) => { if (f * k < 7000) tono(d, f * k, f * k, t, L * l, 0.17 * v * a, 'sine'); }); tono(d, f * 1.003, f * 1.003, t, L * 0.8, 0.07 * v, 'sine'); soplo(d, t, 0.018, 0.05 * v, 'bandpass', 1500, 900, 1); }),
  siembra: ya((t, d) => { for (let i = 0; i < 8; i++) soplo(d, t + i * 0.05, 0.03, 0.06, 'bandpass', 2400 - i * 120, 1300, 1.4); tono(d, 330, 440, t + 0.35, 0.25, 0.05, 'triangle'); }),
  riega: ya((t, d) => { for (let i = 0; i < 26; i++) soplo(d, t + i * 0.055, 0.09, 0.028, 'bandpass', 1700 + Math.random() * 1900, 1000, 1.2); }),
  arranca: ya((t, d) => { soplo(d, t, 0.14, 0.14, 'lowpass', 1500, 400); [67, 72, 76].forEach((m, i) => tono(d, hz(m), hz(m), t + 0.08 + i * 0.1, 0.6, 0.05, 'triangle')); }),
  ladra: ya((t, d, n = 1) => { for (let i = 0; i < n; i++) { const q = t + i * 0.26, f = 330 + Math.random() * 60; tono(d, f, f * 0.55, q, 0.13, 0.13, 'sawtooth', 1300); tono(d, f * 1.5, f * 0.8, q, 0.1, 0.06, 'square', 1500); soplo(d, q, 0.1, 0.12, 'bandpass', 1100, 500, 1.2); } }),
  jadea: ya((t, d) => { for (let i = 0; i < 5; i++) { soplo(d, t + i * 0.25, 0.1, 0.035, 'bandpass', 1500, 1900, 1.3); soplo(d, t + 0.12 + i * 0.25, 0.1, 0.022, 'bandpass', 1000, 800, 1.3); } }),
  bosteza: ya((t, d) => { soplo(d, t, 0.9, 0.045, 'bandpass', 700, 1500, 1); tono(d, 520, 900, t + 0.45, 0.4, 0.012, 'triangle', 2000); tono(d, 900, 380, t + 0.85, 0.55, 0.016, 'triangle', 1800); soplo(d, t + 0.95, 0.7, 0.05, 'bandpass', 1300, 500, 1); }),
  gime: ya((t, d) => { tono(d, 620, 880, t, 0.22, 0.03, 'triangle', 2200); tono(d, 880, 640, t + 0.2, 0.3, 0.03, 'triangle', 2200); }),
  sacude: ya((t, d) => { for (let i = 0; i < 9; i++) soplo(d, t + i * 0.075, 0.05, 0.09, 'bandpass', 700 + (i % 2) * 500, 500, 1); }),
  olisquea: ya((t, d) => { for (let i = 0; i < 5; i++) soplo(d, t + i * 0.16, 0.07, 0.05, 'bandpass', 2300, 1500, 1.5); }),
  maulla: ya((t, d) => { const f = 560 + Math.random() * 90; tono(d, f, f * 1.45, t, 0.16, 0.06, 'sawtooth', 1900); tono(d, f * 1.45, f * 0.95, t + 0.14, 0.34, 0.06, 'sawtooth', 1500); }),
  resopla: ya((t, d) => { for (let i = 0; i < 9; i++) soplo(d, t + i * 0.045, 0.045, 0.12 * (1 - i / 12), 'lowpass', 700, 260, 1); }),
  relincha: ya((t, d) => { for (let i = 0; i < 9; i++) { const f = 1050 - i * 70; tono(d, f, f * 0.86, t + i * 0.085, 0.1, 0.045, 'sawtooth', 2200); } soplo(d, t + 0.7, 0.35, 0.07, 'lowpass', 900, 300); }),
  bala: ya((t, d) => { const f = 300 + Math.random() * 45; for (let i = 0; i < 11; i++) { const q = t + i * 0.062, v = Math.sin((i + 0.8) / 11.6 * Math.PI); tono(d, f * (1.04 - i * 0.012), f * (0.99 - i * 0.012), q, 0.075, 0.05 * v * (i % 2 ? 0.7 : 1), 'sawtooth', 1150); tono(d, f * 2.02, f * 1.98, q, 0.07, 0.014 * v, 'triangle', 1700); } }),
  corderito: ya((t, d) => { const f = 540 + Math.random() * 60; for (let i = 0; i < 8; i++) { const q = t + i * 0.055, v = Math.sin((i + 0.8) / 8.6 * Math.PI); tono(d, f * (1.05 - i * 0.012), f * (1 - i * 0.012), q, 0.066, 0.036 * v * (i % 2 ? 0.7 : 1), 'sawtooth', 1700); } }),
  cacarea: ya((t, d) => { let q = t; for (let i = 0, n = 2 + Math.floor(Math.random() * 4); i < n; i++) { const f = 380 + Math.random() * 90, u = i === n - 1 && Math.random() < 0.4; tono(d, f, f * (u ? 1.45 : 0.8), q, u ? 0.26 : 0.075, 0.05, 'sawtooth', 1250); soplo(d, q, 0.05, 0.03, 'bandpass', 1000, 700, 1.4); q += 0.16 + Math.random() * 0.14; } }),
  grazna: ya((t, d) => { for (const [k, f] of [[0, 250], [0.3, 215]]) { tono(d, f, f * 0.86, t + k, 0.2, 0.045, 'sawtooth', 700); tono(d, f * 2, f * 1.8, t + k, 0.16, 0.015, 'triangle', 1100); } soplo(d, t, 0.45, 0.03, 'bandpass', 900, 500, 1.2); }),
  // cada pajarillo tiene su canto: el petirrojo hace arabescos; el herrerillo, notas claras y un trino
  trino: ya((t, d, i = 0) => { let q = t; if (i % 2) { const f = 4300 + i * 160; for (let k = 0; k < 2 + Math.floor(Math.random() * 2); k++) { tono(d, f, f * 0.97, q, 0.13, 0.035); q += 0.17; } for (let k = 0; k < 9; k++) { tono(d, f * 0.76, f * 0.7, q, 0.045, 0.028); q += 0.055; } } else { for (let k = 0, n = 6 + Math.floor(Math.random() * 6); k < n; k++) { const f = 2300 + Math.random() * 2100 + i * 90, L = 0.05 + Math.random() * 0.12; tono(d, f, f * (0.75 + Math.random() * 0.5), q, L, 0.033); q += L + 0.02 + (Math.random() < 0.25 ? 0.12 : 0.01); } } }),
  lanzaPalo: ya((t, d) => { soplo(d, t, 0.34, 0.12, 'bandpass', 500, 1500, 1.1); }),
  cae: ya((t, d, f = 1) => { tono(d, 210, 120, t, 0.07, 0.12 * f, 'triangle'); soplo(d, t, 0.09, 0.06 * f, 'bandpass', 1700, 900, 1); }),
  // la ballena: notas largas y graves que suben y bajan, con un eco lejano
  ballena: ya((t, d, k = 1) => { let q = t; const f0 = 150 + Math.random() * 70; for (let i = 0, n = 2 + Math.floor(Math.random() * 2); i < n; i++) { const a = f0 * (0.8 + Math.random() * 0.7), b = a * (0.6 + Math.random() * 1.1), L = 1.1 + Math.random() * 1.1; for (const [e, v] of [[0, 1], [0.45, 0.35], [0.9, 0.14]]) { tono(d, a, b, q + e, L, 0.075 * v * k, 'sine'); tono(d, a * 2.01, b * 2.01, q + e, L * 0.8, 0.02 * v * k, 'triangle', 1400); } q += L * 0.8 + 0.15; } }),
  // cada planeta, una nota de campana
  planeta: ya((t, d, i = 0) => { const m = [60, 67, 64, 55, 69, 72, 76, 62][i % 8]; [[1, 0.09, 3], [2.01, 0.035, 2], [3.02, 0.016, 1.3]].forEach(([k, v, L]) => tono(d, hz(m) * k, hz(m) * k, t, L, v, 'sine')); tono(d, hz(m + 7), hz(m + 7), t + 0.18, 2.4, 0.03, 'sine'); }),
  escamas: ya((t, d) => { for (let i = 0; i < 6; i++) soplo(d, t + i * 0.045 + Math.random() * 0.02, 0.03, 0.05, 'highpass', 3800, 5200, 0.8); }),
  glup: ya((t, d) => { const f = 420 + Math.random() * 260; tono(d, f, f * 2.1, t, 0.06, 0.035); }),
  burbuja: ya((t, d) => { for (let i = 0, n = 1 + Math.floor(Math.random() * 3); i < n; i++) { const f = 330 + Math.random() * 380; tono(d, f, f * 1.7, t + i * 0.09 + Math.random() * 0.04, 0.05, 0.012); } }),
  nevera: ya((t, d, abre) => { soplo(d, t, abre ? 0.22 : 0.1, 0.1, 'lowpass', abre ? 900 : 500, 260); tono(d, abre ? 95 : 120, 62, t, 0.14, 0.2, 'triangle'); if (abre) for (let i = 0; i < 3; i++) tono(d, 2100 + i * 260, 2080 + i * 260, t + 0.14 + i * 0.06, 0.25, 0.01, 'sine'); }),
  chapa: ya((t, d) => { tono(d, 2300, 1500, t, 0.05, 0.07, 'triangle'); soplo(d, t + 0.02, 0.4, 0.13, 'highpass', 3000, 5200, 0.7); tono(d, 3100, 3000, t + 0.45, 0.2, 0.02, 'sine'); tono(d, 3500, 3400, t + 0.56, 0.16, 0.014, 'sine'); }),
  posa: ya((t, d) => { tono(d, 1900, 1850, t, 0.16, 0.03, 'sine'); tono(d, 210, 130, t, 0.08, 0.14, 'triangle'); }),
  trago: ya((t, d) => { tono(d, 190, 330, t, 0.09, 0.12, 'sine'); tono(d, 260, 170, t + 0.1, 0.08, 0.06, 'sine'); }),
  silba: ya((t, d) => { for (const [f, v] of [[1480, 0.02], [1866, 0.012]]) { tono(d, f * 0.8, f, t, 0.5, v, 'sine'); tono(d, f, f * 1.02, t + 0.4, 1.1, v, 'sine'); tono(d, f * 1.02, f * 0.85, t + 1.4, 0.5, v * 0.6, 'sine'); } soplo(d, t, 1.8, 0.018, 'highpass', 4200, 5200, 0.7); }), // la tetera, bajito
  echaTe: ya((t, d, k = 0) => { soplo(d, t, 0.14, 0.035, 'bandpass', 900 + 900 * k, 1100 + 1000 * k, 1.6); tono(d, 420 + 420 * k + Math.random() * 120, 560 + 520 * k, t, 0.05, 0.014); }),
  sorbe: ya((t, d) => { soplo(d, t, 0.32, 0.05, 'bandpass', 1500, 2700, 1.8); tono(d, 200, 300, t + 0.5, 0.08, 0.07, 'sine'); }),
  ah: ya((t, d) => { soplo(d, t + 0.35, 0.6, 0.09, 'bandpass', 1100, 650, 1.1); }),
  ventana: ya((t, d, abre) => { tono(d, abre ? 520 : 380, abre ? 760 : 300, t, 0.09, 0.05, 'triangle'); soplo(d, t + 0.05, 0.5, 0.06, 'bandpass', abre ? 700 : 1400, abre ? 1500 : 600, 1.2); if (abre) soplo(d, t + 0.3, 1.4, 0.05, 'bandpass', 900, 1500, 0.6); else tono(d, 170, 95, t + 0.62, 0.12, 0.14, 'triangle'); }),
  clic: ya((t, d) => { tono(d, 900, 700, t, 0.04, 0.06); }),
  chisporrotea: ya((t, d, f = 1) => { soplo(d, t, 0.3, 0.05 * f, 'highpass', 3600, 4600, 0.6); for (let i = 0; i < 5; i++) soplo(d, t + Math.random() * 0.3, 0.02, 0.07 * f, 'bandpass', 2600 + Math.random() * 3000, 2200, 3); }),
  muerde: ya((t, d) => { for (let i = 0; i < 4; i++) soplo(d, t + i * 0.09, 0.05, 0.12, 'bandpass', 1900 - i * 200, 900, 1.2); }),
  madera: ya((t, d) => { tono(d, 130, 80, t, 0.16, 0.22, 'triangle'); soplo(d, t + 0.05, 0.3, 0.07, 'lowpass', 700, 300); tono(d, 105, 70, t + 0.35, 0.18, 0.15, 'triangle'); }),
  pisa: ya((t, d, q) => { const r = Math.random(); if (q === 'tabla') { tono(d, 120 + r * 25, 75, t, 0.1, 0.13, 'triangle'); soplo(d, t, 0.06, 0.03, 'lowpass', 900, 400); } else for (let i = 0; i < (q === 'hojas' ? 4 : 2); i++) soplo(d, t + i * 0.035 + r * 0.02, 0.05 + r * 0.03, q === 'hojas' ? 0.05 : 0.028, 'bandpass', (q === 'hojas' ? 2600 : 1500) + Math.random() * 1500, 1100, 0.9); }),
  puerta: ya((t, d) => { tono(d, 90, 60, t, 0.25, 0.3, 'triangle'); soplo(d, t, 0.6, 0.12, 'lowpass', 900, 300); [72, 76, 79].forEach((m, i) => tono(d, hz(m), hz(m), t + 0.25 + i * 0.16, 1.4, 0.04)); })
};
const ACORDES = [[48, 55, 64, 71], [45, 52, 60, 67], [41, 53, 60, 69], [43, 55, 62, 69]]; let sig = 0, n = 0, chasca = 0, grillo = 0, ola = null;
let viento = null, pajaro = 0, gota = 0; const ruidoLento = (C) => { const b = C.createBuffer(1, C.sampleRate * 5, C.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = (v + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = v * 3.4; } for (let i = 0; i < 4000; i++) d[d.length - 4000 + i] = d[d.length - 4000 + i] * (1 - i / 4000) + d[i] * (i / 4000); return b; };
// Se llama en cada fotograma: cuánta agua, cuánto bosque y si vas en la barca
export function ambiente({ dentro = false, agua = 0, bosque = 0, barca = 0, fuego = 1, abierta = 0 }) {
  const s = audio(); if (!s) return; const { t, base } = s, C = base.context;
  if (!ola) { const b = ruidoLento(C), hilo = (tipo, f0) => { const o = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(); o.buffer = b; o.loop = true; o.loopStart = 4000 / C.sampleRate; f.type = tipo; f.frequency.value = f0; g.gain.value = 0; o.connect(f).connect(g).connect(base); o.start(0, Math.random() * 4); return { f, g }; }; ola = hilo('lowpass', 520); viento = hilo('bandpass', 1500); viento.f.Q.value = 0.5; }
  ola.g.gain.setTargetAtTime(dentro ? 0.08 + 0.09 * abierta * (1 + 0.4 * Math.sin(t * 0.7)) : agua * (0.2 + 0.09 * Math.sin(t * 0.7) + 0.05 * Math.sin(t * 1.13)), t, 0.3); ola.f.frequency.setTargetAtTime(dentro ? 260 + 280 * abierta : 560 + 180 * Math.sin(t * 0.7), t, 0.3); viento.g.gain.setTargetAtTime(dentro ? 0.1 * abierta * (0.7 + 0.3 * Math.sin(t * 0.23)) : (0.12 + 0.5 * bosque) * (0.6 + 0.3 * Math.sin(t * 0.23) + 0.2 * Math.sin(t * 0.41 + 1)), t, 0.6); viento.f.frequency.setTargetAtTime(1400 + 500 * Math.sin(t * 0.19), t, 0.6);
  if (t > sig) { const a = ACORDES[n++ % 4]; sig = t + 8.5 + (dentro ? 0 : 5); a.forEach((m, i) => { for (const k of [1, 1.004]) { const o = C.createOscillator(), g = C.createGain(), v = dentro ? 1 : 0.55; o.type = 'sine'; o.frequency.value = hz(m) * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((i ? 0.03 : 0.05) * v, t + 3.5 + i * 0.3); g.gain.linearRampToValueAtTime(0, t + 11); o.connect(g).connect(base); o.start(t); o.stop(t + 11.1); } }); if (n % 2) { const m = a[1 + n % 3] + 24; tono(base, hz(m), hz(m), t + 4.2, 3, 0.022); } }
  if (dentro && t > chasca) { chasca = t + 0.05 + Math.random() ** 2 * 0.9; soplo(base, t, 0.012 + Math.random() * 0.02, (0.05 + Math.random() * 0.13) * fuego, 'bandpass', 1200 + Math.random() * 2600, 900, 2); }
  if (!dentro && t > grillo) { grillo = t + 2.4 + Math.random() * 4; const f = 3900 + Math.random() * 500; for (let i = 0; i < 4; i++) tono(base, f, f, t + i * 0.07, 0.045, 0.007); }
  // un pájaro de vez en cuando, más cerca en el bosque
  if ((!dentro || abierta > 0.3) && t > pajaro) { if (pajaro) { const v = dentro ? 0.011 * abierta : 0.012 + 0.02 * bosque, m = 1700 + Math.random() * 900; let q = t; for (let i = 0, k = 3 + Math.floor(Math.random() * 4); i < k; i++) { const f = m * (0.8 + Math.random() * 0.55), L = 0.07 + Math.random() * 0.16; tono(base, f, f * (0.82 + Math.random() * 0.4), q, L, v); q += L + 0.03 + Math.random() * 0.09; } } pajaro = t + 4 + Math.random() * 9 - bosque * 2; }
  // el agua contra la madera
  if (barca && t > gota) { gota = t + 0.5 + Math.random() * 1.6 / (0.4 + barca); const f = 260 + Math.random() * 240; tono(base, f, f * 1.7, t, 0.09, 0.03 + 0.03 * Math.random()); soplo(base, t, 0.22, 0.03 + 0.03 * barca, 'lowpass', 900, 350); }
}
