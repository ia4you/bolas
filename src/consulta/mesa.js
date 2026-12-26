// El cuerpo, El instrumental y Las parejas: tres juegos de coger una pieza y llevarla a su sitio.
// «c» trae de main.js el hilo de la partida (voces, turnos, sonidos). Con las gafas las piezas se cogen con la mano o con el rayo; en pantalla, tocándolas.
import { THREE, V, PI, todo, camilla, mate, sombra } from './sala.js';
import { ORGANOS, COSAS, PAREJAS, FRASES, GRACIAS } from './palabras.js';
import { organo, instrumento, masa, TORSO, piel, brilla, cara } from './formas.js';
import { Bloque, rotulo, LETRA } from '../persecucion/piezas.js';
import * as Per from '../taller/persona.js';
const E = new THREE.SphereGeometry(1, 24, 16), F = new THREE.SphereGeometry(1, 10, 7), cil = (a, b, h, n = 40) => new THREE.CylinderGeometry(a, b, h, n), corta = THREE.MathUtils.clamp, ART = { der: '#2f7df0', die: '#ee3f5c', das: '#1f9d5b' }, CALLE = 0xffb13d, MEDICO = 0x2fc4b6;
const baraja = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
export const JUEGOS = [
  { id: 'cuerpo', nombre: 'El cuerpo', pie: 'Pon cada órgano en su sitio' },
  { id: 'instrumental', nombre: 'El instrumental', pie: 'Dale al médico lo que pide' },
  { id: 'parejas', nombre: 'Las parejas', pie: 'Une las palabras que son lo mismo' }
];
const mundo = V(), v1 = V(), v2 = V(), q0 = new THREE.Quaternion(), BATA = { piel: 0x9a6040, pelo: 0x2a1a18, tela: 0xfbfdff, tela2: 0x7fd3cb, pantalon: 0x2f7f8a, zapato: 0xffffff, iris: 0x6a4020 };
Per.POSTURAS.pide = () => ({ brazos: [null, { p: V(14, -20, 25), dedos: V(-0.1, 0.1, 1), palma: V(0, 1, 0.1), cierra: 0.1, fuera: 0.8 }], pecho: V(0.1, 0, 0), animo: 0.6 });
Per.POSTURAS.aplaude = (s) => { const a = 6 + 5 * Math.abs(Math.sin(s * 9)); return { brazos: [-1, 1].map((l) => ({ p: V(l * a, -19, 15), dedos: V(-l * 0.2, 1, 0.1), palma: V(-l, 0, 0.3), cierra: 0.05, fuera: 1.2 })), animo: 1 }; };

