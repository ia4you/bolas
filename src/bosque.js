// El bosque de noche con detalle: abetos con sus ramas, robles, helechos, hierba, setas y piedras con musgo.
// Se reparte en porciones alrededor de ti para que las gafas solo dibujen las que ves.
import * as THREE from 'three';

let semilla = 41;
export const sembrar = (n) => { semilla = n; };
const az = (a = 1, b = 0) => { semilla = (semilla * 16807) % 2147483647; return b + (semilla / 2147483647) * (a - b); };
const LUNA = new THREE.Vector3(-14, 19, -30).normalize(), V = (x, y, z) => new THREE.Vector3(x, y, z);
const CORTEZA = 1, HOJA = 2, SUELO = 3, ARRIBA = V(0, 1, 0);
const color = (h) => new THREE.Color(h);
export class Porcion {
  constructor() { this.p = []; this.l = []; this.c = []; this.m = []; this.d = []; this.i = []; }
  get n() { return this.p.length / 3; }
  // punto, luz, color propio y cuánto manda, balanceo, textura
  v(p, luz, col, k, mece = 0, u = 0, w = 0, tipo = 0) { this.p.push(p.x, p.y, p.z); this.l.push(luz); this.c.push(col.r, col.g, col.b, k); this.m.push(mece); this.d.push(u, w, tipo); return this.n - 1; }
  tri(...i) { this.i.push(...i); }
  hecha() {
    const g = new THREE.BufferGeometry(), a = (n, l, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(l), k));
    a('position', this.p, 3); a('luz', this.l, 1); a('propio', this.c, 4); a('mece', this.m, 1); a('detalle', this.d, 3); g.setIndex(this.n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : this.i);
    g.computeBoundingSphere(); g.boundingSphere.radius += 1; return g;
  }
}
const alumbra = (n, ao = 1) => ao * (0.4 + 0.42 * Math.max(0, n.dot(LUNA)) + 0.24 * (0.5 + 0.5 * n.y));

