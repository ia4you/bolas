// Las estadísticas: un cuerpo de cristal de noche, con cada órgano del color de tus aciertos.
import { THREE, V, PI } from '../consulta/sala.js';
import { masa, organo, piel, TORSO } from '../consulta/formas.js';
import { Bloque } from '../persecucion/piezas.js';
import { ESPECIALIDADES } from './preguntas.js';
export const COLOR = { bien: '#35c07f', medio: '#f2b02e', mal: '#e8533a', nada: '#8a93a6' }, color = (p) => (p === null ? COLOR.nada : p >= 0.7 ? COLOR.bien : p >= 0.4 ? COLOR.medio : COLOR.mal);
export const K = 0.0118, SITIO = V(0, 1.32, -1.12); // metros por centímetro del cuerpo, y dónde queda la barbilla
// Por dónde se toca cada órgano (en centímetros del cuerpo): centro y radios
const ZONAS = { neuro: [[0, 31, 0, 8.5, 7, 9]], cardio: [[2, -13, 6, 7, 8.5, 6]], respi: [[-9, -11, 1, 6.5, 13, 7], [9, -11, 0, 6.5, 13, 7], [0, 6, 0, 3, 9, 3]], digest: [[-6, -28, 3, 10, 6, 7], [8, -30, 3, 7, 8, 6], [0, -47, 2, 9, 7, 4]], nefro: [[-10, -38, 4, 4.5, 5.5, 4], [10, -39, 4, 4.5, 5.5, 4]] };
export const ETIQUETA = { neuro: [-1, 0.40, -5], cardio: [1, -0.17, 6, 0.14], respi: [-1, -0.06, -13], digest: [-1, -0.36, -13], nefro: [1, -0.46, 12] }; // lado, altura y hasta dónde llega la raya

export function crearCuerpo() {
  const g = new THREE.Group(), cuerpo = new THREE.Group(), mat = {}, zonas = [], gr = {}; g.visible = false; cuerpo.position.copy(SITIO); cuerpo.scale.setScalar(K); g.add(cuerpo);
  for (const e of ESPECIALIDADES) {
    const m = mat[e.id] = new THREE.MeshStandardMaterial({ color: COLOR.nada, emissive: 0x000000, roughness: 0.32 }), q = gr[e.id] = new THREE.Group(); cuerpo.add(q);
    for (const id of e.organos) { const o = organo(id); o.g.position.copy(o.centro); o.g.children[0].children[0].material = m; q.add(o.g); }
    for (const [x, y, z, a, b, c] of ZONAS[e.id]) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial()); s.position.set(x, y, z); s.scale.set(a, b, c); s.visible = false; s.userData.e = e.id; cuerpo.add(s); zonas.push(s); }
  }
  const cristal = new THREE.Mesh(masa(TORSO), piel); cristal.renderOrder = 3; cuerpo.add(cristal);
  // la noche: un suelo redondo, el pedestal y las estrellas
  const b = new Bloque(), cil = (r, s, h) => new THREE.CylinderGeometry(r, s, h, 56); b.pon(cil(2.6, 2.6, 0.04), 0x2a3352, [0, -0.02, -0.4]).pon(new THREE.TorusGeometry(2.6, 0.025, 8, 96), 0xf0c35e, [0, 0, -0.4], { rot: [PI / 2, 0, 0] }).pon(cil(0.36, 0.42, 0.1), 0xf0c35e, [0, 0.05, SITIO.z]).pon(cil(0.08, 0.13, 0.46), 0xffffff, [0, 0.33, SITIO.z]).pon(cil(0.27, 0.27, 0.035), 0xffffff, [0, SITIO.y - 56.5 * K - 0.02, SITIO.z]);
  g.add(new THREE.Mesh(b.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })));
  let s = 17; const az = () => (s = (s * 16807) % 2147483647) / 2147483647, p = [], c = []; for (let i = 0; i < 900; i++) { const y = az() * 1.7 - 0.7, a = az() * 2 * PI, r = Math.sqrt(Math.max(0, 1 - y * y)); if (Math.abs(y) > 1) continue; p.push(Math.cos(a) * r * 14, y * 14 + 1, Math.sin(a) * r * 14); const k = 0.35 + az() * 0.65, t = az(); c.push(k, k * (0.86 + 0.14 * t), k * (0.8 + 0.2 * (1 - t))); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const puntos = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.07, vertexColors: true })); puntos.frustumCulled = false; g.add(puntos);
  const inv = new THREE.Matrix4(), v = V();
  return {
    g, cuerpo, zonas,
    pintar: (de) => { for (const e in mat) mat[e].color.set(color(de(e))); }, // de(e): aciertos de 0 a 1, o null si no hay respuestas
    mover(t, elegida, mirada) { for (const e in mat) { const on = e === elegida, k = on ? 0.3 + 0.12 * Math.sin(t * 4) : e === mirada ? 0.28 : 0.1; mat[e].emissive.copy(mat[e].color).multiplyScalar(k); const z = 1 + (on ? 0.02 + 0.02 * Math.sin(t * 4) : 0); gr[e].scale.setScalar(z); } },
    apunta(rayo) { let h = null; for (const x of rayo.intersectObjects(zonas, false)) if (!h || x.distance < h.distance) h = x; return h && { e: h.object.userData.e, d: h.distance, p: h.point }; },
    toca(punta) { let m = null, d = 1.12; for (const z of zonas) { const k = v.copy(punta).applyMatrix4(inv.copy(z.matrixWorld).invert()).length(); if (k < d) { d = k; m = z.userData.e; } } return m; }
  };
}
