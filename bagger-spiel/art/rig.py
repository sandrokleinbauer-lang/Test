"""Zerlegt das Figurenbild in bewegliche Ebenen (Kopf, Koerper, Arm, Schaufel, Ketten).
Aufruf: python rig.py <figur.png> <zielordner>"""
import cv2, numpy as np, sys, json, os
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
im = cv2.imread(src); H, W = im.shape[:2]
yy, xx = np.mgrid[:H, :W]

# ---------- Freistellen
b = cv2.GaussianBlur(im, (3, 3), 0)
mn = b.min(2).astype(int); mx = b.max(2).astype(int)
cand = (mn > 236) | ((yy > 1000) & (mn > 66) & (mx - mn < 14) & ((yy > 1150) | (xx > 1005)))
n, lab = cv2.connectedComponents(cand.astype(np.uint8), connectivity=4)
bg = lab == lab[5, 5]
for l in range(1, n):
    a = (lab == l).sum()
    if a > 150 and l != lab[5, 5]: bg |= lab == l
bg |= (mn > 225) & (yy > 352) & (yy < 366) & (xx > 384) & (xx < 408)
m = (~bg).astype(np.uint8)
nn, l2, st, _ = cv2.connectedComponentsWithStats(m)
m = (l2 == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))

# heller Saum weg: Farben von innen nach aussen ziehen
core = cv2.erode(m, np.ones((3, 3), np.uint8), iterations=2)
def bleed(img, mask, it=10):
    img = img.astype(np.float32).copy(); k = mask.astype(np.float32).copy()
    for _ in range(it):
        s = cv2.blur(img * k[..., None], (3, 3)); c = cv2.blur(k, (3, 3))
        new = (k == 0) & (c > 0)
        img[new] = s[new] / c[new][:, None]; k[new] = 1
    return np.clip(img, 0, 255).astype(np.uint8)
