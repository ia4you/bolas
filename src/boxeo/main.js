// Turel Box: un torneo de boxeo contra la pandilla. Golpes de pintura, esquivas a cámara lenta y un mundo que pierde el color.
import '@fontsource/bricolage-grotesque/700.css'; import '@fontsource/bricolage-grotesque/800.css'; import '@fontsource/instrument-sans/400.css'; import '@fontsource/instrument-sans/600.css'; import '../persecucion/estilo.css'; import './estilo.css';
import * as THREE from 'three';
import { Bloque, rotulo, bocadillo, LETRA } from '../persecucion/piezas.js';
import { crearRing, color, destenir, lienzo, hex, V, PI, CORAL, TURQUESA, ORO, MORADO, ROSA } from './ring.js';
import { crearRival, guanteG, R_CABEZA, R_CUERPO, R_GUANTE } from './rival.js';
import { RIVALES, NIVELES, TU, ASALTOS, SEGUNDOS } from './reglas.js';
import { son, arrancar, pausar as pausarSonido, musica, pararMusica, preparar, oyendo } from './sonido.js';
import { ponerVuelta } from '../vuelta.js';

const $ = (s) => document.querySelector(s), corta = THREE.MathUtils.clamp, azar = Math.random, de = (l) => l[Math.floor(azar() * l.length)];
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; $('#escena').append(renderer.domElement);
const xr = renderer.xr; xr.setReferenceSpaceType('local-floor'); xr.setFramebufferScaleFactor(1.1); xr.setFoveation(0.8);
const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(70, 1, 0.05, 200), todo = new THREE.Group(); escena.add(todo);
const guardado = (() => { try { return JSON.parse(localStorage.getItem('boxeo')) || {}; } catch { return {}; } })(), guardar = () => { try { localStorage.setItem('boxeo', JSON.stringify(guardado)); } catch { /* sin guardar */ } };
guardado.ganados ||= 0; const op = { nivel: 'suave', postura: 'pie', ...guardado.op, rival: Math.min(guardado.ganados, RIVALES.length - 1) };
const COLOR = [new THREE.Color(CORAL), new THREE.Color(TURQUESA)], OROC = new THREE.Color(ORO), v1 = V(), v2 = V(), v3 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), qa = new THREE.Quaternion(), eu = new THREE.Euler();
// La galería pulsa el botón nada más cargar la página: si aún se está montando el ring, se recuerda y se entra al acabar
let pronto = true, pedido = false; $('#gafas').addEventListener('click', () => { if (pronto) { pedido = true; $('#gafas').disabled = true; } });
await Promise.race([Promise.all(['700', '800'].map((w) => document.fonts.load(`${w} 40px ${LETRA}`))), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
const ring = crearRing(todo, renderer); xr.enabled = true;

// ---------- Guantes ---------- Palidecen cuando te cansas
const punyos = [0, 1].map((i) => { const m = new THREE.Mesh(guanteG(i ? TURQUESA : CORAL, i ? -1 : 1), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.27 })), u = { value: 0 }; m.material.onBeforeCompile = (s) => { s.uniforms.palido = u; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float palido;\nvoid main() {').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8), palido);'); }; m.visible = false; m.frustumCulled = false; todo.add(m); return { i, malla: m, palido: u, pos: V(), pega: V(), antes: V(), vel: V(), pico: V(), rapidez: 0, viva: false, listo: true, donde: V(), desde: 0, golpea: 0, fuente: null, sale: false }; });
const vibra = (m, f, ms) => m.fuente?.gamepad?.hapticActuators?.[0]?.pulse?.(corta(f, 0, 1), ms)?.catch?.(() => {}), vibran = (f, ms) => punyos.forEach((m) => vibra(m, f, ms));

