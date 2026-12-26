// El club: la sala, la mesa, las cartas y las bolas de colores.
import * as THREE from 'three';
import { Bloque, rotulo, bocadillo, LETRA } from '../persecucion/piezas.js';
import { VALE, enBolas, justas } from './cartas.js';
THREE.ColorManagement.enabled = false;
export { THREE, Bloque, rotulo, bocadillo, LETRA };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), corta = THREE.MathUtils.clamp, suave = (k, dt) => 1 - Math.exp(-dt * k), de = (l) => l[Math.floor(Math.random() * l.length)], PI = Math.PI;
export const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
export const xr = renderer.xr; xr.enabled = true; xr.setReferenceSpaceType('local-floor'); xr.setFramebufferScaleFactor(1.15); xr.setFoveation(0.6);
export const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(64, 1, 0.05, 30), todo = new THREE.Group(); escena.add(todo); escena.background = new THREE.Color(0x1a1226);
export const pon = (g, m, p = [0, 0, 0], esc = 1, padre = todo) => { const x = new THREE.Mesh(g, m); x.position.set(...p); Array.isArray(esc) ? x.scale.set(...esc) : x.scale.setScalar(esc); padre.add(x); return x; };
export const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
export const Y = 0.75, RX = 0.98, RZ = 0.62; // altura del tapete y medio ancho y largo de la mesa
export const COLOR = { blanca: 0xf4f4ee, roja: 0xff5a52, azul: 0x3f8cff, dorada: 0xffc22e };
const lisa = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), brilla = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28 });
const E = new THREE.SphereGeometry(1, 18, 12), F = new THREE.SphereGeometry(1, 7, 5), caja = new THREE.BoxGeometry(1, 1, 1);

// ---------- Bolas: una sola pieza repetida muchas veces por color ----------
function bolaGeo(c) { const b = new Bloque().pon(E, c); for (const q of [-1, 1]) { b.pon(F, 0x14181d, [q * 0.32, 0.22, 0.92], { esc: [0.12, 0.18, 0.08] }); b.pon(F, 0xffffff, [q * 0.29, 0.29, 0.99], { esc: [0.045, 0.055, 0.03] }); b.pon(F, 0xff9fb0, [q * 0.58, -0.06, 0.8], { esc: [0.12, 0.07, 0.06] }); } return b.pon(new THREE.TorusGeometry(0.27, 0.045, 4, 9, PI * 0.8), 0x14181d, [0, -0.08, 0.95], { rot: [0.25, 0, PI * 1.1] }).geo(); }

