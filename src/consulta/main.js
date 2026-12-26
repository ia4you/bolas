// La consulta: el hilo de la partida, el paciente, las voces, los paneles y las manos. Los pacientes y sus frases están en casos.js y la habitación en sala.js.
import '@fontsource/bricolage-grotesque/700.css'; import '@fontsource/bricolage-grotesque/800.css'; import '@fontsource/instrument-sans/400.css'; import '@fontsource/instrument-sans/600.css'; import '../persecucion/estilo.css'; import './estilo.css';
import { THREE, V, PI, LETRA, renderer, xr, escena, camara, todo, alcance, bola, SITIO, CAMILLA } from './sala.js';
import { CASOS, NO_ENTIENDE } from './casos.js';
import { crearMesa, JUEGOS } from './mesa.js';
import * as Per from '../taller/persona.js';
import { rotulo } from '../persecucion/piezas.js';
import { ponerVuelta } from '../vuelta.js';
import { Mano } from '../manos.js';
import { arrancar, audio, pausar, son } from '../fitness/musica.js';
const $ = (s) => document.querySelector(s), corta = THREE.MathUtils.clamp, de = (l) => l[Math.floor(Math.random() * l.length)], ART = { der: '#2f7df0', die: '#ee3f5c', das: '#1f9d5b' };
$('#escena').append(renderer.domElement);
let t = 0; const cabeza = V(0, 1.6, 0), v1 = V(), v2 = V(), v3 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();

// ---------- Lo que se guarda: las estrellas de cada paciente y si quieres ver el español ----------
const guardado = (() => { try { const x = JSON.parse(localStorage.getItem('consulta')); return x && typeof x === 'object' ? x : {}; } catch { return {}; } })(), estrellas = {}; for (const c of [...CASOS, ...JUEGOS]) estrellas[c.id] = corta(Math.round(+guardado.estrellas?.[c.id]) || 0, 0, 3);
let espanol = guardado.espanol !== false, nombres = guardado.nombres !== false, oido = guardado.oido === true; const guardar = () => { try { localStorage.setItem('consulta', JSON.stringify({ estrellas, espanol, nombres, oido })); } catch { /* sin guardar */ } };

