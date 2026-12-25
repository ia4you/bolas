// Mezcla Oculta. Es el juego original; los cambios para VR van marcados con «vr».
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
THREE.ColorManagement.enabled = false;

const $ = (s) => document.querySelector(s);
const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem('mezcla-oculta-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('mezcla-oculta-' + k, JSON.stringify(v)); } catch (e) {} }
};

// =====================================================================
// Datos fijos: colores del álbum, personajes, niveles, premios
// =====================================================================
// 36 familias de color, una cada 10° de tono, con una curiosidad cada una
const COLORS = [
  ['Rojo', 'Muchos idiomas tienen una palabra para el rojo antes que para cualquier otro color, después del blanco y el negro.'],
  ['Escarlata', 'Antiguamente el escarlata se sacaba de un pequeño insecto llamado quermes.'],
  ['Bermellón', 'El bermellón se fabricaba moliendo un mineral rojo llamado cinabrio.'],
  ['Naranja', 'El color naranja recibió su nombre de la fruta, y no al revés.'],
  ['Mandarina', 'Se cree que las mandarinas se llaman así por los mandarines, los altos funcionarios de la antigua China.'],
  ['Ámbar', 'El ámbar es resina de árbol fosilizada; a veces guarda dentro insectos de hace millones de años.'],
  ['Girasol', 'Los girasoles jóvenes giran durante el día para seguir al sol.'],
  ['Amarillo', 'El amarillo se ve muy bien desde lejos; por eso muchas señales de aviso son amarillas.'],
  ['Limón', 'Con un limón y dos metales distintos se puede fabricar una pila que da un poquito de electricidad.'],
  ['Pistacho', 'El pistacho es verde por dentro gracias a la clorofila, lo mismo que colorea las hojas.'],
  ['Lima', 'Los marineros británicos tomaban zumo de lima para no enfermar de escorbuto en los viajes largos.'],
  ['Verde manzana', 'Existen miles de variedades de manzana en el mundo, de colores muy distintos.'],
  ['Verde hierba', 'La hierba es verde porque sus hojas absorben la luz roja y azul y reflejan la verde.'],
  ['Verde', 'El ojo humano es especialmente sensible a la luz verde.'],
  ['Esmeralda', 'La esmeralda es una piedra preciosa; su verde se debe a pequeñas cantidades de cromo.'],
  ['Trébol', 'Encontrar un trébol de cuatro hojas es raro: se dice que sale uno de cada diez mil.'],
  ['Menta', 'La menta parece fresca porque engaña a los sensores de frío de la boca.'],
  ['Jade', 'En la antigua China el jade se consideraba más valioso que el oro.'],
  ['Aguamarina', 'Aguamarina significa «agua de mar»; es el nombre de una piedra de color azul verdoso.'],
  ['Turquesa', 'La turquesa debe su nombre a que llegaba a Europa a través de Turquía.'],
  ['Cian', 'El cian es una de las tintas de las impresoras, junto al magenta, el amarillo y el negro.'],
  ['Celeste', 'Celeste viene de «caelum», que en latín significa cielo.'],
  ['Azul cielo', 'El cielo es azul porque el aire dispersa más la luz azul del sol que la roja.'],
  ['Azul cobalto', 'El azul cobalto se usa desde hace siglos para decorar la porcelana y los azulejos.'],
  ['Azul', 'Los antiguos egipcios inventaron uno de los primeros pigmentos artificiales: el azul egipcio.'],
  ['Zafiro', 'El zafiro y el rubí son la misma piedra, el corindón, con distinto color.'],
  ['Añil', 'El añil es un tinte azul que sale de una planta; con él se tiñen los vaqueros.'],
  ['Índigo', 'Isaac Newton añadió el índigo al arcoíris para que tuviera siete colores.'],
  ['Violeta', 'La luz violeta es la de onda más corta que pueden ver nuestros ojos.'],
  ['Amatista', 'Los antiguos griegos creían que la amatista protegía de emborracharse.'],
  ['Púrpura', 'El tinte púrpura se sacaba de caracoles marinos y era tan caro que lo vestían los emperadores romanos.'],
  ['Orquídea', 'Hay más de 25.000 especies de orquídeas, una de las familias de plantas más grandes.'],
  ['Magenta', 'El magenta se llama así por la ciudad italiana de Magenta, donde hubo una batalla en 1859.'],
  ['Fucsia', 'El fucsia toma su nombre de una flor, dedicada al botánico Leonhart Fuchs.'],
  ['Frambuesa', 'Cada frambuesa está hecha de muchas bolitas, y cada bolita tiene su propia semilla.'],
  ['Carmín', 'El carmín sale de la cochinilla, un insecto que vive en las tuneras; en Lanzarote se cría desde hace siglos.']
];
function colorBin(c) { const h = {}; c.getHSL(h); return Math.round(h.h * 36) % 36; }

// Personajes fijos: siempre el mismo nombre, cara y forma de ser
const ROSTER = [
  { name: 'Pepa', kind: 'la presumida', hat: 0xff7eb6, t: { bow: true, cheeks: true }, say: '¡Ya sabía yo que juntas quedábamos preciosas!' },
  { name: 'Lolo', kind: 'el gruñón', hat: 0x8fa3b8, t: { brows: 'angry' }, say: 'Bah… vale, no ha estado mal.' },
  { name: 'Tina', kind: 'la dormilona', hat: 0xb9a2ff, t: { lids: true }, say: '¿Ya hemos ganado? Despertadme en el siguiente…' },
  { name: 'Bruno', kind: 'el forzudo', hat: 0xff9b4a, t: { brows: 'thick' }, say: '¡Esa mezcla la he empujado yo!' },
  { name: 'Coco', kind: 'el risueño', hat: 0xffd34d, t: { grin: true }, say: '¡Jajaja! ¡Otra, otra!' },
  { name: 'Nina', kind: 'la curiosa', hat: 0x5fd3c4, t: { bigEyes: true }, say: '¿Y si mañana mezclamos todas a la vez?' },
  { name: 'Rufo', kind: 'el tímido', hat: 0x9ad06a, t: { cheeks: true, shyLook: true }, say: 'Eh… gracias por elegirme.' },
  { name: 'Lula', kind: 'la cantante', hat: 0xff6f91, t: { cheeks: true, lashes: true }, say: '¡La-la-laaa, qué color tan bonito!' },
  { name: 'Tito', kind: 'el despistado', hat: 0x6fb7ff, t: { oddEye: true }, say: 'Perdona… ¿qué color buscábamos?' },
  { name: 'Mimi', kind: 'la cariñosa', hat: 0xffa8c8, t: { cheeks: true }, say: '¡Os quiero a todas, de verdad!' },
  { name: 'Kiko', kind: 'el bromista', hat: 0xf26b4f, t: { wink: true }, say: 'Te estaba dando pistas falsas… ¡es broma!' },
  { name: 'Greta', kind: 'la sabia', hat: 0x7f8cff, t: { glasses: true }, say: 'Elemental: era cuestión de lógica.' }
];
const SOMBRA = { name: 'Sombra', kind: 'la bola negra', hat: 0x3a3a44, t: { light: true }, say: '' };
// Sombra cuando ya forma parte del grupo
const SOMBRA_FRIEND = { name: 'Sombra', kind: 'el que volvió', hat: 0x9aa3b5, t: { cheeks: true }, say: 'Gracias por mezclarte conmigo. De verdad.' };

// Fichas: se descubren con los «momentos juntos» (mezclas + 3 por cada victoria)
const LORE = {
  Pepa: { fav: 'Rosa chicle', loves: 'Mirarse en los charcos después de la lluvia.', secret: 'Ensaya sus poses delante del espejo… y alguna vez se ha caído.', why: 'De pequeña la llamaban «la bola más blanca» y se lo creyó un poco demasiado.' },
  Lolo: { fav: 'Gris tormenta (aunque dice que no tiene favorito)', loves: 'Las mañanas sin ruido.', secret: 'Guarda una foto de todo el grupo debajo de la almohada.', why: 'Una vez se rió tan fuerte que se le escapó un ronquido, y desde entonces le da vergüenza reírse en público.' },
  Tina: { fav: 'Azul noche', loves: 'Las siestas al sol, y las de la sombra también.', secret: 'Sueña con colores que todavía no existen.', why: 'Duerme tanto porque en sus sueños practica mezclas.' },
  Bruno: { fav: 'Naranja', loves: 'Ayudar a mover cosas pesadas.', secret: 'Le dan miedo las mariposas.', why: 'Es el mayor del grupo y siente que tiene que cuidar de todos, sobre todo de Rufo.' },
  Coco: { fav: 'Amarillo', loves: 'Los chistes malos: cuanto peores, mejor.', secret: 'A veces se ríe para que no se le note que está nervioso.', why: 'Descubrió que su risa contagia a los demás y no ha parado desde entonces.' },
  Nina: { fav: 'Turquesa', loves: 'Preguntar «¿y por qué?» tres veces seguidas.', secret: 'Tiene una libreta con todas las mezclas que ha visto.', why: 'Quiere averiguar de qué color es el viento.' },
  Rufo: { fav: 'Verde menta', loves: 'Los rincones tranquilos y los abrazos que no hace falta pedir.', secret: 'Canta muy bien, pero solo cuando nadie le oye.', why: 'Una vez le salió una mezcla horrible delante de todos y desde entonces prefiere mirar desde lejos.' },
  Lula: { fav: 'Fucsia', loves: 'Cantar en la ducha y fuera de ella.', secret: 'Antes de cantar en público le tiemblan las piernas.', why: 'Su abuela le enseñó que una canción arregla casi cualquier día.' },
  Tito: { fav: '… ¿Cuál era? ¡Ah, sí! Azul cielo', loves: 'Coleccionar cosas que luego no recuerda dónde ha guardado.', secret: 'Se sabe de memoria los nombres de los 36 colores del álbum.', why: 'Tiene la cabeza tan llena de ideas que a veces se le caen las de ahora.' },
  Mimi: { fav: 'Rosa claro', loves: 'Que los demás se sientan bien.', secret: 'Es la única que ha visto a Lolo reírse a carcajadas.', why: 'Cree que todo el mundo es más amable de lo que parece, y casi siempre acierta.' },
  Kiko: { fav: 'Rojo', loves: 'Las bromas que acaban con todos riéndose, también el bromeado.', secret: 'Ensaya cada broma una semana antes.', why: 'Le encanta ver a Lolo intentando no reírse.' },
  Greta: { fav: 'Índigo', loves: 'Los libros, los acertijos y el té con miel.', secret: 'Una vez se equivocó en una mezcla y todavía se acuerda.', why: 'Las gafas se las regaló Tito… que luego no recordaba habérselas regalado.' },
  Sombra: { fav: 'Todos, ahora que puede verlos', loves: 'Que alguien le elija para mezclar.', secret: 'Nunca quiso oscurecer nada: es que nadie se acercaba lo bastante para ver su color.', why: 'Estuvo solo tanto tiempo que olvidó de qué color era.' }
};
const FICHA = [['fav', 'Color favorito', 3], ['loves', 'Le encanta', 10], ['secret', 'Su secreto', 25], ['why', 'Por qué es así', 45]];
// Relaciones entre personajes
const RELS = [
  { a: 'Pepa', b: 'Lula', kind: 'rival', sym: '⚡', text: 'Pepa tiene celos de Lula porque canta mejor.', win: 'Pepa: «Vale, Lula… hoy hemos hecho buen equipo. Pero no te acostumbres.»' },
  { a: 'Mimi', b: 'Lolo', kind: 'friend', sym: '♥', text: 'Mimi es la única que consigue hacer sonreír a Lolo.', win: 'Lolo: «Si está Mimi, sonrío. Pero solo por ella.»' },
  { a: 'Bruno', b: 'Rufo', kind: 'protect', sym: '🛡', text: 'Bruno protege a Rufo: si llevas a Bruno, Rufo no se aparta.', win: 'Bruno: «¿Ves, Rufo? Conmigo no tienes que esconderte.»' },
  { a: 'Coco', b: 'Kiko', kind: 'friend', sym: '♥', text: 'Coco y Kiko preparan las bromas juntos.', win: 'Kiko: «¡Choca esa, Coco! Esta va para nuestra colección.»' },
  { a: 'Greta', b: 'Tito', kind: 'friend', sym: '♥', text: 'Greta ayuda a Tito a encontrar todo lo que pierde.', win: 'Greta: «¿Lo ves, Tito? Cuando te concentras, eres brillante.»' },
  { a: 'Kiko', b: 'Lolo', kind: 'rival', sym: '⚡', text: 'Kiko le gasta bromas a Lolo, y Lolo no le ríe ninguna… casi.', win: 'Lolo: «No me he reído. Era… tos.»' },
  { a: 'Tina', b: 'Coco', kind: 'rival', sym: '⚡', text: 'La risa de Coco despierta a Tina, y a ella no le hace ninguna gracia.', win: 'Tina: «Coco, si te ríes así otra vez, me despierto del todo.»' },
  { a: 'Nina', b: 'Greta', kind: 'friend', sym: '♥', text: 'Nina y Greta pueden pasarse horas resolviendo acertijos.', win: 'Nina: «¿Y por qué ha funcionado?» · Greta: «Te lo explico en casa.»' }
];
function relOf(x, y) { return RELS.find((r) => (r.a === x && r.b === y) || (r.a === y && r.b === x)); }
function relKey(r) { return r.a + '-' + r.b; }
// Momentos especiales de los «torpes»
const PRATFALL = {
  Tito: '¡¿He sido yo?! ¡HE SIDO YO! Me lo apunto para no olvidarlo… ¿dónde he puesto el lápiz?',
  Tina: '¡Estoy despierta! ¡Lo he visto todo! …Bueno, casi todo.'
};
const LOLO_SAY = ['Bah… vale, no ha estado mal.', 'Hmm. Reconozco que ha estado bien.', '¡Ja! ¡Ha sido genial! …No se lo digáis a nadie.'];
const HAT_COLORS = [0xff7eb6, 0xffd34d, 0x5fd3c4, 0x7f8cff, 0x9ad06a, 0xff9b4a, 0xf26b4f, 0xffffff];

// Aventura: 20 niveles en dos capítulos. n = bolas normales · t = segundos del reloj
// Equilibrado con un modelo del tiempo que necesita un jugador: el margen baja suave de ×4 a ×1,3
// y cada nivel suma una sola dificultad nueva o un poco más de bolas, nunca las dos a la vez.
const LEVELS = [null,
  { n: 4, t: 40 }, { n: 5, t: 40 }, { n: 6, t: 45 },
  { n: 6, sombra: true, t: 60 }, { n: 7, sombra: true, t: 70 },
  { n: 6, sombra: true, shy: true, wind: 1, t: 70 }, { n: 8, sombra: true, shy: true, t: 85 },
  { n: 7, sombra: true, shy: true, rings: 2, wind: 1, t: 85 }, { n: 8, sombra: true, shy: true, rings: 2, luz: true, t: 95 },
  { n: 10, sombra: true, shy: true, rings: 2, t: 100 },
  // Capítulo 2: la pandilla al completo (Sombra ya juega como una más)
  { n: 8, sombra: true, t: 70 }, { n: 8, sombra: true, close: true, t: 85 },
  { n: 9, sombra: true, shy: true, rings: 2, t: 90 }, { n: 10, sombra: true, flip: true, t: 90 },
  { n: 9, sombra: true, rings: 2, wind: 1, t: 95 }, { n: 9, sombra: true, rings: 2, luz: true, t: 100 },
  { n: 10, sombra: true, rings: 2, flip: true, t: 100 }, { n: 10, sombra: true, shy: true, rings: 2, close: true, t: 100 },
  { n: 10, sombra: true, rings: 2, wind: 2, t: 100 }, { n: 11, sombra: true, rings: 2, flip: true, wind: 1, t: 110 }
];
const MAX_LEVEL = 20, CH1_END = 10;
// Pintor conserva sus 10 niveles de siempre
const PINTOR_LEVELS = [null,
  { n: 4 }, { n: 5 }, { n: 6 },
  { n: 6, sombra: true }, { n: 7, sombra: true },
  { n: 8, sombra: true, shy: true }, { n: 9, sombra: true, shy: true },
  { n: 9, sombra: true, shy: true, rings: 2 }, { n: 10, sombra: true, shy: true, rings: 2, luz: true },
  { n: 11, sombra: true, shy: true, rings: 2 }
];
const PINTOR_MAX = 10;
function capOf(m) { return m === 'deduccion' ? DED_MAX : m === 'pintor' ? PINTOR_MAX : MAX_LEVEL; }
const NOVELTY_PINTOR = {
  4: 'Aparece Sombra y el color ya necesita tres bolas: mezcla dos y luego añade una tercera a esa mezcla.',
  10: '¡Es el último nivel de Pintor!'
};
// Modo Deducción: paleta conocida, cada bola esconde un color distinto de ella
const DPAL = [['Rojo', '#e53935'], ['Amarillo', '#fdd835'], ['Azul', '#1e88e5'], ['Verde', '#43a047'], ['Morado', '#8e24aa'], ['Naranja', '#fb8c00']];
const DED_LEVELS = [null, { n: 4, par: 4 }, { n: 4, par: 4 }, { n: 5, par: 5 }, { n: 5, par: 5 }, { n: 6, par: 6 }, { n: 6, par: 6 }];
const DED_MAX = 6;
// Niveles de ayuda: menos ayuda, más estrellas
const HINTS = {
  caras: { name: 'Caras', bonus: 0 },
  porcentaje: { name: 'Solo %', bonus: 1 },
  termometro: { name: 'Frío/caliente', bonus: 1 },
  nada: { name: 'Nada', bonus: 2 }
};
const NOVELTY = {
  2: 'Llega Kiko, el bromista: tócalo y te dará una pista… pero a veces miente. Fíjate bien en su cara cuando habla.',
  4: 'Aparece Sombra, una bola negra que oscurece cualquier mezcla. Nunca forma parte de la pareja correcta.',

  6: 'Rufo se vuelve tímido. Y a mitad de nivel sopla un viento que borra los colores: ¡recuerda qué salió en cada bola!',
  8: 'Dos anillos que giran en sentidos contrarios… y vuelve el viento que borra los colores.',
  20: '¡El último nivel! Remolino, dos anillos y viento: todo lo que has aprendido.',
  9: 'Mesa de luz: aquí los colores se suman como focos. Rojo + verde = amarillo, y todo sale más claro.',
  10: 'Último nivel del capítulo 1. Alguien te está mirando desde el borde de la mesa…',
  11: 'Capítulo 2: la pandilla al completo. Un respiro antes de lo difícil.',
  12: 'Colores gemelos: alguna mezcla falsa se parece mucho a la buena. Mira bien las caras.',
  13: 'Rufo vuelve a ser tímido y la mesa se parte en dos anillos.',
  14: 'Remolino: de vez en cuando la mesa cambia de sentido.',
  15: 'Vuelve el viento, ahora con dos anillos girando.',
  16: 'Vuelve la mesa de luz, ahora con dos anillos.',
  17: 'Remolino con dos anillos: cada uno gira a su aire y a veces cambian.',
  18: 'Gemelos, Rufo tímido y dos anillos. Paciencia.',
  19: 'Doble viento: sopla dos veces. ¡Memoria!',
  10: '¡Es el último nivel de la Aventura!'
};

// Premios que se desbloquean con las estrellas ganadas (nunca se pierden)
const PRIZES = [
  { id: 'clasica', kind: 'table', name: 'Mesa clásica', desc: 'La mesa de siempre.', stars: 0, sw: '#1c232b' },
  { id: 'madera', kind: 'table', name: 'Mesa de madera', desc: 'Cálida, con sus vetas.', stars: 5, sw: '#8a5a35' },
  { id: 'pintor', kind: 'mode', name: 'Modo Pintor', desc: 'Mezclas en cadena y sin pistas.', stars: 8, sw: '#7b4fe0' },
  { id: 'sombreros', kind: 'hats', name: 'Sombreros de fiesta', desc: 'Un gorrito para cada personaje.', stars: 15, sw: '#ffd34d' },
  { id: 'espacio', kind: 'table', name: 'Mesa del espacio', desc: 'Jugar entre estrellas.', stars: 25, sw: '#141832' },
  { id: 'mar', kind: 'table', name: 'Mesa del fondo del mar', desc: 'Arena y burbujas.', stars: 40, sw: '#5e5038' },
  { id: 'lava', kind: 'table', name: 'Mesa de lava', desc: 'Chispas y calor.', stars: 60, sw: '#ff6a1f' },
  { id: 'aurora', kind: 'table', name: 'Mesa de la aurora', desc: 'Luces del norte sobre la mesa.', stars: 100, sw: '#2fd3a0' },
  { id: 'corona', kind: 'crown', name: 'Corona del álbum', desc: 'Para quien completa los 36 colores.', stars: null, sw: '#f5c84b' }
];
const STAR_PRIZES = PRIZES.filter((p) => typeof p.stars === 'number');

// =====================================================================
// Datos guardados en este navegador
// =====================================================================
let lifetime = store.get('lifetime', 0);
let album = store.get('album', {});
let settings = Object.assign({ table: 'clasica', hats: false, crown: false, calm: false, hint: 'caras' }, store.get('settings', {}));
let dstats = Object.assign({ played: 0, won: 0, best: null, dist: {} }, store.get('dstats', {}));
let bonds = store.get('bonds', {});        // { nombre: { plays, wins } }
let pairWins = store.get('pairWins', {});  // { 'A-B': victorias juntos }
let relsFound = store.get('rels', {});     // { 'A-B': true }
let flags = store.get('flags', {});        // sombraJoined, rufoApproached, loloSmiled
function saveCharData() { store.set('bonds', bonds); store.set('pairWins', pairWins); store.set('rels', relsFound); store.set('flags', flags); }
function bond(name) { return bonds[name] || (bonds[name] = { plays: 0, wins: 0 }); }
function moments(name) { const b = bonds[name]; return b ? b.plays + 3 * b.wins : 0; }
function fichaPages(name) { const m = moments(name); return FICHA.filter((f) => m >= f[2]).length; }
function rufoStage() { const m = moments('Rufo'); return m >= 45 ? 3 : m >= 25 ? 2 : m >= 10 ? 1 : 0; }
function loloStage() { const w = bonds.Lolo ? bonds.Lolo.wins : 0; return w >= 10 ? 2 : w >= 4 ? 1 : 0; }
let pendingNotes = [];
// Suma momentos y avisa de lo que se descubre (páginas de ficha y arcos)
function addBond(name, plays, wins) {
  if (!name) return;
  const pages0 = fichaPages(name), rufo0 = rufoStage(), lolo0 = loloStage();
  const b = bond(name); b.plays += plays; b.wins += wins;
  const pages1 = fichaPages(name);
  if (pages1 > pages0) pendingNotes.push('Nueva página en la ficha de ' + name + ': «' + FICHA[pages1 - 1][1] + '». Míralo en Colección → Personajes.');
  if (name === 'Rufo' && rufoStage() > rufo0) pendingNotes.push(['', 'Rufo empieza a confiar en ti: ya se aparta menos.', 'Rufo ya casi no se aparta cuando te acercas.', 'Rufo te tiene tanta confianza que ahora se acerca él solo.'][rufoStage()]);
  if (name === 'Lolo' && loloStage() > lolo0) pendingNotes.push(['', 'Lolo ha fruncido menos el ceño. Creo que le caes bien.', '¡Lolo ha soltado una sonrisa de verdad!'][loloStage()]);
  saveCharData();
}
// Saludo del compañero: se alegra cuando vuelves, nunca reprocha
const lastVisit = store.get('lastVisit', null);
const visitKind = !lastVisit ? 'first' : lastVisit !== todayKey() ? 'back' : 'same';
store.set('lastVisit', todayKey());
let compComment = null;
let records = store.get('records', {});
let daily = store.get('daily', null);
function saveSettings() { store.set('settings', settings); }
function albumCount() { let n = 0; for (let k = 0; k < 36; k++) if (album[k]) n++; return n; }
function albumComplete() { return albumCount() >= 36; }
function isUnlocked(id) { if (id === 'corona') return albumComplete(); const p = PRIZES.find((x) => x.id === id); return !p || lifetime >= p.stars; }
function nextPrize() { return STAR_PRIZES.find((p) => p.stars > lifetime); }

