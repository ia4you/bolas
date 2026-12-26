// El salón: la habitación, los muebles (se mueven y se giran), la ventana, las luces y los sitios donde sentarse.
import { THREE, V, PI, Bloque, RB, corta, todo, pon, mate, brilla, sombra, habitacion, paisaje, luces, bolaGeo, LADO, FONDO, CERCA } from './sala.js';
export const salon = new THREE.Group(); salon.visible = false; todo.add(salon);
const cil = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n), F = new THREE.SphereGeometry(1, 8, 6), E = new THREE.SphereGeometry(1, 12, 8), claro = (c, k) => new THREE.Color(c).multiplyScalar(k), PATA = 0x6b3d22;
const ventana = habitacion(salon, { pared: 0x8fb8c9, lados: [0x7ba4b6, 0x84adbe], techo: 0xd9e6ea, tabla: [184, 127, 85], vista: 'playa', vw: 2.9, vy: 1.65, vh: 1.55, cuadros: [[-2.25, FONDO + 0.03, 0, 0x22c7c0, 1.85], [2.25, FONDO + 0.03, 0, 0xffc22e, 1.85], [-LADO + 0.03, 0, PI / 2, 0xff8fc4], [LADO - 0.03, 0, -PI / 2, 0x9a6cf0], [0, CERCA - 0.03, PI, 0x57cf8a]] });
const pantalla = new THREE.MeshBasicMaterial({ color: 0xffe6c4 });
export const VISTAS = [['playa', 'Playa'], ['bosque', 'Bosque'], ['espacio', 'Espacio'], ['colinas', 'Campo']], LUCES = [0xffe6c4, 0xff9a86, 0x8fc4ff, 0xc9a0ff, 0x9ae6b0];
const vistas = {}; export function verPor(n) { ventana.map = vistas[n] ||= paisaje(n); }
export function alumbrar(c) { const k = new THREE.Color(c), b = new THREE.Color(1, 1, 1); luces.cielo.color.copy(k).lerp(b, 0.35); luces.sol.color.copy(k).lerp(b, 0.2); pantalla.color.copy(k); }
export function apagar() { luces.cielo.color.set(0xfffaf4); luces.sol.color.set(0xfff0e0); }


// Alfombra y guirnalda
{ const b = new Bloque(); [0xff7a5c, 0xffe3c0, 0xff7a5c, 0xffe3c0].forEach((c, i) => b.pon(new THREE.CircleGeometry(1.3 * (1 - i / 4), 56).rotateX(-PI / 2), c, [-0.1, 0.008 + i * 0.003, -1.15])); pon(b.geo(), mate, [0, 0, 0], salon);
  const g = new Bloque(); for (let i = 0; i <= 40; i++) g.pon(F, [0xffe2a0, 0xff9f8a, 0x9fe8ff, 0xd0b0ff][i % 4], [-3 + i * 0.15, 2.7 - 0.13 * Math.abs(Math.sin(i * PI / 10)), FONDO + 0.08], { esc: 0.03 }); pon(g.geo(), new THREE.MeshBasicMaterial({ vertexColors: true }), [0, 0, 0], salon); }

