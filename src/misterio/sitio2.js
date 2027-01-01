// Escena 2: la habitación de Varela. Une el sitio, el espejo, Tomás y lo que pasa.
import * as THREE from 'three';
import { crearHabitacion, ESPEJO } from './habitacion.js';
import { crearReflejo } from './reflejo.js';
import { crearTomas } from './tomas.js';
import { crearEscena2 } from './escena2.js';
import { son } from './sonido.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), caja = (x, y, z, a, b, c) => new THREE.Box3().setFromCenterAndSize(V(x, y, z), V(a, b, c)), v1 = V();
export async function crearSitio2(M) {
  const cuarto = crearHabitacion(), tomas = crearTomas(), g = new THREE.Group(), { cabeza, mirada } = M; g.add(cuarto.g, tomas.G); cuarto.trueno = son.trueno; const yo = crearReflejo(M, cuarto);
  const COSAS = { copa: cuarto.copa, periodico: cuarto.periodico }, NOM = { copa: 'la copa', periodico: 'el periódico' }, BRAZO = V(-0.95, 0.62, -1.15), pTomas = new THREE.Box3();
  // [caja, nombre, desde dónde se mira, a qué distancia basta]
  const MIRA = { brazo: [caja(-0.95, 0.63, -1.2, 0.2, 0.18, 0.62), 'Mirar el brazo', V(-0.44, 0, -1.02), 1.05], reloj: [caja(1.36, 0.84, -2.16, 0.18, 0.2, 0.14), 'Un despertador', V(1.25, 0, -1.4), 1.25], billete: [caja(0.7, 0.77, -1.99, 0.2, 0.05, 0.14), 'Un billete de tren', V(0.7, 0, -1.4), 1.25], maleta: [caja(-1.36, 0.24, 0.08, 0.7, 0.52, 0.26), 'La maleta', V(-1.15, 0, 0.72), 1.5], armario: [caja(-2.38, 1.05, 1.35, 0.62, 2, 1.26), 'El armario', V(-1.55, 0, 1.3), 1.3], espejo: [caja(2.49, 1.55, ESPEJO.z, 0.06, 1.14, 0.92), 'El espejo', V(1.55, 0, ESPEJO.z), 1.4], puerta: [caja(0.5, 1.03, 2.58, 0.92, 2.04, 0.12), 'La puerta', V(0.62, 0, 1.72), 1.5] }, JUNTO = { copa: V(-0.2, 0, -1.4), periodico: V(1.0, 0, -1.4) };
  const MESILLA = caja(-0.48, 0.6, -2.13, 0.5, 0.12, 0.46), ESCRITORIO = caja(0.95, 0.74, -2.1, 1.24, 0.1, 0.54);
  const J = crearEscena2({ tomas, cuarto, di: M.di, ayuda: M.ayuda, acaba: M.acaba, puerta: () => { const L = Math.atan2(-mirada.x, -mirada.z); return v1.set(0.5, 1, 3.2).sub(cabeza).applyAxisAngle(V(0, 1, 0), -L).toArray(); } }), E = J.estado; let ojo = 0, ojoB = 0, ojoE = 0, visto = false;
  const S = { n: 2, g, cuarto, tomas, yo, escenaJ: J, COSAS, INICIO: [0.72, 1.55, 0.2], PORTADA: [0.9, 1.75, 0.3], centro: [0.9, 0.9], tapa: null, textoY: -0.56, sombra: cuarto.sombra, get fin() { return { t: 'Fin de la escena 2', l: ['Alguien escuchaba detrás de la puerta.', `Pistas en color: ${J.pistas} de 2`], b: [['Jugarla otra vez', 'otra'], ['Volver a la cocina', 'ir1']] }; },
    sePisa: (x, z) => x > -2.4 && x < 2.2 && z > -2.1 && z < 2.3 && !(x < -0.5 && z < 0.05) && !(x < -0.8 && z < 0.44) && !(x < 0.02 && z < -1.62) && !(x > 0.02 && z < -1.56) && !(x > 1.78 && Math.abs(z - ESPEJO.z) < 0.86) && !(x < -1.84 && z > 0.5) && Math.hypot(x - 1.98, z + 1.72) > 0.46,
    junto: (que) => JUNTO[que] || MIRA[que]?.[2], donde: (que) => COSAS[que]?.position || MIRA[que]?.[0].getCenter(v1),
    cajas() { const L = [], { lleva } = M, mete = (que, b, n, d) => L.push({ que, b, n, d }); if (E.fin || E.paso === 'abre') return L;
      for (const k in COSAS) if (!lleva) mete(k, caja(...COSAS[k].position.toArray(), ...(k === 'copa' ? [0.12, 0.2, 0.12] : [0.38, 0.1, 0.13])), `Coger ${NOM[k]}`, 1.3);
      for (const k in MIRA) { const [b, n, , d] = MIRA[k]; mete(k, b, k === 'puerta' ? (E.paso === 'pasos' ? 'Abrir la puerta' : 'Mirar la cerradura') : n, d); }
      if (lleva) mete('mesa', lleva.que === 'copa' ? MESILLA : ESCRITORIO, `Dejar ${NOM[lleva.que]}`, 9); if (tomas.fuerza > 0.3) { const p = tomas.G.position; mete('tomas', pTomas.set(V(p.x - 0.22, 0.6, p.z - 0.18), V(p.x + 0.22, 1.68, p.z + 0.18)), 'Preguntar a Tomás', 9); } return L; },
    rodeo: (a, b) => (a.x < -0.4 && a.z > -0.1 && b.z < -0.1) || (b.x < -0.6 && b.z > -0.1 && a.z < -0.1) ? V(-0.2, 0, 0.5) : null, // para no chocar con la esquina de la cama
    antes: () => false, usa: (que) => J.mira(que), cogida: (que) => { ojo = 0; J.cogida(que); }, pon: () => false, dejada: (que) => J.dejada(que), yema() {},
    enMano: (que, alto) => (que === 'copa' ? [alto ? 0.06 : 0.16, -0.13 - 0.05 * Math.max(0, 1 - ojo), -0.42, 0, 0.85] : [alto ? 0.14 : 0.28, -0.22, -0.62, 1.1]),
    coloca() { ojo = ojoB = ojoE = 0; visto = false; }, portada() { J.para(); S.coloca(); cuarto.pista('copa', 0); cuarto.pista('manga', 0); cuarto.cierra(); tomas.ya(); tomas.ven(0.15, -1.3, 0.1, 'calma'); },
    boca: () => tomas.boca,
    mover(dt, { lleva, lento }) { cuarto.mover(dt, cabeza, mirada, M.todo, lento); tomas.mover(dt); yo.mover(dt); if (E.paso === 'espera' || E.fin) return;
      const mira = (p, lejos, ang) => { v1.subVectors(p, cabeza); const l = v1.length(); return l < lejos && v1.dot(mirada) / l > ang; };
      // la copa: acercarla a los ojos. Si no, al rato vale con llevarla en la mano
      if (lleva?.que === 'copa') { ojo += dt * (M.xr.isPresenting ? (mira(cuarto.copa.position, 0.46, 0.72) ? 1 : 0.09) : 0.6); if (ojo > 0.9 && lleva.t > 1.2) J.deCerca(); }
      // volver a mirar el brazo de cerca también cuenta
      ojoB = E.brazo === 1 && !E.hablando && mira(BRAZO, 0.82, 0.9) ? ojoB + dt : 0; if (ojoB > 2.2) { ojoB = 0; J.manga(); }
      ojoE = !visto && !E.hablando && E.paso !== 'intro' && mira(v1.set(ESPEJO.x, 1.55, ESPEJO.z).clone(), 1.5, 0.8) ? ojoE + dt : 0; if (ojoE > 1) { visto = true; if (!E.vistas.has('espejo')) J.mira('espejo'); } } };
  return S;
}
