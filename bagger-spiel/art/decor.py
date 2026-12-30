"""Deko-Objekte und Hintergrund-Landschaften"""
from bl import *
import assets as a_
from assets import *
def tree(p, s=1, m=None):
    L = [LEAF(), LEAF2(), mat('#3f9640', .6, bump=.5, scale=5, var=.14)]; r = R(s); tube(BARK(), [(0, 0, 0), (.05, 0, .7), (0, 0, 1.6)], .19, p, [1.3, .85, .8]); tube(BARK(), [(0, 0, 1), (.4, -.1, 1.5), (.55, 0, 1.9)], .09, p)
    for i in range(7): a = i * 2.4; blob(L[i % 3 if s % 2 else (i + 1) % 3], (.62 * math.cos(a) * (i > 0), .5 * math.sin(a) * (i > 0), 2.35 + .32 * math.sin(i * 1.7) + (.55 if i == 0 else 0)), .82 if i == 0 else r.uniform(.52, .72), i + s, .14, 2.6, parent=p)
def apple(p):
    tree(p, 2)
    for i in range(9): r = R(i + 3); a = r.uniform(-2.7, -.4); sph(RED(), (.95 * math.cos(a), .95 * math.sin(a), 2.45 + r.uniform(-.55, .6)), .1, parent=p)
def poplar(p): cyl(BARK(), (0, 0, .4), .13, .9, parent=p); blob(LEAF(), (0, 0, 2.1), .72, 4, .12, 3, sc=(1, 1, 2.1), parent=p)
def pine(p, snow=False):
    cyl(BARK(), (0, 0, .3), .16, .7, parent=p)
    for i, (z, r, h) in enumerate(((.95, 1.0, 1.1), (1.6, .8, 1.0), (2.2, .6, .9), (2.75, .4, .8))):
        def f(bm, r=r, h=h, i=i, k=0):
            N = 44; t = bm.verts.new((0, 0, h * .62)); rings = []
            for j in range(1, 7):
                u = j / 6; rings.append([bm.verts.new((math.cos(2 * math.pi * q / N) * r * u * (1 + .1 * u * math.sin(9 * 2 * math.pi * q / N + i)), math.sin(2 * math.pi * q / N) * r * u * (1 + .1 * u * math.sin(9 * 2 * math.pi * q / N + i)), h * .62 - h * u ** .85 + k * (1 - u))) for q in range(N)])
            for q in range(N): bm.faces.new((t, rings[0][q], rings[0][(q + 1) % N]))
            for j in range(5):
                for q in range(N): bm.faces.new((rings[j][q], rings[j + 1][q], rings[j + 1][(q + 1) % N], rings[j][(q + 1) % N]))
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        o = add(bm_mesh(f), PINE(), (0, 0, z), parent=p); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .07
        if snow: o = add(bm_mesh(lambda bm: f(bm, r * .8, h * .8, i, .02)), SNOW(), (0, 0, z + .1), parent=p); so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = -.06
def bush(p, m=None, berries=True):
    for i, (x, y, r) in enumerate(((0, 0, .5), (-.5, .05, .38), (.5, 0, .4), (.2, -.3, .32), (-.25, -.28, .3))): blob(m or [LEAF(), LEAF2()][i % 2], (x, y, r * .7), r, i, .15, 3, parent=p)
    if berries and not m:
        for i in range(8): r = R(i); sph(RED(), (r.uniform(-.7, .7), -.42 - r.uniform(0, .12), r.uniform(.15, .55)), .055, parent=p)
def flowers(p, c='#ff6fae', n=5):
    for i in range(n):
        r = R(i * 3 + len(c) + ord(c[2])); x, y, h = (i - n / 2 + .5) * .26, r.uniform(-.2, .2), r.uniform(.35, .75); tube(GRASS(), [(x, y, 0), (x + .04, y, h * .5), (x, y, h)], .025, p)
        e = empty((x, y, h), (62, r.uniform(-20, 20), 0), parent=p)
        for k in range(6): a = k * math.pi / 3; sph(mat(c, .5, bump=.03), (.11 * math.cos(a), .11 * math.sin(a), 0), .075, (1, 1, .4), parent=e, n=16)
        sph(mat('#ffc21a', .5), (0, 0, .03), .065, parent=e, n=16); sph(GRASS(), (x + .1, y, h * .3), .1, (1, .4, .3), rot=(0, -35, 0), parent=p, n=16)
def shroom(p):
    for x, y, s in ((0, 0, 1), (.38, -.1, .6)):
        e = empty((x, y, 0), sc=s, parent=p); cyl(mat('#f7ecd8', .6), (0, 0, .2), .12, .42, r2=.09, parent=e); o = sph(RED(), (0, 0, .4), .34, (1, 1, .75), parent=e)
        for i in range(8): a = i * .8; k = .55 + .3 * (i % 2); d = Vector((math.sin(k) * math.cos(a), math.sin(k) * math.sin(a), math.cos(k))); sph(WHT(), (d.x * .335, d.y * .335, .4 + d.z * .25), .055, (1, 1, .6), parent=e, n=12)
