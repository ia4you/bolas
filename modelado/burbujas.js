// Las escenas que van dentro de las burbujas de la galería. Se montan con las piezas de cada juego y se «hornean»:
// una sola malla por burbuja, con el color en los puntos. Se usa con: node modelado/burbujas.cjs (deja public/galeria/*.bin)
import '@fontsource/bricolage-grotesque/700.css'; import '@fontsource/bricolage-grotesque/800.css'; import '@fontsource/instrument-sans/600.css';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Bloque, LETRA } from '../src/persecucion/piezas.js';
import * as Bo from '../src/persecucion/bolas.js';
import * as A from '../src/persecucion/coche.js';
import * as Persona from '../src/persona.js';
import * as Per from '../src/taller/persona.js';
import * as M from '../src/ruleta/mesa.js';
import { todos } from '../src/ruleta/jugadores.js';
import * as BT from '../src/turel/base.js';
import * as N from '../src/turel/naves.js';
import { cristal } from '../src/cristal.js';
import { guanteG } from '../src/boxeo/rival.js';
import { ESTANTES } from '../src/libreria/textos.js';
import { traerEscena, pieza } from '../src/misterio/tinta.js';
import { crearRemedios } from '../src/misterio/remedios.js';
import { hacerGata } from '../src/aleman/sitios.js';
THREE.ColorManagement.enabled = false;
await Promise.all([`800 40px ${LETRA}`, `700 40px ${LETRA}`, '600 40px "Instrument Sans"'].map((q) => document.fonts.load(q)));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI;
let sem = 23; const az = (a = 0, b = 1) => a + (b - a) * ((sem = (sem * 16807) % 2147483647) / 2147483647);
const E = new THREE.SphereGeometry(1, 48, 32), e8 = new THREE.SphereGeometry(1, 14, 10), caja = new THREE.BoxGeometry(1, 1, 1), cil = (a, b, h, n = 40) => new THREE.CylinderGeometry(a, b, h, n), cono = new THREE.ConeGeometry(1, 1, 9);
const std = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, ...o });
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
const pon = (g, m, p = [0, 0, 0], esc = 1, padre = null) => { const x = new THREE.Mesh(g, m); x.position.set(...p); Array.isArray(esc) ? x.scale.set(...esc) : x.scale.setScalar(esc); padre?.add(x); return x; };


// ---------- Escenas ----------
const R = 1.75, SUELO = -0.78;
const JUEGOS = {
  mezcla: { suelo: 0x3f8a5c },
  persecucion: { suelo: 0x3c7a58 },
  fitness: { suelo: 0x6fae5c },
  turel: { suelo: 0 },
  ruleta: { suelo: 0x6b2a3e },
  taller: { suelo: 0xc98a58 },
  consulta: { suelo: 0xe0b27a },
  aleman: { suelo: 0xe6c0ae },
  boxeo: { suelo: 0x3a2f7a },
  libreria: { suelo: 0x7a4a30 },
  misterio: { suelo: 0x2c2c2c }
};
const abeto = (b, x, z, h, y = SUELO) => { b.pon(cil(0.03, 0.045, 0.3, 7), 0x6a4630, [x, y + 0.12, z]); for (let k = 0; k < 4; k++) b.pon(cono, [0x1f6a50, 0x27795a, 0x318a64, 0x3f9c70][k], [x, y + h * (0.3 + k * 0.2), z], { esc: [h * (0.27 - k * 0.05), h * 0.34, h * (0.27 - k * 0.05)], rot: [0, k, 0] }); };
const seta = (b, x, z, h, c) => b.pon(cil(0.02, 0.03, h, 8), 0xfff3e0, [x, SUELO + h / 2, z]).pon(new THREE.SphereGeometry(1, 16, 8, 0, 7, 0, PI / 2), c, [x, SUELO + h * 0.85, z], { esc: [h * 0.55, h * 0.45, h * 0.55] });

for (const k in JUEGOS) { const j = JUEGOS[k], g = j.g = new THREE.Group();
  if (j.suelo) { const r = Math.sqrt(R * R - SUELO * SUELO) * 0.98, a = Math.acos(-SUELO / R / 0.975); pon(new Bloque().pon(cil(r, r, 0.03, 64), j.suelo, [0, SUELO - 0.015, 0]).pon(new THREE.SphereGeometry(R * 0.975, 48, 12, 0, 7, PI - a, a), new THREE.Color(j.suelo).multiplyScalar(0.55)).geo(), std(), [0, 0, 0], 1, g); } }

// ---------- Gente ----------
const CM = 0.0098, dorado = PI * 2.4;
async function sentado(nombre, padre, x, z, ry, esc, animo, manos) { // manos: [izq, der] en medidas del cuerpo
  const p = Persona.crear(await Persona.cargar(nombre), { bigEyes: true }); p.raiz.scale.setScalar(CM * esc); p.raiz.position.set(x, SUELO + 0.86 * esc, z); p.raiz.rotation.y = ry; padre.add(p.raiz); p.raiz.updateMatrixWorld(true); Persona.cuerpo(p, V(0, 0, 0)); p.raiz.updateMatrixWorld(true);
  manos.forEach((q, i) => { const s = i ? 1 : -1, alto = q[1] > -10; Persona.brazo(p, i, p.H.pecho.worldToLocal(p.raiz.localToWorld(V(...q))), alto ? V(s * 0.2, 1, 0) : V(-s * 0.3, -0.2, 1), alto ? V(0, 0, 1) : V(0, -1, 0), 0.1, 0.6); });
  for (let k = 0; k < 40; k++) Persona.gesto(p, 5 + k * 0.03, 0.03, { animo, mira: V(0, -22, 60) }); return p;
}
async function personaje(padre, p0, esc, ry, op) { const p = await Per.crear(); for (const z in op.col) Per.tenir(p, z, op.col[z], true); await Promise.all([Per.vestir(p, 'pelo', 'pelo-' + op.pelo), Per.vestir(p, 'ropa', 'ropa-' + op.ropa), Per.vestir(p, 'pestanas', 'pestanas')]); p.raiz.scale.setScalar(esc / Per.ALTO); p.raiz.position.set(p0[0], p0[1] + Per.SUELO * esc / Per.ALTO, p0[2]); p.raiz.rotation.y = ry; padre.add(p.raiz); p.raiz.updateMatrixWorld(true); p.parpadea = 99; for (let k = 0; k < 90; k++) Per.mover(p, (op.t || 2) - 0.03 * (90 - k), 0.03, { postura: op.pose, mira: op.mira, asiento: op.asiento ? op.asiento / esc * Per.ALTO : 0 }); return p; }

