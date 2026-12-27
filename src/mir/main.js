// El MIR en las gafas: el test, lo que se guarda, los paneles, las manos y la página sin gafas.
// La sala y los pacientes son los de La consulta; las preguntas están en preguntas.js y el cuerpo de las estadísticas en cuerpo.js.
import '@fontsource/bricolage-grotesque/700.css'; import '@fontsource/bricolage-grotesque/800.css'; import '@fontsource/instrument-sans/400.css'; import '@fontsource/instrument-sans/600.css'; import '../persecucion/estilo.css'; import './estilo.css';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { THREE, V, PI, LETRA, renderer, xr, escena, camara, todo, alcance, bola, SITIO, CAMILLA } from '../consulta/sala.js';
import * as Per from '../taller/persona.js';
import '../consulta/posturas.js';
import { rotulo } from '../persecucion/piezas.js';
import { ponerVuelta } from '../vuelta.js';
import { Mano } from '../manos.js';
import { arrancar, pausar, son } from '../fitness/musica.js';
import { ESPECIALIDADES, PREGUNTAS } from './preguntas.js';
import { crearCuerpo, color, COLOR, ETIQUETA, SITIO as CUERPO, K } from './cuerpo.js';
const $ = (s) => document.querySelector(s), corta = THREE.MathUtils.clamp, ORO = '#f0c35e', TINTA = '#16181d', GRIS = '#b4b7bf', CAJA = '#2d3038', SEGUNDOS = 77; // en el examen real salen a unos 77 s por pregunta
$('#escena').append(renderer.domElement);
let t = 0; const cabeza = V(0, 1.6, 0), v1 = V(), v2 = V(), v3 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
const sala = todo.children.filter((x) => !x.isLight && x !== alcance && !x.isCamera && x.children.length + (x.isMesh ? 1 : 0)), dia = escena.background, noche = new THREE.Color(0x0e1326);

// ---------- Lo que se guarda ---------- q: por pregunta, [bien, mal, en blanco, última vez (b, m o n)]; s: los tests acabados, [bien, mal, en blanco]
const guardado = (() => { try { const x = JSON.parse(localStorage.getItem('mir')); return x && typeof x === 'object' ? x : {}; } catch { return {}; } })(), num = (x) => Math.max(0, Math.round(+x) || 0);
const datos = { q: {}, s: (Array.isArray(guardado.s) ? guardado.s : []).filter(Array.isArray).slice(-30).map((x) => [0, 1, 2].map((i) => num(x[i]))), tiempo: guardado.tiempo === true };
for (const { id } of PREGUNTAS) { const x = guardado.q?.[id]; if (Array.isArray(x)) datos.q[id] = [num(x[0]), num(x[1]), num(x[2]), 'bmn'.includes(x[3]) && x[3] ? x[3] : 'n']; }
const guardar = () => { try { localStorage.setItem('mir', JSON.stringify(datos)); } catch { /* sin guardar */ } };
const apuntar = (id, r) => { const x = datos.q[id] ||= [0, 0, 0, 'n']; x['bmn'.indexOf(r)]++; x[3] = r; guardar(); };
const suma = (l) => l.reduce((a, { id }) => { const x = datos.q[id]; if (x) for (let i = 0; i < 3; i++) a[i] += x[i]; return a; }, [0, 0, 0]), hayDatos = () => Object.keys(datos.q).length > 0;
const EJEMPLO = { neuro: 0.78, cardio: 0.71, respi: 0.58, digest: 0.36, nefro: 0.5 }, EJEMPLOS = [40, 45, 42, 50, 55, 52, 60];
const deEsp = (e) => PREGUNTAS.filter((q) => q.e === e), parte = (e) => { if (!hayDatos()) return EJEMPLO[e]; const [a, b, c] = suma(deEsp(e)); return a + b + c ? a / (a + b + c) : null; };
const netas = (a, b) => Math.round((a - b / 3) * 10) / 10, coma = (x) => String(x).replace('.', ',').replace('-', '−'), cien = (p) => (p === null ? '–' : Math.round(p * 100) + ' %'), ESP = Object.fromEntries(ESPECIALIDADES.map((e) => [e.id, e]));

// ---------- El test ----------
let estado = 'menu', j = null, elegida = 'neuro', dicho = null, habla = 0, turno = 0, alegre = 0;
const baraja = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
const prisa = (q) => { const x = datos.q[q.id]; return !x ? 0 : x[3] !== 'b' ? 1 : 2; }; // antes lo que no has visto, luego lo que fallaste
const porPrisa = (l) => baraja(l).sort((a, b) => prisa(a) - prisa(b));
function mezclado() { return baraja(ESPECIALIDADES.flatMap((e) => porPrisa(deEsp(e.id)).slice(0, 2))); }
function empezar(l, que) { son.toque(); j = { l, que, n: -1, r: [] }; estado = 'test'; vestirSala(); siguiente(); }
function siguiente() {
  j.n++; if (j.n >= j.l.length) { terminar(); return; } const q = j.q = j.l[j.n]; j.op = baraja(q.op.map((x, i) => ({ x, bien: i === 0 }))); j.hecha = false; j.elegida = null; j.queda = SEGUNDOS; j.caben = null; zoom = false;
  turno++; dicho = null; ponerFoto(q); if (j.l[j.n + 1]) traerFoto(j.l[j.n + 1]); const k = turno; sentar(q).catch((e) => console.warn(e)).then(() => { if (k !== turno) return; dicho = q; habla = t + 0.6 + q.dice.length * 0.055; refrescar(); }); refrescar();
}
function contestar(o) { // sin opción, en blanco
  if (!j || j.hecha) return; j.hecha = true; j.elegida = o; const r = !o ? 'n' : o.bien ? 'b' : 'm'; j.r.push(r); apuntar(j.q.id, r); zoom = false;
  if (r === 'b') { son.racha(); alegre = t + 1.4; posar('gracias', 2.6); } else { son.mal(); if (r === 'm') posar('duda', 2.2); } refrescar();
}
const cuenta = () => ['b', 'm', 'n'].map((x) => j.r.filter((y) => y === x).length), fallos = () => j.l.filter((_, i) => j.r[i] !== 'b');
function terminar() { const c = cuenta(); datos.s.push(c); datos.s = datos.s.slice(-30); guardar(); estado = 'fin'; dicho = null; turno++; zoom = false; if (c[0] >= j.l.length / 2) { son.gana(); alegre = t + 4; posar('gracias', 3.4); } vestirSala(); refrescar(); }
function aMenu() { turno++; estado = 'menu'; j = null; dicho = null; zoom = false; vestirSala(); sentar(MEDICA).catch((e) => console.warn(e)); refrescar(); }
function aCuerpo(e) { turno++; estado = 'cuerpo'; j = null; dicho = null; if (e) elegida = e; else if (hayDatos()) { const l = ESPECIALIDADES.map((x) => [x.id, parte(x.id)]).filter((x) => x[1] !== null).sort((a, b) => a[1] - b[1]); if (l.length) elegida = l[0][0]; } else elegida = 'digest'; vestirSala(); refrescar(); }
const mirarOrgano = (e) => { if (e === elegida) return; elegida = e; son.toque(); refrescar(); };

