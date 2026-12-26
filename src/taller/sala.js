// El taller: la habitación, la tarima, la estantería de pelucas, el perchero, la regla y la bandeja de colores.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Bloque, rotulo, bocadillo, LETRA } from '../persecucion/piezas.js';
import { cargar, hacerMaterial, ZONA } from './persona.js';
THREE.ColorManagement.enabled = false;
export { THREE, Bloque, rotulo, bocadillo, LETRA };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), corta = THREE.MathUtils.clamp, suave = THREE.MathUtils.smoothstep, PI = Math.PI;
export const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
export const xr = renderer.xr; xr.enabled = true; xr.setReferenceSpaceType('local-floor'); xr.setFramebufferScaleFactor(1.15); xr.setFoveation(0.6);
// «todo» se gira para quedar delante de ti; «alcance» es lo que tienes a mano, y sube o baja según tu altura
export const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(64, 1, 0.05, 30), todo = new THREE.Group(), taller = new THREE.Group(), alcance = new THREE.Group(); escena.add(todo); todo.add(taller); taller.add(alcance); escena.background = new THREE.Color(0xf3dfc0);
export const pon = (g, m, p = [0, 0, 0], padre = taller) => { const x = new THREE.Mesh(g, m); x.position.set(...p); padre.add(x); return x; };
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
export const mate = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), brilla = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28 });
export const RB = (x, y, z, q = 0.02) => new RoundedBoxGeometry(x, y, z, 2, Math.min(q, x / 2.01, y / 2.01, z / 2.01)), cil = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n), E = new THREE.SphereGeometry(1, 24, 16), F = new THREE.SphereGeometry(1, 10, 7);
const MADERA = 0xa86a3c, OSCURA = 0x8a5230, LATON = 0xc08a3e, sombraTex = lienzo(128, 128, (g) => { const s = g.createRadialGradient(64, 64, 4, 64, 64, 64); s.addColorStop(0, 'rgba(50,20,10,.5)'); s.addColorStop(0.5, 'rgba(50,20,10,.25)'); s.addColorStop(1, 'rgba(50,20,10,0)'); g.fillStyle = s; g.fillRect(0, 0, 128, 128); });
export const sombra = (x, z, an, al, padre = taller, y = 0.006, ry = 0) => { const m = pon(new THREE.PlaneGeometry(an, al).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false }), [x, y, z], padre); m.rotation.y = ry; m.renderOrder = 1; return m; };
export const CENTRO = V(0, 0.13, -1.3); // donde se pone el personaje

// ---------- Luces ----------
export const luces = { cielo: new THREE.HemisphereLight(0xfffaf4, 0xd9b494, 1.85), sol: new THREE.DirectionalLight(0xfff0e0, 1.55), frente: new THREE.DirectionalLight(0xffffff, 0.85) };
luces.sol.position.set(-1.2, 3, 2.2); luces.frente.position.set(1.5, 1.5, 2.5); todo.add(luces.cielo, luces.sol, luces.sol.target, luces.frente, luces.frente.target);

