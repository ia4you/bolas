// Las canciones de la carrera: una por tramo, y la última al cruzar la meta. Son grabaciones con licencia CC0 (de dónde sale cada una: public/fitness/musica/LICENCIAS.md)
import { audio } from './musica.js';
const LISTA = ['1-salida', '2-cien', '3-mitad', '4-final', '5-meta'], META = LISTA.length - 1;
let pistas = null, suena = -1, parada = false;
export function prepararCanciones() {
  if (pistas) return; pistas = LISTA.map((n, i) => { const el = new Audio(`/fitness/musica/${n}.mp3`); el.preload = 'auto'; el.loop = i !== META; return { el, vol: null, pide: false, calla: 0 }; });
}
function tocar(p) {
  const s = audio(); if (!s || p.pide || !p.el.paused || p.el.ended) return;
  if (!p.vol) { p.vol = s.base.context.createGain(); s.base.context.createMediaElementSource(p.el).connect(p.vol).connect(s.base); }
  p.vol.gain.cancelScheduledValues(s.t); p.vol.gain.setTargetAtTime(1, s.t, 0.02); p.pide = true; p.el.play().catch(() => {}).finally(() => { p.pide = false; if (parada || pistas[suena] !== p) p.el.pause(); });
}
function callar(p) {
  if (!p.vol) return; const ahora = p.vol.context.currentTime; p.vol.gain.cancelScheduledValues(ahora); p.vol.gain.setTargetAtTime(0, ahora, 0.12); clearTimeout(p.calla); p.calla = setTimeout(() => p.el.pause(), 600);
}
// Se puede llamar en cada fotograma: solo cambia cuando toca otra. -1 = silencio
export function cancion(n) {
  if (n >= 0) prepararCanciones(); if (!pistas) return;
  if (n !== suena) { if (pistas[suena]) callar(pistas[suena]); suena = n; const p = pistas[n]; if (p) { clearTimeout(p.calla); p.el.pause(); p.el.currentTime = 0; } }
  if (pistas[n] && !parada) tocar(pistas[n]);
}
export function pararCancion(si) { parada = si; const p = pistas && pistas[suena]; if (p) si ? p.el.pause() : tocar(p); }
export const cualSuena = () => ({ suena, pistas: pistas && pistas.map((p) => ({ va: !p.el.paused, t: p.el.currentTime, vol: p.vol ? p.vol.gain.value : 0 })) });
export const FIN = META;
