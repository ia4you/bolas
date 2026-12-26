// El hilo de la partida: recorre cada mano que cuenta cartas.js, mueve cartas, bolas y personas, y espera tus decisiones.
import * as C from './cartas.js';
import * as M from './mesa.js';
import { crupier, rivales, todos, FRASES } from './jugadores.js';
import { son } from './sonido.js';
const { V, Y } = M, quien = (i) => rivales[i - 1], bolasTxt = (n) => `${n} ${n === 1 ? 'bola' : 'bolas'}`;
export { bolasTxt };
export const j = { estado: 'nada', js: [], vez: 0, reparte: 0, ciega: 1, bote: 0, mesa: [], mias: [], turno: null, dentro: true, ganadas: 0, mejor: 0, mayor: 0, puesto: 0, aviso: '', jugada: '', consejo: '', nivel: 'normal', dura: 'corta', ayuda: 'si', rapido: false, resultado: null };
// ---------- Tiempo ----------
let vida = 0, ahora = 0; const esperas = [];
const espera = (seg) => new Promise((r) => { esperas.push({ t: ahora + seg, r, v: vida }); });
let suCartas = [], delCentro = [], cambio = () => {}; export const alCambiar = (f) => { cambio = f; };
const di = (p, tipo, prob = 1) => { if (Math.random() < prob) p.dice(FRASES[p.nombre][tipo]); };
const linea = (i) => { const p = quien(i), n = j.js[i].bolas; p.linea = p.fuera ? `${p.nombre} · mirando` : `${p.nombre} · ${n ? bolasTxt(n) : 'todo dentro'}`; };
const lineas = () => { for (let i = 1; i < 5; i++) linea(i); };
function valorar() { if (!j.mias.length) { j.jugada = ''; return; } j.jugada = C.jugada(C.valor([...j.mias, ...j.mesa])); }

// ---------- Empezar y dejar la partida ----------
export function limpiar() { vida++; esperas.length = 0; M.limpiarCartas(); M.limpiarBolas(); suCartas = []; delCentro = []; todos.forEach((p) => { p.linea = ''; p.turno = p.fuera = false; p.habla = 0; p.humor = 0.5; p.gesto = ''; p.mira = null; }); Object.assign(j, { estado: 'nada', turno: null, aviso: '', jugada: '', consejo: '', mias: [], mesa: [], bote: 0, rapido: false }); }
export function empezar({ nivel, dura, ayuda }) { limpiar(); Object.assign(j, { estado: 'juega', nivel, dura, ayuda, vez: 0, ganadas: 0, mejor: 0, mayor: 0, resultado: null, js: [0, 1, 2, 3, 4].map(() => ({ bolas: C.DURA[dura].bolas })), reparte: C.azar(5) }); for (let i = 0; i < 5; i++) { M.verBandeja(i, true); M.ordenar(i, j.js[i].bolas); } lineas(); jugar(vida); }