// ---------- Sombras, gotas, carteles ----------
const sombraT = lienzo(64, 64, (g) => { const d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(20,8,50,.55)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); }), sombraR = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: sombraT, transparent: true, depthWrite: false })); sombraR.position.y = 0.015; sombraR.renderOrder = 1; todo.add(sombraR);
const MAXG = 260, gotas = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ roughness: 0.2 }), MAXG); gotas.frustumCulled = false; gotas.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXG * 3), 3); todo.add(gotas); const gs = Array.from({ length: MAXG }, () => ({ t: 9, dura: 1.1, p: V(), v: V(), r: 0 })), M4 = new THREE.Matrix4(), QQ = new THREE.Quaternion(), EE = V(), Z1 = V(0, 0, 1), cc = new THREE.Color(); let gi = 0;
function salpicar(p, c, n, empuje, f = 1, dura = 1.1) { for (let i = 0; i < n; i++) { const g = gs[gi]; g.t = 0; g.dura = dura; g.p.copy(p); g.v.randomDirection().multiplyScalar(0.7 + azar() * 2.2 * f).addScaledVector(empuje, 0.2 + azar() * 0.3); g.v.z = Math.min(g.v.z, 0.5); g.v.y += 0.8; g.r = 0.01 + azar() * 0.02; gotas.setColorAt(gi, cc.copy(c).lerp(OROC, azar() < 0.2 ? 0.8 : 0)); gi = (gi + 1) % MAXG; } gotas.instanceColor.needsUpdate = true; }
function confeti() { for (const c of [COLOR[0], COLOR[1], OROC, new THREE.Color(MORADO), new THREE.Color(ROSA)]) for (const x of [-1.2, 1.2]) salpicar(v2.set(x, 2.8, -2), c, 24, v3.set(0, 1.4, 0), 1.5, 2.6); }
function moverGotas(dt) { let algo = false; gs.forEach((g, i) => { if (g.t > g.dura || g.p.z > cabeza.z - 0.32) { g.t = 9; gotas.setMatrixAt(i, M4.makeScale(0, 0, 0)); return; } algo = true; g.t += dt; g.v.y -= (g.dura > 2 ? 2 : 6.5) * dt; if (g.dura > 2) g.v.multiplyScalar(Math.exp(-dt * 1.3)); g.p.addScaledVector(g.v, dt); if (g.p.y < 0.03) { g.p.y = 0.03; g.v.set(0, 0, 0); } const e = g.r * Math.min(1, (g.dura - g.t) * 3), l = g.v.length(); QQ.setFromUnitVectors(Z1, l > 0.1 ? v1.copy(g.v).divideScalar(l) : Z1); gotas.setMatrixAt(i, M4.compose(g.p, QQ, EE.set(e, e, e * (1 + Math.min(1.6, l * 0.3))))); }); gotas.visible = algo; gotas.instanceMatrix.needsUpdate = true; }
const aviso = rotulo(1100, 240, 1.5); aviso.malla.position.set(0, 2.25, -1.9); aviso.malla.visible = false; todo.add(aviso.malla); let avisoHasta = 0; const avisar = (t, seg = 1.6, fondo = '#ffc93d') => { aviso.escribir(t + fondo, (g, w, h) => bocadillo(g, w, h, t, { fondo, tinta: '#1b1440', tam: t.length > 22 ? 62 : 92 })); avisoHasta = reloj + seg; };
const globo = rotulo(860, 240, 0.8); globo.malla.visible = false; destenir(globo.malla.material); todo.add(globo.malla); let globoHasta = 0; function dice(t, seg = 1.7) { if (!t) return; globo.escribir(t, (g, w, h) => bocadillo(g, w, h, t, { tam: 66 })); globoHasta = reloj + seg; r?.hablar(seg * 0.6); }
const FL = 8, flotan = Array.from({ length: FL }, () => { const q = rotulo(420, 128, 0.42); q.malla.visible = false; todo.add(q.malla); return { q, t: 9 }; }); let fi = 0; function flotar(t, p, c = '#fff') { const f = flotan[fi = (fi + 1) % FL]; f.t = 0; f.q.escribir(t + c + reloj, (g, w, h) => { g.font = `800 74px ${LETRA}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = 'rgba(27,20,64,.85)'; g.strokeText(t, w / 2, h / 2); g.fillStyle = c; g.fillText(t, w / 2, h / 2); }); f.q.malla.position.copy(p); f.q.malla.visible = true; }
// La flecha que enseña hacia dónde apartarse, solo las primeras veces
const flecha = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, map: lienzo(256, 256, (g) => { g.fillStyle = '#ffc93d'; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.strokeStyle = '#1b1440'; g.lineWidth = 34; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(58, 128); g.lineTo(192, 128); g.moveTo(138, 72); g.lineTo(196, 128); g.lineTo(138, 184); g.stroke(); }) })); flecha.visible = false; flecha.renderOrder = 25; todo.add(flecha);
// Dianas de la cámara lenta: coral para la izquierda, turquesa para la derecha
const dianas = [CORAL, TURQUESA].map((c, i) => { const R = 0.085, t = (r, g) => new THREE.TorusGeometry(r, g, 8, 28), m = new THREE.Mesh(new Bloque().pon(t(R, R * 0.14), c).pon(t(R * 0.6, R * 0.09), 0xffffff).pon(new THREE.CylinderGeometry(R * 0.3, R * 0.3, 0.012, 18), c, [0, 0, 0], { rot: [PI / 2, 0, 0] }).geo(), new THREE.MeshBasicMaterial({ vertexColors: true })); m.visible = false; todo.add(m); return { m, i, viva: false, zona: 'cabeza' }; });
// Los colores que hay que atrapar cuando te tumban
const COLORES = [CORAL, TURQUESA, ORO, MORADO, ROSA, 0x5fe08a, 0x4f8dff], alados = COLORES.map((c) => { const E = new THREE.SphereGeometry(1, 20, 14), F = new THREE.SphereGeometry(1, 8, 6), b = new Bloque().pon(E, c); for (const k of [-1, 1]) b.pon(F, 0x14181d, [k * 0.32, 0.18, 0.9], { esc: [0.12, 0.18, 0.08] }).pon(F, 0xffffff, [k * 0.29, 0.26, 0.98], { esc: 0.045 }).pon(new THREE.ConeGeometry(0.28, 0.9, 12), 0xffffff, [k * 1.15, 0.35, -0.2], { esc: [1, 1, 0.35], rot: [0, 0, -k * 1.1] }); b.pon(new THREE.TorusGeometry(0.2, 0.035, 6, 14, PI), 0x3a1020, [0, -0.12, 0.96], { rot: [0.1, 0, PI] }); const m = new THREE.Mesh(b.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.2 })); m.scale.setScalar(0.085); m.visible = false; todo.add(m); return { m, c: new THREE.Color(c), viva: false }; });
const numero = rotulo(420, 420, 0.85); numero.malla.position.set(0, 2.45, -2.3); numero.malla.visible = false; todo.add(numero.malla); const ponNumero = (n) => { numero.malla.visible = true; numero.escribir(String(n), (g, W) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 300px ${LETRA}`; g.lineJoin = 'round'; g.lineWidth = 30; g.strokeStyle = '#1b1440'; g.strokeText(n, W / 2, W / 2 + 12); g.fillStyle = '#fff'; g.fillText(n, W / 2, W / 2 + 12); }); };

