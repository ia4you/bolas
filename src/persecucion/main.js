// La persecución: conduces un coche de policía detrás de las bolas malas y tu compañera las atrapa con la red.
import '@fontsource/bricolage-grotesque/700.css'; import '@fontsource/bricolage-grotesque/800.css'; import '@fontsource/instrument-sans/400.css'; import '@fontsource/instrument-sans/600.css'; import './estilo.css';
import * as THREE from 'three';
import * as C from './camino.js';
import * as A from './coche.js';
import * as B from './bolas.js';
import { Bloque, rotulo, bocadillo, LETRA } from './piezas.js';
import { son, arrancar, pausar, coche as sonidoCoche } from './sonido.js';
import { ponerVuelta } from '../vuelta.js';
import { Mano } from '../manos.js';

THREE.ColorManagement.enabled = false;
const $ = (s) => document.querySelector(s), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), azar = (a, b) => a + Math.random() * (b - a), corta = THREE.MathUtils.clamp;
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; $('#escena').append(renderer.domElement);
const xr = renderer.xr; xr.enabled = true; xr.setReferenceSpaceType('local-floor'); xr.setFramebufferScaleFactor(1.1); xr.setFoveation(0.8);
const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(70, 1, 0.05, 900), todo = new THREE.Group(); escena.add(todo); todo.add(C.mundo, A.coche);
{ const h = new THREE.HemisphereLight(0xdfeaff, 0x2a3038, 2.2), k = new THREE.DirectionalLight(0xfff2dc, 2.2), l = new THREE.DirectionalLight(0x9fc0ff, 1.5); k.position.set(2, 6, 7); l.position.set(-5, 7, -9); todo.add(h, k, l, k.target, l.target); }
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const guardado = (() => { try { return JSON.parse(localStorage.getItem('persecucion')) || {}; } catch { return {}; } })(); const guardar = () => { try { localStorage.setItem('persecucion', JSON.stringify(guardado)); } catch { /* sin guardar */ } };

// ---------- Estado ----------
// estado: 'espera' (parado, a punto de salir), 'cuenta', 'juega', 'gana', 'pierde'
const j = { estado: 'espera', nivel: guardado.nivel || 1, puntos: 0, tiempo: 0, total: 3, cogidas: [], s: 0, d: 1.4, yr: 0, vel: 0, giro: 0, patina: 0, patinaLado: 1, frena: 0, red: 1, racha: 0, cuenta: 0, atropellos: 0, fallos: 0, acerca: 0 };
let malas = [], buenas = [], proyectiles = [], charcos = [], redes = [], volando = [], proximo = 3, blanco = null, tJuego = 0, animo = 0.5, animoHasta = 0, susto = 0;
const REGLAS = (n) => ({ total: Math.min(5, 2 + n), tiempo: 105 + Math.min(5, 2 + n) * 9, vel: 12 + Math.min(4, n * 0.6), cada: Math.max(2.4, 3.7 - n * 0.3), armas: n === 1 ? ['tierra', 'inocente', 'piedra', 'aceite', 'inocente'] : ['tierra', 'inocente', 'piedra', 'aceite', 'inocente', 'aceite', 'piedra'] });
let regla = REGLAS(j.nivel), turnoArma = 0;

