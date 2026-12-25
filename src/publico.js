// La pandilla que no juega este nivel se sienta alrededor de la mesa: te mira, se asoma a ver tu bola y celebra contigo.
import * as J from './juego.js';
import { THREE, scene, cabeza, R, VR_ESCALA } from './juego.js';

const SITIOS = [[-0.7, -0.24], [0.7, -0.24], [-0.74, 0.12], [0.74, 0.12]].map(([x, z]) => ({ x: x / VR_ESCALA, z: z / VR_ESCALA, quien: null }));
const TAM = 1.7, ALTO = 2;
const grupo = new THREE.Group(); grupo.visible = false; scene.add(grupo);
const perfil = [[0.02, -0.45], [0.3, -0.5], [0.42, -0.8], [0.52, -1.2], [0.5, -1.5], [0.3, -1.62], [0.02, -1.64]].reverse().map(([x, y]) => new THREE.Vector2(x, y));
const cuerpoGeo = new THREE.LatheGeometry(perfil, 18), manoGeo = new THREE.SphereGeometry(0.15, 12, 8);
const FRASES = ['¡Bravo!', '¡Qué color más bonito!', '¡Toma ya!', '¡Lo sabía!', '¡Bien mezclado!', '¡Otra, otra!'];
const NO_DICE = ['Kiko', 'Lolo']; // sus frases de siempre hablan de pistas o de no reírse
const PARADON = ['¡La tengo!', '¡Paradón!', '¡De aquí no pasa!', '¡Toda tuya!'], FALLO = ['¡Uy! Se me ha escapado…', '¡Que no he mirado!', '¡Resbalaba!'], ACIERTO = ['¡Lo sabía!', '¡Ja! ¡He acertado!', '¡Tengo buen ojo!'], MANCHA = ['¡Puaj! ¡Pintura!', '¡En toda la cara!', '¿Quién ha sido?', '¡Pues me queda bien!'];
const dice = (g, l, ms = 2200) => { if (!J.bubbleList.some((b) => b.ball === g)) J.say(g, l[Math.floor(Math.random() * l.length)], ms); };

// ---------- Carteles de las apuestas y manchas de pintura ----------
function lienzo(n, pintar) { const c = document.createElement('canvas'); c.width = c.height = n; pintar(c.getContext('2d'), n); return new THREE.CanvasTexture(c); }
const cartel = (si) => new THREE.SpriteMaterial({ fog: false, map: lienzo(160, (g) => {
  g.fillStyle = '#7a5230'; g.fillRect(74, 100, 12, 60);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(80, 60, 58, 0, 7); g.fill();
  g.fillStyle = si ? '#2fa866' : '#dc4545'; g.beginPath(); g.arc(80, 60, 50, 0, 7); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 14; g.lineCap = g.lineJoin = 'round'; g.beginPath();
  if (si) { g.moveTo(56, 62); g.lineTo(73, 80); g.lineTo(106, 42); } else { g.moveTo(60, 40); g.lineTo(100, 80); g.moveTo(100, 40); g.lineTo(60, 80); }
  g.stroke();
}) });
const CARTELES = { si: cartel(true), no: cartel(false) };
const manchaTex = lienzo(128, (g) => {
  g.fillStyle = '#fff'; const b = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  b(62, 54, 30); b(40, 44, 16); b(86, 42, 17); b(84, 70, 16); b(42, 72, 15); b(22, 30, 6); b(106, 28, 7); b(110, 66, 5); b(18, 62, 5); b(64, 16, 8);
  for (const [x, l] of [[48, 40], [66, 50], [82, 32]]) { g.fillRect(x - 5, 70, 10, l - 8); b(x, 62 + l, 7); } // goterones
});
const manchaGeo = new THREE.SphereGeometry(R * 1.04, 16, 12, Math.PI / 2 - 0.85, 1.7, Math.PI / 2 - 0.85, 1.7), gotaGeo = new THREE.SphereGeometry(0.2, 10, 8);
const gente = new Map(); // nombre → figura (se hace una vez y se reutiliza)
let maximo = 4, sentados = [], bolasDe = null, antes = '', girar = 0;

