// Todo lo que solo existe con las gafas puestas: colocar la mesa, las manos, los paneles y los carteles.
import * as J from './juego.js';
import { THREE, vr, scene, escena, renderer, cabeza, R, VR_ESCALA, VR_MESA } from './juego.js';
import { pintarHTML } from './pintor-html.js';
import { Mano } from './manos.js';
import * as Mundo from './mundo.js';
import * as Publico from './publico.js';
import * as Patas from './patas.js';
import * as Galeria from './galeria.js';
import { LUGARES } from './lugares.js';
import { cristal, mover as moverLiquido } from './cristal.js';
import { ponerVuelta } from './vuelta.js';

const $ = (s) => document.querySelector(s);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const xr = renderer.xr;
xr.setReferenceSpaceType('local-floor');
xr.setFramebufferScaleFactor(1.2);
xr.setFoveation(0.6);

// «sala» está en metros y comparte sitio con la mesa: ahí van los paneles y el mueble
const sala = new THREE.Group(); sala.visible = false; escena.add(sala);

// ---------- Mueble y suelo ----------
const RADIO = VR_MESA * VR_ESCALA;
const matPie = new THREE.MeshStandardMaterial({ color: 0x5a3a20, roughness: 0.8 });
const lado = new THREE.Mesh(new THREE.CylinderGeometry(RADIO, RADIO - 0.02, 0.035, 72, 1, true), matPie);
lado.position.y = -0.0178;
const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.4, 20), matPie);
pie.position.y = -0.72;
const bajo = new THREE.Mesh(new THREE.CircleGeometry(RADIO - 0.02, 48).rotateX(Math.PI / 2), matPie);
bajo.position.y = -0.0355;
const mueble = new THREE.Group(); mueble.add(lado, pie, bajo); sala.add(mueble);
function textura(w, h, pintar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pintar(c.getContext('2d'), w, h);
  return new THREE.CanvasTexture(c);
}
const mancha = (paradas) => textura(256, 256, (g, w) => {
  const d = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); paradas.forEach(([p, c]) => d.addColorStop(p, c)); g.fillStyle = d; g.fillRect(0, 0, w, w);
});
vr.cristal = cristal; vr.mezcla = Mundo.mezcla; Patas.avisarAlEscapar(Publico.reirse); Patas.avisarPortero(Publico.portear); vr.mezclado = Publico.resolver;

// Sombras redondas debajo de cada bola
const N_SOM = 16, sombras = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: mancha([[0, 'rgba(0,0,0,.6)'], [0.45, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]) }), N_SOM);
sombras.frustumCulled = false; sombras.visible = false; sombras.renderOrder = -1; scene.add(sombras);
const aux = new THREE.Object3D();
function pintarSombras() {
  let n = 0;
  const poner = (p, r) => {
    if (n >= N_SOM || Math.hypot(p.x, p.z) > VR_MESA) return;
    const alto = Math.max(0, p.y - r), s = Math.max(0, r * 2.7 * (1 - alto / 6));
    aux.position.set(p.x, 0.015, p.z); aux.scale.setScalar(s || 1e-4); aux.updateMatrix(); sombras.setMatrixAt(n++, aux.matrix);
  };
  J.balls.forEach((b) => poner(b.position, R)); poner(J.centerBall.position, J.CR * J.centerBall.scale.x);
  aux.scale.setScalar(1);
  sombras.count = n; sombras.instanceMatrix.needsUpdate = true;
}

