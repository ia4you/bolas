// La música y los sonidos se fabrican al momento, sin archivos. La música sigue el reloj del juego, así que se para con él.
let a = null, salida, base, ruidoBuf;
export function arrancar() {
  if (a) { if (a.state === 'suspended') a.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; a = new C();
  const c = a.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; c.connect(a.destination); salida = a.createGain(); salida.gain.value = 0.7; salida.connect(c); base = a.createGain(); base.gain.value = 0.62; base.connect(c);
  ruidoBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export const audio = () => a && a.state === 'running' && { t: a.currentTime, salida, base };
export const pausar = (si) => { if (a) si ? a.suspend() : a.resume(); };
export function volumenMusica(v) { if (a) base.gain.setTargetAtTime(v, a.currentTime, 0.1); }
export function tono(d, f0, f1, cuando, dur, vol, tipo = 'sine', corte = 0) {
  const o = a.createOscillator(), g = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, cuando); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), cuando + dur);
  g.gain.setValueAtTime(0.0001, cuando); g.gain.linearRampToValueAtTime(vol, cuando + Math.min(0.012, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, cuando + dur);
  if (corte) { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = corte; o.connect(f).connect(g); } else o.connect(g); g.connect(d); o.start(cuando); o.stop(cuando + dur + 0.02);
}
export function soplo(d, cuando, dur, vol, tipo, f0, f1 = f0, Q = 0.8) {
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = ruidoBuf; f.type = tipo; f.Q.value = Q; f.frequency.setValueAtTime(f0, cuando); f.frequency.exponentialRampToValueAtTime(f1, cuando + dur);
  g.gain.setValueAtTime(vol, cuando); g.gain.exponentialRampToValueAtTime(0.0001, cuando + dur); s.connect(f).connect(g).connect(d); s.start(cuando, Math.random() * 0.5); s.stop(cuando + dur + 0.02);
}
// Cuatro acordes que dan vueltas; cada paso es una semicorchea
const ACORDES = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], hz = (m) => 440 * 2 ** ((m - 69) / 12), ARP = [0, 2, 1, 2, 0, 1, 2, 1], MELODIA = [76, 0, 74, 76, 0, 72, 0, 74, 76, 0, 79, 0, 76, 74, 72, 0];
// fuerza: 0 respirar, 1 calentar, 2 asalto, 3 asalto a tope
export function paso(n, dentro, fuerza, seg) {
  if (!a || a.state !== 'running') return; const t = a.currentTime + Math.max(0.005, dentro), k = n % 16, ac = ACORDES[Math.floor(n / 16) % 4], vuelta = Math.floor(n / 64);
  if (fuerza === 0) { if (k === 0) ac.forEach((m) => { tono(base, hz(m), hz(m), t, seg * 17, 0.1, 'triangle', 900); tono(base, hz(m + 12) * 1.003, hz(m + 12) * 1.003, t, seg * 17, 0.035, 'sine'); }); if (k % 8 === 4) tono(base, hz(ac[(n >> 3) % 3] + 24), hz(ac[(n >> 3) % 3] + 24), t, 1.2, 0.05); return; }
  if (k % 4 === 0) { tono(base, 150, 46, t, 0.22, 0.85); soplo(base, t, 0.012, 0.25, 'highpass', 2500); }
  if (k % 8 === 4) { soplo(base, t, 0.16, 0.42, 'bandpass', 1900, 1500, 0.9); soplo(base, t + 0.012, 0.1, 0.2, 'highpass', 3000); }
  if (k % 4 === 2) soplo(base, t, 0.07, 0.2, 'highpass', 8000); else if (fuerza > 1) soplo(base, t, 0.03, 0.07, 'highpass', 9500);
  if (k % 4 !== 0 || fuerza === 1) { if (k % 2 === 0) tono(base, hz(ac[0] - 24), hz(ac[0] - 24), t, seg * 1.7, 0.4, 'sawtooth', 420); }
  if (k === 0 || k === 6 || k === 11) ac.forEach((m) => tono(base, hz(m + 12), hz(m + 12), t, seg * 2.4, 0.055, 'sawtooth', fuerza > 2 ? 3200 : 1700));
  if (fuerza > 1 && k % 2 === 0) { const m = ac[ARP[(k / 2) % 8]] + 24; tono(base, hz(m), hz(m), t, seg * 1.8, 0.07, 'square', 2600); }
  if (fuerza > 1 && vuelta % 2 === 1 && MELODIA[k]) tono(base, hz(MELODIA[k]), hz(MELODIA[k]), t, seg * 2.6, 0.1, 'triangle');
  if (n % 64 > 59) soplo(base, t, 0.08, 0.2, 'bandpass', 1500 + (n % 4) * 500);
}
const ya = (f) => (...x) => { if (a && a.state === 'running') f(a.currentTime, ...x); };
export const son = {
  golpe: ya((t, f, bien) => { tono(salida, 170 - 60 * f, 48, t, 0.16 + 0.08 * f, 0.55 + 0.4 * f); soplo(salida, t, 0.05 + 0.05 * f, 0.4 + 0.4 * f, 'bandpass', 900 + 700 * f, 400); soplo(salida, t + 0.03, 0.22, 0.24, 'lowpass', 2600, 300); if (bien) tono(salida, 1318, 1318, t + 0.02, 0.16, 0.1, 'triangle'); }),
  mal: ya((t) => { tono(salida, 220, 150, t, 0.2, 0.22, 'triangle'); }), burla: ya((t) => { [0, 0.11, 0.22].forEach((q, i) => tono(salida, 520 - i * 60, 430 - i * 60, t + q, 0.09, 0.12, 'triangle')); }), boing: ya((t) => { tono(salida, 180, 620, t, 0.16, 0.35, 'triangle'); tono(salida, 620, 240, t + 0.15, 0.35, 0.25, 'triangle'); }),
  tronco: ya((t) => { tono(salida, 200, 70, t, 0.2, 0.6, 'triangle'); soplo(salida, t, 0.15, 0.4, 'lowpass', 1400, 300); }), agacha: ya((t) => { tono(salida, 440, 880, t, 0.18, 0.16, 'triangle'); }), toque: ya((t) => { tono(salida, 660, 880, t, 0.1, 0.2, 'triangle'); }),
  campana: ya((t) => { [0, 0.22].forEach((q) => { tono(salida, 1244, 1244, t + q, 0.9, 0.2, 'triangle'); tono(salida, 2093, 2093, t + q, 0.5, 0.08); }); }), cuenta: ya((t, si) => tono(salida, si ? 880 : 440, si ? 880 : 440, t, si ? 0.4 : 0.15, 0.22, 'triangle')), racha: ya((t) => [784, 988, 1175].forEach((f, i) => tono(salida, f, f, t + i * 0.06, 0.2, 0.13, 'triangle'))),
  tiron: ya((t, p) => { const f = 392 * 2 ** (Math.round(p * 7) * 2 / 12); tono(salida, f, f, t, 0.18, 0.2, 'triangle'); soplo(salida, t, 0.09, 0.2, 'bandpass', 700, 350); }), rebota: ya((t) => { tono(salida, 300, 190, t, 0.09, 0.3, 'triangle'); soplo(salida, t, 0.03, 0.25, 'highpass', 2500); }),
  piedra: ya((t, q) => { tono(salida, 140, 45, t, 0.16 + 0.06 * q, 0.5 + 0.2 * q); soplo(salida, t, 0.12 + 0.12 * q, 0.35 + 0.2 * q, 'bandpass', 1500, 420, 1.2); if (q > 1) soplo(salida, t + 0.05, 0.3, 0.25, 'lowpass', 1200, 200); }),
  gana: ya((t) => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tono(salida, f, f, t + i * 0.13, 0.4, 0.2, 'triangle')))
};
