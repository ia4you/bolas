// Crea las dos fotos redondas de La librería del lago (public/libreria/*.jpg) y la lista de pinos cercanos.
// Se ejecuta con modelado/libreria/fotos.cjs.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Bloque } from '@juego/persecucion/piezas.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, C = (h) => new THREE.Color(h);
let sem = 77; const az = (a = 0, b = 1) => a + (b - a) * ((sem = (sem * 16807) % 2147483647) / 2147483647);
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h2(i, j) * (1 - a) + h2(i + 1, j) * a) * (1 - b) + (h2(i, j + 1) * (1 - a) + h2(i + 1, j + 1) * a) * b; };
const fbm = (x, y, n = 5) => { let s = 0, a = 0.5; for (let i = 0; i < n; i++) { s += a * ruido(x, y); x = x * 2.03 + 17; y = y * 2.03 + 5; a *= 0.5; } return s; };
const paso = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const cil = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), caja = new THREE.BoxGeometry(1, 1, 1), bola = new THREE.SphereGeometry(1, 24, 16);
const lienzo = (w, h, f, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const mate = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, ...o });
const luzM = (c, k = 1) => new THREE.MeshBasicMaterial({ color: C(c).multiplyScalar(k) });
const halo = lienzo(128, 128, (g) => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.25, 'rgba(255,255,255,.42)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); });
const e = new THREE.Scene(), cam = new THREE.PerspectiveCamera(66, 1.6, 0.05, 1500);
const pon = (g, m, p = [0, 0, 0], esc = 1, padre = e) => { const x = new THREE.Mesh(g, m); x.position.set(...p); Array.isArray(esc) ? x.scale.set(...esc) : x.scale.setScalar(esc); x.castShadow = x.receiveShadow = !m.isMeshBasicMaterial && !m.isShaderMaterial; padre.add(x); return x; };
const brillo = (p, s, c, o = 1, padre = e) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(...p); m.scale.setScalar(s); padre.add(m); return m; };

