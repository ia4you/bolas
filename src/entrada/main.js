// La entrada con gafas: caminas por la galería, señalas o tocas una burbuja y te rodea hasta que empieza el juego.
import '@fontsource/bricolage-grotesque/700.css'; import '@fontsource/bricolage-grotesque/800.css'; import '@fontsource/instrument-sans/400.css'; import '@fontsource/instrument-sans/600.css'; import './estilo.css';
import * as THREE from 'three';
import * as G from './mundo.js';
import * as Puente from './puente.js';
import * as Bo from '../persecucion/bolas.js';
import { rotulo, bocadillo } from '../persecucion/piezas.js';
import { Mano } from '../manos.js';
import { arrancar, audio, tono, pausar as pausarSonido } from '../fitness/musica.js';

const { V, corta, escena, JUEGOS, R } = G, $ = (s) => document.querySelector(s);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; $('#escena').append(renderer.domElement);
const xr = renderer.xr; xr.enabled = true; xr.setReferenceSpaceType('local-floor'); xr.setFramebufferScaleFactor(1.15); xr.setFoveation(0.6);
const camara = new THREE.PerspectiveCamera(70, 1, 0.05, 900), yo = new THREE.Group(); yo.add(camara); escena.add(yo); // yo: el trozo de galería que ocupa tu habitación
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const v1 = V(), v2 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), ARRIBA = V(0, 1, 0), cabeza = V(0, 1.6, 0); // cabeza: en el mundo
const suena = { pasa: () => { const a = audio(); if (a) tono(a.salida, 620, 740, a.t, 0.07, 0.1); }, abre: () => { const a = audio(); if (!a) return; [0, 4, 7, 12, 16].forEach((n, i) => tono(a.salida, 330 * 2 ** (n / 12), 330 * 2 ** (n / 12), a.t + i * 0.08, 0.5, 0.13, 'triangle')); tono(a.salida, 160, 520, a.t, 0.8, 0.12); }, vuelve: () => { const a = audio(); if (a) [12, 7, 4, 0].forEach((n, i) => tono(a.salida, 330 * 2 ** (n / 12), 330 * 2 ** (n / 12), a.t + i * 0.08, 0.45, 0.12, 'triangle')); }, paso: () => { const a = audio(); if (a) tono(a.salida, 240, 170, a.t, 0.09, 0.05); } };

// ---------- La bola que te guía ----------
const guia = Bo.crear(false, 3); guia.g.scale.setScalar(0.5); escena.add(guia.g); const dice = rotulo(1000, 320, 0.95); escena.add(dice.malla); let frase = '', callaA = 0;
const decir = (x, seg = 7) => { frase = x; callaA = t + seg; dice.escribir(x, (g, w, h) => bocadillo(g, w, h, x, { tam: 62 })); };
function moverGuia(dt) {
  guia.g.visible = G.suelo.visible; const z = Math.max(cabeza.z - 2.6, G.FIN + 0.4), x = G.curva(z) - 0.1, dx = x - guia.g.position.x, dz = z - guia.g.position.z, l = Math.hypot(dx, dz), v = Math.min(l * 2.2, 3.2); const anda = l > 0.12;
  if (anda) { guia.g.position.x += dx / l * v * dt; guia.g.position.z += dz / l * v * dt; } const mira = anda && v > 0.6 ? Math.atan2(dx, dz) : Math.atan2(cabeza.x - guia.g.position.x, cabeza.z - guia.g.position.z), d = Math.atan2(Math.sin(mira - guia.g.rotation.y), Math.cos(mira - guia.g.rotation.y)); guia.g.rotation.y += d * Math.min(1, dt * 6);
  Bo.correr(guia, anda ? t : 0, 12, anda ? 0.12 : 0.02); dice.malla.visible = t < callaA && xr.isPresenting && !abierto; if (dice.malla.visible) { dice.malla.position.copy(guia.g.position).setY(1.08); dice.malla.lookAt(cabeza); }
}

// ---------- Manos y mandos ----------
const modelos = [new Mano('left'), new Mano('right')], ladoDe = { left: 0, right: 1 }; modelos.forEach((m) => yo.add(m.raiz));
const mandos = [0, 1].map((i) => { const m = { ctrl: xr.getController(i), agarre: xr.getControllerGrip(i), dedos: xr.getHand(i), fuente: null, listo: true }; yo.add(m.ctrl, m.agarre, m.dedos);
  m.raya = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0015, 1, 6).translate(0, 0.5, 0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false })); m.raya.visible = false; m.raya.renderOrder = 14; m.ctrl.add(m.raya);
  m.ctrl.addEventListener('connected', (e) => { m.fuente = e.data; }); m.ctrl.addEventListener('disconnected', () => { m.fuente = null; m.raya.visible = false; });
  m.ctrl.addEventListener('selectstart', () => { arrancar(); if (abierto) return; const p = apunta(m); if (p?.j) entrar(p.j, m); else if (p?.suelo) { meta = p.suelo.clone(); suena.paso(); } }); return m; });
