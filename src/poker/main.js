// Póker con la pandilla: el menú, las manos, los botones y el bucle. La partida va en partida.js.
import '@fontsource/bricolage-grotesque/700.css'; import '@fontsource/bricolage-grotesque/800.css'; import '@fontsource/instrument-sans/400.css'; import '@fontsource/instrument-sans/600.css'; import '../persecucion/estilo.css'; import '../fitness/estilo.css'; import './estilo.css';
import * as M from './mesa.js';
import * as C from './cartas.js';
import * as P from './partida.js';
import { todos, rivales } from './jugadores.js';
import { Mano } from '../manos.js';
import { arrancar, pausar as pausarSonido, paso as pasoMusica, son } from './sonido.js';
const { THREE, V, Y, suave, corta, todo, xr, renderer, escena, camara, rotulo, LETRA } = M, { j } = P, $ = (s) => document.querySelector(s);
$('#escena').append(renderer.domElement);
const guardado = (() => { try { return JSON.parse(localStorage.getItem('poker')) || {}; } catch { return {}; } })(), guardar = () => { try { localStorage.setItem('poker', JSON.stringify(guardado)); } catch { /* sin guardar */ } };
const opciones = { nivel: 'facil', dura: 'corta', ayuda: 'si', ...guardado.opciones };
let estado = 'menu', t = 0, pasoM = 0, relojM = 0, simula = null, jugando2D = false; // estado: 'menu', 'juega', 'pausa', 'fin'
const cabeza = V(0, 1.25, 0.85), v1 = V(), v2 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();