function hacer(ch) {
  const g = new THREE.Group(), color = new THREE.Color(ch.hat), claro = color.clone().lerp(new THREE.Color(1, 1, 1), 0.45);
  g.add(new THREE.Mesh(J.geo, new THREE.MeshStandardMaterial({ color: claro, roughness: 0.3 })));
  const cuerpo = new THREE.Mesh(J.fundir([[cuerpoGeo, color], [new THREE.CylinderGeometry(0.62, 0.62, 0.12, 20), 0x6b4a2c, J.lugar(0, -1.7, 0)], [new THREE.CylinderGeometry(0.09, 0.12, 12, 8), 0x4a3320, J.lugar(0, -7.7, 0)]]), J.vertexMat);
  const manos = new THREE.Group(), unaMano = J.fundir([[manoGeo, claro, J.lugar(0, 0, 0)]]);
  [-1, 1].forEach((s) => { const m = new THREE.Mesh(unaMano, J.vertexMat); m.position.set(s * 0.62, -0.95, 0.35); manos.add(m); });
  const cara = J.makeFace(ch.t), hat = J.makeHat(ch.hat), xhat = J.makeSantaHat();
  const letrero = new THREE.Sprite(CARTELES.no); letrero.center.set(0.5, 0.1); letrero.visible = false;
  const mancha = new THREE.Mesh(manchaGeo, new THREE.MeshBasicMaterial({ map: manchaTex, transparent: true, depthWrite: false })); mancha.visible = false; mancha.renderOrder = 1; cara.add(mancha);
  g.add(cuerpo, manos, cara, hat, xhat, letrero); g.scale.setScalar(0.001);
  g.userData = { char: ch, hat, xhat, cara, manos, letrero, mancha, humor: 0.6, susto: 0, entra: 0, salto: 0, fase: Math.random() * 6, reir: 0, mira: null, miraHasta: 0 };
  return g;
}
export function vaciar() { gotas.forEach((q) => grupo.remove(q.m)); gotas.length = 0; sentados.forEach((g) => grupo.remove(g)); sentados = []; SITIOS.forEach((s) => { s.quien = null; }); bolasDe = null; antes = ''; grupo.visible = false; }
export function aligerar() { maximo = 2; bolasDe = null; }
function repartir() {
  bolasDe = J.balls;
  const juegan = new Set(J.balls.map((b) => b.userData.char.name));
  const vale = (s, i) => i < maximo && !(J.mode === 'deduccion' && s.x > 0); // a la derecha va el cuaderno
  const sitios = SITIOS.filter(vale);
  SITIOS.forEach((s, i) => { if (s.quien && (juegan.has(s.quien.userData.char.name) || !vale(s, i))) { grupo.remove(s.quien); s.quien = null; } });
  const aqui = new Set(SITIOS.map((s) => s.quien?.userData.char.name));
  const libres = J.ROSTER.filter((c) => !juegan.has(c.name) && !aqui.has(c.name)).sort(() => Math.random() - 0.5);
  for (const s of sitios) {
    if (s.quien || !libres.length) continue;
    const ch = libres.pop(); let g = gente.get(ch.name); if (!g) gente.set(ch.name, g = hacer(ch));
    Object.assign(g.userData, { entra: 0, porte: null, apuesta: null, sube: 0, manchado: 0, limpia: 0 }); g.userData.mancha.visible = g.userData.letrero.visible = false; g.position.set(s.x, ALTO, s.z); g.rotation.set(0, Math.atan2(-s.x, -s.z), 0, 'YXZ'); s.quien = g; g.userData.sitio = s; grupo.add(g);
  }
  sentados = SITIOS.map((s) => s.quien).filter(Boolean);
}
export function reirse() { const g = sentados[Math.floor(Math.random() * sentados.length)]; if (g && !g.userData.reir) g.userData.reir = 1; }
const w = new THREE.Vector3();

