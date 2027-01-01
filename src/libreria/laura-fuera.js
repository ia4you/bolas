// Laura fuera de casa: pasea a tu lado, se sienta contigo en el banco y sube a la barca. Las medidas son las del campo, o las de la barca cuando va en ella.
import { PI } from './comun.js';
import { piso, sePisa as sePisaT, alCamino, tierra, BANCO_LAGO } from './terreno.js';
const cor = (x, a, b) => Math.min(b, Math.max(a, x)), LB = 0.15, der = [Math.cos(LB), -Math.sin(LB)], ante = [-Math.sin(LB), -Math.cos(LB)];
const sePisa = (x, z) => sePisaT(x, z) || ((alCamino(x, z) < 2 || Math.hypot(x - 0.5, z - 8.5) < 6.8) && tierra(x, z) > 2 && !(x < -0.5 && z > -4.2 && z < 9.6)); // ella puede ir por la orilla del camino, para no cambiarse de lado
const BANCO = { tipo: 'banco', x: BANCO_LAGO[0] + der[0] * 0.54 + ante[0] * 0.02, z: BANCO_LAGO[1] + der[1] * 0.54 + ante[1] * 0.02, r: PI + LB, pega: true }; BANCO.desde = [BANCO.x + ante[0] * 0.45, BANCO.z + ante[1] * 0.45];
export const EN_BARCA = { tipo: 'barca', x: -0.4, z: 0.44, r: PI - 0.06, desde: [-0.4, 0] };
export function crearFuera() {
  const F = { gx: 0, gz: 0, nove: 0, migas: [], lado: 1, vx: 0, vz: 0, ux: null, uz: 0, parado: 0, y: null, banco: false, queda: 0, barca: false,
    empieza(x, z) { Object.assign(F, { migas: [[x, z]], gx: 0, gz: 0, nove: 0, ux: null, vx: 0, vz: 0, parado: 9, y: null, banco: false, queda: 0, barca: false }); },
    vale: (x, z) => sePisa(x, z), ruta: (x0, z0, x1, z1) => [...F.migas, [x1, z1]],
    alto: (x, z, dt) => { if (F.barca) return 0.035; const q = piso(x, z); F.y = F.y === null || Math.abs(F.y - q) > 0.6 ? q : F.y + (q - F.y) * Math.min(1, dt * 9); return F.y; },
    tema: () => (F.barca ? 'barca' : F.banco ? 'banco' : 'paseo'),
    // cada cuadro: dónde va. c: { A, E, ojo, mirada, l, asiento }
    sigue(dt, c) { const { A, ojo, l, mirada } = c; if (F.barca) return; { const w = Math.min(1, dt * 2.5); F.gx += (mirada.x - F.gx) * w; F.gz += (mirada.z - F.gz) * w; } if (F.ux === null) { F.ux = ojo.x; F.uz = ojo.z; } const k = Math.min(1, dt * 8); if (dt > 0) { const a = cor((ojo.x - F.ux) / dt, -3, 3), b = cor((ojo.z - F.uz) / dt, -3, 3); F.vx += (a - F.vx) * k; F.vz += (b - F.vz) * k; } F.ux = ojo.x; F.uz = ojo.z; const v = Math.hypot(F.vx, F.vz); F.parado = v < 0.25 ? F.parado + dt : 0;
      const u = F.migas.at(-1); if (Math.hypot(u[0] - ojo.x, u[1] - ojo.z) > 0.4) { F.migas.push([ojo.x, ojo.z]); if (F.migas.length > 80) F.migas.shift(); } if (!c.E.sigue) return;
      if (c.asiento === 'banco') { F.queda = 0; if (!F.banco && !A.sentada && A.modo !== 'sienta') { F.banco = true; if (l > 7) A.pon(BANCO.desde[0], BANCO.desde[1], BANCO.r); A.sienta({ ...BANCO, fin: c.alBanco }); } return; }
      if (F.banco) { F.queda += dt; if (F.queda > 1.6) { F.banco = false; if (A.sentada || A.modo === 'sienta') A.levanta(); else A.para(); } return; }
      if (A.modo === 'anda' && A.meta?.fin) return; // va a sentarse donde le has dicho
      if (A.sentada || A.modo === 'sienta' || A.modo === 'alza' || A.modo === 'coloca') { if (A.sentada && l > 4.5) A.levanta(); return; } // si se ha sentado en la hierba, se levanta cuando te alejas
      if (l > 14) { const m = F.migas[Math.max(0, F.migas.length - 6)]; A.pon(m[0], m[1], Math.atan2(ojo.x - m[0], ojo.z - m[1])); F.y = null; return; } // te has ido muy lejos de golpe
      const gl = Math.hypot(F.gx, F.gz) || 1, fx = F.gx / gl, fz = F.gz / gl; // hacia dónde miras, sin los tirones de la cabeza
      if (F.parado > 0.35) { const veo = ((A.x - ojo.x) * fx + (A.z - ojo.z) * fz) / (l || 1); F.nove = veo < 0.6 || l > 1.75 || l < 0.42 || !sePisa(A.x, A.z) ? F.nove + dt : 0; if (A.modo === 'anda') { if (A.meta?.seguido) ve(false); } else if (F.nove > (c.mano ? 0.8 : 1.6)) { F.nove = 0; ve(false); } return; }
      F.nove = 0; if (v > 0.25) ve(true); function ve(anda) { let dx = F.vx / (v || 1), dz = F.vz / (v || 1); if (!anda || dx * fx + dz * fz < 0.3) { dx = fx; dz = fz; } else { const h = Math.hypot(dx + fx, dz + fz); dx = (dx + fx) / h; dz = (dz + fz) / h; } F.lado = c.prefiere || 1; let m = null; for (const [q, at] of [[F.lado * 0.46, 0.68], [-F.lado * 0.46, 0.68], [F.lado * 0.8, 0.1], [-F.lado * 0.8, 0.1], [0, -1.05]]) { const x = ojo.x - dz * q + dx * at, z = ojo.z + dx * q + dz * at; if (sePisa(x, z)) { m = [x, z]; break; } } m ||= F.migas[Math.max(0, F.migas.length - 3)];
        const d = Math.hypot(m[0] - A.x, m[1] - A.z), rapido = cor(v + (d - 0.15) * 1.1, 0.55, 2.7); if (A.modo === 'anda' && A.meta) Object.assign(A.meta, { x: m[0], z: m[1], rapido, seguido: anda, guia: anda ? [F.vx, F.vz] : null }); else if (d > 0.3 || anda) A.ve(m[0], m[1], { rapido, seguido: anda, guia: anda ? [F.vx, F.vz] : null, cerca: 0.12, rodea: true }); } } };
  return F;
}