// ---------- Botones y carteles dentro de las gafas ----------
const pads = [];
function pad(w, h, va, texto, alPulsar, elegido = () => false, tam = 0.52) {
  const g = new THREE.Group(), r = rotulo(Math.round(w * 1500), Math.round(h * 1500), w); g.add(r.malla); r.malla.renderOrder = 31; r.malla.material.depthTest = false; todo.add(g); g.visible = false; const p = { g, r, w, h, va, texto, alPulsar, elegido, sobre: false, dentro: true, tono: 0 };
  p.pinta = () => { const x = texto(), s = elegido(), ap = p.apagado; r.escribir([x, s, p.sobre, p.fuerte, ap].join(), (c, a, b) => { c.fillStyle = ap ? 'rgba(40,28,54,.8)' : p.fuerte ? (p.sobre ? '#ffdb7a' : '#ffc93d') : s ? '#ffc93d' : p.sobre ? '#6b4a86' : '#432c5c'; c.beginPath(); c.roundRect(4, 4, a - 8, b - 8, b / 2); c.fill(); c.fillStyle = ap ? '#b9a6cc' : p.fuerte || s ? '#1a1226' : '#fff'; let q = b * tam; do { c.font = `800 ${q}px ${LETRA}`; q -= 2; } while (c.measureText(x).width > a - b * 0.7 && q > 12); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(x, a / 2, b / 2 + 3); }); }; pads.push(p); return p;
}
const MENU = [['nivel', [['facil', 'Rivales fáciles'], ['normal', 'Normales'], ['dificil', 'Difíciles']]], ['dura', [['corta', 'Partida corta'], ['larga', 'Partida larga']]], ['ayuda', [['si', 'Con ayuda'], ['no', 'Sin ayuda']]]];
const enMenu = () => estado === 'menu' || estado === 'fin'; MENU.forEach(([k, l], f) => l.forEach(([v, x], i) => { const w = l.length === 3 ? 0.26 : 0.33, p = pad(w, 0.075, enMenu, () => x, () => { opciones[k] = v; pintarOpciones(); }, () => opciones[k] === v); p.sitio = V((i - (l.length - 1) / 2) * (w + 0.02), 1.13 - f * 0.09, 0.2); }));
{ const p = pad(0.42, 0.09, () => estado !== 'juega', () => ({ menu: 'Empezar', pausa: 'Seguir', fin: 'Otra partida' })[estado] || '', () => (estado === 'pausa' ? pausa(false) : empezar())); p.fuerte = true; p.sitio = V(0, 0.85, 0.24); const s = pad(0.36, 0.075, () => estado === 'pausa', () => 'Dejar la partida', () => alMenu()); s.sitio = V(0, 0.97, 0.22); }
// Los de tu turno: hasta cuatro, sobre la mesa
const acciones = [0, 1, 2, 3].map((k) => { const p = pad(0.215, 0.066, () => estado === 'juega' && !!p.b, () => p.b?.texto || '', () => { if (p.b && !p.b.no) P.pulsar(p.b.id); }); p.k = k; return p; });
function pintarAcciones() {
  const l = P.botones(); acciones.forEach((p, k) => { p.b = l[k] || null; p.fuerte = !!p.b?.si; p.apagado = !!p.b?.no; p.sitio = V((k - (l.length - 1) / 2) * 0.225, Y + 0.075, 0.225); });
  const caja = $('#acciones'), clave = l.map((b) => b.id + b.texto).join('|'); if (caja.dataset.clave !== clave) { caja.dataset.clave = clave; caja.replaceChildren(...l.map((b) => { const x = document.createElement('button'); x.textContent = b.texto; x.disabled = !!b.no; if (b.si) x.className = 'si'; x.addEventListener('click', () => { son.toque(); P.pulsar(b.id); }); return x; })); }
}
const titulo = rotulo(1200, 560, 0.98); titulo.malla.material.depthTest = false; titulo.malla.renderOrder = 30; todo.add(titulo.malla); titulo.malla.position.set(0, 1.44, 0.0); titulo.malla.visible = false;
const info = rotulo(1300, 210, 0.78); info.malla.material.depthTest = false; info.malla.renderOrder = 23; todo.add(info.malla); info.malla.visible = false; // qué pasa, el cuenco y tu jugada
let boteAntes = '';
function pintarInfo() {
  info.malla.visible = estado === 'juega' && j.estado === 'juega' && !yoPlano(); const a = j.aviso, m = j.jugada && j.dentro ? j.jugada + (j.consejo ? ` · ${j.consejo.toLowerCase()}` : '') : !j.dentro && j.estado === 'juega' ? 'Te has retirado de esta mano' : '', b = `Cuenco: ${j.bote}  ·  Tú: ${j.js[0]?.bolas ?? 0}`;
  info.escribir([a, m, b].join('|'), (g, w, h) => { g.textAlign = 'center'; g.textBaseline = 'middle'; const fila = (x, y, tam, fondo, tinta) => { if (!x) return; g.font = `700 ${tam}px ${LETRA}`; while (g.measureText(x).width > w - 70 && tam > 24) g.font = `700 ${tam -= 2}px ${LETRA}`; const an = g.measureText(x).width + 60; g.fillStyle = fondo; g.beginPath(); g.roundRect((w - an) / 2, y - 46, an, 92, 46); g.fill(); g.fillStyle = tinta; g.fillText(x, w / 2, y + 2); }; fila(a || b, 52, 54, a ? '#ffc93d' : 'rgba(26,18,38,.84)', a ? '#1a1226' : '#fff'); fila(m, 156, 48, 'rgba(26,18,38,.84)', '#fff'); });
  const cs = estado === 'juega' ? [...j.mesa, ...(j.mias.length ? [-1] : []), ...j.mias] : [], ck = cs.join() + j.dentro, fila = $('#cartas'); if (fila.dataset.clave !== ck) { fila.dataset.clave = ck; fila.replaceChildren(...cs.map((c) => (c < 0 ? document.createElement('i') : M.cartaPlana(c)))); fila.classList.toggle('fuera', !j.dentro); }
  $('#aviso').textContent = a; $('#aviso').hidden = !a; $('#jugada').textContent = m; $('#jugada').hidden = !m; if (b !== boteAntes) { boteAntes = b; $('#bote').textContent = b; }
}
const yoPlano = () => !xr.isPresenting;
P.alCambiar(() => { pintarAcciones(); pintarInfo(); if (j.estado === 'fin' && estado === 'juega') acabar(); });
const pintarOpciones = () => { document.querySelectorAll('[data-op]').forEach((b) => { const [k, v] = b.dataset.op.split(':'); b.setAttribute('aria-pressed', String(opciones[k] === v)); }); };
const AYUDA = ['Tienes dos cartas y hay cinco en la mesa para todos.', 'Gana la mejor jugada de cinco cartas.', 'Coge bolas de tu bandeja y suéltalas en el círculo.', 'La chuleta está en la pared, detrás de Sombra.'];
let finales = [];
function mostrarMenu() {
  const x = estado === 'pausa' ? ['Pausa', ['La mesa te espera.', 'Si te mareas, quítate las gafas un rato.']] : estado === 'fin' ? [j.resultado === 'gana' ? '¡Has ganado la partida!' : 'Te has quedado sin bolas', finales] : ['Póker con la pandilla', AYUDA];
  titulo.escribir(estado + x.flat().join(), (g, w, h) => { g.fillStyle = 'rgba(26,18,38,.93)'; g.beginPath(); g.roundRect(0, 0, w, h, 56); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffc93d'; g.font = `800 92px ${LETRA}`; g.fillText(x[0], w / 2, 108); g.fillStyle = '#fff'; g.font = `700 42px ${LETRA}`; x[1].forEach((l, i) => g.fillText(l, w / 2, 224 + i * 74)); }); espera = t + 0.4;
}
let espera = 0;

// ---------- Partida ----------
function empezar() { arrancar(); guardado.opciones = { ...opciones }; guardar(); estado = 'juega'; $('#final').hidden = true; P.empezar(opciones); pintarAcciones(); pintarInfo(); }
function acabar() {
  estado = 'fin'; const gana = j.resultado === 'gana'; guardado.jugadas = (guardado.jugadas || 0) + 1; if (gana) guardado.ganadas = (guardado.ganadas || 0) + 1; if (j.mayor > (guardado.mayor || 0)) guardado.mayor = j.mayor; guardar();
  finales = [gana ? 'Todas las bolas de la mesa son tuyas.' : `Has quedado en el puesto ${j.puesto} de 5.`, `Has ganado ${j.ganadas} ${j.ganadas === 1 ? 'mano' : 'manos'} de ${j.vez}.`]; if (j.mejor) finales.push(`Tu mejor jugada: ${C.jugada(j.mejor).toLowerCase()}.`); if (gana) { son.gana(); rivales.forEach((p) => p.haz('celebra', 4)); }
  mostrarMenu(); ventana(gana ? '¡Has ganado la partida!' : 'Te has quedado sin bolas', finales, 'Otra partida');
}
function pausa(si) { if (si && estado === 'juega') { estado = 'pausa'; soltarTodo(); mostrarMenu(); ventana('Pausa', ['La mesa te espera.'], 'Seguir'); } else if (!si && estado === 'pausa') { estado = 'juega'; $('#final').hidden = true; } pintarInfo(); }
function alMenu() { soltarTodo(); P.limpiar(); estado = 'menu'; $('#final').hidden = true; decorar(); pintarAcciones(); pintarInfo(); mostrarMenu(); }
function ventana(a, l, b) { $('#final').hidden = xr.isPresenting; $('#final h2').textContent = a; $('#final p').innerHTML = l.join('<br>'); $('#final button').textContent = b; }
function decorar() { for (let i = 0; i < 5; i++) { M.verBandeja(i, true); M.ordenar(i, 40); } } // la mesa puesta, mientras miras el menú
M.oir((b) => { son.bola(b.sitio === 'cuenco' ? 1 : 0.5); });

// ---------- Manos ----------
const modelos = [new Mano('left'), new Mano('right')]; modelos.forEach((m) => escena.add(m.raiz)); const ladoDe = { left: 0, right: 1 };
const manos = [0, 1].map((i) => ({ i, viva: false, pinza: V(), antes: V(), vel: V(), lleva: null, cerca: null, cierra: false, fuente: null }));
const mandos = [0, 1].map((i) => { const m = { ctrl: xr.getController(i), agarre: xr.getControllerGrip(i), dedos: xr.getHand(i), fuente: null, sel: false, sq: false }; escena.add(m.ctrl, m.agarre, m.dedos);
  m.raya = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 1, 6).translate(0, 0.5, 0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffc93d, transparent: true, opacity: 0.7 })); m.raya.visible = false; m.ctrl.add(m.raya);
  m.ctrl.addEventListener('connected', (e) => { m.fuente = e.data; m.sel = m.sq = false; }); m.ctrl.addEventListener('disconnected', () => { const h = manos[ladoDe[m.fuente?.handedness]]; if (h) soltar(h, true); m.fuente = null; m.sel = m.sq = false; m.raya.visible = false; });
  m.ctrl.addEventListener('selectstart', () => { arrancar(); m.sel = true; const h = manos[ladoDe[m.fuente?.handedness]]; if (h && coger(h)) return; const p = apuntado(m); if (p) elegir(p); else if (h) atraer(m, h); }); m.ctrl.addEventListener('selectend', () => { m.sel = false; });
  m.ctrl.addEventListener('squeezestart', () => { m.sq = true; const h = manos[ladoDe[m.fuente?.handedness]]; if (h) coger(h); }); m.ctrl.addEventListener('squeezeend', () => { m.sq = false; }); return m; });
