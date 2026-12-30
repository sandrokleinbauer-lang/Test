"""Neue Objekte fuer Version 2: Paket, Bloecke, Mutations-Kanister, Anbauteile, Gegner, Bosse."""
from bl import *
import assets as Q
TTF = os.environ.get('TTF', '/tmp/titan.ttf')
def text(m, s, loc, size, rot=(90, 0, 0), depth=.04, parent=None, bev=.008):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.extrude = depth; c.bevel_depth = bev; c.align_x = 'CENTER'; c.align_y = 'CENTER'
    if os.path.exists(TTF): c.font = bpy.data.fonts.load(TTF, check_existing=True)
    o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; o.parent = parent; return o
def tri(cx, cz, r, a=0): return [(cx + r * math.cos(math.radians(a + k * 120)), cz + r * math.sin(math.radians(a + k * 120))) for k in range(3)]
def paket():
    W = Q.WOOD(); F = mat('#a86c34', .6, bump=.3, scale=4, var=.1); R = mat('#e3322b', .3, coat=.6, bump=.02)
    box(W, (0, 0, .95), (1.9, 1.5, 1.86), bev=.04)
    for z in (.1, 1.8): box(F, (0, -.76, z), (1.98, .1, .22), bev=.03); box(F, (0, .76, z), (1.98, .1, .22), bev=.03)
    for x in (-.89, .89): box(F, (x, -.77, .95), (.2, .1, 1.9), bev=.03); box(F, (x, 0, 1.88), (.2, 1.5, .1), bev=.03)
    box(R, (0, -.80, .95), (.34, .06, 1.95), bev=.02); box(R, (0, 0, 1.92), (.34, 1.6, .06), bev=.02); box(R, (0, -.815, 1.0), (1.95, .05, .30), bev=.02)
    for s in (-1, 1): o = torus(R, (s * .30, -.35, 2.13), .23, .10, (70, 0, s * 12), sc=(1.25, .8, 1)); 
    sph(R, (0, -.38, 2.08), .16)
    text(mat('#26272d', .7, bump=0), '!', (-.5, -.80, 1.42), .55); text(mat('#26272d', .7, bump=0), '!', (.5, -.80, 1.42), .55)
def qblk(k):
    m = {'q': mat('#ffb400', .28, coat=.6, bump=.02), 'u': mat('#9c8b78', .8, bump=.2), 'm': mat('#8a3fe0', .28, coat=.6, bump=.02)}[k]; box(m, (0, 0, .5), (.96, .9, .96), bev=.13, seg=5); d = mat('#c97f00', .4) if k == 'q' else mat('#6d5f50', .8) if k == 'u' else mat('#5a22a0', .4)
    for x in (-.35, .35):
        for z in (.15, .85): sph(d, (x, -.45, z), .05, (1, .5, 1))
    if k != 'u': text(mat('#ffffff', .3, emit=.25, bump=0), '?', (0, -.46, .49), .82, depth=.05)
def ziegel():
    M = mat('#e9d3bd', .9, bump=.3); box(M, (0, 0, .5), (.96, .86, .96), bev=.03); r = random.Random(4)
    for i in range(3):
        for j in range(-1, 2):
            x = j * .5 + (.25 if i % 2 else 0); a, b = max(-.48, x - .235), min(.48, x + .235)
            if b - a > .06: box(mat(['#d2553a', '#c94a32', '#dc6445'][r.randrange(3)], .7, bump=.35, scale=6, var=.08), ((a + b) / 2, 0, .17 + i * .32), (b - a, .94, .28), bev=.035)