function todayKey() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function todayLabel() { return new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long' }); }
function seeded(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
let rand = Math.random;

// =====================================================================
// Sonido y música (sintetizados con Web Audio)
// =====================================================================
let actx = null, sfxGain = null, musicGain = null, melodyIn = null, bassIn = null;
const STREAK_PITCH = Math.pow(2, 2 / 12); // un tono exacto hacia arriba
let soundOn = store.get('sound', true), musicOn = store.get('music', true);
let musicPitch = 1;
function audio() {
  if (!actx) {
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      sfxGain = actx.createGain(); sfxGain.gain.value = 1; sfxGain.connect(actx.destination);
      musicGain = actx.createGain(); musicGain.gain.value = 0.0001; musicGain.connect(actx.destination);
      // Reverberación de sala pequeña (~1,5 s). La música y los efectos tienen la suya.
      const mVerb = actx.createConvolver(); mVerb.buffer = makeImpulse(actx, 1.5, 3);
      const mWet = actx.createGain(); mWet.gain.value = 0.3; mVerb.connect(mWet); mWet.connect(musicGain);
      // Melodía y acordes: bastante reverberación
      melodyIn = actx.createGain(); melodyIn.connect(musicGain);
      const mSend = actx.createGain(); mSend.gain.value = 0.8; melodyIn.connect(mSend); mSend.connect(mVerb);
      // Bajo: casi seco, porque los graves son los que más emborronan
      bassIn = actx.createGain(); bassIn.connect(musicGain);
      const bSend = actx.createGain(); bSend.gain.value = 0.12; bassIn.connect(bSend); bSend.connect(mVerb);
      // Efectos: un poco de reverberación propia
      const sVerb = actx.createConvolver(); sVerb.buffer = makeImpulse(actx, 1.2, 3);
      const sWet = actx.createGain(); sWet.gain.value = 0.3; sVerb.connect(sWet); sWet.connect(actx.destination);
      const sSend = actx.createGain(); sSend.gain.value = 0.35; sfxGain.connect(sSend); sSend.connect(sVerb);
    } catch (e) { return null; }
  }
  if (actx.state === 'suspended') actx.resume();
  return actx;
}
function makeImpulse(ctx, seconds, decay) {
  const len = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}
function note(dest, freq, start, dur, type, vol, slideTo) {
  const a = actx; if (!a) return;
  const t0 = a.currentTime + start;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(dest);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
// Campanita sin clic: entrada de 40 ms y cola que se apaga sola (sin cortes bruscos)
function softBell(dest, freq, start, vol) {
  const a = actx; if (!a) return;
  const t0 = a.currentTime + start;
  [[freq, vol], [freq * 2.01, vol * 0.22]].forEach(([f, v]) => {
    const o = a.createOscillator(), g = a.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(f, t0);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.04); g.gain.setTargetAtTime(0, t0 + 0.05, 0.28);
    o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + 2.2);
  });
}
function tone(freq, start, dur, type, vol, slideTo) { if (!soundOn || !audio()) return; note(sfxGain, freq, start, dur, type, vol, slideTo); }
const sfx = {
  pick() { tone(480, 0, 0.12, 'sine', 0.16, 820); },
  drop() { tone(320, 0, 0.12, 'sine', 0.12, 190); },
  happy() { tone(660, 0, 0.1, 'triangle', 0.12); tone(880, 0.07, 0.14, 'triangle', 0.12); },
  wow() { tone(500, 0, 0.25, 'sine', 0.14, 1100); },
  sad() { tone(392, 0, 0.32, 'sine', 0.13, 262); },
  shy() { tone(900, 0, 0.08, 'sine', 0.08, 1300); },
  hover() { tone(560, 0, 0.08, 'sine', 0.08); },
  mixNeutral() { tone(520, 0, 0.16, 'triangle', 0.1); tone(620, 0.07, 0.16, 'triangle', 0.08); },
  mixGood() { tone(784, 0, 0.18, 'triangle', 0.13); tone(988, 0.09, 0.24, 'triangle', 0.12); },
  mixBad() { tone(233, 0, 0.45, 'sine', 0.13, 165); tone(220, 0.02, 0.45, 'triangle', 0.06, 155); },
  tick() { tone(1200, 0, 0.05, 'square', 0.04); },
  turn() { tone(587, 0, 0.1, 'triangle', 0.1); tone(587, 0.12, 0.1, 'triangle', 0.1); },
  lose() { [392, 349, 311, 262].forEach((f, i) => tone(f, i * 0.18, 0.3, 'triangle', 0.12)); },
  unlock() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.3, 'sine', 0.1)); },
  win() { motif('level'); },
  soft() { tone(523, 0, 0.5, 'sine', 0.07); tone(659, 0.18, 0.6, 'sine', 0.06); tone(784, 0.36, 0.9, 'sine', 0.05); },
  breath(ph) { tone(ph === 0 ? 262 : 330, 0, ph === 0 ? 3.6 : 5.4, 'sine', 0.035, ph === 0 ? 330 : 262); },
  kiko(lie) { tone(740, 0, 0.09, 'triangle', 0.11); tone(lie ? 698 : 988, 0.1, 0.14, 'triangle', 0.1); }
};
// Firma sonora del juego: sol – la – sol – mi – do (pasos pequeños, termina en la nota base).
// Suena al empezar, al superar un nivel y al completar el álbum.
const MOTIF = [[783.99, 0, 0.21], [880.0, 0.21, 0.21], [783.99, 0.42, 0.21], [659.25, 0.63, 0.42], [523.25, 1.05, 1.2]];
let melodyRestUntil = 0;
function bell(freq, start, dur, vol) { tone(freq, start, dur + 0.5, 'sine', vol); tone(freq * 2, start, dur * 0.5 + 0.2, 'triangle', vol * 0.15); }
function motif(kind) {
  if (!soundOn || !audio()) return;
  const v = kind === 'start' ? 0.11 : 0.15;
  const k = musicPitch; // se transporta igual que la música (un tono más arriba durante una racha)
  melodyRestUntil = actx.currentTime + (kind === 'album' ? 4.6 : 2.6);
  MOTIF.forEach(([f, t, d]) => bell(f * k, t, d, v));
  if (kind === 'level' || kind === 'album') [261.63, 329.63, 392.0].forEach((f) => tone(f * k, 1.05, 1.8, 'triangle', 0.05));
  if (kind === 'album') {
    // Segunda vez, una octava más aguda, y acorde final
    MOTIF.forEach(([f, t, d]) => bell(f * 2 * k, t + 2.0, d, v * 0.85));
    [523.25, 659.25, 783.99, 1046.5].forEach((f) => tone(f * k, 3.05, 2.2, 'triangle', 0.045));
  }
}
// Acordes (bajo + tres notas) y tres progresiones que se alternan cada dos vueltas (~27 s)
const CH = {
  C: [130.81, 261.63, 329.63, 392.0],
  Am: [110.0, 220.0, 261.63, 329.63],
  F: [87.31, 174.61, 220.0, 261.63],
  G: [98.0, 196.0, 246.94, 293.66]
};
const PROGS = [['C', 'Am', 'F', 'G'], ['Am', 'F', 'C', 'G'], ['C', 'G', 'Am', 'F']];
let prog = 0;
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
const BEAT = 0.42;
let musicTimer = null, nextBeat = 0, beat = 0;
function scheduleMusic() {
  if (!actx) return;
  const tempo = BEAT / Math.min(musicPitch, STREAK_PITCH);
  while (nextBeat < actx.currentTime + 0.35) {
    const start = nextBeat - actx.currentTime;
    if (beat > 0 && beat % 64 === 0) { let n = prog; while (n === prog) n = Math.floor(Math.random() * PROGS.length); prog = n; }
    const name = PROGS[prog][Math.floor(beat / 8) % 4];
    const chord = CH[name].map((f) => f * musicPitch);
    if (beat % 8 === 0) {
      // Bajo: fundamental + 2.º y 3.er armónico suaves, para que se perciba en altavoces de móvil
      note(bassIn, chord[0], start, tempo * 7.5, 'sine', 0.15);
      note(bassIn, chord[0] * 2, start, tempo * 7, 'sine', 0.05);
      note(bassIn, chord[0] * 3, start, tempo * 6, 'sine', 0.022);
      chord.slice(1).forEach((f) => note(melodyIn, f, start, tempo * 7.5, 'triangle', 0.035));
    }
    // Sobre el acorde de Sol se evita el do de la melodía (roza con el si)
    const pool = name === 'G' ? PENTA.filter((f) => f !== 523.25 && f !== 1046.5) : PENTA;
    if (beat % 2 === 0 && Math.random() < 0.7 && actx.currentTime + start > melodyRestUntil) note(melodyIn, pool[Math.floor(Math.random() * pool.length)] * musicPitch, start, tempo * 1.6, 'sine', 0.06);
    if (beat % 4 === 2) note(melodyIn, chord[0] * 2, start, tempo * 0.8, 'triangle', 0.05);
    // Navidad: una campanita suave con una nota del acorde, de vez en cuando (no en el modo Respiro)
    if (xmasOn() && mode !== 'respiro' && beat % 4 === 3 && Math.random() < 0.6) {
      const f = chord[1 + Math.floor(Math.random() * 3)] * 4; // dos octavas arriba: entre 880 y 1570 Hz
      softBell(melodyIn, f, start, 0.022);
    }
    nextBeat += tempo; beat++;
  }
}
function updateMusic() {
  if (!actx) return;
  const want = musicOn ? 0.55 : 0.0001;
  musicGain.gain.cancelScheduledValues(actx.currentTime);
  musicGain.gain.setTargetAtTime(want, actx.currentTime, 0.4);
  if (musicOn && !musicTimer) { nextBeat = actx.currentTime + 0.1; musicTimer = setInterval(scheduleMusic, 120); }
  if (!musicOn && musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}

// =====================================================================
// Escena 3D
// =====================================================================
const stage = $('#stage');
// «escena» es la escena de verdad; «scene» es la mesa con todo lo del juego, que en VR se encoge y se coloca delante de ti
const escena = new THREE.Scene();
escena.background = new THREE.Color(0x12161b);
escena.fog = new THREE.Fog(0x12161b, 22, 48);
const scene = new THREE.Group();
escena.add(scene);
const cabeza = new THREE.Vector3(); // dónde está quien juega: la cámara o las gafas
const vr = { on: false };
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 120);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // los colores se mezclan y se ven igual que en el original
renderer.xr.enabled = true;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);
const canvas = renderer.domElement;

const hemi = new THREE.HemisphereLight(0xe2eaff, 0x161b21, 0.8 * Math.PI);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 0.85 * Math.PI);
key.position.set(5, 12, 7);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
key.shadow.radius = 5;
scene.add(key);
const rim = new THREE.DirectionalLight(0xa9bfff, 0.35 * Math.PI);
rim.position.set(-7, 5, -8);
scene.add(rim, key.target, rim.target);

const tableMat = new THREE.MeshStandardMaterial({ color: 0x1c232b, roughness: 0.95 });
const table = new THREE.Mesh(new THREE.CircleGeometry(9, 120), tableMat);
table.rotation.x = -Math.PI / 2; table.receiveShadow = true; scene.add(table);
const edgeMat = new THREE.MeshBasicMaterial({ color: 0x313b47 });
const edge = new THREE.Mesh(new THREE.RingGeometry(8.92, 9, 160), edgeMat);
edge.rotation.x = -Math.PI / 2; edge.position.y = 0.003; scene.add(edge);

// ---------- Mesas (temas) ----------
function woodTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#7a4c2b'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = 'rgba(' + (40 + Math.random() * 40) + ',' + (20 + Math.random() * 20) + ',10,' + (0.15 + Math.random() * 0.25) + ')';
    g.lineWidth = 1 + Math.random() * 5;
    g.beginPath();
    const y = Math.random() * 512;
    g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x / 60 + i) * 6 + (Math.random() - 0.5) * 3);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 2);
  return tex;
}
let woodTex = null;
const THEMES = {
  clasica: { bg: 0x12161b, table: 0x1c232b, edge: 0x313b47, sky: 0xe2eaff, ground: 0x161b21 },
  madera: { bg: 0x17120e, table: 0xffffff, wood: true, edge: 0x5a3a20, sky: 0xffe9cf, ground: 0x1a120c },
  espacio: { bg: 0x05060d, table: 0x141832, edge: 0x5b63c9, sky: 0xcdd6ff, ground: 0x0a0b18, deco: 'stars' },
  mar: { bg: 0x06222f, table: 0x5e5038, edge: 0x2f8fa3, sky: 0x9fd8e6, ground: 0x0b2f3b, deco: 'bubbles' },
  lava: { bg: 0x170806, table: 0x2a1410, edge: 0xff6a1f, sky: 0xffd2b0, ground: 0x2a0d07, deco: 'embers' },
  aurora: { bg: 0x061418, table: 0x10292c, edge: 0x2fd3a0, sky: 0xd6fff2, ground: 0x081a1c, deco: 'stars', decoColor: 0x8affd8 }
};
let deco = null, decoKind = null;
function makeDeco(kind, tint) {
  const N = kind === 'stars' ? 700 : 260;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    if (kind === 'stars') {
      const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * 0.45, r = 30 + Math.random() * 20;
      pos[i * 3] = Math.cos(th) * Math.cos(ph) * r; pos[i * 3 + 1] = Math.sin(ph) * r - 4; pos[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * r;
    } else {
      const th = Math.random() * Math.PI * 2, r = 2 + Math.random() * 12;
      pos[i * 3] = Math.cos(th) * r; pos[i * 3 + 1] = Math.random() * 10; pos[i * 3 + 2] = Math.sin(th) * r;
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({
    color: tint || (kind === 'stars' ? 0xffffff : kind === 'bubbles' ? 0xbff4ff : 0xff8a3d),
    size: (kind === 'stars' ? 0.18 : kind === 'bubbles' ? 0.14 : 0.1) * (vr.on ? VR_ESCALA * (kind === 'stars' ? 4 : 1.3) : 1), map: vr.on ? copo() : null, transparent: true, opacity: kind === 'bubbles' ? 0.55 : 0.9, depthWrite: false, fog: kind !== 'stars'
  });
  const pts = new THREE.Points(g, m);
  pts.frustumCulled = false;
  if (vr.on) pts.scale.setScalar(kind === 'stars' ? 4 : 2.5); // en VR las estrellas quedan lejos, por toda la sala
  return pts;
}
function applyTheme(id) {
  const th = THEMES[id] || THEMES.clasica;
  escena.background.setHex(th.bg); escena.fog.color.setHex(th.bg);
  document.documentElement.style.setProperty('--bg', '#' + new THREE.Color(th.bg).getHexString());
  if (th.wood) { if (!woodTex) woodTex = woodTexture(); tableMat.map = woodTex; } else tableMat.map = null;
  tableMat.color.setHex(th.table); tableMat.needsUpdate = true;
  edgeMat.color.setHex(th.edge);
  hemi.color.setHex(th.sky); hemi.groundColor.setHex(th.ground);
  if (deco) { scene.remove(deco); deco.geometry.dispose(); deco.material.dispose(); deco = null; }
  decoKind = th.deco || null;
  if (decoKind) { deco = makeDeco(decoKind, th.decoColor); scene.add(deco); }
}
function updateDeco(dt, t) {
  if (!deco) return;
  if (decoKind === 'stars') { deco.rotation.y += dt * 0.01; deco.material.opacity = 0.75 + Math.sin(t * 2) * 0.15; return; }
  const p = deco.geometry.attributes.position;
  const speed = decoKind === 'bubbles' ? 0.9 : 1.4;
  for (let i = 0; i < p.count; i++) {
    let y = p.getY(i) + dt * speed * (0.5 + (i % 7) / 7);
    if (y > 10) y = 0;
    p.setY(i, y);
    if (decoKind === 'bubbles') p.setX(i, p.getX(i) + Math.sin(t * 2 + i) * dt * 0.15);
  }
  p.needsUpdate = true;
}

const R = 0.62, LIFT = 0.8;
const VR_ESCALA = 0.05 / R;            // en VR cada bola mide 10 cm
const VR_MESA = 5.65;                  // y la mesa llega hasta la guirnalda de luces
const PATAS = 0.3;                     // lo que levantan las patitas a cada bola
const cabezaMesa = new THREE.Vector3(); // la cabeza de quien juega, medida sobre la mesa
const borde = () => (vr.on ? VR_MESA - R - 0.1 : 7.8);
const geo = new THREE.SphereGeometry(R, 44, 30);
const WHITE = new THREE.Color(0xf4f6f8);
const SOMBRA_COLOR = new THREE.Color(0x1e1e24);

// ---------- Caras ----------
const eyeGeo = new THREE.SphereGeometry(0.075, 20, 14);
const shineGeo = new THREE.SphereGeometry(0.022, 10, 8);
const smileGeo = new THREE.TorusGeometry(0.2, 0.028, 10, 32, Math.PI);
const frownGeo = new THREE.TorusGeometry(0.16, 0.032, 10, 32, Math.PI);
const ohGeo = new THREE.TorusGeometry(0.075, 0.03, 10, 28);
const cheekGeo = new THREE.CircleGeometry(0.075, 20);
const browGeo = new THREE.BoxGeometry(0.17, 0.03, 0.03);
const ringGeo = new THREE.TorusGeometry(0.115, 0.016, 8, 28);
const darkMat = new THREE.MeshStandardMaterial({ color: 0x16191e, roughness: 0.35 });
const lightMat = new THREE.MeshStandardMaterial({ color: 0xe9edf2, roughness: 0.35 });
// Varias piezas de distinto color fundidas en una sola: mucho menos trabajo para las gafas
const vertexMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 });
function fundir(piezas) {
  return mergeGeometries(piezas.map(([g, color, m]) => {
    const p = g.index ? g.toNonIndexed() : g.clone();
    if (m) p.applyMatrix4(m);
    const c = new THREE.Color(color), n = p.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(a, i * 3);
    p.setAttribute('color', new THREE.BufferAttribute(a, 3));
    return p;
  }));
}
function lugar(x, y, z, sx, sy, sz, rx, rz) {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, 0, rz || 0)), new THREE.Vector3(sx || 1, sy || sx || 1, sz || sx || 1));
}
const ojo = (a, b) => fundir([[eyeGeo, a, lugar(0, 0, 0, 1, 1.15, 0.6)], [shineGeo, b, lugar(0.025, 0.035, 0.045)]]);
const eyeDarkGeo = ojo(0x16191e, 0xffffff), eyeLightGeo = ojo(0xe9edf2, 0x16191e);
const cheekMat = new THREE.MeshBasicMaterial({ color: 0xff8fa8, transparent: true, opacity: 0.55, depthWrite: false });
const bowMat = new THREE.MeshStandardMaterial({ color: 0xff5c93, roughness: 0.4 });
const Z = new THREE.Vector3(0, 0, 1);
const EYE_X = 0.2, EYE_Y = 0.15;
function onSurface(obj, x, y, lift) {
  const z = Math.sqrt(Math.max(0, R * R - x * x - y * y));
  const n = new THREE.Vector3(x, y, z).normalize();
  obj.position.copy(n).multiplyScalar(R + (lift || 0));
  obj.quaternion.setFromUnitVectors(Z, n);
  return obj;
}
function makeFace(traits) {
  const tr = traits || {};
  const mat = tr.light ? lightMat : darkMat;
  const face = new THREE.Group();
  const browList = [];
  const eyes = [-1, 1].map((s) => {
    const eye = new THREE.Group();
    eye.position.set(s * EYE_X, EYE_Y, 0.55);
    eye.add(new THREE.Mesh(tr.light ? eyeLightGeo : eyeDarkGeo, vertexMat));
    face.add(eye);
    return eye;
  });
  const smile = new THREE.Mesh(smileGeo, mat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.02, 0.585);
  face.add(smile);
  const frownPivot = new THREE.Group();
  frownPivot.rotation.x = 0.42;
  const frown = new THREE.Mesh(frownGeo, mat);
  frown.position.set(0, -0.07, 0.615);
  frownPivot.add(frown);
  face.add(frownPivot);
  const oh = new THREE.Mesh(ohGeo, mat);
  oh.position.set(0, -0.13, 0.6);
  oh.rotation.x = -0.2;
  face.add(oh);
  const myCheek = tr.cheeks ? cheekMat.clone() : null;
  if (tr.cheeks) [-1, 1].forEach((s) => face.add(onSurface(new THREE.Mesh(cheekGeo, myCheek), s * 0.34, -0.03, 0.004)));
  if (tr.brows) [-1, 1].forEach((s) => {
    const g = onSurface(new THREE.Group(), s * 0.2, 0.31, 0.01);
    const b = new THREE.Mesh(browGeo, mat);
    if (tr.brows === 'angry') { b.rotation.z = -s * 0.38; browList.push([b, s]); }
    if (tr.brows === 'thick') b.scale.set(1.1, 2.2, 1);
    g.add(b); face.add(g);
  });
  if (tr.lashes) [-1, 1].forEach((s) => {
    const g = onSurface(new THREE.Group(), s * 0.29, 0.25, 0.01);
    const b = new THREE.Mesh(browGeo, mat); b.scale.set(0.45, 0.8, 1); b.rotation.z = s * 0.7;
    g.add(b); face.add(g);
  });
  if (tr.glasses) {
    [-1, 1].forEach((s) => { const r = new THREE.Mesh(ringGeo, mat); r.position.set(s * EYE_X, EYE_Y, 0.585); face.add(r); });
    const bridge = new THREE.Mesh(browGeo, mat); bridge.scale.set(0.5, 0.6, 0.6); bridge.position.set(0, EYE_Y + 0.02, 0.6); face.add(bridge);
  }
  if (tr.bow) {
    const g = onSurface(new THREE.Group(), 0.3, 0.46, 0.02);
    [-1, 1].forEach((s) => { const w = new THREE.Mesh(eyeGeo, bowMat); w.scale.set(1.5, 1.05, 0.7); w.position.x = s * 0.1; g.add(w); });
    const k = new THREE.Mesh(eyeGeo, bowMat); k.scale.setScalar(0.6); g.add(k);
    g.rotation.z += 0.3;
    face.add(g);
  }
  face.userData = { eyes, smile, frown, oh, tr, browList, cheekMat: myCheek, spin: 0, yawn: 0, blush: 0, anger: 1, proud: false, awake: false, blinkAt: performance.now() / 1000 + 1 + Math.random() * 4, winkEye: 1 };
  return face;
}
const lookTmp = new THREE.Vector3();
// mood: 1 contenta, 0 boca recta, -1 triste · wow: 0..1 sorpresa · look: punto del mundo al que miran
function animateFace(face, t, mood, wow, look) {
  const f = face.userData, tr = f.tr;
  if (tr.grin) mood = Math.min(1, mood + 0.3);
  const since = t - f.blinkAt;
  const closing = since > 0 && since < 0.14;
  if (since >= 0.14) { f.blinkAt = t + 2 + Math.random() * 5; if (tr.wink) f.winkEye = Math.random() < 0.6 ? 1 : -1; }
  face.lookAt(cabeza);
  if (f.spin) face.rotateY(f.spin); // Pepa gira sobre sí misma al reaccionar
  const ov = f.ov;
  if (ov && ov.roll) face.rotateZ(ov.roll); // ladear la cabeza
  face.updateMatrixWorld();
  if (f.cheekMat) { const bl = Math.max(f.blush, ov && ov.blush || 0); f.cheekMat.opacity = 0.55 + 0.4 * bl; f.cheekMat.color.setRGB(1, 0.56 - 0.24 * bl, 0.66 - 0.3 * bl); }
  let lx = 0, ly = tr.shyLook ? -0.035 : 0;
  if (look) {
    face.worldToLocal(scene.localToWorld(lookTmp.copy(look)));
    const len = Math.hypot(lookTmp.x, lookTmp.y, lookTmp.z) || 1;
    lx = (lookTmp.x / len) * 0.05; ly = (lookTmp.y / len) * 0.04;
  }
  if (ov) {
    if (ov.look) {
      face.worldToLocal(scene.localToWorld(lookTmp.copy(ov.look)));
      const len = Math.hypot(lookTmp.x, lookTmp.y, lookTmp.z) || 1;
      lx = (lookTmp.x / len) * 0.1; ly = (lookTmp.y / len) * 0.05;
    }
    if (ov.up) { ly = 0.075 * ov.up; lx = 0.04 * Math.cos(t * 7) * ov.up; } // poner los ojos en blanco
    if (ov.down) ly = -0.085 * ov.down;
  }
  if (f.side) { lx = f.side * 0.12; ly = 0.015; } // no te mira a los ojos: mirada de reojo
  const anger = ov && ov.anger != null ? ov.anger : f.anger;
  f.browList.forEach(([bm, s]) => { bm.rotation.z = -s * 0.38 * anger; });
  f.eyes.forEach((e, k) => {
    let base = tr.bigEyes ? 1.3 : 1;
    if (tr.oddEye && k === 0) base = 1.35;
    if (f.proud || (ov && ov.proud)) base = 1.35; // Tito orgulloso: los dos ojos bien abiertos
    let open = 1;
    if (closing) open = tr.wink && f.winkEye === 1 ? (k === 1 ? 0.12 : 1) : 0.12;
    if (ov && ov.wink && k === 1) open = 0.12;
    if (tr.lids && !f.awake && !(ov && ov.awake) && wow < 0.5 && mood < 0.95) open *= 0.45;
    if (ov && ov.awake) base *= 1.15;
    if (ov && ov.closed) open = Math.min(open, 1 - 0.88 * ov.closed);
    if (ov && ov.squint) open *= 1 - 0.4 * ov.squint;
    e.scale.y = base * open * (mood < 0 ? 1 + mood * 0.25 : 1) * (1 + wow * 0.3) * (f.side ? 0.6 : 1);
    e.scale.x = base * (1 + wow * 0.2);
    e.rotation.z = mood < 0 ? (k === 0 ? -1 : 1) * mood * 0.35 : 0;
    e.position.x = (k === 0 ? -EYE_X : EYE_X) + lx;
    e.position.y = EYE_Y + ly + wow * 0.02;
  });
  const showOh = wow > 0.5 || f.yawn > 0.05; // también para el bostezo de Tina
  f.oh.visible = showOh;
  f.smile.visible = !showOh && mood >= 0;
  f.frown.visible = !showOh && mood < 0;
  if (showOh) f.oh.scale.setScalar(Math.max(wow > 0.5 ? wow : 0, f.yawn * 1.4));
  else if (mood >= 0) f.smile.scale.set(0.85 + 0.25 * mood, Math.max(0.1, mood), 1);
  else f.frown.scale.set(0.9 + 0.2 * -mood, Math.max(0.15, -mood), 1);
}
// ---------- Sombreros ----------
const hatGeo = new THREE.ConeGeometry(0.25, 0.5, 28);
const pomGeo = new THREE.SphereGeometry(0.07, 14, 10);
const pomMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
const crownGeo = new THREE.CylinderGeometry(0.21, 0.24, 0.2, 10, 1, true);
const gemGeo = new THREE.SphereGeometry(0.035, 10, 8);
const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c84b, emissive: 0x6b4a00, metalness: 0.25, roughness: 0.3, side: THREE.DoubleSide });
const gemMat = new THREE.MeshStandardMaterial({ color: 0xff4f7b, metalness: 0.3, roughness: 0.2 });
function makeHat(color) {
  const g = new THREE.Group();
  const party = new THREE.Group();
  const cone = new THREE.Mesh(hatGeo, new THREE.MeshStandardMaterial({ color, roughness: 0.5 }));
  cone.position.y = 0.25; cone.castShadow = true;
  const pom = new THREE.Mesh(pomGeo, pomMat); pom.position.y = 0.52;
  party.add(cone, pom);
  const crown = new THREE.Group();
  const band = new THREE.Mesh(crownGeo, goldMat); band.position.y = 0.1; band.castShadow = true;
  crown.add(band);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const spike = new THREE.Mesh(gemGeo, k % 2 ? gemMat : goldMat);
    spike.position.set(Math.cos(a) * 0.21, 0.23, Math.sin(a) * 0.21);
    crown.add(spike);
  }
  g.add(party, crown);
  g.userData = { party, crown };
  g.position.set(0.12, R - 0.06, 0); g.rotation.z = -0.28;
  setHatLook(g, false);
  return g;
}
function setHatLook(g, force, comp) {
  const crownOn = force || (settings.crown && isUnlocked('corona'));
  const hatOn = comp || (settings.hats && isUnlocked('sombreros'));
  g.visible = crownOn || hatOn;
  g.userData.crown.visible = crownOn;
  g.userData.party.visible = !crownOn;
}

