// Las reglas de los cuatro juegos: La casa, El café, La gata y Las bolas. «c» trae de main.js el hilo (voces, turnos, sonidos) y lo que se guarda.
// Cada juego tiene piezas (se cogen con la mano o con el rayo; en pantalla, se tocan) y dianas (se señalan). Todo está en «todo», en metros.
import { THREE, V, PI, LETRA, TINTA, ART, ir, pon, brilla, mate, E, F, objeto, sombra, COMIDA, BARRA, HUECOS, hacerGata } from './sitios.js';
import { CASA, COSAS, DICE, HECHAS, SITIOS, FRASES, ponla, esta, pedida } from './palabras.js';
import { Bloque, rotulo } from '../persecucion/piezas.js';
import * as Per from '../taller/persona.js';
const v1 = V(), v2 = V(), corta = THREE.MathUtils.clamp, NEGRO = '#17202b';
export const baraja = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };
export const JUEGOS = [{ id: 'casa', nombre: 'La casa', pie: '¿der, die o das?', partes: CASA }, { id: 'cafe', nombre: 'El café', pie: 'Pide y paga en alemán' }, { id: 'gata', nombre: 'La gata', pie: 'Preposiciones: ¿den o dem?' }, { id: 'frases', nombre: 'Las bolas', pie: 'Forma frases', partes: FRASES }];
Per.POSTURAS.atiende = (s) => ({ brazos: [null, { p: V(15, -25, 22), dedos: V(-0.1, 0.1, 1), palma: V(0, 1, 0.1), cierra: 0.1, fuera: 0.8 }], pecho: V(0.06, 0, 0.02 * Math.sin(s)), animo: 0.7 });
Per.POSTURAS.nolopilla = () => ({ brazos: [null, { p: V(17, -20, 14), dedos: V(0.7, 0.5, 0.5), palma: V(0, 1, 0.3), cierra: 0.1, fuera: 0.8 }], cabeza: V(0, 0, -0.24), animo: -0.15 });

// ---------- Etiquetas ---------- artículo en su color (si lo hay), palabra y, debajo, el español
function etiqueta(padre, metros) { const r = rotulo(680, 200, metros); r.malla.visible = false; padre.add(r.malla); return r; }
function escribir(r, art, de, es, fondo = '#fff') {
  r.escribir([art, de, es, fondo].join(), (g, W, H) => {
    const alto = es ? 188 : 124, y0 = (H - alto) / 2; let t = 78, a = 0, b = 0; const mide = () => { g.font = `800 ${t}px ${LETRA}`; a = art ? g.measureText(art).width + 54 : 0; b = g.measureText(de).width; }; mide(); if (a + b + 60 > W) { t = Math.floor(t * (W - 60) / (a + b)); mide(); }
    let te = 50; g.font = `700 ${te}px ${LETRA}`; const w = es ? g.measureText(es).width : 0; if (w > W - 50) te = Math.floor(te * (W - 50) / w); const an = Math.min(W, Math.max(a + b + 56, Math.min(w, W - 50) + 50)), x = (W - a - b) / 2, y = y0 + 62; g.fillStyle = fondo; g.beginPath(); g.roundRect((W - an) / 2, y0, an, alto, 40); g.fill(); g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `800 ${t}px ${LETRA}`;
    if (art) { g.fillStyle = ART[art] || '#6a50cc'; g.beginPath(); g.roundRect(x, y - 46, a - 14, 92, 26); g.fill(); g.fillStyle = '#fff'; g.fillText(art, x + 20, y + 3); } g.fillStyle = NEGRO; g.fillText(de, x + a, y + 3); if (es) { g.font = `700 ${te}px ${LETRA}`; g.fillStyle = '#5b6675'; g.textAlign = 'center'; g.fillText(es, W / 2, y0 + 150); }
  });
}
// Texto directamente sobre una bola, con borde para que se lea
function sobreBola(r, texto, tinta, borde, tam) { r.escribir(texto + tinta, (g, W, H) => { g.textAlign = 'center'; g.textBaseline = 'middle'; let t = tam; g.font = `800 ${t}px ${LETRA}`; const w = g.measureText(texto).width; if (w > W - 40) { t = Math.floor(t * (W - 40) / w); g.font = `800 ${t}px ${LETRA}`; } g.lineJoin = 'round'; if (borde) { g.strokeStyle = borde; g.lineWidth = t * 0.22; g.strokeText(texto, W / 2, H / 2); } g.fillStyle = tinta; g.fillText(texto, W / 2, H / 2 + 2); }); }

