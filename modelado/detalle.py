"""Textura que se repite sin costuras. Rojo: corteza · verde: hojas y musgo · azul: suelo del bosque. Uso: python3 modelado/detalle.py"""
import os
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image
N = 512; r = np.random.default_rng(5)
def ruido(sy, sx): g = gaussian_filter(r.standard_normal((N, N)), (sy, sx), mode='wrap'); return g / g.std()
def norma(a, lo=2, hi=98): p, q = np.percentile(a, [lo, hi]); return np.clip((a - p) / (q - p), 0, 1)
y, x = np.mgrid[0:N, 0:N].astype(float)
# corteza: placas alargadas con grietas hondas
tuerce = lambda a, f: map_coordinates(a, [y + f * ruido(20, 20), x + f * ruido(28, 14)], order=1, mode='wrap')
grieta = np.minimum(np.abs(tuerce(ruido(38, 5), 5)), np.abs(tuerce(ruido(22, 9), 6)) + 0.12)
corteza = norma(np.minimum(grieta, 0.75) + 0.16 * ruido(6, 1.2) + 0.1 * ruido(1.2, 1.2) + 0.12 * ruido(30, 30))
hojas = norma(0.8 * np.abs(ruido(3, 3)) + 0.5 * ruido(8, 8) + 0.3 * ruido(1, 1))
# suelo: hojas caídas y ramitas sobre tierra y musgo
suelo = 0.42 + 0.1 * ruido(26, 26) + 0.06 * ruido(5, 5) + 0.05 * ruido(1, 1)
for k in range(620):
    cx, cy, a, l, tono = r.uniform(0, N), r.uniform(0, N), r.uniform(0, 6.28), r.uniform(8, 17), r.uniform(0.25, 0.85)
    dx, dy = (x - cx + N / 2) % N - N / 2, (y - cy + N / 2) % N - N / 2; u, v = dx * np.cos(a) + dy * np.sin(a), -dx * np.sin(a) + dy * np.cos(a)
    if k % 7 == 0: m = (np.abs(v + 2 * np.sin(u * 0.08)) < 1.5) & (np.abs(u) < l * 2.4); suelo[m] = tono * 0.9
    else:
        w = l * 0.42 * (1 - (u / l) ** 2); m = (np.abs(v) < w) & (np.abs(u) < l); s = (np.abs(v - 1.5) < w + 2) & (np.abs(u - 1) < l + 1) & ~m
        suelo[s] *= 0.72; suelo[m] = (tono + 0.12 * (v[m] / l) - 0.12 * (np.abs(v[m]) < 0.8) + 0.05 * np.sin(np.abs(v[m]) * 1.2 + u[m]))
Image.fromarray((np.clip(np.stack([corteza, hojas, norma(suelo, 0.5, 99.5)], -1), 0, 1) * 255).astype(np.uint8)).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'detalle.png'))