// ---------- Cielo ----------
const HORA = { // arriba, medio, horizonte, niebla, estrellas, luz del sol, ambiente
  tarde: { a: 0x1c2a5c, m: 0x6f5a9a, h: 0xf7a47c, n: 0x9a7f9c, e: 0.55, s: 0xffb487, si: 2.4, c: 0xa8a0d8, t: 0x4a4048, ci: 1.25 },
  noche: { a: 0x070d2a, m: 0x1d2c63, h: 0x6a5c98, n: 0x2c3563, e: 1, s: 0x8fa6ea, si: 1.0, c: 0x6d80cc, t: 0x20243c, ci: 1.0 }
};
const cieloU = { a: { value: C(0) }, m: { value: C(0) }, h: { value: C(0) }, est: { value: 1 } };
const cielo = pon(new THREE.SphereGeometry(900, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: cieloU, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 d; uniform vec3 a,m,h; uniform float est;
  float H(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float N(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y); } float F(vec2 p){ float s=0.,k=.5; for(int i=0;i<6;i++){ s+=k*N(p); p=p*2.03+11.; k*=.5; } return s; }
  void main(){ vec3 v=normalize(d); float y=v.y; vec3 c=mix(h,m,smoothstep(0.,.26,y)); c=mix(c,a,smoothstep(.16,.75,y)); float s=max(0.,dot(v,normalize(vec3(.42,.07,-1.)))); c+=h*(pow(s,9.)*.5+pow(s,90.)*.5);
  vec2 q=v.xz/(max(y,0.)+.18); float n=smoothstep(.47,.8,F(q*vec2(.9,2.)+3.)); c=mix(c,mix(h*1.12,m*1.1,smoothstep(.05,.5,y)),n*.62*smoothstep(.02,.16,y));
  vec2 g=vec2(atan(v.x,v.z)*90.,asin(y)*95.),i=floor(g); float r=H(i); vec2 o=vec2(H(i+3.),H(i+7.))*.6+.2; c+=est*step(.9,r)*smoothstep(.13*r,.0,length(fract(g)-o))*(.35+H(i+9.))*smoothstep(.12,.5,y)*(1.-n);
  gl_FragColor=vec4(c,1.); }` })); cielo.renderOrder = -9;
const amb = new THREE.HemisphereLight(0xffffff, 0x444444, 1), sol = new THREE.DirectionalLight(0xffffff, 1); sol.position.set(16, 13, -26); sol.target.position.set(0, 0, -4); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 80 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.05; e.add(amb, sol, sol.target);
e.fog = new THREE.FogExp2(0xffffff, 0.0085);
const hora = (k) => { const q = HORA[k]; cieloU.a.value.set(q.a); cieloU.m.value.set(q.m); cieloU.h.value.set(q.h); cieloU.est.value = q.e; e.fog.color.set(q.n); sol.color.set(q.s); sol.intensity = q.si; amb.color.set(q.c); amb.groundColor.set(q.t); amb.intensity = q.ci; };

// ---------- Terreno: claro llano, orilla, laderas y montañas ----------
const AGUA = -0.42, orilla = (x) => -6.5 + 1.6 * Math.sin(x * 0.22) + Math.abs(x) * 0.02 - Math.max(0, -x - 9) * 0.9;
const alto = (x, z) => { const d = z - orilla(x) + (fbm(x * 0.3, z * 0.3) - 0.5) * 2; let y = -2.6 + 2.6 * paso(-6, 1.4, d); y += paso(9, 45, Math.hypot(x * 1.0, z - 2)) * paso(-1, 8, d) * (4 + 10 * fbm(x * 0.05 + 9, z * 0.05)); const lejos = paso(58, 120, -z) * 9 + paso(38, 90, Math.abs(x)) * 13; y += lejos * (0.4 + fbm(x * 0.03, z * 0.03 + 7)); return y + (fbm(x * 0.7, z * 0.7) - 0.5) * 0.28 * paso(0, 3, d); };
const camino = (z) => 0.6 + 1.3 * Math.sin((z - 1) * 0.28);
{ const g = new THREE.PlaneGeometry(360, 300, 420, 360).rotateX(-PI / 2), p = g.attributes.position; g.translate(0, 0, -60); // más detalle cerca
  const k = new Float32Array(p.count * 3), c = C(0); for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); x = Math.sign(x) * (Math.abs(x) / 180) ** 1.9 * 180; const zz = (z + 60) / 150; z = -4 + Math.sign(zz) * Math.abs(zz) ** 1.9 * 170; const y = alto(x, z), n = fbm(x * 0.9, z * 0.9), d = z - orilla(x); p.setXYZ(i, x, y, z);
    c.set(0x4d6b3c).lerp(C(0x7c8a48), paso(0.35, 0.7, n)).lerp(C(0x9a8566), 1 - paso(-0.3, 1.7, d + n)); c.lerp(C(0x9b7a58), 0.85 * (1 - paso(0.45, 0.95, Math.abs(x - camino(z)) + n * 0.4)) * paso(-5, -4, z)); c.toArray(k, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(k, 3)); g.computeVertexNormals(); pon(g, mate({ roughness: 1 })); }
for (const [z, h, c, s] of [[-330, 105, 0x7a6d9c, 2], [-240, 66, 0x5c5a88, 5], [-170, 34, 0x40506f, 9]]) { const n = 700, p = [], q = [], K = [], c1 = C(c), nieve = C(0xe9d6dc); const F = 9; for (let i = 0; i <= n; i++) for (let j = 0; j <= F; j++) { const x = (i / n - 0.5) * 1000, r = 1 - Math.abs(2 * fbm(x * 0.0085 + s * 3, s, 6) - 1), H = h * (0.22 + 1.0 * Math.max(0, r - 0.3)) , t = j / F; p.push(x + (fbm(i * 0.2, j * 0.7 + s) - 0.5) * 12, -3 + H * t, z + (1 - t) * 50 + (fbm(i * 0.14, j * 0.5) - 0.5) * 30 * (1 - t)); const y = H * t; const w = c1.clone().lerp(nieve, z < -200 ? paso(h * 0.55, h * 0.8, y + (fbm(i * 0.22, j) - 0.5) * 22) : 0); K.push(w.r, w.g, w.b); if (i < n && j < F) { const a = i * (F + 1) + j, b = a + F + 1; q.push(a, b, a + 1, b, b + 1, a + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(q); g.computeVertexNormals(); const m = pon(g, mate({ fog: true, side: THREE.DoubleSide })); m.castShadow = false; m.receiveShadow = false; }

let pinosCerca;
// ---------- Pinos, hierba, flores y piedras ----------
const lote = (g, m, l, sombra = true) => { const q = new THREE.InstancedMesh(g, m, l.length), o = new THREE.Object3D(); l.forEach(([x, y, z, s, r, k = 1], i) => { o.position.set(x, y, z); o.rotation.set(0, r, 0); o.scale.set(s, s * k, s); o.updateMatrix(); q.setMatrixAt(i, o.matrix); q.setColorAt(i, C(0xffffff).multiplyScalar(az(0.75, 1.15))); }); q.castShadow = sombra; q.receiveShadow = true; q.frustumCulled = false; e.add(q); return q; };
{ const b = new Bloque().pon(cil(0.05, 0.11, 1.6, 7), 0x5b4232, [0, 0.6, 0]), N = 9; for (let k = 0; k < N; k++) { const t = k / (N - 1), R = 0.95 * (1 - t * 0.88), g = new THREE.ConeGeometry(R, 0.95 - t * 0.25, 18, 2, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getX(i), p.getZ(i)); if (y < 0) { const j = Math.round((a / PI + 1) * 9), f = (j % 2 ? 0.74 : 1.12) * (0.88 + 0.24 * h2(j % 18, k)); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); p.setY(i, y - (j % 2 ? -0.1 : 0.1)); } } g.computeVertexNormals(); b.pon(g, C(0x1d4038).lerp(C(0x3f7253), t * 0.8), [0, 1.05 + t * 3.3, 0], { rot: [0, k * 1.3, 0] }); }
  const l = []; for (let i = 0; i < 9000 && l.length < 1500; i++) { const x = az(-110, 110), z = az(-125, 45), y = alto(x, z); if (y < 0.1 || (Math.hypot(x + 1, z - 1) < 11.5) || (Math.abs(x - camino(z)) < 3.4 && z > 0) || (z > 6 && Math.abs(x) < 5)) continue; l.push([x, y - 0.1, z, az(0.9, 1.75) * (Math.hypot(x, z) > 40 ? 1.3 : 1), az(0, 7), az(0.95, 1.35)]); } for (const q of [[-9.2, -3.2, 1.5], [-10.6, 0.5, 1.8], [-8.6, 4.6, 1.3], [9.6, 2.2, 1.7], [8.2, 5.4, 1.35], [10.4, -1.4, 1.4]]) l.push([q[0], alto(q[0], q[1]) - 0.1, q[1], q[2], az(0, 6), 1.2]); const cerca = (q) => Math.hypot(q[0] - 1, q[2] - 5) < 17; window.pinos = l.filter(cerca); pinosCerca = lote(b.geo(), mate({ side: THREE.DoubleSide }), window.pinos); lote(b.geo(), mate({ side: THREE.DoubleSide }), l.filter((q) => !cerca(q))); }
{ const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = 0.8 + 0.4 * fbm(p.getX(i) * 1.4 + 5, p.getY(i) * 1.4 + p.getZ(i) * 1.7); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.62, p.getZ(i) * f); } g.computeVertexNormals(); const l = []; for (let i = 0; i < 190; i++) { const x = az(-30, 34), z = orilla(x) + az(-2, 0.9); if (Math.abs(x - 2.6) < 1.6) continue; l.push([x, alto(x, z) + 0.02, z, az() ** 3 * 0.75 + 0.09, az(0, 7)]); } lote(g, new THREE.MeshStandardMaterial({ color: 0x858494, roughness: 0.95 }), l); }

// ---------- Lago ----------
const lago = new Reflector(new THREE.PlaneGeometry(400, 260), { textureWidth: 2048, textureHeight: 2048, multisample: 4, clipBias: 0.002, shader: { name: 'lago', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, hondo: { value: C(0x14263f) }, onda: { value: new THREE.Vector4(0, 0, 0, 0) }, ojo: { value: V() } },
  vertexShader: 'uniform mat4 textureMatrix; varying vec4 u; varying vec3 w; void main(){ u=textureMatrix*vec4(position,1.); w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 hondo,ojo; uniform vec4 onda; varying vec4 u; varying vec3 w;
  float H(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float N(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y); }
  float A(vec2 p){ float r=length(p-onda.xy); return (N(p*vec2(.9,2.6))+.5*N(p*vec2(2.3,6.)+4.)+.22*N(p*vec2(6.,14.)))*.05 + onda.z*sin(r*5.2)*exp(-r*.3)*.045; }
  void main(){ float E=.03; vec2 n=vec2(A(w.xz+vec2(E,0.))-A(w.xz-vec2(E,0.)),A(w.xz+vec2(0.,E))-A(w.xz-vec2(0.,E)))/(2.*E); vec3 v=normalize(ojo-w); float D=length(ojo-w);
  vec4 q=u; q.xy+=n*vec2(.35,.55)*q.w*min(1.,2.2/(1.+D*.12)*.35); vec3 r=texture2DProj(tDiffuse,q).rgb; float f=.12+.88*pow(1.-max(0.,dot(v,normalize(vec3(-n.x,1.,-n.y)))),2.6); gl_FragColor=vec4(mix(hondo,r*.94,clamp(f,0.,1.)),1.); }` } });
