"""Erzeugt Musik (Marimba/Ukulele/Bass/Trommeln) und Geraeusche per Synthese. Aufruf: audio.py <ziel> [musik|fx]"""
import numpy as np, sys, os, subprocess, wave
out = sys.argv[1]; what = sys.argv[2] if len(sys.argv) > 2 else 'alles'; os.makedirs(out, exist_ok=True); SR = 44100; rs = np.random.RandomState(4)
def T(d): return np.arange(int(d * SR)) / SR
def env(n, a=.004, r=.03): e = np.ones(n); k = int(a * SR); e[:k] = np.linspace(0, 1, k); q = int(r * SR); e[-q:] *= np.linspace(1, 0, q); return e
def mid(m): return 440 * 2 ** ((m - 69) / 12)
NN = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11, H=11)
def nn(s):
    b = NN[s[0]]; i = 1
    if s[1] in '#b': b += 1 if s[1] == '#' else -1; i = 2
    return b + 12 * (int(s[i:]) + 1)
# ---- Instrumente
def marimba(f, d, v=1): t = T(max(d, .5)); return v * (np.sin(2 * np.pi * f * t) * np.exp(-t * 5.5) + .35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 16) + .12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 40)) * env(len(t))
def glock(f, d, v=1): t = T(1.1); return v * .6 * (np.sin(2 * np.pi * f * t) * np.exp(-t * 4) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 8) + .2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 14)) * env(len(t))
def pluck(f, d, v=1, br=.5):
    n = int(SR * max(.35, d * 1.1)); p = int(SR / f); b = rs.uniform(-1, 1, p); b = np.convolve(np.r_[b, b], [.25, .5, .25], 'same')[:p]; o = np.zeros(n); k = .994
    for i in range(0, n, p):
        m = min(p, n - i); o[i:i + m] = b[:m]; b = k * (br * b + (1 - br) * np.roll(b, 1))
    return v * .9 * o * env(n, .002, .06)
def bass(f, d, v=1): t = T(d * .95); return v * (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 5) + .15 * np.sin(6 * np.pi * f * t) * np.exp(-t * 9)) * np.exp(-t * 2.2) * env(len(t), .006, .04)
def flute(f, d, v=1): t = T(d * .96); vb = 1 + .004 * np.sin(2 * np.pi * 5.2 * t) * np.clip(t * 4, 0, 1); ph = 2 * np.pi * np.cumsum(f * vb) / SR; return v * .55 * (np.sin(ph) + .22 * np.sin(2 * ph) + .08 * np.sin(3 * ph) + .02 * rs.randn(len(t))) * env(len(t), .03, .07)
def tuba(f, d, v=1): t = T(d * .8); ph = 2 * np.pi * f * t; return v * .6 * sum(np.sin(k * ph) / k ** 1.5 for k in range(1, 7)) * env(len(t), .02, .06) * np.exp(-t * 1.2)
def kick(v=1): t = T(.22); return v * np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 34)))) * np.exp(-t * 15)
def hp(x, k=1): 
    for _ in range(k): x = np.diff(x, prepend=0)
    return x