// ---------- Porteros ----------
// Una bola que huye llega al borde: si hay alguien sentado ahí, intenta pararla
export function portear(b) {
  if (!grupo.visible) return null;
  const a = Math.atan2(b.position.x, b.position.z);
  for (const g of sentados) {
    const u = g.userData, d = a - Math.atan2(u.sitio.x, u.sitio.z);
    if (u.porte || ahora < (u.descansa || 0) || Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) > 0.5) continue;
    const para = Math.random() < 0.7;
    u.porte = { b, t: 0, para, punto: b.position.clone().multiplyScalar(1.12) }; u.descansa = ahora + 4;
    if (para) { J.sfx.happy(); dice(g, PARADON); }
    return para ? 'para' : 'falla';
  }
  return null;
}
// ---------- Apuestas ----------
// Van al azar: no saben nada de los colores, así que no dan ninguna pista
let pareja = '', ahora = 0;
function apostar() {
  const a = J.drag.userData.i, b = J.over.userData.i, clave = Math.min(a, b) + '-' + Math.max(a, b);
  if (clave === pareja) return;
  pareja = clave; sentados.forEach((g) => { g.userData.apuesta = Math.random() < 0.4 ? 'si' : 'no'; });
}
const gotas = [];
export function resolver(a, b, acierto, color) {
  pareja = '';
  if (!grupo.visible || J.mode === 'respiro') return;
  let habla = false;
  sentados.forEach((g, i) => {
    const u = g.userData, bien = (u.apuesta === 'si') === acierto; if (!u.apuesta) return;
    u.apuesta = null;
    if (bien) { u.reir = 1.2; if (!habla && !acierto && Math.random() < 0.5) { habla = true; dice(g, ACIERTO); } return; }
    const c = color ? color.clone() : new THREE.Color(b.userData.char.hat); // en Deducción el color no se enseña
    const m = new THREE.Mesh(gotaGeo, new THREE.MeshBasicMaterial({ color: c })); grupo.add(m);
    gotas.push({ m, g, c, de: a.position.clone(), t: -0.25 - i * 0.12 });
  });
}
function moverGotas(dt) {
  for (let k = gotas.length - 1; k >= 0; k--) {
    const q = gotas[k]; q.t += dt; const f = q.t / 0.45; q.m.visible = f > 0;
    if (f < 1) { q.m.position.lerpVectors(q.de, q.g.position, Math.max(0, f)); q.m.position.y += 2.4 * Math.max(0, f) * (1 - Math.max(0, f)); q.m.scale.setScalar(1 + Math.max(0, f)); continue; }
    grupo.remove(q.m); q.m.material.dispose(); gotas.splice(k, 1);
    const u = q.g.userData; if (!q.g.parent) continue;
    u.manchado = 6; u.limpia = 0.7; u.mancha.material.color.copy(q.c); u.mancha.rotation.set((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.8);
    J.sfx.drop(); if (Math.random() < 0.5 && !sentados.some((o) => J.bubbleList.some((x) => x.ball === o))) dice(q.g, MANCHA);
  }
}
const CENTRO = new THREE.Vector3(0, -0.95, 0.35), meta = new THREE.Vector3();
// Si una mano toca a alguien, se ríe. Devuelve true la primera vez.
export function tocar(punto) {
  if (!grupo.visible) return false;
  for (const g of sentados) if (!g.userData.reir && g.getWorldPosition(w).distanceTo(punto) < R * TAM * VR_ESCALA + 0.035) { g.userData.reir = 1.6; J.sfx.happy(); return true; }
  return false;
}
export function mover(dt, t, visible) {
  grupo.visible = visible; if (!visible) return;
  ahora = t; moverGotas(dt);
  if (bolasDe !== J.balls) repartir();
  const gana = J.state === 'won' || J.state === 'party', pierde = J.state === 'lost', con = J.drag && J.state === 'playing' ? J.drag : null;
  if (J.state !== antes) {
    if (J.state === 'won' && sentados.length) {
      const g = sentados[Math.floor(Math.random() * sentados.length)], ch = g.userData.char;
      setTimeout(() => { if (g.parent && J.vr.on) J.say(g, Math.random() < 0.5 && !NO_DICE.includes(ch.name) ? ch.say : FRASES[Math.floor(Math.random() * FRASES.length)]); }, 700);
    }
    antes = J.state;
  }
  const apuestan = !!(con && J.over) && J.mode !== 'respiro'; if (apuestan) apostar(); else if (!con) pareja = '';
  sentados.forEach((g, i) => {
    const u = g.userData, s = u.sitio, f = u.fase;
    if (u.entra < 1) u.entra = Math.min(1, u.entra + dt * 1.6);
    u.reir = Math.max(0, u.reir - dt);
    const alegre = gana || u.reir > 0, quieto = J.reduceMotion;
    g.scale.setScalar(TAM * (1 - (1 - u.entra) ** 3) * (1 + (quieto ? 0 : Math.sin(t * 1.5 + f) * 0.012)));
    // se inclina hacia la mesa cuando llevas una bola cerca de su lado
    let asoma = 0; const pt = u.porte;
    if (con) asoma = 0.35 + 0.65 * THREE.MathUtils.clamp(1 - (Math.hypot(con.position.x - s.x, con.position.z - s.z) - 4) / 8, 0, 1);
    if (pt && pt.t < 0.6) asoma = 1.6;
    u.asoma = (u.asoma || 0) + (asoma - (u.asoma || 0)) * Math.min(1, dt * 3);
    u.brinco = (u.brinco || 0) + ((alegre ? 1 : 0) - (u.brinco || 0)) * Math.min(1, dt * 5);
    const bote = quieto ? 0 : Math.abs(Math.sin(t * 5 + f)) * 0.55 * u.brinco;
    g.position.set(s.x * (1 - 0.13 * u.asoma), ALTO + bote - 0.1 * u.asoma, s.z * (1 - 0.13 * u.asoma));
    g.rotation.x = 0.24 * u.asoma; g.rotation.z = quieto ? 0 : Math.sin(t * 0.8 + f) * 0.03;
    // Las manos: celebrar, parar una bola o taparse la cara si se escapa
    meta.set(0, 1.15 * u.brinco + (quieto ? 0 : Math.sin(t * 9 + f) * 0.12 * u.brinco), 0.25 * u.asoma);
    let ancho = 1, gira = 0, prisa = 9, tapa = false;
    if (pt) {
      pt.t += dt; prisa = 20;
      if (pt.t > 4) u.porte = null; // por si la bola desaparece a medias
      const suelta = pt.para ? !pt.b.userData.patas?.vuelo || pt.b.userData.patas.vuelo.lanzada : pt.t > 0.4;
      if (!suelta) { g.updateMatrixWorld(); g.worldToLocal(scene.localToWorld(meta.copy(pt.para ? pt.b.position : pt.punto))).sub(CENTRO); ancho = pt.para ? 0.72 : 0.72 - Math.min(0.5, pt.t * 1.3); }
      else if (pt.para) { meta.set(0, 1.5, 0.3); ancho = 1.5; pt.fin ??= pt.t + 0.7; if (pt.t > pt.fin) u.porte = null; }
      else { tapa = true; if (!pt.dicho) { pt.dicho = true; J.sfx.sad(); dice(g, FALLO); } if (pt.t > 1.9) u.porte = null; }
    }
    if (u.limpia > 0) { u.limpia -= dt; tapa = tapa || u.limpia < 0.45; }
    if (tapa) { // delante de los ojos, mirando hacia ti
      g.worldToLocal(w.copy(cabeza)).normalize(); gira = Math.atan2(w.x, w.z); ancho = 0.4;
      meta.set(w.x * 0.74 - Math.sin(gira) * 0.35, w.y * 0.74 + 1.12, w.z * 0.74 - Math.cos(gira) * 0.35);
    }
    // El cartel de la apuesta
    const alza = apuestan && u.apuesta && !u.porte ? 1 : 0;
    u.sube += (alza - u.sube) * Math.min(1, dt * (alza ? 9 - i * 1.5 : 12));
    u.letrero.visible = u.sube > 0.03; if (u.apuesta) u.letrero.material = CARTELES[u.apuesta];
    u.letrero.scale.setScalar(1.05 * u.sube); u.letrero.position.set(-Math.sign(s.x) * 0.62, -0.35 + 0.55 * u.sube, 0.45);
    if (alza && !tapa) meta.y = Math.max(meta.y, 0.75 * u.sube);
    u.manos.position.lerp(meta, Math.min(1, dt * prisa)); u.ancho = (u.ancho ?? 1) + (ancho - (u.ancho ?? 1)) * Math.min(1, dt * prisa);
    u.palma = (u.palma ?? 1) + ((tapa ? 1.6 : 1) - (u.palma ?? 1)) * Math.min(1, dt * prisa);
    u.manos.children.forEach((m, k) => { m.position.x = (k ? 0.62 : -0.62) * u.ancho; m.scale.setScalar(u.palma); }); u.manos.rotation.y = gira;
    if (u.manchado > 0) { u.manchado -= dt; u.mancha.visible = u.manchado > 0; u.mancha.material.opacity = Math.min(1, u.manchado); }
    const xm = J.xmasOn(); u.xhat.visible = xm; if (xm) u.hat.visible = false; else J.setHatLook(u.hat, J.state === 'party', true);
    const humor = alegre ? 1 : tapa ? -0.6 : pierde ? -0.8 : u.manchado > 4.5 ? -0.3 : 0.55, susto = pt && pt.t < 0.4 ? 0.9 : u.reir > 1.2 ? 1 : 0;
    u.humor += (humor - u.humor) * Math.min(1, dt * 6); u.susto += (susto - u.susto) * Math.min(1, dt * 6);
    if (!con && t > u.miraHasta) { u.miraHasta = t + 2 + Math.random() * 4; const o = sentados[Math.floor(Math.random() * sentados.length)]; u.mira = Math.random() < 0.35 && o !== g ? o.position : null; } // a ratos se miran entre ellos
    u.cara.userData.ov = u.limpia > 0 ? { closed: 1 } : null;
    J.animateFace(u.cara, t + i * 0.37, u.humor, u.susto, con ? con.position : u.mira);
  });
}
