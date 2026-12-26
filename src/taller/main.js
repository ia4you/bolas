// El taller de personajes: lo que has elegido, las manos, el panel y el bucle. La habitación está en sala.js y el personaje en persona.js.
import '@fontsource/bricolage-grotesque/700.css'; import '@fontsource/bricolage-grotesque/800.css'; import '@fontsource/instrument-sans/400.css'; import '@fontsource/instrument-sans/600.css'; import '../persecucion/estilo.css'; import './estilo.css';
import * as S from './sala.js';
import * as Per from './persona.js';
import { Mano } from '../manos.js';
import { son, arrancar, pausar as pausarSonido, pasoMusica, volumenMusica } from './sonido.js';
const { THREE, V, PI, corta, suave, todo, alcance, escena, camara, renderer, xr, rotulo, bocadillo, LETRA, cosas, CENTRO } = S, $ = (s) => document.querySelector(s), de = (l) => l[Math.floor(Math.random() * l.length)];
$('#escena').append(renderer.domElement);

// ---------- Tu personaje: lo que eliges se guarda solo ----------
const PIELES = [0xfbd9c0, 0xf0bf98, 0xe0a67c, 0xc98a5e, 0x9a6040, 0x6f4430], IRIS = [0x3fa06a, 0x4f8fd0, 0x7a4a26, 0x8a8f9c, 0x9a6cf0, 0xd08a2e];
const DE_SERIE = { pelo: 'melena', ropa: 'sudadera', pestanas: true, gafas: false, ojos: 0.5, nariz: 0.5, cara: 0.5, rubor: 0.45, voz: 0.6, alto: 1.62, colores: { piel: 0xf0bf98, pelo: 0x6a3c24, tela: 0xff7a5c, tela2: 0xfbf8f0, pantalon: 0x3a4a7a, zapato: 0xffc22e, iris: 0x3fa06a } };
const leido = (() => { try { return JSON.parse(localStorage.getItem('taller')) || {}; } catch { return {}; } })(), yo = { ...DE_SERIE, ...leido, colores: { ...DE_SERIE.colores, ...leido.colores } };
if (!S.PELOS.some((p) => p[0] === yo.pelo)) yo.pelo = DE_SERIE.pelo; if (!S.ROPAS.some((p) => p[0] === yo.ropa)) yo.ropa = DE_SERIE.ropa;
let guardarEn = 0; const guardar = () => { guardarEn = t + 0.5; }, guardarYa = () => { guardarEn = 0; try { localStorage.setItem('taller', JSON.stringify(yo)); } catch { /* sin guardar */ } };
let t = 0, per = null, postura = 'quieto', desde = 0, hasta = 0, dicho = { hasta: 0, habla: 0 }, relojM = 0, pasoM = 0;
const peana = new THREE.Group(); peana.position.copy(CENTRO); todo.add(peana); let escala = 0;
const cabeza = V(0, 1.6, 0), v1 = V(), v2 = V(), v3 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();

const globo = rotulo(860, 220, 0.62); todo.add(globo.malla); globo.malla.visible = false;
function decir(x, seg = 2.6) { dicho = { x, hasta: t + seg, habla: t + Math.min(1.6, x.length * 0.055) }; globo.escribir(x, (g, w, h) => bocadillo(g, w, h, x, { tam: 60 })); son.habla(corta(Math.round(x.length / 3.4), 2, 11), yo.voz); }
function posar(n, seg = Infinity) { postura = n; desde = t; hasta = t + seg; if (n === 'flota') son.flota(); if (n === 'baila') { relojM = 0; pasoM = 0; } pintarPanel(); }
const FRASES = { pelo: ['¡Qué pelo tan chulo!', '¿Me queda bien?', '¡Me encanta!'], ropa: ['¡Mira qué bien me queda!', '¡Ropa nueva!', '¿A que me sienta bien?'], color: ['¡Me encanta este color!', '¡Qué color más bonito!', '¡Guau!'], saluda: ['¡Hola!', '¡Hola! ¿Qué me pongo hoy?'], baila: ['¡A bailar!', '¡Me encanta esta canción!'], flota: ['¡Estoy flotando!', '¡Uy, que me voy!'], sorpresa: ['¡Anda!', '¡No me lo esperaba!'], azar: ['¡Vaya cambio!', '¡Sorpresa!'], voz: ['Hablo así', '¿Así te gusta?'] };
const ocupado = () => postura === 'baila' || postura === 'flota';
function aplicarForma() { Per.dar(per, { ojos: 0.78 + yo.ojos * 0.44, nariz: -0.45 + yo.nariz * 0.95, cara: -0.13 + yo.cara * 0.26 }); }
const aplicarRubor = () => { per.material.userData.u.rubor.value = yo.rubor * 0.95; };
function poner(tipo, id, celebra = true) { // pelo o ropa
  yo[tipo] = id; guardar(); refrescar(); Per.vestir(per, tipo, (tipo === 'pelo' ? 'pelo-' : 'ropa-') + id).then((si) => { if (!si) return; salpica(tipo === 'pelo' ? 0.93 : 0.62, null); if (!celebra) return; son.pone(); decir(de(FRASES[tipo])); if (!ocupado()) posar(tipo === 'ropa' ? 'luce' : 'contento', tipo === 'ropa' ? 2.3 : 1.4); }).catch(() => decir('No he podido traerlo. Prueba otra vez.'));
}
const quitar = (que, si) => { yo[que] = si; guardar(); refrescar(); Per.vestir(per, que, si ? que : null).catch(() => {}); };
function pintar(zona, color, celebra = true) { yo.colores[zona] = color; guardar(); refrescar(); Per.tenir(per, zona, color); if (celebra) { son.pinta(); salpica({ pelo: 0.93, piel: 0.86, iris: 0.88, tela: 0.65, tela2: 0.6, pantalon: 0.35, zapato: 0.06 }[zona], color); decir(de(FRASES.color)); if (!ocupado()) posar('contento', 1.2); } }
function azar() {
  const c = () => de(S.COLORES)[1]; Object.assign(yo, { ojos: Math.random(), nariz: Math.random() * 0.8, cara: Math.random(), rubor: Math.random(), voz: Math.random(), alto: 1.25 + Math.random() * 0.6, pestanas: Math.random() < 0.5, gafas: Math.random() < 0.3 }); yo.colores = { piel: de(PIELES), iris: de(IRIS), pelo: c(), tela: c(), tela2: c(), pantalon: c(), zapato: c() };
  for (const z in yo.colores) Per.tenir(per, z, yo.colores[z]); aplicarForma(); aplicarRubor(); quitar('pestanas', yo.pestanas); quitar('gafas', yo.gafas); poner('pelo', de(S.PELOS)[0], false); poner('ropa', de(S.ROPAS)[0], false); son.pone(); decir(de(FRASES.azar)); posar('sorpresa', 1.8);
}
function hacer(n) { if (postura === n && ocupado()) return posar('quieto'); decir(de(FRASES[n])); posar(n, { saluda: 2.4, sorpresa: 2.2 }[n]); }