lago.rotation.x = -PI / 2; lago.position.set(0, AGUA, -110); e.add(lago);

const MAD = mate({ roughness: 0.82 }), tabla = (b, x, y, z, w, h, d, c, rot) => b.pon(caja, C(c).multiplyScalar(az(0.86, 1.1)), [x, y, z], { esc: [w, h, d], rot });
// ---------- Embarcadero ----------
const EX = 2.6, FIN = -15.5; { const b = new Bloque(); for (let z = -4.6; z > FIN; z -= 0.205) tabla(b, EX + az(-0.02, 0.02), 0.06 + az(-0.006, 0.006), z, 1.75, 0.055, 0.185, 0x9b7a62); for (const s of [-1, 1]) { b.pon(caja, 0x5c4638, [EX + s * 0.7, -0.03, (FIN - 4.6) / 2], { esc: [0.1, 0.13, -4.6 - FIN] }); for (let z = -5; z >= FIN; z -= 2.6) b.pon(cil(0.075, 0.085, 2.4, 10), C(0x6d5444).multiplyScalar(az(0.8, 1.1)), [EX + s * 0.93, -0.45, z]); } for (const s of [-1, 1]) b.pon(cil(0.05, 0.06, 2.6, 10), 0x6d5444, [EX + s * 0.93, 1.0, FIN + 0.1]); pon(b.geo(), MAD);
  for (const [s, z] of [[-1, -5], [1, -7.6], [-1, -10.2], [1, -12.8]]) farol(EX + s * 0.93, 0.76, z); }
