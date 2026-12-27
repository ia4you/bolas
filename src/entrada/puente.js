// El puente entre la galería y los juegos. Cada juego es su propia página dentro de un marco, y la sesión de VR
// pasa de la galería al juego y vuelve, así que las gafas nunca salen de VR.
let sesion = null, quien = 'galeria', marco = null, soltada = false, cuadros = 0, alSoltar = null, quita = null;
const oyentes = { galeria: [], juego: [] };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
export const enJuego = () => quien === 'juego';
export const cerrar = () => sesion?.end().catch(() => {});

// A partir de aquí se apunta quién escucha a la sesión, para poder decirle a uno solo «se ha acabado»
export function adoptar(s, { fin }) {
  sesion = s; quien = 'galeria'; oyentes.galeria.length = oyentes.juego.length = 0;
  const pon = s.addEventListener.bind(s), pinta = s.updateRenderState.bind(s), cuadro = s.requestAnimationFrame.bind(s); quita = s.removeEventListener.bind(s);
  s.addEventListener = (t, f, o) => { oyentes[quien].push([t, f]); pon(t, f, o); };
  s.removeEventListener = (t, f, o) => { for (const l of Object.values(oyentes)) { const i = l.findIndex((x) => x[0] === t && x[1] === f); if (i >= 0) l.splice(i, 1); } quita(t, f, o); };
  s.updateRenderState = (e) => { if (quien === 'juego' && !soltada && (e.layers || e.baseLayer)) { soltada = true; alSoltar?.(); despedir('galeria'); } return pinta(e); };
  s.requestAnimationFrame = (f) => cuadro((t, c) => { if (quien === 'juego' && soltada) cuadros++; f(t, c); });
  pon('end', () => { sesion = null; quien = 'galeria'; cerrarMarco(); setTimeout(fin); }); // se han quitado las gafas o han salido de VR
}
function despedir(de) {
  const l = oyentes[de].splice(0); l.forEach(([t, f]) => quita(t, f));
  for (const [t, f] of l) if (t === 'end') try { f.call(sesion, new Event('end')); } catch (e) { console.warn(e); }
}
// Los mandos ya estaban encendidos: hay que presentárselos al que llega
function presentar() { sesion?.dispatchEvent(Object.assign(new Event('inputsourceschange'), { added: [...sesion.inputSources], removed: [] })); }
function cerrarMarco() {
  if (!marco) return; const m = marco; marco = null;
  try { m.contentWindow.speechSynthesis?.cancel(); m.contentDocument.querySelectorAll('canvas').forEach((c) => (c.getContext('webgl2') || null)?.getExtension('WEBGL_lose_context')?.loseContext()); } catch (e) { console.warn(e); }
  m.remove();
}
// Abre un juego. Mientras carga, la galería se sigue viendo; la deja justo cuando el juego va a dibujar
export async function abrir(url, { suelta }) {
  if (!sesion || quien === 'juego' || marco) return; const s = sesion, fallo = (x) => { if (sesion === s) return new Error(x); return Object.assign(new Error('fuera'), { fuera: true }); };
  soltada = false; cuadros = 0; alSoltar = suelta; const m = marco = document.createElement('iframe'); m.src = url + '?galeria'; m.className = 'juego'; m.allow = 'xr-spatial-tracking; autoplay'; m.title = 'Juego';
  const cargado = new Promise((r) => { m.onload = r; }); document.body.append(m);
  await Promise.race([cargado, espera(30000)]); if (marco !== m || sesion !== s) throw fallo('cerrado');
  const w = m.contentWindow, boton = m.contentDocument?.querySelector('#gafas, #vrBtn'); if (!boton || !w.navigator.xr) { cerrarMarco(); throw fallo('sin botón'); }
  Object.defineProperty(w.navigator.xr, 'requestSession', { configurable: true, value: async () => { quien = 'juego'; return s; } });
  boton.disabled = false; boton.click();
  const tope = performance.now() + 25000; for (let i = 0; performance.now() < tope && cuadros < 3; i++) { await espera(50); if (sesion !== s) throw fallo('cerrado'); if (i > 6 && !soltada && !boton.disabled) break; } // el juego se ha rendido y ha vuelto a encender su botón
  if (cuadros < 3) { if (!soltada) { despedir('juego'); quien = 'galeria'; cerrarMarco(); } throw fallo('sin imagen'); }
  presentar();
}
export async function volver(renderer, bucle) {
  if (quien !== 'juego' || !sesion) return false; const s = sesion;
  try { marco.contentWindow.requestAnimationFrame = () => 0; } catch (e) { console.warn(e); } // el juego que se va no debe seguir dibujando en su página
  despedir('juego'); quien = 'galeria'; renderer.setAnimationLoop(bucle); await renderer.xr.setSession(s); presentar(); setTimeout(cerrarMarco, 250); return true;
}
