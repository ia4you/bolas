// Misión 1: la batalla. Pilotas tu nave con dos palancas, disparas pintura a donde miras y le plantas cara a la Gran Bola.
import * as B from './base.js';
import { son } from './sonido.js';

const { THREE, Bloque, V, corta, azar, de, suave, std, pon, todo, cielo, yo, vibra, reloj, tiros, CORAL, TURQUESA, AMARILLO, LILA, ROJO, VIVOS } = B;
const v1 = V(), v2 = V(), v3 = V(), v4 = V(), q1 = new THREE.Quaternion(), CO = [new THREE.Color(CORAL), new THREE.Color(TURQUESA)];
export const grupo = new THREE.Group(); todo.add(grupo); grupo.visible = false;

// ---------- Tu cabina: no se mueve nunca, para que no maree ----------
const cabina = new THREE.Group(), OJOS = V(0, 1.36, 0.42), CANYON = [V(-0.75, 0.88, -2.25), V(0.75, 0.88, -2.25)]; grupo.add(cabina);
{ const b = new Bloque(), tubo = (p, R, c) => b.pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => V(...q))), 36, R, 10), c); tubo([[-1.05, 0.95, -0.25], [-0.98, 1.6, -0.5], [-0.58, 2.1, -0.55], [0, 2.24, -0.56], [0.58, 2.1, -0.55], [0.98, 1.6, -0.5], [1.05, 0.95, -0.25]], 0.026, 0xe8ebf4);
  for (const s of [-1, 1]) { tubo([[s * 0.98, 1.6, -0.5], [s * 0.92, 1.25, -0.95], [s * 0.62, 0.98, -1.35]], 0.016, 0xe8ebf4); b.pon(new THREE.BoxGeometry(0.3, 0.5, 1.6), 0x3c4a86, [s * 1.12, 0.78, 0.1]).pon(new THREE.CapsuleGeometry(0.05, 1.5, 4, 10), AMARILLO, [s * 1.0, 1.02, 0.1], { rot: [Math.PI / 2, 0, 0] }); }
  const E = new THREE.SphereGeometry(1, 32, 20), C = (r1, r2, h, n = 16) => new THREE.CylinderGeometry(r1, r2, h, n); b.pon(E, 0xf2f4fa, [0, 0.6, -1.6], { esc: [0.6, 0.34, 0.95] }).pon(E, CORAL, [0, 0.68, -2.45], { esc: [0.2, 0.17, 0.5] });
  for (const s of [-1, 1]) b.pon(C(0.05, 0.07, 1.2), 0x4a5070, [s * 0.75, 0.88, -1.6], { rot: [Math.PI / 2, 0, 0] }).pon(C(0.075, 0.075, 0.12), s < 0 ? CORAL : TURQUESA, [s * 0.75, 0.88, -2.15], { rot: [Math.PI / 2, 0, 0] });
  const f = new THREE.Shape(); f.moveTo(0, 0.3); f.lineTo(0, 0.86); f.quadraticCurveTo(0.02, 0.96, 0.14, 0.99); f.lineTo(0.42, 0.95); f.lineTo(0.42, 0.3); b.pon(new THREE.ExtrudeGeometry(f, { depth: 1.95, bevelSize: 0.03, bevelThickness: 0.03, curveSegments: 8 }).translate(0, 0, -0.975).rotateY(Math.PI / 2), 0x4a5aa0, [0, 0, -0.28]);
  for (const s of [-1, 1]) { b.pon(C(0.07, 0.1, 0.3, 20), 0x2c3566, [s * 0.31, 0.6, -0.06]).pon(new THREE.TorusGeometry(0.07, 0.012, 8, 24), s < 0 ? CORAL : TURQUESA, [s * 0.31, 0.75, -0.06], { rot: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 6; i++) b.pon(E, [CORAL, AMARILLO, TURQUESA, 0x5fd08a][i % 4], [s * (0.42 + i * 0.075), 0.93, -0.245], { esc: 0.014 }); }
  pon(b.geo(), std({ roughness: 0.4, side: THREE.DoubleSide }), [0, 0, 0], cabina); }
const palancaG = (c) => new Bloque().pon(new THREE.CylinderGeometry(0.016, 0.021, 0.3, 14), 0x20263f, [0, 0.15, 0]).pon(new THREE.SphereGeometry(0.03, 18, 14), c, [0, 0.31, 0]).geo();
const palancas = [CORAL, TURQUESA].map((c, i) => { const g = pon(palancaG(c), std({ roughness: 0.3 }), [(i ? 1 : -1) * 0.31, 0.74, -0.06], cabina), m = B.rotulo(560, 150, 0.2); m.malla.position.set((i ? 1 : -1) * 0.31, 1.13, -0.08); m.escribir('x', (q, w, h) => B.bocadillo(q, w, h, 'Agarra aquí', { tam: 72, fondo: '#ffc93d' })); cabina.add(m.malla); return { g, i, cartel: m.malla, cogida: false, cero: V(), x: 0, y: 0 }; });
const pantalla = B.rotulo(720, 416, 0.42); pantalla.malla.position.set(0, 1.0, -0.2); pantalla.malla.rotation.x = -0.24; pantalla.malla.renderOrder = 1; cabina.add(pantalla.malla);

