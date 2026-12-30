"""App-Symbol, TV-Banner und Startbild. Aufruf: icons.py <tex> <rig> <schriften> <res-ordner>"""
import sys, json, glob, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont
tex, rig, fnt, res = sys.argv[1:5]; os.makedirs(res, exist_ok=True); J = json.load(open(rig + '/rig.json')); P = J['parts']
TTFont(glob.glob(f'{fnt}/fontsource-titan*/package/files/titan-one-latin-400-normal.woff2')[0]).save('/tmp/titan.ttf') if not os.path.exists('/tmp/titan.ttf') else 0
def hero(h):
    c = Image.new('RGBA', (1239, 1269)); far = J['pivots']['far']
    def put(n, dx=0, dy=0, k=1, rot=0, piv=None):
        x, y, w, hh = P[n]; im = Image.open(f'{rig}/{n}.png').convert('RGBA').resize((w, hh), Image.LANCZOS)
        if k != 1: im = Image.merge('RGBA', [b.point(lambda v: int(v * k)) if i < 3 else b for i, b in enumerate(im.split())])
        l = Image.new('RGBA', c.size); l.paste(im, (x + int(dx), y + int(dy)))
        if rot: l = l.rotate(rot, Image.BICUBIC, center=piv)
        c.alpha_composite(l)
    put('track0', *far, k=.72); put('track0'); E = tuple(J['pivots']['elbow']); put('bucket', rot=24, piv=E); put('body'); put('stick', rot=24, piv=E); put('head'); b = c.getbbox(); c = c.crop(b); s = h / c.height; return c.resize((int(c.width * s), h), Image.LANCZOS)
def back(w, h, sc, x0, y1, y2):
    t = np.linspace(0, 1, h)[:, None, None]; im = Image.fromarray((np.array([69, 158, 237]) * (1 - t) + np.array([204, 237, 255]) * t).astype(np.uint8).repeat(w, 1)).convert('RGBA')
    for n, y in (('bg_gf', y1), ('bg_gm', y2)): l = Image.open(f'{tex}/{n}.webp').convert('RGBA'); l = l.resize((int(l.width * sc), int(l.height * sc)), Image.LANCZOS); o = Image.new('RGBA', (w, h)); o.paste(l, (-x0, y - l.height)); im.alpha_composite(o)
    return im
def text(im, xy, s, size, col, st): d = ImageDraw.Draw(im); f = ImageFont.truetype('/tmp/titan.ttf', size); d.text((xy[0], xy[1] + st * .9), s, font=f, fill=(35, 38, 47), stroke_width=st, stroke_fill=(35, 38, 47)); d.text(xy, s, font=f, fill=col, stroke_width=st, stroke_fill=(35, 38, 47))
def sh(im, x, y, w): o = Image.new('RGBA', im.size); ImageDraw.Draw(o).ellipse((x - w, y - w * .13, x + w, y + w * .13), fill=(20, 40, 20, 130)); im.alpha_composite(o.filter(ImageFilter.GaussianBlur(w * .07)))
NF = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'privat/name.txt'); NM = open(NF, encoding='utf8').read().strip() if os.path.exists(NF) else ''; NM = NM + ('’' if NM[-1:] in 'sxzß' else 's') if NM else ''
L = Image.new('RGBA', (1320, 664))
if NM: text(L, (48, 18), NM, 170, (255, 122, 31), 17); text(L, (40, 170), 'Bagger', 270, (255, 194, 26), 21); text(L, (52, 440), 'Abenteuer', 168, (255, 255, 255), 16)
else: text(L, (40, 40), 'Bagger', 300, (255, 194, 26), 22); text(L, (52, 352), 'Abenteuer', 208, (255, 255, 255), 18)
L = L.rotate(3, Image.BICUBIC, translate=(0, 10)); os.makedirs(res + '/../../../art/ui', exist_ok=True); L.resize((990, 498), Image.LANCZOS).save(res + '/../../../art/ui/logo.webp', quality=92)
S = 2; b = back(640 * S, 360 * S, .75, 215, 640, 800); sh(b, 470 * S, 335 * S, 130 * S); h = hero(322 * S); b.alpha_composite(h, (345 * S, 22 * S)); text(b, (24 * S, 80 * S), 'Bagger', 88 * S, (255, 194, 26), 7 * S); text(b, (28 * S, 176 * S), 'Abenteuer', 56 * S, (255, 255, 255), 6 * S); b.convert('RGB').resize((640, 360), Image.LANCZOS).save(f'{res}/banner.png')
i = back(1024, 1024, 1.0, 640, 880, 1090); sh(i, 520, 960, 380); h = hero(930); i.alpha_composite(h, (90, 45)); m = Image.new('L', (1024, 1024)); ImageDraw.Draw(m).rounded_rectangle((0, 0, 1023, 1023), 200, fill=255); i.putalpha(m); i.resize((320, 320), Image.LANCZOS).save(f'{res}/icon.png')
st = Image.new('RGB', (1280, 720), (29, 36, 48)); d = ImageDraw.Draw(st)
for k in range(-10, 30): d.polygon([(k * 160, 720), (k * 160 + 80, 720), (k * 160 + 584, 0), (k * 160 + 504, 0)], fill=(255, 194, 26))
st.convert('P', palette=Image.ADAPTIVE, colors=8).save(f'{res}/start.png')
