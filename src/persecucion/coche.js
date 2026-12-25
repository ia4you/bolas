// El coche de policía por dentro: capó, salpicadero, volante, cristal que se ensucia, marcador y tu compañera.
import * as THREE from 'three';
import { Bloque, rotulo, bocadillo, LETRA } from './piezas.js';
import * as Persona from '../persona.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const OJOS = V(-0.38, 1.5, 0.86); // donde está tu cabeza
export const coche = new THREE.Group();
const BLANCO = 0xe6ebf0, AZUL = 0x2a55bd, OSCURO = 0x3a4866, CUERO = 0x55688c;

const chapa = new THREE.Mesh((() => {
  const b = new Bloque(), E = new THREE.SphereGeometry(1, 40, 24);
  b.pon(E, BLANCO, [0, 0.62, -1.35], { esc: [0.86, 0.36, 1.25] }); for (const s of [-1, 1]) { b.pon(E, AZUL, [s * 0.8, 0.59, -1.75], { esc: [0.3, 0.34, 0.66] }); b.pon(new THREE.SphereGeometry(0.14, 20, 14), 0xfff3c4, [s * 0.8, 0.84, -2.14]); b.pon(new THREE.TorusGeometry(0.15, 0.024, 8, 28), 0xc9ced8, [s * 0.8, 0.84, -2.14]); }
  // salpicadero
  const f = (p, w, g) => { const s = new THREE.Shape(); s.moveTo(...p[0]); p.slice(1).forEach((q) => (q.length === 2 ? s.lineTo(...q) : s.bezierCurveTo(...q))); return new THREE.ExtrudeGeometry(s, { depth: w, bevelSize: g, bevelThickness: g, bevelSegments: 4, curveSegments: 14 }).translate(0, 0, -w / 2).rotateY(Math.PI / 2); };
  b.pon(f([[-0.05, 0.5], [-0.05, 0.98, 0.02, 1.05, 0.16, 1.05], [0.42, 1.01], [0.5, 0.5]], 1.62, 0.045), OSCURO, [0, 0, -0.05]); b.pon(f([[-0.02, 1.0], [-0.03, 1.07, 0.06, 1.085, 0.2, 1.08], [0.42, 1.03], [0.4, 1.0]], 1.64, 0.018), CUERO, [0, 0, -0.05]);
  b.pon(new THREE.BoxGeometry(1.56, 0.03, 0.012), 0x8fa3c4, [0, 0.86, 0.045]);
  // montura del cristal y barra de luces
  const c = new THREE.CatmullRomCurve3([V(-0.86, 1.02, -0.2), V(-0.83, 1.62, -0.04), V(-0.66, 1.79, 0), V(0, 1.82, -0.02), V(0.66, 1.79, 0), V(0.83, 1.62, -0.04), V(0.86, 1.02, -0.2)]); b.pon(new THREE.TubeGeometry(c, 48, 0.02, 8), 0xc4ccd6); b.pon(new THREE.BoxGeometry(0.98, 0.03, 0.12), OSCURO, [0, 1.85, -0.03]);
  b.pon(new THREE.BoxGeometry(0.3, 0.08, 0.03), 0x141a24, [0.02, 1.7, 0.03]); b.pon(new THREE.BoxGeometry(0.27, 0.058, 0.004), 0x39566a, [0.02, 1.7, 0.047]);
  // asientos, puertas y suelo
  b.pon(new THREE.BoxGeometry(0.62, 0.16, 0.6), CUERO, [0.42, 0.86, 0.62]); b.pon(new THREE.BoxGeometry(0.62, 0.7, 0.14), CUERO, [0.42, 1.12, 0.98], { rot: [-0.12, 0, 0] }); b.pon(new THREE.BoxGeometry(0.62, 0.12, 0.6), CUERO, [-0.4, 0.74, 0.86]);
  for (const s of [-1, 1]) { b.pon(new THREE.BoxGeometry(0.05, 0.4, 1.4), BLANCO, [s * 0.88, 0.84, 0.62]); b.pon(new THREE.CapsuleGeometry(0.04, 1.35, 6, 12), AZUL, [s * 0.88, 1.05, 0.62], { rot: [Math.PI / 2, 0, 0] }); }
  b.pon(new THREE.PlaneGeometry(1.75, 2), 0x161b24, [0, 0.45, 0.6], { rot: [-Math.PI / 2, 0, 0] });
  return b.geo();
})(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, side: THREE.DoubleSide }));
coche.add(chapa);

