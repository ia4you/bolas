// La carretera y el bosque por el que pasa. El coche no se mueve: se mueve el mundo a su alrededor.
import * as THREE from 'three';
import { Porcion, sembrar, abeto, seta, helecho, bulto, mata, flor, rama, camino as puntos } from '../bosque.js';

export const MEDIA = 3.3; // media anchura del asfalto, en metros
const col = (h) => new THREE.Color(h);

// ---------- El trazado ----------
const PASO = 1, LARGO = 9000, X = new Float32Array(LARGO), Z = new Float32Array(LARGO), A = new Float32Array(LARGO);
let salto = 0; // cada nivel empieza en otro punto del trazado
const rumbo = (s) => 0.42 * Math.sin(s / 61) + 0.22 * Math.sin(s / 33 + 1.1);
export function trazar(semilla) {
  salto = semilla * 137; let x = 0, z = 0;
  for (let i = 0; i < LARGO; i++) { const a = rumbo(i + salto) * Math.min(1, Math.max(0, i - 25) / 60); X[i] = x; Z[i] = z; A[i] = a; x += Math.sin(a) * PASO; z -= Math.cos(a) * PASO; }
}
const en = (T, s) => { s = Math.max(0, Math.min(LARGO - 2, s + 20)); const i = s | 0, f = s - i; return T[i] * (1 - f) + T[i + 1] * f; };
export const angulo = (s) => en(A, s);
export const curva = (s) => en(A, s + 1) - en(A, s);
// Punto del mundo a s metros de recorrido y d metros a la derecha del centro
export function sitio(s, d, y = 0, out = new THREE.Vector3()) { const a = angulo(s); return out.set(en(X, s) + Math.cos(a) * d, y, en(Z, s) + Math.sin(a) * d); }

// ---------- Material: gris hasta que recuperas los colores ----------
export const u = {
  uHor: { value: col(0x4f8f86) }, uCen: { value: col(0x12243a) }, uTinte: { value: new THREE.Color(0.34, 0.68, 0.54) }, uSatA: { value: 0 }, uSatB: { value: 0 }, uF: { value: 999 }, uOnda: { value: col(0xffffff) }, uCresta: { value: 0 },
  uDet: { value: null }, uT: { value: 0 }, uAlCoche: { value: new THREE.Matrix4() }, uSirena: { value: new THREE.Color(0, 0, 0) }, uFaro: { value: 1 }
};
const COMUN = /* glsl */`
  uniform vec3 uHor; uniform vec3 uTinte; uniform vec3 uSirena; uniform float uFaro; uniform mat4 uAlCoche; uniform float uT;
  float faro(vec3 p) { float f = -p.z; return uFaro * smoothstep(2.5, 7.0, f) * (1.0 - smoothstep(14.0, 52.0, f)) * smoothstep(0.62, 0.12, abs(p.x) / (f + 2.0)); }`;
const PINTA = /* glsl */`
  uniform float uSatA; uniform float uSatB; uniform float uF; uniform vec3 uOnda; uniform float uCresta;
  vec3 pinta(vec3 c, float dist) {
    float g = dot(c, vec3(0.3, 0.55, 0.15)), tras = uF - dist; c = mix(vec3(g) * vec3(0.9, 0.97, 1.1), c, mix(uSatA, uSatB, smoothstep(0.0, 7.0, tras)));
    c += uOnda * uCresta * exp(-tras * tras * 0.03) * (0.25 + g); return c * 1.3 + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 200.0;
  }`;
const matCosas = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: /* glsl */`
  ${COMUN}
  attribute float luz; attribute vec4 propio; attribute float mece; attribute vec3 detalle;
  varying vec3 vC; varying vec3 vDet; varying float vD; varying float vN;
  void main() {
    vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); w.xz += mece * vec2(sin(uT * 1.7 + instanceMatrix[3].x + position.y), cos(uT * 1.3 + instanceMatrix[3].z)) * 1.4;
    vec3 p = (uAlCoche * w).xyz; vD = length(p.xz); float l = luz * (0.62 + faro(p) * 0.85);
    vC = mix(uTinte, propio.rgb, propio.a * 0.8 + 0.1) * l + uSirena * luz * exp(-vD * 0.1); vN = smoothstep(16.0, 92.0, vD); vC = mix(vC, uHor * 0.92, vN * 0.94); vDet = detalle; gl_Position = projectionMatrix * viewMatrix * w;
  }`, fragmentShader: /* glsl */`
  uniform sampler2D uDet; varying vec3 vC; varying vec3 vDet; varying float vD; varying float vN; ${PINTA}
  void main() { vec3 c = vC; if (vDet.z > 0.5 && vD < 45.0) { vec3 d = texture2D(uDet, vDet.xy).rgb; c *= mix(vDet.z < 1.5 ? 0.42 + 0.95 * d.r : 0.72 + 0.5 * d.g, 1.0, vN); } gl_FragColor = vec4(pinta(c, vD), 1.0); }` });