function farol(x, y, z, k = 1, padre = e, luz = true) { const b = new Bloque().pon(cil(0.09, 0.1, 0.03, 8), 0x2c2a36, [0, 0.015, 0]).pon(new THREE.ConeGeometry(0.115, 0.08, 8), 0x2c2a36, [0, 0.27, 0]).pon(new THREE.TorusGeometry(0.045, 0.008, 6, 16), 0x2c2a36, [0, 0.34, 0]); for (let i = 0; i < 4; i++) b.pon(cil(0.006, 0.006, 0.22, 5), 0x2c2a36, [Math.cos(i * PI / 2 + 0.78) * 0.08, 0.12, Math.sin(i * PI / 2 + 0.78) * 0.08]); const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(k); padre.add(g); pon(b.geo(), MAD, [0, 0, 0], 1, g); pon(bola, luzM(0xffbe68, 2.6), [0, 0.11, 0], [0.026, 0.055, 0.026], g); brillo([0, 0.12, 0], 0.95, 0xff9a40, 0.6, g); if (luz) { const l = new THREE.PointLight(0xff9d4a, 2.6, 6, 1.7); l.position.set(0, 0.3, 0); g.add(l); } return g; }

// ---------- Las fotos ---------- seis caras algo más anchas de la cuenta (para que no se noten las juntas) y de ahí a la foto redonda
const OJOS = { fuera: [2, 1.62, 11.2], dentro: [1.1, 1.7, -7] };
window.foto = async (cual, W = 5120) => {
  const L = 2048, r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(L, L); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; hora(cual === 'fuera' ? 'tarde' : 'noche'); pinosCerca.visible = cual === 'dentro';
  const ojo = V(...OJOS[cual]), caras = [], A = 104, k = 1 / Math.tan(A / 2 * PI / 180); cam.fov = A; cam.aspect = 1; cam.position.copy(ojo); cam.updateProjectionMatrix(); lago.material.uniforms.ojo.value.copy(ojo);
  const c = new EffectComposer(r, new THREE.WebGLRenderTarget(L, L, { samples: 4, type: THREE.HalfFloatType })); c.addPass(new RenderPass(e, cam)); c.addPass(new OutputPass());
  for (const [d, u] of [[[1, 0, 0], [0, 1, 0]], [[-1, 0, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]], [[0, 0, 1], [0, 1, 0]], [[0, 0, -1], [0, 1, 0]]]) { cam.up.set(...u); cam.lookAt(ojo.clone().add(V(...d))); cam.updateMatrixWorld(true); c.render(); const q = document.createElement('canvas'); q.width = q.height = L; q.getContext('2d').drawImage(r.domElement, 0, 0); const t = new THREE.CanvasTexture(q); t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; caras.push({ t, m: new THREE.Matrix3().setFromMatrix4(cam.matrixWorldInverse.clone()) }); }
  const H = W / 2, q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, toneMapped: false, uniforms: { f: { value: caras.map((x) => x.t) }, m: { value: caras.map((x) => x.m) }, k: { value: k } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `varying vec2 u; uniform sampler2D f[6]; uniform mat3 m[6]; uniform float k; void main(){ float a=(u.x-.5)*6.2831853,b=(u.y-.5)*3.14159265; vec3 d=vec3(sin(a)*cos(b),sin(b),-cos(a)*cos(b)),s=vec3(0.); float w=0.;
      ${[0, 1, 2, 3, 4, 5].map((i) => `{ vec3 p=m[${i}]*d; if(p.z<0.){ vec2 v=p.xy/-p.z*k; float g=1.-smoothstep(.72,.99,max(abs(v.x),abs(v.y))); if(g>0.){ s+=g*texture2D(f[${i}],v*.5+.5).rgb; w+=g; } } }`).join('\n')} gl_FragColor=vec4(s/w,1.); }` })), es = new THREE.Scene(); es.add(q); r.setSize(W, H); r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(null); r.render(es, new THREE.Camera()); return r.domElement.toDataURL('image/jpeg', 0.9);
};
window.listo = true;
