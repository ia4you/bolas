// El taller de personajes: tu gente, las manos, los paneles y el bucle. El taller está en sala.js, el salón en salon.js y el personaje en persona.js.
import '@fontsource/bricolage-grotesque/700.css'; import '@fontsource/bricolage-grotesque/800.css'; import '@fontsource/instrument-sans/400.css'; import '@fontsource/instrument-sans/600.css'; import '../persecucion/estilo.css'; import './estilo.css';
import * as S from './sala.js';
import * as Per from './persona.js';
import * as L from './salon.js';
import { ponerVuelta } from '../vuelta.js';
import { Mano } from '../manos.js';
import { son, arrancar, pausar as pausarSonido, pasoMusica, volumenMusica } from './sonido.js';
const { THREE, V, PI, corta, suave, todo, alcance, escena, camara, renderer, xr, rotulo, bocadillo, LETRA, cosas, CENTRO } = S, $ = (s) => document.querySelector(s), de = (l) => l[Math.floor(Math.random() * l.length)];
$('#escena').append(renderer.domElement);

let gira = 0; // cuánto se ha girado la vista con el dedo
// ---------- Tu gente: lo que eliges se guarda solo ----------
const PIELES = [0xfbd9c0, 0xf0bf98, 0xe0a67c, 0xc98a5e, 0x9a6040, 0x6f4430], IRIS = [0x3fa06a, 0x4f8fd0, 0x7a4a26, 0x8a8f9c, 0x9a6cf0, 0xd08a2e];
const DE_SERIE = { pelo: 'melena', ropa: 'sudadera', pestanas: true, gafas: false, ojos: 0.5, nariz: 0.5, cara: 0.5, rubor: 0.45, voz: 0.6, alto: 1.62, colores: { piel: 0xf0bf98, pelo: 0x6a3c24, tela: 0xff7a5c, tela2: 0xfbf8f0, pantalon: 0x3a4a7a, zapato: 0xffc22e, iris: 0x3fa06a } };
const NOMBRES_G = ['Luna', 'Leo', 'Nora', 'Hugo', 'Vera', 'Nico', 'Alma', 'Teo'], MAX = 6, HEX = (c) => Number.isInteger(c) && c >= 0 && c <= 0xffffff;
// Repasa lo guardado, por si falta algo o viene de una versión anterior
function repasar(x) { x = x && typeof x === 'object' ? x : {}; const y = { ...DE_SERIE, ...x, colores: { ...DE_SERIE.colores } }; for (const z in y.colores) if (HEX(x.colores?.[z])) y.colores[z] = x.colores[z]; if (!S.PELOS.some((p) => p[0] === y.pelo)) y.pelo = DE_SERIE.pelo; if (!S.ROPAS.some((p) => p[0] === y.ropa)) y.ropa = DE_SERIE.ropa; for (const k of ['ojos', 'nariz', 'cara', 'rubor', 'voz']) y[k] = Number.isFinite(y[k]) ? corta(y[k], 0, 1) : 0.5; y.alto = Number.isFinite(y.alto) ? corta(y.alto, 0.9, 2) : 1.62; return y; }
const guardado = (() => { try { return JSON.parse(localStorage.getItem('taller')) || {}; } catch { return {}; } })(), fichas = Array.isArray(guardado.gente) && guardado.gente.length ? guardado.gente.slice(0, MAX) : [guardado.pelo ? guardado : {}];
const casa = { vista: L.VISTAS.some((v) => v[0] === guardado.casa?.vista) ? guardado.casa.vista : 'playa', luz: L.LUCES.includes(guardado.casa?.luz) ? guardado.casa.luz : L.LUCES[0] }; L.colocarMuebles(guardado.casa?.muebles);
let guardarEn = 0; const guardar = () => { guardarEn = t + 0.5; }, guardarYa = () => { guardarEn = 0; if (!gente.length) return; try { localStorage.setItem('taller', JSON.stringify({ gente: gente.map((q) => q.yo), cual: gente.indexOf(act), casa: { ...casa, muebles: L.dondeEstan() } })); } catch { /* sin guardar */ } };
let t = 0, relojM = 0, pasoM = 0, lugar = 'taller', musica = false, ingravido = false, aire = 0;
const cabeza = V(0, 1.6, 0), v1 = V(), v2 = V(), v3 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
// Cada personaje: lo elegido (yo), su cuerpo (per), dónde está y qué hace. act es el que tienes entre manos
const gente = []; let act = null;
function nuevo(yo) {
  const g = new THREE.Group(), globo = rotulo(860, 220, 0.62), bulto = new THREE.Mesh(new THREE.BoxGeometry(42, 112, 36), new THREE.MeshBasicMaterial()); todo.add(g, globo.malla); bulto.visible = g.visible = globo.malla.visible = false; g.position.copy(CENTRO);
  const q = { yo, per: null, g, globo, bulto, sombra: S.sombra(0, 0, 0.62, 0.5, g, 0.004), escala: 0, postura: 'quieto', desde: 0, hasta: Infinity, dicho: { hasta: 0, habla: 0 }, x: 0, z: 0, giro: 0, giraA: 0, asiento: null, anda: null, cogido: false, luego: 0, mira: null, roce: 0 }; bulto.userData.persona = q; g.add(bulto); return q;
}
async function construir(q) { // viste a un personaje de arriba abajo
  const p = await Per.crear(), { yo } = q; for (const z in yo.colores) Per.tenir(p, z, yo.colores[z], true);
  await Promise.all([Per.vestir(p, 'pelo', 'pelo-' + yo.pelo), Per.vestir(p, 'ropa', 'ropa-' + yo.ropa), Per.vestir(p, 'pestanas', yo.pestanas ? 'pestanas' : null), Per.vestir(p, 'gafas', yo.gafas ? 'gafas' : null)]); q.per = p; q.escala = yo.alto / Per.ALTO; q.g.add(p.raiz); aplicarForma(q); aplicarRubor(q); return q;
}

function decir(x, seg = 2.6, q = act) { q.dicho = { x, hasta: t + seg, habla: t + Math.min(1.6, x.length * 0.055) }; q.globo.escribir(x, (g, w, h) => bocadillo(g, w, h, x, { tam: 60 })); son.habla(corta(Math.round(x.length / 3.4), 2, 11), q.yo.voz); }
function posar(n, seg = Infinity, q = act) { q.postura = n; q.desde = t; q.hasta = t + seg; if (lugar === 'taller') { if (n === 'flota') son.flota(); if (n === 'baila') { relojM = 0; pasoM = 0; } } pintarPanel(); }
const FRASES = { pelo: ['¡Qué pelo tan chulo!', '¿Me queda bien?', '¡Me encanta!'], ropa: ['¡Mira qué bien me queda!', '¡Ropa nueva!', '¿A que me sienta bien?'], color: ['¡Me encanta este color!', '¡Qué color más bonito!', '¡Guau!'], saluda: ['¡Hola!', '¡Hola! ¿Qué me pongo hoy?'], baila: ['¡A bailar!', '¡Me encanta esta canción!'], flota: ['¡Estoy flotando!', '¡Uy, que me voy!'], sorpresa: ['¡Anda!', '¡No me lo esperaba!'], azar: ['¡Vaya cambio!', '¡Sorpresa!'], salon: ['¡Qué bien se está aquí!', '¡Me gusta esta casa!', '¿Ponemos música?', '¡Qué vistas!', '¿Jugamos a algo?', '¡Me encanta tu ropa!'], sienta: ['¡Qué cómodo!', '¡Aquí me quedo!', '¡Qué blandito!'], roce: ['¡Je, je!', '¡Cosquillas!', '¡Choca esos cinco!'], coge: ['¡Eh, bájame!', '¡Yujuuu!', '¡Que vuelo!'] };
const ocupado = () => act.postura === 'baila' || act.postura === 'flota';
function aplicarForma({ per, yo } = act) { Per.dar(per, { ojos: 0.78 + yo.ojos * 0.44, nariz: -0.45 + yo.nariz * 0.95, cara: -0.13 + yo.cara * 0.26 }); }
const aplicarRubor = ({ per, yo } = act) => { per.material.userData.u.rubor.value = yo.rubor * 0.95; };
function poner(tipo, id, celebra = true) { // pelo o ropa
  act.yo[tipo] = id; guardar(); refrescar(); { const q = act; Per.vestir(q.per, tipo, (tipo === 'pelo' ? 'pelo-' : 'ropa-') + id).then((si) => { if (!si || q !== act || lugar !== 'taller') return; salpica(tipo === 'pelo' ? 0.93 : 0.62, null); if (!celebra) return; son.pone(); decir(de(FRASES[tipo])); if (!ocupado()) posar(tipo === 'ropa' ? 'luce' : 'contento', tipo === 'ropa' ? 2.3 : 1.4); }).catch(() => decir('No he podido traerlo. Prueba otra vez.')); }
}
const quitar = (que, si) => { act.yo[que] = si; guardar(); refrescar(); Per.vestir(act.per, que, si ? que : null).catch(() => {}); };
function pintar(zona, color, celebra = true) { act.yo.colores[zona] = color; guardar(); refrescar(); Per.tenir(act.per, zona, color); if (celebra) { son.pinta(); salpica({ pelo: 0.93, piel: 0.86, iris: 0.88, tela: 0.65, tela2: 0.6, pantalon: 0.35, zapato: 0.06 }[zona], color); decir(de(FRASES.color)); if (!ocupado()) posar('contento', 1.2); } }
const suerte = () => { const c = () => de(S.COLORES)[1]; return { pelo: de(S.PELOS)[0], ropa: de(S.ROPAS)[0], ojos: Math.random(), nariz: Math.random() * 0.8, cara: Math.random(), rubor: Math.random(), voz: Math.random(), alto: 1.25 + Math.random() * 0.6, pestanas: Math.random() < 0.5, gafas: Math.random() < 0.3, colores: { piel: de(PIELES), iris: de(IRIS), pelo: c(), tela: c(), tela2: c(), pantalon: c(), zapato: c() } }; };
function azar() {
  const s = suerte(); Object.assign(act.yo, s); for (const z in s.colores) Per.tenir(act.per, z, s.colores[z]); aplicarForma(); aplicarRubor(); quitar('pestanas', s.pestanas); quitar('gafas', s.gafas); poner('pelo', s.pelo, false); poner('ropa', s.ropa, false); son.pone(); decir(de(FRASES.azar)); posar('sorpresa', 1.8);
}

