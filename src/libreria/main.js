// La librería del lago: el hilo, las manos, las gafas y la página. Los textos están en textos.js.
import '@fontsource/bricolage-grotesque/700.css'; import '@fontsource/bricolage-grotesque/800.css'; import '@fontsource/instrument-sans/400.css'; import '@fontsource/instrument-sans/600.css'; import '../persecucion/estilo.css'; import './estilo.css';
import * as THREE from 'three';
import { rotulo, LETRA } from '../persecucion/piezas.js';
import { ponerVuelta } from '../vuelta.js';
import { Mano } from '../manos.js';
import { V, PI } from './comun.js';
import { crearFuera, OJO, PIE } from './fuera.js';
import { crearSala } from './sala.js';
import { crearLibros, Tomo, Mensaje, partir } from './libro.js';
import { arrancar, pausar, son, ambiente } from './sonido.js';
THREE.ColorManagement.enabled = false;
const $ = (s) => document.querySelector(s), corta = THREE.MathUtils.clamp, renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; $('#escena').append(renderer.domElement);
const xr = renderer.xr; xr.enabled = true; xr.setReferenceSpaceType('local-floor'); xr.setFramebufferScaleFactor(1.15); xr.setFoveation(0.4);
const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(66, 1, 0.05, 120), todo = new THREE.Group(); escena.background = new THREE.Color(0x0a0810); escena.add(todo);
{ const h = new THREE.HemisphereLight(0xfff0e2, 0x8a6a70, 2.1), s = new THREE.DirectionalLight(0xffd9ae, 1.5); s.position.set(0.6, 2, 1.2); escena.add(h, s); }
const u = { t: { value: 0 }, alto: { value: 1000 } }, cabeza = V(0, 1.6, 0), v1 = V(), v2 = V(), v3 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m1 = new THREE.Matrix4(), ARRIBA = V(0, 1, 0);

// ---------- Los dos sitios ----------
const fuera = crearFuera(u), GIRO = -0.19; let sala = null, estantes = null, sitio = 'fuera', cambia = null; // la puerta queda delante de ti
{ const g = fuera.g; g.rotation.y = GIRO; g.position.set(-OJO[0], -PIE, -OJO[2]).applyAxisAngle(ARRIBA, GIRO); todo.add(g); }
const montarSala = () => { if (sala) return; sala = crearSala(u); sala.g.visible = false; todo.add(sala.g); estantes = crearLibros(sala.huecos, sala.g); estantes.pintar(); ponerFoto(sala, 'dentro'); };
const fotos = {}, ponerFoto = (s, n) => { const pon = (t) => { s.foto.uniforms.foto.value = t; s.foto.uniforms.ve.value = 1; }; if (fotos[n]) return pon(fotos[n]); new THREE.TextureLoader().load(`libreria/${n}.jpg`, (t) => { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; fotos[n] = t; pon(t); }, undefined, () => console.warn('Falta la foto ' + n)); }; ponerFoto(fuera, 'fuera');
const tomos = [new Tomo(todo, u), new Tomo(todo, u)], mensaje = new Mensaje(todo), etiqueta = rotulo(1100, 330, 0.7); etiqueta.malla.visible = false; etiqueta.malla.renderOrder = 21; todo.add(etiqueta.malla);
const velo = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 10), new THREE.MeshBasicMaterial({ color: 0x0d0814, side: THREE.BackSide, transparent: true, opacity: 0, depthTest: false, depthWrite: false })); velo.renderOrder = 90; velo.frustumCulled = false; velo.visible = false; escena.add(velo);
let tomo = null, mira = null, puerta = 0, quien = null, sinTocar = 0, t = 0; // tomo: el libro que tienes; quien: la mano que lo lleva
const enPagina = () => document.body.classList.contains('jugando') && !xr.isPresenting;
function ir(n) { if (cambia || n === sitio) return; son.puerta(); soltar(); cambia = { n, s: 0, hecho: false }; }
function poner(n) { if (n === 'dentro') montarSala(); sitio = n; fuera.g.visible = n === 'fuera'; if (sala) sala.g.visible = n === 'dentro'; tomos.forEach((x) => x.soltarYa()); tomo = null; mira = null; mensaje.quitar(); mensaje.u.op.value = 0; quitarHoja(); vista.y = n === 'fuera' ? 0.02 : 0; vista.x = 0; ayuda(); }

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
  const ab = tomo.a; if (xr.isPresenting) { const m = quien, mo = m && modelos[ladoDe[m.fuente?.handedness]]; if (mo?.raiz.visible) { todo.worldToLocal(meta.copy(mo.punta)); const s = m.fuente.handedness === 'left' ? 1 : -1; v1.copy(cabeza).sub(meta).setY(0).normalize(); v2.crossVectors(ARRIBA, v1); meta.addScaledVector(v2, s * (0.11 + ab * 0.05)).y += 0.13 - ab * 0.06; meta.y = Math.min(meta.y, cabeza.y - 0.38 * ab + 0.5 * (1 - ab)); } else if (!m) meta.copy(cabeza).addScaledVector(mirada, 0.5).setY(cabeza.y - 0.32); } else { v1.set(0, 0, -1).applyQuaternion(camara.quaternion); meta.copy(camara.position).addScaledVector(v1, 0.78); v1.set(0, -1, 0).applyQuaternion(camara.quaternion); meta.addScaledVector(v1, ab * (camara.aspect < 1 ? 0.3 : 0.27)); }
  m1.lookAt(cabeza, meta, ARRIBA); giro.setFromRotationMatrix(m1).multiply(q2.setFromAxisAngle(v3.set(1, 0, 0), -0.3 * ab)); return xr.isPresenting ? 0.8 - 0.08 * ab : camara.aspect < 1 ? 0.8 : 0.88;
}