def can(col, em):
    Q.studio(); m = mat(col, .22, coat=.9, bump=.0); g = mat('#e9eef5', .25, metal=.5, bump=0); e = empty((0, 0, 0), (0, 0, -18))
    box(m, (0, 0, .46), (.74, .42, .84), bev=.10, parent=e, seg=5); box(m, (0, 0, .93), (.66, .34, .08), bev=.03, parent=e); torus(g, (.08, 0, 1.0), .14, .045, (90, 0, 0), parent=e); cyl(g, (-.24, 0, 1.02), .09, .18, parent=e)
    w = mat('#ffffff', .3, emit=.35, bump=0); y = -.215
    cyl(mat('#20222b', .4, bump=0), (0, y, .46), .285, .03, (90, 0, 0), parent=e)
    if em == 'gun': sph(w, (.08, y - .03, .42), .12, (1, .4, 1), parent=e); [box(w, (-.13, y - .02, .42 + d), (.14, .03, .035), bev=.01, parent=e) for d in (-.08, 0, .08)]
    if em == 'arm':
        for a in (45, 135, 225, 315): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); tube(w, [(0, y - .02, .46), (c * .10, y - .02, .46 + s * .16), (c * .2, y - .02, .46 + s * .13)], .032, parent=e); sph(w, (c * .2, y - .02, .46 + s * .13), .05, (1, .5, 1), parent=e)
    if em == 'jet': prism(w, [(0, .2), (.09, .05), (.09, -.08), (.17, -.17), (-.17, -.17), (-.09, -.08), (-.09, .05)], .03, (0, y - .02, .47), bev=.01, parent=e)
    if em == 'mega': prism(w, [(0, .2), (.18, 0), (.07, 0), (.07, -.17), (-.07, -.17), (-.07, 0), (-.18, 0)], .03, (0, y - .02, .46), bev=.01, parent=e)
def key():
    Q.studio(); g = Q.GOLD(); e = empty((0, 0, .5), (0, 40, -14)); torus(g, (0, 0, .28), .2, .07, (90, 0, 0), parent=e); box(g, (0, 0, -.14), (.11, .11, .56), bev=.03, parent=e); box(g, (.12, 0, -.34), (.2, .1, .1), bev=.03, parent=e); box(g, (.1, 0, -.18), (.15, .1, .09), bev=.03, parent=e); y = mat('#ffc21a', .3, coat=.6, bump=0); box(y, (-.34, -.05, .3), (.34, .1, .26), (0, -25, 0), bev=.06, parent=e); box(mat('#26272d', .4), (-.34, -.05, .16), (.4, .12, .09), (0, -25, 0), bev=.04, parent=e)
def gun():
    Y = mat('#e3322b', .3, coat=.6, bump=.02); B = Q.BLK(); S = Q.STEEL(); cyl(Y, (0, 0, 0), .24, .42, (90, 0, 0)); cyl(B, (0, -.22, 0), .13, .06, (90, 0, 0)); cyl(Y, (.5, 0, 0), .24, .8, (0, 90, 0)); cyl(B, (.36, 0, 0), .265, .12, (0, 90, 0)); cyl(B, (.70, 0, 0), .265, .10, (0, 90, 0)); cyl(S, (1.0, 0, 0), .25, .28, (0, 90, 0), r2=.33); torus(mat('#ffb81c', .3, metal=.6, bump=0), (1.14, 0, 0), .30, .05, (0, 90, 0)); cyl(mat('#0c0c10', .9, bump=0), (1.13, 0, 0), .26, .06, (0, 90, 0)); sph(mat('#ff9a2a', .2, emit=1.2, bump=0), (.52, -.12, .2), .07)
def jet():
    R = mat('#e9eef5', .25, coat=.8, bump=.0); r = mat('#2f7fd6', .3, coat=.7, bump=.0); d = Q.BLK()
    for y, z in ((.36, .16), (-.36, 0)):
        cyl(R, (0, y, z), .22, .92, (0, 90, 0)); sph(r, (.46, y, z), .22, (1.5, 1, 1)); cyl(d, (-.54, y, z), .16, .2, (0, 90, 0), r2=.12); cyl(r, (-.1, y, z), .228, .16, (0, 90, 0)); prism(r, [(-.45, .15), (-.1, .15), (-.4, .52), (-.62, .52)], .06, (0, y, z), bev=.02)
        prism(r, [(-.45, -.15), (-.1, -.15), (-.4, -.42), (-.62, -.42)], .06, (0, y, z), bev=.02)
    box(d, (0, 0, .02), (.3, .8, .12), bev=.03)
def kan_r():
    B = mat('#2b3040', .35, coat=.5, bump=.05); G = Q.GOLD(); cyl(B, (.15, 0, 0), .62, 1.5, (0, 90, 0), r2=.52); sph(B, (-.6, 0, 0), .62, (.75, 1, 1)); sph(B, (-1.06, 0, 0), .13); torus(G, (.9, 0, 0), .56, .11, (0, 90, 0)); torus(G, (.2, 0, 0), .60, .05, (0, 90, 0)); torus(G, (-.45, 0, 0), .63, .05, (0, 90, 0)); cyl(mat('#0c0c10', .9, bump=0), (.92, 0, 0), .5, .06, (0, 90, 0)); prism(mat('#ffc21a', .3, coat=.5), Q.starpts(.26, .13), .05, (-.12, -.63, .0), bev=.02)
