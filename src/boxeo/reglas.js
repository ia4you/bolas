// Quién es cada rival y cómo pelea. Aquí se ajusta la dificultad.
// Los tiempos van en segundos. carga: lo que tarda el brazo en arrancar; no hay ningún aviso. fija: cuánto antes de llegar deja de seguirte la cabeza (más = más fácil de esquivar).
// contra: con qué frecuencia te contesta en cuanto lanzas un golpe.
// aguante: cuántos golpes seguidos encaja antes de taparse y contestar.
// pausa: descanso entre ataques. guardia: con qué frecuencia se pone en cada postura. combos: d directo, g gancho, F golpe cargado, x amago.
export const ASALTOS = 3, SEGUNDOS = 90;
export const NIVELES = { suave: { dano: 0.65, tiempo: 1.15, vida: 0.8 }, media: { dano: 1, tiempo: 1, vida: 1 }, fuerte: { dano: 1.35, tiempo: 0.85, vida: 1.2 } };
export const TU = { vida: 100, cura: 1.6, colores: [5, 6, 7] }; // colores: cuántos hay que atrapar en cada caída
export const RIVALES = [
  { id: 'rufo', n: 'Rufo', apodo: 'el Muro', color: 0x3f8cff, vida: 600, aguante: 5, levanta: 1, dano: 5, carga: 0.36, fija: 0.26, pausa: [0.7, 1.5], guardia: { alta: 6, media: 3, baja: 1 }, reflejo: 0.35, esquiva: 0.08, contra: 0.2, tras: 0.3,
    combos: [['d'], ['d', 'd'], ['d', 'd'], ['d', 'g'], ['F']], pista: 'Se tapa la cara. Dale al cuerpo.',
    frases: { empieza: 'Ay, no me des muy fuerte…', pega: ['¡Uy, perdón!', '¿Te he dado?'], cobra: ['¡Au!', '¡Mi cara!'], cae: 'Estoy viendo bolas…', gana: '¿He ganado yo?' },
    cuerpo: { pelo: 'revuelto', ropa: 'camiseta', col: { piel: 0xf0c09a, pelo: 0xe08a3c, tela: 0x3f8cff, tela2: 0xffffff, pantalon: 0x27489a, zapato: 0xffffff, iris: 0x3f7a4a } } },
  { id: 'greta', n: 'Greta', apodo: 'la Tramposa', color: 0xe8508a, vida: 760, aguante: 4, levanta: 1, dano: 5, carga: 0.3, fija: 0.24, pausa: [0.5, 1.2], guardia: { alta: 4, media: 4, baja: 2 }, reflejo: 0.4, esquiva: 0.2, contra: 0.3, tras: 0.25,
    combos: [['x', 'g'], ['x', 'd'], ['g'], ['d', 'g'], ['x', 'x', 'd'], ['F']], pista: 'Amaga con una mano y pega con la otra.',
    frases: { empieza: 'Pasa, hijo, que no muerdo.', pega: ['¡Picaste!', '¡Mira allí!'], cobra: ['¡Mis gafas!', '¡Qué modales!'], cae: '¿Dónde está mi bolso?', gana: 'La experiencia, cariño.' },
    cuerpo: { pelo: 'recogido', ropa: 'camiseta', gafas: true, col: { piel: 0xefc6a8, pelo: 0xc9c6d2, tela: 0xe8508a, tela2: 0xffffff, pantalon: 0x6a2f6a, zapato: 0xffd0e4, iris: 0x4a6fa8 } } },
  { id: 'lula', n: 'Lula', apodo: 'el Rayo', color: 0xf08a24, vida: 720, aguante: 3, levanta: 1, dano: 3.5, carga: 0.22, fija: 0.22, pausa: [0.35, 0.9], guardia: { alta: 3, media: 5, baja: 2 }, reflejo: 0.35, esquiva: 0.4, contra: 0.35, tras: 0.18,
    combos: [['d', 'd'], ['d', 'd', 'g'], ['d', 'g'], ['g', 'g'], ['d', 'd', 'd']], pista: 'Va rapidísima y te esquiva. Guantes arriba y contesta.',
    frases: { empieza: '¡A ver si me pillas!', pega: ['¡Zas!', '¡Y otra!'], cobra: ['¡Eh!', '¡Buena!'], cae: '¡Vuelvo enseguida!', gana: '¡Más rápido la próxima!' },
    cuerpo: { pelo: 'rizos', ropa: 'camiseta', col: { piel: 0x9a6040, pelo: 0x2c1c18, tela: 0xffc93d, tela2: 0xffffff, pantalon: 0x2f9a6a, zapato: 0xffc93d, iris: 0x5a3418 } } },
  { id: 'sombra', n: 'Sombra', apodo: 'el Campeón', color: 0x8a5cff, vida: 900, aguante: 4, levanta: 2, dano: 4.3, carga: 0.25, fija: 0.22, pausa: [0.35, 0.95], guardia: { alta: 5, media: 4, baja: 2 }, reflejo: 0.5, esquiva: 0.3, contra: 0.45, tras: 0.2,
    combos: [['d', 'g'], ['x', 'd', 'd'], ['F'], ['g', 'd'], ['d', 'd', 'F'], ['x', 'g', 'd']], pista: 'Lo hace todo. Cuando va perdiendo, se enfada.',
    frases: { empieza: 'Este cinturón es mío.', pega: ['¡A dormir!', '¡Demasiado lento!'], cobra: ['¡Grrr!', '¡Eso no vale!'], cae: 'Imposible…', gana: '¡Sigo siendo el mejor!' },
    cuerpo: { pelo: 'media', ropa: 'camiseta', col: { piel: 0xefc3a2, pelo: 0x1d1b2b, tela: 0x3a3560, tela2: 0x9a62ff, pantalon: 0x232540, zapato: 0x9a62ff, iris: 0x6a4fc0 } } }
];
