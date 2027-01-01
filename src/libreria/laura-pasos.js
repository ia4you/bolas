// Cómo se mueve Laura: anda por el camino libre, se para, se sienta (sofá, suelo, banco, barca) y se levanta. Devuelve la postura de cada momento.
import * as THREE from 'three';
import { PI } from './comun.js';
import { POSES, mezcla } from './laura-cuerpo.js';
const cor = THREE.MathUtils.clamp, vuelta = (a) => Math.atan2(Math.sin(a), Math.cos(a)), suave = (t) => t * t * (3 - 2 * t);
const libre = (vale, x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.12); for (let i = 1; i <= n; i++) if (!vale(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n)) return false; return true; };
export function crearPasos() {
  const A = { gx: 0, gz: 0, x: 0, z: 0, r: 0, v: 0, modo: 'quieta', k: 0, sitio: null, meta: null, ph: 0, paso: 0, gira: 0, espera: 0,
    get sentada() { return A.modo === 'sentada'; }, get tumbada() { return A.modo === 'sentada' && A.sitio?.tipo === 'cama'; }, get ocupada() { return A.modo !== 'quieta'; },
    pon(x, z, r) { Object.assign(A, { x, z, r, v: 0, modo: 'quieta', k: 0, sitio: null, meta: null, paso: 0, espera: 0, rt: null, gira: 0 }); },
    // ve andando hasta (x, z); al llegar mira hacia r (si se dice)
    ve(x, z, o = {}) { if (A.modo === 'sentada' || A.modo === 'sienta') A.levanta(); if (A.modo === 'alza' && !A.luego) { A.luego = () => A.ve(x, z, o); return; } if (A.modo === 'alza') { A.luego = () => A.ve(x, z, o); return; } A.meta = { x, z, cerca: 0.06, rapido: 0.9, ...o }; A.rt = null; A.modo = 'anda'; A.espera = 0; },
    // s: { tipo, x, z, r, desde: [x, z] } . Primero va hasta «desde», se gira y se sienta
    sienta(s) { A.ve(s.desde[0], s.desde[1], { fin: () => { A.sitio = { ...s, ax: A.x, az: A.z }; A.modo = 'coloca'; A.espera = 0; }, rapido: 0.95, pega: s.pega }); },
    yaSentada(s) { A.pon(s.x, s.z, s.r); A.sitio = { ...s, ax: s.desde[0], az: s.desde[1] }; A.modo = 'sentada'; A.k = 1; },
    levanta() { if (A.tumbada) { const s = A.sitio; A.pon(s.ax, s.az, s.r); A.deCama?.(); return; } if (A.modo === 'sentada' || A.modo === 'sienta') { A.modo = 'alza'; A.luego = null; } },
    para() { if (A.modo === 'anda' || A.modo === 'coloca') { A.modo = 'quieta'; A.meta = null; } },
    mover(dt, c) { // c: { vale, ruta, yo, mira: hacia dónde se gira cuando está quieta o null }
      let v = 0, gira = 0; const hacia = (a, w) => { const d = vuelta(a - A.r), q = cor(d, -1, 1) * Math.min(1, dt * w); A.r = vuelta(A.r + q); gira = Math.abs(q) / Math.max(dt, 1e-4); return Math.abs(d); };
      if (A.modo === 'anda' && A.meta.guia) { const m = A.meta, k = Math.min(1, dt * 7); let qx = m.guia[0] + (m.x - A.x) * 2.6, qz = m.guia[1] + (m.z - A.z) * 2.6; const q = Math.hypot(qx, qz), f = Math.min(1, 3.4 / (q || 1)); qx *= f; qz *= f; // de paseo a tu lado: lleva tu mismo paso
        const ex = A.x - c.yo.x, ez = A.z - c.yo.z, e = Math.hypot(ex, ez); if (e < 0.45 && e > 0.01) { qx += ex / e * (0.45 - e) * 6; qz += ez / e * (0.45 - e) * 6; } A.gx += (qx - A.gx) * k; A.gz += (qz - A.gz) * k; let px = A.x + A.gx * dt, pz = A.z + A.gz * dt; if (!c.vale(px, pz) && c.vale(A.x, A.z)) { if (c.vale(px, A.z)) pz = A.z; else if (c.vale(A.x, pz)) px = A.x; else { px = A.x; pz = A.z; } } A.x = px; A.z = pz; const s = Math.hypot(A.gx, A.gz); if (s > 0.15) hacia(Math.atan2(A.gx, A.gz), 5); A.v += (s - A.v) * Math.min(1, dt * 8); return A.postura(dt, gira); }
      if (A.modo !== 'anda') A.gx = A.gz = 0; else { A.gx = Math.sin(A.r) * A.v; A.gz = Math.cos(A.r) * A.v; }
      if (A.modo === 'anda') { const m = A.meta, dx = m.x - A.x, dz = m.z - A.z, l = Math.hypot(dx, dz); let gx = m.x, gz = m.z; const directo = (m.pega && l < 0.5) || libre(c.vale, A.x, A.z, m.x, m.z);
        if (l < m.cerca || (m.hasta && Math.hypot(c.yo.x - A.x, c.yo.z - A.z) < m.hasta && directo)) { A.modo = 'quieta'; A.meta = null; m.fin?.(); }
        else { if (!directo) { if (!A.rt || (A.rtT -= dt) < 0) { A.rt = c.ruta(A.x, A.z, m.x, m.z); A.rtT = 0.7; } if (A.rt) for (let i = A.rt.length - 1; i >= 0; i--) if (!i || libre(c.vale, A.x, A.z, ...A.rt[i])) { [gx, gz] = A.rt[i]; break; } if (!A.rt) A.espera += dt; } else A.rt = null;
          { const ux = c.yo.x - A.x, uz = c.yo.z - A.z, tx = gx - A.x, tz = gz - A.z, tl = Math.hypot(tx, tz) || 1, en = (ux * tx + uz * tz) / tl, lado = (ux * tz - uz * tx) / tl; // si estás en medio, da un rodeo
            if ((m.fin || (m.rodea && !m.seguido)) && en > 0 && en < tl - 0.1 && Math.abs(lado) < 0.5) for (const s of lado > 0 ? [-1, 1] : [1, -1]) { const x = c.yo.x + s * 0.8 * tz / tl, z = c.yo.z - s * 0.8 * tx / tl; if (libre(c.vale, A.x, A.z, x, z)) { gx = x; gz = z; break; } } }
          const a = Math.atan2(gx - A.x, gz - A.z), f = hacia(a, 4.5), yx = c.yo.x - A.x, yz = c.yo.z - A.z, yl = Math.hypot(yx, yz), tapas = yl < 0.55 && (yx * Math.sin(a) + yz * Math.cos(a)) > 0.25 * yl; v = tapas ? 0 : m.rapido * cor(1.25 - f, 0, 1) * (m.seguido ? 1 : cor(l / 0.35, 0.3, 1)); if (tapas) A.espera += dt; if (A.espera > 3.5) { const q = m; A.espera = 0; if (q.atasco) q.atasco(); else if (!tapas) { A.modo = 'quieta'; A.meta = null; } } }
      } else if (A.modo === 'coloca') { if (hacia(A.sitio.r, 3.2) < 0.06 || (A.espera += dt) > 4) { A.modo = 'sienta'; A.k = 0; } }
      else if (A.modo === 'sienta') { A.k += dt / (A.sitio.tipo === 'suelo' ? 2.4 : 1.7); if (A.k >= 1) { A.k = 1; A.modo = 'sentada'; A.sitio.fin?.(); } }
      else if (A.modo === 'alza') { A.k -= dt / (A.sitio?.tipo === 'suelo' ? 2.1 : 1.5); if (A.k <= 0) { A.k = 0; A.modo = 'quieta'; A.sitio = null; const f = A.luego; A.luego = null; f?.(); } }
      else if (A.modo === 'quieta' && c.mira !== null && Math.abs(vuelta(c.mira - A.r)) > 0.5) A.girando = true;
      if (A.modo === 'quieta' && A.girando) { if (c.mira === null || hacia(c.mira, 1.9) < 0.08) A.girando = false; } else if (A.modo !== 'quieta') A.girando = false;
      A.v += (v - A.v) * Math.min(1, dt * 6); if (A.v < 0.01) A.v = 0; A.x += Math.sin(A.r) * A.v * dt; A.z += Math.cos(A.r) * A.v * dt;
      if (A.sitio && A.modo !== 'coloca') { const q = suave(cor(A.k, 0, 1)), s = A.sitio; A.x = s.ax + (s.x - s.ax) * q; A.z = s.az + (s.z - s.az) * q; if (A.modo === 'sentada') A.r = s.r; }
      return A.postura(dt, gira); },
    postura(dt, gira) {
      const en = A.v > 0.05 ? cor(A.v / 0.5, 0.35, 1) : gira > 0.25 ? 0.5 : 0; A.paso += (en - A.paso) * Math.min(1, dt * 7); const L = 0.3 + 0.2 * A.v; A.ph = (A.ph + dt * Math.max(A.v / (2 * L), A.v < 0.1 && gira > 0.25 ? 0.8 : 0)) % 1;
      if (A.k > 0 && A.sitio) { const t = suave(cor(A.k, 0, 1)); if (A.sitio.tipo === 'suelo') return t < 0.5 ? mezcla(POSES.pie, POSES.agacha, suave(t * 2)) : mezcla(POSES.agacha, POSES.suelo, suave(t * 2 - 1)); const P = mezcla(POSES.pie, POSES[A.sitio.tipo] || POSES.sofa, t); P.pec[0] += 0.5 * Math.sin(PI * t); P.gp[0] += 0.12 * Math.sin(PI * t); return P; }
      if (A.paso < 0.004) return POSES.pie; const P = mezcla(POSES.pie, POSES.pie, 0), w = A.paso, D = 0.6, S = L * D * cor(A.v * 3, 0, 1);
      for (const i of [0, 1]) { const u = (A.ph + i * 0.5) % 1, f = P.pie[i]; let z, y = 0, punta = 0; if (u < D) { const q = u / D; z = S * (1 - 2 * q); punta = 0.5 * cor((q - 0.7) / 0.3, 0, 1) * cor(A.v * 1.5, 0, 1); y = punta * 0.1; } else { const q = (u - D) / (1 - D); z = -S * Math.cos(PI * q); y = 0.05 * Math.sin(PI * q) + 0.05 * (1 - q) ** 2 * cor(A.v * 1.5, 0, 1); punta = (0.5 * (1 - q) - 0.25 * Math.sin(PI * q * q)) * cor(A.v * 1.5, 0, 1); } f[2] += z * w; f[1] += y * w; f[4] = punta * w; f[0] *= 1 - 0.3 * w; }
      const o = Math.sin(A.ph * 2 * PI), b = Math.cos(A.ph * 4 * PI); P.pel[1] -= (0.022 + 0.008 * b + 0.02 * A.v) * w; P.pel[0] = 0.01 * o * w; P.gp = [0.02 * A.v, -0.06 * Math.cos(A.ph * 2 * PI) * w, 0.022 * o * w]; P.pec = [0.03 * A.v, 0.09 * Math.cos(A.ph * 2 * PI) * w, -0.03 * o * w]; return P; } };
  return A;
}
