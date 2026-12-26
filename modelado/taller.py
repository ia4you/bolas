"""Modela las piezas del taller de personajes y las guarda en public/taller/<pieza>.bin

Cada pieza (cuerpo, pelos, ropa...) comparte medidas y huesos, así que se pueden mezclar. Se modelan casi sin color:
el juego las tiñe por zonas (piel, pelo, tela, segunda tela, pantalón, zapatos e iris). Medidas en centímetros,
con el origen en el centro de la cabeza, +z hacia delante y +y hacia arriba.
Uso: pip install numpy scipy scikit-image fast-simplification; python3 modelado/taller.py [pieza...]
"""
import json, struct, sys, os
from multiprocessing import Pool
import numpy as np
from scipy.ndimage import map_coordinates
from skimage.measure import marching_cubes
import fast_simplification

HUESOS = ['pelvis', 'pecho', 'cabeza', 'brazoI', 'antebrazoI', 'manoI', 'dedosI', 'brazoD', 'antebrazoD', 'manoD', 'dedosD', 'ojoI', 'ojoD', 'cejaI', 'cejaD', 'piernaI', 'pantorrillaI', 'piernaD', 'pantorrillaD']
PIEL, PELO, TELA, TELA2, PANTALON, ZAPATO, IRIS = range(1, 8)  # zonas que se tiñen; 0 es color fijo
H = {n: i for i, n in enumerate(HUESOS)}
V = lambda *a: np.array(a, float)

# ---------- Volúmenes ----------
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def esfera(p, c, r): return np.linalg.norm(p - c, axis=-1) - r
def elip(p, c, r):
    q = (p - c) / r; k0 = np.linalg.norm(q, axis=-1); k1 = np.linalg.norm(q / r, axis=-1)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def caps(p, a, b, ra, rb=None):
    rb = ra if rb is None else rb; ab = b - a
    t = np.clip(((p - a) @ ab) / max(ab @ ab, 1e-9), 0, 1)
    return np.linalg.norm(p - a - t[..., None] * ab, axis=-1) - (ra + (rb - ra) * t)
def caja(p, c, m, r):
    q = np.abs(p - c) - (np.array(m) - r)
    return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
def toro(p, c, r1, r2, sx=1, sz=1, inc=0):
    q = p - c; y = q[..., 1] - inc * q[..., 2]
    return np.hypot(np.hypot(q[..., 0] / sx, q[..., 2] / sz) - r1, y) - r2
suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def gira(v, eje, ang):
    eje = eje / np.linalg.norm(eje); c, s = np.cos(ang), np.sin(ang)
    return v * c + np.cross(eje, v) * s + eje * (eje @ v) * (1 - c)

def cadena(p, pts, rs, plano=None):
    """Mechón: tubo que sigue unos puntos; solo se calcula cerca de él."""
    pts = np.array(pts); lo, hi = pts.min(0) - max(rs) - 1.6, pts.max(0) + max(rs) + 1.6
    d = np.full(p.shape[:-1], 9.0); m = np.all((p > lo) & (p < hi), -1); q = p[m]
    if not len(q): return d
    e = np.full(len(q), 9.0)
    for i in range(len(pts) - 1): e = np.minimum(e, caps(q, pts[i], pts[i + 1], rs[i], rs[i + 1]))
    d[m] = e; return d

# ---------- Cabeza ----------
CRANEO, RC = V(0, 2, -0.8), V(8.5, 8.6, 9.0)
OJO, ROJO = V(3.4, 0.2, 5.6), 2.3
def cabeza(p, o):
    f = o.get('mandibula', 1.0); q = p.copy(); q[..., 0] = np.abs(q[..., 0])
    d = elip(p, CRANEO, RC); d = smin(d, elip(p, V(0, -3.4, 1.2), V(6.9 * f, 5.9, 6.6)), 5)
    d = smin(d, esfera(q, V(3.7, -3.6, 4.1), 2.7), 4); d = smin(d, esfera(p, V(0, -7.6 - o.get('menton', 0), 4.0), 1.9 * f), 3.4)
    n = o.get('nariz', 1.0); d = smin(d, elip(p, V(0, -2.1, 8.0), V(1.0 * n, 0.85 * n, 1.25)), 1.1)
    oreja = elip(q, V(8.7, -0.9, -0.7), V(1.0, 2.1, 1.5)); oreja = smax(oreja, -elip(q, V(9.6, -0.7, -0.1), V(0.7, 1.3, 0.8)), 0.6); d = smin(d, oreja, 0.9)
    return smin(d, caps(p, V(0, -6, -1.4), V(0, -19, -2.4), 2.9 * o.get('cuello', 1), 3.5 * o.get('cuello', 1)), 2.6)

def en_craneo(az, el, extra=0.6):
    """Punto del cuero cabelludo: az 0 = frente, + hacia la izquierda de quien mira; el 90 = coronilla (grados)."""
    a, e = np.radians(az), np.radians(el); u = V(np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e))
    return CRANEO + u * (1 / np.linalg.norm(u / RC) + extra)
def casquete(p, o, extra=0.55):
    d = elip(p, CRANEO, RC + extra); q = np.abs(p[..., 0])
    n = V(0, 0.62, -0.78); linea = (p - V(0, o.get('frente', 6.2), 5.4)) @ n + 0.10 * np.maximum(q - 3, 0)
    d = smax(d, -linea, 0.8)
    return smax(d, -elip(np.stack([q, p[..., 1], p[..., 2]], -1), V(9.2, -0.6, -0.4), V(1.6, 2.7, 2.0)), 0.5)
def camino(pts, n=9):
    pts = np.array(pts, float); t = np.linspace(0, len(pts) - 1, n); i = np.minimum(t.astype(int), len(pts) - 2); f = (t - i)[:, None]
    P = lambda k: pts[np.clip(k, 0, len(pts) - 1)]
    a, b, c, d = P(i - 1), P(i), P(i + 1), P(i + 2)
    return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3)
