// A golpe de bola: una clase de ejercicio con las bolas. Vienen con la música y hay que reventarlas a puñetazos.
import '@fontsource/bricolage-grotesque/700.css'; import '@fontsource/bricolage-grotesque/800.css'; import '@fontsource/instrument-sans/400.css'; import '@fontsource/instrument-sans/600.css'; import '../persecucion/estilo.css'; import './estilo.css';
import * as THREE from 'three';
import * as C from '../persecucion/camino.js';
import { cuerpoMalo, cuerpoBueno, lisa } from '../persecucion/bolas.js';
import { Bloque, rotulo, bocadillo, LETRA } from '../persecucion/piezas.js';
import * as Persona from '../persona.js';
import { arrancar, pausar as pausarSonido, paso as pasoMusica, son } from './musica.js';
import { clase, frase, relleno, FRASES_PIEDRA, INTENSIDAD } from './rutina.js';
import { crearEjercicios, EJERCICIOS } from './ejercicios.js'; import { crearRivales } from './rivales.js';
import { crearCarrera, LARGO } from './carrera.js';
import { cancion, pararCancion, prepararCanciones, cualSuena, FIN } from './canciones.js';
import { ponerVuelta } from '../vuelta.js';

THREE.ColorManagement.enabled = false;
const $ = (s) => document.querySelector(s), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), corta = THREE.MathUtils.clamp, azar = Math.random, de = (l) => l[Math.floor(azar() * l.length)];
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; $('#escena').append(renderer.domElement);
const xr = renderer.xr; xr.enabled = true; xr.setReferenceSpaceType('local-floor'); xr.setFramebufferScaleFactor(1.1); xr.setFoveation(0.8);
const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(70, 1, 0.05, 900), todo = new THREE.Group(); escena.add(todo);
const CORAL = 0xff6f5e, TURQUESA = 0x35c9bd, COLOR = [new THREE.Color(CORAL), new THREE.Color(TURQUESA)], AMARILLO = new THREE.Color(0xffc93d);
const guardado = (() => { try { return JSON.parse(localStorage.getItem('fitness')) || {}; } catch { return {}; } })(), guardar = () => { try { localStorage.setItem('fitness', JSON.stringify(guardado)); } catch { /* sin guardar */ } };
const opciones = { modo: 'clase', minutos: 5, intensidad: 'suave', postura: 'pie', ...guardado.opciones };

// ---------- El sitio: una pista de atletismo en el bosque, al amanecer ----------
{ const h = new THREE.HemisphereLight(0xfff0e4, 0x6a5a58, 2.3), k = new THREE.DirectionalLight(0xffe6c8, 2.6); k.position.set(-3, 6, 5); todo.add(h, k, k.target); }
C.u.uHor.value.set(0xd08a66); C.u.uCen.value.set(0x34569c); C.u.uTinte.value.set(0x6bb86b); C.u.uFaro.value = 0.75; C.partes.estrellas.visible = C.partes.pista.visible = false; todo.add(C.mundo);
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
const std = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, ...o }), pon = (g, m, p = [0, 0, 0], padre = todo) => { const x = new THREE.Mesh(g, m); x.position.set(...p); padre.add(x); return x; };
let pistaPlana;
{ const t = lienzo(512, 1024, (g) => { g.fillStyle = '#c4553f'; g.fillRect(0, 0, 512, 1024); for (let i = 0; i < 13000; i++) { g.fillStyle = i % 2 ? 'rgba(90,25,20,.22)' : 'rgba(255,180,150,.18)'; g.fillRect(azar() * 512, azar() * 1024, 3, 2); } g.fillStyle = '#fff3e6'; for (const x of [6, 170, 334, 498]) g.fillRect(x, 0, 8, 1024); }); t.wrapT = THREE.RepeatWrapping; t.repeat.y = 2; pistaPlana = pon(new THREE.PlaneGeometry(4.4, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t }), [0, 0.02, -19]); pistaPlana.renderOrder = 4; }
const tarima = pon(new Bloque().pon(new THREE.CircleGeometry(1.2, 60).rotateX(-Math.PI / 2), 0x2c3f6e, [0, 0.03, 0]).pon(new THREE.TorusGeometry(1.2, 0.025, 8, 70), 0xffcf3f, [0, 0.03, 0], { rot: [Math.PI / 2, 0, 0] }).geo(), std());
const sombraTex = lienzo(64, 64, (g) => { const d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(40,10,10,.5)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); }), sombraG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), matSombra = new THREE.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false });
const sombra = (x, z, s) => { const m = pon(sombraG, matSombra, [x, 0.05, z]); m.scale.setScalar(s); m.renderOrder = 6; return m; };

// ---------- Guantes ----------
const guante = (c, lado) => { const E = new THREE.SphereGeometry(1, 28, 18), q = new Bloque(); q.pon(E, c, [0, 0, -0.03], { esc: [0.066, 0.06, 0.08] }).pon(E, c, [0, 0.016, -0.066], { esc: [0.061, 0.048, 0.05] }).pon(E, c, [lado * 0.053, -0.005, -0.036], { esc: [0.026, 0.026, 0.053], rot: [0, lado * 0.25, 0] }).pon(new THREE.CylinderGeometry(0.047, 0.053, 0.085, 26), 0xfff6ea, [0, 0, 0.072], { rot: [Math.PI / 2, 0, 0] }).pon(new THREE.TorusGeometry(0.052, 0.008, 8, 26), c, [0, 0, 0.114], {}); const m = new THREE.Mesh(q.geo(), std({ roughness: 0.28 })); m.visible = false; todo.add(m); return m; };
const punyos = [0, 1].map((i) => ({ i, malla: guante(i ? TURQUESA : CORAL, i ? -1 : 1), pos: V(), antes: V(), vel: V(), rapidez: 0, pico: V(), fuerza: 0, viva: false, golpea: 0, fuente: null }));

// ---------- Moldes de las bolas y flechas ----------
const R = 0.17, malaG = [cuerpoMalo(0, CORAL), cuerpoMalo(1, TURQUESA)], buenaG = [0, 1, 2, 3].map((i) => cuerpoBueno(i)), lilaG = cuerpoMalo(4, 0x8a6fb0);
const FLECHA = Object.fromEntries(['r', 'gI', 'gD', 'a'].map((k) => [k, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: lienzo(256, 256, (g) => {
  g.translate(128, 128); g.lineCap = g.lineJoin = 'round'; if (k === 'gD') g.rotate(Math.PI); if (k === 'a') g.rotate(-Math.PI / 2);
  g.beginPath(); if (k === 'r') g.arc(0, 0, 88, 0, 7); else { g.moveTo(-96, 0); g.lineTo(84, 0); g.moveTo(30, -58); g.lineTo(92, 0); g.lineTo(30, 58); } g.strokeStyle = 'rgba(20,20,50,.55)'; g.lineWidth = 44; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 26; g.stroke();
}) })])), flechaG = new THREE.PlaneGeometry(1.5, 1.5);
const troncoG = (() => { const t = new Bloque(), P = new THREE.CylinderGeometry(0.12, 0.12, 3.1, 20); t.pon(P, 0x8a5a34, [0, 0.12, 0], { rot: [0, 0, Math.PI / 2] }); for (const s of [-1, 1]) t.pon(new THREE.CylinderGeometry(0.123, 0.123, 0.02, 20), 0xe8c08a, [s * 1.555, 0.12, 0], { rot: [0, 0, Math.PI / 2] }).pon(new THREE.CylinderGeometry(0.124, 0.124, 0.16, 20), 0xffcf3f, [s * 0.5, 0.12, 0], { rot: [0, 0, Math.PI / 2] }); return t.geo(); })();
// Muro de tablas: tapa un lado; la flecha dice hacia dónde girarse
const muroG = (() => { const b = new Bloque(), T = new THREE.BoxGeometry(1, 0.215, 0.09); for (let i = 0; i < 9; i++) b.pon(T, i % 2 ? 0xb87a45 : 0xa66a38, [-0.5 - (i % 2) * 0.012, 0.13 + i * 0.225, 0]); for (const x of [-0.12, -0.86]) b.pon(new THREE.BoxGeometry(0.09, 2.08, 0.05), 0x7a4a26, [x, 1.05, -0.07]); b.pon(new THREE.BoxGeometry(0.05, 2.08, 0.12), 0xffcf3f, [-0.01, 1.05, 0]); return b.geo(); })();
const giraMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: lienzo(256, 256, (g) => { g.fillStyle = '#ffcf3f'; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.strokeStyle = '#1b2040'; g.lineWidth = 34; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(58, 128); g.lineTo(192, 128); g.moveTo(138, 72); g.lineTo(196, 128); g.lineTo(138, 184); g.stroke(); }) });
const pinchoG = (() => { const b = new Bloque(), c = new THREE.ConeGeometry(0.17, 0.62, 10); b.l.push(cuerpoMalo(0, 0x4b4f5e)); const n = 34, d = new THREE.Vector3(), e = new THREE.Euler(), q = new THREE.Quaternion(), y = new THREE.Vector3(0, 1, 0); for (let i = 0; i < n; i++) { const h = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, w = Math.sqrt(1 - h * h); d.set(Math.cos(a) * w, h, Math.sin(a) * w); if (d.z > 0.62) continue; e.setFromQuaternion(q.setFromUnitVectors(y, d)); b.pon(c, 0xff4d3d, [d.x * 1.2, d.y * 1.2, d.z * 1.2], { rot: [e.x, e.y, e.z] }); } return b.geo(); })();
// Gotas de pintura: una sola malla para todas
const MAXG = 300, gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ roughness: 0.2 }), MAXG); gotas.frustumCulled = false; gotas.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXG * 3), 3); todo.add(gotas); const gs = Array.from({ length: MAXG }, () => ({ t: 9, p: V(), v: V(), r: 0 })); let gi = 0; const M4 = new THREE.Matrix4(), QQ = new THREE.Quaternion(), EE = V(), cc = new THREE.Color(), Z1 = V(0, 0, 1), v1 = V(), v2 = V(), v3 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), eu = new THREE.Euler();
function salpicar(p, color, n, empuje, f = 1) { for (let i = 0; i < n; i++) { const g = gs[gi]; g.t = 0; g.p.copy(p); g.v.randomDirection().multiplyScalar(0.8 + azar() * 2.4 * f).addScaledVector(empuje, 0.25 + azar() * 0.35); g.v.z = Math.min(g.v.z, 0.6); g.v.y += 0.8; g.r = 0.012 + azar() * 0.024; gotas.setColorAt(gi, cc.copy(color).lerp(AMARILLO, azar() < 0.25 ? 0.8 : 0)); gi = (gi + 1) % MAXG; } gotas.instanceColor.needsUpdate = true; }
function moverGotas(dt) { let algo = false; gs.forEach((g, i) => { if (g.t > 1.1 || g.p.z > cabeza.z - 0.38) { g.t = 9; gotas.setMatrixAt(i, M4.makeScale(0, 0, 0)); return; } algo = true; g.t += dt; g.v.y -= 6.5 * dt; g.p.addScaledVector(g.v, dt); if (g.p.y < 0.04) { g.p.y = 0.04; g.v.set(0, 0, 0); } const e = g.r * Math.min(1, (1.1 - g.t) * 3), l = g.v.length(); QQ.setFromUnitVectors(Z1, l > 0.1 ? v1.copy(g.v).divideScalar(l) : Z1); gotas.setMatrixAt(i, M4.compose(g.p, QQ, EE.set(e, e, e * (1 + Math.min(1.6, l * 0.3))))); }); gotas.visible = algo; gotas.instanceMatrix.needsUpdate = true; }

