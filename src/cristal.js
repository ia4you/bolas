// Bolas de cristal con líquido dentro. Se dibujan en una sola pasada: el sombreador calcula por dónde
// entra la mirada en la esfera y si se encuentra con el líquido, con su superficie o con cristal vacío.
import * as THREE from 'three';

const NIVEL = 0.14;
const VERT = /* glsl */`
  vCrP = position;
  vec3 crW = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition;
  vec3 crX = modelMatrix[0].xyz, crY = modelMatrix[1].xyz, crZ = modelMatrix[2].xyz;
  vCrD = vec3(dot(crX, crW) / dot(crX, crX), dot(crY, crW) / dot(crY, crY), dot(crZ, crW) / dot(crZ, crZ));`;
const FRAG = /* glsl */`
  {
    vec3 d = normalize(vCrD);
    float alto = dot(vCrP, uCrN) - ${NIVEL.toFixed(2)};
    float borde = max(fwidth(alto), 0.002);
    float dentro = 1.0 - smoothstep(-borde, borde, alto);        // el líquido toca el cristal aquí
    float baja = dot(d, uCrN);
    float t = -alto / min(baja, -0.001);
    float sup = (1.0 - dentro) * step(baja, -0.001) * step(t, max(0.0, -2.0 * dot(vCrP, d))); // se ve su superficie desde arriba
    vec3 q = (vCrP + d * t * sup) * 6.0;
    float giro = uCrT * 0.5 + (1.0 - uCrM) * 5.0 * (1.0 - length(q.xz) * 0.2), c = cos(giro), s = sin(giro);
    q.xz = mat2(c, -s, s, c) * q.xz;
    float vetas = 0.5 + 0.25 * (sin(q.x * 1.4 + 1.6 * sin(q.y + uCrT)) + sin(q.z * 1.7 + 1.3 * sin(q.x - uCrT * 0.7)));
    vec3 liq = mix(uCrA, diffuseColor.rgb, smoothstep(vetas - 0.12, vetas + 0.12, uCrM * 1.3 - 0.15));
    liq *= 0.97 + 0.07 * vetas;
    liq = mix(liq, min(liq * 1.04 + 0.04, vec3(1.0)), max(sup, dentro * (1.0 - smoothstep(0.01, 0.03, -alto)))); // brillo de la superficie y de la orilla
    float lleno = max(dentro, sup);
    float canto = 1.0 - abs(dot(normalize(vCrP), d));
    diffuseColor.rgb = mix(vec3(0.9, 0.95, 1.0), liq, lleno);
    diffuseColor.a = mix(0.14 + 0.75 * canto * canto * canto, 1.0, lleno);
  }`;

export function cristal(mat) {
  const u = mat.userData.cr = { uCrN: { value: new THREE.Vector3(0, 1, 0) }, uCrA: { value: mat.color.clone() }, uCrM: { value: 1 }, uCrT: { value: Math.random() * 20 } };
  mat.transparent = true; mat.roughness = 0.16;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec3 vCrP; varying vec3 vCrD;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + VERT);
    sh.fragmentShader = 'varying vec3 vCrP; varying vec3 vCrD; uniform vec3 uCrN; uniform vec3 uCrA; uniform float uCrM; uniform float uCrT;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>' + FRAG)
      .replace('#include <opaque_fragment>', 'diffuseColor.a = min(1.0, diffuseColor.a + dot(reflectedLight.directSpecular, vec3(0.5)));\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'cristal';
  return mat;
}

// El vaivén: un muelle que empuja la superficie al contrario de como se mueve la bola
const pos = new THREE.Vector3(), vel = new THREE.Vector3(), qn = new THREE.Quaternion();
export function mover(b, dt, quieto) {
  const u = b.material.userData.cr; if (!u || dt <= 0) return;
  const e = b.userData.vaiven ||= { p: b.getWorldPosition(new THREE.Vector3()), v: new THREE.Vector3(), x: 0, z: 0, vx: 0, vz: 0, col: b.material.color.clone(), rem: 0 };
  b.getWorldPosition(pos);
  vel.copy(pos).sub(e.p).divideScalar(dt); e.p.copy(pos);
  if (vel.length() > 6) vel.setLength(6);
  const ax = vel.x - e.v.x, az = vel.z - e.v.z; e.v.copy(vel);
  e.vx += ax * 5 - (e.x * 130 + e.vx * 3.2) * dt; e.vz += az * 5 - (e.z * 130 + e.vz * 3.2) * dt;
  e.x += e.vx * dt; e.z += e.vz * dt;
  const l = Math.hypot(e.x, e.z), max = 0.6; if (l > max) { e.x *= max / l; e.z *= max / l; e.vx *= 0.7; e.vz *= 0.7; }
  if (quieto) e.x = e.z = 0;
  u.uCrN.value.set(e.x, 1, e.z).normalize().applyQuaternion(b.getWorldQuaternion(qn).invert());
  // Si el color cambia de golpe es que se ha mezclado: el nuevo entra en remolino
  const c = b.material.color, salto = Math.abs(c.r - e.col.r) + Math.abs(c.g - e.col.g) + Math.abs(c.b - e.col.b);
  if (salto > 0.25) { u.uCrA.value.copy(e.col); e.rem = 1.8; }
  e.col.copy(c);
  e.rem = Math.max(0, e.rem - dt);
  const m = 1 - e.rem / 1.8; u.uCrM.value = m * m * (3 - 2 * m);
  u.uCrT.value += dt * (quieto ? 0 : 0.5 + 3 * e.rem + 2 * l);
}
