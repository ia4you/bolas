// El club: la sala, la mesa, la ruleta, el tablero de números y las bolas de cada uno.
import * as THREE from 'three';
import { Bloque, rotulo, bocadillo, LETRA } from '../persecucion/piezas.js';
import { ORDEN, CASILLAS } from './reglas.js';
THREE.ColorManagement.enabled = false;
export { THREE, Bloque, rotulo, bocadillo, LETRA };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), corta = THREE.MathUtils.clamp, suave = (k, dt) => 1 - Math.exp(-dt * k), de = (l) => l[Math.floor(Math.random() * l.length)], PI = Math.PI;
export const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
export const xr = renderer.xr; xr.enabled = true; xr.setReferenceSpaceType('local-floor'); xr.setFramebufferScaleFactor(1.15); xr.setFoveation(0.6);
export const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(64, 1, 0.05, 30), todo = new THREE.Group(); escena.add(todo); escena.background = new THREE.Color(0x1a1226);
export const pon = (g, m, p = [0, 0, 0], esc = 1, padre = todo) => { const x = new THREE.Mesh(g, m); x.position.set(...p); Array.isArray(esc) ? x.scale.set(...esc) : x.scale.setScalar(esc); padre.add(x); return x; };
export const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
export const Y = 0.75, RX = 0.98, RZ = 0.62; // altura del tapete y medio ancho y largo de la mesa
export const COLOR = [0xffc22e, 0xff8a3a, 0x35c9bd, 0x9a7bff, 0x86d05a], ROJO = '#d93a45', NEGRO = '#2b2440'; // cada persona tiene su color: tú, Bruno, Nina, Greta y Rufo
export const NADIE = V(0, 0.8, -0.66); // de donde salen y adonde van las bolas de la casa, junto a Sombra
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
  const b = new Bloque(), o = new THREE.Object3D(); for (const [a, c] of [[-1.02, 0xff5a52], [-0.52, 0xffc22e], [0.52, 0x3f8cff], [1.02, 0x35c9bd], [-2.2, 0xa884ff], [2.2, 0xff8a3a], [PI, 0x9ad06a]]) { o.position.set(Math.sin(a) * 3.3, 1.98, -Math.cos(a) * 3.3); o.rotation.y = -a; o.updateMatrix(); const d = { dentro: o.matrix.clone() }; b.pon(caja, 0xb9803a, [0, 0, 0], { esc: [0.62, 0.74, 0.05], ...d }); b.pon(caja, 0xf6e8cf, [0, 0, 0.02], { esc: [0.52, 0.64, 0.03], ...d }); b.l.push(bolaGeo(c).scale(0.19, 0.19, 0.05).translate(0, 0, 0.05).applyMatrix4(o.matrix)); }
  b.pon(new THREE.CylinderGeometry(0.01, 0.01, 0.8, 6), 0x222222, [0, 2.65, -0.1]).pon(new THREE.CylinderGeometry(0.1, 0.42, 0.22, 32, 1, true), 0x2f8f7f, [0, 2.2, -0.1]).pon(new THREE.CylinderGeometry(0.415, 0.415, 0.012, 32, 1, true), 0xffc93d, [0, 2.09, -0.1]);
  pon(b.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: THREE.DoubleSide }));
  const luces = new Bloque().pon(new THREE.SphereGeometry(0.09, 16, 10), 0xfff0c8, [0, 2.14, -0.1]); for (let i = 0; i < 88; i++) { const a = i / 88 * 2 * PI; luces.pon(F, [0xffe2a0, 0xff9f8a, 0x9fe8ff, 0xd0b0ff][i % 4], [Math.sin(a) * 3.2, 2.62 - 0.16 * Math.abs(Math.sin(i * PI / 11)), -Math.cos(a) * 3.2], { esc: 0.03 }); } pon(luces.geo(), new THREE.MeshBasicMaterial({ vertexColors: true }));
}
// Pizarra en la pared, detrás de Sombra: qué se gana y los últimos números
const pizarra = rotulo(848, 640, 1.12); pizarra.malla.position.set(0, 1.98, -3.28); pizarra.malla.renderOrder = 0; todo.add(pizarra.malla);
export const subirPizarra = (si) => { pizarra.malla.position.set(0, si ? 2.56 : 1.98, si ? -3.05 : -3.28); }; // en las gafas, por encima de los avisos
export function pintarPizarra(ultimos) { pizarra.escribir('a' + ultimos.join(), (g, W, H) => { g.fillStyle = '#fff6e4'; g.beginPath(); g.roundRect(0, 0, W, H, 40); g.fill(); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#3a2136';
  g.font = `800 58px ${LETRA}`; g.fillText('Si aciertas…', 52, 70); g.font = `700 50px ${LETRA}`; [['tu número', '12 bolas por cada una'], ['tu color', '2 bolas por cada una']].forEach(([a, b], i) => { const y = 160 + i * 80; g.fillStyle = '#3a2136'; g.fillText(a, 52, y); g.fillStyle = '#c42f4b'; g.fillText(b, 318, y); });
  g.fillStyle = '#3a2136'; g.font = `800 58px ${LETRA}`; g.fillText('Han salido', 52, 350); const l = ultimos.slice(0, 6); if (!l.length) { g.font = `700 46px ${LETRA}`; g.fillStyle = '#8a5a70'; g.fillText('Todavía ninguno', 52, 470); } l.forEach((n, i) => { const x = 104 + i * 128, r = i ? 50 : 62; g.fillStyle = n % 2 ? ROJO : NEGRO; g.beginPath(); g.arc(x, 490, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `800 ${i ? 56 : 70}px ${LETRA}`; g.fillText(n, x, 494); }); }); }
document.fonts.load(`800 40px ${LETRA}`).finally(() => { pizarra.escribir('', () => {}); pintarPizarra([]); });

// ---------- Mesa ----------
// Tablero: doce casillas en dos filas y, debajo, rojo y negro
const LADO = 0.115, FONDO = 0.105, MX = 0.075, MZ = 0.135, ALTOC = 0.078;
export const RUEDA = V(0, Y + 0.085, -0.23);
{
  const b = new Bloque(), cil = (r, h) => new THREE.CylinderGeometry(r, r, h, 72); b.pon(cil(1, 0.05), 0x5e3420, [0, Y - 0.035, 0], { esc: [RX + 0.03, 1, RZ + 0.03] }).pon(new THREE.TorusGeometry(1, 0.035, 10, 96), 0x7a4326, [0, Y - 0.012, 0], { rot: [PI / 2, 0, 0], esc: [RX, RZ, 0.8] }).pon(new THREE.CylinderGeometry(0.16, 0.28, 0.7, 28), 0x4a2818, [0, 0.35, 0]).pon(new THREE.CylinderGeometry(0.17, 0.2, 0.034, 40), 0x4a2818, [RUEDA.x, Y + 0.01, RUEDA.z]); pon(b.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38 }));
  const S = 1024, aX = (x) => S + x / RX * S, aY = (z) => S + z / RZ * S, pintar = (g, W) => {
    const q = g.createRadialGradient(S, S, 60, S, S, S); q.addColorStop(0, '#2aa386'); q.addColorStop(0.65, '#1c8270'); q.addColorStop(1, '#0e5149'); g.fillStyle = q; g.fillRect(0, 0, W, W); for (let i = 0; i < 40000; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.03)'; g.fillRect(Math.random() * W, Math.random() * W, 3, 2); }
    g.strokeStyle = 'rgba(255,226,150,.5)'; g.lineWidth = 7; g.beginPath(); g.arc(S, S, 860, 0, 7); g.stroke();
    const s = g.createRadialGradient(aX(0), aY(RUEDA.z + 0.03), 60, aX(0), aY(RUEDA.z + 0.03), 460); s.addColorStop(0, 'rgba(0,20,20,.55)'); s.addColorStop(1, 'rgba(0,20,20,0)'); g.fillStyle = s; g.fillRect(0, 0, W, W);
  }, pano = lienzo(2 * S, 2 * S, pintar); document.fonts.load(`800 40px ${LETRA}`).then(() => { pintar(pano.image.getContext('2d'), 2 * S); pano.needsUpdate = true; }); const t = pon(new THREE.CircleGeometry(0.985, 72), new THREE.MeshStandardMaterial({ map: pano, roughness: 0.95 }), [0, Y - 0.006, 0], [RX, RZ, 1]); t.rotation.x = -PI / 2;
}

