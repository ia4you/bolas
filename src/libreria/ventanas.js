// Las ventanas de la casa: dos hojas que se abren hacia fuera al señalarlas. Con alguna abierta entran el aire, el lago y los pájaros (sonido.js).
import * as THREE from 'three';
import { rotulo, LETRA } from '../persecucion/piezas.js';
import { hornear } from './horno.js';
import { V, cil, Pieza, texturado } from './comun.js';
import { son } from './sonido.js';
const CLARO = 0xe5d6bd, cristal = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; void main(){ float d=v.x*.8+v.y; float b=smoothstep(.62,.72,d)*smoothstep(1.02,.9,d)+.6*smoothstep(1.12,1.15,d)*smoothstep(1.25,1.2,d); gl_FragColor=vec4(.93,.96,1.,.05+.11*b); }' });
export const ventanas = [];
export const abiertas = () => ventanas.reduce((a, v) => Math.max(a, v.ang), 0);
// M: dónde está el hueco (z hacia dentro); w, h: su tamaño; con: para darle la luz calculada; id: nombre en luz.js; foto: el paisaje, que se dibuja antes para que las hojas abiertas se vean fuera
export function crearVentana(g, { M, w, h, ry, id, con, amb, luces, foto, cuarto, arriba = false }) {
  foto.renderOrder = 5; const W = w / 2 - 0.045, H = h - 0.09, hojas = [-1, 1].map((s) => {
    const b = new Pieza('madera'), o = (c, p, e) => b.pon(new THREE.BoxGeometry(e[0], e[1], e[2], Math.ceil(e[0] / 0.3), Math.ceil(e[1] / 0.3), 1), c, p, { dentro: M }), x = s * W / 2, z = 0.008; for (const k of [-1, 1]) { o(CLARO, [x + k * (W / 2 - 0.022), 0, z], [0.042, H, 0.036]); o(CLARO, [x, k * (H / 2 - 0.022), z], [W - 0.086, 0.044, 0.034]); } o(CLARO, [x, h * 0.16, z], [W - 0.086, 0.026, 0.026]);
    if (s > 0) b.de('liso').pon(cil(0.011, 0.011, 0.045, 10), 0xc8a565, [0.022, -0.1, 0.04], { rot: [Math.PI / 2, 0, 0], dentro: M }).pon(new THREE.BoxGeometry(0.018, 0.11, 0.014), 0xc8a565, [0.022, -0.135, 0.062], { dentro: M });
    const eje = V(s * W, 0, 0.008).applyMatrix4(M), m = con(new THREE.Mesh(hornear(b.geo(), { ...amb, luces, id: id + (s < 0 ? 'I' : 'D') }), texturado), { suelta: true }), G = new THREE.Group(); m.geometry.translate(-eje.x, -eje.y, -eje.z); m.renderOrder = 5.1; const c = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.08, H - 0.08), cristal); c.position.copy(V(x, 0, 0.008).applyMatrix4(M)).sub(eje); c.rotation.y = ry; c.renderOrder = 5.2; G.position.copy(eje); G.add(m, c); g.add(G); return [G, s];
  });
  const r = rotulo(420, 130, 0.25); r.malla.position.copy(V(0, arriba ? h / 2 : -h / 2, 0.175).applyMatrix4(M)); r.malla.rotation.y = ry; r.malla.renderOrder = 5.5; g.add(r.malla);
  const E = Object.assign(new THREE.Box3(V(-w / 2, -h / 2 - 0.08, -0.05), V(w / 2, h / 2 + 0.05, 0.18)).applyMatrix4(M), { que: 'ventana', cuarto, abierta: false, ang: 0,
    pintar() { r.escribir(E.abierta + '' + document.fonts.check(`700 40px ${LETRA}`), (c, a, b) => { c.fillStyle = 'rgba(30,26,24,.8)'; c.beginPath(); c.roundRect(4, 4, a - 8, b - 8, 50); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 78px ${LETRA}`; c.fillStyle = '#fff1d6'; c.fillText(E.abierta ? 'Cerrar' : 'Abrir', a / 2, b / 2 + 4); }); },
    usa() { E.abierta = !E.abierta; son.ventana(E.abierta); E.pintar(); },
    mover(dt, t) { const q = E.abierta ? 1 : 0; if (E.ang === q && !q) return; E.ang += (q - E.ang) * (1 - Math.exp(-dt * 2.6)); if (Math.abs(q - E.ang) < 0.002) E.ang = q; for (const [G, s] of hojas) G.rotation.y = -s * E.ang * (1.3 + 0.025 * Math.sin(t * 0.7 + s)); } }); // abierta, el aire la mece un poco
  E.pintar(); ventanas.push(E); return E;
}
