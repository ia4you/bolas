// Póker Texas Hold'em: baraja, valor de las manos y rivales con reglas (sin IA ni internet).
export const PALOS = ['♠', '♥', '♦', '♣'], NUM = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
// Una carta es un número de 0 a 51: número = c >> 2 (0 es el 2, 12 es el As), palo = c & 3
export const nombre = (c) => NUM[c >> 2] + PALOS[c & 3];
// Azar bueno del navegador, sin favorecer ningún número
const buf = new Uint32Array(1);
export function azar(n) { const tope = 4294967296 - (4294967296 % n); do crypto.getRandomValues(buf); while (buf[0] >= tope); return buf[0] % n; }
export function barajar(m = Array.from({ length: 52 }, (_, i) => i)) { for (let i = m.length - 1; i > 0; i--) { const j = azar(i + 1); [m[i], m[j]] = [m[j], m[i]]; } return m; }
const escalera = (m) => { for (let a = 12; a >= 4; a--) if (((m >> (a - 4)) & 31) === 31) return a; return (m & 4111) === 4111 ? 3 : -1; };
// Mejor jugada con 5, 6 o 7 cartas: un número, cuanto mayor mejor
export function valor(cs) {
  const n = new Array(13).fill(0), pal = [0, 0, 0, 0], cp = [0, 0, 0, 0]; let m = 0;
  for (const c of cs) { n[c >> 2]++; pal[c & 3] |= 1 << (c >> 2); cp[c & 3]++; m |= 1 << (c >> 2); }
  const v = (j, ...k) => { let r = j; for (let i = 0; i < 5; i++) r = r * 13 + (k[i] ?? 0); return r; };
  const altas = (mm, q, no = []) => { const r = []; for (let i = 12; i >= 0 && r.length < q; i--) if (mm >> i & 1 && !no.includes(i)) r.push(i); return r; };
  const f = cp.findIndex((x) => x >= 5);
  if (f >= 0) { const e = escalera(pal[f]); if (e >= 0) return v(8, e); }
  const de = (q) => { const r = []; for (let i = 12; i >= 0; i--) if (n[i] === q) r.push(i); return r; }, p4 = de(4), p3 = de(3), p2 = de(2);
  if (p4.length) return v(7, p4[0], ...altas(m, 1, [p4[0]]));
  if (p3.length && (p3.length > 1 || p2.length)) return v(6, p3[0], Math.max(p3[1] ?? -1, p2[0] ?? -1));
  if (f >= 0) return v(5, ...altas(pal[f], 5));
  const e = escalera(m); if (e >= 0) return v(4, e);
  if (p3.length) return v(3, p3[0], ...altas(m, 2, p3));
  if (p2.length > 1) return v(2, p2[0], p2[1], ...altas(m, 1, p2.slice(0, 2)));
  if (p2.length) return v(1, p2[0], ...altas(m, 3, p2));
  return v(0, ...altas(m, 5));
}
const VARIOS = ['doses', 'treses', 'cuatros', 'cincos', 'seises', 'sietes', 'ochos', 'nueves', 'dieces', 'jotas', 'damas', 'reyes', 'ases'];
const UNO = ['un dos', 'un tres', 'un cuatro', 'un cinco', 'un seis', 'un siete', 'un ocho', 'un nueve', 'un diez', 'una jota', 'una dama', 'un rey', 'un as'];
export const tipo = (x) => Math.floor(x / 371293);
export function jugada(x) {
  const t = tipo(x), a = Math.floor(x / 28561) % 13, b = Math.floor(x / 2197) % 13;
  return [`Solo ${UNO[a]}`, `Pareja de ${VARIOS[a]}`, `Dobles parejas: ${VARIOS[a]} y ${VARIOS[b]}`, `Trío de ${VARIOS[a]}`, 'Escalera', 'Color', `Full de ${VARIOS[a]} y ${VARIOS[b]}`, `Póker de ${VARIOS[a]}`, a === 12 ? 'Escalera real' : 'Escalera de color'][t];
}
// El truco de los rivales: imaginan muchas partidas con las cartas que NO ven y cuentan cuántas ganarían.
// Solo reciben sus dos cartas y las de la mesa: no pueden hacer trampa.
export function suerte(mias, mesa, rivales, veces = 150) {
  const vistas = new Set([...mias, ...mesa]), resto = []; for (let c = 0; c < 52; c++) if (!vistas.has(c)) resto.push(c);
  const pide = 5 - mesa.length + rivales * 2; let g = 0;
  for (let k = 0; k < veces; k++) {
    for (let i = 0; i < pide; i++) { const j = i + Math.floor(Math.random() * (resto.length - i)); [resto[i], resto[j]] = [resto[j], resto[i]]; }
    let o = 0; const fin = mesa.slice(); while (fin.length < 5) fin.push(resto[o++]);
    const yo = valor([...mias, ...fin]); let iguales = 1, pierde = false;
    for (let r = 0; r < rivales && !pierde; r++) { const x = valor([resto[o++], resto[o++], ...fin]); if (x > yo) pierde = true; else if (x === yo) iguales++; }
    if (!pierde) g += 1 / iguales;
  }
  return g / veces;
}
// Carácter: miedo (ventaja que pide para seguir), garra (cuánto sube), farol (cuántas veces miente), cara (cuánto se le nota lo que lleva)
export const CARACTER = { Bruno: { miedo: 0.02, garra: 0.7, farol: 0.13, cara: 0.3 }, Greta: { miedo: 0.09, garra: 0.4, farol: 0.02, cara: 0 }, Nina: { miedo: -0.05, garra: 0.25, farol: 0.05, cara: 0.6 }, Rufo: { miedo: 0.03, garra: 0.45, farol: 0.06, cara: 1 } };
// Dificultad: cuántos finales imaginan, cuánto se equivocan, cuánto respetan una subida
export const NIVELES = { facil: { veces: 50, ruido: 0.24, respeto: 0, miedo: -0.06 }, normal: { veces: 140, ruido: 0.08, respeto: 0.03, miedo: 0 }, dificil: { veces: 260, ruido: 0.02, respeto: 0.055, miedo: 0.01 } };
// v: { mias, mesa, rivales, pagar, bote, minimo, bolas, subidas }. Devuelve { que: 'sube' | 'va' | 'deja', cuanto }; cuanto se suma a lo que hay que pagar
export function decidir(v, k, n = NIVELES.normal) {
  const s = suerte(v.mias, v.mesa, v.rivales, n.veces) + (Math.random() - 0.5) * n.ruido, fino = s - v.subidas * n.respeto, justa = 1 / (v.rivales + 1);
  const puede = v.subidas < 3 && v.bolas > v.pagar, tope = v.bolas - v.pagar, sube = (f) => ({ que: 'sube', cuanto: Math.min(tope, Math.max(v.minimo, Math.round((v.bote + v.pagar) * f))), s });
  if (puede && fino > justa * 1.45 && Math.random() < k.garra + (fino - 0.6)) return sube(fino > 0.8 ? 0.8 : fino > 0.62 ? 0.5 : 0.3);
  if (puede && Math.random() < k.farol && v.pagar < v.bolas * 0.2) return { ...sube(0.45), farol: true };
  if (!v.pagar) return { que: 'va', s };
  const apuro = 0.1 * Math.min(1, v.pagar / v.bolas); // jugárselo todo da más respeto
  return { que: fino > v.pagar / (v.bote + v.pagar) + k.miedo + n.miedo + apuro ? 'va' : 'deja', s };
}

