// Juntar formas con su color en una sola malla, y carteles de texto.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const o = new THREE.Object3D(), c = new THREE.Color();
export class Bloque {
  constructor() { this.l = []; }
  pon(geo, color, [x, y, z] = [0, 0, 0], { rot = [0, 0, 0], esc = [1, 1, 1], dentro = null } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
    o.position.set(x, y, z); o.rotation.set(...rot); o.scale.set(...(typeof esc === 'number' ? [esc, esc, esc] : esc)); o.updateMatrix(); g.applyMatrix4(o.matrix); if (dentro) g.applyMatrix4(dentro);
    const n = g.attributes.position.count, k = new Float32Array(n * 3); c.set(color); for (let i = 0; i < n; i++) c.toArray(k, i * 3); g.setAttribute('color', new THREE.BufferAttribute(k, 3)); this.l.push(g); return this;
  }
  geo() { return mergeGeometries(this.l); }
}
export const LETRA = '"Bricolage Grotesque", system-ui, sans-serif';
// Cartel que se puede reescribir
export function rotulo(ancho, alto, metros) {
  const c = document.createElement('canvas'); c.width = ancho; c.height = alto; const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(metros, metros * alto / ancho), new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false, depthWrite: false })); malla.renderOrder = 20;
  let antes = ''; return { malla, escribir(clave, f) { if (clave === antes) return; antes = clave; const g = c.getContext('2d'); g.clearRect(0, 0, ancho, alto); f(g, ancho, alto); tex.needsUpdate = true; } };
}
export function bocadillo(g, w, h, texto, { fondo = '#ffffff', tinta = '#14202a', tam = 54 } = {}) {
  g.font = `700 ${tam}px ${LETRA}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const pal = texto.split(' '), lin = ['']; for (const p of pal) { const t = (lin[lin.length - 1] + ' ' + p).trim(); if (g.measureText(t).width > w - 80 && lin[lin.length - 1]) lin.push(p); else lin[lin.length - 1] = t; }
  const an = Math.min(w, Math.max(...lin.map((l) => g.measureText(l).width)) + 72), al = lin.length * tam * 1.12 + 44; g.fillStyle = fondo; g.beginPath(); g.roundRect((w - an) / 2, (h - al) / 2, an, al, 40); g.fill(); g.fillStyle = tinta; lin.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lin.length - 1) / 2) * tam * 1.12 + 3));
}
