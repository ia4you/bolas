// Misión 2: dentro de la Gran Bola. Con el pincel de luz devuelves los disparos y con la otra mano levantas bolas malas sin tocarlas.
import * as B from './base.js';
import { son } from './sonido.js';
import { crearPincel } from './pincel.js';
const { THREE, Bloque, V, corta, azar, de, suave, std, pon, todo, yo, vibra, reloj, tiros, CORAL, TURQUESA, AMARILLO, LILA, ROJO, VIVOS } = B;
const v1 = V(), v2 = V(), v3 = V(), v4 = V();
export const grupo = new THREE.Group(); todo.add(grupo); grupo.visible = false;

// ---------- El pasillo de la Gran Bola ----------
const luces = new THREE.MeshBasicMaterial({ color: 0x5a6070 }), pared = new THREE.MeshLambertMaterial({ vertexColors: true }), GRIS = new THREE.Color(0x5a6070), PINTADO = new THREE.Color(TURQUESA), APAGADA = new THREE.Color(0x6c6f86), VIVA = new THREE.Color(0xb4b0d8);
{ const b = new Bloque(), C = (w, h, d, c, p, rot) => b.pon(new THREE.BoxGeometry(w, h, d), c, p, { rot }); for (let i = 0; i < 9; i++) { const z = -i * 2.6 + 1.6; for (const s of [-1, 1]) { C(0.3, 4.6, 0.5, 0x7a88cc, [s * 3.9, 2.1, z], [0, 0, s * 0.12]); C(0.12, 1.6, 2.0, i % 2 ? 0x5a68b8 : 0x6a78c8, [s * 3.95, 1.0, z - 1.3], [0, 0, s * 0.12]); C(0.12, 1.5, 2.0, 0x5260ac, [s * 3.7, 2.95, z - 1.3], [0, 0, s * 0.12]); } C(7.4, 0.28, 0.5, 0x7a88cc, [0, 4.35, z]); }
  for (const s of [-1, 1]) for (const z of [-5.2, -10.4]) C(0.5, 0.95, 0.9, 0x8a5a9c, [s * 3.3, 0.47, z]).pon(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 20), 0xffc93d, [s * 3.3, 1.0, z]); pon(b.geo(), pared, [0, 0, 0], grupo);
  const l = new Bloque(); for (const s of [-1, 1]) l.pon(new THREE.BoxGeometry(0.05, 0.06, 23), 0xffffff, [s * 3.62, 1.93, -9.5]).pon(new THREE.BoxGeometry(0.06, 0.02, 23), 0xffffff, [s * 2.7, 0.012, -9.5]); pon(l.geo(), luces, [0, 0, 0], grupo);
  pon(new THREE.PlaneGeometry(8.4, 24).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ emissive: 0x10142c, map: B.lienzo(512, 1536, (g, W, H) => { g.fillStyle = '#39406c'; g.fillRect(0, 0, W, H); for (let y = 0; y < 12; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#323963' : '#444d82'; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122); } }) }), [0, 0, -9.7], grupo); }

// ---------- Los soldados bola ----------
const E = new THREE.SphereGeometry(1, 20, 14), F = new THREE.SphereGeometry(1, 10, 8), PIEL = [0x8a5fe0, 0x5f6fd8, 0xb04fb8], RADIO = 0.42;
const casco = (b, c = ROJO) => b.pon(new THREE.SphereGeometry(1.09, 28, 10, 0, 6.3, 0, 1.15), 0xe9ecf6, [0, 0.04, -0.04], { rot: [-0.22, 0, 0] }).pon(new THREE.TorusGeometry(1, 0.07, 8, 30), c, [0, 0.46, 0.06], { rot: [Math.PI / 2 - 0.22, 0, 0] }).pon(new THREE.ConeGeometry(0.12, 0.68, 10), c, [0, 1.36, -0.2]);
const tubo = (b) => b.pon(new THREE.CylinderGeometry(0.1, 0.14, 1.1, 12), 0x2a2e40, [1, -0.16, 0.75], { rot: [Math.PI / 2, 0, 0] }).pon(new THREE.TorusGeometry(0.12, 0.045, 8, 16), AMARILLO, [1, -0.16, 1.28]).pon(F, 0x8a5fe0, [1.1, -0.16, 0.2], { esc: 0.24 });
const molde = (i, f) => { const b = new Bloque(); b.l.push(B.cuerpoMalo(i, PIEL[i % 3])); f?.(b); return b.geo(); };
const MOLDES = { s: [0, 1, 2].map((i) => molde(i, (b) => tubo(casco(b)))), r: [0, 1].map((i) => molde(i + 1, (b) => { tubo(casco(b, AMARILLO)); b.pon(new THREE.CylinderGeometry(0.1, 0.14, 1.1, 12), 0x2a2e40, [-1, -0.16, 0.75], { rot: [Math.PI / 2, 0, 0] }).pon(new THREE.TorusGeometry(0.12, 0.045, 8, 16), AMARILLO, [-1, -0.16, 1.28]); })), e: [molde(1, (b) => casco(b, TURQUESA))], k: [0, 1].map((i) => molde(i + 2, (b) => b.pon(new THREE.TorusGeometry(0.99, 0.09, 8, 30), CORAL, [0, 0.42, 0], { rot: [Math.PI / 2, 0, 0] }))) };
const pieG = new Bloque().pon(new THREE.CapsuleGeometry(0.045, 0.2, 3, 8), 0x1c2036, [0, -0.1, 0]).pon(F, 0x8f97b5, [0, -0.24, 0.06], { esc: [0.11, 0.07, 0.17] }).geo(), escudoG = new Bloque().pon(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 40, 1, false, 0, 6.3), 0xcfd6ea, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] }).pon(new THREE.TorusGeometry(0.6, 0.05, 8, 40), TURQUESA, [0, 0, 0.02]).pon(E, TURQUESA, [0, 0, 0.03], { esc: [0.18, 0.18, 0.09] }).geo();
const sombraM = new THREE.MeshBasicMaterial({ map: B.lienzo(64, 64, (g) => { const d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(6,6,24,.6)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false }), sombraG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const boca = V(1, -0.16, 1.35).multiplyScalar(RADIO);
function soldado(k, x, z, lado) {
  const g = new THREE.Group(), c = new THREE.Mesh(de(MOLDES[k]), B.lisa); c.scale.setScalar(RADIO); g.add(c); const pies = [-1, 1].map((q) => { const p = new THREE.Mesh(pieG, B.lisa); p.position.set(q * 0.17, 0.3, 0); g.add(p); return p; }); g.position.set(lado * 2.9, 0, -13.5); grupo.add(g);
  const s = { k, g, c, pies, meta: V(x, 0, z), pos: g.position, alto: 0.78, fase: azar() * 6, estado: 'anda', carga: 0, t: 0, vel: V(), gira: 0, s: pon(sombraG, sombraM, [0, 0.02, 0], grupo), espera: 0 }; s.s.renderOrder = 2; if (k === 'e') { s.escudo = new THREE.Mesh(escudoG, B.lisa); s.escudo.position.set(0, 0.74, 0.62); g.add(s.escudo); } if (k !== 'e' && k !== 'k') { s.luz = B.brillo(LILA, 0.01, 0.9, g); s.luz.position.copy(boca).y += s.alto; }
  malas.push(s); return s;
}
const centro = (s, v) => v.copy(s.pos).setY(s.pos.y + s.alto);
let malas = [];
const quitar = (s) => { grupo.remove(s.g, s.s); s.luz?.material.dispose(); };

// ---------- El Capitán Sombra ----------
const capitan = (() => {
  const g = new THREE.Group(), cu = new Bloque(); cu.l.push(B.cuerpoMalo(4, 0x353052)); cu.pon(new THREE.TorusGeometry(0.82, 0.1, 12, 44), AMARILLO, [0, 0.68, -0.05], { rot: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.62; cu.pon(new THREE.ConeGeometry(0.1, 0.3, 8), AMARILLO, [Math.sin(a) * 0.82, 0.86, Math.cos(a) * 0.82 - 0.05]); } const c = pon(cu.geo(), std({ roughness: 0.3, emissive: 0x141024 }), [0, 1.3, 0], g); c.scale.setScalar(0.62);
  const t = new THREE.CylinderGeometry(0.4, 0.95, 1.45, 36, 6, true, 1.75, 2.8), P = t.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getX(i), P.getZ(i)), f = 1 + 0.07 * Math.sin(a * 13) * (1 - (P.getY(i) + 0.72) / 1.45); P.setX(i, P.getX(i) * f); P.setZ(i, P.getZ(i) * f - 0.18); } t.computeVertexNormals(); const capa = pon(t, new THREE.MeshStandardMaterial({ color: 0xb8234a, roughness: 0.7, side: THREE.DoubleSide }), [0, 1.08, -0.16], g);
  const pies = [-1, 1].map((q) => { const p = pon(pieG, B.lisa, [q * 0.26, 0.42, 0], g); p.scale.setScalar(1.5); return p; }), estrellas = pon(new Bloque().pon(new THREE.OctahedronGeometry(0.09), AMARILLO, [0.6, 0, 0]).pon(new THREE.OctahedronGeometry(0.09), AMARILLO, [-0.3, 0, 0.52]).pon(new THREE.OctahedronGeometry(0.09), AMARILLO, [-0.3, 0, -0.52]).geo(), B.lisa, [0, 2.12, 0], g);
  grupo.add(g); g.visible = false; const pincel = crearPincel(ROJO, 1.15); pincel.ver(false); const vida = B.rotulo(700, 120, 1.3); vida.malla.position.set(0, 2.45, 0); g.add(vida.malla);
  return { g, c, capa, pies, estrellas, pincel, vida, pos: g.position, mano: V(0.75, 1.25, 0.3), filo: V(0.3, 1, 0.1).normalize(), manoM: V(), filoM: V(), activo: false };
})();
// La marca que enseña por dónde viene el espadazo
const marca = (() => { const g = new THREE.Group(), roja = pon(new THREE.CapsuleGeometry(0.02, 1.2, 4, 10), new THREE.MeshBasicMaterial({ color: ROJO, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }), [0, 0, 0], g), guia = pon(new THREE.CapsuleGeometry(0.012, 0.75, 4, 10), new THREE.MeshBasicMaterial({ color: AMARILLO, transparent: true, opacity: 0.85, depthWrite: false }), [0, 0, 0.12], g); guia.rotation.z = Math.PI / 2; const aro = pon(new THREE.TorusGeometry(0.26, 0.008, 8, 44), new THREE.MeshBasicMaterial({ color: AMARILLO, transparent: true, depthWrite: false }), [0, 0, 0.12], g); g.visible = false; grupo.add(g); return { g, roja, guia, aro }; })();

// ---------- Tu pincel y tu mano que levanta ----------
export const pincel = crearPincel(TURQUESA); pincel.ver(false);
const aros = [0, 1, 2].map(() => { const m = pon(new THREE.TorusGeometry(1, 0.022, 6, 48), new THREE.MeshBasicMaterial({ color: AMARILLO, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }), [0, 0, 0], grupo); m.visible = false; return m; }), elegida = pon(new THREE.RingGeometry(0.52, 0.6, 44), new THREE.MeshBasicMaterial({ color: AMARILLO, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }), [0, 0, 0], grupo), palma = B.brillo(AMARILLO, 0.2, 0.5, grupo);

// ---------- Marcador ----------
const marcador = B.rotulo(760, 330, 1.05); marcador.malla.position.set(1.75, 2.0, -2.9); marcador.malla.rotation.y = -0.5; grupo.add(marcador.malla);
export const corazon = (g, x, y, s, lleno) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 0.32); g.bezierCurveTo(-1.1, -0.35, -0.5, -1.05, 0, -0.45); g.bezierCurveTo(0.5, -1.05, 1.1, -0.35, 0, 0.32); g.fillStyle = lleno ? '#ff6f5e' : '#39457a'; g.fill(); g.restore(); };

