// Los libros de las preguntas: sus tapas, el que tienes en la mano (se abre solo) y el mensaje que sale.
import * as THREE from 'three';
import { Bloque, LETRA } from '../persecucion/piezas.js';
import { V, PI, C, azar, caja } from './comun.js';
import { ESTANTES } from './textos.js';
import { TAM, LOMOS } from './sala.js';
const [AN, AL] = TAM, PAG = 0xf6ead0, suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, letra = (tam) => `700 ${tam}px ${LETRA}`;
export const partir = (g, t, an) => { const l = ['']; for (const p of t.split(' ')) { const q = (l.at(-1) + ' ' + p).trim(); if (g.measureText(q).width > an && l.at(-1)) l.push(p); else l[l.length - 1] = q; } return l; };
// Tapa de tela con filo dorado, un sol pequeño y la pregunta
function tapa(g, x0, y0, W, t, color, trama) {
  const k = W / 600, H = W * AL / AN; g.save(); g.translate(x0, y0); g.beginPath(); g.rect(0, 0, W, H); g.clip(); g.scale(k, k); const h = H / k; g.fillStyle = '#' + C(color).getHexString(); g.fillRect(0, 0, 600, h);
  if (trama) { const az = azar(9); for (let i = 0; i < 5000; i++) { g.fillStyle = az() < 0.5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.05)'; az() < 0.5 ? g.fillRect(az() * 600, az() * h, 9, 1.5) : g.fillRect(az() * 600, az() * h, 1.5, 9); } }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, 32, h); g.strokeStyle = '#f0cf8c'; g.lineWidth = 8; g.strokeRect(58, 28, 514, h - 56); g.lineWidth = 3; g.strokeRect(76, 46, 478, h - 92);
  g.save(); g.translate(315, 150); g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const a = i * PI / 6, r = i % 2 ? 48 : 60; g.beginPath(); g.moveTo(Math.cos(a) * 37, Math.sin(a) * 37); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); } g.restore();
  g.fillStyle = '#fff6e2'; g.textAlign = 'center'; g.textBaseline = 'middle'; let tam = 92, l; do { g.font = letra(tam); l = partir(g, t, 452); tam -= 4; } while (tam > 50 && (l.length * tam > 430 || l.some((q) => g.measureText(q).width > 462))); l.forEach((q, i) => g.fillText(q, 315, h / 2 + 85 + (i - (l.length - 1) / 2) * tam * 1.14)); g.restore();
}
export const lista = ESTANTES.flatMap((e, i) => e.l.map(([pregunta, mensaje], j) => ({ i, j, pregunta, mensaje, color: e.c, tema: e.n })));

