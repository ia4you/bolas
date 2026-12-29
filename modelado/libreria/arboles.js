// Hace los árboles con ez-tree (MIT): una malla ligera de cada uno para verlos de cerca y una foto para verlos de lejos.
// Se ejecuta con modelado/libreria/arboles.cjs, que deja public/libreria/arboles.bin y lejos.webp.
import * as THREE from 'three';
import { Tree, TreePreset } from '@dgreenheck/ez-tree';
THREE.ColorManagement.enabled = false;
// corteza y hoja: capas de bosque.webp. alto: metros. copas: cambios para la malla ligera
const CLASES = [
  { n: 'pino1', base: 'Pine Medium', semilla: 13977, alto: 13, corteza: 0, hoja: 3, desde: 0.36, ligera: { c0: 40, hojas: 9, tam: 2.8 } },
  { n: 'pino2', base: 'Pine Large', semilla: 4021, alto: 17, corteza: 0, hoja: 3, desde: 0.34, ligera: { c0: 42, hojas: 9, tam: 3.2 } },
  { n: 'pino3', base: 'Pine Small', semilla: 902, alto: 6.5, corteza: 0, hoja: 3, ligera: { c0: 36, hojas: 8, tam: 2.3 } },
  { n: 'abedul', base: 'Aspen Medium', semilla: 18020, alto: 12, corteza: 1, hoja: 4, ligera: { hojas: 9, tam: 3.0 } },
  { n: 'roble', base: 'Oak Medium', semilla: 35729, alto: 11, corteza: 2, hoja: 5, ligera: { hojas: 5, tam: 5.2 } },
  { n: 'mata', base: 'Bush 1', semilla: 77, alto: 1.5, corteza: 2, hoja: 5, ligera: { hojas: 3, tam: 3.2 } }
];
const crear = (c, ligera) => {
  const t = new Tree(); t.loadPreset(c.base); const o = t.options; o.seed = c.semilla; if (c.desde) o.branch.start[1] = c.desde; if (ligera) { const l = c.ligera; if (l.c0) o.branch.children[0] = l.c0; o.leaves.count = l.hojas; o.leaves.size = l.tam; for (const k in o.branch.sections) { o.branch.sections[k] = k === '0' ? 7 : 3; o.branch.segments[k] = k === '0' ? 7 : 3; } } t.generate();
  const P = [], N = [], U = [], D = [], I = []; const caja = new THREE.Box3().setFromBufferAttribute(t.branchesMesh.geometry.attributes.position); caja.expandByPoint(new THREE.Vector3(0, 0, 0)); const lc = new THREE.Box3().setFromBufferAttribute(t.leavesMesh.geometry.attributes.position); const H = Math.max(caja.max.y, lc.max.y), e = c.alto / H, R = Math.max(lc.max.x, -lc.min.x, lc.max.z, -lc.min.z), y0 = lc.min.y;
  const radio = (y) => { const k = (y - y0) / (H - y0); return c.hoja === 3 ? R * (1.02 - 0.9 * k) + 0.4 : R * Math.sqrt(Math.max(0.08, 1 - ((k - 0.45) / 0.62) ** 2)); };
  for (const [m, hoja] of [[t.branchesMesh, 0], [t.leavesMesh, 1]]) { const g = m.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, i0 = P.length / 3, ix = g.index; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z), q = Math.min(1, r / radio(y)); P.push(x * e, y * e, z * e); let a = n.getX(i), b = n.getY(i), d = n.getZ(i), ao; if (hoja) { const w = new THREE.Vector3(x, (y - (y0 + (H - y0) * 0.35)) * 0.5 + r * 0.25, z).normalize(); a = a * 0.25 + w.x; b = b * 0.25 + w.y; d = d * 0.25 + w.z; ao = 0.28 + 0.72 * q ** 1.4; ao *= 0.72 + 0.28 * (y - y0) / (H - y0); } else ao = y < y0 ? 0.95 : 0.35 + 0.5 * q; const l = Math.hypot(a, b, d) || 1; N.push(a / l, b / l, d / l); U.push(u.getX(i), u.getY(i)); D.push(ao, hoja); } for (let i = 0; i < ix.count; i++) I.push(i0 + ix.getX(i)); }
  return { P, N, U, D, I, R: R * e, alto: c.alto };
};
const malla = (d) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(d.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(d.N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(d.U, 2)); g.setAttribute('dato', new THREE.Float32BufferAttribute(d.D, 2)); g.setIndex(d.I); return g; };
const b64 = (a) => { const u = new Uint8Array(a.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
window.hacer = async () => {
  const im = await new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'bosque.webp'; }), capa = (k) => { const c = document.createElement('canvas'); c.width = c.height = 512; c.getContext('2d').drawImage(im, 0, k * 512, 512, 512, 0, 0, 512, 512); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.premultiplyAlpha = false; return t; };
  const W = 512, H = 1024, r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setSize(W * 2, H * 2); r.setClearColor(0, 0);
  const hoja = document.createElement('canvas'); hoja.width = W * 8; hoja.height = H; const hg = hoja.getContext('2d'), sale = [], celdas = []; let col = 0;
  for (const c of CLASES) {
    const d = crear(c, true); sale.push({ n: c.n, corteza: c.corteza, hoja: c.hoja, alto: c.alto, R: d.R, v: d.P.length / 3, i: d.I.length, P: b64(Float32Array.from(d.P)), N: b64(Float32Array.from(d.N)), U: b64(Float32Array.from(d.U)), D: b64(Float32Array.from(d.D)), I: b64(Uint32Array.from(d.I)) }); if (c.n === 'mata') continue;
    const f = crear(c, false), g = malla(f), an = Math.max(f.R * 2.04, 0.1), al = c.alto * 1.02, m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { a: { value: capa(c.corteza) }, h: { value: capa(c.hoja) } }, vertexShader: 'attribute vec2 dato; varying vec2 u,d; void main(){ u=uv; d=dato; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D a,h; varying vec2 u,d; void main(){ vec4 c=d.y>.5?texture2D(h,u):texture2D(a,u*vec2(1.,1.)); if(d.y>.5&&c.a<.45) discard; gl_FragColor=vec4(c.rgb*d.x,1.); }' });
    const esc = new THREE.Scene(), x = new THREE.Mesh(g, m); esc.add(x); const cam = new THREE.OrthographicCamera(-an / 2, an / 2, al, -0.0, 0.1, 100); cam.position.set(0, 0, 50);
    for (let k = 0; k < (c.n === 'pino3' || c.n === 'roble' ? 1 : 2); k++) { x.rotation.y = k * 1.9 + 0.4; r.render(esc, cam); hg.imageSmoothingQuality = 'high'; hg.drawImage(r.domElement, 0, 0, W * 2, H * 2, col * W, 0, W, H); celdas.push({ clase: sale.length - 1, col, an, al }); col++; }
  }
  return { sale, celdas, caras: sale.map((s) => [s.n, s.i / 3, s.v, +s.R.toFixed(2)]), foto: hoja.toDataURL('image/png') };
};
window.listo = true;