// ---------- Luces y sala ----------
{
  const h = new THREE.HemisphereLight(0xffeade, 0x6a4a70, 2.0), l = new THREE.DirectionalLight(0xffe2bd, 1.7), f = new THREE.DirectionalLight(0xffd9c8, 0.7); l.position.set(0.3, 4, 0.9); f.position.set(0.6, 2, 3); todo.add(h, l, l.target, f, f.target);
  const n = 40, pared = lienzo(4096, 768, (g, W, H) => {
    const c = g.createLinearGradient(0, 0, 0, H); c.addColorStop(0, '#5c2f4c'); c.addColorStop(0.35, '#7d3f5c'); c.addColorStop(1, '#3a2136'); g.fillStyle = c; g.fillRect(0, 0, W, H); const a = W / n;
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? 'rgba(255,190,170,.05)' : 'rgba(20,0,30,.08)'; g.fillRect(i * a, 0, a - 3, H); g.strokeStyle = 'rgba(255,215,180,.2)'; g.lineWidth = 5; g.strokeRect(i * a + 15, H * 0.53, a - 30, H * 0.4); }
    g.fillStyle = '#8a5236'; g.fillRect(0, H * 0.45, W, 26); g.fillStyle = '#b87446'; g.fillRect(0, H * 0.45, W, 7); g.fillStyle = '#4a2a22'; g.fillRect(0, H - 24, W, 24);
  });
  pon(new THREE.CylinderGeometry(3.4, 3.4, 3, 64, 1, true), new THREE.MeshBasicMaterial({ map: pared, side: THREE.BackSide }), [0, 1.5, 0]);
  pon(new THREE.CircleGeometry(3.4, 48), new THREE.MeshBasicMaterial({ map: lienzo(1024, 1024, (g, W) => { g.fillStyle = '#3d2624'; g.fillRect(0, 0, W, W); for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? '#42292680' : '#35201f80'; g.fillRect(i * 52, 0, 50, W); } for (const [r, c] of [[300, '#7a2f45'], [270, '#ffc93d30'], [262, '#6b2a3e'], [230, '#5a2436']]) { g.fillStyle = c; g.beginPath(); g.arc(512, 512, r, 0, 7); g.fill(); } const s = g.createRadialGradient(512, 512, 40, 512, 512, 230); s.addColorStop(0, 'rgba(10,0,10,.75)'); s.addColorStop(0.6, 'rgba(10,0,10,.45)'); s.addColorStop(1, 'rgba(10,0,10,0)'); g.fillStyle = s; g.fillRect(0, 0, W, W); }) })).rotation.x = -PI / 2;
  pon(new THREE.CircleGeometry(3.4, 48), new THREE.MeshBasicMaterial({ color: 0x26182e }), [0, 3, 0]).rotation.x = PI / 2;
  // cuadros, guirnalda y lámpara, todo junto
  const b = new Bloque(), o = new THREE.Object3D(); for (const [a, c] of [[-1.02, COLOR.roja], [-0.52, COLOR.dorada], [0.52, COLOR.azul], [1.02, 0x35c9bd], [-2.2, 0xa884ff], [2.2, 0xff8a3a], [PI, 0x9ad06a]]) { o.position.set(Math.sin(a) * 3.3, 1.98, -Math.cos(a) * 3.3); o.rotation.y = -a; o.updateMatrix(); const d = { dentro: o.matrix.clone() }; b.pon(caja, 0xb9803a, [0, 0, 0], { esc: [0.62, 0.74, 0.05], ...d }); b.pon(caja, 0xf6e8cf, [0, 0, 0.02], { esc: [0.52, 0.64, 0.03], ...d }); b.l.push(bolaGeo(c).scale(0.19, 0.19, 0.05).translate(0, 0, 0.05).applyMatrix4(o.matrix)); }
  b.pon(new THREE.CylinderGeometry(0.01, 0.01, 0.8, 6), 0x222222, [0, 2.65, -0.1]).pon(new THREE.CylinderGeometry(0.1, 0.42, 0.22, 32, 1, true), 0x2f8f7f, [0, 2.2, -0.1]).pon(new THREE.CylinderGeometry(0.415, 0.415, 0.012, 32, 1, true), 0xffc93d, [0, 2.09, -0.1]);
  pon(b.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide }));
  const luces = new Bloque().pon(new THREE.SphereGeometry(0.09, 16, 10), 0xfff0c8, [0, 2.14, -0.1]); for (let i = 0; i < 88; i++) { const a = i / 88 * 2 * PI; luces.pon(F, [0xffe2a0, 0xff9f8a, 0x9fe8ff, 0xd0b0ff][i % 4], [Math.sin(a) * 3.2, 2.62 - 0.16 * Math.abs(Math.sin(i * PI / 11)), -Math.cos(a) * 3.2], { esc: 0.03 }); } pon(luces.geo(), new THREE.MeshBasicMaterial({ vertexColors: true }));
}
// Chuleta en la pared, detrás de quien reparte: qué gana a qué
const palo = (g, p, x, y, t) => { // los palos se dibujan a mano: en Android la letra los cambia por dibujitos
  g.save(); g.translate(x, y); g.scale(t, t); g.beginPath();
  if (p === 2) { g.moveTo(0, -0.6); g.lineTo(0.44, 0); g.lineTo(0, 0.6); g.lineTo(-0.44, 0); g.closePath(); } else if (p === 1) { g.moveTo(0, 0.56); g.bezierCurveTo(-0.95, -0.12, -0.5, -0.82, 0, -0.26); g.bezierCurveTo(0.5, -0.82, 0.95, -0.12, 0, 0.56); } else if (p === 0) { g.moveTo(0, -0.6); g.bezierCurveTo(0.95, 0.08, 0.5, 0.66, 0.07, 0.24); g.lineTo(0.2, 0.6); g.lineTo(-0.2, 0.6); g.lineTo(-0.07, 0.24); g.bezierCurveTo(-0.5, 0.66, -0.95, 0.08, 0, -0.6); } else { for (const [a, b] of [[0, -0.3], [-0.29, 0.12], [0.29, 0.12]]) { g.moveTo(a + 0.27, b); g.arc(a, b, 0.27, 0, 7); } g.rect(-0.1, -0.15, 0.2, 0.3); g.moveTo(0.05, 0.1); g.lineTo(0.2, 0.6); g.lineTo(-0.2, 0.6); g.lineTo(-0.05, 0.1); }
  g.fill(); g.restore();
};
const NUMERO = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'], TINTA = ['#1c2230', '#d92b3a', '#d92b3a', '#1c2230'];
export const CHULETA = [['Escalera de color', '5h 6h 7h 8h 9h'], ['Póker', 'Ks Kh Kd Kc 4s'], ['Full', '9s 9h 9d 4c 4s'], ['Color', '2c 5c 9c Jc Ac'], ['Escalera', '5s 6h 7d 8c 9s'], ['Trío', 'Qs Qh Qd 7c 2s'], ['Dobles parejas', 'Js Jh 5d 5c As'], ['Pareja', '8s 8h Kd 6c 3s'], ['Carta alta', 'As Jh 8d 5c 2s']];
export function pintarChuleta(g, W, H) {
  g.fillStyle = '#fff6e4'; g.beginPath(); g.roundRect(0, 0, W, H, 40); g.fill(); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#3a2136'; g.font = `800 62px ${LETRA}`; g.fillText('Qué gana a qué', 48, 66); g.font = `700 30px ${LETRA}`; g.fillStyle = '#8a5a70'; g.fillText('de más a menos', W - 270, 70);
  CHULETA.forEach(([n, c], i) => { const y = 154 + i * 84; g.fillStyle = '#3a2136'; g.font = `700 40px ${LETRA}`; g.fillText(n, 48, y); c.split(' ').forEach((q, k) => { const x = 440 + k * 76, p = 'shdc'.indexOf(q.at(-1)); g.fillStyle = '#fff'; g.strokeStyle = '#d8c6b0'; g.lineWidth = 2; g.beginPath(); g.roundRect(x, y - 38, 68, 76, 8); g.fill(); g.stroke(); g.fillStyle = TINTA[p]; g.font = `800 36px ${LETRA}`; g.fillText(q.slice(0, -1).replace('T', '10'), x + 8, y - 12); palo(g, p, x + 46, y + 16, 28); }); });
}
document.fonts.load(`800 40px ${LETRA}`).finally(() => { pon(new THREE.PlaneGeometry(0.98, 1.036), new THREE.MeshBasicMaterial({ map: lienzo(848, 896, pintarChuleta), transparent: true }), [0, 1.98, -3.3]); });