// ---------- Tu gente ----------
function elegir(q, saluda = true) {
  if (!q?.per) return; act = q; seguro = 0;
  if (lugar === 'taller') { for (const o of gente) { o.g.visible = o === q; o.globo.malla.visible = false; } q.g.position.copy(CENTRO); q.g.rotation.set(0, 0, 0); gira = 0; q.g.add(bultos); }
  if (saluda) { son.pone(); decir(`¡Soy ${q.yo.nombre}!`); posar('saluda', 2.2); guardar(); } refrescar();
}
let creando = false;
async function crearOtro() {
  if (creando || gente.length >= MAX) return; creando = true; refrescar(); const nombre = NOMBRES_G.find((n) => !gente.some((q) => q.yo.nombre === n)) || 'Amigo', q = nuevo(repasar({ ...suerte(), nombre }));
  try { await construir(q); gente.push(q); if (lugar === 'taller') { elegir(q); salpica(0.7, null); } else { situar(q); guardar(); } } catch (e) { console.warn(e); q.g.removeFromParent(); q.globo.malla.removeFromParent(); decir('No he podido crearlo. Prueba otra vez.'); } creando = false; refrescar();
}
let seguro = 0; // quitar pide dos toques
function quitarlo() { if (gente.length < 2) return; if (t > seguro) { seguro = t + 4; refrescar(); return; } const q = act, i = gente.indexOf(q); gente.splice(i, 1); q.g.remove(bultos); q.g.removeFromParent(); q.globo.malla.removeFromParent(); Per.deshacer(q.per); son.vuelve(); elegir(gente[Math.max(0, i - 1)]); }
function hacer(n) { if (act.postura === n && ocupado()) return posar('quieto'); decir(de(FRASES[n])); posar(n, { saluda: 2.4, sorpresa: 2.2 }[n]); }

// ---------- Chispas ----------
const N = 60, chispas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.014, 8, 6), new THREE.MeshBasicMaterial(), N), gotas = Array.from({ length: N }, () => ({ p: V(), v: V(), vida: 0 })), mz = new THREE.Matrix4(), kc = new THREE.Color(); chispas.frustumCulled = false; todo.add(chispas); let gota = 0;
for (let i = 0; i < N; i++) { chispas.setMatrixAt(i, mz.makeScale(0, 0, 0)); chispas.setColorAt(i, kc); }
function salpica(alto, color) { for (let i = 0; i < 22; i++) { const g = gotas[gota], a = Math.random() * PI * 2; g.p.set(Math.sin(a) * 0.13, alto * act.yo.alto, Math.cos(a) * 0.13).add(CENTRO); g.v.set(Math.sin(a), 0.6 + Math.random(), Math.cos(a)).multiplyScalar(0.5 + Math.random() * 0.5); g.vida = 0.7 + Math.random() * 0.3; chispas.setColorAt(gota, kc.set(color ?? de(S.COLORES)[1])); gota = (gota + 1) % N; } chispas.instanceColor.needsUpdate = true; }
function moverChispas(dt) { let hay = false; gotas.forEach((g, i) => { if (g.vida <= 0) return; hay = true; g.vida -= dt; g.v.y -= 2.4 * dt; g.p.addScaledVector(g.v, dt); const e = Math.max(0, Math.min(1, g.vida * 2.5)); chispas.setMatrixAt(i, mz.makeScale(e, e, e).setPosition(g.p)); }); if (hay) chispas.instanceMatrix.needsUpdate = true; chispas.visible = hay; }

// ---------- El panel de la cara ----------
const AN = 900, AL = 1130, MET = 0.44, panel = rotulo(AN, AL, MET); panel.malla.position.set(0.5, -0.12, -0.42); alcance.add(panel.malla); panel.malla.renderOrder = 5;
const hex = (c) => '#' + c.toString(16).padStart(6, '0'), controles = [];
const DESLIZA = [['ojos', 'Ojos', '#22c7c0'], ['nariz', 'Nariz', '#ff8a3a'], ['cara', 'Cara', '#9a6cf0'], ['rubor', 'Mejillas', '#ff8fc4'], ['voz', 'Voz', '#57cf8a']];
DESLIZA.forEach(([k, n, c], i) => controles.push({ tipo: 'desliza', k, n, c, x: 300, y: 118 + i * 88, w: 520, h: 84 }));
PIELES.forEach((c, i) => controles.push({ tipo: 'color', zona: 'piel', c, x: 270 + i * 98, y: 562, w: 96, h: 92 })); IRIS.forEach((c, i) => controles.push({ tipo: 'color', zona: 'iris', c, x: 270 + i * 98, y: 660, w: 96, h: 92 }));
[['pestanas', 'Pestañas'], ['gafas', 'Gafas']].forEach(([k, n], i) => controles.push({ tipo: 'si', k, n, x: 50 + i * 405, y: 768, w: 395, h: 88 }));
[['saluda', 'Saluda'], ['baila', 'Baila'], ['flota', 'Flota'], ['sorpresa', 'Susto']].forEach(([k, n], i) => controles.push({ tipo: 'hace', k, n, x: 50 + i * 202, y: 876, w: 194, h: 96 })); controles.push({ tipo: 'azar', n: 'Al azar', x: 50, y: 990, w: 800, h: 100 });
let encimaDe = null; const visible = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; }, pintores = [], pintarPanel = () => { if (act?.per) for (const w of pintores) if (visible(w.r.malla)) w.pinta(); };
pintores.push({ r: panel, AN, AL, MET, controles, pinta() {
  const { yo, postura } = act; panel.escribir([DESLIZA.map(([k]) => yo[k].toFixed(3)), yo.colores.piel, yo.colores.iris, yo.pestanas, yo.gafas, postura, encimaDe && controles.indexOf(encimaDe)].join(), (g) => {
    g.fillStyle = 'rgba(36,28,60,.96)'; g.beginPath(); g.roundRect(0, 0, AN, AL, 54); g.fill(); g.textBaseline = 'middle'; const txt = (s, x, y, tam, c = '#fff', al = 'left', p = 700) => { g.font = `${p} ${tam}px ${LETRA}`; g.textAlign = al; g.fillStyle = c; g.fillText(s, x, y); };
    txt('Tu personaje', 50, 68, 62, '#ffc93d', 'left', 800); txt('Piel', 50, 608, 48); txt('Iris', 50, 706, 48);
    for (const c of controles) {
      const s = c === encimaDe, cy = c.y + c.h / 2, cx = c.x + c.w / 2;
      if (c.tipo === 'desliza') { txt(c.n, 50, cy, 48); g.fillStyle = '#4d4176'; g.beginPath(); g.roundRect(c.x, cy - 11, c.w, 22, 11); g.fill(); g.fillStyle = c.c; g.beginPath(); g.roundRect(c.x, cy - 11, Math.max(22, c.w * yo[c.k]), 22, 11); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(c.x + c.w * yo[c.k], cy, s ? 36 : 29, 0, 7); g.fill(); }
      else if (c.tipo === 'color') { g.fillStyle = hex(c.c); g.beginPath(); g.arc(cx, cy, s ? 42 : 36, 0, 7); g.fill(); if (yo.colores[c.zona] === c.c) { g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, 43, 0, 7); g.stroke(); } }
      else { const si = c.tipo === 'si' ? yo[c.k] : c.tipo === 'hace' && postura === c.k; g.fillStyle = c.tipo === 'azar' || si ? '#ffc93d' : s ? '#6b5aa6' : '#4d4176'; g.beginPath(); g.roundRect(c.x, c.y, c.w, c.h, c.h / 2); g.fill(); if (s) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke(); } txt(c.n, cx, cy + 3, 46, c.tipo === 'azar' || si ? '#1a1226' : '#fff', 'center', 800); }
    }
  });
} });