// ---------- Qué se señala ----------
const rayo = new THREE.Raycaster(), caja3 = new THREE.Vector3(), rl = new THREE.Ray();
function buscar(r) { // r: rayo en el mundo
  todo.updateMatrixWorld(true); const s = sitio === 'fuera' ? fuera : sala; if (!s || cambia) return null; let mejor = sitio === 'dentro' ? estantes.apunta(r) : null; rl.copy(r).applyMatrix4(m1.copy(s.g.matrixWorld).invert()); for (const c of s.toca) if (rl.intersectBox(c, caja3)) { const d = caja3.distanceTo(rl.origin); if (!mejor || d < mejor.d) mejor = { puerta: true, d }; } return mejor;
}
function usar(o, m) { if (cambia) return; arrancar(); if (o?.l) { if (!tomo || sinTocar <= 0) coger(o.l, m); return; } if (tomo) { if (sinTocar <= 0 && tomo.estado !== 'viene') soltar(); return; } if (o?.puerta) ir(sitio === 'fuera' ? 'dentro' : 'fuera'); }

// ---------- Manos ----------
const modelos = [new Mano('left'), new Mano('right')], ladoDe = { left: 0, right: 1 }; modelos.forEach((m) => escena.add(m.raiz)); const vuelta = ponerVuelta(escena, renderer);
const pulso = (m, f, s) => m?.fuente?.gamepad?.hapticActuators?.[0]?.pulse?.(f, s)?.catch?.(() => {});
const mandos = [0, 1].map((i) => {
  const m = { ctrl: xr.getController(i), agarre: xr.getControllerGrip(i), dedos: xr.getHand(i), fuente: null, sel: false, o: null, giro: false }; escena.add(m.ctrl, m.agarre, m.dedos);
  m.raya = new THREE.Mesh(new THREE.CylinderGeometry(0.0014, 0.0014, 1, 6).translate(0, 0.5, 0).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe9c8, transparent: true, opacity: 0.55 })); m.raya.visible = false; m.ctrl.add(m.raya); m.punto = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffd08a, depthTest: false, transparent: true })); m.punto.renderOrder = 26; m.punto.visible = false; escena.add(m.punto);
  m.ctrl.addEventListener('connected', (e) => { m.fuente = e.data; m.sel = false; }); m.ctrl.addEventListener('disconnected', () => { if (quien === m) quien = mandos.find((x) => x !== m && x.fuente) || null; m.fuente = null; m.o = null; m.raya.visible = m.punto.visible = false; });
  const toca = () => { m.sel = true; if (m.vuelta) return; const o = m.o; if (o || tomo) pulso(m, 0.4, 35); usar(o, m); }; m.ctrl.addEventListener('selectstart', toca); m.ctrl.addEventListener('selectend', () => { m.sel = false; }); m.ctrl.addEventListener('squeezestart', toca); m.ctrl.addEventListener('squeezeend', () => { m.sel = false; }); return m;
});
function girar(a) { todo.updateMatrixWorld(true); const p = todo.localToWorld(v1.copy(cabeza)); todo.position.sub(p).applyAxisAngle(ARRIBA, a).add(p); todo.rotation.y += a; todo.updateMatrixWorld(true); }
function leerManos(dt) {
  modelos.forEach((m) => { m.raiz.visible = false; }); let nueva = null, pu = false;
  for (const m of mandos) {
    m.raya.visible = m.punto.visible = false; m.o = null; m.vuelta = false; const i = ladoDe[m.fuente?.handedness]; if (i === undefined) continue; const mo = modelos[i], lleva = tomo && quien === m && tomo.estado !== 'viene';
    if (m.fuente.hand) { const J = m.dedos.joints; if (!m.dedos.visible || !J.wrist || !J['index-finger-tip']) continue; mo.raiz.visible = true; mo.seguir(J); }
    else { if (!m.agarre.visible) continue; mo.raiz.visible = true; m.agarre.getWorldQuaternion(q1); v2.set(0, 0.01, 0.06).applyQuaternion(m.ctrl.getWorldQuaternion(q1)).add(m.agarre.getWorldPosition(v1)); mo.postura(lleva ? 'bola' : m.sel ? 'punyo' : 'senyala', v2, q1, dt); const x = m.fuente.gamepad?.axes?.[2] || 0; if (Math.abs(x) > 0.7 && !m.giro) { m.giro = true; girar(x > 0 ? -PI / 6 : PI / 6); if (x > 0) mirada.applyAxisAngle(ARRIBA, -PI / 6); } if (Math.abs(x) < 0.3) m.giro = false; }
    m.ctrl.getWorldPosition(v1); v2.set(0, 0, -1).applyQuaternion(m.ctrl.getWorldQuaternion(q1)); rayo.set(v1, v2); if (vuelta && rayo.ray.distanceToPoint(vuelta.g.position) < 0.12) { m.vuelta = true; continue; }
    const o = (sitio === 'dentro' && !cambia && estantes.cerca(mo.punta)) || buscar(rayo.ray); m.o = o; if (lleva && !o?.l) continue; m.raya.visible = true; m.raya.scale.z = o ? Math.min(o.d, 6) : 0.5; if (o?.l) { m.punto.visible = true; m.punto.position.copy(rayo.ray.direction).multiplyScalar(o.d).add(rayo.ray.origin); if (!nueva || m === quien) nueva = o.l; if (mira !== o.l) pulso(m, 0.15, 12); } if (o?.puerta) pu = true;
  }
  senalar(nueva, pu);
}
function senalar(l, pu) { if (l && l !== mira) son.roza(); mira = l; puerta = pu ? 1 : 0; }
function ponerEtiqueta() { // la pregunta en grande sobre el libro que señalas
  const l = !tomo && !cambia && mira; etiqueta.malla.visible = !!l; if (!l) return; etiqueta.escribir(l.pregunta + document.fonts.check(`700 40px ${LETRA}`), (g, W, H) => { g.font = `700 100px ${LETRA}`; const L = partir(g, l.pregunta, W - 130), al = L.length * 112 + 60, an = Math.max(...L.map((x) => g.measureText(x).width)) + 110; g.fillStyle = 'rgba(36,20,28,.94)'; g.beginPath(); g.roundRect((W - an) / 2, H - al - 4, an, al, 56); g.fill(); g.fillStyle = '#fff2d8'; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((x, i) => g.fillText(x, W / 2, H - al + 30 + 56 + i * 112)); });
  etiqueta.malla.position.copy(l.casa).addScaledVector(l.sal, 0.16); etiqueta.malla.position.y += 0.37; etiqueta.malla.lookAt(todo.localToWorld(v1.copy(cabeza)));
}

