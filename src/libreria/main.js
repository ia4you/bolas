// La librería del lago: el hilo, las manos, las gafas y la página. Los textos están en textos.js.
import '@fontsource/bricolage-grotesque/700.css'; import '@fontsource/bricolage-grotesque/800.css'; import '@fontsource/instrument-sans/400.css'; import '@fontsource/instrument-sans/600.css'; import '../persecucion/estilo.css'; import './estilo.css';
import * as THREE from 'three';
import { rotulo, LETRA } from '../persecucion/piezas.js';
import { ponerVuelta } from '../vuelta.js';
import { Mano } from '../manos.js';
import { V, PI, vetaU } from './comun.js';
import { crearFuera } from './fuera.js';
import { tira, traerMuebles } from './naturaleza.js';
import { crearPesca } from './pesca.js';
import { AGUA, BARCA, CENTRO, MUELLE, OJO, piso, sePisa, tierra, claro } from './terreno.js';
import { crearSala } from './sala.js';
import { crearLibros, Tomo, Mensaje, partir } from './libro.js';
import { arrancar, pausar, son, ambiente } from './sonido.js';
THREE.ColorManagement.enabled = false;
const $ = (s) => document.querySelector(s), corta = THREE.MathUtils.clamp, renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; $('#escena').append(renderer.domElement);
const xr = renderer.xr; xr.enabled = true; xr.setReferenceSpaceType('local-floor'); xr.setFramebufferScaleFactor(1.15); xr.setFoveation(0.4);
const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(66, 1, 0.05, 420), todo = new THREE.Group(); escena.background = new THREE.Color(0x0a0810); escena.add(todo);
{ const h = new THREE.HemisphereLight(0xfff0e2, 0x8a6a70, 2.1), s = new THREE.DirectionalLight(0xffd9ae, 1.5); s.position.set(0.6, 2, 1.2); escena.add(h, s); }
const u = { t: { value: 0 }, alto: { value: 1000 } }, cabeza = V(0, 1.6, 0), v1 = V(), v2 = V(), v3 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m1 = new THREE.Matrix4(), ARRIBA = V(0, 1, 0);

