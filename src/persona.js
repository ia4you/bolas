// La pandilla en versión humana: una sola malla con huesos por persona (modelado/persona.py las crea) y una boca que se dibuja al vuelo.
import * as THREE from 'three';

const V = (a) => new THREE.Vector3(...a);
const luzPropia = { value: 1 };
// Un material para todo: el cuarto valor del color dice qué es cada cosa (piel, pelo, tela…)
const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
material.onBeforeCompile = (s) => {
  s.uniforms.luzPropia = luzPropia;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float cosa; varying float vCosa; varying vec3 vReposo;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCosa = cosa; vReposo = position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    varying float vCosa; varying vec3 vReposo;
    float es(float n) { return step(abs(vCosa - n), 0.5); }`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = 0.55 * es(1.0) + 0.5 * es(2.0) + 0.95 * es(3.0) + 0.85 * es(4.0) + 0.35 * es(5.0) + 0.12 * es(6.0);')
    .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 q = vReposo; float fino = 1.0 - smoothstep(0.08, 0.3, length(fwidth(q)));
      diffuseColor.rgb *= 1.0 - fino * es(3.0) * 0.1 * (0.5 + 0.5 * sin(q.y * 9.0 + 1.3 * abs(sin(q.x * 6.0)))) - fino * es(4.0) * 0.08 * (0.5 + 0.5 * sin((q.x + q.y + q.z) * 9.0));
      diffuseColor.rgb *= 1.0 + es(2.0) * 0.16 * sin(q.x * 7.0 + q.z * 6.0 + 2.5 * sin(q.y * 0.6));`)
    .replace('#include <opaque_fragment>', `
      float borde = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
      outgoingLight += diffuseColor.rgb * (es(1.0) * (vec3(0.05, 0.0, -0.02) + borde * vec3(0.22, 0.10, 0.07)) + (es(2.0) + es(3.0)) * borde * 0.22);
      outgoingLight = outgoingLight / (1.0 + max(outgoingLight - 0.72, 0.0) * 0.75);
      #include <opaque_fragment>`);
};
const bocaMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });

const datos = new Map();
export async function cargar(nombre, base = 'gente/') {
  if (datos.has(nombre)) return datos.get(nombre);
  const p = fetch(base + nombre + '.bin').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(nombre)))).then((b) => {
    const largo = new DataView(b).getUint32(0, true), d = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, largo))), n = d.vertices;
    let o = 4 + largo; const toma = (T, k) => { const a = new T(b, o, k); o += a.byteLength; return a; };
    const pos = toma(Int16Array, n * 4), nor = toma(Int8Array, n * 4), col = toma(Uint8Array, n * 4), hue = toma(Uint8Array, n * 4), pes = toma(Uint8Array, n * 4), idx = toma(Uint16Array, d.indices);
    const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), c = new Uint8Array(n * 4), m = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { P.set([pos[i * 4] / 300, pos[i * 4 + 1] / 300, pos[i * 4 + 2] / 300], i * 3); c.set([col[i * 4], col[i * 4 + 1], col[i * 4 + 2], 255], i * 4); m[i * 4] = Math.round(col[i * 4 + 3] / 25.5); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true));
    g.setAttribute('cosa', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(m, 4), 1, 0)); g.setAttribute('skinIndex', new THREE.BufferAttribute(hue, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(pes, 4, true));
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, -30, 5), 75);
    return { ...d, g };
  });
  datos.set(nombre, p); return p;
}
// Altura de la cara (z) en un punto x, y
function relieve(d, x, y) {
  const { x: [x0, x1, nx], y: [y0, y1, ny], z } = d.relieve, a = THREE.MathUtils.clamp((x - x0) / (x1 - x0), 0, 0.999) * (nx - 1), b = THREE.MathUtils.clamp((y - y0) / (y1 - y0), 0, 0.999) * (ny - 1);
  const i = a | 0, j = b | 0, f = a - i, g = b - j; return (z[j][i] * (1 - f) + z[j][i + 1] * f) * (1 - g) + (z[j + 1][i] * (1 - f) + z[j + 1][i + 1] * f) * g;
}