// ---------- Bucle ----------
function paso(dt) {
  t += dt; u.t.value = t % 3600; sinTocar -= dt; if (xr.isPresenting) leerManos(dt); ambiente(sitio);
  if (cambia) { const c = cambia; c.s += dt; const s = c.hecho ? 1 - (c.s - 0.15) / 0.9 : c.s / 0.7; velo.material.opacity = corta(s, 0, 1); if (!c.hecho && c.s > 0.75) { poner(c.n); fuera.pintar(xr.isPresenting); c.hecho = true; c.s = 0; } else if (c.hecho && c.s > 1.05) cambia = null; } else velo.material.opacity = 0; velo.visible = velo.material.opacity > 0.003;
  for (const x of tomos) { if (x.estado === 'libre') continue; const tam = x === tomo ? llevar() : 1, l = x.l, q = x.mover(dt, meta, giro, tam); if (q === 'abre' && x === tomo) abrir(l); if (q === 'llega') sinTocar = 0.25; }
  if (tomo && xr.isPresenting && mensaje.meta) colocarMensaje(false, dt); mensaje.mover(dt); estantes?.mover(dt, tomo ? null : mira); ponerEtiqueta();
  for (const s of [fuera, sala]) if (s) { const m = s.aro.material; m.opacity += ((puerta && s.g.visible && !tomo ? 0.3 + 0.08 * Math.sin(t * 3) : s === fuera ? 0.07 + 0.05 * Math.sin(t * 1.6) : 0) - m.opacity) * (1 - Math.exp(-dt * 8)); }
  todo.updateMatrixWorld(true); fuera.foto.uniforms.giro.value = todo.rotation.y + GIRO; if (sala) sala.foto.uniforms.giro.value = todo.rotation.y;
}
let ultimo = 0, colocar = 0, lento = 0; const vista = { x: 0, y: 0 };
function calibrar(pose) { const { position: p, orientation: o } = pose.transform; v1.set(0, 0, -1).applyQuaternion(q1.copy(o)).setY(0).normalize(); todo.rotation.y = Math.atan2(-v1.x, -v1.z); todo.position.set(p.x, 0, p.z); todo.updateMatrixWorld(true); }
renderer.setAnimationLoop((now, cuadro) => {
  const dt = corta((now - ultimo) / 1000 || 0.016, 0.001, 0.05); ultimo = now;
  if (xr.isPresenting && cuadro) { const pose = cuadro.getViewerPose(xr.getReferenceSpace()); if (!pose) return; if (colocar && !--colocar) calibrar(pose); v1.copy(pose.transform.position); velo.position.copy(v1); todo.worldToLocal(cabeza.copy(v1)); mirada.set(0, 0, -1).applyQuaternion(q1.copy(pose.transform.orientation)).applyAxisAngle(ARRIBA, -todo.rotation.y); u.alto.value = xr.getCamera().cameras[0]?.viewport?.w || 1800; lento += ((dt > 0.0175 && dt < 0.05 ? 1 : 0) - lento) * Math.min(1, dt / 2.5); if (lento > 0.5) xr.setFoveation(1); }
  else { if (document.hidden) return; mover(dt); velo.position.copy(camara.position); cabeza.copy(camara.position); mirada.set(0, 0, -1).applyQuaternion(camara.quaternion); }
  if (!window.prueba?.parado) paso(dt); renderer.render(escena, camara);
});