clean = bleed(im, core, 6)
alpha = cv2.GaussianBlur(cv2.erode(m, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 0.9)

def poly(pts, soft=0.8):
    S = 4; q = np.zeros((H, W), np.uint8)
    cv2.fillPoly(q, [np.array(np.array(pts) * S, np.int32)], 255, cv2.LINE_AA, 2)
    return cv2.GaussianBlur(q, (0, 0), soft).astype(np.float32) / 255
def circ(x, y, r, soft=0.8):
    q = np.zeros((H, W), np.uint8); cv2.circle(q, (int(x * 4), int(y * 4)), int(r * 4), 255, -1, cv2.LINE_AA, 2)
    return cv2.GaussianBlur(q, (0, 0), soft).astype(np.float32) / 255
def ell(x, y, a, b_, ang=0, soft=1.0):
    q = np.zeros((H, W), np.uint8); cv2.ellipse(q, (int(x), int(y)), (int(a), int(b_)), ang, 0, 360, 255, -1, cv2.LINE_AA)
    return cv2.GaussianBlur(q, (0, 0), soft).astype(np.float32) / 255

# ---------- Kopf
jaw = [(300, 300), (335, 356), (352, 364), (372, 365), (388, 363), (398, 356), (410, 367), (421, 380), (437, 392), (460, 402), (487, 410), (517, 417),
       (543, 419.5), (567, 418.5), (583, 413.5), (599, 408), (640, 392), (700, 340), (700, 0), (300, 0)]
headM = poly(jaw)
head = clean.copy()
# ---------- Augen zu
def lid(img, cx, cy, a, bb):
    r = img.astype(np.float32); o = r.copy()
    for x in range(int(cx - a - 4), int(cx + a + 5)):
        t = (x - cx) / (a + 4); k = np.sqrt(max(0, 1 - t * t))
        y0, y1 = int(cy - (bb + 5) * k - 3), int(cy + (bb + 4) * k + 3)
        c0 = r[y0 - 4:y0, x - 2:x + 3].mean((0, 1)); c1 = r[y1:y1 + 4, x - 2:x + 3].mean((0, 1))
        for y in range(y0, y1):
            u = (y - y0) / max(1, y1 - y0)
            o[y, x] = c0 * (1 - u) + c1 * u + 9 * np.sin(np.pi * min(1, u * 1.35)) * np.array([.9, 1, 1])
    msk = ell(cx, cy, a + 3, bb + 7, 0, 2.2)[..., None]
    return (o * msk + r * (1 - msk)).astype(np.uint8)
def curve(img, pts, col, th):
    P = np.array(pts, float); t = np.linspace(0, 1, 40)[:, None]
    c = (1 - t) ** 2 * P[0] + 2 * t * (1 - t) * P[1] + t * t * P[2]
    ov = img.copy(); cv2.polylines(ov, [np.int32(c * 8)], False, col, th, cv2.LINE_AA, 3)
    return cv2.addWeighted(cv2.GaussianBlur(ov, (3, 3), 0), 1, img, 0, 0) if False else ov
closed = lid(lid(head, 495, 270, 36, 20), 616, 269, 33, 20)
closed = cv2.GaussianBlur(closed, (0, 0), 1.2) * 0 + closed
LASH = (38, 58, 92)
blink = curve(closed, [(462, 273), (495, 295), (528, 276)], LASH, 4)
blink = curve(blink, [(588, 277), (616, 294), (648, 268)], LASH, 4)
for p in [((464, 275), (457, 280)), ((470, 279), (464, 286)), ((478, 283), (474, 290)), ((645, 271), (653, 275)), ((640, 276), (647, 282)), ((632, 280), (637, 287))]:
    cv2.line(blink, p[0], p[1], LASH, 2, cv2.LINE_AA)
happy = curve(closed, [(463, 283), (495, 250), (527, 283)], LASH, 5)
happy = curve(happy, [(590, 283), (617, 250), (646, 281)], LASH, 5)

# ---------- Arm (Ausleger-Stiel) und Schaufel
EL = (739, 761); WR = (853, 931)
stick = np.maximum.reduce([
    poly([(733, 808), (745, 798), (770, 775), (771, 745), (752, 724), (757, 712), (775, 701), (800, 699), (824, 712), (836, 745), (912, 864), (934, 878), (941, 903),
          (938, 930), (929, 952), (922, 930), (921, 905), (912, 888), (893, 882), (884, 890), (892, 915), (890, 940), (872, 962), (846, 964), (828, 950), (824, 922)]),
    circ(*EL, 35.5), circ(*WR, 33)])
stickA = stick * alpha
bucket = np.maximum.reduce([
    poly([(833, 935), (832, 1012), (800, 1016), (775, 1060), (736, 1190), (736, 1208), (790, 1222), (850, 1226), (985, 1188), (1012, 1130), (1008, 1060), (985, 1010), (955, 985), (926, 988),
          (931, 945), (941, 910), (934, 880), (912, 876), (890, 878), (880, 890), (888, 915)]),
    circ(*WR, 32)])
bucketA = bucket * alpha

# ---------- Kette (vorne), ohne Schuh/Fahrgestell
trk = clean.copy()
shoe = poly([(400, 930), (398, 1024), (412, 1036), (500, 1056), (576, 1048), (578, 1010), (560, 930)], 1.0)
def patch(dst, x0, x1, dx, dy, y0, y1):
    M = np.float32([[1, 0, dx], [0, 1, dy]])
    mv = cv2.warpAffine(trk0, M, (W, H), flags=cv2.INTER_LINEAR)
    k = ((xx >= x0) & (xx < x1) & (yy >= y0) & (yy < y1)).astype(np.float32); k = cv2.GaussianBlur(k, (0, 0), 3)[..., None]
    return dst * (1 - k) + mv * k
trk0 = clean.astype(np.float32); t = trk0.copy()
for i, (x0, x1, dx, dy) in enumerate([(392, 470, 105, 9), (470, 548, 185, 16), (548, 590, 235, 22)]):
    t = patch(t, x0, x1, dx, dy, 930, 1062)
sh = np.clip(cv2.GaussianBlur((shoe > .02).astype(np.float32), (0, 0), 2) * 1.2, 0, 1)[..., None]
trk = (trk0 * (1 - sh) + t * sh)
trkM = poly([(222, 1050), (236, 990), (262, 966), (330, 948), (420, 952), (560, 962), (640, 972), (690, 984), (725, 1020), (742, 1040), (751, 1100), (748, 1150), (725, 1176), (640, 1200), (600, 1196), (262, 1146), (226, 1090)])
am = np.maximum(alpha, ((yy > 940) & (xx > 330) & (xx < 700) & (yy < 1130)).astype(np.float32))
lum = cv2.GaussianBlur(clean, (0, 0), 1.2).max(2).astype(np.float32)
light = ((lum > 74) & ((yy > 1118) | (xx < 262)) & (yy > 1000)).astype(np.float32)   # Bodenschatten/heller Saum
core_t = cv2.erode((trkM > .5).astype(np.uint8), np.ones((3, 3), np.uint8), iterations=14)
light = cv2.GaussianBlur(cv2.dilate(light * (1 - core_t), np.ones((3, 3), np.uint8)), (0, 0), .7)
trkA = trkM * am * (1 - light)
trk = bleed(np.clip(trk, 0, 255).astype(np.uint8), (trkA > .6).astype(np.uint8), 5).astype(np.float32)
# gelbes/braunes in der Kettenebene neutralisieren
hs = cv2.cvtColor(trk.astype(np.uint8), cv2.COLOR_BGR2HSV); col = cv2.GaussianBlur(((hs[..., 1] > 70) & (hs[..., 2] > 60)).astype(np.float32), (0, 0), 2)[..., None]
trk = trk * (1 - np.clip(col * 2, 0, 1)) + np.array([30, 30, 30], np.float32) * np.clip(col * 2, 0, 1)

# Laufende Kette: Verschiebung entlang der Kettenbahn
Cl = np.array([285., 1058.]); Cr = np.array([607., 1113.]); d = Cr - Cl; L = np.hypot(*d); d /= L; nrm = np.array([d[1], -d[0]])  # nach oben
px, py = xx - Cl[0], yy - Cl[1]; s = px * d[0] + py * d[1]; q = px * nrm[0] + py * nrm[1]
tx = np.zeros((H, W)); ty = np.zeros((H, W)); pit = np.zeros((H, W))
mid = (s >= 0) & (s <= L); top = q > 0
tx[mid & top] = d[0]; ty[mid & top] = d[1]; tx[mid & ~top] = -d[0]; ty[mid & ~top] = -d[1]
for c, sel in ((Cl, s < 0), (Cr, s > L)):
    vx, vy = xx - c[0], yy - c[1]; r = np.hypot(vx, vy) + 1e-6
    tx[sel] = (-vy / r)[sel]; ty[sel] = (vx / r)[sel]
pit = np.where(s < 0, 25, np.where(s > L, 38, np.where(top, 33 + 6 * s / L, 42)))
pit = cv2.GaussianBlur(pit.astype(np.float32), (0, 0), 14); tx = cv2.GaussianBlur(tx.astype(np.float32), (0, 0), 5); ty = cv2.GaussianBlur(ty.astype(np.float32), (0, 0), 5)
# innere Platte + Raeder stehen still
def stad(r, ex=1.0):
    dd = np.where(mid, np.abs(q), np.where(s < 0, np.hypot(xx - Cl[0], yy - Cl[1]), np.hypot(xx - Cr[0], yy - Cr[1]))); return dd < r
inner = stad(47); inner = cv2.GaussianBlur(inner.astype(np.float32), (0, 0), 2.5)[..., None]
rgba = np.dstack([trk * trkA[..., None], trkA * 255]).astype(np.float32)
def warp(u):
    return cv2.remap(rgba, (xx - tx * pit * u).astype(np.float32), (yy - ty * pit * u).astype(np.float32), cv2.INTER_LINEAR)
N = 6; frames = []
for i in range(N):
    u = i / N
    f = warp(u) if i == 0 else (warp(u) if u <= .5 else warp(u - 1))
    if .3 < u < .7: f = warp(u) * (1 - (u - .3) / .4) + warp(u - 1) * ((u - .3) / .4)
    f = f * (1 - inner) + rgba * inner
    a0 = f[..., 3:] / 255; a1 = np.clip((a0 - .3) / .45, 0, 1); f = np.dstack([f[..., :3] / np.maximum(a0, .02) * a1, a1 * 255]); f[..., :3] = np.minimum(f[..., :3], 88)
    lim = cv2.GaussianBlur(cv2.dilate((trkA > .5).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1)[..., None]; f = f * np.concatenate([np.ones((H, W, 3), np.float32), np.ones((H, W, 1), np.float32)], 2) * np.minimum(1, lim)
    frames.append(f)

# ---------- Koerper + Fahrgestell
body = clean.copy()
# Hals/Kapuze unter dem Kopf nach oben verlaengern
hm = (cv2.dilate((headM * m > .05).astype(np.uint8), np.ones((5, 5), np.uint8)))
band = ((hm > 0) & (yy > 352) & (yy < 425) & (xx > 372) & (xx < 606)).astype(np.uint8)
body = cv2.inpaint(body, band, 5, cv2.INPAINT_TELEA)
neck = cv2.GaussianBlur((band > 0).astype(np.float32), (0, 0), 1.5) * np.clip((yy - 372) / 18, 0, 1) * np.clip((xx - 384) / 14, 0, 1) * np.clip((600 - xx) / 10, 0, 1)
body = body.astype(np.float32); sk = np.array([58, 84, 128], np.float32)
kk = (ell(545, 405, 46, 34, 0, 5) * (band > 0))[..., None]; body = body * (1 - kk) + sk * kk
lowcut = poly([(222, 940), (330, 936), (334, 944), (420, 956), (408, 960), (398, 1022), (404, 1030), (432, 1040), (498, 1054), (574, 1046), (576, 1008), (560, 985), (548, 962), (600, 968), (650, 968), (690, 962), (745, 940), (758, 915), (760, 880), (760, 640), (800, 560), (800, 300), (200, 300), (200, 940)])
keep = lowcut * (1 - np.clip(stick - circ(*EL, 33), 0, 1)) * (1 - headM)
elb = circ(*EL, 35)
bodyA = np.maximum(alpha * keep, neck * alpha * 0 + np.minimum(neck, m)); bodyA = np.maximum(bodyA, np.minimum(elb, alpha))
# Schuh/Socke: nichts von der Kette mitnehmen
isdark = (cv2.cvtColor(clean, cv2.COLOR_BGR2HSV)[..., 2] < 62) & (yy > 958) & ((xx < 408) | (xx > 548))
dk = cv2.GaussianBlur(cv2.morphologyEx(isdark.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), .8)
bodyA = bodyA * (1 - np.where(yy > 975, dk, 0))

SC = .6; meta = {'scale': SC, 'parts': {}}
def save(name, bgr, a, pre=False):
    a = np.clip(a, 0, 1).astype(np.float32); p = np.dstack([bgr.astype(np.float32) * a[..., None], a * 255]) if not pre else bgr
    ys, xs = np.where(p[..., 3] > 4); x0, x1, y0, y1 = xs.min() - 4, xs.max() + 5, ys.min() - 4, ys.max() + 5
    x0, y0 = max(0, x0), max(0, y0); c = p[y0:y1, x0:x1]
    w, h = round((x1 - x0) * SC), round((y1 - y0) * SC); c = cv2.resize(c, (w, h), interpolation=cv2.INTER_AREA)
    al = np.maximum(c[..., 3:], 1e-3); c = np.dstack([np.clip(c[..., :3] * 255 / al, 0, 255), c[..., 3]]).round().astype(np.uint8)
    cv2.imwrite(f'{out}/{name}.png', c); meta['parts'][name] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]
save('head', head, headM * alpha); save('head_blink', blink, headM * alpha); save('head_happy', happy, headM * alpha)
save('body', body, bodyA); save('stick', clean, stickA); save('bucket', clean, bucketA)
for i, f in enumerate(frames): save(f'track{i}', f, f[..., 3] / 255, pre=True)
meta['pivots'] = dict(neck=[548, 408], elbow=EL, wrist=[882, 920], far=[116, -46], ground=1192, cx=520)
json.dump(meta, open(f'{out}/rig.json', 'w'))