// ---------- Los dos sitios ----------
// Mientras se monta todo, el botón recuerda si ya lo han pulsado (la galería lo pulsa nada más abrir)
let pronto = true, pedido = null; for (const i of ['#gafas', '#aqui']) $(i).addEventListener('click', () => { if (pronto) { pedido = i; $('#gafas').disabled = $('#aqui').disabled = true; $('#gafas').textContent = $('#aqui').textContent = 'Preparando el lago…'; } });
let sala = null, estantes = null, sitio = 'fuera', cambia = null;
const [fuera, veta, muebles] = await Promise.all([crearFuera(u), tira('detalle.jpg', 6, 512), traerMuebles()]).catch((e) => { console.warn(e); $('#sin').hidden = false; $('#sin').textContent = 'No se ha podido cargar el lago. Recarga la página.'; throw e; }); vetaU.veta.value = veta; vetaU.fuerza.value = 1; todo.add(fuera.g);
// ---------- Pasear ---------- pie: qué punto del campo hay bajo el centro de tu sala; giroF: cuánto está girado el campo
const pie = V(OJO[0], piso(OJO[0], OJO[2]), OJO[2]), aqui = V(OJO[0], 0, OJO[2]), destino = V(); let giroF = -0.19, camina = false, atasco = 0, zancada = 0;
const situar = () => { const c = Math.cos(giroF), n = Math.sin(giroF); fuera.g.rotation.y = giroF; fuera.g.position.set(-(c * pie.x + n * pie.z), -pie.y, -(c * pie.z - n * pie.x)); }, dondeEstoy = () => { const c = Math.cos(giroF), n = Math.sin(giroF); aqui.set(pie.x + c * cabeza.x - n * cabeza.z, 0, pie.z + n * cabeza.x + c * cabeza.z); return aqui; };
const colocarme = (x, z, L) => { giroF = Math.atan2(-mirada.x, -mirada.z) - L; const c = Math.cos(giroF), n = Math.sin(giroF); pie.set(x - (c * cabeza.x - n * cabeza.z), piso(x, z), z - (n * cabeza.x + c * cabeza.z)); camina = false; situar(); dondeEstoy(); fuera.campo.repartir(x, z, true); }; // L: hacia dónde miras
function andar(dx, dz) { const x = aqui.x, z = aqui.z, dentro = sePisa(x, z), vale = (a, b) => sePisa(a, b) || (!dentro && Math.hypot(a - 2, b - 9) < Math.hypot(x - 2, z - 9)); let a = dx, b = dz; if (!vale(x + a, z + b)) { let ok = false; const l = Math.hypot(dx, dz), g = Math.atan2(dz, dx); for (const q of [0.4, -0.4, 0.8, -0.8, 1.2, -1.2]) { a = Math.cos(g + q) * l * Math.cos(q); b = Math.sin(g + q) * l * Math.cos(q); if (vale(x + a, z + b)) { ok = true; break; } } if (!ok) return 0; } pie.x += a; pie.z += b; dondeEstoy(); const l = Math.hypot(a, b); zancada += l; if (zancada > 0.78) { zancada = 0; son.pisa(Math.abs(aqui.x - MUELLE.x) < 0.95 && aqui.z < MUELLE.z0 ? 'tabla' : claro(aqui.x, aqui.z) < 12 ? 'hierba' : 'hojas'); } return l; }
// ---------- La barca ---------- la llevas tú con el timón; el cartel te devuelve al muelle
const bote = { modo: 'atada', x: BARCA[0], z: BARCA[1], v: 0, w: 0, h: 0, a: 0, ax: 0, az: 0, y: 0, t: 0, quieta: 0, tramo: 0 }, ASIENTO = [0, 0.36], enMuelleB = () => Math.hypot(bote.x - BARCA[0], bote.z - BARCA[1]) < 5; let agarra = null; // agarra: la mano (o el ratón) que lleva el timón
const estorba = (x, z, h) => { let s = 0; const c = Math.cos(h), n = Math.sin(h); for (const q of [-1.7, 0, 1.5]) { const a = x + n * q, b = z + c * q; s += Math.max(0, tierra(a, b) + 2.6); if (b > MUELLE.z1 - 0.5) s += Math.max(0, 1.62 - Math.abs(a - MUELLE.x)); } return s; };
function subir() { Object.assign(bote, { modo: 'libre', x: BARCA[0], z: BARCA[1], v: 0, w: 0, t: 0, h: 0, quieta: 0, a: Math.atan2(-mirada.x, -mirada.z), ax: cabeza.x, az: cabeza.z, y: Math.max(0, cabeza.y - 1.22) }); fuera.vuelve.pintar(); moverBote(0); }
function bajar() { dejarCana(); agarra = null; Object.assign(bote, { modo: 'atada', x: BARCA[0], z: BARCA[1], v: 0, h: 0, w: 0 }); moverBote(0); colocarme(MUELLE.x, -11.6, PI); }
const manoT = V(), manoT0 = V(), llanta = V(), dondeMano = (m, p) => { const J = m.fuente?.hand && m.dedos.joints['middle-finger-phalanx-proximal']; (J || m.agarre).getWorldPosition(p); return p; }; let angT = 0;
function cogerTimon(m) { agarra = m; pulso(m, 0.4, 40); son.coge(); if (m.pagina) return; fuera.timon.worldToLocal(dondeMano(m, manoT0)).setZ(0); const l = manoT0.length(); llanta.copy(manoT0); if (l > 0.3 || l < 0.05) llanta.set(manoT0.x >= 0 ? 0.7 : -0.7, 0.7, 0); llanta.setLength(fuera.RT); angT = Math.atan2(llanta.y, llanta.x); ayuda(); }
function moverBote(dt) {
  const b = bote, g = fuera.barca; b.t += dt; let quiere = 0; if (b.modo === 'libre') {
    const y = palanca || teclas; if (pesca.enMano) agarra = null; if (agarra && !agarra.pagina) { if (!agarra.fuente) agarra = null; else { fuera.timon.worldToLocal(dondeMano(agarra, manoT)).setZ(0); manoT.sub(manoT0).add(llanta); if (manoT.length() > 0.05) { const a = Math.atan2(manoT.y, manoT.x), d = Math.atan2(Math.sin(a - angT), Math.cos(a - angT)); if (Math.abs(d) < 0.9) b.w = corta(b.w - d, -2.4, 2.4); angT = a; } } }
    if (!agarra) b.w *= Math.exp(-dt * 1.3); if (!pesca.enMano && !cambia) quiere = y ? -y * (y < 0 ? 2.6 : 1) : agarra ? 1.5 : 0; b.quieta = Math.abs(b.v) < 0.12 && !agarra && !pesca.enMano && !y ? b.quieta + dt : 0;
    b.h -= b.w * 0.17 * corta(b.v / 1.1, -1, 1) * dt; if (b.quieta > 5 && !enMuelleB()) b.h += 0.03 * Math.min(1, (b.quieta - 5) / 4) * dt; }
  else if (b.modo === 'vuelve' && !cambia) { const m = b.tramo ? [BARCA[0], -14.2] : [0.6, -22], dx = m[0] - b.x, dz = m[1] - b.z, l = Math.hypot(dx, dz), H = Math.atan2(-dx, -dz), d = Math.atan2(Math.sin(H - b.h), Math.cos(H - b.h)); b.w = corta(-d * 2, -2, 2); b.h += corta(d * 0.9, -0.42, 0.42) * dt * Math.min(1, b.t / 1.5); quiere = Math.min(2.2, 0.35 + l * 0.2) * corta(1.3 - Math.abs(d), 0.12, 1); if (!b.tramo && l < 2.5) b.tramo = 1; else if (b.tramo && (l < 1.5 || b.t > 45)) fundir(bajar); }
  b.v += (quiere - b.v) * (1 - Math.exp(-dt * (Math.abs(quiere) > Math.abs(b.v) ? 0.7 : 0.55)));
  if (b.modo !== 'atada' && dt) { const e = estorba(b.x, b.z, b.h), x = b.x - Math.sin(b.h) * b.v * dt, z = b.z - Math.cos(b.h) * b.v * dt, m = b.modo === 'vuelve'; if (m || estorba(x, z, b.h) <= e + 1e-4) { b.x = x; b.z = z; } else { let ok = false; for (const q of [0.5, -0.5, 1, -1]) { const c = b.x - Math.sin(b.h + q) * b.v * dt * 0.6, d = b.z - Math.cos(b.h + q) * b.v * dt * 0.6; if (estorba(c, d, b.h) <= e + 1e-4) { b.x = c; b.z = d; b.h += q * 0.25 * dt; ok = true; break; } } b.v *= Math.exp(-dt * (ok ? 0.8 : 5)); } }
  fuera.timon.rueda.rotation.z = -b.w; g.position.set(b.x, AGUA + 0.006 * Math.sin(t * 0.9), b.z); g.rotation.set(0.004 * Math.sin(t * 0.8 + 1), b.h, 0.008 * Math.sin(t * 0.65), 'YXZ'); g.updateMatrix(); fuera.campo.agua.m.uniforms.barca.value.set(b.x, b.z, 0, 0.3 + Math.abs(b.v) * 0.6);
  if (b.modo !== 'atada') { const c = Math.cos(b.h), n = Math.sin(b.h); giroF = b.a - b.h; const cc = Math.cos(giroF), nn = Math.sin(giroF); pie.set(b.x + n * ASIENTO[1] - (cc * b.ax - nn * b.az), AGUA + 0.05 - b.y, b.z + c * ASIENTO[1] - (nn * b.ax + cc * b.az)); if (b.modo === 'libre') { const q = enMuelleB(); if (q !== b.cerca) { b.cerca = q; ayuda(); } fuera.vuelve.pintar(q ? 'Bajar al muelle' : 'Volver a la orilla'); } }
}
function volver() { son.madera(); dejarCana(); agarra = null; if (enMuelleB()) { fundir(bajar); return; } const ya = () => { bote.modo = 'vuelve'; bote.t = 0; bote.tramo = 0; fuera.vuelve.pintar('Volviendo…'); ayuda(); }; if (Math.hypot(bote.x - 0.6, bote.z + 22) > 22) fundir(() => { Object.assign(bote, { x: -1, z: -40, h: PI, v: 1 }); ya(); }); else ya(); }
const pesca = crearPesca({ g: fuera.g, barca: fuera.barca, agua: fuera.campo.agua, son }); let pescador = null; const manoP = { p: V(), q: new THREE.Quaternion() }, INCLINA = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), 0.5);
const dejarCana = () => { pesca.guardar(); pescador = null; };
function dondeCana() { // la mano que lleva la caña, o abajo a la derecha si no hay gafas
  if (!pesca.enMano) return null; const g = fuera.g; g.updateWorldMatrix(true, false); if (xr.isPresenting) { const m = pescador; if (!m?.fuente) return null; const J = m.fuente.hand && m.dedos.joints['middle-finger-phalanx-proximal']; (J || m.agarre).getWorldPosition(manoP.p); m.ctrl.getWorldQuaternion(manoP.q); } else { manoP.p.set(0.26, -0.42, -0.62).applyMatrix4(camara.matrixWorld); manoP.q.copy(camara.quaternion).multiply(q2.setFromAxisAngle(ARRIBA, 0.1)); }
  g.worldToLocal(manoP.p); manoP.q.premultiply(g.getWorldQuaternion(q2).invert()).multiply(INCLINA); return manoP;
}
function moverPesca(dt) { const libre = aBordo() && bote.modo === 'libre' && Math.abs(bote.v) < 0.35 && !agarra && !cambia; if (!libre && !aBordo() && pesca.enMano) dejarCana(); const antes = pesca.texto, x = pesca.mover(dt, dondeCana(), libre, xr.isPresenting); if (x) pulso(pescador, x === 'pica' ? 0.9 : x === 'pez' ? 0.5 : x === 'tira' ? 0.2 + 0.6 * pesca.tension : 0.25, x === 'pica' ? 260 : x === 'tira' ? 30 : 60); if (pesca.texto !== antes || (x && x !== 'tira')) ayuda(); }
const aBordo = () => sitio === 'fuera' && bote.modo !== 'atada';
const montarSala = () => { if (sala) return; sala = crearSala(u, muebles); sala.g.visible = false; todo.add(sala.g); estantes = crearLibros(sala.huecos, sala.g); estantes.pintar(); ponerFoto(sala, 'dentro'); };
const fotos = {}; function ponerFoto(s, n) { const pon = (t) => { s.foto.uniforms.foto.value = t; s.foto.uniforms.ve.value = 1; }; if (fotos[n]) return pon(fotos[n]); new THREE.TextureLoader().load(`libreria/${n}.jpg`, (t) => { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; fotos[n] = t; pon(t); }, undefined, () => console.warn('Falta la foto ' + n)); }
const tomos = [new Tomo(todo, u), new Tomo(todo, u)], mensaje = new Mensaje(todo), etiqueta = rotulo(1100, 330, 0.52); etiqueta.malla.visible = false; etiqueta.malla.renderOrder = 21; todo.add(etiqueta.malla);
const velo = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 10), new THREE.MeshBasicMaterial({ color: 0x0d0814, side: THREE.BackSide, transparent: true, opacity: 0, depthTest: false, depthWrite: false })); velo.renderOrder = 90; velo.frustumCulled = false; velo.visible = false; escena.add(velo);
let tomo = null, mira = null, puerta = 0, quien = null, sinTocar = 0, t = 0; // tomo: el libro que tienes; quien: la mano que lo lleva
const enPagina = () => document.body.classList.contains('jugando') && !xr.isPresenting;
function fundir(hacer) { if (!cambia) cambia = { hacer, s: 0, hecho: false }; }
function ir(n) { if (cambia || n === sitio) return; son.puerta(); soltar(); fundir(() => { poner(n); if (n === 'fuera') colocarme(0.6, 4.7, -0.22); }); }
function poner(n) { if (n === 'dentro') montarSala(); sitio = n; fuera.g.visible = n === 'fuera'; if (sala) sala.g.visible = n === 'dentro'; tomos.forEach((x) => x.soltarYa()); tomo = null; mira = null; mensaje.quitar(); mensaje.u.op.value = 0; quitarHoja(); dejarCana(); vista.y = n === 'fuera' ? 0.02 : 0; vista.x = 0; giraHacia.x = 0; agarra = null; Object.assign(bote, { modo: 'atada', x: BARCA[0], z: BARCA[1], h: 0, v: 0, w: 0 }); if (n === 'fuera') moverBote(0); ayuda(); }