// Los otros dos paneles: tu gente (en el taller) y el del salón
const letra = (g, x, a, b, tam, c = '#fff', al = 'left', p = 700) => { g.font = `${p} ${tam}px ${LETRA}`; g.textAlign = al; g.fillStyle = c; g.fillText(x, a, b); }, fondoPanel = (g, w, h, titulo) => { g.fillStyle = 'rgba(36,28,60,.96)'; g.beginPath(); g.roundRect(0, 0, w, h, 54); g.fill(); g.textBaseline = 'middle'; letra(g, titulo, 50, 68, 62, '#ffc93d', 'left', 800); };
const botonG = (g, c, si, no = false) => { const s = c === encimaDe && !no; g.fillStyle = si ? '#ffc93d' : no ? '#2f2750' : s ? '#6b5aa6' : '#4d4176'; g.beginPath(); g.roundRect(c.x, c.y, c.w, c.h, Math.min(48, c.h / 2)); g.fill(); if (s) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke(); } letra(g, c.n, c.x + c.w / 2, c.y + c.h / 2 + 3, 46, si ? '#1a1226' : no ? '#81769f' : '#fff', 'center', 800); };
function retrato(g, yo, x, y, r) { g.fillStyle = hex(yo.colores.pelo); g.beginPath(); g.arc(x, y - r * 0.12, r, 0, 7); g.fill(); if (['melena', 'trenzas', 'coletas'].includes(yo.pelo)) { g.beginPath(); g.roundRect(x - r, y - r * 0.12, r * 2, r * 1.05, r * 0.25); g.fill(); } g.fillStyle = hex(yo.colores.piel); g.beginPath(); g.ellipse(x, y + r * 0.14, r * 0.74, r * 0.76, 0, 0, 7); g.fill(); g.fillStyle = '#1c1420'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * r * 0.29, y + r * 0.1, r * 0.09, r * 0.13, 0, 0, 7); g.fill(); } g.strokeStyle = '#1c1420'; g.lineWidth = r * 0.07; g.beginPath(); g.arc(x, y + r * 0.27, r * 0.24, 0.4, 2.74); g.stroke(); if (yo.gafas) for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * r * 0.29, y + r * 0.1, r * 0.23, 0, 7); g.stroke(); } }
{
  const w = 760, h = 900, r = rotulo(w, h, 0.38), cs = []; r.malla.position.set(-0.78, -0.12, -0.3); alcance.add(r.malla); r.malla.renderOrder = 5;
  for (let i = 0; i < MAX; i++) cs.push({ tipo: 'gente', i, x: 40 + (i % 3) * 230, y: 124 + (i / 3 | 0) * 250, w: 220, h: 240 }); const fuera = { tipo: 'fuera', x: 40, y: 640, w: 680, h: 90 }, ir = { tipo: 'lugar', k: 'salon', n: 'Ir al salón', x: 40, y: 750, w: 680, h: 110 }; cs.push(fuera, ir);
  pintores.push({ r, AN: w, AL: h, MET: 0.38, controles: cs, pinta() {
    fuera.n = t < seguro ? '¿Seguro? Toca otra vez' : `Quitar a ${act.yo.nombre}`; r.escribir(JSON.stringify([gente.map((q) => [q.yo.nombre, q.yo.colores, q.yo.pelo, q.yo.gafas]), gente.indexOf(act), cs.indexOf(encimaDe), fuera.n, creando]), (g) => {
      fondoPanel(g, w, h, 'Mi gente'); botonG(g, ir, true); botonG(g, fuera, false, gente.length < 2);
      for (const c of cs.slice(0, MAX)) { const q = gente[c.i]; if (c.i > gente.length) continue; g.fillStyle = q && q === act ? '#ffc93d' : c === encimaDe ? '#6b5aa6' : '#3b3160'; g.beginPath(); g.roundRect(c.x, c.y, c.w, c.h, 36); g.fill(); if (q) { retrato(g, q.yo, c.x + 110, c.y + 96, 66); letra(g, q.yo.nombre, c.x + 110, c.y + 205, 42, q === act ? '#1a1226' : '#fff', 'center'); } else { letra(g, creando ? '…' : '+', c.x + 110, c.y + 96, 120, '#ffc93d', 'center', 800); letra(g, 'Crear otro', c.x + 110, c.y + 205, 38, '#fff', 'center'); } }
    });
  } });
}
const tablero = new THREE.Group(); L.salon.add(tablero); // va contigo por el salón
{
  const w = 900, h = 880, r = rotulo(w, h, 0.42), cs = [], fotos = {}; r.malla.position.set(0.5, 0, -0.42); tablero.add(r.malla); r.malla.renderOrder = 5; tablero.userData.malla = r.malla;
  L.VISTAS.forEach(([k, n], i) => { const cv = document.createElement('canvas'); cv.width = 194; cv.height = 130; fotos[k] = cv; cv.getContext('2d').drawImage(S.paisaje(k, 582, 390).image, 0, 0, 194, 130); cs.push({ tipo: 'vista', k, n, x: 40 + i * 208, y: 120, w: 200, h: 190 }); }); L.LUCES.forEach((c, i) => cs.push({ tipo: 'luz', c, x: 270 + i * 112, y: 322, w: 108, h: 100 }));
  const mu = { tipo: 'musica', n: 'Música', x: 40, y: 440, w: 405, h: 110 }, ai = { tipo: 'aire', n: 'Sin gravedad', x: 455, y: 440, w: 405, h: 110 }, vu = { tipo: 'lugar', k: 'taller', n: 'Volver al taller', x: 40, y: 726, w: 820, h: 115 }; cs.push(mu, ai, { tipo: 'todos', k: 'saluda', n: 'Saludad', x: 40, y: 566, w: 405, h: 110 }, { tipo: 'todos', k: 'sienta', n: 'Sentaos', x: 455, y: 566, w: 405, h: 110 }, vu);
  pintores.push({ r, AN: w, AL: h, MET: 0.42, controles: cs, pinta() {
    r.escribir([casa.vista, casa.luz, musica, ingravido, cs.indexOf(encimaDe)].join(), (g) => {
      fondoPanel(g, w, h, 'Tu salón'); letra(g, 'Luces', 50, 374, 48);
      for (const c of cs) {
        const s = c === encimaDe, cx = c.x + c.w / 2;
        if (c.tipo === 'vista') { const si = casa.vista === c.k; g.save(); g.beginPath(); g.roundRect(c.x + 3, c.y + 3, 194, 130, 24); g.clip(); g.drawImage(fotos[c.k], c.x + 3, c.y + 3); g.restore(); if (si || s) { g.strokeStyle = si ? '#ffc93d' : '#fff'; g.lineWidth = 9; g.beginPath(); g.roundRect(c.x + 3, c.y + 3, 194, 130, 24); g.stroke(); } letra(g, c.n, cx, c.y + 162, 38, '#fff', 'center'); }
        else if (c.tipo === 'luz') { g.fillStyle = hex(c.c); g.beginPath(); g.arc(cx, c.y + 50, s ? 42 : 36, 0, 7); g.fill(); if (casa.luz === c.c) { g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(cx, c.y + 50, 44, 0, 7); g.stroke(); } }
        else botonG(g, c, c === vu || (c === mu && musica) || (c === ai && ingravido));
      }
    });
  } });
}
const plano = new THREE.Plane(), punto = V(); // punto del panel (en píxeles) desde uno en sus medidas
const enPixeles = (p, w = pintores[0]) => ({ x: (p.x / w.MET + 0.5) * w.AN, y: (0.5 - p.y / (w.MET * w.AL / w.AN)) * w.AL }), dentroDe = ({ x, y }, w) => x > 0 && x < w.AN && y > 0 && y < w.AL;
const controlEn = ({ x, y }, w = pintores[0]) => w.controles.find((c) => x > c.x - (c.tipo === 'desliza' ? 40 : 0) && x < c.x + c.w + (c.tipo === 'desliza' ? 40 : 0) && y > c.y && y < c.y + c.h) || null;
let vozAntes = 0;
function deslizar(c, x) { const v = corta((x - c.x) / c.w, 0, 1); if (Math.abs(v - act.yo[c.k]) < 0.004) return; ajustar(c.k, v); }
function ajustar(k, v) { act.yo[k] = v; guardar(); if (k === 'rubor') aplicarRubor(); else if (k === 'voz') { if (t > vozAntes) { vozAntes = t + 0.45; son.habla(3, v); act.dicho.habla = Math.max(act.dicho.habla, t + 0.4); } } else aplicarForma(); refrescar(); }
function pulsar(c, x) { if (c.tipo === 'desliza') { deslizar(c, x); return; } son.toque(); if (c.tipo === 'color') pintar(c.zona, c.c); else if (c.tipo === 'si') { quitar(c.k, !act.yo[c.k]); son.pone(); } else if (c.tipo === 'hace') hacer(c.k); else if (c.tipo === 'azar') azar();
  else if (c.tipo === 'gente') { if (gente[c.i]) elegir(gente[c.i]); else crearOtro(); } else if (c.tipo === 'fuera') quitarlo(); else if (c.tipo === 'lugar') irA(c.k); else enCasa(c); }
function enCasa(c) { if (c.tipo === 'vista') { casa.vista = c.k; L.verPor(c.k); } else if (c.tipo === 'luz') { casa.luz = c.c; L.alumbrar(c.c); } else if (c.tipo === 'musica') ponerMusica(!musica); else if (c.tipo === 'aire') quitarPeso(!ingravido); else todos(c.k); guardar(); refrescar(); }

