// La carrera: se corre moviendo los brazos, sin moverse del sitio. El mundo pasa alrededor, con curvas suaves.
import * as THREE from 'three';
import * as C from '../persecucion/camino.js';
import { crear, correr, lisa } from '../persecucion/bolas.js';
import { Bloque, rotulo, LETRA } from '../persecucion/piezas.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), corta = THREE.MathUtils.clamp, E = new THREE.SphereGeometry(1, 20, 14), Y1 = V(0, 1, 0), UNO = V(1, 1, 1);
const CORAL = 0xff6f5e, TURQUESA = 0x35c9bd, AMARILLO = 0xffcf3f;
export const LARGO = 400, ANCHO = 3.1; // metros de carrera y media anchura de la pista
// Velocidad de las malas (metros por segundo) en suave, media y fuerte; la primera es la más lenta
const PASO = [[1.5, 1.7, 1.9, 2.1], [2.3, 2.5, 2.7, 2.9], [3.0, 3.2, 3.4, 3.6]], SALIDA = [5, 8, 11, 14], CALLE = [-2.1, 1.9, -1.5, 2.3], TOPE = 5, CEDE = [45, 140, 235, 325]; // hasta ese metro cada mala aguanta tu ritmo; luego se cansa
export function crearCarrera({ todo, j, cabeza, punyos, pistaMat, son, vibra, decir, avisar, flotar, salpicar, sombra, sentado, nivel, troncoG, malaG, FLECHA, flechaG }) {
  const dentro = new THREE.Group(); dentro.visible = false; C.mundo.add(dentro); const O = V(), q = new THREE.Quaternion(), v1 = V(), v2 = V();
  const pon = (g, m = lisa, padre = dentro) => { const x = new THREE.Mesh(g, m); padre.add(x); return x; }, clava = (o, s, d, y = 0) => { C.sitio(s, d, y, o.position); o.rotation.y = -C.angulo(s); return o; };

  // ---------- La pista: una cinta que sigue el trazado y se rehace según avanzas ----------
  const FILAS = 62, cinta = (() => { const g = new THREE.BufferGeometry(), i = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(FILAS * 6), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(FILAS * 4), 2).setUsage(THREE.DynamicDrawUsage)); for (let f = 0; f < FILAS - 1; f++) { const a = f * 2; i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(i); const m = pon(g, pistaMat); m.frustumCulled = false; m.renderOrder = 4; return m; })(); let hecha = -99;
  function tender(s) { if (Math.abs(s - hecha) < 2) return; hecha = s; const p = cinta.geometry.attributes.position, u = cinta.geometry.attributes.uv, s0 = Math.floor(s / 2) * 2 - 8; for (let f = 0; f < FILAS; f++) for (const c of [0, 1]) { const z = s0 + f * 2; C.sitio(z, c ? ANCHO : -ANCHO, 0.08, v1); p.setXYZ(f * 2 + c, v1.x, v1.y, v1.z); u.setXY(f * 2 + c, c, (z + 48) / 24); } p.needsUpdate = u.needsUpdate = true; }

  // ---------- Decorado ----------
  const arco = (s, texto, c) => { const g = new THREE.Group(), b = new Bloque(); for (const x of [-3.6, 3.6]) b.pon(new THREE.CylinderGeometry(0.15, 0.19, 4.6, 16), c, [x, 2.3, 0]).pon(E, AMARILLO, [x, 4.72, 0], { esc: 0.28 }); b.pon(new THREE.BoxGeometry(7.2, 1, 0.2), c, [0, 4.1, 0]); pon(b.geo(), lisa, g); const t = rotulo(1000, 150, 6.6); t.escribir('x', (k, a, h) => { k.fillStyle = '#fff'; k.font = `800 122px ${LETRA}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(texto, a / 2, h / 2 + 6); }); t.malla.position.set(0, 4.1, 0.12); g.add(t.malla); dentro.add(clava(g, s, 0)); g.userData.s = s; return g; };
  let arcos = null; const PX = [0xff7eb6, 0x6fb7ff, 0x9ad06a, 0xffd34d];
  // El público: bolas sencillas que saltan, casi todas en las gradas de salida y meta
  const fanG = (() => { const b = new Bloque(), s = new THREE.SphereGeometry(1, 12, 9), p = new THREE.SphereGeometry(1, 6, 5); b.pon(s, 0xffffff); for (const x of [-1, 1]) b.pon(p, 0x14181d, [x * 0.32, 0.2, 0.92], { esc: [0.13, 0.2, 0.08] }); b.pon(p, 0x7a2030, [0, -0.25, 0.95], { esc: [0.24, 0.17, 0.06] }).pon(new THREE.ConeGeometry(0.36, 0.7, 10), 0xff5a4a, [0, 1.15, 0]); return b.geo(); })();
  const SITIOS = []; for (const base of [-4, LARGO - 13]) for (let i = 0; i < 9; i++) for (const lado of [-1, 1]) for (const f of [0, 1]) SITIOS.push([base + i * 1.9 + f * 0.9, lado * (4.15 + f * 0.75), 0.75 + f * 0.62, lado]); for (let s = 24; s < LARGO - 20; s += 17) for (const k of [0, 1.2]) { const lado = Math.round(s / 17) % 2 ? 1 : -1; SITIOS.push([s + k, lado * 3.75, 0.36, lado]); }
  const fans = new THREE.InstancedMesh(fanG, lisa, 46), M4 = new THREE.Matrix4(), P4 = V(), E4 = V(); fans.frustumCulled = false; dentro.add(fans); fans.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(46 * 3).fill(1), 3); const cc = new THREE.Color();
  const gradas = [-4, LARGO - 13].map((base) => { const b = new Bloque(), g = new THREE.Group(); for (let i = 0; i < 4; i++) for (const lado of [-1, 1]) for (const f of [0, 1]) { const s = base + 2 + i * 4.3, a = -C.angulo(s); C.sitio(s, lado * (4.15 + f * 0.75), 0.2 + f * 0.31, v1); b.pon(new THREE.BoxGeometry(0.75, 0.4 + f * 0.62, 4.4), f ? 0x3b4fb0 : 0x5f74d8, v1.toArray(), { rot: [0, a, 0] }); } g.add(new THREE.Mesh(b.geo(), lisa)); dentro.add(g); g.userData.s = base + 8; return g; });
  function publico() { let n = 0; SITIOS.forEach(([s, d, y, lado], i) => { const h = s - e.s; if (h < -3 || h > 34 || n >= 46) return; C.sitio(s, d, y + Math.abs(Math.sin(j.reloj * 6 + i * 1.7)) * 0.16, P4); q.setFromAxisAngle(Y1, -C.angulo(s) - lado * 0.75); fans.setMatrixAt(n, M4.compose(P4, q, E4.setScalar(0.3 + (i % 3) * 0.03))); fans.setColorAt(n++, cc.setHex(PX[i % 4]).lerp(BLANCO, 0.35)); }); fans.count = n; fans.instanceMatrix.needsUpdate = fans.instanceColor.needsUpdate = true; } const BLANCO = new THREE.Color(0xffffff);
  const vallaG = (() => { const b = new Bloque(); for (const x of [-1.75, 1.75]) b.pon(new THREE.CylinderGeometry(0.09, 0.13, 1.7, 12), 0x7a4a26, [x, -0.72, 0]); b.l.push(troncoG.clone()); return b.geo(); })();
  // Sombra suave en los bordes de la vista mientras corres: ayuda a no marearse
  const borde = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), d = g.createRadialGradient(128, 128, 30, 128, 128, 128); d.addColorStop(0, 'rgba(8,12,24,0)'); d.addColorStop(0.1, 'rgba(8,12,24,0)'); d.addColorStop(0.5, 'rgba(8,12,24,1)'); d.addColorStop(1, 'rgba(8,12,24,1)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); const m = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); m.renderOrder = 40; m.frustumCulled = false; m.visible = false; return m; })();

  // ---------- La carrera ----------
  let e = null, malas = [], cosas = [];
  function preparar() { if (arcos) return; arcos = [arco(1.5, 'SALIDA', 0x3b4fb0), arco(100, '100 metros', 0x2f9a6a), arco(200, '¡Mitad!', 0x3b4fb0), arco(300, '300 metros', 0x7a4fd0), arco(LARGO, 'META', 0xd8436b)]; malas = [0, 3, 1, 4].map((i, k) => { const b = crear(true, i); b.k = k; dentro.add(b.g); b.s = new THREE.Mesh(sombra.geo, sombra.mat); b.s.renderOrder = 6; b.s.scale.setScalar(1.1); dentro.add(b.s); return b; }); }
  function empezar() {
    preparar(); e = { s: 0, v: 0, ritmo: 0, turbo: 0, frena: 0, puesto: 5, fin: false, t: 0, hito: 0, quieto: 0, sig: 0 }; hecha = -99; dentro.visible = true; malas.forEach((b, k) => { b.m = SALIDA[k]; b.va = 0; b.pasada = false; b.llego = false; b.g.visible = true; b.d = CALLE[k]; });
    // Lo que hay por el camino: grupos de bolas y un tronco de vez en cuando
    cosas = []; let mano = 0, s = 17, grupo = 0; while (s < LARGO - 14) { const n = 3 + (grupo % 3); for (let i = 0; i < n && s < LARGO - 14; i++) { const k = grupo % 4 === 3 ? 'a' : grupo % 4 === 1 && i % 2 ? 'g' : 'r'; cosas.push({ k, m: mano, en: s }); mano = 1 - mano; s += 3.1; } s += 1.6; if (!sentado() && grupo % 2) { cosas.push({ k: 't', m: null, en: s }); s += 5; } else s += 4; grupo++; }
    colocar(); avisar('¡Corre con los brazos!', 3); decir('Mueve los brazos como al correr', 4, 4, 0.8);
  }
  // Pone el mundo de forma que tú estés en el metro s
  function colocar() { C.sitio(e.s, 0, 0, O); C.mundo.matrix.compose(O, q.setFromAxisAngle(Y1, -C.angulo(e.s)), UNO).invert(); C.mundo.matrixWorldNeedsUpdate = true; C.mover(e.s, O, j.reloj); tender(e.s); arcos.forEach((a) => { a.visible = a.userData.s - e.s < 95 && a.userData.s - e.s > -4; }); gradas.forEach((g) => { g.visible = Math.abs(g.userData.s - e.s) < 70; }); publico(); }
  const aqui = (s, d, y, o) => C.sitio(s, d, y, o).applyMatrix4(C.mundo.matrix);
  function paso(dt, enGafas) {
    if (!e) return null; const seSale = j.reloj > 3.2 && !e.fin; let meta = 0;
    // El braceo: cuánto se mueven las dos manos, sin contar los golpes muy rápidos
    if (enGafas) { const v = punyos.map((m) => (m.viva ? Math.min(2.6, m.rapidez) : e.ritmo)), b = (v[0] + v[1]) / 2; e.ritmo += (b - e.ritmo) * Math.min(1, dt / 0.4); meta = e.ritmo < 0.2 ? 0 : TOPE * (1 - Math.exp((0.2 - e.ritmo) / 0.75)); } else meta = 3; // en la pantalla corre solo
    if (!seSale) meta = 0; else { e.t += dt; if (meta < 0.4) { e.quieto += dt; if (e.quieto > 3) { e.quieto = -2; decir('¡Mueve los brazos, adelante y atrás!', 2.6, 4, 0.5); } } else e.quieto = Math.min(e.quieto, 0); }
    e.turbo = Math.max(0, e.turbo - dt); e.frena = Math.max(0, e.frena - dt); if (e.turbo && meta > 0.5) meta = Math.min(TOPE + 0.6, meta + 0.7); if (e.frena) meta = Math.min(meta, 1.1); e.v += corta(meta - e.v, -(e.frena ? 3.5 : 2.2) * dt, 1.7 * dt); e.s += e.v * dt;
    let delante = 0, adelanta = -1; const pasos = PASO[nivel()]; malas.forEach((b, k) => {
      const h = b.m - e.s; let v = 0; if (seSale || e.fin) { v = pasos[k] * (h > 26 ? 0.55 : h > 14 ? 0.85 : 1); if (h < -3 - k) v = Math.max(v, Math.min(e.v * (h < -7 - k ? 1.03 : 0.98), pasos[k] * 1.6)); else if (e.s < CEDE[k] && h < 3.5 + k * 1.5) v = Math.max(v, Math.min(e.v * 1.02, pasos[k] * 1.6)); v *= 1 + 0.05 * Math.sin(j.reloj * 0.5 + k * 2); } if (b.m > LARGO + 9 + k * 1.3) v = 0; b.va += (v - b.va) * Math.min(1, dt * 2); b.m += b.va * dt; if (b.m > LARGO && !e.fin) b.llego = true; if (b.m > e.s) delante++;
      b.fase = k * 2; if (b.va > 0.3) correr(b, j.reloj, 9 + b.va); else { b.piso.position.y = 0.79 + Math.abs(Math.sin(j.reloj * 4 + k)) * 0.05; } const t = cosas.find((c) => c.k === 't' && Math.abs(c.en - b.m) < 1.1); b.baja = (b.baja || 0) + ((t ? 1 : 0) - (b.baja || 0)) * Math.min(1, dt * 9); b.piso.scale.y = 1 - 0.36 * b.baja; b.piso.position.y -= 0.22 * b.baja; const mira = Math.sin(j.reloj * 0.9 + k * 1.7) > 0.1 ? 0 : 1; b.vuelta = (b.vuelta || 0) + (mira - (b.vuelta || 0)) * Math.min(1, dt * 5); clava(b.g, b.m, b.d); b.g.rotation.y += Math.PI * b.vuelta * (h < 0 ? 0 : 1); C.sitio(b.m, b.d, 0.1, b.s.position); b.g.visible = b.s.visible = h > -3 && h < 70;
      if (!e.fin && seSale && h < -0.3 && !b.pasada) { b.pasada = true; adelanta = k; } else if (h > 0.6 && b.pasada && !e.fin) { b.pasada = false; decir('¡Te han pasado! ¡Más brazos!', 2.2, 3, 0.3); }
    });
    e.puesto = 1 + delante; if (adelanta >= 0) { son.racha(); punyos.forEach((m) => vibra(m, 0.4, 60)); j.puntos += 200; decir(delante ? ['¡Una menos!', '¡Adelantada!', '¡Qué zancada!'][adelanta % 3] : '¡Vas en cabeza!', 2.2, 3, 1); } const hito = Math.floor(e.s / 100); if (hito > e.hito && hito < 4) { e.hito = hito; j.ambiente = hito; son.campana(); avisar(['', '100 metros', '¡Ya vas por la mitad!', '¡Últimos 100 metros!'][hito], 2.6); if (hito === 3) decir('¡A tope hasta la meta!', 3, 4, 1); }
    colocar(); if (e.s >= LARGO && !e.fin) { e.fin = true; return 'meta'; } return null;
  }
  // Bolas y troncos que aparecen al acercarte. Devuelve los que hay que crear ahora
  function nuevas() { const l = []; while (e.sig < cosas.length && cosas[e.sig].en < e.s + 27) l.push(cosas[e.sig++]); return l; }
  function crearCosa(c) {
    const g = new THREE.Group(), b = { ...c, g, x: 0, cx: 0, ok: false, fase: c.en, T: 1e9, nace: 0 }; todo.add(g);
    if (c.k === 't') { b.y = j.alto - 0.26; g.add(new THREE.Mesh(vallaG, lisa)); j.troncos++; b.porta = []; } else { const m = new THREE.Mesh(malaG[c.m], lisa); m.scale.setScalar(0.19); g.add(m); b.malla = m; b.x = (c.m ? 1 : -1) * (c.k === 'g' ? 0.12 : 0.18); b.y = j.alto - (c.k === 'a' ? 0.42 : 0.26); const f = new THREE.Mesh(flechaG, FLECHA[c.k === 'g' ? (c.m ? 'gD' : 'gI') : c.k]); f.scale.setScalar(0.19); f.position.z = 0.24; f.renderOrder = 8; g.add(f); j.total++; }
    return b;
  }
  const lejos = (b) => b.en - e.s; // metros que faltan
  function situa(b, dt) { const h = lejos(b); b.nace = Math.min(1, b.nace + dt * 3); b.T = j.reloj + Math.max(0, h - 0.5) / Math.max(1.5, e.v); aqui(b.en, b.k === 't' ? 0 : b.x + (b.desvia || 0), b.y + (b.k === 't' ? 0 : Math.sin(j.reloj * 5 + b.fase) * 0.015 + (b.desvia ? Math.abs(b.desvia) * 0.3 : 0)), b.g.position); b.g.rotation.y = -(C.angulo(b.en) - C.angulo(e.s)); b.g.scale.setScalar(b.nace); return h; }
  function quitar() { if (!e) return; e = null; dentro.visible = false; borde.visible = false; C.rehacer(); }
  return { empezar, paso, nuevas, crearCosa, situa, quitar, borde, get e() { return e; }, tropieza() { if (e) e.frena = 1.1; }, empuja() { if (e) e.turbo = 0.9; }, malas: () => malas, cosas: () => cosas };
}