// ---------- El combate ----------
// estado: 'menu', 'sale' (cuenta atrás), 'pelea', 'cuenta' (el rival en el suelo), 'caida' (tú en el suelo), 'entre' (entre asaltos), 'fin', 'pausa'
let reloj = 0, r = null, simula = null; const cabeza = V(0, 1.62, 0), centro = V();
const j = { estado: 'menu', t: 0, alto: 1.62, vida: TU.vida, aire: 1, lento: 0, asalto: 1, queda: SEGUNDOS, tu: 0, el: 0, dado: [0, 0, 0], cobrado: [0, 0, 0], caidas: 0, tumbas: 0, racha: 0, ultimo: 0, sinDano: 9, visto: {} }, E = () => j.estado, nivel = () => NIVELES[op.nivel], def = () => RIVALES[op.rival], sentado = () => op.postura === 'sentado';
const peleando = () => E() === 'pelea', va = (e) => { j.estado = e; j.t = 0; vuelta(); };
let pidiendo = 0; async function traerRival() { const n = ++pidiendo, d = def(); if (r?.def === d) return r; const nuevo = await crearRival(d, todo); if (n !== pidiendo) { nuevo.quitar(); return null; } r?.quitar(); r = nuevo; r.ver(true); ring.rotular(d.n); return r; }
const pintarMarcador = (pie) => { const s = Math.max(0, Math.ceil(j.queda)), d = r?.def || def(); ring.marcador(`Asalto ${Math.min(j.asalto, ASALTOS)} de ${ASALTOS}`, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, j.tu, j.el, d.n, pie, d.color); };
async function empezar() {
  if (j.cargando) return; j.cargando = true; arrancar(); guardado.op = { ...op }; guardar(); try { await traerRival(); } catch (e) { console.warn(e); } j.cargando = false; if (!r) return;
  Object.assign(j, { vida: TU.vida, aire: 1, lento: 0, asalto: 1, tu: 0, el: 0, dado: [0, 0, 0], cobrado: [0, 0, 0], caidas: 0, tumbas: 0, racha: 0, sinDano: 9, golpes: 0, esquivas: 0, bloqueos: 0, mejor: 0, visto: {}, alto: Math.max(sentado() ? 0.9 : 1.1, cabeza.y) });
  r.tamano(j.alto); r.preparar(def().vida * nivel().vida); poniendo(false); $('#final').hidden = true; preparar(def().id); dice(def().frases.empieza, 2.6); asaltoNuevo();
}
function asaltoNuevo() { j.queda = SEGUNDOS; j.cuenta = 4; r.pose = 'espera'; r.descargar(); va('sale'); }
function ponerPaso(e) { r.pose = 'pelea'; r.espera = 1; va(e); }
function finAsalto() {
  const a = j.asalto - 1, gana = j.dado[a] >= j.cobrado[a]; gana ? j.tu++ : j.el++; son.gong(); son.publico(0.7); ring.animar(0.8); j.lento = 0; ocultarDianas(); r.descargar(); r.aturdido = 0; avisar(gana ? '¡Asalto para ti!' : `Asalto para ${def().n}`, 2.6, gana ? '#8fe8dc' : '#ffb3a8');
  if (j.tu === 2 || j.el === 2 || j.asalto === ASALTOS) { r.pose = j.tu > j.el ? 'espera' : 'gana'; va('acaba'); return; } j.asalto++; j.vida = Math.min(TU.vida, j.vida + 35); r.pose = 'espera'; va('entre');
}
const cuantos = (n, que) => `${n} ${que}${n === 1 ? '' : 's'}`;
function acabar(gana, ko) {
  j.gana = gana; ocultarDianas(); numero.malla.visible = false; alados.forEach((a) => { a.viva = a.m.visible = false; }); r.descargar(); const primera = gana && op.rival === guardado.ganados, campeon = gana && op.rival === RIVALES.length - 1; if (primera) guardado.ganados++;
  if (gana && ko) { const s = Math.round((j.asalto - 1) * SEGUNDOS + SEGUNDOS - j.queda), k = `ko-${def().id}-${op.nivel}`; if (!guardado[k] || s < guardado[k]) guardado[k] = s; j.seg = s; } else j.seg = 0; guardado.peleas = (guardado.peleas || 0) + 1; guardar();
  if (gana) { j.vida = TU.vida; color.value = 1; confeti(); son.gana(); musica('fin'); } else { r.pose = 'gana'; dice(def().frases.gana, 4); musica(''); } son.publico(1); ring.animar(1);
  j.titulo = campeon ? '¡Campeón del torneo!' : gana ? (ko ? '¡Fuera de combate!' : '¡Has ganado!') : `Gana ${def().n}`; j.resumen = [cuantos(j.golpes, 'golpe') + ' de pintura', `${cuantos(j.esquivas, 'esquiva')} · ${cuantos(j.bloqueos, 'parada')}`, `Mejor racha: ${cuantos(j.mejor, 'golpe')}`, ...(j.seg ? [`Lo has tumbado en ${Math.floor(j.seg / 60)}:${String(j.seg % 60).padStart(2, '0')}`] : []), primera && !campeon ? `Ahora te espera ${RIVALES[op.rival + 1].n}` : campeon ? 'El cinturón es tuyo' : gana ? '' : def().pista].filter(Boolean);
  va('fin'); if (primera && !campeon) op.rival++; mostrarMenu(); ventana(j.titulo, j.resumen, accion());
}
const accion = () => ({ pausa: 'Seguir', fin: j.gana ? (def() !== r?.def ? `Pelear con ${def().n}` : 'Otra vez') : 'Revancha' })[E()] || 'Pelear';