// ---------- Chispas ----------
const N = 60, chispas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.014, 8, 6), new THREE.MeshBasicMaterial(), N), gotas = Array.from({ length: N }, () => ({ p: V(), v: V(), vida: 0 })), mz = new THREE.Matrix4(), kc = new THREE.Color(); chispas.frustumCulled = false; todo.add(chispas); let gota = 0;
for (let i = 0; i < N; i++) { chispas.setMatrixAt(i, mz.makeScale(0, 0, 0)); chispas.setColorAt(i, kc); }
function salpica(alto, color) { for (let i = 0; i < 22; i++) { const g = gotas[gota], a = Math.random() * PI * 2; g.p.set(Math.sin(a) * 0.13, alto * yo.alto, Math.cos(a) * 0.13).add(CENTRO); g.v.set(Math.sin(a), 0.6 + Math.random(), Math.cos(a)).multiplyScalar(0.5 + Math.random() * 0.5); g.vida = 0.7 + Math.random() * 0.3; chispas.setColorAt(gota, kc.set(color ?? de(S.COLORES)[1])); gota = (gota + 1) % N; } chispas.instanceColor.needsUpdate = true; }
function moverChispas(dt) { let hay = false; gotas.forEach((g, i) => { if (g.vida <= 0) return; hay = true; g.vida -= dt; g.v.y -= 2.4 * dt; g.p.addScaledVector(g.v, dt); const e = Math.max(0, Math.min(1, g.vida * 2.5)); chispas.setMatrixAt(i, mz.makeScale(e, e, e).setPosition(g.p)); }); if (hay) chispas.instanceMatrix.needsUpdate = true; chispas.visible = hay; }