def kan_b():
    R = mat('#e3322b', .3, coat=.5, bump=.02)
    for y in (.62, -.62): cyl(R, (0, y, .5), .5, .16, (90, 0, 0), n=48); cyl(mat('#ffc21a', .3, coat=.5), (0, y - .09, .5), .2, .06, (90, 0, 0)); [box(mat('#ffc21a', .3, coat=.5), (.33 * math.cos(a), y - .09, .5 + .33 * math.sin(a)), (.28, .04, .07), (0, -math.degrees(a), 0), bev=.015) for a in [k * math.pi / 3 for k in range(6)]]
def rohr():
    O = mat('#ff7a1c', .32, coat=.6, bump=.02); cyl(O, (0, 0, .5), .66, 1.1, n=64); cyl(O, (0, 0, 1.08), .80, .42, n=64, bev=.07); cyl(mat('#160d08', 1, bump=0), (0, 0, 1.285), .60, .03, n=64, bev=0); torus(mat('#ffa050', .3, coat=.6), (0, 0, 1.28), .70, .07)
def turbo():
    box(mat('#2a2d38', .5, bump=.05), (0, 0, .03), (2.3, 1.1, .16), bev=.06)
    for i in range(3): x = -.72 + i * .66; m = mat('#35e0ff', .3, emit=.9, bump=0); [box(m, (x + .11, s * .2, .12), (.13, .5, .03), (0, 0, s * 40), bev=.01) for s in (-1, 1)]
def haken():
    S = Q.STEEL(); Y = Q.YEL(); box(Y, (0, 0, 0), (.5, .3, .34), bev=.08)
    for x in (-.15, .15): cyl(S, (x, -.16, .06), .1, .06, (90, 0, 0))
    tube(S, [(0, 0, -.15), (0, 0, -.35), (0, 0, -.5)], .035); tube(Q.RED(), [(-.24, 0, -.56), (0, 0, -.52), (.24, 0, -.56)], .05); torus(Q.RED(), (0, 0, -.62), .2, .05, (90, 0, 0), sc=(1.25, .8, 1))
def mast():
    for i, (z) in enumerate(range(8)): box(mat('#ffc21a' if i % 2 == 0 else '#26272d', .4, coat=.3), (0, 0, .28 + z * .55), (.2, .2, .55), bev=.03)
    box(Q.GRY(), (0, 0, .06), (.7, .7, .14), bev=.05); cyl(Q.STEEL(), (0, -.0, 4.5), .16, .3, (90, 0, 0))
def robo(f):
    T = mat('#1fb5a8', .3, coat=.6, bump=.02); D = Q.GRY(); s = 1 if f else -1; e = empty((0, 0, 0), (0, 0, -38)); box(T, (0, 0, .56), (.58, .5, .5), bev=.09, parent=e); h = empty((0, 0, .98), (0, s * 5, 0), 1, e); box(T, (0, 0, .02), (.66, .56, .42), bev=.11, parent=h); box(mat('#1b2230', .2, coat=1, bump=0), (.31, 0, .03), (.06, .46, .26), bev=.03, parent=h)
    for y in (-.12, .12): sph(mat('#ff5a3a', .2, emit=1.6, bump=0), (.345, y, .05), .055, parent=h); box(mat('#1b2230', .3), (.345, y * .95, .135), (.05, .15, .03), (y * 230, 0, 0), bev=.01, parent=h)
    cyl(D, (0, 0, .3), .025, .16, parent=h); sph(mat('#ff5a3a', .2, emit=.8, bump=0), (0, 0, .4), .06, parent=h); box(Q.YEL(), (.30, 0, .55), (.04, .26, .16), bev=.02, parent=e)
    for y, k in ((-.16, s), (.16, -s)): box(D, (k * .1, y, .22), (.13, .13, .26), bev=.03, parent=e); box(D, (k * .13 + .05, y, .07), (.34, .19, .13), bev=.05, parent=e); tube(D, [(0, y * 2.1, .7), (-k * .06, y * 2.4, .55), (-k * .18 + .08, y * 2.3, .42)], .05, parent=e); sph(D, (-k * .18 + .1, y * 2.3, .4), .08, parent=e)
    k = empty((-.36, 0, .58), (f * 45, 0, 0), 1, e); cyl(Q.STEEL(), (0, 0, 0), .035, .22, (0, 90, 0), parent=k); [torus(Q.STEEL(), (-.12, 0, d * .11), .08, .03, (0, 90, 0), parent=k) for d in (-1, 1)]