def grosor(n, r, punta=0.25): t = np.linspace(0, 1, n); return r * np.where(t < 0.25, 0.65 + 1.4 * t, 1 - (1 - punta) * (np.maximum(t - 0.25, 0) / 0.75) ** 1.8)

def mechones(o, az0):
    """Los mechones de cada peinado: lista de (puntos, radios)."""
    r = np.random.default_rng(o['semilla']); L = []; e = o['peinado']; raya = o.get('raya', 25)
    def m(pts, g, punta=0.25, n=9): c = camino(pts, n); L.append((c, grosor(n, g, punta)))
    j = lambda s: r.uniform(-s, s)
    cor = lambda: en_craneo(raya * 1.2 + j(14), 74 + j(8), 0.5)
    if e in ('corto', 'revuelto', 'cepillo'):
        for a in np.arange(-180, 180, 20):
            baja = -28 if abs(a) > 110 else (2 if abs(a) > 60 else 34)
            for k in range(2):
                b = a + 10 * k + j(5); fin = baja + 18 * k + j(5); lev = 0.9 + 0.7 * k
                m([en_craneo(b * 0.8 + raya * 0.2, 72, lev), en_craneo(b, (72 + fin) / 2 + 6, lev + 0.5), en_craneo(b + 6, fin, lev - 0.2)], 1.5 + j(0.25))
        if e == 'corto':
            for k in range(7): m([en_craneo(raya + 5, 58 - k * 2, 0.9), en_craneo(raya - 22 - k * 7, 50 + k, 2.3), en_craneo(raya - 45 - k * 9, 34 + k * 2 + j(3), 1.3)], 1.55)
        if e == 'revuelto':
            for k in range(22):
                a, c = j(150), r.uniform(30, 85); m([en_craneo(a, c, 0.6), en_craneo(a + j(15), c - 8, 2.2), en_craneo(a + j(30), c - 16, 3.4 + j(0.6))], 1.25, 0.1)
            for k in range(5): m([en_craneo(-24 + k * 12, 62, 1), en_craneo(-20 + k * 11, 47, 2.4), en_craneo(-26 + k * 12 + j(6), 27 + j(4), 1.7)], 1.35, 0.1)
        if e == 'cepillo':
            for k in range(26):
                a, c = j(65), r.uniform(42, 84); m([en_craneo(a, c, 0.4), en_craneo(a, c + 3, 2), en_craneo(a * 0.95, c + 7, 3.2)], 1.2, 0.3)
    if e == 'rizos':
        for k in range(150):
            a, c = r.uniform(-180, 180), np.degrees(np.arcsin(r.uniform(-0.45, 1)))
            if (abs(a) < 62 and c < 40) or (abs(a) < 105 and c < 2): continue
            q = en_craneo(a, c, 1.3 + r.uniform(0, 1.3)); d = V(j(1), j(1), j(1)); L.append((np.array([q, q + d]), np.array([1.55, 1.4]) + j(0.2)))
    if e in ('melena', 'media', 'recogido', 'coletas', 'coleta', 'trenzas'):
        largo = {'melena': -21, 'media': -9.5}.get(e)
        for lado in (-1, 1):
            for k in range(9):   # desde la raya hacia los lados
                a = lado * (22 + k * 19.2); y0 = 76 - k * 1.2
                p0, p1, p2 = en_craneo(raya * 0.6 + a * 0.25, y0, 0.7), en_craneo(a * 0.9, 48, 1.7), en_craneo(a, 14, 1.8 if k < 3 else 1.5)
                if largo is None:   # tirante hacia atrás
                    dst = en_craneo(180 - 0, 28, 0.6) if e != 'coletas' and e != 'trenzas' else en_craneo(lado * 112, 2, 0.9)
                    if k < 7: m([en_craneo(raya * 0.3 + lado * (4 + k * 7), 52 + k * 4.5, 0.6), en_craneo(lado * (55 + k * 9), 48 - k * 3, 1.0), dst], 1.55, 0.7)
                    if k < 5: m([en_craneo(lado * (12 + k * 12), 40 - k * 5, 0.35), en_craneo(lado * (62 + k * 8), 24 - k * 4, 0.9), dst], 1.35, 0.7)
                    continue
                for c in range(2):
                    fin = largo + j(1.4) + (0 if k > 1 else 2.5); x, z = np.sin(np.radians(a)), np.cos(np.radians(a)); w = (9.3 if e == 'melena' else 9.6) + 0.9 * c
                    onda = o.get('onda', 0.8)
                    q = [p0, p1 + V(0, c * 0.4, 0), p2]
                    N = 4
                    for s in range(1, N + 1):
                        y = p2[1] + (fin - p2[1]) * s / N; g = 1 + onda * 0.06 * np.sin(s * 2.4 + c * 2 + k)
                        zz = min(z * w * 0.95 - 0.8, 3.4 if e == 'media' else 2.2); q.append(V(x * w * g * (1 if s < N else 0.9), y, zz - (0.4 * s if z > 0 else 0)))
                    m(q, 1.7 + j(0.15), 0.3, 15)
        for k in range(o.get('flequillo', 0)): m([en_craneo(raya * 0.4, 72, 0.9), en_craneo(-34 + k * 9.5, 52, 2.0), en_craneo(-40 + k * 11 + j(3), 25 + j(2), 1.35)], 1.5, 0.35)
        if e == 'recogido':
            c = en_craneo(180, 62, 3.2)
            for k in range(14): a = k * 0.9; L.append((np.array([c + V(np.cos(a + s) * 2.6, np.sin(a * 0.5) * 1.4, np.sin(a + s) * 2.6) for s in np.linspace(0, 2.2, 6)]), np.full(6, 1.35)))
        if e == 'coleta':
            c = en_craneo(180, 38, 1.5)
            for k in range(9): a = k * 0.7; d = V(np.cos(a) * 1.5, 0, np.sin(a) * 1.2); m([c, c + V(0, 1.6, -2.4) + d * 0.7, c + V(0, -2, -5) + d * 1.3, c + V(0, -10, -4.6) + d * 1.4, c + V(j(1), -17 + j(2), -2.5) + d * 0.5], 1.5, 0.2, 12)
        if e == 'coletas':
            for lado in (-1, 1):
                c = en_craneo(lado * 112, 2, 1.4)
                for k in range(8): a = k * 0.8; d = V(np.cos(a) * 1.2, 0, np.sin(a) * 1.4); m([c, c + V(lado * 2.6, 0.8, 0) + d, c + V(lado * 4.2, -4, 0.6) + d * 1.5, c + V(lado * 3.4, -10 + j(1.2), 1.4) + d * 0.7, c + V(lado * 4.6, -13 + j(1), 1.8) + d * 0.2], 1.35, 0.2, 12)
        if e == 'trenzas':
            for lado in (-1, 1):
                c = en_craneo(lado * 112, 2, 1.0) + V(0, -1.5, 0)
                for k in range(3): L.append((np.array([c + V(lado * (0.8 + s * 0.05) + 1.0 * np.sin(s * 0.75 + k * 2.09), -s, 1.5 + s * 0.12 + 0.8 * np.sin(2 * (s * 0.75 + k * 2.09))) for s in np.linspace(0, 17, 26)]), np.linspace(1.3, 0.8, 26)))
    if o.get('barba'):
        for a in np.arange(-74, 75, 9.0):
            for k in range(2): z = np.cos(np.radians(a)); x = np.sin(np.radians(a)); m([V(x * 7.2, -3.4 - 2.2 * z * z - k * 1.3, 1.4 + 5.6 * z), V(x * 6.6, -6.6 - k * 1.2, 1.4 + 5.6 * z), V(x * 4.9, -9.6 - 1.4 * z - k * 0.4, 1.2 + 5.0 * z)], 1.15, 0.3)
    if o.get('barba') or o.get('bigote'):
        for lado in (-1, 1):
            for k in range(3): m([V(lado * 0.2, -3.65 - k * 0.15, 8.75), V(lado * (1.7 + k * 0.2), -3.9 - k * 0.3, 8.35), V(lado * (3.3 + k * 0.35), -5.1 - k * 0.35 + (0.9 if o.get('barba') else 0), 6.9)], 0.62, 0.3)
    return L