// ---------- El paciente ----------
const MEDICA = { id: 'medica', quien: ['ella', 40, 'saluda'], col: { piel: 0xe0a47a, pelo: 0x3a2320, tela: 0xfbfdff, tela2: 0x7fd3cb, pantalon: 0x2f7f8a, zapato: 0xffffff, iris: 0x4a7a4a }, pelo: 'recogido', ropa: 'camisa' };
const PIEL = [0xf0c4a0, 0xe0a47a, 0xf3cdb0, 0xb87a50, 0xe8b48c, 0x9a6040], TELA = [0x4a8ff0, 0xe8705a, 0x3fa58a, 0xf0b03e, 0x8a6fe0, 0x4a7f9a, 0xd8688f], MORENO = [0x3a2a22, 0x6a3c24, 0x2a1a18, 0x8a5a34];
const aspecto = (q) => { if (q.col) return q; const i = PREGUNTAS.indexOf(q), [quien, edad] = q.quien, ella = quien === 'ella', a = (l, k = 1) => l[(i * k) % l.length]; return { pelo: ella ? a(['media', 'recogido', 'rizos', 'melena']) : a(['corto', 'corto', 'revuelto']), ropa: a(['camisa', 'jersey', 'camiseta', 'sudadera'], 3), gafas: edad > 55 && i % 2 === 0, col: { piel: a(PIEL, 5), pelo: edad >= 74 ? 0xe4e2de : edad >= 60 ? 0xa8a29c : edad >= 50 ? 0x6e625a : a(MORENO), tela: a(TELA), tela2: 0xffffff, pantalon: 0x3a4660, zapato: 0xffffff, iris: a([0x5a4a30, 0x4a7a4a, 0x4a7f9a]) } }; };
let per = null, llega = 0, postura = 'quieto', desde = 0, hasta = Infinity; const grupo = new THREE.Group(); grupo.position.copy(SITIO); todo.add(grupo); sala.push(grupo);
const posar = (n, s = Infinity) => { postura = n; desde = t; hasta = t + s; };
async function sentar(q) { // el que había se va cuando el nuevo está listo
  const k = ++llega; if (per?.caso === q) { posar(q.quien[2]); return; } const a = aspecto(q), ella = q.quien[0] === 'ella', p = await Per.crear(); for (const z in a.col) Per.tenir(p, z, a.col[z], true); p.material.userData.u.rubor.value = 0.3;
  await Promise.all([Per.vestir(p, 'pelo', 'pelo-' + a.pelo), Per.vestir(p, 'ropa', 'ropa-' + a.ropa), Per.vestir(p, 'pestanas', ella ? 'pestanas' : null), Per.vestir(p, 'gafas', a.gafas ? 'gafas' : null)]); if (k !== llega) { Per.deshacer(p); return; }
  if (per) Per.deshacer(per); per = p; p.caso = q; p.k = (ella ? 1.6 : 1.7) / Per.ALTO; p.raiz.scale.setScalar(p.k); p.raiz.position.y = Per.SUELO * p.k; grupo.add(p.raiz); posar(q.quien[2]); grupo.updateMatrixWorld(true); for (let i = 0; i < 40; i++) mover(0.05);
}
function mover(dt) { if (t > hasta) posar(per.caso.quien[2]); grupo.updateMatrixWorld(true); Per.mover(per, t, dt, { postura, desde, mira: todo.localToWorld(v3.copy(cabeza)).clone(), habla: !!dicho && t < habla, asiento: CAMILLA.alto / per.k }); }

// ---------- La pantalla de luz con la imagen ---------- Se toca para acercarla y otra vez para dejarla en su sitio
const caja = new THREE.Group(), FW = 0.74, FH = 0.8, LEJOS = V(-0.6, 0.02, -0.82), CERCA = V(0, 0.02, -0.62); alcance.add(caja); caja.position.copy(LEJOS); caja.visible = false; let zoom = false, foto = null;
const marco = new THREE.Mesh(new RoundedBoxGeometry(1, 1, 0.04, 3, 0.012), new THREE.MeshStandardMaterial({ color: 0x23272f, roughness: 0.4 })), luz = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xf2faff })), placa = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff })); marco.position.z = -0.024; luz.position.z = 0.001; placa.position.z = 0.003; caja.add(marco, luz, placa);
const fotos = new Map(), traerFoto = (q) => { if (!q.foto) return null; if (!fotos.has(q.foto)) fotos.set(q.foto, new THREE.TextureLoader().loadAsync(`mir/${q.foto}.jpg`).then((x) => { x.anisotropy = 8; return x; }).catch((e) => { console.warn(e); fotos.delete(q.foto); return null; })); return fotos.get(q.foto); };
function ponerFoto(q) {
  foto = null; caja.visible = false; if (!q.foto) return; const k = q; traerFoto(q).then((x) => { if (!x || j?.q !== k || estado !== 'test') return; const { width: a, height: b } = x.image, s = Math.min(FW / a, FH / b), w = a * s, h = b * s; placa.material.map = x; placa.material.needsUpdate = true; placa.scale.set(w, h, 1); luz.scale.set(w + 0.02, h + 0.02, 1); marco.scale.set(w + 0.07, h + 0.07, 1); foto = { w: w + 0.07, h: h + 0.07 }; caja.visible = true; refrescar(); });
}
const acercar = () => { zoom = !zoom; son.toque(); };
function moverCaja(dt) { if (!caja.visible) return; const k = 1 - Math.exp(-dt * 9); caja.position.lerp(zoom ? CERCA : LEJOS, k); caja.scale.setScalar(caja.scale.x + ((zoom ? 1.2 : 1) - caja.scale.x) * k); todo.updateMatrixWorld(true); caja.lookAt(todo.localToWorld(v1.set(0, alcance.position.y + 0.1, 0))); derecho.r.malla.visible = !(zoom && xr.isPresenting); }

