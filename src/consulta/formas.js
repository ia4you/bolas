// Los órganos y los instrumentos. Los órganos se escriben como funciones de distancia (en centímetros, ya en su sitio del cuerpo) y masa() los convierte en malla.
import { THREE, V, PI } from './sala.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Bloque } from '../persecucion/piezas.js';
const F = new THREE.SphereGeometry(1, 10, 7), RB = (x, y, z, q = 0.02) => new RoundedBoxGeometry(x, y, z, 2, Math.min(q, x / 2.01, y / 2.01, z / 2.01)), cil = (a, b, h, n = 18) => new THREE.CylinderGeometry(a, b, h, n);
export const brilla = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 });

const elip = (p, c, r) => (Math.hypot((p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]) - 1) * Math.min(...r);
const tubo = (p, a, b, r) => { const d = [0, 1, 2].map((i) => b[i] - a[i]), q = [0, 1, 2].map((i) => p[i] - a[i]), t = Math.max(0, Math.min(1, (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2))); return Math.hypot(q[0] - t * d[0], q[1] - t * d[1], q[2] - t * d[2]) - r; };
const une = (k, ...l) => l.reduce((a, b) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; });
export function masa({ f, a: A, b: B, q: paso }) {
  const n = [0, 1, 2].map((i) => Math.ceil((B[i] - A[i]) / paso) + 1), id = (i, j, k) => i + n[0] * (j + n[1] * k), v = new Float32Array(n[0] * n[1] * n[2]);
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) v[id(i, j, k)] = f([A[0] + i * paso, A[1] + j * paso, A[2] + k * paso]);
  const pos = [], nor = [], idx = [], ver = new Int32Array(v.length).fill(-1), ar = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) ar.push([a, a | b]);
  const es = (a) => [a & 1, a >> 1 & 1, a >> 2 & 1];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    let m = 0; const s = [0, 0, 0]; for (const [a, b] of ar) { const p = es(a), q = es(b), x = v[id(i + p[0], j + p[1], k + p[2])], y = v[id(i + q[0], j + q[1], k + q[2])]; if (x < 0 === y < 0) continue; const t = x / (x - y); m++; for (let u = 0; u < 3; u++) s[u] += p[u] + (q[u] - p[u]) * t; } if (!m) continue;
    ver[id(i, j, k)] = pos.length / 3; const P = [i, j, k].map((q, u) => A[u] + (q + s[u] / m) * paso); pos.push(...P); const g = normal(f, P, paso * 0.5); nor.push(g.x, g.y, g.z);
  }
  const S = [1, n[0], n[0] * n[1]]; for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const o = id(i, j, k); for (let u = 0; u < 3; u++) { const a = v[o] < 0, b = v[o + S[u]] < 0; if (a === b) continue; const p = S[(u + 1) % 3], q = S[(u + 2) % 3], c = [ver[o - p - q], ver[o - q], ver[o], ver[o - p]]; if (!a) c.reverse(); idx.push(c[0], c[1], c[2], c[0], c[2], c[3]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
const normal = (f, p, h) => V(...[0, 1, 2].map((u) => { const a = [...p], b = [...p]; a[u] += h; b[u] -= h; return f(a) - f(b); })).normalize();

// La persona nos mira: su izquierda queda a la derecha de la imagen. cara: dónde van los ojos y su tamaño
const arruga = (p) => 0.24 * Math.sin(p[0] * 1.1 + p[1] * 1.5 + 1.8 * Math.sin(p[2] * 0.7 + p[0] * 0.5));
const zigzag = (() => { const l = []; for (let i = 0; i <= 60; i++) { const k = i / 60, f = Math.floor(k * 4.999), u = k * 5 - f; l.push(V((f % 2 ? -1 : 1) * (u - 0.5) * 13, -42 - f * 2.5 - (u > 0.85 ? (u - 0.85) * 8 : 0), 2 + 1.2 * Math.cos(k * 30))); } return l; })();
const rinon = (p, s) => Math.max(elip(p, [s * 10, -38, 3], [2.7, 4.2, 2.6]), -elip(p, [s * 7, -38, 3], [1.5, 1.8, 3]));
const cor = (p) => une(1.3, une(2.6, elip(p, [-2.6, 1.7, 0], [3.3, 3.3, 3]), elip(p, [2.6, 1.5, 0], [3.4, 3.5, 3]), elip(p, [0.2, -1.2, 0], [3.6, 3, 2.7]), elip(p, [0.7, -4, 0], [1.7, 2.6, 1.6])), tubo(p, [-0.4, 3, -1], [-0.2, 7, -1.2], 1.15), tubo(p, [-0.2, 7, -1.2], [2.9, 7.2, -1.2], 1), tubo(p, [-2.8, 3, -1.2], [-3.1, 6.8, -1.4], 0.85));
export const TORSO = { f: (p) => Math.max(une(6, elip(p, [0, 27, 0], [9.6, 12.4, 10.6]), tubo(p, [0, 16, -1], [0, 0, -1], 5.2), elip(p, [0, -14, -1], [18.5, 20, 12]), elip(p, [0, -36, 0], [16.5, 19, 11.5]), elip(p, [0, -50, -1], [18.5, 12, 12.5]), ...[-1, 1].flatMap((s) => [elip(p, [s * 18, -5, -1], [7, 7, 7]), tubo(p, [s * 20, -6, -1], [s * 27, -24, -1], 4.8)])), -(p[1] + 56), Math.abs(p[0]) * 0.94 - 28.5), a: [-34, -59, -16], b: [34, 43, 16], q: 1.9 };
const FORMA = {
  gehirn: { f: (p) => une(0.9, elip(p, [-3.2, 31, 0], [4.4, 5.8, 7.6]), elip(p, [3.2, 31, 0], [4.4, 5.8, 7.6])) + arruga(p), a: [-9, 23, -10], b: [9, 39, 10], q: 0.62, c: 0xffb3c4, cara: [3.4, 30.5, 1.9] },
  luftroehre: { f: (p) => une(1.5, tubo(p, [0, 13, 0], [0, -4, 0], 1.3), tubo(p, [0, -4, 0], [-6, -8, 0], 0.9), tubo(p, [0, -4, 0], [6, -8, 0], 0.9)) + 0.12 * Math.sin(p[1] * 4), a: [-9, -11, -3], b: [9, 16, 3], q: 0.42, c: 0xffd9c4, cara: [0, 7, 0.9] },
  lunge: { f: (p) => Math.min(...[-1, 1].map((s) => Math.max(elip(p, [s * 8.3, -11, 0], [6, 12.5, 7]), -elip(p, [2.5, -15, 4], [6, 7, 7])))), a: [-16, -25, -8], b: [16, 3, 8], q: 0.95, c: 0xff9aa6, cara: [-8.8, -11, 2] },
  herz: { f: (p) => cor([(p[0] - 1.8) / 0.95, (p[1] + 13.5) / 0.95, (p[2] - 5.5) / 0.95]) * 0.95, a: [-6, -22.5, -0.5], b: [9.5, -4, 11.5], q: 0.55, c: 0xff4d5e, cara: [1.9, -13.1, 2] },
  leber: { f: (p) => une(4, elip(p, [-7, -28, 2], [7.6, 5.2, 6]), elip(p, [1, -26.5, 3.5], [6, 2.6, 4])), a: [-17, -36, -7], b: [10, -20, 11], q: 0.6, c: 0xb5503c, cara: [-7.5, -28, 2.3] },
  magen: { f: (p) => une(3, elip(p, [8.4, -28.5, 3], [4.4, 5.4, 4.4]), elip(p, [5, -34, 4], [4.6, 3, 3.6]), tubo(p, [5, -34, 4], [-1.5, -33.5, 4], 1.7), tubo(p, [7, -25, 2], [4, -20, 1], 1.2)), a: [-5, -40, -4], b: [15, -17, 10], q: 0.55, c: 0xffb27a, cara: [8, -29.5, 2.1] },
  nieren: { f: (p) => Math.min(rinon(p, -1), rinon(p, 1)), a: [-14, -44, -1], b: [14, -32, 8], q: 0.5, c: 0xc2415a, cara: [10, -37.5, 1.3] },
  darm: { geo: () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(zigzag), 170, 1.45, 9), c: 0xff8f86 }
};
const caraGeo = (() => { const b = new Bloque(); for (const q of [-1, 1]) b.pon(F, 0x14181d, [q * 0.42, 0.2, 0], { esc: [0.13, 0.2, 0.07] }).pon(F, 0xffffff, [q * 0.38, 0.28, 0.06], { esc: [0.05, 0.06, 0.03] }).pon(F, 0xff8fa4, [q * 0.78, -0.1, -0.05], { esc: [0.14, 0.08, 0.04] }); return b.pon(new THREE.TorusGeometry(0.24, 0.045, 5, 12, PI * 0.8), 0x14181d, [0, -0.02, 0], { rot: [0, 0, PI * 1.1] }).geo(); })();
export const cara = caraGeo;
// Devuelve la pieza centrada en su propio centro, y ese centro (en centímetros del cuerpo)
export function organo(id) {
  const q = FORMA[id], geo = q.geo ? q.geo() : masa(q), g = new THREE.Group(); geo.computeBoundingBox(); const c = geo.boundingBox.getCenter(V()), t = geo.boundingBox.getSize(V()); const malla = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: q.c, roughness: 0.32 })), d = new THREE.Group(); d.add(malla);
  const p = q.cara ? [q.cara[0], q.cara[1], 14] : [-1.5, -47, 4.6], s = q.cara ? q.cara[2] : 1.4, k = new THREE.Mesh(caraGeo, brilla); k.scale.setScalar(s); if (q.cara) { while (q.f(p) > 0.02 && p[2] > -10) p[2] -= Math.max(0.03, q.f(p) * 0.4); const n = normal(q.f, p, 0.3); k.position.set(p[0], p[1], p[2] + 0.12 * s); k.lookAt(n.multiplyScalar(10).add(k.position)); } else k.position.set(...p);
  d.add(k); d.position.copy(c).negate(); g.add(d); return { g, centro: c, lado: Math.max(t.x, t.y), geo };
}
export const piel = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 w = modelMatrix*vec4(position,1.); n = normalize(mat3(modelMatrix)*normal); v = normalize(cameraPosition-w.xyz); gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: 'varying vec3 n; varying vec3 v; void main(){ vec3 N = normalize(n), W = normalize(v); float f = 1.-max(0.,dot(N,W)); float s = pow(max(0.,dot(N,normalize(normalize(vec3(-.5,.8,.6))+W))),90.); gl_FragColor = vec4(mix(vec3(.55,.86,.95),vec3(1.),f*.6+s), clamp(.2+.8*pow(f,1.8)+s*.6,0.,.95)); }' });

