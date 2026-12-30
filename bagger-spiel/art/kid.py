"""Koerper der Figur zu Fuss (ohne Kopf) als 3D-Animation. Der Kopf kommt im Spiel aus dem Figur-Bild dazu.
Aufruf: python kid.py <i> <n> [namen]  -> k_*.png + k_*.txt (x0 y1 px halsX halsY kopfwinkel)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
YAW = -36; V = Vector; sin, cos, pi, rad = math.sin, math.cos, math.pi, math.radians
HOOD = lambda: mat('#aeb8c9', .8, bump=.22, scale=22, var=.04); HOOD2 = lambda: mat('#95a0b3', .8, bump=.2, scale=22); SCARF = lambda: mat('#77777f', .85, bump=.55, scale=16, var=.08)
PANT = lambda: mat('#1d212e', .75, bump=.25, scale=20); SOCK = lambda: mat('#b9bdc9', .9, bump=.4, scale=24); SHOE = lambda: mat('#a9683a', .45, coat=.25, bump=.06); SOLE = lambda: mat('#8a5028', .6, bump=.08)
SKIN = lambda: mat('#f0ab8c', .5, bump=.04, sss=.15); RED = lambda: mat('#e3322b', .3, coat=.5, bump=.02); WOOD = lambda: mat('#ffc21a', .35, coat=.4, bump=.02)
def cap(m, a, b, r0, r1, par, n=14):
    """Kapsel zwischen zwei Punkten mit unterschiedlichen Radien"""
    a, b = V(a), V(b); d = (b - a); L = max(d.length, 1e-3); q = d.to_track_quat('Z', 'Y')
    def f(bm):
        rings = []; K = 7
        for i in range(K + 1): t = pi / 2 * i / K; rings.append((-r0 * cos(t), r0 * sin(t)))
        for i in range(1, 6): u = i / 6; rings.append((L * u, r0 + (r1 - r0) * u))
        for i in range(K + 1): t = pi / 2 * i / K; rings.append((L + r1 * sin(t), r1 * cos(t)))
        vs = [[bm.verts.new((max(r, 1e-4) * cos(2 * pi * j / 28), max(r, 1e-4) * sin(2 * pi * j / 28), z)) for j in range(28)] for z, r in rings]
        for i in range(len(vs) - 1):
            for j in range(28): bm.faces.new((vs[i][j], vs[i][(j + 1) % 28], vs[i + 1][(j + 1) % 28], vs[i + 1][j]))
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-3); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = add(bm_mesh(f), m, a, parent=par); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q; return o
def ik(a, b, l1, l2, bend):
    """Knie/Ellenbogen: a->b, Beugung in Richtung bend"""
    a, b = V(a), V(b); d = b - a; L = min(d.length, (l1 + l2) * .999); u = d.normalized(); b = a + u * L; x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = math.sqrt(max(0, l1 * l1 - x * x)); n = V(bend) - u * V(bend).dot(u); return a + u * x + n.normalized() * h, b
def rx(v, a, c=(0, 0, 0)):   # in der Laufebene drehen (positiv = nach vorn neigen)
    c = V(c); v = V(v) - c; return V((v.x * cos(a) + v.z * sin(a), v.y, -v.x * sin(a) + v.z * cos(a))) + c
def shovel(hand, d, par, up=(0, 0, 1)):
    d = V(d).normalized(); h = V(hand); e = bpy.data.objects.new('e', None); bpy.context.scene.collection.objects.link(e); e.parent = par; e.location = h; e.rotation_mode = 'QUATERNION'; e.rotation_quaternion = d.to_track_quat('X', 'Z')
    cyl(WOOD(), (.16, 0, 0), .035, .62, (0, 90, 0), parent=e); torus(WOOD(), (-.2, 0, 0), .07, .028, (90, 0, 0), parent=e)
    def f(bm):
        N = 9; g = []
        for i in range(N):
            for j in range(N): u = i / (N - 1); v = j / (N - 1) * 2 - 1; w = .15 * (1 - .25 * u - .6 * max(0, u - .7) ** 1.2 * 3); g.append(bm.verts.new((u * .36, v * w, .07 * v * v - .03 + .05 * u * u)))
        for i in range(N - 1):
            for j in range(N - 1): bm.faces.new((g[i * N + j], g[(i + 1) * N + j], g[(i + 1) * N + j + 1], g[i * N + j + 1]))
    o = add(bm_mesh(f), RED(), (.44, 0, 0), parent=e); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .035
def body(hip=(0, .60), lean=.12, twist=0, footN=(0, 0, 0), footF=(0, 0, 0), handN=(.1, -.38, .62), handF=(.1, .38, .62), headt=0, shov=(1, 0, .4), scarf=0, squash=0, elbN=(-1, -.35, -.2), elbF=(-1, .35, -.2), spread=0):
    """footX = (x, z, spitze hoch in rad); handX lokal zur Huefte vor der Neigung"""
    e = empty((0, 0, 0), (0, 0, YAW)); hx, hz = hip; H = V((hx, 0, hz)); R = lambda v: rx(V(v) + H, lean, H)
    # Rumpf: Pulli mit Buendchen
    T = empty(tuple(H), (0, math.degrees(lean), math.degrees(twist)), 1, e)
    sph(HOOD(), (0, 0, .30), .33, (.92, 1.02, 1.12 - squash), parent=T); sph(HOOD(), (.0, 0, .14), .335, (.95, 1.04, .72), parent=T); torus(HOOD2(), (0, 0, -.02), .275, .05, parent=T, sc=(1, 1.08, 1))
    sph(PANT(), (0, 0, -.02), .285, (1, 1.06, .72), parent=T); cyl(HOOD2(), (.325, 0, .27), .012, .42, (0, -4, 0), parent=T)
    # Kapuze und Halstuch
    sph(HOOD(), (-.24, 0, .58), .21, (.8, 1.25, .72), (0, -28, 0), parent=T); torus(HOOD(), (-.05, 0, .60), .21, .085, (0, 14, 0), parent=T, sc=(1.02, 1.1, 1))
    torus(SCARF(), (.03, 0, .585), .165, .08, (0, 10, 0), parent=T, sc=(1.06, 1.1, .9)); prism(SCARF(), [(-.23, .1), (.23, .1), (.14, -.06), (0, -.22), (-.14, -.06)], .10, (.235, 0, .49), (0, -20, 90), bev=.045, parent=T)
    if scarf: tube(SCARF(), [(-.12, 0, .6), (-.32, -.05, .62 + .05 * scarf), (-.5, .02, .56 + .12 * scarf), (-.64, 0, .62 - .04 * scarf)], .055, parent=T, taper=[1, 1.1, 1, .5])
    # Beine
    for s, ft in ((-1, footN), (1, footF)):
        a = H + V((0, s * .14, -.06)); an = V((ft[0], s * (.145 + spread), ft[1] + .17)); k, an = ik(a, an, .27, .27, (1, 0, .15)); m = PANT()
        cap(m, a, k, .155, .135, e); kn = k + (an - k) * .55; cap(m, k, kn, .135, .13, e); cap(SOCK(), k + (an - k) * .5, an, .085, .088, e)
        F = empty(tuple(an), (0, -math.degrees(ft[2]), 0), 1, e); sph(SHOE(), (.07, 0, -.04), .125, (1.45, .92, .84), parent=F); sph(SHOE(), (-.02, 0, .0), .105, (1.05, .95, .9), parent=F); box(SOLE(), (.065, 0, -.112), (.33, .2, .06), bev=.03, parent=F); box(mat('#b87543', .45, coat=.2), (.07, 0, .045), (.09, .23, .035), (0, 22, 0), bev=.015, parent=F)
    # Arme
    for s, h, el in ((-1, handN, elbN), (1, handF, elbF)):
        a = R((0, s * .27, .44)); b = R(h); k, b = ik(a, b, .235, .25, rx(V(el), lean)); cap(HOOD(), a, k, .125, .108, e); d = b - k; cap(HOOD(), k, k + d * .72, .108, .1, e); q = (d.normalized()).to_track_quat('Z', 'Y'); o = torus(HOOD2(), tuple(k + d * .74), .075, .034, parent=e); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q
        sph(SKIN(), b + d.normalized() * .02, .098, (1, .95, 1), parent=e); sph(SKIN(), b + d.normalized() * .03 + V((.05, -s * .05, .05)), .042, parent=e)
        if s == -1 and shov: shovel(b + d.normalized() * .04, rx(V(shov), lean), e)
    n = rx(V((.03, 0, .60)) + H, lean, H); y = rad(YAW); X = n.x * cos(y) - n.y * sin(y); Y = n.x * sin(y) + n.y * cos(y); return X, n.z * cos(ELEV) + Y * sin(ELEV), headt
P = {}
def run(i, n=8, fast=False):
    t = i / n; A = .40 if fast else .34; lift = .34 if fast else .26; ft = []
    for o in (0, .5):
        u = (t + o) % 1
        if u < .45: x = A - 2 * A * u / .45; z = 0; r = .35 * max(0, 1 - u / .1) - .5 * max(0, (u - .33) / .12)
        else: v = (u - .45) / .55; x = -A - .06 * sin(pi * v) + 2 * A * (v * v * (3 - 2 * v)); z = lift * sin(pi * v) ** .8; r = -.75 * (1 - v) ** 1.3 + .35 * v
        ft.append((x + .02, z, r))
    b = .055 * cos(4 * pi * (t - .02)); s = sin(2 * pi * (t + .02)); c = cos(2 * pi * (t + .02)); sw = .33
    if fast: hN, hF = (-.12, -.68, .52 + .07 * c), (-.12, .68, .52 - .07 * c); eN, eF = (-.2, 0, -1), (-.2, 0, -1); return dict(hip=(.0, .565 - b), lean=.34, twist=.10 * s, footN=ft[0], footF=ft[1], handN=hN, handF=hF, elbN=eN, elbF=eF, headt=-7 - 3 * c, shov=(-.3, -1, .15), scarf=1 + .8 * s)
    return dict(hip=(0, .575 - b), lean=.17, twist=.16 * c, footN=ft[0], footF=ft[1], handN=(.10 - sw * c, -.33, .28 + .1 * abs(c)), handF=(.12 + sw * c, .33, .28 + .1 * abs(c)), headt=-2 + 3 * sin(4 * pi * t), shov=(.9, -.3, .35), scarf=.35 * s)
for i in range(8): P[f'k_run{i}'] = lambda i=i: run(i); P[f'k_fast{i}'] = lambda i=i: run(i, 8, True)
P['k_idle0'] = lambda: dict(footN=(.04, 0, 0), footF=(-.05, 0, 0), handN=(.12, -.37, .10), handF=(.10, .37, .10), lean=.03, shov=(.75, -.55, -.75))
P['k_idle1'] = lambda: dict(hip=(0, .585), footN=(.04, 0, 0), footF=(-.05, 0, 0), handN=(.13, -.39, .085), handF=(.11, .39, .085), lean=.05, shov=(.75, -.55, -.75), headt=2, squash=.03)
P['k_wave'] = lambda: dict(footN=(.04, 0, 0), footF=(-.05, 0, 0), handN=(.12, -.37, .10), handF=(.16, .42, .86), elbF=(0, 1, -.4), lean=.0, shov=(.75, -.55, -.75), headt=-5)
P['k_up'] = lambda: dict(hip=(0, .64), lean=.02, footN=(-.17, .10, -.65), footF=(.20, .30, .1), handN=(.20, -.30, 1.0), elbN=(.3, -1, .2), handF=(-.16, .40, .12), shov=(.95, -.2, .8), headt=-9, scarf=-.6)
P['k_dn0'] = lambda: dict(hip=(0, .66), lean=.10, footN=(.10, .14, .2), footF=(-.17, .22, -.4), handN=(.02, -.70, .62), handF=(.02, .70, .62), elbN=(-.2, 0, -1), elbF=(-.2, 0, -1), shov=(.2, -.8, .6), headt=4, scarf=1.8)
P['k_dn1'] = lambda: dict(hip=(0, .66), lean=.10, footN=(-.04, .20, -.2), footF=(.06, .12, .15), handN=(.04, -.62, .82), handF=(.04, .62, .82), elbN=(-.2, 0, -1), elbF=(-.2, 0, -1), shov=(.2, -.5, .9), headt=5, scarf=2.2)
P['k_tuck'] = lambda: dict(hip=(0, .62), lean=.75, footN=(.28, .34, .5), footF=(.24, .36, .5), handN=(.34, -.24, .02), handF=(.34, .24, .02), shov=None, headt=24, squash=.05)
P['k_slam'] = lambda: dict(hip=(0, .42), lean=-.12, footN=(.42, .30, .9), footF=(.38, .33, .9), handN=(.12, -.60, .92), handF=(.12, .60, .92), elbN=(-.2, 0, -1), elbF=(-.2, 0, -1), shov=(.1, -.4, 1), headt=6, scarf=2.6)
P['k_dig0'] = lambda: dict(hip=(-.05, .58), lean=-.10, twist=-.25, footN=(-.18, 0, 0), footF=(.20, 0, 0), handN=(-.18, -.34, .92), handF=(.18, .34, .3), elbN=(-.4, -1, .1), shov=(-.55, -.1, 1), headt=-5)
P['k_dig1'] = lambda: dict(hip=(.06, .54), lean=.32, twist=.2, footN=(.22, 0, 0), footF=(-.22, 0, -.2), handN=(.44, -.18, .50), handF=(-.10, .42, .3), shov=(1, 0, .12), headt=4, scarf=1)
P['k_dig2'] = lambda: dict(hip=(.08, .50), lean=.45, twist=.35, footN=(.24, 0, 0), footF=(-.24, 0, -.3), handN=(.42, -.10, .16), handF=(-.16, .42, .35), shov=(.8, .1, -.55), headt=8, scarf=.6)
P['k_win0'] = lambda: dict(hip=(0, .60), footN=(.08, 0, 0), footF=(-.08, 0, 0), handN=(-.05, -.68, .80), handF=(.12, .62, .92), elbN=(0, -1, -.3), elbF=(0, 1, -.3), lean=-.05, shov=(-.5, -.8, .8), headt=-8)
P['k_win1'] = lambda: dict(hip=(0, .66), footN=(.10, .16, .2), footF=(-.12, .20, -.4), handN=(-.05, -.66, .88), handF=(.12, .58, 1.0), elbN=(0, -1, -.3), elbF=(0, 1, -.3), lean=-.03, shov=(-.3, -.6, 1), headt=-10, scarf=-.8)
P['k_hang'] = lambda: dict(hip=(0, .66), footN=(-.10, .12, -.35), footF=(-.16, .20, -.45), handN=(.13, -.12, 1.08), handF=(.13, .12, 1.08), elbN=(.3, -1, 0), elbF=(.3, 1, 0), lean=.08, shov=None, headt=-4, scarf=.8)
P['k_ouch'] = lambda: dict(hip=(0, .60), lean=-.38, footN=(.34, .20, .6), footF=(.26, .30, .7), handN=(.28, -.56, .66), handF=(.28, .56, .66), elbN=(-.3, 0, -1), elbF=(-.3, 0, -1), shov=(.6, -.5, .7), headt=12, scarf=-1.2)
P['k_skid'] = lambda: dict(hip=(-.06, .50), lean=-.30, footN=(.32, 0, .25), footF=(.20, 0, .2), handN=(.30, -.42, .45), handF=(-.22, .46, .55), shov=(.7, -.3, .6), headt=7, scarf=-1.6)
P['k_wall'] = lambda: dict(hip=(0, .62), lean=-.10, footN=(.26, .22, .9), footF=(.24, .02, .9), handN=(.40, -.30, .78), handF=(.36, .30, .92), elbN=(-.4, -.4, -1), elbF=(-.4, .4, -1), shov=None, headt=-3, scarf=1.4)
if __name__ == '__main__':
    i, n = int(sys.argv[1]), int(sys.argv[2]); L = sys.argv[3:] or list(P); px = 112
    for k in L[i::n]:
        reset(); scene(); X, Y, h = body(**P[k]()); shot(k, -1.15, 1.15, -.25, 1.85, px=px, spp=28)
        with open(f'{OUT}/{k}.txt', 'w') as f: f.write(f'-1.15 1.85 {px} {X:.4f} {Y:.4f} {h}')
        print('OK', k, flush=True)
