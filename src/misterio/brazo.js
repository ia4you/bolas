// Un brazo de tela o de piel que se estira entre dos puntos
import * as THREE from 'three';
import { conContorno } from './tinta.js';
const PI = Math.PI, d = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), n = new THREE.Vector3();
// un tramo de brazo: dos puntas redondas y lo de en medio; se estira entre los dos puntos
export class Tramo {
  constructor(r1, r2, m) { const N = 14, F = []; for (let i = 0; i <= 5; i++) F.push([0, -PI / 2 + i * PI / 10]); for (let i = 0; i <= 5; i++) F.push([1, i * PI / 10]); this.F = F; this.N = N; this.r = [r1, r2]; const g = this.g = new THREE.BufferGeometry(), c = F.length * (N + 1), I = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(c * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(c * 3), 3)); for (let i = 0; i < F.length - 1; i++) for (let j = 0; j < N; j++) { const q = i * (N + 1) + j; I.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); } g.setIndex(I); this.malla = new THREE.Mesh(g, m); this.malla.frustumCulled = false; this.malla.castShadow = true; conContorno(this.malla); }
  pon(p, q) { y.subVectors(q, p).normalize(); x.set(0, 0, 1); if (Math.abs(y.z) > 0.9) x.set(1, 0, 0); x.cross(y).normalize(); n.crossVectors(x, y); const P = this.g.attributes.position, M = this.g.attributes.normal; let k = 0; for (const [e, al] of this.F) { const c = Math.cos(al), s = Math.sin(al), r = this.r[e], o = e ? q : p; for (let j = 0; j <= this.N; j++, k++) { const t = j / this.N * 2 * PI; d.copy(x).multiplyScalar(Math.cos(t) * c).addScaledVector(n, Math.sin(t) * c).addScaledVector(y, s); M.setXYZ(k, d.x, d.y, d.z); P.setXYZ(k, o.x + d.x * r, o.y + d.y * r, o.z + d.z * r); } } P.needsUpdate = M.needsUpdate = true; }
}