// ---------- Naves ----------
const naveG = (malo, i) => { const c = malo ? [malo === 2 ? 0xc04a5e : 0x6a4fc0, 0x4a5070, ROJO] : [AMARILLO, 0xf2f4fa, TURQUESA], b = new Bloque(), cu = malo ? B.cuerpoMalo(i, [0x8a5fe0, 0x5f6fd8, 0xb04fb8][i % 3]) : B.cuerpoBueno(i); b.pon(cu, 0, [0, 0.35, 0], { esc: 0.82 }); b.l[0].setAttribute('color', cu.attributes.color);
  b.pon(new THREE.SphereGeometry(1, 28, 14), c[1], [0, -0.42, 0], { esc: [1.75, 0.36, 1.75] }).pon(new THREE.TorusGeometry(1.62, 0.17, 8, 40), c[0], [0, -0.36, 0], { rot: [Math.PI / 2, 0, 0] }).pon(new THREE.TorusGeometry(0.98, 0.1, 8, 32), 0xc9cfdd, [0, -0.13, 0], { rot: [Math.PI / 2, 0, 0] });
  for (const s of [-1, 1]) { const f = new THREE.Shape(); f.moveTo(0, 0); f.quadraticCurveTo(0.9, 0.25, 1.35, 1.35); f.lineTo(0.75, 1.1); f.quadraticCurveTo(0.35, 0.55, 0, 0.45); b.pon(new THREE.ExtrudeGeometry(f, { depth: 0.12, bevelEnabled: false, curveSegments: 6 }), c[0], [s * 1.35, -0.35, -0.6], { rot: [0, s < 0 ? Math.PI : 0, 0] }).pon(new THREE.CylinderGeometry(0.12, 0.16, 1.1, 10), 0x2a2e40, [s * 1.35, -0.42, 1.25], { rot: [Math.PI / 2, 0, 0] }); }
  for (let q = 0; q < 10; q++) { const a = q / 10 * 6.283; b.pon(new THREE.SphereGeometry(0.08, 6, 5), c[2], [Math.cos(a) * 1.32, -0.2, Math.sin(a) * 1.32]); } return b.geo(); };
const MOLDES = { c: [0, 1, 2].map((i) => naveG(1, i)), g: [naveG(2, 2)] }, piedraG = (() => { const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { v1.fromBufferAttribute(p, i); const k = 0.85 + 0.13 * Math.sin(v1.x * 5 + 1) * Math.cos(v1.y * 4) + 0.1 * Math.sin(v1.z * 6 + v1.x * 2); p.setXYZ(i, v1.x * k, v1.y * k, v1.z * k); } g.computeVertexNormals(); return new Bloque().pon(g, 0x9aa0b8).geo(); })(), piedraM = std({ roughness: 0.9 }), aroG = new THREE.TorusGeometry(1.75, 0.13, 10, 44), aroM = VIVOS.slice(0, 4).map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.45, roughness: 0.3 }));
const amigas = [0, 2].map((i) => { const m = pon(naveG(0, i), std(), [0, 0, 0], grupo); m.casa = i ? V(9.5, 1.4, -19) : V(-8.8, 3.4, -16); m.t = 2 + i; return m; });
let cosas = []; const nave = V(), rumbo = V(), paso0 = V(); // nave: por dónde vas, dentro de una ventana de 5 × 3 metros
const quitar = (c) => { grupo.remove(c.g); };
function crear(k, w, x = {}) { const g = k === 'p' ? new THREE.Mesh(piedraG, piedraM) : k === 'a' ? new THREE.Mesh(aroG, de(aroM)) : new THREE.Mesh(de(MOLDES[k]), B.lisa); grupo.add(g); const c = { k, g, w, t: 0, vida: { c: 3, g: 14, p: 3, a: 1 }[k], r: { c: 1.7, g: 2.7, p: 1.3, a: 1.7 }[k], esc: { c: 1.05, g: 1.5, p: 1, a: 1 }[k], fase: azar() * 6, vel: V(), dano: 0, carga: 0, ...x }; if (k === 'p') { c.esc = c.r = 0.8 + azar() * 0.7; c.gira = V(azar() - 0.5, azar() - 0.5, azar() - 0.5); } g.scale.setScalar(c.esc); cosas.push(c); return c; }

// ---------- La Gran Bola y el río de colores que se lleva ----------
const gran = pon(B.granBola(), std({ roughness: 0.6 }), [0, 0, 0], grupo); gran.visible = false; const nodoG = new Bloque().pon(new THREE.SphereGeometry(1, 20, 14), AMARILLO).pon(new THREE.TorusGeometry(1.15, 0.16, 8, 28), ROJO, [0, 0, 0]).geo(), nodos = [0, 1, 2].map(() => { const m = new THREE.Mesh(nodoG, std({ emissive: 0x442200 })); grupo.add(m); m.visible = false; return m; }), garganta = pon(new THREE.CircleGeometry(1, 36), new THREE.MeshBasicMaterial({ color: 0xff7a4a, transparent: true, opacity: 0.9 }), [0, 0, 0], grupo), brilla = B.brillo(0xff7a4a, 10, 0.6, grupo); garganta.visible = brilla.visible = false;
const jefe = { activo: false, w: V() };
const rio = new THREE.Group(); cielo.add(rio); rio.visible = false; VIVOS.forEach((c, i) => { const cu = new THREE.CatmullRomCurve3([V(-46, 20 + i * 5, -128), V(-22, 37 + i * 3.4, -120), V(6, 37 - i * 1.6, -118), V(26, 24 + i * 0.8, -122), V(40, 22 + i * 0.5, -126)]); pon(new THREE.TubeGeometry(cu, 60, 0.95, 6), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.8 }), [0, 0, 0], rio); }); const lejana = new THREE.Mesh(gran.geometry, gran.material); lejana.position.set(50, 30, -132); lejana.scale.setScalar(20); lejana.rotation.set(0.12, -0.42, 0.06); rio.add(lejana);