// ---------- Cosas de la carretera ----------
const esferaG = new THREE.SphereGeometry(1, 14, 10), rocaG = new THREE.IcosahedronGeometry(0.24, 1); { const p = rocaG.attributes.position; for (let i = 0; i < p.count; i++) { const f = 1 + 0.22 * Math.sin(p.getX(i) * 31 + p.getY(i) * 17 + p.getZ(i) * 23); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); } rocaG.computeVertexNormals(); }
const matRoca = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, roughness: 0.9, flatShading: true }), matTierra = new THREE.MeshStandardMaterial({ color: 0x7a5232, roughness: 1 });
const tierraG = new Bloque().pon(esferaG, 0xffffff, [0, 0, 0], { esc: 0.26 }).pon(esferaG, 0xffffff, [0.2, 0.08, 0], { esc: 0.14 }).pon(esferaG, 0xffffff, [-0.16, 0.12, 0.1], { esc: 0.13 }).pon(esferaG, 0xffffff, [0, -0.2, -0.12], { esc: 0.12 }).geo();
const lienzo = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const aceiteTex = lienzo(256, (g) => { const b = (x, y, r) => { const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, 'rgba(8,8,14,1)'); d.addColorStop(0.86, 'rgba(8,8,14,.97)'); d.addColorStop(1, 'rgba(8,8,14,0)'); g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }; b(128, 128, 88); b(70, 110, 48); b(190, 160, 52); b(150, 66, 40); b(90, 190, 36); b(214, 92, 20); b(36, 160, 16); g.globalCompositeOperation = 'source-atop'; [['#7a5cff', 100, 100, 60], ['#2fd0c0', 150, 140, 52], ['#ff7eb6', 96, 160, 40]].forEach(([c, x, y, r]) => { g.strokeStyle = c; g.globalAlpha = 0.5; g.lineWidth = 7; g.beginPath(); g.ellipse(x, y, r, r * 0.6, 0.5, 0.4, 3.4); g.stroke(); }); });
const matAceite = new THREE.MeshBasicMaterial({ map: aceiteTex, transparent: true, depthWrite: false, fog: false }), charcoG = new THREE.PlaneGeometry(3, 3).rotateX(-Math.PI / 2);
const redTex = lienzo(128, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); for (let i = -1; i < 3; i++) { g.moveTo(i * 64, 0); g.lineTo(i * 64 + 128, 128); g.moveTo(i * 64 + 128, 0); g.lineTo(i * 64, 128); } g.stroke(); });
const matRed = new THREE.MeshBasicMaterial({ map: redTex, color: 0xf3ead0, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, fog: false }); redTex.repeat.set(9, 5);
const redAbierta = new THREE.SphereGeometry(1, 24, 8, 0, 6.2832, 0, 1.35), redCerrada = new THREE.SphereGeometry(1, 24, 14);
const mira = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.045, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, fog: false, depthTest: false })); mira.renderOrder = 9; mira.visible = false; C.mundo.add(mira);
const sombraTex = lienzo(64, (g) => { const d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(0,0,0,.6)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); }), sombraG = new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2), matSombra = new THREE.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false, fog: false });
const conSombra = (b) => { const m = new THREE.Mesh(sombraG, matSombra); m.position.y = 0.09; m.renderOrder = 4; b.g.add(m); return b; };
const chispaG = new THREE.IcosahedronGeometry(0.09, 0); let chispas = [];
function salpicar(p, color, n = 12, f = 4) { for (let i = 0; i < n && chispas.length < 60; i++) { const m = new THREE.Mesh(chispaG, new THREE.MeshBasicMaterial({ color, fog: false })); m.position.copy(p); C.mundo.add(m); chispas.push({ m, v: V(azar(-1, 1), azar(0.4, 1.5), azar(-1, 1)).multiplyScalar(f), t: 0 }); } }
const poner = (o, s, d, y = 0) => { C.sitio(s, d, y, o.position); o.rotation.y = -C.angulo(s); };
const vibra = (f, ms) => manos.forEach((m) => m.fuente?.gamepad?.hapticActuators?.[0]?.pulse?.(f, ms)?.catch?.(() => {}));
const sentir = (a, seg, su = 0) => { animo = a; animoHasta = tJuego + seg; susto = su; };
// Carteles que flotan un momento sobre la carretera: +100, −50…
let flotan = []; function flotar(texto, p, color) { const r = rotulo(512, 200, 2.2); r.escribir('x', (g, w, h) => bocadillo(g, w, h, texto, { fondo: color, tinta: '#10151c', tam: 104 })); r.malla.position.copy(p); C.mundo.add(r.malla); flotan.push({ r, t: 0 }); }

// ---------- Partida ----------
function vaciar() { [...malas, ...buenas].forEach((b) => C.mundo.remove(b.g)); [...proyectiles, ...charcos, ...redes, ...chispas].forEach((x) => C.mundo.remove(x.m)); flotan.forEach((f) => C.mundo.remove(f.r.malla)); volando.forEach((v) => todo.remove(v.g)); malas = []; buenas = []; proyectiles = []; charcos = []; redes = []; chispas = []; flotan = []; volando = []; }
function preparar() {
  vaciar(); A.soltarPresas(); A.limpio(); regla = REGLAS(j.nivel); C.trazar(j.nivel); C.rehacer(); C.borrar(0.14); A.volante.parent && 0;
  Object.assign(j, { puntos: 0, tiempo: regla.tiempo, total: regla.total, cogidas: [], s: 0, d: 1.4, yr: 0, vel: 0, giro: 0, patina: 0, frena: 0, red: 1, racha: 0, atropellos: 0, fallos: 0, acerca: 0, fin: 0, parado: 0 }); proximo = 5; turnoArma = 0; blanco = null;
  for (let i = 0; i < j.total; i++) { const b = conSombra(B.crear(true, i)); Object.assign(b, { h: 9 + i * 3.6, d: [-1.3, 1.5, 0.1, -2, 2][i], base: i, burla: azar(3, 9) }); C.mundo.add(b.g); malas.push(b); }
}
function empezar() { arrancar(); if (j.estado === 'juega' || j.estado === 'cuenta') return; if (j.estado === 'gana') j.nivel++; if (j.estado !== 'espera') preparar(); j.estado = 'cuenta'; j.cuenta = 3.2; ocultar(); }
function acabar(gana) {
  j.estado = gana ? 'gana' : 'pierde'; j.espera = tJuego + 1.2; blanco = null; mira.visible = false; if (A.sucio()) A.limpio();
  if (gana) { j.puntos += Math.ceil(j.tiempo) * 2; const e = 1 + (j.atropellos === 0 ? 1 : 0) + (j.tiempo > regla.tiempo * 0.3 ? 1 : 0); guardado.nivel = Math.max(guardado.nivel || 1, j.nivel + 1); guardado.record = Math.max(guardado.record || 0, j.puntos); guardar(); son.gana(); sentir(1, 99); A.decir('¡Las tenemos a todas!', 5, 5); mostrar('¡Todas atrapadas!', `${j.puntos} puntos`, e, 'Siguiente nivel'); }
  else { son.pierde(); sentir(-0.7, 99); A.decir('¡Se nos han escapado!', 5, 5); mostrar('¡Se han escapado!', `Atrapaste ${j.cogidas.length} de ${j.total} · ${j.puntos} puntos`, 0, 'Otra vez'); }
}
// Cartel grande sobre el capó
const cartel = rotulo(1100, 620, 1.9); cartel.malla.position.set(-0.2, 1.95, -1.9); cartel.malla.visible = false; todo.add(cartel.malla); cartel.malla.material.depthTest = false; cartel.malla.renderOrder = 30;
function mostrar(titulo, sub, estrellas, accion, lineas = []) {
  cartel.malla.visible = true; $('#final').hidden = xr.isPresenting; $('#final h2').textContent = titulo; $('#final p').textContent = sub; $('#final button').textContent = accion; $('#final .estrellas').textContent = estrellas ? '★'.repeat(estrellas) + '☆'.repeat(3 - estrellas) : ''; cartel.malla.visible = xr.isPresenting;
  cartel.escribir([titulo, sub, accion, lineas.join()].join(), (g, w, h) => {
    g.fillStyle = 'rgba(12,20,32,.93)'; g.beginPath(); g.roundRect(0, 0, w, h, 56); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = `800 92px ${LETRA}`; g.fillText(titulo, w / 2, 96);
    if (estrellas) { g.font = `800 120px ${LETRA}`; [0, 1, 2].forEach((i) => { g.fillStyle = i < estrellas ? '#ffcf3f' : '#33445c'; estrella(g, w / 2 + (i - 1) * 150, 236, 58); }); }
    g.fillStyle = '#c6d5e6'; g.font = `700 ${lineas.length ? 42 : 48}px ${LETRA}`; if (lineas.length) { g.textAlign = 'left'; lineas.forEach((l, i) => g.fillText(l, 64, 182 + i * 62)); g.textAlign = 'center'; } else g.fillText(sub, w / 2, estrellas ? 372 : 260);
    g.fillStyle = '#e8362f'; g.beginPath(); g.roundRect(70, h - 142, w - 140, 104, 52); g.fill(); g.fillStyle = '#fff'; g.font = `800 50px ${LETRA}`; g.fillText('Aprieta el gatillo: ' + accion.toLowerCase(), w / 2, h - 88);
  });
}
function estrella(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }
const ocultar = () => { cartel.malla.visible = false; $('#final').hidden = true; };
const bienvenida = () => mostrar('La persecución', '', 0, 'arrancar', ['Gatillo derecho: acelera. Izquierdo: frena.', 'Botón lateral: agarra el volante y gira.', 'Círculo verde: botón A, y Nina lanza la red.', 'No toques las bolas blancas: quitan puntos.', '¿Cristal sucio? Pasa la mano por delante.']);

