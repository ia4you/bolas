// La consulta: la habitación, la camilla y la bola enfermera. Todo lo quieto va en dos mallas para que las gafas vayan ligeras.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Bloque, LETRA } from '../persecucion/piezas.js';
THREE.ColorManagement.enabled = false;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI;
export const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
export const xr = renderer.xr; xr.enabled = true; xr.setReferenceSpaceType('local-floor'); xr.setFramebufferScaleFactor(1.15); xr.setFoveation(0.5);
// «todo» se gira para quedar delante de ti; «alcance» lleva los paneles y sube o baja según tu altura
export const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(58, 1, 0.05, 30), todo = new THREE.Group(), alcance = new THREE.Group(); escena.add(todo); todo.add(alcance); escena.background = new THREE.Color(0xa6d2d0);
const pon = (g, m, p = [0, 0, 0], padre = todo) => { const x = new THREE.Mesh(g, m); x.position.set(...p); padre.add(x); return x; };
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
const mate = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), brilla = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28 });
const RB = (x, y, z, q = 0.02) => new RoundedBoxGeometry(x, y, z, 3, Math.min(q, x / 2.01, y / 2.01, z / 2.01)), cil = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n), E = new THREE.SphereGeometry(1, 28, 18), F = new THREE.SphereGeometry(1, 10, 7);
const sombraT = lienzo(128, 128, (g) => { const s = g.createRadialGradient(64, 64, 4, 64, 64, 64); s.addColorStop(0, 'rgba(40,25,20,.5)'); s.addColorStop(0.5, 'rgba(40,25,20,.25)'); s.addColorStop(1, 'rgba(40,25,20,0)'); g.fillStyle = s; g.fillRect(0, 0, 128, 128); });
const sombra = (x, z, an, al) => { const m = pon(new THREE.PlaneGeometry(an, al).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: sombraT, transparent: true, depthWrite: false }), [x, 0.006, z]); m.renderOrder = 1; return m; };
{ const c = new THREE.HemisphereLight(0xfffaf4, 0xd9b494, 1.85), s = new THREE.DirectionalLight(0xfff0e0, 1.55), f = new THREE.DirectionalLight(0xffffff, 0.85); s.position.set(-1.2, 3, 2.2); f.position.set(1.5, 1.5, 2.5); todo.add(c, s, s.target, f, f.target); }