def fence(p):
    for x in (-1, 0, 1): box(WOOD(), (x, 0, .45), (.16, .14, .95), rot=(0, (x * 3), 0), parent=p, bev=.04)
    for z in (.35, .68): box(WOOD2(), (0, -.09, z), (2.5, .07, .14), rot=(0, 1.5 if z < .5 else -1, 0), parent=p, bev=.03)
def cow(p):
    W = WHT(); K = mat('#2d2a2a', .6); P = mat('#ffb3a8', .5); sph(W, (0, 0, .95), .55, (1.45, .85, .9), parent=p)
    for x, y, r in ((-.3, -.38, .26), (.35, -.36, .2), (0, .1, .3)): sph(K, (x, y, 1.05 if y < 0 else 1.25), r, (1, .5, .9), parent=p)
    for x in (-.5, .45):
        for y in (-.25, .25): cyl(W, (x, y, .32), .12, .65, parent=p); cyl(K, (x, y, .07), .125, .14, parent=p)
    sph(W, (.95, -.1, 1.35), .32, (1.1, .9, 1), parent=p); sph(P, (1.22, -.14, 1.24), .2, (.9, 1.1, .8), parent=p); sph(K, (.8, -.3, 1.45), .13, (1.4, .5, 1), rot=(0, 30, 0), parent=p); 
    for y in (-.28, .06): sph(EYE(), (1.12, y, 1.47), .055, parent=p); cyl(mat('#e8d9b8', .5), (.88, y, 1.68), .05, .16, r2=.02, parent=p)
def barn(p):
    B = mat('#c23a2c', .6, bump=.15, var=.06); prism(B, [(-1.6, 0), (1.6, 0), (1.6, 1.7), (0, 2.9), (-1.6, 1.7)], 3, parent=p, bev=.05)
    for s in (-1, 1): box(mat('#6b4a3a', .7, bump=.3), (s * .86, 0, 2.38), (2.25, 3.4, .16), rot=(0, s * 37, 0), parent=p)
    box(WHT(), (0, -1.52, .7), (1.3, .06, 1.42), parent=p, bev=.02); box(B, (0, -1.56, .68), (1.12, .06, 1.25), parent=p, bev=.02); box(WHT(), (0, -1.6, .68), (.09, .05, 1.6), rot=(0, 41, 0), parent=p, bev=.01); box(WHT(), (0, -1.6, .68), (.09, .05, 1.6), rot=(0, -41, 0), parent=p, bev=.01); cyl(WHT(), (0, -1.53, 2.1), .3, .08, rot=(90, 0, 0), parent=p)
def windmill(p):
    cyl(WHT(), (0, 0, 1.6), .85, 3.2, r2=.55, parent=p); cyl(mat('#b5452f', .6), (0, 0, 3.55), .68, .8, r2=.08, parent=p); box(WOOD2(), (0, -.8, .5), (.45, .15, .9), parent=p); e = empty((0, -.72, 3.2), (0, 20, 0), parent=p)
    for i in range(4): f = empty((0, 0, 0), (0, 90 * i, 0), parent=e); box(WOOD2(), (0, 0, .95), (.09, .07, 1.9), parent=f, bev=.01); box(mat('#f1e4c8', .6), (.2, 0, 1.15), (.36, .04, 1.3), parent=f, bev=.01)
def crane(p, h=9, col='#ffb81c'):
    Y = mat(col, .4, bump=0); box(GRY(), (0, 0, .15), (1.6, 1.4, .3), parent=p)
    for x in (-.28, .28):
        for y in (-.28, .28): box(Y, (x, y, h / 2), (.1, .1, h), parent=p, bev=.02)
    n = int(h / .6)
    for i in range(n): box(Y, (0, -.28, .3 + i * .6 + .3), (.07, .05, .82), rot=(0, 43 * (-1) ** i, 0), parent=p, bev=.01); box(Y, (0, -.28, .3 + i * .6), (.56, .05, .06), parent=p, bev=.01)
    box(Y, (.35, -.1, h + .35), (.8, .8, .75), parent=p, bev=.08); box(GLASS(), (.42, -.52, h + .42), (.55, .05, .4), parent=p, bev=.02)
    J = h * .62
    for z in (h + .85, h + 1.3): box(Y, (J / 2 - .8, 0, z), (J + 1.8, .09, .09), parent=p, bev=.02)
    for i in range(int((J + 1.6) / .5)): box(Y, (-1.6 + i * .5 + .25, 0, h + 1.07), (.06, .05, .66), rot=(0, 48 * (-1) ** i, 0), parent=p, bev=.01)
    box(GRY(), (-1.4, 0, h + .75), (.8, .7, .7), parent=p, bev=.06); prism(Y, [(-.18, 0), (.18, 0), (.03, 1.1), (-.03, 1.1)], .12, (0, 0, h + 1.3), parent=p, bev=.01); tube(BLK(), [(0, 0, h + 2.35), (J * .55, 0, h + 1.35)], .02, p); tube(BLK(), [(0, 0, h + 2.35), (-1.5, 0, h + 1.35)], .02, p)
    hx = J * .72; tube(BLK(), [(hx, 0, h + .8), (hx, 0, h * .55)], .02, p); torus(GRY(), (hx, 0, h * .55 - .12), .12, .04, rot=(90, 0, 0), parent=p)