// ---------- Paneles ----------
const paneles = [];
function panel(nombre, raiz, visto, sitio, extra = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 2;
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false, toneMapped: false, depthWrite: false }));
  malla.rotation.set(sitio.rx || 0, sitio.ry || 0, 0, 'YXZ'); malla.visible = false; malla.renderOrder = 5;
  const barra = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xeef2f5, transparent: true, opacity: 0.45, fog: false }));
  barra.visible = false; barra.renderOrder = 6; malla.add(barra);
  sala.add(malla);
  const p = { nombre, raiz, visto, sitio, c, tex, malla, barra, sucio: true, mm: 0.0014, ultimo: 0, scroll: 0, zonas: [], w: 1, h: 1, alto: 1, cada: 0, el: null, ...extra };
  const mira = new MutationObserver(() => { p.sucio = true; });
  (extra.observa || [raiz()]).forEach((e) => mira.observe(e, { subtree: true, childList: true, characterData: true, attributes: true }));
  paneles.push(p);
  return p;
}
const abierto = (s) => !$(s).hidden, encendido = (s) => !$(s).classList.contains('off');
const VENTANAS = ['#galBox', '#helpBox', '#endBox', '#collBox', '#intro'];
const ventana = () => VENTANAS.map($).find((e) => !e.hidden);
const jugando = () => !ventana() && $('#partyBar').hidden;
panel('menu', () => ventana()?.firstElementChild, () => !!ventana(), { y: 0.52, z: -0.6 }, { observa: VENTANAS.map($), maximo: 690, mm: 0.0013 });
panel('hud', () => $('.hud'), () => jugando() && !encendido('#breath'), { y: 0.385, z: -0.57 }, { cada: 0.25, mm: 0.0016 });
panel('historia', () => $('.history'), () => jugando() && !encendido('#breath') && J.mode !== 'respiro', { y: 0.2, z: -0.55 }, { mm: 0.0018 });
panel('aviso', () => $('#toast'), () => encendido('#toast') && jugando(), { y: 0.57, z: -0.54 });
panel('relacion', () => $('#relToast'), () => encendido('#relToast'), { y: 0.69, z: -0.54 });
panel('cuaderno', () => $('#notebook'), () => abierto('#notebook') && jugando(), { x: 0.78, y: 0.42, z: -0.2, ry: -0.9 }, { maximo: 600, mm: 0.0013 });
panel('fiesta', () => $('#partyBar'), () => abierto('#partyBar'), { y: 0.42, z: -0.57 });
panel('respirar', () => $('#breath'), () => encendido('#breath') && jugando(), { y: 0.38, z: -0.5 });
panel('pregunta', () => $('#checkin'), () => encendido('#checkin') && jugando(), { y: 0.6, z: -0.52 });
// El color del objetivo tiñe botones de todos los paneles
new MutationObserver(() => paneles.forEach((p) => { p.sucio = true; })).observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });

function colocar(p) {
  const w = p.w * p.mm, h = p.alto * p.mm, s = p.sitio;
  p.malla.scale.set(w, h, 1);
  p.malla.position.set(s.x || 0, Math.max(s.y, h / 2 + 0.05), s.z);
  p.tex.repeat.set(1, p.alto / p.h);
  p.tex.offset.set(0, 1 - (p.scroll + p.alto) / p.h);
  const largo = p.h > p.alto + 1;
  p.barra.visible = largo;
  if (largo) { const f = p.alto / p.h; p.barra.scale.set(0.007 / w, f * 0.94, 1); p.barra.position.set(0.5 + 0.012 / w, 0.47 - f * 0.47 - (p.scroll / p.h) * 0.94, 0.001); }
}
function desplazar(p, d) { p.scroll = Math.max(0, Math.min(p.h - p.alto, p.scroll + d)); colocar(p); }
function actualizarPaneles(t) {
  let pintado = false;
  for (const p of paneles) {
    const v = p.visto();
    p.malla.visible = v && p.pintado === true;
    if (!v) { p.pintado = false; p.sucio = true; continue; }
    if (!p.sucio || pintado || (p.pintado && t - p.ultimo < p.cada)) continue;
    const el = p.raiz(); if (!el) continue;
    const titulo = el.querySelector('[role=tab][aria-selected=true], h2')?.textContent;
    if (p.el !== el || p.titulo !== titulo) { p.el = el; p.titulo = titulo; p.scroll = 0; }
    const q = pintarHTML(el, p.c, 1.6);
    if (q.cambia) p.tex.dispose();
    p.w = q.w; p.h = q.h; p.zonas = q.zonas; p.alto = Math.min(q.h, p.maximo || 4000);
    p.scroll = Math.min(p.scroll, p.h - p.alto);
    p.tex.needsUpdate = true; p.sucio = false; p.ultimo = t; p.pintado = pintado = true;
    colocar(p); p.malla.visible = true;
  }
}
const inv = new THREE.Matrix4(), rayo = new THREE.Ray(), PLANO = new THREE.Plane(V(0, 0, 1), 0), toque = V();
// Qué panel señala un rayo del mundo, y qué botón hay en ese punto
function enPanel(origen, dir) {
  let mejor = null;
  for (const p of paneles) {
    if (!p.malla.visible) continue;
    rayo.origin.copy(origen); rayo.direction.copy(dir); rayo.applyMatrix4(inv.copy(p.malla.matrixWorld).invert());
    if (rayo.origin.z <= 0 || !rayo.intersectPlane(PLANO, toque) || Math.abs(toque.x) > 0.5 || Math.abs(toque.y) > 0.5) continue;
    const punto = p.malla.localToWorld(toque.clone()), d = punto.distanceTo(origen);
    if (mejor && mejor.d < d) continue;
    const x = (toque.x + 0.5) * p.w, y = (0.5 - toque.y) * p.alto + p.scroll;
    const zona = p.zonas.filter((z) => x >= z.x - 8 && x <= z.x + z.w + 8 && y >= z.y - 8 && y <= z.y + z.h + 8).pop();
    if (!zona && p.nombre !== 'menu' && p.nombre !== 'cuaderno') continue; // los marcadores solo se miran: no tapan los botones de detrás
    mejor = { p, x, y, d, zona };
  }
  return mejor;
}
function clic(m, zona) { J.audio(); vibrar(m, 0.5, 35); J.sfx.hover(); zona.el.click(); }