// ---------- Zonas del personaje, para saber qué se pinta ----------
const bultos = new THREE.Group(); { const m = new THREE.MeshBasicMaterial(), E = new THREE.SphereGeometry(1, 16, 12), C = new THREE.BoxGeometry(1, 1, 1), z = (n, g, p, e) => { const x = new THREE.Mesh(g, m); x.position.set(...p); x.scale.set(...e); x.name = n; bultos.add(x); return x; };
  z('pelo', E, [0, 4.5, -2.5], [11.5, 11, 11]); z('piel', E, [0, -3, 2.4], [8.4, 8.6, 8.8]); z('tela', C, [0, -31, -2], [36, 36, 17]); z('tela2', C, [0, -36, 6], [14, 26, 5]); z('falda', C, [0, -54, -2], [28, 18, 22]); z('pantalon', C, [0, -68, -2], [26, 40, 18]); z('zapato', C, [0, -93, 2], [30, 12, 24]); z('melena', C, [0, -8, -6], [22, 26, 9]); bultos.traverse((o) => { o.visible = o === bultos; }); }
const NOMBRES = { pelo: 'Pelo', piel: 'Piel', tela: 'Ropa', tela2: 'Peto', pantalon: 'Pantalón', zapato: 'Zapatos' }, rayo = new THREE.Raycaster();
function zonaEnRayo() { // en el rayo ya preparado
  const l = rayo.intersectObjects(bultos.children, false).filter(({ object: o }) => (o.name === 'tela2' ? act.yo.ropa === 'peto' : o.name === 'falda' ? act.yo.ropa === 'vestido' : o.name === 'melena' ? act.yo.pelo === 'melena' : true)); if (!l.length) return null; const n = l[0].object.name; return { zona: { falda: 'tela', melena: 'pelo' }[n] || n, d: l[0].distance };
}
function zonaCerca(p) { v1.copy(CENTRO).setY(p.y).sub(p); const d = v1.length(); if (d > 0.5 || d < 0.01) return null; todo.localToWorld(v2.copy(p)); v3.copy(CENTRO).setY(p.y); todo.localToWorld(v3).sub(v2).normalize(); v2.addScaledVector(v3, -0.25); rayo.set(v2, v3); return zonaEnRayo()?.zona || null; }

// ---------- El salón ----------
const estorban = (menos) => [...gente.filter((q) => q !== menos && q.per && !q.asiento).map((q) => ({ x: q.x, z: q.z, r: 0.28 })), ...(xr.isPresenting ? [{ x: cabeza.x, z: cabeza.z, r: 0.45 }] : [])];
const hueco = () => { for (const m of L.muebles) for (const a of m.asientos) if (!a.de) return { m, a }; return null; };
const levantar = (q) => { if (q.asiento?.a.de === q) q.asiento.a.de = null; q.asiento = null; }, aTi = (q) => Math.atan2(cabeza.x - q.x, cabeza.z - q.z), base = () => (musica ? 'baila' : ingravido ? 'flota' : 'quieto');
function sentar(q, s) { levantar(q); q.asiento = s; s.a.de = q; q.anda = null; }
const DE_PIE = [[0.6, -1.7], [0.75, -0.75], [-1.5, -0.6], [1.9, -0.2], [-0.4, -2.2], [-1.9, 0.3], [2.3, -1.7], [0.2, -0.3]];
function ponerEnPie(q, x, z) { let a = [corta(x, S.LADO * -1 + 0.35, S.LADO - 0.35), corta(z, S.FONDO + 0.35, S.CERCA - 0.35)]; const otros = estorban(q); if (!L.libre(...a, otros, 0.05)) a = DE_PIE.filter((p) => L.libre(...p, otros, 0.05)).sort((p, r) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(r[0] - x, r[1] - z))[0] || a; [q.x, q.z] = a; }
function situar(q) { const s = q === act ? null : hueco(); q.g.visible = true; q.cogido = false; q.anda = null; levantar(q); if (s) { sentar(q, s); q.x = s.m.x; q.z = s.m.z; q.giro = q.giraA = s.m.giro; } else { ponerEnPie(q, ...DE_PIE[0]); q.giro = q.giraA = aTi(q); } posar(base(), Infinity, q); q.luego = t + 4 + Math.random() * 6; }
function irA(n) {
  if (lugar === n || !act?.per) return; manos.forEach(soltarTodo); act.g.remove(bultos); ponerMusica(false); quitarPeso(false); lugar = n; gira = 0; aire = 0; const si = n === 'salon'; S.taller.visible = !si; L.salon.visible = si; escena.background.set(si ? 0x8fb8c9 : 0xf3dfc0); gente.forEach(levantar); todo.updateMatrixWorld(true);
  if (si) { L.verPor(casa.vista); L.alumbrar(casa.luz); L.moverMuebles(t, 1, 0, false); irPunto(0, 1.35); const l = [act, ...gente.filter((q) => q !== act)]; l.forEach((q, k) => { situar(q); posar('saluda', 2.4, q); q.desde += k * 0.15; }); decir(gente.length > 1 ? '¡Ya estamos en casa!' : '¡Mira qué salón!'); }
  else { L.apagar(); for (const q of gente) { q.anda = null; q.cogido = false; q.mira = null; posar('quieto', Infinity, q); } irPunto(0, 0); elegir(act); }
  guardar(); refrescar();
}
// Saltar a otro punto: se mueve el mundo para que ese punto quede bajo tus pies
function irPunto(x, z) { if (xr.isPresenting) { todo.updateMatrixWorld(true); todo.localToWorld(v1.copy(cabeza)); todo.localToWorld(v2.set(x, 0, z)); todo.position.x += v1.x - v2.x; todo.position.z += v1.z - v2.z; todo.updateMatrixWorld(true); cabeza.x = x; cabeza.z = z; } ponerTablero(); }
function ponerTablero() { if (!xr.isPresenting) return; v1.set(0, 0, -1).applyQuaternion(xr.getCamera().getWorldQuaternion(q1)).applyQuaternion(todo.getWorldQuaternion(q2).invert()); tablero.position.set(cabeza.x, corta(cabeza.y - 0.74, 0.33, 1.13), cabeza.z); tablero.rotation.y = Math.hypot(v1.x, v1.z) > 0.2 ? Math.atan2(-v1.x, -v1.z) : 0; tablero.updateMatrixWorld(true); tablero.userData.malla.lookAt(todo.localToWorld(v1.copy(cabeza))); }
const cambiar = () => gente.forEach((q) => { if (q.cogido) return; q.anda = null; posar(base(), Infinity, q); });
function ponerMusica(si) { if (si === musica) return; musica = si; relojM = pasoM = 0; if (si) ingravido = false; cambiar(); if (si) decir(de(FRASES.baila), 2.6, de(gente)); }
function quitarPeso(si) { if (si === ingravido) return; ingravido = si; if (si) { musica = false; son.flota(); } cambiar(); if (si) decir(de(FRASES.flota), 2.6, de(gente)); }
function todos(k) {
  if (k === 'saluda') { gente.forEach((q) => { if (q.cogido) return; q.anda = null; posar('saluda', 2.4, q); }); decir('¡Hola!', 2, de(gente)); return; }
  let n = 0; for (const q of gente) { if (q.asiento || q.cogido) continue; const s = hueco(); if (!s) break; sentar(q, s); posar(base(), Infinity, q); n++; } if (n) { son.pone(); decir(de(FRASES.sienta), 2.4, de(gente.filter((q) => q.asiento))); } else decir(hueco() ? '¡Ya estamos todos!' : '¡No quedan sitios!', 2.4, act);
}
function gesto(q) { act = q; if (musica || ingravido) { posar(base(), Infinity, q); decir(de(FRASES[musica ? 'baila' : 'flota']), 2.4, q); } else { const n = de(['saluda', 'sorpresa', 'contento']); posar(n, 2.2, q); decir(n === 'saluda' ? `¡Hola! Soy ${q.yo.nombre}` : de(FRASES[n === 'sorpresa' ? 'sorpresa' : 'salon']), 2.6, q); } q.giraA = aTi(q); q.mira = null; q.luego = t + 6 + Math.random() * 6; }
// Su vida cuando no les dices nada: hablan, pasean y se levantan
function vivir(q, dt) {
  if (q.cogido) return;
  if (q.anda) { const dx = q.anda.x - q.x, dz = q.anda.z - q.z, d = Math.hypot(dx, dz), v = 0.42 * q.yo.alto * dt, x = q.x + dx / d * v, z = q.z + dz / d * v; if (d <= v || t > q.anda.hasta || !L.libre(x, z, estorban(q), 0.02)) { q.anda = null; posar('quieto', Infinity, q); q.giraA = aTi(q); } else { q.x = x; q.z = z; q.giraA = Math.atan2(dx, dz); } return; }
  if (t < q.luego || musica || ingravido || q.postura !== 'quieto') return; q.luego = t + 5 + Math.random() * 8; const k = Math.random(), otro = () => { const l = gente.filter((o) => o !== q); return l.length && Math.random() < 0.5 ? de(l) : null; };
  if (k < 0.3 && !gente.some((o) => t < o.dicho.hasta)) { decir(de(FRASES.salon), 2.8, q); q.mira = otro(); } else if (k < 0.45) { posar(de(['contento', 'saluda']), 1.8, q); q.mira = null; }
  else if (q.asiento) { q.mira = otro(); if (k > 0.85) { const { m } = q.asiento, x = m.x + Math.sin(m.giro) * (m.r + 0.35), z = m.z + Math.cos(m.giro) * (m.r + 0.35); if (L.libre(x, z, estorban(q), 0.05)) { levantar(q); q.x = x; q.z = z; } } }
  else for (let i = 0; i < 14; i++) { const p = { x: (Math.random() - 0.5) * 5, z: S.FONDO + 0.5 + Math.random() * 3.6 }; if (Math.hypot(p.x - q.x, p.z - q.z) < 0.6 || !L.caminoLibre(q, p, estorban(q))) continue; q.anda = { ...p, hasta: t + 14 }; q.mira = null; posar('anda', Infinity, q); break; }
}
const suelo = new THREE.Plane(V(0, 1, 0), 0), marca = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.25, 36).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd45e, transparent: true, opacity: 0.9 })); marca.visible = false; marca.position.y = 0.035; L.salon.add(marca); const marcar = (x, z) => { marca.visible = true; marca.position.x = x; marca.position.z = z; };
// Punto del suelo (o de un plano a la altura y) que señala el rayo. Con fuera, también vale señalar más allá de las paredes
function enSuelo(y = 0, fuera = false) { suelo.setFromNormalAndCoplanarPoint(V(0, 1, 0), todo.localToWorld(V(0, y, 0))); const p = rayo.ray.intersectPlane(suelo, V()); if (!p) return null; const d = p.distanceTo(rayo.ray.origin); todo.worldToLocal(p); if (fuera) return { x: p.x, z: p.z, d: Math.min(d, 5) }; return Math.abs(p.x) < S.LADO + 0.3 && p.z > S.FONDO - 0.3 && p.z < S.CERCA + 0.3 ? { x: corta(p.x, -S.LADO + 0.3, S.LADO - 0.3), z: corta(p.z, S.FONDO + 0.3, S.CERCA - 0.3), d } : null; }
// Qué hay en el rayo: alguien, un mueble o el suelo
function enSalon(menos = null) { const l = rayo.intersectObjects([...gente.filter((q) => q.per && q !== menos).map((q) => q.bulto), ...L.muebles.map((m) => m.bulto)], false)[0], s = enSuelo(); if (l && (!s || l.distance < s.d)) return { quien: l.object.userData.persona, mueble: l.object.userData.mueble, d: l.distance, p: todo.worldToLocal(l.point.clone()) }; return s ? { suelo: s, d: s.d } : null; }
// Llevar a alguien o un mueble con el rayo; devuelve lo largo que es
function arrastrar(h, dt) {
  const a = h.lleva, k = 1 - Math.exp(-dt * 14); lanzarRayo(h);
  if (a.quien) {
    const q = a.quien, e = enSalon(q); a.asiento = null; if (e?.mueble) { let d0 = 9; for (const s of e.mueble.asientos) if (!s.de) { const d = L.enAsiento(e.mueble, s, v2).distanceTo(todo.localToWorld(v3.copy(e.p))); if (d < d0) { d0 = d; a.asiento = { m: e.mueble, a: s }; } } }
    const p = a.asiento ? todo.worldToLocal(L.enAsiento(a.asiento.m, a.asiento.a, v2)) : e?.suelo || e?.p || enSuelo(0, true); if (p) { q.x += (corta(p.x, -S.LADO + 0.35, S.LADO - 0.35) - q.x) * k; q.z += (corta(p.z, S.FONDO + 0.35, S.CERCA - 0.35) - q.z) * k; } q.giraA = aTi(q); return e?.d || 2;
  }
  const s = enSuelo(a.y, true), m = a.mueble; if (s) { const x = s.x + a.dx - m.x, z = s.z + a.dz - m.z; if (a.movido || Math.hypot(x, z) > 0.06) { a.movido = true; L.llevarMueble(m, m.x + x * k, m.z + z * k); } }
  const pal = h.fuente?.gamepad?.axes; if (pal && Math.abs(pal[2] || 0) > 0.4) { a.movido = true; m.giraA -= pal[2] * dt * 2.2; } return s?.d || 2;
}
const lanzarRayo = (h) => { const m = mandos.find((x) => x.fuente && manos[ladoDe[x.fuente.handedness]] === h); if (m) lanzar(m); };
function soltarEn(h) {
  const a = h.lleva; h.lleva = null; if (a.quien) { const q = a.quien; if (!a.lejos) { gesto(q); return; } q.cogido = false; if (a.asiento && !a.asiento.a.de) { sentar(q, a.asiento); decir(de(FRASES.sienta), 2.4, q); } else ponerEnPie(q, q.x, q.z); son.pone(); q.luego = t + 8; posar(base(), Infinity, q); return; }
  const m = a.mueble; son.toque(); if (!a.movido) { if (m.id === 'tocadiscos') ponerMusica(!musica); else if (m.id === 'lampara') { casa.luz = L.LUCES[(L.LUCES.indexOf(casa.luz) + 1) % L.LUCES.length]; L.alumbrar(casa.luz); } else m.giraA += PI / 4; }
  for (const q of gente) if (q.per && !q.asiento && !q.cogido && Math.hypot(q.x - m.x, q.z - m.z) < m.r + 0.1) ponerEnPie(q, q.x, q.z); guardar(); refrescar();
}