// Tú pegas
function pegar(m, zona, f, dir, punto) {
  if (!peleando()) return;
  const cansado = j.aire < 0.2, d = dianas.find((x) => x.viva && x.zona === zona && x.i === m.i), dano = (3 + 8 * f) * (zona === 'cabeza' ? 1 : 0.85) * (cansado ? 0.45 : 1) * (d ? 2.4 : 1) * (r.tras > 0 ? 1.3 : 1); m.golpea = 0.12;
  r.vida -= dano; j.dado[j.asalto - 1] += dano; j.golpes++; j.racha = reloj - j.ultimo < 1.6 ? j.racha + 1 : 1; j.mejor = Math.max(j.mejor, j.racha); j.ultimo = reloj; r.sacudir(dir, 0.35 + 0.65 * f, zona); r.manchar(punto, zona, COLOR[m.i], (zona === 'cabeza' ? 1.9 : 3) + dano * 0.13);
  vibra(m, 0.45 + 0.55 * f, 60 + 60 * f); son.golpe(f, !!d); son.pintura(f); salpicar(punto, COLOR[m.i], 10 + Math.round(16 * f), dir, 0.7 + f * 0.8); ring.animar(0.35 + 0.4 * f); if (f > 0.75 || d) son.publico(0.3);
  if (d) { d.viva = d.m.visible = false; flotar('¡Diana!', v1.copy(punto).add(v2.set(0, 0.25, 0)), '#ffe27a'); if (!dianas.some((x) => x.viva)) { j.lento = Math.max(j.lento, 0.8); r.aturdido = Math.max(r.aturdido, 0.9); } } else if (j.racha > 0 && j.racha % 5 === 0) { son.racha(); flotar(`¡${j.racha} seguidos!`, v1.copy(r.cabeza).add(v2.set(0.42, 0.05, 0.1)), '#ffe27a'); } else if (azar() < 0.1) dice(de(def().frases.cobra), 1);
  if (!r.enfado && def().id === 'sombra' && r.vida < r.total * 0.45) { r.enfado = true; avisar('¡Sombra se enfada!', 1.8, '#c9a4ff'); }
  if (r.vida <= 0) tumbar();
}
function tumbar() { r.vida = 0; j.tumbas++; j.lento = 0; j.gris = 0; ocultarDianas(); r.descargar(); r.aturdido = 0; r.pose = 'cae'; r.levanta = j.tumbas <= def().levanta; son.cae(); son.publico(1); ring.animar(1); vibran(1, 200); confeti(); dice(def().frases.cae, 2.4); avisar(`¡${def().n} al suelo!`, 1.6); j.cuenta = 0; va('cuenta'); }
// Golpes tuyos contra su cabeza, su cuerpo y sus guantes
const tramo = new THREE.Line3();
function misGolpes(dt) {
  for (const m of punyos) {
    if (!m.viva) continue; const libre = m.rapidez < 0.9 || m.pega.distanceTo(m.donde) > 0.15; if (!m.listo && reloj - m.desde > 0.12 && libre) m.listo = true;
    if (!m.sale && m.rapidez > 2) { m.sale = true; j.aire = Math.max(0, j.aire - 0.055); if (m.vel.z < -1) { r.reaccionar(m.pos.y > r.cuerpo.y + 0.25); } } else if (m.sale && m.rapidez < 1.1) m.sale = false;
    if (!m.listo || m.rapidez < 1.1 || !peleando()) continue; v3.copy(r.cuerpo).sub(m.pega); v3.y = 0; v3.normalize(); if (m.vel.dot(v3) < 0.5 && Math.abs(m.vel.x) + Math.abs(m.vel.y) < 1.5) continue;
    for (let k = 0; k < 3 && m.listo; k++) { v1.lerpVectors(m.antesPega, m.pega, (k + 1) / 3); const f = corta((m.pico.length() - 1.2) / 4.2, 0.03, 1), toca = (zona) => { m.listo = false; m.donde.copy(m.pega); m.desde = reloj; return zona; };
      if (r.aturdido <= 0 && r.puno.some((q) => q.distanceTo(v1) < R_GUANTE + 0.06)) { toca(); j.aire = Math.max(0, j.aire - 0.02); vibra(m, 0.25, 30); son.guardia(f); r.sacudir(m.pico, 0.15, 'cuerpo'); salpicar(v1, COLOR[m.i], 3, v2.set(0, 0, 0), 0.4); break; }
      if (r.cabeza.distanceTo(v1) < R_CABEZA + 0.075) { toca(); pegar(m, 'cabeza', f, m.pico.clone(), v1.clone()); break; }
      tramo.set(r.pecho0, r.pecho1); if (tramo.closestPointToPoint(v1, true, v2).distanceTo(v1) < R_CUERPO + 0.075) { toca(); pegar(m, 'cuerpo', f, m.pico.clone(), v1.clone()); break; } }
  }
}
// Él pega
const ESQUIVA = { d: 0.15, F: 0.17 };
function avisaGolpe(a) { if (a.k === 'x') return; if (a.k === 'F') { son.carga(); avisar('¡Golpe cargado! Esquívalo', 1.1, '#ffb3a8'); } else son.viento(0.2); j.visto[a.k] = (j.visto[a.k] || 0) + 1; j.flecha = op.rival === 0 && j.visto[a.k] < 4 || a.k === 'g' && j.visto.g < 3 ? a : null; }
function juzgar(a) {
  j.flecha = null; if (!peleando()) return; const s = a.i ? 1 : -1, dx = cabeza.x - a.meta.x, dy = cabeza.y - a.meta.y, F = a.k === 'F'; son.viento(0.7);
  const fuera = a.k === 'g' ? dy < -(sentado() ? 0.1 : 0.15) || cabeza.z > a.meta.z + 0.28 : Math.hypot(dx, Math.min(0, dy)) > ESQUIVA[a.k] || cabeza.z > a.meta.z + 0.3;
  if (fuera) { j.esquivas++; j.aire = Math.min(1, j.aire + 0.25); son.lento(); ring.animar(0.7); r.descargar(); r.tras = 0; r.aturdido = F ? 2.1 : 1.6; j.lento = F ? 1.9 : 1.4; flotar('¡Esquivado!', v1.set(cabeza.x + 0.3, cabeza.y + 0.22, cabeza.z - 0.8), '#8fe8dc'); const z = azar() < 0.5; dianas.forEach((d, i) => { d.viva = true; d.zona = (i === 0) === z ? 'cabeza' : 'cuerpo'; }); if (j.esquivas === 1) avisar('¡Todo va lento! Dale a las dianas', 1.9, '#8fe8dc'); return; }
  const cubre = punyos.find((m) => m.viva && (a.k === 'g' ? Math.hypot(m.pos.x - cabeza.x - s * 0.13, m.pos.y - cabeza.y + 0.04, m.pos.z - cabeza.z + 0.06) < 0.24 : m.pos.z < cabeza.z - 0.02 && Math.hypot(m.pos.x - a.meta.x, m.pos.y - cabeza.y + 0.06) < 0.17)); let dano = def().dano * nivel().dano * (F ? 2 : a.k === 'g' ? 1.2 : 1);
  if (cubre) { vibran(F ? 0.8 : 0.45, F ? 160 : 60); son.guardia(F ? 1 : 0.6); if (F) { dano *= 0.5; flotar('¡Ese no se para!', v1.set(cabeza.x, cabeza.y + 0.2, cabeza.z - 0.8), '#ffb3a8'); } else { j.bloqueos++; j.aire = Math.min(1, j.aire + 0.05); if (j.bloqueos < 4) flotar('¡Parado!', v1.set(cabeza.x, cabeza.y + 0.2, cabeza.z - 0.8), '#fff'); return; } }
  j.vida -= dano; j.cobrado[j.asalto - 1] += dano; j.sinDano = 0; j.racha = 0; j.golpeado = 1; vibran(1, F ? 260 : 140); son.teDan(F ? 1 : 0.6); ring.animar(0.6); if (azar() < 0.4) dice(de(def().frases.pega), 1.2); if (j.vida <= 0) meTumban();
}
const ocultarDianas = () => dianas.forEach((d) => { d.viva = d.m.visible = false; });
// Te han tumbado: el mundo se queda gris y hay que atrapar los colores antes de que cuenten diez
function meTumban() { j.vida = 0; j.lento = 0; ocultarDianas(); r.descargar(); r.pose = 'gana'; son.cae(); son.publico(0.8); if (j.caidas >= TU.colores.length) { va('perdido'); avisar('¡Fuera de combate!', 2.4, '#ffb3a8'); return; } const n = TU.colores[j.caidas++]; j.atrapados = 0; j.cuantos = n; j.cuenta = 0; j.cobrado[j.asalto - 1] += 25; alados.forEach((a, i) => { a.viva = a.m.visible = i < n; a.f = i / n * 2 * PI; a.t = 0; }); va('caida'); }
function caida(dt) {
  const n = Math.floor(j.t / 1.05); if (n !== j.cuenta && n > 0 && n <= 10) { j.cuenta = n; ponNumero(n); son.numero(n); } if (avisoHasta < reloj + 0.2) avisar(`Atrapa tus colores: ${j.atrapados} de ${j.cuantos}`, 0.6);
  alados.forEach((a, i) => { if (!a.viva) return; a.t += dt; const f = a.f + j.t * 0.55 * (i % 2 ? 1 : 0.85), ab = Math.min(1, a.t * 1.6); a.m.position.set(centro.x + Math.cos(f) * 0.44 * ab, j.alto - 0.16 + Math.sin(f * 1.0) * 0.27 * ab + 0.03 * Math.sin(reloj * 5 + i), centro.z - 0.5 - 0.06 * Math.sin(f * 2 + i)); a.m.lookAt(todo.localToWorld(v1.copy(cabeza))); a.m.rotateZ(0.25 * Math.sin(reloj * 14 + i)); for (const m of punyos) if (m.viva && (!jugando2D || m.p2) && m.pega.distanceTo(a.m.position) < 0.165) { atrapar(a, m); break; } });
  if (peleandoOtra()) return; if (j.t > 11.2) { acabar(false, true); }
}
function atrapar(a, m) { if (!a.viva) return; a.viva = a.m.visible = false; son.color(j.atrapados++); if (m) vibra(m, 0.7, 80); salpicar(a.m.position, a.c, 18, v3.set(0, 0, 0), 0.8); avisoHasta = 0; }
function peleandoOtra() { if (j.atrapados < j.cuantos) return false; j.vida = TU.vida * 0.6; numero.malla.visible = false; avisar('¡Arriba!', 1.2, '#8fe8dc'); son.racha(); son.publico(1); ring.animar(1); ponerPaso('pelea'); r.espera = 1.6; return true; }

