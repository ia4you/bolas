// La luz se calcula una vez, al montar cada sitio, y se queda pintada en los vértices: las gafas solo tienen que dibujar colores.
// Las cuentas son las de three.js (luz física, ACES), para que se parezca a los bocetos.
import * as THREE from 'three';
const lin = Float32Array.from({ length: 1025 }, (_, i) => { const x = i / 1024; return x < 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
export const aLineal = (x) => lin[Math.round(Math.min(1, Math.max(0, x)) * 1024)];
const srgb = (x) => (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055), rrt = (v) => (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081), c01 = (x) => Math.min(1, Math.max(0, x));
// De luz a color de pantalla
export function revelar(r, g, b, o, i, exposicion = 1.15) {
  const k = exposicion / 0.6; r *= k; g *= k; b *= k;
  const a = rrt(0.59719 * r + 0.35458 * g + 0.04823 * b), d = rrt(0.076 * r + 0.90834 * g + 0.01566 * b), e = rrt(0.0284 * r + 0.13383 * g + 0.83777 * b);
  o[i] = srgb(c01(1.60475 * a - 0.53108 * d - 0.07367 * e)); o[i + 1] = srgb(c01(-0.10208 * a + 1.10813 * d - 0.00605 * e)); o[i + 2] = srgb(c01(-0.00327 * a - 0.07276 * d + 1.07602 * e));
}
export const luz = (color, fuerza, p, { alcance = 9, caida = 1.5, sol = false, radio = 0.12 } = {}) => { const c = new THREE.Color(color); return { c: [aLineal(c.r) * fuerza, aLineal(c.g) * fuerza, aLineal(c.b) * fuerza], p, alcance, caida, sol, radio }; };
const JIT = [[0, 0, 0], [1, 0.3, 0.2], [-0.8, 0.5, 0.6], [0.2, -0.4, -1], [-0.3, 0.8, -0.5]];
// ¿Tapa alguna caja el camino entre dos puntos? cajas: [x0, y0, z0, x1, y1, z1]
function tapado(p, q, cajas) {
  for (const b of cajas) { let a = 0.001, z = 0.999, si = true; for (let k = 0; k < 3; k++) { const d = q[k] - p[k]; if (Math.abs(d) < 1e-6) { if (p[k] < b[k] || p[k] > b[k + 3]) { si = false; break; } continue; } let u = (b[k] - p[k]) / d, v = (b[k + 3] - p[k]) / d; if (u > v) [u, v] = [v, u]; if (u > a) a = u; if (v < z) z = v; if (a > z) { si = false; break; } } if (si) return true; } return false;
}
// geo: posición, normal y color (de la paleta). Cambia el color por el que se ve ya iluminado
export function hornear(geo, { luces, cielo, suelo, ambiente = 1, cajas = null, ao = null, niebla = null, id = null }) {
  if (id) { const [sala, pieza] = id.includes('/') ? id.split('/') : ['salon', id]; geo.userData.id = pieza; geo.userData.crudo = { color: geo.attributes.color, normal: geo.attributes.normal }; globalThis.CAPTURA?.push({ sala, id: pieza, p: geo.attributes.position.array.slice(), n: geo.attributes.normal.array.slice(), c: geo.attributes.color.array.slice(), uv: geo.attributes.uv?.array.slice(), ix: geo.index?.array.slice() }); } // luz.js le pone después la luz calculada
  const P = geo.attributes.position.array, N = geo.attributes.normal.array, C = geo.attributes.color.array, n = P.length / 3, sale = new Uint8Array(n * 3), S = new THREE.Color(cielo), T = new THREE.Color(suelo), s = [aLineal(S.r), aLineal(S.g), aLineal(S.b)], t = [aLineal(T.r), aLineal(T.g), aLineal(T.b)], o = [0, 0, 0], p = [0, 0, 0], q = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const j = i * 3, x = P[j], y = P[j + 1], z = P[j + 2], nx = N[j], ny = N[j + 1], nz = N[j + 2], m = 0.5 + 0.5 * ny, A = ao ? ao(x, y, z, nx, ny, nz) : 1; let r = (t[0] + (s[0] - t[0]) * m) * ambiente * A, g = (t[1] + (s[1] - t[1]) * m) * ambiente * A, b = (t[2] + (s[2] - t[2]) * m) * ambiente * A;
    for (const l of luces) {
      let dx = l.p[0], dy = l.p[1], dz = l.p[2], f = 1; if (!l.sol) { dx -= x; dy -= y; dz -= z; } const d = Math.hypot(dx, dy, dz) || 1e-4, nl = (dx * nx + dy * ny + dz * nz) / d; if (nl <= 0) continue;
      if (!l.sol) { const w = 1 - (d / l.alcance) ** 4; if (w <= 0) continue; f = w * w / Math.max(d ** l.caida, 0.01); }
      if (cajas) { let v = 0; p[0] = x + nx * 0.012; p[1] = y + ny * 0.012; p[2] = z + nz * 0.012; const e = l.sol ? 0.035 * 30 : l.radio; for (const h of JIT) { const k = l.sol ? 30 / d : 1; q[0] = (l.sol ? x : 0) + l.p[0] * k + h[0] * e; q[1] = (l.sol ? y : 0) + l.p[1] * k + h[1] * e; q[2] = (l.sol ? z : 0) + l.p[2] * k + h[2] * e; if (!tapado(p, q, cajas)) v++; } f *= v / JIT.length; }
      f *= nl * (0.25 + 0.75 * A); r += l.c[0] * f; g += l.c[1] * f; b += l.c[2] * f;
    }
    r *= aLineal(C[j]) / Math.PI; g *= aLineal(C[j + 1]) / Math.PI; b *= aLineal(C[j + 2]) / Math.PI;
    if (niebla) { const d = Math.hypot(x - niebla.p[0], z - niebla.p[2]) * niebla.k, f = 1 - Math.exp(-d * d); r += (niebla.c[0] - r) * f; g += (niebla.c[1] - g) * f; b += (niebla.c[2] - b) * f; }
    revelar(r, g, b, o, 0); sale[j] = o[0] * 255 + 0.5; sale[j + 1] = o[1] * 255 + 0.5; sale[j + 2] = o[2] * 255 + 0.5;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(sale, 3, true)); geo.deleteAttribute('normal'); return geo;
}
export const pintado = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