// El lomo: la pregunta escrita a lo largo, en dos renglones si hace falta
function lomo(g, x0, y0, W, H, t, color) {
  g.save(); g.translate(x0, y0); g.beginPath(); g.rect(0, 0, W, H); g.clip(); const c = C(color), d = g.createLinearGradient(0, 0, W, 0); [[0, 0.55], [0.3, 1.02], [0.6, 1], [1, 0.6]].forEach(([k, f]) => d.addColorStop(k, '#' + c.clone().multiplyScalar(f).getHexString())); g.fillStyle = d; g.fillRect(0, 0, W, H);
  const az = azar(9); for (let i = 0; i < 1400; i++) { g.fillStyle = az() < 0.5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.045)'; g.fillRect(az() * W, az() * H, 5, 1); } g.fillStyle = '#e8c680'; for (const y of [0.035, 0.05, 0.95, 0.965]) g.fillRect(0, H * y, W, 3); g.save(); g.translate(W / 2, H * 0.105); g.strokeStyle = '#e8c680'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); g.lineTo(Math.cos(a) * 21, Math.sin(a) * 21); g.stroke(); } g.restore();
  g.translate(W / 2, H * 0.55); g.rotate(PI / 2); g.fillStyle = '#fff4dc'; g.textAlign = 'center'; g.textBaseline = 'middle'; let tam = 74, l; do { g.font = letra(tam); l = partir(g, t, H * 0.77); tam -= 2; } while (tam > 26 && l.length * tam * 1.06 > W * 0.84); l.forEach((q, i) => g.fillText(q, 0, (i - (l.length - 1) / 2) * tam * 1.08 + 2)); g.restore();
}
// ---------- En las baldas ---------- de canto, como en una librería. Todos los lomos van en una sola imagen
export function crearLibros(huecos, padre) {
  const w = 164, h = Math.round(w * AL / LOMOS), c = document.createElement('canvas'); c.width = 1024 * 2; c.height = 1024 * 2; const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c), en = (x) => { const n = x.i * 4 + x.j; return [(n % 12) * (w + 6) + 3, Math.floor(n / 12) * (h + 8) + 3]; }; tex.anisotropy = 8;
  const pintar = () => { g.fillStyle = '#efe2c6'; g.fillRect(0, 0, 2048, 2048); lista.forEach((x) => lomo(g, ...en(x), w, h, x.pregunta, x.color)); tex.needsUpdate = true; }; pintar();
  const libros = lista.map((x) => {
    const q = huecos.find((k) => k.e === x.i && k.l === x.j), geo = new THREE.BoxGeometry(LOMOS, AL, AN).translate(0, 0, -AN / 2), uv = geo.attributes.uv, col = new Float32Array(24 * 3).fill(1), [ex, ey] = en(x), tc = C(x.color); // caras: +x -x +y -y +z -z
    for (let i = 0; i < 24; i++) { const cara = Math.floor(i / 4); if (cara === 4) uv.setXY(i, (ex + uv.getX(i) * w) / 2048, 1 - (ey + (1 - uv.getY(i)) * h) / 2048); else { uv.setXY(i, 0.5, 0.01); (cara < 2 ? tc.clone().multiplyScalar(0.8) : C(0xd8cdb4)).toArray(col, i * 3); } }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, vertexColors: true })), sal = V(Math.sin(q.ry), 0, Math.cos(q.ry)); m.rotation.set(0, q.ry, 0, 'YXZ'); m.position.copy(q.p); padre.add(m); return { ...x, m, casa: q.p.clone(), sal, b: 0, fuera: false };
  });
  const caj = new THREE.Box3(V(-LOMOS / 2 - 0.05, -AL / 2 - 0.02, -0.06), V(LOMOS / 2 + 0.05, AL / 2 + 0.02, 0.07)), inv = new THREE.Matrix4(), rr = new THREE.Ray(), p = V();
  return { libros, pintar,
    apunta(rayo) { let mejor = null; for (const l of libros) { if (l.fuera) continue; if (rr.copy(rayo).applyMatrix4(inv.copy(l.m.matrixWorld).invert()).intersectBox(caj, p)) { const d = p.applyMatrix4(l.m.matrixWorld).distanceTo(rayo.origin); if (!mejor || d < mejor.d) mejor = { l, d }; } } return mejor; },
    cerca(punto) { let mejor = null; for (const l of libros) { if (l.fuera) continue; const d = caj.distanceToPoint(p.copy(punto).applyMatrix4(inv.copy(l.m.matrixWorld).invert())); if (d < 0.05 && (!mejor || d < mejor.d)) mejor = { l, d }; } return mejor; },
    mover(dt, mira) { for (const l of libros) { l.b += ((l === mira ? 1 : 0) - l.b) * (1 - Math.exp(-dt * 9)); l.m.visible = !l.fuera; l.m.position.copy(l.casa).addScaledVector(l.sal, l.b * 0.075); l.m.material.color.setScalar(0.98 + l.b * 0.2); } } };
}