// Un paso del combate
function combate(dt) {
  const lento = j.lento > 0 ? 0.3 : 1; j.lento = Math.max(0, j.lento - dt); const de0 = dt * lento;
  switch (E()) {
    case 'sale': { const q = 3 - Math.floor(j.t / 0.8); if (j.t < 1 && !sentado() && cabeza.y > j.alto) { j.alto = Math.min(cabeza.y, 2.05); r.tamano(j.alto); } if (q !== j.cuenta) { j.cuenta = q; if (q > 0) { son.cuenta(false); avisar(String(q), 0.75); } } if (j.t > 2.4) { son.campana(); avisar(j.asalto === 1 ? '¡A pelear!' : `¡Asalto ${j.asalto}!`, 1.1); ponerPaso('pelea'); if (j.asalto === 1) j.pista = reloj + 1.6; } break; }
    case 'pelea': j.queda -= dt; j.sinDano += dt; if (j.sinDano > 3) j.vida = Math.min(TU.vida, j.vida + TU.cura * dt); if (j.pista && reloj > j.pista) { avisar(def().pista, 3); j.pista = 0; } misGolpes(dt); if (peleando() && j.queda <= 0) finAsalto(); break;
    case 'cuenta': { const n = Math.min(10, Math.floor(j.t / 0.6)); if (n !== j.cuenta && n > 0) { j.cuenta = n; if (r.levanta && n === 8) { numero.malla.visible = false; r.pose = 'espera'; r.vida = r.total * 0.5; r.limpiar(7); avisar(`¡${def().n} se levanta!`, 1.2, '#ffb3a8'); son.publico(0.6); } else if (!r.levanta || n < 8) { ponNumero(n); son.numero(n); } } if (r.levanta ? j.t > 5.9 : j.t > 6.3) { if (r.levanta) ponerPaso('pelea'); else acabar(true, true); } break; }
    case 'caida': caida(dt); break;
    case 'perdido': if (j.t > 2.2) acabar(false, true); break;
    case 'entre': if (j.t > 2.6) asaltoNuevo(); break; // sin descansos largos: se sigue enseguida
    case 'acaba': if (j.t > 2) acabar(j.tu > j.el, false); break;
  }
  return de0;
}
function paso(dt) {
  reloj += dt; const quieto = E() === 'pausa'; if (!quieto) j.t += dt; if (simula) simula(dt); else if (xr.isPresenting) leerManos(); else guantes2D(dt); velocidades(dt); const c = Math.min(1, dt * 0.8); centro.x += (corta(cabeza.x, -0.45, 0.45) - centro.x) * c; centro.z += (corta(cabeza.z, -0.45, 0.45) - centro.z) * c;
  const cansa = j.aire; if (punyos.every((m) => m.rapidez < 1.4)) j.aire = Math.min(1, j.aire + dt * 0.24); else j.aire = Math.min(1, j.aire + dt * 0.08); if (cansa > 0.2 && j.aire <= 0.2 && peleando()) { avisar('Respira: baja el ritmo', 1.2, '#ffffff'); } punyos.forEach((m) => { m.palido.value += ((E() === 'pelea' ? corta((0.6 - j.aire) / 0.6, 0, 1) * 0.85 : 0) - m.palido.value) * Math.min(1, dt * 6); });
  let dr = dt; if (!quieto && !['menu', 'fin'].includes(E())) { dr = combate(dt); if (!['caida', 'perdido', 'fin'].includes(E())) pintarMarcador('Cuanta más pintura lleva, más cansado está'); } else if (!quieto || xr.isPresenting) tocarPads();
  if (r && !quieto) { r.mover(dr, dt, { cabeza, centro, alto: j.alto }, { tiempo: nivel().tiempo, pelea: peleando(), juzga: juzgar, avisa: avisaGolpe }); r.guantes.forEach((g) => { g.visible = r.g.visible; }); sombraR.visible = r.g.visible; sombraR.position.x = r.x; sombraR.position.z = r.z - r.tumbo * 0.8; sombraR.scale.set(0.95, 1, 0.8 + r.tumbo * 1.3); }
  // el color del mundo es tu vida
  j.golpeado = Math.max(0, (j.golpeado || 0) - dt * 2.2); const quiere = E() === 'caida' ? 0.05 + 0.5 * (j.atrapados / j.cuantos) : E() === 'perdido' ? 0 : ['menu', 'fin'].includes(E()) ? 1 : corta(j.vida / TU.vida * 1.15, 0.12, 1) * (1 - 0.6 * j.golpeado); color.value += (quiere - color.value) * Math.min(1, dt * (j.golpeado > 0.5 ? 14 : 3));
  dianas.forEach((d) => { if (d.viva && (r.aturdido <= 0 || !peleando())) d.viva = false; d.m.visible = d.viva; if (d.viva) { r.punto(d.zona, d.i ? 1 : -1, d.m.position); d.m.lookAt(todo.localToWorld(v1.copy(cabeza))); d.m.scale.setScalar(1 + 0.12 * Math.sin(reloj * 12)); } });
  const a = j.flecha; flecha.visible = !!a && r?.ataque === a && a.t > -0.7 && a.t < 0.1 && peleando(); if (flecha.visible) { const g = a.k === 'g', l = a.i ? -1 : 1; flecha.position.set(cabeza.x + (g ? 0 : l * 0.26), cabeza.y + (g ? 0.2 : 0.06), cabeza.z - 0.75); flecha.rotation.set(0, 0, g ? -PI / 2 : l > 0 ? 0 : PI); }
  aviso.malla.visible = reloj < avisoHasta && !['menu', 'fin', 'pausa'].includes(E()); const enCaida = E() === 'caida'; aviso.malla.scale.setScalar(enCaida ? 0.55 : 1); aviso.malla.position.set(centro.x, j.alto + (enCaida ? -0.5 : E() === 'cuenta' ? 0.2 : 0.62), centro.z - (enCaida ? 1 : 1.9)); ring.tablero.visible = !numero.malla.visible && (!aviso.malla.visible || enCaida); // el marcador se aparta mientras hay un aviso delante
  globo.malla.visible = !!r && reloj < globoHasta && !quieto && E() !== 'menu'; if (globo.malla.visible) { const lejos = corta(r.cabeza.distanceTo(cabeza) / 1.5, 0.55, 1.4); globo.malla.scale.setScalar(lejos); globo.malla.position.set(r.cabeza.x + 0.45 * lejos, r.cabeza.y + 0.32 * lejos, r.cabeza.z - 0.05); globo.malla.lookAt(todo.localToWorld(v1.copy(cabeza))); }
  if (numero.malla.visible) numero.malla.position.set(centro.x, j.alto + 1.05, centro.z - 2.3); flotan.forEach((f) => { if (f.t > 0.9) { f.q.malla.visible = false; return; } f.t += dt; f.q.malla.position.y += dt * 0.3; f.q.malla.material.opacity = Math.min(1, 2.6 - f.t * 2.9); });
  if (!quieto) musica(E() === 'fin' ? (j.gana ? 'fin' : '') : E() === 'menu' ? '' : def().id, E() === 'caida' || E() === 'perdido' ? 0.18 : j.lento > 0 ? 0.35 : 0.75); ring.mover(reloj, dt, peleando() ? 0.35 : E() === 'fin' && j.gana ? 0.9 : 0.25); moverGotas(dt);
}