const vibra = (m, f, ms) => m?.fuente?.gamepad?.hapticActuators?.[0]?.pulse?.(f, ms)?.catch?.(() => {});
const rayo = new THREE.Raycaster(), plano = new THREE.Plane(ARRIBA, 0), corte = V(), pompas = JUEGOS.map((j) => j.pompa), aro = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.26, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false })); aro.visible = false; aro.renderOrder = 2; escena.add(aro);
function apunta(m) {
  m.ctrl.getWorldPosition(v1); v2.set(0, 0, -1).applyQuaternion(m.ctrl.getWorldQuaternion(q1)); rayo.set(v1, v2); const h = rayo.intersectObjects(pompas, false)[0]; if (h && h.distance < 30) return { j: h.object.userData.juego, d: h.distance };
  if (v2.y < -0.05 && rayo.ray.intersectPlane(plano, corte) && corte.distanceTo(v1) < 14) { const s = enCamino(corte); if (Math.hypot(s.x - corte.x, s.z - corte.z) < 0.6) return { suelo: s, d: corte.distanceTo(v1) }; } return null;
}
const enCamino = (p) => { const z = corta(p.z, G.FIN, G.PRINCIPIO); return V(corta(p.x, G.curva(z) - 0.95, G.curva(z) + 0.95), 0, z); };
let sobre = null, meta = null, giroListo = true, anda = 0, zancada = 0;
function leerManos(dt) {
  modelos.forEach((m) => { m.raiz.visible = false; }); aro.visible = false; let nuevo = null, mx = 0, my = 0, gx = 0;
  for (const m of mandos) {
    m.raya.visible = false; const i = ladoDe[m.fuente?.handedness]; if (i === undefined) continue; const mo = modelos[i];
    if (m.fuente.hand) { const J = m.dedos.joints; if (!m.dedos.visible || !J.wrist) continue; mo.raiz.visible = true; mo.seguir(J); } else { if (!m.agarre.visible) continue; mo.raiz.visible = true; q1.copy(m.ctrl.quaternion); mo.postura('senyala', v1.set(0, 0.01, 0.06).applyQuaternion(q1).add(m.agarre.position), q1, dt); const e = m.fuente.gamepad?.axes || [], x = e[2] || 0, y = e[3] || 0; if (Math.abs(y) > 0.35) my += y; if (i && Math.abs(x) > Math.abs(y)) gx = x; else if (!i && Math.abs(x) > 0.35) mx += x; }
    if (abierto) continue;
    // tocar una burbuja con el dedo
    yo.localToWorld(v2.copy(mo.punta)); const toca = mo.huesos && JUEGOS.find((j) => v2.distanceTo(j.g.position) < R * j.g.scale.x + 0.02); if (toca && m.fuera) { nuevo = toca; entrar(toca, m); continue; } m.fuera = !toca;
    const p = apunta(m); m.raya.visible = m.ctrl.visible; m.raya.scale.z = p ? p.d : 1.2; if (p?.j) { nuevo = p.j; if (p.j !== m.sobre) { vibra(m, 0.25, 25); suena.pasa(); } } m.sobre = p?.j || null; if (p?.suelo && !nuevo) { aro.visible = true; aro.position.copy(p.suelo).setY(0.012); }
  }
  sobre = nuevo; if (abierto) return;
  // caminar: con la palanca hacia donde miras, o deslizándote al sitio que has señalado
  const l = Math.hypot(mx, my), de = v1.copy(cabeza); if (l > 0.15) { meta = null; anda += (Math.min(1, l) * 2.3 - anda) * Math.min(1, dt * 8); camara.getWorldQuaternion(q1); v2.set(0, 0, -1).applyQuaternion(q1).setY(0).normalize(); const dx = -v2.z * mx - v2.x * my, dz = v2.x * mx - v2.z * my, n = Math.hypot(dx, dz) || 1; de.x += dx / n * anda * dt; de.z += dz / n * anda * dt; llevar(enCamino(de)); }
  else if (meta) { const dx = meta.x - cabeza.x, dz = meta.z - cabeza.z, d = Math.hypot(dx, dz); if (d < 0.05) { meta = null; anda = 0; } else { anda += (Math.min(3.4, d * 3) - anda) * Math.min(1, dt * 6); const k = Math.min(1, anda * dt / d); mudar(dx * k, dz * k); } } else anda = 0;
  if (anda > 0.3 && (zancada += anda * dt) > 0.8) { zancada = 0; suena.paso(); }
  if (Math.abs(gx) < 0.35) giroListo = true; else if (giroListo && Math.abs(gx) > 0.7) { giroListo = false; girar(-Math.sign(gx) * Math.PI / 6); }
}
// Mover y girar tu habitación dentro de la galería, siempre alrededor de tu cabeza
function mudar(dx, dz) { yo.position.x += dx; yo.position.z += dz; cabeza.x += dx; cabeza.z += dz; }
const llevar = (p) => mudar(p.x - cabeza.x, p.z - cabeza.z);
function girar(a) { yo.position.sub(cabeza).applyAxisAngle(ARRIBA, a).add(cabeza); yo.rotation.y += a; yo.updateMatrixWorld(true); }

