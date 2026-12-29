// Lo que usan los dos sitios: azar fijo, formas, halos de luz y el paisaje de fondo.
import * as THREE from 'three';
import { Bloque } from '../persecucion/piezas.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, C = (h) => new THREE.Color(h);
export const azar = (s) => (a = 0, b = 1) => a + (b - a) * ((s = (s * 16807) % 2147483647) / 2147483647);
export const cil = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), caja = new THREE.BoxGeometry(1, 1, 1), bola = new THREE.SphereGeometry(1, 14, 9), bolita = new THREE.SphereGeometry(1, 7, 5);
export const tono = (c, k) => C(c).multiplyScalar(k);
// Todos los puntos de luz de un sitio (bombillas, velas, luciérnagas, polvo) en un solo dibujo
export class Luces {
  constructor() { this.l = []; }
  pon(p, tam, color, fuerza = 1, vive = 0) { this.l.push([p, tam, C(color).multiplyScalar(fuerza), vive]); return this; } // vive: 0 quieta, 1 vela, 2 flota, 3 luciérnaga
  malla(u) {
    const n = this.l.length, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3), d = new Float32Array(n * 3); this.l.forEach(([a, t, k, v], i) => { p.set(a, i * 3); k.toArray(c, i * 3); d.set([t, v, i * 1.7], i * 3); }); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('dato', new THREE.BufferAttribute(d, 3));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec3 color, dato; uniform float t, alto; varying vec3 c; void main(){ vec3 p=position; float f=dato.z,v=dato.y,k=1.; if(v>1.5){ p+=vec3(sin(t*.23+f),sin(t*.31+f*2.),cos(t*.19+f*3.))*(v>2.5?.45:.16); k=v>2.5?smoothstep(-.2,.9,sin(t*.9+f*5.)):.6+.4*sin(t*.5+f); } else if(v>.5) k=.88+.12*sin(t*9.+f)*sin(t*5.3+f*2.);
        c=color*k; vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=min(420.,projectionMatrix[1][1]*alto*.5*dato.x/max(.05,-q.z)); }`,
      fragmentShader: 'varying vec3 c; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; float a=pow(1.-r,2.4)+.9*smoothstep(.22,.0,r); gl_FragColor=vec4(c*a,1.); }' })); m.frustumCulled = false; m.renderOrder = 6; return m;
  }
}
// Piezas con veta: cada pieza guarda de qué está hecha y hacia dónde va la fibra (a lo largo de su lado más largo)
export const VETA = { haya: 0, madera: 1, piedra: 2, tela: 3, piel: 4, corteza: 5, liso: 6 }, ESCALA = [1, 1.1, 0.9, 0.5, 0.55, 0.8, 1]; // liso: pintado o esmaltado, sin veta
export class Pieza extends Bloque {
  constructor(que = 'madera') { super(); this.que = que; this.az = azar(311); }
  de(que) { this.que = que; return this; }
  pon(geo, color, p, o = {}) {
    super.pon(geo, color, p, o); const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, e = typeof o.esc === 'number' ? [o.esc, o.esc, o.esc] : o.esc || [1, 1, 1], n = P.count, t = new Float32Array(n * 3), k = VETA[this.que], f = 1 / ESCALA[k], ou = this.az(0, 1), ov = this.az(0, 1); g.computeBoundingBox(); const b = g.boundingBox, m = [(b.max.x - b.min.x) * e[0], (b.max.y - b.min.y) * e[1], (b.max.z - b.min.z) * e[2]], L = m[0] >= m[1] && m[0] >= m[2] ? 0 : m[1] >= m[2] ? 1 : 2, A = V(), B = V(), D = V();
    for (let i = 0; i < n; i += 3) { [A, B, D].forEach((v, j) => v.set(P.getX(i + j) * e[0], P.getY(i + j) * e[1], P.getZ(i + j) * e[2])); const N = B.clone().sub(A).cross(D.clone().sub(A)), a = [Math.abs(N.x), Math.abs(N.y), Math.abs(N.z)], c = a[0] > a[1] && a[0] > a[2] ? 0 : a[1] > a[2] ? 1 : 2, r = [0, 1, 2].filter((q) => q !== c), u = r.includes(L) ? L : r[0], w = r.find((q) => q !== u); [A, B, D].forEach((v, j) => t.set([v.getComponent(u) * f + ou, v.getComponent(w) * f + ov, k], (i + j) * 3)); }
    this.l.at(-1).setAttribute('tx', new THREE.BufferAttribute(t, 3)); return this;
  }
}
export const vetaU = { veta: { value: null }, fuerza: { value: 0 } }; // la foto de las vetas llega después (main.js)
export const texturado = new THREE.ShaderMaterial({ vertexColors: true, uniforms: vetaU, vertexShader: 'attribute vec3 tx; varying vec3 c,q; void main(){ c=color; q=tx; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2DArray veta; uniform float fuerza; varying vec3 c,q; void main(){ vec3 t=fuerza>0.&&q.z<5.5?texture(veta,vec3(q.xy,floor(q.z+.5))).rgb*2.:vec3(1.); gl_FragColor=vec4(c*t,1.); }' });
// Lo que se ve por la ventana es una foto redonda hecha desde fuera (modelado/libreria/ventana.cjs). El agua se mueve un poco.
// ojo: desde dónde se hizo la foto; giro: cuánto está girado el sitio; abre: más de 1 para que por la ventana se vea más lago; ve: de 0 (negro) a 1, para que aparezca al cargar
export const paisajeM = (u, ojo) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthWrite: false, fog: false, uniforms: { ...u, foto: { value: null }, ojo: { value: V(...ojo) }, giro: { value: 0 }, abre: { value: 1 }, ve: { value: 0 } },
  vertexShader: 'varying vec3 w; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }',
  fragmentShader: `uniform sampler2D foto; uniform vec3 ojo; uniform float t,giro,abre,ve; varying vec3 w;
  float H(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float N(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y); }
  void main(){ vec3 d=normalize(w-cameraPosition); float c=cos(giro),s=sin(giro); d=vec3(c*d.x-s*d.z,d.y,s*d.x+c*d.z); if(abre>1.) d=normalize(vec3(d.x*abre+.1,d.y*abre+.07,d.z)); vec2 g=vec2(0.);
    if(d.y<-.012){ vec3 p=ojo+d*((-.42-ojo.y)/d.y); vec2 e=(p.xz-vec2(4.,-58.))/vec2(60.,48.); float si=(1.-smoothstep(.9,1.,length(e)))*(1.-step(1.5,p.x)*step(p.x,3.7)*step(-16.,p.z)); vec2 q=p.xz*vec2(.8,2.2); g=(vec2(N(q+vec2(t*.35,t*.5)),N(q*1.3-vec2(t*.4,t*.3)+9.))-.5)*si*vec2(.002,.004)*min(1.,12./length(p-ojo)+.25); }
    vec2 uv=vec2(atan(d.x,-d.z)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5)+g; vec3 k=textureLod(foto,uv,0.).rgb; gl_FragColor=vec4((k+(H(gl_FragCoord.xy)-.5)/170.)*ve,1.); }` });
