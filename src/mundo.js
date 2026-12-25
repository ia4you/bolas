// El mundo de VR: empieza gris y cada nivel ganado lo pinta con una ola de su color.
import * as J from './juego.js';
import { THREE, escena } from './juego.js';
import { LUGARES, lugarDe } from './lugares.js';

const N = 6, LARGO = 40;
const clave = 'mezcla-oculta-mundo';
let guardado = {}; // modo → últimos colores ganados
try { guardado = JSON.parse(localStorage.getItem(clave)) || {}; } catch { /* sin guardar */ }

const paleta = () => ({ col: Array.from({ length: N }, () => new THREE.Color(0, 0, 0)), n: 0 });
const vieja = paleta(), nueva = paleta();
const u = {
  uA: { value: vieja.col }, uNA: { value: 0 }, uB: { value: nueva.col }, uNB: { value: 0 },
  uF: { value: 9 }, uAncho: { value: 0.08 }, uOnda: { value: new THREE.Color() }, uFuerza: { value: 0 }, uEstela: { value: 0 },
  uBase: { value: new THREE.Color(0x4a4e55) }, uMesa: { value: new THREE.Vector3() }, uGiro: { value: 0 },
  uVelo: { value: 0 }, uAlcance: { value: LARGO }, uT: { value: 0 }, uOscuro: { value: 1 }, uTipo: { value: 1 }
};
// Los colores se reparten por el horizonte: cada uno manda en una dirección y se funde con los vecinos
const COMUN = /* glsl */`
  uniform vec3 uA[${N}]; uniform vec3 uB[${N}]; uniform float uNA; uniform float uNB; uniform vec3 uBase; uniform float uGiro;
  vec4 mundo(vec3 col[${N}], float n, vec3 dir) {
    vec3 suma = vec3(0.0); float peso = 0.0;
    for (int i = 0; i < ${N}; i++) {
      float hay = step(float(i) + 0.5, n), a = float(i) * 2.4 - 1.571 - uGiro;
      float w = 0.5 + 0.5 * dot(dir, normalize(vec3(cos(a), 0.35 * sin(float(i) * 1.7), sin(a))));
      w = hay * (w * w * w * w + 0.015); suma += col[i] * w; peso += w;
    }
    return vec4(suma / max(peso, 0.0001), peso > 0.0 ? min(0.92, 0.72 + 0.05 * n) : 0.0);
  }`;