// ---------- Coger y dejar ----------
function coger(l, m) { if (tomo) soltar(); const x = tomos.find((q) => q.estado === 'libre'); if (!x) return; x.coger(l); tomo = x; quien = m; sinTocar = 0.5; son.coge(); ayuda(); }
function soltar() { if (!tomo) return; tomo.dejar(); tomo = null; quien = null; mensaje.quitar(); quitarHoja(); son.deja(); ayuda(); }
const hoja = $('#mensaje'), quitarHoja = () => { hoja.hidden = true; };
function abrir(l) {
  son.abre(); if (xr.isPresenting) { mensaje.poner(l, 'Aprieta otra vez y el libro vuelve a su sitio'); colocarMensaje(true); return; }
  hoja.querySelector('h2').textContent = l.pregunta; const p = hoja.querySelector('p'); p.textContent = ''; l.mensaje.split('024').forEach((x, i) => { if (i) { const a = document.createElement('a'); a.href = 'tel:024'; a.textContent = '024'; p.append(a); } p.append(x); }); hoja.hidden = false; hoja.scrollTop = 0;
}
hoja.querySelector('button').addEventListener('click', () => soltar());
const mirada = V(0, 0, -1), lugar = V(); let lejos = 0;
function colocarMensaje(ya, dt = 0) { // delante de ti; solo se mueve si te giras mucho
  v1.copy(mirada).setY(0).normalize(); if (!ya) { v2.copy(lugar).sub(cabeza).setY(0).normalize(); lejos = v1.dot(v2) < 0.6 || Math.hypot(lugar.x - cabeza.x, lugar.z - cabeza.z) > 1.9 ? lejos + dt : 0; if (lejos < 0.6) return; lejos = 0; }
  lugar.copy(cabeza).addScaledVector(v1, 1.3); lugar.y = cabeza.y + 0.14; mensaje.malla.position.copy(lugar); mensaje.malla.rotation.set(0, Math.atan2(cabeza.x - lugar.x, cabeza.z - lugar.z), 0);
}
// Dónde va el libro que tienes: junto a la mano, o delante de la cámara si no hay gafas
const meta = V(), giro = new THREE.Quaternion();
function llevar() {
  const ab = tomo.a; if (xr.isPresenting) { const m = quien, mo = m && modelos[ladoDe[m.fuente?.handedness]]; if (mo?.raiz.visible) { todo.worldToLocal(meta.copy(mo.punta)); const s = m.fuente.handedness === 'left' ? 1 : -1; v1.copy(cabeza).sub(meta).setY(0).normalize(); v2.crossVectors(ARRIBA, v1); meta.addScaledVector(v2, s * 0.1).y += 0.05; meta.y = Math.min(meta.y, cabeza.y - 0.42); } else if (!m) meta.copy(cabeza).addScaledVector(mirada, 0.5).setY(cabeza.y - 0.32); } else { v1.set(0, 0, -1).applyQuaternion(camara.quaternion); meta.copy(camara.position).addScaledVector(v1, 0.8); v1.set(0, -1, 0).applyQuaternion(camara.quaternion); meta.addScaledVector(v1, camara.aspect < 1 ? 0.3 : 0.27); }
  m1.lookAt(cabeza, meta, ARRIBA); giro.setFromRotationMatrix(m1).multiply(q2.setFromAxisAngle(v3.set(1, 0, 0), -0.3 * ab)); return xr.isPresenting ? 0.72 : camara.aspect < 1 ? 0.8 : 0.9;
}

