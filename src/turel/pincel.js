// El pincel de luz: mango de madera y punta de pintura brillante. Lo llevas tú y también el Capitán Sombra.
import { THREE, Bloque, V, std, pon, todo, corta } from './base.js';
export const LARGO = 0.86;
const v1 = V(), v2 = V(), Y = V(0, 1, 0);
export function crearPincel(color, escala = 1) {
  const R = 0.0175 * escala, L = LARGO * escala, g = new THREE.Group(); todo.add(g); const C = new THREE.Color(color);
  pon(new Bloque().pon(new THREE.CylinderGeometry(R * 0.95, R * 0.6, R * 12, 16), 0x8a5a34, [0, -R * 4, 0]).pon(new THREE.CylinderGeometry(R * 1.4, R, R * 4, 20), 0xd5dae8, [0, R * 3.5, 0]).pon(new THREE.TorusGeometry(R * 1.3, R * 0.22, 8, 20), 0xffc93d, [0, R * 2.4, 0], { rot: [Math.PI / 2, 0, 0] }).geo(), std({ metalness: 0.2 }), [0, 0, 0], g);
  // La punta es ancha en medio y afilada al final, como un pincel mojado
  const hoja = (k) => { const pts = []; for (let i = 0; i <= 26; i++) { const t = i / 26; pts.push(new THREE.Vector2(Math.max(0.0001, R * k * (0.85 + 0.75 * Math.sin(t * 2.7)) * (t > 0.6 ? Math.max(0, 1 - ((t - 0.6) / 0.4) ** 1.8) : 1)), R * 5 + t * (L - R * 5))); } return new THREE.LatheGeometry(pts, 20); };
  const dentro = pon(hoja(0.85), new THREE.MeshBasicMaterial({ color: C.clone().lerp(new THREE.Color(0xffffff), 0.7) }), [0, 0, 0], g), aur = new Bloque(); for (const [k, o] of [[1.35, 0.55], [2.1, 0.2], [3, 0.08]]) aur.pon(hoja(k), C.clone().multiplyScalar(o)); const luz = pon(aur.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), [0, 0, 0], g);
  // Rastro de pintura al moverlo
  const N = 14, pos = new Float32Array(N * 6), col = new Float32Array(N * 6), idx = []; for (let i = 0; i < N - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); rg.setAttribute('color', new THREE.BufferAttribute(col, 3)); rg.setIndex(idx); const rastro = pon(rg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); rastro.frustumCulled = false; let ultimo = 0;
  const p = { g, base: V(), punta: V(0, 1, 0), base0: V(), punta0: V(), vel: V(), rapidez: 0, color, nuevo: true,
    ver(si) { g.visible = rastro.visible = si; if (!si) p.nuevo = true; },
    poner(donde, dir, dt) {
      p.base0.copy(p.nuevo ? donde : p.base); p.punta0.copy(p.nuevo ? v1.copy(donde).addScaledVector(dir, L) : p.punta); p.base.copy(donde); p.punta.copy(donde).addScaledVector(dir, L); g.position.copy(donde); g.quaternion.setFromUnitVectors(Y, dir);
      if (p.nuevo) { for (let i = 0; i < N; i++) { p.base.toArray(pos, i * 6); p.punta.toArray(pos, i * 6 + 3); } p.nuevo = false; } v2.copy(p.punta).sub(p.punta0).divideScalar(Math.max(dt, 0.004)); p.vel.lerp(v2, 0.5); p.rapidez = p.vel.length();
      if ((ultimo += dt) > 0.011) { ultimo = 0; pos.copyWithin(6, 0, (N - 1) * 6); } v1.copy(p.base).lerp(p.punta, 0.35).toArray(pos, 0); v1.copy(p.base).lerp(p.punta, 0.97).toArray(pos, 3);
      const f = corta((p.rapidez - 0.8) / 4, 0, 0.55); for (let i = 0; i < N; i++) { const a = f * (1 - i / (N - 1)) ** 1.5; for (const [q, m] of [[0, 0.25], [3, 1]]) { col[i * 6 + q] = C.r * a * m; col[i * 6 + q + 1] = C.g * a * m; col[i * 6 + q + 2] = C.b * a * m; } } rg.attributes.position.needsUpdate = rg.attributes.color.needsUpdate = true;
      const t = 1 + 0.05 * Math.sin(performance.now() / 90); luz.scale.set(t, 1, t); dentro.scale.set(1, 1, 1);
    } }; return p;
}
