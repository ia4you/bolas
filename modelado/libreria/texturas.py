"""Prepara las texturas de La librería del lago: python3 modelado/libreria/texturas.py <carpeta con los paquetes de npm abiertos>
Hacen falta (npm pack) @dgreenheck/ez-tree (MIT), aframe-enviropacks y fitout-assets (fotos CC0 de Poly Haven y ambientCG).
Salen en public/libreria: cielo.jpg, bosque.webp (cortezas y hojas), suelo.jpg, detalle.jpg y olas.webp."""
import sys, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
Image.MAX_IMAGE_PIXELS = None
P = sys.argv[1]; EZ = P + '/x-dgreenheck-ez-tree-1.1.0/package/src/'; EV = P + '/x-env/package/asset/'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/libreria/')
rng = np.random.default_rng(7)
abre = lambda f, m='RGB': Image.open(f).convert(m)

def ruido(w, oct_, sem, per=8, fall=0.55):  # ruido 1D que se repite
    r = np.random.default_rng(sem); s = np.zeros(w); a = 1; n = per
    for _ in range(oct_):
        k = r.random(n); x = np.arange(w) / w * n; i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f); s += a * (k[i % n] * (1 - f) + k[(i + 1) % n] * f); a *= fall; n *= 2
    return (s - s.min()) / (s.max() - s.min())

