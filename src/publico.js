// La pandilla que no juega este nivel se sienta alrededor de la mesa: te mira, se asoma a ver tu bola y celebra contigo.
import * as J from './juego.js';
import { THREE, scene, R, VR_ESCALA } from './juego.js';

const SITIOS = [[-0.7, -0.24], [0.7, -0.24], [-0.74, 0.12], [0.74, 0.12]].map(([x, z]) => ({ x: x / VR_ESCALA, z: z / VR_ESCALA, quien: null }));
const TAM = 1.7, ALTO = 2;
const grupo = new THREE.Group(); grupo.visible = false; scene.add(grupo);
const perfil = [[0.02, -0.45], [0.3, -0.5], [0.42, -0.8], [0.52, -1.2], [0.5, -1.5], [0.3, -1.62], [0.02, -1.64]].reverse().map(([x, y]) => new THREE.Vector2(x, y));
const cuerpoGeo = new THREE.LatheGeometry(perfil, 18), manoGeo = new THREE.SphereGeometry(0.15, 12, 8);
const FRASES = ['¡Bravo!', '¡Qué color más bonito!', '¡Toma ya!', '¡Lo sabía!', '¡Bien mezclado!', '¡Otra, otra!'];
const NO_DICE = ['Kiko', 'Lolo']; // sus frases de siempre hablan de pistas o de no reírse
const gente = new Map(); // nombre → figura (se hace una vez y se reutiliza)
let maximo = 4, sentados = [], bolasDe = null, antes = '', girar = 0;

function hacer(ch) {
  const g = new THREE.Group(), color = new THREE.Color(ch.hat), claro = color.clone().lerp(new THREE.Color(1, 1, 1), 0.45);
  g.add(new THREE.Mesh(J.geo, new THREE.MeshStandardMaterial({ color: claro, roughness: 0.3 })));
  const cuerpo = new THREE.Mesh(J.fundir([[cuerpoGeo, color], [new THREE.CylinderGeometry(0.62, 0.62, 0.12, 20), 0x6b4a2c, J.lugar(0, -1.7, 0)], [new THREE.CylinderGeometry(0.09, 0.12, 12, 8), 0x4a3320, J.lugar(0, -7.7, 0)]]), J.vertexMat);
  const manos = new THREE.Mesh(J.fundir([-1, 1].map((s) => [manoGeo, claro, J.lugar(s * 0.62, -0.95, 0.35)])), J.vertexMat);
  const cara = J.makeFace(ch.t), hat = J.makeHat(ch.hat), xhat = J.makeSantaHat();
  g.add(cuerpo, manos, cara, hat, xhat); g.scale.setScalar(0.001);
  g.userData = { char: ch, hat, xhat, cara, manos, humor: 0.6, susto: 0, entra: 0, salto: 0, fase: Math.random() * 6, reir: 0, mira: null, miraHasta: 0 };
  return g;
}
export function vaciar() { sentados.forEach((g) => grupo.remove(g)); sentados = []; SITIOS.forEach((s) => { s.quien = null; }); bolasDe = null; antes = ''; grupo.visible = false; }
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
    g.userData.entra = 0; g.position.set(s.x, ALTO, s.z); g.rotation.set(0, Math.atan2(-s.x, -s.z), 0, 'YXZ'); s.quien = g; g.userData.sitio = s; grupo.add(g);
  }
  sentados = SITIOS.map((s) => s.quien).filter(Boolean);
}
export function reirse() { const g = sentados[Math.floor(Math.random() * sentados.length)]; if (g && !g.userData.reir) g.userData.reir = 1; }
const w = new THREE.Vector3();
// Si una mano toca a alguien, se ríe. Devuelve true la primera vez.
export function tocar(punto) {
  if (!grupo.visible) return false;
  for (const g of sentados) if (!g.userData.reir && g.getWorldPosition(w).distanceTo(punto) < R * TAM * VR_ESCALA + 0.035) { g.userData.reir = 1.6; J.sfx.happy(); return true; }
  return false;
}
export function mover(dt, t, visible) {
  grupo.visible = visible; if (!visible) return;
  if (bolasDe !== J.balls) repartir();
  const gana = J.state === 'won' || J.state === 'party', pierde = J.state === 'lost', con = J.drag && J.state === 'playing' ? J.drag : null;
  if (J.state !== antes) {
    if (J.state === 'won' && sentados.length) {
      const g = sentados[Math.floor(Math.random() * sentados.length)], ch = g.userData.char;
      setTimeout(() => { if (g.parent && J.vr.on) J.say(g, Math.random() < 0.5 && !NO_DICE.includes(ch.name) ? ch.say : FRASES[Math.floor(Math.random() * FRASES.length)]); }, 700);
    }
    antes = J.state;
  }
  const pista = con && J.over && J.facesOn() ? J.reaction(con.userData.i, J.over.userData.i) : null; // solo si la ayuda de las caras está puesta
  sentados.forEach((g, i) => {
    const u = g.userData, s = u.sitio, f = u.fase;
    if (u.entra < 1) u.entra = Math.min(1, u.entra + dt * 1.6);
    u.reir = Math.max(0, u.reir - dt);
    const alegre = gana || u.reir > 0, quieto = J.reduceMotion;
    g.scale.setScalar(TAM * (1 - (1 - u.entra) ** 3) * (1 + (quieto ? 0 : Math.sin(t * 1.5 + f) * 0.012)));
    // se inclina hacia la mesa cuando llevas una bola cerca de su lado
    let asoma = 0;
    if (con) asoma = 0.35 + 0.65 * THREE.MathUtils.clamp(1 - (Math.hypot(con.position.x - s.x, con.position.z - s.z) - 4) / 8, 0, 1);
    u.asoma = (u.asoma || 0) + (asoma - (u.asoma || 0)) * Math.min(1, dt * 3);
    u.brinco = (u.brinco || 0) + ((alegre ? 1 : 0) - (u.brinco || 0)) * Math.min(1, dt * 5);
    const bote = quieto ? 0 : Math.abs(Math.sin(t * 5 + f)) * 0.55 * u.brinco;
    g.position.set(s.x * (1 - 0.13 * u.asoma), ALTO + bote - 0.1 * u.asoma, s.z * (1 - 0.13 * u.asoma));
    g.rotation.x = 0.24 * u.asoma; g.rotation.z = quieto ? 0 : Math.sin(t * 0.8 + f) * 0.03;
    u.manos.position.y = 1.15 * u.brinco + (quieto ? 0 : Math.sin(t * 9 + f) * 0.12 * u.brinco); u.manos.position.z = 0.25 * u.asoma;
    const xm = J.xmasOn(); u.xhat.visible = xm; if (xm) u.hat.visible = false; else J.setHatLook(u.hat, J.state === 'party', true);
    const humor = alegre ? 1 : pierde ? -0.8 : pista ? pista.mood : 0.55, susto = pista ? pista.wow : u.reir > 1.2 ? 1 : 0;
    u.humor += (humor - u.humor) * Math.min(1, dt * 6); u.susto += (susto - u.susto) * Math.min(1, dt * 6);
    if (!con && t > u.miraHasta) { u.miraHasta = t + 2 + Math.random() * 4; const o = sentados[Math.floor(Math.random() * sentados.length)]; u.mira = Math.random() < 0.35 && o !== g ? o.position : null; } // a ratos se miran entre ellos
    J.animateFace(u.cara, t + i * 0.37, u.humor, u.susto, con ? con.position : u.mira);
  });
}
