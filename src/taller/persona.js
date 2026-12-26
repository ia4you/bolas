// El personaje del taller: varias piezas (cuerpo, pelo, ropa…) que comparten los mismos huesos y se tiñen por zonas.
// Las piezas las crea modelado/taller.py. Medidas en centímetros, con el origen en el centro de la cabeza.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), corta = THREE.MathUtils.clamp, suave = THREE.MathUtils.smoothstep;
export const ZONA = { piel: 1, pelo: 2, tela: 3, tela2: 4, pantalon: 5, zapato: 6, iris: 7 };
export const ALTO = 109; // de la suela a la coronilla, con pelo
export const SUELO = 97.2;

// ---------- Material: cada zona se multiplica por su color ----------
export function hacerMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
  const u = m.userData.u = { tintes: { value: Array.from({ length: 8 }, () => new THREE.Color(1, 1, 1)) }, rubor: { value: 0.4 }, resalta: { value: -1 }, brillo: { value: 0 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 cosa; uniform vec3 tintes[8]; uniform float resalta; uniform float brillo; varying float vCosa; varying vec3 vReposo; varying float vPiel;`)
      .replace('#include <color_vertex>', `#include <color_vertex>
      vCosa = cosa.x; vReposo = position; vPiel = step(abs(cosa.y - 1.0), 0.5); vColor.rgb *= tintes[int(cosa.y + 0.5)];
      vColor.rgb = mix(vColor.rgb, vec3(1.0), brillo * step(abs(cosa.y - resalta), 0.5));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float rubor; varying float vCosa; varying vec3 vReposo; varying float vPiel;
      float es(float n) { return step(abs(vCosa - n), 0.5); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = 0.55 * es(1.0) + 0.5 * es(2.0) + 0.95 * es(3.0) + 0.85 * es(4.0) + 0.35 * es(5.0) + 0.12 * es(6.0) + 0.3 * es(7.0);')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 q = vReposo; float fino = 1.0 - smoothstep(0.08, 0.3, length(fwidth(q))); vec3 me = vec3(abs(q.x) - 5.1, q.y + 3.0, q.z - 6.3);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.02, 0.5, 0.48), rubor * vPiel * exp(-dot(me, me) / 4.4));
        diffuseColor.rgb *= 1.0 - fino * es(3.0) * 0.05 * (0.5 + 0.5 * sin(q.y * 9.0 + 1.3 * abs(sin(q.x * 6.0)))) - fino * es(4.0) * 0.06 * (0.5 + 0.5 * sin((q.x + q.y + q.z) * 9.0));`)
      .replace('#include <opaque_fragment>', `
        float borde = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
        outgoingLight += diffuseColor.rgb * (es(1.0) * (vec3(0.05, 0.0, -0.02) + borde * vec3(0.22, 0.10, 0.07)) + (es(2.0) + es(3.0)) * borde * 0.22);
        outgoingLight = outgoingLight / (1.0 + max(outgoingLight - 0.72, 0.0) * 0.75);
        #include <opaque_fragment>`);
  };
  return m;
}

// ---------- Leer una pieza ----------
const piezas = new Map();
export function cargar(nombre) {
  if (piezas.has(nombre)) return piezas.get(nombre);
  const p = fetch(`taller/${nombre}.bin`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('No está la pieza ' + nombre)))).then((b) => {
    const largo = new DataView(b).getUint32(0, true), d = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, largo))), n = d.vertices;
    let o = 4 + largo; const toma = (T, k) => { const a = new T(b, o, k); o += a.byteLength; return a; };
    const pos = toma(Int16Array, n * 4), nor = toma(Int8Array, n * 4), col = toma(Uint8Array, n * 4), hue = toma(Uint8Array, n * 4), pes = toma(Uint8Array, n * 4), idx = toma(Uint16Array, d.indices);
    const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), c = new Uint8Array(n * 4), m = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = pos[i * 4 + k] / 300; c[i * 4 + k] = col[i * 4 + k]; } c[i * 4 + 3] = 255; m[i * 4] = col[i * 4 + 3] & 7; m[i * 4 + 1] = col[i * 4 + 3] >> 3; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('cosa', new THREE.BufferAttribute(m, 4));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(hue, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(pes, 4, true)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere();
    return { ...d, g };
  });
  p.catch(() => piezas.delete(nombre)); piezas.set(nombre, p); return p;
}

