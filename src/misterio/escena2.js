// Lo que pasa en la escena 2, la habitación: registrar a tu ritmo, distinguir lo que importa y oír pasos en el pasillo.
import { son } from './sonido.js';
import { crearHilo } from './hilo.js';
import { resuelto } from './caso.js';
// casa: di, ayuda, acaba, tomas, cuarto (pista(cuál, k), abre, cierra), puerta() (dónde está respecto a tu cabeza)
export function crearEscena2(casa) {
  const { tomas: T, cuarto: K } = casa, E = { paso: 'espera', t: 0, avisos: 0, hablando: false, frase: null, fin: false, copa: false, brazo: 0, clave: false, vistas: new Set() }, H = crearHilo(casa, E), { di, seguido, corta } = H, rojo = { copa: 0, manga: 0 }; let cuenta = 0, hablado = false;
  const va = (p) => { E.paso = p; E.t = 0; E.avisos = 0; }, AYUDA = { busca: 'Registra la habitación. Apunta a lo que te llame la atención.', copa: 'Acércate la copa a los ojos y mírala.', sigue: 'Puedes seguir mirando lo que quieras.', pasos: 'Ve a la puerta y ábrela.' };
  const libre = () => { if (E.paso === 'intro') { corta(); va('busca'); casa.ayuda(AYUDA.busca); } else corta(); };
  const tras = () => { if (E.paso !== 'sigue') return; if (!hablado && E.vistas.size >= 3) { hablado = true; seguido(1.2, 'once', 0.3, 'duermo').then((si) => { if (si) tras(); }); return; } if (!cuenta && E.vistas.size >= 5) cuenta = E.brazo === 1 ? 16 : 7; };
  const yo = { estado: E, AYUDA, get pistas() { return (E.copa ? 1 : 0) + (E.brazo > 1 ? 1 : 0); },
    empieza() { corta(); va('intro'); Object.assign(E, { fin: false, copa: false, brazo: 0, clave: false }); E.vistas.clear(); cuenta = rojo.copa = rojo.manga = 0; hablado = false; K.pista('copa', 0); K.pista('manga', 0); K.cierra(); T.ya(); casa.ayuda('');
      seguido(2, 'entra', 0.7, () => T.ven(0.32, -1.2, 0, 'calma'), 1.3, 'odio', 0.7, 'crei', 1, 'mira').then((si) => { if (si) { va('busca'); casa.ayuda(AYUDA.busca); } }); },
    async mira(que) { if (E.clave || E.fin || E.paso === 'abre') return; if (que === 'puerta') { if (E.paso === 'pasos') return yo.abre(); que = 'cerradura'; } if (que === 'tomas') return yo.pista(); if (que === 'brazo' && E.brazo === 1) return yo.manga(); if (que === 'brazo' && !E.brazo) E.brazo = 1;
      libre(); E.vistas.add(que); E.t = 0; if (await di(que)) tras(); },
    async manga() { if (E.brazo !== 1 || E.clave) return; libre(); E.brazo = 2; E.clave = true; E.vistas.add('manga'); rojo.manga = 0.001; son.pista(); casa.ayuda(''); T.ven(0.15, -0.75, -0.9, 'piensa', 0.8); const si = await seguido(1.5, 'manga', 1.8); E.clave = false; if (si) { E.t = 0; if (AYUDA[E.paso]) casa.ayuda(AYUDA[E.paso]); tras(); } },
    async cogida(que) { if (que !== 'copa') return yo.mira(que); if (E.copa || E.clave || E.fin) return; libre(); va('copa'); E.vistas.add('copa'); casa.ayuda(AYUDA.copa); await seguido('copa1', 0.2, 'copa2'); },
    dejada(que) { if (que === 'copa' && E.paso === 'copa' && !E.clave) { corta(); va('busca'); casa.ayuda(AYUDA.busca); } },
    async deCerca() { if (E.copa || E.clave || E.paso !== 'copa') return; corta(); E.copa = true; E.clave = true; rojo.copa = 0.001; son.pista(); casa.ayuda(''); const si = await seguido(1.1, 'copa3', 0.5, ...(resuelto(1)?.sueno ? ['sueno2', 0.5] : []) /* solo si la cocinera te lo contó */, 'copa4', 0.6); E.clave = false; if (si) { va('sigue'); casa.ayuda(AYUDA.sigue); tras(); } },
    oye() { corta(); va('pasos'); cuenta = 0; casa.ayuda(''); son.pasos(casa.puerta()); T.ven(1.42, 1.72, 0.25, 'senala', 1, true); seguido(2.9, 'pasos').then((si) => { if (si) casa.ayuda(AYUDA.pasos); }); },
    async abre() { corta(); va('abre'); casa.ayuda(''); son.abre(); K.abre(); if (!await seguido(3, 'nadie', 1.3, 'habia', 2.2)) return; va('fin'); E.fin = true; casa.acaba(); },
    pista() { if (E.hablando || E.clave) return; const k = { busca: ['bebio', 'cama', 'mesilla'][Math.min(2, E.avisos)], copa: 'copa2', sigue: 'sigue', pasos: 'puerta' }[E.paso]; if (!k) return; if (E.paso === 'busca' && E.avisos) T.ven(0.32, -1.5, 0.3, E.avisos > 1 ? 'senala' : 'calma', 1, true); E.avisos++; di(k); casa.ayuda(AYUDA[E.paso]); },
    mover(dt) { H.avanza(dt); for (const k in rojo) if (rojo[k] && rojo[k] < 1) { const r = rojo[k] = Math.min(1, rojo[k] + dt / 1.8); K.pista(k, r * r * (3 - 2 * r)); } if (E.hablando || E.clave) return; E.t += dt; if (cuenta && E.paso === 'sigue' && (cuenta -= dt) <= 0) return yo.oye(); if (E.paso === 'sigue' && E.t > 55) return yo.oye();
      const A = { busca: [28, 50, 72], copa: [14, 30], pasos: [16, 34] }[E.paso]; if (A && E.t > (A[E.avisos] ?? A.at(-1) + 30 * (E.avisos - A.length + 1))) { const a = E.t; yo.pista(); E.t = a; } },
    para() { corta(); va('espera'); } };
  return yo;
}
