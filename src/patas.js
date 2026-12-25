// Las bolas tienen patitas: andan con la mesa, patalean en el aire y salen corriendo cuando vas a cogerlas.
import * as J from './juego.js';
import { THREE, scene, R, CR, VR_MESA, PATAS } from './juego.js';

const MAX = 14, BORDE = VR_MESA - R - 0.1;
const zapatos = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ roughness: 0.4 }), MAX * 2);
const piernas = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 6), new THREE.MeshStandardMaterial({ color: 0x2a2f37, roughness: 0.6 }), MAX * 2);
zapatos.frustumCulled = piernas.frustumCulled = false; zapatos.visible = piernas.visible = false;
zapatos.setColorAt(0, new THREE.Color()); scene.add(zapatos, piernas);

// Cómo huye cada uno: v velocidad, r desde qué distancia, d cuántos segundos aguanta corriendo
const GENIO = {
  Pepa: { v: 6.5, r: 2.4, d: 1.1, di: ['¡Que me despeinas!', '¡A mí no, que me arrugas!'] },
  Lolo: { v: 2.6, r: 2.2, d: 1.6, di: ['Déjame en paz…', 'Bah. Me voy.'] },
  Tina: { v: 0, r: 2, d: 1, di: ['Cinco minutitos más…', 'Zzz… ¿eh?'] },
  Bruno: { v: 0, r: 2.2, d: 1, di: ['¡Yo no huyo de nadie!', 'Venga, cógeme. No me asustas.'] },
  Coco: { v: 7, r: 2.6, d: 1.3, di: ['¡Jajaja! ¡No me pillas!', '¡Cosquillas no, cosquillas no!'] },
  Nina: { v: 3.5, r: 2.8, d: 0.8, hacia: true, di: ['¿Y tú qué eres?', '¿Eso es una mano?'] },
  Rufo: { v: 7.5, r: 3, d: 1, di: ['¡Ay, ay, ay!', '¡Uy, qué susto!'] },
  Lula: { v: 6, r: 2.4, d: 1.3, di: ['¡La-la-laaa, me escapo!', '¡Corro y canto!'] },
  Tito: { v: 5, r: 2.4, d: 0.9, hacia: true, di: ['¡Corred! ¡Por aquí! …Uy, no.', '¿Era para el otro lado?'] },
  Mimi: { v: 3, r: 2.8, d: 0.9, hacia: true, di: ['¡Un abrazo!', '¡Cógeme a mí!'] },
  Kiko: { v: 7, r: 2.5, d: 1.2, zig: 1, di: ['¡A que no me pillas!', '¡Por aquí! ¡No, por allí!'] },
  Greta: { v: 6, r: 2.2, d: 0.6, di: ['Calculado: por la izquierda.', 'Previsible.'] },
  Sombra: { v: 5, r: 2.2, d: 1, di: [] }
};
const CANSADA = ['Uf… me rindo.', '¡Ya no puedo más!', 'Vale… tú ganas.'];
const huyen = () => J.state === 'playing' && !J.reduceMotion && J.mode !== 'respiro' && !J.settings.calm;
let callaHasta = 0, tregua = 0, cogidas = 0;
export let alEscapar = null;
let portero = null;
export function avisarPortero(f) { portero = f; } // f(bola) → 'para', 'falla' o nada
export function avisarAlEscapar(f) { alEscapar = f; }
function decir(b, lista, t, prob) {
  if (t < callaHasta || !lista.length || Math.random() > prob || J.bubbleList.some((x) => x.ball === b)) return;
  callaHasta = t + 5; J.say(b, lista[Math.floor(Math.random() * lista.length)], 2200);
}

