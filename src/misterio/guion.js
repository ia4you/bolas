// El guion de la escena 1, la cocina. Cada frase: quién la dice, el texto y el gesto de la cocinera mientras se oye.
// quien: R Remedios, T Tomás (solo lo oye el detective), D el detective. La voz de cada frase está en public/misterio/voces/<clave>.mp3
export const FRASES = {
  susto: ['R', '¡Ay! Qué susto me ha dado. Usted es el detective, ¿verdad?', 'calma'],
  pregunta: ['D', '¿Dónde ha estado usted esta noche?'],
  nosali: ['R', 'No he salido de la cocina en toda la noche.', 'calma'],
  botas: ['T', '¿Y esas botas?'],
  ayuda1: ['T', 'Junto a la puerta. ¿No las ves?'],
  ayuda2: ['T', 'Ahí, al lado del charco.'],
  ayuda3: ['T', 'Acércate y tócalas.'],
  mojadas: ['T', 'Mojadas. Alguien ha salido con esta lluvia.'],
  coge: ['T', 'Coge una y enséñasela.'],
  ensena: ['T', 'Llévasela a ella. Que la vea de cerca.'],
  nomia: ['R', 'Eso… eso no es mío.', 'nervios'],
  nomira: ['T', 'No te mira. ¿Lo ves?'],
  calma: ['T', 'No la aprietes. Deja la bota en la mesa y espera.'],
  mesa: ['T', 'En la mesa. Y espera.'],
  insiste: ['R', 'No insista. Ya le he dicho que no es mía.', 'nervios'],
  bien: ['R', 'Está bien. Salí.', 'pena'],
  cena: ['R', 'Cada noche le llevo la cena al farero, y nadie debe saberlo.', 'pena'],
  porque: ['D', '¿Por qué nadie?'],
  ael: ['R', 'Pregúnteselo a él.', 'pena'],
  varela: ['R', 'Una cosa más. El señor Varela apenas cenó. Se caía de sueño sobre el plato.', 'pena'],
  rodillo: ['R', 'Es mi rodillo, señor. ¿También quiere interrogarlo?', 'calma'],
  vaso: ['R', 'Un vaso. Si tiene sed, dígalo.', 'calma'],
  nosirve: ['T', 'Eso no nos dice nada.'],
  sopa: ['R', 'Si tiene hambre, queda sopa.', 'calma'],
  trabajo: ['R', 'Perdone, pero tengo mucho que hacer.', 'calma'],
  todo: ['R', 'Ya se lo he contado todo.', 'pena']
};
export const NOMBRE = { R: 'Remedios', T: 'Tomás', D: 'Tú' };
export const voces = () => Object.entries(FRASES).map(([k, [q, t]]) => [k, t, { R: 'remedios', T: 'tomas', D: 'detective' }[q]]);