def dixi(p):
    B = mat('#2f86d8', .4, bump=.04, coat=.2); box(B, (0, 0, 1.0), (1.05, 1.05, 1.95), parent=p, bev=.07); box(WHT(), (0, 0, 2.03), (1.15, 1.15, .2), parent=p, bev=.09); box(mat('#4a9ce8', .4), (0, -.55, .95), (.8, .05, 1.65), parent=p, bev=.02); cyl(WHT(), (0, -.59, 1.42), .16, .04, rot=(90, 0, 0), parent=p); cyl(mat('#2f86d8', .4), (0, -.62, 1.42), .07, .04, rot=(90, 0, 0), parent=p); box(BLK(), (.3, -.6, .9), (.06, .06, .2), parent=p, bev=.01); cyl(GRY(), (.35, .3, 2.2), .06, .5, parent=p)
def barrier(p):
    for x in (-.85, .85): box(GRY(), (x, 0, .45), (.09, .09, .9), parent=p, bev=.02); box(GRY(), (x, 0, .05), (.12, .7, .1), parent=p, bev=.03); sph(mat('#ffa31a', .15, coat=1, bump=0, emit=.7), (x, 0, 1.02), .12, parent=p)
    box(WHT(), (0, -.06, .72), (2.2, .07, .3), parent=p, bev=.02); 
    for i in range(5): prism(RED(), [(-.16, -.15), (.06, -.15), (.16, .15), (-.06, .15)], .03, (-.88 + i * .44, -.105, .72), parent=p, bev=.004)
def pipes(p):
    for i, (x, z) in enumerate(((-.62, .32), (0, .32), (.62, .32), (-.31, .86), (.31, .86), (0, 1.4))): c = mat(['#ff7a2b', '#ff9148'][i % 2], .4, coat=.2); cyl(c, (x, 0, z), .3, 1.6, rot=(78, 0, 14), parent=p); cyl(mat('#40241a', .9), (x + .19, -.78, z + .17 - .32 + .0), .23, .06, rot=(78, 0, 14), parent=p) if 0 else 0
def mixer(p):
    B = RED(); box(BLK(), (0, 0, .62), (3.8, 1, .25), parent=p); box(B, (1.5, 0, 1.35), (1.0, 1.35, 1.4), parent=p, bev=.18); box(GLASS(), (1.62, -.68, 1.6), (.6, .05, .5), parent=p, bev=.02); box(GLASS(), (2.0, 0, 1.6), (.06, 1.1, .55), parent=p, bev=.02)
    e = empty((-.5, 0, 1.75), (0, -14, 0), parent=p); cyl(WHT(), (.1, 0, 0), .85, 1.1, rot=(0, 90, 0), parent=e, bev=.2); cyl(WHT(), (-.95, 0, 0), .45, 1.0, r2=.85, rot=(0, 90, 0), parent=e, bev=.02); cyl(WHT(), (.9, 0, 0), .85, .6, r2=.5, rot=(0, 90, 0), parent=e, bev=.02)
    for x in (-.55, 0, .5): torus(BLU(), (x, 0, 0), .84 - (.16 if x < -.5 else 0), .07, rot=(0, 72, 0), parent=e)
    for x in (-1.3, -.5, 1.4): wheel(x, -.55, .42, .42, .3, parent=p, hub='#e8e8e8'); wheel(x, .55, .42, .42, .3, parent=p, hub='#e8e8e8')
def bigdig(p, c='#ffb81c'):
    Y = mat(c, .4, coat=.2, bump=.03)
    for y in (-.7, .7):
        box(BLK(), (0, y, .42), (3, .55, .8), parent=p, bev=.38, seg=8)
        for x in (-1.05, -.5, 0, .5, 1.05): cyl(GRY(), (x, y - .29, .4), .2, .06, rot=(90, 0, 0), parent=p)
    box(BLK(), (0, 0, .95), (1.3, 1.2, .3), parent=p); box(Y, (-.35, 0, 1.6), (2.5, 1.6, 1.0), parent=p, bev=.15); box(Y, (.35, -.35, 2.35), (1.1, .9, 1.3), parent=p, bev=.12); box(GLASS(), (.4, -.82, 2.45), (.8, .05, .8), parent=p, bev=.03); box(GLASS(), (.91, -.35, 2.45), (.05, .7, .8), parent=p, bev=.03)
    prism(Y, [(.6, 1.5), (1.0, 1.4), (2.4, 3.5), (3.6, 3.7), (3.6, 4.0), (2.2, 3.95)], .36, (0, .35, 0), parent=p); prism(Y, [(3.3, 4.1), (3.75, 4.0), (4.1, 2.0), (3.85, 1.95)], .3, (0, .35, 0), parent=p); prism(BLK(), [(3.7, 2.1), (4.3, 2.0), (4.35, 1.2), (3.8, .9), (3.4, 1.3), (3.8, 1.5)], .8, (0, .35, 0), parent=p)