// ---------- Bandejas ----------
export const SITIO = [[0, 0.78], [-1.06, -0.24], [-0.58, -0.7], [0.58, -0.7], [1.06, -0.24]]; // tú y los cuatro rivales
export const CRUPIER = [0, -0.84];
const bandejas = SITIO.map(([x, z], i) => { const g = new THREE.Group(), ry = i ? Math.atan2(-x, -z) : 0.1, l = Math.abs(x) > 1 ? 0.7 : 0.76; g.position.set(i ? x * l : -0.49, Y, i ? z * l : 0.31); g.rotation.y = ry; g.updateMatrix(); todo.add(g);
  const an = i ? 0.23 : 0.275, fo = i ? 0.143 : 0.232, b = new Bloque().pon(caja, 0x6b3d22, [0, 0.004, 0], { esc: [an, 0.012, fo] }); for (const q of [-1, 1]) b.pon(caja, 0x8a5230, [0, 0.01, q * fo / 2], { esc: [an, 0.022, 0.006] }).pon(caja, 0x8a5230, [q * an / 2, 0.01, 0], { esc: [0.006, 0.022, fo] }); pon(b.geo(), lisa, [0, 0, 0], 1, g); return { g, ry, i }; });
export const verBandeja = (i, si) => { bandejas[i].g.visible = si; };
export const RB = 0.021;
const HUECOS = [90, 45, 45, 45, 45]; // cuántas bolas se ven en cada bandeja, como mucho
function hueco(i, k) { const b = bandejas[i], an = i ? 5 : 6, fo = i ? 3 : 5, capa = Math.floor(k / (an * fo)), q = k % (an * fo); return { p: V((q % an - (an - 1) / 2) * 0.0445, 0.031 + capa * 0.034, ((fo - 1) / 2 - Math.floor(q / an)) * 0.0445).applyMatrix4(b.g.matrix), ry: b.ry * 0.5 }; }