// ---------- El panel de la cara ----------
const AN = 900, AL = 1130, MET = 0.44, panel = rotulo(AN, AL, MET); panel.malla.position.set(0.5, -0.12, -0.42); alcance.add(panel.malla); panel.malla.renderOrder = 5;
const hex = (c) => '#' + c.toString(16).padStart(6, '0'), controles = [];
const DESLIZA = [['ojos', 'Ojos', '#22c7c0'], ['nariz', 'Nariz', '#ff8a3a'], ['cara', 'Cara', '#9a6cf0'], ['rubor', 'Mejillas', '#ff8fc4'], ['voz', 'Voz', '#57cf8a']];
DESLIZA.forEach(([k, n, c], i) => controles.push({ tipo: 'desliza', k, n, c, x: 300, y: 118 + i * 88, w: 520, h: 84 }));
PIELES.forEach((c, i) => controles.push({ tipo: 'color', zona: 'piel', c, x: 270 + i * 98, y: 562, w: 96, h: 92 })); IRIS.forEach((c, i) => controles.push({ tipo: 'color', zona: 'iris', c, x: 270 + i * 98, y: 660, w: 96, h: 92 }));
[['pestanas', 'Pestañas'], ['gafas', 'Gafas']].forEach(([k, n], i) => controles.push({ tipo: 'si', k, n, x: 50 + i * 405, y: 768, w: 395, h: 88 }));
[['saluda', 'Saluda'], ['baila', 'Baila'], ['flota', 'Flota'], ['sorpresa', 'Susto']].forEach(([k, n], i) => controles.push({ tipo: 'hace', k, n, x: 50 + i * 202, y: 876, w: 194, h: 96 })); controles.push({ tipo: 'azar', n: 'Al azar', x: 50, y: 990, w: 800, h: 100 });
let encimaDe = null;
function pintarPanel() {
  if (!per) return; panel.escribir([DESLIZA.map(([k]) => yo[k].toFixed(3)), yo.colores.piel, yo.colores.iris, yo.pestanas, yo.gafas, postura, encimaDe && controles.indexOf(encimaDe)].join(), (g) => {
    g.fillStyle = 'rgba(36,28,60,.96)'; g.beginPath(); g.roundRect(0, 0, AN, AL, 54); g.fill(); g.textBaseline = 'middle'; const txt = (s, x, y, tam, c = '#fff', al = 'left', p = 700) => { g.font = `${p} ${tam}px ${LETRA}`; g.textAlign = al; g.fillStyle = c; g.fillText(s, x, y); };
    txt('Tu personaje', 50, 68, 62, '#ffc93d', 'left', 800); txt('Piel', 50, 608, 48); txt('Iris', 50, 706, 48);
    for (const c of controles) {
      const s = c === encimaDe, cy = c.y + c.h / 2, cx = c.x + c.w / 2;
      if (c.tipo === 'desliza') { txt(c.n, 50, cy, 48); g.fillStyle = '#4d4176'; g.beginPath(); g.roundRect(c.x, cy - 11, c.w, 22, 11); g.fill(); g.fillStyle = c.c; g.beginPath(); g.roundRect(c.x, cy - 11, Math.max(22, c.w * yo[c.k]), 22, 11); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(c.x + c.w * yo[c.k], cy, s ? 36 : 29, 0, 7); g.fill(); }
      else if (c.tipo === 'color') { g.fillStyle = hex(c.c); g.beginPath(); g.arc(cx, cy, s ? 42 : 36, 0, 7); g.fill(); if (yo.colores[c.zona] === c.c) { g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, 43, 0, 7); g.stroke(); } }
      else { const si = c.tipo === 'si' ? yo[c.k] : c.tipo === 'hace' && postura === c.k; g.fillStyle = c.tipo === 'azar' || si ? '#ffc93d' : s ? '#6b5aa6' : '#4d4176'; g.beginPath(); g.roundRect(c.x, c.y, c.w, c.h, c.h / 2); g.fill(); if (s) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke(); } txt(c.n, cx, cy + 3, 46, c.tipo === 'azar' || si ? '#1a1226' : '#fff', 'center', 800); }
    }
  });
}
const plano = new THREE.Plane(), punto = V(); // punto del panel (en píxeles) desde uno en sus medidas
const enPixeles = (p) => ({ x: (p.x / MET + 0.5) * AN, y: (0.5 - p.y / (MET * AL / AN)) * AL });
const controlEn = ({ x, y }) => controles.find((c) => x > c.x - (c.tipo === 'desliza' ? 40 : 0) && x < c.x + c.w + (c.tipo === 'desliza' ? 40 : 0) && y > c.y && y < c.y + c.h) || null;
let vozAntes = 0;
function deslizar(c, x) { const v = corta((x - c.x) / c.w, 0, 1); if (Math.abs(v - yo[c.k]) < 0.004) return; ajustar(c.k, v); }
function ajustar(k, v) { yo[k] = v; guardar(); if (k === 'rubor') aplicarRubor(); else if (k === 'voz') { if (t > vozAntes) { vozAntes = t + 0.45; son.habla(3, v); dicho.habla = Math.max(dicho.habla, t + 0.4); } } else aplicarForma(); refrescar(); }
function pulsar(c, x) { if (c.tipo === 'desliza') { deslizar(c, x); return; } son.toque(); if (c.tipo === 'color') pintar(c.zona, c.c); else if (c.tipo === 'si') { quitar(c.k, !yo[c.k]); son.pone(); } else if (c.tipo === 'hace') hacer(c.k); else azar(); }

// ---------- Zonas del personaje, para saber qué se pinta ----------
const bultos = new THREE.Group(); { const m = new THREE.MeshBasicMaterial(), E = new THREE.SphereGeometry(1, 16, 12), C = new THREE.BoxGeometry(1, 1, 1), z = (n, g, p, e) => { const x = new THREE.Mesh(g, m); x.position.set(...p); x.scale.set(...e); x.name = n; bultos.add(x); return x; };
  z('pelo', E, [0, 4.5, -2.5], [11.5, 11, 11]); z('piel', E, [0, -3, 2.4], [8.4, 8.6, 8.8]); z('tela', C, [0, -31, -2], [36, 36, 17]); z('tela2', C, [0, -36, 6], [14, 26, 5]); z('falda', C, [0, -54, -2], [28, 18, 22]); z('pantalon', C, [0, -68, -2], [26, 40, 18]); z('zapato', C, [0, -93, 2], [30, 12, 24]); z('melena', C, [0, -8, -6], [22, 26, 9]); bultos.traverse((o) => { o.visible = o === bultos; }); }