// ---------- Lo que se ve por la ventana ----------
let sem = 7; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
export const PAISAJE = {
  colinas: (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#5fb4f2'); q.addColorStop(0.7, '#d8f1ff'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, y, s] of [[0.2, 0.22, 1], [0.7, 0.15, 1.2], [0.88, 0.36, 0.7]]) for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(w * x + (i - 2) * 0.035 * w * s, h * y - (i % 2) * 0.03 * h * s, 0.045 * w * s, 0, 7); g.fill(); } [['#9fd6a0', 0.62, 0.09, 1.3], ['#6fbf7a', 0.72, 0.07, 2.1], ['#4aa564', 0.84, 0.05, 1.7]].forEach(([c, y, a, k], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (y + a * Math.sin(x / w * PI * k * 2 + i * 2))); g.lineTo(w, h); g.fill(); }); },
  playa: (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h * 0.62); q.addColorStop(0, '#5b4b9e'); q.addColorStop(0.45, '#f0788a'); q.addColorStop(1, '#ffd28a'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(w * 0.62, h * 0.55, h * 0.1, 0, 7); g.fill(); const m = g.createLinearGradient(0, h * 0.62, 0, h); m.addColorStop(0, '#e58a8a'); m.addColorStop(0.5, '#3f7fa8'); g.fillStyle = m; g.fillRect(0, h * 0.62, w, h); g.fillStyle = 'rgba(255,240,190,.65)'; for (let i = 0; i < 26; i++) { const y = h * (0.63 + i * 0.008), a = w * (0.05 + azar() * 0.07); g.fillRect(w * 0.62 - a / 2 + (azar() - 0.5) * 30, y, a, 3); } g.fillStyle = '#f0cf9a'; g.beginPath(); g.moveTo(0, h * 0.84); g.quadraticCurveTo(w * 0.5, h * 0.92, w, h * 0.82); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    g.strokeStyle = '#3a2540'; g.lineWidth = w * 0.014; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * 0.12, h); g.quadraticCurveTo(w * 0.13, h * 0.55, w * 0.22, h * 0.3); g.stroke(); g.fillStyle = '#3a2540'; for (let i = 0; i < 8; i++) { const a = -0.3 + i * 0.95; g.save(); g.translate(w * 0.22, h * 0.3); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w * 0.08, -h * 0.09, w * 0.17, h * 0.03); g.quadraticCurveTo(w * 0.08, -h * 0.02, 0, 0); g.fill(); g.restore(); } },
  espacio: (g, w, h) => { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#0c0a2a'); q.addColorStop(0.5, '#2a1a5e'); q.addColorStop(1, '#0a1238'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (const [x, y, c] of [[0.3, 0.6, '255,110,190'], [0.6, 0.35, '80,150,255']]) { const n = g.createRadialGradient(w * x, h * y, 0, w * x, h * y, h * 0.6); n.addColorStop(0, `rgba(${c},.45)`); n.addColorStop(1, `rgba(${c},0)`); g.fillStyle = n; g.fillRect(0, 0, w, h); } for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + azar() * 0.7})`; g.beginPath(); g.arc(azar() * w, azar() * h, 0.6 + azar() * azar() * 4 * w / 1400, 0, 7); g.fill(); } const X = w * 0.77, Y = h * 0.34, R = h * 0.2, p = g.createLinearGradient(X - R, Y - R, X + R, Y + R); p.addColorStop(0, '#ffcf8a'); p.addColorStop(1, '#c4476a'); g.fillStyle = p; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,230,190,.85)'; g.lineWidth = h * 0.022; g.beginPath(); g.ellipse(X, Y, R * 1.75, R * 0.4, -0.35, -0.35, PI + 0.35); g.stroke(); },
  bosque: (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#123a4a'); q.addColorStop(1, '#5fae7a'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) { g.fillStyle = ['#2f7a62', '#1f5f4c', '#123f35'][k]; const x = (i + azar()) * w / 8.5, b = h * (0.8 + k * 0.1), t = h * (0.4 + k * 0.1) * (0.8 + azar() * 0.4); for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(x, b - t + j * t * 0.18); g.lineTo(x + w * 0.05 * (0.5 + j * 0.3), b - t + (j + 1.6) * t * 0.2); g.lineTo(x - w * 0.05 * (0.5 + j * 0.3), b - t + (j + 1.6) * t * 0.2); g.fill(); } } },
};
export const paisaje = (n, w = 1024, h = 640) => lienzo(w, h, (g) => { sem = 7; PAISAJE[n](g, w, h); });

// ---------- Habitación: paredes, ventana, suelo y cuadros ----------
export const LADO = 3, FONDO = -3.2, CERCA = 2.6;
export function habitacion(padre, { pared, lados, techo, tabla = [201, 143, 92], vista, vw = 2.3, vh = 1.5, vy = 1.75, cuadros }) {
  const X = LADO, Z0 = FONDO, Z1 = CERCA, H = 2.9, prof = Z1 - Z0, b = new Bloque(), w = new Bloque(), a = vw / 2, c = vh / 2, q = 0.28;
  const hueco = new THREE.Path(); hueco.moveTo(-a + q, vy - c); hueco.lineTo(a - q, vy - c); hueco.quadraticCurveTo(a, vy - c, a, vy - c + q); hueco.lineTo(a, vy + c - q); hueco.quadraticCurveTo(a, vy + c, a - q, vy + c); hueco.lineTo(-a + q, vy + c); hueco.quadraticCurveTo(-a, vy + c, -a, vy + c - q); hueco.lineTo(-a, vy - c + q); hueco.quadraticCurveTo(-a, vy - c, -a + q, vy - c);
  const fondo = new THREE.Shape([[-X, 0], [X, 0], [X, H], [-X, H]].map((p) => new THREE.Vector2(...p))); fondo.holes.push(hueco); w.pon(new THREE.ExtrudeGeometry(fondo, { depth: 0.12, bevelEnabled: false, curveSegments: 10 }), pared, [0, 0, Z0 - 0.12]);
  b.pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hueco.getPoints(10).slice(0, -1).map((p) => V(p.x, p.y, 0)), true, 'catmullrom', 0.05), 120, 0.045, 8, true), 0xfff8ec, [0, 0, Z0]);
  for (const s of [-1, 1]) { w.pon(new THREE.PlaneGeometry(prof, H), lados[s < 0 ? 0 : 1], [s * X, H / 2, (Z0 + Z1) / 2], { rot: [0, -s * PI / 2, 0] }); b.pon(new THREE.BoxGeometry(0.03, 0.14, prof), 0xfff8ec, [s * (X - 0.015), 0.07, (Z0 + Z1) / 2]); }
  w.pon(new THREE.PlaneGeometry(X * 2, H), lados[1], [0, H / 2, Z1], { rot: [0, PI, 0] }); w.pon(new THREE.PlaneGeometry(X * 2, prof), techo, [0, H, (Z0 + Z1) / 2], { rot: [PI / 2, 0, 0] }); b.pon(new THREE.BoxGeometry(X * 2, 0.14, 0.03), 0xfff8ec, [0, 0.07, Z0 + 0.015]);
  for (const [x, z, r, k, y = 1.65] of cuadros) { const d = new THREE.Matrix4().makeRotationY(r).setPosition(x, y, z); b.pon(RB(0.7, 0.85, 0.05), 0xfff8ec, [0, 0, 0], { dentro: d }); b.pon(new THREE.PlaneGeometry(0.58, 0.73), 0x3a2d5e, [0, 0, 0.028], { dentro: d }); b.pon(E, k, [0, 0, 0.03], { esc: [0.19, 0.19, 0.03], dentro: d }); for (const s of [-1, 1]) b.pon(F, 0x14181d, [s * 0.06, 0.04, 0.058], { esc: [0.024, 0.036, 0.01], dentro: d }); }
  pon(b.geo(), mate, [0, 0, 0], padre); pon(w.geo(), new THREE.MeshBasicMaterial({ vertexColors: true }), [0, 0, 0], padre); // las paredes no necesitan luz
  pon(new THREE.PlaneGeometry(X * 2, prof).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ roughness: 0.6, map: lienzo(1024, 1024, (g, W) => { const n = 14; for (let i = 0; i < n; i++) for (let j = -1; j < 3; j++) { const v = 0.93 + Math.abs(Math.sin(i * 7.3 + j * 3.1)) * 0.13; g.fillStyle = `rgb(${tabla.map((k) => k * v | 0)})`; const y = (j + (i * 0.37) % 1) * W / 2.5; g.fillRect(i * W / n, y, W / n - 2, W / 2.5 - 2); } }) }), [0, 0, (Z0 + Z1) / 2], padre);
  return pon(new THREE.PlaneGeometry(vw * 1.9, vh * 1.8), new THREE.MeshBasicMaterial({ map: paisaje(vista) }), [0, vy, Z0 - 0.7], padre).material; // para poder cambiar la vista
}
const ladosCuadros = [[-LADO + 0.03, -0.2, PI / 2, 0xff8a3a], [-LADO + 0.03, 1.1, PI / 2, 0x22c7c0], [LADO - 0.03, -0.2, -PI / 2, 0x9a6cf0], [LADO - 0.03, 1.1, -PI / 2, 0xff8fc4], [0, CERCA - 0.03, PI, 0xffc22e]];
habitacion(taller, { pared: 0xf3dfc0, lados: [0xe3c9a2, 0xe9d1ac], techo: 0xfbf0dd, vista: 'colinas', cuadros: ladosCuadros });

