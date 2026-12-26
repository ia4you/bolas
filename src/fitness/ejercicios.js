// Los ejercicios: cuerda, puerta, giro, costado y puntillas; la bola gigante de las sentadillas y la bola de piedra.
// Todo se hace sin mover los pies. Las gafas solo ven la cabeza y las dos manos: con eso se cuentan las repeticiones.
import * as THREE from 'three';
import { cuerpoMalo, lisa } from '../persecucion/bolas.js';
import { Bloque } from '../persecucion/piezas.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), corta = THREE.MathUtils.clamp, suave = (t) => { t = corta(t, 0, 1); return t * t * (3 - 2 * t); };
const E = new THREE.SphereGeometry(1, 26, 18), LILA = 0x9a62ff, VERDE = 0x35a06a, FRESA = 0xd8436b, AZUL = 0x3a7fd0, CORAL = 0xff6f5e, TURQUESA = 0x35c9bd, SOGA = 0xe2b56c;
const col = (c) => new THREE.Color(c), Z1 = V(0, 0, 1), v1 = V(), v2 = V(), v3 = V();
// frases: cuánto dura (en frases de 8 tiempos); metas: repeticiones en suave, media y fuerte
export const EJERCICIOS = {
  C: { n: 'La cuerda', zona: 'Espalda', frases: 3, metas: [7, 9, 11], aviso: '¡Tira fuerte!', di: 'Agarra la cuerda y tira hacia ti', corrige: 'Las dos manos en la cuerda' },
  P: { n: 'La puerta', zona: 'Pecho y brazos', frases: 2, metas: [5, 5, 5], seg: true, aviso: '¡Empuja y aguanta!', di: 'Manos en la puerta: empuja', corrige: 'Estira los brazos y aguanta' },
  G: { n: 'Gran giro', zona: 'Cintura', frases: 3, metas: [5, 6, 8], aviso: '¡Gira y lanza!', di: 'Coge la bola y gira el cuerpo', corrige: 'Cógela con las dos manos' },
  L: { n: 'Al costado', zona: 'Abdomen', frases: 3, metas: [7, 9, 11], aviso: '¡Dóblate al lado!', di: 'Baja la mano por el costado', corrige: 'Mira abajo, a tu lado' },
  U: { n: 'Alcanza', zona: 'Gemelos y hombros', frases: 3, metas: [10, 13, 16], aviso: '¡De puntillas!', di: 'Sube los talones y toca la bola', corrige: 'Estira el brazo hacia arriba' }
};
const patas = (r, c) => { const b = new Bloque(); for (const q of [-1, 1]) b.pon(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 14), 0x2b2836, [q * r * 0.42, 0.36, 0]).pon(E, c, [q * r * 0.45, 0.1, 0.08], { esc: [0.12, 0.09, 0.2] }); return b.geo(); };

