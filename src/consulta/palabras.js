// Las palabras de El cuerpo, El instrumental y Las parejas. ac: la palabra tal como va en la frase (en alemán, «der» pasa a «den» al pedir algo).
// Tras cambiar una frase hay que volver a crear su voz (modelado/voces.py).
const o = (id, art, de, es, ac, acEs) => ({ id, art, de, es, ac, acEs });
export const ORGANOS = [
  o('gehirn', 'das', 'Gehirn', 'el cerebro', 'das Gehirn', 'el cerebro'), o('luftroehre', 'die', 'Luftröhre', 'la tráquea', 'die Luftröhre', 'la tráquea'),
  o('lunge', 'die', 'Lunge', 'los pulmones', 'die Lunge', 'los pulmones'), o('herz', 'das', 'Herz', 'el corazón', 'das Herz', 'el corazón'),
  o('leber', 'die', 'Leber', 'el hígado', 'die Leber', 'el hígado'), o('magen', 'der', 'Magen', 'el estómago', 'den Magen', 'el estómago'),
  o('nieren', 'die', 'Nieren', 'los riñones', 'die Nieren', 'los riñones'), o('darm', 'der', 'Darm', 'el intestino', 'den Darm', 'el intestino')
];
export const COSAS = [
  o('spritze', 'die', 'Spritze', 'la jeringa', 'die Spritze', 'la jeringa'), o('thermometer', 'das', 'Thermometer', 'el termómetro', 'das Thermometer', 'el termómetro'),
  o('mullbinde', 'die', 'Mullbinde', 'la venda', 'die Mullbinde', 'la venda'), o('reflexhammer', 'der', 'Reflexhammer', 'el martillo de reflejos', 'den Reflexhammer', 'el martillo de reflejos'),
  o('stethoskop', 'das', 'Stethoskop', 'el estetoscopio', 'das Stethoskop', 'el estetoscopio'), o('pflaster', 'das', 'Pflaster', 'la tirita', 'das Pflaster', 'la tirita'),
  o('schere', 'die', 'Schere', 'las tijeras', 'die Schere', 'las tijeras'), o('pinzette', 'die', 'Pinzette', 'las pinzas', 'die Pinzette', 'las pinzas')
];
// Cada fila: como lo dice el paciente, como lo escribe el médico y en español. Van de cuatro en cuatro, una tanda por ronda
export const PAREJAS = [
  [['die', 'Blinddarmentzündung'], ['die', 'Appendizitis'], 'la apendicitis'], [['der', 'Bluthochdruck'], ['die', 'Hypertonie'], 'la tensión alta'], [['der', 'Knochenbruch'], ['die', 'Fraktur'], 'la fractura'], [['die', 'Atemnot'], ['die', 'Dyspnoe'], 'la falta de aire'],
  [['die', 'Lungenentzündung'], ['die', 'Pneumonie'], 'la neumonía'], [['der', 'Herzinfarkt'], ['der', 'Myokardinfarkt'], 'el infarto'], [['die', 'Zuckerkrankheit'], ['der', 'Diabetes mellitus'], 'la diabetes'], [['die', 'Blutarmut'], ['die', 'Anämie'], 'la anemia'],
  [['der', 'Schlaganfall'], ['der', 'Apoplex'], 'el ictus'], [['die', 'Übelkeit'], ['die', 'Nausea'], 'las náuseas'], [['das', 'Erbrechen'], ['die', 'Emesis'], 'los vómitos'], [['der', 'Durchfall'], ['die', 'Diarrhö'], 'la diarrea']
];
export const FRASES = {
  cuerpo: { pide: (x) => [`Setzen Sie ${x.ac} ein.`, `Coloque ${x.acEs}.`], no: (x) => [x.id === 'nieren' ? 'Nein, das sind die Nieren.' : `Nein, das ist ${x.art} ${x.de}.`, `No, eso ${/^los|^las/.test(x.es) ? 'son' : 'es'} ${x.es}.`] },
  instrumental: { pide: (x) => [`Geben Sie mir bitte ${x.ac}.`, `Deme ${x.acEs}, por favor.`], no: (x) => [`Nein, das ist ${x.art} ${x.de}.`, `No, eso ${/^los|^las/.test(x.es) ? 'son' : 'es'} ${x.es}.`] }
};
export const GRACIAS = [['Danke schön.', 'Muchas gracias.'], ['Sehr gut, danke.', 'Muy bien, gracias.']];
// Todas las voces: [archivo, texto, quién la dice]. La lista para modelado/voces.py sale igual que la de casos.js, cambiando el archivo
export function voces() {
  const l = []; for (const [j, lista, quien] of [['cuerpo', ORGANOS, 'medica'], ['instrumental', COSAS, 'medico']]) for (const x of lista) l.push([`${j}-${x.id}`, FRASES[j].pide(x)[0], quien], [`${j}-${x.id}-no`, FRASES[j].no(x)[0], quien]);
  GRACIAS.forEach(([t], i) => l.push([`gracias${i}`, t, 'medico'])); PAREJAS.forEach(([a, b], i) => l.push([`pareja${i}a`, a.join(' '), 'keller'], [`pareja${i}b`, b.join(' '), 'medico'])); return l;
}