def rohbau(p):
    C = mat('#c9c6bf', .8, bump=.3, var=.06); Br = mat('#c4603f', .8, bump=.3, var=.1)
    for z in (0, 2.2, 4.4): box(C, (0, 0, z + .1), (6.4, 3.4, .22), parent=p, bev=.03)
    for z in (0, 2.2):
        for x in (-3, -1, 1, 3): box(C, (x, -1.5, z + 1.15), (.3, .3, 2), parent=p, bev=.03); box(C, (x, 1.5, z + 1.15), (.3, .3, 2), parent=p, bev=.03)
    box(Br, (-2, -1.4, 1.2), (1.8, .25, 2), parent=p, bev=.03); box(Br, (2, -1.4, .8), (1.8, .25, 1.2), parent=p, bev=.03); box(Br, (0, 1.4, 1.2), (5.8, .2, 2), parent=p); box(Br, (2, -1.4, 3.2), (1.8, .25, 1.7), parent=p, bev=.03)
    for i in range(5): cyl(mat('#8a4a30', .6), (-2.8 + i * 1.4, 0, 4.9), .05, 1, parent=p)
    for x in (-3.5, -1.2, 1.2, 3.5): cyl(STEEL(), (x, -2.2, 2.6), .06, 5.4, parent=p)
    for z in (1.9, 4.1): box(WOOD(), (0, -2.05, z), (7.2, .6, .1), parent=p, bev=.02); cyl(STEEL(), (0, -2.25, z + .7), .05, 7.2, rot=(0, 90, 0), parent=p)
def house(p, c='#f2d9a8', roof='#c4502f', w=1.6, h=1.5, snow=False, lit=False):
    prism(mat(c, .7, bump=.1), [(-w / 2, 0), (w / 2, 0), (w / 2, h), (0, h + w * .5), (-w / 2, h)], 1.6, parent=p, bev=.04)
    for s in (-1, 1): 
        a = 45; box(mat(roof, .7, bump=.3), (s * w * .28, 0, h + w * .25), (w * .84, 2, .12), rot=(0, s * a, 0), parent=p)
        if snow: box(SNOW(), (s * w * .29, 0, h + w * .25 + .13), (w * .84, 2.05, .2), rot=(0, s * a, 0), parent=p, bev=.09)
    W = mat('#ffd36b', .3, emit=1.4, bump=0) if lit else GLASS(); box(WOOD2(), (0, -.82, .4), (.4, .06, .8), parent=p, bev=.02)
    for x in (-w * .3, w * .3): box(WHT(), (x, -.8, h * .62), (.4, .06, .44), parent=p, bev=.02); box(W, (x, -.84, h * .62), (.3, .04, .34), parent=p, bev=.01)
    box(mat('#9a4a34', .8), (w * .28, .3, h + w * .52), (.24, .24, .6), parent=p, bev=.03)
def tower(p, c, w, h, k=0):
    m = mat(c, .6, bump=.03); box(m, (0, 0, h / 2), (w, w * .8, h), parent=p, bev=.06); g = mat('#dff1fb', .3, bump=0); n = max(2, int(w / .5))
    for z in range(int(h / .62) - 1):
        for i in range(n): box(g, ((i - (n - 1) / 2) * w / n, -w * .4 - .01, .6 + z * .62), (w / n * .55, .04, .34), parent=p, bev=.01)
def cactus(p):
    G = mat('#4f9a4a', .6, bump=.2, scale=9); tube(G, [(0, 0, 0), (0, 0, 1), (0, 0, 2)], .24, p, [1, 1, .95]); sph(G, (0, 0, 2), .23, parent=p); tube(G, [(0, 0, .8), (.55, 0, .8), (.6, 0, 1.0), (.6, 0, 1.55)], .16, p); sph(G, (.6, 0, 1.55), .155, parent=p); tube(G, [(0, 0, 1.15), (-.5, 0, 1.15), (-.55, 0, 1.3), (-.55, 0, 1.75)], .14, p); sph(G, (-.55, 0, 1.75), .135, parent=p); sph(mat('#ff5f9a', .5), (0, 0, 2.25), .11, (1, 1, .7), parent=p)
def cart(p):
    M = mat('#6e7885', .45, metal=.4, bump=.12); prism(M, [(-.75, 1.15), (-.55, .35), (.55, .35), (.75, 1.15)], 1.0, parent=p, bev=.05); box(mat('#4d5560', .5), (0, 0, 1.14), (1.62, 1.12, .12), parent=p, bev=.04); 
    for i in range(12): r = R(i); rock(mat(['#ffb81c', '#c26a3e', '#9a9ea6'][i % 3], .5, bump=.2), (r.uniform(-.55, .55), r.uniform(-.35, .35), 1.2 + r.uniform(0, .15)), r.uniform(.17, .28), i, parent=p)
    for x in (-.42, .42): cyl(BLK(), (x, -.5, .22), .22, .12, rot=(90, 0, 0), parent=p); cyl(GRY(), (x, -.57, .22), .09, .06, rot=(90, 0, 0), parent=p)