// ---------- Boca ----------
// Filas de arriba abajo: borde del labio, labio, dientes, fondo, lengua, labio, borde
const COLS = 17, FILAS = 9;
function hacerBoca(d) {
  const g = new THREE.BufferGeometry(), n = COLS * FILAS, idx = [], c = new Float32Array(n * 3);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  for (let j = 0; j < FILAS - 1; j++) for (let i = 0; i < COLS - 1; i++) { const a = j * COLS + i; idx.push(a, a + COLS, a + 1, a + 1, a + COLS, a + COLS + 1); }
  const L = new THREE.Color(d.labio), osc = L.clone().multiplyScalar(0.62), filas = [L.clone().multiplyScalar(0.98), L, osc, new THREE.Color(0xf7f3ec), new THREE.Color(0x4a1218), new THREE.Color(0xc4505a), osc, L.clone().lerp(new THREE.Color(1, 1, 1), 0.1), L.clone().multiplyScalar(0.92)];
  filas.forEach((k, j) => { for (let i = 0; i < COLS; i++) k.toArray(c, (j * COLS + i) * 3); });
  g.setIndex(idx); const m = new THREE.Mesh(g, bocaMat); m.frustumCulled = false; return m;
}
function moverBoca(p, dt) {
  const b = p.boca, { d } = p, k = Math.min(1, dt * 14); let cambia = b.nueva;
  for (const n of ['animo', 'abre', 'ancho']) { const antes = b[n]; b[n] += (b['q' + n] - b[n]) * k; if (Math.abs(b[n] - antes) > 0.002) cambia = true; }
  if (!cambia) return; b.nueva = false;
  const P = b.malla.geometry.attributes.position, w = 2.35 * b.ancho, s = b.animo, Y = -5.15;
  for (let i = 0; i < COLS; i++) {
    const t = i / (COLS - 1) * 2 - 1, x = t * w, a = 1 - t * t, sube = s * (s > 0 ? 1.15 : 0.95) * (t * t - 0.35), cor = Math.sqrt(Math.max(0, a));
    const arr = Y + sube + b.abre * 0.5 * cor * (s > 0.2 ? 0.45 : 1), aba = Y + sube - b.abre * 1.75 * cor, gl = 0.34 * cor ** 0.8, arco = 0.09 * Math.cos(t * 9) * (1 - Math.abs(t));
    const ys = [arr + gl * 1.0 - arco, arr + gl * 0.45, arr, arr - Math.min(0.62, (arr - aba) * 0.45), arr - Math.min(0.62, (arr - aba) * 0.45) - (arr - aba) * 0.12, aba + (arr - aba) * 0.2, aba, aba - gl * 0.7, aba - gl * 1.35];
    const zs = [0.02, 0.2, 0.1, 0.03, -0.0, 0.03, 0.1, 0.26, 0.02];
    for (let j = 0; j < FILAS; j++) P.setXYZ(j * COLS + i, x, ys[j], relieve(d, x, ys[j]) + 0.05 + zs[j] * (0.25 + 0.75 * cor));
  }
  P.needsUpdate = true;
}

