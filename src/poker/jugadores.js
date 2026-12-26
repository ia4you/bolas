// La pandilla sentada a la mesa: cuerpos, gestos, bocadillos y lo que se les nota en la cara.
import * as Persona from '../persona.js';
import { THREE, V, todo, pon, rotulo, bocadillo, LETRA, Bloque, Y, SITIO, CRUPIER, CUENCO, suave, de, PI } from './mesa.js';
const CM = 0.009, ARRIBA = V(0, 1, 0), RASGOS = { Bruno: { brows: 'thick' }, Greta: { glasses: true }, Nina: { bigEyes: true }, Rufo: { cheeks: true, shyLook: true }, Sombra: {} };
export const FRASES = {
  Bruno: { sube: ['¡Subo! ¿Quién se atreve?', '¡Más bolas al cuenco!', '¡Venga, valientes!'], paga: ['Voy, claro que voy.', 'No me asustas.'], pasa: ['Paso… por ahora.'], deja: ['Bah, esta no la quería.', 'Me guardo la fuerza.'], gana: ['¡Toma ya! ¡A la bandeja!', '¡Soy el más fuerte!'], pilla: ['¡Vale, era un farol!', '¡Casi cuela!'], pierde: ['¡Otra vez será!'], fuera: ['¡Me habéis dejado seco!'] },
  Greta: { sube: ['Las cuentas me salen: subo.', 'Subo. Con motivo.'], paga: ['El precio es justo. Voy.', 'Pago.'], pasa: ['Paso.', 'Prefiero mirar.'], deja: ['No compensa. Me retiro.', 'Con esto, no.'], gana: ['Era cuestión de lógica.', 'Lo tenía calculado.'], pilla: ['Un experimento.'], pierde: ['Interesante…'], fuera: ['Ha sido una buena partida.'] },
  Nina: { sube: ['¿Y si subo un poquito?', '¡Subo, a ver qué pasa!'], paga: ['¡Quiero ver qué sale!', '¿Qué tendrás? Voy.', '¡Voy, voy!'], pasa: ['Paso. ¿Qué carta viene?', 'Yo paso.'], deja: ['Jo, me quedo sin verlo.', 'Me retiro…'], gana: ['¿He ganado? ¡He ganado!', '¡Mirad cuántas bolas!'], pilla: ['¡Ay, me has pillado!'], pierde: ['¡Anda! ¿Tenías eso?'], fuera: ['¡Yo me quedo a mirar!'] },
  Rufo: { sube: ['Eh… subo.', 'Creo que… subo.'], paga: ['Bueno… voy.', 'Vale, pago.'], pasa: ['Paso, paso.', 'Yo… paso.'], deja: ['Uy, no. Me retiro.', 'Mejor lo dejo.'], gana: ['¿Para mí? ¡Gracias!', '¡No me lo creo!'], pilla: ['Perdón… era mentira.'], pierde: ['Me lo temía.'], fuera: ['Gracias por dejarme jugar.'] },
  Sombra: { baraja: ['Barajo bien las cartas.', 'Vamos con otra mano.'], tres: ['Tres cartas en la mesa.'], cuarta: ['La cuarta carta.'], quinta: ['La última carta.'], dobla: ['La entrada sube.'], ver: ['Cartas arriba.'] }
};
const a = V(), b = V(), c = V(), inv = new THREE.Matrix4(), qt = new THREE.Quaternion();
class Jugador {
  constructor(nombre, i) {
    this.nombre = nombre; this.i = i; const [x, z] = i < 0 ? CRUPIER : SITIO[i]; this.x = x; this.z = z; this.ry = Math.atan2(-x, -z); this.g = new THREE.Group(); this.g.position.set(x, 1.12, z); this.g.rotation.y = this.ry; todo.add(this.g);
    this.humor = 0.4; this.susto = 0; this.gesto = ''; this.hasta = 0; this.habla = 0; this.fase = Math.random() * 6; this.mira = null; this.miraYa = V(0, Y, 0); this.nivel = 0.4; this.fuera = false; this.texto = ''; this.linea = ''; this.turno = false;
    this.manos = [0, 1].map((k) => ({ p: this.reposo(k), d: this.lado(k ? -0.45 : 0.45, -0.06, 1), h: V(0, -1, 0), cierra: 0.3, fuera: 0.45 }));
    this.cartel = rotulo(720, 300, i < 0 ? 0.52 : 0.56); this.cartel.malla.material.depthTest = false; this.cartel.malla.position.set(x * (Math.abs(x) > 1 ? 0.92 : 1), i < 0 ? 1.55 : Math.abs(x) > 1 ? 1.46 : 1.52, z); this.cartel.malla.renderOrder = 24; todo.add(this.cartel.malla);
    const t = new Bloque().pon(new THREE.CylinderGeometry(0.13, 0.12, 0.04, 20), 0x8a5a34, [0, -0.49, 0]).pon(new THREE.CylinderGeometry(0.02, 0.03, 0.62, 8), 0x4a3a30, [0, -0.81, 0]); pon(t.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), [0, 0, 0], 1, this.g);
    this.lista = Persona.cargar(nombre).then((d) => { const p = Persona.crear(d, RASGOS[nombre]); p.raiz.scale.setScalar(CM); this.g.add(p.raiz); this.p = p; if (i < 0) this.vestir(); });
  }
  lado(x, y, z) { return V(x, y, z).applyAxisAngle(ARRIBA, this.ry); }
  reposo(k) { const q = k ? 1 : -1; return this.lado(q * 0.12, 0, 0.27).add(V(this.x, Y + 0.03, this.z)); }
  vestir() { // Sombra reparte: pajarita y sombrero
    const { H, cara } = this.p, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), co = new THREE.ConeGeometry(1, 1, 4), es = new THREE.SphereGeometry(1, 10, 8), pj = new Bloque(); for (const q of [-1, 1]) pj.pon(co, 0xe0344a, [q * 2.4, 0, 0], { esc: [2, 4.4, 1.1], rot: [0, 0, q * PI / 2] }); pon(pj.pon(es, 0xb01f36, [0, 0, 0.3], { esc: 1.15 }).geo(), m, [0, 33.6, 9.5], 1, H.pecho);
    const s = pon(new Bloque().pon(new THREE.CylinderGeometry(15, 15, 0.9, 36), 0x5a3fc0).pon(new THREE.SphereGeometry(11.4, 28, 12, 0, 7, 0, PI / 2), 0x5a3fc0, [0, 0.2, 0], { esc: [1, 0.95, 1] }).pon(new THREE.CylinderGeometry(11.5, 11.7, 2.6, 36), 0xffc22e, [0, 1.7, 0]).geo(), m, [0, 5.6, -1.6], 1, cara); s.rotation.x = -0.12;
  }
  dice(l, seg = 2.4) { this.texto = Array.isArray(l) ? de(l) : l; this.habla = seg; this.boca = Math.min(1.4, 0.25 + this.texto.length * 0.045); }
  haz(gesto, seg = 1) { this.gesto = gesto; this.hasta = seg; }
  // Dónde quiere tener la mano k
  meta(k, t) {
    const q = k ? 1 : -1, m = { p: this.reposo(k), d: this.lado(-q * 0.45, -0.06, 1), h: V(0, -1, 0), cierra: 0.3, fuera: 0.45 }, en = (x, y, z) => this.lado(x, 0, z).add(V(this.x, y, this.z)), f = this.fase;
    if (this.i < 0) { m.p = en(q * 0.13, Y + 0.05, 0.27); }
    const g = this.gesto;
    if (g === 'echa' && k) { m.p = V(this.x, Y + 0.15, this.z).lerp(b.set(CUENCO.x, Y + 0.18, CUENCO.z), 0.42); m.d.set(CUENCO.x - this.x, -0.12, CUENCO.z - this.z); m.cierra = this.hasta > 0.45 ? 0.55 : 0.08; }
    else if (g === 'reparte') { const v = Math.max(0, Math.sin(t * 15)); if (k) { m.p = en(0.09 + v * 0.05, Y + 0.1, 0.3 + v * 0.13); m.d = this.lado(-0.1, -0.1, 1); m.cierra = 0.25; } else { m.p = en(-0.1, Y + 0.05, 0.3); m.d = this.lado(0.8, 0, 0.5); m.cierra = 0.4; } }
    else if (g === 'baraja') { const v = Math.sin(t * 13) * 0.03; m.p = en(q * (0.085 + (k ? v : -v) * 0.6), Y + 0.07 + Math.abs(v), 0.31); m.d = this.lado(-q * 0.9, -0.1, 0.6); m.cierra = 0.5; }
    else if (g === 'toca' && k) { m.p = en(0.1, Y + 0.05 + Math.abs(Math.sin(t * 12)) * 0.04, 0.3); m.d = this.lado(-0.2, -0.2, 1); m.cierra = 0.95; }
    else if (g === 'tira' && k) { m.p = en(0.02, Y + 0.07, 0.42); m.d = this.lado(-0.1, 0.05, 1); m.cierra = 0.1; }
    else if (g === 'celebra') { const v = Math.sin(t * 9 + k * 0.6 + f); m.p = en(q * (0.23 + v * 0.02), 1.24 + v * 0.03, 0.09); m.d = this.lado(q * 0.25, 1, 0.1); m.h = this.lado(0, 0, 1); m.cierra = 0.05; m.fuera = 0.6; }
    else if (g === 'horror') { m.p = en(q * 0.17, 1.11, 0.06); m.d = this.lado(-q * 0.1, 1, -0.05); m.h = this.lado(-q, 0, 0.2); m.cierra = 0.2; m.fuera = 0.9; }
    else if (this.turno && !k && Math.sin(f * 3) > -0.4) { m.p = en(-0.03, 0.925, 0.17); m.d = this.lado(0.25, 1, 0.1); m.h = this.lado(0.3, 0, -1); m.cierra = 0.5; } // la mano en la barbilla
    else if (k && Math.sin(t * 0.35 + f) > 0.65) m.cierra = 0.3 + 0.18 * Math.max(0, Math.sin(t * 7)); // tamborilea
    return m;
  }
  paso(t, dt, cabeza, plano = null) {
    this.hasta -= dt; if (this.hasta <= 0) this.gesto = ''; if (this.habla > 0) this.habla -= dt; if (this.boca > 0) this.boca -= dt; this.susto = Math.max(0, this.susto - dt * 0.7);
    const alta = plano && innerWidth < innerHeight; this.cartel.malla.scale.setScalar(!plano ? 1 : alta ? 1.2 : 1.25); if (Math.abs(this.x) > 1) this.cartel.malla.position.x = this.x * (alta ? 0.66 : 0.92); if (plano) this.cartel.malla.quaternion.copy(plano); else this.cartel.malla.lookAt(todo.localToWorld(a.copy(cabeza)));
    const dice = this.habla > 0; this.cartel.escribir([dice ? this.texto : '', this.linea, this.turno, this.fuera].join('|'), (g, w, h) => {
      if (dice) { g.save(); g.translate(0, 0); bocadillo(g, w, 190, this.texto, { tam: 48 }); g.restore(); } if (!this.linea) return; g.font = `700 40px ${LETRA}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const an = g.measureText(this.linea).width + 56; g.fillStyle = this.turno ? '#ffc93d' : 'rgba(26,18,38,.82)'; g.beginPath(); g.roundRect((w - an) / 2, 212, an, 66, 33); g.fill(); g.fillStyle = this.turno ? '#1a1226' : this.fuera ? '#9f8fae' : '#fff'; g.fillText(this.linea, w / 2, 247); });
    const p = this.p; if (!p) return; const f = this.fase, fiesta = this.gesto === 'celebra';
    p.H.pelvis.position.copy(p.H.pelvis.userData.reposo); Persona.cuerpo(p, a.set(Math.sin(t * 0.5 + f) * 0.7, fiesta ? Math.abs(Math.sin(t * 6)) * 1.4 : Math.sin(t * 1.3 + f) * 0.25, -2 + (this.gesto === 'echa' || this.turno ? 4 : 0))); this.g.updateMatrixWorld(true);
    inv.copy(p.H.pecho.matrixWorld).invert(); const kk = suave(this.gesto === 'reparte' || this.gesto === 'baraja' || this.gesto === 'toca' ? 22 : 9, dt);
    for (const k of [0, 1]) { const m = this.manos[k], q = this.meta(k, t); m.p.lerp(q.p, kk); m.d.lerp(q.d.normalize(), kk).normalize(); m.h.lerp(q.h, kk); m.cierra += (q.cierra - m.cierra) * kk; m.fuera += (q.fuera - m.fuera) * kk; Persona.brazo(p, k, todo.localToWorld(a.copy(m.p)).applyMatrix4(inv), b.copy(m.d).applyQuaternion(todo.quaternion).transformDirection(inv), c.copy(m.h).applyQuaternion(todo.quaternion).transformDirection(inv), m.cierra, m.fuera); }
    this.miraYa.lerp(this.mira || cabeza, suave(5, dt)); p.ladea += (Math.sin(t * 0.5 + f) * 0.06 - p.ladea) * Math.min(1, dt * 4); this.nivel += (this.humor - this.nivel) * suave(5, dt);
    Persona.gesto(p, t + f, dt, { animo: this.nivel, susto: this.susto, habla: this.boca > 0, mira: p.raiz.worldToLocal(todo.localToWorld(a.copy(this.miraYa))) });
  }
}
export const crupier = new Jugador('Sombra', -1), rivales = ['Bruno', 'Nina', 'Greta', 'Rufo'].map((n, k) => new Jugador(n, k + 1));
export const todos = [crupier, ...rivales];