// ---------- Qué se señala ----------
const rayo = new THREE.Raycaster(), caja3 = new THREE.Vector3(), rl = new THREE.Ray();
const enSuelo = V(), local = new THREE.Ray();
function buscar(r) { // r: rayo en el mundo
  todo.updateMatrixWorld(true); if (cambia) return null; const s = sitio === 'fuera' ? fuera : sala; if (!s) return null; let mejor = sitio === 'dentro' ? estantes.apunta(r) : null; const mira = (cajas, grupo) => { rl.copy(r).applyMatrix4(m1.copy(grupo.matrixWorld).invert()); for (const c of cajas) if (rl.intersectBox(c, caja3)) { const d = caja3.distanceTo(rl.origin); if ((!mejor || d < mejor.d) && d < 22) mejor = { que: c.que || 'puerta', d }; } };
  if (sitio === 'dentro') { mira(s.toca, s.g); return mejor; } if (aBordo()) { mira(bote.modo !== 'libre' ? [] : pesca.enMano ? [s.volver, pesca.cajaDejar, ...(pesca.modo === 'pez' ? [pesca.cajaCubo] : [])] : [s.volver, s.volante, ...(Math.abs(bote.v) < 0.35 ? [pesca.caja] : [])], s.barca); if (!mejor && pesca.enMano && !xr.isPresenting) { local.copy(r).applyMatrix4(m1.copy(s.g.matrixWorld).invert()); const k = (AGUA - local.origin.y) / local.direction.y; const p = v3.copy(local.origin).addScaledVector(local.direction, k > 0 ? Math.min(k, 9) : 7); return { que: 'agua', d: 9, p: p.clone().setY(AGUA) }; } return mejor; } mira(s.toca, s.g); if (Math.hypot(aqui.x - BARCA[0], aqui.z - BARCA[1]) < 18) mira([s.enBarca], s.barca); if (mejor) return mejor;
  // el suelo: se avanza por el rayo hasta tocarlo
  local.copy(r).applyMatrix4(m1.copy(s.g.matrixWorld).invert()); let a = 0; const o = local.origin, d = local.direction; if (d.y > 0.25) return null; for (let k = 0.3; k < 13; k += 0.22) { v3.copy(o).addScaledVector(d, k); if (v3.y < piso(v3.x, v3.z)) { let x = a, z = k; for (let i = 0; i < 6; i++) { const m = (x + z) / 2; v3.copy(o).addScaledVector(d, m); if (v3.y < piso(v3.x, v3.z)) z = m; else x = m; } v3.copy(o).addScaledVector(d, z); if (!sePisa(v3.x, v3.z)) return null; enSuelo.copy(v3).setY(piso(v3.x, v3.z)); return { que: 'suelo', d: z, p: enSuelo.clone() }; } a = k; } return null;
}
function usar(o, m) {
  if (cambia) return; arrancar(); if (o?.l) { if (!tomo || sinTocar <= 0) coger(o.l, m); return; } if (tomo) { if (sinTocar <= 0 && tomo.estado !== 'viene') soltar(); return; }
  if (o?.que === 'puerta') ir(sitio === 'fuera' ? 'dentro' : 'fuera'); else if (o?.que === 'barca') { son.madera(); fundir(() => { subir(); vista.x = 0; vista.y = -0.24; giraHacia.x = 0; ayuda(); }); } else if (o?.que === 'volver' && bote.modo === 'libre') volver(); else if (o?.que === 'volante') { if (m) cogerTimon(m); } else if (o?.que === 'cubo') { pesca.alCubo(); ayuda(); } else if (o?.que === 'cana') { pesca.coger(); pescador = m; ayuda(); } else if (o?.que === 'dejar') { son.madera(); dejarCana(); ayuda(); } else if (o?.que === 'agua') { if (pesca.modo === 'lista') pesca.lanza(o.p); else if (pesca.modo === 'pez') pesca.alAgua(); else if (pesca.modo === 'espera') pesca.tiron(0.8); else if (pesca.modo === 'pica') pesca.clava(); ayuda(); } else if (o?.que === 'suelo') { destino.copy(o.p); camina = true; atasco = 0; }
}
const cerco = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.22, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff0cf, transparent: true, opacity: 0.85, depthTest: false, depthWrite: false })); cerco.renderOrder = 5; cerco.visible = false; fuera.g.add(cerco);