// ---------- La cara: ojos, nariz y forma ----------
const NARIZ = V(0, -2.1, 7.4), mofletes = (y) => suave(y, -12, -5) * (1 - suave(y, -4, 1.5));
function altura(d, x, y) { // cuánto sale la cara (z) en un punto
  const { x: [x0, x1, nx], y: [y0, y1, ny], z } = d.relieve, a = corta((x - x0) / (x1 - x0), 0, 0.999) * (nx - 1), b = corta((y - y0) / (y1 - y0), 0, 0.999) * (ny - 1);
  const i = a | 0, j = b | 0, f = a - i, g = b - j; return (z[j][i] * (1 - f) + z[j][i + 1] * f) * (1 - g) + (z[j + 1][i] * (1 - f) + z[j + 1][i + 1] * f) * g;
}
const sobreCara = (p, x, y) => altura(p.d, x / (1 + p.forma.cara * mofletes(y)), y);
// Copia de una pieza que comparte todo menos los puntos, para que cada personaje tenga su cara
function propia(g) { const c = new THREE.BufferGeometry(); for (const n in g.attributes) c.setAttribute(n, n === 'position' ? g.attributes[n].clone() : g.attributes[n]); c.setIndex(g.index); c.boundingSphere = g.boundingSphere; c.userData = { original: g.attributes.position.array }; return c; }
// Recoloca los puntos de una pieza según la forma elegida
function amoldar(p, g) {
  const P = g.attributes.position, O = g.userData.original, hue = g.attributes.skinIndex, cosa = g.attributes.cosa, { ojos, nariz, cara } = p.forma, iI = p.d.huesos.indexOf('ojoI'), iC = p.d.huesos.indexOf('cabeza');
  for (let i = 0; i < P.count; i++) {
    let x = O[i * 3], y = O[i * 3 + 1], z = O[i * 3 + 2]; const h = hue.getX(i);
    if (h === iI || h === iI + 1) { const c = p.d.ojos[h - iI], X = c[0] + (x - c[0]) * ojos, Y = c[1] + (y - c[1]) * ojos; z += sobreCara(p, X, Y) - altura(p.d, x, y); x = X; y = Y; }
    else if (h === iC && cosa.getY(i) === ZONA.piel) { const w = nariz * Math.exp(-((x - NARIZ.x) ** 2 + (y - NARIZ.y) ** 2 + (z - 9) ** 2) / 3.6); x += (x - NARIZ.x) * w; y += (y - NARIZ.y) * w; z += (z - NARIZ.z) * w; x *= 1 + cara * mofletes(y); }
    P.setXYZ(i, x, y, z);
  }
  P.needsUpdate = true;
}