const VERT = /* glsl */`
  ${COMUN}
  uniform vec3 uMesa; uniform float uAlcance; uniform float uT; uniform float uOscuro;
  varying vec3 vA; varying vec3 vB; varying float vS; varying float vL;
  #ifdef SUELO
    varying vec2 vXZ;
  #endif
  #ifdef COSAS
    attribute float luz; attribute vec4 propio; attribute float mece;
  #endif
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    #ifdef COSAS
      w.xz += mece * vec2(sin(uT * 0.9 + w.x * 0.7 + w.y), cos(uT * 0.7 + w.z * 0.6 + w.y));
    #endif
    vec3 p = w.xyz - uMesa; float lejos = length(p.xz), paso = min(1.0, lejos / uAlcance);
    #ifdef SUELO
      vec3 dir = normalize(vec3(p.x, 6.0, p.z)); vS = 0.55 * paso; vL = mix(0.5, 0.78, smoothstep(0.0, 30.0, lejos)); vXZ = p.xz;
    #elif defined(MONTES)
      vec3 dir = normalize(vec3(p.x, 4.0, p.z)); vS = 0.5 + position.y * 0.01; vL = 0.42 + position.y * 0.05;
    #elif defined(COSAS)
      vec3 dir = normalize(vec3(p.x, 2.0 + 0.5 * p.y, p.z)); vS = 0.5 * paso + clamp(w.y, 0.0, 12.0) * 0.5 / uAlcance; vL = luz;
    #else
      vec3 dir = normalize(position); float h = clamp(dir.y, 0.0, 1.0); vS = 0.55 + 0.45 * h; vL = mix(1.0, 0.36, pow(h, 0.55)) * uOscuro;
    #endif
    vec4 a = mundo(uA, uNA, dir), b = mundo(uB, uNB, dir);
    vA = mix(uBase, a.rgb, a.a) * vL; vB = mix(uBase, b.rgb, b.a) * vL;
    #ifdef COSAS
      vA = mix(vA, propio.rgb * vL, propio.a * step(0.5, uNA)); vB = mix(vB, propio.rgb * vL, propio.a * step(0.5, uNB));
    #endif
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const FRAG = /* glsl */`
  uniform float uF; uniform float uAncho; uniform vec3 uOnda; uniform float uFuerza; uniform float uEstela;
  uniform float uVelo; uniform float uT; uniform float uTipo;
  varying vec3 vA; varying vec3 vB; varying float vS; varying float vL;
  #ifdef SUELO
    varying vec2 vXZ;
    float dibujo() { // el suelo de cada sitio
      float cerca = exp(-length(vXZ) * 0.12);
      if (uTipo < 1.5) return 1.0 + cerca * 0.16 * sin(vXZ.x * 2.1 + 1.7 * sin(vXZ.y * 1.3)) * sin(vXZ.y * 2.4 + 1.5 * sin(vXZ.x * 1.1));
      if (uTipo < 2.5) { // luz del agua sobre la arena
        vec2 q = vXZ * 1.6; q += 0.7 * vec2(sin(q.y + uT * 0.6), sin(q.x * 1.2 - uT * 0.5));
        float c = 1.0 - abs(sin(q.x * 1.3 + sin(q.y * 1.7 + uT * 0.4))) * abs(sin(q.y * 1.2 - uT * 0.3));
        return 0.92 + cerca * (0.75 * c * c * c * c + 0.06 * sin(vXZ.y * 9.0 + 2.0 * sin(vXZ.x)));
      }
      if (uTipo < 3.5) { float a = length(vXZ); return 0.75 + 0.25 * smoothstep(0.02, 0.0, abs(fract(a * 1.25) - 0.5) - 0.02); }
      vec2 b = vec2(vXZ.x * 3.2, vXZ.y * 0.5 + floor(vXZ.x * 3.2) * 0.37), f = abs(fract(b) - 0.5); // tablas
      return (0.88 + 0.2 * fract(sin(dot(floor(b), vec2(12.9, 78.2))) * 437.5)) * (1.0 - 0.4 * cerca * max(smoothstep(0.46, 0.5, f.x), smoothstep(0.49, 0.5, f.y)));
    }
  #endif
  void main() {
    float tras = uF - vS;
    vec3 c = mix(vA, vB, smoothstep(0.0, uAncho, tras));
    #ifdef SUELO
      c *= dibujo();
    #endif
    float cresta = exp(-tras * tras * 260.0) * uFuerza, estela = step(0.0, tras) * exp(-tras * 3.5) * uEstela;
    c = mix(c, uOnda * (0.35 + 0.65 * vL), estela);
    c += (uOnda * 0.7 + 0.12) * cresta;
    c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 200.0; // evita escalones en el degradado
    gl_FragColor = vec4(c * (1.0 - uVelo), 1.0);
  }`;
const mat = (defs, extra) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, defines: defs, ...extra });
export const mundo = new THREE.Group(); mundo.visible = false; escena.add(mundo);
const cielo = new THREE.Mesh(new THREE.SphereGeometry(LARGO + 5, 40, 24, 0, Math.PI * 2, 0, Math.PI), mat({}, { side: THREE.BackSide, depthWrite: false }));
cielo.renderOrder = 3;
const suelo = new THREE.Mesh(new THREE.RingGeometry(0.01, LARGO, 48, 14).rotateX(-Math.PI / 2), mat({ SUELO: 1 }));
suelo.renderOrder = 2;
// Montes a lo lejos, para que la ola tenga por dónde subir
function montes() {
  const L = 120, pos = [], idx = [];
  for (let i = 0; i <= L; i++) {
    const a = (i / L) * Math.PI * 2, h = 2.6 + 1.3 * Math.sin(a * 3 + 1) + 1.1 * Math.sin(a * 7 + 2) + 0.5 * Math.sin(a * 17);
    pos.push(Math.cos(a) * 33, -0.1, Math.sin(a) * 33, Math.cos(a) * 36, Math.max(0.6, h), Math.sin(a) * 36);
    if (i < L) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return g;
}
const sierra = new THREE.Mesh(montes(), mat({ MONTES: 1 }, { side: THREE.DoubleSide })); sierra.renderOrder = 1;
const matCosas = mat({ COSAS: 1 }, { side: THREE.DoubleSide });
const fijo = new THREE.Mesh(new THREE.BufferGeometry(), matCosas), movil = new THREE.Mesh(fijo.geometry, matCosas);
fijo.frustumCulled = movil.frustumCulled = false; fijo.visible = movil.visible = false;
mundo.add(cielo, suelo, sierra, fijo, movil);
{ // estrellas, para el espacio
  const p = []; for (let i = 0; i < 600; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(40); p.push(v.x, v.y, v.z); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  var estrellas = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.16, color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
  estrellas.frustumCulled = false; estrellas.visible = false; mundo.add(estrellas);
}

// Motas en el aire
const MOTAS = 180, mp = new Float32Array(MOTAS * 3), mc = new Float32Array(MOTAS * 3), md = [];
for (let i = 0; i < MOTAS; i++) {
  const a = Math.random() * 6.283, r = 1 + Math.random() * 5;
  mp.set([Math.cos(a) * r, Math.random() * 3.2, Math.sin(a) * r], i * 3); md.push(r);
}
const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); mg.setAttribute('color', new THREE.BufferAttribute(mc, 3));
const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = 32;
{ const g = lienzo.getContext('2d'), d = g.createRadialGradient(16, 16, 0, 16, 16, 16); d.addColorStop(0, '#fff'); d.addColorStop(0.3, 'rgba(255,255,255,.7)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 32, 32); }
const motas = new THREE.Points(mg, new THREE.PointsMaterial({ size: 0.035, map: new THREE.CanvasTexture(lienzo), vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, fog: false }));
motas.frustumCulled = false; mundo.add(motas);
const gris = new THREE.Color(0x8a9098), mota = new THREE.Color();
function pintarMotas(todas) {
  const p = nueva.n ? nueva : null;
  for (let i = 0; i < MOTAS; i++) {
    if (!todas && u.uF.value < md[i] / 6 * 0.5) continue;
    mota.copy(p ? p.col[i % p.n] : gris); if (p) mota.lerp(gris.clone().setRGB(1, 1, 1), 0.35); mota.toArray(mc, i * 3);
  }
  mg.attributes.color.needsUpdate = true;
}

// ---------- El sitio ----------
const hechos = {};
let ligero = false; // si las gafas no dan abasto
let sitio = null, viaje = null, pedido = null;
export let alLlegar = null;
export function avisarAlLlegar(f) { alLlegar = f; }
function poner(id) {
  const L = LUGARES[id], h = hechos[id] ||= L.hacer();
  sitio = id;
  fijo.visible = !!h.fijo; if (h.fijo) fijo.geometry = h.fijo;
  movil.visible = !!h.movil && !ligero; if (h.movil) movil.geometry = h.movil;
  movil.userData = h; movil.rotation.y = 0; movil.position.y = 0;
  sierra.visible = L.montes; estrellas.visible = !!h.estrellas; suelo.scale.set(h.estrellas ? 3.2 / LARGO : 1, 1, h.estrellas ? 3.2 / LARGO : 1);
  u.uAlcance.value = L.alcance; u.uOscuro.value = L.oscuro || 1; u.uTipo.value = L.suelo;
}
// Cambiar de sitio con un fundido corto, sin mover a nadie
export function viajar(id, hacer) {
  if (!sitio) { poner(id); hacer?.(); alLlegar?.(id); return; }
  if (viaje && !viaje.ido) viaje.hacer?.();
  viaje = { t: 0, id, hacer, ido: false };
}
export function parpadeo(hacer) { viajar(sitio, hacer); }

const cargar = (p, lista) => { p.n = lista.length; lista.forEach((h, i) => p.col[i].set(h)); };
let ola = null, lista = [];
export function aligerar() { ligero = true; movil.visible = false; }
function fijar(l) { // sin ola: al empezar o al cambiar de modo
  lista = l; cargar(vieja, l); cargar(nueva, l); u.uNA.value = u.uNB.value = l.length;
  ola = null; u.uF.value = 9; u.uFuerza.value = u.uEstela.value = 0; pintarMotas(true);
}
function lanzar(color, gana) {
  cargar(vieja, lista); u.uNA.value = lista.length;
  if (gana && galeria) lista = ['#' + color.getHexString(), ...lista].slice(0, 4);
  else if (gana) {
    // El color nuevo se pone delante de ti y los anteriores se reparten alrededor
    lista = guardado[J.mode] = ['#' + color.getHexString(), ...lista].slice(0, N);
    try { localStorage.setItem(clave, JSON.stringify(guardado)); } catch { /* sin guardar */ }
  }
  cargar(nueva, lista); u.uNB.value = lista.length;
  u.uOnda.value.copy(color); ola = { t: 0, gana, dur: gana ? 3.2 : 2.2 };
}
export const mezcla = (color) => { if (J.state === 'playing') lanzar(color, false); };
const conNiveles = () => ['aventura', 'pintor', 'deduccion'].includes(J.mode);
let antes = '', antesModo = '';
export function empezar() { antes = antesModo = ''; sitio = pedido = viaje = null; u.uVelo.value = 0; }
// En la galería el mundo se pinta con el planeta que coges
export let galeria = false;
export function enGaleria(si) { galeria = si; if (si) { pedido = 'galeria'; viajar('galeria', () => fijar([])); } else { antes = ''; pedido = null; } }
export function pintarCon(color) { lanzar(color, true); }
export function mover(dt, t, mesa, giro, cabeza) {
  u.uGiro.value = giro;
  cielo.position.set(cabeza.x, 0, cabeza.z); u.uMesa.value.set(mesa.x, 0, mesa.z); suelo.position.set(mesa.x, 0, mesa.z); sierra.position.copy(cielo.position);
  motas.position.set(mesa.x, 0, mesa.z);
  fijo.position.copy(suelo.position); fijo.rotation.y = giro; movil.position.set(mesa.x, movil.position.y, mesa.z); estrellas.position.copy(cabeza);
  u.uT.value = J.reduceMotion ? 0 : t;
  if (!J.reduceMotion && movil.visible) { movil.rotation.y = giro + t * (movil.userData.giro || 0); movil.position.y = Math.sin(t * 0.5) * (movil.userData.sube || 0); }
  if (viaje) {
    viaje.t += dt; const p = viaje.t / 0.35;
    if (p >= 1 && !viaje.ido) { viaje.ido = true; const v = viaje, otro = v.id !== sitio; if (otro) poner(v.id); v.hacer?.(); if (otro) alLlegar?.(v.id); }
    u.uVelo.value = Math.max(0, p < 1 ? p : 2 - p); if (p >= 2) { viaje = null; u.uVelo.value = 0; }
  }
  motas.visible = !ligero && u.uVelo.value < 0.5;
  u.uBase.value.setHex(LUGARES[sitio]?.base || 0x565b63).lerp(mota.copy(escena.background).multiplyScalar(2.4), 0.2);
  if (galeria) { antes = J.state; }
  const toca = galeria ? 'galeria' : lugarDe(J.mode, J.level), cambia = toca !== pedido; pedido = toca;
  if (!galeria && (J.state !== antes || J.mode !== antesModo || cambia)) {
    const ir = (l) => (cambia ? viajar(toca, () => fijar(l)) : fijar(l));
    const nuevo = conNiveles() ? J.level % 5 === 1 : antes === 'intro' || J.mode !== antesModo;
    if (J.state === 'won' && antes === 'playing') lanzar(J.targetColor, true);
    else if (J.state === 'intro') ir(nuevo ? [] : guardado[J.mode] || []);
    else if (J.state === 'playing' && nuevo && antes !== 'playing') { guardado[J.mode] = []; ir([]); }
    else if (!antes || cambia) ir(guardado[J.mode] || []);
    antes = J.state; antesModo = J.mode;
  }
  if (ola) {
    const suave = J.reduceMotion; // sin movimiento: el color entra poco a poco por todas partes a la vez
    ola.t += dt; const p = Math.min(1, ola.t / ola.dur);
    u.uAncho.value = suave ? 4 : 0.08; u.uF.value = suave ? p * 5 : p * p * 0.4 + p * 0.85;
    u.uFuerza.value = suave ? 0 : (ola.gana ? 0.75 : 0.28) * Math.min(1, (1 - p) * 4);
    u.uEstela.value = suave ? 0 : ola.gana ? 0 : 0.4 * (1 - p);
    if (ola.gana) pintarMotas(false);
    if (p >= 1) { ola = null; cargar(vieja, lista); u.uNA.value = lista.length; u.uF.value = 9; pintarMotas(true); }
  }
  if (!J.reduceMotion) {
    for (let i = 0; i < MOTAS; i++) { const k = i * 3; mp[k] += Math.sin(t * 0.3 + i) * dt * 0.04; mp[k + 1] += dt * (0.03 + (i % 5) * 0.008); if (mp[k + 1] > 3.2) mp[k + 1] = 0; }
    mg.attributes.position.needsUpdate = true;
  }
}
