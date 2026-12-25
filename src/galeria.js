// Tu galería: los colores descubiertos flotan como planetas. Se cogen con la mano o de lejos, y pintan el mundo.
import * as J from './juego.js';
import { THREE, escena } from './juego.js';
import * as Mundo from './mundo.js';

const $ = (s) => document.querySelector(s), N = 36, RAD = 0.095;
export const grupo = new THREE.Group(); grupo.visible = false; escena.add(grupo);
const mat = new THREE.ShaderMaterial({
  uniforms: { uT: { value: 0 }, uLuz: { value: new THREE.Vector3(0.45, 0.8, 0.4).normalize() } },
  vertexShader: /* glsl */`
    attribute vec3 tinte; attribute vec3 dato; varying vec3 vP; varying vec3 vN; varying vec3 vV; varying vec3 vT; varying vec3 vD;
    void main() { vP = position; vT = tinte; vD = dato; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vN = mat3(modelMatrix) * mat3(instanceMatrix) * position; vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: /* glsl */`
    uniform float uT; uniform vec3 uLuz; varying vec3 vP; varying vec3 vN; varying vec3 vV; varying vec3 vT; varying vec3 vD;
    void main() {
      vec3 n = normalize(vN), p = vP * 1.0; float canto = 1.0 - max(0.0, dot(n, normalize(vV)));
      if (vD.x < 0.5) { gl_FragColor = vec4(vec3(0.75, 0.8, 0.9), 0.05 + 0.4 * canto * canto); return; } // sin descubrir: solo el contorno
      float s = vD.y, b = sin(p.y * (7.0 + 5.0 * fract(s * 3.7)) + 1.4 * sin(p.x * 3.0 + s * 9.0 + uT * 0.4) + 1.1 * sin(p.z * 4.0 - uT * 0.3));
      vec3 c = vT * (0.93 + 0.13 * b) + 0.06 * smoothstep(0.75, 1.0, b);
      c *= 0.62 + 0.45 * max(0.0, dot(n, uLuz) * 0.7 + 0.3);
      c += (vT * 0.6 + 0.25) * canto * canto * canto + vD.z * 0.16;
      gl_FragColor = vec4(c, 1.0);
    }`, transparent: true });
const mallas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 18), mat, N); mallas.frustumCulled = false;
const tinte = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3), dato = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3);
mallas.geometry.setAttribute('tinte', tinte); mallas.geometry.setAttribute('dato', dato);
const anillos = new THREE.InstancedMesh(new THREE.RingGeometry(1.35, 1.85, 48).rotateX(-Math.PI / 2 + 0.4), new THREE.MeshBasicMaterial({ color: 0xffe9a8, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false, fog: false }), N); anillos.frustumCulled = false;
grupo.add(mallas, anillos);
{ // las luces de la mesa se apagan con ella: aquí van otras iguales para las manos
  const a = new THREE.DirectionalLight(0xffffff, 0.85 * Math.PI), b = new THREE.DirectionalLight(0xa9bfff, 0.35 * Math.PI);
  a.position.set(5, 12, 7); b.position.set(-7, 5, -8); grupo.add(new THREE.HemisphereLight(0xe2eaff, 0x161b21, 0.8 * Math.PI), a, b, a.target, b.target);
}
export const planetas = Array.from({ length: N }, (_, k) => ({ k, si: false, raro: false, p: new THREE.Vector3(), v: new THREE.Vector3(), casa: new THREE.Vector3(), mano: null, tam: 1, color: new THREE.Color().setHSL(k / N, 0.8, 0.5), name: J.COLORS[k][0] }));
export let abierta = false;
let sel = null, giro = 0;

function ficha() {
  const n = planetas.filter((q) => q.si).length, q = sel;
  $('#galCuenta').textContent = n + ' de ' + N + ' colores';
  $('#galFicha').innerHTML = q ? '<div class="found"><div class="orb' + (q.raro ? ' rare' : '') + '" style="--c:#' + q.color.getHexString() + '"></div><div><strong>' + q.name + (q.raro ? ' <span class="badge">Brillante</span>' : '') + '</strong><p>' + J.COLORS[q.k][1] + '</p></div></div>'
    : '<p>' + (n ? 'Coge un planeta: el mundo se pinta de su color. Con la palanca del mando te mueves.' : 'Aquí flotarán los colores que descubras. Gana niveles para llenarla.') + '</p>';
}
export function abrir(centro, yaw) {
  abierta = true; sel = null; giro = 0;
  grupo.position.set(centro.x, 0, centro.z); grupo.rotation.y = yaw;
  // Tres anillos alrededor; los descubiertos, primero y delante
  const orden = planetas.slice();
  orden.forEach((q) => { q.si = !!J.album[q.k]; q.raro = !!J.album['r' + q.k]; q.mano = null; q.v.set(0, 0, 0); });
  orden.sort((a, b) => b.si - a.si || a.k - b.k);
  orden.forEach((q, i) => {
    const f = Math.floor(i / 12), j = i % 12, lado = j % 2 ? -1 : 1, a = lado * Math.ceil(j / 2) * (Math.PI / 6) + f * 0.26;
    const r = [1.15, 1.75, 2.35][f];
    q.casa.set(Math.sin(a) * r, [1.02, 1.45, 0.85][f] + 0.14 * Math.sin(j * 2.1), -Math.cos(a) * r); q.p.copy(q.casa).multiplyScalar(1.6);
    q.color.toArray(tinte.array, q.k * 3); dato.setXYZ(q.k, q.si ? 1 : 0, (q.k * 0.618) % 1, 0);
  });
  tinte.needsUpdate = true; dato.needsUpdate = true;
  $('#intro').hidden = true; $('#galBox').hidden = false; ficha(); Mundo.enGaleria(true);
}
export function cerrar() { if (!abierta) return; abierta = false; grupo.visible = false; planetas.forEach((q) => { q.mano = null; }); $('#galBox').hidden = true; $('#intro').hidden = false; Mundo.enGaleria(false); }
const w = new THREE.Vector3(), esf = new THREE.Sphere(), c = new THREE.Vector3(), o = new THREE.Object3D();
export function buscar(m, rayo) {
  let mejor = null, d = 0.17; m.lejos = 0;
  for (const q of planetas) if (q.si && !q.mano) { const x = grupo.localToWorld(w.copy(q.p)).distanceTo(m.punto); if (x < d) { d = x; mejor = q; } }
  if (mejor) return mejor;
  d = 9;
  for (const q of planetas) if (q.si && !q.mano) { grupo.localToWorld(esf.center.copy(q.p)); esf.radius = RAD * 1.5; if (rayo.intersectSphere(esf, c)) { const x = c.distanceTo(m.origen); if (x < d) { d = x; mejor = q; m.lejos = x; } } }
  return mejor;
}
export function coger(m, q) { q.mano = m; q.resto = grupo.localToWorld(q.p.clone()).sub(m.punto); q.v.set(0, 0, 0); J.sfx.pick(); if (sel !== q) { sel = q; ficha(); Mundo.pintarCon(q.color); } }
export function soltar(m) { planetas.forEach((q) => { if (q.mano === m) { q.mano = null; J.sfx.drop(); } }); }
export function mover(dt, t, encima) {
  if (!abierta) return;
  grupo.visible = true; mat.uniforms.uT.value = J.reduceMotion ? 0 : t;
  let n = 0;
  for (const q of planetas) {
    if (q.mano) {
      q.resto.multiplyScalar(Math.exp(-dt * 12)); w.copy(q.mano.punto).add(q.resto); grupo.worldToLocal(w);
      if (dt > 0) q.v.lerp(c.copy(w).sub(q.p).divideScalar(dt), 0.3); q.p.copy(w);
    } else { // al soltarlo flota con el impulso y vuelve despacio a su órbita
      if (q.v.length() > 2.5) q.v.setLength(2.5);
      c.copy(q.casa); if (!J.reduceMotion) c.y += Math.sin(t * 0.6 + q.k) * 0.03;
      q.v.addScaledVector(c.sub(q.p), dt * 1.6).multiplyScalar(Math.exp(-dt * 1.5)); q.p.addScaledVector(q.v, dt);
    }
    q.tam += ((q.mano ? 0.75 : encima.includes(q) ? 1.15 : q.si ? 1 : 0.55) - q.tam) * Math.min(1, dt * 8);
    dato.setZ(q.k, q.mano || encima.includes(q) ? 1 : 0);
    o.position.copy(q.p); o.rotation.set(0.25, J.reduceMotion ? 0 : t * 0.25 + q.k, 0.1); o.scale.setScalar(RAD * q.tam); o.updateMatrix(); mallas.setMatrixAt(q.k, o.matrix);
    if (q.si && q.raro) anillos.setMatrixAt(n++, o.matrix);
  }
  anillos.count = n; anillos.visible = n > 0; dato.needsUpdate = mallas.instanceMatrix.needsUpdate = anillos.instanceMatrix.needsUpdate = true;
}
$('#galClose').addEventListener('click', () => J.vr.cerrarGaleria?.());