const PASO = 0.108; // separación de las cartas del centro
// ---------- Mesa ----------
export const CUENCO = V(0, Y, -0.27), APUESTA = V(0.34, Y, 0.4), ATRIL = V(0.03, Y, 0.47), CENTRO = V(0, Y, -0.045);
{
  const b = new Bloque(), cil = (r, h) => new THREE.CylinderGeometry(r, r, h, 72); b.pon(cil(1, 0.05), 0x5e3420, [0, Y - 0.035, 0], { esc: [RX + 0.03, 1, RZ + 0.03] }).pon(new THREE.TorusGeometry(1, 0.035, 10, 96), 0x7a4326, [0, Y - 0.012, 0], { rot: [PI / 2, 0, 0], esc: [RX, RZ, 0.8] }).pon(new THREE.CylinderGeometry(0.16, 0.28, 0.7, 28), 0x4a2818, [0, 0.35, 0]).pon(new THREE.CylinderGeometry(0.062, 0.078, 0.014, 32), 0x5e3420, CUENCO.toArray());
  // atril de tus cartas
  b.pon(caja, 0x6b3d22, [ATRIL.x, Y + 0.006, ATRIL.z + 0.012], { esc: [0.23, 0.014, 0.05] }).pon(caja, 0x8a5230, [ATRIL.x, Y + 0.014, ATRIL.z + 0.034], { esc: [0.23, 0.016, 0.006] }); pon(b.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38 }));
  const S = 1024, aX = (x) => S + x / RX * S, aY = (z) => S + z / RZ * S, pintar = (g, W) => {
    const q = g.createRadialGradient(S, S, 60, S, S, S); q.addColorStop(0, '#2aa386'); q.addColorStop(0.65, '#1c8270'); q.addColorStop(1, '#0e5149'); g.fillStyle = q; g.fillRect(0, 0, W, W); for (let i = 0; i < 40000; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.03)'; g.fillRect(Math.random() * W, Math.random() * W, 3, 2); }
    g.strokeStyle = 'rgba(255,226,150,.5)'; g.lineWidth = 7; g.beginPath(); g.arc(S, S, 860, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 5; for (let i = 0; i < 5; i++) { const x = CENTRO.x + (i - 2) * PASO; g.beginPath(); g.roundRect(aX(x - 0.05), aY(CENTRO.z - 0.07), 0.1 / RX * S, 0.14 / RZ * S, 10); g.stroke(); }
    g.save(); g.translate(aX(APUESTA.x), aY(APUESTA.z)); g.scale(1 / RX, 1 / RZ); g.fillStyle = 'rgba(255,201,61,.14)'; g.strokeStyle = 'rgba(255,201,61,.85)'; g.lineWidth = 6; g.setLineDash([22, 14]); g.beginPath(); g.arc(0, 0, 0.115 * S, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,215,110,.9)'; g.textAlign = 'center'; g.font = `800 36px ${LETRA}`; g.fillText('tu apuesta', 0, -0.135 * S); g.restore();
    const s = g.createRadialGradient(aX(0), aY(CUENCO.z), 20, aX(0), aY(CUENCO.z), 210); s.addColorStop(0, 'rgba(0,20,20,.55)'); s.addColorStop(1, 'rgba(0,20,20,0)'); g.fillStyle = s; g.fillRect(0, 0, W, W);
  }, pano = lienzo(2 * S, 2 * S, pintar); document.fonts.load(`800 40px ${LETRA}`).then(() => { pintar(pano.image.getContext('2d'), 2 * S); pano.needsUpdate = true; }); const t = pon(new THREE.CircleGeometry(0.985, 72), new THREE.MeshStandardMaterial({ map: pano, roughness: 0.95 }), [0, Y - 0.006, 0], [RX, RZ, 1]); t.rotation.x = -PI / 2;
  const pts = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * 1.35; pts.push(new THREE.Vector2(Math.sin(a) * 0.125, 0.118 - Math.cos(a) * 0.115)); } pon(new THREE.LatheGeometry(pts, 36), new THREE.MeshStandardMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.17, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }), CUENCO.toArray()).renderOrder = 5;
  const aro = pon(new THREE.TorusGeometry(0.122, 0.003, 6, 40), new THREE.MeshStandardMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.7, roughness: 0.1 }), [CUENCO.x, Y + 0.093, CUENCO.z]); aro.rotation.x = PI / 2; aro.renderOrder = 6;
}