// ---------- Polvo que pasa: da sensación de avanzar sin mover la cabina ----------
const NP = 90, polvo = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.02, 1.6), new THREE.MeshBasicMaterial({ color: 0xaebcf0, transparent: true, opacity: 0.5 }), NP), motas = Array.from({ length: NP }, () => V((azar() - 0.5) * 60, (azar() - 0.5) * 36, -azar() * 110)), M4 = new THREE.Matrix4(); polvo.frustumCulled = false; grupo.add(polvo);

// ---------- Mira ----------
const mira = pon(new Bloque().pon(new THREE.RingGeometry(0.86, 1, 40), 0xffffff).pon(new THREE.CircleGeometry(0.1, 16), 0xffffff).geo(), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthTest: false, depthWrite: false, side: THREE.DoubleSide }), [0, 0, 0], grupo); mira.renderOrder = 15;

// ---------- Reglas ----------
export const REGLAS = {
  suave: { escudo: 9, vel: 13, cadencia: 2.2, mult: 1, piedras: 10, nodo: 20, boca: 70, juntas: 4 },
  media: { escudo: 8, vel: 18, cadencia: 1.6, mult: 1.5, piedras: 13, nodo: 28, boca: 110, juntas: 6 },
  fuerte: { escudo: 7, vel: 24, cadencia: 1.0, mult: 2, piedras: 17, nodo: 36, boca: 150, juntas: 8 }
};
// Lo que va saliendo. c: caza, g: grande, p: piedra, a: aro
const ETAPAS = [{ n: 'Primeras naves', di: 'Mira a una nave y aprieta los gatillos', l: 'cccac' }, { n: 'Aros de color', di: 'Inclina las palancas y pasa por los aros', l: 'aaapaapacaca' }, { n: 'La patrulla', di: '¡Muévete para esquivar sus disparos!', l: 'cccaccccaccpcc' }, { n: 'Lluvia de piedras', di: 'Esquiva las piedras o rómpelas', l: 'ppapcppapcppacppapc' }, { n: 'La nave grande', di: '¡A la roja! Aguanta mucho', l: 'gccacgccpaccg' }];
export const j = { estado: 'fuera' }; let R = REGLAS.suave, cola = [];
export function empezar(nivel) {
  R = REGLAS[nivel]; vaciar(); Object.assign(j, { nivel, estado: 'juega', etapa: -1, espera: 3.2, vidas: R.escudo, puntos: 0, racha: 0, mejor: 0, caidas: 0, aros: 0, tocado: 0, cadencia: 2, salen: 0, visto: {}, invulnerable: 0, hecho: 0, dispara: [0, 0], calor: 0, t: 0, fin: 0, manejado: 0, pinta: 0 }); nave.set(0, 0, 0); rumbo.set(0, 0, 0); palancas.forEach((p) => { p.cogida = false; p.x = p.y = 0; p.sabe = false; });
  grupo.visible = B.pompon.visible = rio.visible = true; cabina.position.copy(yo.cabeza).sub(OJOS); B.planeta.g.position.set(-78, 6, -150); B.planeta.g.scale.setScalar(52); B.planeta.color = 0.35; B.aviso.malla.position.set(0, yo.cabeza.y + 0.75, -5); B.decir('Pon las manos en las dos palancas', 5, 4);
}
export function vaciar() { cosas.forEach(quitar); cosas = []; cola = []; jefe.activo = false; gran.visible = garganta.visible = brilla.visible = false; nodos.forEach((n) => { n.visible = false; }); B.limpiar(); }
export function salir() { vaciar(); j.estado = 'fuera'; grupo.visible = rio.visible = false; B.aviso.malla.position.set(0, 2.55, -5); }
export const pausa = (si) => { B.pompon.visible = !si; mira.visible = !si; };
function siguiente() {
  j.etapa++; if (j.etapa) son.premio(); if (j.etapa >= ETAPAS.length) { entraGran(); return; } const e = ETAPAS[j.etapa]; cola = [...e.l]; for (let i = Math.round(e.l.length * (R.mult - 1)); i > 0; i--) cola.push(de(e.l.replace(/a/g, '') || 'c')); j.salen = 1; j.hecho = j.etapa / 6; B.avisar(e.n, 2.6); B.decir(e.di, 5, 3); son.aviso();
}
function sacar(k) {
  if (k === 'p') return crear('p', V(nave.x + (azar() - 0.5) * 5, nave.y + (azar() - 0.5) * 3, -85), { vel: V(0, 0, R.piedras * (0.9 + azar() * 0.4)) }); if (k === 'a') return crear('a', V((azar() - 0.5) * 8, (azar() - 0.5) * 4.6, -80), { vel: V(0, 0, 13) });
  const lado = azar() < 0.5 ? -1 : 1; return crear(k, V(lado * (16 + azar() * 10), 6 + azar() * 8, -80), { sitio: V((azar() - 0.5) * 15, azar() * 6 - 1, -14 - azar() * 9), se: 13 + azar() * 5 });
}
const sumar = (n, p) => { j.racha++; j.mejor = Math.max(j.mejor, j.racha); const g = Math.round(n * (1 + Math.min(1, j.racha / 20))); j.puntos += g; if (p) B.flotar(`+${g}`, v4.copy(p).setLength(Math.min(p.length(), 9)), '#ffe27a', 2); };
function dano(color = LILA) { if (j.invulnerable > 0 || j.estado !== 'juega') return; j.invulnerable = 1.1; j.vidas--; j.racha = 0; j.tocado++; B.dolor(color); son.dolor(); yo.manos.forEach((m) => vibra(m, 0.8, 200)); if (j.vidas <= 0) { j.estado = 'pierde'; j.fin = 0; tiros.length = 0; son.pierde(); B.decir('¡Nos han pintado enteros! ¡Otra vez!', 9, 9); } else if (j.vidas === 2) B.decir('¡Queda poco escudo! Busca un aro', 3, 4); else B.decir(de(['¡Ay! ¡Muévete!', '¡Nos han dado!']), 1.6, 1); }
function reventar(c) { c.fuera = true; B.salpicar(c.g.position, c.k === 'p' ? [0x9aa0b8, 0xffffff, AMARILLO] : VIVOS, c.k === 'g' ? 60 : 34, { fuerza: 4.2, tam: 11, peso: 0, dura: 0.9 }); son.revienta(); sumar({ c: 100, g: 400, p: 40 }[c.k], c.g.position); if (c.k !== 'p') { j.caidas++; if (c.k === 'g') B.decir('¡Toma pintura!', 2, 2); } }