// ---------- Persona ----------
const UNO = new THREE.Vector3(1, 1, 1), m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), a1 = new THREE.Vector3(), a2 = new THREE.Vector3(), a3 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
const base = (d, h, out) => { a1.copy(d).normalize(); a2.copy(h).addScaledVector(a1, -h.dot(a1)).normalize(); a3.crossVectors(a1, a2); return out.makeBasis(a1, a2, a3); };
export function crear(d, rasgos = {}) {
  const raiz = new THREE.Group(), H = {}, lista = d.huesos.map((n) => (H[n] = new THREE.Bone()));
  const cadera = new THREE.Vector3(0, -46.8, -2);
  const pivote = { pelvis: cadera, pecho: cadera, cabeza: V([0, -9, -1.6]) };
  d.brazos.forEach(([h, c, m], i) => { const l = i ? 'D' : 'I'; pivote['brazo' + l] = V(h); pivote['antebrazo' + l] = V(c); pivote['mano' + l] = V(m); const e = V(d.brazos[i][3]); pivote['dedos' + l] = V(m).addScaledVector(e, 6.2 * d.mano); });
  d.ojos.forEach((o, i) => { pivote[i ? 'ojoD' : 'ojoI'] = pivote[i ? 'parpadoD' : 'parpadoI'] = V(o); }); d.cejas.forEach((o, i) => { pivote[i ? 'cejaD' : 'cejaI'] = V(o); });
  const padre = { pecho: 'pelvis', cabeza: 'pecho', ojoI: 'cabeza', ojoD: 'cabeza', parpadoI: 'cabeza', parpadoD: 'cabeza', cejaI: 'cabeza', cejaD: 'cabeza' };
  for (const l of ['I', 'D']) Object.assign(padre, { ['brazo' + l]: 'pecho', ['antebrazo' + l]: 'pecho', ['mano' + l]: 'pecho', ['dedos' + l]: 'mano' + l });
  for (const n of d.huesos) { const p = padre[n]; H[n].position.copy(pivote[n]); if (p) { H[n].position.sub(pivote[p]); H[p].add(H[n]); } else raiz.add(H[n]); H[n].userData.reposo = H[n].position.clone(); }
  raiz.updateMatrixWorld(true);
  const malla = new THREE.SkinnedMesh(d.g, material); malla.frustumCulled = false; raiz.add(malla); malla.bind(new THREE.Skeleton(lista));
  const cara = new THREE.Group(); cara.position.copy(pivote.cabeza).negate(); H.cabeza.add(cara); // en las medidas de la cabeza
  const boca = { malla: hacerBoca(d), animo: 0.5, abre: 0, ancho: 1, qanimo: 0.5, qabre: 0, qancho: 1, nueva: true }; cara.add(boca.malla);
  const p = { d, raiz, H, malla, cara, boca, rasgos, parpadea: 1 + Math.random() * 4, abierto: 1, gx: 0, gy: 0, mx: 0, my: 0, ladea: 0,
    brazos: d.brazos.map(([h, c, m, e, l], i) => { const D = V(e), s = i ? 1 : -1, codo = new THREE.Vector3(0, 0, -1); return { s, h: V(h).sub(cadera), dir: D, inv: base(D, codo, new THREE.Matrix4()).clone().invert(), invMano: base(D, new THREE.Vector3(0, 0, -1), new THREE.Matrix4()).clone().invert(), n: ['brazo', 'antebrazo', 'mano', 'dedos'].map((x) => x + (i ? 'D' : 'I')) }; }) };
  return p;
}
// Lleva la muñeca a un punto (en las medidas del pecho) doblando el codo. palma: hacia dónde mira la palma; dedos: hacia dónde apuntan
const t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), t3 = new THREE.Vector3(), t4 = new THREE.Vector3();
export function brazo(p, i, muneca, dedos, palma, cierra = 0, codoFuera = 0.45) {
  const b = p.brazos[i], { H, d } = p, L1 = d.largoBrazo, L2 = d.largoAntebrazo;
  t1.copy(muneca).sub(b.h); const D = Math.min(t1.length(), (L1 + L2) * 0.995), x = (L1 * L1 - L2 * L2 + D * D) / (2 * D), y = Math.sqrt(Math.max(0, L1 * L1 - x * x)); t1.normalize();
  t2.set(b.s * codoFuera, -1, -0.35).addScaledVector(t1, -t1.dot(t2)).normalize(); // hacia dónde sale el codo
  t3.copy(b.h).addScaledVector(t1, x).addScaledVector(t2, y); // codo
  const mu = t4.copy(b.h).addScaledVector(t1, D);
  const pone = (n, pos, dir, lado, inv) => { base(dir, lado, m1).multiply(inv); H[n].position.copy(pos); H[n].quaternion.setFromRotationMatrix(m1); };
  pone(b.n[0], b.h, a1.copy(t3).sub(b.h).clone(), t2, b.inv); pone(b.n[1], t3, mu.clone().sub(t3), t2, b.inv); pone(b.n[2], mu, dedos, palma, b.invMano);
  // cerrar los dedos: girarlos hacia la palma (en reposo la palma mira a -z)
  H[b.n[3]].quaternion.setFromAxisAngle(t1.crossVectors(b.dir, t2.set(0, 0, -1)).normalize(), cierra * 1.5);
}
// Gestos de la cara. animo -1..1, susto 0..1, mira: punto en las medidas de la raíz
export function gesto(p, t, dt, { animo = 0.5, susto = 0, cerrados = 0, mira = null, habla = 0, giro = 0.62 } = {}) {
  const { H, boca, rasgos: r } = p, k = Math.min(1, dt * 7);
  if (mira) {
    H.cabeza.parent.updateMatrixWorld(); // la cabeza acompaña a los ojos sin llegar del todo
    t1.copy(mira); p.raiz.localToWorld(t1); H.pecho.worldToLocal(t1).sub(H.cabeza.position).sub(t2.set(0, 9, 0));
    const yaw = THREE.MathUtils.clamp(Math.atan2(t1.x, t1.z), -1.25, 1.25), pit = THREE.MathUtils.clamp(Math.atan2(-t1.y, Math.hypot(t1.x, t1.z)), -0.6, 0.75);
    p.gx += (yaw * (Math.abs(yaw) > 0.5 ? 0.88 : giro) - p.gx) * k; p.gy += (pit * 0.75 - p.gy) * k; p.mx += (yaw - p.gx - p.mx) * Math.min(1, dt * 18); p.my += (pit - p.gy - p.my) * Math.min(1, dt * 18);
  }
  H.cabeza.rotation.set(p.gy + 0.02 * Math.sin(t * 0.9), p.gx, p.ladea + 0.03 * Math.sin(t * 0.63), 'YXZ');
  const mx = THREE.MathUtils.clamp(p.mx, -0.5, 0.5), my = THREE.MathUtils.clamp(p.my, -0.35, 0.4) + (r.shyLook ? 0.12 : 0);
  H.ojoI.rotation.set(my, mx + 0.03, 0, 'YXZ'); H.ojoD.rotation.set(my, mx - 0.03, 0, 'YXZ');
  // párpados
  if (t > p.parpadea) p.parpadea = t + 2 + Math.random() * 4.5; const cierra = p.parpadea - t < 0.13 ? 1 : 0;
  let abre = 1 + susto * 0.35 - Math.max(0, animo - 0.75) * 0.55 - Math.max(0, -animo) * 0.2; if (r.lids) abre -= 0.42; if (r.brows === 'angry') abre -= 0.18; if (r.bigEyes) abre += 0.12;
  abre = Math.min(abre, 1 - cerrados * 1.0) * (1 - cierra); p.abierto += (abre - p.abierto) * Math.min(1, dt * 26);
  const ang = (a) => -(-0.5 + a * 0.86) - my * -0.3; H.parpadoI.rotation.x = ang(p.abierto); H.parpadoD.rotation.x = ang(r.wink && cierra ? 0.95 : p.abierto);
  // cejas
  const enfado = r.brows === 'angry' ? 0.34 : 0, pena = Math.max(0, -animo) * 0.32;
  for (const [n, s] of [['cejaI', -1], ['cejaD', 1]]) { const h = H[n]; h.position.copy(h.userData.reposo); h.position.y += susto * 1.0 + Math.max(0, animo - 0.4) * 0.45 - (enfado ? 0.75 : 0) + (r.brows === undefined && s > 0 ? 0.12 : 0); h.rotation.z = s * (enfado - pena) ; }
  // boca
  const hab = habla ? Math.abs(Math.sin(t * 11)) * 0.55 + 0.1 : 0;
  boca.qanimo = susto > 0.5 ? 0 : THREE.MathUtils.clamp(animo + (r.grin ? 0.2 : 0) - (enfado ? 0.75 : 0), -1, 1); boca.qabre = Math.max(hab, susto > 0.5 ? 0.95 : animo > 0.8 ? 0.85 : r.grin && animo > 0.4 ? 0.4 : 0); boca.qancho = susto > 0.5 ? 0.5 : habla ? 0.85 : 0.88 + Math.max(0, animo) * 0.35;
  moverBoca(p, dt);
}
// Echa el cuerpo hacia delante: la cabeza va al punto dado (en las medidas de la raíz)
export function cuerpo(p, cabeza) { const h = p.H.pecho; t1.copy(cabeza).sub(p.H.pelvis.position); const D = t1.length(); h.quaternion.setFromUnitVectors(t2.set(0, 1, 0), t1.normalize()); h.scale.set(1, D / 46.8, 1); }
export { relieve };