// ---------- Reglas ----------
export const REGLAS = {
  suave: { vel: 3.4, cadencia: 2.9, vidas: 7, jefe: 9, prepara: 1.35, golpes: 2, voleas: 1, n: [3, 6, 8, 10], juntas: 3 },
  media: { vel: 4.8, cadencia: 2.0, vidas: 6, jefe: 14, prepara: 1.0, golpes: 3, voleas: 2, n: [5, 9, 11, 14], juntas: 4 },
  fuerte: { vel: 6.4, cadencia: 1.35, vidas: 6, jefe: 20, prepara: 0.74, golpes: 4, voleas: 3, n: [7, 11, 14, 18], juntas: 5 }
};
const TIPOS = [['s'], ['s', 's', 'e'], ['s', 'k', 'r'], ['s', 'r', 'e', 'k', 'r']], CONSEJO = ['Pon el pincel delante de sus disparos', 'La del escudo: levántala con la otra mano', 'Si viene corriendo, ¡dale un pincelazo!', '¡Vienen todas! Tú puedes'], SITIOS = [[-1.5, -5], [1.5, -5.2], [0, -6.6], [-2.3, -7.4], [2.3, -7.2], [-0.8, -8.6], [1, -8.8]];
export const j = { estado: 'fuera' }; let R = REGLAS.suave, cola = [];
const mano = (cual) => yo.manos[(j.diestra ? 1 : 0) ^ (cual ? 1 : 0)]; // 0: la del pincel; 1: la que levanta
export function empezar(nivel, diestra) {
  R = REGLAS[nivel]; vaciar(); Object.assign(j, { nivel, diestra, estado: 'juega', ola: -1, espera: 2.2, vidas: R.vidas, puntos: 0, racha: 0, mejor: 0, devueltos: 0, tocado: 0, cadencia: 1.5, salen: 0, visto: {}, carga: 1, agarrada: null, aguanta: 0, corta: 0, total: R.n.reduce((a, b) => a + b, 0) + R.jefe * 1.5, hecho: 0, invulnerable: 0, animos: 0, t: 0 });
  grupo.visible = B.pompon.visible = true; B.pompon.scale.setScalar(1); pincel.ver(true); B.planeta.g.position.set(-14, 13, -120); B.planeta.g.scale.setScalar(27); B.planeta.color = 0; B.pompon.casa.set(-1.45, 1.75, -2.6); B.decir('¡Ya estamos dentro! Recupera los colores', 3, 4);
}
export function vaciar() { malas.forEach(quitar); malas = []; cola = []; capitan.g.visible = capitan.activo = false; capitan.pincel.ver(false); marca.g.visible = false; aros.forEach((a) => { a.visible = false; }); elegida.visible = palma.visible = false; B.limpiar(); }
export function salir() { vaciar(); j.estado = 'fuera'; grupo.visible = false; pincel.ver(false); }
const avanza = (n) => { j.hecho += n; };
function siguienteOla() {
  j.ola++; if (j.ola > 0) { j.vidas = Math.min(R.vidas, j.vidas + 1); son.premio(); }
  if (j.ola >= TIPOS.length) { entraCapitan(); return; } const n = R.n[j.ola], t = TIPOS[j.ola]; cola = Array.from({ length: n }, (_, i) => (i < t.length ? t[i] : de(t))); if (j.ola === 1) cola = ['s', 'e', ...cola.slice(2)]; j.salen = 0.4; B.avisar(`Oleada ${j.ola + 1} de ${TIPOS.length}`, 2.4); son.aviso(); B.decir(CONSEJO[j.ola], 4.5, 3);
}
const libre = () => { const l = SITIOS.filter(([x, z]) => !malas.some((s) => Math.hypot(s.meta.x - x, s.meta.z - z) < 0.6)); return l.length ? l[0] : de(SITIOS); };
function sacar(k) { const [x, z] = k === 'k' ? [(azar() - 0.5) * 3.5, -7.5] : libre(); return soldado(k, x + (azar() - 0.5) * 0.3, z, x < 0 ? -1 : 1); }