async function jugar(v) {
  const vale = () => v === vida; await espera(1);
  while (vale()) {
    const nueva = C.ciegaDe(j.vez, j.dura); if (nueva > j.ciega && j.vez) { crupier.dice(`Ahora se entra con ${nueva} y ${nueva * 2}.`, 3); await espera(1.6); } else di(crupier, 'baraja', 0.8); j.ciega = nueva; j.vez++; j.rapido = false;
    crupier.haz('baraja', 1.1); son.baraja(); await espera(1.15); if (!vale()) return;
    await mano(vale); if (!vale()) return;
    j.reparte = C.siguiente(j.js, j.reparte); const quedan = j.js.filter((x) => x.bolas > 0).length;
    if (!j.js[0].bolas || quedan === 1) { j.puesto = j.js[0].bolas ? 1 : quedan + 1; j.resultado = j.js[0].bolas ? 'gana' : 'pierde'; await espera(1.2); if (vale()) { j.estado = 'fin'; cambio(); } return; }
  }
}
// ---------- Una mano ----------
async function mano(vale) {
  suCartas = [[], [], [], [], []]; delCentro = []; Object.assign(j, { mias: [], mesa: [], bote: 0, jugada: '', consejo: '', dentro: true, aviso: '' }); rivales.forEach((p) => { p.humor = p.fuera ? 0.3 : 0.45; p.retirado = false; p.fuerza = 0.5; }); cambio();
  const g = C.mano(j.js, j.reparte, j.ciega); let paso = g.next();
  while (!paso.done) {
    const x = paso.value; let d; 
    if (x.e === 'turno') d = x.i ? await piensa(x, vale) : await tuTurno(x); else await ACTOS[x.e](x, vale);
    if (!vale()) return; cambio(); paso = g.next(d);
  }
}
const ACTOS = {
  async entrada({ i, q, bote }) { j.bote = bote; if (i) { quien(i).haz('echa', 0.8); linea(i); } else j.aviso = `Pones ${bolasTxt(q)} de entrada`; await espera(0.2); M.pagar(i, q, j.js[i].bolas); await espera(0.45); },
  async carta({ i, c }) {
    crupier.haz('reparte', 0.5); const o = M.sacar(c, M.MAZO.clone().setY(Y + 0.03)), k = suCartas[i].length; suCartas[i].push(o); son.carta(); o.m.quaternion.copy(M.giroCarta(false, 0));
    if (i) M.llevar(o, M.sitioCarta(i, k), M.giroCarta(false, M.ryDe(i) + (k ? -0.1 : 0.08)), { dur: 0.42 }); else { j.mias.push(c); M.llevar(o, M.sitioCarta(0, k), M.giroCarta(true, k ? -0.05 : 0.05, 1.12), { dur: 0.6, arco: 0.16 }); valorar(); }
    await espera(i ? 0.17 : 0.3);
  },
  async mesa({ cartas, mesa }) {
    await espera(0.35); M.ordenarCuenco(j.bote); di(crupier, cartas.length === 3 ? 'tres' : mesa.length === 4 ? 'cuarta' : 'quinta', 0.7);
    for (const [k, c] of cartas.entries()) { crupier.haz('tira', 0.45); const o = M.sacar(c, M.MAZO.clone().setY(Y + 0.03)); delCentro.push(o); son.voltea(); M.llevar(o, M.sitioCentro(mesa.length - cartas.length + k), M.giroCarta(true), { dur: 0.5, arco: 0.12 }); await espera(0.32); }
    j.mesa = mesa; valorar(); for (const p of rivales) { if (p.fuera || p.retirado) continue; p.mira = V(0, Y, 0); } await espera(0.7); rivales.forEach((p) => { p.mira = null; });
  },
  async hace(x, vale) {
    const { i, que, q, todo } = x, p = i && quien(i); if (x.bote !== undefined) j.bote = x.bote; j.aviso = '';
    if (i) { p.turno = false; linea(i); const faroles = x.d?.farol; p.humor = expresion(p, x.d?.s ?? 0.5, faroles); }
    if (que === 'deja') { if (i) { p.retirado = true; p.humor = -0.35; di(p, 'deja', 0.7); } else { j.dentro = false; j.consejo = ''; } son.deja(); suCartas[i].forEach((o, k) => M.llevar(o, M.MAZO.clone().add(V(0.13 + k * 0.004, -0.01 + (i * 2 + k) * 0.0011, 0.02)), M.giroCarta(false, 0.3 * i + k), { fin: null, dur: 0.5 })); await espera(0.6); return; }
    if (que === 'pasa') { if (i) { p.haz('toca', 0.4); di(p, 'pasa', 0.55); } son.nudillos(); await espera(0.6); return; }
    if (i) { p.haz('echa', 0.95); if (todo) p.dice(que === 'paga' ? 'Voy. ¡Con todo!' : '¡Me lo juego todo!'); else if (que === 'sube' || que === 'apuesta') p.dice(Math.random() < 0.5 ? (que === 'sube' ? `Subo. Pongo ${q}.` : `Apuesto ${q}.`) : FRASES[p.nombre].sube); else di(p, 'paga', 0.55); await espera(0.32); if (!vale()) return; M.pagar(i, q, j.js[i].bolas); } else M.echar(j.js[0].bolas);
    if (que !== 'paga') { son.sube(); rivales.forEach((o) => { if (o !== p && !o.fuera && !o.retirado) o.mira = i ? V(p.x, 1.1, p.z) : null; }); } await espera(0.75); rivales.forEach((o) => { o.mira = null; }); if (vale()) M.ordenarCuenco(j.bote);
  },
  async vuelve({ i, q, bote }) { j.bote = bote; await espera(0.2); M.cobrar([{ i, q }]); M.ordenarCuenco(bote); if (i) linea(i); await espera(0.8); M.ordenar(i, j.js[i].bolas); },
  async ensenan({ quienes }, vale) {
    j.consejo = ''; crupier.dice(FRASES.Sombra.ver); await espera(0.7); const mejor = Math.max(...quienes.map((x) => x.val));
    for (const x of quienes) { if (!vale()) return; if (x.i) { const p = quien(x.i); suCartas[x.i].forEach((o, k) => { const s = M.sitioCarta(x.i, k), [a] = M.SITIO[x.i]; s.x = M.sitioCarta(x.i, 0.5).x + (k - 0.5) * 0.118; s.z = M.sitioCarta(x.i, 0.5).z + 0.01; s.y = Y + 0.035; M.llevar(o, s, M.giroCarta(true, a > 0 ? -0.06 : 0.06, 0.42), { dur: 0.45, esc: 1.22 }); }); son.voltea(); p.linea = `${p.nombre}: ${C.jugada(x.val).toLowerCase()}`; await espera(1); } else if (x.val > j.mejor) j.mejor = x.val; }
    j.vistas = quienes; for (const x of quienes) if (x.i && x.val < mejor) quien(x.i).humor = -0.3; await espera(0.5);
  },
  async gana({ gana, solo, val }, vale) {
    const l = gana.map((q, i) => ({ q, i })).filter((x) => x.q > 0), yo = gana[0]; j.turno = null; const jug = !solo && val[l[0].i] >= 0 ? C.jugada(val[l[0].i]) : ''; M.cobrar(l);
    if (yo) { j.ganadas++; j.mayor = Math.max(j.mayor, yo); son.gana(); j.aviso = `¡Ganas ${bolasTxt(yo)}!`; rivales.forEach((p) => { if (p.fuera) return; if (!p.retirado) { p.humor = -0.7; p.susto = 0.9; p.haz('horror', 1.8); di(p, p.fuerza < 0.35 ? 'pilla' : 'pierde', 0.8); } else if (Math.random() < 0.5) { p.humor = 0.8; p.haz('celebra', 1.6); } }); }
    else { j.aviso = `${l.map((x) => quien(x.i).nombre).join(' y ')} ${l.length > 1 ? 'se reparten' : 'gana'} ${bolasTxt(l.reduce((a, x) => a + x.q, 0))}`; if (j.dentro) son.pierde(); }
    for (const x of l) if (x.i) { const p = quien(x.i); p.humor = 1; p.haz('celebra', 1.9); di(p, 'gana', 0.85); } if (jug) j.aviso += ` · ${jug}`; j.aviso = j.aviso.trim(); cambio();
    await espera(1.5); if (!vale()) return; for (let i = 0; i < 5; i++) M.ordenar(i, j.js[i].bolas); M.ordenarCuenco(0); j.bote = 0; lineas(); await espera(solo ? 0.7 : 2.4); if (!vale()) return;
    for (let i = 1; i < 5; i++) { const p = quien(i); if (!p.fuera && !j.js[i].bolas) { p.fuera = true; p.humor = -0.2; di(p, 'fuera'); linea(i); await espera(1.6); M.verBandeja(i, false); } } if (!vale()) return;
    [...suCartas.flat(), ...delCentro].forEach((o) => M.llevar(o, M.MAZO.clone(), M.giroCarta(false), { dur: 0.45, fin: 'fuera' })); j.vistas = null; await espera(0.55); j.aviso = '';
  }
};
// Lo que se le nota en la cara: a Rufo casi todo, a Greta nada; Bruno sonríe de más cuando miente
function expresion(p, s, farol) { const c = C.CARACTER[p.nombre].cara, real = Math.max(-0.7, Math.min(0.95, (s - 0.32) * 2.2)); return farol ? (p.nombre === 'Bruno' ? 1 : 0.4 - c * 0.9) : 0.3 * (1 - c) + real * c; }
async function piensa({ i, v }, vale) { const p = quien(i); p.turno = true; const d = C.decidir(v, C.CARACTER[p.nombre], C.NIVELES[j.nivel]); p.fuerza = d.s; p.humor = expresion(p, d.s, d.farol); p.mira = Math.random() < 0.5 ? V(0, Y, 0) : null; await espera(0.7 + Math.random() * 0.9 + (v.pagar > v.bolas * 0.3 ? 0.9 : 0)); if (vale()) p.mira = null; return d; }

