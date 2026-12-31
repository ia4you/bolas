# Pasa las cuentas de luz.cpp a imágenes y colores. Lo llama luz.cjs
import sys, json, struct, os
import numpy as np
from PIL import Image, ImageFilter
T, D, NOM = sys.argv[1:4]; os.makedirs(D, exist_ok=True); C = json.load(open(T + '/cuarto.json')); S = C['S']; w, d = round((S[2] - S[0]) * 62.5), round((S[3] - S[1]) * 62.5); W, H, x2, y2, y3 = 1024, (d + 408) // 4 * 4, max(w, d) + 7, d + 7, d + 207; ZONAS = ((2, 2, w, d), (x2, 2, w, d), (2, y2, w, 196), (x2, y2, w, 196), (2, y3, d, 196), (x2, y3, d, 196))
EXP = float(os.environ.get('LUZ_EXP', C.get('exp', 1.2)))
def suaviza(a, m, r, k):  # quita el grano sin borrar los bordes de las sombras
    h, w, _ = a.shape; s = np.zeros_like(a); p = np.zeros((h, w, 1)); l = np.log(a.mean(2, keepdims=True) + .01)
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            b = np.roll(a, (dy, dx), (0, 1)); g = np.roll(l, (dy, dx), (0, 1)); mm = np.roll(m, (dy, dx), (0, 1)); q = np.exp(-(dx * dx + dy * dy) / (r * r * .6)) * np.exp(-((g - l) / k) ** 2) * mm; s += b * q; p += q
    return s / np.maximum(p, 1e-9)
M, I = np.fromfile(T + '/mapa.f32', 'f4').reshape(2, H, W, 3).astype(float) * EXP; ok = (M[..., :1] >= 0).astype(float); M = np.maximum(M, 0)
# cada pared por su lado; la luz rebotada es suave y se alisa mucho, la directa casi nada
R = np.zeros_like(M)
for x, y, w, h in ZONAS:
    q = np.s_[max(0, y - 2):y + h + 2, x - 2:x + w + 2]; b = suaviza(suaviza(I[q], ok[q], 5, .5), ok[q], 5, .25); R[q] = suaviza(M[q], ok[q], 2, .3) + b
M = R
rng = np.random.default_rng(3); cod = lambda x: np.clip(np.sqrt(np.clip(x, 0, 4) / 4) * 255 + rng.uniform(0, 1, x.shape[:2] + (1,)), 0, 255).astype('u1')
print('suelo medio', M[2:d + 2, 2:w + 2].mean((0, 1)).round(3), 'techo', M[2:d + 2, x2:x2 + w].mean((0, 1)).round(3), 'paredes', M[y2 + 10:y2 + 190, 2:w + 2].mean((0, 1)).round(3))
Image.fromarray(cod(M)).save(D + f'/{NOM}.webp', quality=94, method=6)
E = np.fromfile(T + '/espejo.f32', 'f4').reshape(256, 512, 3).astype(float) * EXP; Image.fromarray(cod(E[::-1])).filter(ImageFilter.GaussianBlur(1.5)).save(D + f'/{NOM}-espejo.webp', quality=88, method=6)
def revela(x):
    x = x * 1.15 / .6; x = x @ np.array([[.59719, .076, .0284], [.35458, .90834, .13383], [.04823, .01566, .83777]]); x = (x * (x + .0245786) - .000090537) / (x * (.983729 * x + .432951) + .238081); x = x @ np.array([[1.60475, -.10208, -.00327], [-.53108, 1.10813, -.07276], [-.07367, -.00605, 1.07602]]); return np.clip(x, 0, 1) ** (1 / 2.2)
L = open(T + '/piezas.txt').read().split(); n = int(L[0]); P = [(L[1 + i * 3], int(L[2 + i * 3]), int(L[3 + i * 3])) for i in range(n)]
geo = open(T + '/piezas.geo', 'rb'); lz = open(T + '/puntos.f32', 'rb'); cab, blo, o = [], [], 0
for id, k, ix in P:
    p, nn, c, f = [np.frombuffer(geo.read(k * 12), 'f4').reshape(-1, 3).astype(float) for _ in range(4)]; geo.read(ix * 4); r = np.frombuffer(lz.read(k * 28), 'f4').reshape(-1, 7).astype(float); e = (r[:, :3] + r[:, 3:6]) * EXP; mal = r[:, 6] > .55
    # los puntos que están en el mismo sitio y miran igual comparten luz: así no se ven los triángulos
    key = np.round(np.concatenate([p / .004, nn * 3], 1)).astype(int); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); s = np.stack([np.bincount(inv, e[:, j]) for j in range(3)], 1) / np.bincount(inv)[:, None]; e = s[inv]
    if mal.any() and not mal.all():  # los puntos tapados por otra pieza toman la luz del vecino más cercano que mira igual
        bien = np.flatnonzero(~mal)
        for i in np.flatnonzero(mal): d = ((p[bien] - p[i]) ** 2).sum(1) + .25 * (1 - nn[bien] @ nn[i]); c5 = np.argpartition(d, 5)[:6]; w = 1 / (d[c5] + 1e-4); e[i] = (e[bien[c5]] * w[:, None]).sum(0) / w.sum()
    if NOM == 'salon' and id == 'cosas':  # la puerta de la calle: la tabla de detrás, como sus cuarterones
        t = (abs(p[:, 0] - .42) < .47) & (p[:, 1] < 2.07) & (nn[:, 2] < -.9); a = t & (p[:, 2] > 8.27) & (p[:, 2] < 8.285); b = t & (p[:, 2] > 8.29); e[b] = e[a].mean(0) * .92
    if NOM == 'biblio' and id == 'cosas': e[(p[:, 2] > 2.44) & (nn[:, 2] > .7)] = [.6, .42, .27]  # el marco de la puerta, por el lado del salón
    if id == 'nevera':  # se calcula cerrada: por dentro, la luz que tiene al abrirse
        q = p[:, 0] > 6.803; e[q] = np.array([.8, .78, .72]) * (.62 + .38 * np.abs(nn[q][:, :1])) * (1 + .15 * nn[q][:, 1:2])
    if id == 'cosas' or id.startswith('ventana'):  # se calcula con las ventanas cerradas: los cantos que tapan las hojas quedarían negros al abrirlas
        q = np.abs(c - [.898, .839, .741]).max(1) < .02
        if q.any(): m = np.percentile(e[q], 75, axis=0); n0 = q & (e.mean(1) < .4 * m.mean()); e[n0] = m * .55; print('cantos de ventana', n0.sum(), 'de', q.sum())
    if id == 'muebles':  # las pantallas de las lámparas dejan pasar la luz
        for x, z in C.get('pantallas', []): e[(np.hypot(p[:, 0] - x, p[:, 2] - z) < .4) & (p[:, 1] > 1.7)] = [1.15, .9, .66]; e[(np.hypot(p[:, 0] - x, p[:, 2] - z) < .4) & (p[:, 1] > 1.7) & (nn[:, 1] < -.6)] = [4, 3.3, 2.5]
    alb = np.clip(c, 0, None) ** 2.2; b = (revela(alb * e) * 255 + .5).astype('u1').tobytes(); cab.append([id, o, len(b)]); blo.append(b); o += len(b)
j = json.dumps(cab).encode(); j += b' ' * (-len(j) % 4); open(D + f'/{NOM}.bin', 'wb').write(struct.pack('<I', len(j)) + j + b''.join(blo)); print({f: os.path.getsize(D + '/' + f) for f in os.listdir(D) if f.startswith(NOM)})