// La ha parado un portero: la sujeta un momento y te la lanza de vuelta, ya cansada
const SUJETA = 0.55, VUELO = 0.75;
function volar(b, u, e, dt) {
  const w = e.vuelo; w.t += dt;
  const q = Math.max(0, Math.min(1, (w.t - SUJETA) / VUELO)), k = Math.min(1, w.t / 0.2);
  const bx = w.x / w.r * (BORDE + 0.1 * k), bz = w.z / w.r * (BORDE + 0.1 * k); // en sus manos, en el borde
  if (!w.cae) { // cae delante de ti, en el hueco más libre
    const libre = ([x, z]) => Math.min(9, ...J.balls.filter((o) => o !== b).map((o) => Math.hypot(o.position.x - x, o.position.z - z)));
    w.cae = [[1.4, 3.1], [0, 3.6], [2.6, 2.6], [-1.4, 3.1], [-2.6, 2.6], [0, 2.4]].map(([x, z]) => [x * Math.sign(w.x || 1), z]).reduce((m, c) => (libre(c) > libre(m) + 0.3 ? c : m));
  }
  const [fx, fz] = w.cae;
  e.x = (w.x + (bx - w.x) * k) * (1 - q) + fx * q - u.casaX; e.z = (w.z + (bz - w.z) * k) * (1 - q) + fz * q - u.casaZ;
  w.alto = 0.45 * k * (1 - q) + 2.2 * 4 * q * (1 - q);
  if (q > 0 && !w.lanzada) { w.lanzada = true; J.sfx.pick(); }
  if (q >= 1) { e.vuelo = null; e.cansada = u.ahora + 2.6; e.aire = 0; J.sfx.drop(); }
}
const p = new THREE.Vector3(), dir = new THREE.Vector3(), o = new THREE.Object3D(), cad = new THREE.Vector3(), pie = new THREE.Vector3(), ARRIBA = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
export function mover(dt, t, manos, visible) {
  zapatos.visible = piernas.visible = visible;
  if (!visible || dt <= 0) return;
  // A quién asusta cada mano libre: a las que tiene al lado o a la que señala de lejos
  const miedo = new Map();
  if (J.enMano.size < cogidas) tregua = t + 1.6; // recién soltada o mezclada: que se vean las caras antes de otra carrera
  cogidas = J.enMano.size;
  if (huyen() && t > tregua) for (const m of manos) {
    if (!m.fuente || !m.seguida || m.bola || m.ui) continue;
    scene.worldToLocal(p.copy(m.punto));
    const cerca = J.balls.map((b) => [b, b.position.distanceTo(p) - (GENIO[b.userData.char.name] || GENIO.Pepa).r - 0.7]).filter(([b, d]) => d < 0 && !J.enMano.has(b)).sort((a, b) => a[1] - b[1]).slice(0, 3);
    if (cerca.length) cerca.forEach(([b]) => miedo.set(b, { x: p.x, z: p.z })); // salen en desbandada las que están al lado
    else if (m.encima && m.lejos) { // de lejos: se aparta de la línea que la señala
      dir.copy(m.dir).transformDirection(scene.matrixWorld.clone().invert()); const s = m.encima.userData.i % 2 ? 1 : -1, q = m.encima.position;
      miedo.set(m.encima, { x: q.x + dir.z * s, z: q.z - dir.x * s });
    }
  }
  let n = 0;
  J.balls.forEach((b) => {
    const u = b.userData; u.ahora = t; const g = GENIO[u.char.name] || GENIO.Pepa;
    const e = u.patas ||= { x: 0, z: 0, vx: 0, vz: 0, aire: 1, cansada: 0, corre: false, fase: Math.random() * 6, rumbo: 0, bote: 0, ladeo: 0, ax: b.position.x, az: b.position.z };
    const mano = J.enMano.has(b), amenaza = !mano && !u.talk && miedo.get(b);
    let vx = 0, vz = 0;
    if (e.vuelo && !mano) volar(b, u, e, dt);
    if (mano) { e.vuelo = null; e.x = e.z = e.vx = e.vz = 0; e.corre = false; e.cansada = 0; e.aire = 1; }
    else if (e.vuelo) { e.corre = true; e.huye = true; }
    else if (amenaza && t > e.cansada && e.aire > 0) {
      if (!e.corre) { e.corre = true; e.huye = g.v > 0; e.lado = Math.random() < 0.5 ? -1 : 1; if (g.v > 4 && !g.hacia) { J.sfx.shy(); alEscapar?.(); } decir(b, g.di, t, 0.45); }
      let dx = b.position.x - amenaza.x, dz = b.position.z - amenaza.z, l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      if (g.hacia) { dx = -dx; dz = -dz; if (l < 1.5) dx = dz = 0; }
      const giro = (g.hacia ? 0.2 : 0.55) * e.lado * (g.zig ? Math.sign(Math.sin(t * 9)) * 1.6 : 1); // en curva, para no quedarse contra el borde
      let ex = dx - dz * giro, ez = dz + dx * giro;
      const r = Math.hypot(b.position.x, b.position.z), fuera = Math.max(0, (r - BORDE + 0.9) / 0.9); // cerca del borde, sigue el borde
      if (fuera > 0) { const nx = b.position.x / r, nz = b.position.z / r, sale = ex * nx + ez * nz; if (sale > 0) { ex -= nx * sale * fuera; ez -= nz * sale * fuera; } ex += -nz * e.lado * fuera; ez += nx * e.lado * fuera; }
      l = Math.hypot(ex, ez) || 1; const v = g.v * (0.75 + 0.45 * e.aire); vx = ex / l * v; vz = ez / l * v; // al principio sale disparada
      e.aire -= dt / g.d;
      if (g.v > 0 && r > 3.3) { // hay quien hace de portero en el borde
        const q = portero?.(b);
        if (q === 'para') { e.vuelo = { t: 0, x: b.position.x, z: b.position.z, r }; vx = vz = 0; }
        else if (q === 'falla') e.aire = Math.min(1, e.aire + 0.5); // se le cuela y sigue corriendo
      }
      if (e.aire <= 0) { e.cansada = t + 2.8; e.corre = false; if (g.v > 4) decir(b, CANSADA, t, 0.5); }
    } else {
      e.corre = false; if (!amenaza) e.aire = Math.min(1, e.aire + dt / 3);
      if (!amenaza && t > e.cansada) { const l = Math.hypot(e.x, e.z), v = Math.min(1.8, l * 1.5); if (l > 0.02) { vx = -e.x / l * v; vz = -e.z / l * v; } } // vuelve andando a su sitio
    }
    const k = Math.min(1, dt * 11); e.vx += (vx - e.vx) * k; e.vz += (vz - e.vz) * k;
    if (!mano && !e.vuelo) { // sin pisar a las demás ni a la del centro
      const choca = (x, z, min) => { const dx = b.position.x - x, dz = b.position.z - z, d = Math.hypot(dx, dz); if (d < min && d > 0.01) { e.x += dx / d * (min - d) * Math.min(1, dt * 22); e.z += dz / d * (min - d) * Math.min(1, dt * 22); } };
      if (Math.hypot(e.x, e.z) > 0.05) { J.balls.forEach((c) => { if (c !== b && !J.enMano.has(c)) choca(c.position.x, c.position.z, R * 1.98); }); choca(0, 0, CR + R + 0.1); }
      e.x += e.vx * dt; e.z += e.vz * dt;
      const hx = u.casaX + e.x, hz = u.casaZ + e.z, h = Math.hypot(hx, hz); if (h > BORDE) { e.x = hx * BORDE / h - u.casaX; e.z = hz * BORDE / h - u.casaZ; }
    }
    // Los pasos van con lo que de verdad se mueve
    const mx = (b.position.x - e.ax) / dt, mz = (b.position.z - e.az) / dt, v = Math.min(9, Math.hypot(mx, mz)); e.ax = b.position.x; e.az = b.position.z;
    e.v = (e.v || 0) + (v - (e.v || 0)) * Math.min(1, dt * 10);
    const alto = b.position.y - R - PATAS, vuela = mano || alto > 0.25, rapido = Math.min(1, e.v / 5);
    e.fase += dt * (vuela ? 11 : 2 + e.v * 3.2) * (e.v > 0.12 || vuela ? 1 : 0);
    let meta = e.v > 0.9 ? Math.atan2(mx, mz) : Math.atan2(J.cabezaMesa.x - b.position.x, J.cabezaMesa.z - b.position.z);
    e.rumbo += Math.atan2(Math.sin(meta - e.rumbo), Math.cos(meta - e.rumbo)) * Math.min(1, dt * 9);
    e.bote = e.vuelo ? e.vuelo.alto : vuela ? 0 : Math.abs(Math.sin(e.fase)) * 0.16 * rapido - (t < e.cansada ? 0.12 + 0.05 * Math.sin(t * 12) : 0); // cansada: se agacha y jadea
    e.ladeo = vuela || J.reduceMotion ? 0 : Math.sin(e.fase) * (0.05 + 0.1 * rapido) * Math.min(1, e.v * 2);
    if (n >= MAX) return;
    const s = Math.sin(e.rumbo), c = Math.cos(e.rumbo), suelo = vuela ? b.position.y - R - PATAS * 0.95 : 0;
    for (let i = 0; i < 2; i++) {
      const lado = (i ? 1 : -1) * 0.24, f = e.fase + i * Math.PI, zanco = vuela ? 0.2 : 0.1 + 0.3 * rapido, anda = e.v > 0.12 || vuela ? 1 : 0;
      const av = Math.sin(f) * zanco * anda, sube = Math.max(0, Math.cos(f)) * (0.06 + 0.16 * rapido) * anda;
      pie.set(b.position.x + c * lado + s * (av + 0.06), suelo + 0.07 + sube, b.position.z - s * lado + c * (av + 0.06));
      cad.set(b.position.x + c * lado * 0.8, b.position.y - R * 0.86 * b.scale.y, b.position.z - s * lado * 0.8);
      o.position.copy(pie); o.rotation.set(vuela ? 0.5 : -0.5 * Math.cos(f) * rapido, e.rumbo, 0, 'YXZ'); o.scale.set(0.12, 0.075, 0.18); o.updateMatrix(); zapatos.setMatrixAt(n * 2 + i, o.matrix);
      zapatos.setColorAt(n * 2 + i, col.set(u.char.hat));
      dir.copy(cad).sub(pie); const l = dir.length(); o.position.copy(pie).addScaledVector(dir, 0.5); o.quaternion.setFromUnitVectors(ARRIBA, dir.divideScalar(l || 1)); o.scale.set(1, l, 1); o.updateMatrix(); piernas.setMatrixAt(n * 2 + i, o.matrix);
    }
    n++;
  });
  zapatos.count = piernas.count = n * 2;
  zapatos.instanceMatrix.needsUpdate = piernas.instanceMatrix.needsUpdate = zapatos.instanceColor.needsUpdate = true;
}