// ---------- Carteles junto a las bolas ----------
function cartel(txt, estilo) {
  const claro = estilo === 'dice', simbolo = { friend: '#ff7a9a', rival: '#ffd24a', protect: '#7fd0ff' }[estilo], px = simbolo ? 74 : 40;
  const c = document.createElement('canvas'), g = c.getContext('2d'), f = `${simbolo ? 800 : 600} ${px}px "Instrument Sans", system-ui, sans-serif`;
  g.font = f;
  const lineas = ['']; txt.split(' ').forEach((w) => { const l = lineas[lineas.length - 1]; if (l && g.measureText(l + ' ' + w).width > 460) lineas.push(w); else lineas[lineas.length - 1] = l ? l + ' ' + w : w; });
  const an = Math.max(...lineas.map((l) => g.measureText(l).width)) + 48, al = lineas.length * px * 1.25 + 24;
  c.width = Math.ceil(an); c.height = Math.ceil(al + 18);
  if (!simbolo) {
    g.fillStyle = claro ? '#ffffff' : 'rgba(27,33,41,.92)'; g.beginPath(); g.roundRect(0, 0, an, al, claro ? 30 : al / 2); g.fill();
    if (claro) { g.beginPath(); g.moveTo(an / 2 - 16, al - 1); g.lineTo(an / 2 + 16, al - 1); g.lineTo(an / 2, al + 17); g.fill(); }
  }
  g.font = f; g.fillStyle = simbolo || (claro ? '#14181d' : '#eef2f5'); g.textAlign = 'center'; g.textBaseline = 'middle';
  lineas.forEach((l, i) => g.fillText(l, an / 2, 12 + px * 1.25 * (i + 0.5)));
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, depthTest: false, fog: false }));
  s.scale.set(c.width * 0.00052, c.height * 0.00052, 1); s.center.set(0.5, 0); s.renderOrder = 8; sala.add(s);
  return s;
}
const puestos = new Map(); // clave → { s, txt }
const sobre = V();
function actualizarCarteles() {
  const vistos = new Set();
  const poner = (clave, bola, txt, estilo, alto) => {
    vistos.add(clave);
    let e = puestos.get(clave);
    if (e && e.txt !== txt) { quitar(clave, e); e = null; }
    if (!e) puestos.set(clave, e = { s: cartel(txt, estilo), txt });
    e.s.position.copy(bola.position).multiplyScalar(VR_ESCALA); e.s.position.y += alto;
  };
  const cabezaBola = (b) => (0.62 * b.scale.y + (b.userData.hat.visible || b.userData.xhat?.visible ? 0.62 : 0.12)) * VR_ESCALA;
  if (J.state === 'playing') {
    if (J.mode === 'deduccion') J.balls.forEach((b) => poner(b, b, b.userData.char.name, 'nombre', cabezaBola(b)));
    else {
      const b = J.drag || manos.map((m) => m.encima).find(Boolean);
      if (b && !J.bubbleList.some((x) => x.ball === b)) poner('nombre', b, J.over && J.drag ? J.drag.userData.char.name + ' + ' + J.over.userData.char.name + ' · suelta para mezclar' : b.userData.char.name + ' · ' + (b.userData.char.name === 'Kiko' && J.kikoOn() && !J.drag ? 'aprieta y suelta: te da una pista' : b.userData.char.kind), 'nombre', cabezaBola(b));
    }
  }
  manos.forEach((m, i) => { const q = m.planeta || m.sobrePlaneta; if (Galeria.abierta && q) { sala.worldToLocal(Galeria.grupo.localToWorld(sobre.copy(q.p))); poner('p' + i, { position: sobre.divideScalar(VR_ESCALA) }, q.name, 'nombre', 0.12); } });
  J.bubbleList.forEach((x) => { const k = x.el.classList; poner(x.el, x.ball, x.el.textContent, k.contains('say') ? 'dice' : [...k].find((c) => c !== 'bub'), cabezaBola(x.ball) + (k.contains('say') ? 0.03 : 0.02)); });
  for (const [k, e] of puestos) if (!vistos.has(k)) quitar(k, e);
}
function quitar(k, e) { sala.remove(e.s); e.s.material.map.dispose(); e.s.material.dispose(); puestos.delete(k); }

