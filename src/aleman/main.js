// El pueblo alemán: el hilo de la partida, las voces, lo que se guarda, los paneles, la página y las manos.
// Las reglas de los juegos están en juegos.js, las palabras en palabras.js y los sitios en sitios.js.
import '@fontsource/bricolage-grotesque/700.css'; import '@fontsource/bricolage-grotesque/800.css'; import '@fontsource/instrument-sans/400.css'; import '@fontsource/instrument-sans/600.css'; import '../persecucion/estilo.css'; import '../consulta/estilo.css'; import './estilo.css';
import { THREE, V, PI, LETRA, ART, renderer, xr, escena, camara, todo, alcance, ir } from './sitios.js';
import { crearJuegos, JUEGOS, baraja } from './juegos.js';
import { rotulo } from '../persecucion/piezas.js';
import { ponerVuelta } from '../vuelta.js';
import { Mano } from '../manos.js';
import { arrancar, audio, pausar, son } from '../fitness/musica.js';
const $ = (s) => document.querySelector(s), corta = THREE.MathUtils.clamp; $('#escena').append(renderer.domElement);
let t = 0; const cabeza = V(0, 1.6, 0), v1 = V(), v2 = V(), v3 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();

// ---------- Lo que se guarda: estrellas, días que has jugado y lo que hay que repasar ----------
const guardado = (() => { try { const x = JSON.parse(localStorage.getItem('aleman')); return x && typeof x === 'object' ? x : {}; } catch { return {}; } })();
const objetoDe = (x) => (x && typeof x === 'object' ? { ...x } : {}), estrellas = objetoDe(guardado.estrellas), dias = objetoDe(guardado.dias), repaso = objetoDe(guardado.repaso); let espanol = guardado.espanol !== false;
const guardar = () => { try { localStorage.setItem('aleman', JSON.stringify({ estrellas, espanol, dias, repaso })); } catch { /* sin guardar */ } };
const dia = (menos = 0) => { const d = new Date(); d.setDate(d.getDate() - menos); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-'); };
const seguidos = () => { let n = 0, i = dias[dia()] ? 0 : 1; while (dias[dia(i)]) { n++; i++; } return n; }, hoy = () => (new Date().getDay() + 6) % 7, semana = () => Array.from({ length: 7 }, (_, i) => i <= hoy() && !!dias[dia(hoy() - i)]);
const estrellasDe = (J) => (J.partes ? Math.floor(J.partes.reduce((s, p) => s + (estrellas[`${J.id}-${p.id}`] || 0), 0) / J.partes.length) : estrellas[J.id] || 0), porRepasar = () => Object.keys(repaso).length;

// ---------- Voces ---------- (las crea modelado/voces.py; «-l» es la misma frase más despacio)
const clips = new Map(); let suena = null;
const traer = (id) => { if (!clips.has(id)) { const c = { datos: null, son: null, listo: null }; c.listo = fetch(`aleman/voces/${id}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('Falta la voz ' + id)))).then((b) => { c.datos = b; return preparar(c); }).catch((e) => { console.warn(e); clips.delete(id); }); clips.set(id, c); } return clips.get(id); };
async function preparar(c) { const a = audio(); if (!a || !c.datos || c.son) return; const d = c.datos; c.datos = null; try { c.son = await a.salida.context.decodeAudioData(d.slice(0)); } catch (e) { c.datos = d; console.warn(e); } }
const callar = () => { try { suena?.stop(); } catch { /* ya había acabado */ } suena = null; };
// Dice una frase y avisa al acabar. Si no hay sonido, espera lo que se tarda en leerla. «otro»: la dice quien tienes delante
async function voz(id, texto, lento = false, otro = false) {
  const yo = turno, c = traer(id + (lento ? '-l' : '')); await Promise.race([c.listo.then(() => preparar(c)), new Promise((r) => setTimeout(r, 2500))]); if (yo !== turno) return; callar();
  const a = audio(); let dura = 0.7 + texto.length * 0.065; if (a && c.son) { const s = a.salida.context.createBufferSource(); s.buffer = c.son; s.connect(a.salida); s.start(); suena = s; dura = c.son.duration; } if (otro) habla = t + dura; await pausa(dura);
}

// ---------- El hilo ---------- turno cambia cuando se corta lo que estaba pasando; lo pendiente de antes ya no cuenta
let turno = 0, pendientes = [], estado = 'plaza', eligiendo = null, ultimoJuego = null, ocupado = false, habla = 0;
const cortar = () => { turno++; pendientes = []; callar(); habla = 0; ocupado = false; }, pausa = (s) => { const yo = turno; return new Promise((r) => pendientes.push({ t: t + s, f: () => { if (yo === turno) r(); } })); };
const baja = () => (xr.isPresenting ? corta(altura - 1.6, -0.6, 0.2) : 0); let altura = 1.6;
const juegos = crearJuegos({
  t: () => t, todo, camara, cabeza, baja, cortar, turno: () => turno, pausa, traer, voz, ocupado: (x) => { if (x !== undefined) ocupado = x; return ocupado; }, habla: () => t < habla, espanol: () => espanol, enPantalla: () => !xr.isPresenting, vertical: () => !xr.isPresenting && camara.aspect < 1,
  toque: son.toque, mal: son.mal, racha: son.racha, gana: son.gana, golpe: () => son.golpe(0.2, true), refrescar: () => refrescar(), mirar: () => mirar(),
  fallo: (k) => { repaso[k] = 1; guardar(); }, bien: (k) => { delete repaso[k]; guardar(); }, guardar: (k, n) => { estrellas[k] = Math.max(estrellas[k] || 0, n); dias[dia()] = 1; guardar(); },
  orden: (l) => { const x = baraja(l); return [...x.filter((o) => repaso[o.clave]), ...x.filter((o) => !repaso[o.clave])]; } // lo que fallaste otro día sale primero
});
const jugar = (J, parte) => { ultimoJuego = [J, parte]; estado = 'juega'; son.toque(); colocarPaneles(J.id); juegos.abrir(J.id, parte?.id).catch((e) => console.warn(e)); };
function aPlaza() { cortar(); juegos.cerrar(); estado = 'plaza'; const g = juegos.llegar('plaza'); for (const id in g.casas) g.casas[id].aro.visible = false; colocarPaneles(); refrescar(); mirar(); }
function elegir(J) { son.toque(); if (!J.partes) { jugar(J); return; } if (estado !== 'plaza') aPlaza(); eligiendo = J; estado = 'elige'; refrescar(); mirar(); }
const repetir = (lento) => { const r = juegos.q?.repite(); if (!r || ocupado) return; cortar(); voz(r[0], r[1], lento); };

// ---------- Paneles ----------
const letra = (g, x, a, b, tam, c = '#fff', al = 'left', p = 700) => { g.font = `${p} ${tam}px ${LETRA}`; g.textAlign = al; g.fillStyle = c; g.fillText(x, a, b); };
const partir = (g, x, ancho, tam, p = 700) => { g.font = `${p} ${tam}px ${LETRA}`; const l = ['']; for (const q of x.split(' ')) { const s = (l.at(-1) + ' ' + q).trim(); if (g.measureText(s).width > ancho && l.at(-1)) l.push(q); else l[l.length - 1] = s; } return l; };
const cabe = (g, x, ancho, tam, p = 800) => { g.font = `${p} ${tam}px ${LETRA}`; const w = g.measureText(x).width; return w > ancho ? Math.floor(tam * ancho / w) : tam; };
const estrella = (g, x, y, r, si) => { g.fillStyle = si ? '#ffc93d' : '#4d4176'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r * 0.45 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
// Una frase con huecos de color, en las líneas que haga falta y sin pasar de «maximo»
function frase(g, trozos, x, y, ancho, tam, maximo, tinta, centro) {
  let filas; for (; ; tam -= 4) { g.font = `800 ${tam}px ${LETRA}`; const e = tam * 0.26; filas = [{ w: 0, l: [] }]; for (const z of trozos) for (const p of z.c ? [z.t] : z.t.split(' ')) { const w = g.measureText(p).width + (z.c ? tam * 0.7 : 0); let f = filas.at(-1); if (f.l.length && f.w + e + w > ancho) filas.push(f = { w: 0, l: [] }); f.w += (f.l.length ? e : 0) + w; f.l.push([p, w, z.c]); } if (tam < 40 || (filas.length <= maximo && filas.every((f) => f.w <= ancho))) break; }
  filas.forEach((f, i) => { let a = centro ? x + (ancho - f.w) / 2 : x; const b = y + (i + 0.5) * tam * 1.24; for (const [p, w, c] of f.l) { if (c) { g.fillStyle = c; g.beginPath(); g.roundRect(a, b - tam * 0.56, w, tam * 1.1, tam * 0.3); g.fill(); } letra(g, p, a + (c ? w / 2 : 0), b + tam * 0.04, tam, c ? '#fff' : tinta, c ? 'center' : 'left', 800); a += w + tam * 0.26; } }); return y + filas.length * tam * 1.24;
}
const AN = 1000, AL = 1080, MET = 0.54, panel = { r: rotulo(AN, AL, MET), controles: [] }; panel.r.malla.renderOrder = 22; alcance.add(panel.r.malla);
const cartel = rotulo(1500, 420, 1.5), globo = rotulo(1000, 460, 0.8); for (const x of [cartel, globo]) { x.malla.visible = false; todo.add(x.malla); }
// Dónde va cada cosa: el panel (respecto a tu altura) y el cartel grande con lo que se pide
const DONDE = { plaza: { panel: [0.55, -0.28, -0.66], tam: 0.85 }, casa: { panel: [0.74, 0.06, -0.52], tam: 0.72, cartel: [0, 2.42, -2.7, 1.25] }, cafe: { panel: [0.72, 0.12, -0.5], tam: 0.85, cartel: [-0.78, 1.95, -1.6, 0.7] }, gata: { panel: [0.72, 0.06, -0.5], tam: 0.85, cartel: [0, 2.42, -2.7, 1.3] }, frases: { panel: [0.72, 0.06, -0.5], tam: 0.75, cartel: [0.25, 1.78, -1.5, 0.85] } };
let sitio = DONDE.plaza; const mirarme = (m) => m.lookAt(todo.localToWorld(v1.copy(cabeza)));
function colocarPaneles(n = 'plaza') { sitio = DONDE[n]; panel.r.malla.position.set(...sitio.panel); panel.r.malla.scale.setScalar(sitio.tam); panel.r.malla.lookAt(todo.localToWorld(v1.set(0, alcance.position.y + 0.2, 0))); }

// Los botones que hay en cada momento; los usan el panel de las gafas y la página
function botones() {
  if (estado === 'plaza') return JUEGOS.map((m, i) => ({ k: 'menu', id: m.id, n: m.nombre, pie: m.pie, est: estrellasDe(m), x: 40, y: 356 + i * 174, w: 920, h: 158, f: () => elegir(m) }));
  if (estado === 'elige') { const J = eligiendo, l = J.partes, h = l.length > 3 ? 136 : 200; return [...l.map((p, i) => ({ k: 'menu', id: p.id, n: p.nombre, pie: p.pie || `${p.art} ${p.de}`, art: p.art, est: estrellas[`${J.id}-${p.id}`] || 0, x: 40, y: 200 + i * (h + 14), w: 920, h, f: () => jugar(J, p) })), { k: 'util', n: 'Volver', x: 40, y: 964, w: 920, h: 90, f: () => { son.toque(); aPlaza(); } }]; }
  const q = juegos.q; if (!q) return []; const [J, parte] = ultimoJuego, sale = () => { son.toque(); aPlaza(); };
  if (q.fin) return [{ k: 'util', n: 'Jugar otra vez', x: 40, y: J.partes ? 706 : 822, w: 920, h: 104, f: () => jugar(J, parte) }, ...(J.partes ? [{ k: 'util', n: J.id === 'casa' ? 'Otra habitación' : 'Otro tema', x: 40, y: 822, w: 920, h: 104, f: () => elegir(J) }] : []), { k: 'util', n: 'Volver a la plaza', si: true, x: 40, y: 938, w: 920, h: 104, f: sale }];
  const no = ocupado, op = q.opciones().map((o, i) => ({ k: 'opcion', id: o.id, n: o.t, o, no, x: 40, y: 404 + i * 134, w: 920, h: 122, f: o.f })), oir = !q.repite(); const usa = xr.isPresenting ? op.filter((o) => !o.o.soloPantalla) : op;
  return [...usa, { k: 'util', n: 'Repite', no: no || oir, x: 40, y: 822, w: 452, h: 104, f: () => repetir(false) }, { k: 'util', n: 'Más despacio', no: no || oir, x: 508, y: 822, w: 452, h: 104, f: () => repetir(true) }, { k: 'util', n: 'Pista', no: no || q.pista, x: 40, y: 938, w: 290, h: 104, f: () => juegos.pista() }, { k: 'util', n: espanol ? 'Quitar español' : 'Ver español', x: 346, y: 938, w: 370, h: 104, f: () => { espanol = !espanol; guardar(); son.toque(); refrescar(); } }, { k: 'util', n: 'Salir', x: 732, y: 938, w: 228, h: 104, f: sale }];
}
const NOTA = (n) => ['', 'Buen comienzo', '¡Muy bien!', '¡Perfecto!'][n], claveDe = (c) => c && c.k + (c.id || c.n), resumen = () => { const n = seguidos(), r = porRepasar(); return [n ? `${n} ${n > 1 ? 'días seguidos' : 'día seguido'}` : 'Juega hoy y empieza tu racha', r ? `Para repasar: ${r}` : 'Nada pendiente de repasar']; };
const subDe = (c) => c.nota || (c.sub && (espanol || juegos.q.pista) ? c.sub : ''); let encima = null;
function pintarPanel() {
  const q = estado === 'juega' ? juegos.q : null, c = q?.cartel(), l = panel.controles, sobre = claveDe(encima), clave = JSON.stringify([estado, sobre, l, c, espanol, q && [q.n, q.fin, q.nota, q.pista], resumen(), semana()]);
  panel.r.escribir(clave, (g) => {
    g.fillStyle = 'rgba(30,24,78,.97)'; g.beginPath(); g.roundRect(0, 0, AN, AL, 54); g.fill(); g.textBaseline = 'middle';
    if (estado === 'plaza') { const [a, b] = resumen(); letra(g, 'El pueblo alemán', 50, 76, 70, '#ffc93d', 'left', 800); letra(g, a, 50, 158, 46, '#fff', 'left', 800); const ya = semana(); [...'LMXJVSD'].forEach((x, i) => { g.fillStyle = ya[i] ? '#ffc93d' : '#4d4176'; g.beginPath(); g.arc(82 + i * 84, 236, 34, 0, 7); g.fill(); if (i === hoy()) { g.strokeStyle = '#fff'; g.lineWidth = 5; g.stroke(); } letra(g, x, 82 + i * 84, 239, 36, ya[i] ? '#17202b' : '#cfc6ee', 'center', 800); }); letra(g, b, 50, 312, 42, '#cfc6ee'); }
    if (estado === 'elige') { letra(g, eligiendo.nombre, 50, 76, 70, '#ffc93d', 'left', 800); letra(g, eligiendo.id === 'casa' ? '¿Qué habitación?' : '¿De qué hablamos?', 50, 150, 46, '#cfc6ee'); }
    if (q) {
      const [J, p] = ultimoJuego; letra(g, q.fin ? NOTA(q.nota) : p?.nombre || J.nombre, 50, 78, cabe(g, q.fin ? NOTA(q.nota) : p?.nombre || J.nombre, 560, 66), '#ffc93d', 'left', 800);
      if (q.fin) { for (let i = 0; i < 3; i++) estrella(g, 640 + i * 124, 84, 56, i < q.nota); letra(g, q.repaso.length ? 'Para repasar:' : 'Sin ningún fallo.', 50, 200, 48, '#cfc6ee'); q.repaso.slice(0, 6).forEach((x, i) => letra(g, x, 50, 276 + i * 70, cabe(g, x, 900, 54), '#fff', 'left', 800)); }
      else { letra(g, `${q.n + 1} de ${q.total}`, 950, 78, 48, '#8be0a4', 'right'); if (c) { letra(g, c.arriba, 50, 156, cabe(g, c.arriba, 900, 46, 700), '#cfc6ee'); const y = frase(g, c.trozos, 50, 192, 900, 74, 2, '#fff'), s = subDe(c); if (s) letra(g, s, 50, y + 30, cabe(g, s, 900, 44, 700), '#b9aee0'); } }
    }
    for (const b of l) {
      const s = claveDe(b) === sobre && !b.no, o = b.o; g.fillStyle = b.si ? '#ffc93d' : o?.mal ? '#8a2f48' : b.no && !o ? '#2f2750' : s ? '#6b5aa6' : b.k === 'util' ? '#4d4176' : '#43386a'; g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 40); g.fill(); if (s && !o?.mal) { g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke(); }
      if (b.k === 'util') { letra(g, b.n, b.x + b.w / 2, b.y + b.h / 2 + 3, cabe(g, b.n, b.w - 40, 48), b.si ? '#17202b' : b.no ? '#81769f' : '#fff', 'center', 800); continue; }
      const cy = b.y + b.h / 2, sub = o ? o.sub : b.pie; letra(g, b.n, b.x + 36, sub ? cy - 26 : cy + 3, cabe(g, b.n, o ? b.w - 72 : 620, sub && o ? 50 : 58), '#fff', 'left', 800); if (sub) letra(g, sub, b.x + 36, cy + 34, cabe(g, sub, b.w - 72, 40, 700), o?.mal ? '#fff' : '#cfc6ee'); if (!o) for (let i = 0; i < 3; i++) estrella(g, b.x + 720 + i * 72, cy, 32, i < b.est);
    }
  });
}
function pintarCarteles() {
  const q = estado === 'juega' && juegos.q, c = q && !q.fin && q.cartel(), h = q && q.globo?.(); cartel.malla.visible = !!c && xr.isPresenting; globo.malla.visible = !!h && xr.isPresenting;
  if (cartel.malla.visible) { const s = subDe(c); cartel.escribir(JSON.stringify([c, s]), (g, W, H) => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(0, 0, W, H, 70); g.fill(); g.textBaseline = 'middle'; letra(g, c.arriba, W / 2, 62, cabe(g, c.arriba, W - 100, 60, 700), '#5b52a0', 'center'); const n = document.createElement('canvas').getContext('2d'), alto = frase(n, c.trozos, 0, 0, W - 110, s ? 120 : 140, s ? 1 : 2, '#17202b', true); frase(g, c.trozos, 55, 104 + ((s ? 216 : 296) - alto) / 2, W - 110, s ? 120 : 140, s ? 1 : 2, '#17202b', true); if (s) letra(g, s, W / 2, 358, cabe(g, s, W - 100, 66, 700), '#5b6675', 'center'); }); }
  if (globo.malla.visible) globo.escribir(h.join() + espanol, (g, W, H) => { const A = partir(g, h[0], W - 110, 82, 800), B = espanol ? partir(g, h[1], W - 110, 54) : [], al = 48 + A.length * 90 + B.length * 62 + 22, y0 = H - 50 - al; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(0, y0, W, al, 56); g.fill(); g.beginPath(); g.moveTo(W / 2 - 40, H - 54); g.lineTo(W / 2 + 40, H - 54); g.lineTo(W / 2 - 14, H); g.fill(); g.textBaseline = 'middle'; A.forEach((x, i) => letra(g, x, W / 2, y0 + 76 + i * 90, 82, '#17202b', 'center', 800)); B.forEach((x, i) => letra(g, x, W / 2, y0 + 66 + A.length * 90 + i * 62, 54, '#5b6675', 'center')); });
}
function refrescar() { panel.controles = botones(); if (encima && !panel.controles.some((c) => claveDe(c) === claveDe(encima))) encima = null; if (xr.isPresenting) pintarPanel(); else if (document.body.classList.contains('jugando')) hoja(); pintarCarteles(); }

// ---------- La página, sin gafas ----------
const elem = (n, clase = '', ...hijos) => { const e = document.createElement(n); if (clase) e.className = clase; e.append(...hijos); return e; }, hacer = (clase, f, ...hijos) => { const b = elem('button', clase, ...hijos); b.type = 'button'; b.addEventListener('click', () => { arrancar(); f(); }); return b; };
let hojaAntes = '', pantallaAntes = '';
function hoja() {
  const q = estado === 'juega' ? juegos.q : null, c = q?.cartel(), h = q && q.globo?.(), l = botones(), clave = JSON.stringify([estado, l, c, h, espanol, q && [q.n, q.fin, q.nota]]); if (clave === hojaAntes) return; hojaAntes = clave;
  $('#dice').hidden = !h; if (h) { $('#dice strong').textContent = h[0]; $('#dice span').textContent = espanol ? h[1] : ''; }
  const [a, b] = resumen(), J = ultimoJuego?.[0], T = $('#titulo'), B = $('#busca'), A = $('#arriba'); T.lang = c && !(J.id === 'frases' && !q.vale) && !(J.id === 'cafe' && !q.vale && c.trozos.length === 1) ? 'de' : 'es';
  if (c) { A.textContent = `${c.arriba} · ${q.n + 1} de ${q.total}`; T.replaceChildren(...c.trozos.flatMap((z) => { const s = elem('span', z.c ? 'trozo' : '', z.t); if (z.c) s.style.background = z.c; return [s, ' ']; })); B.textContent = subDe(c); }
  else { A.textContent = ''; T.textContent = estado === 'plaza' ? '¿Adónde vamos?' : estado === 'elige' ? eligiendo.nombre : q?.fin ? `${'★'.repeat(q.nota)}${'☆'.repeat(3 - q.nota)} ${NOTA(q.nota)}` : ''; B.textContent = estado === 'plaza' ? `${a}. ${b}.` : q?.fin ? (q.repaso.length ? 'Para repasar: ' + q.repaso.map((x) => x.replace(/[.!?]$/, '')).join(', ') + '.' : 'Sin ningún fallo.') : ''; }
  const filas = [], arts = elem('div', 'arts'), menus = elem('div', 'menus'), utiles = elem('div', 'utiles'); for (const x of l) {
    if (x.k === 'menu') menus.append(hacer('grande', x.f, x.n + ' ', elem('span', 'est', '★'.repeat(x.est)), elem('small', '', x.pie)));
    else if (x.k === 'opcion') { const { o } = x, s = elem('span', '', o.t); s.lang = 'de'; const e = hacer((o.color ? 'art' : 'grande') + (o.mal ? ' mal' : ''), x.f, s, ...(o.sub ? [elem('small', '', o.sub)] : [])); if (o.color) e.style.background = o.color; e.disabled = !!x.no || !!o.mal; (o.color ? arts : menus).append(e); }
    else if (x.n !== 'Salir') { const e = hacer(x.si ? 'si' : '', x.f, x.n); e.disabled = !!x.no; utiles.append(e); }
  } for (const x of [arts, menus, utiles]) if (x.childNodes.length) filas.push(x);
  const foco = document.activeElement?.closest?.('#hoja') ? document.activeElement.textContent : null; $('#hoja').replaceChildren(...filas); if (foco) [...$('#hoja').querySelectorAll('button')].find((e) => e.textContent === foco)?.focus({ preventScroll: true });
  const pantalla = estado + q?.n + q?.fin; if (pantalla !== pantallaAntes) { pantallaAntes = pantalla; $('#abajo').scrollTop = 0; } mirar();
}

// ---------- Manos ----------
const modelos = [new Mano('left'), new Mano('right')], ladoDe = { left: 0, right: 1 }, manos = [0, 1].map(() => ({ toca: false })), rayo = new THREE.Raycaster(), plano = new THREE.Plane(), punto = V(); modelos.forEach((m) => escena.add(m.raiz));
const mandos = [0, 1].map((i) => {
  const m = { ctrl: xr.getController(i), agarre: xr.getControllerGrip(i), dedos: xr.getHand(i), fuente: null, sel: false, pieza: null, en: { punta: V(), antes: V(), vel: V(), rayo: new THREE.Ray(), visto: false } }; escena.add(m.ctrl, m.agarre, m.dedos);
  m.raya = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 1, 6).translate(0, 0.5, 0).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 })); m.raya.visible = false; m.ctrl.add(m.raya); m.punto = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffd93d, depthTest: false, transparent: true })); m.punto.renderOrder = 26; m.punto.visible = false; escena.add(m.punto);
  m.ctrl.addEventListener('connected', (e) => { m.fuente = e.data; m.sel = false; }); m.ctrl.addEventListener('disconnected', () => { perder(m); m.fuente = null; m.sel = false; m.raya.visible = m.punto.visible = false; });
  const cerca = () => (estado === 'juega' ? juegos.cerca(m.en) : null);
  m.ctrl.addEventListener('selectstart', () => { arrancar(); m.sel = true; const p = cerca(); if (p) { agarrar(p, m); return; } if (manos[ladoDe[m.fuente?.handedness]]?.toca) return; const o = buscar(m); if (o?.control) pulsar(o.control, m); else if (o?.pieza) agarrar(o.pieza, m); else if (o?.f) { pulso(m, 0.4, 30); o.f(); } }); m.ctrl.addEventListener('selectend', () => { m.sel = false; dejar(m); });
  m.ctrl.addEventListener('squeezestart', () => { if (estado !== 'juega' || m.pieza) return; arrancar(); const p = cerca() || buscar(m)?.pieza; if (p) agarrar(p, m); }); m.ctrl.addEventListener('squeezeend', () => dejar(m)); return m;
});
const pulso = (m, f, s) => m.fuente?.gamepad?.hapticActuators?.[0]?.pulse?.(f, s)?.catch?.(() => {}), agarrar = (p, m) => { if (juegos.coger(p, m.en)) { m.pieza = p; m.en.vel.set(0, 0, 0); pulso(m, 0.5, 40); } };
function dejar(m) { const p = m.pieza; m.pieza = null; if (p && p.mano === m.en) { pulso(m, 0.3, 20); juegos.soltar(p, m.en); } }
function perder(m) { const p = m.pieza; m.pieza = null; m.en.visto = false; if (p && p.mano === m.en) { p.mano = null; juegos.situar(); } } // la mano ha dejado de verse
function pulsar(c, m) { if (c.no) return; pulso(m, 0.4, 30); c.f(); }
const enPixeles = (p) => ({ x: (p.x / MET + 0.5) * AN, y: (0.5 - p.y / (MET * AL / AN)) * AL }), dentro = ({ x, y }) => x > 0 && x < AN && y > 0 && y < AL, controlEn = ({ x, y }) => panel.controles.find((c) => x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h) || null;
const rayoTodo = new THREE.Ray(), inversa = new THREE.Matrix4(), esfera = new THREE.Sphere(), aTodo = (r) => r.applyMatrix4(inversa.copy(todo.matrixWorld).invert());
function enSitio() { // lo que señala el rayo en el sitio: una casa de la plaza, una pieza o un hueco
  const r = aTodo(rayoTodo.copy(rayo.ray)); if (estado === 'plaza') { let mejor = null; const g = ir('plaza'); for (const J of JUEGOS) { const c = g.casas[J.id]; if (r.intersectSphere(esfera.set(c.centro, 1.25), v3)) { const d = v3.distanceTo(r.origin); if (!mejor || d < mejor.d) mejor = { casa: J.id, d, f: () => elegir(J) }; } } return mejor; }
  const o = estado === 'juega' ? juegos.apunta(r) : null; return o && (o.diana ? { ...o, f: () => { if (!ocupado) o.diana.f(); } } : o);
}
function buscar(m) { // qué señala la mano
  m.ctrl.getWorldPosition(v1); v2.set(0, 0, -1).applyQuaternion(m.ctrl.getWorldQuaternion(q1)); rayo.set(v1, v2); const s = enSitio(), p = panel.r.malla;
  plano.setFromNormalAndCoplanarPoint(v3.set(0, 0, 1).applyQuaternion(p.getWorldQuaternion(q2)), p.getWorldPosition(punto)); if (v3.dot(rayo.ray.direction) < 0 && rayo.ray.intersectPlane(plano, punto)) { const x = enPixeles(p.worldToLocal(v2.copy(punto))), d = punto.distanceTo(rayo.ray.origin); if (dentro(x) && !(s && s.d < d)) return { panel: true, control: controlEn(x), d }; }
  if (s) punto.copy(rayo.ray.direction).multiplyScalar(s.d).add(rayo.ray.origin); return s;
}
let casaMira = null; const senalar = (id) => { if (id === casaMira) return; casaMira = id; if (estado === 'juega') return; const g = ir('plaza'); for (const k in g.casas) { g.casas[k].cartel.pintar(k === id); g.casas[k].aro.visible = k === id; } };
function leerManos(dt) {
  modelos.forEach((m) => { m.raiz.visible = false; }); let nuevo = null, mirada = null, casa = null;
  for (const m of mandos) {
    m.raya.visible = m.punto.visible = false; const i = ladoDe[m.fuente?.handedness]; if (i === undefined) continue; const mo = modelos[i], h = manos[i];
    if (m.fuente.hand) { const J = m.dedos.joints; if (!m.dedos.visible || !J.wrist || !J['index-finger-tip']) { h.toca = false; perder(m); continue; } mo.raiz.visible = true; mo.seguir(J); }
    else { if (!m.agarre.visible) { h.toca = false; perder(m); continue; } mo.raiz.visible = true; m.agarre.getWorldQuaternion(q1); v2.set(0, 0.01, 0.06).applyQuaternion(m.ctrl.getWorldQuaternion(q1)).add(m.agarre.getWorldPosition(v1)); mo.postura(m.pieza ? 'bola' : m.sel ? 'punyo' : 'senyala', v2, q1, dt); }
    { // la mano, vista desde el sitio, y a qué velocidad va
      const e = m.en; todo.worldToLocal(e.punta.copy(mo.punta)); if (e.visto) e.vel.lerp(v1.copy(e.punta).sub(e.antes).divideScalar(Math.max(dt, 0.004)), 1 - Math.exp(-dt * 22)); e.antes.copy(e.punta); e.visto = true; m.ctrl.getWorldPosition(v1); v2.set(0, 0, -1).applyQuaternion(m.ctrl.getWorldQuaternion(q1)); aTodo(e.rayo.set(v1, v2)); }
    if (estado === 'juega') { if (m.pieza && m.pieza.mano !== m.en) m.pieza = null; if (m.pieza) { m.raya.visible = true; m.raya.scale.z = 0.5; h.toca = true; continue; } const p = juegos.cerca(m.en); if (p) { mirada = p; h.toca = false; continue; } }
    // con la punta del dedo
    panel.r.malla.worldToLocal(v1.copy(mo.punta)); const x = enPixeles(v1), z = Math.abs(v1.z) * panel.r.malla.scale.z; if (dentro(x) && z < 0.09) { const c = controlEn(x); if (z > 0.035) h.toca = false; if (c) nuevo = c; if (z < 0.022 && !h.toca) { h.toca = true; if (c) { arrancar(); pulsar(c, m); } } continue; }
    h.toca = false; const o = buscar(m); m.raya.visible = true; m.raya.scale.z = o ? o.d : 0.6; if (o?.control) nuevo = o.control; if (o?.pieza || o?.diana) mirada = o.pieza || o.diana; if (o?.casa) casa = o.casa; if (o) { m.punto.visible = true; m.punto.position.copy(punto); }
  }
  if (juegos.q) juegos.q.mira = mirada; if (estado === 'plaza') senalar(casa || (nuevo?.k === 'menu' ? nuevo.id : null)); if (claveDe(nuevo) !== claveDe(encima)) { encima = nuevo; pintarPanel(); }
}

// ---------- Bucle, gafas y pantalla ----------
function paso(dt) {
  t += dt; if (xr.isPresenting) leerManos(dt); if (pendientes.length) { const ya = pendientes.filter((p) => p.t <= t); if (ya.length) { pendientes = pendientes.filter((p) => p.t > t); ya.forEach((p) => p.f()); } } juegos.mover(dt);
  if (cartel.malla.visible) { const [x, y, z, k] = sitio.cartel; cartel.malla.position.set(x, y, z); cartel.malla.scale.setScalar(k); mirarme(cartel.malla); } if (globo.malla.visible) { globo.malla.position.set(0.12, 2.13, -1.4); mirarme(globo.malla); }
}
let ultimo = 0, colocar = 0, lento = 0;
function calibrar(pose) { const { position: p, orientation: o } = pose.transform; q1.copy(o); v1.set(0, 0, -1).applyQuaternion(q1).setY(0).normalize(); todo.rotation.y = Math.atan2(-v1.x, -v1.z); todo.position.set(p.x, 0, p.z); altura = p.y; cabeza.set(0, p.y, 0); alcance.position.y = corta(p.y - 0.2, 0.75, 1.65); todo.updateMatrixWorld(true); colocarPaneles(estado === 'juega' ? ultimoJuego[0].id : 'plaza'); juegos.situar(); }
{ // tocar en la pantalla
  const L = renderer.domElement, raton = new THREE.Vector2(); let abajo = null; const en = (e) => { if (xr.isPresenting || !document.body.classList.contains('jugando')) return null; rayo.setFromCamera(raton.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camara); todo.updateMatrixWorld(true); return enSitio(); };
  L.addEventListener('pointerdown', (e) => { abajo = [e.clientX, e.clientY]; }); L.addEventListener('pointerup', (e) => { if (!abajo || Math.hypot(e.clientX - abajo[0], e.clientY - abajo[1]) > 24) return; const o = en(e); if (!o) return; arrancar(); if (o.pieza) juegos.tocar(o.pieza); else o.f(); }); L.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const o = en(e); if (juegos.q) juegos.q.mira = o?.pieza || o?.diana || null; if (estado === 'plaza') senalar(o?.casa || null); L.style.cursor = o ? 'pointer' : ''; });
}
function mirar() { // lo que importa del sitio cabe en el hueco que dejan el bocadillo y los botones
  if (xr.isPresenting) return; const alta = camara.aspect < 1, juega = document.body.classList.contains('jugando'), W = innerWidth, A = innerHeight, v = (juega && juegos.q?.vista()) || (alta ? { y: 1.75, z: -4, w: 5.4, h: 4.2 } : { y: 1.75, z: -4, w: 9.4, h: 4.4 }); if (juegos.q) juegos.situar();
  const h = juega ? $('#abajo').offsetHeight : 0, y0 = juega ? (juegos.q?.globo ? (alta ? 140 : 100) : 62) : 0, y1 = juega ? (alta ? A - h - 6 : A - 10) : alta ? A * 0.56 : A, x0 = !juega && !alta ? W * 0.36 : 0, x1 = alta || !juega ? W : W - $('#abajo').offsetWidth - 28, m = Math.max(40, Math.min((x1 - x0) / v.w, (y1 - y0) / v.h));
  const x = v.x || 0; camara.position.set(x, v.ojo || 1.62, 1); alcance.visible = false; camara.lookAt(x, v.y, v.z); camara.fov = 2 * Math.atan(A / 2 / m / camara.position.distanceTo(v1.set(x, v.y, v.z))) * 180 / PI; camara.setViewOffset(W, A, W / 2 - (x0 + x1) / 2, A / 2 - (y0 + y1) / 2, W, A); camara.updateProjectionMatrix(); camara.updateMatrixWorld();
}
ponerVuelta(escena, renderer);
renderer.setAnimationLoop((now, cuadro) => {
  const dt = corta((now - ultimo) / 1000 || 0.016, 0.001, 0.05); ultimo = now;
  if (xr.isPresenting && cuadro) { const pose = cuadro.getViewerPose(xr.getReferenceSpace()); if (!pose) return; if (colocar && !--colocar) calibrar(pose); todo.worldToLocal(cabeza.copy(pose.transform.position)); lento += ((dt > 0.0175 && dt < 0.05 ? 1 : 0) - lento) * Math.min(1, dt / 2.5); if (lento > 0.5) xr.setFoveation(1); } else if (document.hidden) return;
  if (!window.prueba?.parado) paso(dt); renderer.render(escena, camara);
});
function medir() { if (xr.isPresenting) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(innerWidth, innerHeight); camara.aspect = innerWidth / innerHeight; mirar(); } addEventListener('resize', medir); medir();
const portada = () => { document.body.classList.remove('jugando'); hojaAntes = ''; aPlaza(); };
$('#aqui').addEventListener('click', () => { arrancar(); document.body.classList.add('jugando'); refrescar(); mirar(); }); $('#salir').addEventListener('click', () => { son.toque(); if (estado === 'plaza') portada(); else aPlaza(); });
const entrar = $('#gafas'), sin = (x) => { $('#sin').hidden = false; if (x) $('#sin').textContent = x; }; if (navigator.xr?.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then((si) => { if (si) entrar.hidden = false; else sin(); }).catch(() => sin()); else sin();
entrar.addEventListener('click', async () => {
  arrancar(); entrar.disabled = true; try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] }); await Promise.allSettled(['700', '800'].map((w) => document.fonts.load(w + ' 40px "Bricolage Grotesque"')));
    s.addEventListener('end', () => { colocar = 0; mandos.forEach((m) => { perder(m); m.fuente = null; m.raya.visible = m.punto.visible = false; }); modelos.forEach((m) => { m.raiz.visible = false; }); todo.position.set(0, 0, 0); todo.rotation.y = 0; todo.updateMatrixWorld(true); portada(); entrar.disabled = false; setTimeout(medir, 100); }); s.addEventListener('visibilitychange', () => pausar(s.visibilityState !== 'visible'));
    portada(); camara.clearViewOffset(); camara.updateProjectionMatrix(); colocar = 12; await xr.setSession(s); alcance.visible = true; refrescar(); xr.getReferenceSpace().addEventListener('reset', () => { colocar = 5; });
  } catch (e) { console.warn(e); entrar.disabled = false; mirar(); sin('No he podido entrar en las gafas. Prueba otra vez.'); }
});
document.addEventListener('visibilitychange', () => { if (!xr.isPresenting) pausar(document.hidden); });
aPlaza(); document.fonts.load('800 40px "Bricolage Grotesque"').then(() => { const g = ir('plaza'); for (const k in g.casas) g.casas[k].cartel.pintar(false); if (estado !== 'plaza' && juegos.q?.sitio) ir(juegos.q.id === 'casa' ? juegos.q.clave : juegos.q.id); refrescar(); }, () => {});
if (new URLSearchParams(location.search).has('prueba')) window.prueba = { parado: false, THREE, renderer, escena, camara, todo, panel, cartel, globo, juegos, JUEGOS, ART, jugar, elegir, aPlaza, repetir, manos, mandos, modelos, xr, paso, clips, estrellas, repaso, dias, botones, get estado() { return estado; }, get q() { return juegos.q; }, get ocupado() { return ocupado; }, get suena() { return !!suena; }, get t() { return t; } };