// ---------- Boca ---------- (filas de arriba abajo: borde del labio, labio, dientes, fondo, lengua, labio, borde)
const COLS = 17, FILAS = 9, bocaMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
function hacerBoca() {
  const g = new THREE.BufferGeometry(), n = COLS * FILAS, idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  for (let j = 0; j < FILAS - 1; j++) for (let i = 0; i < COLS - 1; i++) { const a = j * COLS + i; idx.push(a, a + COLS, a + 1, a + 1, a + COLS, a + COLS + 1); }
  g.setIndex(idx); const m = new THREE.Mesh(g, bocaMat); m.frustumCulled = false; return m;
}
function pintarBoca(p) { // los labios salen del tono de la piel
  const L = p.tinte.piel.clone().multiply(new THREE.Color(0.86, 0.5, 0.46)), osc = L.clone().multiplyScalar(0.62), c = p.boca.malla.geometry.attributes.color;
  [L, L, osc, new THREE.Color(0xf7f3ec), new THREE.Color(0x4a1218), new THREE.Color(0xc4505a), osc, L.clone().lerp(new THREE.Color(1, 1, 1), 0.1), L.clone().multiplyScalar(0.94)].forEach((k, j) => { for (let i = 0; i < COLS; i++) c.setXYZ(j * COLS + i, k.r, k.g, k.b); }); c.needsUpdate = true;
}
function moverBoca(p, dt) {
  const b = p.boca, k = Math.min(1, dt * 14); let cambia = b.nueva; for (const n of ['animo', 'abre', 'ancho']) { const antes = b[n]; b[n] += (b['q' + n] - b[n]) * k; if (Math.abs(b[n] - antes) > 0.002) cambia = true; } if (!cambia) return; b.nueva = false;
  const P = b.malla.geometry.attributes.position, w = 2.4 * b.ancho, s = b.animo, Y = -5.15;
  for (let i = 0; i < COLS; i++) {
    const t = i / (COLS - 1) * 2 - 1, x = t * w, a = 1 - t * t, sube = s * (s > 0 ? 1.15 : 0.95) * (t * t - 0.35), cor = Math.sqrt(Math.max(0, a)), arr = Y + sube + b.abre * 0.5 * cor * (s > 0.2 ? 0.45 : 1), aba = Y + sube - b.abre * 1.75 * cor, gl = 0.2 * cor ** 0.8, arco = 0.09 * Math.cos(t * 9) * (1 - Math.abs(t)), di = arr - Math.min(0.62, (arr - aba) * 0.45);
    const ys = [arr + gl - arco, arr + gl * 0.45, arr, di, di - (arr - aba) * 0.12, aba + (arr - aba) * 0.2, aba, aba - gl * 0.7, aba - gl * 1.35], zs = [0.02, 0.2, 0.1, 0.03, 0, 0.03, 0.1, 0.26, 0.02];
    for (let j = 0; j < FILAS; j++) P.setXYZ(j * COLS + i, x, ys[j], sobreCara(p, x, ys[j]) + 0.1 + zs[j] * (0.25 + 0.75 * cor));
  }
  P.needsUpdate = true;
}

// ---------- Montar el personaje ----------
const m1 = new THREE.Matrix4(), a1 = V(), a2 = V(), a3 = V(), t1 = V(), t2 = V(), t3 = V(), t4 = V(), t5 = V(), CADERA = V(0, -46.8, -2);
const base = (d, h, out) => { a1.copy(d).normalize(); a2.copy(h).addScaledVector(a1, -h.dot(a1)).normalize(); a3.crossVectors(a1, a2); return out.makeBasis(a1, a2, a3); };
const VACIA = new THREE.BufferGeometry();
export async function crear() {
  const d = await cargar('cuerpo'), raiz = new THREE.Group(), H = {}, lista = d.huesos.map((n) => (H[n] = new THREE.Bone())), v = (a) => V(...a), pivote = { pelvis: CADERA, pecho: CADERA, cabeza: V(0, -9, -1.6) }, padre = { pecho: 'pelvis', cabeza: 'pecho' };
  ['I', 'D'].forEach((l, i) => {
    const [h, c, m, e] = d.brazos[i], [a, r] = d.piernas[i]; Object.assign(pivote, { ['brazo' + l]: v(h), ['antebrazo' + l]: v(c), ['mano' + l]: v(m), ['dedos' + l]: v(m).addScaledVector(v(e), 6.2 * d.mano), ['pierna' + l]: v(a), ['pantorrilla' + l]: v(r), ['ojo' + l]: v(d.ojos[i]), ['ceja' + l]: v(d.cejas[i]) });
    Object.assign(padre, { ['brazo' + l]: 'pecho', ['antebrazo' + l]: 'pecho', ['mano' + l]: 'pecho', ['dedos' + l]: 'mano' + l, ['pierna' + l]: 'pelvis', ['pantorrilla' + l]: 'pierna' + l, ['ojo' + l]: 'cabeza', ['ceja' + l]: 'cabeza' });
  });
  for (const n of ['pelvis', ...d.huesos.filter((x) => x !== 'pelvis')]) { const p = padre[n]; H[n].position.copy(pivote[n]); if (p) { H[n].position.sub(pivote[p]); H[p].add(H[n]); } else raiz.add(H[n]); H[n].userData.reposo = H[n].position.clone(); }
  raiz.updateMatrixWorld(true); const esqueleto = new THREE.Skeleton(lista), material = hacerMaterial(), mallas = {};
  for (const n of ['cuerpo', 'pelo', 'ropa', 'pestanas', 'gafas']) { const m = mallas[n] = new THREE.SkinnedMesh(VACIA, material); m.frustumCulled = false; m.visible = false; raiz.add(m); m.bind(esqueleto, new THREE.Matrix4()); }
  const cara = new THREE.Group(); cara.position.copy(pivote.cabeza).negate(); H.cabeza.add(cara); const boca = { malla: hacerBoca(), animo: 0.5, abre: 0, ancho: 1, qanimo: 0.5, qabre: 0, qancho: 1, nueva: true }; cara.add(boca.malla);
  const p = { d, raiz, H, mallas, material, boca, forma: { ojos: 1, nariz: 0, cara: 0 }, tinte: {}, meta: {}, puesto: {}, parpadea: 1, abierto: 1, gx: 0, gy: 0, brazos: d.brazos.map(([h, c, m, e], i) => { const D = v(e), l = i ? 'D' : 'I'; return { s: i ? 1 : -1, h: v(h).sub(CADERA), dir: D, inv: base(D, V(0, 0, -1), new THREE.Matrix4()).clone().invert(), n: ['brazo', 'antebrazo', 'mano', 'dedos'].map((x) => x + l) }; }) };
  const tintes = material.userData.u.tintes.value; for (const [n, i] of Object.entries(ZONA)) { p.tinte[n] = tintes[i]; p.meta[n] = new THREE.Color(1, 1, 1); }
  mallas.cuerpo.geometry = propia(d.g); mallas.cuerpo.visible = true; return p;
}
// Pone una pieza (null la quita). Si mientras se descarga se pide otra, gana la última
export async function vestir(p, sitio, nombre) {
  p.puesto[sitio] = nombre; if (!nombre) { p.mallas[sitio].visible = false; return true; }
  const d = await cargar(nombre); if (p.puesto[sitio] !== nombre) return false; if (sitio === 'pestanas') { if (p.mallas[sitio].geometry === VACIA) p.mallas[sitio].geometry = propia(d.g); amoldar(p, p.mallas[sitio].geometry); } else p.mallas[sitio].geometry = d.g; p.mallas[sitio].visible = true; return true;
}
export function dar(p, forma) { Object.assign(p.forma, forma); amoldar(p, p.mallas.cuerpo.geometry); if (p.mallas.pestanas.visible) amoldar(p, p.mallas.pestanas.geometry); p.boca.nueva = true; }
// Libera lo que es solo suyo (las piezas se comparten: soltar una borraría la de los demás)
export function deshacer(p) { p.raiz.removeFromParent(); p.boca.malla.geometry.dispose(); p.mallas.cuerpo.skeleton.dispose(); }
export const tenir = (p, zona, color, ya = false) => { p.meta[zona].set(color); if (ya) { p.tinte[zona].copy(p.meta[zona]); if (zona === 'piel') pintarBoca(p); } };

