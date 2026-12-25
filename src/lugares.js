// Los sitios donde ocurre cada grupo de niveles. Cada uno es una sola malla ya sombreada (más otra que se mueve),
// para que las gafas dibujen un paisaje entero de una o dos veces.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

let semilla = 7;
const az = (a = 1, b = 0) => { semilla = (semilla * 16807) % 2147483647; return b + (semilla / 2147483647) * (a - b); };
const LUZ = new THREE.Vector3(0.45, 0.8, 0.4).normalize(), nor = new THREE.Vector3(), col = new THREE.Color();
const obj = new THREE.Object3D();
// luz: brillo de la pieza · color/k: color propio y cuánto manda sobre el del mundo · mece: cuánto se balancea lo alto
function pieza(lista, geo, x, y, z, { s = 1, sx = s, sy = s, sz = s, rx = 0, ry = 0, rz = 0, luz = 0.6, color = null, k = 0.8, mece = 0, plano = 0.5 } = {}) {
  const redonda = geo === bola || geo === fina || geo === media; // las esferas, lisas; lo demás, con caras planas
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const n of Object.keys(g.attributes)) if (n !== 'position' && !(redonda && n === 'normal')) g.deleteAttribute(n);
  obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); obj.scale.set(sx, sy, sz); obj.updateMatrix();
  g.computeBoundingBox(); const y0 = g.boundingBox.min.y, alto = g.boundingBox.max.y - y0 || 1, P = g.attributes.position, n = P.count;
  const l = new Float32Array(n), c = new Float32Array(n * 4), m = new Float32Array(n);
  if (mece) for (let i = 0; i < n; i++) m[i] = mece * ((P.getY(i) - y0) / alto) ** 2;
  g.applyMatrix4(obj.matrix); if (!redonda) g.computeVertexNormals();
  if (color != null) col.set(color);
  for (let i = 0; i < n; i++) {
    l[i] = luz * (1 - plano + plano * (0.5 + 0.5 * nor.fromBufferAttribute(g.attributes.normal, i).normalize().dot(LUZ)));
    if (color != null) c.set([col.r, col.g, col.b, k], i * 4);
  }
  g.deleteAttribute('normal');
  g.setAttribute('luz', new THREE.BufferAttribute(l, 1)); g.setAttribute('propio', new THREE.BufferAttribute(c, 4)); g.setAttribute('mece', new THREE.BufferAttribute(m, 1));
  lista.push(g);
}
const unir = (l) => (l.length ? mergeGeometries(l) : null);
const caja = new THREE.BoxGeometry(1, 1, 1), cono = new THREE.ConeGeometry(1, 1, 7), tubo = new THREE.CylinderGeometry(1, 1, 1, 8), roca = new THREE.IcosahedronGeometry(1, 0), bola = new THREE.SphereGeometry(1, 12, 8), fina = new THREE.SphereGeometry(1, 28, 18);
const media = new THREE.SphereGeometry(1, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2), cinta = new THREE.PlaneGeometry(1, 1, 1, 6), aro = new THREE.TorusGeometry(1, 0.05, 5, 28);
const alrededor = (n, r1, r2, f) => { for (let i = 0; i < n; i++) { const a = (i + az(0.8)) / n * Math.PI * 2, r = Math.sqrt(az(r2 * r2, r1 * r1)); f(Math.cos(a) * r, Math.sin(a) * r, a, r); } };