// Una mano, paso a paso. js: [{ bolas }]. Va contando lo que pasa; en cada { e: 'turno' } espera la decisión de ese jugador.
export function* mano(js, reparte, ciega = 1, baraja = barajar()) {
  const n = js.length, m = js.map((j) => ({ puso: 0, ronda: 0, fuera: j.bolas <= 0, cartas: [] })), mesa = [];
  const dentro = () => m.filter((x) => !x.fuera).length, sig = (i) => { do i = (i + 1) % n; while (m[i].fuera); return i; }, bote = () => m.reduce((a, x) => a + x.puso, 0);
  const pon = (i, q) => { q = Math.min(q, js[i].bolas); js[i].bolas -= q; m[i].puso += q; m[i].ronda += q; return q; };
  const b1 = dentro() === 2 ? reparte : sig(reparte), b2 = sig(b1);
  for (const [i, q] of [[b1, ciega], [b2, ciega * 2]]) { const p = pon(i, q); yield { e: 'entrada', i, q: p, bote: bote() }; }
  for (let v = 0; v < 2; v++) for (let k = 0, i = sig(reparte); k < dentro(); k++, i = sig(i)) { const c = baraja.pop(); m[i].cartas.push(c); yield { e: 'carta', i, c }; }
  let tope = ciega * 2, minimo = ciega * 2;
  for (const abre of [0, 3, 1, 1]) {
    if (abre) { const c = []; for (let k = 0; k < abre; k++) c.push(baraja.pop()); mesa.push(...c); m.forEach((x) => { x.ronda = 0; }); tope = 0; minimo = ciega * 2; yield { e: 'mesa', cartas: c, mesa: mesa.slice() }; }
    const hablan = new Set(m.map((_, i) => i).filter((i) => !m[i].fuera && js[i].bolas > 0));
    if (hablan.size === 1) { const [i] = hablan; if (m[i].ronda >= tope) hablan.clear(); }
    let i = sig(abre ? reparte : b2), subidas = 0;
    while (hablan.size && dentro() > 1) {
      if (hablan.has(i)) {
        const pagar = Math.min(tope - m[i].ronda, js[i].bolas), v = { mias: m[i].cartas, mesa: mesa.slice(), rivales: dentro() - 1, pagar, bote: bote(), minimo, bolas: js[i].bolas, subidas };
        const d = (yield { e: 'turno', i, v }) || { que: 'deja' }; hablan.delete(i);
        if (d.que === 'deja' && pagar > 0) { m[i].fuera = true; yield { e: 'hace', i, que: 'deja', q: 0, d }; }
        else {
          let q = pon(i, pagar), que = pagar ? 'paga' : 'pasa';
          if (d.que === 'sube' && js[i].bolas > 0) {
            const extra = pon(i, Math.max(minimo, Math.floor(d.cuanto) || 0)); q += extra;
            que = pagar || tope ? 'sube' : 'apuesta'; subidas++; minimo = Math.max(minimo, m[i].ronda - tope); tope = Math.max(tope, m[i].ronda);
            m.forEach((x, k) => { if (k !== i && !x.fuera && js[k].bolas > 0) hablan.add(k); });
          }
          yield { e: 'hace', i, que, q, d, todo: js[i].bolas === 0 && q > 0, bote: bote() };
        }
      }
      if (dentro() > 1) i = sig(i);
    }
    if (dentro() === 1) break;
  }
  // Lo que nadie ha igualado vuelve a su dueño
  const orden = m.map((x) => x.puso).sort((a, b) => b - a), sobra = orden[0] - orden[1]; if (sobra > 0) { const i = m.findIndex((x) => x.puso === orden[0]); m[i].puso -= sobra; js[i].bolas += sobra; yield { e: 'vuelve', i, q: sobra, bote: bote() }; }
  const solo = dentro() === 1, val = m.map((x) => (x.fuera ? -1 : solo ? 0 : valor([...x.cartas, ...mesa])));
  if (!solo) yield { e: 'ensenan', quienes: m.map((x, i) => ({ i, cartas: x.cartas, val: val[i] })).filter((x) => !m[x.i].fuera), mesa: mesa.slice() };
  // Reparto por capas: quien se quedó sin bolas solo gana hasta donde llegó
  const puso = m.map((x) => x.puso), gana = m.map(() => 0);
  while (puso.some((x) => x > 0)) {
    const van = puso.map((_, i) => i).filter((i) => puso[i] > 0 && !m[i].fuera), corte = van.length ? Math.min(...van.map((i) => puso[i])) : Infinity; let b = 0;
    puso.forEach((x, i) => { const q = Math.min(x, corte); b += q; puso[i] -= q; });
    const cand = van.length ? van : m.map((_, i) => i).filter((i) => !m[i].fuera), mejor = Math.max(...cand.map((i) => val[i])), g = cand.filter((i) => val[i] === mejor);
    g.forEach((i, k) => { gana[i] += Math.floor(b / g.length) + (k < b % g.length ? 1 : 0); });
  }
  gana.forEach((q, i) => { js[i].bolas += q; });
  yield { e: 'gana', gana, solo, val };
}
export const siguiente = (js, i) => { do i = (i + 1) % js.length; while (js[i].bolas <= 0); return i; };

// Bolas de colores: cuánto vale cada una y cómo se reparte una cantidad para que siempre haya cambio
export const VALE = { blanca: 1, roja: 5, azul: 10, dorada: 50 };
export function enBolas(n) { const b = Math.min(n, 5 + Math.max(0, n - 5) % 5); let u = (n - b) / 5; const r = Math.min(u, 2 + u % 2); let a = (u - r) / 2; const d = a > 6 ? Math.floor((a - 2) / 5) : 0; a -= d * 5; return { blanca: b, roja: r, azul: a, dorada: d }; }
// Lo mismo, con las menos bolas posibles
export function justas(n) { const l = []; for (const [c, v] of [['dorada', 50], ['azul', 10], ['roja', 5], ['blanca', 1]]) while (n >= v) { l.push(c); n -= v; } return l; }
// La entrada se dobla cada pocas manos para que la partida acabe
export const DURA = { corta: { bolas: 40, cada: 5 }, larga: { bolas: 80, cada: 9 } };
export const ciegaDe = (vez, dura) => 2 ** Math.min(6, Math.floor(vez / DURA[dura].cada));
