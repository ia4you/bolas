// El hilo de la partida: se ponen las bolas, gira la ruleta, sale un número y se paga.
import * as L from './reglas.js';
import * as M from './mesa.js';
import { crupier, rivales, todos, FRASES } from './jugadores.js';
import { son } from './sonido.js';
const quien = (i) => rivales[i - 1]; export const bolasTxt = (n) => `${n} ${n === 1 ? 'bola' : 'bolas'}`;
// fase: 'nada', 'pone' (eliges), 'gira', 'paga', 'fin'. tengo: bolas de cada uno sin contar las puestas
export const j = { fase: 'nada', tengo: [0, 0, 0, 0, 0], puesto: [{}, {}, {}, {}, {}], sale: null, ultimos: [], aviso: '', vez: 0, aciertos: 0, mayor: 0, meta: 50, regalo: true, resultado: null, repite: null };
let vida = 0, ahora = 0, cambio = () => {}; const esperas = []; export const alCambiar = (f) => { cambio = f; };
const espera = (seg) => new Promise((r) => { esperas.push({ t: ahora + seg, r, v: vida }); });
const di = (p, tipo, prob = 1) => { if (Math.random() < prob) p.dice(FRASES[p.nombre][tipo]); };
const lineas = () => { for (let i = 1; i < 5; i++) quien(i).linea = `${quien(i).nombre} · ${bolasTxt(j.tengo[i])}`; };
export const enJuego = (i = 0) => Object.values(j.puesto[i]).reduce((a, q) => a + q, 0), mias = () => j.tengo[0] + enJuego(0);
const quitaMarcas = () => { M.marcar('sale', null); M.marcar('color', null); M.marcar('sobre', null); };

export function limpiar() { vida++; esperas.length = 0; M.limpiarBolas(); M.quietaRueda(); quitaMarcas(); todos.forEach((p) => { p.linea = ''; p.habla = 0; p.humor = 0.5; p.gesto = ''; p.mira = null; p.asoma = false; }); Object.assign(j, { fase: 'nada', sale: null, aviso: '', repite: null, puesto: [{}, {}, {}, {}, {}] }); }
export function empezar(meta) { limpiar(); Object.assign(j, { tengo: Array(5).fill(L.SALIDA), ultimos: [], vez: 0, aciertos: 0, mayor: 0, meta: L.METAS[meta], regalo: true, resultado: null }); M.pintarPizarra([]); for (let i = 0; i < 5; i++) M.ordenar(i, L.SALIDA); lineas(); jugar(vida); }

let girarYa = null, copia = [];
async function jugar(v) {
  const vale = () => v === vida; await espera(0.6);
  while (vale()) {
    j.vez++; j.fase = 'pone'; j.sale = null; j.aviso = j.vez === 1 ? 'Elige tu número y pon una bola' : 'Pon tus bolas'; quitaMarcas(); di(crupier, 'elige', j.vez === 1 ? 1 : 0.6); todos.forEach((p) => { p.humor = 0.5; p.mira = null; p.asoma = false; }); cambio();
    const listo = new Promise((r) => { girarYa = r; }); copia = []; const orden = [1, 2, 3].sort(() => Math.random() - 0.5); let quedan = pandilla(orden, vale); await listo; if (!vale()) return; await quedan; if (!vale()) return;
    // Rufo se decide el último, por si te copia
    await apuestaRival(4, vale, Object.keys(j.puesto[0]).map((c) => (isNaN(c) ? c : +c))); if (!vale()) return;
    j.fase = 'gira'; j.repite = enJuego(0) ? { ...j.puesto[0] } : j.repite; const sale = L.tirar(); j.sale = sale; j.aviso = '¡Allá va!'; di(crupier, 'gira'); crupier.haz('gira', 0.9); cambio(); await espera(0.45); if (!vale()) return;
    M.girar(sale); son.gira(); todos.forEach((p) => { p.asoma = true; }); await espera(3.9); if (!vale()) return; rivales.forEach((p) => { if (Math.random() < 0.55) p.haz('nervios', 1.6); p.susto = 0.4; }); son.intriga(); await espera(3.4); if (!vale()) return;
    await pagar(sale, vale); if (!vale()) return;
    if (mias() >= j.meta || !mias()) { j.resultado = mias() ? 'gana' : 'pierde'; j.fase = 'fin'; cambio(); return; }
  }
}
async function pandilla(orden, vale) { for (const i of orden) { await espera(0.5 + Math.random() * 0.7); if (!vale()) return; await apuestaRival(i, vale, []); if (!vale()) return; } }
async function apuestaRival(i, vale, tuyas) {
  const p = quien(i), l = L.gusto(p.nombre, j.tengo[i], tuyas); let primera = true;
  for (const [c, q] of l) { p.blanco = M.centro(c); p.mira = p.blanco; p.haz('echa', 0.7); if (primera) di(p, tuyas.includes(c) && FRASES[p.nombre].copia ? 'copia' : 'pone', 0.6); primera = false; await espera(0.22); if (!vale()) return; j.tengo[i] -= q; j.puesto[i][c] = (j.puesto[i][c] || 0) + q; for (let k = 0; k < q; k++) M.poner(M.sacar(i), c, { dur: 0.6, arco: 0.26, espera: k * 0.09 }); lineas(); await espera(0.45); if (!vale()) return; } p.mira = null;
}
async function pagar(sale, vale) {
  j.fase = 'paga'; j.ultimos.unshift(sale); M.pintarPizarra(j.ultimos); const col = L.color(sale); M.marcar('sale', sale, 0.6); M.marcar('color', col, 0.45); crupier.dice(`¡El ${sale}, ${col}!`, 2.6); todos.forEach((p) => { p.asoma = false; });
  const gana = j.puesto.map((a) => L.premio(a, sale)), puse = enJuego(0), yo = gana[0]; const l = M.puestas(), van = l.filter((b) => L.paga(b.c, sale)); van.forEach((b) => { b.alegre = true; });
  if (yo) { j.aciertos++; j.mayor = Math.max(j.mayor, yo); j.aviso = `¡Sale el ${sale}! Te llevas ${bolasTxt(yo)}`; yo >= 12 ? son.premio() : son.gana(); } else { j.aviso = puse ? `Sale el ${sale}. Esta vez no` : `Sale el ${sale}`; if (puse) son.pierde(); } cambio();
  rivales.forEach((p, k) => { const g = gana[k + 1], mio = Object.keys(j.puesto[k + 1]).length; if (g) { p.humor = 1; p.haz('celebra', 2.2); di(p, 'gana', 0.8); } else if (yo >= 12) { p.humor = 0.9; if (Math.random() < 0.6) p.haz('celebra', 1.8); di(p, 'tu', 0.6); } else if (mio) { p.humor = -0.6; if (Math.random() < 0.4) { p.susto = 0.8; p.haz('horror', 1.3); } di(p, 'pierde', 0.45); } });
  await espera(1.5); if (!vale()) return;
  M.recoger(l.filter((b) => !van.includes(b))); j.puesto.forEach((q) => { for (const c of L.CASILLAS) if (!L.paga(c, sale)) delete q[c]; }); cambio(); await espera(0.7); if (!vale()) return;
  gana.forEach((g, i) => { if (!g) return; const suyas = van.filter((b) => b.de === i); suyas.forEach((b) => { b.alegre = false; M.aBandeja(b); }); M.cobrar(i, g - suyas.length); }); await espera(Math.min(2.6, 0.9 + Math.max(...gana) * 0.05)); if (!vale()) return;
  gana.forEach((g, i) => { j.tengo[i] += g; j.puesto[i] = {}; }); lineas(); cambio(); await espera(0.6); if (!vale()) return; for (let i = 0; i < 5; i++) M.ordenar(i, j.tengo[i]);
  // A quien se queda sin nada, Sombra le da cinco. A ti, una vez por partida
  for (let i = 0; i < 5; i++) if (!j.tengo[i] && (i || j.regalo)) { if (i) di(quien(i), 'regalo'); else { j.regalo = false; j.aviso = `Sombra te regala ${bolasTxt(L.REGALO)}`; } crupier.dice(FRASES.Sombra.regalo); M.cobrar(i, L.REGALO); j.tengo[i] = L.REGALO; cambio(); await espera(1.6); if (!vale()) return; lineas(); }
  await espera(0.7);
}