// ---------- La red ----------
function pedirRed() {
  if (j.estado !== 'juega') { if (j.estado !== 'cuenta' && !(tJuego < j.espera)) empezar(); return; }
  if (j.red < 1) { son.bocina(); return; }
  j.red = 0; A.lanzarBrazo(); son.red(); vibra(0.5, 90);
  // va hacia donde apunta el coche: cae sobre lo primero que encuentre
  const m = new THREE.Mesh(redAbierta, matRed); m.rotation.order = 'YXZ'; C.mundo.add(m); const lejos = blanco ? blanco.h : 13; redes.push({ m, t: 0, dur: 0.38 + lejos * 0.017, h1: lejos, d0: j.d + 0.3, d1: j.d + Math.sin(j.yr) * lejos * 0.45, s0: j.s });
}
function caeRed(r) {
  const d = r.d1, s = j.s + r.h1; let mejor = null; for (const b of malas) if (!b.presa && Math.abs(b.d - d) < 1.45 && Math.abs(b.h - r.h1) < 3.2 && (!mejor || Math.abs(b.d - d) < Math.abs(mejor.d - d))) mejor = b;
  const ino = buenas.find((b) => !b.fuera && Math.abs(b.d - d) < 1 && b.s > j.s + 2 && b.s < s + 1.5);
  if (ino && !(mejor && Math.abs(mejor.d - d) < 0.7)) { ino.red = new THREE.Mesh(redCerrada, matRed); ino.red.scale.setScalar(0.66); ino.red.position.y = 0.8; ino.g.add(ino.red); restar(ino, '¡Esa es buena! −50'); A.decir('¡Uy, esa era inocente!', 2.4, 4); return; }
  if (!mejor) { j.fallos++; j.racha = 0; son.falla(); sentir(-0.3, 1.4); A.decir(['¡Casi! Ponte justo detrás', '¡Por poco!', '¡Se ha apartado!'][Math.floor(azar(0, 3))], 1.8, 2); const m = r.m.clone(); C.mundo.add(m); proyectiles.push({ m, tipo: 'redsuelta', t: 0, dur: 1.2 }); return; }
  // ¡atrapada!
  mejor.presa = true; j.racha++; const gana = 100 + (j.racha - 1) * 25; j.puntos += gana; j.cogidas.push('#' + mejor.color.getHexString()); son.atrapa(); vibra(0.9, 220); sentir(1, 2.4, 0.2); A.decir(j.racha > 2 ? '¡Qué racha!' : ['¡La tengo!', '¡Al bote!', '¡Buena, agente!'][Math.floor(azar(0, 3))], 2.2, 4);
  const p = C.sitio(j.s + mejor.h, mejor.d, 1.1); flotar('+' + gana, p.clone().setY(2.6), '#8df0a8'); salpicar(p, mejor.color, 16, 4); C.pintar(mejor.color, 0.14 + 0.86 * j.cogidas.length / j.total);
  malas = malas.filter((b) => b !== mejor); const g = mejor.g, n = new THREE.Mesh(redCerrada, matRed); n.scale.setScalar(0.68); n.position.y = 0.86; g.add(n); todo.updateMatrixWorld(true); A.coche.attach(g); volando.push({ g, b: mejor, t: 0, de: g.position.clone(), a: A.hueco(j.cogidas.length - 1), q: g.quaternion.clone() });
  j.acerca = 0; if (!malas.length) j.fin = 1.6; // las que quedan salen disparadas
}
function restar(b, texto) { b.fuera = true; b.tf = 0; b.lado = Math.sign(b.d - j.d) || 1; j.puntos = Math.max(0, j.puntos - 50); j.racha = 0; j.atropellos++; son.boing(); vibra(0.8, 160); sentir(-0.6, 2, 0.8); flotar(texto || '−50', C.sitio(b.s, b.d, 2.4), '#ff9d92'); }