// ---------- Navidad (del 1 de diciembre al 6 de enero; se puede activar desde el 20 de noviembre) ----------
let dateOverride = null; // solo para pruebas
function nowDate() { return dateOverride ? new Date(dateOverride) : new Date(); }
function seasonYear() { const d = nowDate(); return d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear(); }
function xmasSeason() { const d = nowDate(), m = d.getMonth(), day = d.getDate(); return (m === 10 && day >= 20) || m === 11 || (m === 0 && day <= 6); }
function xmasAuto() { const d = nowDate(), m = d.getMonth(), day = d.getDate(); return m === 11 || (m === 0 && day <= 6); }
function xmasOn() {
  if (!xmasSeason()) return false;
  const x = settings.xmas;
  return x && x.y === seasonYear() ? !!x.on : xmasAuto();
}
function adventAvail() { const d = nowDate(); return d.getMonth() === 11 ? Math.min(24, d.getDate()) : d.getMonth() === 0 && d.getDate() <= 6 ? 24 : 0; }
function starDay() { const d = nowDate(); return d.getMonth() === 11 && (d.getDate() === 24 || d.getDate() === 25); }
// Nieve
let snow = null, lights = null;
const snowLow = () => (vr.on ? -12 : 0), snowSpan = () => (vr.on ? 40 : 11);
let copoTex = null;
function copo() {
  if (copoTex) return copoTex;
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 14, 0, 7); g.fill();
  return copoTex = new THREE.CanvasTexture(c);
}
function makeSnow() {
  const N = vr.on ? 260 : 420, pos = new Float32Array(N * 3), spd = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const th = Math.random() * Math.PI * 2, r = vr.on ? 16 + Math.random() * 42 : Math.sqrt(Math.random()) * 13; // en VR nieva alrededor, nunca delante de la cara
    pos[i * 3] = Math.cos(th) * r; pos[i * 3 + 1] = snowLow() + Math.random() * snowSpan(); pos[i * 3 + 2] = Math.sin(th) * r;
    spd[i] = (0.45 + Math.random() * 0.7) * (vr.on ? 2.5 : 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: vr.on ? 0.022 : 0.13, transparent: true, opacity: 0.85, depthWrite: false, map: vr.on ? copo() : null }));
  pts.userData.spd = spd; pts.frustumCulled = false;
  return pts;
}
// Guirnalda de luces alrededor de la mesa
const lightTmp = new THREE.Color();
const LIGHT_COLS = [0xff4d4d, 0x4dd27a, 0xffc94d, 0x5aa9ff];
function makeLights() {
  const N = 40, g = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial(), N), m4 = new THREE.Matrix4();
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2, r = 5.7;
    g.setMatrixAt(k, m4.makeTranslation(Math.cos(a) * r, 0.09 + 0.05 * Math.sin(k * 1.7), Math.sin(a) * r));
    g.setColorAt(k, new THREE.Color(LIGHT_COLS[k % 4]));
  }
  g.frustumCulled = false;
  return g;
}
function refreshXmas() {
  const on = xmasOn();
  if (on && !snow) { snow = makeSnow(); scene.add(snow); lights = makeLights(); scene.add(lights); }
  if (!on && snow) { scene.remove(snow); snow.geometry.dispose(); snow.material.dispose(); snow = null; scene.remove(lights); lights = null; }
  refreshHats();
  $('#tabAdvent').hidden = !xmasSeason();
}
function updateXmas(dt, t) {
  if (!snow) return;
  const calmK = mode === 'respiro' ? 0.45 : reduceMotion ? 0.5 : 1;
  const p = snow.geometry.attributes.position, spd = snow.userData.spd;
  for (let i = 0; i < p.count; i++) {
    let y = p.getY(i) - dt * spd[i] * calmK;
    if (y < snowLow()) y = snowLow() + snowSpan();
    p.setY(i, y);
    if (!reduceMotion) p.setX(i, p.getX(i) + Math.sin(t * 0.8 + i) * dt * 0.12 * calmK);
  }
  p.needsUpdate = true;
  const dim = mode === 'respiro' ? 0.55 : 1;
  for (let i = 0; i < lights.count; i++) {
    const k = reduceMotion ? 0.85 : 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.6 + i * 0.9));
    lights.setColorAt(i, lightTmp.set(LIGHT_COLS[i % 4]).multiplyScalar(k * dim));
  }
  lights.instanceColor.needsUpdate = true;
}
// Gorro de Papá Noel: cono rojo, borde y pompón blancos
let santaGeo = null;
const brimGeo = new THREE.TorusGeometry(0.2, 0.065, 10, 28);
function makeSantaHat() {
  const g = new THREE.Group();
  santaGeo ||= fundir([[hatGeo, 0xd8312f, lugar(0, 0.25, 0, 1, 1, 1, 0, -0.12)], [brimGeo, 0xfaf7f2, lugar(0, 0.05, 0, 1, 1, 1, Math.PI / 2)], [pomGeo, 0xfaf7f2, lugar(-0.06, 0.53, 0, 1.25)]]);
  const gorro = new THREE.Mesh(santaGeo, vertexMat); gorro.castShadow = true;
  g.add(gorro);
  g.position.set(0.12, R - 0.06, 0); g.rotation.z = -0.28;
  g.visible = false;
  return g;
}
// Estrellita sobre Sombra en Nochebuena y Navidad
function makeStar() {
  const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ color: 0xffd34d, emissive: 0xffb300, emissiveIntensity: 0.6, roughness: 0.3 }));
  m.scale.set(1, 1.35, 0.45); m.position.set(0, R + 0.62, 0); m.visible = false;
  return m;
}

// ---------- Bola objetivo en el centro ----------
const CR = R * 1.2;
const centerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.05 });
const centerBall = new THREE.Mesh(new THREE.SphereGeometry(CR, 64, 40), centerMat);
centerBall.castShadow = true;
centerBall.position.set(0, CR, 0);
scene.add(centerBall);
const centerFace = makeFace({});
centerFace.scale.setScalar(1.2);
centerFace.userData.moodNow = 0.8; centerFace.userData.wowNow = 0;
centerBall.add(centerFace);
const centerHat = makeHat(0xffffff);
centerHat.scale.setScalar(1.2); centerHat.position.set(0.15, CR - 0.08, 0);
centerBall.add(centerHat);
const centerXhat = makeSantaHat(); centerXhat.scale.setScalar(1.2); centerXhat.position.set(0.15, CR - 0.08, 0); centerBall.add(centerXhat);
const centerGlow = new THREE.Mesh(new THREE.RingGeometry(0.8, 0.9, 96), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
centerGlow.rotation.x = -Math.PI / 2; centerGlow.position.y = 0.004;
scene.add(centerGlow);

// =====================================================================
// Estado del juego
// =====================================================================
const MODE_INFO = {
  respiro: 'Un rato tranquilo: sin reloj, sin puntos y sin perder. Las mezclas se encadenan solas.',
  aventura: '<b>Arrastra una bola</b> y suéltala sobre otra para mezclar sus colores secretos. Encuentra la pareja que da el color del centro. Cada nivel tiene un <b>par</b>: las mezclas que necesita un buen jugador. Cuantas menos uses, más estrellas; el reloj solo marca cuándo se acaba el nivel. Son <b>20 niveles</b> en dos capítulos, con sorpresas.',
  deduccion: '<b>Lógica pura:</b> bolas quietas, sin reloj y sin caras. Cada bola esconde un color distinto de la paleta. Al mezclar dos solo ves su <b>parecido</b> con el objetivo. Apunta tus hipótesis en el <b>cuaderno</b> y pulsa «Resolver» cuando sepas el color de todas. Si fallas, te dice cuántas has acertado. Cada mezcla y cada intento de resolver cuentan para el par.',
  diario: '<b>El mismo color para todos hoy.</b> Tienes <b>6 mezclas</b> para encontrarlo, sin reloj. Se juega una vez al día y luego puedes copiar tu resultado para compartirlo.',
  duo: '<b>Jugad por turnos:</b> cada jugador hace una mezcla y pasa el turno. Las caras dan pistas a los dos. Gana la ronda quien encuentre la pareja que da el color del centro.',
  pintor: '<b>Sin pistas:</b> las caras no reaccionan. La bola que arrastras <b>se queda con la mezcla</b> y puedes seguir mezclándola con otras. Llega al color del centro. «Blanquear» devuelve las bolas a su color original.'
};

let mode = 'aventura';
let balls = [], hidden = [], current = [], targetPair = [0, 1], targetColor = new THREE.Color(1, 1, 1), rare = false;
let level = 1, count = 4, attempts = 0, state = 'intro', winTime = 0, sessionStars = 0;
let spin = 0, spinSpeed = 0.15, levelCfg = LEVELS[1], spinDir = 1, spinDirGoal = 1, flipAt = 0;
let timeLimit = 0, timeLeft = 0, lastSecShown = -1;
let scores = [0, 0], turn = 0, round = 1;
let streak = 0, fails = 0, lastFailLevel = 0;
let dailyMarks = [];
let confetti = [];
const DAILY_TRIES = 6;

// Kiko el bromista da pistas (a veces falsas) y el viento borra los colores
function kikoOn() { return mode === 'aventura' && level >= 2; }
function windOn() { return mode === 'aventura' && !!levelCfg.wind; }
let kiko = { left: 2, said: [] };
let wind = { phase: 'idle' }, tried = new Set();
const KIKO_YES = ['¡{X} está en la pareja buena! Palabrita.', 'Yo que tú usaría a {X}. Es de la pareja.', 'Psst… {X} es uno de los dos.'];
const KIKO_NO = ['{X} no es. Hazme caso.', 'Olvídate de {X}, no está en la pareja.', '¿{X}? Qué va, ese no es.'];
function calm() { return settings.calm && (mode === 'aventura' || mode === 'pintor'); }
let par = 2, mixRule = 'pintura', chain3 = false, dpal = [], nb = { marks: [], log: [] }, nbOpen = true;
function hint() {
  if (mode === 'duo' || mode === 'diario' || mode === 'respiro') return 'caras';
  if (mode === 'deduccion') return 'porcentaje';
  if (mode === 'pintor' && settings.hint === 'caras') return 'porcentaje';
  return HINTS[settings.hint] ? settings.hint : 'caras';
}
function facesOn() { return hint() === 'caras' && mode !== 'pintor' && mode !== 'deduccion'; }
function scored() { return mode === 'aventura' || mode === 'pintor' || mode === 'deduccion'; }
function maxLevel() { return capOf(mode); }
function noveltyFor(l) {
  if (l === 4 && flags.sombraJoined && (mode === 'aventura' || mode === 'pintor')) return 'Sombra ya es uno más del grupo: ahora su color también cuenta.' + (mode === 'pintor' ? ' Y el color necesita tres bolas.' : '');
  if (mode === 'aventura') return NOVELTY[l] || null;
  if (mode === 'pintor') return NOVELTY_PINTOR[l] || (l !== 9 && l < 10 ? NOVELTY[l] : null) || null;
  return null;
}
function computePar() {
  if (mode === 'deduccion') return levelCfg.par;
  const n = levelCfg.n;
  if (mode === 'pintor') return 2 + Math.ceil(n / 3) + (chain3 ? 1 : 0);
  const h = hint();
  if (h !== 'caras' && levelCfg.close && mode === 'aventura') return computeBase(n, h) + 1; // los gemelos confunden: una mezcla más
  return computeBase(n, h);
}
function computeBase(n, h) {
  if (h === 'caras') return n <= 6 ? 1 : 2;
  if (h === 'porcentaje') return Math.ceil(n * 0.5) + 1;
  if (h === 'termometro') return Math.ceil(n * 0.6) + 1;
  return Math.ceil(n * 0.7) + 1;
}
function thermo(sim) { return sim >= 80 ? '⭐' : sim >= 62 ? '🔥' : sim >= 40 ? '🌤️' : '❄️'; }

// ---------- Colores ----------
function mix(a, b) {
  // Mezcla de luz (aditiva): los colores se suman como focos y todo se aclara
  if (mixRule === 'luz') return new THREE.Color(1 - (1 - a.r) * (1 - b.r), 1 - (1 - a.g) * (1 - b.g), 1 - (1 - a.b) * (1 - b.b));
  const c = new THREE.Color((a.r + b.r) / 2, (a.g + b.g) / 2, (a.b + b.b) / 2);
  const hsl = {}; c.getHSL(hsl);
  c.setHSL(hsl.h, Math.min(1, hsl.s * 1.3), hsl.l);
  return c;
}
function dist(a, b) { return Math.hypot((a.r - b.r) * 255, (a.g - b.g) * 255, (a.b - b.b) * 255); }
function similarity(c) { return Math.max(0, Math.round(100 - dist(c, targetColor) / 2.2)); }
function hexOf(c) { return '#' + c.getHexString().toUpperCase(); }
function inkFor(c) {
  const lin = (v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  const L = 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  return L > 0.2 ? '#111418' : '#f6f8fa';
}
// close: «colores gemelos», alguna mezcla falsa se parece mucho a la buena (pero se distingue)
function generate(n, close) {
  for (let attempt = 0; attempt < 800; attempt++) {
    const hues = [];
    let guard = 0;
    while (hues.length < n && guard++ < 3000) {
      const h = rand() * 360;
      if (hues.every((x) => Math.min(Math.abs(x - h), 360 - Math.abs(x - h)) > (300 / n) * 0.5)) hues.push(h);
    }
    if (hues.length < n) continue;
    const cols = hues.map((h) => new THREE.Color().setHSL(h / 360, 0.72 + rand() * 0.22, (mixRule === 'luz' ? 0.22 : 0.44) + rand() * 0.14));
    const i = Math.floor(rand() * n);
    let j = Math.floor(rand() * (n - 1)); if (j >= i) j++;
    const t = mix(cols[i], cols[j]);
    let minD = Infinity;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      if ((a === i && b === j) || (a === j && b === i)) continue;
      minD = Math.min(minD, dist(mix(cols[a], cols[b]), t));
    }
    const need = attempt < 600 ? 44 : 28;
    if (close ? (minD > 26 && minD < 50) || (attempt >= 700 && minD > 26) : minD > need) return { cols, pair: [i, j], target: t };
  }
  const cols = Array.from({ length: n }, (_, k) => new THREE.Color().setHSL(k / n, 0.85, 0.5));
  return { cols, pair: [0, 1], target: mix(cols[0], cols[1]) };
}

// Pintor: el objetivo exige una cadena de tres bolas (A + B, y luego + C)
function generateChain(n) {
  for (let attempt = 0; attempt < 400; attempt++) {
    const g = generate(n);
    const ids = Array.from({ length: n }, (_, k) => k).sort(() => rand() - 0.5).slice(0, 3);
    const t = mix(mix(g.cols[ids[0]], g.cols[ids[1]]), g.cols[ids[2]]);
    let minD = Infinity;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) minD = Math.min(minD, dist(mix(g.cols[a], g.cols[b]), t));
    if (minD > 40) return { cols: g.cols, pair: [ids[0], ids[1]], target: t, chain: ids };
  }
  return generate(n);
}
// Deducción: cada bola un color distinto de la paleta
function generateDed(n) {
  for (let attempt = 0; attempt < 300; attempt++) {
    const pal = Array.from({ length: DPAL.length }, (_, k) => k).sort(() => rand() - 0.5).slice(0, n);
    const cols = pal.map((k) => new THREE.Color(DPAL[k][1]));
    const i = Math.floor(rand() * n); let j = Math.floor(rand() * (n - 1)); if (j >= i) j++;
    const t = mix(cols[i], cols[j]);
    let minD = Infinity;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { if ((a === i && b === j) || (a === j && b === i)) continue; minD = Math.min(minD, dist(mix(cols[a], cols[b]), t)); }
    if (minD > 30) return { cols, pair: [i, j], target: t, pal };
  }
  return null;
}

// ---------- Bolas ----------
function clearBalls() {
  enMano.clear(); drag = null; over = null;
  balls.forEach((b) => { scene.remove(b); b.material.dispose(); if (b.userData.label) b.userData.label.remove(); });
  balls = [];
}
function build(n, cfg) {
  clearBalls();
  const total = n + (cfg.sombra ? 1 : 0);
  // Personajes: un grupo al azar, siempre con su misma personalidad
  let chars = ROSTER.slice();
  for (let k = chars.length - 1; k > 0; k--) { const j = Math.floor(rand() * (k + 1)); [chars[k], chars[j]] = [chars[j], chars[k]]; }
  chars = chars.slice(0, n);
  if (cfg.shy && !chars.some((c) => c.name === 'Rufo')) chars[n - 1] = ROSTER[6];
  if (cfg.sombraFriend && !chars.includes(SOMBRA_FRIEND)) chars[n - 1 - (chars[n - 1] === ROSTER[6] ? 1 : 0)] = SOMBRA_FRIEND;
  // Tu compañero siempre juega contigo
  const compChar = allChars().find((c) => c.name === settings.comp);
  if (compChar && n >= 2 && !chars.includes(compChar) && (compChar !== SOMBRA_FRIEND || flags.sombraJoined)) {
    const slot = chars.findIndex((c) => c !== ROSTER[6] && c !== SOMBRA_FRIEND);
    if (slot >= 0) chars[slot] = compChar;
  }
  if (kikoOn() && !chars.includes(ROSTER[10]) && n >= 3) {
    const slot = chars.findIndex((c) => c !== ROSTER[6] && c !== SOMBRA_FRIEND && c.name !== settings.comp);
    if (slot >= 0) chars[slot] = ROSTER[10];
  }
  if (cfg.sombra) chars.push(SOMBRA);
  const rings = cfg.rings === 2;
  const outerR = Math.max(2.7, ((rings ? Math.ceil(total / 2) * 2.4 : total * 1.95)) / (2 * Math.PI));
  // Orden de colocación al azar para que la pareja correcta no esté siempre junta
  const slots = Array.from({ length: total }, (_, k) => k);
  for (let k = slots.length - 1; k > 0; k--) { const j = Math.floor(rand() * (k + 1)); [slots[k], slots[j]] = [slots[j], slots[k]]; }
  const outerN = rings ? Math.ceil(total / 2) : total, innerN = total - outerN;
  for (let k = 0; k < total; k++) {
    const s = slots[k];
    const inInner = rings && s >= outerN;
    const idx = inInner ? s - outerN : s;
    const ringN = inInner ? innerN : outerN;
    const a = (idx / ringN) * Math.PI * 2 + (inInner ? Math.PI / ringN : 0);
    const rad = inInner ? Math.max(1.9, outerR * 0.58) : (rings ? Math.max(outerR, 3.4) : outerR);
    const ch = chars[k];
    const isSombra = ch === SOMBRA;
    const mat = new THREE.MeshStandardMaterial({ color: isSombra ? SOMBRA_COLOR.clone() : WHITE.clone(), roughness: isSombra ? 0.4 : 0.26, metalness: 0.04 });
    if (vr.on) vr.cristal?.(mat); // con las gafas, bolas de cristal con líquido
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    const dir = inInner ? -1 : 1;
    const home = new THREE.Vector3(Math.cos(a + dir * spin) * rad, R, Math.sin(a + dir * spin) * rad);
    m.position.copy(home).setY(R + 3 + rand() * 2);
    const basePos = m.position.clone();
    m.userData = {
      i: k, char: ch, sombra: isSombra, shy: !!(cfg.shy && ch.name === 'Rufo'), home, ang: a, rad, dir, push: new THREE.Vector3(),
      col: (isSombra ? SOMBRA_COLOR : WHITE).clone(), goal: (isSombra ? SOMBRA_COLOR : WHITE).clone(), dragPos: null, phase: rand() * 6.28, bump: 0,
      moodNow: 0.6, moodHeld: 0.6, moodHold: 0, wowNow: 0, wowHeld: 0, basePos, sBase: 1, react: null
    };
    m.userData.face = makeFace(ch.t);
    m.add(m.userData.face);
    m.userData.companion = ch.name === settings.comp && !isSombra;
    m.userData.hat = makeHat(m.userData.companion && settings.compHat != null ? settings.compHat : ch.hat);
    m.add(m.userData.hat);
    if (m.userData.companion) setHatLook(m.userData.hat, false, true);
    m.userData.xhat = makeSantaHat(); m.add(m.userData.xhat);
    if (isSombra || ch === SOMBRA_FRIEND) { m.userData.star = makeStar(); m.add(m.userData.star); }
    if (ch.name === 'Lolo') m.userData.face.userData.anger = [1, 0.55, 0.12][loloStage()];
    m.userData.base = ch.name === 'Lolo' ? [0.2, 0.4, 0.6][loloStage()] : 0.6;
    if (mode === 'deduccion') { const l = document.createElement('div'); l.className = 'blabel'; l.textContent = ch.name; $('#labels').appendChild(l); m.userData.label = l; }
    scene.add(m);
    balls.push(m);
  }
}
function allChars() { return flags.sombraJoined ? ROSTER.concat([SOMBRA_FRIEND]) : ROSTER; }
function white(b) { return b.userData.sombra ? SOMBRA_COLOR : WHITE; }