// ---------- El viento: hojas que cruzan la mesa ----------
let hojas = [];
const matHoja = ['🍃', '🍂'].map((e) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, map: textura(64, 64, (g) => { g.font = '50px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 32, 36); }) }));
const geoHoja = new THREE.PlaneGeometry(0.035, 0.035);
vr.hojas = () => {
  for (let k = 0; k < 16; k++) {
    const m = new THREE.Mesh(geoHoja, matHoja[k % 4 === 3 ? 1 : 0]); m.visible = false; sala.add(m);
    hojas.push({ m, t: -Math.random() * 2.2, dur: 2.2 + Math.random() * 1.6, y: 0.06 + Math.random() * 0.4, z: -0.45 + Math.random() * 0.75 });
  }
};
function moverHojas(dt) {
  hojas = hojas.filter((h) => {
    h.t += dt; const p = h.t / h.dur;
    if (p >= 1) { sala.remove(h.m); return false; }
    h.m.visible = p > 0; h.m.position.set(-1 + 2 * p, h.y + Math.sin(p * 7) * 0.05, h.z); h.m.rotation.set(p * 5, p * 7, p * 9);
    return true;
  });
}

// ---------- Manos ----------
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v1 = V(), esfera = new THREE.Sphere(), choque = V(), E = new THREE.Euler();
function crearMano(i) {
  const m = { i, fuente: null, bola: null, resto: V(), punto: V(), origen: V(), dir: V(0, 0, -1), pulsados: new Set(), encima: null, ctrl: xr.getController(i), agarre: xr.getControllerGrip(i), dedos: xr.getHand(i), modelos: {} };
  m.linea = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(), V(0, 0, -1)]), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, fog: false }));
  m.linea.visible = false; m.linea.frustumCulled = false; m.linea.renderOrder = 7;
  m.marca = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, depthWrite: false, fog: false }));
  m.marca.visible = false; m.marca.renderOrder = 6; sala.add(m.marca);
  escena.add(m.ctrl, m.agarre, m.dedos, m.linea);
  m.ctrl.addEventListener('connected', (e) => { m.fuente = e.data; });
  m.ctrl.addEventListener('disconnected', () => { m.fuente = null; m.pulsados.clear(); m.encima = null; soltar(m, true); });
  for (const tipo of ['select', 'squeeze']) {
    m.ctrl.addEventListener(tipo + 'start', () => { m.hecho = false; m.pulsados.add(tipo); if (m.pulsados.size === 1) pulsar(m); });
    m.ctrl.addEventListener(tipo, () => { m.hecho = true; }); // solo llega si se ha soltado a propósito, no si se apaga el mando
    m.ctrl.addEventListener(tipo + 'end', () => { m.pulsados.delete(tipo); if (!m.pulsados.size) soltar(m, !m.hecho); });
  }
  return m;
}
const modelos = { left: new Mano('left'), right: new Mano('right') };
escena.add(modelos.left.raiz, modelos.right.raiz);
const manos = [crearMano(0), crearMano(1)];
function vibrar(m, f, ms) { m.fuente?.gamepad?.hapticActuators?.[0]?.pulse?.(f, ms)?.catch?.(() => {}); }

