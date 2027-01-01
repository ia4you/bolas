// La galería: un camino sobre las nubes y los juegos flotando a los lados, cada uno dentro de su burbuja.
import * as THREE from 'three';
import { rotulo, LETRA } from '../persecucion/piezas.js';
THREE.ColorManagement.enabled = false;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), corta = THREE.MathUtils.clamp, PI = Math.PI;
let sem = 23; const az = (a = 0, b = 1) => a + (b - a) * ((sem = (sem * 16807) % 2147483647) / 2147483647);
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };
export const escena = new THREE.Scene();
const pon = (g, m, p = [0, 0, 0], padre = escena) => { const x = new THREE.Mesh(g, m); x.position.set(...p); padre.add(x); return x; };

// ---------- Cielo con nubes pintadas, y unas pocas nubes de verdad cerca ----------
{ const h = new THREE.HemisphereLight(0xfff0ea, 0x7a6aa8, 2.3), k = new THREE.DirectionalLight(0xffe2c4, 2.2), l = new THREE.DirectionalLight(0x9fc8ff, 0.8); k.position.set(-5, 9, 7); l.position.set(6, 3, -6); escena.add(h, k, l); }
const TONOS = ['255,227,207', '246,195,196', '217,180,221', '255,240,223'];
export const cielo = pon(new THREE.SphereGeometry(400, 40, 28), new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, map: lienzo(2048, 1024, (g, W, H) => {
  const d = g.createLinearGradient(0, 0, 0, H); [[0, '#141b4a'], [0.25, '#2b3b86'], [0.4, '#7a62b4'], [0.47, '#ef8f92'], [0.505, '#ffd2a0'], [0.56, '#c78fb6'], [1, '#6a5aa6']].forEach((q) => d.addColorStop(...q)); g.fillStyle = d; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 700; i++) { const y = az() ** 1.6 * H * 0.4; g.fillStyle = `rgba(255,255,255,${az(0.2, 0.9) * (1 - y / H / 0.42)})`; g.beginPath(); g.arc(az() * W, y, az(0.5, 1.5), 0, 7); g.fill(); }
  for (let i = 0; i < 950; i++) { const k = (i / 950) ** 1.7, y = H * (0.515 + k * 0.4), x = az() * W, R = 16 + k * 150, c = TONOS[Math.floor(az() * 4)]; for (const w of [-W, 0, W]) { if (x + w < -R * 2 || x + w > W + R * 2) continue; g.save(); g.translate(x + w, y); g.scale(1.9, 0.75); const s = g.createRadialGradient(0, -R * 0.2, 0, 0, 0, R); s.addColorStop(0, `rgba(${c},.34)`); s.addColorStop(1, `rgba(${c},0)`); g.fillStyle = s; g.fillRect(-R, -R, R * 2, R * 2); g.restore(); } }
}) })); cielo.renderOrder = -5;
const nubes = (() => {
  const n = 46, t = lienzo(256, 256, (g) => { for (let i = 0; i < 26; i++) { const a = az() * 6.3, r = az() ** 0.7 * 66, x = 128 + Math.cos(a) * r * 1.1, y = 138 + Math.sin(a) * r * 0.55, R = az(26, 50), d = g.createRadialGradient(x, y - 6, 0, x, y, R); d.addColorStop(0, 'rgba(255,255,255,.5)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); } });
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: t }, s: { value: 0 } },
    vertexShader: 'uniform float s; varying vec2 u; varying vec3 c; void main(){ u = uv; c = instanceColor; vec3 p = instanceMatrix[3].xyz; p.x += sin(s*.05+p.z)*1.2; float w = instanceMatrix[0].x; vec3 a = p-cameraPosition; vec3 r = normalize(vec3(-a.z,0.,a.x)); gl_Position = projectionMatrix*viewMatrix*vec4(p+r*position.x*w+vec3(0.,position.y*w*.55,0.),1.); }',
    fragmentShader: 'uniform sampler2D t; varying vec2 u; varying vec3 c; void main(){ gl_FragColor = vec4(c, texture2D(t,u).a*.8); }' }), n); m.frustumCulled = false; m.renderOrder = -4;
  const M = new THREE.Matrix4(), C = new THREE.Color(); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + az(0, 0.2), r = az(9, 34); M.makeScale(8 + r * 0.25, 1, 1).setPosition(Math.cos(a) * r, -3.6 - r * 0.07 - az(), -11 + Math.sin(a) * (r + 9)); m.setMatrixAt(i, M); m.setColorAt(i, C.set(`rgb(${TONOS[i % 4]})`)); } escena.add(m); return m;
})();

