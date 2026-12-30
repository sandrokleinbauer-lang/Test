"""Baut dist/web (Dateien) und dist/bagger-abenteuer.html (alles in einer Datei).
Aufruf: build.py <tex> <audio> <schriften> <render>"""
import sys, os, shutil, base64, glob, time
from PIL import Image, ImageFilter
import numpy as np
tex, aud, fnt, rnd = sys.argv[1:5]; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W = f'{R}/dist/web'
shutil.rmtree(W, ignore_errors=True)
for d in ('tex', 'audio', 'font', 'ui', 'js'): os.makedirs(f'{W}/{d}')
for f in glob.glob(f'{tex}/*.webp'): shutil.copy(f, f'{W}/tex/')
for f in glob.glob(f'{aud}/*.wav') + glob.glob(f'{aud}/*.mp3'): shutil.copy(f, f'{W}/audio/')
shutil.copy(glob.glob(f'{fnt}/fontsource-titan*/package/files/titan-one-latin-400-normal.woff2')[0], f'{W}/font/titan.woff2'); shutil.copy(glob.glob(f'{fnt}/fontsource-fredoka*/package/files/fredoka-latin-600-normal.woff2')[0], f'{W}/font/fredoka600.woff2')
def ui(src, dst, s):
    im = Image.open(f'{rnd}/{src}.png').convert('RGBA'); a = np.asarray(im)[..., 3]; ys, xs = np.where(a > 4); im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); im.thumbnail((s, s), Image.LANCZOS); im.save(f'{W}/ui/{dst}.webp', quality=90)
ui('nut1', 'nut', 96); ui('heart', 'heart', 96); ui('star0', 'star', 144); ui('helmet_item', 'helm', 96); [ui('can_' + k, 'can_' + k, 112) for k in ('gun', 'arm', 'jet', 'mega')]
t = Image.open(f'{rnd}/truck_back.png').convert('RGBA'); wh = Image.open(f'{rnd}/truck_wheel.png').convert('RGBA'); t.alpha_composite(Image.open(f'{rnd}/truck_front.png').convert('RGBA')); [t.alpha_composite(wh, (int((3.1 + x - .8) * 96), int((3.3 - .5 - 1.25 + .6) * 96) - 30)) for x in (-1.9, -.65, 2.1)]; t.thumbnail((160, 160)); t.save(f'{W}/ui/truck.webp', quality=90)
shutil.copy(f'{R}/art/ui/logo.webp', f'{W}/ui/logo.webp')
SK = {'g': ((69, 158, 237), (204, 237, 255)), 'b': ((92, 168, 230), (255, 237, 204)), 'q': ((140, 97, 158), (255, 189, 128)), 'w': ((51, 61, 133), (204, 178, 224))}
for k, (a, b) in SK.items():
    im = Image.fromarray((np.linspace(0, 1, 560)[:, None, None] * (np.array(b) - np.array(a)) + np.array(a)).astype(np.uint8).repeat(640, 1)).convert('RGBA'); x0 = {'g': 560, 'b': 250, 'q': 500, 'w': 420}[k]
    for ly, y in (('f', 400), ('m', 560)): l = Image.open(f'{tex}/bg_{k}{ly}.webp').convert('RGBA'); s = .72; l = l.resize((int(l.width * s), int(l.height * s)), Image.LANCZOS); o = Image.new('RGBA', im.size); o.paste(l, (-int(x0 * s) + (0 if ly == 'm' else 100), y - l.height + (150 if ly == 'f' else 60))); im.alpha_composite(o)
    im.convert('RGB').resize((400, 350), Image.LANCZOS).save(f'{W}/ui/th_{k}.webp', quality=86)
JS = ['atlas', 'len', 'gfx', 'audio', 'input', 'levels', 'world', 'render', 'main']
src = {j: open(f'{tex}/atlas.js' if j == 'atlas' else f'{aud}/len.js' if j == 'len' else f'{R}/src/js/{j}.js', encoding='utf8').read() for j in JS}
nm = f'{R}/privat/name.txt'; nm = open(nm, encoding='utf8').read().strip() if os.path.exists(nm) else ''   # Name des Kindes, nur lokal
if nm: src['len'] += '\nvar NAME=' + repr(nm) + ';\n'
for j in JS: open(f'{W}/js/{j}.js', 'w', encoding='utf8').write(src[j])
html = open(f'{R}/src/index.html', encoding='utf8').read(); css = open(f'{R}/src/style.css', encoding='utf8').read()
open(f'{W}/style.css', 'w', encoding='utf8').write(css); open(f'{W}/index.html', 'w', encoding='utf8').write(html.replace('<!--SCRIPTS-->', '\n'.join(f'<script src="js/{j}.js"></script>' for j in JS)))
M = {'webp': 'image/webp', 'wav': 'audio/wav', 'mp3': 'audio/mpeg', 'woff2': 'font/woff2'}; uri = lambda p: f'data:{M[p.split(".")[-1]]};base64,' + base64.b64encode(open(f'{W}/{p}', 'rb').read()).decode()
import re
c1 = re.sub(r'url\(([^)]+)\)', lambda m: f'url({uri(m[1])})', css); emb = {p: uri(p) for d in ('tex', 'audio') for p in sorted(f'{d}/{f}' for f in os.listdir(f'{W}/{d}'))}; emb.update({f'ui/th_{k}.webp': uri(f'ui/th_{k}.webp') for k in SK})
one = html.replace('<link rel="stylesheet" href="style.css">', f'<style>{c1}</style>').replace('<!--SCRIPTS-->', '<script>var EMBED={' + ',\n'.join(f'"{k}":"{v}"' for k, v in emb.items()) + '};</script>\n' + '\n'.join(f'<script>{src[j]}</script>' for j in JS))
open(f'{R}/dist/bagger-abenteuer.html', 'w', encoding='utf8').write(one)
print('web', sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(W) for f in fs) // 1024, 'KB; Einzeldatei', len(one) // 1024, 'KB')