def bill():
    B = mat('#e3322b', .25, coat=.8, bump=.0); W = mat('#f6f4ee', .3, coat=.6, bump=0); cyl(B, (.1, 0, .42), .38, .72, (0, 90, 0)); sph(W, (-.26, 0, .42), .38, (1.15, 1, 1)); cyl(Q.BLK(), (.52, 0, .42), .30, .16, (0, 90, 0), r2=.36)
    for a in (0, 120, 240): p = empty((.36, 0, .42), (a, 0, 0)); prism(W, [(-.18, .3), (.16, .3), (.3, .62), (.08, .62)], .06, parent=p, bev=.02)
    for x in (-.40, -.08): sph(Q.WHT(), (x, -.33 if x > -.2 else -.29, .53), .105, (1, .5, 1.15)); sph(Q.EYE(), (x - .025, -.385 if x > -.2 else -.345, .52), .06, (1, .5, 1.1))
    box(Q.BLK(), (-.41, -.36, .67), (.2, .06, .05), (0, 26, 0), bev=.015); box(Q.BLK(), (-.07, -.40, .67), (.2, .06, .05), (0, -26, 0), bev=.015)
def billgun(): 
    B = mat('#3a4152', .5, bump=.12); box(B, (0, 0, .45), (1.0, .9, .9), bev=.08); box(mat('#ffc21a', .4, coat=.3), (0, 0, .93), (1.08, .98, .12), bev=.04); cyl(B, (-.1, 0, 1.28), .42, .95, (0, 90, 0)); torus(Q.GOLD(), (-.56, 0, 1.28), .40, .07, (0, 90, 0)); cyl(mat('#0b0b0f', .9, bump=0), (-.57, 0, 1.28), .36, .04, (0, 90, 0)); prism(mat('#ff6a14', .4, coat=.3), tri(0, 0, .25, 90), .05, (0, -.47, .42), bev=.02); text(mat('#26272d', .6, bump=0), '!', (0, -.5, .42), .3, depth=.02)
def xeyes(x, y, z, r, dx, sc=1):
    for s in (-1, 1): sph(Q.WHT(), (x + s * dx, y, z), r, (1, .6, 1.12)); [box(Q.EYE(), (x + s * dx + r * .1, y - r * .62, z), (r * 1.3, r * .2, r * .28), (0, a, 0), bev=.01) for a in (45, -45)]
def brows(x, y, z, r, dx, m):
    for s in (-1, 1): box(m, (x + s * dx, y - r * .7, z + r * 1.0), (r * 2.0, r * .5, r * .5), (0, s * -24, 0), bev=.02)
def king(hurt=False):
    F = mat('#6d4f41', .8, bump=.5, scale=9); L = mat('#a98672', .8, bump=.3, scale=10); P = mat('#ff8fa0', .3, coat=.6, bump=0); C = mat('#c2202c', .6, bump=.15, scale=8); G = Q.GOLD()
    blob(C, (0, .55, 1.0), 1.25, 3, .06, 2, sc=(1.12, .5, 1.05)); sph(F, (0, 0, 1.25), 1.18, (1, .85, 1.28)); sph(L, (.05, -.5, .95), .85, (.95, .7, 1.1)); sph(P, (.1, -1.28, 1.9), .28, (1.15, .9, .85)); sph(L, (.08, -.92, 1.72), .48, (1.25, .8, .75))
    if hurt: xeyes(.08, -.86, 2.3, .24, .42)
    else: Q.eyes(.08, -.84, 2.3, .22, .42); brows(.08, -.88, 2.3, .2, .42, mat('#3a2820', .8))
    for s in (-1, 1):
        e = empty((s * 1.12, -.6, 1.1 if not hurt else 1.7), (0, s * -25, s * 20)); sph(P, (0, 0, 0), .37, (1, .6, 1.15), parent=e)
        for j in (-1, 0, 1): cyl(Q.WHT(), (j * .18, -.1, .4), .07, .28, r2=.015, parent=e)
    for x in (-.05, .22): box(Q.WHT(), (x, -1.22, 1.42), (.2, .1, .27), bev=.04)
    torus(Q.WHT(), (0, -.05, .55), 1.02, .19, (8, 0, 0), sc=(1, .85, 1)); e = empty((0, .05, 2.72), (-8, 6, 0)); cyl(G, (0, 0, .12), .62, .3, parent=e, r2=.68, n=48)
    for i in range(7): a = i * 2 * math.pi / 7 - .2; cyl(G, (.62 * math.cos(a), .62 * math.sin(a), .42), .15, .42, r2=.02, parent=e, bev=.01); sph(mat(['#e3322b', '#2f7fd6', '#35c46a'][i % 3], .15, coat=1, bump=0, emit=.2), (.66 * math.cos(a), .66 * math.sin(a), .12), .09, parent=e)