// Instrumentos: de unos 20 cm y tumbados a lo largo de x; cada uno es una sola malla
const Z = { rot: [0, 0, PI / 2] }, me = 0xc3ced6, curva = (l, n = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map((p) => V(...p))), n, 0.0085, 8);
const INS = {
  spritze: (b) => b.pon(cil(0.018, 0.018, 0.12), 0xd9f1ff, [0, 0, 0], Z).pon(cil(0.0186, 0.0186, 0.07), 0x57c7ff, [-0.022, 0, 0], Z).pon(cil(0.019, 0.019, 0.012), 0x25303a, [0.02, 0, 0], Z).pon(cil(0.006, 0.006, 0.1), 0xffffff, [0.07, 0, 0], Z).pon(cil(0.021, 0.021, 0.006), 0xffffff, [0.12, 0, 0], Z).pon(cil(0.03, 0.03, 0.005), 0xffffff, [0.06, 0, 0], Z).pon(cil(0.007, 0.003, 0.02), 0xff8a3a, [-0.068, 0, 0], Z).pon(cil(0.0018, 0.0018, 0.05, 6), 0x8d9aa5, [-0.1, 0, 0], Z),
  thermometer: (b) => { b.pon(RB(0.18, 0.024, 0.036, 0.011), 0xffffff, [0.02, 0, 0]).pon(cil(0.007, 0.009, 0.03), 0x8d9aa5, [-0.08, 0, 0], Z).pon(RB(0.07, 0.004, 0.027, 0.002), 0xa8dcb6, [0.03, 0.0115, 0]).pon(cil(0.008, 0.008, 0.006), 0x3f8cff, [0.09, 0.012, 0]); const s = (x, z, w, h) => b.pon(new THREE.BoxGeometry(w, 0.001, h), 0x12301c, [0.03 + x, 0.0142, z]); // 38,5
    for (const [i, t] of [[-1, 'abgcd'], [0, 'abcdefg'], [1, 'afgcd']].entries()) { const x = t[0] * 0.018; for (const k of t[1]) ({ a: () => s(x, -0.008, 0.009, 0.002), g: () => s(x, 0, 0.009, 0.002), d: () => s(x, 0.008, 0.009, 0.002), b: () => s(x + 0.005, -0.004, 0.002, 0.008), c: () => s(x + 0.005, 0.004, 0.002, 0.008), e: () => s(x - 0.005, 0.004, 0.002, 0.008), f: () => s(x - 0.005, -0.004, 0.002, 0.008) })[k](); if (i === 1) s(x + 0.0095, 0.008, 0.002, 0.003); } },
  mullbinde: (b) => { b.pon(cil(0.042, 0.042, 0.07, 28), 0xfff4e2, [-0.02, 0.012, 0], { rot: [PI / 2, 0, 0] }).pon(new THREE.BoxGeometry(0.1, 0.004, 0.068), 0xfff4e2, [0.03, -0.028, 0]); for (const r of [0.034, 0.025, 0.016]) b.pon(new THREE.TorusGeometry(r, 0.0018, 5, 24), 0xc9b08c, [-0.02, 0.012, 0.0352]); },
  reflexhammer: (b) => b.pon(cil(0.0055, 0.0055, 0.15, 10), me, [0.035, 0, 0], Z).pon(RB(0.075, 0.02, 0.022, 0.009), 0x2f7df0, [0.09, 0, 0]).pon(new THREE.CylinderGeometry(0.036, 0.036, 0.026, 3), 0xff6f5e, [-0.05, 0, 0], { rot: [0, 0.52, 0], esc: [1, 1, 1.25] }),
  stethoskop: (b) => { for (const s of [-1, 1]) b.pon(curva([[-0.09, 0, s * 0.028], [-0.045, 0, s * 0.045], [0, 0, s * 0.032], [0.035, 0, 0]], 18), 0x25405e).pon(curva([[-0.13, 0, s * 0.012], [-0.115, 0, s * 0.026], [-0.088, 0, s * 0.028]], 8), me).pon(F, 0x25303a, [-0.132, 0, s * 0.01], { esc: 0.011 }); b.pon(curva([[0.033, 0, 0], [0.075, 0, 0.004], [0.105, 0, -0.02], [0.095, 0, -0.055], [0.05, 0, -0.06]], 24), 0x25405e).pon(cil(0.026, 0.024, 0.016, 22), me, [0.035, 0, -0.062]).pon(cil(0.02, 0.02, 0.018, 22), 0xf4f7f8, [0.035, 0.002, -0.062]); },
  pflaster: (b) => { b.pon(RB(0.15, 0.008, 0.045, 0.02), 0xf0b48a).pon(RB(0.046, 0.01, 0.043, 0.004), 0xffe2c8, [0, 0.001, 0]); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.pon(F, 0xc98a62, [s * (0.036 + (i % 3) * 0.011), 0.004, i < 3 ? -0.009 : 0.009], { esc: 0.0014 }); },
  schere: (b) => { for (const s of [-1, 1]) { const m = new THREE.Matrix4().makeRotationY(s * 0.2).setPosition(0, s * 0.002, 0), o = { dentro: m }; b.pon(cil(0.0025, 0.0085, 0.1, 10), me, [-0.05, 0, 0], { ...Z, ...o }).pon(cil(0.006, 0.006, 0.06, 10), me, [0.03, 0, 0], { ...Z, ...o }).pon(new THREE.TorusGeometry(0.02, 0.0065, 8, 22), 0xff6f5e, [0.078, 0, 0], { rot: [PI / 2, 0, 0], ...o }); } b.pon(cil(0.007, 0.007, 0.016, 12), 0x8d9aa5); },
  pinzette: (b) => { for (const s of [-1, 1]) b.pon(RB(0.15, 0.006, 0.012, 0.003), me, [-0.01, 0, s * 0.012], { rot: [0, s * 0.13, 0] }).pon(RB(0.035, 0.007, 0.013, 0.003), 0x8fa0ac, [0.02, 0.001, s * 0.0155], { rot: [0, s * 0.13, 0] }); b.pon(RB(0.03, 0.007, 0.016, 0.004), 0x2fa79b, [0.072, 0, 0]); }
};
export function instrumento(id) { const b = new Bloque(), g = new THREE.Group(); INS[id](b); g.add(new THREE.Mesh(b.geo(), brilla)); return g; }