const NOMBRES = { pelo: 'Pelo', piel: 'Piel', tela: 'Ropa', tela2: 'Peto', pantalon: 'Pantalón', zapato: 'Zapatos' }, rayo = new THREE.Raycaster();
function zonaEnRayo() { // en el rayo ya preparado
  const l = rayo.intersectObjects(bultos.children, false).filter(({ object: o }) => (o.name === 'tela2' ? yo.ropa === 'peto' : o.name === 'falda' ? yo.ropa === 'vestido' : o.name === 'melena' ? yo.pelo === 'melena' : true)); if (!l.length) return null; const n = l[0].object.name; return { zona: { falda: 'tela', melena: 'pelo' }[n] || n, d: l[0].distance };
}
function zonaCerca(p) { v1.copy(CENTRO).setY(p.y).sub(p); const d = v1.length(); if (d > 0.5 || d < 0.01) return null; todo.localToWorld(v2.copy(p)); v3.copy(CENTRO).setY(p.y); todo.localToWorld(v3).sub(v2).normalize(); v2.addScaledVector(v3, -0.25); rayo.set(v2, v3); return zonaEnRayo()?.zona || null; }

// ---------- Manos ----------
const modelos = [new Mano('left'), new Mano('right')], ladoDe = { left: 0, right: 1 }; modelos.forEach((m) => escena.add(m.raiz));
const manos = [0, 1].map((i) => { const r = rotulo(520, 130, 0.2); r.malla.visible = false; r.malla.renderOrder = 25; r.malla.material.depthTest = false; todo.add(r.malla); return { i, viva: false, pinza: V(), lleva: null, cierra: false, fuente: null, barra: null, control: null, dedo: null, rotulo: r, zona: null, cogida: 0, pegada: false }; });
const mandos = [0, 1].map((i) => {
  const m = { ctrl: xr.getController(i), agarre: xr.getControllerGrip(i), dedos: xr.getHand(i), fuente: null, sel: false }, h = () => manos[ladoDe[m.fuente?.handedness]]; escena.add(m.ctrl, m.agarre, m.dedos);
  m.raya = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 1, 6).translate(0, 0.5, 0).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x7a3fd0, transparent: true, opacity: 0.75 })); m.raya.visible = false; m.ctrl.add(m.raya);
  m.ctrl.addEventListener('connected', (e) => { m.fuente = e.data; m.sel = false; }); m.ctrl.addEventListener('disconnected', () => { const x = h(); if (x) soltarTodo(x); m.fuente = null; m.sel = false; m.raya.visible = false; });
  const baja = () => { arrancar(); m.sel = true; const x = h(); if (x) apretar(m, x); }, sube = () => { m.sel = false; const x = h(); if (x) aflojar(m, x); };
  m.ctrl.addEventListener('selectstart', baja); m.ctrl.addEventListener('selectend', sube); m.ctrl.addEventListener('squeezestart', baja); m.ctrl.addEventListener('squeezeend', sube); return m;
});
const vibra = (h, f = 0.4, ms = 30) => h?.fuente?.gamepad?.hapticActuators?.[0]?.pulse?.(f, ms)?.catch?.(() => {});
function lanzar(m) { m.ctrl.getWorldPosition(v1); v2.set(0, 0, -1).applyQuaternion(m.ctrl.getWorldQuaternion(q1)); rayo.set(v1, v2); }
const sitioDe = (o, c, r) => o.localToWorld(r.copy(c)), esf = new THREE.Sphere();
// Lo que hay cerca de la mano o, si no, lo primero que toca el rayo
function buscar(m, h) {
  let mejor = null, d0 = 1; todo.localToWorld(v3.copy(h.pinza)); const lista = cosas.filter((c) => !c.de && c.sale > 0.7); for (const c of lista) { const d = sitioDe(c.g, c.centro, esf.center).distanceTo(v3) / (c.radio + 0.03); if (d < d0) { d0 = d; mejor = { cosa: c }; } } if (sitioDe(S.barra, S.BARRA.centro, esf.center).distanceTo(v3) < 0.12) mejor = { barra: true }; if (mejor) return mejor;
  lanzar(m); let dist = 6; const p = panel.malla, n = v3.set(0, 0, 1).applyQuaternion(p.getWorldQuaternion(q2)); plano.setFromNormalAndCoplanarPoint(n, p.getWorldPosition(punto)); if (rayo.ray.direction.dot(n) < 0 && rayo.ray.intersectPlane(plano, punto)) { const d = punto.distanceTo(rayo.ray.origin), x = enPixeles(p.worldToLocal(punto)); if (x.x > 0 && x.x < AN && x.y > 0 && x.y < AL) return { panel: x, control: controlEn(x), d }; }
  const toca = (c, r) => { esf.radius = r; return rayo.ray.intersectSphere(esf, punto) ? punto.distanceTo(rayo.ray.origin) : Infinity; };
  for (const c of lista) { sitioDe(c.g, c.centro, esf.center); const d = toca(c, c.radio * (c.tipo === 'bola' ? 1.15 : 1)); if (d < dist) { dist = d; mejor = { cosa: c, d }; } } sitioDe(S.barra, S.BARRA.centro, esf.center); { const d = toca(null, S.BARRA.radio); if (d < dist) { dist = d; mejor = { barra: true, d }; } }
  if (!mejor) { const z = zonaEnRayo(); if (z) mejor = { persona: true, d: z.d }; } return mejor;
}
function apretar(m, h) {
  if (h.lleva) { h.pegada = false; h.cogida = -9; return; } if (h.barra || h.control) return; const o = buscar(m, h); if (!o || !per) return;
  if (o.cosa) { const c = o.cosa; h.lleva = c; c.de = h; h.cogida = t; h.pegada = false; c.g.updateWorldMatrix(true, false); todo.attach(c.g); son.coge(); vibra(h); }
  else if (o.barra) { h.barra = { y: h.pinza.y, alto: yo.alto, lejos: o.d || 0, m }; if (o.d) { lanzar(m); h.barra.dir = rayo.ray.direction.y; } son.coge(); vibra(h); }
  else if (o.control) { vibra(h); if (o.control.tipo === 'desliza') h.control = o.control; pulsar(o.control, o.panel.x); }
  else if (o.persona) { vibra(h); if (!ocupado()) hacer(de(['saluda', 'sorpresa'])); }
}
function aflojar(m, h) {
  if (h.barra) { h.barra = null; decir(`Mido ${alto2(yo.alto)}`); return; } if (h.control) { h.control = null; return; } const c = h.lleva; if (!c || h.pegada) return;
  if (c.tipo !== 'bola') { h.lleva = null; volar(c, 'persona'); return; } if (h.zona) { const z = h.zona; h.lleva = null; volar(c, z); return; }
  if (t - h.cogida < 0.4) { h.pegada = true; return; } h.lleva = null; volar(c, 'casa'); son.vuelve(); // un toque corto deja la bola en la mano
}
function soltarTodo(h) { h.barra = h.control = null; h.pegada = false; h.zona = null; if (h.lleva) { const c = h.lleva; h.lleva = null; volar(c, 'casa'); } }
const alto2 = (a) => a.toFixed(2).replace('.', ',') + ' m';