export function crearMesa(c) {
  const raiz = new THREE.Group(), escenas = {}, piezas = {}; raiz.visible = false; todo.add(raiz); let j = null, medico = null, compa = null, gente = null;
  const nuevo = (g, m, p, padre) => { const x = new THREE.Mesh(g, m); x.position.set(...p); padre.add(x); return x; };

  // ---------- Etiquetas: el artículo en su color, la palabra y debajo el español ----------
  const etiqueta = (padre, metros) => { const r = rotulo(680, 200, metros); r.malla.visible = false; padre.add(r.malla); return r; };
  function escribir(r, art, de, es, borde) {
    r.escribir([art, de, es, borde].join(), (g, W, H) => {
      const alto = es ? 188 : 124, y0 = (H - alto) / 2; let t = 76; g.font = `800 ${t}px ${LETRA}`; const mide = () => { g.font = `800 ${t}px ${LETRA}`; return [g.measureText(art).width + 40, g.measureText(de).width]; }; let [a, b] = mide(); if (a + b + 70 > W) { t = Math.floor(t * (W - 70) / (a + b)); [a, b] = mide(); }
      g.font = `700 50px ${LETRA}`; const te = es ? Math.min(50, Math.floor(50 * (W - 50) / g.measureText(es).width)) : 0; g.font = `700 ${te}px ${LETRA}`; const an = Math.min(W, Math.max(a + b + 66, es ? g.measureText(es).width + 60 : 0)), x0 = (W - an) / 2; g.fillStyle = borde || '#fff'; g.beginPath(); g.roundRect(x0, y0, an, alto, 40); g.fill(); g.textBaseline = 'middle';
      const x = (W - a - b - 14) / 2, y = y0 + 62; g.textAlign = 'left'; g.fillStyle = ART[art]; g.beginPath(); g.roundRect(x, y - 46, a, 92, 26); g.fill(); g.font = `800 ${t}px ${LETRA}`; g.fillStyle = '#fff'; g.fillText(art, x + 20, y + 3); g.fillStyle = '#17202b'; g.fillText(de, x + a + 14, y + 3); if (es) { g.font = `700 ${te}px ${LETRA}`; g.fillStyle = '#5b6675'; g.textAlign = 'center'; g.fillText(es, W / 2, y0 + 150); }
    });
  }
  // Una pieza vuela siempre hacia su meta; en la mano, la meta es la mano
  const pieza = (padre, g, d, radio, escala, metros) => { padre.add(g); const p = { g, d, radio, escala, casa: V(), meta: V(), giro: new THREE.Euler(), tam: escala, mano: null, puesta: false, tiembla: 0, etiqueta: etiqueta(padre, metros), sube: 0 }; g.scale.setScalar(escala); return p; };

  // ---------- El cuerpo ----------
  const K = 0.0085, CENTRO = V(0, 1.29, -0.74), BRILLO = new THREE.MeshBasicMaterial({ color: 0xffd45e, transparent: true, opacity: 0.55, depthTest: false });
  // a qué lado va el nombre de cada órgano ya colocado
  const LADO = { gehirn: [-1, 1.55], lunge: [-1, 1.22], leber: [-1, 1.06], darm: [-1, 0.89], luftroehre: [1, 1.36], herz: [1, 1.2], magen: [1, 1.06], nieren: [1, 0.92] };
  function hacerCuerpo() {
    const e = new THREE.Group(), b = new Bloque(); b.pon(cil(0.36, 0.42, 0.06), 0x2fa79b, [0, 0.03, CENTRO.z]).pon(cil(0.07, 0.11, 1.2, 24), 0xffffff, [0, 0.19, CENTRO.z]).pon(cil(0.24, 0.24, 0.035), 0xffffff, [0, 0.8, CENTRO.z]); const m = nuevo(b.geo(), mate, [0, 0, 0], e); e.pie = m;
    e.hueco = new THREE.Mesh(new THREE.BufferGeometry(), BRILLO); e.hueco.renderOrder = 7; e.hueco.visible = false; e.add(e.hueco); e.anillo = nuevo(new THREE.TorusGeometry(1, 0.035, 6, 48), new THREE.MeshBasicMaterial({ color: 0xffd45e, transparent: true, depthTest: false }), [0, 0, 0], e); e.anillo.renderOrder = 8; e.anillo.visible = false;
    const t = nuevo(masa(TORSO), piel, CENTRO.toArray(), e); t.scale.setScalar(K); t.renderOrder = 6; e.torso = t;
    piezas.cuerpo = ORGANOS.map((d) => { const o = organo(d.id), p = pieza(e, o.g, d, 0.085, Math.min(K, 0.155 / o.lado), 0.19); p.sitio = o.centro.clone().multiplyScalar(K).add(CENTRO); p.geo = o.geo; p.centro = o.centro; p.linea = nuevo(cil(0.0014, 0.0014, 1, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), [0, 0, 0], e); p.linea.visible = false; return p; }); return e;
  }
  // ---------- El instrumental ----------
  function hacerInstrumental() {
    const e = new THREE.Group(), b = new Bloque(); b.pon(cil(0.02, 0.02, 0.03, 8), 0xe9f1f3, [0, 1.02, -0.58]); const caja = (w, h, d, k, p) => b.pon(new THREE.BoxGeometry(w, h, d), k, p); caja(1.36, 0.03, 0.56, 0xe9f1f3, [0, 1.03, -0.58]); caja(1.3, 0.008, 0.5, 0x49b8ab, [0, 1.047, -0.58]); for (const x of [-1, 1]) for (const z of [-0.81, -0.36]) b.pon(cil(0.016, 0.016, 1.4, 10), 0xc3ced6, [x * 0.62, 0.32, z]);
    nuevo(b.geo(), mate, [0, 0, 0], e); piezas.instrumental = COSAS.map((d) => pieza(e, instrumento(d.id), d, 0.1, 1, 0.21)); return e;
  }
  // ---------- Las parejas ----------
  const bolaGeo = {}; for (const [n, k] of [['a', CALLE], ['b', MEDICO]]) { const b = new Bloque().pon(E, k); for (const s of [-1, 1]) b.pon(F, k, [s * 0.42, -1.02, 0.25], { esc: [0.24, 0.17, 0.34] }); bolaGeo[n] = b.geo(); }
  function hacerParejas() {
    const e = new THREE.Group(), b = new Bloque(); b.pon(cil(0.74, 0.72, 0.04, 56), 0x26364a, [0, 1, -0.62], { esc: [1, 1, 0.62] }).pon(new THREE.TorusGeometry(0.74, 0.022, 8, 64), 0x2fa79b, [0, 1.01, -0.62], { rot: [PI / 2, 0, 0], esc: [1, 0.62, 1] }).pon(cil(0.07, 0.12, 1.4, 20), 0xffffff, [0, 0.29, -0.62]);
    nuevo(b.geo(), mate, [0, 0, 0], e); piezas.parejas = Array.from({ length: 8 }, (_, i) => { const l = i % 2 ? 'b' : 'a', g = new THREE.Group(); nuevo(bolaGeo[l], brilla, [0, 0, 0], g); const k = nuevo(cara, brilla, [0, 0.05, 1], g); k.scale.setScalar(0.75); const p = pieza(e, g, null, 0.065, 0.055, 0.27); p.l = l; return p; }); return e;
  }
  const HACER = { cuerpo: hacerCuerpo, instrumental: hacerInstrumental, parejas: hacerParejas };

  // Dónde espera cada pieza. En el móvil, más juntas
  function casas() {
    const l = piezas[j.id], alta = c.vertical(); l.forEach((p) => {
      const i = p.puestoN; if (j.id === 'cuerpo') { if (alta) p.casa.set(((i % 4) - 1.5) * 0.23, i < 4 ? 0.64 : 0.4, -0.5); else p.casa.set((i % 2 ? 1 : -1) * 0.5, 0.81 + (i >> 1) * 0.2, -0.62); p.giro.set(0, alta ? 0 : (i % 2 ? -0.45 : 0.45), 0); }
      if (j.id === 'instrumental') { p.casa.set(((i % 4) - 1.5) * 0.32, 1.1, i < 4 ? -0.74 : -0.47); p.giro.set(0.75, 0.12, 0); }
      if (j.id === 'parejas') { const at = i < 4; p.casa.set(((i % 4) - 1.5) * (at ? 0.27 : 0.3), 1.08, at ? -0.84 : -0.48); p.giro.set(-0.25, -p.casa.x * 0.6, 0); }
      if (!p.puesta && !p.mano) p.meta.copy(p.casa);
    }); if (j.id === 'cuerpo') escenas.cuerpo.pie.visible = !alta;
  }

  // ---------- La gente ----------
  async function persona(a, alto, pelo, ropa, pest) { const p = await Per.crear(); for (const z in a) Per.tenir(p, z, a[z], true); await Promise.all([Per.vestir(p, 'pelo', 'pelo-' + pelo), Per.vestir(p, 'ropa', 'ropa-' + ropa), Per.vestir(p, 'pestanas', pest ? 'pestanas' : null)]); p.k = alto / Per.ALTO; p.raiz.scale.setScalar(p.k); p.raiz.position.y = Per.SUELO * p.k; p.raiz.visible = false; p.sombra = sombra(0, 0, 0.8, 0.6); p.sombra.visible = false; todo.add(p.raiz); return p; }
  const venir = () => (gente ||= Promise.all([persona(BATA, 1.74, 'corto', 'camisa'), persona({ piel: 0xf0bf98, pelo: 0x3a2320, tela: 0xff8fc4, tela2: 0xffffff, pantalon: 0x3f5f9a, zapato: 0xffffff, iris: 0x4a8a5a }, 1.64, 'recogido', 'camiseta', true)]).then(([a, b]) => { medico = a; compa = b; situar(); }).catch((e) => { gente = null; console.warn(e); }));
  const en = (p, si, x, z, ry) => { if (!p) return; p.raiz.visible = p.sombra.visible = si; if (si) { p.raiz.position.x = p.sombra.position.x = x; p.raiz.position.z = p.sombra.position.z = z; p.raiz.rotation.y = ry; p.raiz.updateMatrixWorld(true); } };
  function situar() { const id = j?.id; en(medico, id === 'instrumental' || id === 'parejas', id === 'parejas' ? 0.42 : -0.02, id === 'parejas' ? -1.6 : -1.37, id === 'parejas' ? -0.2 : 0); en(compa, id === 'parejas', -0.42, -1.6, 0.2); }
  const palma = (o) => { if (!medico) return o.set(0.2, 1.2, -0.9); let m = null; for (const n in medico.H) if (n.startsWith('mano')) { medico.H[n].getWorldPosition(v2); raiz.worldToLocal(v2); if (!m || v2.z > m.z) m = v2.clone(); } return o.copy(m).add(v2.set(0, 0.04, 0.05)); };

  // ---------- La partida ----------
  async function abrir(id) {
    c.cortar(); soltarTodo(); if (!escenas[id]) { escenas[id] = HACER[id](); raiz.add(escenas[id]); } for (const n in escenas) escenas[n].visible = n === id; raiz.visible = true; camilla.visible = false;
    j = { id, n: 0, fallos: 0, pistas: 0, repaso: [], fin: false, pista: false, mira: null, celebra: 0, ronda: 0, total: id === 'parejas' ? PAREJAS.length : 8 }; const l = piezas[id]; l.forEach((p) => { p.puesta = false; p.g.visible = true; p.tiembla = 0; if (p.linea) p.linea.visible = false; });
    if (id === 'parejas') { j.orden = baraja(PAREJAS.map((_, i) => i)); repartir(); } else { baraja(l).forEach((p, i) => { p.puestoN = i; }); j.orden = baraja(l); casas(); l.forEach((p) => p.g.position.copy(p.casa)); l.forEach((p) => { c.traer(`${id}-${p.d.id}`); c.traer(`${id}-${p.d.id}-no`); }); }
    c.ocupado(false); if (id !== 'cuerpo') venir(); situar(); if (id === 'instrumental') GRACIAS.forEach((_, i) => c.traer('gracias' + i)); c.toque(); c.refrescar(); c.mirar(); if (id !== 'parejas') { await c.pausa(0.8); pedir(); }
  }
  function repartir() { // las cuatro parejas de esta ronda
    const l = piezas.parejas, q = j.orden.slice(j.ronda * 4, j.ronda * 4 + 4), s = baraja([0, 1, 2, 3, 4, 5, 6, 7]); l.forEach((p, i) => { const k = q[i >> 1], [art, de] = PAREJAS[k][i % 2]; p.par = k; p.d = { id: `pareja${k}${p.l}`, art, de, es: PAREJAS[k][2] }; p.puestoN = s[i]; p.puesta = false; p.g.visible = true; c.traer(p.d.id); }); j.pista = false; j.elegida = null; casas(); l.forEach((p) => p.g.position.copy(p.casa).add(v1.set(0, 0.3, 0)));
  }
  const pedida = () => (j && !j.fin && j.orden && j.id !== 'parejas' ? j.orden[j.n] : null), frase = () => { const p = pedida(); return p && FRASES[j.id].pide(p.d); };
  function pedir(lento = false) { const p = pedida(); if (!p) return; c.refrescar(); return c.hablar(`${j.id}-${p.d.id}`, ...frase(), lento); }
  const repetir = (lento) => { if (c.ocupado() || !pedida()) return; c.cortar(); pedir(lento); };
  const vuelve = (p) => { p.mano = null; p.puesta = false; p.meta.copy(p.casa); p.tam = p.escala; };
  const falla = (p, o) => { j.fallos++; const x = p.d.de; if (!j.repaso.includes(x)) j.repaso.push(x); p.tiembla = c.t() + 0.6; if (o) o.tiembla = p.tiembla; c.mal(); };

  async function ofrecer(p) { // la pieza p llega al cuerpo o a la mano del médico
    if (c.ocupado() || j.fin || p.puesta) { vuelve(p); return; } c.cortar(); c.ocupado(true); const k = c.turno(), { id } = j, bien = p === pedida(), sigue = () => k === c.turno(); p.mano = null;
    if (!bien) { falla(p); p.avisa = c.t() + 4; if (id === 'instrumental') { palma(p.meta); c.luego(0.7, () => vuelve(p)); } else vuelve(p); c.refrescar(); await c.hablar(`${id}-${p.d.id}-no`, ...FRASES[id].no(p.d)); if (!sigue()) return; await c.pausa(0.8); c.ocupado(false); c.calla(); c.refrescar(); return; }
    c.racha(); j.celebra = c.t() + 1.2; if (id === 'cuerpo') { p.puesta = true; p.meta.copy(p.sitio); p.tam = K; c.calla(); c.refrescar(); await c.pausa(1.3); } else { palma(p.meta); const i = j.n % 2; await c.hablar('gracias' + i, ...GRACIAS[i]); if (!sigue()) return; vuelve(p); await c.pausa(0.4); }
    j.n++; c.ocupado(false); if (j.n >= j.total) terminar(); else pedir();
  }
  async function juntar(p, o) { // dos bolas de Las parejas
    if (c.ocupado() || j.fin || p === o || p.puesta || o.puesta) { vuelve(p); return; } j.elegida = null; if (p.l === o.l) { vuelve(p); vuelve(o); c.toque(); j.aviso = 'Junta una naranja con una verde'; c.refrescar(); return; } j.aviso = ''; c.cortar(); c.ocupado(true); const k = c.turno(), sigue = () => k === c.turno(), a = p.l === 'a' ? p : o, b = a === p ? o : p;
    if (p.par !== o.par) { falla(p, o); vuelve(p); vuelve(o); c.refrescar(); await c.pausa(0.9); c.ocupado(false); c.refrescar(); return; }
    c.racha(); j.celebra = c.t() + 2.6; for (const [x, s] of [[a, -1], [b, 1]]) { x.mano = null; x.puesta = true; x.meta.set(s * 0.16, 1.36, -0.62); } j.junta = PAREJAS[a.par][2]; j.junto = [a.d, b.d]; c.refrescar(); await c.voz(a.d.id, `${a.d.art} ${a.d.de}`); if (!sigue()) return; await c.voz(b.d.id, `${b.d.art} ${b.d.de}`); if (!sigue()) return; await c.pausa(0.7); a.g.visible = b.g.visible = false; j.junta = null; j.n++; c.ocupado(false);
    if (j.n >= j.total) terminar(); else { if (j.n % 4 === 0) { j.ronda++; repartir(); } c.refrescar(); }
  }
  function terminar() { c.cortar(); c.ocupado(false); j.fin = true; const f = j.fallos + j.pistas; j.nota = f <= 1 ? 3 : f <= 4 ? 2 : 1; c.guardar(j.id, j.nota); j.celebra = c.t() + 4; c.gana(); c.calla(); c.refrescar(); }
  function pista() { if (j.pista || c.ocupado()) return; j.pista = true; j.pistas++; c.toque(); c.refrescar(); }
  function tocar(p) { // en pantalla: un toque la entrega; en Las parejas hacen falta dos
    if (!p || c.ocupado() || j.fin || p.puesta) return; if (j.id !== 'parejas') { ofrecer(p); return; } const e = j.elegida; if (e === p) { j.elegida = null; c.toque(); c.refrescar(); return; } if (e) { juntar(e, p); return; } j.elegida = p; j.aviso = ''; c.toque(); c.cortar(); c.voz(p.d.id, `${p.d.art} ${p.d.de}`); c.refrescar();
  }

  // ---------- Coger y soltar ---------- m es la mano: { punta, rayo (origen y dirección en la mesa) o null }
  function cerca(m) { if (!j || j.fin) return null; let mejor = null, d = Infinity; for (const p of piezas[j.id]) { if (p.puesta || p.mano || !p.g.visible) continue; const x = p.g.position.distanceTo(m.punta); if (x < p.radio + 0.035 && x < d) { d = x; mejor = p; } } return mejor; }
  function apunta(ray) { if (!j || j.fin) return null; let mejor = null, d = Infinity; for (const p of piezas[j.id]) { if (p.puesta || p.mano || !p.g.visible) continue; const x = ray.distanceSqToPoint(p.g.position); if (x > p.radio ** 2) continue; const q = p.g.position.distanceTo(ray.origin); if (q < d) { d = q; mejor = p; } } return mejor && { pieza: mejor, d: d - mejor.radio * 0.6 }; }
  function coger(p, m) { if (c.ocupado() || j.fin) return false; p.mano = m; p.tiembla = 0; if (j.id === 'parejas') { j.aviso = ''; c.cortar(); c.voz(p.d.id, `${p.d.art} ${p.d.de}`); } c.toque(); c.refrescar(); return true; }
  const dista = (s, p, m) => Math.min(p.g.position.distanceTo(s), m.punta.distanceTo(s), m.rayo && m.rayo.direction.dot(v1.copy(s).sub(m.rayo.origin)) > 0 ? m.rayo.distanceToPoint(s) * 1.6 : 9);
  function soltar(p, m) {
    p.mano = null; if (j.fin || c.ocupado()) { vuelve(p); return; }
    if (j.id === 'cuerpo') { if (dista(p.sitio, p, m) < 0.17) ofrecer(p); else vuelve(p); } else if (j.id === 'instrumental') { if (dista(palma(mundo), p, m) < 0.26) ofrecer(p); else vuelve(p); }
    else { let o = null, d = 0.15; for (const x of piezas.parejas) { if (x === p || x.puesta) continue; const q = dista(x.g.position, p, m); if (q < d) { d = q; o = x; } } if (o) juntar(p, o); else vuelve(p); } c.refrescar();
  }
  function soltarTodo() { if (j) for (const p of piezas[j.id]) p.mano = null; }
  function cerrar() { if (!j) return; soltarTodo(); j = null; raiz.visible = false; camilla.visible = true; situar(); }

  // ---------- Cada fotograma ----------
  function mover(dt) {
    if (!j) return; const t = c.t(), k = 1 - Math.exp(-dt * 9), cab = c.cabeza(v2).clone(), e = escenas[j.id]; let enMano = null;
    for (const p of piezas[j.id]) {
      if (p.mano) { enMano = p; p.meta.copy(p.mano.punta).add(v1.set(0, 0.012, -p.radio * 0.45)); p.tam = p.escala; } const flota = j.id === 'cuerpo' && !p.puesta && !p.mano ? 0.008 * Math.sin(t * 1.6 + p.puestoN) : 0;
      p.g.position.lerp(v1.copy(p.meta).setY(p.meta.y + flota + (j.elegida === p ? 0.06 : 0)), p.mano ? 1 - Math.exp(-dt * 22) : k); if (t < p.tiembla) p.g.position.x += Math.sin(t * 55) * 0.004;
      p.g.scale.setScalar(p.g.scale.x + (p.tam * (p === j.mira || j.elegida === p ? 1.12 : 1) - p.g.scale.x) * k); const G = p.puesta && j.id === 'cuerpo' ? [0, 0, 0] : p.mano && j.id === 'instrumental' ? [1, 0.12, 0] : [p.giro.x, p.giro.y, 0]; p.g.quaternion.slerp(q0.setFromEuler(new THREE.Euler(...G)), k);
      const r = p.etiqueta.malla, parejas = j.id === 'parejas', ver = p.g.visible && (parejas ? c.conPalabras() : p.puesta || t < p.avisa || c.nombres() && !j.fin && !(j.id === 'cuerpo' && p.mano)); r.visible = ver; if (!ver) { if (p.linea) p.linea.visible = false; continue; }
      escribir(p.etiqueta, p.d.art, p.d.de, parejas ? (j.pista || p.puesta ? p.d.es : '') : c.espanol() ? p.d.es : '', j.elegida === p ? '#ffe08a' : null); const { x, y, z } = p.g.position;
      if (j.id === 'cuerpo' && p.puesta) { const [s, h] = LADO[p.d.id]; r.position.set(s * 0.33, h, CENTRO.z + 0.06); const a = v1.set(s * 0.24, h, CENTRO.z + 0.05), b = p.g.position.clone().add(V(p.d.id === 'nieren' ? 0.09 : 0, 0, 0.05)), d = b.clone().sub(a); p.linea.visible = true; p.linea.position.copy(a).addScaledVector(d, 0.5); p.linea.scale.y = d.length(); p.linea.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }
      else if (j.id === 'cuerpo') r.position.set(x, y - 0.088, z + 0.05); else if (j.id === 'instrumental') r.position.set(x, y + (p.mano ? 0.1 : -0.012), z + (p.mano ? 0 : 0.105)); else r.position.set(x, y + 0.095, z);
      if (c.enPantalla()) r.quaternion.copy(c.camara.quaternion); else r.lookAt(raiz.localToWorld(v1.copy(cab))); r.scale.setScalar(c.vertical() ? (j.id === 'cuerpo' ? (p.puesta ? 1.25 : 1.5) : 1.2) : 1);
    }
    if (j.id === 'cuerpo') { const p = enMano, h = e.hueco; h.visible = e.anillo.visible = !!p; if (p) { h.geometry = p.geo; h.position.copy(CENTRO); h.scale.setScalar(K); BRILLO.opacity = 0.42 + 0.18 * Math.sin(t * 5); e.anillo.position.copy(p.sitio); e.anillo.scale.setScalar(0.1 + 0.008 * Math.sin(t * 5)); e.anillo.lookAt(raiz.localToWorld(v1.copy(cab))); } }
    if (j.id === 'parejas') { const l = piezas.parejas.filter((p) => p.mano); if (l.length === 2 && l[0].g.position.distanceTo(l[1].g.position) < 0.15) { const [p, o] = l; juntar(p, o); if (!p.puesta) { p.mano = o.mano = null; } } }
    const mira = raiz.localToWorld(cab.clone()), fiesta = t < j.celebra; if (medico?.raiz.visible) Per.mover(medico, t, dt, { postura: fiesta && j.id === 'parejas' || j.fin ? 'aplaude' : j.id === 'instrumental' ? 'pide' : 'quieto', desde: 0, mira, habla: c.habla(), asiento: 0 }); if (compa?.raiz.visible) Per.mover(compa, t, dt, { postura: fiesta || j.fin ? 'saluda' : 'quieto', desde: 0, mira, asiento: 0 });
  }
  // Encima de quién sale el bocadillo, en «todo»
  const boca = (o) => { if (j.id === 'instrumental' && medico?.raiz.visible) { medico.H.cabeza.getWorldPosition(o); todo.worldToLocal(o); return o.set(o.x, o.y + 0.72, o.z + 0.12); } return o.set(0, 2.02 + raiz.position.y, -1.0); };
  // Lo que tiene que verse en pantalla: centro, ancho y alto, en metros
  const vista = () => { const alta = c.vertical(); return j.id === 'cuerpo' ? (alta ? { y: 0.97, z: -0.62, w: 0.98, h: 1.46 } : { y: 1.21, z: -0.68, w: 1.36, h: 1.04 }) : j.id === 'instrumental' ? { y: 1.36, z: -0.68, w: 1.42, h: 1.02, ojo: 2.1 } : { y: 1.36, z: -0.75, w: 1.5, h: 1.05, ojo: 1.9 }; };
  return { raiz, abrir, cerrar, mover, cerca, apunta, coger, soltar, tocar, repetir, pista, casas, vista, boca, frase, piezas, palma, pedida, get j() { return j; } };
}