// ---------- Apuntar y disparar ----------
let objetivo = null;
function apuntar(dt) {
  const d = yo.plano ? v1.copy(yo.puntero) : v1.set(0, 0, -1).applyQuaternion(yo.giro); objetivo = null; let mejor = yo.plano ? 0.988 : 0.984; const mirar = (o, p) => { const n = v2.copy(p).sub(yo.cabeza).normalize().dot(d); if (n > mejor) { mejor = n; objetivo = { o, p }; } };
  for (const c of cosas) if (c.k !== 'a' && !c.fuera && c.g.position.z < -3) mirar(c, c.g.position); if (jefe.activo && jefe.estado !== 'fuera') { mejor = Math.min(mejor, 0.984); nodos.forEach((n) => { if (n.visible && n.vida > 0) mirar(n, n.position); }); if (jefe.boca) mirar(jefe, garganta.position); }
  const lejos = objetivo ? v3.copy(objetivo.p).sub(yo.cabeza).length() : 22, tam = lejos * (objetivo ? 0.055 : 0.035); if (objetivo) v3.normalize(); else v3.copy(d); v3.multiplyScalar(lejos).add(yo.cabeza); mira.position.lerp(v3, objetivo ? suave(26, dt) : suave(40, dt)); mira.scale.setScalar(tam * (1 + (j.dispara[0] > 0 ? 0.12 : 0))); mira.lookAt(todo.localToWorld(v2.copy(yo.cabeza))); mira.material.color.set(objetivo ? AMARILLO : 0xffffff);
}
function fuego(i) { v3.copy(CANYON[i]).add(cabina.position); v2.copy(objetivo ? objetivo.p : mira.position).sub(v3); if (!objetivo) v2.normalize().multiplyScalar(60); const v = v2.normalize().multiplyScalar(62); const t = B.disparar(v3, v, CO[i], { mio: true, a: objetivo?.o, donde: objetivo?.p, g: 0.055, largo: 1.6 }); t.i = i; son.dispara(0.7); vibra(yo.manos[i], 0.25, 25); }
function tirosPaso(dt) {
  B.moverTiros(dt); for (const t of tiros) { t.p.sub(paso0); t.antes.sub(paso0); }
  for (const t of [...tiros]) {
    if (t.mio) {
      if (t.donde && !(t.a?.fuera) && t.p.z > t.donde.z) t.v.lerp(v1.copy(t.donde).sub(t.p).normalize().multiplyScalar(62), suave(10, dt)); if (t.t > 2.2) { B.quitarTiro(t); continue; } let da = false;
      for (const c of cosas) { if (c.fuera || c.k === 'a') continue; if (c.g.position.distanceToSquared(t.p) > (c.r + 3) ** 2) continue; if (t.p.distanceTo(c.g.position) < c.r + 0.35 || B.entreSegmentos(t.antes, t.p, c.g.position, v1.copy(c.g.position).setY(c.g.position.y + 0.01)) < c.r + 0.2) { da = true; c.vida--; c.dano = 1; B.salpicar(t.p, t.color, 6, { fuerza: 2, tam: 6, peso: 0, dura: 0.5 }); if (c.vida <= 0) reventar(c); else son.para(); break; } }
      if (!da && jefe.activo) { for (const n of nodos) if (n.visible && n.vida > 0 && t.p.distanceTo(n.position) < 2.4) { da = true; n.vida--; n.dano = 1; B.salpicar(t.p, t.color, 6, { fuerza: 3, tam: 14, peso: 0, dura: 0.5 }); son.para(); if (n.vida <= 0) { n.visible = false; B.salpicar(n.position, VIVOS, 50, { fuerza: 7, tam: 20, peso: 0, dura: 1 }); son.revienta(); sumar(300, n.position); j.hecho += 0.04; if (nodos.every((q) => !q.visible)) { jefe.boca = true; jefe.t = 0; B.avisar('¡A la boca!', 2.6, '#ff9d8e'); B.decir('¡Ya abre la boca! ¡Dispara dentro!', 4, 5); son.premio(); } } break; }
        if (!da && t.p.z < jefe.z + 9 && t.p.distanceTo(garganta.position) < (jefe.boca ? 4.4 : 2)) { da = true; if (jefe.boca) { jefe.vida--; jefe.dano = 1; B.salpicar(t.p, t.color, 8, { fuerza: 4, tam: 18, peso: 0, dura: 0.5 }); son.para(); if (jefe.vida <= 0) ganar(); } } if (!da && t.p.z < jefe.z) da = true; }
      if (da) B.quitarTiro(t);
    } else { if (t.p.z > 1.5 || t.t > 9) { B.quitarTiro(t); continue; } v1.copy(cabina.position).add(v2.set(0, 1.25, 0.1)); v2.copy(v1).setZ(v1.z - 1.6); if (B.entreSegmentos(v1, v2, t.antes, t.p) < (t.g > 0.2 ? 0.95 : 0.72)) { B.quitarTiro(t); dano(t.color); } }
  }
}
function contra(p, extra = {}) { v1.copy(cabina.position).add(v2.set((azar() - 0.5) * 1.2, 1.25 + (azar() - 0.5) * 0.8, -0.8)).sub(p).normalize().multiplyScalar(R.vel * (extra.rapido || 1)); return B.disparar(p, v1, extra.color || LILA, { g: extra.g || 0.13, largo: 0.8 }); }