// ---------- Lo que haces tú ----------
export const puedes = () => j.fase === 'pone';
// Pone una bola tuya en una casilla: la que llevas en la mano o una de la bandeja
export function apostar(c, b = null) { if (!puedes() || (!b && !j.tengo[0])) return false; if ((j.puesto[0][c] || 0) >= L.TOPE) { j.aviso = `Como mucho, ${L.TOPE} bolas en cada casilla`; if (b) devolver(b); cambio(); return false; } b ||= M.sacar(0); if (b.sitio === 'bandeja') j.tengo[0]--; j.puesto[0][c] = (j.puesto[0][c] || 0) + 1; M.poner(b, c, { dur: 0.3, arco: b.sitio === 'mano' ? 0.02 : 0.14 }); j.aviso = ''; cambio(); return true; }
// Coge una bola (de la bandeja o del tablero) con la mano
export function levantar(b) { if (b.sitio === 'casilla') { const c = b.c; if (!--j.puesto[0][c]) delete j.puesto[0][c]; b.sitio = 'mano'; b.c = null; M.apretar(0, c); } else { j.tengo[0]--; b.sitio = 'mano'; } b.hasta = null; b.oculta = false; cambio(); }
export function devolver(b) { if (b.sitio === 'casilla') { const c = b.c; if (!--j.puesto[0][c]) delete j.puesto[0][c]; } j.tengo[0]++; M.aBandeja(b); cambio(); }
export function botones() {
  if (!puedes()) return []; const n = enJuego(0), l = []; if (n) l.push({ id: 'quita', texto: 'Quitar mis bolas' }); else if (j.repite && Object.values(j.repite).reduce((a, q) => a + q, 0) <= j.tengo[0]) l.push({ id: 'repite', texto: 'Repetir lo de antes' });
  l.push(n ? { id: 'gira', texto: '¡Girar!', si: true } : { id: 'no', texto: 'Pon una bola', no: true }); return l;
}
export function pulsar(id) { if (!puedes()) return; if (id === 'quita') M.puestas(0).forEach(devolver); else if (id === 'repite' && j.repite) Object.entries(j.repite).forEach(([c, q]) => { for (let k = 0; k < q; k++) apostar(isNaN(c) ? c : +c); }); else if (id === 'gira' && enJuego(0) && girarYa) { j.fase = 'cierra'; j.aviso = ''; const g = girarYa; girarYa = null; g(); cambio(); } }
export function paso(dt) { ahora += dt; for (let k = esperas.length - 1; k >= 0; k--) { const e = esperas[k]; if (e.v !== vida) esperas.splice(k, 1); else if (ahora >= e.t) { esperas.splice(k, 1); e.r(); } } if (j.fase === 'gira' && M.girando()) { const p = M.bolaBlanca(); todos.forEach((q) => { q.mira = p; }); } else if (j.fase === 'paga') todos.forEach((q) => { q.mira = null; }); }