// ---------- Cómo se defienden ----------
function defenderse() {
  const de = malas.filter((b) => !b.presa && b.h > 7.5); if (!de.length) return; const b = de[Math.floor(Math.random() * de.length)], tipo = regla.armas[turnoArma++ % regla.armas.length]; b.gesto = 0.6;
  if (tipo === 'inocente') { if (buenas.length > 3) return; const x = conSombra(B.crear(false, Math.floor(azar(0, 4)))); Object.assign(x, { s: j.s + b.h + 1, d: corta(b.d + azar(-0.4, 0.4), -2.5, 2.5), nace: 0 }); C.mundo.add(x.g); buenas.push(x); if (Math.random() < 0.6) A.decir('¡Cuidado, una inocente!', 1.8, 3); return; }
  if (tipo === 'aceite') { const m = new THREE.Mesh(charcoG, matAceite); m.renderOrder = 4; const c = { m, s: j.s + b.h - 0.6, d: b.d, t: 0 }; poner(m, c.s, c.d, 0.09); m.scale.setScalar(0.1); C.mundo.add(m); charcos.push(c); son.aceite(); if (Math.random() < 0.7) A.decir('¡Aceite! ¡Esquívalo!', 1.8, 3); return; }
  const m = new THREE.Mesh(tipo === 'piedra' ? rocaG : tierraG, tipo === 'piedra' ? matRoca : matTierra); C.mundo.add(m); son.lanza(); proyectiles.push({ m, tipo, t: 0, dur: tipo === 'piedra' ? 1.55 : 1.35, h0: b.h, d0: b.d, d1: j.d + azar(-0.5, 0.5) }); if (Math.random() < 0.6) A.decir(tipo === 'piedra' ? '¡Una piedra! ¡Apártate!' : '¡Nos tiran tierra!', 1.6, 3);
}

// ---------- Mandos y manos ----------
const modelos = { left: new Mano('left'), right: new Mano('right') }; escena.add(modelos.left.raiz, modelos.right.raiz);
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), v1 = V(), v2 = V(), eu = new THREE.Euler();
const manos = [0, 1].map((i) => {
  const m = { i, fuente: null, ctrl: xr.getController(i), agarre: xr.getControllerGrip(i), dedos: xr.getHand(i), punto: V(), local: V(), aprieta: new Set(), volante: false, ang: 0, dentro: false }; escena.add(m.ctrl, m.agarre, m.dedos);
  m.ctrl.addEventListener('connected', (e) => { m.fuente = e.data; }); m.ctrl.addEventListener('disconnected', () => { m.fuente = null; m.aprieta.clear(); m.volante = false; });
  for (const t of ['select', 'squeeze']) { m.ctrl.addEventListener(t + 'start', () => { m.aprieta.add(t); apretar(m, t); }); m.ctrl.addEventListener(t + 'end', () => { m.aprieta.delete(t); if (!m.aprieta.size || t === m.con) m.volante = false; }); }
  return m;
});
const anguloEn = (m) => Math.atan2(m.local.x, m.local.y);
function apretar(m, t) {
  arrancar(); const conMando = !m.fuente?.hand; if (conMando && t === 'select') { if (j.estado !== 'juega' && j.estado !== 'cuenta') pedirRed(); return; } // el gatillo es el pedal
  const cerca = m.local.length() < 0.34 && m.local.length() > 0.05;
  if (!m.volante && cerca && (j.estado === 'juega' || j.estado === 'cuenta' || t === 'squeeze')) { m.volante = true; m.con = t; m.ang = anguloEn(m); return; }
  if (t === 'select') pedirRed(); // sin mandos, pellizcar pide la red
}
function leerManos(dt) {
  let giro = 0, n = 0, palo = 0, gas = 0, freno = 0, sinMandos = true; const solo = manos.filter((m) => m.fuente).length === 1;
  for (const m of manos) {
    if (!m.fuente) continue; const mo = modelos[m.fuente.handedness] || modelos.right, s = m.fuente.handedness === 'left' ? 1 : -1; let vista;
    if (m.fuente.hand) { vista = m.dedos.visible; mo.raiz.visible = vista; if (!vista) continue; mo.seguir(m.dedos.joints); const a = m.dedos.joints['middle-finger-phalanx-proximal']; if (a) m.punto.copy(a.position); }
    else { vista = m.agarre.visible; mo.raiz.visible = vista; if (!vista) continue; m.ctrl.getWorldQuaternion(q1); q2.copy(q1).multiply(q3.setFromEuler(eu.set(-0.3, 0, s * 0.75, 'XYZ'))); m.agarre.getWorldPosition(v1); m.punto.set(-s * 0.008, -0.03, -0.03).applyQuaternion(q2).add(v1); const e = m.fuente.gamepad?.axes; if (e && Math.abs(e[2] || 0) > 0.15) palo = e[2]; const b = m.fuente.gamepad?.buttons, pedal = b?.[0]?.value || 0; sinMandos = false; if (s < 0 || solo) gas = Math.max(gas, pedal); else freno = Math.max(freno, pedal); if (e && e[3] < -0.5) gas = 1; if (e && e[3] > 0.6) freno = 1; const x = !!(b?.[4]?.pressed || b?.[5]?.pressed); if (x && !m.x) pedirRed(); m.x = x; }
    A.volante.worldToLocal(m.local.copy(m.punto));
    if (m.volante) { let a = anguloEn(m), d = a - m.ang; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; m.ang = a; giro += d; n++; if (m.local.length() > 0.55) m.volante = false; }
    if (!m.fuente.hand) {
      if (m.volante) { // la mano se queda pegada al aro
        v2.set(Math.sin(m.ang), Math.cos(m.ang), 0).multiplyScalar(A.RV); A.volante.localToWorld(v2); v1.set(-s * 0.008, -0.062, -0.042).applyQuaternion(q2).negate().add(v2).add(v1.clone().set(0, 0.012, 0.07).applyQuaternion(q2)); mo.postura('punyo', v1, q2, dt);
      } else { v2.set(0, 0.012, 0.07).applyQuaternion(q2).add(v1); mo.postura(m.aprieta.has('squeeze') ? 'punyo' : m.local.length() < 0.12 ? 'senyala' : A.sucio() ? 'abierta' : 'relajada', v2, q2, dt); }
    }
    // tocar el botón del centro con el dedo
    A.botonRed.worldToLocal(v1.copy(mo.punta)); const toca = !m.volante && Math.hypot(v1.x, v1.y) < 0.055 && v1.z < 0.03 && v1.z > -0.06; if (toca && !m.dentro) { pedirRed(); hundido = 0.15; } m.dentro = toca;
    if (!m.volante) { A.coche.worldToLocal(v1.copy(m.punto)); if (A.frotar(m.i, v1, ojosLocal) && Math.random() < 0.08) son.limpia(); }
  }
  j.mandos = !sinMandos; j.gas = sinMandos ? 1 : gas; j.freno = freno;
  if (n) j.vol = corta((j.vol || 0) + giro / n, -2, 2); else if (palo) j.vol += (palo * 1.3 - j.vol) * Math.min(1, dt * 6); else j.vol *= Math.exp(-dt * 3.2);
}
let hundido = 0; const ojosLocal = A.OJOS.clone(), OBJ = V();