// ---------- Entrar en un juego y volver ----------
let abierto = null, abre = 0, sentido = 1; const cargando = rotulo(900, 260, 0.9); cargando.malla.visible = false; escena.add(cargando.malla);
const puntos = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshBasicMaterial({ color: [0xff6f5e, 0xffc93d, 0x35c9bd, 0xa27bff, 0xff7eb6][i] })); m.visible = false; escena.add(m); return m; });
const frente = V();
async function entrar(j, m) {
  if (abierto || !xr.isPresenting) return; vibra(m, 0.7, 90); suena.abre(); abierto = j; abre = 0; sentido = 1; meta = null; camara.getWorldQuaternion(q2); frente.set(0, 0, -1).applyQuaternion(q2).setY(0).normalize();
  cargando.escribir(j.n, (g, w, h) => bocadillo(g, w, h, j.n, { fondo: '#14122e', tinta: '#ffffff', tam: 84 }));
  try { await new Promise((r) => setTimeout(r, quieto ? 0 : 900)); await Puente.abrir(j.url, { suelta: () => { modelos.forEach((q) => { q.raiz.visible = false; }); renderer.setAnimationLoop(null); pausarSonido(true); } }); }
  catch (e) {
    console.warn(e); if (e.fuera) return;
    // el juego no ha podido dibujar aquí dentro: se abre en su propia página, y allí se entra con un toque
    Puente.cerrar(); location.href = j.url;
  }
}
let pintados = 0;
window.galeria = { async volver() {
  pausarSonido(false); sentido = -1; abre = 1; const casa = () => { Puente.cerrar(); location.href = '/'; }; pintados = 0;
  try { if (!await Puente.volver(renderer, bucle)) return; } catch (e) { console.warn(e); casa(); return; }
  suena.vuelve(); decir('¿A qué jugamos ahora?', 5);
  // si la galería no consigue volver a dibujar, se sale a la portada en vez de quedarse a oscuras
  const mira = (veces) => setTimeout(() => { const x = xr.getSession(); if (pintados > 2 || !x) return; if (x.visibilityState !== 'visible') mira(veces); else if (veces) mira(veces - 1); else casa(); }, 1500); mira(3);
} };
function moverEntrada(dt) {
  if (abierto) { abre = corta(abre + sentido * dt / (quieto ? 0.2 : 0.95), 0, 1); if (sentido < 0 && abre <= 0) abierto = null; }
  const ve = !!abierto && sentido > 0 && abre > 0.75; cargando.malla.visible = ve; if (ve) { cargando.malla.position.copy(cabeza).addScaledVector(frente, 1.9).add(v1.set(0, 0.1, 0)); cargando.malla.lookAt(cabeza); }
  puntos.forEach((p, i) => { p.visible = ve; if (ve) { v1.crossVectors(frente, ARRIBA); p.position.copy(cabeza).addScaledVector(frente, 1.9).addScaledVector(v1, (i - 2) * 0.13).add(v2.set(0, -0.2 + 0.05 * Math.max(0, Math.sin(t * 5 - i * 0.7)), 0)); } });
}

