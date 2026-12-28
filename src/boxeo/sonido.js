// Sonidos del ring y la música. Las canciones son las CC0 de «A golpe de bola» (public/fitness/musica/LICENCIAS.md).
import { audio, tono, soplo, son as base, arrancar, pausar } from '../fitness/musica.js';
export { arrancar, pausar };
const ya = (f) => (...x) => { const s = audio(); if (s) f(s.t, s.salida, ...x); };
export const son = {
  ...base,
  guardia: ya((t, d, f) => { tono(d, 130, 60, t, 0.1, 0.35 + 0.2 * f, 'triangle'); soplo(d, t, 0.06, 0.35, 'bandpass', 600, 300); }),
  pintura: ya((t, d, f) => { soplo(d, t + 0.02, 0.18 + 0.12 * f, 0.3 + 0.25 * f, 'bandpass', 1900, 500, 1.4); tono(d, 420, 160, t + 0.03, 0.12, 0.12, 'sine'); }),
  viento: ya((t, d, f) => soplo(d, t, 0.2, 0.2 + 0.25 * f, 'bandpass', 500, 1600, 1.2)),
  carga: ya((t, d) => { tono(d, 160, 520, t, 0.7, 0.16, 'sawtooth', 1200); }),
  teDan: ya((t, d, f) => { tono(d, 110, 38, t, 0.3, 0.9); soplo(d, t, 0.14, 0.6 * f + 0.3, 'lowpass', 1300, 200); }),
  lento: ya((t, d) => { tono(d, 880, 220, t, 0.45, 0.2, 'triangle'); soplo(d, t, 0.5, 0.18, 'lowpass', 2400, 200); }),
  color: ya((t, d, n) => { const f = 523 * 2 ** ([0, 2, 4, 7, 9, 12, 14][n % 7] / 12); tono(d, f, f, t, 0.35, 0.22, 'triangle'); tono(d, f * 2, f * 2, t + 0.05, 0.3, 0.09); }),
  cae: ya((t, d) => { tono(d, 90, 30, t, 0.5, 0.9); soplo(d, t, 0.35, 0.5, 'lowpass', 700, 120); }),
  numero: ya((t, d, n) => tono(d, 330 + n * 18, 330 + n * 18, t, 0.18, 0.25, 'triangle')),
  gong: ya((t, d) => [0, 0.3, 0.6].forEach((q) => { [1046, 1571, 2210, 2870].forEach((f, i) => tono(d, f, f, t + q, 1.1 - i * 0.2, 0.17 - i * 0.035, 'triangle')); })),
  publico: ya((t, d, f) => { for (const [a, b, q] of [[700, 1100, 0.7], [1500, 2100, 1.1]]) soplo(d, t, 0.9 + f * 0.09, 0.12 + 0.2 * f, 'bandpass', a, b, q); for (let i = 0; i < 4 + f * 8; i++) { const h = 500 + Math.random() * 700; tono(d, h, h * (1.2 + Math.random() * 0.4), t + Math.random() * 0.5, 0.25 + Math.random() * 0.4, 0.018 + 0.012 * f, 'triangle'); } })
};
const TEMAS = { rufo: 'clase-media-3', greta: 'clase-fuerte-1', lula: 'clase-fuerte-2', sombra: 'clase-fuerte-4', fin: '5-meta' }, discos = {}; let suena = '', parada = false;
export function preparar(n) { if (!discos[n]) { const el = new Audio(`/fitness/musica/${TEMAS[n]}.mp3`); el.preload = 'auto'; el.loop = n !== 'fin'; discos[n] = { el, vol: null }; } return discos[n]; }
// '' para callarla. Se puede llamar en cada fotograma
export function musica(n, volumen = 0.75) {
  if (n !== suena) { const x = discos[suena]; if (x) x.el.pause(); suena = n; if (n) preparar(n).el.currentTime = 0; } if (!n || parada) return; const s = audio(), d = discos[n]; if (!s) return;
  if (!d.vol) { d.vol = s.base.context.createGain(); d.vol.gain.value = 0; s.base.context.createMediaElementSource(d.el).connect(d.vol).connect(s.base); } if (d.pide !== volumen) { d.pide = volumen; d.vol.gain.setTargetAtTime(volumen, s.t, 0.15); }
  if (d.el.paused && !d.el.ended && !d.va) { d.va = true; d.el.play().catch(() => {}).finally(() => { d.va = false; if (parada || suena !== n) d.el.pause(); }); }
}
export function pararMusica(si) { parada = si; if (si) discos[suena]?.el.pause(); }
export const oyendo = () => ({ suena, va: !!suena && !discos[suena].el.paused });