// ---------- Manos ----------
const modelos = [new Mano('left'), new Mano('right')], ladoDe = { left: 0, right: 1 }; modelos.forEach((m) => escena.add(m.raiz));
const manos = [0, 1].map((i) => { const r = rotulo(520, 130, 0.2); r.malla.visible = false; r.malla.renderOrder = 25; r.malla.material.depthTest = false; todo.add(r.malla); return { i, viva: false, pinza: V(), lleva: null, cierra: false, fuente: null, barra: null, control: null, dedo: null, rotulo: r, zona: null, cogida: 0, pegada: false }; });
const mandos = [0, 1].map((i) => {
  const m = { ctrl: xr.getController(i), agarre: xr.getControllerGrip(i), dedos: xr.getHand(i), fuente: null, sel: false }, h = () => manos[ladoDe[m.fuente?.handedness]]; escena.add(m.ctrl, m.agarre, m.dedos);
  m.raya = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 1, 6).translate(0, 0.5, 0).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x7a3fd0, transparent: true, opacity: 0.75 })); m.raya.visible = false; m.ctrl.add(m.raya);
  m.ctrl.addEventListener('connected', (e) => { m.fuente = e.data; m.sel = false; }); m.ctrl.addEventListener('disconnected', () => { const x = h(); if (x) soltarTodo(x); m.fuente = null; m.sel = false; m.raya.visible = false; });
  const baja = () => { arrancar(); m.sel = true; const x = h(); if (x) apretar(m, x); }, sube = () => { m.sel = false; const x = h(); if (x) aflojar(m, x); };
  m.ctrl.addEventListener('selectstart', baja); m.ctrl.addEventListener('selectend', sube); m.ctrl.addEventListener('squeezestart', baja); m.ctrl.addEventListener('squeezeend', sube); return m;
});
const vibra = (h, f = 0.4, ms = 30) => h?.fuente?.gamepad?.hapticActuators?.[0]?.pulse?.(f, ms)?.catch?.(() => {});
function lanzar(m) { m.ctrl.getWorldPosition(v1); v2.set(0, 0, -1).applyQuaternion(m.ctrl.getWorldQuaternion(q1)); rayo.set(v1, v2); }
const sitioDe = (o, c, r) => o.localToWorld(r.copy(c)), esf = new THREE.Sphere();
// Dónde corta el rayo a un panel, en sus píxeles
function rayoPanel(w) { const p = w.r.malla; plano.setFromNormalAndCoplanarPoint(v3.set(0, 0, 1).applyQuaternion(p.getWorldQuaternion(q2)), p.getWorldPosition(punto)); return rayo.ray.intersectPlane(plano, punto) ? enPixeles(p.worldToLocal(v2.copy(punto)), w) : null; }
// Lo que hay cerca de la mano o, si no, lo primero que toca el rayo
function buscar(m, h) {
  let mejor = null, d0 = 1; todo.localToWorld(v3.copy(h.pinza)); const enTaller = lugar === 'taller', lista = enTaller ? cosas.filter((c) => !c.de && c.sale > 0.7) : []; for (const c of lista) { const d = sitioDe(c.g, c.centro, esf.center).distanceTo(v3) / (c.radio + 0.03); if (d < d0) { d0 = d; mejor = { cosa: c }; } } if (enTaller && sitioDe(S.barra, S.BARRA.centro, esf.center).distanceTo(v3) < 0.12) mejor = { barra: true }; if (mejor) return mejor;
  lanzar(m); let dist = 6; for (const w of pintores) { if (!visible(w.r.malla)) continue; const x = rayoPanel(w); if (x && v3.dot(rayo.ray.direction) < 0 && dentroDe(x, w)) return { panel: x, w, control: controlEn(x, w), d: punto.distanceTo(rayo.ray.origin) }; }
  if (!enTaller) return enSalon();
  const toca = (c, r) => { esf.radius = r; return rayo.ray.intersectSphere(esf, punto) ? punto.distanceTo(rayo.ray.origin) : Infinity; };
  for (const c of lista) { sitioDe(c.g, c.centro, esf.center); const d = toca(c, c.radio * (c.tipo === 'bola' ? 1.15 : 1)); if (d < dist) { dist = d; mejor = { cosa: c, d }; } } sitioDe(S.barra, S.BARRA.centro, esf.center); { const d = toca(null, S.BARRA.radio); if (d < dist) { dist = d; mejor = { barra: true, d }; } }
  if (!mejor) { const z = zonaEnRayo(); if (z) mejor = { persona: true, d: z.d }; } return mejor;
}
function apretar(m, h) {
  if (h.lleva) { if (!h.lleva.salon) { h.pegada = false; h.cogida = -9; } return; } if (h.barra || h.control) return; const o = buscar(m, h); if (!o || !act?.per) return;
  if (o.cosa) { const c = o.cosa; h.lleva = c; c.de = h; h.cogida = t; h.pegada = false; c.g.updateWorldMatrix(true, false); todo.attach(c.g); son.coge(); vibra(h); }
  else if (o.barra) { h.barra = { y: h.pinza.y, alto: act.yo.alto, lejos: o.d || 0, m }; if (o.d) { lanzar(m); h.barra.dir = rayo.ray.direction.y; } son.coge(); vibra(h); }
  else if (o.control) { vibra(h); if (o.control.tipo === 'desliza') h.control = { c: o.control, w: o.w }; pulsar(o.control, o.panel.x); }
  else if (o.quien || o.mueble) { if (manos.some((x) => x.lleva?.salon && (o.quien ? x.lleva.quien === o.quien : x.lleva.mueble === o.mueble))) return; vibra(h); son.coge(); h.cogida = t; h.lleva = { salon: true, quien: o.quien, mueble: o.quien ? null : o.mueble }; if (o.mueble) Object.assign(h.lleva, { y: o.p.y, dx: o.mueble.x - o.p.x, dz: o.mueble.z - o.p.z }); if (o.quien?.anda) { o.quien.anda = null; posar('quieto', Infinity, o.quien); } }
  else if (o.suelo) h.salta = true;
  else if (o.persona) { vibra(h); if (!ocupado()) hacer(de(['saluda', 'sorpresa'])); }
}
function aflojar(m, h) {
  if (h.barra) { h.barra = null; decir(`Mido ${alto2(act.yo.alto)}`); return; } if (h.control) { h.control = null; return; } if (h.salta) { h.salta = false; lanzar(m); const e = lugar === 'salon' && enSalon(); if (e?.suelo) { irPunto(e.suelo.x, e.suelo.z); son.toque(); vibra(h); } return; } const c = h.lleva; if (!c || h.pegada) return; if (c.salon) { soltarEn(h); return; }
  if (c.tipo !== 'bola') { h.lleva = null; volar(c, 'persona'); return; } if (h.zona) { const z = h.zona; h.lleva = null; volar(c, z); return; }
  if (t - h.cogida < 0.4) { h.pegada = true; return; } h.lleva = null; volar(c, 'casa'); son.vuelve(); // un toque corto deja la bola en la mano
}
function soltarTodo(h) { h.barra = h.control = h.dedo = null; h.pegada = h.salta = false; h.zona = null; if (h.lleva?.salon) { const q = h.lleva.quien; h.lleva = null; if (q?.cogido) { q.cogido = false; ponerEnPie(q, q.x, q.z); posar(base(), Infinity, q); } } else if (h.lleva) { const c = h.lleva; h.lleva = null; volar(c, 'casa'); } }
const alto2 = (a) => a.toFixed(2).replace('.', ',') + ' m';