// ---------- Bucle ----------
let t = 0, ultimo = 0, colocar = 0, lento = 0;
// Al entrar, tu cabeza queda al principio del camino mirando a los juegos, estés de pie o en una silla
function calibrar(p, o) { q1.copy(o); v1.set(0, 0, -1).applyQuaternion(q1).setY(0).normalize(); const a = Math.atan2(-v1.x, -v1.z), c = nuevoSitio ? V(0, 0, 1.1) : V(cabeza.x, 0, cabeza.z); nuevoSitio = false; yo.rotation.set(0, -a, 0); v2.set(p.x, 0, p.z).applyAxisAngle(ARRIBA, -a); yo.position.set(c.x - v2.x, corta(1.6 - p.y, 0, 0.55), c.z - v2.z); yo.updateMatrixWorld(true); }
let nuevoSitio = true;
function paso(dt) { t += dt; if (xr.isPresenting) leerManos(dt); G.mover(dt, quieto ? 0 : t, { sobre, abierto, a: abre, cabeza, dentro: xr.isPresenting }); moverGuia(dt); moverEntrada(dt); G.cielo.position.copy(cabeza); }
function bucle(now, cuadro) {
  const dt = corta((now - ultimo) / 1000 || 0.016, 0.001, 0.05); ultimo = now;
  if (xr.isPresenting && cuadro) { const pose = cuadro.getViewerPose(xr.getReferenceSpace()); if (!pose) return; const { position: p, orientation: o } = pose.transform; if (colocar && !--colocar) calibrar(p, o); yo.updateMatrixWorld(true); yo.localToWorld(cabeza.copy(p)); lento += ((dt > 0.0175 && dt < 0.05 ? 1 : 0) - lento) * Math.min(1, dt / 2.5); if (lento > 0.5) xr.setFoveation(1); }
  else { if (document.hidden) return; const a = quieto ? 0 : t * 0.12; camara.position.set(0.2 * Math.sin(a), 1.75, 1.6); camara.lookAt(0.3 + 0.5 * Math.sin(a * 0.7), camara.aspect < 1 ? 1.1 : 1.45, -9); camara.updateMatrixWorld(); if (!abierto) camara.getWorldPosition(cabeza); else camara.getWorldPosition(cabeza); }
  paso(dt); renderer.render(escena, camara); if (xr.isPresenting) pintados++;
}
function medir() { if (xr.isPresenting || Puente.enJuego()) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(innerWidth, innerHeight); camara.aspect = innerWidth / innerHeight; camara.fov = camara.aspect < 1 ? 86 : 66; camara.updateProjectionMatrix(); } addEventListener('resize', medir); medir();

// ---------- Entrar con las gafas ----------
const boton = $('#gafas'), nota = $('#nota'); let pidiendo = false;
async function ponerGafas(solo) {
  if (pidiendo || xr.isPresenting) return; pidiendo = true; try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] }); arrancar();
    Puente.adoptar(s, { fin: () => { abierto = null; abre = 0; nuevoSitio = true; yo.position.set(0, 0, 0); yo.rotation.set(0, 0, 0); modelos.forEach((m) => { m.raiz.visible = false; }); mandos.forEach((m) => { m.fuente = null; m.raya.visible = false; }); aro.visible = false; sobre = null; document.body.classList.remove('dentro'); renderer.setAnimationLoop(bucle); setTimeout(medir, 100); } });
    colocar = 12; nuevoSitio = true; document.body.classList.add('dentro'); await xr.setSession(s); decir('¡Hola! A tu izquierda, lo nuevo: La librería del lago. Señala un juego y aprieta, o camina con la palanca', 14);
  } catch (e) { if (!solo) { console.warn(e); nota.textContent = 'No he podido entrar en las gafas. Prueba otra vez.'; } } pidiendo = false;
}
xr.addEventListener('sessionstart', () => { xr.getReferenceSpace().addEventListener('reset', () => { colocar = 5; }); xr.getSession().addEventListener('visibilitychange', () => pausarSonido(xr.getSession()?.visibilityState === 'hidden')); });
// Los móviles también dicen que tienen VR (las gafas de cartón), pero la galería es solo para las gafas de verdad
const movil = /Android|iPhone|iPad/i.test(navigator.userAgent) && !/OculusBrowser|Quest/i.test(navigator.userAgent);
const hay = (!movil && navigator.xr?.isSessionSupported ? navigator.xr.isSessionSupported('immersive-vr') : Promise.resolve(false)).catch(() => false);
boton.addEventListener('click', async () => { if (await hay) ponerGafas(); else nota.textContent = `Para acceder, abre ${location.host} en el navegador de tus gafas de realidad virtual.`; });
guia.g.position.set(0.4, 0, -2.2); renderer.setAnimationLoop(bucle); const listo = hay.then((si) => { if (!si) return; const l = G.llenar(); l.then(() => renderer.compileAsync(escena, camara)).catch(() => {}); ponerGafas(true); return l; });
if (new URLSearchParams(location.search).has('prueba')) window.prueba = { G, THREE, renderer, escena, camara, yo, cabeza, mandos, modelos, Puente, listo, entrar, paso, llevar, get abierto() { return abierto; }, get abre() { return abre; }, get sobre() { return sobre; } };