def pelo(p, o):
    d = casquete(p, o)
    for pts, rs in mechones(o, 0): d = smin(d, cadena(p, pts, np.array(rs) * 1.12), 1.5)
    # la cara queda siempre despejada
    con = o.get('barba') or o.get('bigote'); libre = elip(p, V(0, 0.2 if con else -1.4, 7.6), V(7.0, 4.6 if con else 7.0, 7.4))
    d = smax(d, -libre, 0.6)
    if o.get('barba') or o.get('bigote'): d = smax(d, -elip(p, V(0, -5.6, 9.4), V(2.6, 0.75, 3.4)), 0.3)
    return d

# ---------- Cuerpo ----------
# Se modela con el cuello largo y luego se sube SUBE centímetros
SUBE = V(0, 5.2, 0)
CUERPO = ('tors', 'braz', 'piel', 'mano', 'pier', 'zapa', 'cuel', 'cord')
def hombros(o): return 10.4 * o.get('ancho', 1)
def torso(p, o):
    a = o.get('ancho', 1); b = o.get('barriga', 0); q = p.copy(); q[..., 0] = np.abs(q[..., 0])
    d = elip(p, V(0, -28, -2.4), V(10.0 * a, 11.5, 6.9))
    d = smin(d, caps(q, V(0, -19.6, -2.6), V(9.4 * a, -22.0, -2.6), 3.6, 3.9), 3.5)
    d = smin(d, elip(p, V(0, -42, -1.6 + b), V(8.7 * a + b, 11, 6.7 + b)), 6)
    d = smax(d, -(p[..., 1] + 51), 1.2)
    # arrugas de la tela
    y, x, z = p[..., 1], p[..., 0], p[..., 2]
    d = d + 0.28 * np.sin(y * 0.55 + 0.35 * np.abs(x) + 1.2 * np.sin(x * 0.2)) * suave(-34, -44, y) + 0.12 * np.sin(x * 0.8 + y * 0.3)
    r = o['ropa']
    if r in ('jersey', 'sudadera'): d = smin(d, toro(p, V(0, -50, -1.6 + b * 0.6), 8.7 * a + b * 0.8, 1.05, 1, 0.78), 0.5)
    if r == 'cuello alto': d = smin(d, caps(p, V(0, -13.2, -1.9), V(0, -18, -2.4), 4.3, 4.8), 0.8)
    if r == 'sudadera':
        d = smin(d, toro(p, V(0, -16.4, -3.4), 5.9, 2.0, 1.05, 0.9, 0.35), 0.8); d = smin(d, elip(p, V(0, -20.5, -9.4), V(6.6, 5.4, 3)), 1.4)
        d = smin(d, caja(p, V(0, -41.5, 5.2 + b), (6.2, 4.0, 1.6), 1.2), 0.7)
    if r == 'camisa':
        for s in (-1, 1): d = smin(d, caps(p, V(s * 0.9, -19.4, 2.6), V(s * 4.6, -16.0, 0.6), 0.95, 0.8), 0.35); d = smin(d, caps(p, V(s * 4.6, -16.0, 0.6), V(0, -15.2, -5.8), 0.85), 0.35)
        d = smin(d, caja(p, V(0, -35, 5.0 + b * 0.8), (0.95, 15, 1.4), 0.3), 0.3)
    if r == 'vestido': 
        t = np.clip((-42 - y) / 26, 0, 1); an = np.arctan2(x, z); rr = 8.6 + 7.2 * t + (0.75 * t) * np.sin(an * 9)
        f = smax((np.hypot(x, (z + 1.8) * 1.12) - rr) * 0.9, np.maximum(y + 40, -68 - y), 0.7); d = smin(d, f, 2.5)
    return smax(d, -caps(p, V(0, -10, -1.8), V(0, -18.0, -2.3), 3.7), 0.4)
