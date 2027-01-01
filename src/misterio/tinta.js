// La tinta de cómic, sin repasar la pantalla entera (en las Quest 2 costaría demasiado):
// - relleno: grises casi planos y un rayado pegado al propio objeto, que mide lo mismo de cerca que de lejos
// - contorno: la misma malla algo más gorda, vista por dentro y en negro; en las cajas, líneas finas en los cantos
// Los modelos vienen de public/misterio/escena1.bin, ya aligerados.
import * as THREE from 'three';
const U = { guia: { value: new THREE.Vector3(0, -9, 0) }, oro: { value: 0 }, rayo: { value: 0 } }; export const tintaU = U;
const TONO = `
  uniform vec3 uGuia; uniform float uOro, uPista, uRayo; varying vec4 vA; varying vec3 vP, vNl, vW;
  float raya(vec2 p, float a, float g){ float s = sin((p.x*cos(a) + p.y*sin(a))*6.2832 + sin(p.x*.21 + p.y*.13)*.7), f = fwidth(p.x) + fwidth(p.y); return smoothstep(g - .1, g + .4, s)*clamp(1.5 - f*2.2, 0., 1.); }
  float rayas(float a, float g){ vec3 n = abs(vNl); vec2 q = n.y > .7 ? vP.xz : vec2(vP.x*sign(vNl.z)*step(.12, n.z) - vP.z*sign(vNl.x)*step(.12, n.x), vP.y); float l = log2(max(vViewPosition.z, .3)*.0095), e = exp2(floor(l)); return mix(raya(q/e, a, g), raya(q/e*.5, a, g), smoothstep(.35, .65, fract(l))); }
  vec3 entintar(vec3 luz, vec3 nor){ float l = dot(luz, vec3(.3333)), t = pow(clamp(l*1.25, 0., 1.), 1./2.2), a = t*5., f = floor(a), g = mix((f + smoothstep(.32, .68, a - f))/5., t, .35);
    g *= 1. - .5*rayas(.8, .5)*smoothstep(.5, .3, t)*smoothstep(.05, .14, t); g *= 1. - .45*rayas(2.3, .55)*smoothstep(.32, .18, t)*smoothstep(.05, .14, t); g = g*.97 + .012;
    vec3 d = uGuia - vW; float o = uOro*clamp(1.15 - length(d*vec3(1., .62, 1.)), 0., 1.); vec3 c = vec3(g) + vec3(1., .62, .2)*o*o*.42*(.25 + g);
    vec3 n = normalize(nor); float b = vA.z*step(.965, dot(n, normalize(vec3(-.25, .75, .75))))*.8; c += b*.6;
    c = mix(c, vec3(.93, .07, .1)*(.34 + .85*g) + b, vA.z*uPista); return c; }`;