// =====================================================================
// Interfaz
// =====================================================================
function paintTarget() {
  const hex = hexOf(targetColor);
  document.documentElement.style.setProperty('--target', hex);
  document.documentElement.style.setProperty('--target-ink', inkFor(targetColor));
  $('#hudHex').textContent = hex;
  $('#hudName').textContent = mode === 'deduccion' ? 'Mezcla de dos' : COLORS[colorBin(targetColor)][0] + (rare ? ' brillante' : '');
  $('#hudOrb').classList.toggle('rare', rare);
  const rt = $('#ruleTag');
  rt.hidden = !(mixRule === 'luz' || chain3);
  rt.textContent = mixRule === 'luz' ? 'Luz' : 'Cadena de 3';
  centerMat.color.copy(targetColor);
  centerMat.emissive.copy(targetColor).multiplyScalar(0.18);
  centerMat.metalness = rare ? 0.75 : 0.05; centerMat.roughness = rare ? 0.12 : 0.2;
  centerGlow.material.color.copy(targetColor);
}
function updateStats() {
  const duo = mode === 'duo', dly = mode === 'diario', rsp = mode === 'respiro';
  $('#statLevel').hidden = duo || dly || rsp; $('#statStars').hidden = duo || dly || rsp; $('#statTries').hidden = rsp;
  $('#breathBtn').hidden = !rsp || state !== 'playing' || breath.on; $('#helpBtn').hidden = !rsp;
  $('#statPar').hidden = !scored(); $('#par').textContent = par;
  $('#triesLabel').textContent = mode === 'deduccion' ? 'Movim.' : 'Mezclas';
  $('#nbBtn').hidden = mode !== 'deduccion' || state !== 'playing';
  $('#statP1').hidden = !duo; $('#statP2').hidden = !duo;
  $('#resetBtn').hidden = mode !== 'pintor';
  $('#kikoBtn').hidden = !(kikoOn() && state === 'playing' && balls.some((b) => b.userData.char === ROSTER[10]));
  $('#kikoLeft').textContent = kiko.left; $('#kikoBtn').disabled = kiko.left <= 0;
  $('#timerBox').hidden = !timeLimit;
  $('#statStreak').hidden = !(streak >= 2) || duo || dly || rsp;
  $('#streak').textContent = '×' + streak;
  $('#level').textContent = level;
  $('#tries').textContent = dly ? attempts + '/' + DAILY_TRIES : attempts;
  $('#stars').textContent = sessionStars;
  $('#score1').textContent = scores[0];
  $('#score2').textContent = scores[1];
  $('#statP1').classList.toggle('turn', duo && turn === 0 && state === 'playing');
  $('#statP2').classList.toggle('turn', duo && turn === 1 && state === 'playing');
}
function paintTimer() {
  if (!timeLimit) return;
  const r = Math.max(0, timeLeft / timeLimit);
  $('#barFill').style.transform = 'scaleX(' + r.toFixed(4) + ')';
  $('#bar').classList.toggle('low', timeLeft <= 6);
  $('#secs').textContent = Math.ceil(Math.max(0, timeLeft));
}
function paintToggles() {
  $('#soundBtn').setAttribute('aria-pressed', String(soundOn));
  $('#musicBtn').setAttribute('aria-pressed', String(musicOn));
}
function dailyDone() { return daily && daily.date === todayKey() && daily.done; }
function paintIntro() {
  paintComp();
  $('#respiroBtn').hidden = false;
  const ht = $('#howto'); if (ht && !ht.dataset.init) { ht.open = lifetime === 0 && !Object.keys(resume || {}).length && innerHeight >= 860; ht.dataset.init = '1'; }
  document.querySelectorAll('.modes button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.mode === mode)));
  const pintorOk = isUnlocked('pintor');
  const pb = document.querySelector('[data-mode=pintor]');
  pb.classList.toggle('locked', !pintorOk);
  $('#pintorSub').textContent = pintorOk ? 'Sin pistas' : 'Se desbloquea con 8 ★';
  $('#dailySub').textContent = dailyDone() ? (daily.won ? 'Hecho hoy ✓' : 'Jugado hoy') : 'El color de hoy';
  $('#rules').innerHTML = mode === 'pintor' && !pintorOk ? 'Consigue <b>8 estrellas</b> en la Aventura para desbloquear el modo Pintor.' : MODE_INFO[mode];
  $('#introOrb').style.setProperty('--c', hexOf(targetColor));
  $('#introOrb').classList.toggle('rare', rare);
  $('#calmBox').hidden = !(mode === 'aventura' || mode === 'pintor');
  $('#xmasBox').hidden = !xmasSeason(); $('#xmasChk').checked = xmasOn();
  $('#collBtn').textContent = adventPending() ? 'Colección 🎁' : 'Colección';
  $('#calmChk').checked = settings.calm;
  $('#hintBox').hidden = !(mode === 'aventura' || mode === 'pintor');
  document.querySelectorAll('[data-hint]').forEach((b) => {
    b.setAttribute('aria-pressed', String(hint() === b.dataset.hint || (mode === 'pintor' && b.dataset.hint === 'porcentaje' && settings.hint === 'caras')));
    b.disabled = mode === 'pintor' && b.dataset.hint === 'caras';
  });
  const sb = $('#startBtn');
  sb.disabled = mode === 'pintor' && !pintorOk;
  const saved = scored() ? savedGame(mode) : null;
  sb.textContent = mode === 'diario' && dailyDone() ? 'Ver resultado de hoy' : saved && !sb.disabled ? 'Continuar en el nivel ' + saved.level : 'Empezar';
  $('#restartBtn').hidden = !(saved && !sb.disabled);
  $('#resumeBox').hidden = true;
  if (saved) $('#resumeText').textContent = ({ aventura: 'Aventura', pintor: 'Pintor', deduccion: 'Deducción' })[mode] + ' · nivel ' + saved.level + ' de ' + maxLevel() + (saved.stars ? ' · ' + saved.stars + ' ★' : '');
  // Progreso hacia el siguiente premio
  const np = nextPrize(), prev = STAR_PRIZES.filter((p) => p.stars <= lifetime).pop();
  const found = Object.keys(album).filter((k) => k[0] !== 'r').length;
  const rec0 = records[mode];
  let html = '<div><b>' + lifetime + ' ★</b> · Álbum ' + found + '/36' + (scored() && rec0 ? ' · Récord: nivel ' + rec0.level + (rec0.done ? ' ✓' : '') : '') + '</div>';
  if (np) {
    const span = np.stars - (prev ? prev.stars : 0), got = lifetime - (prev ? prev.stars : 0);
    html += '<div class="bar"><i style="transform:scaleX(' + (got / span).toFixed(3) + ')"></i></div>';
    html += '<div>' + (np.stars - lifetime === 1 ? 'Te falta' : 'Te faltan') + ' <b>' + (np.stars - lifetime) + ' ★</b> para: ' + np.name + '</div>';
  } else html += '<div>¡Has desbloqueado todos los premios con estrellas!</div>';
  const sv = scored() ? savedGame(mode) : null;
  if (sv && sv.stars) html += '<div>En esta partida llevas ' + sv.stars + ' ★</div>';
  if (mode === 'diario' && dstats.played) html += '<div>Retos jugados: ' + dstats.played + ' · ganados: ' + Math.round(100 * dstats.won / dstats.played) + '%' + (dstats.best ? ' · mejor: ' + dstats.best + ' mezclas' : '') + '</div>';
  $('#progress').innerHTML = html;
}

function newRound() {
  const dly = mode === 'diario';
  rand = dly ? seeded('mezcla-' + todayKey()) : Math.random;
  if (mode === 'duo') { levelCfg = { n: 8 }; spinSpeed = 0.16; }
  else if (mode === 'respiro') { levelCfg = { n: resp.n }; spinSpeed = 0.1; }
  else if (dly) { levelCfg = { n: 8 }; spinSpeed = 0.15; }
  else if (mode === 'deduccion') { levelCfg = DED_LEVELS[Math.min(level, DED_MAX)]; spinSpeed = 0; }
  else {
    if (mode === 'pintor') { levelCfg = PINTOR_LEVELS[Math.min(level, PINTOR_MAX)]; spinSpeed = Math.min(0.12 + 0.03 * (level - 1), 0.42); }
    else { levelCfg = LEVELS[Math.min(level, MAX_LEVEL)]; spinSpeed = 0.12 + 0.0158 * (Math.min(level, MAX_LEVEL) - 1); } // de 0,12 a 0,42 en 20 niveles
  }
  // Si Sombra ya es del grupo, juega como uno más (con un color de verdad)
  if (levelCfg.sombra && flags.sombraJoined) levelCfg = Object.assign({}, levelCfg, { n: levelCfg.n + 1, sombra: false, sombraFriend: true });
  pendingNotes = [];
  count = levelCfg.n + (levelCfg.sombra ? 1 : 0);
  timeLimit = (mode === 'duo' || dly || mode === 'deduccion' || mode === 'respiro' || calm()) ? 0 : mode === 'aventura' && levelCfg.t ? levelCfg.t : Math.round(20 + count * 5 + (mode === 'pintor' ? 15 : 0));
  mixRule = mode === 'aventura' && levelCfg.luz ? 'luz' : 'pintura';
  chain3 = mode === 'pintor' && level >= 4;
  // Dificultad adaptativa: tras dos fallos seguidos en el mismo nivel, más despacio y más tiempo
  if (fails >= 2 && lastFailLevel === level && (mode === 'aventura' || mode === 'pintor')) { spinSpeed *= 0.65; if (timeLimit) timeLimit += 15; }
  timeLeft = timeLimit; lastSecShown = -1;
  let g = null;
  if (mode === 'deduccion') g = generateDed(levelCfg.n);
  else if (chain3) g = generateChain(levelCfg.n);
  if (!g) g = generate(levelCfg.n, mode === 'aventura' && levelCfg.close);
  hidden = g.cols; targetPair = g.pair; targetColor = g.target;
  dpal = g.pal ? g.pal.slice().sort((a, b) => a - b) : [];
  if (levelCfg.sombra) hidden.push(SOMBRA_COLOR.clone());
  rare = mode !== 'duo' && mode !== 'deduccion' && mode !== 'respiro' && rand() < 0.08;
  par = computePar();
  nb = { marks: Array.from({ length: levelCfg.n }, () => ({})), log: [] };
  current = hidden.map((c) => c.clone());
  attempts = 0; dailyMarks = [];
  idleNext = performance.now() / 1000 + 4 + Math.random() * 3;
  flipAt = performance.now() / 1000 + 6; spinDirGoal = 1;
  kiko = { left: 2, said: [] }; wind = { phase: 'idle', gusts: 0 }; tried = new Set(); $('#wind').innerHTML = '';
  $('#chips').innerHTML = '';
  confetti = [];
  build(levelCfg.n, levelCfg);
  refreshHats();
  rand = Math.random;
  paintTarget(); updateStats(); paintTimer(); resize();
  paintNotebook();
  hideToast();
}
function startMode(m) {
  mode = m; level = 1; sessionStars = 0; scores = [0, 0]; turn = 0; round = 1; streak = 0; fails = 0; musicPitch = 1;
  newRound();
}
// ---------- Partida guardada: seguir en el nivel donde lo dejaste ----------
let resume = store.get('resume', {}); // { aventura: { level, stars, streak, at }, pintor: …, deduccion: … }
function savedGame(m) { const r = resume[m]; return r && r.level > 1 && r.level <= capOf(m) ? r : null; }
function saveGame(nextLevel) {
  if (!scored()) return;
  resume[mode] = { level: nextLevel, stars: sessionStars, streak, at: todayKey() };
  store.set('resume', resume);
}
function clearGame(m) { delete resume[m]; store.set('resume', resume); }
// Prepara el modo en el menú: si hay partida guardada, en su nivel
function prepareMode(m) {
  startMode(m);
  const r = savedGame(m);
  if (r) { level = r.level; sessionStars = r.stars || 0; streak = r.streak || 0; musicPitch = streak >= 2 ? STREAK_PITCH : 1; newRound(); }
}
function openMenu() {
  if (mode === 'respiro') { mode = 'aventura'; endBreath(true); $('#checkin').classList.add('off'); }
  state = 'intro';
  $('#endBox').hidden = true; $('#collBox').hidden = true; $('#partyBar').hidden = true; $('#notebook').hidden = true;
  $('#intro').hidden = false;
  $('#nametag').hidden = true;
  prepareMode(mode);
  refreshHats();
  paintIntro();
  setTimeout(() => $('#startBtn').focus(), 50);
}
function play() {
  $('#intro').hidden = true; $('#endBox').hidden = true;
  state = 'playing';
  if (vr.on && timeLimit) { timeLimit += count * 2; timeLeft = timeLimit; } // en VR hay que perseguirlas: un poco más de tiempo
  saveGame(level);
  updateStats();
  $('#notebook').hidden = !(mode === 'deduccion' && nbOpen);
  paintNotebook();
  if (mode === 'duo') showToast(null, 'Ronda ' + round, 'Empieza el Jugador ' + (turn + 1));
  else if (mode === 'diario') showToast(null, 'Reto del ' + todayLabel(), 'Tienes ' + DAILY_TRIES + ' mezclas');
  else if (mode === 'deduccion') showToast(null, 'Deducción · nivel ' + level, levelCfg.n + ' bolas · par ' + par + ' movimientos', 2600);
  else if (fails >= 2 && lastFailLevel === level) showToast(null, 'Nivel ' + level, 'Vamos un poco más despacio');
  else if (noveltyFor(level)) showToast(null, 'Nivel ' + level, noveltyFor(level), 3400);
  else showToast(null, 'Nivel ' + level, count + ' bolas · par ' + par + (timeLimit ? ' · ' + timeLimit + ' s' : ' · sin reloj'));
  if (kikoOn() && !flags.kikoMet) {
    flags.kikoMet = true; saveCharData();
    setTimeout(() => showRel('<b>¡Novedad!</b> Toca a Kiko y te dará una pista… aunque a veces miente.'), level === 2 ? 3500 : 600);
  }
  updateStats();
}

document.querySelectorAll('.modes button').forEach((b) => b.addEventListener('click', () => {
  prepareMode(b.dataset.mode); paintIntro();
}));
$('#xmasChk').addEventListener('change', (e) => { settings.xmas = { on: e.target.checked, y: seasonYear() }; saveSettings(); refreshXmas(); paintIntro(); });
$('#calmChk').addEventListener('change', (e) => { settings.calm = e.target.checked; saveSettings(); newRound(); paintIntro(); });
document.querySelectorAll('[data-hint]').forEach((b) => b.addEventListener('click', () => { settings.hint = b.dataset.hint; saveSettings(); newRound(); paintIntro(); }));
$('#nbBtn').addEventListener('click', () => { nbOpen = $('#notebook').hidden; $('#notebook').hidden = !nbOpen; });
$('#nbHide').addEventListener('click', () => { nbOpen = false; $('#notebook').hidden = true; });
$('#startBtn').addEventListener('click', () => {
  audio(); updateMusic();
  if (mode === 'diario' && dailyDone()) { showDailyResult(); return; }
  motif('start'); play();
});
$('#resumeBtn').addEventListener('click', () => $('#startBtn').click());
$('#restartBtn').addEventListener('click', () => {
  audio(); updateMusic();
  clearGame(mode); startMode(mode);
  motif('start'); play();
});
$('#menuBtn').addEventListener('click', openMenu);
$('#endMenuBtn').addEventListener('click', openMenu);
$('#nextBtn').addEventListener('click', () => {
  const action = $('#nextBtn').dataset.action;
  if (action === 'menu') { openMenu(); return; }
  if (action === 'party') { startParty(); return; }
  if (action === 'finale') { startParty(true); return; }
  if (action === 'sombra') { showSombraStory(); return; }
  if (action === 'welcome') { welcomeSombra(); return; }
  if (action === 'restart') { clearGame(mode); startMode(mode); play(); return; }
  if (action === 'next') level++;
  if (action === 'round') round++;
  newRound(); play();
});
$('#kikoBtn').addEventListener('click', () => { audio(); kikoAsk(); });
$('#resetBtn').addEventListener('click', () => {
  if (state !== 'playing') return;
  current = hidden.map((c) => c.clone());
  balls.forEach((b) => { b.userData.goal.copy(white(b)); b.userData.bump = 0.6; });
});
$('#soundBtn').addEventListener('click', () => { soundOn = !soundOn; store.set('sound', soundOn); paintToggles(); audio(); if (soundOn) sfx.happy(); });
$('#musicBtn').addEventListener('click', () => { musicOn = !musicOn; store.set('music', musicOn); paintToggles(); audio(); updateMusic(); });

let toastTimer = 0;
function hideToast() { $('#toast').classList.add('off'); }
function showToast(c, title, sub, ms) {
  const orb = $('#toastOrb');
  orb.classList.toggle('none', !c);
  if (c) orb.style.setProperty('--c', hexOf(c));
  $('#toastTitle').textContent = title;
  $('#toastSub').textContent = sub;
  $('#toast').classList.remove('off');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, ms || 1700);
}
function addChip(c, sim, win, who, label) {
  const el = document.createElement('div');
  el.className = 'chip' + (win ? ' win' : '');
  const h = hint();
  const txt = label != null ? label : win ? '✓' : h === 'termometro' ? thermo(sim) : h === 'nada' ? '' : sim + '%';
  if (c) el.title = hexOf(c);
  el.innerHTML = (c ? '<div class="orb" style="--c:' + hexOf(c) + '"></div>' : '') +
    (who != null ? '<span class="who p' + (who + 1) + '">J' + (who + 1) + '</span>' : '') + txt;
  const chips = $('#chips');
  chips.prepend(el);
  while (chips.children.length > 30) chips.lastChild.remove();
  chips.scrollLeft = 0;
}

