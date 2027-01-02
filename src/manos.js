// Manos virtuales. Con los mandos se cierran al apretar; sin mandos siguen a tus dedos de verdad.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as THREE from 'three';

const DEDOS = ['index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'];
const TRAMOS = ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'];
const PULGAR = ['metacarpal', 'phalanx-proximal', 'phalanx-distal', 'tip'].map((t) => 'thumb-' + t);
// Cuánto se dobla cada articulación (radianes): índice, corazón, anular, meñique y pulgar
const POSTURAS = {
  relajada: [[0.25, 0.35, 0.2], [0.35, 0.45, 0.25], [0.42, 0.5, 0.3], [0.48, 0.55, 0.3], [0.1, 0.15]],
  abierta: [[0.02, 0.12, 0.08], [0.04, 0.12, 0.08], [0.06, 0.14, 0.1], [0.08, 0.16, 0.1], [-0.15, 0]],
  bola: [[0.62, 0.8, 0.5], [0.66, 0.82, 0.5], [0.7, 0.82, 0.5], [0.74, 0.8, 0.5], [0.2, 0.4]],
  punyo: [[1.25, 1.5, 0.8], [1.3, 1.5, 0.8], [1.35, 1.5, 0.8], [1.35, 1.5, 0.8], [0.45, 0.6]],
  senyala: [[0.03, 0.08, 0.05], [1.25, 1.45, 0.8], [1.3, 1.45, 0.8], [1.3, 1.45, 0.8], [0.4, 0.5]]
};
const X = new THREE.Vector3(1, 0, 0), qF = new THREE.Quaternion(), v = new THREE.Vector3();

export class Mano {
  constructor(lado, { piel } = {}) { // piel: color carne en vez de un color por mano
    this.raiz = new THREE.Group(); this.raiz.visible = false;
    this.lado = lado; this.piel = piel; this.flex = POSTURAS.relajada.map((d) => d.slice()); this.huesos = null;
    this.punta = new THREE.Vector3(); // yema del índice, en el mundo
    new GLTFLoader().loadAsync(`mano-${lado}.glb`).then((g) => this.montar(g.scene)).catch((e) => console.warn('Sin modelo de mano', e));
  }
  montar(s) {
    const malla = s.getObjectByProperty('type', 'SkinnedMesh');
    malla.frustumCulled = false;
    malla.material = new THREE.MeshStandardMaterial({ color: this.lado === 'left' ? 0xe0795a : 0x46b3a6, roughness: 0.55 });
    if (this.piel) this.carne(malla);
    const h = this.huesos = {};
    s.traverse((o) => { if (/wrist|finger|thumb/.test(o.name)) h[o.name] = o; });
    // Postura original de cada hueso respecto al anterior, empezando por la muñeca
    this.rel = {};
    const cadena = (nombres) => nombres.forEach((n, i) => {
      const p = i ? h[nombres[i - 1]] : h.wrist, inv = p.quaternion.clone().invert();
      this.rel[n] = { padre: p, p: h[n].position.clone().sub(p.position).applyQuaternion(inv), q: inv.clone().multiply(h[n].quaternion) };
    });
    this.cadenas = [...DEDOS.map((d) => TRAMOS.map((t) => `${d}-${t}`)), PULGAR];
    this.cadenas.forEach(cadena);
    this.raiz.add(...s.children);
  }
  // Piel: yemas y nudillos algo más rosados, muñeca un poco más tostada, y un borde cálido donde pasa la luz
  carne(malla) {
    const g = malla.geometry, L = malla.skeleton.bones.map((b) => b.name), si = g.attributes.skinIndex, sw = g.attributes.skinWeight, c = new Float32Array(si.count * 3), base = new THREE.Color(this.piel), rosa = new THREE.Color(0xe08a72), tosta = new THREE.Color(0xc98f68), q = new THREE.Color();
    const tono = (n) => (/tip/.test(n) ? 0.6 : /distal/.test(n) ? 0.42 : /intermediate/.test(n) ? 0.2 : /proximal/.test(n) ? 0.14 : 0);
    for (let i = 0; i < si.count; i++) { let r = 0, m = 0; for (let k = 0; k < 4; k++) { const n = L[si.getComponent(i, k)] || '', w = sw.getComponent(i, k); r += w * tono(n); if (n === 'wrist') m += w; } q.copy(base).lerp(rosa, r).lerp(tosta, m * 0.35).toArray(c, i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    malla.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.68 });
    malla.material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * vec3(.34, .12, .07) * pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.2);\n#include <opaque_fragment>'); };
  }
  // Mandos: la muñeca se coloca y los dedos van hacia la postura pedida
  postura(nombre, muneca, giro, dt) {
    const meta = POSTURAS[nombre], k = 1 - Math.exp(-dt * 18);
    this.flex.forEach((d, i) => d.forEach((_, j) => { d[j] += (meta[i][j] - d[j]) * k; }));
    if (!this.huesos) return;
    this.huesos.wrist.position.copy(muneca); this.huesos.wrist.quaternion.copy(giro);
    this.cadenas.forEach((c, i) => c.forEach((n, j) => {
      const b = this.huesos[n], r = this.rel[n], f = j ? this.flex[i][j - 1] || 0 : 0;
      b.position.copy(r.p).applyQuaternion(r.padre.quaternion).add(r.padre.position);
      b.quaternion.copy(r.padre.quaternion).multiply(r.q);
      if (f) b.quaternion.multiply(qF.setFromAxisAngle(X, -f));
    }));
    this.punta.copy(this.huesos['index-finger-tip'].position);
  }
  // Una forma ya calculada (la de la mano derecha; la izquierda es su espejo): h, giro de cada hueso respecto al anterior
  fija(h) {
    if (!this.huesos) return; const s = this.lado === 'right' ? 1 : -1;
    for (const c of this.cadenas) for (const n of c) { const b = this.huesos[n], r = this.rel[n], q = h[n]; b.position.copy(r.p).applyQuaternion(r.padre.quaternion).add(r.padre.position); b.quaternion.copy(r.padre.quaternion).multiply(qF.set(q[0], q[1] * s, q[2] * s, q[3]).normalize()); }
    this.punta.copy(this.huesos['index-finger-tip'].position);
  }
  // Manos reales: cada hueso copia la articulación que ven las cámaras de las gafas
  seguir(joints) {
    if (!this.huesos) return;
    for (const n in this.huesos) { const j = joints[n]; if (j?.visible) { this.huesos[n].position.copy(j.position); this.huesos[n].quaternion.copy(j.quaternion); } }
    if (joints['index-finger-tip']) this.punta.copy(joints['index-finger-tip'].position);
  }
}