// base: un gris fijo (para lo que no trae su propio color) o una imagen
export function tinta({ gris = null, luz = 0, mapa = null, doble = false } = {}) {
  const m = new THREE.MeshLambertMaterial({ map: mapa, side: doble ? THREE.DoubleSide : THREE.FrontSide }), pista = m.userData.pista = { value: 0 }, fijo = gris !== null || mapa; m.userData.tono = [gris ?? 1, luz];
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uGuia: U.guia, uOro: U.oro, uRayo: U.rayo, uPista: pista });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${fijo ? '' : 'attribute vec4 tono;'} varying vec4 vA; varying vec3 vP, vNl, vW;`).replace('#include <project_vertex>', `#include <project_vertex>\n vP = position; vNl = normal; vW = (modelMatrix*vec4(transformed, 1.)).xyz; vA = ${fijo ? `vec4(${Number(Math.sqrt(gris ?? 1)).toFixed(4)}, ${Number(Math.sqrt(luz)).toFixed(4)}, 0., 0.)` : 'tono'};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n`).replace('void main() {', `${TONO}\nvoid main() {`).replace('#include <map_fragment>', `diffuseColor.rgb = vec3(vA.x*vA.x);\n#ifdef USE_MAP\n diffuseColor.rgb = pow(texture2D(map, vMapUv).rgb, vec3(2.2));\n#endif`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = vec3(vA.y*vA.y) + diffuseColor.rgb*uRayo;').replace('#include <opaque_fragment>', 'outgoingLight = entintar(outgoingLight, normal);\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => `tinta${fijo ? gris + '-' + luz : ''}${mapa ? 'm' : ''}`; return m;
}
const ANCHO = 'float ancho(float z){ return clamp(z*.00155, .0009, .0065); }';
export const contorno = (piel = false) => new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: `${piel ? '' : 'attribute vec3 gordo;'} ${ANCHO}\n#include <common>\n#include <skinning_pars_vertex>\nvoid main(){ ${piel ? 'vec3 objectNormal = normal; vec3 transformed = position;\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <skinning_vertex>\n vec3 gordo = objectNormal;' : 'vec3 transformed = position;'} vec4 p = modelViewMatrix*vec4(transformed, 1.); vec3 n = normalize(mat3(modelViewMatrix)*gordo); p.xyz += n*ancho(-p.z); gl_Position = projectionMatrix*p; }`, fragmentShader: 'void main(){ gl_FragColor = vec4(.012, .012, .012, 1.); }' });
const mC = contorno(), mL = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: `attribute vec3 otro; attribute float lado; void main(){ vec4 a = modelViewMatrix*vec4(position, 1.), b = modelViewMatrix*vec4(otro, 1.); if (a.z > -.05 && b.z < a.z) a = mix(a, b, clamp((a.z + .05)/(a.z - b.z), 0., 1.)); vec3 d = normalize(b.xyz - a.xyz), n = normalize(cross(d, a.xyz)); a.xyz += n*lado*clamp(-a.z*.00105, .0007, .005); a.xyz *= .9965; gl_Position = projectionMatrix*a; }`, fragmentShader: 'void main(){ gl_FragColor = vec4(.012, .012, .012, 1.); }' });
let D = null, B = null; export const datos = () => D; export const mTinta = tinta();
export async function traerEscena() { const [j, b] = await Promise.all([fetch('misterio/escena1.json').then((r) => r.ok ? r.json() : Promise.reject(new Error('escena1.json'))), fetch('misterio/escena1.bin').then((r) => r.ok ? r.arrayBuffer() : Promise.reject(new Error('escena1.bin')))]); D = j; B = b; }
const puntos = (T, [o, n], m) => { const q = new T(B, o, n), r = new Float32Array(n); for (let i = 0; i < n; i++) r[i] = q[i] / 65535 * m.e + m.lo[i % 3]; return r; };
export function pieza(nombre, { material = mTinta, sombra = true, linea = true } = {}) { // devuelve un grupo: relleno, contorno y cantos
  const m = D.mallas[nombre], g = new THREE.BufferGeometry(), G = new THREE.Group(), I = m.g ? Uint32Array : Uint16Array; g.setAttribute('position', new THREE.BufferAttribute(puntos(Uint16Array, m.p, m), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(B, ...m.n), 3, true)); g.setAttribute('tono', new THREE.BufferAttribute(new Uint8Array(B, ...m.c), 4, true)); g.setIndex(new THREE.BufferAttribute(new I(B, ...m.i), 1)); g.computeBoundingSphere();
  const r = G.relleno = new THREE.Mesh(g, material); r.castShadow = r.receiveShadow = sombra; G.add(r);
  if (m.h && linea) { const h = new THREE.BufferGeometry(); h.setAttribute('position', g.attributes.position); h.setAttribute('gordo', new THREE.BufferAttribute(new Int8Array(B, ...m.s), 3, true)); h.setIndex(new THREE.BufferAttribute(new I(B, ...m.h), 1)); h.boundingSphere = g.boundingSphere; G.add(new THREE.Mesh(h, mC)); }
  if (m.l && linea) { const e = puntos(Uint16Array, m.l, m), n = e.length / 6, P = new Float32Array(n * 12), O = new Float32Array(n * 12), L = new Float32Array(n * 4), X = []; for (let i = 0; i < n; i++) { const a = e.subarray(i * 6, i * 6 + 3), b = e.subarray(i * 6 + 3, i * 6 + 6); for (let k = 0; k < 4; k++) { const v = i * 4 + k; P.set(k < 2 ? a : b, v * 3); O.set(k < 2 ? b : a, v * 3); L[v] = k === 0 || k === 3 ? 1 : -1; } X.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); } const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(P, 3)); h.setAttribute('otro', new THREE.BufferAttribute(O, 3)); h.setAttribute('lado', new THREE.BufferAttribute(L, 1)); h.setIndex(X); h.boundingSphere = g.boundingSphere; G.add(new THREE.Mesh(h, mL)); }
  return G;
}
// para mallas hechas aquí mismo (ojos, párpados, brazos)
export const conContorno = (malla) => { const g = malla.geometry; if (!g.attributes.gordo) g.setAttribute('gordo', g.attributes.normal); const c = new THREE.Mesh(g, mC); c.frustumCulled = malla.frustumCulled; malla.add(c); return malla; };