// ---------- Bandejas ----------
export const SITIO = [[0, 0.78], [-1.06, -0.24], [-0.58, -0.7], [0.58, -0.7], [1.06, -0.24]]; // tú y los cuatro rivales
export const CRUPIER = [0, -0.84];
const FILAS = ['blanca', 'roja', 'azul', 'dorada'], bandejas = SITIO.map(([x, z], i) => { const g = new THREE.Group(), ry = i ? Math.atan2(-x, -z) : 0, l = Math.abs(x) > 1 ? 0.67 : 0.62; g.position.set(i ? x * l : -0.33, Y, i ? z * l : 0.44); g.rotation.y = ry; g.updateMatrix(); todo.add(g);
  const an = i ? 0.23 : 0.41, fo = 0.186, b = new Bloque().pon(caja, 0x6b3d22, [0, 0.004, 0], { esc: [an, 0.012, fo] }); for (const q of [-1, 1]) b.pon(caja, 0x8a5230, [0, 0.01, q * fo / 2], { esc: [an, 0.022, 0.006] }).pon(caja, 0x8a5230, [q * an / 2, 0.01, 0], { esc: [0.006, 0.022, fo] }); pon(b.geo(), lisa, [0, 0, 0], 1, g); return { g, ry, i }; });
export const verBandeja = (i, si) => { bandejas[i].g.visible = si; };
export const RB = 0.021;
function hueco(i, fila, k) { const b = bandejas[i], ancho = i ? 5 : 9, y = k >= ancho ? 0.062 : 0.031; return { p: V((k % ancho - (ancho - 1) / 2) * 0.0445, y, (fila - 1.5) * 0.0445).applyMatrix4(b.g.matrix), ry: b.ry * 0.5 }; }
const enCuenco = []; for (const [y, R, q] of [[0.03, 0.028, 3], [0.052, 0.068, 8], [0.085, 0.036, 5], [0.09, 0.088, 11], [0.122, 0.02, 2], [0.126, 0.062, 7]]) for (let i = 0; i < q; i++) { const a = i / q * 2 * PI + y * 40; enCuenco.push(V(CUENCO.x + Math.cos(a) * R, Y + y, CUENCO.z + Math.sin(a) * R)); }
const enApuesta = (k) => { const n = k % 14, r = n < 1 ? 0 : n < 7 ? 0.046 : 0.088, a = n < 7 ? n * PI / 3 : n * PI / 3.5; return V(APUESTA.x + Math.cos(a) * r, Y + 0.021 + Math.floor(k / 14) * 0.038, APUESTA.z + Math.sin(a) * r); };