// ---------- Menú ----------
const titulo = rotulo(1200, 620, 1.15); todo.add(titulo.malla); const pads = [];
function pad(f, x, w, grupo, valor, texto) {
  const g = new THREE.Group(), q = rotulo(Math.round(w * 1400), 154, w); g.add(q.malla); todo.add(g); const p = { g, q, f, x, w, h: 0.11, grupo, valor, texto, dentro: false, sobre: false, cerrado: () => grupo === 'rival' && valor > guardado.ganados, va: () => grupo === 'empezar' || (grupo === 'salir' ? E() === 'pausa' : E() !== 'pausa') };
  p.pinta = () => { const e = grupo === 'empezar', si = op[grupo] === valor, no = p.cerrado(), t = e ? accion() : texto; q.escribir([si, p.sobre, no, t].join(), (c, a, b) => { c.fillStyle = e ? (p.sobre ? '#ff8b7c' : '#ff6f5e') : no ? '#211a48' : si ? '#ffc93d' : p.sobre ? '#5d4cb8' : '#372c74'; c.beginPath(); c.roundRect(4, 4, a - 8, b - 8, 70); c.fill(); c.fillStyle = no ? '#7d72b0' : si ? '#1b1440' : '#fff'; let z = e ? 74 : 60; do c.font = `800 ${z}px ${LETRA}`; while (c.measureText(t).width > a - 70 && --z > 30); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, a / 2, b / 2 + 4); }); }; pads.push(p); return p;
}
RIVALES.forEach((d, i) => pad(0, (i - 1.5) * 0.245, 0.23, 'rival', i, d.n)); [['suave', 'Suave'], ['media', 'Media'], ['fuerte', 'Fuerte']].forEach(([v, t], i) => pad(1, (i - 1) * 0.27, 0.25, 'nivel', v, t)); [['pie', 'De pie'], ['sentado', 'Sentado']].forEach(([v, t], i) => pad(2, (i - 0.5) * 0.4, 0.38, 'postura', v, t)); pad(3.2, 0, 0.66, 'empezar', 1, ''); pad(1.9, 0, 0.5, 'salir', 1, 'Dejar el combate');
const poniendo = (si) => { pads.forEach((p) => { p.g.visible = si && xr.isPresenting && p.va(); }); titulo.malla.visible = si && xr.isPresenting; };
let esperaMenu = 0;
function elegir(p) { if (p.cerrado()) { son.mal(); return; } son.toque(); if (p.grupo === 'empezar') { if (E() === 'pausa') pausa(false); else if (reloj > esperaMenu) empezar(); return; } if (p.grupo === 'salir') { alMenu(); return; } op[p.grupo] = p.valor; if (E() === 'fin') va('menu'); if (p.grupo === 'rival') { ponerMenu(); } mostrarMenu(false); }
function ponerMenu() { traerRival().then((x) => { if (x && ['menu', 'fin'].includes(E())) { x.tamano(j.alto); x.descargar(); x.limpiar(); x.pose = 'menu'; x.vida = x.total; x.aturdido = 0; } }).catch((e) => console.warn(e)); }
function alMenu() { if (r) { r.descargar(); r.aturdido = 0; } j.lento = 0; j.vida = TU.vida; ocultarDianas(); alados.forEach((a) => { a.viva = a.m.visible = false; }); numero.malla.visible = false; pararMusica(false); musica(''); va('menu'); $('#final').hidden = true; ponerMenu(); ring.marcador('Torneo de la pandilla', '3 asaltos', 0, 0, def().n, 'Elige rival y dale a Pelear', def().color); mostrarMenu(); }
function mostrarMenu(mueve = true) {
  if (mueve) { esperaMenu = reloj + 1.1; const y = sentado() ? 1.6 : corta(cabeza.y, 1.05, 1.8); pads.forEach((p) => { p.g.position.set(centro.x + p.x, y - 0.3 - p.f * 0.125, centro.z - 0.52); p.g.rotation.x = -0.25; p.dentro = true; }); titulo.malla.position.set(centro.x - 1.02, y + 0.12, centro.z - 1.35); titulo.malla.rotation.y = 0.55; } poniendo(true); pintarPads();
  const d = def(), t = E() === 'fin' ? j.titulo : E() === 'pausa' ? 'Pausa' : `${d.n}, ${d.apodo}`, lin = E() === 'fin' ? j.resumen : E() === 'pausa' ? ['Descansa lo que necesites.', 'Para del todo si te mareas', 'o te duele algo.'] : [d.pista, 'Pega fuerte y rápido: a la cara o al cuerpo.', 'Apártate del puñetazo y agáchate en el gancho.', 'Sube los guantes para parar los golpes.', 'Si te pegan, el mundo pierde el color.', 'Pies quietos. Botón A: pausa.'];
  titulo.escribir(t + lin.join(), (g, w, h) => { g.fillStyle = 'rgba(18,13,48,.94)'; g.beginPath(); g.roundRect(0, 0, w, h, 56); g.fill(); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#ffc93d'; let z = 96; do g.font = `800 ${z}px ${LETRA}`; while (g.measureText(t).width > w - 110 && --z > 40); g.fillText(t, 56, 92); g.fillStyle = '#fff'; lin.forEach((l, i) => { let k = 47; do g.font = `700 ${k}px ${LETRA}`; while (g.measureText(l).width > w - 110 && --k > 28); g.fillText(l, 56, 200 + i * (lin.length > 5 ? 70 : 78)); }); });
}
function pintarPads() { pads.forEach((p) => p.pinta()); document.querySelectorAll('[data-op]').forEach((b) => { const [k, v] = b.dataset.op.split(':'); b.setAttribute('aria-pressed', String(op[k]) === v); if (k === 'rival') { b.disabled = +v > guardado.ganados; } }); const n = guardado.ganados; $('#record').textContent = n >= RIVALES.length ? 'Tienes el cinturón de campeón.' : n ? `Has ganado a ${n} de ${RIVALES.length}.` : ''; }
function tocarPads() { if (!xr.isPresenting && !simula) return; pads.forEach((p) => { if (!p.g.visible) return; let sobre = false, dentro = false; for (const m of punyos) { if (!m.viva) continue; p.g.worldToLocal(todo.localToWorld(v1.copy(m.pega))); if (Math.abs(v1.x) < p.w / 2 + 0.01 && Math.abs(v1.y) < p.h / 2 + 0.005 && v1.z < 0.2) { sobre = true; if (v1.z < 0.05 && v1.z > -0.3) dentro = true; } } const toca = dentro && !p.dentro && reloj > esperaMenu - 0.5; p.dentro = dentro; if (sobre !== p.sobre) { p.sobre = sobre; p.pinta(); } if (toca) { vibran(0.4, 40); elegir(p); } }); }
const rayo = new THREE.Raycaster(), apuntado = (o, d) => { rayo.set(o, d); const l = rayo.intersectObjects(pads.filter((p) => p.g.visible).map((p) => p.q.malla)); return l.length ? pads.find((p) => p.q.malla === l[0].object) : null; };
let antesDePausa = 'pelea', tPausa = 0; function pausa(si) { if (si && !['menu', 'fin', 'pausa'].includes(E())) { antesDePausa = E(); tPausa = j.t; j.estado = 'pausa'; pararMusica(true); r?.ver(false); vuelta(); mostrarMenu(); ventana('Pausa', ['Descansa lo que necesites.'], 'Seguir'); } else if (!si && E() === 'pausa') { j.estado = antesDePausa; j.t = tPausa; pararMusica(false); r?.ver(true); vuelta(); poniendo(false); $('#final').hidden = true; } }
function ventana(t, l, a) { $('#final').hidden = xr.isPresenting; $('#final h2').textContent = t; $('#final p').innerHTML = l.join('<br>'); $('#final button').textContent = a; }
// La burbuja de volver solo sale en los menús: en pleno combate se tocaría sin querer
const casa = ponerVuelta(escena, renderer); function vuelta() { if (casa) casa.g.visible = ['menu', 'fin', 'pausa'].includes(E()); }

// ---------- Mandos y manos ----------
const mandos = [0, 1].map((i) => { const m = { ctrl: xr.getController(i), agarre: xr.getControllerGrip(i), dedos: xr.getHand(i), fuente: null }; escena.add(m.ctrl, m.agarre, m.dedos); m.ctrl.addEventListener('connected', (e) => { m.fuente = e.data; }); m.ctrl.addEventListener('disconnected', () => { m.fuente = null; });
  m.ctrl.addEventListener('selectstart', () => { arrancar(); if (!['menu', 'fin', 'pausa'].includes(E())) return; m.ctrl.getWorldPosition(v1); v2.set(0, 0, -1).applyQuaternion(m.ctrl.getWorldQuaternion(q1)); const p = apuntado(v1.clone(), v2.clone()); if (p) elegir(p); }); return m; });
let botonA = false, arribaT = 0;
function leerManos() {
  punyos.forEach((m) => { m.viva = false; }); let a = false; todo.getWorldQuaternion(q2).invert();
  for (const c of mandos) {
    if (!c.fuente || !['left', 'right'].includes(c.fuente.handedness)) continue; const m = punyos[c.fuente.handedness === 'right' ? 1 : 0], s = m.i ? -1 : 1; m.fuente = c.fuente;
    if (c.fuente.hand) { const k = c.dedos.joints['middle-finger-phalanx-proximal'], w = c.dedos.joints.wrist; if (!c.dedos.visible || !k || !w) continue; k.getWorldPosition(v1); w.getWorldQuaternion(q1); }
    else { if (!c.agarre.visible) continue; c.agarre.getWorldPosition(v1); c.ctrl.getWorldQuaternion(q1).multiply(qa.setFromEuler(eu.set(-0.3, 0, s * 0.75))); if (c.fuente.gamepad?.buttons.slice(3, 6).some((b) => b?.pressed)) a = true; }
    todo.worldToLocal(m.pos.copy(v1)); m.malla.position.copy(m.pos); m.malla.quaternion.copy(q2).multiply(q1); m.pega.set(0, 0, -0.07).applyQuaternion(m.malla.quaternion).add(m.pos); m.viva = true;
  }
  if (a && !botonA) { if (E() === 'pausa') pausa(false); else pausa(true); } botonA = a;
  const arriba = !a && mandos.some((c) => c.fuente?.hand) && punyos.every((m) => m.viva && m.pos.y > cabeza.y + 0.2 && m.rapidez < 0.5); arribaT = arriba ? arribaT + 1 : 0; if (arribaT === 80) pausa(true); // sin mandos: las dos manos en alto un momento
}
function velocidades(dt) { for (const m of punyos) { m.antesPega ||= V(); m.malla.visible = m.viva && (xr.isPresenting || !!simula || jugando2D); if (!m.viva) { m.rapidez = 0; m.nueva = true; continue; } if (m.nueva) { m.antes.copy(m.pega); m.nueva = false; } v1.copy(m.pega).sub(m.antes).divideScalar(dt); m.antesPega.copy(m.antes); m.antes.copy(m.pega); m.vel.lerp(v1, 0.6); m.rapidez = m.vel.length(); if (m.rapidez > m.pico.length()) m.pico.copy(m.vel); else m.pico.multiplyScalar(Math.exp(-dt * 7)); m.golpea = Math.max(0, m.golpea - dt); m.malla.scale.setScalar(0.92 * (1 + m.golpea * 1.1)); } }

// ---------- Sin gafas ----------
let baja = 0, ladea = 0, sube = 0, abajo2D = false, lado2D = 0, cubre2D = false, jugando2D = false; const lz = renderer.domElement;
lz.addEventListener('pointerdown', (e) => { if (!jugando2D) return; const o = camara.position, d = v1.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, 0.5).unproject(camara).sub(o).normalize().clone(); if (E() === 'caida') { let mejor = null, q = 0.16; alados.forEach((a) => { if (!a.viva) return; const l = v2.copy(a.m.position).sub(o).cross(d).length(); if (l < q) { q = l; mejor = a; } }); if (mejor) { const m = punyos[mejor.m.position.x > cabeza.x ? 1 : 0]; m.p2 = { t: 0, p: mejor.m.position.clone() }; } return; } if (!peleando() || !r) return; const lado = e.clientX / innerWidth > 0.5 ? 1 : 0, m = !punyos[lado].p2 ? punyos[lado] : !punyos[1 - lado].p2 ? punyos[1 - lado] : null; if (!m) return; const k = Math.max(0.3, (o.z - r.cuerpo.z - 0.02) / -d.z); m.p2 = { t: 0, p: d.multiplyScalar(k).add(o).clone() }; });
const TECLAS = { ArrowLeft: -1, ArrowRight: 1 }; addEventListener('keydown', (e) => { if (!jugando2D) return; if (e.key === 'ArrowDown') { e.preventDefault(); abajo2D = true; } if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); cubre2D = true; } if (TECLAS[e.key]) lado2D = TECLAS[e.key]; if (e.key === 'Escape') pausa(E() !== 'pausa'); }); addEventListener('keyup', (e) => { if (e.key === 'ArrowDown') abajo2D = false; if (e.key === ' ' || e.key === 'ArrowUp') cubre2D = false; if (TECLAS[e.key]) lado2D = 0; });
for (const [id, f] of [['#izq', (s) => { lado2D = s ? -1 : 0; }], ['#der', (s) => { lado2D = s ? 1 : 0; }], ['#abajo', (s) => { abajo2D = s; }], ['#cubre', (s) => { cubre2D = s; }]]) { $(id).addEventListener('pointerdown', () => f(true)); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $(id).addEventListener(n, () => f(false)); }
function guantes2D(dt) { const k = Math.min(1, dt * 13); baja += ((abajo2D ? 0.34 : 0) - baja) * k; ladea += (lado2D * 0.32 - ladea) * k; sube += ((cubre2D ? 1 : 0) - sube) * k; cabeza.set(ladea, 1.62 - baja, 0); for (const m of punyos) { const q = m.i ? 1 : -1; m.pos.set(cabeza.x + q * (0.2 - 0.1 * sube), cabeza.y - 0.3 + 0.22 * sube, -0.42 + 0.04 * sube); if (m.p2) { m.p2.t += dt; const f = m.p2.t / 0.26; if (f >= 1) m.p2 = null; else m.pos.lerp(m.p2.p, Math.sin(Math.min(1, f) * PI)); } m.malla.position.copy(m.pos); m.malla.rotation.set(0.35 * (1 - sube) + 1.1 * sube, q * 0.12, 0); m.pega.copy(m.pos); m.pega.z -= 0.05; m.viva = jugando2D; } }

