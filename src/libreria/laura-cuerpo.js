// El cuerpo de Laura por dentro: veinte huesos, cuánto tira cada uno de cada punto de la ropa y las posturas (de pie, sentada, en el suelo, andando).
import * as THREE from 'three';
import { V, PI } from './comun.js';
const cor = THREE.MathUtils.clamp, ss = (a, b, x) => { const t = cor((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, M4 = THREE.Matrix4, Q = THREE.Quaternion;
// 0 caderas, 1 tronco, 2-3 media cadera, 4-5 muslo, 6-7 media rodilla, 8-9 pierna, 10-11 pie, 12-13 brazo, 14-15 medio codo, 16-17 antebrazo, 18-19 mano. El primero de cada par, el lado derecho de ella (x < 0)
export const HUESOS = 20; const CAD = V(0, 0.87, 0), CIN = V(0, 1.0, -0.01), LADO = [-1, 1], cad = LADO.map((s) => V(s * 0.075, 0.87, 0)), rod = LADO.map((s) => V(s * 0.073, 0.47, 0.004)), tob = LADO.map((s) => V(s * 0.072, 0.08, -0.033)), hom = LADO.map((s) => V(s * 0.134, 1.286, -0.02)), MUS = cad[0].distanceTo(rod[0]), PIE = rod[0].distanceTo(tob[0]);
// los brazos no están igual en todos los conjuntos: con el abrigo lleva una taza
const juntas = { codos: [[-0.198, 1.05, -0.035], [0.198, 1.05, -0.035]], manos: [[[-0.085, 1.015, 0.146], [-0.1, 0.3, 1], [0.95, 0, 0.05]], [[0.088, 1.027, 0.187], [0.1, 0.3, 1], [-0.95, -0.02, -0.02]]] };
const base = (d, h) => { const y = V(...d).normalize(), z = V(...h); z.addScaledVector(y, -z.dot(y)).normalize(); return new Q().setFromRotationMatrix(new M4().makeBasis(V().crossVectors(y, z), y, z)); }; // dorso de la mano y hacia dónde van los dedos
export const BRAZOS = Object.fromEntries(Object.entries({ ...Object.fromEntries(['noche', 'chal', 'traje', 'gala', 'seda', 'verano', 'lana', 'invierno'].map((k) => [k, juntas])), camel: { codos: [[-0.2, 1.045, -0.005], [0.196, 1.03, -0.045]], manos: [[[-0.15, 1.13, 0.2], [-0.9, 0, 0.44], [0.5, 0, 0.87]], [[0.226, 0.805, 0.035], [1, 0, 0.15], [-0.02, -1, 0.1]]] } }).map(([k, b]) => [k, { codo: b.codos.map((c) => V(...c)), mano: b.manos.map((m) => V(...m[0])), q: b.manos.map((m) => base(m[1], m[2])), dedos: b.manos.map((m) => V(...m[2]).normalize()) }]));

// Cuánto tira cada hueso de cada punto. «cod» viene en el archivo: 0 cuerpo, 1-2 manga, 3-4 mano, 5-6 pie, 7 pantalón
export function pesos(P, cod, ropa) {
  const n = P.length / 3, I = new Uint8Array(n * 4), W = new Uint8Array(n * 4), B = BRAZOS[ropa], p = V(), e = V(), up = V(), fo = V();
  for (let i = 0; i < n; i++) { p.fromArray(P, i * 3); const l = [], c = cod[i], mas = (b, w) => { if (w > 0.004) l.push([b, w]); }; // tres huesos seguidos con dos mezclas
    const paso = (bs, u) => { let r = 1; bs.forEach((b, k) => { const q = k < u.length ? u[k] : 0; mas(b, r * (1 - q)); r *= q; }); };
    if (c === 5 || c === 6) mas(10 + c - 5, 1);
    else if (c >= 1 && c <= 4) { const a = (c - 1) % 2; up.subVectors(B.codo[a], hom[a]).normalize(); fo.subVectors(B.mano[a], B.codo[a]).normalize(); if (c > 2) { const q = e.subVectors(p, B.mano[a]).dot(fo), u = Math.max(ss(-0.055, -0.005, q), ss(0.027, 0.038, Math.sqrt(Math.max(0, e.lengthSq() - q * q)))); /* el pulgar va entero con la mano */ mas(16 + a, 1 - u); mas(18 + a, u); } else { const h = ss(-0.03, 0.075, e.subVectors(p, hom[a]).dot(up)), k = e.subVectors(p, B.codo[a]).dot(up.add(fo).normalize()); paso([1, 12 + a, 14 + a, 16 + a], [h, ss(-0.05, 0, k), ss(0, 0.05, k)]); } }
    else if (p.y > 0.955) { const t = ss(0.94, 1.07, p.y), b = ropa === 'chal' ? 0.85 * ss(0.125, 0.2, Math.abs(p.x)) * ss(0.95, 1.03, p.y) : 0; mas(0, (1 - t) * (1 - b)); mas(1, t * (1 - b)); mas(p.x < 0 ? 12 : 13, b); }
    else { const an = c === 7 ? 0.012 + 0.04 * ss(0.68, 0.86, p.y) : 0.085, d = ss(-an, an, p.x), y = p.y; for (const s of [0, 1]) { const k = s ? d : 1 - d; if (y > 0.67) { const a = ss(0.955, 0.87, y), b = ss(0.87, 0.78, y); mas(0, k * (1 - a)); mas(2 + s, k * a * (1 - b)); mas(4 + s, k * a * b); } else { const a = ss(0.56, 0.47, y), b = ss(0.47, 0.38, y); mas(4 + s, k * (1 - a)); mas(6 + s, k * a * (1 - b)); mas(8 + s, k * a * b); } } }
    const j = {}; for (const [b, w] of l) j[b] = (j[b] || 0) + w; const o = Object.entries(j).sort((a, b) => b[1] - a[1]).slice(0, 4), t = o.reduce((a, b) => a + b[1], 0); let q = 255; o.forEach(([b, w], k) => { const u = k === o.length - 1 ? q : Math.min(q, Math.round(w / t * 255)); q -= u; I[i * 4 + k] = +b; W[i * 4 + k] = u; }); }
  return [I, W];
}

// ---------- Posturas ---------- pel: caderas; gp: cómo giran (inclina, gira, ladea); pec: igual el tronco; pie: sitio de cada tobillo, su giro y su punta; rod: hacia dónde apunta cada rodilla; man: [cuánto manda, sitio, dorso, dedos] en las medidas del tronco de pie
const quieta = () => [[0, [-0.1, 1, 0.2], [-0.1, 0.3, 1], [0.95, 0, 0.05]], [0, [0.1, 1, 0.2], [0.1, 0.3, 1], [-0.95, 0, 0]]];
export const POSES = {
  pie: { pel: [0, 0.87, 0], gp: [0, 0, 0], pec: [0, 0, 0], pie: [[-0.072, 0.08, -0.033, 0, 0], [0.072, 0.08, -0.033, 0, 0]], rod: [[0, 0, 1], [0, 0, 1]], reg: 0, man: quieta() },
  sofa: { pel: [0, 0.665, 0], gp: [-0.06, 0, 0], pec: [0.07, 0, 0], pie: [[-0.065, 0.08, 0.43, 0.12, 0], [0.06, 0.08, 0.46, 0.12, 0]], rod: [[-0.02, 1, 0.5], [0.05, 1, 0.5]], reg: 1, man: quieta() },
  hombro: { pel: [0, 0.655, 0.07], gp: [-0.2, 0, -0.05], pec: [0.08, 0.05, -0.27], pie: [[-0.065, 0.08, 0.43, 0.12, 0], [0.06, 0.08, 0.46, 0.12, 0]], rod: [[-0.02, 1, 0.5], [0.05, 1, 0.5]], reg: 1, man: quieta() }, // en el sofá, apoyada en ti
  cama: { pel: [0, 0.735, 0], gp: [-PI / 2, 0, 0], pec: [0.27, -0.42, 0], pie: [[-0.07, 0.69, 0.785, 0, -1.35], [0.07, 0.69, 0.785, 0, -1.35]], rod: [[0, 1, 0.1], [0, 1, 0.1]], reg: 0, man: [[1, [-0.07, 1.03, 0.125], [-0.1, 0.3, 1], [0.95, 0, 0.05]], [1, [0.07, 1.04, 0.16], [0.1, 0.3, 1], [-0.95, 0, 0]]] }, // boca arriba, vuelta hacia ti
  banco: { pel: [0, 0.575, 0], gp: [-0.04, 0, 0], pec: [0.05, 0, 0], pie: [[-0.065, 0.08, 0.4, 0.12, 0], [0.06, 0.08, 0.44, 0.12, 0]], rod: [[-0.02, 1, 0.5], [0.05, 1, 0.5]], reg: 1, man: quieta() },
  barca: { pel: [0, 0.4, 0], gp: [-0.03, 0, 0], pec: [0.05, 0, 0], pie: [[-0.065, 0.08, 0.42, 0.1, 0], [0.06, 0.08, 0.45, 0.1, 0]], rod: [[-0.02, 1, 0.5], [0.05, 1, 0.5]], reg: 1, man: quieta() },
  agacha: { pel: [0.02, 0.4, -0.1], gp: [0.25, 0.04, 0.03], pec: [0.3, 0, 0], pie: [[-0.07, 0.1, -0.06, 0, 0.35], [0.1, 0.09, 0.08, 0.1, 0.1]], rod: [[-0.1, 0.1, 1], [0.15, 0.1, 1]], reg: 1, man: quieta() },
  suelo: { pel: [0, 0.135, 0], gp: [-0.05, 0.1, 0.05], pec: [0.05, -0.08, -0.06], pie: [[0.34, 0.055, 0.2, 0.51, 0.08, 1.39], [0.43, 0.06, 0.26, 0.38, 0, 1.25]], rod: [[-0.5, 0.12, 0.85], [-0.42, 0.25, 0.9]], reg: 1, man: quieta() },
};
for (const P of Object.values(POSES)) for (const f of P.pie) if (f.length < 6) f.push(0); // el sexto: el pie tumbado de lado
const REGAZO = [[0.105, 0.985, 0.17], [0.1, 1, 0.12], [-0.45, -0.1, 1]]; // con el abrigo, la mano libre descansa en la falda
export const mezcla = (a, b, t) => (Array.isArray(a) ? a.map((x, i) => mezcla(x, b[i], t)) : typeof a === 'object' ? Object.fromEntries(Object.keys(a).map((k) => [k, mezcla(a[k], b[k], t)])) : a + (b - a) * t);

const E = new THREE.Euler(), q0 = new Q(), q1 = new Q(), a0 = V(), a1 = V(), a2 = V(), UNO = V(1, 1, 1), m0 = new M4(), m1 = new M4();
const pon = (M, O, q, O2) => M.compose(O2, q, UNO).multiply(m0.makeTranslation(-O.x, -O.y, -O.z)); // lo que estaba en O pasa a O2, girado q
const ejes = (d, p, q) => { const y = a0.copy(d).normalize(), z = a1.copy(p).addScaledVector(y, -p.dot(y)).normalize(); return q.setFromRotationMatrix(m1.makeBasis(a2.crossVectors(y, z), y, z)); };
const doble = (A, C, l1, l2, polo, sale) => { const d = V().subVectors(C, A), L = Math.min(d.length(), (l1 + l2) * 0.997); d.normalize(); C.copy(A).addScaledVector(d, L); const k = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), p = polo.clone().addScaledVector(d, -polo.dot(d)).normalize(); return sale.copy(A).addScaledVector(d, k).addScaledVector(p, h); };
export function crearHuesos() {
  const H = Array.from({ length: HUESOS }, () => new M4()), rB = [new Q(), new Q()], R = V(), A = V(), K = V(), S = V(), C = V(), W = V(), d = V(), po = V(), qa = new Q(), qb = new Q(), qc = new Q(), q2 = new Q(), inv = (q) => q.clone().invert(), zeta = V(0, 0, 1);
  const eM = [0, 1].map((i) => inv(ejes(V().subVectors(rod[i], cad[i]), zeta, new Q()))), eP = [0, 1].map((i) => inv(ejes(V().subVectors(tob[i], rod[i]), zeta, new Q()))), fijo = {};
  const brazosDe = (r) => (fijo[r] ||= [0, 1].map((i) => { const B = BRAZOS[r], u = V().subVectors(B.codo[i], hom[i]), f = V().subVectors(B.mano[i], B.codo[i]), t = V().subVectors(B.mano[i], hom[i]).normalize(), p = u.clone().addScaledVector(t, -u.dot(t)).normalize(); return { lu: u.length(), lf: f.length(), polo: p, eu: inv(ejes(u, p, new Q())), ef: inv(ejes(f, p, new Q())), qi: inv(B.q[i]) }; }));
  return { H, aplica(P, ropa) {
    rB[0].setFromEuler(E.set(...P.gp, 'YXZ')); pon(H[0], CAD, rB[0], R.fromArray(P.pel)); rB[1].setFromEuler(E.set(...P.pec, 'YXZ')).premultiply(rB[0]); pon(H[1], CIN, rB[1], R.copy(CIN).applyMatrix4(H[0]));
    for (const i of [0, 1]) { const f = P.pie[i]; S.copy(cad[i]).applyMatrix4(H[0]); A.set(f[0], f[1], f[2]); doble(S, A, MUS, PIE, po.fromArray(P.rod[i]), K); ejes(d.subVectors(K, S), po, qa).multiply(eM[i]); ejes(d.subVectors(A, K), po, qb).multiply(eP[i]);
      pon(H[4 + i], cad[i], qa, S); pon(H[2 + i], cad[i], q2.slerpQuaternions(rB[0], qa, 0.5), S); pon(H[8 + i], rod[i], qb, K); pon(H[6 + i], rod[i], q2.slerpQuaternions(qa, qb, 0.5), K); qc.setFromEuler(E.set(f[4], f[3], f[5] || 0, 'YXZ')); pon(H[10 + i], tob[i], qc, A); }
    const B = BRAZOS[ropa], F = brazosDe(ropa); for (const i of [0, 1]) { const [k, p, dor, ded] = ropa === 'camel' && i && P.man[1][0] < 0.5 && P.reg ? [Math.max(P.reg, P.man[1][0]), ...REGAZO] : P.man[i], b = F[i]; S.copy(hom[i]).applyMatrix4(H[1]); if (k < 0.002) { for (const j of [12, 14, 16, 18]) H[j + i].copy(H[1]); continue; }
      W.copy(B.mano[i]).lerp(d.fromArray(p), k).applyMatrix4(H[1]); po.copy(b.polo).lerp(d.set(LADO[i] * 0.45, -0.75, -0.5), k).applyQuaternion(rB[1]); doble(S, W, b.lu, b.lf, po, C); qa.copy(ejes(d.subVectors(C, S), po, q0)).multiply(b.eu); qb.copy(ejes(d.subVectors(W, C), po, q0)).multiply(b.ef); qc.copy(base(dor, ded)).multiply(b.qi).premultiply(rB[1]); qc.slerpQuaternions(rB[1], q1.copy(qc), k);
      pon(H[12 + i], hom[i], qa, S); pon(H[16 + i], B.codo[i], qb, C); pon(H[14 + i], B.codo[i], q2.slerpQuaternions(qa, qb, 0.5), C); pon(H[18 + i], B.mano[i], qc, W); }
    return H; } };
}
