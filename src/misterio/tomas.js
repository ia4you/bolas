// Tomás: solo está en la cabeza del detective. Una figura de luz dorada, sin cara y sin sombra.
import * as THREE from 'three';
import { pieza, tintaU } from './tinta.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ALTO = 1.68;
export function crearTomas() {
  const G = new THREE.Group(), u = { f: { value: 0 }, t: { value: 0 } }; G.scale.setScalar(ALTO); G.visible = false;
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform float t; varying vec3 n, v; varying float y; void main(){ y = position.y; vec3 q = position; q.x += .0035*sin(y*22. + t*2.1)*(1. - smoothstep(.5, .8, y)); vec4 p = modelViewMatrix*vec4(q, 1.); v = -p.xyz; n = normalMatrix*normal; gl_Position = projectionMatrix*p; }', fragmentShader: 'varying vec3 n, v; varying float y; uniform float f, t; void main(){ float r = pow(1. - abs(dot(normalize(n), normalize(v))), 1.6), pie = smoothstep(.1, .55, y); gl_FragColor = vec4(mix(vec3(1., .5, .08), vec3(1., .86, .5), r), 1.)*(.13 + 1.15*r)*pie*f*(.93 + .07*sin(t*3. + y*9.)); }' });
  const P = Object.fromEntries(['senala', 'calma', 'piensa'].map((k) => { const g = pieza('tomas-' + k, { material: m, sombra: false }); G.add(g); g.visible = false; return [k, g]; }));
  const N = 26, mo = new THREE.BufferGeometry(), po = new Float32Array(N * 3), azar = Array.from({ length: N }, () => [Math.random() * 0.34 - 0.17, Math.random(), Math.random() * 0.2 - 0.1, 0.5 + Math.random()]); mo.setAttribute('position', new THREE.BufferAttribute(po, 3)); const mP = new THREE.PointsMaterial({ size: 0.014, color: new THREE.Color(1, 0.76, 0.35), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); const motas = new THREE.Points(mo, mP); motas.frustumCulled = false; G.add(motas);
  let f = 0, meta = 0, sig = null, t = 0;
  return { G, get esta() { return meta > 0; }, get fuerza() { return f; }, boca: V(),
    ven(x, z, giro, gesto, k = 1, reves = false) { /* reves: señala con el otro brazo */ if (meta && Math.hypot(G.position.x - x, G.position.z - z) < 0.01 && P[gesto].visible) return; sig = { x, z, giro, gesto, k, reves }; }, vete() { sig = null; meta = 0; },
    ya() { f = meta = 0; sig = null; G.visible = false; },
    mover(dt) { t += dt; if (sig) { f = Math.max(0, f - dt * 2.6); if (f <= 0) { G.position.set(sig.x, 0, sig.z); G.rotation.y = sig.giro; G.scale.x = sig.reves ? -ALTO : ALTO; for (const k in P) P[k].visible = k === sig.gesto; meta = sig.k; sig = null; } } else f += (meta - f) * (1 - Math.exp(-dt * 1.9)); G.visible = f > 0.01; u.f.value = f; u.t.value = t; mP.opacity = f * 0.9; if (G.visible) { azar.forEach(([x, y, z, v], i) => { const h = (y + t * 0.035 * v) % 1; po[i * 3] = x + 0.02 * Math.sin(t * v + i); po[i * 3 + 1] = 0.03 + h * 0.5; po[i * 3 + 2] = z; }); mo.attributes.position.needsUpdate = true; }
      tintaU.oro.value = f; tintaU.guia.value.set(G.position.x, 1, G.position.z).applyMatrix4(G.parent.matrixWorld); this.boca.set(G.position.x, 1.5, G.position.z); } };
}