// ---------- Moverlo ----------
// Lleva la muñeca a un punto (en las medidas del cuerpo) doblando el codo
function brazo(p, i, { p: punto, dedos, palma, cierra, fuera }) {
  const b = p.brazos[i], { H, d } = p, L1 = d.largoBrazo, L2 = d.largoAntebrazo; t1.copy(punto).sub(CADERA).sub(b.h);
  const D = Math.min(t1.length(), (L1 + L2) * 0.995), x = (L1 * L1 - L2 * L2 + D * D) / (2 * D), y = Math.sqrt(Math.max(0, L1 * L1 - x * x)); t1.normalize(); t2.set(b.s * fuera, -1, -0.35).addScaledVector(t1, -t1.dot(t2)).normalize();
  t3.copy(b.h).addScaledVector(t1, x).addScaledVector(t2, y); t4.copy(b.h).addScaledVector(t1, D);
  const pone = (n, pos, dir, lado) => { base(dir, lado, m1).multiply(b.inv); H[n].position.copy(pos); H[n].quaternion.setFromRotationMatrix(m1); };
  pone(b.n[0], b.h, t5.copy(t3).sub(b.h), t2); pone(b.n[1], t3, t5.copy(t4).sub(t3), t2); pone(b.n[2], t4, dedos, palma);
  H[b.n[3]].quaternion.setFromAxisAngle(t1.crossVectors(b.dir, t2.set(0, 0, -1)).normalize(), cierra * 1.5);
}
const NUM = ['cierra', 'fuera'], VEC = ['p', 'dedos', 'palma'], lado = (s) => ({ p: V(s * 15, -43, 1), dedos: V(s * 0.12, -1, 0.15), palma: V(-s, 0, 0), cierra: 0.25, fuera: 0.8 });
const nuevaPose = () => ({ brazos: [lado(-1), lado(1)], pecho: V(), cabeza: V(), piernas: [V(), V()], sube: 0, gira: 0, cabecea: V(), animo: 0.6, susto: 0, cerrados: 0 });
// Las posturas: cada una dice cómo está el cuerpo en el momento t (segundos desde que empezó). En piernas: x adelante, y afuera, z rodilla
const arriba = (s, x, y, z, m = 0) => ({ p: V(s * x, y, z), dedos: V(s * (0.25 + m), 1, 0.1), palma: V(0, 0, 1), cierra: 0.05, fuera: 1 });
export const POSTURAS = {
  quieto: () => ({}),
  saluda: (t) => ({ brazos: [arriba(-1, 19 + 2.5 * Math.sin(t * 9), -7, 10, 0.35 * Math.sin(t * 9)), null], cabeza: V(0, 0, 0.1), animo: 0.95 }),
  baila: (t) => {
    const c = t * Math.PI * 2 * 1.0, s = Math.sin(c), a = Math.abs(s), paso = Math.floor(t / 4) % 3, I = [V(a * 0.35, 0.05, a * 0.7), V(a * 0.35, 0.05, a * 0.7)];
    if (paso === 0) return { brazos: [{ p: V(-13, -27 + 7 * s, 14), dedos: V(0.2, 0.6, 1), palma: V(1, 0, 0), cierra: 0.9, fuera: 1.2 }, { p: V(13, -27 - 7 * s, 14), dedos: V(-0.2, 0.6, 1), palma: V(-1, 0, 0), cierra: 0.9, fuera: 1.2 }], pecho: V(0.05, 0.28 * s, 0.09 * s), piernas: [V(Math.max(0, s) * 0.8, 0.1, Math.max(0, s) * 1.2), V(Math.max(0, -s) * 0.8, 0.1, Math.max(0, -s) * 1.2)], animo: 0.95 };
    if (paso === 1) return { brazos: [arriba(-1, 17 + 5 * s, 7, 5, 0.3 * s), arriba(1, 17 - 5 * s, 7, 5, -0.3 * s)], pecho: V(0, 0, 0.2 * s), piernas: I, cabeza: V(0, 0, -0.12 * s), animo: 1 };
    return { brazos: [{ p: V(-22 - 3 * s, -18 + 9 * s, 8), dedos: V(-1, 0.4 * s, 0.4), palma: V(0, -1, 0), cierra: 0.1, fuera: 0.5 }, { p: V(22 - 3 * s, -18 - 9 * s, 8), dedos: V(1, -0.4 * s, 0.4), palma: V(0, -1, 0), cierra: 0.1, fuera: 0.5 }], pecho: V(0, -0.2 * s, -0.12 * s), piernas: I, gira: (t % 4) * Math.PI / 2, animo: 1 };
  },
  flota: (t) => ({ brazos: [{ p: V(-25, -15 + 4 * Math.sin(t * 1.3), 8), dedos: V(-1, 0.3, 0.3), palma: V(0, -0.6, 0.8), cierra: 0.15, fuera: 0.6 }, { p: V(24, -9 + 4 * Math.sin(t * 1.1 + 1), 6), dedos: V(1, 0.6, 0.3), palma: V(0, -0.6, 0.8), cierra: 0.15, fuera: 0.6 }], pecho: V(0.1 * Math.sin(t * 0.8), 0, 0.08 * Math.sin(t)), piernas: [V(0.5 + 0.25 * Math.sin(t * 1.2), 0.15, 0.9 + 0.2 * Math.sin(t)), V(0.15 - 0.25 * Math.sin(t * 1.2), 0.2, 0.6)], cabecea: V(0.18 * Math.sin(t * 0.7), 0, 0.28 * Math.sin(t * 0.55)), sube: suave(t, 0, 1.5) * 26 + 3 * Math.sin(t * 1.4), animo: 0.9, susto: t < 1.2 ? 0.9 : 0 }),
  sorpresa: (t) => ({ brazos: [{ p: V(-9.5, -10.5, 7.5), dedos: V(0.12, 1, 0), palma: V(0.8, 0, -0.5), cierra: 0.05, fuera: 1.4 }, { p: V(9.5, -10.5, 7.5), dedos: V(-0.12, 1, 0), palma: V(-0.8, 0, -0.5), cierra: 0.05, fuera: 1.4 }], sube: Math.max(0, Math.sin(Math.min(t, 0.5) * Math.PI * 2)) * 9, animo: 0.7, susto: t < 1.3 ? 1 : 0 }),
  luce: (t) => ({ brazos: [{ p: V(-23, -34, 4), dedos: V(-0.9, -0.5, 0.2), palma: V(0, -1, 0), cierra: 0.05, fuera: 0.6 }, { p: V(23, -34, 4), dedos: V(0.9, -0.5, 0.2), palma: V(0, -1, 0), cierra: 0.05, fuera: 0.6 }], cabecea: V(), gira: suave(t, 0.4, 2) * Math.PI * 2, mira: t < 0.5 ? 'abajo' : 0, piernas: [V(0.1, 0, 0.2 * Math.abs(Math.sin(t * 7))), V(-0.1, 0, 0.2 * Math.abs(Math.cos(t * 7)))], animo: 0.9 }),
  anda: (t) => { const s = Math.sin(t * 7.5), I = Math.max(0, -Math.cos(t * 7.5)), D = Math.max(0, Math.cos(t * 7.5)); return { brazos: [{ p: V(-15, -42, 1 - 11 * s), dedos: V(-0.1, -1, 0.2 - 0.5 * s), palma: V(1, 0, 0), cierra: 0.3, fuera: 0.7 }, { p: V(15, -42, 1 + 11 * s), dedos: V(0.1, -1, 0.2 + 0.5 * s), palma: V(-1, 0, 0), cierra: 0.3, fuera: 0.7 }], piernas: [V(0.5 * s, 0, 0.12 + 0.75 * D), V(-0.5 * s, 0, 0.12 + 0.75 * I)], pecho: V(0.05, 0.1 * s, 0) }; },
  cogido: (t) => ({ brazos: [arriba(-1, 17, 2 + 2 * Math.sin(t * 8), 6), arriba(1, 17, 2 - 2 * Math.sin(t * 8), 6)], piernas: [V(0.3 + 0.25 * Math.sin(t * 7), 0.08, 0.5), V(0.3 - 0.25 * Math.sin(t * 7), 0.08, 0.5)], sube: 9, animo: 0.95 }),
  contento: (t) => ({ brazos: [arriba(-1, 15, 3, 7), arriba(1, 15, 3, 7)], sube: Math.abs(Math.sin(t * 6)) * 6, animo: 1 })
};
export function mover(p, t, dt, { postura = 'quieto', desde = 0, mira = null, habla = false, asiento = 0 }) {
  const A = p.pose ||= nuevaPose(), Q = { ...nuevaPose(), ...POSTURAS[postura](t - desde) }, k = 1 - Math.exp(-dt * 9), { H } = p;
  // asiento: altura del cojín en centímetros del cuerpo (0, de pie). Las piernas se doblan hasta apoyar el pie
  if (asiento) {
    const x = Math.acos(corta((asiento + 8.2 - 26.4) / 22, 0.05, 0.85)); Q.piernas = [V(x, 0.1, x), V(x, 0.1, x)]; Q.gira = 0; Q.sube = 0; Q.cabecea = V(); A.alto = asiento;
    for (let i = 0; i < 2; i++) if (!Q.brazos[i] || postura === 'quieto') Q.brazos[i] = { p: V(i ? 9 : -9, -42, 14), dedos: V(i ? -0.3 : 0.3, -0.35, 1), palma: V(0, -1, 0), cierra: 0.15, fuera: 0.9 };
  }
  A.sienta = (A.sienta || 0) + ((asiento ? 1 : 0) - (A.sienta || 0)) * k;
  for (let i = 0; i < 2; i++) { const q = Q.brazos[i] || lado(i ? 1 : -1), a = A.brazos[i]; if (postura === 'quieto') q.p.y += 0.25 * Math.sin(t * 1.8); for (const n of VEC) a[n].lerp(q[n], k); for (const n of NUM) a[n] += (q[n] - a[n]) * k; A.piernas[i].lerp(Q.piernas[i], k); }
  if (postura === 'quieto') Q.pecho.set(0.012 * Math.sin(t * 1.8), 0.03 * Math.sin(t * 0.5), 0.02 * Math.sin(t * 0.7)); for (const n of ['pecho', 'cabeza', 'cabecea']) A[n].lerp(Q[n], k); for (const n of ['animo', 'susto']) A[n] += (Q[n] - A[n]) * k; A.sube = postura === 'quieto' ? A.sube * (1 - k * 0.6) : Q.sube;
  if (Q.gira) A.gira = Q.gira; else { A.gira = THREE.MathUtils.euclideanModulo(A.gira + Math.PI, Math.PI * 2) - Math.PI; A.gira *= 1 - k * 0.6; }
  // piernas, con el pie más bajo siempre en el suelo
  let baja = Infinity; ['I', 'D'].forEach((l, i) => { const a = A.piernas[i], s = i ? 1 : -1; H['pierna' + l].rotation.set(-a.x, 0, s * a.y); H['pantorrilla' + l].rotation.x = a.z; const [h, r, z] = p.d.piernas[i], L1 = h[1] - r[1], L2 = r[1] - z[1]; baja = Math.min(baja, L1 * (1 - Math.cos(a.x) * Math.cos(a.y)) + L2 * (1 - Math.cos(a.z - a.x) * Math.cos(a.y))); });
  H.pelvis.position.copy(CADERA); H.pelvis.position.y += (A.sube - baja) * (1 - A.sienta) + ((A.alto || 0) - 40.2) * A.sienta; H.pelvis.rotation.set(A.cabecea.x, A.gira, A.cabecea.z, 'YXZ'); H.pecho.rotation.set(A.pecho.x, A.pecho.y, A.pecho.z, 'YXZ');
  for (let i = 0; i < 2; i++) brazo(p, i, A.brazos[i]);
  // la cabeza busca lo que mira
  if (mira) { H.pecho.updateWorldMatrix(true, false); H.pecho.worldToLocal(t1.copy(mira)).sub(H.cabeza.position).sub(t2.set(0, 9, 0)); const yaw = Math.atan2(t1.x, t1.z), pit = Math.atan2(-t1.y, Math.hypot(t1.x, t1.z)), va = Math.abs(yaw) < 1.9; p.gx += ((va ? corta(yaw * 0.85, -1.1, 1.1) : 0) - p.gx) * k; p.gy += ((Q.mira === 'abajo' ? 0.5 : va ? corta(pit * 0.8, -0.5, 0.6) : 0) - p.gy) * k; }
  H.cabeza.rotation.set(p.gy + 0.02 * Math.sin(t * 0.9), p.gx, A.cabeza.z + 0.03 * Math.sin(t * 0.63), 'YXZ');
  // ojos y cejas
  if (t > p.parpadea) p.parpadea = t + 2 + Math.random() * 4; const cierra = p.parpadea - t < 0.12; p.abierto += ((cierra ? 0.06 : 1 + A.susto * 0.14) - p.abierto) * Math.min(1, dt * 30);
  for (const l of ['I', 'D']) { const o = H['ojo' + l], c = H['ceja' + l]; o.scale.y = p.abierto; o.position.z = o.userData.reposo.z + Math.max(0, 1 - p.abierto) * 0.25; c.position.y = c.userData.reposo.y + Math.max(0, p.forma.ojos - 1) * 1.6 + A.susto * 0.9 + Math.max(0, A.animo - 0.6) * 0.7; }
  // boca
  const hab = habla ? Math.abs(Math.sin(t * 12)) * 0.5 + 0.1 : 0; p.boca.qanimo = A.susto > 0.5 ? 0 : A.animo; p.boca.qabre = Math.max(hab, A.susto > 0.5 ? 0.95 : A.animo > 0.9 ? 0.7 : 0); p.boca.qancho = A.susto > 0.5 ? 0.5 : habla ? 0.85 : 0.88 + A.animo * 0.3; moverBoca(p, dt);
  // el color nuevo va entrando poco a poco
  const kc = 1 - Math.exp(-dt * 5); for (const n in p.tinte) { const c = p.tinte[n], m = p.meta[n], d = Math.abs(c.r - m.r) + Math.abs(c.g - m.g) + Math.abs(c.b - m.b); if (d > 0) { if (d < 0.01) c.copy(m); else c.lerp(m, kc); if (n === 'piel') pintarBoca(p); } }
}