// ---------- Sirena ----------
const faros = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.34, 6, 14).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: s < 0 ? 0xff2f3f : 0x2f6bff, roughness: 0.2, emissive: s < 0 ? 0xff2030 : 0x2060ff, emissiveIntensity: 0.2 })); m.position.set(s * 0.26, 1.89, -0.03); coche.add(m); return m; });
// Cambio suave y lento (menos de una vez por segundo), para no molestar a la vista
export function sirena(t, si, color) { const f = 0.5 + 0.5 * Math.sin(t * 4.2); faros[0].material.emissiveIntensity = si ? 0.15 + 1.1 * f : 0.1; faros[1].material.emissiveIntensity = si ? 0.15 + 1.1 * (1 - f) : 0.1; color.setRGB(0.26 * f + 0.02, 0.05, 0.34 * (1 - f) + 0.04).multiplyScalar(si ? 0.75 : 0); }

// ---------- Volante ----------
export const RV = 0.165; // radio
export const volante = new THREE.Group(); volante.position.set(-0.38, 1.1, 0.4); volante.rotation.set(-0.42, 0, 0); coche.add(volante);
const rueda = new THREE.Mesh((() => { const b = new Bloque(); b.pon(new THREE.TorusGeometry(RV, 0.0165, 12, 48), 0x151a24); for (const a of [0, Math.PI, -Math.PI / 2]) b.pon(new THREE.BoxGeometry(RV - 0.03, 0.026, 0.01), 0xaab4c2, [Math.cos(a) * RV * 0.58, Math.sin(a) * RV * 0.58, -0.008], { rot: [0, 0, a] }); b.pon(new THREE.CylinderGeometry(0.052, 0.058, 0.03, 28), 0x2a3344, [0, 0, -0.008], { rot: [Math.PI / 2, 0, 0] }); b.pon(new THREE.TorusGeometry(RV + 0.001, 0.0172, 10, 8, 0.24), 0xffcf3f, [0, 0, 0], { rot: [0, 0, Math.PI / 2 - 0.12] }); return b.geo(); })(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 })); volante.add(rueda);
export const botonRed = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.022, 28).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe8362f, roughness: 0.3, emissive: 0xff3020, emissiveIntensity: 0.15 })); botonRed.position.z = 0.012; volante.add(botonRed);
{ const r = rotulo(256, 128, 0.066); r.escribir('x', (g) => { g.fillStyle = '#fff'; g.font = `800 92px ${LETRA}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RED', 128, 68); }); r.malla.position.z = 0.012; botonRed.add(r.malla); }
export function girarVolante(a, hundido, avisa) { rueda.rotation.z = -a; botonRed.position.z = hundido ? 0.004 : 0.012; botonRed.material.emissiveIntensity = avisa ? 0.55 + 0.4 * Math.sin(performance.now() / 110) : 0.12; }

// ---------- Marcador ----------
const marcador = rotulo(768, 200, 0.5); marcador.malla.position.set(0.12, 1.155, -0.02); marcador.malla.rotation.x = -0.32; marcador.malla.material.transparent = false; coche.add(marcador.malla);
export function marcar({ puntos, tiempo, total, cogidas, nivel, red, kmh }) {
  marcador.escribir([puntos, tiempo, cogidas.join(), nivel, Math.round(red * 8), kmh].join('|'), (g, w, h) => {
    g.fillStyle = '#0c1420'; g.fillRect(0, 0, w, h); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = '#8fa8c6'; g.font = `700 30px ${LETRA}`; g.fillText('Nivel ' + nivel, 28, 46); g.fillText('Puntos', 228, 46); g.fillText('Tiempo', 420, 46); g.fillText('Red', 610, 46);
    g.fillStyle = '#fff'; g.font = `800 66px ${LETRA}`; g.fillText(puntos, 226, 110); g.fillStyle = tiempo <= 15 ? '#ff7a6b' : '#fff'; g.fillText(`${Math.floor(tiempo / 60)}:${String(tiempo % 60).padStart(2, '0')}`, 418, 110);
    g.fillStyle = '#26364d'; g.beginPath(); g.roundRect(610, 74, 130, 34, 17); g.fill(); g.fillStyle = red >= 1 ? '#5fe08a' : '#ffcf3f'; g.beginPath(); g.roundRect(610, 74, Math.max(34, 130 * red), 34, 17); g.fill();
    for (let i = 0; i < total; i++) { g.beginPath(); g.arc(52 + i * 58, 154, 21, 0, 7); g.fillStyle = cogidas[i] || '#26364d'; g.fill(); }
    g.fillStyle = '#8fa8c6'; g.font = `700 28px ${LETRA}`; g.fillText(cogidas.length === total ? '¡Todas atrapadas!' : `${total - cogidas.length} por atrapar`, 52 + total * 58, 164); g.textAlign = 'right'; g.fillStyle = '#fff'; g.font = `800 44px ${LETRA}`; g.fillText(kmh, 660, 170); g.fillStyle = '#8fa8c6'; g.font = `700 28px ${LETRA}`; g.fillText('km/h', 740, 169); g.textAlign = 'left';
  });
}
// Las que ya has cogido, en fila sobre el salpicadero
const presas = []; export const hueco = (i) => V(-0.62 + i * 0.13 + (i > 1 ? 0.62 : 0), 1.11, -0.17);
export function encerrar(g) { const p = hueco(presas.length); g.scale.setScalar(0.1); g.position.copy(p); g.rotation.set(0, Math.atan2(OJOS.x - p.x, OJOS.z - p.z), 0); coche.add(g); presas.push(g); }
export function soltarPresas() { presas.forEach((g) => coche.remove(g)); presas.length = 0; }

// ---------- El cristal ----------
const W = 768, H = 384, barro = document.createElement('canvas'); barro.width = W; barro.height = H; const bg = barro.getContext('2d', { willReadFrequently: true }), barroTex = new THREE.CanvasTexture(barro);
const CX = 0, CY = 1.42, AN = 1.62, AL = 0.76, INC = -0.2; // el cristal: centro, tamaño e inclinación
const plano = (tex, orden) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(AN, AL), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); m.position.set(CX, CY, -0.11); m.rotation.x = INC; m.renderOrder = orden; m.visible = false; coche.add(m); return m; };
const cristal = plano(barroTex, 12); let cubierto = 0, desde = 0;
const grieta = document.createElement('canvas'); grieta.width = grieta.height = 256; const grietaTex = new THREE.CanvasTexture(grieta);
const rotura = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: grietaTex, transparent: true, depthWrite: false, fog: false })); rotura.renderOrder = 13; rotura.visible = false; rotura.rotation.x = INC; coche.add(rotura); let roto = 0;
export function ensuciar(t) {
  const cx = W * (0.24 + Math.random() * 0.22), cy = H * (0.38 + Math.random() * 0.2), tonos = ['#5a3d24', '#6b4a2c', '#4a321d', '#77553a'], b = (x, y, r, c) => { bg.fillStyle = c; bg.beginPath(); bg.arc(x, y, r, 0, 7); bg.fill(); };
  bg.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 46; i++) { const a = Math.random() * 6.28, d = Math.random() ** 0.7 * 125; b(cx + Math.cos(a) * d * 1.25, cy + Math.sin(a) * d, 46 * (1 - d / 190) + 5, tonos[i % 4]); }
  for (let i = 0; i < 70; i++) { const a = Math.random() * 6.28, d = 110 + Math.random() * 190; b(cx + Math.cos(a) * d * 1.25, cy + Math.sin(a) * d * 0.9, 2 + Math.random() * 10, tonos[i % 4]); }
  for (let i = 0; i < 9; i++) { const x = cx + (Math.random() - 0.5) * 220, l = 50 + Math.random() * 110; bg.fillStyle = tonos[i % 4]; bg.beginPath(); bg.roundRect(x, cy + 20, 8 + Math.random() * 9, l + 40, 8); bg.fill(); }
  barroTex.needsUpdate = true; cubierto = 1; desde = t; cristal.visible = true;
}
function borrar(x, y, r) { bg.globalCompositeOperation = 'destination-out'; const g = bg.createRadialGradient(x, y, r * 0.55, x, y, r); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); bg.fillStyle = g; bg.beginPath(); bg.arc(x, y, r, 0, 7); bg.fill(); barroTex.needsUpdate = true; }
const n = V(0, 0, 1).applyAxisAngle(V(1, 0, 0), INC), dirr = V(0, 0, 0), pto = V(0, 0, 0); let ultima = [null, null, null];
// Pasar la mano por delante del cristal lo limpia. Devuelve true si ha quitado barro
export function frotar(i, mano, ojos) {
  if (!cubierto) return false; dirr.copy(mano).sub(ojos); if (dirr.z > -0.18) { ultima[i] = null; return false; }
  const k = (cristal.position.clone().sub(ojos)).dot(n) / dirr.dot(n); if (!(k > 0)) return false; pto.copy(ojos).addScaledVector(dirr, k); cristal.worldToLocal(coche.localToWorld(pto)); const x = (pto.x / AN + 0.5) * W, y = (0.5 - pto.y / AL) * H; if (x < -40 || x > W + 40 || y < -40 || y > H + 40) { ultima[i] = null; return false; }
  const a = ultima[i]; ultima[i] = [x, y]; if (!a || Math.hypot(a[0] - x, a[1] - y) < 3) return false; for (let q = 0; q <= 4; q++) borrar(a[0] + (x - a[0]) * q / 4, a[1] + (y - a[1]) * q / 4, 62); cubierto = Math.max(0.001, cubierto - Math.hypot(a[0] - x, a[1] - y) / 2600); if (cubierto <= 0.002) limpio(); return true;
}
export function limpio() { bg.clearRect(0, 0, W, H); barroTex.needsUpdate = true; cubierto = 0; cristal.visible = false; limpia = 0; }
export const sucio = () => cubierto > 0;
// Limpiaparabrisas: salta solo si no lo limpias tú
const varillas = [-0.2, 0.42].map((x) => { const g = new THREE.Group(); g.position.set(x, CY - AL / 2 - 0.0, -0.045); g.rotation.x = INC; const m = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.5, 0.012), new THREE.MeshStandardMaterial({ color: 0x11151c, roughness: 0.6 })); m.position.y = 0.26; const p = new THREE.Group(); p.add(m); p.rotation.z = 1.45; g.add(p); coche.add(g); return p; }); let limpia = 0;
export function mover(dt, t, son) {
  if (cubierto && !limpia && t - desde > 6.5) { limpia = 0.001; son.limpia(); }
  if (limpia) { limpia += dt; const f = limpia / 0.65, a = 1.45 - 2.45 * (f < 1 ? f : 2 - f); varillas.forEach((p, i) => { p.rotation.z = a; if (cubierto) for (let k = 1; k < 9; k++) { const r = k * 0.068, x = (i ? 0.42 : -0.2) - Math.sin(a) * r, y = -AL / 2 + Math.cos(a) * r; borrar((x / AN + 0.5) * W, (0.5 - y / AL) * H, 40); } }); if (f >= 2) { limpio(); varillas.forEach((p) => { p.rotation.z = 1.45; }); } }
  if (roto > 0) { roto -= dt; rotura.material.opacity = Math.min(1, roto); rotura.visible = roto > 0; }
}
export function romper() {
  const g = grieta.getContext('2d'); g.clearRect(0, 0, 256, 256); g.strokeStyle = 'rgba(240,248,255,.9)'; g.lineCap = 'round'; const p = [];
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28 + Math.random() * 0.4; let x = 128, y = 128; const l = []; g.beginPath(); g.moveTo(x, y); for (let k = 1; k < 5; k++) { const r = k * (18 + Math.random() * 12), b = a + (Math.random() - 0.5) * 0.35; x = 128 + Math.cos(b) * r; y = 128 + Math.sin(b) * r; l.push([x, y]); g.lineTo(x, y); } g.lineWidth = 2.2; g.stroke(); p.push(l); }
  for (const k of [0, 1, 2]) for (let i = 0; i < 11; i++) if (Math.random() < 0.7) { g.beginPath(); g.moveTo(...p[i][k]); g.lineTo(...p[(i + 1) % 11][k]); g.lineWidth = 1.3; g.stroke(); } g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(128, 128, 7, 0, 7); g.fill();
  grietaTex.needsUpdate = true; roto = 7; rotura.position.set(-0.45 + Math.random() * 0.6, 1.36 + Math.random() * 0.2, -0.1); rotura.rotation.z = Math.random() * 6;
}

// ---------- La compañera ----------
let co = null; const E = 0.0085, SITIO = V(0.43, 1.4, 0.36), aviso = rotulo(900, 230, 0.56); aviso.malla.position.set(0.2, 1.62, -0.06); aviso.malla.visible = false; coche.add(aviso.malla); let callar = 0, hablaHasta = 0, prioridad = 0;
Persona.cargar('Nina').then((d) => {
  co = Persona.crear(d, { bigEyes: true }); co.raiz.position.copy(SITIO); co.raiz.scale.setScalar(E); co.raiz.rotation.y = Math.PI; coche.add(co.raiz);
  const b = new Bloque(); b.pon(new THREE.CylinderGeometry(11.6, 10.6, 4, 28), AZUL, [0, 0, 0]); b.pon(new THREE.CylinderGeometry(13.2, 11.6, 3, 28), AZUL, [0, 3.2, -0.3]); b.pon(new THREE.SphereGeometry(13.1, 28, 8, 0, 6.3, 0, 1.57), AZUL, [0, 4.6, -0.3], { esc: [1, 0.25, 1] }); b.pon(new THREE.CylinderGeometry(11.75, 11.75, 1.3, 28), 0x12182a, [0, -1.2, 0]); b.pon(new THREE.CylinderGeometry(10.8, 11.4, 0.8, 24, 1, false, -1.05, 2.1), 0x12182a, [0, -2.2, 3.4], { rot: [0.25, 0, 0], esc: [0.95, 1, 1] }); b.pon(new THREE.CylinderGeometry(2.1, 2.1, 0.7, 6), 0xffcf3f, [0, 1.4, 11.5], { rot: [Math.PI / 2 - 0.1, 0, 0] });
  const g = new THREE.Mesh(b.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide })); g.position.set(0, 9.4, -1.6); g.rotation.x = -0.1; co.cara.add(g); co.m = [V(-13, -24, 22), V(13, -24, 22)]; Persona.cuerpo(co, V(0, 0, 0));
}).catch((e) => console.warn('Sin compañera', e));
export function decir(texto, seg = 2.4, prio = 1) { const t = performance.now() / 1000; if (t < callar && prio < prioridad) return; prioridad = prio; callar = t + seg; hablaHasta = t + Math.min(seg, 1.5); aviso.escribir(texto, (g, w, h) => bocadillo(g, w, h, texto, { tam: 64 })); aviso.malla.visible = true; }
let tiro = 9; export const lanzarBrazo = () => { tiro = 0; };
export const manoCompa = (out) => (co ? coche.worldToLocal(co.H.manoI.getWorldPosition(out)) : out.set(0.25, 1.35, 0.05));
const qi = new THREE.Quaternion(), a1 = V(0, 0, 0), a2 = V(0, 0, 0), a3 = V(0, 0, 0), mir = V(0, 0, 0);
export function moverCompa(dt, t, { mira, animo, susto, ojos }) {
  const ahora = performance.now() / 1000; if (ahora > callar) aviso.malla.visible = false; if (!co) return; tiro += dt;
  // la malla mira hacia delante del coche: en sus medidas, +z es la carretera. Brazo 1 (x positiva) = el del centro del coche
  co.raiz.updateWorldMatrix(true, false); co.H.pecho.updateWorldMatrix(true, false); qi.copy(co.H.pecho.quaternion).invert();
  const metas = [V(-15, -25, 19), V(12, -24, 22)], dedos = [V(0.1, -0.1, 1), V(-0.25, -0.1, 1)], palma = [V(0, -1, 0), V(0, -1, 0)]; let cierra = [0.35, 0.3], prisa = 8;
  if (tiro < 0.16) { metas[1].set(17, 14, -6); dedos[1].set(0.1, 1, -0.4); palma[1].set(0, 0, 1); cierra[1] = 0.9; prisa = 30; } else if (tiro < 0.6) { metas[1].set(12, 0, 34); dedos[1].set(0, 0.25, 1); palma[1].set(0, -1, 0); cierra[1] = 0; prisa = 26; }
  else if (animo > 0.9) { for (const i of [0, 1]) { const q = i ? 1 : -1; metas[i].set(q * 19, 12 + 3 * Math.sin(t * 10 + i), 6); dedos[i].set(q * 0.2, 1, 0); palma[i].set(0, 0, 1); cierra[i] = 0; } }
  for (const i of [0, 1]) { co.m[i].lerp(metas[i], Math.min(1, dt * prisa)); a1.copy(co.m[i]); co.raiz.localToWorld(a1); co.H.pecho.worldToLocal(a1); Persona.brazo(co, i, a1, a2.copy(dedos[i]).applyQuaternion(qi), a3.copy(palma[i]).applyQuaternion(qi), cierra[i], 0.6); }
  mir.copy(ahora < hablaHasta && !mira ? ojos : mira || ojos); coche.localToWorld(mir); co.raiz.worldToLocal(mir); Persona.gesto(co, t, dt, { animo, susto, mira: mir, habla: ahora < hablaHasta });
}