// ---------- Sin gafas: teclado, ratón o dedo ----------
const tecla = new Set(); addEventListener('keydown', (e) => { if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'a', 'd', 's'].includes(e.key)) tecla.add(e.key); if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !document.activeElement?.closest?.('button')) { e.preventDefault(); if (jugando2D) pedirRed(); } }); addEventListener('keyup', (e) => tecla.delete(e.key)); addEventListener('blur', () => tecla.clear());
let dedo = null, jugando2D = false; const lz = renderer.domElement; lz.addEventListener('pointerdown', (e) => { dedo = { id: e.pointerId, x: e.clientX, v: j.vol || 0 }; lz.setPointerCapture(e.pointerId); }); lz.addEventListener('pointermove', (e) => { if (!dedo || e.pointerId !== dedo.id) return; dedo.g = corta(dedo.v + (e.clientX - dedo.x) / Math.min(innerWidth, 700) * 4.5, -1.6, 1.6); if (A.sucio()) { v1.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, 0.5).unproject(camara); A.coche.worldToLocal(v1); v1.sub(ojosLocal).normalize().multiplyScalar(0.5).add(ojosLocal); A.frotar(2, v1, ojosLocal); } }); for (const n of ['pointerup', 'pointercancel']) lz.addEventListener(n, () => { dedo = null; });
function leerTeclas(dt) { j.mandos = false; j.gas = 1; j.freno = tecla.has('ArrowDown') || tecla.has('s') ? 1 : 0; const k = (tecla.has('ArrowRight') || tecla.has('d') ? 1 : 0) - (tecla.has('ArrowLeft') || tecla.has('a') ? 1 : 0); if (dedo && dedo.g != null) j.vol += (dedo.g - j.vol) * Math.min(1, dt * 14); else j.vol = k ? corta((j.vol || 0) + k * dt * 4.5, -1.3, 1.3) : (j.vol || 0) * Math.exp(-dt * 5); }