// ---------- Lo que viene ----------
function moverCosa(c, dt) {
  c.t += dt; c.dano = Math.max(0, c.dano - dt * 5); const p = c.g.position; if (c.fuera) { quitar(c); return false; }
  if (c.k === 'p' || c.k === 'a') {
    c.w.addScaledVector(c.vel, dt); p.copy(c.w).sub(nave).add(v1.set(cabina.position.x, cabina.position.y + 1.3, 0)); if (c.k === 'p') { c.g.rotation.x += c.gira.x * dt * 3; c.g.rotation.y += c.gira.y * dt * 3; c.g.scale.setScalar(c.esc * (1 + c.dano * 0.15)); } else c.g.rotation.z += dt * 0.6;
    if (p.z > -1 && !c.paso) { c.paso = true; const d = Math.hypot(p.x - cabina.position.x, p.y - cabina.position.y - 1.25); if (c.k === 'a') { if (d < 1.75) { j.aros++; sumar(60); if (j.vidas < R.escudo) j.vidas++; son.premio(); B.avisar(j.aros % 5 ? '¡Aro! +1 de escudo' : `¡${j.aros} aros!`, 1.3, '#8fe8dc'); yo.manos.forEach((m) => vibra(m, 0.4, 80)); } } else if (d < c.r + 0.55) { dano(0x9aa0b8); c.fuera = true; B.salpicar(v1.copy(p).setZ(-2.4), [0x9aa0b8, 0xffffff], 20, { fuerza: 2, tam: 4, peso: 0 }); } }
    if (p.z > 4) { quitar(c); return false; } return true;
  }
  const s = c.sitio, va = c.t > c.se; if (!va) v1.copy(s).add(v2.set(Math.sin(c.t * 0.8 + c.fase) * 3.2, Math.sin(c.t * 1.1 + c.fase * 2) * 1.6, Math.sin(c.t * 0.5 + c.fase) * 3)); else v1.set(s.x * 2.6, 9, 14);
  v2.copy(v1).sub(c.w); const l = v2.length(); v2.multiplyScalar(Math.min(va ? 22 : 24, l * 1.5) / (l || 1)); c.vel.lerp(v2, suave(2.4, dt)); c.w.addScaledVector(c.vel, dt); p.copy(c.w).sub(nave).add(v1.set(cabina.position.x, cabina.position.y + 1.3, 0));
  c.g.rotation.set(0.12 + corta(-c.vel.y * 0.03, -0.4, 0.4), Math.atan2(-p.x, -p.z) + 0, corta(-c.vel.x * 0.05, -0.7, 0.7)); c.g.scale.setScalar(c.esc * (1 + c.dano * 0.14)); if (va && (c.w.z > 3 || c.t > c.se + 6)) { quitar(c); return false; }
  if (c.carga > 0) { c.carga += dt; if (c.carga > 0.5) { c.carga = 0; c.tiros--; v3.copy(p).add(v4.set((c.tiros % 2 ? 1 : -1) * 1.2 * c.esc, -0.4, 1.6)); contra(v3); son.dispara(0.8); if (c.tiros > 0) c.carga = 0.28; } } return true;
}

