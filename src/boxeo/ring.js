// El pabellón: el ring, las gradas llenas de bolas, los focos y el marcador. Y el color del mundo, que se va cuando te pegan.
import * as THREE from 'three';
import { Bloque, rotulo, LETRA } from '../persecucion/piezas.js';
import { cuerpoBueno } from '../persecucion/bolas.js';
THREE.ColorManagement.enabled = false;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI;
export const CORAL = 0xff6f5e, TURQUESA = 0x35c9bd, ORO = 0xffc93d, MORADO = 0x9a62ff, ROSA = 0xff7eb6;
export const hex = (c) => '#' + c.toString(16).padStart(6, '0');
let sem = 23; const az = (a = 0, b = 1) => a + (b - a) * ((sem = (sem * 16807) % 2147483647) / 2147483647);
const cil = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n), caja = new THREE.BoxGeometry(1, 1, 1), bola = new THREE.SphereGeometry(1, 16, 10);
export const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; };

// ---------- El color del mundo ---------- 1 = todo su color, 0 = gris. Es la vida del jugador: no hace falta barra
export const color = { value: 1 };
export function destenir(m) {
  const antes = m.onBeforeCompile, clave = (Object.hasOwn(m, 'customProgramCacheKey') ? m.customProgramCacheKey() : antes.toString()) + '|gris';
  m.onBeforeCompile = (s, r) => { antes.call(m, s, r); s.uniforms.uColor = color; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uColor;\nvoid main() {').replace('#include <fog_fragment>', '#include <fog_fragment>\n gl_FragColor.rgb = mix(vec3(dot(gl_FragColor.rgb, vec3(0.3, 0.59, 0.11))) * 0.92, gl_FragColor.rgb, uColor);'); };
  m.customProgramCacheKey = () => clave; m.needsUpdate = true; return m;
}
const std = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, ...o });

const RZ = -1.7, L = 3.1;
const mancha = (g, x, y, r, c) => { g.fillStyle = hex(c); g.beginPath(); for (let a = 0; a <= 6.3; a += 0.07) { const f = r * (1 + 0.16 * Math.sin(a * 5 + x) + 0.13 * Math.sin(a * 9 + y) + 0.08 * Math.sin(a * 15 + r)); g.lineTo(x + Math.cos(a) * f, y + Math.sin(a) * f * 0.9); } g.fill(); for (let i = 0; i < 9; i++) { const a = az(0, 6.3), d = r * az(1.2, 1.8); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * az(0.04, 0.13), 0, 7); g.fill(); } };

