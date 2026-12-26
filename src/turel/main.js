// Universo Turel: la Gran Bola y el Capitán Sombra roban los colores de los planetas. Aquí van el menú, las manos y el paso de las misiones.
import '@fontsource/bricolage-grotesque/700.css'; import '@fontsource/bricolage-grotesque/800.css'; import '@fontsource/instrument-sans/400.css'; import '@fontsource/instrument-sans/600.css'; import '../persecucion/estilo.css'; import '../fitness/estilo.css'; import './estilo.css';
import * as B from './base.js';
import { ponerVuelta } from '../vuelta.js';
import { Mano } from '../manos.js';
import { arrancar, pausar as pausarSonido, paso as pasoMusica, son } from './sonido.js';
import * as duelo from './duelo.js';
import * as naves from './naves.js';
const { THREE, V, suave, corta, todo, yo, xr, renderer, escena, camara, reloj, LETRA } = B, $ = (s) => document.querySelector(s);
$('#escena').append(renderer.domElement);
const MISIONES = { naves, duelo }, v1 = V(), v2 = V(), v3 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), M4 = new THREE.Matrix4();
const guardado = (() => { try { return JSON.parse(localStorage.getItem('turel')) || {}; } catch { return {}; } })(), guardar = () => { try { localStorage.setItem('turel', JSON.stringify(guardado)); } catch { /* sin guardar */ } };
const opciones = { mision: 'naves', nivel: 'suave', mano: 'derecha', ...guardado.opciones }; 
let estado = 'menu', mision = null, simula = null, pasoM = 0, relojM = 0, lineas = []; // estado: 'menu', 'juega', 'pausa', 'fin'