def cuello(p, o): return {'jersey': lambda: toro(p, V(0, -17.0, -2.3), 4.5, 1.2, 1, 0.95, 0.25), 'camiseta': lambda: toro(p, V(0, -17.7, -2.3), 4.8, 0.6, 1, 0.95, 0.3)}.get(o['ropa'], lambda: toro(p, V(0, -17.7, -2.3), 4.9, 0.95, 1.05, 1, 0.3))()
def peto(p, o):
    x, y, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]
    zona = np.minimum(np.minimum(y + 38, np.maximum(np.maximum(x - 6.4, y + 26), -z)), np.maximum(np.abs(x - 5.2) - 1.1, y + 15))
    return smax(torso(p, o) - 0.55, zona, 0.4)
def cordones(p, o): return np.min([caps(p, V(s * 1.9, -18.6, 3.0), V(s * 2.3, -28, 5.6), 0.36, 0.42) for s in (-1, 1)], axis=0)
DIR = lambda s: V(s * 0.55, -0.835, 0) / np.linalg.norm(V(0.55, 0.835, 0))
LB, LA = 14.5, 13.5
def ejes(s, o): h = V(s * hombros(o), -21.9, -2.6); d = DIR(s); return h, h + d * LB, h + d * (LB + LA), d
def brazo(p, o, s):
    h, c, m, d = ejes(s, o); g = o.get('brazo', 1); corta = o['ropa'] in ('camiseta', 'vestido')
    e = smin(caps(p, h, c, 3.45 * g, 2.9 * g), caps(p, c, m, 2.85 * g, 2.35), 0.8); t = (p - h) @ d
    if corta: return smax(caps(p, h, h + d * 8.4, 3.5 * g, 3.75 * g), t - 8.4, 0.5)
    e = e + 0.16 * np.sin(t * 1.15 + p[..., 2] * 0.5) * (np.exp(-((t - LB) / 5) ** 2) + np.exp(-((t - LB - LA + 3) / 4) ** 2))
    e = smin(e, caps(p, m - d * 1.7, m - d * 0.4, 2.55), 0.3)
    return smax(e, t - (LB + LA - 0.1), 0.4)
def brazopiel(p, o, s):
    h, c, m, d = ejes(s, o); g = o.get('brazo', 1); return smin(caps(p, h + d * 6, c, 2.7 * g, 2.3 * g), caps(p, c, m, 2.35 * g, 1.65), 0.8)
def base_mano(s, o):
    """La mano, con los dedos siguiendo el brazo y la palma mirando hacia atrás (-z)."""
    _, _, m, d = ejes(s, o); lado = np.cross(V(0, 0, 1), d) * s; return m, d, lado / np.linalg.norm(lado)   # lado: hacia el pulgar
def mano(p, o, s):
    m, d, l = base_mano(s, o); n = V(0, 0, -1); g = o.get('mano', 1)
    q = np.stack([(p - m) @ l, (p - m) @ d, (p - m) @ n], -1) / g; P = lambda x, y, z: V(x, y, z)
    e = caps(q, P(0, -2.5, 0), P(0, 1, 0), 1.6, 1.7)
    e = smin(e, caja(q, P(0, 4.0, 0), (2.75, 3.0, 1.25), 1.2), 1.2)
    for k, (x, lg) in enumerate([(1.95, 3.3), (0.68, 3.9), (-0.62, 3.6), (-1.85, 2.7)]):
        a, b, c = P(x, 6.2, 0), P(x * 1.12, 6.2 + lg * 0.52, 0.35), P(x * 1.16, 6.2 + lg, 1.15)
        e = smin(e, np.minimum(caps(q, a, b, 0.78, 0.74), caps(q, b, c, 0.74, 0.62)), 0.28)
    e = smin(e, np.minimum(caps(q, P(1.8, 1.8, 0.3), P(3.5, 4.0, 1.1), 1.05, 0.85), caps(q, P(3.5, 4.0, 1.1), P(4.0, 6.1, 1.5), 0.85, 0.66)), 0.7)
    return e * g
PIE = [[(-5.2,-54,-1.5),(-6.4,-76,0.5),(-6.8,-97,-2),(-0.25,0,1)],[(5.2,-54,-1.5),(6.4,-76,0.5),(6.8,-97,-2),(0.25,0,1)]]
def piernas(p, o):
    w = o.get('ancho', 1); d = elip(p, V(0, -52, -1.8), V(8.7 * w, 6, 6.8)); L = o.get('patas', PIE)
    for h, r, t, _ in L:
        h, r, t = V(*h), V(*r), V(*t); e = smin(caps(p, h, r, 5.0, 3.9), caps(p, r, t, 3.9, 3.3), 1.6); d = smin(d, e, 1.6)
    return d + 0.15 * np.sin(p[..., 1] * 0.9 + p[..., 2] * 0.6)
def zapatos(p, o):
    d = None
    for h, r, t, f in o.get('patas', PIE):
        r, t, f = V(*r), V(*t), V(*f); f = f / np.linalg.norm(f); up = r - t; up = up - f * (up @ f); up = up / np.linalg.norm(up)
        e = smin(caps(p, t - up * 1.6 - f * 0.8, t - up * 2.4 + f * 7.6, 3.4, 3.0), caps(p, t + up * 1.6, t - up * 1.6, 3.7), 1); e = smax(e, -((p - t) @ up) - 5, 0.4)
        d = e if d is None else np.minimum(d, e)
    return d