export function crearJuegos(c) {
  let q = null; const t = () => c.t(), grupo = new THREE.Group(); c.todo.add(grupo); // grupo: las piezas
  const pieza = (g, o) => { grupo.add(g); g.visible = false; return { g, casa: V(), meta: V(), giro: V(), radio: 0.09, tam: 1, mano: null, puesta: false, tiembla: 0, vuelo: null, ...o }; };
  const mirarA = (o) => { if (c.enPantalla()) o.quaternion.copy(c.camara.quaternion); else o.lookAt(c.todo.localToWorld(v2.copy(c.cabeza))); };
  const volar = (p, a, dur, alto, llega) => { p.vuelo = { de: p.g.position.clone(), a: a.clone(), t0: t(), dur, alto, llega }; p.mano = null; }, aCasa = (p) => { p.mano = null; p.puesta = false; p.meta.copy(p.casa); };
  // Chispas de colores al acertar
  const N = 26, chispas = new THREE.InstancedMesh(F, new THREE.MeshBasicMaterial(), N), vel = Array.from({ length: N }, () => V()), pos = Array.from({ length: N }, () => V()), m4 = new THREE.Matrix4(); let chispa0 = -9; chispas.frustumCulled = false; chispas.visible = false; for (let i = 0; i < N; i++) chispas.setColorAt(i, new THREE.Color([0xffd93d, 0x5b9bff, 0xff6f8f, 0x5ee08a, 0xffffff][i % 5])); c.todo.add(chispas);
  const fiesta = (p, f = 1) => { chispa0 = t(); for (let i = 0; i < N; i++) { pos[i].copy(p); vel[i].set(Math.random() - 0.5, Math.random() * 0.9, Math.random() - 0.5).normalize().multiplyScalar((0.5 + Math.random() * 0.8) * f); } };
  const aro = pon(new THREE.TorusGeometry(1, 0.03, 6, 56), new THREE.MeshBasicMaterial({ color: 0xffd93d, transparent: true, depthTest: false }), [0, 0, 0]); aro.renderOrder = 8; aro.visible = false;

  // ---------- Gente ---------- una por sitio; se crean la primera vez
  const gente = {}, QUIEN = {
    plaza: { alto: 1.5, pelo: 'trenzas', ropa: 'peto', pest: true, p: [0.05, -2.5, 0], col: { piel: 0xf3c9a8, pelo: 0xd9a04a, tela: 0xffd93d, tela2: 0x4a5fd0, pantalon: 0x4a5fd0, zapato: 0xffffff, iris: 0x3a7ac0 } },
    cafe: { alto: 1.74, pelo: 'revuelto', ropa: 'camisa', p: [0, -1.42, 0], col: { piel: 0xe0a47a, pelo: 0x4a2a1c, tela: 0xffffff, tela2: 0x2f8f86, pantalon: 0x2b2440, zapato: 0x2b2440, iris: 0x4a7a4a } },
    frases: { alto: 1.62, pelo: 'rizos', ropa: 'sudadera', p: [-0.55, -1.7, 0.25], col: { piel: 0xb87a50, pelo: 0x2a1a18, tela: 0xff7a5c, tela2: 0xffffff, pantalon: 0x3f5f9a, zapato: 0xffffff, iris: 0x5a3820 } }
  };
  let sitio = null, humor = null, humorHasta = 0; const animar = (n, s) => { humor = n; humorHasta = t() + s; };
  function persona(n) { const o = QUIEN[n]; return o && (gente[n] ||= Per.crear().then(async (p) => { for (const z in o.col) Per.tenir(p, z, o.col[z], true); await Promise.all([Per.vestir(p, 'pelo', 'pelo-' + o.pelo), Per.vestir(p, 'ropa', 'ropa-' + o.ropa), Per.vestir(p, 'pestanas', o.pest ? 'pestanas' : null)]); const k = o.alto / Per.ALTO; p.raiz.scale.setScalar(k); p.raiz.position.set(o.p[0], Per.SUELO * k, o.p[1]); p.raiz.rotation.y = o.p[2]; p.sombra = sombra(o.p[0], o.p[1], 0.8, 0.6); c.todo.add(p.raiz); p.raiz.visible = p.sombra.visible = sitio === n; gente[n].p = p; }).catch((e) => { delete gente[n]; console.warn(e); })); }
  function llegar(n, s = n) { const g = ir(s); sitio = n; persona(n); for (const k in gente) { const p = gente[k].p; if (p) p.raiz.visible = p.sombra.visible = k === n; } humor = null; return g; }

  // ---------- Lo común ----------
  const base = (id, total, o) => ({ id, n: 0, total, fallos: 0, pistas: 0, repaso: [], fin: false, pista: false, piezas: [], dianas: [], mira: null, mal: 0, ...o });
  const falla = (clave, texto) => { q.fallos++; q.mal++; c.fallo(clave); if (!q.repaso.includes(texto)) q.repaso.push(texto); c.mal(); };
  const acierta = (clave) => { if (!q.mal && !q.pista) c.bien(clave); c.racha(); };
  function sigue() { q.n++; q.pista = false; q.mal = 0; if (q.n >= q.total) { acabar(); return false; } return true; }
  function acabar() { c.cortar(); c.ocupado(false); q.fin = true; q.dianas = []; aro.visible = false; const f = q.fallos + q.pistas; q.nota = f <= 1 ? 3 : f <= 4 ? 2 : 1; c.guardar(q.clave, q.nota); c.gana(); fiesta(v1.set(0, 1.6 + c.baja(), -1.1), 1.4); animar('contento', 5); c.refrescar(); }
  const limpiar = () => { for (const p of Object.values(piezas).flat()) { p.g.visible = false; p.mano = p.vuelo = null; if (p.nombre) p.nombre.malla.visible = false; } aro.visible = false; chispas.visible = false; for (const k in nombres) nombres[k].malla.visible = false; if (fantasma) fantasma.visible = false; huecos.forEach((h) => { h.visible = false; }); };
  const piezas = {}, nombres = {}, huecos = []; let fantasma = null;
  // Coloca las piezas en su casa, que sube o baja contigo
  const situar = () => { if (!q) return; q.casas?.(); for (const p of q.piezas) if (!p.mano && !p.vuelo && !p.puesta) p.meta.copy(p.casa); if (q.sitio?.barra) q.sitio.barra.position.y = c.baja(); if (q.sitio?.mesa) q.sitio.mesa.position.y = c.baja(); if (q.sitio?.peana) q.sitio.peana.position.y = 0.78 + c.baja(); };
  const estrena = (k, partes) => { limpiar(); q = partes; q.clave = k; for (const p of q.piezas) { p.g.visible = true; p.puesta = false; p.tiembla = 0; p.vuelo = null; } situar(); for (const p of q.piezas) p.g.position.copy(p.casa); c.ocupado(false); };

  // ========== La casa ==========
  function bolasArt() { return (piezas.casa ||= ['der', 'die', 'das'].map((a) => { const g = new THREE.Group(); pon(E, new THREE.MeshStandardMaterial({ color: ART[a], roughness: 0.2 }), [0, 0, 0], g).scale.setScalar(0.075); const p = pieza(g, { art: a, radio: 0.085 }); p.letra = rotulo(320, 200, 0.16); sobreBola(p.letra, a, '#fff', null, 150); g.add(p.letra.malla); return p; })); }
  async function casa(k) {
    const h = CASA.find((x) => x.id === k), g = llegar('casa', 'casa-' + k), cosas = c.orden(h.cosas.map(([id, art, de, es]) => ({ id, art, de, es, clave: 'casa-' + id }))), blanco = new THREE.Color(0xffffff);
    for (const x of cosas) { Object.assign(x, g.cosas[x.id]); x.hecha = false; x.meta = blanco; x.m.material.color.copy(blanco); nombres[x.id] ||= etiqueta(c.todo, 0.52); c.traer(x.clave); }
    const lado = () => corta(q.cosas[Math.min(q.n, 7)].centro.x, -1.6, 1.6); // en el móvil la vista se mueve hasta lo que toca
    estrena('casa-' + k, base('casa', 8, { sitio: g, cosas, piezas: bolasArt(), h, casas() { q.piezas.forEach((p, i) => p.casa.set((i - 1) * (c.vertical() ? 0.2 : 0.27) + (c.vertical() ? lado() : 0), (c.vertical() ? 0.88 : 1.06) + c.baja(), -0.52)); } }));
    Object.assign(q, {
      cartel: () => { const x = q.cosas[Math.min(q.n, 7)]; return q.fin ? null : { arriba: q.dicho && !q.vale ? 'No, prueba otra' : 'Lanza la bola: ¿der, die o das?', trozos: [q.vale ? { t: x.art, c: ART[x.art] } : { t: '?', c: '#8a84b8' }, { t: x.de }], sub: x.es }; },
      opciones: () => q.piezas.filter((p) => !p.fuera).map((p) => ({ id: p.art, t: p.art, color: ART[p.art], soloPantalla: true, f: () => q.tocar(p) })),
      objetivo: () => (q.fin ? null : q.cosas[q.n]), repite: () => q.antes && [q.antes.clave, `${q.antes.art} ${q.antes.de}`],
      tocar(p) { if (c.ocupado() || q.fin || p.fuera) return; lanzar(p, 0.55, 0.45); },
      soltar(p, m) { // vale lanzarla hacia el objeto, soltarla señalándolo o llevarla hasta él
        const x = q.objetivo(); if (!x || c.ocupado()) { aCasa(p); return; } const va = v1.copy(x.centro).sub(p.g.position), lejos = va.length(); va.normalize(); const rapido = m.vel.length(), tira = rapido > 0.9 && v2.copy(m.vel).normalize().dot(va) > 0.72, senala = m.rayo && m.rayo.direction.dot(v2.copy(x.centro).sub(m.rayo.origin).normalize()) > 0.95; if (tira || senala || lejos < x.radio + 0.2) { lanzar(p, corta(lejos / Math.max(3.5, rapido * 1.6), 0.25, 0.8), 0.2 + lejos * 0.08); return; }
        if (rapido > 0.9) { c.toque(); volar(p, v2.copy(m.vel).normalize().multiplyScalar(1.3).add(p.g.position).clone(), 0.4, 0.15, () => aCasa(p)); } else aCasa(p);
      },
      mover(dt) { for (const x of q.cosas) { x.m.material.color.lerp(x.meta, 1 - Math.exp(-dt * 6)); const r = nombres[x.id].malla, ver = x.hecha || x === q.objetivo(); r.visible = ver; if (ver) { escribir(nombres[x.id], x.hecha ? x.art : '?', x.de, c.espanol() ? x.es : '', x.hecha ? '#fff' : '#ffe48a'); r.position.copy(x.nombre); mirarA(r); const e = c.enPantalla() ? (c.vertical() ? 1.55 : 1.9) : 1; r.scale.setScalar(e * (x.hecha ? 0.86 : 1)); } } const x = q.objetivo(); aro.visible = !!x && !x.hecha; if (x) { aro.position.copy(x.centro); aro.scale.setScalar(x.radio * (1 + 0.06 * Math.sin(t() * 5))); mirarA(aro); } for (const p of q.piezas) { p.tam = p.fuera ? 0.4 : 1; p.letra.malla.position.set(0, 0, 0); v1.copy(c.enPantalla() ? c.camara.position : c.cabeza).sub(p.g.position).normalize().multiplyScalar(0.078); p.g.quaternion.identity(); p.letra.malla.position.copy(v1); mirarA(p.letra.malla); } },
      pedirPista() { const x = q.objetivo(), p = baraja(q.piezas.filter((y) => y.art !== x.art && !y.fuera))[0]; if (p) p.fuera = true; },
      vista: () => (c.vertical() ? { x: lado(), y: 1.12, z: -2.2, w: 2.55, h: 2.75 } : { y: 1.2, z: -2.2, w: 5.7, h: 2.7 })
    }); q.piezas.forEach((p) => { p.fuera = false; }); c.refrescar();
  }
  function lanzar(p, dur, alto) {
    const x = q.objetivo(), k = (c.cortar(), c.ocupado(true), c.turno()); c.toque(); c.refrescar(); volar(p, x.centro, dur, alto, async () => {
      if (k !== c.turno()) return; const bien = p.art === x.art; q.dicho = p.art;
      if (!bien) { falla(x.clave, `${x.art} ${x.de}`); p.fuera = true; volar(p, p.casa, 0.55, 0.5, () => aCasa(p)); c.refrescar(); await c.pausa(0.9); c.ocupado(false); c.refrescar(); return; }
      acierta(x.clave); q.vale = true; x.hecha = true; x.meta = new THREE.Color(ART[x.art]).lerp(new THREE.Color(0xffffff), 0.18); fiesta(x.centro); p.g.position.copy(p.casa); p.g.scale.setScalar(0.01); aCasa(p); q.antes = x; c.refrescar(); await c.voz(x.clave, `${x.art} ${x.de}`); if (k !== c.turno()) return; await c.pausa(0.7); q.vale = false; q.dicho = null; q.piezas.forEach((y) => { y.fuera = false; }); c.ocupado(false); if (sigue()) c.refrescar();
    });
  }

  // ========== El café ==========
  function comida() { return (piezas.cafe ||= COSAS.map((d) => { const b = new Bloque(), g = new THREE.Group(); COMIDA[d.id](b); const m = pon(b.geo(), mate, [0, -0.09, 0], g); m.scale.setScalar(1.25); return pieza(g, { d, radio: 0.11, nombre: etiqueta(c.todo, 0.25) }); })); }
  async function cafe() {
    const g = llegar('cafe'), l = c.orden(COSAS.map((d) => ({ d, clave: 'cafe-' + d.id }))).slice(0, 4), al = baraja(HECHAS.filter((h) => h.al))[0], pasos = [{ h: al }, ...baraja(l).map((x) => ({ x: x.d })), ...HECHAS.filter((h) => !h.al).map((h) => ({ h }))], orden = baraja([0, 1, 2, 3, 4, 5, 6, 7]);
    const sale = pasos.flatMap((p) => (p.h ? ['cafe-' + p.h.id, `cafe-${p.h.id}-r`] : ['cafe-' + p.x.id])); [...sale, 'cafe-hola', 'cafe-como', 'cafe-milch', 'cafe-noch'].forEach(c.traer);
    estrena('cafe', base('cafe', 8, { sitio: g, piezas: comida(), pasos, casas() { q.piezas.forEach((p, i) => { const k = orden[i], at = k < 4; p.casa.set(((k % 4) - 1.5) * (c.vertical() ? 0.2 : at ? 0.29 : 0.32), BARRA.alto + 0.092 + c.baja() + (c.vertical() && at ? 0.02 : 0), at ? -0.92 : -0.56); }); } }));
    const paso = () => q.pasos[Math.min(q.n, 7)], responde = async (id, de, es) => { q.habla = [de, es]; c.refrescar(); await c.voz(id, de, false, true); };
    Object.assign(q, {
      cartel: () => { if (q.fin) return null; const p = paso(); if (p.h) return { arriba: 'Dilo en alemán', trozos: q.vale ? [{ t: p.h.de }] : [{ t: p.h.es }], sub: q.vale ? p.h.es : '' }; const x = q.cogida || p.x, si = q.vale || q.enseña; return { arriba: `Pide ${p.x.es}`, trozos: [{ t: 'Ich hätte gern' }, ...(q.cogida ? [{ t: si ? x.art : '…', c: '#e8792a' }, { t: x.de }] : [{ t: '…', c: '#e8792a' }])], ...(q.cogida ? { sub: `Me gustaría ${x.es}.` } : { nota: 'Coge lo que quieres pedir' }) }; },
      opciones: () => { const p = paso(); if (q.fin || q.vale) return []; if (p.h) return q.op.map((h) => ({ id: h.id, t: h.de, sub: h.mal || q.pista ? h.es : '', mal: h.mal, f: () => decir(h) })); if (q.cogida !== p.x || q.enseña) return []; return ['ein', 'eine', 'einen'].map((a) => ({ id: a, t: `${a} ${p.x.de}`, mal: q.malas?.includes(a), f: () => articulo(a) })); },
      globo: () => q.habla, repite: () => q.antes, objetivo: () => null,
      tocar(p) { if (!c.ocupado() && !paso().h && !q.fin) coge(p); }, alCoger(p) { if (!paso().h && !q.fin) coge(p); }, soltar: aCasa,
      mover() { const p = paso(), sirve = !p.h && !q.fin; for (const y of q.piezas) { const r = y.nombre.malla; r.visible = sirve; y.arriba = q.cogida === y.d && !y.mano; if (sirve) { escribir(y.nombre, '', y.d.de, c.espanol() ? y.d.es : '', q.pista && y.d === p.x ? '#ffe48a' : '#fff'); r.position.copy(y.g.position); r.position.y += y.casa.z < -0.7 ? 0.17 : -0.115; r.position.z += y.casa.z < -0.7 ? -0.02 : 0.1; mirarA(r); r.scale.setScalar(c.vertical() ? 0.78 : 1); } y.giro.set(0, 0.2 * Math.sin(t() * 0.5 + y.casa.x * 9), 0); } },
      pedirPista() { if (!paso().h && q.cogida === paso().x) { q.malas = [...(q.malas || []), baraja(['ein', 'eine', 'einen'].filter((a) => a !== paso().x.art && !q.malas?.includes(a)))[0]]; } },
      vista: () => (c.vertical() ? { y: 1.34, z: -0.9, w: 0.95, h: 1.05, ojo: 1.85 } : { y: 1.36, z: -0.9, w: 1.6, h: 1.05, ojo: 1.85 })
    });
    const prepara = () => { q.vale = q.enseña = false; q.cogida = null; q.malas = []; const p = paso(); if (p.h) q.op = baraja([p.h, ...baraja(HECHAS.filter((h) => h !== p.h)).slice(0, 2)]).map((h) => ({ ...h, mal: false })); c.refrescar(); c.mirar(); }; q.prepara = prepara; prepara();
    const k = c.turno(); await persona('cafe'); await c.pausa(0.5); if (k === c.turno() && q?.id === 'cafe' && !q.n) { animar('saluda', 2); }
  }
  const quien = () => q.pasos[q.n];
  async function trasPedir(id, de, es) { q.habla = [de, es]; c.refrescar(); animar('atiende', 3); await c.voz(id, de, false, true); }
  async function decir(h) {
    if (c.ocupado() || q.fin) return; const p = quien(), k = (c.cortar(), c.ocupado(true), c.turno()), bien = h.id === p.h.id; q.habla = null; q.antes = ['cafe-' + h.id, h.de];
    if (!bien) { falla('cafe-' + p.h.id, p.h.de); q.op.find((x) => x.id === h.id).mal = true; c.refrescar(); await c.voz('cafe-' + h.id, h.de); if (k !== c.turno()) return; animar('nolopilla', 2); q.habla = DICE.como; c.refrescar(); await c.voz('cafe-como', DICE.como[0], false, true); if (k !== c.turno()) return; c.ocupado(false); c.refrescar(); return; }
    acierta('cafe-' + p.h.id); q.vale = true; c.refrescar(); await c.voz('cafe-' + h.id, h.de); if (k !== c.turno()) return; await c.pausa(0.3); await trasPedir(`cafe-${h.id}-r`, ...p.h.r); if (k !== c.turno()) return; await c.pausa(1.1); q.habla = null; c.ocupado(false); if (!sigue()) return; q.prepara(); if (q.n === 1) { q.habla = DICE.hola; c.refrescar(); c.voz('cafe-hola', DICE.hola[0], false, true); }
  }
  async function coge(p) { // coger algo cambia la frase; si no es lo que toca, la oyes y sigues
    const x = quien().x; if (q.cogida === p.d && !q.enseña) return; const k = (c.cortar(), c.turno()); q.cogida = p.d; q.habla = null; q.enseña = p.d !== x; c.toque(); if (!q.enseña) { q.malas ||= []; c.refrescar(); return; } q.antes = ['cafe-' + p.d.id, pedida(p.d)]; c.refrescar(); await c.voz('cafe-' + p.d.id, pedida(p.d)); if (k !== c.turno()) return; await c.pausa(0.8); q.cogida = null; q.enseña = false; c.refrescar();
  }
  async function articulo(a) {
    const x = quien().x; if (c.ocupado() || q.malas.includes(a)) return; const k = (c.cortar(), c.ocupado(true), c.turno()); if (a !== x.art) { q.malas.push(a); falla('cafe-' + x.id, `${x.art} ${x.de}`); animar('nolopilla', 2); q.habla = DICE.como; c.refrescar(); await c.voz('cafe-como', DICE.como[0], false, true); if (k !== c.turno()) return; c.ocupado(false); c.refrescar(); return; }
    acierta('cafe-' + x.id); q.vale = true; q.antes = ['cafe-' + x.id, pedida(x)]; const p = q.piezas.find((y) => y.d === x); fiesta(p.g.position, 0.5); c.refrescar(); await c.voz('cafe-' + x.id, pedida(x)); if (k !== c.turno()) return; await c.pausa(0.3); await trasPedir('cafe-' + x.r, ...DICE[x.r]); if (k !== c.turno()) return; await c.pausa(0.8); q.habla = null; c.ocupado(false); if (sigue()) q.prepara();
  }

  // ========== La gata ==========
  const GATA = 0.36, COLOR = { Tisch: ART.der, Stuhl: ART.der, Sofa: ART.das, Lampe: ART.die }; function laGata() { return (piezas.gata ||= (() => { const g = new THREE.Group(), geo = hacerGata(); const m = pon(geo, mate, [0, 0, 0], g); m.scale.setScalar(GATA); fantasma = pon(geo, new THREE.MeshBasicMaterial({ color: 0xffd93d, transparent: true, opacity: 0.45, depthWrite: false }), [0, 0, 0]); fantasma.scale.setScalar(GATA); fantasma.visible = false; SITIOS.forEach((s) => { const h = pon(new THREE.TorusGeometry(0.14, 0.014, 6, 36).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false }), HUECOS[s.id]); h.position.y += 0.015; h.renderOrder = 7; h.visible = false; huecos.push(h); }); return [pieza(g, { radio: 0.2, sube: 0.2, agarre: 0.3 })]; })()); }
  async function gata() {
    laGata(); const g = llegar('gata'), l = c.orden(SITIOS.map((s) => ({ s, clave: 'gata-' + s.id }))).map((x) => x.s); l.forEach((s) => { c.traer('gata-' + s.id); c.traer(`gata-${s.id}-ya`); });
    estrena('gata', base('gata', 8, { sitio: g, piezas: laGata(), l, casas() { q.piezas[0].casa.set(-0.45, 0.78 + c.baja(), -0.66); } })); const p = q.piezas[0], s = () => q.l[Math.min(q.n, 7)];
    Object.assign(q, {
      cartel: () => { if (q.fin) return null; const x = s(); if (q.paso === 2) return { arriba: 'Wo? · Está quieta', trozos: [{ t: `Die Katze sitzt ${x.p}` }, { t: q.vale ? x.da : '…', c: COLOR[x.de] }, { t: x.de + '.' }], sub: esta(x)[1] }; return { arriba: q.aviso || 'Wohin? · Se mueve', trozos: [{ t: `Setz die Katze ${x.p}` }, { t: x.ac, c: COLOR[x.de] }, { t: x.de + '!' }], sub: ponla(x)[1] }; },
      dianas: SITIOS.map((x, i) => ({ s: x, p: huecos[i].position, radio: c.vertical() ? 0.27 : 0.2, f: () => { if (q.piezas[0].g.position.distanceTo(q.piezas[0].casa) < 0.15) poner(x); } })), objetivo: () => null,
      opciones: () => (q.paso === 2 && !q.vale ? q.casos.map((a) => ({ id: a, t: `${s().p} ${a} ${s().de}`, mal: q.malas.includes(a), f: () => caso(a) })) : []), repite: () => q.antes,
      cerca: (m) => { let mejor = null, d = Infinity; SITIOS.forEach((x, i) => { const h = v2.copy(huecos[i].position).add(v1.set(0, 0.15, 0)), a = Math.min(m.punta.distanceTo(h) * 0.6, m.rayo && m.rayo.direction.dot(v1.copy(h).sub(m.rayo.origin)) > 0 ? m.rayo.distanceToPoint(h) : 9); if (a < d) { d = a; mejor = x; } }); return d < 0.3 ? mejor : null; },
      tocar() { c.toque(); }, soltar(y, m) { const x = q.paso === 1 && !c.ocupado() ? q.cerca(m) : null; if (x) poner(x); else aCasa(y); },
      mover() { const x = p.mano ? q.cerca(p.mano) : q.mira?.s, ver = q.paso === 1 && !q.fin; fantasma.visible = ver && !!x; if (x) { fantasma.position.fromArray(HUECOS[x.id]); fantasma.rotation.y = -fantasma.position.x * 0.25; } SITIOS.forEach((y, i) => { const h = huecos[i], si = y === x, guia = q.pista && y === s(); h.visible = ver; h.material.color.set(si || guia ? 0xffd93d : 0xffffff); h.material.opacity = si || guia ? 1 : 0.75; h.scale.setScalar((si ? 1.2 : 1) * (guia ? 1.15 + 0.12 * Math.sin(t() * 6) : 1)); }); p.giro.y = p.puesta ? -p.g.position.x * 0.25 : 0.25; }, pedirPista() { if (q.paso === 2) q.malas.push(baraja(q.casos.filter((a) => a !== s().da && !q.malas.includes(a)))[0]); },
      vista: () => (c.vertical() ? { y: 0.75, z: -1.9, w: 5.2, h: 2.3, ojo: 2.5 } : { y: 1.05, z: -2, w: 5.3, h: 2.3 })
    }); q.pide = async () => { q.paso = 1; q.vale = false; aCasa(p); q.antes = ['gata-' + s().id, ponla(s())[0]]; c.refrescar(); c.mirar(); await c.pausa(0.5); await c.voz(...q.antes); }; q.pide();
  }
  async function poner(x) {
    if (c.ocupado() || q.paso !== 1 || q.fin) return; const p = q.piezas[0], s = q.l[q.n], k = (c.cortar(), c.ocupado(true), c.turno()); p.mano = null; const a = v1.fromArray(HUECOS[x.id]).clone(); c.toque(); c.refrescar();
    volar(p, a, 0.55, 0.35, async () => { if (k !== c.turno()) return; p.puesta = true; p.meta.copy(a); if (x !== s) { falla('gata-' + s.id, `${s.p} ${s.ac} ${s.de}`); q.aviso = `Ahí es «${x.p} ${x.ac} ${x.de}»`; c.refrescar(); await c.pausa(1.7); q.aviso = ''; aCasa(p); c.ocupado(false); c.refrescar(); return; }
      c.racha(); fiesta(a.clone().add(v2.set(0, 0.3, 0)), 0.7); q.paso = 2; q.malas = []; q.casos = baraja(['dem', 'den', s.de === 'Lampe' ? 'die' : 'das', 'der']).filter((y, i, l) => y !== s.da && l.indexOf(y) === i).slice(0, 2).concat(s.da); if (!q.casos.includes(s.ac)) q.casos[0] = s.ac; q.casos = baraja([...new Set(q.casos)]); c.ocupado(false); c.refrescar(); });
  }
  async function caso(a) {
    const s = q.l[q.n]; if (c.ocupado() || q.malas.includes(a)) return; const k = (c.cortar(), c.ocupado(true), c.turno()); if (a !== s.da) { q.malas.push(a); falla('gata-' + s.id, `${s.p} ${s.da} ${s.de}`); c.refrescar(); await c.pausa(0.6); c.ocupado(false); c.refrescar(); return; }
    acierta('gata-' + s.id); q.vale = true; q.antes = [`gata-${s.id}-ya`, esta(s)[0]]; c.refrescar(); await c.voz(...q.antes); if (k !== c.turno()) return; await c.pausa(1); c.ocupado(false); if (sigue()) q.pide();
  }

  // ========== Las bolas ==========
  const COLS = [0xffd93d, 0x5bb0ff, 0x5ee08a, 0xff8fbf, 0xc4a2ff, 0xff9d5a, 0x5fe0d8]; function bolas() { return (piezas.frases ||= Array.from({ length: 8 }, (_, i) => { const g = new THREE.Group(), m = pon(E, new THREE.MeshStandardMaterial({ color: COLS[i % 7], roughness: 0.18 }), [0, 0, 0], g), p = pieza(g, { radio: 0.09 }); p.m = m; p.letra = rotulo(900, 180, 0.6); p.letra.malla.renderOrder = 21; g.add(p.letra.malla); return p; })); }
  async function frases(k) {
    const f = FRASES.find((x) => x.id === k), g = llegar('frases'), l = c.orden(f.l.map(([de, es, no], i) => ({ de, es, no, clave: `frases-${k}${i}` }))); l.forEach((x) => c.traer(x.clave));
    estrena('frases-' + k, base('frases', l.length, { sitio: g, f, l, piezas: [], casas() { const n = q.piezas.length, atras = Math.floor(n / 2); q.piezas.forEach((p) => { const i = p.puesto, at = i < atras, m = at ? atras : n - atras; p.casa.set((i - (at ? 0 : atras) - (m - 1) / 2) * (c.vertical() ? 0.27 : 0.34), 1.05 + c.baja(), at ? -0.9 : -0.52); }); } }));
    Object.assign(q, {
      cartel: () => { if (q.fin) return null; const x = q.l[q.n]; return { arriba: q.vale ? '¡Eso es!' : q.aviso || 'Junta las bolas en orden', trozos: [{ t: q.vale ? x.de : x.es }], ...(q.vale ? { sub: x.es } : { nota: 'Ojo: sobra una' }) }; }, opciones: () => [], objetivo: () => null, repite: () => q.antes,
      reparte() { const x = q.l[q.n], w = x.de.split(' '), n = w.length + 1, s = baraja(Array.from({ length: n }, (_, i) => i)), b = bolas(); b.forEach((p, i) => { p.g.visible = i < n; p.puesta = false; p.vuelo = p.mano = null; }); q.piezas = b.slice(0, n); q.piezas.forEach((p, i) => { p.a = p.b = i < w.length ? i : 99; p.texto = w[i] || x.no; p.puesto = s[i]; p.m.material.color.set(COLS[s[i] % 7]); p.letra.escribir('', () => {}); }); q.elegida = null; situar(); q.piezas.forEach((p) => { p.g.position.copy(p.casa).add(v1.set(0, 0.35, 0)); p.g.scale.setScalar(0.1); }); },
      tocar(p) { if (c.ocupado() || q.fin || p.puesta) return; const e = q.elegida; if (e === p) q.elegida = null; else if (e) { q.elegida = null; juntar(e, p); return; } else q.elegida = p; q.aviso = ''; c.toque(); c.refrescar(); },
      soltar(p, m) { let o = null, d = 0.17; for (const x of q.piezas) { if (x === p || !x.g.visible || x.puesta) continue; const y = Math.min(x.g.position.distanceTo(p.g.position), x.g.position.distanceTo(m.punta), m.rayo && m.rayo.direction.dot(v1.copy(x.g.position).sub(m.rayo.origin)) > 0 ? m.rayo.distanceToPoint(x.g.position) * 1.7 : 9) - x.radio * 0.5; if (y < d) { d = y; o = x; } } if (o && !c.ocupado()) juntar(p, o); else aCasa(p); },
      mover() { for (const p of q.piezas) { if (!p.g.visible) continue; const n = p.b - p.a + 1, r = q.vale ? 0.16 : Math.min(0.15, 0.078 * Math.cbrt(p.a === 99 ? 1 : n) * (p.texto.length > 9 ? 1.12 : 1)); p.radio = r; p.m.scale.setScalar(r); p.arriba = q.elegida === p; sobreBola(p.letra, p.texto, TINTA, '#ffffff', 92); const L = p.letra.malla; L.scale.setScalar(p.texto.length > 16 ? 1.25 : 1); v1.copy(c.enPantalla() ? c.camara.position : c.cabeza).sub(p.g.position).normalize().multiplyScalar(r * 1.03); p.g.quaternion.identity(); L.position.copy(v1); mirarA(L); const y = q.pistaPar?.includes(p) && q.pista; p.tam = y ? 1.12 + 0.08 * Math.sin(t() * 7) : 1; } const l = q.piezas.filter((p) => p.mano); if (l.length === 2 && !c.ocupado() && l[0].g.position.distanceTo(l[1].g.position) < l[0].radio + l[1].radio) juntar(...l); },
      pedirPista() { const l = q.piezas.filter((p) => p.g.visible && p.a !== 99).sort((a, b) => a.a - b.a); q.pistaPar = l.slice(0, 2); },
      vista: () => (c.vertical() ? { y: 1.2, z: -0.72, w: 1.02, h: 1.0, ojo: 1.85 } : { y: 1.28, z: -0.75, w: 1.6, h: 1.1, ojo: 1.85 })
    }); q.reparte(); c.refrescar();
  }
  async function juntar(p, o) {
    if (c.ocupado() || q.fin) { aCasa(p); aCasa(o); return; } const [x, y] = p.b + 1 === o.a ? [p, o] : o.b + 1 === p.a ? [o, p] : [], frase = q.l[q.n]; q.aviso = '';
    if (!x || p.a === 99 || o.a === 99) { falla(frase.clave, frase.de); q.aviso = p.a === 99 || o.a === 99 ? `«${p.a === 99 ? p.texto : o.texto}» no encaja` : 'Esas no van seguidas'; p.tiembla = o.tiembla = t() + 0.6; aCasa(p); aCasa(o); c.refrescar(); return; }
    // se queda la que no tienes en la mano; la otra desaparece dentro
    const queda = p.mano && !o.mano ? o : p.mano ? o : p === x ? x : y, va = queda === x ? y : x; queda.texto = `${x.texto} ${y.texto}`; const a = x.a, b = y.b; queda.a = a; queda.b = b; va.mano = queda.mano = null; va.g.visible = false; va.puesta = true; aCasa(queda); queda.m.material.color.lerp(va.m.material.color, 0.4); queda.g.scale.setScalar(1.35); fiesta(queda.g.position, 0.35); c.golpe(); q.pistaPar = null; c.refrescar();
    if (b - a + 1 < frase.de.split(' ').length) return; const k = (c.cortar(), c.ocupado(true), c.turno()); acierta(frase.clave); q.vale = true; q.antes = [frase.clave, frase.de]; queda.puesta = true; queda.meta.set(0, 1.32 + c.baja(), -0.72); for (const z of q.piezas) if (z !== queda) z.g.visible = false; fiesta(queda.g.position); animar('contento', 2.5); c.refrescar(); await c.voz(...q.antes); if (k !== c.turno()) return; await c.pausa(1.1); q.vale = false; c.ocupado(false); if (sigue()) { q.reparte(); c.refrescar(); } else queda.g.visible = false;
  }

  // ---------- Coger y soltar ---------- m es la mano: { punta, vel, rayo }
  const libre = (p) => p.g.visible && !p.puesta && !p.mano && !p.vuelo && !p.fuera, centro = (p) => v2.copy(p.g.position).setY(p.g.position.y + (p.sube || 0));
  function cerca(m) { if (!q || q.fin) return null; let mejor = null, d = Infinity; for (const p of q.piezas) { if (!libre(p)) continue; const x = centro(p).distanceTo(m.punta); if (x < p.radio + 0.035 && x < d) { d = x; mejor = p; } } return mejor; }
  function apunta(ray) { // pieza o diana que señala el rayo, la más cercana
    let mejor = null, d = Infinity; const mira = (o, p, r) => { if (ray.distanceSqToPoint(p) > r * r) return; const x = p.distanceTo(ray.origin) - r * 0.6; if (x < d) { d = x; mejor = o; } }; if (q && !q.fin) { for (const p of q.piezas) if (libre(p)) mira({ pieza: p }, centro(p), p.radio); if (!mejor && !(q.id === 'gata' && q.paso !== 1)) for (const x of q.dianas) mira({ diana: x }, x.p, x.radio); } return mejor && { ...mejor, d };
  }
  function coger(p, m) { if (c.ocupado() || q.fin || (q.id === 'gata' && q.paso !== 1)) return false; p.mano = m; p.tiembla = 0; c.toque(); q.alCoger?.(p); c.refrescar(); return true; }
  const soltar = (p, m) => { p.mano = null; if (!q || q.fin) return; q.soltar(p, m); c.refrescar(); };
  function mover(dt) {
    const T = t(), k = 1 - Math.exp(-dt * 9), cab = c.enPantalla() ? c.camara.position : c.todo.localToWorld(v1.copy(c.cabeza)), mira = cab.clone(), per = gente[sitio]?.p; if (per) { const n = T < humorHasta && humor ? humor : sitio === 'plaza' ? (T % 9 < 2.5 ? 'saluda' : 'quieto') : 'quieto'; Per.mover(per, T, dt, { postura: n, desde: 0, mira, habla: c.habla(), asiento: 0 }); }
    if (chispas.visible = T - chispa0 < 1.1) { const a = T - chispa0; for (let i = 0; i < N; i++) { vel[i].y -= dt * 1.6; pos[i].addScaledVector(vel[i], dt); const s = 0.014 * Math.max(0.001, 1 - a / 1.1); m4.makeScale(s, s, s).setPosition(pos[i]); chispas.setMatrixAt(i, m4); } chispas.instanceMatrix.needsUpdate = true; } if (!q) return;
    for (const p of q.piezas) {
      if (!p.g.visible) continue; if (p.vuelo) { const f = p.vuelo, a = corta((T - f.t0) / f.dur, 0, 1); p.g.position.lerpVectors(f.de, f.a, a); p.g.position.y += Math.sin(a * PI) * f.alto; if (a >= 1) { p.vuelo = null; p.meta.copy(f.a); f.llega?.(); } }
      else { if (p.mano) p.meta.copy(p.mano.punta).add(v1.set(0, 0.012 - (p.agarre || 0), -p.radio * 0.45)); p.g.position.lerp(v1.copy(p.meta).setY(p.meta.y + (p.arriba ? 0.07 : 0)), p.mano ? 1 - Math.exp(-dt * 24) : k); if (T < p.tiembla) p.g.position.x += Math.sin(T * 55) * 0.005; }
      const s = p.tam * (p === q.mira || p.arriba ? 1.1 : 1); p.g.scale.setScalar(p.g.scale.x + (s - p.g.scale.x) * k); if (p.giro.lengthSq() || q.id === 'gata') p.g.rotation.y += (p.giro.y - p.g.rotation.y) * k;
    } q.mover(dt);
  }
  const ABRE = { casa, cafe, gata, frases };
  return {
    mover, cerca, apunta, coger, soltar, situar, llegar, tocar: (p) => q?.tocar(p), abrir: (id, parte) => { c.cortar(); return ABRE[id](parte); }, cerrar() { if (q) { for (const p of q.piezas) p.mano = null; if (q.sitio?.barra) q.sitio.barra.position.y = 0; } limpiar(); q = null; }, pista() { if (!q || q.pista || c.ocupado()) return; q.pista = true; q.pistas++; q.pedirPista?.(); c.toque(); c.refrescar(); }, get q() { return q; }, gente
  };
}