// ---------- Cosas en el aire ----------
const META_Y = { pelo: 0.93, piel: 0.86, gafas: 0.88, ropa: 0.68, tela: 0.66, tela2: 0.6, pantalon: 0.36, zapato: 0.05 };
function volar(c, a) { c.va = { a, t: 0, de: c.g.position.clone(), giro: c.g.quaternion.clone() }; }
function moverCosas(dt) {
  for (const c of cosas) {
    if (c.va) {
      const w = c.va; w.t += dt / (w.a === 'casa' ? 0.35 : 0.42); const k = suave(w.t, 0, 1);
      if (w.a === 'casa') { c.casa.localToWorld(v1.copy(c.sitio)); todo.worldToLocal(v1); c.g.position.lerpVectors(w.de, v1, k); } else { v1.copy(CENTRO).y += META_Y[w.a === 'persona' ? c.tipo : w.a] * yo.alto; c.g.position.lerpVectors(w.de, v1, k).y += Math.sin(k * PI) * 0.16; }
      const e = w.a === 'casa' ? 1 : c.tipo === 'bola' ? 1 - 0.4 * k : 1 + 0.25 * k; c.g.scale.setScalar(e);
      if (w.t >= 1) { c.va = null; c.de = null; c.casa.add(c.g); c.g.position.copy(c.sitio); c.g.quaternion.copy(c.giro); if (w.a !== 'casa') { c.sale = 0; usar(c, w.a); } }
    } else if (!c.de) { c.sale = Math.min(1, c.sale + dt * 1.6); c.sobre += ((c.mira ? 1 : 0) - c.sobre) * Math.min(1, dt * 14); c.g.scale.setScalar(suave(c.sale, 0.3, 1) * (1 + 0.14 * c.sobre)); if (c.tipo === 'bola') c.g.position.y = c.sitio.y + c.sobre * 0.012 + (c.mira ? Math.abs(Math.sin(t * 8)) * 0.012 : 0); c.g.visible = c.sale > 0.3; }
    c.mira = false;
  }
}
function usar(c, a) { if (c.tipo === 'pelo') poner('pelo', c.id); else if (c.tipo === 'ropa') { [yo.colores.tela, yo.colores.tela2] = c.colores; Per.tenir(per, 'tela', c.colores[0], true); Per.tenir(per, 'tela2', c.colores[1], true); poner('ropa', c.id); } else if (c.tipo === 'gafas') { quitar('gafas', !yo.gafas); son.pone(); decir(yo.gafas ? '¡Ahora veo mejor!' : '¡Fuera gafas!'); } else pintar(a, c.id); }