// ---------- El cuerpo de las estadísticas ----------
const cuerpo = crearCuerpo(); todo.add(cuerpo.g); const noches = [cuerpo.g], etiquetas = {}; let mirada = null;
for (const e of ESPECIALIDADES) {
  const [s, y, x, z = 0.07] = ETIQUETA[e.id], r = rotulo(460, 190, 0.27), P = V(s * 0.5, CUERPO.y + y, CUERPO.z + 0.06); r.malla.position.copy(P); r.malla.renderOrder = 8; cuerpo.g.add(r.malla); etiquetas[e.id] = r;
  const a = V(P.x - s * 0.13, P.y, P.z - 0.01), b = V(CUERPO.x + x * K, P.y, CUERPO.z + z), l = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, a.distanceTo(b), 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 })); l.position.copy(a).lerp(b, 0.5); l.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); l.renderOrder = 7; cuerpo.g.add(l);
}
function pintarCuerpo() { if (estado !== 'cuerpo') return; cuerpo.pintar(parte); for (const e of ESPECIALIDADES) { const p = parte(e.id), on = e.id === elegida; etiquetas[e.id].escribir(JSON.stringify([p, on, letraLista]), (g, w, h) => { g.fillStyle = on ? ORO : 'rgba(22,24,29,.94)'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 54); g.fill(); g.textBaseline = 'middle'; g.fillStyle = color(p); g.beginPath(); g.arc(62, 68, 24, 0, 7); g.fill(); if (on) { g.strokeStyle = TINTA; g.lineWidth = 5; g.stroke(); } letra(g, p === null ? 'Sin datos' : cien(p), 104, 70, p === null ? 56 : 80, on ? TINTA : '#fff', 'left', 800); letra(g, e.n, 38, 142, 50, on ? TINTA : '#fff'); }); } }
function vestirSala() { const n = estado === 'cuerpo'; for (const x of sala) x.visible = !n; for (const x of noches) x.visible = n; escena.background = n ? noche : dia; caja.visible = estado === 'test' && !!foto; if (estado !== 'test') foto = null; derecho.r.malla.visible = true; colocarPaneles(); }