# ---------- De volumen a malla ----------
def mallar(f, lo, hi, paso, tris):
    lo, hi = np.array(lo, float), np.array(hi, float); n = np.ceil((hi - lo) / paso).astype(int) + 1
    g = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * paso for i in range(3)], indexing='ij'), -1); d = f(g).astype(np.float32)
    v, c, _, _ = marching_cubes(d, 0); v = v.astype(np.float32); 
    if len(c) > tris: v, c = fast_simplification.simplify(v, c.astype(np.int32), target_count=tris, agg=7)
    G = np.gradient(d); nor = np.stack([map_coordinates(x, v.T, order=1, mode='nearest') for x in G], -1); nor /= np.maximum(np.linalg.norm(nor, axis=1, keepdims=True), 1e-6)
    k = np.cross(v[c[:, 1]] - v[c[:, 0]], v[c[:, 2]] - v[c[:, 0]]); al = np.einsum('ij,ij->i', k, nor[c].mean(1)); c = np.where((al < 0)[:, None], c[:, ::-1], c)
    return v * paso + lo, nor, c, (d, lo, paso)
def leer(r, p):
    d, lo, paso = r; q = (p - lo) / paso; fuera = np.any((q < 0) | (q > np.array(d.shape) - 1), axis=1); s = map_coordinates(d, q.T, order=1, mode='nearest'); s[fuera] = 50; return s

rgb = lambda h: V((h >> 16) & 255, (h >> 8) & 255, h & 255) / 255
def esfera_malla(c, r, n=18, m=12, corte=None):
    v, f = [], []
    for i in range(m + 1):
        for j in range(n): a, b = np.pi * i / m, 2 * np.pi * j / n; v.append([np.sin(a) * np.cos(b), np.cos(a), np.sin(a) * np.sin(b)])
    for i in range(m):
        for j in range(n): a, b, e, g = i * n + j, i * n + (j + 1) % n, (i + 1) * n + j, (i + 1) * n + (j + 1) % n; f += [[a, b, e], [b, g, e]]
    v = np.array(v); return v * r + c, v, np.array(f)

