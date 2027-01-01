// El hilo de una escena: decir frases una detrás de otra, esperar y cortar. Se cuenta con el reloj del juego: si te quitas las gafas, se para.
import { FRASES } from './guion.js';
import { son, habla, calla } from './sonido.js';
export function crearHilo(casa, E, alDecir) { let turno = 0; const esperas = [];
  const pausa = (s, n = turno) => new Promise((ok) => { esperas.push({ s, ok: () => ok(n === turno) }); });
  async function di(k, n = turno) { if (n !== turno) return false; const [q, texto, gesto] = FRASES[k]; E.hablando = true; alDecir?.(q, gesto); if (q === 'T') son.tomas(); E.frase = k; casa.di(q, texto); const d = await habla(k); if (n !== turno) return false; const si = await pausa(Math.max(d, 1.2) + (q === 'T' ? 0.5 : 0.35), n); if (si) { E.hablando = false; E.frase = null; casa.di(null); } return si; }
  async function seguido(...x) { const n = turno; for (const k of x) { if (typeof k === 'number') { if (!await pausa(k, n)) return false; } else if (typeof k === 'function') { if (n !== turno) return false; k(); } else if (!await di(k, n)) return false; } return n === turno; }
  const corta = () => { turno++; calla(); E.hablando = false; E.frase = null; casa.di(null); for (const f of esperas.splice(0)) f.ok(); };
  return { pausa, di, seguido, corta, get turno() { return turno; }, avanza(dt) { for (const f of [...esperas]) if ((f.s -= dt) <= 0) { esperas.splice(esperas.indexOf(f), 1); f.ok(); } } };
}