// ---------- Tarima ----------
{
  const { x, z } = CENTRO, b = new Bloque().pon(cil(0.46, 0.52, 0.12, 48), 0x7a5bd0, [x, 0.06, z]).pon(cil(0.42, 0.42, 0.014, 48), 0xfff3dc, [x, 0.123, z]).pon(new THREE.TorusGeometry(0.47, 0.014, 8, 56), 0xffd45e, [x, 0.12, z], { rot: [PI / 2, 0, 0] }); pon(b.geo(), brilla); sombra(x, z, 1.7, 1.7);
}

// ---------- Cosas que se cogen ----------
export const COLORES = [['roja', 0xff5a52], ['naranja', 0xff8a3a], ['dorada', 0xffc22e], ['verde', 0x57cf8a], ['turquesa', 0x18c0b8], ['azul', 0x3f8cff], ['morada', 0x9a6cf0], ['rosa', 0xff8fc4], ['marrón', 0x6a3c24], ['negra', 0x2b2733], ['gris', 0xb9bcc4], ['blanca', 0xfbf8f0]];
export const PELOS = [['rizos', 'Rizos', 0xff8fc4], ['trenzas', 'Trenzas', 0xf2c04c], ['recogido', 'Moño', 0x9a6cf0], ['revuelto', 'Revuelto', 0xff8a3a], ['coletas', 'Coletas', 0x57cf8a], ['media', 'Corta', 0x3f7fe0], ['melena', 'Larga', 0x18c0b8], ['corto', 'Corto', 0x8a5a3a]];
export const ROPAS = [['camisa', 'Camisa', 0xffc93d, 0xffffff], ['vestido', 'Vestido', 0xe8508a, 0xfff1f6], ['peto', 'Peto', 0xf4efe2, 0x3f7fe0], ['jersey', 'Jersey', 0x4fbf8a, 0xffffff], ['sudadera', 'Sudadera', 0xff7a5c, 0xffffff], ['camiseta', 'Camiseta', 0x7fb2ff, 0xffffff]];
// tipo, qué es, su grupo, y dónde vive (padre, sitio y giro). «radio» y «centro» sirven para señalarla y cogerla
export const cosas = [];
function cosa(tipo, id, nombre, g, casa, sitio, giro, radio, centro = V()) { const c = { tipo, id, nombre, g, casa, sitio, giro: new THREE.Quaternion().setFromEuler(new THREE.Euler(...giro, 'YXZ')), radio, centro, sobre: 0, sale: 1, esc: 1 }; g.position.copy(c.sitio); g.quaternion.copy(c.giro); casa.add(g); cosas.push(c); return c; }
const tinte = (zonas) => { const m = hacerMaterial(); m.userData.u.rubor.value = 0; for (const z in zonas) m.userData.u.tintes.value[ZONA[z]].set(zonas[z]); return m; };
export function bolaGeo(c) { const b = new Bloque().pon(E, c); for (const q of [-1, 1]) b.pon(F, 0x14181d, [q * 0.32, 0.22, 0.92], { esc: [0.12, 0.18, 0.08] }).pon(F, 0xffffff, [q * 0.29, 0.29, 0.99], { esc: [0.045, 0.055, 0.03] }).pon(F, 0xff9fb0, [q * 0.58, -0.06, 0.8], { esc: [0.12, 0.07, 0.06] }).pon(F, c, [q * 0.42, -1, 0.25], { esc: [0.24, 0.17, 0.34] }); return b.pon(new THREE.TorusGeometry(0.27, 0.045, 5, 12, PI * 0.8), c === 0x2b2733 ? 0xffffff : 0x14181d, [0, -0.08, 0.95], { rot: [0.25, 0, PI * 1.1] }).geo(); }