// ---------- Recibir y dar ----------
function dano(p, color = LILA) {
  if (j.invulnerable > 0 || j.estado !== 'juega') return; j.invulnerable = 0.9; j.vidas--; j.racha = 0; j.tocado++; B.dolor(color); son.dolor(); yo.manos.forEach((m) => vibra(m, 0.7, 160)); if (p) B.salpicar(p, color, 10, { fuerza: 0.7 });
  if (j.vidas <= 0) { terminar(false); return; } if (j.vidas === 2) B.decir('¡Cuidado! Quedan dos corazones', 3, 4); else if (!j.visto.dano) { j.visto.dano = 1; B.decir('También puedes apartarte', 3, 2); }
}
const sumar = (n, p, texto) => { j.racha++; j.mejor = Math.max(j.mejor, j.racha); const g = Math.round(n * (1 + Math.min(1, j.racha / 25))); j.puntos += g; if (p) B.flotar(texto || `+${g}`, p, '#ffe27a'); };
function tumbar(s, dir, texto) { if (s.estado === 'fuera') return; if (j.agarrada === s) { j.agarrada = null; j.carga = 0; } s.estado = 'fuera'; s.t = 0; s.vel.copy(dir).multiplyScalar(2.6).setY(2.6 + azar()); s.gira = (azar() < 0.5 ? -1 : 1) * 8; centro(s, v4); B.salpicar(v4, VIVOS, 34, { fuerza: 1.5, tam: 1.7 }); son.revienta(); if (s.luz) s.luz.visible = false; sumar(100, v3.copy(v4).setY(v4.y + 0.5), texto); avanza(1); }
function terminar(bien) { if (j.estado !== 'juega') return; j.estado = bien ? 'gana' : 'pierde'; j.fin = 0; tiros.length = 0; marca.g.visible = false; suelta(true); if (bien) { son.gana(); B.decir('¡Los colores vuelven! ¡Lo has hecho!', 9, 9); } else { son.pierde(); B.decir('Casi… ¡otra vez, que lo tienes!', 9, 9); } }
const suelta = (corta) => { const s = j.agarrada; if (!s) return; j.agarrada = null; j.carga = 0; aros.forEach((a) => { a.visible = false; }); if (corta) { s.estado = 'anda'; s.pos.y = 0; } return s; };

