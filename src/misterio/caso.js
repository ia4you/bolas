// El caso de la cocina: lo que se puede apuntar en la libreta, qué pistas van juntas y qué se puede deducir de ellas (también cosas que no son).
// Nada de lo que el jugador deduce se le corrige aquí: la libreta apunta lo que él crea. Solo se sabe si acertó al decírselo a Remedios o al irse.
// Cada pista: lo que se apunta al verla y lo que se apunta después de darle la vuelta.
export const PISTAS = {
  bota: ['Unas botas mojadas', 'Botas mojadas, con arena y algas en la suela'],
  farol: ['Un farol con el cristal todavía caliente'],
  tartera: ['Una tartera que pesa', 'Una tartera llena de sopa fría, sin tocar'],
  cuchillo: ['Un cuchillo manchado', 'Un cuchillo manchado, con escamas de pescado'],
  frasco: ['Un frasco sin etiqueta', 'Un frasco: debajo pone «vainilla»'],
  platos: ['Dice que sirvió cuatro platos, ni uno más'],
  apagon: ['Dice que desde la cocina no se ve el faro'],
  ventana: ['Desde la ventana se ve muy bien el faro'],
  sueno: ['Varela se caía de sueño en la cena']
};
// Cada idea: lo que se apunta, lo que le dices, lo que contesta y cuánta paciencia le cuesta. fin: si te vas con ella (bien, media o mal).
export const IDEAS = {
  verdad: { t: 'Fue al faro con la cena y volvió con ella', d: 'd_verdad', fin: 'bien' },
  rutina: { t: 'Le llevó la cena al farero y él se la comió', d: 'd_rutina', r: 'r_rutina', cuesta: 1, fin: 'mal' },
  basura: { t: 'Salió a tirar las sobras', d: 'd_basura', r: 'r_basura', fin: 'mal' },
  salio: { t: 'Ha salido esta noche, con la lluvia', d: 'd_salio', r: 'r_lena', fin: 'media' },
  noestaba: { t: 'No estaba aquí cuando se apagó el faro', d: 'd_noestaba', r: 'r_estaria', fin: 'media' },
  vista: { t: 'Ve mal de lejos', d: 'd_vista', r: 'r_vista', fin: 'mal' },
  sobra: { t: 'Hay una cena de más, para alguien de fuera', d: 'd_sobra', r: 'r_sobra', fin: 'media' },
  invitado: { t: 'Alguien del hotel se quedó sin cenar', d: 'd_invitado', r: 'r_invitado', fin: 'mal' },
  veneno: { t: 'Echó algo en la cena de Varela', d: 'd_veneno', r: 'r_fuera', cuesta: 9, fin: 'mal' },
  postre: { t: 'Hoy hubo bizcocho de postre', d: 'd_postre', r: 'r_postre', fin: 'mal' },
  cuchillo: { t: 'Salió a esconder el cuchillo', d: 'd_cuchillo', r: 'r_fuera', cuesta: 9, fin: 'mal' },
  pesca: { t: 'Salió a por pescado', d: 'd_pesca', r: 'r_pesca', fin: 'mal' }
};
// Qué lecturas tiene cada pareja. falta: pistas que antes hay que mirar mejor, y lo que piensas mientras tanto.
const PAREJAS = [
  ['bota', 'tartera', ['rutina', 'verdad', 'basura'], { bota: 'Mojadas están. Pero ¿de dónde vienen?', tartera: 'Me falta saber qué hay dentro de la tartera.' }],
  ['bota', 'farol', ['basura', 'salio', 'pesca']],
  ['farol', 'tartera', ['salio', 'basura'], { tartera: 'Me falta saber qué hay dentro de la tartera.' }],
  ['platos', 'tartera', ['invitado', 'sobra'], { tartera: 'Me falta saber qué hay dentro de la tartera.' }],
  ['apagon', 'ventana', ['vista', 'noestaba']], ['apagon', 'bota', ['noestaba', 'vista']], ['apagon', 'farol', ['noestaba', 'vista']],
  ['frasco', 'platos', ['veneno', 'postre']], ['frasco', 'sueno', ['veneno', 'postre']], ['frasco', 'tartera', ['veneno', 'postre']], ['bota', 'cuchillo', ['cuchillo', 'pesca']], ['cuchillo', 'farol', ['cuchillo', 'pesca']], ['platos', 'sueno', ['veneno', 'invitado']]
];
// libreta: { clave: 0 (vista) o 1 (mirada del todo) }. Devuelve { ideas } o { no: lo que piensas }
export function une(a, b, libreta) { const p = PAREJAS.find(([x, y]) => (x === a && y === b) || (x === b && y === a)); if (!p) return { no: 'No veo qué tienen que ver.' }; for (const k in p[3] || {}) if (!libreta[k]) return { no: p[3][k] }; return { ideas: p[2] }; }
// ¿Queda alguna pareja por pensar con lo que ya sabes?
export const quedan = (libreta, ideas) => PAREJAS.some(([a, b, I, f]) => a in libreta && b in libreta && Object.keys(f || {}).every((k) => libreta[k]) && !I.some((i) => ideas.includes(i)));
// Lo que queda guardado de una noche a otra: { 1: { r: 'verdad' (te lo contó) o 'solo' (lo dedujiste tú), sueno: si te habló de Varela } }
const leer = () => { try { return JSON.parse(localStorage.getItem('misterio-casos')) || {}; } catch { return {}; } }; let casos = leer();
export const resuelto = (n) => casos[n] || null;
export function resuelve(n, x) { casos[n] = x; try { localStorage.setItem('misterio-casos', JSON.stringify(casos)); } catch { /* sin memoria */ } }
