"""Packt gerenderte Sprites + Figur in Texturen (WebP) und schreibt atlas.js. Aufruf: pack.py <render> <rig> <ziel>"""
import sys, os, json, glob, numpy as np
from PIL import Image, ImageFilter, ImageDraw
import rectpack, colorsys
rnd, rig, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True); Q = 88
def load(n):
    im = Image.open(f'{rnd}/{n}.png').convert('RGBA'); x0, y1, px = [float(v) for v in open(f'{rnd}/{n}.txt').read().split()]; return im, -x0 * px, y1 * px, px
def trim(im, ox, oy):
    a = np.asarray(im)[..., 3]; ys, xs = np.where(a > 3); b = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1); return im.crop(b), ox - b[0], oy - b[1]
def spread(im):   # Farbe unter transparente Pixel ziehen (gegen dunkle Raender)
    a = np.asarray(im).astype(np.float32); al = a[..., 3:] / 255; pm = np.dstack([a[..., :3] * al, a[..., 3]]); b = np.asarray(Image.merge('RGBA', [Image.fromarray(pm[..., i].astype(np.uint8)) for i in range(4)]).filter(ImageFilter.BoxBlur(2))).astype(np.float32)
    f = np.where(b[..., 3:] > 1, b[..., :3] * 255 / np.maximum(b[..., 3:], 1), a[..., :3]); w = np.clip(al * 4, 0, 1); a[..., :3] = a[..., :3] * w + np.clip(f, 0, 255) * (1 - w); return Image.fromarray(a.round().astype(np.uint8))
from concurrent.futures import ThreadPoolExecutor
POOL = ThreadPoolExecutor(4); JOBS = []
def pack(name, items, size, pad=3):
    best = None
    for W, H in size:
        p = rectpack.newPacker(rotation=False, sort_algo=rectpack.SORT_LSIDE); p.add_bin(W, H)
        for i, it in enumerate(items): p.add_rect(it[1].width + pad * 2, it[1].height + pad * 2, i)
        p.pack(); r = p.rect_list()
        if len(r) == len(items): best = (W, H, r); break
    if not best: raise SystemExit(f'{name}: passt nicht ({len(items)} Teile)')
    W, H, r = best; at = Image.new('RGBA', (W, H)); fr = {}
    for _, x, y, w, h, i in r:
        n, im, ox, oy, px = items[i]; ed = np.pad(np.asarray(im), ((pad, pad), (pad, pad), (0, 0)), mode='wrap' if n.startswith('ground_') else 'edge')
        if n.startswith('ground_'): ed = np.pad(np.pad(np.asarray(im), ((0, 0), (pad, pad), (0, 0)), mode='wrap'), ((pad, pad), (0, 0), (0, 0)), mode='edge')
        at.paste(Image.fromarray(ed), (x, y)); fr[n.replace('ground_', 'ground').rstrip('gbqw') if n.startswith('ground_') else n] = [x + pad, y + pad, im.width, im.height, round(ox, 2), round(oy, 2), px]
    JOBS.append(POOL.submit(at.save, f'{out}/{name}.webp', quality=Q, method=4, exact=True)); print(name, W, H); return fr
A = {}
def soft(w, h, col, p=1.6, k=1.0):
    y, x = np.mgrid[:h, :w]; d = np.sqrt(((x + .5) / w * 2 - 1) ** 2 + ((y + .5) / h * 2 - 1) ** 2); a = np.clip(1 - d, 0, 1) ** p * 255 * k; return Image.fromarray(np.dstack([np.full((h, w), c, np.uint8) for c in col] + [a.astype(np.uint8)]))
def it(n, tr=True, rename=None):
    im, ox, oy, px = load(n)
    if tr: im, ox, oy = trim(im, ox, oy)
    if not n.startswith('ground_'): im = spread(im)
    return (rename or n, im, ox, oy, px)
common = [it(n) for n in [f'nut{i}' for i in range(8)] + [f'star{i}' for i in range(5)] + ['heart', 'helmet_item', 'magnet', 'crate', 'boulder', 'chunk0', 'chunk1', 'chunk2', 'splint0', 'splint1', 'splint2', 'cone', 'bouncer', 'beam', 'light_r', 'light_g', 'sign', 'balloons',
          'truck_back', 'truck_front', 'truck_wheel', 'truck_load', 'mole', 'molehill', 'hog0', 'hog1', 'hogball', 'bee0', 'bee1', 'd_cloud1', 'd_cloud2', 'd_cloud3']]
