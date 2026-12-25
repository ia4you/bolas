// Las bolas: las malas (con cuernos y un cubo de pintura robada) y las inocentes.
import * as THREE from 'three';
import { Bloque } from './piezas.js';
const E = new THREE.SphereGeometry(1, 24, 16), F = new THREE.SphereGeometry(1, 14, 10), cono = new THREE.ConeGeometry(1, 1, 12), capsula = new THREE.CapsuleGeometry(1, 3, 5, 10);
export const COLORES = [{ n: 'rojo', c: 0xff4a4a }, { n: 'amarillo', c: 0xffc93d }, { n: 'turquesa', c: 0x3fd0c0 }, { n: 'violeta', c: 0xa884ff }, { n: 'naranja', c: 0xff8a3a }];
const PIELES = [0x8a6fb0, 0xa85fa8, 0x5f8fae, 0xa8667c, 0x7a72b8];
export const RB = 0.5; // radio
const lisa = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, emissive: 0x15101c });
const boca = (sonrie) => { const s = new THREE.Shape(); if (sonrie) { s.moveTo(-0.42, -0.12); s.quadraticCurveTo(0, -0.36, 0.42, -0.12); s.quadraticCurveTo(0, -0.7, -0.42, -0.12); } else s.absellipse(0, -0.3, 0.13, 0.17, 0, 7); const g = new THREE.ShapeGeometry(s, 12).toNonIndexed(), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sqrt(Math.max(0, 1.03 - p.getX(k) ** 2 - p.getY(k) ** 2)) + 0.012); g.computeVertexNormals(); return g; };
export function cuerpoMalo(i, piel = PIELES[i % 5]) {
  const b = new Bloque(); b.pon(E, piel);
  for (const q of [-1, 1]) {
    b.pon(cono, 0xf0e2c0, [q * 0.5, 0.98, 0], { esc: [0.17, 0.5, 0.17], rot: [0, 0, -q * 0.45] }); b.pon(F, 0xffe680, [q * 0.33, 0.2, 0.86], { esc: [0.21, 0.23, 0.14] }); b.pon(F, 0x140a10, [q * 0.29, 0.16, 0.985], { esc: [0.085, 0.11, 0.05] });
    b.pon(capsula, 0x0f0b14, [q * 0.32, 0.45, 0.9], { esc: [0.055, 0.075, 0.055], rot: [0, 0, -q * 1.12] });
  }
  b.pon(boca(true), 0x3a0c14); for (let k = -2; k <= 2; k++) { const x = k * 0.14, y = -0.3 + Math.abs(k) * 0.045; b.pon(cono, 0xffffff, [x, y, Math.sqrt(1.06 - x * x - y * y) + 0.01], { esc: [0.05, 0.13, 0.05], rot: [Math.PI, 0, 0] }); }
  return b.geo();
}
export function cuerpoBueno(i) {
  const b = new Bloque(), t = [0xff7eb6, 0x6fb7ff, 0x9ad06a, 0xffd34d][i % 4]; b.pon(E, 0xf7f7f4); for (const q of [-1, 1]) { b.pon(F, 0x14181d, [q * 0.32, 0.22, 0.9], { esc: [0.13, 0.19, 0.08] }); b.pon(F, 0xffffff, [q * 0.29, 0.3, 0.98], { esc: [0.045, 0.055, 0.03] }); b.pon(F, 0xffa8b8, [q * 0.56, -0.08, 0.8], { esc: [0.13, 0.08, 0.06] }); b.pon(capsula, 0x14181d, [q * 0.32, 0.53, 0.83], { esc: [0.03, 0.045, 0.03], rot: [0, 0, q * 1.2 + Math.PI] }); }
  b.pon(boca(false), 0x7a2030); b.pon(cono, t, [0, 1.2, 0], { esc: [0.36, 0.72, 0.36] }); b.pon(F, 0xffffff, [0, 1.58, 0], { esc: 0.11 }); return b.geo();
}
const pieGeo = (c) => new Bloque().pon(capsula, 0x2b2836, [0, -0.13, 0], { esc: [0.05, 0.05, 0.05] }).pon(F, c, [0, -0.29, 0.05], { esc: [0.11, 0.07, 0.17] }).geo();
function cubo(c) { const b = new Bloque(); b.pon(new THREE.CylinderGeometry(0.2, 0.15, 0.32, 18, 1, false), 0xc9ced8); b.pon(new THREE.CylinderGeometry(0.185, 0.185, 0.03, 18), c, [0, 0.155, 0]); b.pon(new THREE.TorusGeometry(0.2, 0.014, 6, 24), 0xeef1f5, [0, 0.16, 0], { rot: [Math.PI / 2, 0, 0] }); b.pon(new THREE.TorusGeometry(0.17, 0.01, 6, 18, Math.PI), 0xeef1f5, [0, 0.17, 0]); b.pon(F, c, [0.14, 0.05, 0.1], { esc: [0.07, 0.16, 0.05] }); return b.geo(); }
const moldes = new Map(); const de = (k, f) => { if (!moldes.has(k)) moldes.set(k, f()); return moldes.get(k); };
// La cara mira hacia +z (hacia atrás, hacia ti)
export function crear(mala, i) {
  const g = new THREE.Group(), cu = new THREE.Mesh(de((mala ? 'm' : 'b') + i, () => (mala ? cuerpoMalo(i) : cuerpoBueno(i))), lisa); cu.scale.setScalar(RB); const piso = new THREE.Group(); piso.add(cu); g.add(piso);
  const color = mala ? COLORES[i % 5].c : [0xff7eb6, 0x6fb7ff, 0x9ad06a, 0xffd34d][i % 4], pies = [-1, 1].map((q) => { const p = new THREE.Mesh(de('p' + color, () => pieGeo(color)), lisa); p.position.set(q * 0.2, 0.36, 0); g.add(p); return p; });
  let balde = null; if (mala) { balde = new THREE.Mesh(de('c' + i, () => cubo(color)), lisa); balde.position.set(0.58, 0.05, 0.05); piso.add(balde); }
  return { g, piso, cu, pies, balde, color: new THREE.Color(color), nombre: mala ? COLORES[i % 5].n : '', fase: Math.random() * 6, mala, i };
}
export function correr(b, t, ritmo = 13, salta = 0.12) {
  const f = t * ritmo + b.fase; b.piso.position.y = 0.36 + RB * 0.86 + Math.abs(Math.sin(f)) * salta; b.piso.rotation.z = Math.sin(f) * 0.09; b.pies.forEach((p, k) => { const a = Math.sin(f + k * Math.PI); p.rotation.x = a * 0.95; p.position.z = -a * 0.1; p.position.y = 0.37 + Math.max(0, Math.cos(f + k * Math.PI)) * 0.14; }); if (b.balde) b.balde.rotation.z = -0.25 + Math.sin(f * 0.5) * 0.25;
}
export { lisa };