export function crearRing(todo, renderer) {
  const pon = (g, m, p = [0, 0, 0]) => { const x = new THREE.Mesh(g, destenir(m)); x.position.set(...p); todo.add(x); return x; };
  { const h = new THREE.HemisphereLight(0xcfc4ff, 0x4a3a80, 1.75), k = new THREE.DirectionalLight(0xfff0dc, 2.2), f = new THREE.DirectionalLight(0xfff2e6, 0.95), c = new THREE.DirectionalLight(0x8f7bff, 1.2); k.position.set(2.2, 8, 5); f.position.set(-1.5, 2.2, 5); c.position.set(-6, 3, -8); todo.add(h, k, k.target, f, f.target, c, c.target); }
  pon(new THREE.SphereGeometry(60, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, map: lienzo(16, 512, (g, w, h) => { const d = g.createLinearGradient(0, 0, 0, h); [[0, '#0b0826'], [0.32, '#17113f'], [0.47, '#3b2a86'], [0.56, '#2a1f5c'], [1, '#120d30']].forEach((q) => d.addColorStop(...q)); g.fillStyle = d; g.fillRect(0, 0, w, h); }) })).renderOrder = -5;
  // la lona, los postes y las cuerdas
  const lona = lienzo(1024, 1024, (g, W) => { g.scale(0.5, 0.5); W *= 2; g.fillStyle = '#efe6f5'; g.fillRect(0, 0, W, W); g.strokeStyle = hex(CORAL); g.lineWidth = 60; g.strokeRect(70, 70, W - 140, W - 140); g.strokeStyle = hex(TURQUESA); g.lineWidth = 22; g.strokeRect(150, 150, W - 300, W - 300); g.fillStyle = '#5b3fc4'; g.beginPath(); g.arc(W / 2, W / 2, 430, 0, 7); g.fill(); g.strokeStyle = hex(ORO); g.lineWidth = 26; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `800 170px ${LETRA}`; g.fillText('TUREL', W / 2, W / 2 + 10); g.font = `800 120px ${LETRA}`; g.fillStyle = hex(ORO); g.fillText('BOX', W / 2, W / 2 + 140);
    [[560, 620, 90, CORAL], [1450, 760, 120, TURQUESA], [700, 1500, 80, ORO], [1500, 1420, 95, CORAL], [1180, 480, 60, MORADO], [420, 1080, 65, TURQUESA]].forEach((q) => mancha(g, ...q)); });
  pon(new THREE.PlaneGeometry(L * 2 + 0.5, L * 2 + 0.5).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: lona, color: 0xcfc6de, roughness: 0.85 }), [0, 0, RZ]);
  const b = new Bloque(), Cs = [CORAL, 0xfff6ea, TURQUESA]; b.pon(caja, 0x5b3fc4, [0, -0.08, RZ], { esc: [L * 2 + 0.9, 0.12, L * 2 + 0.9] }).pon(caja, 0x2a1f5c, [0, -0.68, RZ], { esc: [L * 2 + 0.7, 1.1, L * 2 + 0.7] });
  for (const x of [-1, 1]) for (const z of [-1, 1]) { b.pon(cil(0.055, 0.055, 1.75), 0xd8dcec, [x * L, 0.82, RZ + z * L]).pon(bola, ORO, [x * L, 1.73, RZ + z * L], { esc: 0.085 }); for (const y of [0.55, 0.95, 1.35]) b.pon(new THREE.CapsuleGeometry(0.09, 0.2, 4, 12), x < 0 ? CORAL : TURQUESA, [x * (L - 0.13), y, RZ + z * (L - 0.13)]); }
  [0.55, 0.95, 1.35].forEach((y, i) => { for (const q of [-1, 1]) b.pon(cil(0.026, 0.026, L * 2 - 0.2, 8), Cs[i], [0, y, RZ + q * (L - 0.06)], { rot: [0, 0, PI / 2] }).pon(cil(0.026, 0.026, L * 2 - 0.2, 8), Cs[i], [q * (L - 0.06), y, RZ], { rot: [PI / 2, 0, 0] }); });
  // la estructura de los focos
  const H = 5.2, R = 3.6; for (const q of [-1, 1]) for (const d of [-0.16, 0.16]) for (const y of [0, 0.32]) b.pon(cil(0.03, 0.03, R * 2 + 0.6, 6), 0x8f86c8, [0, H + y, RZ + q * R + d], { rot: [0, 0, PI / 2] }).pon(cil(0.03, 0.03, R * 2 + 0.6, 6), 0x8f86c8, [q * R + d, H + y, RZ], { rot: [PI / 2, 0, 0] });
  pon(b.geo(), std({ roughness: 0.4 }));
  // las gradas
  const FILAS = 8, sitios = [], grada = new Bloque(); for (let f = 0; f < FILAS; f++) { const r = 6.4 + f * 1.05, y = -0.95 + f * 0.62, n = Math.floor(r * 2.9); grada.pon(new THREE.CylinderGeometry(r + 0.52, r + 0.52, 0.62, 48, 1, true), f % 2 ? 0x2b2358 : 0x32296a, [0, y - 0.31, RZ]).pon(new THREE.RingGeometry(r - 0.53, r + 0.52, 48).rotateX(-PI / 2), 0x3a3078, [0, y, RZ]); for (let i = 0; i < n; i++) { const a = (i + (f % 2) * 0.5) / n * 2 * PI + az(-0.02, 0.02); sitios.push([Math.cos(a) * r, y, RZ + Math.sin(a) * r, az(0.34, 0.42)]); } }
  pon(grada.geo(), std({ roughness: 0.9, side: THREE.DoubleSide }));
  // El público son fotos: cada bola se dibuja una vez y luego se repite. Cientos de bolas cuestan lo que una
  const T = 256, foto = new THREE.WebGLRenderTarget(T * 4, T, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, samples: 4 }), es = new THREE.Scene(), ca = new THREE.OrthographicCamera(-1.35, 1.35, 1.75, -1.1, 0.1, 10), mat = std({ roughness: 0.4 });
  es.add(new THREE.HemisphereLight(0xe6deff, 0x5a4a90, 1.7)); { const k = new THREE.DirectionalLight(0xfff0dc, 1.7); k.position.set(1, 3, 3); es.add(k); } ca.position.z = 5; const col = new THREE.Color(); renderer.getClearColor(col); const al = renderer.getClearAlpha(), auto = renderer.autoClear; renderer.setClearColor(0xb9aee0, 0); renderer.setRenderTarget(foto); renderer.clear(); renderer.autoClear = false;
  // las cuatro en una sola pasada: el navegador de las Quest borra lo anterior entre pasada y pasada
  const cuatro = [0, 1, 2, 3].map((i) => { const m = new THREE.Mesh(cuerpoBueno(i), mat); m.position.x = i * 2.7; es.add(m); return m; }); ca.right = 1.35 + 3 * 2.7; ca.updateProjectionMatrix(); renderer.render(es, ca); cuatro.forEach((m) => m.geometry.dispose()); renderer.setRenderTarget(null); renderer.setClearColor(col, al); renderer.autoClear = auto;
  const pu = { uT: { value: 0 }, uAnimo: { value: 0.3 }, uFoto: { value: foto.texture }, uColor: color }, gente = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1.0556).translate(0, 0.12, 0), new THREE.ShaderMaterial({ uniforms: pu,
    vertexShader: `uniform float uT, uAnimo; varying vec2 u; varying float luz; void main(){ vec3 p = instanceMatrix[3].xyz; float s = instanceMatrix[0].x, q = instanceMatrix[1].x, f = fract(q * 7.31) * 6.283; u = vec2((uv.x + floor(fract(q) * 4.)) * .25, uv.y); luz = .85 + .3 * fract(q * 3.7);
      float salta = abs(sin(uT * (3. + 2. * fract(q * 5.1)) + f)); p.y += s * (.95 + uAnimo * salta * .9 * step(.35 - uAnimo * .3, fract(q * 2.3))); vec2 d = normalize(vec2(0., ${RZ.toFixed(1)}) - p.xz); float a = .12 * sin(uT * 2. + f); vec2 e = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xy * s * 2.7; gl_Position = projectionMatrix * modelViewMatrix * vec4(p + vec3(d.y * e.x, e.y, -d.x * e.x), 1.); }`,
    fragmentShader: 'uniform sampler2D uFoto; uniform float uColor; varying vec2 u; varying float luz; void main(){ vec4 c = texture2D(uFoto, u); if (c.a < .5) discard; c.rgb *= luz * vec3(.86, .82, 1.); gl_FragColor = vec4(mix(vec3(dot(c.rgb, vec3(.3, .59, .11))) * .92, c.rgb, uColor), 1.); }', side: THREE.DoubleSide }), sitios.length), M = new THREE.Matrix4();
  sitios.forEach(([x, y, z, s], i) => { M.identity().setPosition(x, y, z); M.elements[0] = s; M.elements[4] = az(0, 1) * 0.9999; gente.setMatrixAt(i, M); }); gente.frustumCulled = false; todo.add(gente);
  // carteles del público
  const apoyo = ['¡LULA!', '¡TÚ PUEDES!', '¡PINTA!', '♥'].map((t, i) => { const [x, y, z, c] = [[-3.4, 2.05, -8.3, CORAL], [3.3, 1.95, -8.2, TURQUESA], [-6.2, 2.1, -6.4, ORO], [5.7, 2.0, -6.9, ROSA]][i], q = rotulo(520, 240, i === 3 ? 0.9 : 1.5); q.malla.position.set(x, y, z); q.malla.rotation.set(0, -x * 0.09, x * 0.012); q.malla.renderOrder = 1; destenir(q.malla.material); todo.add(q.malla); return (tx) => q.escribir(tx, (g, w, h) => { g.fillStyle = hex(c); g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 28); g.fill(); g.fillStyle = '#1b1440'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${tx.length > 7 ? 74 : 110}px ${LETRA}`; g.fillText(tx, w / 2, h / 2 + 6); }); });
  const rotular = (n) => ['¡' + n.toUpperCase() + '!', '¡TÚ PUEDES!', '¡PINTA!', '♥'].forEach((t, i) => apoyo[i](t));
  // la luz de los focos
  const conos = [[-3.4, 0xffb0a0], [-1.2, 0xfff0d0], [1.2, 0xfff0d0], [3.4, 0x9ff0e6]].map(([x, c]) => { const m = new THREE.Mesh(cil(0.1, 1.15, H + 0.2, 28), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(c) }, uColor: color }, vertexShader: 'varying vec2 u; varying vec3 n, v; void main(){ u = uv; n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec2 u; varying vec3 n, v; uniform vec3 c; uniform float uColor; void main(){ float f = pow(abs(dot(normalize(n), v)), 1.6); gl_FragColor = vec4(mix(vec3(.75), c, uColor), .26 * f * pow(u.y, 1.4)); }' })); m.position.set(x * 0.72, H / 2, RZ - 2.6); m.rotation.set(0.35, 0, x * 0.1); m.renderOrder = 3; todo.add(m); return m; });
  // el marcador, colgado al fondo
  const mar = rotulo(1240, 420, 3.1); mar.malla.position.set(0, 3.45, -5.6); mar.malla.renderOrder = 2; destenir(mar.malla.material); todo.add(mar.malla);
  function marcador(titulo, tiempo, tu, el, nombre, pie, c) {
    mar.escribir([titulo, tiempo, tu, el, nombre, pie].join('|'), (g, w, h) => { g.textBaseline = 'alphabetic'; g.fillStyle = '#120d30'; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 50); g.fill(); g.strokeStyle = '#6d58d8'; g.lineWidth = 12; g.stroke(); g.textAlign = 'center'; g.fillStyle = '#c9bfff'; g.font = `700 54px ${LETRA}`; g.fillText(titulo, w / 2, 90); g.fillStyle = '#fff'; g.font = `800 ${tiempo.length > 5 ? 120 : 190}px ${LETRA}`; g.fillText(tiempo, w / 2, tiempo.length > 5 ? 240 : 275);
      const lado = (x0, t, n, k) => { g.fillStyle = k; g.font = `800 58px ${LETRA}`; g.fillText(t, x0, 118); for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(x0 + (i - 0.5) * 84, 205, 30, 0, 7); g.fillStyle = i < n ? k : '#372c74'; g.fill(); } g.fillStyle = '#c9bfff'; g.font = `700 36px ${LETRA}`; g.fillText('asaltos', x0, 288); }; lado(185, 'TÚ', tu, hex(CORAL)); lado(w - 185, nombre.toUpperCase(), el, hex(c)); g.fillStyle = '#c9bfff'; g.font = `700 44px ${LETRA}`; g.fillText(pie, w / 2, 370); });
  }
  let animo = 0.3; return { rotular, marcador, tablero: mar.malla, RZ, L, gente, aligerar: () => { conos.forEach((m) => { m.visible = false; }); }, animar: (a) => { animo = Math.max(animo, a); }, mover(t, dt, base) { animo += (base - animo) * Math.min(1, dt * 0.7); pu.uT.value = t; pu.uAnimo.value = animo; } };
}
