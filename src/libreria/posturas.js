// Las posturas de cada animal: cuánto se aparta cada cosa de estar de pie (ver CERO en bicho.js). Las patas: 0 y 1 delante, 2 y 3 detrás.
const cuatro = (d, t) => { const o = {}; for (const i of [0, 1]) for (const k in d) o['p' + i + k] = d[k]; for (const i of [2, 3]) for (const k in t) o['p' + i + k] = t[k]; return o; };
export const ROY = {
  pie: { col: 0.25 }, atento: { col: 0.9, colR: 0.25, cue: -0.12, cab: 0.1 },
  sienta: { y: -0.315, z: 0.02, pel: -0.66, lom: 0.14, pec: 0.16, cue: 0.34, cab: 0.06, col: 1.35, colR: 0.12, ...cuatro({ z: -0.06 }, { z: 0.1, y: 0.005, x: 0.045, a: 1.15, o: 0 }) },
  tumba: { y: -0.405, pel: 0.04, lom: 0.02, pec: -0.06, cue: 0, cab: 0.1, col: 1.15, colR: 0.05, ...cuatro({ z: 0.17, y: 0.01, a: -1.25 }, { z: 0.2, y: 0.005, x: 0.06, a: 1.2 }) },
  duerme: { y: -0.42, pel: 0.04, pec: 0.02, cue: 0.75, cab: -0.42, cuy: 0.25, col: 1.2, ore: -0.35, colY: 0.3, ...cuatro({ z: 0.19, y: 0.01, a: -1.25 }, { z: 0.2, y: 0.005, x: 0.06, a: 1.2 }) },
  juego: { y: 0.0, z: -0.05, pel: 0.42, lom: 0.12, pec: -0.06, cue: -0.55, cab: -0.1, col: 1.5, colR: 0.2, boca: 0.28, ...cuatro({ z: 0.17, y: 0.01, a: -1.2 }, { z: 0.02 }) },
  panza: { gi: 3.0, cue: 0.62, cab: -0.55, caz: 0.25, col: 0.5, boca: 0.3, ore: -0.3, ...cuatro({ y: 0.24, z: 0.04, a: 1.9 }, { y: 0.2, z: -0.02, x: 0.05, a: 0.9 }) },
  pata: { y: -0.315, z: 0.02, pel: -0.66, lom: 0.14, pec: 0.16, cue: 0.28, cab: 0.04, caz: 0.22, col: 1.35, colR: 0.12, boca: 0.2, ...cuatro({ z: -0.06 }, { z: 0.1, y: 0.005, x: 0.045, a: 1.15 }), p1y: 0.33, p1z: 0.2, p1a: -0.7 },
  lame: { cue: 0.3, cab: -0.2, boca: 0.25, col: 0.8, colR: 0.2 }, come: { cue: 1.0, cab: 0.35, col: 0.5, colR: 0.1 }, bebe: { cue: 1.05, cab: 0.2 } };
export const GATO = {
  pie: { col: 0.9, colR: 0.25 }, contento: { col: 1.35, colR: 0.12, cab: -0.05 },
  sienta: { y: -0.1, z: 0.012, pel: -0.82, lom: 0.18, pec: 0.2, cue: 0.2, cab: 0.2, col: -0.2, colR: -0.02, colY: 0.75, ...cuatro({ z: -0.024 }, { z: 0.062, x: 0.012, y: 0.002, a: 1.2 }) },
  pan: { y: -0.13, pel: 0.02, lom: 0.03, cue: -0.05, cab: 0.03, col: -0.45, colR: -0.03, colY: 0.85, ...cuatro({ z: 0.0, y: 0.004, a: -1.2 }, { z: 0.07, x: 0.014, y: 0.002, a: 1.25 }) },
  duerme: { y: -0.135, gi: 0.12, pel: 0.02, loy: 0.5, cue: 0.55, cuy: 0.9, cab: 0.05, caz: 0.25, ore: -0.1, col: -0.5, colY: 0.95, ...cuatro({ z: 0.03, y: 0.004, a: -1.2 }, { z: 0.07, x: 0.014, y: 0.002, a: 1.25 }) },
  panza: { gi: 2.85, cue: 0.55, cab: -0.45, caz: 0.35, col: 0.3, colY: 0.4, ...cuatro({ y: 0.085, z: 0.01, a: 1.9 }, { y: 0.07, a: 0.9, x: 0.02 }) },
  estira: { y: -0.004, z: -0.02, pel: 0.4, lom: 0.18, pec: -0.05, cue: -0.45, cab: -0.05, col: 1.3, colR: 0.15, ...cuatro({ z: 0.062, y: 0.004, a: -1.2 }, {}) },
  frota: { caz: 0.5, cuy: 0.35, cab: -0.15, loy: 0.12, col: 1.4, colR: 0.15 }, lava: { y: -0.1, z: 0.012, pel: -0.82, lom: 0.18, pec: 0.2, cue: 0.55, cab: 0.55, caz: 0.2, col: -0.2, colY: 0.75, ...cuatro({ z: -0.024 }, { z: 0.062, x: 0.012, y: 0.002, a: 1.2 }), p1y: 0.105, p1z: 0.04, p1a: -0.9 } };