// ---------- Cosas en el aire ----------
const META_Y = { pelo: 0.93, piel: 0.86, gafas: 0.88, ropa: 0.68, tela: 0.66, tela2: 0.6, pantalon: 0.36, zapato: 0.05 };
function volar(c, a) { c.va = { a, t: 0, de: c.g.position.clone(), giro: c.g.quaternion.clone() }; }
function moverCosas(dt) {
  for (const c of cosas) {
    if (c.va) {
      const w = c.va; w.t += dt / (w.a === 'casa' ? 0.35 : 0.42); const k = suave(w.t, 0, 1);
      if (w.a === 'casa') { c.casa.localToWorld(v1.copy(c.sitio)); todo.worldToLocal(v1); c.g.position.lerpVectors(w.de, v1, k); } else { v1.copy(CENTRO).y += META_Y[w.a === 'persona' ? c.tipo : w.a] * act.yo.alto; c.g.position.lerpVectors(w.de, v1, k).y += Math.sin(k * PI) * 0.16; }
      const e = w.a === 'casa' ? 1 : c.tipo === 'bola' ? 1 - 0.4 * k : 1 + 0.25 * k; c.g.scale.setScalar(e);
      if (w.t >= 1) { c.va = null; c.de = null; c.casa.add(c.g); c.g.position.copy(c.sitio); c.g.quaternion.copy(c.giro); if (w.a !== 'casa') { c.sale = 0; usar(c, w.a); } }
    } else if (!c.de) { c.sale = Math.min(1, c.sale + dt * 1.6); c.sobre += ((c.mira ? 1 : 0) - c.sobre) * Math.min(1, dt * 14); c.g.scale.setScalar(suave(c.sale, 0.3, 1) * (1 + 0.14 * c.sobre)); if (c.tipo === 'bola') c.g.position.y = c.sitio.y + c.sobre * 0.012 + (c.mira ? Math.abs(Math.sin(t * 8)) * 0.012 : 0); c.g.visible = c.sale > 0.3; }
    c.mira = false;
  }
}
function usar(c, a) { if (c.tipo === 'pelo') poner('pelo', c.id); else if (c.tipo === 'ropa') { [act.yo.colores.tela, act.yo.colores.tela2] = c.colores; Per.tenir(act.per, 'tela', c.colores[0], true); Per.tenir(act.per, 'tela2', c.colores[1], true); poner('ropa', c.id); } else if (c.tipo === 'gafas') { quitar('gafas', !act.yo.gafas); son.pone(); decir(act.yo.gafas ? '¡Ahora veo mejor!' : '¡Fuera gafas!'); } else pintar(a, c.id); }

function pinzaDe(mo, r) { const h = mo.huesos; if (!h) return r; return r.copy(h['index-finger-tip'].position).add(h['middle-finger-tip'].position).multiplyScalar(0.5).add(h['thumb-tip'].position).multiplyScalar(0.5); }
let resalta = null;
function leerManos(dt) {
  manos.forEach((h) => { h.viva = false; h.rotulo.malla.visible = false; }); modelos.forEach((m) => { m.raiz.visible = false; }); let encima = null; resalta = null; marca.visible = false;
  for (const m of mandos) {
    m.raya.visible = false; const i = ladoDe[m.fuente?.handedness]; if (i === undefined) continue; const h = manos[i], mo = modelos[i]; h.fuente = m.fuente;
    if (m.fuente.hand) { const J = m.dedos.joints; if (!m.dedos.visible || !J.wrist || !J['index-finger-tip'] || !J['thumb-tip']) continue; mo.raiz.visible = true; mo.seguir(J); v1.copy(J['index-finger-tip'].position).lerp(J['thumb-tip'].position, 0.5); }
    else { if (!m.agarre.visible) continue; mo.raiz.visible = true; m.agarre.getWorldQuaternion(q1); v2.set(0, 0.01, 0.06).applyQuaternion(m.ctrl.getWorldQuaternion(q1)).add(m.agarre.getWorldPosition(v1)); mo.postura(h.lleva || h.barra ? 'bola' : m.sel ? 'punyo' : 'senyala', v2, q1, dt); pinzaDe(mo, v1); }
    h.viva = true; h.pinza.copy(todo.worldToLocal(v1)); if (!act?.per) continue; const rotula = (x, p, y) => { h.rotulo.escribir(x, (g, w, al) => bocadillo(g, w, al, x, { tam: 58, fondo: '#ffc93d', tinta: '#1a1226' })); h.rotulo.malla.visible = true; h.rotulo.malla.position.copy(p).y += y; h.rotulo.malla.lookAt(todo.localToWorld(v2.copy(cabeza))); };
    if (h.lleva?.salon) {
      const a = h.lleva, q = a.quien; if (q && !a.lejos && t - h.cogida > 0.35) { a.lejos = true; levantar(q); q.cogido = true; posar('cogido', Infinity, q); decir(de(FRASES.coge), 1.8, q); }
      m.raya.visible = true; m.raya.scale.z = q && !a.lejos ? 0.7 : arrastrar(h, dt); if (q && a.lejos) { rotula(a.asiento ? 'Suelta y se sienta' : 'Suelta donde quieras', h.pinza, 0.13); if (!a.asiento) marcar(q.x, q.z); } else if (a.movido) rotula('Suelta donde quieras', h.pinza, 0.13); continue;
    }
    if (h.lleva) {
      const c = h.lleva, k = 1 - Math.exp(-dt * 16); v3.copy(h.pinza); if (c.tipo !== 'bola') v3.sub(v1.copy(c.centro).multiplyScalar(0.6)); c.g.position.lerp(v3, k); c.g.scale.setScalar(1); q2.setFromEuler(new THREE.Euler(0, Math.atan2(cabeza.x - h.pinza.x, cabeza.z - h.pinza.z), 0)); c.g.quaternion.slerp(q2, k);
      if (c.tipo === 'bola') { h.zona = zonaCerca(h.pinza); if (!h.zona) { lanzar(m); const z = zonaEnRayo(); if (z) { h.zona = z.zona; m.raya.visible = true; m.raya.scale.z = z.d; } else { m.raya.visible = true; m.raya.scale.z = 0.5; } } if (h.zona) resalta = h.zona; rotula(h.zona ? NOMBRES[h.zona] : '¿Qué pinto?', h.pinza, 0.11); } else rotula(c.nombre, h.pinza, 0.2);
      continue;
    }
    if (h.barra) { const b = h.barra; let y = h.pinza.y - b.y; if (b.lejos) { lanzar(m); y += (rayo.ray.direction.y - b.dir) * b.lejos; } const a = corta(b.alto + y, 0.9, 2); if (Math.abs(a - act.yo.alto) > 0.002) { act.yo.alto = a; guardar(); } continue; }
    if (h.control) { lanzar(m); const x = rayoPanel(h.control.w); if (x) { m.raya.visible = true; m.raya.scale.z = punto.distanceTo(rayo.ray.origin); deslizar(h.control.c, x.x); } encima = h.control.c; continue; }
    // tocar el panel con la punta del dedo
    let tocando = false; for (const w of pintores) {
      if (!visible(w.r.malla)) continue; w.r.malla.worldToLocal(v1.copy(mo.punta)); const x = enPixeles(v1, w), z = Math.abs(v1.z), toca = z < 0.022; if (!dentroDe(x, w) || z > 0.09) continue; tocando = true; if (z > 0.03) { h.dedo = null; h.toca = false; } encima = h.dedo || controlEn(x, w);
      if (toca && !h.toca) { h.toca = true; if (encima) { const c = encima; vibra(h); if (c.tipo === 'desliza') h.dedo = c; pulsar(c, x.x); } } else if (toca && h.dedo) deslizar(h.dedo, x.x); break;
    } if (tocando) continue; h.toca = false; h.dedo = null;
    if (lugar === 'salon') for (const q of gente) if (!q.cogido && t > q.roce) { q.per.H.cabeza.getWorldPosition(v1); if (v1.distanceTo(todo.localToWorld(v2.copy(h.pinza))) < 0.16 * q.yo.alto) { q.roce = t + 4; vibra(h); decir(de(FRASES.roce), 1.8, q); if (!musica && !ingravido) { q.anda = null; posar('contento', 1.4, q); } } }
    const o = buscar(m, h); if (o?.cosa) { o.cosa.mira = true; if (o.cosa.tipo !== 'bola') { sitioDe(o.cosa.g, o.cosa.centro, v1); todo.worldToLocal(v1); rotula(o.cosa.nombre, v1.clone(), o.cosa.tipo === 'ropa' ? 0.42 : 0.2); } } if (o?.control) encima = o.control; barraSobre = Math.max(barraSobre, o?.barra ? 1 : 0); if (o?.suelo) marcar(o.suelo.x, o.suelo.z);
    if (o?.quien) rotula(o.quien.yo.nombre, o.quien.globo.malla.visible ? h.pinza : v3.set(o.quien.x, o.quien.alta || 1.6, o.quien.z).clone(), 0.13); if (o?.mueble) rotula({ tocadiscos: musica ? 'Quitar música' : 'Poner música', lampara: 'Cambiar la luz' }[o.mueble.id] || 'Mover o girar', h.pinza, 0.13);
    if (o?.barra) rotula('Altura', S.barra.getWorldPosition(v1) && todo.worldToLocal(v1).clone(), 0.14);
    m.raya.visible = !(o && !o.d); m.raya.scale.z = o?.d || 0.7;
  }
  manos.forEach((h) => { if (!h.viva) soltarTodo(h); }); if (encima !== encimaDe) { encimaDe = encima; } pintarPanel();
}
let barraSobre = 0;
const medida = rotulo(420, 130, 0.24); S.barra.add(medida.malla); medida.malla.position.set(0.13, 0.1, 0.05);