// ---------- Voces ---------- (las crea modelado/voces.py; «-l» es la misma frase más despacio)
const clips = new Map(); let suena = null;
const traer = (id) => { if (!clips.has(id)) { const c = { datos: null, son: null, listo: null }; c.listo = fetch(`consulta/voces/${id}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('Falta la voz ' + id)))).then((b) => { c.datos = b; return preparar(c); }).catch((e) => { console.warn(e); clips.delete(id); }); clips.set(id, c); } return clips.get(id); };
async function preparar(c) { const a = audio(); if (!a || !c.datos || c.son) return; const d = c.datos; c.datos = null; try { c.son = await a.salida.context.decodeAudioData(d.slice(0)); } catch (e) { c.datos = d; console.warn(e); } }
const callar = () => { try { suena?.stop(); } catch { /* ya había acabado */ } suena = null; };
// Dice una frase y avisa al acabar. Si no hay sonido, espera lo que se tarda en leerla
async function sonar(id, texto) {
  const yo = turno, c = traer(id); await Promise.race([c.listo.then(() => preparar(c)), new Promise((r) => setTimeout(r, 2500))]); if (yo !== turno) return 0; callar();
  const a = audio(); if (!a || !c.son) return 0.7 + texto.length * 0.065; const s = a.salida.context.createBufferSource(); s.buffer = c.son; s.connect(a.salida); s.start(); suena = s; return c.son.duration;
}

// ---------- El hilo ---------- turno cambia cuando se corta lo que estaba pasando; lo pendiente de antes ya no cuenta
let turno = 0, pendientes = [], estado = 'menu', j = null, ocupado = false, dicho = null, habla = 0;
const luego = (s, f) => pendientes.push({ t: t + s, f }), cortar = () => { turno++; pendientes = []; callar(); habla = 0; ocupado = false; };
const pausa = (s) => { const yo = turno; return new Promise((r) => luego(s, () => { if (yo === turno) r(); })); };
async function paciente(id, texto, es, lento = false) { const yo = turno; dicho = { id, texto, es }; refrescar(); const s = await sonar(id + (lento ? '-l' : ''), texto); if (yo !== turno) return; habla = t + s; await pausa(s); }
async function yo(id, texto) { const k = turno; dicho = null; refrescar(); const s = await sonar(id, texto); if (k === turno) await pausa(s); }
const baraja = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
const FALLOS = () => j.fallos + j.pistas, nota = () => (FALLOS() <= 1 ? 3 : FALLOS() <= 4 ? 2 : 1);

async function abrir(c) {
  cortar(); estado = 'juega'; ocupado = true; j = { c, n: -1, hechos: [], fallos: 0, pistas: 0, opciones: [], pista: false }; dicho = null; son.toque(); refrescar(); const k = turno;
  const voces = [c.id + '-hola', ...c.datos.flatMap((_, i) => [`${c.id}-p${i}`, `${c.id}-r${i}`])].map((x) => traer(x).listo);
  const llega = sentar(c); await Promise.race([Promise.all([llega, voces[0]]), new Promise((r) => setTimeout(r, 6000))]); if (k !== turno) return; await pausa(0.5); await paciente(c.id + '-hola', c.de, c.es); await pausa(0.5); siguiente();
}
function siguiente() {
  const { c } = j; j.n++; j.pista = false; ocupado = false;
  if (j.n < c.datos.length) {
    const x = c.datos[j.n], mias = c.datos.map((d, i) => ({ d, id: `${c.id}-p${i}`, i })).filter((o) => o.i > j.n && o.d.tema !== x.tema), otras = CASOS.filter((o) => o !== c).flatMap((o) => o.datos.map((d, i) => ({ d, id: `${o.id}-p${i}` }))).filter((o) => !c.datos.some((d) => d.tema === o.d.tema));
    const malas = []; for (const o of [...baraja(mias).slice(0, 1), ...baraja(otras)]) if (malas.length < 2 && !malas.some((m) => m.d.tema === o.d.tema)) malas.push(o);
    j.busca = x.busca; j.opciones = baraja([{ d: x, id: `${c.id}-p${j.n}`, bien: true }, ...malas]).map((o) => ({ id: o.id, de: o.d.de, es: o.d.es, bien: !!o.bien, visto: false }));
  } else { j.busca = c.final.busca; j.opciones = baraja(c.final.opciones.map(([art, de, fach, es], i) => ({ id: `${c.id}-f${i}`, art, de, fach, es, bien: i === 0, visto: false }))); }
  j.opciones.forEach((o) => traer(o.id)); refrescar();
}
async function elegir(o) {
  if (ocupado || o.visto && !o.bien) return; cortar(); ocupado = true; o.visto = true; const k = turno, { c } = j, final = j.n >= c.datos.length;
  if (o.bien) {
    son.racha(); alegre = t + 1.4; j.bien = o; refrescar(); await yo(o.id, o.de); if (k !== turno) return; await pausa(0.35);
    if (final) { j.hechos.push([c.final.campo, o.de + (o.fach !== o.de ? ` (${o.fach})` : '')]); await pausa(1.2); terminar(); return; }
    const x = c.datos[j.n]; luego(0.6, () => { j.hechos.push([x.campo, x.ficha]); son.toque(); refrescar(); }); await paciente(`${c.id}-r${j.n}`, x.r, x.res); await pausa(espanol ? 1.7 : 1.1); siguiente(); return;
  }
  j.fallos++; son.mal(); refrescar(); await yo(o.id, o.de); if (k !== turno) return;
  if (!final) { const i = Math.floor(Math.random() * NO_ENTIENDE.length), [a, b] = NO_ENTIENDE[i]; posar('duda', 2.4); await paciente(`${c.id}-no${i}`, a, b); } if (k === turno) { ocupado = false; refrescar(); }
}
function terminar() {
  const { c } = j; cortar(); estado = 'fin'; j.nota = nota(); j.record = j.nota > estrellas[c.id]; estrellas[c.id] = Math.max(estrellas[c.id], j.nota); guardar(); dicho = null; son.gana(); alegre = t + 4; posar('gracias', 3.2); refrescar(); const k = turno; pausa(1.6).then(() => { if (k === turno) yo(c.id + '-informe', c.informe); });
}
function aElegir() { cortar(); mesa.cerrar(); colocarPaneles(); grupo.visible = true; estado = 'elige'; j = null; dicho = null; refrescar(); }
function aMenu() { aElegir(); estado = 'menu'; refrescar(); mirar(); }
// Los otros tres juegos: mesa.js lleva las piezas y las reglas, y aquí se le presta el hilo, las voces y los sonidos
const mesa = crearMesa({
  t: () => t, cortar, turno: () => turno, pausa, luego, traer, ocupado: (x) => { if (x !== undefined) ocupado = x; return ocupado; }, habla: () => t < habla, calla: () => { dicho = null; }, voz: (id, texto) => yo(id, texto),
  hablar: (id, de, es, lento) => paciente(id, de, es, lento), toque: son.toque, mal: son.mal, racha: () => { son.racha(); alegre = t + 1.4; }, gana: () => { son.gana(); alegre = t + 4; }, refrescar: () => refrescar(), mirar: () => mirar(), espanol: () => espanol, nombres: () => nombres,
  cabeza: (o) => o.copy(cabeza).sub(mesa.raiz.position), camara, enPantalla: () => !xr.isPresenting, vertical: () => !xr.isPresenting && camara.aspect < 1, conPalabras: () => xr.isPresenting || camara.aspect >= 1, guardar: (id, n) => { estrellas[id] = Math.max(estrellas[id], n); guardar(); }
});
function aMesa(id) { cortar(); j = null; dicho = null; estado = 'mesa'; grupo.visible = false; colocarPaneles(); mesa.abrir(id).catch((e) => console.warn(e)); }
// «Solo escuchar» tapa lo que piden hasta que aciertas o fallas
const tapado = () => oido && estado === 'mesa' && dicho && !/-no$|^gracias/.test(dicho.id), visto = () => (tapado() ? { ...dicho, id: 'tapado', texto: 'Escucha…', es: '' } : dicho);
const oir = (id, texto) => { if (ocupado) return; cortar(); yo(id, texto); };
const ultima = () => dicho || (j && (j.n > 0 && j.n <= j.c.datos.length ? { id: `${j.c.id}-r${j.n - 1}`, texto: j.c.datos[j.n - 1].r, es: j.c.datos[j.n - 1].res } : { id: j.c.id + '-hola', texto: j.c.de, es: j.c.es }));
async function repetir(lento) { if (ocupado || estado !== 'juega') return; const d = ultima(); cortar(); await paciente(d.id, d.texto, d.es, lento); }
function pista() { if (ocupado || j.pista) return; j.pista = true; j.pistas++; son.toque(); refrescar(); }

// ---------- El paciente ----------
const regazo = (s, x = {}) => ({ p: V(s * 9, -42, 14), dedos: V(-s * 0.3, -0.35, 1), palma: V(0, -1, 0), cierra: 0.15, fuera: 0.9, ...x }), PO = Per.POSTURAS;
PO.barriga = (s) => ({ brazos: [{ p: V(-5.5, -35, 11.5), dedos: V(0.9, -0.25, 0.25), palma: V(0, 0, -1), cierra: 0.15, fuera: 1.3 }, { p: V(5.5, -38, 11.5), dedos: V(-0.9, 0, 0.25), palma: V(0, 0, -1), cierra: 0.15, fuera: 1.3 }], pecho: V(0.15 + 0.02 * Math.sin(s * 1.7), 0, 0.05), cabeza: V(0, 0, 0.1), animo: -0.65 });
PO.pierna = (s) => ({ brazos: [regazo(-1, { p: V(5, -41, 17), dedos: V(0.6, -0.4, 0.7), fuera: 1.1 }), regazo(1, { p: V(11, -41, 16) })], pecho: V(0.12 + 0.015 * Math.sin(s * 1.7), 0.1, 0), cabeza: V(0, 0, -0.08), animo: -0.45 });
PO.cansado = (s) => ({ brazos: [null, null].map((_, i) => regazo(i ? 1 : -1)), pecho: V(0.17 + 0.025 * Math.sin(s * 1.2), 0, -0.03), cabeza: V(0, 0, 0.14 + 0.03 * Math.sin(s * 0.7)), animo: -0.3, cerrados: 0.3 });
PO.pecho = (s) => ({ brazos: [{ p: V(0, -22.5, 12.5), dedos: V(0.95, 0.25, 0.1), palma: V(0, 0, -1), cierra: 0.12, fuera: 1.1 }, regazo(1)], pecho: V(0.12 + 0.025 * Math.sin(s * 2.2), 0, 0.03), cabeza: V(0, 0, 0.06), animo: -0.7 });
PO.duda = () => ({ brazos: [regazo(-1), { p: V(17, -20, 14), dedos: V(0.7, 0.5, 0.5), palma: V(0, 1, 0.3), cierra: 0.1, fuera: 0.8 }], cabeza: V(0, 0, -0.24), animo: -0.15 });
PO.gracias = (s) => ({ ...PO.saluda(s), animo: 0.95 });
let per = null, llega = 0, postura = 'quieto', desde = 0, hasta = Infinity, alegre = 0; const grupo = new THREE.Group(); grupo.position.copy(SITIO); todo.add(grupo);
const posar = (n, s = Infinity) => { postura = n; desde = t; hasta = t + s; }, bulto = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1, 0.5), new THREE.MeshBasicMaterial()); bulto.position.set(0, 0.95, SITIO.z); bulto.visible = false; todo.add(bulto);
async function sentar(c) { // el que había se va cuando el nuevo está listo
  const k = ++llega, a = c.aspecto, p = await Per.crear(); for (const z in a.col) Per.tenir(p, z, a.col[z], true); p.material.userData.u.rubor.value = c.id === 'keller' ? 0.6 : 0.3;
  await Promise.all([Per.vestir(p, 'pelo', 'pelo-' + a.pelo), Per.vestir(p, 'ropa', 'ropa-' + a.ropa), Per.vestir(p, 'pestanas', c.voz === 'ella' ? 'pestanas' : null), Per.vestir(p, 'gafas', a.gafas ? 'gafas' : null)]); if (k !== llega) { Per.deshacer(p); return; }
  if (per) Per.deshacer(per); per = p; p.caso = c; p.k = a.alto / Per.ALTO; p.raiz.scale.setScalar(p.k); p.raiz.position.y = Per.SUELO * p.k; grupo.add(p.raiz); posar(c.postura); grupo.updateMatrixWorld(true); for (let i = 0; i < 40; i++) mover(0.05);
}
function colocarPaneles() { const m = estado === 'mesa', p = derecho.r.malla; p.scale.setScalar(m ? 0.8 : 1); p.position.set(...(m ? [0.6, mesa.j?.id === 'cuerpo' ? 0.42 : 0.28, -0.74] : [0.47, 0, -0.72])); bola.position.x = m ? 1.3 : 0.62; bola.position.z = m ? -2.1 : CAMILLA.z + 0.08; for (const w of [derecho, izquierdo]) w.r.malla.lookAt(todo.localToWorld(v1.set(0, alcance.position.y + 0.2, 0))); }
function mover(dt) { if (t > hasta) posar(per.caso.postura); grupo.updateMatrixWorld(true); Per.mover(per, t, dt, { postura, desde, mira: todo.localToWorld(v3.copy(cabeza)).clone(), habla: t < habla, asiento: CAMILLA.alto / per.k }); }

// ---------- Paneles ----------
const letra = (g, x, a, b, tam, c = '#fff', al = 'left', p = 700) => { g.font = `${p} ${tam}px ${LETRA}`; g.textAlign = al; g.fillStyle = c; g.fillText(x, a, b); }, fondo = (g, w, h) => { g.fillStyle = 'rgba(36,28,60,.97)'; g.beginPath(); g.roundRect(0, 0, w, h, 54); g.fill(); g.textBaseline = 'middle'; };
const partir = (g, x, ancho, tam, p = 700) => { g.font = `${p} ${tam}px ${LETRA}`; const l = ['']; for (const q of x.split(' ')) { const s = (l.at(-1) + ' ' + q).trim(); if (g.measureText(s).width > ancho && l.at(-1)) l.push(q); else l[l.length - 1] = s; } return l; };
const cabe = (g, x, ancho, tam, p = 800) => { g.font = `${p} ${tam}px ${LETRA}`; const w = g.measureText(x).width; return w > ancho ? Math.floor(tam * ancho / w) : tam; };
const estrella = (g, x, y, r, si) => { g.fillStyle = si ? '#ffc93d' : '#4d4176'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r * 0.45 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
const altavoz = (g, x, y, c = '#fff') => { g.fillStyle = c; g.beginPath(); g.moveTo(x - 26, y - 11); g.lineTo(x - 12, y - 11); g.lineTo(x + 4, y - 26); g.lineTo(x + 4, y + 26); g.lineTo(x - 12, y + 11); g.lineTo(x - 26, y + 11); g.fill(); g.strokeStyle = c; g.lineWidth = 6; g.lineCap = 'round'; for (const r of [14, 26]) { g.beginPath(); g.arc(x + 6, y, r, -0.8, 0.8); g.stroke(); } };
const AN = 1000, AL = 1080, derecho = { r: rotulo(AN, AL, 0.54), AN, AL, MET: 0.54, controles: [] }, FA = 820, FL = 960, izquierdo = { r: rotulo(FA, FL, 0.42), AN: FA, AL: FL, MET: 0.42, controles: [] };
derecho.r.malla.position.set(0.47, 0, -0.72); izquierdo.r.malla.position.set(-0.45, 0.04, -0.76); for (const w of [derecho, izquierdo]) { w.r.malla.renderOrder = 5; alcance.add(w.r.malla); }
const globo = rotulo(1100, 560, 0.95); globo.malla.position.set(0, 1.85, SITIO.z + 0.25); globo.malla.visible = false; todo.add(globo.malla);

// Los botones que hay en cada momento; los usan el panel de las gafas y la página
function botones() {
  if (estado === 'menu') return [{ id: 'consulta', nombre: 'La consulta', pie: 'Habla con el paciente' }, ...JUEGOS].map((m, i) => ({ k: 'menu', m, x: 40, y: 190 + i * 212, w: 920, h: 196, f: () => { son.toque(); if (i) aMesa(m.id); else aElegir(); } }));
  if (estado === 'elige') return [...CASOS.map((c, i) => ({ k: 'caso', c, x: 40, y: 180 + i * 190, w: 920, h: 176, f: () => abrir(c) })), { k: 'util', n: 'Volver', x: 40, y: 950, w: 920, h: 96, f: () => { son.toque(); aMenu(); } }];
  if (estado === 'mesa') return botonesMesa();
  if (estado === 'fin') { const { c } = j; return [{ k: 'util', n: 'Escuchar otra vez', x: 40, y: 690, w: 920, h: 104, f: () => oir(c.id + '-informe', c.informe) }, { k: 'util', n: 'Repetir este paciente', x: 40, y: 810, w: 920, h: 104, f: () => abrir(c) }, { k: 'util', n: 'Otro paciente', si: true, x: 40, y: 930, w: 920, h: 110, f: aElegir }]; }
  const l = []; if (j.opciones.length) j.opciones.forEach((o, i) => { const y = 200 + i * 202; l.push({ k: 'opcion', o, x: 40, y, w: 780, h: 186, f: () => elegir(o) }, { k: 'oir', o, x: 832, y, w: 128, h: 186, f: () => oir(o.id, (o.art ? o.art + ' ' : '') + o.de) }); });
  const no = ocupado; l.push({ k: 'util', n: 'Repite, por favor', no, x: 40, y: 822, w: 452, h: 100, f: () => repetir(false) }, { k: 'util', n: 'Más despacio', no, x: 508, y: 822, w: 452, h: 100, f: () => repetir(true) }, { k: 'util', n: 'Pista', no: no || j.pista || !j.opciones.length, x: 40, y: 938, w: 290, h: 100, f: pista }, { k: 'util', n: espanol ? 'Quitar español' : 'Ver español', x: 346, y: 938, w: 370, h: 100, f: () => { espanol = !espanol; guardar(); son.toque(); refrescar(); } }, { k: 'util', n: 'Salir', x: 732, y: 938, w: 228, h: 100, f: () => { son.toque(); aElegir(); } }); return l;
}
function botonesMesa() {
  const q = mesa.j; if (!q) return []; const sale = () => { son.toque(); aMenu(); }, no = ocupado; if (q.fin) return [{ k: 'util', n: 'Jugar otra vez', x: 40, y: 810, w: 920, h: 104, f: () => aMesa(q.id) }, { k: 'util', n: 'Elegir otro juego', si: true, x: 40, y: 930, w: 920, h: 110, f: sale }];
  if (q.id === 'parejas') return [{ k: 'util', n: 'Pista', no: no || q.pista, x: 40, y: 938, w: 580, h: 100, f: () => mesa.pista() }, { k: 'util', n: 'Salir', x: 636, y: 938, w: 324, h: 100, f: sale }];
  const cambia = (f) => () => { f(); guardar(); son.toque(); refrescar(); };
  return [{ k: 'util', n: oido ? 'Ver la frase' : 'Solo escuchar', x: 40, y: 706, w: 452, h: 100, f: cambia(() => { oido = !oido; }) }, { k: 'util', n: nombres ? 'Quitar nombres' : 'Ver nombres', x: 508, y: 706, w: 452, h: 100, f: cambia(() => { nombres = !nombres; }) }, { k: 'util', n: 'Repite, por favor', no, x: 40, y: 822, w: 452, h: 100, f: () => mesa.repetir(false) }, { k: 'util', n: 'Más despacio', no, x: 508, y: 822, w: 452, h: 100, f: () => mesa.repetir(true) }, { k: 'util', n: espanol ? 'Quitar español' : 'Ver español', x: 40, y: 938, w: 580, h: 100, f: cambia(() => { espanol = !espanol; }) }, { k: 'util', n: 'Salir', x: 636, y: 938, w: 324, h: 100, f: sale }];
}
const deMesa = () => { const q = mesa.j; return q && [q.id, q.n, q.fin, q.nota, q.pista, q.aviso, q.junta, q.fallos, q.elegida?.d.id, q.id === 'parejas' && mesa.piezas.parejas.map((p) => [p.d.id, p.puesta])]; }, CUAL = () => JUEGOS.find((x) => x.id === mesa.j.id);
function pintarMesa(g) {
  const q = mesa.j, J = CUAL(); letra(g, q.fin ? (q.nota === 3 ? '¡Perfecto!' : '¡Muy bien!') : J.nombre, 50, 78, 70, '#ffc93d', 'left', 800);
  if (q.fin) { for (let i = 0; i < 3; i++) estrella(g, 640 + i * 124, 84, 56, i < q.nota); letra(g, q.repaso.length ? 'Para repasar:' : 'Sin ningún fallo.', 50, 210, 48, '#cfc6ee'); q.repaso.slice(0, 7).forEach((x, i) => letra(g, x, 50, 290 + i * 70, cabe(g, x, 900, 56), '#fff', 'left', 800)); return; }
  letra(g, `${q.n} de ${q.total}`, 950, 78, 48, '#8be0a4', 'right');
  if (q.id === 'parejas') { [['#ffb13d', 'Palabra de la calle', 'como habla el paciente', 230], ['#2fc4b6', 'Palabra de médico', 'como se escribe el informe', 390]].forEach(([k, a, b, y]) => { g.fillStyle = k; g.beginPath(); g.arc(104, y, 50, 0, 7); g.fill(); letra(g, a, 190, y - 26, 56, '#fff', 'left', 800); letra(g, b, 190, y + 36, 42, '#b9aee0'); }); const x = q.junta ? '¡Es lo mismo!' : q.aviso || 'Coge una bola y acércala a su pareja.'; let y = 560; for (const l of partir(g, x, 900, 58, 800)) { letra(g, l, 50, y, 58, q.junta ? '#ffc93d' : '#fff', 'left', 800); y += 68; } if (q.junta) letra(g, q.junta, 50, y, 54, '#fff'); return; }
  letra(g, J.pie, 50, 160, cabe(g, J.pie, 900, 46), '#cfc6ee'); const f = mesa.frase(); if (f) { let y = 270; for (const l of oido ? ['Escucha y elige.'] : partir(g, f[0], 900, 66, 800)) { letra(g, l, 50, y, 66, '#fff', 'left', 800); y += 76; } if (espanol && !oido) letra(g, f[1], 50, y + 4, cabe(g, f[1], 900, 46, 700), '#b9aee0'); }
  [['der', 'masculino'], ['die', 'femenino'], ['das', 'neutro']].forEach(([a, n], i) => { const x = 40 + i * 312; g.fillStyle = ART[a]; g.beginPath(); g.roundRect(x, 530, 296, 140, 36); g.fill(); letra(g, a, x + 148, 580, 62, '#fff', 'center', 800); letra(g, n, x + 148, 638, 38, '#fff', 'center'); });
}
const seVe = (o) => o.visto || j.pista; // ¿se enseña ya la traducción?
const boton = (g, c, s) => { g.fillStyle = c.si ? '#ffc93d' : c.no ? '#2f2750' : s ? '#6b5aa6' : '#4d4176'; g.beginPath(); g.roundRect(c.x, c.y, c.w, c.h, 40); g.fill(); if (s && !c.no) { g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke(); } letra(g, c.n, c.x + c.w / 2, c.y + c.h / 2 + 3, cabe(g, c.n, c.w - 40, 46), c.si ? '#17202b' : c.no ? '#81769f' : '#fff', 'center', 800); };
let encima = null;
const claveDe = (c) => c && c.k + (c.n || c.c?.id || c.o?.id || c.m?.id || '');
function pintarDerecho() {
  const l = derecho.controles, clave = JSON.stringify([estado, claveDe(encima), espanol, nombres, oido, ocupado, estrellas, deMesa(), j && [j.n, j.pista, j.busca, j.nota, j.opciones.map((o) => [o.id, o.visto])]]);
  derecho.r.escribir(clave, (g) => {
    fondo(g, AN, AL); if (estado === 'mesa' && mesa.j) pintarMesa(g);
    if (estado === 'menu') { letra(g, 'Alemán médico', 50, 74, 66, '#ffc93d', 'left', 800); letra(g, '¿A qué jugamos?', 50, 144, 44, '#cfc6ee'); }
    if (estado === 'elige') { letra(g, 'Sala de espera', 50, 74, 66, '#ffc93d', 'left', 800); letra(g, '¿A quién atiendes?', 50, 144, 44, '#cfc6ee'); }
    if (estado === 'juega') { letra(g, j.opciones.length ? (j.n < j.c.datos.length ? `Averigua · ${j.n + 1} de ${j.c.datos.length}` : 'Última pregunta') : 'Escucha al paciente', 50, 66, 46, '#ffc93d', 'left', 800); letra(g, j.busca || j.c.nombre, 50, 140, cabe(g, j.busca || j.c.nombre, 900, 60), '#fff', 'left', 800); }
    if (estado === 'fin') {
      const { c } = j; letra(g, j.nota === 3 ? '¡Perfecto!' : '¡Muy bien!', 50, 84, 74, '#ffc93d', 'left', 800); for (let i = 0; i < 3; i++) estrella(g, 640 + i * 124, 84, 56, i < j.nota); letra(g, 'Así lo escribes en el informe:', 50, 180, 42, '#cfc6ee');
      let y = 256; for (const x of partir(g, c.informe, 900, 56, 800)) { letra(g, x, 50, y, 56, '#fff', 'left', 800); y += 66; } y += 14; for (const x of partir(g, c.informeEs, 900, 40)) { letra(g, x, 50, y, 40, '#b9aee0'); y += 50; }
    }
    for (const c of l) {
      const s = claveDe(c) === claveDe(encima), cy = c.y + c.h / 2;
      if (c.k === 'util') { boton(g, c, s); continue; }
      const o = c.o, vale = o && o.visto && o.bien, mal = o && o.visto && !o.bien; g.fillStyle = c.k === 'oir' ? (s ? '#6b5aa6' : '#392e5e') : vale ? '#1f8a55' : mal ? '#8a2f48' : s && !ocupado ? '#6b5aa6' : '#43386a'; g.beginPath(); g.roundRect(c.x, c.y, c.w, c.h, 40); g.fill(); if (s && !ocupado && !mal) { g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke(); }
      if (c.k === 'oir') { altavoz(g, c.x + c.w / 2 - 4, cy, ocupado ? '#81769f' : '#fff'); continue; }
      if (c.k === 'menu') { const q = c.m; letra(g, q.nombre, c.x + 36, c.y + 70, 64, '#fff', 'left', 800); letra(g, q.pie, c.x + 36, c.y + 142, 42, '#cfc6ee'); if (estrellas[q.id] !== undefined) for (let i = 0; i < 3; i++) estrella(g, c.x + 720 + i * 72, c.y + 62, 32, i < estrellas[q.id]); continue; }
      if (c.k === 'caso') { const q = c.c; letra(g, `${q.nombre}, ${q.edad}`, c.x + 36, c.y + 60, 58, '#fff', 'left', 800); letra(g, `${q.motivo} · ${q.nivel}`, c.x + 36, c.y + 126, 42, '#cfc6ee'); for (let i = 0; i < 3; i++) estrella(g, c.x + 720 + i * 72, c.y + 62, 32, i < estrellas[q.id]); continue; }
      const es = seVe(o), sub = es ? o.es + (o.fach && o.fach !== o.de ? ` · ${o.fach}` : '') : '', x0 = c.x + 32;
      if (o.art) { const y = es ? c.y + 66 : cy; g.fillStyle = ART[o.art]; g.beginPath(); g.roundRect(x0, y - 40, 120, 80, 24); g.fill(); letra(g, o.art, x0 + 60, y + 2, 52, '#fff', 'center', 800); letra(g, o.de, x0 + 142, y + 2, cabe(g, o.de, c.w - 200, 56), '#fff', 'left', 800); }
      else { let tam = 54, q = partir(g, o.de, c.w - 60, tam, 800); if (q.length > 1) { tam = 48; q = partir(g, o.de, c.w - 60, tam, 800); } const alto = q.length * tam * 1.08, y0 = es ? c.y + (c.h - alto - 48) / 2 : c.y + (c.h - alto) / 2; q.forEach((x, i) => letra(g, x, x0, y0 + (i + 0.5) * tam * 1.08 + 2, tam, '#fff', 'left', 800)); }
      if (es) letra(g, sub, x0, c.y + c.h - 40, cabe(g, sub, c.w - 60, 38, 700), vale || mal ? '#fff' : '#cfc6ee');
    }
  });
}
function pintarIzquierdo() {
  izquierdo.r.malla.visible = !!j; if (!j) return; const { c } = j, final = c.final.campo;
  izquierdo.r.escribir(JSON.stringify([c.id, j.hechos, j.n]), (g) => {
    fondo(g, FA, FL); letra(g, 'Anamnese', 50, 74, 64, '#ffc93d', 'left', 800); letra(g, 'la ficha del paciente', 50, 136, 38, '#b9aee0');
    [['Name', `${c.nombre}, ${c.edad}`], ['Beschwerden', c.molestia], ...c.datos.map((x) => [x.campo]), [final]].forEach(([n, v], i) => { const y = 216 + i * 80, h = v || j.hechos.find((q) => q[0] === n)?.[1], ahora = i - 2 === j.n; letra(g, n, 50, y, 36, ahora ? '#ffc93d' : '#b9aee0'); const a = FA - 120 - g.measureText(n).width; if (h) letra(g, h, FA - 50, y, cabe(g, h, a, 42), '#fff', 'right', 800); else { g.fillStyle = ahora ? '#ffc93d' : '#43386a'; g.beginPath(); g.roundRect(FA - 180, y - 28, 130, 56, 20); g.fill(); letra(g, '?', FA - 115, y + 2, 40, ahora ? '#17202b' : '#81769f', 'center', 800); } g.fillStyle = '#3a3060'; g.fillRect(50, y + 39, FA - 100, 2); });
  });
}
function pintarGlobo() {
  globo.malla.visible = !!dicho && xr.isPresenting; if (!globo.malla.visible) return;
  const d = visto(); globo.escribir(d.id + espanol, (g, W, H) => { const A = partir(g, d.texto, W - 110, 76, 800), B = espanol && d.es ? partir(g, d.es, W - 110, 48) : [], al = 48 + A.length * 84 + (B.length ? 8 + B.length * 56 : 0) + 22, y0 = H - 50 - al; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(0, y0, W, al, 56); g.fill(); g.beginPath(); g.moveTo(W / 2 - 40, H - 54); g.lineTo(W / 2 + 40, H - 54); g.lineTo(W / 2 - 14, H); g.fill(); g.textBaseline = 'middle'; A.forEach((x, i) => letra(g, x, W / 2, y0 + 72 + i * 84, 76, '#17202b', 'center', 800)); B.forEach((x, i) => letra(g, x, W / 2, y0 + 66 + A.length * 84 + i * 56, 48, '#5b6675', 'center')); });
}
function refrescar() { derecho.controles = botones(); if (encima && !derecho.controles.some((c) => claveDe(c) === claveDe(encima))) encima = null; if (xr.isPresenting) { pintarDerecho(); pintarIzquierdo(); } pintarGlobo(); if (!xr.isPresenting && document.body.classList.contains('jugando')) hoja(); }

// ---------- La página, sin gafas ----------
const hacer = (n, clase, f, ...hijos) => { const b = document.createElement('button'); b.type = 'button'; b.className = clase; b.append(n, ...hijos); b.addEventListener('click', () => { arrancar(); f(); }); return b; }, chico = (x, idioma) => { const s = document.createElement('small'); s.textContent = x; if (idioma) s.lang = idioma; return s; };
const aleman = (x) => { const s = document.createElement('span'); s.lang = 'de'; s.textContent = x; return s; };
let hojaAntes = '';
const tituloMesa = () => { const q = mesa.j; return !q ? '' : q.fin ? `${'★'.repeat(q.nota)}${'☆'.repeat(3 - q.nota)} ${q.nota === 3 ? '¡Perfecto!' : '¡Muy bien!'}` : q.junta ? `¡Es lo mismo! ${q.junta[0].toUpperCase() + q.junta.slice(1)}` : `${CUAL().nombre} · ${q.n} de ${q.total}`; };
const textoMesa = () => { const q = mesa.j; return q.fin ? (q.repaso.length ? 'Para repasar: ' + q.repaso.join(', ') + '.' : 'Sin ningún fallo.') : q.id === 'parejas' ? q.aviso || 'Toca una palabra de la calle (naranja) y su palabra de médico (verde).' : q.id === 'cuerpo' ? 'Toca el órgano que te piden.' : 'Toca lo que pide el médico.'; };
function hoja() {
  $('#dice').hidden = !dicho; if (dicho) { const d = visto(); $('#dice strong').textContent = d.texto; $('#dice span').textContent = espanol ? d.es : ''; }
  const clave = JSON.stringify([estado, ocupado, espanol, estrellas, j && [j.c.id, j.n, j.pista, j.hechos.length, j.opciones.map((o) => [o.id, o.visto])], nombres, oido, deMesa()]); if (clave === hojaAntes) return; const nueva = JSON.parse(clave)[3]?.[1] !== undefined; hojaAntes = clave; const l = botones(), foco = document.activeElement?.closest?.('#hoja') ? document.activeElement.textContent : null;
  $('#ficha').hidden = !j; if (j) { $('#ficha').replaceChildren(...[[j.c.nombre, j.c.edad + ' años'], ...j.hechos].map(([a, v]) => { const s = document.createElement('span'), q = document.createElement('b'); q.textContent = v; s.append(a + ' ', q); return s; })); $('#ficha').scrollLeft = 1e5; }
  document.body.classList.toggle('mesa', estado === 'mesa'); if (estado === 'menu' || estado === 'mesa' && mesa.j) $('#busca').textContent = ''; $('#titulo').textContent = estado === 'menu' ? '¿A qué jugamos?' : estado === 'mesa' ? tituloMesa() : estado === 'elige' ? '¿A quién atiendes?' : estado === 'fin' ? `${'★'.repeat(j.nota)}${'☆'.repeat(3 - j.nota)} ${j.nota === 3 ? '¡Perfecto!' : '¡Muy bien!'}` : j.busca || 'Escucha al paciente'; $('#busca').textContent = '';
  if (estado === 'fin') { const s = aleman(j.c.informe); s.style.fontWeight = 600; $('#busca').replaceChildren(s, document.createElement('br'), j.c.informeEs); }
  if (estado === 'mesa' && mesa.j) $('#busca').textContent = textoMesa();
  const filas = [], utiles = document.createElement('div'); utiles.className = 'utiles';
  for (const c of l) {
    if (c.k === 'menu') filas.push(hacer(c.m.nombre + ' ', 'grande', c.f, '★'.repeat(estrellas[c.m.id] || 0), chico(c.m.pie)));
    else if (c.k === 'caso') filas.push(hacer(`${c.c.nombre}, ${c.c.edad} `, 'grande', c.f, '★'.repeat(estrellas[c.c.id]), chico(`${c.c.motivo} · ${c.c.nivel}`)));
    else if (c.k === 'opcion') { const { o } = c, d = document.createElement('div'); d.className = 'opcion'; const b = hacer(aleman((o.art ? o.art + ' ' : '') + o.de), 'grande' + (o.visto ? (o.bien ? ' bien' : ' mal') : ''), c.f); if (seVe(o)) b.append(chico(o.es + (o.fach && o.fach !== o.de ? ` · ${o.fach}` : ''))); b.disabled = ocupado || o.visto; d.append(b); filas.push(d); }
    else if (c.k === 'oir') { const b = hacer('', 'oir', c.f); b.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>'; b.setAttribute('aria-label', 'Escuchar: ' + c.o.de); b.disabled = ocupado; filas.at(-1).append(b); }
    else if (c.n !== 'Salir' || estado === 'mesa') { const b = hacer(c.n, c.si ? 'si' : '', c.f); b.disabled = !!c.no; utiles.append(b); } else utiles.append(hacer('Otro paciente', '', c.f));
  }
  if (estado === 'mesa' && mesa.j?.id === 'parejas' && !mesa.j.fin) { const d = document.createElement('div'); d.className = 'palabras'; const l = mesa.piezas.parejas.slice().sort((a, b) => a.puestoN - b.puestoN), A = l.filter((p) => p.l === 'a'), B = l.filter((p) => p.l === 'b'); A.forEach((_, i) => { for (const p of [A[i], B[i]]) { const b = hacer(aleman(`${p.d.art} ${p.d.de}`), 'palabra ' + p.l + (mesa.j.elegida === p ? ' elegida' : ''), () => mesa.tocar(p)); if (mesa.j.pista) b.append(chico(p.d.es)); b.disabled = p.puesta || ocupado; b.setAttribute('aria-pressed', mesa.j.elegida === p); d.append(b); } }); filas.push(d); }
  $('#hoja').replaceChildren(...filas, ...(utiles.childNodes.length ? [utiles] : [])); if (foco) [...$('#hoja').querySelectorAll('button')].find((b) => b.textContent === foco)?.focus({ preventScroll: true }); if (nueva) $('#abajo').scrollTop = 0; mirar();
}

// ---------- Manos ----------
const modelos = [new Mano('left'), new Mano('right')], ladoDe = { left: 0, right: 1 }, manos = [0, 1].map(() => ({ toca: false })), rayo = new THREE.Raycaster(), plano = new THREE.Plane(), punto = V(); modelos.forEach((m) => escena.add(m.raiz));
const mandos = [0, 1].map((i) => {
  const m = { ctrl: xr.getController(i), agarre: xr.getControllerGrip(i), dedos: xr.getHand(i), fuente: null, sel: false, pieza: null, en: { punta: V(), rayo: null } }; escena.add(m.ctrl, m.agarre, m.dedos);
  m.raya = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 1, 6).translate(0, 0.5, 0).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x241c3c, transparent: true, opacity: 0.8 })); m.raya.visible = false; m.ctrl.add(m.raya); m.punto = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true })); m.punto.renderOrder = 26; m.punto.visible = false; escena.add(m.punto);
  m.ctrl.addEventListener('connected', (e) => { m.fuente = e.data; m.sel = false; }); m.ctrl.addEventListener('disconnected', () => { perder(m); m.fuente = null; m.sel = false; m.raya.visible = m.punto.visible = false; });
  m.ctrl.addEventListener('selectstart', () => { arrancar(); m.sel = true; if (estado === 'mesa') { const p = mesa.cerca(m.en); if (p) { agarrar(p, m); return; } } if (manos[ladoDe[m.fuente?.handedness]]?.toca) return; const o = buscar(m); if (o?.control) pulsar(o.control, m); else if (o?.pieza) agarrar(o.pieza, m); else if (o?.persona) repetir(false); }); m.ctrl.addEventListener('selectend', () => { m.sel = false; dejar(m); }); m.ctrl.addEventListener('squeezestart', () => { if (estado !== 'mesa' || m.pieza) return; arrancar(); const p = mesa.cerca(m.en) || buscar(m)?.pieza; if (p) agarrar(p, m); }); m.ctrl.addEventListener('squeezeend', () => dejar(m)); return m;
});
const pulso = (m, f, s) => m.fuente?.gamepad?.hapticActuators?.[0]?.pulse?.(f, s)?.catch?.(() => {}), agarrar = (p, m) => { if (mesa.coger(p, m.en)) { m.pieza = p; pulso(m, 0.5, 40); } };
function dejar(m) { const p = m.pieza; m.pieza = null; if (p && p.mano === m.en) { pulso(m, 0.3, 20); mesa.soltar(p, m.en); } }
function perder(m) { const p = m.pieza; m.pieza = null; if (p && p.mano === m.en) { p.mano = null; mesa.casas(); } } // la mano ha dejado de verse
function pulsar(c, m) { if (c.no) return; m.fuente?.gamepad?.hapticActuators?.[0]?.pulse?.(0.4, 30)?.catch?.(() => {}); c.f(); }
const enPixeles = (p, w) => ({ x: (p.x / w.MET + 0.5) * w.AN, y: (0.5 - p.y / (w.MET * w.AL / w.AN)) * w.AL }), dentro = ({ x, y }, w) => x > 0 && x < w.AN && y > 0 && y < w.AL, controlEn = ({ x, y }) => derecho.controles.find((c) => x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h) || null;
const rayoMesa = new THREE.Ray(), inversa = new THREE.Matrix4(), enMesa = () => mesa.apunta(rayoMesa.copy(rayo.ray).applyMatrix4(inversa.copy(mesa.raiz.matrixWorld).invert()));
function buscar(m) { // qué señala el rayo
  m.ctrl.getWorldPosition(v1); v2.set(0, 0, -1).applyQuaternion(m.ctrl.getWorldQuaternion(q1)); rayo.set(v1, v2);
  for (const w of [derecho, izquierdo]) { const p = w.r.malla; if (!p.visible) continue; plano.setFromNormalAndCoplanarPoint(v3.set(0, 0, 1).applyQuaternion(p.getWorldQuaternion(q2)), p.getWorldPosition(punto)); if (v3.dot(rayo.ray.direction) > 0 || !rayo.ray.intersectPlane(plano, punto)) continue; const x = enPixeles(p.worldToLocal(v2.copy(punto)), w); if (dentro(x, w)) { const d = punto.distanceTo(rayo.ray.origin), q = estado === 'mesa' && enMesa(); if (q && q.d < d) break; return { panel: true, control: w === derecho ? controlEn(x) : null, d }; } }
  if (estado === 'mesa') { const q = enMesa(); if (q) { punto.copy(rayo.ray.direction).multiplyScalar(q.d).add(rayo.ray.origin); return q; } }
  if (estado === 'juega' && per) { const h = rayo.intersectObject(bulto, false)[0]; if (h) { punto.copy(h.point); return { persona: true, d: h.distance }; } } return null;
}
function leerManos(dt) {
  modelos.forEach((m) => { m.raiz.visible = false; }); let nuevo = null, mirada = null;
  for (const m of mandos) {
    m.raya.visible = m.punto.visible = false; const i = ladoDe[m.fuente?.handedness]; if (i === undefined) continue; const mo = modelos[i], h = manos[i];
    if (m.fuente.hand) { const J = m.dedos.joints; if (!m.dedos.visible || !J.wrist || !J['index-finger-tip']) { h.toca = false; perder(m); continue; } mo.raiz.visible = true; mo.seguir(J); }
    else { if (!m.agarre.visible) { h.toca = false; perder(m); continue; } mo.raiz.visible = true; m.agarre.getWorldQuaternion(q1); v2.set(0, 0.01, 0.06).applyQuaternion(m.ctrl.getWorldQuaternion(q1)).add(m.agarre.getWorldPosition(v1)); mo.postura(m.pieza ? 'bola' : m.sel ? 'punyo' : 'senyala', v2, q1, dt); }
    if (estado === 'mesa') { // la mano, vista desde la mesa
      mesa.raiz.worldToLocal(m.en.punta.copy(mo.punta)); m.ctrl.getWorldPosition(v1); v2.set(0, 0, -1).applyQuaternion(m.ctrl.getWorldQuaternion(q1)); m.en.rayo = (m.en.r ||= new THREE.Ray()).set(v1, v2).applyMatrix4(inversa.copy(mesa.raiz.matrixWorld).invert()); if (m.pieza && m.pieza.mano !== m.en) m.pieza = null;
      if (m.pieza) { m.raya.visible = true; m.raya.scale.z = 0.5; h.toca = true; continue; } const p = mesa.cerca(m.en); if (p) { mirada = p; h.toca = false; continue; }
    }
    // con la punta del dedo
    let cerca = false; for (const w of [derecho, izquierdo]) { if (!w.r.malla.visible) continue; w.r.malla.worldToLocal(v1.copy(mo.punta)); const x = enPixeles(v1, w), z = Math.abs(v1.z); if (!dentro(x, w) || z > 0.09) continue; cerca = true; const c = w === derecho ? controlEn(x) : null; if (z > 0.035) h.toca = false; if (c) nuevo = c; if (z < 0.022 && !h.toca) { h.toca = true; if (c) { arrancar(); pulsar(c, m); } } break; }
    if (cerca) continue; h.toca = false; const o = buscar(m); m.raya.visible = true; m.raya.scale.z = o ? o.d : 0.6; if (o?.control) nuevo = o.control; if (o?.pieza) mirada = o.pieza; if (o) { m.punto.visible = true; m.punto.position.copy(punto); }
  }
  if (mesa.j) mesa.j.mira = mirada; if (claveDe(nuevo) !== claveDe(encima)) { encima = nuevo; pintarDerecho(); }
}

// ---------- Bucle, gafas y pantalla ----------
function paso(dt) {
  t += dt; if (xr.isPresenting) leerManos(dt); if (pendientes.length) { const ya = pendientes.filter((p) => p.t <= t); if (ya.length) { pendientes = pendientes.filter((p) => p.t > t); ya.forEach((p) => p.f()); } }
  if (per && grupo.visible) mover(dt); mesa.mover(dt); const a = t < alegre; bola.position.y = 0.548 + (a ? Math.abs(Math.sin(t * 9)) * 0.09 : 0); bola.rotation.z = a ? 0 : 0.05 * Math.sin(t * 1.3); bola.rotation.y += ((per ? -0.55 : -0.3) + 0.15 * Math.sin(t * 0.6) - bola.rotation.y) * Math.min(1, dt * 4);
  if (globo.malla.visible) { if (estado === 'mesa' && mesa.j) mesa.boca(globo.malla.position); else if (per) { per.H.cabeza.getWorldPosition(v1); todo.worldToLocal(v1); globo.malla.position.set(v1.x, v1.y + 0.6, v1.z + 0.05); } globo.malla.lookAt(todo.localToWorld(v1.copy(cabeza))); }
}
let ultimo = 0, colocar = 0, lento = 0;
function calibrar(pose) { const { position: p, orientation: o } = pose.transform; q1.copy(o); v1.set(0, 0, -1).applyQuaternion(q1).setY(0).normalize(); todo.rotation.y = Math.atan2(-v1.x, -v1.z); todo.position.set(p.x, 0, p.z); cabeza.set(0, p.y, 0); alcance.position.y = corta(p.y - 0.2, 0.75, 1.65); mesa.raiz.position.y = corta(p.y - 1.6, -0.6, 0.2); todo.updateMatrixWorld(true); colocarPaneles(); if (mesa.j) mesa.casas(); }
function mirarMesa(alta) { // todo lo que se toca cabe en el hueco que dejan el bocadillo y los botones
  mesa.raiz.position.y = 0; mesa.casas(); const v = mesa.vista(), W = innerWidth, A = innerHeight, h = $('#abajo').offsetHeight, parejas = mesa.j.id === 'parejas', y0 = parejas ? 66 : alta ? 150 : 156, y1 = alta ? A - h - 8 : A - 12, x1 = alta ? W : W - $('#abajo').offsetWidth - 28, m = Math.max(60, Math.min(x1 / v.w, (y1 - y0) / v.h));
  camara.position.set(0, v.ojo || 1.62, 1); cabeza.copy(camara.position); alcance.visible = false; camara.lookAt(0, v.y, v.z); camara.fov = 2 * Math.atan(A / 2 / m / camara.position.distanceTo(v1.set(0, v.y, v.z))) * 180 / PI; camara.setViewOffset(W, A, W / 2 - x1 / 2, A / 2 - (y0 + y1) / 2, W, A); camara.updateProjectionMatrix(); camara.updateMatrixWorld();
}
{ // tocar las piezas en la pantalla
  const L = renderer.domElement, raton = new THREE.Vector2(); let abajo = null; const en = (e) => { if (xr.isPresenting || estado !== 'mesa' || !mesa.j) return null; rayo.setFromCamera(raton.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camara); mesa.raiz.updateMatrixWorld(true); return enMesa()?.pieza || null; };
  L.addEventListener('pointerdown', (e) => { abajo = [e.clientX, e.clientY]; }); L.addEventListener('pointerup', (e) => { if (!abajo || Math.hypot(e.clientX - abajo[0], e.clientY - abajo[1]) > 24) return; const p = en(e); if (p) { arrancar(); mesa.tocar(p); } }); L.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const p = en(e); if (mesa.j) mesa.j.mira = p; L.style.cursor = p ? 'pointer' : ''; });
}
function mirar() {
  const alta = camara.aspect < 1, juega = document.body.classList.contains('jugando'); if (xr.isPresenting) return; if (juega && estado === 'mesa' && mesa.j) { mirarMesa(alta); return; } cabeza.set(0, 1.4, 0.3); alcance.visible = false; camara.fov = alta ? 50 : 42; const h = $('#abajo').offsetHeight;
  camara.position.set(0, 1.35, 1.1); camara.lookAt(0, 1.1, SITIO.z); const W = innerWidth, A = innerHeight, d = 1.1 - SITIO.z;
  // en el móvil, el paciente cabe entre el bocadillo y los botones: de la coronilla (1,5 m) a la cadera
  if (juega && alta) { const y0 = 158, m = corta((A - h - y0) / 0.86, 210, 520); camara.fov = 2 * Math.atan(A / 2 / m / d) * 180 / PI; camara.setViewOffset(W, A, 0, A / 2 - 0.4 * m - y0, W, A); }
  else if (juega) { camara.fov = 47; camara.setViewOffset(W, A, W * 0.24, -A * 0.05, W, A); } else if (alta) camara.setViewOffset(W, A, 0, A * 0.16, W, A); else camara.setViewOffset(W, A, -W * 0.18, 0, W, A);
  camara.updateProjectionMatrix(); camara.updateMatrixWorld();
}
ponerVuelta(escena, renderer);
renderer.setAnimationLoop((now, cuadro) => {
  const dt = corta((now - ultimo) / 1000 || 0.016, 0.001, 0.05); ultimo = now;
  if (xr.isPresenting && cuadro) { const pose = cuadro.getViewerPose(xr.getReferenceSpace()); if (!pose) return; if (colocar && !--colocar) calibrar(pose); todo.worldToLocal(cabeza.copy(pose.transform.position)); lento += ((dt > 0.0175 && dt < 0.05 ? 1 : 0) - lento) * Math.min(1, dt / 2.5); if (lento > 0.5) xr.setFoveation(1); } else if (document.hidden) return;
  if (!window.prueba?.parado) paso(dt); renderer.render(escena, camara);
});
function medir() { if (xr.isPresenting) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(innerWidth, innerHeight); camara.aspect = innerWidth / innerHeight; mirar(); } addEventListener('resize', medir); medir();
const portada = () => { aMenu(); document.body.classList.remove('jugando'); hojaAntes = ''; };
$('#aqui').addEventListener('click', () => { arrancar(); document.body.classList.add('jugando'); refrescar(); mirar(); }); $('#salir').addEventListener('click', () => { portada(); mirar(); });
const entrar = $('#gafas'), sin = (x) => { $('#sin').hidden = false; if (x) $('#sin').textContent = x; }; if (navigator.xr?.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then((si) => { if (si) entrar.hidden = false; else sin(); }).catch(() => sin()); else sin();
entrar.addEventListener('click', async () => {
  arrancar(); entrar.disabled = true; try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] }); await Promise.allSettled(['700', '800'].map((w) => document.fonts.load(w + ' 40px "Bricolage Grotesque"')));
    s.addEventListener('end', () => { colocar = 0; mandos.forEach((m) => { perder(m); m.fuente = null; m.raya.visible = m.punto.visible = false; }); modelos.forEach((m) => { m.raiz.visible = false; }); todo.position.set(0, 0, 0); todo.rotation.y = 0; todo.updateMatrixWorld(true); globo.malla.visible = false; portada(); entrar.disabled = false; setTimeout(medir, 100); }); s.addEventListener('visibilitychange', () => pausar(s.visibilityState !== 'visible'));
    portada(); camara.clearViewOffset(); camara.updateProjectionMatrix(); colocar = 12; await xr.setSession(s); alcance.visible = true; refrescar(); xr.getReferenceSpace().addEventListener('reset', () => { colocar = 5; });
  } catch (e) { console.warn(e); entrar.disabled = false; mirar(); sin('No he podido entrar en las gafas. Prueba otra vez.'); }
});
document.addEventListener('visibilitychange', () => { if (!xr.isPresenting) pausar(document.hidden); });
const listo = sentar(CASOS[0]).catch((e) => { console.warn(e); sin('No se ha podido cargar al paciente. Mira la conexión y recarga la página.'); });
document.fonts.load('800 40px "Bricolage Grotesque"').then(refrescar, () => {});
if (new URLSearchParams(location.search).has('prueba')) window.prueba = { parado: false, listo, THREE, renderer, escena, camara, todo, alcance, derecho, izquierdo, globo, mesa, aMesa, aMenu, aElegir, manos, mandos, modelos, xr, paso, abrir, elegir, repetir, clips, bola, estrellas, get estado() { return estado; }, get j() { return j; }, get ocupado() { return ocupado; }, get dicho() { return dicho; }, get per() { return per; }, get suena() { return !!suena; } };