// ---------- Un paso del juego ----------
function conducir(dt) {
  const va = j.estado === 'juega', hierba = Math.abs(j.d) > C.MEDIA - 0.7; j.giro = corta((j.vol || 0) / 1.25, -1, 1);
  // sin acelerar, el coche se deja llevar; el freno casi lo para
  let quiere = va ? regla.vel * (0.3 + 0.75 * (j.gas || 0)) * (1 - 0.85 * (j.freno || 0)) : j.estado === 'gana' ? 5 : 0; if (hierba) quiere *= 0.62; if (j.frena > 0) { j.frena -= dt; quiere *= 0.55; } j.vel += (quiere - j.vel) * Math.min(1, dt * (quiere > j.vel ? 1.1 : j.freno > 0.1 || j.frena > 0 || hierba ? 2.2 : 0.7));
  let meta = j.giro * 0.34; if (j.patina > 0) { j.patina -= dt; meta = meta * 0.25 + Math.sin((1.6 - j.patina) * 7) * (quieto ? 0.05 : 0.2) * j.patinaLado; j.d += j.patinaLado * dt * 1.9 * Math.min(1, j.patina); }
  j.yr += (meta - j.yr) * Math.min(1, dt * 4.5); const k = C.curva(j.s); j.d += Math.sin(j.yr) * j.vel * dt * 1.15 - k * j.vel * j.vel * 0.2 * dt; j.d = corta(j.d, -4.1, 4.1); j.s += j.vel * dt * Math.cos(j.yr); if (hierba && va && Math.random() < dt * 9) vibra(0.2, 40);
}
function colocarMundo() { const a = C.angulo(j.s) + j.yr; C.sitio(j.s, j.d, 0, OBJ); C.mundo.matrix.compose(OBJ, q1.setFromAxisAngle(v1.set(0, 1, 0), -a), v2.set(1, 1, 1)).invert(); C.mundo.matrixWorldNeedsUpdate = true; C.u.uAlCoche.value.copy(todo.matrixWorld).invert(); }
function moverMalas(dt, t) {
  blanco = null; let mejor = 9;
  const deprisa = j.vel > regla.vel * 0.72; j.acerca = j.estado === 'juega' && deprisa && j.patina <= 0 && j.frena <= 0 && Math.abs(j.d) < C.MEDIA - 0.5 ? Math.min(1, j.acerca + dt / (10 + Math.min(5, j.nivel))) : Math.max(0, j.acerca - dt / (deprisa ? 3 : 5));
  malas.forEach((b, i) => {
    const lejos = 21 + i * 4, cerca = 8.4 + i * 4.2, h = lejos + (cerca - lejos) * j.acerca + Math.sin(t * 0.7 + b.fase) * 1.8; b.h += ((j.estado === 'espera' || j.estado === 'cuenta' ? 9 + i * 2.6 : j.estado === 'pierde' ? 90 : h) - b.h) * Math.min(1, dt * 0.7);
    // se mueven de lado a lado sin pisarse, y a veces cambian de carril de golpe
    b.meta = 1.05 * Math.sin(t * (0.45 + b.base * 0.07) + b.fase) + [-1.1, 1.1, 0, -1.5, 1.5][b.base]; for (const o of malas) if (o !== b && Math.abs(o.h - b.h) < 1.6 && Math.abs(o.d - b.d) < 1.3) b.meta += Math.sign(b.d - o.d || b.base - o.base) * 1.2; b.d += (corta(b.meta, -2.5, 2.5) - b.d) * Math.min(1, dt * 1.4);
    poner(b.g, j.s + b.h, b.d); const vivo = j.estado === 'juega' || j.estado === 'pierde'; b.gesto = Math.max(0, (b.gesto || 0) - dt); B.correr(b, t, vivo ? 13 : 5, vivo ? 0.12 : 0.05); b.piso.rotation.x = -b.gesto * 0.7; // miran hacia atrás todo el rato, para burlarse
    if (j.estado !== 'juega') return; const linea = j.d + Math.sin(j.yr) * b.h * 0.45, e = Math.abs(b.d - linea); if (b.h < 12.5 && e < mejor && e < 3.2) { mejor = e; blanco = b; }
  });
  mira.visible = !!blanco && j.red >= 1; if (blanco) { C.sitio(j.s + blanco.h, blanco.d, 0.86, mira.position); mira.rotation.y = -C.angulo(j.s + blanco.h); const ok = mejor < 1.2; mira.material.color.setHex(ok ? 0x6dff9a : 0xffd34d); mira.scale.setScalar(ok ? 1 + 0.06 * Math.sin(t * 12) : 1.15); if (ok && !blanco.avisada && j.red >= 1) { blanco.avisada = t; A.decir(j.mandos ? '¡Ahora! ¡Botón A!' : '¡Ahora! ¡Pide la red!', 1.8, 3); } if (blanco.avisada && t - blanco.avisada > 7) blanco.avisada = 0; j.listo = ok && j.red >= 1; } else j.listo = false;
}
function moverCosas(dt, t) {
  buenas = buenas.filter((b) => {
    b.nace = Math.min(1, b.nace + dt * 3); b.g.scale.setScalar(b.nace);
    if (b.fuera) { b.tf += dt; poner(b.g, b.s + b.tf * 9, b.d + b.lado * b.tf * 6, Math.max(0, b.tf * 7 - b.tf * b.tf * 5)); b.g.rotation.z = b.tf * 5 * b.lado; if (b.tf > 1.5) { C.mundo.remove(b.g); return false; } return true; }
    poner(b.g, b.s, b.d); B.correr(b, t, 9, 0.16); const ds = b.s - j.s; if (ds < 16 && ds > 3 && !b.grita) { b.grita = true; if (Math.random() < 0.5) flotar('¡Socorro!', b.g.position.clone().setY(2.1), '#ffffff'); }
    if (ds < 2.7 && ds > -1 && Math.abs(b.d - j.d) < 1.32) { restar(b); A.decir('¡Esa era de las buenas!', 2.2, 4); return true; }
    if (ds < -4) { C.mundo.remove(b.g); if (j.estado === 'juega') { j.puntos += 10; } return false; } return true;
  });
  charcos = charcos.filter((c) => { c.t += dt; c.m.scale.setScalar(Math.min(1, 0.1 + c.t * 3)); const ds = c.s - j.s; if (!c.pisado && ds < 1.6 && ds > -0.6 && Math.abs(c.d - j.d) < 1.65) { c.pisado = true; j.patina = 1.6; j.patinaLado = Math.random() < 0.5 ? -1 : 1; if (Math.abs(j.d) > 1.6) j.patinaLado = -Math.sign(j.d); son.derrape(); vibra(0.7, 500); sentir(-0.3, 1.8, 1); A.decir('¡Que derrapamos!', 1.8, 4); } if (ds < -5) { C.mundo.remove(c.m); return false; } return true; });
  proyectiles = proyectiles.filter((p) => {
    p.t += dt; const f = p.t / p.dur; if (p.tipo === 'redsuelta') { p.m.position.y = Math.max(0.1, p.m.position.y - dt * 2); p.m.scale.y = Math.max(0.05, p.m.scale.y - dt * 2); if (f >= 1) { C.mundo.remove(p.m); return false; } return true; }
    if (f < 1) { const h = p.h0 + (0.4 - p.h0) * f; C.sitio(j.s + h, p.d0 + (p.d1 - p.d0) * f, 1.3 + 0.1 * f + 8.2 * f * (1 - f) * (p.h0 / 20), p.m.position); p.m.rotation.set(p.t * 7, p.t * 5, 0); return true; }
    const e = Math.abs(p.d1 - j.d); C.mundo.remove(p.m); if (e < (p.tipo === 'piedra' ? 1.0 : 1.3) && j.estado === 'juega') { if (p.tipo === 'piedra') { A.romper(); son.piedra(); j.frena = 1.3; j.puntos = Math.max(0, j.puntos - 10); vibra(1, 250); sentir(-0.4, 1.6, 1); A.decir('¡Ay, el cristal!', 1.8, 4); } else { A.ensuciar(t); son.tierra(); vibra(0.6, 200); sentir(-0.2, 1.8, 0.9); A.decir('¡Límpialo con la mano!', 2.4, 4); } } else if (j.estado === 'juega') j.puntos += 5; return false;
  });
  redes = redes.filter((r) => { r.t += dt; const f = Math.min(1, r.t / r.dur), h = 0.6 + (r.h1 - 0.6) * f; C.sitio(j.s + h, r.d0 + (r.d1 - r.d0) * f, 1.45 + 3.2 * f * (1 - f) - 0.5 * f, r.m.position); const e = 0.12 + 0.95 * Math.min(1, f * 1.5); r.m.scale.set(e, e * 0.6, e); r.m.rotation.set(-1.2 + f * 0.9, t * 9, 0); if (f >= 1) { caeRed(r); C.mundo.remove(r.m); return false; } return true; });
  volando = volando.filter((v) => { v.t += dt; const f = Math.min(1, Math.max(0, v.t - 0.45) / 0.9), e = f * f * (3 - 2 * f); v.g.position.lerpVectors(v.de, v.a, e); v.g.position.y += 2.2 * e * (1 - e) * 2; v.g.scale.setScalar(1 + (0.1 - 1) * e); v.b.piso.rotation.z = Math.sin(v.t * 22) * 0.25 * (1 - e); if (f >= 1) { A.encerrar(v.g); return false; } return true; });
  chispas = chispas.filter((c) => { c.t += dt; c.v.y -= 9 * dt; c.m.position.addScaledVector(c.v, dt); c.m.scale.setScalar(Math.max(0.01, 1 - c.t)); if (c.t > 1) { C.mundo.remove(c.m); c.m.material.dispose(); return false; } return true; });
  flotan = flotan.filter((f) => { f.t += dt; f.r.malla.position.y += dt * 0.9; f.r.malla.rotation.y = -C.angulo(j.s) - j.yr; f.r.malla.material.opacity = Math.min(1, 2.2 - f.t * 1.4); if (f.t > 1.55) { C.mundo.remove(f.r.malla); f.r.malla.material.map.dispose(); f.r.malla.material.dispose(); return false; } return true; });
}
function paso(dt) {
  tJuego += dt; const t = tJuego;
  if (xr.isPresenting) leerManos(dt); else leerTeclas(dt);
  if (j.estado === 'cuenta') { const a = Math.ceil(j.cuenta); j.cuenta -= dt; const b = Math.ceil(j.cuenta); if (b !== a) { if (b > 0) { son.cuenta(false); A.decir(String(b), 0.95, 9); } else { son.cuenta(true); j.estado = 'juega'; A.decir('¡A por ellas!', 1.6, 9); sentir(1, 1.4); } } }
  if (j.estado === 'juega') { const antes = Math.ceil(j.tiempo); j.tiempo -= dt; if (j.tiempo < 10 && Math.ceil(j.tiempo) !== antes) son.cuenta(false); if (malas.length && j.tiempo <= 0) { j.tiempo = 0; acabar(false); } if (j.fin > 0 && (j.fin -= dt) <= 0) acabar(true); j.parado = (j.gas || 0) < 0.15 ? (j.parado || 0) + dt : 0; if (j.parado > 2) { j.parado = -4; A.decir('¡Acelera! Gatillo derecho', 2.6, 5); } proximo -= dt; if (malas.length && proximo <= 0) { proximo = regla.cada * azar(0.75, 1.3); defenderse(); } j.red = Math.min(1, j.red + dt / 2.2); }
  conducir(dt); colocarMundo(); C.mover(j.s, OBJ, t); C.moverOla(dt); moverMalas(dt, t); moverCosas(dt, t);
  hundido = Math.max(0, hundido - dt); A.girarVolante(j.vol || 0, hundido > 0, j.listo); A.mover(dt, t, son); A.sirena(t, j.estado === 'juega' || j.estado === 'cuenta', C.u.uSirena.value);
  A.marcar({ puntos: j.puntos, tiempo: Math.ceil(j.tiempo), total: j.total, cogidas: j.cogidas, nivel: j.nivel, red: j.red, kmh: Math.round(j.vel * 6) });
  if (blanco) { C.sitio(j.s + blanco.h, blanco.d, 0.9, v1); v1.applyMatrix4(C.mundo.matrix); } else v1.set(0.2, 1.1, -12); if (t > animoHasta) { animo += (0.45 - animo) * Math.min(1, dt * 3); susto = Math.max(0, susto - dt * 2); }
  A.moverCompa(dt, t, { mira: j.estado === 'juega' && t > animoHasta - 0.6 ? v1.clone() : null, animo, susto, ojos: ojosLocal }); sonidoCoche(j.vel, t, j.estado === 'juega', j.estado === 'juega' || j.estado === 'cuenta' || j.vel > 1);
}