function leer(m, dt) {
  const modelo = m.modelo = modelos[m.fuente.handedness] || modelos.right;
  m.ctrl.getWorldPosition(m.origen); m.ctrl.getWorldQuaternion(q1); m.dir.set(0, 0, -1).applyQuaternion(q1);
  if (m.fuente.hand) {
    m.seguida = m.dedos.visible; modelo.raiz.visible = m.seguida; if (!m.seguida) return;
    modelo.seguir(m.dedos.joints);
    const a = m.dedos.joints['thumb-tip'], b = m.dedos.joints['index-finger-tip'], c = m.dedos.joints['index-finger-phalanx-proximal'];
    if (a && b && c) { m.punto.copy(a.position).add(b.position).multiplyScalar(0.5); m.punto.addScaledVector(v1.copy(m.punto).sub(c.position).normalize(), 0.04); }
    return;
  }
  m.seguida = m.agarre.visible; modelo.raiz.visible = m.seguida; if (!m.seguida) return;
  // La mano sigue la dirección del mando, un poco hacia abajo y con la palma hacia dentro
  const s = m.fuente.handedness === 'left' ? 1 : -1;
  q2.copy(q1).multiply(new THREE.Quaternion().setFromEuler(E.set(-0.3, 0, s * 0.75, 'XYZ')));
  m.agarre.getWorldPosition(v1);
  m.muneca = (m.muneca || V()).set(0, 0.012, 0.07).applyQuaternion(q2).add(v1);
  m.punto.set(-s * 0.008, -0.062, -0.042).applyQuaternion(q2).add(v1);
  const fuerza = Math.max(m.fuente.gamepad?.buttons[0]?.value || 0, m.fuente.gamepad?.buttons[1]?.value || 0);
  modelo.postura(m.bola || m.planeta ? 'bola' : m.ui ? 'senyala' : fuerza > 0.3 ? 'punyo' : (m.encima || m.sobrePlaneta) && !m.lejos ? 'abierta' : 'relajada', m.muneca, q2, dt);
}
function buscar(m) {
  m.encima = null; m.ui = null; m.lejos = 0;
  m.sobrePlaneta = null;
  if (m.bola || m.planeta) return;
  const ui = enPanel(m.origen, m.dir);
  m.ui = ui;
  if (Galeria.abierta) {
    if (ui?.zona) return;
    rayo.origin.copy(m.origen); rayo.direction.copy(m.dir);
    m.sobrePlaneta = Galeria.buscar(m, rayo); if (m.sobrePlaneta) m.ui = null;
    return;
  }
  if (J.state !== 'playing' || ventana()) return;
  let d = (R + 0.6) * VR_ESCALA;
  J.balls.forEach((b) => { b.getWorldPosition(v1); const x = v1.distanceTo(m.punto); if (!J.enMano.has(b) && x < d) { d = x; m.encima = b; } });
  if (m.encima && ui?.zona && d > R * VR_ESCALA * 0.6) m.encima = null; // la bola está cerca, pero lo que se señala es el botón
  if (m.encima) { m.ui = null; return; }
  if (ui?.zona) return; // señalar un botón manda sobre las bolas que haya por el camino
  rayo.origin.copy(m.origen); rayo.direction.copy(m.dir);
  let cerca = ui ? ui.d : 4;
  J.balls.forEach((b) => {
    if (J.enMano.has(b)) return;
    b.getWorldPosition(esfera.center); esfera.radius = R * VR_ESCALA * 1.4;
    if (rayo.intersectSphere(esfera, choque)) { const x = choque.distanceTo(m.origen); if (x < cerca) { cerca = x; m.encima = b; m.lejos = x; } }
  });
  if (m.encima) m.ui = null;
}
function pulsar(m) {
  if (!vr.on || !m.fuente) return;
  buscar(m);
  if (m.ui) { m.agarrado = { p: m.ui.p, y: m.ui.y - m.ui.p.scroll, zona: m.ui.zona, movido: 0 }; return; }
  if (m.sobrePlaneta) { m.planeta = m.sobrePlaneta; m.sobrePlaneta = null; m.lejos = 0; Galeria.coger(m, m.planeta); vibrar(m, 0.4, 40); return; }
  if (!m.encima || J.enMano.has(m.encima)) return;
  const b = m.encima;
  m.resto.copy(b.getWorldPosition(v1)).sub(m.punto);
  if (J.vrCoger(b, b.position)) { m.bola = b; m.desde = performance.now(); m.inicio = m.punto.clone(); m.lejosDe = 0; vibrar(m, 0.35, 35); }
}
function soltar(m, cancelar) {
  if (m.planeta) { m.planeta = null; Galeria.soltar(m); return; }
  const a = m.agarrado; m.agarrado = null;
  if (a) { if (!cancelar && a.zona && a.movido < 45 && a.zona.el.isConnected) clic(m, a.zona); return; }
  if (!m.bola) return;
  const b = m.bola; m.bola = null;
  if (J.vrSoltar(b, performance.now() - m.desde < 1500 && m.lejosDe < 0.06, cancelar)) {
    vibrar(m, 0.7, 110); manos.forEach((x) => { x.bola = null; x.rumor = 1.4; });
  }
}
// Pulsar un botón tocándolo con la yema del índice
function dedazo(m) {
  if (m.bola || !m.modelo?.huesos) return;
  let dentro = null;
  for (const p of paneles) {
    if (!p.malla.visible) continue;
    p.malla.worldToLocal(toque.copy(m.modelo.punta));
    if (Math.abs(toque.x) > 0.5 || Math.abs(toque.y) > 0.5 || Math.abs(toque.z) > 0.06) continue;
    const x = (toque.x + 0.5) * p.w, y = (0.5 - toque.y) * p.alto + p.scroll, zona = p.zonas.filter((z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h).pop();
    if (toque.z > 0.012) m.dedoFuera = p; else if (zona && m.dedoFuera === p) { dentro = zona; m.dedoFuera = null; }
  }
  if (dentro) { m.agarrado = null; clic(m, dentro); }
}
function moverManos(dt) {
  modelos.left.raiz.visible = modelos.right.raiz.visible = false;
  for (const m of manos) {
    m.linea.visible = m.marca.visible = false;
    if (!m.fuente) continue;
    leer(m, dt);
    if (!m.seguida) continue; // si las gafas pierden la mano, la bola espera donde estaba
    if (m.bola && !J.enMano.has(m.bola)) m.bola = null; // el nivel ha terminado con la bola en la mano
    if (m.rumor > 0) { // el remolino de la mezcla se nota en las dos manos y se va apagando
      const tic = Math.ceil(m.rumor / 0.09); m.rumor -= dt;
      if (Math.ceil(m.rumor / 0.09) !== tic) vibrar(m, 0.32 * Math.max(0, m.rumor / 1.4) * (0.6 + 0.4 * Math.sin(m.rumor * 14)), 60);
    }
    const antes = m.encima;
    buscar(m);
    if (m.encima && m.encima !== antes) vibrar(m, 0.15, 15);
    if (m.bola) { m.lejosDe = Math.max(m.lejosDe, m.inicio.distanceTo(m.punto)); m.resto.multiplyScalar(Math.exp(-dt * 16)); m.bola.userData.dragPos.copy(scene.worldToLocal(v1.copy(m.punto).add(m.resto))); }
    dedazo(m);
    if (!m.bola && Publico.tocar(m.punto)) vibrar(m, 0.4, 60);
    if (Galeria.abierta) saltar(m);
    const palanca = m.fuente.gamepad?.axes?.[3] || 0;
    if (m.ui) {
      if (Math.abs(palanca) > 0.2) desplazar(m.ui.p, palanca * dt * 900);
      if (m.agarrado?.p === m.ui.p) { const y = m.ui.y - m.ui.p.scroll, d = m.agarrado.y - y; m.agarrado.movido += Math.abs(d); m.agarrado.y = y; if (m.agarrado.movido > 20) desplazar(m.ui.p, d); }
      const z = m.ui.zona, p = m.ui.p;
      if (z && z.y + z.h > p.scroll && z.y < p.scroll + p.alto) {
        const y1 = Math.max(z.y, p.scroll) - p.scroll, y2 = Math.min(z.y + z.h, p.scroll + p.alto) - p.scroll;
        m.marca.position.set(((z.x + z.w / 2) - p.w / 2) * p.mm, (p.alto / 2 - (y1 + y2) / 2) * p.mm, 0.002).applyQuaternion(p.malla.quaternion).add(p.malla.position);
        m.marca.quaternion.copy(p.malla.quaternion); m.marca.scale.set(z.w * p.mm, (y2 - y1) * p.mm, 1); m.marca.visible = true;
      }
    }
    const largo = m.ui ? m.ui.d : m.lejos;
    if (largo) { m.linea.visible = true; m.linea.position.copy(m.origen); m.linea.quaternion.setFromUnitVectors(v1.set(0, 0, -1), m.dir); m.linea.scale.set(1, 1, largo); }
  }
  J.vrJuntar(manos.some((m) => m.bola && m.bola === J.drag && m.resto.length() > 0.02));
}

// ---------- La galería y el paseo a saltos cortos (con un parpadeo, para no marear) ----------
let base = null;
const paso = V();
function saltar(m) {
  const x = m.fuente.gamepad?.axes?.[2] || 0, y = m.fuente.gamepad?.axes?.[3] || 0;
  if (Math.hypot(x, y) < 0.4) { m.listo = true; return; }
  if (Math.hypot(x, y) < 0.75 || !m.listo || m.ui) return;
  m.listo = false;
  v1.set(0, 0, -1).applyQuaternion(renderer.xr.getCamera().quaternion).setY(0).normalize();
  const dx = -v1.z * x - v1.x * y, dz = v1.x * x - v1.z * y, l = Math.hypot(dx, dz);
  const nx = paso.x + dx / l * 0.7, nz = paso.z + dz / l * 0.7;
  if (Math.hypot(nx, nz) > 2.2) return;
  Mundo.parpadeo(() => { if (!Galeria.abierta) return; sala.position.x += nx - paso.x; sala.position.z += nz - paso.z; paso.set(nx, 0, nz); mudar(); });
}
function mudar() { base ||= xr.getReferenceSpace(); xr.setReferenceSpace(paso.lengthSq() ? base.getOffsetReferenceSpace(new XRRigidTransform({ x: -paso.x, y: 0, z: -paso.z })) : base); }
$('#galBtn').addEventListener('click', () => {
  if (!vr.on) return;
  Galeria.abrir({ x: cabeza.x, z: cabeza.z }, scene.rotation.y); scene.visible = mueble.visible = false; sala.position.set(cabeza.x + Math.sin(scene.rotation.y) * -0.1, scene.position.y + 0.1, cabeza.z + Math.cos(scene.rotation.y) * -0.1);
});
vr.cerrarGaleria = () => {
  manos.forEach((m) => { m.planeta = m.sobrePlaneta = null; });
  Galeria.cerrar(); mueble.visible = true;
  if (vr.on) { if (paso.lengthSq()) { paso.set(0, 0, 0); mudar(); } scene.visible = true; sala.position.copy(scene.position); }
};
// El nombre del sitio al llegar
let rotulo = null;
Mundo.avisarAlLlegar((id) => {
  if (!vr.on || id === 'galeria') return;
  if (rotulo) quitar('', rotulo);
  rotulo = { s: cartel(LUGARES[id].nombre, 'nombre'), t: 4 }; rotulo.s.visible = false; rotulo.s.position.set(0, 0.84, -0.75); rotulo.s.scale.multiplyScalar(2.2);
});
// Si las gafas no llegan a dibujar todo con fluidez, se quita lo que menos se nota
let lento = 0, nivelLigero = 0;
function vigilar(dt) {
  lento += ((dt > 0.0175 && dt < 0.05 ? 1 : 0) - lento) * Math.min(1, dt / 2.5);
  if (lento < 0.5 || nivelLigero > 2) return;
  lento = 0; nivelLigero++;
  if (nivelLigero === 1) xr.setFoveation(1); else if (nivelLigero === 2) Mundo.aligerar(); else Publico.aligerar();
}

// ---------- Colocar la mesa delante de quien juega ----------
let pendiente = 0;
vr.antes = (now, cuadro) => {
  if (!vr.on || !cuadro) return;
  const pose = cuadro.getViewerPose(xr.getReferenceSpace());
  if (!pose) return;
  const { position: p, orientation: o } = pose.transform;
  cabeza.copy(p);
  if (pendiente && !--pendiente) {
    v1.set(0, 0, -1).applyQuaternion(q1.copy(o)).setY(0);
    if (v1.lengthSq() < 0.01) v1.set(0, 0, -1);
    v1.normalize();
    scene.position.set(p.x + v1.x * 0.57, THREE.MathUtils.clamp(p.y - 0.5, 0.35, 1.05), p.z + v1.z * 0.57);
    scene.rotation.y = Math.atan2(-v1.x, -v1.z); scene.scale.setScalar(VR_ESCALA);
    if (!Galeria.abierta) sala.position.copy(scene.position);
    sala.rotation.copy(scene.rotation);
    scene.visible = !Galeria.abierta; sala.visible = true;
  }
  scene.updateMatrixWorld(); sala.updateMatrixWorld();
};
vr.despues = (dt, t) => {
  if (!vr.on) return;
  Mundo.mover(dt, t, scene.position, scene.rotation.y, cabeza);
  Patas.mover(dt, t, manos, scene.visible && sala.visible);
  Publico.mover(dt, t, scene.visible && sala.visible);
  Galeria.mover(dt, t, manos.map((m) => m.sobrePlaneta));
  if (rotulo) rotulo.s.visible = jugando();
  if (rotulo?.s.visible && (rotulo.t -= dt) < 1) { rotulo.s.material.opacity = Math.max(0, rotulo.t); if (rotulo.t <= 0) { quitar('', rotulo); rotulo = null; } }
  if (!pendiente) vigilar(dt);
  J.balls.forEach((b) => moverLiquido(b, dt, J.reduceMotion));
  if (sala.visible) { moverManos(dt); actualizarPaneles(t); actualizarCarteles(); moverHojas(dt); pintarSombras(); }
};

ponerVuelta(J.escena, renderer);

// ---------- Entrar y salir ----------
const boton = $('#vrBtn');
boton.addEventListener('click', async () => {
  J.audio(); J.updateMusic();
  boton.disabled = true;
  try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] });
    await Promise.allSettled(['500', '700', '800'].map((w) => document.fonts.load(w + ' 20px "Bricolage Grotesque"')).concat(['400', '500', '600'].map((w) => document.fonts.load(w + ' 20px "Instrument Sans"')), document.fonts.load('500 20px "JetBrains Mono"')));
    J.vrCambiar(true);
    scene.visible = false; Mundo.mundo.visible = sombras.visible = true; Mundo.empezar(); pendiente = 15;
    paneles.forEach((p) => { p.sucio = true; p.pintado = false; });
    s.addEventListener('end', salir);
    s.addEventListener('visibilitychange', () => { if (J.actx) s.visibilityState === 'hidden' ? J.actx.suspend() : J.actx.resume(); });
    base = null; paso.set(0, 0, 0);
    await xr.setSession(s);
    xr.getReferenceSpace().addEventListener('reset', () => { pendiente = 5; });
  } catch (e) {
    if (vr.on) salir();
    boton.querySelector('span').textContent = 'No se ha podido entrar (' + e.name + '). Cierra otras apps de las gafas y prueba otra vez.';
  }
  boton.disabled = false;
});
function salir() {
  if (Galeria.abierta) vr.cerrarGaleria();
  Publico.vaciar(); Patas.mover(0, 0, manos, false);
  manos.forEach((m) => { m.pulsados.clear(); m.agarrado = null; m.bola = null; m.linea.visible = false; });
  modelos.left.raiz.visible = modelos.right.raiz.visible = false;
  sala.visible = Mundo.mundo.visible = sombras.visible = false; scene.visible = true;
  for (const [k, e] of puestos) quitar(k, e);
  setTimeout(() => J.vrCambiar(false));
}
const movil = /Android|iPhone|iPad/i.test(navigator.userAgent) && !/OculusBrowser|Quest/i.test(navigator.userAgent);
if (!movil) navigator.xr?.isSessionSupported('immersive-vr').then((si) => { boton.hidden = !si; }, () => {});

if (new URLSearchParams(location.search).has('prueba')) window.prueba = { J, Mundo, Publico, Patas, Galeria, manos, paneles, sala, scene, renderer, modelos };