// ---------- Tu turno ----------
let decidido = null;
function tuTurno({ v }) { j.turno = v; j.aviso = 'Te toca'; son.turno(); if (j.ayuda === 'si') { const s = C.suerte(v.mias, v.mesa, v.rivales, 500), n = Math.round(s * 100); j.consejo = `Ganarías ${n} de cada 100`; } rivales.forEach((p) => { if (!p.fuera && !p.retirado) p.mira = null; }); cambio(); return new Promise((r) => { decidido = r; }); }
const contesta = (d) => { const r = decidido; decidido = null; j.turno = null; j.consejo = ''; r?.(d); cambio(); };
export const puesto = () => M.suma(M.apostadas());
// Los botones de ahora mismo: los pintan igual las gafas y la pantalla
export function botones() {
  const v = j.turno; if (!v) return !j.dentro && j.estado === 'juega' && !j.rapido && j.js[0].bolas ? [{ id: 'rapido', texto: 'Más rápido' }] : [];
  const p = puesto(), l = [], resto = v.bolas - v.pagar, min = Math.min(v.minimo, resto); if (v.pagar) l.push({ id: 'deja', texto: 'Me retiro' });
  if (p) { l.push({ id: 'quita', texto: 'Quitar bolas' }); const extra = p - v.pagar, bien = p === v.bolas || extra === 0 || extra >= min; l.push(bien ? { id: 'pon', texto: extra > 0 ? `${v.pagar ? 'Subir' : 'Apostar'}: ${p}` : `Pagar ${p}`, si: true } : { id: 'no', texto: extra < 0 ? `Faltan ${-extra}` : `Faltan ${min - extra} para subir`, no: true }); return l; }
  l.push({ id: 'va', texto: v.pagar ? (resto ? `Pagar ${v.pagar}` : `Pagar con todo: ${v.pagar}`) : 'Pasar', si: true });
  if (resto > 0) { l.push({ id: 'sube', texto: min === resto ? `Todo: ${v.bolas}` : `${v.pagar ? 'Subir' : 'Apostar'}: ${v.pagar + min}` }); if (min < resto) l.push({ id: 'todo', texto: `Todo: ${v.bolas}` }); } return l;
}
export function pulsar(id) {
  if (id === 'rapido') { j.rapido = true; cambio(); return; } const v = j.turno; if (!v) return; const pone = (q) => { const l = M.enBandeja(0); C.justas(q).forEach((c) => { const b = l.find((x) => x.c === c && x.sitio === 'bandeja'); if (b) b.sitio = 'apuesta'; }); };
  if (id === 'deja') { M.apostadas().forEach(M.aBandeja); contesta({ que: 'deja' }); } else if (id === 'quita') { M.apostadas().forEach(M.aBandeja); son.coge(); cambio(); }
  else if (id === 'va') { pone(v.pagar); contesta({ que: 'va' }); } else if (id === 'sube' || id === 'todo') { const e = id === 'todo' ? v.bolas - v.pagar : Math.min(v.minimo, v.bolas - v.pagar); pone(v.pagar + e); contesta({ que: 'sube', cuanto: e }); }
  else if (id === 'pon') { const e = puesto() - v.pagar; contesta(e > 0 ? { que: 'sube', cuanto: e } : { que: 'va' }); }
}
export const puedeCoger = () => !!j.turno;
export const tusCartas = () => suCartas[0] || [];
export function paso(dt) { ahora += dt; for (let k = esperas.length - 1; k >= 0; k--) { const e = esperas[k]; if (e.v !== vida) esperas.splice(k, 1); else if (ahora >= e.t) { esperas.splice(k, 1); e.r(); } } }
export const ritmo = () => (j.rapido ? 3 : !j.dentro && !j.turno ? 1.4 : 1);