export const CONEJO = { pie: {}, come: { pec: 0.18, cue: 0.35, cab: 0.45, ore: -0.35 }, mira: { y: 0.03, pel: -0.95, pec: 0.2, lom: 0.1, cue: 0.35, cab: 0.3, ore: 0.12, ...cuatro({ y: 0.075, z: -0.02, a: 0.5 }, { z: -0.01 }) }, tumba: { y: -0.04, cue: 0.1, ore: -0.75, ...cuatro({ z: 0.02, a: -0.8 }, {}) } };
export const CIERVO = { pie: {}, mira: { cue: -0.12, cab: 0.12, ore: 0.2 }, come: { pec: 0.5, cue: 1.5, cab: -0.15, y: -0.08, ...cuatro({ z: 0.06 }, {}) }, tumba: { y: -0.66, cue: -0.1, cab: 0.1, ...cuatro({ z: -0.1, y: 0.05, a: 1.9 }, { z: 0.3, y: 0.04, x: 0.05, a: 1.35 }) } };
export const CABALLO = { pie: {}, mira: { cue: -0.12, cab: 0.05, ore: 0.15 }, come: { pec: 0.5, cue: 1.32, cab: -0.12, y: -0.07, ...cuatro({ z: 0.08 }, {}) }, saluda: { cue: 0.5, cab: 0.05 }, mimo: { cue: 0.32, cab: 0.25, ore: -0.15 } };
export const OVEJA = { pie: {}, mira: { cue: -0.1, cab: 0.05, ore: 0.1 }, come: { pec: 0.45, cue: 1.25, cab: -0.1, y: -0.05, ...cuatro({ z: 0.05 }, {}) }, mimo: { cue: 0.12, cab: 0.28, ore: 0.1, oreZ: -0.25 }, tumba: { y: -0.36, cue: 0.05, cab: 0.1, oreZ: -0.2, ...cuatro({ z: -0.04, y: 0.03, a: 1.8 }, { z: 0.17, y: 0.03, x: 0.04, a: 1.3 }) } };
export const GALLINA = { pie: {}, mira: { cue: -0.08, cab: 0.08 }, come: { pel: 0.42, pec: 0.3, cue: 0.95, cab: 0.35, y: -0.015, col: -0.1 }, mimo: { y: -0.075, cue: 0.1, cab: 0.1, col: -0.12, ...cuatro({}, { z: 0.01 }) }, tumba: { y: -0.115, cue: 0.25, cab: 0.05, col: -0.15 } };
export const CISNE = { pie: {}, bebe: { cue: 0.8, cab: -0.15 }, acicala: { cue: -0.25, cuy: 1.25, cab: 0.35 }, saluda: { cue: 0.28, cab: -0.12 }, mimo: { cue: 0.36, cab: 0.1 } };
export const PAJARO = { pie: {}, canta: { pel: -0.22, cue: -0.12, cab: -0.3, col: 0.1 }, pica: { pel: 0.55, pec: 0.15, cue: 0.55, cab: 0.35, col: 0.25 }, vuela: { pel: 0.25, pec: 0.05, cue: -0.15, cab: -0.1, ...cuatro({}, { y: 0.018, z: -0.02, a: 1.2 }) }, mimo: { cue: 0.05, cab: 0.25, col: 0.05 } };