const suelo = (asfalto) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: /* glsl */`
  ${COMUN} varying vec3 vP; varying vec2 vS;
  void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = (uAlCoche * w).xyz; vS = ${asfalto ? 'uv' : 'position.xz'}; gl_Position = projectionMatrix * viewMatrix * w; }`, fragmentShader: /* glsl */`
  ${COMUN} uniform sampler2D uDet; varying vec3 vP; varying vec2 vS; ${PINTA}
  void main() {
    float d = length(vP.xz), l = 0.6 + faro(vP) * 1.15; vec3 c;
    ${asfalto ? `
    float a = texture2D(uDet, vS * vec2(0.6, 0.5)).g, b = texture2D(uDet, vS * 0.09).b, x = abs(vS.x), nitido = 0.01 + d * 0.0035;
    c = vec3(0.235, 0.26, 0.33) * (0.72 + 0.34 * a + 0.22 * b) * (1.0 - 0.14 * exp(-pow((x - 1.55) * 2.2, 2.0)));
    float linea = smoothstep(0.075 + nitido, 0.075, abs(x - ${(MEDIA - 0.32).toFixed(2)})) + smoothstep(0.075 + nitido, 0.075, x) * step(fract(vS.y / 7.0), 0.45);
    c = mix(c, vec3(0.86, 0.84, 0.72), min(1.0, linea) * (0.75 + 0.25 * a)); float borde = smoothstep(${(MEDIA - 0.12).toFixed(2)}, ${(MEDIA + 0.3).toFixed(2)}, x + 0.35 * (b - 0.5)); c = mix(c, vec3(0.20, 0.27, 0.17), borde);`
    : 'float a = texture2D(uDet, vS * 0.42).b, b = texture2D(uDet, vS.yx * 0.093 + 0.37).b; c = mix(uTinte, vec3(0.36, 0.42, 0.24), 0.6) * (0.3 + 0.55 * a + 0.2 * b);'}
    c = c * l + uSirena * exp(-d * 0.1) * 0.6; c = mix(c, uHor * 0.92, smoothstep(14.0, 90.0, d) * 0.96); gl_FragColor = vec4(pinta(c, d), 1.0);
  }` });
const cieloMat = new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: /* glsl */`
  uniform vec3 uHor; uniform vec3 uCen; uniform sampler2D uDet; uniform float uT; varying vec3 vDir; ${PINTA}
  void main() {
    vec3 d = normalize(vDir), l = normalize(vec3(-13.0, 15.0, -34.0)), a = normalize(cross(l, vec3(0.0, 1.0, 0.0))), b = cross(a, l); vec3 c = mix(uHor, uCen, pow(clamp(d.y, 0.0, 1.0), 0.55));
    float r = acos(clamp(dot(d, l), -1.0, 1.0)); vec2 q = vec2(dot(d, a), dot(d, b)) / 0.085, n = d.xz / (abs(d.y) + 0.22);
    float nube = texture2D(uDet, n * 0.045 + uT * 0.0006).g * 0.6 + texture2D(uDet, n * 0.11 - uT * 0.0009).g * 0.4; nube = smoothstep(0.42, 0.85, nube) * smoothstep(0.02, 0.35, d.y);
    c += (0.05 + 0.5 * exp(-r * 5.0)) * nube * vec3(0.85, 0.92, 1.0) * 0.5 + vec3(0.75, 0.85, 1.0) * (0.34 * exp(-r * 9.0) + 0.1 * exp(-r * 2.2));
    vec3 luna = vec3(1.0, 0.97, 0.88) * (0.98 - 0.3 * smoothstep(0.35, 0.8, texture2D(uDet, q * 0.055 + 0.3).g)); c = mix(c, luna, smoothstep(1.0, 0.96, length(q)) * (1.0 - 0.35 * nube));
    gl_FragColor = vec4(pinta(c, 60.0 + 60.0 * max(0.0, d.y)), 1.0);
  }` });