def walze(hurt=False):
    G = mat('#3f9b4a', .35, coat=.4, bump=.05); D = Q.BLK(); Y = Q.YEL(); box(D, (.5, 0, .75), (2.7, 1.2, .3), bev=.08); box(G, (1.05, 0, 1.5), (1.75, 1.6, 1.2), bev=.2); box(G, (.1, 0, 1.2), (.6, 1.2, .7), bev=.12); box(Y, (1.05, 0, 2.18), (1.9, 1.75, .14), bev=.05)
    for x in (.35, 1.75): cyl(D, (x, -.7, 2.6), .06, .8); cyl(D, (x, .7, 2.6), .06, .8)
    box(Y, (1.05, 0, 3.05), (2.0, 1.9, .16), bev=.07); cyl(Q.STEEL(), (1.7, .3, 3.4), .1, .7); wheel = Q.wheel; wheel(1.55, -.75, .68, .66, .4); wheel(1.55, .75, .68, .66, .4)
    for s in (-.72, .72): box(Y, (-.75, s, 1.05), (1.9, .12, .24), bev=.04)
    if hurt: xeyes(.35, -.86, 1.62, .27, .33)
    else: Q.eyes(.33, -.84, 1.62, .27, .33); brows(.33, -.88, 1.64, .25, .33, D)
    for i in range(5): box(Q.WHT(), (-.02 + i * .19, -.84, 1.12), (.15, .08, .2 if i % 2 else .26), bev=.03)
def walzrad():
    S = mat('#8f98a8', .35, metal=.6, bump=.12, scale=5); cyl(S, (0, 0, 0), .95, 1.35, (90, 0, 0), n=64, bev=.06); cyl(Q.YEL(), (0, -.68, 0), .6, .08, (90, 0, 0), n=48); cyl(Q.BLK(), (0, -.74, 0), .2, .08, (90, 0, 0)); [box(Q.BLK(), (.38 * math.cos(a), -.725, .38 * math.sin(a)), (.3, .04, .1), (0, -math.degrees(a), 0), bev=.02) for a in (0, 1.57, 3.14, 4.71)]
STN = lambda: mat('#6d7f9e', .85, bump=.55, scale=3, var=.16); STN2 = lambda: mat('#46546f', .85, bump=.5, scale=4, var=.1)
def golem(hurt=False):
    rock(STN(), (0, .1, 1.5), 1.35, 21, (1.12, .8, 1.0)); rock(STN2(), (-.62, 0, .5), .62, 5, (1, .9, 1)); rock(STN2(), (.62, 0, .5), .62, 6, (1, .9, 1)); rock(STN(), (.05, -.25, 2.75), .85, 9, (1.12, .85, .85)); rock(mat('#93a6c4', .8, bump=.4), (.05, -.25, 3.38), .4, 2, (1.4, .9, .5))
    if hurt: xeyes(.1, -.98, 2.82, .23, .36)
    else:
        for s in (-1, 1): sph(mat('#ffd23c', .2, emit=1.6, bump=0), (.1 + s * .36, -.92, 2.8), .17, (1.2, .6, .9))
        brows(.1, -.95, 2.8, .23, .36, STN2())
    for i in range(4): box(mat('#3a1a10', .9), (-.2 + i * .2, -1.0, 2.38), (.16, .08, .14 if i % 2 else .2), bev=.02)
    for i, (x, z) in enumerate(((-.5, 1.7), (.45, 1.3), (.1, 1.9))): rock(mat('#6fa04a', .9, bump=.6), (x, -.88, z), .2, i, (1.4, .4, .7))
