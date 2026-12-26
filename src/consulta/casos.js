// Los pacientes de La consulta. Cada dato de la ficha se consigue con una pregunta; de se dice en alemán y es es su traducción.
// tema: dos preguntas del mismo tema nunca salen juntas como opciones. Tras cambiar una frase hay que volver a crear su voz (modelado/voces.py).
const d = (campo, busca, tema, de, es, r, res, ficha) => ({ campo, busca, tema, de, es, r, res, ficha });
export const CASOS = [
  {
    id: 'keller', nombre: 'Anna Keller', trato: 'Frau Keller', edad: 34, motivo: 'Le duele la barriga', nivel: 'Fácil', voz: 'ella', postura: 'barriga',
    aspecto: { pelo: 'media', ropa: 'camiseta', alto: 1.62, col: { piel: 0xf0bf98, pelo: 0x7a3f24, tela: 0xffc04a, tela2: 0xffffff, pantalon: 0x3f5f9a, zapato: 0xffffff, iris: 0x4a7f9a } },
    de: 'Guten Tag. Ich habe starke Bauchschmerzen.', es: 'Buenos días. Me duele mucho la barriga.', molestia: 'Bauchschmerzen',
    datos: [
      d('Beginn', '¿Desde cuándo le duele?', 'cuando', 'Seit wann haben Sie die Schmerzen?', '¿Desde cuándo tiene los dolores?', 'Seit gestern Abend.', 'Desde ayer por la noche.', 'seit gestern Abend'),
      d('Lokalisation', '¿Dónde le duele?', 'donde', 'Wo genau tut es weh?', '¿Dónde le duele exactamente?', 'Hier, rechts unten.', 'Aquí, abajo a la derecha.', 'rechts unten'),
      d('Stärke', '¿Cuánto le duele?', 'cuanto', 'Wie stark sind die Schmerzen, von null bis zehn?', '¿Cómo de fuerte es el dolor, de cero a diez?', 'Ungefähr acht.', 'Más o menos ocho.', '8 von 10'),
      d('Fieber', '¿Tiene fiebre?', 'fiebre', 'Haben Sie Fieber?', '¿Tiene fiebre?', 'Ja, achtunddreißig fünf.', 'Sí, treinta y ocho y medio.', '38,5 °C'),
      d('Übelkeit', '¿Tiene náuseas?', 'nauseas', 'Ist Ihnen übel?', '¿Tiene náuseas?', 'Ja, und ich habe mich einmal übergeben.', 'Sí, y he vomitado una vez.', 'ja, 1-mal erbrochen'),
      d('Allergien', '¿Tiene alergias?', 'alergias', 'Haben Sie Allergien?', '¿Tiene alergias?', 'Ja, gegen Penicillin.', 'Sí, a la penicilina.', 'Penicillin')
    ],
    final: { busca: '¿Qué sospechas que tiene?', campo: 'Verdacht', opciones: [['die', 'Blinddarmentzündung', 'Appendizitis', 'apendicitis'], ['die', 'Blasenentzündung', 'Zystitis', 'infección de orina'], ['die', 'Migräne', 'Migräne', 'migraña']] },
    informe: 'Frau Keller klagt seit gestern Abend über starke Schmerzen im rechten Unterbauch.', informeEs: 'La señora Keller refiere desde anoche un dolor fuerte abajo a la derecha del vientre.'
  },
  {
    id: 'vogt', nombre: 'Lena Vogt', trato: 'Frau Vogt', edad: 26, motivo: 'Se ha torcido el pie', nivel: 'Fácil', voz: 'ella', postura: 'pierna',
    aspecto: { pelo: 'coletas', ropa: 'sudadera', alto: 1.66, col: { piel: 0x9a6040, pelo: 0x2a1a18, tela: 0xff7a5c, tela2: 0xffffff, pantalon: 0x2f3a5a, zapato: 0xf2f2f2, iris: 0x6a4020 } },
    de: 'Hallo. Ich bin beim Fußball umgeknickt.', es: 'Hola. Me he torcido el pie jugando al fútbol.', molestia: 'Fuß umgeknickt',
    datos: [
      d('Unfallzeit', '¿Cuándo ha pasado?', 'cuando', 'Wann ist das passiert?', '¿Cuándo ha pasado?', 'Heute Morgen, beim Training.', 'Esta mañana, entrenando.', 'heute Morgen'),
      d('Lokalisation', '¿Qué pie le duele?', 'donde', 'Welcher Fuß tut weh?', '¿Qué pie le duele?', 'Der linke, hier am Knöchel.', 'El izquierdo, aquí en el tobillo.', 'linker Knöchel'),
      d('Auftreten', '¿Puede apoyar el pie?', 'apoyar', 'Können Sie auftreten?', '¿Puede apoyar el pie?', 'Nein, das tut zu weh.', 'No, me duele demasiado.', 'nicht möglich'),
      d('Schwellung', '¿Está hinchado?', 'hinchado', 'Ist der Knöchel geschwollen?', '¿Está hinchado el tobillo?', 'Ja, er ist ganz dick und blau.', 'Sí, está muy hinchado y morado.', 'ja, mit Bluterguss'),
      d('Tetanus', '¿Está vacunada del tétanos?', 'vacuna', 'Sind Sie gegen Tetanus geimpft?', '¿Está vacunada del tétanos?', 'Ja, vor zwei Jahren.', 'Sí, hace dos años.', 'vor 2 Jahren'),
      d('Schwangerschaft', '¿Podría estar embarazada?', 'embarazo', 'Könnten Sie schwanger sein?', '¿Podría estar embarazada?', 'Nein, sicher nicht.', 'No, seguro que no.', 'nein')
    ],
    final: { busca: '¿Qué prueba pides?', campo: 'Untersuchung', opciones: [['das', 'Röntgenbild', 'Röntgenaufnahme', 'radiografía'], ['der', 'Hörtest', 'Audiometrie', 'prueba de oído'], ['die', 'Magenspiegelung', 'Gastroskopie', 'gastroscopia']] },
    informe: 'Frau Vogt ist beim Fußball umgeknickt. Der linke Knöchel ist geschwollen, Auftreten ist nicht möglich.', informeEs: 'La señora Vogt se ha torcido el pie jugando al fútbol. Tiene el tobillo izquierdo hinchado y no puede apoyarlo.'
  },
  {
    id: 'wagner', nombre: 'Emil Wagner', trato: 'Herr Wagner', edad: 45, motivo: 'Siempre está cansado', nivel: 'Medio', voz: 'el', postura: 'cansado',
    aspecto: { pelo: 'corto', ropa: 'camisa', alto: 1.76, col: { piel: 0xe0a67c, pelo: 0x3a2a22, tela: 0x5f9fd8, tela2: 0xffffff, pantalon: 0x4a4038, zapato: 0x5a3a2a, iris: 0x6a5030 } },
    de: 'Guten Tag. Ich bin immer müde und habe ständig Durst.', es: 'Buenos días. Siempre estoy cansado y tengo sed todo el tiempo.', molestia: 'Müdigkeit, Durst',
    datos: [
      d('Beginn', '¿Desde cuándo está así?', 'cuando', 'Seit wann geht es Ihnen so?', '¿Desde cuándo está así?', 'Seit ungefähr zwei Monaten.', 'Desde hace unos dos meses.', 'seit ca. 2 Monaten'),
      d('Wasserlassen', '¿Va mucho al baño?', 'orina', 'Müssen Sie oft auf die Toilette?', '¿Tiene que ir mucho al baño?', 'Ja, auch nachts, drei- oder viermal.', 'Sí, también por la noche, tres o cuatro veces.', 'häufig, auch nachts'),
      d('Gewicht', '¿Ha perdido peso?', 'peso', 'Haben Sie abgenommen?', '¿Ha adelgazado?', 'Ja, sechs Kilo, ohne Diät.', 'Sí, seis kilos, sin hacer dieta.', '6 kg abgenommen'),
      d('Familie', '¿Hay enfermedades en su familia?', 'familia', 'Gibt es Krankheiten in der Familie?', '¿Hay enfermedades en la familia?', 'Ja, meine Mutter ist zuckerkrank.', 'Sí, mi madre tiene diabetes.', 'Mutter: Diabetes'),
      d('Alkohol', '¿Bebe alcohol?', 'alcohol', 'Trinken Sie Alkohol?', '¿Bebe alcohol?', 'Nur am Wochenende, ein Bier.', 'Solo el fin de semana, una cerveza.', 'nur am Wochenende'),
      d('Beruf', '¿En qué trabaja?', 'trabajo', 'Was machen Sie beruflich?', '¿En qué trabaja?', 'Ich bin Busfahrer.', 'Soy conductor de autobús.', 'Busfahrer')
    ],
    final: { busca: '¿Qué sospechas que tiene?', campo: 'Verdacht', opciones: [['die', 'Zuckerkrankheit', 'Diabetes mellitus', 'diabetes'], ['die', 'Lungenentzündung', 'Pneumonie', 'neumonía'], ['die', 'Mandelentzündung', 'Tonsillitis', 'amigdalitis']] },
    informe: 'Herr Wagner berichtet über Müdigkeit, starken Durst und einen Gewichtsverlust von sechs Kilo.', informeEs: 'El señor Wagner cuenta que tiene cansancio, mucha sed y que ha perdido seis kilos.'
  },
  {
    id: 'brandt', nombre: 'Karl Brandt', trato: 'Herr Brandt', edad: 67, motivo: 'Le aprieta el pecho', nivel: 'Difícil', voz: 'el', postura: 'pecho',
    aspecto: { pelo: 'revuelto', ropa: 'jersey', gafas: true, alto: 1.72, col: { piel: 0xf3c9a8, pelo: 0xd9dbe2, tela: 0x4f8f7a, tela2: 0xffffff, pantalon: 0x5a5078, zapato: 0x4a3a3a, iris: 0x4a8fd0 } },
    de: 'Guten Tag. Ich habe so einen Druck auf der Brust.', es: 'Buenos días. Noto como una presión en el pecho.', molestia: 'Druck auf der Brust',
    datos: [
      d('Beginn', '¿Cuándo ha empezado?', 'cuando', 'Wann hat das angefangen?', '¿Cuándo ha empezado?', 'Vor etwa einer Stunde.', 'Hace más o menos una hora.', 'vor ca. 1 Stunde'),
      d('Ausstrahlung', '¿El dolor se va a otro sitio?', 'irradia', 'Strahlen die Schmerzen aus?', '¿El dolor se extiende a otro sitio?', 'Ja, in den linken Arm.', 'Sí, al brazo izquierdo.', 'linker Arm'),
      d('Atemnot', '¿Le cuesta respirar?', 'aire', 'Bekommen Sie schlecht Luft?', '¿Le cuesta respirar?', 'Ja, vor allem beim Treppensteigen.', 'Sí, sobre todo al subir escaleras.', 'ja, bei Belastung'),
      d('Vorerkrankungen', '¿Tiene otras enfermedades?', 'previas', 'Haben Sie Vorerkrankungen?', '¿Tiene enfermedades previas?', 'Ja, ich habe hohen Blutdruck.', 'Sí, tengo la tensión alta.', 'Bluthochdruck'),
      d('Medikamente', '¿Toma medicinas?', 'medicinas', 'Nehmen Sie regelmäßig Medikamente?', '¿Toma medicinas con regularidad?', 'Ja, jeden Morgen eine Blutdrucktablette.', 'Sí, cada mañana una pastilla para la tensión.', 'Blutdrucktablette'),
      d('Rauchen', '¿Fuma?', 'fumar', 'Rauchen Sie?', '¿Fuma?', 'Ja, seit dreißig Jahren.', 'Sí, desde hace treinta años.', 'ja, seit 30 Jahren')
    ],
    final: { busca: '¿Qué sospechas que tiene?', campo: 'Verdacht', opciones: [['der', 'Herzinfarkt', 'Myokardinfarkt', 'infarto'], ['der', 'Bandscheibenvorfall', 'Diskusprolaps', 'hernia de disco'], ['die', 'Grippe', 'Influenza', 'gripe']] },
    informe: 'Herr Brandt klagt seit etwa einer Stunde über Druck auf der Brust mit Ausstrahlung in den linken Arm.', informeEs: 'El señor Brandt refiere desde hace una hora presión en el pecho que se va al brazo izquierdo.'
  }
];
export const NO_ENTIENDE = [['Wie bitte?', '¿Cómo dice?'], ['Das verstehe ich nicht.', 'Eso no lo entiendo.']];
// Todas las voces: [archivo, texto, quién la dice]. Cada paciente tiene la suya; las preguntas las dice otra, para distinguirlas
export function voces() {
  const l = []; for (const c of CASOS) { const yo = c.voz === 'el' ? 'medica' : 'medico'; NO_ENTIENDE.forEach(([t], i) => l.push([`${c.id}-no${i}`, t, c.id])); l.push([c.id + '-hola', c.de, c.id], [c.id + '-informe', c.informe, yo]); c.datos.forEach((x, i) => l.push([`${c.id}-p${i}`, x.de, yo], [`${c.id}-r${i}`, x.r, c.id])); c.final.opciones.forEach(([a, n], i) => l.push([`${c.id}-f${i}`, `${a} ${n}`, yo])); }
  return l;
}