// ---------- Bucle, gafas y pantalla ----------
let ultimo = 0, colocar = 0, lentoT = 0, ligereza = 0; const situar = (x, y, z, a) => { todo.rotation.y = a; todo.position.set(x, y, z); todo.updateMatrixWorld(true); };
// Sentado, el ring baja para que el rival quede a tu altura
function calibrar(pose) { const { position: p, orientation: o } = pose.transform; q1.copy(o); v1.set(0, 0, -1).applyQuaternion(q1).setY(0).normalize(); situar(p.x, sentado() ? p.y - 1.6 : 0, p.z, Math.atan2(-v1.x, -v1.z)); centro.set(0, 0, 0); todo.worldToLocal(cabeza.copy(p)); j.alto = corta(cabeza.y, 1.1, 2.05); r?.tamano(j.alto); if (['menu', 'fin', 'pausa'].includes(E())) mostrarMenu(); }
renderer.setAnimationLoop((now, cuadro) => {
  const dt = Math.min(0.05, (now - ultimo) / 1000 || 0.016); ultimo = now;
  if (xr.isPresenting && cuadro) { const pose = cuadro.getViewerPose(xr.getReferenceSpace()); if (!pose) return; if (colocar && !--colocar) calibrar(pose); if (sentado() !== !!todo.userData.sentado && !colocar) { todo.userData.sentado = sentado(); calibrar(pose); } todo.worldToLocal(cabeza.copy(pose.transform.position)); lentoT += ((dt > 0.0175 && dt < 0.05 ? 1 : 0) - lentoT) * Math.min(1, dt / 2.5); if (lentoT > 0.5 && ligereza < 2 && !colocar) { lentoT = 0; ligereza++; if (ligereza === 1) xr.setFoveation(1); else ring.aligerar(); } }
  else { if (document.hidden) return; camara.position.set(cabeza.x, cabeza.y, 0.22); camara.lookAt(cabeza.x * 0.5, cabeza.y - (camara.aspect < 1 ? 0.12 : 0.05), -4); camara.rotateZ(-cabeza.x * 0.3); }
  paso(Math.max(dt, 0.001)); renderer.render(escena, camara);
});
function medir() { if (xr.isPresenting) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(innerWidth, innerHeight); camara.aspect = innerWidth / innerHeight; camara.fov = innerWidth > innerHeight ? 70 : 84; camara.updateProjectionMatrix(); } addEventListener('resize', medir); medir();
document.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', () => { const [k, v] = b.dataset.op.split(':'); op[k] = k === 'rival' ? +v : v; pintarPads(); if (k === 'rival') ponerMenu(); }));
$('#aqui').addEventListener('click', () => { document.body.classList.add('jugando'); jugando2D = true; situar(0, 0, 0, 0); centro.set(0, 0, 0); if (op.postura === 'sentado') op.postura = 'pie'; empezar(); }); $('#final button').addEventListener('click', () => (E() === 'pausa' ? pausa(false) : empezar())); $('#pausa').addEventListener('click', () => pausa(true));
const salir = () => { document.body.classList.remove('jugando'); jugando2D = false; if (r) r.ver(true); alMenu(); poniendo(false); punyos.forEach((m) => { m.malla.visible = m.viva = false; }); }; $('#salir').addEventListener('click', salir);
const boton = $('#gafas'), sin = (t) => { $('#sin').hidden = false; if (t) $('#sin').textContent = t; }; if (navigator.xr?.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then((si) => { if (si) boton.hidden = false; else sin(); }).catch(() => sin()); else sin();
boton.addEventListener('click', async () => {
  if (pronto) return;
  arrancar(); boton.disabled = true; try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] });
    s.addEventListener('end', () => { colocar = 0; situar(0, 0, 0, 0); salir(); punyos.forEach((m) => { m.fuente = null; }); boton.disabled = false; setTimeout(medir, 100); }); s.addEventListener('visibilitychange', () => { const fuera = s.visibilityState !== 'visible'; if (fuera) pausa(true); pausarSonido(fuera); });
    salir(); colocar = 12; await xr.setSession(s); xr.getReferenceSpace().addEventListener('reset', () => { colocar = 5; });
  } catch (e) { console.warn(e); boton.disabled = false; sin('No he podido entrar en las gafas. Prueba otra vez.'); }
});
document.addEventListener('visibilitychange', () => { if (xr.isPresenting) return; if (document.hidden) pausa(true); pausarSonido(document.hidden); });
alMenu(); poniendo(false); pronto = false; if (pedido) { boton.disabled = false; boton.click(); }
if (new URLSearchParams(location.search).has('prueba')) window.prueba = { j, op, guardado, THREE, renderer, xr, escena, camara, todo, punyos, pads, cabeza, centro, paso, empezar, pausa, elegir, juzgar, pegar, meTumban, atrapar, alados, dianas, color, ring, oyendo, set simula(f) { simula = f; }, get r() { return r; }, get reloj() { return reloj; }, set queda(v) { j.queda = v; } };
