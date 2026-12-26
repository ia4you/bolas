// Los rivales: personajes con guantes que vienen a por ti. Levantan un puño, te apartas o te agachas, y luego enseñan las dianas.
import * as THREE from 'three';
import * as Persona from '../persona.js';
import { Bloque } from '../persecucion/piezas.js';
import { lisa } from '../persecucion/bolas.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), corta = THREE.MathUtils.clamp, suave = (t) => { t = corta(t, 0, 1); return t * t * (3 - 2 * t); }, S = 0.0138, E = new THREE.SphereGeometry(1, 20, 14);
const GENTE = [['Sombra', 0xe0a884, 0x2b2f45, 0x7a4fd0], ['Lula', 0x8a5638, 0x2f9a6a, 0xf0a030], ['Greta', 0xeab795, 0xd8436b, 0x3b4a86]], ZR = -1.16;
const v1 = V(), v2 = V(), q1 = new THREE.Quaternion(), ABAJO = V(0, -1, 0), DELANTE = V(0, 0, -1);
// El modelo está sentado: se recortan sus piernas para ponerle otras de pie
function sinPiernas(d) { const g = d.g.clone(), p = g.attributes.position, ix = d.g.index, out = [], cae = (i) => p.getY(i) < -46 || (p.getY(i) < -38.5 && p.getZ(i) > 6); for (let i = 0; i < ix.count; i += 3) { const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (!t.every(cae)) out.push(...t); } g.setIndex(out); return { ...d, g }; }
function hueso(b, a, z, r1, r2, c) { const d = z.clone().sub(a), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); b.pon(new THREE.CylinderGeometry(r2, r1, d.length(), 16), c, a.clone().add(z).multiplyScalar(0.5).toArray(), { rot: [q.x, q.y, q.z] }).pon(E, c, z.toArray(), { esc: r2 }).pon(E, c, a.toArray(), { esc: r1 }); }
const guanteG = (c, s) => new Bloque().pon(E, c, [0, 0, -0.05], { esc: [0.085, 0.08, 0.1] }).pon(E, c, [0, 0.02, -0.1], { esc: [0.078, 0.062, 0.062] }).pon(E, c, [s * 0.068, -0.004, -0.05], { esc: [0.033, 0.034, 0.066], rot: [0, s * 0.25, 0] }).pon(new THREE.CylinderGeometry(0.056, 0.062, 0.1, 22), 0xfff6ea, [0, 0, 0.075], { rot: [Math.PI / 2, 0, 0] }).geo();
export function crearRivales({ todo, j, cabeza, centro, flechaG, giraMat, sombra }) {
  const lista = [], CADERA = [V(-8, -53, -1.5), V(8, -53, -1.5)]; let vez = 0;
  GENTE.forEach(([quien, piel, ropa, guantes], orden) => Persona.cargar(quien).then((d) => {
    const p = Persona.crear(sinPiernas(d), {}), g = p.raiz, suelo = -1.6 / S + 3; g.visible = false; todo.add(g);
    const pant = new THREE.Mesh(new Bloque().pon(E, ropa, [0, -50, -1.5], { esc: [15.5, 10, 11.5] }).pon(new THREE.CylinderGeometry(15, 15.4, 7.5, 24), 0xfff6ea, [0, -42.5, -0.8], { esc: [1, 1, 0.86] }).geo(), lisa); g.add(pant);
    const piernas = [0, 1].map((k) => { const s = k ? 1 : -1, b = new Bloque(), o = CADERA[k], a = V(), f = V(s * 3, suelo + 6 - o.y, 2), ro = a.clone().lerp(f, 0.5).add(V(s, 0, 7)); hueso(b, a, a.clone().lerp(ro, 0.72), 9, 10.2, ropa); hueso(b, a, ro, 7, 5.6, piel); hueso(b, ro, f, 5.4, 4, piel); hueso(b, f.clone().add(V(0, 9, 0)), f.clone().add(V(0, -1, 0)), 5, 5.2, guantes); b.pon(E, guantes, [f.x + s, f.y - 4, f.z + 6], { esc: [5.6, 4.4, 11.5] }).pon(E, 0xfff6ea, [f.x + s, f.y - 7, f.z + 6], { esc: [6, 1.8, 12] }); const m = new THREE.Mesh(b.geo(), lisa); m.position.copy(o); g.add(m); return m; });
    const gu = [0, 1].map((k) => { const m = new THREE.Mesh(guanteG(guantes, k ? -1 : 1), lisa); m.scale.setScalar(1.35 / S); g.add(m); return m; }), fl = new THREE.Mesh(flechaG, giraMat); fl.visible = false; fl.renderOrder = 9; todo.add(fl);
    lista[orden] = { p, g, piernas, gu, fl, s: sombra(0, 60, 1.1), num: -1, hits: [], mano: [V(-9, -14, 27), V(10, -17, 22)], dedo: [V(0, 0.5, 1), V(0, 0.5, 1)], incl: V(0, 0, -2) };
  }).catch((e) => console.warn('Sin rival', quien, e)));
  const listos = () => lista.filter(Boolean);
  // Llega uno para la frase num: el primer golpe es en T1 y el último en T2
  function llama(num, T1, T2, viaje) { const l = listos(); if (!l.length) return false; const libre = l.filter((a) => a.num < 0); const a = (libre.length ? libre : l)[vez++ % (libre.length || l.length)]; Object.assign(a, { num, T1, T2, sale: T1 - viaje, cx: centro.x, hits: [], lado: vez % 2 ? 1 : -1, animo: 0.35, k: corta(j.alto / 1.62, 0.8, 1.12) }); return true; }
  const de = (num) => listos().find((a) => a.num === num);
  function mover(dt) {
    const t = j.reloj; for (const a of listos()) {
      if (a.num < 0) { a.g.visible = a.fl.visible = false; continue; } const llega = corta((t - a.sale) / Math.max(0.5, a.T1 - 0.65 - a.sale), 0, 1), va = Math.max(0, t - a.T2 - 0.45), corre = llega < 1 || va > 0; if (va > 1.5) { a.num = -1; a.g.visible = a.fl.visible = false; a.s.position.z = 60; continue; }
      const k = a.k, z = ZR - (1 - llega) * (1 - llega * 0.35) * 7 - va * va * 1.6, x = a.cx + a.lado * va * va * 2.4; a.g.visible = true; a.g.scale.setScalar(S * k); a.g.position.set(x, 1.6 * k + (corre ? Math.abs(Math.sin(t * 9)) * 0.05 : Math.sin(t * 5) * 0.008), centro.z + z); a.g.rotation.y = a.lado * Math.min(1.4, va * 3); a.s.position.set(x, 0.05, centro.z + z);
      a.piernas.forEach((m, i) => { m.rotation.x = corre ? Math.sin(t * 9 + i * Math.PI) * 0.62 : (i ? 0.14 : -0.16); }); a.g.updateWorldMatrix(true, true);
      // qué hacen las manos
      const meta = [V(-9, -14, 27), V(10, -17, 22)], dedo = [V(0.15, 0.55, 1), V(-0.15, 0.55, 1)], incl = V(0, 0, corre ? 5 : 0); let rapido = 12; const b = a.hits.find((h) => t < h.T + 0.35), dianas = !b || b.T - t > 1.1; a.fl.visible = false;
      if (b) {
        const r = b.T - t, h = b.k === 'h', i = h ? (b.giro > 0 ? 1 : 0) : b.lado > 0 ? 1 : 0, s = i ? 1 : -1; if (r < 0.95 && r > 0.2) { meta[i].set(s * 25, h ? 2 : -6, 0); dedo[i].set(s * -0.2, 0.3, 1); incl.set(s * 4, 0, 1); }
        else if (r <= 0.2 && r > -0.22) { rapido = 34; const f = suave((0.2 - r) / 0.17); if (h) v1.set(a.cx + s * (0.55 - 0.95 * suave((0.2 - r) / 0.36)), j.alto - 0.01, centro.z - 0.52); else v1.set(a.cx + s * (0.2 - 0.1 * f), j.alto - 0.05, centro.z - 0.95 + 0.52 * f); todo.localToWorld(v1); a.g.worldToLocal(v1); meta[i].copy(v1); dedo[i].set(h ? -s : 0, 0, h ? 0.4 : 1); incl.set(-s * 2, 0, 8); }
        if (r < 1.3 && r > -0.05) { a.fl.visible = true; const e = 0.2 * suave((1.3 - r) * 5); a.fl.position.set(h ? a.cx : a.cx - b.lado * 0.34, j.alto + (h ? 0.32 : 0.1), centro.z - 0.95); a.fl.rotation.z = h ? -Math.PI / 2 : 0; a.fl.scale.set(h || b.lado < 0 ? e : -e, e, 1); }
      }
      if (dianas && llega >= 1 && !va) { meta[0].set(-25, -8, 14); meta[1].set(25, -8, 14); dedo[0].set(-0.2, 1, 0.2); dedo[1].set(0.2, 1, 0.2); incl.z = -5; }
      a.incl.lerp(incl, Math.min(1, dt * 12)); Persona.cuerpo(a.p, a.incl); a.p.raiz.updateWorldMatrix(true, true); q1.copy(a.p.H.pecho.quaternion).invert();
      for (const i of [0, 1]) { a.mano[i].lerp(meta[i], Math.min(1, dt * rapido)); a.dedo[i].lerp(dedo[i], Math.min(1, dt * rapido)); v1.copy(a.mano[i]); a.g.localToWorld(v1); a.p.H.pecho.worldToLocal(v1); Persona.brazo(a.p, i, v1, v2.copy(a.dedo[i]).normalize().applyQuaternion(q1).clone(), ABAJO.clone().applyQuaternion(q1), 1, 0.75); }
      a.g.updateWorldMatrix(true, true); for (const i of [0, 1]) { a.p.H[i ? 'manoD' : 'manoI'].getWorldPosition(v1); a.g.worldToLocal(v1); v2.copy(a.dedo[i]).normalize(); a.gu[i].position.copy(v1).addScaledVector(v2, 2); a.gu[i].quaternion.setFromUnitVectors(DELANTE, v2); }
      v1.copy(cabeza); todo.localToWorld(v1); a.g.worldToLocal(v1); Persona.gesto(a.p, t + a.num, dt, { animo: va ? 0.9 : a.animo, susto: 0, mira: v1, habla: false });
    }
  }
  return { llama, mover, golpe: (b) => { const a = de(b.num); if (a) a.hits.push(b); return !!a; }, anima: (b, v) => { const a = de(b.num); if (a) a.animo = v; }, esconder: () => listos().forEach((a) => { a.g.visible = a.fl.visible = false; }), vaciar: () => listos().forEach((a) => { a.num = -1; a.hits = []; a.g.visible = a.fl.visible = false; a.s.position.z = 60; }), listos };
}