// ---------- Los disparos y el pincel ----------
function disparo(desde, extra = {}) { // hacia tu cabeza o tu pecho, con un poco de error
  v1.copy(yo.cabeza); v1.x += (azar() - 0.5) * 0.5; v1.y -= 0.02 + azar() * 0.42; v1.sub(desde).normalize().multiplyScalar(R.vel * (extra.rapido || 1)); return B.disparar(desde, v1, extra.color || LILA, { de: extra.de, voleas: extra.voleas || 0, g: extra.g || 0.026 });
}
function objetivo(t) { if (t.de === capitan || !t.de) { if (capitan.activo && capitan.estado !== 'fuera') return capitan; } if (malas.includes(t.de) && t.de.estado !== 'fuera' && t.de.k !== 'e') return t.de; let m = null, d = 1e9; for (const s of malas) { if (s.estado === 'fuera' || s.k === 'e') continue; const q = centro(s, v4).distanceTo(t.p); if (q < d) { d = q; m = s; } } return m || (capitan.activo ? capitan : null); }
const centroDe = (o, v) => (o === capitan ? v.copy(capitan.pos).setY(1.3) : centro(o, v));
const so = {};
function pararDisparo(t, m) {
  const rap = pincel.rapidez * Math.max(0.4, so.a), fuerte = rap > 0.9; j.corta = 0; vibra(m, fuerte ? 0.7 : 0.35, fuerte ? 70 : 40); B.salpicar(t.p, [TURQUESA, 0xffffff, LILA], fuerte ? 14 : 7, { fuerza: 0.7, tam: 0.7 });
  const o = fuerte ? objetivo(t) : null; if (!o) { son.para(); sumar(10); B.quitarTiro(t); if (!fuerte && !j.visto.fuerte) { j.visto.fuerte = 1; B.decir('¡Parado! Muévelo y se lo devuelves', 3.5, 2); } return; }
  t.mio = true; t.a = o; t.color.set(TURQUESA); t.v.copy(centroDe(o, v1)).sub(t.p).normalize().multiplyScalar(11 + t.voleas); t.t = 0; t.g = 0.03; j.devueltos++; son.devuelve(); sumar(25);
}
function tirosPaso(dt, mP) {
  B.moverTiros(dt); for (const t of [...tiros]) {
    if (!t.mio) {
      if (t.p.z > yo.cabeza.z + 1.2 || t.t > 7) { B.quitarTiro(t); continue; }
      let d = B.entreSegmentos(pincel.base, pincel.punta, t.antes, t.p, so); if (d > 0.13) d = Math.min(d, B.entreSegmentos(v1.copy(pincel.base).lerp(pincel.base0, 0.5), v2.copy(pincel.punta).lerp(pincel.punta0, 0.5), t.antes, t.p, so), B.entreSegmentos(pincel.base0, pincel.punta0, t.antes, t.p, so));
      if (d < 0.13 + t.g) { pararDisparo(t, mP); continue; }
      v1.copy(yo.cabeza); v2.copy(yo.cabeza).setY(yo.cabeza.y - 0.5); if (B.entreSegmentos(v1, v2, t.antes, t.p) < 0.17) { B.quitarTiro(t); v3.copy(t.p).setZ(yo.cabeza.z - 0.5); dano(v3); }
    } else {
      const o = t.a; if (!o || t.t > 3 || (o !== capitan && o.estado === 'fuera')) { if (t.t > 1.2 || !o) { B.quitarTiro(t); continue; } } else t.v.lerp(centroDe(o, v1).sub(t.p).normalize().multiplyScalar(t.v.length()), suave(9, dt));
      if (o === capitan) { if (t.p.distanceTo(centroDe(capitan, v1)) < 0.95 || t.p.z < capitan.pos.z) volea(t); continue; }
      for (const s of malas) { if (s.estado === 'fuera') continue; if (s.k === 'e' && s.estado !== 'arriba') { if (t.p.distanceTo(v1.copy(s.pos).add(v2.set(0, 0.74, 0.62))) < 0.62) { son.rebota(); B.quitarTiro(t); B.salpicar(t.p, TURQUESA, 6); if (!j.visto.escudo) { j.visto.escudo = 1; B.decir('Ese escudo rebota. ¡Levántala!', 3.5, 4); } break; } continue; } if (B.entreSegmentos(t.antes, t.p, centro(s, v1), v2.copy(v1).setY(v1.y + 0.01)) < RADIO + 0.12) { B.quitarTiro(t); tumbar(s, v2.copy(t.v).normalize()); break; } }
    }
  }
}