def cielo():
    W, H = 6144, 1536
    im = np.asarray(abre(EV + 'backstops/winter_lake_01.jpg').resize((W, H * 2), Image.LANCZOS))[:H].astype(np.float32) / 255
    fila = lambda e: int(H - 1 - e / 90 * H)
    lim = fila(7.5); base = np.asarray(Image.fromarray((im[lim - 40:lim].mean(0, keepdims=True) * 255).astype(np.uint8)).resize((W, 1)))[0].astype(np.float32) / 255
    k = 401; pad = np.concatenate([base[-k:], base, base[:k]]); nuc = np.hanning(k); nuc /= nuc.sum(); base = np.stack([np.convolve(pad[:, c], nuc, 'same')[k:-k] for c in range(3)], 1)
    e = (H - 1 - np.arange(H)) / H * 90; mez = np.clip((e - 6.5) / 5, 0, 1); mez = (mez * mez * (3 - 2 * mez))[:, None, None]
    im = im * mez + base[None] * (1 - mez)
    u = np.arange(W) / W; du = np.minimum(abs(u - 0.5986), 1 - abs(u - 0.5986)) * 360; E_ = e[:, None]
    sol = np.exp(-((du[None] / 60) ** 2 + ((E_ - 9) / 24) ** 2)); hor = np.exp(-(E_ / 16) ** 2)
    calor = (0.75 * sol + 0.45 * hor)[..., None]
    im = im ** 1.05 * 1.3; im = im * (1 + calor * np.array([0.34, 0.05, -0.10])) + calor * np.array([0.075, 0.02, 0.0])
    # dos filas de montes con bruma
    for sem, alt, op, col in [(3, 6.2, 0.42, (0.40, 0.46, 0.56)), (11, 3.6, 0.62, (0.30, 0.37, 0.42))]:
        c = alt * (0.42 + 0.62 * ruido(W, 9, sem, 9, 0.5)); m = np.clip((c[None] - E_) / 0.07 + 0.5, 0, 1)[..., None]; bajo = np.clip(1 - E_ / np.maximum(c[None], 0.1), 0, 1)[..., None]
        t = (op * (1 - 0.6 * bajo)) * (0.9 + 0.2 * np.asarray(Image.fromarray((rng.random((H // 6, W // 3)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC))[..., None] / 255.0)
        im = im * (1 - m * t) + np.array(col) * m * t
    im = np.where(im > 0.8, 0.8 + 0.2 * (1 - np.exp(-(im - 0.8) / 0.2)), im)
    Image.fromarray((np.clip(im, 0, 1) * 255 + rng.random(im.shape) * 0.99).astype(np.uint8)).save(OUT + 'cielo.jpg', quality=86)

def hoja_helecho(n=1024):  # un fronde
    im = Image.new('RGBA', (n, n)); d = ImageDraw.Draw(im); r = np.random.default_rng(4)
    for i in range(20):
        t = (i / 20) ** 0.9; y = n * (0.90 - 0.86 * t); L = n * 0.47 * (1 - t) ** 0.85 * min(1, 0.45 + t * 4) + 8
        for s in (-1, 1):
            a = 0.35 + 0.35 * t; m = 15
            for j in range(m):
                q = j / m; x = n / 2 + s * math.cos(a) * L * q; yy = y - math.sin(a) * L * q; w = L * 0.13 * (1 - q) ** 0.7 + 3; g = 0.75 + 0.35 * r.random() - 0.15 * (s > 0)
                for z in (-1, 1):
                    b = a + z * 1.15; ex = x + s * math.cos(b) * w; ey = yy - math.sin(b) * w; px = -math.sin(b) * w * 0.27; py = math.cos(b) * w * 0.27
                    d.polygon([(x, yy), ((x + ex) / 2 + px, (yy + ey) / 2 + py), (ex, ey), ((x + ex) / 2 - px, (yy + ey) / 2 - py)], fill=(int(78 * g), int(112 * g), int(46 * g), 255))
            d.line([(n / 2, y), (n / 2 + s * math.cos(a) * L, y - math.sin(a) * L)], fill=(96, 112, 58, 255), width=4)
    d.line([(n / 2, n), (n / 2, n * 0.05)], fill=(112, 104, 62, 255), width=9); return im

def mata(n=1024):  # hierba
    im = Image.new('RGBA', (n, n)); d = ImageDraw.Draw(im); r = np.random.default_rng(9)
    for i in range(100):
        x = n * (0.5 + 0.12 * np.clip(r.normal(), -2, 2)); h = n * (0.35 + 0.6 * r.random()) * (1 - abs(x / n - 0.5)); c = (x / n - 0.5) * n * 1.3 + r.normal() * 60; w = 6 + 7 * r.random(); g = 0.6 + 0.6 * i / 100; seca = r.random() < 0.3
        col = (int((150 if seca else 92) * g), int((134 if seca else 116) * g), int((80 if seca else 48) * g), 255); A = []; B = []
        for j in range(13):
            t = j / 12; X = x + c * t * t; Y = n - h * t + abs(c) * 0.25 * t ** 3; k = w * (1 - t) ** 0.8; A.append((X - k, Y)); B.append((X + k, Y))
        d.polygon(A + B[::-1], fill=col)
    return im

def sangra(im, n):  # reduce y rellena el color por debajo de lo transparente, para que no salgan bordes claros
    a = np.asarray(im.resize((n, n), Image.LANCZOS)).astype(np.float32) / 255; al = a[..., 3:]; c = np.where(al > 0.5, a[..., :3], 0); m = (al > 0.5).astype(np.float32); C, M = c.copy(), m.copy()
    for s in (2, 4, 8, 16, 32, 64, 128):
        f = lambda q: np.asarray(Image.fromarray((np.clip(q, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s))).astype(np.float32) / 255
        b = f(c); w = f(np.repeat(m, 3, 2))[..., :1]; hueco = (M < 0.5) & (w > 0.02); C = np.where(hueco, b / np.maximum(w, 1e-3), C); M = np.where(hueco, 1, M)
    media = (c * m).sum((0, 1)) / m.sum(); C = np.where(M < 0.5, media, C); return Image.fromarray((np.clip(np.concatenate([C, al], 2), 0, 1) * 255).astype(np.uint8), 'RGBA')

def bosque():
    n = 512; capas = [abre(EZ + 'lib/assets/bark/pine_color_1k.jpg', 'RGBA').resize((n, n)), abre(EZ + 'lib/assets/bark/birch_color_1k.jpg', 'RGBA').resize((n, n)), abre(EZ + 'lib/assets/bark/oak_color_1k.jpg', 'RGBA').resize((n, n))]
    capas += [sangra(abre(EZ + f'lib/assets/leaves/{q}_color.png', 'RGBA'), n) for q in ('pine', 'aspen', 'oak')] + [sangra(hoja_helecho(), n), sangra(mata(), n)]
    o = Image.new('RGBA', (n, n * len(capas)))
    for i, c in enumerate(capas): o.paste(c, (0, i * n))
    o.save(OUT + 'bosque.webp', quality=84, alpha_quality=90, exact=True, method=6)

def igual(im, fuerza=1.0):  # quita las manchas grandes para que al repetirse no se note
    a = np.asarray(im).astype(np.float32); s = im.size[0]; g = np.tile(a, (3, 3, 1)).astype(np.uint8); b = np.asarray(Image.fromarray(g).filter(ImageFilter.GaussianBlur(s / 6)))[s:2 * s, s:2 * s].astype(np.float32); return np.clip(a + (a.mean((0, 1)) - b) * fuerza, 0, 255)

def suelo():  # hojarasca, hierba, tierra y piedra con musgo
    n = 1024; L = [EV + 'forrest_ground_03_2k_jpg/forrest_ground_03_diff_2k.jpg', EV + 'aerial_grass_rock_2k_jpg/aerial_grass_rock_diff_2k.jpg', EZ + 'app/public/dirt_color.jpg', EV + 'mossy_rock_2k_jpg/mossy_rock_diff_2k.jpg']
    o = Image.new('RGB', (n, n * 4))
    for i, f in enumerate(L): o.paste(Image.fromarray(igual(abre(f).resize((n, n), Image.LANCZOS)).astype(np.uint8)), (0, i * n))
    o.save(OUT + 'suelo.jpg', quality=82)

def vidrio(nombre):  # saca la imagen de color de un .js de fitout-assets
    import base64, io, json, struct, re
    s = open(f'{P}/x-fit/package/models/{nombre}.js').read(); b = base64.b64decode(re.search(r'["\'`]([A-Za-z0-9+/=]{200,})["\'`]', s).group(1)); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); q = b[28 + n:]
    t = j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']; T = j['textures'][t]; i = T.get('source', T.get('extensions', {}).get('EXT_texture_webp', {}).get('source')); v = j['bufferViews'][j['images'][i]['bufferView']]; o = v.get('byteOffset', 0); return Image.open(io.BytesIO(q[o:o + v['byteLength']])).convert('RGB')

def detalle():  # vetas y tramas para multiplicar por el color de cada pieza (128 = sin cambio)
    n = 512; W27 = abre(EV + 'Wood027_2K-JPG/Wood027_2K_Color.jpg').crop((0, 0, 1024, 1024)); tablas = abre(EV + 'WoodFloor041_2K-JPG/WoodFloor041_2K_Color.jpg').rotate(90)
    capas = [(W27, 0.5), (vidrio('wall.oak').rotate(90), 1.7), (abre(EV + 'rock_05_2k_jpg/rock_05_diff_2k.jpg'), 1.2), (vidrio('fabric.linen'), 1.3), (vidrio('fabric.leather'), 1.4), (abre(EZ + 'lib/assets/bark/oak_color_1k.jpg').rotate(90), 0.9)]
    o = Image.new('RGB', (n, n * len(capas)))
    for i, (c, f) in enumerate(capas):
        a = igual(c.resize((n, n), Image.LANCZOS), 0.8); m = a.mean((0, 1)); r = 1 + (a / m - 1) * f; r = r * 0.35 + r.mean(2, keepdims=True) * 0.65; o.paste(Image.fromarray(np.clip(r * 128, 0, 255).astype(np.uint8)), (0, i * n))
    o.save(OUT + 'detalle.jpg', quality=84)

def olas():  # pendiente de las olas en rojo y verde; se repite sin costura
    n = 512; f = np.fft.fftfreq(n) * n; kx, ky = np.meshgrid(f, f); k = np.hypot(kx, ky); k[0, 0] = 1; dire = np.abs(ky / k) ** 1.2 * 0.8 + 0.2
    esp = np.where((k > 2.5) & (k < 90), k ** -2.05, 0) * dire; F = esp * np.exp(2j * np.pi * rng.random((n, n))); h = np.fft.ifft2(F).real; gx = np.roll(h, -1, 1) - np.roll(h, 1, 1); gy = np.roll(h, -1, 0) - np.roll(h, 1, 0); s = 3.2 * np.std(np.stack([gx, gy])); g = lambda q: np.clip(q / s * 0.5 + 0.5, 0, 1); h = h / np.std(h) / 6 + 0.5
    Image.fromarray((np.stack([g(gx), g(gy), np.clip(h, 0, 1)], 2) * 255).astype(np.uint8)).save(OUT + 'olas.webp', quality=92)

for f in (sys.argv[2:] or ['cielo', 'bosque', 'suelo', 'detalle', 'olas']): globals()[f]()