const vibra = (h, f, ms) => h?.fuente?.gamepad?.hapticActuators?.[0]?.pulse?.(f, ms)?.catch?.(() => {});
const elegir = (p) => { if (t < espera || !p.g.visible) return; son.toque(); p.alPulsar(); };
const rayo = new THREE.Raycaster(); let distancia = 1;
const lanzarRayo = (m) => { m.ctrl.getWorldPosition(v1); v2.set(0, 0, -1).applyQuaternion(m.ctrl.getWorldQuaternion(q1)); rayo.set(v1, v2); };
function apuntado(m) { lanzarRayo(m); const l = rayo.intersectObjects(pads.filter((p) => p.g.visible && !p.apagado).map((p) => p.r.malla)); if (!l.length) return null; distancia = l[0].distance; return pads.find((p) => p.r.malla === l[0].object); }
// La bola tuya más cercana a la línea que sale del mando o del dedo
function enLinea(r, ancho = 0.03) { let mejor = null, d0 = ancho; const o = todo.worldToLocal(v1.copy(r.ray.origin)), d = v2.copy(r.ray.direction).applyQuaternion(q2.copy(todo.quaternion).invert()); for (const b of tuyas()) { const x = V().copy(b.p).sub(o), s = x.dot(d); if (s < 0) continue; const e = x.addScaledVector(d, -s).length() + s * 0.002; if (e < d0) { d0 = e; mejor = b; } } return mejor; }
const tuyas = () => (P.puedeCoger() && estado === 'juega' ? M.bolas.filter((b) => !b.va && !b.hasta && (b.sitio === 'apuesta' || (b.sitio === 'bandeja' && b.de === 0))) : []);
function coger(h) {
  if (h.lleva || estado !== 'juega') return !!h.lleva; let mejor = null, d0 = 0.055; for (const b of tuyas()) { const d = b.p.distanceTo(h.pinza); if (d < d0) { d0 = d; mejor = b; } }
  if (mejor) { agarrar(h, mejor); return true; } const c = P.tusCartas(); if (c.length === 2 && j.dentro && !c[0].p1 && !c[1].p1 && manos.every((x) => x.lleva !== 'cartas') && v1.copy(c[0].m.position).lerp(c[1].m.position, 0.5).distanceTo(h.pinza) < 0.1) { h.lleva = 'cartas'; son.carta(); vibra(h, 0.3, 30); return true; } return false;
}
function agarrar(h, b) { h.lleva = b; b.hasta = null; b.sitio = 'mano'; b.de = 0; son.coge(); vibra(h, 0.4, 30); P.j.turno && pintarAcciones(); }
function atraer(m, h) { lanzarRayo(m); const b = enLinea(rayo); if (b) agarrar(h, b); } // apuntar y apretar trae la bola a la mano
function soltar(h, fuera = false) {
  const b = h.lleva; if (!b) return; h.lleva = null; if (b === 'cartas') { P.tusCartas().forEach((o, k) => M.llevar(o, M.sitioCarta(0, k), M.giroCarta(true, k ? -0.05 : 0.05, 1.12), { dur: 0.3, arco: 0.02 })); return; }
  if (!P.puedeCoger()) { b.sitio = 'bandeja'; b.de = 0; M.ordenar(0, j.js[0]?.bolas || 0); return; }
  // Vale soltarla en el círculo, dentro de la mesa o lanzarla hacia el cuenco
  const p = b.p, x = p.x + h.vel.x * 0.3, z = p.z + h.vel.z * 0.3, dist = Math.hypot(p.x - M.APUESTA.x, p.z - M.APUESTA.z); const si = !fuera && (dist < 0.17 || (z < 0.33 && (x / M.RX) ** 2 + (z / M.RZ) ** 2 < 1.1)); if (si) M.aApuesta(b); else M.aBandeja(b); vibra(h, 0.25, 25); pintarAcciones();
}
function soltarTodo() { manos.forEach((h) => soltar(h, true)); }
let botonA = false, arriba = 0;
function leerManos(dt) {
  let a = false, reales = 0; const inv = q2.copy(todo.quaternion).invert().clone(); manos.forEach((h) => { h.viva = false; }); modelos.forEach((m) => { m.raiz.visible = false; });
  for (const c of mandos) {
    const i = ladoDe[c.fuente?.handedness]; if (i === undefined) continue; const h = manos[i], mo = modelos[i]; h.fuente = c.fuente; let cierra;
    if (c.fuente.hand) { const J = c.dedos.joints, w = J.wrist, u = J['index-finger-tip'], g = J['thumb-tip']; if (!c.dedos.visible || !w || !u || !g) continue; reales++; mo.raiz.visible = true; mo.seguir(J); cierra = c.sel || u.position.distanceTo(g.position) < (h.lleva ? 0.045 : 0.018); todo.worldToLocal(v1.copy(u.position).lerp(g.position, 0.5)); h.alta = todo.worldToLocal(v2.copy(w.position)).y; }
    else { if (!c.agarre.visible) continue; mo.raiz.visible = true; const b = c.fuente.gamepad?.buttons || []; cierra = c.sel || c.sq || (b[0]?.value || 0) > 0.5 || (b[1]?.value || 0) > 0.5; if (b.slice(4, 6).some((q) => q?.pressed)) a = true; c.agarre.getWorldQuaternion(q1); v2.set(0, 0.01, 0.06).applyQuaternion(c.ctrl.getWorldQuaternion(q1)).add(c.agarre.getWorldPosition(v1)); mo.postura(h.lleva || cierra ? 'bola' : estado !== 'juega' || pads.some((p) => p.sobre) ? 'senyala' : 'relajada', v2, q1, dt); pinza(mo, v1); todo.worldToLocal(v1); }
    if (h.nueva) h.antes.copy(v1); h.nueva = false; h.viva = true; h.pinza.copy(v1); v2.copy(v1).sub(h.antes).divideScalar(dt); h.antes.copy(v1); h.vel.lerp(v2, 0.45); if (c.fuente.hand && cierra && !h.cierra) coger(h); if (!cierra && h.lleva) soltar(h); h.cierra = cierra;
    if (h.lleva === 'cartas') P.tusCartas().forEach((o, k) => { q1.copy(inv).multiply(c.ctrl.getWorldQuaternion(new THREE.Quaternion())); o.p1 = null; v2.set((k - 0.5) * 0.06, 0.06, 0).applyQuaternion(q1.setFromUnitVectors(V(0, 0, 1), V().copy(cabeza).sub(h.pinza).normalize())); o.m.position.copy(h.pinza).add(v2); o.m.position.addScaledVector(V().copy(cabeza).sub(h.pinza).normalize(), k * 0.002); o.m.quaternion.copy(q1).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), k ? -0.12 : 0.12)); });
    else if (h.lleva) h.lleva.p.copy(h.pinza).y -= 0.004;
  }
  manos.forEach((h) => { if (!h.viva) { h.nueva = true; h.cierra = false; if (h.lleva) soltar(h, true); } });
  if (a && !botonA) pausa(estado === 'juega'); botonA = a; arriba = reales === 2 && estado === 'juega' && manos.every((h) => h.alta > cabeza.y + 0.12 && h.vel.length() < 0.5) ? arriba + dt : 0; if (arriba > 1.1) { arriba = 0; pausa(true); }
}
function pinza(mo, r) { const h = mo.huesos; if (!h) return r; return r.copy(h['index-finger-tip'].position).add(h['middle-finger-tip'].position).multiplyScalar(0.5).add(h['thumb-tip'].position).multiplyScalar(0.5); }
function tocarPads() {
  const enVR = xr.isPresenting; for (const p of pads) { const si = enVR && p.va(); if (si && !p.g.visible) { p.dentro = true; } p.g.visible = si; if (si) { p.g.position.set(0, p.sitio.y, p.sitio.z); p.g.lookAt(todo.localToWorld(v1.copy(cabeza))); p.g.position.x = p.sitio.x; p.pinta(); } } titulo.malla.visible = enVR && estado !== 'juega'; if (titulo.malla.visible) titulo.malla.lookAt(todo.localToWorld(v1.copy(cabeza)));
  const encima = new Set(); M.bolas.forEach((b) => { b.cerca = false; }); if (!enVR) return;
  for (const m of mandos) { m.raya.visible = false; const h = manos[ladoDe[m.fuente?.handedness]]; if (!m.fuente || !h?.viva || h.lleva) continue; let cerca = null, d0 = 0.055; for (const b of tuyas()) { const d = b.p.distanceTo(h.pinza); if (d < d0) { d0 = d; cerca = b; } } if (cerca) { cerca.cerca = true; continue; } const p = apuntado(m); if (p) { encima.add(p); m.raya.visible = true; m.raya.scale.z = distancia; } else { lanzarRayo(m); const b = enLinea(rayo); if (b) { b.cerca = true; m.raya.visible = true; m.raya.scale.z = todo.localToWorld(v1.copy(b.p)).distanceTo(m.ctrl.getWorldPosition(v2)); } else if (estado !== 'juega') { m.raya.visible = true; m.raya.scale.z = 0.8; } } }
  for (const p of pads) { if (!p.g.visible) continue; let dentro = false; for (const h of manos) { if (!h.viva || h.lleva) continue; p.g.worldToLocal(v1.copy(modelos[h.i].punta)); if (Math.abs(v1.x) < p.w / 2 && Math.abs(v1.y) < p.h / 2 && Math.abs(v1.z) < 0.022) { dentro = true; if (!p.dentro) vibra(h, 0.4, 40); } } const antes = p.dentro; p.dentro = dentro; p.sobre = encima.has(p) || dentro; if (dentro && !antes && !p.apagado) elegir(p); }
}