const HACER = {
  async mezcla(g) {
    const b = new Bloque(); for (const [x, z, h] of [[-1.15, -0.7, 1.5], [-0.75, -1.15, 1.8], [0.8, -1.1, 1.7], [1.2, -0.6, 1.4], [0.05, -1.35, 1.9]]) abeto(b, x, z, h); [[-1.1, 0.7, 0.17, 0xff6f91], [1.05, 0.8, 0.2, 0xffd34d], [0.85, 1.0, 0.13, 0xb9a2ff], [-0.85, 1.0, 0.12, 0x5fd3c4]].forEach((q) => seta(b, ...q));
    b.pon(cil(0.1, 0.2, 0.5), 0x5a3a28, [0, SUELO + 0.25, 0.15]).pon(cil(0.72, 0.68, 0.06, 64), 0x222c3c, [0, SUELO + 0.52, 0.15]).pon(new THREE.TorusGeometry(0.71, 0.03, 10, 72), 0x8a5a3a, [0, SUELO + 0.535, 0.15], { rot: [PI / 2, 0, 0] }); pon(b.geo(), std({ roughness: 0.75 }), [0, 0, 0], 1, g);
    const m = [[-14, -28, 26], [14, -28, 26]]; await sentado('Nina', g, -0.42, -0.62, 0.3, 0.92, 0.9, m); await sentado('Rufo', g, 0.42, -0.62, -0.3, 0.92, 0.95, [[-16, 16, 6], [14, -28, 26]]); await sentado('Lula', g, -0.98, 0.02, 1.35, 0.9, 0.7, m); await sentado('Greta', g, 0.98, 0.02, -1.35, 0.9, 0.7, m);
    const cara = new Bloque(); for (const q of [-1, 1]) cara.pon(e8, 0x14181d, [q * 0.32, 0.2, 0.95], { esc: [0.1, 0.16, 0.06] }).pon(e8, 0xffffff, [q * 0.29, 0.27, 1.0], { esc: 0.04 }).pon(e8, 0xffa8b8, [q * 0.58, -0.06, 0.82], { esc: [0.13, 0.08, 0.05] }); cara.pon(new THREE.TorusGeometry(0.2, 0.035, 6, 14, PI), 0x14181d, [0, -0.02, 1.0], { rot: [0, 0, PI] }); const cg = cara.geo();
    [[-0.34, 0.3, 0xff5a5a], [0, 0.45, 0x8f6bff], [0.34, 0.3, 0xffc93d], [-0.17, 0.05, 0x3f9bff], [0.2, 0.02, 0x3fd08a]].forEach(([x, z, c]) => { const q = new THREE.Group(); q.position.set(x, SUELO + 0.69, z); q.rotation.set(-0.25, -x * 0.5, 0); g.add(q); pon(E, cristal(new THREE.MeshStandardMaterial({ color: c })), [0, 0, 0], 0.13, q); pon(cg, std(), [0, 0, 0], 0.13, q); });
  },
  async persecucion(g) {
    const b = new Bloque(), c = new THREE.CatmullRomCurve3([V(0.75, 0, 1.45), V(0.42, 0, 0.6), V(-0.1, 0, -0.2), V(-0.75, 0, -0.75), V(-1.3, 0, -0.85)]), pts = c.getPoints(40);
    for (let i = 0; i < 40; i++) { const p = pts[i], q = pts[i + 1], a = Math.atan2(q.x - p.x, q.z - p.z), l = p.distanceTo(q) * 1.5; if (p.length() > 1.16) continue; b.pon(caja, 0x4a4c66, [p.x, SUELO + 0.008, p.z], { esc: [0.92, 0.02, l], rot: [0, a, 0] }); for (const s of [-1, 1]) b.pon(caja, 0xffffff, [p.x + Math.cos(a) * s * 0.42, SUELO + 0.02, p.z - Math.sin(a) * s * 0.42], { esc: [0.025, 0.01, l], rot: [0, a, 0] }); if (i % 4 < 2) b.pon(caja, 0xffe08a, [p.x, SUELO + 0.02, p.z], { esc: [0.025, 0.01, l], rot: [0, a, 0] }); }
    for (const [x, z, h] of [[-1.2, 0.3, 0.9], [0.55, -0.95, 1.7], [1.05, -0.45, 1.5], [0.05, -1.25, 1.8], [1.25, 0.25, 1.1], [-0.5, -1.25, 1.5]]) abeto(b, x, z, h); seta(b, -0.45, 1.0, 0.16, 0xff6f91); seta(b, -0.62, 0.9, 0.11, 0xffd34d); pon(b.geo(), std({ roughness: 0.8 }), [0, 0, 0], 1, g);
    const n = V(0, 0, 0), co = new THREE.Group(); co.position.set(-0.32, SUELO + 0.02, -0.3); co.rotation.y = PI + 0.72; co.scale.setScalar(0.4); g.add(co); co.add(A.coche);
    const r = new Bloque(); for (const s of [-1, 1]) for (const z of [-1.7, 0.95]) r.pon(cil(0.38, 0.38, 0.24, 28), 0x1a1c26, [s * 0.86, 0.38, z], { rot: [0, 0, PI / 2] }).pon(cil(0.18, 0.18, 0.26, 20), 0xd5dae8, [s * 0.86, 0.38, z], { rot: [0, 0, PI / 2] }); r.pon(caja, 0x2a55bd, [0, 0.62, 0.3], { esc: [1.6, 0.5, 2.2] }).pon(E, 0xe6ebf0, [0, 0.72, 1.35], { esc: [0.86, 0.36, 0.5] }); pon(r.geo(), std(), [0, 0, 0], 1, co);
    [[0, 0.62, 0.62, 0.42], [2, 0.5, 1.08, 0.42], [3, -0.1, 0.72, 0.36]].forEach(([i, x, z, s]) => { const m = Bo.crear(true, i); m.fase = i; Bo.correr(m, 0.3 + i, 13, 0.2); m.g.scale.setScalar(s); m.g.position.set(x, SUELO, z); m.g.rotation.y = 0.35; g.add(m.g); });
  },
  async fitness(g) {
    const b = new Bloque(); b.pon(cil(1.08, 1.08, 0.03, 64), 0xd0573f, [0, SUELO, 0]).pon(cil(0.62, 0.62, 0.05, 64), 0x6fae5c, [0, SUELO, 0]); for (const r of [1.08, 0.85, 0.62]) b.pon(new THREE.TorusGeometry(r, 0.012, 6, 96), 0xffffff, [0, SUELO + 0.022, 0], { rot: [PI / 2, 0, 0] }); for (const [x, z, h] of [[-1.2, -0.6, 1.3], [-0.65, -1.2, 1.7], [0.7, -1.15, 1.6], [1.2, -0.6, 1.3]]) abeto(b, x, z, h);
    b.pon(cil(0.5, 0.56, 0.16, 48), 0xffffff, [0, SUELO + 0.08, 0]).pon(cil(0.505, 0.51, 0.06, 48), 0x35c9bd, [0, SUELO + 0.1, 0]); pon(b.geo(), std({ roughness: 0.8 }), [0, 0, 0], 1, g);
    const p = await personaje(g, [0, SUELO + 0.16, 0], 1.32, 0.15, { pelo: 'recogido', ropa: 'camiseta', pose: 'baila', t: 24.2, mira: null, col: { piel: 0x9a6040, pelo: 0x2a1a18, tela: 0x35c9bd, tela2: 0xffffff, pantalon: 0x3a2f6a, zapato: 0xffc22e, iris: 0x7a4a26 } }); p.raiz.updateMatrixWorld(true);
    for (const l of ['I', 'D']) { const w = g.worldToLocal(p.H['mano' + l].getWorldPosition(V())); pon(new Bloque().pon(E, l === 'I' ? 0xff6f5e : 0x2fb8a8, [0, 0.03, 0.02], { esc: [0.1, 0.1, 0.115] }).geo(), std({ roughness: 0.3 }), w.toArray(), 1, g); }
    [[-0.95, 0.35, 0.55, 0.17, 0xff5a5a], [0.98, 0.5, 0.45, 0.16, 0x35c9bd], [0.72, -0.12, 1.0, 0.14, 0xffc93d], [-0.66, 0.92, 0.3, 0.12, 0xffc93d], [0.5, 1.12, 0.2, 0.1, 0xff5a5a], [-0.75, -0.25, 0.98, 0.11, 0x35c9bd]].forEach(([x, y, z, s, c], i) => { const q = pon(new Bloque().pon(E, c).pon(new THREE.TorusGeometry(0.55, 0.09, 8, 28), 0xffffff, [0, 0, 0.85]).pon(e8, 0xffffff, [0, 0, 1], { esc: [0.2, 0.2, 0.06] }).geo(), std({ roughness: 0.25 }), [x, y, z], s, g); q.rotation.set(-y * 0.4, -x * 0.7, 0); });
  },
  async turel(g) {
    const s = new Bloque(); for (let i = 0; i < 170; i++) { const v = V(az(-1, 1), az(-1, 1), az(-1, 0.15)).normalize().multiplyScalar(R * 0.95); s.pon(e8, i % 4 ? 0xffffff : 0xffc9f0, v.toArray(), { esc: az(0.004, 0.013) }); } pon(s.geo(), new THREE.MeshBasicMaterial({ vertexColors: true }), [0, 0, 0], 1, g);
    BT.planeta.color = 1; const p = BT.planeta.g; p.removeFromParent(); p.scale.setScalar(0.78); p.position.set(0.28, 0.42, -0.72); g.add(p);
    pon(BT.granBola(), std({ roughness: 0.6 }), [0.5, -0.02, 0.35], 0.38, g).rotation.y = -0.15;
    const naves = N.grupo.children.filter((m) => m.casa); [[-0.55, -0.28, 0.75, 0.27, 0.55, -0.2], [-0.78, 0.62, 0.1, 0.18, 0.5, 0.25]].forEach(([x, y, z, q, ry, rz], i) => { const m = naves[i]; g.add(m); m.position.set(x, y, z); m.scale.setScalar(q); m.rotation.set(0.1, ry, rz); });
    for (const [c, a, b2] of [[0xff6f5e, [-0.35, -0.3, 0.72], [0.22, -0.08, 0.6]], [0x35c9bd, [-0.62, 0.55, 0.15], [0.2, 0.18, 0.42]]]) { const A1 = V(...a), B1 = V(...b2), d = B1.clone().sub(A1), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()); for (const [w, o] of [[0.012, 1], [0.03, 0.4]]) { const x = pon(new THREE.CapsuleGeometry(w, l * 0.5, 6, 12), new THREE.MeshBasicMaterial({ color: w < 0.02 ? 0xffffff : c, transparent: true, opacity: o, depthWrite: false }), A1.clone().lerp(B1, 0.5).toArray(), 1, g); x.quaternion.copy(q); } }
    for (let i = 0; i < 3; i++) pon(BT.V && new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x8a86a8, flatShading: true }), [[-0.2, -0.95, 0.4], [0.75, -0.85, 0.5], [-1.0, -0.55, 0.3]][i], [0.13, 0.09, 0.07][i], g);
  },
  async ruleta(g) {
    await Promise.all(todos.map((q) => q.lista)); M.todo.removeFromParent(); g.add(M.todo); M.todo.scale.setScalar(0.92); M.todo.position.set(0, SUELO - 0.02, 0.1); M.todo.updateMatrixWorld(true);
    M.todo.children.slice().forEach((m) => { if (m.isLight) { m.visible = false; return; } if (m.isMesh && m.geometry && !m.isInstancedMesh) { m.geometry.computeBoundingSphere(); const s = m.scale.x * m.geometry.boundingSphere.radius; if (s > 1.6 || m.position.z < -2) m.visible = false; } });
    M.todo.children.forEach((m) => { if (m.isLight) M.todo.remove(m); }); M.todo.children.filter((m) => m.isLight).forEach((m) => M.todo.remove(m));
    const ojos = M.todo.worldToLocal(g.localToWorld(V(0, 0.1, 3))); todos.forEach((q, i) => { q.humor = 0.9; for (let k = 0; k < 60; k++) { if (i === 2) q.haz('celebra', 9); q.paso(3 + k * 0.03, 0.03, ojos); } q.cartel.malla.visible = false; });
    for (let i = 0; i < 5; i++) M.ordenar(i, [18, 14, 12, 20, 9][i]); for (let k = 0; k < 80; k++) { M.pasoBolas(0.03, k * 0.03); } M.girar(7, 0.1); for (let k = 0; k < 12; k++) M.pasoRueda(0.03, k * 0.03);
    const l = new Bloque(); for (let i = 0; i < 30; i++) { const a = -PI * 0.95 + i / 29 * PI * 1.9, y = 0.86 - 0.09 * Math.abs(Math.sin(i * PI / 5)); l.pon(e8, [0xffe2a0, 0xff9f8a, 0x9fe8ff, 0xd0b0ff][i % 4], [Math.sin(a) * 1.38, y, -Math.cos(a) * 1.38], { esc: 0.035 }); } pon(l.geo(), new THREE.MeshBasicMaterial({ vertexColors: true }), [0, 0, 0], 1, g);
  },
  async taller(g) {
    const b = new Bloque().pon(cil(0.55, 0.6, 0.1, 56), 0xffffff, [0, SUELO + 0.05, 0]).pon(cil(0.56, 0.56, 0.03, 56), 0xffc93d, [0, SUELO + 0.09, 0]); for (const s of [-1, 1]) for (const h of [0, 1, 2]) b.pon(caja, 0xa8683e, [s * 0.98, SUELO + 0.32 + h * 0.52, -0.35], { esc: [0.5, 0.035, 0.32], rot: [0, -s * 0.45, 0] }); pon(b.geo(), std({ roughness: 0.6 }), [0, 0, 0], 1, g);
    await personaje(g, [0, SUELO + 0.1, 0], 1.5, 0, { pelo: 'melena', ropa: 'sudadera', pose: 'saluda', t: 2.2, mira: null, col: { piel: 0xf0bf98, pelo: 0x6a3c24, tela: 0xff7a5c, tela2: 0xfbf8f0, pantalon: 0x3a4a7a, zapato: 0xffc22e, iris: 0x3fa06a } });
    const pe = [['trenzas', 0xe0b040], ['rizos', 0x8a5fe0], ['coletas', 0x35b07a], ['corto', 0x3f8cff], ['recogido', 0xff6f9a], ['media', 0xff8a3a]]; for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, d = await Per.cargar('pelo-' + pe[i][0]), m = Per.hacerMaterial(); m.userData.u.tintes.value.forEach((c) => c.set(pe[i][1])); const h = new THREE.Group(); h.position.set(s * 0.98, SUELO + 0.52 + Math.floor(i / 2) * 0.52, -0.33); h.rotation.y = -s * 0.45; h.scale.setScalar(0.0125); g.add(h); h.add(new THREE.Mesh(d.g, m)); pon(E, new THREE.MeshStandardMaterial({ color: 0xf6ead8, roughness: 0.7 }), [0, 0, 0], [8.2, 10, 8.6], h); pon(cil(3, 4.5, 8, 20), new THREE.MeshStandardMaterial({ color: 0xf6ead8, roughness: 0.7 }), [0, -11, 0], 1, h); }
    [[-0.62, 0.95, 0xff5a5a], [0.68, 0.98, 0x35c9bd], [-0.42, 1.12, 0xffc93d], [0.46, 1.14, 0x8f6bff]].forEach(([x, z, c]) => pon(E, new THREE.MeshStandardMaterial({ color: c, roughness: 0.25 }), [x, SUELO + 0.11, z], 0.11, g));
  },
  async consulta(g) { // la paciente sentada en la camilla, con la mano en la barriga, y la bola enfermera a su lado
    const RB = (x, y, z, r) => new RoundedBoxGeometry(x, y, z, 4, r).toNonIndexed(), y = SUELO, b = new Bloque();
    b.pon(cil(0.95, 0.95, 0.02, 64), 0xbfeee2, [0, y + 0.01, 0.35]);
    b.pon(RB(1.72, 0.12, 0.66, 0.05), 0x2fa79b, [0, y + 0.44, -0.12]).pon(RB(1.2, 0.02, 0.58, 0.008), 0xffffff, [0.05, y + 0.505, -0.12]).pon(RB(0.34, 0.11, 0.48, 0.05), 0xffffff, [-0.64, y + 0.55, -0.12]).pon(RB(1.62, 0.05, 0.56, 0.02), 0xc9d3da, [0, y + 0.36, -0.12]);
    for (const p of [-1, 1]) for (const z of [-1, 1]) b.pon(cil(0.025, 0.025, 0.36, 12), 0xaeb9c2, [p * 0.72, y + 0.18, -0.12 + z * 0.23]);
    // ventana, cartel de la vista y cruz
    b.pon(RB(0.98, 0.7, 0.05, 0.02), 0xffffff, [0.42, 0.5, -1.12]).pon(caja, 0x8fd0ff, [0.42, 0.5, -1.09], { esc: [0.86, 0.58, 0.02] }); for (const [x, w, h, c] of [[0.24, 0.5, 0.2, 0x6fc67f], [0.62, 0.46, 0.14, 0x8fd98a]]) b.pon(caja, c, [x, 0.21 + h / 2, -1.075], { esc: [w, h, 0.01] }); b.pon(caja, 0xffffff, [0.42, 0.5, -1.06], { esc: [0.03, 0.58, 0.02] });
    b.pon(RB(0.42, 0.6, 0.03, 0.01), 0xffffff, [-0.62, 0.5, -1.08]); [[0.13, 0.09, 1], [0.08, 0.055, 2], [0.055, 0.04, 3], [0.04, 0.03, 4]].forEach(([w, h, n], i) => { for (let k = 0; k < n; k++) b.pon(caja, 0x1c2a36, [-0.62 + (k - (n - 1) / 2) * w * 1.6, 0.7 - i * 0.12, -1.06], { esc: [w, h, 0.01] }); });
    // planta
    b.pon(cil(0.15, 0.11, 0.24, 24), 0xe8765a, [-1.1, y + 0.12, -0.35]); for (let i = 0; i < 13; i++) { const a = i * 2.4, t = 0.95 - i / 13 * 0.8, l = 0.3 + i / 13 * 0.35, d = V(Math.sin(a) * Math.sin(t), Math.cos(t), Math.cos(a) * Math.sin(t)); b.pon(e8, [0x3fa35e, 0x4db56c, 0x358f52][i % 3], [-1.1 + d.x * l, y + 0.24 + d.y * l, -0.35 + d.z * l], { esc: [0.07, 0.17, 0.02], rot: new THREE.Euler(t, a, 0, 'YXZ').toArray().slice(0, 3) }); }
    pon(b.geo(), std({ roughness: 0.65 }), [0, 0, 0], 1, g);
    Per.POSTURAS.dolor = () => ({ brazos: [{ p: V(-5.5, -36, 11.5), dedos: V(0.9, -0.25, 0.25), palma: V(0, 0, -1), cierra: 0.15, fuera: 1.3 }, { p: V(5.5, -39, 11.5), dedos: V(-0.9, 0, 0.25), palma: V(0, 0, -1), cierra: 0.15, fuera: 1.3 }], pecho: V(0.16, 0, 0.05), cabeza: V(0, 0, 0.12), animo: -0.75 });
    await personaje(g, [0, y, 0.12], 1.5, 0, { pelo: 'media', ropa: 'camiseta', pose: 'dolor', t: 3, mira: null, asiento: 0.5, col: { piel: 0xf0bf98, pelo: 0x7a3f24, tela: 0xffc04a, tela2: 0xffffff, pantalon: 0x3f5f9a, zapato: 0xffffff, iris: 0x4a7f9a } });
    const n = new Bloque().pon(E, 0x22c7c0); for (const q of [-1, 1]) n.pon(e8, 0x14181d, [q * 0.32, 0.2, 0.93], { esc: [0.11, 0.17, 0.07] }).pon(e8, 0xffffff, [q * 0.29, 0.27, 0.99], { esc: 0.045 }).pon(e8, 0xffa8b8, [q * 0.58, -0.06, 0.82], { esc: [0.13, 0.08, 0.05] }); n.pon(new THREE.TorusGeometry(0.2, 0.035, 6, 14, PI), 0x14181d, [0, -0.02, 0.99], { rot: [0, 0, PI] }).pon(RB(1.25, 0.42, 0.95, 0.12), 0xffffff, [0, 1.05, 0]).pon(caja, 0xff4d5e, [0, 1.06, 0.48], { esc: [0.3, 0.1, 0.03] }).pon(caja, 0xff4d5e, [0, 1.06, 0.48], { esc: [0.1, 0.3, 0.03] });
    pon(n.geo(), std({ roughness: 0.3 }), [0.58, y + 0.67, 0.02], 0.155, g).rotation.set(-0.05, -0.3, 0);
  },
  async aleman(g) { // dos casas con entramado, la gata sentada en la plaza y las bolas der, die y das
    const RB = (x, y, z, r) => new RoundedBoxGeometry(x, y, z, 3, r).toNonIndexed(), y = SUELO, b = new Bloque(), vi = 0x5a3a30, techo = new THREE.ExtrudeGeometry(new THREE.Shape([[-0.42, 0], [0.42, 0], [0, 0.46]].map((p) => new THREE.Vector2(...p))), { depth: 0.55, bevelEnabled: false });
    for (const [x, z, ry, k, te] of [[-0.62, -0.62, 0.3, 0xffdca6, 0xe2574c], [0.62, -0.62, -0.3, 0xffc6d8, 0x3f6be0]]) {
      const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z), o = (q = {}) => ({ ...q, dentro: m }); b.pon(caja, k, [0, 0.45, -0.28], o({ esc: [0.84, 0.9, 0.55] })).pon(techo, k, [0, 0.9, -0.555], o()); for (const q of [-1, 1]) b.pon(RB(0.72, 0.05, 0.68, 0.02), te, [q * 0.235, 1.135, -0.28], o({ rot: [0, 0, -q * 0.83] })).pon(caja, vi, [q * 0.4, 0.45, 0.01], o({ esc: [0.04, 0.9, 0.03] })).pon(caja, vi, [q * 0.27, 0.72, 0.01], o({ esc: [0.035, 0.4, 0.03], rot: [0, 0, -q * 0.5] })).pon(caja, 0xffffff, [q * 0.13, 0.73, 0.012], o({ esc: [0.19, 0.22, 0.03] })).pon(caja, 0xffdf86, [q * 0.13, 0.73, 0.02], o({ esc: [0.15, 0.18, 0.03] }));
      for (const h of [0.55, 0.9]) b.pon(caja, vi, [0, h, 0.01], o({ esc: [0.84, 0.04, 0.035] })); b.pon(caja, vi, [0, 1.1, 0.01], o({ esc: [0.035, 0.36, 0.03] })).pon(RB(0.22, 0.44, 0.04, 0.02), te, [-0.18, 0.22, 0.015], o()).pon(caja, 0xffffff, [0.18, 0.3, 0.012], o({ esc: [0.28, 0.26, 0.03] })).pon(caja, 0xffdf86, [0.18, 0.3, 0.02], o({ esc: [0.24, 0.22, 0.03] })); for (let i = 0; i < 4; i++) b.pon(e8, [0xff5a7a, 0xffc93d][i % 2], [0.075 + i * 0.07, 0.16, 0.05], o({ esc: 0.04 })); }
    for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 0.24 * Math.sqrt(i); b.pon(cil(0.09, 0.09, 0.012, 9), [0xf0d3c4, 0xd9b0a0, 0xf7dfd2][i % 3], [Math.cos(a) * r, y + 0.006, Math.sin(a) * r * 0.75 + 0.45]); } pon(b.geo(), std({ roughness: 0.65 }), [0, 0, 0], 1, g);
    pon(hacerGata(), std({ roughness: 0.6 }), [0, y, 0.22], 0.72, g);
    [['der', '#2f7df0', -0.62, 0.5], ['die', '#ee3f5c', 0, 0.95], ['das', '#1f9d5b', 0.62, 0.5]].forEach(([t, k, x, z]) => { const m = pon(new THREE.SphereGeometry(0.2, 32, 20), new THREE.MeshStandardMaterial({ roughness: 0.3, map: lienzo(1024, 512, (c) => { c.fillStyle = k; c.fillRect(0, 0, 1024, 512); c.fillStyle = '#fff'; c.font = `800 190px ${LETRA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 512, 246); }) }), [x, y + 0.2, z], 1, g); m.rotation.y = -PI / 2; });
  },
  async boxeo(g) { // un ring pequeño, el campeón con sus guantes y el público detrás
    const b = new Bloque(), y = SUELO, L = 0.86, Z = -0.05, Cs = [0xff6f5e, 0xfff6ea, 0x35c9bd]; b.pon(caja, 0x5b3fc4, [0, y + 0.07, Z], { esc: [L * 2 + 0.2, 0.14, L * 2 + 0.2] }).pon(caja, 0xefe6f5, [0, y + 0.145, Z], { esc: [L * 2 + 0.1, 0.02, L * 2 + 0.1] }).pon(cil(0.42, 0.42, 0.01, 48), 0x5b3fc4, [0, y + 0.158, Z]).pon(new THREE.TorusGeometry(0.42, 0.012, 6, 64), 0xffc93d, [0, y + 0.162, Z], { rot: [PI / 2, 0, 0] });
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const h = z > 0 ? 0.42 : 0.72; b.pon(cil(0.025, 0.025, h, 12), 0xd8dcec, [x * L, y + 0.15 + h / 2, Z + z * L]).pon(e8, 0xffc93d, [x * L, y + 0.17 + h, Z + z * L], { esc: 0.045 }); }
    [0.26, 0.45, 0.64].forEach((h, i) => { b.pon(cil(0.013, 0.013, L * 2, 8), Cs[i], [0, y + 0.15 + h, Z - L], { rot: [0, 0, PI / 2] }); for (const s of [-1, 1]) b.pon(cil(0.013, 0.013, L * 2, 8), Cs[i], [s * L, y + 0.15 + h * 0.8, Z], { rot: [PI / 2, 0, 0] }); });
    for (const [x, z, r, c] of [[-0.55, 0.5, 0.1, 0xff6f5e], [0.55, 0.35, 0.12, 0x35c9bd], [0.3, 0.68, 0.07, 0xffc93d]]) for (let k = 0; k < 6; k++) b.pon(cil(r * (k ? 0.4 : 0.8), r * (k ? 0.4 : 0.8), 0.008, 16), c, [x + (k ? Math.cos(k * 1.26) * r * 0.85 : 0), y + 0.16, z + (k ? Math.sin(k * 1.26) * r * 0.85 : 0)]);
    pon(b.geo(), std({ roughness: 0.5 }), [0, 0, 0], 1, g);
    const pu = new Bloque(); for (let f = 0; f < 3; f++) for (let i = 0; i < 7; i++) { const a = -PI * 0.36 + (i + f % 2 * 0.5) / 6.5 * PI * 0.72, r = 1.32 - f * 0.06, p = [Math.sin(a) * r, 0.02 + f * 0.27, -Math.cos(a) * r], c = [0xb9aee0, 0xd6b8e6, 0xa7b6ea][(i + f) % 3]; pu.pon(E, c, p, { esc: 0.12 }); for (const s of [-1, 1]) pu.pon(e8, 0x14181d, [p[0] + s * 0.04, p[1] + 0.02, p[2] + 0.115], { esc: 0.017 }); pu.pon(cono, Cs[(i * 2 + f) % 3], [p[0], p[1] + 0.17, p[2]], { esc: [0.05, 0.13, 0.05] }); } pon(pu.geo(), std(), [0, 0, 0], 1, g);
    Per.POSTURAS.guardia = () => ({ brazos: [{ p: V(-10, -13, 17), dedos: V(0.1, 0.9, 0.45), palma: V(1, 0, 0), cierra: 1, fuera: 0.8 }, { p: V(11, -19, 14), dedos: V(-0.1, 0.9, 0.45), palma: V(-1, 0, 0), cierra: 1, fuera: 0.8 }], pecho: V(0.08, 0.15, 0), cabeza: V(), animo: 0.7 });
    const p = await personaje(g, [0, y + 0.15, 0.1], 1.4, -0.15, { pelo: 'revuelto', ropa: 'camiseta', pose: 'guardia', t: 3, mira: null, col: { piel: 0xf0c09a, pelo: 0xe08a3c, tela: 0x3f8cff, tela2: 0xffffff, pantalon: 0x27489a, zapato: 0xffffff, iris: 0x3f7a4a } }); p.raiz.updateMatrixWorld(true);
    ['I', 'D'].forEach((l, i) => { const w = g.worldToLocal(p.H['mano' + l].getWorldPosition(V())), m = pon(guanteG(i ? 0x35c9bd : 0xff6f5e, i ? -1 : 1), std({ roughness: 0.27 }), [w.x, w.y + 0.03, w.z + 0.02], 1.15, g); m.rotation.set(1.1, 0, 0); });
  },
  async libreria(g) { // tres estanterías llenas, el sillón con su lámpara y un libro abierto en el aire
    const RB = (x, y, z, r) => new RoundedBoxGeometry(x, y, z, 3, r).toNonIndexed(), y = SUELO, b = new Bloque(), ma = 0x8a5533, os = 0x4a2b1c, Cs = ESTANTES.map((e) => e.c);
    for (const [x, z, ry] of [[-0.98, -0.62, 0.72], [0, -1.02, 0], [0.98, -0.62, -0.72]]) {
      const alto = x ? 1.5 : 1.85, W = 0.92, o = (q = {}) => ({ ...q, dentro: new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z) }); b.pon(caja, os, [0, alto / 2, -0.12], o({ esc: [W, alto, 0.03] }));
      for (const s of [-1, 1]) b.pon(caja, ma, [s * W / 2, alto / 2, 0], o({ esc: [0.045, alto, 0.27] })); const n = x ? 4 : 5, paso = (alto - 0.08) / n; for (let f = 0; f <= n; f++) b.pon(caja, ma, [0, 0.04 + f * paso, 0], o({ esc: [W + (f === n ? 0.1 : 0), 0.04, f === n ? 0.32 : 0.27] }));
      for (let f = 0; f < n; f++) for (let q = -W / 2 + 0.05; q < W / 2 - 0.09;) { const an = az(0.05, 0.085), h = paso * az(0.62, 0.84), c = new THREE.Color(Cs[Math.floor(az() * Cs.length)]).multiplyScalar(az(0.8, 1.1)); b.pon(caja, c, [q + an / 2, 0.06 + f * paso + h / 2, 0.02], o({ esc: [an - 0.008, h, 0.17] })).pon(caja, 0xffe0a0, [q + an / 2, 0.06 + f * paso + h * 0.78, 0.106], o({ esc: [an - 0.008, 0.014, 0.004] })); q += an; }
    }
    b.pon(cil(0.95, 0.95, 0.012, 56), 0xb5524a, [0, y + 0.006, 0.35]).pon(cil(0.82, 0.82, 0.014, 56), 0xf0d2a4, [0, y + 0.008, 0.35]).pon(cil(0.74, 0.74, 0.016, 56), 0x3f6f78, [0, y + 0.01, 0.35]);
    { const o = (q = {}) => ({ ...q, dentro: new THREE.Matrix4().makeRotationY(0.55).setPosition(-0.62, y, 0.28) }), t = 0x2f8f86, t2 = 0x3fa89d; b.pon(RB(0.62, 0.2, 0.56, 0.06), t, [0, 0.2, 0], o()).pon(RB(0.42, 0.12, 0.46, 0.05), t2, [0, 0.33, 0.04], o()).pon(RB(0.6, 0.62, 0.16, 0.07), t, [0, 0.52, -0.24], o({ rot: [-0.12, 0, 0] })); for (const s of [-1, 1]) b.pon(RB(0.13, 0.34, 0.54, 0.06), t, [s * 0.27, 0.34, 0.02], o()).pon(cil(0.02, 0.015, 0.11, 8), os, [s * 0.23, 0.05, 0.2], o()); b.pon(RB(0.28, 0.2, 0.1, 0.045), 0xffc36b, [0.04, 0.48, -0.08], o({ rot: [-0.3, 0, 0.15] })); }
    b.pon(cil(0.13, 0.15, 0.03, 24), os, [0.72, y + 0.015, 0.2]).pon(cil(0.014, 0.014, 1.0, 8), 0xc89a58, [0.72, y + 0.5, 0.2]).pon(cil(0.1, 0.19, 0.22, 28), 0xffe3a6, [0.72, y + 1.07, 0.2]);
    pon(b.geo(), std({ roughness: 0.7 }), [0, 0, 0], 1, g);
    const l = new Bloque(), o = (q = {}) => ({ ...q, dentro: new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.75, 0, 0)).setPosition(0.1, y + 0.66, 0.72) }); for (const s of [-1, 1]) { l.pon(RB(0.33, 0.03, 0.44, 0.012), 0xe2574c, [s * 0.16, 0.03, 0], o({ rot: [0, 0, s * 0.2] })).pon(RB(0.3, 0.04, 0.4, 0.015), 0xfff6e2, [s * 0.15, 0.06, 0], o({ rot: [0, 0, s * 0.2] })); for (let i = 0; i < 6; i++) l.pon(caja, 0xb79a7c, [s * 0.15, 0.083, -0.13 + i * 0.05], o({ esc: [i === 5 ? 0.13 : 0.22, 0.004, 0.012], rot: [0, 0, s * 0.2] })); }
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.1 + i * 0.016; l.pon(e8, [0xfff0b8, 0xffd36e, 0xffffff][i % 3], [0.1 + Math.cos(a) * r, y + 0.82 + i * 0.045, 0.6 + Math.sin(a) * r * 0.6], { esc: 0.026 - i * 0.0009 }); }
    pon(l.geo(), std({ roughness: 0.6 }), [0, 0, 0], 1, g);
  },
  async misterio(g) { // Remedios delante de la ventana del faro, el suelo de ajedrez y las botas rojas
    await traerEscena(); const y = SUELO, b = new Bloque(), gr = (q) => new THREE.Color(q, q, q), W = (q) => Math.min(1, (q * 1.1) ** (1 / 2.2));
    for (let i = -6; i < 6; i++) for (let k = -6; k < 6; k++) { const x = (i + 0.5) * 0.26, z = (k + 0.5) * 0.26; if (Math.hypot(x, z) < 1.42) b.pon(caja, gr((i + k) % 2 ? 0.16 : 0.74), [x, y + 0.004, z], { esc: [0.255, 0.012, 0.255] }); }
    b.pon(caja, gr(0.36), [0, y + 1.05, -1.0], { esc: [2.3, 2.1, 0.05] }); for (let j = 0; j < 8; j++) for (let i = -5; i < 6; i++) { const x = (i + (j % 2) / 2) * 0.22; if (Math.abs(x) < 1.05) b.pon(caja, gr(0.76), [x, y + 0.06 + j * 0.11, -0.965], { esc: [0.212, 0.102, 0.02] }); }
    const X = 0.52, Y = y + 1.42; b.pon(caja, gr(0.07), [X, Y, -0.965], { esc: [0.86, 0.84, 0.02] }).pon(caja, gr(0.3), [X, Y + 0.12, -0.958], { esc: [0.86, 0.5, 0.01] }).pon(E, gr(0.02), [X + 0.1, Y - 0.24, -0.95], { esc: [0.3, 0.13, 0.01] }).pon(cil(0.04, 0.06, 0.34, 20), gr(0.03), [X + 0.1, Y, -0.94]).pon(cil(0.046, 0.05, 0.06, 20), gr(0.9), [X + 0.1, Y + 0.05, -0.938]).pon(cil(0.053, 0.057, 0.06, 20), gr(0.9), [X + 0.1, Y - 0.08, -0.938]).pon(E, gr(1), [X + 0.1, Y + 0.21, -0.93], { esc: 0.035 }).pon(new THREE.ConeGeometry(0.06, 0.05, 20), gr(0.03), [X + 0.1, Y + 0.27, -0.94]);
    for (const s of [-1, 1]) b.pon(new THREE.ConeGeometry(0.1, 0.34, 20), gr(0.93), [X + 0.1 + s * 0.19, Y + 0.21, -0.945], { rot: [0, 0, s * PI / 2], esc: [1, 1, 0.06] }); for (const q of [-0.44, 0, 0.44]) b.pon(caja, gr(0.55), [X + q, Y, -0.93], { esc: [q ? 0.06 : 0.025, 0.9, 0.05] }); for (const q of [-0.44, 0, 0.44]) b.pon(caja, gr(0.55), [X, Y + q, -0.93], { esc: [0.94, q ? 0.06 : 0.025, 0.05] }); pon(b.geo(), std({ roughness: 0.8 }), [0, 0, 0], 1, g);
    const tonos = (o) => { const quita = []; o.traverse((m) => { if (!m.isMesh) return; if (m.material.isShaderMaterial) { quita.push(m); return; } const G = m.geometry, t = G.attributes.tono, u = m.material.userData.tono; if (t) { const c = new Float32Array(t.count * 3); for (let i = 0; i < t.count; i++) { const v = W(t.getX(i) ** 2 + t.getY(i) ** 2), r = t.getZ(i) > 0.5; c.set(r ? [0.86, 0.07, 0.1] : [v, v, v], i * 3); } G.setAttribute('color', new THREE.BufferAttribute(c, 3)); m.material = std(); } else m.material = new THREE.MeshStandardMaterial({ color: gr(W(u[0] + u[1])) }); }); quita.forEach((m) => m.removeFromParent()); };
    const R0 = await crearRemedios(); R0.giro = 0.1; for (let i = 0; i < 30; i++) R0.mover(0.03, V(0.1, 1.5, 3), 0); R0.G.position.set(-0.42, y, -0.35); R0.G.scale.setScalar(1.02); g.add(R0.G); await new Promise((r) => setTimeout(r, 200)); tonos(R0.G); for (const [x, z, ry] of [[0.42, 0.42, -0.5], [0.72, 0.3, -0.25]]) { const q = pieza('bota'); q.position.set(x, y + 0.01, z); q.rotation.y = ry; q.scale.setScalar(1.35); tonos(q); g.add(q); }
  }
};


// ---------- Hornear ----------
const leer = (img) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height); return (u, v) => { const x = Math.min(c.width - 1, Math.max(0, u * c.width | 0)), y = Math.min(c.height - 1, Math.max(0, (1 - v) * c.height | 0)), i = (y * c.width + x) * 4; return [d.data[i] / 255, d.data[i + 1] / 255, d.data[i + 2] / 255]; }; };
// Las piezas con dibujo necesitan muchos puntos para que el dibujo pase al color de los puntos
const tupida = (g) => g.type === 'CircleGeometry' ? (() => { const r = g.parameters.radius, n = new THREE.RingGeometry(0.0001, r, 120, 40), p = n.attributes.position, u = n.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / r / 2 + 0.5, p.getY(i) / r / 2 + 0.5); return n; })() : g.type === 'SphereGeometry' ? new THREE.SphereGeometry(g.parameters.radius, 144, 80) : null;
window.hornear = async (k) => {
  const g = JUEGOS[k].g; await HACER[k](g); await new Promise((r) => setTimeout(r, 300)); g.updateMatrixWorld(true); const P = [], N = [], C = [], I = [], fuera = [];
  const p = V(), q = V(), m4 = new THREE.Matrix4(), mi = new THREE.Matrix4(), c = new THREE.Color(), ci = new THREE.Color();
  g.traverseVisible((m) => {
    if (!m.isMesh) return; const mat = m.material, cristalina = !!mat.userData.cr, mapa = mat.map || mat.uniforms?.mapa?.value; if ((mat.transparent && !cristalina && (mapa || mat.isShaderMaterial)) || mat.blending === THREE.AdditiveBlending) { fuera.push(m.geometry.type); return; }
    let geo = m.geometry; if (mapa) { geo = tupida(geo); if (!geo) { fuera.push('mapa ' + m.geometry.type); return; } }
    if (!geo.attributes.normal) geo.computeVertexNormals(); const a = geo.attributes, pinta = mapa && leer(mapa.image), tin = mat.userData.u?.tintes?.value, veces = m.isInstancedMesh ? m.count : 1;
    for (let v = 0; v < veces; v++) {
      m4.copy(m.matrixWorld); ci.set(1, 1, 1); if (m.isInstancedMesh) { m.getMatrixAt(v, mi); if (Math.abs(mi.determinant()) < 1e-12) continue; m4.multiply(mi); if (m.instanceColor) m.getColorAt(v, ci); }
      const cero = P.length / 3; for (let i = 0; i < a.position.count; i++) {
        p.fromBufferAttribute(a.position, i); q.set(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)).multiplyScalar(0.01).add(p); if (m.isSkinnedMesh) { m.applyBoneTransform(i, p); m.applyBoneTransform(i, q); } p.applyMatrix4(m4); q.applyMatrix4(m4).sub(p).normalize(); P.push(p.x, p.y, p.z); N.push(q.x, q.y, q.z);
        c.copy(mat.color || ci); if (mat.vertexColors && a.color) { c.r *= a.color.getX(i); c.g *= a.color.getY(i); c.b *= a.color.getZ(i); } if (tin) c.multiply(tin[Math.round(a.cosa.getY(i))]); if (pinta) c.multiply(new THREE.Color(...pinta(a.uv.getX(i), a.uv.getY(i)))); if (mat.uniforms?.mapa) c.setRGB(...pinta(a.uv.getX(i), a.uv.getY(i))); c.multiply(ci); C.push(c.r, c.g, c.b);
      }
      const vuelta = m4.determinant() < 0, ix = geo.index, n = ix ? ix.count : a.position.count, d = mat.side === THREE.DoubleSide; for (let i = 0; i < n; i += 3) { const t = [0, 1, 2].map((s) => cero + (ix ? ix.getX(i + s) : i + s)); if (vuelta) t.reverse(); I.push(...t); if (d) I.push(t[0], t[2], t[1]); }
    }
  });
  const b64 = (a) => { const u = new Uint8Array(a.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  return { P: b64(new Float32Array(P)), N: b64(new Float32Array(N)), C: b64(new Float32Array(C)), I: b64(new Uint32Array(I)), fuera };
};
window.listo = Object.keys(HACER);