// ---------- Cada soldado ----------
function moverSoldado(s, dt) {
  s.t += dt; const p = s.pos, f = reloj.t * 9 + s.fase; let paso = 0;
  if (s.estado === 'fuera') { s.vel.y -= 9 * dt; p.addScaledVector(s.vel, dt); s.g.rotation.x += s.gira * dt; s.g.scale.setScalar(Math.max(0.01, 1 - s.t * 0.9)); s.s.visible = false; if (s.t > 1) { quitar(s); return false; } return true; }
  if (s.estado === 'arriba') { s.g.rotation.z = Math.sin(reloj.t * 6) * 0.3; s.pies.forEach((q, i) => { q.rotation.x = Math.sin(reloj.t * 18 + i * 3) * 0.9; }); if (s.escudo) s.escudo.position.y += (-0.4 - s.escudo.position.y) * suave(5, dt); s.s.position.set(p.x, 0.02, p.z); s.s.scale.setScalar(0.7); return true; }
  if (s.estado === 'lanzada') { s.vel.y -= 3 * dt; p.addScaledVector(s.vel, dt); s.g.rotation.x -= 9 * dt; s.s.visible = false; for (const o of malas) if (o !== s && o.estado !== 'fuera' && o.pos.distanceTo(p) < 1.05) { tumbar(o, v1.copy(s.vel).normalize(), '¡Bolos!'); s.t = 9; } if (capitan.activo && p.distanceTo(capitan.pos) < 1.5 && s.t < 8) { s.t = 9; herir(1, p); } if (s.t > 0.85 || p.y < -0.3) tumbar(s, v1.copy(s.vel).normalize()); return true; }
  if (s.estado === 'anda') { v1.copy(s.meta).sub(p).setY(0); const d = v1.length(); if (d < 0.08) s.estado = s.k === 'k' ? 'corre' : 'quieta'; else { p.addScaledVector(v1.divideScalar(d), Math.min(d, dt * 2.6)); paso = 1; } if (s.k === 'k' && p.z > -8) { s.estado = 'corre'; s.t = 0; son.aviso(); } }
  if (s.estado === 'corre') { // salta hacia ti; hay que darle con el pincel
    v1.set(yo.cabeza.x, 0, yo.cabeza.z).sub(p).setY(0); const d = v1.length(), v = R.vel * 0.62; p.addScaledVector(v1.divideScalar(d || 1), dt * v); p.y = Math.abs(Math.sin(s.t * 4.2)) * 0.5 + corta(1 - d / 3, 0, 1) * Math.max(0, yo.cabeza.y - 1.15); paso = 1.4; centro(s, v2);
    if (B.entreSegmentos(pincel.base, pincel.punta, v2, v3.copy(v2).setY(v2.y + 0.01)) < RADIO + 0.08 && pincel.rapidez > 0.9) { tumbar(s, v1.copy(pincel.vel).setZ(-3).normalize(), '¡Pincelazo!'); vibra(mano(0), 0.8, 90); return true; } if (d < 0.62) { dano(v2.setZ(yo.cabeza.z - 0.5), CORAL); tumbar(s, v1.set(0, 0.3, -1)); j.puntos -= 100; return true; }
  }
  if (s.carga > 0) { s.carga += dt; const k = corta(s.carga / 0.75, 0, 1); s.luz.scale.setScalar(0.1 + 0.55 * k); s.luz.visible = true; if (s.carga > 0.75) { s.carga = 0; s.luz.visible = false; s.g.updateWorldMatrix(true, false); v3.copy(boca); if (s.k === 'r' && s.rafaga % 2) v3.x *= -1; v3.setY(v3.y + s.alto); todo.worldToLocal(s.g.localToWorld(v3)); disparo(v3, { de: s }); son.dispara(); s.empuje = 1; if (s.k === 'r' && ++s.rafaga < 2) s.carga = 0.3; } } else if (s.luz) s.luz.visible = false;
  s.empuje = Math.max(0, (s.empuje || 0) - dt * 4); s.c.position.set(0, s.alto + (paso ? Math.abs(Math.sin(f)) * 0.07 * paso : Math.sin(reloj.t * 2.5 + s.fase) * 0.02), -(s.empuje || 0) * 0.12); s.c.rotation.z = paso ? Math.sin(f) * 0.1 : 0; s.pies.forEach((q, i) => { const a = paso ? Math.sin(f + i * Math.PI) : 0; q.rotation.x = a * 0.9; q.position.z = -a * 0.1; q.position.y = 0.3 + (paso ? Math.max(0, Math.cos(f + i * Math.PI)) * 0.1 : 0); });
  s.g.rotation.y = Math.atan2(yo.cabeza.x - p.x, yo.cabeza.z - p.z); s.s.position.set(p.x, 0.02, p.z); s.s.scale.setScalar(1.15 - p.y * 0.4); return true;
}