// ---------- Manos ----------
const modelos = [new Mano('left'), new Mano('right')], ladoDe = { left: 0, right: 1 }; modelos.forEach((m) => escena.add(m.raiz)); const vuelta = ponerVuelta(escena, renderer);
const pulso = (m, f, s) => m?.fuente?.gamepad?.hapticActuators?.[0]?.pulse?.(f, s)?.catch?.(() => {});
const mandos = [0, 1].map((i) => {
  const m = { ctrl: xr.getController(i), agarre: xr.getControllerGrip(i), dedos: xr.getHand(i), fuente: null, sel: false, o: null, giro: false }; escena.add(m.ctrl, m.agarre, m.dedos);
  m.raya = new THREE.Mesh(new THREE.CylinderGeometry(0.0014, 0.0014, 1, 6).translate(0, 0.5, 0).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe9c8, transparent: true, opacity: 0.55 })); m.raya.visible = false; m.ctrl.add(m.raya); m.punto = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffd08a, depthTest: false, transparent: true })); m.punto.renderOrder = 26; m.punto.visible = false; escena.add(m.punto);
  m.ctrl.addEventListener('connected', (e) => { m.fuente = e.data; m.sel = false; }); m.ctrl.addEventListener('disconnected', () => { if (pescador === m) dejarCana(); if (agarra === m) agarra = null; if (quien === m) quien = mandos.find((x) => x !== m && x.fuente) || null; m.fuente = null; m.o = null; m.raya.visible = m.punto.visible = false; });
  const toca = () => { m.sel = true; if (m.vuelta) return; const o = m.o; if (pesca.enMano && pescador === m && !o) { pesca.aprieta(); return; } if (agarra && agarra !== m) return; if (aBordo() && bote.modo === 'libre' && !pesca.enMano && !cambia && fuera.timon.worldToLocal(dondeMano(m, v3)).length() < 0.3) { cogerTimon(m); return; } if (o || tomo) pulso(m, 0.4, 35); usar(o, m); }; m.ctrl.addEventListener('selectstart', toca); m.ctrl.addEventListener('selectend', () => { m.sel = false; if (pescador === m) pesca.suelta(); if (agarra === m) { agarra = null; ayuda(); } }); m.ctrl.addEventListener('squeezestart', () => { if (pesca.enMano && pescador === m) { son.madera(); dejarCana(); } else toca(); }); m.ctrl.addEventListener('squeezeend', () => { m.sel = false; if (agarra === m) { agarra = null; ayuda(); } }); return m;
});
function girar(a) { todo.updateMatrixWorld(true); const p = todo.localToWorld(v1.copy(cabeza)); todo.position.sub(p).applyAxisAngle(ARRIBA, a).add(p); todo.rotation.y += a; todo.updateMatrixWorld(true); }
function leerManos(dt) {
  modelos.forEach((m) => { m.raiz.visible = false; }); let nueva = null, pu = null; palanca = 0;
  for (const m of mandos) {
    m.raya.visible = m.punto.visible = false; m.o = null; m.vuelta = false; const i = ladoDe[m.fuente?.handedness]; if (i === undefined) continue; const mo = modelos[i], lleva = tomo && quien === m && tomo.estado !== 'viene';
    if (m.fuente.hand) { const J = m.dedos.joints; if (!m.dedos.visible || !J.wrist || !J['index-finger-tip']) continue; mo.raiz.visible = true; mo.seguir(J); }
    else { if (!m.agarre.visible) continue; mo.raiz.visible = true; m.agarre.getWorldQuaternion(q1); v2.set(0, 0.01, 0.06).applyQuaternion(m.ctrl.getWorldQuaternion(q1)).add(m.agarre.getWorldPosition(v1)); mo.postura(lleva ? 'bola' : pesca.enMano && pescador === m ? 'punyo' : agarra === m ? 'punyo' : m.sel ? 'punyo' : 'senyala', v2, q1, dt); const x = m.fuente.gamepad?.axes?.[2] || 0, y = m.fuente.gamepad?.axes?.[3] || 0; if (Math.abs(y) > 0.18 && Math.abs(y) > Math.abs(x) * 0.8) palanca = y; if (Math.abs(x) > 0.7 && Math.abs(x) > Math.abs(y) * 1.3 && !m.giro) { m.giro = true; girar(x > 0 ? -PI / 6 : PI / 6); if (x > 0) mirada.applyAxisAngle(ARRIBA, -PI / 6); } if (Math.abs(x) < 0.3) m.giro = false; }
    m.ctrl.getWorldPosition(v1); v2.set(0, 0, -1).applyQuaternion(m.ctrl.getWorldQuaternion(q1)); rayo.set(v1, v2); if (vuelta && rayo.ray.distanceToPoint(vuelta.g.position) < 0.12) { m.vuelta = true; continue; }
    const o = pesca.enMano && pescador === m ? null : (sitio === 'dentro' && !cambia && estantes.cerca(mo.punta)) || buscar(rayo.ray); /* la mano de la caña solo pesca */ m.o = o; if ((lleva && !o?.l) || (pesca.enMano && pescador === m && !o) || agarra === m) continue; m.raya.visible = true; m.raya.scale.z = o ? Math.min(o.d, 8) : 0.5; if (o?.l) { m.punto.visible = true; m.punto.position.copy(rayo.ray.direction).multiplyScalar(o.d).add(rayo.ray.origin); if (!nueva || m === quien) nueva = o.l; if (mira !== o.l) pulso(m, 0.15, 12); } if (o?.que) pu = o;
  }
  if (!pu && camina) senalar(nueva, null); else senalar(nueva, pu);
}
let palanca = 0;
function senalar(l, o) { if (l && l !== mira) son.roza(); mira = l; puerta = o?.que === 'puerta' ? 1 : 0; const s = o?.que === 'suelo'; cerco.visible = s || camina; if (s) cerco.position.copy(o.p).y += 0.03; else if (camina) cerco.position.copy(destino).y += 0.03; const k = o?.que === 'barca' ? 1.12 : 1; fuera.sube.scale.setScalar(k); fuera.vuelve.malla.scale.setScalar(o?.que === 'volver' ? 1.08 : 1); }
function ponerEtiqueta() { // la pregunta en grande sobre el libro que señalas
  const l = !tomo && !cambia && mira; etiqueta.malla.visible = !!l; if (!l) return; etiqueta.escribir(l.pregunta + document.fonts.check(`700 40px ${LETRA}`), (g, W, H) => { g.font = `700 100px ${LETRA}`; const L = partir(g, l.pregunta, W - 130), al = L.length * 112 + 60, an = Math.max(...L.map((x) => g.measureText(x).width)) + 110; g.fillStyle = 'rgba(36,20,28,.94)'; g.beginPath(); g.roundRect((W - an) / 2, H - al - 4, an, al, 56); g.fill(); g.fillStyle = '#fff2d8'; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((x, i) => g.fillText(x, W / 2, H - al + 30 + 56 + i * 112)); });
  etiqueta.malla.position.copy(l.casa).addScaledVector(l.sal, 0.16); etiqueta.malla.position.y += 0.27; etiqueta.malla.lookAt(todo.localToWorld(v1.copy(cabeza)));
}