// ---------- Un paso ----------
function pasoPersona(q, dt) {
  const { yo, per } = q, k = 1 - Math.exp(-dt * 14); if (t > q.hasta) posar(lugar === 'salon' ? base() : 'quieto', Infinity, q); q.escala += (yo.alto / Per.ALTO - q.escala) * k; per.raiz.scale.setScalar(q.escala); per.raiz.position.y = Per.SUELO * q.escala; let asiento = 0;
  if (lugar === 'salon') {
    vivir(q, dt); let y = 0; if (q.asiento) { const { m, a } = q.asiento; todo.worldToLocal(L.enAsiento(m, a, v1)); q.x += (v1.x - q.x) * k; q.z += (v1.z - q.z) * k; y = v1.y - a.alto; q.giraA = m.giro; asiento = a.alto / q.escala; }
    q.giro += Math.atan2(Math.sin(q.giraA - q.giro), Math.cos(q.giraA - q.giro)) * (1 - Math.exp(-dt * 8)); q.g.position.set(q.x, y, q.z); q.g.rotation.y = q.giro; q.bulto.scale.setScalar(q.escala); q.bulto.position.y = (asiento ? asiento + 26 : 56) * q.escala; q.sombra.visible = !q.asiento;
  } else q.sombra.visible = true;
  q.g.updateMatrixWorld(true); const o = lugar === 'salon' && gente.includes(q.mira) ? q.mira : null; if (o) o.per.H.cabeza.getWorldPosition(v3); else todo.localToWorld(v3.copy(cabeza)); const u = per.material.userData.u; u.resalta.value = q === act && resalta ? Per.ZONA[resalta] : -1; u.brillo.value = 0.22 + 0.18 * Math.sin(t * 9);
  Per.mover(per, t, dt, { postura: q.postura, desde: q.desde, mira: v3.clone(), habla: t < q.dicho.habla, asiento }); const sube = Math.max(0, per.pose.sube) * q.escala; q.sombra.scale.setScalar(yo.alto / 1.62 * (1 + sube * 0.6)); q.sombra.material.opacity = 1 - Math.min(0.7, sube * 1.6);
  per.H.cabeza.getWorldPosition(v1); todo.worldToLocal(v1); q.alta = v1.y + 22 * q.escala; const m = q.globo.malla; m.visible = t < q.dicho.hasta; if (m.visible) { m.position.set(v1.x, q.alta + 0.16, v1.z + 0.08); m.lookAt(todo.localToWorld(v1.copy(cabeza))); }
}
function paso(dt) {
  t += dt; if (xr.isPresenting) leerManos(dt); if (guardarEn && t > guardarEn) guardarYa(); if (!act?.per) return; if (seguro && t > seguro) { seguro = 0; refrescar(); }
  if (lugar === 'salon') { aire += ((ingravido ? 1 : 0) - aire) * (1 - Math.exp(-dt * 1.6)); L.moverMuebles(t, dt, aire, musica); for (const q of gente) pasoPersona(q, dt); }
  else { pasoPersona(act, dt); bultos.scale.setScalar(act.escala); bultos.position.y = act.per.raiz.position.y; moverCosas(dt); S.barra.position.y = act.escala * Per.ALTO; barraSobre *= Math.exp(-dt * 8); S.barra.scale.setScalar(1 + barraSobre * 0.05); const a = alto2(act.yo.alto); medida.escribir(a, (g, w, h) => bocadillo(g, w, h, a, { tam: 64, fondo: '#ff7a5c', tinta: '#fff' })); }
  moverChispas(dt); if (lugar === 'salon' ? musica : act.postura === 'baila') { const s = 60 / 120 / 4; relojM += dt; while (pasoM * s < relojM + 0.12) { if (pasoM * s > relojM - 0.2) pasoMusica(pasoM, pasoM * s - relojM, 1, s); pasoM++; } }
}

