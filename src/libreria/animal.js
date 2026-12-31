// Lo que tienen en común todos los animales: estar en un sitio, andar, mirar, dejarse tocar. Cómo se mueven por dentro: bicho.js y posturas.js.
import * as THREE from 'three';
import { V, PI } from './comun.js';
import { Bicho } from './bicho.js';
import { piso } from './terreno.js';
export const cor = THREE.MathUtils.clamp, vuelta = (a) => Math.atan2(Math.sin(a), Math.cos(a)), al = (a, b) => a + Math.random() * (b - a), elige = (l) => l[Math.floor(Math.random() * l.length)], p1 = V(), p2 = V(), p3 = V();
// Lo común: estar en un sitio (x, z), mirar hacia r y andar girando
// ¿ir hasta (x, z) pasaría pegado a ti?
export const cruza = (a, x, z, tu, r = 2.2) => { const dx = x - a.x, dz = z - a.z, k = ((tu.x - a.x) * dx + (tu.z - a.z) * dz) / (dx * dx + dz * dz || 1); return k > 0.03 && Math.hypot(a.x + dx * Math.min(1, k) - tu.x, a.z + dz * Math.min(1, k) - tu.z) < r; };
export class Animal {
  constructor(n, po, o = {}) { this.b = new Bicho(n, o); this.po = po; this.o = o; Object.assign(this, { x: 0, z: 0, y: 0, r: 0, v: 0, est: 'pie', t: 0, fuera: true, ry: 0, S: {}, mimo: 0, ojos: 0, mira: null, parp: al(1, 5), bri: 0, k: 6 }); this.b.g.rotation.order = 'YXZ'; const s = new THREE.Sphere(V(0, this.b.d.alto * 0.5, 0), this.b.d.alto * 1.25); this.b.mallas.forEach((m) => { m.boundingSphere = s; m.frustumCulled = true; }); }
  pon(x, z, r = this.r) { this.x = x; this.z = z; this.r = r; this.v = 0; this.y = 0; this.camino = null; }
  suelo(x, z) { return this.fuera ? piso(x, z) : 0; }
  // un paso hacia (x, z); devuelve lo que falta. vmax en m/s; quieto = a qué distancia se para
  va(x, z, vmax, dt, quieto = 0.1, vale) { const dx = x - this.x, dz = z - this.z, l = Math.hypot(dx, dz), H = this.b.alt; if (l < quieto) { this.v += (0 - this.v) * Math.min(1, dt * 7); this.avanza(dt, vale); return 0; } const d = vuelta(Math.atan2(dx, dz) - this.r), gm = (this.o.gira || 4.2) * dt; this.r += cor(d * dt * 5, -gm, gm); const q = Math.min(vmax, 0.25 * H + (l - quieto) * 2.2) * cor(Math.cos(d) * 1.25, 0.06, 1); this.v += (q - this.v) * Math.min(1, dt * (q > this.v ? 2.6 : 5)); this.giraba = Math.abs(d); this.avanza(dt, vale); return l; }
  avanza(dt, vale) { const x = this.x + Math.sin(this.r) * this.v * dt, z = this.z + Math.cos(this.r) * this.v * dt; if (!vale || vale(x, z) || !vale(this.x, this.z)) { this.x = x; this.z = z; } else if (vale(x, this.z)) this.x = x; else if (vale(this.x, z)) this.z = z; }
  encara(x, z, dt, k = 3) { const d = vuelta(Math.atan2(x - this.x, z - this.z) - this.r); if (Math.abs(d) > 0.12) { const g = cor(d * k, -2.6, 2.6) * dt; this.r += g; this.gv = Math.max(this.gv || 0, Math.min(1, Math.abs(d) * 2)); } return Math.abs(d); }
  // mira con la cabeza a un punto (en las medidas de su sitio)
  ojea(S, P, dt, fuerza = 1) { let a = 0, h = 0; if (P) { const dx = P.x - this.x, dz = P.z - this.z, l = Math.hypot(dx, dz); a = cor(vuelta(Math.atan2(dx, dz) - this.r), -1.25, 1.25); if (Math.abs(vuelta(Math.atan2(dx, dz) - this.r)) > 2) a = 0; h = cor(-Math.atan2(P.y - this.b.d.alto * 0.85 - this.alto0, Math.max(0.35, l)), -0.75, 0.6); } this.ga = (this.ga || 0) + (a * fuerza - (this.ga || 0)) * Math.min(1, dt * 4); this.gh = (this.gh || 0) + (h * fuerza - (this.gh || 0)) * Math.min(1, dt * 4); S.cuy = (S.cuy || 0) + this.ga * 0.8; S.cay = (S.cay || 0) + this.ga * 0.2; S.cue = (S.cue || 0) + this.gh * 0.45; S.cab = (S.cab || 0) + this.gh * 0.55; }
  dibuja(dt, t, S = {}) {
    const b = this.b, H = b.alt; if ((this.gv || 0) > 0.05 && Math.abs(this.v) < 0.1 * H) b.anda(0.5 * H * this.gv, dt, S); else b.anda(this.v, dt, S); this.gv = Math.max(0, (this.gv || 0) - dt * 5); S.y = (S.y || 0) + 0.004 * H * Math.sin(t * 2.2 + b.d.v); S.pec = (S.pec || 0) + 0.012 * Math.sin(t * 2.2 + b.d.v); S.ore = (S.ore || 0) + (Math.sin(t * 0.83 + b.d.v) > 0.985 ? 0.25 : 0);
    this.parp -= dt; const pa = this.parp < 0 ? Math.sin(cor(-this.parp / 0.16, 0, 1) * PI) : 0; if (this.parp < -0.16) this.parp = al(1.5, 6); b.cierra.value += (Math.max(this.ojos, pa, this.o.parpado || 0) - b.cierra.value) * Math.min(1, dt * 22);
    b.hacia(this.po[this.est] || this.po.pie, dt, this.k); b.aplica(S); this.alto0 = this.suelo(this.x, this.z) + this.y; b.g.position.set(this.x, this.alto0, this.z); let tl = 0; if (this.fuera) { const l = b.cz * 1.1, a = this.suelo(this.x + Math.sin(this.r) * l, this.z + Math.cos(this.r) * l), c = this.suelo(this.x - Math.sin(this.r) * l, this.z - Math.cos(this.r) * l); tl = -Math.atan2(a - c, 2 * l); } this.ry += (tl - this.ry) * Math.min(1, dt * 6); b.g.rotation.set(this.ry, this.r, 0);
  }
  // cuánto le tocas: manos en las medidas de su sitio, con lo que se han movido
  toque(manos, r) { let q = null; this.b.g.updateWorldMatrix(true, false); for (const m of manos) { if (!m.on) continue; for (const [A, B, e] of this.o.tacto) { this.b.h[A].getWorldPosition(p1); this.b.h[B].getWorldPosition(p2); const ab = p2.sub(p1), k = cor(p3.copy(m.w).sub(p1).dot(ab) / ab.lengthSq(), 0, 1); if (p3.copy(p1).addScaledVector(ab, k).distanceTo(m.w) < e + (r || 0)) q = m; } } return q; }
  caja(rayo) { this.b.g.updateWorldMatrix(true, false); const h = this.b.h; p1.copy(h.pecho.getWorldPosition(p1)).lerp(h.cadera.getWorldPosition(p2), 0.4); const e = (this.o.radio || this.b.alt * 0.62) + 0.012 * rayo.origin.distanceTo(p1), a = rayo.distanceToPoint(p1), c = rayo.distanceToPoint(h.cabeza.getWorldPosition(p2)); if (a > e && c > e * 0.55) return null; return Math.max(0.05, rayo.origin.distanceTo(a < e ? p1 : p2) - e * 0.6); }
}
// Los que viven por su cuenta alrededor de un sitio (casa)
export class Silvestre extends Animal {
  constructor(n, po, o, casa) { super(n, po, o); this.casa = casa; this.pon(casa[0], casa[1], al(0, 6)); this.g = null; this.sig = al(2, 9); this.que = 'come'; }
  // cita: le has llamado tú. Nadie se acerca si no; al acabar la visita vuelve a su sitio
  // un punto cerca de su sitio, lejos de los troncos y del agua, y que no caiga encima de ti (tu)
  busca(vale, lejosDe, tu) { for (let i = 0; i < 24; i++) { const a = al(0, 6.28), d = al(0.5, this.o.anda), x = this.casa[0] + Math.sin(a) * d, z = this.casa[1] + Math.cos(a) * d; if (vale(x, z) && !(tu && i < 24 && (Math.hypot(x - tu.x, z - tu.z) < 3 || cruza(this, x, z, tu))) && (!lejosDe || Math.hypot(x - lejosDe.x, z - lejosDe.z) > Math.hypot(this.x - lejosDe.x, this.z - lejosDe.z) + 0.6)) return [x, z]; } return null; }
}