function pinzaDe(mo, r) { const h = mo.huesos; if (!h) return r; return r.copy(h['index-finger-tip'].position).add(h['middle-finger-tip'].position).multiplyScalar(0.5).add(h['thumb-tip'].position).multiplyScalar(0.5); }
let resalta = null;
function leerManos(dt) {
  manos.forEach((h) => { h.viva = false; h.rotulo.malla.visible = false; }); modelos.forEach((m) => { m.raiz.visible = false; }); let encima = null; resalta = null;
  for (const m of mandos) {
    m.raya.visible = false; const i = ladoDe[m.fuente?.handedness]; if (i === undefined) continue; const h = manos[i], mo = modelos[i]; h.fuente = m.fuente;
    if (m.fuente.hand) { const J = m.dedos.joints; if (!m.dedos.visible || !J.wrist || !J['index-finger-tip'] || !J['thumb-tip']) continue; mo.raiz.visible = true; mo.seguir(J); v1.copy(J['index-finger-tip'].position).lerp(J['thumb-tip'].position, 0.5); }
    else { if (!m.agarre.visible) continue; mo.raiz.visible = true; m.agarre.getWorldQuaternion(q1); v2.set(0, 0.01, 0.06).applyQuaternion(m.ctrl.getWorldQuaternion(q1)).add(m.agarre.getWorldPosition(v1)); mo.postura(h.lleva || h.barra ? 'bola' : m.sel ? 'punyo' : 'senyala', v2, q1, dt); pinzaDe(mo, v1); }
    h.viva = true; h.pinza.copy(todo.worldToLocal(v1)); if (!per) continue; const rotula = (x, p, y) => { h.rotulo.escribir(x, (g, w, al) => bocadillo(g, w, al, x, { tam: 58, fondo: '#ffc93d', tinta: '#1a1226' })); h.rotulo.malla.visible = true; h.rotulo.malla.position.copy(p).y += y; h.rotulo.malla.lookAt(todo.localToWorld(v2.copy(cabeza))); };
    if (h.lleva) {
      const c = h.lleva, k = 1 - Math.exp(-dt * 16); v3.copy(h.pinza); if (c.tipo !== 'bola') v3.sub(v1.copy(c.centro).multiplyScalar(0.6)); c.g.position.lerp(v3, k); c.g.scale.setScalar(1); q2.setFromEuler(new THREE.Euler(0, Math.atan2(cabeza.x - h.pinza.x, cabeza.z - h.pinza.z), 0)); c.g.quaternion.slerp(q2, k);
      if (c.tipo === 'bola') { h.zona = zonaCerca(h.pinza); if (!h.zona) { lanzar(m); const z = zonaEnRayo(); if (z) { h.zona = z.zona; m.raya.visible = true; m.raya.scale.z = z.d; } else { m.raya.visible = true; m.raya.scale.z = 0.5; } } if (h.zona) resalta = h.zona; rotula(h.zona ? NOMBRES[h.zona] : '¿Qué pinto?', h.pinza, 0.11); } else rotula(c.nombre, h.pinza, 0.2);
      continue;
    }
    if (h.barra) { const b = h.barra; let y = h.pinza.y - b.y; if (b.lejos) { lanzar(m); y += (rayo.ray.direction.y - b.dir) * b.lejos; } const a = corta(b.alto + y, 0.9, 2); if (Math.abs(a - yo.alto) > 0.002) { yo.alto = a; guardar(); } continue; }
    if (h.control) { lanzar(m); const p = panel.malla; plano.setFromNormalAndCoplanarPoint(v3.set(0, 0, 1).applyQuaternion(p.getWorldQuaternion(q2)), p.getWorldPosition(punto)); if (rayo.ray.intersectPlane(plano, punto)) { m.raya.visible = true; m.raya.scale.z = punto.distanceTo(rayo.ray.origin); deslizar(h.control, enPixeles(p.worldToLocal(punto)).x); } encima = h.control; continue; }
    // tocar el panel con la punta del dedo
    panel.malla.worldToLocal(v1.copy(mo.punta)); const x = enPixeles(v1), dentro = x.x > 0 && x.x < AN && x.y > 0 && x.y < AL, toca = dentro && Math.abs(v1.z) < 0.022; if (dentro && Math.abs(v1.z) < 0.09) { const c = h.dedo || controlEn(x); encima = c; if (toca && !h.toca) { if (c) { vibra(h); pulsar(c, x.x); if (c.tipo === 'desliza') h.dedo = c; } } else if (toca && h.dedo) deslizar(h.dedo, x.x); if (!toca && Math.abs(v1.z) > 0.03) h.dedo = null; h.toca = toca || (h.toca && Math.abs(v1.z) < 0.03); continue; } h.toca = false; h.dedo = null;
    const o = buscar(m, h); if (o?.cosa) { o.cosa.mira = true; if (o.cosa.tipo !== 'bola') { sitioDe(o.cosa.g, o.cosa.centro, v1); todo.worldToLocal(v1); rotula(o.cosa.nombre, v1.clone(), o.cosa.tipo === 'ropa' ? 0.42 : 0.2); } } if (o?.control) encima = o.control; barraSobre = Math.max(barraSobre, o?.barra ? 1 : 0); if (o?.barra) rotula('Altura', S.barra.getWorldPosition(v1) && todo.worldToLocal(v1).clone(), 0.14);
    m.raya.visible = !(o && !o.d); m.raya.scale.z = o?.d || 0.7;
  }
  manos.forEach((h) => { if (!h.viva) soltarTodo(h); }); if (encima !== encimaDe) { encimaDe = encima; } pintarPanel();
}
let barraSobre = 0;
const medida = rotulo(420, 130, 0.24); S.barra.add(medida.malla); medida.malla.position.set(0.13, 0.1, 0.05);

