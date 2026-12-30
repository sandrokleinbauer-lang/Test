/* Zeichnet Welt und Figur */
var View = (function () {
  'use strict';
  var T = 64, cam = { x: 0, y: 2.5, z: 1, sh: 0, tx: 0 }, TS = 64, W = 1280, H = 720, w = null, L = null, deco = [], parts = [], clock = 0, th = 'g', hero = { f: 0, arm: -24, bk: -10, head: 0, hv: 0, blink: 0, bt: 2, vx: 0, bob: 0, paint: '' }, weather = [], loadN = 0;
  var SKY = { g: { t: [.27, .62, .93], b: [.80, .93, 1], sun: [1, .96, .75], sx: .78, sy: .17, tint: [1, 1, 1] }, b: { t: [.36, .66, .90], b: [1, .93, .80], sun: [1, .93, .7], sx: .22, sy: .16, tint: [1, .985, .96] }, q: { t: [.55, .38, .62], b: [1, .74, .50], sun: [1, .80, .50], sx: .7, sy: .38, tint: [1, .94, .88] }, w: { t: [.20, .24, .52], b: [.80, .70, .88], sun: [.95, .95, 1], sx: .8, sy: .15, tint: [.93, .95, 1.0] } };
  function sx(x) { return (x - cam.x) * TS + W / 2; } function sy(y) { return H / 2 - (y - cam.y) * TS; }
  function rnd(s) { var x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  /* ---- Matrizen fuer die Figur */
  function mul(a, b) { return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; }
  function rot(d, p) { var r = d * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, p[0] - c * p[0] + s * p[1], p[1] - s * p[0] - c * p[1]]; }
  function part(n, M, al, col) { var q = RIG.parts[n]; if (!q) return; var f = n; if (hero.paint && (n === 'body' || n === 'stick' || n === 'bucket') && Gfx.frames['P' + n]) f = 'P' + n; Gfx.sprM(f, mul(M, [q[2], 0, 0, q[3], q[0], q[1]]), al, col); }
  var K = 3.3 / 1170;
  /* Figur an Bildschirmposition; s = Punkte je Kachel */
  function drawHero(X, Y, s, o) {
    var P = RIG.piv, k = K * s, sq = o.squash || 0, M = mul(mul([1, 0, 0, 1, X, Y], rot(-(o.ang || 0) * 57.3, [0, 0])), [k * (o.face || 1) * (1 + sq), 0, 0, k * (1 - sq), 0, 0]); M = mul(M, [1, 0, 0, 1, -500, -1183]);
    var al = o.al === undefined ? 1 : o.al, tf = 'track' + (Math.floor(o.f || 0) % 6 + 6) % 6, F = mul(M, [1, 0, 0, 1, P.far[0], P.far[1]]);
    part(tf, F, al, [.72, .72, .76]); part(tf, M, al);
    var B = mul(M, [1, 0, 0, 1, 0, o.bob || 0]), AR = mul(B, rot(o.arm, P.elbow)), BK = mul(AR, rot(o.bk, P.wrist));
    part('bucket', BK, al);
    if (o.load) { var m = mul(BK, [1, 0, 0, 1, 930, 1010]); Gfx.spr('dot', m[4], m[5], s * 1.0, 0, 1, .7, al, [.92, .73, .43]); }
    part('body', B, al); part('stick', AR, al);
    var HM = mul(B, rot(o.head || 0, P.neck)); part(o.eyes === 2 ? 'head_happy' : o.eyes === 1 ? 'head_blink' : 'head', HM, al);
    if (o.helm) { var hk = 191 / 96, a = Gfx.frames.helmet; if (a) Gfx.sprM('helmet', mul(HM, [hk, .06, -.06, hk, 497, 142]), al); }
  }
  function heroPose(p, dt) {
    var h = hero, v = p.vx, moving = Math.abs(v) > .3 || p.moving, ta = -26, tb = -8;
    h.f += dt * Math.max(-15, Math.min(15, (p.moving ? 3 : v * p.face) * 4)); h.bob = moving && p.gr ? Math.sin(clock * 34) * 3 : Math.sin(clock * 3.2) * 3;
    if (p.idle > 1.2) { ta = -4 + Math.sin(clock * 2) * 3; tb = Math.sin(clock * 2 + 1) * 4; }
    if (!p.gr) { ta = p.vy > 0 ? -72 : -46; tb = p.vy > 0 ? -44 : -14; }
    if (p.stomp) { ta = 14; tb = 30; }
    var sp = 14;
    if (p.dig) { var d = p.dig / .44; if (d < .28) { ta = -92; tb = -58; sp = 34; } else if (d < .55) { ta = 10; tb = 8; sp = 46; } else { ta = -34; tb = 48; sp = 26; } }
    if (p.load) { d = p.load; if (d < .22) { ta = 6; tb = 20; } else if (d < .42) { ta = -20; tb = 55; } else if (d < .72) { ta = -96; tb = 20; } else { ta = -84; tb = -70; } sp = 16; }
    if (p.spin > 0) { h.arm = -90 - (.55 - p.spin) / .55 * 360 + 360 * 0; h.bk += (-40 - h.bk) * .3; } else { if (h.arm < -200) h.arm += 360; h.arm += (ta - h.arm) * Math.min(1, dt * sp); h.bk += (tb - h.bk) * Math.min(1, dt * sp); }
    var acc = (v - h.vx) / Math.max(dt, .001); h.vx = v; var th_ = Math.max(-11, Math.min(11, -acc * p.face * .22 + (p.gr ? 0 : p.vy * .45) + (p.happy > 0 ? Math.sin(clock * 11) * 6 : Math.sin(clock * 1.7) * 1.4))); h.hv += (th_ - h.head) * 120 * dt - h.hv * 11 * dt; h.head += h.hv * dt; h.head = Math.max(-13, Math.min(13, h.head));
    h.bt -= dt; if (h.bt < 0) { h.blink = .13; h.bt = 1.6 + Math.random() * 3; } h.blink -= dt;
    h.eyes = p.happy > 0 ? 2 : p.inv > 1.1 || h.blink > 0 || p.stomp ? 1 : 0;
  }
  /* ---- Deko verteilen */
  var DC = { g: [['d_tree', 6, 1.15, 0], ['d_apple', 4, 1.05, 0], ['d_poplar', 3, 1.1, 0], ['d_bush', 6, 1, 0], ['d_flowA', 5, 1, 1], ['d_flowB', 5, 1, 1], ['d_flowC', 5, 1, 1], ['d_shroom', 4, 1, 1], ['d_fence', 4, 1.1, 0], ['d_cow', 2, 1, 0]], b: [['d_dixi', 2.4, 1.1, 0], ['d_barrier', 4, 1.05, 0], ['d_pipes', 3, 1, 0], ['d_mixer', 1.8, 1.1, 0], ['d_bricks', 4, 1.05, 0], ['d_flood', 3, 1.1, 0], ['d_barrel', 4, .95, 0], ['d_bush', 2, .9, 0], ['d_flowB', 2, .9, 1], ['d_tree', 1.5, 1, 0]], q: [['d_cactus', 6, 1.1, 0], ['d_cart', 3, 1.05, 0], ['d_pillar', 4, 1, 0], ['d_barrel', 2, .95, 0], ['d_flood', 1.5, 1, 0], ['d_barrier', 1.5, 1, 0]], w: [['d_pinesnow', 8, 1.15, 0], ['d_pine', 2, 1, 0], ['d_bushsnow', 5, 1, 0], ['d_snowman', 2.4, 1, 0], ['d_igloo', 1.4, 1.1, 0], ['d_lantern', 4, 1.15, 0], ['d_sled', 2, 1, 0], ['d_fence', 2.5, 1.1, 0]] };
  function flat(x, r) { var a = w.gh(x - r), b = w.gh(x), c = w.gh(x + r); return a !== null && b !== null && c !== null && Math.abs(a - b) < .32 && Math.abs(c - b) < .32; }
  function place() {
    deco = []; var tot = 0, D = DC[th], i, x = 1.5, s = 3, lastBig = -9, lastN = ''; D.forEach(function (d) { tot += d[1]; });
    while (x < L.len - 1) {
      s++; var q = rnd(s + L.len) * tot, d = D[0]; for (i = 0; i < D.length; i++) { q -= D[i][1]; if (q <= 0) { d = D[i]; break; } } var a = Gfx.frames[d[0]], r = a ? a.w / 96 / 2 * .8 : 1, big = !d[3];
      if (a && d[0] !== lastN && x > lastBig + r && flat(x, Math.min(2, r)) && !(x > w.goal - 3 && x < w.goal + 9 && big)) { var clear = w.solids.every(function (o) { return Math.abs(o.x - x) > (big ? r * .6 : 1.2); }) && w.piles.every(function (o) { return Math.abs(o.x - x) > 1.4; }) && w.lights.every(function (o) { return Math.abs(o.x - x) > 1; }) && w.cones.every(function (o) { return Math.abs(o.x - x) > .8; }); if (clear) { deco.push({ n: d[0], x: x, y: w.gh(x), s: d[2] * (.88 + rnd(s * 3) * .26), f: d[3] && rnd(s * 7) < .55 ? 1 : 0, fl: d[0] === 'd_mixer' || d[0] === 'd_cart' ? 1 : rnd(s * 5) < .5 ? -1 : 1, sw: big ? .5 : 1 }); lastN = d[0]; if (big) lastBig = x + r; } }
      x += .8 + rnd(s * 9) * 1.7;
    }
    weather = []; var n = th === 'w' ? 60 : th === 'q' ? 22 : 16; for (i = 0; i < n; i++) weather.push({ x: rnd(i * 3) * 1500, y: rnd(i * 5) * 760, v: .5 + rnd(i * 7), s: .5 + rnd(i * 11) });
  }
  function setWorld(world) { w = world; L = w.L; th = L.th; place(); parts = []; cam.x = w.p.x + 3; cam.y = w.p.y + 2.5; cam.z = 1; hero.head = 0; hero.hv = 0; hero.vx = 0; }
  /* ---- Teilchen */
  function pt(o) { if (parts.length > 260) parts.shift(); o.t = 0; o.r = o.r || Math.random() * 6.28; o.vr = o.vr || 0; o.g = o.g === undefined ? 14 : o.g; parts.push(o); }
  function burst(n, x, y, f) { for (var i = 0; i < n; i++) pt(f(i, x, y)); }
  function R(a, b) { return a + Math.random() * (b - a); }
  var DUST = { g: [.72, .62, .48], b: [.90, .74, .50], q: [.93, .70, .50], w: [.95, .97, 1] }, SAND = { g: [.93, .75, .46], b: [.93, .75, .46], q: [.93, .72, .46], w: [.90, .95, 1] };
  function dust(n, x, y, v) { burst(n, x, y, function () { return { n: 'dot', x: x + R(-.5, .5), y: y + R(0, .15), vx: R(-v, v), vy: R(.3, 1.6), g: -.5, l: R(.35, .7), s: R(.35, .8), s2: 1.7, c: DUST[th], a: .5 }; }); }
  function sparks(n, x, y, c, v) { burst(n, x, y, function (i) { var a = i / n * 6.28 + R(0, .5); return { n: 'spark', x: x, y: y, vx: Math.cos(a) * v * R(.5, 1), vy: Math.sin(a) * v * R(.5, 1), g: 2, l: R(.4, .8), s: R(.35, .75), s2: .1, c: c, a: 1, vr: R(-6, 6), add: 1 }; }); }
  function bits(n, x, y, names, v, s) { burst(n, x, y, function (i) { return { n: names[i % names.length], x: x + R(-.4, .4), y: y + R(-.3, .5), vx: R(-v, v), vy: R(3, 9), g: 24, l: R(.7, 1.2), s: s * R(.6, 1.2), s2: .6, a: 1, vr: R(-9, 9) }; }); }
  function sand(n, x, y, dir) { burst(n, x, y, function () { return { n: 'dot', x: x + R(-.5, .5), y: y + R(-.2, .4), vx: R(-2, 2) + (dir || 0) * R(1, 3), vy: R(3, 8.5), g: 20, l: R(.5, 1), s: R(.12, .34), s2: .7, c: SAND[th], a: 1 }; }); }
  var CF = [[1, .3, .3], [1, .8, .15], [.3, .75, 1], [.4, .9, .4], [1, .5, .8]];
  function confetti(n, x, y) { burst(n, x, y, function (i) { return { n: 'px', x: x + R(-7, 7), y: y + R(3, 7), vx: R(-1, 1), vy: R(-1, 2), g: 1.6, l: R(2.5, 4.5), s: R(.13, .26), s2: 1, c: CF[i % 5], a: 1, vr: R(-7, 7), sw: R(2, 6) }; }); }
  function event(e) {
    switch (e.t) {
      case 'jump': dust(6, e.x, e.y, 2); break; case 'jump2': burst(8, e.x, e.y, function (i) { return { n: 'dot', x: e.x + R(-.5, .5), y: e.y, vx: R(-2, 2), vy: R(-3, -1), g: 0, l: .4, s: R(.3, .5), s2: .3, c: [1, 1, 1], a: .7 }; }); break;
      case 'land': if (e.d > 3) dust(Math.min(9, 3 + e.d * .4), e.x, e.y, 2.6); break; case 'slam': dust(16, e.x, e.y, 5); cam.sh = .35; break;
      case 'nut': sparks(5, e.x, e.y, [1, .85, .35], 3); break; case 'star': sparks(18, e.x, e.y, [1, .9, .4], 7); pt({ n: 'glow', x: e.x, y: e.y, vx: 0, vy: 0, g: 0, l: .5, s: 2, s2: 3, c: [1, .85, .4], a: .8, add: 1 }); break; case 'power': sparks(14, e.x, e.y, [.6, 1, .7], 6); break; case 'check': sparks(10, e.x, e.y, [.4, 1, .5], 5); break;
      case 'crate': bits(9, e.x, e.y, ['splint0', 'splint1', 'splint2'], 5, 1); dust(6, e.x, e.y, 2); cam.sh = Math.max(cam.sh, .12); break; case 'rock': bits(9, e.x, e.y, th === 'w' && !e.d ? ['chunk0', 'chunk1'] : ['chunk0', 'chunk1', 'chunk2'], 5, 1); dust(9, e.x, e.y, 3); cam.sh = Math.max(cam.sh, .2); break; case 'crack': bits(4, e.x, e.y, ['chunk0', 'chunk1'], 4, .5); dust(4, e.x, e.y, 2); break;
      case 'sand': sand(24, e.x, e.y, 0); break; case 'found': sparks(12, e.x, e.y, [1, .95, .6], 6); break; case 'scrape': dust(4, e.x, e.y, 1.5); break; case 'bonk': sparks(9, e.x, e.y, [1, 1, .7], 6); break; case 'boing': sparks(6, e.x, e.y, [1, .6, .5], 4); break; case 'cone': sparks(4, e.x, e.y, [1, .7, .3], 4); break; case 'mole': dust(5, e.x, e.y + .3, 2); break; case 'hurt': case 'helmoff': sparks(10, e.x, e.y, [1, .5, .4], 6); cam.sh = .25; break;
      case 'splash': burst(22, e.x, e.y, function () { return { n: 'dot', x: e.x + R(-.6, .6), y: e.y, vx: R(-4, 4), vy: R(5, 12), g: 22, l: R(.6, 1.1), s: R(.2, .5), s2: .6, c: th === 'g' ? [.35, .72, .95] : th === 'w' ? [.55, .85, .97] : [.60, .40, .24], a: .95 }; }); break;
      case 'load': sand(16, e.x, e.y, 1); setTimeout(function () { if (w) sand(18, w.goal + 3.4, w.gh(w.goal) + 3, 0); }, 420); break; case 'fanfare': confetti(130, e.x + 2, e.y + 3); break; case 'thud': dust(5, e.x, e.y, 2); break;
    }
  }
  /* ---- Bild */
  function sky(t) {
    var S = SKY[th], q = Gfx.frames.px; Gfx.setTint(1, 1, 1); Gfx.quad(q.t, q.x + 3, q.y + 3, 6, 6, 0, 0, W, 0, 0, H * .8, 1, S.t, S.b); Gfx.quad(q.t, q.x + 3, q.y + 3, 6, 6, 0, H * .8, W, 0, 0, H * .2, 1, S.b, S.b);
    var X = W * S.sx, Y = H * S.sy - (cam.y - 2.5) * -3; Gfx.spr('glow', X, Y, 330, 0, 1, 1, th === 'w' ? .35 : .55, S.sun, true); Gfx.spr('dot', X, Y, th === 'q' ? 120 : 84, 0, 1, 1, 1, th === 'w' ? [.97, .97, 1] : [1, .97, .84]);
    if (th === 'w') for (var i = 0; i < 26; i++) Gfx.spr('spark', rnd(i) * W, rnd(i + 50) * H * .4, 7 + rnd(i + 9) * 9, 0, 1, 1, .5 + .5 * Math.sin(t * 2 + i), [1, 1, 1], true);
    for (i = 0; i < 6; i++) { var sp = 4 + rnd(i + 3) * 7, cw = 330, x = ((rnd(i * 13) * (W + cw * 2) + t * sp - cam.x * 5) % (W + cw * 2) + W + cw * 2) % (W + cw * 2) - cw, c = th === 'q' ? [1, .86, .78] : th === 'w' ? [.74, .74, .92] : [1, 1, 1]; Gfx.spr('d_cloud' + (i % 3 + 1), x, 70 + rnd(i * 7) * 170 + (cam.y - 2.5) * 5, 30 + rnd(i * 17) * 26, 0, i % 2 ? 1 : -1, 1, th === 'w' ? .75 : .95, c); }
  }
  function strip(n, par, base, z, sc) {
    var f = Gfx.frames[n]; if (!f) return; var ww = 2048 / 1.5 * sc, hh = f.h / 1.5 * sc, y = base + (cam.y - 2.5) * 64 * par * .55, x = -((cam.x * 64 * par) % ww); if (x > 0) x -= ww; for (; x < W; x += ww) Gfx.quad(f.t, 0, 0, f.w, f.h, x, y - hh, ww + .6, 0, 0, hh, 1);
    if (y < H) { var q = Gfx.frames.px, c = BGCOL[n]; Gfx.quad(q.t, q.x + 3, q.y + 3, 6, 6, 0, y - 1, W, 0, 0, H - y + 1, 1, c, [c[0] * .8, c[1] * .8, c[2] * .8]); }
  }
  function liquid(t, i, front) {
    var p = L.pits[i], x0 = p[0] - (front ? 0 : .1), x1 = p[1] + (front ? 0 : .1), y = p[2] - 1.35 - (front ? .18 : 0); if (sx(x1) < 0 || sx(x0) > W) return; var f = Gfx.frames.liq; if (!f) return; var off = ((t * (front ? .5 : -.35)) % 2 + 2) % 2, x = x0;
    while (x < x1 - .01) { var u = (x - x0 + off) % 2, n = Math.max(.02, Math.min(2 - u, x1 - x)), X = sx(x), Y = sy(y + .5 + Math.sin(t * 1.7 + i) * .05), hh = 96 * 1.25; Gfx.quad(f.t, f.x + u * 96, f.y, n * 96, hh, X, Y, n * TS + .4, 0, 0, 1.25 * TS, front ? .93 : 1, front ? [1, 1, 1] : [.82, .85, .9]); Gfx.quad(f.t, f.x + u * 96, f.y + 116, n * 96, 3, X, Y + 1.24 * TS, n * TS + .4, 0, 0, 5 * TS, front ? .93 : 1, front ? [1, 1, 1] : [.82, .85, .9], [.45, .45, .5]); x += n; }
  }
  function ground() {
    var f = Gfx.frames.ground; if (!f) return; var a = Math.max(0, Math.floor((cam.x - W / 2 / TS) * 2) - 1), b = Math.min(L.S.length, Math.ceil((cam.x + W / 2 / TS) * 2) + 1), i, S = L.S, HH = 6.98, top = f.oy / 96, cw = 48;
    for (i = a; i < b; i++) { var s = S[i]; if (!s) continue; var X = sx(i / 2), y0 = sy(s[0] + top), dy = -(s[1] - s[0]) * TS; Gfx.quad(f.t, f.x + (i % 16) * cw, f.y, cw, f.h, X, y0, TS / 2 + .5, dy, 0, f.h / 96 * TS, 1, [1, 1, 1], [.62, .6, .66]); if (y0 + f.h / 96 * TS < H) { var q = Gfx.frames.px; Gfx.quad(q.t, q.x + 3, q.y + 3, 6, 6, X, y0 + f.h / 96 * TS - 2, TS / 2 + .5, 0, 0, H, 1, [.3, .22, .18], [.2, .15, .14]); } }
    L.walls.forEach(function (q) { var X = sx(q.x); if (X < -120 || X > W + 120) return; var c = Gfx.frames[q.dir > 0 ? 'capL' : 'capR'], k = TS / 96; Gfx.quad(c.t, c.x, c.y, c.w, c.h, X - c.ox * k, sy(q.top) - c.oy * k, c.w * k, 0, 0, c.h * k, 1, [1, 1, 1], [.62, .6, .66]); });
  }
  function shadow(x, y, r, a) { var g = w.gh(x); if (g === null) return; var d = Math.max(0, y - g); if (d > 7) return; Gfx.spr('shadow', sx(x), sy(g) + 3, TS * r * (1 - d * .06), 0, 1, 1, (a || 1) * (1 - d / 8)); }
  function foe(f, t) {
    var X = sx(f.x), Y = sy(f.y); if (X < -150 || X > W + 150) return;
    if (f.k === 'roll') { if (!f.child) return; shadow(f.x, f.y, 1.3); Gfx.spr(Gfx.frames.roll ? 'roll' : 'boulder', X, Y - .72 * TS, TS, 0, 0, 0, 0); var a = Gfx.frames.roll; if (a) { var c = Math.cos(f.r), s = Math.sin(f.r), k = TS / 96, ox = -a.w / 2 * k, oy = -a.h / 2 * k; Gfx.quad(a.t, a.x, a.y, a.w, a.h, X + ox * c - oy * s, Y - .7 * TS + ox * s + oy * c, a.w * k * c, a.w * k * s, -a.h * k * s, a.h * k * c, 1); } return; }
    if (f.fly) { var n = { mole: 'mole', hog: 'hogball', bee: 'bee0', peng: 'peng0' }[f.k]; Gfx.spr(n, X, Y - TS * .3, TS, f.r, 1, 1, Math.max(0, 1 - (f.fly - 1) * 2)); return; }
    if (f.k === 'mole') { if (f.up > 0) { var m = Gfx.frames.mole, vis = Math.min(1, f.up), hh = m.h * vis; Gfx.quad(m.t, m.x, m.y, m.w, hh, X - m.ox * TS / 96, Y - .12 * TS - hh * TS / 96, m.w * TS / 96, 0, 0, hh * TS / 96, 1); } Gfx.spr('molehill', X, Y + 4, TS); return; }
    if (f.k === 'bee') { shadow(f.x, f.y, .7, .8); Gfx.spr(Math.sin(t * 50) > 0 ? 'bee0' : 'bee1', X, Y, TS, Math.sin(t * 5) * .08, f.dir > 0 ? 1 : -1, 1); return; }
    shadow(f.x, f.y, 1); Gfx.spr(f.k + (Math.floor(f.t * (f.k === 'peng' ? 7 : 6)) % 2), X, Y + 5 - Math.abs(Math.sin(f.t * 10)) * 3, TS, 0, f.dir > 0 ? 1 : -1, 1);
  }
  function truck(X, Y, s, load, spin, roll) { Gfx.spr('shadow', X, Y + 4, s * 4.6, 0, 1, .8, 1); var j = roll ? Math.sin(clock * 30) * 1.5 : 0; Gfx.spr('truck_back', X, Y - .1 * s + j, s); if (load > 0) Gfx.spr('truck_load', X - .75 * s, Y - (1.35 + load * .75) * s + j, s, 0, .98, .45 + load * .5); Gfx.spr('truck_front', X, Y - .1 * s + j, s); [-1.9, -.65, 2.1].forEach(function (x) { var a = Gfx.frames.truck_wheel, k = s / 96, c = Math.cos(spin), q = Math.sin(spin), ox = -a.w / 2 * k, oy = -a.h / 2 * k, cx = X + x * s, cy = Y - .5 * s; Gfx.quad(a.t, a.x, a.y, a.w, a.h, cx + ox * c - oy * q, cy + ox * q + oy * c, a.w * k * c, a.w * k * q, -a.h * k * q, a.h * k * c, 1); }); }
  var BACK = [.84, .87, .93];
  function frame(dt, o) {
    o = o || {}; clock += dt; W = Gfx.W; H = Gfx.H; var p = w.p, t = clock, i, q;
    /* Kamera */
    if (!o.fix) {
      var look = w.state === 'goal' ? 3.2 : p.vx * .42 + p.face * 1.1, zt = w.state === 'goal' ? 1.12 : 1; cam.tx += (look - cam.tx) * Math.min(1, dt * 2.2); cam.z += (zt - cam.z) * Math.min(1, dt * 1.6); cam.x += (p.x + cam.tx + 1.2 - cam.x) * Math.min(1, dt * 7);
      var gy = p.gr || w.state === 'rescue' ? p.y : p.y > (cam.gy || 0) + 2.4 ? p.y - 2.4 : p.y < (cam.gy || 0) ? p.y : cam.gy; if (cam.gy === undefined) cam.gy = p.y; cam.gy = gy; var ty = Math.max(gy, w.pitLow(p.x) - .5) + 2.45 / cam.z; cam.y += (ty - cam.y) * Math.min(1, dt * 4.2);
    } else { cam.z = o.z; cam.x = p.x + o.dx; cam.y = p.y + o.dy; cam.gy = undefined; }
    TS = T * cam.z; var hw = W / 2 / TS; cam.x = Math.max(hw, Math.min(L.len - hw, cam.x)); var cx = cam.x, cy = cam.y; if (cam.sh > 0) { cam.sh -= dt; cam.x += Math.sin(t * 70) * cam.sh * .3; cam.y += Math.cos(t * 83) * cam.sh * .3; }
    var S = SKY[th]; Gfx.begin(S.b[0], S.b[1], S.b[2]); sky(t); Gfx.setTint(1, 1, 1);
    strip('bg_' + th + 'f', .12, H * .86, 0, 1); strip('bg_' + th + 'm', .34, H * .93, 0, 1.12); Gfx.setTint(S.tint[0], S.tint[1], S.tint[2]);
    var vis = function (x, r) { var X = sx(x); return X > -r * TS && X < W + r * TS; };
    for (i = 0; i < L.pits.length; i++) liquid(t, i, false);
    ground();
    for (i = 0; i < deco.length; i++) { q = deco[i]; if (!q.f && vis(q.x, 3)) { Gfx.spr('shadow', sx(q.x), sy(q.y) - 11 * cam.z, TS * q.s * 1.2, 0, 1, .7, .6); Gfx.spr(q.n, sx(q.x), sy(q.y) - 14 * cam.z, TS * q.s, Math.sin(t * 1.3 + q.x) * .008 * q.sw, q.fl, 1, 1, BACK); if (q.n === 'd_lantern') Gfx.spr('glow', sx(q.x), sy(q.y) - 2.0 * TS * q.s, 130, 0, 1, 1, .5 + .06 * Math.sin(t * 9 + q.x), [1, .75, .35], true); } }
    w.signs.forEach(function (s) { if (vis(s.x, 1.5)) Gfx.spr('sign', sx(s.x), sy(s.y) - 4, TS); }); w.lights.forEach(function (l) { if (vis(l.x, 1.5)) { shadow(l.x, l.y, .8); Gfx.spr(l.on ? 'light_g' : 'light_r', sx(l.x), sy(l.y) - 3, TS * 1.05); Gfx.spr('glow', sx(l.x), sy(l.y + (l.on ? 1.48 : 2.36)), 34, 0, 1, 1, .7, l.on ? [.3, 1, .4] : [1, .25, .2], true); } });
    if (w.goal && vis(w.truckX || w.goal + 5.6, 5)) { var tx = w.truckX || w.goal + 5.6, gy2 = w.gh(w.goal), pk = w.scoops; Gfx.spr('pile' + Math.min(2, pk), sx(w.goal + 1.75), sy(gy2), TS * (pk > 2 ? .7 : 1.05)); truck(sx(tx), sy(gy2) + 2, TS, w.scoops / 3, (tx - w.goal - 5.6) / .6, w.horn); }
    w.plats.forEach(function (s) { if (!vis(s.x, 4)) return; var Y = sy(s.y) + (s.dip ? Math.sin(s.dip * 22) * 7 : 0); if (s.k === 'mv') { var c = Gfx.frames.px; Gfx.quad(c.t, c.x + 3, c.y + 3, 6, 6, sx(s.x) - 2, -10, 4, 0, 0, Math.max(0, Y - 3.2 * TS + 12), 1, [.16, .17, .2]); Gfx.spr('beam', sx(s.x), Y, TS); } else Gfx.spr('plat' + s.w, sx(s.x), Y, TS); });
    w.piles.forEach(function (s) { if (vis(s.x, 2)) { Gfx.spr('shadow', sx(s.x), sy(s.y) + 4, TS * 1.7, 0, 1, 1, .8); if (s.st < 3) { Gfx.spr('pile' + s.st, sx(s.x), sy(s.y) + 4, TS, 0, 1 + s.pop * .1, 1 - s.pop * .12); if (s.st === 0) Gfx.spr('spark', sx(s.x) + 22, sy(s.y + .9), 34, t * 1.4, 1, 1, .5 + .5 * Math.sin(t * 5 + s.x), [1, 1, .7], true); } } });
    w.solids.forEach(function (s) { if (!vis(s.x, 2.4)) return; var X = sx(s.x) + (s.sh ? Math.sin(t * 90) * 4 * s.sh : 0), Y = sy(s.y) + 6; if (s.k === 'c') { shadow(s.x, s.y, 1.1); Gfx.spr('crate', X, Y - 2, TS); } else if (s.k === 'B') { shadow(s.x, s.y, 1.7); Gfx.spr('boulder', X, Y, TS * .95); } else if (s.k === 'T') { shadow(s.x, s.y, 1.7); Gfx.spr('bouncer', X, Y - 2, TS, 0, 1 + s.sq * .12 * Math.sin(s.sq * 14), 1 - s.sq * .35 * Math.sin(s.sq * 14)); } else { Gfx.spr('shadow', X, Y - 2, TS * 2, 0, 1, 1, .8); Gfx.spr(s.k === 'k1' ? 'blk1' : 'blk2', X, Y - 3, TS); } });
    w.foes.forEach(function (f) { foe(f, t); });
    w.cones.forEach(function (c) { if (vis(c.x, 1) && c.hit < 5) { if (!c.hit) shadow(c.x, c.y, .8); Gfx.spr('cone', sx(c.x), sy(c.y) + (c.hit ? -8 : 3), TS, c.r, 1, 1, c.hit > 4 ? 5 - c.hit : 1); } });
    for (i = 0; i < w.nuts.length; i++) { q = w.nuts[i]; if (vis(q.x, 1)) Gfx.spr('nut' + (Math.floor(t * 9 + q.r * 7) % 8), sx(q.x), sy(q.y + Math.sin(t * 3 + q.x) * .05), TS); }
    for (i = 0; i < w.pops.length; i++) { q = w.pops[i]; Gfx.spr('nut' + (Math.floor(t * 14 + q.r * 7) % 8), sx(q.x), sy(q.y), TS * .9); }
    w.stars.forEach(function (s) { if (!vis(s.x, 2)) return; var y = s.y + Math.sin(t * 2.4 + s.x) * .1; Gfx.spr('glow', sx(s.x), sy(y + .6), 120 + Math.sin(t * 4) * 10, 0, 1, 1, .55, [1, .82, .35], true); Gfx.spr('star' + [0, 1, 2, 3, 4, 3, 2, 1][Math.floor(t * 7) % 8], sx(s.x), sy(y), TS * 1.05); });
    w.pick.forEach(function (s) { if (!vis(s.x, 2)) return; var y = s.y + Math.sin(t * 2.6 + s.x) * .12; Gfx.spr('glow', sx(s.x), sy(y + .5), 105, 0, 1, 1, .5, s.k === 'H' ? [1, .4, .45] : s.k === 'M' ? [.5, .7, 1] : [1, .85, .3], true); Gfx.spr({ H: 'heart', U: 'helmet_item', M: 'magnet' }[s.k], sx(s.x), sy(y), TS * 1.1); });
    /* Figur */
    if (w.state !== 'none') {
      heroPose(p, dt); var blinkOut = p.inv > 0 && w.state === 'play' && Math.sin(t * 40) > .3 ? .45 : 1, HX = sx(p.x), HY = sy(p.y) + 9 * cam.z; if (w.state !== 'dead') shadow(p.x, p.y, 1.9);
      if (w.state === 'rescue') { Gfx.spr('balloons', HX + 4, HY - 2.2 * TS, TS * 1.25, Math.sin(t * 2) * .06); }
      if (p.mag > 0) { Gfx.spr('glow', HX, HY - 1.5 * TS, TS * 1.9, 0, 1, 1, .28 + .12 * Math.sin(t * 8), [.45, .65, 1], true); }
      drawHero(HX, HY, TS, { ang: p.ang + (w.state === 'rescue' ? Math.sin(t * 2) * .06 : w.state === 'dead' ? w.gt * -2 : 0), face: p.face, f: hero.f, arm: hero.arm, bk: hero.bk, head: hero.head, bob: hero.bob, squash: p.squash, eyes: hero.eyes, helm: p.helm, al: blinkOut, load: p.load > .3 && p.load < .75 });
      if (p.gr && Math.abs(p.vx) > 2 && Math.random() < dt * 16) pt({ n: 'dot', x: p.x - p.face * .7, y: p.y + .05, vx: -p.face * R(.3, 1.4), vy: R(.4, 1.4), g: -.4, l: R(.35, .6), s: R(.25, .5), s2: 1.8, c: DUST[th], a: .42 });
      if (p.dig > .16 && p.dig < .2 && p.gr) sand(3, p.x + p.face * 1.7, p.y + .1, p.face);
    }
    for (i = 0; i < L.pits.length; i++) liquid(t + 3, i, true);
    for (i = 0; i < deco.length; i++) { q = deco[i]; if (q.f && vis(q.x, 2)) Gfx.spr(q.n, sx(q.x), sy(q.y) + 17 * cam.z, TS * q.s, Math.sin(t * 2 + q.x) * .03, q.fl, 1); }
    /* Teilchen */
    for (i = parts.length - 1; i >= 0; i--) { q = parts[i]; q.t += dt; if (q.t > q.l) { parts.splice(i, 1); continue; } q.vy -= q.g * dt; q.x += q.vx * dt + (q.sw ? Math.sin(q.t * q.sw) * dt : 0); q.y += q.vy * dt; if (q.sw && q.vy < -2.2) q.vy = -2.2; q.r += q.vr * dt; var u = q.t / q.l; Gfx.spr(q.n, sx(q.x), sy(q.y), TS * q.s * (1 + (q.s2 - 1) * u), q.r, 1, q.sw ? Math.cos(q.t * q.sw * 1.7) : 1, q.a * (u > .6 ? (1 - u) / .4 : 1), q.c, q.add); }
    /* Wetter */
    for (i = 0; i < weather.length; i++) { q = weather[i]; if (th === 'w') { q.y += dt * 60 * q.v; q.x += Math.sin(t + i) * 18 * dt - p.vx * dt * 22 * q.v; } else if (th === 'q') { q.y -= dt * 14 * q.v; q.x += dt * 26 * q.v - p.vx * dt * 20 * q.v; } else { q.y += Math.sin(t * .8 + i) * 12 * dt; q.x += dt * 20 * q.v - p.vx * dt * 24 * q.v; } q.x = (q.x % (W + 40) + W + 40) % (W + 40); q.y = (q.y % (H + 40) + H + 40) % (H + 40); Gfx.spr(th === 'w' ? (i % 3 ? 'dot' : 'flake') : 'dot', q.x - 20, q.y - 20, (th === 'w' ? 10 : 7) * (.6 + q.s), t + i, 1, 1, th === 'w' ? .85 : .5, th === 'q' ? [1, .8, .5] : [1, 1, 1], th === 'q'); }
    Gfx.flush(); cam.x = cx; cam.y = cy;
  }
  return { setWorld: setWorld, frame: frame, event: event, confetti: confetti, cam: cam, hero: hero, drawHero: drawHero, truck: truck };
})();