// ---------- Carteles ----------
const marcador = rotulo(800, 420, 1.15); marcador.malla.position.set(-1.8, 2.05, -3); marcador.malla.rotation.y = 0.5; todo.add(marcador.malla);
const aviso = rotulo(1100, 240, 2.1); aviso.malla.position.set(0, 2.5, -5); todo.add(aviso.malla); let avisoHasta = 0; const avisar = (texto, seg = 2.2, fondo = '#ffcf3f') => { aviso.escribir(texto + fondo, (g, w, h) => bocadillo(g, w, h, texto, { fondo, tam: 92 })); avisoHasta = reloj + seg; };
let flotan = []; function flotar(texto, p, color = '#fff') { const r = rotulo(384, 128, 0.42); r.escribir('x', (g, w, h) => { g.font = `800 74px ${LETRA}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = 'rgba(20,24,50,.8)'; g.strokeText(texto, w / 2, h / 2); g.fillStyle = color; g.fillText(texto, w / 2, h / 2); }); r.malla.position.copy(p); todo.add(r.malla); flotan.push({ r, t: 0 }); }

// ---------- Bruno, el entrenador ----------
let simula = null; // solo para las pruebas
let co = null; const BRUNO = V(2.2, 1.74, -3.2), globo = rotulo(860, 280, 1.15); globo.malla.position.set(2.0, 2.42, -3.15); globo.malla.rotation.y = -0.5; globo.malla.visible = false; todo.add(globo.malla); let callar = 0, prio = 0, animo = 0.6, animoHasta = 0, habla = 0;
const pelota = pon(new THREE.SphereGeometry(0.44, 32, 22), new THREE.MeshStandardMaterial({ color: 0x7a5fe0, roughness: 0.3 }), [2.2, 0.42, -3.35]); const sombraB = sombra(2.2, -3.3, 1.3);
Persona.cargar('Bruno').then((d) => {
  co = Persona.crear(d, { brows: 'thick' }); co.raiz.scale.setScalar(0.0138); co.raiz.position.copy(BRUNO); co.raiz.rotation.y = -0.55; todo.add(co.raiz); Persona.cuerpo(co, V(0, 0, -2)); co.m = [V(-17, -20, 24), V(17, -20, 24)];
  const m = new THREE.Mesh(new Bloque().pon(new THREE.TorusGeometry(10.9, 1.5, 10, 40), 0xff5a4a, [0, 0, 0], { rot: [Math.PI / 2, 0, 0], esc: [1, 1, 1.3] }).geo(), std()); m.position.set(0, 7, -1.5); m.rotation.x = -0.12; co.cara.add(m);
}).catch((e) => console.warn('Sin entrenador', e));
function decir(texto, seg = 2.6, p = 1, a = 0.7) { if (reloj < callar && p < prio) return; prio = p; callar = reloj + seg; habla = reloj + Math.min(1.6, seg); animo = a; animoHasta = reloj + seg; globo.escribir(texto, (g, w, h) => bocadillo(g, w, h, texto, { tam: 70 })); globo.malla.visible = true; }
function moverBruno(dt) {
  if (reloj > callar) globo.malla.visible = false; if (!co) return; const juega = j.estado === 'juega', b = juega ? reloj / j.seg : reloj * 1.4, bota = Math.abs(Math.sin(b * Math.PI)) * (juega ? 0.045 : 0.012); co.raiz.position.y = BRUNO.y + bota; pelota.scale.set(1.02 - bota * 0.5, 0.92 + bota * 1.4, 1.02 - bota * 0.5);
  if (reloj > animoHasta) animo += (0.5 - animo) * Math.min(1, dt * 2); co.raiz.updateWorldMatrix(true, false); co.H.pecho.updateWorldMatrix(true, false); q1.copy(co.H.pecho.quaternion).invert();
  const metas = [V(-14, -8, 17), V(14, -8, 17)], dedos = [V(0.15, 0.7, 0.6), V(-0.15, 0.7, 0.6)], cierra = [1, 1];
  if (animo > 0.92) for (const i of [0, 1]) { metas[i].set((i ? 1 : -1) * 20, 20 + 4 * Math.sin(reloj * 11 + i), 6); dedos[i].set(0, 1, 0.1); }
  else if (juega) { const i = Math.floor(b) % 2, f = Math.max(0, 1 - (b % 1) * 2.4); metas[i].z += 20 * f; metas[i].y += 5 * f; dedos[i].set(0, 0.2, 1); } // marca el ritmo con los puños
  for (const i of [0, 1]) { co.m[i].lerp(metas[i], Math.min(1, dt * 14)); v1.copy(co.m[i]); co.raiz.localToWorld(v1); co.H.pecho.worldToLocal(v1); Persona.brazo(co, i, v1, dedos[i].applyQuaternion(q1), v3.set(i ? -1 : 1, 0, 0).applyQuaternion(q1).clone(), cierra[i], 0.7); }
  v2.copy(cabeza); todo.localToWorld(v2); co.raiz.worldToLocal(v2); Persona.gesto(co, reloj, dt, { animo, susto: 0, mira: v2, habla: reloj < habla });
}

// ---------- Partida ----------
// estado: 'menu', 'juega', 'pausa', 'fin'
let reloj = 0, bolas = [], sig = 0, pasoM = 0, faseAhora = null; const cabeza = V(0, 1.62, 0), centro = V();
const AMBIENTES = [[0xd08a66, 0x34569c, 0x6bb86b], [0x8fc4e0, 0x2f6fc8, 0x7cc25a], [0xe0885a, 0x7a3f8c, 0xb8a05a], [0x3f7f92, 0x101c40, 0x4f9a86], [0xd87a9a, 0x3b3a94, 0x8a8ad0]].map((l) => l.map((c) => new THREE.Color(c))), j = { ambiente: 0, estado: 'menu', alto: 1.62, seg: 0.5, cola: [] }; let cl = null;
const enCarrera = () => !!cl?.carrera, sentado = () => opciones.postura === 'sentado';
function vaciar() { cancion(-1); carrera.quitar(); pistaPlana.visible = tarima.visible = true; C.mundo.matrix.copy(MUNDO0); C.mundo.matrixWorldNeedsUpdate = true; ejer.vaciar(); rivales.vaciar(); bolas.forEach(quitar); bolas = []; flotan.forEach((f) => { todo.remove(f.r.malla); f.r.malla.material.map.dispose(); f.r.malla.material.dispose(); }); flotan = []; }
function quitar(b) { todo.remove(b.g); if (b.s) todo.remove(b.s); }
function empezar() {
  arrancar(); vaciar(); guardado.opciones = { ...opciones }; guardar(); cl = opciones.modo === 'carrera' ? { ...INTENSIDAD[opciones.intensidad], bpm: { suave: 118, media: 126, fuerte: 134 }[opciones.intensidad], carrera: true, dura: 130 } : clase(opciones.minutos, opciones.intensidad, sentado()); reloj = 0; sig = 1; pasoM = 0; faseAhora = null; callar = avisoHasta = animoHasta = habla = 0;
  Object.assign(j, { estado: 'juega', seg: 60 / cl.bpm, nivel: cl.nivel, puntos: 0, racha: 0, mejor: 0, golpes: 0, total: 0, sentadillas: 0, troncos: 0, esquivas: 0, muros: 0, rotas: 0, piedras: 0, ejercicios: 0, completos: 0, reps: 0, otraGiga: 0, ambiente: 0, visto: {}, fuerzas: 0, precis: 0, fuerza: 0, precision: 0, ultimos: [], fallos: 0, flojos: 0, cuenta: 9, cola: [], alto: Math.max(0.9, cabeza.y), sat: 0.3 });
  C.borrar(0.3); poniendo(false); if (enCarrera()) { pistaPlana.visible = tarima.visible = false; carrera.empezar(); pararCancion(false); cancion(0); } else decir('¡Puños arriba!', 3, 3); $('#final').hidden = true;
}
const poniendo = (si) => { pads.forEach((p) => { p.g.visible = si && xr.isPresenting && p.va(); }); titulo.malla.visible = si && xr.isPresenting; marcador.malla.visible = !si; };
function acabar() {
  j.estado = 'fin'; vaciar(); son.gana(); const hoy = new Date().toLocaleDateString('sv'), ayer = new Date(Date.now() - 864e5).toLocaleDateString('sv');
  if (guardado.dia !== hoy) { guardado.seguidos = guardado.dia === ayer ? (guardado.seguidos || 0) + 1 : 1; guardado.dia = hoy; } guardado.clases = (guardado.clases || 0) + 1; guardado.record = Math.max(guardado.record || 0, j.puntos); guardar();
  const por = j.total ? Math.round(j.golpes / j.total * 100) : 0; j.estrellas = por >= 85 ? 3 : por >= 60 ? 2 : 1; C.pintar(AMARILLO, 1.05); decir(por >= 60 ? '¡Qué crac! Bebe agua' : '¡Bien hecho! Bebe agua', 99, 9, 1);
  resumen = [`${j.golpes} golpes de ${j.total} (${por} %)`, ...(sentado() ? [] : [`${j.sentadillas} sentadillas de ${j.troncos}`]), `${j.esquivas} esquivas de ${j.muros} · ${j.rotas} bolas de piedra de ${j.piedras}`, `${j.completos} ejercicios completos de ${j.ejercicios}`, `Mejor racha: ${j.mejor} · Fuerza: ${j.golpes ? Math.round(j.fuerzas / j.golpes * 100) : 0} %`, guardado.seguidos > 1 ? `${guardado.seguidos} días seguidos` : `${guardado.clases} ${guardado.clases === 1 ? 'clase hecha' : 'clases hechas'}`];
  mostrarMenu(); ventana('¡Clase terminada!', resumen, '★'.repeat(j.estrellas) + '☆'.repeat(3 - j.estrellas), 'Otra clase');
}
function acabarCarrera() {
  const { puesto, t } = carrera.e, clave = 'carrera-' + opciones.intensidad, mejor = guardado[clave], nuevo = !mejor || t < mejor, mmss = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`; if (nuevo) guardado[clave] = t; guardado.carreras = (guardado.carreras || 0) + 1; guardar();
  bolas.forEach(quitar); bolas = []; j.estado = 'fin'; cancion(FIN); C.pintar(AMARILLO, 1.05); j.estrellas = puesto === 1 ? 3 : puesto < 4 ? 2 : 1; for (const c of [COLOR[0], COLOR[1], AMARILLO]) salpicar(v2.set(0, 2.2, -2), c, 40, v3.set(0, 1, 0), 1.6); decir(puesto === 1 ? '¡Campeón! Bebe agua' : '¡Carrerón! Bebe agua', 99, 9, 1);
  resumen = [`Has llegado ${puesto}.º de 5`, `Tiempo: ${mmss(t)}${nuevo && mejor ? ' · ¡récord!' : mejor ? ` · récord ${mmss(guardado[clave])}` : ''}`, `${LARGO} metros a ${(LARGO / t * 3.6).toFixed(1).replace('.', ',')} km/h`, `${j.golpes} golpes de ${j.total}${j.troncos ? ` · ${j.sentadillas} troncos de ${j.troncos}` : ''}`]; mostrarMenu(); ventana('¡Meta!', resumen, '★'.repeat(j.estrellas) + '☆'.repeat(3 - j.estrellas), 'Otra carrera');
}
let resumen = [];
function pausa(si = j.estado === 'juega') { if (si && j.estado === 'juega') { j.estado = 'pausa'; pararCancion(true); ejer.esconder(); rivales.esconder(); mostrarMenu(); ventana('Pausa', ['Descansa lo que necesites.', 'Para del todo si te mareas o te duele algo.'], '', 'Seguir'); } else if (!si && j.estado === 'pausa') { j.estado = 'juega'; pararCancion(false); poniendo(false); $('#final').hidden = true; if (!enCarrera()) sig = Math.max(sig, Math.floor(reloj / cl.t8)); } }
function ventana(t, lineas, estrellas, accion) { $('#final').hidden = xr.isPresenting; $('#final h2').textContent = t; $('#final .estrellas').textContent = estrellas; $('#final p').innerHTML = lineas.join('<br>'); $('#final button').textContent = accion; }

// ---------- Menú que se toca con los guantes ----------
const titulo = rotulo(1200, 560, 1.5); titulo.malla.position.set(0, 1.95, -1.5); todo.add(titulo.malla);
const padG = new THREE.PlaneGeometry(1, 1), pads = [];
function pad(f, x, w, grupo, valor, texto) {
  const g = new THREE.Group(), r = rotulo(Math.round(w * 1400), 154, w); r.malla.position.z = 0.004; g.add(r.malla); todo.add(g); const p = { g, r, f, x, w, h: 0.11, grupo, valor, texto, dentro: false, sobre: false, va: () => (grupo === 'empezar' ? true : j.estado !== 'pausa' && !(grupo === 'minutos' && opciones.modo === 'carrera')) };
  p.pinta = () => { const si = grupo === 'empezar' || opciones[grupo] === valor, tx = grupo !== 'empezar' ? texto : { menu: 'Empezar', pausa: 'Seguir', fin: opciones.modo === 'carrera' ? 'Otra carrera' : 'Otra clase', juega: 'Empezar' }[j.estado]; r.escribir([si, p.sobre, tx].join(), (c, a, b) => { c.fillStyle = grupo === 'empezar' ? (p.sobre ? '#ff8b7c' : '#ff6f5e') : si ? '#ffcf3f' : p.sobre ? '#53639c' : '#2c3866'; c.beginPath(); c.roundRect(4, 4, a - 8, b - 8, 70); c.fill(); c.fillStyle = si && grupo !== 'empezar' ? '#1b2040' : '#fff'; c.font = `800 ${grupo === 'empezar' ? 78 : 60}px ${LETRA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tx, a / 2, b / 2 + 4); }); }; pads.push(p); return p;
}
[[5, '5 min'], [10, '10 min'], [15, '15 min']].forEach(([v, t], i) => pad(0, (i - 1) * 0.27, 0.25, 'minutos', v, t)); [['suave', 'Suave'], ['media', 'Media'], ['fuerte', 'Fuerte']].forEach(([v, t], i) => pad(1, (i - 1) * 0.27, 0.25, 'intensidad', v, t)); [['pie', 'De pie'], ['sentado', 'Sentado']].forEach(([v, t], i) => pad(2, (i - 0.5) * 0.4, 0.38, 'postura', v, t)); pad(3.25, 0, 0.6, 'empezar', 1, ''); [['clase', 'Clase'], ['carrera', 'Carrera']].forEach(([v, t], i) => pad(-1.05, (i - 0.5) * 0.4, 0.38, 'modo', v, t));
function elegir(p) { son.toque(); if (p.grupo === 'empezar') { if (j.estado === 'pausa') pausa(false); else if (reloj > esperaMenu) empezar(); return; } opciones[p.grupo] = p.valor; pintarMenu(); if (p.grupo === 'modo') { if (j.estado === 'fin') j.estado = 'menu'; mostrarMenu(); } }
const silencio = (si) => { pausarSonido(si); pararCancion(si || j.estado === 'pausa'); };
const pintarMenu = () => { if (opciones.modo === 'carrera') prepararCanciones(); const f = $('#duracion'); if (f) f.hidden = opciones.modo === 'carrera'; pads.forEach((p) => p.pinta()); document.querySelectorAll('[data-op]').forEach((b) => { const [k, v] = b.dataset.op.split(':'); b.setAttribute('aria-pressed', String(opciones[k]) === v); }); };
let esperaMenu = 0;
function mostrarMenu() {
  esperaMenu = reloj + 1.2; const y = Math.max(1.05, Math.min(1.75, cabeza.y)); pads.forEach((p) => { p.g.position.set(centro.x + p.x, y - 0.2 - p.f * 0.125, centro.z - 0.52); p.g.rotation.x = -0.25; p.dentro = true; }); titulo.malla.position.set(centro.x, y + 0.42, centro.z - 1.5); poniendo(true); pintarMenu();
  const lin = j.estado === 'fin' ? resumen : j.estado === 'pausa' ? ['Descansa lo que necesites.', 'Para del todo si te mareas o te duele algo.'] : opciones.modo === 'carrera' ? ['Mueve los brazos como al correr: así avanzas.', 'Más rápido, más corres. Si paras, te paras.', 'Golpea las bolas y agáchate en los troncos.', `${LARGO} metros. Gana a las cuatro bolas malas.`, 'Pies siempre quietos. Botón A: pausa.'] : ['Roja con la izquierda, turquesa con la derecha.', '«¡Esquiva!»: agáchate. «¡Defiéndete!»: dale fuerte.', 'Rival o pinchos: inclínate. A la blanca, no.', 'Pies siempre quietos. Botón A: pausa.', 'Toca con el guante lo que quieras elegir.'], t = j.estado === 'fin' ? (opciones.modo === 'carrera' ? '¡Meta!' : '¡Clase terminada!') : j.estado === 'pausa' ? 'Pausa' : opciones.modo === 'carrera' ? 'Carrera' : 'A golpe de bola';
  titulo.escribir(t + lin.join(), (g, w, h) => { g.fillStyle = 'rgba(20,26,54,.92)'; g.beginPath(); g.roundRect(0, 0, w, h, 56); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffcf3f'; g.font = `800 96px ${LETRA}`; g.fillText(t, w / 2, 92); g.fillStyle = '#fff'; g.font = `700 48px ${LETRA}`; lin.forEach((l, i) => g.fillText(l, w / 2, 204 + i * (lin.length > 5 ? 62 : lin.length > 4 ? 70 : 78))); });
}
const rayo = new THREE.Raycaster();
function tocarPads() {
  if (j.estado === 'juega') return; pads.forEach((p) => { if (!p.g.visible) return; let sobre = false, dentro = false; for (const m of punyos) { if (!m.viva) continue; p.g.worldToLocal(todo.localToWorld(v1.copy(m.pos))); if (Math.abs(v1.x) < p.w / 2 + 0.01 && Math.abs(v1.y) < p.h / 2 && v1.z < 0.24) { sobre = true; if (v1.z < 0.09 && v1.z > -0.3) dentro = true; } } if (dentro && !p.dentro) { elegir(p); punyos.forEach((m) => vibra(m, 0.4, 40)); } p.dentro = dentro; if (sobre !== p.sobre) { p.sobre = sobre; p.pinta(); } });
}
const apuntado = (o, d) => { rayo.set(o, d); const l = rayo.intersectObjects(pads.filter((p) => p.g.visible).map((p) => p.r.malla)); return l.length ? pads.find((p) => p.r.malla === l[0].object) : null; };

// ---------- Lanzar lo que viene ----------
const OBSTACULO = new Set(['t', 'e', 'd', 'p', 'h', 'S']), lisaEspejo = lisa.clone(); lisaEspejo.side = THREE.BackSide; const AGACHA = new Set(['t', 'h', 'S']);
const ZP = -0.5; // dónde se golpea: cerca, sin estirar el codo del todo
const dianaG = [CORAL, TURQUESA].map((c) => new Bloque().pon(new THREE.CylinderGeometry(0.125, 0.125, 0.045, 32), c, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] }).pon(new THREE.TorusGeometry(0.075, 0.012, 8, 32), 0xffffff, [0, 0, 0.026]).pon(new THREE.CylinderGeometry(0.03, 0.03, 0.052, 20), 0xffffff, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] }).geo());
function lanzar(e, T) {
  if (EJERCICIOS[e.k]) { ejer.empezar(e.k, T, (EJERCICIOS[e.k].frases * 8 - 2) * j.seg); return; } if (e.k === 'K') { ejer.piedra(T, (FRASES_PIEDRA * 8 - 3) * j.seg); return; }
  const h = j.alto, g = new THREE.Group(), b = { ...e, T, g, fase: azar() * 6, y: h - 0.16, x: 0, cx: centro.x, ok: false }; todo.add(g); bolas.push(b);
  if (OBSTACULO.has(e.k)) {
    if (AGACHA.has(e.k)) j.troncos++; else j.muros++; b.porta = []; if (e.k === 'S') { b.y = h - cl.baja; ejer.giga(b); return; }
    if ((e.k === 'e' || e.k === 'h') && (b.lado = e.m ? 1 : -1, b.giro = azar() < 0.5 ? 1 : -1, rivales.golpe(b))) { b.riv = true; b.y = h - cl.baja * 0.7; return; } if (e.k === 'h') b.k = 't'; // sin rival (aún cargando): tronco o muro
    const mala = (x, y, r) => { const m = new THREE.Mesh(lilaG, lisa); m.scale.setScalar(r); m.position.set(x, y, 0.05); m.userData.y = y; g.add(m); b.porta.push(m); };
    if (b.k === 't') { b.y = h - cl.baja; const t = new THREE.Mesh(troncoG, lisa); t.position.y = b.y; g.add(t); mala(-1.3, 0.5, 0.34); mala(1.3, 0.5, 0.34); }
    else if (e.k === 'd') { b.lado = e.m ? 1 : -1; b.y = h - cl.baja * 0.8; const t = new THREE.Mesh(troncoG, lisa); t.position.y = b.y; t.rotation.z = -b.lado * 0.36; g.add(t); mala(b.lado * 1.25, 0.42, 0.34); mala(-b.lado * 1.25, 0.9, 0.34); } // e.m: el lado bajo
    else if (e.k === 'e') { b.lado = e.m ? 1 : -1; const t = new THREE.Mesh(muroG, e.m ? lisaEspejo : lisa), alto = (h + 0.3) / 2.1, borde = cl.lado - 0.06; t.scale.set(b.lado < 0 ? 1.15 : -1.15, alto, 1); t.position.x = -b.lado * borde; g.add(t); const f = new THREE.Mesh(flechaG, giraMat); f.scale.set(b.lado < 0 ? 0.24 : -0.24, 0.24, 1); f.material.side = THREE.DoubleSide; f.position.set(b.lado * 0.3, h - 0.12, 0.08); f.renderOrder = 8; g.add(f); mala(b.lado * 0.72, h + 0.5, 0.2); }
    else { const m = new THREE.Mesh(pinchoG, lisa); m.scale.setScalar(0.15); g.add(m); b.malla = m; }
    b.s = sombra(0, -20, e.k === 'p' ? 0.6 : 2.4); return;
  }
  if (e.k === 'c') { const q = e.m ? 1 : -1, m = new THREE.Mesh(dianaG[e.m], lisa); g.add(m); b.malla = m; b.x = q * 0.23; b.y = h - 0.12; j.total++; return; }
  const m = new THREE.Mesh(e.k === 'i' ? de(buenaG) : malaG[e.m], lisa); m.scale.setScalar(R); g.add(m); b.malla = m; const q = e.m ? 1 : -1;
  if (e.k === 'i') { b.x = (azar() - 0.5) * 0.3; } else { b.x = q * { r: 0.16, g: 0.11, a: 0.14 }[e.k]; if (e.k === 'a') b.y = h - 0.4; const f = new THREE.Mesh(flechaG, FLECHA[e.k === 'g' ? (e.m ? 'gD' : 'gI') : e.k]); f.scale.setScalar(R); f.position.z = R * 1.25; f.renderOrder = 8; g.add(f); j.total++; }
  b.s = sombra(b.x, -20, 0.5);
}
const seguidos = (bien) => { j.ultimos.push(bien ? 1 : 0); if (j.ultimos.length > 12) j.ultimos.shift(); };
function fallo(b, texto) { j.racha = 0; j.fallos++; seguidos(false); if (texto) flotar(texto, b.g.position, '#ffb3a8'); }
function golpear(b, m, f, dir) {
  // b: bola; m: puño; f: fuerza de 0 a 1; dir: velocidad del golpe
  const p = b.g.position; b.hecho = true; vibra(m, 0.4 + 0.6 * f, 60 + 60 * f); m.golpea = 0.12;
  if (b.k === 'i') { b.vuela = 0; b.dir = V(dir.x * 0.3, 2.2, -3); son.boing(); j.puntos = Math.max(0, j.puntos - 50); fallo(b, '−50'); decir(de(['¡Esa no, que es buena!', '¡A la blanca no!']), 2.2, 3, -0.2); return; }
  if (m.i !== b.m) { b.vuela = 0; b.dir = V(dir.x * 0.4, 1, -4); son.mal(); fallo(b, 'Otra mano'); if (j.fallos > 1) decir(b.m ? 'Turquesa: ¡la derecha!' : 'Roja: ¡la izquierda!', 2.4, 3, 0.1); return; }
  const l = dir.length() || 1, lado = b.k === 'g' ? dir.x / l * (b.m ? -1 : 1) : b.k === 'a' ? dir.y / l : 1, tecnica = lado > 0.4, atiempo = Math.abs(reloj - b.T) < 0.13, pre = (atiempo ? 0.6 : 0.3) + (tecnica ? 0.4 : 0.1), bien = tecnica && f > 0.25;
  j.golpes++; j.racha++; j.mejor = Math.max(j.mejor, j.racha); j.fallos = 0; seguidos(true); j.fuerzas += f; j.precis += pre; j.fuerza += (f - j.fuerza) * 0.25; j.precision += (pre - j.precision) * 0.25; const gana = Math.round((50 + 30 * f + (tecnica ? 20 : 0)) * (1 + Math.min(1, j.racha / 40))); j.puntos += gana;
  son.golpe(f, bien && atiempo); salpicar(p, COLOR[b.m], 14 + Math.round(14 * f), dir, 0.7 + f); if (bien && atiempo) flotar('¡Perfecto!', v1.set(p.x * 1.6, p.y + 0.3, p.z - 0.7), '#ffe27a'); b.g.visible = false; b.fuera = true;
  j.flojos = f < 0.2 ? j.flojos + 1 : 0; j.sinTecnica = tecnica ? 0 : (j.sinTecnica || 0) + 1;
  if (j.golpes % 14 === 0) { j.sat = Math.min(1.1, 0.3 + 0.9 * reloj / cl.dura); C.pintar(COLOR[b.m], j.sat); }
  // Bruno habla de lo que de verdad has hecho
  if ([10, 25, 50, 75, 100, 150, 200].includes(j.racha)) { son.racha(); decir(j.racha > 49 ? `¡${j.racha} seguidas! ¡Bestial!` : `¡${j.racha} seguidas!`, 2.4, 3, 1); } else if (j.flojos >= 5) { j.flojos = 0; decir(de(['Más fuerte, ¡gira la cadera!', '¡Pégale con ganas!']), 2.6, 2, 0.4); } else if (j.sinTecnica >= 4) { j.sinTecnica = 0; decir(b.k === 'g' ? 'El gancho va de lado' : 'De abajo hacia arriba', 2.6, 2, 0.3); }
}
// ¿Tienes la cabeza fuera del obstáculo?
function libre(b) {
  const x = cabeza.x - b.cx; if (b.k === 't' || b.k === 'h') return cabeza.y < b.y + 0.06; if (b.k === 'e') return -b.lado * x > cl.lado; if (b.k === 'd') return cabeza.y < b.y + 0.07 - Math.tan(0.36) * b.lado * x;
  return Math.hypot(cabeza.x - b.g.position.x, cabeza.y - b.g.position.y) > 0.24;
}
const ANIMA = { S: ['¡Qué sentadilla!', '¡Esas piernas!'], h: ['¡Bien agachado!', '¡Por encima!'], t: ['¡Buena bajada!', '¡Esas piernas!'], d: ['¡Así, abajo y al lado!', '¡Qué cintura!'], e: ['¡Esquivado!', '¡Ni te roza!'], p: ['¡Esquivada!', '¡Qué reflejos!'] }, CORRIGE = { S: ['Baja más: culo atrás', 'Dobla las rodillas'], h: ['¡Agáchate al verlo!'], t: ['Baja más: culo atrás', 'Dobla las rodillas'], d: ['Agáchate hacia el lado alto'], e: ['Inclínate hacia la flecha', 'Inclina el cuerpo, pies quietos'], p: ['A los pinchos, ¡apártate!'] };
function pasaObstaculo(b) {
  b.hecho = true; seguidos(b.ok); if (b.ok) { if (AGACHA.has(b.k)) j.sentadillas++; else j.esquivas++; j.puntos += 80; j.racha++; j.mejor = Math.max(j.mejor, j.racha); son.agacha(); if (b.riv) rivales.anima(b, -0.3); if (AGACHA.has(b.k) && j.sentadillas % 5 === 0) decir(`¡${j.sentadillas} sentadillas!`, 2.2, 2, 0.95); else if (azar() < 0.25) decir(de(ANIMA[b.k]), 1.8, 1, 0.8); return; }
  if (b.riv) rivales.anima(b, 1); son.tronco(); punyos.forEach((m) => vibra(m, 0.8, 150)); j.racha = 0; salpicar(v2.set(cabeza.x, cabeza.y, cabeza.z - 0.55), new THREE.Color(b.k === 'p' ? 0xff4d3d : 0xb87a45), 18, v3.set(0, 0, 0)); decir(de(CORRIGE[b.k]), 2.4, 3, 0.1); if (b.k === 'p') b.fuera = true;
}
const AVISO = { S: '¡Esquiva!', h: '¡Agáchate!', t: '¡Agáchate!', d: '¡Abajo y al lado!', p: '¡Pinchos! Apártate' };
function avisaObstaculo(b, r) { if (b.avisa || r > 1.5) return; b.avisa = true; const n = j.visto[b.k] = (j.visto[b.k] || 0) + 1, gigante = b.k === 'S' && reloj > (j.otraGiga || 0); if (b.k === 'S') j.otraGiga = reloj + 9; if (gigante) gritar('¡Esquiva!'); if (n < 4 || b.k === 'S') avisar(b.k === 'e' ? (b.lado < 0 ? 'Inclínate a la derecha →' : '← Inclínate a la izquierda') : AVISO[b.k], 1.4); }
function moverObstaculo(b, r, vel, dt) {
  if (b.k === 'S' || b.riv) { avisaObstaculo(b, r); if (b.k === 'S') { const x = ejer.moverGiga(b, r, dt); if (x === 'juzga') pasaObstaculo(b); else if (x) { quitar(b); return false; } return true; } if (!b.hecho && r < 0.07) { b.ok = b.ok || libre(b); if (r < -0.1) pasaObstaculo(b); } if (r < -0.4) { quitar(b); return false; } return true; }
  const p = b.g.position; if (b.k === 'p') { if (r > 0.75 || !b.fijo) { b.fijo = v1.set(corta(cabeza.x, -0.6, 0.6), cabeza.y - 0.03, 0).clone(); } p.set(b.fijo.x, b.fijo.y, cabeza.z - 0.05 - r * vel); b.malla.rotation.z = reloj * 3; }
  else p.set(b.cx, 0, centro.z - 0.03 - r * vel); b.porta.forEach((m, i) => { m.position.y = m.userData.y + Math.abs(Math.sin(reloj * 9 + i)) * 0.1; m.rotation.z = Math.sin(reloj * 9 + i) * 0.14; }); b.s.position.set(p.x + (b.k === 'e' ? b.lado * 0.5 : 0), 0.05, p.z);
  avisaObstaculo(b, r);
  if (!b.hecho && r < 0.09) { b.ok = b.ok || libre(b); if (r < -0.09) pasaObstaculo(b); } if (r < -0.35) { quitar(b); return false; } return true;
}
// Una voz lee los dos o tres avisos importantes, si el aparato tiene voces en español
let voz = null; const vocea = window.speechSynthesis; if (vocea) { const busca = () => { voz = vocea.getVoices().find((v) => v.lang.startsWith('es')) || null; }; busca(); vocea.addEventListener?.('voiceschanged', busca); }
function gritar(t) { if (!voz) return; try { vocea.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = voz; u.lang = voz.lang; u.rate = 1.1; vocea.speak(u); } catch { /* sin voz */ } }
const ejer = crearEjercicios({ todo, j, cabeza, centro, punyos, vibra: (...x) => vibra(...x), son, salpicar, flotar, decir, avisar, gritar, sombra, sentado, nivel: () => ['suave', 'media', 'fuerte'].indexOf(opciones.intensidad) });
const carrera = crearCarrera({ todo, j, cabeza, punyos, pistaMat: pistaPlana.material, son, vibra: (...x) => vibra(...x), decir, avisar, flotar, salpicar, sombra: { geo: sombraG, mat: matSombra }, sentado, nivel: () => ['suave', 'media', 'fuerte'].indexOf(opciones.intensidad), troncoG, malaG, FLECHA, flechaG }); escena.add(carrera.borde);
const rivales = crearRivales({ todo, j, cabeza, centro, flechaG, giraMat, sombra }); giraMat.side = THREE.DoubleSide;
// Qué puño alcanza a la bola, si alguno
function buscaPunyo(b, p) { let mejor = null; for (const m of punyos) { if (!m.viva) continue; const d = m.pos.distanceTo(p), alcance = m.i === b.m || b.k === 'i' ? 0.31 : 0.23; if (b.k === 'i' ? d < 0.25 && m.rapidez > 1.3 : d < alcance && m.rapidez > 0.75) if (!mejor || d < mejor.d) mejor = { m, d }; } return mejor; }
// En la carrera las cosas están quietas en la pista y eres tú quien llega
function moverEnCarrera(b, dt) {
  if (b.fuera) { quitar(b); return false; } if (b.vuela !== undefined) { b.vuela += dt; b.dir.y -= 6 * dt; b.g.position.addScaledVector(b.dir, dt); if (b.vuela > 1) { quitar(b); return false; } return true; } const h = carrera.situa(b, dt);
  if (b.k === 't') { if (!b.avisa && h < Math.max(3.5, carrera.e.v * 1.6)) { b.avisa = true; avisar('¡Agáchate!', 1.4); } if (!b.hecho && h < 0.3) { b.ok = b.ok || libre(b); if (h < -0.1) { pasaObstaculo(b); if (!b.ok) carrera.tropieza(); } } if (h < -2) { quitar(b); return false; } return true; }
  if (!b.hecho && h < 0.24) { b.hecho = true; fallo(b); } if (b.hecho) { b.desvia = (b.desvia || 0) + dt * (b.m ? 3.5 : -3.5); if (h < -1.2 || Math.abs(b.desvia) > 1.6) { quitar(b); return false; } return true; }
  if (h < 1.1) { const x = buscaPunyo(b, b.g.position); if (x) { golpear(b, x.m, corta((x.m.pico.length() - 0.8) / 4, 0.03, 1), x.m.pico.clone()); if (b.fuera) carrera.empuja(); } } return true;
}
function moverBolas(dt) {
  const V0 = 15.5 / cl.viaje; bolas = bolas.filter((b) => { if (b.en !== undefined) return moverEnCarrera(b, dt); if (b.tarde && b.k !== 'c') { b.nace = Math.min(1, (b.nace || 0) + dt * 4); b.g.scale.setScalar(b.nace); }
    const r = b.T - reloj, p = b.g.position; if (b.fuera) { quitar(b); return false; }
    if (OBSTACULO.has(b.k)) return moverObstaculo(b, r, V0 * (b.k === 'p' ? 1 : 0.72), dt);
    if (b.vuela !== undefined) { b.vuela += dt; b.dir.y -= 6 * dt; p.addScaledVector(b.dir, dt); b.g.rotation.z += dt * 9; if (b.vuela > 1) { quitar(b); return false; } return true; }
    if (b.k === 'c') { if (r < -0.5 && !b.hecho) { b.hecho = true; fallo(b); if (j.fallos === 3) decir('¡Ahora tú! Dale a la diana', 2.4, 2, 0.3); } const s = Math.min(1, Math.max(0.001, (0.6 - r) * 6)) * (b.hecho ? Math.max(0.001, 1 + (r + 0.5) * 5) : 1); if (r < -0.7) { quitar(b); return false; } b.g.scale.setScalar(s); p.set(b.cx + b.x, b.y, centro.z + ZP - 0.1); if (b.hecho || r > 0.4) return true; }
    // llega deprisa y se queda un momento delante de ti; si no la golpeas, se aparta riéndose
    const espera = 0.3; let z = r > 0 ? -r * V0 : 0; if (r < -espera && !b.hecho && b.k !== 'c') { b.hecho = true; b.burla = 0; if (b.k === 'i') { j.puntos += 20; seguidos(true); } else { son.burla(); fallo(b); if (j.fallos === 3) decir('Mírala llegar y ¡pum!', 2.4, 2, 0.2); else if (j.fallos === 6) decir('Tranqui, vamos más despacio', 2.8, 3, 0.4); } }
    const q = b.k === 'i' ? (b.x > 0 ? 1 : -1) : b.m ? 1 : -1; let x = b.x, y = b.y + Math.sin(reloj * 5 + b.fase) * 0.012; if (b.burla !== undefined) { b.burla += dt; x += q * b.burla * b.burla * 6; y += b.burla * 1.2; if (b.burla > 0.9) { quitar(b); return false; } }
    if (b.k !== 'c') { p.set(centro.x + x, y, centro.z + ZP + z); b.g.rotation.z = Math.sin(reloj * 6 + b.fase) * 0.08; b.s.position.set(p.x, 0.05, p.z); }
    if (b.hecho || r > 0.35) return true;
    const mejor = buscaPunyo(b, p);
    if (mejor) golpear(b, mejor.m, corta((mejor.m.pico.length() - 0.8) / 4, 0.03, 1), mejor.m.pico.clone()); return true;
  });
}

// ---------- Mandos, manos y guantes ----------
const vibra = (m, f, ms) => m.fuente?.gamepad?.hapticActuators?.[0]?.pulse?.(f, ms)?.catch?.(() => {});
const mandos = [0, 1].map((i) => { const m = { ctrl: xr.getController(i), agarre: xr.getControllerGrip(i), dedos: xr.getHand(i), fuente: null }; escena.add(m.ctrl, m.agarre, m.dedos); m.ctrl.addEventListener('connected', (e) => { m.fuente = e.data; }); m.ctrl.addEventListener('disconnected', () => { m.fuente = null; });
  m.ctrl.addEventListener('selectstart', () => { arrancar(); if (j.estado === 'juega') return; m.ctrl.getWorldPosition(v1); v2.set(0, 0, -1).applyQuaternion(m.ctrl.getWorldQuaternion(q1)); const p = apuntado(v1.clone(), v2.clone()); if (p) elegir(p); }); return m; });
let botonA = false, brazosArriba = 0;
function leerManos(dt) {
  punyos.forEach((m) => { m.viva = false; }); let a = false; todo.getWorldQuaternion(q2).invert();
  for (const c of mandos) {
    if (!c.fuente || !['left', 'right'].includes(c.fuente.handedness)) continue; const m = punyos[c.fuente.handedness === 'right' ? 1 : 0], s = m.i ? -1 : 1; m.fuente = c.fuente;
    if (c.fuente.hand) { const k = c.dedos.joints['middle-finger-phalanx-proximal'], w = c.dedos.joints.wrist; if (!c.dedos.visible || !k || !w) continue; k.getWorldPosition(v1); w.getWorldQuaternion(q1); }
    else { if (!c.agarre.visible) continue; c.agarre.getWorldPosition(v1); c.ctrl.getWorldQuaternion(q1).multiply(QQ.setFromEuler(eu.set(-0.3, 0, s * 0.75))); if (c.fuente.gamepad?.buttons.slice(3, 6).some((b) => b?.pressed)) a = true; }
    todo.worldToLocal(m.pos.copy(v1)); m.malla.position.copy(m.pos); m.malla.quaternion.copy(q2).multiply(q1); m.viva = true;
  }
  if (a && !botonA) { if (j.estado === 'juega') pausa(true); else if (j.estado === 'pausa') pausa(false); } botonA = a;
  // sin mandos: las dos manos por encima de la cabeza un segundo hacen la pausa
  const arriba = j.estado === 'juega' && ejer.activo?.k !== 'U' && punyos.every((m) => m.viva && m.pos.y > cabeza.y + 0.16 && m.rapidez < 0.6); brazosArriba = arriba ? brazosArriba + dt : 0; if (brazosArriba > 1.1) { brazosArriba = 0; pausa(true); }
}
function velocidades(dt) { for (const m of punyos) { m.malla.visible = m.viva; if (!m.viva) { m.rapidez = 0; m.nueva = true; continue; } if (m.nueva) { m.antes.copy(m.pos); m.nueva = false; } v1.copy(m.pos).sub(m.antes).divideScalar(dt); m.antes.copy(m.pos); m.vel.lerp(v1, 0.6); m.rapidez = m.vel.length(); if (m.rapidez > m.pico.length()) m.pico.copy(m.vel); else m.pico.multiplyScalar(Math.exp(-dt * 7)); m.golpea = Math.max(0, m.golpea - dt); m.malla.scale.setScalar(1 + m.golpea * 1.2); } }

// ---------- Sin gafas: tocar las bolas en la pantalla ----------
let agachado2D = false, baja = 0, lado2D = 0, ladea = 0, jugando2D = false; const lz = renderer.domElement;
lz.addEventListener('pointerdown', (e) => { if (!jugando2D || j.estado !== 'juega') return; const toque2D = (m, z) => { v1.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, 0.5).unproject(camara).sub(camara.position).normalize(); m.puno2D = { t: 0, p: v1.multiplyScalar(z).add(camara.position).clone() }; }; if (ejer.roca && ejer.roca.T < reloj && ejer.roca.rota < 0) { const m = punyos[ejer.roca.vida % 2]; toque2D(m, 0.8); m.pos.copy(m.puno2D.p); ejer.pegar(m, 0.6, V(0, 0, -3)); return; } if (ejer.tocar()) { punyos.forEach((m) => toque2D(m, 0.75)); return; } let mejor = null, d = Math.min(150, innerWidth * 0.3); for (const b of bolas) { if (b.hecho || OBSTACULO.has(b.k) || b.T - reloj > 0.55) continue; v1.copy(b.g.position); todo.localToWorld(v1).project(camara); const q = Math.hypot((v1.x + 1) / 2 * innerWidth - e.clientX, (1 - v1.y) / 2 * innerHeight - e.clientY); if (q < d) { d = q; mejor = b; } } if (mejor) { const m = punyos[mejor.k === 'i' ? 0 : mejor.m]; golpear(mejor, m, 0.6, mejor.k === 'g' ? V(mejor.m ? -3 : 3, 0, -1) : mejor.k === 'a' ? V(0, 3, -1) : V(0, 0, -3)); m.puno2D = { t: 0, p: mejor.g.position.clone() }; } });
const agachar = (si) => { agachado2D = si; }; addEventListener('keydown', (e) => { if (!jugando2D) return; if (e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); agachar(true); } if (e.key === 'ArrowLeft') lado2D = -1; if (e.key === 'ArrowRight') lado2D = 1; if (e.key === 'Escape') pausa(); }); addEventListener('keyup', (e) => { if (e.key === 'ArrowDown' || e.key === ' ') agachar(false); if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') lado2D = 0; });
for (const [id, v] of [['#izq', -1], ['#der', 1]]) { $(id).addEventListener('pointerdown', () => { lado2D = v; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $(id).addEventListener(n, () => { if (lado2D === v) lado2D = 0; }); }
$('#abajo').addEventListener('pointerdown', () => agachar(true)); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('#abajo').addEventListener(n, () => agachar(false));
function guantes2D(dt) { baja += ((agachado2D ? 0.42 : 0) - baja) * Math.min(1, dt * 12); ladea += (lado2D * 0.36 - ladea) * Math.min(1, dt * 12); cabeza.set(ladea, 1.62 - baja, 0); for (const m of punyos) { const q = m.i ? 1 : -1; v1.set(cabeza.x + q * 0.19, cabeza.y - 0.27, -0.52); if (m.puno2D) { m.puno2D.t += dt; const f = m.puno2D.t / 0.24; if (f >= 1) m.puno2D = null; else v1.lerp(m.puno2D.p, Math.sin(f * Math.PI)); } m.malla.visible = jugando2D; m.malla.position.copy(v1); m.malla.rotation.set(0.35, q * 0.12, 0); m.viva = false; } }

// ---------- Un paso ----------
function cambiarFase(f) {
  faseAhora = f; if (f.tipo === 'asalto') { j.ambiente = f.num % 5; son.campana(); avisar(`Asalto ${f.num}: ${f.n}`, 3); decir(f.di, 4, 4, 0.8); } else { avisar('Calentamiento', 3); decir(f.di, 3.5, 4); }
}
const fondoMarcador = (g, w, h) => { g.fillStyle = 'rgba(20,26,54,.88)'; g.beginPath(); g.roundRect(0, 0, w, h, 48); g.fill(); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; }, barra = (g, x, y, w, f, c) => { g.fillStyle = '#39457a'; g.beginPath(); g.roundRect(x, y, w, 34, 17); g.fill(); if (f > 0) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, Math.max(34, w * Math.min(1, f)), 34, 17); g.fill(); } };
let alza = 0; // el marcador sube cuando algo grande lo taparía
function pintaEjercicio(n, zona, cuenta, f) { f = Math.round(f * 30) / 30; marcador.escribir([n, cuenta, f].join(), (g, w, h) => { fondoMarcador(g, w, h); g.fillStyle = '#ffcf3f'; g.font = `800 58px ${LETRA}`; g.fillText(n, 50, 84); g.textAlign = 'right'; g.fillStyle = '#b9c4ee'; g.font = `700 38px ${LETRA}`; g.fillText(zona, w - 50, 80); g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `800 140px ${LETRA}`; g.fillText(cuenta, 44, 226); barra(g, 50, 262, w - 100, f, '#5fe08a'); g.fillStyle = '#fff'; for (const k of [0, 1]) { const x = 74 + k * 40; g.beginPath(); g.ellipse(x, 344, 13, 22, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, 377, 9, 10, 0, 0, 7); g.fill(); } g.font = `700 42px ${LETRA}`; g.fillText('Pies quietos', 150, 374); }); }
function pintaPiedra(n, vida, fz, ro) { fz = Math.round(fz * 20) / 20; marcador.escribir(['piedra', n, fz].join(), (g, w, h) => { fondoMarcador(g, w, h); g.fillStyle = '#b9c4ee'; g.font = `700 42px ${LETRA}`; g.fillText('Coraza', 50, 78); g.fillText('Fuerza', 50, 312); g.fillStyle = '#fff'; g.font = `800 130px ${LETRA}`; g.fillText(n, 44, 200); barra(g, 50, 226, w - 100, vida, '#ff6f5e'); barra(g, 50, 334, w - 100, fz, fz >= ro.fuerte ? '#5fe08a' : fz >= ro.flojo ? '#ffcf3f' : '#ff9d8e'); g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.moveTo(50 + (w - 100) * ro.fuerte, 322); g.lineTo(50 + (w - 100) * ro.fuerte, 380); g.stroke(); }); }
// Acabó antes de tiempo: bolas hasta que empiece lo siguiente
function seguir(hasta) { for (let n = Math.floor(reloj / cl.t8); n * cl.t8 < hasta; n++) relleno(j.nivel, sentado(), azar).forEach((e) => { const T = n * cl.t8 + e.b * j.seg; if (T > reloj + 1.3 && T < hasta - j.seg * 0.5) j.cola.push({ e, T }); }); }
function pintaCarrera() { const { v, puesto, s: m } = carrera.e, km = Math.round(v * 3.6), f = Math.round(Math.min(1, m / LARGO) * 60) / 60; marcador.escribir(['carrera', km, puesto, f].join(), (g, w, h) => { fondoMarcador(g, w, h); g.fillStyle = '#b9c4ee'; g.font = `700 42px ${LETRA}`; g.fillText('Velocidad', 50, 78); g.fillText('Vas', 470, 78); g.font = `800 136px ${LETRA}`; g.fillStyle = '#fff'; g.fillText(km, 44, 214); const a = g.measureText(km).width; g.fillStyle = '#ffcf3f'; g.fillText(puesto + '.º', 462, 214); g.font = `700 42px ${LETRA}`; g.fillStyle = '#b9c4ee'; g.fillText('km/h', 58 + a, 212); g.fillText(`Quedan ${Math.max(0, Math.round((1 - f) * LARGO / 10) * 10)} metros`, 50, 300); barra(g, 50, 336, w - 100, f, '#5fe08a'); }); }
function adaptar() { const n = j.ultimos.length; if (n < 10) return; const b = j.ultimos.reduce((s, x) => s + x, 0) / n; if (b > 0.92) j.nivel = Math.min(cl.tope, j.nivel + 0.34); else if (b < 0.6) j.nivel = Math.max(0, j.nivel - 0.6); }
function paso(dt) {
  reloj += j.estado === 'pausa' ? 0 : dt;
  j.reloj = reloj; if (simula) simula(dt); else if (xr.isPresenting) leerManos(dt); else guantes2D(dt); velocidades(dt); if (!xr.isPresenting) punyos.forEach((m) => { m.malla.visible = jugando2D; });
  centro.x += (corta(cabeza.x, -0.5, 0.5) - centro.x) * Math.min(1, dt * 0.8); centro.z += (corta(cabeza.z, -0.5, 0.5) - centro.z) * Math.min(1, dt * 0.8);
  if (j.estado === 'juega' && enCarrera()) {
    if (reloj < 3 && cabeza.y > j.alto) j.alto = cabeza.y; const q = Math.ceil(3.2 - reloj); if (q !== j.cuenta && q >= 0) { j.cuenta = q; if (q <= 3) { son.cuenta(q === 0); avisar(q ? String(q) : '¡Ya!', 0.9); } }
    const llega = carrera.paso(dt, xr.isPresenting || !!simula); cancion(carrera.e.hito); carrera.nuevas().forEach((c) => bolas.push(carrera.crearCosa(c))); moverBolas(dt); pintaCarrera(); if (llega) acabarCarrera();
  } else if (j.estado === 'juega') {
    if (reloj < cl.t8 && cabeza.y > j.alto) j.alto = cabeza.y; // aprende tu altura al principio
    const bn = reloj / cl.t8, f = cl.fases.find((x) => bn >= x.desde && bn < x.hasta); if (f && f !== faseAhora) cambiarFase(f); if (bn >= cl.frases) { acabar(); return; }
    if (bn < 1) { const q = Math.ceil((cl.t8 - reloj) / j.seg); if (q !== j.cuenta) { j.cuenta = q; if (q <= 3 && q > 0) { son.cuenta(false); avisar(String(q), 0.9); } } }
    while (sig < cl.frases && sig * cl.t8 - cl.viaje - 0.1 < reloj) { const x = cl.fases.find((y) => sig >= y.desde && sig < y.hasta); adaptar(); const nueva = frase(x, sig, j.nivel, sentado(), azar), riv = nueva.filter((e) => 'ehc'.includes(e.k)); if (riv.length) rivales.llama(sig, sig * cl.t8 + riv[0].b * j.seg, sig * cl.t8 + riv[riv.length - 1].b * j.seg, cl.viaje); nueva.forEach((e) => { e.num = sig; const T = sig * cl.t8 + e.b * j.seg; if (T > reloj + 0.8) j.cola.push({ e, T }); }); sig++; }
    j.cola = j.cola.filter((q) => { if (q.T - cl.viaje > reloj) return true; lanzar(q.e, q.T); const b = bolas[bolas.length - 1]; if (b && b.T - reloj < cl.viaje - 0.3) b.tarde = true; return false; });
    const s16 = j.seg / 4; while (pasoM * s16 < reloj + 0.12) { const x = cl.fases.find((y) => pasoM / 32 >= y.desde && pasoM / 32 < y.hasta), fz = !x ? 1 : x.tipo === 'calienta' ? 1 : x.tipo === 'asalto' ? (pasoM / 32 > x.hasta - 3 || j.nivel > 2.4 ? 3 : 2) : 0; pasoMusica(pasoM, pasoM * s16 - reloj, fz, s16); pasoM++; }
    moverBolas(dt); ejer.paso(dt); rivales.mover(dt);
    const sobra = ejer.sobra(); if (sobra) seguir(sobra);
    const fin = f ? Math.max(0, Math.ceil((f.hasta - bn) * cl.t8)) : 0, pct = (x) => Math.round(x * 20) / 20; const ea = ejer.activo, ro = ejer.roca; alza += ((ro || ea?.k === 'P' ? 1 : 0) - alza) * Math.min(1, dt * 4); if (camara.aspect >= 1 || xr.isPresenting) marcador.malla.position.y = 2.05 + 1.0 * alza; if (ea && ea.T - reloj < 1) pintaEjercicio(ea.n, ea.zona, ea.seg ? `${Math.max(0, Math.ceil(ea.meta - ea.cuenta))} s` : `${ea.cuenta} de ${ea.meta}`, ea.cuenta / ea.meta); else if (ro && ro.T - reloj < 1.8) pintaPiedra(Math.max(0, ro.vida), ro.vida / ro.total, ro.ultima, ro); else marcador.escribir([f?.n, f?.num, fin, j.racha, pct(j.fuerza), pct(j.precision)].join(), (g, w, h) => {
      g.fillStyle = 'rgba(20,26,54,.88)'; g.beginPath(); g.roundRect(0, 0, w, h, 48); g.fill(); g.textBaseline = 'alphabetic'; g.fillStyle = '#b9c4ee'; g.font = `700 38px ${LETRA}`; g.textAlign = 'left'; g.fillText(!f ? 'Prepárate' : f.tipo === 'asalto' ? `Asalto ${f.num} de ${f.de}` : f.n, 50, 74); g.textAlign = 'right'; g.fillText('Racha', w - 50, 74); g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `800 140px ${LETRA}`; g.fillText(`${Math.floor(fin / 60)}:${String(fin % 60).padStart(2, '0')}`, 44, 208); g.textAlign = 'right'; g.fillStyle = '#ffcf3f'; g.fillText(j.racha, w - 50, 208);
      g.textAlign = 'left'; g.fillStyle = '#b9c4ee'; g.font = `700 36px ${LETRA}`; g.fillText('Fuerza', 50, 284); g.fillText('Precisión', 50, 356); for (const [y, q, c] of [[258, j.fuerza, '#ff6f5e'], [330, j.precision, '#35c9bd']]) { g.fillStyle = '#39457a'; g.beginPath(); g.roundRect(250, y, 500, 30, 15); g.fill(); g.fillStyle = c; g.beginPath(); g.roundRect(250, y, Math.max(30, 500 * pct(q)), 30, 15); g.fill(); }
    });
  } else { tocarPads(); if (j.estado === 'fin' && carrera.e) carrera.paso(dt, true); }
  aviso.malla.visible = j.estado === 'juega' && reloj < avisoHasta; if (xr.isPresenting) aviso.malla.position.y = Math.max(2.1, j.alto + 0.85);
  flotan = flotan.filter((f) => { f.t += dt; f.r.malla.position.y += dt * 0.35; f.r.malla.material.opacity = Math.min(1, 2.4 - f.t * 3); if (f.t > 0.8) { todo.remove(f.r.malla); f.r.malla.material.map.dispose(); f.r.malla.material.dispose(); return false; } return true; });
  const am = AMBIENTES[j.ambiente], ka = Math.min(1, dt * 0.35); C.u.uHor.value.lerp(am[0], ka); C.u.uCen.value.lerp(am[1], ka); C.u.uTinte.value.lerp(am[2], ka); C.partes.estrellas.visible = j.ambiente === 3;
  C.moverOla(dt); if (!carrera.e) C.mover(0, P0, reloj); moverGotas(dt); if (j.estado !== 'pausa') moverBruno(dt);
}

// ---------- Bucle, gafas y pantalla ----------
let mira2D = 0, ultimo = 0, colocar = 0, lento = 0, ligereza = 0; const P0 = V(), MUNDO0 = new THREE.Matrix4();
C.trazar(3); C.crearBosque(); C.sitio(0, 0, 0, P0); C.mundo.matrix.compose(P0, new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -C.angulo(0)), V(1, 1, 1)).invert(); MUNDO0.copy(C.mundo.matrix); C.borrar(1.05);
function situar(x, z, a) { todo.rotation.y = a; todo.position.set(x, 0, z); todo.updateMatrixWorld(true); C.mundo.matrixWorldNeedsUpdate = true; C.u.uAlCoche.value.copy(todo.matrixWorld).invert(); } situar(0, 0, 0);
function calibrar(pose) { const { position: p, orientation: o } = pose.transform; q1.copy(o); v1.set(0, 0, -1).applyQuaternion(q1).setY(0).normalize(); situar(p.x, p.z, Math.atan2(-v1.x, -v1.z)); centro.set(0, 0, 0); todo.worldToLocal(cabeza.copy(p)); if (j.estado !== 'juega') mostrarMenu(); }
ponerVuelta(escena, renderer);
renderer.setAnimationLoop((now, cuadro) => {
  const dt = Math.min(0.05, (now - ultimo) / 1000 || 0.016); ultimo = now;
  if (xr.isPresenting && cuadro) { const pose = cuadro.getViewerPose(xr.getReferenceSpace()); if (!pose) return; if (colocar && !--colocar) calibrar(pose); todo.worldToLocal(cabeza.copy(pose.transform.position)); { const b = carrera.borde, o = j.estado === 'juega' && carrera.e ? 0.75 * Math.min(1, carrera.e.v / 3.5) : 0; b.material.opacity += (o - b.material.opacity) * Math.min(1, dt * 3); b.visible = b.material.opacity > 0.02; b.quaternion.copy(pose.transform.orientation); b.position.copy(pose.transform.position).add(v1.set(0, 0, -0.6).applyQuaternion(b.quaternion)); } lento += ((dt > 0.0175 && dt < 0.05 ? 1 : 0) - lento) * Math.min(1, dt / 2.5); if (lento > 0.5 && ligereza < 2 && !colocar) { lento = 0; ligereza++; if (ligereza === 1) xr.setFoveation(1); else C.aligerar(); } }
  else { if (document.hidden) return; camara.position.set(cabeza.x, cabeza.y, 0.3); const mira = { L: -2.2, U: 1.9 }[ejer.activo?.k] || 0; mira2D += (mira - mira2D) * Math.min(1, dt * 4); camara.lookAt((camara.aspect > 1 ? 0.12 : 0.02) + cabeza.x * 0.6, cabeza.y - 0.28 + mira2D, -4); camara.rotateZ(-cabeza.x * 0.25); }
  paso(Math.max(dt, 0.001)); renderer.render(escena, camara);
});
// En un móvil en vertical, el marcador y Bruno se acercan al centro para que se vean
function adornos() { const m = !xr.isPresenting && camara.aspect < 1; marcador.malla.position.set(m ? -0.85 : -1.8, m ? 2.75 : 2.05, m ? -4.6 : -3); marcador.malla.rotation.y = m ? 0.15 : 0.5; BRUNO.set(m ? 1.15 : 2.2, 1.74, m ? -4.4 : -3.2); if (co) co.raiz.position.copy(BRUNO); pelota.position.set(BRUNO.x, 0.42, BRUNO.z - 0.15); sombraB.position.set(BRUNO.x, 0.05, BRUNO.z - 0.1); globo.malla.position.set(m ? 0.95 : 2.0, 2.42, BRUNO.z + 0.05); globo.malla.rotation.y = m ? -0.2 : -0.5; }
function medir() { if (xr.isPresenting) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(innerWidth, innerHeight); camara.aspect = innerWidth / innerHeight; camara.fov = innerWidth > innerHeight ? 66 : 82; camara.updateProjectionMatrix(); adornos(); } addEventListener('resize', medir); medir();
poniendo(false); marcador.malla.visible = false; pintarMenu(); if (guardado.clases) $('#record').textContent = `${guardado.clases} ${guardado.clases === 1 ? 'clase hecha' : 'clases hechas'} · récord: ${guardado.record} puntos`;
document.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', () => { const [k, v] = b.dataset.op.split(':'); opciones[k] = k === 'minutos' ? +v : v; pintarMenu(); }));
$('#aqui').addEventListener('click', () => { document.body.classList.add('jugando'); jugando2D = true; situar(0, 0, 0); centro.set(0, 0, 0); empezar(); });
$('#final button').addEventListener('click', () => (j.estado === 'pausa' ? pausa(false) : empezar())); $('#pausa').addEventListener('click', () => pausa());
const salir = () => { document.body.classList.remove('jugando'); jugando2D = false; j.estado = 'menu'; vaciar(); j.cola = []; faseAhora = null; $('#final').hidden = true; poniendo(false); marcador.malla.visible = false; globo.malla.visible = false; C.borrar(1.05); }; $('#salir').addEventListener('click', salir);
const boton = $('#gafas'), sin = (t) => { $('#sin').hidden = false; if (t) $('#sin').textContent = t; }; if (navigator.xr?.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then((si) => { if (si) boton.hidden = false; else sin(); }).catch(() => sin()); else sin();
boton.addEventListener('click', async () => {
  arrancar(); boton.disabled = true; try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] }); await Promise.allSettled(['700', '800'].map((w) => document.fonts.load(w + ' 40px "Bricolage Grotesque"')));
    s.addEventListener('end', () => { colocar = 0; situar(0, 0, 0); salir(); punyos.forEach((m) => { m.malla.visible = false; m.fuente = null; }); boton.disabled = false; setTimeout(medir, 100); }); s.addEventListener('visibilitychange', () => { if (s.visibilityState !== 'visible') { pausa(true); silencio(true); } else silencio(false); });
    salir(); colocar = 12; await xr.setSession(s); adornos(); xr.getReferenceSpace().addEventListener('reset', () => { colocar = 5; });
  } catch (e) { console.warn(e); boton.disabled = false; sin('No he podido entrar en las gafas. Prueba otra vez.'); }
});
document.addEventListener('visibilitychange', () => { if (xr.isPresenting) return; if (document.hidden) pausa(true); silencio(document.hidden); });
if (new URLSearchParams(location.search).has('prueba')) window.prueba = { cualSuena, set simula(f) { simula = f; }, j, C, THREE, renderer, escena, camara, todo, manos: mandos, punyos, opciones, paso, empezar, pausa, pads, cabeza, get bolas() { return bolas; }, get reloj() { return reloj; }, get cl() { return cl; }, get fase() { return faseAhora; }, agachar, girar: (v) => { lado2D = v; }, golpear, ejer, rivales, carrera };