V0 = lambda q: np.array(q, float)
def hacer(nombre, o):
    partes = []; rejas = {}
    def parte(id, f, lo, hi, paso, tris, color, pesos, mat, ao=1):
        v, n, c, r = mallar(lambda p: f(p, o), lo, hi, paso, tris); rejas[id] = r; partes.append([id, v, n, c, color, pesos, mat, ao])
    piel, pel, tela, tela2, pant, zap = (rgb(o[k]) for k in ('piel', 'pelo', 'color', 'color2', 'pantalon', 'zapato'))
    rojo = V(0.80, 0.28, 0.24) if o['piel'] > 0x900000 else V(0.45, 0.14, 0.10)
    def c_piel(v, n):
        c = np.tile(piel, (len(v), 1)); x, y, z = np.abs(v[:, 0]), v[:, 1], v[:, 2]
        g = lambda cx, cy, cz, s: np.exp(-((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) / s ** 2)[:, None]
        m = 0.36 * o.get('rubor', 1) * g(4.9, -2.5, 6.5, 2.3) + 0.26 * g(0, -2.3, 9.8, 1.5) + 0.25 * g(9.4, -0.5, -0.6, 2.2) + 0.12 * g(0, -8.5, 5.5, 2)
        m = 0.14 * g(0, -2.2, 9.3, 1.1) + 0.2 * g(9.4, -0.5, -0.6, 2.2); return c + (rojo - c) * np.clip(m, 0, 0.5)
    def uno(h): return lambda v: [(H[h], np.ones(len(v)))]
    def c_mano(v, n): return np.tile(piel * 0.97 + rojo * 0.03, (len(v), 1))
    parte('cabeza', cabeza, (-11, -21, -11), (11, 12, 13), 0.3, 4200, c_piel, lambda v: [(H['cabeza'], suave(-15, -10, v[:, 1])), (H['pecho'], 1 - suave(-15, -10, v[:, 1]))], 1)
    def c_pelo(v, n): 
        k = 0.5 + 0.5 * np.sin(v[:, 0] * 2.1 + v[:, 2] * 1.7 + 1.5 * np.sin(v[:, 1] * 0.5)); 
        b = np.tile(pel, (len(v), 1))
        if o.get('pelo2'): b = b + (rgb(o['pelo2']) - b) * suave(-1.2, 1.2, v[:, 0] * 0.8 + v[:, 1] * 0.18 - 3 + 1.6 * np.sin(v[:, 1] * 0.9 + v[:, 2] * 0.5))[:, None]
        return b * (0.95 + 0.07 * k[:, None]) * (0.86 + 0.2 * suave(-16, 9, v[:, 1]))[:, None]
    parte('pelo', pelo, (-17, -25, -17), (17, 17, 13), 0.36, 5200, c_pelo, lambda v: [(H['cabeza'], np.ones(len(v)))], 2)
    def c_torso(v, n):
        c = np.tile(tela, (len(v), 1)); x, y, z = v.T
        if o['ropa'] == 'camisa': c[(np.abs(x) < 0.95) & (z > 1)] *= 1.06; 
        if o['ropa'] == 'vestido': pass
        if o['ropa'] == 'jersey': pass
        return c
    def p_torso(v):
        k = suave(-46, -34, v[:, 1]); m = suave(-47, -56, v[:, 1]) * suave(-7, 3, v[:, 2]) * 0.92 if o['ropa'] == 'vestido' else 0 * k; d = suave(-5, 5, v[:, 0])  # el vuelo de la falda acompaña a los muslos
        return [(H['pecho'], k), (H['pelvis'], (1 - k) * (1 - m)), (H['piernaI'], (1 - k) * m * (1 - d)), (H['piernaD'], (1 - k) * m * d)]
    parte('torso', torso, (-19, -70, -19), (19, -11, 21), 0.55, 2600, c_torso, p_torso, 3)
    fijo = lambda c: (lambda v, n: np.tile(c, (len(v), 1)))
    if o['ropa'] in ('jersey', 'camiseta', 'vestido', 'peto'): parte('cuello', cuello, (-8, -23, -10), (8, -12, 6), 0.35, 500, fijo(tela * 0.88 if o['ropa'] == 'camiseta' else tela2), uno('pecho'), 3)
    if o['ropa'] == 'peto': parte('cuelga', peto, (-18, -56, -14), (18, -14, 14), 0.4, 1500, fijo(tela2), p_torso, 4)
    if o['ropa'] == 'sudadera': parte('cordones', cordones, (-4, -30, 1), (4, -17, 8), 0.2, 260, fijo(V(0.96, 0.95, 0.9)), uno('pecho'), 5)
    for s, l in ((-1, 'I'), (1, 'D')):   # I: x negativa
        h, co, m, d = ejes(s, o)
        def p_brazo(v, h=h, d=d, l=l):
            t = (v - h) @ d; a = suave(LB - 2.6, LB + 2.6, t); return [(H['brazo' + l], 1 - a), (H['antebrazo' + l], a)]
        lo, hi = np.minimum(h, m) - 6, np.maximum(h, m) + 6
        def c_manga(v, n, h=h, d=d): c = np.tile(tela, (len(v), 1)); t = (v - h) @ d; c[t > LB + LA - 3.1] = tela2 if o['ropa'] in ('jersey', 'camisa') else tela * 0.93; return c
        parte('brazo' + l, lambda p, o, s=s: brazo(p, o, s), lo, hi, 0.5, 700, c_manga, p_brazo, 3)
        if o['ropa'] in ('camiseta', 'vestido'): parte('piel' + l, lambda p, o, s=s: brazopiel(p, o, s), lo, hi, 0.45, 420, c_mano, p_brazo, 1)
        mm, dd, ll = base_mano(s, o); g = o.get('mano', 1)
        def p_mano(v, mm=mm, dd=dd, ll=ll, l=l, g=g):
            t = (v - mm) @ dd / g; x = (v - mm) @ ll / g; a = suave(5.4, 7.2, t) * (1 - suave(2.75, 3.1, x)); return [(H['dedos' + l], a), (H['mano' + l], 1 - a)]
        parte('mano' + l, lambda p, o, s=s: mano(p, o, s), mm + dd * 5 - 9.5, mm + dd * 5 + 9.5, 0.24, 950, c_mano, p_mano, 1)
    pts = np.array([[*map(V0, q[:3])] for q in o.get('patas', PIE)]).reshape(-1, 3); lo, hi = np.minimum(pts.min(0), [-12, -60, -11]) - 9, np.maximum(pts.max(0), [12, -46, 8]) + 11
    lados = o.get('patas', PIE)
    def c_zap(v, n):
        c = np.tile(zap, (len(v), 1)); D = np.array([np.linalg.norm(v - V(*q[2]), axis=1) for q in lados]); k = D.argmin(0)
        for a, (h, r, t, f) in enumerate(lados):
            r, t, f = V(*r), V(*t), V(*f); f = f / np.linalg.norm(f); up = r - t; up = up - f * (up @ f); up = up / np.linalg.norm(up); c[(k == a) & ((v - t) @ up < -3.4)] = V(.93, .92, .88)
        return c
    def p_pierna(v):
        d = suave(-0.8, 0.8, v[:, 0]); alto = suave(-60, -51, v[:, 1]); baja = suave(-72, -80, v[:, 1]); mu = (1 - alto) * (1 - baja)
        return [(H['pelvis'], alto), (H['piernaI'], mu * (1 - d)), (H['piernaD'], mu * d), (H['pantorrillaI'], baja * (1 - d)), (H['pantorrillaD'], baja * d)]
    def p_zapato(v): d = (v[:, 0] > 0) * 1.0; return [(H['pantorrillaI'], 1 - d), (H['pantorrillaD'], d)]
    parte('piernas', piernas, lo, hi, 0.6, 1800, lambda v, n: np.tile(pant, (len(v), 1)), p_pierna, 4)
    parte('zapatos', zapatos, lo, hi, 0.5, 900, c_zap, p_zapato, 5)
    if os.environ.get('CUENTA'): print({q[0]: len(q[3]) for q in partes})
    # sombra propia: cuánto tapan las demás partes cada punto
    for q in partes:
        v, n = q[1], q[2]; oc = np.zeros(len(v))
        for dist, w in ((0.8, 0.32), (2.0, 0.34), (4.5, 0.34)):
            s = np.min([leer(r, v + n * dist - SUBE * ((k[:4] in CUERPO) - 0.0) + SUBE * (q[0][:4] in CUERPO)) for k, r in rejas.items() if k[:4] not in ('braz', 'mano', 'piel') or k == q[0]], axis=0); oc += w * np.clip(1 - s / dist, 0, 1)
        q[4] = q[4](v, n) * (1 - 0.72 * oc)[:, None] if q[6] != 1 else q[4](v, n) * (1 - oc[:, None] * V(0.16, 0.3, 0.34)); q[5] = q[5](v)
    for q in partes:
        if q[0][:4] in CUERPO: q[1] = q[1] + SUBE
    # ojos, párpados y cejas
    altura = rejas['cabeza']
    def en_cara(x, y, fuera=0.0):
        z = np.linspace(12.5, 0, 400); d = leer(altura, np.stack([np.full(400, x), np.full(400, y), z], -1)); k = np.argmax(d < 0); return z[k] + fuera
    ig = o.get('ojo', 1); ir = rgb(o['iris'])
    def capa(cx, cy, rx, ry, col, alza, id, l, mat=6, sup=0.0, N=40, M=8):
        v, k = [], []
        for a in range(M + 1):
            for b in range(N):
                t = 2 * np.pi * b / N; u, w = a / M * np.cos(t), a / M * np.sin(t); x, y = cx + rx * u, cy + ry * w * (1 - sup * (w > 0) * 0.3)
                v.append(V(x, y, en_cara(x, y) + alza)); k.append(col(u, w) if callable(col) else col)
        f = [[a * N + b, (a + 1) * N + b, a * N + (b + 1) % N] for a in range(M) for b in range(N)] + [[a * N + (b + 1) % N, (a + 1) * N + b, (a + 1) * N + (b + 1) % N] for a in range(M) for b in range(N)]
        v = np.array(v); n = np.tile(V(np.sign(cx) * 0.35, 0.05, 0.93), (len(v), 1)) ; n[:, :2] += (v[:, :2] - [cx, cy]) / max(rx, ry) * 0.3; n /= np.linalg.norm(n, axis=1, keepdims=True)
        partes.append([id + l, v, n, np.array(f), np.clip(np.array(k), 0, 1), [(H['ojo' + ('I' if cx < 0 else 'D')], np.ones(len(v)))], mat, 1])
    for s, l in ((-1, 'I'), (1, 'D')):
        cx, cy = s * 3.35, 0.0; rx, ry = 1.62 * ig, 2.0 * ig
        capa(cx, cy + 0.12, rx * 1.1, ry * 1.09, V(.13, .08, .08), 0.05, 'linea', l, 2) if o.get('pestanas') else capa(cx, cy + 0.16, rx * 1.04, ry * 1.04, V(.2, .13, .11), 0.05, 'linea', l, 2)
        capa(cx, cy, rx, ry, V(.99, .985, .97), 0.1, 'blanco', l)
        capa(cx - s * 0.12, cy + 0.12, rx * 0.88, ry * 0.9, lambda u, w: ir * (0.45 if np.hypot(u, w) > 0.9 else 0.72 + 0.65 * suave(0.5, -0.9, w)), 0.15, 'iris', l)
        capa(cx - s * 0.12, cy + 0.15, rx * 0.5, ry * 0.52, V(.05, .035, .045), 0.2, 'pupila', l)
        capa(cx - s * 0.22 - 0.42 * ig, cy + 0.72 * ig, 0.36 * ig, 0.42 * ig, V(1, 1, 1), 0.26, 'brillo', l, 7); capa(cx - s * 0.22 + 0.4 * ig, cy - 0.72 * ig, 0.18 * ig, 0.2 * ig, V(1, 1, 1), 0.26, 'brillito', l, 7)
        if o.get('pestanas'):
            for a, L in ((38, 1.0), (62, 0.85)):
                t = np.radians(a); p0 = V(cx + s * rx * 1.02 * np.cos(t), cy + 0.12 + ry * 1.04 * np.sin(t), 0); p1 = p0 + V(s * np.cos(t * 0.8), np.sin(t * 0.8), 0) * 0.75 * L; q0 = V(p0[0], p0[1], en_cara(p0[0], p0[1], 0.1)); q1 = V(p1[0], p1[1], en_cara(p1[0], p1[1], 0.4))
                v, n, c, _ = mallar(lambda p: cadena(p, np.array([q0, q1]), np.array([0.17, 0.06])), np.minimum(q0, q1) - 0.6, np.maximum(q0, q1) + 0.6, 0.1, 90); partes.append(['pest' + l, v, n, c, np.tile(V(.13, .08, .08), (len(v), 1)), [(H['ojo' + l], np.ones(len(v)))], 2, 1])
        g = o.get('ceja', 1); pts = [(2.1, 3.75, .24), (3.1, 4.1, .3), (4.2, 4.0, .28), (5.2, 3.45, .16)]; pp = [V(s * x, y, en_cara(s * x, y, 0.08)) for x, y, _ in pts]; rs = [q[2] * g for q in pts]
        cc = camino(pp, 9); rr = np.interp(np.linspace(0, 3, 9), range(4), rs)
        v, n, c, _ = mallar(lambda p: cadena(p, cc, rr), np.min(cc, 0) - 1.4, np.max(cc, 0) + 1.4, 0.18, 160); partes.append(['ceja' + l, v, n, c, np.tile(pel * 0.72, (len(v), 1)), [(H['ceja' + l], np.ones(len(v)))], 2, 1])
    if o.get('gafas'):
        def gafas(p):
            q = p.copy(); q[..., 0] = np.abs(q[..., 0]); z = 9.0 - 0.05 * q[..., 0] ** 2; aro = np.hypot(np.hypot(q[..., 0] - 3.6, (p[..., 1] + 0.1) * 1.05) - 2.95, p[..., 2] - z) - 0.27
            return np.minimum(np.minimum(aro, caps(q, V(0, 0.55, 9.2), V(0.8, 0.4, 9.0), 0.24)), caps(q, V(6.5, 0.5, 6.7), V(9.2, 0.6, -1), 0.24))
        v, n, c, _ = mallar(gafas, (-10, -4, -2), (10, 4, 10), 0.16, 800); partes.append(['gafas', v, n, c, np.tile(rgb(o['gafas']), (len(v), 1)), [(H['cabeza'], np.ones(len(v)))], 5, 1])
    if o.get('lazo'):
        c0 = en_craneo(48, 52, 2.6)
        lazo = lambda p: smin(np.min([elip(p, c0 + V(s * 2.3 * .8, -s * 2.3 * .6 + 0.2, 0.3), V(2.1, 1.7, 1.0)) for s in (-1, 1)], axis=0), esfera(p, c0 + V(0, 0, 0.7), 0.95), 0.25)
        v, n, c, _ = mallar(lazo, c0 - 5, c0 + 5, 0.25, 700); partes.append(['lazo', v, n, c, np.tile(rgb(o['lazo']), (len(v), 1)) * (0.8 + 0.2 * n[:, 2:3]), [(H['cabeza'], np.ones(len(v)))], 3, 1])
    if o.get('solo'): partes = [q for q in partes if any(q[0].startswith(k) for k in o['solo'])]
    # qué zona tiñe cada punto; el cuarto valor del color lleva material + 8 * zona
    def zona(id, v):
        z = {'cabe': PIEL, 'mano': PIEL, 'piel': PIEL, 'pelo': PELO, 'ceja': PELO, 'tors': TELA, 'braz': TELA, 'cuel': TELA2, 'cord': TELA2, 'pier': PANTALON, 'zapa': ZAPATO, 'iris': IRIS}.get(id[:4], 0)
        if id == 'cuello' and o['ropa'] == 'camiseta': z = TELA
        a = np.full(len(v), z)
        if id[:5] == 'brazo' and o['ropa'] in ('jersey', 'camisa'): h, _, _, d = ejes(-1 if id[-1] == 'I' else 1, o); a[(v - SUBE - h) @ d > LB + LA - 3.1] = TELA2
        if id == 'zapatos': a[v[:, 1] < -95.2] = 0
        return a
    # un solo bloque de datos
    P, N, C, I, W, T, base = [], [], [], [], [], [], 0
    for id, v, n, c, col, pesos, mat, _ in partes:
        P.append(v); N.append(n); C.append(np.concatenate([np.clip(col, 0, 1), (mat + 8 * zona(id, v))[:, None] / 255], 1)); T.append(c + base); base += len(v)
        i, w = np.zeros((len(v), 4), np.uint8), np.zeros((len(v), 4))
        t = np.stack([x for _, x in pesos], 1); h = np.array([h for h, _ in pesos]); k = np.argsort(-t, axis=1)[:, :4]
        i[:, :k.shape[1]] = h[k]; w[:, :k.shape[1]] = np.take_along_axis(t, k, 1); w /= w.sum(1, keepdims=True)
        I.append(i); W.append(w)
    P, N, C, I, W, T = (np.concatenate(x) for x in (P, N, C, I, W, T)); assert len(P) < 65536
    W = np.round(W * 255).astype(int); W[:, 0] += 255 - W.sum(1)
    xs, ys = np.linspace(-7, 7, 29), np.linspace(-10, 6, 33); relieve = [[round(float(en_cara(x, y)), 2) for x in xs] for y in ys]
    j = lambda v: [round(float(x), 3) for x in v]; E = {s: ejes(s, o) for s in (-1, 1)}
    datos = {'nombre': nombre, 'vertices': len(P), 'indices': T.size, 'huesos': HUESOS, 'relieve': {'x': [-7, 7, 29], 'y': [-10, 6, 33], 'z': relieve}, 'brazos': [[j(E[s][0] + SUBE), j(E[s][1] + SUBE), j(E[s][2] + SUBE), j(E[s][3]), j(base_mano(s, o)[2])] for s in (-1, 1)],
             'ojos': [j([s * 3.35, 0.0, en_cara(s * 3.35, 0.0)]) for s in (-1, 1)], 'cejas': [j([s * 3.4, 3.8, en_cara(s * 3.4, 3.8)]) for s in (-1, 1)], 'labio': '#%02x%02x%02x' % tuple(int(x * 255) for x in np.clip(piel * V(.84, .62, .60) if not o.get('labios') else rgb(o['labios']), 0, 1)), 'piernas': [[j(V(*q[0]) + SUBE), j(V(*q[1]) + SUBE), j(V(*q[2]) + SUBE)] for q in PIE], 'largoBrazo': LB, 'largoAntebrazo': LA, 'mano': o.get('mano', 1)}
    cab = json.dumps(datos, separators=(',', ':')).encode(); cab += b' ' * (-len(cab) % 4)
    a4 = lambda b: b + b'\0' * (-len(b) % 4); q = np.zeros((len(P), 4), np.int16); q[:, :3] = np.round(P * 300)
    nn = np.zeros((len(P), 4), np.int8); nn[:, :3] = np.round(N * 127)
    cuerpo = struct.pack('<I', len(cab)) + cab + q.tobytes() + nn.tobytes() + np.round(C * 255).astype(np.uint8).tobytes() + I.tobytes() + W.astype(np.uint8).tobytes() + a4(T.astype(np.uint16).tobytes())
    ruta = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'taller', nombre + '.bin'); open(ruta, 'wb').write(cuerpo)
    return nombre, len(P), len(T), len(cuerpo) // 1024