// ---------- Un paso ----------
function paso(dt) {
  t += dt; if (xr.isPresenting) leerManos(dt); if (guardarEn && t > guardarEn) guardarYa(); if (!per) return;
  if (t > hasta) posar('quieto'); const k = yo.alto / Per.ALTO; escala += (k - escala) * (1 - Math.exp(-dt * 14)); per.raiz.scale.setScalar(escala); per.raiz.position.y = Per.SUELO * escala; bultos.scale.setScalar(escala); bultos.position.y = per.raiz.position.y;
  const u = per.material.userData.u; u.resalta.value = resalta ? Per.ZONA[resalta] : -1; u.brillo.value = 0.22 + 0.18 * Math.sin(t * 9);
  Per.mover(per, t, dt, { postura, desde, mira: todo.localToWorld(v3.copy(cabeza)).clone(), habla: t < dicho.habla }); const aire = Math.max(0, per.pose.sube) * escala; S.sombraPersona.scale.setScalar(yo.alto / 1.62 * (1 + aire * 0.6)); S.sombraPersona.material.opacity = 1 - Math.min(0.7, aire * 1.6);
  moverCosas(dt); moverChispas(dt);
  S.barra.position.y = escala * Per.ALTO; barraSobre *= Math.exp(-dt * 8); S.barra.scale.setScalar(1 + barraSobre * 0.05); medida.escribir(alto2(yo.alto), (g, w, h) => bocadillo(g, w, h, alto2(yo.alto), { tam: 64, fondo: '#ff7a5c', tinta: '#fff' }));
  globo.malla.visible = t < dicho.hasta; if (globo.malla.visible) { globo.malla.position.copy(CENTRO).add(v1.set(-0.06, escala * Per.ALTO + aire + 0.17, 0.12)); globo.malla.lookAt(todo.localToWorld(v1.copy(cabeza))); }
  if (postura === 'baila') { const s = 60 / 120 / 4; relojM += dt; while (pasoM * s < relojM + 0.12) { if (pasoM * s > relojM - 0.2) pasoMusica(pasoM, pasoM * s - relojM, 1, s); pasoM++; } }
}

// ---------- Sin gafas: los botones de la página ----------
const PESTANAS = { pelo: 'Pelo', ropa: 'Ropa', color: 'Color', cara: 'Cara', juega: 'Juega' }, ZONAS = { pelo: 'Pelo', piel: 'Piel', tela: 'Ropa', tela2: 'Detalles', pantalon: 'Pantalón', zapato: 'Zapatos', iris: 'Ojos' }; let abierta = 'pelo', zonaWeb = 'pelo';
const boton = (x, si, f) => { const b = document.createElement('button'); b.textContent = x; b.setAttribute('aria-pressed', String(!!si)); b.addEventListener('click', f); return b; }, fila = (...l) => { const d = document.createElement('div'); d.className = 'grupo'; d.append(...l); return d; };
function hoja() {
  $('#pestanas').replaceChildren(...Object.entries(PESTANAS).map(([k, n]) => boton(n, k === abierta, () => { abierta = k; hoja(); }))); const h = $('#hoja');
  if (abierta === 'pelo') h.replaceChildren(fila(...S.PELOS.map(([k, n]) => boton(n, yo.pelo === k, () => poner('pelo', k)))));
  else if (abierta === 'ropa') h.replaceChildren(fila(...S.ROPAS.map(([k, n]) => boton(n, yo.ropa === k, () => poner('ropa', k)))));
  else if (abierta === 'color') { const l = zonaWeb === 'piel' ? PIELES.map((c, i) => ['tono ' + (i + 1), c]) : zonaWeb === 'iris' ? IRIS.map((c, i) => ['tono ' + (i + 1), c]) : S.COLORES; h.replaceChildren(fila(...Object.entries(ZONAS).map(([k, n]) => boton(n, zonaWeb === k, () => { zonaWeb = k; hoja(); }))), fila(...l.map(([n, c]) => { const b = boton('', yo.colores[zonaWeb] === c, () => pintar(zonaWeb, c)); b.className = 'muestra'; b.style.background = hex(c); b.setAttribute('aria-label', n); return b; }))); }
  else if (abierta === 'cara') h.replaceChildren(...[...DESLIZA, ['alto', 'Altura']].map(([k, n]) => { const l = document.createElement('label'), e = document.createElement('input'); e.type = 'range'; e.min = k === 'alto' ? 0.9 : 0; e.max = k === 'alto' ? 2 : 1; e.step = 0.01; e.value = yo[k]; e.addEventListener('input', () => { arrancar(); if (k === 'alto') { yo.alto = +e.value; guardar(); } else ajustar(k, +e.value); }); l.append(n, e); return l; }), fila(boton('Pestañas', yo.pestanas, () => quitar('pestanas', !yo.pestanas)), boton('Gafas', yo.gafas, () => quitar('gafas', !yo.gafas))));
  else h.replaceChildren(fila(...[['saluda', 'Saluda'], ['baila', 'Baila'], ['flota', 'Flota'], ['sorpresa', 'Susto']].map(([k, n]) => boton(n, false, () => hacer(k))), boton('Al azar', false, azar)));
}
function refrescar() { pintarPanel(); if (!xr.isPresenting && document.body.classList.contains('jugando') && document.activeElement?.type !== 'range') hoja(); }
let gira = 0, arrastra = null; renderer.domElement.addEventListener('pointerdown', (e) => { arrastra = e.clientX; }); addEventListener('pointermove', (e) => { if (arrastra === null || xr.isPresenting) return; gira += (e.clientX - arrastra) * 0.01; arrastra = e.clientX; peana.rotation.y = gira; }); addEventListener('pointerup', () => { arrastra = null; });

