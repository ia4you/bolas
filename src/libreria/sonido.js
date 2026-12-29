// Sonidos de la librería, fabricados al momento: acordes muy lentos, el agua y los grillos fuera, el fuego dentro.
import { audio, tono, soplo, arrancar, pausar } from '../fitness/musica.js';
export { arrancar, pausar };
const hz = (m) => 440 * 2 ** ((m - 69) / 12), ya = (f) => (...x) => { const s = audio(); if (s) f(s.t, s.salida, ...x); };
export const son = {
  roza: ya((t, d) => tono(d, 1240, 1240, t, 0.09, 0.03)),
  coge: ya((t, d) => { soplo(d, t, 0.3, 0.12, 'bandpass', 700, 1800, 1.1); tono(d, 196, 262, t, 0.3, 0.07, 'triangle'); }),
  abre: ya((t, d) => { soplo(d, t, 0.45, 0.16, 'bandpass', 2600, 900, 0.8); [60, 64, 67, 71, 74, 79].forEach((m, i) => { tono(d, hz(m), hz(m), t + 0.15 + i * 0.13, 2.2, 0.05, 'triangle', 2400); tono(d, hz(m + 12), hz(m + 12), t + 0.18 + i * 0.13, 1.5, 0.018); }); }),
  deja: ya((t, d) => { soplo(d, t, 0.25, 0.12, 'bandpass', 1500, 600, 0.9); tono(d, 120, 70, t + 0.9, 0.18, 0.2, 'triangle'); }),
  puerta: ya((t, d) => { tono(d, 90, 60, t, 0.25, 0.3, 'triangle'); soplo(d, t, 0.6, 0.12, 'lowpass', 900, 300); [72, 76, 79].forEach((m, i) => tono(d, hz(m), hz(m), t + 0.25 + i * 0.16, 1.4, 0.04)); })
};
const ACORDES = [[48, 55, 64, 71], [45, 52, 60, 67], [41, 53, 60, 69], [43, 55, 62, 69]]; let sig = 0, n = 0, chasca = 0, grillo = 0, ola = null;
// Se llama en cada fotograma
export function ambiente(sitio) {
  const s = audio(); if (!s) return; const { t, base } = s, C = base.context, dentro = sitio === 'dentro';
  if (!ola) { const b = C.createBuffer(1, C.sampleRate * 5, C.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = (v + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = v * 3.4; } for (let i = 0; i < 4000; i++) d[d.length - 4000 + i] = d[d.length - 4000 + i] * (1 - i / 4000) + d[i] * (i / 4000); const o = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(); o.buffer = b; o.loop = true; o.loopStart = 4000 / C.sampleRate; f.type = 'lowpass'; f.frequency.value = 520; g.gain.value = 0; o.connect(f).connect(g).connect(base); o.start(); ola = { f, g }; }
  ola.g.gain.setTargetAtTime(dentro ? 0.1 : 0.2 + 0.1 * Math.sin(t * 0.7) + 0.05 * Math.sin(t * 1.13), t, 0.3); ola.f.frequency.setTargetAtTime(dentro ? 260 : 560 + 180 * Math.sin(t * 0.7), t, 0.3);
  if (t > sig) { const a = ACORDES[n++ % 4]; sig = t + 8.5; a.forEach((m, i) => { for (const k of [1, 1.004]) { const o = C.createOscillator(), g = C.createGain(); o.type = 'sine'; o.frequency.value = hz(m) * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(i ? 0.03 : 0.05, t + 3.5 + i * 0.3); g.gain.linearRampToValueAtTime(0, t + 11); o.connect(g).connect(base); o.start(t); o.stop(t + 11.1); } }); if (n % 2) { const m = a[1 + n % 3] + 24; tono(base, hz(m), hz(m), t + 4.2, 3, 0.022); } }
  if (dentro && t > chasca) { chasca = t + 0.05 + Math.random() ** 2 * 0.9; soplo(base, t, 0.012 + Math.random() * 0.02, 0.05 + Math.random() * 0.13, 'bandpass', 1200 + Math.random() * 2600, 900, 2); }
  if (!dentro && t > grillo) { grillo = t + 1.6 + Math.random() * 2.6; const f = 3900 + Math.random() * 500; for (let i = 0; i < 4; i++) tono(base, f, f, t + i * 0.07, 0.045, 0.011); }
}