// Bandeja de bolas de color
{
  const g = new THREE.Group(); g.position.set(-0.16, 0, -0.5); g.rotation.x = 0.35; alcance.add(g); const b = new Bloque().pon(RB(0.76, 0.024, 0.27, 0.012), OSCURA); for (const z of [-0.13, 0.13]) b.pon(RB(0.76, 0.04, 0.014, 0.006), MADERA, [0, 0.012, z]); pon(b.geo(), brilla, [0, 0, 0], g);
  COLORES.forEach(([n, c], i) => { const s = new THREE.Group(), m = pon(bolaGeo(c), brilla, [0, 0, 0], s); m.scale.setScalar(0.047); m.rotation.x = -0.55; cosa('bola', c, n, s, g, V((i % 6 - 2.5) * 0.122, 0.066, i < 6 ? -0.064 : 0.064), [0, 0, 0], 0.055); });
}
// Estantería con cabezas de madera
const est = new THREE.Group(); est.position.set(-1.25, 0, -0.95); est.rotation.y = 0.78; taller.add(est); sombra(0, 0, 1.6, 0.8, est);
const FILAS = [1.5, 1.1, 0.7], K = 0.0103;
{
  const b = new Bloque(), crema = 0xfbeedd; for (const y of [...FILAS, 0.2]) b.pon(RB(1.06, 0.03, 0.27, 0.012), MADERA, [0, y, 0]); for (const s of [-1, 1]) b.pon(RB(0.035, 1.9, 0.27, 0.012), OSCURA, [s * 0.53, 0.95, 0]);
  const cab = new THREE.SphereGeometry(1, 24, 18), p = cab.attributes.position; for (let v = 0; v < p.count; v++) { const y = p.getY(v), q = y < 0 ? 1 - 0.3 * y * y : 1; p.setXYZ(v, p.getX(v) * 8.2 * q, y * (y < 0 ? 11 : 8.3) + 2, p.getZ(v) * 8.6 * q - 0.8); } cab.computeVertexNormals();
  for (let i = 0; i < 9; i++) { const x = (i % 3 - 1) * 0.335, y = FILAS[i / 3 | 0] + 0.015; b.pon(cab, crema, [x, y + 0.185, 0], { esc: K }).pon(cil(0.026, 0.034, 0.1, 14), crema, [x, y + 0.06, 0]).pon(cil(0.06, 0.068, 0.016), crema, [x, y + 0.008, 0]); }
  [[0xff5a52, -0.3], [0x3f8cff, 0], [0xffc22e, 0.3]].forEach(([c, x]) => { const g = bolaGeo(c); g.scale(0.1, 0.1, 0.1); g.translate(x, 0.33, 0); b.l.push(g); }); pon(b.geo(), mate, [0, 0, 0], est);
}
const enPercha = new THREE.Group(); enPercha.position.set(1.3, 0, -1.0); enPercha.rotation.y = -0.78; taller.add(enPercha); sombra(0, 0, 1.9, 0.6, enPercha);
{
  const b = new Bloque().pon(cil(0.014, 0.014, 1.66), LATON, [0, 1.66, 0], { rot: [0, 0, PI / 2] }); for (const s of [-1, 1]) b.pon(cil(0.014, 0.014, 1.66), LATON, [s * 0.82, 0.83, 0]).pon(cil(0.012, 0.012, 0.5), LATON, [s * 0.82, 0.02, 0], { rot: [PI / 2, 0, 0] }); pon(b.geo(), brilla, [0, 0, 0], enPercha);
}
// Regla de altura: la barra se agarra y se sube o se baja
const regla = new THREE.Group(); regla.position.set(0.56, 0.13, -1.42); taller.add(regla);
pon(new THREE.BoxGeometry(0.1, 2.05, 0.025), new THREE.MeshStandardMaterial({ roughness: 0.6, map: lienzo(80, 1640, (g, W, H) => { g.fillStyle = '#fff6e2'; g.fillRect(0, 0, W, H); for (let i = 0; i <= 41; i++) { g.fillStyle = '#5b3fae'; g.fillRect(0, H - i * H / 41 - 2, i % 2 ? 22 : 40, 5); } }) }), [0, 1.025, 0], regla);
pon(new Bloque().pon(RB(0.3, 0.13, 0.3), 0x7a5bd0, [0, -0.065, 0]).geo(), mate, [0, 0, 0], regla);
export const barra = new THREE.Group(); regla.add(barra); pon(new Bloque().pon(RB(0.62, 0.026, 0.1, 0.012), 0xff7a5c, [-0.24, 0.013, 0.07]).pon(RB(0.13, 0.1, 0.07), 0xffc93d, [0, 0.02, 0.05]).geo(), brilla, [0, 0, 0], barra);
export const BARRA = { radio: 0.15, centro: V(0, 0.02, 0.05) };