// ---------- Bucle ----------
const cam3 = V();
function moverme(dt) {
  if (sitio !== 'fuera') { ambiente({ dentro: true }); return; } if (aBordo()) moverBote(dt); else { moverBote(dt); dondeEstoy(); const y0 = palanca || teclas; if (y0 && !cambia) { camina = false; const c = Math.cos(giroF), n = Math.sin(giroF), l = Math.hypot(mirada.x, mirada.z) || 1, k = -y0 * 1.7 * dt / l; andar((c * mirada.x - n * mirada.z) * k, (n * mirada.x + c * mirada.z) * k); } else if (camina && !cambia) { const dx = destino.x - aqui.x, dz = destino.z - aqui.z, l = Math.hypot(dx, dz), q = Math.min(l, 1.9 * dt); if (l < 0.08) camina = false; else { const h = andar(dx / l * q, dz / l * q); atasco = h < q * 0.4 ? atasco + dt : 0; if (atasco > 0.35) camina = false; } } pie.y += (piso(aqui.x, aqui.z) - pie.y) * (1 - Math.exp(-dt * 9)); }
  dondeEstoy(); situar(); moverPesca(dt); fuera.campo.repartir(aqui.x, aqui.z); const lejosB = Math.hypot(aqui.x - BARCA[0], aqui.z - BARCA[1]); fuera.sube.visible = !aBordo() && lejosB < 16; if (fuera.sube.visible) { todo.updateMatrixWorld(true); fuera.sube.lookAt(todo.localToWorld(cam3.copy(cabeza))); } fuera.titulo.visible = Math.hypot(aqui.x - OJO[0], aqui.z - OJO[2]) < 2.6; fuera.vuelve.malla.visible = true;
  const d = tierra(aqui.x, aqui.z); ambiente({ agua: corta(1.1 - d / 22, 0.05, 1), bosque: corta((claro(aqui.x, aqui.z) - 10) / 9, 0, 1) * (d > 0 ? 1 : 0), barca: aBordo() ? 0.4 + Math.abs(bote.v) * 0.7 : 0 });
}
function paso(dt) {
  t += dt; u.t.value = t % 3600; sinTocar -= dt; if (xr.isPresenting) leerManos(dt); moverme(dt);
  if (cambia) { const c = cambia; c.s += dt; const s = c.hecho ? 1 - (c.s - 0.15) / 0.9 : c.s / 0.7; velo.material.opacity = corta(s, 0, 1); if (!c.hecho && c.s > 0.75) { c.hacer(); fuera.pintar(xr.isPresenting); c.hecho = true; c.s = 0; } else if (c.hecho && c.s > 1.05) cambia = null; } else velo.material.opacity = 0; velo.visible = velo.material.opacity > 0.003;
  for (const x of tomos) { if (x.estado === 'libre') continue; const tam = x === tomo ? llevar() : 1, l = x.l, q = x.mover(dt, meta, giro, tam); if (q === 'abre' && x === tomo) abrir(l); if (q === 'llega') sinTocar = 0.25; }
  if (tomo && xr.isPresenting && mensaje.meta) colocarMensaje(false, dt); mensaje.mover(dt); estantes?.mover(dt, tomo ? null : mira); ponerEtiqueta();
  for (const s of [fuera, sala]) if (s) { const m = s.aro.material; m.opacity += ((puerta && s.g.visible && !tomo ? 0.3 + 0.08 * Math.sin(t * 3) : s === fuera ? 0.07 + 0.05 * Math.sin(t * 1.6) : 0) - m.opacity) * (1 - Math.exp(-dt * 8)); }
  todo.updateMatrixWorld(true); if (sala) sala.foto.uniforms.giro.value = todo.rotation.y;
}
let ultimo = 0, colocar = 0, lento = 0, ligero = false; const vista = { x: 0, y: 0 };
function calibrar(pose) { const { position: p, orientation: o } = pose.transform; v1.set(0, 0, -1).applyQuaternion(q1.copy(o)).setY(0).normalize(); todo.rotation.y = Math.atan2(-v1.x, -v1.z); todo.position.set(p.x, 0, p.z); todo.updateMatrixWorld(true); }
renderer.setAnimationLoop((now, cuadro) => {
  const dt = corta((now - ultimo) / 1000 || 0.016, 0.001, 0.05); ultimo = now;
  if (xr.isPresenting && cuadro) { const pose = cuadro.getViewerPose(xr.getReferenceSpace()); if (!pose) return; if (colocar && !--colocar) calibrar(pose); v1.copy(pose.transform.position); velo.position.copy(v1); todo.worldToLocal(cabeza.copy(v1)); mirada.set(0, 0, -1).applyQuaternion(q1.copy(pose.transform.orientation)).applyAxisAngle(ARRIBA, -todo.rotation.y); u.alto.value = xr.getCamera().cameras[0]?.viewport?.w || 1800; lento += ((dt > 0.0175 && dt < 0.05 ? 1 : 0) - lento) * Math.min(1, dt / 2.5); if (lento > 0.5) { xr.setFoveation(1); if (!ligero) { ligero = true; fuera.campo.aligerar(); } } }
  else { if (document.hidden) return; mover(dt); velo.position.copy(camara.position); cabeza.copy(camara.position); mirada.set(0, 0, -1).applyQuaternion(camara.quaternion); }
  if (!window.prueba?.parado) paso(dt); renderer.render(escena, camara);
});