// ---------- La Gran Bola ----------
function entraGran() { Object.assign(jefe, { activo: true, estado: 'entra', t: 0, z: -190, boca: false, vida: R.boca, total: R.boca, pausa: 0, saca: 5, dano: 0, n: 0 }); gran.visible = true; lejana.visible = false; nodos.forEach((n) => { n.visible = true; n.vida = R.nodo; n.dano = 0; }); B.avisar('¡La Gran Bola!', 3.2, '#ff9db0'); B.decir('¡Rompe las tres luces de su anillo!', 6, 5); son.risa(); }
function moverGran(dt) {
  const g = jefe; g.t += dt; g.dano = Math.max(0, g.dano - dt * 5); g.z += (-58 - g.z) * suave(0.9, dt); const p = gran.position; p.set(cabina.position.x - nave.x * 0.6 + Math.sin(reloj.t * 0.35) * 5, cabina.position.y + 5.5 - nave.y * 0.6 + Math.sin(reloj.t * 0.5) * 1.2, g.z); gran.rotation.set(0.1, Math.sin(reloj.t * 0.4) * 0.12, Math.sin(reloj.t * 0.3) * 0.05); const E = 12.5 * (1 + g.dano * 0.02); gran.scale.setScalar(E);
  if (g.estado === 'fuera') { gran.rotation.z = g.t * 1.6; gran.scale.setScalar(E * Math.max(0.6, 1 - g.t * 0.06)); garganta.visible = brilla.visible = false; if (azar() < dt * 7) { B.salpicar(v1.copy(p).add(v2.randomDirection().multiplyScalar(11)).setZ(p.z + 11), VIVOS, 24, { fuerza: 8, tam: 22, peso: 0, dura: 1.1 }); son.revienta(); } return; }
  nodos.forEach((n, i) => { const a = reloj.t * 0.5 + i * 2.094; n.position.set(Math.cos(a) * 18.5, Math.sin(a) * 4.6, 6 + Math.sin(a) * -10).add(p); n.scale.setScalar(1.7 * (1 + n.dano * 0.2)); n.dano = Math.max(0, n.dano - dt * 5); n.rotation.y += dt; });
  v1.set(0, -0.32, 1.02).multiplyScalar(E).applyQuaternion(gran.quaternion).add(p); garganta.position.copy(v1); garganta.lookAt(todo.localToWorld(v2.copy(yo.cabeza))); garganta.visible = brilla.visible = g.boca; garganta.scale.set(3.6, 2.6 + Math.sin(reloj.t * 4) * 0.3, 1); brilla.position.copy(v1).z += 0.6; brilla.scale.setScalar(13);
  if (g.t < 3 && g.estado === 'entra') return; g.estado = 'pelea'; g.pausa += dt; if (g.pausa > R.cadencia * (g.boca ? 1.05 : 1.5)) { g.pausa = 0; g.n++; const n = g.boca ? (j.nivel === 'suave' ? 2 : 3) : 1; for (let i = 0; i < n; i++) { const t = contra(garganta.position, { color: ROJO, g: 0.3, rapido: 1.5 }); t.v.x += (i - (n - 1) / 2) * R.vel * 0.13; } son.dispara(1.4); }
  g.saca -= dt; if (g.saca <= 0) { g.saca = 9 / R.mult; const n = cosas.filter((c) => c.k === 'c').length; if (n < R.juntas - 1) sacar('c'); sacar(g.n % 2 ? 'a' : 'p'); }
}
function ganar() { if (j.estado !== 'juega') return; jefe.estado = 'fuera'; jefe.t = 0; j.estado = 'gana'; j.fin = 0; j.puntos += 1500; tiros.length = 0; cosas.forEach((c) => { if (c.k !== 'a' && c.k !== 'p') reventar(c); }); son.gana(); B.decir('¡La tenemos! ¡Vamos a entrar!', 9, 9); }