// ---------- El camino ----------
export const suelo = new THREE.Group(); escena.add(suelo); // camino y charcos: se esconden cuando una burbuja te rodea
export const curva = (z) => 1.25 * Math.sin(-z * 0.23), ANCHO = 1.15, FIN = -44.1, PRINCIPIO = 2.2;
{ const n = 120, p = [], u = [], q = [], z0 = PRINCIPIO + 1.2, z1 = FIN - 1.2; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n, k = (curva(z - 0.1) - curva(z + 0.1)) / 0.2, l = Math.hypot(1, k), an = ANCHO * Math.min(1, Math.sqrt(Math.max(0.02, Math.min(z0 - z, z - z1) / 1.2))); for (const s of [-1, 1]) { p.push(curva(z) + s * an / l, 0, z + s * an * k / l); u.push((s + 1) / 2, i / n * 12); } if (i < n) { const a = i * 2; q.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(q);
  const t = lienzo(512, 512, (c) => { c.fillStyle = '#ffd6bf'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f9c9b4' : '#ffe0cb'; c.beginPath(); c.roundRect(58, i * 64 + 3, 396, 58, 14); c.fill(); } [['#ff6f5e', 0], ['#ffc93d', 1], ['#35c9bd', 2]].forEach(([k, i]) => { c.fillStyle = k; c.fillRect(i * 17, 0, 17, 512); c.fillRect(512 - (i + 1) * 17, 0, 17, 512); }); }); t.wrapT = THREE.RepeatWrapping;
  pon(g, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }), [0, 0, 0], suelo); pon(g, new THREE.MeshBasicMaterial({ color: 0xa87ba6, side: THREE.DoubleSide }), [0, -0.09, 0], suelo); }

// ---------- Los juegos ---------- En el orden del camino: el más nuevo va el primero, que es el que se ve al entrar
export const R = 1.75;
export const JUEGOS = [
  { id: 'misterio', url: '/misterio/', n: 'La última luz del faro', s: 'Un misterio en blanco y negro', c: 0xe2e2e2, z: -4.6, l: -1, cielo: ['#0c0c0e', '#3c3c40', '#a8a8a8'] },
  { id: 'libreria', url: '/libreria/', n: 'La librería del lago', s: 'Un refugio con libros', c: 0xf2b36b, z: -7.2, l: 1, cielo: ['#1c2350', '#6a4f8c', '#f0a878'] },
  { id: 'boxeo', url: '/boxeo/', n: 'Turel Box', s: 'Un torneo de boxeo', c: 0xff4d6d, z: -11.4, l: -1, cielo: ['#17113f', '#4a2f9a', '#c98ae0'] },
  { id: 'aleman', url: '/aleman/', n: 'El pueblo alemán', s: 'Aprende alemán jugando', c: 0xffa14d, z: -14.2, l: 1, cielo: ['#4a30c8', '#d77fc4', '#ffe0b0'] },
  { id: 'mezcla', url: '/mezcla/', n: 'Mezcla Oculta', s: 'Descubre el color escondido', c: 0x5fd3a4, z: -18.4, l: -1, cielo: ['#0f3b3a', '#2f8a72', '#bfe8b0'] },
  { id: 'persecucion', url: '/persecucion/', n: 'La persecución', s: 'Atrapa a las bolas malas', c: 0x4f8dff, z: -21.4, l: 1, cielo: ['#0d2140', '#27607a', '#8fd0c4'] },
  { id: 'fitness', url: '/fitness/', n: 'A golpe de bola', s: 'Ejercicio con música', c: 0xff6f5e, z: -25.6, l: -1, cielo: ['#8a4a8c', '#ff8f7a', '#ffd9a0'] },
  { id: 'turel', url: '/turel/', n: 'Universo Turel', s: 'Naves y pincel de luz', c: 0xa27bff, z: -28.6, l: 1, cielo: ['#070a22', '#2b1d62', '#7a3a90'] },
  { id: 'ruleta', url: '/ruleta/', n: 'La ruleta', s: 'Elige número y a girar', c: 0xffc93d, z: -32.8, l: -1, cielo: ['#3a2136', '#7d3f5c', '#c4705c'] },
  { id: 'taller', url: '/taller/', n: 'El taller', s: 'Crea tu personaje', c: 0xff7eb6, z: -35.8, l: 1, cielo: ['#7cc4ee', '#c4e8f6', '#fff3da'] },
  { id: 'consulta', url: '/consulta/', n: 'La consulta', s: 'Aprende alemán médico', c: 0x2fd0bd, z: -40, l: -1, cielo: ['#2c8f8c', '#8fdccb', '#e6f8ee'] }
];
const pompaM = (c) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color(c) }, b: { value: 0 } },
  vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 w = modelMatrix*vec4(position,1.); n = mat3(modelMatrix)*normal; v = cameraPosition-w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
  fragmentShader: `varying vec3 n; varying vec3 v; uniform vec3 c; uniform float b; void main(){ vec3 N = normalize(n), W = normalize(v); float f = 1.-max(0.,dot(N,W)); vec3 iris = .5+.5*cos(6.283*(f*1.3+N.y*.35+vec3(0.,.33,.67)));
    float h = max(0.,dot(N,normalize(vec3(-.447,.745,.497)+W))), s = pow(h,260.), s2 = pow(h,14.), k = f*f*f; vec3 col = mix(vec3(1.),mix(c,iris,.35),.55);
    gl_FragColor = vec4(mix(col+s,c*1.1+.25,b*.6), clamp(.04+.85*k+b*(.16+.5*f*sqrt(f))+s*.75+s2*.07,0.,1.)); }` });
