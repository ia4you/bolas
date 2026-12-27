// Las canciones: una por tramo en la carrera y una por asalto en la clase; al terminar, siempre la de la meta.
// Son grabaciones con licencia CC0 (de dónde sale cada una: public/fitness/musica/LICENCIAS.md)
import { audio } from './musica.js';
const LISTA = ['1-salida', '2-cien', '3-mitad', '4-final', '5-meta'], META = LISTA.length - 1;
const pistas = []; let suena = -1, parada = false;
const pista = (i) => { if (!pistas[i]) { const el = new Audio(`/fitness/musica/${LISTA[i]}.mp3`); el.preload = 'auto'; el.loop = i !== META; pistas[i] = { el, vol: null, pide: false, calla: 0 }; } return pistas[i]; };
export const prepararCanciones = () => LISTA.forEach((_, i) => pista(i));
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
  if (n >= 0) pista(n);
  if (n !== suena) { if (pistas[suena]) callar(pistas[suena]); suena = n; const p = pistas[n]; if (p) { clearTimeout(p.calla); p.el.pause(); p.el.currentTime = 0; } }
  if (pistas[n] && !parada) tocar(pistas[n]);
}
export function pararCancion(si) { parada = si; const p = pistas[suena]; if (p) si ? p.el.pause() : tocar(p); if (si) soltar(0.02); }

// ---------- La clase: los golpes van con la canción ----------
// Cada archivo empieza justo en el primer golpe de un compás y lleva el pulso exacto de su intensidad (INTENSIDAD en rutina.js).
// Aquí se cuida de que el reloj del juego y lo que se oye no se separen nunca.
const CUANTAS = 4, crudos = {}; let abiertas = {}, fuente = null, puesta = '', ultimo = -9;
const traer = (c) => (crudos[c] ||= fetch(`/fitness/musica/${c}.mp3`).then((r) => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(() => { delete crudos[c]; return null; }));
export function prepararClase(intensidad, todas) { for (let i = 1; i <= (todas ? CUANTAS : 1); i++) traer(`clase-${intensidad}-${i}`); }
function abrir(c, ctx) { if (abiertas[c]) return abiertas[c]; const x = abiertas[c] = { audio: null }; traer(c).then((d) => d && ctx.decodeAudioData(d.slice(0))).then((a) => { if (a) x.audio = a; else setTimeout(() => { delete abiertas[c]; }, 2000); }).catch(() => {}); return x; }
function soltar(seg = 0.12) { if (!fuente) return; const { nodo, vol } = fuente, t = vol.context.currentTime; vol.gain.cancelScheduledValues(t); vol.gain.setTargetAtTime(0, t, seg / 3); nodo.stop(t + seg * 2); fuente = null; }
export function callarClase() { soltar(); abiertas = {}; puesta = ''; }
// En cada fotograma: qué canción toca y por qué segundo va. Devuelve cuánto hay que mover el reloj del juego para ir con lo que se oye
export function cancionClase(intensidad, n, seg) {
  const s = audio(); if (!s || parada) return 0; const ctx = s.base.context, nombre = (k) => `clase-${intensidad}-${k % CUANTAS + 1}`, c = nombre(n);
  if (puesta !== c) { soltar(); puesta = c; ultimo = -9; const deja = {}; for (const x of [c, nombre(n + 1)]) if (abiertas[x]) deja[x] = abiertas[x]; abiertas = deja; } // solo dos canciones abiertas a la vez
  const { audio: disco } = abrir(c, ctx), tarda = Math.min(0.2, ctx.outputLatency || 0); if (seg > 8) abrir(nombre(n + 1), ctx); if (!disco) return 0;
  if (fuente) { const va = s.t - fuente.t0 - tarda - seg; if (Math.abs(va) < 0.25) return va; if (s.t - ultimo < 1) return 0; soltar(0.05); }
  if (seg >= disco.duration - 0.1) return 0; ultimo = s.t; const en = s.t + 0.03, desde = Math.max(0, seg + 0.03 + tarda), nodo = ctx.createBufferSource(), vol = ctx.createGain(); nodo.buffer = disco; nodo.connect(vol).connect(s.base); vol.gain.setValueAtTime(0, en); vol.gain.linearRampToValueAtTime(1, en + 0.01); nodo.start(en, desde); fuente = { nodo, vol, t0: en - desde, c }; return 0;
}
export const cualSuena = () => ({ suena, clase: fuente && { c: fuente.c, seg: fuente.vol.context.currentTime - fuente.t0, tarda: fuente.vol.context.outputLatency }, abiertas: Object.keys(abiertas), pistas: pistas.map((p) => ({ va: !p.el.paused, t: p.el.currentTime, vol: p.vol ? p.vol.gain.value : 0 })) });
export const FIN = META;