export function crearEjercicios({ todo, j, cabeza, centro, punyos, vibra, son, salpicar, flotar, decir, avisar, gritar, sombra, sentado, nivel }) {
  const malla = (g, padre = todo, m = lisa) => { const x = new THREE.Mesh(g, m); padre.add(x); return x; }, grupo = () => { const g = new THREE.Group(); g.visible = false; todo.add(g); return g; };
  const P = punyos.map((m) => m.pos), vivas = () => punyos[0].viva && punyos[1].viva;

  // ---------- Los decorados: se hacen una vez y se guardan ----------
  const cu = (() => {
    const g = grupo(), mala = new THREE.Group(), cuerpo = malla(cuerpoMalo(2, LILA), mala); cuerpo.scale.setScalar(0.55); malla(patas(0.55, 0xffcf3f), g); g.children[0].visible = true; g.add(mala);
    const cinto = malla(new Bloque().pon(new THREE.TorusGeometry(0.555, 0.036, 10, 48), SOGA, [0, -0.1, 0], { rot: [Math.PI / 2, 0, 0] }).pon(E, 0xc8934a, [0, -0.1, 0.57], { esc: 0.07 }).geo(), mala), b = new Bloque(), vueltas = 20, n = 160;
    for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= n; i++) { const a = i / n * vueltas * 6.2832 + k * 2.0944; pts.push(V(Math.cos(a) * 0.014, Math.sin(a) * 0.014, i / n)); } b.pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, 0.0155, 6), [SOGA, 0xd29f55, 0xeec587][k]); }
    const soga = malla(b.geo()); soga.visible = false; const s = sombra(0, -20, 1.4); return { g, mala, cinto, pies: g.children[0], soga, s, vueltas };
  })();
  const pu = (() => {
    const g = grupo(), b = new Bloque(); for (let i = 0; i < 6; i++) b.pon(new THREE.BoxGeometry(0.245, 1.42 + (i % 2) * 0.03, 0.07), [0xb87a45, 0xa96c3a, 0xc48850][i % 3], [-0.625 + i * 0.25, 0.8, -0.035]);
    for (const y of [0.42, 1.28]) { b.pon(new THREE.BoxGeometry(1.52, 0.13, 0.03), 0x7d5130, [0, y, 0.012]); for (let i = 0; i < 6; i++) b.pon(E, 0xffcf3f, [-0.625 + i * 0.25, y, 0.03], { esc: 0.02 }); }
    for (const [x, c] of [[-0.6, LILA], [-0.24, LILA], [0.24, VERDE], [0.56, VERDE]]) for (const k of [-1, 0, 1]) b.pon(E, c, [x + k * 0.045, 1.525, 0], { esc: [0.026, 0.05, 0.034] }); malla(b.geo(), g);
    const malas = [[2, LILA, 0.4, -0.42, 1.5, -0.52], [1, VERDE, 0.35, 0.42, 1.54, -0.5], [2, AZUL, 0.3, 0.02, 1.8, -1.0]].map(([i, c, r, x, y, z]) => { const m = malla(cuerpoMalo(i, c), g); m.scale.setScalar(r); m.position.set(x, y, z); m.userData.y = y; return m; }); return { g, malas };
  })();
  const gi = (() => {
    const g = grupo(), bola = malla(new Bloque().pon(E, 0xffcf3f).pon(new THREE.TorusGeometry(1, 0.05, 8, 44), 0xffffff, [0, 0, 0], { rot: [0.5, 0.5, 0] }).geo(), g); bola.scale.setScalar(0.14);
    const malas = [[1, VERDE], [0, FRESA]].map(([i, c], k) => { const q = new THREE.Group(), m = malla(cuerpoMalo(i, c), q); m.scale.setScalar(0.45); m.position.y = 0.95; malla(patas(0.45, 0xffcf3f), q); g.add(q); q.userData = { m, c: col(c), k, lado: k ? 1 : -1, caida: 9 }; return q; }); return { g, bola, malas };
  })();
  const la = (() => { const g = grupo(), tocon = new Bloque().pon(new THREE.CylinderGeometry(0.15, 0.18, 1, 24), 0x8a5a34, [0, -0.5, 0]).pon(new THREE.CylinderGeometry(0.152, 0.152, 0.02, 24), SOGA, [0, 0.005, 0]).geo(); return { g, lados: [[1, VERDE], [2, LILA]].map(([i, c], k) => { const q = new THREE.Group(); malla(tocon, q); const m = malla(cuerpoMalo(i, c), q); g.add(q); return { q, m, c: col(c), s: k ? 1 : -1, alto: 0, plano: 0 }; }) }; })();
  const pt = (() => {
    const g = grupo(); malla(new Bloque().pon(new THREE.CylinderGeometry(0.05, 0.065, 3.4, 16), 0x8a5a34, [0, 0, 0], { rot: [0, 0, 1.55] }).geo(), g);
    const bolas = [CORAL, TURQUESA].map((c, k) => { const q = new THREE.Group(), b = new Bloque().pon(E, c); for (const s of [-1, 1]) b.pon(E, 0xffffff, [s * 0.32, -0.1, 0.9], { esc: [0.22, 0.27, 0.13] }).pon(E, 0x140a10, [s * 0.3, -0.14, 1.01], { esc: [0.11, 0.14, 0.05] }); b.pon(new THREE.TorusGeometry(0.3, 0.05, 8, 20, Math.PI), 0x3a0c14, [0, -0.42, 0.86], { rot: [0.5, 0, Math.PI] }); const m = malla(b.geo(), q); m.scale.setScalar(0.12); m.rotation.x = 0.35; const hilo = malla(new Bloque().pon(new THREE.CylinderGeometry(0.006, 0.006, 1, 6), SOGA, [0, 0.5, 0]).geo(), q); g.add(q); return { q, m, hilo, c: col(c), s: k ? 1 : -1, baja: 0 }; }); return { g, bolas };
  })();

  let e = null; // el ejercicio en marcha
  const GRUPO = { C: cu.g, P: pu.g, G: gi.g, L: la.g, U: pt.g };
  function quitar() { if (!e) return; e.g.visible = cu.soga.visible = false; cu.s.position.z = 60; e = null; }
  function empezar(k, T, seg) {
    quitar(); const d = EJERCICIOS[k]; e = { ...d, k, T, fin: T + seg, tope: T + seg + 2 * j.seg, meta: d.metas[nivel()], cuenta: 0, g: GRUPO[k], cx: centro.x, cz: centro.z, h: j.alto, hecho: false, prog: 0, lado: k === 'G' ? 1 : 0, quieto: 0, giro: 0, ext: 9, rec: -9, dentro: true, z: -4, vuelo: null, cogida: false }; e.g.position.set(e.cx, 0, e.cz); e.g.visible = true; j.ejercicios++;
    if (k === 'P') e.g.scale.y = e.h / 1.62; if (k === 'G') for (const q of gi.malas) q.userData.caida = 9; if (k === 'L') la.lados.forEach((l) => { l.alto = l.plano = 0; }); if (k === 'U') pt.bolas.forEach((b) => { b.baja = 0; });
    avisar(d.aviso, 2.4); gritar(d.aviso); decir(d.di, 3.6, 4, 0.8);
  }
  function suma(p, color, m) { // una repetición buena
    e.cuenta = Math.min(e.meta, e.cuenta + 1); e.quieto = 0; j.reps++; j.racha++; j.mejor = Math.max(j.mejor, j.racha); j.puntos += 60; if (m) vibra(m, 0.6, 70); else punyos.forEach((q) => vibra(q, 0.6, 80)); son.tiron(e.cuenta / e.meta); if (p) salpicar(p, color, 16, v3.set(0, 0.4, -0.6), 1); if (e.cuenta >= e.meta) completa(); else if (e.cuenta === Math.ceil(e.meta / 2)) decir('¡Vas por la mitad!', 1.8, 2, 0.8);
  }
  function completa() { e.hecho = true; e.fuera = 0; j.completos++; j.puntos += 250; son.gana(); avisar('¡Conseguido! +250', 1.8, '#8fe8dc'); decir('¡Muy bien! ¡Seguimos!', 2.4, 4, 1); if (e.k === 'C') salpicar(v2.copy(cu.mala.position).add(e.g.position), col(LILA), 50, v3.set(0, 1, 0), 1.5); if (e.k === 'P') for (const m of pu.malas) salpicar(v2.copy(m.position).add(e.g.position), col(LILA), 14, v3.set(0, 1, -2), 1.4); }

  const mover = {
    C(dt, r, ent, sal) {
      const y = e.h - 0.42; e.prog += (e.cuenta / e.meta - e.prog) * Math.min(1, dt * 5); const lejos = 2.9 - 1.35 * e.prog + (1 - ent) * 5 + sal * sal * 6; let tira = 0;
      if (r <= 0 && !e.hecho && vivas()) {
        const zm = (P[0].z + P[1].z) / 2 - e.cz, en = P.every((p) => Math.abs(p.y - y) < 0.34 && Math.abs(p.x - e.cx) < 0.36);
        if (en) { const dz = e.antes === undefined ? 0 : corta(zm - e.antes, -0.1, 0.1); e.antes = zm; if (dz > 0) { e.giro += dz * 40; tira = 1; } e.ext = Math.min(e.ext, zm); if (e.lista) { if (zm - e.ext > 0.2 && zm > -0.44) { e.lista = false; e.rec = zm; suma(null); } } else { e.rec = Math.max(e.rec, zm); if (e.rec - zm > 0.15 || zm < -0.42) { e.lista = true; e.ext = zm; } } } else e.antes = undefined;
      }
      e.fuerza = (e.fuerza || 0) + (tira - (e.fuerza || 0)) * Math.min(1, dt * 10); const t = j.reloj, x = Math.sin(t * 9) * 0.02 * (1 + e.fuerza);
      cu.mala.position.set(x, 0.98 + sal * 0.5, -lejos); cu.mala.rotation.set(-0.28 + e.fuerza * 0.42 + sal * 7, 0, Math.sin(t * 7) * 0.05); cu.pies.position.set(x, 0, -lejos + 0.18 - e.fuerza * 0.14); cu.s.position.set(e.cx, 0.05, e.cz - lejos);
      v1.set(e.cx, y, e.cz + 0.12); v2.set(e.cx + x, 0.9, e.cz - lejos + 0.56); cu.soga.visible = !e.hecho && ent > 0.02; cu.soga.position.copy(v1); v3.copy(v2).sub(v1); const l = v3.length(); cu.soga.quaternion.setFromUnitVectors(Z1, v3.divideScalar(l)); cu.soga.rotateZ(e.giro); cu.soga.scale.set(1, 1, l);
    },
    P(dt, r, ent, sal) {
      let z = -0.42; e.empuja = false;
      if (r <= 0 && !e.hecho && vivas()) { const zm = (P[0].z + P[1].z) / 2 - e.cz; if (P.every((p) => p.y > e.h - 0.85 && p.y < e.h + 0.08 && Math.abs(p.x - e.cx) < 0.65) && zm < -0.28) { z = Math.min(z, zm - 0.11); if (zm < -0.42) { e.empuja = true; const antes = Math.floor(e.cuenta); e.cuenta = Math.min(e.meta, e.cuenta + dt); e.quieto = 0; if ((e.zumba = (e.zumba || 0) + dt) > 0.22) { e.zumba = 0; punyos.forEach((m) => vibra(m, 0.22, 60)); } if (Math.floor(e.cuenta) > antes) { j.racha++; j.mejor = Math.max(j.mejor, j.racha); j.puntos += 60; j.reps++; if (e.cuenta < e.meta) son.tiron(e.cuenta / e.meta); } if (e.cuenta >= e.meta) completa(); } } }
      z = Math.min(z, cabeza.z - e.cz - 0.36); e.z = r > 0 ? z - (1 - ent) * 5 : e.z + (z - e.z) * Math.min(1, dt * (e.empuja ? 14 : 4)); const s = sal * sal; e.g.position.set(e.cx + Math.sin(j.reloj * 13) * 0.004 * (e.empuja ? 1 : 0), -s * 1.9, e.cz + e.z - s * 3); e.g.rotation.x = -s * 1.2;
      pu.malas.forEach((m, i) => { m.position.y = m.userData.y + Math.sin(j.reloj * (7 + i) + i * 2) * 0.035; m.rotation.z = Math.sin(j.reloj * 5 + i) * 0.1; });
    },
    G(dt, r, ent, sal) {
      const yb = e.h - 0.5, s = e.lado; for (const q of gi.malas) { const u = q.userData; u.caida += dt; const f = corta(u.caida / 0.9, 0, 1), vive = u.caida > 1.1 ? 1 : 0; q.position.set(u.lado * 1.15, -(1 - ent) * 1.8 - sal * 2, -2.3); q.rotation.y = -u.lado * 0.45; u.m.rotation.z = Math.sin(j.reloj * 6 + u.k) * 0.08; u.m.rotation.x = vive ? 0 : -Math.sin(f * Math.PI) * 1.1; u.m.scale.setScalar(0.45 * (vive ? 1 : 1 - 0.35 * Math.sin(f * Math.PI))); }
      if (e.vuelo) { const w = e.vuelo; w.t += dt / 0.42; const q = gi.malas[w.a]; v1.set(q.position.x, 0.95, q.position.z); gi.bola.position.lerpVectors(w.p, v1, Math.min(1, w.t)); gi.bola.position.y += Math.sin(Math.min(1, w.t) * Math.PI) * 0.35; gi.bola.rotation.y += dt * 14; if (w.t >= 1) { q.userData.caida = 0; salpicar(v2.copy(v1).add(e.g.position), q.userData.c, 26, v3.set(0, 0.6, -1), 1.2); son.golpe(0.8, false); e.vuelo = null; } gi.bola.visible = true; return; }
      gi.bola.visible = !e.hecho && ent > 0.9; gi.bola.scale.setScalar(0.14); if (e.hecho) return; const casa = v1.set(s * 0.36, yb, -0.32);
      if (!e.cogida) { gi.bola.position.copy(casa); gi.bola.position.y += Math.sin(j.reloj * 5) * 0.015; if (r <= 0 && vivas()) { v2.copy(casa).add(e.g.position); if (P.every((p) => p.distanceTo(v2) < 0.33)) { e.cogida = true; e.quieto = 0; punyos.forEach((m) => vibra(m, 0.35, 50)); son.toque(); } } }
      else { v2.addVectors(P[0], P[1]).multiplyScalar(0.5).sub(e.g.position); gi.bola.position.lerp(v2, Math.min(1, dt * 30)); if (P[0].distanceTo(P[1]) > 0.75 || !vivas()) e.cogida = false; else if (-s * v2.x > 0.2) { e.cogida = false; e.vuelo = { t: 0, p: gi.bola.position.clone(), a: s > 0 ? 0 : 1 }; e.lado = -s; suma(null); } }
    },
    L(dt, r, ent, sal) {
      const y = sentado() ? e.h - 0.74 : e.h * 0.375; la.lados.forEach((l, i) => {
        const toca = r <= 0 && !e.hecho && e.lado === i; l.alto += ((toca ? 1 : 0.25) - l.alto) * Math.min(1, dt * 9); l.plano = Math.max(0, l.plano - dt * 3.2); l.q.position.set(l.s * 0.42, y - 0.16 - (1 - ent) * 1.2 - sal * 1.4, -0.24); const a = 0.15 * (0.55 + 0.45 * l.alto); l.m.scale.set(a * (1 + 0.5 * l.plano), a * (1 - 0.62 * l.plano), a * (1 + 0.5 * l.plano)); l.m.position.y = l.m.scale.y * 0.9; l.m.rotation.set(-0.75, -l.s * 0.35, Math.sin(j.reloj * 8) * 0.1 * l.alto);
        const m = punyos[i]; if (!toca || !m.viva) return; const dx = m.pos.x - e.cx - l.s * 0.42, dz = m.pos.z - e.cz + 0.24, agachado = cabeza.y < e.h - (sentado() ? 0.6 : 0.42); if (Math.hypot(dx, dz) < 0.26 && m.pos.y < y + 0.12) { if (agachado) { if ((e.regana || 0) < j.reloj) { e.regana = j.reloj + 3; decir('De lado, sin doblar las rodillas', 2.4, 3, 0.3); } return; } l.plano = 1; suma(v2.copy(l.q.position).add(e.g.position), l.c, m); e.lado = 1 - i; }
      });
    },
    U(dt, r, ent, sal) {
      const y = e.h + (sentado() ? 0.5 : 0.57); pt.g.children[0].position.set(0, y + 0.62 + (1 - ent) * 2 + sal * 2, -0.62); pt.bolas.forEach((b, i) => {
        const toca = r <= 0 && !e.hecho && e.lado === i; b.baja += ((toca ? 1 : 0) - b.baja) * Math.min(1, dt * 10); const yy = y + 0.36 * (1 - b.baja) + (1 - ent) * 2 + sal * 2; b.q.position.set(b.s * 0.17, yy, -0.36 - 0.2 * (1 - b.baja)); b.q.rotation.z = Math.sin(j.reloj * 3 + i) * 0.06; b.hilo.position.y = 0.1; b.hilo.scale.y = Math.max(0.1, pt.g.children[0].position.y - yy - 0.1);
        const m = punyos[i]; if (!toca || b.baja < 0.7 || !m.viva) return; if (m.pos.distanceTo(v2.copy(b.q.position).add(e.g.position)) < 0.215) { const talones = cabeza.y > e.h + 0.025; if (talones) { j.puntos += 30; flotar('¡Talones!', v1.set(v2.x * 1.5, v2.y - 0.1, v2.z - 0.6), '#ffe27a'); } suma(v2.copy(b.q.position).add(e.g.position), b.c, m); b.baja = 0; e.lado = 1 - i; }
      });
    }
  };
  function paso(dt) {
    if (!e) return; const r = e.T - j.reloj, ent = suave((1.1 - r) / 1.1); if (!e.hecho && j.reloj > e.fin) { e.hecho = true; e.fuera = 0; const casi = e.cuenta >= e.meta * 0.6; decir(casi ? '¡Casi! A la próxima sale' : 'Tranqui, poco a poco', 2.4, 3, 0.5); }
    e.g.visible = true; if (e.hecho) e.fuera += dt; const sal = e.hecho && !e.vuelo ? suave(e.fuera / 0.9) : 0; mover[e.k](dt, r, ent, sal); if (sal >= 1) { quitar(); return; }
    if (r < 0 && !e.hecho) { e.quieto += dt; if (e.quieto > 3.6) { e.quieto = 0; decir(e.corrige, 2.4, 3, 0.3); } }
  }
  // En la pantalla, sin gafas: cada toque es una repetición
  function tocar() { if (!e || e.hecho || e.T > j.reloj || e.vuelo) return !!e; if (e.k === 'P') { e.cuenta = Math.min(e.meta, e.cuenta + 1); j.reps++; son.tiron(e.cuenta / e.meta); if (e.cuenta >= e.meta) completa(); } else if (e.k === 'G') { e.vuelo = { t: 0, p: gi.bola.position.clone(), a: e.lado > 0 ? 0 : 1 }; e.lado = -e.lado; suma(null); } else if (e.k === 'C') { e.giro += 6; suma(null); } else { const l = (e.k === 'L' ? la.lados : pt.bolas)[e.lado]; if (e.k === 'L') l.plano = 1; else l.baja = 0; suma(v2.copy(l.q.position).add(e.g.position), l.c, punyos[e.lado]); e.lado = 1 - e.lado; } return true; }

  // ---------- La bola gigante de las sentadillas: solo se esquiva ----------
  const RG = 0.9, RX = 0.66, gigaG = cuerpoMalo(2, LILA), railes = grupo(); { const b = new Bloque(); for (const s of [-1, 1]) { b.pon(new THREE.CylinderGeometry(0.05, 0.05, 22, 14), 0xb87a45, [s * RX, 0, -9.6], { rot: [Math.PI / 2, 0, 0] }); for (let z = 1; z > -20; z -= 3) b.pon(new THREE.CylinderGeometry(0.045, 0.06, 1.7, 12), 0x8a5a34, [s * (RX + 0.09), -0.87, z]).pon(new THREE.TorusGeometry(0.07, 0.026, 8, 20), 0xffcf3f, [s * RX, 0, z]); } malla(b.geo(), railes); } let sube = 0, hayGiga = 0;
  function giga(b) { const m = malla(gigaG, b.g); m.scale.setScalar(RG); b.malla = m; b.dentro = b.bien = 0; b.s = sombra(0, -20, 1.9); }
  function moverGiga(b, r, dt) { // devuelve true cuando ya ha pasado del todo
    hayGiga = j.reloj + 1.1; const lejos = r > 1 ? 2.1 * r + 3 * (r - 1) ** 2 : 2.1 * r; b.sube = b.sube || 0; const falta = Math.abs(r) < 0.62 ? Math.max(0, cabeza.y + 0.16 - b.y - RG + Math.sqrt(Math.max(0, RG * RG - (lejos * 0.8) ** 2)) - 0.06) : 0; b.sube += (falta - b.sube) * Math.min(1, dt * (falta > b.sube ? 30 : 5)); // si no te agachas, salta por encima de ti: nunca te atraviesa
    b.g.position.set(b.cx, b.y + 0.06 + RG + b.sube, centro.z - lejos); b.malla.rotation.x = Math.sin(j.reloj * 5) * 0.12; b.malla.rotation.z = Math.sin(j.reloj * 3.4) * 0.1; b.s.position.set(b.cx, 0.05, b.g.position.z); railes.position.set(b.cx, b.y + 0.06 + RG - Math.sqrt(RG * RG - RX * RX) - 0.03 - 1.9 * (1 - sube), centro.z);
    if (Math.abs(r) < 0.2) { b.dentro++; if (cabeza.y < b.y + 0.06) b.bien++; } if (r < -0.2 && !b.hecho) { b.ok = b.bien >= b.dentro * 0.6; return 'juzga'; } return r < -0.75;
  }

  // ---------- La bola de piedra ----------
  const RK = 0.53, roca = (() => {
    let sem = 21; const az = () => (sem = (sem * 16807) % 2147483647) / 2147483647, N = 24, semillas = Array.from({ length: N }, (_, i) => { const y = 1 - 2 * (i + 0.5) / N, a = i * 2.39996 + 0.5, w = Math.sqrt(1 - y * y); return V(Math.cos(a) * w + (az() - 0.5) * 0.25, y, Math.sin(a) * w + (az() - 0.5) * 0.25).normalize(); });
    const ip = new THREE.IcosahedronGeometry(1, 9).attributes.position, celdas = Array.from({ length: N }, () => []);
    for (let i = 0; i < ip.count; i += 3) { const t = [0, 1, 2].map((k) => V().fromBufferAttribute(ip, i + k).normalize()), c = t[0].clone().add(t[1]).add(t[2]).normalize(); if (c.z > 0.5 && Math.abs(c.x) < 0.66 && c.y > -0.5 && c.y < 0.62) continue; let m = 0, d = -2; semillas.forEach((q, k) => { const p = q.dot(c); if (p > d) { d = p; m = k; } }); celdas[m].push(t); }
    const g = grupo(), cuerpo = new THREE.Group(), mat = lisa.clone(), nucleo = malla(cuerpoMalo(2, 0x5d5f78), cuerpo, mat), piedra = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }), clave = (v) => v.toArray().map((x) => x.toFixed(4)).join(); g.add(cuerpo);
    const placas = celdas.filter((t) => t.length > 3).map((tris) => {
      const pos = [], borde = new Map(), cen = V(); tris.forEach((t) => t.forEach((v) => cen.add(v))); cen.normalize(); const en = (v, r) => v.clone().lerp(cen, 0.045).normalize().multiplyScalar(r + 0.018 * Math.sin(v.x * 19) * Math.cos(v.y * 17 + v.z * 13));
      for (const t of tris) { pos.push(...t.flatMap((v) => en(v, 1.13).toArray())); for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], ab = clave(a) + '|' + clave(b), ba = clave(b) + '|' + clave(a); if (borde.has(ba)) borde.delete(ba); else borde.set(ab, [a, b]); } }
      for (const [a, b] of borde.values()) { const A = en(a, 1.13).toArray(), B = en(b, 1.13).toArray(), C = en(a, 0.98).toArray(), D = en(b, 0.98).toArray(); pos.push(...A, ...C, ...B, ...B, ...C, ...D); }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.computeVertexNormals(); const color = new THREE.Color(0xb4b9cc).offsetHSL((az() - 0.5) * 0.03, 0, (az() - 0.5) * 0.09), cs = new Float32Array(pos.length); for (let i = 0; i < cs.length; i += 3) color.toArray(cs, i); q.setAttribute('color', new THREE.BufferAttribute(cs, 3)); const m = malla(q, cuerpo, piedra); m.userData = { cen, v: V(), w: V(), suelta: false }; return m;
    }).sort((a, b) => b.userData.cen.z - a.userData.cen.z);
    // grietas de luz: van apareciendo con setDrawRange
    const gr = new Bloque(), raya = (p, d, n, gordo) => { let a = p.clone(); for (let i = 0; i < n; i++) { const z = a.clone().addScaledVector(d, 0.13 + az() * 0.08).add(V((az() - 0.5) * 0.13, (az() - 0.5) * 0.13, 0)).normalize(), A = a.clone().multiplyScalar(1.004), B = z.clone().multiplyScalar(1.004), ro = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())), k = gordo * (1 - i / n * 0.75); gr.pon(new THREE.CylinderGeometry(k * 0.8, k, A.distanceTo(B) * 1.08, 6, 1, true), i % 2 ? 0xffb03a : 0xffc95a, A.clone().add(B).multiplyScalar(0.5).toArray(), { rot: [ro.x, ro.y, ro.z] }); a = z; } };
    for (let k = 0; k < 7; k++) { const c = V([0.5, -0.5, 0, 0.62, -0.62, 0.2, -0.25][k], [0.1, 0.15, 0.62, -0.35, -0.3, -0.62, 0.45][k], 0.8).normalize(); for (let q = 0; q < 4; q++) { const a = q / 4 * 6.283 + k; raya(c, V(Math.cos(a), Math.sin(a), 0), 4, 0.022); } } const grietas = malla(gr.geo(), cuerpo, new THREE.MeshBasicMaterial({ vertexColors: true })), total = grietas.geometry.attributes.position.count;
    const pies = malla(patas(RK, CORAL), g), s = sombra(0, 60, 1.7);
    // la bolita asustada que había dentro
    const ch = new Bloque().pon(E, LILA); for (const q of [-1, 1]) ch.pon(new THREE.ConeGeometry(0.14, 0.36, 10), 0xf0e2c0, [q * 0.5, 0.95, 0], { rot: [0, 0, -q * 0.6] }).pon(E, 0xffffff, [q * 0.34, 0.2, 0.84], { esc: [0.28, 0.33, 0.16] }).pon(E, 0x140a10, [q * 0.32, 0.22, 0.99], { esc: [0.08, 0.1, 0.04] }).pon(new THREE.CapsuleGeometry(0.045, 0.24, 3, 8), 0x0f0b14, [q * 0.36, 0.66, 0.8], { rot: [0, 0, q * 1.2] }); ch.pon(E, 0x3a0c14, [0, -0.36, 0.9], { esc: [0.17, 0.2, 0.08] });
    const chica = malla(ch.geo(), g); return { g, cuerpo, nucleo, mat, placas, grietas, total, pies, s, chica };
  })();
  let k = null; const PINTURAS = [LILA, CORAL, TURQUESA, 0xffcf3f, 0xff7eb6].map(col), GRIS = col(0x9aa0b6);
  function piedra(T, seg) {
    const fm = j.golpes > 8 ? j.fuerzas / j.golpes : 0.4, vida = [18, 24, 26][nivel()]; k = { T, fin: T + seg, tope: T + seg + 3 * j.seg, vida, total: vida, flojo: corta(fm * 0.55, 0.08, 0.25), fuerte: corta(fm * 1.35, 0.35, 0.72), y: j.alto - 0.32, cx: centro.x, golpe: 0, gira: 0, rota: -1, seva: -1, ultima: 0 }; j.piedras++;
    roca.g.visible = roca.nucleo.visible = roca.pies.visible = roca.grietas.visible = true; roca.chica.visible = false; roca.mat.emissive.setHex(0x15101c); roca.grietas.geometry.setDrawRange(0, 0); roca.placas.forEach((m) => { m.visible = true; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.setScalar(1); m.userData.suelta = false; });
  }
  function soltar(m, f) { const u = m.userData; if (u.suelta) return; u.suelta = true; u.v.copy(u.cen).multiplyScalar(1.6 * f).add(v3.set((Math.random() - 0.5) * 1.5, 1.5 * f, u.cen.z > 0 ? -0.6 : 0)); if (Math.abs(u.v.x) < 1 && u.cen.z > 0) u.v.x = (u.cen.x < 0 ? -1 : 1) * (1.2 + Math.random()); u.v.z = Math.min(u.v.z, 0.2); u.w.randomDirection().multiplyScalar(5); }
  function pegar(m, f, dir) {
    if (!k || k.rota >= 0 || k.seva >= 0) return; m.golpea = 0.12; k.golpe = 1; k.gira = m.i ? 1 : -1; k.ultima = f; j.fuerza += (f - j.fuerza) * 0.25; v2.copy(m.pos);
    if (f < k.flojo) { vibra(m, 0.25, 40); son.rebota(); k.rebotes = (k.rebotes || 0) + 1; if (k.rebotes % 4 === 0) decir('¡Más fuerte! Gira la cadera', 2, 3, 0.4); return; }
    const q = f >= k.fuerte ? 2 : 1; vibra(m, q > 1 ? 1 : 0.7, q > 1 ? 130 : 80); son.piedra(q); salpicar(v2, GRIS, 7 * q, dir, 0.8); k.vida -= q; j.puntos += 20 * q; j.racha++; j.mejor = Math.max(j.mejor, j.racha); if (q > 1) flotar('¡Golpazo!', v1.set(v2.x * 1.5, v2.y + 0.42, v2.z - 0.35), '#ffe27a');
    const d = 1 - Math.max(0, k.vida) / k.total; roca.grietas.geometry.setDrawRange(0, Math.floor(roca.total / 36 * d) * 36); roca.mat.emissive.setHex(0x15101c).lerp(col(0x7a2a10), d * 0.75); const caen = Math.floor(d * roca.placas.length * 0.6); for (let i = 0; i < caen; i++) soltar(roca.placas[(i * 5) % roca.placas.length], 0.8);
    if (k.vida <= 0) { k.rota = 0; j.rotas++; j.puntos += 500; roca.placas.forEach((p) => soltar(p, 1.5)); roca.nucleo.visible = roca.pies.visible = roca.grietas.visible = false; roca.chica.visible = true; v1.set(k.cx, k.y, centro.z - 0.46 - RK); PINTURAS.forEach((c) => salpicar(v1, c, 34, v3.set(0, 1, -0.5), 1.7)); son.gana(); avisar('¡Rota! +500', 2.4); decir('¡La has roto! Qué fuerza', 3, 5, 1); return true; } if (k.vida === Math.floor(k.total / 2)) decir('¡Se agrieta! ¡Sigue!', 2, 3, 0.9);
  }
  function moverPiedra(dt) {
    if (!k) return; roca.g.visible = true; const r = k.T - j.reloj, t = j.reloj; k.golpe = Math.max(0, k.golpe - dt * 5); if (r < 2 && !k.avisa) { k.avisa = true; son.campana(); avisar('¡Defiéndete!', 2.8, '#ff9d8e'); gritar('¡Defiéndete!'); decir('¡Rómpela! Dale fuerte', 3, 4, 0.8); }
    if (k.rota < 0 && k.seva < 0 && t > k.fin) { k.seva = 0; son.burla(); decir(k.vida < k.total * 0.4 ? '¡Casi la rompes!' : 'La próxima cae, ya verás', 2.6, 4, 0.4); } if (k.seva >= 0) k.seva += dt; if (k.rota >= 0) k.rota += dt;
    const z = -0.46 - RK - (r > 0 ? r * 4.5 + r * r : 0) - Math.max(0, k.seva) ** 2 * 6 - k.golpe * 0.05; roca.g.position.set(k.cx, 0, centro.z + z); roca.cuerpo.position.y = k.y + (r > 0 ? Math.abs(Math.sin(t * 6)) * 0.07 : Math.sin(t * 3) * 0.015); roca.cuerpo.scale.setScalar(RK); roca.nucleo.scale.set(1 + k.golpe * 0.03, 1 - k.golpe * 0.03, 1 - k.golpe * 0.05); roca.cuerpo.rotation.set(0.04, k.gira * k.golpe * 0.1, 0.05 + Math.sin(t * 4) * 0.03 + k.gira * k.golpe * 0.06); roca.pies.scale.y = Math.max(0.5, (k.y - RK * 0.8) / 0.6); roca.s.position.set(k.cx, 0.05, centro.z + z);
    for (const m of roca.placas) { const u = m.userData; if (!u.suelta || !m.visible) continue; u.v.y -= 5 * dt; m.position.addScaledVector(u.v, dt / RK); m.rotation.x += u.w.x * dt; m.rotation.y += u.w.y * dt; const e2 = m.scale.x - dt * 0.75; if (e2 < 0.05) m.visible = false; else m.scale.setScalar(e2); }
    if (k.rota >= 0) { const f = k.rota; roca.chica.scale.setScalar(0.24); roca.chica.position.set(Math.max(0, f - 1) ** 2 * 2.2, 0.24 + Math.max(0, k.y - 0.24 - f * f * 3) + Math.abs(Math.sin(f * 9)) * 0.12 * Math.min(1, f), -Math.max(0, f - 1) * 1.4); roca.chica.rotation.y = f > 1 ? 1.2 : Math.sin(f * 14) * 0.25; }
    if (k.rota > 2.6 || k.seva > 1.3) { dejaPiedra(); return; } if (k.rota >= 0 || k.seva >= 0 || r > 0.15) return;
    for (const m of punyos) { if (!m.viva) continue; const dx = m.pos.x - k.cx, dy = m.pos.y - k.y, q = dx * dx + dy * dy, ras = RK * 1.05, cara = q < ras * ras ? centro.z - 0.46 - RK + Math.sqrt(ras * ras - q) : -99, d = m.pos.z - cara - 0.07; if (d > 0.09 || m.rapidez < 0.5) m.armado = true; if (m.armado && d < 0.02 && m.rapidez > 0.8) { m.armado = false; pegar(m, corta((m.pico.length() - 0.8) / 4, 0.03, 1), m.pico); } }
  }
  function dejaPiedra() { k = null; roca.g.visible = false; roca.s.position.z = 60; }
  // Si algo ha terminado, dice una sola vez hasta cuándo queda sitio libre
  function sobra() { for (const x of [e, k]) if (x && !x.dicho && (x.hecho || x.rota >= 0 || x.seva >= 0)) { x.dicho = true; return x.tope; } return 0; }
  function pasoTodo(dt) { paso(dt); moverPiedra(dt); sube += ((j.reloj < hayGiga ? 1 : 0) - sube) * Math.min(1, dt * 5); railes.visible = sube > 0.03; if (j.reloj >= hayGiga && railes.visible) railes.position.y -= dt * 3; }
  return { empezar, tocar, giga, moverGiga, piedra, pegar, paso: pasoTodo, sobra, vaciar() { quitar(); dejaPiedra(); hayGiga = sube = 0; railes.visible = false; }, esconder() { if (e) e.g.visible = cu.soga.visible = false; roca.g.visible = false; }, get activo() { return e; }, get roca() { return k; }, partes: { cu, pu, gi, la, pt, roca } };
}
