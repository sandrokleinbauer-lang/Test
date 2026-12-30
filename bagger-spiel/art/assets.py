"""Alle Sprites. Aufruf: python assets.py <i> <n> [namen...]  -> rendert jeden n-ten Eintrag"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
A = {}
def asset(*frame, **kw):
    def d(f): A[f.__name__] = (f, frame, kw); return f
    return d
def reg(name, f, frame, **kw): A[name] = (f, frame, kw)
R = random.Random
# ---- Materialien
YEL = lambda: mat('#ffbf12', .33, coat=.35, bump=.03); BLK = lambda: mat('#26272d', .5, bump=.08); GRY = lambda: mat('#8d95a1', .45, bump=.06)
ORG = lambda: mat('#ff6a14', .35, coat=.3, bump=.03); WHT = lambda: mat('#f6f4ee', .45, bump=.05); RED = lambda: mat('#e3322b', .33, coat=.35, bump=.03)
BLU = lambda: mat('#2f7fd6', .35, coat=.3, bump=.03); WOOD = lambda: mat('#c98a48', .6, bump=.3, scale=4, var=.1); WOOD2 = lambda: mat('#9a6231', .65, bump=.3, scale=4, var=.1)
GRASS = lambda: mat('#5fb236', .6, bump=.25, var=.1); LEAF = lambda: mat('#4aa336', .6, bump=.5, scale=5, var=.14); LEAF2 = lambda: mat('#7cc142', .6, bump=.5, scale=5, var=.14)
PINE = lambda: mat('#2f8a53', .6, bump=.4, scale=6, var=.12); SNOW = lambda: mat('#d3e0f0', .6, bump=.22, scale=4); BARK = lambda: mat('#8a5a36', .75, bump=.5, scale=7)
STONE = lambda: mat('#a3a7ad', .7, bump=.35, scale=5, var=.1); GLASS = lambda: mat('#9fdcf5', .08, coat=1, bump=0); STEEL = lambda: mat('#c4ccd6', .3, metal=.55, bump=.03)
GOLD = lambda: mat('#ffb81c', .22, metal=.75, bump=.02, coat=.5); SKIN = lambda: mat('#f2a88c', .5, bump=.05, sss=.2)
EYE = lambda: mat('#15151a', .08, coat=1, bump=0)
def eyes(x, y, z, r, dx, parent=None, yaw=0, white=True):
    for s in (-1, 1):
        if white: sph(WHT(), (x + s * dx, y, z), r, (1, .6, 1.12), parent=parent)
        sph(EYE(), (x + s * dx + r * .18, y - r * .42, z - r * .02), r * .62, (1, .6, 1.1), parent=parent); sph(mat('#ffffff', .2, emit=1.0, bump=0), (x + s * dx + r * .4, y - r * .85, z + r * .3), r * .17, parent=parent)
def studio():
    for loc, rot, e, sz in (((-7, -6, 9), (55, 0, -48), 5, 6), ((8, -8, 3), (80, 0, 45), 2.2, 5), ((0, -4, -7), (150, 0, 0), .8, 9)):
        bpy.ops.mesh.primitive_plane_add(size=sz, location=loc, rotation=[math.radians(a) for a in rot]); o = bpy.context.object; o.data.materials.append(mat('#fff6e0', 1, bump=0, emit=e)); o.visible_camera = False; o.visible_shadow = False

# ================= Boden je Welt: 8 Kacheln breit, nahtlos
def per(fn, W=8):
    for k in (-W, 0, W): fn(k)
def ground(theme, x0=-12, x1=20, cap=None):
    L = x1 - x0; cx = (x0 + x1) / 2; D = 1.15
    clip = lambda x, r=.3: x0 + r < x < x1 - r
    if theme == 'g':
        box(mat('#8f5d37', .85, bump=.55, scale=4, var=.16), (cx, 0, -3.65), (L, 2 * D - .15, 6.9), bev=.28)
        box(GRASS(), (cx, 0, -.17), (L + .16, 2 * D + .16, .34), bev=.16)
        r = R(5)
        bl = [(r.uniform(0, 8), r.uniform(.16, .5), r.uniform(-.08, .08), r.uniform(.07, .12), r.random()) for _ in range(74)]
        def f(k):
            for x, h, dx, w, c in bl:
                if clip(x + k, .1): tube(GRASS() if c < .6 else LEAF2(), [(x + k, -D - .05, -.08), (x + k + dx * .4, -D - .13, -.2), (x + k + dx, -D - .14, -.26 - h)], w, taper=[1, 1, .3])
        per(f)
        st = [(r.uniform(0, 8), r.uniform(-5.8, -1.0), r.uniform(.13, .42), i) for i, _ in enumerate(range(26))]
        cs = ['#b08a66', '#a3a09a', '#7a4e2e', '#c2a07a']
        per(lambda k: [rock(mat(cs[i % 4], .75, bump=.3), (x + k, -D + .06, z), s, i, (1.25, .5, .9)) for x, z, s, i in st if clip(x + k, .5)])
        tf = [(r.uniform(0, 8), r.uniform(-.8, .9), i) for i in range(18)]
        per(lambda k: [[tube(LEAF2(), [(x + k + a * .05, y, -.02), (x + k + a * .1, y, .08), (x + k + a * .17, y, .16)], .035, taper=[1, .8, .2]) for a in (-1, 0, 1)] for x, y, i in tf if clip(x + k)])
        fl = [(.9, .7, '#ffffff'), (3.3, .8, '#ffd23c'), (5.2, -.75, '#ff7fb0'), (6.9, .75, '#ffffff')]
        per(lambda k: [[sph(mat(c, .5), (x + k + .06 * math.cos(a), y + .06 * math.sin(a), .07), .05, (1, 1, .5)) for a in (0, 1.26, 2.5, 3.8, 5)] + [sph(mat('#ffb300', .5), (x + k, y, .09), .04)] for x, y, c in fl if clip(x + k)])
    if theme == 'b':
        cols = [('#c98f4e', -.75, 1.2), ('#a8703c', -2.05, 1.5), ('#8b8580', -3.05, .6), ('#8c5a34', -5.1, 3.6)]
        for i, (c, z, h) in enumerate(cols): box(mat(c, .9, bump=.6, scale=5 + i, var=.13), (cx, .02 * i, z), (L - .05 * i, 2 * D - .12 + (.05 if i == 2 else 0), h), bev=.16)
        box(mat('#e0b56c', .9, bump=.45, scale=7, var=.08), (cx, 0, -.14), (L + .14, 2 * D + .14, .3), bev=.14)
        r = R(3)
        def tr(k):   # Kettenspuren
            for i in range(20):
                x = i * .4 + k + .2
                if clip(x): box(mat('#c39855', .95, bump=.3), (x, -.62, .0), (.2, .34, .05), rot=(0, 0, 12), bev=.02); box(mat('#c39855', .95, bump=.3), (x, .5, .0), (.2, .3, .05), rot=(0, 0, 12), bev=.02)
        per(tr)
        def it(k):
            for x, z, rr, c in ((1.3, -1.7, .36, '#ff7a2b'), (6.0, -4.2, .42, '#5aa7d8')):
                if clip(x + k, .6): cyl(mat(c, .4), (x + k, -D + .02, z), rr, .5, rot=(90, 0, 0)); cyl(mat('#3a2a20', .9), (x + k, -D - .22, z), rr * .72, .06, rot=(90, 0, 0))
            B = mat('#f3ead6', .6, bump=.15)   # Dino-Knochen
            if clip(3.6 + k, 1.2):
                b = empty((3.7 + k, -D - .0, -3.2 + .2), (0, 24, 0)); cyl(B, (0, 0, 0), .11, 1.1, rot=(0, 90, 0), parent=b)
                for s in (-1, 1):
                    for t in (-1, 1): sph(B, (s * .58, 0, t * .11), .17, parent=b)
            if clip(6.6 + k, 1.2):
                e = empty((6.7 + k, -D, -1.95), (0, -8, 0)); sph(B, (0, 0, 0), .4, (1.1, .5, .85), parent=e); box(B, (.42, 0, -.12), (.6, .3, .3), parent=e, bev=.1); sph(mat('#4a3424', .9), (.06, -.17, .06), .1, parent=e)
                for t in range(4): cyl(B, (.24 + t * .13, -.12, -.3), .04, .14, r2=.01, rot=(180, 0, 0), parent=e)
            for i in range(30):
                rr = R(i); x = rr.uniform(0, 8) + k
                if clip(x): rock(mat(['#d9b98a', '#9b948c', '#7b5a3f'][i % 3], .8, bump=.3), (x, -D + .04, rr.uniform(-6, -.6)), rr.uniform(.08, .2), i, (1.2, .6, .9))
            for i in range(9):
                rr = R(90 + i); x = rr.uniform(0, 8) + k
                if clip(x): box(mat('#b5523a', .8, bump=.3), (x, -D - .02, rr.uniform(-5.6, -3.6)), (.42, .3, .2), rot=(0, rr.uniform(-40, 40), 0), bev=.03)
        per(it)
    if theme == 'q':
        z = 0; r = R(8); cols = ['#d98a55', '#c26a3e', '#a9522f', '#cf7c4b', '#93452b', '#b86140', '#813c28']
        box(mat('#7a3826', .9, bump=.5), (cx, .15, -3.6), (L - .5, 2 * D - .3, 6.6), bev=.2)
        z = -.02; i = 0
        while z > -6.6:
            h = r.uniform(.5, .95); xs = [0]; 
            while xs[-1] < 8 - 1.2: xs.append(xs[-1] + r.uniform(1.1, 2.4))
            if 8 - xs[-1] < .7: xs[-1] = 8
            else: xs.append(8)
            off = r.uniform(0, 3); dy = [r.uniform(-.1, .06) for _ in xs]
            for k in (-16, -8, 0, 8, 16):
                for j in range(len(xs) - 1):
                    a, b_ = xs[j] + off + k, xs[j + 1] + off + k; a, b_ = max(a, x0 + (0 if i else -.05)), min(b_, x1)
                    if b_ - a > .25: box(mat(cols[(i * 2 + j) % 7], .85, bump=.55, scale=5, var=.12), ((a + b_) / 2, dy[j], z - h / 2), (b_ - a + .02, 2 * D, h + .04), bev=.13)
            z -= h; i += 1
        box(mat('#eab27a', .9, bump=.4, scale=6, var=.08), (cx, 0, -.1), (L + .12, 2 * D + .2, .24), bev=.11)
        per(lambda k: [rock(mat(cols[i % 7], .85, bump=.3), (R(i).uniform(0, 8) + k, R(i + 50).choice([-.95, .9, .75]), .04), R(i).uniform(.06, .15), i) for i in range(16) if clip(R(i).uniform(0, 8) + k)])
    if theme == 'w':
        box(mat('#64748f', .8, bump=.5, scale=4, var=.14), (cx, 0, -3.6), (L, 2 * D - .15, 6.9), bev=.28)
        box(SNOW(), (cx, 0, -.22), (L + .2, 2 * D + .24, .46), bev=.22); r = R(11)
        dr = [(r.uniform(0, 8), r.uniform(.18, .55), r.uniform(.17, .3)) for _ in range(26)]
        per(lambda k: [sph(SNOW(), (x + k, -D - .02, -.36), w, (1, .6, h / w * 1.2)) for x, h, w in dr if clip(x + k, .2)])
        cs = ['#8fa0ba', '#50607c', '#a9bad2']
        st = [(r.uniform(0, 8), r.uniform(-5.9, -1.3), r.uniform(.18, .5), i) for i in range(24)]
        per(lambda k: [rock(mat(cs[i % 3], .6, bump=.3), (x + k, -D + .08, z), s, i, (1.25, .5, .9)) for x, z, s, i in st if clip(x + k, .5)])
        ic = [(r.uniform(0, 8), r.uniform(.3, .7)) for _ in range(9)]
        per(lambda k: [cyl(mat('#c9ecff', .08, coat=1, bump=0), (x + k, -D - .05, -.62 - h / 2), .015, h, r2=.075) for x, h in ic if clip(x + k)])
        per(lambda k: [blob(SNOW(), (x + k, y, -.02), .3, i, .1, sc=(1.7, .8, .3)) for i, (x, y) in enumerate(((1, .7), (3.6, .8), (5.5, -.6), (7.2, .75))) if clip(x + k, .6)])
for th in 'gbqw':
    reg('ground_' + th, lambda th=th: ground(th), (0, 9, -6.4, .6))
    reg('capL_' + th, lambda th=th: ground(th, 0, 14), (-.5, 1.5, -6.4, .6)); reg('capR_' + th, lambda th=th: ground(th, -14, 0), (-1.5, .5, -6.4, .6))
# ---- Plattformen (einseitig) je Welt
def plat(th, w):
    hw = w / 2
    if th == 'g':
        blob(mat('#8f5d37', .85, bump=.5, scale=4, var=.15), (0, 0, -.55), 1, w, .16, 2, sc=(hw * .93, .62, .42)); box(GRASS(), (0, 0, -.15), (w, 1.5, .32), bev=.15)
        for i in range(int(w * 9)):
            r = R(i + w); x = r.uniform(-hw + .1, hw - .1); tube(GRASS() if i % 3 else LEAF2(), [(x, -.74, -.1), (x, -.8, -.2), (x + r.uniform(-.06, .06), -.8, -.28 - r.uniform(.1, .32))], .09, taper=[1, 1, .3])
    if th == 'b':
        for i in range(3): box(WOOD() if i % 2 else mat('#d79a55', .6, bump=.3, scale=4, var=.1), (0, -.5 + i * .5, -.08), (w, .47, .15), bev=.03)
        for y in (-.62, .55): cyl(GRY(), (0, y, -.24), .07, w - .1, rot=(0, 90, 0))
        for s in (-1, 1): cyl(ORG(), (s * (hw - .12), -.66, -.24), .12, .16, rot=(90, 0, 0)); box(ORG(), (s * (hw - .05), -.5, -.07), (.1, 1.5, .2), bev=.03)
    if th == 'q':
        n = max(2, round(w / 1.1)); r = R(w)
        for i in range(n): box(mat(['#d98a55', '#c26a3e', '#cf7c4b'][i % 3], .85, bump=.55, scale=5, var=.12), (-hw + (i + .5) * w / n, 0, -.34), (w / n + .03, 1.35, .5 + r.uniform(-.08, .15)), bev=.13)
        box(mat('#eab27a', .9, bump=.4, var=.08), (0, 0, -.1), (w + .1, 1.5, .22), bev=.1)
    if th == 'w':
        blob(mat('#8ecbef', .12, coat=1, bump=.05), (0, 0, -.55), 1, w, .14, 2.4, sc=(hw * .93, .6, .38)); box(SNOW(), (0, 0, -.17), (w, 1.5, .36), bev=.17)
        for i in range(int(w * 3)): r = R(i + w); sph(SNOW(), (r.uniform(-hw + .25, hw - .25), -.72, -.26), r.uniform(.15, .22), (1, .5, r.uniform(1, 1.7)))
for th in 'gbqw':
    for w in (2, 3, 5): reg(f'plat{w}_{th}', lambda th=th, w=w: plat(th, w), (-w / 2 - .25, w / 2 + .25, -1.15, .35))
# ---- Massive Bloecke
def blk(th, h):
    if th == 'g':
        H = mat('#e8b93f', .9, bump=.9, scale=11, var=.13); T = mat('#c4502f', .6)
        for z in range(h):
            box(H, (0, 0, z + .5), (2, 1.3, .99), bev=.12)
            for x in (-.5, .5): box(T, (x, 0, z + .5), (.07, 1.34, 1.02), bev=.02)
            for i in range(26): r = R(i + z * 40); x = r.uniform(-.95, .95); zz = z + r.uniform(.08, .95); tube(H, [(x, -.63, zz), (x + r.uniform(-.1, .1), -.7, zz + .03), (x + r.uniform(-.2, .2), -.76, zz + r.uniform(-.1, .1))], .014)
    if th == 'b':
        if h == 1:
            for x in (-.5, .5): 
                torus(mat('#a9adb2', .8, bump=.4), (x, 0, .5), .37, .13, rot=(90, 0, 0)); me = cyl(mat('#a9adb2', .8, bump=.4), (x, .3, .5), .5, .9, rot=(90, 0, 0)); cyl(mat('#3b3f46', .9), (x, -.17, .5), .33, .08, rot=(90, 0, 0))
        else:
            C = mat('#2f7fd6', .4, bump=.05, coat=.2); box(C, (0, 0, 1), (2, 1.3, 1.98), bev=.05)
            for i in range(9): box(C, (-.8 + i * .2, -.66, 1), (.1, .06, 1.7), bev=.025)
            for x in (-.96, .96): box(mat('#2467b0', .4), (x, -.62, 1), (.12, .16, 2.0), bev=.03)
            for z in (.06, 1.94): box(mat('#2467b0', .4), (0, -.62, z), (2, .16, .13), bev=.03)
            box(YEL(), (.0, -.71, 1.25), (.9, .03, .3), bev=.01); box(BLK(), (0, -.73, 1.25), (.62, .02, .08), bev=.005)
    if th == 'q':
        for z in range(h):
            for i, (x, w) in enumerate((((-.45, 1.1), (.55, .9)), ((-.6, .8), (.4, 1.2)))[z % 2]): box(mat(['#c26a3e', '#d98a55', '#b05a36', '#cf7c4b'][(i + z * 2) % 4], .85, bump=.6, scale=4, var=.13), (x, 0, z + .5), (w, 1.3, .99), bev=.13)
    if th == 'w':
        I = mat('#8fd3f7', .1, coat=1, bump=.04, var=.08)
        for z in range(h):
            for i, (x, w) in enumerate((((-.45, 1.1), (.55, .9)), ((-.6, .8), (.4, 1.2)))[z % 2]): box(I, (x, 0, z + .5), (w, 1.3, .99), bev=.09)
        box(SNOW(), (0, 0, h - .04), (2.06, 1.4, .22), bev=.1)
        for i in range(7): r = R(i + h); sph(SNOW(), (r.uniform(-.85, .85), -.68, h - .12), r.uniform(.12, .2), (1, .4, 1.3))
for th in 'gbqw':
    for h in (1, 2): reg(f'blk{h}_{th}', lambda th=th, h=h: blk(th, h), (-1.2, 1.2, -.35, h + .45))
# ================= Sammelobjekte
def hexnut(m, r, h, parent=None):
    def f(bm):
        N = 48; O, I = [], []
        for i in range(N):
            a = 2 * math.pi * i / N; s = (a + math.pi / 6) % (math.pi / 3) - math.pi / 6; k = r * math.cos(math.pi / 6) / math.cos(s)
            O.append((k * math.cos(a), k * math.sin(a))); I.append((r * .5 * math.cos(a), r * .5 * math.sin(a)))
        v = [[bm.verts.new((x, y, z)) for x, y in P] for P, z in ((O, h / 2), (I, h / 2), (I, -h / 2), (O, -h / 2))]
        for j in range(4):
            for i in range(N): bm.faces.new((v[j][i], v[j][(i + 1) % N], v[(j + 1) % 4][(i + 1) % N], v[(j + 1) % 4][i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return add(bm_mesh(f), m, bev=h * .22, parent=parent)
def nut(i):
    studio(); e = empty((0, 0, .36), (0, 0, i * 180 / 8 + 8)); o = hexnut(GOLD(), .36, .2, e); o.rotation_euler = (math.pi / 2, 0, 0)
for i in range(8): reg(f'nut{i}', lambda i=i: nut(i), (-.45, .45, -.1, .8), elev=math.radians(6))
def starpts(R1, R2, n=5): return [((R1 if i % 2 == 0 else R2) * math.sin(math.pi * i / n), (R1 if i % 2 == 0 else R2) * math.cos(math.pi * i / n)) for i in range(2 * n)]
def star(i):
    studio(); e = empty((0, 0, .6), (0, 0, i * 45)); m = mat('#ffc91f', .25, coat=.6, bump=.02)
    prism(m, starpts(.62, .33), .26, bev=.11, parent=e)
for i in range(5): reg(f'star{i}', lambda i=i: star(i), (-.75, .75, -.15, 1.35), elev=math.radians(6))
@asset(-.6, .6, -.1, 1.1)
def heart():
    m = mat('#f0142c', .22, coat=.9, bump=.0); P = []
    for i in range(48):
        t = 2 * math.pi * i / 48; P.append((.031 * 16 * math.sin(t) ** 3, .031 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))))
    prism(m, P, .3, (0, 0, .55), (0, 0, 12), bev=.13)
def helm(m, parent):
    def f(bm):
        bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=1); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0), plane_no=(0, 0, -1), clear_outer=True)
    o = add(bm_mesh(f), m, sc=(1.0, .86, .82), parent=parent); so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .06
    cyl(m, (.1, 0, .0), 1.06, .07, parent=parent, n=64).scale = (1.1, .9, 1)
    b = cyl(m, (.62, 0, -.03), .62, .07, parent=parent, n=48); b.scale = (.95, 1.05, 1); b.rotation_euler = (0, .1, 0)
    for y, k in ((0, 1), (-.32, .93), (.32, .93)): tube(m, [(k * .97 * math.cos(t), y, k * .82 * math.sin(t)) for t in [math.pi * i / 12 for i in range(13)]], .085 if y == 0 else .055, parent=parent)
@asset(-1.5, 1.7, -.7, 1.3)
def helmet():
    """Helm passend zur Kopfhaltung der Figur"""
    e = empty((0, 0, 0), (0, 0, -52)); helm(mat('#ffc21a', .25, coat=.8, bump=.0), e)
@asset(-.75, .8, -.15, 1.0)
def helmet_item():
    studio(); e = empty((0, 0, .22), (0, 0, -40), .55); helm(mat('#ffc21a', .25, coat=.8, bump=.0), e)
@asset(-.6, .6, -.1, 1.15)
def magnet():
    studio(); m = mat('#e3322b', .25, coat=.8, bump=0); e = empty((0, 0, .72), (0, 180, 0)); w = mat('#e8edf2', .25, metal=.4, bump=0)
    a = [(.3 * math.cos(t), 0, .3 * math.sin(t)) for t in [math.pi * i / 10 for i in range(11)]]
    P = [(.42, -.35), (.42, 0)] + [(.42 * math.cos(math.pi * i / 16), .42 * math.sin(math.pi * i / 16)) for i in range(1, 17)] + [(-.42, -.35), (-.18, -.35), (-.18, 0)] + [(-.18 * math.cos(math.pi * i / 12), .18 * math.sin(math.pi * i / 12)) for i in range(1, 13)] + [(.18, -.35)]
    prism(m, P, .24, (0, 0, .62), (0, 180, 0), bev=.05); 
    for s in (-1, 1): box(w, (s * .3, 0, 1.02), (.25, .25, .16), bev=.04)
# ================= Hindernisse / Spielobjekte
@asset(-.65, .65, -.3, 1.4)
def crate():
    box(WOOD(), (0, 0, .5), (.92, .92, .92), bev=.03)
    f = mat('#a86c34', .6, bump=.3, scale=4, var=.1)
    for z in (.09, .91): box(f, (0, -.46, z), (.98, .1, .18), bev=.03); box(f, (0, .46, z), (.98, .1, .16), bev=.03)
    for x in (-.41, .41): box(f, (x, -.48, .5), (.18, .1, 1.0), bev=.03); box(f, (x, .02, .935), (.18, .9, .14), bev=.03)
    box(f, (0, -.46, .5), (.95, .07, .15), rot=(0, 42, 0), bev=.03)
@asset(-1.1, 1.1, -.35, 1.95)
def boulder():
    m = mat('#9b9ea6', .75, bump=.45, scale=5, var=.13); rock(m, (0, 0, .78), .95, 12, (1.02, .85, .92)); c = mat('#5d6068', .9)
    for p in ([(-.35, -.76, 1.2), (-.15, -.86, .95), (-.28, -.88, .7), (-.02, -.88, .5)], [(-.15, -.86, .95), (.12, -.88, .92), (.25, -.85, 1.05)]): tube(c, p, .022)
for i in range(3): reg(f'chunk{i}', lambda i=i: rock(mat('#9b9ea6', .75, bump=.45, scale=5), (0, 0, .25), .28, 30 + i), (-.4, .4, -.15, .6))
for i in range(3): reg(f'splint{i}', lambda i=i: box(WOOD(), (0, 0, .25), (.5, .1, .12 + .06 * i), rot=(0, 20 * i, 20), bev=.02), (-.4, .4, -.15, .6))
def pile(k, col, snow=False):
    m = mat(col, .95, bump=.35, scale=12, var=.07)
    s = (1, .74, .42)[k]; w = (1, 1, .9)[k]
    def f(bm):
        N = 64; Mz = 20; rows = []
        for j in range(Mz + 1):
            t = j / Mz; row = []
            for i in range(N):
                a = 2 * math.pi * i / N; r = 1.05 * w * t; d = Vector((math.cos(a), math.sin(a) * .85, 0)) * r
                z = 1.12 * s * (1 - t ** 1.45) if not k else 1.12 * s * (1 - t ** 2.2) * (1 - .3 * math.exp(-((d.x - .25) ** 2 + d.y ** 2) * 6))
                z += .05 * noise.noise(Vector((d.x * 3, d.y * 3, k * 5))) * (1 - t); row.append(bm.verts.new((d.x * (1 + .06 * noise.noise(Vector((a, k, 1)))), d.y, z)))
            rows.append(row)
        for j in range(Mz):
            for i in range(N): bm.faces.new((rows[j][i], rows[j + 1][i], rows[j + 1][(i + 1) % N], rows[j][(i + 1) % N]))
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.001); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    add(bm_mesh(f), m)
    for i in range(12): r = R(i + k * 9); a = r.uniform(-2.9, -.2); rock(m, (1.05 * math.cos(a), .9 * math.sin(a), .03), r.uniform(.04, .1), i)
    if k == 0:   # kleine Schaufel als Hinweis
        cyl(RED(), (.12, 0, 1.25), .045, .62, rot=(0, 14, 0)); torus(RED(), (.21, 0, 1.62), .11, .035, rot=(90, 14, 0))
for th, c in (('s', '#e9bd72'), ('w', '#d3e0f0')):
    for k in range(3): reg(f'pile{k}_{th}', lambda k=k, c=c: pile(k, c), (-1.3, 1.3, -.4, 2.0))
@asset(-.6, .6, -.25, 1.2)
def cone():
    m = ORG(); box(m, (0, 0, .05), (.72, .72, .09), rot=(0, 0, 28), bev=.04); cyl(m, (0, 0, .5), .27, .84, r2=.06, bev=.02); 
    for z, r1, r2 in ((.36, .222, .179), (.62, .157, .114)): cyl(WHT(), (0, 0, z), r1 + .012, .17, r2=r2 + .012, bev=.005)
@asset(-1.0, 1.0, -.35, 1.05)
def bouncer():
    torus(BLK(), (0, 0, .3), .62, .27, sc=(1, 1, 1)); cyl(RED(), (0, 0, .47), .58, .12, bev=.05); torus(WHT(), (0, 0, .53), .34, .05); sph(YEL(), (0, 0, .5), .14, (1, 1, .5))
    for i in range(16): a = i * math.pi / 8; box(BLK(), (.88 * math.cos(a), .88 * math.sin(a), .3), (.1, .14, .3), rot=(0, 0, math.degrees(a)), bev=.03)
@asset(-1.8, 1.8, -.6, 3.4)
def beam():
    m = mat('#ff7a1f', .4, coat=.2, bump=.05)
    for y in (-.45, .45):
        box(m, (0, y, -.05), (3.2, .5, .1), bev=.02); box(m, (0, y, -.4), (3.2, .5, .1), bev=.02); box(m, (0, y, -.22), (3.2, .1, .34), bev=.01)
        for i in range(8): cyl(mat('#d95f10', .4), (-1.4 + i * .4, y - .25, -.05), .03, .05, rot=(90, 0, 0))
    for s in (-1, 1):
        n = 11
        for i in range(n):
            t = (i + .5) / n; torus(STEEL(), (s * 1.35 * (1 - t), 0, .05 + 2.35 * t), .1, .032, rot=(90 if i % 2 else 0, 60 * s, 0) if i % 2 else (90, 0, 30 * s), sc=(1, 1, 1))
    cyl(YEL(), (0, 0, 2.75), .22, .3, bev=.06); torus(GRY(), (0, 0, 2.5), .13, .05, rot=(90, 0, 0)); cyl(BLK(), (0, 0, 3.2), .035, .7)
@asset(-.55, .55, -.3, 2.75)
def light_r(on='r'):
    box(GRY(), (0, 0, .08), (.7, .7, .16), rot=(0, 0, 20), bev=.05); cyl(GRY(), (0, 0, .75), .08, 1.3); box(BLK(), (0, 0, 1.85), (.62, .42, 1.42), rot=(0, 0, 8), bev=.12)
    for i, (c, k) in enumerate((('#ff3427', 'r'), ('#ffc21a', 'y'), ('#3ee65a', 'g'))):
        z = 2.29 - i * .44; o = k == on; e = empty((0, 0, z), (0, 0, 8)); sph(mat(c if o else {'r': '#5a1c18', 'y': '#5b4715', 'g': '#17501f'}[k], .15, coat=1, bump=0, emit=2.2 if o else 0), (0, -.21, 0), .165, (1, .5, 1), parent=e); torus(BLK(), (0, -.22, .02), .18, .03, rot=(90, 0, 0), parent=e)
reg('light_g', lambda: light_r('g'), (-.55, .55, -.3, 2.75))
@asset(-.9, .9, -.2, 1.9)
def sign():
    cyl(WOOD2(), (0, .06, .55), .08, 1.2); prism(WOOD(), [(-.7, .32), (.35, .32), (.75, 0), (.35, -.32), (-.7, -.32)], .14, (0, 0, 1.2), (0, -4, 0), bev=.05)
    prism(YEL(), [(-.4, .1), (.1, .1), (.1, .22), (.42, 0), (.1, -.22), (.1, -.1), (-.4, -.1)], .06, (0, -.09, 1.2), (0, -4, 0), bev=.015)
@asset(-1.1, 1.1, -.2, 3.6)
def balloons():
    for i, (x, z, c, y) in enumerate(((-.55, 2.5, '#ff4b4b', 0), (.5, 2.6, '#3aa0ff', .1), (0, 3.0, '#ffd02b', .3), (.02, 2.15, '#59d15e', -.35))):
        m = mat(c, .15, coat=1, bump=0, sss=.2); sph(m, (x, y, z), .46, (.9, .9, 1.1)); cyl(m, (x, y, z - .53), .07, .08, r2=.02); tube(WHT(), [(x, y, z - .55), (x * .7, 0, z * .5), (0, 0, 0)], .015)
def liquid(c, c2):
    def f(bm):
        N = 48; a = [[bm.verts.new((-.25 + 2.5 * i / N, y, .11 * math.sin(2 * math.pi * (2.5 * i / N - .25) / 2 + p) + .04 * math.sin(4 * math.pi * (2.5 * i / N - .25) / 2 + p * 2) + z)) for i in range(N + 1)] for y, p, z in ((-1.1, 0, -2.6), (-1.1, 0, 0), (-.5, .5, .02), (.2, 1.1, .02), (.9, 1.7, 0))]
        for j in range(4):
            for i in range(N): bm.faces.new((a[j][i], a[j][i + 1], a[j + 1][i + 1], a[j + 1][i]))
    add(bm_mesh(f), mat(c, .45, bump=.1, scale=3))
    for i in range(3): torus(mat(c2, .2, bump=0), (.4 + i * .6, -.6 + .3 * i, .08), .1, .025, sc=(1.5, 1, 1))
for n, c, c2 in (('mud', '#8a5a34', '#a87447'), ('water', '#37a9e6', '#8fdcff'), ('ice', '#5cc3ea', '#d5f4ff')): reg('liq_' + n, lambda c=c, c2=c2: liquid(c, c2), (0, 2, -1.6, .5))
# ================= Kipplaster (Ziel)
def wheel(x, y, z, r, w=.4, parent=None, hub='#ffbf12'):
    cyl(BLK(), (x, y, z), r, w, rot=(90, 0, 0), bev=.09, parent=parent, n=48); cyl(mat(hub, .4), (x, y - w / 2, z), r * .55, .06, rot=(90, 0, 0), parent=parent); cyl(GRY(), (x, y - w / 2 - .04, z), r * .22, .06, rot=(90, 0, 0), parent=parent)
    for i in range(6): a = i * math.pi / 3; cyl(GRY(), (x + r * .38 * math.cos(a), y - w / 2 - .03, z + r * .38 * math.sin(a)), r * .06, .05, rot=(90, 0, 0), parent=parent, bev=0)
def treads(x, y, z, r, w, parent=None):
    for i in range(18): a = i * math.pi / 9; box(BLK(), (x + r * math.cos(a), y, z + r * math.sin(a)), (.1, w * .96, .16), rot=(0, -math.degrees(a), 0), bev=.025, parent=parent)
def truck():
    B = BLU(); e = empty((0, 0, 0), (0, 0, 0))
    box(BLK(), (0, 0, .78), (5.2, 1.1, .28), bev=.06)
    box(B, (1.95, 0, 1.75), (1.45, 1.75, 1.7), bev=.2); box(B, (2.75, 0, 1.2), (.6, 1.7, .75), bev=.14); box(GLASS(), (2.66, 0, 2.05), (.12, 1.45, .72), bev=.05); box(GLASS(), (2.05, -.87, 2.05), (.75, .06, .66), bev=.05)
    box(YEL(), (2.05, -.9, 1.32), (.9, .04, .12), bev=.01); box(BLK(), (1.72, -.91, 1.55), (.16, .05, .05), bev=.01); box(WHT(), (3.06, 0, .82), (.16, 1.8, .26), bev=.06)
    for y in (-.62, .62): sph(mat('#fff3b8', .1, coat=1, bump=0, emit=.7), (3.05, y, 1.2), .16, (.5, 1, 1))
    cyl(ORG(), (1.9, 0, 2.7), .12, .2); sph(mat('#ff8a1f', .1, coat=1, bump=0, emit=.6), (1.9, 0, 2.82), .13)
    cyl(STEEL(), (1.12, -.7, 2.1), .07, 1.5)
def bed(front=True):
    Y = YEL()
    pr = [(-2.75, 2.35), (-2.35, 1.0), (.95, 1.0), (1.02, 2.5), (1.35, 2.7), (1.35, 2.82), (.86, 2.62)] 
    if not front:
        box(mat('#d99a08', .4), (-.75, .8, 1.75), (3.6, .12, 1.4), bev=.04); box(Y, (.98, 0, 1.85), (.14, 1.7, 1.6), bev=.05); box(mat('#c98c05', .5), (-.75, 0, 1.0), (3.4, 1.6, .15), bev=.03)
    else:
        prism(Y, [(-2.8, 2.45), (-2.4, .95), (1.02, .95), (1.02, 2.45)], .14, (0, -.88, 0), bev=.05)
        for i in range(5): box(mat('#f0ab08', .35, coat=.3, bump=.03), (-1.95 + i * .65, -.98, 1.68), (.16, .1, 1.36), bev=.04)
        box(mat('#f0ab08', .35, coat=.3), (-.9, -.98, 2.4), (3.86, .16, .16), bev=.06); prism(Y, [(.9, 2.35), (1.05, 2.35), (1.75, 2.78), (1.75, 2.9), (.9, 2.6)], 1.8, (0, 0, 0), bev=.03)
F = (-3.1, 3.4, -.5, 3.3)
reg('truck_back', lambda: (truck(), bed(False)), F); reg('truck_front', lambda: bed(True), F)
reg('truck_wheel', lambda: (wheel(0, 0, .62, .6, .5), treads(0, 0, .62, .6, .5)), (-.8, .8, -.1, 1.35), elev=.02)
reg('truck_load', lambda: blob(mat('#e9bd72', .95, bump=.4, scale=9, var=.08), (0, 0, 0), 1, 4, .2, 1.6, sc=(1.62, .7, .95)), (-1.8, 1.8, -.2, 1.3))
# ================= Tiere
def mole(helmet=True, happy=False):
    F = mat('#7a5a4a', .8, bump=.5, scale=14); L = mat('#a98672', .8, bump=.3, scale=14); P = mat('#ff8fa0', .3, coat=.6, bump=0)
    sph(F, (0, 0, .55), .56, (1, .85, 1.25)); sph(L, (.03, -.24, .42), .4, (.9, .7, 1.1)); sph(P, (.06, -.6, .84), .14, (1.1, .9, .85)); sph(L, (.05, -.42, .76), .23, (1.25, .8, .75))
    eyes(.05, -.4, 1.02, .1, .2)
    for s in (-1, 1):
        e = empty((s * .52, -.32, .5), (0, s * -25, s * 20)); sph(P, (0, 0, 0), .17, (1, .6, 1.15), parent=e)
        for j in (-1, 0, 1): cyl(WHT(), (j * .08, -.05, .19), .03, .12, r2=.008, parent=e)
    for x in (-.04, .1): box(WHT(), (x + .02, -.58, .62), (.09, .05, .13), bev=.02)
    if helmet: e = empty((0, .06, 1.2), (-6, 0, -62), .46); helm(mat('#ff6a14', .25, coat=.8, bump=0), e)
reg('mole', mole, (-.85, .85, -.15, 1.75))
@asset(-1.05, 1.05, -.4, .7)
def molehill():
    m = mat('#7b4d2c', .95, bump=.7, scale=8, var=.15); blob(m, (0, 0, .06), .8, 3, .15, 3, sc=(1.05, .8, .5))
    for i in range(14): r = R(i); a = r.uniform(0, 6.28); rock(m, (.85 * math.cos(a), .62 * math.sin(a), .06), r.uniform(.06, .14), i)
def hog(f):
    B = mat('#7a5230', .7, bump=.3); L = mat('#eec7a0', .7, bump=.2, sss=.1); S = mat('#5a3a22', .55, bump=.1); T = mat('#caa071', .5)
    sph(B, (-.1, 0, .5), .5, (1.15, .9, .9)); sph(L, (.42, -.02, .4), .3, (1.15, .9, .95)); cyl(L, (.72, -.02, .37), .16, .28, r2=.06, rot=(0, 90, 0), bev=.04); sph(EYE(), (.89, -.02, .4), .085)
    r = R(2)
    for i in range(210):
        u, v = r.random(), r.random(); th = 2 * math.pi * u; ph = math.acos(1 - 1.25 * v); d = Vector((math.sin(ph) * math.cos(th), math.sin(ph) * math.sin(th), math.cos(ph)))
        if d.x > .62 or d.z < -.2: continue
        d = (d + Vector((-.45, 0, .12))).normalized() * .5 + d * .5; d.normalize(); p = Vector((-.1 + d.x * .56, d.y * .43, .5 + d.z * .43)); q = d.to_track_quat('Z', 'Y').to_euler()
        c = cyl(S if i % 4 else T, p + d * .1, .05, .32, r2=.006, bev=0, n=8); c.rotation_euler = q
    for s, y in ((-1, -.26), (1, .2)): sph(WHT(), (.5 + .02 * s, y - .03, .52), .085, (.8, .6, 1.1)) if s < 0 else 0
    sph(EYE(), (.53, -.32, .52), .06, (.8, .6, 1.1)); sph(mat('#ffffff', .2, emit=1, bump=0), (.55, -.36, .55), .018); sph(L, (.2, -.36, .62), .1, (1, .5, 1.1))
    o = .1 if f else -.1
    for x, y, k in ((-.4, -.25, 1), (.25, -.25, -1), (-.3, .2, -1), (.35, .2, 1)): sph(L, (x + o * k, y, .08 + (.05 if o * k > 0 else 0)), .11, (1.25, 1, .8))
for f in (0, 1): reg(f'hog{f}', lambda f=f: hog(f), (-1.0, 1.1, -.15, 1.35))
@asset(-.75, .75, -.1, 1.4)
def hogball():
    S = mat('#5a3a22', .55, bump=.1); T = mat('#caa071', .5); sph(mat('#7a5230', .7), (0, 0, .62), .46); r = R(4)
    for i in range(230):
        d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized(); c = cyl(S if i % 4 else T, Vector((0, 0, .62)) + d * .55, .05, .28, r2=.006, bev=0, n=8); c.rotation_euler = (d + Vector((d.z, 0, -d.x)) * .35).to_track_quat('Z', 'Y').to_euler()
def bee(f):
    Y = mat('#ffc61a', .55, bump=.35, scale=16); K = mat('#2b2523', .6, bump=.35, scale=16); e = empty((0, 0, .6), (0, 0, 14))
    sph(Y, (0, 0, 0), .46, (1.2, .95, .95), parent=e)
    for x, r in ((-.12, .445), (-.38, .33)): torus(K, (x, 0, 0), r - .06, .085, rot=(0, 90, 0), parent=e, sc=(.95, .95, .8))
    cyl(K, (-.6, 0, -.02), .07, .16, r2=.01, rot=(0, -90, 0), parent=e); eyes(.3, -.33, .1, .12, .12, parent=e)
    sph(mat('#ff9a8a', .5), (.36, -.38, -.08), .06, (1, .4, .8), parent=e); tube(K, [(.2, -.4, -.12), (.3, -.43, -.17), (.4, -.38, -.12)], .016, parent=e)
    for y in (-.14, .1): tube(K, [(.32, y, .38), (.42, y, .58), (.55, y, .62)], .022, parent=e); sph(K, (.55, y, .62), .05, parent=e)
    w = mat('#e6f6ff', .1, coat=1, bump=0, alpha=.72)
    for y, s in ((-.2, 1), (.18, 1)): 
        o = sph(w, (-.12, y, .5 if f else .4), .3, (.75, .12, 1.15), rot=((-38 if y < 0 else 30) + (0 if f else (-45 if y < 0 else 45)), -28, 0), parent=e)
for f in (0, 1): reg(f'bee{f}', lambda f=f: bee(f), (-.85, .85, -.05, 1.5))
def peng(f):
    K = mat('#33415c', .55, bump=.2, scale=12); W = mat('#f7f7f2', .55, bump=.15); O = mat('#ff9a1f', .4); t = 7 if f else -7; e = empty((0, 0, 0), (0, t, 0))
    sph(K, (0, 0, .66), .5, (.95, .88, 1.28), parent=e); sph(W, (.1, -.16, .56), .42, (.88, .75, 1.2), parent=e); sph(W, (.14, -.22, .95), .3, (1, .75, .8), parent=e); eyes(.16, -.42, 1.03, .085, .14, parent=e)
    cyl(O, (.22, -.55, .9), .1, .24, r2=.015, rot=(78, 0, 25), bev=.02, parent=e)
    for s in (-1, 1): sph(K, (s * .5, -.02, .62), .3, (.28, .55, 1.1), rot=(0, s * (-26 if f else -14), 0), parent=e); sph(O, (s * .2 + .06, -.2, .06 + (.09 if (s > 0) == bool(f) else 0)), .15, (1, 1.4, .45))
    torus(RED(), (.02, -.03, .76), .37, .085, parent=e, sc=(1, .93, 1)); box(RED(), (-.2, -.42, .6), (.16, .07, .34), rot=(0, 12, 0), parent=e)
for f in (0, 1): reg(f'peng{f}', lambda f=f: peng(f), (-.85, .85, -.15, 1.6))
@asset(-.85, .85, -.1, 1.6)
def snowball():
    blob(SNOW(), (0, 0, .72), .72, 5, .06, 4)
    for i in range(9): r = R(i); d = Vector((r.gauss(0, 1), -abs(r.gauss(0, 1)) - .3, r.gauss(0, 1))).normalized(); rock(mat('#c4d7ee', .7), Vector((0, 0, .72)) + d * .68, .12, i, (1, 1, .6))
@asset(-.85, .85, -.1, 1.6)
def rollrock(): rock(mat('#b5663f', .8, bump=.5, scale=5, var=.14), (0, 0, .72), .8, 21); [rock(mat('#8a4529', .85), Vector((0, 0, .72)) + Vector((math.cos(a) * .4, -.62, math.sin(a) * .4)), .13, i, (1, .5, 1)) for i, a in enumerate((.4, 2, 3.4, 4.8))]
if __name__ == '__main__':
    import decor
    decor.reg_all(A, reg)
    import v2; v2.reg_all(A, reg)
    i, n = int(sys.argv[1]), int(sys.argv[2]); names = sys.argv[3:]; L = [k for k in A if not names or any(k == x or (x.endswith('*') and k.startswith(x[:-1])) for x in names)]
    L = [k for k in L if os.environ.get('FORCE') or not os.path.exists(f'{OUT}/{k}.png')]
    for k in L[i::n]:
        f, fr, kw = A[k]; reset(); import inspect; scene(**kw.get('sc', {})); f(); shot(k, *fr, px=kw.get('px', PX), spp=kw.get('spp', 32), elev=kw.get('elev', ELEV)); print('OK', k, flush=True)
