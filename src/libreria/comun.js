// Lo que usan los dos sitios: azar fijo, formas, halos de luz y el paisaje de fondo.
import * as THREE from 'three';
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
// El paisaje es una foto redonda hecha con modelado/libreria. El agua se mueve un poco.
// ojo: desde dónde se hizo la foto; giro: cuánto está girado el sitio; abre: más de 1 para que por la ventana se vea más lago; ve: de 0 (negro) a 1, para que aparezca al cargar
export const paisajeM = (u, ojo) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthWrite: false, fog: false, uniforms: { ...u, foto: { value: null }, ojo: { value: V(...ojo) }, giro: { value: 0 }, abre: { value: 1 }, ve: { value: 0 } },
  vertexShader: 'varying vec3 w; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }',
  fragmentShader: `uniform sampler2D foto; uniform vec3 ojo; uniform float t,giro,abre,ve; varying vec3 w;
  float H(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float N(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y); }
  void main(){ vec3 d=normalize(w-cameraPosition); float c=cos(giro),s=sin(giro); d=vec3(c*d.x-s*d.z,d.y,s*d.x+c*d.z); if(abre>1.) d=normalize(vec3(d.x*abre+.1,d.y*abre+.07,d.z)); vec2 g=vec2(0.);
    if(d.y<-.004){ vec3 p=ojo+d*((-.42-ojo.y)/d.y); float o=-6.5+1.6*sin(p.x*.22)+abs(p.x)*.02-max(0.,-p.x-9.)*.9; float si=smoothstep(1.4,3.4,o-p.z)*smoothstep(-95.,-60.,p.z)*(1.-step(.6,p.x)*step(p.x,abre>1.?60.:5.)); vec2 q=p.xz*vec2(.8,2.2); g=(vec2(N(q+vec2(t*.35,t*.5)),N(q*1.3-vec2(t*.4,t*.3)+9.))-.5)*si*vec2(.004,.0075)*min(1.,12./length(p-ojo)+.25); }
    vec2 uv=vec2(atan(d.x,-d.z)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5)+g; vec3 k=textureLod(foto,uv,0.).rgb; gl_FragColor=vec4((k+(H(gl_FragCoord.xy)-.5)/170.)*ve,1.); }` });