// ---------- Bucle, gafas y pantalla ----------
let ultimo = 0, colocar = 0, lento = 0;
function calibrar(pose) { const { position: p, orientation: o } = pose.transform; q1.copy(o); v1.set(0, 0, -1).applyQuaternion(q1).setY(0).normalize(); todo.rotation.y = Math.atan2(-v1.x, -v1.z); todo.position.set(p.x, 0, p.z); alcance.position.y = corta(p.y - 0.62, 0.45, 1.25); todo.updateMatrixWorld(true); encarar(p.y); }
function encarar(ojos) { panel.malla.lookAt(todo.localToWorld(v1.set(0, ojos, 0))); }
function mirar() { const alta = camara.aspect < 1, juega = document.body.classList.contains('jugando'), a = yo.alto; if (alta) { const z = juega ? 1.75 : 1.5; camara.position.set(0, 1.25, z - 0.2); camara.lookAt(0, juega ? 0.48 : 0.55, -1.3); } else { camara.position.set(0, 1.5, juega ? 0.75 : 0.9); camara.lookAt(0, juega ? 0.78 : 0.95, -1.3); } camara.updateMatrixWorld(); cabeza.set(camara.position.x, camara.position.y, camara.position.z); alcance.visible = false; }
renderer.setAnimationLoop((now, cuadro) => {
  const dt = corta((now - ultimo) / 1000 || 0.016, 0.001, 0.05); ultimo = now;
  if (xr.isPresenting && cuadro) { const pose = cuadro.getViewerPose(xr.getReferenceSpace()); if (!pose) return; if (colocar && !--colocar) calibrar(pose); todo.worldToLocal(cabeza.copy(pose.transform.position)); lento += ((dt > 0.0175 && dt < 0.05 ? 1 : 0) - lento) * Math.min(1, dt / 2.5); if (lento > 0.5) xr.setFoveation(1); } else { if (document.hidden) return; mirar(); }
  if (!window.prueba?.parado) paso(dt); renderer.render(escena, camara);
});
function medir() { if (xr.isPresenting) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(innerWidth, innerHeight); camara.aspect = innerWidth / innerHeight; camara.fov = camara.aspect >= 1 ? 58 : 62; camara.updateProjectionMatrix(); mirar(); } addEventListener('resize', medir); medir();
$('#aqui').addEventListener('click', () => { arrancar(); document.body.classList.add('jugando'); hoja(); if (per) hacer('saluda'); });
const salir = () => { document.body.classList.remove('jugando'); posar('quieto'); modelos.forEach((m) => { m.raiz.visible = false; }); }; $('#salir').addEventListener('click', salir);
const entrar = $('#gafas'), sin = (x) => { $('#sin').hidden = false; if (x) $('#sin').textContent = x; }; if (navigator.xr?.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then((si) => { if (si) entrar.hidden = false; else sin(); }).catch(() => sin()); else sin();
entrar.addEventListener('click', async () => {
  arrancar(); entrar.disabled = true; try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] }); await Promise.allSettled(['700', '800'].map((w) => document.fonts.load(w + ' 40px "Bricolage Grotesque"')));
    s.addEventListener('end', () => { colocar = 0; manos.forEach(soltarTodo); manos.forEach((h) => { h.rotulo.malla.visible = false; }); todo.position.set(0, 0, 0); todo.rotation.y = 0; todo.updateMatrixWorld(true); salir(); mandos.forEach((m) => { m.fuente = null; m.raya.visible = false; }); entrar.disabled = false; guardarYa(); setTimeout(medir, 100); }); s.addEventListener('visibilitychange', () => { if (s.visibilityState !== 'visible') { manos.forEach(soltarTodo); guardarYa(); pausarSonido(true); } else pausarSonido(false); });
    salir(); alcance.visible = true; gira = peana.rotation.y = 0; colocar = 12; await xr.setSession(s); alcance.visible = true; xr.getReferenceSpace().addEventListener('reset', () => { colocar = 5; }); setTimeout(() => { if (per) hacer('saluda'); }, 900);
  } catch (e) { console.warn(e); entrar.disabled = false; sin('No he podido entrar en las gafas. Prueba otra vez.'); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) guardarYa(); if (!xr.isPresenting) pausarSonido(document.hidden); });
volumenMusica(0.4);
const listo = (async () => {
  const [p] = await Promise.all([Per.crear(), S.llenar(), document.fonts.load('700 40px "Bricolage Grotesque"').catch(() => {})]); for (const z in yo.colores) Per.tenir(p, z, yo.colores[z], true);
  await Promise.all([Per.vestir(p, 'pelo', 'pelo-' + yo.pelo), Per.vestir(p, 'ropa', 'ropa-' + yo.ropa), Per.vestir(p, 'pestanas', yo.pestanas ? 'pestanas' : null), Per.vestir(p, 'gafas', yo.gafas ? 'gafas' : null)]); per = p; escala = yo.alto / Per.ALTO; aplicarForma(); aplicarRubor(); peana.add(p.raiz, bultos); pintarPanel(); if (S.faltan) sin('Algunas cosas no se han descargado. Recarga la página para tenerlas todas.');
})().catch((e) => { console.warn(e); sin('No se ha podido cargar el personaje. Mira la conexión y recarga la página.'); });
if (new URLSearchParams(location.search).has('prueba')) window.prueba = { parado: false, listo, S, Per, yo, THREE, renderer, escena, camara, todo, alcance, cabeza, manos, mandos, modelos, cosas, controles, panel, enPixeles, AN, AL, MET, paso, posar, hacer, poner, pintar, azar, xr, get per() { return per; }, get postura() { return postura; }, get dicho() { return dicho; } };