// ---------- Sin gafas: se tocan las bolas y los botones ----------
renderer.domElement.addEventListener('pointerdown', (e) => { if (!jugando2D || estado !== 'juega') return; rayo.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camara); const b = enLinea(rayo, 0.04); if (!b) return; son.coge(); if (b.sitio === 'apuesta') M.aBandeja(b); else M.aApuesta(b); pintarAcciones(); });
addEventListener('keydown', (e) => { if (jugando2D && e.key === 'Escape') pausa(estado === 'juega'); });

// ---------- Un paso ----------
function paso(dt) {
  t += dt; if (simula) simula(dt); else if (xr.isPresenting) leerManos(dt); const quieta = estado === 'pausa';
  if (!quieta) { const d = dt * P.ritmo(); if (estado === 'juega') P.paso(d); M.pasoBolas(d, t); M.pasoCartas(d); for (const p of todos) p.paso(t, dt, cabeza, xr.isPresenting ? null : camara.quaternion); relojM += dt; const s = 60 / 92 / 2; while (pasoM * s < relojM + 0.12) { if (pasoM * s > relojM - 0.2) pasoMusica(pasoM, pasoM * s - relojM, s); pasoM++; } }
  if (info.malla.visible) { info.malla.position.set(0, 0.965, -0.6); info.malla.lookAt(todo.localToWorld(v1.copy(cabeza))); } tocarPads();
}