// ---------- Las palancas y tus manos ----------
export function manos(dt, { empunyar, libre, modelos }) {
  for (const m of yo.manos) {
    const p = palancas[m.i], s = m.i ? 1 : -1, base = v1.copy(p.g.position).add(cabina.position), puno = v2.copy(base).setY(base.y + 0.2); modelos[m.i].raiz.visible = m.viva;
    if (yo.plano) { p.cogida = true; p.x += (corta(yo.puntero.x * 2, -1, 1) - p.x) * suave(8, dt); p.y += (corta((yo.puntero.y + 0.06) * 2.6, -1, 1) - p.y) * suave(8, dt); m.gatillo = yo.pulsa || yo.tecla ? 1 : 0; }
    else { const d = m.viva ? m.pos.distanceTo(p.cogida ? base.setY(base.y + 0.2) : puno) : 9; if (!p.cogida && d < 0.15) { p.cogida = true; p.sabe = true; p.cero.copy(m.pos); vibra(m, 0.5, 60); son.toque(); } else if (p.cogida && d > 0.34) p.cogida = false; const f = (x) => (Math.abs(x) < 0.14 ? 0 : corta((x - Math.sign(x) * 0.14) / 0.86, -1, 1)); if (p.cogida) { p.x = corta((m.pos.x - p.cero.x) / 0.11, -1, 1); p.y = corta(-(m.pos.z - p.cero.z) / 0.11, -1, 1); p.fx = f(p.x); p.fy = f(p.y); } else { p.x *= 0.85; p.y *= 0.85; p.fx = p.fy = 0; } }
    p.g.rotation.set(-p.y * 0.38, 0, -p.x * 0.38); p.cartel.visible = !p.sabe && !yo.plano; if (!m.viva) continue;
    if (p.cogida) { v3.set(0, 1, 0).applyQuaternion(p.g.quaternion); v4.copy(p.g.position).add(cabina.position).addScaledVector(v3, 0.2); empunyar(m.i, v4.clone(), v3.clone(), V(-s * 0.25, 0, -1), dt); } else libre(m, 'relajada', dt);
  }
  // los dos mandos mandan juntos; también vale la palanquita del pulgar
  let x = 0, y = 0; if (yo.plano) { x = palancas[0].x; y = palancas[0].y; } else { const c = palancas.filter((p) => p.cogida); if (c.length) { x = c.reduce((s, p) => s + p.fx, 0) / c.length; y = c.reduce((s, p) => s + p.fy, 0) / c.length; } for (const m of yo.manos) { if (Math.abs(m.palanca.x) > 0.2) x += m.palanca.x; if (Math.abs(m.palanca.y) > 0.2) y -= m.palanca.y; } } rumbo.x = corta(x, -1, 1); rumbo.y = corta(y, -1, 1);
}