// ---------- Paneles ----------
const letra = (g, x, a, b, tam, c = '#fff', al = 'left', p = 700) => { g.font = `${p} ${tam}px ${LETRA}`; g.textAlign = al; g.fillStyle = c; g.fillText(x, a, b); }, fondo = (g, w, h) => { g.fillStyle = 'rgba(22,24,29,.97)'; g.beginPath(); g.roundRect(0, 0, w, h, 60); g.fill(); g.textBaseline = 'middle'; }, tira = (g, x, y, w, h, c, r = 40) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, Math.max(w, 1), h, Math.min(r, h / 2)); g.fill(); };
const partir = (g, x, ancho, tam, p = 700) => { g.font = `${p} ${tam}px ${LETRA}`; const l = ['']; for (const q of x.split(' ')) { const s = (l.at(-1) + ' ' + q).trim(); if (g.measureText(s).width > ancho && l.at(-1)) l.push(q); else l[l.length - 1] = s; } return l; }, cabe = (g, x, ancho, tam, p = 800) => { g.font = `${p} ${tam}px ${LETRA}`; const w = g.measureText(x).width; return w > ancho ? Math.floor(tam * ancho / w) : tam; };
const panel = (AN, AL, MET) => { const w = { r: rotulo(AN, AL, MET), AN, AL, MET, controles: [] }; w.r.malla.renderOrder = 5; w.r.malla.material.map.anisotropy = 8; alcance.add(w.r.malla); return w; };
const derecho = panel(1200, 1440, 0.68), izquierdo = panel(1000, 1200, 0.5), paneles = [derecho, izquierdo], globo = rotulo(800, 560, 0.62), reloj = rotulo(420, 130, 0.2); globo.malla.visible = false; todo.add(globo.malla); reloj.malla.renderOrder = 6; alcance.add(reloj.malla);
function colocarPaneles() { const n = estado === 'cuerpo'; derecho.r.malla.position.set(...(n ? [0.74, 0, -0.56] : [0.43, 0, -0.72])); derecho.r.malla.scale.setScalar(n ? 0.82 : 1); izquierdo.r.malla.position.set(-0.74, 0, -0.56); izquierdo.r.malla.visible = n; bola.position.set(0.4, 0.548, CAMILLA.z + 0.08); grupo.position.x = estado === 'test' && xr.isPresenting ? -0.08 : 0; todo.updateMatrixWorld(true); for (const w of paneles) w.r.malla.lookAt(todo.localToWorld(v1.set(0, alcance.position.y + 0.1, 0))); reloj.malla.quaternion.copy(derecho.r.malla.quaternion); reloj.malla.position.set(0.2, 0.468, 0.004).applyQuaternion(derecho.r.malla.quaternion).add(derecho.r.malla.position); }
const medidor = document.createElement('canvas').getContext('2d'), PIE = 1316; let letraLista = false;
// La pregunta y sus cuatro opciones, con la letra más grande que quepa. Contestada, el sitio del enunciado es para la explicación
function encajar() {
  const clave = j.hecha + ' ' + letraLista; if (j.caben?.clave === clave) return j.caben; const texto = j.hecha ? j.q.por : j.q.p; let r;
  for (let s = 60; s >= 34; s -= 2) { const o = Math.min(s, 52), p = partir(medidor, texto, 1080, s), op = j.op.map((x) => { const l = partir(medidor, x.x, 930, o, 800); return { l, h: Math.max(110, l.length * o * 1.14 + 42) }; }), alto = p.length * s * 1.26 + op.reduce((a, x) => a + x.h + 14, 0); r = { clave, s, o, p, op, y0: 168 }; if (r.y0 + alto + 26 <= PIE - 14) break; }
  let y = PIE - 10 - r.op.reduce((a, x) => a + x.h + 14, 0); for (const x of r.op) { x.y = y; y += x.h + 14; } return (j.caben = r);
}
const util = (n, x, y, w, h, f, o = {}) => ({ k: 'util', n, x, y, w, h, f, ...o }), LETRAS = 'ABCD';
function botones() {
  if (estado === 'menu') return [{ k: 'menu', n: 'Hacer un test', pie: '10 preguntas, dos de cada especialidad', si: true, x: 60, y: 330, w: 1080, h: 230, f: () => empezar(mezclado(), 'Test mezclado') }, { k: 'menu', n: 'Mis estadísticas', pie: hayDatos() ? 'Tu cuerpo de aciertos' : 'Mira un ejemplo', x: 60, y: 590, w: 1080, h: 230, f: () => { son.toque(); aCuerpo(); } }, { k: 'menu', n: datos.tiempo ? 'Con tiempo' : 'Sin tiempo', pie: datos.tiempo ? `${SEGUNDOS} segundos por pregunta, como en el examen` : 'Toca para jugar contra el reloj', x: 60, y: 850, w: 1080, h: 230, f: () => { datos.tiempo = !datos.tiempo; guardar(); son.toque(); refrescar(); } }];
  if (estado === 'test') { const c = encajar(), l = j.op.map((o, i) => ({ k: 'opcion', o, i, no: j.hecha, x: 60, y: c.op[i].y, w: 1080, h: c.op[i].h, f: () => contestar(o) })); l.push(util('Salir', 60, PIE, 270, 96, () => { son.toque(); aMenu(); })); l.push(j.hecha ? util(j.n + 1 < j.l.length ? 'Siguiente' : 'Ver el resultado', 350, PIE, 790, 96, () => { son.toque(); siguiente(); }, { si: true }) : util('Dejar en blanco', 350, PIE, 790, 96, () => contestar(null))); return l; }
  if (estado === 'fin') { const f = fallos(), l = [util('Ver mis estadísticas', 60, 1000, 1080, 118, () => { son.toque(); aCuerpo(f[0]?.e); }, { si: true })]; l.push(util('Otro test', 60, 1140, f.length ? 530 : 1080, 118, () => empezar(mezclado(), 'Test mezclado'))); if (f.length) l.push(util('Repasar los fallos', 610, 1140, 530, 118, () => empezar(baraja(f), 'Tus fallos'))); l.push(util('Salir', 60, 1280, 1080, 104, () => { son.toque(); aMenu(); })); return l; }
  const n = deEsp(elegida).length; return [util('Entrenar esto', 60, 1080, 1080, 170, () => empezar(porPrisa(deEsp(elegida)), ESP[elegida].n), { si: true, pie: `${n} preguntas de ${ESP[elegida].n}` }), util('Volver', 60, 1280, 1080, 104, () => { son.toque(); aMenu(); })];
}
const botonesIzq = () => (estado === 'cuerpo' ? ESPECIALIDADES.map((e, i) => ({ k: 'esp', e, x: 40, y: 610 + i * 112, w: 920, h: 102, f: () => mirarOrgano(e.id) })) : []);
let encima = null; const claveDe = (c) => c && c.k + (c.n || c.e?.id || '') + (c.i ?? '');
function boton(g, c, s) {
  tira(g, c.x, c.y, c.w, c.h, c.si ? (s ? '#ffdc8c' : ORO) : s ? '#4a4e59' : CAJA, 46); if (s) { g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke(); } const k = c.si ? TINTA : '#fff', y = c.y + c.h / 2;
  if (c.k === 'menu') { letra(g, c.n, c.x + 50, y - 34, 84, k, 'left', 800); letra(g, c.pie, c.x + 50, y + 48, cabe(g, c.pie, c.w - 100, 48, 700), c.si ? '#5a4310' : GRIS); return; }
  letra(g, c.n, c.x + c.w / 2, y + (c.pie ? -26 : 3), cabe(g, c.n, c.w - 50, c.pie ? 70 : 54), k, 'center', 800); if (c.pie) letra(g, c.pie, c.x + c.w / 2, y + 44, cabe(g, c.pie, c.w - 60, 46, 700), '#5a4310', 'center');
}
const VEREDICTO = () => (!j.elegida ? 'En blanco' : j.elegida.bien ? '¡Bien!' : 'No era esa');
function pintarTest(g) {
  const { q } = j, c = encajar(); letra(g, j.hecha ? VEREDICTO() : ESP[q.e].n, 64, 74, 62, j.hecha ? (j.elegida?.bien ? '#7fd3a6' : j.elegida ? '#ff9a84' : ORO) : ORO, 'left', 800); if (!datos.tiempo || j.hecha) letra(g, `${j.n + 1} de ${j.l.length}`, 1136, 74, 54, '#fff', 'right', 800);
  letra(g, `MIR ${q.a} · pregunta ${q.n}`, 64, 132, 38, GRIS); const alto = c.p.length * c.s * 1.26, hueco = c.op[0].y - 20 - c.y0, y0 = c.y0 + Math.max(0, Math.min(40, (hueco - alto) / 2)); c.p.forEach((x, i) => letra(g, x, 64, y0 + (i + 0.5) * c.s * 1.26, c.s, '#fff'));
  derecho.controles.filter((b) => b.k === 'opcion').forEach((b) => {
    const o = c.op[b.i], es = j.elegida === b.o, vale = j.hecha && b.o.bien, mal = j.hecha && es && !vale, s = !j.hecha && claveDe(b) === claveDe(encima); g.globalAlpha = j.hecha && !vale && !mal ? 0.5 : 1; tira(g, b.x, b.y, b.w, b.h, vale ? '#1f7a52' : mal ? '#8f3a2c' : s ? ORO : CAJA, 42);
    const cy = b.y + b.h / 2; g.fillStyle = s ? TINTA : vale || mal ? 'rgba(255,255,255,.22)' : '#4a4e59'; g.beginPath(); g.arc(b.x + 68, cy, 38, 0, 7); g.fill(); letra(g, vale ? '✓' : mal ? '✕' : LETRAS[b.i], b.x + 68, cy + 3, 48, s ? ORO : '#fff', 'center', 800); o.l.forEach((x, i) => letra(g, x, b.x + 128, cy + (i - (o.l.length - 1) / 2) * c.o * 1.14 + 2, c.o, s ? TINTA : '#fff', 'left', 800)); g.globalAlpha = 1;
  });
}
function pintarFin(g) {
  const [a, b, c] = cuenta(), n = j.l.length; letra(g, a === n ? '¡Pleno!' : a >= n * 0.7 ? '¡Muy bien!' : a >= n / 2 ? 'Buen trabajo' : 'A repasar', 64, 90, 76, ORO, 'left', 800); letra(g, j.que, 1136, 90, cabe(g, j.que, 480, 46, 700), GRIS, 'right'); letra(g, `${a} de ${n}`, 64, 236, 150, '#fff', 'left', 800); letra(g, `${coma(netas(a, b))} netas`, 1136, 212, 66, '#7fd3a6', 'right', 800); letra(g, 'cada 3 fallos restan 1', 1136, 274, 38, GRIS, 'right');
  [[COLOR.bien, 'bien', a], [COLOR.mal, 'mal', b], ['#6b7080', 'en blanco', c]].forEach(([k, s, v], i) => { g.fillStyle = k; g.beginPath(); g.arc(84 + i * 300, 368, 18, 0, 7); g.fill(); letra(g, `${v} ${s}`, 116 + i * 300, 370, 46, '#fff'); });
  const h = Math.min(54, 540 / n); j.l.forEach((q, i) => { const y = 446 + (i + 0.5) * h, r = j.r[i]; g.fillStyle = r === 'b' ? COLOR.bien : r === 'm' ? COLOR.mal : '#6b7080'; g.beginPath(); g.arc(84, y, 14, 0, 7); g.fill(); letra(g, q.tema, 116, y + 2, Math.min(42, h * 0.8), '#fff'); letra(g, ESP[q.e].n, 1136, y + 2, Math.min(36, h * 0.7), GRIS, 'right'); });
}
function pintarDetalle(g) {
  const p = parte(elegida), l = deEsp(elegida), [a, b, c] = suma(l), hay = hayDatos(); letra(g, ESP[elegida].n, 64, 94, 84, ORO, 'left', 800); letra(g, cien(p), 1136, 94, 92, color(p), 'right', 800); letra(g, !hay ? 'Ejemplo: aún no has contestado nada' : a + b + c ? `${a} bien de ${a + b + c} respuestas` : 'Aún no has contestado ninguna', 64, 190, 50, GRIS); tira(g, 64, 240, 1072, 34, CAJA, 17); if (p) tira(g, 64, 240, 1072 * p, 34, color(p), 17);
  l.forEach((q, i) => { const y = 370 + i * 128, x = datos.q[q.id], r = x?.[3]; g.fillStyle = r === 'b' ? COLOR.bien : r === 'm' ? COLOR.mal : r ? '#8a93a6' : CAJA; g.beginPath(); g.arc(98, y, 34, 0, 7); g.fill(); letra(g, r === 'b' ? '✓' : r === 'm' ? '✕' : r ? '–' : '?', 98, y + 3, 42, '#fff', 'center', 800); letra(g, x ? q.tema : 'Por descubrir', 160, y + 2, cabe(g, x ? q.tema : 'Por descubrir', 780, 56), x ? '#fff' : '#8a93a6', 'left', 800); letra(g, `MIR ${q.a}`, 1136, y + 2, 42, GRIS, 'right'); });
}
function pintarResumen(g) {
  const hay = hayDatos(), [a, b, c] = suma(PREGUNTAS); letra(g, hay ? 'Tus resultados' : 'Un ejemplo', 50, 80, 72, ORO, 'left', 800); if (!hay) letra(g, 'Haz un test y verás los tuyos', 950, 84, 38, GRIS, 'right');
  const T = hay ? [[a + b + c, 'respuestas'], [cien(a / (a + b + c)), 'de aciertos'], [coma(netas(a, b)), 'netas']] : [[84, 'respuestas'], ['59 %', 'de aciertos'], ['38,7', 'netas']]; T.forEach(([x, s], i) => { const w = 290, X = 50 + i * 305; tira(g, X, 140, w, 160, CAJA, 36); letra(g, String(x), X + w / 2, 200, 76, '#fff', 'center', 800); letra(g, s, X + w / 2, 266, 38, GRIS, 'center'); });
  const v = hay ? datos.s.slice(-12).map(([x, y, z]) => 100 * x / Math.max(1, x + y + z)) : EJEMPLOS, X = (i) => 130 + i * 800 / Math.max(1, v.length - 1), Y = (q) => 560 - q * 1.7; for (const q of [0, 50, 100]) { g.fillStyle = CAJA; g.fillRect(130, Y(q) - 2, 810, 4); letra(g, String(q), 110, Y(q), 30, GRIS, 'right'); }
  if (!v.length) letra(g, 'Acaba un test para ver tu línea', 535, Y(50) - 34, 40, GRIS, 'center'); else { g.strokeStyle = ORO; g.lineWidth = 12; g.lineJoin = g.lineCap = 'round'; g.beginPath(); v.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(i), Y(q))); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X(v.length - 1), Y(v.at(-1)), 17, 0, 7); g.fill(); }
  for (const c of izquierdo.controles) { const p = parte(c.e.id), on = c.e.id === elegida, s = claveDe(c) === claveDe(encima), y = c.y + c.h / 2; tira(g, c.x, c.y, c.w, c.h, s ? '#4a4e59' : on ? '#3b3f49' : 'rgba(0,0,0,0)', 32); if (on) { g.strokeStyle = ORO; g.lineWidth = 5; g.stroke(); } letra(g, c.e.n, c.x + 28, y - 14, 48, '#fff', 'left', 800); letra(g, p === null ? 'sin datos' : cien(p), c.x + c.w - 28, y - 14, 48, color(p), 'right', 800); tira(g, c.x + 28, y + 24, c.w - 56, 12, '#4a4e59', 6); if (p) tira(g, c.x + 28, y + 24, (c.w - 56) * p, 12, color(p), 6); }
}
function pintarPaneles() {
  const que = JSON.stringify([estado, claveDe(encima), elegida, letraLista, datos, j && [j.n, j.hecha, j.op?.indexOf(j.elegida), j.que, j.r]]);
  derecho.r.escribir(que, (g) => {
    fondo(g, derecho.AN, derecho.AL); if (estado === 'menu') { letra(g, 'El MIR', 64, 110, 110, ORO, 'left', 800); partir(g, 'Preguntas reales del examen. Cada una es un paciente.', 1080, 50).forEach((x, i) => letra(g, x, 64, 212 + i * 60, 50, '#fff')); letra(g, 'Demo con 23 preguntas de cinco especialidades.', 64, 1160, 42, GRIS); letra(g, 'Tus resultados se guardan solo en estas gafas.', 64, 1220, 42, GRIS); letra(g, 'Es para estudiar: no sirve como consejo médico.', 64, 1280, 42, GRIS); }
    if (estado === 'test') pintarTest(g); if (estado === 'fin') pintarFin(g); if (estado === 'cuerpo') pintarDetalle(g); for (const c of derecho.controles) if (c.k !== 'opcion') boton(g, c, claveDe(c) === claveDe(encima));
  }); if (izquierdo.r.malla.visible) izquierdo.r.escribir(que, (g) => { fondo(g, izquierdo.AN, izquierdo.AL); pintarResumen(g); });
}
function pintarGlobo() {
  globo.malla.visible = !!dicho && estado === 'test' && xr.isPresenting && !zoom; if (!globo.malla.visible) return; const q = dicho;
  globo.escribir(q.id + letraLista, (g, W, H) => { const pie = `${q.quien[1]} años`, A = partir(g, q.dice, W - 90, 70, 800), al = 40 + A.length * 82 + 62, y0 = H - 50 - al; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(0, y0, W, al, 56); g.fill(); g.beginPath(); g.moveTo(W / 2 - 40, H - 54); g.lineTo(W / 2 + 40, H - 54); g.lineTo(W / 2 - 14, H); g.fill(); g.textBaseline = 'middle'; A.forEach((x, i) => letra(g, x, W / 2, y0 + 66 + i * 82, 74, TINTA, 'center', 800)); letra(g, pie, W / 2, y0 + al - 44, 46, '#5b6068', 'center'); });
}
const corre = () => datos.tiempo && estado === 'test' && !j.hecha, minuto = () => { const s = Math.max(0, Math.ceil(j.queda)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function pintarReloj() { reloj.malla.visible = corre() && xr.isPresenting && !zoom; if (corre()) { if (xr.isPresenting) reloj.escribir(minuto() + letraLista, (g, w, h) => { g.textBaseline = 'middle'; tira(g, 0, 0, w, h, j.queda < 11 ? '#8f3a2c' : CAJA, 65); letra(g, minuto(), w / 2, h / 2 + 4, 84, '#fff', 'center', 800); }); else { const x = $('#arriba b:last-child'); if (x && x.textContent !== minuto()) x.textContent = minuto(); } } }
function refrescar() { derecho.controles = botones(); izquierdo.controles = botonesIzq(); if (encima && ![...derecho.controles, ...izquierdo.controles].some((c) => claveDe(c) === claveDe(encima))) encima = null; if (xr.isPresenting) pintarPaneles(); pintarCuerpo(); pintarGlobo(); if (!xr.isPresenting && document.body.classList.contains('jugando')) hoja(); }

// ---------- La página, sin gafas ----------
const el = (n, texto, clase) => { const x = document.createElement(n); if (texto !== undefined) x.textContent = texto; if (clase) x.className = clase; return x; }, hacer = (clase, f, ...hijos) => { const b = el('button', undefined, clase); b.type = 'button'; b.append(...hijos); b.addEventListener('click', () => { arrancar(); f(); }); return b; };
let hojaAntes = '';
function hoja() {
  $('#dice').hidden = !dicho || estado !== 'test'; if (dicho) { $('#dice strong').textContent = dicho.dice; $('#dice span').textContent = `${dicho.quien[1]} años`; }
  const clave = JSON.stringify([estado, elegida, datos, j && [j.n, j.hecha, j.op?.indexOf(j.elegida), j.l.length]]); if (clave === hojaAntes) { mirar(); return; } const pasa = clave.slice(0, 60); hojaAntes = clave; const arriba = $('#arriba'), img = $('#foto img'), filas = [], utiles = el('div', undefined, 'utiles'); arriba.replaceChildren(); $('#busca').textContent = ''; $('#foto').hidden = !(estado === 'test' && j.q.foto);
  const fila = (c, i, texto, pie, extra, clase = '') => { const b = hacer('grande ' + clase, c.f), s = el('span', texto); if (i) b.append(Object.assign(el('i', i.t ?? i), { style: i.c ? `background:${i.c}` : '' })); if (pie) s.append(el('small', pie)); b.append(s); if (extra) b.append(Object.assign(el('b', extra.t), { style: `color:${extra.c}` })); return b; };
  if (estado === 'menu') { $('#titulo').textContent = '¿Qué hacemos?'; for (const c of botones()) filas.push(fila(c, null, c.n, c.pie)); }
  if (estado === 'test') {
    const { q } = j; arriba.append(el('span', `MIR ${q.a}, pregunta ${q.n}`), el('b', corre() ? minuto() : `${j.n + 1} de ${j.l.length}`)); $('#titulo').textContent = j.hecha ? VEREDICTO() : ESP[q.e].n; $('#busca').textContent = j.hecha ? q.por : q.p; if (q.foto && !img.src.endsWith(`mir/${q.foto}.jpg`)) { img.src = `mir/${q.foto}.jpg`; }
    for (const c of botones()) if (c.k === 'opcion') { const vale = j.hecha && c.o.bien, mal = j.hecha && j.elegida === c.o && !vale; const b = fila(c, vale ? '✓' : mal ? '✕' : LETRAS[c.i], c.o.x, null, null, vale ? 'bien' : mal ? 'mal' : j.hecha ? 'resto' : ''); b.disabled = j.hecha; filas.push(b); }
  }
  if (estado === 'fin') { const [a, b, c] = cuenta(); $('#titulo').textContent = `${a} de ${j.l.length}`; $('#busca').textContent = `${a} bien, ${b} mal y ${c} en blanco: ${coma(netas(a, b))} netas (cada 3 fallos restan 1).`; }
  if (estado === 'cuerpo') { const hay = hayDatos(), [a, b, c] = suma(PREGUNTAS); arriba.append(el('span', hay ? `${a + b + c} respuestas, ${cien(a / (a + b + c))} de aciertos` : 'Un ejemplo: haz un test y verás tus datos')); $('#titulo').textContent = ESP[elegida].n; const l = deEsp(elegida).filter((q) => datos.q[q.id]); $('#busca').textContent = l.length ? l.map((q) => `${datos.q[q.id][3] === 'b' ? '✓' : datos.q[q.id][3] === 'm' ? '✕' : '–'} ${q.tema}`).join(' · ') : ''; for (const x of botonesIzq()) { const p = parte(x.e.id); filas.push(fila(x, { t: '', c: color(p) }, x.e.n, null, { t: p === null ? 'sin datos' : cien(p), c: color(p) }, x.e.id === elegida ? 'elegido' : '')); } }
  for (const c of botones()) if (c.k === 'util' && !(c.n === 'Salir')) utiles.append(hacer(c.si ? 'si' : '', c.f, c.n)); if (utiles.childNodes.length) (estado === 'cuerpo' || j?.hecha && estado === 'test' ? filas.unshift(utiles) : filas.push(utiles)); $('#hoja').replaceChildren(...filas); if (pasa !== hoja.antes) { $('#abajo').scrollTop = 0; hoja.antes = pasa; } mirar();
}
$('#foto').addEventListener('click', () => { $('#grande img').src = $('#foto img').src; $('#grande').hidden = false; $('#grande').focus(); }); $('#grande').addEventListener('click', () => { $('#grande').hidden = true; $('#foto').focus({ preventScroll: true }); }); addEventListener('keydown', (e) => { if (e.key === 'Escape') $('#grande').hidden = true; }); $('#foto img').addEventListener('load', () => mirar());

// ---------- Manos ----------
const modelos = [new Mano('left'), new Mano('right')], ladoDe = { left: 0, right: 1 }, manos = [0, 1].map(() => ({ toca: false, organo: null })), rayo = new THREE.Raycaster(), plano = new THREE.Plane(), punto = V(); modelos.forEach((m) => escena.add(m.raiz));
const mandos = [0, 1].map((i) => {
  const m = { ctrl: xr.getController(i), agarre: xr.getControllerGrip(i), dedos: xr.getHand(i), fuente: null, sel: false }; escena.add(m.ctrl, m.agarre, m.dedos);
  m.raya = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 1, 6).translate(0, 0.5, 0).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })); m.raya.visible = false; m.raya.renderOrder = 25; m.ctrl.add(m.raya); m.punto = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true })); m.punto.renderOrder = 26; m.punto.visible = false; escena.add(m.punto);
  m.ctrl.addEventListener('connected', (e) => { m.fuente = e.data; m.sel = false; }); m.ctrl.addEventListener('disconnected', () => { m.fuente = null; m.sel = false; m.raya.visible = m.punto.visible = false; });
  m.ctrl.addEventListener('selectstart', () => { arrancar(); m.sel = true; if (manos[ladoDe[m.fuente?.handedness]]?.toca) return; const o = buscar(m); if (o?.control) pulsar(o.control, m); else if (o?.organo) { pulso(m); mirarOrgano(o.organo); } else if (o?.foto || zoom) { pulso(m); acercar(); refrescar(); } }); m.ctrl.addEventListener('selectend', () => { m.sel = false; }); return m;
});
const pulso = (m) => m.fuente?.gamepad?.hapticActuators?.[0]?.pulse?.(0.4, 30)?.catch?.(() => {}); function pulsar(c, m) { if (c.no) return; pulso(m); c.f(); }
const enPixeles = (p, w) => ({ x: (p.x / w.MET + 0.5) * w.AN, y: (0.5 - p.y / (w.MET * w.AL / w.AN)) * w.AL }), dentro = ({ x, y }, w) => x > 0 && x < w.AN && y > 0 && y < w.AL, controlEn = ({ x, y }, w) => w.controles.find((c) => x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h) || null, enFoto = (p, m = 0) => foto && Math.abs(p.x) < foto.w / 2 + m && Math.abs(p.y) < foto.h / 2 + m;
function corteCon(malla) { plano.setFromNormalAndCoplanarPoint(v3.set(0, 0, 1).applyQuaternion(malla.getWorldQuaternion(q2)), malla.getWorldPosition(punto)); return v3.dot(rayo.ray.direction) < 0 && rayo.ray.intersectPlane(plano, punto) ? malla.worldToLocal(v2.copy(punto)) : null; }
function buscar(m) { // qué señala el rayo
  m.ctrl.getWorldPosition(v1); v2.set(0, 0, -1).applyQuaternion(m.ctrl.getWorldQuaternion(q1)); rayo.set(v1, v2); const lejos = () => punto.distanceTo(rayo.ray.origin);
  if (caja.visible) { const p = corteCon(caja); if (p && enFoto(p)) return { foto: true, d: lejos() }; }
  for (const w of paneles) { if (!w.r.malla.visible) continue; const p = corteCon(w.r.malla); if (!p) continue; const x = enPixeles(p, w); if (dentro(x, w)) return { panel: true, control: controlEn(x, w), d: lejos() }; }
  if (estado === 'cuerpo') { const h = cuerpo.apunta(rayo); if (h) { punto.copy(h.p); return { organo: h.e, d: h.d }; } } return null;
}
function leerManos(dt) {
  modelos.forEach((m) => { m.raiz.visible = false; }); let nuevo = null, mira = null;
  for (const m of mandos) {
    m.raya.visible = m.punto.visible = false; const i = ladoDe[m.fuente?.handedness]; if (i === undefined) continue; const mo = modelos[i], h = manos[i];
    if (m.fuente.hand) { const J = m.dedos.joints; if (!m.dedos.visible || !J.wrist || !J['index-finger-tip']) { h.toca = false; continue; } mo.raiz.visible = true; mo.seguir(J); }
    else { if (!m.agarre.visible) { h.toca = false; continue; } mo.raiz.visible = true; m.agarre.getWorldQuaternion(q1); v2.set(0, 0.01, 0.06).applyQuaternion(m.ctrl.getWorldQuaternion(q1)).add(m.agarre.getWorldPosition(v1)); mo.postura(m.sel ? 'punyo' : 'senyala', v2, q1, dt); }
    // con la punta del dedo: los botones, la imagen y los órganos
    let cerca = false; if (caja.visible) { caja.worldToLocal(v1.copy(mo.punta)); if (enFoto(v1, 0.01) && Math.abs(v1.z) < 0.08) { cerca = true; if (v1.z > 0.035) h.toca = false; else if (v1.z < 0.022 && !h.toca) { h.toca = true; arrancar(); pulso(m); acercar(); refrescar(); } } }
    if (!cerca) for (const w of paneles) { if (!w.r.malla.visible) continue; w.r.malla.worldToLocal(v1.copy(mo.punta)); const x = enPixeles(v1, w), z = Math.abs(v1.z); if (!dentro(x, w) || z > 0.09) continue; cerca = true; const c = controlEn(x, w); if (z > 0.035) h.toca = false; if (c && !c.no) nuevo = c; if (z < 0.022 && !h.toca) { h.toca = true; if (c) { arrancar(); pulsar(c, m); } } break; }
    if (!cerca && estado === 'cuerpo') { const e = cuerpo.toca(mo.punta); if (e) { cerca = true; mira = e; if (!h.toca) { h.toca = true; pulso(m); arrancar(); mirarOrgano(e); } } }
    if (cerca) continue; h.toca = false; const o = buscar(m); m.raya.visible = true; m.raya.scale.z = o ? o.d : 0.6; if (o?.control && !o.control.no) nuevo = o.control; if (o?.organo) mira = o.organo; if (o) { m.punto.visible = true; m.punto.position.copy(punto); }
  }
  mirada = mira; if (claveDe(nuevo) !== claveDe(encima)) { encima = nuevo; pintarPaneles(); }
}