def pillar(p, s=1):
    r = R(s); z = 0; cs = ['#d98a55', '#c26a3e', '#a9522f', '#cf7c4b', '#b86140']
    for i in range(6): h = r.uniform(.4, .75); w = (1.5 - i * .14) * r.uniform(.85, 1.1); rock(mat(cs[(i + s) % 5], .85, bump=.5, scale=5, var=.12), (r.uniform(-.12, .12), 0, z + h / 2), 1, i + s * 9, (w * .8, w * .6, h * .72), parent=p); z += h * .9
def snowman(p):
    for z, r in ((.5, .56), (1.25, .42), (1.85, .31)): blob(SNOW(), (0, 0, z), r, int(z * 9), .04, 3, parent=p)
    for x in (-.11, .13): sph(EYE(), (x, -.29, 1.94), .045, parent=p)
    cyl(ORG(), (.03, -.42, 1.84), .06, .34, r2=.01, rot=(95, 0, 8), parent=p); torus(RED(), (0, 0, 1.56), .29, .09, parent=p); box(RED(), (.2, -.34, 1.33), (.15, .07, .42), rot=(0, -10, 0), parent=p); cyl(BLK(), (0, 0, 2.15), .36, .05, parent=p); cyl(BLK(), (0, 0, 2.35), .24, .4, parent=p); torus(RED(), (0, 0, 2.21), .235, .035, parent=p)
    for z in (.5, .75, 1.2): sph(BLK(), (0, -.55 if z < 1 else -.41, z), .05, parent=p)
    for s in (-1, 1): tube(BARK(), [(s * .35, 0, 1.3), (s * .7, 0, 1.5), (s * .95, 0, 1.75)], .035, p); tube(BARK(), [(s * .8, 0, 1.58), (s * .98, 0, 1.55)], .025, p)
def igloo(p):
    I = mat('#cfe3f5', .5, bump=.1); o = sph(I, (0, 0, 0), 1.3, (1, 1, .95), parent=p); g = mat('#a7c4de', .6)
    for z in (.35, .7, 1.0): torus(g, (0, 0, z), 1.3 * math.sqrt(1 - (z / 1.24) ** 2), .02, parent=p)
    cyl(I, (.35, -1.15, .25), .52, .8, rot=(90, 0, 15), parent=p); cyl(mat('#33506e', .9), (.24, -1.57, .24), .36, .05, rot=(90, 0, 15), parent=p)
def lantern(p): cyl(BLK(), (0, 0, .9), .06, 1.8, parent=p); cyl(BLK(), (0, 0, .06), .2, .12, parent=p); box(mat('#ffd36b', .3, emit=2.4, bump=0), (0, 0, 2.0), (.3, .3, .4), parent=p, bev=.05); cyl(BLK(), (0, 0, 2.27), .28, .16, r2=.05, parent=p); sph(SNOW(), (0, 0, 2.36), .2, (1.2, 1.2, .5), parent=p)
def bricks(p):
    box(WOOD(), (0, 0, .08), (1.3, 1, .14), parent=p, bev=.02)
    for z in range(4):
        for i in range(3):
            for j in range(2): box(mat(['#c4603f', '#b5523a', '#d06f4a'][(i + j + z) % 3], .8, bump=.25), (-.4 + i * .4, -.24 + j * .48, .25 + z * .2), (.37, .45, .18), parent=p, bev=.02)
def flood(p):
    for x, y in ((-.4, -.2), (.4, -.2), (0, .4)): tube(BLK(), [(x, y, 0), (0, 0, 1.1)], .045, p)
    cyl(YEL(), (0, 0, 1.8), .05, 1.7, parent=p); box(YEL(), (0, 0, 2.7), (1.2, .1, .1), parent=p, bev=.03)
    for x in (-.4, .4): box(BLK(), (x, -.1, 2.72), (.5, .2, .4), rot=(-12, 0, 0), parent=p); box(mat('#fff4c8', .2, emit=1.6, bump=0), (x, -.21, 2.7), (.4, .03, .3), rot=(-12, 0, 0), parent=p, bev=.01)
def barrel(p):
    c = mat('#2f86d8', .4, coat=.3, bump=.04); cyl(c, (0, 0, .5), .36, 1, parent=p, bev=.05); [torus(c, (0, 0, z), .36, .03, parent=p) for z in (.18, .5, .82)]
def sled(p):
    for y in (-.3, .3): tube(RED(), [(-.7, y, .06), (.5, y, .06), (.85, y, .15), (.8, y, .45)], .045, p); [cyl(RED(), (x, y, .16), .035, .22, parent=p) for x in (-.4, .3)]
    for i in range(3): box(WOOD(), (-.05, -.22 + i * .22, .3), (1.3, .18, .06), parent=p, bev=.02)
def cloud(p, s=1):
    m = mat('#f4f8ff', .9, bump=.12, scale=2.5, sss=.3); r = R(s); n = 7 + s
    for i in range(n): x = (i / (n - 1) - .5) * 3.6; k = 1 - (x / 2.2) ** 2; blob(m, (x, r.uniform(-.3, .3), .25 + .35 * k * r.uniform(.6, 1.3)), .35 + .6 * k * r.uniform(.8, 1.1), i + s * 11, .12, 2, parent=p)
    sph(m, (0, 0, .12), 1, (2.0, .7, .4), parent=p)