// ---------- Colección ----------
let collTab = 'album', albumSel = null;
function openColl() { $('#intro').hidden = true; $('#collBox').hidden = false; paintColl(); }
const ADVENT = [null,
  ['🎄', 'Pepa', 'Ya he elegido sitio para el árbol. El mejor, claro.'],
  ['❄️', 'Nina', '¿Sabías que no hay dos copos iguales? Como nosotros.'],
  ['🧣', 'Lolo', 'Hace frío. No me quejo. Bueno, un poco.'],
  ['🍪', 'Coco', 'He hecho galletas. Algunas tienen forma de algo.'],
  ['🔔', 'Lula', 'Este año el villancico lo canto yo. Pepa, no insistas.'],
  ['🕯️', 'Tina', 'Me gusta la luz de las velas. Da sueño del bueno.'],
  ['⭐', 'Greta', 'He contado las estrellas del cielo. Me he perdido en la 300.'],
  ['🎁', 'Mimi', 'Ya tengo un regalo para cada uno. Hasta para Lolo.'],
  ['🧦', 'Tito', 'He colgado el calcetín. Creo que era de Bruno.'],
  ['🦌', 'Kiko', 'He visto un reno en la mesa. Vale, era Bruno con cuernos.'],
  ['☕', 'Bruno', 'Chocolate caliente para todos. Rufo, el tuyo sin nata.'],
  ['🌟', 'Rufo', '…Me gusta la Navidad. Hay mucha luz y nadie me mira.'],
  ['🍊', 'Pepa', 'Una mandarina al día. Por el color, sobre todo.'],
  ['🎶', 'Lula', 'He ensayado tres villancicos. Kiko dice que son el mismo.'],
  ['⛄', 'Coco', 'Hemos hecho un muñeco de nieve. Se parece a Tina dormida.'],
  ['🎀', 'Mimi', 'Lazos para todos. Lolo ha dejado que le ponga uno.'],
  ['🌰', 'Greta', 'Castañas: 12. Somos 13. Estoy en ello.'],
  ['🛷', 'Tito', 'Me he subido al trineo al revés. Ha sido divertido igual.'],
  ['📮', 'Nina', '¿A quién le escribirías una carta este año?'],
  ['🫖', 'Tina', 'Una manta, una infusión… y despertadme en enero.'],
  ['🎄', 'Lolo', 'El árbol ha quedado… bien. Muy bien. No lo repitáis.'],
  ['🍬', 'Kiko', 'Esta vez no miento: hay turrón en la cocina.'],
  ['🕊️', 'Bruno', 'Lo mejor de estas fechas es estar juntos, aunque sea un rato.'],
  ['✨', 'Sombra', 'Gracias por dejarme estar aquí este año.']
];
let advent = store.get('advent', { y: 0, open: {} });
function adventState() { if (advent.y !== seasonYear()) advent = { y: seasonYear(), open: {} }; return advent; }
function adventPending() { if (!xmasSeason()) return false; const a = adventState(), n = adventAvail(); for (let d = 1; d <= n; d++) if (!a.open[d]) return true; return false; }
function paintAdvent(body, show) {
  const a = adventState(), n = adventAvail();
  let html = '<p>' + (n ? 'Una casilla por día hasta Nochebuena. Si un día no puedes abrirla, <b style="color:var(--ink)">te espera</b>: no se pierde nada.' : 'El calendario empieza el <b style="color:var(--ink)">1 de diciembre</b>. ¡Ya queda poco!') + '</p><div class="advent">';
  for (let d = 1; d <= 24; d++) {
    const open = a.open[d], ready = d <= n && !open;
    html += '<button type="button" data-day="' + d + '" class="' + (open ? 'open' : ready ? 'ready' : '') + '"' + (d > n ? ' disabled' : '') + ' aria-label="Día ' + d + (open ? ', abierta' : ready ? ', lista para abrir' : ', cerrada') + '">' + (open ? ADVENT[d][0] : d) + '</button>';
  }
  html += '</div><div class="advent-msg" id="adventMsg">' + (show ? adventLine(show) : n ? 'Toca una casilla brillante para abrirla.' : '') + '</div>';
  body.innerHTML = html;
  body.querySelectorAll('[data-day]').forEach((b) => b.addEventListener('click', () => {
    const d = Number(b.dataset.day);
    if (d > adventAvail()) return;
    if (!a.open[d]) { a.open[d] = true; store.set('advent', a); sfx.unlock(); }
    paintAdvent(body, d);
  }));
}
function adventLine(d) { const [e, who, txt] = ADVENT[d]; return '<b>' + d + ' de diciembre ' + e + '</b><br>' + who + ': «' + txt + '»'; }
function paintColl() {
  $('#tabAdvent').setAttribute('aria-selected', String(collTab === 'advent'));
  $('#tabAdvent').hidden = !xmasSeason();
  if (collTab === 'advent') { ['#tabAlbum', '#tabChars', '#tabPrizes', '#tabSave'].forEach((id) => $(id).setAttribute('aria-selected', 'false')); paintAdvent($('#collBody')); return; }
  $('#tabAlbum').setAttribute('aria-selected', String(collTab === 'album'));
  $('#tabChars').setAttribute('aria-selected', String(collTab === 'chars'));
  $('#tabPrizes').setAttribute('aria-selected', String(collTab === 'prizes'));
  $('#tabSave').setAttribute('aria-selected', String(collTab === 'save'));
  const body = $('#collBody');
  if (collTab === 'album') {
    const found = COLORS.filter((_, k) => album[k]).length;
    const rares = COLORS.filter((_, k) => album['r' + k]).length;
    let html = '<p>Has descubierto <b style="color:var(--ink)">' + found + ' de 36</b> colores' + (rares ? ' y ' + rares + (rares === 1 ? ' brillante' : ' brillantes') : '') + '. Cada color que consigues en cualquier modo se guarda aquí.</p>';
    if (albumComplete()) html += '<button class="btn" type="button" id="partyAgain">Ver la fiesta del álbum</button>';
    html += '<div class="detail" id="albumDetail"></div><div class="album">';
    COLORS.forEach(([name], k) => {
      const hex = '#' + new THREE.Color().setHSL(k / 36, 0.8, 0.5).getHexString();
      if (album[k]) html += '<button type="button" data-k="' + k + '" aria-pressed="' + (albumSel === k) + '"><div class="orb' + (album['r' + k] ? ' rare' : '') + '" style="--c:' + hex + '"></div><small>' + name + '</small></button>';
      else html += '<button type="button" disabled aria-label="Color sin descubrir"><div class="unknown">?</div><small>???</small></button>';
    });
    html += '</div>';
    body.innerHTML = html;
    body.querySelectorAll('.album button[data-k]').forEach((b) => b.addEventListener('click', () => { albumSel = Number(b.dataset.k); paintColl(); }));
    const pa = $('#partyAgain'); if (pa) pa.addEventListener('click', startParty);
    const det = $('#albumDetail');
    if (albumSel != null && album[albumSel]) {
      const hex = '#' + new THREE.Color().setHSL(albumSel / 36, 0.8, 0.5).getHexString();
      det.innerHTML = '<div class="found"><div class="orb' + (album['r' + albumSel] ? ' rare' : '') + '" style="--c:' + hex + '"></div><div><strong>' + COLORS[albumSel][0] + (album['r' + albumSel] ? ' <span class="badge">Brillante</span>' : '') + '</strong><p>' + COLORS[albumSel][1] + '</p></div></div>';
    } else det.innerHTML = '<p>Toca un color descubierto para leer su curiosidad.</p>';
  } else if (collTab === 'chars') {
    paintChars(body);
  } else if (collTab === 'save') {
    body.innerHTML = '<p>Tu progreso (estrellas, álbum, premios y récords) se guarda en este navegador. Copia este código y guárdalo en un lugar seguro: si cambias de dispositivo o se borra el historial, pégalo aquí para recuperarlo.</p>' +
      '<textarea class="code" id="codeOut" rows="4" readonly aria-label="Tu código de guardado"></textarea>' +
      '<button class="btn" type="button" id="codeCopy">Copiar mi código</button>' +
      '<textarea class="code" id="codeIn" rows="3" placeholder="Pega aquí un código de guardado" aria-label="Pegar código de guardado"></textarea>' +
      '<button class="btn" type="button" id="codeLoad">Cargar código</button><div class="msg" id="codeMsg" role="status"></div>';
    $('#codeOut').value = makeSaveCode();
    $('#codeCopy').addEventListener('click', () => {
      const ta = $('#codeOut');
      const fb = () => { ta.focus(); ta.select(); $('#codeMsg').className = 'msg'; $('#codeMsg').textContent = 'Selecciona el código y cópialo.'; };
      try { clip(ta.value).then(() => { $('#codeMsg').className = 'msg ok'; $('#codeMsg').textContent = 'Código copiado.'; }, fb); } catch (e) { fb(); }
    });
    $('#codeLoad').addEventListener('click', () => {
      const r = loadSaveCode($('#codeIn').value);
      $('#codeMsg').className = 'msg ' + (r.ok ? 'ok' : 'bad');
      $('#codeMsg').textContent = r.text;
      if (r.ok) $('#codeOut').value = makeSaveCode();
    });
  } else {
    let html = '<p>Las estrellas que ganas en la Aventura y en Pintor desbloquean premios. Se suman cada vez que superas un nivel, también si repites. Tienes <b style="color:var(--gold)">' + lifetime + ' ★</b>.</p><div class="rows">';
    PRIZES.forEach((p) => {
      const ok = isUnlocked(p.id);
      let st;
      if (!ok) st = '<span class="state">Faltan ' + (p.stars - lifetime) + ' ★</span>';
      else if (p.kind === 'table') st = settings.table === p.id ? '<span class="state">En uso</span>' : '<button class="btn small" type="button" data-table="' + p.id + '">Usar</button>';
      else if (p.kind === 'hats') st = '<button class="btn small toggle" type="button" data-hats aria-pressed="' + settings.hats + '">' + (settings.hats ? 'Puestos' : 'Ponerlos') + '</button>';
      else if (p.kind === 'crown') st = '<button class="btn small toggle" type="button" data-crown aria-pressed="' + settings.crown + '">' + (settings.crown ? 'Puesta' : 'Ponerla') + '</button>';
      else st = '<span class="state">Desbloqueado</span>';
      if (p.kind === 'crown' && !ok) st = '<span class="state">Álbum: ' + albumCount() + '/36</span>';
      html += '<div class="row"><div class="sw" style="--c:' + p.sw + '"></div><div><strong>' + p.name + '</strong><small>' + p.desc + (typeof p.stars === 'number' ? ' · ' + p.stars + ' ★' : '') + '</small></div>' + st + '</div>';
    });
    html += '</div>';
    body.innerHTML = html;
    body.querySelectorAll('[data-table]').forEach((b) => b.addEventListener('click', () => { settings.table = b.dataset.table; saveSettings(); applyTheme(settings.table); paintColl(); }));
    const hb = body.querySelector('[data-hats]');
    if (hb) hb.addEventListener('click', () => { settings.hats = !settings.hats; saveSettings(); refreshHats(); paintColl(); });
    const cb = body.querySelector('[data-crown]');
    if (cb) cb.addEventListener('click', () => { settings.crown = !settings.crown; saveSettings(); refreshHats(); paintColl(); });
  }
}
function refreshHats() {
  const force = state === 'party', xm = xmasOn() && !force;
  balls.forEach((b) => {
    const u = b.userData;
    setHatLook(u.hat, force, u.companion);
    if (u.xhat) { u.xhat.visible = xm; if (xm) u.hat.visible = false; }
    if (u.star) u.star.visible = xmasOn() && starDay();
  });
  setHatLook(centerHat, force);
  centerXhat.visible = xm; if (xm) centerHat.visible = false;
}
$('#collBtn').addEventListener('click', openColl);
$('#collClose').addEventListener('click', () => { $('#collBox').hidden = true; $('#intro').hidden = false; paintIntro(); });
$('#tabAlbum').addEventListener('click', () => { collTab = 'album'; paintColl(); });
$('#tabPrizes').addEventListener('click', () => { collTab = 'prizes'; paintColl(); });
$('#tabSave').addEventListener('click', () => { collTab = 'save'; paintColl(); });
$('#tabAdvent').addEventListener('click', () => { collTab = 'advent'; paintColl(); });
$('#tabChars').addEventListener('click', () => { collTab = 'chars'; paintColl(); });

// ---------- Personajes: fichas, arcos, relaciones y compañero ----------
let charSel = null;
function paintChars(body) {
  const list = allChars();
  if (!charSel) charSel = settings.comp || list[0].name;
  let html = '<p>Cuanto más juegas con alguien, más le conoces. Cada mezcla con un personaje es un momento juntos, y cada victoria cuenta por tres.</p><div class="chargrid">';
  list.forEach((c) => {
    const pg = fichaPages(c.name);
    html += '<button type="button" class="charcard" data-c="' + c.name + '" aria-pressed="' + (charSel === c.name) + '">' + avatarHTML(c, true, c.name === settings.comp ? settings.compHat : null) +
      '<strong>' + c.name + (c.name === settings.comp ? ' ★' : '') + '</strong><span class="hearts" aria-label="' + pg + ' de 4 páginas">' + '♥'.repeat(pg) + '♡'.repeat(4 - pg) + '</span></button>';
  });
  if (!flags.sombraJoined) html += '<button type="button" class="charcard" disabled aria-label="Personaje por descubrir"><div class="avatar sm dark"><i></i><i></i><b></b></div><strong>???</strong><small>Al final de la Aventura</small></button>';
  html += '</div>';
  const c = list.find((x) => x.name === charSel) || list[0];
  const lore = LORE[c.name] || {}, m = moments(c.name), bd = bonds[c.name] || { plays: 0, wins: 0 };
  html += '<div class="ficha"><header>' + avatarHTML(c, false, c.name === settings.comp ? settings.compHat : null) + '<div><h3>' + c.name + '</h3><div class="memo" style="font-style:normal">' + c.kind + ' · ' + m + ' momentos juntos · ' + bd.wins + (bd.wins === 1 ? ' victoria' : ' victorias') + '</div></div></header><dl>';
  FICHA.forEach(([k, label, need]) => {
    html += '<dt>' + label + '</dt>' + (m >= need ? '<dd>' + lore[k] + '</dd>' : '<dd class="locked">Se descubre con ' + need + ' momentos juntos (lleváis ' + m + ').</dd>');
  });
  if (c.name === 'Rufo') html += '<dt>Confianza</dt><dd>' + ['Se aparta en cuanto te acercas.', 'Empieza a confiar: se aparta menos.', 'Ya casi no se aparta.', 'Se acerca él solo. ¡Lo has conseguido!'][rufoStage()] + '</dd>';
  if (c.name === 'Lolo') html += '<dt>Su sonrisa</dt><dd>' + ['Frunce el ceño casi siempre. Ganar con él ayuda.', 'Frunce menos el ceño. Creo que le caes bien.', 'Ya sonríe de verdad cuando gana contigo.'][loloStage()] + '</dd>';
  const myRels = RELS.filter((r) => r.a === c.name || r.b === c.name);
  if (myRels.length) {
    const known = myRels.filter((r) => relsFound[relKey(r)]);
    html += '<dt>Relaciones</dt>' + known.map((r) => '<dd>' + r.sym + ' ' + r.text + '</dd>').join('') +
      (myRels.length > known.length ? '<dd class="locked">' + (myRels.length - known.length) + (myRels.length - known.length === 1 ? ' relación por descubrir' : ' relaciones por descubrir') + ': mezcla a ' + c.name + ' con otros.</dd>' : '');
  }
  html += '</dl>';
  if (settings.comp === c.name) {
    html += '<div class="hatpick">Su sombrero: ' + HAT_COLORS.map((h) => '<button type="button" data-hat="' + h + '" style="--c:#' + new THREE.Color(h).getHexString() + '" aria-label="Sombrero de color" aria-pressed="' + ((settings.compHat != null ? settings.compHat : c.hat) === h) + '"></button>').join('') + '</div>';
    html += '<button type="button" class="btn small" data-uncomp>Dejar de ser compañero</button>';
  } else html += '<button type="button" class="btn" data-comp="' + c.name + '">Elegir a ' + c.name + ' como compañero</button>';
  html += '</div>';
  body.innerHTML = html;
  body.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { charSel = b.dataset.c; paintColl(); }));
  const cb = body.querySelector('[data-comp]');
  if (cb) cb.addEventListener('click', () => { settings.comp = cb.dataset.comp; settings.compHat = null; compComment = null; saveSettings(); paintColl(); });
  const ub = body.querySelector('[data-uncomp]');
  if (ub) ub.addEventListener('click', () => { settings.comp = null; saveSettings(); paintColl(); });
  body.querySelectorAll('[data-hat]').forEach((b) => b.addEventListener('click', () => { settings.compHat = Number(b.dataset.hat); saveSettings(); paintColl(); }));
}

// ---------- Código de guardado ----------
function makeSaveCode() {
  const data = { v: 1, lifetime, album, records, settings: { table: settings.table, hats: settings.hats, crown: settings.crown, calm: settings.calm, hint: settings.hint, comp: settings.comp, compHat: settings.compHat }, daily, dstats, bonds, pairWins, rels: relsFound, flags, resume };
  return 'MEZCLA1-' + btoa(unescape(encodeURIComponent(JSON.stringify(data))));
}
function loadSaveCode(code) {
  code = (code || '').trim().replace(/\s+/g, '');
  if (!code.startsWith('MEZCLA1-')) return { ok: false, text: 'Ese código no es de Mezcla Oculta. Debe empezar por MEZCLA1-.' };
  let d;
  try { d = JSON.parse(decodeURIComponent(escape(atob(code.slice(8))))); } catch (e) { return { ok: false, text: 'El código está incompleto o tiene algún error. Cópialo otra vez entero.' }; }
  if (!d || typeof d !== 'object' || typeof d.lifetime !== 'number' || typeof d.album !== 'object') return { ok: false, text: 'El código no tiene un progreso válido.' };
  // Se combina con lo que ya tienes: nunca se pierde nada
  lifetime = Math.max(lifetime, Math.max(0, Math.floor(d.lifetime)));
  Object.keys(d.album || {}).forEach((k) => { if (/^r?\d{1,2}$/.test(k) && Number(k.replace('r', '')) < 36) album[k] = album[k] || String(d.album[k]).slice(0, 10); });
  Object.keys(d.records || {}).forEach((m) => {
    const a = records[m] || { level: 0 }, b = d.records[m] || {};
    if (['aventura', 'pintor', 'deduccion'].includes(m) && typeof b.level === 'number') records[m] = { level: Math.max(a.level || 0, Math.min(capOf(m), b.level)), done: !!(a.done || b.done) };
  });
  if (d.settings && THEMES[d.settings.table]) { settings.table = d.settings.table; settings.hats = !!d.settings.hats; settings.crown = !!d.settings.crown; }
  if (d.daily && d.daily.date && (!daily || d.daily.date >= daily.date)) daily = d.daily;
  if (d.dstats && typeof d.dstats.played === 'number' && d.dstats.played > dstats.played) { dstats = Object.assign({ played: 0, won: 0, best: null, dist: {} }, d.dstats); store.set('dstats', dstats); }
  if (d.bonds && typeof d.bonds === 'object') Object.keys(d.bonds).forEach((k) => { if (!LORE[k]) return; const x = d.bonds[k] || {}, y = bond(k); y.plays = Math.max(y.plays, Number(x.plays) || 0); y.wins = Math.max(y.wins, Number(x.wins) || 0); });
  if (d.pairWins && typeof d.pairWins === 'object') Object.keys(d.pairWins).forEach((k) => { pairWins[k] = Math.max(pairWins[k] || 0, Number(d.pairWins[k]) || 0); });
  if (d.rels && typeof d.rels === 'object') Object.keys(d.rels).forEach((k) => { if (RELS.some((r) => relKey(r) === k)) relsFound[k] = true; });
  if (d.resume && typeof d.resume === 'object') ['aventura', 'pintor', 'deduccion'].forEach((m) => {
    const x = d.resume[m]; if (!x || typeof x.level !== 'number') return;
    const cap = capOf(m), lv = Math.max(1, Math.min(cap, Math.floor(x.level)));
    if (!resume[m] || lv > resume[m].level) resume[m] = { level: lv, stars: Math.max(0, Number(x.stars) || 0), streak: Math.max(0, Number(x.streak) || 0), at: String(x.at || '').slice(0, 10) };
  });
  store.set('resume', resume);
  if (d.flags && typeof d.flags === 'object') ['sombraJoined', 'rufoApproached', 'loloSmiled'].forEach((k) => { if (d.flags[k]) flags[k] = true; });
  if (d.settings && d.settings.comp && LORE[d.settings.comp] && !settings.comp) { settings.comp = d.settings.comp; settings.compHat = d.settings.compHat != null ? Number(d.settings.compHat) : null; }
  saveCharData();
  store.set('lifetime', lifetime); store.set('album', album); store.set('records', records); store.set('daily', daily); saveSettings();
  applyTheme(isUnlocked(settings.table) ? settings.table : 'clasica'); refreshHats();
  return { ok: true, text: 'Progreso cargado: ' + lifetime + ' ★ y ' + albumCount() + ' de 36 colores.' };
}

// ---------- Fiesta del álbum completo ----------
let partyNext = 0;
function startParty(finale) {
  $('#endBox').hidden = true; $('#collBox').hidden = true; $('#intro').hidden = true; $('#notebook').hidden = true;
  state = 'party'; winTime = performance.now(); partyNext = 0;
  mode = 'aventura';
  hideToast();
  $('#chips').innerHTML = '';
  build(12, { n: 12 });
  if (finale && flags.sombraJoined) { // la fiesta final: Sombra en el centro del corro, con su color
    balls[0].userData.char = SOMBRA_FRIEND; balls[0].remove(balls[0].userData.face); balls[0].userData.face = makeFace(SOMBRA_FRIEND.t); balls[0].add(balls[0].userData.face);
  }
  balls.forEach((b, k) => { b.userData.goal.setHSL(k / 12, 0.8, 0.55); b.userData.moodNow = 1; });
  hidden = balls.map((b) => b.userData.goal.clone());
  timeLimit = 0; spinSpeed = 0.3;
  refreshHats(); updateStats(); resize();
  $('#partyBar').hidden = false;
  motif('album'); setTimeout(() => sfx.unlock(), 5000);
  if (!finale && !settings.crown) { settings.crown = true; saveSettings(); }
  $('#partyExit').focus();
}
$('#partyExit').addEventListener('click', () => { $('#partyBar').hidden = true; openMenu(); });

// =====================================================================
// Mezclar
// =====================================================================
function isPair(ia, ib) { return (ia === targetPair[0] && ib === targetPair[1]) || (ia === targetPair[1] && ib === targetPair[0]); }
function reaction(ia, ib) {
  if (isPair(ia, ib)) return { mood: 1, wow: 0, good: true };
  const sim = similarity(mix(hidden[ia], hidden[ib]));
  if (mode === 'respiro') return sim >= 62 ? { mood: 0.55, wow: 1, good: true } : sim >= 45 ? { mood: 0.35, wow: 0, good: true } : { mood: 0.05, wow: 0, good: false };
  if (sim >= 62) return { mood: 0.5, wow: 1, good: true };
  if (sim >= 45) return { mood: 0.3, wow: 0, good: true };
  if (sim >= 30) return { mood: -0.45, wow: 0, good: false };
  return { mood: -1, wow: 0, good: false };
}
function verdict(sim) { return sim >= 80 ? '¡Casi!' : sim >= 62 ? 'Caliente' : sim >= 40 ? 'Templado' : 'Frío'; }
// Símbolos con formas distintas (no solo colores) y el porcentaje, para que se entiendan sin distinguir colores
function mark(sim, win) { return win ? '✅' : (sim >= 80 ? '⭐' : sim >= 62 ? '🔥' : sim >= 40 ? '🌤️' : '❄️') + sim + '%'; }

function feedback(c, sim, extra) {
  const h = hint();
  if (h === 'caras') showToast(c, verdict(sim), extra || ('Parecido ' + sim + '% · ' + hexOf(c)));
  else if (h === 'porcentaje') showToast(c, 'Parecido ' + sim + '%', extra || 'Mezcla nº ' + attempts + ' · par ' + par);
  else if (h === 'termometro') showToast(c, thermo(sim) + ' ' + verdict(sim), extra || 'Mezcla nº ' + attempts + ' · par ' + par);
  else showToast(c, 'Mezcla nº ' + attempts, extra || 'Compara tú el color con el del centro');
}
function combine(a, b) {
  attempts++;
  if (mode === 'deduccion') return deduceMix(a, b);
  const ia = a.userData.i, ib = b.userData.i;
  let c, win;
  if (mode === 'pintor') {
    c = mix(current[ia], current[ib]);
    win = dist(c, targetColor) < 26;
  } else {
    c = mix(hidden[ia], hidden[ib]);
    win = isPair(ia, ib);
  }
  current[ia] = c;
  const pk = Math.min(ia, ib) + '-' + Math.max(ia, ib);
  if ((wind.phase === 'blow' || wind.phase === 'done') && tried.has(pk)) wind.repeat = true;
  tried.add(pk);
  a.userData.windFrom = null; // lo que mezclas durante el viento ya no se borra
  if (!win && windOn() && (wind.gusts || 0) < levelCfg.wind && (wind.phase === 'idle' || wind.phase === 'done') && attempts >= (wind.gusts ? wind.after + 2 : 2))
    wind = Object.assign(wind, { phase: 'pending', at: performance.now() / 1000 + 1.3 });
  if (!a.userData.sombra) addBond(a.userData.char.name, 1, 0);
  if (!b.userData.sombra) addBond(b.userData.char.name, 1, 0);
  meetRel(a, b);
  const sim = win ? 100 : Math.min(99, similarity(c));
  startReaction(a, sim, win, 1, c);     // la bola que arrastras: reacción completa y cambio de color
  startReaction(b, sim, win, 0.5, null); // la otra: misma reacción a la mitad
  if (!win) { pairGesture(a, b); sombraMoment(a, b); }
  const who = mode === 'duo' ? turn : null;
  addChip(c, sim, win, who);
  if (mode === 'diario') dailyMarks.push(mark(sim, win));
  if (facesOn()) {
    const r = reaction(ia, ib), until = performance.now() / 1000 + 1.8;
    [a, b].forEach((x) => { x.userData.moodHeld = r.mood; x.userData.wowHeld = r.wow; x.userData.moodHold = until; });
  }
  if (win) { updateStats(); return onWin(a, b); }
  if (hint() === 'nada') sfx.mixNeutral();
  else { const good = facesOn() ? reaction(ia, ib).good : sim >= 50; if (good) sfx.mixGood(); else sfx.mixBad(); }
  const sombraNote = (a.userData.sombra || b.userData.sombra) ? 'Sombra lo oscurece todo' : null;
  if (mode === 'duo') {
    turn = 1 - turn;
    showToast(c, verdict(sim) + ' · ' + sim + '%', 'Turno del Jugador ' + (turn + 1));
    setTimeout(() => { if (state === 'playing') sfx.turn(); }, 450);
  } else if (mode === 'diario') {
    const left = DAILY_TRIES - attempts;
    showToast(c, verdict(sim) + ' · ' + sim + '%', left > 0 ? 'Te quedan ' + left + (left === 1 ? ' mezcla' : ' mezclas') : 'No quedan mezclas');
    if (left <= 0) { updateStats(); return onLose('tries'); }
  } else {
    feedback(c, sim, sombraNote);
  }
  updateStats();
}

// ---------- Reacción al mezclar ----------
// Mismos rangos que el aviso: acierto · ¡Casi!/Caliente (62%+) · Templado (40–61%) · Frío (<40%)
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const GROW_MULT = { Coco: 1.3, Lolo: 0.5, Rufo: 0.7 };
function startReaction(ball, sim, win, intensity, color) {
  const u = ball.userData, name = u.char.name;
  // Si ya estaba reaccionando (mezclas en cadena en Pintor), su color pendiente se aplica ya: nunca bloquea
  if (u.react && u.react.pending && !u.react.applied) { u.col.copy(u.react.pending); u.goal.copy(u.react.pending); }
  let type = win ? 'win' : sim >= 62 ? 'warm' : sim >= 40 ? 'doubt' : 'cold';
  if (name === 'Sombra') type = 'cold'; // Sombra nunca reacciona con alegría
  const grow = type === 'win' || type === 'warm';
  const pre = grow && name === 'Tina' ? 0.28 : 0; // Tina bosteza antes de crecer
  u.react = {
    type, name, I: intensity, pre, dur: pre ? 0.66 : 0.6, t0: performance.now() / 1000,
    pending: color ? color.clone() : null, applied: false,
    flash: { win: 1, warm: 0.7, doubt: 0.5, cold: 0.4 }[type]
  };
  if (!color) u.react.applied = true; else if (!win) vr.mezcla?.(color);
  // La bola que arrastras se queda donde la sueltas mientras reacciona, para que se vea bien
  if (intensity >= 1) { u.holdPos = u.basePos.clone(); u.holdUntil = u.react.t0 + u.react.dur; }
}
const POSE = { sx: 1, sy: 1, dx: 0, dy: 0, rotY: 0, tilt: 0, flash: 0, yawn: 0, blush: 0 };
function reactPose(u, t) {
  const P = Object.assign({}, POSE), r = u.react;
  if (!r) return P;
  const e = t - r.t0, p = Math.max(0, e / r.dur);
  const peak = r.pre + 0.45 * (1 - r.pre);
  // El cambio de color ocurre en el punto más alto del crecimiento
  if (!r.applied && p >= peak) { r.applied = true; u.col.copy(r.pending); u.goal.copy(r.pending); }
  if (r.name === 'Rufo' && (r.type === 'win' || r.type === 'warm')) P.blush = e < r.dur ? Math.min(1, p / peak) : Math.max(0, 1 - (e - r.dur) / 1.2);
  if (p >= 1) { if (!P.blush) u.react = null; return P; }
  if (r.pre && p < r.pre) P.yawn = Math.sin(Math.PI * p / r.pre);
  if (reduceMotion) { P.flash = r.flash * r.I * Math.sin(Math.PI * p); return P; } // sin movimiento: un destello
  const I = r.I;
  if (r.type === 'win' || r.type === 'warm') {
    if (p < r.pre) return P;
    const big = r.type === 'win', m = GROW_MULT[r.name] || 1;
    const A = (big ? 0.22 : 0.10) * I * m;
    const H = (big ? 0.55 : 0.2) * I * (r.name === 'Coco' ? 1.3 : 1);
    const S = (big ? 0.06 : 0.035) * I;
    const q0 = (p - r.pre) / (1 - r.pre);
    let sc = 1, sq = 0;
    if (q0 < 0.45) sc = 1 + A * easeOutCubic(q0 / 0.45);
    else { const q = (q0 - 0.45) / 0.55; sc = 1 + A * (1 - easeOutBack(q)); sq = S * Math.sin(Math.PI * q); }
    P.sx = sc * (1 + sq); P.sy = sc * (1 - sq); // al volver, un poco más ancha que alta
    P.dy = H * Math.sin(Math.PI * q0);
    if (r.name === 'Pepa') P.rotY = Math.PI * 2 * easeInOut(q0);
  } else if (r.type === 'doubt') {
    P.dx = 0.12 * I * Math.sin(Math.PI * 2 * 1.5 * p) * (1 - p);
    P.tilt = -P.dx * 1.5;
  } else {
    P.dx = 0.045 * I * Math.sin(Math.PI * 2 * 8 * p) * (1 - p);
    P.sy = 1 - 0.04 * I * Math.sin(Math.PI * p); P.sx = 1 + 0.02 * I * Math.sin(Math.PI * p);
  }
  return P;
}