// ---------- Muebles ----------
// asientos: x, z y altura del cojín en las medidas del mueble; caja: ancho, alto y fondo, para señalarlo; r: lo que ocupa en el suelo
const patas = (b, x, z, h, r = 0.025) => { for (const s of [-1, 1]) for (const q of [-1, 1]) b.pon(cil(r, r * 0.7, h, 10), PATA, [s * x, h / 2, q * z]); return b; };
export let disco = null;
const HACER = {
  sofa: () => { const c = 0x6a4fc0, k = claro(c, 1.15), an = 1.7, b = patas(new Bloque(), an / 2 - 0.08, 0.3, 0.09).pon(RB(an, 0.24, 0.8, 0.06), c, [0, 0.2, 0]).pon(RB(an, 0.56, 0.18, 0.08), c, [0, 0.5, -0.36]); for (const s of [-1, 1]) b.pon(RB(an / 2 - 0.13, 0.14, 0.62, 0.06), k, [s * (an / 4 - 0.06), 0.34, 0.06]).pon(RB(0.2, 0.48, 0.82, 0.09), c, [s * an / 2, 0.32, 0]).pon(RB(an / 2 - 0.13, 0.42, 0.18, 0.08), k, [s * (an / 4 - 0.06), 0.6, -0.26], { rot: [-0.15, 0, 0] }); return [b, mate]; },
  sillon: () => { const c = 0xffb52e, k = claro(c, 1.08), b = patas(new Bloque(), 0.27, 0.25, 0.13).pon(RB(0.72, 0.22, 0.7, 0.07), c, [0, 0.22, 0]).pon(RB(0.52, 0.14, 0.56, 0.06), k, [0, 0.37, 0.06]).pon(RB(0.7, 0.62, 0.2, 0.1), c, [0, 0.6, -0.28], { rot: [-0.14, 0, 0] }); for (const s of [-1, 1]) b.pon(RB(0.16, 0.34, 0.68, 0.075), c, [s * 0.34, 0.4, 0.02]); return [b, mate]; },
  lampara: (g) => { pon(cil(0.12, 0.21, 0.27, 28), pantalla, [0, 1.35, 0], g); return [new Bloque().pon(cil(0.15, 0.17, 0.03), 0x5a3a2a, [0, 0.015, 0]).pon(cil(0.013, 0.013, 1.25, 10), 0xc08a3e, [0, 0.65, 0]), brilla]; },
  planta: () => { const b = new Bloque().pon(cil(0.15, 0.11, 0.24), 0xe8765a, [0, 0.12, 0]).pon(cil(0.135, 0.135, 0.01), 0x4a2c1c, [0, 0.241, 0]), o = new THREE.Object3D(), e = new THREE.Object3D(); o.add(e); e.position.y = 0; for (let i = 0; i < 15; i++) { const k = i / 15, L = 0.28 + k * 0.32; o.position.set(0, 0.24, 0); o.rotation.set(0, i * 2.4, 0); e.rotation.x = 1.05 - k * 0.95; o.updateMatrixWorld(true); const d = { dentro: e.matrixWorld.clone() }; b.pon(cil(0.006, 0.008, L, 5), 0x3a7a48, [0, L / 2, 0], d).pon(E, claro(0x3fa35e, 0.85 + (i % 4) * 0.1), [0, L + 0.08, 0], { esc: [0.065, 0.13, 0.012], ...d }); } return [b, mate]; },
  tocadiscos: (g) => { const b = patas(new Bloque(), 0.24, 0.14, 0.13, 0.02).pon(RB(0.62, 0.42, 0.42, 0.04), 0x9a5a34, [0, 0.32, 0]).pon(cil(0.007, 0.007, 0.2, 8), 0xe8e4da, [0.14, 0.57, 0.05], { rot: [PI / 2, 0, 0.6] }).pon(cil(0.025, 0.025, 0.05), 0xe8e4da, [0.2, 0.55, -0.06]); for (const x of [-1, 1]) b.pon(cil(0.11, 0.11, 0.02), 0x2b2440, [x * 0.15, 0.32, 0.212], { rot: [PI / 2, 0, 0] }).pon(cil(0.045, 0.045, 0.02), 0xffc93d, [x * 0.15, 0.32, 0.22], { rot: [PI / 2, 0, 0] }); disco = pon(new Bloque().pon(cil(0.165, 0.165, 0.014, 36), 0x1c1826).pon(cil(0.055, 0.055, 0.016), 0xff5a52).pon(cil(0.012, 0.012, 0.018, 8), 0xffffff, [0.035, 0, 0]).geo(), brilla, [-0.06, 0.545, 0], g); return [b, brilla]; },
  mesita: () => { const b = new Bloque().pon(cil(0.32, 0.32, 0.035, 36), 0xf4e3c4, [0, 0.36, 0]); for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.5; b.pon(cil(0.018, 0.012, 0.36, 10), 0x8a5230, [Math.sin(a) * 0.2, 0.18, Math.cos(a) * 0.2], { rot: [Math.cos(a) * -0.18, 0, Math.sin(a) * 0.18] }); } for (const [c, x, z, r] of [[0xff8fc4, -0.07, 0, 0.075], [0x57cf8a, 0.14, 0.09, 0.05]]) { const q = bolaGeo(c); q.scale(r, r, r); q.translate(x, 0.385 + r * 1.1, z); b.l.push(q); } return [b, mate]; }
};