common += [('shadow', soft(128, 48, (20, 22, 40), 1.0, .62), 64, 24, 96), ('glow', soft(128, 128, (255, 255, 255), 2.0), 64, 64, 64), ('dot', soft(48, 48, (255, 255, 255), .55), 24, 24, 48), ('px', Image.new('RGBA', (12, 12), (255, 255, 255, 255)), 6, 6, 12)]
st = Image.new('RGBA', (256, 256)); d = ImageDraw.Draw(st); import math
d.polygon([(128 + (118 if i % 2 == 0 else 22) * math.sin(math.pi * i / 4), 128 - (118 if i % 2 == 0 else 22) * math.cos(math.pi * i / 4)) for i in range(8)], fill=(255, 255, 255, 255)); common.append(('spark', st.resize((64, 64), Image.LANCZOS), 32, 32, 64))
fl = Image.new('RGBA', (128, 128)); d = ImageDraw.Draw(fl)
for i in range(6):
    a = math.pi / 3 * i; d.line([(64, 64), (64 + 56 * math.cos(a), 64 + 56 * math.sin(a))], fill=(255, 255, 255, 255), width=8)
    for s in (-1, 1): d.line([(64 + 34 * math.cos(a), 64 + 34 * math.sin(a)), (64 + 34 * math.cos(a) + 20 * math.cos(a + s * .9), 64 + 34 * math.sin(a) + 20 * math.sin(a + s * .9))], fill=(255, 255, 255, 255), width=7)
common.append(('flake', fl.resize((40, 40), Image.LANCZOS), 20, 20, 48))
A['common'] = pack('common', common, [(1024, 2048), (2048, 2048)])
TH = {'g': ['d_tree', 'd_apple', 'd_poplar', 'd_bush', 'd_flowA', 'd_flowB', 'd_flowC', 'd_shroom', 'd_fence', 'd_cow'], 'b': ['d_tree', 'd_bush', 'd_dixi', 'd_barrier', 'd_pipes', 'd_mixer', 'd_bricks', 'd_flood', 'd_barrel', 'd_flowB'],
      'q': ['d_cactus', 'd_cart', 'd_pillar', 'd_barrel', 'd_flood', 'd_barrier', 'rollrock'], 'w': ['d_pine', 'd_pinesnow', 'd_bushsnow', 'd_snowman', 'd_igloo', 'd_lantern', 'd_sled', 'd_fence', 'snowball', 'peng0', 'peng1']}
LIQ = {'g': 'water', 'b': 'mud', 'q': 'mud', 'w': 'ice'}
for t, dec in TH.items():
    n, im, ox, oy, px = it('ground_' + t, False); a = np.asarray(im).astype(np.float32); u = np.linspace(0, 1, 96)[None, :, None]; a[:, :96] = a[:, 768:864] * (1 - u) + a[:, :96] * u; L = [(n, Image.fromarray(a[:, :768].round().astype(np.uint8)), ox, oy, px)]   # weicher Uebergang fuer nahtlose Wiederholung
    for s in 'LR':
        n, im, ox, oy, px = it(f'cap{s}_{t}', False, 'cap' + s); a = np.asarray(im).copy(); g = np.ones(im.width); q = im.width // 4; r = np.linspace(1, 0, q)
        if s == 'L': g[-q:] = r
        else: g[:q] = r[::-1]
        a[..., 3] = (a[..., 3] * g[None]).astype(np.uint8); L.append((n, Image.fromarray(a), ox, oy, px))
    L += [it(f'plat{w}_{t}', True, f'plat{w}') for w in (2, 3, 5)] + [it(f'blk{h}_{t}', True, f'blk{h}') for h in (1, 2)] + [it(f'pile{k}_{"w" if t == "w" else "s"}', True, f'pile{k}') for k in range(3)] + [it('liq_' + LIQ[t], False, 'liq')]
    L += [it(n, True, {'rollrock': 'roll', 'snowball': 'roll'}.get(n, n)) for n in dec]
    A['th_' + t] = pack('th_' + t, L, [(2048, 1024), (1024, 2048), (2048, 2048)])
# Hintergruende mit Dunst
HZ = {'g': ((198, 230, 250), .34, .06), 'b': ((236, 226, 206), .36, .08), 'q': ((255, 196, 150), .40, .10), 'w': ((170, 180, 226), .40, .12)}; BG = {}
for t, (hz, kf, km) in HZ.items():
    for ly, k in (('f', kf), ('m', km)):
        im, ox, oy, px = load(f'bg_{t}{ly}'); a = np.asarray(im).astype(np.float32); H = a.shape[0]; g = np.linspace(0, 1, H)[:, None, None]; kk = k * (.75 + .5 * g); a[..., :3] = a[..., :3] * (1 - kk) + np.array(hz) * kk
        ys = np.where(a[..., 3].max(1) > 8)[0]; top = int(ys.min()); a = a[top:]; im = spread(Image.fromarray(a.round().astype(np.uint8))); n = f'bg_{t}{ly}'; JOBS.append(POOL.submit(im.save, f'{out}/{n}.webp', quality=82, method=4, exact=True))
        c = np.asarray(im)[-3:, :, :3].mean((0, 1)); A[n] = {n: [0, 0, im.width, im.height, 0, round(oy - top, 1), px]}; BG[n] = [round(float(v) / 255, 3) for v in c]; print(n, im.size)