// ---------- Modo Respiro: un sitio tranquilo donde meter la cabeza ----------
// Sin reloj, sin puntos y sin perder. Las rondas se encadenan solas y la dificultad se ajusta
// para que enganche (ni tan fácil que la mente se escape, ni tan difícil que frustre).
let resp = { n: 5, start: 0, checks: 0, easy: 0 };
let breath = { on: false, t0: 0, cycles: 3, phase: -1 };
const INHALE = 4, EXHALE = 6, CYCLE = INHALE + EXHALE; // soltar el aire más despacio calma; sin aguantar la respiración
function startRespiro() {
  audio(); updateMusic();
  mode = 'respiro'; level = 1; sessionStars = 0; streak = 0; fails = 0; musicPitch = 1;
  resp = { n: 5, start: performance.now() / 1000, checks: 0, easy: 0 };
  newRound();
  $('#intro').hidden = true; $('#endBox').hidden = true; $('#notebook').hidden = true;
  state = 'playing';
  updateStats();
  startBreath(3);
}
function respiroNext() {
  // Ajuste suave de la dificultad
  if (attempts <= 2) { resp.easy++; if (resp.easy >= 2) { resp.n = Math.min(9, resp.n + 1); resp.easy = 0; } }
  else { resp.easy = 0; if (attempts >= 7) resp.n = Math.max(4, resp.n - 1); }
  sfx.soft();
  setTimeout(() => {
    if (mode !== 'respiro' || state !== 'won') return;
    newRound(); state = 'playing'; updateStats();
  }, reduceMotion ? 1600 : 2300);
}
function startBreath(cycles) {
  breath = { on: true, t0: performance.now() / 1000, cycles, phase: -1 };
  const dots = $('#breathDots'); dots.innerHTML = '<i></i>'.repeat(cycles);
  $('#breath').classList.remove('off');
  $('#breathBtn').hidden = true;
  $('#checkin').classList.add('off');
}
function endBreath(quiet) {
  if (!breath.on) return;
  breath.on = false;
  $('#breath').classList.add('off');
  if (!quiet) updateStats();
}
function updateBreath(t) {
  if (!breath.on) return 1;
  const e = t - breath.t0, k = Math.floor(e / CYCLE), c = e - k * CYCLE;
  if (k >= breath.cycles) { endBreath(); return 1; }
  const phase = c < INHALE ? 0 : 1;
  if (phase !== breath.phase || k !== breath.k) {
    breath.phase = phase; breath.k = k;
    $('#breathText').textContent = phase === 0 ? 'Toma aire…' : 'Y suéltalo despacio…';
    [...$('#breathDots').children].forEach((d, i) => d.classList.toggle('on', i <= k));
    sfx.breath(phase);
    try { if (navigator.vibrate) navigator.vibrate(phase === 0 ? 25 : 15); } catch (err) { /* sin vibración */ }
  }
  const x = phase === 0 ? easeInOut(c / INHALE) : 1 - easeInOut((c - INHALE) / EXHALE);
  return 1 + 0.45 * x;
}
function respiroCheck(t) {
  if (mode !== 'respiro' || breath.on || state === 'intro') return;
  const mins = (t - resp.start) / 60;
  if ((resp.checks === 0 && mins >= 10) || (resp.checks === 1 && mins >= 20)) {
    resp.checks++;
    const ci = $('#checkin'); ci.classList.remove('off');
    clearTimeout(resp.ciTimer); resp.ciTimer = setTimeout(() => ci.classList.add('off'), 14000);
  }
}
$('#respiroBtn').addEventListener('click', startRespiro);
$('#breath').addEventListener('click', () => endBreath());
$('#breathSkip').addEventListener('click', (e) => { e.stopPropagation(); endBreath(); });
$('#breathBtn').addEventListener('click', () => startBreath(3));
$('#ciOk').addEventListener('click', () => $('#checkin').classList.add('off'));
$('#ciBreath').addEventListener('click', () => startBreath(3));
$('#helpBtn').addEventListener('click', () => { $('#helpBox').hidden = false; $('#helpClose').focus(); });
$('#helpClose').addEventListener('click', () => { $('#helpBox').hidden = true; });

// ---------- Gestos de la pandilla: la personalidad se ve, no se explica ----------
// Regla: un gesto nunca cambia la boca (sonrisa/tristeza = pistas del juego) ni imita el tic de Kiko.
const IDLE = { Tina: 'doze', Nina: 'scan', Rufo: 'down', Pepa: 'mirror', Lula: 'sway', Tito: 'lag', Lolo: 'huff', Coco: 'giggle', Bruno: 'flex', Mimi: 'aww', Greta: 'think' };
const IDLE_DUR = { doze: 2.4, scan: 2.2, sway: 2.5, lag: 1.6 };
// Gesto de cada uno en cada relación [a, b] (mismo orden que RELS)
const PAIR_GEST = {
  'Pepa-Lula': ['sideeye', 'sideeye'], 'Mimi-Lolo': ['aww', 'soften'], 'Bruno-Rufo': ['guard', 'safe'],
  'Coco-Kiko': ['five', 'five'], 'Greta-Tito': ['nod', 'focus'], 'Kiko-Lolo': ['wink', 'roll'],
  'Tina-Coco': ['startle', 'giggle'], 'Nina-Greta': ['tilt', 'tilt']
};
let idleNext = 0;
function startGesture(ball, kind, delay, dur, partner) {
  const t0 = performance.now() / 1000 + (delay || 0);
  const g = { kind, t0, dur: dur || IDLE_DUR[kind] || 1.6, partner: partner || null };
  if (kind === 'scan') g.targets = balls.filter((x) => x !== ball).sort(() => Math.random() - 0.5).slice(0, 3);
  if (kind === 'aww' && !partner) { const o = balls.filter((x) => x !== ball && !x.userData.sombra); g.partner = o[Math.floor(Math.random() * o.length)] || null; }
  if (kind === 'huff') { const k = kikoBall(); g.partner = k && k !== ball ? k : null; }
  ball.userData.gest = g;
}
function pairGesture(a, b) {
  const rel = relOf(a.userData.char.name, b.userData.char.name);
  if (!rel) return;
  const kinds = PAIR_GEST[relKey(rel)];
  const first = a.userData.char.name === rel.a ? a : b, second = first === a ? b : a;
  // Empiezan cuando acaba el salto de la mezcla, así no se pisan
  startGesture(first, kinds[0], 0.62, 1.5, second);
  startGesture(second, kinds[1], 0.62, 1.5, first);
}
// Sombra (antes de unirse): con Rufo o con Mimi se le suaviza la cara un instante
function sombraMoment(a, b) {
  if (flags.sombraJoined) return;
  const sb = a.userData.sombra ? a : b.userData.sombra ? b : null;
  if (!sb) return;
  const other = sb === a ? b : a, nm = other.userData.char.name;
  if (nm !== 'Rufo' && nm !== 'Mimi') return;
  startGesture(sb, 'soft', 0.62, 1.9, other);
  startGesture(other, 'kind', 0.62, 1.9, sb);
}
const GZERO = { dx: 0, dy: 0, dz: 0, sx: 1, sy: 1, tilt: 0, glow: 0, face: null };
const gTmp = new THREE.Vector3();
function gestPose(b, t) {
  const u = b.userData, g = u.gest;
  if (!g) return GZERO;
  const e = t - g.t0;
  if (e < 0) return GZERO;
  if (e > g.dur || (g.partner && !g.partner.parent)) { u.gest = null; return GZERO; }
  const p = e / g.dur;
  const env = p < 0.18 ? easeInOut(p / 0.18) : p > 0.8 ? easeInOut((1 - p) / 0.2) : 1;
  const G = { dx: 0, dy: 0, dz: 0, sx: 1, sy: 1, tilt: 0, glow: 0, face: {} };
  const F = G.face, move = !reduceMotion;
  const toward = (amt) => {
    if (!g.partner || !move) return;
    gTmp.set(g.partner.position.x - b.position.x, 0, g.partner.position.z - b.position.z);
    const l = gTmp.length() || 1; G.dx += gTmp.x / l * amt; G.dz += gTmp.z / l * amt;
  };
  const hop = (n, h) => { if (move) G.dy += h * Math.abs(Math.sin(Math.PI * n * Math.min(1, e / (g.dur * 0.7)))); };
  if (g.partner) F.look = g.partner.position;
  switch (g.kind) {
    // --- Parejas ---
    case 'sideeye': F.squint = env * (p < 0.55 ? 1 : 0); F.roll = 0.12 * env * (p < 0.55 ? 1 : 0); if (p >= 0.55) F.blush = env * 0.6; break; // rivales: se miran de reojo… y luego se les pasa
    case 'aww': F.blush = env; F.roll = 0.18 * env; toward(0.08 * env); break;
    case 'soften': F.anger = 1 - env; toward(0.1 * env); break; // con Mimi, Lolo relaja el ceño
    case 'guard': toward(0.22 * env); if (move) { G.sx = 1 + 0.05 * env; G.sy = 1 + 0.04 * env; } break;
    case 'safe': F.blush = env; toward(0.06 * env); break;
    case 'five': toward(0.14 * env); hop(2, 0.22); break; // ¡choca esa!
    case 'nod': if (move) G.dy += 0.06 * Math.max(0, Math.sin(e * 9)) * env; break;
    case 'focus': F.proud = env > 0.3; break;
    case 'wink': F.wink = p > 0.15 && p < 0.65; break;
    case 'roll': F.look = null; F.up = env * (p > 0.12 ? 1 : 0); F.anger = 1 + 0.4 * env; break;
    case 'startle': F.awake = true; if (move && e < 0.5) { G.dy += 0.25 * Math.sin(Math.PI * e / 0.5); G.dx += 0.03 * Math.sin(e * 40); } break;
    case 'giggle': if (move) G.dy += 0.035 * Math.abs(Math.sin(e * 16)) * env; break;
    case 'tilt': F.roll = 0.22 * env * (b.position.x > g.partner.position.x ? 1 : -1); break;
    case 'soft': F.squint = 0.55 * env; G.glow = 0.05 * env; break; // a Sombra se le suaviza la mirada
    case 'kind': F.blush = env; toward(0.05 * env); break;
    // --- Cuando no pasa nada ---
    case 'doze': F.look = null; F.closed = env; if (move) G.tilt = 0.12 * env; G.sy = 1 - 0.025 * env; break; // Tina se queda dormida un momento
    case 'scan': { const k = Math.min(g.targets.length - 1, Math.floor(p * g.targets.length)); F.look = g.targets[k] ? g.targets[k].position : null; break; }
    case 'down': F.look = null; F.down = env; G.sy = 1 - 0.03 * env; break;
    case 'mirror': F.look = null; F.down = env; F.blush = env; F.roll = 0.1 * env; break; // Pepa se mira en el reflejo de la mesa
    case 'sway': { const beat = Math.sin(e * Math.PI * 71 / 60); F.roll = 0.16 * beat * env; if (move) G.dx += 0.05 * beat * env; break; } // al ritmo de la música (71 ppm)
    case 'lag': F.proud = p > 0.55; break; // Tito se queda atrás y luego corre a alcanzarles
    case 'huff': F.anger = 1 + 0.5 * env; if (move) G.sy = 1 - 0.035 * env; break;
    case 'flex': if (move) { const k = Math.sin(e * 10) * env; G.sx = 1 + 0.035 * k; G.sy = 1 - 0.035 * k; } break;
    case 'think': F.look = null; F.up = 0.6 * env; break;
    case 'shiver': F.anger = 1.3; F.squint = 0.4 * env; if (move) G.dx += 0.025 * Math.sin(e * 46) * env; break; // Lolo tirita y refunfuña
    case 'snow': { F.look = null; F.up = 0.9 * env; F.roll = 0.14 * Math.sin(e * 2.2) * env; break; } // Nina sigue los copos
  }
  if (g.kind === 'aww' && !g.partner) F.look = null;
  return G;
}
function idleTick(t) {
  if (state !== 'playing' || drag || t < idleNext) return;
  idleNext = t + 5.5 + Math.random() * 4;
  if (balls.some((b) => b.userData.gest)) return; // nunca dos a la vez
  const cand = balls.filter((b) => { const u = b.userData; return !u.sombra && !u.react && !u.talk && !u.fleeing && IDLE[u.char.name]; });
  if (!cand.length) return;
  const b = cand[Math.floor(Math.random() * cand.length)], nm0 = b.userData.char.name;
  const kind = xmasOn() && nm0 === 'Lolo' ? 'shiver' : xmasOn() && nm0 === 'Nina' ? 'snow' : IDLE[nm0];
  startGesture(b, kind, 0);
  if (kind === 'lag' && !reduceMotion) { b.userData.holdPos = b.userData.basePos.clone(); b.userData.holdUntil = t + 0.9; }
}

// ---------- Kiko el bromista ----------
function kikoBall() { return balls.find((b) => b.userData.char === ROSTER[10]); }
function kikoAsk() {
  const k = kikoBall();
  if (!k || state !== 'playing' || !kikoOn()) return;
  if (kiko.left <= 0) { say(k, ['Ya no te digo más… ¡por ahora!', 'Se me han acabado las pistas.'][Math.floor(Math.random() * 2)]); return; }
  const pool = balls.filter((b) => b !== k && !b.userData.sombra && !kiko.said.some((x) => x.i === b.userData.i));
  if (!pool.length) return;
  const inPair = pool.filter((b) => targetPair.includes(b.userData.i)), outPair = pool.filter((b) => !targetPair.includes(b.userData.i));
  const from = inPair.length && (!outPair.length || Math.random() < 0.4) ? inPair : outPair;
  const x = from[Math.floor(Math.random() * from.length)];
  const truth = targetPair.includes(x.userData.i);
  // Miente como mucho una vez por nivel; si la primera fue verdad, la segunda tiene más papeletas
  const lie = !kiko.said.some((s) => s.lie) && Math.random() < (kiko.said.length ? 0.45 : 0.35);
  const claim = lie ? !truth : truth;
  const list = claim ? KIKO_YES : KIKO_NO;
  const name = x.userData.char.name;
  say(k, list[Math.floor(Math.random() * list.length)].replace('{X}', name));
  kiko.said.push({ i: x.userData.i, name, claim, lie });
  kiko.left--;
  // El tic: cuando miente no te mira a los ojos y se revuelve; cuando dice la verdad te mira y asiente
  const now = performance.now() / 1000;
  k.userData.talk = { t0: now, until: now + 2.6, lie };
  sfx.kiko(lie);
  updateStats();
}
function say(ball, text, ms) {
  bubbleList.filter((bb) => bb.ball === ball && bb.el.classList.contains('say')).forEach((bb) => { bb.until = 0; });
  const el = document.createElement('div');
  el.className = 'bub say'; el.textContent = text;
  $('#bubbles').appendChild(el);
  bubbleList.push({ el, ball, until: performance.now() + (ms || (vr.on ? 6500 : 3400)) });
}
function kikoNotes(notes) {
  if (!kiko.said.length) return;
  const parts = kiko.said.map((s) => '«' + s.name + (s.claim ? ' sí' : ' no') + '» ' + (s.lie ? '<b>era mentira</b> 😜' : 'era verdad'));
  const lied = kiko.said.some((s) => s.lie);
  notes.push((lied ? '¡Te pillé! ' : 'Hoy no he mentido… ¿o sí? ') + 'Pistas de Kiko: ' + parts.join(' · ') + '.');
  if (lied) {
    flags.kikoLies = (flags.kikoLies || 0) + 1;
    if (flags.kikoLies === 4 && !flags.kikoTip) { flags.kikoTip = true; notes.push('Kiko: «Vale, te cuento mi secreto: cuando miento, no puedo mirarte a los ojos».'); }
    saveCharData();
  }
}