// ---------- La mano que levanta ----------
function levantar(dt) {
  const m = mano(1), s = j.agarrada; j.carga = Math.min(1, j.carga + dt / 2.2); palma.visible = m.viva && (!!s || j.carga >= 1); palma.position.copy(m.pos).addScaledVector(m.dir, 0.1); palma.scale.setScalar(s ? 0.5 : 0.24 + 0.04 * Math.sin(reloj.t * 5)); elegida.visible = false;
  if (s) {
    j.aguanta += dt; s.dist += (Math.min(s.dist, 4.2) - s.dist) * suave(1.5, dt); v1.copy(m.pos).addScaledVector(m.dir, s.dist); v1.y = corta(v1.y - s.alto + 0.35, 0.35, 2.6); s.pos.lerp(v1, suave(7, dt)); centro(s, v2); aros.forEach((a, i) => { const f = (i / 3 + reloj.t * 0.5) % 1; a.visible = true; a.position.copy(m.pos).lerp(v2, 0.12 + f * 0.88); a.lookAt(todo.localToWorld(v3.copy(v2))); a.scale.setScalar(0.1 + f * 0.48); a.material.opacity = 0.75 * Math.sin(f * Math.PI); });
    if (!m.viva || !m.aprieta || j.aguanta > 4) { suelta(); s.estado = 'lanzada'; s.t = 0; let o = null, mejor = 0.4; for (const q of malas) { if (q === s || q.estado === 'fuera') continue; const d = v1.copy(q.pos).sub(s.pos).length(), n = v1.normalize().dot(v2.copy(m.dir).setY(0).normalize()) + (d < 4 ? 0.3 : 0); if (n > mejor) { mejor = n; o = q; } } if (!o && capitan.activo) o = capitan; if (o) s.vel.copy(o.pos).sub(s.pos).setY(0.2).normalize().multiplyScalar(8.5); else s.vel.copy(m.dir).setY(0.25).normalize().multiplyScalar(8); s.vel.addScaledVector(m.vel, 0.6); son.lanza(); vibra(m, 0.6, 90); } return;
  }
  if (!m.viva) return; let mejor = null, q = yo.plano ? 0.9 : 0.955; for (const o of malas) { if (['fuera', 'lanzada'].includes(o.estado)) continue; const n = centro(o, v1).sub(m.pos).normalize().dot(m.dir) + (o.k === 'e' ? 0.012 : 0); if (n > q) { q = n; mejor = o; } }
  if (!mejor || j.carga < 1) return; elegida.visible = true; centro(mejor, v1); elegida.position.copy(v1).z += 0.1; elegida.lookAt(todo.localToWorld(v2.copy(yo.cabeza))); elegida.scale.setScalar(1 + 0.05 * Math.sin(reloj.t * 6));
  if (m.aprieta) { j.agarrada = mejor; j.aguanta = 0; mejor.estado = 'arriba'; mejor.carga = 0; if (mejor.luz) mejor.luz.visible = false; mejor.dist = centro(mejor, v1).distanceTo(m.pos); son.levanta(); vibra(m, 0.5, 200); if (!j.visto.suelta) { j.visto.suelta = 1; B.decir('¡Ya la tienes! Suéltala y saldrá volando', 3.2, 4); } }
}

