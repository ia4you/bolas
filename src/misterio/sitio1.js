// Escena 1: la cocina con Remedios. Une el sitio, la gente y lo que pasa, y le dice al hilo (main.js) por dónde se anda y qué se puede usar.
import * as THREE from 'three';
import { crearCocina, MESA } from './cocina.js';
import { crearRemedios } from './remedios.js';
import { crearTomas } from './tomas.js';
import { crearEscena } from './escena.js';
import { son } from './sonido.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), entre = (x, z, a, b, c, d) => x > a && x < b && z > c && z < d, CUERPO = 0.24, v1 = V(), v2 = V(), v3 = V(), q1 = new THREE.Quaternion();
export async function crearSitio1(M) { // M: lo que presta el hilo (cabeza, fundir, di, ayuda, acaba, enSitio, lleva…)
  const cocina = crearCocina(), remedios = await crearRemedios(), tomas = crearTomas(), g = new THREE.Group(), { cabeza } = M; g.add(cocina.g, remedios.G, tomas.G); cocina.trueno = son.trueno;
  const cajaR = new THREE.Box3(), DE_PIE_R = [-0.62, -1.2, 0.2], SENTADA = [-0.45, -0.98, 0.12]; let sentada = false, botaMesa = false, somT = 0;
  const sienta = (si) => { sentada = si; const [x, z, gi] = si ? SENTADA : DE_PIE_R; remedios.G.position.set(x, 0, z); remedios.G.rotation.y = remedios.giro = gi; cajaR.set(V(x - 0.34, 0.1, z - 0.28), V(x + 0.34, si ? 1.36 : 1.72, z + 0.3)); }; sienta(false);
  const COSAS = { bota: cocina.botaA, vaso: cocina.vaso, rodillo: cocina.rodillo }, NOM = { bota: 'la bota', vaso: 'el vaso', rodillo: 'el rodillo' }, JUNTO = { bota: V(1.5, 0, -0.72), vaso: V(0.62, 0, 0.3), rodillo: V(-0.42, 0, 0.48) }, MB = V(0.14, MESA.y + 0.002, -0.3);
  const caja = new THREE.Box3(), pMesa = new THREE.Box3(V(MESA.x - 0.75, 0.66, MESA.z - 0.4), V(MESA.x + 0.75, 0.86, MESA.z + 0.4)), pOlla = new THREE.Box3(V(-1.6, 0.92, -2.25), V(-0.72, 1.28, -1.75)), pBotas = new THREE.Box3(V(1.9, 0, -1.68), V(2.34, 0.42, -1.06)), pTomas = new THREE.Box3();
  const J = crearEscena({ remedios, tomas, cocina, fundir: M.fundir, di: M.di, ayuda: M.ayuda, sienta, acaba: M.acaba, deFrente() { if (cabeza.z < 0.3 || Math.abs(cabeza.x + 0.3) > 0.7) { M.enSitio(-0.15, 0.62, 0.17); M.sigue.a = 0.17; } if (!M.xr.isPresenting) M.giraHacia.y = M.vista.y = -0.24; }, /* a oscuras, te deja al otro lado de la mesa, delante de ella */ lado: () => (cabeza.x - remedios.G.position.x > 0 ? 1 : -1) }), E = J.estado;
  const S = { n: 1, g, cocina, remedios, tomas, escenaJ: J, COSAS, INICIO: [0.45, 1.35, 0.06], PORTADA: [0.45, 1.25, 0.06], centro: [0.9, 0.9], tapa: pMesa, get textoY() { return sentada ? -0.92 : -0.56; }, sombra: cocina.sombra, get fin() { return { t: 'Fin de la escena 1', l: ['Remedios ha hablado.', 'La noche acaba de empezar.'], b: [['Seguir: la habitación', 'ir2'], ['Jugarla otra vez', 'otra']] }; },
    sePisa: (x, z) => entre(x, z, -2.7, 2.2, -2.05, 2.7) && !entre(x, z, MESA.x - 0.75 - CUERPO, MESA.x + 0.75 + CUERPO, MESA.z - 0.4 - CUERPO, MESA.z + 0.4 + CUERPO) && !(x < -0.35 && z < -1.45) && Math.hypot(x - remedios.G.position.x, z - remedios.G.position.z) > 0.55 && Math.hypot(x - 2.12, z + 1.38) > 0.36 && (sentada || Math.hypot(x + 2.35, z + 0.55) > 0.45),
    junto: (que) => (botaMesa && que === 'bota' ? JUNTO.vaso : JUNTO[que]), donde: (que) => COSAS[que]?.position,
    cajas() { const L = [], { lleva } = M, mete = (que, b, n, d) => L.push({ que, b, n, d }), vista2 = ['intro', 'busca', 'mojadas', 'espera'].includes(E.paso);
      if (!vista2 && (lleva?.que === 'bota' || botaMesa)) { if (botaMesa && !lleva && !['habla', 'fin'].includes(E.paso)) mete('bota', caja.clone().setFromCenterAndSize(v1.copy(cocina.botaA.position).add(v2.set(0, 0.18, 0)), v3.set(0.26, 0.42, 0.3)), 'Coger la bota', 2.2); } else if (!lleva) mete('bota', pBotas, vista2 ? 'Unas botas: tócalas' : 'Coger una bota', 1.75);
      if (!lleva) for (const k of ['vaso', 'rodillo']) mete(k, caja.clone().setFromCenterAndSize(COSAS[k].position, k === 'vaso' ? v1.set(0.12, 0.16, 0.12) : v1.set(0.52, 0.1, 0.2)), k === 'vaso' ? 'Coger el vaso' : 'Coger el rodillo', 2.2);
      mete('remedios', cajaR, lleva ? `Enseñarle ${NOM[lleva.que]}` : E.fin ? 'Remedios' : 'Hablar con Remedios', 9); if (!lleva) mete('olla', pOlla, 'La olla', 9); else mete('mesa', pMesa, `Dejar ${NOM[lleva.que]} en la mesa`, 9); if (tomas.fuerza > 0.3 && !E.fin && !lleva) { const p = tomas.G.position; mete('tomas', pTomas.set(V(p.x - 0.22, 0.6, p.z - 0.18), V(p.x + 0.22, 1.68, p.z + 0.18)), 'Preguntar a Tomás', 9); } return L; },
    antes(que, m) { if (que === 'bota' && ['intro', 'busca'].includes(E.paso)) { M.pulso(m, 0.7, 120); J.descubre(); return true; } return que === 'bota' && E.paso === 'mojadas' && E.hablando; }, // true: ya está atendido
    usa(que, m) { if (que === 'remedios' && M.lleva) { M.pulso(m, 0.3, 40); J.ensena(M.lleva.que); } else J.toca(que); },
    cogida(que) { if (que === 'bota') { botaMesa = false; J.cogida(); } }, pon(que, c) { if (que !== 'bota') return false; c.position.copy(MB); c.rotation.set(0, -0.6, 0); return botaMesa = true; }, dejada: (que) => J.dejada(que),
    yema(p, m) { if (['intro', 'busca'].includes(E.paso) && pBotas.distanceToPoint(p) < 0.03) { M.pulso(m, 0.8, 140); J.descubre(); } },
    enMano: (que, alto) => (que === 'bota' ? [alto ? 0.16 : 0.3, -0.5, -0.95, 0] : [alto ? 0.16 : 0.3, -0.24, -0.7, que === 'rodillo' ? 0.7 : 0]),
    coloca() { const c = cocina.botaA; c.position.copy(c.casa.p); c.quaternion.copy(c.casa.q); botaMesa = false; },
    portada() { J.para(); S.coloca(); cocina.pista.value = 0; remedios.pon('remueve', 0); remedios.gesto('calma'); sienta(false); cocina.ponSilla(false); cocina.sombra(); tomas.ya(); tomas.ven(1.28, -1.72, 0.12, 'senala'); },
    boca: (v) => (v('T') ? tomas.boca : remedios.boca),
    mover(dt, { voz, lento, lleva }) { cocina.mover(dt); remedios.mover(dt, cabeza, voz('R')); tomas.mover(dt); somT += dt; if (somT > (remedios.quieta ? 6 : lento ? 0.2 : 0.06)) { somT = 0; cocina.sombra(); } /* la sombra solo se calcula cuando algo se mueve */
      // acercársela también es enseñársela
      if (lleva && M.xr.isPresenting && lleva.t > 0.8 && v1.copy(COSAS[lleva.que].position).add(v2.set(0, 0.15, 0)).distanceTo(remedios.boca) < 0.72) { lleva.cerca = (lleva.cerca || 0) + dt; if (lleva.cerca > 0.35 && !lleva.visto) { lleva.visto = true; J.ensena(lleva.que); } } else if (lleva && (!M.xr.isPresenting || v1.distanceTo(remedios.boca) > 0.95)) { lleva.cerca = 0; lleva.visto = false; } } };
  return S;
}