// ---------- La página, sin gafas ----------
const giraHacia = { x: 0, y: 0 }; let teclas = 0;
function mover(dt) { const k = 1 - Math.exp(-dt * 12); giraHacia.x += (vista.x - giraHacia.x) * k; giraHacia.y += (vista.y - giraHacia.y) * k; if (!enPagina()) giraHacia.x = Math.sin(t * 0.12) * 0.05; camara.position.set(0, sitio === 'dentro' ? 1.45 : 1.6, sitio === 'dentro' ? 0.7 : 0); camara.rotation.set(giraHacia.y, giraHacia.x, 0, 'YXZ'); camara.updateMatrixWorld(); }
function medir() { if (xr.isPresenting) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(innerWidth, innerHeight); u.alto.value = renderer.domElement.height; camara.aspect = innerWidth / innerHeight; camara.fov = camara.aspect < 1 ? 78 : 62; camara.updateProjectionMatrix(); } addEventListener('resize', medir); medir();
const enPantalla = (x) => x.replace('Aprieta para lanzar', 'Toca el agua para lanzar').replace('Levanta la caña', 'Toca el agua').replace('Mueve la caña un poquito', 'Toca el agua, sin prisa').replace('suelta el gatillo', 'suelta la pantalla').replace('aprieta y recoge', 'mantén pulsada la pantalla').replace('Aprieta para echarlo', 'Toca el cubo para echarlo').replace('bájalo al agua', 'toca el agua').replace('Bájalo al agua', 'Toca el agua').replace('cubo para echarlo al cubo', 'cubo para guardarlo');
function ayuda() { const a = $('#ayuda'); a.hidden = !!tomo; a.textContent = sitio === 'dentro' ? 'Arrastra para mirar alrededor y toca un libro' : !aBordo() ? 'Toca el suelo para andar, la cabaña o la barca' : bote.modo === 'vuelve' ? 'Volviendo a la orilla' : pesca.texto ? enPantalla(pesca.texto) : pesca.enMano ? (pesca.modo === 'espera' ? 'Toca el agua para dar un tironcito' : 'Toca el agua para lanzar') : agarra ? 'Arrastra a los lados para girar' : enMuelleB() ? 'Mantén pulsado el timón para navegar' : 'Mantén pulsado el timón, o toca la caña'; }
{ const L = renderer.domElement, raton = new THREE.Vector2(); let abajo = null; const en = (e) => { rayo.setFromCamera(raton.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camara); return buscar(rayo.ray); };
  L.addEventListener('pointerdown', (e) => { if (!enPagina()) return; abajo = { x: e.clientX, y: e.clientY, a: vista.x, b: vista.y, lejos: false }; L.setPointerCapture(e.pointerId); if (pesca.modo === 'lucha') { pesca.aprieta(); abajo.hala = true; } else if (aBordo() && en(e)?.que === 'volante') { abajo.timon = bote.w; cogerTimon({ pagina: true }); ayuda(); } });
  L.addEventListener('pointermove', (e) => { if (!enPagina()) return; if (abajo?.timon !== undefined) { bote.w = corta(abajo.timon + (e.clientX - abajo.x) / Math.min(innerWidth, 700) * 6, -2.4, 2.4); return; } if (abajo?.hala) return; if (abajo) { const x = e.clientX - abajo.x, y = e.clientY - abajo.y, k = camara.fov * PI / 180 / innerHeight; if (Math.hypot(x, y) > 10) abajo.lejos = true; if (abajo.lejos) { vista.x = abajo.a + x * k; vista.y = corta(abajo.b + y * k, -0.7, 0.8); } return; } if (e.pointerType === 'mouse') { const o = en(e); senalar(o?.l || null, o); L.style.cursor = o ? 'pointer' : 'grab'; } });
  const fin = (e) => { const a = abajo; abajo = null; if (a?.hala) { pesca.suelta(); return; } if (a?.timon !== undefined) { agarra = null; ayuda(); return; } if (!a || a.lejos || e.type === 'pointercancel' || !enPagina()) return; const o = en(e); usar(o, null); if (e.pointerType !== 'mouse') senalar(null, o); }; L.addEventListener('pointerup', fin); L.addEventListener('pointercancel', fin); }