// ---------- El Capitán: dispara, se acerca, da pincelazos y se queda mareado ----------
function entraCapitan() { Object.assign(capitan, { activo: true, vidaN: R.jefe, vidaT: R.jefe, estado: 'entra', t: 0, ronda: 0, mareo: 0, dano: 0, quedan: 0 }); capitan.g.visible = true; capitan.pincel.ver(true); capitan.pos.set(0, 0, -13); B.avisar('¡El Capitán Sombra!', 3, '#ff9db0'); son.risa(); B.decir('¡Es él! Devuélvele los disparos', 4, 5); }
const pasar = (e) => { capitan.estado = e; capitan.t = 0; };
function volea(t) { // te devuelve el disparo unas cuantas veces, cada vez más rápido
  t.p.copy(centroDe(capitan, v1)).add(v2.set(0.1, 0, 0.9)); if (capitan.estado !== 'dispara') { B.quitarTiro(t); son.para(); return; } if (t.voleas >= capitan.pide) { B.quitarTiro(t); herir(1, t.p); return; }
  t.voleas++; t.mio = false; t.de = capitan; t.color.set(ROJO); t.t = 0; v1.copy(yo.cabeza); v1.x += (azar() - 0.5) * 0.4; v1.y -= 0.1 + azar() * 0.3; t.v.copy(v1).sub(t.p).normalize().multiplyScalar(R.vel * (1.15 + t.voleas * 0.15)); son.choque(); capitan.tajo = 1; if (!j.visto.volea) { j.visto.volea = 1; B.decir('¡Lo devuelve! Sigue tú', 3, 5); }
}
function herir(n, p) { if (!capitan.activo || capitan.estado === 'fuera') return; capitan.vidaN -= n; capitan.dano = 1; avanza(n * 1.5); sumar(150, v3.copy(p).setY(p.y + 0.4)); B.salpicar(p, VIVOS, 30, { fuerza: 1.4, tam: 1.6 }); son.revienta(); if (capitan.vidaN <= 0) { pasar('fuera'); marca.g.visible = false; malas.forEach((s) => tumbar(s, v1.set(0, 0, -1))); B.salpicar(centroDe(capitan, v1), VIVOS, 120, { fuerza: 2.4, tam: 2.4, dura: 1.8 }); j.puntos += 1000; terminar(true); } else if (capitan.estado === 'dispara') { capitan.pide = Math.floor(azar() * (R.voleas + 1)); } }
function espadazo() { // elige por dónde viene
  const h = yo.cabeza.y, a = de([0, Math.PI / 2, Math.PI / 4, -Math.PI / 4].filter((x) => x !== capitan.angulo)); capitan.angulo = a; capitan.t = 0; marca.g.visible = true; marca.g.position.set(yo.cabeza.x, h - 0.27, yo.cabeza.z - 0.56); marca.g.rotation.z = a; marca.guia.visible = j.nivel !== 'fuerte'; son.aviso();
}
function moverCapitan(dt) {
  const c = capitan, p = c.pos; c.t += dt; c.dano = Math.max(0, c.dano - dt * 3); c.tajo = Math.max(0, (c.tajo || 0) - dt * 3); let anda = 0; const cerca = yo.cabeza.z - 1.72, ir = (x, z, v) => { v1.set(x - p.x, 0, z - p.z); const d = v1.length(); if (d < 0.05) return true; p.addScaledVector(v1.divideScalar(d), Math.min(d, v * dt)); anda = 1; return false; };
  c.manoM.set(0.72, 1.2, 0.35); c.filoM.set(0.25, 1, 0.15).normalize();
  if (c.estado === 'entra') { if (ir(0, -6.2, 3) && c.t > 2.6) { pasar('dispara'); c.quedan = 3; c.pide = 1; c.pausa = 0; } }
  else if (c.estado === 'dispara') {
    ir(Math.sin(reloj.t * 0.55) * 1.6, -6.2, 1.1); if (!tiros.some((t) => t.de === c || t.a === c)) c.pausa += dt; c.filoM.set(0.1, 0.4, 1).normalize(); if (c.pausa > 0.9 && c.quedan > 0) { c.pausa = 0; c.quedan--; c.pide = Math.floor(azar() * (R.voleas + 1)); const n = c.ronda && j.nivel !== 'suave' ? 2 : 1; for (let i = 0; i < n; i++) { v3.copy(centroDe(c, v2)).add(v4.set((i - (n - 1) / 2) * 1.1 + 0.3, 0.1, 0.8)); const t = disparo(v3, { de: c, color: ROJO, g: 0.034, rapido: 1.05 }); t.de = c; } son.dispara(1.4); c.tajo = 1; }
    else if (c.pausa > 1.1) { pasar('avanza'); B.decir('¡Se acerca! Cruza tu pincel con la raya roja', 3.6, 5); son.risa(); }
  } else if (c.estado === 'avanza') { if (ir(yo.cabeza.x, cerca, 4.2) && c.t > 1.5) { pasar('golpea'); c.van = 0; c.parados = 0; espadazo(); } }
  else if (c.estado === 'golpea') {
    ir(yo.cabeza.x, cerca, 1); const k = c.t / R.prepara, a = c.angulo; marca.aro.scale.setScalar(1 + (1 - Math.min(1, k)) * 1.6); marca.roja.material.opacity = 0.25 + 0.5 * Math.min(1, k); marca.g.position.x += (yo.cabeza.x - marca.g.position.x) * suave(4, dt);
    // levanta el pincel y lo baja por la raya
    const f = k < 0.8 ? 0 : corta((k - 0.8) / 0.2, 0, 1); v2.set(-Math.sin(a), Math.cos(a), 0); v3.copy(marca.g.position).sub(p); c.manoM.copy(v3).addScaledVector(v2, -0.45).add(v4.set(0, 0, -0.35 - 0.25 * (1 - f))); c.filoM.copy(v2).add(v4.set(0, 0, 0.35 * f - 0.5 * (1 - f))).normalize();
    if (k >= 1) { v1.copy(marca.g.position).addScaledVector(v2, -0.62); v4.copy(marca.g.position).addScaledVector(v2, 0.62); const d = B.entreSegmentos(pincel.base, pincel.punta, v1, v4), px = pincel.punta.x - pincel.base.x, py = pincel.punta.y - pincel.base.y, l = Math.hypot(px, py), cruza = yo.plano || l < 0.12 || Math.abs((px * v2.y - py * v2.x) / l) > 0.5;
      marca.g.visible = false; c.van++; if (d < 0.36 && cruza) { c.parados++; son.choque(); B.salpicar(marca.g.position, [TURQUESA, ROJO, 0xffffff], 18, { fuerza: 0.9 }); vibra(mano(0), 1, 130); sumar(60, v3.copy(marca.g.position).add(v1.set(0, 0.35, -0.3)), '¡Parado!'); } else dano(marca.g.position.clone(), ROJO); if (j.estado !== 'juega') return; pasar(c.van >= R.golpes ? (c.parados * 2 >= R.golpes ? 'mareado' : 'vuelve') : 'pausa'); if (c.estado === 'mareado') { c.mareo = 0; c.tocado = 0; B.avisar('¡Ahora! ¡Pincelazos!', 2.4, '#8fe8dc'); son.premio(); } else if (c.estado === 'vuelve') son.risa(); }
  } else if (c.estado === 'pausa') { ir(yo.cabeza.x, cerca, 1); if (c.t > (j.nivel === 'suave' ? 0.7 : 0.4)) { pasar('golpea'); espadazo(); } }
  else if (c.estado === 'mareado') {
    c.filoM.set(0.5, -1, 0.2).normalize(); c.mareo -= dt; centroDe(c, v1); const alcance = yo.plano ? 1.25 : 0.72; if (c.mareo <= 0 && pincel.rapidez > 1.3 && B.entreSegmentos(pincel.base, pincel.punta, v1, v2.copy(v1).setY(1.31)) < alcance) { c.mareo = 0.34; c.tocado++; vibra(mano(0), 1, 90); herir(1, v3.copy(v1).add(v2.set(0, 0.1, 0.6))); if (j.estado !== 'juega') return; } if (c.tocado >= 3 || c.t > 3.6) pasar('vuelve');
  } else if (c.estado === 'vuelve') { if (ir(0, -6.2, 5)) { pasar('dispara'); c.quedan = 3 + Math.min(2, c.ronda); c.ronda++; c.pausa = 0; for (let i = 0; i < (j.nivel === 'suave' ? 1 : 2); i++) sacar(i ? 'e' : 's'); B.decir('¡Muy bien! Otra vez igual', 3, 2); } }
  if (c.estado === 'fuera') { c.g.rotation.x -= dt * 5; p.z -= dt * 7; p.y += dt * 3.5; c.g.scale.setScalar(Math.max(0.01, 1 - c.t * 0.7)); if (c.t > 1.4) { c.g.visible = false; c.pincel.ver(false); c.activo = false; } } else { c.g.rotation.set(0, Math.atan2(yo.cabeza.x - p.x, yo.cabeza.z - p.z), 0); c.g.scale.setScalar(1); p.y = 0; }
  const f = reloj.t * 9, mar = c.estado === 'mareado'; c.c.position.y = 1.3 + (anda ? Math.abs(Math.sin(f)) * 0.08 : Math.sin(reloj.t * 2) * 0.02); c.c.rotation.z = mar ? Math.sin(reloj.t * 5) * 0.2 : 0; c.c.scale.setScalar(0.62 * (1 + c.dano * 0.12)); c.pies.forEach((q, i) => { q.rotation.x = anda ? Math.sin(f + i * Math.PI) * 0.8 : 0; }); c.capa.rotation.x = 0.06 * Math.sin(reloj.t * 3) + (anda ? 0.16 : 0); c.estrellas.visible = mar; c.estrellas.rotation.y = reloj.t * 5;
  if (c.tajo > 0) { c.filoM.set(Math.sin(c.tajo * 6), 0.4, 1).normalize(); } c.mano.lerp(c.manoM, suave(14, dt)); c.filo.lerp(c.filoM, suave(16, dt)).normalize(); if (c.pincel.g.visible) c.pincel.poner(v1.copy(p).add(c.mano), c.filo, dt);
  c.vida.malla.visible = c.estado !== 'fuera'; c.vida.escribir(String(c.vidaN), (g, w, h) => { g.fillStyle = '#141a36'; g.beginPath(); g.roundRect(0, 20, w, h - 40, 40); g.fill(); g.fillStyle = '#ff3b5c'; g.beginPath(); g.roundRect(12, 32, Math.max(56, (w - 24) * c.vidaN / c.vidaT), h - 64, 28); g.fill(); });
}