export const CAMILLA = { alto: 0.545, z: -1.78 }, SITIO = V(0, 0, -1.5);
const X = 2.9, Z0 = -3.1, Z1 = 2.4, H = 2.8, b = new Bloque(), w = new Bloque();
{ // paredes con ventana
  const vx = 0.5, vy = 1.8, a = 1, c = 0.58, q = 0.24, h = new THREE.Path(); h.moveTo(vx - a + q, vy - c); h.lineTo(vx + a - q, vy - c); h.quadraticCurveTo(vx + a, vy - c, vx + a, vy - c + q); h.lineTo(vx + a, vy + c - q); h.quadraticCurveTo(vx + a, vy + c, vx + a - q, vy + c); h.lineTo(vx - a + q, vy + c); h.quadraticCurveTo(vx - a, vy + c, vx - a, vy + c - q); h.lineTo(vx - a, vy - c + q); h.quadraticCurveTo(vx - a, vy - c, vx - a + q, vy - c);
  const f = new THREE.Shape([[-X, 0], [X, 0], [X, H], [-X, H]].map((p) => new THREE.Vector2(...p))); f.holes.push(h); w.pon(new THREE.ExtrudeGeometry(f, { depth: 0.12, bevelEnabled: false, curveSegments: 10 }), 0xa6d2d0, [0, 0, Z0 - 0.12]);
  b.pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(h.getPoints(10).slice(0, -1).map((p) => V(p.x, p.y, 0)), true, 'catmullrom', 0.05), 120, 0.042, 8, true), 0xfff8ec, [0, 0, Z0]);
  for (const s of [-1, 1]) { w.pon(new THREE.PlaneGeometry(Z1 - Z0, H), s < 0 ? 0x90bfbd : 0x98c6c4, [s * X, H / 2, (Z0 + Z1) / 2], { rot: [0, -s * PI / 2, 0] }); b.pon(new THREE.BoxGeometry(0.03, 0.14, Z1 - Z0), 0xffffff, [s * (X - 0.015), 0.07, (Z0 + Z1) / 2]); }
  w.pon(new THREE.PlaneGeometry(X * 2, H), 0x98c6c4, [0, H / 2, Z1], { rot: [0, PI, 0] }).pon(new THREE.PlaneGeometry(X * 2, Z1 - Z0), 0xe9f4f2, [0, H, (Z0 + Z1) / 2], { rot: [PI / 2, 0, 0] }); b.pon(new THREE.BoxGeometry(X * 2, 0.14, 0.03), 0xffffff, [0, 0.07, Z0 + 0.015]);
  pon(new THREE.PlaneGeometry(3.6, 2.2), new THREE.MeshBasicMaterial({ map: lienzo(1024, 640, (g, W, A) => { const d = g.createLinearGradient(0, 0, 0, A); d.addColorStop(0, '#5fb4f2'); d.addColorStop(0.7, '#d8f1ff'); g.fillStyle = d; g.fillRect(0, 0, W, A); g.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, y, s] of [[0.3, 0.3, 1], [0.66, 0.26, 1.2]]) for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(W * x + (i - 2) * 0.035 * W * s, A * y - (i % 2) * 0.03 * A * s, 0.04 * W * s, 0, 7); g.fill(); } [['#9fd6a0', 0.56, 0.08, 1.3], ['#6fbf7a', 0.66, 0.06, 2.1], ['#4aa564', 0.76, 0.05, 1.7]].forEach(([k, y, m, v], i) => { g.fillStyle = k; g.beginPath(); g.moveTo(0, A); for (let x = 0; x <= W; x += 8) g.lineTo(x, A * (y + m * Math.sin(x / W * PI * v * 2 + i * 2))); g.lineTo(W, A); g.fill(); }); }) }), [vx, vy, Z0 - 0.7]);
}
pon(new THREE.PlaneGeometry(X * 2, Z1 - Z0).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ roughness: 0.6, map: lienzo(1024, 1024, (g, W) => { for (let i = 0; i < 14; i++) for (let j = -1; j < 3; j++) { const v = 0.94 + Math.abs(Math.sin(i * 7.3 + j * 3.1)) * 0.1; g.fillStyle = `rgb(${[214, 172, 128].map((k) => k * v | 0)})`; g.fillRect(i * W / 14, (j + (i * 0.37) % 1) * W / 2.5, W / 14 - 2, W / 2.5 - 2); } }) }), [0, 0, (Z0 + Z1) / 2]);
export const camilla = new THREE.Group(); todo.add(camilla);
{ // va aparte porque en otros juegos no está
  const z = CAMILLA.z, me = 0xc3ced6, b = new Bloque(); b.pon(RB(1.9, 0.12, 0.72, 0.05), 0x2fa79b, [0, 0.48, z]).pon(RB(1.25, 0.012, 0.64, 0.005), 0xffffff, [0.08, 0.542, z]).pon(RB(0.36, 0.1, 0.5, 0.05), 0xffffff, [-0.72, 0.59, z]).pon(RB(1.8, 0.05, 0.6), me, [0, 0.4, z]); for (const x of [-1, 1]) for (const q of [-1, 1]) b.pon(cil(0.022, 0.022, 0.4), me, [x * 0.8, 0.2, z + q * 0.26]); camilla.add(sombra(0, z + 0.05, 2.5, 1.5)); pon(b.geo(), mate, [0, 0, 0], camilla);
}
{ // planta y armario
  const x = 2.1, z = -2.4; b.pon(cil(0.2, 0.15, 0.32), 0xe8765a, [x, 0.16, z]).pon(cil(0.18, 0.18, 0.01), 0x4a2c1c, [x, 0.317, z]); const m = new THREE.Matrix4(), g = new THREE.Matrix4(); for (let i = 0; i < 15; i++) { const k = i / 15, L = 0.4 + k * 0.42; m.makeRotationY(i * 2.4).multiply(g.makeRotationX(1.05 - k * 0.95)).setPosition(x, 0.31, z); b.pon(cil(0.008, 0.011, L, 6), 0x3a7a48, [0, L / 2, 0], { dentro: m }).pon(F, [0x37904f, 0x3f9f58, 0x48ad63][i % 3], [0, L + 0.1, 0], { esc: [0.085, 0.17, 0.016], dentro: m }); } sombra(x, z, 0.9, 0.9);
  const ax = -2.1, az = -2.78; b.pon(RB(1.1, 0.85, 0.5, 0.03), 0xffffff, [ax, 0.45, az]); for (const s of [-1, 1]) b.pon(RB(0.5, 0.74, 0.02, 0.01), 0xdff0ee, [ax + s * 0.265, 0.45, az + 0.255]).pon(cil(0.012, 0.012, 0.14, 8), 0x2fa79b, [ax + s * 0.06, 0.5, az + 0.28]); [[0xff6f5e, -0.35, 0.09], [0x3f8cff, -0.15, 0.07], [0xffc93d, 0.04, 0.1]].forEach(([k, d, h]) => b.pon(cil(0.05, 0.05, h * 1.6), k, [ax + d, 0.875 + h * 0.8, az]).pon(cil(0.053, 0.053, 0.025), 0xffffff, [ax + d, 0.885 + h * 1.6, az])); b.pon(E, 0xf7f0e4, [ax + 0.33, 0.96, az], { esc: [0.09, 0.085, 0.09] }); sombra(ax, az + 0.1, 1.6, 0.9);
}
b.pon(RB(0.58, 0.78, 0.03, 0.01), 0xffffff, [-1.25, 1.78, Z0 + 0.02]); pon(new THREE.PlaneGeometry(0.52, 0.72), new THREE.MeshBasicMaterial({ map: lienzo(400, 554, (g, W, A) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, A); g.fillStyle = '#1c2a36'; g.textAlign = 'center'; ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D'].forEach((s, i) => { g.font = `800 ${[150, 100, 72, 52, 38][i]}px sans-serif`; g.fillText(s, W / 2, [150, 260, 345, 420, 480][i]); }); }) }), [-1.25, 1.78, Z0 + 0.037]);
pon(b.geo(), mate); pon(w.geo(), new THREE.MeshBasicMaterial({ vertexColors: true })); // las paredes no necesitan luz

// La bola enfermera: mira, bota y se alegra contigo
export const bola = new THREE.Group(); bola.position.set(0.62, 0.548, CAMILLA.z + 0.08); bola.rotation.y = -0.4; todo.add(bola);
{ const c = 0x22c7c0, g = new Bloque().pon(E, c); for (const q of [-1, 1]) g.pon(F, 0x14181d, [q * 0.32, 0.2, 0.92], { esc: [0.12, 0.18, 0.08] }).pon(F, 0xffffff, [q * 0.29, 0.27, 0.99], { esc: [0.045, 0.055, 0.03] }).pon(F, 0xff9fb0, [q * 0.58, -0.08, 0.8], { esc: [0.12, 0.07, 0.06] }).pon(F, c, [q * 0.42, -1, 0.25], { esc: [0.24, 0.17, 0.34] }); g.pon(new THREE.TorusGeometry(0.27, 0.045, 5, 12, PI * 0.8), 0x14181d, [0, -0.1, 0.95], { rot: [0.25, 0, PI * 1.1] }).pon(RB(1.25, 0.42, 0.95, 0.16), 0xffffff, [0, 1.02, 0]).pon(F, 0xff4d5e, [0, 1.04, 0.49], { esc: [0.14, 0.14, 0.05] }); const m = pon(g.geo(), brilla, [0, 0.115, 0], bola); m.scale.setScalar(0.1); }
export { THREE, LETRA, mate, brilla, sombra };