// Tubo que sigue un camino: troncos, raíces y ramas
export function rama(q, pts, radios, lados, { col, k = 0.6, arruga = 0.12, ao = () => 1, vuelta = 1, mece = 0, tipo = CORTEZA } = {}) {
  let antes = -1, largo = 0; const t = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), n = V(0, 0, 0), p = V(0, 0, 0), f0 = az(6), rep = Math.max(1, Math.round(radios[0] * 6.28 / 0.9 * vuelta));
  a.set(1, 0, 0.01);
  pts.forEach((c, i) => {
    t.copy(pts[Math.min(i + 1, pts.length - 1)]).sub(pts[Math.max(0, i - 1)]).normalize(); a.addScaledVector(t, -a.dot(t)).normalize(); b.crossVectors(t, a); if (i) largo += c.distanceTo(pts[i - 1]);
    const base = q.n;
    for (let j = 0; j <= lados; j++) {
      const w = j / lados * Math.PI * 2, s = 1 + arruga * (Math.sin(w * 3 + f0) * 0.6 + Math.sin(w * 5 + f0 * 2 + i * 0.4) * 0.4) * (radios[i] > 0.05 ? 1 : 0);
      n.copy(a).multiplyScalar(Math.cos(w)).addScaledVector(b, Math.sin(w)); p.copy(c).addScaledVector(n, radios[i] * s);
      q.v(p, alumbra(n, (0.86 + 0.14 * s) * ao(p, i)), col, k, mece * i / pts.length, j / lados * rep, largo * 0.55, tipo);
      if (antes >= 0 && j < lados) q.tri(antes + j, base + j, antes + j + 1, antes + j + 1, base + j, base + j + 1);
    }
    antes = base;
  });
}
export const camino = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
function tronco(q, x, z, h, r, lados, { col, raices = 5, dobla = 0.05 }) {
  const a = az(6), n = 9, pts = camino(n, (t) => V(x + Math.sin(a + t * 2) * dobla * h * t, h * t ** 1.25, z + Math.cos(a + t * 1.7) * dobla * h * t));
  rama(q, pts, pts.map((_, i) => r * (1 - 0.82 * i / (n - 1)) * (i === 0 ? 1.55 : i === 1 ? 1.12 : 1)), lados, { col, ao: (p) => 0.62 + 0.38 * Math.min(1, p.y / 0.7), arruga: 0.16 });
  for (let i = 0; i < raices; i++) { const w = a + i / raices * 6.28 + az(0.5), l = r * az(4.2, 2.6), g = az(0.4, -0.4); rama(q, camino(5, (t) => V(x + Math.cos(w + g * t) * (r * 0.5 + l * t), r * 1.5 * (1 - t) ** 2.2 + 0.03 - 0.07 * t, z + Math.sin(w + g * t) * (r * 0.5 + l * t))), [r * 0.42, r * 0.36, r * 0.27, r * 0.17, r * 0.05], 5, { col, ao: () => 0.7 }); }
  return pts;
}
// Rama de abeto: un nervio que cae y ramitas a los lados, cada vez más cortas
const tp = V(0, 0, 0), td = V(0, 0, 0), tl = V(0, 0, 0);
function fronda(q, o, ang, largo, cae, pares, luz, col, k, mece) {
  const dx = Math.cos(ang), dz = Math.sin(ang), punto = (t) => tp.set(o.x + dx * largo * t, o.y + largo * (0.1 * t - cae * t * t), o.z + dz * largo * t); tl.set(-dz, 0, dx);
  let antes = null;
  for (let i = 0; i <= pares; i++) {
    const t = i / pares, c = punto(t).clone(), w = largo * 0.34 * (1 - t * 0.86) * (0.55 + 0.45 * Math.min(1, t * 4)), l = luz * (0.5 + 0.62 * t), mm = mece * t, giro = az(0.12, -0.12);
    const centro = q.v(c, l * 0.9, col, k, mm, c.x * 2 + c.y, c.z * 2 + c.y, HOJA);
    if (antes != null) for (const s of [-1, 1]) { // cada ramita, un triángulo con la punta hacia fuera y hacia abajo
      td.copy(c).addScaledVector(tl, s * w * (1 + giro)); td.x += dx * w * 0.75; td.z += dz * w * 0.75; td.y -= w * (0.3 + cae * 0.5);
      q.tri(antes, centro, q.v(td, l * 1.18 * (s * (tl.x * LUNA.x + tl.z * LUNA.z) > 0 ? 1.12 : 0.92), col, k, mm, td.x * 2 + td.y, td.z * 2 + td.y, HOJA));
    }
    antes = centro;
  }
}
const VERDES = ['#2c6b4a', '#35784a', '#27604f', '#437f45'].map(color), MADERA = ['#6d4b36', '#5d463a', '#7a5a42'].map(color);
export function abeto(q, x, z, h, cerca) {
  const r = h * 0.026, col = VERDES[Math.floor(az(4))]; tronco(q, x, z, h, r, cerca > 1 ? 11 : 6, { col: MADERA[Math.floor(az(3))], raices: cerca > 1 ? 6 : 0, dobla: 0.012 });
  const pisos = cerca > 1 ? 21 : cerca ? 14 : 9, y0 = h * (cerca > 1 ? 0.2 : 0.12);
  for (let i = 0; i < pisos; i++) {
    const t = i / (pisos - 1), y = y0 + (h - y0) * (t ** 0.92) * 0.985, l = h * 0.21 * (1 - t) ** 0.85 + h * 0.018, n = Math.round((cerca > 1 ? 9 : cerca ? 7 : 6) * (1 - t * 0.45)), a0 = az(6);
    for (let j = 0; j < n; j++) fronda(q, V(x, y + az(0.1, -0.1) * h * 0.1, z), a0 + j / n * 6.283 + az(0.25), l * az(1.12, 0.82), 0.3 + 0.34 * (1 - t), cerca > 1 ? 7 : cerca ? 4 : 2, 0.52 + 0.3 * t, col, 0.4, 0.02 + 0.05 * t);
  }
}
const HOJAS = ['#4f8a4a', '#6a9a45', '#3f7d55'].map(color);
export function roble(q, x, z, h) {
  const col = color('#6b4a38'), pts = tronco(q, x, z, h * 0.62, h * 0.062, 13, { col, raices: 8, dobla: 0.1 }), puntas = [];
  const brota = (o, d, l, r, n) => {
    const dd = d.clone(), g = V(az(0.5, -0.5), az(0.4, -0.1), az(0.5, -0.5)), c = camino(5, (t) => o.clone().addScaledVector(dd, l * t).addScaledVector(g, l * 0.4 * t * t)); rama(q, c, [r, r * 0.85, r * 0.7, r * 0.55, r * 0.4], n > 1 ? 7 : 5, { col, mece: 0.02 });
    const fin = c[4]; if (n > 0) for (let k = 0; k < 3; k++) brota(c[3 + (k > 0)], V(dd.x + az(0.9, -0.9), dd.y + az(0.5, -0.35), dd.z + az(0.9, -0.9)).normalize(), l * 0.68, r * 0.45, n - 1); else puntas.push(fin);
  };
  for (let k = 0; k < 5; k++) { const a = k * 1.257 + az(0.7), o = pts[4 + k % 4]; brota(o, V(Math.cos(a), az(0.8, 0.3), Math.sin(a)).normalize(), h * 0.25, h * 0.024, 1); }
  puntas.push(pts[8].clone().add(V(0, h * 0.05, 0)));
  for (const p of puntas) { // copas de hojas sueltas
    const R = h * az(0.15, 0.1), col2 = HOJAS[Math.floor(az(3))], N = 120;
    for (let i = 0; i < N; i++) {
      const n = V(az(2, -1), az(2, -1), az(2, -1)); if (n.lengthSq() > 1 || n.lengthSq() < 0.1) { continue; } const e = n.length(); n.divideScalar(e); const c = p.clone().addScaledVector(n, R * (0.45 + 0.62 * e)); c.y -= (1 - Math.abs(n.y)) * R * 0.15;
      const s = h * 0.021 * az(1.3, 0.75), u = V(az(2, -1), az(1.2, -1), az(2, -1)).normalize(), w = u.clone().cross(n).normalize().multiplyScalar(s * 0.55), l = alumbra(n, 0.6 + 0.62 * e) * az(1.15, 0.85), mm = 0.05;
      const A = q.v(c.clone().addScaledVector(u, -s), l * 0.85, col2, 0.42, mm), B = q.v(c.clone().add(w), l, col2, 0.42, mm), D = q.v(c.clone().sub(w), l * 0.94, col2, 0.42, mm), C = q.v(c.clone().addScaledVector(u, s * 1.1).addScaledVector(n, -s * 0.25), l * 1.12, col2, 0.42, mm); q.tri(A, B, D, B, C, D);
    }
  }
}
// Bola deformada: piedras y setas. musgo: cuánto verde le sale por arriba
export function bulto(q, x, y, z, sx, sy, sz, { col, k = 0.55, det = 10, rugoso = 0.16, musgo = 0, tipo = CORTEZA, giro = az(6), media = false, luz = 1, puntos = null }) {
  const base = q.n, f = [az(6), az(6), az(6)], n = V(0, 0, 0), p = V(0, 0, 0), verde = color('#5d9a4c'), c = color(0), L = Math.round(det * 1.6);
  for (let i = 0; i <= det; i++) for (let j = 0; j <= L; j++) {
    const a = i / det * Math.PI * (media ? 0.56 : 1), b = j / L * 6.2832; n.set(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b));
    const s = 1 + rugoso * (Math.sin(n.x * 3.1 + f[0]) * Math.sin(n.y * 2.7 + f[1]) + 0.55 * Math.sin(n.z * 6.3 + f[2]) * Math.sin(n.x * 5.7 + f[1]) + 0.3 * Math.sin(n.y * 11 + n.x * 9));
    p.set(n.x * sx * s, n.y * sy * s, n.z * sz * s).applyAxisAngle(ARRIBA, giro); n.set(n.x / sx, n.y / sy, n.z / sz).normalize().applyAxisAngle(ARRIBA, giro);
    const m = musgo * THREE.MathUtils.smoothstep(n.y + 0.25 * (s - 1) / Math.max(rugoso, 0.01), 0.35, 0.85); c.copy(col).lerp(verde, m);
    q.v(V(p.x + x, p.y + y, p.z + z), luz * alumbra(n, 0.55 + 0.45 * Math.min(1, (p.y + y) / Math.max(0.12, sy))) * (media && i === det ? 0.6 : 1), c, k, 0, p.x * 1.4 + p.y, p.z * 1.4 + p.y * 0.6, m > 0.5 ? HOJA : tipo);
    if (i && j) { const d = base + i * (L + 1) + j; q.tri(d - L - 2, d - L - 1, d - 1, d - 1, d - L - 1, d); }
  }
  if (puntos) for (let i = 0; i < 9; i++) { // lunares de la seta
    const a = 0.25 + az(1.05), b = i * 2.4, r = az(0.13, 0.07); n.set(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)); const t = V(-Math.sin(b), 0, Math.cos(b)), e = t.clone().cross(n), o = q.v(V(x + n.x * sx * 1.03, y + n.y * sy * 1.03, z + n.z * sz * 1.03), 1.15, puntos, 0.8);
    for (let j = 0; j <= 6; j++) { const w = j / 6 * 6.283; p.copy(n).addScaledVector(t, Math.cos(w) * r).addScaledVector(e, Math.sin(w) * r).normalize(); q.v(V(x + p.x * sx * 1.015, y + p.y * sy * 1.015, z + p.z * sz * 1.015), 1.0, puntos, 0.8); if (j) q.tri(o, o + j, o + j + 1); }
  }
}
const SETAS = ['#ff5f7e', '#4fd0c0', '#ffc93d', '#ac92ff', '#ff8a4a'].map(color), CREMA = color('#f6ead2');
export function seta(q, x, z, h, c) {
  const a = az(6), d = h * 0.16, w = h * az(0.62, 0.42), top = V(x + Math.cos(a) * d, h, z + Math.sin(a) * d);
  rama(q, camino(6, (t) => V(x + Math.cos(a) * d * t * t, h * t, z + Math.sin(a) * d * t * t)), [0.16, 0.12, 0.1, 0.095, 0.09, 0.1].map((r) => r * h), 9, { col: CREMA, k: 0.6, arruga: 0.05, tipo: 0, ao: (p, i) => (i > 3 ? 0.8 : 1.15) });
  bulto(q, top.x, top.y - h * 0.08, top.z, w, h * 0.4, w, { col: c, k: 0.82, det: 9, rugoso: 0.03, media: true, luz: 1.35, puntos: CREMA, tipo: 0 });
  const o = q.v(V(top.x, top.y - h * 0.02, top.z), 0.5, CREMA, 0.6); for (let j = 0; j <= 18; j++) { const b = j / 18 * 6.283; q.v(V(top.x + Math.cos(b) * w * 0.98, top.y - h * 0.15, top.z + Math.sin(b) * w * 0.98), j % 2 ? 0.9 : 0.62, CREMA, 0.6); if (j) q.tri(o, o + j, o + j + 1); } // laminillas
}
export function helecho(q, x, z, s) { const col = VERDES[3], n = 9, a0 = az(6); for (let i = 0; i < n; i++) fronda2(q, x, z, a0 + i / n * 6.283 + az(0.3), s * az(1.15, 0.8), col); }
function fronda2(q, x, z, a, l, col) {
  const dx = Math.cos(a), dz = Math.sin(a), P = 11; let antes = null;
  for (let i = 0; i <= P; i++) {
    const t = i / P, c = V(x + dx * l * t * 0.95, l * (1.15 * t - 0.95 * t * t) + 0.02, z + dz * l * t * 0.95), w = l * 0.25 * Math.sin(Math.min(1, t * 1.3 + 0.12) * 2.9) + 0.004, L = 0.5 + 0.55 * t, o = q.v(c, L * 0.8, col, 0.45, 0.03 * t);
    if (antes != null) for (const s of [-1, 1]) q.tri(antes, o, q.v(V(c.x - dz * s * w + dx * w * 0.45, c.y - w * 0.35, c.z + dx * s * w + dz * w * 0.45), L * (s > 0 ? 1.15 : 1), col, 0.45, 0.03 * t));
    antes = o;
  }
}
const HIERBA = ['#5c9a4a', '#77a84c', '#468a58'].map(color);
export function mata(q, x, z, h, n) {
  for (let i = 0; i < n; i++) {
    const a = az(6.283), r = az(0.07), hh = h * az(1.2, 0.6), inc = az(0.75, 0.2) * hh, w = 0.0065 + hh * 0.018, dx = Math.cos(a), dz = Math.sin(a), bx = x + dx * r, bz = z + dz * r, c = HIERBA[Math.floor(az(3))], l = az(1.12, 0.85);
    const A = q.v(V(bx - dz * w, 0, bz + dx * w), 0.42 * l, c, 0.42), B = q.v(V(bx + dz * w, 0, bz - dx * w), 0.42 * l, c, 0.42), C = q.v(V(bx + dx * inc * 0.35 - dz * w * 0.75, hh * 0.6, bz + dz * inc * 0.35 + dx * w * 0.75), 0.72 * l, c, 0.42, 0.012), D = q.v(V(bx + dx * inc * 0.35 + dz * w * 0.75, hh * 0.6, bz + dz * inc * 0.35 - dx * w * 0.75), 0.78 * l, c, 0.42, 0.012), E = q.v(V(bx + dx * inc, hh, bz + dz * inc), 1.05 * l, c, 0.42, 0.04);
    q.tri(A, B, C, C, B, D, C, D, E);
  }
}
export function flor(q, x, z, h, c) {
  const a = az(6), o = V(x + Math.cos(a) * h * 0.2, h, z + Math.sin(a) * h * 0.2); rama(q, [V(x, 0, z), V((x + o.x) / 2 - 0.004, h * 0.6, (z + o.z) / 2), o], [0.005, 0.004, 0.003], 4, { col: HIERBA[0], tipo: 0 });
  const m = q.v(o.clone().add(V(0, 0.006, 0)), 1.3, color('#ffd95a'), 0.9, 0.012);
  for (let j = 0; j < 6; j++) { const b = j * 1.047 + a, r = h * 0.2, p = (w, s, y) => V(o.x + Math.cos(b + w) * r * s, o.y + y, o.z + Math.sin(b + w) * r * s), A = q.v(p(-0.4, 0.75, 0.012), 1.15, c, 0.85, 0.012), B = q.v(p(0, 1.15, 0.004), 1.3, c, 0.85, 0.012), C = q.v(p(0.4, 0.75, 0.012), 1.15, c, 0.85, 0.012); q.tri(m, A, B, m, B, C); }
}
function lechuza(q, x, y, z) {
  const pardo = color('#9a7552'), claro = color('#d9b98c'), giro = Math.atan2(-x, -z), pon = (dx, dy, dz) => [x + dx * Math.cos(giro) + dz * Math.sin(giro), y + dy, z - dx * Math.sin(giro) + dz * Math.cos(giro)], b = (dx, dy, dz, sx, sy, sz, o) => bulto(q, ...pon(dx, dy, dz), sx, sy, sz, { giro, rugoso: 0.01, tipo: 0, ...o });
  b(0, 0.17, 0, 0.135, 0.19, 0.125, { col: pardo, tipo: HOJA, det: 12, rugoso: 0.04 }); b(0, 0.15, 0.045, 0.1, 0.14, 0.095, { col: claro, tipo: HOJA }); b(0, 0.36, 0.01, 0.13, 0.115, 0.115, { col: pardo, det: 12, tipo: HOJA });
  for (const s of [-1, 1]) { b(s * 0.125, 0.18, -0.005, 0.035, 0.15, 0.09, { col: color('#6f5238'), tipo: HOJA }); b(s * 0.052, 0.375, 0.085, 0.058, 0.06, 0.03, { col: claro }); b(s * 0.05, 0.378, 0.1, 0.036, 0.036, 0.024, { col: color('#ffcf3f'), k: 0.95, luz: 1.7 }); b(s * 0.048, 0.378, 0.12, 0.018, 0.018, 0.009, { col: color('#120d0a'), k: 1, luz: 0.4 }); b(s * 0.085, 0.47, 0.01, 0.022, 0.055, 0.02, { col: pardo }); b(s * 0.045, -0.005, 0.07, 0.03, 0.015, 0.035, { col: color('#e8a23c') }); }
  b(0, 0.35, 0.125, 0.014, 0.024, 0.018, { col: color('#e8a23c'), k: 0.9, luz: 1.3 });
}
export function bosque(evita) {
  semilla = 41; const S = 8, cerca = new Porcion(), por = Array.from({ length: S }, () => new Porcion()), en = (x, z) => por[Math.floor((Math.atan2(z, x) + Math.PI) / (2 * Math.PI) * S) % S];
  const troncos = []; const libre = (x, z, d) => troncos.every((t) => Math.hypot(t.x - x, t.z - z) > d + t.r);
  // cuatro robles viejos que enmarcan el claro, y abetos cada vez más sencillos hacia el fondo
  if (!evita) for (const [x, z, h] of [[-5.2, -4.6, 7.2], [5.6, -5.4, 8], [4.8, 4.4, 7], [-5.6, 3.8, 7.6]]) { roble(en(x, z), x, z, h); troncos.push({ x, z, r: 1.1 }); }
  const siembra = (n, r1, r2, sep, f) => { for (let i = 0, v = 0; i < n && v < n * 12; v++) { const a = az(6.283), r = Math.sqrt(az(r2 * r2, r1 * r1)), x = Math.cos(a) * r, z = Math.sin(a) * r; if (evita?.(x, z, sep) || !libre(x, z, sep)) continue; if (sep) troncos.push({ x, z, r: sep * 0.5 }); f(en(x, z), x, z, r); i++; } };
  siembra(15, 4.8, 8.5, 1.3, (q, x, z) => abeto(q, x, z, az(9, 5), 2)); siembra(34, 8.5, 16, 1.2, (q, x, z) => abeto(q, x, z, az(12, 6.5), 1)); siembra(80, 16, 33, 1, (q, x, z) => abeto(q, x, z, az(16, 9), 0));
  // tronco caído con setas, y la lechuza en un tocón
  rama(en(3, -3.4), camino(8, (t) => V(1.7 + 2.5 * t, 0.2 + 0.04 * Math.sin(t * 5), -3.7 + 0.8 * t)), [0.24, 0.25, 0.23, 0.22, 0.22, 0.2, 0.19, 0.17], 13, { col: MADERA[2], arruga: 0.2 });
  bulto(en(2.6, -3.4), 2.6, 0.31, -3.42, 0.5, 0.13, 0.2, { col: color('#5d9a4c'), tipo: HOJA, giro: -0.3 }); for (const [x, z] of [[2.05, -3.3], [2.2, -3.27], [3.2, -2.96]]) seta(en(x, z), x, z, az(0.16, 0.1), SETAS[4]);
  tronco(cerca, -2.5, -2.7, 0.62, 0.23, 14, { col: MADERA[0], raices: 7, dobla: 0 }); bulto(cerca, -2.5, 0.6, -2.7, 0.19, 0.03, 0.19, { col: color('#c9a27a'), rugoso: 0.05, tipo: 0 }); lechuza(cerca, -2.5, 0.63, -2.7); troncos.push({ x: -2.5, z: -2.7, r: 0.4 });
  siembra(20, 1.9, 8, 0, (q, x, z) => { const s = az(0.42, 0.12); bulto(q, x, s * 0.2, z, s * az(1.5, 1), s * 0.7, s, { col: color('#8b8f96'), k: 0.4, musgo: 0.9, rugoso: 0.2, det: 11 }); });
  siembra(30, 1.7, 6.5, 0, (q, x, z) => { const c = SETAS[Math.floor(az(5))], h = az(0.36, 0.12); seta(q, x, z, h, c); if (az() < 0.6) seta(q, x + az(0.22, 0.1), z + az(0.2, -0.2), h * 0.55, c); });
  siembra(46, 2, 9, 0, (q, x, z) => helecho(q, x, z, az(0.75, 0.35)));
  siembra(2100, 1.15, 5.5, 0, (q, x, z) => mata(q, x, z, az(0.24, 0.09), 5)); siembra(900, 5.5, 11, 0, (q, x, z) => mata(q, x, z, az(0.36, 0.18), 4));
  siembra(80, 1.4, 5, 0, (q, x, z) => flor(q, x, z, az(0.22, 0.1), color(['#ffffff', '#ff9fc4', '#a9c6ff', '#ffe27a'][Math.floor(az(4))])));
  return { fijo: cerca.hecha(), porciones: por.map((p) => p.hecha()), movil: null, luna: true };
}