// ---------- Bucle, gafas y pantalla ----------
let ultimo = 0, colocar = 0, lento = 0, ligereza = 0;
function calibrar(pose) { const { position: p, orientation: o } = pose.transform; q1.copy(o); v1.set(0, 0, -1).applyQuaternion(q1).setY(0).normalize(); const a = Math.atan2(-v1.x, -v1.z); todo.rotation.y = a; v2.copy(A.OJOS).applyAxisAngle(v1.set(0, 1, 0), a); todo.position.set(p.x - v2.x, p.y - v2.y, p.z - v2.z); todo.updateMatrixWorld(true); }
ponerVuelta(escena, renderer);
renderer.setAnimationLoop((now, cuadro) => {
  const dt = Math.min(0.05, (now - ultimo) / 1000 || 0.016); ultimo = now;
  if (xr.isPresenting && cuadro) { const pose = cuadro.getViewerPose(xr.getReferenceSpace()); if (!pose) return; if (colocar && !--colocar) calibrar(pose); A.coche.worldToLocal(ojosLocal.copy(pose.transform.position)); lento += ((dt > 0.0175 && dt < 0.05 ? 1 : 0) - lento) * Math.min(1, dt / 2.5); if (lento > 0.5 && ligereza < 2 && !colocar) { lento = 0; ligereza++; if (ligereza === 1) xr.setFoveation(1); else C.aligerar(); } }
  else if (!document.hidden) { ojosLocal.copy(A.OJOS); if (camara.aspect > 1) { camara.position.copy(A.OJOS); camara.lookAt(-0.12, 1.2, -2.2); } else { camara.position.set(-0.12, 1.66, 1.5); camara.lookAt(0.02, 1.22, -1.6); } }
  paso(dt); renderer.render(escena, camara);
});
function medir() { if (xr.isPresenting) return; const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(w, h); camara.aspect = w / h; camara.fov = w > h ? 68 : 88; camara.updateProjectionMatrix(); } addEventListener('resize', medir);
C.crearBosque(); preparar(); medir();
$('#record').textContent = guardado.record ? `Tu récord: ${guardado.record} puntos · vas por el nivel ${guardado.nivel}` : '';
$('#aqui').addEventListener('click', () => { document.body.classList.add('jugando'); jugando2D = true; todo.position.set(0, 0, 0); todo.rotation.y = 0; todo.updateMatrixWorld(true); empezar(); });
$('#red').addEventListener('click', () => pedirRed()); $('#final button').addEventListener('click', () => empezar()); $('#salir').addEventListener('click', () => { document.body.classList.remove('jugando'); jugando2D = false; j.estado = 'espera'; ocultar(); preparar(); });
const boton = $('#gafas'); navigator.xr?.isSessionSupported?.('immersive-vr').then((si) => { if (si) boton.hidden = false; else $('#sin').hidden = false; }).catch(() => { $('#sin').hidden = false; }); if (!navigator.xr) $('#sin').hidden = false;
boton.addEventListener('click', async () => {
  arrancar(); boton.disabled = true; try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] }); await Promise.allSettled(['700', '800'].map((w) => document.fonts.load(w + ' 40px "Bricolage Grotesque"')));
    s.addEventListener('end', () => { colocar = 0; todo.position.set(0, 0, 0); todo.rotation.y = 0; todo.updateMatrixWorld(true); j.estado = 'espera'; ocultar(); preparar(); boton.disabled = false; Object.values(modelos).forEach((m) => { m.raiz.visible = false; }); setTimeout(medir, 100); }); s.addEventListener('visibilitychange', () => pausar(s.visibilityState === 'hidden'));
    colocar = 12; await xr.setSession(s); xr.getReferenceSpace().addEventListener('reset', () => { colocar = 5; }); j.estado = 'espera'; preparar(); bienvenida(); $('#final').hidden = true;
  } catch (e) { console.warn(e); boton.disabled = false; $('#sin').hidden = false; $('#sin').textContent = 'No he podido entrar en las gafas. Prueba otra vez.'; }
});
document.addEventListener('visibilitychange', () => { if (!xr.isPresenting) pausar(document.hidden); });
if (new URLSearchParams(location.search).has('prueba')) window.prueba = { j, A, B, C, THREE, renderer, escena, camara, todo, manos, modelos, paso, pedirRed, empezar, defenderse, get malas() { return malas; }, get buenas() { return buenas; }, get charcos() { return charcos; }, get proyectiles() { return proyectiles; }, regla: () => regla, arma: (n) => { turnoArma = regla.armas.indexOf(n); defenderse(); }, dir: () => calibrar };