// ---------- El viento ----------
function windNoise(dur) {
  if (!soundOn || !audio()) return;
  const a = actx, len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource(); src.buffer = buf;
  const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.9;
  const g = a.createGain(), t0 = a.currentTime;
  bp.frequency.setValueAtTime(300, t0); bp.frequency.exponentialRampToValueAtTime(1300, t0 + dur * 0.45); bp.frequency.exponentialRampToValueAtTime(380, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.22, t0 + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(bp); bp.connect(g); g.connect(sfxGain); src.start(t0); src.stop(t0 + dur + 0.05);
}
function windLeaves() {
  if (vr.on) { if (!reduceMotion) vr.hojas?.(); return; }
  const box = $('#wind'); box.innerHTML = '';
  if (reduceMotion) return;
  for (let k = 0; k < 16; k++) {
    const el = document.createElement('i');
    el.textContent = k % 4 === 3 ? '🍂' : '🍃';
    el.style.top = (8 + Math.random() * 78) + '%';
    el.style.animationDuration = (2.2 + Math.random() * 1.6) + 's';
    el.style.animationDelay = (Math.random() * 2.2) + 's';
    el.style.fontSize = (18 + Math.random() * 16) + 'px';
    box.appendChild(el);
  }
  for (let k = 0; k < 6; k++) {
    const el = document.createElement('div'); el.className = 'gust';
    el.style.top = (15 + Math.random() * 70) + '%'; el.style.animationDelay = (0.3 + Math.random() * 3) + 's';
    box.appendChild(el);
  }
  setTimeout(() => { if (box.firstChild && wind.phase === 'done') box.innerHTML = ''; }, 6500);
}
const WARN = 1.8, BLOW = 2.6;
function updateWind(t) {
  if (state !== 'playing') return 0;
  if (wind.phase === 'pending' && t >= wind.at) {
    wind.phase = 'warn'; wind.t0 = t;
    showToast(null, wind.gusts ? '¡Otra ráfaga!' : '¡Se acerca el viento!', 'Fíjate bien: va a borrar los colores', 2600);
    windNoise(WARN + BLOW + 0.6); windLeaves();
  }
  if (wind.phase === 'warn' && t - wind.t0 >= WARN) {
    wind.phase = 'blow'; wind.t0 = t; wind.after = attempts;
    balls.forEach((b) => { b.userData.windFrom = b.userData.col.clone(); });
  }
  if (wind.phase === 'blow') {
    const p = Math.min(1, (t - wind.t0) / BLOW), k = easeInOut(p) * (calm() ? 0.55 : 1);
    balls.forEach((b) => {
      const u = b.userData; if (!u.windFrom || (u.react && !u.react.applied)) return;
      u.goal.copy(u.windFrom).lerp(white(b), k); u.col.copy(u.goal);
    });
    if (p >= 1) { wind.phase = 'done'; wind.gusts = (wind.gusts || 0) + 1; balls.forEach((b) => { b.userData.windFrom = null; }); }
  }
  // Empuje del viento: las bolas se mecen hacia un lado
  if (wind.phase === 'warn') return Math.min(1, (t - wind.t0) / WARN);
  if (wind.phase === 'blow') return 1 - Math.max(0, ((t - wind.t0) / BLOW - 0.6) / 0.4);
  return 0;
}

// ---------- Relaciones ----------
let relTimer = 0;
const bubbleList = [];
function bubble(ball, sym, kind) {
  const el = document.createElement('div');
  el.className = 'bub ' + kind; el.textContent = sym;
  $('#bubbles').appendChild(el);
  bubbleList.push({ el, ball, until: performance.now() + 1900 });
}
function paintBubbles() {
  const r = canvas.getBoundingClientRect(), now = performance.now(), v = new THREE.Vector3();
  for (let k = bubbleList.length - 1; k >= 0; k--) {
    const bb = bubbleList[k];
    if (now > bb.until || !bb.ball.parent) { bb.el.remove(); bubbleList.splice(k, 1); continue; }
    v.copy(bb.ball.position); v.y += R * bb.ball.scale.y + (bb.el.classList.contains('say') ? (bb.ball.userData.hat.visible ? 0.95 : 0.55) : 0.45); v.project(camera);
    const x = r.left + (v.x + 1) / 2 * r.width;
    let lx = x;
    if (bb.el.classList.contains('say')) { // que el bocadillo no se salga de la pantalla; la flecha sigue apuntando a la bola
      const hw = bb.el.offsetWidth / 2 + 8;
      lx = Math.min(innerWidth - hw, Math.max(hw, x));
      bb.el.style.setProperty('--ax', Math.max(-hw + 18, Math.min(hw - 18, x - lx)).toFixed(1) + 'px');
    }
    bb.el.style.left = lx.toFixed(1) + 'px';
    bb.el.style.top = (r.top + (1 - v.y) / 2 * r.height).toFixed(1) + 'px';
  }
}
function showRel(html) {
  const rt = $('#relToast'); rt.innerHTML = html; rt.classList.remove('off');
  clearTimeout(relTimer); relTimer = setTimeout(() => rt.classList.add('off'), 3600);
}
function meetRel(a, b) {
  const rel = relOf(a.userData.char.name, b.userData.char.name);
  if (!rel) return;
  bubble(a, rel.sym, rel.kind); bubble(b, rel.sym, rel.kind);
  const isNew = !relsFound[relKey(rel)];
  if (isNew) { relsFound[relKey(rel)] = true; saveCharData(); pendingNotes.push('Relación descubierta: ' + rel.text); }
  if (!isNew) return; // ya la conoces: se ve en cómo reaccionan
  const rt = $('#relToast');
  rt.innerHTML = '<b>¡Relación nueva!</b> ' + rel.text;
  rt.classList.remove('off');
  clearTimeout(relTimer); relTimer = setTimeout(() => rt.classList.add('off'), 3600);
}

// ---------- Deducción ----------
function deduceMix(a, b) {
  const ia = a.userData.i, ib = b.userData.i;
  const sim = isPair(ia, ib) ? 100 : Math.min(99, similarity(mix(hidden[ia], hidden[ib])));
  startReaction(a, sim, isPair(ia, ib), 1, null); startReaction(b, sim, isPair(ia, ib), 0.5, null);
  if (!isPair(ia, ib)) { pairGesture(a, b); sombraMoment(a, b); }
  addBond(a.userData.char.name, 1, 0); addBond(b.userData.char.name, 1, 0);
  meetRel(a, b);
  nb.log.unshift({ a: ia, b: ib, sim });
  addChip(null, sim, false, null, a.userData.char.name + '+' + b.userData.char.name + ' ' + sim + '%');
  showToast(null, a.userData.char.name + ' + ' + b.userData.char.name, 'Parecido ' + sim + '% · movimiento ' + attempts + ' (par ' + par + ')');
  sfx.mixNeutral();
  paintNotebook(); updateStats();
}
function paintNotebook() {
  const body = $('#nbBody');
  if (mode !== 'deduccion') { body.innerHTML = ''; return; }
  const n = levelCfg.n;
  let html = '<p class="nb-help">Toca un color para marcarlo: <b>?</b> quizá · <b>✓</b> es este · <b>✗</b> descartado.</p>';
  html += '<div class="nb-legend">' + dpal.map((k) => '<span><i class="sw-dot" style="--c:' + DPAL[k][1] + '"></i>' + DPAL[k][0] + '</span>').join('') + '</div>';
  for (let i = 0; i < n; i++) {
    const ch = balls[i] ? balls[i].userData.char : { name: '?', kind: '' };
    html += '<div class="nb-row"><b>' + ch.name + ' <small>' + ch.kind + '</small></b><div class="nb-cells">' +
      dpal.map((k) => { const st = nb.marks[i][k] || ''; return '<button type="button" data-i="' + i + '" data-k="' + k + '" data-s="' + st + '" style="--c:' + DPAL[k][1] + '" aria-label="' + ch.name + ': ' + DPAL[k][0] + (st ? ' (' + ({ q: 'quizá', si: 'sí', no: 'descartado' })[st] + ')' : '') + '">' + ({ q: '?', si: '✓', no: '✗' }[st] || '') + '</button>'; }).join('') +
      '</div></div>';
  }
  html += '<div class="nb-log"><div class="label">Pistas</div>' + (nb.log.length ? nb.log.map((e) => e.ok != null
    ? '<div>Resolver: <b>' + e.ok + ' de ' + n + '</b> bien</div>'
    : '<div><b>' + balls[e.a].userData.char.name + ' + ' + balls[e.b].userData.char.name + '</b> → ' + e.sim + '%</div>').join('') : '<div>Mezcla dos bolas para ver su parecido con el color del centro.</div>') + '</div>';
  body.innerHTML = html;
  body.querySelectorAll('.nb-cells button').forEach((btn) => btn.addEventListener('click', () => {
    const i = Number(btn.dataset.i), k = Number(btn.dataset.k);
    const next = { '': 'q', q: 'si', si: 'no', no: '' }[nb.marks[i][k] || ''];
    if (next === 'si') Object.keys(nb.marks[i]).forEach((kk) => { if (nb.marks[i][kk] === 'si') nb.marks[i][kk] = 'q'; });
    nb.marks[i][k] = next;
    paintNotebook();
    const again = body.querySelector('[data-i="' + i + '"][data-k="' + k + '"]'); if (again) again.focus();
  }));
  const ready = Array.from({ length: n }, (_, i) => dpal.some((k) => nb.marks[i][k] === 'si')).every(Boolean);
  $('#nbSolve').disabled = !ready || state !== 'playing';
}
$('#nbSolve').addEventListener('click', () => {
  if (state !== 'playing' || mode !== 'deduccion') return;
  const n = levelCfg.n;
  attempts++;
  let ok = 0;
  for (let i = 0; i < n; i++) { const k = dpal.find((kk) => nb.marks[i][kk] === 'si'); if (k != null && new THREE.Color(DPAL[k][1]).equals(hidden[i])) ok++; }
  if (ok === n) {
    balls.forEach((x) => { x.userData.goal.copy(hidden[x.userData.i]); });
    $('#notebook').hidden = true;
    updateStats();
    return onWin(balls[targetPair[0]], balls[targetPair[1]]);
  }
  nb.log.unshift({ ok });
  sfx.mixBad();
  showToast(null, ok + ' de ' + n + ' bien', 'Revisa tus marcas · movimiento ' + attempts + ' (par ' + par + ')', 2400);
  paintNotebook(); updateStats();
});

function addToAlbum() {
  const k = colorBin(targetColor);
  const isNew = !album[k];
  const rareNew = rare && !album['r' + k];
  album[k] = album[k] || todayKey();
  if (rare) album['r' + k] = album['r' + k] || todayKey();
  store.set('album', album);
  const completedNow = isNew && albumComplete();
  return { k, isNew, rareNew, completedNow };
}
function foundHTML(info) {
  const [name, fact] = COLORS[info.k];
  return '<div class="found"><div class="orb' + (rare ? ' rare' : '') + '" style="--c:' + hexOf(targetColor) + '"></div><div><strong>' + name + (rare ? ' brillante' : '') +
    ((info.isNew || info.rareNew) ? '<span class="badge">¡Nuevo en tu álbum!</span>' : '') + '</strong><p>' + fact + '</p></div></div>';
}

function onWin(a, partner) {
  state = 'won'; winTime = performance.now();
  // Memoria: victorias de cada uno y de la pareja
  const names = [a, partner].filter((x) => x && !x.userData.sombra).map((x) => x.userData.char.name);
  names.forEach((nm) => addBond(nm, 0, 1));
  let pairCount = 0;
  if (names.length === 2) { const pk = names.slice().sort().join('-'); pairWins[pk] = (pairWins[pk] || 0) + 1; pairCount = pairWins[pk]; saveCharData(); }
  const winners = [a, partner].filter(Boolean);
  winners.forEach((x) => {
    const nm = x.userData.char.name, f = x.userData.face.userData;
    if (nm === 'Tito') { f.proud = true; x.userData.proud = true; }
    if (nm === 'Tina') f.awake = true;
    if (nm === 'Lolo') {
      const withMimi = names.includes('Mimi');
      f.anger = withMimi || loloStage() === 2 ? 0 : [1, 0.55, 0.12][loloStage()];
      x.userData.winMood = withMimi || loloStage() === 2 ? 1 : [0.5, 0.8, 1][loloStage()];
      if ((withMimi || loloStage() === 2) && !flags.loloSmiled) { flags.loloSmiled = true; saveCharData(); }
    }
  });
  hideToast();
  launchConfetti();
  if (mode === 'respiro') { respiroNext(); return; }
  if (rare) { a.material.metalness = 0.75; a.material.roughness = 0.12; }
  const info = addToAlbum();
  let stars = 0, bonus = 0, under = 0, helpBonus = 0, memBonus = 0, unlocked = [];
  const windDone = (wind.gusts || 0) > 0;
  if (mode === 'duo') {
    scores[turn]++;
  } else if (scored()) {
    // Eficiencia, no velocidad: las estrellas dependen de las mezclas frente al par
    const diff = attempts - par;
    stars = diff <= 0 ? 3 : diff <= 2 ? 2 : 1;
    under = diff < 0 ? 1 : 0;
    helpBonus = mode === 'deduccion' ? 0 : HINTS[hint()].bonus;
    // Racha: niveles seguidos con 3 estrellas dan una estrella extra (no en modo tranquilo)
    streak = stars === 3 && !calm() ? streak + 1 : 0;
    if (streak >= 2) bonus = 1;
    musicPitch = streak >= 2 ? STREAK_PITCH : 1;
    memBonus = windDone && !wind.repeat && mode === 'aventura' ? 1 : 0;
    const before = lifetime, got = stars + under + helpBonus + bonus + memBonus;
    sessionStars += got;
    lifetime += got; store.set('lifetime', lifetime);
    unlocked = STAR_PRIZES.filter((p) => p.stars > before && p.stars <= lifetime);
    fails = 0;
    const rec = records[mode] || { level: 0 };
    if (level > rec.level || (level === maxLevel() && !rec.done)) { records[mode] = { level: Math.max(level, rec.level), done: rec.done || level === maxLevel() }; store.set('records', records); }
    if (level >= maxLevel()) clearGame(mode); else saveGame(level + 1);
  }
  if (mode === 'diario') {
    daily = { date: todayKey(), done: true, won: true, tries: attempts, marks: dailyMarks.slice(), hex: hexOf(targetColor), k: info.k, rare };
    store.set('daily', daily);
    recordDaily(true, attempts);
  }
  updateStats();
  sfx.win(); // después de calcular la racha, para que la firma suene en el mismo tono que la música
  setTimeout(() => {
    balls.forEach((x) => { if (x !== a || mode === 'deduccion') { x.userData.goal.copy(mode === 'pintor' ? current[x.userData.i] : hidden[x.userData.i]); x.userData.bump = 0.6; } });
  }, 900);
  setTimeout(() => {
    const btn = $('#nextBtn');
    $('#shareBtn').hidden = true; $('#endMenuBtn').hidden = false;
    let body = foundHTML(info);
    body += quoteHTML(a, partner);
    const memo = memoryLine(names, pairCount);
    if (memo) body += '<div class="memo">' + memo + '</div>';
    const cl = compLineWin(names);
    if (cl) body += cl;
    const notes = pendingNotes.splice(0);
    if (mode === 'aventura' && level === CH1_END && !flags.sombraJoined) notes.push('Alguien quiere hablar contigo…');
    if (under) notes.push('¡Bajo par! Lo has resuelto con menos mezclas de las previstas: +1 estrella.');
    if (helpBonus) notes.push('Jugando con ayuda «' + HINTS[hint()].name + '»: +' + helpBonus + (helpBonus === 1 ? ' estrella.' : ' estrellas.'));
    if (bonus) notes.push('¡Racha de ' + streak + ' niveles con 3 estrellas! +1 estrella extra.');
    if (memBonus) notes.push('¡Buena memoria! Después del viento no has repetido ninguna mezcla: +1 estrella.');
    else if (windDone && mode === 'aventura') notes.push('El viento te ha hecho repetir alguna mezcla. La próxima vez, a por la estrella de memoria.');
    kikoNotes(notes);
    unlocked.forEach((p) => notes.push('¡Has desbloqueado: ' + p.name + '! Búscalo en Colección.'));
    if (info.completedNow) notes.unshift('¡Has completado el álbum con los 36 colores! Pulsa «Ver la fiesta».');
    if (mode === 'duo') {
      $('#endTitle').textContent = '¡Gana el Jugador ' + (turn + 1) + '!';
      $('#endStars').innerHTML = '';
      $('#endText').textContent = 'Jugador 1: ' + scores[0] + ' · Jugador 2: ' + scores[1];
      btn.textContent = 'Otra ronda'; btn.dataset.action = 'round';
      turn = 1 - turn;
    } else if (mode === 'diario') {
      renderDaily(body + (info.completedNow ? '<div class="notes"><div class="note">¡Has completado el álbum! Ve a Colección y pulsa «Ver la fiesta».</div></div>' : ''));
      return;
    } else {
      const last = level >= maxLevel();
      const modeName = { aventura: 'la Aventura', pintor: 'la partida de Pintor', deduccion: 'la Deducción' }[mode];
      $('#endTitle').textContent = last ? '¡Has completado ' + modeName + '!' : mode === 'aventura' && level === CH1_END ? '¡Capítulo 1 completado!' : '¡Nivel ' + level + ' superado!';
      const extra = under + helpBonus + bonus + memBonus;
      $('#endStars').innerHTML = [0, 1, 2].map((k) => '<span class="' + (k < stars ? 'on' : '') + '">★</span>').join('') + '<span class="on">★</span>'.repeat(extra);
      $('#endStars').setAttribute('aria-label', (stars + extra) + ((stars + extra) === 1 ? ' estrella' : ' estrellas'));
      const diff = attempts - par;
      const unit = mode === 'deduccion' ? (attempts === 1 ? ' movimiento' : ' movimientos') : (attempts === 1 ? ' mezcla' : ' mezclas');
      $('#endText').textContent = attempts + unit + ' · par ' + par + ' · ' + (diff < 0 ? '¡bajo par!' : diff === 0 ? 'en par' : '+' + diff);
      if (last) {
        if (mode === 'aventura') notes.push('Toda la pandilla, Sombra incluida, quiere celebrarlo contigo.');
        notes.push('Has ganado ' + sessionStars + ' estrellas en total. ¡Un descanso bien merecido! Puedes volver a empezar, probar otro modo o el reto de hoy.');
        btn.textContent = 'Jugar de nuevo'; btn.dataset.action = 'restart';
      } else {
        if (noveltyFor(level + 1)) notes.push('Próximo nivel: ' + noveltyFor(level + 1));
        btn.textContent = 'Siguiente nivel'; btn.dataset.action = 'next';
      }
      if (unlocked.length) setTimeout(() => sfx.unlock(), 300);
    }
    $('#endBody').innerHTML = body + (notes.length ? '<div class="notes">' + notes.map((n) => '<div class="note">' + n + '</div>').join('') + '</div>' : '');
    if (info.completedNow) { btn.textContent = 'Ver la fiesta'; btn.dataset.action = 'party'; }
    else if (mode === 'aventura' && level === CH1_END && !flags.sombraJoined) { btn.textContent = 'Conocer a Sombra'; btn.dataset.action = 'sombra'; }
    else if (mode === 'aventura' && level >= MAX_LEVEL) { btn.textContent = 'Fiesta final'; btn.dataset.action = 'finale'; }
    $('#endBox').hidden = false;
    btn.focus();
  }, 2400);
}

function quoteHTML(a, partner) {
  const ch = a.userData.char, pn = partner && partner.userData.char;
  let who = ch, line = null;
  // 1) El torpe que brilla
  for (const x of [ch, pn]) if (x && PRATFALL[x.name]) { who = x; line = PRATFALL[x.name]; break; }
  // 2) Una pareja con historia
  const rel = pn && relOf(ch.name, pn.name);
  if (!line && rel) return '<div class="quote">' + rel.win + '</div>';
  // 3) Lolo según su arco
  if (!line && (ch.name === 'Lolo' || (pn && pn.name === 'Lolo'))) { who = ROSTER[1]; line = LOLO_SAY[loloStage()]; }
  if (!line) line = ch.say;
  if (!line) return '';
  return '<div class="quote">«' + line + '» <span>— ' + who.name + ', ' + who.kind + '</span></div>';
}
// Te recuerdan: frases según tu historia con ellos
function memoryLine(names, pairCount) {
  if (names.length === 2 && pairCount >= 2) return names[0] + ' y ' + names[1] + ': ¡otra vez juntos! Ya van ' + pairCount + ' victorias.';
  for (const nm of names) { const w = bonds[nm] ? bonds[nm].wins : 0; if ([5, 10, 20, 50, 100].includes(w)) return 'Ya van ' + w + ' victorias con ' + nm + '.'; }
  if (balls.some((b) => b.userData.char.name === 'Greta') && Math.random() < 0.35) {
    const top = Object.keys(bonds).filter((k) => k !== 'Greta').sort((x, y) => bonds[y].plays - bonds[x].plays)[0];
    if (top && bonds[top].plays >= 8) return 'Greta: «Últimamente usas mucho a ' + top + '… ¿tenéis algún secreto?»';
  }
  return null;
}
function compChar() { return allChars().find((c) => c.name === settings.comp) || null; }
function avatarHTML(ch, small, hat) {
  const dark = ch === SOMBRA;
  const h = '#' + new THREE.Color(hat != null ? hat : ch.hat).getHexString();
  return '<div class="avatar' + (small ? ' sm' : '') + (dark ? ' dark' : '') + '" style="--h:' + h + '" aria-hidden="true"><i></i><i></i><b></b>' + (hat != null || !small ? '<s></s>' : '') + '</div>';
}
function compBubble(text) {
  const c = compChar(); if (!c) return '';
  return '<div class="comp">' + avatarHTML(c, true, settings.compHat) + '<div class="bubble"><small>' + c.name + '</small>' + text + '</div></div>';
}
function compLineWin(names) {
  const c = compChar(); if (!c || !scored()) return '';
  const together = names.includes(c.name);
  const diff = attempts - par;
  let t = diff < 0 ? '¡Menos mezclas que el par! Así da gusto.' : diff === 0 ? '¡Justo en par! Muy bien pensado.' : '¡Lo hemos conseguido!';
  if (together) t = '¡Y lo hemos hecho juntos! ' + t;
  compComment = t;
  return compBubble(t);
}
function compLineLose() {
  const c = compChar(); if (!c) return '';
  const t = ['No pasa nada. ¿Probamos otra vez?', 'Casi. La próxima sale, ya verás.', 'Me lo he pasado bien igualmente.'][Math.floor(Math.random() * 3)];
  compComment = t;
  return compBubble(t);
}
function greetingText() {
  const c = compChar();
  if (!c) return null;
  if (compComment) return compComment;
  if (visitKind === 'first') return '¡Hola! Soy ' + c.name + '. ¡Vamos a mezclar!';
  if (visitKind === 'back') return '¡Qué bien verte otra vez! ¿Mezclamos?';
  return ['¿Otra partida? Yo me apunto.', 'Hoy estoy con ganas de mezclar.', 'Si quieres, probamos el reto de hoy.'][new Date().getMinutes() % 3];
}
function paintComp() {
  const box = $('#compBox');
  const c = compChar();
  if (!c) { box.innerHTML = '<div class="bubble"><small>Compañero</small>Elige uno en <b>Colección → Personajes</b>.</div>'; return; }
  box.innerHTML = avatarHTML(c, false, settings.compHat) + '<div class="bubble"><small>' + c.name + ', ' + c.kind + '</small>' + greetingText() + '</div>';
}

// ---------- El arco de Sombra ----------
function showSombraStory() {
  $('#endTitle').textContent = 'La historia de Sombra';
  $('#endStars').innerHTML = '';
  $('#endText').textContent = '';
  $('#shareBtn').hidden = true; $('#endMenuBtn').hidden = true;
  $('#endBody').innerHTML = '<div class="comp" style="justify-content:center">' + avatarHTML(SOMBRA, false) + '</div><div class="story">' +
    '<p>Hace mucho tiempo, Sombra era una bola como las demás. Un día le salió una mezcla tan oscura que todos se apartaron, y él se quedó solo en el borde de la mesa.</p>' +
    '<p>Pasó tanto tiempo sin que nadie se mezclara con él que olvidó de qué color era. No oscurecía las mezclas por maldad: era la tristeza de estar solo, que se le pegaba a todo.</p>' +
    '<p>Pero te ha visto jugar con todos, sin dejar a nadie fuera. Y por primera vez en mucho tiempo, se ha atrevido a preguntar:</p>' +
    '<p><b>«¿Puedo jugar con vosotros?»</b></p></div>';
  const btn = $('#nextBtn'); btn.textContent = '¡Claro que sí!'; btn.dataset.action = 'welcome';
  $('#endBox').hidden = false; btn.focus();
}
function welcomeSombra() {
  flags.sombraJoined = true; saveCharData();
  motif('album');
  compComment = null;
  openMenu();
  showRel('<b>¡Sombra se ha unido al grupo!</b> Ya tiene su ficha y juega como uno más.');
}

function onLose(why) {
  state = 'lost'; winTime = performance.now();
  $('#kikoBtn').hidden = true;
  enMano.forEach((x) => { x.userData.dragPos = null; }); enMano.clear();
  if (drag) { drag.userData.dragPos = null; drag = null; over = null; }
  sfx.lose();
  hideToast();
  balls.forEach((x) => { x.userData.goal.copy(hidden[x.userData.i]); });
  if (mode === 'aventura' || mode === 'pintor') { fails = lastFailLevel === level ? fails + 1 : 1; lastFailLevel = level; streak = 0; musicPitch = 1; }
  if (mode === 'diario') {
    daily = { date: todayKey(), done: true, won: false, tries: attempts, marks: dailyMarks.slice(), hex: hexOf(targetColor), k: colorBin(targetColor), rare };
    store.set('daily', daily);
    recordDaily(false, attempts);
  }
  const pairNames = balls[targetPair[0]].userData.char.name + ' y ' + balls[targetPair[1]].userData.char.name;
  setTimeout(() => {
    $('#shareBtn').hidden = true; $('#endMenuBtn').hidden = false;
    if (mode === 'diario') { renderDaily('<p>La pareja correcta era ' + pairNames + '. Mañana hay un color nuevo.</p>'); return; }
    $('#endTitle').textContent = '¡Se acabó el tiempo!';
    $('#endStars').innerHTML = '';
    $('#endText').textContent = 'Nivel ' + level + ' · ' + attempts + (attempts === 1 ? ' intento' : ' intentos');
    let body = '<p>' + (mode === 'pintor' ? 'Ahora ves el color secreto de cada bola.' : 'La pareja correcta era ' + pairNames + '.') + ' Prueba otra vez con colores nuevos.</p>';
    const cmp = compLineLose(); if (cmp) body += cmp;
    const ln = pendingNotes.splice(0);
    kikoNotes(ln);
    if (fails >= 2) ln.push('El siguiente intento irá más despacio y con más tiempo. También puedes activar el modo tranquilo en el menú.');
    if (ln.length) body += '<div class="notes">' + ln.map((n) => '<div class="note">' + n + '</div>').join('') + '</div>';
    $('#endBody').innerHTML = body;
    const btn = $('#nextBtn');
    btn.textContent = 'Reintentar nivel'; btn.dataset.action = 'retry';
    $('#endBox').hidden = false;
    btn.focus();
  }, 1400);
}

// ---------- Reto diario ----------
function shareText() {
  return 'Mezcla Oculta · Reto del ' + todayLabel() + '\n' + daily.marks.join(' ') + '\n' + (daily.won ? daily.tries : 'X') + '/' + DAILY_TRIES + ' mezclas';
}
function recordDaily(won, tries) {
  dstats.played++;
  if (won) { dstats.won++; dstats.dist[tries] = (dstats.dist[tries] || 0) + 1; dstats.best = dstats.best ? Math.min(dstats.best, tries) : tries; }
  else dstats.dist.X = (dstats.dist.X || 0) + 1;
  store.set('dstats', dstats);
}
function statsHTML() {
  if (!dstats.played) return '';
  const keys = [1, 2, 3, 4, 5, 6, 'X'];
  const maxV = Math.max(1, ...keys.map((k) => dstats.dist[k] || 0));
  const today = daily && daily.date === todayKey() ? (daily.won ? daily.tries : 'X') : null;
  return '<div class="statsrow"><div><b>' + dstats.played + '</b><span>jugados</span></div><div><b>' + Math.round(100 * dstats.won / dstats.played) + '%</b><span>ganados</span></div><div><b>' + (dstats.best || '–') + '</b><span>mejor resultado</span></div></div>' +
    '<div class="dist" aria-label="Cuántas mezclas sueles necesitar">' + keys.map((k) => { const v = dstats.dist[k] || 0; return '<div><span>' + k + '</span><i class="' + (String(k) === String(today) ? 'today' : '') + '" style="width:' + Math.max(8, Math.round(100 * v / maxV)) + '%">' + v + '</i></div>'; }).join('') + '</div>';
}
function renderDaily(extra) {
  $('#endTitle').textContent = daily.won ? '¡Reto de hoy conseguido!' : 'Hoy no ha podido ser';
  $('#endStars').innerHTML = '';
  $('#endText').textContent = (daily.won ? daily.tries : 'X') + '/' + DAILY_TRIES + ' mezclas';
  const txt = shareText();
  $('#endBody').innerHTML = (extra || '') + '<textarea class="share" id="shareTxt" rows="3" readonly aria-label="Resultado para compartir">' + txt + '</textarea>' + statsHTML() + '<p>Vuelve mañana para un color nuevo. Si un día no juegas, no pierdes nada.</p>';
  $('#shareBtn').hidden = false;
  $('#endMenuBtn').hidden = true;
  $('#shareBtn').textContent = 'Copiar resultado';
  const btn = $('#nextBtn');
  btn.textContent = 'Ir al menú'; btn.dataset.action = 'menu';
  $('#endBox').hidden = false;
  btn.focus();
}
function showDailyResult() {
  $('#intro').hidden = true;
  state = 'won';
  const c = new THREE.Color(daily.hex);
  const extra = '<div class="found"><div class="orb' + (daily.rare ? ' rare' : '') + '" style="--c:' + daily.hex + '"></div><div><strong>' + COLORS[daily.k][0] + (daily.rare ? ' brillante' : '') + '</strong><p>' + COLORS[daily.k][1] + '</p></div></div>';
  targetColor = c;
  renderDaily(extra);
}
$('#shareBtn').addEventListener('click', () => {
  const txt = shareText(), ta = $('#shareTxt');
  const done = () => { $('#shareBtn').textContent = 'Copiado'; };
  const fallback = () => { if (ta) { ta.focus(); ta.select(); } $('#shareBtn').textContent = 'Selecciona y copia el texto'; };
  try { clip(txt).then(done, fallback); } catch (e) { fallback(); }
});

// ---------- Confeti ----------
const CONF_MAX = 420;
const confMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.14, 0.03), new THREE.MeshStandardMaterial({ roughness: 0.5 }), CONF_MAX);
confMesh.setColorAt(0, new THREE.Color(1, 1, 1));
confMesh.count = 0; confMesh.frustumCulled = false; scene.add(confMesh);
const confObj = new THREE.Object3D();
function launchConfetti() {
  const palette = hidden.filter((c) => c !== SOMBRA_COLOR && dist(c, SOMBRA_COLOR) > 30).concat([targetColor, targetColor, targetColor]);
  for (let k = 0; k < 110 && confetti.length < CONF_MAX; k++) {
    const ang = Math.random() * Math.PI * 2, sp = 2 + Math.random() * 4;
    confetti.push({
      p: new THREE.Vector3((Math.random() - 0.5) * 0.6, CR * 2 + 0.2, (Math.random() - 0.5) * 0.6), r: new THREE.Vector3(), c: palette[k % palette.length].clone(),
      v: new THREE.Vector3(Math.cos(ang) * sp, 6 + Math.random() * 5, Math.sin(ang) * sp), w: new THREE.Vector3(Math.random() * 10, Math.random() * 10, Math.random() * 10), life: 3.5 + Math.random()
    });
  }
}
function updateConfetti(dt) {
  confetti = confetti.filter((u) => (u.life -= dt) > 0);
  confMesh.count = confetti.length;
  if (!confetti.length) return;
  confetti.forEach((u, k) => {
    u.v.y -= 12 * dt;
    u.v.multiplyScalar(1 - 0.6 * dt);
    u.p.addScaledVector(u.v, dt);
    if (u.p.y < 0.03) { u.p.y = 0.03; u.v.y *= -0.3; u.v.x *= 0.6; u.v.z *= 0.6; u.w.multiplyScalar(0.5); }
    u.r.addScaledVector(u.w, dt);
    confObj.position.copy(u.p); confObj.rotation.set(u.r.x, u.r.y, u.r.z); confObj.updateMatrix();
    confMesh.setMatrixAt(k, confObj.matrix); confMesh.setColorAt(k, u.c);
  });
  confMesh.instanceMatrix.needsUpdate = true; confMesh.instanceColor.needsUpdate = true;
}