function bosque() {
  const q = [], v = [];
  alrededor(64, 4.5, 26, (x, z, a, r) => {
    const h = az(6.5, 3) * (0.7 + r / 40), w = h * 0.24, l = 0.62 - r * 0.009;
    pieza(q, tubo, x, h * 0.12, z, { sx: w * 0.16, sy: h * 0.26, sz: w * 0.16, luz: l * 0.7 });
    for (let k = 0; k < 3; k++) pieza(q, cono, x, h * (0.36 + k * 0.23), z, { sx: w * (1 - k * 0.24), sy: h * 0.38, sz: w * (1 - k * 0.24), ry: az(6), luz: l * (0.85 + k * 0.12), mece: 0.05 + k * 0.03, plano: 0.75 });
  });
  const setas = ['#ff6f91', '#5fd3c4', '#ffd34d', '#b9a2ff'];
  alrededor(26, 1.7, 6, (x, z, a, r) => {
    const h = az(0.32, 0.1), c = setas[Math.floor(az(4))];
    pieza(q, tubo, x, h / 2, z, { sx: h * 0.13, sy: h, sz: h * 0.13, luz: 0.9 });
    pieza(q, media, x, h * 0.85, z, { sx: h * 0.5, sy: h * 0.42, sz: h * 0.5, luz: 1.15, color: c, k: 0.85, plano: 0.35 });
  });
  alrededor(150, 1.5, 9, (x, z) => { const h = az(0.3, 0.12); pieza(q, cono, x, h / 2, z, { sx: 0.018, sy: h, sz: 0.018, rz: az(0.3, -0.3), luz: 0.72, mece: 0.03 }); });
  alrededor(16, 2, 9, (x, z) => pieza(q, roca, x, 0.05, z, { sx: az(0.4, 0.15), sy: az(0.3, 0.1), sz: az(0.4, 0.15), ry: az(6), luz: 0.6, plano: 0.8 }));
  pieza(q, fina, -14, 17, -30, { s: 3, luz: 1.5, color: '#fff3d0', k: 0.75, plano: 0.2 });
  // lechuzas en un tronco cercano
  pieza(q, tubo, -2.6, 0.35, -2.6, { sx: 0.28, sy: 0.7, sz: 0.28, luz: 0.6 });
  pieza(q, bola, -2.6, 0.9, -2.6, { sx: 0.15, sy: 0.2, sz: 0.14, luz: 0.75 });
  for (const s of [-1, 1]) { pieza(q, bola, -2.55 + s * 0.045, 0.97, -2.48, { s: 0.042, luz: 1.2, color: '#ffe27a', k: 0.95, plano: 0 }); pieza(q, cono, -2.6 + s * 0.08, 1.1, -2.6, { sx: 0.035, sy: 0.09, sz: 0.035, luz: 0.7 }); }
  return { fijo: unir(q), movil: unir(v) };
}
function mar() {
  const q = [], v = [], corales = ['#ff7e8a', '#ff9b4a', '#c77dff', '#5fd3c4', '#ffd34d'];
  alrededor(60, 2.4, 15, (x, z, a, r) => { const h = az(3.4, 1.2); for (let k = 0; k < 2; k++) pieza(q, cinta, x + k * 0.12, h / 2, z, { sx: 0.16, sy: h * (1 - k * 0.3), ry: az(3), luz: 0.72, mece: 0.45, plano: 0.2 }); });
  const rama = (x, y, z, h, rx, rz, c, n) => {
    const d = new THREE.Vector3(0, 1, 0).applyEuler(new THREE.Euler(rx, 0, rz)), w = h * 0.13;
    pieza(q, tubo, x + d.x * h / 2, y + d.y * h / 2, z + d.z * h / 2, { sx: w, sy: h, sz: w, rx, rz, luz: 1, color: c, k: 0.7 });
    if (n) for (let k = 0; k < 2; k++) rama(x + d.x * h, y + d.y * h, z + d.z * h, h * 0.7, rx + az(0.7, -0.7), rz + (k ? 0.5 : -0.5) + az(0.2, -0.2), c, n - 1);
    else pieza(q, roca, x + d.x * h, y + d.y * h, z + d.z * h, { s: w * 1.4, luz: 1.15, color: c, k: 0.7 });
  };
  alrededor(16, 1.8, 7, (x, z) => rama(x, 0, z, az(0.34, 0.18), 0, 0, corales[Math.floor(az(5))], 2));
  alrededor(26, 2, 14, (x, z, a, r) => { const s = az(0.3, 0.1) * (1 + r / 7); pieza(q, roca, x, s * 0.2, z, { sx: s * 1.4, sy: s, sz: s, ry: az(6), luz: 0.6, plano: 0.8 }); });
  // un barco hundido a lo lejos
  for (let k = 0; k < 7; k++) pieza(q, aro, -9 + k * 0.9, 0.9, -13 - k * 0.25, { sx: 1.6 - Math.abs(k - 3) * 0.25, sy: 1.7 - Math.abs(k - 3) * 0.25, sz: 2, ry: 1.3, rz: 0.2, luz: 0.5 });
  pieza(q, tubo, -6.3, 2.4, -13.8, { sx: 0.12, sy: 4.4, sz: 0.12, rz: 0.35, luz: 0.5 });
  // bancos de peces y medusas, que dan vueltas
  for (let b = 0; b < 4; b++) { const a0 = b * 1.7, y0 = 1.4 + b * 0.7, r0 = 3.4 + b * 1.5, c = corales[b];
    for (let i = 0; i < 12; i++) {
      const a = a0 + az(0.7), r = r0 + az(0.9, -0.4), y = y0 + az(0.5, -0.4), s = az(0.11, 0.06), x = Math.cos(a) * r, z = Math.sin(a) * r;
      pieza(v, bola, x, y, z, { sx: s * 0.4, sy: s * 0.7, sz: s * 1.4, ry: -a, luz: 1.05, color: c, k: 0.75 });
      pieza(v, cono, x - Math.sin(a) * s * -1.6, y, z + Math.cos(a) * s * -1.6, { sx: s * 0.12, sy: s * 0.9, sz: s * 0.6, rx: Math.PI / 2, ry: -a, luz: 0.95, color: c, k: 0.75 });
    } }
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.4, r = az(6.5, 3), y = az(3.2, 1.8), s = az(0.3, 0.16), x = Math.cos(a) * r, z = Math.sin(a) * r;
    pieza(v, media, x, y, z, { sx: s, sy: s * 0.8, sz: s, luz: 1.2, color: '#d9c7ff', k: 0.55, plano: 0.3 });
    for (let k = 0; k < 5; k++) pieza(v, cinta, x + Math.cos(k * 1.26) * s * 0.5, y - s * 0.7, z + Math.sin(k * 1.26) * s * 0.5, { sx: s * 0.1, sy: s * 1.6, ry: k, luz: 1, color: '#d9c7ff', k: 0.5, plano: 0 }); }
  return { fijo: unir(q), movil: unir(v), giro: 0.09, sube: 0.12 };
}
function espacio() {
  const q = [], v = [];
  const planeta = (x, y, z, s, c, anillo) => { pieza(q, fina, x, y, z, { s, luz: 1.15, color: c, k: 0.6, plano: 0.95 }); if (anillo) for (const w of [1.5, 1.7, 1.9]) pieza(q, aro, x, y, z, { sx: s * w, sy: s * w, sz: 0.15, rx: 1.25, ry: 0.35, luz: 0.95, color: c, k: 0.35, plano: 0 }); };
  planeta(-13, 8, -24, 4.2, '#ff9b6a', true); planeta(17, 13, -21, 2, '#7fd0ff'); planeta(20, -5, 6, 4, '#b9a2ff'); planeta(-18, -7, 12, 3, '#9ad06a', true); planeta(4, 20, 20, 2.4, '#ffd34d');
  // la plataforma en la que estás
  for (const [r, l] of [[3.2, 1.1], [2.2, 0.75]]) pieza(q, aro, 0, 0.01, 0, { s: r, sz: 0.6, rx: Math.PI / 2, luz: l, plano: 0 });
  pieza(q, new THREE.CylinderGeometry(3.2, 1.2, 1.1, 32, 1, true), 0, -0.56, 0, { luz: 0.5, plano: 0.7 });
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.39; pieza(q, tubo, Math.cos(a) * 3.1, 0.35, Math.sin(a) * 3.1, { sx: 0.03, sy: 0.7, sz: 0.03, luz: 0.8 }); pieza(q, bola, Math.cos(a) * 3.1, 0.75, Math.sin(a) * 3.1, { s: 0.08, luz: 1.4, color: '#bfe6ff', k: 0.6, plano: 0.1 }); }
  alrededor(60, 7, 19, (x, z) => pieza(v, roca, x, az(5, -4), z, { sx: az(0.5, 0.12), sy: az(0.5, 0.12), sz: az(0.5, 0.12), rx: az(6), ry: az(6), luz: 0.85, plano: 0.9 }));
  return { fijo: unir(q), movil: unir(v), giro: 0.02, estrellas: true };
}
function taller() {
  const q = [], v = [], L = 12, r = 4.6, lado = 2 * r * Math.tan(Math.PI / L) + 0.02, tonos = ['#ff6f91', '#ffd34d', '#5fd3c4', '#7f8cff', '#9ad06a', '#ff9b4a', '#c77dff'];
  for (let i = 0; i < L; i++) {
    const a = (i + 0.5) / L * Math.PI * 2 - Math.PI / 2, x = Math.cos(a) * r, z = Math.sin(a) * r, ry = Math.PI / 2 - a, ven = i % 3 === 0 || i === L - 1;
    const en = (dx, y, dz, g, o) => pieza(q, g, x + Math.cos(ry) * dx - Math.cos(a) * dz, y, z - Math.sin(ry) * dx - Math.sin(a) * dz, { ry, ...o });
    if (ven) { // ventana al exterior
      en(0, 0.5, 0, caja, { sx: lado, sy: 1, sz: 0.2, luz: 0.5 }); en(0, 3.7, 0, caja, { sx: lado, sy: 1.6, sz: 0.2, luz: 0.42 });
      for (const s of [-1, 1]) en(s * lado * 0.4, 2, 0, caja, { sx: lado * 0.2, sy: 2, sz: 0.2, luz: 0.48 });
      en(0, 2, 0, caja, { sx: 0.05, sy: 2, sz: 0.08, luz: 0.35 }); en(0, 2.1, 0, caja, { sx: lado * 0.7, sy: 0.05, sz: 0.08, luz: 0.35 }); en(0, 1.03, 0.12, caja, { sx: lado * 0.75, sy: 0.08, sz: 0.4, luz: 0.75 });
    } else {
      en(0, 2.25, 0, caja, { sx: lado, sy: 4.5, sz: 0.2, luz: 0.46 });
      for (let f = 0; f < 3; f++) { // estanterías con frascos y libros
        const y = 0.75 + f * 0.72; en(0, y, 0.28, caja, { sx: lado * 0.86, sy: 0.05, sz: 0.36, luz: 0.72 });
        for (let dx = -lado * 0.38; dx < lado * 0.38;) {
          const c = tonos[Math.floor(az(7))];
          if (az() < 0.5) { const s = az(0.12, 0.07); en(dx + s, y + 0.03 + s, 0.28, bola, { s, luz: 1.15, color: c, k: 0.85, plano: 0.3 }); en(dx + s, y + s * 2.3, 0.28, tubo, { sx: s * 0.3, sy: s, sz: s * 0.3, luz: 0.95 }); dx += s * 2 + 0.09; }
          else { const h = az(0.36, 0.22), w = az(0.08, 0.04); en(dx + w / 2, y + 0.025 + h / 2, 0.28, caja, { sx: w, sy: h, sz: 0.22, luz: 0.85, color: c, k: 0.45 }); dx += w + 0.012; }
        }
      }
    }
    en(-lado / 2, 2.25, 0.05, tubo, { sx: 0.1, sy: 4.5, sz: 0.1, luz: 0.36 });
    pieza(q, caja, Math.cos(a) * r / 2, 5.2, Math.sin(a) * r / 2, { sx: r * 1.08, sy: 0.12, sz: 0.12, ry: -a, rz: -0.32, luz: 0.36 });
  }
  pieza(q, new THREE.ConeGeometry(5.1, 1.7, 12, 1, true), 0, 5.35, 0, { luz: 0.24, plano: 0.3 });
  // el caldero
  pieza(q, new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.7), 2.4, 0.55, -2.4, { sx: 0.6, sy: 0.55, sz: 0.6, luz: 0.42, plano: 0.8 });
  pieza(q, media, 2.4, 0.84, -2.4, { sx: 0.47, sy: 0.06, sz: 0.47, luz: 1.35, color: '#8dff7a', k: 0.75, plano: 0.1 });
  for (let k = 0; k < 6; k++) pieza(q, bola, 2.4 + az(0.3, -0.3), 0.9 + k * 0.12, -2.4 + az(0.3, -0.3), { s: 0.07 - k * 0.007, luz: 1.35, color: '#8dff7a', k: 0.75, plano: 0.2 });
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.5, x = Math.cos(a) * 2.3, z = Math.sin(a) * 2.3; pieza(q, tubo, x, 3.9, z, { sx: 0.008, sy: 1.6, sz: 0.008, luz: 0.4 }); pieza(q, bola, x, 3.05, z, { sx: 0.12, sy: 0.16, sz: 0.12, luz: 1.5, color: '#ffd68a', k: 0.8, plano: 0.1 }); }
  // libros y frascos que flotan
  for (let i = 0; i < 9; i++) { const a = i * 0.7, d = az(3.2, 2.2), x = Math.cos(a) * d, z = Math.sin(a) * d, y = az(2.5, 1.7), c = tonos[i % 7];
    if (i % 3) for (const s of [-1, 1]) pieza(v, caja, x, y, z, { sx: 0.2, sy: 0.015, sz: 0.26, ry: -a, rz: s * 0.35, luz: 1, color: c, k: 0.4 });
    else pieza(v, bola, x, y, z, { s: 0.12, luz: 1.25, color: c, k: 0.85, plano: 0.3 }); }
  return { fijo: unir(q), movil: unir(v), giro: 0.05, sube: 0.08 };
}
export const LUGARES = {
  bosque: { nombre: 'Bosque de noche', hacer: bosque, base: 0x4c5a56, suelo: 1, montes: true, alcance: 40 },
  mar: { nombre: 'Fondo del mar', hacer: mar, base: 0x47586a, suelo: 2, montes: true, alcance: 30 },
  espacio: { nombre: 'Entre planetas', hacer: espacio, base: 0x3a3d4c, suelo: 3, montes: false, alcance: 40, oscuro: 0.5 },
  taller: { nombre: 'Taller del alquimista', hacer: taller, base: 0x5c5650, suelo: 4, montes: true, alcance: 9 },
  galeria: { nombre: 'Tu galería', hacer: espacio, base: 0x3a3d4c, suelo: 3, montes: false, alcance: 40, oscuro: 0.5 }
};
export function lugarDe(modo, nivel) {
  const g = Math.floor((nivel - 1) / 5);
  if (modo === 'aventura') return ['bosque', 'mar', 'espacio', 'taller'][Math.min(3, g)];
  if (modo === 'pintor') return ['taller', 'espacio'][Math.min(1, g)];
  if (modo === 'diario') return ['bosque', 'mar', 'espacio', 'taller'][new Date().getDate() % 4];
  return { deduccion: 'taller', respiro: 'mar', duo: 'bosque' }[modo] || 'bosque';
}
