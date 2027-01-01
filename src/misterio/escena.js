// Lo que pasa en la escena 1, paso a paso: preguntar, descubrir las botas, enseñarlas, esperar con calma y escuchar.
import { FRASES } from './guion.js';
import { son, habla, calla } from './sonido.js';
// casa: lo que sabe hacer la cocina (ver main.js): remedios, tomas, cocina, fundir, pulso, di(subtítulo), ayuda(texto)
export function crearEscena(casa) {
  const { remedios: R, tomas: T, cocina: K } = casa, E = { paso: 'espera', t: 0, avisos: 0, insistido: 0, hablando: false, sobreMesa: false, frase: null, fin: false }; let turno = 0, rojo = 0, aprieta = 0, cierra = 0;
  const pausa = (s, n = turno) => new Promise((ok) => { const f = { s, ok: () => ok(n === turno) }; esperas.push(f); }), esperas = []; // se cuenta con el reloj del juego: si te quitas las gafas, se para
  async function di(k, n = turno) { if (n !== turno) return false; const [q, texto, gesto] = FRASES[k]; E.hablando = true; if (q === 'R' && gesto) R.gesto(gesto); if (q === 'T') son.tomas(); E.frase = k; casa.di(q, texto); const d = await habla(k); if (n !== turno) return false; const si = await pausa(Math.max(d, 1.2) + (q === 'T' ? 0.5 : 0.35), n); if (si) { E.hablando = false; E.frase = null; casa.di(null); } return si; }
  async function seguido(...x) { const n = turno; for (const k of x) { if (typeof k === 'number') { if (!await pausa(k, n)) return false; } else if (typeof k === 'function') { if (n !== turno) return false; k(); } else if (!await di(k, n)) return false; } return n === turno; }
  const corta = () => { turno++; calla(); E.hablando = false; E.frase = null; casa.di(null); for (const f of esperas.splice(0)) f.ok(); };
  const va = (p) => { E.paso = p; E.t = 0; E.avisos = 0; };
  const AYUDA = { busca: 'Mira bien la cocina. Apunta a lo que te llame la atención.', coge: 'Apunta a una bota y cógela.', ensena: 'Apunta a Remedios para enseñarle la bota.', calma: 'Apunta a la mesa para dejar la bota.' };
  const E2 = { ...{}, estado: E, AYUDA,
    empieza() { corta(); va('intro'); E.insistido = 0; E.sobreMesa = E.fin = false; rojo = 0; aprieta = cierra = 0; K.pista.value = 0; K.ponSilla(false); R.pon('remueve', 0); R.gesto('calma'); R.evita(false); casa.sienta(false); T.ya(); K.sombra(); casa.ayuda('');
      seguido(2.2, 'susto', 0.5, 'pregunta', 0.4, 'nosali', 0.9, () => { T.ven(1.28, -1.72, 0.12, 'senala'); }, 1.1, 'botas').then((si) => { if (si) { va('busca'); casa.ayuda(AYUDA.busca); } }); },
    // tocar las botas: se vuelven rojas
    async descubre() { if (!['intro', 'busca'].includes(E.paso)) return; corta(); va('mojadas'); rojo = 0.001; son.pista(); casa.ayuda(''); T.ven(1.28, -1.72, 0.45, 'calma'); if (await seguido(0.7, 'mojadas', 0.3)) { va('coge'); casa.ayuda(AYUDA.coge); di('coge'); } },
    cogida() { if (E.paso === 'coge' || E.paso === 'mojadas') { if (E.paso === 'mojadas') corta(); va('ensena'); casa.ayuda(AYUDA.ensena); } if (E.sobreMesa) { E.sobreMesa = false; if (E.paso === 'silencio') { corta(); va('calma'); casa.ayuda(AYUDA.calma); } } T.ven(0.98, -1.55, -0.35, 'calma', 0.9); },
    // enseñar lo que llevas en la mano
    async ensena(que) { if (E.hablando && E.paso !== 'ensena') return false; if (que !== 'bota') { corta(); if (E.fin) return di('todo'); cierra = 5; R.evita(true, casa.lado()); const n = turno; if (await di(que, n)) { if (T.esta && await pausa(0.3, n)) await di('nosirve', n); } return true; }
      if (E.paso === 'ensena') { corta(); va('miente'); casa.ayuda(''); son.mentira(); R.pon('nervios', 0.8); R.gesto('nervios'); R.evita(true, casa.lado()); K.sombra(); T.ven(0.98, -1.55, -0.35, 'piensa', 0.9); if (await seguido(0.9, 'nomia', 0.8, 'nomira', 0.5)) { if (E.sobreMesa) E2.espera(); else { va('calma'); casa.ayuda(AYUDA.calma); di('calma'); } } return true; }
      if (E.paso === 'calma') { corta(); E.insistido++; E.t = 0; E.avisos = 0; aprieta = 1; if (await seguido('insiste', 0.4, 'mesa')) casa.ayuda(AYUDA.calma); return true; } if (E.fin) di('todo'); return false; },
    async dejada(que) { if (que !== 'bota') return; E.sobreMesa = true; if (E.paso === 'ensena') { E2.ensena('bota'); return; } if (E.paso === 'calma') { corta(); E2.espera(); } },
    // silencio: no hay que hacer nada; se sienta y lo cuenta
    async espera() { va('silencio'); casa.ayuda(''); if (!await seguido(3.2)) return; va('habla'); son.silla(); casa.fundir(() => { R.pon('sentada', 0); R.gesto('pena'); R.evita(true, casa.lado()); casa.sienta(true); casa.deFrente(); K.ponSilla(true); K.sombra(); T.ya(); T.ven(0.72, -1.72, -0.3, 'calma', 0.8); });
      if (!await seguido(2.6, 'bien', 0.8, () => { son.verdad(); R.evita(false); }, 'cena', 0.6, 'porque', 0.5, () => R.evita(true, casa.lado()), 'ael', 1.4)) return; if (!E.insistido && !await seguido(() => R.evita(false), 'varela', 0.8)) return;
      va('fin'); E.fin = true; R.evita(true, casa.lado()); T.ven(0.95, -1.95, 2.6, 'calma', 0.55); if (await seguido(3.4)) casa.acaba(); },
    toca(que) { // tocar algo sin llevar nada en la mano
      if (E.hablando || E.paso === 'intro') return; if (que === 'olla') di(E.fin ? 'todo' : 'sopa'); else if (que === 'remedios') { if (E.fin) di('todo'); else if (E.paso === 'calma' || E.paso === 'silencio') { /* callada */ } else di(E.paso === 'busca' && E.avisos % 2 ? 'nosali' : 'trabajo'); } else if (que === 'tomas') E2.pista(); },
    pista() { const k = { busca: ['botas', 'ayuda1', 'ayuda2', 'ayuda3'][Math.min(3, E.avisos)], coge: 'coge', ensena: 'ensena', calma: E.avisos ? 'mesa' : 'calma' }[E.paso]; if (!k || E.hablando) return; E.avisos++; if (E.paso === 'busca') T.ven(1.28, -1.72, 0.12, 'senala'); di(k); casa.ayuda(AYUDA[E.paso]); },
    mover(dt) { for (const f of [...esperas]) if ((f.s -= dt) <= 0) { esperas.splice(esperas.indexOf(f), 1); f.ok(); } if (rojo && rojo < 1) { rojo = Math.min(1, rojo + dt / 1.6); K.pista.value = rojo * rojo * (3 - 2 * rojo); } if (cierra > 0 && (cierra -= dt) <= 0 && !['miente', 'calma', 'silencio', 'habla', 'fin'].includes(E.paso)) R.evita(false); if (!E.hablando) E.t += dt; const T0 = { busca: [22, 42, 62, 85], coge: [18, 40], ensena: [18, 40], calma: [16, 34, 55] }[E.paso]; if (T0 && !E.hablando && E.t > (T0[E.avisos] ?? T0.at(-1) + 30 * (E.avisos - T0.length + 1))) { const a = E.t; E2.pista(); E.t = a; } },
    para() { corta(); va('espera'); } };
  return E2;
}