// =====================================================================
// Arrastrar con el ratón (o el dedo)
// =====================================================================
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hit = new THREE.Vector3(), offset = new THREE.Vector3();
const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(R + LIFT));
let drag = null, over = null, lastOver = null, hoverBall = null, downAt = null;
function aim(e) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
}
canvas.addEventListener('pointerdown', (e) => {
  if (state !== 'playing' || vr.on) return;
  aim(e);
  const h = ray.intersectObjects(balls)[0];
  if (!h) return;
  drag = h.object;
  downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
  lastOver = null;
  sfx.pick();
  try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  offset.set(0, 0, 0);
  if (ray.ray.intersectPlane(plane, hit)) offset.copy(drag.position).sub(hit).setY(0);
  drag.userData.dragPos = drag.position.clone().setY(R + LIFT);
  canvas.style.cursor = 'grabbing';
});
canvas.addEventListener('pointermove', (e) => {
  if (vr.on) return;
  aim(e);
  if (!drag) {
    hoverBall = state === 'playing' ? (ray.intersectObjects(balls)[0] || {}).object || null : null;
    canvas.style.cursor = hoverBall ? 'grab' : 'default';
    return;
  }
  if (!ray.ray.intersectPlane(plane, hit)) return;
  hit.add(offset);
  const len = Math.hypot(hit.x, hit.z);
  if (len > 8) { hit.x *= 8 / len; hit.z *= 8 / len; }
  drag.userData.dragPos.set(hit.x, R + LIFT, hit.z);
  over = null;
  let best = R * 2.3;
  balls.forEach((b) => {
    if (b === drag) return;
    const d = Math.hypot(b.position.x - hit.x, b.position.z - hit.z);
    if (d < best) { best = d; over = b; }
  });
  avisarCerca();
});
function avisarCerca() {
  if (over && over !== lastOver) {
    if (!facesOn()) sfx.hover();
    else { const r = reaction(drag.userData.i, over.userData.i); if (r.wow) sfx.wow(); else if (r.good) sfx.happy(); else sfx.sad(); }
  }
  lastOver = over;
}
function release(e) {
  if (!drag) return;
  const a = drag, b = over;
  const tap = downAt && e && e.type === 'pointerup' && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 10 && performance.now() - downAt.t < 450;
  a.userData.dragPos = null;
  drag = null; over = null; lastOver = null;
  canvas.style.cursor = 'default';
  if (b && state === 'playing') combine(a, b);
  else if (tap && a.userData.char === ROSTER[10] && kikoOn()) kikoAsk();
  else sfx.drop();
}
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);
canvas.addEventListener('pointerleave', () => { hoverBall = null; });

// ---------- Coger con las manos en VR (posiciones en unidades de la mesa) ----------
// «drag» es la bola que manda en el juego: la última que se coge. La otra mano puede sujetar otra.
const enMano = new Set();
function vrCoger(b, pos) {
  if (state !== 'playing' || enMano.has(b)) return false;
  enMano.add(b); drag = b; lastOver = null;
  b.userData.dragPos = pos.clone(); b.userData.holdUntil = 0; b.userData.lista = false; b.userData.desde = pos.clone();
  sfx.pick();
  return true;
}
// Al soltar una bola cerca de otra se mezclan, como en la pantalla. Devuelve si ha habido mezcla.
function vrSoltar(b, toque, cancelar) {
  if (!enMano.has(b)) return false;
  const a = drag, c = over;
  if (c && !toque && !cancelar && state === 'playing' && (b === a || b === c)) {
    enMano.forEach((x) => { x.userData.dragPos = null; });
    enMano.clear(); drag = null; over = null; lastOver = null;
    combine(a, c);
    vr.mezclado?.(a, c, state === 'won' || a.userData.react?.type === 'win', a.userData.react?.pending);
    return true;
  }
  enMano.delete(b); b.userData.dragPos = null;
  if (a === b) drag = [...enMano][0] || null;
  over = null; lastOver = null;
  if (state !== 'playing') return false;
  if (toque && b.userData.char === ROSTER[10] && kikoOn()) kikoAsk(); else sfx.drop();
  return false;
}
// Al acercar una bola a otra suena el aviso y ponen cara, desde unos 8 cm; hasta que no se suelta no pasa nada más
const AVISO = R * 3.6, TOPE = R * 2.03, sep = new THREE.Vector3();
function vrJuntar(llegando) {
  const antes = over;
  over = null;
  if (!drag || state !== 'playing') return;
  const u = drag.userData, p = u.dragPos;
  if (!u.lista) { // recién cogida: que no cuente la vecina que ya tenía al lado
    if (llegando || p.distanceTo(u.desde) < R * 1.2) return;
    u.lista = true;
  }
  let best = Infinity, cerca = null;
  balls.forEach((b) => {
    if (b === drag) return;
    const d = b.position.distanceTo(p) - (b === antes ? R * 0.3 : 0); // sin saltar de una a otra por un temblor
    if (d < best) { best = d; cerca = b; }
  });
  if (best > AVISO) { lastOver = null; return; }
  over = cerca; avisarCerca();
  // Son de cristal: se tocan, pero no se atraviesan
  sep.copy(p).sub(cerca.position); const l = sep.length();
  if (l < TOPE) { if (l < 0.01) sep.set(0, 1, 0); p.copy(cerca.position).add(sep.setLength(TOPE)); }
}

// ---------- Tamaño ----------
function resize() {
  if (vr.on) return;
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  const outer = balls.length ? Math.max.apply(null, balls.map((b) => b.userData.rad)) : 2.7;
  const spread = outer + 1.2;
  const fit = camera.aspect >= 1 ? 1 : Math.pow(1 / camera.aspect, 0.9);
  let d = (spread * 2.55 + 1.5) * fit;
  if (h < 520) d *= 1.3; // móvil en horizontal: más espacio para la barra de arriba
  // En Deducción, con pantalla ancha, la mesa se corre a la izquierda para dejar sitio al cuaderno
  const shift = mode === 'deduccion' && w > 760 ? Math.min(2.6, spread * 0.55) : 0;
  camera.position.set(shift, d * 0.78, d * 0.62);
  camera.lookAt(shift, 0, 0);
  camera.updateProjectionMatrix();
  cabeza.copy(camera.position);
}
window.addEventListener('resize', resize);

// ---------- Nombres fijos en Deducción ----------
const lproj = new THREE.Vector3();
function paintLabels() {
  const r = canvas.getBoundingClientRect();
  balls.forEach((b) => {
    const l = b.userData.label; if (!l) return;
    lproj.copy(b.position); lproj.y += R * b.scale.y + 0.22; lproj.project(camera);
    l.style.left = (r.left + (lproj.x + 1) / 2 * r.width).toFixed(1) + 'px';
    l.style.top = (r.top + (1 - lproj.y) / 2 * r.height).toFixed(1) + 'px';
    l.hidden = state === 'intro';
  });
}

// ---------- Etiqueta con el nombre ----------
const tag = $('#nametag'), proj = new THREE.Vector3();
function paintNameTag() {
  const who = drag || hoverBall;
  if (!who || state !== 'playing' || (mode === 'deduccion' && !(drag && over))) { tag.hidden = true; return; }
  proj.copy(who.position); proj.y += R * who.scale.y + (who.userData.hat.visible ? 0.75 : 0.25);
  proj.project(camera);
  const r = canvas.getBoundingClientRect();
  tag.style.left = (r.left + (proj.x + 1) / 2 * r.width).toFixed(1) + 'px';
  tag.style.top = (r.top + (1 - proj.y) / 2 * r.height).toFixed(1) + 'px';
  const text = drag && over ? drag.userData.char.name + ' <b>+</b> ' + over.userData.char.name : who.userData.char.name + ' <small>· ' + who.userData.char.kind + '</small>';
  if (tag.innerHTML !== text) tag.innerHTML = text;
  tag.hidden = false;
}

// =====================================================================
// Bucle principal
// =====================================================================
const tmp = new THREE.Vector3(), away = new THREE.Vector3();
let last = performance.now();
function frame(now, cuadro) {
  vr.antes?.(now, cuadro);
  if (vr.on) scene.worldToLocal(cabezaMesa.copy(cabeza));
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  if (mode === 'aventura' && levelCfg.flip && state === 'playing') {
    if (t > flipAt) { flipAt = t + 7 + Math.random() * 4; spinDirGoal = -spinDirGoal; if (!reduceMotion) sfx.turn(); }
  } else spinDirGoal = 1;
  spinDir += (spinDirGoal - spinDir) * Math.min(1, dt * 1.4);
  spin += dt * spinSpeed * spinDir * (breath.on ? 0.35 : 1);

  if (state === 'playing' && timeLimit) {
    timeLeft -= dt;
    const s = Math.ceil(timeLeft);
    if (s !== lastSecShown) { if (s <= 5 && s > 0) sfx.tick(); lastSecShown = s; }
    paintTimer();
    if (timeLeft <= 0) { timeLeft = 0; paintTimer(); onLose('time'); }
  }

  const look = drag ? drag.position : null;
  const sinceEnd = (now - winTime) / 1000;
  let cy = CR + (reduceMotion ? 0 : Math.abs(Math.sin(t * 1.2)) * 0.06);
  if (state === 'party') {
    if (!reduceMotion) cy += Math.abs(Math.sin(t * 5)) * 0.7;
    centerMat.color.setHSL((t * 0.15) % 1, 0.8, 0.55); centerMat.emissive.copy(centerMat.color).multiplyScalar(0.2);
    centerGlow.material.color.copy(centerMat.color);
    if (t > partyNext) { launchConfetti(); partyNext = t + (reduceMotion ? 6 : 1.6); }
  }
  const bs = updateBreath(t);
  respiroCheck(t);
  if (breath.on) cy = CR * bs; // la bola crece hacia arriba, sin hundirse en la mesa
  centerBall.scale.setScalar(bs); centerGlow.scale.setScalar(bs);
  centerBall.position.y = cy;
  let centerMood = 0.8, centerWow = 0;
  if (state === 'lost') centerMood = -1;
  else if (drag && over && facesOn()) { const r = reaction(drag.userData.i, over.userData.i); centerMood = r.mood; centerWow = r.wow; }
  const cf = centerFace.userData;
  cf.moodNow += (centerMood - cf.moodNow) * Math.min(1, dt * 8);
  cf.wowNow += (centerWow - cf.wowNow) * Math.min(1, dt * 8);
  cf.ov = breath.on ? { closed: 0.9 } : null;
  animateFace(centerFace, t, cf.moodNow, cf.wowNow, breath.on ? null : look);

  const windPush = updateWind(t);
  idleTick(t);
  const sombraDrag = drag && drag.userData.sombra ? drag : null;
  balls.forEach((b) => {
    const u = b.userData;
    u.home.set(Math.cos(u.ang + u.dir * spin) * u.rad, R, Math.sin(u.ang + u.dir * spin) * u.rad);
    // Rufo el tímido se aparta cuando le acercas otra bola
    if (u.shy) {
      // Arco de Rufo: con la confianza se aparta menos y al final se acerca él solo.
      // Si llevas a Bruno, no se aparta: Bruno le protege.
      let want = 0;
      if (drag && drag !== b) {
        const d = Math.hypot(drag.position.x - u.home.x, drag.position.z - u.home.z);
        const stage = rufoStage(), withBruno = drag.userData.char.name === 'Bruno' || drag.userData.sombra;
        if (d < 2.6 && withBruno && !drag.userData.sombra && !u.metBruno) { u.metBruno = true; meetRel(drag, b); }
        if (d < 2.6 && !withBruno) {
          const f = [0.75, 0.45, 0.2, 0][stage];
          if (f > 0) {
            want = (2.6 - d) * f;
            away.set(u.home.x - drag.position.x, 0, u.home.z - drag.position.z).normalize().multiplyScalar(want);
            if (!u.fleeing) { u.fleeing = true; sfx.shy(); }
          } else if (d > 1.35) {
            want = Math.min(0.9, (2.6 - d) * 0.5);
            away.set(drag.position.x - u.home.x, 0, drag.position.z - u.home.z).normalize().multiplyScalar(want);
            if (!u.approaching) {
              u.approaching = true; sfx.happy();
              if (!flags.rufoApproached) { flags.rufoApproached = true; saveCharData(); showRel('<b>¡Rufo se ha acercado él solo!</b> Ya confía en ti.'); }
            }
          }
        }
      }
      if (!want) { away.set(0, 0, 0); u.fleeing = false; u.approaching = false; }
      u.push.lerp(away, Math.min(1, dt * 4));
      u.home.add(u.push);
      const hs = Math.hypot(u.home.x, u.home.z);
      if (hs > borde()) { u.home.x *= borde() / hs; u.home.z *= borde() / hs; }
    } else if (!u.sombra) {
      // Cuando llevas a Sombra, los demás se apartan un poco. Solo Rufo se queda.
      away.set(0, 0, 0);
      if (sombraDrag && b !== drag && u.char.name !== 'Rufo') {
        const d = Math.hypot(drag.position.x - u.home.x, drag.position.z - u.home.z);
        if (d < 2.4 && d > 0.01) away.set(u.home.x - drag.position.x, 0, u.home.z - drag.position.z).normalize().multiplyScalar((2.4 - d) * 0.22);
      }
      u.push.lerp(away, Math.min(1, dt * 4));
      u.home.add(u.push);
      const hl = Math.hypot(u.home.x, u.home.z);
      if (hl > borde()) { u.home.x *= borde() / hl; u.home.z *= borde() / hl; }
    }
    if (vr.on) { u.casaX = u.home.x; u.casaZ = u.home.z; u.home.y = R + PATAS; if (u.patas) { u.home.x += u.patas.x; u.home.z += u.patas.z; } }
    tmp.copy(u.dragPos || (u.holdUntil > t ? u.holdPos : u.home));
    if (!u.dragPos && !reduceMotion) tmp.y += Math.sin(t * 1.6 + u.phase) * 0.04;
    if (state === 'won' && !reduceMotion) tmp.y += Math.abs(Math.sin(sinceEnd * 4 + u.phase)) * (u.proud ? 1.3 : 0.45) * Math.max(0, 1 - sinceEnd / (u.proud ? 6 : 4));
    if (state === 'party' && !reduceMotion) tmp.y += Math.abs(Math.sin(t * 4 + u.phase)) * 0.6;
    const P = reactPose(u, t);
    let G = gestPose(b, t);
    if (breath.on) G = Object.assign({}, G, { face: Object.assign({}, G.face || {}, { closed: 0.85, look: null }) }); // la pandilla respira contigo con los ojos cerrados
    if (vr.on && u.dragPos) u.basePos.copy(tmp); else u.basePos.lerp(tmp, 1 - Math.pow(0.0008, dt)); // en la mano, sin retraso
    b.position.copy(u.basePos); b.position.x += P.dx + G.dx; b.position.y += P.dy + G.dy; b.position.z += G.dz;
    if (windPush && !reduceMotion && !u.dragPos) { b.position.x += windPush * (0.16 + 0.06 * Math.sin(t * 7 + u.phase)); b.rotation.z = -windPush * 0.12; }
    let side = 0;
    if (u.talk) {
      const e2 = t - u.talk.t0;
      if (t > u.talk.until) u.talk = null;
      else if (u.talk.lie) { side = Math.sin(e2 * 5) >= 0 ? 1 : -1; if (!reduceMotion) b.position.x += 0.035 * Math.sin(e2 * 22); }
      else if (!reduceMotion && e2 < 1.2) b.position.y += 0.09 * Math.abs(Math.sin(e2 * Math.PI * 2.5));
    }
    u.face.userData.side = side;
    u.col.lerp(u.goal, 1 - Math.pow(0.004, dt));
    b.material.color.copy(u.col);
    u.bump = Math.max(0, u.bump - dt * 2.5);
    const s = 1 + (b === over ? 0.1 : 0) + (b === drag ? 0.06 : 0) + Math.sin(u.bump * Math.PI) * 0.12;
    u.sBase = THREE.MathUtils.lerp(u.sBase, s, 0.25);
    b.scale.set(u.sBase * P.sx * G.sx, u.sBase * P.sy * G.sy, u.sBase * P.sx * G.sx);
    b.rotation.y = P.rotY; b.rotation.z = P.tilt + G.tilt + (windPush && !reduceMotion ? -windPush * 0.12 : 0);
    b.material.emissive.setScalar(Math.max(b === over ? 0.12 : 0, P.flash * 0.5, G.glow));
    if (vr.on && u.patas) { b.position.y += u.patas.bote; b.rotation.z += u.patas.ladeo; }
    const fu = u.face.userData; fu.spin = P.rotY; fu.yawn = P.yawn; fu.blush = P.blush; fu.ov = G.face;

    let goalMood = u.base != null ? u.base : 0.6, goalWow = 0;
    if (state === 'won' || state === 'party') goalMood = u.sombra ? 0.2 : (u.winMood != null ? u.winMood : 1);
    else if (state === 'lost') goalMood = -1;
    else if (vr.on && u.patas?.corre && u.patas.huye) { goalMood = 0.6; goalWow = u.char.name === 'Coco' || u.char.name === 'Kiko' ? 0 : 0.9; }
    else if (u.shy && u.fleeing && rufoStage() < 2) { goalMood = 0.2; goalWow = 0.8; }
    else if (u.shy && u.approaching) { goalMood = 1; }
    else if (facesOn() && drag && over && (b === drag || b === over)) { const r = reaction(drag.userData.i, over.userData.i); goalMood = r.mood; goalWow = r.wow; }
    else if (t < u.moodHold) { goalMood = u.moodHeld; goalWow = u.wowHeld; }
    u.moodNow += (goalMood - u.moodNow) * Math.min(1, dt * 9);
    u.wowNow += (goalWow - u.wowNow) * Math.min(1, dt * 9);
    animateFace(u.face, t, u.moodNow, u.wowNow, b === drag ? null : look);
  });

  updateConfetti(dt);
  updateDeco(dt, t);
  updateXmas(dt, t);
  balls.forEach((b) => { if (b.userData.star && b.userData.star.visible) b.userData.star.rotation.y = t * 1.2; });
  if (!vr.on) {
    paintNameTag();
    if (bubbleList.length) paintBubbles();
    if (mode === 'deduccion') paintLabels();
  } else for (let k = bubbleList.length - 1; k >= 0; k--) if (now > bubbleList[k].until || !bubbleList[k].ball.parent) { bubbleList[k].el.remove(); bubbleList.splice(k, 1); }
  vr.despues?.(dt, t);
  renderer.render(escena, camera);
}

// ---------- Integración con la app de Android (si existe) ----------
function clip(t) {
  if (window.AndroidBridge && AndroidBridge.copy) { AndroidBridge.copy(t); return Promise.resolve(); }
  return navigator.clipboard.writeText(t);
}
// El sonido se pausa al salir de la página o de la app
document.addEventListener('visibilitychange', () => { if (!actx || vr.on) return; if (document.hidden) actx.suspend(); else actx.resume(); });
window.__appPause = () => { if (actx) actx.suspend(); };
window.__appResume = () => { if (actx && (soundOn || musicOn)) actx.resume(); };
// Botón «atrás» del móvil: vuelve al menú; desde el menú, sale
window.__appBack = () => {
  if (!$('#helpBox').hidden) { $('#helpBox').hidden = true; return 'menu'; }
  if (breath.on) { endBreath(); return 'menu'; }
  if (!$('#collBox').hidden) { $('#collBox').hidden = true; $('#intro').hidden = false; paintIntro(); return 'menu'; }
  if (state === 'intro') return 'exit';
  openMenu(); return 'menu';
};

paintToggles();
applyTheme(isUnlocked(settings.table) ? settings.table : 'clasica');
let newChapter = false;
if (!flags.ch2) {
  const ra = records.aventura;
  if (ra && ra.level >= CH1_END) {
    if (ra.done) { ra.done = false; store.set('records', records); }
    if (!savedGame('aventura')) { resume.aventura = { level: CH1_END + 1, stars: 0, streak: 0, at: todayKey() }; store.set('resume', resume); }
    newChapter = true;
  }
  flags.ch2 = true; saveCharData();
}
refreshXmas();
prepareMode('aventura');
if (newChapter) setTimeout(() => showRel('<b>¡Novedad!</b> La Aventura tiene 10 niveles más. Sigues en el nivel 11.'), 800);
paintIntro();
resize();
// Pasar la mesa del modo pantalla al modo VR y al revés
function vrCambiar(on) {
  if (drag && !on) enMano.clear();
  vr.on = on; drag = null; over = null; hoverBall = null;
  balls.forEach((b) => {
    b.userData.dragPos = null;
    const { color, roughness, metalness } = b.material; b.material.dispose();
    b.material = new THREE.MeshStandardMaterial({ color, roughness: on ? roughness : b.userData.sombra ? 0.4 : 0.26, metalness });
    if (on) vr.cristal?.(b.material);
  });
  document.documentElement.classList.toggle('vr', on);
  key.castShadow = !on;
  table.scale.setScalar(on ? VR_MESA / 9 : 1); edge.scale.copy(table.scale);
  escena.fog.near = on ? 60 : 22; escena.fog.far = on ? 90 : 48;
  if (snow) { scene.remove(snow, lights); snow.geometry.dispose(); snow.material.dispose(); snow = null; lights = null; }
  refreshXmas();
  applyTheme(isUnlocked(settings.table) ? settings.table : 'clasica');
  $('#nametag').hidden = true;
  if (!on) { scene.position.set(0, 0, 0); scene.rotation.set(0, 0, 0); scene.scale.setScalar(1); resize(); }
}

renderer.setAnimationLoop((_, cuadro) => frame(performance.now(), cuadro));

export {
  THREE, R, CR, VR_ESCALA, VR_MESA, ROSTER, vr, escena, scene, cabeza, camera, renderer, table, edge, tableMat, edgeMat, key, geo, centerBall,
  balls, state, mode, level, targetColor, kikoOn, drag, over, levelCfg, bubbleList, enMano, reduceMotion, settings, audio, updateMusic, actx, sfx,
  PATAS, cabezaMesa, makeFace, animateFace, makeHat, setHatLook, makeSantaHat, xmasOn, facesOn, reaction, say, fundir, lugar, vertexMat, COLORS, album,
  applyTheme, refreshXmas, refreshHats, isUnlocked, resize, vrCoger, vrSoltar, vrJuntar, vrCambiar, snow, lights, deco
};