# Figur
J = json.load(open(f'{rig}/rig.json')); SC = J['scale']; L = []; P = {}
def rp(n, im=None, key=None): im = im or Image.open(f'{rig}/{n}.png').convert('RGBA'); x, y, w, h = J['parts'][n]; k = key or n; P[k] = [x, y, round(w / im.width, 5), round(h / im.height, 5)]; return (k, im, 0, 0, 1)
hm, ox, oy, px = load('helmet'); hm, ox, oy = trim(hm, ox, oy)
hero = [rp(n) for n in ['head', 'head_blink', 'head_happy', 'body', 'chassis', 'stick', 'bucket'] + [f'track{i}' for i in range(6)]] + [('helmet', spread(hm), ox, oy, px)]
A['hero'] = pack('hero', hero, [(1024, 1024), (1024, 2048)])
def paint(im, hue, sat, val):
    a = np.asarray(im).astype(np.float32) / 255; h, s, v = [np.zeros(a.shape[:2]) for _ in range(3)]; mx = a[..., :3].max(-1); mn = a[..., :3].min(-1); d = mx - mn + 1e-6; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60; s = d / (mx + 1e-6); w = np.clip((h - 29) / 5, 0, 1) * np.clip((62 - h) / 5, 0, 1) * np.clip((s - .42) / .15, 0, 1) * np.clip((mx - .22) / .1, 0, 1)
    v2 = np.clip(mx * val, 0, 1); s2 = np.clip(s * sat, 0, 1); hh = hue / 60; c = v2 * s2; x = c * (1 - abs(hh % 2 - 1)); q = v2 - c; t = [(c, x, 0), (x, c, 0), (0, c, x), (0, x, c), (x, 0, c), (c, 0, x)][int(hh) % 6]; n = np.dstack([np.broadcast_to(z + q, mx.shape) for z in t]); a[..., :3] = a[..., :3] * (1 - w[..., None]) + n * w[..., None]; return Image.fromarray((a * 255).round().astype(np.uint8))
for nme, hsv in {'rot': (2, 1.0, .92), 'blau': (212, .95, .95), 'gruen': (128, .85, .78), 'pink': (328, .72, 1.0), 'lila': (272, .75, .9), 'rost': (17, .80, .56)}.items():
    A['p_' + nme] = pack('p_' + nme, [(f'{n}', paint(Image.open(f'{rig}/{n}.png').convert('RGBA'), *hsv), 0, 0, 1) for n in ('chassis' if nme == 'rost' else 'body', 'chassis', 'stick', 'bucket')[0 if nme != 'rost' else 1:]], [(512, 512), (1024, 512), (512, 1024)])
# Version 2: Objekte, Figur zu Fuss, Bosse
EX = ['paket', 'qblk', 'mblk', 'ublk', 'ziegel', 'can_gun', 'can_arm', 'can_jet', 'can_mega', 'key', 'gun', 'jet', 'kan_r', 'kan_b', 'rohr', 'turbo', 'haken', 'mast', 'robo0', 'robo1', 'bill', 'billgun', 'clod', 'kreisel']
A['extra'] = pack('extra', [it(n) for n in EX], [(1024, 1024), (2048, 1024), (2048, 2048)])
KID = {}; kd = os.path.join(os.path.dirname(rnd.rstrip('/')) or '.', 'kid'); L = []
for f in sorted(glob.glob(f'{kd}/k_*.png')):
    n = os.path.basename(f)[:-4]; x0, y1, px, nx, ny, hh = [float(v) for v in open(f'{kd}/{n}.txt').read().split()]; im, ox, oy = trim(Image.open(f).convert('RGBA'), -x0 * px, y1 * px); L.append((n, spread(im), ox, oy, px)); KID[n] = [round(nx, 3), round(ny, 3), hh]
A['kid'] = pack('kid', L, [(1024, 1024), (2048, 1024)])
for b, ns in {'king': ['king', 'king_x'], 'walze': ['walze', 'walze_x', 'walzrad'], 'golem': ['golem', 'golem_x', 'faust'], 'rost': ['augen', 'augen_x']}.items(): A['b_' + b] = pack('b_' + b, [it(n) for n in ns], [(512, 512), (1024, 512), (1024, 1024)])
open(f'{out}/atlas.js', 'w').write('var ATLAS=' + json.dumps(A, separators=(',', ':')) + ';\nvar BGCOL=' + json.dumps(BG) + ';\nvar RIG=' + json.dumps({'parts': P, 'piv': J['pivots'], 'kid': KID}, separators=(',', ':')) + ';\n')
[j.result() for j in JOBS]
