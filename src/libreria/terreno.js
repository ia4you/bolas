// La forma del sitio: el lago, las lomas, el sendero de la cabaña, el camino del bosque, y por dónde se puede andar.
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const paso = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (h2(i, j) * (1 - a) + h2(i + 1, j) * a) * (1 - b) + (h2(i, j + 1) * (1 - a) + h2(i + 1, j + 1) * a) * b; };
export const fbm = (x, y, n = 4) => { let s = 0, a = 0.5; for (let i = 0; i < n; i++) { s += a * ruido(x, y); x = x * 2.03 + 17; y = y * 2.03 + 5; a *= 0.5; } return s; };
export const AGUA = -0.42, LAGO = { x: 4, z: -58, rx: 62, rz: 50 }, MUELLE = { x: 2.6, z0: -4.6, z1: -15.5 }, BARCA = [0.98, -13.4], CENTRO = [3, -55], OJO = [2, 1.62, 11.2];
// Metros desde la orilla: negativo es dentro del agua
export const tierra = (x, z) => { const a = (x - LAGO.x) / LAGO.rx, b = (z - LAGO.z) / LAGO.rz, r = Math.hypot(a, b); return (r - 1) * 52 + (fbm(x * 0.07 + 3, z * 0.07 + 8, 3) - 0.45) * 13 * paso(7, 26, Math.hypot(x - 2, z + 8)) + (ruido(x * 0.5, z * 0.5) - 0.5) * 0.9; };
export const sendero = (z) => 0.6 + 1.3 * Math.sin((z - 1) * 0.28);
// El camino del bosque: sale del claro, da una vuelta entre los árboles, se asoma al lago y vuelve
const P = [[4.5, 12], [9, 15], [15, 20.5], [23, 24], [32, 25.5], [40.5, 22], [46, 15], [47.5, 6.5], [46.5, -2], [41.5, -7.6], [34.5, -6.6], [29, -1], [23.5, 3.5], [17, 5.5], [11.5, 8]];
export const BOSQUE = (() => { const s = [], n = P.length, k = 7; for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((q) => P[(i + q + n) % n]); for (let j = 0; j < k; j++) { const t = j / k, f = (m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t); s.push([f(0), f(1)]); } } return s; })(), MIRADOR = [41.5, -8.6], BANCO_LAGO = [39.6, -8.3];
export const alCamino = (x, z) => { let m = 1e9; for (let i = 0; i < BOSQUE.length; i++) { const a = BOSQUE[i], b = BOSQUE[(i + 1) % BOSQUE.length], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz))), d = (x - a[0] - ux * t) ** 2 + (z - a[1] - uz * t) ** 2; if (d < m) m = d; } return Math.sqrt(m); };
export const alSendero = (x, z) => (z < -4.6 || z > 16 ? Math.hypot(x - sendero(Math.min(16, Math.max(-4.6, z))), z - Math.min(16, Math.max(-4.6, z))) : Math.abs(x - sendero(z)));
export const claro = (x, z) => Math.hypot((x + 0.5) / 1.12, z - 4.5); // el claro de la cabaña: hasta unos 13 no hay árboles
export const alto = (x, z) => { const d = tierra(x, z); let y = -2.8 + 2.8 * paso(-8, 3.2, d); const c = claro(x, z); y += paso(12, 70, c) * paso(4, 34, d) * (2.5 + 9 * fbm(x * 0.03 + 9, z * 0.03, 3)) + paso(40, 100, d) * 11 * fbm(x * 0.02 + 2, z * 0.02 + 6, 3); return y + (fbm(x * 0.35, z * 0.35, 2) - 0.375) * 0.42 * paso(1, 6, d) * paso(3.5, 10, c); };
// Altura del suelo que pisas (el muelle es de tablas)
export const enMuelle = (x, z) => Math.abs(x - MUELLE.x) < 0.95 && z < MUELLE.z0 + 0.15 && z > MUELLE.z1 - 0.1;
export const piso = (x, z) => (enMuelle(x, z) ? Math.max(0.09, alto(x, z)) : alto(x, z));
// El huerto, delante de la cabaña: valla con entrada por la derecha (de e0 a e1), ocho bancales y el banco de las semillas
export const HUERTO = { x0: -9.3, z0: 4.3, x1: -2.0, z1: 8.9, e0: 6.0, e1: 7.0 }, PARCELAS = [0, 1].flatMap((f) => [0, 1, 2, 3].map((c) => [-8.35 + c * 1.45, f ? 7.75 : 5.25])), BANCO = [-2.72, 4.72];
export const enHuerto = (x, z) => x > HUERTO.x0 && x < HUERTO.x1 && z > HUERTO.z0 && z < HUERTO.z1;
const pisaHuerto = (x, z) => { if (x > HUERTO.x1 - 0.4 && x < 0.4) return z > HUERTO.e0 + 0.18 && z < HUERTO.e1 - 0.18; if (x < HUERTO.x0 + 0.3 || z < HUERTO.z0 + 0.3 || z > HUERTO.z1 - 0.3) return false; if (x > -3.55 && z < 5.2) return false; if (x > -3 && z > 7.65) return false; /* la cesta */ return !PARCELAS.some(([a, b]) => Math.abs(x - a) < 0.66 && Math.abs(z - b) < 0.74); };
export const sePisa = (x, z) => { if (x < 0 && z > 3.9 && z < 9.4 && pisaHuerto(x, z)) return true; if (x < -1.8 && z > 3.9 && z < 9.3) return false; if (Math.abs(x - MUELLE.x) < 0.68 && z < -3 && z > MUELLE.z1 + 0.35) return true; if (x > -6.6 && x < -0.75 && z > -4 && z < 3.2) return false; if (z > -4.4 && z < 15 && x > -0.5 && x < 5.2 && tierra(x, z) > 1.2) return true; if (Math.hypot(x - 0.5, z - 8.5) < 6) return true; if (Math.hypot(x - MIRADOR[0], z - MIRADOR[1]) < 1.7) return true; return alCamino(x, z) < 1.25; };