def faust():
    rock(STN(), (0, 0, 0), .62, 31, (1.1, .9, 1)); [rock(STN2(), (-.33 + i * .22, -.42, .12), .19, i + 3, (.9, 1, 1.5)) for i in range(4)]
def augen(hurt):
    if hurt: xeyes(0, 0, 0, .3, .38)
    else:
        for s in (-1, 1): sph(mat('#ff3b20', .2, emit=1.5, bump=0), (s * .38, 0, 0), .3, (1.1, .5, .95)); sph(mat('#fff2b0', .2, emit=2.0, bump=0), (s * .38 + .06, -.14, .02), .1)
        brows(0, -.02, .0, .32, .38, Q.BLK())
def clod(): rock(mat('#6b4226', .95, bump=.7, scale=7), (0, 0, 0), .38, 5); [rock(mat('#8f5d37', .95, bump=.6), (.25 * math.cos(a), -.25, .25 * math.sin(a)), .13, int(a * 9)) for a in (.3, 2, 4)]
def kreisel(): 
    m = mat('#ffffff', .4, emit=.6, bump=0); [prism(mat(c, .4, emit=.5, bump=0), Q.starpts(.2, .1), .06, (.55 * math.cos(a), .4 * math.sin(a), 0), bev=.02) for a, c in ((0, '#ffd23c'), (2.09, '#ff9a2a'), (4.19, '#ffe98a'))]
def boss_reg(reg):
    reg('king', king, (-1.75, 1.75, -.3, 3.75), px=88); reg('king_x', lambda: king(True), (-1.75, 1.75, -.3, 3.75), px=88)
    reg('walze', walze, (-1.9, 2.6, -.4, 4.0), px=84); reg('walze_x', lambda: walze(True), (-1.9, 2.6, -.4, 4.0), px=84); reg('walzrad', walzrad, (-1.05, 1.05, -1.05, 1.05), px=84, elev=.02)
    reg('golem', golem, (-1.7, 1.7, -.4, 3.9), px=88); reg('golem_x', lambda: golem(True), (-1.7, 1.7, -.4, 3.9), px=88); reg('faust', faust, (-.8, .8, -.75, .8), px=88)
    reg('augen', lambda: augen(False), (-.8, .8, -.45, .55)); reg('augen_x', lambda: augen(True), (-.8, .8, -.45, .55))
def reg_all(A, reg):
    reg('paket', paket, (-1.15, 1.15, -.35, 2.6)); reg('qblk', lambda: qblk('q'), (-.6, .6, -.25, 1.2)); reg('mblk', lambda: qblk('m'), (-.6, .6, -.25, 1.2)); reg('ublk', lambda: qblk('u'), (-.6, .6, -.25, 1.2)); reg('ziegel', ziegel, (-.6, .6, -.25, 1.2))
    for k, c in (('gun', '#e3322b'), ('arm', '#8a3fe0'), ('jet', '#2f7fd6'), ('mega', '#2fb84c')): reg('can_' + k, lambda k=k, c=c: can(c, k), (-.6, .6, -.12, 1.3))
    reg('key', key, (-.75, .6, -.1, 1.15)); reg('gun', gun, (-.35, 1.35, -.45, .45), elev=.1); reg('jet', jet, (-.8, .9, -.75, .85), elev=.2); reg('kan_r', kan_r, (-1.35, 1.15, -.8, .8), elev=.06); reg('kan_b', kan_b, (-.7, .7, -.15, 1.25)); reg('rohr', rohr, (-.95, .95, -.35, 1.6)); reg('turbo', turbo, (-1.25, 1.25, -.25, .45))
    reg('haken', haken, (-.45, .45, -.9, .3)); reg('mast', mast, (-.45, .45, -.2, 4.85)); reg('robo0', lambda: robo(0), (-.7, .7, -.12, 1.6)); reg('robo1', lambda: robo(1), (-.7, .7, -.12, 1.6)); reg('bill', bill, (-.85, .85, -.3, 1.2)); reg('billgun', billgun, (-.85, .75, -.3, 1.95)); reg('clod', clod, (-.5, .5, -.5, .5)); reg('kreisel', kreisel, (-.85, .85, -.35, .35), elev=.5)
    boss_reg(reg)