D = {'d_tree': (tree, (-1.6, 1.6, -.2, 3.8)), 'd_apple': (apple, (-1.6, 1.6, -.2, 3.8)), 'd_poplar': (poplar, (-1.1, 1.1, -.2, 3.9)), 'd_pine': (pine, (-1.3, 1.3, -.3, 3.7)), 'd_pinesnow': (lambda p: pine(p, True), (-1.3, 1.3, -.3, 3.7)),
     'd_bush': (bush, (-1.1, 1.1, -.25, 1.1)), 'd_bushsnow': (lambda p: (bush(p, PINE(), False), [sph(SNOW(), (x, 0, z), r, (1.1, 1, .55), parent=p) for x, z, r in ((0, .68, .42), (-.5, .45, .3), (.5, .48, .33))]), (-1.1, 1.1, -.25, 1.2)),
     'd_flowA': (lambda p: flowers(p, '#ff6fae'), (-.9, .9, -.15, 1.05)), 'd_flowB': (lambda p: flowers(p, '#ffffff', 4), (-.8, .8, -.15, 1.05)), 'd_flowC': (lambda p: flowers(p, '#6d8bff', 5), (-.9, .9, -.15, 1.05)),
     'd_shroom': (shroom, (-.5, .8, -.15, .85)), 'd_fence': (fence, (-1.4, 1.4, -.15, 1.1)), 'd_cow': (cow, (-1.1, 1.6, -.2, 2.0)), 'd_dixi': (dixi, (-.8, .8, -.25, 2.6)), 'd_barrier': (barrier, (-1.25, 1.25, -.25, 1.25)), 'd_pipes': (pipes, (-1.3, 1.3, -.3, 2.0)),
     'd_mixer': (mixer, (-2.3, 2.4, -.3, 3.0)), 'd_bigdig': (bigdig, (-2.0, 4.6, -.4, 4.4)), 'd_cactus': (cactus, (-.9, 1.0, -.15, 2.5)), 'd_cart': (cart, (-1.0, 1.0, -.25, 1.75)), 'd_pillar': (pillar, (-1.5, 1.5, -.4, 3.9)), 'd_snowman': (snowman, (-1.2, 1.2, -.2, 2.8)),
     'd_igloo': (igloo, (-1.6, 1.6, -.6, 1.7)), 'd_lantern': (lantern, (-.5, .5, -.15, 2.7)), 'd_bricks': (bricks, (-.9, .9, -.25, 1.3)), 'd_flood': (flood, (-.9, .9, -.2, 3.1)), 'd_barrel': (barrel, (-.55, .55, -.2, 1.25)), 'd_sled': (sled, (-1.0, 1.1, -.2, .75)),
     'd_cloud1': (lambda p: cloud(p, 1), (-2.8, 2.8, -.7, 2.0)), 'd_cloud2': (lambda p: cloud(p, 3), (-2.8, 2.8, -.7, 2.0)), 'd_cloud3': (lambda p: cloud(p, 4), (-2.8, 2.8, -.7, 2.0))}
# ---------------- Landschaften
def proto(fn):
    sc = bpy.context.scene.collection; old = set(sc.objects); e = empty(); fn(e); c = bpy.data.collections.new('c')
    for o in [o for o in sc.objects if o not in old]: sc.objects.unlink(o); c.objects.link(o)
    return c
def inst(c, loc, s=1, rz=0):
    o = bpy.data.objects.new('i', None); o.instance_type = 'COLLECTION'; o.instance_collection = c; bpy.context.scene.collection.objects.link(o); o.location = loc; o.scale = (s,) * 3; o.rotation_euler = (0, 0, math.radians(rz)); return o
def land(m, W, D, amps, seed, y0=0, rise=0, ridge=False, step=.25, z0=0):
    r = R(seed); T = [(k, r.uniform(0, 6.28), r.uniform(-.5, .5), r.uniform(.6, 1) * am) for k, am in amps]
    def h(x, y):
        s = 0
        for k, ph, ky, am in T:
            v = math.sin(2 * math.pi * k * x / W + ph + ky * y); s += am * ((1 - abs(v)) * 2 - 1 if ridge else v)
        t = max(0, min(1, (y - y0) / D)); return z0 + s * (.35 + .65 * t) + rise * t
    def f(bm):
        nx = int(2 * W / step); ny = int(D / step); g = [[bm.verts.new((-W / 2 + i * step, y0 + j * step, h(-W / 2 + i * step, y0 + j * step))) for i in range(nx + 1)] for j in range(ny + 1)]
        g.insert(0, [bm.verts.new((v.co.x, y0, -14)) for v in g[0]])
        for j in range(len(g) - 1):
            for i in range(nx): bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
    add(bm_mesh(f), m); return h
def scat(c, h, W, items):
    for x, y, s, rz in items:
        for k in (-W, 0, W):
            if -W * .3 < x + k < W * 1.3: inst(c, (x + k, y, h(x, y) - .05), s, rz)