// ---------- La página, sin gafas ----------
const giraHacia = { x: 0, y: 0 };
function mover(dt) { const k = 1 - Math.exp(-dt * 12); giraHacia.x += (vista.x - giraHacia.x) * k; giraHacia.y += (vista.y - giraHacia.y) * k; if (!enPagina()) giraHacia.x = Math.sin(t * 0.12) * 0.05; camara.position.set(0, 1.6, sitio === 'dentro' ? 0.7 : 0); camara.rotation.set(giraHacia.y, giraHacia.x, 0, 'YXZ'); camara.updateMatrixWorld(); }
function medir() { if (xr.isPresenting) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(innerWidth, innerHeight); u.alto.value = renderer.domElement.height; camara.aspect = innerWidth / innerHeight; camara.fov = camara.aspect < 1 ? 78 : 62; camara.updateProjectionMatrix(); } addEventListener('resize', medir); medir();
function ayuda() { const a = $('#ayuda'); a.hidden = !!tomo; a.textContent = sitio === 'fuera' ? 'Toca la cabaña para entrar' : 'Arrastra para mirar alrededor y toca un libro'; }
{ const L = renderer.domElement, raton = new THREE.Vector2(); let abajo = null; const en = (e) => { rayo.setFromCamera(raton.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camara); return buscar(rayo.ray); };
  L.addEventListener('pointerdown', (e) => { if (!enPagina()) return; abajo = { x: e.clientX, y: e.clientY, a: vista.x, b: vista.y, lejos: false }; L.setPointerCapture(e.pointerId); });
  L.addEventListener('pointermove', (e) => { if (!enPagina()) return; if (abajo) { const x = e.clientX - abajo.x, y = e.clientY - abajo.y, k = camara.fov * PI / 180 / innerHeight; if (Math.hypot(x, y) > 10) abajo.lejos = true; if (abajo.lejos) { vista.x = abajo.a + x * k; vista.y = corta(abajo.b + y * k, -0.7, 0.8); } return; } if (e.pointerType === 'mouse') { const o = en(e); senalar(o?.l || null, !!o?.puerta); L.style.cursor = o ? 'pointer' : 'grab'; } });
  const fin = (e) => { const a = abajo; abajo = null; if (!a || a.lejos || e.type === 'pointercancel' || !enPagina()) return; const o = en(e); usar(o, null); if (e.pointerType !== 'mouse') senalar(null, false); }; L.addEventListener('pointerup', fin); L.addEventListener('pointercancel', fin); }