const E = new THREE.SphereGeometry(R, 56, 36), F = new THREE.SphereGeometry(R * 0.985, 40, 28), charcoG = new THREE.PlaneGeometry(4.3, 4.3).rotateX(-PI / 2), dentroM = new THREE.MeshLambertMaterial({ vertexColors: true });
const charcoT = lienzo(512, 512, (c) => { c.fillStyle = '#fff'; const b = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }; b(256, 256, 165); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + az(-0.15, 0.15), q = az(150, 200); b(256 + Math.cos(a) * q, 256 + Math.sin(a) * q, az(22, 46)); } });
for (const j of JUEGOS) {
  const x = curva(j.z) + j.l * (ANCHO + R + 0.12); j.casa = V(x, 2.02, j.z); j.g = new THREE.Group(); j.g.position.copy(j.casa); j.giro = Math.atan2(curva(j.z + 2.6) - x, 2.6); j.g.rotation.y = j.giro; escena.add(j.g); j.b = 0; j.fase = j.z;
  j.cielo = pon(F, new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: lienzo(16, 256, (c, w, h) => { const d = c.createLinearGradient(0, 0, 0, h); d.addColorStop(0.1, j.cielo[0]); d.addColorStop(0.45, j.cielo[1]); d.addColorStop(0.68, j.cielo[2]); c.fillStyle = d; c.fillRect(0, 0, w, h); }) }), [0, 0, 0], j.g);
  j.dentro = new THREE.Group(); j.g.add(j.dentro); j.pompa = pon(E, pompaM(j.c), [0, 0, 0], j.g); j.pompa.renderOrder = 8; j.pompa.userData.juego = j;
  j.charco = pon(charcoG, new THREE.MeshBasicMaterial({ map: charcoT, color: j.c, transparent: true, depthWrite: false, opacity: 0.92 }), [x - j.l * 0.35, -0.02, j.z], suelo); j.charco.rotation.y = j.z; j.charco.renderOrder = -1;
  const r = rotulo(1000, 300, 2.1); j.pintar = () => r.escribir(document.fonts.check(`800 40px ${LETRA}`) + '', (c, w, h) => { c.fillStyle = 'rgba(20,18,46,.92)'; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 70); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = `800 118px ${LETRA}`; const an = c.measureText(j.n).width; if (an > w - 110) c.font = `800 ${Math.floor(118 * (w - 110) / an)}px ${LETRA}`; c.fillText(j.n, w / 2, 118); c.fillStyle = '#' + new THREE.Color(j.c).lerp(new THREE.Color(0xffffff), 0.45).getHexString(); c.font = '600 58px "Instrument Sans", sans-serif'; c.fillText(j.s, w / 2, 224); });
  r.malla.position.set(0, -1.36, 1.42); r.malla.rotation.x = -0.18; r.malla.renderOrder = 12; j.g.add(r.malla); j.cartel = r.malla;
}
Promise.all(['800 40px "Bricolage Grotesque"', '700 40px "Bricolage Grotesque"', '600 40px "Instrument Sans"'].map((q) => document.fonts.load(q))).finally(() => JUEGOS.forEach((j) => j.pintar()));
async function traer(j) {
  const b = await fetch(`/galeria/${j.id}.bin`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(j.id)))), [v, n] = new Uint32Array(b, 0, 2), g = new THREE.BufferGeometry(), at = (x) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(x, 4), 3, 0, true);
  g.setAttribute('position', at(new Int16Array(b, 8, v * 4))); g.setAttribute('normal', at(new Int8Array(b, 8 + v * 8, v * 4))); g.setAttribute('color', at(new Uint8Array(b, 8 + v * 12, v * 4))); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, 8 + v * 16, n), 1)); g.boundingSphere = new THREE.Sphere(V(), R / (32767 / 16000));
  const m = new THREE.Mesh(g, dentroM); m.scale.setScalar(32767 / 16000); j.dentro.add(m);
}
export const llenar = () => Promise.allSettled(JUEGOS.map(traer));
// abierto: el juego que te está rodeando, con a de 0 a 1
// dentro: con las gafas puestas. Fuera, la portada solo enseña el cielo
export function mover(dt, t, { sobre, abierto, a, cabeza, dentro }) {
  nubes.material.uniforms.s.value = t; nubes.visible = !(abierto && a > 0.45); suelo.visible = dentro && nubes.visible;
  for (const j of JUEGOS) {
    j.g.visible = dentro;
    j.b += ((j === sobre ? 1 : 0) - j.b) * (1 - Math.exp(-dt * 10)); j.pompa.material.uniforms.b.value = j.b * 0.55; const flota = 0.07 * Math.sin(t * 0.8 + j.fase); j.dentro.rotation.y = 0.16 * Math.sin(t * 0.35 + j.fase); j.g.position.copy(j.casa); j.g.position.y += flota; j.g.scale.setScalar(1 + j.b * 0.04); j.dentro.scale.setScalar(1); j.dentro.visible = j.cartel.visible = true;
    if (j === abierto) { const s = a * a * (3 - 2 * a); j.g.position.lerp(cabeza, s); j.g.scale.setScalar(1 + s * 1.5); j.dentro.scale.setScalar(Math.max(0.001, 1 - a * 2)); j.dentro.visible = a < 0.5; j.cartel.visible = a < 0.15; }
  }
}
