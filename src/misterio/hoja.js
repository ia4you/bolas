// La hoja de papel: la libreta y las preguntas. Una lista de filas que se pueden señalar, dibujada en un lienzo.
// p: { t: título, sub: una línea debajo, puntos: [cuántos, de cuántos], filas: [{ x: texto, que: función, tipo: 'pista' | 'idea' | 'boton' | 'texto', si: marcada, medio: dos en la misma línea }] }
import * as THREE from 'three';
import { rotulo } from '../persecucion/piezas.js';
const LETRA = '"Instrument Sans", system-ui, sans-serif', TITULO = '"Bricolage Grotesque", sans-serif', W = 1024, H = 1480, M = 0.86;
export function crearHoja(escena) {
  const r = rotulo(W, H, M); r.malla.material.depthTest = false; r.malla.visible = false; r.malla.frustumCulled = false; r.malla.renderOrder = 57; escena.add(r.malla);
  const dedo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.14, depthTest: false, depthWrite: false })); dedo.renderOrder = 57.5; dedo.visible = false; r.malla.add(dedo);
  const partir = (g, t, an) => { const L = ['']; for (const p of t.split(' ')) { const u = L.at(-1); if (u && g.measureText(u + ' ' + p).width > an) L.push(p); else L[L.length - 1] = u ? u + ' ' + p : p; } return L; };
  const pincel = document.createElement('canvas').getContext('2d'), F = { pista: `600 42px ${LETRA}`, idea: `600 42px ${LETRA}`, texto: `400 40px ${LETRA}`, boton: `700 46px ${TITULO}` };
  let p = null, cajas = [], alto = 0, n = 0;
  function medir() { const g = pincel; cajas = []; let y = 46; if (p.t) y += 92; if (p.sub) { g.font = `400 38px ${LETRA}`; p.L = partir(g, p.sub, W - 130); y += p.L.length * 46 + 14; } let medio = null;
    for (const f of p.filas) { const t = f.tipo || 'boton', an = f.medio ? (W - 96 - 20) / 2 : W - 96; g.font = F[t]; const L = partir(g, f.x, an - (t === 'pista' ? 120 : 64)), al = t === 'texto' ? L.length * 46 + 12 : L.length * 48 + (t === 'boton' ? 46 : 30); let x = 48; if (f.medio && medio) { x = 48 + an + 20; y = medio.y; medio.al = Math.max(medio.al, al); cajas.push({ f, L, x, y, an, al: medio.al, t }); y += medio.al + 16; medio = null; continue; } const c = { f, L, x, y, an, al, t }; cajas.push(c); if (f.medio) { medio = c; continue; } y += al + (t === 'pista' ? 8 : t === 'texto' ? 4 : 16); }
    if (medio) y += medio.al + 16; alto = Math.min(H - 8, y + 26); }
  function pintar() { r.escribir(++n + '', (g) => { g.fillStyle = '#ededed'; g.strokeStyle = '#0a0a0a'; g.lineWidth = 8; g.beginPath(); g.roundRect(6, 6, W - 12, alto - 12, 22); g.fill(); g.stroke(); g.textBaseline = 'middle'; g.textAlign = 'left';
    g.fillStyle = '#0a0a0a'; let y = 46; if (p.t) { g.font = `800 66px ${TITULO}`; g.fillText(p.t, 52, y + 36, p.puntos ? 560 : W - 104); y += 92; }
    if (p.puntos) { const [k, de] = p.puntos; g.font = `600 34px ${LETRA}`; g.textAlign = 'right'; g.fillText('Paciencia', W - 60 - de * 46, 84); g.textAlign = 'left'; for (let i = 0; i < de; i++) { g.beginPath(); g.arc(W - 40 - (de - i) * 46 + 18, 82, 15, 0, 7); g.lineWidth = 5; if (i < k) g.fill(); g.stroke(); } }
    if (p.sub) { g.font = `400 38px ${LETRA}`; g.fillStyle = '#3a3a3a'; p.L.forEach((x, i) => g.fillText(x, 52, y + 20 + i * 46)); }
    for (const c of cajas) { const { f, L, x, t, an, al } = c; y = c.y; g.lineWidth = 4; g.textAlign = 'left';
      if (t === 'boton') { g.fillStyle = f.no ? '#c4c4c4' : f.rojo ? '#c4101a' : '#141414'; g.beginPath(); g.roundRect(x, y, an, al, 20); g.fill(); g.fillStyle = f.no ? '#5c5c5c' : '#fff'; }
      else if (t === 'pista') { if (f.si) { g.fillStyle = '#141414'; g.beginPath(); g.roundRect(x, y, an, al, 14); g.fill(); } else { g.strokeStyle = '#9a9a9a'; g.beginPath(); g.moveTo(x, y + al + 4); g.lineTo(x + an, y + al + 4); g.stroke(); } g.strokeStyle = f.si ? '#fff' : '#141414'; g.beginPath(); g.roundRect(x + 20, y + al / 2 - 19, 38, 38, 8); g.stroke(); if (f.si) { g.lineWidth = 7; g.beginPath(); g.moveTo(x + 28, y + al / 2); g.lineTo(x + 37, y + al / 2 + 10); g.lineTo(x + 52, y + al / 2 - 11); g.stroke(); } g.fillStyle = f.si ? '#fff' : '#141414'; }
      else if (t === 'idea') { g.strokeStyle = '#141414'; g.beginPath(); g.roundRect(x, y, an, al, 20); g.stroke(); g.fillStyle = '#141414'; } else g.fillStyle = '#2c2c2c';
      g.font = F[t]; const paso = t === 'texto' ? 46 : 48, y0 = y + al / 2 - (L.length - 1) * paso / 2 + 2; L.forEach((q, i) => { const xx = t === 'pista' ? x + 84 : t === 'texto' ? x + 4 : x + 32; if (t === 'boton') { g.textAlign = 'center'; g.fillText(q, x + an / 2, y0 + i * paso); } else g.fillText(q, xx, y0 + i * paso); if (f.tacha) { g.strokeStyle = '#141414'; g.lineWidth = 4; g.beginPath(); g.moveTo(xx - 6, y0 + i * paso + 2); g.lineTo(xx + g.measureText(q).width + 6, y0 + i * paso + 2); g.stroke(); } }); } }); }
  const yo = { malla: r.malla, get p() { return p; }, get alto() { return alto / W * M; }, ancho: M, get cajas() { return cajas; }, // alto y ancho, en metros
    abre(x) { p = x; medir(); pintar(); dedo.visible = false; }, cierra() { p = null; r.malla.visible = false; },
    // v: un punto en las coordenadas de la malla; devuelve qué fila hay ahí (-1, ninguna; null, fuera de la hoja)
    fila(v) { const x = (v.x / M + 0.5) * W, y = (0.5 - v.y / (M * H / W)) * H; if (x < 0 || x > W || y < 0 || y > alto) return null; return cajas.findIndex((c) => c.f.que && x > c.x && x < c.x + c.an && y > c.y - 4 && y < c.y + c.al + 4); },
    marca(k) { const c = cajas[k]; dedo.visible = !!c; if (c) { dedo.scale.set(c.an / W * M, c.al / W * M, 1); dedo.position.set(((c.x + c.an / 2) / W - 0.5) * M, (H / 2 - c.y - c.al / 2) / W * M, 0.002); dedo.material.color.set(c.t === 'boton' || c.f.si ? 0xffffff : 0); dedo.material.opacity = c.t === 'boton' || c.f.si ? 0.25 : 0.12; } },
    // el centro de la hoja visible respecto al centro de la malla (el papel empieza arriba del lienzo)
    get centro() { return (H - alto) / 2 / W * M; } };
  return yo; }
