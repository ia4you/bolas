// Lo que pasa en la escena 1, la cocina. Nadie te guía: registras, preguntas, unes pistas y decides cuándo irte. Qué se puede deducir está en caso.js.
import { son } from './sonido.js';
import { crearHilo } from './hilo.js';
import { PISTAS, IDEAS, une, quedan, resuelve } from './caso.js';
const PACIENCIA = 3, ATASCO = 150; // segundos sin descubrir nada hasta que Tomás se acerca
// casa: lo que sabe hacer la cocina (ver sitio1.js): remedios, tomas, cocina, fundir, pulso, di(subtítulo), ayuda(texto), hoja(p), cierraHoja(), color(pista, k), suelta()
export function crearEscena(casa) {
  const { remedios: R, tomas: T, cocina: K } = casa, E = { paso: 'espera', t: 0, hablando: false, frase: null, fin: false, libreta: {}, ideas: [], dichas: new Set(), falsas: new Set(), hechas: new Set(), paciencia: PACIENCIA, cerrada: false, contado: false, sueno: false, resultado: null };
  let quieto = 0, seVa = 0, calmaT = 0, sel = [], aviso = '', charla = false, giradas = 0; const color = {};
  const H = crearHilo(casa, E, (q, gesto) => { if (q === 'R' && gesto && !E.contado) pose(gesto); }), { di, seguido, corta } = H;
  const va = (p) => { E.paso = p; E.t = 0; };
  // cómo se pone ella: tranquila, removiendo la olla; si algo le incomoda, se vuelve y se nota
  const pose = (g) => { if (g === 'pena') { R.gesto('pena'); return; } R.gesto(g); if (g === 'nervios') { R.pon('nervios', 0.7); R.evita(true, casa.lado()); calmaT = 11; } };
  const AYUDA = { libre: 'Registra la cocina y habla con Remedios. Lo que descubras va a tu libreta.', vuelta: 'Dale la vuelta para verlo bien.', libreta: 'Apuntado en la libreta. Ábrela cuando quieras pensar.', puerta: 'Cuando quieras, sal por la puerta.' };
  // ---------- La libreta ----------
  function apunta(k, todo = 1) { const antes = E.libreta[k]; if (antes !== undefined && antes >= todo) return false; E.libreta[k] = todo; quieto = 0; son.apunta(); if (todo) color[k] ||= 0.001; if (todo && PISTAS[k].length === 2) { giradas++; if (giradas === 1) casa.ayuda(AYUDA.libreta); } return true; }
  const texto = (k) => PISTAS[k][E.libreta[k] ? PISTAS[k].length - 1 : 0];
  const yo = { estado: E, AYUDA, texto,
    empieza() { corta(); va('intro'); Object.assign(E, { fin: false, libreta: {}, ideas: [], paciencia: PACIENCIA, cerrada: false, contado: false, sueno: false, resultado: null }); for (const s of ['dichas', 'falsas', 'hechas']) E[s].clear(); for (const k in color) delete color[k]; for (const k in PISTAS) casa.color(k, 0); quieto = seVa = calmaT = giradas = 0; sel = []; aviso = ''; charla = false; casa.cierraHoja(); K.cosas.cierra();
      K.ponSilla(false); R.pon('remueve', 0); R.gesto('calma'); R.evita(false); casa.sienta(false); T.ya(); K.sombra(); casa.ayuda(''); seguido(2.2, 'susto', 0.5, 'pregunta', 0.4, 'nosali', 0.9).then((si) => { if (si) yo.libre(); }); },
    libre() { if (E.paso !== 'intro') return; va('libre'); quieto = 0; casa.ayuda(AYUDA.libre); },
    // abrir la libreta, unir dos pistas y elegir qué significan
    abre() { if (E.paso === 'habla' || E.paso === 'espera') return; if (E.paso === 'intro') { corta(); yo.libre(); } charla = false; sel = []; aviso = ''; son.pasa(); yo.pinta(); },
    pinta() { const K1 = Object.keys(E.libreta), filas = K1.map((k) => ({ x: texto(k), tipo: 'pista', si: sel.includes(k), que: () => { aviso = ''; sel = sel.includes(k) ? sel.filter((x) => x !== k) : [...sel, k].slice(-2); son.roza(); yo.pinta(); } }));
      if (K1.length > 1) filas.push({ x: 'Unir estas dos', no: sel.length < 2, rojo: sel.length === 2, que: () => { if (sel.length < 2) { aviso = 'Marca dos pistas que creas que van juntas.'; return yo.pinta(); } yo.piensa(); } });
      if (E.ideas.length) { filas.push({ x: 'Lo que creo:', tipo: 'texto' }); for (const i of E.ideas.slice(-4)) filas.push({ x: IDEAS[i].t, tipo: 'texto', tacha: E.falsas.has(i) }); }
      if (!E.contado) filas.push({ x: 'Pedir ayuda a Tomás', medio: true, que: () => { casa.cierraHoja(); yo.pista(); } }); filas.push({ x: 'Cerrar', medio: !E.contado, que: () => casa.cierraHoja() });
      casa.hoja({ t: 'Libreta', sub: aviso || (K1.length > 1 ? 'Marca dos pistas que vayan juntas y decide qué significan.' : K1.length ? 'Aún tienes poco. Sigue mirando.' : 'Todavía no has apuntado nada.'), filas }); },
    piensa() { const [a, b] = sel, r = une(a, b, E.libreta); if (r.no) { aviso = r.no; sel = []; quieto = Math.max(0, quieto - 20); return yo.pinta(); } son.pasa();
      casa.hoja({ t: '¿Qué significa?', sub: `${texto(a)}. ${texto(b)}.`, filas: [...r.ideas.map((i) => ({ x: IDEAS[i].t, tipo: 'idea', tacha: E.falsas.has(i), que: () => { if (E.falsas.has(i)) return; E.ideas = [...E.ideas.filter((x) => x !== i), i]; quieto = 0; son.apunta(); sel = []; aviso = 'Apuntado. Es lo que tú crees: compruébalo.'; yo.pinta(); } })), { x: 'Todavía no lo sé', que: () => { sel = []; aviso = ''; yo.pinta(); } }] }); },
    // ---------- Registrar ----------
    async mira(que) { if (E.paso === 'intro') { corta(); yo.libre(); } if (E.paso === 'habla' || E.hablando && que !== 'ventana') return; if (que === 'ventana') { corta(); charla = false; const nueva = apunta('ventana'); if (nueva || !E.hechas.has('ventana')) { E.hechas.add('ventana'); await di('ventana'); } } },
    cogida(que) { if (E.paso === 'intro') { corta(); yo.libre(); } if (!PISTAS[que]) return; const una = PISTAS[que].length === 1; if (apunta(que, una ? 1 : 0) && E.paso !== 'habla') { corta(); di(que + '1'); if (!una && !giradas) casa.ayuda(AYUDA.vuelta); } },
    // le has dado la vuelta a lo que llevas
    gira(que) { if (!PISTAS[que] || PISTAS[que].length < 2 || E.libreta[que] !== 0 || E.paso === 'habla') return; corta(); apunta(que, 1); casa.pulso(0.6, 90); di(que + '2'); },
    abreHueco(h) { if (E.paso === 'intro') { corta(); yo.libre(); } if (!E.hechas.has(h)) { E.hechas.add(h); quieto = Math.max(0, quieto - 40); } },
    // ---------- Preguntar ----------
    gasta(n = 1) { if (E.contado) return; E.paciencia = Math.max(0, E.paciencia - n); son.mentira(); pose('nervios'); if (!E.paciencia) { E.cerrada = true; charla = false; } },
    async dice(...x) { casa.cierraHoja(); corta(); quieto = 0; const si = await seguido(...x); if (si && charla && !E.cerrada && !E.contado && casa.cerca()) yo.habla(); return si; },
    habla() { if (E.paso === 'intro') { corta(); yo.libre(); } if (E.paso === 'habla') return; if (E.contado) { charla = false; if (!E.hablando) di('todo'); return; } if (E.cerrada) { if (!E.hablando) { pose('nervios'); di('r_nada'); } return; } corta(); charla = true; const { hechas: h, libreta: L } = E, filas = [], P = (k, x, f) => { if (!h.has(k)) filas.push({ x, que: () => { h.add(k); f(); } }); };
      P('q_cena', '¿Quién ha cenado hoy?', () => yo.pregunta('q_cena', () => apunta('platos'), 'r_cuatro'));
      P('q_apagon', '¿Vio apagarse el faro?', () => yo.pregunta('q_apagon', () => apunta('apagon'), 'r_apagon'));
      if (h.has('q_cena')) P('q_raro', '¿Notó algo raro en la cena?', () => yo.raro()); P('q_salio', '¿De verdad no ha salido?', () => yo.pregunta('q_salio', () => yo.gasta(), 'insiste'));
      for (const i of E.ideas.filter((x) => !E.dichas.has(x)).slice(-3)) filas.push({ x: IDEAS[i].t, tipo: 'idea', que: () => yo.acusa(i) });
      filas.push({ x: 'Nada más', que: () => { charla = false; casa.cierraHoja(); } }); casa.hoja({ t: 'Remedios', puntos: [E.paciencia, PACIENCIA], sub: E.ideas.some((x) => !E.dichas.has(x)) ? 'Pregúntale, o dile lo que crees. Si te equivocas mucho, se cerrará.' : filas.length > 1 ? 'Pregúntale lo que quieras. Si la agobias, se cerrará.' : 'No se te ocurre nada más. También puedes enseñarle algo.', filas, lado: 1 }); },
    raro() { if (E.paciencia < 2) return yo.pregunta('q_raro', () => {}, 'r_nofije'); return yo.pregunta('q_raro', () => { E.sueno = true; apunta('sueno'); }, 'varela'); },
    // si cortas antes de que conteste, la pregunta sigue por hacer
    async pregunta(k, efecto, r) { let ya = false; const si = await yo.dice(k, 0.3, () => { ya = true; efecto(); }, r); if (!ya) E.hechas.delete(k); return si; },
    acusa(i) { const I = IDEAS[i]; E.dichas.add(i); if (i === 'verdad') return yo.confiesa(); let ya = false; return yo.dice(I.d, 0.4, () => { ya = true; if (I.cuesta) yo.gasta(I.cuesta); if (I.fin === 'mal') E.falsas.add(i); }, I.r).then(() => { if (!ya) E.dichas.delete(i); }); },
    // enseñarle lo que llevas en la mano
    async ensena(que) { if (E.paso === 'intro') { corta(); yo.libre(); } if (E.paso === 'habla' || (E.hablando && E.frase?.startsWith('r_'))) return; charla = false; if (E.contado) return di('todo'); if (E.cerrada) return yo.habla(); const k = 'e_' + que, otra = E.hechas.has(k); E.hechas.add(k); const r = { bota: 'nomia', tartera: 'r_tartera', farol: 'r_farol', cuchillo: 'r_cuchillo', frasco: 'r_frasco', rodillo: 'rodillo', vaso: 'vaso' }[que];
      if (otra) return yo.dice(() => yo.gasta(), 'insiste'); return yo.dice(0.4, () => { if (['cuchillo', 'frasco'].includes(que) && !E.libreta[que]) yo.gasta(); /* acusar con algo que ni has mirado bien */ }, r); },
    // has dado con la verdad: se sienta y lo cuenta
    async confiesa() { casa.cierraHoja(); corta(); charla = false; va('habla'); casa.ayuda(''); E.contado = true; quieto = 0; const habla = E.paciencia > 1 || E.sueno; if (!await seguido('d_verdad', 2.4)) return; son.silla(); casa.fundir(() => { casa.suelta(); R.pon('sentada', 0); R.gesto('pena'); R.evita(true, casa.lado()); casa.sienta(true); casa.deFrente(); K.ponSilla(true); K.sombra(); });
      if (!await seguido(2.6, 'bien', 0.7, () => { son.verdad(); R.evita(false); }, 'cena', 0.5, 'porque', 0.4, () => R.evita(true, casa.lado()), 'ael', 0.9, () => R.evita(false), 'r_noabrio', 0.8)) return; if (habla && !E.sueno && !await seguido('q_raro', 0.3, 'varela', () => { E.sueno = true; apunta('sueno'); })) return; R.evita(true, casa.lado()); va('libre'); casa.ayuda(AYUDA.puerta); },
    // ---------- Irse ----------
    puerta() { if (E.paso === 'habla') return; if (E.paso === 'intro') { corta(); yo.libre(); } charla = false; if (E.contado) return yo.sal('verdad'); const L = E.ideas.filter((i) => !E.falsas.has(i)).slice(-5); son.pasa();
      casa.hoja({ t: 'Salir', sub: L.length ? '¿Qué hizo Remedios esta noche? Elige con qué idea te vas.' : 'Todavía no sabes qué hizo Remedios esta noche. Une pistas en tu libreta.', filas: [...L.map((i) => ({ x: IDEAS[i].t, tipo: 'idea', que: () => yo.seguro(i) })), { x: 'Seguir en la cocina', que: () => casa.cierraHoja() }] }); },
    async seguro(i) { casa.cierraHoja(); corta(); T.ven(...casa.sitioTomas(), 'calma', 0.9); seVa = 12; if (!await seguido(0.7, 't_seguro')) return; casa.hoja({ t: '¿Estás seguro?', sub: IDEAS[i].t + '.', filas: [{ x: 'Sí, me voy con esto', rojo: true, que: () => yo.sal(i) }, { x: 'Seguir en la cocina', que: () => casa.cierraHoja() }] }); },
    sal(i) { casa.cierraHoja(); corta(); casa.ayuda(''); E.resultado = E.contado ? 'verdad' : { bien: 'solo', media: 'media', mal: 'mal' }[IDEAS[i].fin]; if (E.resultado === 'mal') { E.falsas.add(i); if (!E.cerrada) yo.gasta(9); } else if (E.resultado !== 'media') { E.fin = true; son.verdad(); resuelve(1, { r: E.resultado, sueno: E.sueno }); } casa.acaba(); },
    sigue() { E.resultado = null; va('libre'); quieto = 0; },
    // ---------- Tomás ---------- calla; solo habla si se lo pides desde la libreta o si llevas mucho rato sin descubrir nada
    consejo() { const L = E.libreta, n = Object.keys(L).length, sin = Object.keys(L).some((k) => !L[k]); if (E.contado) return 'h_puerta'; if (E.ideas.includes('verdad')) return E.cerrada ? 'h_puerta' : E.dichas.has('verdad') ? 'h_puerta' : 'h_dilo'; if (sin) return 'h_vuelta'; if (!('bota' in L && 'tartera' in L)) { if (!E.cerrada && n > 1 && !E.hechas.has('q_cena') && !E.hechas.has('q_apagon')) return 'h_habla'; return 'h_busca'; } if ('apagon' in L && !('ventana' in L) && !E.ideas.length) return 'h_ventana'; if (quedan(L, E.ideas)) return E.cerrada ? 'h_solo' : 'h_une'; return 'h_piensa'; },
    pista() { if (E.hablando || E.paso !== 'libre') return; quieto = 0; T.ven(...casa.sitioTomas(), 'calma', 0.95); seguido(0.9, yo.consejo()).then(() => { seVa = 5; }); },
    toca(que) { if (E.paso === 'habla') return; if (que === 'remedios') yo.habla(); else if (que === 'olla') { if (!E.hablando) di(E.cerrada ? 'r_nada' : E.contado ? 'todo' : 'sopa'); } else if (que === 'puerta') yo.puerta(); else yo.mira(que); },
    mover(dt) { H.avanza(dt); for (const k in color) if (color[k] < 1) { const r = color[k] = Math.min(1, color[k] + dt / 1.6); casa.color(k, r * r * (3 - 2 * r)); } if (seVa > 0 && (seVa -= dt) <= 0) T.vete();
      if (calmaT > 0 && !E.hablando && !E.contado && (calmaT -= dt) <= 0) { R.evita(false); if (!E.cerrada && E.paciencia > 1) { R.pon('remueve', 1.1); R.gesto('calma'); } } if (E.hablando || casa.conHoja()) return; E.t += dt; if (E.paso === 'libre' && !E.contado && (quieto += dt) > ATASCO) yo.pista(); },
    para() { corta(); va('espera'); } };
  return yo;
}
