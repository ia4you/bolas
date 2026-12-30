// El sonido del piano: grabaciones de un piano de cola (Salamander, de Alexander Holm, CC BY 3.0). Hay una nota grabada de cada tres; las de en medio se afinan desde la más cercana.
// Mientras se descargan, o si fallan, suena el piano fabricado de sonido.js.
import { audio } from '../fitness/musica.js';
import { son } from './sonido.js';
let notas = null, pedidas = false; const suenan = [];
export function traerCuerdas() {
  const s = audio(); if (pedidas || !s) return; pedidas = true; const C = s.base.context;
  fetch('libreria/piano/cuerdas.bin').then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(async (a) => {
    const n = new DataView(a).getUint32(0, true), L = JSON.parse(new TextDecoder().decode(new Uint8Array(a, 4, n))), M = [];
    for (const [m, o, l] of L) { const b = await C.decodeAudioData(a.slice(4 + n + o, 4 + n + o + l)), d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < 0.004) i++; M.push({ m, b, desde: Math.max(0, i / b.sampleRate - 0.002) }); } // sin el silencio del principio: la tecla responde al momento
    notas = M;
  }).catch((e) => { console.warn('Sin las grabaciones del piano', e); });
}
export const hayCuerdas = () => !!notas;
const calla = (x, t, d) => { x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(0, t, d); x.f.stop(t + d * 6); };
// m: la nota; v: con cuánta fuerza (0 a 1). Suena como con el pedal pisado: se apaga sola
export function cuerda(m, v = 0.5) {
  const s = audio(); if (!s) return; if (!notas) { traerCuerdas(); son.tecla(m, v); return; }
  const C = s.base.context, t = s.t, q = notas.reduce((a, b) => (Math.abs(b.m - m) < Math.abs(a.m - m) ? b : a)), f = C.createBufferSource(), g = C.createGain(), p = C.createBiquadFilter(); f.buffer = q.b; f.playbackRate.value = 2 ** ((m - q.m) / 12); p.type = 'lowpass'; p.frequency.value = Math.min(16000, 1100 + 11000 * v ** 1.3 + 440 * 2 ** ((m - 69) / 12) * 1.5); g.gain.value = 1.9 * v ** 1.4; f.connect(p); p.connect(g); let u = g; if (C.createStereoPanner) { u = C.createStereoPanner(); u.pan.value = (m - 64) / 44 * 0.45; g.connect(u); } u.connect(s.salida); f.start(t, q.desde);
  for (let i = suenan.length - 1; i >= 0; i--) if (suenan[i].m === m) { calla(suenan[i], t, 0.05); suenan.splice(i, 1); } const x = { m, f, g }; suenan.push(x); while (suenan.length > 26) calla(suenan.shift(), t, 0.08);
  f.onended = () => { const i = suenan.indexOf(x); if (i >= 0) suenan.splice(i, 1); u.disconnect(); };
}