# ---------- Las piezas ----------
BLANCO = 0xffffff
B = dict(piel=BLANCO, pelo=BLANCO, iris=BLANCO, color=BLANCO, color2=BLANCO, pantalon=BLANCO, zapato=BLANCO, gafas=0x5a2e48, raya=25, ropa='camiseta', peinado='corto', onda=0.6, flequillo=0, ancho=.92, labios=0xd9685c)
PIEZAS = {
 'cuerpo': dict(solo=['cabeza', 'mano', 'linea', 'blanco', 'iris', 'pupila', 'brill', 'ceja', 'piernas', 'zapatos']),
 'pestanas': dict(pestanas=True, solo=['pest']), 'gafas': dict(solo=['gafas']),
 **{'pelo-' + e: dict(peinado=e, flequillo=7 if e in ('trenzas', 'coletas') else 0, solo=['pelo']) for e in ('melena', 'media', 'corto', 'revuelto', 'rizos', 'coletas', 'trenzas', 'recogido')},
 **{'ropa-' + e: dict(ropa=e, solo=['torso', 'brazo', 'piel', 'cuello', 'cuelga', 'cordones']) for e in ('sudadera', 'camiseta', 'camisa', 'jersey', 'peto', 'vestido')},
}
def tarea(n): i = list(PIEZAS).index(n); return hacer(n, {**B, 'semilla': 11 + i, **PIEZAS[n]})
if __name__ == '__main__':
    os.makedirs(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'taller'), exist_ok=True)
    with Pool(4) as pool:
        for r in pool.imap_unordered(tarea, sys.argv[1:] or list(PIEZAS)): print(*r)