// ---------- Sin gafas: los botones de la página ----------
const PESTANAS = { pelo: 'Pelo', ropa: 'Ropa', color: 'Color', cara: 'Cara', juega: 'Juega' }, ZONAS = { pelo: 'Pelo', piel: 'Piel', tela: 'Ropa', tela2: 'Detalles', pantalon: 'Pantalón', zapato: 'Zapatos', iris: 'Ojos' }; let abierta = 'pelo', zonaWeb = 'pelo';
const boton = (x, si, f) => { const b = document.createElement('button'); b.textContent = x; b.setAttribute('aria-pressed', String(!!si)); b.addEventListener('click', f); return b; }, fila = (...l) => { const d = document.createElement('div'); d.className = 'grupo'; d.append(...l); return d; };
function hoja() {
  const enCasaYa = lugar === 'salon'; $('#quien').replaceChildren(boton(enCasaYa ? 'Volver al taller' : 'Ir al salón', true, () => irA(enCasaYa ? 'taller' : 'salon')), ...(enCasaYa ? [] : gente.map((q) => boton(q.yo.nombre, q === act, () => elegir(q)))), ...(gente.length < MAX && !enCasaYa ? [boton(creando ? '…' : '+ Otro', false, crearOtro)] : [])); $('#pestanas').hidden = enCasaYa;
  if (enCasaYa) { $('#hoja').replaceChildren(fila(boton('Música', musica, () => enCasa({ tipo: 'musica' })), boton('Sin gravedad', ingravido, () => enCasa({ tipo: 'aire' })), boton('Saludad', false, () => todos('saluda')), boton('Sentaos', false, () => todos('sienta'))), fila(...L.VISTAS.map(([k, n]) => boton(n, casa.vista === k, () => enCasa({ tipo: 'vista', k })))), fila(...L.LUCES.map((c, i) => { const b = boton('', casa.luz === c, () => enCasa({ tipo: 'luz', c })); b.className = 'muestra'; b.style.background = hex(c); b.setAttribute('aria-label', 'Luz ' + (i + 1)); return b; }))); return; }
  $('#pestanas').replaceChildren(...Object.entries(PESTANAS).map(([k, n]) => boton(n, k === abierta, () => { abierta = k; hoja(); }))); const h = $('#hoja');
  if (abierta === 'pelo') h.replaceChildren(fila(...S.PELOS.map(([k, n]) => boton(n, act.yo.pelo === k, () => poner('pelo', k)))));
  else if (abierta === 'ropa') h.replaceChildren(fila(...S.ROPAS.map(([k, n]) => boton(n, act.yo.ropa === k, () => poner('ropa', k)))));
  else if (abierta === 'color') { const l = zonaWeb === 'piel' ? PIELES.map((c, i) => ['tono ' + (i + 1), c]) : zonaWeb === 'iris' ? IRIS.map((c, i) => ['tono ' + (i + 1), c]) : S.COLORES; h.replaceChildren(fila(...Object.entries(ZONAS).map(([k, n]) => boton(n, zonaWeb === k, () => { zonaWeb = k; hoja(); }))), fila(...l.map(([n, c]) => { const b = boton('', act.yo.colores[zonaWeb] === c, () => pintar(zonaWeb, c)); b.className = 'muestra'; b.style.background = hex(c); b.setAttribute('aria-label', n); return b; }))); }
  else if (abierta === 'cara') h.replaceChildren(...[...DESLIZA, ['alto', 'Altura']].map(([k, n]) => { const l = document.createElement('label'), e = document.createElement('input'); e.type = 'range'; e.min = k === 'alto' ? 0.9 : 0; e.max = k === 'alto' ? 2 : 1; e.step = 0.01; e.value = act.yo[k]; e.addEventListener('input', () => { arrancar(); if (k === 'alto') { act.yo.alto = +e.value; guardar(); } else ajustar(k, +e.value); }); l.append(n, e); return l; }), fila(boton('Pestañas', act.yo.pestanas, () => quitar('pestanas', !act.yo.pestanas)), boton('Gafas', act.yo.gafas, () => quitar('gafas', !act.yo.gafas))));
  else h.replaceChildren(fila(...[['saluda', 'Saluda'], ['baila', 'Baila'], ['flota', 'Flota'], ['sorpresa', 'Susto']].map(([k, n]) => boton(n, false, () => hacer(k))), boton('Al azar', false, azar), ...(gente.length > 1 ? [boton(t < seguro ? '¿Seguro? Toca otra vez' : `Quitar a ${act.yo.nombre}`, false, quitarlo)] : [])));
}
function refrescar() { pintarPanel(); if (!xr.isPresenting && document.body.classList.contains('jugando') && document.activeElement?.type !== 'range') hoja(); }
let arrastra = null; renderer.domElement.addEventListener('pointerdown', (e) => { arrastra = { x: e.clientX, x0: e.clientX }; });
addEventListener('pointermove', (e) => { if (!arrastra || xr.isPresenting || !act) return; gira += (e.clientX - arrastra.x) * (lugar === 'salon' ? -0.004 : 0.01); arrastra.x = e.clientX; if (lugar === 'taller') act.g.rotation.y = gira; else gira = corta(gira, -0.9, 0.9); });
addEventListener('pointerup', (e) => { const a = arrastra; arrastra = null; if (!a || xr.isPresenting || lugar !== 'salon' || Math.abs(e.clientX - a.x0) > 8) return; arrancar(); rayo.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camara); const o = enSalon(); if (o?.quien) gesto(o.quien); else if (o?.mueble) soltarEn({ lleva: { mueble: o.mueble } }); });

// ---------- Bucle, gafas y pantalla ----------
let ultimo = 0, colocar = 0, lento = 0;
function calibrar(pose) { const { position: p, orientation: o } = pose.transform; q1.copy(o); v1.set(0, 0, -1).applyQuaternion(q1).setY(0).normalize(); todo.rotation.y = Math.atan2(-v1.x, -v1.z); todo.position.set(p.x, 0, p.z); cabeza.set(0, p.y, 0); alcance.position.y = corta(p.y - 0.62, 0.45, 1.25); todo.updateMatrixWorld(true); encarar(p.y); if (lugar === 'salon') irPunto(0, 1.35); }
function encarar(ojos) { for (const w of pintores) if (w.r.malla.parent === alcance) w.r.malla.lookAt(todo.localToWorld(v1.set(0, ojos, 0))); }
function mirar() { const alta = camara.aspect < 1, juega = document.body.classList.contains('jugando'); if (alta) { const z = juega ? 1.75 : 1.5; camara.position.set(0, 1.25, z - 0.2); camara.lookAt(0, juega ? 0.36 : 0.55, -1.3); } else { camara.position.set(0, 1.5, juega ? 0.75 : 0.9); camara.lookAt(0, juega ? 0.78 : 0.95, -1.3); } if (lugar === 'salon') { const d = alta ? 3.9 : 3.4; camara.position.set(Math.sin(gira) * d * 0.7, alta ? 1.9 : 1.55, -1.5 + Math.cos(gira) * d); camara.lookAt(0, alta ? 0.05 : 0.75, -1.5); } const fov = !alta ? 58 : lugar === 'salon' ? 74 : 62; if (camara.fov !== fov) { camara.fov = fov; camara.updateProjectionMatrix(); } camara.updateMatrixWorld(); cabeza.set(camara.position.x, camara.position.y, camara.position.z); alcance.visible = tablero.visible = false; }
ponerVuelta(escena, renderer, [-0.44, 0.08, -0.26]); // arriba, para no estorbar al panel de la izquierda
renderer.setAnimationLoop((now, cuadro) => {
  const dt = corta((now - ultimo) / 1000 || 0.016, 0.001, 0.05); ultimo = now;
  if (xr.isPresenting && cuadro) { const pose = cuadro.getViewerPose(xr.getReferenceSpace()); if (!pose) return; if (colocar && !--colocar) calibrar(pose); todo.worldToLocal(cabeza.copy(pose.transform.position)); lento += ((dt > 0.0175 && dt < 0.05 ? 1 : 0) - lento) * Math.min(1, dt / 2.5); if (lento > 0.5) xr.setFoveation(1); } else { if (document.hidden) return; mirar(); }
  if (!window.prueba?.parado) paso(dt); renderer.render(escena, camara);
});
function medir() { if (xr.isPresenting) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(innerWidth, innerHeight); camara.aspect = innerWidth / innerHeight; camara.updateProjectionMatrix(); mirar(); } addEventListener('resize', medir); medir();
$('#aqui').addEventListener('click', () => { arrancar(); document.body.classList.add('jugando'); hoja(); if (act?.per) hacer('saluda'); });
const salir = () => { document.body.classList.remove('jugando'); if (act?.per) { irA('taller'); posar('quieto'); } modelos.forEach((m) => { m.raiz.visible = false; }); }; $('#salir').addEventListener('click', salir);
const entrar = $('#gafas'), sin = (x) => { $('#sin').hidden = false; if (x) $('#sin').textContent = x; }; if (navigator.xr?.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then((si) => { if (si) entrar.hidden = false; else sin(); }).catch(() => sin()); else sin();
entrar.addEventListener('click', async () => {
  arrancar(); entrar.disabled = true; try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] }); await Promise.allSettled(['700', '800'].map((w) => document.fonts.load(w + ' 40px "Bricolage Grotesque"')));
    s.addEventListener('end', () => { colocar = 0; manos.forEach(soltarTodo); manos.forEach((h) => { h.rotulo.malla.visible = false; }); todo.position.set(0, 0, 0); todo.rotation.y = 0; todo.updateMatrixWorld(true); salir(); mandos.forEach((m) => { m.fuente = null; m.raya.visible = false; }); entrar.disabled = false; guardarYa(); setTimeout(medir, 100); }); s.addEventListener('visibilitychange', () => { if (s.visibilityState !== 'visible') { manos.forEach(soltarTodo); guardarYa(); pausarSonido(true); } else pausarSonido(false); });
    salir(); gira = 0; if (act) act.g.rotation.y = 0; colocar = 12; await xr.setSession(s); alcance.visible = tablero.visible = true; xr.getReferenceSpace().addEventListener('reset', () => { colocar = 5; }); setTimeout(() => { if (act?.per) hacer('saluda'); }, 900);
  } catch (e) { console.warn(e); entrar.disabled = false; sin('No he podido entrar en las gafas. Prueba otra vez.'); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) guardarYa(); if (!xr.isPresenting) pausarSonido(document.hidden); });
volumenMusica(0.4);
const listo = (async () => {
  await Promise.all([S.llenar(), document.fonts.load('700 40px "Bricolage Grotesque"').catch(() => {})]); const l = await Promise.all(fichas.map((f, i) => construir(nuevo(repasar({ ...f, nombre: typeof f?.nombre === 'string' ? f.nombre.slice(0, 14) : NOMBRES_G[i] })))));
  gente.push(...l); elegir(gente[guardado.cual] || gente[0], false); if (S.faltan) sin('Algunas cosas no se han descargado. Recarga la página para tenerlas todas.');
})().catch((e) => { console.warn(e); sin('No se ha podido cargar el personaje. Mira la conexión y recarga la página.'); });
if (new URLSearchParams(location.search).has('prueba')) window.prueba = { parado: false, listo, S, L, Per, THREE, renderer, escena, camara, todo, alcance, tablero, cabeza, manos, mandos, modelos, cosas, controles, pintores, panel, AN, AL, MET, paso, posar, hacer, poner, pintar, azar, irA, enCasa, todos, crearOtro, elegir, sentar, gente, casa, xr, get yo() { return act.yo; }, get per() { return act.per; }, get act() { return act; }, get postura() { return act.postura; }, get dicho() { return act.dicho; }, get lugar() { return lugar; }, get musica() { return musica; }, get aire() { return aire; } };
