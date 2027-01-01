// Las manos dibujadas a tinta (las tuyas y las de los personajes) y cómo cogen cada cosa.
// Los agarres vienen ya calculados: cada dedo se cierra hasta tocar el objeto, sin atravesarlo.
import * as THREE from 'three';
import { Mano } from '../manos.js';
import { tinta, contorno, conContorno, datos } from './tinta.js';
const mPiel = contorno(true), q = new THREE.Quaternion(), v = new THREE.Vector3();
export function entinta(H, material, remata = false) { H.raiz.traverse((o) => { if (!o.isSkinnedMesh || o.userData.tinta) return; o.userData.tinta = true; if (remata) rematar(o); o.material = material; o.castShadow = true; o.receiveShadow = false; const c = new THREE.SkinnedMesh(o.geometry, mPiel); c.frustumCulled = false; c.userData.tinta = true; c.bind(o.skeleton, o.bindMatrix); c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale); setTimeout(() => o.parent.add(c)); H.malla = o; }); }
export const lista = async (H) => { for (let k = 0; k < 400 && !H.huesos; k++) await new Promise((r) => setTimeout(r, 25)); return H; };
// coloca los dedos según los huesos guardados; desde, k: a medio camino entre dos posturas
export function dedos(H, h, desde = null, k = 1) { for (const c of H.cadenas) for (const n of c) { const b = H.huesos[n], r = H.rel[n]; q.fromArray(h[n]); if (desde) q.slerp(qa.fromArray(desde[n]), 1 - k); b.position.copy(r.p).applyQuaternion(r.padre.quaternion).add(r.padre.position); b.quaternion.copy(r.padre.quaternion).multiply(q); } H.punta.copy(H.huesos['index-finger-tip'].position); }
const qa = new THREE.Quaternion();
// dónde queda el objeto cuando lo lleva esta mano
export function enLaMano(H, cosa, destino) { const o = datos().coge[`${cosa}-${H.lado}`].o, w = H.huesos.wrist; destino.position.set(o[0], o[1], o[2]).applyQuaternion(w.quaternion).add(w.position); destino.quaternion.copy(w.quaternion).multiply(q.set(o[3], o[4], o[5], o[6])); }
function rematar(o) { const g = o.geometry, k = o.skeleton.bones.findIndex((b) => b.name === 'wrist'), M = o.skeleton.boneInverses[k].clone().multiply(o.bindMatrix), N = M.clone().invert(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); if (v.z > 0.004) { const f = Math.max(0.55, 1 - (v.z - 0.004) * 22); v.x *= f; v.y *= f; v.applyMatrix4(N); p.setXYZ(i, v.x, v.y, v.z); } } p.needsUpdate = true; }
// Tus manos: las del detective, con el puño de la camisa y la manga oscura
export class MiMano extends Mano {
  constructor(lado) { super(lado, {}); this.mPiel = tinta({ gris: 0.5, luz: 0.06 }); const cil = (a, b, h, z, g) => { const m = conContorno(new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 24).rotateX(Math.PI / 2), tinta({ gris: g }))); m.position.z = z; m.scale.x = 1.12; m.scale.y = 0.86; return m; }; this.manga = new THREE.Group(); this.manga.add(cil(0.047, 0.041, 0.05, 0.03, 0.85), cil(0.06, 0.049, 0.2, 0.145, 0.07)); this.raiz.add(this.manga); }
  montar(s) { super.montar(s); entinta(this, this.mPiel); }
  alFinal() { if (!this.huesos) return; const w = this.huesos.wrist; this.manga.position.copy(w.position); this.manga.quaternion.copy(w.quaternion); }
}
