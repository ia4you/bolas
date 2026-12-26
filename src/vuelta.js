// Dentro de la galería, cada juego enseña a tu izquierda una burbuja para volver: se deja la mano encima un momento.
// Fuera de la galería (el juego abierto por su cuenta) no hace nada.
import * as THREE from 'three';
const R = 0.075, CERCA = 0.12, DURA = 0.9;
export function ponerVuelta(escena, renderer, sitio = [-0.5, -0.34, -0.14]) { // sitio: respecto a tu cabeza, en metros
  let casa = null; try { casa = window.parent !== window && window.parent.galeria; } catch { /* otra web */ } if (!casa) return null;
  const xr = renderer.xr, g = new THREE.Group(); g.visible = true; escena.add(g);
  const u = { lleno: { value: 0 } }, bola = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 20), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 n; varying vec3 v; varying float y; void main(){ vec4 w = modelMatrix*vec4(position,1.); n = normalize(mat3(modelMatrix)*normal); v = cameraPosition-w.xyz; y = normal.y; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'uniform float lleno; varying vec3 n; varying vec3 v; varying float y; void main(){ float f = 1.-max(0.,dot(normalize(n),normalize(v))); vec3 c = mix(mix(vec3(1.,.56,.5),vec3(1.,.82,.62),smoothstep(-.4,.1,y)),vec3(.42,.38,.75),smoothstep(0.,.8,y)); float s = step(y*.5+.5,lleno); c = mix(c,vec3(1.),pow(f,2.)*.8); c = mix(c,vec3(1.,.8,.24),s*.85); gl_FragColor = vec4(c,.88); }' }));
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const t = new THREE.CanvasTexture(c), letra = '"Bricolage Grotesque", system-ui, sans-serif'; const pinta = () => { const q = c.getContext('2d'); q.clearRect(0, 0, 512, 128); q.fillStyle = 'rgba(20,18,46,.92)'; q.beginPath(); q.roundRect(4, 4, 504, 120, 60); q.fill(); q.fillStyle = '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `700 60px ${letra}`; q.fillText('Volver a la galería', 256, 68, 460); t.needsUpdate = true; }; pinta(); document.fonts.load(`700 60px ${letra}`).then(pinta, () => {});
  const cartel = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.06), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false, depthWrite: false })); cartel.position.y = R + 0.05; g.add(bola, cartel);
  for (const m of [bola, cartel]) { m.frustumCulled = false; m.renderOrder = 30; }
  const p = new THREE.Vector3(), d = new THREE.Vector3(), ancla = new THREE.Vector3(), q = new THREE.Quaternion(); let antes = 0, n = 0, lejos = 0, lleno = 0, hecho = false; g.scale.setScalar(0.0001);
  const poner = (gira) => { ancla.copy(p); if (gira) { d.set(0, 0, -1).applyQuaternion(q).setY(0).normalize(); g.userData.a = Math.atan2(-d.x, -d.z); } g.position.set(...sitio).applyAxisAngle(d.set(0, 1, 0), g.userData.a).add(p); };
  // Se mueve sola justo antes de dibujarse, sin tocar el bucle del juego
  bola.onBeforeRender = () => {
    const ahora = performance.now(), dt = Math.min(0.05, (ahora - antes) / 1000); if (dt < 0.004) return; antes = ahora; const f = xr.getFrame?.(), ref = xr.getReferenceSpace?.(); if (!xr.isPresenting || !f || !ref) { g.scale.setScalar(0.0001); n = 0; return; }
    const pose = f.getViewerPose(ref); if (!pose) return; p.copy(pose.transform.position); q.copy(pose.transform.orientation); n++; if (n < 25) return; if (n === 25) { poner(true); hecho = false; lleno = 0; }
    lejos = Math.hypot(p.x - ancla.x, p.z - ancla.z) > 0.45 || Math.abs(p.y - ancla.y) > 0.6 ? lejos + dt : 0; if (lejos > 1.2) { lejos = 0; poner(false); }
    let toca = false; for (const s of xr.getSession().inputSources) { const j = s.hand?.get('index-finger-tip'), h = j ? f.getJointPose?.(j, ref) : s.gripSpace && f.getPose(s.gripSpace, ref); if (h && d.copy(h.transform.position).distanceTo(g.position) < CERCA) toca = true; }
    lleno = Math.max(0, Math.min(1, lleno + (toca ? dt / DURA : -dt * 2))); u.lleno.value = lleno; g.scale.setScalar(1 + lleno * 0.35 + 0.03 * Math.sin(ahora / 500)); cartel.lookAt(p);
    if (lleno >= 1 && !hecho) { hecho = true; setTimeout(() => casa.volver()); }
  };
  return { g };
}
