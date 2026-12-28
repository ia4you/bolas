// El rival: su cuerpo, su guardia, sus golpes y la pintura que lleva encima.
import * as THREE from 'three';
import * as Per from '../taller/persona.js';
import { Bloque } from '../persecucion/piezas.js';
import { V, PI, CORAL, TURQUESA, ORO, destenir } from './ring.js';
const corta = THREE.MathUtils.clamp, suave = (t) => { t = corta(t, 0, 1); return t * t * (3 - 2 * t); }, azar = Math.random, de = (l) => l[Math.floor(azar() * l.length)];
const E = new THREE.SphereGeometry(1, 24, 16), cil = (a, b, h, n = 26) => new THREE.CylinderGeometry(a, b, h, n), toro = (r, t) => new THREE.TorusGeometry(r, t, 8, 28), CADERA = V(0, -46.8, -2), v1 = V(), v2 = V(), v3 = V(), q1 = new THREE.Quaternion(), DELANTE = V(0, 0, -1);
export const guanteG = (c, s) => new Bloque().pon(E, c, [0, 0, -0.05], { esc: [0.088, 0.083, 0.1] }).pon(E, c, [0, 0.026, -0.098], { esc: [0.081, 0.062, 0.062] }).pon(E, c, [s * 0.07, 0.004, -0.045], { esc: [0.032, 0.034, 0.066], rot: [0, s * 0.28, 0] }).pon(cil(0.057, 0.064, 0.1), 0xfff6ea, [0, 0, 0.075], { rot: [PI / 2, 0, 0] }).pon(toro(0.063, 0.009), c, [0, 0, 0.122]).pon(cil(0.052, 0.052, 0.004), 0x4a3a6a, [0, 0, 0.1262], { rot: [PI / 2, 0, 0] }).pon(cil(0.0605, 0.0615, 0.022), ORO, [0, 0, 0.07], { rot: [PI / 2, 0, 0] }).geo();
export const R_CABEZA = 0.155, R_CUERPO = 0.185, R_GUANTE = 0.12, CERCA = 0.86, LEJOS = 1.15;

// ---------- Pintura ---------- Manchas en las medidas del cuerpo quieto, así se pegan a la piel y a la ropa cuando se mueve
const N = 14;
function pintable(m) {
  const antes = m.onBeforeCompile, mc = { value: Array.from({ length: N }, () => new THREE.Vector4()) }, mk = { value: Array.from({ length: N }, () => new THREE.Color()) };
  m.onBeforeCompile = (s, r) => { antes.call(m, s, r); s.uniforms.mc = mc; s.uniforms.mk = mk; const fin = 'diffuseColor.rgb *= 1.0 - fino';
    s.fragmentShader = s.fragmentShader.replace('uniform float rubor;', `uniform float rubor; uniform vec4 mc[${N}]; uniform vec3 mk[${N}];`).replace(fin, `for (int i = 0; i < ${N}; i++) { vec3 d = q - mc[i].xyz; if (dot(d, d) > mc[i].w * mc[i].w * 4.5) continue; float f = float(i) * 1.7, a = atan(d.y, d.x), r = mc[i].w * (1.0 + 0.2 * sin(a * 5.0 + f) + 0.16 * sin(a * 9.0 + f * 2.0)); d.z *= 0.6; if (d.y < 0.0) d.y *= 1.0 - 0.45 * max(0.0, sin(d.x * 2.6 + f)); diffuseColor.rgb = mix(diffuseColor.rgb, mk[i], 1.0 - smoothstep(r - 0.22, r, length(d))); }\n ` + fin); };
  m.customProgramCacheKey = () => 'manchas'; return { mc: mc.value, mk: mk.value };
}