// ---------- Un paso ----------
export function paso(dt) {
  j.t += dt; const juega = j.estado === 'juega'; paso0.copy(nave);
  if (yo.plano) { nave.x += (rumbo.x * 5 - nave.x) * suave(2.6, dt); nave.y += (rumbo.y * 3 - nave.y) * suave(2.6, dt); } else { v1.set(rumbo.x * 5.4, rumbo.y * 4, 0); rumbo.v = (rumbo.v || V()).lerp(v1, suave(5, dt)); nave.x = corta(nave.x + rumbo.v.x * dt, -5, 5); nave.y = corta(nave.y + rumbo.v.y * dt, -2.6, 3.2); } paso0.subVectors(nave, paso0); if (Math.abs(rumbo.x) + Math.abs(rumbo.y) > 0.3) j.manejado += dt;
  B.moverGotasCon(paso0); motas.forEach((m, i) => { m.sub(paso0); m.z += 26 * dt; if (m.z > 6) m.set((azar() - 0.5) * 60, (azar() - 0.5) * 36, -110); if (Math.abs(m.x) < 1.6 && Math.abs(m.y - 1.3) < 1.6) m.x += 3.2; polvo.setMatrixAt(i, M4.makeTranslation(m.x, m.y + 1.3, m.z)); }); polvo.instanceMatrix.needsUpdate = true;
  apuntar(dt); if (juega) {
    j.invulnerable -= dt; const vivas = cosas.filter((c) => c.k === 'c' || c.k === 'g').length; if (cola.length) { j.salen -= dt; if (j.salen <= 0 && (vivas < R.juntas || 'pa'.includes(cola[0]))) { const k = cola.shift(); sacar(k); j.salen = 'pa'.includes(k) ? 1.5 / Math.sqrt(R.mult) : 0.7; } } else if (!jefe.activo && !cosas.some((c) => c.k !== 'a')) { j.espera -= dt; if (j.espera <= 0) { j.espera = 1.6; siguiente(); } }
    if (j.etapa === 1 && j.manejado < 0.5 && j.t > 14 && !j.visto.mueve) { j.visto.mueve = 1; B.decir(yo.plano ? 'Mueve el dedo para llevar la nave' : 'Inclina las palancas hacia un lado', 4, 4); }
    j.cadencia -= dt; if (j.cadencia <= 0) { const l = cosas.filter((c) => (c.k === 'c' || c.k === 'g') && !c.carga && c.t > 2 && c.t < c.se && c.g.position.z < -9); if (l.length) { const c = de(l); c.carga = 0.001; c.tiros = c.k === 'g' ? 4 : j.nivel === 'suave' ? 1 : 2; j.cadencia = R.cadencia * (0.8 + azar() * 0.4) * (jefe.activo ? 1.5 : 1); } }
    for (const m of yo.manos) { j.dispara[m.i] -= dt; const p = palancas[m.i]; if (m.viva && p.cogida && (m.gatillo > 0.35 || (!yo.plano && m.fuente?.hand && m.pellizca)) && j.dispara[m.i] <= 0) { j.dispara[m.i] = 0.24; if (m.i !== j.ultima || yo.manos[1 - m.i].gatillo < 0.35) j.ultima = m.i; fuego(m.i); } }
  } else { j.fin += dt; if (j.fin > 3.6) j.estado = j.estado === 'gana' ? 'ganado' : j.estado === 'pierde' ? 'perdido' : j.estado; }
  tirosPaso(dt); cosas = cosas.filter((c) => moverCosa(c, dt)); if (jefe.activo) moverGran(dt); else lejana.visible = true;
  amigas.forEach((a, i) => { v1.copy(a.casa).add(v2.set(Math.sin(reloj.t * 0.7 + i * 2) * 1.6, Math.sin(reloj.t * 0.9 + i) * 0.9, Math.sin(reloj.t * 0.4 + i) * 2)).addScaledVector(nave, -0.8); a.position.lerp(v1.add(cabina.position), suave(2, dt)); a.rotation.set(0.05, Math.PI + 0.12 * (i ? 1 : -1), Math.sin(reloj.t * 0.7 + i * 2 + 1.5) * 0.22); a.scale.setScalar(0.85); a.t -= dt; if (a.t < 0 && juega) { a.t = 3.5 + azar() * 3; const l = cosas.filter((c) => c.k === 'c' && c.g.position.z < a.position.z); if (l.length) { const c = de(l); v2.copy(c.g.position).sub(a.position).normalize().multiplyScalar(45); B.disparar(v3.copy(a.position).addScaledVector(v2, 0.05), v2, AMARILLO, { mio: true, g: 0.07, a: c, donde: c.g.position }); } } });
  const meta = j.estado === 'gana' || j.estado === 'ganado' ? 0.75 : 0.35 + corta(j.hecho, 0, 1) * 0.3; B.planeta.color += (meta - B.planeta.color) * suave(1, dt); B.pompon.casa.copy(cabina.position).add(yo.plano && j.alto ? v1.set(0.42, 1.55, -0.95) : v1.set(0.74, 1.3, -0.62)); B.pompon.scale.setScalar(0.5);
  if ((j.pinta -= dt) <= 0) { j.pinta = 0.14; dibujar(); }
}
function dibujar() {
  const n = cosas.filter((c) => c.k !== 'a'), clave = [j.vidas, j.puntos, j.etapa, Math.round((jefe.vida || 0) / 2), ...n.map((c) => Math.round(c.g.position.x) + ',' + Math.round(c.g.position.z)), Math.round(reloj.t * 1.5)].join();
  pantalla.escribir(clave, (g, W, H) => {
    g.fillStyle = '#0a1030'; g.beginPath(); g.roundRect(0, 0, W, H, 46); g.fill(); g.strokeStyle = '#35c9bd'; g.lineWidth = 7; g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, 44); g.stroke(); const cx = 200, cy = 212; g.strokeStyle = 'rgba(53,201,189,.5)'; g.lineWidth = 4; for (const r of [56, 112, 166]) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }
    const punto = (x, z, c, r) => { const l = Math.hypot(x, z) || 1, d = Math.min(158, l * 4.2); g.fillStyle = c; g.beginPath(); g.arc(cx + x / l * d, cy + z / l * d, r, 0, 7); g.fill(); }; cosas.forEach((c) => punto(c.g.position.x, c.g.position.z, c.k === 'a' ? '#5fe08a' : c.k === 'p' ? '#9aa0b8' : '#ff5c7a', c.k === 'g' ? 17 : 11)); amigas.forEach((a) => punto(a.position.x, a.position.z, '#ffc93d', 10)); if (jefe.activo) punto(0, -36, '#ff3b5c', 30); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx, cy - 22); g.lineTo(cx + 16, cy + 16); g.lineTo(cx - 16, cy + 16); g.fill();
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#9fb0e8'; g.font = `700 36px ${B.LETRA}`; g.fillText('Escudo', 408, 74); g.fillText(jefe.activo ? (jefe.boca ? 'Gran Bola' : 'Luces') : 'Etapa', 408, 184); g.fillText('Puntos', 408, 294); const barra = (y, f, c) => { g.fillStyle = '#26306a'; g.beginPath(); g.roundRect(408, y, 270, 34, 17); g.fill(); if (f > 0) { g.fillStyle = c; g.beginPath(); g.roundRect(408, y, Math.max(34, 270 * f), 34, 17); g.fill(); } }; barra(94, j.vidas / R.escudo, j.vidas > 3 ? '#5fe08a' : '#ff6f5e');
    if (jefe.activo) { if (jefe.boca) barra(204, jefe.vida / jefe.total, '#ff3b5c'); else nodos.forEach((q, i) => { g.fillStyle = q.visible ? '#ffc93d' : '#26306a'; g.beginPath(); g.arc(430 + i * 62, 222, 22, 0, 7); g.fill(); }); } else barra(204, (j.etapa + 1) / 6, '#35c9bd'); g.fillStyle = '#ffc93d'; g.font = `800 70px ${B.LETRA}`; g.fillText(j.puntos, 404, 366);
  });
}
export const fuerzaMusica = () => (jefe.activo ? 2 : j.etapa >= 0 ? 1 : 0);
export const resumen = () => [`${j.puntos} puntos`, `${j.caidas} naves pintadas y ${j.aros} aros`, `Mejor racha: ${j.mejor}`, j.tocado ? `Te han dado ${j.tocado} ${j.tocado === 1 ? 'vez' : 'veces'}` : '¡No te han tocado!'];
export const estrellas = () => (j.tocado <= 3 ? 3 : j.tocado <= 8 ? 2 : 1);
export const adornos = (m) => { j.alto = m; };
export const prueba = { get cosas() { return cosas; }, nave, jefe, nodos, garganta, palancas, sacar, entraGran, cabina, get objetivo() { return objetivo; }, rumbo, saltar(n) { cosas.forEach(quitar); cosas = []; cola = []; j.etapa = n - 1; j.espera = 0; } };