def snare(v=1): t = T(.16); return v * (.5 * hp(rs.randn(len(t))) * np.exp(-t * 26) + .4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30))
def hat(v=1, d=.05): t = T(d); return v * .3 * hp(rs.randn(len(t)), 2) * np.exp(-t * 80)
def shaker(v=1): t = T(.08); return v * .22 * hp(rs.randn(len(t)), 1) * np.sin(np.pi * t / .08) ** 2
def wood(v=1, f=900): t = T(.08); return v * .6 * np.sin(2 * np.pi * f * t) * np.exp(-t * 60)
def bell(v=1): t = T(.12); return v * .10 * sum(np.sin(2 * np.pi * f * t) for f in (5200, 6830, 8100)) * np.exp(-t * 30)
CH = {'C': (48, 52, 55, 60), 'F': (53, 57, 60, 65), 'G': (50, 55, 59, 62), 'Am': (57, 60, 64, 69), 'Dm': (50, 57, 62, 65), 'Em': (52, 55, 59, 64), 'G7': (53, 55, 59, 62), 'D': (50, 54, 57, 62), 'Bm': (54, 59, 62, 66), 'A': (52, 57, 61, 64), 'Bb': (53, 58, 62, 65), 'Gm': (55, 58, 62, 67), 'A7': (55, 57, 61, 64), 'E7': (52, 56, 59, 62), 'Eb': (51, 55, 58, 63), 'D7': (54, 57, 60, 62)}
RT = {'C': 36, 'F': 41, 'G': 43, 'Am': 45, 'Dm': 38, 'Em': 40, 'G7': 43, 'D': 38, 'Bm': 47, 'A': 45, 'Bb': 46, 'Gm': 43, 'A7': 45, 'E7': 40, 'Eb': 39, 'D7': 38}
class Song:
    def __init__(s, bpm, bars, bpb=4, swing=0): s.b = 60 / bpm; s.bpb = bpb; s.L = int(round(bars * bpb * s.b * SR)); s.o = np.zeros((s.L + SR * 3, 2)); s.sw = swing
    def at(s, x, beat, pan=0, g=1):
        f = beat % 1; beat = beat + (s.sw if abs(f - .5) < .01 else 0); i = int(beat * s.b * SR); x = x[:len(s.o) - i]; s.o[i:i + len(x), 0] += x * g * (1 - max(0, pan)); s.o[i:i + len(x), 1] += x * g * (1 + min(0, pan))
    def mel(s, inst, notes, start, g=1, pan=0, oct_=0, harm=0):
        b = start
        for tok in notes.split():
            n, d = tok.split(':') if ':' in tok else (tok, '1'); d = eval(d)
            if n != '-': m = nn(n) + 12 * oct_; s.at(inst(mid(m), d * s.b), b, pan, g); (s.at(inst(mid(m + harm), d * s.b), b, -pan, g * .5) if harm else 0)
            b += d
        return b
    def comp(s, chords, start, style, g=.32, bg=.55, bi=bass):
        for i, c in enumerate(chords.split()):
            b = start + i * s.bpb; N = CH[c]; r = RT[c]
            if s.bpb == 3: s.at(bi(mid(r), s.b), b, 0, bg); [s.at(pluck(mid(n + 12), .3), b + k, .3, g * .7) for k in (1, 2) for n in N[1:]]; continue
            s.at(bi(mid(r), s.b * .9), b, 0, bg); s.at(bi(mid(r + (7 if style != 'w' else -5)), s.b * .9), b + 2, 0, bg)
            if style == 'uke': [s.at(pluck(mid(n + 12), .25), b + k + j * .012, .25, g * (.75 if k % 1 else 1)) for k in (0, 1, 1.5, 2.5, 3) for j, n in enumerate(N)]
            if style == 'off': [s.at(pluck(mid(n + 12), .18), b + k, -.25, g) for k in (.5, 1.5, 2.5, 3.5) for n in N[1:]]
            if style == 'arp': [s.at(pluck(mid(N[j % 4] + 12 + 12 * (j // 4 % 2)), .4), b + j * .5, .35 * (-1) ** j, g * 1.3) for j in range(8)]
            if style == 'w': [s.at(glock(mid(N[(j * 3) % 4] + 24), .4), b + j * .5, .4 * (-1) ** j, g * .35) for j in range(8)]
    def drums(s, a, z, kind):
        for b in range(int(a), int(z)):
            k = b % s.bpb
            if kind == 'pop': s.at(kick(), b, 0, .75 if k in (0, 2) else 0); s.at(snare(), b, 0, .42 if k in (1, 3) else 0); s.at(hat(), b, .2, .8); s.at(hat(), b + .5, .2, .55); s.at(shaker(), b + .5, -.3, .8)
            if kind == 'soft': s.at(kick(), b, 0, .55 if k in (0, 2) else 0); s.at(wood(1, 1050 if k == 1 else 800), b, -.2, .3 if k in (1, 3) else 0); s.at(shaker(), b, .3, .7); s.at(shaker(), b + .5, .3, 1)
            if kind == 'work': s.at(kick(), b, 0, .8); s.at(wood(1, 640), b + .5, .3, .4); s.at(snare(), b, 0, .4 if k in (1, 3) else 0); s.at(anvil(), b, -.4, .16 if k == 3 else 0); s.at(hat(), b + .5, .2, .7)
            if kind == 'west': s.at(kick(), b, 0, .6 if k in (0, 2) else 0); [s.at(wood(1, 720 if j % 2 else 560), b + q, .25 * (-1) ** j, .32) for j, q in enumerate((0, .5, .75))]; s.at(snare(), b, 0, .25 if k in (1, 3) else 0)
            if kind == 'bells': s.at(kick(), b, 0, .5 if k in (0, 2) else 0); [s.at(bell(), b + q, .1, .8 if q == 0 else .45) for q in (0, .5)]; s.at(snare(), b, 0, .16 if k in (1, 3) else 0)
    def save(s, name, vol=.8):
        x = s.o[:s.L].copy(); tail = s.o[s.L:]; x[:len(tail)] += tail[:len(x)]   # Ausklang an den Anfang: nahtlose Schleife
        d = np.zeros_like(x)
        for dl, g in ((.031, .16), (.053, .13), (.087, .1), (.131, .07)): d += np.roll(x, int(dl * SR), 0)[:, ::-1] * g
        x += d; x = np.tanh(x / np.abs(x).max() * 1.5) * vol; w16(f'{out}/{name}.wav', x)
        # exakt loopbar: 1 Durchlauf + 60 ms Ueberlappung am Ende
        y = np.vstack([x, x[:int(.06 * SR)]]); w16(f'{out}/{name}.wav', y); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{out}/{name}.wav', '-codec:a', 'libmp3lame', '-b:a', '112k', f'{out}/{name}.mp3'], check=True); os.remove(f'{out}/{name}.wav'); print(name, round(s.L / SR, 4), 's'); LEN[name] = s.L / SR
def anvil(v=1): t = T(.35); return v * sum(np.sin(2 * np.pi * f * t) * a for f, a in ((1870, 1), (2790, .6), (4210, .5))) * np.exp(-t * 14)
LEN = {}
def w16(p, x, sr=SR):
    x = np.atleast_2d(x.T).T; w = wave.open(p, 'wb'); w.setnchannels(x.shape[1]); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x, -1, 1) * 32000).astype('<i2').tobytes()); w.close()
def musik():
    # Titel: eigene froehliche Melodie
    s = Song(116, 16, swing=.08); A = 'E5:.5 G5:.5 C6 A5:.5 G5:.5 E5 | D5:.5 E5:.5 G5 E5 - | F5:.5 A5:.5 C6 A5:.5 F5:.5 A5 | G5:1.5 E5:.5 D5 - |'.replace('|', ''); A2 = 'E5:.5 G5:.5 C6 A5:.5 G5:.5 E5 D5:.5 E5:.5 G5 E5 - F5:.5 G5:.5 A5 B5:.5 A5:.5 B5 C6:2 - G5'
    B = 'A5:.5 A5:.5 C6 A5 F5 G5:.5 G5:.5 C6 G5 E5 F5:.5 F5:.5 A5 F5 D5 E5:.5 F5:.5 G5 - G5 A5:.5 A5:.5 C6 A5 F5 G5:.5 G5:.5 C6 G5 E5 D5:.5 E5:.5 F5 A5 B5 C6:2 - -'
    s.mel(marimba, A, 0, .8); s.mel(marimba, A2, 16, .8); s.mel(flute, B, 32, .55, .1); s.mel(glock, B, 32, .25, -.2)
    s.comp('C G F G C G G C', 0, 'uke'); s.comp('F C Dm C F C G C', 32, 'uke'); s.drums(0, 64, 'pop'); s.save('m_titel')
    # Wiese: Alle meine Entchen (trad.) + eigener B-Teil
    s = Song(120, 24, swing=.06); E = 'C5 D5 E5 F5 G5:2 G5:2 A5 A5 A5 A5 G5:4 A5 A5 A5 A5 G5:4 F5 F5 F5 F5 E5:2 E5:2 G5 G5 G5 G5 C5:4'
    s.mel(marimba, E, 0, .75, .1); s.mel(glock, E, 0, .22, -.3, 1); V = 'C5:.5 E5:.5 D5:.5 F5:.5 E5:.5 G5:.5 F5:.5 A5:.5 G5 E5 G5:2 A5:.5 C6:.5 A5:.5 F5:.5 A5:.5 C6:.5 A5 G5:.5 E5:.5 G5 G5:2 A5:.5 C6:.5 A5:.5 F5:.5 A5:.5 C6:.5 A5 G5:.5 E5:.5 G5 G5:2 F5:.5 A5:.5 F5:.5 D5:.5 F5:.5 A5:.5 F5 E5:.5 G5:.5 E5:.5 C5:.5 E5:2 G5:.5 F5:.5 E5:.5 D5:.5 G5:.5 B5:.5 G5 C5 E5 C5:2'
    s.mel(flute, 'E5:1.5 F5:.5 G5 C6 B5:2 A5:2 A5:1.5 B5:.5 C6 A5 G5:4 F5:1.5 G5:.5 A5 F5 E5:2 G5:2 D5:1.5 E5:.5 F5 D5 G5:4', 32, .5, .15); s.mel(marimba, V, 64, .72, .1)
    s.comp('C C F C F C G C C F F C F C Dm G C C F C F C G C', 0, 'uke'); s.drums(0, 96, 'soft'); s.save('m_g')
    # Baustelle: Arbeitsgroove, eigene Melodie
    s = Song(126, 16); m = 'G4:.5 G4:.5 C5 E5 C5:.5 E5:.5 G5:1.5 E5:.5 C5 - A5:.5 A5:.5 G5 E5 C5:.5 D5:.5 E5:1.5 D5:.5 G4 - G4:.5 G4:.5 C5 E5 C5:.5 E5:.5 G5:1.5 A5:.5 G5 - F5:.5 F5:.5 E5 D5 B4:.5 D5:.5 C5:2 - -'
    n = 'A5:.5 G5:.5 F5:.5 A5:.5 C6 A5 G5:.5 F5:.5 E5:.5 G5:.5 C6 G5 F5:.5 E5:.5 D5:.5 F5:.5 A5 F5 E5:.5 D5:.5 E5:.5 F5:.5 G5:2 A5:.5 G5:.5 F5:.5 A5:.5 C6 A5 G5:.5 F5:.5 E5:.5 G5:.5 C6 G5 F5 D5:.5 F5:.5 B4 D5 C5 G4 C5 -'
    s.mel(marimba, m, 0, .8, 0, 0, -12); s.mel(marimba, n, 32, .75, 0); s.mel(glock, n, 32, .2, .3, 1); s.comp('C C Am G C C G C F C Dm C F C G C', 0, 'off', .3, .6, tuba); s.drums(0, 64, 'work'); s.save('m_b')
    # Steinbruch: Western-Trab in d-Moll/F
    s = Song(112, 16); m = 'D5:.5 F5:.5 A5 A5:.5 G5:.5 F5 G5:.5 F5:.5 E5 C5:2 D5:.5 F5:.5 A5 A5:.5 Bb5:.5 C6 A5:3 - D5:.5 F5:.5 A5 A5:.5 G5:.5 F5 G5:.5 A5:.5 G5 E5:2 F5:.5 E5:.5 D5 E5 C#5 D5:3 -'
    n = 'F5:1.5 G5:.5 A5 C6 C6 A5 F5:2 G5:1.5 A5:.5 Bb5 G5 A5:4 F5:1.5 G5:.5 A5 C6 D6 C6 A5:2 Bb5 A5 G5 E5 D5:4'
    s.mel(pluck, m, 0, .75, .1); s.mel(marimba, m, 0, .35, -.2); s.mel(flute, n, 32, .52, .1); s.comp('Dm C Dm A Dm C A Dm F F C F F Dm Gm Dm'.replace(' A ', ' A7 '), 0, 'arp', .26, .55); s.drums(0, 64, 'west'); s.save('m_q')
    # Winter: Jingle Bells (1857) + eigener Teil
    s = Song(118, 24); J = 'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4'
    s.mel(glock, J, 0, .55, .1); s.mel(marimba, J, 0, .5, -.1); s.mel(flute, 'G5:2 E5:2 C6:3 B5 A5:2 F5:2 G5:4 F5:2 A5:2 G5:2 E5:2 D5:2 E5:1 F5:1 G5:4'.replace(':1 ', ' '), 64, .45, .1); s.comp('C C C C F C D7 G C C C C F C G C C Am F C F C Dm G', 0, 'w', .34, .5); s.comp('C C C C F C D7 G C C C C F C G C C Am F C F C Dm G', 0, 'off', .16, 0); s.drums(0, 96, 'bells'); s.save('m_w')
    # Boss: treibend, a-Moll, eigene Melodie
    s = Song(148, 16); m = 'A4:.5 A4:.5 C5:.5 A4:.5 E5 D5:.5 C5:.5 | B4:.5 C5:.5 D5:.5 B4:.5 E4 - | A4:.5 A4:.5 C5:.5 A4:.5 F5 E5:.5 D5:.5 | E5:.5 F5:.5 E5:.5 D5:.5 E5 - |'.replace('|', ''); n = 'A5:1.5 G5:.5 F5 E5 F5:1.5 E5:.5 D5 C5 B4:.5 C5:.5 D5:.5 E5:.5 F5 G#4 A4:3 - A5:1.5 G5:.5 F5 E5 F5:1.5 E5:.5 D5 C5 E5:.5 D5:.5 C5:.5 B4:.5 C5 B4 A4:3 -'
    s.mel(marimba, m, 0, .8, .1, 0, -12); s.mel(marimba, m, 16, .8, .1, 0, -12); s.mel(pluck, m, 16, .5, -.2, 1); s.mel(marimba, n, 32, .75); s.mel(flute, n, 32, .4, .2); s.comp('Am Em Dm E7 Am Em Dm E7 Dm Am E7 Am Dm Am E7 Am', 0, 'off', .26, .7, tuba); s.drums(0, 64, 'pop'); s.drums(0, 64, 'work'); s.save('m_boss')
    # Mega: kurze, ueberdrehte Schleife
    s = Song(168, 4); m = 'C5:.5 E5:.5 G5:.5 E5:.5 C6:.5 G5:.5 E5:.5 G5:.5 D5:.5 F5:.5 A5:.5 F5:.5 D6:.5 A5:.5 F5:.5 A5:.5 E5:.5 G5:.5 B5:.5 G5:.5 E6:.5 B5:.5 G5:.5 B5:.5 F5:.5 A5:.5 C6:.5 A5:.5 G5:.5 B5:.5 D6:.5 B5:.5'
    s.mel(marimba, m, 0, .8, .1); s.mel(glock, m, 0, .28, -.2, 1); s.comp('C Dm Em G', 0, 'off', .28, .7, tuba); s.drums(0, 16, 'pop'); s.save('m_mega')
    open(f'{out}/len.js', 'w').write('var MUSLEN=' + repr({k: round(v, 5) for k, v in LEN.items()}) + ';\n')
def fx():
    F = {}; SW = lambda f0, f1, d, k=1: np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (T(d) / d) ** k) / SR)
    def seq(inst, ns, dt, g=1, d=.3): 
        o = np.zeros(int((len(ns) * dt + 1.3) * SR)); 
        for i, n in enumerate(ns): x = inst(mid(n), d); a = int(i * dt * SR); o[a:a + len(x)] += x * g
        return o
    def noise(d, lo=1, cut=.2): x = rs.randn(int(d * SR)); k = max(1, int(lo)); return np.convolve(x, np.ones(k) / k, 'same') * np.sqrt(k)
    t = T(.28); F['jump'] = (SW(260, 640, .28, .7) + .3 * SW(520, 1280, .28, .7)) * np.exp(-t * 7) * env(len(t)) * .7
    t = T(.34); F['jump2'] = (SW(420, 980, .34, .6) * (1 + .5 * np.sin(2 * np.pi * 26 * t))) * np.exp(-t * 6) * env(len(t)) * .55
    for i, n in enumerate((84, 86, 88, 91, 93, 96)): t = T(.3); F[f'nut{i}'] = (np.sin(2 * np.pi * mid(n) * t) + .5 * np.sin(2 * np.pi * mid(n) * 2.76 * t) * np.exp(-t * 12)) * np.exp(-t * 13) * env(len(t), .001) * .5
    F['star'] = seq(glock, [72, 76, 79, 84, 88, 91], .07, .8)[:int(1.4 * SR)]
    F['power'] = seq(marimba, [60, 64, 67, 72, 76, 79, 84], .055, .8)[:int(.9 * SR)]
    t = T(.22); F['land'] = (np.sin(2 * np.pi * 85 * t) * np.exp(-t * 26) + .12 * noise(.22, 9) * np.exp(-t * 34)) * .7
    t = T(.5); F['slam'] = (SW(150, 38, .5, .5) * np.exp(-t * 7) + .3 * noise(.5, 14) * np.exp(-t * 9)) * .95
    t = T(.32); F['dig'] = (.35 * noise(.32, 5) * np.sin(np.pi * t / .32) ** 2 + .15 * SW(180, 320, .32) * np.sin(np.pi * t / .32)) * .8
    t = T(.42); F['sand'] = noise(.42, 4) * np.sin(np.pi * np.minimum(1, t / .42)) ** 1.4 * np.exp(-t * 4) * .5
    t = T(.28); F['scrape'] = (.3 * hp(noise(.28, 3)) * (.5 + .5 * np.sin(2 * np.pi * 42 * t)) + .1 * np.sin(2 * np.pi * 210 * t)) * np.exp(-t * 11) * .8
    t = T(.45); F['crate'] = sum(np.roll(np.pad(np.sin(2 * np.pi * f * T(.1)) * np.exp(-T(.1) * 45), (0, len(t) - len(T(.1)))), int(d * SR)) for f, d in ((420, 0), (560, .03), (350, .07), (690, .1), (480, .15), (300, .21))) * .6 + .25 * noise(.45, 3) * np.exp(-t * 16)
    t = T(.6); F['rock'] = (.55 * noise(.6, 22) * np.exp(-t * 7) + .25 * noise(.6, 6) * np.exp(-t * 14) + .6 * np.sin(2 * np.pi * 62 * t) * np.exp(-t * 12)) * .9
    t = T(.16); F['crack'] = (.5 * noise(.16, 5) * np.exp(-t * 38) + .6 * np.sin(2 * np.pi * 180 * t) * np.exp(-t * 35)) * .8
    t = T(.55); F['boing'] = np.sin(2 * np.pi * np.cumsum(180 + 420 * t / .55 + 60 * np.sin(2 * np.pi * 17 * t) * np.exp(-t * 4)) / SR) * np.exp(-t * 5) * env(len(t)) * .75
    t = T(.35); F['bonk'] = (np.sin(2 * np.pi * np.cumsum(520 - 260 * t / .35 + 40 * np.sin(2 * np.pi * 30 * t)) / SR) * np.exp(-t * 9) + .4 * np.sin(2 * np.pi * 150 * t) * np.exp(-t * 28)) * .75
    t = T(.5); F['hurt'] = (SW(480, 170, .5, .8) * (1 + .3 * np.sin(2 * np.pi * 13 * t))) * np.exp(-t * 5) * env(len(t)) * .6
    F['die'] = seq(marimba, [67, 64, 60, 55], .16, .8)[:int(1.1 * SR)]; F['check'] = seq(glock, [79, 84], .11, .7)[:int(.9 * SR)]; F['ui'] = seq(marimba, [79], .1, .6)[:int(.25 * SR)]; F['ok'] = seq(marimba, [72, 79], .07, .8)[:int(.5 * SR)]; F['back'] = seq(marimba, [72, 65], .07, .6)[:int(.5 * SR)]
    t = T(.18); F['mole'] = SW(300, 520, .18) * np.sin(np.pi * t / .18) * .4; t = T(.2); F['cone'] = (np.sin(2 * np.pi * 310 * t) * np.exp(-t * 30) + .5 * np.sin(2 * np.pi * 470 * t) * np.exp(-t * 40)) * .7
    t = T(.9); F['splash'] = (.5 * noise(.9, 7) * np.exp(-t * 6) + .4 * SW(420, 120, .9, .4) * np.exp(-t * 9)) * .75
    t = T(.7); F['balloon'] = SW(330, 990, .7) * np.sin(np.pi * t / .7) * .3
    def horn(d): t = T(d); return sum(np.sign(np.sin(2 * np.pi * f * t)) * .16 + np.sin(2 * np.pi * f * t) * .3 for f in (233, 294, 349)) * env(len(t), .02, .06)
    F['horn'] = np.r_[horn(.22), np.zeros(int(.08 * SR)), horn(.6)] * .6; F['honk'] = horn(.3) * .5
    o = np.zeros(int(3.6 * SR)); 
    for b, ns in ((0, (60, 64, 67)), (.18, (60, 64, 67)), (.36, (60, 64, 67)), (.54, (67, 72, 76)), (.98, (65, 69, 72)), (1.2, (67, 71, 74)), (1.42, (67, 72, 76, 84))):
        for n in ns: u, v = tuba(mid(n), 1.0 if b > 1.4 else .3) * .5, marimba(mid(n + 12), .5) * .5; x = np.zeros(max(len(u), len(v))); x[:len(u)] += u; x[:len(v)] += v; a = int(b * SR); o[a:a + len(x)] += x * .55
    for i, n in enumerate((84, 88, 91, 96, 100)): x = glock(mid(n), 1); a = int((1.5 + i * .08) * SR); o[a:a + len(x)] += x * .3
    F['fanfare'] = o * .8
    # ---- Version 2
    def lay(d, *xs):
        o = np.zeros(int(d * SR))
        for at_, x in xs: a = int(at_ * SR); x = x[:len(o) - a]; o[a:a + len(x)] += x
        return o
    F['mutate'] = lay(1.0, *[(i * .045, (lambda t, f: np.sin(2 * np.pi * f * t + 2.2 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 14)) * np.exp(-t * 11) * env(len(t)))(T(.2), mid(n)) * .5) for i, n in enumerate((55, 62, 59, 66, 62, 69, 66, 73, 69, 76, 73, 80, 79, 86))])
    F['key'] = seq(glock, [79, 84, 91, 96], .05, .7)[:int(.8 * SR)]; F['combo'] = seq(marimba, [76, 83], .045, .8)[:int(.35 * SR)]
    t = T(.2); F['gunshot'] = (SW(1150, 170, .2, .5) * np.exp(-t * 16) + .35 * noise(.2, 3) * np.exp(-t * 30) + .5 * np.sin(2 * np.pi * 95 * t) * np.exp(-t * 22)) * .7
    t = T(.5); F['whirl'] = noise(.5, 5) * (.45 + .55 * np.sin(2 * np.pi * 15 * t) ** 2) * np.sin(np.pi * t / .5) * .55 + .12 * SW(240, 620, .5) * np.sin(np.pi * t / .5)
    t = T(.3); F['roll'] = noise(.3, 6) * np.sin(np.pi * t / .3) ** 1.5 * .5 + .2 * SW(520, 210, .3) * np.sin(np.pi * t / .3)
    t = T(.22); F['kick'] = (SW(260, 70, .22, .4) * np.exp(-t * 18) + .5 * noise(.22, 2) * np.exp(-t * 60)) * .9
    t = T(1.3); F['boom'] = (.8 * noise(1.3, 30) * np.exp(-t * 3.6) + .4 * noise(1.3, 7) * np.exp(-t * 8) + .9 * SW(110, 30, 1.3, .4) * np.exp(-t * 4)) * .95
    t = T(.12); F['block'] = (SW(420, 880, .12) * np.exp(-t * 18) + .5 * np.sin(2 * np.pi * 240 * t) * np.exp(-t * 40)) * .7
    t = T(.4); F['brick'] = (.5 * noise(.4, 4) * np.exp(-t * 15) + .35 * noise(.4, 12) * np.exp(-t * 9)) * .85 + .3 * np.sin(2 * np.pi * 130 * t) * np.exp(-t * 20)
    F['bossin'] = lay(1.9, (0, tuba(mid(38), .28) * 1.2), (.3, tuba(mid(38), .28) * 1.2), (.6, tuba(mid(38), 1.3) * 1.2 + tuba(mid(44), 1.3) + tuba(mid(50), 1.3) * .6)) * .8
    t = T(.45); F['bosshit'] = (np.sin(2 * np.pi * np.cumsum(330 - 210 * t / .45 + 60 * np.sin(2 * np.pi * 24 * t)) / SR) * np.exp(-t * 8) + .6 * noise(.45, 9) * np.exp(-t * 16) + .5 * np.sin(2 * np.pi * 70 * t) * np.exp(-t * 14)) * .8
    t = T(.7); F['launch'] = (.9 * noise(.7, 24) * np.exp(-t * 9) + SW(130, 40, .7, .4) * np.exp(-t * 8)) * .7 + .28 * SW(380, 1300, .7, .6) * np.sin(np.pi * t / .7)
    t = T(.9); F['pfiff'] = np.sin(2 * np.pi * np.cumsum(520 + 700 * np.sin(np.pi * np.minimum(1, t / .8)) ** 1.4 + 12 * np.sin(2 * np.pi * 7 * t)) / SR) * np.sin(np.pi * t / .9) ** .6 * .38
    t = T(.8); F['zip'] = (np.sign(np.sin(2 * np.pi * np.cumsum(60 + 150 * t / .8) / SR)) * .12 + .3 * hp(noise(.8, 2)) * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(20 + 60 * t) / SR))) * np.sin(np.pi * t / .8) * .8
    F['pipe'] = lay(.6, *[(i * .13, (lambda t: SW(300 - i * 40, 90, .12) * np.exp(-t * 12))(T(.12)) * .8) for i in range(4)])
    t = T(.13); F['jetp'] = noise(.13, 8) * np.sin(np.pi * t / .13) * .4
    t = T(.35); F['kling'] = sum(np.sin(2 * np.pi * f * t) * a for f, a in ((1480, .5), (2230, .3), (3350, .25))) * np.exp(-t * 13) * .6
    def rev(d, f0, f1): t = T(d); ph = 2 * np.pi * np.cumsum(f0 + (f1 - f0) * (t / d) ** .7) / SR; return sum(np.sin(k * ph + k) / k ** .8 for k in range(1, 7)) * .3 * env(len(t), .01, .08) * (.75 + .25 * np.sin(ph / 2))
    F['rev'] = rev(.75, 45, 150) * .9; F['bye'] = lay(1.3, (0, rev(.5, 70, 170)), (.45, horn(.12) * .5), (.62, horn(.16) * .45), (.8, rev(.5, 150, 80) * .5))
    F['bagger'] = lay(1.5, (0, rev(.6, 40, 170) * .8), (.42, horn(.13) * .55), (.60, horn(.34) * .6), (.5, seq(glock, [72, 76, 79, 84], .06, .5)[:int(.9 * SR)]))
    t = T(.5); F['mega'] = (np.sin(2 * np.pi * np.cumsum(70 + 160 * (t / .5) ** 2) / SR) + .4 * np.sin(4 * np.pi * np.cumsum(70 + 160 * (t / .5) ** 2) / SR)) * env(len(t), .02, .1) * .7; F['shrink'] = SW(620, 170, .5, .8) * (1 + .4 * np.sin(2 * np.pi * 18 * t)) * np.exp(-t * 3) * .5 * env(len(t))
    t = T(.35); F['demut'] = SW(760, 210, .35, .7) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 22 * t))) * np.exp(-t * 5) * .5 * env(len(t))
    P = 44100 // 1; n = int(SR * 1.0); t = np.arange(n) / SR; b = np.zeros(n)   # Motorschnurren, exakt 1 s Schleife
    for f, a in ((28, .5), (56, .7), (84, .45), (112, .3), (168, .15)): b += a * np.sin(2 * np.pi * f * t + a * 3)
    F['motor'] = b * (.75 + .25 * np.sin(2 * np.pi * 14 * t)) * .32
    for k, x in F.items():
        x = np.asarray(x); m = np.abs(x).max(); x = x / m * min(.92, max(.3, m)) if m > .92 else x; w16(f'{out}/{k}.wav', x[::2] if k != 'motor' else x[::2], SR // 2)
    print(len(F), 'Geraeusche', sum(os.path.getsize(f'{out}/{k}.wav') for k in F) // 1024, 'KB')
if what in ('alles', 'fx'): fx()
if what in ('alles', 'musik'): musik()