// ---------- Posturas de los brazos ---------- [izquierda x, y, z, derecha x, y, z] en centímetros del cuerpo
const GUARDIA = { alta: [-7.5, -8, 17, 8, -10, 15], media: [-11, -20, 16, 11.5, -23, 12], baja: [-9, -31, 14, 9.5, -33, 13], abierta: [-20, -28, 6, 21, -27, 5], arriba: [-17, 8, 4, 17, 8, 4], tuya: [-19, -24, 10, 13, -20, 14] };
const VUELO = { d: 0.17, g: 0.24, F: 0.2 }, VUELTA = 0.3;

export async function crearRival(def, todo) {
  const p = await Per.crear(), K0 = 1.6 / Per.ALTO, g = new THREE.Group(); let K = K0, vivo = true;
  for (const z in def.cuerpo.col) Per.tenir(p, z, def.cuerpo.col[z], true);
  await Promise.all([Per.vestir(p, 'pelo', 'pelo-' + def.cuerpo.pelo), Per.vestir(p, 'ropa', 'ropa-' + def.cuerpo.ropa), Per.vestir(p, 'pestanas', 'pestanas'), def.cuerpo.gafas && Per.vestir(p, 'gafas', 'gafas')]);
  const pintura = pintable(p.material); destenir(p.material); g.add(p.raiz); g.visible = false; todo.add(g);
  const piezas = [], suelta = (m) => { piezas.push(m); return m; };
  const faja = suelta(new THREE.Mesh(cil(9.9, 10.3, 3.6, 32), destenir(new THREE.MeshStandardMaterial({ color: def.id === 'sombra' ? ORO : 0xffffff, roughness: 0.35 })))); faja.scale.z = 0.78; faja.position.set(0, 2.6, 0.4); p.H.pelvis.add(faja);
  const guantes = [0, 1].map((i) => { const m = suelta(new THREE.Mesh(guanteG(def.color, i ? -1 : 1), destenir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.27 })))); m.scale.setScalar(1.45); m.frustumCulled = false; todo.add(m); return m; });
  // el guante que va a pegar se enciende: amarillo, o rojo si es el golpe cargado. Se apaga su color para que no salga blanco
  const brillar = (i, k, f) => { const x = guantes[i].material; x.color.setScalar(k ? 0.12 : 1); x.emissive.setHex(f ? 0xff2412 : 0xffb400).multiplyScalar(k); };
  // estrellas de mareo
  const eg = new Bloque(); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; for (let k = 0; k < 5; k++) { const b = k / 5 * 2 * PI + PI / 2; eg.pon(new THREE.ConeGeometry(0.016, 0.034, 4), ORO, [Math.cos(a) * 0.24 + Math.cos(b) * 0.016, Math.sin(b) * 0.016, Math.sin(a) * 0.24], { rot: [0, 0, b - PI / 2] }); } } const mareo = suelta(new THREE.Mesh(eg.geo(), new THREE.MeshBasicMaterial({ vertexColors: true }))); mareo.visible = false; todo.add(mareo);

  const s = { g, p, def, guantes, vida: 1, total: 1, x: 0, z: -2.2, dist: 2.2, guardia: 'tuya', cambia: 0, ataque: null, cola: [], espera: 2, tras: 0, aturdido: 0, golpeado: 0, esq: 0, esqT: 0, t: 0, pose: 'menu', tumbo: 0, animo: 0.5, habla: 0, siguiente: 0, enfado: false, terco: false, encajados: 0,
    apunta: V(0, 1.6, 0), cabeza: V(), cuerpo: V(), pecho0: V(), pecho1: V(), puno: [V(), V()], libre: true };
  const m = [V(-19, -24, 10), V(13, -20, 14)], dedo = [V(0, 0.9, 0.4), V(0, 0.9, 0.4)], pecho = V(), empuja = V(), cabecea = V(); const animoCara = { a: 0.5, s: 0 };
  const cuerpoP = { brazos: [{ palma: V(1, 0, 0), cierra: 1, fuera: 0.8 }, { palma: V(-1, 0, 0), cierra: 1, fuera: 0.8 }], pecho: V(), cabeza: V(), piernas: [V(), V()], animo: 0.5, susto: 0, cabecea: V() };
  s.tamano = (alto) => { K = corta(alto * 1.1, 1.3, 2) / Per.ALTO; p.raiz.scale.setScalar(K); p.raiz.position.y = Per.SUELO * K; }; s.tamano(1.6);
  s.quitar = () => { vivo = false; Per.deshacer(p); p.material.dispose(); piezas.forEach((x) => { x.removeFromParent(); x.geometry.dispose(); x.material.dispose(); }); g.removeFromParent(); };

  // Pinta donde ha dado el golpe. punto: en las medidas de todo
  let ni = 0; s.manchar = (punto, zona, color, r) => { v1.copy(punto); todo.localToWorld(v1); const h = zona === 'cabeza' ? p.H.cabeza : p.H.pecho; h.worldToLocal(v1).add(zona === 'cabeza' ? v2.set(0, -9, -1.6) : CADERA); const w = pintura.mc[ni]; if (zona === 'cabeza') { v1.x = corta(v1.x, -6.5, 6.5); v1.y = corta(v1.y, -7, 6); v1.z = 9 - 0.05 * (v1.x * v1.x + v1.y * v1.y); } else { v1.x = corta(v1.x, -9, 9); v1.y = corta(v1.y, -40, -15); v1.z = 8; } w.set(v1.x, v1.y, v1.z, r); pintura.mk[ni].set(color); ni = (ni + 1) % N; };
  s.limpiar = (cuantas = N) => { for (let i = 0; i < cuantas; i++) pintura.mc[(ni + i) % N].w = 0; };
  s.descargar = () => { s.ataque = null; s.cola = []; brillar(0, 0); brillar(1, 0); };
  s.preparar = (vida) => { s.vida = s.total = vida; s.descargar(); s.limpiar(); Object.assign(s, { pose: 'pelea', tumbo: 0, aturdido: 0, tras: 0, esq: 0, esqT: 0, espera: 1.6, enfado: false, terco: false, encajados: 0, guardia: 'media', cambia: 1, animo: 0.45 }); };
  s.hablar = (seg) => { s.habla = s.t + seg; };
  // Un golpe tuyo lo sacude
  s.sacudir = (dir, f, zona) => { empuja.x += (zona === 'cabeza' ? -0.45 : 0.3) * f; empuja.y += corta(dir.x * 0.12, -0.5, 0.5) * f; empuja.z -= corta(dir.x * 0.09, -0.4, 0.4) * f; s.golpeado = 0.28; animoCara.s = 1; s.z -= 0.05 * f; if (s.ataque && s.ataque.t < 0 && f > 0.6 && s.ataque.k !== 'F' && !s.terco) { s.descargar(); s.tras = 0.35; s.terco = true; }
    // si le caen muchos seguidos, se tapa y contesta: pegar sin mirar no basta
    if (f > 0.1 && s.aturdido <= 0 && !s.ataque && ++s.encajados >= def.aguante) { s.encajados = 0; s.terco = true; s.tras = 0; s.guardia = zona === 'cabeza' ? 'alta' : 'baja'; s.cambia = 0.9; s.espera = Math.min(s.espera, 0.15); } };
  s.reaccionar = (alta) => { if (s.ataque || s.aturdido > 0 || s.siguiente > s.t) return; s.siguiente = s.t + 0.5; const cansado = 0.5 + 0.5 * s.vida / s.total; if (azar() < def.esquiva * cansado) { s.esq = azar() < 0.5 ? -1 : 1; s.esqT = 0.42; } else if (azar() < def.reflejo * cansado) { s.guardia = alta ? 'alta' : 'baja'; s.cambia = 0.55; } };
  const aTuyas = (w, out) => { v3.copy(w); todo.localToWorld(v3); return out.copy(p.H.pecho.worldToLocal(v3)).add(CADERA); };
  function lanzar(k, tiempo) { const i = s.mano = s.mano === 1 ? 0 : 1, prisa = s.enfado ? 0.8 : 1; s.ataque = { k, i, t: -def.carga * tiempo * prisa * (k === 'F' ? 1.45 : k === 'x' ? 0.55 : 1) * (s.combo > 0 ? 0.62 : 1), vuelo: VUELO[k] || 0, meta: V(), fijo: false, juzgado: false, desde: V() }; s.ataque.carga = -s.ataque.t; s.combo = (s.combo || 0) + 1; }

  // j: { cabeza, centro, alto }. juzga(ataque) se llama justo cuando el golpe llega. avisa(ataque) cuando empieza a cargarlo
  s.mover = (dt, real, j, { tiempo, pelea, juzga, avisa }) => {
    s.t += dt; const t = s.t; let quiere = GUARDIA[s.guardia], dist = LEJOS, ix = 0, iy = 0, iz = 0, rapido = 11, inclina = 0.1; const cansa = 1 - s.vida / s.total;
    s.aturdido = Math.max(0, s.aturdido - real); s.tras = Math.max(0, s.tras - dt); s.golpeado = Math.max(0, s.golpeado - dt); s.esqT = Math.max(0, s.esqT - dt); s.cambia -= dt; let x = 0.1 * Math.sin(t * 0.7) + 0.05 * Math.sin(t * 1.7);
    if (s.pose === 'pelea') {
      dist = CERCA; if (pelea && s.aturdido <= 0) {
        if (!s.ataque) { if (s.cola.length) { if (s.tras <= 0) { lanzar(s.cola.shift(), tiempo); avisa(s.ataque); } } else if (s.tras <= 0 && (s.espera -= dt) <= 0) { s.cola = [...de(def.combos)]; s.combo = 0; s.espera = (def.pausa[0] + azar() * (def.pausa[1] - def.pausa[0])) * tiempo * (s.enfado ? 0.7 : 1); } }
        if (s.cambia <= 0) { const l = Object.entries(def.guardia), n = l.reduce((a, b) => a + b[1], 0); let r = azar() * n; s.guardia = l.find((q) => (r -= q[1]) <= 0)?.[0] || 'media'; s.cambia = 0.8 + azar() * 1.3; }
      }
      if (s.aturdido > 0) quiere = GUARDIA.abierta; else if (s.tras > 0 && !s.cola.length) quiere = GUARDIA.abierta;
    } else if (s.pose === 'menu') { dist = 1.75; quiere = GUARDIA.tuya; } else if (s.pose === 'gana') { dist = 1.7; quiere = GUARDIA.arriba; } else if (s.pose === 'espera') { dist = 1.5; quiere = GUARDIA.media; } else dist = 1.35;
    const metas = [v1.set(quiere[0], quiere[1], quiere[2]).clone(), v1.set(quiere[3], quiere[4], quiere[5]).clone()], dedos = [V(0.1, 0.9, 0.45), V(-0.1, 0.9, 0.45)]; if (quiere === GUARDIA.arriba) metas.forEach((q, i) => { q.y += 3 * Math.sin(t * 9 + i); dedos[i].set(0, 1, 0); });
    if (s.pose === 'pelea') metas.forEach((q, i) => { q.y += Math.sin(t * 5 + i * 2) * 0.8 - cansa * 3; });
    // apunta adonde estaba tu cabeza hace un momento: apartarse un pelín pronto también vale, quedarse ladeado no
    antes.push([t, j.cabeza.x, j.cabeza.y, j.cabeza.z]); while (antes.length > 2 && antes[1][0] <= t - 0.3) antes.shift(); s.apunta.set(antes[0][1], antes[0][2], antes[0][3]);
    const a = s.ataque; let kMano = -1;
    if (a) {
      a.t += dt; const sg = a.i ? 1 : -1, f = a.k === 'F'; kMano = a.i; brillar(a.i, a.t < 0 ? 0.8 + 0.2 * Math.sin(t * (f ? 26 : 16)) : 0, f);
      if (a.t < 0) { const c = suave(1 + a.t / a.carga * 1); metas[a.i].set(sg * (a.k === 'g' ? 27 : f ? 22 : 18), a.k === 'g' ? -7 : f ? -4 : -15, a.k === 'g' ? 6 : f ? -9 : -1); dedos[a.i].set(sg * -0.2, 0.35, 1); iy = -sg * 0.4 * c; iz = a.k === 'g' ? -sg * 0.1 : 0; inclina = f ? -0.05 : 0.05; rapido = 13; }
      if (!a.fijo && a.t > a.vuelo * 0.85 - def.fija * tiempo) { a.fijo = true; a.meta.copy(s.apunta); a.meta.x = corta(a.meta.x, s.x - 0.55, s.x + 0.55); }
      if (a.t >= 0) {
        if (a.k === 'x') { s.ataque = null; s.tras = 0.05; brillar(a.i, 0); }
        else { if (!a.sale) { a.sale = true; a.desde.copy(s.puno[a.i]); } const q = a.t / a.vuelo, va = suave(Math.min(1, q)), vuelve = a.t > a.vuelo + 0.07; dist = CERCA - 0.24; inclina = 0.26; iy = sg * 0.45 * va;
          if (!vuelve) { if (a.k === 'g') { const y = a.meta.y, u = Math.min(1.25, q); v1.set(a.meta.x + sg * (0.5 - 0.72 * suave(u * 0.8)), y - 0.01, j.cabeza.z - 0.3 - 0.1 * (1 - va)); } else v1.set(a.meta.x, a.meta.y - 0.05, a.meta.z - 0.32); v1.lerpVectors(a.desde, v2.copy(v1), a.k === 'g' ? suave(q * 2.2) : va); aTuyas(v1, metas[a.i]); rapido = 60; dedos[a.i].set(a.k === 'g' ? -sg : 0, 0.05, a.k === 'g' ? 0.5 : 1); }
          if (!a.juzgado && q >= 0.85) { a.juzgado = true; s.terco = false; s.encajados = 0; juzga(a); if (s.ataque !== a) return; }
          if (a.t > a.vuelo + VUELTA) { brillar(a.i, 0); s.ataque = null; s.tras = s.cola.length ? 0.05 : def.tras * tiempo; } }
      }
    }
    if (s.esqT > 0) { iz += s.esq * -0.42 * suave(s.esqT / 0.2); x += s.esq * 0.14 * suave(s.esqT / 0.2); }
    if (s.aturdido > 0) { iz += 0.12 * Math.sin(t * 9); inclina = 0.02; }
    // el cuerpo
    const caido = s.pose === 'cae'; s.tumbo += ((caido ? 1 : 0) - s.tumbo) * Math.min(1, dt * (caido ? 5.5 : 3.2)); if (caido) { metas[0].set(-24, -14, 6); metas[1].set(24, -14, 6); }
    s.x += (j.centro.x * 0.8 + x - s.x) * Math.min(1, dt * 4); const lim = pelea ? 0.56 : 1; s.dist = -(s.z - j.centro.z); s.z += (Math.min(j.centro.z - dist, j.cabeza.z - lim) - s.z) * Math.min(1, dt * (a && a.t > 0 ? 22 : 5));
    g.position.set(s.x, 0.12 * s.tumbo, s.z); g.rotation.set(-1.42 * s.tumbo, Math.atan2(j.cabeza.x - s.x, j.cabeza.z - s.z) * (1 - s.tumbo) * 0.8, 0, 'YXZ');
    empuja.multiplyScalar(Math.exp(-dt * 9)); pecho.lerp(v1.set(inclina + cansa * 0.1, iy, iz), Math.min(1, dt * 14)); for (const i of [0, 1]) { const k = 1 - Math.exp(-dt * (i === kMano ? rapido : 11)); m[i].lerp(metas[i], k); dedo[i].lerp(dedos[i], k); }
    const Q = cuerpoP; for (const i of [0, 1]) { Q.brazos[i].p = m[i].clone(); Q.brazos[i].dedos = v2.copy(dedo[i]).normalize().clone(); Q.brazos[i].fuera = a?.k === 'g' && i === a.i ? 1.4 : 0.8; } Q.pecho.copy(pecho).add(empuja); Q.cabeza.z = s.aturdido > 0 ? 0.2 * Math.sin(t * 7) : 0;
    const bota = s.pose === 'pelea' && s.aturdido <= 0 ? Math.max(0, Math.sin(t * 7)) : 0; Q.sube = bota * 1.6; Q.piernas[0].set(0.26 + 0.06 * Math.sin(t * 7), 0.13, 0.32 + 0.1 * bota); Q.piernas[1].set(-0.2 - 0.04 * Math.sin(t * 7), 0.15, 0.34 + 0.1 * bota); if (s.pose === 'gana') { Q.sube = Math.abs(Math.sin(t * 6)) * 6; Q.piernas[0].set(0.05, 0.14, 0.1); Q.piernas[1].set(-0.05, 0.14, 0.1); }
    animoCara.s = Math.max(0, animoCara.s - dt * 4); Q.susto = Math.max(s.aturdido > 0 ? 0.8 : 0, animoCara.s); Q.animo = s.pose === 'gana' ? 1 : caido ? -0.2 : s.enfado ? -0.35 : s.animo - cansa * 0.6;
    Per.POSTURAS.boxeo = () => Q; if (caido) p.parpadea = t + 0.05; todo.localToWorld(v1.copy(j.cabeza)); Per.mover(p, t, Math.max(dt * 6, 0.001), { postura: 'boxeo', mira: caido ? null : v1, habla: t < s.habla }); g.updateWorldMatrix(true, true);
    // dónde han quedado los puños, la cabeza y el cuerpo
    for (const i of [0, 1]) { const h = p.H[i ? 'manoD' : 'manoI']; h.getWorldPosition(v1); todo.worldToLocal(v1); h.getWorldQuaternion(q1); v2.copy(p.brazos[i].dir).applyQuaternion(q1); v3.setFromMatrixPosition(todo.matrixWorld); v2.transformDirection(MI.copy(todo.matrixWorld).invert()); guantes[i].position.copy(v1).addScaledVector(v2, 0.06); guantes[i].quaternion.setFromUnitVectors(DELANTE, v2); guantes[i].visible = g.visible; s.puno[i].copy(guantes[i].position).addScaledVector(v2, 0.09); }
    todo.worldToLocal(p.H.cabeza.localToWorld(s.cabeza.set(0, 9, 1.6))); todo.worldToLocal(p.H.pecho.localToWorld(s.pecho0.set(0, 26, 2))); todo.worldToLocal(p.H.pecho.localToWorld(s.pecho1.set(0, 8, 2))); s.cuerpo.addVectors(s.pecho0, s.pecho1).multiplyScalar(0.5);
    mareo.visible = g.visible && (s.aturdido > 0 || caido); if (mareo.visible) { mareo.position.copy(s.cabeza); mareo.position.y += caido ? 0.3 : 0.2; mareo.rotation.y = t * 4; }
  };
  const antes = [], MI = new THREE.Matrix4(); s.ver = (si) => { g.visible = si; guantes.forEach((x) => { x.visible = si; }); if (!si) mareo.visible = false; };
  // Un punto del cuerpo (para las dianas): 'cabeza' o 'cuerpo', y a qué lado
  s.punto = (zona, lado, out) => { const h = zona === 'cabeza' ? p.H.cabeza : p.H.pecho; if (zona === 'cabeza') out.set(lado * 6, 7.5, 12); else out.set(lado * 6, 17, 14); return todo.worldToLocal(h.localToWorld(out)); };
  s.colores = [CORAL, TURQUESA]; Object.defineProperty(s, 'vivo', { get: () => vivo }); return s;
}