// ---------- Un paso ----------
export function paso(dt) {
  const mP = mano(0); if (mP.viva) { pincel.poner(mP.pos, mP.filo, dt); if (pincel.rapidez > 3.4 && j.corta > 0.32) { j.corta = 0; son.corta(corta(pincel.rapidez / 7, 0.4, 1.3)); } j.corta += dt; } pincel.g.visible = mP.viva;
  j.t += dt; if (j.estado === 'juega') {
    j.invulnerable -= dt; const vivas = malas.filter((s) => s.estado !== 'fuera').length;
    if (cola.length) { j.salen -= dt; if (j.salen <= 0 && vivas < R.juntas) { sacar(cola.shift()); j.salen = 1.3; } } else if (!vivas && !capitan.activo) { j.espera -= dt; if (j.espera <= 0) { j.espera = 2.4; siguienteOla(); } }
    // dispara una cada vez, para que siempre se pueda parar
    j.cadencia -= dt; if (j.cadencia <= 0) { const l = malas.filter((s) => s.estado === 'quieta' && (s.k === 's' || s.k === 'r') && !s.carga); if (l.length && (!capitan.activo || capitan.estado === 'dispara')) { const s = de(l); s.carga = 0.001; s.rafaga = 0; son.carga(); j.cadencia = R.cadencia * (capitan.activo ? 1.8 : 1) * (0.8 + azar() * 0.4) * (s.k === 'r' ? 1.4 : 1); } }
    tirosPaso(dt, mP); levantar(dt);
  } else { j.fin += dt; B.moverTiros(dt); if (j.estado === 'gana' && j.fin < 3 && azar() < dt * 5) B.salpicar(v1.set((azar() - 0.5) * 5, 1.6 + azar() * 2, -4 - azar() * 4), VIVOS, 22, { fuerza: 1.5, tam: 1.8 }); if (j.fin > 3.4) { j.estado = j.estado === 'gana' ? 'ganado' : 'perdido'; } }
  malas = malas.filter((s) => moverSoldado(s, dt)); if (capitan.activo) moverCapitan(dt);
  const meta = j.estado === 'gana' || j.estado === 'ganado' ? 1 : corta(j.hecho / j.total, 0, 0.95); B.planeta.color += (meta - B.planeta.color) * suave(1.2, dt); B.planeta.g.rotation.y += dt * 0.01; luces.color.copy(GRIS).lerp(PINTADO, corta(B.planeta.color * 1.4, 0, 1)); pared.color.copy(APAGADA).lerp(VIVA, B.planeta.color);
  marcador.escribir([j.vidas, j.puntos, j.racha].join(), (g, w, h) => { g.fillStyle = 'rgba(16,20,48,.88)'; g.beginPath(); g.roundRect(0, 0, w, h, 46); g.fill(); for (let i = 0; i < R.vidas; i++) corazon(g, 74 + i * 96, 96, 42, i < j.vidas); g.textBaseline = 'alphabetic'; g.fillStyle = '#b9c4ee'; g.font = `700 44px ${B.LETRA}`; g.textAlign = 'left'; g.fillText('Puntos', 44, 190); g.textAlign = 'right'; g.fillText('Seguidas', w - 44, 190); g.fillStyle = '#ffc93d'; g.font = `800 92px ${B.LETRA}`; g.textAlign = 'left'; g.fillText(j.puntos, 40, 282); g.textAlign = 'right'; g.fillStyle = '#fff'; g.fillText(j.racha, w - 44, 282); });
}
export const pausa = (si) => { pincel.ver(!si); B.pompon.visible = !si; };
export const fuerzaMusica = () => (capitan.activo ? 2 : cola.length || malas.length ? 1 : 0);
export const resumen = () => [`${j.puntos} puntos`, `${j.devueltos} disparos devueltos`, `Mejor racha: ${j.mejor}`, j.tocado ? `Te han dado ${j.tocado} ${j.tocado === 1 ? 'vez' : 'veces'}` : '¡No te han tocado!'];
export const estrellas = () => (j.tocado <= 2 ? 3 : j.tocado <= 6 ? 2 : 1);
export const adornos = (m) => { marcador.malla.position.set(m ? 0.62 : 1.75, m ? 2.75 : 2.0, m ? -4.4 : -2.9); marcador.malla.rotation.y = m ? -0.1 : -0.5; B.pompon.casa.set(m ? -0.75 : -1.45, m ? 2.15 : 1.75, m ? -4 : -2.6); };
export const prueba = { get malas() { return malas; }, capitan, marca, sacar, entraCapitan, herir, pasar, get R() { return R; }, saltar(n) { malas.forEach(quitar); malas = []; cola = []; j.ola = n - 1; j.espera = 0; } };