// ---------- En la mano ----------
const renglones = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 170; const g = c.getContext('2d'); g.fillStyle = '#fbf1da'; g.fillRect(0, 0, 128, 170); g.fillStyle = '#d3bb95'; for (let i = 0; i < 9; i++) g.fillRect(18, 22 + i * 14, i === 8 ? 50 : 92, 2.5); return new THREE.CanvasTexture(c); })();
const haloT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,214,150,1)'); d.addColorStop(0.35, 'rgba(255,180,90,.4)'); d.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const CANTO = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), PI / 2), q9 = new THREE.Quaternion(); // en la balda está de canto
export class Tomo {
  constructor(padre, u) {
    const g = this.g = new THREE.Group(); g.visible = false; padre.add(g); this.l = null; this.estado = 'libre'; this.s = 0; this.a = 0; this.luz = 0;
    const c = this.lienzo = document.createElement('canvas'); c.width = 768; c.height = 1024; this.tex = new THREE.CanvasTexture(c); this.tex.anisotropy = 8; this.tela = new THREE.MeshLambertMaterial(); const pag = new THREE.MeshLambertMaterial({ color: PAG }), hoja = new THREE.MeshLambertMaterial({ map: renglones, color: 0xd8cfc4, emissive: 0xffc070, emissiveIntensity: 0 }); this.hoja = hoja;
    const pon = (geo, m, p, padre2) => { const x = new THREE.Mesh(geo, m); x.position.set(...p); padre2.add(x); return x; }, cub = (a, b, d) => new THREE.BoxGeometry(a, b, d), G = this.dentro = new THREE.Group(); g.add(G);
    pon(cub(AN, AL, 0.006), this.tela, [AN / 2, 0, -0.04], G); pon(cub(AN * 0.96, AL * 0.95, 0.026), pag, [AN * 0.48, 0, -0.024], G); pon(new THREE.PlaneGeometry(AN * 0.94, AL * 0.94), hoja, [AN * 0.48, 0, -0.0105], G); this.lomo = pon(cub(0.006, AL, 0.044), this.tela, [0, 0, -0.021], G);
    const T = this.gira = new THREE.Group(); G.add(T); pon(cub(AN, AL, 0.006), this.tela, [AN / 2, 0, 0], T); pon(new THREE.PlaneGeometry(AN, AL), new THREE.MeshLambertMaterial({ map: this.tex, emissive: 0xffffff, emissiveMap: this.tex, emissiveIntensity: 0.16 }), [AN / 2, 0, 0.0035], T); const d = pon(new THREE.PlaneGeometry(AN * 0.94, AL * 0.94), hoja, [AN * 0.48, 0, -0.0095], T); d.rotation.y = PI; pon(cub(AN * 0.96, AL * 0.95, 0.006), pag, [AN * 0.48, 0, -0.006], T);
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); this.halo.scale.setScalar(0.6); this.halo.position.set(0, 0, 0.05); this.halo.renderOrder = 7; g.add(this.halo);
    const n = 46, az = azar(5), P = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) P.set([az(-1, 1), az(), az()], i * 3); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); this.u = { ...u, k: { value: 0 } };
    this.polvo = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform float t,k,alto; varying float a; void main(){ float v=fract(position.y+t*(.09+.07*position.z)); vec3 p=vec3(position.x*(.12+v*.28)+sin(t*.8+position.z*20.)*.02,v*.75,-.05-v*.22+position.z*.06); a=k*smoothstep(0.,.12,v)*(1.-smoothstep(.55,1.,v)); vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=min(90.,projectionMatrix[1][1]*alto*.5*(.012+.016*position.z)/max(.05,-q.z)); }', fragmentShader: 'varying float a; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; gl_FragColor=vec4(vec3(1.,.82,.5)*a*pow(1.-r,1.6)*1.3,1.); }' })); this.polvo.frustumCulled = false; this.polvo.renderOrder = 8; padre.add(this.polvo); this.polvo.visible = false;
    this.p0 = V(); this.q0 = new THREE.Quaternion();
  }
  coger(l) { this.l = l; l.fuera = true; tapa(this.lienzo.getContext('2d'), 0, 0, 768, l.pregunta, l.color, true); this.tex.needsUpdate = true; this.tela.color.set(l.color); this.p0.copy(l.m.position); this.q0.copy(l.m.quaternion).multiply(CANTO); this.estado = 'viene'; this.s = 0; this.a = 0; this.g.visible = true; this.g.position.copy(this.p0); this.g.quaternion.copy(this.q0); this.g.scale.setScalar(1); }
  dejar() { if (!this.l || this.estado === 'vuelve') return; this.estado = 'vuelve'; this.s = 0; this.p0.copy(this.g.position); this.q0.copy(this.g.quaternion); this.a0 = this.a; this.e0 = this.g.scale.x; }
  soltarYa() { if (this.l) { this.l.fuera = false; this.l = null; } this.estado = 'libre'; this.g.visible = this.polvo.visible = false; this.luz = 0; }
  // meta, giro: dónde lo quiere la mano. Devuelve lo que acaba de pasar: 'llega', 'abre' o 'en casa'
  mover(dt, meta, giro, tam) {
    if (this.estado === 'libre') return null; this.s += dt; let pasa = null; const g = this.g, s = this.s;
    if (this.estado === 'viene') { const k = suave(s / 0.85); g.position.lerpVectors(this.p0, meta, k); g.position.y += Math.sin(k * PI) * 0.12; g.quaternion.slerpQuaternions(this.q0, giro, k); g.scale.setScalar(1 + (tam - 1) * k); if (s >= 0.85) { this.estado = 'cerrado'; this.s = 0; pasa = 'llega'; } }
    else if (this.estado === 'vuelve') { const c = suave(s / 0.4), k = suave((s - 0.2) / 0.85), h = V().copy(this.l.casa); this.a = this.a0 * (1 - c); g.position.lerpVectors(this.p0, h, k); g.position.y += Math.sin(k * PI) * 0.1; g.quaternion.slerpQuaternions(this.q0, q9.copy(this.l.m.quaternion).multiply(CANTO), k); g.scale.setScalar(this.e0 + (1 - this.e0) * k); if (s > 1.05) { this.soltarYa(); return 'en casa'; } }
    else { const k = 1 - Math.exp(-dt * 13); g.position.lerp(meta, k); g.quaternion.slerp(giro, k); if (this.estado === 'cerrado' && s > 0.05) { this.estado = 'abierto'; this.s = 0; pasa = 'abre'; } if (this.estado === 'abierto') this.a = suave(this.s / 1.1); }
    this.gira.rotation.y = -this.a * PI * 0.94; this.dentro.position.x = -AN / 2 * (1 - this.a); this.dentro.position.z = 0.02; this.luz += ((this.estado === 'abierto' ? this.a : 0) - this.luz) * (1 - Math.exp(-dt * 5)); this.hoja.emissiveIntensity = this.luz * 0.05; this.halo.material.opacity = this.luz * 0.34; this.u.k.value = this.luz; this.polvo.visible = this.luz > 0.02; this.polvo.position.copy(g.position); this.polvo.rotation.y = Math.atan2(V(0, 0, 1).applyQuaternion(g.quaternion).x, V(0, 0, 1).applyQuaternion(g.quaternion).z); return pasa;
  }
}