export const mundo = new THREE.Group(); mundo.matrixAutoUpdate = false;
const cielo = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), cieloMat); cielo.frustumCulled = false; cielo.renderOrder = 5;
const tierra = new THREE.Mesh(new THREE.PlaneGeometry(260, 260, 1, 1).rotateX(-Math.PI / 2), suelo(false)); tierra.frustumCulled = false; tierra.renderOrder = 4;
const estrellas = (() => { const p = []; for (let i = 0; i < 500; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(380); v.y = Math.abs(v.y) + 25; p.push(v.x, v.y, v.z); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const e = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.5, color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false, fog: false })); e.frustumCulled = false; e.renderOrder = 6; return e; })();
const FILAS = 64, DS = 2, COLS = [-3.75, -3.3, -1.1, 1.1, 3.3, 3.75], ALT = [0.0, 0.05, 0.075, 0.075, 0.05, 0.0];
const pista = (() => {
  const g = new THREE.BufferGeometry(), n = FILAS * COLS.length, i = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage));
  for (let f = 0; f < FILAS - 1; f++) for (let c = 0; c < COLS.length - 1; c++) { const a = f * COLS.length + c, b = a + COLS.length; i.push(a, a + 1, b, a + 1, b + 1, b); } g.setIndex(i); const m = new THREE.Mesh(g, suelo(true)); m.frustumCulled = false; m.renderOrder = 3; return m;
})();
mundo.add(cielo, tierra, estrellas, pista); export const partes = { cielo, tierra, estrellas, pista };