// ---------- Bucle, gafas y pantalla ----------
function paso(dt) {
  t += dt; if (xr.isPresenting) leerManos(dt); if (corre()) { j.queda -= dt; if (j.queda <= 0) contestar(null); } pintarReloj(); moverCaja(dt);
  if (estado === 'cuerpo') { cuerpo.mover(t, elegida, mirada); return; }
  if (per) mover(dt); const a = t < alegre; bola.position.y = 0.548 + (a ? Math.abs(Math.sin(t * 9)) * 0.09 : 0); bola.rotation.z = a ? 0 : 0.05 * Math.sin(t * 1.3); bola.rotation.y += (-0.4 + 0.15 * Math.sin(t * 0.6) - bola.rotation.y) * Math.min(1, dt * 4);
  if (globo.malla.visible && per) { per.H.cabeza.getWorldPosition(v1); todo.worldToLocal(v1); globo.malla.position.set(v1.x, v1.y + 0.56, v1.z + 0.05); globo.malla.lookAt(todo.localToWorld(v1.copy(cabeza))); }
}
let ultimo = 0, colocar = 0, lento = 0;
function calibrar(pose) { const { position: p, orientation: o } = pose.transform; q1.copy(o); v1.set(0, 0, -1).applyQuaternion(q1).setY(0).normalize(); todo.rotation.y = Math.atan2(-v1.x, -v1.z); todo.position.set(p.x, 0, p.z); cabeza.set(0, p.y, 0); alcance.position.y = corta(p.y - 0.2, 0.75, 1.65); cuerpo.g.position.y = corta(p.y - 1.6, -0.35, 0.2); todo.updateMatrixWorld(true); colocarPaneles(); }
{ // tocar los órganos en la pantalla
  const L = renderer.domElement, raton = new THREE.Vector2(); let abajo = null; L.addEventListener('pointerdown', (e) => { abajo = [e.clientX, e.clientY]; }); L.addEventListener('pointerup', (e) => { if (!abajo || xr.isPresenting || estado !== 'cuerpo' || Math.hypot(e.clientX - abajo[0], e.clientY - abajo[1]) > 24) return; rayo.setFromCamera(raton.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camara); const h = cuerpo.apunta(rayo); if (h) { arrancar(); mirarOrgano(h.e); } });
}
function mirar() { // lo que se ve por encima (o al lado) de la hoja
  if (xr.isPresenting) return; const alta = camara.aspect < 1, juega = document.body.classList.contains('jugando'), n = estado === 'cuerpo', W = innerWidth, A = innerHeight; alcance.visible = false; cabeza.set(0, 1.4, 0.3); const z = n ? CUERPO.z : SITIO.z, d = 1.1 - z, [abajo, arriba] = n ? [0.66, 1.86] : [alta && estado === 'test' ? 1.0 : 0.62, 1.62], cy = (abajo + arriba) / 2; camara.position.set(0, cy, 1.1); camara.lookAt(0, cy, z);
  const h = juega ? $('#abajo').offsetHeight : 0, x1 = !alta && juega ? W - $('#abajo').offsetWidth - 16 : W, y0 = juega ? (estado === 'test' && dicho ? $('#dice').getBoundingClientRect().bottom + 6 : 56) : alta ? 30 : 60, y1 = juega ? (alta ? A - h : A) : alta ? A * 0.52 : A * 0.96, m = Math.max(90, Math.min((y1 - y0) / (arriba - abajo), x1 / (n ? 1.3 : 0.9))), cx = juega ? x1 / 2 : alta ? W / 2 : W * 0.7;
  camara.fov = 2 * Math.atan(A / 2 / m / d) * 180 / PI; camara.setViewOffset(W, A, W / 2 - cx, A / 2 - (y0 + y1) / 2, W, A); camara.updateProjectionMatrix(); camara.updateMatrixWorld();
}
ponerVuelta(escena, renderer);
renderer.setAnimationLoop((now, cuadro) => {
  const dt = corta((now - ultimo) / 1000 || 0.016, 0.001, 0.05); ultimo = now;
  if (xr.isPresenting && cuadro) { const pose = cuadro.getViewerPose(xr.getReferenceSpace()); if (!pose) return; if (colocar && !--colocar) calibrar(pose); todo.worldToLocal(cabeza.copy(pose.transform.position)); lento += ((dt > 0.0175 && dt < 0.05 ? 1 : 0) - lento) * Math.min(1, dt / 2.5); if (lento > 0.5) xr.setFoveation(1); } else if (document.hidden) return;
  if (!window.prueba?.parado) paso(dt); renderer.render(escena, camara);
});
function medir() { if (xr.isPresenting) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(innerWidth, innerHeight); camara.aspect = innerWidth / innerHeight; mirar(); } addEventListener('resize', medir); medir();
const portada = () => { document.body.classList.remove('jugando'); $('#grande').hidden = true; aMenu(); hojaAntes = ''; };
$('#aqui').addEventListener('click', () => { arrancar(); document.body.classList.add('jugando'); refrescar(); }); $('#salir').addEventListener('click', () => { if (estado === 'menu') portada(); else aMenu(); mirar(); });
const entrar = $('#gafas'), sin = (x) => { $('#sin').hidden = false; if (x) $('#sin').textContent = x; }; if (navigator.xr?.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then((si) => { if (si) entrar.hidden = false; else sin(); }).catch(() => sin()); else sin();
entrar.addEventListener('click', async () => {
  arrancar(); entrar.disabled = true; try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] }); await letras;
    s.addEventListener('end', () => { colocar = 0; mandos.forEach((m) => { m.fuente = null; m.raya.visible = m.punto.visible = false; }); modelos.forEach((m) => { m.raiz.visible = false; }); todo.position.set(0, 0, 0); todo.rotation.y = 0; cuerpo.g.position.y = 0; todo.updateMatrixWorld(true); globo.malla.visible = false; portada(); entrar.disabled = false; setTimeout(medir, 100); }); s.addEventListener('visibilitychange', () => pausar(s.visibilityState !== 'visible'));
    portada(); camara.clearViewOffset(); camara.updateProjectionMatrix(); colocar = 12; await xr.setSession(s); alcance.visible = true; refrescar(); xr.getReferenceSpace().addEventListener('reset', () => { colocar = 5; });
  } catch (e) { console.warn(e); entrar.disabled = false; mirar(); sin('No he podido entrar en las gafas. Prueba otra vez.'); }
});
document.addEventListener('visibilitychange', () => { if (!xr.isPresenting) pausar(document.hidden); });
const letras = Promise.allSettled(['700', '800'].map((w) => document.fonts.load(w + ' 40px "Bricolage Grotesque"'))).then(() => { letraLista = true; refrescar(); });
vestirSala(); const listo = sentar(MEDICA).catch((e) => { console.warn(e); sin('No se han podido cargar los personajes. Mira la conexión y recarga la página.'); });
if (new URLSearchParams(location.search).has('prueba')) window.prueba = { parado: false, listo, THREE, renderer, escena, camara, todo, alcance, derecho, izquierdo, globo, caja, cuerpo, manos, mandos, modelos, xr, paso, datos, empezar, contestar, siguiente, aMenu, aCuerpo, PREGUNTAS, encajar, get zoom() { return zoom; }, get elegida() { return elegida; }, get estado() { return estado; }, get j() { return j; }, get per() { return per; }, get dicho() { return dicho; } };
