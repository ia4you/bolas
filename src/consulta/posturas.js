// Posturas de los pacientes sentados en la camilla; se añaden a las del personaje. Las usan La consulta y el MIR.
import { V } from './sala.js';
import * as Per from '../taller/persona.js';
const regazo = (s, x = {}) => ({ p: V(s * 9, -42, 14), dedos: V(-s * 0.3, -0.35, 1), palma: V(0, -1, 0), cierra: 0.15, fuera: 0.9, ...x }), PO = Per.POSTURAS;
PO.barriga = (s) => ({ brazos: [{ p: V(-5.5, -35, 11.5), dedos: V(0.9, -0.25, 0.25), palma: V(0, 0, -1), cierra: 0.15, fuera: 1.3 }, { p: V(5.5, -38, 11.5), dedos: V(-0.9, 0, 0.25), palma: V(0, 0, -1), cierra: 0.15, fuera: 1.3 }], pecho: V(0.15 + 0.02 * Math.sin(s * 1.7), 0, 0.05), cabeza: V(0, 0, 0.1), animo: -0.65 });
PO.pierna = (s) => ({ brazos: [regazo(-1, { p: V(5, -41, 17), dedos: V(0.6, -0.4, 0.7), fuera: 1.1 }), regazo(1, { p: V(11, -41, 16) })], pecho: V(0.12 + 0.015 * Math.sin(s * 1.7), 0.1, 0), cabeza: V(0, 0, -0.08), animo: -0.45 });
PO.cansado = (s) => ({ brazos: [null, null].map((_, i) => regazo(i ? 1 : -1)), pecho: V(0.17 + 0.025 * Math.sin(s * 1.2), 0, -0.03), cabeza: V(0, 0, 0.14 + 0.03 * Math.sin(s * 0.7)), animo: -0.3, cerrados: 0.3 });
PO.pecho = (s) => ({ brazos: [{ p: V(0, -22.5, 12.5), dedos: V(0.95, 0.25, 0.1), palma: V(0, 0, -1), cierra: 0.12, fuera: 1.1 }, regazo(1)], pecho: V(0.12 + 0.025 * Math.sin(s * 2.2), 0, 0.03), cabeza: V(0, 0, 0.06), animo: -0.7 });
PO.duda = () => ({ brazos: [regazo(-1), { p: V(17, -20, 14), dedos: V(0.7, 0.5, 0.5), palma: V(0, 1, 0.3), cierra: 0.1, fuera: 0.8 }], cabeza: V(0, 0, -0.24), animo: -0.15 });
PO.gracias = (s) => ({ ...PO.saluda(s), animo: 0.95 });
PO.cabeza = (s) => ({ brazos: [{ p: V(-9.5, 1, 9), dedos: V(0.35, 0.9, -0.2), palma: V(0.8, 0, -0.6), cierra: 0.12, fuera: 1.4 }, regazo(1)], pecho: V(0.13 + 0.015 * Math.sin(s * 1.5), 0, -0.03), cabeza: V(0, 0, 0.12), animo: -0.65, cerrados: 0.3 });