const SITIOS = { sofa: [-1.3, -2.1, 0.42], sillon: [1.75, -0.85, -0.95], lampara: [-2.55, -2.65, 0], planta: [0.4, -2.8, 0.3], tocadiscos: [1.45, -2.75, -0.2], mesita: [-0.25, -1.15, 0] };
const DATOS = { sofa: { caja: [1.9, 0.85, 0.9], r: 0.95, asientos: [[-0.38, 0.23, 0.4], [0.38, 0.23, 0.4]] }, sillon: { caja: [0.85, 0.9, 0.75], r: 0.5, asientos: [[0, 0.2, 0.43]] }, lampara: { caja: [0.4, 1.5, 0.4], r: 0.25 }, planta: { caja: [0.7, 1, 0.7], r: 0.35 }, tocadiscos: { caja: [0.7, 0.6, 0.5], r: 0.42 }, mesita: { caja: [0.68, 0.55, 0.68], r: 0.4 } };
const invisible = new THREE.MeshBasicMaterial();
export const muebles = Object.keys(HACER).map((id) => { const g = new THREE.Group(), [b, m] = HACER[id](g), d = DATOS[id], c = d.caja; pon(b.geo(), m, [0, 0, 0], g); const bulto = pon(new THREE.BoxGeometry(...c), invisible, [0, c[1] / 2, 0], g); bulto.visible = false; const s = sombra(0, 0, c[0] * 1.35, c[2] * 1.5, salon, 0.02); salon.add(g); const x = { id, g, bulto, sombra: s, r: d.r, asientos: (d.asientos || []).map(([x, z, alto]) => ({ x, z, alto, de: null })), x: 0, z: 0, giro: 0, giraA: 0, fase: Math.random() * 6 }; bulto.userData.mueble = x; return x; });
export function colocarMuebles(l = {}) { for (const m of muebles) { const s = Array.isArray(l[m.id]) && l[m.id].every(Number.isFinite) ? l[m.id] : SITIOS[m.id]; [m.x, m.z, m.giro] = s; m.giraA = m.giro; } }
export const dondeEstan = () => Object.fromEntries(muebles.map((m) => [m.id, [m.x, m.z, m.giraA].map((v) => Math.round(v * 1000) / 1000)]));
export function llevarMueble(m, x, z) { const r = Math.min(0.5, m.r); m.x = corta(x, -LADO + r, LADO - r); m.z = corta(z, FONDO + r, CERCA - r); }
// aire: 0 en el suelo, 1 sin gravedad
export function moverMuebles(t, dt, aire, suena) {
  for (const m of muebles) { m.giro += (m.giraA - m.giro) * Math.min(1, dt * 9); const y = aire * (0.32 + 0.13 * Math.sin(t * 0.8 + m.fase)); m.g.position.set(m.x, y, m.z); m.g.rotation.set(aire * 0.1 * Math.sin(t * 0.6 + m.fase), m.giro, aire * 0.12 * Math.sin(t * 0.5 + m.fase * 2), 'YXZ'); m.g.updateMatrixWorld(); m.sombra.position.set(m.x, 0.02, m.z); m.sombra.rotation.y = m.giro; m.sombra.material.opacity = 1 - aire * 0.6; }
  if (suena && disco) disco.rotation.y -= dt * 3.4;
}
// ¿Cabe alguien de pie aquí? otros: puntos con x, z y r que también ocupan sitio
export function libre(x, z, otros = [], margen = 0.18) { if (Math.abs(x) > LADO - 0.35 || z < FONDO + 0.35 || z > CERCA - 0.35) return false; return !muebles.some((m) => Math.hypot(m.x - x, m.z - z) < m.r + margen) && !otros.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + margen); }
export const caminoLibre = (a, b, otros) => { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 0.12); for (let i = 1; i <= n; i++) if (!libre(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n, otros, 0.1)) return false; return true; };
export const enAsiento = (m, a, r = V()) => m.g.localToWorld(r.set(a.x, a.alto, a.z)); // en el mundo