// ---------- El baile de las bolas ----------
// Cada bola: { c, p (dónde está), sitio: 'bandeja' | 'apuesta' | 'cuenco' | 'mano', de (dueño) } y, si vuela, desde, hasta, t y dur
export const bolas = []; const TOPE = 110, obj = new THREE.Object3D();
const mallas = Object.fromEntries(FILAS.map((c) => { const m = new THREE.InstancedMesh(bolaGeo(COLOR[c]), brilla, TOPE); m.count = 0; m.frustumCulled = false; todo.add(m); return [c, m]; }));
const sombras = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: lienzo(64, 64, (g) => { const s = g.createRadialGradient(32, 32, 4, 32, 32, 32); s.addColorStop(0, 'rgba(0,25,20,.6)'); s.addColorStop(1, 'rgba(0,25,20,0)'); g.fillStyle = s; g.fillRect(0, 0, 64, 64); }) }), 90); sombras.frustumCulled = false; sombras.count = 0; sombras.renderOrder = 1; todo.add(sombras);
let alCaer = () => {}; export const oir = (f) => { alCaer = f; };
export function volar(b, hasta, { dur = 0.5, arco = 0.18, espera = 0, ry = 0, suena = false } = {}) { b.desde = b.p.clone(); b.hasta = hasta; b.t = -espera; b.dur = dur; b.arco = arco; b.ry = ry; b.suena = suena; }
const crear = (c, p, sitio, dueno, e = 0) => { const b = { c, p: p.clone(), sitio, de: dueno, ry: 0, e, giro: 0 }; bolas.push(b); return b; };
const quitar = (b) => { b.va = true; };
export const enBandeja = (i) => bolas.filter((b) => b.sitio === 'bandeja' && b.de === i && !b.va), delCuenco = () => bolas.filter((b) => b.sitio === 'cuenco' && !b.va), apostadas = () => bolas.filter((b) => b.sitio === 'apuesta' && !b.va);
export const suma = (l) => l.reduce((a, b) => a + VALE[b.c], 0);
// Deja la bandeja con las bolas justas para esa cantidad, cambiando unas por otras si hace falta
export function ordenar(i, cantidad) {
  const quiero = enBolas(cantidad), tengo = enBandeja(i); FILAS.forEach((c, fila) => { const l = tengo.filter((b) => b.c === c); while (l.length > quiero[c]) quitar(l.pop()); for (let k = 0; k < quiero[c]; k++) { const h = hueco(i, fila, k); let b = l[k]; if (!b) { b = crear(c, h.p, 'bandeja', i); b.ry = h.ry; } else if (b.p.distanceToSquared(h.p) > 1e-6 && !(b.hasta && b.hasta.distanceToSquared(h.p) < 1e-6)) volar(b, h.p, { dur: 0.3, arco: 0.03, ry: h.ry }); } });
}
let turnoCuenco = 0; const alCuenco = (b, k, dur = 0.55) => { b.sitio = 'cuenco'; b.de = -1; volar(b, enCuenco[turnoCuenco++ % enCuenco.length].clone(), { dur, arco: 0.2, espera: k * 0.07, ry: (Math.random() - 0.5) * 1.2, suena: true }); };
// Un jugador mete bolas en el cuenco; quedan es lo que le queda después
export function pagar(i, q, quedan) { const l = enBandeja(i); justas(q).slice(0, 14).forEach((c, k) => { const b = l.find((x) => x.c === c && x.sitio === 'bandeja') || crear(c, l[0]?.p || hueco(i, 1, 2).p, 'bandeja', i, 1); alCuenco(b, k); }); ordenar(i, quedan); }
// Tus bolas apostadas van al cuenco
export function echar(quedan) { apostadas().forEach((b, k) => alCuenco(b, k)); ordenar(0, quedan); }
export function ordenarCuenco(bote) { const quiero = justas(bote).slice(0, enCuenco.length), l = delCuenco(); if (suma(l) === bote && l.length <= enCuenco.length) return; const queda = l.slice(); turnoCuenco = 0; quiero.forEach((c) => { const k = queda.findIndex((b) => b.c === c), p = enCuenco[turnoCuenco++]; if (k >= 0) volar(queda.splice(k, 1)[0], p.clone(), { dur: 0.25, arco: 0.02 }); else crear(c, p, 'cuenco', -1); }); queda.forEach(quitar); }
export function cobrar(partes) { // partes: [{ i, q }] del cuenco a las bandejas
  const l = delCuenco(); let k = 0; for (const { i, q } of partes) justas(q).slice(0, 22).forEach((c, n) => { const x = l.findIndex((b) => b.c === c), b = x >= 0 ? l.splice(x, 1)[0] : crear(c, CUENCO.clone().setY(Y + 0.08), 'cuenco', -1, 1); b.sitio = 'bandeja'; b.de = i; const h = hueco(i, FILAS.indexOf(c), n % 5); volar(b, h.p, { dur: 0.75, arco: 0.32, espera: 0.05 * k++, ry: h.ry, suena: true }); }); l.forEach(quitar); turnoCuenco = 0;
}
export function aApuesta(b) { b.sitio = 'apuesta'; colocarApuesta(b); } const colocarApuesta = (nueva) => apostadas().forEach((b, k) => { const p = enApuesta(k); if (b === nueva || b.p.distanceTo(p) > 0.004) volar(b, p, { dur: 0.32, arco: b === nueva ? 0.1 : 0.01, ry: (k % 3 - 1) * 0.3, suena: b === nueva }); });
export function aBandeja(b) { b.sitio = 'bandeja'; b.de = 0; colocarApuesta(); const f = FILAS.indexOf(b.c), usados = enBandeja(0).filter((x) => x !== b && x.c === b.c).map((x) => x.hasta || x.p); let k = 0; while (k < 18 && usados.some((p) => p.distanceTo(hueco(0, f, k).p) < 0.01)) k++; volar(b, hueco(0, f, k).p, { dur: 0.35, arco: 0.08, suena: true }); }
export function limpiarBolas() { bolas.length = 0; turnoCuenco = 0; }
export function pasoBolas(dt, t) {
  const n = { blanca: 0, roja: 0, azul: 0, dorada: 0 }; let s = 0;
  for (let i = bolas.length - 1; i >= 0; i--) {
    const b = bolas[i]; b.e = b.va ? b.e - dt * 6 : Math.min(1, b.e + dt * 5); if (b.va && b.e <= 0) { bolas.splice(i, 1); continue; }
    if (b.hasta) { b.t += dt; const f = corta(b.t / b.dur, 0, 1), k = f * f * (3 - 2 * f); b.p.lerpVectors(b.desde, b.hasta, k); b.p.y += b.arco * 4 * f * (1 - f); b.giro = b.arco > 0.05 ? (f < 1 && f > 0 ? k * PI * 2 : 0) : 0; if (f >= 1) { b.hasta = null; b.giro = 0; if (b.suena) alCaer(b); } }
    if (n[b.c] >= TOPE) continue; obj.position.copy(b.p); const salta = b.alegre ? Math.abs(Math.sin(t * 7 + b.p.x * 40)) * 0.012 : 0; obj.position.y += salta; obj.rotation.set(-0.42 - b.giro, b.ry, 0, 'YXZ'); obj.scale.setScalar(RB * Math.max(0.01, b.e) * (b.cerca ? 1.22 : 1)); obj.updateMatrix(); mallas[b.c].setMatrixAt(n[b.c]++, obj.matrix);
    const alto = b.p.y - Y; if ((b.hasta || b.sitio === 'mano' || b.sitio === 'apuesta') && s < 90 && alto > 0 && (b.p.x / RX) ** 2 + (b.p.z / RZ) ** 2 < 0.95) { obj.position.set(b.p.x, Y - 0.004, b.p.z); obj.rotation.set(0, 0, 0); obj.scale.setScalar(0.05 + alto * 0.12); obj.updateMatrix(); sombras.setMatrixAt(s++, obj.matrix); }
  }
  for (const c of FILAS) { mallas[c].count = n[c]; mallas[c].instanceMatrix.needsUpdate = true; } sombras.count = s; sombras.instanceMatrix.needsUpdate = true;
}