// ---------- El menú, delante de ti ----------
const titulo = B.rotulo(1200, 600, 1.7); todo.add(titulo.malla); titulo.malla.renderOrder = 30; const pads = [], centro = V();
function pad(f, x, w, grupo, valor, texto) {
  const g = new THREE.Group(), r = B.rotulo(Math.round(w * 1400), 154, w); g.add(r.malla); r.malla.renderOrder = 31; todo.add(g); const p = { g, r, f, x, w, h: 0.11, grupo, valor, texto, dentro: false, sobre: false, va: () => grupo === 'empezar' || (grupo === 'salir' ? estado === 'pausa' : estado !== 'pausa' && (grupo !== 'mano' || opciones.mision === 'duelo')) };
  p.pinta = () => { const fijo = grupo === 'empezar', si = opciones[grupo] === valor, tx = !fijo ? texto : { menu: 'Empezar', pausa: 'Seguir', fin: alDuelo() ? 'Entrar al duelo' : 'Otra vez' }[estado] || 'Empezar'; r.escribir([si, p.sobre, tx].join(), (c, a, b) => { c.fillStyle = fijo ? (p.sobre ? '#ff8b7c' : '#ff6f5e') : si ? '#ffc93d' : p.sobre ? '#53639c' : '#2c3866'; c.beginPath(); c.roundRect(4, 4, a - 8, b - 8, 70); c.fill(); c.fillStyle = si || fijo ? '#141a36' : '#fff'; c.font = `800 ${fijo ? 76 : 58}px ${LETRA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tx, a / 2, b / 2 + 4); }); }; pads.push(p);
}
[['naves', '1. La batalla'], ['duelo', '2. El duelo']].forEach(([v, t], i) => pad(0, (i - 0.5) * 0.45, 0.43, 'mision', v, t)); [['suave', 'Suave'], ['media', 'Media'], ['fuerte', 'Fuerte']].forEach(([v, t], i) => pad(1, (i - 1) * 0.3, 0.28, 'nivel', v, t)); [['izquierda', 'Pincel: izquierda'], ['derecha', 'Pincel: derecha']].forEach(([v, t], i) => pad(2, (i - 0.5) * 0.45, 0.43, 'mano', v, t)); pad(3.15, 0, 0.6, 'empezar', 1, ''); pad(2, 0, 0.5, 'salir', 1, 'Volver al menú');
const pintarMenu = () => { pads.forEach((p) => p.pinta()); document.querySelectorAll('[data-op]').forEach((b) => { const [k, v] = b.dataset.op.split(':'); b.setAttribute('aria-pressed', String(opciones[k] === v)); }); };
const verMenu = (si) => { si = si && xr.isPresenting; titulo.malla.visible = si; pads.forEach((p) => { p.g.visible = si && p.va(); }); };
let espera = 0;
const alDuelo = () => estado === 'fin' && lineas.gana && mision === naves;
const AYUDA = { naves: ['La Gran Bola se ha llevado los colores del planeta.', 'Pon las manos en las dos palancas de la nave.', 'Inclínalas para moverte: de lado, arriba y abajo.', 'Mira a una nave y aprieta los gatillos.', 'Esquiva las piedras y pasa por los aros.'], duelo: ['Ya estás dentro de la Gran Bola.', 'Para los disparos con el pincel de luz.', 'Muévelo con ganas y se los devuelves.', 'Con la otra mano, apunta a una bola y aprieta:', 'la levantas. Suelta y sale volando.'] };
function mostrarMenu() {
  espera = reloj.t + 0.6; const h = Math.max(1.05, Math.min(1.75, yo.cabeza.y)); pads.forEach((p) => { p.g.position.set(centro.x + p.x, h - 0.26 - p.f * 0.135, centro.z - 0.95); p.g.rotation.x = -0.25; p.dentro = true; }); titulo.malla.position.set(centro.x, h + 0.36, centro.z - 1.7);
  const lin = estado === 'fin' ? lineas : estado === 'pausa' ? ['Respira. Todo se queda como está.', 'Si te mareas, quítate las gafas un rato.'] : AYUDA[opciones.mision], t = estado === 'fin' ? (lineas.gana ? '¡Color recuperado!' : 'Casi lo tienes') : estado === 'pausa' ? 'Pausa' : 'Universo Turel';
  titulo.escribir(t + lin.join() + estado, (g, w, a) => { g.fillStyle = 'rgba(16,20,48,.92)'; g.beginPath(); g.roundRect(0, 0, w, a, 56); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffc93d'; g.font = `800 104px ${LETRA}`; g.fillText(t, w / 2, 104); if (lineas.estrellas && estado === 'fin') { g.font = `700 76px ${LETRA}`; g.fillText('★'.repeat(lineas.estrellas) + '☆'.repeat(3 - lineas.estrellas), w / 2, 206); } g.fillStyle = '#fff'; g.font = `700 46px ${LETRA}`; lin.forEach((l, i) => g.fillText(l, w / 2, (estado === 'fin' ? 300 : 222) + i * 72)); });
  verMenu(true); pintarMenu();
}
function elegir(p) { if (reloj.t < espera) return; son.toque(); if (p.grupo === 'empezar') { if (estado === 'pausa') pausa(false); else empezar(); return; } if (p.grupo === 'salir') { alMenu(); return; } opciones[p.grupo] = p.valor; if (p.grupo === 'mision') { estado = 'menu'; const e = espera; mostrarMenu(); espera = e; } else pintarMenu(); }

// ---------- Partida ----------
function empezar() { arrancar(); if (alDuelo()) opciones.mision = 'duelo'; mision?.salir(); mision = MISIONES[opciones.mision]; guardado.opciones = { ...opciones }; guardar(); reloj.t = 0; pasoM = 0; relojM = 0; estado = 'juega'; lineas = []; document.body.classList.toggle('naves', mision === naves); mision.empezar(opciones.nivel, opciones.mano === 'derecha'); acomodar(); verMenu(false); $('#final').hidden = true; }
function acabar() { const gana = mision.j.estado === 'ganado', k = opciones.mision + '-' + opciones.nivel; estado = 'fin'; lineas = mision.resumen(); lineas.gana = gana; lineas.estrellas = gana ? mision.estrellas() : 0; const antes = guardado[k] || 0; if (mision.j.puntos > antes) { guardado[k] = mision.j.puntos; if (antes) lineas.push('¡Tu mejor marca!'); } if (gana) guardado.ganadas = (guardado.ganadas || 0) + 1; guardar(); mostrarMenu(); ventana(gana ? '¡Color recuperado!' : 'Casi lo tienes', lineas, gana ? '★'.repeat(lineas.estrellas) + '☆'.repeat(3 - lineas.estrellas) : '', alDuelo() ? 'Entrar al duelo' : 'Otra vez'); }
function pausa(si = estado === 'juega') { if (si && estado === 'juega') { estado = 'pausa'; mision.pausa?.(true); mostrarMenu(); ventana('Pausa', ['Todo se queda como está.'], '', 'Seguir'); } else if (!si && estado === 'pausa') { estado = 'juega'; mision.pausa?.(false); verMenu(false); $('#final').hidden = true; } }
function alMenu() { mision?.salir(); mision = null; estado = 'menu'; lineas = []; portada(); mostrarMenu(); $('#final').hidden = true; }
function ventana(t, l, e, accion) { $('#final').hidden = xr.isPresenting; $('#final h2').textContent = t; $('#final .estrellas').textContent = e; $('#final p').innerHTML = l.join('<br>'); $('#final button').textContent = accion; }

// ---------- La portada: el planeta y la Gran Bola ----------
const gran = B.pon(B.granBola(), B.std({ roughness: 0.6 })); gran.scale.setScalar(20);
function portada() { gran.visible = true; const m = !xr.isPresenting && camara.aspect < 1; gran.position.set(xr.isPresenting ? 92 : m ? 14 : 52, m ? 60 : 30, -128); gran.rotation.set(0.12, -0.35, 0.06); B.planeta.g.position.set(xr.isPresenting ? -80 : m ? -34 : -52, m ? 12 : 14, -120); B.planeta.g.scale.setScalar(m ? 26 : 36); B.planeta.color = 0.45; B.pompon.casa.set(m ? 0.55 : 1.5, m ? 2.0 : 1.6, -3); B.pompon.visible = true; B.pompon.scale.setScalar(1); }

// ---------- Manos ----------
const modelos = [new Mano('left'), new Mano('right')]; modelos.forEach((m) => escena.add(m.raiz)); const ladoDe = { left: 0, right: 1 };
const mandos = [0, 1].map((i) => { const m = { ctrl: xr.getController(i), agarre: xr.getControllerGrip(i), dedos: xr.getHand(i), fuente: null, sel: false, sq: false, raya: null }; escena.add(m.ctrl, m.agarre, m.dedos);
  m.raya = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 1, 6).translate(0, 0.5, 0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffc93d, transparent: true, opacity: 0.8 })); m.raya.visible = false; m.ctrl.add(m.raya);
  m.ctrl.addEventListener('connected', (e) => { m.fuente = e.data; m.sel = m.sq = false; }); m.ctrl.addEventListener('disconnected', () => { m.fuente = null; m.sel = m.sq = false; m.raya.visible = false; }); m.ctrl.addEventListener('selectend', () => { m.sel = false; }); m.ctrl.addEventListener('squeezestart', () => { m.sq = true; }); m.ctrl.addEventListener('squeezeend', () => { m.sq = false; });
  m.ctrl.addEventListener('selectstart', () => { arrancar(); m.sel = true; if (estado === 'juega') return; const p = apuntado(m); if (p) elegir(p); }); return m; });
const rayo = new THREE.Raycaster(); let distancia = 1.5;
function apuntado(m) { m.ctrl.getWorldPosition(v1); v2.set(0, 0, -1).applyQuaternion(m.ctrl.getWorldQuaternion(q1)); rayo.set(v1, v2); const l = rayo.intersectObjects(pads.filter((p) => p.g.visible).map((p) => p.r.malla)); if (!l.length) return null; distancia = l[0].distance; return pads.find((p) => p.r.malla === l[0].object); }
const INCLINA = 0.62; // cuánto se levanta el pincel sobre la dirección del mando
// Coloca la mano cerrada alrededor de un palo: g, centro del puño; d, hacia dónde sale el palo; n, hacia dónde miran los nudillos
const X = V(), Y = V(), Z = V();
function empunyar(i, g, d, n, dt, postura = 'punyo') { const s = i ? 1 : -1; X.copy(d).multiplyScalar(-s).normalize(); Z.copy(n).negate(); Z.addScaledVector(X, -Z.dot(X)).normalize(); Y.crossVectors(Z, X); q1.setFromRotationMatrix(M4.makeBasis(X, Y, Z)); v1.set(-s * 0.008, -0.036, -0.098).applyQuaternion(q1).negate().add(g); todo.localToWorld(v1); q2.copy(todo.quaternion).multiply(q1); modelos[i].postura(postura, v1, q2, dt); }
const libre = (m, postura, dt, sube = 0) => { if (m.fuente?.hand) return; v1.set(0, 0.01, 0.08).applyQuaternion(m.quat).add(m.pos); todo.localToWorld(v1); q1.setFromAxisAngle(v3.set(1, 0, 0), sube).premultiply(m.quat).premultiply(todo.quaternion); modelos[m.i].postura(postura, v1, q1, dt); };
const AYUDAMANOS = { empunyar: (i, ...x) => empunyar(i, ...x), libre, modelos };
let botonA = false, sostienen = 0;
function leerManos(dt) {
  yo.manos.forEach((m) => { m.viva = false; }); let a = false; q2.copy(todo.quaternion).invert(); const inv = q2.clone(); let conMano = 0; modelos.forEach((m) => { m.raiz.visible = false; });
  for (const c of mandos) {
    const i = ladoDe[c.fuente?.handedness]; if (i === undefined) continue; const m = yo.manos[i]; m.fuente = c.fuente; c.ctrl.getWorldQuaternion(m.quat).premultiply(inv); m.dir.set(0, 0, -1).applyQuaternion(m.quat);
    if (c.fuente.hand) {
      const J = c.dedos.joints, p = J['index-finger-phalanx-proximal'], u = J['pinky-finger-phalanx-proximal'], w = J.wrist, t = J['middle-finger-tip'], k = J['middle-finger-phalanx-proximal']; if (!c.dedos.visible || !p || !u || !w || !k || !t) continue; conMano++;
      m.filo.copy(p.position).sub(u.position).normalize().addScaledVector(v1.copy(k.position).sub(w.position).normalize(), 0.45).normalize().applyQuaternion(inv); todo.worldToLocal(m.pos.copy(k.position).lerp(t.position, 0.4)); m.pellizca = c.sel; m.palanca.x = m.palanca.y = m.gatillo = 0; m.aprieta = c.sel || t.position.distanceTo(w.position) < 0.085; modelos[i].raiz.visible = true; modelos[i].seguir(J);
    } else {
      if (!c.agarre.visible) continue; todo.worldToLocal(c.agarre.getWorldPosition(m.pos)); m.filo.set(0, Math.sin(INCLINA), -Math.cos(INCLINA)).applyQuaternion(m.quat); const b = c.fuente.gamepad?.buttons || []; m.gatillo = b[0]?.value || 0; m.agarre = b[1]?.value || 0; m.aprieta = c.sel || c.sq || m.gatillo > 0.4 || m.agarre > 0.4; const ax = c.fuente.gamepad?.axes || []; m.palanca.x = ax[2] || 0; m.palanca.y = ax[3] || 0; if (b.slice(4, 6).some((q) => q?.pressed)) a = true;
      modelos[i].raiz.visible = true;
    }
    m.viva = true; if (m.nueva) { m.antes.copy(m.pos); m.nueva = false; } v1.copy(m.pos).sub(m.antes).divideScalar(dt); m.antes.copy(m.pos); m.vel.lerp(v1, 0.5);
  }
  yo.manos.forEach((m) => { if (!m.viva) { m.nueva = true; m.aprieta = false; } });
  if (a && !botonA) { if (estado === 'juega') pausa(true); else if (estado === 'pausa') pausa(false); } botonA = a;
  // sin mandos: las dos manos por encima de la cabeza un segundo hacen la pausa
  sostienen = conMano === 2 && estado === 'juega' && yo.manos.every((m) => m.pos.y > yo.cabeza.y + 0.18 && m.vel.length() < 0.6) ? sostienen + dt : 0; if (sostienen > 1.1) { sostienen = 0; pausa(true); }
  if (estado === 'juega' && mision?.manos) mision.manos(dt, AYUDAMANOS); else yo.manos.forEach((m) => { if (!m.viva || m.fuente.hand) return; const lleva = estado === 'juega' && m.i === (opciones.mano === 'derecha' ? 1 : 0); if (lleva) { v2.set(0, -Math.cos(INCLINA), -Math.sin(INCLINA)).applyQuaternion(m.quat); empunyar(m.i, m.pos, m.filo, v2.clone(), dt); } else libre(m, estado !== 'juega' ? 'senyala' : m.aprieta ? 'bola' : 'abierta', dt, estado === 'juega' ? 0.9 : 0); });
}
function tocarPads() {
  mandos.forEach((m) => { m.raya.visible = false; }); if (estado === 'juega' || !xr.isPresenting) return; const encima = new Set(); for (const m of mandos) { if (!m.fuente) continue; const p = apuntado(m); m.raya.visible = true; m.raya.scale.z = p ? distancia : 1.2; if (p) encima.add(p); }
  for (const p of pads) { if (!p.g.visible) continue; let dentro = false; for (const m of yo.manos) { if (!m.viva) continue; const mo = modelos[m.i]; p.g.worldToLocal(v1.copy(mo.punta)); if (Math.abs(v1.x) < p.w / 2 && Math.abs(v1.y) < p.h / 2 && Math.abs(v1.z) < 0.03) { dentro = true; B.vibra(m, 0.4, 40); } } if (dentro && !p.dentro) elegir(p); p.dentro = dentro; const s = encima.has(p) || dentro; if (s !== p.sobre) { p.sobre = s; p.pinta(); } }
}

// ---------- Sin gafas: el dedo o el ratón llevan el pincel ----------
let jugando2D = false, levanta2D = false; const lz = renderer.domElement, dedo = { x: 0.15, y: -0.1 }, suaveD = { x: 0.15, y: -0.1 };
const mover = (e) => { dedo.x = e.clientX / innerWidth * 2 - 1; dedo.y = 1 - e.clientY / innerHeight * 2; }; lz.addEventListener('pointermove', mover); lz.addEventListener('pointerdown', (e) => { mover(e); lz.setPointerCapture?.(e.pointerId); yo.pulsa = true; }); for (const n of ['pointerup', 'pointercancel']) lz.addEventListener(n, () => { yo.pulsa = false; });
const levantar = (si) => { levanta2D = si; }; $('#levanta').addEventListener('pointerdown', () => levantar(true)); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('#levanta').addEventListener(n, () => levantar(false)); addEventListener('keydown', (e) => { if (!jugando2D) return; if (e.key === ' ') { e.preventDefault(); levantar(true); yo.tecla = true; } if (e.key === 'Escape') pausa(estado === 'juega'); }); addEventListener('keyup', (e) => { if (e.key === ' ') { levantar(false); yo.tecla = false; } });
function manos2D(dt) {
  yo.cabeza.set(0, 1.62, 0); yo.giro.copy(camara.quaternion); suaveD.x += (dedo.x - suaveD.x) * suave(22, dt); suaveD.y += (dedo.y - suaveD.y) * suave(22, dt); v2.set(suaveD.x, suaveD.y, 0.5).unproject(camara).sub(camara.position).normalize(); yo.puntero.copy(v2);
  const d = opciones.mano === 'derecha' ? 1 : 0; for (const m of yo.manos) { const s = m.i ? 1 : -1; m.viva = jugando2D && estado === 'juega'; if (m.i === d) { m.pos.set(s * 0.26 + suaveD.x * 0.12, 1.12 + suaveD.y * 0.1, -0.42); m.filo.copy(camara.position).addScaledVector(v2, 1.25).sub(m.pos).normalize(); } else { m.pos.set(s * 0.3, 1.25, -0.6); v1.copy(camara.position).addScaledVector(v2, 7); m.dir.copy(v1).sub(m.pos).normalize(); m.aprieta = levanta2D; } m.vel.set(0, 0, 0); }
  if (mision?.manos && estado === 'juega' && jugando2D) mision.manos(dt, AYUDAMANOS); else yo.manos.forEach((m) => { const mo = modelos[m.i]; mo.raiz.visible = m.viva; if (!m.viva) return; if (m.i === d) { v3.set(0, -0.2, -1); empunyar(m.i, m.pos, m.filo, v3.clone(), dt); } else { q1.setFromEuler(new THREE.Euler(0.9, m.i ? 0.1 : -0.1, 0)); mo.postura(m.aprieta ? 'bola' : 'abierta', m.pos, q1, dt); } });
}

// ---------- Un paso ----------
function paso(dt) {
  if (simula) simula(dt); else if (xr.isPresenting) leerManos(dt); else manos2D(dt); if (estado === 'pausa') { tocarPads(); return; } reloj.t += dt; relojM += dt;
  if (estado === 'menu') { centro.x += (corta(yo.cabeza.x, -0.6, 0.6) - centro.x) * suave(1, dt); centro.z += (corta(yo.cabeza.z, -0.6, 0.6) - centro.z) * suave(1, dt); } gran.visible = estado === 'menu' && !mision; if (gran.visible) { gran.position.y += Math.sin(reloj.t * 0.6) * 0.012; B.planeta.g.rotation.y += dt * 0.02; }
  if (mision) { mision.paso(dt); if (estado === 'juega' && ['ganado', 'perdido'].includes(mision.j.estado)) acabar(); }
  const s16 = 60 / 104 / 4, f = estado === 'juega' && mision ? mision.fuerzaMusica() : 0; while (pasoM * s16 < relojM + 0.12) { if (!mision || mision.j.estado === 'juega') pasoMusica(pasoM, pasoM * s16 - relojM, f, s16); pasoM++; }
  B.pasoBase(dt); tocarPads();
}

// ---------- Bucle, gafas y pantalla ----------
let ultimo = 0, colocar = 0, lento = 0; const situar = (x, z, a) => { todo.rotation.y = a; todo.position.set(x, 0, z); todo.updateMatrixWorld(true); };
function calibrar(pose) { const { position: p, orientation: o } = pose.transform; q1.copy(o); v1.set(0, 0, -1).applyQuaternion(q1).setY(0).normalize(); situar(p.x, p.z, Math.atan2(-v1.x, -v1.z)); centro.set(0, 0, 0); todo.worldToLocal(yo.cabeza.copy(p)); yo.manos.forEach((m) => { m.nueva = true; }); if (estado !== 'juega') { if (estado === 'menu') portada(); mostrarMenu(); } }
ponerVuelta(escena, renderer);
renderer.setAnimationLoop((now, cuadro) => {
  const dt = Math.min(0.05, (now - ultimo) / 1000 || 0.016); ultimo = now; yo.plano = !xr.isPresenting;
  if (xr.isPresenting && cuadro) { const pose = cuadro.getViewerPose(xr.getReferenceSpace()); if (!pose) return; if (colocar && !--colocar) calibrar(pose); todo.worldToLocal(yo.cabeza.copy(pose.transform.position)); yo.giro.copy(pose.transform.orientation).premultiply(q2.copy(todo.quaternion).invert()); lento += ((dt > 0.0175 && dt < 0.05 ? 1 : 0) - lento) * Math.min(1, dt / 2.5); if (lento > 0.5) xr.setFoveation(1); }
  else { if (document.hidden) return; camara.position.set(0, 1.62, 0.35); camara.lookAt(0, camara.aspect < 1 ? 1.5 : 1.42, -4); camara.updateMatrixWorld(); }
  paso(Math.max(dt, 0.001)); renderer.render(escena, camara);
});
function acomodar() { mision?.adornos(!xr.isPresenting && camara.aspect < 1); }
function medir() { if (xr.isPresenting) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(innerWidth, innerHeight); camara.aspect = innerWidth / innerHeight; camara.fov = innerWidth > innerHeight ? 64 : 80; camara.updateProjectionMatrix(); if (mision) acomodar(); else portada(); } addEventListener('resize', medir); medir(); verMenu(false); pintarMenu();
function textos() { $('#manopincel').hidden = opciones.mision !== 'duelo'; } textos();
if (guardado.ganadas) $('#record').textContent = `Has recuperado los colores ${guardado.ganadas} ${guardado.ganadas === 1 ? 'vez' : 'veces'}`;
document.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', () => { const [k, v] = b.dataset.op.split(':'); opciones[k] = v; pintarMenu(); textos(); }));
$('#aqui').addEventListener('click', () => { document.body.classList.add('jugando'); jugando2D = true; situar(0, 0, 0); empezar(); }); $('#final button').addEventListener('click', () => (estado === 'pausa' ? pausa(false) : empezar())); $('#pausa').addEventListener('click', () => pausa(true));
const salir = () => { document.body.classList.remove('jugando'); jugando2D = false; alMenu(); verMenu(false); modelos.forEach((m) => { m.raiz.visible = false; }); }; $('#salir').addEventListener('click', salir);
const boton = $('#gafas'), sin = (t) => { $('#sin').hidden = false; if (t) $('#sin').textContent = t; }; if (navigator.xr?.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then((si) => { if (si) boton.hidden = false; else sin(); }).catch(() => sin()); else sin();
boton.addEventListener('click', async () => {
  arrancar(); boton.disabled = true; try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] }); await Promise.allSettled(['700', '800'].map((w) => document.fonts.load(w + ' 40px "Bricolage Grotesque"')));
    s.addEventListener('end', () => { colocar = 0; situar(0, 0, 0); salir(); mandos.forEach((m) => { m.fuente = null; m.raya.visible = false; }); yo.manos.forEach((m) => { m.fuente = null; m.nueva = true; }); boton.disabled = false; setTimeout(medir, 100); }); s.addEventListener('visibilitychange', () => { if (s.visibilityState !== 'visible') { pausa(true); pausarSonido(true); } else pausarSonido(false); });
    salir(); colocar = 12; await xr.setSession(s); xr.getReferenceSpace().addEventListener('reset', () => { colocar = 5; });
  } catch (e) { console.warn(e); boton.disabled = false; sin('No he podido entrar en las gafas. Prueba otra vez.'); }
});
document.addEventListener('visibilitychange', () => { if (xr.isPresenting) return; if (document.hidden) pausa(true); pausarSonido(document.hidden); });
if (new URLSearchParams(location.search).has('prueba')) window.prueba = { set simula(f) { simula = f; }, B, THREE, renderer, escena, camara, todo, yo, manos: mandos, modelos, opciones, paso, empezar, pausa, pads, duelo, naves, dedo, levantar, get estado() { return estado; }, get mision() { return mision; }, get reloj() { return reloj.t; }, get lineas() { return lineas; } };
