"""Leerer Bagger ohne Fahrer: entfernt die Figur aus body.png und malt Sitz, Verkleidung und Hebel nach.
Aufruf: python chassis.py <rig-ordner>   (schreibt chassis.png und ergaenzt rig.json)"""
import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1]; im = Image.open(f'{D}/body.png').convert('RGBA'); W, H = im.size; S = 4
def poly(pts, soft=.6):
    q = Image.new('L', (W * S, H * S)); ImageDraw.Draw(q).polygon([(x * S, y * S) for x, y in pts], fill=255)
    return np.asarray(q.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(soft))).astype(np.float32) / 255
a = np.asarray(im).astype(np.float32); out = np.zeros_like(a); yy, xx = np.mgrid[:H, :W].astype(np.float32)
def put(rgb, m):
    al = out[..., 3:] / 255; m = m[..., None]; na = m + al * (1 - m); out[..., :3] = np.where(na > 0, (rgb * m + out[..., :3] * al * (1 - m)) / np.maximum(na, 1e-4), out[..., :3]); out[..., 3:] = na * 255
src = a[..., 3] / 255
# schwarze Bodenplatte
base = poly([(12, 344), (60, 350), (125, 357), (180, 361), (150, 369), (60, 362), (14, 354)]); put(np.full((H, W, 3), (28., 28, 31)), base)
# Verkleidung unter dem Bein: Zeilenweise zwischen links und rechts interpoliert
L = a[:, 48:56, :3].mean(1); R = a[:, 138:144, :3].mean(1); t = np.clip((xx - 56) / 74, 0, 1)[..., None]; t = t * t * (3 - 2 * t)
for q in (L, R):
    for c in range(3): q[:, c] = np.convolve(np.pad(q[:, c], 3, mode='edge'), np.ones(7) / 7, 'valid')
side = L[:, None] * (1 - t) + R[:, None] * t; top = 283 + xx * .035; lit = np.clip(1 - np.abs(yy - top - 2.5) / 3.5, 0, 1)[..., None]; side = np.where((yy < 296)[..., None], np.array([250., 184, 30]) + 0 * side, side); u = np.clip((yy - 289) / 12, 0, 1)[..., None]; side = np.where((yy < 303)[..., None], np.array([250., 184, 30]) * (1 - u) + (L[303] * (1 - t) + R[303] * t) * u, side) + lit * np.array([4., 34, 60]) * .5
put(np.clip(side, 0, 255), poly([(40, 284), (150, 288), (150, 357), (118, 355), (40, 350)]))
# Konsole links verlaengert
put(np.broadcast_to(np.array([238., 168, 8]), (H, W, 3)) - np.clip((yy - 262) / 26, 0, 1)[..., None] * np.array([12., 14, 2]), poly([(136, 292), (139, 262), (144, 252), (152, 251), (156, 292)]))
# Sitz
v = np.clip((yy - 256) / 34, 0, 1)[..., None]; seat = np.array([46., 46, 50]) * (1 - v) + np.array([27., 27, 30]) * v; g = np.clip(1 - np.abs(yy - (257.5 + (xx - 24) * .012)) / 2.5, 0, 1)[..., None]; seat = seat + g * 34
put(np.clip(seat, 0, 255), poly([(24, 262), (27, 256), (34, 254), (124, 257), (131, 260), (133, 266), (133, 290), (120, 293), (60, 291), (24, 284)], .9))
# Originalteile, die sichtbar bleiben
K = np.maximum(poly([(0, 276), (22, 276), (24, 286), (62, 292), (60, 306), (58, 318), (64, 322), (61, 352), (56, 358), (0, 356)], 2.2),
    poly([(149, 224), (150, 250), (142, 262), (137, 284), (130, 306), (128, 326), (120, 336), (119, 348), (128, 356), (143, 364), (160, 372), (240, 372), (262, 356), (270, 300), (280, 270), (280, 215), (262, 205), (256, 200), (255.5, 180), (253.5, 167), (247, 161.5), (240, 165), (238, 174), (238, 205), (232, 206), (222, 205), (206, 210), (205, 206), (185, 206), (184, 214), (171, 217), (166, 232), (163, 243), (160, 226), (158, 206), (148, 206)]))
k = K * src; put(a[..., :3], k)
# Knauf des vorderen Hebels: Kopie vom hinteren
kn = np.zeros_like(a); dx, dy = -50, 26; kn[158 + dy:210 + dy, 233 + dx:259 + dx] = a[158:210, 233:259]; km = np.zeros((H, W), np.float32); km[158 + dy:210 + dy, 233 + dx:259 + dx] = poly([(237, 220), (238, 174), (240, 165), (247, 161.5), (253.5, 167), (255, 178), (255, 220)], .5)[158:210, 233:259]; put(kn[..., :3], km * kn[..., 3] / 255)
r = Image.fromarray(np.clip(out, 0, 255).round().astype(np.uint8)); r.save(f'{D}/chassis.png'); J = json.load(open(f'{D}/rig.json')); J['parts']['chassis'] = J['parts']['body']; json.dump(J, open(f'{D}/rig.json', 'w'))
