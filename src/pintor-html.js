// Pinta una ventana del juego (HTML) en un canvas, para enseñarla en un panel dentro de VR.
// Solo entiende el CSS que usa este juego. Devuelve lo que se puede pulsar y dónde está.
const num = (v) => parseFloat(v) || 0;
const nada = (c) => !c || c === 'transparent' || /^rgba\(.*, 0\)$/.test(c);
const PULSABLE = 'button, summary, label, input[type=checkbox], #breath';

function caja(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }

function partir(s) { // separa por comas, sin entrar en los paréntesis
  const out = []; let n = 0, ini = 0;
  for (let i = 0; i < s.length; i++) { if (s[i] === '(') n++; else if (s[i] === ')') n--; else if (s[i] === ',' && !n) { out.push(s.slice(ini, i).trim()); ini = i + 1; } }
  out.push(s.slice(ini).trim());
  return out;
}
function degradado(g, txt, r) {
  const m = /^(linear|radial)-gradient\((.*)\)$/s.exec(txt);
  if (!m) return null;
  const p = partir(m[2]);
  let d;
  if (m[1] === 'linear') {
    const a = /deg$/.test(p[0]) ? num(p.shift()) * Math.PI / 180 : Math.PI;
    const l = (Math.abs(r.width * Math.sin(a)) + Math.abs(r.height * Math.cos(a))) / 2, x = r.left + r.width / 2, y = r.top + r.height / 2;
    d = g.createLinearGradient(x - Math.sin(a) * l, y + Math.cos(a) * l, x + Math.sin(a) * l, y - Math.cos(a) * l);
  } else {
    const at = /at ([\d.]+)% ([\d.]+)%/.exec(p[0]); if (at || /circle|ellipse/.test(p[0])) p.shift();
    const x = r.left + r.width * (at ? at[1] / 100 : 0.5), y = r.top + r.height * (at ? at[2] / 100 : 0.5);
    d = g.createRadialGradient(x, y, 0, x, y, Math.hypot(Math.max(x - r.left, r.right - x), Math.max(y - r.top, r.bottom - y)));
  }
  p.forEach((s, i) => { const q = /^(.*?)(?:\s+([\d.]+)%)?$/s.exec(s); d.addColorStop(Math.min(1, q[2] != null ? q[2] / 100 : i / (p.length - 1)), q[1]); });
  return d;
}
function orbe(g, el, r, cs) {
  const x = r.left + r.width / 2, y = r.top + r.height / 2, R = r.width / 2;
  g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.clip();
  g.fillStyle = cs.getPropertyValue('--c').trim() || cs.backgroundColor; g.fillRect(r.left, r.top, r.width, r.height);
  if (el.classList.contains('rare')) { g.fillStyle = degradado(g, 'linear-gradient(135deg, rgba(255,255,255,0) 20%, rgba(255,255,255,1) 48%, rgba(255,255,255,0) 60%)', r); g.fillRect(r.left, r.top, r.width, r.height); }
  let d = g.createRadialGradient(x - R * 0.2, y - R * 0.25, R * 0.5, x - R * 0.2, y - R * 0.25, R * 1.35);
  d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = d; g.fillRect(r.left, r.top, r.width, r.height);
  d = g.createRadialGradient(x - R * 0.4, y - R * 0.45, 0, x - R * 0.4, y - R * 0.45, R * 0.6);
  d.addColorStop(0, 'rgba(255,255,255,.4)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(r.left, r.top, r.width, r.height);
  g.restore();
}
function avatar(g, el, r, cs) {
  const s = r.width, x = r.left, y = r.top, oscuro = el.classList.contains('dark'), tinta = oscuro ? '#e9edf2' : '#16191e';
  g.fillStyle = degradado(g, oscuro ? 'radial-gradient(circle at 35% 30%, #50505c, #26262c 65%, #141418)' : 'radial-gradient(circle at 35% 30%, #ffffff, #e4e8ee 65%, #c4cad3)', r);
  g.beginPath(); g.arc(x + s / 2, y + s / 2, s / 2, 0, 7); g.fill();
  g.fillStyle = tinta;
  [0.32, 0.68].forEach((k) => { g.beginPath(); g.ellipse(x + s * k, y + s * 0.35, s * 0.06, s * 0.08, 0, 0, 7); g.fill(); });
  g.strokeStyle = tinta; g.lineWidth = Math.max(2, s * 0.05); g.lineCap = 'round';
  g.beginPath(); g.arc(x + s / 2, y + s * 0.5, s * 0.19, 0.25, Math.PI - 0.25); g.stroke();
  if (el.querySelector('s')) {
    g.save(); g.translate(x + s * 0.58, y + s * 0.1); g.rotate(0.24);
    g.fillStyle = cs.getPropertyValue('--h').trim(); g.beginPath(); g.moveTo(-s * 0.2, 0); g.lineTo(s * 0.2, 0); g.lineTo(0, -s * 0.4); g.fill(); g.restore();
  }
}
const rango = document.createRange();
function texto(g, nodo, cs) {
  const t = nodo.data;
  if (!t.trim()) return;
  g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  g.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
  g.fillStyle = cs.color; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const may = cs.textTransform === 'uppercase', tachado = cs.textDecorationLine.includes('line-through');
  const lineas = [];
  for (const m of t.matchAll(/\S+/g)) {
    rango.setStart(nodo, m.index); rango.setEnd(nodo, m.index + m[0].length);
    const rs = rango.getClientRects(); if (!rs.length) continue;
    let r = rs[0], palabra = m[0];
    if (rs.length > 1) { // palabra partida en varias líneas (códigos largos)
      let i = 0;
      for (const q of rs) { const n = Math.round(palabra.length * q.width / [...rs].reduce((a, z) => a + z.width, 0)); lineas.push({ y: q.top, h: q.height, x: q.left, x2: q.right, s: palabra.slice(i, i + n) }); i += n; }
      continue;
    }
    const u = lineas[lineas.length - 1];
    if (u && Math.abs(u.y - r.top) < 2) { u.s += ' ' + palabra; u.x2 = r.right; } else lineas.push({ y: r.top, h: r.height, x: r.left, x2: r.right, s: palabra });
  }
  lineas.forEach((l) => {
    const s = may ? l.s.toUpperCase() : l.s, q = g.measureText(s);
    const y = l.y + (l.h - q.fontBoundingBoxAscent - q.fontBoundingBoxDescent) / 2 + q.fontBoundingBoxAscent;
    g.fillText(s, l.x, y);
    if (tachado) g.fillRect(l.x, l.y + l.h * 0.55, l.x2 - l.x, 1.5);
  });
}
function pinta(g, el, zonas) {
  const cs = getComputedStyle(el);
  if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return;
  const r = el.getBoundingClientRect();
  g.save();
  g.globalAlpha *= num(cs.opacity);
  if (el.matches(PULSABLE) && !el.disabled) zonas.push({ el, x: r.left, y: r.top, w: r.width, h: r.height });
  if (el.classList.contains('orb')) { orbe(g, el, r, cs); g.restore(); return; }
  if (el.classList.contains('avatar')) { avatar(g, el, r, cs); g.restore(); return; }
  const radio = cs.borderTopLeftRadius.endsWith('%') ? r.width * num(cs.borderTopLeftRadius) / 100 : num(cs.borderTopLeftRadius);
  if (!nada(cs.backgroundColor)) { g.fillStyle = cs.backgroundColor; caja(g, r.left, r.top, r.width, r.height, radio); g.fill(); }
  if (cs.backgroundImage !== 'none') partir(cs.backgroundImage).reverse().forEach((b) => { const d = degradado(g, b, r); if (d) { g.fillStyle = d; caja(g, r.left, r.top, r.width, r.height, radio); g.fill(); } });
  const borde = num(cs.borderTopWidth), color = cs.borderTopColor;
  if (borde && cs.borderTopStyle !== 'none' && !nada(color)) {
    g.strokeStyle = color; g.lineWidth = borde; g.setLineDash(cs.borderTopStyle === 'dashed' ? [4, 4] : []);
    caja(g, r.left + borde / 2, r.top + borde / 2, r.width - borde, r.height - borde, radio - borde / 2); g.stroke(); g.setLineDash([]);
  }
  if (el.tagName === 'INPUT') {
    g.fillStyle = el.checked ? '#f5c84b' : 'rgba(255,255,255,.14)'; caja(g, r.left, r.top, r.width, r.height, 4); g.fill();
    if (el.checked) { g.strokeStyle = '#1d1606'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(r.left + r.width * 0.22, r.top + r.height * 0.52); g.lineTo(r.left + r.width * 0.43, r.top + r.height * 0.73); g.lineTo(r.left + r.width * 0.8, r.top + r.height * 0.28); g.stroke(); }
    g.restore(); return;
  }
  if (cs.overflowX === 'hidden' || el.tagName === 'TEXTAREA') { caja(g, r.left, r.top, r.width, r.height, radio); g.clip(); }
  if (el.tagName === 'TEXTAREA') {
    g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; g.fillStyle = cs.color; g.textBaseline = 'top'; g.textAlign = 'left';
    const cabe = Math.floor((r.width - 20) / g.measureText('0').width), alto = num(cs.fontSize) * 1.35;
    el.value.split('\n').flatMap((l) => l.match(new RegExp(`.{1,${cabe}}`, 'gu')) || ['']).slice(0, Math.floor((r.height - 12) / alto)).forEach((l, i) => g.fillText(l, r.left + 10, r.top + 10 + i * alto));
    g.restore(); return;
  }
  if (el.id === 'chips' && !el.children.length) {
    const b = getComputedStyle(el, '::before');
    g.font = `400 ${b.fontSize} ${b.fontFamily}`; g.fillStyle = b.color; g.textBaseline = 'middle';
    g.fillText('Coge una bola y acércala a otra para ver su mezcla', r.left + 2, r.top + r.height / 2 + 1);
  }
  if (el.tagName === 'SUMMARY') {
    const abierto = el.parentElement.open, x = r.left + 5, y = r.top + r.height / 2;
    g.fillStyle = cs.color; g.beginPath();
    if (abierto) { g.moveTo(x - 5, y - 3); g.lineTo(x + 5, y - 3); g.lineTo(x, y + 5); } else { g.moveTo(x - 3, y - 5); g.lineTo(x + 5, y); g.lineTo(x - 3, y + 5); }
    g.fill();
  }
  for (const n of el.childNodes) { if (el.tagName === 'DETAILS' && !el.open && n.tagName !== 'SUMMARY') continue; if (n.nodeType === 3) texto(g, n, cs); else if (n.nodeType === 1) pinta(g, n, zonas); }
  g.restore();
}
export function pintarHTML(el, canvas, nitidez) {
  const r = el.getBoundingClientRect(), w = Math.ceil(r.width), h = Math.ceil(r.height);
  const W = Math.ceil(w * nitidez), H = Math.min(4096, Math.ceil(h * nitidez)), cambia = canvas.width !== W || canvas.height !== H;
  if (cambia) { canvas.width = W; canvas.height = H; }
  const g = canvas.getContext('2d'), zonas = [];
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  g.setTransform(nitidez, 0, 0, nitidez, -r.left * nitidez, -r.top * nitidez);
  pinta(g, el, zonas);
  zonas.forEach((z) => { z.x -= r.left; z.y -= r.top; });
  return { w, h, zonas, cambia };
}