addEventListener('keydown', (e) => { if (!enPagina()) return; if (e.key === 'ArrowLeft') vista.x += 0.35; if (e.key === 'ArrowRight') vista.x -= 0.35; if (e.key === 'Escape') soltar(); if (e.key === 'ArrowUp') teclas = -1; if (e.key === 'ArrowDown') teclas = 1; }); addEventListener('keyup', (e) => { if (/^Arrow(Up|Down)$/.test(e.key)) teclas = 0; }); addEventListener('blur', () => { teclas = 0; });
const portada = () => { document.body.classList.remove('jugando'); cambia = null; poner('fuera'); mirada.set(0, 0, -1); cabeza.set(0, 1.6, 0); colocarme(OJO[0], OJO[2], 0.19); fuera.pintar(false); };
$('#aqui').addEventListener('click', () => { if (pronto) return; arrancar(); document.body.classList.add('jugando'); ayuda(); setTimeout(montarSala, 60); }); $('#salir').addEventListener('click', portada);

// ---------- Las gafas ----------
const entrar = $('#gafas'), sin = (x) => { $('#sin').hidden = false; if (x) $('#sin').textContent = x; }; if (navigator.xr?.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then((si) => { if (si) entrar.hidden = false; else sin(); }).catch(() => sin()); else sin();
entrar.addEventListener('click', async () => {
  if (pronto) return;
  arrancar(); entrar.disabled = true; try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] }); await document.fonts.load(`700 40px "Bricolage Grotesque"`).catch(() => {}); montarSala();
    s.addEventListener('end', () => { colocar = 0; mandos.forEach((m) => { m.fuente = null; m.raya.visible = m.punto.visible = false; }); modelos.forEach((m) => { m.raiz.visible = false; }); todo.position.set(0, 0, 0); todo.rotation.y = 0; portada(); entrar.disabled = false; setTimeout(medir, 100); }); s.addEventListener('visibilitychange', () => pausar(s.visibilityState !== 'visible'));
    portada(); fuera.pintar(true); colocar = 12; await xr.setSession(s); xr.getReferenceSpace().addEventListener('reset', () => { colocar = 5; });
  } catch (e) { console.warn(e); entrar.disabled = false; sin('No he podido entrar en las gafas. Prueba otra vez.'); }
});
document.addEventListener('visibilitychange', () => { if (!xr.isPresenting) pausar(document.hidden); });
poner('fuera'); fuera.pintar(false); document.fonts.load('700 40px "Bricolage Grotesque"').then(() => { fuera.pintar(xr.isPresenting); sala?.pintar(); estantes?.pintar(); }, () => {});
situar(); fuera.campo.reflejar(renderer, escena); fuera.campo.repartir(OJO[0], OJO[2], true); pronto = false; $('#gafas').textContent = 'Entrar con las gafas'; $('#aqui').textContent = 'Entrar aquí'; $('#gafas').disabled = $('#aqui').disabled = false; if (pedido) $(pedido).click();
if (new URLSearchParams(location.search).has('prueba')) window.prueba = { pesca, tierra, avanza: paso, verPie(x, z, L) { mirada.set(0, 0, -1); if (sitio !== 'fuera') poner('fuera'); bote.modo = 'atada'; moverBote(0); colocarme(x, z, L); fuera.titulo.visible = false; }, verBarca(q, L) { mirada.set(0, 0, -1); subir(); bote.x = 3; bote.z = -13.4 - q * 42; bote.h = L; bote.modo = 'x'; moverBote(0); situar(); }, bote, pie, aqui, colocarme, subir, montarSala, buscar, get giroF() { return giroF; }, andar, THREE, renderer, escena, camara, todo, xr, fuera, ir, poner, usar, vista, giraHacia, mandos, modelos, mensaje, tomos, u, get sala() { return sala; }, get estantes() { return estantes; }, get tomo() { return tomo; }, get sitio() { return sitio; }, get mira() { return mira; }, get cambia() { return cambia; }, get t() { return t; }, cabeza };