// ---------- Ruleta ----------
const plato = new THREE.Group(), rotor = new THREE.Group(); plato.position.copy(RUEDA); plato.rotation.x = 0.24; todo.add(plato); plato.add(rotor);
{
  const perfil = [[0, -0.03], [0.3, -0.03], [0.345, 0.005], [0.35, 0.035], [0.335, 0.043], [0.318, 0.036], [0.3, 0.014], [0.282, 0.002]].map(([x, y]) => new THREE.Vector2(x, y)); pon(new THREE.LatheGeometry(perfil, 72), new THREE.MeshStandardMaterial({ color: 0x7a4326, roughness: 0.32, side: THREE.DoubleSide }), [0, 0, 0], 1, plato);
  const pintar = (c) => { const C = 512; ORDEN.forEach((n, i) => { const a = PI / 2 + i * PI / 6; c.fillStyle = n % 2 ? ROJO : NEGRO; c.beginPath(); c.moveTo(C, C); c.arc(C, C, 510, a - PI / 12, a + PI / 12); c.fill(); }); c.strokeStyle = '#ffd98a'; c.lineWidth = 6; for (let i = 0; i < 12; i++) { const b = PI / 12 + i * PI / 6; c.beginPath(); c.moveTo(C, C); c.lineTo(C + Math.cos(b) * 512, C + Math.sin(b) * 512); c.stroke(); } for (const r of [507, 330]) { c.beginPath(); c.arc(C, C, r, 0, 7); c.stroke(); } ORDEN.forEach((n, i) => { c.save(); c.translate(C, C); c.rotate(i * PI / 6); c.fillStyle = '#fff'; c.font = `800 125px ${LETRA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 0, 420); c.restore(); }); };
  const t = lienzo(1024, 1024, pintar); document.fonts.load(`800 40px ${LETRA}`).then(() => { pintar(t.image.getContext('2d')); t.needsUpdate = true; }); pon(new THREE.CircleGeometry(0.284, 72), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), [0, 0.003, 0], 1, rotor).rotation.x = -PI / 2;
  const b = new Bloque().pon(new THREE.CylinderGeometry(0.02, 0.105, 0.045, 36), 0x8a5230, [0, 0.026, 0]).pon(new THREE.CylinderGeometry(0.012, 0.016, 0.05, 16), 0xffc24a, [0, 0.07, 0]).pon(new THREE.SphereGeometry(0.02, 16, 12), 0xffc24a, [0, 0.105, 0]); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.4; b.pon(new THREE.CylinderGeometry(0.006, 0.006, 0.075, 8).rotateX(PI / 2).rotateY(a), 0xffc24a, [Math.sin(a) * 0.045, 0.075, Math.cos(a) * 0.045]).pon(F, 0xffc24a, [Math.sin(a) * 0.085, 0.075, Math.cos(a) * 0.085], { esc: 0.011 }); } pon(b.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32 }), [0, 0, 0], 1, rotor);
}
// La bola blanca con patitas
const corre = new THREE.Group(), cuerpoC = pon(bolaGeo(0xf7f7f2), brilla, [0, 0.058, 0], 0.036, corre), piesC = [-1, 1].map((q) => pon(F, new THREE.MeshStandardMaterial({ color: 0xff6f5e, roughness: 0.4 }), [q * 0.016, 0.009, 0.012], [0.011, 0.008, 0.017], corre)); plato.add(corre);
const giro = { t: 0, dur: 0, de: 0, a: 0, i: 0, bota: 0 }, CAE = 0.74; let pisada = 0, alTocar = () => {}; export const oirRueda = (f) => { alTocar = f; };
const angulo = (u) => giro.de + (giro.a - giro.de) * (1 - (1 - corta(u, 0, 1)) ** 2.4);
// Hace girar la ruleta para que pare con ese número delante de ti. El número ya está sorteado
export function girar(n, dur = 7.2) { const i = ORDEN.indexOf(n), de = rotor.rotation.y % (2 * PI); let a = i * PI / 6; while (a < de + 7 * PI) a += 2 * PI; Object.assign(giro, { t: 0, dur, de, a, i, bota: 0 }); }
export const bolaBlanca = () => todo.worldToLocal(corre.getWorldPosition(V())), girando = () => giro.dur > 0 && giro.t < giro.dur, quietaRueda = () => { giro.dur = 0; };
// Número que hay debajo de la bola blanca, para comprobar que coincide con el sorteado
export const bajoBola = () => { const a = Math.atan2(corre.position.x, corre.position.z) - rotor.rotation.y; return ORDEN[((Math.round(-a / (PI / 6)) % 12) + 12) % 12]; };
export function pasoRueda(dt, t) {
  let ang = 0.95, r = 0.318, y = 0.034, corriendo = false;
  if (giro.dur) {
    giro.t = Math.min(giro.dur, giro.t + dt); const u = giro.t / giro.dur, mio = (x) => angulo(x) - giro.i * PI / 6; rotor.rotation.y = angulo(u);
    if (u < CAE) { const f = u / CAE, k = corta((f - 0.7) / 0.3, 0, 1); corriendo = true; ang = mio(CAE) + 12 * PI * (1 - f) ** 1.55; r = 0.318 - 0.173 * k * k; y = 0.034 * (1 - k) + Math.abs(Math.sin(k * PI * 3)) * 0.035 * (1 - k * 0.6); const b = Math.floor(k * 3); if (b > giro.bota) { giro.bota = b; alTocar('bota'); } const p = Math.floor(ang / 0.42); if (p !== pisada && !k) { pisada = p; alTocar('paso', 1 - f); } }
    else { ang = mio(u); r = 0.145; y = 0; if (giro.bota < 9) { giro.bota = 9; alTocar('cae'); } }
  }
  corre.position.set(Math.sin(ang) * r, 0.004 + y, Math.cos(ang) * r); let ry = 0; if (corriendo) { ry = ang - PI / 2; ry = Math.atan2(Math.sin(ry), Math.cos(ry)) * 0.7; } corre.rotation.y += Math.atan2(Math.sin(ry - corre.rotation.y), Math.cos(ry - corre.rotation.y)) * suave(14, dt);
  const f = t * 24; cuerpoC.rotation.set(-0.35, 0, corriendo ? Math.sin(f) * 0.12 : 0); cuerpoC.position.y = 0.058 + (corriendo ? Math.abs(Math.sin(f)) * 0.006 : Math.abs(Math.sin(t * 2.2)) * 0.002); piesC.forEach((p, k) => { const a = corriendo ? Math.sin(f + k * PI) : 0; p.position.set((k ? 1 : -1) * 0.016, 0.009 + Math.max(0, a) * 0.014, 0.012 + a * 0.02); });
}

// ---------- Tablero ----------
const caja2 = (c) => (typeof c === 'number' ? [MX + ((c - 1) % 6 - 3) * LADO, MZ + (c > 6 ? FONDO : 0), LADO, FONDO] : [MX + (c === 'rojo' ? -3 : 0) * LADO, MZ + 2 * FONDO, 3 * LADO, ALTOC]);
export const centro = (c) => { const [x, z, a, b] = caja2(c); return V(x + a / 2, Y, z + b / 2); };
export const casillaEn = (x, z) => CASILLAS.find((c) => { const [a, b, w, h] = caja2(c); return x >= a && x < a + w && z >= b && z < b + h; }) ?? null;
{ const px = 2000, W = LADO * 6 + 0.012, H = FONDO * 2 + ALTOC + 0.012, pintar = (g) => { g.clearRect(0, 0, W * px, H * px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = '#ffeec4'; g.lineWidth = 7; for (const c of CASILLAS) { const [x, z, w, h] = caja2(c), X = (x - MX + 3 * LADO + 0.006) * px, Z = (z - MZ + 0.006) * px, num = typeof c === 'number'; g.fillStyle = (num ? c % 2 : c === 'rojo') ? ROJO : NEGRO; g.fillRect(X, Z, w * px, h * px); g.strokeRect(X, Z, w * px, h * px); g.fillStyle = '#fff'; g.font = `800 ${num ? 112 : 88}px ${LETRA}`; g.fillText(num ? c : c === 'rojo' ? 'Rojo' : 'Negro', X + w * px * (num ? 0.42 : 0.5), Z + h * px * (num ? 0.56 : 0.53)); } }, t = lienzo(W * px, H * px, pintar); document.fonts.load(`800 40px ${LETRA}`).then(() => { pintar(t.image.getContext('2d')); t.needsUpdate = true; }); const m = pon(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9 }), [MX, Y - 0.002, MZ - 0.006 + H / 2]); m.rotation.x = -PI / 2; }
// Marca la casilla que señalas y las que han salido
const marcas = Object.fromEntries(['sobre', 'sale', 'color'].map((k) => { const m = pon(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: k === 'sobre' ? 0xffffff : 0xffc93d, transparent: true, depthWrite: false }), [0, Y + 0.0005, 0]); m.renderOrder = 1; m.visible = false; return [k, m]; }));
export function marcar(k, c, fuerza = 0.35) { const m = marcas[k]; m.visible = c !== null; if (c === null) return; const [x, z, w, h] = caja2(c); m.position.x = x + w / 2; m.position.z = z + h / 2; m.scale.set(w - 0.004, 1, h - 0.004); m.material.opacity = fuerza; }
// Cada persona tiene su rincón en la casilla; las bolas se apilan
const RINCON = [[0.034, 0.027], [0.004, -0.022], [-0.036, -0.02], [-0.036, 0.027], [0.036, -0.016]], RINCOL = [[-0.143, 0], [-0.1, 0], [0.065, 0], [0.105, 0], [0.145, 0]];
const enCasilla = (c, i, k) => { const [x, z] = (typeof c === 'number' ? RINCON : RINCOL)[i], p = centro(c); return V(p.x + x, Y + 0.02 + k * 0.034, p.z + z); };

// ---------- El baile de las bolas ----------
// Cada bola: { de (dueño), p (dónde está), sitio: 'bandeja' | 'casilla' | 'mano' | 'casa', c (casilla) } y, si vuela, desde, hasta, t y dur
export const bolas = []; const obj = new THREE.Object3D(), TOPE = 150;
const mallas = COLOR.map((c) => { const m = new THREE.InstancedMesh(bolaGeo(c), brilla, TOPE); m.count = 0; m.frustumCulled = false; todo.add(m); return m; });
const sombras = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: lienzo(64, 64, (g) => { const s = g.createRadialGradient(32, 32, 4, 32, 32, 32); s.addColorStop(0, 'rgba(0,15,15,.6)'); s.addColorStop(1, 'rgba(0,15,15,0)'); g.fillStyle = s; g.fillRect(0, 0, 64, 64); }) }), 120); sombras.frustumCulled = false; sombras.count = 0; sombras.renderOrder = 2; todo.add(sombras);
let alCaer = () => {}; export const oir = (f) => { alCaer = f; };
function volar(b, hasta, { dur = 0.5, arco = 0.18, espera = 0, ry = 0, suena = false, fin = null } = {}) { b.desde = b.p.clone(); b.hasta = hasta; b.t = -espera; b.dur = dur; b.arco = arco; b.ry = ry; b.suena = suena; b.fin = fin; }
const crear = (de, p, sitio, e = 0) => { const b = { de, p: p.clone(), sitio, c: null, ry: 0, e, giro: 0 }; bolas.push(b); return b; };
export const enBandeja = (i) => bolas.filter((b) => b.sitio === 'bandeja' && b.de === i && !b.va), puestas = (i, c) => bolas.filter((b) => b.sitio === 'casilla' && !b.va && (i === undefined || b.de === i) && (c === undefined || b.c === c));
// Coloca en fila las bolas de la bandeja; crea o quita las que hagan falta para que haya n
export function ordenar(i, n) { const l = enBandeja(i), q = Math.min(n, HUECOS[i]); while (l.length > q) l.pop().va = true; for (let k = 0; k < q; k++) { const h = hueco(i, k), b = l[k]; if (!b) crear(i, h.p, 'bandeja').ry = h.ry; else if ((b.hasta || b.p).distanceToSquared(h.p) > 1e-6) volar(b, h.p, { dur: 0.3, arco: 0.03, ry: h.ry }); } }
export function poner(b, c, opciones = {}) { const k = puestas(b.de, c).filter((x) => x !== b).length; b.sitio = 'casilla'; b.c = c; b.oculta = false; volar(b, enCasilla(c, b.de, k), { dur: 0.4, arco: 0.12, suena: true, ry: 0.1 - b.p.x * 0.2, ...opciones }); }
export const sacar = (i) => { const l = enBandeja(i); return l[l.length - 1] || crear(i, hueco(i, 0).p, 'bandeja', 1); };
export function apretar(i, c) { puestas(i, c).forEach((b, k) => { const p = enCasilla(c, i, k); if ((b.hasta || b.p).distanceToSquared(p) > 1e-6) volar(b, p, { dur: 0.15, arco: 0 }); }); }
export function aBandeja(b) { const c = b.c, i = b.de; b.sitio = 'bandeja'; b.c = null; bolas.splice(bolas.indexOf(b), 1); bolas.push(b); const h = hueco(i, Math.min(enBandeja(i).length, HUECOS[i]) - 1); volar(b, h.p, { dur: 0.4, arco: 0.1, ry: h.ry, suena: true }); if (c !== null) apretar(i, c); }
// La casa se queda con las que han perdido y paga a quien acierta
export function recoger(l) { l.forEach((b, k) => { b.sitio = 'casa'; volar(b, NADIE.clone(), { dur: 0.6, arco: 0.22, espera: k * 0.035, fin: () => { b.va = true; } }); }); }
export function cobrar(i, q) { const base = enBandeja(i).length; for (let k = 0; k < Math.min(q, 40); k++) { const h = hueco(i, Math.min(base + k, HUECOS[i] - 1)), b = crear(i, NADIE, 'bandeja', 1); volar(b, h.p, { dur: 0.75, arco: 0.38, espera: k * 0.055, ry: h.ry, suena: true }); b.oculta = true; } }
export function limpiarBolas() { bolas.length = 0; }
export function pasoBolas(dt, t) {
  const n = [0, 0, 0, 0, 0]; let s = 0;
  for (let i = bolas.length - 1; i >= 0; i--) {
    const b = bolas[i]; b.e = b.va ? b.e - dt * 6 : Math.min(1, b.e + dt * 5); if (b.va && b.e <= 0) { bolas.splice(i, 1); continue; }
    if (b.hasta) { b.t += dt; if (b.t > 0) b.oculta = false; const f = corta(b.t / b.dur, 0, 1), k = f * f * (3 - 2 * f); b.p.lerpVectors(b.desde, b.hasta, k); b.p.y += b.arco * 4 * f * (1 - f); b.giro = b.arco > 0.05 && f > 0 && f < 1 ? k * PI * 2 : 0; if (f >= 1) { b.hasta = null; b.giro = 0; const fin = b.fin; b.fin = null; fin?.(); if (b.suena) alCaer(b); } }
    if (b.oculta || n[b.de] >= TOPE) continue; obj.position.copy(b.p); if (b.alegre) obj.position.y += Math.abs(Math.sin(t * 7 + b.p.x * 40)) * 0.014; obj.rotation.set(-0.42 - b.giro, b.ry, 0, 'YXZ'); obj.scale.setScalar(RB * Math.max(0.01, b.e) * (b.cerca ? 1.22 : 1)); obj.updateMatrix(); mallas[b.de].setMatrixAt(n[b.de]++, obj.matrix);
    const alto = b.p.y - Y; if ((b.hasta || b.sitio === 'mano' || b.sitio === 'casilla') && s < 120 && alto > 0 && alto < 0.5 && (b.p.x / RX) ** 2 + (b.p.z / RZ) ** 2 < 0.95 && Math.hypot(b.p.x - RUEDA.x, b.p.z - RUEDA.z) > 0.34) { obj.position.set(b.p.x, Y + 0.001, b.p.z); obj.rotation.set(0, 0, 0); obj.scale.setScalar(0.05 + alto * 0.12); obj.updateMatrix(); sombras.setMatrixAt(s++, obj.matrix); }
  }
  mallas.forEach((m, i) => { m.count = n[i]; m.instanceMatrix.needsUpdate = true; }); sombras.count = s; sombras.instanceMatrix.needsUpdate = true;
}