// ---------- El mensaje ---------- va apareciendo de arriba abajo, sin prisa
export class Mensaje {
  constructor(padre) {
    const c = this.c = document.createElement('canvas'); c.width = 1536; c.height = 1000; this.tex = new THREE.CanvasTexture(c); this.tex.anisotropy = 8; this.u = { m: { value: this.tex }, ver: { value: 0 }, alto: { value: 1 }, op: { value: 0 } };
    this.malla = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.12 * 1000 / 1536), new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform sampler2D m; uniform float ver,op,alto; varying vec2 v; void main(){ vec4 q=texture2D(m,v); vec2 e=(v-.5)*2.; float b=pow(abs(e.x),4.)+pow(abs(e.y/alto),4.),f=.9*(1.-smoothstep(.45,1.,b)),y=1.-v.y,a=q.a*smoothstep(0.,.16,ver*1.3-y); vec3 c=mix(vec3(.1,.055,.085),q.a>0.?q.rgb/q.a:vec3(1.),a); gl_FragColor=vec4(c,max(f,a)*op); }' })); this.tex.premultiplyAlpha = true; this.malla.visible = false; this.malla.renderOrder = 25; padre.add(this.malla); this.meta = 0; this.lee = 1;
  }
  poner(l, pie) {
    const g = this.c.getContext('2d'), W = 1536, H = 1000; g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; let tam = 82, m; do { g.font = letra(tam); m = partir(g, l.mensaje, 1180); tam -= 4; } while (m.length * tam * 1.3 > 560); tam += 4; const alto = m.length * tam * 1.28, y0 = 505 - alto / 2; this.u.alto.value = Math.min(1, (alto / 2 + 215) / 500);
    g.fillStyle = '#ffcf8c'; g.font = letra(66); g.fillText(l.pregunta, W / 2, y0 - 70); g.fillStyle = '#fff8ea'; g.font = letra(tam); m.forEach((q, i) => g.fillText(q, W / 2, y0 + (i + 0.5) * tam * 1.28)); g.fillStyle = '#d9b48c'; g.font = letra(38); g.fillText(pie, W / 2, y0 + alto + 62); this.tex.needsUpdate = true; this.u.ver.value = 0; this.meta = 1; this.lee = 1.6 + l.mensaje.length * 0.028;
  }
  quitar() { this.meta = 0; }
  mover(dt) { const u = this.u; u.op.value += (this.meta - u.op.value) * (1 - Math.exp(-dt * (this.meta ? 3 : 8))); if (this.meta) u.ver.value = Math.min(1, u.ver.value + dt / this.lee); this.malla.visible = u.op.value > 0.01; }
}