// ---------- Bucle, gafas y pantalla ----------
let ultimo = 0, colocar = 0, lento = 0;
// La mesa se pone delante de ti y a la altura de tus ojos, de pie o en una silla
function calibrar(pose) { const { position: p, orientation: o } = pose.transform; q1.copy(o); v1.set(0, 0, -1).applyQuaternion(q1).setY(0).normalize(); const a = Math.atan2(-v1.x, -v1.z); todo.rotation.y = a; todo.position.set(p.x, corta(p.y - 1.27, -0.45, 0.6), p.z).add(v2.set(0, 0, -0.86).applyAxisAngle(V(0, 1, 0), a)); todo.updateMatrixWorld(true); manos.forEach((h) => { h.nueva = true; }); }
renderer.setAnimationLoop((now, cuadro) => {
  const dt = corta((now - ultimo) / 1000 || 0.016, 0.001, 0.05); ultimo = now;
  if (xr.isPresenting && cuadro) { const pose = cuadro.getViewerPose(xr.getReferenceSpace()); if (!pose) return; if (colocar && !--colocar) calibrar(pose); todo.worldToLocal(cabeza.copy(pose.transform.position)); lento += ((dt > 0.0175 && dt < 0.05 ? 1 : 0) - lento) * Math.min(1, dt / 2.5); if (lento > 0.5) xr.setFoveation(1); }
  else { if (document.hidden) return; mirar(); }
  if (!window.prueba?.parado) paso(dt); renderer.render(escena, camara);
});
function mirar() { const alta = camara.aspect < 1; if (alta) { camara.position.set(0, 1.95, 2.1); camara.lookAt(0, jugando2D ? 0.62 : 0.2, -0.2); } else { camara.position.set(0, 1.46, 1.2); camara.lookAt(0, jugando2D ? 0.8 : 0.66, -0.25); } camara.updateMatrixWorld(); cabeza.copy(camara.position); }
function medir() { if (xr.isPresenting) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(innerWidth, innerHeight); camara.aspect = innerWidth / innerHeight; camara.fov = camara.aspect >= 1 ? corta(112 / camara.aspect, 60, 78) : 86; camara.updateProjectionMatrix(); mirar(); } addEventListener('resize', medir); medir(); pintarOpciones(); decorar();
if (guardado.jugadas) $('#record').textContent = `Partidas ganadas: ${guardado.ganadas || 0} de ${guardado.jugadas}. Tu mayor cuenco: ${P.bolasTxt(guardado.mayor || 0)}.`;
document.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', () => { const [k, v] = b.dataset.op.split(':'); opciones[k] = v; pintarOpciones(); }));
$('#aqui').addEventListener('click', () => { document.body.classList.add('jugando'); jugando2D = true; empezar(); }); $('#final button').addEventListener('click', () => (estado === 'pausa' ? pausa(false) : empezar())); $('#pausa').addEventListener('click', () => pausa(estado === 'juega'));
const salir = () => { document.body.classList.remove('jugando'); jugando2D = false; alMenu(); modelos.forEach((m) => { m.raiz.visible = false; }); }; $('#salir').addEventListener('click', salir);
const boton = $('#gafas'), sin = (x) => { $('#sin').hidden = false; if (x) $('#sin').textContent = x; }; if (navigator.xr?.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then((si) => { if (si) boton.hidden = false; else sin(); }).catch(() => sin()); else sin();
boton.addEventListener('click', async () => {
  arrancar(); boton.disabled = true; try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] }); await Promise.allSettled(['700', '800'].map((w) => document.fonts.load(w + ' 40px "Bricolage Grotesque"')));
    s.addEventListener('end', () => { colocar = 0; todo.position.set(0, 0, 0); todo.rotation.y = 0; todo.updateMatrixWorld(true); salir(); mandos.forEach((m) => { m.fuente = null; m.raya.visible = false; }); boton.disabled = false; setTimeout(medir, 100); }); s.addEventListener('visibilitychange', () => { if (s.visibilityState !== 'visible') { pausa(true); pausarSonido(true); } else pausarSonido(false); });
    salir(); colocar = 12; await xr.setSession(s); mostrarMenu(); xr.getReferenceSpace().addEventListener('reset', () => { colocar = 5; });
  } catch (e) { console.warn(e); boton.disabled = false; sin('No he podido entrar en las gafas. Prueba otra vez.'); }
});
document.addEventListener('visibilitychange', () => { if (xr.isPresenting) return; if (document.hidden) pausa(true); pausarSonido(document.hidden); });
if (new URLSearchParams(location.search).has('prueba')) window.prueba = { parado: false, set simula(f) { simula = f; }, M, C, P, THREE, renderer, escena, camara, todo, cabeza, manos, mandos, modelos, opciones, paso, empezar, pausa, pads, acciones, todos, coger, soltar, get estado() { return estado; } };