export let faltan = 0;
export async function llenar() {
  const una = async (f) => { try { await f(); } catch (e) { faltan++; console.warn(e); } };
  await Promise.all([
    ...PELOS.map(([id, n, c], i) => una(async () => { const d = await cargar('pelo-' + id), g = new THREE.Group(), m = pon(d.g, tinte({ pelo: c }), [0, 0, 0], g); m.scale.setScalar(K); cosa('pelo', id, n, g, est, V((i % 3 - 1) * 0.335, FILAS[i / 3 | 0] + 0.2, 0), [0, 0, 0], 0.15, V(0, 0.01, 0)); })),
    una(async () => { const d = await cargar('gafas'), g = new THREE.Group(), m = pon(d.g, tinte({}), [0, 0, 0], g); m.scale.setScalar(K * 1.06); cosa('gafas', 'gafas', 'Gafas', g, est, V(0.335, FILAS[2] + 0.2, 0), [0, 0, 0], 0.13); }),
    ...ROPAS.map(([id, n, c, c2], i) => una(async () => { const d = await cargar('ropa-' + id), g = new THREE.Group(), m = pon(d.g, tinte({ tela: c, tela2: c2, piel: c }), [0, 0.02, 0], g); m.scale.setScalar(0.0112); pon(new Bloque().pon(new THREE.TorusGeometry(0.025, 0.004, 6, 14, PI * 1.4), LATON, [0, 0, 0]).pon(cil(0.004, 0.004, 0.13, 6), LATON, [0, -0.085, 0]).pon(cil(0.004, 0.004, 0.24, 6), LATON, [0, -0.15, -0.02], { rot: [0, 0, PI / 2] }).geo(), brilla, [0, 0, 0], g);
      const c0 = cosa('ropa', id, n, g, enPercha, V((i - 2.5) * 0.275, 1.66, 0), [0, 0.62, 0], 0.2, V(0, -0.36, 0)); c0.colores = [c, c2]; d.g.computeBoundingBox(); }))
  ]);
}