// ---------- Cartas ----------
export const CW = 0.092, CH = 0.13; const AN = 156, AL = 220; // una hoja con las 52 y el dorso
const hoja = lienzo(AN * 13, AL * 5, () => {}); const pintarHoja = () => { const g = hoja.image.getContext('2d'); for (let c = 0; c < 53; c++) { const x = (c % 13) * AN, y = Math.floor(c / 13) * AL; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, AN, AL); g.clip(); g.fillStyle = '#fffdf6'; g.fillRect(0, 0, AN, AL);
  if (c < 52) { const n = Math.floor(c / 4), p = c % 4; g.fillStyle = TINTA[p]; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${n === 8 ? 66 : 76}px ${LETRA}`; g.fillText(NUMERO[n], n === 8 ? 46 : 38, 46); palo(g, p, 38, 111, 44); palo(g, p, 100, 158, 92); }
  else { g.fillStyle = '#5a3fc0'; g.beginPath(); g.roundRect(9, 9, AN - 18, AL - 18, 12); g.fill(); const cs = ['#ff5a52', '#ffc22e', '#3f8cff', '#35c9bd']; for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) { g.fillStyle = cs[(i + j * 3) % 4]; g.beginPath(); g.arc(26 + i * 26, 27.5 + j * 27.5, 7.6, 0, 7); g.fill(); } } g.restore(); } hoja.needsUpdate = true; };
pintarHoja(); document.fonts.load(`800 40px ${LETRA}`).then(pintarHoja);
const forma = (() => { const s = new THREE.Shape(), r = 0.008, x = CW / 2, y = CH / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return new THREE.ShapeGeometry(s, 3); })();
const cartaMat = new THREE.MeshStandardMaterial({ map: hoja, roughness: 0.6, emissive: 0xffffff, emissiveMap: hoja, emissiveIntensity: 0.16 });
const lado = (celda, atras) => { const g = forma.toNonIndexed(), p = g.attributes.position, u = g.attributes.uv, cx = celda % 13, cy = Math.floor(celda / 13); for (let i = 0; i < p.count; i++) u.setXY(i, (cx + 0.004 + (p.getX(i) / CW + 0.5) * 0.992) / 13, 1 - (cy + 0.996 - (p.getY(i) / CH + 0.5) * 0.992) / 5); if (atras) g.rotateY(PI).translate(0, 0, -0.0009); return g; };
const geoms = new Map(); function geoCarta(c) { if (!geoms.has(c)) { const a = lado(c, false), b = lado(52, true), g = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv']) { const x = a.attributes[n], y = b.attributes[n], q = new Float32Array(x.array.length + y.array.length); q.set(x.array); q.set(y.array, x.array.length); g.setAttribute(n, new THREE.BufferAttribute(q, x.itemSize)); } geoms.set(c, g); } return geoms.get(c); }
export const cartas = []; const q0 = new THREE.Quaternion(), e0 = new THREE.Euler();
// Giro de una carta: boca arriba o abajo sobre la mesa; levanta la inclina hacia ti
export const giroCarta = (arriba, ry = 0, levanta = 0) => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry).multiply(q0.setFromEuler(e0.set((arriba ? -PI / 2 : PI / 2) + levanta, 0, arriba ? 0 : PI)));
// Una carta pintada en un lienzo, para la pantalla del móvil
export function cartaPlana(c) { const l = document.createElement('canvas'); l.width = AN; l.height = AL; l.getContext('2d').drawImage(hoja.image, (c % 13) * AN, Math.floor(c / 13) * AL, AN, AL, 0, 0, AN, AL); return l; }
export function sacar(c, de) { const m = new THREE.Mesh(geoCarta(c), cartaMat); m.position.copy(de); m.quaternion.copy(giroCarta(false)); todo.add(m); const o = { c, m, esc: 1, qesc: 1 }; cartas.push(o); return o; }
export function llevar(o, p, q, { dur = 0.45, arco = 0.09, espera = 0, esc = 1, fin = null } = {}) { o.p0 = o.m.position.clone(); o.q0 = o.m.quaternion.clone(); o.p1 = p.clone(); o.q1 = q.clone(); o.t = -espera; o.dur = dur; o.arco = arco; o.e0 = o.m.scale.x; o.e1 = esc; o.fin = fin; }
export function pasoCartas(dt) { for (let i = cartas.length - 1; i >= 0; i--) { const o = cartas[i]; if (!o.p1) continue; o.t += dt; const f = corta(o.t / o.dur, 0, 1), k = f * f * (3 - 2 * f); o.m.position.lerpVectors(o.p0, o.p1, k); o.m.position.y += o.arco * 4 * f * (1 - f); o.m.quaternion.slerpQuaternions(o.q0, o.q1, k); o.m.scale.setScalar(o.e0 + (o.e1 - o.e0) * k); if (f >= 1) { o.p1 = null; const fin = o.fin; o.fin = null; if (fin === 'fuera') { todo.remove(o.m); cartas.splice(i, 1); } else fin?.(); } } }
export function limpiarCartas() { cartas.forEach((o) => todo.remove(o.m)); cartas.length = 0; }
export const sitioCarta = (i, k) => { if (!i) return ATRIL.clone().add(V((k - 0.5) * 0.1, 0.072 + k * 0.0004, 0.004)); const [x, z] = SITIO[i], ry = Math.atan2(-x, -z), p = Math.abs(x) > 1 ? V(x * 0.5, Y, z * 0.5 + 0.17) : V(x * 0.4, Y, z * 0.44); return p.add(V((k - 0.5) * 0.1, 0.001 + k * 0.001, 0).applyAxisAngle(V(0, 1, 0), ry)); };
export const sitioCentro = (k) => CENTRO.clone().add(V((k - 2) * PASO, 0.001, 0));
export const ryDe = (i) => { const [x, z] = SITIO[i]; return i ? Math.atan2(-x, -z) : 0; };
// La baraja, junto a quien reparte
export const MAZO = V(0.0, Y + 0.013, -0.49); { const m = pon(new THREE.BoxGeometry(CW, 0.024, CH), lisa.clone(), MAZO.toArray()); m.material.vertexColors = false; m.material.color.set(0xf2ecdc); const d = new THREE.Mesh(lado(52, false), cartaMat); d.rotation.x = -PI / 2; d.position.y = 0.0125; m.add(d); }
