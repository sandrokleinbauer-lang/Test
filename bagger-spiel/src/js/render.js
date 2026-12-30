/* Zeichnet Welt und Figur */
var View = (function () {
  'use strict';
  var T = 64, cam = { x: 0, y: 2.5, z: 1, sh: 0, tx: 0 }, TS = 64, W = 1280, H = 720, w = null, L = null, deco = [], parts = [], clock = 0, th = 'g', hero = { f: 0, arm: -24, bk: -10, head: 0, hv: 0, blink: 0, bt: 2, vx: 0, bob: 0, paint: '', sc: 1, run: 0, tr: [], fr: 'k_idle0' }, weather = [], loadN = 0;
  var SKY = { g: { t: [.27, .62, .93], b: [.80, .93, 1], sun: [1, .96, .75], sx: .78, sy: .17, tint: [1, 1, 1] }, b: { t: [.36, .66, .90], b: [1, .93, .80], sun: [1, .93, .7], sx: .22, sy: .16, tint: [1, .985, .96] }, q: { t: [.55, .38, .62], b: [1, .74, .50], sun: [1, .80, .50], sx: .7, sy: .38, tint: [1, .94, .88] }, w: { t: [.20, .24, .52], b: [.80, .70, .88], sun: [.95, .95, 1], sx: .8, sy: .15, tint: [.93, .95, 1.0] } };
  function sx(x) { return (x - cam.x) * TS + W / 2; } function sy(y) { return H / 2 - (y - cam.y) * TS; }
  function rnd(s) { var x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  /* ---- Matrizen fuer die Figur */
  function mul(a, b) { return [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]]; }
  function rot(d, p) { var r = d * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, p[0] - c * p[0] + s * p[1], p[1] - s * p[0] - c * p[1]]; }
  var PT = '';   /* Lack fuer die naechsten Teile, z. B. 'rot:' */
  function part(n, M, al, col) { var q = RIG.parts[n]; if (!q) return; var f = PT && Gfx.frames[PT + n] ? PT + n : n; Gfx.sprM(f, mul(M, [q[2], 0, 0, q[3], q[0], q[1]]), al, col); }
  var K = 3.3 / 1170;
  var FX96 = 354 / 96;   /* Anbauteile: 96 Punkte je Kachel -> Figurenpunkte */
  function deg(r) { return r * 57.2958; }
  function tr(x, y) { return [1, 0, 0, 1, x, y]; }
  /* Bagger an Bildschirmposition; s = Punkte je Kachel. o.rig = leerer Bagger, o.gun/arm/jet = Mutationen, o.paint = Lack */
  function drawHero(X, Y, s, o) {
    var P = RIG.piv, k = K * s, sq = o.squash || 0, M = mul(mul([1, 0, 0, 1, X, Y], rot(-(o.ang || 0) * 57.3, [0, 0])), [k * (o.face || 1) * (1 + sq), 0, 0, k * (1 - sq), 0, 0]); M = mul(M, [1, 0, 0, 1, -500, -1183]); if (o.turn) M = mul(M, rot(o.turn, [560, 800]));
    var al = o.al === undefined ? 1 : o.al, tf = 'track' + (Math.floor(o.f || 0) % 6 + 6) % 6, F = mul(M, [1, 0, 0, 1, P.far[0], P.far[1]]), t = clock, i; PT = o.paint ? o.paint + ':' : '';
    var B = mul(M, [1, 0, 0, 1, 0, o.bob || 0]);
    if (o.jet) { var J = mul(B, [FX96 * 1.12, 0, 0, FX96 * 1.12, 262, 640]); if (o.fire) for (i = 0; i < 2; i++) { var q = mul(J, tr(-62, i ? 0 : -14)), fl = .8 + .3 * Math.sin(t * 60 + i * 2); Gfx.spr('glow', q[4], q[5], s * 1.5 * fl, 0, 1, 1, .8, [1, .55, .15], true); Gfx.spr('dot', q[4] - (o.face || 1) * s * .25, q[5] + s * .12, s * .5 * fl, 0, 1.8, .7, .95, [1, .85, .4]); } Gfx.sprM('jet', J, al); }
    /* zusaetzliche Krakenarme hinter der Karosserie */
    if (o.arm3) for (i = 0; i < 3; i++) {
      var A; if (o.whirl) { A = mul(B, rot(t * 1500 % 360 + i * 120, [600, 740])); part('bucket', mul(A, rot(-20, P.wrist)), al); part('stick', A, al); continue; }
      A = i ? mul(B, [-1, 0, 0, 1, 1090, i === 1 ? -40 : -190]) : mul(B, tr(-30, -150)); A = mul(A, rot([-62, -18, -78][i] + Math.sin(t * 3.4 + i * 2) * 11, P.elbow)); part('bucket', mul(A, rot(Math.sin(t * 5 + i) * 16 - 8, P.wrist)), al, i ? [.86, .86, .9] : null); part('stick', A, al, i ? [.86, .86, .9] : null);
    }
    part(tf, F, al, [.72, .72, .76]); part(tf, M, al);
    var arm = o.arm, AR = mul(B, rot(arm, P.elbow)), BK = mul(AR, rot(o.bk, P.wrist)); if (o.whirl) { AR = mul(B, rot(t * 1500 % 360 + 60, [600, 740])); BK = AR; }
    if (!o.gun) part('bucket', BK, al);
    if (o.load) { var m = mul(BK, [1, 0, 0, 1, 930, 1010]); Gfx.spr('dot', m[4], m[5], s * 1.0, 0, 1, .7, al, [.92, .73, .43]); }
    part(o.rig ? 'chassis' : 'body', B, al); part('stick', AR, al);
    if (o.gun) { var g = mul(AR, tr(P.wrist[0], P.wrist[1])), rc = o.kick || 0; g = mul(g, rot((o.whirl ? 0 : -arm) - 4 - rc * 14, [0, 0])); g = mul(g, [FX96 * 1.08, 0, 0, FX96 * 1.08, -rc * 60, 0]); Gfx.sprM('gun', g, al); if (rc > .5) { var gm = mul(g, tr(125, 0)); Gfx.spr('glow', gm[4], gm[5], s * 1.4, 0, 1, 1, .9, [1, .8, .3], true); } }
    PT = ''; if (o.rig) { if (o.augen) { m = mul(B, [FX96 * 1.2, 0, 0, FX96 * 1.2, 585, 560]); Gfx.sprM(o.augen, m, al); } return B; }
    var HM = mul(B, rot(o.head || 0, P.neck)); headOn(HM, o, al); return HM;
  }
  function headOn(HM, o, al) { part(o.eyes === 2 ? 'head_happy' : o.eyes === 1 ? 'head_blink' : 'head', HM, al); if (o.helm) { var hk = 191 / 96, a = Gfx.frames.helmet; if (a) Gfx.sprM('helmet', mul(HM, [hk, .06, -.06, hk, 497, 142]), al); } }
  /* Figur zu Fuss: 3D-Koerperbild + Kopf am Hals. o.turn = Drehung um die Koerpermitte (Grad) */
  function drawKid(X, Y, s, o) {
    var d = RIG.kid[o.fr] || RIG.kid.k_idle0, sq = o.squash || 0, al = o.al === undefined ? 1 : o.al, k = K * .92 * s, N = RIG.piv.neck, M = mul(mul(tr(X, Y), rot(-deg(o.ang || 0), [0, 0])), [(o.face || 1) * (1 + sq), 0, 0, 1 - sq, 0, 0]);
    if (o.turn) M = mul(M, rot(o.turn, [0, -(o.mid || 1.05) * s]));
    Gfx.sprM(o.fr, mul(M, [s / 112, 0, 0, s / 112, 0, o.bob || 0]), al); var HM = mul(mul(M, tr(d[0] * s, -d[1] * s + (o.bob || 0))), rot(d[2] + (o.head || 0) * .7, [0, 0])); HM = mul(HM, [k, 0, 0, k, -N[0] * k, -N[1] * k]); PT = ''; headOn(HM, o, al);
  }
  /* Bild und Drehung fuer die Figur zu Fuss */
  function kidPose(p, dt) {
    var h = hero, v = Math.abs(p.vx), f = 'k_idle' + (Math.sin(clock * 3) > 0 ? 0 : 1), fast = v > 8.2; h.turn = 0; h.mid = 1.05; h.bob2 = 0; h.run += (p.moving ? 3 : v) * dt / (fast ? 3.3 : 2.5) * 8;
    if (w.state === 'dead' || (p.ouch > 0)) f = 'k_ouch'; else if (p.zip) f = 'k_hang'; else if (p.fly > 0) { f = 'k_fast' + (2 + Math.floor(clock * 8) % 2); h.turn = -deg(Math.atan2(p.vy, p.vx)) * .8 - 14; h.mid = 1.2; }
    else if (w.state === 'mount') { var mt = w.mt; f = w.gt / mt.T < .45 && mt.how !== 'rig' ? 'k_win' + (Math.sin(clock * 16) > 0 ? 0 : 1) : 'k_tuck'; if (f === 'k_tuck') { h.turn = (w.gt / mt.T - .45) / .5 * 360; h.mid = .9; } }
    else if (w.state === 'rescue') f = 'k_hang'; else if (p.ride && !p.gr) { f = 'k_tuck'; h.turn = (w.gt - 3.95) / .6 * 360; h.mid = .9; } else if (p.ride) f = 'k_win' + (Math.sin(clock * 12) > 0 ? 0 : 1);
    else if (p.load) f = p.load < .3 ? 'k_dig2' : p.load < .5 ? 'k_dig1' : 'k_dig0'; else if (p.roll > 0) { f = 'k_tuck'; h.turn = (.5 - p.roll) / .5 * 720; h.mid = .82; h.bob2 = .1; }
    else if (p.stomp) f = 'k_slam'; else if (p.dig) f = p.dig < .06 ? 'k_dig0' : p.dig < .13 ? 'k_dig1' : 'k_dig2'; else if (p.spin > 0) { f = 'k_tuck'; h.turn = (1 - p.spin / (p.spin > .56 || h.big ? .8 : .55)) * (h.big ? 720 : 360); if (p.spin > .56) h.big = 1; h.mid = .95; }
    else if (p.wall) f = 'k_wall'; else if (!p.gr) f = p.vy > 1 ? 'k_up' : 'k_dn' + (Math.sin(clock * 18) > 0 ? 0 : 1); else if (p.skid) f = 'k_skid'; else if (v > .4 || p.moving) f = (fast ? 'k_fast' : 'k_run') + (Math.floor(h.run) % 8 + 8) % 8;
    else if (p.happy > .3) { f = 'k_win' + (Math.sin(clock * 12) > 0 ? 0 : 1); } else if (p.idle > 2.6 && p.idle % 5 > 2.6) f = Math.sin(clock * 9) > 0 ? 'k_wave' : 'k_idle0'; if (p.spin <= 0) h.big = 0; h.fr = RIG.kid[f] ? f : 'k_idle0';
  }
  function heroPose(p, dt) {
    var h = hero, v = p.vx, moving = Math.abs(v) > .3 || p.moving, ta = -26, tb = -8;
    h.f += dt * Math.max(-15, Math.min(15, (p.moving ? 3 : v * p.face) * 4)); h.bob = moving && p.gr ? Math.sin(clock * 34) * 3 : Math.sin(clock * 3.2) * 3;
    if (p.idle > 1.2) { ta = -4 + Math.sin(clock * 2) * 3; tb = Math.sin(clock * 2 + 1) * 4; }
    if (!p.gr) { ta = p.vy > 0 ? -72 : -46; tb = p.vy > 0 ? -44 : -14; }
    if (p.mut.gun && p.mega <= 0) { ta = -50 + Math.sin(clock * 2) * 3; tb = 0; } if (p.jet) { ta = -20; tb = 40; }
    if (p.stomp) { ta = 14; tb = 30; } h.kick = Math.max(0, (p.gt2 || 0) / .16); if (p.gt2 > 0) p.gt2 -= dt;
    var sp = 14;
    if (p.dig && !p.mut.gun) { var d = p.dig / .44; if (d < .28) { ta = -92; tb = -58; sp = 34; } else if (d < .55) { ta = 10; tb = 8; sp = 46; } else { ta = -34; tb = 48; sp = 26; } }
    if (p.load) { d = p.load; if (d < .22) { ta = 6; tb = 20; } else if (d < .42) { ta = -20; tb = 55; } else if (d < .72) { ta = -96; tb = 20; } else { ta = -84; tb = -70; } sp = 16; }
    if (p.spin > 0) { h.arm = -90 - (.55 - p.spin) / .55 * 360 + 360 * 0; h.bk += (-40 - h.bk) * .3; } else { if (h.arm < -200) h.arm += 360; h.arm += (ta - h.arm) * Math.min(1, dt * sp); h.bk += (tb - h.bk) * Math.min(1, dt * sp); }
    var acc = (v - h.vx) / Math.max(dt, .001); h.vx = v; var th_ = Math.max(-11, Math.min(11, -acc * p.face * .22 + (p.gr ? 0 : p.vy * .45) + (p.happy > 0 ? Math.sin(clock * 11) * 6 : Math.sin(clock * 1.7) * 1.4))); h.hv += (th_ - h.head) * 120 * dt - h.hv * 11 * dt; h.head += h.hv * dt; h.head = Math.max(-13, Math.min(13, h.head));
    h.bt -= dt; if (h.bt < 0) { h.blink = .13; h.bt = 1.6 + Math.random() * 3; } h.blink -= dt;
    h.eyes = p.happy > 0 ? 2 : p.inv > 1.1 && !p.form || h.blink > 0 || p.stomp ? 1 : 0;
  }
  /* ---- Deko verteilen */
  var DC = { g: [['d_tree', 6, 1.15, 0], ['d_apple', 4, 1.05, 0], ['d_poplar', 3, 1.1, 0], ['d_bush', 6, 1, 0], ['d_flowA', 5, 1, 1], ['d_flowB', 5, 1, 1], ['d_flowC', 5, 1, 1], ['d_shroom', 4, 1, 1], ['d_fence', 4, 1.1, 0], ['d_cow', 2, 1, 0]], b: [['d_dixi', 2.4, 1.1, 0], ['d_barrier', 4, 1.05, 0], ['d_pipes', 3, 1, 0], ['d_mixer', 1.8, 1.1, 0], ['d_bricks', 4, 1.05, 0], ['d_flood', 3, 1.1, 0], ['d_barrel', 4, .95, 0], ['d_bush', 2, .9, 0], ['d_flowB', 2, .9, 1], ['d_tree', 1.5, 1, 0]], q: [['d_cactus', 6, 1.1, 0], ['d_cart', 3, 1.05, 0], ['d_pillar', 4, 1, 0], ['d_barrel', 2, .95, 0], ['d_flood', 1.5, 1, 0], ['d_barrier', 1.5, 1, 0]], w: [['d_pinesnow', 8, 1.15, 0], ['d_pine', 2, 1, 0], ['d_bushsnow', 5, 1, 0], ['d_snowman', 2.4, 1, 0], ['d_igloo', 1.4, 1.1, 0], ['d_lantern', 4, 1.15, 0], ['d_sled', 2, 1, 0], ['d_fence', 2.5, 1.1, 0]] };
  function flat(x, r) { var a = w.gh(x - r), b = w.gh(x), c = w.gh(x + r); return a !== null && b !== null && c !== null && Math.abs(a - b) < .32 && Math.abs(c - b) < .32; }
  function place() {
    deco = []; var tot = 0, D = DC[th], i, x = 1.5, s = 3, lastBig = -9, lastN = ''; D.forEach(function (d) { tot += d[1]; });
    while (x < (L.main || L.len) - 1) {
      s++; var q = rnd(s + L.len) * tot, d = D[0]; for (i = 0; i < D.length; i++) { q -= D[i][1]; if (q <= 0) { d = D[i]; break; } } var a = Gfx.frames[d[0]], r = a ? a.w / 96 / 2 * .8 : 1, big = !d[3];
      if (a && d[0] !== lastN && x > lastBig + r && flat(x, Math.min(2, r)) && !(x > w.goal - 3 && x < w.goal + 9 && big)) { var clear = w.solids.every(function (o) { return Math.abs(o.x - x) > (big ? r * .6 : 1.2); }) && w.piles.every(function (o) { return Math.abs(o.x - x) > 1.4; }) && w.lights.every(function (o) { return Math.abs(o.x - x) > 1; }) && w.cones.every(function (o) { return Math.abs(o.x - x) > .8; }) && w.kans.concat(w.turbos).every(function (o) { return Math.abs(o.x - x) > 1.8 || !big; }); if (clear) { deco.push({ n: d[0], x: x, y: w.gh(x), s: d[2] * (.88 + rnd(s * 3) * .26), f: d[3] && rnd(s * 7) < .55 ? 1 : 0, fl: d[0] === 'd_mixer' || d[0] === 'd_cart' ? 1 : rnd(s * 5) < .5 ? -1 : 1, sw: big ? .5 : 1 }); lastN = d[0]; if (big) lastBig = x + r; } }
      x += .8 + rnd(s * 9) * 1.7;
    }
    weather = []; var n = th === 'w' ? 60 : th === 'q' ? 22 : 16; for (i = 0; i < n; i++) weather.push({ x: rnd(i * 3) * 1500, y: rnd(i * 5) * 760, v: .5 + rnd(i * 7), s: .5 + rnd(i * 11) });
  }
  function setWorld(world) { w = world; L = w.L; th = L.th; place(); parts = []; cam.x = w.p.x + 3; cam.y = w.p.y + 2.5; cam.z = 1; cam.gy = undefined; hero.tr = []; hero.sc = 1; hero.head = 0; hero.hv = 0; hero.vx = 0; }
  /* ---- Teilchen */
  function pt(o) { if (parts.length > 260) parts.shift(); o.t = 0; o.r = o.r || Math.random() * 6.28; o.vr = o.vr || 0; o.g = o.g === undefined ? 14 : o.g; parts.push(o); }
  function burst(n, x, y, f) { for (var i = 0; i < n; i++) pt(f(i, x, y)); }
  function R(a, b) { return a + Math.random() * (b - a); }
  var DUST = { g: [.72, .62, .48], b: [.90, .74, .50], q: [.93, .70, .50], w: [.95, .97, 1] }, SAND = { g: [.93, .75, .46], b: [.93, .75, .46], q: [.93, .72, .46], w: [.90, .95, 1] };
  function dust(n, x, y, v) { burst(n, x, y, function () { return { n: 'dot', x: x + R(-.5, .5), y: y + R(0, .15), vx: R(-v, v), vy: R(.3, 1.6), g: -.5, l: R(.35, .7), s: R(.35, .8), s2: 1.7, c: DUST[th], a: .5 }; }); }
  function sparks(n, x, y, c, v) { burst(n, x, y, function (i) { var a = i / n * 6.28 + R(0, .5); return { n: 'spark', x: x, y: y, vx: Math.cos(a) * v * R(.5, 1), vy: Math.sin(a) * v * R(.5, 1), g: 2, l: R(.4, .8), s: R(.35, .75), s2: .1, c: c, a: 1, vr: R(-6, 6), add: 1 }; }); }
  function ring(x, y, c, n, v) { burst(n, x, y, function (i) { var a = i / n * 6.283; return { n: 'spark', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, l: .5, s: .7, s2: .15, c: c, a: 1, vr: 5, add: 1 }; }); }
  function boom(x, y) { cam.sh = Math.max(cam.sh, .3); pt({ n: 'glow', x: x, y: y, vx: 0, vy: 0, g: 0, l: .35, s: 3, s2: 1.4, c: [1, .7, .3], a: 1, add: 1 }); burst(9, x, y, function (i) { return { n: 'dot', x: x, y: y, vx: R(-3, 3), vy: R(-1, 5), g: -1, l: R(.4, .8), s: R(.5, 1.1), s2: 1.8, c: i % 3 ? [.4, .36, .36] : [1, .6, .2], a: .85 }; }); }
  var shakeT = 0;
  function bits(n, x, y, names, v, s, col) { burst(n, x, y, function (i) { return { c: col, n: names[i % names.length], x: x + R(-.4, .4), y: y + R(-.3, .5), vx: R(-v, v), vy: R(3, 9), g: 24, l: R(.7, 1.2), s: s * R(.6, 1.2), s2: .6, a: 1, vr: R(-9, 9) }; }); }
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
      case 'jump3': ring(e.x, e.y + .3, [1, .9, .4], 16, 6); dust(8, e.x, e.y, 3); break; case 'walljump': dust(8, e.x, e.y, 2.4); break; case 'roll': dust(8, e.x, e.y, 3); break; case 'remount': case 'bagger': ring(e.x, e.y, [1, .85, .3], 22, 9); if (e.t === 'bagger') confetti(50, e.x, e.y); break;
      case 'block': sparks(6, e.x, e.y + .5, [1, .9, .5], 5); break; case 'brick': bits(10, e.x, e.y, ['px'], 6, .24, [.82, .33, .23]); dust(5, e.x, e.y, 2); cam.sh = Math.max(cam.sh, .1); break; case 'paket': bits(16, e.x, e.y, ['splint0', 'splint1', 'splint2'], 8, 1.1); confetti(60, e.x, e.y); ring(e.x, e.y, [1, .5, .4], 18, 9); cam.sh = .35; break;
      case 'kick': sparks(7, e.x, e.y, [1, 1, .8], 6); break; case 'combo': pt({ n: 'spark', x: e.x, y: e.y, vx: 0, vy: 3, g: 0, l: .5, s: 1.3, s2: 1.8, c: [1, .8, .3], a: 1, add: 1 }); break; case 'bye': sparks(14, e.x, e.y, [1, .7, .3], 7); dust(8, e.x, e.y - 1, 3); cam.sh = .3; break; case 'demut': case 'shrink': ring(e.x, e.y, [.7, .6, 1], 16, 7); cam.sh = .25; break;
      case 'mutate': case 'mega': var mc = { gun: [1, .4, .3], arm: [.75, .45, 1], jet: [.4, .7, 1] }[e.d] || [.5, 1, .5]; for (var mi = 0; mi < 3; mi++) ring(e.x, e.y, mc, 18, 5 + mi * 4); pt({ n: 'glow', x: e.x, y: e.y, vx: 0, vy: 0, g: 0, l: .8, s: 4, s2: 2, c: mc, a: .9, add: 1 }); cam.sh = .4; break; case 'key': sparks(14, e.x, e.y, [1, .9, .4], 6); break; case 'poof': case 'puff': dust(e.t === 'poof' ? 16 : 5, e.x, e.y, 2.4); break;
      case 'billshot': case 'launch': burst(e.t === 'launch' ? 24 : 9, e.x, e.y, function () { return { n: 'dot', x: e.x, y: e.y, vx: R(-3, 5), vy: R(-1, 6), g: -1, l: R(.4, .9), s: R(.5, 1.1), s2: 2, c: [.92, .92, .95], a: .7 }; }); if (e.t === 'launch') { cam.sh = .5; sparks(16, e.x, e.y, [1, .7, .3], 10); } break; case 'turbo': ring(e.x, e.y + .5, [.3, .9, 1], 16, 8); break; case 'bonus': confetti(60, e.x, e.y); break;
      case 'rumble': dust(3, e.x, e.y, 2); cam.sh = Math.max(cam.sh, .07); break; case 'smoke': pt({ n: 'dot', x: e.x, y: e.y, vx: R(-.5, .5), vy: R(1, 2.5), g: -1.5, l: R(.7, 1.2), s: R(.5, .9), s2: 2.2, c: [.35, .33, .36], a: .6 }); break; case 'crash': case 'quake': cam.sh = .65; dust(20, e.x, e.y, 6); bits(8, e.x, e.y + .5, ['chunk0', 'chunk1'], 6, .7); shakeT = .8; break; case 'throw': dust(3, e.x, e.y, 2); break;
      case 'kling': sparks(6, e.x, e.y, [.9, .95, 1], 7); break; case 'bosshit': ring(e.x, e.y, [1, .95, .6], 14, 9); sparks(10, e.x, e.y, [1, .6, .3], 8); cam.sh = .35; break; case 'bossdead': ring(e.x, e.y, [1, 1, 1], 26, 12); cam.sh = .8; break; case 'bossboom': boom(e.x, e.y); break; case 'bossend': confetti(150, e.x, e.y + 3); break; case 'honk': sparks(3, e.x + 1, e.y + 1.6, [1, 1, .6], 3); break;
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
    if (f.fly) { var n = { mole: 'mole', hog: 'hogball', bee: 'bee0', peng: 'peng0' }[f.k]; n = n || { robo: 'robo0', bill: 'bill' }[f.k]; Gfx.spr(n, X, Y - TS * .3, TS, f.r, 1, 1, Math.max(0, 1 - (f.fly - 1) * 2)); return; }
    if (f.slide) { shadow(f.x, f.y, 1); var sa = Gfx.frames[f.k === 'hog' ? 'hogball' : 'peng0'], c1 = Math.cos(f.r * .6), s1 = Math.sin(f.r * .6), k1 = TS / 96, o1 = -sa.w / 2 * k1, o2 = -sa.h / 2 * k1; Gfx.quad(sa.t, sa.x, sa.y, sa.w, sa.h, X + o1 * c1 - o2 * s1, Y - .55 * TS + o1 * s1 + o2 * c1, sa.w * k1 * c1, sa.w * k1 * s1, -sa.h * k1 * s1, sa.h * k1 * c1, 1); return; }
    if (f.k === 'bill') { Gfx.spr('bill', X, Y + Math.sin(f.t * 9) * 3, TS * 1.05, 0, f.dir < 0 ? 1 : -1, 1); if (Math.random() < .5) pt({ n: 'dot', x: f.x - f.dir * .7, y: f.y + .45, vx: -f.dir * 2, vy: R(-.4, .6), g: -.6, l: .5, s: .4, s2: 1.8, c: [.9, .9, .92], a: .6 }); return; }
    if (f.k === 'mole') { if (f.up > 0) { var m = Gfx.frames.mole, vis = Math.min(1, f.up), hh = m.h * vis; Gfx.quad(m.t, m.x, m.y, m.w, hh, X - m.ox * TS / 96, Y - .12 * TS - hh * TS / 96, m.w * TS / 96, 0, 0, hh * TS / 96, 1); } Gfx.spr('molehill', X, Y + 4, TS); return; }
    if (f.k === 'bee') { shadow(f.x, f.y, .7, .8); Gfx.spr(Math.sin(t * 50) > 0 ? 'bee0' : 'bee1', X, Y, TS, Math.sin(t * 5) * .08, f.dir > 0 ? 1 : -1, 1); return; }
    shadow(f.x, f.y, 1); Gfx.spr(f.k + (Math.floor(f.t * (f.k === 'peng' ? 7 : 6)) % 2), X, Y + 5 - Math.abs(Math.sin(f.t * 10)) * 3, TS, 0, f.dir > 0 ? 1 : -1, 1);
  }
  function truck(X, Y, s, load, spin, roll) { Gfx.spr('shadow', X, Y + 4, s * 4.6, 0, 1, .8, 1); var j = roll ? Math.sin(clock * 30) * 1.5 : 0; Gfx.spr('truck_back', X, Y - .1 * s + j, s); if (load > 0) Gfx.spr('truck_load', X - .75 * s, Y - (1.35 + load * .75) * s + j, s, 0, .98, .45 + load * .5); Gfx.spr('truck_front', X, Y - .1 * s + j, s); [-1.9, -.65, 2.1].forEach(function (x) { var a = Gfx.frames.truck_wheel, k = s / 96, c = Math.cos(spin), q = Math.sin(spin), ox = -a.w / 2 * k, oy = -a.h / 2 * k, cx = X + x * s, cy = Y - .5 * s; Gfx.quad(a.t, a.x, a.y, a.w, a.h, cx + ox * c - oy * q, cy + ox * q + oy * c, a.w * k * c, a.w * k * q, -a.h * k * q, a.h * k * c, 1); }); }
  /* Bosse */
  function flash(b, f) { f(1); if (b.hit > 0 || (b.inv > 0 && Math.sin(clock * 50) > 0)) f(0); }
  function boss(b, t) {
    var X = sx(b.x), Y = sy(b.y) + 6, dead = b.st === 'dead', x = dead || b.st === 'ouch' || b.vul && b.k !== 'king', sh = dead && b.t < 1.5 ? Math.sin(t * 80) * 7 : b.hit * Math.sin(t * 90) * 8, al = 1, dz = b.vul && b.k !== 'king' || b.st === 'ouch', hy = b.h; X += sh;
    if (dead && b.t > 1.5) al = b.k === 'rost' ? 1 : Math.max(0, 1 - (b.t - 1.5) * 1.5); if (al <= 0) return; var s2 = 1, br = 1 + Math.sin(t * 3.5) * .015;
    if (b.k === 'king') {
      if (b.up > .02) flash(b, function (a) { var m = Gfx.frames[x ? 'king_x' : 'king']; if (!m) return; var k = TS / m.k, vis = Math.min(1, b.up), hh = m.h * vis, wob = Math.sin(t * 6) * .03; if (a || b.hit) Gfx.quad(m.t, m.x, m.y, m.w, hh, X - m.ox * k + wob * hh * k, Y - .2 * TS - hh * k * .97, m.w * k, 0, -wob * hh * k, hh * k * .97, a ? 1 : .55, null, null, !a); });
      if (b.up > .02 || b.st === 'down' && b.did) Gfx.spr('molehill', X - sh, Y + 6, TS * 2.7, 0, 1, .8);
    } else if (b.k === 'walze') {
      shadow(b.x, b.y, 4.4); var f = b.dir < 0 ? 1 : -1, j = b.st === 'go' || b.st === 'rev' ? Math.sin(t * 55) * 2.5 : Math.sin(t * 9); flash(b, function (a) { if (!a && !b.hit) return; Gfx.spr(x ? 'walze_x' : 'walze', X, Y + j, TS, b.st === 'dizzy' ? Math.sin(t * 5) * .03 : 0, f, br, a ? al : .5, null, !a); });
      var q = Gfx.frames.walzrad; if (q) { var c = Math.cos(b.r), s = Math.sin(b.r), k = TS / q.k, ox = -q.w / 2 * k, oy = -q.h / 2 * k, cx = X - f * 1.5 * TS, cy = Y - .92 * TS; Gfx.quad(q.t, q.x, q.y, q.w, q.h, cx + ox * c - oy * s, cy + ox * s + oy * c, q.w * k * c, q.w * k * s, -q.h * k * s, q.h * k * c, al); } hy = 3.8;
    } else if (b.k === 'golem') {
      shadow(b.x, b.y, 3.2); var u = b.sq || 0, air = b.st === 'leap', th2 = b.st === 'throw', fy = air ? 2.9 : th2 ? 2 + Math.sin(b.t * 7) * 1.1 : b.vul ? .55 : 1.4 + Math.sin(t * 2.4) * .14, fx = air ? 1.5 : 1.75; flash(b, function (a) { if (!a && !b.hit) return; Gfx.spr(x ? 'golem_x' : 'golem', X, Y, TS, air ? -b.vx * .012 : Math.sin(t * 2) * .02, 1 + u * .14, (1 - u * .2) * br, a ? al : .5, null, !a); });
      Gfx.spr('faust', X - fx * TS, Y - fy * TS, TS, -.2, 1, 1, al); Gfx.spr('faust', X + fx * TS, Y - (th2 ? 1.4 : fy) * TS, TS, .2, -1, 1, al); hy = 3.9;
    } else {
      shadow(b.x, b.y, 3.4); var thr = b.st === 'volley' ? -70 + Math.sin(b.t * 14) * 40 : b.vul ? 12 : -30 + Math.sin(t * 5) * 12; flash(b, function (a) { if (!a) return; drawHero(X, Y + 5, TS * 1.38, { rig: 1, paint: 'rost', arm3: 1, face: b.dir, f: b.r, arm: thr, bk: Math.sin(t * 7) * 20, bob: Math.sin(t * 40) * 3, squash: b.st === 'leap' ? -.08 : 0, augen: x ? 'augen_x' : 'augen', al: b.hit > 0 && Math.sin(t * 60) > 0 ? .6 : al }); }); hy = 4.2;
    }
    if ((dz || dead) && al >= 1) Gfx.spr('kreisel', X + Math.sin(t * 4) * 8, Y - (hy + .55) * TS, TS * 1.25, Math.sin(t * 5) * .2, Math.cos(t * 5) > 0 ? 1 : -1, 1);
    if (b.vul && !dead) Gfx.spr('glow', X, Y - hy * .5 * TS, TS * 4.4, 0, 1, 1, .22 + .1 * Math.sin(t * 12), [1, .9, .3], true);
  }
  function line(x0, y0, x1, y1, h, c) { var q = Gfx.frames.px, dx = x1 - x0, dy = y1 - y0, l = Math.sqrt(dx * dx + dy * dy) || 1; Gfx.quad(q.t, q.x + 3, q.y + 3, 6, 6, x0 + dy / l * h / 2, y0 - dx / l * h / 2, dx, dy, -dy / l * h, dx / l * h, 1, c); }
  function rope(z, back) {
    var i, n = 14, a = [sx(z.x), sy(z.y)], sag = z.act ? .5 : .28, c, g0 = w.gh(z.x), g1 = w.gh(z.x + z.dx), h; if (back) { [[z.x, z.y, g0], [z.x + z.dx, z.y + z.dy, g1]].forEach(function (m) { if (m[2] === null) return; h = (m[1] - m[2]) / 4.5; Gfx.spr('mast', sx(m[0]), sy(m[2]) + 2, TS, 0, 1, h); }); return; }
    for (i = 1; i <= n; i++) { var u = i / n; c = [sx(z.x + z.dx * u), sy(z.y + z.dy * u - Math.sin(Math.PI * u) * sag)]; line(a[0], a[1], c[0], c[1], 5, [.17, .18, .22]); a = c; } u = z.act ? Math.min(1, z.s) : z.s > 0 ? z.s : 0; Gfx.spr('haken', sx(z.x + z.dx * u), sy(z.y + z.dy * u - Math.sin(Math.PI * u) * sag) + 4, TS, z.act ? -.14 : Math.sin(clock * 2 + z.x) * .1); if (!z.act && u === 0) Gfx.spr('glow', sx(z.x), sy(z.y - .6), 80, 0, 1, 1, .4 + .25 * Math.sin(clock * 5), [1, .9, .4], true);
  }
  function kanone(k, front) {
    var X = sx(k.x), Y = sy(k.y); if (X < -150 || X > W + 150) return; if (!front) { shadow(k.x, k.y, 2.2); return; } var kk = (k.kick || 0), q = k.sq || 0, a = Gfx.frames.kan_r, c = Math.cos(k.ang), s = -Math.sin(k.ang), S = TS / 96 * 1.18, fx = S * (1 - q * .16 + kk * .1), fy = S * (1 + q * .14), ox = -a.ox * fx - kk * 26, oy = -a.oy * fy, cx = X, cy = Y - 1.02 * TS + (q > 0 ? Math.sin(clock * 60) * 2 * q : 0);
    Gfx.quad(a.t, a.x, a.y, a.w, a.h, cx + ox * c - oy * s, cy + ox * s + oy * c, a.w * fx * c, a.w * fx * s, -a.h * fy * s, a.h * fy * c, 1); Gfx.spr('kan_b', X, Y + 3, TS * 1.18); if (!q) Gfx.spr('spark', X + Math.cos(clock * 3) * 40, Y - 1.4 * TS + Math.sin(clock * 3) * 20, 34, clock, 1, 1, .8, [1, .95, .5], true);
  }
  var BACK = [.84, .87, .93], CAVE = { t: [.10, .09, .17], b: [.26, .19, .30] };
  var PC = { H: [1, .4, .45], M: [.5, .7, 1], G: [1, .4, .3], A: [.75, .45, 1], J: [.4, .7, 1], X: [.45, 1, .5] }, MP = { gun: 'rot', arm: 'lila', jet: 'blau' };
  /* Spielfigur samt Schweif, Verwandlung und Aufsteigen */
  function figur(p, dt, t) {
    if (p.ouch > 0) p.ouch -= dt; heroPose(p, dt); var h = hero, foot = !p.form, morph = w.state === 'morph', st = w.state, HX = sx(p.x), HY = sy(p.y) + (foot ? 5 : 9) * cam.z, al = p.bl && p.inv > 0 && st === 'play' && p.mega <= 0 && !(w.boss && w.boss.st === 'dead') && Math.sin(t * 40) > .3 ? .45 : 1, tg = p.mega > 0 ? 1.95 : 1, i, q;
    if (morph && p.mega > 0) h.sc = Math.floor(w.gt * 12) % 2 ? 1.95 : 1.3; else h.sc += (tg - h.sc) * Math.min(1, dt * 9); if (st !== 'dead' && st !== 'pipe' && st !== 'kan') shadow(p.x, p.y, (foot ? 1.1 : 1.9) * h.sc);
    var paint_ = p.lastMut ? MP[p.lastMut] : h.paint; if (p.mega > 0) paint_ = ['rot', 'lila', 'blau', h.paint][Math.floor(t * 8) % 4]; else if (morph && Math.floor(w.gt * 14) % 2) paint_ = h.paint;
    if (st === 'rescue') Gfx.spr('balloons', HX + 4, HY - (foot ? 2.0 : 2.2) * TS, TS * 1.25, Math.sin(t * 2) * .06); if (p.mag > 0) Gfx.spr('glow', HX, HY - 1.5 * TS, TS * 1.9, 0, 1, 1, .28 + .12 * Math.sin(t * 8), [.45, .65, 1], true); if (p.mega > 0) Gfx.spr('glow', HX, HY - 2.4 * TS, TS * 6, 0, 1, 1, .3 + .1 * Math.sin(t * 9), [.6, 1, .5], true);
    var o = { ang: p.ang + (st === 'rescue' ? Math.sin(t * 2) * .06 : 0), face: p.face, f: h.f, arm: h.arm, bk: h.bk, head: h.head, bob: h.bob, squash: p.squash, eyes: morph ? 2 : h.eyes, helm: p.helm, al: al, load: !foot && p.load > .3 && p.load < .75, gun: p.mut.gun && p.mega <= 0, arm3: p.mut.arm || p.mega > 0, jet: p.mut.jet, fire: p.jet, whirl: p.whirl > 0, kick: h.kick, paint: paint_ };
    if (st === 'dead') o.turn = w.gt * -120; if (!foot && p.spin > 0 && p.jn > 1) o.turn = 0; if (p.fly > 0 && !foot) o.ang = Math.atan2(p.vy, p.vx) * .7; if (p.jet) o.ang = .16 * p.face;
    if (foot) { kidPose(p, dt); o.fr = h.fr; o.turn = st === 'dead' ? w.gt * -200 : h.turn; o.mid = h.mid; o.bob = -h.bob2 * TS; }
    /* Schweif bei Tempo */
    var fast = st === 'play' && (p.boost > 0 || p.roll > 0 || p.fly > 0 || p.sprint > .9 || p.zip || p.jet || p.mega > 0); h.tc = (h.tc || 0) + dt; if (h.tc > .035) { h.tc = 0; h.tr.push(fast ? [p.x, p.y] : null); if (h.tr.length > 4) h.tr.shift(); }
    var draw = function (x, y, a, z) { var s0 = o.al; o.al = a; if (foot) drawKid(x, y, TS * z, o); else drawHero(x, y, TS * z, o); o.al = s0; }; if (dt > 0) for (i = 0; i < h.tr.length - 1; i++) { q = h.tr[i]; if (q && fast) draw(sx(q[0]), sy(q[1]) + (foot ? 5 : 9), .08 + i * .07, h.sc); }
    if (st === 'mount') { q = w.mt; var g = q.how === 'pk' ? Math.min(1, w.gt / .42) : 1; drawHero(sx(q.rx), sy(q.ry) + 9, TS * (.4 + .6 * g), { rig: 1, paint: q.mut && MP[{ G: 'gun', A: 'arm', J: 'jet' }[q.mut]] || h.paint, face: 1, f: h.f, arm: -30, bk: 0, bob: 0, turn: q.how === 'pk' && g < 1 ? g * 360 : 0, squash: q.lnd && w.gt / q.T < .6 ? .1 : 0 }); if (q.how === 'key') Gfx.spr('glow', sx(q.rx), sy(q.ry + 1.4), TS * 3.4, 0, 1, 1, .5, [1, .9, .4], true); }
    draw(HX, HY, al, h.sc); if (morph) Gfx.spr('glow', HX, HY - 1.4 * TS, TS * (3 + Math.sin(w.gt * 30)), 0, 1, 1, .32, PC[{ gun: 'G', arm: 'A', jet: 'J' }[p.lastMut]] || PC.X, true);
    if (p.ouch > 0 || st === 'dead') Gfx.spr('kreisel', HX, HY - 2.75 * TS, TS * .8, 0, Math.cos(t * 6) > 0 ? 1 : -1, 1);
    if (p.whirl > 0) for (i = 0; i < 2; i++) pt({ n: 'spark', x: p.x + Math.cos(t * 30 + i * 3) * 2.4, y: p.y + 1.3 + Math.sin(t * 30 + i * 3) * 2, vx: 0, vy: 0, g: 0, l: .3, s: .9, s2: .2, c: [.8, .55, 1], a: .9, add: 1 });
    if (p.jet) for (i = 0; i < 2; i++) pt({ n: 'dot', x: p.x - p.face * 1.0 + R(-.1, .1), y: p.y + 1.2, vx: -p.face * R(1, 3), vy: R(-5, -2), g: -2, l: R(.25, .5), s: R(.3, .6), s2: 1.6, c: i ? [1, .75, .3] : [.8, .8, .85], a: .8 });
    if (p.dig > .05 && p.dig < .1 && foot) { for (i = 0; i < 3; i++) pt({ n: 'spark', x: p.x + p.face * (1.0 + i * .2), y: p.y + 1.6 - i * .5, vx: p.face * 2, vy: -2, g: 0, l: .16, s: .8, s2: .3, c: [1, 1, 1], a: .7, add: 1 }); }
    if (p.wall && Math.random() < dt * 22) pt({ n: 'dot', x: p.x + p.face * .4, y: p.y + .3, vx: -p.face * R(0, 1), vy: R(.5, 2), g: 0, l: .4, s: .35, s2: 1.6, c: DUST[th], a: .6 }); if (p.skid && Math.random() < dt * 40) dust(1, p.x + p.face * -.4, p.y, 2);
    if (p.gr && Math.abs(p.vx) > 2 && Math.random() < dt * (Math.abs(p.vx) > 8 ? 34 : 16)) pt({ n: 'dot', x: p.x - p.face * .5, y: p.y + .05, vx: -p.face * R(.3, 1.4), vy: R(.4, 1.4), g: -.4, l: R(.35, .6), s: R(.22, .5) * (foot ? .7 : 1), s2: 1.8, c: DUST[th], a: .42 }); if (!foot && p.dig > .16 && p.dig < .2 && p.gr) sand(3, p.x + p.face * 1.7, p.y + .1, p.face);
    if (fast && Math.random() < dt * 30) pt({ n: 'px', x: p.x + R(2, 9), y: p.y + R(-.5, 4), vx: -16, vy: 0, g: 0, l: .3, s: .09, s2: 1, r: .001, vr: 0, sx: 14, c: [1, 1, 1], a: .55 });
  }
  function frame(dt, o) {
    o = o || {}; clock += dt; if (shakeT > 0) shakeT -= dt; W = Gfx.W; H = Gfx.H; var p = w.p, t = clock, i, q;
    /* Kamera */
    if (!o.fix) {
      var fast = p.boost > 0 || p.fly > 0 || p.zip, look = w.state === 'goal' ? 3.2 : fast ? 4.4 : p.vx * .36 + p.face * 1.1, zt = w.state === 'goal' ? 1.12 : w.slow > 0 ? 1.2 : w.state === 'morph' || w.state === 'mount' && w.mt.how !== 'rig' ? 1.1 : p.mega > 0 ? .86 : fast ? .94 : p.form || w.lock ? 1 : 1.1; cam.tx += (look - cam.tx) * Math.min(1, dt * (fast ? 3.4 : 2.6)); if (w.cut) { w.cut = false; cam.x = p.x + 3; cam.y = p.y; cam.gy = undefined; } cam.z += (zt - cam.z) * Math.min(1, dt * 1.6); cam.x += (p.x + cam.tx + 1.2 - cam.x) * Math.min(1, dt * 7);
      if (cam.gy === undefined) cam.gy = p.y; var gy = p.gr || w.state === 'rescue' ? p.y : p.y > (cam.gy || 0) + 2.4 ? p.y - 2.4 : p.y < (cam.gy || 0) ? p.y : cam.gy; cam.gy = gy; var ty = Math.max(gy, w.pitLow(p.x) - .5) + (p.mega > 0 ? 3.1 : 2.45) / cam.z; cam.y += (ty - cam.y) * Math.min(1, dt * (p.fly > 0 ? 7 : 4.2));
    } else { cam.z = o.z; cam.x = p.x + o.dx; cam.y = p.y + o.dy; cam.gy = undefined; }
    TS = T * cam.z; var hw = W / 2 / TS; var BO = L.bonus && p.x > w.len ? L.bonus : null, c0 = BO ? BO[0] : 0, c1 = BO ? BO[1] : w.len; if (w.lock) { c0 = w.boss.x0 - .5; c1 = w.boss.x1 + .5; } var cxt = c1 - c0 < 2 * hw ? (c0 + c1) / 2 : Math.max(c0 + hw, Math.min(c1 - hw, cam.x)); if (w.lock && !o.fix) { cam.lx = cam.lx === undefined ? cam.x : cam.lx + (cxt - cam.lx) * Math.min(1, dt * 5); cam.x = cam.lx; } else { if (cam.lx !== undefined && !o.fix) { cam.ls = 1; } cam.lx = undefined; cam.x = cxt; } var cx = cam.x, cy = cam.y; if (cam.sh > 0) { cam.sh -= dt; cam.x += Math.sin(t * 70) * cam.sh * .3; cam.y += Math.cos(t * 83) * cam.sh * .3; }
    var S = SKY[th]; Gfx.begin(S.b[0], S.b[1], S.b[2]);
    if (BO) { q = Gfx.frames.px; Gfx.setTint(1, 1, 1); Gfx.quad(q.t, q.x + 3, q.y + 3, 6, 6, 0, 0, W, 0, 0, H, 1, CAVE.t, CAVE.b); for (i = 0; i < 34; i++) { var gx = ((rnd(i) * 1700 - cam.x * (12 + rnd(i + 5) * 26)) % 1700 + 1700) % 1700 - 200; Gfx.spr(i % 3 ? 'spark' : 'glow', gx, rnd(i + 40) * H * .9, i % 3 ? 12 + rnd(i + 9) * 22 : 120, t * .4 + i, 1, 1, (i % 3 ? .6 : .16) * (.6 + .4 * Math.sin(t * 2.4 + i)), CF[i % 5], true); } Gfx.setTint(.80, .76, .95); }
    else { sky(t); Gfx.setTint(1, 1, 1); strip('bg_' + th + 'f', .12, H * .86, 0, 1); strip('bg_' + th + 'm', .34, H * .93, 0, 1.12); Gfx.setTint(S.tint[0], S.tint[1], S.tint[2]); }
    var vis = function (x, r) { var X = sx(x); return X > -r * TS && X < W + r * TS; };
    for (i = 0; i < L.pits.length; i++) liquid(t, i, false);
    ground();
    for (i = 0; i < deco.length; i++) { q = deco[i]; if (!q.f && vis(q.x, 3)) { Gfx.spr('shadow', sx(q.x), sy(q.y) - 11 * cam.z, TS * q.s * 1.2, 0, 1, .7, .6); Gfx.spr(q.n, sx(q.x), sy(q.y) - 14 * cam.z, TS * q.s, Math.sin(t * 1.5 + q.x) * .022 * q.sw + (shakeT > 0 ? Math.sin(t * 34 + q.x) * .05 * shakeT : 0), q.fl, 1 + Math.sin(t * 2.2 + q.x * 2) * .012, 1, BACK); if (q.n === 'd_lantern') Gfx.spr('glow', sx(q.x), sy(q.y) - 2.0 * TS * q.s, 130, 0, 1, 1, .5 + .06 * Math.sin(t * 9 + q.x), [1, .75, .35], true); } }
    w.signs.forEach(function (s) { if (vis(s.x, 1.5)) Gfx.spr('sign', sx(s.x), sy(s.y) - 4, TS); }); w.lights.forEach(function (l) { if (vis(l.x, 1.5)) { shadow(l.x, l.y, .8); Gfx.spr(l.on ? 'light_g' : 'light_r', sx(l.x), sy(l.y) - 3, TS * 1.05); Gfx.spr('glow', sx(l.x), sy(l.y + (l.on ? 1.48 : 2.36)), 34, 0, 1, 1, .7, l.on ? [.3, 1, .4] : [1, .25, .2], true); } });
    if (w.goal && vis(w.truckX || w.goal + 5.6, 5)) { var tx = w.truckX || w.goal + 5.6, gy2 = w.gh(w.goal), pk = w.scoops; Gfx.spr('pile' + Math.min(2, pk), sx(w.goal + 1.75), sy(gy2), TS * (pk > 2 ? .7 : 1.05)); truck(sx(tx), sy(gy2) + 2, TS, w.scoops / 3, (tx - w.goal - 5.6) / .6, w.horn); }
    w.zips.forEach(function (z) { if (vis(z.x + z.dx / 2, z.dx / 2 + 2)) rope(z, true); }); w.kans.forEach(function (k) { kanone(k, false); });
    w.turbos.forEach(function (s) { if (!vis(s.x, 2)) return; Gfx.spr('turbo', sx(s.x), sy(s.y) + 7, TS); for (var j = 0; j < 3; j++) Gfx.spr('glow', sx(s.x - .7 + j * .7), sy(s.y + .1), 46, 0, 1, .6, .25 + .5 * Math.max(0, Math.sin(t * 9 - j * 1.4)), [.3, .95, 1], true); });
    w.plats.forEach(function (s) { if (!vis(s.x, 4)) return; var Y = sy(s.y) + (s.dip ? Math.sin(s.dip * 22) * 7 : 0); if (s.k === 'mv') { var c = Gfx.frames.px; Gfx.quad(c.t, c.x + 3, c.y + 3, 6, 6, sx(s.x) - 2, -10, 4, 0, 0, Math.max(0, Y - 3.2 * TS + 12), 1, [.16, .17, .2]); Gfx.spr('beam', sx(s.x), Y, TS); } else Gfx.spr('plat' + s.w, sx(s.x), Y, TS); });
    w.piles.forEach(function (s) { if (vis(s.x, 2)) { Gfx.spr('shadow', sx(s.x), sy(s.y) + 4, TS * 1.7, 0, 1, 1, .8); if (s.st < 3) { Gfx.spr('pile' + s.st, sx(s.x), sy(s.y) + 4, TS, 0, 1 + s.pop * .1, 1 - s.pop * .12); if (s.st === 0) Gfx.spr('spark', sx(s.x) + 22, sy(s.y + .9), 34, t * 1.4, 1, 1, .5 + .5 * Math.sin(t * 5 + s.x), [1, 1, .7], true); } } });
    if (w.state === 'pipe' || w.state === 'kan') figur(p, dt, t);
    w.solids.forEach(function (s) {
      if (!vis(s.x, 2.4)) return; var X = sx(s.x) + (s.sh ? Math.sin(t * 90) * 4 * s.sh : 0), Y = sy(s.y) + 6, bu = s.bump ? Math.sin(Math.abs(s.bump) * Math.PI) * 22 * (s.bump < 0 ? -1 : 1) : 0;
      if (s.k === 'Q') { var sp = !'nN'.indexOf(s.c) || s.c === 'n' || s.c === 'N'; if (s.n > 0 && !sp) Gfx.spr('glow', X, Y - bu - .5 * TS, 120, 0, 1, 1, .3 + .16 * Math.sin(t * 4 + s.x), [.8, .55, 1], true); Gfx.spr(s.n > 0 ? (sp ? 'qblk' : 'mblk') : 'ublk', X, Y - bu, TS, 0, 1 + (s.n > 0 ? Math.sin(t * 4 + s.x) * .015 : 0), 1); return; }
      if (s.k === 'Z') { Gfx.spr('ziegel', X, Y, TS); return; } if (s.k === 'R') { shadow(s.x, s.y, 1.8); Gfx.spr('rohr', X, Y + 1, TS * 1.0); if (s.to === 'in' && Math.sin(t * 3) > -.4) Gfx.spr('spark', X + Math.sin(t * 2) * 30, Y - (1.5 + (t * .8 % 1) * .8) * TS, 30, t, 1, 1, 1 - t * .8 % 1, [1, .9, .5], true); return; }
      if (s.k === 'bg') { shadow(s.x, s.y, 1.4); Gfx.spr('billgun', X, Y, TS, 0, p.x < s.x ? 1 : -1, 1); return; }
      if (s.k === 'pk') { shadow(s.x, s.y, 2.2); var hop = Math.max(0, Math.sin(t * 4.2)) * (Math.sin(t * 1.4) > 0 ? 1 : 0); Gfx.spr('glow', X, Y - TS, 210, 0, 1, 1, .4 + .15 * Math.sin(t * 4), [1, .8, .3], true); Gfx.spr('paket', X, Y - hop * 11, TS, Math.sin(t * 30) * .035 * hop, 1 + hop * .03, 1 - hop * .03); return; }
      if (s.k === 'c') { shadow(s.x, s.y, 1.1); Gfx.spr('crate', X, Y - 2, TS); } else if (s.k === 'B') { shadow(s.x, s.y, 1.7); Gfx.spr('boulder', X, Y, TS * .95); } else if (s.k === 'T') { shadow(s.x, s.y, 1.7); Gfx.spr('bouncer', X, Y - 2, TS, 0, 1 + s.sq * .12 * Math.sin(s.sq * 14), 1 - s.sq * .35 * Math.sin(s.sq * 14)); } else { Gfx.spr('shadow', X, Y - 2, TS * 2, 0, 1, 1, .8); Gfx.spr(s.k === 'k1' ? 'blk1' : 'blk2', X, Y - 3, TS); } });
    if (w.boss && vis(w.boss.x, 5)) boss(w.boss, t); if (w.rig) { q = w.rig; shadow(q.x, q.y, 1.9); drawHero(sx(q.x), sy(q.y) + 9, TS, { rig: 1, paint: hero.paint, face: q.face, f: hero.f += dt * q.vx * 4, arm: -60 + Math.sin(t * 12) * 25, bk: Math.sin(t * 15) * 25, bob: Math.sin(t * 30) * 4, al: q.st === 'wait' && q.w > 6.5 && Math.sin(t * 25) > 0 ? .4 : 1 }); if (q.st === 'wait') Gfx.spr('glow', sx(q.x), sy(q.y + 1), 200, 0, 1, 1, .35, [1, .9, .4], true); }
    w.foes.forEach(function (f) { foe(f, t); });
    w.cones.forEach(function (c) { if (vis(c.x, 1) && c.hit < 5) { if (!c.hit) shadow(c.x, c.y, .8); Gfx.spr('cone', sx(c.x), sy(c.y) + (c.hit ? -8 : 3), TS, c.r, 1, 1, c.hit > 4 ? 5 - c.hit : 1); } });
    for (i = 0; i < w.nuts.length; i++) { q = w.nuts[i]; if (vis(q.x, 1)) Gfx.spr('nut' + (Math.floor(t * 9 + q.r * 7) % 8), sx(q.x), sy(q.y + Math.sin(t * 3 + q.x) * .05), TS); }
    for (i = 0; i < w.pops.length; i++) { q = w.pops[i]; Gfx.spr('nut' + (Math.floor(t * 14 + q.r * 7) % 8), sx(q.x), sy(q.y), TS * .9); }
    w.stars.forEach(function (s) { if (!vis(s.x, 2)) return; var y = s.y + Math.sin(t * 2.4 + s.x) * .1; Gfx.spr('glow', sx(s.x), sy(y + .6), 120 + Math.sin(t * 4) * 10, 0, 1, 1, .55, [1, .82, .35], true); Gfx.spr('star' + [0, 1, 2, 3, 4, 3, 2, 1][Math.floor(t * 7) % 8], sx(s.x), sy(y), TS * 1.05); });
    w.pick.forEach(function (s) { if (!vis(s.x, 2)) return; var y = s.y + Math.sin(t * 2.6 + s.x) * .12; Gfx.spr('glow', sx(s.x), sy(y + .5), 105, 0, 1, 1, .5, PC[s.k] || [1, .85, .3], true); if (s.fall) { Gfx.spr('balloons', sx(s.x), sy(y + .8), TS * .8, Math.sin(t * 2) * .1); } Gfx.spr({ H: 'heart', U: 'helmet_item', M: 'magnet', K: 'key', G: 'can_gun', A: 'can_arm', J: 'can_jet', X: 'can_mega' }[s.k], sx(s.x), sy(y), TS * (s.k === 'H' || s.k === 'U' || s.k === 'M' ? 1.1 : 1), 'GAJX'.indexOf(s.k) >= 0 ? Math.sin(t * 5) * .12 : 0); });
    w.zips.forEach(function (z) { if (vis(z.x + z.dx / 2, z.dx / 2 + 2)) rope(z, false); });
    for (i = 0; i < w.esh.length; i++) { q = w.esh[i]; if (q.k === 'wave') { for (var wv = 0; wv < 5; wv++) Gfx.spr('dot', sx(q.x - q.vx * .03 * wv), sy(q.y + .28 + Math.sin(t * 20 + wv) * .12) , TS * (.95 - wv * .13), 0, 1, 1.2, .85 - wv * .15, wv ? DUST[th] : [1, .95, .7]); Gfx.spr('glow', sx(q.x), sy(q.y + .3), 110, 0, 1, 1, .6, [1, .7, .2], true); } else { if (q.own) Gfx.spr('glow', sx(q.x), sy(q.y), 110, 0, 1, 1, .8, [1, .8, .3], true); Gfx.spr(q.k === 'rock' ? 'chunk0' : 'clod', sx(q.x), sy(q.y), TS * (q.k === 'rock' ? 2.1 : 1), q.a); if (q.k === 'rock' && q.vx === 0) shadow(q.x, Math.min(q.y, (w.gh(q.x) || 0) + 4), 1.3); } }
    for (i = 0; i < w.shots.length; i++) { q = w.shots[i]; Gfx.spr('glow', sx(q.x), sy(q.y), 90, 0, 1, 1, .9, [1, .55, .2], true); Gfx.spr('nut' + (Math.floor(t * 20) % 8), sx(q.x), sy(q.y) + .3 * TS, TS * .95); if (Math.random() < .6) pt({ n: 'spark', x: q.x, y: q.y, vx: 0, vy: 0, g: 0, l: .25, s: .5, s2: .2, c: [1, .7, .3], a: .8, add: 1 }); }
    w.kans.forEach(function (k) { kanone(k, true); });
    /* Figur */
    if (w.state !== 'none' && w.state !== 'pipe' && w.state !== 'kan') figur(p, dt, t);
    for (i = 0; i < L.pits.length; i++) liquid(t + 3, i, true);
    for (i = 0; i < deco.length; i++) { q = deco[i]; if (q.f && vis(q.x, 2)) Gfx.spr(q.n, sx(q.x), sy(q.y) + 17 * cam.z, TS * q.s, Math.sin(t * 2 + q.x) * .03, q.fl, 1); }
    /* Teilchen */
    for (i = parts.length - 1; i >= 0; i--) { q = parts[i]; q.t += dt; if (q.t > q.l) { parts.splice(i, 1); continue; } q.vy -= q.g * dt; q.x += q.vx * dt + (q.sw ? Math.sin(q.t * q.sw) * dt : 0); q.y += q.vy * dt; if (q.sw && q.vy < -2.2) q.vy = -2.2; q.r += q.vr * dt; var u = q.t / q.l; Gfx.spr(q.n, sx(q.x), sy(q.y), TS * q.s * (1 + (q.s2 - 1) * u), q.r, q.sx || 1, q.sw ? Math.cos(q.t * q.sw * 1.7) : 1, q.a * (u > .6 ? (1 - u) / .4 : 1), q.c, q.add); }
    /* Wetter */
    if (!BO) for (i = 0; i < weather.length; i++) { q = weather[i]; if (th === 'w') { q.y += dt * 60 * q.v; q.x += Math.sin(t + i) * 18 * dt - p.vx * dt * 22 * q.v; } else if (th === 'q') { q.y -= dt * 14 * q.v; q.x += dt * 26 * q.v - p.vx * dt * 20 * q.v; } else { q.y += Math.sin(t * .8 + i) * 12 * dt; q.x += dt * 20 * q.v - p.vx * dt * 24 * q.v; } q.x = (q.x % (W + 40) + W + 40) % (W + 40); q.y = (q.y % (H + 40) + H + 40) % (H + 40); Gfx.spr(th === 'w' ? (i % 3 ? 'dot' : 'flake') : 'dot', q.x - 20, q.y - 20, (th === 'w' ? 10 : 7) * (.6 + q.s), t + i, 1, 1, th === 'w' ? .85 : .5, th === 'q' ? [1, .8, .5] : [1, 1, 1], th === 'q'); }
    Gfx.flush(); cam.x = cx; cam.y = cy;
  }
  return { setWorld: setWorld, frame: frame, event: event, confetti: confetti, cam: cam, hero: hero, drawHero: drawHero, drawKid: drawKid, truck: truck };
})();
