// La cocina del hotel: lo fijo (una sola malla), el suelo y los azulejos, la ventana con la tormenta y el faro, las luces y las cosas que se cogen.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { lienzo, llano, az, ponerTormenta } from './tormenta.js';
import { tinta, pieza, conContorno, tintaU, modela } from './tinta.js';
import { crearCosas1 } from './cosas1.js';
const PI = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ZP = -2.4, XD = 2.5;
export const MESA = { x: -0.4, z: -0.25, y: 0.785 }, FAROL = V(-0.4, 2.0, -0.3);
export function crearCocina() {
  const g = new THREE.Group(), caja = V();
  g.add(pieza('cocina')); { const c = pieza('charco', { material: tinta({ gris: 0.2, luz: 0.02 }), sombra: false }); c.relleno.receiveShadow = true; g.add(c); }
  const malla = (G, mapa, echa = false) => { const m = new THREE.Mesh(G.length > 1 ? mergeGeometries(G) : G[0], tinta({ mapa })); m.receiveShadow = true; m.castShadow = echa; g.add(m); return m; };
  malla([llano(6, 6, [0, 0, 0], [-PI / 2, 0], [6, 6])], lienzo(512, 512, (c) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#3a3a3a' : '#b9b9b9'; c.fillRect(i * 256, j * 256, 256, 256); } c.strokeStyle = '#111'; c.lineWidth = 5; for (const q of [0, 256, 512]) { c.beginPath(); c.moveTo(q, 0); c.lineTo(q, 512); c.moveTo(0, q); c.lineTo(512, q); c.stroke(); } }));
  const az1 = (w, h, p, r) => llano(w, h, p, [0, r], [w / 0.44, h / 0.44]);
  malla([az1(3, 1.35, [-1.5, 0.675, ZP], 0), az1(0.9, 1.35, [2.05, 0.675, ZP], 0), az1(1.6, 1.1, [0.8, 0.55, ZP], 0), az1(6, 1.35, [XD, 0.675, 0], -PI / 2), az1(6, 1.35, [-3, 0.675, 0], PI / 2), az1(6, 1.35, [0, 0.675, 3], PI)], lienzo(512, 512, (c) => { c.fillStyle = '#c9c9c9'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#555'; c.lineWidth = 5; for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) c.strokeRect(i * 256 + (j % 2) * 128, j * 128, 256, 128); }));
  { const t = lienzo(1024, 512, (c, w, h) => { c.fillStyle = '#8a8a8a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(20,20,20,${az(0.05, 0.3)})`; c.lineWidth = az(1, 3); const y = az(0, h); c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(300, y + az(-9, 9), 700, y + az(-9, 9), w, y); c.stroke(); } c.fillStyle = '#1a1a1a'; for (let i = 1; i < 4; i++) c.fillRect(0, i * 128 - 2, w, 5); }); const m = conContorno(malla([new THREE.BoxGeometry(1.5, 0.05, 0.8)], t, true)); m.position.set(MESA.x, 0.76, MESA.z); }
  const { uV } = ponerTormenta(g, ZP);
  // luces: la lámpara (la única que hace sombra), una suave para la cara y la de las botas
  const hem = new THREE.HemisphereLight(0xffffff, 0xffffff, 0.34); hem.groundColor.setRGB(0.18, 0.18, 0.18); g.add(hem);
  const foco = (p, a, i, ang, pen) => { const l = new THREE.SpotLight(0xffffff, i, 14, ang, pen, 1.5); l.position.set(...p); l.target.position.set(...a); g.add(l, l.target); return l; };
  const lamp = foco(FAROL.toArray(), [-0.5, 0, -0.62], 12, 1.25, 0.55); lamp.castShadow = true; lamp.shadow.mapSize.set(1536, 1536); lamp.shadow.bias = -0.0006; lamp.shadow.normalBias = 0.014; lamp.shadow.camera.near = 0.12; lamp.shadow.camera.far = 6; lamp.shadow.radius = 2; lamp.shadow.autoUpdate = false; lamp.shadow.needsUpdate = true;
  const cara = foco([0.8, 1.9, 1.3], [-0.45, 1.05, -1.1], 7.5, 0.42, 0.9), botas = foco([0.9, 2.1, 0.6], [2.1, 0.1, -1.4], 15, 0.42, 0.8);
  // el vapor de la olla
  const hu = { t: { value: 0 } }, humo = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.85), new THREE.ShaderMaterial({ uniforms: hu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 u; void main(){ u = uv; vec4 p = modelViewMatrix*vec4(0., position.y, 0., 1.); p.x += position.x; gl_Position = projectionMatrix*p; }', fragmentShader: 'varying vec2 u; uniform float t; void main(){ float x = u.x - .5 + .09*sin(u.y*7. - t*1.3)*u.y + .05*sin(u.y*15. - t*2.1)*u.y, w = .05 + .2*u.y, a = smoothstep(w, 0., abs(x))*smoothstep(0., .15, u.y)*smoothstep(1., .35, u.y); gl_FragColor = vec4(vec3(1.), a*.24); }' })); humo.position.set(-0.95, 1.6, -2.02); g.add(humo);
  const fuego = conFuego(g);
  // lo que se coge
  const cosa = (n, p, r, o) => { const q = pieza(n, o); q.position.set(...p); q.rotation.set(...r); q.casa = { p: q.position.clone(), q: q.quaternion.clone() }; g.add(q); return q; }, mB = tinta(), ob = { material: mB };
  const botaA = cosa('bota', [2.12, 0.013, -1.5], [0, -1.25, 0], ob), botaB = cosa('bota', [2.1, 0.013, -1.24], [0, -1.5, 0], ob), vaso = cosa('vaso', [0.16, MESA.y + 0.057, -0.2], [0, 0, 0]), rodillo = cosa('rodillo', [-0.42, MESA.y + 0.028, 0.07], [0, 0.25, PI / 2]), silla = pieza('silla'); g.add(silla);
  const ponSilla = (sentada) => { if (sentada) { silla.position.set(-0.45, 0, -0.98); silla.rotation.y = 0.12; } else { silla.position.set(-2.35, 0, -0.55); silla.rotation.y = 1.25; } }; ponSilla(false);
  const cosas = crearCosas1(g, MESA);
  // arena y algas en la suela: solo se ven si le das la vuelta
  for (const b of [botaA, botaB]) b.add(suela(mB));
  let t = 0, luz = 0, sig = 9; const c = { g, botaA, botaB, vaso, rodillo, cosas, silla, ponSilla, pista: mB.userData.pista, lamp, trueno: null,
    sombra() { lamp.shadow.needsUpdate = true; },
    mover(dt) { t += dt; uV.t.value = hu.t.value = t; fuego(t); sig -= dt; if (sig < 0) { sig = 22 + Math.random() * 22; luz = 1; c.trueno?.(); } luz = Math.max(0, luz - dt * 1.1); tintaU.rayo.value = 0.3 * Math.sin(PI * luz) ** 2; } }; return c; // el relámpago sube y baja despacio, sin parpadeos
}
// la lumbre, detrás de la rejilla
function conFuego(g) { const u = { t: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.17), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform float t; void main(){ float a = .32 + .16*sin(u.x*17. + t*3.1) + .1*sin(u.x*31. - t*4.3) + .09*sin(u.x*9. - t*1.9); float k = step(u.y, a + .28), q = step(u.y, a); gl_FragColor = vec4(vec3(mix(.12, mix(.62, 1., q), k)), 1.); }' })); m.position.set(-1.55, 0.45, -1.6605); g.add(m); return (t) => { u.t.value = t; }; }
function suela(m) { const P = [], az2 = (i, k) => ((Math.sin(i * 127.1 + k * 311.7) * 43758.5) % 1 + 1) % 1; for (let i = 0; i < 46; i++) P.push([new THREE.SphereGeometry(0.0022 + 0.002 * az2(i, 1), 5, 3).translate((az2(i, 2) - 0.5) * 0.062, -0.0018, -0.05 + az2(i, 3) * 0.19), 0.85, 0.1, 1, 1]); for (let i = 0; i < 4; i++) { const x = (az2(i, 5) - 0.5) * 0.04, z = -0.03 + i * 0.045, c = new THREE.CatmullRomCurve3([V(x - 0.03, -0.002, z), V(x - 0.008, -0.005, z + 0.014), V(x + 0.012, -0.0035, z - 0.01), V(x + 0.03, -0.005, z + 0.012)]); P.push([new THREE.TubeGeometry(c, 9, 0.0042, 5), 0.16, 0.02, 1]); } return modela(P, m); }