def rnd_items(seed, n, W, y0, y1, s0, s1): r = R(seed); return [(r.uniform(0, W), r.uniform(y0, y1), r.uniform(s0, s1), r.uniform(0, 360)) for _ in range(n)]
def bg(name):
    th, ly = name; W = 40
    if th == 'g':
        if ly == 'f':
            h0 = land(mat('#8cc45a', .8, bump=.2, scale=1.5, var=.1), W, 8, [(1, .8), (2, .7), (3, .3)], 4, 22, 3, z0=4.6); t = proto(poplar); scat(t, h0, W, rnd_items(1, 26, W, 24, 29, .5, .8)); scat(proto(windmill), h0, W, [(9, 26, 1.1, 0), (31, 27, .9, 10)])
            h = land(mat('#74b548', .8, bump=.2, scale=1.5, var=.1), W, 14, [(1, .9), (2, .6), (3, .3), (5, .12)], 7, 7, 2.4, z0=.6); scat(proto(tree), h, W, rnd_items(3, 26, W, 9, 20, .5, .8)); scat(proto(barn), h, W, [(19, 13, .9, 24)]); scat(proto(lambda p: house(p)), h, W, [(24, 15, 1, -20), (26.6, 14, .9, 15)]); scat(proto(poplar), h, W, rnd_items(8, 10, W, 9, 18, .5, .8))
        else:
            h = land(GRASS(), W, 12, [(1, .5), (2, .7), (3, .35), (5, .15)], 21, 0, 1.6); scat(proto(tree), h, W, rnd_items(12, 9, W, 5, 11, 1.1, 1.5)); scat(proto(apple), h, W, rnd_items(13, 6, W, 4, 10, 1.0, 1.4)); scat(proto(bush), h, W, rnd_items(14, 16, W, 1, 10, .8, 1.3)); scat(proto(fence), h, W, [(5 + i * 2.35, 3.2, 1, 0) for i in range(5)] + [(26 + i * 2.35, 4, 1, 0) for i in range(4)]); scat(proto(cow), h, W, [(9, 5.4, .95, 0), (13.6, 6.6, .9, 170), (29, 6.2, .9, 10)]); scat(proto(lambda p: blk('g', 1)), h, W, [(20, 4.5, .9, 25), (22.3, 5.4, .9, -10)]); scat(proto(lambda p: flowers(p, '#ffffff', 5)), h, W, rnd_items(17, 18, W, .5, 6, 1, 1.4))
    if th == 'b':
        if ly == 'f':
            h = land(mat('#a9bf7c', .8, bump=.2, scale=1.5, var=.08), W, 16, [(1, .4), (2, .5)], 5, 8, 2, z0=.2); r = R(6)
            for i in range(24): c = r.choice(['#e9c9a4', '#c9d6e2', '#e4a58a', '#f0e2c0', '#a9c0d6', '#d9b8c4']); x = i * W / 24 + r.uniform(-.4, .4); y = r.uniform(12, 22); w, hh = r.uniform(1.3, 2.1), r.uniform(2.5, 6.8); scat(proto(lambda p: tower(p, c, w, hh)), h, W, [(x, y, 1, r.uniform(-20, 20))])
            scat(proto(lambda p: crane(p, 9)), h, W, [(7, 11, 1, 0), (27, 11.5, 1.05, 180)]); scat(proto(lambda p: crane(p, 8, '#e3502b')), h, W, [(18, 12, .95, 160), (37, 12, 1, 15)]); scat(proto(tree), h, W, rnd_items(9, 24, W, 8.5, 12, .4, .7))
        else:
            h = land(mat('#d3a35e', .9, bump=.45, scale=4, var=.1), W, 12, [(1, .3), (2, .4), (3, .2), (6, .08)], 23, 0, 1.0); scat(proto(rohbau), h, W, [(8, 7.5, 1, 8), (29, 8, .9, -12)]); scat(proto(bigdig), h, W, [(17, 5.5, 1, 15)]); scat(proto(mixer), h, W, [(35, 4.5, 1, -12)]); scat(proto(dixi), h, W, [(14.2, 6, 1, 20)]); scat(proto(lambda p: pile(1, '#e2b468')), h, W, [(22.5, 5, 2, 0), (25, 6.5, 2.6, 60), (2, 4, 1.7, 100)]); scat(proto(barrier), h, W, [(12 + i * 2.7, 2.2, 1, 0) for i in range(3)] + [(30 + i * 2.7, 2.4, 1, 0) for i in range(2)]); scat(proto(pipes), h, W, [(23.5, 3, .9, 10)]); scat(proto(bricks), h, W, [(4, 3.2, 1, 20), (12.6, 4.4, 1, -10)])
            c_ = proto(lambda p: (box(ORG(), (0, 0, .05), (.7, .7, .1), parent=p), cyl(ORG(), (0, 0, .5), .27, .85, r2=.06, parent=p), cyl(WHT(), (0, 0, .5), .2, .2, r2=.15, parent=p))); scat(c_, h, W, rnd_items(4, 10, W, .8, 3.5, 1, 1))
    if th == 'q':
        if ly == 'f':
            h = land(mat('#d58a58', .9, bump=.4, scale=1.5, var=.1), W, 18, [(1, .5), (2, .5), (3, .3)], 5, 7, 2.4); r = R(12); M = [mat(c, .9, bump=.5, scale=2, var=.1) for c in ('#d47a4b', '#b95c38', '#e09a66', '#a24c30')]
            def mesa(p, s): 
                q = R(s); z = 0; w = q.uniform(2.2, 3.6)
                for i in range(q.randint(4, 6)): hh = q.uniform(.7, 1.3); rock(M[(i + s) % 4], (0, 0, z + hh / 2), 1, i + s * 5, (w * 1.05, w * .75, hh * .78), parent=p, facet=7); z += hh * .86; w *= q.uniform(.86, .97)
            for i in range(11): scat(proto(lambda p, i=i: mesa(p, i + 2)), h, W, [(i * W / 11 + r.uniform(-1, 1), r.uniform(15, 24), r.uniform(.9, 1.35), r.uniform(0, 90))])
            scat(proto(cactus), h, W, rnd_items(4, 14, W, 8, 14, .4, .6))
        else:
            h = land(mat('#d9925c', .9, bump=.45, scale=3, var=.1), W, 12, [(1, .4), (2, .5), (3, .3), (6, .1)], 33, 0, 1.6)
            for i in range(4): scat(proto(lambda p, i=i: pillar(p, i + 1)), h, W, [(3 + i * 10.3, 7 + (i % 2) * 2, 1.5, i * 50), (7 + i * 9.7, 9, 1.1, i * 80)])
            scat(proto(cactus), h, W, rnd_items(6, 9, W, 2, 8, .8, 1.25)); scat(proto(cart), h, W, [(12, 3.4, 1.1, 8), (14.2, 3.3, 1.1, 4)]); scat(proto(lambda p: bigdig(p, '#ff9a1f')), h, W, [(26, 5, 1, 12)]); T = proto(lambda p: (box(WOOD2(), (0, 0, .05), (.25, 1.3, .12), parent=p), box(GRY(), (0, -.42, .16), (.62, .09, .12), parent=p, bev=.02), box(GRY(), (0, .42, .16), (.62, .09, .12), parent=p, bev=.02))); scat(T, h, W, [(8 + i * .6, 3.35, 1, 0) for i in range(16)]); scat(proto(lambda p: rock(mat('#b5663f', .85, bump=.4), (0, 0, .2), .5, 8, parent=p)), h, W, rnd_items(5, 22, W, .6, 9, .5, 1.6))
    if th == 'w':
        if ly == 'f':
            M = mat('#c9d8ec', .8, bump=.4, scale=1.4, var=.06); land(mat('#a9bdd9', .8, bump=.5, scale=1.2, var=.12), W, 12, [(2, 1.3), (3, 1.2), (5, .6), (9, .3)], 9, 20, 3.4, ridge=True, z0=2.6)
            h = land(M, W, 13, [(1, .7), (2, .6), (3, .3)], 14, 7, 2.2, z0=.4); scat(proto(lambda p: pine(p, True)), h, W, rnd_items(3, 46, W, 9, 20, .45, .8)); scat(proto(lambda p: house(p, '#a86a3f', '#7a4a30', snow=True, lit=True)), h, W, [(12, 11, 1.1, 14), (15, 12.5, .9, -18), (30, 12, 1, 5)])
        else:
            h = land(SNOW(), W, 12, [(1, .5), (2, .6), (3, .35), (5, .12)], 41, 0, 1.6); scat(proto(lambda p: pine(p, True)), h, W, rnd_items(31, 18, W, 4, 11, 1.0, 1.6)); scat(proto(pine), h, W, rnd_items(37, 5, W, 6, 11, 1.0, 1.4)); scat(proto(lambda p: house(p, '#a86a3f', '#7a4a30', 2.2, 1.7, True, True)), h, W, [(10, 6, 1.25, 12)]); scat(proto(snowman), h, W, [(14.6, 3.4, 1, -10), (31, 3, 1, 10)]); scat(proto(igloo), h, W, [(24, 4.6, 1.2, 10)]); scat(proto(lantern), h, W, [(6.6, 3, 1, 0), (18, 3, 1, 0), (28.3, 3, 1, 0), (37, 3, 1, 0)]); scat(proto(sled), h, W, [(12.6, 2.5, 1, 15)])
SKY = {'g': dict(), 'b': dict(key='#fff0d0', sun=3.1), 'q': dict(key='#ffc890', sun=3.3, amb='#e8b8c8', ambs=.6, sunrot=(58, 8, -48)), 'w': dict(key='#ffd9c0', sun=2.0, amb='#8fa8e8', ambs=.75, sunrot=(60, 0, -45))}
def reg_all(A, reg):
    for k, (f, fr) in D.items(): reg(k, lambda f=f: f(empty()), fr)
    for th in 'gbqw':
        for ly in 'fm': reg(f'bg_{th}{ly}', lambda th=th, ly=ly: bg(th + ly), (0, 40, -2.2, 11.8) if ly == 'm' else (0, 40, 0, 16), px=51.2, spp=20, sc=SKY[th])