// ---------- Bosque a los lados ----------
const azar = (n) => { const x = Math.sin(n * 127.1 + salto * 0.37) * 43758.5453; return x - Math.floor(x); };
const molde = (f) => { const q = new Porcion(); f(q); return q.hecha(); };
const tipos = []; // cada molde se dibuja de una vez con todas sus copias
const nuevo = (geo, max) => { const m = new THREE.InstancedMesh(geo, matCosas, max); m.frustumCulled = false; m.count = 0; mundo.add(m); const t = { m, max, n: 0 }; tipos.push(t); return t; };
let arboles, matas, extras, postes, ligero = false;
export function crearBosque() {
  u.uDet.value = new THREE.TextureLoader().load('detalle.png'); u.uDet.value.wrapS = u.uDet.value.wrapT = THREE.RepeatWrapping; u.uDet.value.anisotropy = 4;
  sembrar(41); arboles = [1, 2, 3].map(() => [2, 1, 0].map((c) => nuevo(molde((q) => abeto(q, 0, 0, 10, c)), [16, 44, 170][2 - c])));
  matas = [1, 2, 3].map(() => nuevo(molde((q) => { for (let i = 0; i < 7; i++) mata(q, Math.sin(i * 2.4) * 0.16 * i, Math.cos(i * 2.4) * 0.16 * i, 0.34, 4); }), 80));
  extras = [molde((q) => { seta(q, 0, 0, 0.5, col('#ff5f7e')); seta(q, 0.3, 0.1, 0.28, col('#ff5f7e')); }), molde((q) => { seta(q, 0, 0, 0.44, col('#ffc93d')); seta(q, -0.26, 0.14, 0.3, col('#ffc93d')); }), molde((q) => seta(q, 0, 0, 0.55, col('#ac92ff'))),
    molde((q) => bulto(q, 0, 0.1, 0, 0.7, 0.45, 0.55, { col: col('#8b8f96'), k: 0.4, musgo: 0.9, rugoso: 0.2 })), molde((q) => helecho(q, 0, 0, 0.9)), molde((q) => { for (let i = 0; i < 7; i++) flor(q, Math.sin(i * 2.4) * 0.13 * i, Math.cos(i * 2.4) * 0.13 * i, 0.26, col(['#ffffff', '#ff9fc4', '#ffe27a'][i % 3])); })].map((g) => nuevo(g, 26));
  postes = nuevo(molde((q) => { rama(q, puntos(3, (t) => new THREE.Vector3(0, t * 0.8, 0)), [0.06, 0.055, 0.05], 7, { col: col('#f1efe6'), k: 0.9, arruga: 0, tipo: 0 }); rama(q, puntos(2, (t) => new THREE.Vector3(0, 0.62 + t * 0.1, 0)), [0.068, 0.068], 7, { col: col('#ff5a3c'), k: 1, arruga: 0, tipo: 0, ao: () => 1.5 }); }), 30);
}
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), E = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
function planta(t, s, d, esc, giro) { if (t.n >= t.max) return; sitio(s, d, 0, P); t.m.setMatrixAt(t.n++, M.compose(P, Q.setFromAxisAngle(Y, giro), E.setScalar(esc))); }
let hecho = -99;
export function aligerar() { ligero = true; hecho = -99; }
export function mover(s, posicion, t) {
  u.uT.value = t; cielo.position.copy(posicion); estrellas.position.copy(posicion); tierra.position.set(0, 0, 0);
  if (Math.abs(s - hecho) < 2) return; hecho = s;
  // el suelo va por baldosas, para que su dibujo no se deslice
  const g = tierra.geometry.attributes.position; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b], i) => g.setXYZ(i, posicion.x + a * 130, 0, posicion.z + b * 130)); g.needsUpdate = true;
  const p = pista.geometry.attributes.position, w = pista.geometry.attributes.uv, s0 = Math.floor(s / DS) * DS - 14;
  for (let f = 0; f < FILAS; f++) for (let c = 0; c < COLS.length; c++) { sitio(s0 + f * DS, COLS[c], ALT[c], P); const i = f * COLS.length + c; p.setXYZ(i, P.x, P.y, P.z); w.setXY(i, COLS[c], (s0 + f * DS) % 700); }
  p.needsUpdate = w.needsUpdate = true;
  tipos.forEach((x) => { x.n = 0; });
  const cada = (paso, atras, lejos, f) => { for (let k = Math.ceil((s - atras) / paso); k * paso < s + lejos; k++) f(k, k * paso); };
  cada(1.15, 9, ligero ? 70 : 96, (k, z) => { const r = azar(k), lado = k % 2 ? 1 : -1, d = lado * (5.9 + azar(k + 0.3) ** 1.7 * 30), h = 0.62 + r * 0.75, zz = z + azar(k + 0.7) * 2 - 1, l = Math.hypot(zz - s, d); planta(arboles[Math.floor(r * 2.99)][l < (ligero ? 10 : 15) ? 0 : l < (ligero ? 24 : 36) ? 1 : 2], zz, d, h, k * 2.4); });
  cada(0.62, 4, ligero ? 24 : 42, (k, z) => { const r = azar(k + 0.11); planta(matas[Math.floor(r * 2.99)], z, (k % 2 ? 1 : -1) * (4.05 + azar(k + 0.21) ** 1.5 * 6), 0.7 + r * 0.7, k * 1.7); });
  cada(1.7, 4, ligero ? 34 : 60, (k, z) => { const r = azar(k + 0.17); planta(extras[Math.floor(r * 5.99)], z, (k % 2 ? 1 : -1) * (4.3 + azar(k + 0.27) * 3.6), 0.75 + azar(k + 0.4) * 0.8, k * 2.1); });
  cada(12, 4, 90, (k, z) => { planta(postes, z, -4.0, 1, 0); planta(postes, z, 4.0, 1, 0); });
  tipos.forEach((x) => { x.m.count = x.n; x.m.instanceMatrix.needsUpdate = true; });
}
export const rehacer = () => { hecho = -99; };
let ola = null;
export function pintar(color, nivel) { if (ola) u.uSatA.value = ola.nivel; ola = { t: 0, nivel }; u.uSatB.value = nivel; u.uOnda.value.copy(color); }
export function borrar(nivel = 0.12) { ola = null; u.uSatA.value = u.uSatB.value = nivel; u.uF.value = 999; u.uCresta.value = 0; }
export function moverOla(dt) { if (!ola) return; ola.t += dt; const p = ola.t / 2.6; u.uF.value = p * p * 90 + p * 45; u.uCresta.value = 0.9 * Math.max(0, 1 - p); if (p >= 1) { u.uSatA.value = ola.nivel; u.uF.value = 999; ola = null; } }