addEventListener('keydown', (e) => { if (!enPagina()) return; if (e.key === 'ArrowLeft') vista.x += 0.35; if (e.key === 'ArrowRight') vista.x -= 0.35; if (e.key === 'Escape') soltar(); });
const portada = () => { document.body.classList.remove('jugando'); cambia = null; poner('fuera'); fuera.pintar(false); };
$('#aqui').addEventListener('click', () => { arrancar(); document.body.classList.add('jugando'); ayuda(); setTimeout(montarSala, 60); }); $('#salir').addEventListener('click', portada);

// ---------- Las gafas ----------
const entrar = $('#gafas'), sin = (x) => { $('#sin').hidden = false; if (x) $('#sin').textContent = x; }; if (navigator.xr?.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then((si) => { if (si) entrar.hidden = false; else sin(); }).catch(() => sin()); else sin();
entrar.addEventListener('click', async () => {
  arrancar(); entrar.disabled = true; try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] }); await document.fonts.load(`700 40px "Bricolage Grotesque"`).catch(() => {}); montarSala();
    s.addEventListener('end', () => { colocar = 0; mandos.forEach((m) => { m.fuente = null; m.raya.visible = m.punto.visible = false; }); modelos.forEach((m) => { m.raiz.visible = false; }); todo.position.set(0, 0, 0); todo.rotation.y = 0; portada(); entrar.disabled = false; setTimeout(medir, 100); }); s.addEventListener('visibilitychange', () => pausar(s.visibilityState !== 'visible'));
    portada(); fuera.pintar(true); colocar = 12; await xr.setSession(s); xr.getReferenceSpace().addEventListener('reset', () => { colocar = 5; });
  } catch (e) { console.warn(e); entrar.disabled = false; sin('No he podido entrar en las gafas. Prueba otra vez.'); }
});
document.addEventListener('visibilitychange', () => { if (!xr.isPresenting) pausar(document.hidden); });
poner('fuera'); fuera.pintar(false); document.fonts.load('700 40px "Bricolage Grotesque"').then(() => { fuera.pintar(xr.isPresenting); sala?.pintar(); estantes?.pintar(); }, () => {});
if (new URLSearchParams(location.search).has('prueba')) window.prueba = { THREE, renderer, escena, camara, todo, xr, fuera, ir, poner, usar, vista, giraHacia, mandos, modelos, mensaje, tomos, u, get sala() { return sala; }, get estantes() { return estantes; }, get tomo() { return tomo; }, get sitio() { return sitio; }, get mira() { return mira; }, get cambia() { return cambia; }, get t() { return t; }, cabeza };
